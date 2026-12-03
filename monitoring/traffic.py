"""Send held-out hotel bookings and measure the drift and accuracy of each batch."""

import argparse
import json
import os
from pathlib import Path
from time import sleep
from urllib.request import Request, urlopen
from uuid import UUID

import pandas as pd
import psycopg
from evidently.metrics import ClassificationQualityMetric, ColumnDriftMetric
from evidently.report import Report

from hotel_data import load_bookings, prepare_bookings

ROOT = Path(__file__).resolve().parents[1]
BATCH_SIZE = 64
KS_THRESHOLD = 0.05


def select_bookings(mode):
    _, _, test = prepare_bookings(load_bookings(ROOT / "data/raw/hotel_bookings.csv"))

    # Reserve a separate baseline from the same season for both traffic modes.
    reference = test.sample(n=256, random_state=69)
    pool = test.drop(index=reference.index)
    if mode == "drift":
        pool = pool.loc[pool.lead_time >= pool.lead_time.quantile(0.9)]
    return reference[["lead_time"]], pool.sample(n=BATCH_SIZE, random_state=67)


def send_bookings(batch):
    endpoint = os.getenv("API_URL", "http://api:8000").rstrip("/") + "/predict"
    fields = list(json.loads((ROOT / "examples/booking.json").read_text()))
    records = json.loads(batch[fields].to_json(orient="records"))
    outcomes = []
    for booking, label in zip(records, batch["is_canceled"], strict=True):
        request = Request(endpoint, json.dumps(booking).encode(),
                          headers={"Content-Type": "application/json"})
        with urlopen(request, timeout=30) as response:
            request_id = UUID(json.load(response)["request_id"])
        outcomes.append((int(label), request_id))
        sleep(0.15)
    return outcomes


def measure_batch(reference, logged):
    drift = ColumnDriftMetric("lead_time", stattest="ks", stattest_threshold=KS_THRESHOLD)
    Report(metrics=[drift]).run(reference_data=reference, current_data=logged[["lead_time"]])
    quality = ClassificationQualityMetric()
    Report(metrics=[quality]).run(reference_data=None, current_data=logged[["target", "prediction"]])
    result = drift.get_result()
    return bool(result.drift_detected), float(result.drift_score), float(quality.get_result().current.accuracy)


def record_batch(connection, mode, reference, outcomes):
    rows = []
    with connection.cursor() as cursor:

        # Read the inputs and decision actually recorded by the API for each request.
        for label, request_id in outcomes:
            cursor.execute("""
                UPDATE hotel_prediction_logs SET true_label = %s WHERE request_id = %s
                RETURNING (booking->>'lead_time')::integer, true_label, flag_for_follow_up::integer
            """, (label, request_id))
            row = cursor.fetchone()
            if row is None:
                raise ValueError(f"No prediction log for request {request_id}")
            rows.append(row)
        logged = pd.DataFrame(rows, columns=["lead_time", "target", "prediction"])
        detected, p_value, accuracy = measure_batch(reference, logged)
        cursor.execute("""
            INSERT INTO hotel_monitoring_batches (mode, sample_count, drift_detected, ks_p_value, accuracy)
            VALUES (%s, %s, %s, %s, %s)
        """, (mode, len(rows), detected, p_value, accuracy))
    return detected, p_value, accuracy


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("mode", choices=["init", "normal", "drift"])
    mode = parser.parse_args().mode
    dsn = os.environ["DATABASE_URL"].replace("postgresql+psycopg://", "postgresql://", 1)
    with psycopg.connect(dsn, connect_timeout=10) as connection:
        if mode == "init":
            connection.execute("""
                CREATE TABLE IF NOT EXISTS hotel_monitoring_batches (
                    id bigserial PRIMARY KEY,
                    recorded_at timestamptz NOT NULL DEFAULT statement_timestamp(),
                    mode text NOT NULL CHECK (mode IN ('normal', 'drift')),
                    sample_count integer NOT NULL,
                    drift_detected boolean NOT NULL,
                    ks_p_value double precision NOT NULL,
                    accuracy double precision NOT NULL
                )
            """)
            return
        reference, batch = select_bookings(mode)
        outcomes = send_bookings(batch)
        detected, p_value, accuracy = record_batch(connection, mode, reference, outcomes)
    print(f"{mode}: {len(batch)} bookings, drift={detected}, KS p={p_value:.3g}, accuracy={accuracy:.1%}")


if __name__ == "__main__":
    main()
