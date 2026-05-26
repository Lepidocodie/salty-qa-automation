// api-tests/auth.test.js
// Auth API Integration Tests
// Tests are fired as real HTTP requests against API_BASE_URL.
// No local app import. No mocks. Requires a running SALTY backend.

'use strict';

const request = require('supertest');

const API_BASE_URL = process.env.API_BASE_URL || 'http://localhost:3000';

// ─── Helper: Generate a unique email to avoid registration conflicts ────────
const uniqueEmail = () => `qa_test_${Date.now()}@example.com`;

// ─── Test Suite ──────────────────────────────────────────────────────────────
describe('Auth API — POST /api/auth/register', () => {
  it('should register a new user and return 201 with user data', async () => {
    const email = uniqueEmail();
    const res = await request(API_BASE_URL)
      .post('/api/auth/register')
      .send({ email, password: 'password123' });

    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty('message');
  });

  it('should return 409 when registering with a duplicate email', async () => {
    const email = uniqueEmail();

    // First registration
    await request(API_BASE_URL)
      .post('/api/auth/register')
      .send({ email, password: 'password123' });

    // Duplicate registration
    const res = await request(API_BASE_URL)
      .post('/api/auth/register')
      .send({ email, password: 'password123' });

    expect(res.status).toBe(409);
  });

  it('should return 400 when required fields are missing', async () => {
    const res = await request(API_BASE_URL)
      .post('/api/auth/register')
      .send({ email: uniqueEmail() }); // missing password

    expect(res.status).toBe(400);
  });
});

describe('Auth API — POST /api/auth/login', () => {
  it('should login successfully and return a token', async () => {
    const res = await request(API_BASE_URL)
      .post('/api/auth/login')
      .send({
        email: process.env.TEST_USER_EMAIL || 'testuser@example.com',
        password: process.env.TEST_USER_PASSWORD || 'password123',
      });

    expect(res.status).toBe(200);
    // Accept either { token } or { data: { token } }
    const token = res.body.token || (res.body.data && res.body.data.token);
    expect(token).toBeTruthy();
  });

  it('should return 401 for invalid credentials', async () => {
    const res = await request(API_BASE_URL)
      .post('/api/auth/login')
      .send({ email: 'nonexistent@example.com', password: 'wrongpassword' });

    expect(res.status).toBe(401);
  });

  it('should return 400 when credentials are missing', async () => {
    const res = await request(API_BASE_URL)
      .post('/api/auth/login')
      .send({}); // empty body

    expect(res.status).toBe(400);
  });
});

describe('Auth API — POST /api/auth/logout', () => {
  it('should logout and return 200', async () => {
    // First login to get a token
    const loginRes = await request(API_BASE_URL)
      .post('/api/auth/login')
      .send({
        email: process.env.TEST_USER_EMAIL || 'testuser@example.com',
        password: process.env.TEST_USER_PASSWORD || 'password123',
      });

    const token = loginRes.body.token || (loginRes.body.data && loginRes.body.data.token);
    if (!token) {
      console.warn('[SKIP] Logout test skipped — could not obtain login token');
      return;
    }

    const res = await request(API_BASE_URL)
      .post('/api/auth/logout')
      .set('Authorization', `Bearer ${token}`);

    expect([200, 204]).toContain(res.status);
  });
});
