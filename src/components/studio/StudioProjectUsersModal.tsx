import React, { useEffect, useState } from 'react';
import {
  X,
  Users,
  Plus,
  Edit2,
  Trash2,
  Shield,
  Lock,
  CheckCircle2,
  AlertCircle,
  KeyRound,
  Save,
  Loader2,
} from 'lucide-react';
import { WebsiteProjectMeta } from '../../types/project';
import { CmsUserAccount, CmsUserRole } from '../../types/school';
import { useSchool } from '../../context/SchoolContext';
import { ALL_CMS_MODULE_IDS, ROLE_DEFINITIONS } from '../../utils/hostingSystemDefaults';

interface StudioProjectUsersModalProps {
  project: WebsiteProjectMeta | null;
  onClose: () => void;
  onSaved: (message: string) => void;
}

export const StudioProjectUsersModal: React.FC<StudioProjectUsersModalProps> = ({
  project,
  onClose,
  onSaved,
}) => {
  const { getProjectUsersAndGate, updateProjectUsers } = useSchool();

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [users, setUsers] = useState<CmsUserAccount[]>([]);
  const [requireCmsLogin, setRequireCmsLogin] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const [editingUser, setEditingUser] = useState<CmsUserAccount | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [form, setForm] = useState({
    username: '',
    fullNameBn: '',
    designationBn: '',
    email: '',
    mobile: '',
    role: 'office_operator' as CmsUserRole,
    password: '',
    status: 'active' as 'active' | 'suspended',
    allowedModules: [...ROLE_DEFINITIONS.office_operator.defaultModules] as string[],
  });

  useEffect(() => {
    if (!project) return;
    let active = true;
    setLoading(true);
    setErrorMsg('');
    setEditingUser(null);
    setIsAdding(false);
    void getProjectUsersAndGate(project.id)
      .then((res) => {
        if (!active) return;
        setUsers(res.users);
        setRequireCmsLogin(res.requireCmsLogin);
      })
      .catch(() => {
        if (active) setErrorMsg('প্রজেক্টের ইউজার তালিকা লোড করতে সমস্যা হয়েছে।');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [project, getProjectUsersAndGate]);

  if (!project) return null;

  const activeSuperAdminCount = users.filter(
    (u) => u.role === 'super_admin' && u.status === 'active'
  ).length;

  const startAddUser = () => {
    setEditingUser(null);
    setForm({
      username: '',
      fullNameBn: '',
      designationBn: '',
      email: '',
      mobile: '',
      role: 'office_operator',
      password: '',
      status: 'active',
      allowedModules: [...ROLE_DEFINITIONS.office_operator.defaultModules],
    });
    setErrorMsg('');
    setIsAdding(true);
  };

  const startEditUser = (u: CmsUserAccount) => {
    setIsAdding(false);
    setEditingUser(u);
    setForm({
      username: u.username,
      fullNameBn: u.fullNameBn,
      designationBn: u.designationBn,
      email: u.email || '',
      mobile: u.mobile || '',
      role: u.role,
      password: '',
      status: u.status,
      allowedModules:
        Array.isArray(u.allowedModules) && u.allowedModules.length > 0
          ? [...u.allowedModules]
          : [...ROLE_DEFINITIONS[u.role].defaultModules],
    });
    setErrorMsg('');
  };

  const handleRoleChange = (nextRole: CmsUserRole) => {
    setForm((prev) => ({
      ...prev,
      role: nextRole,
      allowedModules: [...ROLE_DEFINITIONS[nextRole].defaultModules],
    }));
  };

  const toggleModule = (modId: string) => {
    setForm((prev) => ({
      ...prev,
      allowedModules: prev.allowedModules.includes(modId)
        ? prev.allowedModules.filter((id) => id !== modId)
        : [...prev.allowedModules, modId],
    }));
  };

  const handleApplyUserForm = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedUsername = form.username.trim().toLowerCase().replace(/[^a-z0-9._-]/g, '');
    if (!cleanedUsername || !form.fullNameBn.trim()) {
      setErrorMsg('ইউজারনেম এবং পূর্ণ নাম আবশ্যক।');
      return;
    }

    const duplicate = users.some(
      (u) => u.username.toLowerCase() === cleanedUsername && u.id !== editingUser?.id
    );
    if (duplicate) {
      setErrorMsg('এই ইউজারনেমটি ইতোমধ্যেই ব্যবহৃত হচ্ছে।');
      return;
    }

    if (editingUser) {
      // Prevent demoting or suspending the last active super admin
      const isLastSuper =
        editingUser.role === 'super_admin' &&
        editingUser.status === 'active' &&
        activeSuperAdminCount <= 1;
      if (isLastSuper && (form.role !== 'super_admin' || form.status !== 'active')) {
        setErrorMsg('অন্তত একজন সক্রিয় সুপার অ্যাডমিন থাকা আবশ্যক।');
        return;
      }

      setUsers((prev) =>
        prev.map((u) =>
          u.id === editingUser.id
            ? {
                ...u,
                username: cleanedUsername,
                fullNameBn: form.fullNameBn.trim(),
                designationBn: form.designationBn.trim() || ROLE_DEFINITIONS[form.role].labelBn,
                email: form.email.trim(),
                mobile: form.mobile.trim(),
                role: form.role,
                status: form.status,
                allowedModules: form.allowedModules,
                password: form.password.trim() ? form.password.trim() : u.password,
                requiresPasswordSetup: form.password.trim() ? false : u.requiresPasswordSetup,
              }
            : u
        )
      );
      setEditingUser(null);
    } else {
      const newUser: CmsUserAccount = {
        id: `user-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        username: cleanedUsername,
        fullNameBn: form.fullNameBn.trim(),
        designationBn: form.designationBn.trim() || ROLE_DEFINITIONS[form.role].labelBn,
        email: form.email.trim(),
        mobile: form.mobile.trim(),
        role: form.role,
        password: form.password.trim(),
        status: form.status,
        allowedModules: form.allowedModules,
        createdAt: new Date().toISOString(),
        isDemoAccount: false,
        requiresPasswordSetup: !form.password.trim(),
      };
      setUsers((prev) => [...prev, newUser]);
      setIsAdding(false);
    }
    setErrorMsg('');
  };

  const handleDeleteUser = (u: CmsUserAccount) => {
    if (u.role === 'super_admin' && u.status === 'active' && activeSuperAdminCount <= 1) {
      setErrorMsg('সর্বশেষ সক্রিয় সুপার অ্যাডমিন মুছে ফেলা যাবে না।');
      return;
    }
    setUsers((prev) => prev.filter((item) => item.id !== u.id));
    setErrorMsg('');
  };

  const handleSaveAll = async () => {
    setSaving(true);
    setErrorMsg('');
    try {
      await updateProjectUsers(project.id, users, requireCmsLogin);
      onSaved(`“${project.nameBn}”-এর ইউজার ও অ্যাক্সেস সেটিংস সংরক্ষিত হয়েছে।`);
      onClose();
    } catch {
      setErrorMsg('ইউজার তালিকা সংরক্ষণ করতে সমস্যা হয়েছে।');
    } finally {
      setSaving(false);
    }
  };

  const inputCls =
    'w-full px-3 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white text-xs focus:outline-none focus:border-[#005A43]';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-[2px] p-4">
      <div className="bg-white dark:bg-[#111922] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden text-xs">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 bg-slate-50 dark:bg-slate-900/70 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-[#005A43] text-white flex items-center justify-center shrink-0">
              <Users className="w-4.5 h-4.5" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white truncate">
                স্টুডিও ইউজার ম্যানেজমেন্ট — {project.nameBn}
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                EIIN: {project.eiin || '—'} · সিএমএস রোল, পাসওয়ার্ড ও মডিউল অ্যাক্সেস নিয়ন্ত্রণ
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center text-slate-500 dark:text-slate-300 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {loading ? (
            <div className="py-12 flex items-center justify-center gap-2 text-slate-500">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>প্রজেক্টের ইউজার তথ্য লোড হচ্ছে...</span>
            </div>
          ) : (
            <>
              {/* CMS Login Gate Toggle */}
              <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <Lock className="w-4 h-4 text-[#005A43] dark:text-emerald-400 shrink-0" />
                  <div>
                    <div className="font-bold text-slate-900 dark:text-white">
                      সিএমএস লগইন সুরক্ষা (Login Gate)
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      চালু থাকলে ওয়েবসাইটের CMS-এ প্রবেশ করতে ইউজারনেম ও পাসওয়ার্ড আবশ্যক হবে।
                    </div>
                  </div>
                </div>
                <label className="inline-flex items-center gap-2 cursor-pointer font-semibold text-slate-800 dark:text-slate-200">
                  <input
                    type="checkbox"
                    checked={requireCmsLogin}
                    onChange={(e) => setRequireCmsLogin(e.target.checked)}
                    className="w-4 h-4 accent-[#005A43] rounded"
                  />
                  <span>{requireCmsLogin ? 'চালু আছে' : 'বন্ধ আছে'}</span>
                </label>
              </div>

              {errorMsg && (
                <div className="px-3.5 py-2.5 rounded-lg border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/30 text-rose-700 dark:text-rose-300 font-semibold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {/* Add / Edit User Form */}
              {(isAdding || editingUser) && (
                <form
                  onSubmit={handleApplyUserForm}
                  className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-900/60 space-y-3.5"
                >
                  <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-800">
                    <h4 className="font-bold text-slate-900 dark:text-white">
                      {editingUser ? `ইউজার সম্পাদনা: ${editingUser.fullNameBn}` : 'নতুন সিএমএস ইউজার যুক্ত করুন'}
                    </h4>
                    <button
                      type="button"
                      onClick={() => {
                        setIsAdding(false);
                        setEditingUser(null);
                      }}
                      className="text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block font-semibold mb-1">পূর্ণ নাম *</label>
                      <input
                        type="text"
                        required
                        value={form.fullNameBn}
                        onChange={(e) => setForm({ ...form, fullNameBn: e.target.value })}
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className="block font-semibold mb-1">ইউজারনেম (ইংরেজি) *</label>
                      <input
                        type="text"
                        required
                        value={form.username}
                        onChange={(e) => setForm({ ...form, username: e.target.value })}
                        placeholder="admin / operator1"
                        className={`${inputCls} font-mono`}
                      />
                    </div>
                    <div>
                      <label className="block font-semibold mb-1">পদবী</label>
                      <input
                        type="text"
                        value={form.designationBn}
                        onChange={(e) => setForm({ ...form, designationBn: e.target.value })}
                        className={inputCls}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                    <div>
                      <label className="block font-semibold mb-1">রোল (Role)</label>
                      <select
                        value={form.role}
                        onChange={(e) => handleRoleChange(e.target.value as CmsUserRole)}
                        className={inputCls}
                      >
                        <option value="super_admin">সুপার অ্যাডমিন</option>
                        <option value="office_operator">অফিস অপারেটর</option>
                        <option value="teacher">শিক্ষক</option>
                      </select>
                    </div>
                    <div>
                      <label className="block font-semibold mb-1">অ্যাকাউন্ট স্ট্যাটাস</label>
                      <select
                        value={form.status}
                        onChange={(e) =>
                          setForm({ ...form, status: e.target.value as 'active' | 'suspended' })
                        }
                        className={inputCls}
                      >
                        <option value="active">সক্রিয় (Active)</option>
                        <option value="suspended">স্থগিত (Suspended)</option>
                      </select>
                    </div>
                    <div>
                      <label className="block font-semibold mb-1">
                        {editingUser ? 'নতুন পাসওয়ার্ড (ঐচ্ছিক)' : 'পাসওয়ার্ড'}
                      </label>
                      <input
                        type="password"
                        value={form.password}
                        onChange={(e) => setForm({ ...form, password: e.target.value })}
                        placeholder={editingUser ? 'অপরিবর্তিত রাখতে খালি রাখুন' : 'পাসওয়ার্ড লিখুন'}
                        className={`${inputCls} font-mono`}
                      />
                    </div>
                    <div>
                      <label className="block font-semibold mb-1">মোবাইল / ইমেইল</label>
                      <input
                        type="text"
                        value={form.mobile}
                        onChange={(e) => setForm({ ...form, mobile: e.target.value })}
                        placeholder="01XXXXXXXXX"
                        className={`${inputCls} font-mono`}
                      />
                    </div>
                  </div>

                  {/* Granular Module Access */}
                  <div className="space-y-1.5">
                    <label className="block font-semibold text-slate-700 dark:text-slate-300">
                      অনুমোদিত সিএমএস মডিউল ({form.allowedModules.length}/{ALL_CMS_MODULE_IDS.length})
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-1.5 max-h-36 overflow-y-auto p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950">
                      {ALL_CMS_MODULE_IDS.map((mod) => (
                        <label
                          key={mod.id}
                          className="flex items-center gap-1.5 text-[11px] text-slate-700 dark:text-slate-300 cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={form.allowedModules.includes(mod.id)}
                            onChange={() => toggleModule(mod.id)}
                            className="w-3.5 h-3.5 accent-[#005A43] rounded"
                          />
                          <span className="truncate">{mod.labelBn}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setIsAdding(false);
                        setEditingUser(null);
                      }}
                      className="px-3 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-medium cursor-pointer"
                    >
                      বাতিল
                    </button>
                    <button
                      type="submit"
                      className="px-3.5 py-1.5 rounded-md bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-950 font-semibold cursor-pointer"
                    >
                      তালিকায় যোগ / আপডেট করুন
                    </button>
                  </div>
                </form>
              )}

              {/* Users List Header */}
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-900 dark:text-white">
                  প্রজেক্টের নিবন্ধিত ইউজার ({users.length} জন)
                </span>
                {!isAdding && !editingUser && (
                  <button
                    type="button"
                    onClick={startAddUser}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#005A43] hover:bg-[#004433] text-white font-semibold cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>নতুন ইউজার</span>
                  </button>
                )}
              </div>

              {/* Users Table */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-slate-50 dark:bg-slate-900/70 text-slate-600 dark:text-slate-400 font-semibold border-b border-slate-200 dark:border-slate-800 text-[11px]">
                    <tr>
                      <th className="p-3">নাম ও ইউজারনেম</th>
                      <th className="p-3">রোল</th>
                      <th className="p-3">পাসওয়ার্ড</th>
                      <th className="p-3">স্ট্যাটাস</th>
                      <th className="p-3 text-right">অ্যাকশন</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {users.map((u) => (
                      <tr key={u.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                        <td className="p-3">
                          <div className="font-semibold text-slate-900 dark:text-white">{u.fullNameBn}</div>
                          <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                            @{u.username} · {u.designationBn}
                          </div>
                        </td>
                        <td className="p-3">
                          <span className="inline-flex items-center gap-1 font-semibold text-slate-700 dark:text-slate-200">
                            <Shield className="w-3 h-3 text-[#005A43] dark:text-emerald-400" />
                            {ROLE_DEFINITIONS[u.role]?.labelBn || u.role}
                          </span>
                        </td>
                        <td className="p-3">
                          {u.password ? (
                            <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-medium">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              সেট করা আছে
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-400 font-medium">
                              <KeyRound className="w-3.5 h-3.5" />
                              সেট করা নেই
                            </span>
                          )}
                        </td>
                        <td className="p-3">
                          <span
                            className={`font-semibold ${
                              u.status === 'active'
                                ? 'text-emerald-700 dark:text-emerald-400'
                                : 'text-rose-600 dark:text-rose-400'
                            }`}
                          >
                            {u.status === 'active' ? 'সক্রিয়' : 'স্থগিত'}
                          </span>
                        </td>
                        <td className="p-3 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => startEditUser(u)}
                              className="p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 cursor-pointer"
                              title="সম্পাদনা"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteUser(u)}
                              className="p-1.5 rounded hover:bg-rose-50 dark:hover:bg-rose-950/40 text-rose-600 dark:text-rose-400 cursor-pointer"
                              title="মুছুন"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 flex items-center justify-end gap-2 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 font-medium cursor-pointer"
          >
            বন্ধ করুন
          </button>
          <button
            type="button"
            disabled={loading || saving}
            onClick={() => void handleSaveAll()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#005A43] hover:bg-[#004433] dark:bg-emerald-600 dark:hover:bg-emerald-500 disabled:opacity-60 text-white font-semibold cursor-pointer"
          >
            {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
            <span>পরিবর্তন সংরক্ষণ করুন</span>
          </button>
        </div>
      </div>
    </div>
  );
};
