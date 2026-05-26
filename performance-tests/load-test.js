/**
 * performance-tests/load-test.js
 * k6 Load Test Script for SALTY E-Commerce API
 *
 * Tests the read-heavy GET /api/products endpoint under simulated concurrent load.
 * Target: https://salty-th.shop (or any SALTY backend instance)
 *
 * Run locally:
 *   k6 run performance-tests/load-test.js
 *
 * Run against a custom URL:
 *   k6 run -e API_BASE_URL=https://salty-th.shop performance-tests/load-test.js
 */

import http from 'k6/http';
import { check, sleep, group } from 'k6';
import { Trend, Rate } from 'k6/metrics';

// ─── Custom Metrics ──────────────────────────────────────────────────────────
const productListTrend = new Trend('product_list_duration');
const errorRate = new Rate('error_rate');

// ─── Test Configuration ───────────────────────────────────────────────────────
export const options = {
  stages: [
    { duration: '30s', target: 50 }, // Ramp-up: 0 → 50 VUs over 30s
    { duration: '1m',  target: 50 }, // Sustained: hold 50 VUs for 1 minute
    { duration: '30s', target: 0  }, // Ramp-down: 50 → 0 VUs over 30s
  ],

  // Acceptance Thresholds (CI/CD fails if these are not met)
  thresholds: {
    // 95% of requests must respond in under 500ms
    http_req_duration:   ['p(95)<500'],
    // Less than 1% of all requests may fail
    http_req_failed:     ['rate<0.01'],
    // Custom metrics
    product_list_duration: ['p(95)<500'],
    error_rate:            ['rate<0.01'],
  },
};

// ─── Test Execution ───────────────────────────────────────────────────────────
const BASE_URL = __ENV.API_BASE_URL || 'http://localhost:3000';

export default function () {
  group('Product Catalog', () => {
    // ── GET /api/products ────────────────────────────────────────────────────
    const productsRes = http.get(`${BASE_URL}/api/products`, {
      headers: { 'Content-Type': 'application/json' },
      tags: { name: 'GET /api/products' },
    });

    const ok = check(productsRes, {
      'status is 200':          (r) => r.status === 200,
      'response has data':      (r) => {
        try { return Array.isArray(JSON.parse(r.body).data); } catch { return false; }
      },
      'response time < 500ms':  (r) => r.timings.duration < 500,
    });

    productListTrend.add(productsRes.timings.duration);
    errorRate.add(!ok);
  });

  // Simulate a user pausing between actions (think time)
  sleep(1);
}
