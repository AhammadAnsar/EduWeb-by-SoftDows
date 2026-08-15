/**
 * SoftDows EduWeb - Accessible Empty State Component
 */

import React, { ReactNode } from 'react';
import { Inbox, FileText, Award, Image, Download, Search, Users } from 'lucide-react';

export type EmptyStateVariant = 'default' | 'notices' | 'results' | 'gallery' | 'downloads' | 'search' | 'users';

interface EmptyStateProps {
  title?: string;
  description?: string;
  icon?: ReactNode;
  variant?: EmptyStateVariant;
  action?: ReactNode;
  compact?: boolean;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title = 'কোনো তথ্য পাওয়া যায়নি',
  description = 'বর্তমানে প্রদর্শনের জন্য কোনো ডেটা বিদ্যমান নেই।',
  icon,
  variant = 'default',
  action,
  compact = false,
}) => {
  const getPresetIcon = () => {
    if (icon) return icon;
    switch (variant) {
      case 'notices':
        return <FileText className="w-6 h-6 text-amber-600" />;
      case 'results':
        return <Award className="w-6 h-6 text-indigo-600" />;
      case 'gallery':
        return <Image className="w-6 h-6 text-emerald-600" />;
      case 'downloads':
        return <Download className="w-6 h-6 text-blue-600" />;
      case 'search':
        return <Search className="w-6 h-6 text-slate-500" />;
      case 'users':
        return <Users className="w-6 h-6 text-slate-500" />;
      default:
        return <Inbox className="w-6 h-6 text-slate-400" />;
    }
  };

  return (
    <div
      role="status"
      aria-label={title}
      className={`flex flex-col items-center justify-center text-center rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 p-6 sm:p-8 ${
        compact ? 'py-6' : 'py-14 sm:py-16'
      }`}
    >
      <div className="w-12 h-12 rounded-2xl bg-white border border-slate-100 shadow-2xs flex items-center justify-center mb-3">
        {getPresetIcon()}
      </div>
      <h3 className="text-sm sm:text-base font-bold text-slate-800">{title}</h3>
      <p className="text-xs sm:text-sm text-slate-500 max-w-sm mt-1 mb-4 leading-relaxed">{description}</p>
      {action && <div className="mt-1">{action}</div>}
    </div>
  );
};
