"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
} from "react";
import { getTodayISO } from "@/lib/date";
import { getDefaultRoadmapProgressItem } from "@/lib/metrics";
import {
  createDefaultState,
  loadTrackerState,
  sanitizeTrackerState,
  saveTrackerState,
  STORAGE_KEY,
} from "@/lib/storage";
import {
  DailyStudyLog,
  MockTestEntry,
  NumericalTopicDefinition,
  NumericalTopicProgress,
  RevisionItem,
  RoadmapProgressItem,
  RoadmapStatus,
  StudySettings,
  ThemePreference,
  TrackerState,
} from "@/types/tracker";

type RoadmapCheckboxField =
  | "conceptDone"
  | "numericalDone"
  | "pyqDone"
  | "revisionDone"
  | "secondRevisionDone";

interface TrackerContextValue {
  state: TrackerState;
  hydrated: boolean;
  todayISO: string;
  resolvedTheme: "light" | "dark";
  toggleRoadmapCheckbox: (id: string, field: RoadmapCheckboxField) => void;
  setRoadmapNotes: (id: string, notes: string) => void;
  setRoadmapManualStatus: (id: string, status: RoadmapStatus | null) => void;
  markRoadmapDayComplete: (id: string, complete: boolean) => void;
  upsertStudyLog: (
    payload: Omit<DailyStudyLog, "id" | "createdAt" | "updatedAt"> & { id?: string }
  ) => void;
  deleteStudyLog: (id: string) => void;
  updateNumericalProgress: (
    topicId: string,
    patch: Partial<NumericalTopicProgress>
  ) => void;
  incrementNumericalCount: (topicId: string, delta: number) => void;
  addCustomNumericalTopic: (
    topic: Omit<NumericalTopicDefinition, "id" | "isCustom">
  ) => void;
  deleteCustomNumericalTopic: (id: string) => void;
  addMockTest: (entry: Omit<MockTestEntry, "id" | "createdAt">) => void;
  updateMockTest: (
    id: string,
    patch: Omit<MockTestEntry, "id" | "createdAt">
  ) => void;
  deleteMockTest: (id: string) => void;
  addRevisionItem: (
    item: Omit<RevisionItem, "id" | "createdAt" | "completed" | "completedAt">
  ) => void;
  toggleRevisionComplete: (id: string) => void;
  updateRevisionItem: (id: string, patch: Partial<RevisionItem>) => void;
  deleteRevisionItem: (id: string) => void;
  updateSettings: (patch: Partial<StudySettings>) => void;
  setTheme: (theme: ThemePreference) => void;
  importBackupState: (nextState: TrackerState) => void;
  resetAllData: () => void;
}

const TrackerContext = createContext<TrackerContextValue | null>(null);

// =======================================================
// External Store for localStorage-backed TrackerState
// =======================================================
const SERVER_DEFAULT_STATE: TrackerState = createDefaultState();
let clientCachedState: TrackerState | null = null;
const storeListeners = new Set<() => void>();

function getTrackerClientSnapshot(): TrackerState {
  if (clientCachedState === null) {
    clientCachedState = loadTrackerState();
  }
  return clientCachedState;
}

function getTrackerServerSnapshot(): TrackerState {
  return SERVER_DEFAULT_STATE;
}

function subscribeTrackerStore(listener: () => void): () => void {
  storeListeners.add(listener);

  const handleStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) {
      try {
        clientCachedState = event.newValue
          ? sanitizeTrackerState(JSON.parse(event.newValue))
          : createDefaultState();
        storeListeners.forEach((l) => l());
      } catch {
        // ignore invalid external write
      }
    }
  };

  if (typeof window !== "undefined") {
    window.addEventListener("storage", handleStorage);
  }

  return () => {
    storeListeners.delete(listener);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", handleStorage);
    }
  };
}

function updateTrackerStore(updater: (prev: TrackerState) => TrackerState): void {
  const prev = getTrackerClientSnapshot();
  const next = updater(prev);
  clientCachedState = next;
  saveTrackerState(next);
  storeListeners.forEach((l) => l());
}

// =======================================================
// External Store for Today ISO & System Theme & Hydration
// =======================================================
let cachedTodayISO = "";
const todayListeners = new Set<() => void>();

function getTodayClientSnapshot(): string {
  const current = getTodayISO();
  if (cachedTodayISO !== current) {
    cachedTodayISO = current;
  }
  return cachedTodayISO;
}

function getTodayServerSnapshot(): string {
  return "";
}

function subscribeToday(listener: () => void): () => void {
  todayListeners.add(listener);
  const timer =
    typeof window !== "undefined"
      ? window.setInterval(() => {
          const next = getTodayISO();
          if (next !== cachedTodayISO) {
            cachedTodayISO = next;
            todayListeners.forEach((l) => l());
          }
        }, 60000)
      : undefined;

  return () => {
    todayListeners.delete(listener);
    if (timer !== undefined && typeof window !== "undefined") {
      window.clearInterval(timer);
    }
  };
}

function subscribeHydrated(): () => void {
  return () => {};
}

function subscribeSystemDark(listener: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  media.addEventListener("change", listener);
  return () => media.removeEventListener("change", listener);
}

function getSystemDarkSnapshot(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

function generateId(prefix: string): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function TrackerProvider({ children }: { children: React.ReactNode }) {
  const state = useSyncExternalStore(
    subscribeTrackerStore,
    getTrackerClientSnapshot,
    getTrackerServerSnapshot
  );

  const hydrated = useSyncExternalStore(
    subscribeHydrated,
    () => true,
    () => false
  );

  const todayISO = useSyncExternalStore(
    subscribeToday,
    getTodayClientSnapshot,
    getTodayServerSnapshot
  );

  const systemDark = useSyncExternalStore(
    subscribeSystemDark,
    getSystemDarkSnapshot,
    () => false
  );

  const resolvedTheme: "light" | "dark" =
    state.settings.theme === "system"
      ? systemDark
        ? "dark"
        : "light"
      : state.settings.theme;

  useEffect(() => {
    if (typeof document === "undefined") return;
    const root = document.documentElement;
    if (resolvedTheme === "dark") {
      root.classList.add("dark");
      root.style.colorScheme = "dark";
    } else {
      root.classList.remove("dark");
      root.style.colorScheme = "light";
    }
  }, [resolvedTheme]);

  const toggleRoadmapCheckbox = useCallback(
    (id: string, field: RoadmapCheckboxField) => {
      const now = new Date().toISOString();
      updateTrackerStore((prev) => {
        const existing: RoadmapProgressItem =
          prev.roadmapProgress[id] ?? getDefaultRoadmapProgressItem();
        return {
          ...prev,
          roadmapProgress: {
            ...prev.roadmapProgress,
            [id]: {
              ...existing,
              [field]: !Boolean(existing[field]),
              manualStatus:
                field === "secondRevisionDone" ? existing.manualStatus : null,
              updatedAt: now,
            },
          },
        };
      });
    },
    []
  );

  const setRoadmapNotes = useCallback((id: string, notes: string) => {
    const now = new Date().toISOString();
    updateTrackerStore((prev) => {
      const existing: RoadmapProgressItem =
        prev.roadmapProgress[id] ?? getDefaultRoadmapProgressItem();
      return {
        ...prev,
        roadmapProgress: {
          ...prev.roadmapProgress,
          [id]: {
            ...existing,
            notes,
            updatedAt: now,
          },
        },
      };
    });
  }, []);

  const setRoadmapManualStatus = useCallback(
    (id: string, status: RoadmapStatus | null) => {
      const now = new Date().toISOString();
      updateTrackerStore((prev) => {
        const existing: RoadmapProgressItem =
          prev.roadmapProgress[id] ?? getDefaultRoadmapProgressItem();
        return {
          ...prev,
          roadmapProgress: {
            ...prev.roadmapProgress,
            [id]: {
              ...existing,
              manualStatus: status,
              updatedAt: now,
            },
          },
        };
      });
    },
    []
  );

  const markRoadmapDayComplete = useCallback((id: string, complete: boolean) => {
    const now = new Date().toISOString();
    updateTrackerStore((prev) => {
      const existing: RoadmapProgressItem =
        prev.roadmapProgress[id] ?? getDefaultRoadmapProgressItem();
      return {
        ...prev,
        roadmapProgress: {
          ...prev.roadmapProgress,
          [id]: {
            ...existing,
            conceptDone: complete,
            numericalDone: complete,
            pyqDone: complete,
            revisionDone: complete,
            manualStatus: null,
            updatedAt: now,
          },
        },
      };
    });
  }, []);

  const upsertStudyLog = useCallback(
    (
      payload: Omit<DailyStudyLog, "id" | "createdAt" | "updatedAt"> & {
        id?: string;
      }
    ) => {
      const now = new Date().toISOString();
      updateTrackerStore((prev) => {
        if (payload.id) {
          const exists = prev.studyLogs.some((l) => l.id === payload.id);
          if (exists) {
            return {
              ...prev,
              studyLogs: prev.studyLogs.map((l) =>
                l.id === payload.id
                  ? {
                      ...l,
                      date: payload.date,
                      conceptMinutes: payload.conceptMinutes,
                      numericalMinutes: payload.numericalMinutes,
                      pyqMinutes: payload.pyqMinutes,
                      revisionMinutes: payload.revisionMinutes,
                      questionsSolved: payload.questionsSolved,
                      correctAnswers: payload.correctAnswers,
                      notes: payload.notes,
                      updatedAt: now,
                    }
                  : l
              ),
            };
          }
        }
        const created: DailyStudyLog = {
          id: payload.id || generateId("log"),
          date: payload.date,
          conceptMinutes: payload.conceptMinutes,
          numericalMinutes: payload.numericalMinutes,
          pyqMinutes: payload.pyqMinutes,
          revisionMinutes: payload.revisionMinutes,
          questionsSolved: payload.questionsSolved,
          correctAnswers: payload.correctAnswers,
          notes: payload.notes,
          createdAt: now,
          updatedAt: now,
        };
        return {
          ...prev,
          studyLogs: [created, ...prev.studyLogs],
        };
      });
    },
    []
  );

  const deleteStudyLog = useCallback((id: string) => {
    updateTrackerStore((prev) => ({
      ...prev,
      studyLogs: prev.studyLogs.filter((l) => l.id !== id),
    }));
  }, []);

  const updateNumericalProgress = useCallback(
    (topicId: string, patch: Partial<NumericalTopicProgress>) => {
      const currentDate = getTodayISO();
      updateTrackerStore((prev) => {
        const existing: NumericalTopicProgress = prev.numericalProgress[
          topicId
        ] ?? {
          status: "Not Started",
          questionsPracticed: 0,
        };
        const nextQuestions =
          patch.questionsPracticed !== undefined
            ? Math.max(0, patch.questionsPracticed)
            : existing.questionsPracticed;
        return {
          ...prev,
          numericalProgress: {
            ...prev.numericalProgress,
            [topicId]: {
              ...existing,
              ...patch,
              questionsPracticed: nextQuestions,
              lastPracticedDate: patch.lastPracticedDate ?? currentDate,
            },
          },
        };
      });
    },
    []
  );

  const incrementNumericalCount = useCallback((topicId: string, delta: number) => {
    const currentDate = getTodayISO();
    updateTrackerStore((prev) => {
      const existing: NumericalTopicProgress = prev.numericalProgress[
        topicId
      ] ?? {
        status: "Not Started",
        questionsPracticed: 0,
      };
      const nextCount = Math.max(0, existing.questionsPracticed + delta);
      const nextStatus =
        existing.status === "Not Started" && nextCount > 0
          ? "Practicing"
          : existing.status;
      return {
        ...prev,
        numericalProgress: {
          ...prev.numericalProgress,
          [topicId]: {
            ...existing,
            status: nextStatus,
            questionsPracticed: nextCount,
            lastPracticedDate: delta > 0 ? currentDate : existing.lastPracticedDate,
          },
        },
      };
    });
  }, []);

  const addCustomNumericalTopic = useCallback(
    (topic: Omit<NumericalTopicDefinition, "id" | "isCustom">) => {
      const newTopic: NumericalTopicDefinition = {
        ...topic,
        id: generateId("num-custom"),
        isCustom: true,
      };
      updateTrackerStore((prev) => ({
        ...prev,
        customNumericalTopics: [...prev.customNumericalTopics, newTopic],
      }));
    },
    []
  );

  const deleteCustomNumericalTopic = useCallback((id: string) => {
    updateTrackerStore((prev) => {
      const nextProgress = { ...prev.numericalProgress };
      delete nextProgress[id];
      return {
        ...prev,
        customNumericalTopics: prev.customNumericalTopics.filter(
          (t) => t.id !== id
        ),
        numericalProgress: nextProgress,
      };
    });
  }, []);

  const addMockTest = useCallback(
    (entry: Omit<MockTestEntry, "id" | "createdAt">) => {
      const now = new Date().toISOString();
      const created: MockTestEntry = {
        ...entry,
        id: generateId("mock"),
        createdAt: now,
      };
      updateTrackerStore((prev) => ({
        ...prev,
        mockTests: [created, ...prev.mockTests],
      }));
    },
    []
  );

  const updateMockTest = useCallback(
    (id: string, patch: Omit<MockTestEntry, "id" | "createdAt">) => {
      updateTrackerStore((prev) => ({
        ...prev,
        mockTests: prev.mockTests.map((t) =>
          t.id === id ? { ...t, ...patch } : t
        ),
      }));
    },
    []
  );

  const deleteMockTest = useCallback((id: string) => {
    updateTrackerStore((prev) => ({
      ...prev,
      mockTests: prev.mockTests.filter((t) => t.id !== id),
    }));
  }, []);

  const addRevisionItem = useCallback(
    (
      item: Omit<RevisionItem, "id" | "createdAt" | "completed" | "completedAt">
    ) => {
      const now = new Date().toISOString();
      const created: RevisionItem = {
        ...item,
        id: generateId("rev"),
        completed: false,
        createdAt: now,
      };
      updateTrackerStore((prev) => ({
        ...prev,
        revisions: [created, ...prev.revisions],
      }));
    },
    []
  );

  const toggleRevisionComplete = useCallback((id: string) => {
    const today = getTodayISO();
    updateTrackerStore((prev) => ({
      ...prev,
      revisions: prev.revisions.map((item) => {
        if (item.id !== id) return item;
        const nextCompleted = !item.completed;
        return {
          ...item,
          completed: nextCompleted,
          completedAt: nextCompleted ? today : undefined,
        };
      }),
    }));
  }, []);

  const updateRevisionItem = useCallback(
    (id: string, patch: Partial<RevisionItem>) => {
      updateTrackerStore((prev) => ({
        ...prev,
        revisions: prev.revisions.map((item) =>
          item.id === id ? { ...item, ...patch } : item
        ),
      }));
    },
    []
  );

  const deleteRevisionItem = useCallback((id: string) => {
    updateTrackerStore((prev) => ({
      ...prev,
      revisions: prev.revisions.filter((item) => item.id !== id),
    }));
  }, []);

  const updateSettings = useCallback((patch: Partial<StudySettings>) => {
    updateTrackerStore((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        ...patch,
      },
    }));
  }, []);

  const setTheme = useCallback((theme: ThemePreference) => {
    updateTrackerStore((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        theme,
      },
    }));
  }, []);

  const importBackupState = useCallback((nextState: TrackerState) => {
    updateTrackerStore(() => sanitizeTrackerState(nextState));
  }, []);

  const resetAllData = useCallback(() => {
    updateTrackerStore(() => createDefaultState());
  }, []);

  const value = useMemo<TrackerContextValue>(
    () => ({
      state,
      hydrated,
      todayISO,
      resolvedTheme,
      toggleRoadmapCheckbox,
      setRoadmapNotes,
      setRoadmapManualStatus,
      markRoadmapDayComplete,
      upsertStudyLog,
      deleteStudyLog,
      updateNumericalProgress,
      incrementNumericalCount,
      addCustomNumericalTopic,
      deleteCustomNumericalTopic,
      addMockTest,
      updateMockTest,
      deleteMockTest,
      addRevisionItem,
      toggleRevisionComplete,
      updateRevisionItem,
      deleteRevisionItem,
      updateSettings,
      setTheme,
      importBackupState,
      resetAllData,
    }),
    [
      state,
      hydrated,
      todayISO,
      resolvedTheme,
      toggleRoadmapCheckbox,
      setRoadmapNotes,
      setRoadmapManualStatus,
      markRoadmapDayComplete,
      upsertStudyLog,
      deleteStudyLog,
      updateNumericalProgress,
      incrementNumericalCount,
      addCustomNumericalTopic,
      deleteCustomNumericalTopic,
      addMockTest,
      updateMockTest,
      deleteMockTest,
      addRevisionItem,
      toggleRevisionComplete,
      updateRevisionItem,
      deleteRevisionItem,
      updateSettings,
      setTheme,
      importBackupState,
      resetAllData,
    ]
  );

  return (
    <TrackerContext.Provider value={value}>{children}</TrackerContext.Provider>
  );
}

export function useTracker(): TrackerContextValue {
  const ctx = useContext(TrackerContext);
  if (!ctx) {
    throw new Error("useTracker must be used within a TrackerProvider");
  }
  return ctx;
}
