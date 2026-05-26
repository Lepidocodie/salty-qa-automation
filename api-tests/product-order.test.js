// api-tests/product-order.test.js
// Product & Order API Integration Tests
// Tests the public product catalog and authenticated order endpoints
// by sending real HTTP requests to API_BASE_URL.

'use strict';

const request = require('supertest');
const { generateTestToken, loginAndGetToken } = require('./helpers/auth.helper');

const API_BASE_URL = process.env.API_BASE_URL || 'http://localhost:3000';

// ─── Product Catalog (Public) ─────────────────────────────────────────────────
describe('Product API — GET /api/products', () => {
  it('should return a product list with status 200', async () => {
    const res = await request(API_BASE_URL).get('/api/products');

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('data');
    expect(Array.isArray(res.body.data)).toBe(true);
  });

  it('should return products with expected fields', async () => {
    const res = await request(API_BASE_URL).get('/api/products');

    expect(res.status).toBe(200);
    if (res.body.data.length > 0) {
      const product = res.body.data[0];
      // Validate essential product fields exist
      expect(product).toHaveProperty('id');
      expect(product).toHaveProperty('name');
    }
  });

  it('should support pagination with ?page and ?limit', async () => {
    const res = await request(API_BASE_URL).get('/api/products?page=1&limit=5');

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
    // Should not exceed requested limit
    expect(res.body.data.length).toBeLessThanOrEqual(5);
  });
});

// ─── Product Detail ───────────────────────────────────────────────────────────
describe('Product API — GET /api/products/:id', () => {
  it('should return 404 for a non-existent product ID', async () => {
    const res = await request(API_BASE_URL).get('/api/products/999999999');
    expect(res.status).toBe(404);
  });

  it('should return product details for a valid ID', async () => {
    // First, fetch the product list to get a real ID
    const listRes = await request(API_BASE_URL).get('/api/products?limit=1');
    if (!listRes.body.data || listRes.body.data.length === 0) {
      console.warn('[SKIP] No products found — skipping product detail test');
      return;
    }

    const productId = listRes.body.data[0].id;
    const res = await request(API_BASE_URL).get(`/api/products/${productId}`);

    expect(res.status).toBe(200);
    expect(res.body.data).toHaveProperty('id', productId);
  });
});

// ─── Order Management (Authenticated) ────────────────────────────────────────
describe('Order API — GET /api/orders', () => {
  it('should return 401 when no token is provided', async () => {
    const res = await request(API_BASE_URL).get('/api/orders');
    expect(res.status).toBe(401);
  });

  it('should return order history for an authenticated user', async () => {
    let token;
    try {
      token = await loginAndGetToken(
        process.env.TEST_USER_EMAIL || 'testuser@example.com',
        process.env.TEST_USER_PASSWORD || 'password123'
      );
    } catch {
      token = generateTestToken('user-1', 'CUSTOMER');
    }

    const res = await request(API_BASE_URL)
      .get('/api/orders')
      .set('Authorization', token);

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('data');
    expect(Array.isArray(res.body.data)).toBe(true);
  });
});

// ─── Cart Operations ──────────────────────────────────────────────────────────
describe('Cart API — GET /api/cart', () => {
  it('should return 401 without authentication', async () => {
    const res = await request(API_BASE_URL).get('/api/cart');
    expect(res.status).toBe(401);
  });

  it('should return cart for authenticated user', async () => {
    let token;
    try {
      token = await loginAndGetToken(
        process.env.TEST_USER_EMAIL || 'testuser@example.com',
        process.env.TEST_USER_PASSWORD || 'password123'
      );
    } catch {
      token = generateTestToken('user-1', 'CUSTOMER');
    }

    const res = await request(API_BASE_URL)
      .get('/api/cart')
      .set('Authorization', token);

    expect([200, 404]).toContain(res.status);
  });
});
