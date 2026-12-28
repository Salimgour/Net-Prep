"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { CalendarDays, ChevronRight } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { ImportanceBadge, StatusBadge, SubjectBadge } from "@/components/ui/Badge";
import { useTracker } from "@/context/TrackerContext";
import { formatReadableDate, getMonthGrid } from "@/lib/date";
import { getRoadmapItemStatus, getRoadmapMonthBuckets } from "@/lib/metrics";
import { RoadmapMonthKey, RoadmapTopic } from "@/types/tracker";

export function PrepCalendar() {
  const { state, todayISO } = useTracker();

  const monthBuckets = useMemo(() => {
    const buckets = getRoadmapMonthBuckets(state.roadmapTopics);
    return buckets.length > 0
      ? buckets
      : [
          {
            key: "2027-01",
            label: "January 2027",
            shortLabel: "Jan 2027",
            subtitle: "Schedule",
          },
        ];
  }, [state.roadmapTopics]);

  const topicsByDate = useMemo(() => {
    const map = new Map<string, RoadmapTopic>();
    for (const topic of state.roadmapTopics) {
      if (!map.has(topic.date)) map.set(topic.date, topic);
    }
    return map;
  }, [state.roadmapTopics]);

  const [selectedMonthOverride, setSelectedMonthOverride] =
    useState<RoadmapMonthKey | null>(null);
  const month: RoadmapMonthKey =
    selectedMonthOverride && monthBuckets.some((m) => m.key === selectedMonthOverride)
      ? selectedMonthOverride
      : monthBuckets.find((m) => todayISO.startsWith(m.key))?.key ??
        monthBuckets[0].key;

  const [selectedDay, setSelectedDay] = useState<string>(() =>
    topicsByDate.has(todayISO) ? todayISO : `${month}-01`
  );

  const grid = useMemo(() => {
    const [yrStr, moStr] = month.split("-");
    const year = Number(yrStr) || 2027;
    const mo = Number(moStr) || 1;
    return getMonthGrid(year, mo);
  }, [month]);

  const selectedTopic =
    topicsByDate.get(selectedDay) ?? topicsByDate.get(`${month}-01`) ?? null;
  const selectedStatus = selectedTopic
    ? getRoadmapItemStatus(selectedTopic.id, state.roadmapProgress)
    : "Not Started";

  return (
    <Card className="p-4 sm:p-5">
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <CalendarDays className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Preparation Calendar (Jan – Jun 2027)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Click any date to inspect its syllabus target
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-1">
          {monthBuckets.map((m) => (
            <button
              key={m.key}
              type="button"
              onClick={() => {
                setSelectedMonthOverride(m.key);
                setSelectedDay(`${m.key}-01`);
              }}
              className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                month === m.key
                  ? "bg-indigo-600 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
              }`}
            >
              {m.shortLabel.replace(" 2027", "")}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <div className="mb-1.5 grid grid-cols-7 text-center text-[11px] font-medium text-slate-400 dark:text-slate-500">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
              <div key={d} className="py-1">
                {d}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {Array.from({ length: grid.leadingBlanks }).map((_, i) => (
              <div key={`blank-${i}`} className="h-9 rounded-lg" />
            ))}
            {grid.days.map((dateISO) => {
              const topic = topicsByDate.get(dateISO);
              const status = topic
                ? getRoadmapItemStatus(topic.id, state.roadmapProgress)
                : "Not Started";
              const isSelected = selectedDay === dateISO;
              const isToday = todayISO === dateISO;
              const dayNum = Number(dateISO.slice(8, 10));

              let cellStyle =
                "border-slate-200 bg-slate-50/70 text-slate-700 hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-300";

              if (status === "Completed") {
                cellStyle =
                  "border-emerald-200 bg-emerald-50 text-emerald-800 hover:border-emerald-400 dark:border-emerald-800/70 dark:bg-emerald-950/60 dark:text-emerald-300";
              } else if (status === "In Progress") {
                cellStyle =
                  "border-indigo-200 bg-indigo-50 text-indigo-800 hover:border-indigo-400 dark:border-indigo-800/70 dark:bg-indigo-950/60 dark:text-indigo-300";
              }

              return (
                <button
                  key={dateISO}
                  type="button"
                  onClick={() => setSelectedDay(dateISO)}
                  title={topic ? `${dateISO}: ${topic.topic}` : dateISO}
                  className={`relative flex h-9 flex-col items-center justify-center rounded-lg border text-xs font-semibold tabular-nums transition-colors ${cellStyle} ${
                    isSelected
                      ? "ring-2 ring-indigo-600 ring-offset-1 dark:ring-indigo-400 dark:ring-offset-slate-900"
                      : ""
                  }`}
                >
                  <span>{dayNum}</span>
                  {topic?.isMockOrRevisionDay && (
                    <span className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-rose-500" />
                  )}
                  {state.settings.examTargetDate === dateISO && (
                    <span
                      className="absolute left-1 top-1 h-1.5 w-1.5 rounded-full bg-amber-500"
                      title="Configured Exam Date"
                    />
                  )}
                  {isToday && (
                    <span className="absolute bottom-0.5 h-1 w-3 rounded-full bg-indigo-600 dark:bg-indigo-400" />
                  )}
                </button>
              );
            })}
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-4 text-[11px] text-slate-500 dark:text-slate-400">
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-emerald-500/80" />
              Completed
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-indigo-500/80" />
              In Progress
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm border border-slate-300 bg-slate-100 dark:border-slate-700 dark:bg-slate-800" />
              Not Started
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-rose-500" />
              Mock / Revision Day
            </span>
          </div>
        </div>

        {/* Selected Day Details */}
        <div className="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 lg:col-span-5 dark:border-slate-800 dark:bg-slate-800/40">
          {selectedTopic ? (
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                  {formatReadableDate(selectedTopic.date, true)}
                </span>
                <StatusBadge status={selectedStatus} />
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                <SubjectBadge
                  subject={selectedTopic.primarySubject}
                  label={selectedTopic.subjectLabel}
                />
                <ImportanceBadge level={selectedTopic.numericalImportance} />
              </div>
              <h3 className="mt-3 text-sm font-semibold text-slate-900 dark:text-slate-100">
                {selectedTopic.topic}
              </h3>
              <ul className="mt-2.5 space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                {selectedTopic.learningObjectives.map((obj, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-indigo-500" />
                    <span>{obj}</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <p className="text-xs text-slate-500">Select a date to view details.</p>
          )}

          <div className="mt-4 pt-3 border-t border-slate-200/70 dark:border-slate-700/70">
            <Link
              href={`/roadmap?month=${month}`}
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300"
            >
              <span>Open in Daily Roadmap</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </Card>
  );
}
