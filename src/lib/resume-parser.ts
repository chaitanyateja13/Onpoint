import type {
  EducationItem,
  ExperienceItem,
  ParsedResume,
  ProjectItem,
} from "@/types/resume";

const SECTION_PATTERNS: { key: keyof SectionBuckets; pattern: RegExp }[] = [
  {
    key: "summary",
    pattern:
      /^(professional\s+summary|summary|profile|about(\s+me)?|career\s+objective|objective)\s*:?$/i,
  },
  {
    key: "skills",
    pattern:
      /^(technical\s+skills|core\s+skills|skills(\s*&\s*tools)?|technologies|tech\s+stack|competencies)\s*:?$/i,
  },
  {
    key: "experience",
    pattern:
      /^(work\s+experience|professional\s+experience|experience|employment(\s+history)?|career\s+history)\s*:?$/i,
  },
  {
    key: "projects",
    pattern: /^(projects|key\s+projects|personal\s+projects|selected\s+projects)\s*:?$/i,
  },
  {
    key: "education",
    pattern: /^(education|academic\s+background|qualifications)\s*:?$/i,
  },
  {
    key: "certifications",
    pattern: /^(certifications|certificates|licenses(\s*&\s*certifications)?|awards)\s*:?$/i,
  },
];

interface SectionBuckets {
  header: string[];
  summary: string[];
  skills: string[];
  experience: string[];
  projects: string[];
  education: string[];
  certifications: string[];
}

function makeId(prefix: string, index: number): string {
  return `${prefix}-${index + 1}`;
}

function cleanBullet(line: string): string {
  return line.replace(/^[\s•\-\*▪▸◦‣–—]+/, "").trim();
}

function isBulletLine(line: string): boolean {
  return /^\s*[•\-\*▪▸◦‣]/.test(line);
}

function looksLikeDateRange(text: string): boolean {
  return /(\b(jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\.?\s+\d{4}|\b\d{4}\s*[-–—to]+\s*(\d{4}|present|current|now)|\b(present|current)\b)/i.test(
    text
  );
}

function parseExperienceLines(lines: string[]): ExperienceItem[] {
  const items: ExperienceItem[] = [];
  let current: ExperienceItem | null = null;

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    if (isBulletLine(line)) {
      const text = cleanBullet(line);
      if (!current) {
        current = {
          id: makeId("exp", items.length),
          role: "Role",
          company: "Organization",
          period: "",
          bullets: [],
        };
      }
      if (text) current.bullets.push(text);
      continue;
    }

    // Check if this is a pipe-separated role header: Role | Company | Period | Location
    if (line.includes("|")) {
      if (current) items.push(current);
      const parts = line
        .split("|")
        .map((p) => p.trim())
        .filter(Boolean);
      current = {
        id: makeId("exp", items.length),
        role: parts[0] || "Role",
        company: parts[1] || "",
        period: parts[2] || "",
        location: parts[3] || undefined,
        bullets: [],
      };
      continue;
    }

    // Check if it looks like a role/company header line (has date range or dash separator when current already has bullets)
    if (
      !current ||
      (current.bullets.length > 0 && (looksLikeDateRange(line) || line.length < 90))
    ) {
      if (current && (current.bullets.length > 0 || current.company)) {
        items.push(current);
      } else if (current && !current.company && !current.period) {
        // Second line of the previous header (e.g. Company | Period on line 2)
        if (looksLikeDateRange(line)) {
          const match = line.match(
            /((?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)?[a-z]*\.?\s*\d{4}\s*[-–—to]+\s*(?:\w+\.?\s*\d{4}|present|current))/i
          );
          if (match) {
            current.period = match[0].trim();
            current.company = line.replace(match[0], "").replace(/[,|–—-]+\s*$/, "").trim();
          } else {
            current.period = line;
          }
          continue;
        }
        current.company = line;
        continue;
      }

      const dateMatch = line.match(
        /((?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)?[a-z]*\.?\s*\d{4}\s*[-–—to]+\s*(?:[a-z]*\.?\s*\d{4}|present|current))/i
      );
      let rolePart = line;
      let periodPart = "";
      if (dateMatch) {
        periodPart = dateMatch[0].trim();
        rolePart = line.replace(dateMatch[0], "").replace(/[,|–—-]+\s*$/, "").trim();
      }
      const [role, company] = rolePart.split(/\s+[—–@-]\s+|\s+at\s+/i);
      current = {
        id: makeId("exp", items.length),
        role: (role || rolePart).trim(),
        company: (company || "").trim(),
        period: periodPart,
        bullets: [],
      };
      continue;
    }

    // If current exists and has no bullets yet, maybe this is company/period line
    if (current && current.bullets.length === 0) {
      if (looksLikeDateRange(line)) {
        current.period = current.period ? `${current.period} ${line}` : line;
      } else if (!current.company) {
        current.company = line;
      } else {
        current.bullets.push(line);
      }
    } else if (current) {
      current.bullets.push(line);
    }
  }

  if (current) items.push(current);
  return items;
}

function parseProjectLines(lines: string[]): ProjectItem[] {
  const items: ProjectItem[] = [];
  let current: ProjectItem | null = null;

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    if (isBulletLine(line)) {
      const text = cleanBullet(line);
      if (!current) {
        current = {
          id: makeId("proj", items.length),
          name: "Project",
          bullets: [],
        };
      }
      if (text) current.bullets.push(text);
      continue;
    }

    if (current) items.push(current);
    const [name, tech] = line.split(/\s*[|]\s*|\s+[—–]\s+/);
    current = {
      id: makeId("proj", items.length),
      name: (name || line).trim(),
      tech: tech ? tech.trim() : undefined,
      bullets: [],
    };
  }

  if (current) items.push(current);
  return items;
}

function parseEducationLines(lines: string[]): EducationItem[] {
  const items: EducationItem[] = [];
  for (const rawLine of lines) {
    const line = cleanBullet(rawLine.trim());
    if (!line) continue;

    if (line.includes("|")) {
      const parts = line
        .split("|")
        .map((p) => p.trim())
        .filter(Boolean);
      items.push({
        id: makeId("edu", items.length),
        degree: parts[0] || line,
        institution: parts[1] || "",
        period: parts[2] || "",
        details: parts[3],
      });
    } else {
      const dateMatch = line.match(/\b\d{4}\s*[-–—to]+\s*(\d{4}|present|expected)\b|\b\d{4}\b/i);
      items.push({
        id: makeId("edu", items.length),
        degree: dateMatch ? line.replace(dateMatch[0], "").replace(/[,|–—-]+\s*$/, "").trim() : line,
        institution: "",
        period: dateMatch ? dateMatch[0].trim() : "",
      });
    }
  }
  return items;
}

function parseSkillsLines(lines: string[]): string[] {
  const raw = lines
    .map((l) => cleanBullet(l).replace(/^[^:]{2,24}:\s*/, ""))
    .join(", ");

  const tokens = raw
    .split(/[,|•;/]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0 && s.length <= 45);

  const seen = new Set<string>();
  const unique: string[] = [];
  for (const token of tokens) {
    const key = token.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      unique.push(token);
    }
  }
  return unique;
}

export function parseResumeText(rawText: string): ParsedResume {
  const normalized = rawText.replace(/\r\n/g, "\n").replace(/\t/g, " ");
  const lines = normalized.split("\n");

  const buckets: SectionBuckets = {
    header: [],
    summary: [],
    skills: [],
    experience: [],
    projects: [],
    education: [],
    certifications: [],
  };

  let activeSection: keyof SectionBuckets = "header";

  for (const line of lines) {
    const trimmed = line.trim();
    const matched = SECTION_PATTERNS.find((sp) => sp.pattern.test(trimmed));
    if (matched) {
      activeSection = matched.key;
      continue;
    }
    buckets[activeSection].push(line);
  }

  // Extract contact info & name from header
  const headerLines = buckets.header.map((l) => l.trim()).filter(Boolean);
  const headerJoined = headerLines.join(" | ");

  const emailMatch = headerJoined.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  const phoneMatch = headerJoined.match(/(\+?\d[\d\s\-().]{7,18}\d)/);
  const linkMatches =
    headerJoined.match(/(?:https?:\/\/)?(?:www\.)?(?:github\.com|linkedin\.com|gitlab\.com|portfolio|behance\.net|dribbble\.com)[^\s|,;]*/gi) ||
    [];

  const name = headerLines[0] && !headerLines[0].includes("@") ? headerLines[0] : "Candidate Name";
  let headline = "";
  let location = "";

  for (let i = 1; i < headerLines.length; i++) {
    const h = headerLines[i];
    if (!h.includes("@") && !/\d{4,}/.test(h) && !/github\.com|linkedin\.com/i.test(h)) {
      if (!headline) {
        headline = h;
      }
    } else {
      // Extract location from contact pipe line if present
      const parts = h.split("|").map((p) => p.trim());
      for (const part of parts) {
        if (
          part &&
          !part.includes("@") &&
          !/\d{5,}/.test(part) &&
          !/github|linkedin|http/i.test(part) &&
          part.length <= 45
        ) {
          location = part;
          break;
        }
      }
    }
  }

  return {
    name,
    headline: headline || "Software Engineer",
    email: emailMatch ? emailMatch[0] : "",
    phone: phoneMatch ? phoneMatch[0].trim() : "",
    location,
    links: Array.from(new Set(linkMatches)),
    summary: buckets.summary.map((l) => l.trim()).filter(Boolean).join(" "),
    skills: parseSkillsLines(buckets.skills),
    experience: parseExperienceLines(buckets.experience),
    projects: parseProjectLines(buckets.projects),
    education: parseEducationLines(buckets.education),
    certifications: buckets.certifications.map((l) => cleanBullet(l)).filter(Boolean),
    rawText: normalized,
  };
}

export function resumeToPlainText(resume: ParsedResume): string {
  const parts: string[] = [];
  parts.push(resume.name);
  if (resume.headline) parts.push(resume.headline);

  const contact = [resume.email, resume.phone, resume.location, ...resume.links]
    .filter(Boolean)
    .join(" | ");
  if (contact) parts.push(contact);

  if (resume.summary) {
    parts.push("", "SUMMARY", resume.summary);
  }

  if (resume.skills.length > 0) {
    parts.push("", "SKILLS", resume.skills.join(", "));
  }

  if (resume.experience.length > 0) {
    parts.push("", "EXPERIENCE");
    for (const exp of resume.experience) {
      const header = [exp.role, exp.company, exp.period, exp.location]
        .filter(Boolean)
        .join(" | ");
      parts.push(header);
      for (const b of exp.bullets) {
        parts.push(`- ${b}`);
      }
    }
  }

  if (resume.projects.length > 0) {
    parts.push("", "PROJECTS");
    for (const proj of resume.projects) {
      parts.push(proj.tech ? `${proj.name} | ${proj.tech}` : proj.name);
      for (const b of proj.bullets) {
        parts.push(`- ${b}`);
      }
    }
  }

  if (resume.education.length > 0) {
    parts.push("", "EDUCATION");
    for (const edu of resume.education) {
      parts.push(
        [edu.degree, edu.institution, edu.period, edu.details]
          .filter(Boolean)
          .join(" | ")
      );
    }
  }

  if (resume.certifications.length > 0) {
    parts.push("", "CERTIFICATIONS");
    for (const cert of resume.certifications) {
      parts.push(`- ${cert}`);
    }
  }

  return parts.join("\n");
}
