import { NextResponse } from "next/server";
import { activationSchema } from "../../../lib/schemas/activation";
import { initDb, Activation } from "../../../models/index";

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
  const parsed = activationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  // 3. add the dates only if the client sent them, then save
  const { createdAt, updatedAt, ...rest } = parsed.data;

  try {
    await initDb();
    const row = await Activation.create({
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