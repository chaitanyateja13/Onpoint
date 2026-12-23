# ONpoint — ATS Resume Tailor & Score Optimizer

**ONpoint** is a full-stack Next.js web application that helps job seekers tailor their resume to specific job descriptions in seconds—improving ATS keyword match, action-verb strength, and role alignment without fabricating experience.

## Features

- **Multi-Format Resume Upload**: Upload `.pdf`, `.docx`, `.txt`, or `.md` resumes (or paste text directly).
- **Deterministic ATS Scoring Engine**: Evaluates your resume against any job description across 4 dimensions:
  - Keyword Match (Required, General, Preferred)
  - Role Alignment
  - Impact & Action Verbs
  - Section & Formatting Completeness
- **Smart Resume Tailoring (Zero Setup Required)**:
  - Built-in NLP/heuristic engine works out of the box with **no API key required**.
  - Optional BYOK support for **Google Gemini** or **OpenAI** in Settings.
- **Transparent Diff Review**: Inspect every suggested change (Before vs. After), see which ATS keywords were added, and accept or revert individual edits.
- **Live Editor & Recruiter-Ready Export**:
  - Edit header, summary, skills, and experience bullets with live ATS score updates.
  - Export as a clean, single-column, ATS-compliant **`.docx`** file, **Print / Save as PDF**, or **Plain Text**.
- **Multi-Role History**: Quickly switch between tailored resumes for different job applications (stored locally in your browser).

## Tech Stack

- **Framework**: Next.js (App Router, TypeScript)
- **Styling**: Tailwind CSS
- **Document Parsing**: `unpdf` (PDF), `mammoth` (DOCX)
- **Document Generation**: `docx` (DOCX export)
- **Icons**: `lucide-react`

## Getting Started Locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Deploying to Vercel

1. Push this repository to GitHub.
2. Go to [vercel.com/new](https://vercel.com/new) and import your GitHub repository.
3. Keep the default **Next.js** framework preset (no environment variables are required for the built-in engine; optionally add `GEMINI_API_KEY` or `OPENAI_API_KEY`).
4. Click **Deploy**.
