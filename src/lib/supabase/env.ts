export interface SupabasePublicConfig {
  url: string;
  anonKey: string;
  configured: boolean;
}

export function isValidSupabasePublicKey(key: string): boolean {
  const trimmed = key.trim();
  if (!trimmed) return false;
  // Never allow secret/service-role keys in browser or public client config
  if (trimmed.startsWith("sb_secret_")) return false;
  // Accept both legacy anon JWT keys (eyJ...) and new Supabase publishable keys (sb_publishable_...)
  return true;
}

export function getSupabaseConfig(): SupabasePublicConfig {
  const rawUrl =
    (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").trim() ||
    (typeof window === "undefined"
      ? (process.env.SUPABASE_URL ?? "").trim()
      : "");

  const rawKey =
    (process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "").trim() ||
    (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "").trim() ||
    (process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY ?? "").trim() ||
    (typeof window === "undefined"
      ? (
          process.env.SUPABASE_PUBLISHABLE_KEY ??
          process.env.SUPABASE_ANON_KEY ??
          ""
        ).trim()
      : "");

  const validUrl = /^https?:\/\/.+/.test(rawUrl);
  const validKey = isValidSupabasePublicKey(rawKey);

  return {
    url: validUrl ? rawUrl.replace(/\/+$/, "") : "",
    anonKey: validKey ? rawKey : "",
    configured: validUrl && validKey,
  };
}

export function resolveSupabaseConfig(
  override?: Partial<SupabasePublicConfig> | null
): SupabasePublicConfig {
  const envCfg = getSupabaseConfig();
  const rawUrl = (envCfg.url || override?.url || "").trim();
  const rawKey = (envCfg.anonKey || override?.anonKey || "").trim();
  const validUrl = /^https?:\/\/.+/.test(rawUrl);
  const validKey = isValidSupabasePublicKey(rawKey);

  return {
    url: validUrl ? rawUrl.replace(/\/+$/, "") : "",
    anonKey: validKey ? rawKey : "",
    configured: validUrl && validKey,
  };
}

export function getSiteUrl(fallbackOrigin?: string): string {
  if (typeof window !== "undefined" && window.location?.origin) {
    return window.location.origin.replace(/\/+$/, "");
  }
  if (fallbackOrigin) return fallbackOrigin.replace(/\/+$/, "");
  const envSite = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (envSite) return envSite.replace(/\/+$/, "");
  return "http://localhost:3000";
}
