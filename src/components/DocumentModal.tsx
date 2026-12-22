import React, { useState, useEffect } from 'react';
import { X, Save, FileText } from 'lucide-react';
import {
  DocumentFlowType,
  DocumentRecord,
  DocumentSource,
  DocumentStatus,
  Language,
} from '../types';
import {
  DOCUMENT_CATEGORIES,
  DEFAULT_SOURCES,
<<<<<<< HEAD
  TRACKING_STAGES,
=======
  DEPARTMENT_TRACKING_STAGES,
  MINISTRY_TRACKING_STAGES,
>>>>>>> 1b68f2b (Update document tracking schema and deploy config)
  t,
  getStatusLabel,
} from '../i18n';

export interface DocumentFormPayload {
  registryNumber: string;
  letterNumber: string;
  flowType: DocumentFlowType;
  category: string;
  title: string;
  source: string;
  status: DocumentStatus;
  docDate: string;
  dueDate: string;
  completedDate: string;
  assignedTo: string;
  notes: string;
  trackingStep: number;
}

interface DocumentFormProps {
  lang: Language;
  initialDoc?: DocumentRecord | null;
  suggestedRegistryNumber: string;
  customSources: DocumentSource[];
  defaultFlowType?: DocumentFlowType;
  defaultDocDate?: string;
  onSave: (payload: DocumentFormPayload, existingId?: string) => Promise<void>;
  onCancel?: () => void;
  isModal?: boolean;
}

export const DocumentForm: React.FC<DocumentFormProps> = ({
  lang,
  initialDoc,
  suggestedRegistryNumber,
  customSources,
  defaultFlowType = 'incoming',
  defaultDocDate,
  onSave,
  onCancel,
  isModal = false,
}) => {
  const todayIso = defaultDocDate || new Date().toISOString().slice(0, 10);

  const [registryNumber, setRegistryNumber] = useState(
    initialDoc?.registryNumber ?? suggestedRegistryNumber
  );
  const [letterNumber, setLetterNumber] = useState(initialDoc?.letterNumber ?? '');
  const [flowType, setFlowType] = useState<DocumentFlowType>(
    initialDoc?.flowType ?? defaultFlowType
  );
  const [category, setCategory] = useState(
    initialDoc?.category ?? DOCUMENT_CATEGORIES[0].value
  );
  const [title, setTitle] = useState(initialDoc?.title ?? '');
  const [source, setSource] = useState(
    initialDoc?.source ??
      (lang === 'km' ? DEFAULT_SOURCES[1].km : DEFAULT_SOURCES[1].en)
  );
  const [status, setStatus] = useState<DocumentStatus>(
    initialDoc?.status ?? 'received'
  );
  const [docDate, setDocDate] = useState(initialDoc?.docDate ?? todayIso);
  const [dueDate, setDueDate] = useState(initialDoc?.dueDate ?? '');
  const [completedDate, setCompletedDate] = useState(
    initialDoc?.completedDate ?? ''
  );
  const [assignedTo, setAssignedTo] = useState(initialDoc?.assignedTo ?? '');
  const [notes, setNotes] = useState(initialDoc?.notes ?? '');
  const [trackingStep, setTrackingStep] = useState<number>(
    initialDoc?.trackingStep ?? 1
  );
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (initialDoc) {
      setRegistryNumber(initialDoc.registryNumber);
      setLetterNumber(initialDoc.letterNumber);
      setFlowType(initialDoc.flowType);
      setCategory(initialDoc.category);
      setTitle(initialDoc.title);
      setSource(initialDoc.source);
      setStatus(initialDoc.status);
      setDocDate(initialDoc.docDate);
      setDueDate(initialDoc.dueDate ?? '');
      setCompletedDate(initialDoc.completedDate ?? '');
      setAssignedTo(initialDoc.assignedTo ?? '');
      setNotes(initialDoc.notes ?? '');
      setTrackingStep(initialDoc.trackingStep ?? 1);
    } else {
      setRegistryNumber(suggestedRegistryNumber);
    }
  }, [initialDoc, suggestedRegistryNumber]);

  const handleStatusChange = (nextStatus: DocumentStatus) => {
    setStatus(nextStatus);
    if (nextStatus === 'received') setTrackingStep(1);
    if (nextStatus === 'processing') setTrackingStep(Math.max(2, trackingStep));
<<<<<<< HEAD
    if (nextStatus === 'reviewing') setTrackingStep(3);
    if (nextStatus === 'completed' || nextStatus === 'archived') {
      setTrackingStep(5);
=======
    if (nextStatus === 'reviewing') setTrackingStep(Math.max(3, trackingStep));
    if (nextStatus === 'completed' || nextStatus === 'archived') {
      setTrackingStep(trackingStep >= 6 ? 10 : Math.max(5, trackingStep));
>>>>>>> 1b68f2b (Update document tracking schema and deploy config)
      if (!completedDate) {
        setCompletedDate(todayIso);
      }
    }
  };

  const allSourceSuggestions = [
    ...DEFAULT_SOURCES.map((s) => (lang === 'km' ? s.km : s.en)),
    ...customSources.map((s) => (lang === 'km' ? s.nameKm : s.nameEn)),
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!registryNumber.trim() || !letterNumber.trim() || !title.trim() || !source.trim()) {
      setErrorMsg(
        lang === 'km'
          ? 'សូមបំពេញព័ត៌មានចាំបាច់ទាំងអស់ (លេខបញ្ជី លេខលិខិត កម្មវត្ថុ និងប្រភព)។'
          : 'Please fill in all required fields (Registry No., Letter No., Subject, and Source).'
      );
      return;
    }

    setSaving(true);
    try {
      await onSave(
        {
          registryNumber: registryNumber.trim().slice(0, 64),
          letterNumber: letterNumber.trim().slice(0, 64),
          flowType,
          category: category.trim().slice(0, 80),
          title: title.trim().slice(0, 300),
          source: source.trim().slice(0, 160),
          status,
          docDate,
          dueDate: dueDate || '',
          completedDate: completedDate || '',
          assignedTo: assignedTo.trim().slice(0, 120),
          notes: notes.trim().slice(0, 1500),
<<<<<<< HEAD
          trackingStep: Math.min(5, Math.max(1, Number(trackingStep) || 1)),
=======
          trackingStep: Math.min(10, Math.max(1, Number(trackingStep) || 1)),
>>>>>>> 1b68f2b (Update document tracking schema and deploy config)
        },
        initialDoc?.id
      );
      if (!initialDoc && !isModal) {
        // Reset inline registration form for fast batch entry
        setLetterNumber('');
        setTitle('');
        setNotes('');
        setStatus('received');
        setTrackingStep(1);
        setCompletedDate('');
      }
    } catch (err: unknown) {
      setErrorMsg((err as Error)?.message || 'Failed to save document.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {errorMsg && (
        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs sm:text-sm text-red-700">
          {errorMsg}
        </div>
      )}

      {/* Flow Type & Status Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-stone-700 mb-1.5">
            {t(lang, 'flowType')} *
          </label>
          <div className="grid grid-cols-2 gap-1.5 p-1 bg-stone-100 rounded-xl">
            <button
              type="button"
              onClick={() => setFlowType('incoming')}
              className={`py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                flowType === 'incoming'
                  ? 'bg-white text-[#9A3412] shadow-xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              {t(lang, 'incoming')}
            </button>
            <button
              type="button"
              onClick={() => setFlowType('outgoing')}
              className={`py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                flowType === 'outgoing'
                  ? 'bg-white text-[#9A3412] shadow-xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              {t(lang, 'outgoing')}
            </button>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-stone-700 mb-1.5">
            {t(lang, 'status')} *
          </label>
          <select
            value={status}
            onChange={(e) => handleStatusChange(e.target.value as DocumentStatus)}
            className="w-full px-3.5 py-2.5 text-sm bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:border-[#EA580C] focus:bg-white"
          >
            {(['received', 'processing', 'reviewing', 'completed', 'archived'] as DocumentStatus[]).map(
              (st) => (
                <option key={st} value={st}>
                  {getStatusLabel(lang, st)}
                </option>
              )
            )}
          </select>
        </div>
      </div>

      {/* Registry Number, Letter Number, Category */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="block text-xs font-semibold text-stone-700 mb-1.5">
            {t(lang, 'registryNumber')} *
          </label>
          <input
            type="text"
            required
            maxLength={64}
            value={registryNumber}
            onChange={(e) => setRegistryNumber(e.target.value)}
            placeholder="MCS-2026-0001"
            className="w-full px-3.5 py-2.5 text-sm font-mono-tabular bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:border-[#EA580C] focus:bg-white"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-stone-700 mb-1.5">
            {t(lang, 'letterNumber')} *
          </label>
          <input
            type="text"
            required
            maxLength={64}
            value={letterNumber}
            onChange={(e) => setLetterNumber(e.target.value)}
            placeholder={lang === 'km' ? '០៤៥/២៦ ម.ស.' : '045/26 MCS'}
            className="w-full px-3.5 py-2.5 text-sm font-mono-tabular bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:border-[#EA580C] focus:bg-white"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-stone-700 mb-1.5">
            {t(lang, 'category')} *
          </label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:border-[#EA580C] focus:bg-white"
          >
            {DOCUMENT_CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>
                {lang === 'km' ? c.km : c.en}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Title / Subject */}
      <div>
        <label className="block text-xs font-semibold text-stone-700 mb-1.5">
          {t(lang, 'docTitle')} *
        </label>
        <input
          type="text"
          required
          maxLength={300}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder={
            lang === 'km'
              ? 'សំណើសុំគោលការណ៍អនុម័តផែនការបណ្តុះបណ្តាលមន្ត្រី...'
              : 'Request for approval of annual civil service training plan...'
          }
          className="w-full px-3.5 py-2.5 text-sm bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:border-[#EA580C] focus:bg-white"
        />
      </div>

      {/* Document Source & Assigned Officer */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-stone-700 mb-1.5">
            {t(lang, 'source')} *
          </label>
          <input
            type="text"
            required
            maxLength={160}
            list="mcs-source-options"
            value={source}
            onChange={(e) => setSource(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:border-[#EA580C] focus:bg-white"
          />
          <datalist id="mcs-source-options">
            {allSourceSuggestions.map((s) => (
              <option key={s} value={s} />
            ))}
          </datalist>
        </div>

        <div>
          <label className="block text-xs font-semibold text-stone-700 mb-1.5">
            {t(lang, 'assignedTo')}
          </label>
          <input
            type="text"
            maxLength={120}
            value={assignedTo}
            onChange={(e) => setAssignedTo(e.target.value)}
            placeholder={lang === 'km' ? 'ឈ្មោះមន្ត្រីទទួលបន្ទុក' : 'Assigned officer name'}
            className="w-full px-3.5 py-2.5 text-sm bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:border-[#EA580C] focus:bg-white"
          />
        </div>
      </div>

      {/* Dates & Tracking Stage */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="block text-xs font-semibold text-stone-700 mb-1.5">
            {t(lang, 'docDate')} *
          </label>
          <input
            type="date"
            required
            value={docDate}
            onChange={(e) => setDocDate(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm font-mono-tabular bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:border-[#EA580C] focus:bg-white"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-stone-700 mb-1.5">
            {t(lang, 'dueDate')}
          </label>
          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm font-mono-tabular bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:border-[#EA580C] focus:bg-white"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-stone-700 mb-1.5">
            {t(lang, 'trackingStep')}
          </label>
          <select
            value={trackingStep}
            onChange={(e) => setTrackingStep(Number(e.target.value))}
            className="w-full px-3.5 py-2.5 text-sm bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:border-[#EA580C] focus:bg-white"
          >
<<<<<<< HEAD
            {TRACKING_STAGES.map((st) => (
              <option key={st.step} value={st.step}>
                {st.step}. {lang === 'km' ? st.km : st.en}
              </option>
            ))}
=======
            <optgroup
              label={
                lang === 'km'
                  ? 'ក្នុងនាយកដ្ឋាន (១–៥)'
                  : 'Internal Department (1–5)'
              }
            >
              {DEPARTMENT_TRACKING_STAGES.map((st) => (
                <option key={st.code} value={st.step}>
                  {st.step}. {lang === 'km' ? st.km : st.en}
                </option>
              ))}
            </optgroup>
            <optgroup
              label={
                lang === 'km'
                  ? 'ឆ្លងថ្នាក់ដឹកនាំក្រសួង រហូតដល់រដ្ឋមន្ត្រី (៦–១០)'
                  : 'Ministry Leadership to Minister (6–10)'
              }
            >
              {MINISTRY_TRACKING_STAGES.map((st) => (
                <option key={st.code} value={st.step}>
                  {st.step}. {lang === 'km' ? st.km : st.en}
                </option>
              ))}
            </optgroup>
>>>>>>> 1b68f2b (Update document tracking schema and deploy config)
          </select>
        </div>
      </div>

      {status === 'completed' || status === 'archived' ? (
        <div>
          <label className="block text-xs font-semibold text-stone-700 mb-1.5">
            {t(lang, 'completedDate')}
          </label>
          <input
            type="date"
            value={completedDate}
            onChange={(e) => setCompletedDate(e.target.value)}
            className="w-full sm:w-1/3 px-3.5 py-2.5 text-sm font-mono-tabular bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:border-[#EA580C] focus:bg-white"
          />
        </div>
      ) : null}

      {/* Notes */}
      <div>
        <label className="block text-xs font-semibold text-stone-700 mb-1.5">
          {t(lang, 'notes')}
        </label>
        <textarea
          rows={3}
          maxLength={1500}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder={
            lang === 'km'
              ? 'ចំណារឯកភាព លេខទូឯកសារ ឬព័ត៌មានបន្ថែម...'
              : 'Executive remarks, physical cabinet/folder location, or follow-up notes...'
          }
          className="w-full px-3.5 py-2.5 text-sm bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:border-[#EA580C] focus:bg-white"
        />
      </div>

      <div className="flex items-center justify-end gap-3 pt-3 border-t border-stone-200">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2.5 rounded-xl border border-stone-200 bg-white hover:bg-stone-50 text-stone-700 text-sm font-medium transition-colors cursor-pointer"
          >
            {t(lang, 'cancel')}
          </button>
        )}
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer"
        >
          <Save className="w-4 h-4" />
          <span>
            {saving
              ? lang === 'km'
                ? 'កំពុងរក្សាទុក...'
                : 'Saving...'
              : initialDoc
              ? t(lang, 'updateDoc')
              : t(lang, 'save')}
          </span>
        </button>
      </div>
    </form>
  );
};

interface DocumentModalProps {
  open: boolean;
  lang: Language;
  initialDoc?: DocumentRecord | null;
  suggestedRegistryNumber: string;
  customSources: DocumentSource[];
  defaultFlowType?: DocumentFlowType;
  defaultDocDate?: string;
  onClose: () => void;
  onSave: (payload: DocumentFormPayload, existingId?: string) => Promise<void>;
}

export const DocumentModal: React.FC<DocumentModalProps> = ({
  open,
  lang,
  initialDoc,
  suggestedRegistryNumber,
  customSources,
  defaultFlowType,
  defaultDocDate,
  onClose,
  onSave,
}) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-stone-900/45 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white border border-stone-200 rounded-2xl w-full max-w-2xl p-6 sm:p-7 my-8">
        <div className="flex items-center justify-between gap-4 pb-4 mb-5 border-b border-stone-200">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-orange-50 text-[#EA580C] flex items-center justify-center">
              <FileText className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-stone-900">
                {initialDoc ? t(lang, 'updateDoc') : t(lang, 'addNewDoc')}
              </h2>
              <p className="text-xs text-stone-500">
                {lang === 'km'
                  ? 'ទម្រង់ចុះបញ្ជីឯកសារចេញចូលនាយកដ្ឋាន'
                  : 'Department Incoming & Outgoing Document Registry'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-2 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <DocumentForm
          lang={lang}
          initialDoc={initialDoc}
          suggestedRegistryNumber={suggestedRegistryNumber}
          customSources={customSources}
          defaultFlowType={defaultFlowType}
          defaultDocDate={defaultDocDate}
          onSave={async (payload, existingId) => {
            await onSave(payload, existingId);
            onClose();
          }}
          onCancel={onClose}
          isModal
        />
      </div>
    </div>
  );
};
