"use client";

import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import {
  resolveSupabaseConfig,
  type SupabasePublicConfig,
} from "@/lib/supabase/env";

let browserClient: SupabaseClient | null = null;

export function createSupabaseBrowserClient(
  configOverride?: Partial<SupabasePublicConfig> | null
): SupabaseClient {
  if (browserClient) return browserClient;
  const { url, anonKey, configured } = resolveSupabaseConfig(configOverride);
  if (!configured) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or public Supabase key (NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY / NEXT_PUBLIC_SUPABASE_ANON_KEY)."
    );
  }
  browserClient = createBrowserClient(url, anonKey);
  return browserClient;
}
