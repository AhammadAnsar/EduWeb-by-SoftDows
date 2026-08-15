/**
 * SoftDows EduWeb - Audit Logger Foundation
 * Logs administrative actions, changes, logins, and publishing events with institution scoping.
 */

import { AuditLog, UserAccount } from '@/src/types';
import { db } from '@/src/lib/firebase/config';
import { collection, addDoc } from 'firebase/firestore';

export interface LogActionParams {
  user?: UserAccount | null;
  action: 'create' | 'update' | 'delete' | 'publish' | 'unpublish' | 'login' | 'logout' | 'settings_change' | string;
  resource: string;
  resourceId?: string;
  details: string | Record<string, any>;
  institutionId?: string;
}

/**
 * Records an audit log entry.
 * Note: Never logs passwords or sensitive credential keys.
 */
export async function logAuditEvent(params: LogActionParams): Promise<void> {
  const { user, action, resource, resourceId, details, institutionId } = params;
  
  const tenant = institutionId || user?.institutionId || user?.tenantId || 'INST-DEMO';
  
  const sanitizedDetails = typeof details === 'string' 
    ? details 
    : JSON.parse(JSON.stringify(details, (key, value) => {
        // Strip sensitive fields
        if (/password|secret|token|credential|apiKey/i.test(key)) {
          return '[REDACTED]';
        }
        return value;
      }));

  const logEntry: Omit<AuditLog, 'id'> = {
    tenantId: tenant,
    actorUserId: user?.id || user?.uid || 'anonymous',
    actorEmail: user?.email || 'unauthenticated',
    userId: user?.id || user?.uid,
    userEmail: user?.email,
    action,
    targetResource: resource,
    entity: resource,
    entityId: resourceId || '',
    details: sanitizedDetails,
    timestamp: new Date().toISOString(),
  };

  try {
    // Write to institutional subcollection for tenant-scoped admin access
    const instAuditColRef = collection(db, 'institutions', tenant, 'auditLogs');
    await addDoc(instAuditColRef, logEntry);

    // Also write to global audit_logs collection for super admin visibility
    const auditColRef = collection(db, 'audit_logs');
    await addDoc(auditColRef, logEntry);
  } catch (error) {
    // Graceful fallback to console for development or offline mode
    console.info(`[EduWeb Audit] [${logEntry.timestamp}] [${tenant}] ${logEntry.actorEmail} -> ${action} ${resource}`, sanitizedDetails);
  }
}

/**
 * Fetches audit logs scoped to a specific institution/tenant
 */
export async function getInstitutionalAuditLogs(institutionId: string): Promise<AuditLog[]> {
  try {
    const { getDocs, query, orderBy, limit } = await import('firebase/firestore');
    const logsCol = collection(db, 'institutions', institutionId, 'auditLogs');
    const q = query(logsCol, orderBy('timestamp', 'desc'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as AuditLog));
  } catch (error) {
    console.warn('Failed to fetch remote institutional audit logs:', error);
    return [];
  }
}
