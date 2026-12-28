import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";
import { SUBJECT_NAMES } from "@/data/subjects";
import { getTodayISO } from "@/lib/date";
import { parseJsonBody, requireApiAuth } from "@/lib/supabase/api-auth";
import { loadUserCoachSnapshotOnServer } from "@/lib/supabase/tracker-dal";
import { AiCoachAnalysis } from "@/types/ai";
import { RevisionPriority, SubjectName } from "@/types/tracker";

interface CoachRequestBody {
  mode?: "test" | "analyze" | "chat" | "clear-history";
  model?: string;
  prompt?: string;
  todayISO?: string;
  history?: Array<{ role: "user" | "model"; text: string }>;
}

const DEFAULT_MODEL = "gemini-2.5-flash";

function normalizeSubject(
  raw: string | undefined
): SubjectName | "Mixed / General" {
  if (!raw) return "Mixed / General";
  const matched = SUBJECT_NAMES.find(
    (s) => s.toLowerCase() === raw.trim().toLowerCase()
  );
  return matched ?? "Mixed / General";
}

function normalizePriority(raw: string | undefined): RevisionPriority {
  if (raw === "High" || raw === "Medium" || raw === "Low") return raw;
  return "Medium";
}

function extractReadableError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  const lower = raw.toLowerCase();

  if (
    lower.includes("api_key_invalid") ||
    lower.includes("api key not valid") ||
    lower.includes("401") ||
    lower.includes("403")
  ) {
    return {
      status: 500,
      message:
        "Server GEMINI_API_KEY appears invalid or unauthorized. Please verify the deployment environment variable.",
    };
  }
  if (lower.includes("429") || lower.includes("quota") || lower.includes("rate")) {
    return {
      status: 429,
      message:
        "Gemini API rate limit or free-tier quota exceeded. Wait a moment and try again, or switch to a Flash model in Settings.",
    };
  }
  if (lower.includes("404") || lower.includes("not found")) {
    return {
      status: 400,
      message:
        "Selected Gemini model was not found. Try switching to gemini-2.5-flash in Settings.",
    };
  }
  return {
    status: 500,
    message: raw || "Failed to contact Gemini API.",
  };
}

const ANALYSIS_JSON_SCHEMA = {
  type: "object",
  properties: {
    readinessSummary: { type: "string" },
    paceAssessment: { type: "string" },
    strengths: {
      type: "array",
      items: { type: "string" },
    },
    criticalGaps: {
      type: "array",
      items: {
        type: "object",
        properties: {
          area: { type: "string" },
          subject: { type: "string" },
          urgency: { type: "string", enum: ["High", "Medium"] },
          reason: { type: "string" },
        },
        required: ["area", "subject", "urgency", "reason"],
      },
    },
    recommendedPlan: {
      type: "array",
      items: {
        type: "object",
        properties: {
          dayLabel: { type: "string" },
          focus: { type: "string" },
          durationMinutes: { type: "number" },
          reason: { type: "string" },
        },
        required: ["dayLabel", "focus", "durationMinutes", "reason"],
      },
    },
    suggestedRevisions: {
      type: "array",
      items: {
        type: "object",
        properties: {
          topic: { type: "string" },
          subject: { type: "string" },
          priority: { type: "string", enum: ["High", "Medium", "Low"] },
          daysFromNow: { type: "number" },
          reason: { type: "string" },
        },
        required: ["topic", "subject", "priority", "daysFromNow", "reason"],
      },
    },
  },
  required: [
    "readinessSummary",
    "paceAssessment",
    "strengths",
    "criticalGaps",
    "recommendedPlan",
    "suggestedRevisions",
  ],
};

export async function POST(request: Request) {
  const auth = await requireApiAuth();
  if (!auth.ok) return auth.response;

  const parsed = await parseJsonBody<CoachRequestBody>(request);
  if (!parsed.ok) return parsed.response;

  const { supabase, user } = auth;
  const body = parsed.body;
  const mode = body.mode ?? "analyze";

  if (mode === "clear-history") {
    const { error } = await supabase
      .from("ai_coach_history")
      .delete()
      .eq("user_id", user.id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    return NextResponse.json({ ok: true });
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim() || "";
  if (!apiKey) {
    return NextResponse.json(
      {
        error:
          "Server-side GEMINI_API_KEY is not configured. Ask the workspace administrator to set GEMINI_API_KEY in Vercel / .env.local.",
      },
      { status: 503 }
    );
  }

  const todayISO =
    typeof body.todayISO === "string" && /^\d{4}-\d{2}-\d{2}$/.test(body.todayISO)
      ? body.todayISO
      : getTodayISO();

  const ai = new GoogleGenAI({ apiKey });

  try {
    if (mode === "test") {
      const model = body.model?.trim() || DEFAULT_MODEL;
      const response = await ai.models.generateContent({
        model,
        contents: "Reply with the single word OK.",
        config: {
          maxOutputTokens: 16,
          temperature: 0,
        },
      });
      return NextResponse.json({
        ok: true,
        modelUsed: model,
        reply: (response.text ?? "OK").trim(),
      });
    }

    // Load authenticated user's own database snapshot strictly on the server
    const { snapshot, settings } = await loadUserCoachSnapshotOnServer(
      supabase,
      user,
      todayISO
    );
    const model = body.model?.trim() || settings.geminiModel || DEFAULT_MODEL;
    const snapshotJson = JSON.stringify(snapshot);

    if (mode === "analyze") {
      const systemInstruction = [
        "You are an expert UGC NET & JRF Computer Science (Paper 2 only) academic mentor.",
        "Analyze ONLY the authenticated student's preparation metrics provided in the JSON snapshot.",
        "Be honest, constructive, concrete, and tailored to UGC NET CS (Paper 2) & JRF June 2027 (do not include Paper 1).",
        "If the student has 0 logs or 0 mock tests yet, acknowledge the early/pre-start stage and build a smart launch plan around their personal roadmap and high-yield numerical topics.",
        `Valid subject values for suggestedRevisions.subject: ${SUBJECT_NAMES.join(", ")}, or "Mixed / General".`,
        "Return 2 to 5 concrete suggestedRevisions with daysFromNow between 0 and 14, and 3 to 5 recommendedPlan steps.",
      ].join(" ");

      const response = await ai.models.generateContent({
        model,
        contents: `Analyze this authenticated student's preparation snapshot and return the structured coaching report:\n\n${snapshotJson}`,
        config: {
          systemInstruction,
          temperature: 0.3,
          responseMimeType: "application/json",
          responseJsonSchema: ANALYSIS_JSON_SCHEMA,
        },
      });

      const rawText = response.text?.trim();
      if (!rawText) {
        return NextResponse.json(
          { error: "Gemini returned an empty analysis response." },
          { status: 502 }
        );
      }

      const parsedJson = JSON.parse(rawText) as Omit<
        AiCoachAnalysis,
        "generatedAt" | "modelUsed"
      >;

      const analysis: AiCoachAnalysis = {
        generatedAt: new Date().toISOString(),
        modelUsed: model,
        readinessSummary: parsedJson.readinessSummary || "Analysis completed.",
        paceAssessment: parsedJson.paceAssessment || "",
        strengths: Array.isArray(parsedJson.strengths) ? parsedJson.strengths : [],
        criticalGaps: Array.isArray(parsedJson.criticalGaps)
          ? parsedJson.criticalGaps.map((g) => ({
              area: g.area,
              subject: g.subject,
              urgency: g.urgency === "High" ? "High" : "Medium",
              reason: g.reason,
            }))
          : [],
        recommendedPlan: Array.isArray(parsedJson.recommendedPlan)
          ? parsedJson.recommendedPlan.map((p) => ({
              dayLabel: p.dayLabel,
              focus: p.focus,
              durationMinutes: Math.max(
                15,
                Math.round(Number(p.durationMinutes) || 60)
              ),
              reason: p.reason,
            }))
          : [],
        suggestedRevisions: Array.isArray(parsedJson.suggestedRevisions)
          ? parsedJson.suggestedRevisions.map((r) => ({
              topic: r.topic,
              subject: normalizeSubject(r.subject),
              priority: normalizePriority(r.priority),
              daysFromNow: Math.min(
                30,
                Math.max(0, Math.round(Number(r.daysFromNow) || 2))
              ),
              reason: r.reason,
            }))
          : [],
      };

      await supabase.from("ai_coach_history").insert({
        user_id: user.id,
        entry_type: "analysis",
        model_used: model,
        analysis_json: analysis,
      });

      return NextResponse.json({ analysis });
    }

    // Chat mode
    const userPrompt = body.prompt?.trim();
    if (!userPrompt) {
      return NextResponse.json(
        { error: "Please enter a question for the AI Coach." },
        { status: 400 }
      );
    }

    const { data: recentChatRows } = await supabase
      .from("ai_coach_history")
      .select("entry_type, prompt_text, response_text")
      .eq("user_id", user.id)
      .in("entry_type", ["chat_user", "chat_model"])
      .order("created_at", { ascending: false })
      .limit(10);

    const dbHistory = (recentChatRows ?? [])
      .reverse()
      .map((row) => ({
        role: (row.entry_type === "chat_user" ? "user" : "model") as
          | "user"
          | "model",
        parts: [
          {
            text: String(
              row.entry_type === "chat_user"
                ? row.prompt_text ?? ""
                : row.response_text ?? ""
            ),
          },
        ],
      }))
      .filter((m) => m.parts[0].text.trim().length > 0);

    const priorHistory =
      dbHistory.length > 0
        ? dbHistory
        : Array.isArray(body.history)
        ? body.history
            .slice(-10)
            .filter((m) => m.text?.trim())
            .map((m) => ({
              role: m.role,
              parts: [{ text: m.text }],
            }))
        : [];

    const chatSystemInstruction = [
      "You are the personal UGC NET & JRF Computer Science (Paper 2 only) AI Study Coach inside NET CS JRF TRACKER 2027.",
      "Always ground your advice in the authenticated student's live preparation metrics below—cite their exact completion %, study hours, PYQ accuracy, numerical gaps, mock scores, study schedule preferences, and overdue/pending revisions when relevant.",
      "Keep responses concise, structured with clear bullet points, and directly actionable.",
      `\n\nLIVE PREPARATION SNAPSHOT (JSON):\n${snapshotJson}`,
    ].join("");

    const response = await ai.models.generateContent({
      model,
      contents: [
        ...priorHistory,
        {
          role: "user",
          parts: [{ text: userPrompt }],
        },
      ],
      config: {
        systemInstruction: chatSystemInstruction,
        temperature: 0.4,
      },
    });

    const reply = response.text?.trim();
    if (!reply) {
      return NextResponse.json(
        { error: "Gemini returned an empty reply." },
        { status: 502 }
      );
    }

    await supabase.from("ai_coach_history").insert([
      {
        user_id: user.id,
        entry_type: "chat_user",
        model_used: model,
        prompt_text: userPrompt,
      },
      {
        user_id: user.id,
        entry_type: "chat_model",
        model_used: model,
        response_text: reply,
      },
    ]);

    return NextResponse.json({
      reply,
      modelUsed: model,
    });
  } catch (err) {
    const mapped = extractReadableError(err);
    return NextResponse.json({ error: mapped.message }, { status: mapped.status });
  }
}
