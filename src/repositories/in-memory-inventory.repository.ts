import type { InventoryItem, InventoryRepository } from './inventory.repository';

/** In-memory adapter (data is lost on restart). */
export class InMemoryInventoryRepository implements InventoryRepository {
  private readonly items = new Map<string, InventoryItem>();

  async findAll(sku?: string): Promise<InventoryItem[]> {
    const all = [...this.items.values()];
    return (sku ? all.filter((item) => item.sku === sku) : all).map((item) => ({ ...item }));
  }

  async findById(id: string): Promise<InventoryItem | undefined> {
    const item = this.items.get(id);
    return item ? { ...item } : undefined;
  }

  async findBySku(sku: string): Promise<InventoryItem | undefined> {
    const item = [...this.items.values()].find((candidate) => candidate.sku === sku);
    return item ? { ...item } : undefined;
  }

  async save(item: InventoryItem): Promise<InventoryItem> {
    this.items.set(item.id, { ...item });
    return { ...item };
  }

  async deleteById(id: string): Promise<boolean> {
    return this.items.delete(id);
  }
}
