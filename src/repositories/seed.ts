import type { InventoryRepository } from './inventory.repository';

/** Demo records (inv-003 is out of stock on purpose). */
export async function seedInventory(repository: InventoryRepository): Promise<void> {
  const now = new Date().toISOString();
  const items = [
    { id: 'inv-001', sku: 'LAPTOP-15', name: 'Laptop 15 inch', quantity: 25, price: 1199.99, location: 'Warehouse A' },
    { id: 'inv-002', sku: 'MOUSE-WL', name: 'Wireless mouse', quantity: 150, price: 24.5, location: 'Warehouse A' },
    { id: 'inv-003', sku: 'MONITOR-27', name: '27 inch monitor', quantity: 0, price: 329, location: 'Warehouse B' },
  ];
  for (const item of items) await repository.save({ ...item, createdAt: now, updatedAt: now });
}
