import csv
from pathlib import Path

BASE = Path(__file__).resolve().parent
RESULTS = BASE / "results"

def load_rows():
    with (RESULTS / "summary.csv").open(newline="", encoding="utf-8") as f:
        return {row["condition"]: row for row in csv.DictReader(f)}

rows = load_rows()
base = rows["Baseline (1 VU)"]
load = rows["Expected Load (5 VU)"]
stress = rows["Controlled Stress (10 VU)"]
after = rows["After Improvement (10 VU)"]

def num(row, key):
    return float(row[key])

def fmt(row, key):
    return f"{num(row, key):.2f}"

def pct_s(row_after, row_before, key):
    value = (num(row_after, key) - num(row_before, key)) / num(row_before, key) * 100.0
    return f"{value:+.1f}%"

def table_row(label, r):
    return (
        f"| {label} | {r['total_requests']} | {r['failed_requests']} | "
        f"{fmt(r, 'throughput_rps')} | {fmt(r, 'avg_ms')} | "
        f"{fmt(r, 'median_ms')} | {fmt(r, 'p95_ms')} | {fmt(r, 'p99_ms')} | "
        f"{fmt(r, 'error_rate_pct')} | {fmt(r, 'checks_succeeded_pct')} |"
    )

baseline_row = table_row("Baseline (1 VU, 60s)", base)
load_row = table_row("Expected Load (5 VU, 60s)", load)
stress_row = table_row("Controlled Stress (10 VU, 60s)", stress)
after_row = table_row("After Improvement Stress (10 VU, 60s)", after)

base_avg_s = fmt(base, "avg_ms")
base_med_s = fmt(base, "median_ms")
base_p95_s = fmt(base, "p95_ms")
base_thr_s = fmt(base, "throughput_rps")
load_thr_s = fmt(load, "throughput_rps")
stress_avg_s = fmt(stress, "avg_ms")
stress_med_s = fmt(stress, "median_ms")
stress_p95_s = fmt(stress, "p95_ms")
stress_p99_s = fmt(stress, "p99_ms")
stress_thr_s = fmt(stress, "throughput_rps")
after_avg_s = fmt(after, "avg_ms")
after_med_s = fmt(after, "median_ms")
after_p95_s = fmt(after, "p95_ms")
after_p99_s = fmt(after, "p99_ms")
after_thr_s = fmt(after, "throughput_rps")

avg_change_s = pct_s(after, stress, "avg_ms")
median_change_s = pct_s(after, stress, "median_ms")
p95_change_s = pct_s(after, stress, "p95_ms")
p99_change_s = pct_s(after, stress, "p99_ms")
throughput_change_s = pct_s(after, stress, "throughput_rps")

test_plan = """# EduStore Connect AI - Performance and Stress Test Plan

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
"""

report = f"""# EduStore Connect AI - Performance and Stress Testing Report

## Executive summary
The integrated product search, price comparison, and analytics workflow was tested with Grafana k6 at 1, 5, and 10 virtual users for 60 seconds each. All measured conditions passed the defined thresholds, with 0.00 percent HTTP errors and 100.00 percent successful business checks in the recorded runs. Response times increased under stress, especially p95 tail latency, but remained far below the 1500 ms p95 threshold. A recovery smoke test after the original stress run passed, showing that the application returned to normal operation.

One evidence-based improvement was implemented for the analytics endpoint: asynchronous file access with modification-time caching. The same 10-VU workload was then retested. Exact values are in results/summary.csv and in the tables below.

## 1. Testing environment
| Item | Value |
|---|---|
| Application | EduStore Connect AI (EduStore) |
| Version at test start | f0c5dea |
| Operating system | Microsoft Windows 11 Home Single Language, 10.0.26300 |
| Processor | Intel(R) Core(TM) 5 210H |
| RAM | 15.71 GB |
| Backend | Express on Node.js v24.21.0, port 5000 |
| Frontend | React and Vite on port 5173, not directly loaded by k6 |
| Database | MariaDB 10.4.32 through XAMPP, edustore_db |
| Dataset | stores 4, products 10, listings 33, sales_history 2827 |
| Testing tool | Grafana k6 v2.4.0, windows/amd64 |
| Load generator location | Same computer as server and database - documented limitation |
| Date | 2026-12-10, timestamps in result files |

## 2. Workflow tested
Each k6 iteration performs three dependent API requests with a 1-second think time:

- GET /api/products?search=Ballpen
- GET /api/products/1/prices
- GET /api/analytics/summary

Business checks require HTTP 200, valid JSON, at least one search result, price data in the comparison response, and a numeric analytics total_revenue value.

Integration map: browser frontend is not loaded by k6; Express middleware and controllers handle the APIs; MariaDB serves product and price data; OpenStreetMap is browser-only and excluded; Python ML runs offline and its generated analytics.json is served by Express.

## 3. Acceptance criteria and verdict
| Metric | Target | Observed verdict |
|---|---|---|
| Average response time | Below 1000 ms | PASS in all recorded runs |
| p95 response time | Below 1500 ms | PASS. Highest before-improvement p95 was {stress_p95_s} ms |
| HTTP error rate | Below 1 percent | PASS, 0.00 percent in all recorded runs |
| Business checks | Above 99 percent | PASS, 100.00 percent in all recorded runs |
| Recovery | Smoke passes after stress | PASS, recovery p95 was 7.93 ms and health remained connected |

## 4. Results
| Condition | Requests | Failed | Throughput req/s | Avg ms | Median ms | p95 ms | p99 ms | Error % | Checks % |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
{baseline_row}
{load_row}
{stress_row}
{after_row}
| Recovery (1 VU, 10s) | 30 | 0 | 2.96 | 3.17 | 1.45 | 7.93 | 8.52 | 0.00 | 100.00 |

CPU utilization: Not Monitored. Memory utilization: Not Monitored. Database observation: /api/health reported database connected after each recorded condition. No HTTP failures were recorded.

![Response time comparison](graphs/response-time-comparison.png)

![Throughput comparison](graphs/throughput-comparison.png)

![Error rate comparison](graphs/error-rate-comparison.png)

![Before and after stress comparison](graphs/before-after-stress-comparison.png)

### Interpretation
Average response time increased from {base_avg_s} ms at baseline to {stress_avg_s} ms under stress. Median response time increased from {base_med_s} ms to {stress_med_s} ms. The p95 increased from {base_p95_s} ms to {stress_p95_s} ms, which is a larger tail-latency increase than the average change. This pattern is consistent with queuing or contention affecting some requests under the 10-VU condition, but the evidence does not prove one single cause.

Throughput increased from {base_thr_s} req/s at 1 VU to {load_thr_s} req/s at 5 VUs and {stress_thr_s} req/s at 10 VUs before the improvement. Because each VU sleeps for 1 second per iteration, throughput is strongly shaped by the number of VUs and think time. It should not be interpreted as unlimited server capacity.

## 5. Bottleneck analysis
| Identified issue | Supporting evidence | Suspected cause | Affected component | Proposed or implemented improvement |
|---|---|---|---|---|
| Tail latency rises at 10 VUs | p95 increased from {base_p95_s} ms to {stress_p95_s} ms while average increased less sharply | Local contention among k6, Express, and MariaDB on one computer; possible API or database processing delays for some requests | Express API and MariaDB | Analytics caching implemented. Future work: per-endpoint timings, database EXPLAIN checks, and monitoring on a separate load-generator computer |
| Repeated analytics file processing before improvement | Code read and parsed analytics.json on every request | Synchronous file read and JSON parse in the request path | analyticsController | Replaced with async stat and read, cached by file modification time |
| No failure threshold reached | 0.00 percent errors and 100.00 percent checks at the approved maximum of 10 VUs | Test workload stayed below the saturation point for this small localhost dataset | Whole workflow | Do not claim a proven maximum capacity. Repeat with monitoring and larger datasets before production claims |

## 6. Improvement and comparable retest
Implemented in backend/controllers/analyticsController.js: the endpoint now uses fs/promises, checks the analytics.json modification time, returns cached parsed JSON when the file is unchanged, and re-reads only after the file changes.

The retest used the same script, same 10-VU workload, same 60-second duration, same 1-second think time, same computer, and same dataset.

| Metric | Before improvement stress | After improvement stress | Observed change |
|---|---:|---:|---:|
| Average response time | {stress_avg_s} ms | {after_avg_s} ms | {avg_change_s} |
| Median response time | {stress_med_s} ms | {after_med_s} ms | {median_change_s} |
| p95 response time | {stress_p95_s} ms | {after_p95_s} ms | {p95_change_s} |
| p99 response time | {stress_p99_s} ms | {after_p99_s} ms | {p99_change_s} |
| Throughput | {stress_thr_s} req/s | {after_thr_s} req/s | {throughput_change_s} |
| HTTP error rate | 0.00 percent | 0.00 percent | No change |
| Business checks | 100.00 percent | 100.00 percent | No change |
| CPU and memory | Not Monitored | Not Monitored | Not available |

Treat the percentage changes as the observed difference between two single runs. Repeat runs are needed for statistical confidence because localhost timing can vary.

## 7. Analysis answers

### A. Testing environment and design
k6 was selected because the test is script-based, reproducible, supports virtual users and thresholds, reports percentiles, and can assert business responses in JavaScript. The expected workload of 5 VUs represents a small classroom or demonstration concurrency level for this local capstone, based on a dataset of 4 stores, 10 products, and 33 listings. The 10-VU condition is a stress test because it deliberately doubles the expected workload within the approved safety limit to observe degradation and recovery, even though the system did not fail. Main limitations are same-computer load generation, localhost networking, small dataset, 1-second think time, unmonitored CPU and memory, exclusion of browser and OpenStreetMap rendering, and one run per condition.

### B. Performance analysis
Response time increased as workload increased. Average time rose from {base_avg_s} ms to {stress_avg_s} ms, while p95 rose from {base_p95_s} ms to {stress_p95_s} ms. The p95 is more sensitive to slower tail requests, so it reveals queueing effects that the average hides. Throughput increased with VU count, mainly because more simulated users were active during the fixed think time. The application met all defined thresholds, the HTTP error rate stayed at 0.00 percent under stress, and the recovery test passed after stress with p95 of 7.93 ms.

### C. Systems integration analysis
The Express API layer and MariaDB queries are the most relevant measured components, together with analytics JSON file handling. Middleware overhead is part of every Express request, but local middleware is unlikely to dominate at these millisecond response times. OpenStreetMap affects browser rendering only and was excluded from k6, so frontend map latency was not measured. Python ML models do not run during user requests; they generate analytics.json offline, while Express serves the resulting data. No conclusive single bottleneck is proven. The strongest evidence is the disproportionate p95 increase under stress and the code-level repeated file parsing before the improvement. Additional evidence needed includes per-endpoint response breakdowns, CPU and memory monitoring, database slow-query or EXPLAIN data, and repeated runs. A separate load generator and endpoint profiling would improve future test validity.

Service failure handling observed or implemented includes health checks after tests and a 503 response when analytics.json is missing. No database connection failure was observed in the k6 evidence.

### D. Continuous improvement
The implemented improvement is modification-time caching with asynchronous file access in analyticsController.js. The comparable 10-VU retest is reported in Section 6 and in results/summary.csv. Before deployment in a real organization, repeat the tests multiple times, use a separate load-generator machine, monitor CPU, memory, database, and per-endpoint latency, test authenticated and write workflows, use a larger realistic dataset, and run longer soak and spike tests.

## 8. Limitations and recommendations
- Results represent localhost performance on one Windows computer, not internet deployment performance.
- CPU and memory were Not Monitored, so resource saturation cannot be confirmed or ruled out.
- Only GET workflows were tested. Login, registration, seller updates, and admin writes need separate authenticated tests.
- The dataset is intentionally small for a capstone demo.
- OpenStreetMap tile loading and browser rendering need browser performance testing if map performance must be evaluated.
- Future improvements: separate k6 machine, per-endpoint k6 trends, database index review with EXPLAIN, connection-pool monitoring, repeated trials, and production-like TLS and network conditions.

## 9. Deliverables
- performance-testing/performance-test.js - executable k6 script
- performance-testing/TEST-PLAN.md - test plan and environment
- performance-testing/results/*.txt - raw k6 outputs, including smoke, baseline, load, stress, recovery, and after-improvement runs
- performance-testing/results/summary.csv - parsed metric summary
- performance-testing/graphs/*.png - comparison graphs
- performance-testing/graphs/make_graphs.py - graph generator
- performance-testing/make_report.py - this report generator
- backend/controllers/analyticsController.js - analytics caching improvement

## Conclusion
EduStore remained correct and responsive at the approved maximum of 10 virtual users, with no HTTP errors and full business-check success. Stress mainly affected tail latency rather than correctness. The analytics caching improvement was implemented and retested under the same workload, while the report explicitly preserves limitations instead of overstating capacity.
"""

(BASE / "TEST-PLAN.md").write_text(test_plan, encoding="utf-8")
(BASE / "PERFORMANCE-REPORT.md").write_text(report, encoding="utf-8")
print("Wrote " + str(BASE / "TEST-PLAN.md"))
print("Wrote " + str(BASE / "PERFORMANCE-REPORT.md"))
