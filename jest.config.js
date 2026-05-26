// jest.config.js
module.exports = {
  testEnvironment: 'node',
  clearMocks: true,
  // Only run tests inside api-tests/
  testMatch: ['**/api-tests/**/*.test.js'],
  // Load .env before tests
  setupFiles: ['./api-tests/setup.js'],
  // Allow time for real HTTP calls (30 seconds)
  testTimeout: 30000,
  // Coverage config (optional)
  collectCoverage: false,
  coverageDirectory: 'coverage',
  // Show test results clearly
  verbose: false,
};
