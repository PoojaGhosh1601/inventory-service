import express, { type Express } from 'express';
import swaggerUi from 'swagger-ui-express';
import { inventoryRouter } from './controllers/inventory.controller';
import { openApiDocument } from './docs/openapi';
import { errorHandler, notFoundHandler } from './middleware/error-handler';
import { requestId } from './middleware/request-id';
import { requestLogger } from './middleware/request-logger';
import type { InventoryRepository } from './repositories/inventory.repository';
import { InventoryService } from './services/inventory.service';

/** Composition root: wires the repository (adapter) into the service and the HTTP layer. */
export function createApp(repository: InventoryRepository): Express {
  const app = express();
  app.disable('x-powered-by');

  app.use(requestId());
  app.use(requestLogger());
  app.use(express.json({ limit: '100kb' }));

  app.get('/health', (_req, res) => {
    res.json({ status: 'UP' });
  });

  app.get('/api-docs.json', (_req, res) => {
    res.json(openApiDocument);
  });
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(openApiDocument));
  app.get('/', (_req, res) => {
    res.redirect('/api-docs');
  });

  app.use('/api/v1/inventory', inventoryRouter(new InventoryService(repository)));

  app.use(notFoundHandler());
  app.use(errorHandler());
  return app;
}
