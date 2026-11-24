import { z } from "zod";

export const eventSchema = z
  .object({
    title: z.string().trim().min(1).max(150),
    description: z.string().trim().min(1).max(5000),
    location: z.string().trim().min(1).max(255),
    attendance: z.number().int().min(0),
    eventType: z.string().trim().min(1).max(100),
    headerBanner: z.string().trim().min(1).max(500),
    othersFilePath: z.string().trim().min(1).max(500),
    status: z.union([z.literal(0), z.literal(1), z.literal(2)]).default(0),
    eventTimingType: z.union([z.literal(0), z.literal(1)]).default(1),

    // optional: if missing, MySQL fills them
    createdAt: z.coerce.date().optional(),
    updatedAt: z.coerce.date().optional(),
  })
  .refine(
    (d) => !d.createdAt || !d.updatedAt || d.updatedAt >= d.createdAt,
    { message: "updatedAt cannot be earlier than createdAt", path: ["updatedAt"] }
  );