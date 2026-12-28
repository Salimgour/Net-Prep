"use client";

import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Lock,
  Mail,
  User,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useMemo, useState } from "react";
import { SupabaseDiagnosticsNotice } from "@/components/auth/SupabaseDiagnosticsNotice";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import {
  getSiteUrl,
  getSupabaseConfigDiagnostics,
  resolveSupabaseConfig,
  type SupabasePublicConfig,
} from "@/lib/supabase/env";

export function SignupForm({
  initialSupabaseConfig,
}: {
  initialSupabaseConfig?: SupabasePublicConfig;
}) {
  const router = useRouter();
  const supabaseConfig = useMemo(
    () => resolveSupabaseConfig(initialSupabaseConfig),
    [initialSupabaseConfig]
  );
  const diagnostics = useMemo(
    () => getSupabaseConfigDiagnostics(supabaseConfig),
    [supabaseConfig]
  );
  const { configured } = supabaseConfig;

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [oauthLoading, setOauthLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [verificationSentTo, setVerificationSentTo] = useState<string | null>(
    null
  );

  const showConfigDiagnostics =
    !configured ||
    Boolean(
      errorMsg &&
        /api\s*key|apikey|configured|redirect|oauth/i.test(errorMsg)
    );

  async function handleGoogleSignup() {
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
          redirectTo: `${siteUrl}/auth/callback`,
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
        err instanceof Error ? err.message : "Google sign-up failed."
      );
      setOauthLoading(false);
    }
  }

  async function handleEmailSignup(e: FormEvent) {
    e.preventDefault();
    if (!configured) {
      setErrorMsg("Supabase environment variables are not configured yet.");
      return;
    }
    setErrorMsg(null);

    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim();
    if (!trimmedName || !trimmedEmail) {
      setErrorMsg("Please enter your full name and email address.");
      return;
    }
    if (password.length < 6) {
      setErrorMsg("Password must be at least 6 characters long.");
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const supabase = createSupabaseBrowserClient(supabaseConfig);
      const siteUrl = getSiteUrl(window.location.origin);
      const { data, error } = await supabase.auth.signUp({
        email: trimmedEmail,
        password,
        options: {
          data: {
            full_name: trimmedName,
          },
          emailRedirectTo: `${siteUrl}/auth/callback`,
        },
      });

      if (error) {
        setErrorMsg(error.message);
        setLoading(false);
        return;
      }

      if (data.session) {
        router.replace("/");
        router.refresh();
        return;
      }

      setVerificationSentTo(trimmedEmail);
      setLoading(false);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Registration failed."
      );
      setLoading(false);
    }
  }

  if (verificationSentTo) {
    return (
      <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-[var(--card)] p-6 sm:p-8 shadow-md shadow-slate-900/5 space-y-5 text-center">
        <div className="mx-auto h-12 w-12 rounded-2xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
          <CheckCircle2 className="h-6 w-6" />
        </div>
        <div className="space-y-2">
          <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
            Verify your email
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            We sent a verification link to{" "}
            <span className="font-semibold text-slate-900 dark:text-slate-100">
              {verificationSentTo}
            </span>
            . Click the link in your email to activate your PrepOrbit workspace.
          </p>
        </div>
        <Link
          href="/login"
          className="inline-flex w-full items-center justify-center rounded-xl bg-gradient-to-r from-[#0b1f3b] via-[#153e75] to-[#1d4ed8] hover:brightness-110 text-white px-4 py-2.5 text-sm font-semibold transition-all"
        >
          Back to Sign In
        </Link>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-[var(--card)] p-6 sm:p-8 shadow-md shadow-slate-900/5 space-y-6">
      <div className="space-y-1.5">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200/80 dark:border-blue-800/70 bg-blue-50/80 dark:bg-blue-950/50 px-2.5 py-0.5 text-[11px] font-semibold text-blue-900 dark:text-blue-200">
          <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
          Join PrepOrbit
        </span>
        <h1 className="text-xl font-bold text-slate-900 dark:text-slate-50">
          Create your PrepOrbit account
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Your personal space for structured learning, progress tracking and exam readiness.
        </p>
      </div>

      <SupabaseDiagnosticsNotice
        diagnostics={diagnostics}
        showBecauseOfError={showConfigDiagnostics}
      />

      {errorMsg && (
        <div className="rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 p-3.5 text-xs text-rose-800 dark:text-rose-200 flex items-start gap-2.5">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <p>{errorMsg}</p>
        </div>
      )}

      <button
        type="button"
        onClick={handleGoogleSignup}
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
            or register with email
          </span>
        </div>
      </div>

      <form onSubmit={handleEmailSignup} className="space-y-4">
        <div className="space-y-1.5">
          <label
            htmlFor="signup-name"
            className="block text-xs font-medium text-slate-700 dark:text-slate-300"
          >
            Full Name
          </label>
          <div className="relative">
            <User className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              id="signup-name"
              type="text"
              autoComplete="name"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g., Salim Gour"
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] pl-9 pr-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-600/25 focus:border-blue-700 dark:focus:border-blue-500"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="signup-email"
            className="block text-xs font-medium text-slate-700 dark:text-slate-300"
          >
            Email Address
          </label>
          <div className="relative">
            <Mail className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              id="signup-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] pl-9 pr-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-600/25 focus:border-blue-700 dark:focus:border-blue-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label
              htmlFor="signup-password"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Password
            </label>
            <div className="relative">
              <Lock className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="signup-password"
                type="password"
                autoComplete="new-password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min 6 chars"
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] pl-9 pr-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-600/25 focus:border-blue-700 dark:focus:border-blue-500"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="signup-confirm"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Confirm Password
            </label>
            <div className="relative">
              <Lock className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="signup-confirm"
                type="password"
                autoComplete="new-password"
                required
                minLength={6}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Repeat password"
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] pl-9 pr-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-600/25 focus:border-blue-700 dark:focus:border-blue-500"
              />
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading || oauthLoading || !configured}
          className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0b1f3b] via-[#153e75] to-[#1d4ed8] hover:brightness-110 text-white px-4 py-2.5 text-sm font-semibold shadow-sm transition-all disabled:opacity-50"
        >
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          Create Account
        </button>
      </form>

      <p className="text-center text-xs text-slate-500 dark:text-slate-400">
        Already have a PrepOrbit account?{" "}
        <Link
          href="/login"
          className="font-semibold text-blue-700 dark:text-blue-400 hover:underline"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}
