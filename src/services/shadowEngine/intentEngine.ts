import type { PageModel } from '../../models/pageModel';
import type { IntentResult, GoalInterpretation, UserPreferences, ConversationalState } from './types';

const UNSUPPORTED_KEYWORDS = [
  'flight', 'airplane', 'airline', 'hotel', 'resort', 'pizza', 'food', 'burger', 
  'movie', 'cinema', 'ticket', 'taxi', 'cab', 'uber', 'shopping', 'amazon', 'car'
];

export const intentEngine = {
  detectIntent: (
    text: string, 
    pageModel: PageModel, 
    userPrefs?: UserPreferences
  ): IntentResult => {
    const clean = text.toLowerCase().trim();

    // 1. Check for out-of-domain / unsupported queries
    for (const keyword of UNSUPPORTED_KEYWORDS) {
      if (clean.includes(keyword)) {
        return {
          type: 'unsupported-goal',
          userQuery: text,
          confidence: 0.95
        };
      }
    }

    // 2. Check for answer correction requests
    if (clean.includes('change my') || clean.includes('edit my') || clean.includes('actually my') || clean.includes('correct my') || clean.includes('wrong name') || clean.includes('go back')) {
      return {
        type: 'correct-answer',
        userQuery: text,
        confidence: 0.9
      };
    }

    // 3. Match against services in active page model
    for (const service of pageModel.services) {
      const keywords = [
        service.id,
        service.label.toLowerCase(),
        (service.simplifiedLabel || '').toLowerCase(),
        (service.description || '').toLowerCase()
      ];

      // Government keywords
      if (pageModel.category === 'government') {
        keywords.push('income', 'salary', 'earnings', 'certificate', 'revenue', 'form ix', 'tax', 'welfare');
      }

      // Healthcare keywords
      if (pageModel.category === 'healthcare') {
        keywords.push('doctor', 'cardiologist', 'heart', 'physician', 'appointment', 'consultation', 'hospital', 'clinic', 'symptom', 'pain', 'specialist', 'lab', 'test', 'blood');
      }

      // Education keywords
      if (pageModel.category === 'education') {
        keywords.push('course', 'register', 'enroll', 'class', 'subject', 'matriculation', 'university', 'exam', 'fees', 'tuition');
      }

      for (const kw of keywords) {
        if (clean.includes(kw)) {
          const estimatedSteps = pageModel.formFields.length + 1;
          const interpretation: GoalInterpretation = {
            rawGoal: text,
            serviceTitle: service.simplifiedLabel || service.label,
            serviceId: service.id,
            actionType: 'Apply & Fill Guided Form',
            estimatedSteps,
            accessibilityProfile: {
              voiceFirst: !!userPrefs?.voiceMode,
              simpleLanguage: !!userPrefs?.simpleLanguage,
              largeControls: !!userPrefs?.largeControls,
              reduceInfo: !!userPrefs?.reduceInfo
            }
          };

          return {
            type: 'apply-service',
            targetService: service,
            interpretation,
            confidence: 0.95
          };
        }
      }
    }

    if (clean.includes('status') || clean.includes('track') || clean.includes('check application') || clean.includes('results') || clean.includes('schedule')) {
      const statusService = pageModel.services.find(s => s.action === 'check-status') || pageModel.services[0];
      return {
        type: 'check-status',
        targetService: statusService,
        confidence: 0.9
      };
    }

    if (clean.includes('simplify') || clean.includes('easy') || clean.includes('clean page')) {
      return {
        type: 'simplify-page',
        confidence: 0.9
      };
    }

    if (clean.includes('explain') || clean.includes('what does') || clean.includes('meaning') || clean.includes('why')) {
      return {
        type: 'explain-term',
        confidence: 0.85
      };
    }

    // Default fallback to first service
    const defaultService = pageModel.services[0];
    return {
      type: 'apply-service',
      targetService: defaultService,
      interpretation: {
        rawGoal: text,
        serviceTitle: defaultService.simplifiedLabel || defaultService.label,
        serviceId: defaultService.id,
        actionType: 'Guided Task',
        estimatedSteps: pageModel.formFields.length + 1,
        accessibilityProfile: {
          voiceFirst: !!userPrefs?.voiceMode,
          simpleLanguage: !!userPrefs?.simpleLanguage,
          largeControls: !!userPrefs?.largeControls,
          reduceInfo: !!userPrefs?.reduceInfo
        }
      },
      confidence: 0.6
    };
  },

  // Context-aware intent detection during active tasks
  detectContextualIntent: (text: string, currentState: ConversationalState): 'EXPLAIN' | 'CONTINUE' | 'BACK' | 'HELP' | 'SKIP' | 'CONFIRM' | 'ANSWER' => {
    const clean = text.toLowerCase().trim();

    // Check for explanation requests / interruptions
    if (
      clean.includes('what does') || 
      clean.includes('what do') || 
      clean.includes('what is that') || 
      clean.includes("what's that") || 
      clean.includes("what's this") || 
      clean.includes('why do you need') || 
      clean.includes('why are you asking') || 
      clean.includes('explain') || 
      clean.includes("don't understand") || 
      clean.includes('meaning')
    ) {
      return 'EXPLAIN';
    }

    // Check for help requests
    if (clean === 'help' || clean.includes('need help') || clean.includes('give me help')) {
      return 'HELP';
    }

    // Check for go back / edit
    if (
      clean.includes('go back') || 
      clean.includes('change my') || 
      clean.includes('edit my') || 
      clean.includes('previous answer') || 
      clean.includes("that's wrong") || 
      clean.includes('actually change')
    ) {
      return 'BACK';
    }

    // Check for continue signal after pause / explanation
    if (
      currentState === 'WAITING_FOR_CONTINUE' || 
      currentState === 'EXPLAINING'
    ) {
      if (
        clean.includes('yes') || 
        clean.includes('okay') || 
        clean.includes('ok') || 
        clean.includes('continue') || 
        clean.includes('sure') || 
        clean.includes('go ahead') || 
        clean.includes('proceed') || 
        clean.includes('next')
      ) {
        return 'CONTINUE';
      }
    }

    // Check for skip
    if (clean.includes('skip') || clean.includes('leave blank')) {
      return 'SKIP';
    }

    // Default to regular answer input
    return 'ANSWER';
  },

  // Natural dropdown option mapping helper
  normalizeOptionValue: (input: string, options?: string[]): string => {
    const clean = input.toLowerCase().trim();

    if (!options || options.length === 0) return input;

    // Direct exact or partial match
    for (const opt of options) {
      if (opt.toLowerCase() === clean || opt.toLowerCase().includes(clean)) {
        return opt;
      }
    }

    // Semester mapping
    if (clean.includes('first') || clean.includes('sem 1') || clean.includes('1st') || clean.includes('autumn')) {
      const match = options.find(o => o.toLowerCase().includes('semester 1') || o.toLowerCase().includes('autumn') || o.toLowerCase().includes('first'));
      if (match) return match;
    }
    if (clean.includes('second') || clean.includes('sem 2') || clean.includes('2nd') || clean.includes('spring')) {
      const match = options.find(o => o.toLowerCase().includes('semester 2') || o.toLowerCase().includes('spring') || o.toLowerCase().includes('second'));
      if (match) return match;
    }

    // Payment mapping
    if (clean.includes('electronic') || clean.includes('neft') || clean.includes('rtgs') || clean.includes('bank transfer') || clean.includes('transfer')) {
      const match = options.find(o => o.toLowerCase().includes('electronic') || o.toLowerCase().includes('neft') || o.toLowerCase().includes('transfer'));
      if (match) return match;
    }
    if (clean.includes('card') || clean.includes('credit') || clean.includes('debit')) {
      const match = options.find(o => o.toLowerCase().includes('card') || o.toLowerCase().includes('debit'));
      if (match) return match;
    }

    // Education / Subsidy purpose mapping
    if (clean.includes('education') || clean.includes('tuition') || clean.includes('subsidy') || clean.includes('reimbursement')) {
      const match = options.find(o => o.toLowerCase().includes('education') || o.toLowerCase().includes('tuition') || o.toLowerCase().includes('subsidy'));
      if (match) return match;
    }
    if (clean.includes('tax') || clean.includes('exemption') || clean.includes('assessment')) {
      const match = options.find(o => o.toLowerCase().includes('tax') || o.toLowerCase().includes('exemption'));
      if (match) return match;
    }
    if (clean.includes('loan') || clean.includes('credit') || clean.includes('bank')) {
      const match = options.find(o => o.toLowerCase().includes('loan') || o.toLowerCase().includes('credit'));
      if (match) return match;
    }

    // Fallback to first option if unmatched
    return options[0];
  },

  // Value normalization helper for natural answers
  normalizeValue: (fieldId: string, input: string): string => {
    let clean = input.trim();
    const lowerField = fieldId.toLowerCase();

    // STRICT DATE FIELD CHECK
    const isDateField = lowerField.includes('dob') || lowerField.includes('date') || lowerField.includes('birth');

    clean = clean.replace(/^(my name is|i am|called|it is|i live at|my income is|born on|my dob is|my mrn is|my srn is)\s+/i, '');

    // Format dates ONLY if current field is a date field
    if (isDateField) {
      const julyMatch = clean.match(/(\d{1,2})\D*(july|jul)\D*(\d{4})/i) || clean.match(/(july|jul)\D*(\d{1,2})\D*(\d{4})/i);
      if (julyMatch) {
        const day = (julyMatch[1].length <= 2 ? julyMatch[1] : julyMatch[2]).padStart(2, '0');
        const year = julyMatch[3] || julyMatch[2];
        return `${day}-07-${year}`;
      }
      const marchMatch = clean.match(/(\d{1,2})\D*(march|mar)\D*(\d{4})/i) || clean.match(/(march|mar)\D*(\d{1,2})\D*(\d{4})/i);
      if (marchMatch) {
        const day = (marchMatch[1].length <= 2 ? marchMatch[1] : marchMatch[2]).padStart(2, '0');
        const year = marchMatch[3] || marchMatch[2];
        return `${day}-03-${year}`;
      }
      const augMatch = clean.match(/(\d{1,2})\D*(august|aug)\D*(\d{4})/i) || clean.match(/(august|aug)\D*(\d{1,2})\D*(\d{4})/i);
      if (augMatch) {
        const day = (augMatch[1].length <= 2 ? augMatch[1] : augMatch[2]).padStart(2, '0');
        const year = augMatch[3] || augMatch[2];
        return `${day}-08-${year}`;
      }
    }

    // Format names (capitalize) - ONLY if current field is a name field
    const isNameField = lowerField.includes('name');
    if (isNameField) {
      return clean.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
    }

    return clean;
  }
};
