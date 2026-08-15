/**
 * SoftDows EduWeb - Centralized Role-Based Access Control (RBAC) & Permissions
 * Provides centralized authorization checks across public views, CMS panels, and API boundaries.
 */

import { UserAccount, UserRole, Permission } from '@/src/types';

/**
 * Role-to-Permissions Mapping matrix for SoftDows EduWeb
 */
export const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  super_admin: [
    'institution.read',
    'institution.update',
    'page.create',
    'page.read',
    'page.update',
    'page.publish',
    'page.delete',
    'navigation.read',
    'navigation.update',
    'homepage.read',
    'homepage.update',
    'settings.read',
    'settings.update',
    'theme.update',
    'seo.update',
    'audit.read',
    'users.manage',
  ],
  institution_admin: [
    'institution.read',
    'institution.update',
    'page.create',
    'page.read',
    'page.update',
    'page.publish',
    'page.delete',
    'navigation.read',
    'navigation.update',
    'homepage.read',
    'homepage.update',
    'settings.read',
    'settings.update',
    'theme.update',
    'seo.update',
    'audit.read',
    'users.manage',
  ],
  admin: [
    'institution.read',
    'institution.update',
    'page.create',
    'page.read',
    'page.update',
    'page.publish',
    'page.delete',
    'navigation.read',
    'navigation.update',
    'homepage.read',
    'homepage.update',
    'settings.read',
    'settings.update',
    'theme.update',
    'seo.update',
    'audit.read',
    'users.manage',
  ],
  editor: [
    'institution.read',
    'page.create',
    'page.read',
    'page.update',
    'navigation.read',
    'homepage.read',
    'homepage.update',
    'settings.read',
  ],
  publisher: [
    'institution.read',
    'page.read',
    'page.publish',
    'navigation.read',
    'homepage.read',
  ],
  viewer: [
    'institution.read',
    'page.read',
    'navigation.read',
    'homepage.read',
  ],
};

/**
 * Checks whether a given user has the permission to perform a specific action.
 * @param user The current authenticated user account
 * @param action The required permission string
 * @returns boolean
 */
export function can(user: UserAccount | null | undefined, action: Permission): boolean {
  if (!user || user.status === 'suspended') {
    return false;
  }

  // Super admin and institution admin have unrestricted access
  if (user.role === 'super_admin' || user.role === 'institution_admin' || user.role === 'admin') {
    return true;
  }

  // Direct user permission override check if assigned
  if (user.permissions && Array.isArray(user.permissions)) {
    if (user.permissions.includes(action)) {
      return true;
    }
  }

  // Check role-based permission matrix
  const rolePermissions = ROLE_PERMISSIONS[user.role] || [];
  return rolePermissions.includes(action);
}

/**
 * Checks if a user belongs to a specific institution/tenant
 */
export function belongsToInstitution(
  user: UserAccount | null | undefined,
  targetInstitutionId: string
): boolean {
  if (!user) return false;
  if (user.role === 'super_admin') return true;
  const userInst = user.institutionId || user.tenantId;
  return Boolean(userInst && userInst === targetInstitutionId);
}
