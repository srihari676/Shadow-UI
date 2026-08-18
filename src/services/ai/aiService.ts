import { reasoningEngine } from './reasoningEngine';
import { aiProvider } from './aiProvider';
import { toolExecutor } from './toolExecutor';

export * from './types';
export * from './toolDefinitions';
export * from './prompts';

export const aiReasoningService = {
  processUserTurn: reasoningEngine.processUserTurn,
  getProviderName: () => aiProvider.getProviderName(),
  isRealAiActive: () => aiProvider.isRealAiActive(),
  executeTool: toolExecutor.executeTool
};
