import { NextResponse } from "next/server";
import { messageSchema } from "../../../lib/schemas/message-sent";
import { initDb, Message } from "../../../models/index";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req) {
  // 1. read the body
  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  // 2. validate with Zod
  const parsed = messageSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  // 3. save the cleaned data
  try {
    await initDb();
    const row = await Message.create(parsed.data);
    return NextResponse.json({ id: row.id }, { status: 201 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Database error" }, { status: 500 });
  }
}