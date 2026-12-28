"use client";

import React, { useMemo, useState } from "react";
import {
  Calendar,
  Clock,
  Edit3,
  PlusCircle,
  Target,
  Trash2,
  TrendingUp,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card, PageHeader, StatCard } from "@/components/ui/Card";
import { ChartCard } from "@/components/ui/ChartCard";
import { EmptyState } from "@/components/ui/EmptyState";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { useTracker } from "@/context/TrackerContext";
import {
  formatMinutesToHours,
  formatMonthLabel,
  formatReadableDate,
} from "@/lib/date";
import {
  getLogAccuracy,
  getLogTotalMinutes,
  getStudyMetrics,
} from "@/lib/metrics";
import { DailyStudyLog } from "@/types/tracker";

export function StudyLogView() {
  const { state, todayISO, resolvedTheme, upsertStudyLog, deleteStudyLog } =
    useTracker();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [dateInput, setDateInput] = useState<string | null>(null);
  const date = dateInput ?? todayISO;
  const [conceptMinutes, setConceptMinutes] = useState("90");
  const [numericalMinutes, setNumericalMinutes] = useState("60");
  const [pyqMinutes, setPyqMinutes] = useState("60");
  const [revisionMinutes, setRevisionMinutes] = useState("30");
  const [questionsSolved, setQuestionsSolved] = useState("20");
  const [correctAnswers, setCorrectAnswers] = useState("15");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const metrics = useMemo(
    () => getStudyMetrics(state.studyLogs, todayISO, state.settings),
    [state.studyLogs, todayISO, state.settings]
  );

  // Live preview calculations from current form inputs
  const preview = useMemo(() => {
    const c = Math.max(0, Number(conceptMinutes) || 0);
    const n = Math.max(0, Number(numericalMinutes) || 0);
    const p = Math.max(0, Number(pyqMinutes) || 0);
    const r = Math.max(0, Number(revisionMinutes) || 0);
    const solved = Math.max(0, Number(questionsSolved) || 0);
    const correct = Math.max(0, Number(correctAnswers) || 0);
    const totalMins = c + n + p + r;
    const accuracy =
      solved > 0 ? Math.round((Math.min(correct, solved) / solved) * 100) : null;
    const goalPct =
      state.settings.dailyStudyTargetMinutes > 0
        ? Math.round((totalMins / state.settings.dailyStudyTargetMinutes) * 100)
        : 0;
    return { totalMins, accuracy, goalPct };
  }, [
    conceptMinutes,
    numericalMinutes,
    pyqMinutes,
    revisionMinutes,
    questionsSolved,
    correctAnswers,
    state.settings.dailyStudyTargetMinutes,
  ]);

  const sortedLogs = useMemo(
    () =>
      [...state.studyLogs].sort((a, b) => {
        const cmp = b.date.localeCompare(a.date);
        return cmp !== 0 ? cmp : b.createdAt.localeCompare(a.createdAt);
      }),
    [state.studyLogs]
  );

  const resetForm = () => {
    setEditingId(null);
    setDateInput(null);
    setConceptMinutes(String(state.settings.conceptTargetMinutes));
    setNumericalMinutes(String(state.settings.numericalTargetMinutes));
    setPyqMinutes(String(state.settings.pyqTargetMinutes));
    setRevisionMinutes(String(state.settings.revisionTargetMinutes));
    setQuestionsSolved(String(state.settings.dailyPyqTarget));
    setCorrectAnswers("0");
    setNotes("");
    setError("");
  };

  const handleEdit = (log: DailyStudyLog) => {
    setEditingId(log.id);
    setDateInput(log.date);
    setConceptMinutes(String(log.conceptMinutes));
    setNumericalMinutes(String(log.numericalMinutes));
    setPyqMinutes(String(log.pyqMinutes));
    setRevisionMinutes(String(log.revisionMinutes));
    setQuestionsSolved(String(log.questionsSolved));
    setCorrectAnswers(String(log.correctAnswers));
    setNotes(log.notes);
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");

    if (!date) {
      setError("Please select a study date.");
      return;
    }

    const c = Number(conceptMinutes);
    const n = Number(numericalMinutes);
    const p = Number(pyqMinutes);
    const r = Number(revisionMinutes);
    const solved = Number(questionsSolved);
    const correct = Number(correctAnswers);

    if (
      [c, n, p, r, solved, correct].some(
        (v) => !Number.isFinite(v) || v < 0 || !Number.isInteger(v)
      )
    ) {
      setError("All minutes and question counts must be non-negative whole numbers.");
      return;
    }

    if (correct > solved) {
      setError("Correct answers cannot exceed total questions solved.");
      return;
    }

    if (c + n + p + r === 0 && solved === 0) {
      setError("Please enter at least some study minutes or questions solved.");
      return;
    }

    upsertStudyLog({
      id: editingId ?? undefined,
      date,
      conceptMinutes: c,
      numericalMinutes: n,
      pyqMinutes: p,
      revisionMinutes: r,
      questionsSolved: solved,
      correctAnswers: correct,
      notes: notes.trim(),
    });

    setSuccessMsg(
      editingId
        ? `Updated study log for ${formatReadableDate(date)}.`
        : `Saved study log for ${formatReadableDate(date)}.`
    );
    setEditingId(null);
    setNotes("");
    setTimeout(() => setSuccessMsg(""), 3500);
  };

  const isDark = resolvedTheme === "dark";

  return (
    <div className="space-y-6">
      <PageHeader
        title="Daily Study Log"
        description="Log concept, numerical, PYQ, and revision minutes along with daily question accuracy."
      />

      {/* Weekly & Monthly Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Weekly Study Total"
          value={formatMinutesToHours(metrics.thisWeekMinutes)}
          subtitle={`${metrics.thisWeekQuestions} PYQs solved this week`}
          icon={<Calendar className="h-5 w-5" />}
          accent="indigo"
        />
        <StatCard
          title="Monthly Study Total"
          value={formatMinutesToHours(metrics.thisMonthMinutes)}
          subtitle={`${metrics.thisMonthQuestions} PYQs solved this month`}
          icon={<Clock className="h-5 w-5" />}
          accent="blue"
        />
        <StatCard
          title="All-Time Study"
          value={`${metrics.totalHours} hrs`}
          subtitle={`${metrics.totalQuestionsSolved} total questions solved`}
          icon={<TrendingUp className="h-5 w-5" />}
          accent="emerald"
        />
        <StatCard
          title="Overall PYQ Accuracy"
          value={
            metrics.averagePyqAccuracy !== null
              ? `${metrics.averagePyqAccuracy}%`
              : "—"
          }
          subtitle={`${metrics.totalCorrectAnswers} correct / ${metrics.totalQuestionsSolved} solved`}
          icon={<Target className="h-5 w-5" />}
          accent="amber"
        />
      </div>

      {/* Form + Live Preview */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="p-5 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              {editingId ? "Edit Study Session" : "Log Study Session"}
            </h2>
            <button
              type="button"
              onClick={resetForm}
              className="text-xs font-medium text-indigo-600 hover:underline dark:text-indigo-400"
            >
              Load Default Targets
            </button>
          </div>

          {error && (
            <div className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-300">
              {error}
            </div>
          )}

          {successMsg && (
            <div className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
              {successMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Study Date
                </label>
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDateInput(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Concept Study (minutes)
                </label>
                <input
                  type="number"
                  min={0}
                  step={1}
                  required
                  value={conceptMinutes}
                  onChange={(e) => setConceptMinutes(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Numerical Practice (minutes)
                </label>
                <input
                  type="number"
                  min={0}
                  step={1}
                  required
                  value={numericalMinutes}
                  onChange={(e) => setNumericalMinutes(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                  PYQ Practice (minutes)
                </label>
                <input
                  type="number"
                  min={0}
                  step={1}
                  required
                  value={pyqMinutes}
                  onChange={(e) => setPyqMinutes(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Revision / Error Notebook (minutes)
                </label>
                <input
                  type="number"
                  min={0}
                  step={1}
                  required
                  value={revisionMinutes}
                  onChange={(e) => setRevisionMinutes(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Questions Solved
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={1}
                    required
                    value={questionsSolved}
                    onChange={(e) => setQuestionsSolved(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Correct Answers
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={1}
                    required
                    value={correctAnswers}
                    onChange={(e) => setCorrectAnswers(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                Session Notes
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Topics covered, tricky PYQs, mistakes to revise..."
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
            </div>

            {/* Live Auto-Calculation Preview */}
            <div className="rounded-xl border border-indigo-200/80 bg-indigo-50/50 p-3.5 dark:border-indigo-900/60 dark:bg-indigo-950/30">
              <div className="grid grid-cols-3 gap-3 text-center">
                <div>
                  <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    Total Study Time
                  </p>
                  <p className="mt-0.5 text-sm font-bold text-slate-900 dark:text-slate-100">
                    {formatMinutesToHours(preview.totalMins)} ({preview.totalMins}m)
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    PYQ Accuracy
                  </p>
                  <p className="mt-0.5 text-sm font-bold text-emerald-700 dark:text-emerald-400">
                    {preview.accuracy !== null ? `${preview.accuracy}%` : "—"}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    Daily Goal
                  </p>
                  <p className="mt-0.5 text-sm font-bold text-indigo-700 dark:text-indigo-300">
                    {preview.goalPct}%
                  </p>
                </div>
              </div>
              <div className="mt-2.5">
                <ProgressBar value={preview.goalPct} heightClass="h-1.5" />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
              >
                <PlusCircle className="h-4 w-4" />
                {editingId ? "Update Study Log" : "Save Study Log"}
              </button>
              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  Cancel Edit
                </button>
              )}
            </div>
          </form>
        </Card>

        {/* Chart + Monthly Breakdown */}
        <div className="space-y-6 lg:col-span-5">
          <ChartCard
            title="7-Day Study Breakdown"
            subtitle="Hours spent per category"
            height={230}
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={metrics.weeklyChartData}
                margin={{ top: 6, right: 8, left: -18, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke={isDark ? "#1f2937" : "#e2e8f0"}
                  vertical={false}
                />
                <XAxis
                  dataKey="label"
                  tick={{ fill: isDark ? "#94a3b8" : "#64748b", fontSize: 11 }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: isDark ? "#94a3b8" : "#64748b", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  unit="h"
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: isDark ? "#0f172a" : "#ffffff",
                    borderColor: isDark ? "#334155" : "#e2e8f0",
                    borderRadius: "0.75rem",
                    fontSize: "12px",
                  }}
                />
                <Legend wrapperStyle={{ fontSize: "11px" }} />
                <Bar dataKey="conceptHrs" name="Concept" stackId="a" fill="#4f46e5" />
                <Bar dataKey="numericalHrs" name="Numerical" stackId="a" fill="#0ea5e9" />
                <Bar dataKey="pyqHrs" name="PYQ" stackId="a" fill="#10b981" />
                <Bar
                  dataKey="revisionHrs"
                  name="Revision"
                  stackId="a"
                  fill="#f59e0b"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          <Card className="p-4 sm:p-5">
            <h2 className="mb-3 text-sm font-semibold text-slate-900 dark:text-slate-100">
              Monthly Study Totals
            </h2>
            {metrics.monthlyBreakdown.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                No study sessions logged yet.
              </p>
            ) : (
              <div className="space-y-2">
                {metrics.monthlyBreakdown.map((m) => {
                  const acc =
                    m.questionsSolved > 0
                      ? Math.round((m.correctAnswers / m.questionsSolved) * 100)
                      : null;
                  return (
                    <div
                      key={m.monthKey}
                      className="flex items-center justify-between rounded-lg border border-slate-200/80 bg-slate-50/70 px-3 py-2 text-xs dark:border-slate-800 dark:bg-slate-800/40"
                    >
                      <div>
                        <p className="font-semibold text-slate-900 dark:text-slate-100">
                          {formatMonthLabel(m.monthKey)}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          {m.daysLogged} active days
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-indigo-600 dark:text-indigo-400">
                          {m.totalHours} hrs
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          {m.questionsSolved} Qs
                          {acc !== null ? ` · ${acc}% acc` : ""}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        </div>
      </div>

      {/* Logged Sessions History */}
      <Card className="p-4 sm:p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Study Log History ({sortedLogs.length})
          </h2>
        </div>

        {sortedLogs.length === 0 ? (
          <EmptyState
            icon={<Clock className="h-5 w-5" />}
            title="No study logs recorded yet"
            description="Log your first daily study session above to track hours, streaks, and PYQ accuracy."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800 dark:text-slate-400">
                  <th className="py-2.5 pr-3 font-medium">Date</th>
                  <th className="px-3 py-2.5 font-medium">Breakdown (C / N / P / R)</th>
                  <th className="px-3 py-2.5 font-medium">Total Time</th>
                  <th className="px-3 py-2.5 font-medium">Daily Goal</th>
                  <th className="px-3 py-2.5 font-medium">PYQs & Accuracy</th>
                  <th className="px-3 py-2.5 font-medium">Notes</th>
                  <th className="py-2.5 pl-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800">
                {sortedLogs.map((log) => {
                  const totalMins = getLogTotalMinutes(log);
                  const acc = getLogAccuracy(log);
                  const goalPct =
                    state.settings.dailyStudyTargetMinutes > 0
                      ? Math.round(
                          (totalMins / state.settings.dailyStudyTargetMinutes) * 100
                        )
                      : 0;
                  return (
                    <tr
                      key={log.id}
                      className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30"
                    >
                      <td className="py-3 pr-3 font-semibold text-slate-900 dark:text-slate-100">
                        {formatReadableDate(log.date)}
                      </td>
                      <td className="px-3 py-3 tabular-nums text-slate-600 dark:text-slate-300">
                        {log.conceptMinutes}m / {log.numericalMinutes}m /{" "}
                        {log.pyqMinutes}m / {log.revisionMinutes}m
                      </td>
                      <td className="px-3 py-3 font-semibold text-slate-900 dark:text-slate-100">
                        {formatMinutesToHours(totalMins)}
                      </td>
                      <td className="px-3 py-3">
                        <span
                          className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                            goalPct >= 100
                              ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                              : "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300"
                          }`}
                        >
                          {goalPct}%
                        </span>
                      </td>
                      <td className="px-3 py-3 tabular-nums text-slate-700 dark:text-slate-300">
                        {log.correctAnswers}/{log.questionsSolved}
                        {acc !== null ? ` (${acc}%)` : ""}
                      </td>
                      <td className="max-w-xs truncate px-3 py-3 text-slate-500 dark:text-slate-400">
                        {log.notes || "—"}
                      </td>
                      <td className="py-3 pl-3 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleEdit(log)}
                            className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-indigo-600 dark:text-slate-400 dark:hover:bg-slate-800"
                            aria-label={`Edit log for ${log.date}`}
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteStudyLog(log.id)}
                            className="rounded-md p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600 dark:text-slate-400 dark:hover:bg-rose-950/50"
                            aria-label={`Delete log for ${log.date}`}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
