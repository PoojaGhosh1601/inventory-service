import { Router } from 'express';
import { createInventorySchema, listQuerySchema, updateInventorySchema } from '../dto/inventory.dto';
import { baseUrl, param } from '../http';
import type { InventoryService } from '../services/inventory.service';

/** /api/v1/inventory - POST (create), GET (read), PUT (update), DELETE (remove) */
export function inventoryRouter(service: InventoryService): Router {
  const router = Router();

  router.post('/', async (req, res) => {
    const body = createInventorySchema.parse(req.body ?? {});
    const item = await service.create(body);
    res.status(201).location(`${baseUrl(req)}${req.baseUrl}/${item.id}`).json(item);
  });

  router.get('/', async (req, res) => {
    const { sku } = listQuerySchema.parse(req.query);
    res.json(await service.list(sku));
  });

  router.get('/:id', async (req, res) => {
    res.json(await service.get(param(req, 'id')));
  });

  router.put('/:id', async (req, res) => {
    const body = updateInventorySchema.parse(req.body ?? {});
    res.json(await service.update(param(req, 'id'), body));
  });

  router.delete('/:id', async (req, res) => {
    await service.remove(param(req, 'id'));
    res.status(204).end();
  });

  return router;
}
