import React, { useEffect, useState } from 'react';
import { useSchool } from '../../context/SchoolContext';
import { buildDefaultCmsUsers, ROLE_DEFINITIONS } from '../../utils/hostingSystemDefaults';
import { Lock, ArrowLeft, Eye, EyeOff } from 'lucide-react';

interface CmsLoginGateProps {
  onBackToPublicSite: () => void;
}

export const CmsLoginGate: React.FC<CmsLoginGateProps> = ({ onBackToPublicSite }) => {
  const {
    data,
    isStandaloneMode,
    loginCmsUser,
    switchCmsUserQuick,
    updateCmsUser,
    importDatabase
  } = useSchool();

  const isHardStandaloneBuild =
    typeof window !== 'undefined' &&
    Boolean((window as unknown as Record<string, unknown>).__EDUSITE_STANDALONE_CMS__);

  const usersList =
    data.cmsUsers && data.cmsUsers.length > 0
      ? data.cmsUsers
      : buildDefaultCmsUsers(data);

  const primarySuperAdmin =
    usersList.find((u) => u.role === 'super_admin' && u.status === 'active') ||
    usersList[0];

  const [serverRequiresSetup, setServerRequiresSetup] = useState<boolean | null>(null);

  useEffect(() => {
    if (!isHardStandaloneBuild) return;
    let cancelled = false;
    fetch('/api/v1/auth/me', {
      credentials: 'same-origin',
      headers: { Accept: 'application/json' }
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((info) => {
        if (!cancelled && info && typeof info.requiresSetup === 'boolean') {
          setServerRequiresSetup(info.requiresSetup);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [isHardStandaloneBuild]);

  const needsInitialHostedSetup =
    isStandaloneMode &&
    (serverRequiresSetup !== null
      ? serverRequiresSetup
      : Boolean(
          primarySuperAdmin &&
            (Boolean(primarySuperAdmin.requiresPasswordSetup) || !primarySuperAdmin.password)
        ));

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [setupFullName, setSetupFullName] = useState(
    primarySuperAdmin?.fullNameBn || data.profile.headNameBn || 'প্রধান শিক্ষক'
  );
  const [setupUsername, setSetupUsername] = useState(
    primarySuperAdmin?.username || 'admin'
  );
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const hydratePrivateCmsStateFromServer = async () => {
    if (!isHardStandaloneBuild) return;
    try {
      const stateRes = await fetch('/api/v1/cms/state', {
        credentials: 'same-origin',
        headers: { Accept: 'application/json' }
      });
      if (stateRes.ok) {
        const fullState = await stateRes.json();
        if (fullState && fullState.profile) {
          importDatabase(fullState);
        }
      }
    } catch {
      // Keep local state if server state fetch fails
    }
  };

  const handleInitialAdminSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const cleanUser = setupUsername.trim();
    const cleanName = setupFullName.trim();
    if (!cleanUser || !cleanName) {
      setErrorMsg('অ্যাডমিন ইউজারনেম ও পূর্ণ নাম আবশ্যক।');
      return;
    }
    if (password.length < 8) {
      setErrorMsg('পাসওয়ার্ড ন্যূনতম ৮ অক্ষরের হতে হবে।');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg('পাসওয়ার্ড এবং নিশ্চিতকরণ পাসওয়ার্ড মিলছে না।');
      return;
    }

    setIsSubmitting(true);
    try {
      if (isHardStandaloneBuild) {
        const res = await fetch('/api/v1/auth/setup', {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            username: cleanUser,
            fullNameBn: cleanName,
            password
          })
        });
        if (!res.ok) {
          const errPayload = await res.json().catch(() => null);
          setErrorMsg(
            errPayload?.error || 'সার্ভারে সুপার অ্যাডমিন সেটআপ সম্পন্ন করা যায়নি।'
          );
          return;
        }
        await hydratePrivateCmsStateFromServer();
      }

      if (primarySuperAdmin) {
        updateCmsUser(primarySuperAdmin.id, {
          username: cleanUser,
          fullNameBn: cleanName,
          password: isHardStandaloneBuild ? '' : password,
          isDemoAccount: false,
          requiresPasswordSetup: false,
          status: 'active'
        });
        switchCmsUserQuick(primarySuperAdmin.id);
      }
    } catch {
      setErrorMsg('সার্ভারের সাথে সংযোগ করা যায়নি। আবার চেষ্টা করুন।');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!username.trim() || !password.trim()) {
      setErrorMsg('ইউজারনেম এবং পাসওয়ার্ড প্রদান করুন।');
      return;
    }

    setIsSubmitting(true);
    try {
      if (isHardStandaloneBuild) {
        const res = await fetch('/api/v1/auth/login', {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            username: username.trim(),
            password: password.trim()
          })
        });
        if (!res.ok) {
          const errPayload = await res.json().catch(() => null);
          setErrorMsg(
            errPayload?.error || 'ভুল ইউজারনেম অথবা পাসওয়ার্ড! সঠিক তথ্য দিয়ে আবার চেষ্টা করুন।'
          );
          return;
        }
        const payload = await res.json().catch(() => null);
        await hydratePrivateCmsStateFromServer();
        if (payload?.user?.id) {
          switchCmsUserQuick(payload.user.id);
          return;
        }
      }

      const result = loginCmsUser(username.trim(), password.trim());
      if (!result.success) {
        setErrorMsg(result.message);
      }
    } catch {
      setErrorMsg('সার্ভারের সাথে সংযোগ করা যায়নি। আবার চেষ্টা করুন।');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex flex-col justify-between p-4 sm:p-6">
      <div className="max-w-md w-full mx-auto flex items-center justify-between">
        <button
          type="button"
          onClick={onBackToPublicSite}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>ওয়েবসাইটে ফিরে যান</span>
        </button>

        {data.profile.eiin && (
          <span className="text-xs text-slate-400 font-mono tabular-nums">
            EIIN {data.profile.eiin}
          </span>
        )}
      </div>

      <div className="max-w-md w-full mx-auto my-8 bg-white border border-slate-200 rounded-lg p-6 sm:p-8 space-y-6">
        <div className="flex items-center gap-3 pb-4 border-b border-slate-200">
          {data.profile.logoUrl ? (
            <img
              src={data.profile.logoUrl}
              alt={data.profile.nameBn}
              className="w-10 h-10 rounded-md border border-slate-200 object-contain p-0.5 shrink-0"
            />
          ) : (
            <div className="w-10 h-10 rounded-md bg-slate-900 text-white text-xs font-semibold flex items-center justify-center shrink-0">
              CMS
            </div>
          )}
          <div className="min-w-0">
            <h1 className="text-sm font-semibold text-slate-900 truncate">
              {data.profile.nameBn}
            </h1>
            <p className="text-xs text-slate-500">
              {needsInitialHostedSetup
                ? 'প্রাথমিক সুপার অ্যাডমিন সেটআপ'
                : 'সিএমএস লগইন'}
            </p>
          </div>
        </div>

        {errorMsg && (
          <div className="p-3 rounded-md bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium">
            {errorMsg}
          </div>
        )}

        {needsInitialHostedSetup ? (
          <form onSubmit={handleInitialAdminSetup} className="space-y-4 text-xs">
            <p className="text-slate-600 leading-relaxed">
              সিএমএস চালু করতে সুপার অ্যাডমিন ইউজারনেম ও ন্যূনতম ৮ অক্ষরের পাসওয়ার্ড নির্ধারণ করুন।
            </p>

            <div>
              <label className="block font-medium text-slate-700 mb-1">পূর্ণ নাম</label>
              <input
                type="text"
                required
                value={setupFullName}
                onChange={(e) => setSetupFullName(e.target.value)}
                className="w-full px-3 py-2 rounded-md bg-white border border-slate-200 text-slate-900 focus:outline-none focus:border-slate-400"
              />
            </div>

            <div>
              <label className="block font-medium text-slate-700 mb-1">ইউজারনেম</label>
              <input
                type="text"
                required
                value={setupUsername}
                onChange={(e) => setSetupUsername(e.target.value)}
                className="w-full px-3 py-2 rounded-md bg-white border border-slate-200 text-slate-900 font-mono focus:outline-none focus:border-slate-400"
              />
            </div>

            <div>
              <label className="block font-medium text-slate-700 mb-1">
                পাসওয়ার্ড (ন্যূনতম ৮ অক্ষর)
              </label>
              <input
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3 py-2 rounded-md bg-white border border-slate-200 text-slate-900 font-mono focus:outline-none focus:border-slate-400"
              />
            </div>

            <div>
              <label className="block font-medium text-slate-700 mb-1">
                পাসওয়ার্ড নিশ্চিত করুন
              </label>
              <input
                type="password"
                required
                minLength={8}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full px-3 py-2 rounded-md bg-white border border-slate-200 text-slate-900 font-mono focus:outline-none focus:border-slate-400"
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-2 px-4 rounded-md bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white font-semibold text-xs cursor-pointer transition-colors"
            >
              {isSubmitting ? 'সেটআপ হচ্ছে...' : 'অ্যাকাউন্ট সক্রিয় করুন'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div>
              <label className="block font-medium text-slate-700 mb-1">
                ইউজারনেম অথবা ইমেইল
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="ইউজারনেম"
                autoComplete="username"
                className="w-full px-3 py-2 rounded-md bg-white border border-slate-200 text-slate-900 font-mono focus:outline-none focus:border-slate-400"
              />
            </div>

            <div>
              <label className="block font-medium text-slate-700 mb-1">পাসওয়ার্ড</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  className="w-full pl-3 pr-9 py-2 rounded-md bg-white border border-slate-200 text-slate-900 font-mono focus:outline-none focus:border-slate-400"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-2 px-4 rounded-md bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white font-semibold text-xs cursor-pointer transition-colors flex items-center justify-center gap-1.5"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>প্রবেশ করুন</span>
            </button>
          </form>
        )}

        {/* Quick Role Preview — Local Studio only */}
        {!isStandaloneMode && (
          <div className="pt-4 border-t border-slate-200 space-y-2">
            <div className="text-[11px] font-medium text-slate-500">
              লোকাল স্টুডিও রোল প্রিভিউ
            </div>
            <div className="divide-y divide-slate-100 border border-slate-200 rounded-md">
              {usersList
                .filter((u) => u.status === 'active')
                .map((u) => {
                  const roleMeta = ROLE_DEFINITIONS[u.role];
                  return (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() => switchCmsUserQuick(u.id)}
                      className="w-full px-3 py-2 text-left hover:bg-slate-50 flex items-center justify-between gap-2 transition-colors cursor-pointer"
                    >
                      <span className="text-xs font-medium text-slate-800 truncate">
                        {roleMeta.labelBn} · {u.fullNameBn}
                      </span>
                      <span className="text-[11px] text-slate-400 font-mono shrink-0">
                        {u.username}
                      </span>
                    </button>
                  );
                })}
            </div>
          </div>
        )}
      </div>

      <div className="text-center text-[11px] text-slate-400">
        {data.profile.nameBn}
      </div>
    </div>
  );
};
