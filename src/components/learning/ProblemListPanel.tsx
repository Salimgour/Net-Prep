"use client";

import {
  ArrowRight,
  ExternalLink,
  RotateCcw,
  Search,
  Star,
} from "lucide-react";
import Link from "next/link";
import React, { useMemo, useState } from "react";
import {
  DifficultyBadge,
  PlatformBadge,
  ProblemStatusBadge,
} from "@/components/learning/LearningBadges";
import { useLearningWorkspace } from "@/components/learning/LearningWorkspaceContext";
import { TopicGuideCard } from "@/components/learning/TopicGuideCard";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import {
  filterLearningProblems,
  getDefaultProblemProgress,
} from "@/lib/learning-metrics";
import type {
  LearningPlatform,
  ProblemDifficulty,
  ProblemStatus,
} from "@/types/learning";

const STATUS_OPTIONS: ProblemStatus[] = [
  "Not Started",
  "Attempted",
  "Solved",
  "Needs Revision",
];

const DIFFICULTIES: ProblemDifficulty[] = ["Beginner", "Easy", "Medium"];
const PLATFORMS: LearningPlatform[] = ["LeetCode", "GeeksforGeeks"];

export function ProblemListPanel({
  selectedModuleId,
  onSelectModuleId,
}: {
  selectedModuleId: string;
  onSelectModuleId: (id: string) => void;
}) {
  const { payload, todayISO, updateProblemProgress, savingId } =
    useLearningWorkspace();

  const [searchQuery, setSearchQuery] = useState("");
  const [difficultyFilter, setDifficultyFilter] = useState<string>("All");
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [platformFilter, setPlatformFilter] = useState<string>("All");
  const [favoritesOnly, setFavoritesOnly] = useState(false);

  const sortedModules = useMemo(
    () => [...payload.modules].sort((a, b) => a.sortOrder - b.sortOrder),
    [payload.modules]
  );

  const moduleCounts = useMemo(() => {
    const map = new Map<string, { total: number; solved: number }>();
    for (const m of sortedModules) {
      map.set(m.id, { total: 0, solved: 0 });
    }
    for (const p of payload.problems) {
      const entry = map.get(p.moduleId);
      if (!entry) continue;
      entry.total++;
      if (payload.progressByProblemId[p.id]?.status === "Solved") {
        entry.solved++;
      }
    }
    return map;
  }, [payload.problems, payload.progressByProblemId, sortedModules]);

  const activeModule = useMemo(
    () => sortedModules.find((m) => m.id === selectedModuleId) ?? null,
    [selectedModuleId, sortedModules]
  );

  const activeLesson = useMemo(() => {
    if (!activeModule) return null;
    return (
      payload.lessons.find((l) => l.moduleId === activeModule.id) ?? null
    );
  }, [activeModule, payload.lessons]);

  const filteredProblems = useMemo(
    () =>
      filterLearningProblems(payload.problems, payload.progressByProblemId, {
        moduleId: selectedModuleId,
        difficulty: difficultyFilter,
        status: statusFilter,
        platform: platformFilter,
        favoritesOnly,
        searchQuery,
      }),
    [
      difficultyFilter,
      favoritesOnly,
      payload.problems,
      payload.progressByProblemId,
      platformFilter,
      searchQuery,
      selectedModuleId,
      statusFilter,
    ]
  );

  const hasActiveFilters =
    selectedModuleId !== "All" ||
    difficultyFilter !== "All" ||
    statusFilter !== "All" ||
    platformFilter !== "All" ||
    favoritesOnly ||
    searchQuery.trim().length > 0;

  const resetFilters = () => {
    onSelectModuleId("All");
    setDifficultyFilter("All");
    setStatusFilter("All");
    setPlatformFilter("All");
    setFavoritesOnly(false);
    setSearchQuery("");
  };

  const trackSlug = payload.track.slug;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Desktop Topic Rail */}
      <aside className="hidden lg:block lg:col-span-3">
        <Card className="sticky top-20 p-3 space-y-1">
          <p className="px-2.5 py-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Topics ({sortedModules.length})
          </p>
          <button
            type="button"
            onClick={() => onSelectModuleId("All")}
            className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs font-semibold transition-colors ${
              selectedModuleId === "All"
                ? "bg-blue-50 text-[#0b1f3b] ring-1 ring-blue-200 dark:bg-blue-950/60 dark:text-blue-200 dark:ring-blue-800/70"
                : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/60"
            }`}
          >
            <span>All Topics</span>
            <span className="tabular-nums text-[11px] text-slate-500 dark:text-slate-400">
              {payload.problems.length}
            </span>
          </button>

          {sortedModules.map((mod) => {
            const counts = moduleCounts.get(mod.id) ?? { total: 0, solved: 0 };
            const active = selectedModuleId === mod.id;
            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => onSelectModuleId(mod.id)}
                className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition-colors ${
                  active
                    ? "bg-blue-50 font-semibold text-[#0b1f3b] ring-1 ring-blue-200 dark:bg-blue-950/60 dark:text-blue-200 dark:ring-blue-800/70"
                    : "font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/60"
                }`}
              >
                <span className="truncate">{mod.title}</span>
                <span className="shrink-0 tabular-nums text-[11px] font-semibold text-blue-700 dark:text-amber-400">
                  {counts.solved}/{counts.total}
                </span>
              </button>
            );
          })}
        </Card>
      </aside>

      {/* Main Filter Bar + Guide + Problem Table */}
      <div className="space-y-4 lg:col-span-9">
        {activeModule && (
          <TopicGuideCard
            moduleItem={activeModule}
            lesson={activeLesson}
            defaultExpanded={false}
          />
        )}

        {/* Filter Controls */}
        <Card className="p-4 space-y-3">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                aria-label="Search problems"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by problem name, #number, subtopic, or concept..."
                className="w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
            </div>

            <button
              type="button"
              onClick={() => setFavoritesOnly((f) => !f)}
              aria-pressed={favoritesOnly}
              className={`inline-flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                favoritesOnly
                  ? "border-amber-400 bg-amber-50 text-amber-900 dark:border-amber-700 dark:bg-amber-950/50 dark:text-amber-300"
                  : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              }`}
            >
              <Star
                className={`h-3.5 w-3.5 ${
                  favoritesOnly
                    ? "fill-amber-400 text-amber-500"
                    : "text-slate-400"
                }`}
              />
              Favourites
            </button>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center justify-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            {/* Mobile Topic Selector (always synchronized with desktop rail) */}
            <div className="lg:hidden">
              <label className="mb-1 block text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Topic
              </label>
              <select
                aria-label="Filter by topic"
                value={selectedModuleId}
                onChange={(e) => onSelectModuleId(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
              >
                <option value="All">All Topics ({payload.problems.length})</option>
                {sortedModules.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Difficulty
              </label>
              <select
                aria-label="Filter by difficulty"
                value={difficultyFilter}
                onChange={(e) => setDifficultyFilter(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
              >
                <option value="All">All Difficulties</option>
                {DIFFICULTIES.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Status
              </label>
              <select
                aria-label="Filter by status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
              >
                <option value="All">All Statuses</option>
                {STATUS_OPTIONS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Platform
              </label>
              <select
                aria-label="Filter by platform"
                value={platformFilter}
                onChange={(e) => setPlatformFilter(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
              >
                <option value="All">All Platforms</option>
                {PLATFORMS.map((pl) => (
                  <option key={pl} value={pl}>
                    {pl}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-end justify-between sm:col-span-2 lg:col-span-1">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Showing{" "}
                <strong className="text-slate-900 dark:text-slate-100">
                  {filteredProblems.length}
                </strong>{" "}
                of {payload.problems.length}
              </p>
            </div>
          </div>
        </Card>

        {/* Results */}
        {filteredProblems.length === 0 ? (
          <EmptyState
            icon={<Search className="h-5 w-5" />}
            title="No matching problems"
            description="Try clearing search keywords or switching filters to inspect more Java DSA problems."
            action={
              <button
                type="button"
                onClick={resetFilters}
                className="rounded-lg bg-gradient-to-r from-[#0b1f3b] to-[#1d4ed8] px-4 py-2 text-xs font-semibold text-white"
              >
                Show All {payload.problems.length} Problems
              </button>
            }
          />
        ) : (
          <Card className="overflow-hidden">
            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 bg-slate-50/80 text-slate-500 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400">
                  <tr>
                    <th className="py-3 pl-4 pr-2 font-semibold w-12">#</th>
                    <th className="py-3 px-2 font-semibold">Problem &amp; Pattern</th>
                    <th className="py-3 px-2 font-semibold">Difficulty</th>
                    <th className="py-3 px-2 font-semibold">Platform</th>
                    <th className="py-3 px-2 font-semibold">Status</th>
                    <th className="py-3 px-2 font-semibold text-center">Stats</th>
                    <th className="py-3 pl-2 pr-4 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {filteredProblems.map((p) => {
                    const prog =
                      payload.progressByProblemId[p.id] ??
                      getDefaultProblemProgress(p.id, payload.track.id);
                    const isSaving = savingId === p.id;

                    return (
                      <tr
                        key={p.id}
                        className="hover:bg-slate-50/70 dark:hover:bg-slate-800/35"
                      >
                        <td className="py-3 pl-4 pr-2 font-bold tabular-nums text-slate-500 dark:text-slate-400">
                          {p.sequenceOrder}
                        </td>
                        <td className="py-3 px-2">
                          <div className="space-y-0.5">
                            <div className="flex items-center gap-1.5">
                              <Link
                                href={`/${trackSlug}/${p.slug}`}
                                className="text-xs font-semibold text-slate-900 hover:text-blue-700 dark:text-slate-100 dark:hover:text-blue-300"
                              >
                                {p.title}
                              </Link>
                              <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                                {p.language}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400">
                              {p.topic} · {p.subtopic}
                            </p>
                          </div>
                        </td>
                        <td className="py-3 px-2">
                          <DifficultyBadge difficulty={p.difficulty} />
                        </td>
                        <td className="py-3 px-2">
                          <div className="flex items-center gap-1.5">
                            <PlatformBadge platform={p.externalPlatform} />
                            <a
                              href={p.externalUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              title={`Open ${p.title} on ${p.externalPlatform} (does not auto-mark solved)`}
                              className="inline-flex h-6 w-6 items-center justify-center rounded-md border border-slate-200 text-slate-500 hover:border-blue-300 hover:text-blue-700 dark:border-slate-700 dark:text-slate-400 dark:hover:text-blue-300"
                              aria-label={`Open ${p.title} on ${p.externalPlatform}`}
                            >
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          </div>
                        </td>
                        <td className="py-3 px-2">
                          <select
                            aria-label={`Status for ${p.title}`}
                            disabled={isSaving}
                            value={prog.status}
                            onChange={(e) =>
                              void updateProblemProgress({
                                problemId: p.id,
                                moduleId: p.moduleId,
                                status: e.target.value as ProblemStatus,
                                lastAttemptedDate:
                                  e.target.value !== "Not Started"
                                    ? todayISO || prog.lastAttemptedDate
                                    : prog.lastAttemptedDate,
                              })
                            }
                            className="rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                          >
                            {STATUS_OPTIONS.map((opt) => (
                              <option key={opt} value={opt}>
                                {opt}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="py-3 px-2 text-center tabular-nums text-[11px] text-slate-500 dark:text-slate-400">
                          {prog.attemptCount}x · {prog.timeSpentMinutes}m
                        </td>
                        <td className="py-3 pl-2 pr-4">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() =>
                                void updateProblemProgress({
                                  problemId: p.id,
                                  moduleId: p.moduleId,
                                  isFavorite: !prog.isFavorite,
                                })
                              }
                              aria-label={
                                prog.isFavorite
                                  ? `Unfavourite ${p.title}`
                                  : `Favourite ${p.title}`
                              }
                              className="rounded-md p-1.5 text-slate-400 hover:bg-amber-50 hover:text-amber-500 dark:hover:bg-amber-950/40"
                            >
                              <Star
                                className={`h-3.5 w-3.5 ${
                                  prog.isFavorite
                                    ? "fill-amber-400 text-amber-500"
                                    : ""
                                }`}
                              />
                            </button>
                            <Link
                              href={`/${trackSlug}/${p.slug}`}
                              className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:border-blue-300 hover:text-blue-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                            >
                              Guide
                              <ArrowRight className="h-3 w-3" />
                            </Link>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Card List */}
            <div className="divide-y divide-slate-100 md:hidden dark:divide-slate-800">
              {filteredProblems.map((p) => {
                const prog =
                  payload.progressByProblemId[p.id] ??
                  getDefaultProblemProgress(p.id, payload.track.id);
                return (
                  <div key={p.id} className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-xs font-bold text-slate-400">
                            #{p.sequenceOrder}
                          </span>
                          <DifficultyBadge difficulty={p.difficulty} />
                          <PlatformBadge platform={p.externalPlatform} />
                        </div>
                        <Link
                          href={`/${trackSlug}/${p.slug}`}
                          className="block text-sm font-bold text-slate-900 dark:text-slate-100"
                        >
                          {p.title}
                        </Link>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          {p.topic} · {p.subtopic}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          void updateProblemProgress({
                            problemId: p.id,
                            moduleId: p.moduleId,
                            isFavorite: !prog.isFavorite,
                          })
                        }
                        aria-label="Toggle favourite"
                        className="rounded-lg p-1.5 text-slate-400"
                      >
                        <Star
                          className={`h-4 w-4 ${
                            prog.isFavorite
                              ? "fill-amber-400 text-amber-500"
                              : ""
                          }`}
                        />
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <ProblemStatusBadge status={prog.status} />
                        <select
                          aria-label={`Mobile status for ${p.title}`}
                          value={prog.status}
                          onChange={(e) =>
                            void updateProblemProgress({
                              problemId: p.id,
                              moduleId: p.moduleId,
                              status: e.target.value as ProblemStatus,
                            })
                          }
                          className="rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] dark:border-slate-700 dark:bg-slate-900"
                        >
                          {STATUS_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="flex items-center gap-2">
                        <a
                          href={p.externalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-[11px] font-medium text-slate-600 dark:border-slate-700 dark:text-slate-300"
                        >
                          Solve
                          <ExternalLink className="h-3 w-3" />
                        </a>
                        <Link
                          href={`/${trackSlug}/${p.slug}`}
                          className="inline-flex items-center gap-1 rounded-md bg-gradient-to-r from-[#0b1f3b] to-[#1d4ed8] px-2.5 py-1 text-[11px] font-semibold text-white"
                        >
                          Details
                          <ArrowRight className="h-3 w-3" />
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
