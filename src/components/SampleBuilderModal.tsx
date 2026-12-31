"use client";

import React, { useState } from "react";
import { Sparkles, X, Check } from "lucide-react";
import { MicroButton } from "@/components/MicroButton";

export interface GeneratedSamplePayload {
  resumeText: string;
  targetRole: string;
  companyName: string;
  jobDescription: string;
  fileName: string;
}

interface SampleBuilderModalProps {
  open: boolean;
  onClose: () => void;
  onGenerate: (payload: GeneratedSamplePayload) => void;
}

type TrackId = "cse" | "ai" | "fullstack" | "cloud";

interface TrackPreset {
  id: TrackId;
  label: string;
  role: string;
  company: string;
  defaultSkills: string[];
  summaryFocus: string;
  bullets: string[];
  jdResponsibilities: string[];
  jdRequired: string[];
  jdPreferred: string[];
}

const TRACK_PRESETS: Record<TrackId, TrackPreset> = {
  cse: {
    id: "cse",
    label: "CSE (Core CS)",
    role: "Software Development Engineer",
    company: "CloudScale Tech",
    defaultSkills: ["C++", "Python", "Data Structures", "Algorithms", "System Design", "SQL", "Git"],
    summaryFocus: "Computer Science engineer with strong foundations in algorithms, distributed systems, and scalable backend services.",
    bullets: [
      "Engineered low-latency backend services in C++ and Python, cutting API p95 response time from 240ms to 95ms.",
      "Designed concurrent job scheduling pipelines with fault-tolerant retries, processing 1.2M+ daily tasks.",
      "Optimized SQL query plans and indexing strategies, reducing database CPU utilization by 38%.",
    ],
    jdResponsibilities: [
      "Design and implement scalable, fault-tolerant backend services and APIs.",
      "Collaborate across engineering teams on architecture, code reviews, and performance tuning.",
      "Apply strong Data Structures, Algorithms, and System Design principles to production systems.",
    ],
    jdRequired: ["Data Structures", "Algorithms", "System Design", "Python", "C++", "SQL"],
    jdPreferred: ["Docker", "Kubernetes", "Distributed Systems", "CI/CD"],
  },
  ai: {
    id: "ai",
    label: "AI / ML Engineer",
    role: "Machine Learning & AI Engineer",
    company: "NeuralForge AI",
    defaultSkills: ["Python", "PyTorch", "LLMs", "RAG", "LangChain", "FastAPI", "Vector DBs"],
    summaryFocus: "AI/ML engineer specializing in LLM orchestration, retrieval-augmented generation (RAG), and production model serving.",
    bullets: [
      "Built an enterprise RAG pipeline with PyTorch embeddings and vector search, improving answer relevance by 31%.",
      "Fine-tuned and quantized transformer models for FastAPI inference, reducing GPU latency by 42%.",
      "Implemented automated LLM evaluation harnesses tracking hallucination rate, latency, and token cost.",
    ],
    jdResponsibilities: [
      "Build, fine-tune, and deploy production LLM and RAG pipelines.",
      "Optimize model inference latency and throughput using Python and PyTorch.",
      "Design evaluation benchmarks and guardrails for generative AI features.",
    ],
    jdRequired: ["Python", "PyTorch", "LLMs", "RAG", "FastAPI", "Vector DBs"],
    jdPreferred: ["LangChain", "Docker", "Kubernetes", "MLOps"],
  },
  fullstack: {
    id: "fullstack",
    label: "Full Stack Dev",
    role: "Full Stack Software Engineer",
    company: "NexusCloud Systems",
    defaultSkills: ["TypeScript", "React", "Next.js", "Node.js", "PostgreSQL", "Tailwind CSS", "Docker"],
    summaryFocus: "Full Stack Engineer building high-throughput web applications with React, Next.js, TypeScript, and Node.js.",
    bullets: [
      "Architected full-stack SaaS workflows in Next.js, TypeScript, and Node.js serving 45,000+ active users.",
      "Built reusable React component systems and REST/GraphQL APIs backed by PostgreSQL and Redis.",
      "Automated CI/CD pipelines and Docker deployments, cutting release cycle time by 50%.",
    ],
    jdResponsibilities: [
      "Build responsive frontend interfaces using React, Next.js, and TypeScript.",
      "Develop scalable Node.js APIs and relational schemas in PostgreSQL.",
      "Own end-to-end feature delivery, testing, and CI/CD observability.",
    ],
    jdRequired: ["TypeScript", "React", "Next.js", "Node.js", "PostgreSQL", "REST APIs"],
    jdPreferred: ["Docker", "AWS", "Tailwind CSS", "CI/CD"],
  },
  cloud: {
    id: "cloud",
    label: "Cloud & DevOps",
    role: "Cloud & Platform Engineer",
    company: "Stratos Infra",
    defaultSkills: ["AWS", "Docker", "Kubernetes", "Terraform", "Linux", "CI/CD", "Python"],
    summaryFocus: "Cloud & Platform Engineer focused on Kubernetes orchestration, Infrastructure as Code, and resilient CI/CD.",
    bullets: [
      "Provisioned multi-region AWS infrastructure with Terraform and Kubernetes, achieving 99.98% uptime.",
      "Containerized 18 microservices with Docker and GitHub Actions CI/CD, reducing deploy failures by 65%.",
      "Built Prometheus and Grafana observability dashboards to cut incident MTTR by 40%.",
    ],
    jdResponsibilities: [
      "Manage Kubernetes clusters, AWS cloud infrastructure, and Terraform modules.",
      "Automate CI/CD pipelines, container builds, and security scanning.",
      "Improve system reliability, observability, and incident response.",
    ],
    jdRequired: ["AWS", "Docker", "Kubernetes", "Terraform", "CI/CD", "Linux"],
    jdPreferred: ["Python", "Prometheus", "Grafana", "Go"],
  },
};

const ALL_SKILL_CHIPS = [
  "Python",
  "TypeScript",
  "C++",
  "Java",
  "React",
  "Next.js",
  "Node.js",
  "PyTorch",
  "LLMs",
  "RAG",
  "LangChain",
  "FastAPI",
  "PostgreSQL",
  "SQL",
  "Vector DBs",
  "Data Structures",
  "Algorithms",
  "System Design",
  "AWS",
  "Docker",
  "Kubernetes",
  "Terraform",
  "Tailwind CSS",
  "REST APIs",
  "CI/CD",
  "Git",
  "Linux",
];

export function SampleBuilderModal({
  open,
  onClose,
  onGenerate,
}: SampleBuilderModalProps) {
  const [name, setName] = useState("Chaitanya Teja");
  const [level, setLevel] = useState<"New Grad" | "Mid-Level" | "Senior">("Mid-Level");
  const [track, setTrack] = useState<TrackId>("fullstack");
  const [selectedSkills, setSelectedSkills] = useState<string[]>(
    TRACK_PRESETS.fullstack.defaultSkills
  );

  if (!open) return null;

  const handleTrackSelect = (nextTrack: TrackId) => {
    setTrack(nextTrack);
    setSelectedSkills(TRACK_PRESETS[nextTrack].defaultSkills);
  };

  const toggleSkill = (skill: string) => {
    setSelectedSkills((prev) =>
      prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]
    );
  };

  const handleCreateSample = () => {
    const cleanName = name.trim() || "Alex Morgan";
    const preset = TRACK_PRESETS[track];
    const skillsList =
      selectedSkills.length > 0 ? selectedSkills : preset.defaultSkills;
    const emailSlug = cleanName.toLowerCase().replace(/[^a-z0-9]+/g, ".");
    const years = level === "New Grad" ? "1+" : level === "Mid-Level" ? "3+" : "6+";
    const titlePrefix = level === "New Grad" ? "Junior " : level === "Senior" ? "Senior " : "";

    const resumeText = `${cleanName}
${titlePrefix}${preset.role} | ${skillsList.slice(0, 4).join(" • ")}
${emailSlug}@email.com | +1 (555) 234-8910 | linkedin.com/in/${emailSlug} | github.com/${emailSlug}

SUMMARY
${years} years of experience as a ${preset.summaryFocus} Proven track record shipping production systems with ${skillsList.slice(0, 5).join(", ")}.

SKILLS
Core & Technical: ${skillsList.join(", ")}

EXPERIENCE
${titlePrefix}${preset.role} | Horizon Digital Labs | 2023 - Present
- ${preset.bullets[0]}
- ${preset.bullets[1]}
- Collaborated with product and design leads to deliver features using ${skillsList.slice(0, 3).join(", ")}.

Software Engineer | Vertex Innovations | 2021 - 2023
- ${preset.bullets[2]}
- Built automated test suites and documentation, improving onboarding speed for new engineers by 35%.

EDUCATION
B.Tech in Computer Science & Engineering | State Institute of Technology | 2021`;

    const jobDescription = `Role: ${titlePrefix}${preset.role}
Company: ${preset.company}

About the Role:
We are looking for a ${titlePrefix}${preset.role} to join our core engineering team and build high-impact products.

Responsibilities:
${preset.jdResponsibilities.map((r) => `- ${r}`).join("\n")}

Required Qualifications:
- ${years} years of hands-on experience in ${preset.jdRequired.join(", ")}.
- Strong command of ${skillsList.slice(0, 4).join(", ")}.

Preferred Qualifications:
- Experience with ${preset.jdPreferred.join(", ")}.`;

    const fileName = `${cleanName.toLowerCase().replace(/[^a-z0-9]+/g, "_")}_sample.txt`;

    onGenerate({
      resumeText,
      targetRole: `${titlePrefix}${preset.role}`,
      companyName: preset.company,
      jobDescription,
      fileName,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#432f2e]/65 p-4 backdrop-blur-sm">
      <div className="w-full max-w-2xl rounded-2xl border border-[#432f2e]/20 bg-[#feefb8] p-6 text-[#432f2e] shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-[#432f2e]/15 pb-4">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#432f2e] text-[#feefb8]">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#432f2e]">
                Custom Sample Resume &amp; JD Generator
              </h2>
              <p className="text-xs text-[#432f2e]/75">
                Enter your name, pick a track (CSE, AI, Full Stack, Cloud), and
                choose skills to auto-generate your resume.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="btn-micro rounded-lg p-1.5 text-[#432f2e]/70 hover:bg-[#432f2e]/10 hover:text-[#432f2e]"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 space-y-4">
          {/* Name & Level */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-[#432f2e]">
                Your Full Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Chaitanya Teja"
                className="mt-1.5 w-full rounded-xl border border-[#432f2e]/25 bg-white/85 px-3 py-2 text-sm text-[#432f2e] placeholder:text-[#432f2e]/45 focus:border-[#432f2e] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#432f2e]">
                Experience Level
              </label>
              <div className="mt-1.5 grid grid-cols-3 gap-2">
                {(["New Grad", "Mid-Level", "Senior"] as const).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setLevel(lvl)}
                    className={`btn-micro rounded-xl px-2 py-2 text-xs font-semibold ${
                      level === lvl
                        ? "bg-[#432f2e] text-[#feefb8]"
                        : "border border-[#432f2e]/20 bg-white/75 text-[#432f2e] hover:bg-white"
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Track Selector */}
          <div>
            <label className="block text-xs font-semibold text-[#432f2e]">
              Select Role Track
            </label>
            <div className="mt-1.5 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {(Object.values(TRACK_PRESETS) as TrackPreset[]).map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleTrackSelect(preset.id)}
                  className={`btn-micro rounded-xl px-3 py-2 text-xs font-semibold ${
                    track === preset.id
                      ? "bg-[#432f2e] text-[#feefb8] shadow-sm"
                      : "border border-[#432f2e]/20 bg-[#c4dae8]/55 text-[#432f2e] hover:bg-[#c4dae8]"
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          {/* Skill Chips */}
          <div>
            <div className="flex items-center justify-between">
              <label className="block text-xs font-semibold text-[#432f2e]">
                Select Skills ({selectedSkills.length} selected)
              </label>
              <button
                type="button"
                onClick={() =>
                  setSelectedSkills(TRACK_PRESETS[track].defaultSkills)
                }
                className="text-[11px] font-semibold text-[#432f2e]/75 underline hover:text-[#432f2e]"
              >
                Reset to track defaults
              </button>
            </div>
            <div className="mt-2 flex max-h-40 flex-wrap gap-2 overflow-y-auto rounded-xl border border-[#432f2e]/15 bg-white/65 p-3">
              {ALL_SKILL_CHIPS.map((skill) => {
                const active = selectedSkills.includes(skill);
                return (
                  <button
                    key={skill}
                    type="button"
                    onClick={() => toggleSkill(skill)}
                    className={`btn-micro rounded-lg px-2.5 py-1 text-xs font-medium ${
                      active
                        ? "bg-[#432f2e] text-[#feefb8]"
                        : "border border-[#432f2e]/20 bg-[#c4dae8]/45 text-[#432f2e] hover:bg-[#c4dae8]"
                    }`}
                  >
                    {active && <Check className="h-3 w-3" />}
                    {skill}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-end gap-2 border-t border-[#432f2e]/15 pt-4">
          <MicroButton
            variant="secondary"
            onClick={onClose}
            className="px-4 py-2 text-xs"
          >
            Cancel
          </MicroButton>
          <MicroButton
            variant="cta"
            onClick={handleCreateSample}
            className="px-5 py-2 text-xs"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Generate Sample Resume &amp; JD</span>
          </MicroButton>
        </div>
      </div>
    </div>
  );
}
