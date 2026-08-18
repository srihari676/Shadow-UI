import type { ToolDefinition } from './types';

export const SYSTEM_TOOLS: ToolDefinition[] = [
  {
    name: 'get_page_state',
    description: 'Reads the structured representation and current field values of the active website page.',
    parameters: []
  },
  {
    name: 'ask_user',
    description: 'Asks the user a natural language question to collect missing information required by the webpage.',
    parameters: [
      { name: 'question', type: 'string', description: 'The concise, natural question to ask the user.', required: true },
      { name: 'targetFieldId', type: 'string', description: 'The ID of the form field being asked about.', required: true }
    ]
  },
  {
    name: 'set_input_value',
    description: 'Fills a text, number, date, or textarea input field in the browser DOM.',
    parameters: [
      { name: 'elementId', type: 'string', description: 'The target DOM element ID or field ID.', required: true },
      { name: 'value', type: 'string', description: 'The normalized value to set in the input.', required: true }
    ]
  },
  {
    name: 'select_option',
    description: 'Selects a matching option from a dropdown <select> element in the browser DOM.',
    parameters: [
      { name: 'elementId', type: 'string', description: 'The target dropdown DOM element ID.', required: true },
      { name: 'optionValue', type: 'string', description: 'The matching option text or value to select.', required: true }
    ]
  },
  {
    name: 'explain_element',
    description: 'Generates a simple, contextual explanation for a complicated webpage term or field.',
    parameters: [
      { name: 'elementId', type: 'string', description: 'The field ID or term ID being explained.', required: true },
      { name: 'explanationText', type: 'string', description: 'The simple explanation grounded in page context.', required: true }
    ]
  },
  {
    name: 'scroll_to_element',
    description: 'Scrolls to and highlights a specific DOM element on the active webpage.',
    parameters: [
      { name: 'elementId', type: 'string', description: 'The target DOM element ID to scroll to.', required: true }
    ]
  },
  {
    name: 'complete_task',
    description: 'Marks the application workflow complete when all required form fields have been populated.',
    parameters: [
      { name: 'summaryMessage', type: 'string', description: 'Summary message confirming completion.', required: true }
    ]
  }
];
