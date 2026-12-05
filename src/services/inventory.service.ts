import { randomUUID } from 'node:crypto';
import { ConflictError, NotFoundError } from '../errors';
import type { InventoryItem, InventoryRepository } from '../repositories/inventory.repository';

export interface InventoryInput {
  sku: string;
  name: string;
  quantity: number;
  price: number;
  location?: string;
}

export class InventoryService {
  constructor(private readonly repository: InventoryRepository) {}

  list(sku?: string): Promise<InventoryItem[]> {
    return this.repository.findAll(sku ? sku.trim().toUpperCase() : undefined);
  }

  async get(id: string): Promise<InventoryItem> {
    const item = await this.repository.findById(id);
    if (!item) throw new NotFoundError(`Inventory item not found: ${id}`);
    return item;
  }

  async create(input: InventoryInput): Promise<InventoryItem> {
    const sku = input.sku.trim().toUpperCase();
    if (await this.repository.findBySku(sku)) {
      throw new ConflictError(`An inventory item with SKU '${sku}' already exists`);
    }
    const now = new Date().toISOString();
    return this.repository.save({
      id: randomUUID(),
      sku,
      name: input.name,
      quantity: input.quantity,
      price: input.price,
      location: input.location,
      createdAt: now,
      updatedAt: now,
    });
  }

  /** Full replacement of name, quantity, price and location. The SKU never changes. */
  async update(id: string, input: Omit<InventoryInput, 'sku'>): Promise<InventoryItem> {
    const existing = await this.get(id);
    return this.repository.save({
      ...existing,
      name: input.name,
      quantity: input.quantity,
      price: input.price,
      location: input.location,
      updatedAt: new Date().toISOString(),
    });
  }

  async remove(id: string): Promise<void> {
    if (!(await this.repository.deleteById(id))) throw new NotFoundError(`Inventory item not found: ${id}`);
  }
}
