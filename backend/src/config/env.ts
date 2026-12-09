import dotenv from 'dotenv';

dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL?.trim() ?? '';
const supabaseSecretKey = process.env.SUPABASE_SECRET_KEY?.trim() ?? '';

const PLACEHOLDER_PATTERNS = [
  /tu-proyecto/i,
  /your-project/i,
  /your[_-]?supabase/i,
  /placeholder/i,
  /example\.com/i,
  /tu-clave/i,
  /your[_-]?key/i,
  /changeme/i,
];

function isRealSupabaseConfig(url: string, key: string): boolean {
  if (!url || !key) return false;
  if (PLACEHOLDER_PATTERNS.some((p) => p.test(url) || p.test(key))) {
    return false;
  }
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export const env = {
  port: Number(process.env.PORT ?? 3000),
  host: process.env.HOST ?? '0.0.0.0',
  corsOrigin: process.env.CORS_ORIGIN?.trim() || false,
  supabaseUrl,
  supabaseSecretKey,
  supabaseConfigured: isRealSupabaseConfig(supabaseUrl, supabaseSecretKey),
};