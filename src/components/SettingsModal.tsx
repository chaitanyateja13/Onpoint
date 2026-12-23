"use client";

import React from "react";
import { KeyRound, ShieldCheck, X } from "lucide-react";
import type { TailorEngineMode } from "@/types/resume";

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
  engine: TailorEngineMode;
  onEngineChange: (engine: TailorEngineMode) => void;
  apiKey: string;
  onApiKeyChange: (key: string) => void;
}

export function SettingsModal({
  open,
  onClose,
  engine,
  onEngineChange,
  apiKey,
  onApiKeyChange,
}: SettingsModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-[2px]">
      <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Tailoring Engine Settings
            </h2>
            <p className="text-xs text-slate-500">
              Choose between built-in deterministic NLP or BYOK LLM rewriting.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 p-5">
          <div className="space-y-2">
            <label className="block text-xs font-medium uppercase tracking-wider text-slate-500">
              Engine Mode
            </label>
            <div className="grid grid-cols-1 gap-2">
              <button
                type="button"
                onClick={() => onEngineChange("built-in")}
                className={`flex items-start gap-3 rounded-lg border p-3 text-left transition ${
                  engine === "built-in"
                    ? "border-blue-600 bg-blue-50/50 ring-1 ring-blue-600"
                    : "border-slate-200 hover:bg-slate-50"
                }`}
              >
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                <div>
                  <p className="text-sm font-medium text-slate-900">
                    Built-in ATS Tailor (Recommended)
                  </p>
                  <p className="text-xs text-slate-500">
                    Instant, zero-cost, runs locally without any API key. Never
                    hallucinates experience.
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => onEngineChange("gemini")}
                className={`flex items-start gap-3 rounded-lg border p-3 text-left transition ${
                  engine === "gemini"
                    ? "border-blue-600 bg-blue-50/50 ring-1 ring-blue-600"
                    : "border-slate-200 hover:bg-slate-50"
                }`}
              >
                <KeyRound className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
                <div>
                  <p className="text-sm font-medium text-slate-900">
                    Google Gemini (BYOK)
                  </p>
                  <p className="text-xs text-slate-500">
                    Uses your Gemini API key for semantic bullet rewriting +
                    ATS verification.
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => onEngineChange("openai")}
                className={`flex items-start gap-3 rounded-lg border p-3 text-left transition ${
                  engine === "openai"
                    ? "border-blue-600 bg-blue-50/50 ring-1 ring-blue-600"
                    : "border-slate-200 hover:bg-slate-50"
                }`}
              >
                <KeyRound className="mt-0.5 h-4 w-4 shrink-0 text-slate-700" />
                <div>
                  <p className="text-sm font-medium text-slate-900">
                    OpenAI GPT-4o-mini (BYOK)
                  </p>
                  <p className="text-xs text-slate-500">
                    Uses your OpenAI API key for semantic bullet rewriting +
                    ATS verification.
                  </p>
                </div>
              </button>
            </div>
          </div>

          {engine !== "built-in" && (
            <div>
              <label className="block text-xs font-medium text-slate-700">
                {engine === "gemini" ? "Gemini API Key" : "OpenAI API Key"}
              </label>
              <input
                type="password"
                value={apiKey}
                onChange={(e) => onApiKeyChange(e.target.value)}
                placeholder={
                  engine === "gemini" ? "AIza..." : "sk-..."
                }
                className="mt-1 w-full rounded-md border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600"
              />
              <p className="mt-1 text-[11px] text-slate-500">
                Stored only in your browser&apos;s localStorage. Falls back to
                server env or Built-in engine if left blank.
              </p>
            </div>
          )}
        </div>

        <div className="flex justify-end border-t border-slate-200 px-5 py-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-md bg-slate-900 px-4 py-1.5 text-xs font-medium text-white hover:bg-slate-800"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
