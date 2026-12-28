"use client";

import React, { useState } from "react";
import {
  CheckCheck,
  ChevronDown,
  ChevronUp,
  Pencil,
  RotateCcw,
  StickyNote,
  Trash2,
} from "lucide-react";
import { ImportanceBadge, StatusBadge, SubjectBadge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { useTracker } from "@/context/TrackerContext";
import {
  addDaysISO,
  diffDaysISO,
  formatReadableDate,
  getWeekdayCode,
} from "@/lib/date";
import {
  getDefaultRoadmapProgressItem,
  getRoadmapItemStatus,
} from "@/lib/metrics";
import { RoadmapStatus, RoadmapTopic } from "@/types/tracker";

interface RoadmapDayCardProps {
  item: RoadmapTopic;
  isHighlighted?: boolean;
  onScheduleRevision: (item: RoadmapTopic, defaultDate: string) => void;
  onEditTopic?: (item: RoadmapTopic) => void;
  onDeleteTopic?: (item: RoadmapTopic) => void;
}

export function RoadmapDayCard({
  item,
  isHighlighted = false,
  onScheduleRevision,
  onEditTopic,
  onDeleteTopic,
}: RoadmapDayCardProps) {
  const {
    state,
    todayISO,
    toggleRoadmapCheckbox,
    setRoadmapNotes,
    setRoadmapManualStatus,
    markRoadmapDayComplete,
  } = useTracker();

  const progress =
    state.roadmapProgress[item.id] ?? getDefaultRoadmapProgressItem();
  const status = getRoadmapItemStatus(item.id, state.roadmapProgress);
  const [expanded, setExpanded] = useState(
    isHighlighted || Boolean(progress.notes)
  );

  const completedCount =
    (progress.conceptDone ? 1 : 0) +
    (progress.numericalDone ? 1 : 0) +
    (progress.pyqDone ? 1 : 0) +
    (progress.revisionDone ? 1 : 0);

  const defaultRevisionDate = todayISO
    ? addDaysISO(todayISO, 3)
    : addDaysISO(item.date, 3);

  const pyqGoal = item.pyqTarget ?? state.settings.dailyPyqTarget;
  const examDate = state.settings.examTargetDate;
  const daysToExamFromDay = examDate ? diffDaysISO(item.date, examDate) : null;
  const weekday = getWeekdayCode(item.date);
  const isRestDay = weekday ? state.settings.restDays.includes(weekday) : false;

  return (
    <Card
      className={`p-4 transition-colors ${
        status === "Completed"
          ? "border-emerald-200/80 bg-emerald-50/20 dark:border-emerald-900/50 dark:bg-emerald-950/15"
          : isHighlighted
            ? "border-indigo-300 ring-1 ring-indigo-500/30 dark:border-indigo-700"
            : ""
      }`}
    >
      {/* Top Meta & Topic Row */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
              {formatReadableDate(item.date)}
            </span>
            <SubjectBadge
              subject={item.primarySubject}
              label={item.subjectLabel}
            />
            <ImportanceBadge level={item.numericalImportance} />
            <span className="inline-flex items-center rounded-md border border-indigo-200 bg-indigo-50 px-2 py-0.5 text-xs font-medium text-indigo-700 dark:border-indigo-800/70 dark:bg-indigo-950/60 dark:text-indigo-300">
              PYQ Target: {pyqGoal} Qs
            </span>
            {item.isMockOrRevisionDay && (
              <span className="inline-flex items-center rounded-md bg-indigo-600 px-2 py-0.5 text-[11px] font-semibold text-white">
                Revision / Mock
              </span>
            )}
            {isRestDay && (
              <span className="inline-flex items-center rounded-md border border-amber-200 bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-800 dark:border-amber-800/70 dark:bg-amber-950/60 dark:text-amber-300">
                Rest Day ({weekday})
              </span>
            )}
            {todayISO === item.date && (
              <span className="inline-flex items-center rounded-md bg-blue-600 px-2 py-0.5 text-[11px] font-semibold text-white">
                Today
              </span>
            )}
            {daysToExamFromDay === 0 && (
              <span className="inline-flex items-center rounded-md bg-rose-600 px-2 py-0.5 text-[11px] font-semibold text-white">
                Configured Exam Date
              </span>
            )}
            {daysToExamFromDay !== null &&
              daysToExamFromDay > 0 &&
              daysToExamFromDay <= 5 && (
                <span className="inline-flex items-center rounded-md bg-amber-600 px-2 py-0.5 text-[11px] font-semibold text-white">
                  Final Prep (D-{daysToExamFromDay})
                </span>
              )}
            {daysToExamFromDay !== null && daysToExamFromDay < 0 && (
              <span className="inline-flex items-center rounded-md border border-slate-200 bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400">
                Post-Exam Buffer
              </span>
            )}
          </div>

          <h3 className="mt-2 text-base font-semibold text-slate-900 dark:text-slate-100">
            {item.topic}
          </h3>

          {/* Learning Objectives */}
          <ul className="mt-2 space-y-1 text-xs text-slate-600 dark:text-slate-300">
            {item.learningObjectives.map((obj, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-indigo-500" />
                <span>{obj}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Status Controls */}
        <div className="flex flex-wrap items-center gap-2 lg:flex-col lg:items-end">
          <div className="flex items-center gap-2">
            <StatusBadge status={status} />
            <span className="text-xs font-medium tabular-nums text-slate-500 dark:text-slate-400">
              {completedCount}/4
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <select
              aria-label={`Status override for ${item.topic}`}
              value={progress.manualStatus ?? "auto"}
              onChange={(e) => {
                const val = e.target.value;
                setRoadmapManualStatus(
                  item.id,
                  val === "auto" ? null : (val as RoadmapStatus)
                );
              }}
              className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs text-slate-700 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <option value="auto">Status: Auto</option>
              <option value="Not Started">Not Started</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
            </select>

            <button
              type="button"
              onClick={() =>
                markRoadmapDayComplete(item.id, status !== "Completed")
              }
              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                status === "Completed"
                  ? "border-emerald-300 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
                  : "border-slate-200 bg-white text-slate-700 hover:border-indigo-300 hover:text-indigo-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              }`}
              title={
                status === "Completed"
                  ? "Uncheck all 4 tasks"
                  : "Check all 4 tasks & mark Completed"
              }
            >
              <CheckCheck className="h-3.5 w-3.5" />
              <span>{status === "Completed" ? "Done" : "Mark All"}</span>
            </button>
          </div>
        </div>
      </div>

      {/* 4 Checkboxes */}
      <div className="mt-4 grid grid-cols-2 gap-2 border-t border-slate-200/70 pt-3 sm:grid-cols-4 dark:border-slate-800">
        {(
          [
            { key: "conceptDone", label: "Concept Completed" },
            { key: "numericalDone", label: "Numerical Practice" },
            { key: "pyqDone", label: "PYQ Completed" },
            { key: "revisionDone", label: "Revision Done" },
          ] as const
        ).map((box) => {
          const checked = progress[box.key];
          return (
            <label
              key={box.key}
              className={`flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium transition-colors select-none ${
                checked
                  ? "border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800/80 dark:bg-emerald-950/50 dark:text-emerald-300"
                  : "border-slate-200 bg-slate-50/70 text-slate-700 hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-300"
              }`}
            >
              <input
                type="checkbox"
                checked={checked}
                onChange={() => toggleRoadmapCheckbox(item.id, box.key)}
                className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
              <span className="truncate">{box.label}</span>
            </label>
          );
        })}
      </div>

      {/* Expandable Notes, 2nd Revision & Revision Action */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400"
          >
            <StickyNote className="h-3.5 w-3.5" />
            <span>{progress.notes ? "Edit Notes" : "Add Notes"}</span>
            {expanded ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
          </button>

          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-medium text-slate-600 hover:border-indigo-300 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-300">
            <input
              type="checkbox"
              checked={Boolean(progress.secondRevisionDone)}
              onChange={() =>
                toggleRoadmapCheckbox(item.id, "secondRevisionDone")
              }
              className="h-3.5 w-3.5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
            <span>2nd Revision</span>
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {onEditTopic && (
            <button
              type="button"
              onClick={() => onEditTopic(item)}
              className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
              title="Edit or reschedule topic"
            >
              <Pencil className="h-3.5 w-3.5" />
              <span>Edit / Move</span>
            </button>
          )}
          {onDeleteTopic && (
            <button
              type="button"
              onClick={() => onDeleteTopic(item)}
              className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40"
              title="Delete topic from your personal roadmap"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Delete</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => onScheduleRevision(item, defaultRevisionDate)}
            className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-indigo-600 hover:bg-indigo-50 dark:text-indigo-400 dark:hover:bg-indigo-950/60"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Schedule Revision</span>
          </button>
        </div>
      </div>

      {expanded && (
        <div className="mt-2.5">
          <textarea
            rows={2}
            value={progress.notes}
            onChange={(e) => setRoadmapNotes(item.id, e.target.value)}
            placeholder="Write key formulas, PYQ traps, error-notebook takeaways, or pending subtopics..."
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          />
        </div>
      )}
    </Card>
  );
}
