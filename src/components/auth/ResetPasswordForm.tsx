"use client";

import { AlertCircle, CheckCircle2, Loader2, Lock } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import {
  resolveSupabaseConfig,
  type SupabasePublicConfig,
} from "@/lib/supabase/env";

export function ResetPasswordForm({
  initialSupabaseConfig,
}: {
  initialSupabaseConfig?: SupabasePublicConfig;
}) {
  const router = useRouter();
  const supabaseConfig = useMemo(
    () => resolveSupabaseConfig(initialSupabaseConfig),
    [initialSupabaseConfig]
  );
  const { configured } = supabaseConfig;

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [checkingSession, setCheckingSession] = useState(configured);
  const [hasSession, setHasSession] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!configured) return;
    let active = true;
    const supabase = createSupabaseBrowserClient(supabaseConfig);
    supabase.auth.getUser().then(({ data }) => {
      if (!active) return;
      setHasSession(Boolean(data.user));
      setCheckingSession(false);
    });
    return () => {
      active = false;
    };
  }, [configured, supabaseConfig]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErrorMsg(null);

    if (password.length < 6) {
      setErrorMsg("New password must be at least 6 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const supabase = createSupabaseBrowserClient(supabaseConfig);
      const { error } = await supabase.auth.updateUser({ password });
      if (error) {
        setErrorMsg(error.message);
        setLoading(false);
        return;
      }
      setDone(true);
      setLoading(false);
      setTimeout(() => {
        router.replace("/");
        router.refresh();
      }, 1200);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Could not update password."
      );
      setLoading(false);
    }
  }

  if (checkingSession) {
    return (
      <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-[var(--card)] p-8 text-center shadow-md shadow-slate-900/5">
        <Loader2 className="h-6 w-6 animate-spin text-blue-700 dark:text-blue-400 mx-auto" />
        <p className="text-sm text-slate-500 mt-3">
          Verifying recovery session...
        </p>
      </div>
    );
  }

  if (!hasSession) {
    return (
      <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-[var(--card)] p-6 sm:p-8 shadow-md shadow-slate-900/5 space-y-4 text-center">
        <AlertCircle className="h-8 w-8 text-amber-500 mx-auto" />
        <h1 className="text-lg font-bold text-slate-900 dark:text-slate-100">
          Recovery link required
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Your password reset link is missing or expired. Request a new reset email to continue.
        </p>
        <Link
          href="/forgot-password"
          className="inline-flex w-full items-center justify-center rounded-xl bg-gradient-to-r from-[#0b1f3b] via-[#153e75] to-[#1d4ed8] hover:brightness-110 text-white px-4 py-2.5 text-sm font-semibold transition-all"
        >
          Request New Reset Link
        </Link>
      </div>
    );
  }

  if (done) {
    return (
      <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-[var(--card)] p-6 sm:p-8 shadow-md shadow-slate-900/5 space-y-4 text-center">
        <CheckCircle2 className="h-8 w-8 text-emerald-500 mx-auto" />
        <h1 className="text-lg font-bold text-slate-900 dark:text-slate-100">
          Password updated
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Redirecting to your PrepOrbit workspace...
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-[var(--card)] p-6 sm:p-8 shadow-md shadow-slate-900/5 space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
          Set a new password
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Choose a strong password for your PrepOrbit account.
        </p>
      </div>

      {errorMsg && (
        <div className="rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 p-3.5 text-xs text-rose-800 dark:text-rose-200 flex items-start gap-2.5">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <p>{errorMsg}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label
            htmlFor="reset-password"
            className="block text-xs font-medium text-slate-700 dark:text-slate-300"
          >
            New Password
          </label>
          <div className="relative">
            <Lock className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              id="reset-password"
              type="password"
              autoComplete="new-password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Min 6 characters"
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] pl-9 pr-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-600/25 focus:border-blue-700 dark:focus:border-blue-500"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="reset-confirm"
            className="block text-xs font-medium text-slate-700 dark:text-slate-300"
          >
            Confirm New Password
          </label>
          <div className="relative">
            <Lock className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              id="reset-confirm"
              type="password"
              autoComplete="new-password"
              required
              minLength={6}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Repeat new password"
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] pl-9 pr-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-600/25 focus:border-blue-700 dark:focus:border-blue-500"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0b1f3b] via-[#153e75] to-[#1d4ed8] hover:brightness-110 text-white px-4 py-2.5 text-sm font-semibold shadow-sm transition-all disabled:opacity-50"
        >
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          Update Password
        </button>
      </form>
    </div>
  );
}
