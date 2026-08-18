import { useState, useEffect } from 'react';
import { ALL_PAGE_MODELS } from './models/pageModel';
import type { PageModel } from './models/pageModel';
import { MockPortalContainer } from './components/MockPortalContainer';
import { ShadowUiPanel } from './components/ShadowUiPanel';
import { scrollToAndHighlightDomElement } from './services/domExtractor/domHelpers';
import { Sparkles, RefreshCw, X, Globe, Cpu } from 'lucide-react';

export default function App() {
  // Portal Selection State: 'government' | 'healthcare' | 'education' | 'live-dom'
  const [activeCategoryKey, setActiveCategoryKey] = useState<'government' | 'healthcare' | 'education' | 'live-dom'>('government');
  const [pageSourceMode, setPageSourceMode] = useState<'LIVE_DOM' | 'MOCK_MODEL'>('MOCK_MODEL');

  const activePageModel: PageModel = activeCategoryKey === 'live-dom'
    ? ALL_PAGE_MODELS['government']
    : ALL_PAGE_MODELS[activeCategoryKey];

  // Dynamic Form Values for active portal
  const [formValues, setFormValues] = useState<Record<string, string>>({});
  const [highlightedField, setHighlightedField] = useState<string | null>(null);
  const [simplifiedMode, setSimplifiedMode] = useState(false);
  const [useSimpleWording, setUseSimpleWording] = useState<Record<string, boolean>>({});
  const [shadowUiOpen, setShadowUiOpen] = useState(false);

  // Accessibility Settings
  const [accessibilitySettings, setAccessibilitySettings] = useState({
    largeText: false,
    highContrast: false,
    voiceMode: false,
    simpleLanguage: false,
    largeControls: false,
    reduceInfo: false,
  });

  const handleUpdateFormValue = (field: string, value: string) => {
    setFormValues((prev) => ({ ...prev, [field]: value }));
  };

  const handleHighlightField = (field: string | null) => {
    setHighlightedField(field);
  };

  const handleToggleSimpleWording = (field: string) => {
    setUseSimpleWording((prev) => ({ ...prev, [field]: !prev[field] }));
  };

  const handleUpdateSetting = (key: string, value: boolean) => {
    setAccessibilitySettings((prev) => ({ ...prev, [key]: value }));
  };

  const handleExplainField = (fieldId: string) => {
    setShadowUiOpen(true);
    setTimeout(() => {
      window.dispatchEvent(new CustomEvent('explain-field', { detail: { fieldId } }));
    }, 100);
  };

  const handleResetAll = () => {
    setFormValues({});
    setHighlightedField(null);
    setSimplifiedMode(false);
    setUseSimpleWording({});
    setAccessibilitySettings({
      largeText: false,
      highContrast: false,
      voiceMode: false,
      simpleLanguage: false,
      largeControls: false,
      reduceInfo: false,
    });
  };

  useEffect(() => {
    const handleTakeMeThere = (e: CustomEvent<{ fieldId: string }>) => {
      const fieldId = e.detail.fieldId;
      setHighlightedField(fieldId);
      scrollToAndHighlightDomElement(fieldId);
    };

    window.addEventListener('take-me-there' as any, handleTakeMeThere);
    return () => {
      window.removeEventListener('take-me-there' as any, handleTakeMeThere);
    };
  }, []);

  const getAccessibilityClasses = () => {
    let classes = '';
    if (accessibilitySettings.largeText) classes += ' accessibility-large-text';
    if (accessibilitySettings.highContrast) classes += ' accessibility-high-contrast';
    if (accessibilitySettings.largeControls) classes += ' accessibility-large-controls';
    return classes;
  };

  return (
    <div className={`h-screen flex flex-col bg-slate-950 overflow-hidden font-sans select-none text-slate-100${getAccessibilityClasses()}`}>
      
      {/* Top Browser Header & Environment Selector */}
      <header className="h-12 bg-slate-900 border-b border-slate-800 flex items-center px-4 justify-between shrink-0">
        <div className="flex items-center gap-3">
          <div className="flex gap-1.5">
            <span className="w-3 h-3 rounded-full bg-rose-500"></span>
            <span className="w-3 h-3 rounded-full bg-amber-500"></span>
            <span className="w-3 h-3 rounded-full bg-emerald-500"></span>
          </div>

          <div className="h-4 w-px bg-slate-800" />

          {/* Environment Selector Dropdown */}
          <div className="flex items-center gap-2 text-xs">
            <Globe className="w-3.5 h-3.5 text-teal-400" />
            <span className="text-slate-400 font-semibold">Active Portal:</span>
            <select
              value={activeCategoryKey}
              onChange={(e) => {
                const val = e.target.value as 'government' | 'healthcare' | 'education' | 'live-dom';
                setActiveCategoryKey(val);
                if (val === 'live-dom') {
                  setPageSourceMode('LIVE_DOM');
                } else {
                  setPageSourceMode('MOCK_MODEL');
                }
                handleResetAll();
              }}
              className="bg-slate-950 border border-slate-800 text-teal-300 font-bold rounded-lg px-2.5 py-1 text-xs focus:outline-none focus:border-teal-500"
            >
              <option value="government">🏛️ Government Citizen Services (Mock Model)</option>
              <option value="healthcare">🏥 Central Healthcare Portal (Mock Model)</option>
              <option value="education">🎓 State University Academic Portal (Mock Model)</option>
              <option value="live-dom">⚡ Live DOM Test Website (Dynamic Real DOM Extraction)</option>
            </select>
          </div>
        </div>

        {/* Address Bar URL Display */}
        <div className="hidden md:flex flex-1 max-w-md mx-4 bg-slate-950 border border-slate-800 rounded-lg py-1 px-3 items-center justify-between text-[11px] text-slate-400">
          <div className="flex items-center gap-1.5 truncate">
            <span className="text-emerald-500">🔒 Secure</span>
            <span className="text-slate-600">|</span>
            <span className="truncate">
              {activeCategoryKey === 'live-dom' ? 'https://live-dom.local/test-website' : activePageModel.url}
            </span>
          </div>
          <button onClick={handleResetAll} className="text-slate-500 hover:text-slate-300" title="Reload Demo">
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="flex items-center gap-2">
          <div className="px-2 py-0.5 bg-amber-500/10 text-amber-400 border border-amber-500/20 text-[10px] rounded font-mono font-bold flex items-center gap-1">
            <Cpu className="w-3 h-3" />
            Phase 4 Real DOM Engine
          </div>
        </div>
      </header>

      {/* Main Layout Frame */}
      <div className="flex-1 flex overflow-hidden relative">
        
        {/* Active Mock / Real DOM Portal */}
        <div className={`flex-1 overflow-y-auto transition-all duration-300 ${shadowUiOpen ? 'pr-[400px]' : ''}`}>
          <MockPortalContainer
            activePageModel={activePageModel}
            formValues={formValues}
            onFieldChange={handleUpdateFormValue}
            highlightedField={highlightedField}
            onExplainField={handleExplainField}
            simplifiedMode={simplifiedMode}
            useSimpleWording={useSimpleWording}
            isLiveDomMode={activeCategoryKey === 'live-dom'}
          />
        </div>

        {/* Floating Activator Button */}
        {!shadowUiOpen && (
          <button
            onClick={() => setShadowUiOpen(true)}
            className="fixed bottom-6 right-6 z-50 px-5 py-3.5 bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold rounded-full shadow-lg shadow-teal-500/20 hover:scale-105 transition-all flex items-center gap-2 cursor-pointer animate-bounce"
            title="Activate Shadow UI Access Layer"
          >
            <Sparkles className="w-4.5 h-4.5 text-slate-950" />
            <span>✨ Shadow UI</span>
          </button>
        )}

        {/* Shadow UI Panel Overlay */}
        <div 
          className={`absolute top-0 right-0 h-full w-[400px] z-40 transition-transform duration-300 ease-in-out border-l border-slate-800 shadow-2xl ${
            shadowUiOpen ? 'translate-x-0' : 'translate-x-full'
          }`}
        >
          <button
            onClick={() => setShadowUiOpen(false)}
            className="absolute top-4 left-[-40px] w-10 h-10 bg-slate-900 border-l border-y border-slate-800 text-slate-400 hover:text-white rounded-l-xl flex items-center justify-center transition-colors shadow-lg z-50 cursor-pointer"
            title="Close Shadow UI Layer"
          >
            <X className="w-5 h-5" />
          </button>

          <ShadowUiPanel
            activePageModel={activePageModel}
            formValues={formValues}
            onUpdateFormValue={handleUpdateFormValue}
            onHighlightField={handleHighlightField}
            onSetSimplifiedMode={setSimplifiedMode}
            simplifiedMode={simplifiedMode}
            onToggleSimpleWording={handleToggleSimpleWording}
            useSimpleWording={useSimpleWording}
            onResetAll={handleResetAll}
            accessibilitySettings={accessibilitySettings}
            onUpdateSetting={handleUpdateSetting}
            pageSourceMode={pageSourceMode}
            onSetPageSourceMode={setPageSourceMode}
          />
        </div>

      </div>
    </div>
  );
}
