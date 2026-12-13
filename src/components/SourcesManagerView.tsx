import React, { useMemo, useState } from 'react';
import { Building2, Plus, Trash2 } from 'lucide-react';
import { DocumentRecord, DocumentSource, Language, UserRole } from '../types';
import { DEFAULT_SOURCES, t } from '../i18n';

interface SourcesManagerViewProps {
  lang: Language;
  documents: DocumentRecord[];
  customSources: DocumentSource[];
  userRole: UserRole;
  onAddSource: (payload: {
    nameKm: string;
    nameEn: string;
    code: string;
    category: 'ministry' | 'department' | 'provincial' | 'external';
  }) => Promise<void>;
  onDeleteSource: (id: string) => Promise<void>;
}

export const SourcesManagerView: React.FC<SourcesManagerViewProps> = ({
  lang,
  documents,
  customSources,
  userRole,
  onAddSource,
  onDeleteSource,
}) => {
  const [nameKm, setNameKm] = useState('');
  const [nameEn, setNameEn] = useState('');
  const [code, setCode] = useState('');
  const [category, setCategory] = useState<
    'ministry' | 'department' | 'provincial' | 'external'
  >('department');
  const [saving, setSaving] = useState(false);

  const canManage =
    userRole === 'super_admin' || userRole === 'admin' || userRole === 'manager';

  const sourceStats = useMemo(() => {
    const counts = new Map<string, { incoming: number; outgoing: number }>();
    documents.forEach((doc) => {
      const current = counts.get(doc.source) ?? { incoming: 0, outgoing: 0 };
      if (doc.flowType === 'incoming') current.incoming += 1;
      else current.outgoing += 1;
      counts.set(doc.source, current);
    });
    return counts;
  }, [documents]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameKm.trim() || !nameEn.trim() || !code.trim()) return;
    setSaving(true);
    try {
      await onAddSource({
        nameKm: nameKm.trim().slice(0, 160),
        nameEn: nameEn.trim().slice(0, 160),
        code: code.trim().toUpperCase().slice(0, 32),
        category,
      });
      setNameKm('');
      setNameEn('');
      setCode('');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-stone-900">
          {t(lang, 'secSources')}
        </h1>
        <p className="text-sm text-stone-500 mt-0.5">
          {lang === 'km'
            ? 'បញ្ជីប្រភពស្ថាប័ន និងនាយកដ្ឋានពាក់ព័ន្ធសម្រាប់ឯកសារចេញចូល'
            : 'Official directory of ministries, departments, and provincial offices'}
        </p>
      </div>

      {canManage && (
        <form
          onSubmit={handleSubmit}
          className="bg-white border border-stone-200 rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end"
        >
          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">
              {lang === 'km' ? 'កូដស្ថាប័ន' : 'Code'}
            </label>
            <input
              type="text"
              required
              maxLength={32}
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="MCS-IT"
              className="w-full px-3 py-2 text-sm font-mono-tabular bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:border-[#EA580C]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">
              {lang === 'km' ? 'ឈ្មោះជាភាសាខ្មែរ' : 'Khmer Name'}
            </label>
            <input
              type="text"
              required
              maxLength={160}
              value={nameKm}
              onChange={(e) => setNameKm(e.target.value)}
              placeholder="នាយកដ្ឋានបច្ចេកវិទ្យាព័ត៌មាន"
              className="w-full px-3 py-2 text-sm bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:border-[#EA580C]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">
              {lang === 'km' ? 'ឈ្មោះជាភាសាអង់គ្លេស' : 'English Name'}
            </label>
            <input
              type="text"
              required
              maxLength={160}
              value={nameEn}
              onChange={(e) => setNameEn(e.target.value)}
              placeholder="Department of IT"
              className="w-full px-3 py-2 text-sm bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:border-[#EA580C]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">
              {lang === 'km' ? 'ប្រភេទ' : 'Category'}
            </label>
            <select
              value={category}
              onChange={(e) =>
                setCategory(
                  e.target.value as 'ministry' | 'department' | 'provincial' | 'external'
                )
              }
              className="w-full px-3 py-2 text-sm bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:border-[#EA580C]"
            >
              <option value="department">
                {lang === 'km' ? 'នាយកដ្ឋាន' : 'Department'}
              </option>
              <option value="ministry">
                {lang === 'km' ? 'ក្រសួង / ស្ថាប័ន' : 'Ministry'}
              </option>
              <option value="provincial">
                {lang === 'km' ? 'មន្ទីរខេត្ត-រាជធានី' : 'Provincial'}
              </option>
              <option value="external">
                {lang === 'km' ? 'ស្ថាប័នខាងក្រៅ' : 'External'}
              </option>
            </select>
          </div>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{lang === 'km' ? 'បន្ថែមប្រភព' : 'Add Source'}</span>
          </button>
        </form>
      )}

      {/* Sources Directory Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {DEFAULT_SOURCES.map((src) => {
          const statKm = sourceStats.get(src.km) ?? { incoming: 0, outgoing: 0 };
          const statEn = sourceStats.get(src.en) ?? { incoming: 0, outgoing: 0 };
          const incoming = statKm.incoming + statEn.incoming;
          const outgoing = statKm.outgoing + statEn.outgoing;
          return (
            <div
              key={src.code}
              className="bg-white border border-stone-200 rounded-2xl p-5 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="font-mono-tabular text-xs font-semibold text-[#C2410C]">
                    {src.code}
                  </span>
                  <Building2 className="w-4 h-4 text-stone-400" />
                </div>
                <h3 className="text-sm font-semibold text-stone-900">
                  {lang === 'km' ? src.km : src.en}
                </h3>
                <p className="text-xs text-stone-500 mt-0.5">
                  {lang === 'km' ? src.en : src.km}
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-stone-100 flex items-center gap-4 text-xs font-mono-tabular text-stone-600">
                <span>
                  {t(lang, 'incoming')}: <strong>{incoming}</strong>
                </span>
                <span>
                  {t(lang, 'outgoing')}: <strong>{outgoing}</strong>
                </span>
              </div>
            </div>
          );
        })}

        {customSources.map((src) => {
          const statKm = sourceStats.get(src.nameKm) ?? { incoming: 0, outgoing: 0 };
          const statEn = sourceStats.get(src.nameEn) ?? { incoming: 0, outgoing: 0 };
          const incoming = statKm.incoming + statEn.incoming;
          const outgoing = statKm.outgoing + statEn.outgoing;
          return (
            <div
              key={src.id}
              className="bg-white border border-orange-200 rounded-2xl p-5 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="font-mono-tabular text-xs font-semibold text-[#C2410C]">
                    {src.code}
                  </span>
                  {canManage && (
                    <button
                      type="button"
                      onClick={() => void onDeleteSource(src.id)}
                      className="p-1 rounded-lg text-stone-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
                <h3 className="text-sm font-semibold text-stone-900">
                  {lang === 'km' ? src.nameKm : src.nameEn}
                </h3>
                <p className="text-xs text-stone-500 mt-0.5">
                  {lang === 'km' ? src.nameEn : src.nameKm}
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-stone-100 flex items-center gap-4 text-xs font-mono-tabular text-stone-600">
                <span>
                  {t(lang, 'incoming')}: <strong>{incoming}</strong>
                </span>
                <span>
                  {t(lang, 'outgoing')}: <strong>{outgoing}</strong>
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
