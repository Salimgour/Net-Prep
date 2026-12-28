import { NextResponse } from "next/server";
import { SUBJECT_NAMES } from "@/data/subjects";
import { ALL_WEEKDAYS, DEFAULT_SETTINGS } from "@/lib/storage";
import { parseJsonBody, requireApiAuth } from "@/lib/supabase/api-auth";
import type {
  StudySettings,
  SubjectName,
  SubjectPriority,
  WeekdayCode,
} from "@/types/tracker";

interface PreferencesBody {
  settings?: Partial<StudySettings>;
  profile?: {
    fullName?: string;
    targetExam?: string;
  };
}

export async function POST(request: Request) {
  const auth = await requireApiAuth();
  if (!auth.ok) return auth.response;

  const parsed = await parseJsonBody<PreferencesBody>(request);
  if (!parsed.ok) return parsed.response;

  const { supabase, user } = auth;
  const { settings, profile } = parsed.body;

  try {
    if (settings) {
      const updates: Record<string, unknown> = { user_id: user.id };

      if (typeof settings.dailyStudyTargetMinutes === "number") {
        updates.daily_study_target_minutes = Math.min(
          960,
          Math.max(15, Math.round(settings.dailyStudyTargetMinutes))
        );
      }
      if (typeof settings.conceptTargetMinutes === "number") {
        updates.concept_target_minutes = Math.max(
          0,
          Math.round(settings.conceptTargetMinutes)
        );
      }
      if (typeof settings.numericalTargetMinutes === "number") {
        updates.numerical_target_minutes = Math.max(
          0,
          Math.round(settings.numericalTargetMinutes)
        );
      }
      if (typeof settings.pyqTargetMinutes === "number") {
        updates.pyq_target_minutes = Math.max(
          0,
          Math.round(settings.pyqTargetMinutes)
        );
      }
      if (typeof settings.revisionTargetMinutes === "number") {
        updates.revision_target_minutes = Math.max(
          0,
          Math.round(settings.revisionTargetMinutes)
        );
      }
      if (typeof settings.dailyPyqTarget === "number") {
        updates.daily_pyq_target = Math.max(
          1,
          Math.round(settings.dailyPyqTarget)
        );
      }
      if (typeof settings.weeklyMockQuestionTarget === "number") {
        updates.weekly_mock_question_target = Math.max(
          10,
          Math.round(settings.weeklyMockQuestionTarget)
        );
      }
      if (
        typeof settings.prepStartDate === "string" &&
        /^\d{4}-\d{2}-\d{2}$/.test(settings.prepStartDate)
      ) {
        updates.prep_start_date = settings.prepStartDate;
      }
      if (typeof settings.examTargetLabel === "string") {
        updates.exam_target_label =
          settings.examTargetLabel.trim() || DEFAULT_SETTINGS.examTargetLabel;
      }
      if (settings.examTargetDate !== undefined) {
        updates.exam_target_date =
          typeof settings.examTargetDate === "string" &&
          /^\d{4}-\d{2}-\d{2}$/.test(settings.examTargetDate)
            ? settings.examTargetDate
            : null;
      }
      if (
        settings.theme === "light" ||
        settings.theme === "dark" ||
        settings.theme === "system"
      ) {
        updates.theme = settings.theme;
      }
      if (typeof settings.geminiModel === "string" && settings.geminiModel.trim()) {
        updates.gemini_model = settings.geminiModel.trim();
      }
      if (
        settings.subjectPriorities &&
        typeof settings.subjectPriorities === "object"
      ) {
        const cleaned: Partial<Record<SubjectName, SubjectPriority>> = {};
        for (const s of SUBJECT_NAMES) {
          const val = settings.subjectPriorities[s];
          if (val === "High" || val === "Medium" || val === "Low") {
            cleaned[s] = val;
          }
        }
        updates.subject_priorities = cleaned;
      }
      if (Array.isArray(settings.studyDays)) {
        const studyDays = settings.studyDays.filter(
          (d): d is WeekdayCode => (ALL_WEEKDAYS as string[]).includes(d)
        );
        const studySet = new Set(studyDays);
        const restDays = ALL_WEEKDAYS.filter((d) => !studySet.has(d));
        updates.study_days = studyDays;
        updates.rest_days = restDays;
      }

      const { error } = await supabase
        .from("user_preferences")
        .upsert(updates, { onConflict: "user_id" });
      if (error) throw new Error(error.message);
    }

    if (profile) {
      const profileUpdates: Record<string, unknown> = {};
      if (typeof profile.fullName === "string") {
        profileUpdates.full_name = profile.fullName.trim() || "NET Aspirant";
      }
      if (typeof profile.targetExam === "string") {
        profileUpdates.target_exam =
          profile.targetExam.trim() || DEFAULT_SETTINGS.examTargetLabel;
      }
      if (Object.keys(profileUpdates).length > 0) {
        const { error } = await supabase
          .from("profiles")
          .update(profileUpdates)
          .eq("user_id", user.id);
        if (error) throw new Error(error.message);
      }
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to save preferences.",
      },
      { status: 500 }
    );
  }
}
