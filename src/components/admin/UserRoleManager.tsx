import React, { useState, useMemo } from 'react';
import { useSchool } from '../../context/SchoolContext';
import { CmsUserAccount, CmsUserRole } from '../../types/school';
import {
  ALL_CMS_MODULE_IDS,
  buildDefaultCmsUsers,
  DEFAULT_HOSTING_CONFIG,
  ROLE_DEFINITIONS,
} from '../../utils/hostingSystemDefaults';
import {
  UserPlus,
  LogOut,
  Trash2,
  Edit3,
  Lock,
  Unlock,
  X,
} from 'lucide-react';

export const UserRoleManager: React.FC = () => {
  const {
    data,
    currentCmsUser,
    isStandaloneMode,
    switchCmsUserQuick,
    logoutCmsUser,
    addCmsUser,
    updateCmsUser,
    deleteCmsUser,
    clearActivityLogs,
    updateHostingConfig,
  } = useSchool();

  const usersList = useMemo(
    () =>
      data.cmsUsers && data.cmsUsers.length > 0
        ? data.cmsUsers
        : buildDefaultCmsUsers(data),
    [data]
  );

  // Never fall back to fictional pre-populated activity logs
  const activityLogs = useMemo(() => data.activityLogs || [], [data.activityLogs]);

  const hostingCfg = data.hostingConfig || DEFAULT_HOSTING_CONFIG;

  const [activeSubTab, setActiveSubTab] = useState<'users' | 'server_db' | 'audit_logs'>('users');
  const [editingUser, setEditingUser] = useState<CmsUserAccount | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [formErrorMsg, setFormErrorMsg] = useState<string | null>(null);

  // Form states for new/editing user
  const [formUsername, setFormUsername] = useState('');
  const [formFullNameBn, setFormFullNameBn] = useState('');
  const [formDesignationBn, setFormDesignationBn] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formMobile, setFormMobile] = useState('');
  const [formRole, setFormRole] = useState<CmsUserRole>('office_operator');
  const [formPassword, setFormPassword] = useState('');
  const [formStatus, setFormStatus] = useState<'active' | 'suspended'>('active');
  const [formAllowedModules, setFormAllowedModules] = useState<string[]>(
    ROLE_DEFINITIONS.office_operator.defaultModules
  );

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? null : prev));
    }, 3600);
  };

  // Count active super_admins to enforce last-super-admin protection
  const activeSuperAdmins = useMemo(
    () => usersList.filter((u) => u.role === 'super_admin' && u.status === 'active'),
    [usersList]
  );

  const isOnlyActiveSuperAdmin = (userId: string) =>
    activeSuperAdmins.length <= 1 && activeSuperAdmins.some((u) => u.id === userId);

  const openCreateModal = () => {
    setEditingUser(null);
    setFormErrorMsg(null);
    setFormUsername('');
    setFormFullNameBn('');
    setFormDesignationBn('');
    setFormEmail('');
    setFormMobile('');
    setFormRole('office_operator');
    setFormPassword(''); // Never prefill password
    setFormStatus('active');
    setFormAllowedModules(ROLE_DEFINITIONS.office_operator.defaultModules);
    setIsAddModalOpen(true);
  };

  const openEditModal = (user: CmsUserAccount) => {
    setEditingUser(user);
    setFormErrorMsg(null);
    setFormUsername(user.username);
    setFormFullNameBn(user.fullNameBn);
    setFormDesignationBn(user.designationBn);
    setFormEmail(user.email);
    setFormMobile(user.mobile);
    setFormRole(user.role);
    setFormPassword(''); // Never prefill existing password; leave blank to keep current
    setFormStatus(user.status);
    // Preserve explicit empty array [] if admin assigned zero modules
    setFormAllowedModules(
      Array.isArray(user.allowedModules)
        ? user.allowedModules
        : ROLE_DEFINITIONS[user.role].defaultModules
    );
    setIsAddModalOpen(true);
  };

  const handleRolePresetChange = (nextRole: CmsUserRole) => {
    setFormRole(nextRole);
    setFormAllowedModules(ROLE_DEFINITIONS[nextRole].defaultModules);
  };

  const toggleModulePermission = (modId: string) => {
    setFormAllowedModules((prev) =>
      prev.includes(modId) ? prev.filter((id) => id !== modId) : [...prev, modId]
    );
  };

  const handleDeleteUser = (user: CmsUserAccount) => {
    if (isOnlyActiveSuperAdmin(user.id)) {
      showToast('সর্বশেষ সচল সুপার অ্যাডমিন অ্যাকাউন্ট মুছে ফেলা যাবে না।');
      return;
    }
    deleteCmsUser(user.id);
    showToast(`"${user.fullNameBn}" ইউজার মুছে ফেলা হয়েছে।`);
  };

  const handleSaveUser = (e: React.FormEvent) => {
    e.preventDefault();
    setFormErrorMsg(null);

    const cleanUsername = formUsername.trim();
    const normalizedUsername = cleanUsername.toLowerCase();
    const cleanFullName = formFullNameBn.trim();
    const cleanEmail = formEmail.trim();
    const normalizedEmail = cleanEmail.toLowerCase();
    const cleanPassword = formPassword.trim();

    if (!cleanUsername || !cleanFullName) {
      setFormErrorMsg('ইউজারনেম এবং পূর্ণ নাম আবশ্যক।');
      return;
    }

    if (!editingUser && cleanPassword.length < 6) {
      setFormErrorMsg('নতুন ইউজারের জন্য ন্যূনতম ৬ অক্ষরের পাসওয়ার্ড প্রদান করুন।');
      return;
    }

    if (editingUser && cleanPassword.length > 0 && cleanPassword.length < 6) {
      setFormErrorMsg('নতুন পাসওয়ার্ড ন্যূনতম ৬ অক্ষরের হতে হবে।');
      return;
    }

    // Prevent duplicate normalized usernames
    const duplicateUsername = usersList.find(
      (u) =>
        u.id !== editingUser?.id &&
        u.username.trim().toLowerCase() === normalizedUsername
    );
    if (duplicateUsername) {
      setFormErrorMsg(`"${cleanUsername}" ইউজারনেমটি ইতিমধ্যে ব্যবহৃত হয়েছে। ভিন্ন ইউজারনেম দিন।`);
      return;
    }

    // Prevent duplicate normalized emails
    if (normalizedEmail) {
      const duplicateEmail = usersList.find(
        (u) =>
          u.id !== editingUser?.id &&
          (u.email || '').trim().toLowerCase() === normalizedEmail
      );
      if (duplicateEmail) {
        setFormErrorMsg(`"${cleanEmail}" ইমেইল ঠিকানাটি ইতিমধ্যে অন্য ইউজারের জন্য ব্যবহৃত হয়েছে।`);
        return;
      }
    }

    // Protect the last active super_admin from demotion or suspension
    if (editingUser && isOnlyActiveSuperAdmin(editingUser.id)) {
      if (formRole !== 'super_admin') {
        setFormErrorMsg('সর্বশেষ সচল সুপার অ্যাডমিনের রোল পরিবর্তন করা যাবে না।');
        return;
      }
      if (formStatus !== 'active') {
        setFormErrorMsg('সর্বশেষ সচল সুপার অ্যাডমিন অ্যাকাউন্ট স্থগিত করা যাবে না।');
        return;
      }
    }

    if (editingUser) {
      const updates: Partial<CmsUserAccount> = {
        username: cleanUsername,
        fullNameBn: cleanFullName,
        designationBn: formDesignationBn.trim(),
        email: cleanEmail,
        mobile: formMobile.trim(),
        role: formRole,
        status: formStatus,
        allowedModules: [...formAllowedModules],
      };
      if (cleanPassword) {
        updates.password = cleanPassword;
        updates.isDemoAccount = false;
        updates.requiresPasswordSetup = false;
      }
      updateCmsUser(editingUser.id, updates);
      showToast(`"${cleanFullName}"-এর ইউজার প্রোফাইল ও পারমিশন আপডেট হয়েছে!`);
    } else {
      addCmsUser({
        username: cleanUsername,
        fullNameBn: cleanFullName,
        designationBn: formDesignationBn.trim() || ROLE_DEFINITIONS[formRole].labelBn,
        email: cleanEmail || `${normalizedUsername}@school.edu.bd`,
        mobile: formMobile.trim() || data.profile.mobile,
        role: formRole,
        password: cleanPassword,
        status: formStatus,
        allowedModules: [...formAllowedModules],
        isDemoAccount: false,
        requiresPasswordSetup: false,
      });
      showToast(`নতুন ইউজার "${cleanFullName}" তৈরি করা হয়েছে!`);
    }

    setIsAddModalOpen(false);
  };

  return (
    <div className="space-y-4 text-xs text-slate-700">
      {toastMsg && (
        <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-950 font-medium flex items-center justify-between">
          <span>{toastMsg}</span>
          <button
            type="button"
            onClick={() => setToastMsg(null)}
            className="text-emerald-700 hover:text-emerald-950 cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      {/* Unified Sub-Tab & Action Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="inline-flex items-center p-1 bg-slate-100 border border-slate-200 rounded-lg w-fit">
          <button
            type="button"
            onClick={() => setActiveSubTab('users')}
            className={`px-3 py-1.5 rounded-md text-xs cursor-pointer transition-colors whitespace-nowrap ${
              activeSubTab === 'users'
                ? 'bg-white text-slate-900 shadow-2xs font-semibold'
                : 'text-slate-600 hover:text-slate-900 font-medium'
            }`}
          >
            ইউজার ও রোল ({usersList.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveSubTab('server_db')}
            className={`px-3 py-1.5 rounded-md text-xs cursor-pointer transition-colors whitespace-nowrap ${
              activeSubTab === 'server_db'
                ? 'bg-white text-slate-900 shadow-2xs font-semibold'
                : 'text-slate-600 hover:text-slate-900 font-medium'
            }`}
          >
            ডাটাবেজ ও হোস্টিং
          </button>
          <button
            type="button"
            onClick={() => setActiveSubTab('audit_logs')}
            className={`px-3 py-1.5 rounded-md text-xs cursor-pointer transition-colors whitespace-nowrap ${
              activeSubTab === 'audit_logs'
                ? 'bg-white text-slate-900 shadow-2xs font-semibold'
                : 'text-slate-600 hover:text-slate-900 font-medium'
            }`}
          >
            অ্যাক্টিভিটি লগ ({activityLogs.length})
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md border border-slate-200 bg-white cursor-pointer">
            {hostingCfg.requireCmsLogin ? (
              <Lock className="w-3.5 h-3.5 text-slate-900" />
            ) : (
              <Unlock className="w-3.5 h-3.5 text-slate-400" />
            )}
            <span className="font-medium text-slate-700">লগইন লক</span>
            <input
              type="checkbox"
              checked={Boolean(hostingCfg.requireCmsLogin)}
              onChange={(e) => updateHostingConfig({ requireCmsLogin: e.target.checked })}
              className="w-3.5 h-3.5 accent-slate-900"
            />
          </label>

          {hostingCfg.requireCmsLogin && (
            <button
              type="button"
              onClick={logoutCmsUser}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-medium cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5 text-slate-500" />
              <span>লগআউট</span>
            </button>
          )}

          {activeSubTab === 'users' && (
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-slate-900 hover:bg-slate-800 text-white font-semibold cursor-pointer transition-colors"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>নতুন ইউজার</span>
            </button>
          )}
        </div>
      </div>

      {/* Tab 1: Users & Role Table */}
      {activeSubTab === 'users' && (
        <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold text-slate-600">
                  <th className="py-2.5 px-3">ইউজারের নাম ও পদবি</th>
                  <th className="py-2.5 px-3">ইউজারনেম ও নিরাপত্তা</th>
                  <th className="py-2.5 px-3">রোল ও অ্যাক্সেস স্তর</th>
                  <th className="py-2.5 px-3 text-right">অনুমোদিত মডিউল</th>
                  <th className="py-2.5 px-3">অবস্থা</th>
                  <th className="py-2.5 px-3 text-right">অ্যাকশন</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-xs">
                {usersList.map((u) => {
                  const roleMeta = ROLE_DEFINITIONS[u.role];
                  const isCurrent = currentCmsUser?.id === u.id;
                  const modCount = Array.isArray(u.allowedModules)
                    ? u.allowedModules.length
                    : roleMeta.defaultModules.length;
                  const lastAdminProtected = isOnlyActiveSuperAdmin(u.id);

                  return (
                    <tr
                      key={u.id}
                      className={`hover:bg-slate-50/80 transition-colors ${
                        isCurrent ? 'bg-emerald-50/30' : ''
                      }`}
                    >
                      <td className="py-2.5 px-3">
                        <div className="font-semibold text-slate-900 flex items-center gap-1.5">
                          <span>{u.fullNameBn}</span>
                          {isCurrent && (
                            <span className="text-[10px] font-bold text-emerald-800">
                              (সক্রিয়)
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {[u.designationBn, u.mobile].filter(Boolean).join(' · ')}
                        </div>
                      </td>
                      <td className="py-2.5 px-3 font-mono text-[11px] text-slate-700 whitespace-nowrap tabular-nums">
                        <div>ইউজার: {u.username}</div>
                        <div className="text-slate-400">
                          {u.requiresPasswordSetup || !u.password
                            ? 'পাসওয়ার্ড: সেটআপ প্রয়োজন'
                            : 'পাসওয়ার্ড: •••••••• (সুরক্ষিত)'}
                        </div>
                      </td>
                      <td className="py-2.5 px-3 whitespace-nowrap">
                        <span className="font-semibold text-slate-800">
                          {roleMeta.labelBn}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono text-[11px] text-slate-700 whitespace-nowrap tabular-nums">
                        {modCount}টি মডিউল
                      </td>
                      <td className="py-2.5 px-3 whitespace-nowrap">
                        <span
                          className={`font-medium ${
                            u.status === 'active' ? 'text-emerald-700' : 'text-rose-700'
                          }`}
                        >
                          {u.status === 'active' ? 'সচল' : 'স্থগিত'}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          {!isStandaloneMode && !isCurrent && u.status === 'active' && (
                            <button
                              type="button"
                              onClick={() => {
                                switchCmsUserQuick(u.id);
                                showToast(
                                  `"${u.fullNameBn}" (${roleMeta.labelBn}) হিসেবে ভিউ সুইচ করা হয়েছে!`
                                );
                              }}
                              className="px-2.5 py-1 rounded border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-[11px] font-medium cursor-pointer"
                              title="লোকাল স্টুডিওতে এই রোলের ভিউ পরীক্ষা করুন"
                            >
                              সুইচ করুন
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => openEditModal(u)}
                            className="p-1.5 rounded border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 cursor-pointer"
                            title="সম্পাদনা ও পারমিশন"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={lastAdminProtected}
                            onClick={() => handleDeleteUser(u)}
                            className="p-1.5 rounded border border-slate-200 bg-white hover:bg-rose-50 disabled:opacity-35 disabled:cursor-not-allowed text-rose-700 cursor-pointer"
                            title={
                              lastAdminProtected
                                ? 'সর্বশেষ সচল সুপার অ্যাডমিন মুছে ফেলা যাবে না'
                                : 'মুছে ফেলুন'
                            }
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 2: Server & Database Settings */}
      {activeSubTab === 'server_db' && (
        <div className="bg-white rounded-lg border border-slate-200 p-4 space-y-4">
          <div className="border-b border-slate-200 pb-3">
            <h3 className="font-bold text-slate-900 text-sm">
              হোস্টিং সার্ভার ও ডাটাবেজ কানেকশন প্রিসেট (cPanel PHP/MySQL ও Node.js)
            </h3>
            <p className="text-slate-500 text-[11px] mt-0.5">
              কমপ্লিট হোস্টেড ওয়েবসাইট (.ZIP) ডাউনলোড করলে এই কনফিগারেশনগুলো স্বয়ংক্রিয়ভাবে{' '}
              <code>api/config.php</code>, <code>install.php</code> এবং{' '}
              <code>server/index.mjs</code> ফাইলে যুক্ত হয়ে যাবে।
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-slate-800 mb-1">
                ডিফল্ট ব্যাকএন্ড সার্ভার ইঞ্জিন
              </label>
              <select
                value={hostingCfg.backendEngine || 'auto'}
                onChange={(e) =>
                  updateHostingConfig({
                    backendEngine: e.target.value as 'auto' | 'php_mysql' | 'node_server',
                  })
                }
                className="w-full px-3 py-2 rounded-md border border-slate-200 bg-slate-50 text-xs font-medium"
              >
                <option value="auto">
                  উভয়ই (cPanel PHP + MySQL/SQLite এবং Node.js Express সার্ভার)
                </option>
                <option value="php_mysql">
                  শুধুমাত্র cPanel শেয়ার্ড হোস্টিং (PHP + MySQL / SQLite)
                </option>
                <option value="node_server">
                  শুধুমাত্র Node.js ফুল-স্ট্যাক সার্ভার (Express + SQLite/MySQL)
                </option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-800 mb-1">
                প্রতিষ্ঠানের ডোমেইন ইউআরএল (Site Domain)
              </label>
              <input
                type="text"
                value={hostingCfg.siteDomain || data.seo.canonicalUrl || ''}
                onChange={(e) => updateHostingConfig({ siteDomain: e.target.value })}
                placeholder="https://your-school.edu.bd"
                className="w-full px-3 py-2 rounded-md border border-slate-200 bg-slate-50 font-mono text-xs"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-800 mb-1">
                MySQL Database Host (cPanel)
              </label>
              <input
                type="text"
                value={hostingCfg.dbHost || 'localhost'}
                onChange={(e) => updateHostingConfig({ dbHost: e.target.value })}
                className="w-full px-3 py-2 rounded-md border border-slate-200 bg-slate-50 font-mono text-xs"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-800 mb-1">
                MySQL Database Name (ডিফল্ট নাম)
              </label>
              <input
                type="text"
                value={hostingCfg.dbName || 'edusite_school_db'}
                onChange={(e) => updateHostingConfig({ dbName: e.target.value })}
                className="w-full px-3 py-2 rounded-md border border-slate-200 bg-slate-50 font-mono text-xs"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-800 mb-1">
                MySQL Database Username
              </label>
              <input
                type="text"
                value={hostingCfg.dbUser || 'root'}
                onChange={(e) => updateHostingConfig({ dbUser: e.target.value })}
                className="w-full px-3 py-2 rounded-md border border-slate-200 bg-slate-50 font-mono text-xs"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-800 mb-1">
                টেবিল প্রিফিক্স (Table Prefix)
              </label>
              <input
                type="text"
                value={hostingCfg.dbPrefix || 'edu_'}
                onChange={(e) => updateHostingConfig({ dbPrefix: e.target.value })}
                className="w-full px-3 py-2 rounded-md border border-slate-200 bg-slate-50 font-mono text-xs"
              />
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Activity & Audit Logs */}
      {activeSubTab === 'audit_logs' && (
        <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
          <div className="p-3 border-b border-slate-200 flex items-center justify-between">
            <span className="font-semibold text-slate-900">
              সর্বশেষ সম্পাদনা ও লগইন অ্যাক্টিভিটি লগ
            </span>
            {activityLogs.length > 0 && (
              <button
                type="button"
                onClick={clearActivityLogs}
                className="text-[11px] text-rose-700 hover:underline cursor-pointer"
              >
                লগ পরিষ্কার করুন
              </button>
            )}
          </div>
          {activityLogs.length === 0 ? (
            <div className="p-8 text-center text-slate-500 text-xs">
              এখনো কোনো অ্যাক্টিভিটি লগ রেকর্ড হয়নি।
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold text-slate-600">
                    <th className="py-2 px-3">ইউজার</th>
                    <th className="py-2 px-3">রোল</th>
                    <th className="py-2 px-3">কার্যক্রম বিবরণ</th>
                    <th className="py-2 px-3 text-right">সময়কাল</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-xs">
                  {activityLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-50/70">
                      <td className="py-2 px-3 font-semibold text-slate-900 whitespace-nowrap">
                        {log.userNameBn}
                      </td>
                      <td className="py-2 px-3 text-slate-600 whitespace-nowrap">
                        {ROLE_DEFINITIONS[log.userRole]?.labelBn || log.userRole}
                      </td>
                      <td className="py-2 px-3 text-slate-700">{log.actionBn}</td>
                      <td className="py-2 px-3 text-right font-mono text-[11px] text-slate-500 whitespace-nowrap tabular-nums">
                        {new Date(log.timestamp).toLocaleString('bn-BD')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Create / Edit User & Permissions Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden border border-slate-200">
            <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-sm">
                {editingUser ? 'ইউজার প্রোফাইল ও মডিউল পারমিশন সম্পাদনা' : 'নতুন সিএমএস ইউজার তৈরি'}
              </h3>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="p-1 rounded hover:bg-slate-100 text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveUser} className="p-5 overflow-y-auto space-y-4 text-xs">
              {formErrorMsg && (
                <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 font-medium">
                  {formErrorMsg}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block font-semibold text-slate-800 mb-1">
                    পূর্ণ নাম (বাংলায়) *
                  </label>
                  <input
                    type="text"
                    required
                    value={formFullNameBn}
                    onChange={(e) => setFormFullNameBn(e.target.value)}
                    placeholder="যেমন: মো: রফিকুল ইসলাম"
                    className="w-full px-3 py-2 rounded-md border border-slate-200 bg-slate-50"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-800 mb-1">
                    পদবি / দায়িত্ব
                  </label>
                  <input
                    type="text"
                    value={formDesignationBn}
                    onChange={(e) => setFormDesignationBn(e.target.value)}
                    placeholder="যেমন: অফিস সহকারী কাম কম্পিউটার অপারেটর"
                    className="w-full px-3 py-2 rounded-md border border-slate-200 bg-slate-50"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-800 mb-1">
                    লগইন ইউজারনেম (Username) *
                  </label>
                  <input
                    type="text"
                    required
                    value={formUsername}
                    onChange={(e) => setFormUsername(e.target.value)}
                    placeholder="যেমন: operator2"
                    className="w-full px-3 py-2 rounded-md border border-slate-200 bg-slate-50 font-mono"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-800 mb-1">
                    {editingUser
                      ? 'নতুন পাসওয়ার্ড (অপরিবর্তিত রাখতে ফাঁকা রাখুন)'
                      : 'লগইন পাসওয়ার্ড (ন্যূনতম ৬ অক্ষর) *'}
                  </label>
                  <input
                    type="password"
                    required={!editingUser}
                    value={formPassword}
                    onChange={(e) => setFormPassword(e.target.value)}
                    placeholder={editingUser ? 'নতুন পাসওয়ার্ড দিলে পরিবর্তন হবে' : 'পাসওয়ার্ড লিখুন'}
                    className="w-full px-3 py-2 rounded-md border border-slate-200 bg-slate-50 font-mono"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-800 mb-1">
                    ইউজার রোল (Role Preset)
                  </label>
                  <select
                    value={formRole}
                    disabled={Boolean(editingUser && isOnlyActiveSuperAdmin(editingUser.id))}
                    onChange={(e) => handleRolePresetChange(e.target.value as CmsUserRole)}
                    className="w-full px-3 py-2 rounded-md border border-slate-200 bg-slate-50 font-medium disabled:opacity-50"
                  >
                    <option value="super_admin">সুপার অ্যাডমিন (প্রধান শিক্ষক — সকল মডিউল)</option>
                    <option value="office_operator">অফিস অপারেটর (নোটিশ, ভর্তি, ফি, গ্যালারি)</option>
                    <option value="teacher">শিক্ষক লগইন (অনলাইন স্কুল, একাডেমিক, ফলাফল)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-800 mb-1">
                    অ্যাকাউন্টের অবস্থা
                  </label>
                  <select
                    value={formStatus}
                    disabled={Boolean(editingUser && isOnlyActiveSuperAdmin(editingUser.id))}
                    onChange={(e) =>
                      setFormStatus(e.target.value as 'active' | 'suspended')
                    }
                    className="w-full px-3 py-2 rounded-md border border-slate-200 bg-slate-50 font-medium disabled:opacity-50"
                  >
                    <option value="active">সচল (Active)</option>
                    <option value="suspended">সাময়িক স্থগিত (Suspended)</option>
                  </select>
                </div>
              </div>

              {/* Module Permissions Matrix */}
              <div className="pt-2 border-t border-slate-200 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold text-slate-900">
                    মডিউল অ্যাক্সেস পারমিশন ({formAllowedModules.length}টি নির্বাচিত)
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setFormAllowedModules(ALL_CMS_MODULE_IDS.map((m) => m.id))
                      }
                      className="text-[11px] text-emerald-800 hover:underline cursor-pointer"
                    >
                      সবগুলো নির্বাচন
                    </button>
                    <span>·</span>
                    <button
                      type="button"
                      onClick={() =>
                        setFormAllowedModules(ROLE_DEFINITIONS[formRole].defaultModules)
                      }
                      className="text-[11px] text-slate-600 hover:underline cursor-pointer"
                    >
                      রোল ডিফল্ট
                    </button>
                    <span>·</span>
                    <button
                      type="button"
                      onClick={() => setFormAllowedModules([])}
                      className="text-[11px] text-rose-700 hover:underline cursor-pointer"
                    >
                      সবগুলো বাতিল (০টি)
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-52 overflow-y-auto p-2.5 rounded-md border border-slate-200 bg-slate-50">
                  {ALL_CMS_MODULE_IDS.map((mod) => {
                    const checked = formAllowedModules.includes(mod.id);
                    return (
                      <label
                        key={mod.id}
                        className="flex items-center gap-2 p-1.5 rounded bg-white border border-slate-200/80 cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleModulePermission(mod.id)}
                          className="w-3.5 h-3.5 accent-slate-900"
                        />
                        <span className="truncate text-slate-800">{mod.labelBn}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-md border border-slate-200 text-slate-700 font-medium cursor-pointer"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-md bg-slate-900 hover:bg-slate-800 text-white font-semibold cursor-pointer"
                >
                  ইউজার সংরক্ষণ করুন
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
