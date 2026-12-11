import { z } from 'zod';

try {
  process.loadEnvFile();
} catch {
  // .env is optional in production where real env vars are injected
}

const intFromEnv = (v: string | undefined, fallback: number) => {
  const n = Number(v);
  return Number.isFinite(n) && n > 0 ? n : fallback;
};

export const env = {
  port: intFromEnv(process.env.API_PORT ?? process.env.PORT, 4000),
  jwtSecret: process.env.JWT_SECRET ?? '',
  clientOrigin: process.env.CLIENT_ORIGIN ?? 'http://localhost:5173',
  nodeEnv: process.env.NODE_ENV ?? 'development',
  adminEmail: process.env.ADMIN_EMAIL ?? 'admin@orbit.dev',
  adminPassword: process.env.ADMIN_PASSWORD ?? '',
  checkRunnerEnabled: process.env.CHECK_RUNNER_ENABLED !== 'false',
  checkRunnerIntervalMs: intFromEnv(process.env.CHECK_RUNNER_INTERVAL_MS, 60_000),
};

export const envSchema = z.object({
  jwtSecret: z.string().min(32, 'JWT_SECRET must be at least 32 characters'),
});

export const assertEnv = () => {
  const parsed = envSchema.safeParse(env);
  if (!parsed.success) {
    throw new Error(`Invalid environment configuration: ${parsed.error.issues[0]?.message}`);
  }
};
