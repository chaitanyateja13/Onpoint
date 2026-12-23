"use client";

import React from "react";
import type { ParsedResume } from "@/types/resume";

interface ResumePreviewProps {
  resume: ParsedResume;
}

export function ResumePreview({ resume }: ResumePreviewProps) {
  const contactItems = [
    resume.email,
    resume.phone,
    resume.location,
    ...resume.links,
  ].filter(Boolean);

  return (
    <div
      id="resume-print-sheet"
      className="mx-auto w-full max-w-[820px] rounded-lg border border-slate-200 bg-white p-8 sm:p-10 text-slate-900 shadow-sm print:max-w-none print:rounded-none print:border-0 print:p-0 print:shadow-none"
    >
      {/* Header */}
      <header className="border-b border-slate-300 pb-4">
        <h1 className="text-2xl font-bold tracking-tight text-slate-950">
          {resume.name || "Candidate Name"}
        </h1>
        {resume.headline && (
          <p className="mt-0.5 text-sm font-semibold text-slate-700">
            {resume.headline}
          </p>
        )}
        {contactItems.length > 0 && (
          <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
            {contactItems.join("  •  ")}
          </p>
        )}
      </header>

      {/* Summary */}
      {resume.summary && (
        <section className="mt-4">
          <h2 className="border-b border-slate-200 pb-1 text-xs font-bold uppercase tracking-wider text-slate-800">
            Professional Summary
          </h2>
          <p className="mt-2 text-[13px] leading-relaxed text-slate-700">
            {resume.summary}
          </p>
        </section>
      )}

      {/* Skills */}
      {resume.skills.length > 0 && (
        <section className="mt-4">
          <h2 className="border-b border-slate-200 pb-1 text-xs font-bold uppercase tracking-wider text-slate-800">
            Technical Skills
          </h2>
          <p className="mt-2 text-[13px] leading-relaxed text-slate-700">
            {resume.skills.join("  •  ")}
          </p>
        </section>
      )}

      {/* Experience */}
      {resume.experience.length > 0 && (
        <section className="mt-4">
          <h2 className="border-b border-slate-200 pb-1 text-xs font-bold uppercase tracking-wider text-slate-800">
            Professional Experience
          </h2>
          <div className="mt-2.5 space-y-3.5">
            {resume.experience.map((exp) => (
              <div key={exp.id}>
                <div className="flex flex-wrap items-baseline justify-between gap-x-2">
                  <div className="text-[13.5px] font-semibold text-slate-900">
                    {exp.role}
                    {exp.company && (
                      <span className="font-normal text-slate-700">
                        {" "}
                        | {exp.company}
                      </span>
                    )}
                  </div>
                  {(exp.period || exp.location) && (
                    <span className="text-xs text-slate-500">
                      {[exp.period, exp.location].filter(Boolean).join(" | ")}
                    </span>
                  )}
                </div>
                {exp.bullets.length > 0 && (
                  <ul className="mt-1.5 list-disc space-y-1 pl-4 text-[13px] leading-relaxed text-slate-700">
                    {exp.bullets.map((bullet, idx) => (
                      <li key={idx}>{bullet}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Projects */}
      {resume.projects.length > 0 && (
        <section className="mt-4">
          <h2 className="border-b border-slate-200 pb-1 text-xs font-bold uppercase tracking-wider text-slate-800">
            Key Projects
          </h2>
          <div className="mt-2.5 space-y-3">
            {resume.projects.map((proj) => (
              <div key={proj.id}>
                <div className="text-[13.5px] font-semibold text-slate-900">
                  {proj.name}
                  {proj.tech && (
                    <span className="font-normal text-slate-600">
                      {" "}
                      | {proj.tech}
                    </span>
                  )}
                </div>
                {proj.bullets.length > 0 && (
                  <ul className="mt-1 list-disc space-y-1 pl-4 text-[13px] leading-relaxed text-slate-700">
                    {proj.bullets.map((bullet, idx) => (
                      <li key={idx}>{bullet}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Education */}
      {resume.education.length > 0 && (
        <section className="mt-4">
          <h2 className="border-b border-slate-200 pb-1 text-xs font-bold uppercase tracking-wider text-slate-800">
            Education
          </h2>
          <div className="mt-2 space-y-1.5">
            {resume.education.map((edu) => (
              <div
                key={edu.id}
                className="flex flex-wrap items-baseline justify-between gap-x-2 text-[13px]"
              >
                <div>
                  <span className="font-semibold text-slate-900">
                    {edu.degree}
                  </span>
                  {edu.institution && (
                    <span className="text-slate-700"> | {edu.institution}</span>
                  )}
                </div>
                {edu.period && (
                  <span className="text-xs text-slate-500">{edu.period}</span>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Certifications */}
      {resume.certifications.length > 0 && (
        <section className="mt-4">
          <h2 className="border-b border-slate-200 pb-1 text-xs font-bold uppercase tracking-wider text-slate-800">
            Certifications
          </h2>
          <ul className="mt-1.5 list-disc space-y-1 pl-4 text-[13px] text-slate-700">
            {resume.certifications.map((cert, idx) => (
              <li key={idx}>{cert}</li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
