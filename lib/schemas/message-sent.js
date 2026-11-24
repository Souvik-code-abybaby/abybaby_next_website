import { z } from "zod";

export const messageSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(100),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Enter a valid email")
    .max(150),
  contact: z
    .string()
    .trim()
    .regex(/^\d{10}$/, "Contact must be exactly 10 digits"),
  purpose: z.string().trim().min(1, "Purpose is required").max(2000),
});