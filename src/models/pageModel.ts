export type ElementType = 
  | 'page' 
  | 'section' 
  | 'heading' 
  | 'navigation' 
  | 'service' 
  | 'button' 
  | 'link' 
  | 'input' 
  | 'textarea' 
  | 'dropdown' 
  | 'checkbox' 
  | 'radio' 
  | 'alert' 
  | 'instruction' 
  | 'form' 
  | 'action';

export interface PageElement {
  id: string;
  type: ElementType;
  label: string;
  simplifiedLabel?: string;
  description?: string;
  explanation?: string;
  complexity: 'low' | 'medium' | 'high';
  required?: boolean;
  action?: string;
  category?: string;
  originalElementId?: string;
  placeholder?: string;
  options?: string[];
  example?: string;
}

export interface PageModel {
  id: string;
  title: string;
  url: string;
  category: 'government' | 'healthcare' | 'education';
  elements: PageElement[];
  services: PageElement[];
  formFields: PageElement[];
  complexTerms: PageElement[];
  barriers: string[];
}

export const GOV_PAGE_MODEL: PageModel = {
  id: 'gov-portal',
  title: 'National Citizen Services Portal',
  url: 'https://national.gov.in/apply/income-certificate',
  category: 'government',
  barriers: [
    'Complex legal & regulatory terminology',
    'Excessive choices (17 interactive choices)',
    'Information-heavy compliance directives',
    'Multi-field formal statutory form'
  ],
  services: [
    {
      id: 'income-certificate',
      type: 'service',
      label: 'Statutory Application for Issuance of Income Certificate (Form-IX-A)',
      simplifiedLabel: 'Apply for Income Certificate',
      description: 'Official revenue document certifying gross annual family earnings.',
      complexity: 'high',
      action: 'start-task'
    },
    {
      id: 'birth-certificate',
      type: 'service',
      label: 'Application for Official Vital Statistics Registration & Certificate',
      simplifiedLabel: 'Apply for Birth Certificate',
      description: 'Official registration of birth record and certificate issuance.',
      complexity: 'medium',
      action: 'start-task'
    },
    {
      id: 'residence-certificate',
      type: 'service',
      label: 'Domicile & Habitation Validation Record Registration',
      simplifiedLabel: 'Apply for Residence Certificate',
      description: 'Proof of legal residential domicile in the state jurisdiction.',
      complexity: 'medium',
      action: 'start-task'
    },
    {
      id: 'app-status',
      type: 'service',
      label: 'Unique Transaction Reference Code (UTRC) Status Retrieval',
      simplifiedLabel: 'Check Application Status',
      description: 'Query central state registry using transaction reference code.',
      complexity: 'medium',
      action: 'check-status'
    }
  ],
  formFields: [
    {
      id: 'fullName',
      type: 'input',
      label: "Applicant's Full Legal Name",
      simplifiedLabel: 'Your full name',
      explanation: 'Write your complete legal name as it appears on your passport, Aadhaar card, or government ID cards. Do not use nicknames.',
      complexity: 'high',
      required: true,
      placeholder: 'Enter name matching official registry records',
      example: 'e.g. Srihari Selvarajan',
      originalElementId: 'gov-input-fullName'
    },
    {
      id: 'dob',
      type: 'input',
      label: "Applicant's Formal Date of Birth (DD-MM-YYYY)",
      simplifiedLabel: 'When were you born?',
      explanation: 'Enter the day, month, and year you were born. Make sure it matches your birth certificate or official ID card.',
      complexity: 'high',
      required: true,
      placeholder: 'DD-MM-YYYY',
      example: 'e.g. 12 March 2004',
      originalElementId: 'gov-input-dob'
    },
    {
      id: 'annualIncome',
      type: 'input',
      label: 'Gross Annual Family Income Particulars (INR)',
      simplifiedLabel: 'Total family income per year',
      explanation: 'This is the total money earned by you and all working members of your family living together in one year, before tax deductions.',
      complexity: 'high',
      required: true,
      placeholder: 'Sum of all wages, dividends, and interest payouts per annum',
      example: 'e.g. 450000',
      originalElementId: 'gov-input-income'
    },
    {
      id: 'address',
      type: 'textarea',
      label: 'Applicant Correspondence Address & Habitation Location',
      simplifiedLabel: 'Where should we send your documents?',
      explanation: 'This is the physical address where the government will mail your official physical papers, letters, or certificates.',
      complexity: 'high',
      required: true,
      placeholder: 'Include District, Municipality, Block/Ward number, Pin Code',
      example: 'e.g. 123 Main Street, Chennai',
      originalElementId: 'gov-input-address'
    },
    {
      id: 'purpose',
      type: 'dropdown',
      label: 'Submitting Purpose / Availing Objective',
      simplifiedLabel: 'Why do you need this certificate?',
      explanation: 'The specific reason why you need this certificate, such as applying for a college scholarship or a bank loan.',
      complexity: 'high',
      required: true,
      options: [
        'Higher Education Tuition Fee Reimbursement / Subsidy',
        'Income Tax Assessment / Non-Assessment Verification',
        'Financial Credit Facility Assessment (Bank Loan)',
        'State Welfare Benefit Program Enrolment Registration'
      ],
      example: 'e.g. Higher Education Subsidy',
      originalElementId: 'gov-input-purpose'
    }
  ],
  complexTerms: [
    {
      id: 'term-section14a',
      type: 'instruction',
      label: 'Section 14(A) Digitization Act Directives',
      simplifiedLabel: 'Accuracy Law Notice',
      explanation: 'Under state law, providing accurate financial figures is mandatory. False entries lead to legal review.',
      complexity: 'high'
    },
    {
      id: 'term-utrc',
      type: 'instruction',
      label: 'Unique Transaction Reference Code (UTRC)',
      simplifiedLabel: 'Tracking Number',
      explanation: 'A unique 12-digit receipt number given to you after submitting any official government application.',
      complexity: 'medium'
    }
  ],
  elements: [
    { id: 'nav-1', type: 'navigation', label: 'Verify Certificate', complexity: 'low' },
    { id: 'nav-2', type: 'navigation', label: 'Official Gazettes', complexity: 'medium' },
    { id: 'nav-3', type: 'navigation', label: 'Helpdesk Support', complexity: 'low' },
    { id: 'nav-4', type: 'navigation', label: 'Grievance Registration', complexity: 'high' },
    { id: 'nav-5', type: 'navigation', label: 'Documentation Guide', complexity: 'medium' },
    { id: 'sec-1', type: 'alert', label: 'Regulatory Directives Section 14(A)', complexity: 'high' },
    { id: 'sec-2', type: 'instruction', label: 'Procedural Directives (4 rules)', complexity: 'high' },
    { id: 'sec-3', type: 'form', label: 'Form IX-A Statutory Assessment', complexity: 'high' },
    { id: 'btn-1', type: 'button', label: 'Reset Credentials', complexity: 'medium' },
    { id: 'btn-2', type: 'button', label: 'Submit Application Draft', complexity: 'high' },
    { id: 'chk-1', type: 'checkbox', label: 'Statutory Affirmation & Legalese Agreement', complexity: 'high' },
    { id: 'utrc-inp', type: 'input', label: 'UTRC Query Field', complexity: 'medium' }
  ]
};

export const HEALTH_PAGE_MODEL: PageModel = {
  id: 'health-portal',
  title: 'Central Healthcare & Medical Portal',
  url: 'https://health-portal.gov.in/appointments',
  category: 'healthcare',
  barriers: [
    'Medical terminology & jargon',
    'Dense patient registration forms',
    'Insurance & clinical pre-authorization requirements',
    'Multi-tiered department selections'
  ],
  services: [
    {
      id: 'book-appointment',
      type: 'service',
      label: 'Clinical Specialist Consultation Appointment Booking',
      simplifiedLabel: 'Book Doctor Appointment',
      description: 'Schedule a visit with a hospital physician or clinical specialist.',
      complexity: 'high',
      action: 'start-task'
    },
    {
      id: 'lab-reports',
      type: 'service',
      label: 'Diagnostic Pathology & Radiology Test Results Retrieval',
      simplifiedLabel: 'View Lab Reports',
      description: 'Access blood tests, X-rays, and MRI diagnostic laboratory reports.',
      complexity: 'medium',
      action: 'check-status'
    },
    {
      id: 'prescriptions',
      type: 'service',
      label: 'Pharmaceutical Prescription Refill Authorization',
      simplifiedLabel: 'Request Prescription Refill',
      description: 'Order renewal for active doctor-prescribed medications.',
      complexity: 'medium',
      action: 'start-task'
    },
    {
      id: 'doctor-search',
      type: 'service',
      label: 'Physician & Medical Specialist Registry Directory',
      simplifiedLabel: 'Find a Specialist',
      description: 'Search practicing doctors by specialty, department, or hospital.',
      complexity: 'low',
      action: 'search'
    }
  ],
  formFields: [
    {
      id: 'patientName',
      type: 'input',
      label: 'Patient Legal Full Name',
      simplifiedLabel: 'Patient name',
      explanation: 'The official full legal name of the person who will be examined by the medical doctor.',
      complexity: 'medium',
      required: true,
      placeholder: 'Enter patient legal name',
      example: 'e.g. Ramesh Kumar',
      originalElementId: 'health-input-patientName'
    },
    {
      id: 'mrn',
      type: 'input',
      label: 'Medical Record Identifier (MRN / Health ID)',
      simplifiedLabel: 'Health ID or MRN',
      explanation: 'Your unique 10-digit hospital registration code printed on your health card or previous medical receipt.',
      complexity: 'high',
      required: true,
      placeholder: 'e.g. MRN-88219-HC',
      example: 'e.g. MRN-88219-HC',
      originalElementId: 'health-input-mrn'
    },
    {
      id: 'specialty',
      type: 'dropdown',
      label: 'Clinical Department / Specialization Domain',
      simplifiedLabel: 'Doctor specialty',
      explanation: 'Select the specific branch of medicine you need (e.g., Cardiology for heart, Pediatrics for children).',
      complexity: 'high',
      required: true,
      options: [
        'General Internal Medicine',
        'Cardiology & Cardiovascular Surgery',
        'Orthopedics & Joint Replacement',
        'Pediatrics & Child Health',
        'Neurology & Spine Care'
      ],
      example: 'e.g. Cardiology',
      originalElementId: 'health-input-specialty'
    },
    {
      id: 'preferredDate',
      type: 'input',
      label: 'Requested Consultation Date (DD-MM-YYYY)',
      simplifiedLabel: 'Appointment date',
      explanation: 'The preferred date you would like to visit the medical center for your consultation.',
      complexity: 'medium',
      required: true,
      placeholder: 'DD-MM-YYYY',
      example: 'e.g. 20 August 2026',
      originalElementId: 'health-input-preferredDate'
    },
    {
      id: 'symptoms',
      type: 'textarea',
      label: 'Primary Clinical Manifestations & Symptom Brief',
      simplifiedLabel: 'What problem are you having?',
      explanation: 'Briefly describe your symptoms, pain, or health concerns so the clinic can triage your visit.',
      complexity: 'high',
      required: true,
      placeholder: 'Describe main health complaints or symptoms',
      example: 'e.g. Severe chest tightness and breathlessness',
      originalElementId: 'health-input-symptoms'
    }
  ],
  complexTerms: [
    {
      id: 'term-triage',
      type: 'instruction',
      label: 'Clinical Triage Protocol',
      simplifiedLabel: 'Urgent Care Priority',
      explanation: 'How emergency rooms evaluate symptom severity to prioritize who sees the doctor first.',
      complexity: 'high'
    },
    {
      id: 'term-preauth',
      type: 'instruction',
      label: 'Pre-Authorization Guarantee',
      simplifiedLabel: 'Insurance Approval',
      explanation: 'Approval from your health insurance company required before undergoing specialized scans or surgeries.',
      complexity: 'high'
    }
  ],
  elements: [
    { id: 'h-nav-1', type: 'navigation', label: 'Emergency Hotline 108', complexity: 'low' },
    { id: 'h-nav-2', type: 'navigation', label: 'Tele-Health Consultation', complexity: 'medium' },
    { id: 'h-nav-3', type: 'navigation', label: 'Pharmacy Network', complexity: 'low' },
    { id: 'h-sec-1', type: 'alert', label: 'COVID-19 Advisory & Mask Directive', complexity: 'medium' },
    { id: 'h-sec-2', type: 'instruction', label: 'Patient Pre-Appointment Requirements', complexity: 'high' },
    { id: 'h-btn-1', type: 'button', label: 'Cancel Reservation', complexity: 'medium' },
    { id: 'h-btn-2', type: 'button', label: 'Transmit Clinical Request', complexity: 'high' }
  ]
};

export const EDU_PAGE_MODEL: PageModel = {
  id: 'edu-portal',
  title: 'State University Academic Portal',
  url: 'https://university.edu.in/registration',
  category: 'education',
  barriers: [
    'Academic prerequisite jargon',
    'Confusing credit evaluation tables',
    'Complex fee payment rules',
    'Multiple registrar deadlines'
  ],
  services: [
    {
      id: 'course-reg',
      type: 'service',
      label: 'Semester Matriculation & Course Enrolment Form',
      simplifiedLabel: 'Register for Courses',
      description: 'Select and enroll in required academic courses for the upcoming term.',
      complexity: 'high',
      action: 'start-task'
    },
    {
      id: 'exam-schedule',
      type: 'service',
      label: 'Examination Assessment Timetable Retrieval',
      simplifiedLabel: 'View Exam Schedule',
      description: 'Check dates, times, and hall numbers for final semester exams.',
      complexity: 'medium',
      action: 'check-status'
    },
    {
      id: 'fee-payment',
      type: 'service',
      label: 'Tuition & Institutional Fee Disbursement Gateway',
      simplifiedLabel: 'Pay College Fees',
      description: 'Pay semester tuition, library fees, and hostel dues online securely.',
      complexity: 'high',
      action: 'start-task'
    },
    {
      id: 'transcripts',
      type: 'service',
      label: 'Official Transcript & Credit Audit Request',
      simplifiedLabel: 'Request Marksheets / Transcripts',
      description: 'Order official certified academic grade cards and degree transcripts.',
      complexity: 'medium',
      action: 'start-task'
    }
  ],
  formFields: [
    {
      id: 'studentName',
      type: 'input',
      label: 'Matriculated Student Full Name',
      simplifiedLabel: 'Student name',
      explanation: 'Your complete legal name as registered in the university controller of examinations ledger.',
      complexity: 'medium',
      required: true,
      placeholder: 'Enter student legal name',
      example: 'e.g. Ananya Sharma',
      originalElementId: 'edu-input-studentName'
    },
    {
      id: 'srn',
      type: 'input',
      label: 'Student Registration Number (SRN / Roll No)',
      simplifiedLabel: 'Student ID number',
      explanation: 'Your unique university enrollment roll number printed on your student identity card.',
      complexity: 'high',
      required: true,
      placeholder: 'e.g. SRN-2026-CS104',
      example: 'e.g. SRN-2026-CS104',
      originalElementId: 'edu-input-srn'
    },
    {
      id: 'semester',
      type: 'dropdown',
      label: 'Academic Term / Assessment Semester',
      simplifiedLabel: 'Current semester',
      explanation: 'The specific semester term you are registering for in this academic year.',
      complexity: 'medium',
      required: true,
      options: [
        'Semester 1 (Autumn 2026)',
        'Semester 2 (Spring 2027)',
        'Semester 4 (Intermediate Core)',
        'Semester 6 (Advanced Electives)',
        'Semester 8 (Final Thesis & Capstone)'
      ],
      example: 'e.g. Semester 4',
      originalElementId: 'edu-input-semester'
    },
    {
      id: 'courseCode',
      type: 'input',
      label: 'Primary Course Unit Identifier Code',
      simplifiedLabel: 'Course code',
      explanation: 'The code of the subject you wish to add, e.g. CS-201 for Data Structures.',
      complexity: 'high',
      required: true,
      placeholder: 'e.g. CS-201 Data Structures',
      example: 'e.g. CS-201',
      originalElementId: 'edu-input-courseCode'
    },
    {
      id: 'paymentMode',
      type: 'dropdown',
      label: 'Institutional Disbursement Instrument Mode',
      simplifiedLabel: 'Payment method',
      explanation: 'How you plan to pay your university tuition fee (e.g. Online Net Banking, Debit Card, UPI).',
      complexity: 'high',
      required: true,
      options: [
        'Electronic Funds Transfer (NEFT/RTGS)',
        'Debit / Credit Card Gateway',
        'State Student Education Loan Challan',
        'Government Merit Scholarship Voucher'
      ],
      example: 'e.g. Debit / Credit Card',
      originalElementId: 'edu-input-paymentMode'
    }
  ],
  complexTerms: [
    {
      id: 'term-sgpa',
      type: 'instruction',
      label: 'Cumulative Grade Point Average (CGPA / SGPA)',
      simplifiedLabel: 'Overall Grade Score',
      explanation: 'The calculated average of your marks across all subjects on a 10-point scale.',
      complexity: 'high'
    },
    {
      id: 'term-prereq',
      type: 'instruction',
      label: 'Prerequisite Course Eligibility',
      simplifiedLabel: 'Required Prior Classes',
      explanation: 'Classes you must pass before you are allowed to enroll in advanced courses.',
      complexity: 'high'
    }
  ],
  elements: [
    { id: 'e-nav-1', type: 'navigation', label: 'Academic Calendar', complexity: 'low' },
    { id: 'e-nav-2', type: 'navigation', label: 'Library Repository', complexity: 'low' },
    { id: 'e-nav-3', type: 'navigation', label: 'Hostel Allotment', complexity: 'medium' },
    { id: 'e-sec-1', type: 'alert', label: 'Late Enrolment Penalty Notice', complexity: 'high' },
    { id: 'e-sec-2', type: 'instruction', label: 'Registrar Enrolment Guidelines', complexity: 'high' },
    { id: 'e-btn-1', type: 'button', label: 'Reset Selection', complexity: 'medium' },
    { id: 'e-btn-2', type: 'button', label: 'Submit Course Enrolment', complexity: 'high' }
  ]
};

export const ALL_PAGE_MODELS: Record<string, PageModel> = {
  government: GOV_PAGE_MODEL,
  healthcare: HEALTH_PAGE_MODEL,
  education: EDU_PAGE_MODEL
};
