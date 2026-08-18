import { pageAnalyzer } from './pageAnalyzer';
import { accessibilityAnalyzer } from './accessibilityAnalyzer';
import { simplifier } from './simplifier';
import { intentEngine } from './intentEngine';
import { taskPlanner } from './taskPlanner';
import { shadowUIBuilder } from './shadowUIBuilder';

export * from './types';
export * from './shadowUIBuilder';

export const shadowEngine = {
  analyzePage: pageAnalyzer.analyzePage,
  analyzeAccessibility: accessibilityAnalyzer.analyzeAccessibility,
  simplifyElements: simplifier.simplifyElements,
  detectIntent: intentEngine.detectIntent,
  detectContextualIntent: intentEngine.detectContextualIntent,
  normalizeValue: intentEngine.normalizeValue,
  normalizeOptionValue: intentEngine.normalizeOptionValue,
  buildTaskFlow: taskPlanner.buildTaskFlow,
  buildDynamicActions: shadowUIBuilder.buildDynamicActions
};
