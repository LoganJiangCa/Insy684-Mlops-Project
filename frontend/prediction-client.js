import { apiError } from './booking.js';

export async function scoreBooking(booking) {
  const response = await fetch('/predict', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(booking),
    signal: AbortSignal.timeout(65000),
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new Error(apiError(data, response.status));
  return data;
}
