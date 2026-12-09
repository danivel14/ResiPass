import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { AppError } from '../utils/validacion';
import { env } from './env';

export const isSupabaseConfigured = env.supabaseConfigured;

if (!isSupabaseConfigured) {
  console.warn(
    '[ResiPass] SUPABASE_URL y SUPABASE_SECRET_KEY no configurados en el servidor (.env).',
  );
}

// Cliente con la secret key: ignora RLS. Solo se usa en el backend.
export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(env.supabaseUrl, env.supabaseSecretKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    })
  : null;

export function requireSupabase(): SupabaseClient {
  if (!supabase) {
    throw new AppError(
      503,
      'Supabase no está configurado en el servidor. Configura SUPABASE_URL y SUPABASE_SECRET_KEY en tu archivo .env.',
    );
  }
  return supabase;
}