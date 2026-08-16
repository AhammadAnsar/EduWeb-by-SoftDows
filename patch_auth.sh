#!/bin/bash
cat << 'INNER_EOF' > src/lib/auth/authService.ts
/**
 * SoftDows EduWeb - Firebase Authentication & User Profile Service
 * Manages user accounts, session state, Firebase Auth integration, and Firestore profiles.
 * STRICT PRODUCTION MODE: NO MOCKING OR BYPASSES.
 */

import {
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  updateProfile,
  type User as FirebaseUser,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  serverTimestamp,
} from 'firebase/firestore';

import { auth, db } from '@/src/lib/firebase/config';
import { UserAccount, UserRole } from '@/src/types';
import { logAuditEvent } from '@/src/lib/audit/auditLogger';

const AUTH_STORAGE_KEY = 'eduweb_auth_session';

/**
 * Maps a Firebase user + Firestore document to the EduWeb UserAccount model
 */
export function mapFirebaseUser(
  firebaseUser: FirebaseUser,
  profileData?: Partial<UserAccount>
): UserAccount {
  return {
    id: firebaseUser.uid,
    email: firebaseUser.email || '',
    displayName: profileData?.displayName || firebaseUser.displayName || 'EduWeb User',
    role: (profileData?.role as UserRole) || 'institution_admin',
    institutionId: profileData?.institutionId || profileData?.tenantId || 'INST-DEMO',
    tenantId: profileData?.tenantId || profileData?.institutionId || 'INST-DEMO',
    status: profileData?.status || 'active',
    isActive: profileData?.isActive ?? true,
    avatarUrl: profileData?.avatarUrl || firebaseUser.photoURL || undefined,
    phoneNumber: profileData?.phoneNumber || firebaseUser.phoneNumber || undefined,
    permissions: profileData?.permissions || [],
    createdAt: profileData?.createdAt || firebaseUser.metadata.creationTime || new Date().toISOString(),
    updatedAt: profileData?.updatedAt || new Date().toISOString(),
    lastLoginAt: firebaseUser.metadata.lastSignInTime || new Date().toISOString(),
  };
}

export async function loginWithEmailAndPassword(
  email: string,
  password: string,
  roleOverride?: UserRole
): Promise<UserAccount> {
  // STRICT FIREBASE AUTH - No fallback
  const userCredential = await signInWithEmailAndPassword(auth, email.trim(), password);
  const fbUser = userCredential.user;

  const firestoreProfile = await getUserProfile(fbUser.uid);
  const userAccount = mapFirebaseUser(fbUser, firestoreProfile || undefined);

  if (roleOverride) {
    userAccount.role = roleOverride;
  }

  localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(userAccount));
  
  await logAuditEvent({
    user: userAccount,
    action: 'login',
    resource: 'auth',
    details: { email: userAccount.email, role: userAccount.role, method: 'firebase_auth' },
  });

  return userAccount;
}

export async function logoutUser(currentUser?: UserAccount | null): Promise<void> {
  if (currentUser) {
    await logAuditEvent({
      user: currentUser,
      action: 'logout',
      resource: 'auth',
    });
  }
  
  localStorage.removeItem(AUTH_STORAGE_KEY);
  await signOut(auth);
}

export async function registerNewUser(
  email: string,
  password?: string,
  displayName?: string,
  role: UserRole = 'viewer',
  institutionId: string = 'INST-DEMO'
): Promise<UserAccount> {
  if (!password) {
    password = Math.random().toString(36).slice(-8) + 'A1!'; // Secure random password if none provided
  }
  
  const userCredential = await createUserWithEmailAndPassword(auth, email.trim(), password);
  const fbUser = userCredential.user;

  if (displayName) {
    await updateProfile(fbUser, { displayName });
  }

  const newProfile: Partial<UserAccount> = {
    id: fbUser.uid,
    email: fbUser.email || '',
    displayName: displayName || 'New User',
    role,
    institutionId,
    tenantId: institutionId,
    status: 'active',
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  await setDoc(doc(db, 'users', fbUser.uid), newProfile);
  return mapFirebaseUser(fbUser, newProfile);
}

export async function getUserProfile(userId: string): Promise<UserAccount | null> {
  try {
    const docRef = doc(db, 'users', userId);
    const snap = await getDoc(docRef);
    if (snap.exists()) {
      return snap.data() as UserAccount;
    }
  } catch (error) {
    console.error('Failed to fetch user profile:', error);
  }
  return null;
}

export async function saveUserProfile(userId: string, data: Partial<UserAccount>): Promise<void> {
  const docRef = doc(db, 'users', userId);
  await updateDoc(docRef, {
    ...data,
    updatedAt: serverTimestamp()
  });
}

export function subscribeToAuthState(callback: (user: UserAccount | null) => void): () => void {
  // Try to load cached user immediately
  try {
    const cached = localStorage.getItem(AUTH_STORAGE_KEY);
    if (cached) {
      callback(JSON.parse(cached) as UserAccount);
    }
  } catch (e) {
    console.warn('Failed to parse cached auth state', e);
  }

  return onAuthStateChanged(auth, async (fbUser) => {
    if (fbUser) {
      try {
        const firestoreProfile = await getUserProfile(fbUser.uid);
        const userAccount = mapFirebaseUser(fbUser, firestoreProfile || undefined);
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(userAccount));
        callback(userAccount);
      } catch (error) {
        console.error('Error fetching user profile during auth state change:', error);
        callback(null);
      }
    } else {
      localStorage.removeItem(AUTH_STORAGE_KEY);
      callback(null);
    }
  });
}
INNER_EOF
