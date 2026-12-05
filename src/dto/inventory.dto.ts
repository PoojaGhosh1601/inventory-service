import { z } from 'zod';

const text = z.string({ required_error: 'is required', invalid_type_error: 'must be a string' }).trim().min(1, 'must not be blank');
const whole = z
  .number({ required_error: 'is required', invalid_type_error: 'must be a number' })
  .int('must be a whole number')
  .min(0, 'must not be negative');

export const createInventorySchema = z.object({
  sku: text.max(64, 'must be at most 64 characters'),
  name: text.max(200, 'must be at most 200 characters'),
  quantity: whole,
  price: z.number({ required_error: 'is required', invalid_type_error: 'must be a number' }).min(0, 'must not be negative'),
  location: z.string({ invalid_type_error: 'must be a string' }).trim().max(100).optional(),
});

/** PUT replaces everything except the SKU, which is the item's identity. */
export const updateInventorySchema = createInventorySchema.omit({ sku: true });

export const listQuerySchema = z.object({
  sku: z.string().trim().min(1).optional(),
});
