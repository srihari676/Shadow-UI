import type { FormState } from '../../services/aiService';
import { FIELD_EXPLANATIONS } from '../../services/aiService';
import { HelpCircle, FileText, ShieldAlert } from 'lucide-react';

interface MockGovPortalProps {
  formValues: Record<string, string>;
  onFieldChange: (field: string, value: string) => void;
  highlightedField: string | null;
  onExplainField: (field: string) => void;
  simplifiedMode: boolean;
  useSimpleWording: Record<string, boolean>;
}

export const MockGovPortal = ({
  formValues,
  onFieldChange,
  highlightedField,
  onExplainField,
  simplifiedMode,
  useSimpleWording,
}: MockGovPortalProps) => {
  const getLabel = (fieldKey: keyof FormState, originalLabel: string) => {
    if (simplifiedMode || useSimpleWording[fieldKey]) {
      return (
        <span className="flex items-center gap-1.5 text-emerald-600 font-medium">
          {FIELD_EXPLANATIONS[fieldKey]?.simplifiedLabel || originalLabel}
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
    <div className="bg-slate-50 text-slate-800 min-h-full font-serif text-sm relative pb-16">
      {/* Top Banner */}
      <div className="bg-[#0f2e5c] text-white py-2 px-6 flex items-center justify-between border-b-4 border-yellow-500 font-sans">
        <div className="flex items-center gap-3">
          <div className="bg-white text-[#0f2e5c] p-1.5 rounded-full font-bold text-xs tracking-wider border border-slate-300">
            GOV
          </div>
          <div>
            <h1 className="text-sm font-bold tracking-wide uppercase">National E-Services Portal</h1>
            <p className="text-[10px] text-slate-300">Ministry of Revenue and Citizen Administrations</p>
          </div>
        </div>
        <div className="flex items-center gap-4 text-xs">
          <span className="hover:underline cursor-pointer">Verify Certificate</span>
          <span className="hover:underline cursor-pointer">Official Gazettes</span>
          <span className="hover:underline cursor-pointer">Helpdesk Support</span>
        </div>
      </div>

      {/* Nav */}
      <nav className="bg-[#1e4682] text-white px-6 py-2.5 flex items-center justify-between border-b border-slate-400/20 font-sans text-xs">
        <div className="flex gap-6 font-semibold">
          <span className="hover:text-yellow-400 cursor-pointer">Home</span>
          <span className="text-yellow-400 cursor-pointer border-b-2 border-yellow-400 pb-1">Apply for Certificates</span>
          <span className="hover:text-yellow-400 cursor-pointer">Grievance Registration</span>
          <span className="hover:text-yellow-400 cursor-pointer">Application Tracking</span>
        </div>
        <div className="bg-[#123363] px-3 py-1 rounded text-[11px]">
          Citizen IP: 192.168.1.104 (Secure SSL Connection)
        </div>
      </nav>

      {/* Body */}
      <div className="max-w-6xl mx-auto p-6 grid grid-cols-12 gap-6">
        <aside className="col-span-4 space-y-4">
          <div className="bg-yellow-50 border-l-4 border-yellow-500 p-4 rounded shadow-sm">
            <div className="flex gap-2.5">
              <ShieldAlert className="text-yellow-600 shrink-0 w-5 h-5" />
              <div>
                <h3 className="font-bold font-sans text-yellow-800 text-xs uppercase tracking-wide">Regulatory Directives</h3>
                <p className="text-[11px] text-yellow-900 mt-1 leading-relaxed">
                  Pursuant to Section 14(A) of the Digitization Act, applicants must render all income particulars accurately. 
                  Omissions or misrepresentations are punishable under Civil Penal Code Section 402B.
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white border border-slate-300 p-4 rounded shadow-sm">
            <h3 className="font-bold font-sans text-[#0f2e5c] border-b pb-2 mb-2 uppercase text-xs">Procedural Directives</h3>
            <ul className="list-decimal list-inside space-y-2 text-[11px] text-slate-600 leading-relaxed font-sans">
              <li>Verification requires 3 separate corroborating records.</li>
              <li>Maximum response latency is 15 working days.</li>
              <li>Physical copies must be delivered to District Collectorate.</li>
            </ul>
          </div>
        </aside>

        <main className="col-span-8 bg-white border border-slate-300 p-6 rounded shadow-sm">
          <div className="border-b border-slate-300 pb-4 mb-6">
            <div className="flex items-center gap-2 text-slate-500 font-sans text-xs uppercase tracking-wider font-semibold">
              <FileText className="w-4 h-4" />
              <span>Revenue Department Form IX-A</span>
            </div>
            <h2 className="text-xl font-bold font-sans text-[#0f2e5c] mt-1">
              Statutory Application for Issuance of Income Certificate
            </h2>
          </div>

          <form onSubmit={(e) => e.preventDefault()} className="space-y-5">
            {/* Full Name */}
            <div
              className={`p-3 rounded transition-all duration-300 ${
                highlightedField === 'fullName'
                  ? 'bg-teal-50/90 border-2 border-teal-500 ring-4 ring-teal-500/20 scale-[1.01]'
                  : 'hover:bg-slate-50 border border-transparent'
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <label className="block font-sans font-bold text-xs text-slate-700">
                  {getLabel('fullName', "Applicant's Full Legal Name")}
                </label>
                <button
                  type="button"
                  onClick={() => onExplainField('fullName')}
                  className="text-slate-400 hover:text-[#1e4682] p-0.5 rounded"
                >
                  <HelpCircle className="w-4 h-4" />
                </button>
              </div>
              <input
                type="text"
                value={formValues.fullName || ''}
                onChange={(e) => onFieldChange('fullName', e.target.value)}
                placeholder="Enter name matching official registry records"
                className="w-full border border-slate-300 rounded px-3 py-2 text-xs font-sans"
              />
            </div>

            {/* DOB */}
            <div
              className={`p-3 rounded transition-all duration-300 ${
                highlightedField === 'dob'
                  ? 'bg-teal-50/90 border-2 border-teal-500 ring-4 ring-teal-500/20 scale-[1.01]'
                  : 'hover:bg-slate-50 border border-transparent'
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <label className="block font-sans font-bold text-xs text-slate-700">
                  {getLabel('dob', "Applicant's Formal Date of Birth (DD-MM-YYYY)")}
                </label>
                <button
                  type="button"
                  onClick={() => onExplainField('dob')}
                  className="text-slate-400 hover:text-[#1e4682] p-0.5 rounded"
                >
                  <HelpCircle className="w-4 h-4" />
                </button>
              </div>
              <input
                type="text"
                value={formValues.dob || ''}
                onChange={(e) => onFieldChange('dob', e.target.value)}
                placeholder="DD-MM-YYYY"
                className="w-full border border-slate-300 rounded px-3 py-2 text-xs font-sans"
              />
            </div>

            {/* Income */}
            <div
              className={`p-3 rounded transition-all duration-300 ${
                highlightedField === 'annualIncome'
                  ? 'bg-teal-50/90 border-2 border-teal-500 ring-4 ring-teal-500/20 scale-[1.01]'
                  : 'hover:bg-slate-50 border border-transparent'
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <label className="block font-sans font-bold text-xs text-slate-700">
                  {getLabel('annualIncome', "Gross Annual Family Income Particulars (INR)")}
                </label>
                <button
                  type="button"
                  onClick={() => onExplainField('annualIncome')}
                  className="text-slate-400 hover:text-[#1e4682] p-0.5 rounded"
                >
                  <HelpCircle className="w-4 h-4" />
                </button>
              </div>
              <input
                type="text"
                value={formValues.annualIncome || ''}
                onChange={(e) => onFieldChange('annualIncome', e.target.value)}
                placeholder="Sum of all wages per annum"
                className="w-full border border-slate-300 rounded px-3 py-2 text-xs font-sans"
              />
            </div>

            {/* Address */}
            <div
              className={`p-3 rounded transition-all duration-300 ${
                highlightedField === 'address'
                  ? 'bg-teal-50/90 border-2 border-teal-500 ring-4 ring-teal-500/20 scale-[1.01]'
                  : 'hover:bg-slate-50 border border-transparent'
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <label className="block font-sans font-bold text-xs text-slate-700">
                  {getLabel('address', "Applicant Correspondence Address & Habitation Location")}
                </label>
                <button
                  type="button"
                  onClick={() => onExplainField('address')}
                  className="text-slate-400 hover:text-[#1e4682] p-0.5 rounded"
                >
                  <HelpCircle className="w-4 h-4" />
                </button>
              </div>
              <textarea
                value={formValues.address || ''}
                onChange={(e) => onFieldChange('address', e.target.value)}
                placeholder="Include District, Block number, Pin Code"
                rows={2}
                className="w-full border border-slate-300 rounded px-3 py-2 text-xs font-sans"
              />
            </div>

            {/* Purpose */}
            <div
              className={`p-3 rounded transition-all duration-300 ${
                highlightedField === 'purpose'
                  ? 'bg-teal-50/90 border-2 border-teal-500 ring-4 ring-teal-500/20 scale-[1.01]'
                  : 'hover:bg-slate-50 border border-transparent'
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <label className="block font-sans font-bold text-xs text-slate-700">
                  {getLabel('purpose', "Submitting Purpose / Availing Objective")}
                </label>
                <button
                  type="button"
                  onClick={() => onExplainField('purpose')}
                  className="text-slate-400 hover:text-[#1e4682] p-0.5 rounded"
                >
                  <HelpCircle className="w-4 h-4" />
                </button>
              </div>
              <select
                value={formValues.purpose || ''}
                onChange={(e) => onFieldChange('purpose', e.target.value)}
                className="w-full border border-slate-300 rounded px-3 py-2 text-xs font-sans bg-white"
              >
                <option value="">-- Select Objective Category --</option>
                <option value="Higher Education Subsidy">Higher Education Tuition Fee Reimbursement / Subsidy</option>
                <option value="Taxation Exemption Assessment">Income Tax Assessment / Non-Assessment Verification</option>
                <option value="Financial Institution Credit Assessment">Financial Credit Facility Assessment (Bank Loan)</option>
              </select>
            </div>
          </form>
        </main>
      </div>
    </div>
  );
};
