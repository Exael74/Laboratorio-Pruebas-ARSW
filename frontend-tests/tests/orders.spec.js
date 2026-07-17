import { test, expect } from '@playwright/test';

const API_BASE = 'http://localhost:8080';

test.describe('Orders API - E2E Tests', () => {

  test('usuario puede crear un pedido exitosamente', async ({ request }) => {
    const response = await request.post(`${API_BASE}/orders`, {
      data: {
        customerId: 'CUS-01',
        total: 120000,
      },
    });

    expect(response.status()).toBe(201);

    const body = await response.json();
    expect(body).toHaveProperty('id');
    expect(body.customerId).toBe('CUS-01');
    expect(body.total).toBe(120000);
    expect(body.status).toBe('CREATED');
    expect(body).toHaveProperty('createdAt');
  });

  test('muestra error si el total es inválido (negativo)', async ({ request }) => {
    const response = await request.post(`${API_BASE}/orders`, {
      data: {
        customerId: 'CUS-01',
        total: -10,
      },
    });

    expect(response.status()).toBe(400);
  });

  test('muestra error si el customerId está vacío', async ({ request }) => {
    const response = await request.post(`${API_BASE}/orders`, {
      data: {
        customerId: '',
        total: 100000,
      },
    });

    expect(response.status()).toBe(400);
  });

  test('usuario puede consultar un pedido por ID', async ({ request }) => {
    const createResponse = await request.post(`${API_BASE}/orders`, {
      data: {
        customerId: 'CUS-02',
        total: 50000,
      },
    });
    expect(createResponse.status()).toBe(201);
    const created = await createResponse.json();

    const getResponse = await request.get(`${API_BASE}/orders/${created.id}`);
    expect(getResponse.status()).toBe(200);

    const found = await getResponse.json();
    expect(found.id).toBe(created.id);
    expect(found.customerId).toBe('CUS-02');
    expect(found.total).toBe(50000);
    expect(found.status).toBe('CREATED');
  });

  test('retorna error al consultar un pedido inexistente', async ({ request }) => {
    const response = await request.get(`${API_BASE}/orders/ORD-NONEXISTENT`);
    expect(response.status()).toBe(400);
  });

  test('rechaza pedido que excede el valor máximo permitido', async ({ request }) => {
    const response = await request.post(`${API_BASE}/orders`, {
      data: {
        customerId: 'CUS-01',
        total: 6_000_000,
      },
    });

    expect(response.status()).toBe(400);
  });
});
