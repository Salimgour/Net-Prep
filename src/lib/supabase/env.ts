export function getSupabaseConfig(): {
  url: string;
  anonKey: string;
  configured: boolean;
} {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ?? "";
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ?? "";
  return {
    url,
    anonKey,
    configured: Boolean(url && anonKey),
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
