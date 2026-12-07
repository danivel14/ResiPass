import { createClient } from '@supabase/supabase-js';

// Cliente del navegador: usa la publishable key. Solo se usa para login y sesion.
export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
);
