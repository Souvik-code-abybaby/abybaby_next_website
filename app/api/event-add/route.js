import { NextResponse } from "next/server";
import { eventSchema } from "../../../lib/schemas/event";
import { initDb, Event } from "../../../models/index";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req) {
  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = eventSchema.safeParse(body);   // ← validation happens here
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const { createdAt, updatedAt, ...rest } = parsed.data;

  try {
    await initDb();
    const row = await Event.create({
      ...rest,
      ...(createdAt && { createdAt }),
      ...(updatedAt && { updatedAt }),
    });
    return NextResponse.json({ id: row.id }, { status: 201 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Database error" }, { status: 500 });
  }
}


