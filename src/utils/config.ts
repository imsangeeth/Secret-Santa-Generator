import "dotenv/config";
import { z } from "zod";

const ConfigSchema = z.object({
  logLevel: z
    .enum(["fatal", "error", "warn", "info", "debug", "trace", "silent"])
    .default("info"),
  maxShuffleAttempts: z.coerce.number().int().positive().default(200)
});

export const config = ConfigSchema.parse({
  logLevel: process.env.LOG_LEVEL,
  maxShuffleAttempts: process.env.MAX_SHUFFLE_ATTEMPTS
});

