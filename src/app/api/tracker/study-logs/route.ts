import { NextResponse } from "next/server";
import { parseJsonBody, requireApiAuth } from "@/lib/supabase/api-auth";
import { isValidUuid } from "@/lib/supabase/tracker-dal";

interface StudyLogBody {
  id?: string;
  date?: string;
  conceptMinutes?: number;
  numericalMinutes?: number;
  pyqMinutes?: number;
  revisionMinutes?: number;
  questionsSolved?: number;
  correctAnswers?: number;
  notes?: string;
}

function nonNegInt(val: unknown): number {
  const n = Number(val);
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.round(n));
}

export async function POST(request: Request) {
  const auth = await requireApiAuth();
  if (!auth.ok) return auth.response;

  const parsed = await parseJsonBody<StudyLogBody>(request);
  if (!parsed.ok) return parsed.response;

  const { supabase, user } = auth;
  const b = parsed.body;

  if (!b.date || !/^\d{4}-\d{2}-\d{2}$/.test(b.date)) {
    return NextResponse.json(
      { error: "A valid study date (YYYY-MM-DD) is required." },
      { status: 400 }
    );
  }

  const questionsSolved = nonNegInt(b.questionsSolved);
  const correctAnswers = Math.min(questionsSolved, nonNegInt(b.correctAnswers));
  const payload = {
    user_id: user.id,
    study_date: b.date,
    concept_minutes: nonNegInt(b.conceptMinutes),
    numerical_minutes: nonNegInt(b.numericalMinutes),
    pyq_minutes: nonNegInt(b.pyqMinutes),
    revision_minutes: nonNegInt(b.revisionMinutes),
    questions_solved: questionsSolved,
    correct_answers: correctAnswers,
    notes: typeof b.notes === "string" ? b.notes.trim() : "",
  };

  try {
    // Check if an entry exists by explicit id or same date for this user
    let existingId: string | null = null;
    if (isValidUuid(b.id)) {
      const { data: byId } = await supabase
        .from("study_logs")
        .select("id")
        .eq("id", b.id)
        .eq("user_id", user.id)
        .maybeSingle();
      if (byId) existingId = byId.id;
    }

    if (!existingId) {
      const { data: byDate } = await supabase
        .from("study_logs")
        .select("id")
        .eq("user_id", user.id)
        .eq("study_date", b.date)
        .limit(1)
        .maybeSingle();
      if (byDate) existingId = byDate.id;
    }

    let saved;
    if (existingId) {
      const { data, error } = await supabase
        .from("study_logs")
        .update(payload)
        .eq("id", existingId)
        .eq("user_id", user.id)
        .select("*")
        .single();
      if (error || !data) throw new Error(error?.message || "Update failed.");
      saved = data;
    } else {
      const insertRow = isValidUuid(b.id)
        ? { id: b.id, client_id: `uuid-${b.id}`, ...payload }
        : { client_id: `log-${b.date}-${crypto.randomUUID().slice(0, 6)}`, ...payload };
      const { data, error } = await supabase
        .from("study_logs")
        .insert(insertRow)
        .select("*")
        .single();
      if (error || !data) throw new Error(error?.message || "Insert failed.");
      saved = data;
    }

    return NextResponse.json({
      ok: true,
      log: {
        id: String(saved.id),
        date: String(saved.study_date),
        conceptMinutes: Number(saved.concept_minutes) || 0,
        numericalMinutes: Number(saved.numerical_minutes) || 0,
        pyqMinutes: Number(saved.pyq_minutes) || 0,
        revisionMinutes: Number(saved.revision_minutes) || 0,
        questionsSolved: Number(saved.questions_solved) || 0,
        correctAnswers: Number(saved.correct_answers) || 0,
        notes: String(saved.notes ?? ""),
        createdAt: String(saved.created_at ?? ""),
        updatedAt: String(saved.updated_at ?? ""),
      },
    });
  } catch (err) {
    return NextResponse.json(
      {
        error: err instanceof Error ? err.message : "Failed to save study log.",
      },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  const auth = await requireApiAuth();
  if (!auth.ok) return auth.response;

  const url = new URL(request.url);
  const id = url.searchParams.get("id")?.trim();
  if (!isValidUuid(id)) {
    return NextResponse.json(
      { error: "A valid study log id is required." },
      { status: 400 }
    );
  }

  const { data: deleted, error } = await auth.supabase
    .from("study_logs")
    .delete()
    .eq("id", id)
    .eq("user_id", auth.user.id)
    .select("id")
    .maybeSingle();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  if (!deleted) {
    return NextResponse.json(
      { error: "Study log not found for your account." },
      { status: 404 }
    );
  }

  return NextResponse.json({ ok: true });
}
