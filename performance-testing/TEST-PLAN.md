# EduStore Connect AI - Performance and Stress Test Plan

## Objective
Evaluate performance, responsiveness, reliability, and recovery of the integrated EduStore workflow under baseline, expected load, and controlled stress conditions using Grafana k6.

## System under test
Integrated workflow: search products, compare prices for product 1, and retrieve the AI analytics summary.

Endpoints:
- GET /api/products?search=Ballpen
- GET /api/products/1/prices
- GET /api/analytics/summary

Expected business response: HTTP 200, valid JSON, at least one search result, price data present, and analytics KPI revenue present.

## Testing environment
| Item | Value |
|---|---|
| Application name | EduStore Connect AI (EduStore) |
| Application version at test start | f0c5dea - Cleanup: Remove unused machine_learning placeholder folder |
| Operating system | Microsoft Windows 11 Home Single Language, version 10.0.26300 |
| Processor | Intel(R) Core(TM) 5 210H |
| RAM | 15.71 GB |
| Web server | Express development server with nodemon on port 5000 |
| Runtime | Node.js v24.21.0, npm 11.19.0 |
| Framework | Express backend; React and Vite frontend |
| Database | MariaDB 10.4.32 through XAMPP, database edustore_db, port 3306 |
| Dataset size | stores 4, products 10, listings 33, sales_history rows 2827 |
| Testing tool | Grafana k6 v2.4.0, windows/amd64, C:/Program Files/k6/k6.exe |
| Testing URL | http://localhost:5000 |
| External dependency | OpenStreetMap is used only by the browser frontend and is excluded from k6 API load. Analytics JSON is a local generated file. |
| Load generator location | Same Windows computer as backend and MariaDB. This is a limitation because all components compete for CPU and memory. |
| Date of testing | 2026-12-10. Exact local timestamps are recorded in the k6 result files. |

## Tool justification summary
k6 was selected because it is script-based and reproducible, supports virtual users and duration, provides percentile response times, checks business assertions, and can enforce thresholds. The executable script is stored in performance-testing/performance-test.js.

## Performance acceptance criteria
| Metric | Target |
|---|---|
| Average response time | Below 1000 ms |
| p95 response time | Below 1500 ms |
| HTTP error rate | Below 1 percent |
| Business correctness checks | Above 99 percent |
| Expected workload | 5 virtual users |
| Recovery | A 1-VU smoke test passes after stress and /api/health reports database connected |

## Workload conditions
| Condition | Virtual users | Duration | Think time | Purpose |
|---|---:|---:|---:|---|
| Smoke | 1 | 10s | 1s | Verify correctness before measured tests |
| Baseline | 1 | 60s | 1s | Reference performance |
| Expected load | 5 | 60s | 1s | Expected operating condition |
| Controlled stress | 10 | 60s | 1s | Beyond expected load within approved limit |
| Recovery | 1 | 10s | 1s | Verify return to normal operation |

Maximum approved workload for this laboratory: 10 virtual users. The script guard allows up to 20, but 20 was not used.

## Safety and stopping conditions
Stop if the backend crashes, MariaDB connection errors appear, the computer becomes unusable, requests repeatedly time out, or the HTTP failure rate exceeds the abort threshold. Wait between runs and check /api/health.

## Recovery procedure
Wait 30 to 60 seconds after stress, check /api/health, then run the 1-VU recovery smoke test and record its result in PERFORMANCE-REPORT.md.
