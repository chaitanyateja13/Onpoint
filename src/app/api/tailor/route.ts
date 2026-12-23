import { NextResponse } from "next/server";
import { parseResumeText } from "@/lib/resume-parser";
import { evaluateATS } from "@/lib/ats-engine";
import { tailorResumeBuiltIn } from "@/lib/tailor-engine";
import type {
  ParsedResume,
  TailorChange,
  TailorEngineMode,
  TailorResult,
} from "@/types/resume";

interface TailorRequestBody {
  resumeText?: string;
  parsedResume?: ParsedResume;
  jobDescription: string;
  targetRole?: string;
  companyName?: string;
  engine?: TailorEngineMode;
  apiKey?: string;
}

interface LLMTailorPayload {
  headline?: string;
  summary?: string;
  skills?: string[];
  experience?: { id: string; bullets: string[] }[];
  projects?: { id: string; bullets: string[] }[];
}

async function callLLMForTailoring(
  engine: "openai" | "gemini",
  apiKey: string,
  original: ParsedResume,
  jobDescription: string,
  targetRole: string,
  missingKeywords: string[]
): Promise<LLMTailorPayload> {
  const systemPrompt = `You are a senior technical recruiter and ATS optimization specialist.
Tailor the candidate's resume for the target role and job description.
STRICT RULES:
1. NEVER invent fake companies, job titles, degrees, dates, or fake metrics.
2. Preserve all real numbers, percentages, and core accomplishments.
3. Naturally integrate relevant missing ATS keywords (${missingKeywords.slice(0, 12).join(", ")}) where they truthfully fit the candidate's existing experience.
4. Keep bullets concise, high-impact, and starting with strong action verbs.
5. Return ONLY valid JSON matching this schema:
{
  "headline": "string",
  "summary": "string",
  "skills": ["string"],
  "experience": [{ "id": "string", "bullets": ["string"] }],
  "projects": [{ "id": "string", "bullets": ["string"] }]
}`;

  const userPrompt = `TARGET ROLE: ${targetRole}

JOB DESCRIPTION:
${jobDescription.slice(0, 4500)}

CANDIDATE RESUME JSON:
${JSON.stringify({
  headline: original.headline,
  summary: original.summary,
  skills: original.skills,
  experience: original.experience.map((e) => ({
    id: e.id,
    role: e.role,
    company: e.company,
    bullets: e.bullets,
  })),
  projects: original.projects.map((p) => ({
    id: p.id,
    name: p.name,
    bullets: p.bullets,
  })),
})}`;

  if (engine === "openai") {
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        temperature: 0.25,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
      }),
    });

    if (!res.ok) {
      throw new Error(`OpenAI API returned ${res.status}`);
    }
    const data = (await res.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    const content = data.choices?.[0]?.message?.content || "{}";
    return JSON.parse(content) as LLMTailorPayload;
  }

  // Gemini
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(
      apiKey
    )}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [
          {
            role: "user",
            parts: [{ text: `${systemPrompt}\n\n${userPrompt}` }],
          },
        ],
        generationConfig: {
          temperature: 0.25,
          responseMimeType: "application/json",
        },
      }),
    }
  );

  if (!res.ok) {
    throw new Error(`Gemini API returned ${res.status}`);
  }
  const data = (await res.json()) as {
    candidates?: { content?: { parts?: { text?: string }[] } }[];
  };
  const content = data.candidates?.[0]?.content?.parts?.[0]?.text || "{}";
  return JSON.parse(content) as LLMTailorPayload;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as TailorRequestBody;

    if (!body.jobDescription || body.jobDescription.trim().length < 30) {
      return NextResponse.json(
        { error: "Please provide a complete job description (at least 30 characters)." },
        { status: 400 }
      );
    }

    const original =
      body.parsedResume ||
      (body.resumeText ? parseResumeText(body.resumeText) : null);

    if (!original || (!original.summary && original.experience.length === 0 && original.skills.length === 0)) {
      return NextResponse.json(
        { error: "Please upload or paste a valid resume with skills or experience." },
        { status: 400 }
      );
    }

    const requestedEngine: TailorEngineMode = body.engine || "built-in";
    const resolvedKey =
      body.apiKey?.trim() ||
      (requestedEngine === "openai"
        ? process.env.OPENAI_API_KEY
        : requestedEngine === "gemini"
        ? process.env.GEMINI_API_KEY
        : undefined);

    // Default / fallback to built-in smart engine if no key is provided
    if (requestedEngine === "built-in" || !resolvedKey) {
      const result = tailorResumeBuiltIn(
        original,
        body.jobDescription,
        body.targetRole,
        body.companyName
      );
      return NextResponse.json(result);
    }

    // Optional AI-assisted tailoring with deterministic ATS verification
    const beforeATS = evaluateATS(
      original,
      body.jobDescription,
      body.targetRole
    );
    const missingKeywords = beforeATS.missingKeywords.map((m) => m.keyword);
    const targetRole =
      body.targetRole?.trim() ||
      body.jobDescription.split("\n")[0]?.trim().slice(0, 60) ||
      original.headline;

    const llmPayload = await callLLMForTailoring(
      requestedEngine,
      resolvedKey,
      original,
      body.jobDescription,
      targetRole,
      missingKeywords
    );

    const tailored: ParsedResume = JSON.parse(JSON.stringify(original));
    const changes: TailorChange[] = [];

    if (llmPayload.headline && llmPayload.headline !== original.headline) {
      tailored.headline = llmPayload.headline;
      changes.push({
        id: "chg-headline",
        section: "headline",
        sectionLabel: "Professional Headline",
        before: original.headline,
        after: llmPayload.headline,
        addedKeywords: [],
        reason: "Aligned headline with target role.",
        accepted: true,
      });
    }

    if (llmPayload.summary && llmPayload.summary !== original.summary) {
      tailored.summary = llmPayload.summary;
      changes.push({
        id: "chg-summary",
        section: "summary",
        sectionLabel: "Professional Summary",
        before: original.summary,
        after: llmPayload.summary,
        addedKeywords: missingKeywords.filter((kw) =>
          llmPayload.summary!.toLowerCase().includes(kw.toLowerCase())
        ),
        reason: "Tailored summary to emphasize role-relevant competencies.",
        accepted: true,
      });
    }

    if (Array.isArray(llmPayload.skills) && llmPayload.skills.length > 0) {
      const beforeStr = original.skills.join(", ");
      const afterStr = llmPayload.skills.join(", ");
      if (beforeStr !== afterStr) {
        tailored.skills = llmPayload.skills;
        changes.push({
          id: "chg-skills",
          section: "skills",
          sectionLabel: "Skills Matrix",
          before: beforeStr,
          after: afterStr,
          addedKeywords: llmPayload.skills.filter(
            (s) => !original.skills.some((o) => o.toLowerCase() === s.toLowerCase())
          ),
          reason: "Reordered and aligned technical skills with job requirements.",
          accepted: true,
        });
      }
    }

    if (Array.isArray(llmPayload.experience)) {
      for (const expUpdate of llmPayload.experience) {
        const origExp = original.experience.find((e) => e.id === expUpdate.id);
        const targetExp = tailored.experience.find((e) => e.id === expUpdate.id);
        if (!origExp || !targetExp || !Array.isArray(expUpdate.bullets)) continue;

        targetExp.bullets = origExp.bullets.map((origBullet, idx) => {
          const nextBullet = expUpdate.bullets[idx];
          if (nextBullet && nextBullet !== origBullet) {
            changes.push({
              id: `chg-exp-${origExp.id}-${idx}`,
              section: "experience",
              sectionLabel: `${origExp.role}${origExp.company ? ` @ ${origExp.company}` : ""}`,
              itemId: origExp.id,
              bulletIndex: idx,
              before: origBullet,
              after: nextBullet,
              addedKeywords: missingKeywords.filter((kw) =>
                nextBullet.toLowerCase().includes(kw.toLowerCase())
              ),
              reason: "Enhanced impact phrasing and ATS keyword alignment.",
              accepted: true,
            });
            return nextBullet;
          }
          return origBullet;
        });
      }
    }

    const afterATS = evaluateATS(tailored, body.jobDescription, targetRole);

    const result: TailorResult = {
      id: `tailor-${Date.now()}`,
      createdAt: new Date().toISOString(),
      targetRole,
      companyName: body.companyName?.trim() || "Target Company",
      jobDescription: body.jobDescription,
      engineUsed: requestedEngine,
      originalResume: original,
      tailoredResume: tailored,
      beforeATS,
      afterATS,
      changes,
    };

    return NextResponse.json(result);
  } catch (error) {
    console.error("Tailor API error:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? `Tailoring failed: ${error.message}`
            : "Failed to tailor resume.",
      },
      { status: 500 }
    );
  }
}
