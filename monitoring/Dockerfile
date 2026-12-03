FROM python:3.12-slim AS runtime
WORKDIR /app
ENV PYTHONUNBUFFERED=1 DO_NOT_TRACK=1 EVIDENTLY_DISABLE_TELEMETRY=1
COPY monitoring/requirements.txt /app/monitoring/requirements.txt
RUN pip install --no-cache-dir -r monitoring/requirements.txt
COPY hotel_data.py ./
COPY examples/booking.json examples/booking.json
COPY data/raw/hotel_bookings.csv data/raw/hotel_bookings.csv
COPY monitoring/traffic.py monitoring/traffic.py
ENTRYPOINT ["python", "-m", "monitoring.traffic"]
CMD ["init"]
