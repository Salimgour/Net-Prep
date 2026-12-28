import { M01_LESSON, M01_MODULE, M01_PROBLEMS } from "@/data/tracks/java-dsa/modules/m01-arrays";
import { M02_LESSON, M02_MODULE, M02_PROBLEMS } from "@/data/tracks/java-dsa/modules/m02-strings";
import { M03_LESSON, M03_MODULE, M03_PROBLEMS } from "@/data/tracks/java-dsa/modules/m03-searching-sorting";
import { M04_LESSON, M04_MODULE, M04_PROBLEMS } from "@/data/tracks/java-dsa/modules/m04-recursion-backtracking";
import { M05_LESSON, M05_MODULE, M05_PROBLEMS } from "@/data/tracks/java-dsa/modules/m05-linked-lists";
import { M06_LESSON, M06_MODULE, M06_PROBLEMS } from "@/data/tracks/java-dsa/modules/m06-stacks-queues";
import { M07_LESSON, M07_MODULE, M07_PROBLEMS } from "@/data/tracks/java-dsa/modules/m07-hashing";
import { M08_LESSON, M08_MODULE, M08_PROBLEMS } from "@/data/tracks/java-dsa/modules/m08-trees-bst";
import { M09_LESSON, M09_MODULE, M09_PROBLEMS } from "@/data/tracks/java-dsa/modules/m09-heaps";
import { M10_LESSON, M10_MODULE, M10_PROBLEMS } from "@/data/tracks/java-dsa/modules/m10-greedy-dp";
import type {
  LearningLesson,
  LearningModule,
  LearningProblem,
  LearningTrack,
  LearningTrackBundle,
} from "@/types/learning";

export const JAVA_DSA_TRACK: LearningTrack = {
  id: "java-dsa-100",
  slug: "dsa",
  title: "DSA Practice",
  subtitle: "Java Beginner-to-Intermediate Structured Roadmap (100 Problems)",
  description:
    "Master Java Data Structures & Algorithms step-by-step across 10 curated modules—from Arrays and Complexity to Trees, Heaps, and Dynamic Programming.",
  primaryLanguage: "Java",
  weeklyTargetCount: 7,
  iconName: "Code2",
  isActive: true,
  sortOrder: 1,
};

export const JAVA_DSA_MODULES: LearningModule[] = [
  M01_MODULE,
  M02_MODULE,
  M03_MODULE,
  M04_MODULE,
  M05_MODULE,
  M06_MODULE,
  M07_MODULE,
  M08_MODULE,
  M09_MODULE,
  M10_MODULE,
];

export const JAVA_DSA_LESSONS: LearningLesson[] = [
  M01_LESSON,
  M02_LESSON,
  M03_LESSON,
  M04_LESSON,
  M05_LESSON,
  M06_LESSON,
  M07_LESSON,
  M08_LESSON,
  M09_LESSON,
  M10_LESSON,
];

export const JAVA_DSA_PROBLEMS: LearningProblem[] = [
  ...M01_PROBLEMS,
  ...M02_PROBLEMS,
  ...M03_PROBLEMS,
  ...M04_PROBLEMS,
  ...M05_PROBLEMS,
  ...M06_PROBLEMS,
  ...M07_PROBLEMS,
  ...M08_PROBLEMS,
  ...M09_PROBLEMS,
  ...M10_PROBLEMS,
];

export const JAVA_DSA_BUNDLE: LearningTrackBundle = {
  track: JAVA_DSA_TRACK,
  modules: JAVA_DSA_MODULES,
  lessons: JAVA_DSA_LESSONS,
  problems: JAVA_DSA_PROBLEMS,
};
