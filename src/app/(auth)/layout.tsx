import { GraduationCap } from "lucide-react";
import Link from "next/link";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)] flex flex-col justify-between px-4 py-8 sm:px-6">
      <header className="max-w-md w-full mx-auto flex items-center justify-center">
        <Link
          href="/login"
          className="inline-flex items-center gap-3 group"
        >
          <div className="h-10 w-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-sm">
            <GraduationCap className="h-5 w-5" />
          </div>
          <div className="text-left">
            <p className="text-sm font-bold tracking-tight text-slate-900 dark:text-slate-100">
              NET CS JRF TRACKER 2027
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              UGC NET Computer Science (Paper 2) & JRF SaaS Workspace
            </p>
          </div>
        </Link>
      </header>

      <main className="w-full max-w-md mx-auto my-8">{children}</main>

      <footer className="max-w-md w-full mx-auto text-center text-xs text-slate-500 dark:text-slate-400">
        Private per-user study plans, Supabase RLS isolation & Gemini AI Coach.
      </footer>
    </div>
  );
}
