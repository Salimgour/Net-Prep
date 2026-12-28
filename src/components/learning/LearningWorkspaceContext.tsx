"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import { getTodayISO } from "@/lib/date";
import { getDefaultProblemProgress } from "@/lib/learning-metrics";
import type {
  LearningWorkspacePayload,
  ProblemStatus,
  UserLearningNote,
  UserLearningSession,
  UserProblemProgress,
} from "@/types/learning";

export interface ProgressUpdateInput {
  problemId: string;
  moduleId?: string | null;
  status?: ProblemStatus;
  attemptCount?: number;
  timeSpentMinutes?: number;
  lastAttemptedDate?: string | null;
  isFavorite?: boolean;
  hintsUsed?: boolean;
  hintsRevealedCount?: number;
  revisionDate?: string | null;
  recordSessionMinutes?: number;
  sessionAction?: "practice" | "revision" | "lesson" | "attempt";
}

interface LearningContextValue {
  payload: LearningWorkspacePayload;
  todayISO: string;
  savingId: string | null;
  saveError: string | null;
  updateProblemProgress: (input: ProgressUpdateInput) => Promise<void>;
  saveProblemNotes: (params: {
    problemId: string;
    moduleId?: string | null;
    noteText: string;
    codeSnippet: string;
  }) => Promise<boolean>;
  logPracticeSession: (params: {
    moduleId?: string | null;
    problemId?: string | null;
    sessionDate?: string;
    durationMinutes: number;
    problemsAttempted: number;
    problemsSolved: number;
    actionType?: "practice" | "revision" | "lesson" | "attempt";
    notes?: string;
  }) => Promise<boolean>;
  deletePracticeSession: (id: string) => Promise<void>;
}

const LearningWorkspaceContext = createContext<LearningContextValue | null>(
  null
);

const emptySubscribe = () => () => {};

export function LearningWorkspaceProvider({
  initialPayload,
  children,
}: {
  initialPayload: LearningWorkspacePayload;
  children: React.ReactNode;
}) {
  const [payload, setPayload] =
    useState<LearningWorkspacePayload>(initialPayload);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  const hydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const todayISO = hydrated ? getTodayISO() : "";

  const updateProblemProgress = useCallback(
    async (input: ProgressUpdateInput) => {
      setSaveError(null);
      setSavingId(input.problemId);

      const current: UserProblemProgress =
        payload.progressByProblemId[input.problemId] ??
        getDefaultProblemProgress(input.problemId, payload.track.id);

      const nextHintsCount =
        input.hintsRevealedCount !== undefined
          ? Math.min(3, Math.max(0, input.hintsRevealedCount))
          : current.hintsRevealedCount;

      const nextStatus = input.status ?? current.status;
      const nowISO = new Date().toISOString();

      const optimistic: UserProblemProgress = {
        ...current,
        status: nextStatus,
        attemptCount:
          input.attemptCount !== undefined
            ? Math.max(0, input.attemptCount)
            : current.attemptCount,
        timeSpentMinutes:
          input.timeSpentMinutes !== undefined
            ? Math.max(0, input.timeSpentMinutes)
            : current.timeSpentMinutes,
        lastAttemptedDate:
          input.lastAttemptedDate !== undefined
            ? input.lastAttemptedDate
            : nextStatus !== "Not Started" && !current.lastAttemptedDate
              ? getTodayISO()
              : current.lastAttemptedDate,
        isFavorite:
          input.isFavorite !== undefined
            ? input.isFavorite
            : current.isFavorite,
        hintsUsed:
          input.hintsUsed !== undefined
            ? input.hintsUsed || nextHintsCount > 0
            : current.hintsUsed || nextHintsCount > 0,
        hintsRevealedCount: nextHintsCount,
        revisionDate:
          input.revisionDate !== undefined
            ? input.revisionDate
            : current.revisionDate,
        solvedAt:
          nextStatus === "Solved"
            ? current.solvedAt ?? nowISO
            : nextStatus === "Not Started"
              ? null
              : current.solvedAt,
        updatedAt: nowISO,
      };

      setPayload((prev) => ({
        ...prev,
        progressByProblemId: {
          ...prev.progressByProblemId,
          [input.problemId]: optimistic,
        },
      }));

      if (payload.migrationsPending) {
        setSavingId(null);
        return;
      }

      try {
        const res = await fetch("/api/learning/progress", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            trackId: payload.track.id,
            ...input,
            lastAttemptedDate: optimistic.lastAttemptedDate,
          }),
        });
        const data = (await res.json()) as {
          progress?: UserProblemProgress;
          session?: UserLearningSession | null;
          error?: string;
        };

        if (!res.ok || !data.progress) {
          setSaveError(data.error || "Could not save progress.");
          return;
        }

        setPayload((prev) => ({
          ...prev,
          progressByProblemId: {
            ...prev.progressByProblemId,
            [input.problemId]: data.progress!,
          },
          sessions: data.session
            ? [data.session, ...prev.sessions]
            : prev.sessions,
        }));
      } catch {
        setSaveError("Network error while saving problem progress.");
      } finally {
        setSavingId(null);
      }
    },
    [payload.migrationsPending, payload.progressByProblemId, payload.track.id]
  );

  const saveProblemNotes = useCallback(
    async (params: {
      problemId: string;
      moduleId?: string | null;
      noteText: string;
      codeSnippet: string;
    }) => {
      setSaveError(null);
      setSavingId(params.problemId);
      const nowISO = new Date().toISOString();

      const optimisticNote: UserLearningNote = {
        problemId: params.problemId,
        trackId: payload.track.id,
        moduleId: params.moduleId ?? null,
        noteText: params.noteText,
        codeSnippet: params.codeSnippet,
        updatedAt: nowISO,
      };

      setPayload((prev) => ({
        ...prev,
        notesByProblemId: {
          ...prev.notesByProblemId,
          [params.problemId]: optimisticNote,
        },
      }));

      if (payload.migrationsPending) {
        setSavingId(null);
        return true;
      }

      try {
        const res = await fetch("/api/learning/notes", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            trackId: payload.track.id,
            ...params,
          }),
        });
        const data = (await res.json()) as {
          note?: UserLearningNote;
          error?: string;
        };
        if (!res.ok || !data.note) {
          setSaveError(data.error || "Failed to save notes.");
          return false;
        }
        setPayload((prev) => ({
          ...prev,
          notesByProblemId: {
            ...prev.notesByProblemId,
            [params.problemId]: data.note!,
          },
        }));
        return true;
      } catch {
        setSaveError("Network error while saving notes.");
        return false;
      } finally {
        setSavingId(null);
      }
    },
    [payload.migrationsPending, payload.track.id]
  );

  const logPracticeSession = useCallback(
    async (params: {
      moduleId?: string | null;
      problemId?: string | null;
      sessionDate?: string;
      durationMinutes: number;
      problemsAttempted: number;
      problemsSolved: number;
      actionType?: "practice" | "revision" | "lesson" | "attempt";
      notes?: string;
    }) => {
      setSaveError(null);
      if (payload.migrationsPending) {
        const localSess: UserLearningSession = {
          id: `local-${Date.now()}`,
          trackId: payload.track.id,
          moduleId: params.moduleId ?? null,
          problemId: params.problemId ?? null,
          sessionDate: params.sessionDate || getTodayISO(),
          durationMinutes: params.durationMinutes,
          problemsAttempted: params.problemsAttempted,
          problemsSolved: params.problemsSolved,
          actionType: params.actionType ?? "practice",
          notes: params.notes ?? "",
          createdAt: new Date().toISOString(),
        };
        setPayload((prev) => ({
          ...prev,
          sessions: [localSess, ...prev.sessions],
        }));
        return true;
      }

      try {
        const res = await fetch("/api/learning/sessions", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            trackId: payload.track.id,
            ...params,
          }),
        });
        const data = (await res.json()) as {
          session?: UserLearningSession;
          error?: string;
        };
        if (!res.ok || !data.session) {
          setSaveError(data.error || "Could not log session.");
          return false;
        }
        setPayload((prev) => ({
          ...prev,
          sessions: [data.session!, ...prev.sessions],
        }));
        return true;
      } catch {
        setSaveError("Network error while logging session.");
        return false;
      }
    },
    [payload.migrationsPending, payload.track.id]
  );

  const deletePracticeSession = useCallback(
    async (id: string) => {
      setSaveError(null);
      setPayload((prev) => ({
        ...prev,
        sessions: prev.sessions.filter((s) => s.id !== id),
      }));
      if (payload.migrationsPending) return;
      await fetch(`/api/learning/sessions?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
    },
    [payload.migrationsPending]
  );

  const value = useMemo<LearningContextValue>(
    () => ({
      payload,
      todayISO,
      savingId,
      saveError,
      updateProblemProgress,
      saveProblemNotes,
      logPracticeSession,
      deletePracticeSession,
    }),
    [
      payload,
      todayISO,
      savingId,
      saveError,
      updateProblemProgress,
      saveProblemNotes,
      logPracticeSession,
      deletePracticeSession,
    ]
  );

  return (
    <LearningWorkspaceContext.Provider value={value}>
      {children}
    </LearningWorkspaceContext.Provider>
  );
}

export function useLearningWorkspace(): LearningContextValue {
  const ctx = useContext(LearningWorkspaceContext);
  if (!ctx) {
    throw new Error(
      "useLearningWorkspace must be used inside LearningWorkspaceProvider."
    );
  }
  return ctx;
}
