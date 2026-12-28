import { NextResponse } from "next/server";
import { getTodayISO } from "@/lib/date";
import { parseJsonBody, requireApiAuth } from "@/lib/supabase/api-auth";
import { mapSessionRow } from "@/lib/supabase/learning-dal";

interface CreateSessionBody {
  trackId?: string;
  moduleId?: string | null;
  problemId?: string | null;
  sessionDate?: string;
  durationMinutes?: number;
  problemsAttempted?: number;
  problemsSolved?: number;
  actionType?: "practice" | "revision" | "lesson" | "attempt";
  notes?: string;
}

const VALID_ACTIONS = new Set(["practice", "revision", "lesson", "attempt"]);

function nonNegInt(val: unknown): number {
  const n = Number(val);
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.round(n));
}

export async function POST(request: Request) {
  const auth = await requireApiAuth();
  if (!auth.ok) return auth.response;

  const parsed = await parseJsonBody<CreateSessionBody>(request);
  if (!parsed.ok) return parsed.response;

  const { supabase, user } = auth;
  const b = parsed.body;
  const trackId = b.trackId?.trim();
  if (!trackId) {
    return NextResponse.json(
      { error: "trackId is required." },
      { status: 400 }
    );
  }

  const sessionDate =
    b.sessionDate && /^\d{4}-\d{2}-\d{2}$/.test(b.sessionDate)
      ? b.sessionDate
      : getTodayISO();

  const durationMinutes = nonNegInt(b.durationMinutes);
  const problemsAttempted = nonNegInt(b.problemsAttempted);
  const problemsSolved = Math.min(problemsAttempted || 999, nonNegInt(b.problemsSolved));
  const actionType =
    b.actionType && VALID_ACTIONS.has(b.actionType)
      ? b.actionType
      : "practice";

  const { data, error } = await supabase
    .from("user_learning_sessions")
    .insert({
      user_id: user.id,
      track_id: trackId,
      module_id: b.moduleId ?? null,
      problem_id: b.problemId ?? null,
      session_date: sessionDate,
      duration_minutes: durationMinutes,
      problems_attempted: problemsAttempted,
      problems_solved: problemsSolved,
      action_type: actionType,
      notes: typeof b.notes === "string" ? b.notes.trim().slice(0, 2000) : "",
    })
    .select("*")
    .single();

  if (error || !data) {
    return NextResponse.json(
      { error: error?.message || "Failed to log practice session." },
      { status: 500 }
    );
  }

  return NextResponse.json({
    session: mapSessionRow(data as Record<string, unknown>),
  });
}

export async function DELETE(request: Request) {
  const auth = await requireApiAuth();
  if (!auth.ok) return auth.response;

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id")?.trim();
  if (!id) {
    return NextResponse.json(
      { error: "Session id is required." },
      { status: 400 }
    );
  }

  const { data, error } = await auth.supabase
    .from("user_learning_sessions")
    .delete()
    .eq("id", id)
    .eq("user_id", auth.user.id)
    .select("id")
    .maybeSingle();

  if (error || !data) {
    return NextResponse.json(
      { error: error?.message || "Session not found." },
      { status: 404 }
    );
  }

  return NextResponse.json({ deletedId: data.id });
}
