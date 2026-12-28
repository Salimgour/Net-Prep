import { NextResponse } from "next/server";
import { parseJsonBody, requireApiAuth } from "@/lib/supabase/api-auth";
import { DEFAULT_SETTINGS } from "@/lib/storage";
import {
  copyDefaultTemplateForUser,
  loadUserTrackerPayload,
} from "@/lib/supabase/tracker-dal";

interface ResetBody {
  restoreDefaultRoadmap?: boolean;
}

export async function POST(request: Request) {
  const auth = await requireApiAuth();
  if (!auth.ok) return auth.response;

  const parsed = await parseJsonBody<ResetBody>(request);
  if (!parsed.ok) return parsed.response;

  const { supabase, user } = auth;

  try {
    await Promise.all([
      supabase.from("ai_coach_history").delete().eq("user_id", user.id),
      supabase.from("pyq_progress").delete().eq("user_id", user.id),
      supabase.from("study_logs").delete().eq("user_id", user.id),
      supabase.from("mock_tests").delete().eq("user_id", user.id),
      supabase.from("revision_records").delete().eq("user_id", user.id),
      supabase.from("numerical_progress").delete().eq("user_id", user.id),
      supabase.from("user_roadmap_topics").delete().eq("user_id", user.id),
      supabase.from("user_roadmaps").delete().eq("user_id", user.id),
    ]);

    await supabase.from("user_preferences").upsert(
      {
        user_id: user.id,
        daily_study_target_minutes: DEFAULT_SETTINGS.dailyStudyTargetMinutes,
        concept_target_minutes: DEFAULT_SETTINGS.conceptTargetMinutes,
        numerical_target_minutes: DEFAULT_SETTINGS.numericalTargetMinutes,
        pyq_target_minutes: DEFAULT_SETTINGS.pyqTargetMinutes,
        revision_target_minutes: DEFAULT_SETTINGS.revisionTargetMinutes,
        daily_pyq_target: DEFAULT_SETTINGS.dailyPyqTarget,
        weekly_mock_question_target: DEFAULT_SETTINGS.weeklyMockQuestionTarget,
        prep_start_date: DEFAULT_SETTINGS.prepStartDate,
        exam_target_label: DEFAULT_SETTINGS.examTargetLabel,
        exam_target_date: null,
        theme: DEFAULT_SETTINGS.theme,
        gemini_model: DEFAULT_SETTINGS.geminiModel,
        subject_priorities: DEFAULT_SETTINGS.subjectPriorities,
        study_days: DEFAULT_SETTINGS.studyDays,
        rest_days: DEFAULT_SETTINGS.restDays,
        migrated_from_local_at: null,
      },
      { onConflict: "user_id" }
    );

    if (parsed.body.restoreDefaultRoadmap !== false) {
      await copyDefaultTemplateForUser(supabase, user, { makeActive: true });
    }

    const payload = await loadUserTrackerPayload(supabase, user);
    return NextResponse.json({ ok: true, payload });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to reset account data.",
      },
      { status: 500 }
    );
  }
}
