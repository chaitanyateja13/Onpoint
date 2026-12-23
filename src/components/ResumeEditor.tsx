"use client";

import React, { useState } from "react";
import { Plus, Trash2, X } from "lucide-react";
import type { ParsedResume } from "@/types/resume";

interface ResumeEditorProps {
  resume: ParsedResume;
  onChange: (updated: ParsedResume) => void;
}

export function ResumeEditor({ resume, onChange }: ResumeEditorProps) {
  const [newSkill, setNewSkill] = useState("");

  const updateField = <K extends keyof ParsedResume>(
    key: K,
    value: ParsedResume[K]
  ) => {
    onChange({ ...resume, [key]: value });
  };

  const addSkill = () => {
    const trimmed = newSkill.trim();
    if (!trimmed) return;
    if (!resume.skills.some((s) => s.toLowerCase() === trimmed.toLowerCase())) {
      updateField("skills", [...resume.skills, trimmed]);
    }
    setNewSkill("");
  };

  const removeSkill = (index: number) => {
    updateField(
      "skills",
      resume.skills.filter((_, i) => i !== index)
    );
  };

  const updateBullet = (expId: string, bulletIdx: number, value: string) => {
    updateField(
      "experience",
      resume.experience.map((exp) =>
        exp.id === expId
          ? {
              ...exp,
              bullets: exp.bullets.map((b, i) => (i === bulletIdx ? value : b)),
            }
          : exp
      )
    );
  };

  const addBullet = (expId: string) => {
    updateField(
      "experience",
      resume.experience.map((exp) =>
        exp.id === expId
          ? { ...exp, bullets: [...exp.bullets, ""] }
          : exp
      )
    );
  };

  const removeBullet = (expId: string, bulletIdx: number) => {
    updateField(
      "experience",
      resume.experience.map((exp) =>
        exp.id === expId
          ? {
              ...exp,
              bullets: exp.bullets.filter((_, i) => i !== bulletIdx),
            }
          : exp
      )
    );
  };

  return (
    <div className="space-y-5">
      {/* Header Info */}
      <div className="rounded-lg border border-slate-200 bg-white p-4">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          Header & Contact
        </h3>
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-slate-700">
              Full Name
            </label>
            <input
              type="text"
              value={resume.name}
              onChange={(e) => updateField("name", e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-200 px-3 py-1.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">
              Target Headline
            </label>
            <input
              type="text"
              value={resume.headline}
              onChange={(e) => updateField("headline", e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-200 px-3 py-1.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">
              Email
            </label>
            <input
              type="text"
              value={resume.email}
              onChange={(e) => updateField("email", e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-200 px-3 py-1.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">
              Phone
            </label>
            <input
              type="text"
              value={resume.phone}
              onChange={(e) => updateField("phone", e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-200 px-3 py-1.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600"
            />
          </div>
        </div>
      </div>

      {/* Summary */}
      <div className="rounded-lg border border-slate-200 bg-white p-4">
        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
          Professional Summary
        </label>
        <textarea
          rows={4}
          value={resume.summary}
          onChange={(e) => updateField("summary", e.target.value)}
          className="mt-2 w-full rounded-md border border-slate-200 p-3 text-sm leading-relaxed text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600"
        />
      </div>

      {/* Skills */}
      <div className="rounded-lg border border-slate-200 bg-white p-4">
        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
          Technical Skills ({resume.skills.length})
        </label>
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {resume.skills.map((skill, idx) => (
            <span
              key={`${skill}-${idx}`}
              className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700"
            >
              {skill}
              <button
                type="button"
                onClick={() => removeSkill(idx)}
                className="text-slate-400 hover:text-rose-600"
                title="Remove skill"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
        </div>
        <div className="mt-3 flex gap-2">
          <input
            type="text"
            value={newSkill}
            onChange={(e) => setNewSkill(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addSkill();
              }
            }}
            placeholder="Add a skill (e.g. Kubernetes, GraphQL)..."
            className="flex-1 rounded-md border border-slate-200 px-3 py-1.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600"
          />
          <button
            type="button"
            onClick={addSkill}
            className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
          >
            <Plus className="h-3.5 w-3.5" />
            Add
          </button>
        </div>
      </div>

      {/* Experience */}
      <div className="rounded-lg border border-slate-200 bg-white p-4">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          Experience Bullets
        </h3>
        <div className="mt-3 space-y-4">
          {resume.experience.map((exp) => (
            <div
              key={exp.id}
              className="rounded-md border border-slate-200 bg-slate-50/50 p-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-semibold text-slate-900">
                  {exp.role}{" "}
                  {exp.company && (
                    <span className="font-normal text-slate-600">
                      — {exp.company}
                    </span>
                  )}
                </p>
                {exp.period && (
                  <span className="text-xs text-slate-500">{exp.period}</span>
                )}
              </div>
              <div className="mt-2.5 space-y-2">
                {exp.bullets.map((bullet, bIdx) => (
                  <div key={bIdx} className="flex items-start gap-2">
                    <textarea
                      rows={2}
                      value={bullet}
                      onChange={(e) =>
                        updateBullet(exp.id, bIdx, e.target.value)
                      }
                      className="flex-1 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs leading-relaxed text-slate-800 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600"
                    />
                    <button
                      type="button"
                      onClick={() => removeBullet(exp.id, bIdx)}
                      className="mt-1.5 rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                      title="Delete bullet"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={() => addBullet(exp.id)}
                className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700"
              >
                <Plus className="h-3.5 w-3.5" />
                Add bullet point
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
