import React, { useMemo, useState } from 'react';
import {
  Search,
  Plus,
  Edit3,
  Trash2,
  Eye,
  CheckCircle2,
  ArrowDownLeft,
  ArrowUpRight,
  AlertTriangle,
  X,
} from 'lucide-react';
import {
  DocumentFlowType,
  DocumentRecord,
  DocumentStatus,
  Language,
  UserRole,
} from '../types';
import {
  DOCUMENT_CATEGORIES,
<<<<<<< HEAD
  TRACKING_STAGES,
  getStatusLabel,
=======
  DEPARTMENT_TRACKING_STAGES,
  MINISTRY_TRACKING_STAGES,
  getStatusLabel,
  getTrackingScopeLabel,
  getTrackingStage,
>>>>>>> 1b68f2b (Update document tracking schema and deploy config)
  t,
} from '../i18n';

interface DocumentListViewProps {
  lang: Language;
  documents: DocumentRecord[];
  userRole: UserRole;
  currentUid: string;
  title: string;
  subtitle: string;
  fixedFlowFilter?: DocumentFlowType | 'all';
  fixedStatusFilter?: DocumentStatus | 'all';
  onAddNew: () => void;
  onEdit: (doc: DocumentRecord) => void;
  onDelete: (doc: DocumentRecord, reason: string) => Promise<void>;
  onQuickComplete: (doc: DocumentRecord) => Promise<void>;
}

export const DocumentListView: React.FC<DocumentListViewProps> = ({
  lang,
  documents,
  userRole,
  currentUid,
  title,
  subtitle,
  fixedFlowFilter = 'all',
  fixedStatusFilter = 'all',
  onAddNew,
  onEdit,
  onDelete,
  onQuickComplete,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [flowFilter, setFlowFilter] = useState<'all' | DocumentFlowType>(fixedFlowFilter);
  const [statusFilter, setStatusFilter] = useState<'all' | DocumentStatus>(fixedStatusFilter);
  const [sourceFilter, setSourceFilter] = useState<string>('all');
  const [detailDoc, setDetailDoc] = useState<DocumentRecord | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<DocumentRecord | null>(null);
  const [deleteReason, setDeleteReason] = useState('');
  const [deleting, setDeleting] = useState(false);

  const uniqueSources = useMemo(() => {
    const set = new Set<string>();
    documents.forEach((d) => {
      if (d.source) set.add(d.source);
    });
    return Array.from(set).sort();
  }, [documents]);

  const filteredDocs = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return documents.filter((doc) => {
      const effectiveFlow = fixedFlowFilter !== 'all' ? fixedFlowFilter : flowFilter;
      const effectiveStatus = fixedStatusFilter !== 'all' ? fixedStatusFilter : statusFilter;

      if (effectiveFlow !== 'all' && doc.flowType !== effectiveFlow) return false;
      if (effectiveStatus !== 'all' && doc.status !== effectiveStatus) return false;
      if (sourceFilter !== 'all' && doc.source !== sourceFilter) return false;

      if (!q) return true;
      return (
        doc.registryNumber.toLowerCase().includes(q) ||
        doc.letterNumber.toLowerCase().includes(q) ||
        doc.title.toLowerCase().includes(q) ||
        doc.source.toLowerCase().includes(q) ||
        (doc.assignedTo ?? '').toLowerCase().includes(q)
      );
    });
  }, [documents, searchTerm, flowFilter, statusFilter, sourceFilter, fixedFlowFilter, fixedStatusFilter]);

  const canModifyDoc = (doc: DocumentRecord) => {
    if (userRole === 'super_admin' || userRole === 'admin') return true;
    if (doc.status === 'archived') return false;
    if (userRole === 'manager') return true;
    return doc.ownerId === currentUid;
  };

  const getCategoryLabel = (val: string) => {
    const found = DOCUMENT_CATEGORIES.find((c) => c.value === val);
    return found ? (lang === 'km' ? found.km : found.en) : val;
  };

  const getStatusStyle = (st: DocumentStatus) => {
    switch (st) {
      case 'completed':
      case 'archived':
        return 'text-emerald-700';
      case 'reviewing':
        return 'text-[#C2410C]';
      case 'processing':
        return 'text-amber-700';
      default:
        return 'text-stone-700';
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await onDelete(
        deleteTarget,
        deleteReason.trim() ||
          (lang === 'km' ? 'លុបចេញពីបញ្ជីឯកសារ' : 'Removed from document register')
      );
      setDeleteTarget(null);
      setDeleteReason('');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-stone-900">{title}</h1>
          <p className="text-sm text-stone-500 mt-0.5">{subtitle}</p>
        </div>

        <button
          type="button"
          onClick={onAddNew}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{t(lang, 'addNewDoc')}</span>
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white border border-stone-200 rounded-2xl p-4 flex flex-col lg:flex-row items-stretch lg:items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={t(lang, 'searchPlaceholder')}
            className="w-full pl-10 pr-4 py-2 text-sm bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:border-[#EA580C] focus:bg-white"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {fixedFlowFilter === 'all' && (
            <div className="inline-flex p-1 bg-stone-100 rounded-xl">
              {(['all', 'incoming', 'outgoing'] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setFlowFilter(f)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                    flowFilter === f
                      ? 'bg-white text-[#9A3412] shadow-xs'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  {f === 'all'
                    ? lang === 'km'
                      ? 'ទាំងអស់'
                      : 'All'
                    : t(lang, f)}
                </button>
              ))}
            </div>
          )}

          {fixedStatusFilter === 'all' && (
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'all' | DocumentStatus)}
              className="px-3 py-2 text-xs font-medium bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:border-[#EA580C]"
            >
              <option value="all">
                {lang === 'km' ? 'គ្រប់ស្ថានភាព' : 'All Statuses'}
              </option>
              {(['received', 'processing', 'reviewing', 'completed', 'archived'] as DocumentStatus[]).map(
                (st) => (
                  <option key={st} value={st}>
                    {getStatusLabel(lang, st)}
                  </option>
                )
              )}
            </select>
          )}

          <select
            value={sourceFilter}
            onChange={(e) => setSourceFilter(e.target.value)}
            className="px-3 py-2 text-xs font-medium bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:border-[#EA580C] max-w-[200px]"
          >
            <option value="all">
              {lang === 'km' ? 'គ្រប់ប្រភពឯកសារ' : 'All Sources'}
            </option>
            {uniqueSources.map((src) => (
              <option key={src} value={src}>
                {src}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Table / Empty State */}
      {filteredDocs.length === 0 ? (
        <div className="bg-white border border-stone-200 rounded-2xl p-12 text-center">
          <p className="text-base font-semibold text-stone-800">{t(lang, 'noData')}</p>
          <p className="text-sm text-stone-500 mt-1 mb-5">{t(lang, 'noDataSub')}</p>
          <button
            type="button"
            onClick={onAddNew}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{t(lang, 'addNewDoc')}</span>
          </button>
        </div>
      ) : (
        <div className="bg-white border border-stone-200 rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-stone-200 bg-stone-50/70 text-xs font-semibold text-stone-600">
                  <th className="py-3 px-4 whitespace-nowrap">{t(lang, 'registryNumber')}</th>
                  <th className="py-3 px-4 whitespace-nowrap">{t(lang, 'letterNumber')}</th>
                  <th className="py-3 px-4">{t(lang, 'docTitle')}</th>
                  <th className="py-3 px-4 whitespace-nowrap">{t(lang, 'source')}</th>
                  <th className="py-3 px-4 whitespace-nowrap">{t(lang, 'docDate')}</th>
                  <th className="py-3 px-4 whitespace-nowrap">{t(lang, 'status')}</th>
                  <th className="py-3 px-4 text-right whitespace-nowrap">{t(lang, 'actions')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 text-sm">
                {filteredDocs.map((doc) => (
                  <tr
                    key={doc.id}
                    className="hover:bg-orange-50/35 transition-colors"
                  >
                    <td className="py-3 px-4 font-mono-tabular text-xs font-semibold text-[#9A3412] whitespace-nowrap">
                      <span className="inline-flex items-center gap-1.5">
                        {doc.flowType === 'incoming' ? (
                          <ArrowDownLeft className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        ) : (
                          <ArrowUpRight className="w-3.5 h-3.5 text-[#EA580C] shrink-0" />
                        )}
                        {doc.registryNumber}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono-tabular text-xs text-stone-700 whitespace-nowrap">
                      {doc.letterNumber}
                    </td>
                    <td className="py-3 px-4 min-w-[220px] max-w-[340px]">
                      <div className="font-medium text-stone-900 truncate" title={doc.title}>
                        {doc.title}
                      </div>
                      <div className="text-xs text-stone-500 mt-0.5 truncate">
                        {getCategoryLabel(doc.category)}
                        {doc.assignedTo ? ` · ${doc.assignedTo}` : ''}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-xs text-stone-700 max-w-[180px] truncate" title={doc.source}>
                      {doc.source}
                    </td>
                    <td className="py-3 px-4 font-mono-tabular text-xs text-stone-600 whitespace-nowrap">
                      {doc.docDate}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className={`text-xs font-semibold ${getStatusStyle(doc.status)}`}>
                        {getStatusLabel(lang, doc.status)}
                      </span>
                      <div className="text-[11px] text-stone-400 font-mono-tabular">
                        {lang === 'km'
<<<<<<< HEAD
                          ? `ដំណាក់កាល ${doc.trackingStep}/5`
                          : `Stage ${doc.trackingStep}/5`}
=======
                          ? `ដំណាក់កាល ${doc.trackingStep}/10`
                          : `Stage ${doc.trackingStep}/10`}
                      </div>
                      <div className="text-[10px] text-[#9A3412]/80 truncate max-w-[140px]">
                        {getTrackingScopeLabel(
                          lang,
                          doc.trackingScope ?? getTrackingStage(doc.trackingStep || 1).phase
                        )}
>>>>>>> 1b68f2b (Update document tracking schema and deploy config)
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setDetailDoc(doc)}
                          title={t(lang, 'view')}
                          className="p-1.5 rounded-lg text-stone-500 hover:text-stone-900 hover:bg-stone-100 transition-colors cursor-pointer"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        {canModifyDoc(doc) && doc.status !== 'completed' && doc.status !== 'archived' && (
                          <button
                            type="button"
                            onClick={() => void onQuickComplete(doc)}
                            title={lang === 'km' ? 'បញ្ចប់លិខិត' : 'Mark Completed'}
                            className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50 transition-colors cursor-pointer"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                          </button>
                        )}
                        {canModifyDoc(doc) && (
                          <>
                            <button
                              type="button"
                              onClick={() => onEdit(doc)}
                              title={t(lang, 'edit')}
                              className="p-1.5 rounded-lg text-stone-500 hover:text-[#C2410C] hover:bg-orange-50 transition-colors cursor-pointer"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(doc)}
                              title={t(lang, 'delete')}
                              className="p-1.5 rounded-lg text-stone-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="px-4 py-3 border-t border-stone-200 bg-stone-50/50 text-xs text-stone-500 flex items-center justify-between">
            <span>
              {lang === 'km'
                ? `បង្ហាញ ${filteredDocs.length} ក្នុងចំណោម ${documents.length} ឯកសារ`
                : `Showing ${filteredDocs.length} of ${documents.length} documents`}
            </span>
          </div>
        </div>
      )}

      {/* Detail Inspection Modal */}
      {detailDoc && (
<<<<<<< HEAD
        <div className="fixed inset-0 z-50 bg-stone-900/45 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-stone-200 rounded-2xl w-full max-w-xl p-6">
=======
        <div className="fixed inset-0 z-50 bg-stone-900/45 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white border border-stone-200 rounded-2xl w-full max-w-xl p-6 my-8">
>>>>>>> 1b68f2b (Update document tracking schema and deploy config)
            <div className="flex items-start justify-between gap-4 pb-4 mb-5 border-b border-stone-200">
              <div>
                <div className="text-xs font-mono-tabular text-[#C2410C] font-semibold">
                  {detailDoc.registryNumber} · {detailDoc.letterNumber}
                </div>
                <h3 className="text-lg font-bold text-stone-900 mt-1">{detailDoc.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setDetailDoc(null)}
                className="p-1.5 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-stone-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <dl className="grid grid-cols-2 gap-4 text-sm mb-6">
              <div>
                <dt className="text-xs text-stone-500">{t(lang, 'flowType')}</dt>
                <dd className="font-medium text-stone-900 mt-0.5">{t(lang, detailDoc.flowType)}</dd>
              </div>
              <div>
                <dt className="text-xs text-stone-500">{t(lang, 'status')}</dt>
                <dd className={`font-semibold mt-0.5 ${getStatusStyle(detailDoc.status)}`}>
                  {getStatusLabel(lang, detailDoc.status)}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-stone-500">{t(lang, 'source')}</dt>
                <dd className="font-medium text-stone-900 mt-0.5">{detailDoc.source}</dd>
              </div>
              <div>
                <dt className="text-xs text-stone-500">{t(lang, 'assignedTo')}</dt>
                <dd className="font-medium text-stone-900 mt-0.5">{detailDoc.assignedTo || '—'}</dd>
              </div>
              <div>
                <dt className="text-xs text-stone-500">{t(lang, 'docDate')}</dt>
                <dd className="font-mono-tabular text-stone-900 mt-0.5">{detailDoc.docDate}</dd>
              </div>
              <div>
                <dt className="text-xs text-stone-500">{t(lang, 'completedDate')}</dt>
                <dd className="font-mono-tabular text-stone-900 mt-0.5">
                  {detailDoc.completedDate || '—'}
                </dd>
              </div>
<<<<<<< HEAD
            </dl>

            {/* 5-Stage Tracking Stepper */}
            <div className="mb-5 pt-4 border-t border-stone-200">
              <div className="text-xs font-semibold text-stone-700 mb-3">
                {t(lang, 'trackingStep')}
              </div>
              <div className="space-y-2">
                {TRACKING_STAGES.map((st) => {
                  const done = st.step <= detailDoc.trackingStep;
                  return (
                    <div
                      key={st.step}
                      className={`flex items-center gap-3 text-xs ${
                        done ? 'text-stone-900 font-medium' : 'text-stone-400'
                      }`}
                    >
                      <span
                        className={`w-5 h-5 rounded-full flex items-center justify-center font-mono-tabular text-[11px] shrink-0 ${
                          done
                            ? 'bg-[#EA580C] text-white'
                            : 'bg-stone-100 text-stone-400 border border-stone-200'
                        }`}
                      >
                        {st.step}
                      </span>
                      <span>{lang === 'km' ? st.km : st.en}</span>
                    </div>
                  );
                })}
              </div>
            </div>

=======
              {detailDoc.forwardedOutDate && (
                <div>
                  <dt className="text-xs text-stone-500">
                    {lang === 'km' ? 'ថ្ងៃចេញពីនាយកដ្ឋាន' : 'Forwarded Out Date'}
                  </dt>
                  <dd className="font-mono-tabular text-stone-900 mt-0.5">
                    {detailDoc.forwardedOutDate}
                  </dd>
                </div>
              )}
              {detailDoc.ministerDecisionDate && (
                <div>
                  <dt className="text-xs text-stone-500">
                    {lang === 'km' ? 'ថ្ងៃរដ្ឋមន្ត្រីចុះហត្ថលេខា' : 'Minister Signature Date'}
                  </dt>
                  <dd className="font-mono-tabular text-emerald-700 font-semibold mt-0.5">
                    {detailDoc.ministerDecisionDate}
                  </dd>
                </div>
              )}
            </dl>

            {/* 10-Stage 2-Phase Tracking Stepper */}
            <div className="mb-5 pt-4 border-t border-stone-200 space-y-4">
              <div>
                <div className="text-xs font-semibold text-stone-700 mb-2">
                  {lang === 'km'
                    ? 'ដំណាក់កាលទី១៖ ក្នុងនាយកដ្ឋាន (១–៥)'
                    : 'Phase 1: Internal Department (1–5)'}
                </div>
                <div className="space-y-1.5">
                  {DEPARTMENT_TRACKING_STAGES.map((st) => {
                    const done = st.step <= detailDoc.trackingStep;
                    return (
                      <div
                        key={st.code}
                        className={`flex items-center gap-3 text-xs ${
                          done ? 'text-stone-900 font-medium' : 'text-stone-400'
                        }`}
                      >
                        <span
                          className={`w-5 h-5 rounded-full flex items-center justify-center font-mono-tabular text-[11px] shrink-0 ${
                            done
                              ? 'bg-[#EA580C] text-white'
                              : 'bg-stone-100 text-stone-400 border border-stone-200'
                          }`}
                        >
                          {st.step}
                        </span>
                        <span>{lang === 'km' ? st.km : st.en}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="text-xs font-semibold text-stone-700 mb-2">
                  {lang === 'km'
                    ? 'ដំណាក់កាលទី២៖ ឆ្លងថ្នាក់ដឹកនាំក្រសួង រហូតដល់រដ្ឋមន្ត្រី (៦–១០)'
                    : 'Phase 2: Ministry Leadership to Minister (6–10)'}
                </div>
                <div className="space-y-1.5">
                  {MINISTRY_TRACKING_STAGES.map((st) => {
                    const done = st.step <= detailDoc.trackingStep;
                    return (
                      <div
                        key={st.code}
                        className={`flex items-center gap-3 text-xs ${
                          done ? 'text-stone-900 font-medium' : 'text-stone-400'
                        }`}
                      >
                        <span
                          className={`w-5 h-5 rounded-full flex items-center justify-center font-mono-tabular text-[11px] shrink-0 ${
                            done
                              ? 'bg-[#9A3412] text-white'
                              : 'bg-stone-100 text-stone-400 border border-stone-200'
                          }`}
                        >
                          {st.step}
                        </span>
                        <span>{lang === 'km' ? st.km : st.en}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {detailDoc.routingRemarks && (
              <div className="p-3.5 rounded-xl bg-orange-50/60 border border-orange-200/70 text-xs text-stone-700 leading-relaxed mb-3">
                <span className="font-semibold block mb-1 text-[#9A3412]">
                  {lang === 'km' ? 'ចំណារថ្នាក់ដឹកនាំ៖' : 'Leadership Remarks:'}
                </span>
                {detailDoc.routingRemarks}
              </div>
            )}

>>>>>>> 1b68f2b (Update document tracking schema and deploy config)
            {detailDoc.notes && (
              <div className="p-3.5 rounded-xl bg-stone-50 border border-stone-200 text-xs text-stone-700 leading-relaxed">
                <span className="font-semibold block mb-1">{t(lang, 'notes')}:</span>
                {detailDoc.notes}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal (Enforces Reason for Manager Supervision Audit Log) */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-stone-900/45 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-stone-200 rounded-2xl w-full max-w-md p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-red-50 text-red-600 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-stone-900">
                  {lang === 'km' ? 'បញ្ជាក់ការលុបឯកសារ' : 'Confirm Document Deletion'}
                </h3>
                <p className="text-xs text-stone-500">
                  {deleteTarget.registryNumber} · {deleteTarget.letterNumber}
                </p>
              </div>
            </div>

            <p className="text-sm text-stone-600 mb-4">
              {userRole === 'manager'
                ? lang === 'km'
                  ? 'ក្នុងនាមជា Manager រាល់ការលុបឯកសារនឹងត្រូវកត់ត្រាទុកក្នុងកំណត់ត្រាសវនកម្ម (Audit Log) ដោយស្វ័យប្រវត្តិ។'
                  : 'As a supervised Manager, this deletion is automatically recorded in the immutable Audit Log.'
                : lang === 'km'
                ? 'តើអ្នកពិតជាចង់លុបឯកសារនេះមែនទេ? សកម្មភាពនេះមិនអាចត្រឡប់វិញបានទេ។'
                : 'Are you sure you want to delete this document? This action cannot be undone.'}
            </p>

            <div className="mb-5">
              <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                {lang === 'km' ? 'មូលហេតុនៃការលុប (សម្រាប់សវនកម្ម)' : 'Reason for deletion (Audit Log)'}
              </label>
              <input
                type="text"
                maxLength={250}
                value={deleteReason}
                onChange={(e) => setDeleteReason(e.target.value)}
                placeholder={
                  lang === 'km'
                    ? 'ឧ. បញ្ចូលស្ទួន ឬលិខិតលុបចោល'
                    : 'e.g. Duplicate entry or cancelled letter'
                }
                className="w-full px-3.5 py-2 text-sm bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:border-[#EA580C]"
              />
            </div>

            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  setDeleteTarget(null);
                  setDeleteReason('');
                }}
                className="px-4 py-2 rounded-xl border border-stone-200 text-stone-700 text-sm font-medium hover:bg-stone-50 cursor-pointer"
              >
                {t(lang, 'cancel')}
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={() => void confirmDelete()}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                {deleting
                  ? lang === 'km'
                    ? 'កំពុងលុប...'
                    : 'Deleting...'
                  : t(lang, 'delete')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
