# ONpoint — ATS Resume Tailor & Score Optimizer

[![Live Demo](https://img.shields.io/badge/Live%20Demo-onpoint--psi--olive.vercel.app-0F172A?style=for-the-badge&logo=vercel&logoColor=white)](https://onpoint-psi-olive.vercel.app)
[![Next.js](https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=next.js&logoColor=white)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)

**Live Application:** [https://onpoint-psi-olive.vercel.app](https://onpoint-psi-olive.vercel.app)

ONpoint is a full-stack web application that helps job seekers tailor their resume to any target job description in minutes. Instead of manually rewriting bullet points for every application, you can upload your existing resume, paste a job description, inspect your **Before vs. After ATS Score**, review every suggested edit in a transparent diff view, and export a clean, ATS-ready `.docx` or PDF.

---

## Why ONpoint?

Applying to multiple roles often requires adapting the same core experience to different job descriptions. ONpoint automates keyword gap analysis and phrasing alignment while **preserving your real experience, metrics, and timeline**—never inventing fake roles or numbers.

---

## Key Features

- **Multi-Format Resume Parsing**: Upload `.pdf` (`unpdf`), `.docx` (`mammoth`), or `.txt`/`.md` files, or paste raw resume text directly.
- **Transparent ATS Scoring Engine**: Evaluates your resume against the target job description across four weighted dimensions:
  - **Keyword Match** (Required, General, and Preferred terms)
  - **Role Alignment** (Headline, summary, and top skills fit)
  - **Impact & Action Verbs** (Quantified metrics and strong opening verbs)
  - **Section Structure** (Contact info, summary, skills, experience, and education completeness)
- **Zero-Setup Tailoring + Optional BYOK AI**:
  - **Built-in Deterministic Engine (Default)**: Runs locally with zero API keys required.
  - **Optional BYOK Mode**: Supports Google Gemini or OpenAI API keys via the Settings modal or environment variables.
- **Interactive Diff Review**: Inspect every edit (*Before* vs. *After*), see newly matched keywords, and toggle **Applied / Reverted** on individual changes with live ATS score recalculation.
- **Live Editor & Recruiter-Ready Export**:
  - Edit header, summary, skills, and experience bullets in real time alongside a live A4/Letter preview.
  - Export as a single-column, ATS-compliant **`.docx`** (`docx`), **Print / Save as PDF**, or plain text.
- **Saved Roles History**: Store and switch between multiple role-specific tailored resumes in browser `localStorage`.

---

## Architecture & Project Structure

```text
src/
├── app/
│   ├── api/
│   │   ├── parse-resume/route.ts   # Extracts text from PDF, DOCX, TXT/MD uploads
│   │   ├── tailor/route.ts         # Runs built-in or BYOK tailoring + ATS scoring
│   │   └── export-docx/route.ts    # Generates ATS-friendly .docx resume downloads
│   ├── globals.css                 # Tailwind CSS + clean @media print styles
│   ├── layout.tsx                  # Root layout & metadata
│   └── page.tsx                    # 3-step SaaS workspace (Upload → Audit & Diff → Editor)
├── components/
│   ├── ResumeEditor.tsx            # Structured form editor for live resume updates
│   ├── ResumePreview.tsx           # Single-column ATS-compliant live resume preview
│   ├── ScoreRing.tsx               # SVG ATS score gauge with before/after delta
│   └── SettingsModal.tsx           # Engine selector (Built-in / Gemini / OpenAI BYOK)
├── lib/
│   ├── ats-engine.ts               # JD keyword extractor & multi-factor ATS scorer
│   ├── resume-parser.ts            # Section parser & plain-text serializer
│   ├── tailor-engine.ts            # Deterministic tailoring & diff application
│   └── sample-data.ts              # 1-click sample resume & job description
└── types/
    └── resume.ts                   # Shared TypeScript interfaces
```

---

## API Endpoints

| Method | Endpoint | Purpose |
| :--- | :--- | :--- |
| `POST` | `/api/parse-resume` | Accepts `multipart/form-data` (`.pdf`, `.docx`, `.txt`, `.md`) and returns extracted text + parsed resume JSON. |
| `POST` | `/api/tailor` | Analyzes the resume against the job description, returns `beforeATS`, `afterATS`, `tailoredResume`, and `changes[]`. |
| `POST` | `/api/export-docx` | Converts the edited `ParsedResume` JSON into a downloadable `.docx` document. |

---

## Local Development

```bash
# 1. Clone the repository
git clone https://github.com/ChaitanyatejaG/ONpoint.git
cd ONpoint

# 2. Install dependencies
npm install

# 3. (Optional) Configure API keys for BYOK LLM mode
cp .env.example .env.local

# 4. Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser, or click **Load Sample Resume & JD** to test the workflow immediately.

---

## Deployment

ONpoint is deployed on **Vercel** with automatic deployments from the `main` branch:
- **Live URL:** [https://onpoint-psi-olive.vercel.app](https://onpoint-psi-olive.vercel.app)
- **Environment Variables:** None required for the built-in engine. Optionally set `GEMINI_API_KEY` or `OPENAI_API_KEY` in Vercel project settings.
