"""Exercise both traffic modes against the running Compose stack and capture Grafana."""
import base64
import os
import subprocess
import time
from pathlib import Path

from playwright.sync_api import Error as BrowserError
from playwright.sync_api import sync_playwright

GRAFANA = "http://localhost:3000"
PROMETHEUS = "http://localhost:9090"
DASHBOARD = "/d/hotel-monitoring/hotel-booking-monitoring?kiosk&from=now-15m&to=now"
ALERT = "Booking lead time drift"


def run_batch(mode):
    subprocess.run(["docker", "compose", "run", "--rm", "--no-deps", "simulator", mode], check=True)
    sql = "SELECT mode, drift_detected, accuracy, sample_count FROM hotel_monitoring_batches ORDER BY id DESC LIMIT 1"
    row = subprocess.check_output(
        ["docker", "compose", "exec", "-T", "postgres", "psql", "-U", "mlops", "-d", "mlops", "-At", "-c", sql],
        text=True,
    ).strip()
    saved_mode, drift, accuracy, sample_count = row.split("|")
    assert saved_mode == mode and drift == ("t" if mode == "drift" else "f"), row
    assert 0 <= float(accuracy) <= 1 and int(sample_count) > 0, row
    print(f"PostgreSQL batch: {row}", flush=True)
    return int(sample_count)


def wait_for_metrics(request, auth, expected_state, request_count):
    deadline = time.monotonic() + 150
    while time.monotonic() < deadline:
        rules = request.get(f"{GRAFANA}/api/prometheus/grafana/api/v1/rules", headers=auth)
        assert rules.ok, f"Grafana rules API: {rules.status} {rules.text()[:200]}"
        groups = rules.json()["data"]["groups"]
        rule = next((r for g in groups for r in g["rules"] if r["name"] == ALERT), {})
        query = request.get(
            f"{PROMETHEUS}/api/v1/query",
            params={"query": 'sum(http_requests_total{path="/predict",status="200"})'},
        )
        assert query.ok, f"Prometheus: {query.status} {query.text()[:200]}"
        results = query.json()["data"]["result"]
        scraped = float(results[0]["value"][1]) if results else 0
        if rule.get("state") == expected_state and rule.get("health") == "ok" and scraped >= request_count:
            print(f"Prometheus recorded {scraped:g} predictions; Grafana rule is {expected_state}", flush=True)
            return
        time.sleep(3)
    raise TimeoutError(f"Expected {expected_state}, got {rule}; scraped {scraped}/{request_count} requests")


def main():
    output = Path("monitoring-evidence")
    output.mkdir(exist_ok=True)
    password = os.environ["GRAFANA_ADMIN_PASSWORD"]
    encoded = base64.b64encode(f"admin:{password}".encode()).decode()
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch()
        page = browser.new_page(viewport={"width": 1500, "height": 1000}, device_scale_factor=1)
        login = page.request.post(f"{GRAFANA}/login", data={"user": "admin", "password": password})
        assert login.ok, f"Grafana login failed: HTTP {login.status}"
        user = page.request.get(GRAFANA + "/api/user")
        assert user.ok and user.json().get("login") == "admin", "Browser login did not establish a session"
        dashboard = page.request.get(GRAFANA + "/api/dashboards/uid/hotel-monitoring")
        assert dashboard.ok, f"Dashboard provisioning failed: HTTP {dashboard.status}"
        page.on("pageerror", lambda error: print(f"Grafana browser error: {error}", flush=True))
        count = 0
        capture_errors = []
        for mode, state, panel_value in [("normal", "inactive", "No drift"), ("drift", "firing", "Drift detected")]:
            count += run_batch(mode)
            wait_for_metrics(page.request, {"Authorization": f"Basic {encoded}"}, state, count)
            page.goto(GRAFANA + DASHBOARD)
            try:
                page.get_by_text(panel_value, exact=True).filter(visible=True).first.wait_for(timeout=35000)
                if mode == "drift":
                    page.get_by_text(ALERT, exact=False).filter(visible=True).first.wait_for(timeout=35000)
                page.screenshot(path=output / f"{mode}.png")
            except BrowserError as error:
                print(f"Dashboard at {page.url}: {page.locator('body').inner_text()[:2800]}", flush=True)
                page.screenshot(path=output / f"debug-{mode}.png")
                capture_errors.append(f"{mode}: {error}")
        if capture_errors:
            raise AssertionError("\n".join(capture_errors))
        browser.close()


if __name__ == "__main__":
    main()
