"use client";

import React, { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Calendar,
  CalendarPlus,
  Copy,
  List,
  Loader2,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { RoadmapCalendar } from "@/components/roadmap/RoadmapCalendar";
import { RoadmapDayCard } from "@/components/roadmap/RoadmapDayCard";
import { Card, PageHeader } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Modal } from "@/components/ui/Modal";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { SUBJECT_NAMES } from "@/data/subjects";
import { type AddOrUpdateTopicPayload, useTracker } from "@/context/TrackerContext";
import { diffDaysISO, formatReadableDate } from "@/lib/date";
import {
  getOverallRoadmapStats,
  getRoadmapItemStatus,
  getRoadmapMonthBuckets,
} from "@/lib/metrics";
import {
  NumericalImportance,
  RevisionPriority,
  RoadmapMonthKey,
  RoadmapStatus,
  RoadmapTopic,
  SubjectName,
} from "@/types/tracker";

export function RoadmapView() {
  const searchParams = useSearchParams();
  const paramMonth = searchParams.get("month");
  const paramSubject = searchParams.get("subject");

  const initialMonth: RoadmapMonthKey | "all" =
    paramMonth && /^\d{4}-\d{2}$/.test(paramMonth) ? paramMonth : "all";

  const initialSubject: SubjectName | "all" =
    paramSubject && SUBJECT_NAMES.includes(paramSubject as SubjectName)
      ? (paramSubject as SubjectName)
      : "all";

  return (
    <RoadmapViewInner
      key={`${initialMonth}:${initialSubject}`}
      initialMonth={initialMonth}
      initialSubject={initialSubject}
    />
  );
}

function RoadmapViewInner({
  initialMonth,
  initialSubject,
}: {
  initialMonth: RoadmapMonthKey | "all";
  initialSubject: SubjectName | "all";
}) {
  const {
    state,
    todayISO,
    addRevisionItem,
    copyDefaultRoadmap,
    createCustomRoadmap,
    switchRoadmap,
    deleteRoadmap,
    addRoadmapTopic,
    updateRoadmapTopic,
    deleteRoadmapTopic,
  } = useTracker();

  const [viewMode, setViewMode] = useState<"list" | "calendar">("list");
  const [monthFilter, setMonthFilter] = useState<RoadmapMonthKey | "all">(
    initialMonth
  );
  const [subjectFilter, setSubjectFilter] = useState<SubjectName | "all">(
    initialSubject
  );
  const [statusFilter, setStatusFilter] = useState<RoadmapStatus | "all">("all");
  const [importanceFilter, setImportanceFilter] = useState<
    NumericalImportance | "all"
  >("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [feedback, setFeedback] = useState("");
  const [actionLoading, setActionLoading] = useState(false);

  // Revision modal state
  const [revModalTopic, setRevModalTopic] = useState<RoadmapTopic | null>(null);
  const [revDate, setRevDate] = useState("");
  const [revPriority, setRevPriority] = useState<RevisionPriority>("High");
  const [revNotes, setRevNotes] = useState("");

  // Add/Edit Topic modal state
  const [topicModalOpen, setTopicModalOpen] = useState(false);
  const [editingTopicKey, setEditingTopicKey] = useState<string | null>(null);
  const [tDate, setTDate] = useState("2027-01-01");
  const [tTopic, setTTopic] = useState("");
  const [tSubject, setTSubject] = useState<SubjectName | "mixed">("DBMS");
  const [tSubjectLabel, setTSubjectLabel] = useState("");
  const [tImportance, setTImportance] =
    useState<NumericalImportance>("Medium");
  const [tPyqTarget, setTPyqTarget] = useState("");
  const [tIsMock, setTIsMock] = useState(false);
  const [tObjectives, setTObjectives] = useState("");
  const [topicError, setTopicError] = useState("");

  // Delete Topic confirm state
  const [topicToDelete, setTopicToDelete] = useState<RoadmapTopic | null>(null);

  // New Custom Roadmap modal state
  const [customPlanOpen, setCustomPlanOpen] = useState(false);
  const [customPlanTitle, setCustomPlanTitle] = useState("");
  const [customPlanStart, setCustomPlanStart] = useState("2027-01-01");
  const [customPlanEnd, setCustomPlanEnd] = useState("2027-06-30");

  const activeRoadmap =
    state.roadmaps.find((r) => r.id === state.activeRoadmapId) ??
    state.roadmaps[0] ??
    null;

  const monthBuckets = useMemo(
    () => getRoadmapMonthBuckets(state.roadmapTopics),
    [state.roadmapTopics]
  );

  const stats = useMemo(
    () => getOverallRoadmapStats(state.roadmapProgress, state.roadmapTopics),
    [state.roadmapProgress, state.roadmapTopics]
  );

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return state.roadmapTopics.filter((item) => {
      if (monthFilter !== "all" && item.month !== monthFilter) return false;
      if (
        subjectFilter !== "all" &&
        !item.subjectsCovered.includes(subjectFilter)
      ) {
        return false;
      }
      if (
        importanceFilter !== "all" &&
        item.numericalImportance !== importanceFilter
      ) {
        return false;
      }
      const status = getRoadmapItemStatus(item.id, state.roadmapProgress);
      if (statusFilter !== "all" && status !== statusFilter) return false;
      if (q) {
        const hay =
          `${item.topic} ${item.subjectLabel} ${item.date} ${item.learningObjectives.join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [
    state.roadmapTopics,
    monthFilter,
    subjectFilter,
    statusFilter,
    importanceFilter,
    searchQuery,
    state.roadmapProgress,
  ]);

  const activeCalendarMonth: RoadmapMonthKey =
    monthFilter !== "all"
      ? monthFilter
      : monthBuckets[0]?.key ?? "2027-01";

  const showNotice = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(""), 3500);
  };

  const openScheduleModal = (topic: RoadmapTopic, defaultDate: string) => {
    setRevModalTopic(topic);
    setRevDate(defaultDate);
    setRevPriority(topic.numericalImportance === "High" ? "High" : "Medium");
    setRevNotes("");
  };

  const handleSaveRevision = (e: React.FormEvent) => {
    e.preventDefault();
    if (!revModalTopic || !revDate) return;
    addRevisionItem({
      topic: revModalTopic.topic,
      subject: revModalTopic.primarySubject ?? "Mixed / General",
      roadmapId: revModalTopic.id,
      scheduledDate: revDate,
      priority: revPriority,
      notes: revNotes.trim(),
    });
    showNotice(`Scheduled "${revModalTopic.topic}" for ${revDate}`);
    setRevModalTopic(null);
  };

  const openAddTopicModal = () => {
    setEditingTopicKey(null);
    setTDate(todayISO || "2027-01-01");
    setTTopic("");
    setTSubject(
      subjectFilter !== "all" ? subjectFilter : "DBMS"
    );
    setTSubjectLabel("");
    setTImportance("Medium");
    setTPyqTarget("");
    setTIsMock(false);
    setTObjectives("");
    setTopicError("");
    setTopicModalOpen(true);
  };

  const openEditTopicModal = (item: RoadmapTopic) => {
    setEditingTopicKey(item.id);
    setTDate(item.date);
    setTTopic(item.topic);
    setTSubject(item.primarySubject ?? "mixed");
    setTSubjectLabel(item.primarySubject ? "" : item.subjectLabel);
    setTImportance(item.numericalImportance);
    setTPyqTarget(item.pyqTarget ? String(item.pyqTarget) : "");
    setTIsMock(Boolean(item.isMockOrRevisionDay));
    setTObjectives(item.learningObjectives.join("\n"));
    setTopicError("");
    setTopicModalOpen(true);
  };

  const handleSaveTopic = async (e: React.FormEvent) => {
    e.preventDefault();
    setTopicError("");
    if (!tDate || !tTopic.trim()) {
      setTopicError("Please provide both a scheduled date and a topic title.");
      return;
    }

    const primarySubject: SubjectName | null =
      tSubject === "mixed" ? null : tSubject;
    const subjectLabel =
      tSubject === "mixed"
        ? tSubjectLabel.trim() || "Mixed / Revision"
        : tSubject;
    const objectives = tObjectives
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);
    const parsedPyq = tPyqTarget.trim() ? Number(tPyqTarget) : undefined;

    const payload: AddOrUpdateTopicPayload = {
      date: tDate,
      topic: tTopic.trim(),
      primarySubject,
      subjectLabel,
      subjectsCovered: primarySubject ? [primarySubject] : [],
      learningObjectives: objectives,
      numericalImportance: tImportance,
      pyqTarget:
        parsedPyq && Number.isFinite(parsedPyq) && parsedPyq > 0
          ? Math.round(parsedPyq)
          : undefined,
      isMockOrRevisionDay: tIsMock,
    };

    setActionLoading(true);
    try {
      if (editingTopicKey) {
        await updateRoadmapTopic(editingTopicKey, payload);
        showNotice(`Updated topic "${payload.topic}".`);
      } else {
        await addRoadmapTopic(payload);
        showNotice(`Added topic "${payload.topic}" on ${payload.date}.`);
      }
      setTopicModalOpen(false);
    } catch (err) {
      setTopicError(
        err instanceof Error ? err.message : "Failed to save topic."
      );
    } finally {
      setActionLoading(false);
    }
  };

  const handleConfirmDeleteTopic = async () => {
    if (!topicToDelete) return;
    setActionLoading(true);
    try {
      await deleteRoadmapTopic(topicToDelete.id);
      showNotice(`Removed "${topicToDelete.topic}" from your roadmap.`);
      setTopicToDelete(null);
    } finally {
      setActionLoading(false);
    }
  };

  const handleCopyDefault = async () => {
    setActionLoading(true);
    try {
      await copyDefaultRoadmap();
      showNotice("Copied a fresh personal Jan–Jun 2027 NET CS roadmap.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleCreateCustomPlan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customPlanTitle.trim()) return;
    setActionLoading(true);
    try {
      await createCustomRoadmap({
        title: customPlanTitle.trim(),
        startDate: customPlanStart,
        endDate: customPlanEnd,
      });
      setCustomPlanTitle("");
      setCustomPlanOpen(false);
      showNotice("Created your new custom study roadmap.");
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Personal Study Roadmap"
        description={
          activeRoadmap
            ? `${activeRoadmap.title} · Customize dates, topics, PYQ targets, and study notes privately.`
            : "Choose the default Jan–Jun 2027 NET CS roadmap or build your own custom preparation schedule."
        }
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {activeRoadmap && (
              <button
                type="button"
                onClick={openAddTopicModal}
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Topic
              </button>
            )}
            <div className="inline-flex rounded-lg border border-slate-200 bg-white p-1 dark:border-slate-700 dark:bg-slate-800">
              <button
                type="button"
                onClick={() => setViewMode("list")}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  viewMode === "list"
                    ? "bg-indigo-600 text-white"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-300"
                }`}
              >
                <List className="h-3.5 w-3.5" />
                List View
              </button>
              <button
                type="button"
                onClick={() => setViewMode("calendar")}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  viewMode === "calendar"
                    ? "bg-indigo-600 text-white"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-300"
                }`}
              >
                <Calendar className="h-3.5 w-3.5" />
                Calendar View
              </button>
            </div>
          </div>
        }
      />

      {feedback && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
          {feedback}
        </div>
      )}

      {/* Personal Roadmap Switcher & Actions */}
      <Card className="p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <label
              htmlFor="roadmap-select"
              className="text-xs font-semibold text-slate-600 dark:text-slate-300"
            >
              Active Plan:
            </label>
            {state.roadmaps.length > 0 ? (
              <select
                id="roadmap-select"
                value={activeRoadmap?.id ?? ""}
                onChange={(e) => void switchRoadmap(e.target.value)}
                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              >
                {state.roadmaps.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.title} ({r.startDate} to {r.endDate})
                  </option>
                ))}
              </select>
            ) : (
              <span className="text-xs text-slate-500">
                No personal roadmap yet
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={actionLoading}
              onClick={() => void handleCopyDefault()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <Copy className="h-3.5 w-3.5" />
              Copy Default Template
            </button>
            <button
              type="button"
              disabled={actionLoading}
              onClick={() => setCustomPlanOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <CalendarPlus className="h-3.5 w-3.5" />
              New Custom Plan
            </button>
            {activeRoadmap && state.roadmaps.length > 1 && (
              <button
                type="button"
                disabled={actionLoading}
                onClick={() => void deleteRoadmap(activeRoadmap.id)}
                className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-2.5 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50 dark:border-rose-900 dark:text-rose-400"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete Plan
              </button>
            )}
          </div>
        </div>
      </Card>

      {/* Progress Strip */}
      <Card className="p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-4 text-xs">
            <span className="font-semibold text-slate-900 dark:text-slate-100">
              Completed: {stats.completed} / {stats.total} ({stats.percent}%)
            </span>
            <span className="text-indigo-600 dark:text-indigo-400">
              In Progress: {stats.inProgress}
            </span>
            <span className="text-slate-500 dark:text-slate-400">
              Not Started: {stats.notStarted}
            </span>
          </div>
          <div className="w-full sm:w-64">
            <ProgressBar value={stats.percent} heightClass="h-2" />
          </div>
        </div>
        {state.settings.examTargetDate && todayISO && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/70 pt-2.5 text-xs dark:border-slate-800">
            <span className="text-slate-600 dark:text-slate-300">
              Configured Exam Date:{" "}
              <strong className="text-slate-900 dark:text-slate-100">
                {formatReadableDate(state.settings.examTargetDate, true)}
              </strong>
            </span>
            <span className="font-semibold text-indigo-600 dark:text-indigo-400">
              {(() => {
                const rem = diffDaysISO(todayISO, state.settings.examTargetDate);
                return rem >= 0
                  ? `${rem} days remaining until exam`
                  : "Exam date passed";
              })()}
            </span>
          </div>
        )}
      </Card>

      {state.roadmapTopics.length === 0 ? (
        <EmptyState
          icon={<CalendarPlus className="h-5 w-5" />}
          title="No topics in this roadmap yet"
          description="Add your first custom study topic or copy the shared Jan–Jun 2027 NET CS default template."
          action={
            <div className="flex flex-wrap gap-2">
              {activeRoadmap && (
                <button
                  type="button"
                  onClick={openAddTopicModal}
                  className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
                >
                  + Add Topic
                </button>
              )}
              <button
                type="button"
                onClick={() => void handleCopyDefault()}
                className="rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold"
              >
                Copy Default Roadmap
              </button>
            </div>
          }
        />
      ) : viewMode === "calendar" ? (
        <RoadmapCalendar
          activeMonth={activeCalendarMonth}
          onChangeMonth={(m) => setMonthFilter(m)}
          onScheduleRevision={openScheduleModal}
          onEditTopic={openEditTopicModal}
          onDeleteTopic={(item) => setTopicToDelete(item)}
        />
      ) : (
        <>
          {/* Filter Controls */}
          <Card className="p-4">
            <div className="mb-3 flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setMonthFilter("all")}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  monthFilter === "all"
                    ? "bg-indigo-600 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
                }`}
              >
                All ({state.roadmapTopics.length} Days)
              </button>
              {monthBuckets.map((m) => (
                <button
                  key={m.key}
                  type="button"
                  onClick={() => setMonthFilter(m.key)}
                  title={`${m.label} — ${m.subtitle}`}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                    monthFilter === m.key
                      ? "bg-indigo-600 text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
                  }`}
                >
                  {m.label.replace(" 2027", "")}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search topic, objective, date..."
                  className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-xs text-slate-800 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                />
              </div>

              <select
                aria-label="Filter by subject"
                value={subjectFilter}
                onChange={(e) =>
                  setSubjectFilter(e.target.value as SubjectName | "all")
                }
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              >
                <option value="all">All Subjects</option>
                {SUBJECT_NAMES.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter by completion status"
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(e.target.value as RoadmapStatus | "all")
                }
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              >
                <option value="all">All Statuses</option>
                <option value="Not Started">Not Started</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>

              <select
                aria-label="Filter by numerical importance"
                value={importanceFilter}
                onChange={(e) =>
                  setImportanceFilter(
                    e.target.value as NumericalImportance | "all"
                  )
                }
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              >
                <option value="all">All Numerical Importance</option>
                <option value="High">High Numerical</option>
                <option value="Medium">Medium Numerical</option>
                <option value="Low">Low Numerical</option>
              </select>
            </div>
          </Card>

          <p className="text-xs text-slate-500 dark:text-slate-400">
            Showing {filteredItems.length} of {state.roadmapTopics.length} scheduled days
          </p>

          {filteredItems.length === 0 ? (
            <EmptyState
              icon={<Search className="h-5 w-5" />}
              title="No matching roadmap days"
              description="Try clearing or adjusting your month, subject, status, or search filters."
              action={
                <button
                  type="button"
                  onClick={() => {
                    setMonthFilter("all");
                    setSubjectFilter("all");
                    setStatusFilter("all");
                    setImportanceFilter("all");
                    setSearchQuery("");
                  }}
                  className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
                >
                  Reset Filters
                </button>
              }
            />
          ) : (
            <div className="space-y-3">
              {filteredItems.map((item) => (
                <RoadmapDayCard
                  key={item.id}
                  item={item}
                  onScheduleRevision={openScheduleModal}
                  onEditTopic={openEditTopicModal}
                  onDeleteTopic={(t) => setTopicToDelete(t)}
                />
              ))}
            </div>
          )}
        </>
      )}

      {/* Schedule Revision Modal */}
      <Modal
        open={Boolean(revModalTopic)}
        title="Schedule Topic Revision"
        onClose={() => setRevModalTopic(null)}
      >
        {revModalTopic && (
          <form onSubmit={handleSaveRevision} className="space-y-4">
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-800/50">
              <p className="text-xs font-medium text-indigo-600 dark:text-indigo-400">
                {revModalTopic.subjectLabel}
              </p>
              <p className="mt-0.5 text-sm font-semibold text-slate-900 dark:text-slate-100">
                {revModalTopic.topic}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Revision Date
                </label>
                <input
                  type="date"
                  required
                  value={revDate}
                  onChange={(e) => setRevDate(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Priority
                </label>
                <select
                  value={revPriority}
                  onChange={(e) =>
                    setRevPriority(e.target.value as RevisionPriority)
                  }
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                >
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                Revision Focus / Error Notebook Note
              </label>
              <textarea
                rows={3}
                value={revNotes}
                onChange={(e) => setRevNotes(e.target.value)}
                placeholder="Formulas to recall, tricky edge cases, PYQ errors..."
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRevModalTopic(null)}
                className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-indigo-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
              >
                Save Revision
              </button>
            </div>
          </form>
        )}
      </Modal>

      {/* Add / Edit Personal Topic Modal */}
      <Modal
        open={topicModalOpen}
        title={
          editingTopicKey
            ? "Edit / Reschedule Personal Topic"
            : "Add Personal Roadmap Topic"
        }
        onClose={() => setTopicModalOpen(false)}
      >
        <form onSubmit={handleSaveTopic} className="space-y-4">
          {topicError && (
            <p className="text-xs font-medium text-rose-600 dark:text-rose-400">
              {topicError}
            </p>
          )}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium">
                Scheduled Date
              </label>
              <input
                type="date"
                required
                value={tDate}
                onChange={(e) => setTDate(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">
                Subject
              </label>
              <select
                value={tSubject}
                onChange={(e) =>
                  setTSubject(e.target.value as SubjectName | "mixed")
                }
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900"
              >
                {SUBJECT_NAMES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
                <option value="mixed">Mixed / Revision / Mock</option>
              </select>
            </div>
          </div>

          {tSubject === "mixed" && (
            <div>
              <label className="mb-1 block text-xs font-medium">
                Display Label (e.g., DBMS + OS Mock)
              </label>
              <input
                type="text"
                value={tSubjectLabel}
                onChange={(e) => setTSubjectLabel(e.target.value)}
                placeholder="Mixed / Revision"
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900"
              />
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-medium">Topic Title</label>
            <input
              type="text"
              required
              value={tTopic}
              onChange={(e) => setTTopic(e.target.value)}
              placeholder="e.g., Relational Algebra & Tuple Calculus PYQs"
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium">
                Numerical Importance
              </label>
              <select
                value={tImportance}
                onChange={(e) =>
                  setTImportance(e.target.value as NumericalImportance)
                }
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900"
              >
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">
                PYQ Target Questions (optional)
              </label>
              <input
                type="number"
                min={1}
                value={tPyqTarget}
                onChange={(e) => setTPyqTarget(e.target.value)}
                placeholder={`Default (${state.settings.dailyPyqTarget})`}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900"
              />
            </div>
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-medium">
            <input
              type="checkbox"
              checked={tIsMock}
              onChange={(e) => setTIsMock(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-indigo-600"
            />
            <span>Mark as Mock Test / Revision Checkpoint Day</span>
          </label>

          <div>
            <label className="mb-1 block text-xs font-medium">
              Learning Objectives (one per line)
            </label>
            <textarea
              rows={3}
              value={tObjectives}
              onChange={(e) => setTObjectives(e.target.value)}
              placeholder={"Understand core definitions\nSolve 20 PYQs\nReview tricky edge cases"}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setTopicModalOpen(false)}
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium dark:border-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={actionLoading}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              {actionLoading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              {editingTopicKey ? "Save Changes" : "Add Topic"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Topic Confirm Modal */}
      <Modal
        open={Boolean(topicToDelete)}
        title="Delete Topic From Personal Roadmap"
        onClose={() => setTopicToDelete(null)}
      >
        {topicToDelete && (
          <div className="space-y-4">
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Remove <strong>{topicToDelete.topic}</strong> ({topicToDelete.date}) from your personal roadmap? This only affects your active plan — the shared default template and other users remain unaffected.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setTopicToDelete(null)}
                className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium dark:border-slate-700"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={actionLoading}
                onClick={() => void handleConfirmDeleteTopic()}
                className="rounded-lg bg-rose-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-50"
              >
                Delete Topic
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* New Custom Plan Modal */}
      <Modal
        open={customPlanOpen}
        title="Create Custom Preparation Roadmap"
        onClose={() => setCustomPlanOpen(false)}
      >
        <form onSubmit={handleCreateCustomPlan} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-medium">
              Roadmap Title
            </label>
            <input
              type="text"
              required
              value={customPlanTitle}
              onChange={(e) => setCustomPlanTitle(e.target.value)}
              placeholder="e.g., 90-Day High-Yield JRF Sprint"
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium">
                Start Date
              </label>
              <input
                type="date"
                value={customPlanStart}
                onChange={(e) => setCustomPlanStart(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">
                End Date
              </label>
              <input
                type="date"
                value={customPlanEnd}
                onChange={(e) => setCustomPlanEnd(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setCustomPlanOpen(false)}
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium dark:border-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={actionLoading}
              className="rounded-lg bg-indigo-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              Create Roadmap
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
