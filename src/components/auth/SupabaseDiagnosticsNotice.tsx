"use client";

import { ShieldAlert } from "lucide-react";
import type { SupabaseConfigDiagnostics } from "@/lib/supabase/env";

const KEY_FORMAT_LABELS: Record<SupabaseConfigDiagnostics["keyFormat"], string> = {
  publishable: "Supabase Publishable (sb_publishable_*)",
  "legacy-jwt": "Legacy Anon JWT",
  custom: "Configured Public Key",
  "forbidden-secret": "Invalid / Secret Key Rejected",
  missing: "Not Detected",
};

export function SupabaseDiagnosticsNotice({
  diagnostics,
  showBecauseOfError = false,
}: {
  diagnostics: SupabaseConfigDiagnostics;
  showBecauseOfError?: boolean;
}) {
  if (diagnostics.configured && !showBecauseOfError) {
    return null;
  }

  return (
    <div className="rounded-xl border border-amber-300/90 dark:border-amber-800/80 bg-amber-50/90 dark:bg-amber-950/35 p-3.5 text-xs text-amber-950 dark:text-amber-100 space-y-2">
      <div className="flex items-start gap-2">
        <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
        <div className="space-y-1">
          <p className="font-semibold">
            {diagnostics.configured
              ? "Supabase Auth Configuration Check"
              : "Supabase Setup Required"}
          </p>
          {!diagnostics.configured ? (
            <p className="text-amber-900/90 dark:text-amber-200/90">
              Configure <code className="font-mono">NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
              <code className="font-mono">NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code> (or{" "}
              <code className="font-mono">NEXT_PUBLIC_SUPABASE_ANON_KEY</code>) in Vercel or{" "}
              <code className="font-mono">.env.local</code>, then redeploy.
            </p>
          ) : (
            <p className="text-amber-900/90 dark:text-amber-200/90">
              Browser client credentials are active. If OAuth still fails, verify Supabase Dashboard{" "}
              <strong>Authentication → URL Configuration</strong> Site URL and{" "}
              <code className="font-mono">/auth/callback</code> redirect URI match this domain.
            </p>
          )}
        </div>
      </div>

      <dl className="grid grid-cols-2 gap-x-3 gap-y-1 rounded-lg bg-white/70 dark:bg-slate-900/60 px-2.5 py-2 text-[11px] border border-amber-200/70 dark:border-amber-900/60">
        <dt className="text-slate-500 dark:text-slate-400">Project URL</dt>
        <dd className="font-medium text-right truncate">
          {diagnostics.hasUrl ? diagnostics.urlOrigin : "Missing"}
        </dd>
        <dt className="text-slate-500 dark:text-slate-400">Public Key Format</dt>
        <dd className="font-medium text-right truncate">
          {KEY_FORMAT_LABELS[diagnostics.keyFormat]}
        </dd>
        <dt className="text-slate-500 dark:text-slate-400">Config Source</dt>
        <dd className="font-medium text-right">{diagnostics.source}</dd>
      </dl>

      {diagnostics.issues.length > 0 && (
        <ul className="space-y-0.5 text-[11px] text-amber-900 dark:text-amber-200 list-disc pl-4">
          {diagnostics.issues.map((issue) => (
            <li key={issue}>{issue}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
