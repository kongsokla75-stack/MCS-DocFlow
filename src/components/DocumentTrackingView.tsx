<<<<<<< HEAD
import React, { useMemo, useState } from 'react';
import { Search, CheckCircle2, ArrowRight } from 'lucide-react';
import { DocumentRecord, DocumentStatus, Language, UserRole } from '../types';
import { TRACKING_STAGES, getStatusLabel, t } from '../i18n';
=======
import React, { useEffect, useMemo, useState } from 'react';
import {
  Search,
  CheckCircle2,
  ArrowRight,
  Building2,
  Landmark,
  History,
  UserCheck,
  MessageSquareText,
} from 'lucide-react';
import { collection, limit, onSnapshot, query } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  DocumentRecord,
  DocumentStatus,
  Language,
  RoutingDecision,
  RoutingStepLog,
  UserRole,
} from '../types';
import {
  DEPARTMENT_TRACKING_STAGES,
  MINISTRY_TRACKING_STAGES,
  ROUTING_DECISIONS,
  getRoutingDecisionLabel,
  getStatusLabel,
  getTrackingScopeLabel,
  getTrackingStage,
  t,
} from '../i18n';
>>>>>>> 1b68f2b (Update document tracking schema and deploy config)

interface DocumentTrackingViewProps {
  lang: Language;
  documents: DocumentRecord[];
  userRole: UserRole;
  currentUid: string;
  onAdvanceStage: (
    doc: DocumentRecord,
    nextStep: number,
<<<<<<< HEAD
    nextStatus: DocumentStatus
=======
    nextStatus: DocumentStatus,
    routingMeta?: {
      leaderName?: string;
      decision?: RoutingDecision;
      actionDate?: string;
      remarks?: string;
    }
>>>>>>> 1b68f2b (Update document tracking schema and deploy config)
  ) => Promise<void>;
}

export const DocumentTrackingView: React.FC<DocumentTrackingViewProps> = ({
  lang,
  documents,
  userRole,
  currentUid,
  onAdvanceStage,
}) => {
<<<<<<< HEAD
  const [query, setQuery] = useState('');
=======
  const [queryText, setQueryText] = useState('');
>>>>>>> 1b68f2b (Update document tracking schema and deploy config)
  const [selectedId, setSelectedId] = useState<string | null>(
    documents[0]?.id ?? null
  );
  const [updating, setUpdating] = useState(false);

<<<<<<< HEAD
  const matched = useMemo(() => {
    const q = query.trim().toLowerCase();
=======
  const todayIso = new Date().toISOString().slice(0, 10);
  const [leaderName, setLeaderName] = useState('');
  const [decision, setDecision] = useState<RoutingDecision>('forwarded');
  const [actionDate, setActionDate] = useState(todayIso);
  const [remarks, setRemarks] = useState('');

  const [stepLogs, setStepLogs] = useState<RoutingStepLog[]>([]);
  const [loadingLogs, setLoadingLogs] = useState(false);

  const matched = useMemo(() => {
    const q = queryText.trim().toLowerCase();
>>>>>>> 1b68f2b (Update document tracking schema and deploy config)
    if (!q) return documents;
    return documents.filter(
      (d) =>
        d.registryNumber.toLowerCase().includes(q) ||
        d.letterNumber.toLowerCase().includes(q) ||
        d.title.toLowerCase().includes(q) ||
<<<<<<< HEAD
        d.source.toLowerCase().includes(q)
    );
  }, [documents, query]);
=======
        d.source.toLowerCase().includes(q) ||
        (d.currentHolderName ?? '').toLowerCase().includes(q)
    );
  }, [documents, queryText]);
>>>>>>> 1b68f2b (Update document tracking schema and deploy config)

  const activeDoc =
    matched.find((d) => d.id === selectedId) ?? matched[0] ?? null;

<<<<<<< HEAD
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
=======
  useEffect(() => {
    if (!activeDoc) {
      setStepLogs([]);
      return;
    }
    setLoadingLogs(true);
    const q = query(
      collection(db, 'documents', activeDoc.id, 'routingSteps'),
      limit(50)
    );
    const unsubscribe = onSnapshot(
      q,
      (snap) => {
        const items = snap.docs.map((docSnap) => ({
          id: docSnap.id,
          ...(docSnap.data() as Omit<RoutingStepLog, 'id'>),
        }));
        items.sort((a, b) => {
          const timeA =
            (a.createdAt as { toMillis?: () => number } | undefined)?.toMillis?.() ?? 0;
          const timeB =
            (b.createdAt as { toMillis?: () => number } | undefined)?.toMillis?.() ?? 0;
          if (timeB !== timeA) return timeB - timeA;
          return b.stepNumber - a.stepNumber;
        });
        setStepLogs(items);
        setLoadingLogs(false);
      },
      (err) => {
        setLoadingLogs(false);
        handleFirestoreError(
          err,
          OperationType.LIST,
          `documents/${activeDoc.id}/routingSteps`
        );
      }
    );
    return () => unsubscribe();
  }, [activeDoc?.id]);

  const canModify = (docItem: DocumentRecord) => {
    if (userRole === 'super_admin' || userRole === 'admin') return true;
    if (docItem.status === 'archived') return false;
    if (userRole === 'manager') return true;
    return docItem.ownerId === currentUid;
  };

  const stepToStatus = (
    step: number,
    selectedDecision: RoutingDecision
  ): DocumentStatus => {
    if (selectedDecision === 'returned') return 'processing';
    if (step <= 1) return 'received';
    if (step === 2) return 'processing';
    if (step >= 3 && step <= 9) return 'reviewing';
>>>>>>> 1b68f2b (Update document tracking schema and deploy config)
    return 'completed';
  };

  const handleStageSelect = async (step: number) => {
    if (!activeDoc || !canModify(activeDoc)) return;
    setUpdating(true);
    try {
<<<<<<< HEAD
      await onAdvanceStage(activeDoc, step, stepToStatus(step));
=======
      const effectiveDecision: RoutingDecision =
        step === 10 && decision === 'forwarded' ? 'signed' : decision;
      await onAdvanceStage(
        activeDoc,
        step,
        stepToStatus(step, effectiveDecision),
        {
          leaderName,
          decision: effectiveDecision,
          actionDate,
          remarks,
        }
      );
      setRemarks('');
>>>>>>> 1b68f2b (Update document tracking schema and deploy config)
    } finally {
      setUpdating(false);
    }
  };

<<<<<<< HEAD
=======
  const renderStageList = (
    stages: typeof DEPARTMENT_TRACKING_STAGES,
    currentDoc: DocumentRecord
  ) => (
    <div className="space-y-2.5">
      {stages.map((stage) => {
        const currentStep = currentDoc.trackingStep || 1;
        const isCompleted = stage.step <= currentStep;
        const isCurrent = stage.step === currentStep;
        return (
          <div
            key={stage.code}
            className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl border transition-colors ${
              isCurrent
                ? 'border-[#EA580C] bg-orange-50/70'
                : isCompleted
                ? 'border-stone-200 bg-stone-50/70'
                : 'border-stone-200 bg-white'
            }`}
          >
            <div className="flex items-start sm:items-center gap-3">
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold font-mono-tabular shrink-0 mt-0.5 sm:mt-0 ${
                  isCompleted
                    ? 'bg-[#EA580C] text-white'
                    : 'bg-stone-100 text-stone-500'
                }`}
              >
                {isCompleted && !isCurrent ? (
                  <CheckCircle2 className="w-4 h-4" />
                ) : (
                  stage.step
                )}
              </div>
              <div className="min-w-0">
                <div className="text-sm font-semibold text-stone-900">
                  {lang === 'km' ? stage.km : stage.en}
                </div>
                <div className="text-xs text-stone-500 flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-0.5">
                  <span className="font-medium text-[#9A3412]">
                    {lang === 'km' ? stage.roleKm : stage.roleEn}
                  </span>
                  <span className="text-stone-300">·</span>
                  <span>
                    {isCurrent
                      ? lang === 'km'
                        ? 'ដំណាក់កាលបច្ចុប្បន្ន'
                        : 'Current stage'
                      : isCompleted
                      ? lang === 'km'
                        ? 'បានឆ្លងកាត់'
                        : 'Passed'
                      : lang === 'km'
                      ? 'រង់ចាំបន្ត'
                      : 'Pending'}
                  </span>
                </div>
              </div>
            </div>

            {canModify(currentDoc) && stage.step !== currentStep && (
              <button
                type="button"
                disabled={updating}
                onClick={() => void handleStageSelect(stage.step)}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg border border-stone-200 bg-white hover:border-[#EA580C] hover:text-[#C2410C] disabled:opacity-50 text-xs font-semibold text-stone-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>
                  {lang === 'km' ? 'បញ្ជូនមកជំហាននេះ' : 'Move Here'}
                </span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        );
      })}
    </div>
  );

>>>>>>> 1b68f2b (Update document tracking schema and deploy config)
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-stone-900">
          {t(lang, 'secTracking')}
        </h1>
        <p className="text-sm text-stone-500 mt-0.5">
          {lang === 'km'
<<<<<<< HEAD
            ? 'ស្វែងរក និងធ្វើបច្ចុប្បន្នភាពដំណាក់កាលចរន្តឯកសារ ៥ ជំហាន'
            : 'Inspect and update the 5-stage lifecycle of any registered document'}
=======
            ? 'តាមដានលំហូរឯកសារ ១០ ជំហាន៖ ក្នុងនាយកដ្ឋាន (១–៥) និងឆ្លងថ្នាក់ដឹកនាំក្រសួង រហូតដល់ឯកឧត្តមរដ្ឋមន្ត្រី (៦–១០)'
            : 'Track the 10-step hierarchy: internal department (1–5) and ministry leadership escalation up to the Minister (6–10).'}
>>>>>>> 1b68f2b (Update document tracking schema and deploy config)
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left List */}
<<<<<<< HEAD
        <div className="lg:col-span-5 bg-white border border-stone-200 rounded-2xl p-4 space-y-3">
=======
        <div className="lg:col-span-4 bg-white border border-stone-200 rounded-2xl p-4 space-y-3">
>>>>>>> 1b68f2b (Update document tracking schema and deploy config)
          <div className="relative">
            <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
<<<<<<< HEAD
              value={query}
              onChange={(e) => setQuery(e.target.value)}
=======
              value={queryText}
              onChange={(e) => setQueryText(e.target.value)}
>>>>>>> 1b68f2b (Update document tracking schema and deploy config)
              placeholder={t(lang, 'searchPlaceholder')}
              className="w-full pl-10 pr-3.5 py-2 text-sm bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:border-[#EA580C]"
            />
          </div>

<<<<<<< HEAD
          <div className="max-h-[480px] overflow-y-auto divide-y divide-stone-100">
=======
          <div className="max-h-[640px] overflow-y-auto divide-y divide-stone-100">
>>>>>>> 1b68f2b (Update document tracking schema and deploy config)
            {matched.length === 0 ? (
              <div className="py-10 text-center text-sm text-stone-500">
                {t(lang, 'noData')}
              </div>
            ) : (
<<<<<<< HEAD
              matched.map((doc) => {
                const isSelected = activeDoc?.id === doc.id;
                return (
                  <button
                    key={doc.id}
                    type="button"
                    onClick={() => setSelectedId(doc.id)}
=======
              matched.map((docItem) => {
                const isSelected = activeDoc?.id === docItem.id;
                const stage = getTrackingStage(docItem.trackingStep || 1);
                return (
                  <button
                    key={docItem.id}
                    type="button"
                    onClick={() => setSelectedId(docItem.id)}
>>>>>>> 1b68f2b (Update document tracking schema and deploy config)
                    className={`w-full text-left p-3.5 rounded-xl transition-colors cursor-pointer ${
                      isSelected ? 'bg-orange-50' : 'hover:bg-stone-50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-mono-tabular font-semibold text-[#9A3412]">
<<<<<<< HEAD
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
=======
                        {docItem.registryNumber}
                      </span>
                      <span className="font-mono-tabular font-semibold text-stone-600">
                        {docItem.trackingStep}/10
                      </span>
                    </div>
                    <div className="text-sm font-medium text-stone-900 truncate mt-1">
                      {docItem.title}
                    </div>
                    <div className="text-xs text-stone-500 truncate mt-0.5">
                      {lang === 'km' ? stage.roleKm : stage.roleEn} ·{' '}
                      {getTrackingScopeLabel(lang, docItem.trackingScope ?? stage.phase)}
>>>>>>> 1b68f2b (Update document tracking schema and deploy config)
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

<<<<<<< HEAD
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
=======
        {/* Right Detail Stepper & Trail */}
        <div className="lg:col-span-8 space-y-6">
          <div className="bg-white border border-stone-200 rounded-2xl p-6">
            {!activeDoc ? (
              <div className="py-16 text-center text-sm text-stone-500">
                {lang === 'km'
                  ? 'សូមជ្រើសរើសឯកសារដើម្បីតាមដានដំណាក់កាល'
                  : 'Select a document on the left to inspect its workflow stages.'}
              </div>
            ) : (
              <div className="space-y-6">
                {/* Active Document Summary */}
                <div className="pb-4 border-b border-stone-200 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-mono-tabular text-[#C2410C] font-semibold">
                      {activeDoc.registryNumber} · {activeDoc.letterNumber} ·{' '}
                      {t(lang, activeDoc.flowType)}
                    </span>
                    <span className="text-xs font-semibold text-[#9A3412]">
                      {getTrackingScopeLabel(
                        lang,
                        activeDoc.trackingScope ??
                          getTrackingStage(activeDoc.trackingStep || 1).phase
                      )}{' '}
                      ({activeDoc.trackingStep}/10)
                    </span>
                  </div>
                  <h2 className="text-lg font-bold text-stone-900">
                    {activeDoc.title}
                  </h2>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-stone-500">
                    <span>
                      {t(lang, 'source')}: {activeDoc.source}
                    </span>
                    <span>
                      {t(lang, 'status')}: {getStatusLabel(lang, activeDoc.status)}
                    </span>
                    {activeDoc.forwardedOutDate && (
                      <span>
                        {lang === 'km' ? 'ចេញពីនាយកដ្ឋាន៖' : 'Forwarded out:'}{' '}
                        <span className="font-mono-tabular text-stone-700">
                          {activeDoc.forwardedOutDate}
                        </span>
                      </span>
                    )}
                    {activeDoc.ministerDecisionDate && (
                      <span>
                        {lang === 'km' ? 'ហត្ថលេខារដ្ឋមន្ត្រី៖' : 'Minister signed:'}{' '}
                        <span className="font-mono-tabular text-emerald-700 font-semibold">
                          {activeDoc.ministerDecisionDate}
                        </span>
                      </span>
                    )}
                  </div>
                  {(activeDoc.currentHolderName || activeDoc.routingRemarks) && (
                    <div className="mt-2 p-3 rounded-xl bg-orange-50/60 border border-orange-200/70 text-xs text-stone-700 space-y-1">
                      {activeDoc.currentHolderName && (
                        <div className="flex items-center gap-1.5 font-medium text-stone-800">
                          <UserCheck className="w-3.5 h-3.5 text-[#C2410C]" />
                          <span>
                            {lang === 'km' ? 'កំពុងស្ថិតនៅ៖' : 'Current holder:'}{' '}
                            {activeDoc.currentHolderName}
                          </span>
                        </div>
                      )}
                      {activeDoc.routingRemarks && (
                        <div className="flex items-start gap-1.5">
                          <MessageSquareText className="w-3.5 h-3.5 text-[#C2410C] mt-0.5 shrink-0" />
                          <span>{activeDoc.routingRemarks}</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Routing Action Inputs */}
                {canModify(activeDoc) && (
                  <div className="p-4 rounded-xl bg-stone-50 border border-stone-200 space-y-3">
                    <div className="text-xs font-semibold text-stone-700">
                      {lang === 'km'
                        ? 'ព័ត៌មានសម្រាប់កត់ត្រាពេលបញ្ជូនឯកសារ'
                        : 'Optional Endorsement Details (recorded when moving stage)'}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <input
                        type="text"
                        maxLength={120}
                        value={leaderName}
                        onChange={(e) => setLeaderName(e.target.value)}
                        placeholder={
                          lang === 'km'
                            ? 'ឈ្មោះថ្នាក់ដឹកនាំ/មន្ត្រី'
                            : 'Leader / officer name'
                        }
                        className="px-3 py-2 text-xs bg-white border border-stone-200 rounded-lg focus:outline-none focus:border-[#EA580C]"
                      />
                      <select
                        value={decision}
                        onChange={(e) =>
                          setDecision(e.target.value as RoutingDecision)
                        }
                        className="px-3 py-2 text-xs bg-white border border-stone-200 rounded-lg focus:outline-none focus:border-[#EA580C]"
                      >
                        {ROUTING_DECISIONS.map((d) => (
                          <option key={d.value} value={d.value}>
                            {lang === 'km' ? d.km : d.en}
                          </option>
                        ))}
                      </select>
                      <input
                        type="date"
                        value={actionDate}
                        onChange={(e) => setActionDate(e.target.value)}
                        className="px-3 py-2 text-xs font-mono-tabular bg-white border border-stone-200 rounded-lg focus:outline-none focus:border-[#EA580C]"
                      />
                    </div>
                    <input
                      type="text"
                      maxLength={500}
                      value={remarks}
                      onChange={(e) => setRemarks(e.target.value)}
                      placeholder={
                        lang === 'km'
                          ? 'ចំណារ ឬមតិយោបល់ថ្នាក់ដឹកនាំ...'
                          : 'Endorsement note or instruction...'
                      }
                      className="w-full px-3 py-2 text-xs bg-white border border-stone-200 rounded-lg focus:outline-none focus:border-[#EA580C]"
                    />
                  </div>
                )}

                {/* Phase 1: Internal Department (1-5) */}
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-sm font-bold text-stone-900">
                    <Building2 className="w-4 h-4 text-[#EA580C]" />
                    <span>
                      {lang === 'km'
                        ? 'ដំណាក់កាលទី១៖ ក្នុងនាយកដ្ឋាន (ជំហាន ១–៥)'
                        : 'Phase 1: Internal Department (Steps 1–5)'}
                    </span>
                  </div>
                  {renderStageList(DEPARTMENT_TRACKING_STAGES, activeDoc)}
                </div>

                {/* Phase 2: Ministry Leadership up to Minister (6-10) */}
                <div className="space-y-3 pt-4 border-t border-stone-200">
                  <div className="flex items-center gap-2 text-sm font-bold text-stone-900">
                    <Landmark className="w-4 h-4 text-[#9A3412]" />
                    <span>
                      {lang === 'km'
                        ? 'ដំណាក់កាលទី២៖ ចេញពីនាយកដ្ឋាន ឆ្លងថ្នាក់ដឹកនាំក្រសួង រហូតដល់រដ្ឋមន្ត្រី (ជំហាន ៦–១០)'
                        : 'Phase 2: Ministry Leadership to Minister (Steps 6–10)'}
                    </span>
                  </div>
                  {renderStageList(MINISTRY_TRACKING_STAGES, activeDoc)}
                </div>
              </div>
            )}
          </div>

          {/* Immutable Routing History Trail */}
          {activeDoc && (
            <div className="bg-white border border-stone-200 rounded-2xl p-6 space-y-4">
              <div className="flex items-center gap-2">
                <History className="w-4 h-4 text-[#EA580C]" />
                <h3 className="text-sm font-bold text-stone-900">
                  {lang === 'km'
                    ? 'ប្រវត្តិបញ្ជូន និងចំណារថ្នាក់ដឹកនាំ (Routing Trail)'
                    : 'Immutable Routing & Endorsement Trail'}
                </h3>
              </div>

              {loadingLogs ? (
                <div className="text-xs text-stone-500 py-4">
                  {lang === 'km' ? 'កំពុងទាញយកប្រវត្តិ...' : 'Loading trail...'}
                </div>
              ) : stepLogs.length === 0 ? (
                <div className="text-xs text-stone-500 py-4">
                  {lang === 'km'
                    ? 'មិនទាន់មានកំណត់ត្រាផ្លាស់ប្តូរជំហាននៅឡើយទេ។'
                    : 'No routing transitions recorded yet.'}
                </div>
              ) : (
                <div className="divide-y divide-stone-100">
                  {stepLogs.map((log) => {
                    const stage = getTrackingStage(log.stepNumber);
                    return (
                      <div key={log.id} className="py-3 flex flex-col sm:flex-row sm:items-start justify-between gap-2 text-xs">
                        <div className="space-y-0.5">
                          <div className="font-semibold text-stone-900">
                            <span className="font-mono-tabular text-[#9A3412] mr-1.5">
                              #{log.stepNumber}
                            </span>
                            {lang === 'km' ? stage.km : stage.en}
                          </div>
                          <div className="text-stone-600">
                            {lang === 'km' ? stage.roleKm : stage.roleEn}
                            {log.leaderName ? ` — ${log.leaderName}` : ''}
                            {' · '}
                            <span className="font-medium text-[#C2410C]">
                              {getRoutingDecisionLabel(lang, log.decision)}
                            </span>
                          </div>
                          {log.remarks && (
                            <div className="text-stone-500 italic">
                              “{log.remarks}”
                            </div>
                          )}
                        </div>
                        <div className="text-right shrink-0 text-stone-400">
                          <div className="font-mono-tabular text-stone-600 font-medium">
                            {log.actionDate}
                          </div>
                          <div>{log.actorName}</div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
>>>>>>> 1b68f2b (Update document tracking schema and deploy config)
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
