import { z } from "zod";

// An empty line in .env (SMTP_URL=) means "not set".
function optional<Schema extends z.ZodType>(schema: Schema) {
  return z.preprocess((value) => (value === "" ? undefined : value), schema.optional());
}

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().positive().default(4000),
  DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }),
  FRONTEND_URL: z.url({ protocol: /^https?$/ }),
  LOG_LEVEL: z.enum(["fatal", "error", "warn", "info", "debug", "silent"]).default("info"),
  // Signs admin session tokens. Short secrets can be guessed, so 32 characters at least.
  JWT_SECRET: z.string().min(32),
  // The folder uploaded pictures and documents are kept in. Back it up with the database.
  MEDIA_DIR: z.string().min(1).default("uploads"),
  // Both set: every contact message is also sent to this address by e-mail.
  // SMTP_URL: smtps://user:password@mail.example.com
  SMTP_URL: optional(z.url({ protocol: /^smtps?$/ })),
  CONTACT_NOTIFY_EMAIL: optional(z.email()),
  // How many proxy servers stand in front of the API and may be trusted to
  // report the visitor's address (X-Forwarded-For). 0 locally (Phase 6).
  TRUST_PROXY: z.coerce.number().int().min(0).default(0),
});

export type Env = z.infer<typeof envSchema>;

type EnvSource = Record<string, string | undefined>;

function describeIssues(issues: z.core.$ZodIssue[]): string {
  return issues.map((issue) => `${issue.path.join(".")} (${issue.message})`).join(", ");
}

/**
 * Validates the environment once, at start-up (Fail Fast): a missing or wrong
 * setting stops the app with a message naming every bad field.
 */
export function parseEnv(source: EnvSource): Env {
  const result = envSchema.safeParse(source);

  if (!result.success) {
    throw new Error(`Invalid environment: ${describeIssues(result.error.issues)}`);
  }

  return result.data;
}

export const env = parseEnv(process.env);
