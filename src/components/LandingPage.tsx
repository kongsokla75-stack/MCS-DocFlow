import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  CalendarDays,
  FileCheck2,
  Printer,
  ShieldCheck,
  FileText,
  Lock,
  CheckCircle2,
  Clock,
  Layers,
} from 'lucide-react';
import { Language } from '../types';
<<<<<<< HEAD
import { t, TRACKING_STAGES } from '../i18n';
=======
import {
  t,
  DEPARTMENT_TRACKING_STAGES,
  MINISTRY_TRACKING_STAGES,
} from '../i18n';
>>>>>>> 1b68f2b (Update document tracking schema and deploy config)
import { Logo } from './Logo';
import {
  getMonthlyWeeklyBreakdown,
  getCurrentWeekInfo,
  KHMER_MONTHS,
  ENGLISH_MONTHS,
} from '../data/cambodiaHolidays';

interface LandingPageProps {
  lang: Language;
  isAuthenticated: boolean;
  onChangeLang: (lang: Language) => void;
  onGoSignIn: () => void;
  onGoDashboard: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  lang,
  isAuthenticated,
  onChangeLang,
  onGoSignIn,
  onGoDashboard,
}) => {
  const [imgError, setImgError] = useState(false);

  const now = new Date();
  const sampleYear = now.getFullYear();
  const sampleMonth = now.getMonth() + 1;
  const {
    weeks,
    monthTotalWorkingDays,
    monthTotalHolidays,
    monthHolidaysList,
  } = getMonthlyWeeklyBreakdown(sampleYear, sampleMonth, []);
  const currentWeek = getCurrentWeekInfo(now);

  const primaryAction = isAuthenticated ? onGoDashboard : onGoSignIn;
  const primaryActionLabel = isAuthenticated
    ? lang === 'km'
      ? 'ទៅកាន់ផ្ទាំងគ្រប់គ្រង'
      : 'Open Dashboard'
    : t(lang, 'signIn');

  const periodicTypes = [
    {
      km: 'ប្រចាំសប្តាហ៍',
      en: 'Weekly Report',
      descKm: 'តាមដានឯកសារក្នុងសប្តាហ៍នេះ និងគណនាថ្ងៃធ្វើការពិតប្រាកដដកថ្ងៃបុណ្យជាតិ។',
      descEn: 'Tracks weekly correspondence volume adjusted for public holidays.',
    },
    {
      km: 'ប្រចាំខែ',
      en: 'Monthly Report',
      descKm: 'បូកសរុបចរន្តឯកសារចេញចូលប្រចាំខែតាមប្រភព និងស្ថានភាពលិខិត។',
      descEn: 'Full monthly breakdown by source ministry, flow type, and status.',
    },
    {
      km: 'ត្រីមាស (Q1–Q4)',
      en: 'Quarterly Report',
      descKm: 'វាយតម្លៃប្រសិទ្ធភាពការងារនាយកដ្ឋានរៀងរាល់ ៣ ខែម្តង។',
      descEn: 'Three-month executive performance summary across all offices.',
    },
    {
      km: 'ឆមាស (H1–H2)',
      en: 'Semi-Annual Report',
      descKm: 'របាយការណ៍បូកសរុបលទ្ធផលការងាររយៈពេល ៦ ខែដើមឆ្នាំ និងចុងឆ្នាំ។',
      descEn: 'Half-year review comparing incoming intake and completion rates.',
    },
    {
      km: 'ណព្វមាស (៩ខែ)',
      en: '9-Month Report',
      descKm: 'សំយោគទិន្នន័យឯកសារ ៩ ខែដើមឆ្នាំសម្រាប់កិច្ចប្រជុំបូកសរុបក្រសួង។',
      descEn: 'Cumulative January–September report for ministry review.',
    },
    {
      km: 'ប្រចាំឆ្នាំ',
      en: 'Annual Report',
      descKm: 'បញ្ជីសារពើភណ្ឌឯកសារប្រចាំឆ្នាំពេញលេញជាមួយទម្រង់បោះពុម្ព A4 ផ្លូវការ។',
      descEn: 'Complete 12-month archive register formatted for official A4 printing.',
    },
  ];

  return (
    <div className="min-h-screen bg-[#FAF8F6] text-stone-900 flex flex-col">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-30 bg-[#FAF8F6]/90 backdrop-blur-md border-b border-stone-200/80">
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#EA580C] rounded-lg"
          >
            <Logo />
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-stone-600">
            <a
              href="#capabilities"
              className="hover:text-[#C2410C] transition-colors whitespace-nowrap shrink-0"
            >
              {t(lang, 'navCapabilities')}
            </a>
            <a
              href="#workflow"
              className="hover:text-[#C2410C] transition-colors whitespace-nowrap shrink-0"
            >
              {t(lang, 'navWorkflow')}
            </a>
            <a
              href="#calendar-preview"
              className="hover:text-[#C2410C] transition-colors whitespace-nowrap shrink-0"
            >
              {t(lang, 'navCalendar')}
            </a>
            <a
              href="#reports"
              className="hover:text-[#C2410C] transition-colors whitespace-nowrap shrink-0"
            >
              {t(lang, 'navReports')}
            </a>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={primaryAction}
              className="px-4 py-2 text-sm font-semibold text-white bg-[#EA580C] hover:bg-[#C2410C] rounded-xl transition-all duration-150 active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer"
            >
              {primaryActionLabel}
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1">
        {/* Hero Section */}
        <section className="max-w-[1320px] mx-auto px-5 sm:px-8 pt-8 pb-14 lg:pt-12 lg:pb-20">
          {/* Toolbar strip below header for bilingual toggle & official ministry context */}
          <div className="flex flex-wrap items-center justify-between gap-4 mb-8 pb-4 border-b border-stone-200/70">
            <p className="text-xs sm:text-sm font-medium text-stone-600">
              {t(lang, 'ministryFull')} <span className="mx-1.5 text-stone-300">·</span>{' '}
              <span className="text-[#9A3412]">{t(lang, 'departmentDefault')}</span>
            </p>

            <div
              className="inline-flex items-center p-1 bg-stone-200/70 rounded-xl"
              role="group"
              aria-label="Language switch"
            >
              <button
                type="button"
                onClick={() => onChangeLang('km')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                  lang === 'km'
                    ? 'bg-white text-[#9A3412] shadow-xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                ភាសាខ្មែរ
              </button>
              <button
                type="button"
                onClick={() => onChangeLang('en')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                  lang === 'en'
                    ? 'bg-white text-[#9A3412] shadow-xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                English
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6 flex flex-col justify-between py-2"
            >
              <div>
                <h1
                  className="text-3xl sm:text-4xl lg:text-[2.75rem] font-bold tracking-tight text-stone-900 leading-[1.28] mb-6"
                  style={{ textWrap: 'balance' }}
                >
                  {t(lang, 'heroHeadline')}
                </h1>

                <p className="text-base sm:text-lg text-stone-600 leading-[1.7] max-w-xl mb-8">
                  {t(lang, 'heroDescription')}
                </p>

                <div className="flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={primaryAction}
                    className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl bg-[#EA580C] hover:bg-[#9A3412] text-white text-sm sm:text-base font-semibold transition-all duration-150 hover:-translate-y-0.5 active:translate-y-0 whitespace-nowrap cursor-pointer shadow-sm"
                  >
                    <span>
                      {isAuthenticated
                        ? lang === 'km'
                          ? 'ចូលទៅផ្ទាំងគ្រប់គ្រងឯកសារ'
                          : 'Go to Document Dashboard'
                        : t(lang, 'heroCta')}
                    </span>
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </button>

                  <a
                    href="#workflow"
                    className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl border border-stone-300 bg-white hover:bg-stone-50 text-stone-700 text-sm font-semibold transition-colors whitespace-nowrap"
                  >
                    {t(lang, 'heroSecondary')}
                  </a>
                </div>
              </div>

              <div className="mt-10 pt-6 border-t border-stone-200/80 grid grid-cols-3 gap-6">
                <div>
                  <div className="text-2xl font-bold text-[#9A3412] font-mono-tabular">
                    {currentWeek.workingDays}
                  </div>
                  <div className="text-xs text-stone-500 mt-1">
                    {lang === 'km' ? 'ថ្ងៃធ្វើការសប្តាហ៍នេះ' : 'Working Days This Week'}
                  </div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-[#9A3412] font-mono-tabular">6</div>
                  <div className="text-xs text-stone-500 mt-1">
                    {lang === 'km' ? 'ប្រភេទរបាយការណ៍' : 'Report Periods'}
                  </div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-[#9A3412] font-mono-tabular">4</div>
                  <div className="text-xs text-stone-500 mt-1">
                    {lang === 'km' ? 'កម្រិតសិទ្ធិប្រើប្រាស់' : 'Role Tiers'}
                  </div>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6"
            >
              <div className="h-full min-h-[280px] rounded-2xl overflow-hidden border border-stone-200 bg-stone-100 relative">
                {!imgError ? (
                  <img
                    src="/src/assets/images/hero_civil_service_workspace_1797080742092.jpg"
                    alt={
                      lang === 'km'
                        ? 'ការិយាល័យគ្រប់គ្រងចរន្តឯកសារនៃក្រសួងមុខងារសាធារណៈ'
                        : 'Ministry of Civil Service Department Document Workspace'
                    }
                    referrerPolicy="no-referrer"
                    onError={() => setImgError(true)}
                    className="w-full h-full lg:h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full min-h-[340px] bg-gradient-to-br from-orange-50 via-stone-50 to-orange-100/70 flex flex-col items-center justify-center p-8 text-center">
                    <FileText className="w-12 h-12 text-[#EA580C] mb-3" />
                    <p className="font-semibold text-stone-800">{t(lang, 'ministryFull')}</p>
                    <p className="text-sm text-stone-500 mt-1">{t(lang, 'departmentDefault')}</p>
                  </div>
                )}
              </div>
            </motion.div>
          </div>

          {/* 4-Column Feature Strip below Hero */}
          <div
            id="capabilities"
            className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5"
          >
            <div className="bg-white border border-stone-200 rounded-2xl p-6 hover:border-[#EA580C]/50 transition-colors">
              <div className="w-10 h-10 rounded-xl bg-orange-50 text-[#EA580C] flex items-center justify-center mb-4">
                <FileCheck2 className="w-5 h-5" />
              </div>
              <h3 className="text-base font-semibold text-stone-900 mb-2">
                {lang === 'km' ? '01. ចុះបញ្ជីឯកសារចេញចូល' : '01. Incoming & Outgoing Registry'}
              </h3>
              <p className="text-sm text-stone-600 leading-relaxed">
                {lang === 'km'
                  ? 'កត់ត្រាលេខបញ្ជីឯកសារ លេខលិខិត ប្រភពឯកសារ និងស្ថានភាពសម្រេចបានភ្លាមៗ។'
                  : 'Log registry numbers, letter codes, institutional sources, and live completion states.'}
              </p>
            </div>

            <div className="bg-white border border-stone-200 rounded-2xl p-6 hover:border-[#EA580C]/50 transition-colors">
              <div className="w-10 h-10 rounded-xl bg-orange-50 text-[#EA580C] flex items-center justify-center mb-4">
                <CalendarDays className="w-5 h-5" />
              </div>
              <h3 className="text-base font-semibold text-stone-900 mb-2">
                {lang === 'km' ? '02. ប្រតិទិនគិតថ្ងៃបុណ្យជាតិ' : '02. Holiday-Aware Calendar'}
              </h3>
              <p className="text-sm text-stone-600 leading-relaxed">
                {lang === 'km'
                  ? 'គណនាថ្ងៃធ្វើការពិតប្រាកដក្នុងសប្តាហ៍ និងខែនីមួយៗ ដោយដកថ្ងៃបុណ្យជាតិកម្ពុជា។'
                  : 'Compute exact working days per week and month factoring in Cambodian public holidays.'}
              </p>
            </div>

            <div className="bg-white border border-stone-200 rounded-2xl p-6 hover:border-[#EA580C]/50 transition-colors">
              <div className="w-10 h-10 rounded-xl bg-orange-50 text-[#EA580C] flex items-center justify-center mb-4">
                <Printer className="w-5 h-5" />
              </div>
              <h3 className="text-base font-semibold text-stone-900 mb-2">
                {lang === 'km' ? '03. បោះពុម្ពរបាយការណ៍តាមកាលកំណត់' : '03. Periodic Printable Reports'}
              </h3>
              <p className="text-sm text-stone-600 leading-relaxed">
                {lang === 'km'
                  ? 'គាំទ្ររបាយការណ៍ប្រចាំសប្តាហ៍ ខែ ត្រីមាស ឆមាស ណព្វមាស និងប្រចាំឆ្នាំ ព្រមទាំងបោះពុម្ព A4។'
                  : 'Generate weekly, monthly, quarterly, semi-annual, 9-month, and annual official printouts.'}
              </p>
            </div>

            <div className="bg-white border border-stone-200 rounded-2xl p-6 hover:border-[#EA580C]/50 transition-colors">
              <div className="w-10 h-10 rounded-xl bg-orange-50 text-[#EA580C] flex items-center justify-center mb-4">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="text-base font-semibold text-stone-900 mb-2">
                {lang === 'km' ? '04. សិទ្ធិគ្រប់គ្រង និងសវនកម្ម' : '04. Role Governance & Audit'}
              </h3>
              <p className="text-sm text-stone-600 leading-relaxed">
                {lang === 'km'
                  ? 'បែងចែកសិទ្ធិ Super Admin, Admin, Manager និងមន្ត្រី ដោយរក្សាកំណត់ត្រាសវនកម្ម។'
                  : 'Separate Super Admin, Admin, Manager, and Officer permissions with immutable deletion audit logs.'}
              </p>
            </div>
          </div>
        </section>

<<<<<<< HEAD
        {/* 5-Stage Ministry Workflow Pipeline Section */}
=======
        {/* 10-Stage Two-Phase Ministry Workflow Pipeline Section */}
>>>>>>> 1b68f2b (Update document tracking schema and deploy config)
        <section id="workflow" className="bg-white border-t border-stone-200/80 py-14 lg:py-18">
          <div className="max-w-[1320px] mx-auto px-5 sm:px-8">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-10">
              <div className="max-w-2xl">
                <h2 className="text-2xl sm:text-3xl font-bold text-stone-900 tracking-tight mb-3">
                  {lang === 'km'
<<<<<<< HEAD
                    ? 'លំហូរការងារឯកសារ ៥ ដំណាក់កាលក្នុងនាយកដ្ឋាន'
                    : 'Five-Stage Department Document Lifecycle'}
                </h2>
                <p className="text-stone-600 text-base leading-relaxed">
                  {lang === 'km'
                    ? 'រាល់លិខិតចូល និងលិខិតចេញត្រូវបានកត់ត្រា និងតាមដានតាមដំណាក់កាលច្បាស់លាស់ រហូតដល់បញ្ចប់លិខិត និងបង្ហាញក្នុងរបាយការណ៍ប្រចាំសប្តាហ៍នេះ។'
                    : 'Every incoming and outgoing letter progresses through five auditable stages from initial registration to completion.'}
=======
                    ? 'លំហូរការងារឯកសារ ក្នុងនាយកដ្ឋាន និងឆ្លងថ្នាក់ដឹកនាំក្រសួង'
                    : 'Department & Ministry Leadership Document Lifecycle'}
                </h2>
                <p className="text-stone-600 text-base leading-relaxed">
                  {lang === 'km'
                    ? 'រាល់លិខិតត្រូវបានតាមដានតាមលំដាប់ ១០ ជំហាន៖ ៥ ជំហានក្នុងនាយកដ្ឋាន និង ៥ ជំហានឆ្លងថ្នាក់ដឹកនាំក្រសួង រហូតដល់ឯកឧត្តមរដ្ឋមន្ត្រីចុះហត្ថលេខាសម្រេច។'
                    : 'Every document follows ten ordered steps: five inside the department and five through ministry leadership up to the Minister.'}
>>>>>>> 1b68f2b (Update document tracking schema and deploy config)
                </p>
              </div>
              <div className="text-xs font-medium text-[#9A3412] font-mono-tabular">
                {lang === 'km'
                  ? `សប្តាហ៍បច្ចុប្បន្ន៖ ${currentWeek.mondayIso} — ${currentWeek.sundayIso}`
                  : `Current Week: ${currentWeek.mondayIso} — ${currentWeek.sundayIso}`}
              </div>
            </div>

<<<<<<< HEAD
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              {TRACKING_STAGES.map((stage) => (
                <div
                  key={stage.step}
                  className="bg-[#FAF8F6] border border-stone-200 rounded-2xl p-5 flex flex-col justify-between hover:border-[#EA580C]/50 transition-colors"
                >
                  <div>
                    <div className="w-8 h-8 rounded-lg bg-[#EA580C] text-white font-mono-tabular font-bold text-sm flex items-center justify-center mb-4">
                      {stage.step}
                    </div>
                    <h3 className="text-sm font-bold text-stone-900 mb-1.5">
                      {lang === 'km' ? stage.km : stage.en}
                    </h3>
                    <p className="text-xs text-stone-500">
                      {lang === 'km' ? stage.en : stage.km}
                    </p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-stone-200/70 text-[11px] font-medium text-[#9A3412]">
                    {lang === 'km' ? `ជំហានទី ${stage.step}` : `Stage ${stage.step} of 5`}
                  </div>
                </div>
              ))}
=======
            <div className="space-y-8">
              <div>
                <h3 className="text-sm font-bold text-[#9A3412] mb-3">
                  {lang === 'km'
                    ? 'ដំណាក់កាលទី១៖ ក្នុងនាយកដ្ឋាន (ជំហាន ១–៥)'
                    : 'Phase 1: Internal Department (Steps 1–5)'}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                  {DEPARTMENT_TRACKING_STAGES.map((stage) => (
                    <div
                      key={stage.code}
                      className="bg-[#FAF8F6] border border-stone-200 rounded-2xl p-5 flex flex-col justify-between hover:border-[#EA580C]/50 transition-colors"
                    >
                      <div>
                        <div className="w-8 h-8 rounded-lg bg-[#EA580C] text-white font-mono-tabular font-bold text-sm flex items-center justify-center mb-4">
                          {stage.step}
                        </div>
                        <h4 className="text-sm font-bold text-stone-900 mb-1.5">
                          {lang === 'km' ? stage.km : stage.en}
                        </h4>
                        <p className="text-xs text-stone-500">
                          {lang === 'km' ? stage.roleKm : stage.roleEn}
                        </p>
                      </div>
                      <div className="mt-4 pt-3 border-t border-stone-200/70 text-[11px] font-medium text-[#9A3412]">
                        {lang === 'km' ? `ជំហានទី ${stage.step}` : `Step ${stage.step} of 10`}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-sm font-bold text-stone-800 mb-3">
                  {lang === 'km'
                    ? 'ដំណាក់កាលទី២៖ ចេញពីនាយកដ្ឋាន ឆ្លងថ្នាក់ដឹកនាំក្រសួង រហូតដល់រដ្ឋមន្ត្រី (ជំហាន ៦–១០)'
                    : 'Phase 2: Ministry Leadership Escalation to Minister (Steps 6–10)'}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                  {MINISTRY_TRACKING_STAGES.map((stage) => (
                    <div
                      key={stage.code}
                      className="bg-orange-50/40 border border-orange-200/70 rounded-2xl p-5 flex flex-col justify-between hover:border-[#9A3412]/50 transition-colors"
                    >
                      <div>
                        <div className="w-8 h-8 rounded-lg bg-[#9A3412] text-white font-mono-tabular font-bold text-sm flex items-center justify-center mb-4">
                          {stage.step}
                        </div>
                        <h4 className="text-sm font-bold text-stone-900 mb-1.5">
                          {lang === 'km' ? stage.km : stage.en}
                        </h4>
                        <p className="text-xs text-stone-600">
                          {lang === 'km' ? stage.roleKm : stage.roleEn}
                        </p>
                      </div>
                      <div className="mt-4 pt-3 border-t border-orange-200/60 text-[11px] font-medium text-[#7C2D12]">
                        {lang === 'km' ? `ជំហានទី ${stage.step}` : `Step ${stage.step} of 10`}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
>>>>>>> 1b68f2b (Update document tracking schema and deploy config)
            </div>
          </div>
        </section>

        {/* Asymmetric Bento Weekly Working Days & Role Tiers */}
        <section
          id="calendar-preview"
          className="bg-white border-t border-stone-200/80 py-14 lg:py-20"
        >
          <div className="max-w-[1320px] mx-auto px-5 sm:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
              {/* Col-span-2: Live Weekly Holiday Summary Preview */}
              <div className="lg:col-span-2 bg-[#FAF8F6] border border-stone-200 rounded-2xl p-6 sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                  <div>
                    <h3 className="text-lg font-semibold text-stone-900">
                      {lang === 'km'
                        ? `គំរូការគណនាថ្ងៃធ្វើការប្រចាំសប្តាហ៍ — ខែ${KHMER_MONTHS[sampleMonth - 1]} ${sampleYear}`
                        : `Live Weekly Working-Day Calculation — ${ENGLISH_MONTHS[sampleMonth - 1]} ${sampleYear}`}
                    </h3>
                    <p className="text-xs text-stone-500 mt-1">
                      {lang === 'km'
                        ? `ថ្ងៃធ្វើការសរុប ${monthTotalWorkingDays} ថ្ងៃ · ថ្ងៃបុណ្យជាតិ ${monthTotalHolidays} ថ្ងៃ`
                        : `${monthTotalWorkingDays} working days · ${monthTotalHolidays} public holidays`}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={primaryAction}
                    className="text-xs font-semibold text-[#C2410C] hover:text-[#9A3412] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {lang === 'km' ? 'បើកប្រតិទិនពេញលេញ →' : 'Open Full Calendar →'}
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-stone-200 text-xs font-semibold text-stone-500">
                        <th className="py-2.5 pr-4">{lang === 'km' ? 'សប្តាហ៍' : 'Week'}</th>
                        <th className="py-2.5 pr-4">{lang === 'km' ? 'កាលបរិច្ឆេទ' : 'Date Range'}</th>
                        <th className="py-2.5 pr-4 text-right">{lang === 'km' ? 'ថ្ងៃធ្វើការ' : 'Working'}</th>
                        <th className="py-2.5 text-right">{lang === 'km' ? 'ថ្ងៃបុណ្យ' : 'Holidays'}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-200/70 text-sm">
                      {weeks.map((w) => (
                        <tr key={w.weekNumber} className="hover:bg-white/80 transition-colors">
                          <td className="py-3 pr-4 font-medium text-stone-900">
                            {lang === 'km' ? `សប្តាហ៍ទី ${w.weekNumber}` : `Week ${w.weekNumber}`}
                          </td>
                          <td className="py-3 pr-4 text-stone-600 font-mono-tabular text-xs">
                            {w.startDate} — {w.endDate}
                          </td>
                          <td className="py-3 pr-4 text-right font-semibold text-[#9A3412] font-mono-tabular">
                            {w.workingDays}
                          </td>
                          <td className="py-3 text-right font-mono-tabular text-stone-600">
                            {w.holidayCount}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {monthHolidaysList.length > 0 && (
                  <div className="mt-5 pt-4 border-t border-stone-200/80 text-xs text-stone-600">
                    <span className="font-semibold text-stone-800 mr-2">
                      {lang === 'km' ? 'ថ្ងៃបុណ្យក្នុងខែនេះ៖' : 'Holidays this month:'}
                    </span>
                    {monthHolidaysList.map((h, idx) => (
                      <span key={`${h.date}-${idx}`}>
                        {idx > 0 && ' · '}
                        <span className="font-mono-tabular text-[#C2410C]">{h.date}</span>{' '}
                        {lang === 'km' ? h.nameKm : h.nameEn}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Col-span-1: Periodic Reporting & Role Tiers */}
              <div className="bg-[#7C2D12] text-white rounded-2xl p-6 sm:p-8 flex flex-col justify-between">
                <div>
                  <h3 className="text-lg font-semibold tracking-wide mb-3">
                    {lang === 'km'
                      ? 'ការការពារសិទ្ធិប្រើប្រាស់ និងសវនកម្ម'
                      : 'Protected Access & Role Tiers'}
                  </h3>
                  <p className="text-sm text-orange-100/90 leading-relaxed mb-6">
                    {lang === 'km'
                      ? 'ផ្ទាំងគ្រប់គ្រងត្រូវបានការពារដោយប្រព័ន្ធចូលប្រើប្រាស់ មានតែអ្នកដែលបានចូលគណនីប៉ុណ្ណោះទើបអាចមើលឯកសារបាន។'
                      : 'Dashboard routes are protected—only signed-in officers and administrators can access department records.'}
                  </p>

                  <ul className="space-y-3 text-sm text-orange-50/95">
                    <li className="pb-2.5 border-b border-orange-800/70">
                      <span className="font-semibold block">Super Admin</span>
                      <span className="text-xs text-orange-200/90">
                        {lang === 'km'
                          ? 'CRUD គ្រប់ផ្នែក បោះពុម្ពរបាយការណ៍ និងបង្កើត/លុបគណនី Admin'
                          : 'Full CRUD, print all reports, create & remove Admin accounts'}
                      </span>
                    </li>
                    <li className="pb-2.5 border-b border-orange-800/70">
                      <span className="font-semibold block">Admin</span>
                      <span className="text-xs text-orange-200/90">
                        {lang === 'km'
                          ? 'CRUD ទិន្នន័យ និងបោះពុម្ពរបាយការណ៍ (រឹតត្បិតការកំណត់ស្នូលប្រព័ន្ធ)'
                          : 'Full data CRUD & report printing without core system settings'}
                      </span>
                    </li>
                    <li>
                      <span className="font-semibold block">Manager / Supervisor</span>
                      <span className="text-xs text-orange-200/90">
                        {lang === 'km'
                          ? 'CRUD និងបោះពុម្ពរបាយការណ៍ ដោយរាល់ការលុបត្រូវមានកំណត់ត្រាសវនកម្ម'
                          : 'CRUD & reporting under audit supervision for every deletion'}
                      </span>
                    </li>
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={primaryAction}
                  className="mt-8 w-full py-3 px-4 rounded-xl bg-white text-[#9A3412] hover:bg-orange-50 font-semibold text-sm transition-colors cursor-pointer"
                >
                  {primaryActionLabel}
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Official Reporting Periods & Protected Access Guarantee Section */}
        <section id="reports" className="bg-[#FAF8F6] border-t border-stone-200/80 py-14 lg:py-20">
          <div className="max-w-[1320px] mx-auto px-5 sm:px-8">
            <div className="max-w-2xl mb-10">
              <h2 className="text-2xl sm:text-3xl font-bold text-stone-900 tracking-tight mb-3">
                {lang === 'km'
                  ? 'ប្រព័ន្ធបោះពុម្ពរបាយការណ៍តាមកាលកំណត់ទាំង ៦ កម្រិត'
                  : 'Six Official Periodic Reporting Formats'}
              </h2>
              <p className="text-stone-600 text-base leading-relaxed">
                {lang === 'km'
                  ? 'គាំទ្រការបង្កើតរបាយការណ៍ និងទាញយក CSV ព្រមទាំងបោះពុម្ពជាទម្រង់ A4 ផ្លូវការនៃក្រសួងមុខងារសាធារណៈ។'
                  : 'Switch seamlessly between weekly, monthly, quarterly, semi-annual, 9-month, and annual views with A4 print and CSV export.'}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-12">
              {periodicTypes.map((item) => (
                <div
                  key={item.en}
                  className="bg-white border border-stone-200 rounded-2xl p-6 hover:border-[#EA580C]/50 transition-colors"
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-base font-bold text-stone-900">
                      {lang === 'km' ? item.km : item.en}
                    </span>
                    <Layers className="w-4 h-4 text-[#EA580C]" />
                  </div>
                  <p className="text-sm text-stone-600 leading-relaxed">
                    {lang === 'km' ? item.descKm : item.descEn}
                  </p>
                </div>
              ))}
            </div>

            {/* Bottom Protected Workspace Banner */}
            <div className="bg-white border border-stone-200 rounded-2xl p-6 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="max-w-2xl">
                <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#C2410C] mb-2">
                  <Lock className="w-4 h-4" />
                  <span>
                    {lang === 'km'
                      ? 'ប្រព័ន្ធគ្រប់គ្រងឯកសារមានសុវត្ថិភាពតាមគណនី'
                      : 'Authenticated Department Workspace'}
                  </span>
                </div>
                <h3 className="text-xl sm:text-2xl font-bold text-stone-900 mb-2">
                  {lang === 'km'
                    ? 'ចាប់ផ្តើមគ្រប់គ្រងឯកសារនៅក្នុងសប្តាហ៍នេះ'
                    : 'Start Managing Documents This Week'}
                </h3>
                <p className="text-sm text-stone-600 leading-relaxed">
                  {lang === 'km'
                    ? 'ចូលប្រើប្រាស់ដោយអ៊ីមែល និងពាក្យសម្ងាត់ ដើម្បីចុះបញ្ជីឯកសារ តាមដានស្ថានភាព ពិនិត្យឯកសារនៅក្នុងសប្តាហ៍នេះ និងបោះពុម្ពរបាយការណ៍។'
                    : 'Sign in with your email and password to view documents this week, register new letters, and generate official reports.'}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-4 shrink-0">
                <div className="flex items-center gap-4 text-xs text-stone-500">
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    {lang === 'km' ? 'ធ្វើបច្ចុប្បន្នភាពភ្លាមៗ' : 'Instant Totals'}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-[#EA580C]" />
                    {lang === 'km' ? 'គិតថ្ងៃបុណ្យជាតិ' : 'Holiday-Aware'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={primaryAction}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#EA580C] hover:bg-[#9A3412] text-white text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
                >
                  <span>{primaryActionLabel}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="bg-[#FAF8F6] border-t border-stone-200 py-8">
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-stone-500">
          <div className="flex items-center gap-3">
            <Logo compact />
            <span>
              {t(lang, 'ministryFull')} · {t(lang, 'departmentDefault')}
            </span>
          </div>
          <div className="flex items-center gap-6">
            <a href="#capabilities" className="hover:text-stone-900 transition-colors">
              {t(lang, 'navCapabilities')}
            </a>
            <a href="#workflow" className="hover:text-stone-900 transition-colors">
              {t(lang, 'navWorkflow')}
            </a>
            <a href="#calendar-preview" className="hover:text-stone-900 transition-colors">
              {t(lang, 'navCalendar')}
            </a>
            <button
              type="button"
              onClick={primaryAction}
              className="hover:text-[#C2410C] font-medium transition-colors cursor-pointer"
            >
              {primaryActionLabel}
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
