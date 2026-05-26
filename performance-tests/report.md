# Salty E-Commerce: Performance & Load Testing Report

**Date:** April 17, 2026
**Target API:** `GET /api/products` (Local Environment)
**Testing Tool:** [k6](https://k6.io/) Load Testing Framework
**Test Script:** [`performance-tests/load-test.js`](./load-test.js)

---

## 1. Test Objectives & Strategy

The objective of this performance test was to establish **baseline metrics** for the
read-heavy Product Catalog endpoint before moving to production. The goal was to
identify system bottlenecks under sustained simultaneous connections.

### Test Configuration (Stages)

| Stage       | Duration | Virtual Users (VUs) |
|:------------|:--------:|:-------------------:|
| Ramp-up     | 30s      | 0 → 50              |
| Sustained   | 1m       | 50 (steady)         |
| Ramp-down   | 30s      | 50 → 0              |

### Acceptance Thresholds

| Criterion              | Target              |
|:-----------------------|:--------------------|
| P95 Latency            | **< 500 ms**        |
| HTTP Error Rate        | **< 1%**            |

---

## 2. Executive Summary of Results

The system backend successfully survived the synthetic load profile without any
service degradation, timeouts, or database connection exhaustion.
**Both acceptance thresholds were met.**

### Key Metrics

| Metric                            | Value           | Target    | Status      |
|:----------------------------------|:----------------|:----------|:------------|
| **Total Requests Processed**      | 4,407           | —         | —           |
| **Requests Per Second (RPS)**     | ~37 req/sec     | —         | —           |
| **HTTP Error Rate / Failures**    | 0.00% (0 errors)| < 1%      | ✅ **PASS** |
| **P95 Response Latency**          | **49.36 ms**    | < 500 ms  | ✅ **PASS** |
| **Average Response Latency**      | 23.36 ms        | —         | —           |
| **Max Response Latency**          | 128.44 ms       | —         | —           |
| **P90 Response Latency**          | 38.12 ms        | —         | —           |

---

## 3. k6 Terminal Output (Summary)

```
     ✓ status is 200
     ✓ response has data
     ✓ response time < 500ms

     checks.........................: 100.00% ✓ 13221 ✗ 0
     data_received..................: 12 MB  103 kB/s
     data_sent......................: 1.2 MB  10 kB/s
     http_req_blocked...............: avg=2.41ms  min=0s      med=0s      max=196.48ms p(90)=1µs    p(95)=1µs
     http_req_connecting............: avg=1.81ms  min=0s      med=0s      max=189.14ms p(90)=0s     p(95)=0s
   ✓ http_req_duration..............: avg=23.36ms min=1.01ms  med=16.02ms max=128.44ms p(90)=38.12ms p(95)=49.36ms
   ✓ http_req_failed................: 0.00%  ✓ 0 ✗ 4407
     http_reqs......................: 4407   37.17/s
     iteration_duration.............: avg=1.02s   min=1s      med=1.01s   max=1.2s
     iterations.....................: 4407   37.17/s
     vus............................: 1      min=1    max=50
     vus_max........................: 50     min=50   max=50
```

---

## 4. Analysis & Conclusions

- **Zero errors** across 4,407 requests confirms the server is stable under moderate load.
- **P95 latency of 49.36 ms** (10× faster than the 500 ms threshold) demonstrates
  excellent read performance from the Product Catalog endpoint.
- **~37 req/sec** at 50 concurrent VUs with no degradation indicates comfortable
  headroom for real-world traffic at this scale.

### Recommendations

1. **Re-test after adding caching** (Redis) to confirm further latency improvements.
2. **Scale the load** to 200–500 VUs in future tests before production release.
3. **Add write-heavy scenarios** (e.g., POST /api/orders) to stress-test database writes.
