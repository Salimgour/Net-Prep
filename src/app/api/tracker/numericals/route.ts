import { NextResponse } from "next/server";
import { CORE_NUMERICAL_TOPICS } from "@/data/numericals";
import { SUBJECT_NAMES } from "@/data/subjects";
import { parseJsonBody, requireApiAuth } from "@/lib/supabase/api-auth";
import type { NumericalPracticeStatus, SubjectName } from "@/types/tracker";

interface NumericalActionBody {
  action?: "update" | "add-custom";
  topicId?: string;
  status?: NumericalPracticeStatus;
  questionsPracticed?: number;
  lastPracticedDate?: string;
  notes?: string;
  customTopic?: {
    id?: string;
    subject?: SubjectName;
    topic?: string;
    focusAreas?: string;
    linkedRoadmapIds?: string[];
  };
}

function validStatus(s: unknown): NumericalPracticeStatus {
  if (s === "Practicing" || s === "Strong") return s;
  return "Not Started";
}

export async function POST(request: Request) {
  const auth = await requireApiAuth();
  if (!auth.ok) return auth.response;

  const parsed = await parseJsonBody<NumericalActionBody>(request);
  if (!parsed.ok) return parsed.response;

  const { supabase, user } = auth;
  const body = parsed.body;

  try {
    if (body.action === "add-custom") {
      const c = body.customTopic;
      if (!c || !c.topic?.trim() || !c.subject) {
        return NextResponse.json(
          { error: "Subject and numerical topic name are required." },
          { status: 400 }
        );
      }
      if (!(SUBJECT_NAMES as string[]).includes(c.subject)) {
        return NextResponse.json(
          { error: "Invalid subject." },
          { status: 400 }
        );
      }

      const topicKey =
        c.id?.trim() || `custom-num-${crypto.randomUUID().slice(0, 8)}`;

      const { data: saved, error } = await supabase
        .from("numerical_progress")
        .upsert(
          {
            user_id: user.id,
            topic_key: topicKey,
            subject: c.subject,
            topic_name: c.topic.trim(),
            focus_areas: c.focusAreas?.trim() || "",
            linked_roadmap_keys: Array.isArray(c.linkedRoadmapIds)
              ? c.linkedRoadmapIds.map(String)
              : [],
            is_custom: true,
            status: "Not Started",
            questions_practiced: 0,
          },
          { onConflict: "user_id,topic_key" }
        )
        .select("*")
        .single();

      if (error || !saved) {
        throw new Error(error?.message || "Failed to add numerical topic.");
      }

      return NextResponse.json({
        ok: true,
        customTopic: {
          id: String(saved.topic_key),
          subject: saved.subject as SubjectName,
          topic: String(saved.topic_name),
          focusAreas: String(saved.focus_areas ?? ""),
          linkedRoadmapIds: Array.isArray(saved.linked_roadmap_keys)
            ? saved.linked_roadmap_keys.map(String)
            : [],
          isCustom: true,
        },
      });
    }

    const topicId = body.topicId?.trim();
    if (!topicId) {
      return NextResponse.json(
        { error: "topicId is required." },
        { status: 400 }
      );
    }

    const core = CORE_NUMERICAL_TOPICS.find((t) => t.id === topicId);
    const { data: existing } = await supabase
      .from("numerical_progress")
      .select("*")
      .eq("user_id", user.id)
      .eq("topic_key", topicId)
      .maybeSingle();

    if (!core && !existing) {
      return NextResponse.json(
        { error: "Numerical topic not found for your account." },
        { status: 404 }
      );
    }

    const questionsPracticed =
      typeof body.questionsPracticed === "number"
        ? Math.max(0, Math.round(body.questionsPracticed))
        : existing?.questions_practiced ?? 0;

    const status =
      body.status !== undefined
        ? validStatus(body.status)
        : validStatus(existing?.status);

    const lastPracticedDate =
      typeof body.lastPracticedDate === "string" &&
      /^\d{4}-\d{2}-\d{2}$/.test(body.lastPracticedDate)
        ? body.lastPracticedDate
        : existing?.last_practiced_date ?? null;

    const notes =
      typeof body.notes === "string" ? body.notes : existing?.notes ?? "";

    const { error } = await supabase.from("numerical_progress").upsert(
      {
        user_id: user.id,
        topic_key: topicId,
        subject: core ? core.subject : String(existing!.subject),
        topic_name: core ? core.topic : String(existing!.topic_name),
        focus_areas: core ? core.focusAreas : String(existing!.focus_areas ?? ""),
        linked_roadmap_keys: core
          ? core.linkedRoadmapIds
          : existing!.linked_roadmap_keys ?? [],
        is_custom: core ? false : Boolean(existing!.is_custom),
        status,
        questions_practiced: questionsPracticed,
        last_practiced_date: lastPracticedDate,
        notes,
      },
      { onConflict: "user_id,topic_key" }
    );

    if (error) throw new Error(error.message);

    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Failed to save numerical progress.",
      },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  const auth = await requireApiAuth();
  if (!auth.ok) return auth.response;

  const url = new URL(request.url);
  const topicId = url.searchParams.get("topicId")?.trim();
  if (!topicId) {
    return NextResponse.json(
      { error: "topicId is required." },
      { status: 400 }
    );
  }

  const { data: deleted, error } = await auth.supabase
    .from("numerical_progress")
    .delete()
    .eq("user_id", auth.user.id)
    .eq("topic_key", topicId)
    .eq("is_custom", true)
    .select("id")
    .maybeSingle();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  if (!deleted) {
    return NextResponse.json(
      { error: "Custom numerical topic not found for your account." },
      { status: 404 }
    );
  }

  return NextResponse.json({ ok: true });
}
