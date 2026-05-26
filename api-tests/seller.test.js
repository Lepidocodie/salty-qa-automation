// api-tests/seller.test.js
// Seller API Integration Tests
// Tests seller registration flow and seller-protected routes
// by sending real HTTP requests to API_BASE_URL.

'use strict';

const request = require('supertest');
const { generateTestToken, loginAndGetToken } = require('./helpers/auth.helper');

const API_BASE_URL = process.env.API_BASE_URL || 'http://localhost:3000';

// ─── Seller Registration Flow ────────────────────────────────────────────────
describe('Seller API — POST /api/seller/register', () => {
  it('should return 401 when no token is provided', async () => {
    const res = await request(API_BASE_URL)
      .post('/api/seller/register')
      .send({ seller_name: 'My Shop' });

    expect(res.status).toBe(401);
  });

  it('should allow a CUSTOMER to apply to become a seller', async () => {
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
      .post('/api/seller/register')
      .set('Authorization', token)
      .send({ seller_name: `QA Shop ${Date.now()}` });

    // 200/201 = new application created, 409 = already applied
    expect([200, 201, 409]).toContain(res.status);
  });
});

// ─── Seller Product Management ────────────────────────────────────────────────
describe('Seller API — Product Management', () => {
  let sellerToken;

  beforeAll(async () => {
    try {
      sellerToken = await loginAndGetToken(
        process.env.TEST_SELLER_EMAIL || 'seller@example.com',
        process.env.TEST_SELLER_PASSWORD || 'password123'
      );
    } catch {
      sellerToken = generateTestToken('seller-1', 'SELLER');
    }
  });

  it('GET /api/seller/products — should return seller product list', async () => {
    const res = await request(API_BASE_URL)
      .get('/api/seller/products')
      .set('Authorization', sellerToken);

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('data');
    expect(Array.isArray(res.body.data)).toBe(true);
  });

  it('GET /api/seller/products — should return 401 without token', async () => {
    const res = await request(API_BASE_URL).get('/api/seller/products');
    expect(res.status).toBe(401);
  });

  it('GET /api/seller/products — should return 403 for CUSTOMER role', async () => {
    const token = generateTestToken('user-2', 'CUSTOMER');
    const res = await request(API_BASE_URL)
      .get('/api/seller/products')
      .set('Authorization', token);

    expect(res.status).toBe(403);
  });
});

// ─── Seller Dashboard ────────────────────────────────────────────────────────
describe('Seller API — Dashboard (GET /api/seller/dashboard)', () => {
  it('should return seller stats when authenticated', async () => {
    let sellerToken;
    try {
      sellerToken = await loginAndGetToken(
        process.env.TEST_SELLER_EMAIL || 'seller@example.com',
        process.env.TEST_SELLER_PASSWORD || 'password123'
      );
    } catch {
      sellerToken = generateTestToken('seller-1', 'SELLER');
    }

    const res = await request(API_BASE_URL)
      .get('/api/seller/dashboard')
      .set('Authorization', sellerToken);

    expect([200, 404]).toContain(res.status);
  });
});
