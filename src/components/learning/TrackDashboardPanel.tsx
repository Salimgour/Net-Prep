"use client";

import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Compass,
  Flame,
  Plus,
  RotateCcw,
  Target,
} from "lucide-react";
import Link from "next/link";
import React, { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  DifficultyBadge,
  PlatformBadge,
  ProblemStatusBadge,
} from "@/components/learning/LearningBadges";
import { useLearningWorkspace } from "@/components/learning/LearningWorkspaceContext";
import { Card, StatCard } from "@/components/ui/Card";
import { ChartCard } from "@/components/ui/ChartCard";
import { EmptyState } from "@/components/ui/EmptyState";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { useTracker } from "@/context/TrackerContext";
import { formatMinutesToHours, formatReadableDate } from "@/lib/date";
import { getTrackDashboardStats } from "@/lib/learning-metrics";

export function TrackDashboardPanel({
  onSelectModule,
}: {
  onSelectModule: (moduleId: string) => void;
}) {
  const { payload, todayISO, logPracticeSession } = useLearningWorkspace();
  const { resolvedTheme } = useTracker();
  const isDark = resolvedTheme === "dark";

  const stats = useMemo(
    () =>
      getTrackDashboardStats({
        track: payload.track,
        modules: payload.modules,
        lessons: payload.lessons,
        problems: payload.problems,
        progressByProblemId: payload.progressByProblemId,
        sessions: payload.sessions,
        todayISO: todayISO || "2027-01-01",
      }),
    [payload, todayISO]
  );

  // Compact inline session logger
  const [logOpen, setLogOpen] = useState(false);
  const [logMinutes, setLogMinutes] = useState("45");
  const [logAttempted, setLogAttempted] = useState("2");
  const [logSolved, setLogSolved] = useState("1");
  const [logSaving, setLogSaving] = useState(false);

  const handleQuickLog = async (e: React.FormEvent) => {
    e.preventDefault();
    const mins = Math.max(1, Number(logMinutes) || 0);
    const att = Math.max(0, Number(logAttempted) || 0);
    const sol = Math.min(att || 10, Math.max(0, Number(logSolved) || 0));
    setLogSaving(true);
    await logPracticeSession({
      sessionDate: todayISO || undefined,
      durationMinutes: mins,
      problemsAttempted: att,
      problemsSolved: sol,
      actionType: "practice",
    });
    setLogSaving(false);
    setLogOpen(false);
  };

  const gridColor = isDark ? "#1e293b" : "#e2e8f0";
  const axisColor = isDark ? "#94a3b8" : "#64748b";
  const trackSlug = payload.track.slug;

  return (
    <div className="space-y-6">
      {/* Top KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Overall Completion"
          value={`${stats.completionPercent}%`}
          subtitle={`${stats.solvedCount} / ${stats.totalProblems} problems solved`}
          accent="blue"
          icon={<Target className="h-5 w-5" />}
          trend={`${stats.notStartedCount} remaining not started`}
        />
        <StatCard
          title="In Flight & Revision"
          value={`${stats.attemptedCount + stats.needsRevisionCount}`}
          subtitle={`${stats.attemptedCount} Attempted · ${stats.needsRevisionCount} Needs Revision`}
          accent="amber"
          icon={<RotateCcw className="h-5 w-5" />}
          trend={`${stats.favoritesCount} favourited problems`}
        />
        <StatCard
          title="Weekly Study Target"
          value={`${stats.weeklySolvedCount}/${stats.weeklyTargetCount}`}
          subtitle={`${stats.weeklyProgressPercent}% of weekly ${stats.weeklyTargetCount}-problem goal`}
          accent="emerald"
          icon={<Flame className="h-5 w-5" />}
          trend={`${formatMinutesToHours(stats.weeklyMinutes)} this week`}
        />
        <StatCard
          title="Practice Volume"
          value={formatMinutesToHours(stats.totalTimeMinutes)}
          subtitle={`${stats.totalAttempts} recorded problem attempts`}
          accent="slate"
          icon={<Clock className="h-5 w-5" />}
          trend={`Language: ${payload.track.primaryLanguage}`}
        />
      </div>

      {/* Guided Sequence Next Recommended Problem + Beginner->Intermediate Progression */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="p-5 lg:col-span-7 border-blue-200/80 dark:border-blue-900/60 bg-gradient-to-br from-blue-50/50 via-white to-amber-50/30 dark:from-blue-950/20 dark:via-[#0f172a] dark:to-amber-950/10">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[#0b1f3b] to-[#1d4ed8] text-amber-300">
                <Compass className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  Guided Next Step
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Beginner → Intermediate progression with prerequisite review
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setLogOpen((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <Plus className="h-3.5 w-3.5" />
              Log Study Session
            </button>
          </div>

          {logOpen && (
            <form
              onSubmit={handleQuickLog}
              className="mt-4 grid grid-cols-2 gap-3 rounded-xl border border-slate-200 bg-white p-3.5 sm:grid-cols-4 dark:border-slate-800 dark:bg-slate-900"
            >
              <div>
                <label className="mb-1 block text-[11px] font-medium text-slate-600 dark:text-slate-300">
                  Minutes
                </label>
                <input
                  type="number"
                  min={1}
                  max={600}
                  value={logMinutes}
                  onChange={(e) => setLogMinutes(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-800"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-medium text-slate-600 dark:text-slate-300">
                  Attempted
                </label>
                <input
                  type="number"
                  min={0}
                  max={50}
                  value={logAttempted}
                  onChange={(e) => setLogAttempted(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-800"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-medium text-slate-600 dark:text-slate-300">
                  Solved
                </label>
                <input
                  type="number"
                  min={0}
                  max={50}
                  value={logSolved}
                  onChange={(e) => setLogSolved(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-800"
                />
              </div>
              <div className="flex items-end">
                <button
                  type="submit"
                  disabled={logSaving}
                  className="w-full rounded-lg bg-gradient-to-r from-[#0b1f3b] to-[#1d4ed8] px-3 py-1.5 text-xs font-semibold text-white hover:brightness-110 disabled:opacity-50"
                >
                  {logSaving ? "Saving..." : "Save Log"}
                </button>
              </div>
            </form>
          )}

          {stats.recommendedNext ? (
            <div className="mt-4 rounded-xl border border-slate-200/90 bg-white p-4 space-y-3 dark:border-slate-800 dark:bg-slate-900/90">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-bold tabular-nums text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                    #{stats.recommendedNext.problem.sequenceOrder}
                  </span>
                  <DifficultyBadge
                    difficulty={stats.recommendedNext.problem.difficulty}
                  />
                  <PlatformBadge
                    platform={stats.recommendedNext.problem.externalPlatform}
                  />
                </div>
                <span className="text-[11px] font-medium text-blue-700 dark:text-blue-400">
                  {stats.recommendedNext.problem.topic}
                </span>
              </div>

              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-50">
                  {stats.recommendedNext.problem.title}
                </h3>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  {stats.recommendedNext.reason}
                </p>
              </div>

              <div className="rounded-lg border border-slate-200/70 bg-slate-50/80 p-3 dark:border-slate-800 dark:bg-slate-800/50">
                <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
                  <BookOpen className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
                  Learn Before Solving
                </p>
                <p className="mt-1 text-xs text-slate-700 dark:text-slate-200">
                  {stats.recommendedNext.problem.learningObjective}
                </p>
                {stats.recommendedNext.problem.prerequisites.length > 0 && (
                  <p className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                    <strong>Prerequisites:</strong>{" "}
                    {stats.recommendedNext.problem.prerequisites.join(" · ")}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <Link
                  href={`/${trackSlug}/${stats.recommendedNext.problem.slug}`}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#0b1f3b] via-[#153e75] to-[#1d4ed8] px-4 py-2 text-xs font-semibold text-white hover:brightness-110 transition-all"
                >
                  Open Problem Guide
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                {stats.recommendedNext.module && (
                  <button
                    type="button"
                    onClick={() =>
                      onSelectModule(stats.recommendedNext!.module!.id)
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  >
                    Browse {stats.recommendedNext.problem.topic} Module
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="mt-4">
              <EmptyState
                icon={<CheckCircle2 className="h-5 w-5 text-emerald-600" />}
                title="All 100 problems solved!"
                description="Review your Needs Revision list or revisit starred Medium problems to sharpen speed."
              />
            </div>
          )}
        </Card>

        {/* Weekly Pace + Difficulty Mastery */}
        <Card className="p-5 lg:col-span-5 space-y-5">
          <div>
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Weekly Goal &amp; Progression
              </h2>
              <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-300">
                Target: {stats.weeklyTargetCount} / week
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              A steady 7–10 problems per week completes all 100 Java problems cleanly in ~12 weeks.
            </p>
            <div className="mt-3">
              <ProgressBar
                value={stats.weeklySolvedCount}
                max={stats.weeklyTargetCount}
                showLabel
                label={`This week (${stats.weeklySolvedCount}/${stats.weeklyTargetCount} solved)`}
              />
            </div>
          </div>

          <div className="border-t border-slate-200/80 pt-4 dark:border-slate-800 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Difficulty Progression
            </h3>
            {stats.difficultyBreakdown.map((d) => (
              <div key={d.difficulty} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <DifficultyBadge difficulty={d.difficulty} />
                  <span className="font-semibold tabular-nums text-slate-700 dark:text-slate-200">
                    {d.solved} / {d.total} ({d.percent}%)
                  </span>
                </div>
                <ProgressBar
                  value={d.solved}
                  max={d.total || 1}
                  heightClass="h-1.5"
                />
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Charts + Topic Mastery */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <ChartCard
            title="Weekly DSA Practice Activity"
            subtitle="Last 7 days minutes & problems solved"
            height={260}
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={stats.weeklyActivity}
                margin={{ top: 10, right: 10, left: -16, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke={gridColor}
                  vertical={false}
                />
                <XAxis
                  dataKey="label"
                  tick={{ fill: axisColor, fontSize: 11 }}
                  axisLine={{ stroke: gridColor }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: axisColor, fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: isDark ? "#0f172a" : "#ffffff",
                    borderColor: isDark ? "#334155" : "#e2e8f0",
                    borderRadius: "0.75rem",
                    fontSize: "12px",
                  }}
                />
                <Bar
                  dataKey="minutes"
                  name="Practice Minutes"
                  fill="#1d4ed8"
                  radius={[4, 4, 0, 0]}
                />
                <Bar
                  dataKey="solved"
                  name="Problems Solved"
                  fill="#f59e0b"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>

        {/* Topic-wise Module Progress Grid */}
        <Card className="p-5 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Topic-Wise Progress (10 Modules)
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Click any module to filter its problems and open its study guide.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {stats.moduleProgress.map((mod) => (
              <button
                key={mod.moduleId}
                type="button"
                onClick={() => onSelectModule(mod.moduleId)}
                className="group rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 text-left transition-colors hover:border-blue-300 hover:bg-blue-50/40 dark:border-slate-800 dark:bg-slate-900/60 dark:hover:border-blue-700 dark:hover:bg-blue-950/30"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-xs font-semibold text-slate-800 group-hover:text-blue-800 dark:text-slate-100 dark:group-hover:text-blue-300">
                    {mod.title}
                  </span>
                  <span className="shrink-0 text-xs font-bold tabular-nums text-blue-700 dark:text-amber-400">
                    {mod.solved}/{mod.total}
                  </span>
                </div>
                <div className="mt-2">
                  <ProgressBar
                    value={mod.solved}
                    max={mod.total || 1}
                    heightClass="h-1.5"
                  />
                </div>
                <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                  <span>{mod.completionPercent}% solved</span>
                  {mod.needsRevision > 0 ? (
                    <span className="text-amber-700 dark:text-amber-400">
                      {mod.needsRevision} to revise
                    </span>
                  ) : mod.attempted > 0 ? (
                    <span className="text-blue-700 dark:text-blue-400">
                      {mod.attempted} attempted
                    </span>
                  ) : (
                    <span>{mod.estimatedHours}h est.</span>
                  )}
                </div>
              </button>
            ))}
          </div>
        </Card>
      </div>

      {/* Recent Attempts Table */}
      <Card className="p-5">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Recent Attempts &amp; Activity
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Latest problems updated across your personal Java DSA tracker
            </p>
          </div>
        </div>

        {stats.recentAttempts.length === 0 ? (
          <EmptyState
            icon={<Clock className="h-5 w-5" />}
            title="No problem attempts recorded yet"
            description="Open problem #1 (Largest Element in Array) from the Problems tab or click Open Problem Guide above to begin."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800 dark:text-slate-400">
                  <th className="pb-2.5 pr-3 font-medium">Problem</th>
                  <th className="pb-2.5 px-3 font-medium">Topic</th>
                  <th className="pb-2.5 px-3 font-medium">Status</th>
                  <th className="pb-2.5 px-3 font-medium">Attempts</th>
                  <th className="pb-2.5 px-3 font-medium">Time</th>
                  <th className="pb-2.5 pl-3 font-medium text-right">Last Attempted</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {stats.recentAttempts.map(({ problem, progress }) => (
                  <tr key={problem.id}>
                    <td className="py-2.5 pr-3">
                      <Link
                        href={`/${trackSlug}/${problem.slug}`}
                        className="font-semibold text-slate-900 hover:text-blue-700 dark:text-slate-100 dark:hover:text-blue-300"
                      >
                        #{problem.sequenceOrder} {problem.title}
                      </Link>
                    </td>
                    <td className="py-2.5 px-3 text-slate-600 dark:text-slate-400">
                      {problem.topic}
                    </td>
                    <td className="py-2.5 px-3">
                      <ProblemStatusBadge status={progress.status} />
                    </td>
                    <td className="py-2.5 px-3 tabular-nums">
                      {progress.attemptCount}
                    </td>
                    <td className="py-2.5 px-3 tabular-nums">
                      {progress.timeSpentMinutes}m
                    </td>
                    <td className="py-2.5 pl-3 text-right text-slate-500 dark:text-slate-400">
                      {progress.lastAttemptedDate
                        ? formatReadableDate(progress.lastAttemptedDate)
                        : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
