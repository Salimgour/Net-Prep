"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  BarChart2,
  CalendarClock,
  CheckCircle2,
  Clock,
  Layers,
  PlusCircle,
  RotateCcw,
  Trash2,
} from "lucide-react";
import { PriorityBadge } from "@/components/ui/Badge";
import { Card, PageHeader, StatCard } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { SUBJECT_NAMES } from "@/data/subjects";
import { useTracker } from "@/context/TrackerContext";
import { addDaysISO, formatReadableDate, formatShortDate } from "@/lib/date";
import { getRevisionAnalytics, getRevisionBuckets } from "@/lib/metrics";
import {
  RevisionItem,
  RevisionPriority,
  SubjectName,
} from "@/types/tracker";

export function RevisionView() {
  const {
    state,
    todayISO,
    toggleRoadmapCheckbox,
    addRevisionItem,
    toggleRevisionComplete,
    updateRevisionItem,
    deleteRevisionItem,
  } = useTracker();

  const [selectedRoadmapId, setSelectedRoadmapId] = useState<string>("custom");
  const [topic, setTopic] = useState("");
  const [subject, setSubject] = useState<SubjectName | "Mixed / General">(
    "DBMS"
  );
  const [scheduledDateInput, setScheduledDateInput] = useState<string | null>(
    null
  );
  const scheduledDate =
    scheduledDateInput ?? (todayISO ? addDaysISO(todayISO, 3) : "");
  const [priority, setPriority] = useState<RevisionPriority>("High");
  const [revisionCycle, setRevisionCycle] = useState<1 | 2>(1);
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");
  const [activeTab, setActiveTab] = useState<
    "pending" | "completed" | "analytics" | "all"
  >("pending");

  const buckets = useMemo(
    () => getRevisionBuckets(state.revisions, todayISO),
    [state.revisions, todayISO]
  );

  const analytics = useMemo(
    () =>
      getRevisionAnalytics(
        state.roadmapProgress,
        state.revisions,
        state.studyLogs,
        state.mockTests,
        state.numericalProgress,
        state.customNumericalTopics,
        state.roadmapTopics
      ),
    [
      state.roadmapProgress,
      state.revisions,
      state.studyLogs,
      state.mockTests,
      state.numericalProgress,
      state.customNumericalTopics,
      state.roadmapTopics,
    ]
  );

  const handleRoadmapSelect = (id: string) => {
    setSelectedRoadmapId(id);
    if (id === "custom") return;
    const found = state.roadmapTopics.find((r) => r.id === id);
    if (found) {
      setTopic(found.topic);
      setSubject(found.primarySubject ?? "Mixed / General");
      setPriority(found.numericalImportance === "High" ? "High" : "Medium");
    }
  };

  const applyQuickOffset = (days: number) => {
    const base = todayISO || "2027-01-01";
    setScheduledDateInput(addDaysISO(base, days));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setFeedback("");

    if (!topic.trim()) {
      setError("Please enter or choose a topic to revise.");
      return;
    }
    if (!scheduledDate) {
      setError("Please select a scheduled revision date.");
      return;
    }

    addRevisionItem({
      topic: topic.trim(),
      subject,
      roadmapId: selectedRoadmapId !== "custom" ? selectedRoadmapId : undefined,
      scheduledDate,
      priority,
      revisionCycle,
      notes: notes.trim(),
    });

    setFeedback(
      `Scheduled "${topic.trim()}" (${revisionCycle === 2 ? "2nd" : "1st"} Revision) for ${formatReadableDate(scheduledDate)}.`
    );
    setSelectedRoadmapId("custom");
    setTopic("");
    setNotes("");
    setTimeout(() => setFeedback(""), 3500);
  };

  const handleReschedule = (item: RevisionItem, deltaDays: number) => {
    const base = todayISO || item.scheduledDate;
    updateRevisionItem(item.id, {
      scheduledDate: addDaysISO(base, deltaDays),
      completed: false,
      completedAt: undefined,
    });
  };

  const renderRevisionRow = (
    item: RevisionItem,
    variant: "overdue" | "today" | "upcoming" | "completed"
  ) => {
    const borderClass =
      variant === "overdue"
        ? "border-rose-200 bg-rose-50/50 dark:border-rose-900/60 dark:bg-rose-950/25"
        : variant === "today"
          ? "border-amber-200 bg-amber-50/50 dark:border-amber-900/60 dark:bg-amber-950/25"
          : variant === "completed"
            ? "border-emerald-200/80 bg-emerald-50/30 dark:border-emerald-900/50 dark:bg-emerald-950/15"
            : "border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-900/60";

    return (
      <div
        key={item.id}
        className={`flex flex-col gap-3 rounded-xl border p-4 sm:flex-row sm:items-start sm:justify-between ${borderClass}`}
      >
        <div className="flex min-w-0 flex-1 items-start gap-3">
          <input
            type="checkbox"
            checked={item.completed}
            onChange={() => toggleRevisionComplete(item.id)}
            aria-label={`Mark revision "${item.topic}" complete`}
            className="mt-1 h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
          />

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                {item.subject}
              </span>
              <span
                className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                  item.revisionCycle === 2
                    ? "bg-violet-50 text-violet-700 dark:bg-violet-950/60 dark:text-violet-300"
                    : "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300"
                }`}
              >
                {item.revisionCycle === 2 ? "2nd Revision" : "1st Revision"}
              </span>
              <PriorityBadge priority={item.priority} />
              {variant === "overdue" && (
                <span className="inline-flex items-center gap-1 rounded-md bg-rose-100 px-2 py-0.5 text-[11px] font-semibold text-rose-700 dark:bg-rose-950 dark:text-rose-300">
                  <AlertTriangle className="h-3 w-3" />
                  Overdue
                </span>
              )}
              {variant === "today" && (
                <span className="rounded-md bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                  Due Today
                </span>
              )}
            </div>

            <h3
              className={`mt-1.5 text-sm font-semibold ${
                item.completed
                  ? "line-through text-slate-500 dark:text-slate-400"
                  : "text-slate-900 dark:text-slate-100"
              }`}
            >
              {item.topic}
            </h3>

            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Scheduled: {formatReadableDate(item.scheduledDate)}
              {item.completed && item.completedAt
                ? ` · Completed: ${formatReadableDate(item.completedAt)}`
                : ""}
            </p>

            {item.notes && (
              <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300">
                {item.notes}
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 self-end sm:self-start">
          {!item.completed && (
            <>
              <button
                type="button"
                onClick={() => handleReschedule(item, 3)}
                className="rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                title="Reschedule +3 days from today"
              >
                +3d
              </button>
              <button
                type="button"
                onClick={() => toggleRevisionComplete(item.id)}
                className="rounded-md bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-emerald-700"
              >
                Mark Complete
              </button>
            </>
          )}
          {item.completed && (
            <button
              type="button"
              onClick={() =>
                addRevisionItem({
                  topic: item.topic,
                  subject: item.subject,
                  roadmapId: item.roadmapId,
                  scheduledDate: addDaysISO(todayISO || item.scheduledDate, 7),
                  priority: item.priority,
                  revisionCycle: 2,
                  notes: item.notes,
                })
              }
              className="inline-flex items-center gap-1 rounded-md border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-[11px] font-semibold text-indigo-700 hover:bg-indigo-100 dark:border-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300"
            >
              <RotateCcw className="h-3 w-3" />
              {item.revisionCycle === 2 ? "Repeat (+7d)" : "Schedule 2nd Rev (+7d)"}
            </button>
          )}
          <button
            type="button"
            onClick={() => deleteRevisionItem(item.id)}
            className="rounded-md p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/50"
            aria-label={`Delete revision ${item.topic}`}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Revision Manager"
        description="Schedule spaced revisions, catch overdue topics, and track completed error-notebook cycles."
      />

      {/* KPI Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Overdue Revisions"
          value={buckets.overdue.length}
          subtitle="Requires immediate review"
          icon={<AlertTriangle className="h-5 w-5" />}
          accent="rose"
        />
        <StatCard
          title="Due Today"
          value={buckets.dueToday.length}
          subtitle="Scheduled for today"
          icon={<Clock className="h-5 w-5" />}
          accent="amber"
        />
        <StatCard
          title="Upcoming Pending"
          value={buckets.upcoming.length}
          subtitle="Future scheduled revisions"
          icon={<CalendarClock className="h-5 w-5" />}
          accent="indigo"
        />
        <StatCard
          title="Completed Revisions"
          value={buckets.completed.length}
          subtitle="Finished revision cycles"
          icon={<CheckCircle2 className="h-5 w-5" />}
          accent="emerald"
        />
      </div>

      {/* Revision Analytics Overview Strip */}
      <Card className="p-4 sm:p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Layers className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Revision Analytics — 1st & 2nd Pass Coverage
            </h2>
          </div>
          <span className="text-[11px] text-slate-500 dark:text-slate-400">
            Completed topics are never auto-marked Strong without revision & practice
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <ProgressBar
              value={analytics.firstRevDone}
              max={analytics.totalRoadmap}
              showLabel
              label={`1st Revision (${analytics.firstRevDone}/${analytics.totalRoadmap})`}
              colorClass="bg-indigo-600 dark:bg-indigo-500"
            />
          </div>
          <div>
            <ProgressBar
              value={analytics.secondRevDone}
              max={analytics.totalRoadmap}
              showLabel
              label={`2nd Revision (${analytics.secondRevDone}/${analytics.totalRoadmap})`}
              colorClass="bg-violet-600 dark:bg-violet-500"
            />
          </div>
          <div className="rounded-lg border border-slate-200/80 bg-slate-50/70 px-3 py-2 text-xs dark:border-slate-800 dark:bg-slate-800/40">
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Completed Needing Revision
            </p>
            <p className="mt-0.5 text-base font-bold text-amber-600 dark:text-amber-400">
              {analytics.completedNeedingRevision.length} topics
            </p>
          </div>
          <div className="rounded-lg border border-slate-200/80 bg-slate-50/70 px-3 py-2 text-xs dark:border-slate-800 dark:bg-slate-800/40">
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Weak Signals (Mock / PYQ / Num)
            </p>
            <p className="mt-0.5 text-base font-bold text-rose-600 dark:text-rose-400">
              {analytics.weakSignals.length} flagged
            </p>
          </div>
        </div>
      </Card>

      {/* Add Revision Form */}
      <Card className="p-5">
        <h2 className="mb-4 text-base font-semibold text-slate-900 dark:text-slate-100">
          Schedule a Topic Revision
        </h2>

        {error && (
          <div className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-300">
            {error}
          </div>
        )}
        {feedback && (
          <div className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
            {feedback}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                Pick from Roadmap (optional)
              </label>
              <select
                value={selectedRoadmapId}
                onChange={(e) => handleRoadmapSelect(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              >
                <option value="custom">— Custom Topic —</option>
                {state.roadmapTopics.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.date.slice(5)} · {r.subjectLabel}: {r.topic}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                Topic Name
              </label>
              <input
                type="text"
                required
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g., BCNF & Lossless Join Decomposition"
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                Subject
              </label>
              <select
                value={subject}
                onChange={(e) =>
                  setSubject(e.target.value as SubjectName | "Mixed / General")
                }
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              >
                <option value="Mixed / General">Mixed / General</option>
                {SUBJECT_NAMES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                Revision Date
              </label>
              <input
                type="date"
                required
                value={scheduledDate}
                onChange={(e) => setScheduledDateInput(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
              <div className="mt-1.5 flex flex-wrap gap-1">
                {[1, 3, 7, 15, 30].map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => applyQuickOffset(d)}
                    className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[10px] font-medium text-slate-600 hover:border-indigo-300 hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                  >
                    +{d}d
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                Priority & Revision Pass
              </label>
              <div className="grid grid-cols-2 gap-2">
                <select
                  aria-label="Revision priority"
                  value={priority}
                  onChange={(e) =>
                    setPriority(e.target.value as RevisionPriority)
                  }
                  className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                >
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </select>
                <select
                  aria-label="Revision cycle"
                  value={revisionCycle}
                  onChange={(e) =>
                    setRevisionCycle(e.target.value === "2" ? 2 : 1)
                  }
                  className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                >
                  <option value={1}>1st Revision</option>
                  <option value={2}>2nd Revision</option>
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                Notes / Error Notebook Focus
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Key formulas or PYQ mistakes to review..."
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
            </div>
          </div>

          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
          >
            <PlusCircle className="h-4 w-4" />
            Schedule Revision
          </button>
        </form>
      </Card>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-1.5">
        {(
          [
            {
              key: "pending",
              label: `Pending & Overdue (${buckets.pending.length})`,
            },
            {
              key: "analytics",
              label: `Revision Analytics (${analytics.completedNeedingRevision.length + analytics.weakSignals.length})`,
            },
            {
              key: "completed",
              label: `Completed (${buckets.completed.length})`,
            },
            { key: "all", label: `All (${state.revisions.length})` },
          ] as const
        ).map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActiveTab(tab.key)}
            className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
              activeTab === tab.key
                ? "bg-indigo-600 text-white"
                : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Revision Lists & Analytics */}
      {activeTab === "analytics" ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Completed Topics Needing Revision */}
          <Card className="p-4 sm:p-5">
            <div className="mb-3 flex items-center justify-between gap-2">
              <div>
                <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
                  <BarChart2 className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                  Completed Topics Needing Revision (
                  {analytics.completedNeedingRevision.length})
                </h2>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Topics studied/completed that still need a 1st or 2nd revision pass.
                </p>
              </div>
            </div>

            {analytics.completedNeedingRevision.length === 0 ? (
              <EmptyState
                icon={<CheckCircle2 className="h-5 w-5" />}
                title="No pending 1st/2nd revision passes"
                description="Completed roadmap topics that still need 1st or 2nd revision will appear here."
              />
            ) : (
              <div className="max-h-96 space-y-2.5 overflow-y-auto pr-1">
                {analytics.completedNeedingRevision.map((entry) => (
                  <div
                    key={entry.topic.id}
                    className="flex flex-col gap-2 rounded-lg border border-slate-200/80 bg-slate-50/70 p-3 text-xs sm:flex-row sm:items-center sm:justify-between dark:border-slate-800 dark:bg-slate-800/40"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-medium text-indigo-600 dark:text-indigo-400">
                          {formatShortDate(entry.topic.date)} ·{" "}
                          {entry.topic.subjectLabel}
                        </span>
                        <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                          Needs {entry.missingCycle === 1 ? "1st" : "2nd"} Rev
                        </span>
                      </div>
                      <p className="mt-1 font-semibold text-slate-900 dark:text-slate-100">
                        {entry.topic.topic}
                      </p>
                    </div>

                    <div className="flex shrink-0 flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          toggleRoadmapCheckbox(
                            entry.topic.id,
                            entry.missingCycle === 1
                              ? "revisionDone"
                              : "secondRevisionDone"
                          )
                        }
                        className="rounded-md bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-emerald-700"
                      >
                        Mark {entry.missingCycle === 1 ? "1st" : "2nd"} Rev
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          addRevisionItem({
                            topic: entry.topic.topic,
                            subject:
                              entry.topic.primarySubject ?? "Mixed / General",
                            roadmapId: entry.topic.id,
                            scheduledDate: addDaysISO(
                              todayISO || "2027-01-01",
                              2
                            ),
                            priority:
                              entry.topic.numericalImportance === "High"
                                ? "High"
                                : "Medium",
                            revisionCycle: entry.missingCycle,
                            notes: `Scheduled from Revision Analytics (${
                              entry.missingCycle === 1 ? "1st" : "2nd"
                            } revision pass)`,
                          })
                        }
                        className="rounded-md border border-indigo-200 bg-indigo-50 px-2 py-1 text-[11px] font-semibold text-indigo-700 hover:bg-indigo-100 dark:border-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300"
                      >
                        Schedule
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Weak Topics from PYQ Accuracy & Mock Test Performance */}
          <Card className="p-4 sm:p-5">
            <div className="mb-3 flex items-center justify-between gap-2">
              <div>
                <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
                  <AlertTriangle className="h-4 w-4 text-rose-600 dark:text-rose-400" />
                  Weak Topics (PYQ Accuracy, Mocks & Numerical Gaps)
                </h2>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Derived from mock test scores/weak subjects, &lt;65% PYQ logs, and unmastered numericals.
                </p>
              </div>
            </div>

            {analytics.weakSignals.length === 0 ? (
              <EmptyState
                icon={<CheckCircle2 className="h-5 w-5" />}
                title="No weak-performance signals yet"
                description="Log PYQ sessions, mock tests, or complete numerical topics to monitor weak areas here."
                action={
                  <Link
                    href="/numericals"
                    className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
                  >
                    Open Numerical Tracker
                  </Link>
                }
              />
            ) : (
              <div className="max-h-96 space-y-2.5 overflow-y-auto pr-1">
                {analytics.weakSignals.map((sig, i) => (
                  <div
                    key={`${sig.label}-${i}`}
                    className="flex flex-col gap-2 rounded-lg border border-rose-200/70 bg-rose-50/40 p-3 text-xs sm:flex-row sm:items-center sm:justify-between dark:border-rose-900/50 dark:bg-rose-950/20"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="rounded bg-rose-100 px-1.5 py-0.5 text-[10px] font-semibold text-rose-700 dark:bg-rose-950 dark:text-rose-300">
                          {sig.source}
                        </span>
                        <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                          {sig.subject}
                        </span>
                      </div>
                      <p className="mt-1 font-semibold text-slate-900 dark:text-slate-100">
                        {sig.label}
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-600 dark:text-slate-300">
                        {sig.detail}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        addRevisionItem({
                          topic: sig.label,
                          subject: sig.subject,
                          scheduledDate: addDaysISO(
                            todayISO || "2027-01-01",
                            1
                          ),
                          priority: "High",
                          revisionCycle: 2,
                          notes: `${sig.source}: ${sig.detail}`,
                        })
                      }
                      className="shrink-0 rounded-md border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-[11px] font-semibold text-indigo-700 hover:bg-indigo-100 dark:border-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300"
                    >
                      Schedule Rev
                    </button>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      ) : state.revisions.length === 0 ? (
        <EmptyState
          icon={<RotateCcw className="h-5 w-5" />}
          title="No revisions scheduled yet"
          description="Use the form above or click 'Schedule Revision' on any Daily Roadmap topic to start spaced repetition."
        />
      ) : (
        <div className="space-y-6">
          {(activeTab === "pending" || activeTab === "all") && (
            <>
              {buckets.overdue.length > 0 && (
                <div className="space-y-3">
                  <h2 className="flex items-center gap-2 text-sm font-semibold text-rose-700 dark:text-rose-400">
                    <AlertTriangle className="h-4 w-4" />
                    Overdue Revisions ({buckets.overdue.length})
                  </h2>
                  <div className="space-y-2.5">
                    {buckets.overdue.map((item) =>
                      renderRevisionRow(item, "overdue")
                    )}
                  </div>
                </div>
              )}

              {buckets.dueToday.length > 0 && (
                <div className="space-y-3">
                  <h2 className="flex items-center gap-2 text-sm font-semibold text-amber-700 dark:text-amber-400">
                    <Clock className="h-4 w-4" />
                    Due Today ({buckets.dueToday.length})
                  </h2>
                  <div className="space-y-2.5">
                    {buckets.dueToday.map((item) =>
                      renderRevisionRow(item, "today")
                    )}
                  </div>
                </div>
              )}

              <div className="space-y-3">
                <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Upcoming Pending Revisions ({buckets.upcoming.length})
                </h2>
                {buckets.upcoming.length === 0 &&
                buckets.overdue.length === 0 &&
                buckets.dueToday.length === 0 ? (
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    All scheduled revisions are completed!
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {buckets.upcoming.map((item) =>
                      renderRevisionRow(item, "upcoming")
                    )}
                  </div>
                )}
              </div>
            </>
          )}

          {(activeTab === "completed" || activeTab === "all") && (
            <div className="space-y-3">
              <h2 className="text-sm font-semibold text-emerald-700 dark:text-emerald-400">
                Completed Revisions ({buckets.completed.length})
              </h2>
              {buckets.completed.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  No completed revisions yet.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {buckets.completed.map((item) =>
                    renderRevisionRow(item, "completed")
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
