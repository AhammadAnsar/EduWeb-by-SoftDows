/**
 * SoftDows EduWeb - Supabase Client SDK Configuration
 * 
 * Provides client-side and server-safe Supabase client initialization
 * with graceful fallback to environment variables or safe no-op mock
 * during migration preparation.
 */

import { createClient, SupabaseClient } from '@supabase/supabase-js';

// Safe environment variable resolution (Vite client or Node/container runtime)
const getEnvVar = (key: string): string => {
  if (typeof import.meta !== 'undefined' && import.meta.env) {
    return (import.meta.env as Record<string, string | undefined>)[key] || '';
  }
  if (typeof process !== 'undefined' && process.env) {
    return process.env[key] || '';
  }
  return '';
};

const supabaseUrl = getEnvVar('VITE_SUPABASE_URL') || 'https://placeholder-eduweb.supabase.co';
const supabaseAnonKey = getEnvVar('VITE_SUPABASE_ANON_KEY') || 'placeholder-anon-key-eduweb-pre-migration';

export const isSupabaseConfigured = (): boolean => {
  const url = getEnvVar('VITE_SUPABASE_URL');
  const key = getEnvVar('VITE_SUPABASE_ANON_KEY');
  return Boolean(url && key && !url.includes('placeholder'));
};

let clientInstance: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient {
  if (!clientInstance) {
    clientInstance = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        storageKey: 'eduweb_supabase_session',
      },
    });
  }
  return clientInstance;
}

export const supabase = getSupabaseClient();
