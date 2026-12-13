import React, { useMemo, useState } from 'react';
import { Search, CheckCircle2, ArrowRight } from 'lucide-react';
import { DocumentRecord, DocumentStatus, Language, UserRole } from '../types';
import { TRACKING_STAGES, getStatusLabel, t } from '../i18n';

interface DocumentTrackingViewProps {
  lang: Language;
  documents: DocumentRecord[];
  userRole: UserRole;
  currentUid: string;
  onAdvanceStage: (
    doc: DocumentRecord,
    nextStep: number,
    nextStatus: DocumentStatus
  ) => Promise<void>;
}

export const DocumentTrackingView: React.FC<DocumentTrackingViewProps> = ({
  lang,
  documents,
  userRole,
  currentUid,
  onAdvanceStage,
}) => {
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(
    documents[0]?.id ?? null
  );
  const [updating, setUpdating] = useState(false);

  const matched = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return documents;
    return documents.filter(
      (d) =>
        d.registryNumber.toLowerCase().includes(q) ||
        d.letterNumber.toLowerCase().includes(q) ||
        d.title.toLowerCase().includes(q) ||
        d.source.toLowerCase().includes(q)
    );
  }, [documents, query]);

  const activeDoc =
    matched.find((d) => d.id === selectedId) ?? matched[0] ?? null;

  const canModify = (doc: DocumentRecord) => {
    if (userRole === 'super_admin' || userRole === 'admin') return true;
    if (doc.status === 'archived') return false;
    if (userRole === 'manager') return true;
    return doc.ownerId === currentUid;
  };

  const stepToStatus = (step: number): DocumentStatus => {
    if (step <= 1) return 'received';
    if (step === 2) return 'processing';
    if (step === 3 || step === 4) return 'reviewing';
    return 'completed';
  };

  const handleStageSelect = async (step: number) => {
    if (!activeDoc || !canModify(activeDoc)) return;
    setUpdating(true);
    try {
      await onAdvanceStage(activeDoc, step, stepToStatus(step));
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-stone-900">
          {t(lang, 'secTracking')}
        </h1>
        <p className="text-sm text-stone-500 mt-0.5">
          {lang === 'km'
            ? 'ស្វែងរក និងធ្វើបច្ចុប្បន្នភាពដំណាក់កាលចរន្តឯកសារ ៥ ជំហាន'
            : 'Inspect and update the 5-stage lifecycle of any registered document'}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left List */}
        <div className="lg:col-span-5 bg-white border border-stone-200 rounded-2xl p-4 space-y-3">
          <div className="relative">
            <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t(lang, 'searchPlaceholder')}
              className="w-full pl-10 pr-3.5 py-2 text-sm bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:border-[#EA580C]"
            />
          </div>

          <div className="max-h-[480px] overflow-y-auto divide-y divide-stone-100">
            {matched.length === 0 ? (
              <div className="py-10 text-center text-sm text-stone-500">
                {t(lang, 'noData')}
              </div>
            ) : (
              matched.map((doc) => {
                const isSelected = activeDoc?.id === doc.id;
                return (
                  <button
                    key={doc.id}
                    type="button"
                    onClick={() => setSelectedId(doc.id)}
                    className={`w-full text-left p-3.5 rounded-xl transition-colors cursor-pointer ${
                      isSelected ? 'bg-orange-50' : 'hover:bg-stone-50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-mono-tabular font-semibold text-[#9A3412]">
                        {doc.registryNumber}
                      </span>
                      <span className="font-mono-tabular text-stone-500">
                        {doc.trackingStep}/5
                      </span>
                    </div>
                    <div className="text-sm font-medium text-stone-900 truncate mt-1">
                      {doc.title}
                    </div>
                    <div className="text-xs text-stone-500 truncate mt-0.5">
                      {doc.letterNumber} · {getStatusLabel(lang, doc.status)}
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right Detail Stepper */}
        <div className="lg:col-span-7 bg-white border border-stone-200 rounded-2xl p-6">
          {!activeDoc ? (
            <div className="py-16 text-center text-sm text-stone-500">
              {lang === 'km'
                ? 'សូមជ្រើសរើសឯកសារដើម្បីតាមដានដំណាក់កាល'
                : 'Select a document on the left to inspect its workflow stages.'}
            </div>
          ) : (
            <div className="space-y-6">
              <div className="pb-4 border-b border-stone-200">
                <div className="text-xs font-mono-tabular text-[#C2410C] font-semibold">
                  {activeDoc.registryNumber} · {activeDoc.letterNumber} ·{' '}
                  {t(lang, activeDoc.flowType)}
                </div>
                <h2 className="text-lg font-bold text-stone-900 mt-1">
                  {activeDoc.title}
                </h2>
                <p className="text-xs text-stone-500 mt-1">
                  {t(lang, 'source')}: {activeDoc.source} · {t(lang, 'docDate')}:{' '}
                  <span className="font-mono-tabular">{activeDoc.docDate}</span>
                </p>
              </div>

              <div className="space-y-3">
                {TRACKING_STAGES.map((stage) => {
                  const isCompleted = stage.step <= activeDoc.trackingStep;
                  const isCurrent = stage.step === activeDoc.trackingStep;
                  return (
                    <div
                      key={stage.step}
                      className={`flex items-center justify-between gap-4 p-4 rounded-xl border transition-colors ${
                        isCurrent
                          ? 'border-[#EA580C] bg-orange-50/60'
                          : isCompleted
                          ? 'border-stone-200 bg-stone-50/70'
                          : 'border-stone-200 bg-white'
                      }`}
                    >
                      <div className="flex items-center gap-3.5">
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold font-mono-tabular shrink-0 ${
                            isCompleted
                              ? 'bg-[#EA580C] text-white'
                              : 'bg-stone-100 text-stone-500'
                          }`}
                        >
                          {isCompleted ? (
                            <CheckCircle2 className="w-4 h-4" />
                          ) : (
                            stage.step
                          )}
                        </div>
                        <div>
                          <div className="text-sm font-semibold text-stone-900">
                            {lang === 'km' ? stage.km : stage.en}
                          </div>
                          <div className="text-xs text-stone-500">
                            {isCurrent
                              ? lang === 'km'
                                ? 'ដំណាក់កាលបច្ចុប្បន្ន'
                                : 'Current stage'
                              : isCompleted
                              ? lang === 'km'
                                ? 'បានឆ្លងកាត់'
                                : 'Completed'
                              : lang === 'km'
                              ? 'រង់ចាំបន្ត'
                              : 'Pending'}
                          </div>
                        </div>
                      </div>

                      {canModify(activeDoc) && stage.step !== activeDoc.trackingStep && (
                        <button
                          type="button"
                          disabled={updating}
                          onClick={() => void handleStageSelect(stage.step)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-stone-200 bg-white hover:border-[#EA580C] hover:text-[#C2410C] text-xs font-semibold text-stone-700 transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <span>
                            {lang === 'km' ? 'ប្តូរមកជំហាននេះ' : 'Set Stage'}
                          </span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
