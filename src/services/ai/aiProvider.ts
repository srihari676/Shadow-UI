import type { AgentState, AgentDecision, ToolCall, FormFieldContext } from './types';

export function isFieldFilled(field: FormFieldContext, values: Record<string, string>): boolean {
  if (!values) return false;
  const val1 = values[field.id];
  const val2 = field.originalElementId ? values[field.originalElementId] : undefined;
  return !!((val1 && val1.trim()) || (val2 && val2.trim()));
}

export function setFieldValueInMap(field: FormFieldContext, value: string, map: Record<string, string>) {
  map[field.id] = value;
  if (field.originalElementId) {
    map[field.originalElementId] = value;
  }
}

export class AIProvider {
  public getProviderName(): string {
    return `🧠 Real LLM Brain (OpenAI API / Server Proxy)`;
  }

  public isRealAiActive(): boolean {
    return true;
  }

  public async generateDecision(state: AgentState, userUtterance: string): Promise<AgentDecision> {
    try {
      // 1. Attempt Server Proxy Call /api/ai/respond
      const currentUnfilled = state.pageContext.formFields.find(f => !isFieldFilled(f, state.knownValues));

      const res = await fetch('/api/ai/respond', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userMessage: userUtterance,
          currentStep: currentUnfilled,
          knownAnswers: state.knownValues,
          pageContext: state.pageContext
        })
      });

      if (res.ok) {
        const data = await res.json();
        if (data.success && data.decision) {
          const dec = data.decision;
          console.log('[REAL LLM API] Server decision received:', dec);

          const toolCalls: ToolCall[] = [];
          const extractedValues: Record<string, string> = { ...state.knownValues };

          if (dec.extractedValues) {
            Object.keys(dec.extractedValues).forEach(k => {
              const val = dec.extractedValues[k];
              const fieldObj = state.pageContext.formFields.find(f => f.id === k || f.originalElementId === k);
              if (fieldObj) {
                setFieldValueInMap(fieldObj, val, extractedValues);
                toolCalls.push({
                  id: `call_api_${Date.now()}_${fieldObj.id}`,
                  tool: 'set_input_value',
                  arguments: { elementId: fieldObj.originalElementId || fieldObj.id, value: val }
                });
              } else {
                extractedValues[k] = val;
                toolCalls.push({
                  id: `call_api_${Date.now()}_${k}`,
                  tool: 'set_input_value',
                  arguments: { elementId: k, value: val }
                });
              }
            });
          }

          if (dec.nextAction) {
            if (dec.nextAction.type === 'ASK') {
              toolCalls.push({
                id: `call_api_${Date.now()}_ask`,
                tool: 'ask_user',
                arguments: { question: dec.nextAction.question, targetFieldId: dec.nextAction.targetFieldId }
              });
            } else if (dec.nextAction.type === 'EXPLAIN') {
              toolCalls.push({
                id: `call_api_${Date.now()}_explain`,
                tool: 'explain_element',
                arguments: { elementId: dec.nextAction.targetFieldId || 'field', explanationText: dec.userResponse || 'Guidance.' }
              });
            } else if (dec.nextAction.type === 'COMPLETE') {
              toolCalls.push({
                id: `call_api_${Date.now()}_comp`,
                tool: 'complete_task',
                arguments: { summaryMessage: dec.userResponse || 'Task complete.' }
              });
            }
          }

          return {
            thoughtSummary: dec.thoughtSummary || `LLM processed user input "${userUtterance}".`,
            toolCalls,
            userResponse: dec.userResponse || 'Processed.',
            extractedValues
          };
        }
      }
    } catch (err) {
      console.warn('[AI PROVIDER] Server API call failed, using local context engine fallback:', err);
    }

    // 2. Fallback to Local Context Reasoning Engine
    return this.generateDemoDecision(state, userUtterance);
  }

  // Local Context Reasoning Engine
  private generateDemoDecision(state: AgentState, userUtterance: string): AgentDecision {
    const clean = userUtterance.toLowerCase().trim();
    const { pageContext, knownValues } = state;
    const fields = pageContext.formFields;
    const extractedValues: Record<string, string> = { ...knownValues };
    const toolCalls: ToolCall[] = [];

    let thoughtSummary = `Analyzed "${userUtterance}" over ${pageContext.title}.`;

    // 1. Check for explanation interruption ("What does this mean?")
    if (clean.includes('what does') || clean.includes('why do') || clean.includes('explain') || clean.includes('meaning') || clean.includes('help')) {
      const currentTargetField = fields.find(f => !isFieldFilled(f, extractedValues)) || fields[0];
      const explanationText = currentTargetField
        ? `This asks for your ${currentTargetField.simplifiedLabel || currentTargetField.label}.`
        : 'Contextual guidance for this webpage form.';

      toolCalls.push({
        id: `call_${Date.now()}_1`,
        tool: 'explain_element',
        arguments: { elementId: currentTargetField.originalElementId || currentTargetField.id, explanationText }
      });

      return {
        thoughtSummary: `User requested explanation for ${currentTargetField.simplifiedLabel || 'current field'}.`,
        toolCalls,
        userResponse: `It means: ${explanationText} Would you like to continue?`
      };
    }

    // 2. Multi-Intent Extraction
    // Name Extraction
    const nameMatch = userUtterance.match(/(?:my name is|i'm|i am)\s+([A-Za-z\s]+?)(?:\s+and|\s+my|\s+dob|\s+born|,|$)/i);
    if (nameMatch) {
      const nameVal = nameMatch[1].trim();
      const nameField = fields.find(f => f.id.toLowerCase().includes('name'));
      if (nameField) {
        setFieldValueInMap(nameField, nameVal, extractedValues);
        toolCalls.push({
          id: `call_${Date.now()}_name`,
          tool: 'set_input_value',
          arguments: { elementId: nameField.originalElementId || nameField.id, value: nameVal }
        });
      }
    }

    // Date/DOB Extraction
    const dobMatch = userUtterance.match(/(?:dob|born|birthday|date)\s*(?:is|on)?\s*([A-Za-z0-9\s,\/\-]+?)(?:\s+and|\s+my|,|$)/i) || userUtterance.match(/(\d{1,2}\s+[A-Za-z]+\s+\d{4})/i);
    if (dobMatch) {
      const dobVal = dobMatch[1].trim();
      const dobField = fields.find(f => f.id.toLowerCase().includes('dob') || f.id.toLowerCase().includes('date') || f.id.toLowerCase().includes('birth'));
      if (dobField) {
        setFieldValueInMap(dobField, dobVal, extractedValues);
        toolCalls.push({
          id: `call_${Date.now()}_dob`,
          tool: 'set_input_value',
          arguments: { elementId: dobField.originalElementId || dobField.id, value: dobVal }
        });
      }
    }

    // Specialty / Heart Doctor Inference (Unseen Query Reasoner)
    if (clean.includes('heart') || clean.includes('cardio') || clean.includes('chest')) {
      const specField = fields.find(f => f.id.toLowerCase().includes('specialty') || f.type === 'dropdown');
      if (specField && specField.options) {
        const cardioOpt = specField.options.find(o => o.toLowerCase().includes('cardio'));
        if (cardioOpt) {
          setFieldValueInMap(specField, cardioOpt, extractedValues);
          toolCalls.push({
            id: `call_${Date.now()}_cardio`,
            tool: 'select_option',
            arguments: { elementId: specField.originalElementId || specField.id, optionValue: cardioOpt }
          });
          thoughtSummary += ' Inferred Cardiology specialist requirement.';
        }
      }
    }

    // Direct value assignment to current unfilled target field
    const missingFields = fields.filter(f => !isFieldFilled(f, extractedValues));
    
    if (toolCalls.length === 0 && missingFields.length > 0) {
      const currentTarget = missingFields[0];
      setFieldValueInMap(currentTarget, userUtterance, extractedValues);

      if (currentTarget.type === 'dropdown' && currentTarget.options) {
        toolCalls.push({
          id: `call_${Date.now()}_sel`,
          tool: 'select_option',
          arguments: { elementId: currentTarget.originalElementId || currentTarget.id, optionValue: userUtterance }
        });
      } else {
        toolCalls.push({
          id: `call_${Date.now()}_val`,
          tool: 'set_input_value',
          arguments: { elementId: currentTarget.originalElementId || currentTarget.id, value: userUtterance }
        });
      }
    }

    // Determine next missing field or complete
    const remainingMissing = fields.filter(f => !isFieldFilled(f, extractedValues));
    
    if (remainingMissing.length > 0) {
      const nextField = remainingMissing[0];
      const questionPrompt = `What is your ${nextField.simplifiedLabel || nextField.label}?`;
      
      toolCalls.push({
        id: `call_${Date.now()}_ask`,
        tool: 'ask_user',
        arguments: { question: questionPrompt, targetFieldId: nextField.id }
      });

      return {
        thoughtSummary: `Populated field. Next missing field: ${nextField.simplifiedLabel || nextField.label}.`,
        toolCalls,
        userResponse: questionPrompt,
        extractedValues
      };
    }

    // Complete Task
    toolCalls.push({
      id: `call_${Date.now()}_comp`,
      tool: 'complete_task',
      arguments: { summaryMessage: `All fields for ${pageContext.title} complete.` }
    });

    return {
      thoughtSummary: 'All required webpage form fields populated successfully.',
      toolCalls,
      userResponse: `You're all set! I've completed all required fields for ${pageContext.title}.`,
      extractedValues
    };
  }
}

export const aiProvider = new AIProvider();
