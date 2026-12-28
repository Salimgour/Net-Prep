"use client";

import { AlertCircle, ArrowLeft, CheckCircle2, Loader2, Mail } from "lucide-react";
import Link from "next/link";
import { FormEvent, useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import {
  getSiteUrl,
  resolveSupabaseConfig,
  type SupabasePublicConfig,
} from "@/lib/supabase/env";

export function ForgotPasswordForm({
  initialSupabaseConfig,
}: {
  initialSupabaseConfig?: SupabasePublicConfig;
}) {
  const supabaseConfig = resolveSupabaseConfig(initialSupabaseConfig);
  const { configured } = supabaseConfig;
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!configured) {
      setErrorMsg("Supabase environment variables are not configured yet.");
      return;
    }
    const trimmed = email.trim();
    if (!trimmed) {
      setErrorMsg("Please enter your registered email address.");
      return;
    }

    setErrorMsg(null);
    setLoading(true);
    try {
      const supabase = createSupabaseBrowserClient(supabaseConfig);
      const siteUrl = getSiteUrl(window.location.origin);
      const { error } = await supabase.auth.resetPasswordForEmail(trimmed, {
        redirectTo: `${siteUrl}/auth/callback?next=/reset-password`,
      });
      if (error) {
        setErrorMsg(error.message);
      } else {
        setSent(true);
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Failed to send reset link."
      );
    } finally {
      setLoading(false);
    }
  }

  if (sent) {
    return (
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 sm:p-8 shadow-sm space-y-5 text-center">
        <div className="mx-auto h-12 w-12 rounded-2xl bg-indigo-100 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
          <CheckCircle2 className="h-6 w-6" />
        </div>
        <div className="space-y-2">
          <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
            Check your email
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            If an account exists for{" "}
            <span className="font-semibold text-slate-900 dark:text-slate-100">
              {email.trim()}
            </span>
            , we sent a password reset link. Open the link to choose a new password.
          </p>
        </div>
        <Link
          href="/login"
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--border)] px-4 py-2.5 text-sm font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Sign In
        </Link>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 sm:p-8 shadow-sm space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
          Reset your password
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Enter your email address and we&apos;ll send a secure recovery link.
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
            htmlFor="forgot-email"
            className="block text-xs font-medium text-slate-700 dark:text-slate-300"
          >
            Registered Email
          </label>
          <div className="relative">
            <Mail className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              id="forgot-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="aspirant@example.com"
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] pl-9 pr-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading || !configured}
          className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 text-sm font-semibold transition-colors disabled:opacity-50"
        >
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          Send Reset Link
        </button>
      </form>

      <div className="text-center">
        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Sign In
        </Link>
      </div>
    </div>
  );
}
