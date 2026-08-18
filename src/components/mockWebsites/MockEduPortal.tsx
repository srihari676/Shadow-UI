import { HelpCircle, GraduationCap, BookOpen } from 'lucide-react';

interface MockEduPortalProps {
  formValues: Record<string, string>;
  onFieldChange: (field: string, value: string) => void;
  highlightedField: string | null;
  onExplainField: (field: string) => void;
  simplifiedMode: boolean;
  useSimpleWording: Record<string, boolean>;
}

export const MockEduPortal = ({
  formValues,
  onFieldChange,
  highlightedField,
  onExplainField,
  simplifiedMode,
  useSimpleWording,
}: MockEduPortalProps) => {
  const getLabel = (fieldKey: string, originalLabel: string, simpleLabel: string) => {
    if (simplifiedMode || useSimpleWording[fieldKey]) {
      return (
        <span className="flex items-center gap-1.5 text-emerald-600 font-medium">
          {simpleLabel}
          <span className="text-[10px] bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded font-normal group relative cursor-help">
            Simple Language
            <span className="pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 hidden group-hover:block bg-slate-800 text-white text-[11px] p-2 rounded shadow-lg whitespace-nowrap z-50">
              Original: "{originalLabel}"
            </span>
          </span>
        </span>
      );
    }
    return originalLabel;
  };

  return (
    <div className="bg-slate-100 text-slate-800 min-h-full font-sans text-sm relative pb-16">
      {/* Top Bar */}
      <div className="bg-indigo-900 text-white py-2 px-6 flex items-center justify-between border-b-4 border-amber-500 font-sans">
        <div className="flex items-center gap-3">
          <GraduationCap className="w-6 h-6 text-amber-400" />
          <div>
            <h1 className="text-sm font-bold uppercase">State University Academic Portal</h1>
            <p className="text-[10px] text-indigo-200">Office of the Registrar & Controller of Examinations</p>
          </div>
        </div>
        <div className="flex items-center gap-4 text-xs">
          <span className="hover:underline cursor-pointer">Academic Calendar</span>
          <span className="hover:underline cursor-pointer">Library Repository</span>
          <span className="hover:underline cursor-pointer">Hostel Allotment</span>
        </div>
      </div>

      {/* Nav */}
      <nav className="bg-indigo-950 text-white px-6 py-2 flex items-center justify-between text-xs">
        <div className="flex gap-6 font-semibold">
          <span className="text-amber-400 border-b-2 border-amber-400 pb-1 cursor-pointer">Course Registration</span>
          <span className="hover:text-amber-300 cursor-pointer">Exam Schedule</span>
          <span className="hover:text-amber-300 cursor-pointer">Fee Disbursement</span>
          <span className="hover:text-amber-300 cursor-pointer">Transcripts</span>
        </div>
      </nav>

      {/* Main Grid */}
      <div className="max-w-6xl mx-auto p-6 grid grid-cols-12 gap-6">
        <aside className="col-span-4 space-y-4">
          <div className="bg-indigo-50 border-l-4 border-indigo-600 p-4 rounded shadow-sm">
            <h3 className="font-bold text-indigo-900 text-xs uppercase">Registral Directive #104</h3>
            <p className="text-[11px] text-indigo-900 mt-1 leading-relaxed">
              Matriculated students must satisfy prerequisite credit audits prior to enrolling in 400-level advanced capstone courses. Late course adds incur administrative surcharges.
            </p>
          </div>
        </aside>

        <main className="col-span-8 bg-white border border-slate-300 p-6 rounded shadow-sm">
          <div className="border-b border-slate-300 pb-4 mb-6">
            <div className="flex items-center gap-2 text-indigo-800 text-xs uppercase font-semibold">
              <BookOpen className="w-4 h-4" />
              <span>Form Acad-Reg #2026</span>
            </div>
            <h2 className="text-xl font-bold text-indigo-950 mt-1">
              Semester Matriculation & Course Enrolment Form
            </h2>
          </div>

          <form onSubmit={(e) => e.preventDefault()} className="space-y-5">
            {/* Student Name */}
            <div
              className={`p-3 rounded transition-all duration-300 ${
                highlightedField === 'studentName'
                  ? 'bg-teal-50/90 border-2 border-teal-500 ring-4 ring-teal-500/20 scale-[1.01]'
                  : 'hover:bg-slate-50 border border-transparent'
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <label className="block font-bold text-xs text-slate-700">
                  {getLabel('studentName', 'Matriculated Student Full Name', 'Student name')}
                </label>
                <button type="button" onClick={() => onExplainField('studentName')} className="text-slate-400 hover:text-indigo-800">
                  <HelpCircle className="w-4 h-4" />
                </button>
              </div>
              <input
                type="text"
                value={formValues.studentName || ''}
                onChange={(e) => onFieldChange('studentName', e.target.value)}
                placeholder="Enter matriculated student full name"
                className="w-full border border-slate-300 rounded px-3 py-2 text-xs"
              />
            </div>

            {/* SRN */}
            <div
              className={`p-3 rounded transition-all duration-300 ${
                highlightedField === 'srn'
                  ? 'bg-teal-50/90 border-2 border-teal-500 ring-4 ring-teal-500/20 scale-[1.01]'
                  : 'hover:bg-slate-50 border border-transparent'
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <label className="block font-bold text-xs text-slate-700">
                  {getLabel('srn', 'Student Registration Number (SRN / Roll No)', 'Student ID number')}
                </label>
                <button type="button" onClick={() => onExplainField('srn')} className="text-slate-400 hover:text-indigo-800">
                  <HelpCircle className="w-4 h-4" />
                </button>
              </div>
              <input
                type="text"
                value={formValues.srn || ''}
                onChange={(e) => onFieldChange('srn', e.target.value)}
                placeholder="e.g. SRN-2026-CS104"
                className="w-full border border-slate-300 rounded px-3 py-2 text-xs"
              />
            </div>

            {/* Semester */}
            <div
              className={`p-3 rounded transition-all duration-300 ${
                highlightedField === 'semester'
                  ? 'bg-teal-50/90 border-2 border-teal-500 ring-4 ring-teal-500/20 scale-[1.01]'
                  : 'hover:bg-slate-50 border border-transparent'
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <label className="block font-bold text-xs text-slate-700">
                  {getLabel('semester', 'Academic Term / Assessment Semester', 'Current semester')}
                </label>
                <button type="button" onClick={() => onExplainField('semester')} className="text-slate-400 hover:text-indigo-800">
                  <HelpCircle className="w-4 h-4" />
                </button>
              </div>
              <select
                value={formValues.semester || ''}
                onChange={(e) => onFieldChange('semester', e.target.value)}
                className="w-full border border-slate-300 rounded px-3 py-2 text-xs bg-white"
              >
                <option value="">-- Choose Academic Term --</option>
                <option value="Semester 1 (Autumn 2026)">Semester 1 (Autumn 2026)</option>
                <option value="Semester 2 (Spring 2027)">Semester 2 (Spring 2027)</option>
                <option value="Semester 4 (Intermediate Core)">Semester 4 (Intermediate Core)</option>
              </select>
            </div>

            {/* Course Code */}
            <div
              className={`p-3 rounded transition-all duration-300 ${
                highlightedField === 'courseCode'
                  ? 'bg-teal-50/90 border-2 border-teal-500 ring-4 ring-teal-500/20 scale-[1.01]'
                  : 'hover:bg-slate-50 border border-transparent'
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <label className="block font-bold text-xs text-slate-700">
                  {getLabel('courseCode', 'Primary Course Unit Identifier Code', 'Course code')}
                </label>
                <button type="button" onClick={() => onExplainField('courseCode')} className="text-slate-400 hover:text-indigo-800">
                  <HelpCircle className="w-4 h-4" />
                </button>
              </div>
              <input
                type="text"
                value={formValues.courseCode || ''}
                onChange={(e) => onFieldChange('courseCode', e.target.value)}
                placeholder="e.g. CS-201 Data Structures"
                className="w-full border border-slate-300 rounded px-3 py-2 text-xs"
              />
            </div>

            {/* Payment Mode */}
            <div
              className={`p-3 rounded transition-all duration-300 ${
                highlightedField === 'paymentMode'
                  ? 'bg-teal-50/90 border-2 border-teal-500 ring-4 ring-teal-500/20 scale-[1.01]'
                  : 'hover:bg-slate-50 border border-transparent'
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <label className="block font-bold text-xs text-slate-700">
                  {getLabel('paymentMode', 'Institutional Disbursement Instrument Mode', 'Payment method')}
                </label>
                <button type="button" onClick={() => onExplainField('paymentMode')} className="text-slate-400 hover:text-indigo-800">
                  <HelpCircle className="w-4 h-4" />
                </button>
              </div>
              <select
                value={formValues.paymentMode || ''}
                onChange={(e) => onFieldChange('paymentMode', e.target.value)}
                className="w-full border border-slate-300 rounded px-3 py-2 text-xs bg-white"
              >
                <option value="">-- Choose Payment Mode --</option>
                <option value="Electronic Funds Transfer (NEFT/RTGS)">Electronic Funds Transfer (NEFT/RTGS)</option>
                <option value="Debit / Credit Card Gateway">Debit / Credit Card Gateway</option>
                <option value="State Student Education Loan Challan">State Student Education Loan Challan</option>
              </select>
            </div>
          </form>
        </main>
      </div>
    </div>
  );
};
