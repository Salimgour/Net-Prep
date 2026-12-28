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
import { SUBJECT_MAP, SUBJECT_NAMES } from "@/data/subjects";
import { useTracker } from "@/context/TrackerContext";
import { addDaysISO, formatReadableDate } from "@/lib/date";
import { getMockTestAccuracy, getMockTestStats } from "@/lib/metrics";
import { MockTestEntry, SubjectName } from "@/types/tracker";

const PAPER_PRESETS = [
  "CS Paper 2 (Full-Length 100 Qs)",
  "CS Paper 2 Mixed Mock",
  "DBMS + OS Mock",
  "CN + DSA Mock",
  "Discrete Math + TOC Mock",
  "Compiler + COA Mock",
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
  const [paperOrSubject, setPaperOrSubject] = useState(
    "CS Paper 2 (Full-Length 100 Qs)"
  );
  const [marksObtained, setMarksObtained] = useState("");
  const [totalMarks, setTotalMarks] = useState("200");
  const [questionsAttempted, setQuestionsAttempted] = useState("100");
  const [correctAnswers, setCorrectAnswers] = useState("");
  const [incorrectAnswers, setIncorrectAnswers] = useState("");
  const [manualAccuracyInput, setManualAccuracyInput] = useState("");
  const [weakSubjects, setWeakSubjects] = useState<SubjectName[]>([]);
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

  const mayTests = useMemo(
    () => sortedTests.filter((t) => t.date.startsWith("2027-05")),
    [sortedTests]
  );
  const juneTests = useMemo(
    () => sortedTests.filter((t) => t.date.startsWith("2027-06")),
    [sortedTests]
  );
  const earlierOrOtherTests = useMemo(
    () =>
      sortedTests.filter(
        (t) => !t.date.startsWith("2027-05") && !t.date.startsWith("2027-06")
      ),
    [sortedTests]
  );

  const computedFormAccuracy = useMemo(() => {
    const att = Number(questionsAttempted);
    const cor = Number(correctAnswers);
    if (!Number.isFinite(att) || att <= 0 || !Number.isFinite(cor) || cor < 0) {
      return "";
    }
    return String(Math.round((Math.min(cor, att) / att) * 1000) / 10);
  }, [questionsAttempted, correctAnswers]);

  const effectiveAccuracyDisplay = manualAccuracyInput || computedFormAccuracy;

  const toggleWeakSubject = (sub: SubjectName) => {
    setWeakSubjects((prev) =>
      prev.includes(sub) ? prev.filter((s) => s !== sub) : [...prev, sub]
    );
  };

  const resetForm = () => {
    setEditingId(null);
    setTestName("");
    setDateInput(null);
    setPaperOrSubject("CS Paper 2 (Full-Length 100 Qs)");
    setMarksObtained("");
    setTotalMarks("200");
    setQuestionsAttempted("100");
    setCorrectAnswers("");
    setIncorrectAnswers("");
    setManualAccuracyInput("");
    setWeakSubjects([]);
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
    setManualAccuracyInput(
      entry.manualAccuracy !== null && entry.manualAccuracy !== undefined
        ? String(entry.manualAccuracy)
        : ""
    );
    setWeakSubjects(entry.weakSubjects ?? []);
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

    let manualAccuracy: number | null = null;
    if (manualAccuracyInput.trim() !== "") {
      const parsedAcc = Number(manualAccuracyInput);
      if (!Number.isFinite(parsedAcc) || parsedAcc < 0 || parsedAcc > 100) {
        setError("Manual accuracy must be a percentage between 0 and 100.");
        return;
      }
      manualAccuracy = Math.round(parsedAcc * 10) / 10;
    }

    const weakTopics = weakTopicsInput
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const payload = {
      testName: testName.trim(),
      date,
      paperOrSubject: paperOrSubject.trim() || "CS Paper 2 (Full-Length 100 Qs)",
      marksObtained: marks,
      totalMarks: total,
      questionsAttempted: attempted,
      correctAnswers: correct,
      incorrectAnswers: incorrect,
      manualAccuracy,
      weakSubjects,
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

  const handleQuickScheduleWeak = (
    topic: string,
    explicitSubject?: SubjectName
  ) => {
    const due = todayISO ? addDaysISO(todayISO, 2) : "2027-05-08";
    const matchedSubject =
      explicitSubject ??
      SUBJECT_NAMES.find((s) =>
        topic.toLowerCase().includes(s.toLowerCase())
      );
    addRevisionItem({
      topic,
      subject: (matchedSubject ?? "Mixed / General") as
        | SubjectName
        | "Mixed / General",
      scheduledDate: due,
      priority: "High",
      revisionCycle: 1,
      notes: "Flagged as weak in CS Paper 2 Mock Test analysis",
    });
    setFeedback(
      `Scheduled "${topic}" in Revision Manager for ${formatReadableDate(due)}.`
    );
    setTimeout(() => setFeedback(""), 3500);
  };

  const renderTestCard = (t: MockTestEntry) => {
    const scorePct =
      t.totalMarks > 0
        ? Math.round((t.marksObtained / t.totalMarks) * 1000) / 10
        : 0;
    const accPct = getMockTestAccuracy(t);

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
                {t.manualAccuracy !== null && t.manualAccuracy !== undefined && (
                  <span className="ml-1 text-[10px] text-slate-400">
                    (manual)
                  </span>
                )}
              </span>
              <span>
                Attempted: {t.questionsAttempted} (✓ {t.correctAnswers} · ✕{" "}
                {t.incorrectAnswers})
              </span>
            </div>

            {t.weakSubjects && t.weakSubjects.length > 0 && (
              <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  Weak Subjects:
                </span>
                {t.weakSubjects.map((ws) => (
                  <span
                    key={ws}
                    className={`rounded-md border px-2 py-0.5 text-[11px] font-medium ${SUBJECT_MAP[ws]?.badgeClass ?? ""}`}
                  >
                    {SUBJECT_MAP[ws]?.shortName ?? ws}
                  </span>
                ))}
              </div>
            )}

            {t.weakTopics.length > 0 && (
              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  Weak Topics:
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
  };

  const isDark = resolvedTheme === "dark";

  return (
    <div className="space-y-6">
      <PageHeader
        title="CS Paper 2 Mock Tests & Score Analytics"
        description="Track May mixed mocks, June full-length CS Paper 2 tests (3/week), accuracy trends, and weak subjects."
      />

      {/* KPI Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Mock Tests Taken"
          value={stats.totalTests}
          subtitle={`May: ${stats.mayCount} · June: ${stats.juneCount} · Week Qs: ${stats.thisWeekQuestionsAttempted}`}
          icon={<ClipboardCheck className="h-5 w-5" />}
          accent="indigo"
        />
        <StatCard
          title="Average Mock Score"
          value={stats.totalTests > 0 ? `${stats.avgScorePct}%` : "—"}
          subtitle={
            stats.mayAvgScorePct !== null || stats.juneAvgScorePct !== null
              ? `May: ${stats.mayAvgScorePct ?? "—"}% · June: ${stats.juneAvgScorePct ?? "—"}%`
              : "Mean percentage across all mocks"
          }
          icon={<TrendingUp className="h-5 w-5" />}
          accent="blue"
        />
        <StatCard
          title="Best Mock Score"
          value={stats.totalTests > 0 ? `${stats.bestScorePct}%` : "—"}
          subtitle="Highest percentage achieved"
          icon={<Award className="h-5 w-5" />}
          accent="emerald"
        />
        <StatCard
          title="Average Accuracy"
          value={stats.totalTests > 0 ? `${stats.avgAccuracyPct}%` : "—"}
          subtitle={
            stats.mayAvgAccuracyPct !== null || stats.juneAvgAccuracyPct !== null
              ? `May: ${stats.mayAvgAccuracyPct ?? "—"}% · June: ${stats.juneAvgAccuracyPct ?? "—"}%`
              : "Accuracy across CS Paper 2 mocks"
          }
          icon={<Target className="h-5 w-5" />}
          accent="amber"
        />
      </div>

      {feedback && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
          {feedback}
        </div>
      )}

      {/* Add Mock Test Form + Weak Subjects / Weak Topics */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="p-5 lg:col-span-7">
          <h2 className="mb-4 text-base font-semibold text-slate-900 dark:text-slate-100">
            {editingId ? "Edit CS Mock Test Entry" : "Record CS Paper 2 Mock Test"}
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
                  placeholder="e.g., June Week 1 Full CS Mock #1"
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
                  CS Paper 2 Test / Subject Scope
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
                  placeholder="e.g., 136"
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
                  placeholder="e.g., 200"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                />
              </div>

              <div className="grid grid-cols-2 gap-2 sm:col-span-2 sm:grid-cols-4">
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
                    placeholder="68"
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
                    placeholder="32"
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  />
                </div>
                <div>
                  <div className="mb-1 flex items-center justify-between">
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                      Accuracy (%)
                    </label>
                    {manualAccuracyInput && (
                      <button
                        type="button"
                        onClick={() => setManualAccuracyInput("")}
                        className="text-[10px] font-medium text-indigo-600 hover:underline dark:text-indigo-400"
                      >
                        Auto
                      </button>
                    )}
                  </div>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    step="0.1"
                    value={effectiveAccuracyDisplay}
                    onChange={(e) => setManualAccuracyInput(e.target.value)}
                    placeholder="Auto"
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  />
                </div>
              </div>

              {/* Weak Subjects Selector */}
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Weak Subjects After This Test (select all that need revision)
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {SUBJECT_NAMES.map((sub) => {
                    const active = weakSubjects.includes(sub);
                    const meta = SUBJECT_MAP[sub];
                    return (
                      <button
                        key={sub}
                        type="button"
                        onClick={() => toggleWeakSubject(sub)}
                        className={`rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                          active
                            ? "border-rose-400 bg-rose-50 text-rose-700 dark:border-rose-700 dark:bg-rose-950/60 dark:text-rose-300"
                            : "border-slate-200 bg-slate-50 text-slate-600 hover:border-indigo-300 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-300"
                        }`}
                      >
                        {meta?.shortName ?? sub}
                      </button>
                    );
                  })}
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
                  Error Analysis / Notes (optional)
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Time management insights, error-notebook additions, missed formulas..."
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

        {/* Weak Subjects & Weak Topics Panel */}
        <Card className="p-5 lg:col-span-5">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Weak Subjects & Recurring Weak Topics
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Aggregated across all CS Paper 2 mock tests. Push any item straight to Revision Manager.
          </p>

          <div className="mt-4 space-y-4">
            {stats.weakSubjectCounts.length > 0 && (
              <div>
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Weak Subjects Across Tests
                </p>
                <div className="space-y-1.5">
                  {stats.weakSubjectCounts.map((ws) => (
                    <div
                      key={ws.subject}
                      className="flex items-center justify-between gap-2 rounded-lg border border-rose-200/70 bg-rose-50/40 px-3 py-2 text-xs dark:border-rose-900/50 dark:bg-rose-950/20"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-slate-900 dark:text-slate-100">
                          {ws.subject}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          Flagged weak in {ws.count}{" "}
                          {ws.count === 1 ? "test" : "tests"}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          handleQuickScheduleWeak(
                            `${ws.subject} Weak-Subject Revision`,
                            ws.subject
                          )
                        }
                        className="inline-flex shrink-0 items-center gap-1 rounded-md border border-indigo-200 bg-indigo-50 px-2 py-1 text-[11px] font-semibold text-indigo-700 hover:bg-indigo-100 dark:border-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300"
                      >
                        <RotateCcw className="h-3 w-3" />
                        Revise
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div>
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Recurring Weak Topics
              </p>
              {stats.weakTopicCounts.length === 0 &&
              stats.weakSubjectCounts.length === 0 ? (
                <EmptyState
                  icon={<Target className="h-5 w-5" />}
                  title="No weak subjects or topics logged"
                  description="Select weak subjects and topics when recording mock tests to spot high-priority revision targets."
                />
              ) : stats.weakTopicCounts.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  No individual topic tags logged yet.
                </p>
              ) : (
                <div className="max-h-64 space-y-2 overflow-y-auto pr-1">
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
          </div>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <ChartCard
          title="Mock Score Trend (%)"
          subtitle="Percentage marks progression across CS Paper 2 mocks"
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
          subtitle="Accuracy percentage per mock test"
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

      {/* Separate May 2027 & June 2027 Mock Test Sections */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        {/* May 2027 Section */}
        <Card className="p-4 sm:p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                May 2027 Mock Tests ({mayTests.length})
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Subject revision & mixed CS Paper 2 tests
              </p>
            </div>
            {stats.mayAvgScorePct !== null && (
              <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
                Avg: {stats.mayAvgScorePct}% · Acc: {stats.mayAvgAccuracyPct}%
              </span>
            )}
          </div>

          {mayTests.length === 0 ? (
            <EmptyState
              icon={<ClipboardCheck className="h-5 w-5" />}
              title="No May 2027 mock tests yet"
              description="Record your May subject revision and mixed CS mocks with dates in May 2027."
            />
          ) : (
            <div className="space-y-3">{mayTests.map(renderTestCard)}</div>
          )}
        </Card>

        {/* June 2027 Section */}
        <Card className="p-4 sm:p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                June 2027 Mock Tests ({juneTests.length})
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Full-length CS Paper 2 mocks (target: 3 per week)
              </p>
            </div>
            {stats.juneAvgScorePct !== null && (
              <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                Avg: {stats.juneAvgScorePct}% · Acc: {stats.juneAvgAccuracyPct}%
              </span>
            )}
          </div>

          {juneTests.length === 0 ? (
            <EmptyState
              icon={<ClipboardCheck className="h-5 w-5" />}
              title="No June 2027 mock tests yet"
              description="Record your June full-length 100-question CS Paper 2 mock tests with dates in June 2027."
            />
          ) : (
            <div className="space-y-3">{juneTests.map(renderTestCard)}</div>
          )}
        </Card>
      </div>

      {/* Earlier / Other Dates History (preserves Jan–Apr or non-May/June logged mocks) */}
      {earlierOrOtherTests.length > 0 && (
        <Card className="p-4 sm:p-5">
          <h2 className="mb-4 text-sm font-semibold text-slate-900 dark:text-slate-100">
            Earlier / Other Mock Tests ({earlierOrOtherTests.length})
          </h2>
          <div className="space-y-3">{earlierOrOtherTests.map(renderTestCard)}</div>
        </Card>
      )}
    </div>
  );
}
