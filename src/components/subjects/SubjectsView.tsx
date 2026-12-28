"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
} from "lucide-react";
import { ImportanceBadge, SubjectBadge } from "@/components/ui/Badge";
import { Card, PageHeader } from "@/components/ui/Card";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { useTracker } from "@/context/TrackerContext";
import { formatShortDate } from "@/lib/date";
import {
  getAllSubjectsProgress,
  getOverallRoadmapStats,
  getRoadmapItemStatus,
} from "@/lib/metrics";

export function SubjectsView() {
  const { state, markRoadmapDayComplete } = useTracker();
  const [expandedSubjects, setExpandedSubjects] = useState<
    Record<string, boolean>
  >({});
  const [filterMode, setFilterMode] = useState<
    "all" | "in-progress" | "completed"
  >("all");

  const subjects = useMemo(
    () =>
      getAllSubjectsProgress(
        state.roadmapProgress,
        state.numericalProgress,
        state.customNumericalTopics,
        state.roadmapTopics
      ),
    [
      state.roadmapProgress,
      state.numericalProgress,
      state.customNumericalTopics,
      state.roadmapTopics,
    ]
  );

  const overall = useMemo(
    () => getOverallRoadmapStats(state.roadmapProgress, state.roadmapTopics),
    [state.roadmapProgress, state.roadmapTopics]
  );

  const visibleSubjects = useMemo(() => {
    return subjects.filter((s) => {
      if (filterMode === "completed") return s.percent === 100;
      if (filterMode === "in-progress")
        return s.completedCount > 0 && s.percent < 100;
      return true;
    });
  }, [subjects, filterMode]);

  const toggleExpand = (id: string) => {
    setExpandedSubjects((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const expandAll = (open: boolean) => {
    const next: Record<string, boolean> = {};
    for (const s of subjects) next[s.meta.id] = open;
    setExpandedSubjects(next);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Subject Progress"
        description="Track completed and remaining topics across all 12 UGC NET Computer Science subjects."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => expandAll(true)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              Expand All
            </button>
            <button
              type="button"
              onClick={() => expandAll(false)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              Collapse All
            </button>
          </div>
        }
      />

      {/* Summary Bar */}
      <Card className="p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
              12 Core Subjects · {overall.completed}/{overall.total} total roadmap
              milestones completed ({overall.percent}%)
            </p>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Click any topic checkbox inside a card to mark it complete or view
              full objectives in Daily Roadmap.
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { key: "all", label: "All (12)" },
                { key: "in-progress", label: "Started" },
                { key: "completed", label: "100% Done" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setFilterMode(tab.key)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  filterMode === tab.key
                    ? "bg-indigo-600 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </Card>

      {/* Subject Cards Grid */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {visibleSubjects.map((sub) => {
          const isExpanded = expandedSubjects[sub.meta.id] ?? true;

          return (
            <Card key={sub.meta.id} className="flex flex-col p-4 sm:p-5">
              {/* Header */}
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <SubjectBadge subject={sub.meta.name} />
                    <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      {sub.meta.monthWindow}
                    </span>
                  </div>
                  <h2 className="mt-2 text-base font-bold text-slate-900 dark:text-slate-100">
                    {sub.meta.name}
                  </h2>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    {sub.meta.description}
                  </p>
                </div>

                <div className="text-right shrink-0">
                  <p className="text-xl font-bold tabular-nums text-indigo-600 dark:text-indigo-400">
                    {sub.percent}%
                  </p>
                  <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    {sub.completedCount}/{sub.totalTopics} topics
                  </p>
                </div>
              </div>

              <div className="mt-3">
                <ProgressBar value={sub.percent} heightClass="h-2" />
              </div>

              {/* Meta Pill Strip */}
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md bg-emerald-50 px-2 py-0.5 font-medium text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
                    {sub.completedCount} completed
                  </span>
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                    {sub.remainingTopics.length} remaining
                  </span>
                  {sub.numericalTotal > 0 && (
                    <span className="rounded-md bg-blue-50 px-2 py-0.5 font-medium text-blue-700 dark:bg-blue-950/50 dark:text-blue-300">
                      Numericals: {sub.numericalStrong}/{sub.numericalTotal}{" "}
                      strong
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <Link
                    href={`/roadmap?subject=${encodeURIComponent(sub.meta.name)}`}
                    className="inline-flex items-center gap-1 font-medium text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
                  >
                    <span>Roadmap</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => toggleExpand(sub.meta.id)}
                    className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    <span>{isExpanded ? "Hide" : "Topics"}</span>
                    {isExpanded ? (
                      <ChevronUp className="h-3.5 w-3.5" />
                    ) : (
                      <ChevronDown className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>
              </div>

              {/* Completed & Remaining Topics Lists */}
              {isExpanded && (
                <div className="mt-4 grid grid-cols-1 gap-3 border-t border-slate-200/80 pt-3 sm:grid-cols-2 dark:border-slate-800">
                  {/* Remaining Topics */}
                  <div>
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Remaining ({sub.remainingTopics.length})
                    </p>
                    {sub.remainingTopics.length === 0 ? (
                      <p className="rounded-lg border border-dashed border-emerald-200 bg-emerald-50/40 p-2.5 text-xs text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-300">
                        All topics in {sub.meta.shortName} completed!
                      </p>
                    ) : (
                      <ul className="max-h-56 space-y-1.5 overflow-y-auto pr-1">
                        {sub.remainingTopics.map((topic) => {
                          const status = getRoadmapItemStatus(
                            topic.id,
                            state.roadmapProgress
                          );
                          return (
                            <li
                              key={topic.id}
                              className="flex items-start justify-between gap-2 rounded-lg border border-slate-200/70 bg-slate-50/60 p-2 text-xs dark:border-slate-800 dark:bg-slate-800/40"
                            >
                              <button
                                type="button"
                                onClick={() =>
                                  markRoadmapDayComplete(topic.id, true)
                                }
                                className="flex min-w-0 flex-1 items-start gap-2 text-left group"
                                title="Mark topic complete"
                              >
                                <Circle
                                  className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                                    status === "In Progress"
                                      ? "text-indigo-500"
                                      : "text-slate-400 group-hover:text-indigo-600"
                                  }`}
                                />
                                <div className="min-w-0">
                                  <p className="font-medium text-slate-800 dark:text-slate-200">
                                    {topic.topic}
                                  </p>
                                  <div className="mt-1 flex flex-wrap items-center gap-1.5">
                                    <span className="text-[10px] text-slate-500 dark:text-slate-400">
                                      {formatShortDate(topic.date)}
                                    </span>
                                    {status === "In Progress" && (
                                      <span className="text-[10px] font-semibold text-indigo-600 dark:text-indigo-400">
                                        In Progress
                                      </span>
                                    )}
                                    {topic.numericalImportance === "High" && (
                                      <ImportanceBadge level="High" />
                                    )}
                                  </div>
                                </div>
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>

                  {/* Completed Topics */}
                  <div>
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                      Completed ({sub.completedTopics.length})
                    </p>
                    {sub.completedTopics.length === 0 ? (
                      <p className="rounded-lg border border-dashed border-slate-200 bg-slate-50/40 p-2.5 text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-800/30 dark:text-slate-400">
                        No topics completed yet.
                      </p>
                    ) : (
                      <ul className="max-h-56 space-y-1.5 overflow-y-auto pr-1">
                        {sub.completedTopics.map((topic) => (
                          <li
                            key={topic.id}
                            className="flex items-start justify-between gap-2 rounded-lg border border-emerald-200/70 bg-emerald-50/50 p-2 text-xs dark:border-emerald-900/60 dark:bg-emerald-950/25"
                          >
                            <button
                              type="button"
                              onClick={() =>
                                markRoadmapDayComplete(topic.id, false)
                              }
                              className="flex min-w-0 flex-1 items-start gap-2 text-left"
                              title="Mark incomplete"
                            >
                              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                              <div className="min-w-0">
                                <p className="font-medium text-slate-800 dark:text-slate-200">
                                  {topic.topic}
                                </p>
                                <span className="text-[10px] text-slate-500 dark:text-slate-400">
                                  {formatShortDate(topic.date)}
                                </span>
                              </div>
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
}
