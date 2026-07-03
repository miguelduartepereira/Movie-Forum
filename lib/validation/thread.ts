import { z } from "zod";

export const threadTitleSchema = z.string().min(3, "Title must be at least 3 characters").max(140);

export const createThreadSchema = z.object({
  title: threadTitleSchema,
  tmdbId: z.coerce.number().int().positive(),
  movieTitle: z.string().min(1),
  posterPath: z.string().nullable().optional(),
  releaseYear: z.coerce.number().int().nullable().optional(),
  genres: z.array(z.string()).default([]),
  director: z.string().nullable().optional(),
  cast: z.array(z.string()).default([]),
});
