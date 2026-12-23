import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ONpoint — ATS Resume Tailor & Score Optimizer",
  description:
    "Upload your resume and target job description to tailor key bullet points, maximize ATS keyword match, and export a recruiter-ready resume in minutes.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-slate-50 text-slate-900">
        {children}
      </body>
    </html>
  );
}
