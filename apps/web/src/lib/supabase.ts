import { createClient, type SupabaseClient } from '@supabase/supabase-js';

export type UserRole = 'member' | 'gym_owner' | 'admin';

export interface UserProfile {
  id: string;
  email: string;
  display_name: string;
  role: UserRole;
  preferred_unit?: 'kg' | 'lb';
  preferred_locale?: 'zh-HK' | 'en';
}

export interface DbGymRow {
  id: string;
  chain: '247' | 'anytime' | 'efx24' | 'go24' | 'pure' | 'independent';
  name_zh: string;
  name_en: string;
  region: 'hk-island' | 'kowloon' | 'new-territories' | 'islands';
  district: string;
  mtr_zh: string;
  mtr_en: string;
  address?: string;
  drop_in_hkd: number;
  monthly_hkd: number;
  chalk_ok: boolean;
  combo_rack: boolean;
  calibrated_plates: boolean;
  open_24h: boolean;
  tags: string[];
  note_zh: string;
  note_en: string;
  status: 'pending' | 'approved' | 'rejected';
  verified: boolean;
  submitted_by?: string | null;
  owner_proof: string;
  admin_review_note?: string;
  reviewed_at?: string | null;
  created_at?: string;
}

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '';

let cachedClient: SupabaseClient | null = null;

export function isSupabaseConfigured(): boolean {
  return Boolean(
    supabaseUrl &&
      supabaseAnonKey &&
      !supabaseUrl.includes('YOUR_PROJECT_ID') &&
      !supabaseAnonKey.includes('YOUR_SUPABASE_ANON_KEY'),
  );
}

export function getSupabaseClient(): SupabaseClient | null {
  if (!isSupabaseConfigured()) return null;
  if (!cachedClient) {
    cachedClient = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    });
  }
  return cachedClient;
}
