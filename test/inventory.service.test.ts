import { describe, expect, it } from 'vitest';
import { ConflictError, NotFoundError } from '../src/errors';
import { InMemoryInventoryRepository } from '../src/repositories/in-memory-inventory.repository';
import { InventoryService } from '../src/services/inventory.service';

const input = { sku: ' laptop-15 ', name: 'Laptop', quantity: 5, price: 999.5, location: 'A' };

describe('InventoryService', () => {
  it('creates an item and normalizes the SKU', async () => {
    const service = new InventoryService(new InMemoryInventoryRepository());
    const item = await service.create(input);
    expect(item.sku).toBe('LAPTOP-15');
    expect(item.id).toBeDefined();
    expect(item.createdAt).toBe(item.updatedAt);
  });

  it('rejects a duplicate SKU (case-insensitive)', async () => {
    const service = new InventoryService(new InMemoryInventoryRepository());
    await service.create(input);
    await expect(service.create({ ...input, sku: 'Laptop-15' })).rejects.toBeInstanceOf(ConflictError);
  });

  it('gets an item and throws NotFoundError for unknown ids', async () => {
    const service = new InventoryService(new InMemoryInventoryRepository());
    const created = await service.create(input);
    expect((await service.get(created.id)).name).toBe('Laptop');
    await expect(service.get('missing')).rejects.toBeInstanceOf(NotFoundError);
  });

  it('lists all items and filters by SKU', async () => {
    const service = new InventoryService(new InMemoryInventoryRepository());
    await service.create(input);
    await service.create({ ...input, sku: 'MOUSE' });
    expect(await service.list()).toHaveLength(2);
    expect(await service.list('mouse')).toHaveLength(1);
  });

  it('updates everything except the SKU', async () => {
    const service = new InventoryService(new InMemoryInventoryRepository());
    const created = await service.create(input);
    const updated = await service.update(created.id, { name: 'Laptop Pro', quantity: 2, price: 1500 });
    expect(updated).toMatchObject({ sku: 'LAPTOP-15', name: 'Laptop Pro', quantity: 2, price: 1500 });
    expect(updated.location).toBeUndefined();
    await expect(service.update('missing', { name: 'x', quantity: 1, price: 1 })).rejects.toBeInstanceOf(NotFoundError);
  });

  it('removes an item', async () => {
    const service = new InventoryService(new InMemoryInventoryRepository());
    const created = await service.create(input);
    await service.remove(created.id);
    await expect(service.get(created.id)).rejects.toBeInstanceOf(NotFoundError);
    await expect(service.remove(created.id)).rejects.toBeInstanceOf(NotFoundError);
  });
});
