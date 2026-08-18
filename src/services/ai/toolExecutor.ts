import type { ToolCall, ToolResult, PageContext } from './types';
import { updateDomElementValue, scrollToAndHighlightDomElement } from '../domExtractor/domHelpers';

export const toolExecutor = {
  executeTool: (toolCall: ToolCall, pageContext: PageContext): ToolResult => {
    const { tool, arguments: args, id } = toolCall;

    try {
      if (tool === 'get_page_state') {
        return {
          toolCallId: id,
          tool,
          success: true,
          result: {
            pageTitle: pageContext.title,
            category: pageContext.category,
            fieldsCount: pageContext.formFields.length,
            fields: pageContext.formFields.map(f => ({ id: f.id, label: f.label, type: f.type, required: f.required }))
          }
        };
      }

      if (tool === 'set_input_value') {
        const { elementId, value } = args;
        if (!elementId || value === undefined) {
          return { toolCallId: id, tool, success: false, error: 'Missing elementId or value argument.' };
        }

        // Validate element in pageContext
        const field = pageContext.formFields.find(f => f.id === elementId || f.originalElementId === elementId);
        const targetDomId = field?.originalElementId || field?.id || elementId;

        // Perform native DOM update
        const domSuccess = updateDomElementValue(targetDomId, String(value));

        return {
          toolCallId: id,
          tool,
          success: domSuccess,
          result: {
            elementId: targetDomId,
            valueSet: value,
            fieldLabel: field?.simplifiedLabel || field?.label || targetDomId
          }
        };
      }

      if (tool === 'select_option') {
        const { elementId, optionValue } = args;
        if (!elementId || !optionValue) {
          return { toolCallId: id, tool, success: false, error: 'Missing elementId or optionValue argument.' };
        }

        const field = pageContext.formFields.find(f => f.id === elementId || f.originalElementId === elementId);
        const targetDomId = field?.originalElementId || field?.id || elementId;

        // Match best option if options array exists
        let selected = String(optionValue);
        if (field?.options && field.options.length > 0) {
          const matched = field.options.find(o => o.toLowerCase().includes(String(optionValue).toLowerCase()));
          if (matched) selected = matched;
        }

        const domSuccess = updateDomElementValue(targetDomId, selected);

        return {
          toolCallId: id,
          tool,
          success: domSuccess,
          result: {
            elementId: targetDomId,
            selectedOption: selected,
            fieldLabel: field?.simplifiedLabel || field?.label || targetDomId
          }
        };
      }

      if (tool === 'scroll_to_element') {
        const { elementId } = args;
        const field = pageContext.formFields.find(f => f.id === elementId || f.originalElementId === elementId);
        const targetDomId = field?.originalElementId || field?.id || elementId;

        const scrollSuccess = scrollToAndHighlightDomElement(targetDomId);

        return {
          toolCallId: id,
          tool,
          success: scrollSuccess,
          result: { elementId: targetDomId }
        };
      }

      if (tool === 'ask_user') {
        const { question, targetFieldId } = args;
        if (targetFieldId) {
          const field = pageContext.formFields.find(f => f.id === targetFieldId || f.originalElementId === targetFieldId);
          if (field) {
            scrollToAndHighlightDomElement(field.originalElementId || field.id);
          }
        }
        return {
          toolCallId: id,
          tool,
          success: true,
          result: { question, targetFieldId }
        };
      }

      if (tool === 'explain_element') {
        const { elementId, explanationText } = args;
        return {
          toolCallId: id,
          tool,
          success: true,
          result: { elementId, explanationText }
        };
      }

      if (tool === 'complete_task') {
        const { summaryMessage } = args;
        return {
          toolCallId: id,
          tool,
          success: true,
          result: { summaryMessage }
        };
      }

      return { toolCallId: id, tool, success: false, error: `Unknown tool: ${tool}` };
    } catch (err: any) {
      return { toolCallId: id, tool, success: false, error: err.message || 'Execution error' };
    }
  }
};
