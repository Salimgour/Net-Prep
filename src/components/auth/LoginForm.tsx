"use client";

import { AlertCircle, CheckCircle2, Loader2, Lock, Mail } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useMemo, useState } from "react";
import { SupabaseDiagnosticsNotice } from "@/components/auth/SupabaseDiagnosticsNotice";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import {
  getSiteUrl,
  getSupabaseConfigDiagnostics,
  resolveSupabaseConfig,
  type SupabasePublicConfig,
} from "@/lib/supabase/env";

export function LoginForm({
  initialSupabaseConfig,
}: {
  initialSupabaseConfig?: SupabasePublicConfig;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectParam = searchParams.get("redirect");
  const nextPath =
    redirectParam &&
    redirectParam.startsWith("/") &&
    !redirectParam.startsWith("//")
      ? redirectParam
      : "/";
  const urlError = searchParams.get("error");
  const urlNotice = searchParams.get("notice");

  const supabaseConfig = useMemo(
    () => resolveSupabaseConfig(initialSupabaseConfig),
    [initialSupabaseConfig]
  );
  const diagnostics = useMemo(
    () => getSupabaseConfigDiagnostics(supabaseConfig),
    [supabaseConfig]
  );
  const { configured } = supabaseConfig;

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [oauthLoading, setOauthLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [needsVerificationEmail, setNeedsVerificationEmail] = useState<string | null>(
    null
  );
  const [errorMsg, setErrorMsg] = useState<string | null>(urlError);
  const [infoMsg, setInfoMsg] = useState<string | null>(urlNotice);

  const showConfigDiagnostics =
    !configured ||
    Boolean(
      errorMsg &&
        /api\s*key|apikey|configured|redirect|oauth/i.test(errorMsg)
    );

  async function handleGoogleLogin() {
    if (!configured) {
      setErrorMsg("Supabase environment variables are not configured yet.");
      return;
    }
    setErrorMsg(null);
    setOauthLoading(true);
    try {
      const supabase = createSupabaseBrowserClient(supabaseConfig);
      const siteUrl = getSiteUrl(window.location.origin);
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${siteUrl}/auth/callback?next=${encodeURIComponent(nextPath)}`,
          queryParams: {
            access_type: "offline",
            prompt: "select_account",
          },
        },
      });
      if (error) {
        setErrorMsg(error.message);
        setOauthLoading(false);
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Google sign-in failed."
      );
      setOauthLoading(false);
    }
  }

  async function handleEmailLogin(e: FormEvent) {
    e.preventDefault();
    if (!configured) {
      setErrorMsg("Supabase environment variables are not configured yet.");
      return;
    }
    setErrorMsg(null);
    setInfoMsg(null);
    setNeedsVerificationEmail(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setErrorMsg("Please enter both your email address and password.");
      return;
    }

    setLoading(true);
    try {
      const supabase = createSupabaseBrowserClient(supabaseConfig);
      const { error } = await supabase.auth.signInWithPassword({
        email: trimmedEmail,
        password,
      });

      if (error) {
        if (error.message.toLowerCase().includes("email not confirmed")) {
          setNeedsVerificationEmail(trimmedEmail);
          setErrorMsg(
            "Your email address is not verified yet. Please check your inbox or resend the verification email."
          );
        } else {
          setErrorMsg(error.message);
        }
        setLoading(false);
        return;
      }

      router.replace(nextPath);
      router.refresh();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Sign-in failed.");
      setLoading(false);
    }
  }

  async function handleResendVerification() {
    if (!needsVerificationEmail) return;
    setResending(true);
    setErrorMsg(null);
    try {
      const supabase = createSupabaseBrowserClient(supabaseConfig);
      const siteUrl = getSiteUrl(window.location.origin);
      const { error } = await supabase.auth.resend({
        type: "signup",
        email: needsVerificationEmail,
        options: {
          emailRedirectTo: `${siteUrl}/auth/callback`,
        },
      });
      if (error) {
        setErrorMsg(error.message);
      } else {
        setInfoMsg(
          `Verification link sent to ${needsVerificationEmail}. Check your inbox and spam folder.`
        );
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Could not resend email."
      );
    } finally {
      setResending(false);
    }
  }

  return (
    <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-[var(--card)] p-6 sm:p-8 shadow-md shadow-slate-900/5 space-y-6">
      <div className="space-y-2">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200/80 dark:border-blue-800/70 bg-blue-50/80 dark:bg-blue-950/50 px-2.5 py-0.5 text-[11px] font-semibold text-blue-900 dark:text-blue-200">
          <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
          Personal Preparation Workspace
        </span>
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            PrepOrbit
          </h1>
          <p className="text-sm font-semibold text-blue-900 dark:text-blue-300 mt-0.5">
            Your personal exam preparation companion.
          </p>
        </div>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Access your personalized roadmap, study logs, mock tests and AI Coach.
        </p>
      </div>

      <SupabaseDiagnosticsNotice
        diagnostics={diagnostics}
        showBecauseOfError={showConfigDiagnostics}
      />

      {errorMsg && (
        <div className="rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 p-3.5 text-xs text-rose-800 dark:text-rose-200 flex items-start gap-2.5">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <div className="space-y-2">
            <p>{errorMsg}</p>
            {needsVerificationEmail && (
              <button
                type="button"
                onClick={handleResendVerification}
                disabled={resending}
                className="font-semibold underline hover:no-underline disabled:opacity-60"
              >
                {resending ? "Sending..." : "Resend verification email"}
              </button>
            )}
          </div>
        </div>
      )}

      {infoMsg && (
        <div className="rounded-xl border border-emerald-200 dark:border-emerald-900 bg-emerald-50 dark:bg-emerald-950/40 p-3.5 text-xs text-emerald-800 dark:text-emerald-200 flex items-start gap-2.5">
          <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
          <p>{infoMsg}</p>
        </div>
      )}

      <button
        type="button"
        onClick={handleGoogleLogin}
        disabled={oauthLoading || loading || !configured}
        className="w-full inline-flex items-center justify-center gap-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2.5 text-sm font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors disabled:opacity-50"
      >
        {oauthLoading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#4285F4"
              d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.3 0 6.08-1.09 8.1-2.96l-3.88-3.05c-1.1.74-2.51 1.18-4.22 1.18-3.24 0-5.99-2.19-6.97-5.13H1.03v3.14C3.05 21.19 7.21 24 12 24Z"
            />
            <path
              fill="#FBBC05"
              d="M5.03 14.04A7.2 7.2 0 0 1 4.65 12c0-.71.13-1.4.38-2.04V6.82H1.03A11.98 11.98 0 0 0 0 12c0 1.94.46 3.77 1.03 5.18l4-3.14Z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.8 0 3.41.62 4.68 1.84l3.5-3.5C18.07 1.19 15.3 0 12 0 7.21 0 3.05 2.81 1.03 6.82l4 3.14c.98-2.94 3.73-5.21 6.97-5.21Z"
            />
          </svg>
        )}
        Continue with Google
      </button>

      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-[var(--border)]" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-[var(--card)] px-2 text-slate-400">
            or sign in with email
          </span>
        </div>
      </div>

      <form onSubmit={handleEmailLogin} className="space-y-4">
        <div className="space-y-1.5">
          <label
            htmlFor="login-email"
            className="block text-xs font-medium text-slate-700 dark:text-slate-300"
          >
            Email Address
          </label>
          <div className="relative">
            <Mail className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="aspirant@example.com"
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] pl-9 pr-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-600/25 focus:border-blue-700 dark:focus:border-blue-500"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label
              htmlFor="login-password"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Password
            </label>
            <Link
              href="/forgot-password"
              className="text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline"
            >
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <Lock className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              id="login-password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] pl-9 pr-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-600/25 focus:border-blue-700 dark:focus:border-blue-500"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading || oauthLoading || !configured}
          className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0b1f3b] via-[#153e75] to-[#1d4ed8] hover:brightness-110 text-white px-4 py-2.5 text-sm font-semibold shadow-sm transition-all disabled:opacity-50"
        >
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          Sign In
        </button>
      </form>

      <p className="text-center text-xs text-slate-500 dark:text-slate-400">
        New to PrepOrbit?{" "}
        <Link
          href="/signup"
          className="font-semibold text-blue-700 dark:text-blue-400 hover:underline"
        >
          Create an account
        </Link>
      </p>
    </div>
  );
}
