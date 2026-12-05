export interface InventoryItem {
  id: string;
  sku: string;
  name: string;
  quantity: number;
  price: number;
  location?: string;
  createdAt: string;
  updatedAt: string;
}

/** Port: the service only knows this interface. Swap the adapter to use a real database. */
export interface InventoryRepository {
  findAll(sku?: string): Promise<InventoryItem[]>;
  findById(id: string): Promise<InventoryItem | undefined>;
  findBySku(sku: string): Promise<InventoryItem | undefined>;
  save(item: InventoryItem): Promise<InventoryItem>;
  deleteById(id: string): Promise<boolean>;
}
