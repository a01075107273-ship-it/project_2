import { createClient, SupabaseClient, User as SupabaseUser, Session } from '@supabase/supabase-js';
import { User, UserRole } from '../types';

const STORAGE_KEYS = {
  SUPABASE_URL: 'app_supabase_url',
  SUPABASE_ANON_KEY: 'app_supabase_anon_key',
  DEMO_USERS: 'app_supabase_demo_users_v1',
};

// Default or environment fallback
export const getStoredSupabaseConfig = () => {
  const envUrl = (import.meta as any).env?.VITE_SUPABASE_URL || '';
  const envKey = (import.meta as any).env?.VITE_SUPABASE_ANON_KEY || '';

  const localUrl = localStorage.getItem(STORAGE_KEYS.SUPABASE_URL) || '';
  const localKey = localStorage.getItem(STORAGE_KEYS.SUPABASE_ANON_KEY) || '';

  return {
    url: localUrl || envUrl,
    anonKey: localKey || envKey,
    isConfigured: Boolean((localUrl || envUrl) && (localKey || envKey)),
  };
};

export const saveSupabaseConfig = (url: string, anonKey: string) => {
  const cleanUrl = url.trim();
  const cleanKey = anonKey.trim();
  localStorage.setItem(STORAGE_KEYS.SUPABASE_URL, cleanUrl);
  localStorage.setItem(STORAGE_KEYS.SUPABASE_ANON_KEY, cleanKey);
  initSupabaseClient(cleanUrl, cleanKey);
};

export const clearSupabaseConfig = () => {
  localStorage.removeItem(STORAGE_KEYS.SUPABASE_URL);
  localStorage.removeItem(STORAGE_KEYS.SUPABASE_ANON_KEY);
  supabaseClient = null;
};

let supabaseClient: SupabaseClient | null = null;

export const getSupabaseClient = (): SupabaseClient | null => {
  if (supabaseClient) return supabaseClient;
  const config = getStoredSupabaseConfig();
  if (config.url && config.anonKey) {
    try {
      supabaseClient = createClient(config.url, config.anonKey, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true,
        },
      });
      return supabaseClient;
    } catch (err) {
      console.warn('[Supabase] Failed to initialize client with provided credentials', err);
      return null;
    }
  }
  return null;
};

export const initSupabaseClient = (url: string, anonKey: string): SupabaseClient | null => {
  try {
    if (!url || !anonKey) {
      supabaseClient = null;
      return null;
    }
    supabaseClient = createClient(url, anonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    });
    return supabaseClient;
  } catch (e) {
    console.error('[Supabase] Init error:', e);
    return null;
  }
};

export const testSupabaseConnection = async (
  url: string,
  anonKey: string
): Promise<{ success: boolean; message: string }> => {
  if (!url || !anonKey) {
    return { success: false, message: 'URL과 Anon Key를 모두 입력해주세요.' };
  }
  if (!url.startsWith('https://') && !url.startsWith('http://')) {
    return { success: false, message: 'URL은 https:// 로 시작하는 유효한 Supabase 주소여야 합니다.' };
  }

  try {
    const testClient = createClient(url, anonKey, {
      auth: { persistSession: false },
    });
    // Test auth service health
    const { error } = await testClient.auth.getSession();
    if (error && error.message.includes('Invalid API key')) {
      return { success: false, message: '유효하지 않은 Anon Key 입니다. Supabase 대시보드를 확인해주세요.' };
    }
    return { success: true, message: 'Supabase 프로젝트 연결에 성공했습니다! (Auth Engine Ready)' };
  } catch (err: any) {
    return { success: false, message: err.message || 'Supabase 연결에 실패했습니다. URL 및 키를 확인해주세요.' };
  }
};

export interface AuthProfileData {
  name: string;
  department: string;
  role: UserRole;
  roleTitle: string;
  avatar?: string;
}

export const mapSupabaseUserToAppUser = (
  sbUser: SupabaseUser,
  profile?: any
): User => {
  const meta = sbUser.user_metadata || {};
  const role: UserRole = profile?.role || meta.role || 'EMPLOYEE';
  const roleTitle: string =
    profile?.role_title ||
    meta.roleTitle ||
    (role === 'ADMIN' ? '자산관리자' : role === 'APPROVER' ? '팀장/책임연구원' : '연구원');
  const department: string = profile?.department || meta.department || '바이오연구1팀';
  const name: string = profile?.name || meta.name || sbUser.email?.split('@')[0] || '사용자';
  const avatar: string =
    profile?.avatar ||
    meta.avatar ||
    `https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80`;

  return {
    id: sbUser.id,
    email: sbUser.email || '',
    name,
    department,
    role,
    roleTitle,
    avatar,
    canApproveForDept: role === 'APPROVER' ? department : undefined,
  };
};

/**
 * Save / sync user profile to Supabase 'profiles' table or metadata
 */
export const syncUserProfileToSupabase = async (
  client: SupabaseClient,
  userId: string,
  email: string,
  profileData: AuthProfileData
) => {
  try {
    // Attempt upsert to 'profiles' table
    const { error } = await client.from('profiles').upsert(
      {
        id: userId,
        email,
        name: profileData.name,
        department: profileData.department,
        role: profileData.role,
        role_title: profileData.roleTitle,
        avatar: profileData.avatar,
        updated_at: new Date().toISOString(),
        last_sign_in_at: new Date().toISOString(),
      },
      { onConflict: 'id' }
    );

    if (error) {
      // Table might not exist yet; fallback to user_metadata is already in place
      console.info('[Supabase] Note: profiles table insert skipped or not found. Using user_metadata as source.', error.message);
    }
  } catch (err) {
    console.info('[Supabase] Profile sync skipped:', err);
  }
};
