import { HelpCircle, FileText, ShieldAlert, Cpu } from 'lucide-react';

interface MockLiveDomPortalProps {
  formValues: Record<string, string>;
  onFieldChange: (field: string, value: string) => void;
  highlightedField: string | null;
  onExplainField: (field: string) => void;
  simplifiedMode: boolean;
  useSimpleWording: Record<string, boolean>;
}

export const MockLiveDomPortal = ({
  formValues,
  onFieldChange,
  highlightedField,
  onExplainField,
  simplifiedMode,
  useSimpleWording,
}: MockLiveDomPortalProps) => {
  const getLabel = (fieldId: string, originalLabel: string, simpleLabel: string) => {
    if (simplifiedMode || useSimpleWording[fieldId]) {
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
    <div id="portal-content-root" className="bg-slate-50 text-slate-800 min-h-full font-serif text-sm relative pb-16">
      
      {/* Live DOM Header Badge */}
      <div className="bg-amber-600 text-slate-950 px-4 py-1 flex items-center justify-between text-xs font-mono font-bold">
        <div className="flex items-center gap-2">
          <Cpu className="w-4 h-4" />
          <span>REAL DOM TEST WEBSITE — Extracted dynamically at runtime</span>
        </div>
        <span className="bg-slate-950 text-amber-400 px-2 py-0.5 rounded text-[10px]">
          Target ID: #portal-content-root
        </span>
      </div>

      {/* Top Banner */}
      <div className="bg-[#0f2e5c] text-white py-2 px-6 flex items-center justify-between border-b-4 border-yellow-500 font-sans">
        <div className="flex items-center gap-3">
          <div className="bg-white text-[#0f2e5c] p-1.5 rounded-full font-bold text-xs tracking-wider border border-slate-300">
            DOM
          </div>
          <div>
            <h1 className="text-sm font-bold tracking-wide uppercase">National E-Services Live DOM Portal</h1>
            <p className="text-[10px] text-slate-300">Ministry of Revenue and Citizen Administrations</p>
          </div>
        </div>
        <div className="flex items-center gap-4 text-xs">
          <a href="#verify" className="hover:underline cursor-pointer">Verify Certificate</a>
          <a href="#gazettes" className="hover:underline cursor-pointer">Official Gazettes</a>
          <a href="#helpdesk" className="hover:underline cursor-pointer">Helpdesk Support</a>
        </div>
      </div>

      {/* Navigation */}
      <nav className="bg-[#1e4682] text-white px-6 py-2.5 flex items-center justify-between font-sans text-xs">
        <div className="flex gap-6 font-semibold">
          <a href="#home" className="hover:text-yellow-400 cursor-pointer">Home</a>
          <a href="#apply" className="text-yellow-400 cursor-pointer border-b-2 border-yellow-400 pb-1">Apply for Certificates</a>
          <a href="#grievances" className="hover:text-yellow-400 cursor-pointer">Grievance Registration</a>
          <a href="#tracking" className="hover:text-yellow-400 cursor-pointer">Application Tracking</a>
        </div>
        <div className="bg-[#123363] px-3 py-1 rounded text-[11px]">
          Live DOM Parser Target
        </div>
      </nav>

      {/* Main Grid */}
      <div className="max-w-6xl mx-auto p-6 grid grid-cols-12 gap-6">
        
        {/* Sidebar Directives */}
        <aside className="col-span-4 space-y-4">
          <div role="alert" className="bg-yellow-50 border-l-4 border-yellow-500 p-4 rounded shadow-sm">
            <div className="flex gap-2.5">
              <ShieldAlert className="text-yellow-600 shrink-0 w-5 h-5" />
              <div>
                <h3 className="font-bold font-sans text-yellow-800 text-xs uppercase tracking-wide">
                  Regulatory Directives Section 14(A)
                </h3>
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

        {/* Main Content Area - Real Form */}
        <main className="col-span-8 bg-white border border-slate-300 p-6 rounded shadow-sm">
          <div className="border-b border-slate-300 pb-4 mb-6">
            <div className="flex items-center gap-2 text-slate-500 font-sans text-xs uppercase font-semibold">
              <FileText className="w-4 h-4" />
              <span>Revenue Department Form IX-A (Live DOM)</span>
            </div>
            <h2 className="text-xl font-bold font-sans text-[#0f2e5c] mt-1">
              Statutory Application for Issuance of Income Certificate
            </h2>
          </div>

          <form id="live-dom-form" onSubmit={(e) => e.preventDefault()} className="space-y-5">
            {/* Full Name */}
            <div
              className={`p-3 rounded transition-all duration-300 ${
                highlightedField === 'live-fullName' || highlightedField === 'fullName'
                  ? 'bg-teal-50/90 border-2 border-teal-500 ring-4 ring-teal-500/20 scale-[1.01]'
                  : 'hover:bg-slate-50 border border-transparent'
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="live-fullName" className="block font-sans font-bold text-xs text-slate-700 cursor-pointer">
                  {getLabel('live-fullName', "Applicant's Full Legal Name", 'Your full name')}
                </label>
                <button
                  type="button"
                  onClick={() => onExplainField('live-fullName')}
                  className="text-slate-400 hover:text-[#1e4682] p-0.5 rounded"
                >
                  <HelpCircle className="w-4 h-4" />
                </button>
              </div>
              <input
                id="live-fullName"
                name="live-fullName"
                type="text"
                required
                value={formValues['live-fullName'] || formValues['fullName'] || ''}
                onChange={(e) => onFieldChange('live-fullName', e.target.value)}
                placeholder="Enter name matching official registry records"
                className="w-full border border-slate-300 rounded px-3 py-2 text-xs font-sans"
              />
            </div>

            {/* DOB */}
            <div
              className={`p-3 rounded transition-all duration-300 ${
                highlightedField === 'live-dob' || highlightedField === 'dob'
                  ? 'bg-teal-50/90 border-2 border-teal-500 ring-4 ring-teal-500/20 scale-[1.01]'
                  : 'hover:bg-slate-50 border border-transparent'
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="live-dob" className="block font-sans font-bold text-xs text-slate-700 cursor-pointer">
                  {getLabel('live-dob', "Applicant's Formal Date of Birth (DD-MM-YYYY)", 'When were you born?')}
                </label>
                <button
                  type="button"
                  onClick={() => onExplainField('live-dob')}
                  className="text-slate-400 hover:text-[#1e4682] p-0.5 rounded"
                >
                  <HelpCircle className="w-4 h-4" />
                </button>
              </div>
              <input
                id="live-dob"
                name="live-dob"
                type="text"
                required
                value={formValues['live-dob'] || formValues['dob'] || ''}
                onChange={(e) => onFieldChange('live-dob', e.target.value)}
                placeholder="DD-MM-YYYY"
                className="w-full border border-slate-300 rounded px-3 py-2 text-xs font-sans"
              />
            </div>

            {/* Income */}
            <div
              className={`p-3 rounded transition-all duration-300 ${
                highlightedField === 'live-annualIncome' || highlightedField === 'annualIncome'
                  ? 'bg-teal-50/90 border-2 border-teal-500 ring-4 ring-teal-500/20 scale-[1.01]'
                  : 'hover:bg-slate-50 border border-transparent'
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="live-annualIncome" className="block font-sans font-bold text-xs text-slate-700 cursor-pointer">
                  {getLabel('live-annualIncome', "Gross Annual Family Income Particulars (INR)", 'Total family income per year')}
                </label>
                <button
                  type="button"
                  onClick={() => onExplainField('live-annualIncome')}
                  className="text-slate-400 hover:text-[#1e4682] p-0.5 rounded"
                >
                  <HelpCircle className="w-4 h-4" />
                </button>
              </div>
              <input
                id="live-annualIncome"
                name="live-annualIncome"
                type="text"
                required
                value={formValues['live-annualIncome'] || formValues['annualIncome'] || ''}
                onChange={(e) => onFieldChange('live-annualIncome', e.target.value)}
                placeholder="Sum of all wages per annum"
                className="w-full border border-slate-300 rounded px-3 py-2 text-xs font-sans"
              />
            </div>

            {/* Address */}
            <div
              className={`p-3 rounded transition-all duration-300 ${
                highlightedField === 'live-address' || highlightedField === 'address'
                  ? 'bg-teal-50/90 border-2 border-teal-500 ring-4 ring-teal-500/20 scale-[1.01]'
                  : 'hover:bg-slate-50 border border-transparent'
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="live-address" className="block font-sans font-bold text-xs text-slate-700 cursor-pointer">
                  {getLabel('live-address', "Applicant Correspondence Address & Habitation Location", 'Where should we send your documents?')}
                </label>
                <button
                  type="button"
                  onClick={() => onExplainField('live-address')}
                  className="text-slate-400 hover:text-[#1e4682] p-0.5 rounded"
                >
                  <HelpCircle className="w-4 h-4" />
                </button>
              </div>
              <textarea
                id="live-address"
                name="live-address"
                required
                value={formValues['live-address'] || formValues['address'] || ''}
                onChange={(e) => onFieldChange('live-address', e.target.value)}
                placeholder="Include District, Block number, Pin Code"
                rows={2}
                className="w-full border border-slate-300 rounded px-3 py-2 text-xs font-sans"
              />
            </div>

            {/* Purpose */}
            <div
              className={`p-3 rounded transition-all duration-300 ${
                highlightedField === 'live-purpose' || highlightedField === 'purpose'
                  ? 'bg-teal-50/90 border-2 border-teal-500 ring-4 ring-teal-500/20 scale-[1.01]'
                  : 'hover:bg-slate-50 border border-transparent'
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="live-purpose" className="block font-sans font-bold text-xs text-slate-700 cursor-pointer">
                  {getLabel('live-purpose', "Submitting Purpose / Availing Objective", 'Why do you need this certificate?')}
                </label>
                <button
                  type="button"
                  onClick={() => onExplainField('live-purpose')}
                  className="text-slate-400 hover:text-[#1e4682] p-0.5 rounded"
                >
                  <HelpCircle className="w-4 h-4" />
                </button>
              </div>
              <select
                id="live-purpose"
                name="live-purpose"
                value={formValues['live-purpose'] || formValues['purpose'] || ''}
                onChange={(e) => onFieldChange('live-purpose', e.target.value)}
                className="w-full border border-slate-300 rounded px-3 py-2 text-xs font-sans bg-white"
              >
                <option value="">-- Select Objective Category --</option>
                <option value="Higher Education Subsidy">Higher Education Tuition Fee Reimbursement / Subsidy</option>
                <option value="Taxation Exemption Assessment">Income Tax Assessment / Non-Assessment Verification</option>
                <option value="Financial Institution Credit Assessment">Financial Credit Facility Assessment (Bank Loan)</option>
              </select>
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-3 pt-3 border-t border-slate-200 font-sans">
              <button
                id="live-reset"
                type="button"
                className="px-4 py-2 border border-slate-300 rounded text-xs font-semibold text-slate-600 hover:bg-slate-100"
              >
                Reset Credentials
              </button>
              <button
                id="live-submit"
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
