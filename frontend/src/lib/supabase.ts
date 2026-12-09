import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { isRealSupabaseConfig } from './supabaseConfig';

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() ?? '';
const supabasePublishableKey =
  (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined)?.trim() ?? '';

export const isSupabaseConfigured = isRealSupabaseConfig(supabaseUrl, supabasePublishableKey);

// Cliente del navegador conectado directamente a Supabase (usa solo la publishable key)
export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabasePublishableKey)
  : null;