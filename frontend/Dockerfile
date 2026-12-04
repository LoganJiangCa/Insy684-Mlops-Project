FROM nginx:1.28-alpine AS runtime
COPY frontend/nginx.conf /etc/nginx/conf.d/default.conf
COPY frontend/index.html frontend/style.css frontend/app.js frontend/booking.js frontend/prediction-client.js /usr/share/nginx/html/
COPY examples/booking.json /usr/share/nginx/html/booking.json
EXPOSE 80
