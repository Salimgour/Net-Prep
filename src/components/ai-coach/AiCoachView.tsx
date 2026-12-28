"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  Bot,
  CalendarPlus,
  CheckCircle2,
  Loader2,
  RefreshCw,
  Send,
  Settings,
  Sparkles,
  Trash2,
  TrendingUp,
} from "lucide-react";
import { PriorityBadge } from "@/components/ui/Badge";
import { Card, PageHeader } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { useTracker } from "@/context/TrackerContext";
import { buildCoachSnapshot } from "@/lib/ai-context";
import {
  clearAiCoachCache,
  loadAiCoachCache,
  loadSavedGeminiKey,
  saveAiCoachCache,
} from "@/lib/ai-storage";
import { addDaysISO, formatReadableDate } from "@/lib/date";
import { AiChatMessage, AiCoachAnalysis, CoachSuggestedRevision } from "@/types/ai";

const QUICK_PROMPTS = [
  "Analyze my weak topics and build a focused 5-day recovery plan",
  "Which high-weightage numerical topics should I prioritize first?",
  "Am I on pace for my June 2027 JRF target based on my logs?",
  "Review my mock test accuracy and suggest how to reduce negative/wrong answers",
];

function createChatMessage(
  role: "user" | "model",
  text: string
): AiChatMessage {
  const id =
    typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? `${role}-${crypto.randomUUID()}`
      : `${role}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  return {
    id,
    role,
    text,
    createdAt: new Date().toISOString(),
  };
}

function formatFormattedReply(text: string): React.ReactNode {
  const lines = text.split("\n");
  return (
    <div className="space-y-1.5 text-xs leading-relaxed">
      {lines.map((line, idx) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={idx} className="h-1" />;
        const isBullet =
          trimmed.startsWith("- ") ||
          trimmed.startsWith("* ") ||
          /^\d+\.\s/.test(trimmed);
        const content = isBullet ? trimmed.replace(/^([-*]|\d+\.)\s+/, "") : trimmed;
        const segments = content.split(/(\*\*[^*]+\*\*)/g);
        const rendered = segments.map((seg, sIdx) => {
          if (seg.startsWith("**") && seg.endsWith("**")) {
            return (
              <strong key={sIdx} className="font-semibold text-slate-900 dark:text-slate-100">
                {seg.slice(2, -2)}
              </strong>
            );
          }
          return <React.Fragment key={sIdx}>{seg}</React.Fragment>;
        });

        if (isBullet) {
          return (
            <div key={idx} className="flex items-start gap-2 pl-1">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-500" />
              <span>{rendered}</span>
            </div>
          );
        }
        return <p key={idx}>{rendered}</p>;
      })}
    </div>
  );
}

export function AiCoachView() {
  const { state, todayISO, addRevisionItem } = useTracker();

  const [cache, setCache] = useState(() => loadAiCoachCache());
  const [savedKey] = useState(() => loadSavedGeminiKey());
  const [serverKeyConfigured, setServerKeyConfigured] = useState<boolean | null>(
    null
  );

  const [analyzing, setAnalyzing] = useState(false);
  const [chatLoading, setChatLoading] = useState(false);
  const [chatInput, setChatInput] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [addedRevisions, setAddedRevisions] = useState<Record<string, boolean>>({});
  const [revisionToast, setRevisionToast] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/api/ai/status")
      .then((res) => res.json())
      .then((data: { serverKeyConfigured?: boolean }) => {
        if (active) {
          setServerKeyConfigured(Boolean(data.serverKeyConfigured));
        }
      })
      .catch(() => {
        if (active) setServerKeyConfigured(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const snapshot = useMemo(
    () => buildCoachSnapshot(state, todayISO),
    [state, todayISO]
  );

  const hasAnyKey = Boolean(savedKey.trim()) || serverKeyConfigured === true;
  const activeModel = state.settings.geminiModel || "gemini-2.5-flash";

  const updateCache = (next: {
    analysis: AiCoachAnalysis | null;
    chatHistory: AiChatMessage[];
  }) => {
    setCache(next);
    saveAiCoachCache(next);
  };

  const handleGenerateAnalysis = async () => {
    setErrorMsg("");
    setAnalyzing(true);
    try {
      const res = await fetch("/api/ai/coach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "analyze",
          model: activeModel,
          apiKeyOverride: savedKey.trim() || undefined,
          snapshot,
        }),
      });
      const data = (await res.json()) as {
        analysis?: AiCoachAnalysis;
        error?: string;
      };
      if (!res.ok || !data.analysis) {
        setErrorMsg(data.error ?? "Could not generate analysis.");
        return;
      }
      setAddedRevisions({});
      updateCache({
        analysis: data.analysis,
        chatHistory: cache.chatHistory,
      });
    } catch {
      setErrorMsg("Network error while contacting Gemini API route.");
    } finally {
      setAnalyzing(false);
    }
  };

  const handleSendChat = async (promptOverride?: string) => {
    const promptText = (promptOverride ?? chatInput).trim();
    if (!promptText || chatLoading) return;

    setErrorMsg("");
    if (!promptOverride) setChatInput("");

    const userMsg = createChatMessage("user", promptText);

    const optimisticHistory = [...cache.chatHistory, userMsg];
    updateCache({
      analysis: cache.analysis,
      chatHistory: optimisticHistory,
    });

    setChatLoading(true);
    try {
      const res = await fetch("/api/ai/coach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "chat",
          model: activeModel,
          apiKeyOverride: savedKey.trim() || undefined,
          prompt: promptText,
          history: cache.chatHistory.map((m) => ({
            role: m.role,
            text: m.text,
          })),
          snapshot,
        }),
      });

      const data = (await res.json()) as { reply?: string; error?: string };
      if (!res.ok || !data.reply) {
        setErrorMsg(data.error ?? "Gemini could not generate a reply.");
        return;
      }

      const modelMsg = createChatMessage("model", data.reply);

      updateCache({
        analysis: cache.analysis,
        chatHistory: [...optimisticHistory, modelMsg],
      });
    } catch {
      setErrorMsg("Network error while sending message to Gemini Coach.");
    } finally {
      setChatLoading(false);
    }
  };

  const handleAddSuggestedRevision = (rev: CoachSuggestedRevision, idx: number) => {
    const base = todayISO || "2027-01-01";
    const due = addDaysISO(base, rev.daysFromNow);
    addRevisionItem({
      topic: rev.topic,
      subject: rev.subject,
      scheduledDate: due,
      priority: rev.priority,
      notes: `AI Coach: ${rev.reason}`,
    });
    setAddedRevisions((prev) => ({ ...prev, [`${idx}-${rev.topic}`]: true }));
    setRevisionToast(`Added "${rev.topic}" to Revision Manager for ${formatReadableDate(due)}.`);
    setTimeout(() => setRevisionToast(""), 3500);
  };

  const handleAddAllRevisions = () => {
    if (!cache.analysis) return;
    const base = todayISO || "2027-01-01";
    let addedCount = 0;
    const nextFlags = { ...addedRevisions };
    cache.analysis.suggestedRevisions.forEach((rev, idx) => {
      const key = `${idx}-${rev.topic}`;
      if (nextFlags[key]) return;
      addRevisionItem({
        topic: rev.topic,
        subject: rev.subject,
        scheduledDate: addDaysISO(base, rev.daysFromNow),
        priority: rev.priority,
        notes: `AI Coach: ${rev.reason}`,
      });
      nextFlags[key] = true;
      addedCount++;
    });
    setAddedRevisions(nextFlags);
    if (addedCount > 0) {
      setRevisionToast(`Added ${addedCount} AI-recommended revisions to Revision Manager.`);
      setTimeout(() => setRevisionToast(""), 3500);
    }
  };

  const handleClearChat = () => {
    if (cache.analysis) {
      updateCache({ analysis: cache.analysis, chatHistory: [] });
    } else {
      clearAiCoachCache();
      setCache({ analysis: null, chatHistory: [] });
    }
  };

  const analysis = cache.analysis;

  return (
    <div className="space-y-6">
      <PageHeader
        title="AI Progress & Weak-Topic Coach"
        description="Powered by Google Gemini — analyzes your roadmap progress, study logs, numerical gaps, and mock tests to suggest targeted revisions."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/settings"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <Settings className="h-3.5 w-3.5" />
              Configure Key
            </Link>
            <button
              type="button"
              onClick={handleGenerateAnalysis}
              disabled={analyzing}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              {analyzing ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Analyzing...
                </>
              ) : (
                <>
                  <Sparkles className="h-3.5 w-3.5" />
                  {analysis ? "Refresh AI Analysis" : "Analyze My Progress"}
                </>
              )}
            </button>
          </div>
        }
      />

      {/* Connection & Context Status Banner */}
      <Card className="p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-semibold ${
                hasAnyKey
                  ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                  : serverKeyConfigured === null
                    ? "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                    : "bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300"
              }`}
            >
              {hasAnyKey ? (
                <>
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {savedKey.trim()
                    ? "Using Settings Gemini Key"
                    : "Using Server GEMINI_API_KEY"}
                </>
              ) : serverKeyConfigured === null ? (
                "Checking Gemini status..."
              ) : (
                <>
                  <AlertCircle className="h-3.5 w-3.5" />
                  Gemini API key needed (Settings or .env.local)
                </>
              )}
            </span>

            <span className="rounded-md bg-indigo-50 px-2 py-1 font-mono text-[11px] font-medium text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
              {activeModel}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
            <span>
              Syllabus: <strong>{snapshot.roadmapSummary.percent}%</strong>
            </span>
            <span>
              Study: <strong>{snapshot.studySummary.totalHours}h</strong>
            </span>
            <span>
              Mocks: <strong>{snapshot.mockTestsSummary.totalTests}</strong>
            </span>
            <span>
              Urgent Revisions:{" "}
              <strong>
                {snapshot.revisionsSummary.overdueCount +
                  snapshot.revisionsSummary.dueTodayCount}
              </strong>
            </span>
          </div>
        </div>
      </Card>

      {!hasAnyKey && serverKeyConfigured === false && (
        <Card className="border-amber-200 bg-amber-50/60 p-4 dark:border-amber-900/60 dark:bg-amber-950/25">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="text-xs text-amber-900 dark:text-amber-200">
              <p className="font-semibold">Gemini API Key Not Detected</p>
              <p className="mt-1">
                Add <code className="font-mono font-semibold">GEMINI_API_KEY</code> in
                Vercel Environment Variables / <code className="font-mono">.env.local</code>,
                or paste your free Google AI Studio API key directly in Settings.
              </p>
            </div>
            <Link
              href="/settings"
              className="inline-flex shrink-0 items-center justify-center rounded-lg bg-amber-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-amber-700"
            >
              Go to Settings
            </Link>
          </div>
        </Card>
      )}

      {errorMsg && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-300">
          {errorMsg}
        </div>
      )}

      {revisionToast && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
          {revisionToast}
        </div>
      )}

      {/* Main Split: Structured Coaching Report + Interactive Coach Chat */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Structured Analysis Column */}
        <div className="space-y-4 xl:col-span-7">
          {!analysis ? (
            <Card className="p-6">
              <EmptyState
                icon={<Sparkles className="h-5 w-5" />}
                title="No AI Progress Analysis Yet"
                description="Click 'Analyze My Progress' above to let Gemini evaluate your 181-day Jan–Jun roadmap completion, PYQ accuracy, numerical mastery gaps, and mock test weak topics."
                action={
                  <button
                    type="button"
                    onClick={handleGenerateAnalysis}
                    disabled={analyzing}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    Generate Coaching Report
                  </button>
                }
              />
            </Card>
          ) : (
            <>
              {/* Readiness Summary */}
              <Card className="p-5">
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                    <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      NET / JRF Readiness Assessment
                    </h2>
                  </div>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">
                    Updated {new Date(analysis.generatedAt).toLocaleString()}
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                  {analysis.readinessSummary}
                </p>
                {analysis.paceAssessment && (
                  <div className="mt-3 rounded-lg border border-indigo-200/70 bg-indigo-50/50 px-3 py-2 text-xs text-indigo-900 dark:border-indigo-900/60 dark:bg-indigo-950/30 dark:text-indigo-200">
                    <strong>Pace check:</strong> {analysis.paceAssessment}
                  </div>
                )}

                {analysis.strengths.length > 0 && (
                  <div className="mt-4">
                    <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                      Observed Strengths
                    </p>
                    <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-300">
                      {analysis.strengths.map((s, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
                          <span>{s}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </Card>

              {/* Critical Weak-Area Gaps */}
              <Card className="p-5">
                <h2 className="mb-3 text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Priority Weak Areas & Numerical Gaps
                </h2>
                <div className="space-y-2.5">
                  {analysis.criticalGaps.map((gap, idx) => (
                    <div
                      key={idx}
                      className={`rounded-lg border p-3 text-xs ${
                        gap.urgency === "High"
                          ? "border-rose-200 bg-rose-50/50 dark:border-rose-900/60 dark:bg-rose-950/25"
                          : "border-amber-200 bg-amber-50/50 dark:border-amber-900/60 dark:bg-amber-950/25"
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-semibold text-slate-900 dark:text-slate-100">
                          {gap.area}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <span className="rounded bg-white/80 px-2 py-0.5 text-[11px] font-medium text-slate-700 dark:bg-slate-900 dark:text-slate-300">
                            {gap.subject}
                          </span>
                          <span
                            className={`rounded px-2 py-0.5 text-[11px] font-semibold ${
                              gap.urgency === "High"
                                ? "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300"
                                : "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"
                            }`}
                          >
                            {gap.urgency} Priority
                          </span>
                        </div>
                      </div>
                      <p className="mt-1 text-slate-600 dark:text-slate-300">
                        {gap.reason}
                      </p>
                    </div>
                  ))}
                </div>
              </Card>

              {/* Recommended Action Plan */}
              <Card className="p-5">
                <h2 className="mb-3 text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Recommended Next Steps
                </h2>
                <div className="space-y-2.5">
                  {analysis.recommendedPlan.map((step, idx) => (
                    <div
                      key={idx}
                      className="rounded-lg border border-slate-200/80 bg-slate-50/70 p-3 text-xs dark:border-slate-800 dark:bg-slate-800/40"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-indigo-600 dark:text-indigo-400">
                          {step.dayLabel}
                        </span>
                        <span className="rounded bg-slate-200/70 px-2 py-0.5 text-[11px] font-medium text-slate-700 dark:bg-slate-700 dark:text-slate-200">
                          ~{step.durationMinutes} min
                        </span>
                      </div>
                      <p className="mt-1 font-semibold text-slate-900 dark:text-slate-100">
                        {step.focus}
                      </p>
                      <p className="mt-0.5 text-slate-600 dark:text-slate-300">
                        {step.reason}
                      </p>
                    </div>
                  ))}
                </div>
              </Card>

              {/* Suggested Revisions (One-Click Add) */}
              <Card className="p-5">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      AI Suggested Revisions
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Push recommended topics straight into your Revision Manager
                    </p>
                  </div>
                  {analysis.suggestedRevisions.length > 0 && (
                    <button
                      type="button"
                      onClick={handleAddAllRevisions}
                      className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 dark:border-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300"
                    >
                      <CalendarPlus className="h-3.5 w-3.5" />
                      Add All
                    </button>
                  )}
                </div>

                <div className="space-y-2.5">
                  {analysis.suggestedRevisions.map((rev, idx) => {
                    const key = `${idx}-${rev.topic}`;
                    const added = Boolean(addedRevisions[key]);
                    const dueDate = addDaysISO(
                      todayISO || "2027-01-01",
                      rev.daysFromNow
                    );
                    return (
                      <div
                        key={key}
                        className="flex flex-col gap-2.5 rounded-lg border border-slate-200/80 bg-white p-3 text-xs sm:flex-row sm:items-start sm:justify-between dark:border-slate-800 dark:bg-slate-900/70"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                              {rev.subject}
                            </span>
                            <PriorityBadge priority={rev.priority} />
                            <span className="text-[11px] text-slate-500 dark:text-slate-400">
                              Suggested: {formatReadableDate(dueDate)}
                            </span>
                          </div>
                          <p className="mt-1 font-semibold text-slate-900 dark:text-slate-100">
                            {rev.topic}
                          </p>
                          <p className="mt-0.5 text-slate-600 dark:text-slate-300">
                            {rev.reason}
                          </p>
                        </div>

                        <button
                          type="button"
                          disabled={added}
                          onClick={() => handleAddSuggestedRevision(rev, idx)}
                          className={`inline-flex shrink-0 items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition-colors ${
                            added
                              ? "border border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
                              : "bg-indigo-600 text-white hover:bg-indigo-700"
                          }`}
                        >
                          {added ? (
                            <>
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Added
                            </>
                          ) : (
                            <>
                              <CalendarPlus className="h-3.5 w-3.5" />
                              Schedule
                            </>
                          )}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </Card>
            </>
          )}
        </div>

        {/* Interactive Coach Chat Column */}
        <Card className="flex h-[620px] flex-col p-4 sm:p-5 xl:col-span-5">
          <div className="mb-3 flex items-center justify-between border-b border-slate-200 pb-3 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
                <Bot className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Ask Your Study Coach
                </h2>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Context-aware advice from your live tracker data
                </p>
              </div>
            </div>

            {cache.chatHistory.length > 0 && (
              <button
                type="button"
                onClick={handleClearChat}
                className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium text-slate-500 hover:bg-slate-100 hover:text-rose-600 dark:text-slate-400 dark:hover:bg-slate-800"
                title="Clear chat history"
              >
                <Trash2 className="h-3 w-3" />
                Clear
              </button>
            )}
          </div>

          {/* Quick Prompt Chips */}
          <div className="mb-3 flex flex-wrap gap-1.5">
            {QUICK_PROMPTS.map((q) => (
              <button
                key={q}
                type="button"
                disabled={chatLoading}
                onClick={() => handleSendChat(q)}
                className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-left text-[11px] font-medium text-slate-700 hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-300 dark:hover:border-indigo-700 dark:hover:bg-indigo-950/60"
              >
                {q}
              </button>
            ))}
          </div>

          {/* Messages Scroll Area */}
          <div className="flex-1 space-y-3 overflow-y-auto pr-1">
            {cache.chatHistory.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center text-center text-xs text-slate-500 dark:text-slate-400">
                <RefreshCw className="mb-2 h-5 w-5 text-slate-400" />
                <p className="max-w-xs">
                  Ask anything about your UGC NET CS pace, subject weak spots,
                  numerical priorities, or mock test strategy.
                </p>
              </div>
            ) : (
              cache.chatHistory.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${
                    msg.role === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  <div
                    className={`max-w-[90%] rounded-xl px-3.5 py-2.5 ${
                      msg.role === "user"
                        ? "bg-indigo-600 text-xs text-white"
                        : "border border-slate-200 bg-slate-50 text-slate-800 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-200"
                    }`}
                  >
                    {msg.role === "user" ? (
                      <p className="leading-relaxed">{msg.text}</p>
                    ) : (
                      formatFormattedReply(msg.text)
                    )}
                  </div>
                </div>
              ))
            )}

            {chatLoading && (
              <div className="flex justify-start">
                <div className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-400">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-indigo-600" />
                  <span>Analyzing your metrics...</span>
                </div>
              </div>
            )}
          </div>

          {/* Chat Input Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendChat();
            }}
            className="mt-3 flex gap-2 border-t border-slate-200 pt-3 dark:border-slate-800"
          >
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Ask your AI study coach..."
              className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
            <button
              type="submit"
              disabled={chatLoading || !chatInput.trim()}
              className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
              aria-label="Send message to AI Coach"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </Card>
      </div>
    </div>
  );
}
