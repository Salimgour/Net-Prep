"use client";

import React, { useMemo, useState } from "react";
import {
  Award,
  ClipboardCheck,
  Edit3,
  PlusCircle,
  RotateCcw,
  Target,
  Trash2,
  TrendingUp,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card, PageHeader, StatCard } from "@/components/ui/Card";
import { ChartCard } from "@/components/ui/ChartCard";
import { EmptyState } from "@/components/ui/EmptyState";
import { SUBJECT_NAMES } from "@/data/subjects";
import { useTracker } from "@/context/TrackerContext";
import { addDaysISO, formatReadableDate } from "@/lib/date";
import { getMockTestStats } from "@/lib/metrics";
import { MockTestEntry, SubjectName } from "@/types/tracker";

const PAPER_PRESETS = [
  "Paper 2 CS (Full Mock)",
  "Paper 1 (General Aptitude)",
  "DBMS + OS Mock",
  "CN + DSA Mock",
  "Discrete Math + TOC Mock",
  "DBMS + OS + CN Mock",
  "DSA + Discrete + TOC Mock",
  "Compiler + COA + Remaining Mock",
  ...SUBJECT_NAMES,
];

export function MockTestsView() {
  const {
    state,
    todayISO,
    resolvedTheme,
    addMockTest,
    updateMockTest,
    deleteMockTest,
    addRevisionItem,
  } = useTracker();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [testName, setTestName] = useState("");
  const [dateInput, setDateInput] = useState<string | null>(null);
  const date = dateInput ?? todayISO;
  const [paperOrSubject, setPaperOrSubject] = useState("Paper 2 CS (Full Mock)");
  const [marksObtained, setMarksObtained] = useState("");
  const [totalMarks, setTotalMarks] = useState("100");
  const [questionsAttempted, setQuestionsAttempted] = useState("50");
  const [correctAnswers, setCorrectAnswers] = useState("");
  const [incorrectAnswers, setIncorrectAnswers] = useState("");
  const [weakTopicsInput, setWeakTopicsInput] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");

  const stats = useMemo(
    () => getMockTestStats(state.mockTests, todayISO),
    [state.mockTests, todayISO]
  );

  const sortedTests = useMemo(
    () =>
      [...state.mockTests].sort((a, b) => {
        const cmp = b.date.localeCompare(a.date);
        return cmp !== 0 ? cmp : b.createdAt.localeCompare(a.createdAt);
      }),
    [state.mockTests]
  );

  const resetForm = () => {
    setEditingId(null);
    setTestName("");
    setDateInput(null);
    setPaperOrSubject("Paper 2 CS (Full Mock)");
    setMarksObtained("");
    setTotalMarks("100");
    setQuestionsAttempted("50");
    setCorrectAnswers("");
    setIncorrectAnswers("");
    setWeakTopicsInput("");
    setNotes("");
    setError("");
  };

  const handleEdit = (entry: MockTestEntry) => {
    setEditingId(entry.id);
    setTestName(entry.testName);
    setDateInput(entry.date);
    setPaperOrSubject(entry.paperOrSubject);
    setMarksObtained(String(entry.marksObtained));
    setTotalMarks(String(entry.totalMarks));
    setQuestionsAttempted(String(entry.questionsAttempted));
    setCorrectAnswers(String(entry.correctAnswers));
    setIncorrectAnswers(String(entry.incorrectAnswers));
    setWeakTopicsInput(entry.weakTopics.join(", "));
    setNotes(entry.notes ?? "");
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setFeedback("");

    if (!testName.trim()) {
      setError("Please enter a test name.");
      return;
    }
    if (!date) {
      setError("Please select a test date.");
      return;
    }

    const marks = Number(marksObtained);
    const total = Number(totalMarks);
    const attempted = Number(questionsAttempted);
    const correct = Number(correctAnswers);
    const incorrect = Number(incorrectAnswers);

    if (!Number.isFinite(total) || total <= 0) {
      setError("Total marks must be greater than 0.");
      return;
    }
    if (!Number.isFinite(marks) || marks < 0 || marks > total) {
      setError("Marks obtained must be between 0 and total marks.");
      return;
    }
    if (
      [attempted, correct, incorrect].some(
        (v) => !Number.isFinite(v) || v < 0 || !Number.isInteger(v)
      )
    ) {
      setError("Question counts must be non-negative whole numbers.");
      return;
    }
    if (correct + incorrect > attempted) {
      setError("Correct + Incorrect answers cannot exceed Questions Attempted.");
      return;
    }

    const weakTopics = weakTopicsInput
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const payload = {
      testName: testName.trim(),
      date,
      paperOrSubject: paperOrSubject.trim() || "Paper 2 CS (Full Mock)",
      marksObtained: marks,
      totalMarks: total,
      questionsAttempted: attempted,
      correctAnswers: correct,
      incorrectAnswers: incorrect,
      weakTopics,
      notes: notes.trim(),
    };

    if (editingId) {
      updateMockTest(editingId, payload);
      setFeedback(`Updated "${payload.testName}".`);
    } else {
      addMockTest(payload);
      setFeedback(`Added "${payload.testName}" to Mock Tests.`);
    }

    resetForm();
    setTimeout(() => setFeedback(""), 3500);
  };

  const handleQuickScheduleWeak = (topic: string) => {
    const due = todayISO ? addDaysISO(todayISO, 2) : "2027-01-31";
    const matchedSubject = SUBJECT_NAMES.find((s) =>
      topic.toLowerCase().includes(s.toLowerCase())
    );
    addRevisionItem({
      topic,
      subject: (matchedSubject ?? "Mixed / General") as SubjectName | "Mixed / General",
      scheduledDate: due,
      priority: "High",
      notes: "Flagged as weak topic in Mock Test analysis",
    });
    setFeedback(`Scheduled weak topic "${topic}" in Revision Manager for ${due}.`);
    setTimeout(() => setFeedback(""), 3500);
  };

  const isDark = resolvedTheme === "dark";

  return (
    <div className="space-y-6">
      <PageHeader
        title="Mock Tests & Score Analytics"
        description={`Track weekly mixed tests (target ${state.settings.weeklyMockQuestionTarget} Qs), accuracy trends, and recurring weak topics.`}
      />

      {/* KPI Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Mock Tests Taken"
          value={stats.totalTests}
          subtitle={`This week: ${stats.thisWeekQuestionsAttempted}/${state.settings.weeklyMockQuestionTarget} Qs`}
          icon={<ClipboardCheck className="h-5 w-5" />}
          accent="indigo"
        />
        <StatCard
          title="Average Score"
          value={stats.totalTests > 0 ? `${stats.avgScorePct}%` : "—"}
          subtitle="Mean percentage across all mocks"
          icon={<TrendingUp className="h-5 w-5" />}
          accent="blue"
        />
        <StatCard
          title="Best Score"
          value={stats.totalTests > 0 ? `${stats.bestScorePct}%` : "—"}
          subtitle="Highest percentage achieved"
          icon={<Award className="h-5 w-5" />}
          accent="emerald"
        />
        <StatCard
          title="Average Accuracy"
          value={stats.totalTests > 0 ? `${stats.avgAccuracyPct}%` : "—"}
          subtitle="Correct / attempted ratio"
          icon={<Target className="h-5 w-5" />}
          accent="amber"
        />
      </div>

      {feedback && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
          {feedback}
        </div>
      )}

      {/* Add Mock Test Form + Weak Topics Summary */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="p-5 lg:col-span-7">
          <h2 className="mb-4 text-base font-semibold text-slate-900 dark:text-slate-100">
            {editingId ? "Edit Mock Test Entry" : "Record Mock Test"}
          </h2>

          {error && (
            <div className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-300">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Test Name
                </label>
                <input
                  type="text"
                  required
                  value={testName}
                  onChange={(e) => setTestName(e.target.value)}
                  placeholder="e.g., Jan 31 DBMS + OS Mock #1"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Date
                </label>
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDateInput(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Paper / Subject
                </label>
                <select
                  value={paperOrSubject}
                  onChange={(e) => setPaperOrSubject(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                >
                  {PAPER_PRESETS.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Marks Obtained
                </label>
                <input
                  type="number"
                  min={0}
                  step="0.5"
                  required
                  value={marksObtained}
                  onChange={(e) => setMarksObtained(e.target.value)}
                  placeholder="e.g., 68"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Total Marks
                </label>
                <input
                  type="number"
                  min={1}
                  step="0.5"
                  required
                  value={totalMarks}
                  onChange={(e) => setTotalMarks(e.target.value)}
                  placeholder="e.g., 100"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                />
              </div>

              <div className="grid grid-cols-3 gap-2 sm:col-span-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Attempted
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={1}
                    required
                    value={questionsAttempted}
                    onChange={(e) => setQuestionsAttempted(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Correct
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={1}
                    required
                    value={correctAnswers}
                    onChange={(e) => setCorrectAnswers(e.target.value)}
                    placeholder="34"
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Incorrect
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={1}
                    required
                    value={incorrectAnswers}
                    onChange={(e) => setIncorrectAnswers(e.target.value)}
                    placeholder="16"
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  />
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Weak Topics (comma-separated)
                </label>
                <input
                  type="text"
                  value={weakTopicsInput}
                  onChange={(e) => setWeakTopicsInput(e.target.value)}
                  placeholder="e.g., BCNF decomposition, Banker's algorithm, Subnetting"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Reflection Notes (optional)
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Time management insights, silly errors, formulas missed..."
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
              >
                <PlusCircle className="h-4 w-4" />
                {editingId ? "Update Mock Test" : "Add Mock Test"}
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

        {/* Frequent Weak Topics Panel */}
        <Card className="p-5 lg:col-span-5">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Recurring Weak Topics
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Topics flagged across your mock tests. Push any item straight to Revision Manager.
          </p>

          <div className="mt-4">
            {stats.weakTopicCounts.length === 0 ? (
              <EmptyState
                icon={<Target className="h-5 w-5" />}
                title="No weak topics logged"
                description="Add weak topics when recording mock tests to spot high-priority revision targets."
              />
            ) : (
              <div className="max-h-80 space-y-2 overflow-y-auto pr-1">
                {stats.weakTopicCounts.map((wt) => (
                  <div
                    key={wt.topic}
                    className="flex items-center justify-between gap-2 rounded-lg border border-slate-200/80 bg-slate-50/70 px-3 py-2 text-xs dark:border-slate-800 dark:bg-slate-800/40"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold text-slate-800 dark:text-slate-100">
                        {wt.topic}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        Flagged in {wt.count}{" "}
                        {wt.count === 1 ? "test" : "tests"}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleQuickScheduleWeak(wt.topic)}
                      className="inline-flex shrink-0 items-center gap-1 rounded-md border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-[11px] font-semibold text-indigo-700 hover:bg-indigo-100 dark:border-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300"
                    >
                      <RotateCcw className="h-3 w-3" />
                      Revise
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <ChartCard
          title="Score Trend (%)"
          subtitle="Percentage marks progression across mock tests"
          height={250}
        >
          {stats.chartData.length === 0 ? (
            <div className="flex h-full items-center justify-center text-xs text-slate-400">
              Record at least one mock test to view score trends.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={stats.chartData}
                margin={{ top: 10, right: 14, left: -16, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke={isDark ? "#1f2937" : "#e2e8f0"}
                  vertical={false}
                />
                <XAxis
                  dataKey="dateLabel"
                  tick={{ fill: isDark ? "#94a3b8" : "#64748b", fontSize: 11 }}
                  tickLine={false}
                />
                <YAxis
                  domain={[0, 100]}
                  unit="%"
                  tick={{ fill: isDark ? "#94a3b8" : "#64748b", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: isDark ? "#0f172a" : "#ffffff",
                    borderColor: isDark ? "#334155" : "#e2e8f0",
                    borderRadius: "0.75rem",
                    fontSize: "12px",
                  }}
                  formatter={(value, _name, props) => {
                    const p = props?.payload as
                      | {
                          fullName?: string;
                          marksObtained?: number;
                          totalMarks?: number;
                        }
                      | undefined;
                    return [
                      `${value ?? 0}% (${p?.marksObtained ?? 0}/${p?.totalMarks ?? 0})`,
                      p?.fullName ?? "Score",
                    ];
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="scorePct"
                  name="Score %"
                  stroke="#4f46e5"
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: "#4f46e5" }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </ChartCard>

        <ChartCard
          title="Accuracy Trend (%)"
          subtitle="Attempt accuracy percentage per mock test"
          height={250}
        >
          {stats.chartData.length === 0 ? (
            <div className="flex h-full items-center justify-center text-xs text-slate-400">
              Record at least one mock test to view accuracy chart.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={stats.chartData}
                margin={{ top: 10, right: 14, left: -16, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke={isDark ? "#1f2937" : "#e2e8f0"}
                  vertical={false}
                />
                <XAxis
                  dataKey="dateLabel"
                  tick={{ fill: isDark ? "#94a3b8" : "#64748b", fontSize: 11 }}
                  tickLine={false}
                />
                <YAxis
                  domain={[0, 100]}
                  unit="%"
                  tick={{ fill: isDark ? "#94a3b8" : "#64748b", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: isDark ? "#0f172a" : "#ffffff",
                    borderColor: isDark ? "#334155" : "#e2e8f0",
                    borderRadius: "0.75rem",
                    fontSize: "12px",
                  }}
                  formatter={(value) => [`${value ?? 0}%`, "Accuracy"]}
                />
                <Bar
                  dataKey="accuracyPct"
                  name="Accuracy %"
                  fill="#10b981"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={40}
                />
              </BarChart>
            </ResponsiveContainer>
          )}
        </ChartCard>
      </div>

      {/* Mock Test History */}
      <Card className="p-4 sm:p-5">
        <h2 className="mb-4 text-sm font-semibold text-slate-900 dark:text-slate-100">
          Mock Test History ({sortedTests.length})
        </h2>

        {sortedTests.length === 0 ? (
          <EmptyState
            icon={<ClipboardCheck className="h-5 w-5" />}
            title="No mock tests logged yet"
            description="Record your weekly mixed tests and subject mocks above to track score & accuracy progression."
          />
        ) : (
          <div className="space-y-3">
            {sortedTests.map((t) => {
              const scorePct =
                t.totalMarks > 0
                  ? Math.round((t.marksObtained / t.totalMarks) * 1000) / 10
                  : 0;
              const accPct =
                t.questionsAttempted > 0
                  ? Math.round(
                      (t.correctAnswers / t.questionsAttempted) * 1000
                    ) / 10
                  : 0;
              return (
                <div
                  key={t.id}
                  className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-4 dark:border-slate-800 dark:bg-slate-800/30"
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
                          {t.paperOrSubject}
                        </span>
                        <span className="text-xs text-slate-500 dark:text-slate-400">
                          {formatReadableDate(t.date)}
                        </span>
                      </div>
                      <h3 className="mt-1.5 text-sm font-bold text-slate-900 dark:text-slate-100">
                        {t.testName}
                      </h3>

                      <div className="mt-2 flex flex-wrap gap-4 text-xs text-slate-600 dark:text-slate-300">
                        <span>
                          Score:{" "}
                          <strong className="text-slate-900 dark:text-slate-100">
                            {t.marksObtained}/{t.totalMarks} ({scorePct}%)
                          </strong>
                        </span>
                        <span>
                          Accuracy:{" "}
                          <strong className="text-emerald-700 dark:text-emerald-400">
                            {accPct}%
                          </strong>
                        </span>
                        <span>
                          Attempted: {t.questionsAttempted} (✓ {t.correctAnswers} · ✕{" "}
                          {t.incorrectAnswers})
                        </span>
                      </div>

                      {t.weakTopics.length > 0 && (
                        <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                            Weak:
                          </span>
                          {t.weakTopics.map((wt, i) => (
                            <span
                              key={`${wt}-${i}`}
                              className="rounded-md border border-rose-200 bg-rose-50 px-2 py-0.5 text-[11px] font-medium text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
                            >
                              {wt}
                            </span>
                          ))}
                        </div>
                      )}

                      {t.notes && (
                        <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                          {t.notes}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-1 self-end sm:self-start">
                      <button
                        type="button"
                        onClick={() => handleEdit(t)}
                        className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-indigo-600 dark:text-slate-400 dark:hover:bg-slate-800"
                        aria-label={`Edit ${t.testName}`}
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteMockTest(t.id)}
                        className="rounded-md p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600 dark:text-slate-400 dark:hover:bg-rose-950/50"
                        aria-label={`Delete ${t.testName}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
}
