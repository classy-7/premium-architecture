import { prisma } from './lib/prisma.js';
import { env } from './env.js';

type CheckResult = {
  statusCode: number;
  latencyMs: number;
  ok: boolean;
};

const runCheck = async (url: string, method: string, expectedStatus: number): Promise<CheckResult> => {
  const started = Date.now();
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10_000);
  try {
    const res = await fetch(url, { method, signal: controller.signal, redirect: 'follow' });
    return {
      statusCode: res.status,
      latencyMs: Date.now() - started,
      ok: res.status === expectedStatus,
    };
  } catch {
    return { statusCode: 0, latencyMs: Date.now() - started, ok: false };
  } finally {
    clearTimeout(timeout);
  }
};

const dueMonitors = () => {
  const intervalCutoffs = [60, 300, 600, 1800, 3600];
  return intervalCutoffs.map((sec) => ({
    intervalSec: sec,
    cutoff: new Date(Date.now() - sec * 1000),
  }));
};

const tick = async () => {
  try {
    const candidates = dueMonitors();
    const monitors = await prisma.monitor.findMany({
      where: {
        paused: false,
        OR: candidates.map((c) => ({ intervalSec: c.intervalSec, checks: { none: { createdAt: { gte: c.cutoff } } } })),
      },
      select: { id: true, url: true, method: true, expectedStatus: true },
      take: 50,
    });

    for (const monitor of monitors) {
      const result = await runCheck(monitor.url, monitor.method, monitor.expectedStatus);
      await prisma.check.create({
        data: {
          monitorId: monitor.id,
          statusCode: result.statusCode,
          latencyMs: result.latencyMs,
          ok: result.ok,
        },
      });

      const openIncident = await prisma.incident.findFirst({
        where: { monitorId: monitor.id, resolvedAt: null },
      });

      if (!result.ok && !openIncident) {
        await prisma.incident.create({
          data: {
            monitorId: monitor.id,
            reason:
              result.statusCode === 0
                ? `Request failed or timed out (${monitor.method} ${monitor.url})`
                : `Expected status ${monitor.expectedStatus}, received ${result.statusCode}`,
          },
        });
      } else if (result.ok && openIncident) {
        await prisma.incident.update({
          where: { id: openIncident.id },
          data: { resolvedAt: new Date() },
        });
      }
    }
  } catch (err) {
    console.error('[check-runner]', err);
  }
};

export const startCheckRunner = () => {
  if (!env.checkRunnerEnabled) return;
  setTimeout(tick, 5_000);
  setInterval(tick, env.checkRunnerIntervalMs);
};
