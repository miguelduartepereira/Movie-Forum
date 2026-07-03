import { z } from "zod";

export const avatarUrlSchema = z
  .union([z.string().url("Must be a valid URL").max(500), z.literal("")])
  .nullable();
