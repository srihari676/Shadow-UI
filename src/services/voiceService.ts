export type VoiceState = 'IDLE' | 'SPEAKING' | 'LISTENING' | 'UNDERSTANDING' | 'PAUSED';

export type SpeechResultCallback = (transcript: string, isFinal: boolean) => void;
export type SpeechStateCallback = (state: VoiceState) => void;

class VoiceController {
  private recognition: any = null;
  private isSessionActive: boolean = false;
  private currentState: VoiceState = 'IDLE';
  private onResultCallback: SpeechResultCallback | null = null;
  private onStateCallback: SpeechStateCallback | null = null;
  private lastTranscript: string = '';
  private lastTranscriptTime: number = 0;
  private turnTakingTimer: any = null;
  private silenceTimer: any = null;
  private preferredVoice: SpeechSynthesisVoice | null = null;
  private activeUtterances: SpeechSynthesisUtterance[] = []; // Prevents Chrome GC bug

  constructor() {
    this.initRecognition();
    this.initVoices();

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.onvoiceschanged = () => this.initVoices();
    }
  }

  private initRecognition() {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      this.recognition = new SpeechRecognition();
      this.recognition.continuous = false;
      this.recognition.interimResults = true;
      this.recognition.lang = 'en-US';

      this.recognition.onstart = () => {
        this.setState('LISTENING');
      };

      this.recognition.onend = () => {
        if (this.currentState === 'LISTENING') {
          this.setState('IDLE');
        }
      };

      this.recognition.onerror = (event: any) => {
        console.warn('[VOICE ENGINE] Recognition error:', event.error);
        if (event.error !== 'no-speech') {
          this.setState('IDLE');
        }
      };

      this.recognition.onresult = (event: any) => {
        this.resetSilenceTimer();
        let interimText = '';
        let finalText = '';

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          const res = event.results[i];
          if (res.isFinal) {
            finalText += res[0].transcript;
          } else {
            interimText += res[0].transcript;
          }
        }

        if (interimText && this.onResultCallback) {
          this.onResultCallback(interimText.trim(), false);
        }

        if (finalText) {
          const cleanFinal = finalText.trim();
          const now = Date.now();

          // Deduplication Fingerprint: Ignore duplicate final transcript within 1500ms
          if (cleanFinal === this.lastTranscript && (now - this.lastTranscriptTime) < 1500) {
            console.log('[VOICE ENGINE] Duplicate transcript ignored:', cleanFinal);
            return;
          }

          this.lastTranscript = cleanFinal;
          this.lastTranscriptTime = now;

          console.log('[VOICE ENGINE] Final transcript captured:', cleanFinal);
          this.stopListeningInternal();
          this.setState('UNDERSTANDING');

          if (this.onResultCallback) {
            this.onResultCallback(cleanFinal, true);
          }
        }
      };
    }
  }

  private initVoices() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      const voices = window.speechSynthesis.getVoices();
      if (!voices || voices.length === 0) return;

      // Voice Heuristic Priority: en-IN -> Google/Natural/Samantha -> en-GB/en-US -> Any English
      const voiceIn = voices.find(v => v.lang.includes('en-IN'));
      const voicePref = voices.find(v => v.name.includes('Google') || v.name.includes('Natural') || v.name.includes('Samantha'));
      const voiceEng = voices.find(v => v.lang.startsWith('en'));

      this.preferredVoice = voiceIn || voicePref || voiceEng || voices[0];
    }
  }

  private setState(state: VoiceState) {
    this.currentState = state;
    if (this.onStateCallback) {
      this.onStateCallback(state);
    }
  }

  public isSupported(): boolean {
    return this.recognition !== null;
  }

  public isVoiceActive(): boolean {
    return this.isSessionActive;
  }

  public getCurrentState(): VoiceState {
    return this.currentState;
  }

  public setCallbacks(onResult: SpeechResultCallback, onStateChange: SpeechStateCallback) {
    this.onResultCallback = onResult;
    this.onStateCallback = onStateChange;
  }

  public startSession() {
    console.log('[VOICE ENGINE] Voice Session Started');
    this.isSessionActive = true;
    this.startListening();
  }

  public stopSession() {
    console.log('[VOICE ENGINE] Voice Session Stopped');
    this.isSessionActive = false;
    this.stopSpeaking();
    this.stopListeningInternal();
    this.setState('IDLE');
  }

  public pauseSession() {
    console.log('[VOICE ENGINE] Voice Session Paused');
    this.stopSpeaking();
    this.stopListeningInternal();
    this.setState('PAUSED');
  }

  public resumeSession() {
    console.log('[VOICE ENGINE] Voice Session Resumed');
    this.isSessionActive = true;
    this.startListening();
  }

  public startListening() {
    if (!this.recognition || !this.isSessionActive) return;

    // Self-Transcription Prevention: Never listen while speaking
    if (this.currentState === 'SPEAKING') {
      console.log('[VOICE ENGINE] Cannot start listening while TTS is speaking');
      return;
    }

    this.stopListeningInternal();

    try {
      this.recognition.start();
      this.setState('LISTENING');
      this.startSilenceTimer();
    } catch (e) {
      console.warn('[VOICE ENGINE] Recognition start error:', e);
    }
  }

  private stopListeningInternal() {
    this.clearSilenceTimer();
    if (this.turnTakingTimer) {
      clearTimeout(this.turnTakingTimer);
      this.turnTakingTimer = null;
    }

    if (this.recognition) {
      try {
        this.recognition.stop();
      } catch (e) {
        // Ignore stop error
      }
    }
  }

  public stopListening() {
    this.stopListeningInternal();
    if (this.currentState === 'LISTENING') {
      this.setState('IDLE');
    }
  }

  public speak(text: string, onEnd?: () => void) {
    // 1. Immediately stop any active microphone listening to prevent self-transcription!
    this.stopListeningInternal();
    this.stopSpeaking();

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.0;
      utterance.pitch = 1.0;

      if (this.preferredVoice) {
        utterance.voice = this.preferredVoice;
      }

      // Store utterance reference to prevent garbage collection mid-speech
      this.activeUtterances.push(utterance);

      this.setState('SPEAKING');

      const cleanupUtterance = () => {
        const idx = this.activeUtterances.indexOf(utterance);
        if (idx !== -1) {
          this.activeUtterances.splice(idx, 1);
        }
      };

      utterance.onend = () => {
        console.log('[VOICE ENGINE] TTS Finished Speaking:', text);
        cleanupUtterance();
        this.setState('IDLE');

        if (onEnd) {
          onEnd();
        }

        // Automatic Continuous Turn-Taking: If session active, start listening after 400ms natural pause
        if (this.isSessionActive) {
          this.turnTakingTimer = setTimeout(() => {
            if (this.isSessionActive && this.currentState !== 'SPEAKING') {
              this.startListening();
            }
          }, 400);
        }
      };

      utterance.onerror = (e) => {
        console.warn('[VOICE ENGINE] TTS Error:', e);
        cleanupUtterance();
        this.setState('IDLE');
        if (onEnd) onEnd();
      };

      window.speechSynthesis.speak(utterance);
    } else {
      if (onEnd) onEnd();
    }
  }

  public stopSpeaking() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    this.activeUtterances = [];
    if (this.currentState === 'SPEAKING') {
      this.setState('IDLE');
    }
  }

  // Silence & Retry Timer (8 Seconds)
  private startSilenceTimer() {
    this.clearSilenceTimer();
    this.silenceTimer = setTimeout(() => {
      if (this.isSessionActive && this.currentState === 'LISTENING') {
        console.log('[VOICE ENGINE] Silence timeout reached');
        this.stopListeningInternal();
        this.speak("I didn't catch that. Take your time.", () => {
          if (this.isSessionActive) this.startListening();
        });
      }
    }, 8000);
  }

  private resetSilenceTimer() {
    if (this.silenceTimer) {
      this.startSilenceTimer();
    }
  }

  private clearSilenceTimer() {
    if (this.silenceTimer) {
      clearTimeout(this.silenceTimer);
      this.silenceTimer = null;
    }
  }

  public destroy() {
    this.stopSession();
    this.onResultCallback = null;
    this.onStateCallback = null;
  }
}

export const voiceService = new VoiceController();
