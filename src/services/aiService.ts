export interface FormState {
  fullName: string;
  dob: string;
  annualIncome: string;
  address: string;
  purpose: string;
}

export interface ConversationStep {
  field: keyof FormState | 'confirm' | 'complete';
  prompt: string;
  voicePrompt: string;
  example: string;
}

export const FORM_STEPS: ConversationStep[] = [
  {
    field: 'fullName',
    prompt: 'What is your full name?',
    voicePrompt: 'Let\'s start. What is your full name?',
    example: 'e.g., Srihari Selvarajan'
  },
  {
    field: 'dob',
    prompt: 'What is your date of birth?',
    voicePrompt: 'Got it. What is your date of birth?',
    example: 'e.g., 12 March 2004'
  },
  {
    field: 'annualIncome',
    prompt: 'What is your total annual family income in Rupees?',
    voicePrompt: 'What is your total annual family income in Rupees?',
    example: 'e.g., 450000'
  },
  {
    field: 'address',
    prompt: 'What is your current correspondence address?',
    voicePrompt: 'What is your current correspondence address?',
    example: 'e.g., 123 Main Street, Chennai'
  },
  {
    field: 'purpose',
    prompt: 'What is the purpose of this Income Certificate?',
    voicePrompt: 'What is the purpose of this certificate?',
    example: 'e.g., Scholarship, Tax Exemption, Education Loan'
  },
  {
    field: 'confirm',
    prompt: 'Your application is ready. Please review the details below before we confirm.',
    voicePrompt: 'Your application is ready. Please review the details before submitting.',
    example: ''
  }
];

export interface FieldExplanation {
  field: string;
  label: string;
  explanation: string;
  simplifiedLabel: string;
}

export const FIELD_EXPLANATIONS: Record<string, FieldExplanation> = {
  fullName: {
    field: 'fullName',
    label: 'Applicant\'s Full Name',
    explanation: 'Write your complete legal name as it appears on your passport, Aadhaar card, or government ID cards. Do not use nicknames.',
    simplifiedLabel: 'Your full name'
  },
  dob: {
    field: 'dob',
    label: 'Applicant\'s Date of Birth',
    explanation: 'Enter the day, month, and year you were born. Make sure it matches your birth certificate or official ID card.',
    simplifiedLabel: 'When were you born?'
  },
  annualIncome: {
    field: 'annualIncome',
    label: 'Gross Annual Family Income Particulars (INR)',
    explanation: 'This is the total money earned by you and all working members of your family living together in one year, before any tax deductions.',
    simplifiedLabel: 'Total family income per year'
  },
  address: {
    field: 'address',
    label: 'Applicant Correspondence Address',
    explanation: 'This is the address where the government will mail your official physical papers, letters, or certificates.',
    simplifiedLabel: 'Where should we send your documents?'
  },
  purpose: {
    field: 'purpose',
    label: 'Submitting Purpose / Availing Objective',
    explanation: 'The specific reason why you need this certificate, such as applying for a college scholarship or a bank loan.',
    simplifiedLabel: 'Why do you need this certificate?'
  }
};

export const aiService = {
  // Analyze user text to see if they want to start a form, check status, etc.
  analyzeIntent: (text: string): { type: 'apply' | 'status' | 'explain' | 'simplify' | 'unknown'; target?: string } => {
    const clean = text.toLowerCase().trim();
    
    if (clean.includes('apply') || clean.includes('income certificate') || clean.includes('start application') || clean.includes('fill form')) {
      return { type: 'apply', target: 'income' };
    }
    
    if (clean.includes('status') || clean.includes('check application') || clean.includes('track')) {
      return { type: 'status' };
    }
    
    if (clean.includes('explain') || clean.includes('why') || clean.includes('understand')) {
      return { type: 'explain' };
    }
    
    if (clean.includes('simplify') || clean.includes('clean') || clean.includes('make simple')) {
      return { type: 'simplify' };
    }

    return { type: 'unknown' };
  },

  // Parse natural response to pull values for form
  extractValue: (field: keyof FormState, input: string): string => {
    // Basic heuristics to clean up conversational filler
    let clean = input.trim();
    // Remove statements like "my name is", "i am", "it is", etc.
    clean = clean.replace(/^(my name is|i am called|this is|i live at|my income is|it's|it is|born on|my dob is)\s+/i, '');
    // Capitalize names
    if (field === 'fullName') {
      return clean.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
    }
    return clean;
  },

  // Explain complex text
  explainField: (fieldId: string): FieldExplanation | null => {
    return FIELD_EXPLANATIONS[fieldId] || null;
  }
};
