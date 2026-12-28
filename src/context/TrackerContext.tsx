"use client";

import { useRouter } from "next/navigation";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { getTodayISO } from "@/lib/date";
import { getDefaultRoadmapProgressItem } from "@/lib/metrics";
import {
  createDefaultState,
  detectLegacyLocalData,
  getLocalMigrationMarkerKey,
  type LegacyLocalDetectionResult,
} from "@/lib/storage";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import type { SupabasePublicConfig } from "@/lib/supabase/env";
import type { MigrationConflictMode } from "@/lib/supabase/migration";
import type {
  AiCoachHistoryPayload,
  DefaultTemplateInfo,
  UserTrackerBootstrapPayload,
} from "@/lib/supabase/tracker-dal";
import {
  DailyStudyLog,
  MockTestEntry,
  NumericalImportance,
  NumericalTopicDefinition,
  NumericalTopicProgress,
  RevisionItem,
  RoadmapStatus,
  RoadmapTopic,
  StudySettings,
  SubjectName,
  ThemePreference,
  TrackerState,
  UserProfile,
} from "@/types/tracker";

type RoadmapCheckboxField =
  | "conceptDone"
  | "numericalDone"
  | "pyqDone"
  | "revisionDone"
  | "secondRevisionDone";

export type SyncStatus = "idle" | "syncing" | "saved" | "error";

export interface AddOrUpdateTopicPayload {
  date: string;
  subjectLabel: string;
  primarySubject: SubjectName | null;
  subjectsCovered: SubjectName[];
  topic: string;
  learningObjectives: string[];
  numericalImportance: NumericalImportance;
  pyqTarget?: number;
  isMockOrRevisionDay?: boolean;
}

interface TrackerContextValue {
  state: TrackerState;
  aiHistory: AiCoachHistoryPayload;
  defaultTemplate: DefaultTemplateInfo;
  needsRoadmapSetup: boolean;
  hydrated: boolean;
  todayISO: string;
  resolvedTheme: "light" | "dark";
  syncStatus: SyncStatus;
  syncError: string | null;
  legacyLocalData: LegacyLocalDetectionResult;
  legacyAlreadyMigrated: boolean;
  migrationPromptDismissed: boolean;
  dismissMigrationPrompt: () => void;
  toggleRoadmapCheckbox: (id: string, field: RoadmapCheckboxField) => void;
  setRoadmapNotes: (id: string, notes: string) => void;
  setRoadmapManualStatus: (id: string, status: RoadmapStatus | null) => void;
  markRoadmapDayComplete: (id: string, complete: boolean) => void;
  copyDefaultRoadmap: (title?: string) => Promise<void>;
  createCustomRoadmap: (params: {
    title: string;
    description?: string;
    startDate?: string;
    endDate?: string;
  }) => Promise<void>;
  switchRoadmap: (roadmapId: string) => Promise<void>;
  renameRoadmap: (roadmapId: string, title: string) => Promise<void>;
  deleteRoadmap: (roadmapId: string) => Promise<void>;
  addRoadmapTopic: (topic: AddOrUpdateTopicPayload) => Promise<void>;
  updateRoadmapTopic: (
    topicKey: string,
    patch: Partial<AddOrUpdateTopicPayload>
  ) => Promise<void>;
  deleteRoadmapTopic: (topicKey: string) => Promise<void>;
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
  updateProfile: (patch: Partial<Pick<UserProfile, "fullName" | "targetExam">>) => Promise<void>;
  setTheme: (theme: ThemePreference) => void;
  importBackupState: (
    nextState: TrackerState,
    conflictMode?: MigrationConflictMode
  ) => Promise<{ ok: boolean; error?: string }>;
  migrateLocalData: (
    conflictMode?: MigrationConflictMode,
    applySettings?: boolean
  ) => Promise<{
    ok: boolean;
    requiresConfirmation?: boolean;
    existingCloudCounts?: {
      roadmapTopicsCompleted: number;
      studyLogs: number;
      mockTests: number;
      revisions: number;
      numericals: number;
    };
    error?: string;
  }>;
  resetAllData: () => Promise<void>;
  refreshFromServer: () => Promise<void>;
  updateAiHistoryState: (next: AiCoachHistoryPayload) => void;
  signOut: () => Promise<void>;
}

const TrackerContext = createContext<TrackerContextValue | null>(null);

// =======================================================
// External Stores (Hydration, Today ISO, System Dark)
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

const EMPTY_LEGACY: LegacyLocalDetectionResult = {
  hasData: false,
  rawState: null,
  summary: null,
};

let legacySnapshotCacheKey = "";
let legacySnapshotCache: LegacyLocalDetectionResult = EMPTY_LEGACY;

function getLegacyClientSnapshot(): LegacyLocalDetectionResult {
  if (typeof window === "undefined") return EMPTY_LEGACY;
  const raw = window.localStorage.getItem("net_cs_jrf_tracker_2027_v1") ?? "";
  if (raw !== legacySnapshotCacheKey) {
    legacySnapshotCacheKey = raw;
    legacySnapshotCache = detectLegacyLocalData();
  }
  return legacySnapshotCache;
}

function generateUuid(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

function makeDefaultFallbackPayload(): UserTrackerBootstrapPayload {
  return {
    state: createDefaultState(),
    aiHistory: { latestAnalysis: null, chatMessages: [] },
    defaultTemplate: {
      id: "ugc-net-cs-2027-default",
      title: "UGC NET CS (Paper 2) & JRF — Jan to Jun 2027",
      description:
        "Complete 181-day Computer Science Paper 2 preparation roadmap.",
      examTarget: "UGC NET CS (Paper 2) & JRF — June 2027",
      topicCount: 181,
    },
    needsRoadmapSetup: false,
  };
}

export function TrackerProvider({
  children,
  initialPayload,
  supabaseConfig,
}: {
  children: React.ReactNode;
  initialPayload?: UserTrackerBootstrapPayload;
  supabaseConfig?: SupabasePublicConfig;
}) {
  const router = useRouter();
  const basePayload = initialPayload ?? makeDefaultFallbackPayload();

  const [state, setState] = useState<TrackerState>(basePayload.state);
  const [aiHistory, setAiHistory] = useState<AiCoachHistoryPayload>(
    basePayload.aiHistory
  );
  const [defaultTemplate, setDefaultTemplate] = useState<DefaultTemplateInfo>(
    basePayload.defaultTemplate
  );
  const [needsRoadmapSetup, setNeedsRoadmapSetup] = useState<boolean>(
    basePayload.needsRoadmapSetup
  );
  const [syncStatus, setSyncStatus] = useState<SyncStatus>("idle");
  const [syncError, setSyncError] = useState<string | null>(null);
  const [migrationPromptDismissed, setMigrationPromptDismissed] = useState(false);

  const stateRef = useRef<TrackerState>(state);
  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  const noteTimersRef = useRef<Record<string, ReturnType<typeof setTimeout>>>(
    {}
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

  const legacyLocalData = useSyncExternalStore(
    subscribeHydrated,
    getLegacyClientSnapshot,
    () => EMPTY_LEGACY
  );

  const userId = state.profile?.userId ?? "";
  const [localMigrationMarked, setLocalMigrationMarked] = useState<boolean>(() => {
    if (typeof window === "undefined" || !userId) return false;
    return Boolean(window.localStorage.getItem(getLocalMigrationMarkerKey(userId)));
  });

  const legacyAlreadyMigrated =
    Boolean(state.settings.migratedFromLocalAt) || localMigrationMarked;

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

  const applyBootstrapPayload = useCallback(
    (payload: UserTrackerBootstrapPayload) => {
      setState(payload.state);
      setAiHistory(payload.aiHistory);
      setDefaultTemplate(payload.defaultTemplate);
      setNeedsRoadmapSetup(payload.needsRoadmapSetup);
    },
    []
  );

  const apiCall = useCallback(
    async <T = Record<string, unknown>>(
      url: string,
      options?: RequestInit
    ): Promise<{ ok: boolean; data?: T; error?: string }> => {
      setSyncStatus("syncing");
      setSyncError(null);
      try {
        const res = await fetch(url, {
          ...options,
          headers: {
            "Content-Type": "application/json",
            ...(options?.headers ?? {}),
          },
        });
        if (res.status === 401) {
          router.replace("/login");
          return { ok: false, error: "Session expired. Please sign in again." };
        }
        const json = (await res.json()) as T & { error?: string };
        if (!res.ok) {
          const errMsg = json.error || `Request failed (${res.status})`;
          setSyncStatus("error");
          setSyncError(errMsg);
          return { ok: false, error: errMsg };
        }
        setSyncStatus("saved");
        return { ok: true, data: json };
      } catch (err) {
        const errMsg = err instanceof Error ? err.message : "Network error.";
        setSyncStatus("error");
        setSyncError(errMsg);
        return { ok: false, error: errMsg };
      }
    },
    [router]
  );

  const refreshFromServer = useCallback(async () => {
    const res = await apiCall<UserTrackerBootstrapPayload>(
      "/api/tracker/bootstrap",
      { method: "GET" }
    );
    if (res.ok && res.data) {
      applyBootstrapPayload(res.data);
    }
  }, [apiCall, applyBootstrapPayload]);

  // Roadmap Progress Mutations
  const toggleRoadmapCheckbox = useCallback(
    (id: string, field: RoadmapCheckboxField) => {
      const now = new Date().toISOString();
      const roadmapId = stateRef.current.activeRoadmapId;
      const prevItem =
        stateRef.current.roadmapProgress[id] ?? getDefaultRoadmapProgressItem();
      const nextVal = !Boolean(prevItem[field]);

      setState((prev) => {
        const existing = prev.roadmapProgress[id] ?? getDefaultRoadmapProgressItem();
        const nextPyq = { ...prev.pyqProgress };
        if (field === "pyqDone") {
          const topicDef = prev.roadmapTopics.find((t) => t.id === id);
          const targetQs = topicDef?.pyqTarget ?? prev.settings.dailyPyqTarget;
          nextPyq[id] = {
            ...(nextPyq[id] ?? {
              topicKey: id,
              subject: topicDef?.primarySubject || topicDef?.subjectLabel || "Mixed",
              targetQuestions: targetQs,
              solvedQuestions: 0,
              correctQuestions: 0,
              completed: false,
              notes: "",
            }),
            completed: nextVal,
            solvedQuestions: nextVal
              ? Math.max(nextPyq[id]?.solvedQuestions ?? 0, targetQs)
              : 0,
          };
        }
        return {
          ...prev,
          roadmapProgress: {
            ...prev.roadmapProgress,
            [id]: {
              ...existing,
              [field]: nextVal,
              manualStatus:
                field === "secondRevisionDone" ? existing.manualStatus : null,
              updatedAt: now,
            },
          },
          pyqProgress: nextPyq,
        };
      });

      if (roadmapId) {
        void apiCall("/api/tracker/roadmap/topics", {
          method: "POST",
          body: JSON.stringify({
            action: "toggle-checkbox",
            roadmapId,
            topicKey: id,
            field,
            value: nextVal,
          }),
        });
      }
    },
    [apiCall]
  );

  const setRoadmapNotes = useCallback(
    (id: string, notes: string) => {
      const now = new Date().toISOString();
      const roadmapId = stateRef.current.activeRoadmapId;

      setState((prev) => {
        const existing = prev.roadmapProgress[id] ?? getDefaultRoadmapProgressItem();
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

      if (roadmapId) {
        if (noteTimersRef.current[id]) {
          clearTimeout(noteTimersRef.current[id]);
        }
        noteTimersRef.current[id] = setTimeout(() => {
          void apiCall("/api/tracker/roadmap/topics", {
            method: "POST",
            body: JSON.stringify({
              action: "set-notes",
              roadmapId,
              topicKey: id,
              notes,
            }),
          });
        }, 500);
      }
    },
    [apiCall]
  );

  const setRoadmapManualStatus = useCallback(
    (id: string, status: RoadmapStatus | null) => {
      const now = new Date().toISOString();
      const roadmapId = stateRef.current.activeRoadmapId;

      setState((prev) => {
        const existing = prev.roadmapProgress[id] ?? getDefaultRoadmapProgressItem();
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

      if (roadmapId) {
        void apiCall("/api/tracker/roadmap/topics", {
          method: "POST",
          body: JSON.stringify({
            action: "set-status",
            roadmapId,
            topicKey: id,
            status,
          }),
        });
      }
    },
    [apiCall]
  );

  const markRoadmapDayComplete = useCallback(
    (id: string, complete: boolean) => {
      const now = new Date().toISOString();
      const roadmapId = stateRef.current.activeRoadmapId;

      setState((prev) => {
        const existing = prev.roadmapProgress[id] ?? getDefaultRoadmapProgressItem();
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

      if (roadmapId) {
        void apiCall("/api/tracker/roadmap/topics", {
          method: "POST",
          body: JSON.stringify({
            action: "mark-all",
            roadmapId,
            topicKey: id,
            completed: complete,
          }),
        });
      }
    },
    [apiCall]
  );

  // Roadmap Management Actions
  const copyDefaultRoadmap = useCallback(
    async (title?: string) => {
      const res = await apiCall<{ payload: UserTrackerBootstrapPayload }>(
        "/api/tracker/roadmap",
        {
          method: "POST",
          body: JSON.stringify({ action: "copy-template", title }),
        }
      );
      if (res.ok && res.data?.payload) {
        applyBootstrapPayload(res.data.payload);
      }
    },
    [apiCall, applyBootstrapPayload]
  );

  const createCustomRoadmap = useCallback(
    async (params: {
      title: string;
      description?: string;
      startDate?: string;
      endDate?: string;
    }) => {
      const res = await apiCall<{ payload: UserTrackerBootstrapPayload }>(
        "/api/tracker/roadmap",
        {
          method: "POST",
          body: JSON.stringify({ action: "create-custom", ...params }),
        }
      );
      if (res.ok && res.data?.payload) {
        applyBootstrapPayload(res.data.payload);
      }
    },
    [apiCall, applyBootstrapPayload]
  );

  const switchRoadmap = useCallback(
    async (roadmapId: string) => {
      const res = await apiCall<{ payload: UserTrackerBootstrapPayload }>(
        "/api/tracker/roadmap",
        {
          method: "POST",
          body: JSON.stringify({ action: "switch", roadmapId }),
        }
      );
      if (res.ok && res.data?.payload) {
        applyBootstrapPayload(res.data.payload);
      }
    },
    [apiCall, applyBootstrapPayload]
  );

  const renameRoadmap = useCallback(
    async (roadmapId: string, title: string) => {
      const res = await apiCall<{ payload: UserTrackerBootstrapPayload }>(
        "/api/tracker/roadmap",
        {
          method: "POST",
          body: JSON.stringify({ action: "rename", roadmapId, title }),
        }
      );
      if (res.ok && res.data?.payload) {
        applyBootstrapPayload(res.data.payload);
      }
    },
    [apiCall, applyBootstrapPayload]
  );

  const deleteRoadmap = useCallback(
    async (roadmapId: string) => {
      const res = await apiCall<{ payload: UserTrackerBootstrapPayload }>(
        "/api/tracker/roadmap",
        {
          method: "POST",
          body: JSON.stringify({ action: "delete", roadmapId }),
        }
      );
      if (res.ok && res.data?.payload) {
        applyBootstrapPayload(res.data.payload);
      }
    },
    [apiCall, applyBootstrapPayload]
  );

  const addRoadmapTopic = useCallback(
    async (topic: AddOrUpdateTopicPayload) => {
      const roadmapId = stateRef.current.activeRoadmapId;
      if (!roadmapId) return;
      const res = await apiCall<{ topic: RoadmapTopic }>(
        "/api/tracker/roadmap/topics",
        {
          method: "POST",
          body: JSON.stringify({
            action: "add-topic",
            roadmapId,
            topic,
          }),
        }
      );
      if (res.ok && res.data?.topic) {
        const added = res.data.topic;
        setState((prev) => ({
          ...prev,
          roadmapTopics: [...prev.roadmapTopics, added].sort((a, b) =>
            a.date.localeCompare(b.date)
          ),
        }));
      }
    },
    [apiCall]
  );

  const updateRoadmapTopic = useCallback(
    async (topicKey: string, patch: Partial<AddOrUpdateTopicPayload>) => {
      const roadmapId = stateRef.current.activeRoadmapId;
      if (!roadmapId) return;

      setState((prev) => ({
        ...prev,
        roadmapTopics: prev.roadmapTopics
          .map((t) => {
            if (t.id !== topicKey) return t;
            const nextDate = patch.date ?? t.date;
            return {
              ...t,
              ...patch,
              date: nextDate,
              month: nextDate.slice(0, 7),
            };
          })
          .sort((a, b) => a.date.localeCompare(b.date)),
      }));

      await apiCall("/api/tracker/roadmap/topics", {
        method: "POST",
        body: JSON.stringify({
          action: "update-topic",
          roadmapId,
          topicKey,
          topic: patch,
        }),
      });
    },
    [apiCall]
  );

  const deleteRoadmapTopic = useCallback(
    async (topicKey: string) => {
      const roadmapId = stateRef.current.activeRoadmapId;
      if (!roadmapId) return;

      setState((prev) => {
        const nextProgress = { ...prev.roadmapProgress };
        delete nextProgress[topicKey];
        return {
          ...prev,
          roadmapTopics: prev.roadmapTopics.filter((t) => t.id !== topicKey),
          roadmapProgress: nextProgress,
        };
      });

      await apiCall("/api/tracker/roadmap/topics", {
        method: "POST",
        body: JSON.stringify({
          action: "delete-topic",
          roadmapId,
          topicKey,
        }),
      });
    },
    [apiCall]
  );

  // Study Logs
  const upsertStudyLog = useCallback(
    (
      payload: Omit<DailyStudyLog, "id" | "createdAt" | "updatedAt"> & {
        id?: string;
      }
    ) => {
      const now = new Date().toISOString();
      const targetId = payload.id || generateUuid();

      setState((prev) => {
        const matchIdx = prev.studyLogs.findIndex(
          (l) => l.id === payload.id || l.date === payload.date
        );
        if (matchIdx >= 0) {
          return {
            ...prev,
            studyLogs: prev.studyLogs.map((l, idx) =>
              idx === matchIdx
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
        const created: DailyStudyLog = {
          id: targetId,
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

      void apiCall<{ log: DailyStudyLog }>("/api/tracker/study-logs", {
        method: "POST",
        body: JSON.stringify({ ...payload, id: targetId }),
      }).then((res) => {
        if (res.ok && res.data?.log) {
          const saved = res.data.log;
          setState((prev) => ({
            ...prev,
            studyLogs: prev.studyLogs.map((l) =>
              l.id === targetId || l.date === saved.date ? saved : l
            ),
          }));
        }
      });
    },
    [apiCall]
  );

  const deleteStudyLog = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        studyLogs: prev.studyLogs.filter((l) => l.id !== id),
      }));
      void apiCall(`/api/tracker/study-logs?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
    },
    [apiCall]
  );

  // Numericals
  const updateNumericalProgress = useCallback(
    (topicId: string, patch: Partial<NumericalTopicProgress>) => {
      const currentDate = getTodayISO();
      const existing = stateRef.current.numericalProgress[topicId] ?? {
        status: "Not Started",
        questionsPracticed: 0,
      };
      const nextQuestions =
        patch.questionsPracticed !== undefined
          ? Math.max(0, patch.questionsPracticed)
          : existing.questionsPracticed;
      const merged: NumericalTopicProgress = {
        ...existing,
        ...patch,
        questionsPracticed: nextQuestions,
        lastPracticedDate: patch.lastPracticedDate ?? currentDate,
      };

      setState((prev) => ({
        ...prev,
        numericalProgress: {
          ...prev.numericalProgress,
          [topicId]: merged,
        },
      }));

      void apiCall("/api/tracker/numericals", {
        method: "POST",
        body: JSON.stringify({
          action: "update",
          topicId,
          status: merged.status,
          questionsPracticed: merged.questionsPracticed,
          lastPracticedDate: merged.lastPracticedDate,
          notes: merged.notes,
        }),
      });
    },
    [apiCall]
  );

  const incrementNumericalCount = useCallback(
    (topicId: string, delta: number) => {
      const currentDate = getTodayISO();
      const existing = stateRef.current.numericalProgress[topicId] ?? {
        status: "Not Started",
        questionsPracticed: 0,
      };
      const nextCount = Math.max(0, existing.questionsPracticed + delta);
      const nextStatus =
        existing.status === "Not Started" && nextCount > 0
          ? "Practicing"
          : existing.status;
      const nextDate = delta > 0 ? currentDate : existing.lastPracticedDate;

      setState((prev) => ({
        ...prev,
        numericalProgress: {
          ...prev.numericalProgress,
          [topicId]: {
            ...existing,
            status: nextStatus,
            questionsPracticed: nextCount,
            lastPracticedDate: nextDate,
          },
        },
      }));

      void apiCall("/api/tracker/numericals", {
        method: "POST",
        body: JSON.stringify({
          action: "update",
          topicId,
          status: nextStatus,
          questionsPracticed: nextCount,
          lastPracticedDate: nextDate,
        }),
      });
    },
    [apiCall]
  );

  const addCustomNumericalTopic = useCallback(
    (topic: Omit<NumericalTopicDefinition, "id" | "isCustom">) => {
      const id = `custom-num-${generateUuid().slice(0, 8)}`;
      const created: NumericalTopicDefinition = {
        ...topic,
        id,
        isCustom: true,
      };
      setState((prev) => ({
        ...prev,
        customNumericalTopics: [...prev.customNumericalTopics, created],
      }));

      void apiCall("/api/tracker/numericals", {
        method: "POST",
        body: JSON.stringify({
          action: "add-custom",
          customTopic: created,
        }),
      });
    },
    [apiCall]
  );

  const deleteCustomNumericalTopic = useCallback(
    (id: string) => {
      setState((prev) => {
        const nextProg = { ...prev.numericalProgress };
        delete nextProg[id];
        return {
          ...prev,
          customNumericalTopics: prev.customNumericalTopics.filter(
            (t) => t.id !== id
          ),
          numericalProgress: nextProg,
        };
      });
      void apiCall(
        `/api/tracker/numericals?topicId=${encodeURIComponent(id)}`,
        { method: "DELETE" }
      );
    },
    [apiCall]
  );

  // Mock Tests
  const addMockTest = useCallback(
    (entry: Omit<MockTestEntry, "id" | "createdAt">) => {
      const id = generateUuid();
      const now = new Date().toISOString();
      const created: MockTestEntry = {
        ...entry,
        id,
        createdAt: now,
      };
      setState((prev) => ({
        ...prev,
        mockTests: [created, ...prev.mockTests],
      }));

      void apiCall("/api/tracker/mock-tests", {
        method: "POST",
        body: JSON.stringify({ ...entry, id }),
      });
    },
    [apiCall]
  );

  const updateMockTest = useCallback(
    (id: string, patch: Omit<MockTestEntry, "id" | "createdAt">) => {
      setState((prev) => ({
        ...prev,
        mockTests: prev.mockTests.map((t) =>
          t.id === id ? { ...t, ...patch } : t
        ),
      }));

      void apiCall("/api/tracker/mock-tests", {
        method: "POST",
        body: JSON.stringify({ ...patch, id }),
      });
    },
    [apiCall]
  );

  const deleteMockTest = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        mockTests: prev.mockTests.filter((t) => t.id !== id),
      }));
      void apiCall(`/api/tracker/mock-tests?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
    },
    [apiCall]
  );

  // Revisions
  const addRevisionItem = useCallback(
    (
      item: Omit<RevisionItem, "id" | "createdAt" | "completed" | "completedAt">
    ) => {
      const id = generateUuid();
      const now = new Date().toISOString();
      const created: RevisionItem = {
        ...item,
        id,
        completed: false,
        createdAt: now,
      };
      setState((prev) => ({
        ...prev,
        revisions: [created, ...prev.revisions],
      }));

      void apiCall("/api/tracker/revisions", {
        method: "POST",
        body: JSON.stringify({ action: "create", ...item, id }),
      });
    },
    [apiCall]
  );

  const toggleRevisionComplete = useCallback(
    (id: string) => {
      const today = getTodayISO();
      const current = stateRef.current.revisions.find((r) => r.id === id);
      const nextCompleted = current ? !current.completed : true;

      setState((prev) => ({
        ...prev,
        revisions: prev.revisions.map((item) =>
          item.id === id
            ? {
                ...item,
                completed: nextCompleted,
                completedAt: nextCompleted ? today : undefined,
              }
            : item
        ),
      }));

      void apiCall("/api/tracker/revisions", {
        method: "POST",
        body: JSON.stringify({
          action: "toggle",
          id,
          completed: nextCompleted,
        }),
      });
    },
    [apiCall]
  );

  const updateRevisionItem = useCallback(
    (id: string, patch: Partial<RevisionItem>) => {
      setState((prev) => ({
        ...prev,
        revisions: prev.revisions.map((item) =>
          item.id === id ? { ...item, ...patch } : item
        ),
      }));

      if (patch.scheduledDate) {
        void apiCall("/api/tracker/revisions", {
          method: "POST",
          body: JSON.stringify({
            action: "reschedule",
            id,
            scheduledDate: patch.scheduledDate,
          }),
        });
      }
    },
    [apiCall]
  );

  const deleteRevisionItem = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        revisions: prev.revisions.filter((item) => item.id !== id),
      }));
      void apiCall(`/api/tracker/revisions?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
    },
    [apiCall]
  );

  // Settings & Profile
  const updateSettings = useCallback(
    (patch: Partial<StudySettings>) => {
      setState((prev) => ({
        ...prev,
        settings: {
          ...prev.settings,
          ...patch,
        },
      }));

      void apiCall("/api/tracker/preferences", {
        method: "POST",
        body: JSON.stringify({ settings: patch }),
      });
    },
    [apiCall]
  );

  const updateProfile = useCallback(
    async (patch: Partial<Pick<UserProfile, "fullName" | "targetExam">>) => {
      setState((prev) => ({
        ...prev,
        profile: prev.profile ? { ...prev.profile, ...patch } : null,
      }));
      await apiCall("/api/tracker/preferences", {
        method: "POST",
        body: JSON.stringify({ profile: patch }),
      });
    },
    [apiCall]
  );

  const setTheme = useCallback(
    (theme: ThemePreference) => {
      updateSettings({ theme });
    },
    [updateSettings]
  );

  const migrateLocalData = useCallback(
    async (conflictMode?: MigrationConflictMode, applySettings = true) => {
      if (!legacyLocalData.hasData || !legacyLocalData.rawState) {
        return { ok: false, error: "No localStorage tracker data found." };
      }
      const res = await apiCall<{
        ok: true;
        requiresConfirmation?: boolean;
        existingCloudCounts?: {
          roadmapTopicsCompleted: number;
          studyLogs: number;
          mockTests: number;
          revisions: number;
          numericals: number;
        };
        payload?: UserTrackerBootstrapPayload;
      }>("/api/tracker/migrate-local", {
        method: "POST",
        body: JSON.stringify({
          action: "migrate",
          rawLocalState: legacyLocalData.rawState,
          conflictMode,
          applySettings,
        }),
      });

      if (!res.ok || !res.data) {
        return { ok: false, error: res.error || "Migration failed." };
      }

      if (res.data.requiresConfirmation) {
        return {
          ok: true,
          requiresConfirmation: true,
          existingCloudCounts: res.data.existingCloudCounts,
        };
      }

      if (res.data.payload) {
        applyBootstrapPayload(res.data.payload);
      }

      if (typeof window !== "undefined" && userId) {
        window.localStorage.setItem(
          getLocalMigrationMarkerKey(userId),
          new Date().toISOString()
        );
        setLocalMigrationMarked(true);
      }
      setMigrationPromptDismissed(true);

      return { ok: true };
    },
    [apiCall, applyBootstrapPayload, legacyLocalData, userId]
  );

  const importBackupState = useCallback(
    async (
      nextState: TrackerState,
      conflictMode: MigrationConflictMode = "overwrite"
    ) => {
      const res = await apiCall<{ payload?: UserTrackerBootstrapPayload }>(
        "/api/tracker/migrate-local",
        {
          method: "POST",
          body: JSON.stringify({
            action: "migrate",
            rawLocalState: nextState,
            conflictMode,
            applySettings: true,
          }),
        }
      );

      if (!res.ok || !res.data?.payload) {
        return { ok: false, error: res.error || "Failed to import backup." };
      }
      applyBootstrapPayload(res.data.payload);
      return { ok: true };
    },
    [apiCall, applyBootstrapPayload]
  );

  const resetAllData = useCallback(async () => {
    const res = await apiCall<{ payload?: UserTrackerBootstrapPayload }>(
      "/api/tracker/reset",
      {
        method: "POST",
        body: JSON.stringify({ restoreDefaultRoadmap: true }),
      }
    );
    if (res.ok && res.data?.payload) {
      applyBootstrapPayload(res.data.payload);
    }
  }, [apiCall, applyBootstrapPayload]);

  const dismissMigrationPrompt = useCallback(() => {
    setMigrationPromptDismissed(true);
  }, []);

  const updateAiHistoryState = useCallback((next: AiCoachHistoryPayload) => {
    setAiHistory(next);
  }, []);

  const signOut = useCallback(async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      const supabase = createSupabaseBrowserClient(supabaseConfig);
      await supabase.auth.signOut();
    } catch {
      // ignore client cleanup error
    } finally {
      router.replace("/login");
      router.refresh();
    }
  }, [router, supabaseConfig]);

  const value = useMemo<TrackerContextValue>(
    () => ({
      state,
      aiHistory,
      defaultTemplate,
      needsRoadmapSetup,
      hydrated,
      todayISO,
      resolvedTheme,
      syncStatus,
      syncError,
      legacyLocalData,
      legacyAlreadyMigrated,
      migrationPromptDismissed,
      dismissMigrationPrompt,
      toggleRoadmapCheckbox,
      setRoadmapNotes,
      setRoadmapManualStatus,
      markRoadmapDayComplete,
      copyDefaultRoadmap,
      createCustomRoadmap,
      switchRoadmap,
      renameRoadmap,
      deleteRoadmap,
      addRoadmapTopic,
      updateRoadmapTopic,
      deleteRoadmapTopic,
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
      updateProfile,
      setTheme,
      importBackupState,
      migrateLocalData,
      resetAllData,
      refreshFromServer,
      updateAiHistoryState,
      signOut,
    }),
    [
      state,
      aiHistory,
      defaultTemplate,
      needsRoadmapSetup,
      hydrated,
      todayISO,
      resolvedTheme,
      syncStatus,
      syncError,
      legacyLocalData,
      legacyAlreadyMigrated,
      migrationPromptDismissed,
      dismissMigrationPrompt,
      toggleRoadmapCheckbox,
      setRoadmapNotes,
      setRoadmapManualStatus,
      markRoadmapDayComplete,
      copyDefaultRoadmap,
      createCustomRoadmap,
      switchRoadmap,
      renameRoadmap,
      deleteRoadmap,
      addRoadmapTopic,
      updateRoadmapTopic,
      deleteRoadmapTopic,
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
      updateProfile,
      setTheme,
      importBackupState,
      migrateLocalData,
      resetAllData,
      refreshFromServer,
      updateAiHistoryState,
      signOut,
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
