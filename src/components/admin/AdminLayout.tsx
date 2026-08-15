/**
 * SoftDows EduWeb - Admin Layout Frame & Auth Guard
 */

import React, { useState } from 'react';
import { useAuth } from '@/src/context/AuthContext';
import { useRouter } from '@/src/lib/router/Router';
import { AdminSidebar } from './AdminSidebar';
import { AdminNavbar } from './AdminNavbar';

export const AdminLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const { navigate } = useRouter();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // If not authenticated, prompt or redirect to admin login
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 max-w-md w-full text-center space-y-4 shadow-2xl">
          <div className="w-12 h-12 rounded-xl bg-emerald-600/20 border border-emerald-500/30 text-emerald-400 flex items-center justify-center mx-auto text-xl font-bold">
            S
          </div>
          <h2 className="text-xl font-bold text-white">SoftDows EduWeb CMS</h2>
          <p className="text-sm text-slate-400">
            অ্যাডমিন প্যানেলে প্রবেশের জন্য আপনার অ্যাকাউন্টে লগইন করুন।
          </p>
          <button
            type="button"
            onClick={() => navigate('/admin/login')}
            className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-semibold py-2.5 rounded-lg transition-colors cursor-pointer"
          >
            লগইন পেজে যান
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col antialiased">
      {/* Sidebar */}
      <AdminSidebar
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
      />

      {/* Main Content Area */}
      <div className="lg:pl-64 flex flex-col min-h-screen">
        <AdminNavbar onToggleMobileSidebar={() => setMobileSidebarOpen(!mobileSidebarOpen)} />

        <main className="flex-1 p-4 sm:p-6 md:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
};
