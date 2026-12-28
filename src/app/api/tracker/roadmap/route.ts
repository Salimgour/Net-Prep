import { NextResponse } from "next/server";
import { parseJsonBody, requireApiAuth } from "@/lib/supabase/api-auth";
import {
  copyDefaultTemplateForUser,
  createCustomRoadmapForUser,
  isValidUuid,
  loadUserTrackerPayload,
} from "@/lib/supabase/tracker-dal";

interface RoadmapActionBody {
  action?: "copy-template" | "create-custom" | "switch" | "rename" | "delete";
  roadmapId?: string;
  title?: string;
  description?: string;
  startDate?: string;
  endDate?: string;
}

export async function POST(request: Request) {
  const auth = await requireApiAuth();
  if (!auth.ok) return auth.response;

  const parsed = await parseJsonBody<RoadmapActionBody>(request);
  if (!parsed.ok) return parsed.response;

  const { supabase, user } = auth;
  const body = parsed.body;
  const action = body.action;

  try {
    if (action === "copy-template") {
      const { roadmap } = await copyDefaultTemplateForUser(supabase, user, {
        title: body.title,
        description: body.description,
        makeActive: true,
      });
      const payload = await loadUserTrackerPayload(supabase, user);
      return NextResponse.json({ ok: true, roadmap, payload });
    }

    if (action === "create-custom") {
      const title = body.title?.trim();
      if (!title) {
        return NextResponse.json(
          { error: "Roadmap title is required." },
          { status: 400 }
        );
      }
      const roadmap = await createCustomRoadmapForUser(supabase, user, {
        title,
        description: body.description,
        startDate: body.startDate,
        endDate: body.endDate,
        makeActive: true,
      });
      const payload = await loadUserTrackerPayload(supabase, user);
      return NextResponse.json({ ok: true, roadmap, payload });
    }

    if (!isValidUuid(body.roadmapId)) {
      return NextResponse.json(
        { error: "A valid roadmapId is required." },
        { status: 400 }
      );
    }

    if (action === "switch") {
      const { data: owned } = await supabase
        .from("user_roadmaps")
        .select("id")
        .eq("id", body.roadmapId)
        .eq("user_id", user.id)
        .maybeSingle();

      if (!owned) {
        return NextResponse.json(
          { error: "Roadmap not found for your account." },
          { status: 404 }
        );
      }

      await supabase
        .from("user_roadmaps")
        .update({ is_active: false })
        .eq("user_id", user.id);

      const { error: actErr } = await supabase
        .from("user_roadmaps")
        .update({ is_active: true })
        .eq("id", body.roadmapId)
        .eq("user_id", user.id);

      if (actErr) throw new Error(actErr.message);

      const payload = await loadUserTrackerPayload(supabase, user);
      return NextResponse.json({ ok: true, payload });
    }

    if (action === "rename") {
      const title = body.title?.trim();
      if (!title) {
        return NextResponse.json(
          { error: "Roadmap title cannot be empty." },
          { status: 400 }
        );
      }

      const { data: updated, error } = await supabase
        .from("user_roadmaps")
        .update({
          title,
          ...(typeof body.description === "string"
            ? { description: body.description.trim() }
            : {}),
        })
        .eq("id", body.roadmapId)
        .eq("user_id", user.id)
        .select("id")
        .maybeSingle();

      if (error) throw new Error(error.message);
      if (!updated) {
        return NextResponse.json(
          { error: "Roadmap not found for your account." },
          { status: 404 }
        );
      }

      const payload = await loadUserTrackerPayload(supabase, user);
      return NextResponse.json({ ok: true, payload });
    }

    if (action === "delete") {
      const { data: deleted, error } = await supabase
        .from("user_roadmaps")
        .delete()
        .eq("id", body.roadmapId)
        .eq("user_id", user.id)
        .select("id, is_active")
        .maybeSingle();

      if (error) throw new Error(error.message);
      if (!deleted) {
        return NextResponse.json(
          { error: "Roadmap not found for your account." },
          { status: 404 }
        );
      }

      if (deleted.is_active) {
        const { data: nextRoadmap } = await supabase
          .from("user_roadmaps")
          .select("id")
          .eq("user_id", user.id)
          .order("created_at", { ascending: true })
          .limit(1)
          .maybeSingle();

        if (nextRoadmap) {
          await supabase
            .from("user_roadmaps")
            .update({ is_active: true })
            .eq("id", nextRoadmap.id)
            .eq("user_id", user.id);
        }
      }

      const payload = await loadUserTrackerPayload(supabase, user);
      return NextResponse.json({ ok: true, payload });
    }

    return NextResponse.json({ error: "Unsupported action." }, { status: 400 });
  } catch (err) {
    return NextResponse.json(
      {
        error: err instanceof Error ? err.message : "Roadmap operation failed.",
      },
      { status: 500 }
    );
  }
}
