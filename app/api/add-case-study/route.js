import { NextResponse } from "next/server";
import sanitizeHtml from "sanitize-html";

import { caseStudySchema } from "../../../lib/schemas/caseStudy";
import { initDb, CaseStudy } from "../../../models/index";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Allow normal formatting tags and <img>, but strip <script>, inline event
// handlers (onerror=...), javascript: URLs, etc.
const SANITIZE_OPTIONS = {
  allowedTags: [
    "p", "br", "hr", "div", "span",
    "h1", "h2", "h3", "h4", "h5", "h6",
    "strong", "b", "em", "i", "u", "blockquote",
    "ul", "ol", "li",
    "a", "img", "figure", "figcaption",
  ],
  allowedAttributes: {
    a: ["href", "target", "rel"],
    img: ["src", "alt", "width", "height"],
    "*": ["class"],
  },
  allowedSchemes: ["http", "https", "mailto"],
  allowedSchemesByTag: { img: ["http", "https"] },
  transformTags: {
    a: sanitizeHtml.simpleTransform("a", { rel: "noopener noreferrer" }),
  },
};

// POST /api/case-study-add
export async function POST(req) {
  try {
    let body;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
    }

    const parsed = caseStudySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { descriptions, highlight, ...rest } = parsed.data;

    await initDb();

    const row = await CaseStudy.create({
      ...rest,
      highlight: highlight ?? null,
      descriptions: descriptions
        ? sanitizeHtml(descriptions, SANITIZE_OPTIONS)
        : null,
    });

    return NextResponse.json(
      { id: row.id, message: "Case study created successfully" },
      { status: 201 }
    );
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Database error" }, { status: 500 });
  }
}