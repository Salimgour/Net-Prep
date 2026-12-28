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

export type RoadmapMonthKey = "2027-01" | "2027-02" | "2027-03" | "2027-04";

export interface RoadmapTopic {
  /** ISO date string YYYY-MM-DD (also serves as stable unique ID) */
  id: string;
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
  isMockOrRevisionDay?: boolean;
}

export interface RoadmapProgressItem {
  conceptDone: boolean;
  numericalDone: boolean;
  pyqDone: boolean;
  revisionDone: boolean;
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
  examTargetLabel: string; // default "UGC NET & JRF — June 2027"
  examTargetDate: string; // default 2027-06-15
  theme: ThemePreference;
  geminiModel: string; // default "gemini-2.5-flash"
}

export interface TrackerState {
  schemaVersion: number;
  roadmapProgress: Record<string, RoadmapProgressItem>;
  studyLogs: DailyStudyLog[];
  numericalProgress: Record<string, NumericalTopicProgress>;
  customNumericalTopics: NumericalTopicDefinition[];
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
