import type { PageModel, PageElement } from '../../models/pageModel';
import type { TaskFlow, TaskFlowStep, UserPreferences } from './types';

export const getTaskQuestion = (
  field: PageElement, 
  idx: number, 
  totalFields: number, 
  simpleLanguage?: boolean
): { prompt: string; voicePrompt: string; question: string } => {
  const rawLabel = field.label;
  const simple = field.simplifiedLabel || rawLabel;

  // 1. If simple or rawLabel is ALREADY a natural question
  if (/^(when|what|where|which|why|how|do|is|can)\b/i.test(simple) || simple.endsWith('?')) {
    const cleanQuestion = simple.endsWith('?') ? simple : `${simple}?`;
    return {
      question: cleanQuestion,
      prompt: cleanQuestion,
      voicePrompt: simpleLanguage ? cleanQuestion : `Step ${idx + 1} of ${totalFields}: ${cleanQuestion}`
    };
  }

  // 2. Map raw labels to canonical natural questions
  const lower = rawLabel.toLowerCase();
  let question = `What is your ${simple.toLowerCase()}?`;

  if (lower.includes('name')) question = "What is your full name?";
  else if (lower.includes('birth') || lower.includes('dob')) question = "When were you born?";
  else if (lower.includes('income') || lower.includes('annual')) question = "What is your gross annual family income?";
  else if (lower.includes('address') || lower.includes('habitation')) question = "Where should we send your documents?";
  else if (lower.includes('purpose') || lower.includes('objective')) question = "What is the purpose of your application?";
  else if (lower.includes('registration') || lower.includes('srn')) question = "What is your student registration number?";
  else if (lower.includes('semester') || lower.includes('term')) question = "What academic semester are you registering for?";
  else if (lower.includes('course') || lower.includes('code')) question = "What is your primary course code?";
  else if (lower.includes('payment') || lower.includes('instrument')) question = "Which payment method would you like to use?";
  else if (lower.includes('specialty') || lower.includes('doctor')) question = "Which medical specialty do you need?";
  else if (lower.includes('symptom')) question = "What symptoms are you experiencing?";
  else if (lower.includes('mrn')) question = "What is your Medical Record Number?";

  return {
    question,
    prompt: question,
    voicePrompt: simpleLanguage ? question : `Step ${idx + 1} of ${totalFields}: ${question}`
  };
};

export const taskPlanner = {
  buildTaskFlow: (
    serviceId: string, 
    pageModel: PageModel, 
    userPrefs?: UserPreferences
  ): TaskFlow => {
    const service = pageModel.services.find(s => s.id === serviceId) || pageModel.services[0];
    const fields = pageModel.formFields;
    const totalSteps = fields.length + 1; // Fields + Confirmation step

    const steps: TaskFlowStep[] = fields.map((field, idx) => {
      const q = getTaskQuestion(field, idx, fields.length, userPrefs?.simpleLanguage);

      return {
        stepIndex: idx + 1,
        totalSteps,
        fieldId: field.id,
        prompt: q.prompt,
        voicePrompt: q.voicePrompt,
        example: field.example,
        placeholder: field.placeholder,
        simplifiedLabel: field.simplifiedLabel || field.label,
        explanation: field.explanation || 'Enter value matching your records.',
        originalElementId: field.originalElementId || field.id
      };
    });

    // Confirmation final step
    steps.push({
      stepIndex: totalSteps,
      totalSteps,
      fieldId: 'confirm',
      prompt: 'Your application is ready. Please review the details below before we confirm.',
      voicePrompt: 'Your application details are completed. Please review before confirming submission.',
      simplifiedLabel: 'Finish Application',
      explanation: 'Final review of submitted details.',
      originalElementId: 'confirm'
    });

    return {
      serviceId: service.id,
      serviceTitle: service.simplifiedLabel || service.label,
      steps
    };
  }
};
