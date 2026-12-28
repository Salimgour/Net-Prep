"use client";

import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock,
  Code2,
  Copy,
  ExternalLink,
  Lightbulb,
  Plus,
  RotateCcw,
  Save,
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
import { addDaysISO, formatReadableDate } from "@/lib/date";
import { getDefaultProblemProgress } from "@/lib/learning-metrics";
import type { ProblemStatus } from "@/types/learning";

const STATUS_CHOICES: ProblemStatus[] = [
  "Not Started",
  "Attempted",
  "Solved",
  "Needs Revision",
];

export function ProblemDetailView({ problemSlug }: { problemSlug: string }) {
  const {
    payload,
    todayISO,
    savingId,
    saveError,
    updateProblemProgress,
    saveProblemNotes,
  } = useLearningWorkspace();

  const sortedProblems = useMemo(
    () => [...payload.problems].sort((a, b) => a.sequenceOrder - b.sequenceOrder),
    [payload.problems]
  );

  const problemIdx = sortedProblems.findIndex((p) => p.slug === problemSlug);
  const problem = problemIdx >= 0 ? sortedProblems[problemIdx] : null;
  const prevProblem = problemIdx > 0 ? sortedProblems[problemIdx - 1] : null;
  const nextProblem =
    problemIdx >= 0 && problemIdx < sortedProblems.length - 1
      ? sortedProblems[problemIdx + 1]
      : null;

  const moduleItem = useMemo(
    () =>
      problem
        ? payload.modules.find((m) => m.id === problem.moduleId) ?? null
        : null,
    [payload.modules, problem]
  );

  const lesson = useMemo(
    () =>
      problem && problem.lessonId
        ? payload.lessons.find((l) => l.id === problem.lessonId) ?? null
        : null,
    [payload.lessons, problem]
  );

  const progress = problem
    ? payload.progressByProblemId[problem.id] ??
      getDefaultProblemProgress(problem.id, payload.track.id)
    : null;

  const existingNote = problem
    ? payload.notesByProblemId[problem.id] ?? null
    : null;

  const [showSolution, setShowSolution] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [sessionMinutesInput, setSessionMinutesInput] = useState("25");
  const [noteDraft, setNoteDraft] = useState<string | null>(null);
  const [codeDraft, setCodeDraft] = useState<string | null>(null);
  const [notesSavedMsg, setNotesSavedMsg] = useState("");

  if (!problem || !progress) {
    return (
      <Card className="p-8 text-center space-y-3">
        <h1 className="text-lg font-bold text-slate-900 dark:text-slate-100">
          Problem not found
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          This problem does not exist in {payload.track.title}.
        </p>
        <Link
          href={`/${payload.track.slug}`}
          className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#0b1f3b] to-[#1d4ed8] px-4 py-2 text-xs font-semibold text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to {payload.track.title}
        </Link>
      </Card>
    );
  }

  const noteValue = noteDraft ?? existingNote?.noteText ?? "";
  const codeValue = codeDraft ?? existingNote?.codeSnippet ?? "";
  const revealedHints = progress.hintsRevealedCount;
  const trackSlug = payload.track.slug;
  const isSaving = savingId === problem.id;

  const handleCopySolution = async () => {
    try {
      await navigator.clipboard.writeText(problem.referenceSolution);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    } catch {
      // ignore clipboard errors in restricted contexts
    }
  };

  const handleRevealHint = (hintNumber: number) => {
    const nextCount = Math.max(revealedHints, hintNumber);
    void updateProblemProgress({
      problemId: problem.id,
      moduleId: problem.moduleId,
      hintsRevealedCount: nextCount,
      hintsUsed: true,
    });
  };

  const handleRecordAttemptAndTime = () => {
    const mins = Math.max(0, Math.round(Number(sessionMinutesInput) || 0));
    const nextStatus: ProblemStatus =
      progress.status === "Not Started" ? "Attempted" : progress.status;
    void updateProblemProgress({
      problemId: problem.id,
      moduleId: problem.moduleId,
      status: nextStatus,
      attemptCount: progress.attemptCount + 1,
      timeSpentMinutes: progress.timeSpentMinutes + mins,
      lastAttemptedDate: todayISO || progress.lastAttemptedDate,
      recordSessionMinutes: mins > 0 ? mins : 15,
      sessionAction: nextStatus === "Solved" ? "practice" : "attempt",
    });
  };

  const handleSaveNotes = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await saveProblemNotes({
      problemId: problem.id,
      moduleId: problem.moduleId,
      noteText: noteValue,
      codeSnippet: codeValue,
    });
    if (ok) {
      setNoteDraft(null);
      setCodeDraft(null);
      setNotesSavedMsg("Saved notes to your account.");
      setTimeout(() => setNotesSavedMsg(""), 3000);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Breadcrumb & Sequential Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={`/${trackSlug}`}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to {payload.track.title}
        </Link>

        <div className="flex items-center gap-2">
          {prevProblem && (
            <Link
              href={`/${trackSlug}/${prevProblem.slug}`}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              #{prevProblem.sequenceOrder}
            </Link>
          )}
          <span className="text-xs font-semibold tabular-nums text-slate-500 dark:text-slate-400">
            Problem {problem.sequenceOrder} / {sortedProblems.length}
          </span>
          {nextProblem && (
            <Link
              href={`/${trackSlug}/${nextProblem.slug}`}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              #{nextProblem.sequenceOrder}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>
      </div>

      {payload.migrationsPending && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
          Cloud persistence requires applying{" "}
          <code className="font-mono font-semibold">0003_learning_platform_schema.sql</code>{" "}
          and{" "}
          <code className="font-mono font-semibold">0004_seed_java_dsa_100.sql</code>{" "}
          in Supabase SQL Editor. Changes shown now are temporary until migrated.
        </div>
      )}

      {saveError && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-200">
          {saveError}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Main Educational Column */}
        <div className="space-y-5 lg:col-span-8">
          {/* Header Card */}
          <Card className="p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-bold tabular-nums text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                    #{problem.sequenceOrder}
                  </span>
                  <DifficultyBadge difficulty={problem.difficulty} />
                  <PlatformBadge platform={problem.externalPlatform} />
                  <span className="inline-flex items-center gap-1 rounded-md border border-blue-200 bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-800 dark:border-blue-800 dark:bg-blue-950/60 dark:text-blue-200">
                    <Code2 className="h-3 w-3" />
                    {problem.language}
                  </span>
                  <ProblemStatusBadge status={progress.status} />
                </div>

                <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
                  {problem.title}
                </h1>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {problem.topic} · {problem.subtopic}
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  void updateProblemProgress({
                    problemId: problem.id,
                    moduleId: problem.moduleId,
                    isFavorite: !progress.isFavorite,
                  })
                }
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  progress.isFavorite
                    ? "border-amber-400 bg-amber-50 text-amber-900 dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-300"
                    : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                }`}
              >
                <Star
                  className={`h-3.5 w-3.5 ${
                    progress.isFavorite
                      ? "fill-amber-400 text-amber-500"
                      : "text-slate-400"
                  }`}
                />
                {progress.isFavorite ? "Favourited" : "Mark Favourite"}
              </button>
            </div>

            <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/50 space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Original Problem Summary
              </p>
              <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                {problem.summary}
              </p>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between pt-1">
              <a
                href={problem.externalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0b1f3b] via-[#153e75] to-[#1d4ed8] px-4 py-2.5 text-xs font-semibold text-white shadow-xs hover:brightness-110 transition-all"
              >
                Open Official Problem on {problem.externalPlatform}
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Opening the external link never auto-marks the problem as solved.
              </p>
            </div>
          </Card>

          {/* Guided Learning Context */}
          <Card className="p-5 space-y-4">
            <div className="flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-blue-700 dark:text-blue-400" />
              <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Learning Objective &amp; Prerequisites
              </h2>
            </div>
            <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-200">
              {problem.learningObjective}
            </p>
            {problem.prerequisites.length > 0 && (
              <div>
                <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Review Before Solving
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {problem.prerequisites.map((pre) => (
                    <span
                      key={pre}
                      className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                    >
                      {pre}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </Card>

          {moduleItem && (
            <TopicGuideCard
              moduleItem={moduleItem}
              lesson={lesson}
              defaultExpanded={false}
            />
          )}

          {/* Progressive Hints */}
          <Card className="p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Lightbulb className="h-4 w-4 text-amber-500" />
                <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  Progressive Hints ({revealedHints}/3 Revealed)
                </h2>
              </div>
              {progress.hintsUsed && (
                <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-medium text-amber-800 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-300">
                  Hints recorded in tracker
                </span>
              )}
            </div>

            <div className="space-y-2.5">
              {problem.hints.map((hint, idx) => {
                const hintNum = idx + 1;
                const isRevealed = revealedHints >= hintNum;
                return (
                  <div
                    key={hintNum}
                    className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-900/60"
                  >
                    {isRevealed ? (
                      <div className="space-y-1">
                        <p className="text-[11px] font-bold uppercase tracking-wide text-amber-700 dark:text-amber-400">
                          Hint {hintNum}
                        </p>
                        <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                          {hint}
                        </p>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs text-slate-500 dark:text-slate-400">
                          Hint {hintNum} hidden — try thinking first before revealing.
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRevealHint(hintNum)}
                          className="shrink-0 rounded-lg border border-amber-300 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-900 hover:bg-amber-100 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-300"
                        >
                          Reveal Hint {hintNum}
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </Card>

          {/* Approach & Reference Java Solution */}
          <Card className="p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Code2 className="h-4 w-4 text-blue-700 dark:text-blue-400" />
                <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  Approach Explanation &amp; Java Reference Implementation
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowSolution((s) => !s)}
                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                {showSolution ? "Hide Solution" : "Show Approach & Java Code"}
              </button>
            </div>

            {showSolution ? (
              <div className="space-y-4 border-t border-slate-200/80 pt-4 dark:border-slate-800">
                <div className="space-y-1.5">
                  <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                    Optimal Strategy
                  </p>
                  <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                    {problem.approachExplanation}
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-900">
                    <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      Expected Time Complexity
                    </p>
                    <p className="mt-0.5 text-xs font-bold font-mono text-slate-900 dark:text-slate-100">
                      {problem.timeComplexity}
                    </p>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-900">
                    <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      Expected Space Complexity
                    </p>
                    <p className="mt-0.5 text-xs font-bold font-mono text-slate-900 dark:text-slate-100">
                      {problem.spaceComplexity}
                    </p>
                  </div>
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                      Java Reference Solution
                    </span>
                    <button
                      type="button"
                      onClick={() => void handleCopySolution()}
                      className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                    >
                      {copiedCode ? (
                        <>
                          <Check className="h-3 w-3 text-emerald-600" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" />
                          Copy Java
                        </>
                      )}
                    </button>
                  </div>
                  <pre className="overflow-x-auto rounded-xl border border-slate-200 bg-slate-950 p-4 text-xs leading-relaxed text-slate-100 font-mono dark:border-slate-800">
                    <code>{problem.referenceSolution}</code>
                  </pre>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <p className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-rose-700 dark:text-rose-400">
                      <AlertTriangle className="h-3.5 w-3.5" />
                      Common Mistakes to Avoid
                    </p>
                    <ul className="list-disc space-y-1 pl-4 text-xs text-slate-600 dark:text-slate-300">
                      {problem.commonMistakes.map((m) => (
                        <li key={m}>{m}</li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <p className="mb-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200">
                      Related Concepts
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {problem.relatedConcepts.map((c) => (
                        <span
                          key={c}
                          className="rounded-md border border-blue-200/80 bg-blue-50/70 px-2 py-0.5 text-[11px] font-medium text-blue-900 dark:border-blue-800/70 dark:bg-blue-950/50 dark:text-blue-200"
                        >
                          {c}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Attempt the problem on {problem.externalPlatform} first using your own Java code or hints above, then expand to review complexity and edge cases.
              </p>
            )}
          </Card>
        </div>

        {/* Right Personal Progress & Notes Column */}
        <div className="space-y-5 lg:col-span-4">
          <Card className="p-5 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Personal Progress Tracker
              </h2>
              {isSaving && (
                <span className="text-[11px] text-blue-600 dark:text-blue-400">
                  Saving...
                </span>
              )}
            </div>

            {/* Status Buttons */}
            <div className="space-y-1.5">
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Status
              </label>
              <div className="grid grid-cols-2 gap-2">
                {STATUS_CHOICES.map((opt) => {
                  const active = progress.status === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={isSaving}
                      onClick={() => {
                        const suggestedRev =
                          opt === "Needs Revision" && !progress.revisionDate && todayISO
                            ? addDaysISO(todayISO, 3)
                            : progress.revisionDate;
                        void updateProblemProgress({
                          problemId: problem.id,
                          moduleId: problem.moduleId,
                          status: opt,
                          lastAttemptedDate:
                            opt !== "Not Started"
                              ? todayISO || progress.lastAttemptedDate
                              : progress.lastAttemptedDate,
                          revisionDate: suggestedRev,
                        });
                      }}
                      className={`rounded-lg border px-2.5 py-2 text-xs font-semibold transition-colors ${
                        active
                          ? "border-blue-600 bg-blue-50 text-blue-900 dark:border-blue-500 dark:bg-blue-950/60 dark:text-blue-200"
                          : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Log Attempt + Minutes */}
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/80 p-3.5 space-y-3 dark:border-slate-800 dark:bg-slate-900/60">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-slate-600 dark:text-slate-300">
                  Recorded Attempts
                </span>
                <span className="font-bold tabular-nums text-slate-900 dark:text-slate-100">
                  {progress.attemptCount} attempts · {progress.timeSpentMinutes} mins
                </span>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min={0}
                  max={300}
                  aria-label="Practice minutes for this attempt"
                  value={sessionMinutesInput}
                  onChange={(e) => setSessionMinutesInput(e.target.value)}
                  className="w-20 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                />
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  min
                </span>
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={handleRecordAttemptAndTime}
                  className="ml-auto inline-flex items-center gap-1 rounded-lg bg-gradient-to-r from-[#0b1f3b] to-[#1d4ed8] px-3 py-1.5 text-xs font-semibold text-white hover:brightness-110"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Log Attempt
                </button>
              </div>
            </div>

            {/* Dates & Hint Tracking */}
            <div className="space-y-3">
              <div>
                <label className="mb-1 flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-300">
                  <CalendarDays className="h-3.5 w-3.5 text-slate-400" />
                  Last Attempted Date
                </label>
                <input
                  type="date"
                  value={progress.lastAttemptedDate ?? ""}
                  onChange={(e) =>
                    void updateProblemProgress({
                      problemId: problem.id,
                      moduleId: problem.moduleId,
                      lastAttemptedDate: e.target.value || null,
                    })
                  }
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                />
              </div>

              <div>
                <div className="mb-1 flex items-center justify-between">
                  <label className="flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-300">
                    <RotateCcw className="h-3.5 w-3.5 text-amber-500" />
                    Revision Date
                  </label>
                  {todayISO && (
                    <div className="flex gap-1">
                      {[3, 7].map((days) => (
                        <button
                          key={days}
                          type="button"
                          onClick={() =>
                            void updateProblemProgress({
                              problemId: problem.id,
                              moduleId: problem.moduleId,
                              revisionDate: addDaysISO(todayISO, days),
                            })
                          }
                          className="rounded border border-slate-200 px-1.5 py-0.5 text-[10px] font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
                        >
                          +{days}d
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                <input
                  type="date"
                  value={progress.revisionDate ?? ""}
                  onChange={(e) =>
                    void updateProblemProgress({
                      problemId: problem.id,
                      moduleId: problem.moduleId,
                      revisionDate: e.target.value || null,
                    })
                  }
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                />
              </div>

              <div className="flex items-center justify-between rounded-lg border border-slate-200/80 px-3 py-2 text-xs dark:border-slate-800">
                <span className="text-slate-600 dark:text-slate-300">
                  Hints Used Flag
                </span>
                <button
                  type="button"
                  onClick={() =>
                    void updateProblemProgress({
                      problemId: problem.id,
                      moduleId: problem.moduleId,
                      hintsUsed: !progress.hintsUsed,
                      hintsRevealedCount: progress.hintsUsed ? 0 : Math.max(1, progress.hintsRevealedCount),
                    })
                  }
                  className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                    progress.hintsUsed
                      ? "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300"
                      : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                  }`}
                >
                  {progress.hintsUsed ? "Yes (click to reset)" : "No"}
                </button>
              </div>

              {progress.solvedAt && (
                <p className="flex items-center gap-1.5 text-[11px] text-emerald-700 dark:text-emerald-400">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Marked solved on {formatReadableDate(progress.solvedAt.slice(0, 10))}
                </p>
              )}
            </div>
          </Card>

          {/* Personal Notes & Scratchpad */}
          <Card className="p-5">
            <form onSubmit={handleSaveNotes} className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  Personal Notes &amp; Java Scratchpad
                </h2>
                <Clock className="h-3.5 w-3.5 text-slate-400" />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Key Intuition / Mistakes to Remember
                </label>
                <textarea
                  rows={4}
                  value={noteValue}
                  onChange={(e) => setNoteDraft(e.target.value)}
                  placeholder="Write your insight, edge cases, or complexity notes..."
                  className="w-full rounded-lg border border-slate-200 bg-white p-2.5 text-xs text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Personal Java Draft / Snippet
                </label>
                <textarea
                  rows={5}
                  value={codeValue}
                  onChange={(e) => setCodeDraft(e.target.value)}
                  placeholder="// Draft your Java attempt or template here..."
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 p-2.5 font-mono text-[11px] text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              </div>

              {notesSavedMsg && (
                <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                  {notesSavedMsg}
                </p>
              )}

              <button
                type="submit"
                disabled={isSaving}
                className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#0b1f3b] via-[#153e75] to-[#1d4ed8] px-4 py-2 text-xs font-semibold text-white hover:brightness-110 disabled:opacity-50"
              >
                <Save className="h-3.5 w-3.5" />
                Save Personal Notes
              </button>
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
}
