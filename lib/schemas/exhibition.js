import { z } from "zod";

// Treat null or "" as "not given", so MySQL fills the date
const optionalDate = z.preprocess(
  (v) => (v === null || v === "" ? undefined : v),
  z.coerce.date().optional()
);

export const exhibitionSchema = z
  .object({
    title: z.string().trim().min(1, "Title is required").max(150),
    attendance: z.number().int("Attendance must be a whole number").min(0),
    boothSize: z.string().trim().min(1, "Booth size is required").max(50),
    headerImage: z.string().trim().min(1, "Header image is required").max(500),
         otherFilePath: z.array(z.string().trim().min(1).max(500)).min(1, "Add at least one file path").max(10, "At most 10 file paths"),

    // optional: if missing, MySQL fills them
    createdAt: optionalDate,
    updatedAt: optionalDate,
  })
  .refine(
    (d) => !d.createdAt || !d.updatedAt || d.updatedAt >= d.createdAt,
    { message: "updatedAt cannot be earlier than createdAt", path: ["updatedAt"] }
  );