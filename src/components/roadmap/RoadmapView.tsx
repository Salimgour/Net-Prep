"use client";

import React, { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Calendar,
  List,
  Search,
} from "lucide-react";
import { RoadmapCalendar } from "@/components/roadmap/RoadmapCalendar";
import { RoadmapDayCard } from "@/components/roadmap/RoadmapDayCard";
import { Card, PageHeader } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Modal } from "@/components/ui/Modal";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { ROADMAP_DATA, ROADMAP_MONTHS } from "@/data/roadmap";
import { SUBJECT_NAMES } from "@/data/subjects";
import { useTracker } from "@/context/TrackerContext";
import { diffDaysISO, formatReadableDate } from "@/lib/date";
import { getOverallRoadmapStats, getRoadmapItemStatus } from "@/lib/metrics";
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
    paramMonth === "2027-01" ||
    paramMonth === "2027-02" ||
    paramMonth === "2027-03" ||
    paramMonth === "2027-04" ||
    paramMonth === "2027-05" ||
    paramMonth === "2027-06"
      ? paramMonth
      : "all";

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
  const { state, todayISO, addRevisionItem } = useTracker();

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

  // Revision modal state
  const [revModalTopic, setRevModalTopic] = useState<RoadmapTopic | null>(null);
  const [revDate, setRevDate] = useState("");
  const [revPriority, setRevPriority] = useState<RevisionPriority>("High");
  const [revNotes, setRevNotes] = useState("");
  const [revFeedback, setRevFeedback] = useState("");

  const stats = useMemo(
    () => getOverallRoadmapStats(state.roadmapProgress),
    [state.roadmapProgress]
  );

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ROADMAP_DATA.filter((item) => {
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
        const hay = `${item.topic} ${item.subjectLabel} ${item.date} ${item.learningObjectives.join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [
    monthFilter,
    subjectFilter,
    statusFilter,
    importanceFilter,
    searchQuery,
    state.roadmapProgress,
  ]);

  const activeCalendarMonth: RoadmapMonthKey =
    monthFilter === "all" ? "2027-01" : monthFilter;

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
    setRevFeedback(`Scheduled "${revModalTopic.topic}" for ${revDate}`);
    setRevModalTopic(null);
    setTimeout(() => setRevFeedback(""), 3500);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Daily Roadmap (Jan – Jun 2027)"
        description="181-day Computer Science (Paper 2) schedule: core syllabus (Jan–Apr), subject revision & mocks (May), and full-length mock testing & final prep (June)."
        actions={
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
        }
      />

      {revFeedback && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
          {revFeedback}
        </div>
      )}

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

      {viewMode === "calendar" ? (
        <RoadmapCalendar
          activeMonth={activeCalendarMonth}
          onChangeMonth={(m) => setMonthFilter(m)}
          onScheduleRevision={openScheduleModal}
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
                All ({ROADMAP_DATA.length} Days)
              </button>
              {ROADMAP_MONTHS.map((m) => (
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
            Showing {filteredItems.length} of {ROADMAP_DATA.length} scheduled days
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
    </div>
  );
}
