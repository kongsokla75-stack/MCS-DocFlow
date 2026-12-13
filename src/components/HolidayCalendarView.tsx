import React, { useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Trash2,
  Calendar as CalendarIcon,
} from 'lucide-react';
import { CustomHoliday, DocumentRecord, Language, UserRole } from '../types';
import {
  ENGLISH_MONTHS,
  ENGLISH_WEEKDAYS,
  KHMER_MONTHS,
  KHMER_WEEKDAYS,
  formatIsoDate,
  getHolidaysForYear,
  getMonthlyWeeklyBreakdown,
} from '../data/cambodiaHolidays';
import { t, getStatusLabel } from '../i18n';

interface HolidayCalendarViewProps {
  lang: Language;
  documents: DocumentRecord[];
  customHolidays: CustomHoliday[];
  userRole: UserRole;
  onAddHoliday: (payload: {
    date: string;
    nameKm: string;
    nameEn: string;
    type: 'public' | 'department';
  }) => Promise<void>;
  onDeleteHoliday: (id: string) => Promise<void>;
  onQuickAddDocOnDate: (isoDate: string) => void;
}

export const HolidayCalendarView: React.FC<HolidayCalendarViewProps> = ({
  lang,
  documents,
  customHolidays,
  userRole,
  onAddHoliday,
  onDeleteHoliday,
  onQuickAddDocOnDate,
}) => {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1); // 1-12
  const [selectedDate, setSelectedDate] = useState<string>(
    now.toISOString().slice(0, 10)
  );

  // Custom holiday form state (Admin / Super Admin)
  const [holidayDate, setHolidayDate] = useState(now.toISOString().slice(0, 10));
  const [nameKm, setNameKm] = useState('');
  const [nameEn, setNameEn] = useState('');
  const [holidayType, setHolidayType] = useState<'public' | 'department'>('department');
  const [saving, setSaving] = useState(false);

  const canManageHolidays =
    userRole === 'super_admin' || userRole === 'admin' || userRole === 'manager';

  const yearHolidays = useMemo(
    () => getHolidaysForYear(year, customHolidays),
    [year, customHolidays]
  );

  const {
    weeks,
    monthTotalWorkingDays,
    monthTotalHolidays,
    monthTotalWeekends,
    monthHolidaysList,
  } = useMemo(
    () => getMonthlyWeeklyBreakdown(year, month, documents, customHolidays),
    [year, month, documents, customHolidays]
  );

  // Build Monday-first calendar cells
  const calendarCells = useMemo(() => {
    const daysInMonth = new Date(year, month, 0).getDate();
    const firstDow = new Date(year, month - 1, 1).getDay(); // 0=Sun..6=Sat
    const leadingBlanks = (firstDow + 6) % 7; // Convert to Mon=0..Sun=6
    const cells: Array<{ day: number | null; iso: string | null }> = [];
    for (let i = 0; i < leadingBlanks; i++) {
      cells.push({ day: null, iso: null });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push({ day: d, iso: formatIsoDate(year, month, d) });
    }
    while (cells.length % 7 !== 0) {
      cells.push({ day: null, iso: null });
    }
    return cells;
  }, [year, month]);

  const docsByDate = useMemo(() => {
    const map = new Map<string, DocumentRecord[]>();
    documents.forEach((doc) => {
      const list = map.get(doc.docDate) ?? [];
      list.push(doc);
      map.set(doc.docDate, list);
    });
    return map;
  }, [documents]);

  const holidaysByDate = useMemo(() => {
    const map = new Map<string, typeof yearHolidays>();
    yearHolidays.forEach((h) => {
      const list = map.get(h.date) ?? [];
      list.push(h);
      map.set(h.date, list);
    });
    return map;
  }, [yearHolidays]);

  const prevMonth = () => {
    if (month === 1) {
      setMonth(12);
      setYear((y) => y - 1);
    } else {
      setMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (month === 12) {
      setMonth(1);
      setYear((y) => y + 1);
    } else {
      setMonth((m) => m + 1);
    }
  };

  const handleAddHoliday = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!holidayDate || !nameKm.trim() || !nameEn.trim()) return;
    setSaving(true);
    try {
      await onAddHoliday({
        date: holidayDate,
        nameKm: nameKm.trim().slice(0, 160),
        nameEn: nameEn.trim().slice(0, 160),
        type: holidayType,
      });
      setNameKm('');
      setNameEn('');
    } finally {
      setSaving(false);
    }
  };

  const selectedDayDocs = docsByDate.get(selectedDate) ?? [];
  const selectedDayHolidays = holidaysByDate.get(selectedDate) ?? [];
  const yearsRange = Array.from({ length: 11 }, (_, i) => 2023 + i);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-stone-900">
            {t(lang, 'secCalendar')}
          </h1>
          <p className="text-sm text-stone-500 mt-0.5">
            {lang === 'km'
              ? 'ប្រតិទិនថ្ងៃធ្វើការ ថ្ងៃបុណ្យជាតិកម្ពុជា និងចរន្តឯកសារប្រចាំខែ-ឆ្នាំ'
              : 'Monthly & annual Cambodian public holiday calendar with working-day calculation'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={prevMonth}
            aria-label="Previous month"
            className="p-2 rounded-xl border border-stone-200 bg-white hover:bg-stone-50 text-stone-700 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <select
            value={month}
            onChange={(e) => setMonth(Number(e.target.value))}
            className="px-3 py-2 text-sm font-semibold bg-white border border-stone-200 rounded-xl focus:outline-none focus:border-[#EA580C]"
          >
            {(lang === 'km' ? KHMER_MONTHS : ENGLISH_MONTHS).map((label, idx) => (
              <option key={label} value={idx + 1}>
                {label}
              </option>
            ))}
          </select>

          <select
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
            className="px-3 py-2 text-sm font-mono-tabular font-semibold bg-white border border-stone-200 rounded-xl focus:outline-none focus:border-[#EA580C]"
          >
            {yearsRange.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={nextMonth}
            aria-label="Next month"
            className="p-2 rounded-xl border border-stone-200 bg-white hover:bg-stone-50 text-stone-700 cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-stone-200 rounded-2xl p-4">
          <div className="text-xs text-stone-500">{t(lang, 'workingDays')}</div>
          <div className="text-2xl font-bold text-[#9A3412] font-mono-tabular mt-1">
            {monthTotalWorkingDays}
          </div>
        </div>
        <div className="bg-white border border-stone-200 rounded-2xl p-4">
          <div className="text-xs text-stone-500">{t(lang, 'holidaysCount')}</div>
          <div className="text-2xl font-bold text-[#EA580C] font-mono-tabular mt-1">
            {monthTotalHolidays}
          </div>
        </div>
        <div className="bg-white border border-stone-200 rounded-2xl p-4">
          <div className="text-xs text-stone-500">{t(lang, 'weekendsCount')}</div>
          <div className="text-2xl font-bold text-stone-800 font-mono-tabular mt-1">
            {monthTotalWeekends}
          </div>
        </div>
        <div className="bg-white border border-stone-200 rounded-2xl p-4">
          <div className="text-xs text-stone-500">
            {lang === 'km' ? 'ឯកសារក្នុងខែនេះ' : 'Documents This Month'}
          </div>
          <div className="text-2xl font-bold text-stone-900 font-mono-tabular mt-1">
            {weeks.reduce((acc, w) => acc + w.totalDocs, 0)}
          </div>
        </div>
      </div>

      {/* Main Calendar + Day Inspector */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-8 bg-white border border-stone-200 rounded-2xl p-4 sm:p-5">
          <div className="grid grid-cols-7 gap-1 mb-2 text-center text-xs font-semibold text-stone-500">
            {(lang === 'km' ? KHMER_WEEKDAYS : ENGLISH_WEEKDAYS).map((wd, idx) => (
              <div
                key={wd}
                className={`py-2 ${idx >= 5 ? 'text-[#C2410C]' : ''}`}
              >
                {wd}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {calendarCells.map((cell, idx) => {
              if (!cell.day || !cell.iso) {
                return <div key={`empty-${idx}`} className="min-h-[76px] sm:min-h-[88px] rounded-xl bg-stone-50/40" />;
              }
              const dayHolidays = holidaysByDate.get(cell.iso) ?? [];
              const dayDocs = docsByDate.get(cell.iso) ?? [];
              const dow = new Date(year, month - 1, cell.day).getDay();
              const isWeekend = dow === 0 || dow === 6;
              const isHoliday = dayHolidays.length > 0;
              const isSelected = selectedDate === cell.iso;
              const isToday = cell.iso === now.toISOString().slice(0, 10);

              return (
                <button
                  key={cell.iso}
                  type="button"
                  onClick={() => setSelectedDate(cell.iso!)}
                  className={`min-h-[76px] sm:min-h-[88px] p-2 rounded-xl border text-left flex flex-col justify-between transition-all cursor-pointer ${
                    isSelected
                      ? 'border-[#EA580C] bg-orange-50/70'
                      : isHoliday
                      ? 'border-orange-200 bg-orange-50/35 hover:border-[#EA580C]/60'
                      : isWeekend
                      ? 'border-stone-100 bg-stone-50/70 hover:border-stone-300'
                      : 'border-stone-200/80 bg-white hover:border-[#EA580C]/50'
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <span
                      className={`text-xs font-mono-tabular font-semibold ${
                        isToday
                          ? 'px-1.5 py-0.5 rounded-md bg-[#EA580C] text-white'
                          : isHoliday || isWeekend
                          ? 'text-[#C2410C]'
                          : 'text-stone-800'
                      }`}
                    >
                      {cell.day}
                    </span>

                    {dayDocs.length > 0 && (
                      <span className="text-[11px] font-mono-tabular font-semibold text-stone-700">
                        {dayDocs.length}
                      </span>
                    )}
                  </div>

                  <div className="mt-1 space-y-0.5 overflow-hidden">
                    {dayHolidays.slice(0, 1).map((h, hIdx) => (
                      <div
                        key={hIdx}
                        className="text-[10px] leading-tight font-medium text-[#9A3412] line-clamp-2"
                        title={lang === 'km' ? h.nameKm : h.nameEn}
                      >
                        {lang === 'km' ? h.nameKm : h.nameEn}
                      </div>
                    ))}
                    {dayDocs.length > 0 && (
                      <div className="text-[10px] text-stone-500 truncate">
                        {lang === 'km'
                          ? `${dayDocs.length} ឯកសារ`
                          : `${dayDocs.length} doc(s)`}
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Day Inspector & Custom Holiday Form */}
        <div className="xl:col-span-4 space-y-5">
          <div className="bg-white border border-stone-200 rounded-2xl p-5">
            <div className="flex items-center justify-between gap-2 pb-3 mb-4 border-b border-stone-200">
              <div className="flex items-center gap-2">
                <CalendarIcon className="w-4 h-4 text-[#EA580C]" />
                <h2 className="text-sm font-bold font-mono-tabular text-stone-900">
                  {selectedDate}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onQuickAddDocOnDate(selectedDate)}
                className="text-xs font-semibold text-[#C2410C] hover:text-[#9A3412] cursor-pointer"
              >
                + {t(lang, 'addNewDoc')}
              </button>
            </div>

            {selectedDayHolidays.length > 0 && (
              <div className="mb-4 space-y-2">
                <div className="text-xs font-semibold text-[#9A3412]">
                  {lang === 'km' ? 'ថ្ងៃបុណ្យ / ថ្ងៃឈប់សម្រាក' : 'Public / Dept. Holiday'}
                </div>
                {selectedDayHolidays.map((h, i) => (
                  <div
                    key={`${h.date}-${i}`}
                    className="p-2.5 rounded-xl bg-orange-50/70 border border-orange-200 flex items-center justify-between gap-2 text-xs"
                  >
                    <span className="font-medium text-stone-900">
                      {lang === 'km' ? h.nameKm : h.nameEn}
                    </span>
                    {h.isCustom && h.id && canManageHolidays && (
                      <button
                        type="button"
                        onClick={() => void onDeleteHoliday(h.id!)}
                        className="text-stone-400 hover:text-red-600 p-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}

            <div>
              <div className="text-xs font-semibold text-stone-700 mb-2">
                {lang === 'km'
                  ? `ឯកសារចុះបញ្ជីថ្ងៃនេះ (${selectedDayDocs.length})`
                  : `Documents on this date (${selectedDayDocs.length})`}
              </div>
              {selectedDayDocs.length === 0 ? (
                <p className="text-xs text-stone-500 py-4">
                  {lang === 'km'
                    ? 'មិនមានឯកសារចុះបញ្ជីនៅថ្ងៃនេះទេ។'
                    : 'No documents registered on this date.'}
                </p>
              ) : (
                <ul className="space-y-2 max-h-[260px] overflow-y-auto">
                  {selectedDayDocs.map((d) => (
                    <li
                      key={d.id}
                      className="p-2.5 rounded-xl bg-stone-50 border border-stone-200/80 text-xs"
                    >
                      <div className="flex items-center justify-between font-mono-tabular text-[#9A3412] font-semibold">
                        <span>{d.registryNumber}</span>
                        <span>{t(lang, d.flowType)}</span>
                      </div>
                      <div className="font-medium text-stone-900 mt-1 line-clamp-2">
                        {d.title}
                      </div>
                      <div className="text-stone-500 mt-0.5">
                        {getStatusLabel(lang, d.status)}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {canManageHolidays && (
            <form
              onSubmit={handleAddHoliday}
              className="bg-white border border-stone-200 rounded-2xl p-5 space-y-3"
            >
              <h3 className="text-sm font-bold text-stone-900">
                {lang === 'km' ? 'បន្ថែមថ្ងៃបុណ្យ ឬថ្ងៃឈប់ពិសេស' : 'Add Custom Holiday'}
              </h3>
              <div>
                <label className="block text-xs font-medium text-stone-600 mb-1">
                  {lang === 'km' ? 'កាលបរិច្ឆេទ' : 'Date'}
                </label>
                <input
                  type="date"
                  required
                  value={holidayDate}
                  onChange={(e) => setHolidayDate(e.target.value)}
                  className="w-full px-3 py-2 text-xs font-mono-tabular bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:border-[#EA580C]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-600 mb-1">
                  {lang === 'km' ? 'ឈ្មោះថ្ងៃបុណ្យ (ខ្មែរ)' : 'Holiday Name (Khmer)'}
                </label>
                <input
                  type="text"
                  required
                  maxLength={160}
                  value={nameKm}
                  onChange={(e) => setNameKm(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:border-[#EA580C]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-600 mb-1">
                  {lang === 'km' ? 'ឈ្មោះថ្ងៃបុណ្យ (អង់គ្លេស)' : 'Holiday Name (English)'}
                </label>
                <input
                  type="text"
                  required
                  maxLength={160}
                  value={nameEn}
                  onChange={(e) => setNameEn(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:border-[#EA580C]"
                />
              </div>
              <div>
                <select
                  value={holidayType}
                  onChange={(e) => setHolidayType(e.target.value as 'public' | 'department')}
                  className="w-full px-3 py-2 text-xs bg-stone-50 border border-stone-200 rounded-xl"
                >
                  <option value="department">
                    {lang === 'km' ? 'ថ្ងៃឈប់ / កម្មវិធីនាយកដ្ឋាន' : 'Department Holiday'}
                  </option>
                  <option value="public">
                    {lang === 'km' ? 'ថ្ងៃបុណ្យជាតិ' : 'Public Holiday'}
                  </option>
                </select>
              </div>
              <button
                type="submit"
                disabled={saving}
                className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-4 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-semibold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{lang === 'km' ? 'បន្ថែមថ្ងៃបុណ្យ' : 'Add Holiday'}</span>
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Weekly Report Table factoring in Holidays for this Month & Year */}
      <div className="bg-white border border-stone-200 rounded-2xl p-5 sm:p-6">
        <div className="mb-4">
          <h2 className="text-base font-bold text-stone-900">
            {lang === 'km'
              ? `របាយការណ៍សប្តាហ៍ប្រចាំខែ ${KHMER_MONTHS[month - 1]} ${year} (គិតថ្ងៃបុណ្យ)`
              : `Weekly Report for ${ENGLISH_MONTHS[month - 1]} ${year} (Holiday-Adjusted)`}
          </h2>
          <p className="text-xs text-stone-500 mt-0.5">
            {monthHolidaysList.length > 0
              ? monthHolidaysList
                  .map((h) => `${h.date} ${lang === 'km' ? h.nameKm : h.nameEn}`)
                  .join(' · ')
              : lang === 'km'
              ? 'មិនមានថ្ងៃបុណ្យជាតិក្នុងខែនេះទេ'
              : 'No public holidays in this month'}
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-stone-200 text-xs font-semibold text-stone-500">
                <th className="py-2.5 pr-4">{lang === 'km' ? 'សប្តាហ៍' : 'Week'}</th>
                <th className="py-2.5 pr-4">{lang === 'km' ? 'ចន្លោះថ្ងៃ' : 'Date Span'}</th>
                <th className="py-2.5 pr-4 text-right">{t(lang, 'workingDays')}</th>
                <th className="py-2.5 pr-4 text-right">{t(lang, 'holidaysCount')}</th>
                <th className="py-2.5 pr-4 text-right">{t(lang, 'incoming')}</th>
                <th className="py-2.5 pr-4 text-right">{t(lang, 'outgoing')}</th>
                <th className="py-2.5 pr-4 text-right">{lang === 'km' ? 'បញ្ចប់លិខិត' : 'Completed'}</th>
                <th className="py-2.5 text-right">{t(lang, 'totalDocs')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 text-sm">
              {weeks.map((w) => (
                <tr key={w.weekNumber} className="hover:bg-stone-50/70">
                  <td className="py-3 pr-4 font-semibold text-stone-900">
                    {lang === 'km' ? `សប្តាហ៍ទី ${w.weekNumber}` : `Week ${w.weekNumber}`}
                  </td>
                  <td className="py-3 pr-4 font-mono-tabular text-xs text-stone-600">
                    {w.startDate} — {w.endDate}
                    {w.holidays.length > 0 && (
                      <div className="text-[11px] text-[#C2410C] font-sans mt-0.5">
                        {w.holidays.map((h) => (lang === 'km' ? h.nameKm : h.nameEn)).join(', ')}
                      </div>
                    )}
                  </td>
                  <td className="py-3 pr-4 text-right font-mono-tabular font-semibold text-[#9A3412]">
                    {w.workingDays}
                  </td>
                  <td className="py-3 pr-4 text-right font-mono-tabular text-stone-600">
                    {w.holidayCount}
                  </td>
                  <td className="py-3 pr-4 text-right font-mono-tabular">{w.incomingCount}</td>
                  <td className="py-3 pr-4 text-right font-mono-tabular">{w.outgoingCount}</td>
                  <td className="py-3 pr-4 text-right font-mono-tabular text-emerald-700 font-medium">
                    {w.completedCount}
                  </td>
                  <td className="py-3 text-right font-mono-tabular font-bold text-stone-900">
                    {w.totalDocs}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
