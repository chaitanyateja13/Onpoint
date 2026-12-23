import { NextResponse } from "next/server";
import {
  AlignmentType,
  BorderStyle,
  Document,
  HeadingLevel,
  Packer,
  Paragraph,
  TextRun,
} from "docx";
import type { ParsedResume } from "@/types/resume";

function sectionHeading(title: string): Paragraph {
  return new Paragraph({
    text: title.toUpperCase(),
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 220, after: 80 },
    border: {
      bottom: {
        color: "CBD5E1",
        space: 3,
        style: BorderStyle.SINGLE,
        size: 6,
      },
    },
  });
}

export async function POST(request: Request) {
  try {
    const resume = (await request.json()) as ParsedResume;
    if (!resume || !resume.name) {
      return NextResponse.json(
        { error: "Invalid resume payload." },
        { status: 400 }
      );
    }

    const children: Paragraph[] = [];

    // Name
    children.push(
      new Paragraph({
        alignment: AlignmentType.LEFT,
        spacing: { after: 40 },
        children: [
          new TextRun({
            text: resume.name,
            bold: true,
            size: 32,
            color: "0F172A",
            font: "Calibri",
          }),
        ],
      })
    );

    // Headline
    if (resume.headline) {
      children.push(
        new Paragraph({
          spacing: { after: 60 },
          children: [
            new TextRun({
              text: resume.headline,
              size: 22,
              color: "334155",
              bold: true,
              font: "Calibri",
            }),
          ],
        })
      );
    }

    // Contact line
    const contactLine = [
      resume.email,
      resume.phone,
      resume.location,
      ...resume.links,
    ]
      .filter(Boolean)
      .join("  |  ");

    if (contactLine) {
      children.push(
        new Paragraph({
          spacing: { after: 120 },
          children: [
            new TextRun({
              text: contactLine,
              size: 19,
              color: "475569",
              font: "Calibri",
            }),
          ],
        })
      );
    }

    // Summary
    if (resume.summary) {
      children.push(sectionHeading("Professional Summary"));
      children.push(
        new Paragraph({
          spacing: { after: 100 },
          children: [
            new TextRun({
              text: resume.summary,
              size: 20,
              color: "1E293B",
              font: "Calibri",
            }),
          ],
        })
      );
    }

    // Skills
    if (resume.skills.length > 0) {
      children.push(sectionHeading("Technical Skills"));
      children.push(
        new Paragraph({
          spacing: { after: 100 },
          children: [
            new TextRun({
              text: resume.skills.join("  •  "),
              size: 20,
              color: "1E293B",
              font: "Calibri",
            }),
          ],
        })
      );
    }

    // Experience
    if (resume.experience.length > 0) {
      children.push(sectionHeading("Professional Experience"));
      for (const exp of resume.experience) {
        children.push(
          new Paragraph({
            spacing: { before: 100, after: 40 },
            children: [
              new TextRun({
                text: exp.role,
                bold: true,
                size: 21,
                color: "0F172A",
                font: "Calibri",
              }),
              exp.company
                ? new TextRun({
                    text: `  |  ${exp.company}`,
                    size: 21,
                    color: "334155",
                    font: "Calibri",
                  })
                : new TextRun(""),
              exp.period || exp.location
                ? new TextRun({
                    text: `  —  ${[exp.period, exp.location].filter(Boolean).join(" | ")}`,
                    size: 19,
                    color: "64748B",
                    font: "Calibri",
                  })
                : new TextRun(""),
            ],
          })
        );

        for (const bullet of exp.bullets) {
          children.push(
            new Paragraph({
              bullet: { level: 0 },
              spacing: { after: 40 },
              children: [
                new TextRun({
                  text: bullet,
                  size: 20,
                  color: "1E293B",
                  font: "Calibri",
                }),
              ],
            })
          );
        }
      }
    }

    // Projects
    if (resume.projects.length > 0) {
      children.push(sectionHeading("Key Projects"));
      for (const proj of resume.projects) {
        children.push(
          new Paragraph({
            spacing: { before: 80, after: 40 },
            children: [
              new TextRun({
                text: proj.name,
                bold: true,
                size: 21,
                color: "0F172A",
                font: "Calibri",
              }),
              proj.tech
                ? new TextRun({
                    text: `  |  ${proj.tech}`,
                    size: 19,
                    color: "64748B",
                    font: "Calibri",
                  })
                : new TextRun(""),
            ],
          })
        );
        for (const bullet of proj.bullets) {
          children.push(
            new Paragraph({
              bullet: { level: 0 },
              spacing: { after: 40 },
              children: [
                new TextRun({
                  text: bullet,
                  size: 20,
                  color: "1E293B",
                  font: "Calibri",
                }),
              ],
            })
          );
        }
      }
    }

    // Education
    if (resume.education.length > 0) {
      children.push(sectionHeading("Education"));
      for (const edu of resume.education) {
        children.push(
          new Paragraph({
            spacing: { before: 60, after: 40 },
            children: [
              new TextRun({
                text: edu.degree,
                bold: true,
                size: 20,
                color: "0F172A",
                font: "Calibri",
              }),
              edu.institution
                ? new TextRun({
                    text: `  |  ${edu.institution}`,
                    size: 20,
                    color: "334155",
                    font: "Calibri",
                  })
                : new TextRun(""),
              edu.period
                ? new TextRun({
                    text: `  (${edu.period})`,
                    size: 19,
                    color: "64748B",
                    font: "Calibri",
                  })
                : new TextRun(""),
            ],
          })
        );
      }
    }

    // Certifications
    if (resume.certifications.length > 0) {
      children.push(sectionHeading("Certifications"));
      for (const cert of resume.certifications) {
        children.push(
          new Paragraph({
            bullet: { level: 0 },
            spacing: { after: 40 },
            children: [
              new TextRun({
                text: cert,
                size: 20,
                color: "1E293B",
                font: "Calibri",
              }),
            ],
          })
        );
      }
    }

    const doc = new Document({
      sections: [
        {
          properties: {
            page: {
              margin: { top: 720, right: 720, bottom: 720, left: 720 },
            },
          },
          children,
        },
      ],
    });

    const buffer = await Packer.toBuffer(doc);
    const safeName = resume.name.replace(/[^a-zA-Z0-9_-]+/g, "_");

    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "Content-Disposition": `attachment; filename="${safeName}_Tailored_Resume.docx"`,
      },
    });
  } catch (error) {
    console.error("DOCX export error:", error);
    return NextResponse.json(
      { error: "Failed to generate DOCX file." },
      { status: 500 }
    );
  }
}
