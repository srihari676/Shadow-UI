import type { FormState } from '../services/aiService';
import { FIELD_EXPLANATIONS } from '../services/aiService';
import { HelpCircle, FileText, ShieldAlert } from 'lucide-react';

interface MockGovSiteProps {
  formValues: FormState;
  onFieldChange: (field: keyof FormState, value: string) => void;
  highlightedField: string | null;
  onExplainField: (field: string) => void;
  simplifiedMode: boolean;
  useSimpleWording: Record<string, boolean>;
  onToggleSimpleWording: (field: string) => void;
}

export const MockGovSite = ({
  formValues,
  onFieldChange,
  highlightedField,
  onExplainField,
  simplifiedMode,
  useSimpleWording,
}: MockGovSiteProps) => {
  // Helper to get label text based on user preference
  const getLabel = (fieldKey: keyof FormState, originalLabel: string) => {
    if (simplifiedMode || useSimpleWording[fieldKey]) {
      return (
        <span className="flex items-center gap-1.5 text-emerald-600 font-medium">
          {FIELD_EXPLANATIONS[fieldKey]?.simplifiedLabel}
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
      {/* Government Web Frame Top Banner */}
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

      {/* Main Navigation Bar */}
      <nav className="bg-[#1e4682] text-white px-6 py-2.5 flex items-center justify-between border-b border-slate-400/20 font-sans text-xs">
        <div className="flex gap-6 font-semibold">
          <span className="hover:text-yellow-400 cursor-pointer">Home</span>
          <span className="text-yellow-400 cursor-pointer border-b-2 border-yellow-400 pb-1">Apply for Certificates</span>
          <span className="hover:text-yellow-400 cursor-pointer">Grievance Registration</span>
          <span className="hover:text-yellow-400 cursor-pointer">Application Tracking</span>
          <span className="hover:text-yellow-400 cursor-pointer">Documentation Guide</span>
        </div>
        <div className="bg-[#123363] px-3 py-1 rounded text-[11px]">
          Citizen IP: 192.168.1.104 (Secure SSL Connection)
        </div>
      </nav>

      {/* Main Page Layout */}
      <div className="max-w-6xl mx-auto p-6 grid grid-cols-12 gap-6">
        
        {/* Sidebar Info - High Cognitive Complexity */}
        <aside className="col-span-4 space-y-4">
          <div className="bg-yellow-50 border-l-4 border-yellow-500 p-4 rounded shadow-sm">
            <div className="flex gap-2.5">
              <ShieldAlert className="text-yellow-600 shrink-0 w-5 h-5" />
              <div>
                <h3 className="font-bold font-sans text-yellow-800 text-xs uppercase tracking-wide">Regulatory Directives</h3>
                <p className="text-[11px] text-yellow-900 mt-1 leading-relaxed">
                  Pursuant to Section 14(A) of the Digitization Act, applicants must render all income particulars accurately. 
                  Omissions or misrepresentations are punishable under Civil Penal Code Section 402B. Ensure sworn affidavits are updated.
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
              <li>A certificate is valid for exactly 12 fiscal months from timestamp of validation.</li>
            </ul>
          </div>

          {/* Application Tracker Complex Panel */}
          <div className="bg-white border border-slate-300 p-4 rounded shadow-sm font-sans">
            <h3 className="font-bold text-[#0f2e5c] border-b pb-2 mb-3 uppercase text-xs">Application Status Retrieval</h3>
            <div className="space-y-3">
              <div>
                <label className="block text-[11px] text-slate-500 font-semibold mb-1">
                  Unique Transaction Reference Code (UTRC)
                </label>
                <input
                  type="text"
                  placeholder="e.g. UTRC-98124-CS"
                  className="w-full border border-slate-300 rounded px-2.5 py-1.5 text-xs bg-slate-50"
                  disabled
                />
              </div>
              <button className="w-full bg-[#1e4682] text-white py-1.5 rounded text-xs font-semibold hover:bg-[#123363]">
                Query Central Registry
              </button>
            </div>
          </div>
        </aside>

        {/* Main Content Area - Form */}
        <main className="col-span-8 bg-white border border-slate-300 p-6 rounded shadow-sm">
          <div className="border-b border-slate-300 pb-4 mb-6">
            <div className="flex items-center gap-2 text-slate-500 font-sans text-xs uppercase tracking-wider font-semibold">
              <FileText className="w-4 h-4" />
              <span>Revenue Department Form IX-A</span>
            </div>
            <h2 className="text-xl font-bold font-sans text-[#0f2e5c] mt-1">
              Statutory Application for Issuance of Income Certificate
            </h2>
            <p className="text-xs text-slate-500 mt-1 font-sans">
              Form prescribed under Revenue Assessment Order #827/2024 for family validation.
            </p>
          </div>

          <form onSubmit={(e) => e.preventDefault()} className="space-y-5">
            {/* Applicant Full Name */}
            <div
              className={`p-3 rounded transition-all duration-300 ${
                highlightedField === 'fullName'
                  ? 'bg-teal-50/70 border-2 border-teal-500 ring-2 ring-teal-500/20'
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
                  className="text-slate-400 hover:text-[#1e4682] p-0.5 rounded transition-colors"
                  title="Click for clarification"
                >
                  <HelpCircle className="w-4 h-4" />
                </button>
              </div>
              <input
                type="text"
                value={formValues.fullName}
                onChange={(e) => onFieldChange('fullName', e.target.value)}
                placeholder="Enter name matching official registry records"
                className="w-full border border-slate-300 rounded px-3 py-2 text-xs focus:ring-1 focus:ring-blue-500 focus:border-blue-500 font-sans"
              />
              <span className="block text-[10px] text-slate-400 mt-1 font-sans">
                Ensure spelling conforms to official birth certificate or identity credential card.
              </span>
            </div>

            {/* Date of Birth */}
            <div
              className={`p-3 rounded transition-all duration-300 ${
                highlightedField === 'dob'
                  ? 'bg-teal-50/70 border-2 border-teal-500 ring-2 ring-teal-500/20'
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
                value={formValues.dob}
                onChange={(e) => onFieldChange('dob', e.target.value)}
                placeholder="DD-MM-YYYY"
                className="w-full border border-slate-300 rounded px-3 py-2 text-xs focus:ring-1 focus:ring-blue-500 focus:border-blue-500 font-sans"
              />
            </div>

            {/* Gross Annual Family Income Particulars */}
            <div
              className={`p-3 rounded transition-all duration-300 ${
                highlightedField === 'annualIncome'
                  ? 'bg-teal-50/70 border-2 border-teal-500 ring-2 ring-teal-500/20'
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
                type="number"
                value={formValues.annualIncome}
                onChange={(e) => onFieldChange('annualIncome', e.target.value)}
                placeholder="Sum of all wages, dividends, and interest payouts per annum"
                className="w-full border border-slate-300 rounded px-3 py-2 text-xs focus:ring-1 focus:ring-blue-500 focus:border-blue-500 font-sans"
              />
              <span className="block text-[10px] text-slate-400 mt-1 font-sans">
                Verify calculations against assessment reports of the immediate preceding fiscal calendar.
              </span>
            </div>

            {/* Applicant Correspondence Address */}
            <div
              className={`p-3 rounded transition-all duration-300 ${
                highlightedField === 'address'
                  ? 'bg-teal-50/70 border-2 border-teal-500 ring-2 ring-teal-500/20'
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
                value={formValues.address}
                onChange={(e) => onFieldChange('address', e.target.value)}
                placeholder="Include District, Municipality, Block/Ward number, Pin Code"
                rows={3}
                className="w-full border border-slate-300 rounded px-3 py-2 text-xs focus:ring-1 focus:ring-blue-500 focus:border-blue-500 font-sans"
              />
            </div>

            {/* Submitting Purpose / Availing Objective */}
            <div
              className={`p-3 rounded transition-all duration-300 ${
                highlightedField === 'purpose'
                  ? 'bg-teal-50/70 border-2 border-teal-500 ring-2 ring-teal-500/20'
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
                value={formValues.purpose}
                onChange={(e) => onFieldChange('purpose', e.target.value)}
                className="w-full border border-slate-300 rounded px-3 py-2 text-xs focus:ring-1 focus:ring-blue-500 focus:border-blue-500 font-sans"
              >
                <option value="">-- Select Valid Objective Category --</option>
                <option value="Higher Education Subsidy">Higher Education Tuition Fee Reimbursement / Subsidy</option>
                <option value="Taxation Exemption Assessment">Income Tax Assessment / Non-Assessment Verification</option>
                <option value="Financial Institution Credit Assessment">Financial Credit Facility Assessment (Bank Loan)</option>
                <option value="General Welfare Scheme Enrolment">State Welfare Benefit Program Enrolment Registration</option>
              </select>
            </div>

            {/* Affirmation & Legalese Checkbox */}
            <div className="p-3 bg-slate-50 border border-slate-200 rounded">
              <label className="flex items-start gap-2.5 cursor-pointer">
                <input type="checkbox" className="mt-1 shrink-0 rounded" />
                <span className="text-[11px] text-slate-600 leading-normal font-sans">
                  I hereby solemnly declare and execute this instrument, affirming that the income particulars set forth are comprehensive and true. 
                  I acknowledge absolute legal liability for false declarations under Revenue Registry Directives.
                </span>
              </label>
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-3 pt-3 border-t border-slate-200 font-sans">
              <button
                type="button"
                className="px-4 py-2 border border-slate-300 rounded text-xs font-semibold text-slate-600 hover:bg-slate-100"
              >
                Reset Credentials
              </button>
              <button
                type="button"
                className="px-5 py-2 bg-[#0f2e5c] text-white rounded text-xs font-semibold hover:bg-[#1e4682]"
              >
                Submit Application Draft
              </button>
            </div>
          </form>
        </main>
      </div>
    </div>
  );
};
