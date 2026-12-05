import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app';
import { InMemoryInventoryRepository } from '../src/repositories/in-memory-inventory.repository';

const newItem = { sku: 'KEYBOARD-MX', name: 'Mechanical keyboard', quantity: 40, price: 89.9, location: 'Warehouse A' };
const makeApp = () => createApp(new InMemoryInventoryRepository());

describe('Inventory API', () => {
  it('POST creates a record: 201 + Location', async () => {
    const res = await request(makeApp()).post('/api/v1/inventory').send(newItem);
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ sku: 'KEYBOARD-MX', quantity: 40 });
    expect(res.headers.location).toMatch(new RegExp(`/api/v1/inventory/${res.body.id}$`));
    expect(res.headers['x-request-id']).toBeTruthy();
  });

  it('POST validates the body and rejects duplicates', async () => {
    const app = makeApp();
    const invalid = await request(app).post('/api/v1/inventory').send({ sku: '', quantity: -1 }).expect(400);
    expect(invalid.body.message).toContain('sku must not be blank');
    expect(invalid.body.message).toContain('quantity must not be negative');
    await request(app).post('/api/v1/inventory').send(newItem).expect(201);
    await request(app).post('/api/v1/inventory').send(newItem).expect(409);
  });

  it('POST rejects malformed JSON with 400', async () => {
    await request(makeApp()).post('/api/v1/inventory').set('Content-Type', 'application/json').send('{oops').expect(400);
  });

  it('GET lists, filters and reads one record', async () => {
    const app = makeApp();
    const created = (await request(app).post('/api/v1/inventory').send(newItem).expect(201)).body;
    expect((await request(app).get('/api/v1/inventory').expect(200)).body).toHaveLength(1);
    expect((await request(app).get('/api/v1/inventory').query({ sku: 'keyboard-mx' }).expect(200)).body).toHaveLength(1);
    expect((await request(app).get('/api/v1/inventory').query({ sku: 'nope' }).expect(200)).body).toHaveLength(0);
    await request(app).get(`/api/v1/inventory/${created.id}`).expect(200, created);
    const missing = await request(app).get('/api/v1/inventory/unknown').expect(404);
    expect(missing.body).toMatchObject({ status: 404, error: 'Not Found' });
  });

  it('PUT updates a record', async () => {
    const app = makeApp();
    const created = (await request(app).post('/api/v1/inventory').send(newItem).expect(201)).body;
    const res = await request(app)
      .put(`/api/v1/inventory/${created.id}`)
      .send({ name: 'Keyboard v2', quantity: 10, price: 79.9 })
      .expect(200);
    expect(res.body).toMatchObject({ sku: 'KEYBOARD-MX', name: 'Keyboard v2', quantity: 10 });
    await request(app).put(`/api/v1/inventory/${created.id}`).send({ name: 'x' }).expect(400);
    await request(app).put('/api/v1/inventory/unknown').send({ name: 'x', quantity: 1, price: 1 }).expect(404);
  });

  it('DELETE removes a record', async () => {
    const app = makeApp();
    const created = (await request(app).post('/api/v1/inventory').send(newItem).expect(201)).body;
    await request(app).delete(`/api/v1/inventory/${created.id}`).expect(204);
    await request(app).get(`/api/v1/inventory/${created.id}`).expect(404);
    await request(app).delete(`/api/v1/inventory/${created.id}`).expect(404);
  });

  it('serves health and Swagger documentation', async () => {
    const app = makeApp();
    await request(app).get('/health').expect(200, { status: 'UP' });
    const docs = await request(app).get('/api-docs.json').expect(200);
    expect(Object.keys(docs.body.paths['/api/v1/inventory/{id}']).sort()).toEqual(['delete', 'get', 'put']);
    await request(app).get('/api-docs/').expect(200).expect('Content-Type', /html/);
  });
});
