import type { PageModel } from '../../models/pageModel';
import type { AgentState, AgentDecision, PageContext, ToolResult } from './types';
import { aiProvider } from './aiProvider';
import { toolExecutor } from './toolExecutor';

export const reasoningEngine = {
  buildPageContext: (pageModel: PageModel, currentFormValues: Record<string, string>): PageContext => {
    return {
      pageId: pageModel.id,
      title: pageModel.title,
      category: pageModel.category,
      url: pageModel.url,
      availableServices: pageModel.services.map(s => ({ id: s.id, label: s.simplifiedLabel || s.label, description: s.description })),
      formFields: pageModel.formFields.map(f => ({
        id: f.id,
        label: f.label,
        simplifiedLabel: f.simplifiedLabel,
        type: f.type,
        required: !!f.required,
        options: f.options,
        currentValue: currentFormValues[f.id] || currentFormValues[f.originalElementId || ''] || '',
        originalElementId: f.originalElementId || f.id
      })),
      complexTerms: pageModel.complexTerms.map(t => ({
        id: t.id,
        label: t.label,
        explanation: t.explanation || 'Contextual guidance.'
      }))
    };
  },

  // Main Agent Loop: OBSERVE -> REASON -> ACT -> OBSERVE
  processUserTurn: async (
    userUtterance: string,
    pageModel: PageModel,
    formValues: Record<string, string>,
    knownValues: Record<string, string>
  ): Promise<{ decision: AgentDecision; toolResults: ToolResult[]; updatedKnownValues: Record<string, string> }> => {
    // 1. OBSERVE PAGE CONTEXT
    const pageContext = reasoningEngine.buildPageContext(pageModel, formValues);

    const agentState: AgentState = {
      goal: userUtterance,
      pageContext,
      knownValues: { ...formValues, ...knownValues },
      history: [{ role: 'user', content: userUtterance }]
    };

    console.log('[AI REASONING ENGINE] Observing Page Context:', pageContext);

    // 2. LLM REASON & PLAN
    const decision = await aiProvider.generateDecision(agentState, userUtterance);
    console.log('[AI REASONING ENGINE] LLM Decision Generated:', decision);

    // 3. EXECUTE SAFE DETERMINISTIC TOOLS
    const toolResults: ToolResult[] = [];
    const updatedKnownValues: Record<string, string> = { ...knownValues };

    if (decision.extractedValues) {
      Object.assign(updatedKnownValues, decision.extractedValues);
    }

    for (const toolCall of decision.toolCalls) {
      console.log('[AI REASONING ENGINE] Executing Tool Call:', toolCall);
      const res = toolExecutor.executeTool(toolCall, pageContext);
      toolResults.push(res);

      if (res.success && (toolCall.tool === 'set_input_value' || toolCall.tool === 'select_option')) {
        const fieldId = toolCall.arguments.elementId;
        const val = toolCall.arguments.value || toolCall.arguments.optionValue;
        if (fieldId && val) {
          updatedKnownValues[fieldId] = String(val);
        }
      }
    }

    return {
      decision,
      toolResults,
      updatedKnownValues
    };
  }
};
