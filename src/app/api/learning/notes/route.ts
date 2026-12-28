import { NextResponse } from "next/server";
import { parseJsonBody, requireApiAuth } from "@/lib/supabase/api-auth";
import { mapNoteRow } from "@/lib/supabase/learning-dal";

interface NoteUpsertBody {
  trackId?: string;
  problemId?: string;
  moduleId?: string | null;
  noteText?: string;
  codeSnippet?: string;
}

export async function POST(request: Request) {
  const auth = await requireApiAuth();
  if (!auth.ok) return auth.response;

  const parsed = await parseJsonBody<NoteUpsertBody>(request);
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

  const noteText =
    typeof b.noteText === "string" ? b.noteText.slice(0, 10000) : "";
  const codeSnippet =
    typeof b.codeSnippet === "string" ? b.codeSnippet.slice(0, 20000) : "";

  const { data, error } = await supabase
    .from("user_learning_notes")
    .upsert(
      {
        user_id: user.id,
        track_id: trackId,
        problem_id: problemId,
        module_id: b.moduleId ?? null,
        note_text: noteText,
        code_snippet: codeSnippet,
      },
      { onConflict: "user_id,problem_id" }
    )
    .select("*")
    .single();

  if (error || !data) {
    return NextResponse.json(
      { error: error?.message || "Failed to save personal notes." },
      { status: 500 }
    );
  }

  return NextResponse.json({
    note: mapNoteRow(data as Record<string, unknown>),
  });
}
