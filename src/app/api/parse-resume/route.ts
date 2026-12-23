import { NextResponse } from "next/server";
import mammoth from "mammoth";
import { extractText } from "unpdf";
import { parseResumeText } from "@/lib/resume-parser";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!file || !(file instanceof File)) {
      return NextResponse.json(
        { error: "Please upload a PDF, DOCX, or TXT resume file." },
        { status: 400 }
      );
    }

    const fileName = file.name.toLowerCase();
    const arrayBuffer = await file.arrayBuffer();
    let extractedText = "";

    if (fileName.endsWith(".pdf")) {
      const result = await extractText(new Uint8Array(arrayBuffer), {
        mergePages: true,
      });
      extractedText = result.text || "";
    } else if (fileName.endsWith(".docx")) {
      const buffer = Buffer.from(arrayBuffer);
      const result = await mammoth.extractRawText({ buffer });
      extractedText = result.value || "";
    } else if (fileName.endsWith(".txt") || fileName.endsWith(".md")) {
      extractedText = new TextDecoder("utf-8").decode(arrayBuffer);
    } else {
      return NextResponse.json(
        {
          error:
            "Unsupported file format. Please upload a .pdf, .docx, .txt, or .md file.",
        },
        { status: 400 }
      );
    }

    const cleanedText = extractedText
      .replace(/\r\n/g, "\n")
      .replace(/\n{3,}/g, "\n\n")
      .trim();

    if (!cleanedText) {
      return NextResponse.json(
        {
          error:
            "Could not extract readable text from this file. Try pasting your resume text directly or uploading a text-based PDF/DOCX.",
        },
        { status: 422 }
      );
    }

    const parsed = parseResumeText(cleanedText);
    return NextResponse.json({
      fileName: file.name,
      text: cleanedText,
      parsed,
    });
  } catch (error) {
    console.error("Resume parse error:", error);
    return NextResponse.json(
      { error: "Failed to parse resume file. Please try pasting the text." },
      { status: 500 }
    );
  }
}
