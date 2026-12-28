import Link from "next/link";
import { PrepOrbitLogo } from "@/components/ui/PrepOrbitLogo";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative min-h-screen overflow-hidden bg-[var(--background)] text-[var(--foreground)] flex flex-col justify-between px-4 py-8 sm:px-6">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,_rgba(29,78,216,0.10),_transparent_58%),radial-gradient(ellipse_at_bottom_right,_rgba(217,119,6,0.08),_transparent_50%)] dark:bg-[radial-gradient(ellipse_at_top,_rgba(37,99,235,0.16),_transparent_60%),radial-gradient(ellipse_at_bottom_right,_rgba(245,158,11,0.09),_transparent_50%)]"
      />

      <header className="max-w-md w-full mx-auto flex items-center justify-center">
        <Link href="/login" className="inline-flex items-center gap-3 group">
          <PrepOrbitLogo
            size="md"
            className="transition-transform duration-200 group-hover:scale-[1.03]"
          />
          <div className="text-left">
            <div className="flex items-center gap-2">
              <p className="text-base font-bold tracking-tight text-slate-900 dark:text-slate-50">
                PrepOrbit
              </p>
              <span className="rounded-full border border-amber-300/80 bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-800 dark:border-amber-700/70 dark:bg-amber-950/50 dark:text-amber-300">
                2027
              </span>
            </div>
            <p className="text-xs font-medium text-blue-800/80 dark:text-blue-300/90">
              Plan Smart. Prepare Deep. Achieve More.
            </p>
          </div>
        </Link>
      </header>

      <main className="w-full max-w-md mx-auto my-8">{children}</main>

      <footer className="max-w-md w-full mx-auto text-center text-xs text-slate-500 dark:text-slate-400">
        Your personal space for structured learning, progress tracking and exam readiness.
      </footer>
    </div>
  );
}
