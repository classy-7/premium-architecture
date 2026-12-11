import { createApp } from './app.js';
import { env, assertEnv } from './env.js';
import { prisma } from './lib/prisma.js';
import { startCheckRunner } from './checkRunner.js';

assertEnv();

const app = createApp({ serveClient: env.nodeEnv === 'production' });

const server = app.listen(env.port, () => {
  console.log(`orbit-api listening on http://localhost:${env.port} (${env.nodeEnv})`);
});

const shutdown = async (signal: string) => {
  console.log(`\n${signal} received, shutting down…`);
  server.close();
  await prisma.$disconnect();
  process.exit(0);
};

process.on('SIGINT', () => void shutdown('SIGINT'));
process.on('SIGTERM', () => void shutdown('SIGTERM'));

startCheckRunner();
