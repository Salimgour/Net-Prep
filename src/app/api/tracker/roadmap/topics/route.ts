import { NextResponse } from "next/server";
import { SUBJECT_NAMES } from "@/data/subjects";
import { parseJsonBody, requireApiAuth } from "@/lib/supabase/api-auth";
import { isValidUuid } from "@/lib/supabase/tracker-dal";
import type {
  NumericalImportance,
  RoadmapStatus,
  RoadmapTopic,
  SubjectName,
} from "@/types/tracker";

type CheckboxField =
  | "conceptDone"
  | "numericalDone"
  | "pyqDone"
  | "revisionDone"
  | "secondRevisionDone";

const FIELD_TO_COLUMN: Record<CheckboxField, string> = {
  conceptDone: "concept_done",
  numericalDone: "numerical_done",
  pyqDone: "pyq_done",
  revisionDone: "revision_done",
  secondRevisionDone: "second_revision_done",
};

interface TopicMutationBody {
  action?:
    | "toggle-checkbox"
    | "set-notes"
    | "set-status"
    | "mark-all"
    | "add-topic"
    | "update-topic"
    | "delete-topic";
  roadmapId?: string;
  topicKey?: string;
  field?: CheckboxField;
  value?: boolean;
  notes?: string;
  status?: RoadmapStatus | null;
  completed?: boolean;
  topic?: {
    date?: string;
    subjectLabel?: string;
    primarySubject?: SubjectName | null;
    subjectsCovered?: SubjectName[];
    topic?: string;
    learningObjectives?: string[];
    numericalImportance?: NumericalImportance;
    pyqTarget?: number;
    isMockOrRevisionDay?: boolean;
  };
}

function isValidIsoDate(val: unknown): val is string {
  return typeof val === "string" && /^\d{4}-\d{2}-\d{2}$/.test(val);
}

function sanitizeSubjects(list: unknown): SubjectName[] {
  if (!Array.isArray(list)) return [];
  return list.filter(
    (s): s is SubjectName =>
      typeof s === "string" && (SUBJECT_NAMES as string[]).includes(s)
  );
}

export async function POST(request: Request) {
  const auth = await requireApiAuth();
  if (!auth.ok) return auth.response;

  const parsed = await parseJsonBody<TopicMutationBody>(request);
  if (!parsed.ok) return parsed.response;

  const { supabase, user } = auth;
  const body = parsed.body;

  if (!isValidUuid(body.roadmapId)) {
    return NextResponse.json(
      { error: "A valid roadmapId is required." },
      { status: 400 }
    );
  }

  // Verify roadmap belongs strictly to the authenticated user
  const { data: ownedRoadmap } = await supabase
    .from("user_roadmaps")
    .select("id, start_date, end_date")
    .eq("id", body.roadmapId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (!ownedRoadmap) {
    return NextResponse.json(
      { error: "Roadmap not found for your account." },
      { status: 404 }
    );
  }

  try {
    if (body.action === "add-topic") {
      const t = body.topic;
      if (!t || !isValidIsoDate(t.date) || !t.topic?.trim()) {
        return NextResponse.json(
          { error: "Valid date (YYYY-MM-DD) and topic title are required." },
          { status: 400 }
        );
      }

      const primarySubject =
        t.primarySubject && (SUBJECT_NAMES as string[]).includes(t.primarySubject)
          ? t.primarySubject
          : null;
      const subjectsCovered = sanitizeSubjects(t.subjectsCovered);
      if (primarySubject && !subjectsCovered.includes(primarySubject)) {
        subjectsCovered.unshift(primarySubject);
      }

      const subjectLabel =
        t.subjectLabel?.trim() || primarySubject || "Mixed / Revision";
      const importance: NumericalImportance =
        t.numericalImportance === "High" || t.numericalImportance === "Low"
          ? t.numericalImportance
          : "Medium";

      const { count } = await supabase
        .from("user_roadmap_topics")
        .select("id", { count: "exact", head: true })
        .eq("user_id", user.id)
        .eq("roadmap_id", body.roadmapId);

      const topicKey =
        body.topicKey?.trim() ||
        `custom-${t.date}-${crypto.randomUUID().slice(0, 8)}`;

      const { data: inserted, error } = await supabase
        .from("user_roadmap_topics")
        .insert({
          user_id: user.id,
          roadmap_id: body.roadmapId,
          topic_key: topicKey,
          scheduled_date: t.date,
          month_key: t.date.slice(0, 7),
          subject_label: subjectLabel,
          primary_subject: primarySubject,
          subjects_covered: subjectsCovered,
          topic: t.topic.trim(),
          learning_objectives: Array.isArray(t.learningObjectives)
            ? t.learningObjectives.map((o) => String(o).trim()).filter(Boolean)
            : [],
          numerical_importance: importance,
          pyq_target:
            typeof t.pyqTarget === "number" && t.pyqTarget > 0
              ? Math.round(t.pyqTarget)
              : null,
          is_mock_or_revision_day: Boolean(t.isMockOrRevisionDay),
          sort_order: (count ?? 0) + 1,
        })
        .select("*")
        .single();

      if (error || !inserted) {
        throw new Error(error?.message || "Failed to add topic.");
      }

      // Expand roadmap start/end date bounds if custom topic falls outside
      const newStart =
        t.date < String(ownedRoadmap.start_date)
          ? t.date
          : String(ownedRoadmap.start_date);
      const newEnd =
        t.date > String(ownedRoadmap.end_date)
          ? t.date
          : String(ownedRoadmap.end_date);
      if (
        newStart !== String(ownedRoadmap.start_date) ||
        newEnd !== String(ownedRoadmap.end_date)
      ) {
        await supabase
          .from("user_roadmaps")
          .update({ start_date: newStart, end_date: newEnd })
          .eq("id", body.roadmapId)
          .eq("user_id", user.id);
      }

      const mapped: RoadmapTopic = {
        id: String(inserted.topic_key),
        dbId: String(inserted.id),
        roadmapId: String(inserted.roadmap_id),
        date: String(inserted.scheduled_date),
        month: String(inserted.month_key),
        subjectLabel: String(inserted.subject_label),
        primarySubject,
        subjectsCovered,
        topic: String(inserted.topic),
        learningObjectives: Array.isArray(inserted.learning_objectives)
          ? inserted.learning_objectives.map(String)
          : [],
        numericalImportance: importance,
        pyqTarget:
          typeof inserted.pyq_target === "number"
            ? inserted.pyq_target
            : undefined,
        isMockOrRevisionDay: Boolean(inserted.is_mock_or_revision_day),
        sortOrder: Number(inserted.sort_order) || 0,
      };

      return NextResponse.json({ ok: true, topic: mapped });
    }

    const topicKey = body.topicKey?.trim();
    if (!topicKey) {
      return NextResponse.json(
        { error: "topicKey is required." },
        { status: 400 }
      );
    }

    if (body.action === "toggle-checkbox") {
      if (!body.field || !(body.field in FIELD_TO_COLUMN)) {
        return NextResponse.json(
          { error: "Invalid checkbox field." },
          { status: 400 }
        );
      }
      const col = FIELD_TO_COLUMN[body.field];
      const { data: existing } = await supabase
        .from("user_roadmap_topics")
        .select("*")
        .eq("user_id", user.id)
        .eq("roadmap_id", body.roadmapId)
        .eq("topic_key", topicKey)
        .maybeSingle();

      if (!existing) {
        return NextResponse.json(
          { error: "Topic not found for your account." },
          { status: 404 }
        );
      }

      const nextVal =
        typeof body.value === "boolean"
          ? body.value
          : !Boolean(existing[col]);

      const { data: updated, error } = await supabase
        .from("user_roadmap_topics")
        .update({ [col]: nextVal })
        .eq("id", existing.id)
        .eq("user_id", user.id)
        .select("*")
        .single();

      if (error || !updated) throw new Error(error?.message || "Update failed.");

      if (body.field === "pyqDone") {
        const scopedKey = `${body.roadmapId}::${topicKey}`;
        const targetQs =
          typeof updated.pyq_target === "number" && updated.pyq_target > 0
            ? updated.pyq_target
            : 20;
        await supabase.from("pyq_progress").upsert(
          {
            user_id: user.id,
            roadmap_topic_id: updated.id,
            topic_key: scopedKey,
            subject: String(updated.primary_subject || updated.subject_label),
            target_questions: targetQs,
            solved_questions: nextVal ? targetQs : 0,
            completed: nextVal,
            last_practiced_date: nextVal
              ? new Date().toISOString().slice(0, 10)
              : null,
          },
          { onConflict: "user_id,topic_key" }
        );
      }

      return NextResponse.json({ ok: true, row: updated });
    }

    if (body.action === "set-notes") {
      const { data: updated, error } = await supabase
        .from("user_roadmap_topics")
        .update({ notes: String(body.notes ?? "") })
        .eq("user_id", user.id)
        .eq("roadmap_id", body.roadmapId)
        .eq("topic_key", topicKey)
        .select("id")
        .maybeSingle();

      if (error) throw new Error(error.message);
      if (!updated) {
        return NextResponse.json(
          { error: "Topic not found for your account." },
          { status: 404 }
        );
      }
      return NextResponse.json({ ok: true });
    }

    if (body.action === "set-status") {
      const validStatus =
        body.status === "Not Started" ||
        body.status === "In Progress" ||
        body.status === "Completed" ||
        body.status === null;
      if (!validStatus) {
        return NextResponse.json({ error: "Invalid status." }, { status: 400 });
      }

      const { data: updated, error } = await supabase
        .from("user_roadmap_topics")
        .update({ manual_status: body.status ?? null })
        .eq("user_id", user.id)
        .eq("roadmap_id", body.roadmapId)
        .eq("topic_key", topicKey)
        .select("id")
        .maybeSingle();

      if (error) throw new Error(error.message);
      if (!updated) {
        return NextResponse.json(
          { error: "Topic not found for your account." },
          { status: 404 }
        );
      }
      return NextResponse.json({ ok: true });
    }

    if (body.action === "mark-all") {
      const completed = Boolean(body.completed);
      const { data: updated, error } = await supabase
        .from("user_roadmap_topics")
        .update({
          concept_done: completed,
          numerical_done: completed,
          pyq_done: completed,
          revision_done: completed,
          manual_status: null,
        })
        .eq("user_id", user.id)
        .eq("roadmap_id", body.roadmapId)
        .eq("topic_key", topicKey)
        .select("*")
        .maybeSingle();

      if (error) throw new Error(error.message);
      if (!updated) {
        return NextResponse.json(
          { error: "Topic not found for your account." },
          { status: 404 }
        );
      }

      const scopedKey = `${body.roadmapId}::${topicKey}`;
      const targetQs =
        typeof updated.pyq_target === "number" && updated.pyq_target > 0
          ? updated.pyq_target
          : 20;
      await supabase.from("pyq_progress").upsert(
        {
          user_id: user.id,
          roadmap_topic_id: updated.id,
          topic_key: scopedKey,
          subject: String(updated.primary_subject || updated.subject_label),
          target_questions: targetQs,
          solved_questions: completed ? targetQs : 0,
          completed,
          last_practiced_date: completed
            ? new Date().toISOString().slice(0, 10)
            : null,
        },
        { onConflict: "user_id,topic_key" }
      );

      return NextResponse.json({ ok: true });
    }

    if (body.action === "update-topic") {
      const t = body.topic;
      if (!t) {
        return NextResponse.json(
          { error: "Updated topic payload required." },
          { status: 400 }
        );
      }

      const updates: Record<string, unknown> = {};
      if (isValidIsoDate(t.date)) {
        updates.scheduled_date = t.date;
        updates.month_key = t.date.slice(0, 7);
      }
      if (typeof t.topic === "string" && t.topic.trim()) {
        updates.topic = t.topic.trim();
      }
      if (t.primarySubject !== undefined) {
        updates.primary_subject =
          t.primarySubject && (SUBJECT_NAMES as string[]).includes(t.primarySubject)
            ? t.primarySubject
            : null;
      }
      if (Array.isArray(t.subjectsCovered)) {
        updates.subjects_covered = sanitizeSubjects(t.subjectsCovered);
      }
      if (typeof t.subjectLabel === "string" && t.subjectLabel.trim()) {
        updates.subject_label = t.subjectLabel.trim();
      }
      if (Array.isArray(t.learningObjectives)) {
        updates.learning_objectives = t.learningObjectives
          .map((o) => String(o).trim())
          .filter(Boolean);
      }
      if (
        t.numericalImportance === "High" ||
        t.numericalImportance === "Medium" ||
        t.numericalImportance === "Low"
      ) {
        updates.numerical_importance = t.numericalImportance;
      }
      if (typeof t.pyqTarget === "number") {
        updates.pyq_target = t.pyqTarget > 0 ? Math.round(t.pyqTarget) : null;
      }
      if (typeof t.isMockOrRevisionDay === "boolean") {
        updates.is_mock_or_revision_day = t.isMockOrRevisionDay;
      }

      const { data: updated, error } = await supabase
        .from("user_roadmap_topics")
        .update(updates)
        .eq("user_id", user.id)
        .eq("roadmap_id", body.roadmapId)
        .eq("topic_key", topicKey)
        .select("*")
        .maybeSingle();

      if (error) throw new Error(error.message);
      if (!updated) {
        return NextResponse.json(
          { error: "Topic not found for your account." },
          { status: 404 }
        );
      }

      return NextResponse.json({ ok: true, row: updated });
    }

    if (body.action === "delete-topic") {
      const { data: deleted, error } = await supabase
        .from("user_roadmap_topics")
        .delete()
        .eq("user_id", user.id)
        .eq("roadmap_id", body.roadmapId)
        .eq("topic_key", topicKey)
        .select("id")
        .maybeSingle();

      if (error) throw new Error(error.message);
      if (!deleted) {
        return NextResponse.json(
          { error: "Topic not found for your account." },
          { status: 404 }
        );
      }

      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ error: "Unsupported action." }, { status: 400 });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Topic operation failed.",
      },
      { status: 500 }
    );
  }
}
