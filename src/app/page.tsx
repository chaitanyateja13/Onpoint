"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  Download,
  FileText,
  History,
  Layers,
  Loader2,
  Plus,
  Printer,
  RotateCcw,
  Settings2,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  Upload,
  XCircle,
} from "lucide-react";
import type {
  ATSBreakdown,
  ParsedResume,
  TailorChange,
  TailorEngineMode,
  TailorResult,
} from "@/types/resume";
import { parseResumeText, resumeToPlainText } from "@/lib/resume-parser";
import { evaluateATS } from "@/lib/ats-engine";
import { applyChangesToResume } from "@/lib/tailor-engine";
import { ScoreRing } from "@/components/ScoreRing";
import { ResumePreview } from "@/components/ResumePreview";
import { ResumeEditor } from "@/components/ResumeEditor";
import { SettingsModal } from "@/components/SettingsModal";
import { NightToDayShell } from "@/components/NightToDayShell";
import { MicroButton } from "@/components/MicroButton";
import {
  SampleBuilderModal,
  type GeneratedSamplePayload,
} from "@/components/SampleBuilderModal";

type Step = 1 | 2 | 3;

const HISTORY_STORAGE_KEY = "onpoint_tailor_history_v1";
const ENGINE_STORAGE_KEY = "onpoint_engine_settings_v1";

export default function HomePage() {
  const [step, setStep] = useState<Step>(1);

  // Step 1 Inputs
  const [resumeText, setResumeText] = useState("");
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [targetRole, setTargetRole] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [jobDescription, setJobDescription] = useState("");

  // Processing & Errors
  const [isParsingFile, setIsParsingFile] = useState(false);
  const [isTailoring, setIsTailoring] = useState(false);
  const [isExportingDocx, setIsExportingDocx] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [copiedText, setCopiedText] = useState(false);
  const [sampleLoaded, setSampleLoaded] = useState(false);
  const [docxDownloaded, setDocxDownloaded] = useState(false);
  const [sampleBuilderOpen, setSampleBuilderOpen] = useState(false);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? null : prev));
    }, 3000);
  };

  // Results & Live State
  const [result, setResult] = useState<TailorResult | null>(null);
  const [changes, setChanges] = useState<TailorChange[]>([]);
  const [editedResume, setEditedResume] = useState<ParsedResume | null>(null);

  // Engine Settings
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [engine, setEngine] = useState<TailorEngineMode>("built-in");
  const [apiKey, setApiKey] = useState("");

  // Saved History
  const [history, setHistory] = useState<TailorResult[]>([]);
  const [historyOpen, setHistoryOpen] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load saved history & engine settings on mount
  useEffect(() => {
    queueMicrotask(() => {
      try {
        const savedHistory = localStorage.getItem(HISTORY_STORAGE_KEY);
        if (savedHistory) {
          setHistory(JSON.parse(savedHistory) as TailorResult[]);
        }
        const savedEngine = localStorage.getItem(ENGINE_STORAGE_KEY);
        if (savedEngine) {
          const parsed = JSON.parse(savedEngine) as {
            engine?: TailorEngineMode;
            apiKey?: string;
          };
          if (parsed.engine) setEngine(parsed.engine);
          if (parsed.apiKey) setApiKey(parsed.apiKey);
        }
      } catch {
        // Ignore storage errors
      }
    });
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(
        ENGINE_STORAGE_KEY,
        JSON.stringify({ engine, apiKey })
      );
    } catch {
      // Ignore storage errors
    }
  }, [engine, apiKey]);

  const persistHistory = (items: TailorResult[]) => {
    setHistory(items);
    try {
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(items.slice(0, 15)));
    } catch {
      // Ignore storage errors
    }
  };

  // Live ATS recalculation whenever editedResume or jobDescription changes
  const liveATS: ATSBreakdown | null = useMemo(() => {
    if (!editedResume || !result) return null;
    return evaluateATS(editedResume, result.jobDescription, result.targetRole);
  }, [editedResume, result]);

  const handleFileUpload = async (file: File) => {
    setErrorMsg(null);
    setIsParsingFile(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/parse-resume", {
        method: "POST",
        body: formData,
      });
      const data = (await res.json()) as {
        text?: string;
        fileName?: string;
        error?: string;
      };
      if (!res.ok || !data.text) {
        throw new Error(data.error || "Failed to parse resume file.");
      }
      setResumeText(data.text);
      setUploadedFileName(data.fileName || file.name);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Could not read uploaded file."
      );
    } finally {
      setIsParsingFile(false);
    }
  };

  const handleAnalyzeAndTailor = async () => {
    setErrorMsg(null);
    if (!resumeText.trim()) {
      setErrorMsg("Please upload your resume or paste your resume text first.");
      return;
    }
    if (jobDescription.trim().length < 30) {
      setErrorMsg("Please paste the target job description (at least 30 characters).");
      return;
    }

    setIsTailoring(true);
    try {
      const parsed = parseResumeText(resumeText);
      const res = await fetch("/api/tailor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          parsedResume: parsed,
          jobDescription,
          targetRole: targetRole.trim() || undefined,
          companyName: companyName.trim() || undefined,
          engine,
          apiKey: apiKey.trim() || undefined,
        }),
      });
      const data = (await res.json()) as TailorResult & { error?: string };
      if (!res.ok) {
        throw new Error(data.error || "Failed to tailor resume.");
      }

      setResult(data);
      setChanges(data.changes);
      setEditedResume(data.tailoredResume);
      persistHistory([data, ...history.filter((h) => h.id !== data.id)]);
      setStep(2);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Unexpected error during tailoring."
      );
    } finally {
      setIsTailoring(false);
    }
  };

  const toggleChange = (changeId: string) => {
    if (!result) return;
    const nextChanges = changes.map((c) =>
      c.id === changeId ? { ...c, accepted: !c.accepted } : c
    );
    setChanges(nextChanges);
    setEditedResume(applyChangesToResume(result.originalResume, nextChanges));
  };

  const addMissingSkillToResume = (skill: string) => {
    if (!editedResume) return;
    if (
      editedResume.skills.some(
        (s) => s.toLowerCase() === skill.toLowerCase()
      )
    ) {
      return;
    }
    setEditedResume({
      ...editedResume,
      skills: [...editedResume.skills, skill],
    });
    showToast(`Added "${skill}" to Skills`);
  };

  const triggerBlobDownload = (blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  };

  const handleDownloadDocx = async () => {
    if (!editedResume) return;
    setErrorMsg(null);
    setIsExportingDocx(true);
    try {
      const res = await fetch("/api/export-docx", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editedResume),
      });
      if (!res.ok) {
        const errData = (await res.json().catch(() => ({}))) as {
          error?: string;
        };
        throw new Error(errData.error || "Failed to export DOCX.");
      }
      const blob = await res.blob();
      const safeName = (editedResume.name || "Resume").replace(
        /[^a-zA-Z0-9]+/g,
        "_"
      );
      const roleSlug = (result?.targetRole || "Tailored")
        .replace(/[^a-zA-Z0-9]+/g, "_")
        .slice(0, 32);
      const fileName = `${safeName}_${roleSlug}.docx`;
      triggerBlobDownload(blob, fileName);
      showToast(`Downloaded ${fileName}`);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "DOCX download failed."
      );
    } finally {
      setIsExportingDocx(false);
    }
  };

  const handleDownloadTxt = () => {
    if (!editedResume) return;
    const text = resumeToPlainText(editedResume);
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const safeName = (editedResume.name || "Resume").replace(
      /[^a-zA-Z0-9]+/g,
      "_"
    );
    const fileName = `${safeName}_Tailored.txt`;
    triggerBlobDownload(blob, fileName);
    showToast(`Downloaded ${fileName}`);
  };

  const handleCopyPlainText = async () => {
    if (!editedResume) return;
    await navigator.clipboard.writeText(resumeToPlainText(editedResume));
    setCopiedText(true);
    setTimeout(() => setCopiedText(false), 2000);
  };

  const handleLoadFromHistory = (item: TailorResult) => {
    setResult(item);
    setChanges(item.changes);
    setEditedResume(item.tailoredResume);
    setResumeText(item.originalResume.rawText || resumeToPlainText(item.originalResume));
    setTargetRole(item.targetRole);
    setCompanyName(item.companyName);
    setJobDescription(item.jobDescription);
    setHistoryOpen(false);
    setStep(2);
  };

  const scrollToWorkspace = () => {
    const el = document.getElementById("ats-workspace");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleGeneratedSample = (payload: GeneratedSamplePayload) => {
    setResumeText(payload.resumeText);
    setUploadedFileName(payload.fileName);
    setTargetRole(payload.targetRole);
    setCompanyName(payload.companyName);
    setJobDescription(payload.jobDescription);
    setErrorMsg(null);
    setSampleLoaded(true);
    setStep(1);
    scrollToWorkspace();
    showToast(`Generated custom sample resume for ${payload.targetRole}.`);
    setTimeout(() => setSampleLoaded(false), 2000);
  };

  const handleStepNavigate = (targetStep: Step) => {
    if (targetStep === 1) {
      setStep(1);
      scrollToWorkspace();
      return;
    }
    if (result) {
      setStep(targetStep);
      scrollToWorkspace();
      return;
    }
    if (resumeText.trim() && jobDescription.trim()) {
      void handleAnalyzeAndTailor();
      return;
    }
    showToast("Generate a sample or paste your resume & JD first to open Audit & Editor.");
    setStep(1);
    setSampleBuilderOpen(true);
  };

  const handleTailorAnotherRole = () => {
    setTargetRole("");
    setCompanyName("");
    setJobDescription("");
    setResult(null);
    setStep(1);
  };

  const beforeScore = result?.beforeATS.overallScore ?? 0;
  const currentScore = liveATS?.overallScore ?? result?.afterATS.overallScore ?? 0;
  const scoreDelta = currentScore - beforeScore;

  return (
    <NightToDayShell
      onStartWorkspace={scrollToWorkspace}
      onOpenSampleBuilder={() => setSampleBuilderOpen(true)}
    >
      <div className="flex flex-col text-[#432f2e]">
        {/* Top Navigation (#432f2e Espresso + #c4dae8 Sky Blue + #feefb8 Cream) */}
        <header className="no-print sticky top-0 z-30 border-b border-[#feefb8]/20 bg-[#432f2e]/95 text-[#feefb8] backdrop-blur-md">
          <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-8">
            <div className="flex items-center gap-4">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#feefb8] text-[#432f2e] font-bold text-sm tracking-tight shadow-md">
                OP
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold tracking-tight text-[#feefb8]">
                  ONpoint
                </span>
                <span className="hidden sm:inline-block rounded bg-[#c4dae8] px-2 py-0.5 text-[11px] font-semibold text-[#432f2e]">
                  ATS Workspace
                </span>
              </div>
            </div>

            {/* Stepper - all buttons respond immediately */}
            <nav className="hidden md:flex items-center gap-2 rounded-xl border border-[#feefb8]/20 bg-[#feefb8]/10 p-1.5">
              <button
                type="button"
                onClick={() => handleStepNavigate(1)}
                className={`btn-micro cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold ${
                  step === 1
                    ? "bg-[#feefb8] text-[#432f2e] shadow-sm"
                    : "text-[#feefb8]/85 hover:bg-[#feefb8]/15 hover:text-[#feefb8]"
                }`}
              >
                1. Upload &amp; JD
              </button>
              <button
                type="button"
                onClick={() => handleStepNavigate(2)}
                className={`btn-micro cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold ${
                  step === 2
                    ? "bg-[#feefb8] text-[#432f2e] shadow-sm"
                    : result
                    ? "text-[#feefb8]/85 hover:bg-[#feefb8]/15 hover:text-[#feefb8]"
                    : "text-[#c4dae8]/85 hover:bg-[#feefb8]/15 hover:text-[#feefb8]"
                }`}
              >
                2. ATS Audit &amp; Diff
              </button>
              <button
                type="button"
                onClick={() => handleStepNavigate(3)}
                className={`btn-micro cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold ${
                  step === 3
                    ? "bg-[#feefb8] text-[#432f2e] shadow-sm"
                    : result
                    ? "text-[#feefb8]/85 hover:bg-[#feefb8]/15 hover:text-[#feefb8]"
                    : "text-[#c4dae8]/85 hover:bg-[#feefb8]/15 hover:text-[#feefb8]"
                }`}
              >
                3. Editor &amp; Export
              </button>
            </nav>

            {/* Right Controls */}
            <div className="flex items-center gap-2">
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setHistoryOpen((v) => !v)}
                  className="btn-micro cursor-pointer rounded-lg border border-[#feefb8]/25 bg-[#c4dae8]/20 px-3 py-1.5 text-xs font-semibold text-[#feefb8] hover:bg-[#c4dae8]/30"
                >
                  <History className="h-3.5 w-3.5 text-[#feefb8]" />
                  <span className="hidden sm:inline">Saved Roles</span>
                  {history.length > 0 && (
                    <span className="rounded-full bg-[#feefb8] px-1.5 text-[10px] font-bold text-[#432f2e]">
                      {history.length}
                    </span>
                  )}
                </button>

              {historyOpen && (
                <div className="absolute right-0 mt-2 w-80 rounded-xl border border-slate-200 bg-white p-2 shadow-lg z-40">
                  <div className="flex items-center justify-between px-2 py-1.5 border-b border-slate-100">
                    <span className="text-xs font-semibold text-slate-700">
                      Recent Tailored Resumes
                    </span>
                    {history.length > 0 && (
                      <button
                        type="button"
                        onClick={() => persistHistory([])}
                        className="text-[11px] text-slate-400 hover:text-rose-600"
                      >
                        Clear all
                      </button>
                    )}
                  </div>
                  {history.length === 0 ? (
                    <p className="p-4 text-center text-xs text-slate-500">
                      No tailored resumes saved yet.
                    </p>
                  ) : (
                    <div className="mt-1 max-h-72 overflow-y-auto space-y-1">
                      {history.map((item) => (
                        <div
                          key={item.id}
                          className="flex items-center justify-between rounded-lg p-2 hover:bg-slate-50"
                        >
                          <button
                            type="button"
                            onClick={() => handleLoadFromHistory(item)}
                            className="flex-1 text-left"
                          >
                            <p className="text-xs font-semibold text-slate-900 truncate">
                              {item.targetRole}
                            </p>
                            <p className="text-[11px] text-slate-500">
                              {item.companyName} • ATS{" "}
                              {item.afterATS.overallScore}/100
                            </p>
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              persistHistory(
                                history.filter((h) => h.id !== item.id)
                              )
                            }
                            className="p-1 text-slate-400 hover:text-rose-600"
                            title="Delete"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              className="btn-micro cursor-pointer rounded-lg border border-[#feefb8]/25 bg-[#c4dae8]/20 px-3 py-1.5 text-xs font-semibold text-[#feefb8] hover:bg-[#c4dae8]/30"
            >
              <Settings2 className="h-3.5 w-3.5 text-[#feefb8]" />
              <span className="hidden sm:inline capitalize">{engine}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content (8-point grid: px-4 sm:px-8 py-8) */}
      <main className="flex-1 mx-auto w-full max-w-7xl px-4 py-8 sm:px-8">
        {toastMsg && (
          <div className="no-print mb-4 flex items-center justify-between rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-800">
            <span className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              {toastMsg}
            </span>
            <button
              type="button"
              onClick={() => setToastMsg(null)}
              className="text-emerald-700 underline"
            >
              Dismiss
            </button>
          </div>
        )}
        {errorMsg && (
          <div className="no-print mb-5 flex items-center justify-between rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
            <span>{errorMsg}</span>
            <button
              type="button"
              onClick={() => setErrorMsg(null)}
              className="text-xs font-medium text-rose-700 underline"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* STEP 1: UPLOAD & JD */}
        {step === 1 && (
          <div className="space-y-6">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h1 className="text-xl font-semibold tracking-tight text-slate-950">
                  Tailor your resume to any job description
                </h1>
                <p className="mt-1 text-sm text-slate-600">
                  Upload your base resume once, paste the target role&apos;s JD,
                  and get an ATS-scored, keyword-aligned resume in seconds.
                </p>
              </div>
              <MicroButton
                variant="secondary"
                success={sampleLoaded}
                successLabel="Sample Generated"
                onClick={() => setSampleBuilderOpen(true)}
                className="self-start px-4 py-2 text-xs"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#432f2e]" />
                <span>Build Sample Resume &amp; JD</span>
              </MicroButton>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              {/* Left: Base Resume */}
              <section className="flex flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4 text-slate-500" />
                    <h2 className="text-sm font-semibold text-slate-900">
                      1. Your Base Resume
                    </h2>
                  </div>
                  {uploadedFileName && (
                    <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
                      <Check className="h-3 w-3" />
                      {uploadedFileName}
                    </span>
                  )}
                </div>

                {/* Dropzone */}
                <div
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    const f = e.dataTransfer.files?.[0];
                    if (f) handleFileUpload(f);
                  }}
                  onClick={() => fileInputRef.current?.click()}
                  className="mt-3 flex cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50/70 px-4 py-5 text-center transition hover:border-blue-500 hover:bg-blue-50/30"
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.docx,.txt,.md"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleFileUpload(f);
                    }}
                  />
                  {isParsingFile ? (
                    <div className="flex items-center gap-2 text-xs font-medium text-slate-600">
                      <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
                      Extracting resume text...
                    </div>
                  ) : (
                    <>
                      <Upload className="h-5 w-5 text-slate-400" />
                      <p className="mt-1.5 text-xs font-medium text-slate-700">
                        Click to upload or drag & drop{" "}
                        <span className="text-blue-600">PDF, DOCX, or TXT</span>
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-500">
                        Or paste your resume text directly below
                      </p>
                    </>
                  )}
                </div>

                <textarea
                  rows={14}
                  value={resumeText}
                  onChange={(e) => setResumeText(e.target.value)}
                  placeholder="Paste your resume content here (Name, Summary, Skills, Experience, Education)..."
                  className="mt-3 w-full flex-1 rounded-lg border border-slate-200 bg-white p-3 font-mono text-xs leading-relaxed text-slate-800 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600"
                />
              </section>

              {/* Right: Target Job Description */}
              <section className="flex flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
                <div className="flex items-center gap-2">
                  <Layers className="h-4 w-4 text-slate-500" />
                  <h2 className="text-sm font-semibold text-slate-900">
                    2. Target Role & Job Description
                  </h2>
                </div>

                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium text-slate-700">
                      Target Job Title
                    </label>
                    <input
                      type="text"
                      value={targetRole}
                      onChange={(e) => setTargetRole(e.target.value)}
                      placeholder="e.g. Senior Full Stack Engineer"
                      className="mt-1 w-full rounded-md border border-slate-200 px-3 py-1.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700">
                      Company Name (Optional)
                    </label>
                    <input
                      type="text"
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      placeholder="e.g. Stripe, Atlassian"
                      className="mt-1 w-full rounded-md border border-slate-200 px-3 py-1.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600"
                    />
                  </div>
                </div>

                <label className="mt-3 block text-xs font-medium text-slate-700">
                  Job Description
                </label>
                <textarea
                  rows={15}
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  placeholder="Paste the full job description (responsibilities, required skills, preferred qualifications)..."
                  className="mt-1 w-full flex-1 rounded-lg border border-slate-200 bg-white p-3 text-xs leading-relaxed text-slate-800 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600"
                />
              </section>
            </div>

            <div className="flex items-center justify-end gap-4">
              <MicroButton
                variant="cta"
                disabled={isTailoring}
                onClick={handleAnalyzeAndTailor}
                className="rounded-xl px-6 py-3 text-sm"
              >
                {isTailoring ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Analyzing JD &amp; Tailoring Resume...
                  </>
                ) : (
                  <>
                    Analyze &amp; Tailor Resume
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </MicroButton>
            </div>
          </div>
        )}

        {/* STEP 2: ATS AUDIT & DIFF */}
        {step === 2 && result && liveATS && (
          <div className="space-y-6">
            {/* Top Score Banner */}
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
              <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex flex-wrap items-center gap-8">
                  <ScoreRing
                    score={beforeScore}
                    label="Original ATS"
                    size={76}
                  />
                  <ArrowRight className="hidden sm:block h-5 w-5 text-slate-300" />
                  <ScoreRing
                    score={currentScore}
                    label="Tailored ATS"
                    size={84}
                    delta={scoreDelta}
                  />
                </div>

                {/* Sub-metrics */}
                <div className="grid flex-1 max-w-xl grid-cols-2 gap-4 sm:grid-cols-4">
                  {[
                    {
                      label: "Keywords",
                      value: liveATS.keywordMatchScore,
                    },
                    {
                      label: "Role Fit",
                      value: liveATS.roleAlignmentScore,
                    },
                    {
                      label: "Impact Verbs",
                      value: liveATS.impactVerbsScore,
                    },
                    {
                      label: "Structure",
                      value: liveATS.sectionStructureScore,
                    },
                  ].map((m) => (
                    <div key={m.label} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-slate-600">
                          {m.label}
                        </span>
                        <span className="font-semibold text-slate-900">
                          {m.value}%
                        </span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            m.value >= 75
                              ? "bg-emerald-600"
                              : m.value >= 55
                              ? "bg-amber-500"
                              : "bg-rose-500"
                          }`}
                          style={{ width: `${m.value}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <MicroButton
                    variant="secondary"
                    disabled={isExportingDocx}
                    success={docxDownloaded}
                    successLabel="DOCX Saved"
                    onClick={() => {
                      handleDownloadDocx();
                      setDocxDownloaded(true);
                      setTimeout(() => setDocxDownloaded(false), 2000);
                    }}
                    className="px-4 py-2 text-xs"
                  >
                    {isExportingDocx ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Download className="h-3.5 w-3.5" />
                    )}
                    Download .DOCX
                  </MicroButton>
                  <MicroButton
                    variant="cta"
                    onClick={() => setStep(3)}
                    className="px-4 py-2 text-xs"
                  >
                    Open Editor &amp; Export
                    <ArrowRight className="h-3.5 w-3.5" />
                  </MicroButton>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              {/* Left: Change Diff Review */}
              <div className="lg:col-span-7 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-sm font-semibold text-slate-900">
                      Recommended Resume Edits ({changes.length})
                    </h2>
                    <p className="text-xs text-slate-500">
                      Review every keyword and phrasing update. Toggle any edit
                      to revert or accept.
                    </p>
                  </div>
                </div>

                {changes.length === 0 ? (
                  <div className="rounded-xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-600">
                    Your resume is already tightly aligned with this job
                    description. Proceed to the Editor to fine-tune or export.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {changes.map((chg) => (
                      <div
                        key={chg.id}
                        className={`rounded-xl border bg-white p-4 transition ${
                          chg.accepted
                            ? "border-slate-200"
                            : "border-slate-200 opacity-65"
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                              {chg.sectionLabel}
                            </span>
                            {chg.addedKeywords.map((kw) => (
                              <span
                                key={kw}
                                className="rounded bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700 ring-1 ring-inset ring-emerald-600/20"
                              >
                                +{kw}
                              </span>
                            ))}
                          </div>
                          <button
                            type="button"
                            onClick={() => toggleChange(chg.id)}
                            className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium transition ${
                              chg.accepted
                                ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                            }`}
                          >
                            {chg.accepted ? (
                              <>
                                <Check className="h-3.5 w-3.5" />
                                Applied
                              </>
                            ) : (
                              <>
                                <RotateCcw className="h-3.5 w-3.5" />
                                Reverted
                              </>
                            )}
                          </button>
                        </div>

                        <div className="mt-3 space-y-2 text-xs leading-relaxed">
                          <div className="rounded-md bg-slate-50 p-2.5 text-slate-500 line-through decoration-slate-300">
                            {chg.before}
                          </div>
                          <div className="rounded-md border border-emerald-200 bg-emerald-50/40 p-2.5 text-slate-900">
                            {chg.after}
                          </div>
                        </div>

                        <p className="mt-2 text-[11px] text-slate-500">
                          {chg.reason}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Right: Keyword Matrix & ATS Checks */}
              <div className="lg:col-span-5 space-y-4">
                {/* Matched Keywords */}
                <div className="rounded-xl border border-slate-200 bg-white p-4">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Matched JD Keywords ({liveATS.matchedKeywords.length})
                  </h3>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {liveATS.matchedKeywords.map((kw) => (
                      <span
                        key={kw.keyword}
                        className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-1 text-xs font-medium text-emerald-700 ring-1 ring-inset ring-emerald-600/20"
                      >
                        <CheckCircle2 className="h-3 w-3" />
                        {kw.keyword}
                        <span className="text-[10px] text-emerald-600/80">
                          ×{kw.countInResume}
                        </span>
                      </span>
                    ))}
                  </div>
                </div>

                {/* Missing Keywords */}
                <div className="rounded-xl border border-slate-200 bg-white p-4">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Missing / Unmatched Keywords (
                    {liveATS.missingKeywords.length})
                  </h3>
                  {liveATS.missingKeywords.length === 0 ? (
                    <p className="mt-2 text-xs text-emerald-700">
                      All extracted JD keywords are covered!
                    </p>
                  ) : (
                    <div className="mt-3 space-y-2">
                      {liveATS.missingKeywords.slice(0, 12).map((kw) => (
                        <div
                          key={kw.keyword}
                          className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50/70 px-3 py-2"
                        >
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-semibold text-slate-800">
                                {kw.keyword}
                              </span>
                              <span
                                className={`rounded px-1.5 py-0.5 text-[10px] font-medium uppercase ${
                                  kw.priority === "high"
                                    ? "bg-amber-100 text-amber-800"
                                    : "bg-slate-200 text-slate-600"
                                }`}
                              >
                                {kw.priority}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-500">
                              Suggested: {kw.suggestedPlacement}
                            </p>
                          </div>
                          {kw.category !== "action" && (
                            <button
                              type="button"
                              onClick={() => addMissingSkillToResume(kw.keyword)}
                              className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-100"
                            >
                              <Plus className="h-3 w-3" />
                              Add Skill
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* ATS Checklist */}
                <div className="rounded-xl border border-slate-200 bg-white p-4">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    ATS Parse & Quality Checks
                  </h3>
                  <div className="mt-3 space-y-2.5">
                    {liveATS.checks.map((chk) => (
                      <div key={chk.id} className="flex items-start gap-2.5">
                        {chk.passed ? (
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                        ) : (
                          <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
                        )}
                        <div>
                          <p className="text-xs font-medium text-slate-900">
                            {chk.label}
                          </p>
                          <p className="text-[11px] text-slate-500">
                            {chk.detail}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: LIVE EDITOR & EXPORT */}
        {step === 3 && editedResume && liveATS && (
          <div className="space-y-5">
            {/* Export Toolbar */}
            <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800 ring-1 ring-inset ring-emerald-600/20">
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                  Live ATS Score: {liveATS.overallScore}/100
                </div>
                <span className="hidden sm:inline text-xs text-slate-500">
                  Target: {result?.targetRole}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <MicroButton
                  variant="secondary"
                  onClick={handleTailorAnotherRole}
                  className="px-3 py-2 text-xs"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Tailor Another Role
                </MicroButton>
                <MicroButton
                  variant="secondary"
                  success={copiedText}
                  successLabel="Copied"
                  onClick={handleCopyPlainText}
                  className="px-3 py-2 text-xs"
                >
                  <Copy className="h-3.5 w-3.5" />
                  Copy Text
                </MicroButton>
                <MicroButton
                  variant="secondary"
                  onClick={handleDownloadTxt}
                  className="px-3 py-2 text-xs"
                >
                  <Download className="h-3.5 w-3.5" />
                  .TXT
                </MicroButton>
                <MicroButton
                  variant="secondary"
                  onClick={() => window.print()}
                  className="px-3 py-2 text-xs"
                >
                  <Printer className="h-3.5 w-3.5" />
                  Print / Save PDF
                </MicroButton>
                <MicroButton
                  variant="cta"
                  disabled={isExportingDocx}
                  success={docxDownloaded}
                  successLabel="DOCX Saved"
                  onClick={() => {
                    handleDownloadDocx();
                    setDocxDownloaded(true);
                    setTimeout(() => setDocxDownloaded(false), 2000);
                  }}
                  className="px-4 py-2 text-xs"
                >
                  {isExportingDocx ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Download className="h-3.5 w-3.5" />
                  )}
                  Download .DOCX
                </MicroButton>
              </div>
            </div>

            {/* Split Editor & Preview */}
            <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
              <div className="no-print xl:col-span-5">
                <ResumeEditor
                  resume={editedResume}
                  onChange={setEditedResume}
                />
              </div>
              <div className="xl:col-span-7">
                <ResumePreview resume={editedResume} />
              </div>
            </div>
          </div>
        )}
      </main>

      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        engine={engine}
        onEngineChange={setEngine}
        apiKey={apiKey}
        onApiKeyChange={setApiKey}
      />

      <SampleBuilderModal
        open={sampleBuilderOpen}
        onClose={() => setSampleBuilderOpen(false)}
        onGenerate={handleGeneratedSample}
      />
      </div>
    </NightToDayShell>
  );
}
