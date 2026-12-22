import "dotenv/config";
import { z } from "zod";

export const env = z
  .object({
    DATABASE_URL: z.string().min(1),
    BETTER_AUTH_SECRET: z.string().min(32),
    BETTER_AUTH_URL: z.string().url(),
    WEB_ORIGIN: z.string().url(),
    PORT: z.coerce.number().default(4000),
    UPLOAD_DIR: z.string().default("uploads"),
    // Python with placement/requirements.txt installed.
    PLACEMENT_PYTHON: z.string().default("placement/.venv/bin/python"),
  })
  .parse(process.env);
