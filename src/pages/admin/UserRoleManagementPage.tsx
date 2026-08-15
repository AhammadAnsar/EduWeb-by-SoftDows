/**
 * SoftDows EduWeb - User & Role-Based Access Control (RBAC) CMS
 * Manage administrative user accounts, roles (super_admin, admin, editor, publisher, viewer).
 */

import React, { useState } from 'react';
import { useAuth } from '@/src/context/AuthContext';
import { useLanguage } from '@/src/context/LanguageContext';
import { UserProfile, UserRole } from '@/src/types';
import { formatLocalizedDate } from '@/src/lib/utils/formatters';
import { Shield, Plus, Trash2, Edit2, CheckCircle, UserCheck, AlertCircle, Save, X } from 'lucide-react';

const ROLES: Array<{ role: UserRole; label: string; desc: string }> = [
  { role: 'super_admin', label: 'Super Admin', desc: 'Full root access to all system settings & users' },
  { role: 'admin', label: 'Admin', desc: 'Manage content, teachers, notices, and configurations' },
  { role: 'editor', label: 'Editor', desc: 'Create and edit drafts for notices, events, and pages' },
  { role: 'publisher', label: 'Publisher', desc: 'Approve and publish pending notices and downloads' },
  { role: 'viewer', label: 'Viewer', desc: 'Read-only access to the admin dashboard' },
];

export const UserRoleManagementPage: React.FC = () => {
  const { user: currentUser, hasRole } = useAuth();
  const { language, t } = useLanguage();

  const [users, setUsers] = useState<UserProfile[]>([
    {
      uid: 'usr-1',
      email: 'admin@softdows.edu.bd',
      displayName: 'Principal Mahmudul Hasan',
      role: 'super_admin',
      tenantId: 'demo-tenant',
      permissions: ['all'],
      isActive: true,
      lastLogin: new Date().toISOString(),
      createdAt: '2025-01-01T00:00:00Z',
      updatedAt: new Date().toISOString(),
    },
    {
      uid: 'usr-2',
      email: 'ict.teacher@school.edu.bd',
      displayName: 'Farhana Akter (ICT Head)',
      role: 'admin',
      tenantId: 'demo-tenant',
      permissions: ['content_manage', 'notice_publish'],
      isActive: true,
      lastLogin: '2026-02-14T09:20:00Z',
      createdAt: '2025-02-10T00:00:00Z',
      updatedAt: new Date().toISOString(),
    },
    {
      uid: 'usr-3',
      email: 'editor@school.edu.bd',
      displayName: 'Kamrul Islam (Senior Teacher)',
      role: 'editor',
      tenantId: 'demo-tenant',
      permissions: ['draft_create'],
      isActive: true,
      lastLogin: '2026-02-12T14:10:00Z',
      createdAt: '2025-03-01T00:00:00Z',
      updatedAt: new Date().toISOString(),
    },
  ]);

  const [isEditing, setIsEditing] = useState(false);
  const [editingUid, setEditingUid] = useState<string | null>(null);

  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<UserRole>('editor');

  const openCreate = () => {
    setEditingUid(null);
    setDisplayName('');
    setEmail('');
    setRole('editor');
    setIsEditing(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !displayName.trim()) return;

    const payload: UserProfile = {
      uid: editingUid || 'usr-' + Date.now(),
      email: email.trim(),
      displayName: displayName.trim(),
      role,
      tenantId: 'demo-tenant',
      permissions: ['content_manage'],
      isActive: true,
      lastLogin: new Date().toISOString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    if (editingUid) {
      setUsers(users.map((u) => (u.uid === editingUid ? payload : u)));
    } else {
      setUsers([...users, payload]);
    }
    setIsEditing(false);
  };

  const toggleActive = (uid: string) => {
    setUsers(users.map((u) => (u.uid === uid ? { ...u, isActive: !u.isActive } : u)));
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-purple-50 text-purple-700">
              <Shield className="w-5 h-5" />
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
              {language === 'bn' ? 'ব্যবহারকারী ও রোল ম্যানেজমেন্ট (RBAC)' : 'Admin Users & Roles'}
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            {language === 'bn'
              ? 'অ্যাডমিন, শিক্ষক ও প্রকাশকদের জন্য বিভিন্ন ভূমিকার অনুমতি ও অ্যাকাউন্ট পরিচালনা।'
              : 'Manage role assignments, access permissions, and administrative staff accounts.'}
          </p>
        </div>

        {hasRole('super_admin') && (
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-bold px-4 py-2.5 rounded-xl shadow-md cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{language === 'bn' ? 'নতুন ইউজার যোগ করুন' : 'Add User'}</span>
          </button>
        )}
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase font-semibold border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">ব্যবহারকারীর নাম ও ইমেইল</th>
                <th className="py-3 px-4">রোল (Role)</th>
                <th className="py-3 px-4">স্ট্যাটাস</th>
                <th className="py-3 px-4">সর্বশেষ লগইন</th>
                <th className="py-3 px-4 text-right">অ্যাকশন</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((u) => (
                <tr key={u.uid} className="hover:bg-slate-50">
                  <td className="py-3 px-4">
                    <p className="font-bold text-slate-900">{u.displayName}</p>
                    <p className="text-[11px] text-slate-400 font-mono">{u.email}</p>
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`px-2.5 py-1 rounded text-[10px] font-bold uppercase tracking-wider ${
                        u.role === 'super_admin'
                          ? 'bg-purple-100 text-purple-800'
                          : u.role === 'admin'
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {u.role}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`inline-flex items-center gap-1 text-[11px] font-semibold ${
                        u.isActive ? 'text-emerald-600' : 'text-slate-400'
                      }`}
                    >
                      <span className={`w-2 h-2 rounded-full ${u.isActive ? 'bg-emerald-500' : 'bg-slate-300'}`} />
                      <span>{u.isActive ? 'Active' : 'Disabled'}</span>
                    </span>
                  </td>
                  <td className="py-3 px-4 text-slate-500 font-mono">
                    {u.lastLogin ? formatLocalizedDate(u.lastLogin, language) : 'Never'}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => toggleActive(u.uid)}
                      className="text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
                    >
                      {u.isActive ? 'Disable' : 'Enable'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {isEditing && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 space-y-4 text-xs animate-fadeIn">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h2 className="text-base font-bold text-slate-900">ইউজার অ্যাকাউন্ট তৈরি করুন</h2>
              <button type="button" onClick={() => setIsEditing(false)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">পূর্ণ নাম *</label>
                <input
                  type="text"
                  required
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">ইমেইল ঠিকানা *</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">রোল ও অনুমতি (Role)</label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as UserRole)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
                >
                  {ROLES.map((r) => (
                    <option key={r.role} value={r.role}>
                      {r.label} - {r.desc}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="px-4 py-2 rounded-lg text-slate-600 hover:bg-slate-100 font-semibold"
                >
                  {t('cancel')}
                </button>
                <button
                  type="submit"
                  className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-5 py-2 rounded-lg cursor-pointer"
                >
                  {t('save')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
