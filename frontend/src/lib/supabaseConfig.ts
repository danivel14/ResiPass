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

export function isRealSupabaseConfig(url: string, key: string): boolean {
  const cleanUrl = url.trim();
  const cleanKey = key.trim();
  if (!cleanUrl || !cleanKey) return false;
  if (PLACEHOLDER_PATTERNS.some((p) => p.test(cleanUrl) || p.test(cleanKey))) {
    return false;
  }
  try {
    const parsed = new URL(cleanUrl);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}