import { CustomHoliday, DocumentRecord } from '../types';

export interface HolidayItem {
  date: string; // YYYY-MM-DD
  nameKm: string;
  nameEn: string;
  type: 'public' | 'department';
  isCustom?: boolean;
  id?: string;
}

// Fixed annual Cambodian Public Holidays
const FIXED_HOLIDAYS: Array<{ month: number; day: number; nameKm: string; nameEn: string }> = [
  { month: 1, day: 1, nameKm: 'ទិវាចូលឆ្នាំសកល', nameEn: 'International New Year Day' },
  { month: 1, day: 7, nameKm: 'ទិវាជ័យជម្នះលើរបបប្រល័យពូជសាសន៍', nameEn: 'Victory over Genocide Day' },
  { month: 3, day: 8, nameKm: 'ទិវាអន្តរជាតិនារី', nameEn: "International Women's Day" },
  { month: 4, day: 14, nameKm: 'ពិធីបុណ្យចូលឆ្នាំថ្មី ប្រពៃណីជាតិ (ថ្ងៃទី១)', nameEn: 'Khmer New Year (Day 1)' },
  { month: 4, day: 15, nameKm: 'ពិធីបុណ្យចូលឆ្នាំថ្មី ប្រពៃណីជាតិ (ថ្ងៃទី២)', nameEn: 'Khmer New Year (Day 2)' },
  { month: 4, day: 16, nameKm: 'ពិធីបុណ្យចូលឆ្នាំថ្មី ប្រពៃណីជាតិ (ថ្ងៃទី៣)', nameEn: 'Khmer New Year (Day 3)' },
  { month: 5, day: 1, nameKm: 'ទិវាពលកម្មអន្តរជាតិ', nameEn: 'International Labor Day' },
  { month: 5, day: 14, nameKm: 'ព្រះរាជពិធីបុណ្យចម្រើនព្រះជន្ម ព្រះករុណា ព្រះមហាក្សត្រ', nameEn: "King Norodom Sihamoni's Birthday" },
  { month: 6, day: 18, nameKm: 'ព្រះរាជពិធីបុណ្យចម្រើនព្រះជន្ម ព្រះមហាក្សត្រី', nameEn: "Queen Mother's Birthday" },
  { month: 9, day: 24, nameKm: 'ទិវាប្រកាសរដ្ឋធម្មនុញ្ញ', nameEn: 'Constitutional Day' },
  { month: 10, day: 15, nameKm: 'ទិវាប្រារព្ធពិធីគោរពព្រះវិញ្ញាណក្ខន្ធ ព្រះបរមរតនកោដ្ឋ', nameEn: 'Commemoration Day of King Father' },
  { month: 10, day: 29, nameKm: 'ព្រះរាជពិធីគ្រងព្រះបរមសិរីរាជ្យសម្បត្តិ', nameEn: 'Coronation Day of HM King Sihamoni' },
  { month: 11, day: 9, nameKm: 'ទិវាបុណ្យឯករាជ្យជាតិ', nameEn: 'Independence Day' },
  { month: 12, day: 29, nameKm: 'ទិវាសន្តិភាពនៅកម្ពុជា', nameEn: 'Peace Day in Cambodia' },
];

// Lunar-based Cambodian Public Holidays (2024 - 2030)
const LUNAR_HOLIDAYS_BY_YEAR: Record<number, Array<{ date: string; nameKm: string; nameEn: string }>> = {
  2024: [
    { date: '2024-02-24', nameKm: 'ពិធីបុណ្យមាឃបូជា', nameEn: 'Meak Bochea Day' },
    { date: '2024-04-13', nameKm: 'ពិធីបុណ្យចូលឆ្នាំថ្មី (មហាសង្ក្រាន្ត)', nameEn: 'Khmer New Year Eve' },
    { date: '2024-05-22', nameKm: 'ពិធីបុណ្យវិសាខបូជា', nameEn: 'Visak Bochea Day' },
    { date: '2024-05-26', nameKm: 'ព្រះរាជពិធីច្រត់ព្រះនង្គ័ល', nameEn: 'Royal Ploughing Ceremony' },
    { date: '2024-10-01', nameKm: 'ពិធីបុណ្យភ្ជុំបិណ្ឌ (ថ្ងៃទី១)', nameEn: 'Pchum Ben (Day 1)' },
    { date: '2024-10-02', nameKm: 'ពិធីបុណ្យភ្ជុំបិណ្ឌ (ថ្ងៃទី២)', nameEn: 'Pchum Ben (Day 2)' },
    { date: '2024-10-03', nameKm: 'ពិធីបុណ្យភ្ជុំបិណ្ឌ (ថ្ងៃទី៣)', nameEn: 'Pchum Ben (Day 3)' },
    { date: '2024-11-14', nameKm: 'ព្រះរាជពិធីបុណ្យអុំទូក (ថ្ងៃទី១)', nameEn: 'Water Festival (Day 1)' },
    { date: '2024-11-15', nameKm: 'ព្រះរាជពិធីបុណ្យអុំទូក (ថ្ងៃទី២)', nameEn: 'Water Festival (Day 2)' },
    { date: '2024-11-16', nameKm: 'ព្រះរាជពិធីបុណ្យអុំទូក (ថ្ងៃទី៣)', nameEn: 'Water Festival (Day 3)' },
  ],
  2025: [
    { date: '2025-02-12', nameKm: 'ពិធីបុណ្យមាឃបូជា', nameEn: 'Meak Bochea Day' },
    { date: '2025-05-11', nameKm: 'ពិធីបុណ្យវិសាខបូជា', nameEn: 'Visak Bochea Day' },
    { date: '2025-05-15', nameKm: 'ព្រះរាជពិធីច្រត់ព្រះនង្គ័ល', nameEn: 'Royal Ploughing Ceremony' },
    { date: '2025-09-21', nameKm: 'ពិធីបុណ្យភ្ជុំបិណ្ឌ (ថ្ងៃទី១)', nameEn: 'Pchum Ben (Day 1)' },
    { date: '2025-09-22', nameKm: 'ពិធីបុណ្យភ្ជុំបិណ្ឌ (ថ្ងៃទី២)', nameEn: 'Pchum Ben (Day 2)' },
    { date: '2025-09-23', nameKm: 'ពិធីបុណ្យភ្ជុំបិណ្ឌ (ថ្ងៃទី៣)', nameEn: 'Pchum Ben (Day 3)' },
    { date: '2025-11-04', nameKm: 'ព្រះរាជពិធីបុណ្យអុំទូក (ថ្ងៃទី១)', nameEn: 'Water Festival (Day 1)' },
    { date: '2025-11-05', nameKm: 'ព្រះរាជពិធីបុណ្យអុំទូក (ថ្ងៃទី២)', nameEn: 'Water Festival (Day 2)' },
    { date: '2025-11-06', nameKm: 'ព្រះរាជពិធីបុណ្យអុំទូក (ថ្ងៃទី៣)', nameEn: 'Water Festival (Day 3)' },
  ],
  2026: [
    { date: '2026-02-02', nameKm: 'ពិធីបុណ្យមាឃបូជា', nameEn: 'Meak Bochea Day' },
    { date: '2026-05-01', nameKm: 'ពិធីបុណ្យវិសាខបូជា', nameEn: 'Visak Bochea Day' },
    { date: '2026-05-05', nameKm: 'ព្រះរាជពិធីច្រត់ព្រះនង្គ័ល', nameEn: 'Royal Ploughing Ceremony' },
    { date: '2026-10-09', nameKm: 'ពិធីបុណ្យភ្ជុំបិណ្ឌ (ថ្ងៃទី១)', nameEn: 'Pchum Ben (Day 1)' },
    { date: '2026-10-10', nameKm: 'ពិធីបុណ្យភ្ជុំបិណ្ឌ (ថ្ងៃទី២)', nameEn: 'Pchum Ben (Day 2)' },
    { date: '2026-10-11', nameKm: 'ពិធីបុណ្យភ្ជុំបិណ្ឌ (ថ្ងៃទី៣)', nameEn: 'Pchum Ben (Day 3)' },
    { date: '2026-11-23', nameKm: 'ព្រះរាជពិធីបុណ្យអុំទូក (ថ្ងៃទី១)', nameEn: 'Water Festival (Day 1)' },
    { date: '2026-11-24', nameKm: 'ព្រះរាជពិធីបុណ្យអុំទូក (ថ្ងៃទី២)', nameEn: 'Water Festival (Day 2)' },
    { date: '2026-11-25', nameKm: 'ព្រះរាជពិធីបុណ្យអុំទូក (ថ្ងៃទី៣)', nameEn: 'Water Festival (Day 3)' },
  ],
  2027: [
    { date: '2027-02-20', nameKm: 'ពិធីបុណ្យមាឃបូជា', nameEn: 'Meak Bochea Day' },
    { date: '2027-05-20', nameKm: 'ពិធីបុណ្យវិសាខបូជា', nameEn: 'Visak Bochea Day' },
    { date: '2027-05-24', nameKm: 'ព្រះរាជពិធីច្រត់ព្រះនង្គ័ល', nameEn: 'Royal Ploughing Ceremony' },
    { date: '2027-09-29', nameKm: 'ពិធីបុណ្យភ្ជុំបិណ្ឌ (ថ្ងៃទី១)', nameEn: 'Pchum Ben (Day 1)' },
    { date: '2027-09-30', nameKm: 'ពិធីបុណ្យភ្ជុំបិណ្ឌ (ថ្ងៃទី២)', nameEn: 'Pchum Ben (Day 2)' },
    { date: '2027-10-01', nameKm: 'ពិធីបុណ្យភ្ជុំបិណ្ឌ (ថ្ងៃទី៣)', nameEn: 'Pchum Ben (Day 3)' },
    { date: '2027-11-12', nameKm: 'ព្រះរាជពិធីបុណ្យអុំទូក (ថ្ងៃទី១)', nameEn: 'Water Festival (Day 1)' },
    { date: '2027-11-13', nameKm: 'ព្រះរាជពិធីបុណ្យអុំទូក (ថ្ងៃទី២)', nameEn: 'Water Festival (Day 2)' },
    { date: '2027-11-14', nameKm: 'ព្រះរាជពិធីបុណ្យអុំទូក (ថ្ងៃទី៣)', nameEn: 'Water Festival (Day 3)' },
  ],
  2028: [
    { date: '2028-02-10', nameKm: 'ពិធីបុណ្យមាឃបូជា', nameEn: 'Meak Bochea Day' },
    { date: '2028-04-13', nameKm: 'ពិធីបុណ្យចូលឆ្នាំថ្មី (មហាសង្ក្រាន្ត)', nameEn: 'Khmer New Year Eve' },
    { date: '2028-05-08', nameKm: 'ពិធីបុណ្យវិសាខបូជា', nameEn: 'Visak Bochea Day' },
    { date: '2028-05-12', nameKm: 'ព្រះរាជពិធីច្រត់ព្រះនង្គ័ល', nameEn: 'Royal Ploughing Ceremony' },
    { date: '2028-09-17', nameKm: 'ពិធីបុណ្យភ្ជុំបិណ្ឌ (ថ្ងៃទី១)', nameEn: 'Pchum Ben (Day 1)' },
    { date: '2028-09-18', nameKm: 'ពិធីបុណ្យភ្ជុំបិណ្ឌ (ថ្ងៃទី២)', nameEn: 'Pchum Ben (Day 2)' },
    { date: '2028-09-19', nameKm: 'ពិធីបុណ្យភ្ជុំបិណ្ឌ (ថ្ងៃទី៣)', nameEn: 'Pchum Ben (Day 3)' },
    { date: '2028-11-01', nameKm: 'ព្រះរាជពិធីបុណ្យអុំទូក (ថ្ងៃទី១)', nameEn: 'Water Festival (Day 1)' },
    { date: '2028-11-02', nameKm: 'ព្រះរាជពិធីបុណ្យអុំទូក (ថ្ងៃទី២)', nameEn: 'Water Festival (Day 2)' },
    { date: '2028-11-03', nameKm: 'ព្រះរាជពិធីបុណ្យអុំទូក (ថ្ងៃទី៣)', nameEn: 'Water Festival (Day 3)' },
  ],
  2029: [
    { date: '2029-01-29', nameKm: 'ពិធីបុណ្យមាឃបូជា', nameEn: 'Meak Bochea Day' },
    { date: '2029-05-27', nameKm: 'ពិធីបុណ្យវិសាខបូជា', nameEn: 'Visak Bochea Day' },
    { date: '2029-05-31', nameKm: 'ព្រះរាជពិធីច្រត់ព្រះនង្គ័ល', nameEn: 'Royal Ploughing Ceremony' },
    { date: '2029-10-06', nameKm: 'ពិធីបុណ្យភ្ជុំបិណ្ឌ (ថ្ងៃទី១)', nameEn: 'Pchum Ben (Day 1)' },
    { date: '2029-10-07', nameKm: 'ពិធីបុណ្យភ្ជុំបិណ្ឌ (ថ្ងៃទី២)', nameEn: 'Pchum Ben (Day 2)' },
    { date: '2029-10-08', nameKm: 'ពិធីបុណ្យភ្ជុំបិណ្ឌ (ថ្ងៃទី៣)', nameEn: 'Pchum Ben (Day 3)' },
    { date: '2029-11-19', nameKm: 'ព្រះរាជពិធីបុណ្យអុំទូក (ថ្ងៃទី១)', nameEn: 'Water Festival (Day 1)' },
    { date: '2029-11-20', nameKm: 'ព្រះរាជពិធីបុណ្យអុំទូក (ថ្ងៃទី២)', nameEn: 'Water Festival (Day 2)' },
    { date: '2029-11-21', nameKm: 'ព្រះរាជពិធីបុណ្យអុំទូក (ថ្ងៃទី៣)', nameEn: 'Water Festival (Day 3)' },
  ],
  2030: [
    { date: '2030-02-17', nameKm: 'ពិធីបុណ្យមាឃបូជា', nameEn: 'Meak Bochea Day' },
    { date: '2030-05-16', nameKm: 'ពិធីបុណ្យវិសាខបូជា', nameEn: 'Visak Bochea Day' },
    { date: '2030-05-20', nameKm: 'ព្រះរាជពិធីច្រត់ព្រះនង្គ័ល', nameEn: 'Royal Ploughing Ceremony' },
    { date: '2030-09-25', nameKm: 'ពិធីបុណ្យភ្ជុំបិណ្ឌ (ថ្ងៃទី១)', nameEn: 'Pchum Ben (Day 1)' },
    { date: '2030-09-26', nameKm: 'ពិធីបុណ្យភ្ជុំបិណ្ឌ (ថ្ងៃទី២)', nameEn: 'Pchum Ben (Day 2)' },
    { date: '2030-09-27', nameKm: 'ពិធីបុណ្យភ្ជុំបិណ្ឌ (ថ្ងៃទី៣)', nameEn: 'Pchum Ben (Day 3)' },
    { date: '2030-11-08', nameKm: 'ព្រះរាជពិធីបុណ្យអុំទូក (ថ្ងៃទី១)', nameEn: 'Water Festival (Day 1)' },
    { date: '2030-11-09', nameKm: 'ព្រះរាជពិធីបុណ្យអុំទូក (ថ្ងៃទី២)', nameEn: 'Water Festival (Day 2)' },
    { date: '2030-11-10', nameKm: 'ព្រះរាជពិធីបុណ្យអុំទូក (ថ្ងៃទី៣)', nameEn: 'Water Festival (Day 3)' },
  ],
};

export function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export function formatIsoDate(year: number, month1Based: number, day: number): string {
  return `${year}-${pad2(month1Based)}-${pad2(day)}`;
}

export function getHolidaysForYear(year: number, customHolidays: CustomHoliday[] = []): HolidayItem[] {
  const fixed: HolidayItem[] = FIXED_HOLIDAYS.map((h) => ({
    date: formatIsoDate(year, h.month, h.day),
    nameKm: h.nameKm,
    nameEn: h.nameEn,
    type: 'public',
  }));

  const lunar: HolidayItem[] = (LUNAR_HOLIDAYS_BY_YEAR[year] ?? []).map((h) => ({
    date: h.date,
    nameKm: h.nameKm,
    nameEn: h.nameEn,
    type: 'public',
  }));

  const custom: HolidayItem[] = customHolidays
    .filter((c) => c.date.startsWith(`${year}-`))
    .map((c) => ({
      id: c.id,
      date: c.date,
      nameKm: c.nameKm,
      nameEn: c.nameEn,
      type: c.type,
      isCustom: true,
    }));

  const merged = [...fixed, ...lunar, ...custom];
  merged.sort((a, b) => a.date.localeCompare(b.date));
  return merged;
}

export interface WeekReportSummary {
  weekNumber: number;
  startDate: string;
  endDate: string;
  totalDays: number;
  workingDays: number;
  weekendDays: number;
  holidayCount: number;
  holidays: HolidayItem[];
  incomingCount: number;
  outgoingCount: number;
  completedCount: number;
  totalDocs: number;
  docs: DocumentRecord[];
}

export function getMonthlyWeeklyBreakdown(
  year: number,
  month1Based: number,
  documents: DocumentRecord[],
  customHolidays: CustomHoliday[] = []
): {
  weeks: WeekReportSummary[];
  monthTotalWorkingDays: number;
  monthTotalHolidays: number;
  monthTotalWeekends: number;
  monthHolidaysList: HolidayItem[];
} {
  const daysInMonth = new Date(year, month1Based, 0).getDate();
  const yearHolidays = getHolidaysForYear(year, customHolidays);
  const holidayMap = new Map<string, HolidayItem[]>();

  for (const h of yearHolidays) {
    const arr = holidayMap.get(h.date) ?? [];
    arr.push(h);
    holidayMap.set(h.date, arr);
  }

  const weeks: WeekReportSummary[] = [];
  let currentWeek: {
    days: string[];
    holidays: HolidayItem[];
    workingDays: number;
    weekendDays: number;
  } = { days: [], holidays: [], workingDays: 0, weekendDays: 0 };

  let monthTotalWorkingDays = 0;
  let monthTotalHolidays = 0;
  let monthTotalWeekends = 0;
  const monthHolidaysList: HolidayItem[] = [];

  for (let day = 1; day <= daysInMonth; day++) {
    const iso = formatIsoDate(year, month1Based, day);
    const dt = new Date(year, month1Based - 1, day);
    const dow = dt.getDay(); // 0=Sun, 6=Sat
    const isWeekend = dow === 0 || dow === 6;
    const dayHolidays = holidayMap.get(iso) ?? [];
    const isHoliday = dayHolidays.length > 0;

    currentWeek.days.push(iso);
    if (isHoliday) {
      currentWeek.holidays.push(...dayHolidays);
      monthHolidaysList.push(...dayHolidays);
      monthTotalHolidays += 1;
    }
    if (isWeekend) {
      currentWeek.weekendDays += 1;
      monthTotalWeekends += 1;
    }
    if (!isWeekend && !isHoliday) {
      currentWeek.workingDays += 1;
      monthTotalWorkingDays += 1;
    }

    // Close week on Sunday (dow === 0) or last day of month
    if (dow === 0 || day === daysInMonth) {
      const startDate = currentWeek.days[0];
      const endDate = currentWeek.days[currentWeek.days.length - 1];
      const weekDocs = documents.filter(
        (d) => d.docDate >= startDate && d.docDate <= endDate
      );
      weeks.push({
        weekNumber: weeks.length + 1,
        startDate,
        endDate,
        totalDays: currentWeek.days.length,
        workingDays: currentWeek.workingDays,
        weekendDays: currentWeek.weekendDays,
        holidayCount: new Set(currentWeek.holidays.map((h) => h.date)).size,
        holidays: currentWeek.holidays,
        incomingCount: weekDocs.filter((d) => d.flowType === 'incoming').length,
        outgoingCount: weekDocs.filter((d) => d.flowType === 'outgoing').length,
        completedCount: weekDocs.filter((d) => d.status === 'completed' || d.status === 'archived').length,
        totalDocs: weekDocs.length,
        docs: weekDocs,
      });
      currentWeek = { days: [], holidays: [], workingDays: 0, weekendDays: 0 };
    }
  }

  return {
    weeks,
    monthTotalWorkingDays,
    monthTotalHolidays,
    monthTotalWeekends,
    monthHolidaysList,
  };
}

export const KHMER_MONTHS = [
  'មករា',
  'កុម្ភៈ',
  'មីនា',
  'មេសា',
  'ឧសភា',
  'មិថុនា',
  'កក្កដា',
  'សីហា',
  'កញ្ញា',
  'តុលា',
  'វិច្ឆិកា',
  'ធ្នូ',
];

export const ENGLISH_MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export const KHMER_WEEKDAYS = ['ចន្ទ', 'អង្គារ', 'ពុធ', 'ព្រហស្បតិ៍', 'សុក្រ', 'សៅរ៍', 'អាទិត្យ'];
export const ENGLISH_WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export interface CurrentWeekInfo {
  mondayIso: string;
  sundayIso: string;
  workingDays: number;
  weekendDays: number;
  holidays: HolidayItem[];
}

export function getCurrentWeekInfo(
  referenceDate: Date = new Date(),
  customHolidays: CustomHoliday[] = []
): CurrentWeekInfo {
  const dt = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate()
  );
  const dow = dt.getDay(); // 0=Sun..6=Sat
  const diffToMon = (dow + 6) % 7;
  const monday = new Date(dt);
  monday.setDate(dt.getDate() - diffToMon);

  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);

  const yearsNeeded = Array.from(new Set([monday.getFullYear(), sunday.getFullYear()]));
  const allHolidays = yearsNeeded.flatMap((y) => getHolidaysForYear(y, customHolidays));
  const holidayMap = new Map<string, HolidayItem[]>();
  allHolidays.forEach((h) => {
    const arr = holidayMap.get(h.date) ?? [];
    arr.push(h);
    holidayMap.set(h.date, arr);
  });

  let workingDays = 0;
  let weekendDays = 0;
  const holidays: HolidayItem[] = [];

  for (let i = 0; i < 7; i++) {
    const cur = new Date(monday);
    cur.setDate(monday.getDate() + i);
    const iso = formatIsoDate(cur.getFullYear(), cur.getMonth() + 1, cur.getDate());
    const curDow = cur.getDay();
    const isWeekend = curDow === 0 || curDow === 6;
    const dayHols = holidayMap.get(iso) ?? [];

    if (dayHols.length > 0) holidays.push(...dayHols);
    if (isWeekend) weekendDays += 1;
    if (!isWeekend && dayHols.length === 0) workingDays += 1;
  }

  return {
    mondayIso: formatIsoDate(monday.getFullYear(), monday.getMonth() + 1, monday.getDate()),
    sundayIso: formatIsoDate(sunday.getFullYear(), sunday.getMonth() + 1, sunday.getDate()),
    workingDays,
    weekendDays,
    holidays,
  };
}

