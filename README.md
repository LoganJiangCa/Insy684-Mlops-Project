# Hotel booking cancellation prediction · INSY 684

A hotel employee enters a reservation and sees its estimated chance of cancellation. The model uses information available at booking time. An unrounded probability **above 45%** flags the reservation for follow-up.

## What is ready

The prediction demo runs on `main`. In the Linux integration test, the booking form’s `/predict` route returned **12.6%** for the sample reservation, with **no follow-up**. The same route rejected an invalid booking with HTTP 422. [Core stack test](https://github.com/LoganJiangCa/Insy684-Mlops-Project/actions/runs/47005238758/job/143908466147)

| Completed on `main` | What works | Evidence |
| --- | --- | --- |
| Hotel training and model registry · Logan | Prefect trains the Extra Trees V2 and MLP V0 ensemble. MLflow records the runs and registers the fitted model. Test ROC AUC was **0.8040** on 17,088 held-out bookings. | [Flow](hotel_training_flow.py) · [Notebook](notebooks/hotel_cancellation_prediction_MLflow.ipynb) · [Dataset](data/README.md) |
| Tests and image publishing · Logan | Eight unit tests cover validation and model behavior. A Docker test trains and reloads the registered model. GitHub Actions publishes the training and API images to GitHub Container Registry (GHCR). | [Unit tests](https://github.com/LoganJiangCa/Insy684-Mlops-Project/actions/runs/47005239119/job/143908466636) · [Training image](https://github.com/LoganJiangCa/Insy684-Mlops-Project/actions/runs/47005239119/job/143909857357) · [API image](https://github.com/LoganJiangCa/Insy684-Mlops-Project/actions/runs/47005238857/job/143909990641) |
| Hotel prediction API · Dario | FastAPI accepts 22 booking fields, scores the reservation with the registered model and saves the prediction in PostgreSQL. `/metrics` exposes request counts, latency and errors. | [Merged PR #14](https://github.com/LoganJiangCa/Insy684-Mlops-Project/pull/14) · [API and database integration test](https://github.com/LoganJiangCa/Insy684-Mlops-Project/actions/runs/47005238857/job/143908466587) |
| Booking form and core Docker Compose · Antonin | The editable form calls the API and displays the cancellation probability. Compose starts MLflow, training, PostgreSQL, the API and the frontend together. | [Merged PR #15](https://github.com/LoganJiangCa/Insy684-Mlops-Project/pull/15) · [Default Compose file](docker-compose.yml) |

## Team deliverables in integration order

| Owner | Remaining work | How to check it |
| --- | --- | --- |
| **Logan Jiang** · Frontend image publishing | Connect the existing frontend Dockerfile to the GHCR publishing workflow. The current frontend workflow builds and tests the image. | After a merge to `main`, verify the frontend publish job succeeds alongside the training and API publish jobs. |

The monitoring implementation is on the shared `feature/traffic-simulator` branch. The [monitoring demo](#run-the-monitoring-demo) uses Dario’s prediction endpoint, PostgreSQL log and API metrics. [Database and metrics guide](docs/model-api.md#database-and-metrics-for-asad)

## Run the hotel model today

1. Start Docker and open the repository root in the checkout you want to run. For a first run, copy `.env.example` to `.env`. Set `POSTGRES_PASSWORD` and put the same password in `DATABASE_URL`. If you already have a local `.env`, use its existing database credentials. Default Compose picks up the model version from training automatically.
2. Run `docker compose up -d --build`. The first start trains and registers the model. To see progress, run `docker compose logs -f training`. Training should exit with code 0. `Ctrl+C` leaves the log viewer.
3. Open the [booking form](http://localhost:8080) and click **Predict cancellation**. The sample gives **12.6%** with the Linux reference model. Change a booking field and submit again to get a new prediction. The API saves each successful prediction in PostgreSQL. [API and database instructions](docs/model-api.md)
4. Open [MLflow](http://localhost:5000) to compare the runs in **Experiments → Hotel-Cancellation-Prediction** or inspect **Models → hotel-cancellation**. When finished, run `docker compose down`. The named volumes retain the registry and prediction records.

To run training alone, use `docker compose -f compose.training.yml up -d --build` and stop it with `docker compose -f compose.training.yml down`. To run the training unit tests locally, install the model dependencies with `python -m pip install -r requirements-model.txt`, then run `python -m unittest discover -s tests -v`.

**Find the checks on GitHub.** Open **Actions**, select a workflow, then a run and its job. Choose **CI → Unit tests** for training checks, **Model API → container-integration** for the API and database, or **Prediction frontend → stack** for the full prediction path. The successful `main` publish jobs push `/training` and `/model-api` to `ghcr.io/loganjiangca/insy684-mlops-project` with the commit SHA and `latest` tags.

## Run the monitoring demo

Use the same local `.env` and Docker Compose project as the booking form. Start the stack with `docker compose up -d --build` and open [the Grafana dashboard](http://localhost:3000/d/hotel-monitoring/hotel-booking-monitoring). The username is `admin`. On first start Grafana uses `GRAFANA_ADMIN_PASSWORD` if set, or your local `POSTGRES_PASSWORD`. The simulator initializes its results table on startup. Run the two batches separately so you can see each alert state.

1. Run `docker compose run --rm --no-deps simulator normal`. This sends ordinary held-out reservations through the real API. Wait for the dashboard to show **No drift**.
2. Run `docker compose run --rm --no-deps simulator drift`. This sends actual held-out reservations with unusually long booking lead times. The drift panel changes and the **Booking lead time drift** alert fires after Grafana evaluates the batch. A new normal batch clears the alert.
3. Stop the stack with `docker compose down`. Its named volumes retain the model, predictions and monitoring history.

The simulator uses the returned request IDs to attach the known cancellation outcomes to the saved predictions. Evidently compares booking lead times to a separate reference sample and measures classification accuracy. PostgreSQL stores each batch result. Prometheus scrapes request count, duration and errors from `api:8000/metrics`. Grafana reads both sources. In GitHub, open **Actions → Monitoring** to find the end-to-end check and its two dashboard screenshots.

## Shared booking for the API, form and simulator

Use this JSON as the request body for `POST /predict`. The form and integration test use the same [sample booking](examples/booking.json). Keep `agent` and `company` present when null.

```json
{
  "hotel": "Resort Hotel", "lead_time": 1,
  "arrival_date_year": 2017, "arrival_date_month": "May", "arrival_date_day_of_month": 5,
  "stays_in_weekend_nights": 0, "stays_in_week_nights": 1,
  "adults": 1, "children": 0.0, "babies": 0,
  "meal": "BB", "country": "PRT", "market_segment": "Direct",
  "is_repeated_guest": 0, "previous_cancellations": 0, "previous_bookings_not_canceled": 0,
  "reserved_room_type": "D", "deposit_type": "No Deposit",
  "agent": null, "company": null, "customer_type": "Transient", "adr": 85.0
}
```

**Hotel response.** The API returns `request_id`, `model_name`, `model_version`, `cancellation_probability` and `flag_for_follow_up`. For this booking, the Linux reference probability is **0.12636270** and the flag is `false`. The frontend displays the probability as a percentage rounded to one decimal place.

**Model loading.** The default Compose stack passes the exact registered version from training to the API. The API loads the MLflow pyfunc once at startup and sends each booking to it as one row. The model handles feature engineering and both classifiers. The example below shows the prediction call. [API implementation](model_api/app.py)

```python
import os

import mlflow
import pandas as pd

# At API startup, load the version produced by the training flow.
mlflow.set_tracking_uri(os.environ["MLFLOW_TRACKING_URI"])
model = mlflow.pyfunc.load_model(f"models:/hotel-cancellation/{os.environ['MODEL_VERSION']}")

# Inside the endpoint, booking is the validated JSON object shown above.
frame = pd.DataFrame([booking]).astype(dict.fromkeys(["children", "agent", "company", "adr"], "float64"))
probability = float(model.predict(frame)[0])
```

## Architecture for the final local demo

**Available on `main`.** The booking form calls the API, which loads the registered model and saves each prediction in PostgreSQL.

```mermaid
flowchart TD
    D["Hotel bookings CSV"] --> T["Prefect training flow"]
    T -->|"Parameters and metrics"| E["MLflow Tracking"]
    T -->|"Register fitted ensemble"| R["MLflow Model Registry"]
    F["Staff booking form"] -->|"POST /predict"| A["Hotel model API"]
    A -->|"Load version"| R
    A -->|"Probability and follow-up flag"| F
    A -->|"Save booking and prediction"| P["PostgreSQL"]
```

**Monitoring in Docker Compose.** The simulator sends bookings to the same API as the form. Grafana displays API traffic and the persisted batch results.

```mermaid
flowchart TD
    S["Normal or drifted traffic"] -->|"Booking inputs"| A["Hotel model API"]
    S -->|"Known outcomes by request ID"| P["PostgreSQL"]
    A -->|"Inputs and predictions"| P
    P -->|"Predictions and outcomes"| E["Evidently"]
    E -->|"Drift and performance"| P
    M["Prometheus"] -->|"Scrape /metrics"| A
    G["Grafana dashboard and alert"] -->|"Request rate, latency, errors"| M
    G -->|"Drift and performance"| P
```

## Final team check

Use one public GitHub repository. For each change, open a feature PR with what changed and how it was tested. Each member authors a PR and reviews another member's PR with a substantive comment. Wait for approval and green checks, then merge with a merge commit or rebase. Keep local credentials in an ignored `.env` and CI credentials in GitHub Actions secrets.

To demonstrate the core stack, submit the sample in the browser and find its request ID in PostgreSQL. Once monitoring is merged, run normal traffic, switch on drift, and capture the Grafana dashboard before and after the alert. Add both screenshots and the commands used here.

[Original INSY 674 modeling project](https://github.com/LoganJiangCa/Hotel-Cancellation-Prediction)
