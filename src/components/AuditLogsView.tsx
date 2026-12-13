import React from 'react';
import { History } from 'lucide-react';
import { AuditLog, Language } from '../types';
import { getRoleLabel, t } from '../i18n';

interface AuditLogsViewProps {
  lang: Language;
  logs: AuditLog[];
}

export const AuditLogsView: React.FC<AuditLogsViewProps> = ({ lang, logs }) => {
  const formatTimestamp = (ts: unknown) => {
    if (!ts) return '—';
    if (typeof (ts as { toDate?: () => Date }).toDate === 'function') {
      return (ts as { toDate: () => Date }).toDate().toISOString().replace('T', ' ').slice(0, 19);
    }
    return String(ts);
  };

  const getActionLabel = (action: AuditLog['action']) => {
    const map: Record<AuditLog['action'], { km: string; en: string }> = {
      delete_document: { km: 'លុបឯកសារ', en: 'Deleted Document' },
      update_document: { km: 'កែប្រែឯកសារ', en: 'Updated Document' },
      delete_holiday: { km: 'លុបថ្ងៃបុណ្យ', en: 'Deleted Holiday' },
      delete_source: { km: 'លុបប្រភពឯកសារ', en: 'Deleted Source' },
      create_user: { km: 'បង្កើតគណនី', en: 'Created Account' },
      delete_user: { km: 'លុបគណនី', en: 'Deleted Account' },
      update_role: { km: 'ប្តូរតួនាទី', en: 'Changed Role' },
      update_settings: { km: 'កែប្រែការកំណត់', en: 'Updated Settings' },
    };
    return lang === 'km' ? map[action].km : map[action].en;
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-stone-900">
          {t(lang, 'secAudit')}
        </h1>
        <p className="text-sm text-stone-500 mt-0.5">
          {lang === 'km'
            ? 'កំណត់ត្រាសុវត្ថិភាពមិនអាចលុបបាន សម្រាប់ត្រួតពិនិត្យការលុបឯកសាររបស់ Manager និងសកម្មភាពគណនី'
            : 'Immutable audit trail tracking Manager document deletions and privileged account changes'}
        </p>
      </div>

      {logs.length === 0 ? (
        <div className="bg-white border border-stone-200 rounded-2xl p-12 text-center">
          <History className="w-8 h-8 text-stone-300 mx-auto mb-2" />
          <p className="text-sm text-stone-500">
            {lang === 'km' ? 'មិនទាន់មានកំណត់ត្រាសវនកម្មនៅឡើយទេ' : 'No audit logs recorded yet.'}
          </p>
        </div>
      ) : (
        <div className="bg-white border border-stone-200 rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-stone-200 bg-stone-50/70 text-xs font-semibold text-stone-600">
                  <th className="py-3 px-4">{lang === 'km' ? 'ពេលវេលា' : 'Timestamp'}</th>
                  <th className="py-3 px-4">{lang === 'km' ? 'អ្នកអនុវត្ត' : 'Actor'}</th>
                  <th className="py-3 px-4">{lang === 'km' ? 'សកម្មភាព' : 'Action'}</th>
                  <th className="py-3 px-4">{lang === 'km' ? 'គោលដៅ' : 'Target'}</th>
                  <th className="py-3 px-4">{lang === 'km' ? 'ព័ត៌មានលម្អិត / មូលហេតុ' : 'Details / Reason'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 text-xs sm:text-sm">
                {logs.map((log) => (
                  <tr key={log.id} className="hover:bg-stone-50/70">
                    <td className="py-3 px-4 font-mono-tabular text-xs text-stone-500 whitespace-nowrap">
                      {formatTimestamp(log.createdAt)}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-medium text-stone-900">{log.actorName}</div>
                      <div className="text-xs text-stone-500">
                        {log.actorEmail} · {getRoleLabel(lang, log.actorRole)}
                      </div>
                    </td>
                    <td className="py-3 px-4 font-semibold text-[#9A3412] whitespace-nowrap">
                      {getActionLabel(log.action)}
                    </td>
                    <td className="py-3 px-4 text-stone-800 max-w-[240px] truncate">
                      {log.targetLabel}
                    </td>
                    <td className="py-3 px-4 text-stone-600 max-w-[280px]">
                      {log.details}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
