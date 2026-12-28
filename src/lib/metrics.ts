import { CORE_NUMERICAL_TOPICS } from "@/data/numericals";
import { ROADMAP_DATA, ROADMAP_MONTHS } from "@/data/roadmap";
import { SUBJECTS } from "@/data/subjects";
import {
  addDaysISO,
  diffDaysISO,
  formatMonthLabel,
  formatShortDate,
  getLastNDaysISO,
  getWeekDatesISO,
} from "@/lib/date";
import {
  DailyStudyLog,
  MockTestEntry,
  NumericalTopicDefinition,
  NumericalTopicProgress,
  RevisionItem,
  RoadmapMonthKey,
  RoadmapProgressItem,
  RoadmapStatus,
  RoadmapTopic,
  StudySettings,
  SubjectMetadata,
  SubjectName,
} from "@/types/tracker";

export function getDefaultRoadmapProgressItem(): RoadmapProgressItem {
  return {
    conceptDone: false,
    numericalDone: false,
    pyqDone: false,
    revisionDone: false,
    secondRevisionDone: false,
    notes: "",
    manualStatus: null,
  };
}

export function deriveStatusFromCheckboxes(item?: RoadmapProgressItem): RoadmapStatus {
  if (!item) return "Not Started";
  const count =
    (item.conceptDone ? 1 : 0) +
    (item.numericalDone ? 1 : 0) +
    (item.pyqDone ? 1 : 0) +
    (item.revisionDone ? 1 : 0);
  if (count === 0) return "Not Started";
  if (count === 4) return "Completed";
  return "In Progress";
}

export function getRoadmapItemStatus(
  id: string,
  progressMap: Record<string, RoadmapProgressItem>
): RoadmapStatus {
  const item = progressMap[id];
  if (!item) return "Not Started";
  if (item.manualStatus) return item.manualStatus;
  return deriveStatusFromCheckboxes(item);
}

export function getOverallRoadmapStats(
  progressMap: Record<string, RoadmapProgressItem>,
  topics: RoadmapTopic[] = ROADMAP_DATA
) {
  let completed = 0;
  let inProgress = 0;
  let notStarted = 0;

  for (const topic of topics) {
    const status = getRoadmapItemStatus(topic.id, progressMap);
    if (status === "Completed") completed++;
    else if (status === "In Progress") inProgress++;
    else notStarted++;
  }

  const total = topics.length;
  const percent = total > 0 ? Math.round((completed / total) * 100) : 0;

  return {
    total,
    completed,
    inProgress,
    notStarted,
    percent,
  };
}

export interface MonthlyRoadmapProgressItem {
  key: RoadmapMonthKey;
  label: string;
  shortLabel: string;
  subtitle: string;
  total: number;
  completed: number;
  inProgress: number;
  percent: number;
}

export function getRoadmapMonthBuckets(topics: RoadmapTopic[] = ROADMAP_DATA) {
  const defaultMap = new Map(ROADMAP_MONTHS.map((m) => [m.key, m]));
  const distinctKeys = Array.from(new Set(topics.map((t) => t.month))).sort();
  return distinctKeys.map((key) => {
    const preset = defaultMap.get(key);
    if (preset) return preset;
    const label = formatMonthLabel(key);
    return {
      key,
      label,
      shortLabel: label.split(" ")[0] || key,
      subtitle: "Custom Schedule",
    };
  });
}

export function getMonthlyRoadmapProgress(
  progressMap: Record<string, RoadmapProgressItem>,
  topics: RoadmapTopic[] = ROADMAP_DATA
): MonthlyRoadmapProgressItem[] {
  const buckets = getRoadmapMonthBuckets(topics);
  return buckets.map((m) => {
    const items = topics.filter((d) => d.month === m.key);
    let completed = 0;
    let inProgress = 0;
    for (const topic of items) {
      const status = getRoadmapItemStatus(topic.id, progressMap);
      if (status === "Completed") completed++;
      else if (status === "In Progress") inProgress++;
    }
    const total = items.length;
    const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
    return {
      ...m,
      total,
      completed,
      inProgress,
      percent,
    };
  });
}

export function getNumericalMasterySummary(
  numericalProgress: Record<string, NumericalTopicProgress>,
  customNumericalTopics: NumericalTopicDefinition[] = []
) {
  const allTopics = [...CORE_NUMERICAL_TOPICS, ...customNumericalTopics];
  let strong = 0;
  let practicing = 0;
  let notStarted = 0;
  let totalQuestions = 0;

  for (const topic of allTopics) {
    const prog = numericalProgress[topic.id];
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
}

export interface SubjectProgressSummary {
  meta: SubjectMetadata;
  totalTopics: number;
  completedCount: number;
  inProgressCount: number;
  percent: number;
  completedTopics: RoadmapTopic[];
  remainingTopics: RoadmapTopic[];
  mockCheckpoints: RoadmapTopic[];
  numericalTotal: number;
  numericalStrong: number;
  numericalPracticing: number;
}

export function getAllSubjectsProgress(
  progressMap: Record<string, RoadmapProgressItem>,
  numericalProgress: Record<string, NumericalTopicProgress>,
  customNumericalTopics: NumericalTopicDefinition[] = [],
  topics: RoadmapTopic[] = ROADMAP_DATA
): SubjectProgressSummary[] {
  const allNumericals = [...CORE_NUMERICAL_TOPICS, ...customNumericalTopics];

  return SUBJECTS.map((meta) => {
    const subjectTopics = topics.filter(
      (t) => t.primarySubject === meta.name
    );
    const mockCheckpoints = topics.filter(
      (t) => t.isMockOrRevisionDay && t.subjectsCovered.includes(meta.name)
    );

    const completedTopics: RoadmapTopic[] = [];
    const remainingTopics: RoadmapTopic[] = [];
    let inProgressCount = 0;

    for (const topic of subjectTopics) {
      const status = getRoadmapItemStatus(topic.id, progressMap);
      if (status === "Completed") {
        completedTopics.push(topic);
      } else {
        remainingTopics.push(topic);
        if (status === "In Progress") inProgressCount++;
      }
    }

    const totalTopics = subjectTopics.length;
    const completedCount = completedTopics.length;
    const percent =
      totalTopics > 0 ? Math.round((completedCount / totalTopics) * 100) : 0;

    const subjectNumericals = allNumericals.filter((n) => n.subject === meta.name);
    let numericalStrong = 0;
    let numericalPracticing = 0;
    for (const numTopic of subjectNumericals) {
      const prog = numericalProgress[numTopic.id];
      if (prog?.status === "Strong") numericalStrong++;
      else if (prog?.status === "Practicing") numericalPracticing++;
    }

    return {
      meta,
      totalTopics,
      completedCount,
      inProgressCount,
      percent,
      completedTopics,
      remainingTopics,
      mockCheckpoints,
      numericalTotal: subjectNumericals.length,
      numericalStrong,
      numericalPracticing,
    };
  });
}

export function getLogTotalMinutes(log: DailyStudyLog): number {
  return (
    log.conceptMinutes +
    log.numericalMinutes +
    log.pyqMinutes +
    log.revisionMinutes
  );
}

export function getLogAccuracy(log: DailyStudyLog): number | null {
  if (log.questionsSolved <= 0) return null;
  return Math.round((log.correctAnswers / log.questionsSolved) * 100);
}

export interface StudyMetricsSummary {
  totalMinutes: number;
  totalHours: number;
  totalQuestionsSolved: number;
  totalCorrectAnswers: number;
  averagePyqAccuracy: number | null;
  currentStreak: number;
  longestStreak: number;
  todayLog: DailyStudyLog | null;
  todayMinutes: number;
  todayQuestions: number;
  todayGoalPercent: number;
  todayPyqPercent: number;
  thisWeekMinutes: number;
  thisWeekQuestions: number;
  thisMonthMinutes: number;
  thisMonthQuestions: number;
  weeklyChartData: Array<{
    date: string;
    label: string;
    conceptHrs: number;
    numericalHrs: number;
    pyqHrs: number;
    revisionHrs: number;
    totalHrs: number;
    totalMinutes: number;
    questionsSolved: number;
  }>;
  monthlyBreakdown: Array<{
    monthKey: string;
    totalMinutes: number;
    totalHours: number;
    questionsSolved: number;
    correctAnswers: number;
    daysLogged: number;
  }>;
}

export function getStudyMetrics(
  studyLogs: DailyStudyLog[],
  todayISO: string,
  settings: StudySettings
): StudyMetricsSummary {
  const byDate = new Map<string, DailyStudyLog>();

  // Aggregate safely if duplicate dates ever exist
  for (const log of studyLogs) {
    const existing = byDate.get(log.date);
    if (!existing) {
      byDate.set(log.date, { ...log });
    } else {
      byDate.set(log.date, {
        ...existing,
        conceptMinutes: existing.conceptMinutes + log.conceptMinutes,
        numericalMinutes: existing.numericalMinutes + log.numericalMinutes,
        pyqMinutes: existing.pyqMinutes + log.pyqMinutes,
        revisionMinutes: existing.revisionMinutes + log.revisionMinutes,
        questionsSolved: existing.questionsSolved + log.questionsSolved,
        correctAnswers: existing.correctAnswers + log.correctAnswers,
      });
    }
  }

  let totalMinutes = 0;
  let totalQuestionsSolved = 0;
  let totalCorrectAnswers = 0;

  const activeDates: string[] = [];

  for (const [date, log] of byDate.entries()) {
    const mins = getLogTotalMinutes(log);
    totalMinutes += mins;
    totalQuestionsSolved += log.questionsSolved;
    totalCorrectAnswers += log.correctAnswers;
    if (mins > 0 || log.questionsSolved > 0) {
      activeDates.push(date);
    }
  }

  activeDates.sort();
  const activeSet = new Set(activeDates);

  // Current streak ending today or yesterday
  let currentStreak = 0;
  if (todayISO) {
    let cursor = activeSet.has(todayISO) ? todayISO : addDaysISO(todayISO, -1);
    while (activeSet.has(cursor)) {
      currentStreak++;
      cursor = addDaysISO(cursor, -1);
    }
  }

  // Longest streak across all logged dates
  let longestStreak = 0;
  let run = 0;
  let prevDate = "";
  for (const d of activeDates) {
    if (!prevDate || diffDaysISO(prevDate, d) === 1) {
      run++;
    } else {
      run = 1;
    }
    if (run > longestStreak) longestStreak = run;
    prevDate = d;
  }

  const todayLog = todayISO ? (byDate.get(todayISO) ?? null) : null;
  const todayMinutes = todayLog ? getLogTotalMinutes(todayLog) : 0;
  const todayQuestions = todayLog ? todayLog.questionsSolved : 0;
  const todayGoalPercent =
    settings.dailyStudyTargetMinutes > 0
      ? Math.min(100, Math.round((todayMinutes / settings.dailyStudyTargetMinutes) * 100))
      : 0;
  const todayPyqPercent =
    settings.dailyPyqTarget > 0
      ? Math.min(100, Math.round((todayQuestions / settings.dailyPyqTarget) * 100))
      : 0;

  // Week stats (Mon-Sun containing today)
  const weekDates = todayISO ? getWeekDatesISO(todayISO) : [];
  let thisWeekMinutes = 0;
  let thisWeekQuestions = 0;
  for (const d of weekDates) {
    const l = byDate.get(d);
    if (l) {
      thisWeekMinutes += getLogTotalMinutes(l);
      thisWeekQuestions += l.questionsSolved;
    }
  }

  // Rolling 7 days for chart (so user always sees recent 7 days clearly)
  const chartDates = todayISO ? getLastNDaysISO(todayISO, 7) : [];
  const weeklyChartData = chartDates.map((d) => {
    const l = byDate.get(d);
    const concept = l ? l.conceptMinutes : 0;
    const numerical = l ? l.numericalMinutes : 0;
    const pyq = l ? l.pyqMinutes : 0;
    const revision = l ? l.revisionMinutes : 0;
    const mins = concept + numerical + pyq + revision;
    return {
      date: d,
      label: formatShortDate(d),
      conceptHrs: Number((concept / 60).toFixed(2)),
      numericalHrs: Number((numerical / 60).toFixed(2)),
      pyqHrs: Number((pyq / 60).toFixed(2)),
      revisionHrs: Number((revision / 60).toFixed(2)),
      totalHrs: Number((mins / 60).toFixed(2)),
      totalMinutes: mins,
      questionsSolved: l ? l.questionsSolved : 0,
    };
  });

  // Current month stats
  const currentMonthKey = todayISO ? todayISO.slice(0, 7) : "";
  let thisMonthMinutes = 0;
  let thisMonthQuestions = 0;

  const monthlyMap = new Map<
    string,
    {
      totalMinutes: number;
      questionsSolved: number;
      correctAnswers: number;
      daysLogged: number;
    }
  >();

  for (const [d, log] of byDate.entries()) {
    const mk = d.slice(0, 7);
    const mins = getLogTotalMinutes(log);
    if (mk === currentMonthKey) {
      thisMonthMinutes += mins;
      thisMonthQuestions += log.questionsSolved;
    }
    const existing = monthlyMap.get(mk) ?? {
      totalMinutes: 0,
      questionsSolved: 0,
      correctAnswers: 0,
      daysLogged: 0,
    };
    monthlyMap.set(mk, {
      totalMinutes: existing.totalMinutes + mins,
      questionsSolved: existing.questionsSolved + log.questionsSolved,
      correctAnswers: existing.correctAnswers + log.correctAnswers,
      daysLogged: existing.daysLogged + (mins > 0 || log.questionsSolved > 0 ? 1 : 0),
    });
  }

  const monthlyBreakdown = Array.from(monthlyMap.entries())
    .sort(([a], [b]) => b.localeCompare(a))
    .map(([monthKey, val]) => ({
      monthKey,
      ...val,
      totalHours: Number((val.totalMinutes / 60).toFixed(1)),
    }));

  const averagePyqAccuracy =
    totalQuestionsSolved > 0
      ? Math.round((totalCorrectAnswers / totalQuestionsSolved) * 100)
      : null;

  return {
    totalMinutes,
    totalHours: Number((totalMinutes / 60).toFixed(1)),
    totalQuestionsSolved,
    totalCorrectAnswers,
    averagePyqAccuracy,
    currentStreak,
    longestStreak,
    todayLog,
    todayMinutes,
    todayQuestions,
    todayGoalPercent,
    todayPyqPercent,
    thisWeekMinutes,
    thisWeekQuestions,
    thisMonthMinutes,
    thisMonthQuestions,
    weeklyChartData,
    monthlyBreakdown,
  };
}

export function getRevisionBuckets(revisions: RevisionItem[], todayISO: string) {
  const sorted = [...revisions].sort((a, b) =>
    a.scheduledDate.localeCompare(b.scheduledDate)
  );
  const overdue: RevisionItem[] = [];
  const dueToday: RevisionItem[] = [];
  const upcoming: RevisionItem[] = [];
  const completed: RevisionItem[] = [];

  for (const item of sorted) {
    if (item.completed) {
      completed.push(item);
    } else if (todayISO && item.scheduledDate < todayISO) {
      overdue.push(item);
    } else if (todayISO && item.scheduledDate === todayISO) {
      dueToday.push(item);
    } else {
      upcoming.push(item);
    }
  }

  completed.sort((a, b) =>
    (b.completedAt || b.scheduledDate).localeCompare(a.completedAt || a.scheduledDate)
  );

  return {
    overdue,
    dueToday,
    upcoming,
    pending: [...overdue, ...dueToday, ...upcoming],
    completed,
  };
}

export function getMockTestAccuracy(t: MockTestEntry): number {
  if (
    typeof t.manualAccuracy === "number" &&
    Number.isFinite(t.manualAccuracy)
  ) {
    return Math.round(t.manualAccuracy * 10) / 10;
  }
  if (t.questionsAttempted <= 0) return 0;
  return Math.round((t.correctAnswers / t.questionsAttempted) * 1000) / 10;
}

export function getMockTestStats(mockTests: MockTestEntry[], todayISO: string) {
  const sortedChrono = [...mockTests].sort((a, b) => a.date.localeCompare(b.date));
  const totalTests = sortedChrono.length;

  let sumScorePct = 0;
  let bestScorePct = 0;
  let sumAccuracyPct = 0;

  let mayCount = 0;
  let mayScoreSum = 0;
  let mayAccSum = 0;

  let juneCount = 0;
  let juneScoreSum = 0;
  let juneAccSum = 0;

  const weakTopicMap = new Map<string, number>();
  const weakSubjectMap = new Map<SubjectName, number>();

  const chartData = sortedChrono.map((t) => {
    const scorePct =
      t.totalMarks > 0
        ? Math.round((t.marksObtained / t.totalMarks) * 1000) / 10
        : 0;
    const accuracyPct = getMockTestAccuracy(t);

    sumScorePct += scorePct;
    sumAccuracyPct += accuracyPct;
    if (scorePct > bestScorePct) bestScorePct = scorePct;

    if (t.date.startsWith("2027-05")) {
      mayCount++;
      mayScoreSum += scorePct;
      mayAccSum += accuracyPct;
    } else if (t.date.startsWith("2027-06")) {
      juneCount++;
      juneScoreSum += scorePct;
      juneAccSum += accuracyPct;
    }

    for (const wt of t.weakTopics) {
      const normalized = wt.trim();
      if (!normalized) continue;
      weakTopicMap.set(normalized, (weakTopicMap.get(normalized) ?? 0) + 1);
    }

    for (const ws of t.weakSubjects ?? []) {
      weakSubjectMap.set(ws, (weakSubjectMap.get(ws) ?? 0) + 1);
    }

    return {
      id: t.id,
      name: t.testName.length > 16 ? `${t.testName.slice(0, 15)}…` : t.testName,
      fullName: t.testName,
      date: t.date,
      dateLabel: formatShortDate(t.date),
      scorePct,
      accuracyPct,
      marksObtained: t.marksObtained,
      totalMarks: t.totalMarks,
    };
  });

  const avgScorePct =
    totalTests > 0 ? Math.round((sumScorePct / totalTests) * 10) / 10 : 0;
  const avgAccuracyPct =
    totalTests > 0 ? Math.round((sumAccuracyPct / totalTests) * 10) / 10 : 0;

  const mayAvgScorePct =
    mayCount > 0 ? Math.round((mayScoreSum / mayCount) * 10) / 10 : null;
  const mayAvgAccuracyPct =
    mayCount > 0 ? Math.round((mayAccSum / mayCount) * 10) / 10 : null;

  const juneAvgScorePct =
    juneCount > 0 ? Math.round((juneScoreSum / juneCount) * 10) / 10 : null;
  const juneAvgAccuracyPct =
    juneCount > 0 ? Math.round((juneAccSum / juneCount) * 10) / 10 : null;

  const weakTopicCounts = Array.from(weakTopicMap.entries())
    .map(([topic, count]) => ({ topic, count }))
    .sort((a, b) => b.count - a.count);

  const weakSubjectCounts = Array.from(weakSubjectMap.entries())
    .map(([subject, count]) => ({ subject, count }))
    .sort((a, b) => b.count - a.count);

  const weekDates = todayISO ? new Set(getWeekDatesISO(todayISO)) : new Set<string>();
  const thisWeekQuestionsAttempted = sortedChrono
    .filter((t) => weekDates.has(t.date))
    .reduce((acc, t) => acc + t.questionsAttempted, 0);

  return {
    totalTests,
    avgScorePct,
    bestScorePct,
    avgAccuracyPct,
    mayCount,
    mayAvgScorePct,
    mayAvgAccuracyPct,
    juneCount,
    juneAvgScorePct,
    juneAvgAccuracyPct,
    weakTopicCounts,
    weakSubjectCounts,
    chartData,
    thisWeekQuestionsAttempted,
  };
}

export interface CompletedNeedingRevisionItem {
  topic: RoadmapTopic;
  firstRevDone: boolean;
  secondRevDone: boolean;
  missingCycle: 1 | 2;
}

export interface WeakTopicPerformanceSignal {
  label: string;
  source: "Mock Test" | "PYQ Accuracy" | "Numerical Gap";
  detail: string;
  subject: SubjectName | "Mixed / General";
}

export function getRevisionAnalytics(
  progressMap: Record<string, RoadmapProgressItem>,
  revisions: RevisionItem[],
  studyLogs: DailyStudyLog[],
  mockTests: MockTestEntry[],
  numericalProgress: Record<string, NumericalTopicProgress>,
  customNumericalTopics: NumericalTopicDefinition[] = [],
  topics: RoadmapTopic[] = ROADMAP_DATA
) {
  let firstRevDone = 0;
  let secondRevDone = 0;
  const completedNeedingRevision: CompletedNeedingRevisionItem[] = [];

  for (const topic of topics) {
    const prog = progressMap[topic.id];
    const r1 = Boolean(prog?.revisionDone);
    const r2 = Boolean(prog?.secondRevisionDone);
    if (r1) firstRevDone++;
    if (r2) secondRevDone++;

    const status = getRoadmapItemStatus(topic.id, progressMap);
    const touchedConcept = Boolean(prog?.conceptDone) || status === "Completed";

    // Completed or concept-finished topics that still lack 1st or 2nd revision
    if (touchedConcept && (!r1 || !r2)) {
      completedNeedingRevision.push({
        topic,
        firstRevDone: r1,
        secondRevDone: r2,
        missingCycle: !r1 ? 1 : 2,
      });
    }
  }

  const totalRoadmap = topics.length;
  const firstRevPercent =
    totalRoadmap > 0 ? Math.round((firstRevDone / totalRoadmap) * 100) : 0;
  const secondRevPercent =
    totalRoadmap > 0 ? Math.round((secondRevDone / totalRoadmap) * 100) : 0;

  const cycle1Items = revisions.filter((r) => (r.revisionCycle ?? 1) === 1);
  const cycle2Items = revisions.filter((r) => r.revisionCycle === 2);
  const cycle1Done = cycle1Items.filter((r) => r.completed).length;
  const cycle2Done = cycle2Items.filter((r) => r.completed).length;

  // Weak topics derived strictly from PYQ accuracy, Mock Tests, and unmastered Numericals
  // (Never auto-marked Strong just because a roadmap day is Completed)
  const weakSignals: WeakTopicPerformanceSignal[] = [];

  // 1. Weak subjects & topics from mock tests
  const weakSubCounts = new Map<SubjectName, number>();
  const weakTopicCounts = new Map<string, number>();

  for (const test of mockTests) {
    const scorePct =
      test.totalMarks > 0 ? (test.marksObtained / test.totalMarks) * 100 : 0;
    const accPct = getMockTestAccuracy(test);

    for (const sub of test.weakSubjects ?? []) {
      weakSubCounts.set(sub, (weakSubCounts.get(sub) ?? 0) + 1);
    }
    for (const wt of test.weakTopics) {
      const clean = wt.trim();
      if (clean) weakTopicCounts.set(clean, (weakTopicCounts.get(clean) ?? 0) + 1);
    }

    if (scorePct < 55 || (test.questionsAttempted > 0 && accPct < 60)) {
      weakSignals.push({
        label: `${test.testName} (${test.paperOrSubject})`,
        source: "Mock Test",
        detail: `Score ${Math.round(scorePct)}% · Accuracy ${Math.round(accPct)}%`,
        subject:
          SUBJECTS.find((s) => s.name === test.paperOrSubject)?.name ??
          "Mixed / General",
      });
    }
  }

  for (const [sub, count] of weakSubCounts.entries()) {
    weakSignals.push({
      label: `${sub} flagged weak in ${count} mock${count === 1 ? "" : "s"}`,
      source: "Mock Test",
      detail: "Needs targeted 2nd-pass revision and numerical drill",
      subject: sub,
    });
  }

  for (const [wt, count] of weakTopicCounts.entries()) {
    const matchedSub =
      SUBJECTS.find((s) => wt.toLowerCase().includes(s.name.toLowerCase()))
        ?.name ?? "Mixed / General";
    weakSignals.push({
      label: wt,
      source: "Mock Test",
      detail: `Recurring weak topic across ${count} mock test${count === 1 ? "" : "s"}`,
      subject: matchedSub,
    });
  }

  // 2. Low-accuracy PYQ study logs (< 65% accuracy with >= 5 questions)
  const lowPyqLogs = [...studyLogs]
    .filter((l) => {
      if (l.questionsSolved < 5) return false;
      return (l.correctAnswers / l.questionsSolved) * 100 < 65;
    })
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 6);

  for (const log of lowPyqLogs) {
    const acc = Math.round((log.correctAnswers / log.questionsSolved) * 100);
    weakSignals.push({
      label: log.notes.trim() || `PYQ Practice Session (${formatShortDate(log.date)})`,
      source: "PYQ Accuracy",
      detail: `${log.correctAnswers}/${log.questionsSolved} correct (${acc}% accuracy) on ${formatShortDate(log.date)}`,
      subject: "Mixed / General",
    });
  }

  // 3. Completed roadmap numerical topics not yet marked Strong in Numerical Tracker
  const allNumericals = [...CORE_NUMERICAL_TOPICS, ...customNumericalTopics];
  for (const numTopic of allNumericals) {
    const prog = numericalProgress[numTopic.id];
    const numStatus = prog?.status ?? "Not Started";
    if (numStatus === "Strong") continue;
    const roadmapTouched = numTopic.linkedRoadmapIds.some(
      (rid) => getRoadmapItemStatus(rid, progressMap) === "Completed"
    );
    if (roadmapTouched) {
      weakSignals.push({
        label: numTopic.topic,
        source: "Numerical Gap",
        detail: `Roadmap completed, but Numerical Tracker is "${numStatus}" (${prog?.questionsPracticed ?? 0} Qs practiced)`,
        subject: numTopic.subject,
      });
    }
  }

  return {
    totalRoadmap,
    firstRevDone,
    secondRevDone,
    firstRevPercent,
    secondRevPercent,
    cycle1ItemsCount: cycle1Items.length,
    cycle1Done,
    cycle2ItemsCount: cycle2Items.length,
    cycle2Done,
    completedNeedingRevision,
    weakSignals,
  };
}
