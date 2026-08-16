/**
 * SoftDows EduWeb - Audit Log & Security Trail Viewer
 * Track administrator operations, content updates, publish actions, and system alterations.
 */

import React, { useState } from 'react';
import { useLanguage } from '@/src/context/LanguageContext';
import { formatLocalizedDate } from '@/src/lib/utils/formatters';
import { AuditLogEntry } from '@/src/types';
import { Activity, Search, ShieldCheck, Filter, Clock } from 'lucide-react';

export const AuditLogsPage: React.FC = () => {
  const { language, t } = useLanguage();

  const [logs] = useState<AuditLogEntry[]>([
    {
      id: 'log-1',
      tenantId: 'demo-tenant',
      userId: 'usr-1',
      userEmail: 'admin@softdows.edu.bd',
      action: 'publish',
      entity: 'NoticeItem',
      entityId: 'not-1',
      details: { title: 'SSC Examination 2026 Routine Published' },
      timestamp: '2026-02-14T08:30:00Z',
    },
    {
      id: 'log-2',
      tenantId: 'demo-tenant',
      userId: 'usr-2',
      userEmail: 'ict.teacher@school.edu.bd',
      action: 'update',
      entity: 'InstitutionSettings',
      entityId: 'settings-core',
      details: { field: 'ThemePreset', value: 'classic-emerald' },
      timestamp: '2026-02-13T16:45:00Z',
    },
    {
      id: 'log-3',
      tenantId: 'demo-tenant',
      userId: 'usr-1',
      userEmail: 'admin@softdows.edu.bd',
      action: 'create',
      entity: 'TeacherProfile',
      entityId: 'teach-4',
      details: { teacherName: 'Md. Mahmudul Hasan' },
      timestamp: '2026-02-12T11:20:00Z',
    },
    {
      id: 'log-4',
      tenantId: 'demo-tenant',
      userId: 'usr-1',
      userEmail: 'admin@softdows.edu.bd',
      action: 'delete',
      entity: 'ImportantLinkItem',
      entityId: 'lnk-old',
      details: { reason: 'Obsolete board portal URL' },
      timestamp: '2026-02-10T14:10:00Z',
    },
  ]);

  const [search, setSearch] = useState('');

  const filtered = logs.filter(
    (l) =>
      l.userEmail.toLowerCase().includes(search.toLowerCase()) ||
      l.entity.toLowerCase().includes(search.toLowerCase()) ||
      l.action.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-slate-100 text-slate-700">
              <Activity className="w-5 h-5" />
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
              {language === 'bn' ? 'অডিট লগ ও অ্যাক্টিভিটি হিস্ট্রি' : 'Security Audit Trail'}
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            {language === 'bn'
              ? 'ওয়েবসাইটে কে কোন তথ্য পরিবর্তন বা প্রকাশ করেছেন তার প্রমাণভিত্তিক পূর্ণাঙ্গ লগ।'
              : 'Complete immutable log of all administrator operations, modifications, and publications.'}
          </p>
        </div>
      </div>

      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={language === 'bn' ? 'ইমেইল বা অ্যাকশন দিয়ে খুঁজুন...' : 'Search logs by email, entity or action...'}
            className="w-full pl-9 pr-4 py-2 text-xs border border-slate-200 rounded-lg focus:outline-emerald-500"
          />
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase font-semibold border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">সময়কাল (Timestamp)</th>
                <th className="py-3 px-4">অ্যাডমিন ব্যবহারকারী</th>
                <th className="py-3 px-4">অ্যাকশন</th>
                <th className="py-3 px-4">মডিউল / এনটিটি</th>
                <th className="py-3 px-4">বিস্তারিত</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50">
                  <td className="py-3 px-4 text-slate-500 font-mono flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    <span>{formatLocalizedDate(log.timestamp, language)}</span>
                  </td>
                  <td className="py-3 px-4 font-mono text-slate-800 font-semibold">{log.userEmail}</td>
                  <td className="py-3 px-4">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                        log.action === 'create'
                          ? 'bg-emerald-100 text-emerald-800'
                          : log.action === 'update'
                          ? 'bg-blue-100 text-blue-800'
                          : log.action === 'delete'
                          ? 'bg-rose-100 text-rose-800'
                          : 'bg-purple-100 text-purple-800'
                      }`}
                    >
                      {log.action}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-bold text-slate-700">{log.entity}</td>
                  <td className="py-3 px-4 text-slate-500 text-[11px]">
                    {typeof log.details === 'string' 
                      ? log.details 
                      : (log.details && Object.keys(log.details).length > 0)
                        ? Object.entries(log.details).map(([k, v]) => `${k}: ${v}`).join(', ')
                        : 'Action recorded'}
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
