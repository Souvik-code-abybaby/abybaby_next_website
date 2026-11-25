import { NextResponse } from "next/server";
import { z } from "zod";
import { Activation } from "../../../models/index";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Optional body: { "page": 1, "limit": 20 }. An empty body is fine.
const listSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(50),
});

export async function POST(req) {
  let body = {};
  try {
    body = await req.json();
  } catch {
    // empty body is fine: use the defaults
  }

  const parsed = listSchema.safeParse(body ?? {});
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const { page, limit } = parsed.data;

  try {
    const { rows, count } = await Activation.findAndCountAll({
      attributes: [
        "id",
        "title",
        "audianceReach",
        "activationType",
        "headerBanner",
        "othersFilePath",
        "createdAt",
        "updatedAt",
      ],
      order: [["id", "ASC"]],
      limit,
      offset: (page - 1) * limit,
      raw: true,
    });

    // The array column can come back as text on some MySQL/MariaDB versions
    const data = rows.map((r) => ({
      ...r,
      othersFilePath:
        typeof r.othersFilePath === "string"
          ? JSON.parse(r.othersFilePath)
          : r.othersFilePath,
    }));

    return NextResponse.json({ data, total: count, page, limit });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Database error" }, { status: 500 });
  }
}