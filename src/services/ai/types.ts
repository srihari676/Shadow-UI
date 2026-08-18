import type { UserPreferences } from '../shadowEngine/types';

export interface FormFieldContext {
  id: string;
  label: string;
  simplifiedLabel?: string;
  type: string;
  required: boolean;
  options?: string[];
  currentValue?: string;
  originalElementId?: string;
}

export interface PageContext {
  pageId: string;
  title: string;
  category: string;
  url: string;
  availableServices: { id: string; label: string; description?: string }[];
  formFields: FormFieldContext[];
  complexTerms: { id: string; label: string; explanation: string }[];
}

export interface ToolArgumentSchema {
  name: string;
  type: 'string' | 'number' | 'boolean' | 'object';
  description: string;
  required?: boolean;
}

export interface ToolDefinition {
  name: string;
  description: string;
  parameters: ToolArgumentSchema[];
}

export interface ToolCall {
  id: string;
  tool: string;
  arguments: Record<string, any>;
}

export interface ToolResult {
  toolCallId: string;
  tool: string;
  success: boolean;
  result?: any;
  error?: string;
}

export interface AgentDecision {
  thoughtSummary: string;
  toolCalls: ToolCall[];
  userResponse?: string;
  nextSuggestedState?: string;
  extractedValues?: Record<string, string>;
}

export interface AgentState {
  goal: string;
  pageContext: PageContext;
  knownValues: Record<string, string>;
  userPreferences?: UserPreferences;
  history: { role: 'user' | 'assistant' | 'tool'; content: string; toolCalls?: ToolCall[] }[];
}
