"use client";

import { BookOpen, ChevronDown, ChevronUp, Code2, ListChecks } from "lucide-react";
import React, { useState } from "react";
import { Card } from "@/components/ui/Card";
import type { LearningLesson, LearningModule } from "@/types/learning";

export function TopicGuideCard({
  moduleItem,
  lesson,
  defaultExpanded = false,
}: {
  moduleItem: LearningModule;
  lesson: LearningLesson | null;
  defaultExpanded?: boolean;
}) {
  const [expanded, setExpanded] = useState(defaultExpanded);

  return (
    <Card className="border-blue-200/80 dark:border-blue-900/60 bg-gradient-to-br from-blue-50/55 via-white to-amber-50/25 dark:from-blue-950/25 dark:via-[#0f172a] dark:to-amber-950/10 p-4 sm:p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-md border border-blue-200 bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-900 dark:border-blue-800 dark:bg-blue-950/60 dark:text-blue-200">
              <BookOpen className="h-3 w-3" />
              Learn Before Solving
            </span>
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              Est. {moduleItem.estimatedHours}h study block
            </span>
          </div>
          <h3 className="text-base font-bold text-slate-900 dark:text-slate-50">
            {moduleItem.title}
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-300">
            {moduleItem.description}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <Code2 className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
          <span>{expanded ? "Hide Study Guide" : "Concepts & Java Primer"}</span>
          {expanded ? (
            <ChevronUp className="h-3.5 w-3.5" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5" />
          )}
        </button>
      </div>

      {expanded && (
        <div className="mt-4 grid grid-cols-1 gap-4 border-t border-slate-200/80 pt-4 lg:grid-cols-12 dark:border-slate-800">
          <div className="space-y-3 lg:col-span-6">
            <div>
              <p className="flex items-center gap-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200">
                <ListChecks className="h-3.5 w-3.5 text-blue-700 dark:text-blue-400" />
                Prerequisites
              </p>
              <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs text-slate-600 dark:text-slate-300">
                {moduleItem.prerequisites.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>

            <div>
              <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                Core Takeaways
              </p>
              <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs text-slate-600 dark:text-slate-300">
                {moduleItem.learnFirstBullets.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            </div>
          </div>

          {lesson && (
            <div className="space-y-2 lg:col-span-6">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                  {lesson.language} Primer: {lesson.title}
                </p>
                <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-mono font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  {lesson.language}
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {lesson.summary}
              </p>
              <pre className="overflow-x-auto rounded-lg border border-slate-200 bg-slate-950 p-3 text-[11px] leading-relaxed text-slate-100 font-mono dark:border-slate-800">
                <code>{lesson.codeExample}</code>
              </pre>
            </div>
          )}
        </div>
      )}
    </Card>
  );
}
