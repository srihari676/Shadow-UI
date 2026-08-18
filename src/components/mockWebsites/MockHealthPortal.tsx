import { HelpCircle, Activity, Heart, Calendar } from 'lucide-react';

interface MockHealthPortalProps {
  formValues: Record<string, string>;
  onFieldChange: (field: string, value: string) => void;
  highlightedField: string | null;
  onExplainField: (field: string) => void;
  simplifiedMode: boolean;
  useSimpleWording: Record<string, boolean>;
}

export const MockHealthPortal = ({
  formValues,
  onFieldChange,
  highlightedField,
  onExplainField,
  simplifiedMode,
  useSimpleWording,
}: MockHealthPortalProps) => {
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
      <div className="bg-emerald-800 text-white py-2 px-6 flex items-center justify-between border-b-4 border-emerald-500 font-sans">
        <div className="flex items-center gap-3">
          <Heart className="w-5 h-5 text-emerald-400" />
          <div>
            <h1 className="text-sm font-bold uppercase">Central Healthcare & Clinical Portal</h1>
            <p className="text-[10px] text-emerald-200">Directorate of Health Services & Hospital Registries</p>
          </div>
        </div>
        <div className="flex items-center gap-4 text-xs">
          <span className="hover:underline cursor-pointer">Emergency Hotline 108</span>
          <span className="hover:underline cursor-pointer">Tele-Health</span>
          <span className="hover:underline cursor-pointer">Pharmacy Network</span>
        </div>
      </div>

      {/* Nav */}
      <nav className="bg-emerald-900 text-white px-6 py-2 flex items-center justify-between text-xs">
        <div className="flex gap-6 font-semibold">
          <span className="text-emerald-400 border-b-2 border-emerald-400 pb-1 cursor-pointer">Book Consultation</span>
          <span className="hover:text-emerald-300 cursor-pointer">Lab Test Results</span>
          <span className="hover:text-emerald-300 cursor-pointer">Prescription Renewal</span>
          <span className="hover:text-emerald-300 cursor-pointer">Specialist Directory</span>
        </div>
      </nav>

      {/* Main Grid */}
      <div className="max-w-6xl mx-auto p-6 grid grid-cols-12 gap-6">
        <aside className="col-span-4 space-y-4">
          <div className="bg-rose-50 border-l-4 border-rose-500 p-4 rounded shadow-sm">
            <div className="flex gap-2.5">
              <Activity className="text-rose-600 shrink-0 w-5 h-5" />
              <div>
                <h3 className="font-bold text-rose-800 text-xs uppercase">Triage Protocol Notice</h3>
                <p className="text-[11px] text-rose-900 mt-1 leading-relaxed">
                  Appointments are subject to clinical triage prioritization. Emergency cardiac and neurological cases take precedence over routine outpatient consultations.
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white border border-slate-300 p-4 rounded shadow-sm">
            <h3 className="font-bold text-emerald-900 border-b pb-2 mb-2 uppercase text-xs">Insurance Pre-Authorization</h3>
            <p className="text-[11px] text-slate-600 leading-relaxed">
              Patients utilizing State Health Insurance coverage must obtain prior pre-authorization vouchers from their zonal medical officer prior to specialist examination.
            </p>
          </div>
        </aside>

        <main className="col-span-8 bg-white border border-slate-300 p-6 rounded shadow-sm">
          <div className="border-b border-slate-300 pb-4 mb-6">
            <div className="flex items-center gap-2 text-emerald-700 text-xs uppercase font-semibold">
              <Calendar className="w-4 h-4" />
              <span>Form Med-Req #402</span>
            </div>
            <h2 className="text-xl font-bold text-emerald-950 mt-1">
              Clinical Specialist Consultation Appointment Booking
            </h2>
          </div>

          <form onSubmit={(e) => e.preventDefault()} className="space-y-5">
            {/* Patient Name */}
            <div
              className={`p-3 rounded transition-all duration-300 ${
                highlightedField === 'patientName'
                  ? 'bg-teal-50/90 border-2 border-teal-500 ring-4 ring-teal-500/20 scale-[1.01]'
                  : 'hover:bg-slate-50 border border-transparent'
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <label className="block font-bold text-xs text-slate-700">
                  {getLabel('patientName', 'Patient Legal Full Name', 'Patient name')}
                </label>
                <button type="button" onClick={() => onExplainField('patientName')} className="text-slate-400 hover:text-emerald-700">
                  <HelpCircle className="w-4 h-4" />
                </button>
              </div>
              <input
                type="text"
                value={formValues.patientName || ''}
                onChange={(e) => onFieldChange('patientName', e.target.value)}
                placeholder="Enter patient legal full name"
                className="w-full border border-slate-300 rounded px-3 py-2 text-xs"
              />
            </div>

            {/* MRN */}
            <div
              className={`p-3 rounded transition-all duration-300 ${
                highlightedField === 'mrn'
                  ? 'bg-teal-50/90 border-2 border-teal-500 ring-4 ring-teal-500/20 scale-[1.01]'
                  : 'hover:bg-slate-50 border border-transparent'
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <label className="block font-bold text-xs text-slate-700">
                  {getLabel('mrn', 'Medical Record Identifier (MRN / Health ID)', 'Health ID or MRN')}
                </label>
                <button type="button" onClick={() => onExplainField('mrn')} className="text-slate-400 hover:text-emerald-700">
                  <HelpCircle className="w-4 h-4" />
                </button>
              </div>
              <input
                type="text"
                value={formValues.mrn || ''}
                onChange={(e) => onFieldChange('mrn', e.target.value)}
                placeholder="e.g. MRN-88219-HC"
                className="w-full border border-slate-300 rounded px-3 py-2 text-xs"
              />
            </div>

            {/* Specialty */}
            <div
              className={`p-3 rounded transition-all duration-300 ${
                highlightedField === 'specialty'
                  ? 'bg-teal-50/90 border-2 border-teal-500 ring-4 ring-teal-500/20 scale-[1.01]'
                  : 'hover:bg-slate-50 border border-transparent'
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <label className="block font-bold text-xs text-slate-700">
                  {getLabel('specialty', 'Clinical Department / Specialization Domain', 'Doctor specialty')}
                </label>
                <button type="button" onClick={() => onExplainField('specialty')} className="text-slate-400 hover:text-emerald-700">
                  <HelpCircle className="w-4 h-4" />
                </button>
              </div>
              <select
                value={formValues.specialty || ''}
                onChange={(e) => onFieldChange('specialty', e.target.value)}
                className="w-full border border-slate-300 rounded px-3 py-2 text-xs bg-white"
              >
                <option value="">-- Choose Specialization --</option>
                <option value="General Internal Medicine">General Internal Medicine</option>
                <option value="Cardiology & Cardiovascular Surgery">Cardiology & Cardiovascular Surgery</option>
                <option value="Orthopedics & Joint Replacement">Orthopedics & Joint Replacement</option>
                <option value="Pediatrics & Child Health">Pediatrics & Child Health</option>
              </select>
            </div>

            {/* Date */}
            <div
              className={`p-3 rounded transition-all duration-300 ${
                highlightedField === 'preferredDate'
                  ? 'bg-teal-50/90 border-2 border-teal-500 ring-4 ring-teal-500/20 scale-[1.01]'
                  : 'hover:bg-slate-50 border border-transparent'
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <label className="block font-bold text-xs text-slate-700">
                  {getLabel('preferredDate', 'Requested Consultation Date (DD-MM-YYYY)', 'Appointment date')}
                </label>
                <button type="button" onClick={() => onExplainField('preferredDate')} className="text-slate-400 hover:text-emerald-700">
                  <HelpCircle className="w-4 h-4" />
                </button>
              </div>
              <input
                type="text"
                value={formValues.preferredDate || ''}
                onChange={(e) => onFieldChange('preferredDate', e.target.value)}
                placeholder="DD-MM-YYYY"
                className="w-full border border-slate-300 rounded px-3 py-2 text-xs"
              />
            </div>

            {/* Symptoms */}
            <div
              className={`p-3 rounded transition-all duration-300 ${
                highlightedField === 'symptoms'
                  ? 'bg-teal-50/90 border-2 border-teal-500 ring-4 ring-teal-500/20 scale-[1.01]'
                  : 'hover:bg-slate-50 border border-transparent'
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <label className="block font-bold text-xs text-slate-700">
                  {getLabel('symptoms', 'Primary Clinical Manifestations & Symptom Brief', 'What problem are you having?')}
                </label>
                <button type="button" onClick={() => onExplainField('symptoms')} className="text-slate-400 hover:text-emerald-700">
                  <HelpCircle className="w-4 h-4" />
                </button>
              </div>
              <textarea
                value={formValues.symptoms || ''}
                onChange={(e) => onFieldChange('symptoms', e.target.value)}
                placeholder="Describe main health complaints or pain"
                rows={2}
                className="w-full border border-slate-300 rounded px-3 py-2 text-xs"
              />
            </div>
          </form>
        </main>
      </div>
    </div>
  );
};
