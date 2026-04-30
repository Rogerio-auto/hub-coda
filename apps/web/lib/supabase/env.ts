export interface SupabasePublicConfig {
  url: string;
  anonKey: string;
}

const SUPABASE_URL_KEY = 'NEXT_PUBLIC_SUPABASE_URL';
const SUPABASE_ANON_KEY = 'NEXT_PUBLIC_SUPABASE_ANON_KEY';

function readNonEmptyEnv(key: string): string | null {
  const value = process.env[key];
  if (!value) return null;

  const normalized = value.trim();
  return normalized.length > 0 ? normalized : null;
}

export function readSupabasePublicConfig(): SupabasePublicConfig | null {
  const url = readNonEmptyEnv(SUPABASE_URL_KEY);
  const anonKey = readNonEmptyEnv(SUPABASE_ANON_KEY);

  if (!url || !anonKey) {
    return null;
  }

  return { url, anonKey };
}

export function requireSupabasePublicConfig(): SupabasePublicConfig {
  const config = readSupabasePublicConfig();
  if (!config) {
    throw new Error(`${SUPABASE_URL_KEY} and ${SUPABASE_ANON_KEY} are required`);
  }

  return config;
}
