export interface SupabasePublicConfig {
  url: string;
  anonKey: string;
  configured: boolean;
}

export type SupabaseKeyFormat =
  | "publishable"
  | "legacy-jwt"
  | "custom"
  | "forbidden-secret"
  | "missing";

export interface SupabaseConfigDiagnostics {
  configured: boolean;
  hasUrl: boolean;
  urlOrigin: string | null;
  hasPublicKey: boolean;
  keyFormat: SupabaseKeyFormat;
  source: "server-runtime" | "client-env" | "server-env" | "none";
  issues: string[];
}

export function sanitizeEnvValue(raw?: string | null): string {
  if (!raw) return "";
  let cleaned = raw.trim();
  if (
    (cleaned.startsWith('"') && cleaned.endsWith('"') && cleaned.length >= 2) ||
    (cleaned.startsWith("'") && cleaned.endsWith("'") && cleaned.length >= 2)
  ) {
    cleaned = cleaned.slice(1, -1).trim();
  }
  return cleaned;
}

export function normalizeSupabaseUrl(raw?: string | null): string {
  const cleaned = sanitizeEnvValue(raw);
  if (!cleaned) return "";
  try {
    const parsed = new URL(cleaned);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return "";
    }
    const lowerPath = parsed.pathname.toLowerCase();
    // Guard against pasting endpoint paths (/auth/v1, /rest/v1, etc.) instead of project URL
    if (
      lowerPath.startsWith("/auth/v1") ||
      lowerPath.startsWith("/rest/v1") ||
      lowerPath.startsWith("/storage/v1") ||
      lowerPath.startsWith("/functions/v1") ||
      lowerPath.startsWith("/realtime/v1")
    ) {
      return parsed.origin;
    }
    const cleanPath = parsed.pathname.replace(/\/+$/, "");
    return `${parsed.origin}${cleanPath}`;
  } catch {
    return "";
  }
}

function isServiceRoleJwt(token: string): boolean {
  const parts = token.split(".");
  if (parts.length !== 3 || !parts[1]) return false;
  try {
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
    const jsonText =
      typeof atob === "function"
        ? atob(padded)
        : Buffer.from(padded, "base64").toString("utf8");
    const payload = JSON.parse(jsonText) as { role?: unknown };
    return payload?.role === "service_role";
  } catch {
    return false;
  }
}

export function classifySupabaseKeyFormat(key?: string | null): SupabaseKeyFormat {
  const cleaned = sanitizeEnvValue(key);
  if (!cleaned) return "missing";
  if (/\s/.test(cleaned)) return "forbidden-secret";
  if (cleaned.startsWith("sb_secret_")) return "forbidden-secret";
  if (cleaned.startsWith("sb_publishable_")) return "publishable";
  if (cleaned.split(".").length === 3 && cleaned.startsWith("eyJ")) {
    return isServiceRoleJwt(cleaned) ? "forbidden-secret" : "legacy-jwt";
  }
  return "custom";
}

export function isValidSupabasePublicKey(key: string): boolean {
  const format = classifySupabaseKeyFormat(key);
  return format === "publishable" || format === "legacy-jwt" || format === "custom";
}

export function getSupabaseConfig(): SupabasePublicConfig {
  const rawUrl =
    sanitizeEnvValue(process.env.NEXT_PUBLIC_SUPABASE_URL) ||
    (typeof window === "undefined"
      ? sanitizeEnvValue(process.env.SUPABASE_URL)
      : "");

  const rawKey =
    sanitizeEnvValue(process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) ||
    sanitizeEnvValue(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) ||
    sanitizeEnvValue(process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY) ||
    (typeof window === "undefined"
      ? sanitizeEnvValue(
          process.env.SUPABASE_PUBLISHABLE_KEY ?? process.env.SUPABASE_ANON_KEY
        )
      : "");

  const url = normalizeSupabaseUrl(rawUrl);
  const anonKey = isValidSupabasePublicKey(rawKey)
    ? sanitizeEnvValue(rawKey)
    : "";

  return {
    url,
    anonKey,
    configured: Boolean(url && anonKey),
  };
}

export function resolveSupabaseConfig(
  override?: Partial<SupabasePublicConfig> | null
): SupabasePublicConfig {
  const envCfg = getSupabaseConfig();
  const overrideUrl = normalizeSupabaseUrl(override?.url);
  const overrideKeyRaw = sanitizeEnvValue(override?.anonKey);
  const overrideKey = isValidSupabasePublicKey(overrideKeyRaw)
    ? overrideKeyRaw
    : "";
  const overrideReady = Boolean(overrideUrl && overrideKey);

  // In browser bundles, prefer fresh runtime server config streamed via RSC when valid,
  // avoiding stale/missing build-time NEXT_PUBLIC_* env values.
  if (typeof window !== "undefined" && overrideReady) {
    return {
      url: overrideUrl,
      anonKey: overrideKey,
      configured: true,
    };
  }

  const url = envCfg.url || overrideUrl;
  const anonKey = envCfg.anonKey || overrideKey;

  return {
    url,
    anonKey,
    configured: Boolean(url && anonKey),
  };
}

export function getSupabaseConfigDiagnostics(
  override?: Partial<SupabasePublicConfig> | null
): SupabaseConfigDiagnostics {
  const resolved = resolveSupabaseConfig(override);
  const overrideUrl = normalizeSupabaseUrl(override?.url);
  const overrideKeyRaw = sanitizeEnvValue(override?.anonKey);
  const overrideValidKey = isValidSupabasePublicKey(overrideKeyRaw);
  const rawFallbackKey =
    sanitizeEnvValue(override?.anonKey) ||
    sanitizeEnvValue(process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) ||
    sanitizeEnvValue(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) ||
    sanitizeEnvValue(process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY);

  const keyFormat = resolved.anonKey
    ? classifySupabaseKeyFormat(resolved.anonKey)
    : classifySupabaseKeyFormat(rawFallbackKey);

  let source: SupabaseConfigDiagnostics["source"] = "none";
  if (overrideUrl && overrideValidKey && typeof window !== "undefined") {
    source = "server-runtime";
  } else if (getSupabaseConfig().configured) {
    source = typeof window === "undefined" ? "server-env" : "client-env";
  } else if (overrideUrl && overrideValidKey) {
    source = "server-runtime";
  }

  let urlOrigin: string | null = null;
  if (resolved.url) {
    try {
      urlOrigin = new URL(resolved.url).origin;
    } catch {
      urlOrigin = null;
    }
  }

  const issues: string[] = [];
  if (!resolved.url) {
    issues.push("Missing or invalid Supabase project URL (expected https://<project-ref>.supabase.co).");
  }
  if (keyFormat === "missing") {
    issues.push("Missing public Supabase API key (NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY or NEXT_PUBLIC_SUPABASE_ANON_KEY).");
  } else if (keyFormat === "forbidden-secret") {
    issues.push("Configured key appears invalid or is a server secret/service_role key; use a public sb_publishable_ or anon key.");
  }

  return {
    configured: resolved.configured,
    hasUrl: Boolean(resolved.url),
    urlOrigin,
    hasPublicKey: Boolean(resolved.anonKey),
    keyFormat,
    source,
    issues,
  };
}

export function getSiteUrl(fallbackOrigin?: string): string {
  if (typeof window !== "undefined" && window.location?.origin) {
    return window.location.origin.replace(/\/+$/, "");
  }
  if (fallbackOrigin) return fallbackOrigin.replace(/\/+$/, "");
  const envSite = sanitizeEnvValue(process.env.NEXT_PUBLIC_SITE_URL);
  if (envSite) return envSite.replace(/\/+$/, "");
  return "http://localhost:3000";
}
