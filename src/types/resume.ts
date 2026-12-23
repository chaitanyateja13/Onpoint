export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  period: string;
  location?: string;
  bullets: string[];
}

export interface EducationItem {
  id: string;
  degree: string;
  institution: string;
  period: string;
  details?: string;
}

export interface ProjectItem {
  id: string;
  name: string;
  tech?: string;
  bullets: string[];
}

export interface ParsedResume {
  name: string;
  headline: string;
  email: string;
  phone: string;
  location: string;
  links: string[];
  summary: string;
  skills: string[];
  experience: ExperienceItem[];
  projects: ProjectItem[];
  education: EducationItem[];
  certifications: string[];
  rawText: string;
}

export interface MatchedKeyword {
  keyword: string;
  countInResume: number;
  weight: "required" | "preferred" | "general";
}

export interface MissingKeyword {
  keyword: string;
  category: "technical" | "domain" | "soft" | "action";
  priority: "high" | "medium" | "low";
  suggestedPlacement: string;
}

export interface ATSCheck {
  id: string;
  label: string;
  passed: boolean;
  detail: string;
}

export interface ATSBreakdown {
  overallScore: number;
  keywordMatchScore: number;
  sectionStructureScore: number;
  impactVerbsScore: number;
  roleAlignmentScore: number;
  matchedKeywords: MatchedKeyword[];
  missingKeywords: MissingKeyword[];
  checks: ATSCheck[];
}

export interface TailorChange {
  id: string;
  section: "headline" | "summary" | "skills" | "experience" | "projects";
  sectionLabel: string;
  itemId?: string;
  bulletIndex?: number;
  before: string;
  after: string;
  addedKeywords: string[];
  reason: string;
  accepted: boolean;
}

export type TailorEngineMode = "built-in" | "openai" | "gemini";

export interface TailorResult {
  id: string;
  createdAt: string;
  targetRole: string;
  companyName: string;
  jobDescription: string;
  engineUsed: TailorEngineMode;
  originalResume: ParsedResume;
  tailoredResume: ParsedResume;
  beforeATS: ATSBreakdown;
  afterATS: ATSBreakdown;
  changes: TailorChange[];
}
