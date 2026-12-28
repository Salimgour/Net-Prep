"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  Eye,
  EyeOff,
  Loader2,
  Monitor,
  Moon,
  RotateCcw,
  Save,
  Sparkles,
  Sun,
  Upload,
} from "lucide-react";
import { Card, PageHeader } from "@/components/ui/Card";
import { Modal } from "@/components/ui/Modal";
import { useTracker } from "@/context/TrackerContext";
import {
  clearAiCoachCache,
  GEMINI_MODEL_OPTIONS,
  loadSavedGeminiKey,
  saveGeminiKey,
} from "@/lib/ai-storage";
import {
  createBackupJSON,
  DEFAULT_SETTINGS,
  parseBackupJSON,
} from "@/lib/storage";
import { StudySettings, ThemePreference, TrackerState } from "@/types/tracker";

interface SettingsFormState {
  dailyTarget: string;
  conceptTarget: string;
  numericalTarget: string;
  pyqTimeTarget: string;
  revisionTarget: string;
  dailyPyqTarget: string;
  weeklyMockTarget: string;
  prepStartDate: string;
  examTargetLabel: string;
  examTargetDate: string;
}

function settingsToForm(s: StudySettings): SettingsFormState {
  return {
    dailyTarget: String(s.dailyStudyTargetMinutes),
    conceptTarget: String(s.conceptTargetMinutes),
    numericalTarget: String(s.numericalTargetMinutes),
    pyqTimeTarget: String(s.pyqTargetMinutes),
    revisionTarget: String(s.revisionTargetMinutes),
    dailyPyqTarget: String(s.dailyPyqTarget),
    weeklyMockTarget: String(s.weeklyMockQuestionTarget),
    prepStartDate: s.prepStartDate,
    examTargetLabel: s.examTargetLabel,
    examTargetDate: s.examTargetDate,
  };
}

export function SettingsView() {
  const {
    state,
    todayISO,
    updateSettings,
    setTheme,
    importBackupState,
    resetAllData,
  } = useTracker();

  const [draft, setDraft] = useState<SettingsFormState | null>(null);
  const form = draft ?? settingsToForm(state.settings);

  const updateField = <K extends keyof SettingsFormState>(
    key: K,
    value: SettingsFormState[K]
  ) => {
    setDraft((prev) => ({
      ...(prev ?? settingsToForm(state.settings)),
      [key]: value,
    }));
  };

  const [formError, setFormError] = useState("");
  const [saveMessage, setSaveMessage] = useState("");

  // Import/Export & Reset modal state
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importPreview, setImportPreview] = useState<{
    state: TrackerState;
    exportedAt?: string;
    fileName: string;
  } | null>(null);
  const [importError, setImportError] = useState("");
  const [resetModalOpen, setResetModalOpen] = useState(false);
  const [resetConfirmText, setResetConfirmText] = useState("");

  // Gemini AI Configuration state
  const [geminiKeyInput, setGeminiKeyInput] = useState(() => loadSavedGeminiKey());
  const [showGeminiKey, setShowGeminiKey] = useState(false);
  const [customModelInput, setCustomModelInput] = useState(
    () =>
      GEMINI_MODEL_OPTIONS.some((m) => m.id === state.settings.geminiModel)
        ? ""
        : state.settings.geminiModel
  );
  const [serverKeyConfigured, setServerKeyConfigured] = useState<boolean | null>(
    null
  );
  const [aiTestStatus, setAiTestStatus] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [aiTesting, setAiTesting] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/ai/status")
      .then((res) => res.json())
      .then((data: { serverKeyConfigured?: boolean }) => {
        if (active) setServerKeyConfigured(Boolean(data.serverKeyConfigured));
      })
      .catch(() => {
        if (active) setServerKeyConfigured(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    setSaveMessage("");

    const dTarget = Number(form.dailyTarget);
    const cTarget = Number(form.conceptTarget);
    const nTarget = Number(form.numericalTarget);
    const pTarget = Number(form.pyqTimeTarget);
    const rTarget = Number(form.revisionTarget);
    const pyqCount = Number(form.dailyPyqTarget);
    const weeklyCount = Number(form.weeklyMockTarget);

    if (!Number.isFinite(dTarget) || dTarget < 15 || dTarget > 960) {
      setFormError("Daily study target must be between 15 and 960 minutes.");
      return;
    }
    if (
      [cTarget, nTarget, pTarget, rTarget].some(
        (v) => !Number.isFinite(v) || v < 0 || !Number.isInteger(v)
      )
    ) {
      setFormError("Breakdown targets must be non-negative whole minutes.");
      return;
    }
    if (!Number.isFinite(pyqCount) || pyqCount < 1 || !Number.isInteger(pyqCount)) {
      setFormError("Daily PYQ target must be at least 1 question.");
      return;
    }
    if (
      !Number.isFinite(weeklyCount) ||
      weeklyCount < 10 ||
      !Number.isInteger(weeklyCount)
    ) {
      setFormError("Weekly mock target must be at least 10 questions.");
      return;
    }
    if (!form.prepStartDate) {
      setFormError("Preparation start date is required.");
      return;
    }
    if (!form.examTargetLabel.trim()) {
      setFormError("Exam target label is required.");
      return;
    }

    updateSettings({
      dailyStudyTargetMinutes: dTarget,
      conceptTargetMinutes: cTarget,
      numericalTargetMinutes: nTarget,
      pyqTargetMinutes: pTarget,
      revisionTargetMinutes: rTarget,
      dailyPyqTarget: pyqCount,
      weeklyMockQuestionTarget: weeklyCount,
      prepStartDate: form.prepStartDate,
      examTargetLabel: form.examTargetLabel.trim(),
      examTargetDate: form.examTargetDate,
    });

    setDraft(null);
    setSaveMessage("Settings saved successfully.");
    setTimeout(() => setSaveMessage(""), 3500);
  };

  const handleSyncTotalFromBreakdown = () => {
    const sum =
      (Number(form.conceptTarget) || 0) +
      (Number(form.numericalTarget) || 0) +
      (Number(form.pyqTimeTarget) || 0) +
      (Number(form.revisionTarget) || 0);
    if (sum >= 15) {
      updateField("dailyTarget", String(sum));
    }
  };

  const handleRestoreDefaultTargets = () => {
    updateSettings({
      dailyStudyTargetMinutes: DEFAULT_SETTINGS.dailyStudyTargetMinutes,
      conceptTargetMinutes: DEFAULT_SETTINGS.conceptTargetMinutes,
      numericalTargetMinutes: DEFAULT_SETTINGS.numericalTargetMinutes,
      pyqTargetMinutes: DEFAULT_SETTINGS.pyqTargetMinutes,
      revisionTargetMinutes: DEFAULT_SETTINGS.revisionTargetMinutes,
      dailyPyqTarget: DEFAULT_SETTINGS.dailyPyqTarget,
      weeklyMockQuestionTarget: DEFAULT_SETTINGS.weeklyMockQuestionTarget,
      prepStartDate: DEFAULT_SETTINGS.prepStartDate,
      examTargetLabel: DEFAULT_SETTINGS.examTargetLabel,
      examTargetDate: DEFAULT_SETTINGS.examTargetDate,
    });
    setDraft(null);
    setSaveMessage("Restored default study targets.");
    setTimeout(() => setSaveMessage(""), 3500);
  };

  const handleExportJSON = () => {
    const json = createBackupJSON(state);
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `net-cs-jrf-tracker-2027-backup-${todayISO || "export"}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setSaveMessage("Backup JSON downloaded.");
    setTimeout(() => setSaveMessage(""), 3500);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setImportError("");
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === "string" ? reader.result : "";
      const parsed = parseBackupJSON(text);
      if (!parsed.ok) {
        setImportError(parsed.error);
      } else {
        setImportPreview({
          state: parsed.state,
          exportedAt: parsed.exportedAt,
          fileName: file.name,
        });
      }
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    };
    reader.onerror = () => {
      setImportError("Failed to read the selected file.");
    };
    reader.readAsText(file);
  };

  const confirmImport = () => {
    if (!importPreview) return;
    importBackupState(importPreview.state);
    setDraft(null);
    setImportPreview(null);
    setSaveMessage("Backup imported and saved to localStorage.");
    setTimeout(() => setSaveMessage(""), 3500);
  };

  const confirmReset = () => {
    if (resetConfirmText.trim().toUpperCase() !== "RESET") return;
    resetAllData();
    saveGeminiKey("");
    clearAiCoachCache();
    setGeminiKeyInput("");
    setDraft(null);
    setResetModalOpen(false);
    setResetConfirmText("");
    setSaveMessage("All tracker progress has been reset to defaults.");
    setTimeout(() => setSaveMessage(""), 3500);
  };

  const handleSaveAiConfig = () => {
    saveGeminiKey(geminiKeyInput);
    const chosenModel = customModelInput.trim() || state.settings.geminiModel;
    updateSettings({ geminiModel: chosenModel });
    setAiTestStatus({
      type: "success",
      text: geminiKeyInput.trim()
        ? "Saved personal Gemini API key in browser storage and model preference."
        : "Saved Gemini model preference (will use server GEMINI_API_KEY).",
    });
  };

  const handleClearGeminiKey = () => {
    saveGeminiKey("");
    setGeminiKeyInput("");
    setAiTestStatus({
      type: "success",
      text: "Cleared browser Gemini API key.",
    });
  };

  const handleTestAiConnection = async () => {
    setAiTesting(true);
    setAiTestStatus(null);
    const chosenModel = customModelInput.trim() || state.settings.geminiModel;
    try {
      const res = await fetch("/api/ai/coach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "test",
          model: chosenModel,
          apiKeyOverride: geminiKeyInput.trim() || undefined,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        modelUsed?: string;
        error?: string;
      };
      if (!res.ok || !data.ok) {
        setAiTestStatus({
          type: "error",
          text: data.error ?? "Connection test failed.",
        });
      } else {
        setAiTestStatus({
          type: "success",
          text: `Connected to ${data.modelUsed ?? chosenModel} successfully!`,
        });
      }
    } catch {
      setAiTestStatus({
        type: "error",
        text: "Network error while testing Gemini connection.",
      });
    } finally {
      setAiTesting(false);
    }
  };

  const themeOptions: Array<{
    value: ThemePreference;
    label: string;
    icon: React.ReactNode;
  }> = [
    { value: "light", label: "Light", icon: <Sun className="h-4 w-4" /> },
    { value: "dark", label: "Dark", icon: <Moon className="h-4 w-4" /> },
    { value: "system", label: "System", icon: <Monitor className="h-4 w-4" /> },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings & Data Backup"
        description="Configure your daily study targets, exam timeline, appearance, and JSON localStorage backups."
      />

      {saveMessage && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
          {saveMessage}
        </div>
      )}

      {formError && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-300">
          {formError}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Study Targets & Exam Settings */}
        <Card className="p-5 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Study Targets & Exam Plan
            </h2>
            <button
              type="button"
              onClick={handleRestoreDefaultTargets}
              className="text-xs font-medium text-indigo-600 hover:underline dark:text-indigo-400"
            >
              Restore Defaults
            </button>
          </div>

          <form onSubmit={handleSaveSettings} className="space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Daily Study Target (minutes)
                </label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    min={15}
                    max={960}
                    required
                    value={form.dailyTarget}
                    onChange={(e) => updateField("dailyTarget", e.target.value)}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  />
                  <button
                    type="button"
                    onClick={handleSyncTotalFromBreakdown}
                    className="shrink-0 rounded-lg border border-slate-200 px-2.5 text-[11px] font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                    title="Set daily total equal to sum of the 4 sub-targets"
                  >
                    Sum 4
                  </button>
                </div>
                <p className="mt-1 text-[11px] text-slate-400">
                  Default: 240 mins (4 hours)
                </p>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Daily PYQ Target (questions)
                </label>
                <input
                  type="number"
                  min={1}
                  required
                  value={form.dailyPyqTarget}
                  onChange={(e) => updateField("dailyPyqTarget", e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                />
                <p className="mt-1 text-[11px] text-slate-400">
                  Default: 20 questions/day
                </p>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Concept Target (minutes)
                </label>
                <input
                  type="number"
                  min={0}
                  required
                  value={form.conceptTarget}
                  onChange={(e) => updateField("conceptTarget", e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Numerical Target (minutes)
                </label>
                <input
                  type="number"
                  min={0}
                  required
                  value={form.numericalTarget}
                  onChange={(e) => updateField("numericalTarget", e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                  PYQ Practice Target (minutes)
                </label>
                <input
                  type="number"
                  min={0}
                  required
                  value={form.pyqTimeTarget}
                  onChange={(e) => updateField("pyqTimeTarget", e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Revision Target (minutes)
                </label>
                <input
                  type="number"
                  min={0}
                  required
                  value={form.revisionTarget}
                  onChange={(e) => updateField("revisionTarget", e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Weekly Mixed Test Target (questions)
                </label>
                <input
                  type="number"
                  min={10}
                  required
                  value={form.weeklyMockTarget}
                  onChange={(e) => updateField("weeklyMockTarget", e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Preparation Start Date
                </label>
                <input
                  type="date"
                  required
                  value={form.prepStartDate}
                  onChange={(e) => updateField("prepStartDate", e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Exam Target Title
                </label>
                <input
                  type="text"
                  required
                  value={form.examTargetLabel}
                  onChange={(e) => updateField("examTargetLabel", e.target.value)}
                  placeholder="UGC NET CS (Paper 2) & JRF — June 2027"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                />
              </div>

              <div>
                <div className="mb-1 flex items-center justify-between">
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Official June 2027 Exam Date (Optional)
                  </label>
                  {form.examTargetDate && (
                    <button
                      type="button"
                      onClick={() => updateField("examTargetDate", "")}
                      className="text-[11px] font-medium text-indigo-600 hover:underline dark:text-indigo-400"
                    >
                      Clear Date
                    </button>
                  )}
                </div>
                <input
                  type="date"
                  value={form.examTargetDate}
                  onChange={(e) => updateField("examTargetDate", e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                />
                <p className="mt-1 text-[11px] text-slate-400">
                  Leave blank until the official June 2027 NTA date is announced; countdown &amp; final prep days adjust automatically once entered.
                </p>
              </div>
            </div>

            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              <Save className="h-4 w-4" />
              Save Settings
            </button>
          </form>
        </Card>

        {/* Theme + Backup / Reset */}
        <div className="space-y-6 lg:col-span-5">
          {/* Theme Preference */}
          <Card className="p-5">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Theme Preference
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Choose Light, Dark, or follow your OS preference automatically.
            </p>
            <div className="mt-4 grid grid-cols-3 gap-2">
              {themeOptions.map((opt) => {
                const active = state.settings.theme === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setTheme(opt.value)}
                    className={`flex flex-col items-center justify-center gap-1.5 rounded-xl border p-3 text-xs font-semibold transition-colors ${
                      active
                        ? "border-indigo-500 bg-indigo-50 text-indigo-700 dark:border-indigo-500 dark:bg-indigo-950/60 dark:text-indigo-300"
                        : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-300"
                    }`}
                  >
                    {opt.icon}
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </Card>

          {/* AI Coach Configuration (Google Gemini) */}
          <Card className="p-5">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  AI Coach Configuration (Google Gemini)
                </h2>
              </div>
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                  serverKeyConfigured
                    ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                    : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400"
                }`}
              >
                {serverKeyConfigured === null
                  ? "Checking server..."
                  : serverKeyConfigured
                    ? "Server key active"
                    : "No server key"}
              </span>
            </div>

            <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
              Uses <code className="font-mono">GEMINI_API_KEY</code> on Vercel/
              <code className="font-mono">.env.local</code> if configured, or an optional
              personal{" "}
              <a
                href="https://aistudio.google.com/apikey"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-indigo-600 underline dark:text-indigo-400"
              >
                Google AI Studio key
              </a>{" "}
              stored locally in your browser (excluded from JSON backups).
            </p>

            <div className="mt-4 space-y-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Optional Personal Gemini API Key (BYOK)
                </label>
                <div className="flex gap-1.5">
                  <input
                    type={showGeminiKey ? "text" : "password"}
                    value={geminiKeyInput}
                    onChange={(e) => setGeminiKeyInput(e.target.value)}
                    placeholder="AIza... (leave empty to use server GEMINI_API_KEY)"
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  />
                  <button
                    type="button"
                    onClick={() => setShowGeminiKey((v) => !v)}
                    className="rounded-lg border border-slate-200 px-2.5 text-slate-500 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800"
                    aria-label={showGeminiKey ? "Hide API key" : "Show API key"}
                  >
                    {showGeminiKey ? (
                      <EyeOff className="h-3.5 w-3.5" />
                    ) : (
                      <Eye className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Gemini Model
                </label>
                <select
                  value={
                    GEMINI_MODEL_OPTIONS.some(
                      (m) => m.id === state.settings.geminiModel
                    ) && !customModelInput
                      ? state.settings.geminiModel
                      : "custom"
                  }
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val === "custom") {
                      setCustomModelInput(state.settings.geminiModel);
                    } else {
                      setCustomModelInput("");
                      updateSettings({ geminiModel: val });
                    }
                  }}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                >
                  {GEMINI_MODEL_OPTIONS.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.label}
                    </option>
                  ))}
                  <option value="custom">Custom Model ID...</option>
                </select>
                {(customModelInput ||
                  !GEMINI_MODEL_OPTIONS.some(
                    (m) => m.id === state.settings.geminiModel
                  )) && (
                  <input
                    type="text"
                    value={customModelInput}
                    onChange={(e) => setCustomModelInput(e.target.value)}
                    placeholder="e.g., gemini-2.5-flash"
                    className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  />
                )}
              </div>

              {aiTestStatus && (
                <div
                  className={`flex items-start gap-2 rounded-lg border px-3 py-2 text-xs font-medium ${
                    aiTestStatus.type === "success"
                      ? "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
                      : "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-300"
                  }`}
                >
                  {aiTestStatus.type === "success" && (
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  )}
                  <span>{aiTestStatus.text}</span>
                </div>
              )}

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleSaveAiConfig}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
                >
                  <Save className="h-3.5 w-3.5" />
                  Save AI Config
                </button>
                <button
                  type="button"
                  disabled={aiTesting}
                  onClick={handleTestAiConnection}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  {aiTesting ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      Testing...
                    </>
                  ) : (
                    "Test Connection"
                  )}
                </button>
                {geminiKeyInput && (
                  <button
                    type="button"
                    onClick={handleClearGeminiKey}
                    className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
                  >
                    Clear Key
                  </button>
                )}
              </div>
            </div>
          </Card>

          {/* JSON Backup & Import */}
          <Card className="p-5">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              JSON Backup & Restore
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              All data is stored locally in your browser&apos;s{" "}
              <code className="rounded bg-slate-100 px-1 py-0.5 font-mono text-[11px] dark:bg-slate-800">
                localStorage
              </code>
              . Export a JSON backup anytime to move between devices or preserve
              snapshots.
            </p>

            {importError && (
              <div className="mt-3 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-300">
                {importError}
              </div>
            )}

            <div className="mt-4 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={handleExportJSON}
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
              >
                <Download className="h-4 w-4" />
                Export JSON Backup
              </button>

              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700">
                <Upload className="h-4 w-4" />
                <span>Import JSON Backup</span>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/json,.json"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
            </div>
          </Card>

          {/* Danger Zone: Reset */}
          <Card className="border-rose-200/80 p-5 dark:border-rose-900/60">
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div className="flex-1">
                <h2 className="text-sm font-semibold text-rose-700 dark:text-rose-400">
                  Reset All Progress
                </h2>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Permanently clears all roadmap checkboxes, study logs,
                  numerical counts, mock tests, revisions, and settings from{" "}
                  <code className="font-mono">localStorage</code>.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setResetConfirmText("");
                    setResetModalOpen(true);
                  }}
                  className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-rose-300 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-300"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset Tracker Data
                </button>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* Import Confirmation Modal */}
      <Modal
        open={Boolean(importPreview)}
        title="Confirm JSON Backup Import"
        onClose={() => setImportPreview(null)}
      >
        {importPreview && (
          <div className="space-y-4">
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Importing{" "}
              <strong className="text-slate-900 dark:text-slate-100">
                {importPreview.fileName}
              </strong>{" "}
              will replace your current browser progress with:
            </p>
            <ul className="space-y-1.5 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-700 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-300">
              <li>
                • Roadmap entries modified:{" "}
                <strong>
                  {Object.keys(importPreview.state.roadmapProgress).length}
                </strong>
              </li>
              <li>
                • Daily study logs:{" "}
                <strong>{importPreview.state.studyLogs.length}</strong>
              </li>
              <li>
                • Numerical topics tracked:{" "}
                <strong>
                  {Object.keys(importPreview.state.numericalProgress).length}
                </strong>
              </li>
              <li>
                • Mock tests:{" "}
                <strong>{importPreview.state.mockTests.length}</strong>
              </li>
              <li>
                • Scheduled revisions:{" "}
                <strong>{importPreview.state.revisions.length}</strong>
              </li>
            </ul>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setImportPreview(null)}
                className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmImport}
                className="rounded-lg bg-indigo-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
              >
                Confirm & Restore
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Reset Confirmation Modal */}
      <Modal
        open={resetModalOpen}
        title="Confirm Complete Data Reset"
        onClose={() => setResetModalOpen(false)}
      >
        <div className="space-y-4">
          <div className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800 dark:border-rose-800 dark:bg-rose-950/50 dark:text-rose-200">
            This action cannot be undone unless you have exported a JSON backup.
            All roadmap checkboxes, study logs, mock tests, numerical progress,
            and revisions will be erased.
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
              Type <code className="font-mono font-bold">RESET</code> to confirm:
            </label>
            <input
              type="text"
              value={resetConfirmText}
              onChange={(e) => setResetConfirmText(e.target.value)}
              placeholder="RESET"
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-rose-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setResetModalOpen(false)}
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={resetConfirmText.trim().toUpperCase() !== "RESET"}
              onClick={confirmReset}
              className="rounded-lg bg-rose-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Reset Everything
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
