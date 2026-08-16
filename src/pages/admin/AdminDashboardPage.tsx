/**
 * SoftDows EduWeb - Admin CMS Dashboard Hub
 * High-level institutional analytics, quick content actions, notices preview, and audit event feed.
 */

import React, { useState, useEffect } from 'react';
import { useInstitution } from '@/src/context/InstitutionContext';
import { useLanguage } from '@/src/context/LanguageContext';
import { useAuth } from '@/src/context/AuthContext';
import { RouterLink, useRouter } from '@/src/lib/router/Router';
import { InstitutionService } from '@/src/lib/services/institutionService';
import { formatLocalizedNumber, formatLocalizedDate } from '@/src/lib/utils/formatters';
import { NoticeItem, TeacherProfile, AuditLog } from '@/src/types';
import {
  Bell,
  Users,
  FileText,
  Eye,
  PlusCircle,
  Settings,
  Sparkles,
  ArrowRight,
  Shield,
  Activity,
  Download,
  Image,
  ExternalLink,
  ChevronRight,
} from 'lucide-react';

export const AdminDashboardPage: React.FC = () => {
  const { institution } = useInstitution();
  const { language, t, localize } = useLanguage();
  const { user, role } = useAuth();
  const { navigate } = useRouter();

  const [notices, setNotices] = useState<NoticeItem[]>([]);
  const [teachers, setTeachers] = useState<TeacherProfile[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);

  useEffect(() => {
    let isMounted = true;
    Promise.all([
      InstitutionService.getNotices('all'),
      InstitutionService.getTeachers(),
      InstitutionService.getAuditLogs(),
    ]).then(([nList, tList, aList]) => {
      if (isMounted) {
        setNotices(nList);
        setTeachers(tList);
        setAuditLogs(aList.slice(0, 6));
      }
    });
    return () => {
      isMounted = false;
    };
  }, []);

  const institutionName = localize(institution.nameBangla, institution.nameEnglish);
  const publishedNoticesCount = notices.filter((n) => n.status === 'published').length;

  return (
    <div className="space-y-8">
      {/* Top Welcome Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-emerald-950 to-slate-900 text-white rounded-2xl p-6 sm:p-8 shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 bg-emerald-500/20 text-emerald-300 text-xs px-3 py-1 rounded-full font-semibold">
            <Shield className="w-3.5 h-3.5" />
            <span>EduWeb Institutional Control Center</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            {language === 'bn' ? `স্বাগতম, ${user?.displayName || 'প্রশাসক'}` : `Welcome, ${user?.displayName || 'Administrator'}`}
          </h1>
          <p className="text-xs sm:text-sm text-emerald-100/80">
            {institutionName} • {t('eiin')} {formatLocalizedNumber(institution.eiin, language)}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <RouterLink
            to="/admin/content/notices?action=new"
            className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-bold px-4 py-2.5 rounded-xl shadow-md transition-all cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            <span>{language === 'bn' ? 'নতুন নোটিশ দিন' : 'Publish Notice'}</span>
          </RouterLink>

          <RouterLink
            to="/"
            className="inline-flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs sm:text-sm font-medium px-4 py-2.5 rounded-xl transition-all"
          >
            <ExternalLink className="w-4 h-4" />
            <span className="hidden sm:inline">{language === 'bn' ? 'লাইভ সাইট' : 'Live Website'}</span>
          </RouterLink>
        </div>
      </div>

      {/* KPI Metrics Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs space-y-2">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold">{language === 'bn' ? 'মোট নোটিশ' : 'Total Notices'}</span>
            <div className="p-2 rounded-xl bg-amber-50 text-amber-600">
              <Bell className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-black text-slate-900 font-mono">
            {formatLocalizedNumber(notices.length, language)}
          </p>
          <p className="text-[11px] text-emerald-700 font-medium">
            {formatLocalizedNumber(publishedNoticesCount, language)} {language === 'bn' ? 'টি লাইভ প্রকাশিত' : 'Published Live'}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs space-y-2">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold">{language === 'bn' ? 'নিবন্ধিত শিক্ষক' : 'Active Faculty'}</span>
            <div className="p-2 rounded-xl bg-blue-50 text-blue-600">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-black text-slate-900 font-mono">
            {formatLocalizedNumber(teachers.length, language)}
          </p>
          <p className="text-[11px] text-slate-500">
            {language === 'bn' ? 'শিক্ষক প্রোফাইল' : 'Faculty Profiles'}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs space-y-2">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold">{language === 'bn' ? 'ডাউনলোড ফাইল' : 'Downloadable Docs'}</span>
            <div className="p-2 rounded-xl bg-teal-50 text-teal-600">
              <Download className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-black text-slate-900 font-mono">
            {formatLocalizedNumber('12', language)}
          </p>
          <p className="text-[11px] text-slate-500 font-mono">PDF & Docs</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs space-y-2">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold">{language === 'bn' ? 'ওয়েব সাইট ভিউ' : 'Monthly Views'}</span>
            <div className="p-2 rounded-xl bg-purple-50 text-purple-600">
              <Eye className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-black text-slate-900 font-mono">
            {formatLocalizedNumber('18,450', language)}
          </p>
          <p className="text-[11px] text-emerald-700 font-medium">↑ +14% this week</p>
        </div>
      </div>

      {/* Main Grid: Recent Notices & Quick Modules */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Recent Notices Management Table */}
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div className="flex items-center gap-2">
              <Bell className="w-5 h-5 text-emerald-700" />
              <h2 className="text-base sm:text-lg font-bold text-slate-900">
                {language === 'bn' ? 'সাম্প্রতিক নোটিশসমূহ' : 'Recent Institutional Notices'}
              </h2>
            </div>
            <RouterLink
              to="/admin/content/notices"
              className="text-xs font-bold text-emerald-700 hover:text-emerald-900 flex items-center gap-1"
            >
              <span>{language === 'bn' ? 'সকল নোটিশ পরিচালনা' : 'Manage All'}</span>
              <ChevronRight className="w-4 h-4" />
            </RouterLink>
          </div>

          {notices.length === 0 ? (
            <div className="p-8 text-center bg-slate-50 rounded-xl text-slate-500">
              <p className="text-sm font-medium">{t('noDataFound')}</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 overflow-hidden">
              {notices.slice(0, 5).map((notice) => (
                <div
                  key={notice.id}
                  className="py-3 flex items-center justify-between gap-4 hover:bg-slate-50 px-2 rounded-lg transition-colors"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="bg-slate-100 text-slate-700 text-[10px] font-bold px-2 py-0.5 rounded">
                        {notice.category}
                      </span>
                      <span className="text-[11px] text-slate-400 font-mono">
                        {formatLocalizedDate(notice.publishDate, language)}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          notice.status === 'published'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {notice.status}
                      </span>
                    </div>
                    <h3 className="text-xs sm:text-sm font-bold text-slate-800 truncate">
                      {localize(notice.titleBangla, notice.titleEnglish)}
                    </h3>
                  </div>

                  <RouterLink
                    to={`/admin/content/notices?edit=${notice.id}`}
                    className="text-xs font-semibold text-emerald-700 hover:text-emerald-900 bg-emerald-50 hover:bg-emerald-100 px-3 py-1.5 rounded-lg transition-colors shrink-0"
                  >
                    {t('edit')}
                  </RouterLink>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Quick Shortcuts & Audit Activity */}
        <div className="lg:col-span-4 space-y-6">
          {/* Quick Shortcuts */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-3">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider border-b border-slate-100 pb-2">
              {language === 'bn' ? 'দ্রুত অ্যাকশন' : 'Quick Actions'}
            </h2>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <RouterLink
                to="/admin/institution/info"
                className="p-3 bg-slate-50 hover:bg-emerald-50 text-slate-800 hover:text-emerald-800 rounded-xl border border-slate-200 transition-colors flex flex-col items-center text-center gap-1 font-semibold"
              >
                <Settings className="w-5 h-5 text-emerald-600" />
                <span>{language === 'bn' ? 'প্রতিষ্ঠান সেটিংস' : 'Settings'}</span>
              </RouterLink>

              <RouterLink
                to="/admin/institution/teachers"
                className="p-3 bg-slate-50 hover:bg-emerald-50 text-slate-800 hover:text-emerald-800 rounded-xl border border-slate-200 transition-colors flex flex-col items-center text-center gap-1 font-semibold"
              >
                <Users className="w-5 h-5 text-blue-600" />
                <span>{language === 'bn' ? 'শিক্ষক তালিকা' : 'Teachers'}</span>
              </RouterLink>

              <RouterLink
                to="/admin/website/theme"
                className="p-3 bg-slate-50 hover:bg-emerald-50 text-slate-800 hover:text-emerald-800 rounded-xl border border-slate-200 transition-colors flex flex-col items-center text-center gap-1 font-semibold"
              >
                <Sparkles className="w-5 h-5 text-purple-600" />
                <span>{language === 'bn' ? 'থিম স্টাইলার' : 'Theme'}</span>
              </RouterLink>

              <RouterLink
                to="/admin/system/audit-logs"
                className="p-3 bg-slate-50 hover:bg-emerald-50 text-slate-800 hover:text-emerald-800 rounded-xl border border-slate-200 transition-colors flex flex-col items-center text-center gap-1 font-semibold"
              >
                <Activity className="w-5 h-5 text-amber-600" />
                <span>{language === 'bn' ? 'অডিট লগ' : 'Audit Trail'}</span>
              </RouterLink>
            </div>
          </div>

          {/* Audit Event Snippet */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-3">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider border-b border-slate-100 pb-2 flex items-center justify-between">
              <span>{language === 'bn' ? 'সাম্প্রতিক পরিবর্তন লগ' : 'Recent Audit Logs'}</span>
              <Activity className="w-4 h-4 text-emerald-600" />
            </h2>

            {auditLogs.length === 0 ? (
              <p className="text-xs text-slate-400 italic">No activity logged yet.</p>
            ) : (
              <div className="space-y-2 text-xs text-slate-600">
                {auditLogs.map((log) => (
                  <div key={log.id} className="p-2 bg-slate-50 rounded-lg border border-slate-100 space-y-0.5">
                    <div className="flex items-center justify-between text-[10px] text-slate-400">
                      <span className="font-bold text-slate-700 uppercase">{log.action}</span>
                      <span className="font-mono">{new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                    <p className="text-slate-800 font-medium truncate">
                      {typeof log.details === 'string' 
                        ? log.details 
                        : (log.details && Object.keys(log.details).length > 0)
                          ? `${Object.keys(log.details).length} field(s) updated`
                          : 'Details recorded'}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
