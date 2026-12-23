import type {
  ParsedResume,
  TailorChange,
  TailorResult,
} from "@/types/resume";
import { evaluateATS } from "./ats-engine";

function cloneResume(r: ParsedResume): ParsedResume {
  return JSON.parse(JSON.stringify(r)) as ParsedResume;
}

const WEAK_OPENERS: { pattern: RegExp; replacements: string[] }[] = [
  {
    pattern: /^worked\s+on\s+/i,
    replacements: ["Engineered ", "Architected ", "Delivered "],
  },
  {
    pattern: /^helped\s+(with|to)\s+/i,
    replacements: ["Spearheaded ", "Executed ", "Accelerated "],
  },
  {
    pattern: /^responsible\s+for\s+/i,
    replacements: ["Owned and delivered ", "Managed and scaled "],
  },
  {
    pattern: /^assisted\s+(with|in)\s+/i,
    replacements: ["Contributed to ", "Delivered "],
  },
  {
    pattern: /^wrote\s+/i,
    replacements: ["Implemented ", "Engineered "],
  },
  {
    pattern: /^built\s+and\s+maintained\s+/i,
    replacements: ["Architected and scaled ", "Engineered and maintained "],
  },
];

interface ContextualRule {
  trigger: RegExp;
  keywordCandidates: string[];
  appendPhrase: (kw: string) => string;
}

const CONTEXTUAL_RULES: ContextualRule[] = [
  {
    trigger: /\b(postgres|sql|database|query|queries|schema)\b/i,
    keywordCandidates: ["Query Optimization", "Scalability", "Performance Optimization"],
    appendPhrase: (kw) =>
      kw === "Query Optimization"
        ? " through database indexing and query optimization"
        : ` for improved ${kw.toLowerCase()}`,
  },
  {
    trigger: /\b(docker|pipeline|release|deploy|build|staging|ci\/cd)\b/i,
    keywordCandidates: ["CI/CD", "GitHub Actions", "Observability"],
    appendPhrase: (kw) =>
      kw === "CI/CD"
        ? " using automated CI/CD workflows"
        : kw === "GitHub Actions"
        ? " with GitHub Actions"
        : " with structured logging and observability",
  },
  {
    trigger: /\b(api|apis|backend|endpoint|microservices|service)\b/i,
    keywordCandidates: ["Microservices", "System Design", "Scalability", "GraphQL"],
    appendPhrase: (kw) =>
      kw === "Microservices"
        ? " within a modular microservices architecture"
        : kw === "System Design"
        ? " applying resilient system design patterns"
        : kw === "GraphQL"
        ? " alongside GraphQL integration"
        : " to support high-throughput scalability",
  },
  {
    trigger: /\b(auth|role|access|permission|jwt|security)\b/i,
    keywordCandidates: ["RBAC", "Authentication"],
    appendPhrase: (kw) =>
      kw === "RBAC" ? " enforcing fine-grained RBAC policies" : " and secure authentication",
  },
  {
    trigger: /\b(test|tests|qa|coverage|jest|playwright)\b/i,
    keywordCandidates: ["Automated Testing", "Jest", "Playwright"],
    appendPhrase: (kw) =>
      kw === "Automated Testing"
        ? " via automated testing suites"
        : ` using ${kw}`,
  },
  {
    trigger: /\b(collaborat|product|team|engineer|sprint|feature)\b/i,
    keywordCandidates: ["Cross-functional", "Agile", "Technical Design Reviews", "Mentorship"],
    appendPhrase: (kw) =>
      kw === "Cross-functional"
        ? " in cross-functional Agile sprints"
        : kw === "Agile"
        ? " within an Agile delivery cycle"
        : kw === "Technical Design Reviews"
        ? " and participating in technical design reviews"
        : " while supporting peer mentorship",
  },
];

export function tailorResumeBuiltIn(
  original: ParsedResume,
  jobDescription: string,
  targetRoleInput?: string,
  companyNameInput?: string
): TailorResult {
  const beforeATS = evaluateATS(original, jobDescription, targetRoleInput);
  const tailored = cloneResume(original);
  const changes: TailorChange[] = [];

  const targetRole =
    targetRoleInput?.trim() ||
    jobDescription.split("\n")[0]?.trim().slice(0, 60) ||
    original.headline;
  const companyName = companyNameInput?.trim() || "Target Company";

  const missingSet = new Set(
    beforeATS.missingKeywords.map((m) => m.keyword.toLowerCase())
  );
  const missingByPriority = [...beforeATS.missingKeywords];

  // 1. Headline Alignment
  if (
    targetRole &&
    original.headline.toLowerCase() !== targetRole.toLowerCase() &&
    targetRole.length <= 70
  ) {
    const newHeadline = targetRole;
    tailored.headline = newHeadline;
    changes.push({
      id: "chg-headline",
      section: "headline",
      sectionLabel: "Professional Headline",
      before: original.headline,
      after: newHeadline,
      addedKeywords: [],
      reason: `Aligned headline directly with the target role ("${targetRole}") for immediate ATS & recruiter relevance.`,
      accepted: true,
    });
  }

  // 2. Summary Enhancement
  const summaryMissing = missingByPriority
    .filter(
      (m) =>
        (m.category === "domain" || m.category === "technical") &&
        !original.summary.toLowerCase().includes(m.keyword.toLowerCase())
    )
    .slice(0, 4)
    .map((m) => m.keyword);

  if (original.summary.trim().length > 0) {
    let newSummary = original.summary
      .replace(/\bWorked on\b/g, "Engineered")
      .replace(/\bworked on\b/g, "engineered");

    if (summaryMissing.length > 0) {
      const focusPhrase = ` Focused on ${summaryMissing.join(", ")} to deliver scalable, production-grade solutions.`;
      newSummary = newSummary.replace(/\s*$/, "") + focusPhrase;
    }

    if (newSummary !== original.summary) {
      tailored.summary = newSummary;
      changes.push({
        id: "chg-summary",
        section: "summary",
        sectionLabel: "Professional Summary",
        before: original.summary,
        after: newSummary,
        addedKeywords: summaryMissing,
        reason:
          summaryMissing.length > 0
            ? `Upgraded phrasing and integrated high-priority JD keywords (${summaryMissing.join(", ")}) while preserving your core background.`
            : "Strengthened action-oriented phrasing in your summary.",
        accepted: true,
      });
    }
  }

  // 3. Skills Prioritization & Missing Technical Keywords
  const matchedSkillNames = new Set(
    beforeATS.matchedKeywords.map((k) => k.keyword.toLowerCase())
  );
  const prioritizedExisting = [
    ...original.skills.filter((s) => matchedSkillNames.has(s.toLowerCase())),
    ...original.skills.filter((s) => !matchedSkillNames.has(s.toLowerCase())),
  ];

  const suggestedNewSkills = missingByPriority
    .filter(
      (m) =>
        (m.category === "technical" || m.category === "domain") &&
        m.priority !== "low" &&
        !prioritizedExisting.some(
          (s) => s.toLowerCase() === m.keyword.toLowerCase()
        )
    )
    .slice(0, 6)
    .map((m) => m.keyword);

  const newSkillsList = [...prioritizedExisting, ...suggestedNewSkills];
  if (
    suggestedNewSkills.length > 0 ||
    JSON.stringify(prioritizedExisting) !== JSON.stringify(original.skills)
  ) {
    tailored.skills = newSkillsList;
    changes.push({
      id: "chg-skills",
      section: "skills",
      sectionLabel: "Skills Matrix",
      before: original.skills.join(", "),
      after: newSkillsList.join(", "),
      addedKeywords: suggestedNewSkills,
      reason:
        suggestedNewSkills.length > 0
          ? `Prioritized JD-matched skills first and surfaced ${suggestedNewSkills.length} missing JD keywords. Uncheck this if you don't have hands-on experience with any added skill.`
          : "Reordered skills so JD-matched technologies appear first.",
      accepted: true,
    });
  }

  // 4. Experience Bullet Tailoring
  const usedKeywordsInBullets = new Set<string>();

  tailored.experience = tailored.experience.map((exp, expIdx) => {
    const updatedBullets = exp.bullets.map((bullet, bIdx) => {
      let updated = bullet;
      const addedForBullet: string[] = [];

      // Upgrade weak opening verbs
      for (const opener of WEAK_OPENERS) {
        if (opener.pattern.test(updated)) {
          const replacement =
            opener.replacements[(expIdx + bIdx) % opener.replacements.length];
          updated = updated.replace(opener.pattern, replacement);
          break;
        }
      }

      // Contextually weave in 1 relevant missing JD keyword per bullet if it fits naturally
      for (const rule of CONTEXTUAL_RULES) {
        if (!rule.trigger.test(updated)) continue;
        const candidate = rule.keywordCandidates.find(
          (kw) =>
            missingSet.has(kw.toLowerCase()) &&
            !usedKeywordsInBullets.has(kw.toLowerCase()) &&
            !updated.toLowerCase().includes(kw.toLowerCase())
        );
        if (candidate) {
          usedKeywordsInBullets.add(candidate.toLowerCase());
          addedForBullet.push(candidate);
          const hasTrailingPeriod = updated.endsWith(".");
          const base = hasTrailingPeriod ? updated.slice(0, -1) : updated;
          updated = `${base}${rule.appendPhrase(candidate)}${hasTrailingPeriod ? "." : ""}`;
          break;
        }
      }

      if (updated !== bullet) {
        changes.push({
          id: `chg-exp-${exp.id}-${bIdx}`,
          section: "experience",
          sectionLabel: `${exp.role}${exp.company ? ` @ ${exp.company}` : ""}`,
          itemId: exp.id,
          bulletIndex: bIdx,
          before: bullet,
          after: updated,
          addedKeywords: addedForBullet,
          reason:
            addedForBullet.length > 0
              ? `Strengthened action verb & aligned with JD keyword "${addedForBullet.join(", ")}" without altering your core metrics.`
              : "Upgraded opening verb for stronger ATS impact scoring.",
          accepted: true,
        });
      }

      return updated;
    });

    return { ...exp, bullets: updatedBullets };
  });

  // 5. Project Bullet Tailoring (if any)
  tailored.projects = tailored.projects.map((proj, pIdx) => {
    const updatedBullets = proj.bullets.map((bullet, bIdx) => {
      let updated = bullet;
      const addedForBullet: string[] = [];

      for (const opener of WEAK_OPENERS) {
        if (opener.pattern.test(updated)) {
          const replacement =
            opener.replacements[(pIdx + bIdx) % opener.replacements.length];
          updated = updated.replace(opener.pattern, replacement);
          break;
        }
      }

      for (const rule of CONTEXTUAL_RULES) {
        if (!rule.trigger.test(updated)) continue;
        const candidate = rule.keywordCandidates.find(
          (kw) =>
            missingSet.has(kw.toLowerCase()) &&
            !usedKeywordsInBullets.has(kw.toLowerCase()) &&
            !updated.toLowerCase().includes(kw.toLowerCase())
        );
        if (candidate) {
          usedKeywordsInBullets.add(candidate.toLowerCase());
          addedForBullet.push(candidate);
          const hasTrailingPeriod = updated.endsWith(".");
          const base = hasTrailingPeriod ? updated.slice(0, -1) : updated;
          updated = `${base}${rule.appendPhrase(candidate)}${hasTrailingPeriod ? "." : ""}`;
          break;
        }
      }

      if (updated !== bullet) {
        changes.push({
          id: `chg-proj-${proj.id}-${bIdx}`,
          section: "projects",
          sectionLabel: `Project: ${proj.name}`,
          itemId: proj.id,
          bulletIndex: bIdx,
          before: bullet,
          after: updated,
          addedKeywords: addedForBullet,
          reason:
            addedForBullet.length > 0
              ? `Added JD-aligned terminology (${addedForBullet.join(", ")}) to project impact.`
              : "Upgraded project bullet action verb.",
          accepted: true,
        });
      }

      return updated;
    });

    return { ...proj, bullets: updatedBullets };
  });

  const afterATS = evaluateATS(tailored, jobDescription, targetRole);

  return {
    id: `tailor-${Date.now()}`,
    createdAt: new Date().toISOString(),
    targetRole,
    companyName,
    jobDescription,
    engineUsed: "built-in",
    originalResume: original,
    tailoredResume: tailored,
    beforeATS,
    afterATS,
    changes,
  };
}

export function applyChangesToResume(
  original: ParsedResume,
  changes: TailorChange[]
): ParsedResume {
  const result = cloneResume(original);

  for (const chg of changes) {
    const value = chg.accepted ? chg.after : chg.before;
    if (chg.section === "headline") {
      result.headline = value;
    } else if (chg.section === "summary") {
      result.summary = value;
    } else if (chg.section === "skills") {
      result.skills = value
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
    } else if (
      chg.section === "experience" &&
      chg.itemId !== undefined &&
      chg.bulletIndex !== undefined
    ) {
      const exp = result.experience.find((e) => e.id === chg.itemId);
      if (exp && exp.bullets[chg.bulletIndex] !== undefined) {
        exp.bullets[chg.bulletIndex] = value;
      }
    } else if (
      chg.section === "projects" &&
      chg.itemId !== undefined &&
      chg.bulletIndex !== undefined
    ) {
      const proj = result.projects.find((p) => p.id === chg.itemId);
      if (proj && proj.bullets[chg.bulletIndex] !== undefined) {
        proj.bullets[chg.bulletIndex] = value;
      }
    }
  }

  return result;
}
