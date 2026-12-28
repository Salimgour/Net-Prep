"use client";

import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import {
  resolveSupabaseConfig,
  type SupabasePublicConfig,
} from "@/lib/supabase/env";

let browserClient: SupabaseClient | null = null;
let browserClientSignature: string | null = null;

export function resetSupabaseBrowserClient(): void {
  browserClient = null;
  browserClientSignature = null;
}

export function createSupabaseBrowserClient(
  configOverride?: Partial<SupabasePublicConfig> | null
): SupabaseClient {
  const { url, anonKey, configured } = resolveSupabaseConfig(configOverride);
  if (!configured || !url || !anonKey) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or public Supabase key (NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY / NEXT_PUBLIC_SUPABASE_ANON_KEY)."
    );
  }

  const nextSignature = `${url}::${anonKey}`;
  if (browserClient && browserClientSignature === nextSignature) {
    return browserClient;
  }

  // Disable @supabase/ssr's internal un-keyed singleton so our signature-verified
  // cache always rebuilds if runtime URL or public key configuration changes.
  browserClient = createBrowserClient(url, anonKey, {
    isSingleton: false,
    global: {
      headers: {
        apikey: anonKey,
      },
    },
  });
  browserClientSignature = nextSignature;
  return browserClient;
}
