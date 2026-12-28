import { AiChatMessage, AiCoachAnalysis } from "@/types/ai";

export const AI_API_KEY_STORAGE_KEY = "net_cs_jrf_tracker_gemini_key_v1";
export const AI_COACH_CACHE_KEY = "net_cs_jrf_tracker_ai_coach_v1";

export const GEMINI_MODEL_OPTIONS = [
  { id: "gemini-2.5-flash", label: "Gemini 2.5 Flash (Fast & Free Tier)" },
  { id: "gemini-2.5-pro", label: "Gemini 2.5 Pro (Deep Reasoning)" },
  { id: "gemini-2.5-flash-lite", label: "Gemini 2.5 Flash-Lite (Ultra Fast)" },
] as const;

export interface AiCoachCache {
  analysis: AiCoachAnalysis | null;
  chatHistory: AiChatMessage[];
}

export function loadSavedGeminiKey(): string {
  if (typeof window === "undefined") return "";
  try {
    return window.localStorage.getItem(AI_API_KEY_STORAGE_KEY) ?? "";
  } catch {
    return "";
  }
}

export function saveGeminiKey(apiKey: string): void {
  if (typeof window === "undefined") return;
  try {
    const trimmed = apiKey.trim();
    if (!trimmed) {
      window.localStorage.removeItem(AI_API_KEY_STORAGE_KEY);
    } else {
      window.localStorage.setItem(AI_API_KEY_STORAGE_KEY, trimmed);
    }
  } catch {
    // ignore storage errors
  }
}

export function loadAiCoachCache(): AiCoachCache {
  if (typeof window === "undefined") return { analysis: null, chatHistory: [] };
  try {
    const raw = window.localStorage.getItem(AI_COACH_CACHE_KEY);
    if (!raw) return { analysis: null, chatHistory: [] };
    const parsed = JSON.parse(raw) as Partial<AiCoachCache>;
    return {
      analysis: parsed.analysis ?? null,
      chatHistory: Array.isArray(parsed.chatHistory) ? parsed.chatHistory : [],
    };
  } catch {
    return { analysis: null, chatHistory: [] };
  }
}

export function saveAiCoachCache(cache: AiCoachCache): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(AI_COACH_CACHE_KEY, JSON.stringify(cache));
  } catch {
    // ignore storage errors
  }
}

export function clearAiCoachCache(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(AI_COACH_CACHE_KEY);
  } catch {
    // ignore
  }
}
