"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Cloud,
  CloudAlert,
  Loader2,
  LogOut,
  Menu,
  Moon,
  Sun,
  X,
} from "lucide-react";
import { NAV_ITEMS, NAV_SECTIONS } from "@/components/layout/NavLinks";
import { OnboardingAndMigrationBanner } from "@/components/onboarding/OnboardingAndMigrationBanner";
import { PrepOrbitLogo } from "@/components/ui/PrepOrbitLogo";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { useTracker } from "@/context/TrackerContext";
import { diffDaysISO, formatReadableDate } from "@/lib/date";
import { getOverallRoadmapStats, getRevisionBuckets } from "@/lib/metrics";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const {
    state,
    hydrated,
    todayISO,
    resolvedTheme,
    setTheme,
    syncStatus,
    signOut,
  } = useTracker();

  const roadmapStats = useMemo(
    () => getOverallRoadmapStats(state.roadmapProgress, state.roadmapTopics),
    [state.roadmapProgress, state.roadmapTopics]
  );

  const userDisplayName =
    state.profile?.fullName?.trim() ||
    state.profile?.email?.split("@")[0] ||
    "Aspirant";
  const userInitials = userDisplayName
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("") || "PO";

  const revisionCounts = useMemo(
    () => getRevisionBuckets(state.revisions, todayISO),
    [state.revisions, todayISO]
  );

  const urgentRevisionCount =
    revisionCounts.overdue.length + revisionCounts.dueToday.length;

  const daysToExam = useMemo(() => {
    if (!hydrated || !todayISO || !state.settings.examTargetDate) return null;
    return diffDaysISO(todayISO, state.settings.examTargetDate);
  }, [hydrated, todayISO, state.settings.examTargetDate]);

  const activeNav =
    NAV_ITEMS.find((item) =>
      item.href === "/" ? pathname === "/" : pathname.startsWith(item.href)
    ) ?? NAV_ITEMS[0];

  const handleToggleTheme = () => {
    setTheme(resolvedTheme === "dark" ? "light" : "dark");
  };

  const renderNavItems = (onNavigate?: () => void) => (
    <nav
      className="flex-1 overflow-y-auto px-3 py-4 space-y-5"
      aria-label="Main navigation"
    >
      {NAV_SECTIONS.map((section) => {
        const items = NAV_ITEMS.filter((item) => item.section === section);
        if (items.length === 0) return null;

        return (
          <div key={section} className="space-y-1">
            <p className="px-3 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              {section}
            </p>
            {items.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onNavigate}
                  className={`flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-150 ${
                    isActive
                      ? "bg-blue-50/90 text-[#0b1f3b] ring-1 ring-blue-200/80 dark:bg-blue-950/60 dark:text-blue-200 dark:ring-blue-800/60"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-slate-100"
                  }`}
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <Icon
                      className={`h-4 w-4 shrink-0 ${
                        isActive
                          ? "text-amber-600 dark:text-amber-400"
                          : "text-slate-400 dark:text-slate-500"
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </span>

                  {item.badge && (
                    <span className="ml-2 inline-flex items-center rounded-md border border-blue-200/80 bg-blue-50 px-1.5 py-0.5 text-[10px] font-semibold text-blue-800 dark:border-blue-800/70 dark:bg-blue-950/50 dark:text-blue-300">
                      {item.badge}
                    </span>
                  )}

                  {item.href === "/revision" && urgentRevisionCount > 0 && (
                    <span
                      className={`inline-flex min-w-5 items-center justify-center rounded-full px-1.5 py-0.5 text-[11px] font-semibold ${
                        revisionCounts.overdue.length > 0
                          ? "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300"
                          : "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300"
                      }`}
                    >
                      {urgentRevisionCount}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        );
      })}
    </nav>
  );

  return (
    <div className="flex min-h-screen bg-[var(--background)] text-slate-900 dark:text-slate-100">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-slate-200 bg-white lg:flex lg:sticky lg:top-0 lg:h-screen dark:border-slate-800 dark:bg-[#0b1324]">
        <div className="flex h-16 items-center gap-2.5 border-b border-slate-200 px-5 dark:border-slate-800">
          <PrepOrbitLogo size="sm" />
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <p className="truncate text-sm font-bold tracking-tight text-slate-900 dark:text-slate-50">
                PrepOrbit
              </p>
              <span className="h-1.5 w-1.5 rounded-full bg-amber-500 shrink-0" />
            </div>
            <p className="truncate text-[10px] font-medium text-blue-800/80 dark:text-blue-300/80">
              Plan Smart. Prepare Deep.
            </p>
          </div>
        </div>

        {renderNavItems()}

        <div className="border-t border-slate-200 p-4 space-y-3 dark:border-slate-800">
          <div className="rounded-xl border border-slate-200/80 bg-slate-50/80 p-3.5 dark:border-slate-800 dark:bg-slate-900/70">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-slate-600 dark:text-slate-300">
                Syllabus Progress
              </span>
              <span className="font-bold tabular-nums text-blue-800 dark:text-amber-400">
                {roadmapStats.completed}/{roadmapStats.total}
              </span>
            </div>
            <div className="mt-2">
              <ProgressBar value={roadmapStats.percent} heightClass="h-1.5" />
            </div>
            <div className="mt-2.5 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
              <span>{roadmapStats.percent}% completed</span>
              <span>
                {daysToExam !== null
                  ? daysToExam >= 0
                    ? `${daysToExam}d to exam`
                    : "Exam passed"
                  : "June 2027"}
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-slate-50/60 px-3 py-2 dark:border-slate-800 dark:bg-slate-900/50">
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#0b1f3b] to-[#1d4ed8] text-xs font-bold text-white ring-1 ring-amber-400/40">
                {userInitials}
              </div>
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-slate-800 dark:text-slate-100">
                  {userDisplayName}
                </p>
                <p className="truncate text-[10px] text-slate-500 dark:text-slate-400">
                  {state.profile?.email || "Authenticated"}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => void signOut()}
              title="Log out"
              aria-label="Log out"
              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-200/70 hover:text-rose-600 dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:text-rose-400"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-[1px]"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 flex w-72 max-w-[85vw] flex-col border-r border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0b1324]">
            <div className="flex h-16 items-center justify-between border-b border-slate-200 px-4 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <PrepOrbitLogo size="sm" />
                <div>
                  <p className="text-sm font-bold text-slate-900 dark:text-slate-50">
                    PrepOrbit
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate max-w-[165px]">
                    {state.settings.examTargetLabel}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
                aria-label="Close navigation menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {renderNavItems(() => setMobileMenuOpen(false))}
            <div className="border-t border-slate-200 p-4 space-y-3 dark:border-slate-800">
              <ProgressBar
                value={roadmapStats.percent}
                showLabel
                label={`Syllabus (${roadmapStats.completed}/${roadmapStats.total})`}
              />
              <div className="flex items-center justify-between gap-2 pt-1">
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-slate-800 dark:text-slate-100">
                    {userDisplayName}
                  </p>
                  <p className="truncate text-[10px] text-slate-500 dark:text-slate-400">
                    {state.profile?.email}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void signOut()}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-medium text-rose-600 dark:text-rose-400"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Logout
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white/90 px-4 backdrop-blur-md sm:px-6 dark:border-slate-800 dark:bg-slate-900/90">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="inline-flex items-center justify-center rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 lg:hidden dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <p className="text-sm font-semibold text-slate-900 sm:text-base dark:text-slate-100">
                {activeNav.label}
              </p>
              <p className="hidden text-xs text-slate-500 sm:block dark:text-slate-400">
                {activeNav.section === "Skill Tracks"
                  ? "Java Coding Track · Reusable Skill Roadmap"
                  : state.settings.examTargetLabel}
                {hydrated && todayISO
                  ? ` · ${formatReadableDate(todayISO, true)}`
                  : ""}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {syncStatus === "syncing" && (
              <span className="hidden sm:inline-flex items-center gap-1 rounded-full border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-[11px] font-medium text-slate-600 dark:text-slate-300">
                <Loader2 className="h-3 w-3 animate-spin" />
                Syncing
              </span>
            )}
            {syncStatus === "saved" && (
              <span className="hidden sm:inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 dark:border-emerald-900/60 dark:bg-emerald-950/40 px-2.5 py-1 text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
                <Cloud className="h-3 w-3" />
                Saved
              </span>
            )}
            {syncStatus === "error" && (
              <span className="hidden sm:inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 dark:border-rose-900/60 dark:bg-rose-950/40 px-2.5 py-1 text-[11px] font-medium text-rose-700 dark:text-rose-300">
                <CloudAlert className="h-3 w-3" />
                Sync issue
              </span>
            )}
            {daysToExam !== null && daysToExam >= 0 ? (
              <span className="hidden rounded-full border border-amber-300/80 bg-amber-50/90 px-3 py-1 text-xs font-semibold text-amber-900 sm:inline-flex dark:border-amber-800/70 dark:bg-amber-950/45 dark:text-amber-300">
                {daysToExam} days left
              </span>
            ) : (
              <span className="hidden rounded-full border border-slate-200 bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600 sm:inline-flex dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                Target: June 2027
              </span>
            )}
            <button
              type="button"
              onClick={handleToggleTheme}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              aria-label={`Switch to ${
                resolvedTheme === "dark" ? "light" : "dark"
              } mode`}
            >
              {resolvedTheme === "dark" ? (
                <>
                  <Sun className="h-3.5 w-3.5 text-amber-400" />
                  <span className="hidden sm:inline">Light</span>
                </>
              ) : (
                <>
                  <Moon className="h-3.5 w-3.5 text-blue-800" />
                  <span className="hidden sm:inline">Dark</span>
                </>
              )}
            </button>
          </div>
        </header>

        {/* Page Container */}
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 pb-24 sm:px-6 lg:pb-10">
          {!hydrated ? (
            <div className="space-y-4 py-4">
              <div className="h-8 w-56 animate-pulse rounded-lg bg-slate-200 dark:bg-slate-800" />
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[1, 2, 3, 4].map((i) => (
                  <div
                    key={i}
                    className="h-28 animate-pulse rounded-xl bg-slate-200/70 dark:bg-slate-800/70"
                  />
                ))}
              </div>
              <div className="h-64 animate-pulse rounded-xl bg-slate-200/60 dark:bg-slate-800/60" />
            </div>
          ) : (
            <>
              <OnboardingAndMigrationBanner />
              {children}
            </>
          )}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav
        className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-around border-t border-slate-200 bg-white/95 px-1 py-1.5 backdrop-blur-md lg:hidden dark:border-slate-800 dark:bg-slate-900/95"
        aria-label="Mobile quick navigation"
      >
        {["/", "/roadmap", "/dsa", "/study-log", "/ai-coach"]
          .map((href) => NAV_ITEMS.find((item) => item.href === href))
          .filter((item): item is (typeof NAV_ITEMS)[number] => Boolean(item))
          .map((item) => {
          const Icon = item.icon;
          const isActive =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-1 flex-col items-center gap-0.5 rounded-lg py-1 text-[10px] font-medium ${
                isActive
                  ? "text-blue-800 dark:text-amber-400"
                  : "text-slate-500 dark:text-slate-400"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span className="truncate">{item.shortLabel}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
