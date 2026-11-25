import { NextResponse } from "next/server";
import { z } from "zod";

import { initDb, CaseStudy } from "../../../models/index";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// All filters are optional. Send {} to get every case study.
const filterSchema = z.object({
  id: z.coerce.number().int().positive().optional(),
  year: z.coerce.number().int().min(1900).max(2100).optional(),
  caseStudyType: z.string().trim().min(1).optional(),
});

// MySQL JSON columns normally come back already parsed, but handle a string too.
function parseGallery(value) {
  if (Array.isArray(value)) return value;
  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
  return [];
}

// POST /api/case-study-list  -> body: {} or { "id": 1, "year": 2025, "caseStudyType": "Concert" }
export async function POST(req) {
  try {
    let body = {};
    try {
      body = await req.json();
    } catch {
      // empty body is fine, it just means "no filters"
    }

    const parsed = filterSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.flatten() },
        { status: 400 }
      );
    }

    await initDb();

    const where = {};
    if (parsed.data.id !== undefined) where.id = parsed.data.id;
    if (parsed.data.year !== undefined) where.year = parsed.data.year;
    if (parsed.data.caseStudyType !== undefined) {
      where.caseStudyType = parsed.data.caseStudyType;
    }

    const rows = await CaseStudy.findAll({
      where,
      order: [
        ["year", "DESC"],
        ["id", "DESC"],
      ],
      raw: true,
    });

    const data = rows.map((r) => ({
      id: r.id,
      title: r.title,
      location: r.location,
      year: r.year,
      attendance: r.attendance,
      caseStudyType: r.caseStudyType,
      headerImage: r.headerImage,
      highlight: r.highlight,
      descriptions: r.descriptions,
      gallery: parseGallery(r.gallery),
      createdAt: r.createdAt,
      updatedAt: r.updatedAt,
    }));

    return NextResponse.json({ count: data.length, data }, { status: 200 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Database error" }, { status: 500 });
  }
}