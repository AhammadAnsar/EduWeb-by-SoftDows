/**
 * SoftDows EduWeb - Authentication & RBAC Context
 * Manages user sessions, permission tiers, Firebase Auth synchronization, and admin route guards.
 */

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { UserAccount, UserRole, Permission } from '@/src/types';
import { AuthAdapter, getActiveBackendProvider } from '@/src/lib/services/serviceRegistry';
import { can as checkPermission, belongsToInstitution } from '@/src/lib/permissions/permissions';

interface AuthContextType {
  user: UserAccount | null;
  isAuthenticated: boolean;
  role: UserRole | null;
  institutionId: string;
  loading: boolean;
  isLoading: boolean;
  hasRole: (allowedRoles: UserRole | UserRole[]) => boolean;
  can: (action: Permission) => boolean;
  belongsTo: (targetInstitutionId: string) => boolean;
  canManageSettings: boolean;
  canPublishNotices: boolean;
  canEditContent: boolean;
  login: (email: string, password?: string, roleOverride?: UserRole) => Promise<UserAccount>;
  loginAs: (targetRole: UserRole, email?: string) => Promise<UserAccount>;
  logout: () => Promise<void>;
  updateProfile: (data: Partial<UserAccount>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<UserAccount | null>(null);

  useEffect(() => {
    // Subscribe to backend Auth provider (Supabase / Firebase router)
    const unsubscribe = AuthAdapter.subscribeToAuthState((currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const isAuthenticated = user !== null && user.status === 'active';
  const role = user?.role || null;
  const institutionId = user?.institutionId || user?.tenantId || 'INST-DEMO';

  const hasRole = (allowedRoles: UserRole | UserRole[]): boolean => {
    if (!user) return false;
    if (user.role === 'super_admin' || user.role === 'institution_admin') return true;
    const rolesArray = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];
    return rolesArray.includes(user.role);
  };

  const can = (action: Permission): boolean => {
    return checkPermission(user, action);
  };

  const belongsTo = (targetInstId: string): boolean => {
    return belongsToInstitution(user, targetInstId);
  };

  const canManageSettings = can('settings.update');
  const canPublishNotices = can('page.publish');
  const canEditContent = can('page.update');

  const login = async (
    email: string,
    password: string = 'password123',
    roleOverride?: UserRole
  ): Promise<UserAccount> => {
    setLoading(true);
    try {
      const loggedUser = await AuthAdapter.loginWithEmailAndPassword(email, password, roleOverride);
      setUser(loggedUser);
      return loggedUser;
    } finally {
      setLoading(false);
    }
  };

  const loginAs = async (
    targetRole: UserRole,
    email: string = 'admin@eduweb.gov.bd'
  ): Promise<UserAccount> => {
    return login(email, 'password123', targetRole);
  };

  const logout = async (): Promise<void> => {
    setLoading(true);
    try {
      await AuthAdapter.logoutUser(user);
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const updateProfile = async (data: Partial<UserAccount>): Promise<void> => {
    if (!user?.id) return;
    const updated = { ...user, ...data };
    setUser(updated);
    await AuthAdapter.saveUserProfile(user.id, updated);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        role,
        institutionId,
        loading,
        isLoading: loading,
        hasRole,
        can,
        belongsTo,
        canManageSettings,
        canPublishNotices,
        canEditContent,
        login,
        loginAs,
        logout,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

