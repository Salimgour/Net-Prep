import { Suspense } from "react";
import { ResetPasswordForm } from "@/components/auth/ResetPasswordForm";

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-8 text-center text-sm text-slate-500">
          Loading reset screen...
        </div>
      }
    >
      <ResetPasswordForm />
    </Suspense>
  );
}
