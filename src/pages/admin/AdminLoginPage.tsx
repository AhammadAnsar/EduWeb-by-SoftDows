/**
 * SoftDows EduWeb - Admin Authentication & Role Tester Screen
 */

import React, { useState } from 'react';
import { useAuth } from '@/src/context/AuthContext';
import { useLanguage } from '@/src/context/LanguageContext';
import { useInstitution } from '@/src/context/InstitutionContext';
import { useRouter, RouterLink } from '@/src/lib/router/Router';
import { UserRole } from '@/src/types';
import { Shield, Lock, Mail, ArrowRight, ArrowLeft, Loader2, AlertCircle } from 'lucide-react';
import { validateEmail } from '@/src/lib/validation/validators';

export const AdminLoginPage: React.FC = () => {
  const { login, loginAs } = useAuth();
  const { language, localize } = useLanguage();
  const { institution } = useInstitution();
  const { navigate } = useRouter();

  const [email, setEmail] = useState('admin@institution.edu.bd');
  const [password, setPassword] = useState('password123');
  const [selectedRole, setSelectedRole] = useState<UserRole>('institution_admin');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const institutionName = localize(institution.nameBangla, institution.nameEnglish);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!email.trim()) {
      setErrorMessage(language === 'bn' ? 'অনুগ্রহ করে ইমেইল লিখুন।' : 'Please enter an email address.');
      return;
    }

    if (!validateEmail(email)) {
      setErrorMessage(language === 'bn' ? 'সঠিক ইমেইল ঠিকানা প্রদান করুন।' : 'Please provide a valid email address.');
      return;
    }

    setIsSubmitting(true);
    try {
      await login(email, password, selectedRole);
      navigate('/admin/dashboard');
    } catch (err: any) {
      setErrorMessage(err.message || (language === 'bn' ? 'লগইন ব্যর্থ হয়েছে।' : 'Login failed.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleQuickRole = async (targetRole: UserRole) => {
    setSelectedRole(targetRole);
    setErrorMessage(null);
    setIsSubmitting(true);
    try {
      await loginAs(targetRole, email);
      navigate('/admin/dashboard');
    } catch (err: any) {
      setErrorMessage(err.message || 'Login failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col justify-center items-center p-4 relative antialiased">
      {/* Background pattern */}
      <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#10b981_1px,transparent_1px)] [background-size:24px_24px]" />

      <div className="max-w-md w-full relative z-10 space-y-6">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <RouterLink to="/" className="inline-flex items-center gap-1.5 hover:text-emerald-400 transition-colors">
            <ArrowLeft className="w-4 h-4" />
            <span>{language === 'bn' ? 'মূল ওয়েবসাইটে ফিরুন' : 'Back to Website'}</span>
          </RouterLink>

          <span className="font-mono text-emerald-400">SoftDows EduWeb CMS</span>
        </div>

        {/* Card */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6">
          <div className="text-center space-y-2">
            <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto shadow-inner">
              <Shield className="w-7 h-7" />
            </div>
            <h1 className="text-xl font-bold text-white tracking-tight">
              {language === 'bn' ? 'অ্যাডমিন কন্ট্রোল প্যানেল' : 'Admin Management Login'}
            </h1>
            <p className="text-xs text-slate-400 line-clamp-1">
              {institutionName}
            </p>
          </div>

          {errorMessage && (
            <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-xl flex items-center gap-2.5 text-xs text-red-400">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300">
                {language === 'bn' ? 'ইমেইল বা ইউজারনেম' : 'Email or Username'}
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-600 focus:outline-none focus:border-emerald-500"
                  placeholder="admin@institution.edu.bd"
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300">
                {language === 'bn' ? 'পাসওয়ার্ড' : 'Password'}
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-600 focus:outline-none focus:border-emerald-500"
                  required
                />
              </div>
            </div>

            {/* Quick RBAC Role Selection for testing */}
            <div className="space-y-1.5 pt-2">
              <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                {language === 'bn' ? 'অ্যাক্সেস রোল নির্বাচন করুন (RBAC Quick-Switch)' : 'Access Role Preset (RBAC):'}
              </label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { r: 'institution_admin', label: 'Institution Admin' },
                  { r: 'super_admin', label: 'Super Admin' },
                  { r: 'editor', label: 'Editor' },
                  { r: 'publisher', label: 'Publisher' },
                ].map((item) => (
                  <button
                    key={item.r}
                    type="button"
                    onClick={() => handleQuickRole(item.r as UserRole)}
                    disabled={isSubmitting}
                    className={`px-3 py-2 rounded-xl text-xs font-semibold border text-left transition-all cursor-pointer ${
                      selectedRole === item.r
                        ? 'bg-emerald-600/20 border-emerald-500 text-emerald-300'
                        : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full mt-4 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold py-2.5 rounded-xl transition-colors shadow-lg hover:shadow-emerald-600/20 flex items-center justify-center gap-2 text-xs sm:text-sm cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>{language === 'bn' ? 'যাচাই করা হচ্ছে...' : 'Verifying...'}</span>
                </>
              ) : (
                <>
                  <span>{language === 'bn' ? 'কন্ট্রোল প্যানেলে প্রবেশ করুন' : 'Sign in to Dashboard'}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="text-center pt-2 border-t border-slate-800/80">
            <p className="text-[11px] text-slate-500">
              SoftDows EduWeb Enterprise • Secure Tenant Access
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

