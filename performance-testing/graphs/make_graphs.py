"""Generate performance graphs from actual k6 text result files."""

from pathlib import Path
import csv
import re

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

ROOT = Path(__file__).resolve().parents[2]
RESULTS_DIR = ROOT / "performance-testing" / "results"
GRAPHS_DIR = ROOT / "performance-testing" / "graphs"
GRAPHS_DIR.mkdir(parents=True, exist_ok=True)

CONDITIONS = [
    ("Baseline (1 VU)", RESULTS_DIR / "baseline-results.txt"),
    ("Expected Load (5 VU)", RESULTS_DIR / "load-results.txt"),
    ("Controlled Stress (10 VU)", RESULTS_DIR / "stress-results.txt"),
]
AFTER_PATH = RESULTS_DIR / "after-improvement-stress-results.txt"


def decode_text(path):
    data = path.read_bytes()
    for encoding in ("utf-8-sig", "utf-16", "cp1252"):
        text = data.decode(encoding, errors="ignore")
        if "http_req_duration" in text:
            return text
    return data.decode("utf-8", errors="ignore")


def to_ms(value, unit):
    number = float(value)
    if unit == "s":
        return number * 1000.0
    if unit == "ms":
        return number
    return number / 1000.0


def parse_results(path):
    if not path.exists():
        raise SystemExit(f"Result file not found: {path}")

    text = decode_text(path)

    duration = re.search(
        r"http_req_duration\.\.+\s*:\s*avg=([0-9.]+)(ms|s|µs|μs|us)"
        r".*?med=([0-9.]+)(ms|s|µs|μs|us)"
        r".*?p\(95\)=([0-9.]+)(ms|s|µs|μs|us)"
        r".*?p\(99\)=([0-9.]+)(ms|s|µs|μs|us)",
        text,
    )
    requests = re.search(r"http_reqs\.\.+\s*:\s*(\d+)\s+([0-9.]+)/s", text)
    failed = re.search(r"http_req_failed\.\.+\s*:\s*([0-9.]+)%\s+(\d+)\s+out of\s+(\d+)", text)
    checks = re.search(r"checks_succeeded\.\.+\s*:\s*([0-9.]+)%\s+(\d+)\s+out of\s+(\d+)", text)

    if not duration or not requests or not failed or not checks:
        raise SystemExit(f"Could not parse required k6 metrics from: {path}")

    return {
        "total_requests": int(requests.group(1)),
        "throughput_rps": float(requests.group(2)),
        "avg_ms": round(to_ms(duration.group(1), duration.group(2)), 2),
        "median_ms": round(to_ms(duration.group(3), duration.group(4)), 2),
        "p95_ms": round(to_ms(duration.group(5), duration.group(6)), 2),
        "p99_ms": round(to_ms(duration.group(7), duration.group(8)), 2),
        "error_rate_pct": float(failed.group(1)),
        "failed_requests": int(failed.group(2)),
        "checks_succeeded_pct": float(checks.group(1)),
    }


def add_labels(ax, bars, values, suffix=""):
    for bar, value in zip(bars, values):
        ax.text(
            bar.get_x() + bar.get_width() / 2,
            bar.get_height(),
            f"{value:.2f}{suffix}",
            ha="center",
            va="bottom",
            fontsize=9,
        )


rows = []
labels = []
for label, path in CONDITIONS:
    labels.append(label)
    rows.append(parse_results(path))

after_row = None
if AFTER_PATH.exists():
    after_row = parse_results(AFTER_PATH)
    labels.append("After Improvement (10 VU)")
    rows.append(after_row)

# summary.csv =========================================================
csv_path = RESULTS_DIR / "summary.csv"
fieldnames = [
    "condition",
    "total_requests",
    "failed_requests",
    "throughput_rps",
    "avg_ms",
    "median_ms",
    "p95_ms",
    "p99_ms",
    "error_rate_pct",
    "checks_succeeded_pct",
]

with csv_path.open("w", newline="", encoding="utf-8") as f:
    writer = csv.DictWriter(f, fieldnames=fieldnames)
    writer.writeheader()
    for label, row in zip(labels, rows):
        writer.writerow({"condition": label, **row})

# Graph 1: response time comparison ===================================
fig, ax = plt.subplots(figsize=(11, 6))
metrics = [
    ("avg_ms", "Average"),
    ("median_ms", "Median (p50)"),
    ("p95_ms", "p95"),
    ("p99_ms", "p99"),
]
x_positions = range(len(labels))
width = 0.18

for i, (key, metric_label) in enumerate(metrics):
    values = [row[key] for row in rows]
    bars = ax.bar(
        [x + (i - 1.5) * width for x in x_positions],
        values,
        width=width,
        label=metric_label,
    )
    add_labels(ax, bars, values)

ax.set_xticks(list(x_positions))
ax.set_xticklabels(labels)
ax.set_ylabel("Response time (ms)")
ax.set_title("EduStore API Response Time by Workload Condition")
ax.set_ylim(0, max(row["p99_ms"] for row in rows) * 1.22)
ax.grid(axis="y", alpha=0.3)
ax.legend()
fig.tight_layout()
fig.savefig(GRAPHS_DIR / "response-time-comparison.png", dpi=200)
plt.close(fig)

# Graph 2: throughput comparison ======================================
fig, ax = plt.subplots(figsize=(10, 6))
values = [row["throughput_rps"] for row in rows]
bars = ax.bar(labels, values, color="#2563eb")
add_labels(ax, bars, values, " req/s")
ax.set_ylabel("Throughput (requests/second)")
ax.set_title("EduStore API Throughput by Workload Condition")
ax.set_ylim(0, max(values) * 1.18)
ax.grid(axis="y", alpha=0.3)
fig.tight_layout()
fig.savefig(GRAPHS_DIR / "throughput-comparison.png", dpi=200)
plt.close(fig)

# Graph 3: error-rate comparison ======================================
fig, ax = plt.subplots(figsize=(10, 6))
values = [row["error_rate_pct"] for row in rows]
bars = ax.bar(labels, values, color="#dc2626")
add_labels(ax, bars, values, "%")
ax.set_ylabel("HTTP error rate (%)")
ax.set_title("EduStore API HTTP Error Rate by Workload Condition")
ax.set_ylim(0, max(0.5, max(values) * 1.25))
ax.grid(axis="y", alpha=0.3)
fig.tight_layout()
fig.savefig(GRAPHS_DIR / "error-rate-comparison.png", dpi=200)
plt.close(fig)

# Graph 4: before/after stress comparison =============================
if after_row is not None:
    before_row = rows[2]
    categories = ["Average", "Median (p50)", "p95", "p99"]
    keys = ["avg_ms", "median_ms", "p95_ms", "p99_ms"]
    before_values = [before_row[key] for key in keys]
    after_values = [after_row[key] for key in keys]

    fig, ax = plt.subplots(figsize=(10, 6))
    x_positions = range(len(categories))
    width = 0.36
    before_bars = ax.bar(
        [x - width / 2 for x in x_positions],
        before_values,
        width=width,
        label="Before improvement (10 VU)",
    )
    after_bars = ax.bar(
        [x + width / 2 for x in x_positions],
        after_values,
        width=width,
        label="After improvement (10 VU)",
    )
    add_labels(ax, before_bars, before_values)
    add_labels(ax, after_bars, after_values)
    ax.set_xticks(list(x_positions))
    ax.set_xticklabels(categories)
    ax.set_ylabel("Response time (ms)")
    ax.set_title("Stress Test Before and After Analytics Caching Improvement")
    ax.set_ylim(0, max(before_values + after_values) * 1.22)
    ax.grid(axis="y", alpha=0.3)
    ax.legend()
    fig.tight_layout()
    fig.savefig(GRAPHS_DIR / "before-after-stress-comparison.png", dpi=200)
    plt.close(fig)

print(f"Wrote {csv_path}")
for graph in sorted(GRAPHS_DIR.glob("*.png")):
    print(f"Wrote {graph}")
print("\nSummary:")
for label, row in zip(labels, rows):
    print(
        f"{label}: requests={row['total_requests']}, "
        f"throughput={row['throughput_rps']:.2f} req/s, "
        f"avg={row['avg_ms']:.2f} ms, p95={row['p95_ms']:.2f} ms, "
        f"errors={row['error_rate_pct']:.2f}%"
    )