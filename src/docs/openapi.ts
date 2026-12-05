const errorResponse = (description: string) => ({
  description,
  content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } },
});

const idParam = {
  name: 'id',
  in: 'path',
  required: true,
  description: 'Inventory item id',
  schema: { type: 'string' },
  example: 'inv-001',
};

/** OpenAPI 3 description served at /api-docs.json and rendered by Swagger UI at /api-docs. */
export const openApiDocument = {
  openapi: '3.0.3',
  info: {
    title: 'Inventory Service',
    version: '1.0.0',
    description: 'Manage inventory records. The Booking Service calls this API to check and update stock.',
  },
  servers: [{ url: '/' }],
  tags: [{ name: 'Inventory' }, { name: 'Health' }],
  paths: {
    '/api/v1/inventory': {
      post: {
        tags: ['Inventory'],
        summary: 'Create an inventory record',
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/CreateInventoryRequest' } } },
        },
        responses: {
          '201': {
            description: 'Record created',
            headers: { Location: { schema: { type: 'string' }, description: 'URL of the new record' } },
            content: { 'application/json': { schema: { $ref: '#/components/schemas/InventoryItem' } } },
          },
          '400': errorResponse('Validation failed'),
          '409': errorResponse('SKU already exists'),
        },
      },
      get: {
        tags: ['Inventory'],
        summary: 'List inventory records',
        parameters: [{ name: 'sku', in: 'query', required: false, description: 'Filter by SKU', schema: { type: 'string' } }],
        responses: {
          '200': {
            description: 'All records',
            content: {
              'application/json': { schema: { type: 'array', items: { $ref: '#/components/schemas/InventoryItem' } } },
            },
          },
        },
      },
    },
    '/api/v1/inventory/{id}': {
      get: {
        tags: ['Inventory'],
        summary: 'Get one inventory record',
        parameters: [idParam],
        responses: {
          '200': {
            description: 'The record',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/InventoryItem' } } },
          },
          '404': errorResponse('Record not found'),
        },
      },
      put: {
        tags: ['Inventory'],
        summary: 'Update an inventory record',
        description: 'Replaces name, quantity, price and location. The SKU cannot be changed.',
        parameters: [idParam],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/UpdateInventoryRequest' } } },
        },
        responses: {
          '200': {
            description: 'Record updated',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/InventoryItem' } } },
          },
          '400': errorResponse('Validation failed'),
          '404': errorResponse('Record not found'),
        },
      },
      delete: {
        tags: ['Inventory'],
        summary: 'Delete an inventory record',
        parameters: [idParam],
        responses: { '204': { description: 'Record deleted' }, '404': errorResponse('Record not found') },
      },
    },
    '/health': {
      get: {
        tags: ['Health'],
        summary: 'Liveness check',
        responses: { '200': { description: 'Service is running' } },
      },
    },
  },
  components: {
    schemas: {
      InventoryItem: {
        type: 'object',
        properties: {
          id: { type: 'string', example: 'inv-001' },
          sku: { type: 'string', example: 'LAPTOP-15' },
          name: { type: 'string', example: 'Laptop 15 inch' },
          quantity: { type: 'integer', example: 25 },
          price: { type: 'number', example: 1199.99 },
          location: { type: 'string', example: 'Warehouse A' },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
        },
      },
      CreateInventoryRequest: {
        type: 'object',
        required: ['sku', 'name', 'quantity', 'price'],
        properties: {
          sku: { type: 'string', example: 'KEYBOARD-MX' },
          name: { type: 'string', example: 'Mechanical keyboard' },
          quantity: { type: 'integer', minimum: 0, example: 40 },
          price: { type: 'number', minimum: 0, example: 89.9 },
          location: { type: 'string', example: 'Warehouse A' },
        },
      },
      UpdateInventoryRequest: {
        type: 'object',
        required: ['name', 'quantity', 'price'],
        properties: {
          name: { type: 'string', example: 'Mechanical keyboard' },
          quantity: { type: 'integer', minimum: 0, example: 35 },
          price: { type: 'number', minimum: 0, example: 79.9 },
          location: { type: 'string', example: 'Warehouse B' },
        },
      },
      ErrorResponse: {
        type: 'object',
        properties: {
          timestamp: { type: 'string', format: 'date-time' },
          status: { type: 'integer', example: 404 },
          error: { type: 'string', example: 'Not Found' },
          message: { type: 'string', example: 'Inventory item not found: inv-999' },
          path: { type: 'string' },
          requestId: { type: 'string' },
        },
      },
    },
  },
};
