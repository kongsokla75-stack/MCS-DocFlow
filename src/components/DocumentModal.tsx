import React, { useEffect, useMemo, useRef, useState } from 'react';
import { X, Save, FileText, ChevronDown, Plus, Check } from 'lucide-react';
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
  DEPARTMENT_TRACKING_STAGES,
  MINISTRY_TRACKING_STAGES,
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
  sourceDocDate: string;
  dueDate: string;
  completedDate: string;
  assignedTo: string;
  notes: string;
  trackingStep: number;
}

export interface NewSourcePayload {
  nameKm: string;
  nameEn: string;
  code: string;
  category: 'ministry' | 'department' | 'provincial' | 'external';
}

interface DocumentFormProps {
  lang: Language;
  initialDoc?: DocumentRecord | null;
  suggestedRegistryNumber: string;
  customSources: DocumentSource[];
  existingSources?: string[];
  canCreateSource?: boolean;
  onAddSource?: (payload: NewSourcePayload) => Promise<void>;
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
  existingSources = [],
  canCreateSource = false,
  onAddSource,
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
  const [sourceDocDate, setSourceDocDate] = useState(
    initialDoc?.sourceDocDate ?? ''
  );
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

  // Interactive source selector + quick source creator state
  const sourceContainerRef = useRef<HTMLDivElement>(null);
  const [sourceDropdownOpen, setSourceDropdownOpen] = useState(false);
  const [showCreateSource, setShowCreateSource] = useState(false);
  const [newSourceNameKm, setNewSourceNameKm] = useState('');
  const [newSourceNameEn, setNewSourceNameEn] = useState('');
  const [newSourceCode, setNewSourceCode] = useState('');
  const [newSourceCategory, setNewSourceCategory] = useState<
    'ministry' | 'department' | 'provincial' | 'external'
  >('ministry');
  const [creatingSource, setCreatingSource] = useState(false);
  const [sourceNotice, setSourceNotice] = useState<string | null>(null);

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
      setSourceDocDate(initialDoc.sourceDocDate ?? '');
      setDueDate(initialDoc.dueDate ?? '');
      setCompletedDate(initialDoc.completedDate ?? '');
      setAssignedTo(initialDoc.assignedTo ?? '');
      setNotes(initialDoc.notes ?? '');
      setTrackingStep(initialDoc.trackingStep ?? 1);
    } else {
      setRegistryNumber(suggestedRegistryNumber);
    }
  }, [initialDoc, suggestedRegistryNumber]);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        sourceContainerRef.current &&
        !sourceContainerRef.current.contains(event.target as Node)
      ) {
        setSourceDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const configuredSources = useMemo(() => {
    const list: { label: string; sub?: string; code?: string }[] = [];
    const seen = new Set<string>();
    customSources.forEach((s) => {
      const label = (lang === 'km' ? s.nameKm : s.nameEn).trim();
      const key = label.toLowerCase();
      if (label && !seen.has(key)) {
        seen.add(key);
        list.push({
          label,
          sub: lang === 'km' ? s.nameEn : s.nameKm,
          code: s.code,
        });
      }
    });
    DEFAULT_SOURCES.forEach((s) => {
      const label = (lang === 'km' ? s.km : s.en).trim();
      const key = label.toLowerCase();
      if (label && !seen.has(key)) {
        seen.add(key);
        list.push({
          label,
          sub: lang === 'km' ? s.en : s.km,
          code: s.code,
        });
      }
    });
    return list;
  }, [customSources, lang]);

  const previousDocSources = useMemo(() => {
    const configuredSet = new Set(
      configuredSources.map((s) => s.label.toLowerCase())
    );
    const seen = new Set<string>();
    return existingSources.filter((src) => {
      const trimmed = src.trim();
      const key = trimmed.toLowerCase();
      if (!trimmed || configuredSet.has(key) || seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }, [existingSources, configuredSources]);

  const filteredConfiguredSources = useMemo(() => {
    const q = source.trim().toLowerCase();
    if (!q) return configuredSources;
    return configuredSources.filter(
      (s) =>
        s.label.toLowerCase().includes(q) ||
        (s.sub ?? '').toLowerCase().includes(q) ||
        (s.code ?? '').toLowerCase().includes(q)
    );
  }, [configuredSources, source]);

  const filteredPreviousSources = useMemo(() => {
    const q = source.trim().toLowerCase();
    if (!q) return previousDocSources;
    return previousDocSources.filter((s) => s.toLowerCase().includes(q));
  }, [previousDocSources, source]);

  const isExactConfiguredMatch = useMemo(() => {
    const q = source.trim().toLowerCase();
    if (!q) return true;
    return configuredSources.some((s) => s.label.toLowerCase() === q);
  }, [configuredSources, source]);

  const openQuickCreateSource = () => {
    const typed = source.trim();
    setNewSourceNameKm(typed);
    setNewSourceNameEn('');
    setNewSourceCode(
      typed
        .replace(/[^a-zA-Z0-9]/g, '')
        .slice(0, 8)
        .toUpperCase() || `SRC${customSources.length + 1}`
    );
    setSourceDropdownOpen(false);
    setShowCreateSource(true);
    setSourceNotice(null);
  };

  const handleQuickCreateSource = async () => {
    if (!onAddSource) return;
    const km = newSourceNameKm.trim().slice(0, 160);
    const en = (newSourceNameEn.trim() || km).slice(0, 160);
    const code = (
      newSourceCode.trim().toUpperCase() || `SRC${customSources.length + 1}`
    ).slice(0, 32);

    if (!km) {
      setErrorMsg(
        lang === 'km'
          ? 'សូមបញ្ចូលឈ្មោះប្រភពឯកសារជាមុន។'
          : 'Please enter a source name first.'
      );
      return;
    }

    setCreatingSource(true);
    setErrorMsg(null);
    try {
      await onAddSource({
        nameKm: km,
        nameEn: en,
        code,
        category: newSourceCategory,
      });
      setSource(lang === 'km' ? km : en);
      setShowCreateSource(false);
      setNewSourceNameKm('');
      setNewSourceNameEn('');
      setNewSourceCode('');
      setSourceNotice(
        lang === 'km'
          ? 'បានបង្កើត និងរក្សាទុកប្រភពឯកសារថ្មីរួចរាល់។'
          : 'New source saved and selected.'
      );
    } catch (err: unknown) {
      setErrorMsg((err as Error)?.message || 'Failed to save new source.');
    } finally {
      setCreatingSource(false);
    }
  };

  const handleStatusChange = (nextStatus: DocumentStatus) => {
    setStatus(nextStatus);
    if (nextStatus === 'received') setTrackingStep(1);
    if (nextStatus === 'processing') setTrackingStep(Math.max(2, trackingStep));
    if (nextStatus === 'reviewing') setTrackingStep(Math.max(3, trackingStep));
    if (nextStatus === 'completed' || nextStatus === 'archived') {
      setTrackingStep(trackingStep >= 6 ? 10 : Math.max(5, trackingStep));
      if (!completedDate) {
        setCompletedDate(todayIso);
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (
      !registryNumber.trim() ||
      !letterNumber.trim() ||
      !title.trim() ||
      !source.trim()
    ) {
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
          sourceDocDate: sourceDocDate || '',
          dueDate: dueDate || '',
          completedDate: completedDate || '',
          assignedTo: assignedTo.trim().slice(0, 120),
          notes: notes.trim().slice(0, 1500),
          trackingStep: Math.min(10, Math.max(1, Number(trackingStep) || 1)),
        },
        initialDoc?.id
      );
      if (!initialDoc && !isModal) {
        // Reset inline registration form for fast batch entry
        setLetterNumber('');
        setTitle('');
        setSourceDocDate('');
        setNotes('');
        setStatus('received');
        setTrackingStep(1);
        setCompletedDate('');
        setSourceNotice(null);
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
            {(
              ['received', 'processing', 'reviewing', 'completed', 'archived'] as DocumentStatus[]
            ).map((st) => (
              <option key={st} value={st}>
                {getStatusLabel(lang, st)}
              </option>
            ))}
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

      {/* Document Source (Selectable from saved + previous letters, free-text typing, or quick-create) */}
      <div ref={sourceContainerRef} className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label className="block text-xs font-semibold text-stone-700">
            {t(lang, 'source')} *
          </label>
          {canCreateSource && onAddSource && (
            <button
              type="button"
              onClick={() =>
                showCreateSource
                  ? setShowCreateSource(false)
                  : openQuickCreateSource()
              }
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#C2410C] hover:text-[#9A3412] cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>
                {showCreateSource
                  ? t(lang, 'cancel')
                  : lang === 'km'
                  ? 'បង្កើតប្រភពថ្មី'
                  : 'Create New Source'}
              </span>
            </button>
          )}
        </div>

        <div className="relative">
          <input
            type="text"
            required
            maxLength={160}
            value={source}
            onFocus={() => setSourceDropdownOpen(true)}
            onChange={(e) => {
              setSource(e.target.value);
              setSourceDropdownOpen(true);
              setSourceNotice(null);
            }}
            placeholder={
              lang === 'km'
                ? 'ជ្រើសរើស ឬសរសេរឈ្មោះប្រភពឯកសារតាមលិខិត...'
                : 'Select from list or type a custom source name...'
            }
            className="w-full pl-3.5 pr-10 py-2.5 text-sm bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:border-[#EA580C] focus:bg-white"
          />
          <button
            type="button"
            aria-label="Toggle source options"
            onClick={() => setSourceDropdownOpen((prev) => !prev)}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-stone-400 hover:text-stone-700 cursor-pointer"
          >
            <ChevronDown
              className={`w-4 h-4 transition-transform ${
                sourceDropdownOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {sourceDropdownOpen && (
            <div className="absolute z-30 left-0 right-0 mt-1.5 max-h-64 overflow-y-auto bg-white border border-stone-200 rounded-xl shadow-lg p-1.5 space-y-1">
              {filteredConfiguredSources.length > 0 && (
                <div>
                  <div className="px-2.5 py-1 text-[11px] font-semibold text-stone-400">
                    {lang === 'km'
                      ? 'ប្រភពដែលបានរក្សាទុក និងប្រភពលំនាំដើម'
                      : 'Saved & Standard Sources'}
                  </div>
                  {filteredConfiguredSources.map((opt) => (
                    <button
                      key={`cfg-${opt.label}`}
                      type="button"
                      onClick={() => {
                        setSource(opt.label);
                        setSourceDropdownOpen(false);
                        setSourceNotice(null);
                      }}
                      className={`w-full text-left px-2.5 py-2 rounded-lg text-xs transition-colors flex items-center justify-between gap-2 cursor-pointer ${
                        source.trim() === opt.label
                          ? 'bg-orange-50 text-[#9A3412] font-semibold'
                          : 'text-stone-800 hover:bg-stone-50'
                      }`}
                    >
                      <span className="truncate">{opt.label}</span>
                      {opt.code && (
                        <span className="font-mono-tabular text-[10px] text-stone-400 shrink-0">
                          {opt.code}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              )}

              {filteredPreviousSources.length > 0 && (
                <div className="pt-1 border-t border-stone-100">
                  <div className="px-2.5 py-1 text-[11px] font-semibold text-stone-400">
                    {lang === 'km'
                      ? 'ប្រភពតាមលិខិតដែលបានចុះបញ្ជីមុនៗ'
                      : 'From Previous Letters'}
                  </div>
                  {filteredPreviousSources.map((opt) => (
                    <button
                      key={`prev-${opt}`}
                      type="button"
                      onClick={() => {
                        setSource(opt);
                        setSourceDropdownOpen(false);
                        setSourceNotice(null);
                      }}
                      className={`w-full text-left px-2.5 py-2 rounded-lg text-xs transition-colors cursor-pointer truncate ${
                        source.trim() === opt
                          ? 'bg-orange-50 text-[#9A3412] font-semibold'
                          : 'text-stone-700 hover:bg-stone-50'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              )}

              {filteredConfiguredSources.length === 0 &&
                filteredPreviousSources.length === 0 && (
                  <div className="px-3 py-2 text-xs text-stone-500">
                    {lang === 'km'
                      ? 'នឹងប្រើឈ្មោះដែលអ្នកបានសរសេរដោយផ្ទាល់សម្រាប់លិខិតនេះ។'
                      : 'Will use your typed source name for this document.'}
                  </div>
                )}

              {canCreateSource &&
                onAddSource &&
                source.trim() &&
                !isExactConfiguredMatch && (
                  <div className="pt-1 border-t border-stone-100">
                    <button
                      type="button"
                      onClick={openQuickCreateSource}
                      className="w-full text-left px-2.5 py-2 rounded-lg text-xs font-semibold text-[#C2410C] hover:bg-orange-50 flex items-center gap-1.5 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">
                        {lang === 'km'
                          ? `បង្កើត និងរក្សាទុកប្រភព "${source.trim()}"`
                          : `Save "${source.trim()}" as a new source`}
                      </span>
                    </button>
                  </div>
                )}
            </div>
          )}
        </div>

        {sourceNotice && (
          <div className="inline-flex items-center gap-1.5 text-xs text-emerald-700 font-medium">
            <Check className="w-3.5 h-3.5" />
            <span>{sourceNotice}</span>
          </div>
        )}

        {/* Inline Quick Create New Source Box */}
        {showCreateSource && canCreateSource && onAddSource && (
          <div className="p-3.5 rounded-xl bg-orange-50/50 border border-orange-200/80 space-y-3">
            <div className="text-xs font-semibold text-[#9A3412]">
              {lang === 'km'
                ? 'បង្កើតប្រភពឯកសារថ្មីសម្រាប់ប្រើឡើងវិញ'
                : 'Create Reusable Document Source'}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                type="text"
                maxLength={160}
                value={newSourceNameKm}
                onChange={(e) => setNewSourceNameKm(e.target.value)}
                placeholder={
                  lang === 'km' ? 'ឈ្មោះជាភាសាខ្មែរ *' : 'Khmer Name *'
                }
                className="px-3 py-2 text-xs bg-white border border-stone-200 rounded-lg focus:outline-none focus:border-[#EA580C]"
              />
              <input
                type="text"
                maxLength={160}
                value={newSourceNameEn}
                onChange={(e) => setNewSourceNameEn(e.target.value)}
                placeholder={
                  lang === 'km'
                    ? 'ឈ្មោះជាភាសាអង់គ្លេស (ស្រេចចិត្ត)'
                    : 'English Name (optional)'
                }
                className="px-3 py-2 text-xs bg-white border border-stone-200 rounded-lg focus:outline-none focus:border-[#EA580C]"
              />
              <input
                type="text"
                maxLength={32}
                value={newSourceCode}
                onChange={(e) => setNewSourceCode(e.target.value)}
                placeholder={
                  lang === 'km' ? 'កូដកាត់ (ឧ. MCS-HR)' : 'Short Code (e.g. MCS-HR)'
                }
                className="px-3 py-2 text-xs font-mono-tabular bg-white border border-stone-200 rounded-lg focus:outline-none focus:border-[#EA580C]"
              />
              <select
                value={newSourceCategory}
                onChange={(e) =>
                  setNewSourceCategory(
                    e.target.value as
                      | 'ministry'
                      | 'department'
                      | 'provincial'
                      | 'external'
                  )
                }
                className="px-3 py-2 text-xs bg-white border border-stone-200 rounded-lg focus:outline-none focus:border-[#EA580C]"
              >
                <option value="ministry">
                  {lang === 'km' ? 'ក្រសួង / ស្ថាប័ន' : 'Ministry'}
                </option>
                <option value="department">
                  {lang === 'km' ? 'នាយកដ្ឋាន / អគ្គនាយកដ្ឋាន' : 'Department'}
                </option>
                <option value="provincial">
                  {lang === 'km' ? 'មន្ទីររាជធានី-ខេត្ត' : 'Provincial'}
                </option>
                <option value="external">
                  {lang === 'km' ? 'ដៃគូ / ខាងក្រៅ' : 'External'}
                </option>
              </select>
            </div>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowCreateSource(false)}
                className="px-3 py-1.5 rounded-lg border border-stone-200 bg-white text-xs font-medium text-stone-600 hover:bg-stone-50 cursor-pointer"
              >
                {t(lang, 'cancel')}
              </button>
              <button
                type="button"
                disabled={creatingSource}
                onClick={() => void handleQuickCreateSource()}
                className="px-3.5 py-1.5 rounded-lg bg-[#EA580C] hover:bg-[#C2410C] disabled:opacity-60 text-white text-xs font-semibold cursor-pointer"
              >
                {creatingSource
                  ? lang === 'km'
                    ? 'កំពុងបង្កើត...'
                    : 'Saving...'
                  : lang === 'km'
                  ? 'រក្សាទុកប្រភពថ្មី'
                  : 'Save Source'}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Source Letter Issue Date & Assigned Officer */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-stone-700 mb-1.5">
            {t(lang, 'sourceDocDate')}
          </label>
          <input
            type="date"
            value={sourceDocDate}
            onChange={(e) => setSourceDocDate(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm font-mono-tabular bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:border-[#EA580C] focus:bg-white"
          />
          <p className="text-[11px] text-stone-400 mt-1">
            {lang === 'km'
              ? 'ថ្ងៃខែដែលចុះនៅលើលិខិតដើម នៃប្រភពឯកសារ'
              : 'Date printed on the letter from the issuing source'}
          </p>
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
            placeholder={
              lang === 'km' ? 'ឈ្មោះមន្ត្រីទទួលបន្ទុក' : 'Assigned officer name'
            }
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
  existingSources?: string[];
  canCreateSource?: boolean;
  onAddSource?: (payload: NewSourcePayload) => Promise<void>;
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
  existingSources,
  canCreateSource,
  onAddSource,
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
          existingSources={existingSources}
          canCreateSource={canCreateSource}
          onAddSource={onAddSource}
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
