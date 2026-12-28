export type SubjectId =
  | "dbms"
  | "os"
  | "cn"
  | "dsa"
  | "discrete-math"
  | "toc"
  | "compiler-design"
  | "coa"
  | "software-engineering"
  | "programming-languages"
  | "ai"
  | "computer-graphics";

export type SubjectName =
  | "DBMS"
  | "Operating Systems"
  | "Computer Networks"
  | "Data Structures and Algorithms"
  | "Discrete Mathematics"
  | "Theory of Computation"
  | "Compiler Design"
  | "Computer Organization and Architecture"
  | "Software Engineering"
  | "Programming Languages"
  | "Artificial Intelligence"
  | "Computer Graphics";

export type NumericalImportance = "High" | "Medium" | "Low";

export type RoadmapStatus = "Not Started" | "In Progress" | "Completed";

export type RoadmapMonthKey =
  | "2027-01"
  | "2027-02"
  | "2027-03"
  | "2027-04"
  | "2027-05"
  | "2027-06"
  | string;

export type WeekdayCode = "Mon" | "Tue" | "Wed" | "Thu" | "Fri" | "Sat" | "Sun";

export type SubjectPriority = "High" | "Medium" | "Low";

export interface UserProfile {
  id: string;
  userId: string;
  email: string;
  fullName: string;
  avatarUrl: string | null;
  targetExam: string;
}

export interface UserRoadmap {
  id: string;
  userId: string;
  title: string;
  description: string;
  sourceTemplateId: string | null;
  isActive: boolean;
  startDate: string;
  endDate: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface RoadmapTopic {
  /** Stable topic key (e.g. YYYY-MM-DD or custom key) */
  id: string;
  /** Database UUID in user_roadmap_topics when persisted in Supabase */
  dbId?: string;
  roadmapId?: string;
  date: string;
  month: RoadmapMonthKey;
  /** Display label for the day (subject name or combined mock label) */
  subjectLabel: string;
  /** Primary subject for single-subject days, or null for combined mock/revision days */
  primarySubject: SubjectName | null;
  /** All subjects covered on this day */
  subjectsCovered: SubjectName[];
  topic: string;
  learningObjectives: string[];
  numericalImportance: NumericalImportance;
  /** Target PYQ / mock questions for this day (defaults to settings.dailyPyqTarget if omitted) */
  pyqTarget?: number;
  isMockOrRevisionDay?: boolean;
  sortOrder?: number;
}

export interface RoadmapProgressItem {
  conceptDone: boolean;
  numericalDone: boolean;
  pyqDone: boolean;
  revisionDone: boolean;
  /** Tracks second revision pass without altering existing first revision status */
  secondRevisionDone?: boolean;
  notes: string;
  /** Optional explicit override; null/undefined means derived automatically from checkboxes */
  manualStatus?: RoadmapStatus | null;
  updatedAt?: string;
}

export interface DailyStudyLog {
  id: string;
  date: string; // YYYY-MM-DD
  conceptMinutes: number;
  numericalMinutes: number;
  pyqMinutes: number;
  revisionMinutes: number;
  questionsSolved: number;
  correctAnswers: number;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export type NumericalPracticeStatus = "Not Started" | "Practicing" | "Strong";

export interface NumericalTopicDefinition {
  id: string;
  subject: SubjectName;
  topic: string;
  focusAreas: string;
  linkedRoadmapIds: string[];
  isCustom?: boolean;
}

export interface NumericalTopicProgress {
  status: NumericalPracticeStatus;
  questionsPracticed: number;
  lastPracticedDate?: string;
  notes?: string;
}

export interface PyqProgressRecord {
  id?: string;
  topicKey: string;
  roadmapTopicId?: string | null;
  subject: string;
  targetQuestions: number;
  solvedQuestions: number;
  correctQuestions: number;
  completed: boolean;
  lastPracticedDate?: string | null;
  notes: string;
}

export interface MockTestEntry {
  id: string;
  testName: string;
  date: string; // YYYY-MM-DD
  paperOrSubject: string;
  marksObtained: number;
  totalMarks: number;
  questionsAttempted: number;
  correctAnswers: number;
  incorrectAnswers: number;
  /** Optional manual accuracy percentage override (0-100); null/undefined derives from correct/attempted */
  manualAccuracy?: number | null;
  /** Weak CS subjects identified in this test */
  weakSubjects?: SubjectName[];
  weakTopics: string[];
  notes?: string;
  createdAt: string;
}

export type RevisionPriority = "High" | "Medium" | "Low";

export interface RevisionItem {
  id: string;
  topic: string;
  subject: SubjectName | "Mixed / General";
  roadmapId?: string;
  scheduledDate: string; // YYYY-MM-DD
  priority: RevisionPriority;
  /** 1 = First Revision, 2 = Second Revision */
  revisionCycle?: 1 | 2;
  completed: boolean;
  completedAt?: string;
  notes: string;
  createdAt: string;
}

export type ThemePreference = "light" | "dark" | "system";

export interface StudySettings {
  dailyStudyTargetMinutes: number; // default 240 (4h)
  conceptTargetMinutes: number; // default 90
  numericalTargetMinutes: number; // default 60
  pyqTargetMinutes: number; // default 60
  revisionTargetMinutes: number; // default 30
  dailyPyqTarget: number; // default 20
  weeklyMockQuestionTarget: number; // default 45 (40-50)
  prepStartDate: string; // default 2027-01-01
  examTargetLabel: string; // default "UGC NET CS (Paper 2) & JRF — June 2027"
  /** Optional exact official exam date YYYY-MM-DD; empty string when not yet announced */
  examTargetDate: string;
  theme: ThemePreference;
  geminiModel: string; // default "gemini-2.5-flash"
  subjectPriorities: Partial<Record<SubjectName, SubjectPriority>>;
  studyDays: WeekdayCode[];
  restDays: WeekdayCode[];
  migratedFromLocalAt?: string | null;
}

export interface TrackerState {
  schemaVersion: number;
  profile: UserProfile | null;
  roadmaps: UserRoadmap[];
  activeRoadmapId: string | null;
  roadmapTopics: RoadmapTopic[];
  roadmapProgress: Record<string, RoadmapProgressItem>;
  studyLogs: DailyStudyLog[];
  numericalProgress: Record<string, NumericalTopicProgress>;
  customNumericalTopics: NumericalTopicDefinition[];
  pyqProgress: Record<string, PyqProgressRecord>;
  mockTests: MockTestEntry[];
  revisions: RevisionItem[];
  settings: StudySettings;
}

export interface SubjectMetadata {
  id: SubjectId;
  name: SubjectName;
  shortName: string;
  monthWindow: string;
  accentColor: string; // Hex for charts
  badgeClass: string;
  description: string;
}
