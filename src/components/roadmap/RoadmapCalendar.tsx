"use client";

import React, { useMemo, useState } from "react";
import { Card } from "@/components/ui/Card";
import { RoadmapDayCard } from "@/components/roadmap/RoadmapDayCard";
import { useTracker } from "@/context/TrackerContext";
import { getMonthGrid, getWeekdayCode } from "@/lib/date";
import { getRoadmapItemStatus, getRoadmapMonthBuckets } from "@/lib/metrics";
import { RoadmapMonthKey, RoadmapTopic } from "@/types/tracker";

export function RoadmapCalendar({
  activeMonth,
  onChangeMonth,
  onScheduleRevision,
  onEditTopic,
  onDeleteTopic,
}: {
  activeMonth: RoadmapMonthKey;
  onChangeMonth: (month: RoadmapMonthKey) => void;
  onScheduleRevision: (item: RoadmapTopic, defaultDate: string) => void;
  onEditTopic?: (item: RoadmapTopic) => void;
  onDeleteTopic?: (item: RoadmapTopic) => void;
}) {
  const { state, todayISO } = useTracker();

  const monthBuckets = useMemo(
    () => getRoadmapMonthBuckets(state.roadmapTopics),
    [state.roadmapTopics]
  );

  const topicsByDate = useMemo(() => {
    const map = new Map<string, RoadmapTopic>();
    for (const t of state.roadmapTopics) {
      if (!map.has(t.date)) map.set(t.date, t);
    }
    return map;
  }, [state.roadmapTopics]);

  const [selectedId, setSelectedId] = useState<string>("");

  const grid = useMemo(() => {
    const [yrStr, moStr] = activeMonth.split("-");
    const year = Number(yrStr) || 2027;
    const month1To12 = Number(moStr) || 1;
    return getMonthGrid(year, month1To12);
  }, [activeMonth]);

  const monthTopics = useMemo(
    () => state.roadmapTopics.filter((t) => t.month === activeMonth),
    [state.roadmapTopics, activeMonth]
  );

  const effectiveSelected =
    monthTopics.find((t) => t.id === selectedId) ?? monthTopics[0] ?? null;

  const activeMeta = monthBuckets.find((m) => m.key === activeMonth);

  return (
    <div className="space-y-4">
      <Card className="p-4 sm:p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {activeMeta?.label ?? activeMonth} —{" "}
              {activeMeta?.subtitle ?? "Schedule"}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Select a calendar day below to update checkboxes, notes, reschedule, or status.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {monthBuckets.map((m) => (
              <button
                key={m.key}
                type="button"
                onClick={() => {
                  onChangeMonth(m.key);
                  const first = state.roadmapTopics.find((t) => t.month === m.key);
                  setSelectedId(first?.id ?? "");
                }}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  activeMonth === m.key
                    ? "bg-indigo-600 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
                }`}
              >
                {m.shortLabel}
              </button>
            ))}
          </div>
        </div>

        <div className="mb-1.5 grid grid-cols-7 text-center text-xs font-medium text-slate-400">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
            <div key={d} className="py-1">
              {d}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
          {Array.from({ length: grid.leadingBlanks }).map((_, i) => (
            <div key={`blank-${i}`} className="min-h-14 sm:min-h-20" />
          ))}

          {grid.days.map((dateISO) => {
            const topic = topicsByDate.get(dateISO);
            const dayNum = Number(dateISO.slice(8, 10));
            const weekday = getWeekdayCode(dateISO);
            const isRestDay = weekday
              ? state.settings.restDays.includes(weekday)
              : false;

            if (!topic) {
              return (
                <div
                  key={dateISO}
                  className={`flex min-h-14 flex-col justify-between rounded-lg border border-dashed p-1.5 text-left sm:min-h-20 sm:p-2 ${
                    isRestDay
                      ? "border-amber-200/70 bg-amber-50/30 dark:border-amber-900/40 dark:bg-amber-950/15"
                      : "border-slate-200/70 bg-slate-50/30 dark:border-slate-800/60 dark:bg-slate-900/30"
                  }`}
                >
                  <span className="text-xs font-medium text-slate-400 tabular-nums">
                    {dayNum}
                  </span>
                  {isRestDay && (
                    <span className="hidden text-[9px] text-amber-600/80 dark:text-amber-400/70 sm:inline">
                      Rest Day
                    </span>
                  )}
                </div>
              );
            }

            const status = getRoadmapItemStatus(topic.id, state.roadmapProgress);
            const isSelected = effectiveSelected?.id === topic.id;

            let bgClass =
              "border-slate-200 bg-white hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-900";
            if (status === "Completed") {
              bgClass =
                "border-emerald-200 bg-emerald-50/70 hover:border-emerald-400 dark:border-emerald-900 dark:bg-emerald-950/35";
            } else if (status === "In Progress") {
              bgClass =
                "border-indigo-200 bg-indigo-50/70 hover:border-indigo-400 dark:border-indigo-900 dark:bg-indigo-950/35";
            }

            return (
              <button
                key={dateISO}
                type="button"
                onClick={() => setSelectedId(topic.id)}
                className={`flex min-h-14 flex-col justify-between rounded-lg border p-1.5 text-left transition-colors sm:min-h-20 sm:p-2 ${bgClass} ${
                  isSelected
                    ? "ring-2 ring-indigo-600 ring-offset-1 dark:ring-indigo-400 dark:ring-offset-slate-900"
                    : ""
                }`}
              >
                <div className="flex w-full items-center justify-between gap-1">
                  <span className="text-xs font-bold tabular-nums text-slate-900 dark:text-slate-100">
                    {dayNum}
                  </span>
                  {todayISO === dateISO && (
                    <span className="rounded bg-blue-600 px-1 text-[9px] font-semibold text-white">
                      Today
                    </span>
                  )}
                  {state.settings.examTargetDate === dateISO && (
                    <span className="rounded bg-rose-600 px-1 text-[9px] font-semibold text-white">
                      Exam
                    </span>
                  )}
                  {topic.numericalImportance === "High" && (
                    <span
                      className="h-1.5 w-1.5 rounded-full bg-rose-500"
                      title="High numerical importance"
                    />
                  )}
                </div>
                <p className="hidden line-clamp-2 text-[10px] leading-tight text-slate-600 sm:block dark:text-slate-300">
                  {topic.topic}
                </p>
              </button>
            );
          })}
        </div>
      </Card>

      {effectiveSelected && (
        <RoadmapDayCard
          item={effectiveSelected}
          isHighlighted
          onScheduleRevision={onScheduleRevision}
          onEditTopic={onEditTopic}
          onDeleteTopic={onDeleteTopic}
        />
      )}
    </div>
  );
}
