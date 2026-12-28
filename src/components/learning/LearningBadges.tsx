import React from "react";
import type {
  LearningPlatform,
  ProblemDifficulty,
  ProblemStatus,
} from "@/types/learning";

export function ProblemStatusBadge({ status }: { status: ProblemStatus }) {
  const styles: Record<ProblemStatus, string> = {
    Solved:
      "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/70",
    Attempted:
      "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800/70",
    "Needs Revision":
      "bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/70",
    "Not Started":
      "bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700",
  };
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${styles[status]}`}
    >
      {status}
    </span>
  );
}

export function DifficultyBadge({
  difficulty,
}: {
  difficulty: ProblemDifficulty;
}) {
  const styles: Record<ProblemDifficulty, string> = {
    Beginner:
      "bg-teal-50 text-teal-700 border-teal-200 dark:bg-teal-950/50 dark:text-teal-300 dark:border-teal-800/70",
    Easy: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/70",
    Medium:
      "bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/70",
  };
  return (
    <span
      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold ${styles[difficulty]}`}
    >
      {difficulty}
    </span>
  );
}

export function PlatformBadge({ platform }: { platform: LearningPlatform }) {
  const isLc = platform === "LeetCode";
  return (
    <span
      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium ${
        isLc
          ? "border-amber-200/90 bg-amber-50/70 text-amber-900 dark:border-amber-800/70 dark:bg-amber-950/40 dark:text-amber-300"
          : "border-emerald-200/90 bg-emerald-50/70 text-emerald-800 dark:border-emerald-800/70 dark:bg-emerald-950/40 dark:text-emerald-300"
      }`}
    >
      {platform}
    </span>
  );
}
