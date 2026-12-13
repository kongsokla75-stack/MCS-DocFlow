import React, { useMemo, useState } from 'react';
import {
  FileText,
  ArrowDownLeft,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Plus,
  CalendarDays,
  Printer,
  Edit3,
} from 'lucide-react';
import {
  CustomHoliday,
  DashboardSection,
  DocumentRecord,
  Language,
} from '../types';
import {
  ENGLISH_MONTHS,
  KHMER_MONTHS,
  getCurrentWeekInfo,
  getMonthlyWeeklyBreakdown,
} from '../data/cambodiaHolidays';
import { getStatusLabel, t } from '../i18n';

interface OverviewDashboardProps {
  lang: Language;
  documents: DocumentRecord[];
  customHolidays: CustomHoliday[];
  onNavigate: (sec: DashboardSection) => void;
  onAddNew: () => void;
  onEditDoc?: (doc: DocumentRecord) => void;
  onQuickCompleteDoc?: (doc: DocumentRecord) => Promise<void>;
}

export const OverviewDashboard: React.FC<OverviewDashboardProps> = ({
  lang,
  documents,
  customHolidays,
  onNavigate,
  onAddNew,
  onEditDoc,
  onQuickCompleteDoc,
}) => {
  const now = new Date();
  const [selectedYear, setSelectedYear] = useState(now.getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth() + 1);
  const [thisWeekFlowFilter, setThisWeekFlowFilter] = useState<
    'all' | 'incoming' | 'outgoing'
  >('all');

  const stats = useMemo(() => {
    const total = documents.length;
    const incoming = documents.filter((d) => d.flowType === 'incoming').length;
    const outgoing = documents.filter((d) => d.flowType === 'outgoing').length;
    const completed = documents.filter(
      (d) => d.status === 'completed' || d.status === 'archived'
    ).length;
    const pending = total - completed;
    return { total, incoming, outgoing, completed, pending };
  }, [documents]);

  // Current Week ("ឯកសារនៅក្នុងសប្តាហ៍នេះ")
  const currentWeekInfo = useMemo(
    () => getCurrentWeekInfo(now, customHolidays),
    [customHolidays]
  );

  const thisWeekDocs = useMemo(() => {
    return documents.filter(
      (d) =>
        d.docDate >= currentWeekInfo.mondayIso &&
        d.docDate <= currentWeekInfo.sundayIso
    );
  }, [documents, currentWeekInfo.mondayIso, currentWeekInfo.sundayIso]);

  const filteredThisWeekDocs = useMemo(() => {
    if (thisWeekFlowFilter === 'all') return thisWeekDocs;
    return thisWeekDocs.filter((d) => d.flowType === thisWeekFlowFilter);
  }, [thisWeekDocs, thisWeekFlowFilter]);

  const thisWeekIncoming = thisWeekDocs.filter(
    (d) => d.flowType === 'incoming'
  ).length;
  const thisWeekOutgoing = thisWeekDocs.filter(
    (d) => d.flowType === 'outgoing'
  ).length;
  const thisWeekCompleted = thisWeekDocs.filter(
    (d) => d.status === 'completed' || d.status === 'archived'
  ).length;

  const weeklySummary = useMemo(
    () =>
      getMonthlyWeeklyBreakdown(
        selectedYear,
        selectedMonth,
        documents,
        customHolidays
      ),
    [selectedYear, selectedMonth, documents, customHolidays]
  );

  const maxWeekTotal = Math.max(
    1,
    ...weeklySummary.weeks.map((w) =>
      Math.max(w.incomingCount, w.outgoingCount, w.totalDocs)
    )
  );

  const recentDocs = documents.slice(0, 6);

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-stone-900">
            {t(lang, 'secOverview')}
          </h1>
          <p className="text-sm text-stone-500 mt-0.5">
            {lang === 'km'
              ? 'ទិន្នន័យសង្ខេប និងចរន្តឯកសារធ្វើបច្ចុប្បន្នភាពភ្លាមៗ'
              : 'Live department document metrics updated immediately as records change'}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => onNavigate('reports')}
            className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl border border-stone-200 bg-white hover:bg-stone-50 text-stone-700 text-sm font-medium transition-colors whitespace-nowrap cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>{t(lang, 'printReport')}</span>
          </button>
          <button
            type="button"
            onClick={onAddNew}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{t(lang, 'addNewDoc')}</span>
          </button>
        </div>
      </div>

      {/* 5 Live KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <button
          type="button"
          onClick={() => onNavigate('all_docs')}
          className="text-left bg-white border border-stone-200 hover:border-[#EA580C]/60 rounded-2xl p-5 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-stone-500 mb-3">
            <span className="text-xs font-medium">{t(lang, 'secAllDocs')}</span>
            <FileText className="w-4 h-4 text-[#EA580C]" />
          </div>
          <div className="text-3xl font-bold text-stone-900 font-mono-tabular">
            {stats.total}
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('incoming')}
          className="text-left bg-white border border-stone-200 hover:border-[#EA580C]/60 rounded-2xl p-5 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-stone-500 mb-3">
            <span className="text-xs font-medium">{t(lang, 'secIncoming')}</span>
            <ArrowDownLeft className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-3xl font-bold text-emerald-700 font-mono-tabular">
            {stats.incoming}
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('outgoing')}
          className="text-left bg-white border border-stone-200 hover:border-[#EA580C]/60 rounded-2xl p-5 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-stone-500 mb-3">
            <span className="text-xs font-medium">{t(lang, 'secOutgoing')}</span>
            <ArrowUpRight className="w-4 h-4 text-[#EA580C]" />
          </div>
          <div className="text-3xl font-bold text-[#C2410C] font-mono-tabular">
            {stats.outgoing}
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('completed')}
          className="text-left bg-white border border-stone-200 hover:border-[#EA580C]/60 rounded-2xl p-5 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-stone-500 mb-3">
            <span className="text-xs font-medium">{t(lang, 'secCompleted')}</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-3xl font-bold text-stone-900 font-mono-tabular">
            {stats.completed}
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('tracking')}
          className="col-span-2 lg:col-span-1 text-left bg-white border border-stone-200 hover:border-[#EA580C]/60 rounded-2xl p-5 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-stone-500 mb-3">
            <span className="text-xs font-medium">
              {lang === 'km' ? 'កំពុងដំណើរការ' : 'In Progress'}
            </span>
            <Clock className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-3xl font-bold text-amber-700 font-mono-tabular">
            {stats.pending}
          </div>
        </button>
      </div>

      {/* Dedicated Section: ឯកសារនៅក្នុងសប្តាហ៍នេះ (Documents This Week) */}
      <section className="bg-white border border-stone-200 rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 mb-5 border-b border-stone-200">
          <div>
            <h2 className="text-lg font-bold text-stone-900">
              {lang === 'km'
                ? 'ឯកសារនៅក្នុងសប្តាហ៍នេះ'
                : 'Documents This Week (ឯកសារនៅក្នុងសប្តាហ៍នេះ)'}
            </h2>
            <p className="text-xs text-stone-500 mt-1 flex flex-wrap items-center gap-2">
              <span className="font-mono-tabular font-semibold text-[#9A3412]">
                {currentWeekInfo.mondayIso} — {currentWeekInfo.sundayIso}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {lang === 'km'
                  ? `ថ្ងៃធ្វើការ ${currentWeekInfo.workingDays} ថ្ងៃ`
                  : `${currentWeekInfo.workingDays} working days`}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {currentWeekInfo.holidays.length > 0
                  ? currentWeekInfo.holidays
                      .map((h) => (lang === 'km' ? h.nameKm : h.nameEn))
                      .join(', ')
                  : lang === 'km'
                  ? 'គ្មានថ្ងៃបុណ្យជាតិក្នុងសប្តាហ៍នេះ'
                  : 'No public holidays this week'}
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex p-1 bg-stone-100 rounded-xl">
              {(['all', 'incoming', 'outgoing'] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setThisWeekFlowFilter(f)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                    thisWeekFlowFilter === f
                      ? 'bg-white text-[#9A3412] shadow-xs'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  {f === 'all'
                    ? lang === 'km'
                      ? `ទាំងអស់ (${thisWeekDocs.length})`
                      : `All (${thisWeekDocs.length})`
                    : f === 'incoming'
                    ? `${t(lang, 'incoming')} (${thisWeekIncoming})`
                    : `${t(lang, 'outgoing')} (${thisWeekOutgoing})`}
                </button>
              ))}
            </div>

            <span className="text-xs font-medium text-emerald-700 font-mono-tabular">
              {lang === 'km'
                ? `បញ្ចប់លិខិត៖ ${thisWeekCompleted}`
                : `Completed: ${thisWeekCompleted}`}
            </span>
          </div>
        </div>

        {filteredThisWeekDocs.length === 0 ? (
          <div className="py-8 text-center">
            <p className="text-sm font-medium text-stone-700">
              {lang === 'km'
                ? 'មិនទាន់មានឯកសារនៅក្នុងសប្តាហ៍នេះទេ'
                : 'No documents registered in this week yet.'}
            </p>
            <button
              type="button"
              onClick={onAddNew}
              className="mt-3 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>
                {lang === 'km' ? 'ចុះបញ្ជីឯកសារសប្តាហ៍នេះ' : 'Register Document for This Week'}
              </span>
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-stone-200 text-xs font-semibold text-stone-500">
                  <th className="py-2.5 pr-4 whitespace-nowrap">{t(lang, 'registryNumber')}</th>
                  <th className="py-2.5 pr-4 whitespace-nowrap">{t(lang, 'letterNumber')}</th>
                  <th className="py-2.5 pr-4">{t(lang, 'docTitle')}</th>
                  <th className="py-2.5 pr-4 whitespace-nowrap">{t(lang, 'source')}</th>
                  <th className="py-2.5 pr-4 whitespace-nowrap">{t(lang, 'docDate')}</th>
                  <th className="py-2.5 pr-4 whitespace-nowrap">{t(lang, 'status')}</th>
                  <th className="py-2.5 text-right whitespace-nowrap">{t(lang, 'actions')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 text-sm">
                {filteredThisWeekDocs.map((d) => (
                  <tr key={d.id} className="hover:bg-orange-50/35 transition-colors">
                    <td className="py-3 pr-4 font-mono-tabular text-xs font-semibold text-[#9A3412] whitespace-nowrap">
                      <span className="inline-flex items-center gap-1.5">
                        {d.flowType === 'incoming' ? (
                          <ArrowDownLeft className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        ) : (
                          <ArrowUpRight className="w-3.5 h-3.5 text-[#EA580C] shrink-0" />
                        )}
                        {d.registryNumber}
                      </span>
                    </td>
                    <td className="py-3 pr-4 font-mono-tabular text-xs text-stone-700 whitespace-nowrap">
                      {d.letterNumber}
                    </td>
                    <td className="py-3 pr-4 min-w-[200px] max-w-[340px]">
                      <div className="font-medium text-stone-900 truncate" title={d.title}>
                        {d.title}
                      </div>
                      {d.assignedTo && (
                        <div className="text-[11px] text-stone-500 truncate">
                          {d.assignedTo}
                        </div>
                      )}
                    </td>
                    <td className="py-3 pr-4 text-xs text-stone-600 max-w-[180px] truncate">
                      {d.source}
                    </td>
                    <td className="py-3 pr-4 font-mono-tabular text-xs text-stone-600 whitespace-nowrap">
                      {d.docDate}
                    </td>
                    <td className="py-3 pr-4 whitespace-nowrap">
                      <span
                        className={`text-xs font-semibold ${
                          d.status === 'completed' || d.status === 'archived'
                            ? 'text-emerald-700'
                            : d.status === 'reviewing'
                            ? 'text-[#C2410C]'
                            : 'text-stone-700'
                        }`}
                      >
                        {getStatusLabel(lang, d.status)}
                      </span>
                    </td>
                    <td className="py-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        {onQuickCompleteDoc &&
                          d.status !== 'completed' &&
                          d.status !== 'archived' && (
                            <button
                              type="button"
                              onClick={() => void onQuickCompleteDoc(d)}
                              title={lang === 'km' ? 'បញ្ចប់លិខិត' : 'Mark Completed'}
                              className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50 transition-colors cursor-pointer"
                            >
                              <CheckCircle2 className="w-4 h-4" />
                            </button>
                          )}
                        {onEditDoc && (
                          <button
                            type="button"
                            onClick={() => onEditDoc(d)}
                            title={t(lang, 'edit')}
                            className="p-1.5 rounded-lg text-stone-500 hover:text-[#C2410C] hover:bg-orange-50 transition-colors cursor-pointer"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Weekly Holiday-Aware Report + Visual Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 bg-white border border-stone-200 rounded-2xl p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <div>
              <h2 className="text-base font-bold text-stone-900">
                {lang === 'km'
                  ? 'របាយការណ៍ប្រចាំសប្តាហ៍ (គិតថ្ងៃបុណ្យជាតិ)'
                  : 'Weekly Document Flow & Working Days'}
              </h2>
              <p className="text-xs text-stone-500 mt-0.5">
                {lang === 'km'
                  ? `ថ្ងៃធ្វើការ ${weeklySummary.monthTotalWorkingDays} ថ្ងៃ · ថ្ងៃបុណ្យ ${weeklySummary.monthTotalHolidays} ថ្ងៃ`
                  : `${weeklySummary.monthTotalWorkingDays} working days · ${weeklySummary.monthTotalHolidays} public holidays`}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(Number(e.target.value))}
                className="px-2.5 py-1.5 text-xs font-semibold bg-stone-50 border border-stone-200 rounded-lg"
              >
                {(lang === 'km' ? KHMER_MONTHS : ENGLISH_MONTHS).map((m, idx) => (
                  <option key={m} value={idx + 1}>
                    {m}
                  </option>
                ))}
              </select>
              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(Number(e.target.value))}
                className="px-2.5 py-1.5 text-xs font-mono-tabular font-semibold bg-stone-50 border border-stone-200 rounded-lg"
              >
                {[2024, 2025, 2026, 2027, 2028].map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-4">
            {weeklySummary.weeks.map((w) => (
              <div
                key={w.weekNumber}
                className="p-3.5 rounded-xl bg-[#FAF8F6] border border-stone-200/70"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs mb-2">
                  <div className="font-semibold text-stone-900">
                    {lang === 'km' ? `សប្តាហ៍ទី ${w.weekNumber}` : `Week ${w.weekNumber}`}
                    <span className="ml-2 font-mono-tabular font-normal text-stone-500">
                      {w.startDate} — {w.endDate}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 font-mono-tabular text-stone-600">
                    <span>
                      {lang === 'km' ? 'ធ្វើការ' : 'Work'}:{' '}
                      <strong className="text-[#9A3412]">{w.workingDays}d</strong>
                    </span>
                    {w.holidayCount > 0 && (
                      <span className="text-[#C2410C]">
                        {lang === 'km' ? 'បុណ្យ' : 'Holiday'}: {w.holidayCount}d
                      </span>
                    )}
                    <span className="font-semibold text-stone-900">
                      {w.totalDocs} {lang === 'km' ? 'ឯកសារ' : 'docs'}
                    </span>
                  </div>
                </div>

                {/* Clean Horizontal Bar Breakdown */}
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <div className="flex justify-between text-[11px] text-stone-500 mb-1">
                      <span>{t(lang, 'incoming')}</span>
                      <span className="font-mono-tabular">{w.incomingCount}</span>
                    </div>
                    <div className="h-2 rounded-full bg-stone-200 overflow-hidden">
                      <div
                        className="h-full bg-emerald-600 rounded-full transition-all duration-300"
                        style={{ width: `${(w.incomingCount / maxWeekTotal) * 100}%` }}
                      />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-[11px] text-stone-500 mb-1">
                      <span>{t(lang, 'outgoing')}</span>
                      <span className="font-mono-tabular">{w.outgoingCount}</span>
                    </div>
                    <div className="h-2 rounded-full bg-stone-200 overflow-hidden">
                      <div
                        className="h-full bg-[#EA580C] rounded-full transition-all duration-300"
                        style={{ width: `${(w.outgoingCount / maxWeekTotal) * 100}%` }}
                      />
                    </div>
                  </div>
                </div>

                {w.holidays.length > 0 && (
                  <div className="mt-2 text-[11px] text-[#9A3412]">
                    {w.holidays.map((h) => (lang === 'km' ? h.nameKm : h.nameEn)).join(' · ')}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Right Side: Holidays This Month & Recent Documents */}
        <div className="lg:col-span-4 space-y-5">
          <div className="bg-white border border-stone-200 rounded-2xl p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-stone-900">
                {lang === 'km' ? 'ថ្ងៃបុណ្យជាតិក្នុងខែនេះ' : 'Public Holidays This Month'}
              </h3>
              <button
                type="button"
                onClick={() => onNavigate('calendar')}
                className="text-xs font-semibold text-[#C2410C] hover:underline cursor-pointer"
              >
                {lang === 'km' ? 'ប្រតិទិន' : 'Calendar'}
              </button>
            </div>

            {weeklySummary.monthHolidaysList.length === 0 ? (
              <div className="py-6 text-center text-xs text-stone-500">
                <CalendarDays className="w-6 h-6 text-stone-300 mx-auto mb-2" />
                {lang === 'km'
                  ? 'គ្មានថ្ងៃឈប់សម្រាកបុណ្យជាតិក្នុងខែនេះទេ'
                  : 'No public holidays in this month'}
              </div>
            ) : (
              <ul className="divide-y divide-stone-100 text-xs">
                {weeklySummary.monthHolidaysList.map((h, i) => (
                  <li key={`${h.date}-${i}`} className="py-2.5 flex items-start gap-2.5">
                    <span className="font-mono-tabular font-semibold text-[#C2410C] shrink-0">
                      {h.date}
                    </span>
                    <span className="text-stone-700">
                      {lang === 'km' ? h.nameKm : h.nameEn}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="bg-white border border-stone-200 rounded-2xl p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-stone-900">
                {lang === 'km' ? 'ឯកសារចុងក្រោយ' : 'Recent Documents'}
              </h3>
              <button
                type="button"
                onClick={() => onNavigate('all_docs')}
                className="text-xs font-semibold text-[#C2410C] hover:underline cursor-pointer"
              >
                {lang === 'km' ? 'ទាំងអស់' : 'View All'}
              </button>
            </div>

            {recentDocs.length === 0 ? (
              <p className="text-xs text-stone-500 py-4">{t(lang, 'noData')}</p>
            ) : (
              <ul className="divide-y divide-stone-100 text-xs">
                {recentDocs.map((d) => (
                  <li key={d.id} className="py-2.5">
                    <div className="flex items-center justify-between font-mono-tabular text-[#9A3412] font-semibold">
                      <span>{d.registryNumber}</span>
                      <span className="text-stone-400">{d.docDate}</span>
                    </div>
                    <div className="text-stone-900 font-medium truncate mt-0.5">
                      {d.title}
                    </div>
                    <div className="text-stone-500 mt-0.5">
                      {t(lang, d.flowType)} · {getStatusLabel(lang, d.status)}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
