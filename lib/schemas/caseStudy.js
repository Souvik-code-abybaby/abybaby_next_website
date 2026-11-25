import { z } from "zod";

// gallery item status values
export const GALLERY_STATUS = {
  IMAGE: 1,
  VIDEO: 2,
};

const galleryItemSchema = z.object({
  src: z.string().trim().min(1, "src is required").max(500),
  status: z.union([z.literal(1), z.literal(2)], {
    message: "status must be 1 (image) or 2 (video)",
  }),
});

export const caseStudySchema = z.object({
  title: z.string().trim().min(1, "title is required").max(255),
  location: z.string().trim().min(1, "location is required").max(255),
  year: z.coerce.number().int().min(1900).max(2100),
  attendance: z.coerce.number().int().min(0),
  caseStudyType: z.string().trim().min(1, "caseStudyType is required").max(100),
  headerImage: z.string().trim().min(1, "headerImage is required").max(500),
  highlight: z.string().trim().optional(),
  // HTML string; may contain <img> tags. Sanitized in the route before saving.
  descriptions: z.string().optional(),
  gallery: z.array(galleryItemSchema).default([]),
});