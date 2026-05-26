// api-tests/helpers/auth.helper.js
'use strict';

const request = require('supertest');
const jwt = require('jsonwebtoken');

const API_BASE_URL = process.env.API_BASE_URL || 'http://localhost:3000';

/**
 * Log in to the SALTY API and return a Bearer token.
 * Use this for tests that require a real, authenticated session.
 *
 * @param {string} email
 * @param {string} password
 * @returns {Promise<string>} Bearer token string (e.g. "Bearer eyJ...")
 */
async function loginAndGetToken(email, password) {
  const res = await request(API_BASE_URL)
    .post('/api/auth/login')
    .send({ email, password });

  if (res.status !== 200) {
    throw new Error(
      `loginAndGetToken failed: status=${res.status} body=${JSON.stringify(res.body)}`
    );
  }

  // Handle both { token } and { data: { token } } response shapes
  const token = res.body.token || (res.body.data && res.body.data.token);
  if (!token) {
    throw new Error(`loginAndGetToken: no token found in response: ${JSON.stringify(res.body)}`);
  }

  return `Bearer ${token}`;
}

/**
 * Generate a signed JWT locally without calling the API.
 * Useful for testing authorization middleware (403 / role checks) where
 * you need a structurally valid token but don't need the backend to issue it.
 *
 * @param {string} userId - Mock User ID
 * @param {string} role   - e.g. 'CUSTOMER' | 'SELLER' | 'ADMIN'
 * @returns {string} Bearer token string
 */
function generateTestToken(userId = 'mock-user-id', role = 'CUSTOMER') {
  const secret = process.env.JWT_SECRET || 'test_secret_key_for_jwt_signing';
  return 'Bearer ' + jwt.sign({ userId, role }, secret, { expiresIn: '1d' });
}

module.exports = { loginAndGetToken, generateTestToken };
