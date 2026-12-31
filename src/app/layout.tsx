import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Syne } from "next/font/google";
import "./globals.css";

const syne = Syne({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-display",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-body",
  display: "swap",
});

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
    <html
      lang="en"
      className={`h-full antialiased ${syne.variable} ${plusJakarta.variable}`}
    >
      <body className="min-h-full flex flex-col bg-[#432f2e] text-[#432f2e] selection:bg-[#432f2e] selection:text-[#feefb8]">
        {children}
      </body>
    </html>
  );
}
