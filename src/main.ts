import { createApp } from './app';
import { loadConfig, loadEnvFile } from './config';
import { log } from './logger';
import { InMemoryInventoryRepository } from './repositories/in-memory-inventory.repository';
import { seedInventory } from './repositories/seed';

async function main(): Promise<void> {
  loadEnvFile();
  const config = loadConfig();

  const repository = new InMemoryInventoryRepository();
  if (config.SEED_DATA) await seedInventory(repository);

  const server = createApp(repository).listen(config.PORT, () => {
    log('info', 'startup', `inventory-service listening on port ${config.PORT}`, {
      swagger: `http://localhost:${config.PORT}/api-docs`,
    });
  });

  const shutdown = (signal: string): void => {
    log('info', 'shutdown', `${signal} received, shutting down`);
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(1), 10_000).unref();
  };
  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

main().catch((error: unknown) => {
  log('error', 'startup', 'inventory-service failed to start', { err: error });
  process.exit(1);
});
