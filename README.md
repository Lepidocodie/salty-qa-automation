<p align="center">
  <img src="https://img.shields.io/badge/QA%20Automation-SALTY%20E--Commerce-00DC82?style=for-the-badge&logo=testinglibrary&logoColor=white" alt="QA Automation" />
</p>

<h1 align="center">🧪 SALTY QA Automation Suite</h1>

<p align="center">
  Automated <b>API Integration</b> and <b>Load Testing</b> repository for the
  <a href="https://github.com/Lepidocodie/SALTY-FullStack">SALTY E-Commerce Platform</a>.
  <br/>
  Tests fire real HTTP requests against the deployed API — no mocks, no local source code required.
</p>

<p align="center">
  <img src="https://img.shields.io/github/actions/workflow/status/Lepidocodie/salty-qa-automation/test.yml?branch=main&style=for-the-badge&label=CI%20Tests&logo=githubactions&logoColor=white" alt="CI Status" />
  <img src="https://img.shields.io/badge/Jest-29.x-C21325?style=for-the-badge&logo=jest&logoColor=white" alt="Jest" />
  <img src="https://img.shields.io/badge/Supertest-6.x-6DB33F?style=for-the-badge" alt="Supertest" />
  <img src="https://img.shields.io/badge/k6-Load%20Testing-7D64FF?style=for-the-badge&logo=k6&logoColor=white" alt="k6" />
  <img src="https://img.shields.io/badge/Node.js-20.x-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Node.js" />
</p>

---

## 📑 Table of Contents

- [Overview](#-overview)
- [Architecture](#-architecture)
- [Test Strategy](#-test-strategy)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
- [Environment Variables](#-environment-variables)
- [Running Tests](#-running-tests)
- [Performance Report](#-performance-report)
- [CI/CD Pipeline](#-cicd-pipeline)

---

## 🔍 Overview

This repository contains the **standalone QA automation suite** for [SALTY](https://github.com/Lepidocodie/SALTY-FullStack), a full-stack multi-role e-commerce marketplace (Nuxt 4 + Express 5 + Prisma + Docker).

**Key design decision:** All tests fire **real HTTP requests** against a running server instance (`API_BASE_URL`). There is no local source code, no database mocks, and no in-process app bootstrapping — making this suite runnable against any environment (local, staging, or production).

**Live API target:** [`https://salty-th.shop`](https://salty-th.shop)

---

## 🏗 Architecture

```
┌──────────────────────────────────────────────────────────────┐
│                  salty-qa-automation (this repo)             │
│                                                              │
│   api-tests/          performance-tests/                     │
│   ├── auth.test.js    └── load-test.js (k6)                  │
│   ├── admin.test.js                                          │
│   ├── seller.test.js                                         │
│   └── product-order.test.js                                  │
│                                                              │
│   All tests fire HTTP requests via supertest ──────────────► │
└───────────────────────────────┬──────────────────────────────┘
                                │  Real HTTP Requests
                                │  (API_BASE_URL)
                                ▼
          ┌───────────────────────────────────────┐
          │       SALTY Express 5 Backend         │
          │  https://salty-th.shop  (Port 3000)   │
          └───────────────────────────────────────┘
```

> **vs. the original SALTY-FullStack repo:** Unit tests there use mocks and run inside the application process. This repo uses the external HTTP interface — making it suitable for testing against deployed environments and as a standalone portfolio project.

---

## 🎯 Test Strategy

| Layer | Tool | Coverage | Location |
|:------|:-----|:---------|:---------|
| **API Integration Testing** | Jest + Supertest | Auth, Admin, Seller, Product, Order flows | `api-tests/` |
| **Load & Performance Testing** | k6 | Product Catalog endpoint under 50 concurrent users | `performance-tests/` |

### What We Test

| Domain | Scenarios |
|:-------|:----------|
| **Authentication** | Register (201/409/400), Login (200/401/400), Logout |
| **Authorization** | Role-Based Access Control — 401 (no token), 403 (wrong role), 200 (correct role) |
| **Admin Panel** | Dashboard stats, User management — ADMIN-only access |
| **Seller Portal** | Seller registration, Product list, Dashboard — SELLER-only access |
| **Product Catalog** | Product list (pagination), Product detail (valid ID / 404) |
| **Orders & Cart** | Order history, Cart retrieval — authenticated user access |
| **Load Resilience** | 50 concurrent VUs × 2 minutes — P95 < 500ms, Error Rate < 1% |

---

## 📁 Project Structure

```
salty-qa-automation/
├── api-tests/                        # Jest + Supertest integration tests
│   ├── setup.js                      # Loads .env, sets NODE_ENV=test
│   ├── helpers/
│   │   └── auth.helper.js            # loginAndGetToken() + generateTestToken()
│   ├── auth.test.js                  # POST /api/auth/* tests
│   ├── admin.test.js                 # Admin route + RBAC tests
│   ├── seller.test.js                # Seller route + RBAC tests
│   └── product-order.test.js         # Products, Orders, Cart tests
├── performance-tests/                # k6 load testing
│   ├── load-test.js                  # k6 script (50 VUs, 2-min sustained)
│   └── report.md                     # Load test results & analysis
├── .github/
│   └── workflows/
│       └── test.yml                  # GitHub Actions CI/CD pipeline
├── .env.example                      # Required environment variables template
├── .gitignore
├── jest.config.js                    # Jest configuration
└── package.json
```

---

## 🚀 Getting Started

### Prerequisites

| Tool    | Version  | Purpose               |
|:--------|:---------|:----------------------|
| Node.js | ≥ 20.x   | Run Jest/Supertest    |
| npm     | ≥ 9.x    | Package manager       |
| k6      | ≥ 0.49.x | Run load tests        |

**Install k6:** [k6.io/docs/get-started/installation](https://k6.io/docs/get-started/installation/)

### Installation

```bash
# 1. Clone this repository
git clone https://github.com/Lepidocodie/salty-qa-automation.git
cd salty-qa-automation

# 2. Install dependencies
npm install

# 3. Configure environment
cp .env.example .env
# Edit .env — set API_BASE_URL and test credentials
```

---

## ⚙️ Environment Variables

Copy `.env.example` to `.env` and fill in the values:

| Variable             | Description                                      | Example                          |
|:---------------------|:-------------------------------------------------|:---------------------------------|
| `API_BASE_URL`       | Base URL of the SALTY backend                   | `https://salty-th.shop`          |
| `TEST_USER_EMAIL`    | Email of a Customer test account                | `testuser@example.com`           |
| `TEST_USER_PASSWORD` | Password of the Customer test account           | `password123`                    |
| `TEST_ADMIN_EMAIL`   | Email of an Admin test account                  | `admin@example.com`              |
| `TEST_ADMIN_PASSWORD`| Password of the Admin test account              | `admin123`                       |
| `TEST_SELLER_EMAIL`  | Email of a Seller test account                  | `seller@example.com`             |
| `TEST_SELLER_PASSWORD`| Password of the Seller test account            | `password123`                    |
| `JWT_SECRET`         | JWT secret (must match backend — for RBAC tests)| `your_jwt_secret_here`           |

> **Note:** For GitHub Actions, add these as **Repository Secrets** under `Settings → Secrets and variables → Actions`.

---

## 🧪 Running Tests

### API Integration Tests

```bash
# Run all API tests
npm run test:api

# Run with verbose output (see each test case)
npm run test:api:verbose

# Run with coverage report
npm run test:api:coverage
```

**Expected output (verbose):**

```
PASS api-tests/auth.test.js
  Auth API — POST /api/auth/register
    ✓ should register a new user and return 201 with user data (312ms)
    ✓ should return 409 when registering with a duplicate email (201ms)
    ✓ should return 400 when required fields are missing (89ms)
  Auth API — POST /api/auth/login
    ✓ should login successfully and return a token (245ms)
    ✓ should return 401 for invalid credentials (112ms)
    ✓ should return 400 when credentials are missing (78ms)

PASS api-tests/admin.test.js
PASS api-tests/seller.test.js
PASS api-tests/product-order.test.js

Test Suites: 4 passed, 4 total
Tests:       18 passed, 18 total
```

### Load Test (k6)

```bash
# Run against local server
npm run test:load

# Run against production
k6 run -e API_BASE_URL=https://salty-th.shop performance-tests/load-test.js
```

---

## 📊 Performance Report

Results from the k6 load test against the **Product Catalog endpoint** (`GET /api/products`):

### Test Configuration

- **Ramp-up:** 0 → 50 Virtual Users over 30 seconds
- **Sustained:** 50 VUs for 1 minute
- **Ramp-down:** 50 → 0 VUs over 30 seconds
- **Total duration:** ~2 minutes

### Results Summary

| Metric | Value | Target | Status |
|:---|:---|:---|:---|
| **Total Requests** | 4,407 | — | — |
| **Throughput (RPS)** | ~37 req/sec | — | — |
| **Error Rate** | **0.00%** | < 1% | ✅ PASS |
| **P95 Response Latency** | **49.36 ms** | < 500 ms | ✅ PASS |
| **Average Latency** | 23.36 ms | — | — |
| **Max Latency** | 128.44 ms | — | — |

> **Conclusion:** The backend successfully handled 50 concurrent users with zero errors and a P95 latency of 49ms — **10× faster** than the 500ms acceptance threshold.

For the full analysis, see [`performance-tests/report.md`](./performance-tests/report.md).

---

## 🤖 CI/CD Pipeline

This repository includes a [GitHub Actions workflow](./.github/workflows/test.yml) that automatically runs tests on every push and pull request.

### Pipeline Flow

```
Push / PR → main
      │
      ├── Job 1: 🧪 API Integration Tests (always runs)
      │         npm ci → npm run test:api:verbose
      │         ↑ Required to pass before Job 2 starts
      │
      └── Job 2: 🚀 k6 Load Test (push to main only)
                k6 run performance-tests/load-test.js
```

### Secrets Required

Configure these in your GitHub repository under **Settings → Secrets and variables → Actions**:

| Secret | Description |
|:-------|:------------|
| `API_BASE_URL` | URL of the deployed SALTY backend |
| `TEST_USER_EMAIL` / `TEST_USER_PASSWORD` | Customer test account |
| `TEST_ADMIN_EMAIL` / `TEST_ADMIN_PASSWORD` | Admin test account |
| `TEST_SELLER_EMAIL` / `TEST_SELLER_PASSWORD` | Seller test account |
| `JWT_SECRET` | Must match the backend's JWT secret |

---

## 🔗 Related Repositories

- **[SALTY-FullStack](https://github.com/Lepidocodie/SALTY-FullStack)** — Main application (Nuxt 4 + Express 5 + Docker + AWS)
- **Live Demo:** [https://salty-th.shop](https://salty-th.shop)
