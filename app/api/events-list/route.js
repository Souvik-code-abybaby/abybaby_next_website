import { NextResponse } from "next/server";
import { z } from "zod";

import { initDb, Event } from "../../../models/index";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Optional filters. Send {} (or nothing) to get every event.
const filterSchema = z.object({
  eventTimingType: z.union([z.literal(0), z.literal(1)]).optional(),
  status: z.number().int().optional(),
});

function toApiShape(r) {
  return {
    id: r.id,
    title: r.title,
    description: r.description,
    location: r.location,
    attendance: r.attendance,
    eventType: r.eventType,
    headerBanner: r.headerBanner,
    othersFilePath: r.othersFilePath,
    status: r.status,
    eventTimingType: r.eventTimingType,
    createdAt: r.createdAt,
    updatedAt: r.updatedAt,
  };
}

async function fetchEvents(filters) {
  await initDb();

  const where = {};
  if (filters.eventTimingType !== undefined) {
    where.eventTimingType = filters.eventTimingType;
  }
  if (filters.status !== undefined) {
    where.status = filters.status;
  }

  const rows = await Event.findAll({
    where,
    order: [["id", "ASC"]],
    raw: true,
  });

  return rows.map(toApiShape);
}

// POST /api/events-all  -> body: {} or { "eventTimingType": 1, "status": 1 }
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

    const data = await fetchEvents(parsed.data);
    return NextResponse.json({ count: data.length, data }, { status: 200 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Database error" }, { status: 500 });
  }
}