"use client";

import {
  AlertTriangle,
  CalendarPlus,
  CheckCircle2,
  CloudUpload,
  Copy,
  Loader2,
  Sparkles,
  X,
} from "lucide-react";
import React, { useState } from "react";
import { useTracker } from "@/context/TrackerContext";

export function OnboardingAndMigrationBanner() {
  const {
    defaultTemplate,
    needsRoadmapSetup,
    copyDefaultRoadmap,
    createCustomRoadmap,
    legacyLocalData,
    legacyAlreadyMigrated,
    migrationPromptDismissed,
    dismissMigrationPrompt,
    migrateLocalData,
  } = useTracker();

  const [copyLoading, setCopyLoading] = useState(false);
  const [customOpen, setCustomOpen] = useState(false);
  const [customTitle, setCustomTitle] = useState("My Custom NET CS 2027 Plan");
  const [customStart, setCustomStart] = useState("2027-01-01");
  const [customEnd, setCustomEnd] = useState("2027-06-30");
  const [customLoading, setCustomLoading] = useState(false);
  const [setupError, setSetupError] = useState<string | null>(null);

  const [migrating, setMigrating] = useState(false);
  const [migrationError, setMigrationError] = useState<string | null>(null);
  const [migrationSuccess, setMigrationSuccess] = useState<string | null>(null);
  const [conflictCounts, setConflictCounts] = useState<{
    roadmapTopicsCompleted: number;
    studyLogs: number;
    mockTests: number;
    revisions: number;
    numericals: number;
  } | null>(null);

  const showLegacyOffer =
    legacyLocalData.hasData &&
    !legacyAlreadyMigrated &&
    !migrationPromptDismissed;

  if (!needsRoadmapSetup && !showLegacyOffer && !migrationSuccess) {
    return null;
  }

  async function handleCopyDefault() {
    setSetupError(null);
    setCopyLoading(true);
    try {
      await copyDefaultRoadmap();
    } catch (err) {
      setSetupError(
        err instanceof Error ? err.message : "Failed to copy default roadmap."
      );
    } finally {
      setCopyLoading(false);
    }
  }

  async function handleCreateCustom(e: React.FormEvent) {
    e.preventDefault();
    if (!customTitle.trim()) {
      setSetupError("Please enter a title for your custom roadmap.");
      return;
    }
    setSetupError(null);
    setCustomLoading(true);
    try {
      await createCustomRoadmap({
        title: customTitle.trim(),
        startDate: customStart,
        endDate: customEnd,
      });
      setCustomOpen(false);
    } catch (err) {
      setSetupError(
        err instanceof Error ? err.message : "Failed to create custom roadmap."
      );
    } finally {
      setCustomLoading(false);
    }
  }

  async function handleStartMigration(
    forcedMode?: "merge" | "overwrite"
  ) {
    setMigrationError(null);
    setMigrating(true);
    try {
      const res = await migrateLocalData(forcedMode, true);
      if (!res.ok) {
        setMigrationError(res.error || "Migration failed.");
      } else if (res.requiresConfirmation && res.existingCloudCounts) {
        setConflictCounts(res.existingCloudCounts);
      } else {
        setConflictCounts(null);
        setMigrationSuccess(
          "Your browser progress has been safely imported into your private cloud workspace. Your local browser records remain preserved."
        );
      }
    } catch (err) {
      setMigrationError(
        err instanceof Error ? err.message : "Migration failed."
      );
    } finally {
      setMigrating(false);
    }
  }

  return (
    <div className="mb-6 space-y-4">
      {/* Migration Success Notice */}
      {migrationSuccess && (
        <div className="rounded-xl border border-emerald-200 dark:border-emerald-800/80 bg-emerald-50 dark:bg-emerald-950/40 p-4 flex items-start justify-between gap-3">
          <div className="flex items-start gap-2.5 text-sm text-emerald-900 dark:text-emerald-200">
            <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-400" />
            <p>{migrationSuccess}</p>
          </div>
          <button
            type="button"
            onClick={() => setMigrationSuccess(null)}
            className="text-emerald-700 dark:text-emerald-300 hover:opacity-75"
            aria-label="Close message"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Existing localStorage Safe Migration Offer */}
      {showLegacyOffer && legacyLocalData.summary && (
        <div className="rounded-2xl border border-amber-300/80 dark:border-amber-800/80 bg-amber-50/90 dark:bg-amber-950/30 p-5 shadow-xs space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="h-10 w-10 rounded-xl bg-amber-500/15 text-amber-700 dark:text-amber-300 flex items-center justify-center shrink-0">
                <CloudUpload className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
                  Existing Local Study Progress Detected
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-0.5">
                  Import your saved browser tracker data into your private Supabase account without losing existing progress. Local data stays preserved on this device.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={dismissMigrationPrompt}
              className="rounded-lg p-1.5 text-slate-500 hover:bg-amber-200/40 dark:hover:bg-amber-900/40"
              aria-label="Dismiss import prompt"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="flex flex-wrap gap-2 text-xs">
            <span className="rounded-lg bg-white/80 dark:bg-slate-900/80 border border-amber-200/70 dark:border-amber-800/60 px-2.5 py-1 font-medium">
              {legacyLocalData.summary.roadmapEntriesCount} roadmap days tracked
            </span>
            <span className="rounded-lg bg-white/80 dark:bg-slate-900/80 border border-amber-200/70 dark:border-amber-800/60 px-2.5 py-1 font-medium">
              {legacyLocalData.summary.studyLogsCount} study logs
            </span>
            <span className="rounded-lg bg-white/80 dark:bg-slate-900/80 border border-amber-200/70 dark:border-amber-800/60 px-2.5 py-1 font-medium">
              {legacyLocalData.summary.numericalEntriesCount} numericals
            </span>
            <span className="rounded-lg bg-white/80 dark:bg-slate-900/80 border border-amber-200/70 dark:border-amber-800/60 px-2.5 py-1 font-medium">
              {legacyLocalData.summary.mockTestsCount} mock tests
            </span>
            <span className="rounded-lg bg-white/80 dark:bg-slate-900/80 border border-amber-200/70 dark:border-amber-800/60 px-2.5 py-1 font-medium">
              {legacyLocalData.summary.revisionsCount} revisions
            </span>
          </div>

          {migrationError && (
            <p className="text-xs font-medium text-rose-700 dark:text-rose-300">
              {migrationError}
            </p>
          )}

          {conflictCounts ? (
            <div className="rounded-xl border border-amber-400/70 dark:border-amber-700 bg-white dark:bg-slate-900 p-4 space-y-3">
              <div className="flex items-start gap-2 text-xs text-amber-900 dark:text-amber-200">
                <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-amber-600" />
                <div>
                  <p className="font-semibold">
                    Your cloud account already has saved progress ({conflictCounts.roadmapTopicsCompleted} roadmap topics, {conflictCounts.studyLogs} study logs, {conflictCounts.mockTests} mock tests).
                  </p>
                  <p className="mt-0.5 text-slate-600 dark:text-slate-400">
                    Choose how to proceed — we never overwrite cloud records without your confirmation:
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={migrating}
                  onClick={() => handleStartMigration("merge")}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white px-3.5 py-2 text-xs font-semibold disabled:opacity-50"
                >
                  {migrating && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  Merge Safely (Keep Existing Cloud Records & Skip Duplicates)
                </button>
                <button
                  type="button"
                  disabled={migrating}
                  onClick={() => handleStartMigration("overwrite")}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/50 px-3.5 py-2 text-xs font-semibold disabled:opacity-50"
                >
                  Replace Cloud With Local Backup
                </button>
                <button
                  type="button"
                  disabled={migrating}
                  onClick={() => setConflictCounts(null)}
                  className="rounded-lg px-3 py-2 text-xs font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                disabled={migrating}
                onClick={() => handleStartMigration()}
                className="inline-flex items-center gap-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white px-4 py-2 text-xs sm:text-sm font-semibold transition-colors disabled:opacity-50"
              >
                {migrating ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <CloudUpload className="h-4 w-4" />
                )}
                Import Saved Progress to My Account
              </button>
              <button
                type="button"
                disabled={migrating}
                onClick={dismissMigrationPrompt}
                className="rounded-xl border border-amber-300 dark:border-amber-800 px-3.5 py-2 text-xs sm:text-sm font-medium text-amber-900 dark:text-amber-200 hover:bg-amber-100/70 dark:hover:bg-amber-900/30"
              >
                Later
              </button>
            </div>
          )}
        </div>
      )}

      {/* First-Time Roadmap Onboarding */}
      {needsRoadmapSetup && (
        <div className="rounded-2xl border border-blue-200/90 dark:border-blue-900/80 bg-gradient-to-br from-blue-50/85 via-white to-amber-50/35 dark:from-blue-950/35 dark:via-[#0f172a] dark:to-amber-950/15 p-5 sm:p-6 shadow-xs space-y-5">
          <div className="flex items-start gap-3">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-[#0b1f3b] via-[#153e75] to-[#1d4ed8] text-amber-300 flex items-center justify-center shrink-0 ring-1 ring-amber-400/30">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">
                Welcome to PrepOrbit — Choose Your Study Roadmap
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-0.5">
                Copy the curated 181-day UGC NET CS Paper 2 template into your private account (reschedule, edit, or delete any topic freely without affecting others), or build a custom schedule from scratch.
              </p>
            </div>
          </div>

          {setupError && (
            <p className="text-xs font-medium text-rose-600 dark:text-rose-400">
              {setupError}
            </p>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-xl border border-blue-200/90 dark:border-blue-800/80 bg-white dark:bg-slate-900 p-4 flex flex-col justify-between gap-4">
              <div>
                <span className="inline-flex items-center gap-1 rounded-full border border-amber-300/80 bg-amber-50 dark:border-amber-700/70 dark:bg-amber-950/50 text-amber-900 dark:text-amber-300 px-2.5 py-0.5 text-[11px] font-semibold">
                  Recommended · {defaultTemplate.topicCount} Days
                </span>
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 mt-2">
                  {defaultTemplate.title}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  {defaultTemplate.description}
                </p>
              </div>
              <button
                type="button"
                disabled={copyLoading || customLoading}
                onClick={handleCopyDefault}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0b1f3b] via-[#153e75] to-[#1d4ed8] hover:brightness-110 text-white px-4 py-2.5 text-sm font-semibold transition-all disabled:opacity-50"
              >
                {copyLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
                Copy Default Jan–Jun 2027 Roadmap
              </button>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-col justify-between gap-4">
              <div>
                <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 px-2.5 py-0.5 text-[11px] font-semibold">
                  Build From Scratch
                </span>
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 mt-2">
                  Create Custom Study Roadmap
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Define your own date range and manually add, organize, and track your chosen CS topics.
                </p>
              </div>

              {customOpen ? (
                <form onSubmit={handleCreateCustom} className="space-y-3">
                  <input
                    type="text"
                    required
                    value={customTitle}
                    onChange={(e) => setCustomTitle(e.target.value)}
                    placeholder="Roadmap title"
                    className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs outline-none focus:border-indigo-500"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="date"
                      value={customStart}
                      onChange={(e) => setCustomStart(e.target.value)}
                      className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2.5 py-1.5 text-xs"
                    />
                    <input
                      type="date"
                      value={customEnd}
                      onChange={(e) => setCustomEnd(e.target.value)}
                      className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2.5 py-1.5 text-xs"
                    />
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="submit"
                      disabled={customLoading}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-slate-900 dark:bg-indigo-600 text-white px-3 py-2 text-xs font-semibold"
                    >
                      {customLoading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                      Create Roadmap
                    </button>
                    <button
                      type="button"
                      onClick={() => setCustomOpen(false)}
                      className="rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-medium"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <button
                  type="button"
                  disabled={copyLoading}
                  onClick={() => setCustomOpen(true)}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 px-4 py-2.5 text-sm font-semibold text-slate-800 dark:text-slate-100 transition-colors"
                >
                  <CalendarPlus className="h-4 w-4" />
                  Create Custom Roadmap
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
