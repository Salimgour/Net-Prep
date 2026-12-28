import { NextResponse } from "next/server";
import { SUBJECT_NAMES } from "@/data/subjects";
import { parseJsonBody, requireApiAuth } from "@/lib/supabase/api-auth";
import { isValidUuid } from "@/lib/supabase/tracker-dal";
import type { RevisionPriority, SubjectName } from "@/types/tracker";

interface RevisionActionBody {
  action?: "create" | "toggle" | "reschedule";
  id?: string;
  topic?: string;
  subject?: SubjectName | "Mixed / General";
  roadmapId?: string;
  scheduledDate?: string;
  priority?: RevisionPriority;
  revisionCycle?: 1 | 2;
  completed?: boolean;
  notes?: string;
}

export async function POST(request: Request) {
  const auth = await requireApiAuth();
  if (!auth.ok) return auth.response;

  const parsed = await parseJsonBody<RevisionActionBody>(request);
  if (!parsed.ok) return parsed.response;

  const { supabase, user } = auth;
  const b = parsed.body;

  try {
    if (b.action === "toggle") {
      if (!isValidUuid(b.id)) {
        return NextResponse.json(
          { error: "A valid revision id is required." },
          { status: 400 }
        );
      }
      const { data: existing } = await supabase
        .from("revision_records")
        .select("id, completed")
        .eq("id", b.id)
        .eq("user_id", user.id)
        .maybeSingle();

      if (!existing) {
        return NextResponse.json(
          { error: "Revision item not found for your account." },
          { status: 404 }
        );
      }

      const nextCompleted =
        typeof b.completed === "boolean"
          ? b.completed
          : !Boolean(existing.completed);

      const { error } = await supabase
        .from("revision_records")
        .update({
          completed: nextCompleted,
          completed_at: nextCompleted
            ? new Date().toISOString().slice(0, 10)
            : null,
        })
        .eq("id", existing.id)
        .eq("user_id", user.id);

      if (error) throw new Error(error.message);
      return NextResponse.json({ ok: true, completed: nextCompleted });
    }

    if (b.action === "reschedule") {
      if (!isValidUuid(b.id) || !b.scheduledDate || !/^\d{4}-\d{2}-\d{2}$/.test(b.scheduledDate)) {
        return NextResponse.json(
          { error: "Valid revision id and scheduledDate (YYYY-MM-DD) required." },
          { status: 400 }
        );
      }

      const { data: updated, error } = await supabase
        .from("revision_records")
        .update({ scheduled_date: b.scheduledDate })
        .eq("id", b.id)
        .eq("user_id", user.id)
        .select("id")
        .maybeSingle();

      if (error) throw new Error(error.message);
      if (!updated) {
        return NextResponse.json(
          { error: "Revision item not found for your account." },
          { status: 404 }
        );
      }
      return NextResponse.json({ ok: true });
    }

    // Default: create revision
    const topic = b.topic?.trim();
    if (!topic || !b.scheduledDate || !/^\d{4}-\d{2}-\d{2}$/.test(b.scheduledDate)) {
      return NextResponse.json(
        { error: "Topic name and scheduled date (YYYY-MM-DD) are required." },
        { status: 400 }
      );
    }

    const subject =
      b.subject && (SUBJECT_NAMES as string[]).includes(b.subject)
        ? b.subject
        : "Mixed / General";
    const priority: RevisionPriority =
      b.priority === "High" || b.priority === "Low" ? b.priority : "Medium";
    const revisionCycle = b.revisionCycle === 2 ? 2 : 1;

    const { data: inserted, error } = await supabase
      .from("revision_records")
      .insert({
        ...(isValidUuid(b.id) ? { id: b.id, client_id: `uuid-${b.id}` } : {}),
        user_id: user.id,
        topic,
        subject,
        roadmap_topic_key: b.roadmapId?.trim() || null,
        scheduled_date: b.scheduledDate,
        priority,
        revision_cycle: revisionCycle,
        completed: Boolean(b.completed),
        completed_at: b.completed ? new Date().toISOString().slice(0, 10) : null,
        notes: typeof b.notes === "string" ? b.notes.trim() : "",
      })
      .select("*")
      .single();

    if (error || !inserted) {
      throw new Error(error?.message || "Failed to add revision.");
    }

    return NextResponse.json({
      ok: true,
      revision: {
        id: String(inserted.id),
        topic: String(inserted.topic),
        subject,
        roadmapId: inserted.roadmap_topic_key
          ? String(inserted.roadmap_topic_key)
          : undefined,
        scheduledDate: String(inserted.scheduled_date),
        priority,
        revisionCycle,
        completed: Boolean(inserted.completed),
        completedAt: inserted.completed_at
          ? String(inserted.completed_at)
          : undefined,
        notes: String(inserted.notes ?? ""),
        createdAt: String(inserted.created_at ?? ""),
      },
    });
  } catch (err) {
    return NextResponse.json(
      {
        error: err instanceof Error ? err.message : "Revision action failed.",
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
      { error: "A valid revision id is required." },
      { status: 400 }
    );
  }

  const { data: deleted, error } = await auth.supabase
    .from("revision_records")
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
      { error: "Revision item not found for your account." },
      { status: 404 }
    );
  }

  return NextResponse.json({ ok: true });
}
