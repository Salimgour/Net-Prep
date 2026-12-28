"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  BookOpenCheck,
  Calculator,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Flame,
  ListTodo,
  RotateCcw,
  Sparkles,
  Target,
  TrendingUp,
} from "lucide-react";
import { PrepCalendar } from "@/components/dashboard/PrepCalendar";
import {
  SubjectProgressChart,
  WeeklyStudyChart,
} from "@/components/dashboard/StudyCharts";
import {
  ImportanceBadge,
  PriorityBadge,
  StatusBadge,
  SubjectBadge,
} from "@/components/ui/Badge";
import { Card, PageHeader, StatCard } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { useTracker } from "@/context/TrackerContext";
import {
  diffDaysISO,
  formatMinutesToHours,
  formatReadableDate,
} from "@/lib/date";
import {
  getAllSubjectsProgress,
  getDefaultRoadmapProgressItem,
  getMockTestStats,
  getMonthlyRoadmapProgress,
  getNumericalMasterySummary,
  getOverallRoadmapStats,
  getRevisionAnalytics,
  getRevisionBuckets,
  getRoadmapItemStatus,
  getStudyMetrics,
} from "@/lib/metrics";

export function DashboardView() {
  const {
    state,
    aiHistory,
    todayISO,
    toggleRoadmapCheckbox,
    toggleRevisionComplete,
  } = useTracker();

  const roadmapStats = useMemo(
    () => getOverallRoadmapStats(state.roadmapProgress, state.roadmapTopics),
    [state.roadmapProgress, state.roadmapTopics]
  );

  const subjectSummaries = useMemo(
    () =>
      getAllSubjectsProgress(
        state.roadmapProgress,
        state.numericalProgress,
        state.customNumericalTopics,
        state.roadmapTopics
      ),
    [
      state.roadmapProgress,
      state.numericalProgress,
      state.customNumericalTopics,
      state.roadmapTopics,
    ]
  );

  const studyMetrics = useMemo(
    () => getStudyMetrics(state.studyLogs, todayISO, state.settings),
    [state.studyLogs, todayISO, state.settings]
  );

  const revisionBuckets = useMemo(
    () => getRevisionBuckets(state.revisions, todayISO),
    [state.revisions, todayISO]
  );

  const mockStats = useMemo(
    () => getMockTestStats(state.mockTests, todayISO),
    [state.mockTests, todayISO]
  );

  const monthlyRoadmapProgress = useMemo(
    () =>
      getMonthlyRoadmapProgress(state.roadmapProgress, state.roadmapTopics),
    [state.roadmapProgress, state.roadmapTopics]
  );

  const numericalMastery = useMemo(
    () =>
      getNumericalMasterySummary(
        state.numericalProgress,
        state.customNumericalTopics
      ),
    [state.numericalProgress, state.customNumericalTopics]
  );

  const revisionAnalytics = useMemo(
    () =>
      getRevisionAnalytics(
        state.roadmapProgress,
        state.revisions,
        state.studyLogs,
        state.mockTests,
        state.numericalProgress,
        state.customNumericalTopics,
        state.roadmapTopics
      ),
    [
      state.roadmapProgress,
      state.revisions,
      state.studyLogs,
      state.mockTests,
      state.numericalProgress,
      state.customNumericalTopics,
      state.roadmapTopics,
    ]
  );

  // Resolve active roadmap topic for Today (or next uncompleted topic in user's active roadmap)
  const activeTopicInfo = useMemo(() => {
    const topics = state.roadmapTopics;
    if (topics.length === 0) {
      return { topic: null, mode: "empty" as const };
    }
    const exactToday = todayISO
      ? topics.find((t) => t.date === todayISO)
      : undefined;
    if (exactToday) {
      return { topic: exactToday, mode: "today" as const };
    }
    const firstPending =
      topics.find(
        (item) => getRoadmapItemStatus(item.id, state.roadmapProgress) !== "Completed"
      ) ?? topics[0];
    const isBeforeStart =
      todayISO && state.settings.prepStartDate
        ? todayISO < state.settings.prepStartDate
        : false;
    return {
      topic: firstPending,
      mode: isBeforeStart ? ("upcoming-start" as const) : ("next-pending" as const),
    };
  }, [todayISO, state.roadmapTopics, state.roadmapProgress, state.settings.prepStartDate]);

  const activeProgress = activeTopicInfo.topic
    ? state.roadmapProgress[activeTopicInfo.topic.id] ??
      getDefaultRoadmapProgressItem()
    : getDefaultRoadmapProgressItem();
  const activeStatus = activeTopicInfo.topic
    ? getRoadmapItemStatus(activeTopicInfo.topic.id, state.roadmapProgress)
    : ("Not Started" as const);

  const daysUntilStart = useMemo(() => {
    if (!todayISO || !state.settings.prepStartDate) return 0;
    return diffDaysISO(todayISO, state.settings.prepStartDate);
  }, [todayISO, state.settings.prepStartDate]);

  const daysUntilExam = useMemo(() => {
    if (!todayISO || !state.settings.examTargetDate) return null;
    return diffDaysISO(todayISO, state.settings.examTargetDate);
  }, [todayISO, state.settings.examTargetDate]);

  const todayConceptMins = studyMetrics.todayLog?.conceptMinutes ?? 0;
  const todayNumMins = studyMetrics.todayLog?.numericalMinutes ?? 0;
  const todayPyqMins = studyMetrics.todayLog?.pyqMinutes ?? 0;
  const todayRevMins = studyMetrics.todayLog?.revisionMinutes ?? 0;

  const latestAiAnalysis = aiHistory.latestAnalysis;

  const upcomingRevisions = useMemo(() => {
    return [
      ...revisionBuckets.overdue,
      ...revisionBuckets.dueToday,
      ...revisionBuckets.upcoming,
    ].slice(0, 6);
  }, [revisionBuckets]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="PrepOrbit Dashboard"
        description={`${state.settings.examTargetLabel} · Your personal space for structured learning, progress tracking and exam readiness.`}
        actions={
          <>
            <Link
              href="/study-log"
              className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#0b1f3b] via-[#153e75] to-[#1d4ed8] px-3.5 py-2 text-xs font-semibold text-white shadow-xs hover:brightness-110 transition-all"
            >
              <Clock className="h-3.5 w-3.5" />
              Log Today&apos;s Study
            </Link>
            <Link
              href="/ai-coach"
              className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300/80 bg-amber-50/80 px-3.5 py-2 text-xs font-semibold text-amber-900 hover:bg-amber-100/80 dark:border-amber-800/70 dark:bg-amber-950/45 dark:text-amber-300"
            >
              <Sparkles className="h-3.5 w-3.5" />
              AI Coach
            </Link>
            <Link
              href="/roadmap"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              Open Roadmap
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </>
        }
      />

      {/* AI Study Coach Banner */}
      <Card className="border-blue-200/80 bg-gradient-to-r from-blue-50/60 via-white to-amber-50/35 p-4 dark:border-blue-900/60 dark:from-blue-950/25 dark:via-[#0f172a] dark:to-amber-950/10">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#0b1f3b] to-[#1d4ed8] text-amber-300 ring-1 ring-amber-400/30">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <p className="text-xs font-semibold text-blue-900 dark:text-blue-300">
                PrepOrbit Gemini AI Coach
              </p>
              <p className="mt-0.5 text-xs text-slate-700 dark:text-slate-300">
                {latestAiAnalysis
                  ? latestAiAnalysis.readinessSummary
                  : "Get personalized analysis of your syllabus pace, PYQ accuracy, numerical gaps, and mock weak topics."}
              </p>
            </div>
          </div>
          <Link
            href="/ai-coach"
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
          >
            <span>{latestAiAnalysis ? "View Coaching Report" : "Open AI Coach"}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </Card>

      {/* Top KPI Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card className="p-4 sm:p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Total Roadmap (Jan–Jun 2027)
              </p>
              <p className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
                {roadmapStats.completed} / {roadmapStats.total}
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {roadmapStats.percent}% complete
                {roadmapStats.inProgress > 0
                  ? ` · ${roadmapStats.inProgress} in progress`
                  : ""}
              </p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
              <BookOpenCheck className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3">
            <ProgressBar value={roadmapStats.percent} heightClass="h-2" />
          </div>
        </Card>

        <StatCard
          title="Exam Countdown"
          value={
            daysUntilExam !== null
              ? daysUntilExam >= 0
                ? `${daysUntilExam} days`
                : "Passed"
              : "Date Pending"
          }
          subtitle={
            state.settings.examTargetDate
              ? `Exam: ${formatReadableDate(state.settings.examTargetDate)}`
              : daysUntilStart > 0
                ? `Starts in ${daysUntilStart}d · Set June 2027 date in Settings`
                : "Target: June 2027 · Set official date in Settings"
          }
          icon={<CalendarClock className="h-5 w-5" />}
          accent="rose"
        />

        <StatCard
          title="Revision Completion"
          value={`${revisionAnalytics.firstRevPercent}% / ${revisionAnalytics.secondRevPercent}%`}
          subtitle={`1st Rev (${revisionAnalytics.firstRevDone}/${revisionAnalytics.totalRoadmap}) · 2nd Rev (${revisionAnalytics.secondRevDone}/${revisionAnalytics.totalRoadmap})`}
          icon={<RotateCcw className="h-5 w-5" />}
          accent="indigo"
        />

        <StatCard
          title="Numerical Mastery"
          value={`${numericalMastery.strong} / ${numericalMastery.total}`}
          subtitle={`${numericalMastery.masteryPct}% Strong · ${numericalMastery.totalQuestions} Qs practiced`}
          icon={<Calculator className="h-5 w-5" />}
          accent="blue"
        />

        <StatCard
          title="Total PYQs & Accuracy"
          value={studyMetrics.totalQuestionsSolved}
          subtitle={
            studyMetrics.averagePyqAccuracy !== null
              ? `Avg Accuracy: ${studyMetrics.averagePyqAccuracy}% · Today ${studyMetrics.todayQuestions}/${state.settings.dailyPyqTarget}`
              : `Today: ${studyMetrics.todayQuestions} / ${state.settings.dailyPyqTarget} goal`
          }
          icon={<Target className="h-5 w-5" />}
          accent="emerald"
        />

        <StatCard
          title="Mock Test Performance"
          value={
            mockStats.totalTests > 0
              ? `${mockStats.avgScorePct}% avg`
              : "No mocks yet"
          }
          subtitle={
            mockStats.totalTests > 0
              ? `${mockStats.totalTests} CS mocks · Best ${mockStats.bestScorePct}% · Acc ${mockStats.avgAccuracyPct}%`
              : `Weekly goal: ${state.settings.weeklyMockQuestionTarget} CS Qs`
          }
          icon={<ClipboardCheck className="h-5 w-5" />}
          accent="indigo"
        />

        <StatCard
          title="Study Streak"
          value={`${studyMetrics.currentStreak} ${
            studyMetrics.currentStreak === 1 ? "day" : "days"
          }`}
          subtitle={`Longest streak: ${studyMetrics.longestStreak} days`}
          icon={<Flame className="h-5 w-5" />}
          accent="amber"
        />

        <StatCard
          title="Total Study Hours"
          value={`${studyMetrics.totalHours} hrs`}
          subtitle={`Week: ${formatMinutesToHours(
            studyMetrics.thisWeekMinutes
          )} · Month: ${formatMinutesToHours(studyMetrics.thisMonthMinutes)}`}
          icon={<TrendingUp className="h-5 w-5" />}
          accent="slate"
        />
      </div>

      {/* Month-wise Progress (Jan – Jun 2027) */}
      <Card className="p-4 sm:p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Month-wise Progress (January – June 2027)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              181-day Computer Science Paper 2 schedule across all 6 preparation months
            </p>
          </div>
          {!state.settings.examTargetDate && (
            <Link
              href="/settings"
              className="text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
            >
              Configure official June 2027 exam date →
            </Link>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          {monthlyRoadmapProgress.map((m) => (
            <Link
              key={m.key}
              href={`/roadmap?month=${m.key}`}
              className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 transition-colors hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-800/40 dark:hover:border-indigo-700"
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-900 dark:text-slate-100">
                  {m.shortLabel.replace(" 2027", "")}
                </span>
                <span className="font-bold tabular-nums text-indigo-600 dark:text-indigo-400">
                  {m.percent}%
                </span>
              </div>
              <div className="mt-2">
                <ProgressBar value={m.percent} heightClass="h-1.5" />
              </div>
              <p className="mt-2 text-[11px] text-slate-500 dark:text-slate-400">
                {m.completed}/{m.total} days
              </p>
              <p className="mt-0.5 truncate text-[10px] text-slate-400 dark:text-slate-500">
                {m.subtitle}
              </p>
            </Link>
          ))}
        </div>
      </Card>

      {/* Today's Date & Daily Targets + Today's Pending Tasks */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Today's Targets */}
        <Card className="p-4 sm:p-5 lg:col-span-5">
          <div className="mb-4 flex items-start justify-between gap-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                Today&apos;s Date & Targets
              </p>
              <h2 className="mt-0.5 text-base font-bold text-slate-900 dark:text-slate-100">
                {todayISO ? formatReadableDate(todayISO, true) : "—"}
              </h2>
            </div>
            <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
              {studyMetrics.todayGoalPercent}% of daily goal
            </span>
          </div>

          <div className="space-y-3">
            <ProgressBar
              value={todayConceptMins}
              max={Math.max(1, state.settings.conceptTargetMinutes)}
              showLabel
              label={`Concept Learning (${todayConceptMins} / ${state.settings.conceptTargetMinutes} min)`}
              colorClass="bg-indigo-600 dark:bg-indigo-500"
            />
            <ProgressBar
              value={todayNumMins}
              max={Math.max(1, state.settings.numericalTargetMinutes)}
              showLabel
              label={`Numerical Practice (${todayNumMins} / ${state.settings.numericalTargetMinutes} min)`}
              colorClass="bg-sky-600 dark:bg-sky-500"
            />
            <ProgressBar
              value={todayPyqMins}
              max={Math.max(1, state.settings.pyqTargetMinutes)}
              showLabel
              label={`PYQ Practice (${todayPyqMins} / ${state.settings.pyqTargetMinutes} min)`}
              colorClass="bg-emerald-600 dark:bg-emerald-500"
            />
            <ProgressBar
              value={todayRevMins}
              max={Math.max(1, state.settings.revisionTargetMinutes)}
              showLabel
              label={`Revision / Error Notebook (${todayRevMins} / ${state.settings.revisionTargetMinutes} min)`}
              colorClass="bg-amber-500 dark:bg-amber-400"
            />
            <ProgressBar
              value={studyMetrics.todayQuestions}
              max={Math.max(1, state.settings.dailyPyqTarget)}
              showLabel
              label={`Daily PYQ Target (${studyMetrics.todayQuestions} / ${state.settings.dailyPyqTarget} questions)`}
              colorClass="bg-violet-600 dark:bg-violet-500"
            />
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200/80 bg-slate-50 px-3 py-2.5 text-xs dark:border-slate-800 dark:bg-slate-800/50">
            <span className="text-slate-600 dark:text-slate-300">
              Daily total:{" "}
              <strong className="text-slate-900 dark:text-slate-100">
                {formatMinutesToHours(studyMetrics.todayMinutes)}
              </strong>{" "}
              / {formatMinutesToHours(state.settings.dailyStudyTargetMinutes)}
            </span>
            <span className="text-slate-500 dark:text-slate-400">
              Weekly Mock: {mockStats.thisWeekQuestionsAttempted}/
              {state.settings.weeklyMockQuestionTarget} Qs
            </span>
          </div>
        </Card>

        {/* Today's Pending Tasks */}
        <Card className="flex flex-col justify-between p-4 sm:p-5 lg:col-span-7">
          {activeTopicInfo.topic ? (
            <div>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <ListTodo className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                  <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {activeTopicInfo.mode === "today"
                      ? "Today's Pending Tasks"
                      : activeTopicInfo.mode === "upcoming-start"
                        ? `Next Scheduled Topic (${formatReadableDate(
                            activeTopicInfo.topic.date
                          )})`
                        : `Next Pending Topic (${formatReadableDate(
                            activeTopicInfo.topic.date
                          )})`}
                  </h2>
                </div>
                <StatusBadge status={activeStatus} />
              </div>

              <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40">
                <div className="flex flex-wrap items-center gap-2">
                  <SubjectBadge
                    subject={activeTopicInfo.topic.primarySubject}
                    label={activeTopicInfo.topic.subjectLabel}
                  />
                  <ImportanceBadge level={activeTopicInfo.topic.numericalImportance} />
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    {formatReadableDate(activeTopicInfo.topic.date, true)}
                  </span>
                </div>

                <h3 className="mt-2.5 text-base font-bold text-slate-900 dark:text-slate-100">
                  {activeTopicInfo.topic.topic}
                </h3>

                <ul className="mt-2 space-y-1 text-xs text-slate-600 dark:text-slate-300">
                  {activeTopicInfo.topic.learningObjectives.map((obj, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-indigo-500" />
                      <span>{obj}</span>
                    </li>
                  ))}
                </ul>

                {/* Quick Interactive Checkboxes */}
                <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {(
                    [
                      { key: "conceptDone", label: "Concept" },
                      { key: "numericalDone", label: "Numerical" },
                      { key: "pyqDone", label: "PYQ" },
                      { key: "revisionDone", label: "Revision" },
                    ] as const
                  ).map((task) => {
                    const checked = activeProgress[task.key];
                    const topicId = activeTopicInfo.topic!.id;
                    return (
                      <button
                        key={task.key}
                        type="button"
                        onClick={() => toggleRoadmapCheckbox(topicId, task.key)}
                        className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
                          checked
                            ? "border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
                            : "border-slate-200 bg-white text-slate-700 hover:border-indigo-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                        }`}
                      >
                        <CheckCircle2
                          className={`h-4 w-4 shrink-0 ${
                            checked
                              ? "text-emerald-600 dark:text-emerald-400"
                              : "text-slate-300 dark:text-slate-600"
                          }`}
                        />
                        <span>{task.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : (
            <EmptyState
              icon={<ListTodo className="h-5 w-5" />}
              title="No topics in your active roadmap yet"
              description="Copy the default Jan–Jun 2027 NET CS template or add custom topics in Daily Roadmap."
              action={
                <Link
                  href="/roadmap"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
                >
                  Open Roadmap
                </Link>
              }
            />
          )}

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span>
              Pending daily target items:{" "}
              {[
                !activeProgress.conceptDone && "Concept",
                !activeProgress.numericalDone && "Numerical",
                !activeProgress.pyqDone && "PYQ",
                !activeProgress.revisionDone && "Revision",
              ]
                .filter(Boolean)
                .join(", ") || "All 4 tasks completed!"}
            </span>
            <Link
              href="/roadmap"
              className="font-semibold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
            >
              View all {roadmapStats.total} days →
            </Link>
          </div>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <WeeklyStudyChart
          data={studyMetrics.weeklyChartData}
          dailyTargetMinutes={state.settings.dailyStudyTargetMinutes}
        />
        <SubjectProgressChart subjects={subjectSummaries} />
      </div>

      {/* Upcoming Revisions & Preparation Calendar */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <Card className="p-4 sm:p-5 xl:col-span-4">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Upcoming Revision Topics
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {revisionBuckets.overdue.length} overdue ·{" "}
                {revisionBuckets.dueToday.length} due today
              </p>
            </div>
            <Link
              href="/revision"
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
            >
              Manage →
            </Link>
          </div>

          {upcomingRevisions.length === 0 ? (
            <EmptyState
              icon={<CalendarClock className="h-5 w-5" />}
              title="No pending revisions"
              description="Schedule spaced revisions from the Roadmap or Revision Manager."
              action={
                <Link
                  href="/revision"
                  className="inline-flex items-center rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
                >
                  Add Revision
                </Link>
              }
            />
          ) : (
            <div className="space-y-2.5">
              {upcomingRevisions.map((item) => {
                const isOverdue = todayISO && item.scheduledDate < todayISO;
                const isDueToday = todayISO && item.scheduledDate === todayISO;
                return (
                  <div
                    key={item.id}
                    className={`flex items-start justify-between gap-2.5 rounded-lg border p-3 ${
                      isOverdue
                        ? "border-rose-200 bg-rose-50/50 dark:border-rose-900/60 dark:bg-rose-950/30"
                        : isDueToday
                          ? "border-amber-200 bg-amber-50/50 dark:border-amber-900/60 dark:bg-amber-950/30"
                          : "border-slate-200/80 bg-slate-50/60 dark:border-slate-800 dark:bg-slate-800/40"
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                          {item.subject}
                        </span>
                        <PriorityBadge priority={item.priority} />
                        {isOverdue && (
                          <span className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-rose-600 dark:text-rose-400">
                            <AlertCircle className="h-3 w-3" />
                            Overdue
                          </span>
                        )}
                        {isDueToday && (
                          <span className="text-[11px] font-semibold text-amber-600 dark:text-amber-400">
                            Due Today
                          </span>
                        )}
                      </div>
                      <p className="mt-1 truncate text-xs font-semibold text-slate-900 dark:text-slate-100">
                        {item.topic}
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                        Due {formatReadableDate(item.scheduledDate)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleRevisionComplete(item.id)}
                      className="shrink-0 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:border-emerald-400 hover:text-emerald-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-emerald-600 dark:hover:text-emerald-400"
                    >
                      Done
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        <div className="xl:col-span-8">
          <PrepCalendar />
        </div>
      </div>
    </div>
  );
}
