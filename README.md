# Hotel booking cancellation prediction · INSY 684

A hotel employee enters a reservation and sees its estimated chance of cancellation. The model uses information available at booking time. An unrounded probability **above 45%** flags the reservation for follow-up.

## Completed tasks

- **Train and register the model.** Prefect trains the Extra Trees and MLP ensemble. MLflow records a run for each classifier and the ensemble, registers the fitted model and verifies that it can be reloaded. The ensemble achieved a test ROC AUC of **0.8040** on **17,088** held-out bookings. [Training flow](hotel_training_flow.py) · [Notebook](notebooks/hotel_cancellation_prediction_MLflow.ipynb) · [Dataset](data/README.md)
- **Predict and record a cancellation.** The staff form sends a booking to the API. The sample returned **12.6%** cancellation probability with **no follow-up**. The API saved the prediction in PostgreSQL and rejected an invalid booking with HTTP 422. [Browser-to-API test](https://github.com/LoganJiangCa/Insy684-Mlops-Project/actions/runs/47045311996/job/144043517471) · [API and database test](https://github.com/LoganJiangCa/Insy684-Mlops-Project/actions/runs/47045311923/job/144043517223)
- **Monitor normal and changing traffic.** Docker Compose starts the prediction and monitoring services together. The simulator sends held-out bookings, Evidently measures drift and model performance, and Grafana shows the results alongside API metrics from Prometheus. The end-to-end test switched to drift traffic and observed the alert firing. [Compose file](docker-compose.yml) · [Monitoring test](https://github.com/LoganJiangCa/Insy684-Mlops-Project/actions/runs/47046750996/job/144048304876) · [Dashboard screenshots](#monitoring-dashboard)
- **Test and publish Docker images.** GitHub Actions runs unit and integration tests. On pushes to `main`, the training, API, frontend and monitoring workflows publish their images to GitHub Container Registry after their respective checks pass. The traffic simulator and drift monitor share one [monitoring image](.github/workflows/monitoring.yml). [Training image](https://github.com/LoganJiangCa/Insy684-Mlops-Project/actions/runs/47045311951/job/144044675501) · [API image](https://github.com/LoganJiangCa/Insy684-Mlops-Project/actions/runs/47045311923/job/144044541226) · [Frontend image](https://github.com/LoganJiangCa/Insy684-Mlops-Project/actions/runs/47045311996/job/144044854547)

## Team contributions

| Team member | What they delivered | Evidence |
| --- | --- | --- |
| **Logan Jiang** | Built the Prefect training flow and MLflow experiment tracking, registered and verified the ensemble, and added model tests and image publishing for training, API, frontend and monitoring. Refined the Grafana layout and refreshed the normal and drift screenshots in PR #19. | [Training flow PR #8](https://github.com/LoganJiangCa/Insy684-Mlops-Project/pull/8) · [Training CI and publishing #9](https://github.com/LoganJiangCa/Insy684-Mlops-Project/pull/9) · [Frontend publishing #18](https://github.com/LoganJiangCa/Insy684-Mlops-Project/pull/18) · [Dashboard layout #19](https://github.com/LoganJiangCa/Insy684-Mlops-Project/pull/19) |
| **Dario Guo** | Built the FastAPI prediction service. It validates 22 booking fields, loads the registered model, returns the cancellation probability and follow-up flag, and saves each prediction with a request ID in PostgreSQL. Added health and metrics endpoints and tested the API against the database. | [Hotel API PR #14](https://github.com/LoganJiangCa/Insy684-Mlops-Project/pull/14) · [API guide](docs/model-api.md) |
| **Antonin Laferrière-Mailfait** | Built the editable booking form, connected it to the API and displayed the probability and follow-up decision. Configured Docker Compose to start MLflow, training, PostgreSQL, the API and the frontend together, and added a test that calls the API through the frontend. | [Frontend and Compose PR #15](https://github.com/LoganJiangCa/Insy684-Mlops-Project/pull/15) · [Frontend](frontend/) |
| **Asad Nadeem** | Built the normal and drift traffic simulator and matched known booking outcomes to predictions by request ID. Added Evidently reports in PostgreSQL, Prometheus scraping, the Grafana dashboard and three alert rules. Integrated these services into Compose and tested the drift alert end to end. | [Monitoring PR #17](https://github.com/LoganJiangCa/Insy684-Mlops-Project/pull/17) · [Monitoring guide](docs/monitoring.md) |

## Run the hotel model today

1. Start Docker and open the repository root on `main`. For a first run, copy `.env.example` to `.env`. Set `POSTGRES_PASSWORD` and put the same password in `DATABASE_URL`. If you already have a local `.env`, use its existing database credentials. Default Compose picks up the model version from training automatically.
2. Run `docker compose up -d --build`. The first start trains and registers the model. To see progress, run `docker compose logs -f training`. Training should exit with code 0. `Ctrl+C` leaves the log viewer.
3. Open the [booking form](http://localhost:8080) and click **Predict cancellation**. The sample gives **12.6%** with the Linux reference model. Change a booking field and submit again to get a new prediction. The API saves each successful prediction in PostgreSQL. [API and database instructions](docs/model-api.md)
4. Open [MLflow](http://localhost:5000) to compare the runs in **Experiments → Hotel-Cancellation-Prediction** or inspect **Models → hotel-cancellation**.
5. Open the [Grafana dashboard](http://localhost:3000) to see the traffic and alert states. The [monitoring guide](docs/monitoring.md#run-the-demo) includes the Windows PowerShell and macOS/Linux commands to switch between normal and drift traffic. When finished, run `docker compose down`. The named volumes retain the registry and prediction records.

To run training alone, use `docker compose -f compose.training.yml up -d --build` and stop it with `docker compose -f compose.training.yml down`. To run the training unit tests locally, install the model dependencies with `python -m pip install -r requirements-model.txt`, then run `python -m unittest discover -s tests -v`.

**Find the checks on GitHub.** Open [Actions](https://github.com/LoganJiangCa/Insy684-Mlops-Project/actions), choose a workflow, select a run, then click its job. Use **CI → Unit tests** for model tests, **Model API → container-integration** for the database check, **Prediction frontend → stack** for a prediction through the browser route, and **Monitoring → Full stack with drift alert** for the alarm. For a published image, open the relevant workflow’s `main` run and select its **publish** job. Each image has a commit SHA tag and a `latest` tag.

## Single-booking prediction panel

**[Open the online prediction panel](https://loganjiangca.github.io/Insy684-Mlops-Project/prediction/)** to score a booking in your browser. The web demo uses a fixed copy of the trained ensemble and processes booking details on your device. To demonstrate the API, PostgreSQL logs and monitoring, start Compose and use the [local prediction panel](http://localhost:8080). Use the prefilled reservation or edit the details, then click **Predict cancellation**. The large percentage is the estimated cancellation probability for that booking. **Staff action** shows whether it crosses the 45% follow-up threshold. Editing any field clears the previous result.

![One resort booking scored at 12.6% cancellation risk, with no follow-up required](docs/images/booking-risk-panel.webp)

The preview shows the [API response for the shared sample booking](https://github.com/LoganJiangCa/Insy684-Mlops-Project/actions/runs/47252569404/job/144771738063). The [Grafana dashboard](#monitoring-dashboard) shows how predictions and model quality change across bookings.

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

The booking form calls the API, which loads the registered model and saves each prediction in PostgreSQL.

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

**Monitoring.** The simulator sends normal or drifted traffic, Evidently writes drift and performance reports to PostgreSQL, Prometheus scrapes `/metrics`, and Grafana shows both and raises the alerts. [Monitoring guide](docs/monitoring.md)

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

## Monitoring dashboard

One Grafana dashboard at http://localhost:3000 shows request rate, latency and errors from Prometheus, plus Evidently drift and model performance from PostgreSQL. The dashboard, data sources and alert rules are code in [monitoring/grafana](monitoring/grafana). [How to run the demo and how drift is measured](docs/monitoring.md).

**Normal traffic.** In this capture, Grafana shows **STABLE**, **5%** of features in drift and a live ROC AUC of **0.821**. All three alert rules are normal.

![Grafana dashboard during normal traffic](docs/images/grafana-normal.png)

**Drift turned on.** The simulator changes the booking mix. In this capture, **50%** of features are in drift and live ROC AUC is **0.694**. The input-drift and low-AUC alerts are firing, while the API error-rate rule remains normal.

![Grafana dashboard showing the drift alert](docs/images/grafana-drift-alert.png)

## Team workflow on GitHub

Team members submit work through feature branches and pull requests. A teammate reviews the changes and leaves specific feedback. After approval and successful checks, merge with a merge commit or rebase. Keep local credentials in an ignored `.env` file and CI credentials in GitHub Actions secrets. [Pull requests](https://github.com/LoganJiangCa/Insy684-Mlops-Project/pulls?q=is%3Apr) · [Original INSY 674 modeling project](https://github.com/LoganJiangCa/Hotel-Cancellation-Prediction)

The API, frontend and monitoring tests use the repository Actions secret `CI_POSTGRES_PASSWORD` for their disposable PostgreSQL databases. When GitHub withholds secrets (for example, on fork pull requests), each job generates its own temporary password.

## End-to-end workflow

1. **Start and train.** Run `docker compose up -d --build`. Prefect reads the bookings, splits them by arrival date and trains the two classifiers. MLflow registers the ensemble, and training passes the verified model version to the API.
2. **Score a booking.** A hotel employee submits the form. FastAPI returns a probability and a follow-up flag and records the prediction in PostgreSQL. The employee sees the result on the webpage.
3. **Measure performance.** The simulator also sends bookings through the API and attaches their known outcomes to the prediction records. Evidently compares recent bookings with reference data and scores predictions against those outcomes. Prometheus collects API request, latency and error metrics.
4. **Observe the change.** Open Grafana under normal traffic, then switch the simulator to drift mode. The dashboard shows which booking features changed, how model quality responded and which alert rules fired. [Demo instructions](docs/monitoring.md#run-the-demo)
