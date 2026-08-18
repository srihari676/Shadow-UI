import { useState, useEffect, useRef } from 'react';
import type { PageModel, PageElement } from '../models/pageModel';
import { shadowEngine } from '../services/shadowEngine';
import { domExtractor } from '../services/domExtractor/domExtractor';
import type { DomMetrics } from '../services/domExtractor/domExtractor';
import { scrollToAndHighlightDomElement } from '../services/domExtractor/domHelpers';
import type { 
  TaskFlow, 
  PageAnalysisResult, 
  AccessibilityReport,
  GoalInterpretation,
  ConversationalState
} from '../services/shadowEngine/types';
import { voiceService } from '../services/voiceService';
import type { VoiceState } from '../services/voiceService';
import { aiReasoningService } from '../services/ai/aiService';
import type { AgentDecision, ToolResult } from '../services/ai/types';
import { 
  Mic, 
  MicOff, 
  Send, 
  RefreshCw, 
  BookOpen, 
  ChevronRight, 
  ArrowLeft,
  FileCheck2,
  Sparkles,
  Sliders,
  ShieldAlert,
  Volume2,
  Sparkle,
  HelpCircle,
  MapPin,
  Edit3,
  Zap,
  CheckCircle,
  AlertTriangle,
  Cpu,
  PlayCircle,
  Terminal,
  ChevronDown,
  ChevronUp,
  Brain
} from 'lucide-react';

interface ShadowUiPanelProps {
  activePageModel: PageModel;
  formValues: Record<string, string>;
  onUpdateFormValue: (field: string, value: string) => void;
  onHighlightField: (field: string | null) => void;
  onSetSimplifiedMode: (val: boolean) => void;
  simplifiedMode: boolean;
  onToggleSimpleWording: (field: string) => void;
  useSimpleWording: Record<string, boolean>;
  onResetAll: () => void;
  accessibilitySettings: {
    largeText: boolean;
    highContrast: boolean;
    voiceMode: boolean;
    simpleLanguage: boolean;
    largeControls: boolean;
    reduceInfo: boolean;
  };
  onUpdateSetting: (key: string, value: boolean) => void;
  pageSourceMode: 'LIVE_DOM' | 'MOCK_MODEL';
  onSetPageSourceMode: (mode: 'LIVE_DOM' | 'MOCK_MODEL') => void;
}

export const ShadowUiPanel = ({
  activePageModel,
  formValues,
  onUpdateFormValue,
  onHighlightField,
  onSetSimplifiedMode,
  simplifiedMode: _simplifiedMode,
  onToggleSimpleWording: _onToggleSimpleWording,
  useSimpleWording: _useSimpleWording,
  onResetAll,
  accessibilitySettings,
  onUpdateSetting,
  pageSourceMode,
  onSetPageSourceMode,
}: ShadowUiPanelProps) => {
  // Views: 'home' | 'interpretation' | 'guided-task' | 'unsupported' | 'explain' | 'barriers' | 'dom-analysis'
  const [currentView, setCurrentView] = useState<'home' | 'interpretation' | 'guided-task' | 'unsupported' | 'explain' | 'barriers' | 'dom-analysis'>('home');
  
  // Conversational Task State Machine
  const [conversationalState, setConversationalState] = useState<ConversationalState>('IDLE');
  const [voiceControllerState, setVoiceControllerState] = useState<VoiceState>('IDLE');

  // Complexity View Toggle: 'SHADOW' | 'ORIGINAL'
  const [complexityDisplayMode, setComplexityDisplayMode] = useState<'SHADOW' | 'ORIGINAL'>('SHADOW');

  // Engine & Extraction States
  const [isScanning, setIsScanning] = useState(true);
  const [scanStep, setScanStep] = useState(0);
  const [_analysisResult, setAnalysisResult] = useState<PageAnalysisResult | null>(null);
  const [accessibilityReport, setAccessibilityReport] = useState<AccessibilityReport | null>(null);
  const [extractedDomMetrics, setExtractedDomMetrics] = useState<DomMetrics | null>(null);
  const [currentEffectiveModel, setCurrentEffectiveModel] = useState<PageModel>(activePageModel);

  // Interpretation Card State
  const [activeInterpretation, setActiveInterpretation] = useState<GoalInterpretation | null>(null);

  // Task Flow State
  const [activeTaskFlow, setActiveTaskFlow] = useState<TaskFlow | null>(null);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [chatInput, setChatInput] = useState('');
  const [interimSpeechText, setInterimSpeechText] = useState('');
  const [conversationLog, setConversationLog] = useState<{ sender: 'ai' | 'user'; text: string; stateTag?: string }[]>([]);

  // Phase 6 Real AI Engine State
  const [latestAiDecision, setLatestAiDecision] = useState<AgentDecision | null>(null);
  const [latestToolResults, setLatestToolResults] = useState<ToolResult[]>([]);
  const [knownValues, setKnownValues] = useState<Record<string, string>>({});

  // Explanation Pause State
  const [pausedExplanation, setPausedExplanation] = useState<string | null>(null);

  const [unsupportedQuery, setUnsupportedQuery] = useState<string>('');
  const [selectedExplainFieldId, setSelectedExplainFieldId] = useState<string | null>(null);

  // Developer Voice & AI Debug Panel State
  const [isDebugPanelOpen, setIsDebugPanelOpen] = useState(false);
  const [debugLog, setDebugLog] = useState<{ time: string; type: string; details: string }[]>([]);

  const logEndRef = useRef<HTMLDivElement>(null);

  // SYNCHRONIZED REFS (Single Source of Truth for Async Callbacks)
  const currentStepIndexRef = useRef<number>(0);
  const activeTaskFlowRef = useRef<TaskFlow | null>(null);
  const conversationalStateRef = useRef<ConversationalState>('IDLE');
  const isProcessingAnswerRef = useRef<boolean>(false);
  const lastAskedQuestionIdRef = useRef<string | null>(null);

  const addDebugLog = (type: string, details: string) => {
    const time = new Date().toLocaleTimeString();
    setDebugLog(prev => [{ time, type, details }, ...prev.slice(0, 15)]);
  };

  // Keep refs synchronized with React state
  useEffect(() => {
    currentStepIndexRef.current = currentStepIndex;
  }, [currentStepIndex]);

  useEffect(() => {
    activeTaskFlowRef.current = activeTaskFlow;
  }, [activeTaskFlow]);

  useEffect(() => {
    conversationalStateRef.current = conversationalState;
  }, [conversationalState]);

  // Subscribe to Voice Controller Callbacks
  useEffect(() => {
    voiceService.setCallbacks(
      (transcript, isFinal) => {
        if (!isFinal) {
          setInterimSpeechText(transcript);
        } else {
          setInterimSpeechText('');
          addDebugLog('VOICE_STT_FINAL', transcript);
          handleUserInteraction(transcript);
        }
      },
      (state) => {
        setVoiceControllerState(state);
        addDebugLog('VOICE_STATE', state);
      }
    );

    return () => {
      voiceService.destroy();
    };
  }, []);

  // Run DOM extraction or Model analysis
  const runAnalysisEngine = () => {
    setIsScanning(true);
    setScanStep(0);

    const steps = [
      "Reading page structure...",
      "Finding important actions...",
      "Identifying complex information...",
      "Detecting accessibility barriers...",
      "Building your simplified interface..."
    ];

    let current = 0;
    const interval = setInterval(() => {
      current++;
      if (current < steps.length) {
        setScanStep(current);
      } else {
        clearInterval(interval);

        let effectiveModel = activePageModel;

        if (pageSourceMode === 'LIVE_DOM') {
          const domRes = domExtractor.extractPageModelFromDOM();
          effectiveModel = domRes.pageModel;
          setExtractedDomMetrics(domRes.domMetrics);
        } else {
          setExtractedDomMetrics(null);
        }

        setCurrentEffectiveModel(effectiveModel);

        const res = shadowEngine.analyzePage(effectiveModel);
        const rep = shadowEngine.analyzeAccessibility(effectiveModel);
        setAnalysisResult(res);
        setAccessibilityReport(rep);
        setIsScanning(false);
      }
    }, 200);

    return () => clearInterval(interval);
  };

  useEffect(() => {
    runAnalysisEngine();
  }, [activePageModel, pageSourceMode]);

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [conversationLog]);

  // Single Assistant Speech Entry Point
  const speakAssistant = (text: string, onEnd?: () => void) => {
    addDebugLog('VOICE_TTS_SPEAK', text);
    if (accessibilitySettings.voiceMode || voiceService.isVoiceActive()) {
      voiceService.speak(text, onEnd);
    } else {
      if (onEnd) onEnd();
    }
  };

  // MAIN CONVERSATIONAL INTENT & STEP PROCESSOR (PHASE 6 REAL AI REASONING ENGINE)
  const handleUserInteraction = async (userInputText: string) => {
    if (!userInputText.trim()) return;
    const text = userInputText.trim();

    // Check atomic processing lock to prevent duplicate STT callbacks
    if (isProcessingAnswerRef.current) {
      console.log('[AI REASONING] Answer processing locked. Ignoring duplicate:', text);
      addDebugLog('LOCK_REJECTED', text);
      return;
    }

    isProcessingAnswerRef.current = true;
    setChatInput('');

    console.log('[AI REASONING] User turn input:', text);
    addDebugLog('USER_INPUT', text);
    setConversationalState('UNDERSTANDING');

    // Launch task flow if not active
    if (currentView !== 'guided-task' || !activeTaskFlowRef.current) {
      setConversationLog(prev => [...prev, { sender: 'user', text }]);
      processLauncherGoal(text);
      isProcessingAnswerRef.current = false;
      return;
    }

    // 1. RUN PHASE 6 REAL AI AGENT LOOP (OBSERVE -> REASON -> ACT -> OBSERVE)
    const { decision, toolResults, updatedKnownValues } = await aiReasoningService.processUserTurn(
      text,
      currentEffectiveModel,
      formValues,
      knownValues
    );

    setLatestAiDecision(decision);
    setLatestToolResults(toolResults);
    setKnownValues(updatedKnownValues);

    addDebugLog('AI_THOUGHT', decision.thoughtSummary);
    console.log('[AI REASONING] Decision Summary:', decision.thoughtSummary);

    // Sync extracted values to parent React state and DOM
    Object.keys(updatedKnownValues).forEach((fieldId) => {
      onUpdateFormValue(fieldId, updatedKnownValues[fieldId]);
    });

    setConversationLog(prev => [...prev, { sender: 'user', text }]);

    // Process Tool Execution Results
    const askToolResult = toolResults.find(r => r.tool === 'ask_user');
    const explainToolResult = toolResults.find(r => r.tool === 'explain_element');
    const completeToolResult = toolResults.find(r => r.tool === 'complete_task');

    if (explainToolResult) {
      setConversationalState('EXPLAINING');
      const explanationText = explainToolResult.result?.explanationText || 'Contextual guidance.';
      setPausedExplanation(explanationText);

      const aiReply = decision.userResponse || `It means: ${explanationText}`;
      setConversationLog(prev => [
        ...prev, 
        { sender: 'ai', text: aiReply, stateTag: 'EXPLAINING' }
      ]);

      speakAssistant(aiReply, () => {
        setConversationalState('WAITING_FOR_CONTINUE');
        isProcessingAnswerRef.current = false;
      });
      return;
    }

    if (askToolResult) {
      const question = askToolResult.result?.question || decision.userResponse || 'What is your response?';
      const targetFieldId = askToolResult.result?.targetFieldId;

      if (targetFieldId) {
        const stepIdx = activeTaskFlowRef.current?.steps.findIndex(s => s.fieldId === targetFieldId || s.originalElementId === targetFieldId);
        if (stepIdx !== undefined && stepIdx >= 0) {
          setCurrentStepIndex(stepIdx);
          currentStepIndexRef.current = stepIdx;
          onHighlightField(targetFieldId);
          scrollToAndHighlightDomElement(targetFieldId);
        }
      }

      setConversationalState('ASKING');
      setConversationLog(prev => [...prev, { sender: 'ai', text: question, stateTag: 'ASKING' }]);

      speakAssistant(question, () => {
        isProcessingAnswerRef.current = false;
      });
      return;
    }

    if (completeToolResult) {
      setConversationalState('COMPLETED');
      const doneReply = decision.userResponse || completeToolResult.result?.summaryMessage || 'Task completed successfully.';
      setConversationLog(prev => [...prev, { sender: 'ai', text: doneReply, stateTag: 'COMPLETED' }]);

      speakAssistant(doneReply, () => {
        isProcessingAnswerRef.current = false;
      });
      return;
    }

    // Default Fallback
    const fallbackResponse = decision.userResponse || 'Processing your request...';
    setConversationalState('ASKING');
    setConversationLog(prev => [...prev, { sender: 'ai', text: fallbackResponse, stateTag: 'ASKING' }]);

    speakAssistant(fallbackResponse, () => {
      isProcessingAnswerRef.current = false;
    });
  };

  const processLauncherGoal = (query: string) => {
    const intent = shadowEngine.detectIntent(query, currentEffectiveModel, accessibilitySettings);

    if (intent.type === 'unsupported-goal') {
      setUnsupportedQuery(query);
      setCurrentView('unsupported');
      speakAssistant(`I understand you want to ${query}, but this portal does not support that service.`);
      return;
    }

    if (intent.type === 'apply-service' && intent.interpretation) {
      setActiveInterpretation(null);
      startTaskFlow(intent.interpretation.serviceId);
      return;
    }

    if (intent.type === 'simplify-page') {
      onSetSimplifiedMode(true);
      const reply = "I've simplified this webpage layout and converted legal terms into plain language.";
      setConversationLog(prev => [...prev, { sender: 'ai', text: reply }]);
      speakAssistant(reply);
      return;
    }

    setActiveInterpretation(null);
    startTaskFlow(currentEffectiveModel.services[0]?.id || 'income-certificate');
  };

  const launchAutopilotFromInterpretation = () => {
    if (!activeInterpretation) return;
    startTaskFlow(activeInterpretation.serviceId);
  };

  const triggerAutopilotDemo = () => {
    const demoGoal = currentEffectiveModel.category === 'healthcare' 
      ? "I want to book an appointment with a cardiologist" 
      : currentEffectiveModel.category === 'education'
        ? "I want to register for a course"
        : "I want to apply for an income certificate";

    processLauncherGoal(demoGoal);
  };

  const startTaskFlow = (serviceId: string) => {
    const taskFlow = shadowEngine.buildTaskFlow(serviceId, currentEffectiveModel, accessibilitySettings);
    
    // Set synchronized state and refs
    setActiveInterpretation(null);
    setActiveTaskFlow(taskFlow);
    activeTaskFlowRef.current = taskFlow;
    setCurrentStepIndex(0);
    currentStepIndexRef.current = 0;

    setCurrentView('guided-task');
    setConversationalState('ASKING');

    const firstStep = taskFlow.steps[0];
    const targetDomId = firstStep.originalElementId || firstStep.fieldId;
    onHighlightField(targetDomId);
    scrollToAndHighlightDomElement(targetDomId);

    const initMsg = `Hi! I'll guide you step-by-step through ${taskFlow.serviceTitle}. ${firstStep.prompt}`;
    lastAskedQuestionIdRef.current = firstStep.fieldId;

    setConversationLog([
      { sender: 'ai', text: initMsg, stateTag: 'ASKING' }
    ]);

    // Start Authoritative Voice Session ONCE
    voiceService.startSession();

    speakAssistant(initMsg, () => {
      isProcessingAnswerRef.current = false;
    });
  };

  const confirmTaskSubmission = () => {
    setConversationalState('COMPLETED');
    setCurrentStepIndex(activeTaskFlow?.steps.length || 0);
    const finalMsg = `TASK COMPLETED: Your application for ${activeTaskFlow?.serviceTitle} is ready. Demo environment only.`;
    setConversationLog(prev => [...prev, { sender: 'ai', text: finalMsg, stateTag: 'COMPLETED' }]);
    speakAssistant(finalMsg);
  };

  const dynamicActions = shadowEngine.buildDynamicActions(currentEffectiveModel);

  const getSelectedFieldElement = (): PageElement | null => {
    if (!selectedExplainFieldId) return null;
    return (
      currentEffectiveModel.formFields.find(f => f.id === selectedExplainFieldId) ||
      currentEffectiveModel.complexTerms.find(t => t.id === selectedExplainFieldId) ||
      null
    );
  };

  return (
    <div className="shadow-ui-panel h-full flex flex-col bg-slate-900 border-l border-slate-800 text-slate-100 shadow-2xl relative transition-all duration-300 font-sans">
      
      {/* Header */}
      <header className="p-4 bg-slate-950/90 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="bg-teal-500 text-slate-950 p-1.5 rounded-lg font-bold">
            <Brain className="w-4 h-4" />
          </div>
          <div>
            <h2 className="font-bold text-sm">Shadow Engine AI Agent</h2>
            <div className="flex items-center gap-1 text-[10px] text-teal-400 font-semibold uppercase">
              <span>{aiReasoningService.getProviderName()}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Complexity View Toggle */}
          <div className="bg-slate-900 border border-slate-800 p-0.5 rounded-lg flex text-[10px] font-bold">
            <button
              onClick={() => setComplexityDisplayMode('SHADOW')}
              className={`px-2 py-0.5 rounded transition-all ${
                complexityDisplayMode === 'SHADOW' 
                  ? 'bg-emerald-500 text-slate-950 shadow-sm' 
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              🟢 SHADOW
            </button>
            <button
              onClick={() => setComplexityDisplayMode('ORIGINAL')}
              className={`px-2 py-0.5 rounded transition-all ${
                complexityDisplayMode === 'ORIGINAL' 
                  ? 'bg-rose-500 text-white shadow-sm' 
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              🔴 ORIGINAL
            </button>
          </div>

          <button 
            onClick={onResetAll}
            className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs"
            title="Reset Demo"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>
      </header>

      {/* PAGE SOURCE Selector Toolbar */}
      <section className="px-4 py-2 bg-slate-950 border-b border-slate-800 flex items-center justify-between text-xs font-mono">
        <div className="flex items-center gap-1.5 text-slate-400">
          <Cpu className="w-3.5 h-3.5 text-amber-400" />
          <span className="font-bold">PAGE SOURCE:</span>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => onSetPageSourceMode('LIVE_DOM')}
            className={`px-2.5 py-1 rounded text-[11px] font-bold transition-all flex items-center gap-1 ${
              pageSourceMode === 'LIVE_DOM'
                ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            <span>● Live DOM</span>
          </button>
          <button
            onClick={() => onSetPageSourceMode('MOCK_MODEL')}
            className={`px-2.5 py-1 rounded text-[11px] font-bold transition-all flex items-center gap-1 ${
              pageSourceMode === 'MOCK_MODEL'
                ? 'bg-teal-500 text-slate-950 shadow-md shadow-teal-500/20'
                : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            <span>○ Mock Model</span>
          </button>
        </div>
      </section>

      {/* Modes Toolbar */}
      <section className="px-4 py-2 bg-slate-950/40 border-b border-slate-800 flex items-center justify-between text-xs overflow-x-auto gap-2 shrink-0">
        <div className="flex items-center gap-1 shrink-0 text-slate-400">
          <Sliders className="w-3.5 h-3.5 text-teal-400" />
          <span>Modes:</span>
        </div>
        <div className="flex gap-1.5 shrink-0">
          <button
            onClick={() => {
              const val = !accessibilitySettings.voiceMode;
              onUpdateSetting('voiceMode', val);
              if (val) voiceService.startSession();
              else voiceService.stopSession();
            }}
            className={`px-2.5 py-1 rounded text-[11px] font-bold transition-all flex items-center gap-1 ${
              accessibilitySettings.voiceMode || voiceService.isVoiceActive() ? 'bg-amber-400 text-slate-950 shadow-sm' : 'bg-slate-800 text-slate-300'
            }`}
          >
            <Volume2 className="w-3 h-3" /> Hands-Free Voice
          </button>
          <button
            onClick={() => onUpdateSetting('largeText', !accessibilitySettings.largeText)}
            className={`px-2 py-1 rounded text-[11px] font-semibold transition-all ${
              accessibilitySettings.largeText ? 'bg-teal-500 text-slate-950' : 'bg-slate-800 text-slate-300'
            }`}
          >
            Large Text
          </button>
          <button
            onClick={() => onUpdateSetting('highContrast', !accessibilitySettings.highContrast)}
            className={`px-2 py-1 rounded text-[11px] font-semibold transition-all ${
              accessibilitySettings.highContrast ? 'bg-teal-500 text-slate-950' : 'bg-slate-800 text-slate-300'
            }`}
          >
            High Contrast
          </button>
        </div>
      </section>

      {/* Page Scanning Overlay */}
      {isScanning && (
        <div className="p-6 bg-slate-950/90 flex flex-col items-center justify-center text-center space-y-4 border-b border-slate-800">
          <div className="w-10 h-10 rounded-full border-2 border-teal-500 border-t-transparent animate-spin flex items-center justify-center">
            <Sparkle className="w-4 h-4 text-teal-400" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-teal-400">
              {pageSourceMode === 'LIVE_DOM' ? "Parsing Live Browser DOM..." : "Understanding page model..."}
            </h3>
            <p className="text-xs text-slate-400 mt-1 font-mono">
              {[
                "Reading page structure...",
                "Finding important actions...",
                "Identifying complex information...",
                "Detecting accessibility barriers...",
                "Building your simplified interface..."
              ][scanStep]}
            </p>
          </div>
        </div>
      )}

      {/* Main View Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        
        {/* Navigation Sub-tabs */}
        {!accessibilitySettings.reduceInfo && (
          <div className="flex gap-1.5 text-[11px] border-b border-slate-800 pb-2 overflow-x-auto">
            <button 
              onClick={() => setCurrentView('home')}
              className={`px-2.5 py-1 rounded-lg font-bold transition-all ${
                currentView === 'home' || currentView === 'interpretation' || currentView === 'guided-task' 
                  ? 'bg-teal-500/10 text-teal-400 border border-teal-500/30' 
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Assistant Conversation
            </button>
            <button 
              onClick={() => setCurrentView('dom-analysis')}
              className={`px-2.5 py-1 rounded-lg font-bold transition-all ${
                currentView === 'dom-analysis' 
                  ? 'bg-amber-500/10 text-amber-400 border border-amber-500/30' 
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              DOM Analysis
            </button>
            <button 
              onClick={() => setCurrentView('barriers')}
              className={`px-2.5 py-1 rounded-lg font-bold transition-all ${
                currentView === 'barriers' 
                  ? 'bg-teal-500/10 text-teal-400 border border-teal-500/30' 
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Barriers
            </button>
            <button 
              onClick={() => setCurrentView('explain')}
              className={`px-2.5 py-1 rounded-lg font-bold transition-all ${
                currentView === 'explain' 
                  ? 'bg-teal-500/10 text-teal-400 border border-teal-500/30' 
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Explainer
            </button>
          </div>
        )}

        {/* VIEW: LIVE DOM INSPECTION */}
        {currentView === 'dom-analysis' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-amber-400 uppercase flex items-center gap-1.5">
                <Cpu className="w-4 h-4" /> Live DOM Inspection
              </span>
              <button
                onClick={runAnalysisEngine}
                className="px-2.5 py-1 bg-amber-500 text-slate-950 font-bold rounded text-[10px] flex items-center gap-1"
              >
                <RefreshCw className="w-3 h-3" /> Re-scan DOM
              </button>
            </div>

            {extractedDomMetrics ? (
              <div className="bg-slate-950/80 border border-amber-500/30 p-4 rounded-2xl space-y-3 font-mono text-xs">
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-800">
                    <span className="text-slate-400 text-[10px] block">Elements Detected</span>
                    <span className="text-white font-bold text-sm">{extractedDomMetrics.totalElements}</span>
                  </div>
                  <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-800">
                    <span className="text-slate-400 text-[10px] block">Interactive Elements</span>
                    <span className="text-amber-400 font-bold text-sm">{extractedDomMetrics.interactiveElements}</span>
                  </div>
                  <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-800">
                    <span className="text-slate-400 text-[10px] block">Form Inputs</span>
                    <span className="text-teal-400 font-bold text-sm">{extractedDomMetrics.inputs}</span>
                  </div>
                  <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-800">
                    <span className="text-slate-400 text-[10px] block">Potential Barriers</span>
                    <span className="text-rose-400 font-bold text-sm">{extractedDomMetrics.potentialBarriers}</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-slate-950/50 border border-slate-800 p-4 rounded-xl text-xs text-slate-400 text-center">
                Switch PAGE SOURCE to "● Live DOM" to inspect live browser DOM.
              </div>
            )}
          </div>
        )}

        {/* VIEW: HOME LAUNCHER */}
        {currentView === 'home' && (
          <div className="space-y-4">
            
            <div className="bg-slate-950/70 border border-teal-500/30 p-5 rounded-2xl space-y-4 text-center">
              <span className="inline-flex p-3 bg-teal-500/10 text-teal-400 rounded-full border border-teal-500/20">
                <Brain className="w-6 h-6" />
              </span>
              <div>
                <h3 className="text-base font-bold text-white">Hi. What would you like to accomplish?</h3>
                <p className="text-xs text-slate-400 mt-1">
                  Tell Shadow UI your goal in plain language. Our AI engine will inspect the page, reason over fields, and operate the website.
                </p>
              </div>

              {/* ONE-CLICK VOICE ACTIVATION BUTTON */}
              <button
                onClick={() => {
                  voiceService.startSession();
                  triggerAutopilotDemo();
                }}
                className="w-full py-3.5 bg-gradient-to-r from-teal-500 to-emerald-400 hover:from-teal-400 hover:to-emerald-300 text-slate-950 font-bold rounded-xl text-xs flex items-center justify-center gap-2 shadow-lg shadow-teal-500/20 cursor-pointer"
              >
                <Mic className="w-4 h-4" />
                🎤 Start AI Voice Conversation (One-Click)
              </button>
            </div>

            <div className="space-y-2">
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
                Suggested Tasks for {currentEffectiveModel.title}
              </span>
              <div className="grid grid-cols-1 gap-2">
                {dynamicActions.map((act) => (
                  <button
                    key={act.id}
                    onClick={() => {
                      if (act.actionType === 'start-task' && act.serviceId) {
                        startTaskFlow(act.serviceId);
                      } else {
                        handleUserInteraction(act.title);
                      }
                    }}
                    className="p-3 bg-slate-950/40 border border-slate-800 hover:border-teal-500 rounded-xl text-left transition-all hover:bg-slate-950/80 group flex items-center justify-between"
                  >
                    <div>
                      <div className="text-xs font-bold text-teal-400 flex items-center gap-2">
                        <span>{act.icon}</span>
                        <span>{act.title}</span>
                      </div>
                      <p className="text-[10px] text-slate-400 mt-0.5">{act.subtitle}</p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-teal-400" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* VIEW: AI INTERPRETATION CARD */}
        {currentView === 'interpretation' && activeInterpretation && (
          <div className="space-y-4">
            <button 
              onClick={() => setCurrentView('home')}
              className="flex items-center gap-1.5 text-xs text-teal-400 font-semibold hover:text-teal-300"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to launcher</span>
            </button>

            <div className="bg-slate-950/80 border border-teal-500/40 p-5 rounded-2xl space-y-4">
              <div className="flex items-center gap-2 text-xs text-teal-400 font-bold uppercase">
                <Sparkles className="w-4 h-4" />
                <span>AI Goal Interpretation</span>
              </div>

              <div className="bg-slate-900 p-3 rounded-xl border border-slate-800 space-y-1">
                <span className="text-[10px] text-slate-500 uppercase font-bold">You Said:</span>
                <p className="text-xs text-white font-semibold italic">"{activeInterpretation.rawGoal}"</p>
              </div>

              <div className="bg-teal-500/10 border border-teal-500/20 p-4 rounded-xl space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-400">Target Goal:</span>
                  <span className="text-white font-bold">{activeInterpretation.serviceTitle}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Estimated Steps:</span>
                  <span className="text-teal-300 font-bold">{activeInterpretation.estimatedSteps} questions</span>
                </div>
              </div>

              <button
                onClick={launchAutopilotFromInterpretation}
                className="w-full py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl text-xs flex items-center justify-center gap-2 shadow-lg"
              >
                <Zap className="w-4 h-4" />
                Start AI Autopilot Workflow
              </button>
            </div>
          </div>
        )}

        {/* VIEW: GUIDED CONVERSATIONAL TASK MODE */}
        {currentView === 'guided-task' && activeTaskFlow && (
          <div className="space-y-4">
            
            {/* STATE BADGE BAR */}
            <div className="bg-slate-950 border border-slate-800 p-2.5 rounded-xl flex items-center justify-between text-xs font-mono">
              <div className="flex items-center gap-2">
                <span className="text-slate-400 font-bold">VOICE & AI:</span>
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                  voiceControllerState === 'LISTENING' ? 'bg-rose-500 text-white animate-pulse' :
                  voiceControllerState === 'SPEAKING' ? 'bg-amber-400 text-slate-950 font-bold' :
                  voiceControllerState === 'UNDERSTANDING' ? 'bg-teal-400 text-slate-950' :
                  voiceControllerState === 'PAUSED' ? 'bg-slate-700 text-slate-300' :
                  'bg-teal-500/20 text-teal-300 border border-teal-500/30'
                }`}>
                  {voiceControllerState === 'LISTENING' ? '🎤 LISTENING...' :
                   voiceControllerState === 'SPEAKING' ? '🔊 AI SPEAKING...' :
                   voiceControllerState === 'UNDERSTANDING' ? '🧠 AI REASONING...' :
                   voiceControllerState === 'PAUSED' ? '⏸ PAUSED' :
                   '🟢 VOICE ACTIVE'}
                </span>
              </div>
              <span className="text-slate-400 text-[10px]">
                Step {currentStepIndex + 1} / {activeTaskFlow.steps.length}
              </span>
            </div>

            {/* VISUALLY DOMINANT CURRENT TASK CARD */}
            {currentStepIndex < activeTaskFlow.steps.length - 1 && (
              <div className="bg-slate-950/90 border-2 border-teal-500/50 p-5 rounded-2xl space-y-4 shadow-xl shadow-teal-500/5">
                <div className="flex items-center justify-between text-xs border-b border-slate-800 pb-2">
                  <span className="text-teal-400 font-bold uppercase tracking-wide flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4" />
                    {activeTaskFlow.steps[currentStepIndex].simplifiedLabel}
                  </span>
                  {currentStepIndex > 0 && (
                    <button
                      onClick={() => handleUserInteraction('go back')}
                      className="text-[11px] text-slate-400 hover:text-white flex items-center gap-1"
                    >
                      <Edit3 className="w-3.5 h-3.5 text-teal-400" />
                      Go Back
                    </button>
                  )}
                </div>

                {/* Question Prompt */}
                <div className="space-y-1">
                  <h3 className="text-base text-white font-bold leading-snug">
                    "{activeTaskFlow.steps[currentStepIndex].prompt}"
                  </h3>
                  {activeTaskFlow.steps[currentStepIndex].example && (
                    <span className="text-xs text-slate-400 block italic">
                      Example: {activeTaskFlow.steps[currentStepIndex].example}
                    </span>
                  )}
                </div>

                {/* Interim Live Speech Transcript Feedback */}
                {interimSpeechText && (
                  <div className="bg-rose-500/10 border border-rose-500/30 p-2.5 rounded-xl text-xs text-rose-300 italic flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping"></span>
                    <span>Listening: "{interimSpeechText}"...</span>
                  </div>
                )}

                {/* State: EXPLAINING / PAUSED */}
                {pausedExplanation && (
                  <div className="bg-teal-500/10 border border-teal-500/30 p-3.5 rounded-xl space-y-2 text-xs text-teal-100">
                    <div className="flex items-center gap-1.5 text-teal-400 font-bold uppercase text-[10px]">
                      <HelpCircle className="w-4 h-4" /> Explanation for {activeTaskFlow.steps[currentStepIndex].simplifiedLabel}
                    </div>
                    <p className="leading-relaxed">{pausedExplanation}</p>
                    <div className="pt-2 border-t border-teal-500/20 flex gap-2">
                      <button
                        onClick={() => handleUserInteraction('continue')}
                        className="px-3 py-1.5 bg-emerald-500 text-slate-950 font-bold rounded-lg text-xs flex items-center gap-1.5"
                      >
                        <PlayCircle className="w-3.5 h-3.5" /> Continue Workflow
                      </button>
                    </div>
                  </div>
                )}

                {/* Quick Conversational Helper Action Buttons */}
                <div className="flex gap-2 text-xs pt-1">
                  <button
                    onClick={() => handleUserInteraction('what does that mean')}
                    className="flex-1 p-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-xl text-slate-300 font-semibold flex items-center justify-center gap-1.5"
                  >
                    <HelpCircle className="w-3.5 h-3.5 text-teal-400" />
                    <span>❓ What does this mean?</span>
                  </button>

                  <button
                    onClick={() => {
                      const step = activeTaskFlow.steps[currentStepIndex];
                      const targetDomId = step.originalElementId || step.fieldId;
                      onHighlightField(targetDomId);
                      scrollToAndHighlightDomElement(targetDomId);
                    }}
                    className="flex-1 p-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-xl text-slate-300 font-semibold flex items-center justify-center gap-1.5"
                  >
                    <MapPin className="w-3.5 h-3.5 text-teal-400" />
                    <span>📍 Take me there</span>
                  </button>
                </div>
              </div>
            )}

            {/* Task Review & Final Confirmation */}
            {currentStepIndex === activeTaskFlow.steps.length - 1 && (
              <div className="bg-slate-950/90 border border-emerald-500/40 p-4 rounded-2xl space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-emerald-400 uppercase">Application Ready for Submission</h4>
                  <span className="text-[10px] bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded font-bold">100% Prepared</span>
                </div>

                <div className="bg-slate-900 p-3 rounded-xl border border-slate-800 space-y-2 text-xs">
                  {Object.keys(formValues).map((key) => (
                    <div key={key} className="flex justify-between border-b border-slate-800/50 pb-1.5">
                      <span className="text-slate-400 capitalize">{key}:</span>
                      <span className="text-white font-semibold">{formValues[key] || 'Provided'}</span>
                    </div>
                  ))}
                </div>

                <button 
                  onClick={confirmTaskSubmission}
                  className="w-full py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl text-xs flex items-center justify-center gap-2 shadow-lg"
                >
                  <FileCheck2 className="w-4 h-4" />
                  Confirm & Complete Task
                </button>
              </div>
            )}

            {/* Completed Screen */}
            {currentStepIndex >= activeTaskFlow.steps.length && (
              <div className="bg-slate-950/90 border border-emerald-500 p-5 rounded-2xl text-center space-y-4">
                <span className="inline-flex p-3 bg-emerald-500/10 text-emerald-400 rounded-full border border-emerald-500/20">
                  <CheckCircle className="w-8 h-8" />
                </span>
                <div>
                  <h3 className="text-base font-bold text-emerald-400">✓ TASK COMPLETED</h3>
                  <p className="text-xs text-slate-300 mt-1">
                    Application for <span className="font-bold text-white">{activeTaskFlow.serviceTitle}</span> is prepared.
                  </p>
                </div>
                <button
                  onClick={() => {
                    voiceService.stopSession();
                    setCurrentView('home');
                  }}
                  className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-white font-semibold rounded-xl text-xs"
                >
                  Return to Launcher
                </button>
              </div>
            )}

            {/* COMPACT CONVERSATION HISTORY LOG */}
            <div className="space-y-2.5 pt-3 border-t border-slate-800">
              <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider block">Conversation History</span>
              {conversationLog.map((msg, index) => (
                <div key={index} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                    msg.sender === 'user'
                      ? 'bg-teal-500 text-slate-950 font-semibold rounded-tr-none shadow-md'
                      : 'bg-slate-950 border border-slate-800 text-slate-200 rounded-tl-none space-y-1'
                  }`}>
                    {msg.sender === 'ai' && (
                      <span className="text-[9px] text-teal-400 font-bold uppercase tracking-wider block">
                        🟢 Shadow UI {msg.stateTag ? `[${msg.stateTag}]` : ''}
                      </span>
                    )}
                    <p>{msg.text}</p>
                  </div>
                </div>
              ))}
              <div ref={logEndRef} />
            </div>

          </div>
        )}

        {/* VIEW: UNSUPPORTED GOAL SCREEN */}
        {currentView === 'unsupported' && (
          <div className="space-y-4">
            <button 
              onClick={() => setCurrentView('home')}
              className="flex items-center gap-1.5 text-xs text-teal-400 font-semibold hover:text-teal-300"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to launcher</span>
            </button>

            <div className="bg-slate-950/80 border border-rose-500/30 p-5 rounded-2xl space-y-4">
              <div className="flex items-center gap-2 text-xs text-rose-400 font-bold uppercase">
                <AlertTriangle className="w-4 h-4" />
                <span>Service Not Supported</span>
              </div>

              <div className="bg-slate-900 p-3 rounded-xl border border-slate-800 text-xs">
                <p className="text-slate-300">
                  I understand you want to <span className="text-white font-bold">"{unsupportedQuery}"</span>, but <span className="text-teal-400 font-bold">{currentEffectiveModel.title}</span> does not provide that service.
                </p>
              </div>

              <div className="space-y-2">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
                  Supported Services:
                </span>
                {currentEffectiveModel.services.map(s => (
                  <button
                    key={s.id}
                    onClick={() => startTaskFlow(s.id)}
                    className="w-full p-2.5 bg-slate-900 border border-slate-800 hover:border-teal-500 rounded-xl text-left text-xs font-semibold text-teal-300 flex items-center justify-between"
                  >
                    <span>{s.simplifiedLabel || s.label}</span>
                    <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* VIEW: ACCESSIBILITY BARRIERS */}
        {currentView === 'barriers' && accessibilityReport && (
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-teal-400 uppercase tracking-wider">
              <ShieldAlert className="w-4 h-4" />
              <span>Potential Accessibility Barriers</span>
            </div>

            <div className="space-y-2">
              {accessibilityReport.mappings.map((item, idx) => (
                <div key={idx} className="bg-slate-950/60 border border-slate-800 p-3 rounded-xl space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-rose-400 font-semibold flex items-center gap-1.5">
                      <span>⚠</span> {item.barrier}
                    </span>
                  </div>
                  <div className="text-[11px] text-teal-200 bg-teal-500/10 border border-teal-500/20 p-2 rounded-lg mt-1 flex items-center gap-2">
                    <span>{item.icon}</span>
                    <div>
                      <span className="font-bold block text-[10px] text-teal-400 uppercase">How Shadow UI Helps</span>
                      <span>{item.shadowSolution}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* VIEW: EXPLAIN TERMINOLOGY */}
        {currentView === 'explain' && (
          <div className="space-y-4">
            <button 
              onClick={() => setCurrentView('home')}
              className="flex items-center gap-1.5 text-xs text-teal-400 font-semibold hover:text-teal-300"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to launcher</span>
            </button>

            <div className="bg-slate-950/50 border border-slate-800 p-4 rounded-2xl space-y-4">
              <div className="flex items-center gap-2 text-xs text-teal-400 font-bold uppercase">
                <BookOpen className="w-4 h-4" />
                <span>Page Terminology Explainer</span>
              </div>

              <div>
                <label className="block text-[10px] text-slate-500 uppercase font-semibold mb-1.5">Select element to explain:</label>
                <select
                  value={selectedExplainFieldId || ''}
                  onChange={(e) => {
                    const val = e.target.value;
                    setSelectedExplainFieldId(val);
                    const el = getSelectedFieldElement();
                    if (el && el.explanation) {
                      speakAssistant(`${el.label} means: ${el.explanation}`);
                    }
                  }}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white"
                >
                  <option value="">-- Choose Field / Term --</option>
                  {currentEffectiveModel.formFields.map(f => (
                    <option key={f.id} value={f.id}>{f.label}</option>
                  ))}
                  {currentEffectiveModel.complexTerms.map(t => (
                    <option key={t.id} value={t.id}>{t.label}</option>
                  ))}
                </select>
              </div>

              {selectedExplainFieldId && getSelectedFieldElement() && (
                <div className="space-y-3 border-t border-slate-800 pt-3">
                  <div>
                    <h4 className="text-[10px] text-slate-400 font-bold uppercase">Original Wording:</h4>
                    <p className="text-xs font-semibold text-slate-300">{getSelectedFieldElement()?.label}</p>
                  </div>

                  <div className="bg-teal-500/10 border border-teal-500/20 p-3 rounded-xl space-y-1">
                    <span className="text-[10px] bg-teal-500/20 text-teal-400 px-2 py-0.5 rounded font-bold uppercase">
                      Simple explanation
                    </span>
                    <p className="text-xs text-teal-100 leading-relaxed">
                      {getSelectedFieldElement()?.explanation}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* DEVELOPER AI & VOICE REASONING DEBUG PANEL (Collapsible Drawer at Bottom) */}
      <div className="bg-slate-950 border-t border-slate-800 text-[10px] font-mono shrink-0">
        <button
          onClick={() => setIsDebugPanelOpen(!isDebugPanelOpen)}
          className="w-full px-4 py-1.5 bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white flex items-center justify-between cursor-pointer"
        >
          <div className="flex items-center gap-1.5 text-teal-400 font-bold">
            <Terminal className="w-3 h-3" />
            <span>AI ENGINE DEBUG PANEL ({aiReasoningService.getProviderName()})</span>
          </div>
          {isDebugPanelOpen ? <ChevronDown className="w-3 h-3" /> : <ChevronUp className="w-3 h-3" />}
        </button>

        {isDebugPanelOpen && (
          <div className="p-3 bg-slate-950 border-t border-slate-900 max-h-48 overflow-y-auto space-y-2 text-slate-300">
            <div className="grid grid-cols-2 gap-2 text-[10px] border-b border-slate-800 pb-2">
              <div><span className="text-slate-500">AI Mode:</span> <span className="text-emerald-400 font-bold">{aiReasoningService.getProviderName()}</span></div>
              <div><span className="text-slate-500">Voice Session:</span> <span className="text-teal-300 font-bold">{voiceService.isVoiceActive() ? 'ACTIVE' : 'IDLE'}</span></div>
              <div><span className="text-slate-500">Current Goal:</span> <span className="text-amber-300 font-bold truncate">{activeTaskFlow?.serviceTitle || 'N/A'}</span></div>
              <div><span className="text-slate-500">Target Field:</span> <span className="text-teal-300 font-bold">{activeTaskFlow?.steps[currentStepIndex]?.fieldId || 'N/A'}</span></div>
            </div>

            {latestAiDecision && (
              <div className="bg-slate-900 p-2 rounded border border-slate-800 space-y-1 text-[9px]">
                <div className="text-teal-400 font-bold">Thought Summary / Rationale:</div>
                <div className="text-white italic">{latestAiDecision.thoughtSummary}</div>
                {latestToolResults.length > 0 && (
                  <div className="text-slate-400 pt-1">
                    <span className="font-bold text-amber-300">Tool Calls Executed:</span>{' '}
                    {latestToolResults.map(r => `${r.tool} (success: ${r.success})`).join(', ')}
                  </div>
                )}
              </div>
            )}

            <div className="space-y-1 pt-1">
              <span className="text-slate-500 font-bold block">Event Trace:</span>
              {debugLog.slice(0, 5).map((log, idx) => (
                <div key={idx} className="flex gap-2 text-[9px] font-mono">
                  <span className="text-slate-500">{log.time}</span>
                  <span className="text-amber-400 font-semibold">[{log.type}]</span>
                  <span className="text-slate-300 truncate">{log.details}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Hero Input Footer */}
      <footer className="p-4 bg-slate-950/90 border-t border-slate-800 space-y-3 shrink-0">
        {voiceControllerState === 'LISTENING' && (
          <div className="flex items-center gap-2 bg-rose-500/10 border border-rose-500/30 p-2 rounded-xl justify-center text-xs text-rose-400 font-bold animate-pulse">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500 voice-pulse"></span>
            <span>🎤 Listening automatically... Speak now</span>
          </div>
        )}

        <div className="flex items-center gap-2">
          {/* Voice Session Toggle Button */}
          <button
            onClick={() => {
              if (voiceService.isVoiceActive()) {
                voiceService.stopSession();
              } else {
                voiceService.startSession();
              }
            }}
            className={`px-3 py-2.5 rounded-full flex items-center gap-2 shrink-0 font-bold text-xs transition-all ${
              voiceService.isVoiceActive()
                ? 'bg-rose-500 hover:bg-rose-600 text-white voice-pulse shadow-lg shadow-rose-500/20' 
                : 'bg-teal-500 hover:bg-teal-400 text-slate-950 shadow-md shadow-teal-500/20'
            }`}
            title={voiceService.isVoiceActive() ? "Stop Voice Session" : "Start Hands-Free Voice Session"}
          >
            {voiceService.isVoiceActive() ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            <span>{voiceService.isVoiceActive() ? 'Voice Active' : 'Voice Session'}</span>
          </button>

          <div className="flex-1 relative flex items-center bg-slate-900 border border-slate-800 rounded-full py-1 pl-4 pr-1 focus-within:border-teal-500">
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  handleUserInteraction(chatInput);
                }
              }}
              placeholder={currentView === 'guided-task' ? "Speak or type your answer..." : "Tell Shadow UI what you want to do..."}
              className="w-full bg-transparent border-none outline-none text-xs text-white pr-8 py-1.5"
            />
            <button
              onClick={() => handleUserInteraction(chatInput)}
              className="w-7 h-7 rounded-full bg-slate-800 text-white flex items-center justify-center hover:bg-slate-700 shrink-0"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
