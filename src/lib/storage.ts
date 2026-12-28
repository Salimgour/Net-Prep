import { SUBJECT_NAMES } from "@/data/subjects";
import {
  DailyStudyLog,
  MockTestEntry,
  NumericalTopicDefinition,
  NumericalTopicProgress,
  RevisionItem,
  RoadmapProgressItem,
  StudySettings,
  SubjectName,
  TrackerState,
} from "@/types/tracker";

export const STORAGE_KEY = "net_cs_jrf_tracker_2027_v1";
export const CURRENT_SCHEMA_VERSION = 2;

export const DEFAULT_SETTINGS: StudySettings = {
  dailyStudyTargetMinutes: 240, // 4 hours
  conceptTargetMinutes: 90,
  numericalTargetMinutes: 60,
  pyqTargetMinutes: 60,
  revisionTargetMinutes: 30,
  dailyPyqTarget: 20,
  weeklyMockQuestionTarget: 45, // 40-50 questions
  prepStartDate: "2027-01-01",
  examTargetLabel: "UGC NET CS (Paper 2) & JRF — June 2027",
  examTargetDate: "",
  theme: "system",
  geminiModel: "gemini-2.5-flash",
};

export function createDefaultState(): TrackerState {
  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    roadmapProgress: {},
    studyLogs: [],
    numericalProgress: {},
    customNumericalTopics: [],
    mockTests: [],
    revisions: [],
    settings: { ...DEFAULT_SETTINGS },
  };
}

function isPlainObject(val: unknown): val is Record<string, unknown> {
  return typeof val === "object" && val !== null && !Array.isArray(val);
}

function sanitizeNumber(val: unknown, fallback: number, min = 0): number {
  if (typeof val !== "number" || !Number.isFinite(val)) return fallback;
  return Math.max(min, val);
}

function sanitizeString(val: unknown, fallback = ""): string {
  return typeof val === "string" ? val : fallback;
}

export function sanitizeTrackerState(raw: unknown): TrackerState {
  const base = createDefaultState();
  if (!isPlainObject(raw)) return base;

  const sourceVersion =
    typeof raw.schemaVersion === "number" && Number.isFinite(raw.schemaVersion)
      ? raw.schemaVersion
      : 1;

  // Settings
  const rawSettings = isPlainObject(raw.settings) ? raw.settings : {};
  const theme =
    rawSettings.theme === "light" ||
    rawSettings.theme === "dark" ||
    rawSettings.theme === "system"
      ? rawSettings.theme
      : DEFAULT_SETTINGS.theme;

  const rawExamDate = sanitizeString(
    rawSettings.examTargetDate,
    DEFAULT_SETTINGS.examTargetDate
  );
  // Migrate v1 placeholder date ("2027-06-15") -> "" so no invented exam date is assumed
  const migratedExamDate =
    sourceVersion < 2 && rawExamDate === "2027-06-15" ? "" : rawExamDate;

  const rawExamLabel = sanitizeString(
    rawSettings.examTargetLabel,
    DEFAULT_SETTINGS.examTargetLabel
  );
  const migratedExamLabel =
    sourceVersion < 2 && rawExamLabel === "UGC NET & JRF — June 2027"
      ? DEFAULT_SETTINGS.examTargetLabel
      : rawExamLabel;

  const settings: StudySettings = {
    dailyStudyTargetMinutes: sanitizeNumber(
      rawSettings.dailyStudyTargetMinutes,
      DEFAULT_SETTINGS.dailyStudyTargetMinutes,
      15
    ),
    conceptTargetMinutes: sanitizeNumber(
      rawSettings.conceptTargetMinutes,
      DEFAULT_SETTINGS.conceptTargetMinutes,
      0
    ),
    numericalTargetMinutes: sanitizeNumber(
      rawSettings.numericalTargetMinutes,
      DEFAULT_SETTINGS.numericalTargetMinutes,
      0
    ),
    pyqTargetMinutes: sanitizeNumber(
      rawSettings.pyqTargetMinutes,
      DEFAULT_SETTINGS.pyqTargetMinutes,
      0
    ),
    revisionTargetMinutes: sanitizeNumber(
      rawSettings.revisionTargetMinutes,
      DEFAULT_SETTINGS.revisionTargetMinutes,
      0
    ),
    dailyPyqTarget: sanitizeNumber(
      rawSettings.dailyPyqTarget,
      DEFAULT_SETTINGS.dailyPyqTarget,
      1
    ),
    weeklyMockQuestionTarget: sanitizeNumber(
      rawSettings.weeklyMockQuestionTarget,
      DEFAULT_SETTINGS.weeklyMockQuestionTarget,
      10
    ),
    prepStartDate: sanitizeString(
      rawSettings.prepStartDate,
      DEFAULT_SETTINGS.prepStartDate
    ),
    examTargetLabel: migratedExamLabel,
    examTargetDate: migratedExamDate,
    theme,
    geminiModel:
      sanitizeString(rawSettings.geminiModel, DEFAULT_SETTINGS.geminiModel).trim() ||
      DEFAULT_SETTINGS.geminiModel,
  };

  // Roadmap Progress
  const roadmapProgress: Record<string, RoadmapProgressItem> = {};
  if (isPlainObject(raw.roadmapProgress)) {
    for (const [key, val] of Object.entries(raw.roadmapProgress)) {
      if (!isPlainObject(val)) continue;
      const manual =
        val.manualStatus === "Not Started" ||
        val.manualStatus === "In Progress" ||
        val.manualStatus === "Completed"
          ? val.manualStatus
          : null;
      roadmapProgress[key] = {
        conceptDone: Boolean(val.conceptDone),
        numericalDone: Boolean(val.numericalDone),
        pyqDone: Boolean(val.pyqDone),
        revisionDone: Boolean(val.revisionDone),
        secondRevisionDone: Boolean(val.secondRevisionDone),
        notes: sanitizeString(val.notes, ""),
        manualStatus: manual,
        updatedAt: typeof val.updatedAt === "string" ? val.updatedAt : undefined,
      };
    }
  }

  // Study Logs
  const studyLogs: DailyStudyLog[] = [];
  if (Array.isArray(raw.studyLogs)) {
    for (const entry of raw.studyLogs) {
      if (!isPlainObject(entry) || typeof entry.date !== "string") continue;
      const solved = sanitizeNumber(entry.questionsSolved, 0, 0);
      const correct = Math.min(solved, sanitizeNumber(entry.correctAnswers, 0, 0));
      studyLogs.push({
        id: sanitizeString(entry.id, `log-${entry.date}`),
        date: entry.date,
        conceptMinutes: sanitizeNumber(entry.conceptMinutes, 0, 0),
        numericalMinutes: sanitizeNumber(entry.numericalMinutes, 0, 0),
        pyqMinutes: sanitizeNumber(entry.pyqMinutes, 0, 0),
        revisionMinutes: sanitizeNumber(entry.revisionMinutes, 0, 0),
        questionsSolved: solved,
        correctAnswers: correct,
        notes: sanitizeString(entry.notes, ""),
        createdAt: sanitizeString(entry.createdAt, ""),
        updatedAt: sanitizeString(entry.updatedAt, ""),
      });
    }
  }

  // Numerical Progress
  const numericalProgress: Record<string, NumericalTopicProgress> = {};
  if (isPlainObject(raw.numericalProgress)) {
    for (const [key, val] of Object.entries(raw.numericalProgress)) {
      if (!isPlainObject(val)) continue;
      const status =
        val.status === "Not Started" ||
        val.status === "Practicing" ||
        val.status === "Strong"
          ? val.status
          : "Not Started";
      numericalProgress[key] = {
        status,
        questionsPracticed: sanitizeNumber(val.questionsPracticed, 0, 0),
        lastPracticedDate:
          typeof val.lastPracticedDate === "string" ? val.lastPracticedDate : undefined,
        notes: typeof val.notes === "string" ? val.notes : undefined,
      };
    }
  }

  // Custom Numerical Topics
  const customNumericalTopics: NumericalTopicDefinition[] = [];
  if (Array.isArray(raw.customNumericalTopics)) {
    for (const item of raw.customNumericalTopics) {
      if (
        !isPlainObject(item) ||
        typeof item.id !== "string" ||
        typeof item.topic !== "string" ||
        typeof item.subject !== "string"
      ) {
        continue;
      }
      customNumericalTopics.push({
        id: item.id,
        subject: item.subject as NumericalTopicDefinition["subject"],
        topic: item.topic,
        focusAreas: sanitizeString(item.focusAreas, ""),
        linkedRoadmapIds: Array.isArray(item.linkedRoadmapIds)
          ? item.linkedRoadmapIds.filter((x): x is string => typeof x === "string")
          : [],
        isCustom: true,
      });
    }
  }

  // Mock Tests
  const mockTests: MockTestEntry[] = [];
  if (Array.isArray(raw.mockTests)) {
    for (const entry of raw.mockTests) {
      if (!isPlainObject(entry) || typeof entry.testName !== "string") continue;
      const totalMarks = Math.max(1, sanitizeNumber(entry.totalMarks, 100, 1));
      const marksObtained = Math.min(totalMarks, sanitizeNumber(entry.marksObtained, 0, 0));
      const attempted = sanitizeNumber(entry.questionsAttempted, 0, 0);
      const correct = Math.min(attempted, sanitizeNumber(entry.correctAnswers, 0, 0));
      const incorrect = Math.min(
        Math.max(0, attempted - correct),
        sanitizeNumber(entry.incorrectAnswers, 0, 0)
      );
      const manualAccuracy =
        typeof entry.manualAccuracy === "number" &&
        Number.isFinite(entry.manualAccuracy)
          ? Math.min(100, Math.max(0, entry.manualAccuracy))
          : null;
      const weakSubjects = Array.isArray(entry.weakSubjects)
        ? entry.weakSubjects.filter(
            (s): s is SubjectName =>
              typeof s === "string" && SUBJECT_NAMES.includes(s as SubjectName)
          )
        : [];
      mockTests.push({
        id: sanitizeString(entry.id, `mock-${Date.now()}`),
        testName: entry.testName,
        date: sanitizeString(entry.date, ""),
        paperOrSubject: sanitizeString(entry.paperOrSubject, "CS Paper 2 Mock"),
        marksObtained,
        totalMarks,
        questionsAttempted: attempted,
        correctAnswers: correct,
        incorrectAnswers: incorrect,
        manualAccuracy,
        weakSubjects,
        weakTopics: Array.isArray(entry.weakTopics)
          ? entry.weakTopics.filter((t): t is string => typeof t === "string")
          : [],
        notes: typeof entry.notes === "string" ? entry.notes : "",
        createdAt: sanitizeString(entry.createdAt, ""),
      });
    }
  }

  // Revisions
  const revisions: RevisionItem[] = [];
  if (Array.isArray(raw.revisions)) {
    for (const item of raw.revisions) {
      if (!isPlainObject(item) || typeof item.topic !== "string") continue;
      const priority =
        item.priority === "High" || item.priority === "Medium" || item.priority === "Low"
          ? item.priority
          : "Medium";
      revisions.push({
        id: sanitizeString(item.id, `rev-${Date.now()}`),
        topic: item.topic,
        subject: sanitizeString(item.subject, "Mixed / General") as RevisionItem["subject"],
        roadmapId: typeof item.roadmapId === "string" ? item.roadmapId : undefined,
        scheduledDate: sanitizeString(item.scheduledDate, ""),
        priority,
        revisionCycle: item.revisionCycle === 2 ? 2 : 1,
        completed: Boolean(item.completed),
        completedAt: typeof item.completedAt === "string" ? item.completedAt : undefined,
        notes: sanitizeString(item.notes, ""),
        createdAt: sanitizeString(item.createdAt, ""),
      });
    }
  }

  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    roadmapProgress,
    studyLogs,
    numericalProgress,
    customNumericalTopics,
    mockTests,
    revisions,
    settings,
  };
}

export function loadTrackerState(): TrackerState {
  if (typeof window === "undefined") return createDefaultState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();
    const parsed: unknown = JSON.parse(raw);
    return sanitizeTrackerState(parsed);
  } catch {
    return createDefaultState();
  }
}

export function saveTrackerState(state: TrackerState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    console.error("Failed to save tracker state to localStorage:", err);
  }
}

export interface BackupEnvelope {
  app: "NET CS JRF TRACKER 2027";
  exportedAt: string;
  schemaVersion: number;
  data: TrackerState;
}

export function createBackupJSON(state: TrackerState): string {
  const envelope: BackupEnvelope = {
    app: "NET CS JRF TRACKER 2027",
    exportedAt: new Date().toISOString(),
    schemaVersion: CURRENT_SCHEMA_VERSION,
    data: state,
  };
  return JSON.stringify(envelope, null, 2);
}

export function parseBackupJSON(jsonText: string): {
  ok: true;
  state: TrackerState;
  exportedAt?: string;
} | {
  ok: false;
  error: string;
} {
  try {
    const parsed: unknown = JSON.parse(jsonText);
    if (!isPlainObject(parsed)) {
      return { ok: false, error: "Invalid backup format: expected a JSON object." };
    }

    let candidate: unknown = parsed;
    let exportedAt: string | undefined;

    if ("data" in parsed && isPlainObject(parsed.data)) {
      if ("app" in parsed && parsed.app !== "NET CS JRF TRACKER 2027") {
        return {
          ok: false,
          error: "This backup file belongs to a different application.",
        };
      }
      candidate = parsed.data;
      if (typeof parsed.exportedAt === "string") {
        exportedAt = parsed.exportedAt;
      }
    }

    if (!isPlainObject(candidate)) {
      return { ok: false, error: "Backup payload is missing valid tracker data." };
    }

    const hasExpectedKeys =
      "roadmapProgress" in candidate ||
      "studyLogs" in candidate ||
      "settings" in candidate ||
      "mockTests" in candidate ||
      "revisions" in candidate;

    if (!hasExpectedKeys) {
      return {
        ok: false,
        error: "Unrecognized backup structure. No valid tracker fields found.",
      };
    }

    return {
      ok: true,
      state: sanitizeTrackerState(candidate),
      exportedAt,
    };
  } catch (err) {
    return {
      ok: false,
      error:
        err instanceof Error
          ? `Invalid JSON syntax: ${err.message}`
          : "Could not parse backup file.",
    };
  }
}
