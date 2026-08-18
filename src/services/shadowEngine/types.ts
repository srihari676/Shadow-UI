import type { PageElement } from '../../models/pageModel';

export type ConversationalState = 
  | 'IDLE' 
  | 'LISTENING' 
  | 'UNDERSTANDING' 
  | 'FILLING' 
  | 'CONFIRMING' 
  | 'ASKING' 
  | 'EXPLAINING' 
  | 'WAITING_FOR_CONTINUE' 
  | 'CORRECTING' 
  | 'COMPLETED' 
  | 'ERROR';

export interface PageAnalysisResult {
  pageId: string;
  title: string;
  totalInteractiveElements: number;
  totalFormFields: number;
  totalComplexTerms: number;
  totalServices: number;
  totalNavigationPaths: number;
  originalComplexity: 'HIGH' | 'MEDIUM' | 'LOW';
  shadowComplexity: 'LOW';
  reducedChoicesCount: number;
}

export interface BarrierMapping {
  barrier: string;
  shadowSolution: string;
  icon: string;
}

export interface AccessibilityReport {
  pageId: string;
  detectedBarriers: string[];
  mappings: BarrierMapping[];
}

export interface TaskFlowStep {
  stepIndex: number;
  totalSteps: number;
  fieldId: string;
  prompt: string;
  voicePrompt: string;
  example?: string;
  placeholder?: string;
  simplifiedLabel: string;
  explanation: string;
  originalElementId?: string;
}

export interface TaskFlow {
  serviceId: string;
  serviceTitle: string;
  steps: TaskFlowStep[];
}

export interface GoalInterpretation {
  rawGoal: string;
  serviceTitle: string;
  serviceId: string;
  actionType: string;
  estimatedSteps: number;
  accessibilityProfile: {
    voiceFirst: boolean;
    simpleLanguage: boolean;
    largeControls: boolean;
    reduceInfo: boolean;
  };
}

export interface IntentResult {
  type: 'apply-service' | 'check-status' | 'explain-term' | 'simplify-page' | 'unsupported-goal' | 'correct-answer' | 'unknown';
  targetService?: PageElement;
  targetField?: PageElement;
  userQuery?: string;
  confidence: number;
  interpretation?: GoalInterpretation;
}

export interface UserPreferences {
  largeText: boolean;
  highContrast: boolean;
  voiceMode: boolean;
  simpleLanguage: boolean;
  largeControls: boolean;
  reduceInfo: boolean;
}
