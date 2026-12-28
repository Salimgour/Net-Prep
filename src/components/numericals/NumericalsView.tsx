"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Calculator,
  CheckCircle2,
  Flame,
  Minus,
  Plus,
  PlusCircle,
  Search,
  Trash2,
} from "lucide-react";
import { NumericalStatusBadge, SubjectBadge } from "@/components/ui/Badge";
import { Card, PageHeader, StatCard } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Modal } from "@/components/ui/Modal";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { CORE_NUMERICAL_TOPICS } from "@/data/numericals";
import { SUBJECT_NAMES } from "@/data/subjects";
import { useTracker } from "@/context/TrackerContext";
import { formatShortDate } from "@/lib/date";
import {
  NumericalPracticeStatus,
  SubjectName,
} from "@/types/tracker";

const STATUS_OPTIONS: NumericalPracticeStatus[] = [
  "Not Started",
  "Practicing",
  "Strong",
];

export function NumericalsView() {
  const {
    state,
    updateNumericalProgress,
    incrementNumericalCount,
    addCustomNumericalTopic,
    deleteCustomNumericalTopic,
  } = useTracker();

  const [subjectFilter, setSubjectFilter] = useState<SubjectName | "all">("all");
  const [statusFilter, setStatusFilter] = useState<
    NumericalPracticeStatus | "all"
  >("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [addModalOpen, setAddModalOpen] = useState(false);

  // Add custom numerical topic form
  const [newSubject, setNewSubject] = useState<SubjectName>("DBMS");
  const [newTopic, setNewTopic] = useState("");
  const [newFocus, setNewFocus] = useState("");
  const [formError, setFormError] = useState("");

  const allTopics = useMemo(
    () => [...CORE_NUMERICAL_TOPICS, ...state.customNumericalTopics],
    [state.customNumericalTopics]
  );

  const summary = useMemo(() => {
    let strong = 0;
    let practicing = 0;
    let notStarted = 0;
    let totalQuestions = 0;

    for (const topic of allTopics) {
      const prog = state.numericalProgress[topic.id];
      const status = prog?.status ?? "Not Started";
      if (status === "Strong") strong++;
      else if (status === "Practicing") practicing++;
      else notStarted++;
      totalQuestions += prog?.questionsPracticed ?? 0;
    }

    const total = allTopics.length;
    const masteryPct = total > 0 ? Math.round((strong / total) * 100) : 0;

    return {
      total,
      strong,
      practicing,
      notStarted,
      totalQuestions,
      masteryPct,
    };
  }, [allTopics, state.numericalProgress]);

  const filteredTopics = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allTopics.filter((item) => {
      if (subjectFilter !== "all" && item.subject !== subjectFilter)
        return false;
      const status = state.numericalProgress[item.id]?.status ?? "Not Started";
      if (statusFilter !== "all" && status !== statusFilter) return false;
      if (q) {
        const hay = `${item.topic} ${item.subject} ${item.focusAreas}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [
    allTopics,
    subjectFilter,
    statusFilter,
    searchQuery,
    state.numericalProgress,
  ]);

  const handleAddCustom = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    if (!newTopic.trim()) {
      setFormError("Topic name is required.");
      return;
    }
    addCustomNumericalTopic({
      subject: newSubject,
      topic: newTopic.trim(),
      focusAreas: newFocus.trim() || "Custom numerical practice area",
      linkedRoadmapIds: [],
    });
    setNewTopic("");
    setNewFocus("");
    setAddModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Numerical Practice Tracker"
        description="Master high-weightage UGC NET CS numerical topics, track drill volume, and elevate areas to Strong."
        actions={
          <button
            type="button"
            onClick={() => setAddModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
          >
            <PlusCircle className="h-4 w-4" />
            Add Numerical Topic
          </button>
        }
      />

      {/* Summary Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card className="p-4 sm:p-5">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Strong Mastery
          </p>
          <p className="mt-1.5 text-2xl font-bold text-slate-900 dark:text-slate-50">
            {summary.strong} / {summary.total}
          </p>
          <div className="mt-2.5">
            <ProgressBar
              value={summary.masteryPct}
              colorClass="bg-emerald-600 dark:bg-emerald-500"
            />
          </div>
        </Card>

        <StatCard
          title="Practicing"
          value={summary.practicing}
          subtitle={`${summary.notStarted} not started yet`}
          icon={<Flame className="h-5 w-5" />}
          accent="blue"
        />

        <StatCard
          title="Questions Practiced"
          value={summary.totalQuestions}
          subtitle="Total numerical drills recorded"
          icon={<Calculator className="h-5 w-5" />}
          accent="indigo"
        />

        <StatCard
          title="Mastery Rate"
          value={`${summary.masteryPct}%`}
          subtitle="Topics marked Strong"
          icon={<CheckCircle2 className="h-5 w-5" />}
          accent="emerald"
        />
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search numerical topic or formula..."
              className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-xs text-slate-800 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
          </div>

          <select
            aria-label="Filter numericals by subject"
            value={subjectFilter}
            onChange={(e) =>
              setSubjectFilter(e.target.value as SubjectName | "all")
            }
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          >
            <option value="all">All Subjects</option>
            {SUBJECT_NAMES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter numericals by status"
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(
                e.target.value as NumericalPracticeStatus | "all"
              )
            }
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          >
            <option value="all">All Statuses</option>
            {STATUS_OPTIONS.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>
      </Card>

      {/* Numerical Topics List */}
      {filteredTopics.length === 0 ? (
        <EmptyState
          icon={<Calculator className="h-5 w-5" />}
          title="No numerical topics match filters"
          description="Try resetting your subject, status, or search filter."
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {filteredTopics.map((topic) => {
            const progress = state.numericalProgress[topic.id] ?? {
              status: "Not Started" as NumericalPracticeStatus,
              questionsPracticed: 0,
            };

            return (
              <Card key={topic.id} className="flex flex-col justify-between p-4">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <SubjectBadge subject={topic.subject} />
                      <NumericalStatusBadge status={progress.status} />
                    </div>
                    {topic.isCustom && (
                      <button
                        type="button"
                        onClick={() => deleteCustomNumericalTopic(topic.id)}
                        className="rounded-md p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/50"
                        aria-label={`Delete custom topic ${topic.topic}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>

                  <h3 className="mt-2.5 text-sm font-bold text-slate-900 dark:text-slate-100">
                    {topic.topic}
                  </h3>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    {topic.focusAreas}
                  </p>

                  {topic.linkedRoadmapIds.length > 0 && (
                    <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                      <span>Roadmap:</span>
                      {topic.linkedRoadmapIds.map((rid) => (
                        <Link
                          key={rid}
                          href={`/roadmap?month=${rid.slice(0, 7)}`}
                          className="rounded bg-slate-100 px-1.5 py-0.5 font-medium text-indigo-600 hover:underline dark:bg-slate-800 dark:text-indigo-400"
                        >
                          {formatShortDate(rid)}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>

                {/* Status Selector + Question Counter */}
                <div className="mt-4 space-y-3 border-t border-slate-200/70 pt-3 dark:border-slate-800">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                      Proficiency:
                    </span>
                    <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 dark:border-slate-700 dark:bg-slate-800/70">
                      {STATUS_OPTIONS.map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() =>
                            updateNumericalProgress(topic.id, { status: st })
                          }
                          className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors ${
                            progress.status === st
                              ? st === "Strong"
                                ? "bg-emerald-600 text-white"
                                : st === "Practicing"
                                  ? "bg-blue-600 text-white"
                                  : "bg-slate-700 text-white dark:bg-slate-600"
                              : "text-slate-600 hover:text-slate-900 dark:text-slate-300"
                          }`}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                        Questions:
                      </span>
                      <input
                        type="number"
                        min={0}
                        aria-label={`Practice question count for ${topic.topic}`}
                        value={progress.questionsPracticed}
                        onChange={(e) => {
                          const val = Math.max(0, parseInt(e.target.value, 10) || 0);
                          updateNumericalProgress(topic.id, {
                            questionsPracticed: val,
                          });
                        }}
                        className="w-20 rounded-md border border-slate-200 bg-white px-2 py-1 text-center text-xs font-semibold tabular-nums text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                      />
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => incrementNumericalCount(topic.id, -1)}
                        className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                        aria-label="Decrement by 1"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      {[1, 5, 10].map((inc) => (
                        <button
                          key={inc}
                          type="button"
                          onClick={() => incrementNumericalCount(topic.id, inc)}
                          className="inline-flex h-7 items-center gap-0.5 rounded-md border border-indigo-200 bg-indigo-50 px-2 text-[11px] font-semibold text-indigo-700 hover:bg-indigo-100 dark:border-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300"
                        >
                          <Plus className="h-3 w-3" />
                          {inc}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Add Custom Topic Modal */}
      <Modal
        open={addModalOpen}
        title="Add Custom Numerical Topic"
        onClose={() => setAddModalOpen(false)}
      >
        <form onSubmit={handleAddCustom} className="space-y-4">
          {formError && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-300">
              {formError}
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
              Subject
            </label>
            <select
              value={newSubject}
              onChange={(e) => setNewSubject(e.target.value as SubjectName)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            >
              {SUBJECT_NAMES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
              Topic Name
            </label>
            <input
              type="text"
              required
              value={newTopic}
              onChange={(e) => setNewTopic(e.target.value)}
              placeholder="e.g., B+ Tree Deletion & Order Calculations"
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
              Focus Areas / Formulas
            </label>
            <textarea
              rows={2}
              value={newFocus}
              onChange={(e) => setNewFocus(e.target.value)}
              placeholder="Key formula types or common traps..."
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setAddModalOpen(false)}
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-indigo-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              Add Topic
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
