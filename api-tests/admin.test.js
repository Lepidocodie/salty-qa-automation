// api-tests/admin.test.js
// Admin API Integration Tests
// Tests authorization control: ensures role-based access works correctly
// on admin-protected endpoints by sending real HTTP requests to API_BASE_URL.

'use strict';

const request = require('supertest');
const { generateTestToken, loginAndGetToken } = require('./helpers/auth.helper');

const API_BASE_URL = process.env.API_BASE_URL || 'http://localhost:3000';

// ─── Authorization Flow ───────────────────────────────────────────────────────
describe('Admin API — Authorization Checks', () => {
  it('should return 401 when no token is provided', async () => {
    const res = await request(API_BASE_URL).get('/api/admin/stats');
    expect(res.status).toBe(401);
  });

  it('should return 403 when accessed by a CUSTOMER role', async () => {
    const token = generateTestToken('user-1', 'CUSTOMER');
    const res = await request(API_BASE_URL)
      .get('/api/admin/stats')
      .set('Authorization', token);

    expect(res.status).toBe(403);
  });

  it('should return 403 when accessed by a SELLER role', async () => {
    const token = generateTestToken('seller-1', 'SELLER');
    const res = await request(API_BASE_URL)
      .get('/api/admin/stats')
      .set('Authorization', token);

    expect(res.status).toBe(403);
  });

  it('should return 200 when accessed by an ADMIN role', async () => {
    let token;

    try {
      // Prefer a real admin login
      token = await loginAndGetToken(
        process.env.TEST_ADMIN_EMAIL || 'admin@example.com',
        process.env.TEST_ADMIN_PASSWORD || 'admin123'
      );
    } catch {
      // Fallback: generate a local ADMIN token (requires JWT_SECRET to match backend)
      console.warn('[WARN] Admin login failed — using locally-signed token. Ensure JWT_SECRET matches.');
      token = generateTestToken('admin-1', 'ADMIN');
    }

    const res = await request(API_BASE_URL)
      .get('/api/admin/stats')
      .set('Authorization', token);

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('data');
  });
});

// ─── Admin User Management ────────────────────────────────────────────────────
describe('Admin API — User Management (GET /api/admin/users)', () => {
  let adminToken;

  beforeAll(async () => {
    try {
      adminToken = await loginAndGetToken(
        process.env.TEST_ADMIN_EMAIL || 'admin@example.com',
        process.env.TEST_ADMIN_PASSWORD || 'admin123'
      );
    } catch {
      adminToken = generateTestToken('admin-1', 'ADMIN');
    }
  });

  it('should return paginated user list for admin', async () => {
    const res = await request(API_BASE_URL)
      .get('/api/admin/users')
      .set('Authorization', adminToken);

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('data');
    expect(Array.isArray(res.body.data)).toBe(true);
  });

  it('should return 403 when non-admin tries to list users', async () => {
    const token = generateTestToken('user-2', 'CUSTOMER');
    const res = await request(API_BASE_URL)
      .get('/api/admin/users')
      .set('Authorization', token);

    expect(res.status).toBe(403);
  });
});
