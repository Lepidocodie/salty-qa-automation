// api-tests/setup.js
// Load environment variables from .env before any test runs
require('dotenv').config();

// Set NODE_ENV to test
process.env.NODE_ENV = 'test';

// Validate required environment variables
if (!process.env.API_BASE_URL) {
  console.warn(
    '[WARN] API_BASE_URL is not set. Defaulting to http://localhost:3000\n' +
    '       Copy .env.example to .env and configure your environment.'
  );
  process.env.API_BASE_URL = 'http://localhost:3000';
}
