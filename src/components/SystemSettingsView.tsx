import React, { useState, useEffect } from 'react';
import { Lock, Save, Check } from 'lucide-react';
import { Language, SystemSettings, UserRole } from '../types';
import { t } from '../i18n';

interface SystemSettingsViewProps {
  lang: Language;
  settings: SystemSettings;
  userRole: UserRole;
  onSaveSettings: (next: SystemSettings) => Promise<void>;
}

export const SystemSettingsView: React.FC<SystemSettingsViewProps> = ({
  lang,
  settings,
  userRole,
  onSaveSettings,
}) => {
  const [form, setForm] = useState<SystemSettings>(settings);
  const [saving, setSaving] = useState(false);
  const [savedOk, setSavedOk] = useState(false);

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const isSuperAdmin = userRole === 'super_admin';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSuperAdmin) return;
    setSaving(true);
    setSavedOk(false);
    try {
      await onSaveSettings(form);
      setSavedOk(true);
      setTimeout(() => setSavedOk(false), 3000);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-stone-900">
          {t(lang, 'secSettings')}
        </h1>
        <p className="text-sm text-stone-500 mt-0.5">
          {lang === 'km'
            ? 'ការកំណត់ស្នូលប្រព័ន្ធសម្រាប់នាយកដ្ឋាន និងលេខបញ្ជីឯកសារ'
            : 'Core Ministry and Department configuration'}
        </p>
      </div>

      {!isSuperAdmin && (
        <div className="p-4 rounded-2xl bg-orange-50 border border-orange-200 text-xs sm:text-sm text-[#9A3412] flex items-start gap-2.5">
          <Lock className="w-4 h-4 shrink-0 mt-0.5" />
          <span>
            {lang === 'km'
              ? 'អ្នកអាចមើលការកំណត់ប្រព័ន្ធបាន ប៉ុន្តែមានតែ Super Admin ប៉ុណ្ណោះដែលមានសិទ្ធិកែប្រែការកំណត់ស្នូលទាំងនេះ។'
              : 'Read-only view: Core system settings are restricted to Super Admin.'}
          </span>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="bg-white border border-stone-200 rounded-2xl p-6 space-y-4"
      >
        <div>
          <label className="block text-xs font-semibold text-stone-700 mb-1.5">
            {lang === 'km' ? 'ឈ្មោះក្រសួង (ខ្មែរ)' : 'Ministry Name (Khmer)'}
          </label>
          <input
            type="text"
            disabled={!isSuperAdmin}
            maxLength={160}
            value={form.ministryNameKm}
            onChange={(e) => setForm({ ...form, ministryNameKm: e.target.value })}
            className="w-full px-3.5 py-2.5 text-sm bg-stone-50 border border-stone-200 rounded-xl disabled:opacity-70 focus:outline-none focus:border-[#EA580C]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-stone-700 mb-1.5">
            {lang === 'km' ? 'ឈ្មោះក្រសួង (អង់គ្លេស)' : 'Ministry Name (English)'}
          </label>
          <input
            type="text"
            disabled={!isSuperAdmin}
            maxLength={160}
            value={form.ministryNameEn}
            onChange={(e) => setForm({ ...form, ministryNameEn: e.target.value })}
            className="w-full px-3.5 py-2.5 text-sm bg-stone-50 border border-stone-200 rounded-xl disabled:opacity-70 focus:outline-none focus:border-[#EA580C]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-stone-700 mb-1.5">
            {lang === 'km' ? 'ឈ្មោះនាយកដ្ឋាន (ខ្មែរ)' : 'Department Name (Khmer)'}
          </label>
          <input
            type="text"
            disabled={!isSuperAdmin}
            maxLength={160}
            value={form.departmentNameKm}
            onChange={(e) => setForm({ ...form, departmentNameKm: e.target.value })}
            className="w-full px-3.5 py-2.5 text-sm bg-stone-50 border border-stone-200 rounded-xl disabled:opacity-70 focus:outline-none focus:border-[#EA580C]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-stone-700 mb-1.5">
            {lang === 'km' ? 'ឈ្មោះនាយកដ្ឋាន (អង់គ្លេស)' : 'Department Name (English)'}
          </label>
          <input
            type="text"
            disabled={!isSuperAdmin}
            maxLength={160}
            value={form.departmentNameEn}
            onChange={(e) => setForm({ ...form, departmentNameEn: e.target.value })}
            className="w-full px-3.5 py-2.5 text-sm bg-stone-50 border border-stone-200 rounded-xl disabled:opacity-70 focus:outline-none focus:border-[#EA580C]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-stone-700 mb-1.5">
            {lang === 'km' ? 'បុព្វបទលេខបញ្ជីឯកសារ' : 'Registry Number Prefix'}
          </label>
          <input
            type="text"
            disabled={!isSuperAdmin}
            maxLength={24}
            value={form.registryPrefix}
            onChange={(e) => setForm({ ...form, registryPrefix: e.target.value })}
            className="w-full sm:w-1/2 px-3.5 py-2.5 text-sm font-mono-tabular bg-stone-50 border border-stone-200 rounded-xl disabled:opacity-70 focus:outline-none focus:border-[#EA580C]"
          />
        </div>

        {isSuperAdmin && (
          <div className="pt-3 flex items-center justify-end gap-3">
            {savedOk && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                <Check className="w-4 h-4" />
                {lang === 'km' ? 'បានរក្សាទុក' : 'Saved'}
              </span>
            )}
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>{t(lang, 'save')}</span>
            </button>
          </div>
        )}
      </form>
    </div>
  );
};
