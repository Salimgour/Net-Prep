import { connection } from "next/server";
import { Suspense } from "react";
import { ForgotPasswordForm } from "@/components/auth/ForgotPasswordForm";
import { LoginForm } from "@/components/auth/LoginForm";
import { ResetPasswordForm } from "@/components/auth/ResetPasswordForm";
import { SignupForm } from "@/components/auth/SignupForm";
import { getSupabaseConfig } from "@/lib/supabase/env";

export type AuthPageMode = "login" | "signup" | "forgot-password" | "reset-password";

async function AuthFormLoader({ mode }: { mode: AuthPageMode }) {
  await connection();
  const initialSupabaseConfig = getSupabaseConfig();

  switch (mode) {
    case "login":
      return <LoginForm initialSupabaseConfig={initialSupabaseConfig} />;
    case "signup":
      return <SignupForm initialSupabaseConfig={initialSupabaseConfig} />;
    case "forgot-password":
      return <ForgotPasswordForm initialSupabaseConfig={initialSupabaseConfig} />;
    case "reset-password":
      return <ResetPasswordForm initialSupabaseConfig={initialSupabaseConfig} />;
  }
}

export function AuthRuntimePage({
  mode,
  loadingText,
}: {
  mode: AuthPageMode;
  loadingText: string;
}) {
  return (
    <Suspense
      fallback={
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-8 text-center text-sm text-slate-500">
          {loadingText}
        </div>
      }
    >
      <AuthFormLoader mode={mode} />
    </Suspense>
  );
}
