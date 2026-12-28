import { NextResponse } from "next/server";
import { SUBJECT_NAMES } from "@/data/subjects";
import { parseJsonBody, requireApiAuth } from "@/lib/supabase/api-auth";
import { isValidUuid } from "@/lib/supabase/tracker-dal";
import type { SubjectName } from "@/types/tracker";

interface MockTestBody {
  id?: string;
  testName?: string;
  date?: string;
  paperOrSubject?: string;
  marksObtained?: number;
  totalMarks?: number;
  questionsAttempted?: number;
  correctAnswers?: number;
  incorrectAnswers?: number;
  manualAccuracy?: number | null;
  weakSubjects?: SubjectName[];
  weakTopics?: string[];
  notes?: string;
}

export async function POST(request: Request) {
  const auth = await requireApiAuth();
  if (!auth.ok) return auth.response;

  const parsed = await parseJsonBody<MockTestBody>(request);
  if (!parsed.ok) return parsed.response;

  const b = parsed.body;
  const testName = b.testName?.trim();
  if (!testName) {
    return NextResponse.json(
      { error: "Test name is required." },
      { status: 400 }
    );
  }
  if (!b.date || !/^\d{4}-\d{2}-\d{2}$/.test(b.date)) {
    return NextResponse.json(
      { error: "A valid test date (YYYY-MM-DD) is required." },
      { status: 400 }
    );
  }

  const totalMarks = Number(b.totalMarks);
  const marksObtained = Number(b.marksObtained);
  if (
    !Number.isFinite(totalMarks) ||
    totalMarks <= 0 ||
    !Number.isFinite(marksObtained) ||
    marksObtained < 0 ||
    marksObtained > totalMarks
  ) {
    return NextResponse.json(
      {
        error:
          "Marks obtained must be between 0 and total marks (total marks > 0).",
      },
      { status: 400 }
    );
  }

  const questionsAttempted = Math.max(0, Math.round(Number(b.questionsAttempted) || 0));
  const correctAnswers = Math.max(0, Math.round(Number(b.correctAnswers) || 0));
  const incorrectAnswers = Math.max(0, Math.round(Number(b.incorrectAnswers) || 0));

  if (correctAnswers + incorrectAnswers > questionsAttempted) {
    return NextResponse.json(
      {
        error:
          "Correct + incorrect answers cannot exceed questions attempted.",
      },
      { status: 400 }
    );
  }

  const manualAccuracy =
    typeof b.manualAccuracy === "number" && Number.isFinite(b.manualAccuracy)
      ? Math.min(100, Math.max(0, b.manualAccuracy))
      : null;

  const weakSubjects = Array.isArray(b.weakSubjects)
    ? b.weakSubjects.filter(
        (s): s is SubjectName =>
          typeof s === "string" && (SUBJECT_NAMES as string[]).includes(s)
      )
    : [];

  const weakTopics = Array.isArray(b.weakTopics)
    ? b.weakTopics.map((t) => String(t).trim()).filter(Boolean)
    : [];

  const rowPayload = {
    user_id: auth.user.id,
    test_name: testName,
    test_date: b.date,
    paper_or_subject: b.paperOrSubject?.trim() || "Mixed Mock",
    marks_obtained: marksObtained,
    total_marks: totalMarks,
    questions_attempted: questionsAttempted,
    correct_answers: correctAnswers,
    incorrect_answers: incorrectAnswers,
    manual_accuracy: manualAccuracy,
    weak_subjects: weakSubjects,
    weak_topics: weakTopics,
    notes: typeof b.notes === "string" ? b.notes.trim() : "",
  };

  try {
    let saved;
    if (isValidUuid(b.id)) {
      const { data: updated, error } = await auth.supabase
        .from("mock_tests")
        .update(rowPayload)
        .eq("id", b.id)
        .eq("user_id", auth.user.id)
        .select("*")
        .maybeSingle();

      if (error) throw new Error(error.message);
      if (updated) saved = updated;
    }

    if (!saved) {
      const { data: inserted, error } = await auth.supabase
        .from("mock_tests")
        .insert({
          ...(isValidUuid(b.id) ? { id: b.id, client_id: `uuid-${b.id}` } : {}),
          ...rowPayload,
        })
        .select("*")
        .single();

      if (error || !inserted) {
        throw new Error(error?.message || "Failed to save mock test.");
      }
      saved = inserted;
    }

    return NextResponse.json({
      ok: true,
      test: {
        id: String(saved.id),
        testName: String(saved.test_name),
        date: String(saved.test_date),
        paperOrSubject: String(saved.paper_or_subject),
        marksObtained: Number(saved.marks_obtained),
        totalMarks: Number(saved.total_marks),
        questionsAttempted: Number(saved.questions_attempted),
        correctAnswers: Number(saved.correct_answers),
        incorrectAnswers: Number(saved.incorrect_answers),
        manualAccuracy:
          typeof saved.manual_accuracy === "number"
            ? saved.manual_accuracy
            : null,
        weakSubjects,
        weakTopics,
        notes: String(saved.notes ?? ""),
        createdAt: String(saved.created_at ?? ""),
      },
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to save mock test.",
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
      { error: "A valid mock test id is required." },
      { status: 400 }
    );
  }

  const { data: deleted, error } = await auth.supabase
    .from("mock_tests")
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
      { error: "Mock test not found for your account." },
      { status: 404 }
    );
  }

  return NextResponse.json({ ok: true });
}
