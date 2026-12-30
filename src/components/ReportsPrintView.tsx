import React, { useMemo, useState } from 'react';
import { Printer, Download } from 'lucide-react';
import {
  CustomHoliday,
  DocumentRecord,
  Language,
  ReportPeriodType,
  SystemSettings,
} from '../types';
import {
  ENGLISH_MONTHS,
  KHMER_MONTHS,
  getMonthlyWeeklyBreakdown,
  pad2,
} from '../data/cambodiaHolidays';
import { getStatusLabel, t } from '../i18n';

interface ReportsPrintViewProps {
  lang: Language;
  documents: DocumentRecord[];
  customHolidays: CustomHoliday[];
  settings: SystemSettings;
  currentUserName: string;
}

export const ReportsPrintView: React.FC<ReportsPrintViewProps> = ({
  lang,
  documents,
  customHolidays,
  settings,
  currentUserName,
}) => {
  const now = new Date();
  const [periodType, setPeriodType] = useState<ReportPeriodType>('monthly');
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [quarter, setQuarter] = useState(Math.ceil((now.getMonth() + 1) / 3));
  const [semester, setSemester] = useState(now.getMonth() + 1 <= 6 ? 1 : 2);
  const [selectedWeek, setSelectedWeek] = useState<number>(1);

  const yearsRange = Array.from({ length: 11 }, (_, i) => 2023 + i);

  // Determine months covered by the selected period
  const periodMonths = useMemo(() => {
    if (periodType === 'weekly' || periodType === 'monthly') return [month];
    if (periodType === 'quarterly') {
      const start = (quarter - 1) * 3 + 1;
      return [start, start + 1, start + 2];
    }
    if (periodType === 'semester') {
      return semester === 1 ? [1, 2, 3, 4, 5, 6] : [7, 8, 9, 10, 11, 12];
    }
    if (periodType === 'nine_month') {
      return [1, 2, 3, 4, 5, 6, 7, 8, 9];
    }
    return [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
  }, [periodType, month, quarter, semester]);

  const weeklyBreakdownForSelectedMonth = useMemo(
    () => getMonthlyWeeklyBreakdown(year, month, documents, customHolidays),
    [year, month, documents, customHolidays]
  );

  // Compute aggregate working days, holidays, weekends & filtered documents
  const reportData = useMemo(() => {
    if (periodType === 'weekly') {
      const weekObj =
        weeklyBreakdownForSelectedMonth.weeks.find(
          (w) => w.weekNumber === selectedWeek
        ) ?? weeklyBreakdownForSelectedMonth.weeks[0];

      const filtered = weekObj ? weekObj.docs : [];
      return {
        filteredDocs: filtered,
        workingDays: weekObj?.workingDays ?? 0,
        holidays: weekObj?.holidayCount ?? 0,
        weekends: weekObj?.weekendDays ?? 0,
        monthlyBreakdowns: [],
        activeWeek: weekObj,
      };
    }

    const startMonth = periodMonths[0];
    const endMonth = periodMonths[periodMonths.length - 1];
    const startIso = `${year}-${pad2(startMonth)}-01`;
    const lastDay = new Date(year, endMonth, 0).getDate();
    const endIso = `${year}-${pad2(endMonth)}-${pad2(lastDay)}`;

    const filteredDocs = documents.filter(
      (d) => d.docDate >= startIso && d.docDate <= endIso
    );

    let workingDays = 0;
    let holidays = 0;
    let weekends = 0;
    const monthlyBreakdowns = periodMonths.map((m) => {
      const mStart = `${year}-${pad2(m)}-01`;
      const mLast = new Date(year, m, 0).getDate();
      const mEnd = `${year}-${pad2(m)}-${pad2(mLast)}`;
      const mDocs = filteredDocs.filter(
        (d) => d.docDate >= mStart && d.docDate <= mEnd
      );
      const calc = getMonthlyWeeklyBreakdown(year, m, mDocs, customHolidays);
      workingDays += calc.monthTotalWorkingDays;
      holidays += calc.monthTotalHolidays;
      weekends += calc.monthTotalWeekends;
      return {
        month: m,
        workingDays: calc.monthTotalWorkingDays,
        holidays: calc.monthTotalHolidays,
        incoming: mDocs.filter((d) => d.flowType === 'incoming').length,
        outgoing: mDocs.filter((d) => d.flowType === 'outgoing').length,
        completed: mDocs.filter(
          (d) => d.status === 'completed' || d.status === 'archived'
        ).length,
        total: mDocs.length,
      };
    });

    return {
      filteredDocs,
      workingDays,
      holidays,
      weekends,
      monthlyBreakdowns,
      activeWeek: null,
    };
  }, [
    periodType,
    periodMonths,
    year,
    documents,
    customHolidays,
    weeklyBreakdownForSelectedMonth,
    selectedWeek,
  ]);

  const incomingCount = reportData.filteredDocs.filter(
    (d) => d.flowType === 'incoming'
  ).length;
  const outgoingCount = reportData.filteredDocs.filter(
    (d) => d.flowType === 'outgoing'
  ).length;
  const completedCount = reportData.filteredDocs.filter(
    (d) => d.status === 'completed' || d.status === 'archived'
  ).length;
  const totalCount = reportData.filteredDocs.length;
  const completionRate =
    totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const periodHeading = useMemo(() => {
    const mName = lang === 'km' ? KHMER_MONTHS[month - 1] : ENGLISH_MONTHS[month - 1];
    switch (periodType) {
      case 'weekly':
        return lang === 'km'
          ? `របាយការណ៍ប្រចាំសប្តាហ៍ទី ${reportData.activeWeek?.weekNumber ?? selectedWeek} ខែ${mName} ឆ្នាំ ${year}`
          : `Weekly Report — Week ${reportData.activeWeek?.weekNumber ?? selectedWeek}, ${mName} ${year}`;
      case 'monthly':
        return lang === 'km'
          ? `របាយការណ៍ប្រចាំខែ${mName} ឆ្នាំ ${year}`
          : `Monthly Report — ${mName} ${year}`;
      case 'quarterly':
        return lang === 'km'
          ? `របាយការណ៍ប្រចាំត្រីមាសទី ${quarter} ឆ្នាំ ${year}`
          : `Quarterly Report — Q${quarter} ${year}`;
      case 'semester':
        return lang === 'km'
          ? `របាយការណ៍ប្រចាំឆមាសទី ${semester} ឆ្នាំ ${year}`
          : `Semi-Annual Report — H${semester} ${year}`;
      case 'nine_month':
        return lang === 'km'
          ? `របាយការណ៍ណព្វមាស (៩ខែ) ឆ្នាំ ${year}`
          : `9-Month Report — Jan–Sep ${year}`;
      case 'annual':
        return lang === 'km'
          ? `របាយការណ៍ប្រចាំឆ្នាំ ${year}`
          : `Annual Report — ${year}`;
    }
  }, [periodType, lang, month, year, quarter, semester, selectedWeek, reportData.activeWeek]);

  const exportCsv = () => {
    const headers = [
      t(lang, 'registryNumber'),
      t(lang, 'letterNumber'),
      t(lang, 'flowType'),
      t(lang, 'docTitle'),
      t(lang, 'source'),
      t(lang, 'sourceDocDate'),
      t(lang, 'docDate'),
      t(lang, 'status'),
      t(lang, 'assignedTo'),
    ];
    const rows = reportData.filteredDocs.map((d) => [
      d.registryNumber,
      d.letterNumber,
      t(lang, d.flowType),
      d.title,
      d.source,
      d.sourceDocDate || '',
      d.docDate,
      getStatusLabel(lang, d.status),
      d.assignedTo || '',
    ]);
    const csvLines = [headers, ...rows]
      .map((row) =>
        row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')
      )
      .join('\n');

    const blob = new Blob(['\uFEFF' + csvLines], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `MCS-Report-${periodType}-${year}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const periodTabs: Array<{ id: ReportPeriodType; label: string }> = [
    { id: 'weekly', label: t(lang, 'weeklyReport') },
    { id: 'monthly', label: t(lang, 'monthlyReport') },
    { id: 'quarterly', label: t(lang, 'quarterlyReport') },
    { id: 'semester', label: t(lang, 'semesterReport') },
    { id: 'nine_month', label: t(lang, 'nineMonthReport') },
    { id: 'annual', label: t(lang, 'annualReport') },
  ];

  return (
    <div className="space-y-6">
      {/* Controls (Hidden when printing) */}
      <div className="no-print space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-stone-900">
              {t(lang, 'secReports')}
            </h1>
            <p className="text-sm text-stone-500 mt-0.5">
              {lang === 'km'
                ? 'បោះពុម្ពរបាយការណ៍តាមកាលកំណត់ ប្រចាំសប្តាហ៍ ខែ ត្រីមាស ឆមាស ណព្វមាស និងប្រចាំឆ្នាំ'
                : 'Generate and print official weekly, monthly, quarterly, semi-annual, 9-month, and annual reports'}
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={exportCsv}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-stone-200 bg-white hover:bg-stone-50 text-stone-700 text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>{t(lang, 'exportCsv')}</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>{t(lang, 'printReport')}</span>
            </button>
          </div>
        </div>

        {/* Period Tabs + Sub-Selectors */}
        <div className="bg-white border border-stone-200 rounded-2xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap gap-1 p-1 bg-stone-100 rounded-xl">
            {periodTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setPeriodType(tab.id)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                  periodType === tab.id
                    ? 'bg-white text-[#9A3412] shadow-xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
              className="px-3 py-2 text-xs font-mono-tabular font-semibold bg-stone-50 border border-stone-200 rounded-xl"
            >
              {yearsRange.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>

            {(periodType === 'weekly' || periodType === 'monthly') && (
              <select
                value={month}
                onChange={(e) => setMonth(Number(e.target.value))}
                className="px-3 py-2 text-xs font-semibold bg-stone-50 border border-stone-200 rounded-xl"
              >
                {(lang === 'km' ? KHMER_MONTHS : ENGLISH_MONTHS).map((mLabel, i) => (
                  <option key={mLabel} value={i + 1}>
                    {mLabel}
                  </option>
                ))}
              </select>
            )}

            {periodType === 'weekly' && (
              <select
                value={selectedWeek}
                onChange={(e) => setSelectedWeek(Number(e.target.value))}
                className="px-3 py-2 text-xs font-semibold bg-stone-50 border border-stone-200 rounded-xl"
              >
                {weeklyBreakdownForSelectedMonth.weeks.map((w) => (
                  <option key={w.weekNumber} value={w.weekNumber}>
                    {lang === 'km'
                      ? `សប្តាហ៍ទី ${w.weekNumber} (${w.startDate} - ${w.endDate})`
                      : `Week ${w.weekNumber} (${w.startDate} - ${w.endDate})`}
                  </option>
                ))}
              </select>
            )}

            {periodType === 'quarterly' && (
              <select
                value={quarter}
                onChange={(e) => setQuarter(Number(e.target.value))}
                className="px-3 py-2 text-xs font-semibold bg-stone-50 border border-stone-200 rounded-xl"
              >
                {[1, 2, 3, 4].map((q) => (
                  <option key={q} value={q}>
                    {lang === 'km' ? `ត្រីមាសទី ${q}` : `Quarter ${q}`}
                  </option>
                ))}
              </select>
            )}

            {periodType === 'semester' && (
              <select
                value={semester}
                onChange={(e) => setSemester(Number(e.target.value))}
                className="px-3 py-2 text-xs font-semibold bg-stone-50 border border-stone-200 rounded-xl"
              >
                <option value={1}>{lang === 'km' ? 'ឆមាសទី ១ (មករា-មិថុនា)' : 'H1 (Jan-Jun)'}</option>
                <option value={2}>{lang === 'km' ? 'ឆមាសទី ២ (កក្កដា-ធ្នូ)' : 'H2 (Jul-Dec)'}</option>
              </select>
            )}
          </div>
        </div>
      </div>

      {/* Printable Official Report Paper */}
      <div className="bg-white border border-stone-200 rounded-2xl p-6 sm:p-10 print:border-none print:p-0 print:rounded-none">
        {/* Official Ministry Header */}
        <div className="text-center mb-6 pb-5 border-b border-stone-200">
          <div className="text-sm font-bold text-stone-900">
            ព្រះរាជាណាចក្រកម្ពុជា
          </div>
          <div className="text-xs font-semibold text-stone-700 mt-0.5">
            ជាតិ សាសនា ព្រះមហាក្សត្រ
          </div>
          <div className="mt-4 flex flex-col sm:flex-row sm:items-end justify-between text-left gap-2">
            <div>
              <div className="text-sm font-bold text-[#9A3412]">
                {lang === 'km' ? settings.ministryNameKm : settings.ministryNameEn}
              </div>
              <div className="text-xs font-medium text-stone-600">
                {lang === 'km' ? settings.departmentNameKm : settings.departmentNameEn}
              </div>
            </div>
            <div className="text-xs text-stone-500 font-mono-tabular">
              {lang === 'km' ? 'កាលបរិច្ឆេទបោះពុម្ព៖ ' : 'Generated: '}
              {now.toISOString().slice(0, 10)}
            </div>
          </div>

          <h2 className="text-lg sm:text-xl font-bold text-stone-900 mt-5">
            {periodHeading}
          </h2>
          {reportData.activeWeek && (
            <p className="text-xs text-stone-600 mt-1 font-mono-tabular">
              {reportData.activeWeek.startDate} — {reportData.activeWeek.endDate}
            </p>
          )}
        </div>

        {/* Summary KPI Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-7 print:grid-cols-6">
          <div className="p-3 rounded-xl bg-stone-50 border border-stone-200">
            <div className="text-[11px] text-stone-500">{t(lang, 'totalDocs')}</div>
            <div className="text-lg font-bold font-mono-tabular text-stone-900 mt-0.5">
              {totalCount}
            </div>
          </div>
          <div className="p-3 rounded-xl bg-stone-50 border border-stone-200">
            <div className="text-[11px] text-stone-500">{t(lang, 'incoming')}</div>
            <div className="text-lg font-bold font-mono-tabular text-emerald-700 mt-0.5">
              {incomingCount}
            </div>
          </div>
          <div className="p-3 rounded-xl bg-stone-50 border border-stone-200">
            <div className="text-[11px] text-stone-500">{t(lang, 'outgoing')}</div>
            <div className="text-lg font-bold font-mono-tabular text-[#C2410C] mt-0.5">
              {outgoingCount}
            </div>
          </div>
          <div className="p-3 rounded-xl bg-stone-50 border border-stone-200">
            <div className="text-[11px] text-stone-500">{t(lang, 'completionRate')}</div>
            <div className="text-lg font-bold font-mono-tabular text-stone-900 mt-0.5">
              {completionRate}%
            </div>
          </div>
          <div className="p-3 rounded-xl bg-stone-50 border border-stone-200">
            <div className="text-[11px] text-stone-500">{t(lang, 'workingDays')}</div>
            <div className="text-lg font-bold font-mono-tabular text-[#9A3412] mt-0.5">
              {reportData.workingDays}
            </div>
          </div>
          <div className="p-3 rounded-xl bg-stone-50 border border-stone-200">
            <div className="text-[11px] text-stone-500">{t(lang, 'holidaysCount')}</div>
            <div className="text-lg font-bold font-mono-tabular text-stone-800 mt-0.5">
              {reportData.holidays}
            </div>
          </div>
        </div>

        {/* Monthly Breakdown (for multi-month reports) */}
        {reportData.monthlyBreakdowns.length > 1 && (
          <div className="mb-8 print-break-inside-avoid">
            <h3 className="text-sm font-bold text-stone-900 mb-3">
              {lang === 'km' ? 'សង្ខេបតាមខែនីមួយៗ' : 'Monthly Breakdown'}
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse border border-stone-200 text-xs">
                <thead>
                  <tr className="bg-stone-50 text-stone-600">
                    <th className="p-2.5 border border-stone-200">
                      {lang === 'km' ? 'ខែ' : 'Month'}
                    </th>
                    <th className="p-2.5 border border-stone-200 text-right">
                      {t(lang, 'workingDays')}
                    </th>
                    <th className="p-2.5 border border-stone-200 text-right">
                      {t(lang, 'holidaysCount')}
                    </th>
                    <th className="p-2.5 border border-stone-200 text-right">
                      {t(lang, 'incoming')}
                    </th>
                    <th className="p-2.5 border border-stone-200 text-right">
                      {t(lang, 'outgoing')}
                    </th>
                    <th className="p-2.5 border border-stone-200 text-right">
                      {lang === 'km' ? 'បញ្ចប់លិខិត' : 'Completed'}
                    </th>
                    <th className="p-2.5 border border-stone-200 text-right">
                      {t(lang, 'totalDocs')}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {reportData.monthlyBreakdowns.map((mb) => (
                    <tr key={mb.month}>
                      <td className="p-2.5 border border-stone-200 font-medium">
                        {lang === 'km'
                          ? KHMER_MONTHS[mb.month - 1]
                          : ENGLISH_MONTHS[mb.month - 1]}
                      </td>
                      <td className="p-2.5 border border-stone-200 text-right font-mono-tabular">
                        {mb.workingDays}
                      </td>
                      <td className="p-2.5 border border-stone-200 text-right font-mono-tabular">
                        {mb.holidays}
                      </td>
                      <td className="p-2.5 border border-stone-200 text-right font-mono-tabular">
                        {mb.incoming}
                      </td>
                      <td className="p-2.5 border border-stone-200 text-right font-mono-tabular">
                        {mb.outgoing}
                      </td>
                      <td className="p-2.5 border border-stone-200 text-right font-mono-tabular">
                        {mb.completed}
                      </td>
                      <td className="p-2.5 border border-stone-200 text-right font-mono-tabular font-bold">
                        {mb.total}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Full Document Table for Period */}
        <div>
          <h3 className="text-sm font-bold text-stone-900 mb-3">
            {lang === 'km'
              ? `បញ្ជីឯកសារលម្អិត (${totalCount})`
              : `Detailed Document Register (${totalCount})`}
          </h3>
          {reportData.filteredDocs.length === 0 ? (
            <div className="p-8 text-center border border-stone-200 rounded-xl text-xs text-stone-500">
              {lang === 'km'
                ? 'មិនមានឯកសារក្នុងកំឡុងពេលដែលបានជ្រើសរើសនេះទេ។'
                : 'No documents recorded in the selected reporting period.'}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse border border-stone-200 text-xs">
                <thead>
                  <tr className="bg-stone-50 text-stone-600">
                    <th className="p-2.5 border border-stone-200">#</th>
                    <th className="p-2.5 border border-stone-200">{t(lang, 'registryNumber')}</th>
                    <th className="p-2.5 border border-stone-200">{t(lang, 'letterNumber')}</th>
                    <th className="p-2.5 border border-stone-200">{t(lang, 'flowType')}</th>
                    <th className="p-2.5 border border-stone-200">{t(lang, 'docTitle')}</th>
                    <th className="p-2.5 border border-stone-200">{t(lang, 'source')}</th>
                    <th className="p-2.5 border border-stone-200">{t(lang, 'docDate')}</th>
                    <th className="p-2.5 border border-stone-200">{t(lang, 'status')}</th>
                  </tr>
                </thead>
                <tbody>
                  {reportData.filteredDocs.map((d, idx) => (
                    <tr key={d.id}>
                      <td className="p-2.5 border border-stone-200 font-mono-tabular">
                        {idx + 1}
                      </td>
                      <td className="p-2.5 border border-stone-200 font-mono-tabular font-semibold">
                        {d.registryNumber}
                      </td>
                      <td className="p-2.5 border border-stone-200 font-mono-tabular">
                        {d.letterNumber}
                      </td>
                      <td className="p-2.5 border border-stone-200">
                        {t(lang, d.flowType)}
                      </td>
                      <td className="p-2.5 border border-stone-200">{d.title}</td>
                      <td className="p-2.5 border border-stone-200">
                        <div>{d.source}</div>
                        {d.sourceDocDate && (
                          <div className="font-mono-tabular text-[10px] text-stone-500">
                            {d.sourceDocDate}
                          </div>
                        )}
                      </td>
                      <td className="p-2.5 border border-stone-200 font-mono-tabular whitespace-nowrap">
                        {d.docDate}
                      </td>
                      <td className="p-2.5 border border-stone-200">
                        {getStatusLabel(lang, d.status)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Official Signature Block */}
        <div className="mt-10 pt-6 grid grid-cols-2 gap-8 text-center text-xs text-stone-700 print-break-inside-avoid">
          <div>
            <div className="font-semibold">
              {lang === 'km' ? 'អ្នករៀបចំរបាយការណ៍' : 'Prepared By'}
            </div>
            <div className="mt-12 font-semibold text-stone-900">{currentUserName}</div>
          </div>
          <div>
            <div className="font-semibold">
              {lang === 'km' ? 'ប្រធាននាយកដ្ឋាន / ថ្នាក់ដឹកនាំពិនិត្យ' : 'Approved By Department Director'}
            </div>
            <div className="mt-12 text-stone-400">
              {lang === 'km' ? '(ហត្ថលេខា និងត្រា)' : '(Signature & Official Seal)'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
