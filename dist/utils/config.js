"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.config = void 0;
require("dotenv/config");
const zod_1 = require("zod");
const ConfigSchema = zod_1.z.object({
    logLevel: zod_1.z
        .enum(["fatal", "error", "warn", "info", "debug", "trace", "silent"])
        .default("info"),
    maxShuffleAttempts: zod_1.z.coerce.number().int().positive().default(200)
});
exports.config = ConfigSchema.parse({
    logLevel: process.env.LOG_LEVEL,
    maxShuffleAttempts: process.env.MAX_SHUFFLE_ATTEMPTS
});
