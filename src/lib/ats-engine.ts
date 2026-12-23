import type {
  ATSBreakdown,
  ATSCheck,
  MatchedKeyword,
  MissingKeyword,
  ParsedResume,
} from "@/types/resume";
import { resumeToPlainText } from "./resume-parser";

interface KeywordEntry {
  canonical: string;
  aliases?: string[];
  category: "technical" | "domain" | "soft" | "action";
}

const KNOWN_KEYWORDS: KeywordEntry[] = [
  // Languages & Frameworks
  { canonical: "TypeScript", category: "technical" },
  { canonical: "JavaScript", category: "technical" },
  { canonical: "Python", category: "technical" },
  { canonical: "Java", category: "technical" },
  { canonical: "Go", aliases: ["golang"], category: "technical" },
  { canonical: "C#", aliases: ["c sharp", "dotnet", ".net"], category: "technical" },
  { canonical: "C++", category: "technical" },
  { canonical: "Rust", category: "technical" },
  { canonical: "React", aliases: ["react.js", "reactjs"], category: "technical" },
  { canonical: "Next.js", aliases: ["nextjs"], category: "technical" },
  { canonical: "Node.js", aliases: ["nodejs"], category: "technical" },
  { canonical: "Express", aliases: ["express.js", "expressjs"], category: "technical" },
  { canonical: "Angular", category: "technical" },
  { canonical: "Vue.js", aliases: ["vuejs", "vue"], category: "technical" },
  { canonical: "Tailwind CSS", aliases: ["tailwindcss"], category: "technical" },
  { canonical: "HTML", aliases: ["html5"], category: "technical" },
  { canonical: "CSS", aliases: ["css3"], category: "technical" },
  { canonical: "Django", category: "technical" },
  { canonical: "FastAPI", category: "technical" },
  { canonical: "Spring Boot", category: "technical" },

  // Data, APIs & Caching
  { canonical: "PostgreSQL", aliases: ["postgres"], category: "technical" },
  { canonical: "MySQL", category: "technical" },
  { canonical: "MongoDB", category: "technical" },
  { canonical: "Redis", category: "technical" },
  { canonical: "GraphQL", category: "technical" },
  { canonical: "REST APIs", aliases: ["rest api", "restful", "rest"], category: "technical" },
  { canonical: "WebSockets", aliases: ["websocket"], category: "technical" },
  { canonical: "Kafka", aliases: ["apache kafka"], category: "technical" },
  { canonical: "Elasticsearch", category: "technical" },
  { canonical: "SQL", category: "technical" },
  { canonical: "Prisma", category: "technical" },

  // Cloud, DevOps & Infra
  { canonical: "AWS", aliases: ["amazon web services"], category: "technical" },
  { canonical: "Azure", aliases: ["microsoft azure"], category: "technical" },
  { canonical: "GCP", aliases: ["google cloud"], category: "technical" },
  { canonical: "Docker", category: "technical" },
  { canonical: "Kubernetes", aliases: ["k8s", "eks"], category: "technical" },
  { canonical: "Terraform", category: "technical" },
  { canonical: "GitHub Actions", category: "technical" },
  { canonical: "CI/CD", aliases: ["ci cd", "continuous integration", "continuous delivery"], category: "technical" },
  { canonical: "Linux", category: "technical" },
  { canonical: "Nginx", category: "technical" },
  { canonical: "Lambda", aliases: ["aws lambda"], category: "technical" },
  { canonical: "S3", aliases: ["aws s3"], category: "technical" },
  { canonical: "EC2", aliases: ["aws ec2"], category: "technical" },

  // Testing & Quality
  { canonical: "Jest", category: "technical" },
  { canonical: "Playwright", category: "technical" },
  { canonical: "Cypress", category: "technical" },
  { canonical: "Unit Testing", aliases: ["unit tests"], category: "domain" },
  { canonical: "Integration Testing", aliases: ["integration tests"], category: "domain" },
  { canonical: "Automated Testing", category: "domain" },

  // Architecture & Domain
  { canonical: "Microservices", aliases: ["microservice"], category: "domain" },
  { canonical: "System Design", category: "domain" },
  { canonical: "Multi-tenant", aliases: ["multi tenant", "multitenant"], category: "domain" },
  { canonical: "Distributed Systems", category: "domain" },
  { canonical: "Query Optimization", aliases: ["database indexing", "indexing"], category: "domain" },
  { canonical: "Observability", aliases: ["monitoring", "structured logging"], category: "domain" },
  { canonical: "RBAC", aliases: ["role-based access control"], category: "domain" },
  { canonical: "Authentication", aliases: ["oauth", "jwt", "sso"], category: "domain" },
  { canonical: "Scalability", aliases: ["scalable"], category: "domain" },
  { canonical: "Performance Optimization", category: "domain" },
  { canonical: "Agile", aliases: ["scrum", "kanban"], category: "domain" },
  { canonical: "SaaS", category: "domain" },

  // Soft & Leadership
  { canonical: "Cross-functional", aliases: ["cross functionally", "cross-functionally"], category: "soft" },
  { canonical: "Mentorship", aliases: ["mentoring"], category: "soft" },
  { canonical: "Technical Design Reviews", aliases: ["code reviews", "design reviews"], category: "soft" },
  { canonical: "Stakeholder Management", aliases: ["stakeholders"], category: "soft" },

  // Strong Action Verbs
  { canonical: "Architected", aliases: ["architect"], category: "action" },
  { canonical: "Engineered", aliases: ["engineer"], category: "action" },
  { canonical: "Optimized", aliases: ["optimize"], category: "action" },
  { canonical: "Automated", aliases: ["automate"], category: "action" },
  { canonical: "Scaled", aliases: ["scale"], category: "action" },
];

const STRONG_ACTION_VERBS = [
  "architected",
  "automated",
  "built",
  "collaborated",
  "configured",
  "delivered",
  "deployed",
  "designed",
  "developed",
  "drove",
  "engineered",
  "established",
  "executed",
  "implemented",
  "improved",
  "increased",
  "integrated",
  "launched",
  "led",
  "mentored",
  "migrated",
  "optimized",
  "orchestrated",
  "owned",
  "reduced",
  "refactored",
  "scaled",
  "shipped",
  "streamlined",
];

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function countOccurrences(text: string, term: string): number {
  const escaped = escapeRegex(term.toLowerCase());
  const regex = new RegExp(`(^|[^a-z0-9+])${escaped}([^a-z0-9+]|$)`, "gi");
  const matches = text.match(regex);
  return matches ? matches.length : 0;
}

interface ExtractedJDKeyword {
  canonical: string;
  aliases: string[];
  category: "technical" | "domain" | "soft" | "action";
  weight: "required" | "preferred" | "general";
  jdCount: number;
}

export function extractJDKeywords(jobDescription: string): ExtractedJDKeyword[] {
  const jdLower = jobDescription.toLowerCase();
  const preferredSplitIdx = jdLower.search(
    /\b(preferred\s+qualifications|nice\s+to\s+have|bonus\s+points|preferred)\b/
  );
  const requiredSection =
    preferredSplitIdx >= 0 ? jdLower.slice(0, preferredSplitIdx) : jdLower;
  const preferredSection =
    preferredSplitIdx >= 0 ? jdLower.slice(preferredSplitIdx) : "";

  const found: ExtractedJDKeyword[] = [];
  const seen = new Set<string>();

  for (const entry of KNOWN_KEYWORDS) {
    const terms = [entry.canonical, ...(entry.aliases || [])];
    let totalCount = 0;
    for (const term of terms) {
      totalCount += countOccurrences(jdLower, term);
    }
    if (totalCount > 0 && !seen.has(entry.canonical.toLowerCase())) {
      seen.add(entry.canonical.toLowerCase());
      const inRequired = terms.some((t) => countOccurrences(requiredSection, t) > 0);
      const inPreferred = terms.some((t) => countOccurrences(preferredSection, t) > 0);
      let weight: "required" | "preferred" | "general" = "general";
      if (inRequired && (totalCount >= 2 || /required|must|strong|experience with/i.test(requiredSection))) {
        weight = "required";
      } else if (inPreferred && !inRequired) {
        weight = "preferred";
      }

      found.push({
        canonical: entry.canonical,
        aliases: terms,
        category: entry.category,
        weight,
        jdCount: totalCount,
      });
    }
  }

  // Fallback dynamic extraction for capitalized / hyphenated / acronym terms in non-IT or specialized JDs
  const dynamicMatches =
    jobDescription.match(/\b([A-Z][a-zA-Z0-9.+#/-]{2,22}|[A-Z]{2,8})\b/g) || [];
  const stopWords = new Set([
    "The",
    "And",
    "For",
    "With",
    "You",
    "Your",
    "Our",
    "We",
    "This",
    "That",
    "About",
    "Role",
    "Company",
    "Responsibilities",
    "Required",
    "Qualifications",
    "Preferred",
    "Experience",
    "Strong",
    "Build",
    "Design",
    "Implement",
    "Improve",
    "Collaborate",
    "Teams",
    "Environment",
    "Senior",
    "Engineer",
    "Software",
    "System",
    "Systems",
    "Production",
    "Track",
  ]);

  for (const token of dynamicMatches) {
    const clean = token.replace(/[.,;:()]+$/, "");
    if (
      clean.length >= 2 &&
      !stopWords.has(clean) &&
      !seen.has(clean.toLowerCase()) &&
      found.length < 36
    ) {
      const cnt = countOccurrences(jdLower, clean);
      if (cnt >= 1 && (/[+#./-]/.test(clean) || /^[A-Z]{2,8}$/.test(clean))) {
        seen.add(clean.toLowerCase());
        found.push({
          canonical: clean,
          aliases: [clean],
          category: "technical",
          weight: cnt >= 2 ? "required" : "general",
          jdCount: cnt,
        });
      }
    }
  }

  return found.sort((a, b) => {
    const weightRank = { required: 0, general: 1, preferred: 2 };
    if (weightRank[a.weight] !== weightRank[b.weight]) {
      return weightRank[a.weight] - weightRank[b.weight];
    }
    return b.jdCount - a.jdCount;
  });
}

export function evaluateATS(
  resume: ParsedResume,
  jobDescription: string,
  targetRole?: string
): ATSBreakdown {
  const resumeText = resumeToPlainText(resume);
  const resumeLower = resumeText.toLowerCase();
  const jdKeywords = extractJDKeywords(jobDescription);

  const matchedKeywords: MatchedKeyword[] = [];
  const missingKeywords: MissingKeyword[] = [];

  let weightedMatched = 0;
  let weightedTotal = 0;

  for (const kw of jdKeywords) {
    const weightMultiplier =
      kw.weight === "required" ? 2.0 : kw.weight === "general" ? 1.2 : 0.8;
    weightedTotal += weightMultiplier;

    let count = 0;
    for (const alias of kw.aliases) {
      count += countOccurrences(resumeLower, alias);
    }

    if (count > 0) {
      weightedMatched += weightMultiplier;
      matchedKeywords.push({
        keyword: kw.canonical,
        countInResume: count,
        weight: kw.weight,
      });
    } else {
      const suggestedPlacement =
        kw.category === "technical"
          ? "Skills & Experience Bullets"
          : kw.category === "action"
          ? "Experience Bullet Verbs"
          : "Professional Summary & Experience";
      missingKeywords.push({
        keyword: kw.canonical,
        category: kw.category,
        priority:
          kw.weight === "required"
            ? "high"
            : kw.weight === "general"
            ? "medium"
            : "low",
        suggestedPlacement,
      });
    }
  }

  const keywordMatchScore =
    weightedTotal > 0 ? Math.round((weightedMatched / weightedTotal) * 100) : 70;

  // Section structure score
  const hasContact = Boolean(resume.email || resume.phone);
  const hasSummary = resume.summary.trim().length >= 30;
  const hasSkills = resume.skills.length >= 4;
  const hasExperience = resume.experience.length >= 1;
  const hasEducation = resume.education.length >= 1;

  const structureChecks = [hasContact, hasSummary, hasSkills, hasExperience, hasEducation];
  const sectionStructureScore = Math.round(
    (structureChecks.filter(Boolean).length / structureChecks.length) * 100
  );

  // Impact & action verbs score
  const allBullets = [
    ...resume.experience.flatMap((e) => e.bullets),
    ...resume.projects.flatMap((p) => p.bullets),
  ];
  const quantifiedBullets = allBullets.filter((b) =>
    /\d+%|\$\d+|\d+x|\d+\+|ms\b|seconds?\b|users?\b|latency|coverage/i.test(b)
  );
  const strongVerbBullets = allBullets.filter((b) => {
    const firstWord = b.trim().split(/\s+/)[0]?.toLowerCase() || "";
    return STRONG_ACTION_VERBS.includes(firstWord);
  });

  const metricRatio =
    allBullets.length > 0 ? Math.min(1, quantifiedBullets.length / Math.max(2, allBullets.length * 0.45)) : 0.4;
  const verbRatio =
    allBullets.length > 0 ? Math.min(1, strongVerbBullets.length / Math.max(2, allBullets.length * 0.75)) : 0.5;
  const impactVerbsScore = Math.round((metricRatio * 0.5 + verbRatio * 0.5) * 100);

  // Role alignment score (headline + summary + top skills)
  const roleTokens = (targetRole || "")
    .toLowerCase()
    .split(/\s+/)
    .filter((t) => t.length > 2 && !["and", "the", "for", "with"].includes(t));
  const headlineAndSummary = `${resume.headline} ${resume.summary}`.toLowerCase();
  const roleHits =
    roleTokens.length > 0
      ? roleTokens.filter((t) => headlineAndSummary.includes(t)).length / roleTokens.length
      : 0.7;

  const topRequired = jdKeywords.slice(0, 8);
  const summarySkillText = `${resume.headline} ${resume.summary} ${resume.skills.join(" ")}`.toLowerCase();
  const topHits =
    topRequired.length > 0
      ? topRequired.filter((k) => k.aliases.some((a) => countOccurrences(summarySkillText, a) > 0)).length /
        topRequired.length
      : 0.7;

  const roleAlignmentScore = Math.round((roleHits * 0.45 + topHits * 0.55) * 100);

  const overallScore = Math.min(
    99,
    Math.round(
      keywordMatchScore * 0.5 +
        roleAlignmentScore * 0.2 +
        impactVerbsScore * 0.15 +
        sectionStructureScore * 0.15
    )
  );

  const checks: ATSCheck[] = [
    {
      id: "contact",
      label: "Contact & Links Parseable",
      passed: hasContact,
      detail: hasContact
        ? "Email/phone detected cleanly in header."
        : "Add an email address and phone number in the header.",
    },
    {
      id: "summary",
      label: "Targeted Professional Summary",
      passed: hasSummary,
      detail: hasSummary
        ? "Summary section present for quick recruiter & ATS indexing."
        : "Add a 2–3 sentence summary aligned to the target role.",
    },
    {
      id: "skills",
      label: "Dedicated Skills Matrix",
      passed: hasSkills,
      detail: `${resume.skills.length} skills indexed for ATS keyword matching.`,
    },
    {
      id: "metrics",
      label: "Quantified Impact Metrics",
      passed: quantifiedBullets.length >= 2,
      detail: `${quantifiedBullets.length} of ${allBullets.length} bullets include measurable numbers/metrics.`,
    },
    {
      id: "verbs",
      label: "Strong Action Verbs",
      passed: verbRatio >= 0.65,
      detail: `${strongVerbBullets.length} of ${allBullets.length} bullets start with strong action verbs.`,
    },
    {
      id: "keywords",
      label: "Core JD Keyword Coverage",
      passed: keywordMatchScore >= 70,
      detail: `${matchedKeywords.length} of ${jdKeywords.length} extracted JD keywords matched (${keywordMatchScore}%).`,
    },
  ];

  return {
    overallScore,
    keywordMatchScore,
    sectionStructureScore,
    impactVerbsScore,
    roleAlignmentScore,
    matchedKeywords,
    missingKeywords,
    checks,
  };
}
