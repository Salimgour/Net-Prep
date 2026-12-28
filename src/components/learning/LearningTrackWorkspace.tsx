"use client";

import { Code2, Compass, Database, ListFilter } from "lucide-react";
import React, { useState } from "react";
import { useLearningWorkspace } from "@/components/learning/LearningWorkspaceContext";
import { ProblemListPanel } from "@/components/learning/ProblemListPanel";
import { TrackDashboardPanel } from "@/components/learning/TrackDashboardPanel";
import { PageHeader } from "@/components/ui/Card";

type WorkspaceTab = "overview" | "problems";

export function LearningTrackWorkspace() {
  const { payload, saveError } = useLearningWorkspace();
  const [activeTab, setActiveTab] = useState<WorkspaceTab>("overview");
  const [selectedModuleId, setSelectedModuleId] = useState<string>("All");

  const handleJumpToModule = (moduleId: string) => {
    setSelectedModuleId(moduleId);
    setActiveTab("problems");
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={payload.track.title}
        description={payload.track.subtitle}
        actions={
          <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-slate-900">
            <button
              type="button"
              onClick={() => setActiveTab("overview")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                activeTab === "overview"
                  ? "bg-gradient-to-r from-[#0b1f3b] to-[#1d4ed8] text-white"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-300"
              }`}
            >
              <Compass className="h-3.5 w-3.5" />
              Overview &amp; Guidance
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("problems")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                activeTab === "problems"
                  ? "bg-gradient-to-r from-[#0b1f3b] to-[#1d4ed8] text-white"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-300"
              }`}
            >
              <ListFilter className="h-3.5 w-3.5" />
              Roadmap ({payload.problems.length})
            </button>
          </div>
        }
      />

      {payload.migrationsPending && (
        <div className="rounded-xl border border-amber-300 bg-amber-50/90 p-4 text-xs text-amber-950 dark:border-amber-800/70 dark:bg-amber-950/35 dark:text-amber-100 flex items-start gap-3">
          <Database className="h-4 w-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
          <div className="space-y-1">
            <p className="font-semibold">
              Supabase Learning Tables Not Seeded Yet
            </p>
            <p>
              Run{" "}
              <code className="font-mono font-semibold">
                supabase/migrations/0003_learning_platform_schema.sql
              </code>{" "}
              and{" "}
              <code className="font-mono font-semibold">
                supabase/migrations/0004_seed_java_dsa_100.sql
              </code>{" "}
              in your Supabase SQL Editor so personal progress, notes, and study
              sessions persist across logins. The full {payload.problems.length}-problem Java
              roadmap is previewable now.
            </p>
          </div>
        </div>
      )}

      {saveError && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-800 dark:border-rose-800 dark:bg-rose-950/50 dark:text-rose-200">
          {saveError}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
        <span className="inline-flex items-center gap-1 rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 font-semibold text-blue-900 dark:border-blue-800 dark:bg-blue-950/50 dark:text-blue-200">
          <Code2 className="h-3.5 w-3.5" />
          Primary Language: {payload.track.primaryLanguage}
        </span>
        <span className="rounded-full border border-slate-200 bg-white px-2.5 py-0.5 dark:border-slate-700 dark:bg-slate-900">
          {payload.modules.length} Structured Modules
        </span>
        <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 font-medium text-amber-900 dark:border-amber-800/70 dark:bg-amber-950/40 dark:text-amber-300">
          Separate from UGC NET CS &amp; JRF Roadmap
        </span>
      </div>

      {activeTab === "overview" ? (
        <TrackDashboardPanel onSelectModule={handleJumpToModule} />
      ) : (
        <ProblemListPanel
          selectedModuleId={selectedModuleId}
          onSelectModuleId={setSelectedModuleId}
        />
      )}
    </div>
  );
}
