import { NextResponse } from "next/server";
import { getTodayISO } from "@/lib/date";
import { parseJsonBody, requireApiAuth } from "@/lib/supabase/api-auth";
import {
  mapProgressRow,
  mapSessionRow,
} from "@/lib/supabase/learning-dal";
import type { ProblemStatus } from "@/types/learning";

interface ProgressPatchBody {
  trackId?: string;
  problemId?: string;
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
  sessionDate?: string;
}

const VALID_STATUSES = new Set<ProblemStatus>([
  "Not Started",
  "Attempted",
  "Solved",
  "Needs Revision",
]);

function nonNegInt(val: unknown): number {
  const n = Number(val);
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.round(n));
}

function isIsoDateOrNull(val: unknown): val is string | null {
  if (val === null || val === "") return true;
  return typeof val === "string" && /^\d{4}-\d{2}-\d{2}$/.test(val);
}

export async function POST(request: Request) {
  const auth = await requireApiAuth();
  if (!auth.ok) return auth.response;

  const parsed = await parseJsonBody<ProgressPatchBody>(request);
  if (!parsed.ok) return parsed.response;

  const { supabase, user } = auth;
  const b = parsed.body;

  const trackId = b.trackId?.trim();
  const problemId = b.problemId?.trim();

  if (!trackId || !problemId) {
    return NextResponse.json(
      { error: "trackId and problemId are required." },
      { status: 400 }
    );
  }

  if (b.status !== undefined && !VALID_STATUSES.has(b.status)) {
    return NextResponse.json(
      { error: "Invalid problem status." },
      { status: 400 }
    );
  }

  if (
    (b.lastAttemptedDate !== undefined && !isIsoDateOrNull(b.lastAttemptedDate)) ||
    (b.revisionDate !== undefined && !isIsoDateOrNull(b.revisionDate))
  ) {
    return NextResponse.json(
      { error: "Dates must use YYYY-MM-DD format." },
      { status: 400 }
    );
  }

  try {
    const { data: existing, error: fetchErr } = await supabase
      .from("user_problem_progress")
      .select("*")
      .eq("user_id", user.id)
      .eq("problem_id", problemId)
      .maybeSingle();

    if (fetchErr) {
      return NextResponse.json(
        { error: fetchErr.message },
        { status: 500 }
      );
    }

    const prevStatus: ProblemStatus = existing?.status
      ? (existing.status as ProblemStatus)
      : "Not Started";
    const nextStatus: ProblemStatus = b.status ?? prevStatus;

    let nextSolvedAt: string | null = existing?.solved_at
      ? String(existing.solved_at)
      : null;
    if (nextStatus === "Solved" && !nextSolvedAt) {
      nextSolvedAt = new Date().toISOString();
    } else if (nextStatus === "Not Started") {
      nextSolvedAt = null;
    }

    const nextHintsCount =
      b.hintsRevealedCount !== undefined
        ? Math.min(3, Math.max(0, nonNegInt(b.hintsRevealedCount)))
        : Math.min(3, Math.max(0, Number(existing?.hints_revealed_count ?? 0)));

    const nextHintsUsed =
      b.hintsUsed !== undefined
        ? Boolean(b.hintsUsed) || nextHintsCount > 0
        : Boolean(existing?.hints_used) || nextHintsCount > 0;

    const payload = {
      user_id: user.id,
      track_id: trackId,
      problem_id: problemId,
      status: nextStatus,
      attempt_count:
        b.attemptCount !== undefined
          ? nonNegInt(b.attemptCount)
          : Math.max(0, Number(existing?.attempt_count ?? 0)),
      time_spent_minutes:
        b.timeSpentMinutes !== undefined
          ? nonNegInt(b.timeSpentMinutes)
          : Math.max(0, Number(existing?.time_spent_minutes ?? 0)),
      last_attempted_date:
        b.lastAttemptedDate !== undefined
          ? b.lastAttemptedDate || null
          : existing?.last_attempted_date
            ? String(existing.last_attempted_date)
            : null,
      is_favorite:
        b.isFavorite !== undefined
          ? Boolean(b.isFavorite)
          : Boolean(existing?.is_favorite ?? false),
      hints_used: nextHintsUsed,
      hints_revealed_count: nextHintsCount,
      revision_date:
        b.revisionDate !== undefined
          ? b.revisionDate || null
          : existing?.revision_date
            ? String(existing.revision_date)
            : null,
      solved_at: nextSolvedAt,
    };

    const { data: savedRow, error: upsertErr } = await supabase
      .from("user_problem_progress")
      .upsert(payload, { onConflict: "user_id,problem_id" })
      .select("*")
      .single();

    if (upsertErr || !savedRow) {
      return NextResponse.json(
        { error: upsertErr?.message || "Could not save problem progress." },
        { status: 500 }
      );
    }

    // Optionally log practice/solve activity session when transitioning or logging minutes
    let session = null;
    const sessionMins = nonNegInt(b.recordSessionMinutes);
    const transitionedToSolved =
      b.status === "Solved" && prevStatus !== "Solved";
    const transitionedToAttempted =
      b.status === "Attempted" && prevStatus === "Not Started";

    if (sessionMins > 0 || transitionedToSolved || transitionedToAttempted) {
      const sDate =
        b.sessionDate && /^\d{4}-\d{2}-\d{2}$/.test(b.sessionDate)
          ? b.sessionDate
          : getTodayISO();
      const { data: sessRow } = await supabase
        .from("user_learning_sessions")
        .insert({
          user_id: user.id,
          track_id: trackId,
          module_id: b.moduleId ?? null,
          problem_id: problemId,
          session_date: sDate,
          duration_minutes: sessionMins,
          problems_attempted:
            transitionedToAttempted || sessionMins > 0 || transitionedToSolved
              ? 1
              : 0,
          problems_solved: transitionedToSolved ? 1 : 0,
          action_type: b.sessionAction ?? (transitionedToSolved ? "practice" : "attempt"),
          notes: "",
        })
        .select("*")
        .single();
      if (sessRow) {
        session = mapSessionRow(sessRow as Record<string, unknown>);
      }
    }

    return NextResponse.json({
      progress: mapProgressRow(savedRow as Record<string, unknown>),
      session,
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Failed to persist problem progress.",
      },
      { status: 500 }
    );
  }
}
