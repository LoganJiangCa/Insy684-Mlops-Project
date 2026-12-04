import { apiError, formatPrediction, groups, parseBooking } from './booking.js';

const form = document.querySelector('#booking');
const primary = document.querySelector('#primary-fields');
const additional = document.querySelector('#additional-fields');
const advanced = document.querySelector('#advanced');
const reset = document.querySelector('#reset');
const submit = document.querySelector('#submit');
const error = document.querySelector('#error');
const result = document.querySelector('#result');
const score = document.querySelector('#probability');
const description = document.querySelector('#result-description');
const decision = document.querySelector('#decision');
const receipt = document.querySelector('#receipt');
const bar = document.querySelector('#bar');
const announcement = document.querySelector('#announcement');
let sample;

const primaryLabels = new Map([
  ['hotel', 'Hotel type'],
  ['lead_time', 'Days before arrival'],
  ['adr', 'Average nightly rate (€)'],
  ['adults', 'Adults'],
  ['stays_in_week_nights', 'Weekday nights'],
  ['stays_in_weekend_nights', 'Weekend nights'],
]);

function makeField([key, label, type, options, max, optional]) {
  const wrapper = document.createElement('label');
  wrapper.textContent = primaryLabels.get(key) ?? label;
  const control = document.createElement(type === 'select' ? 'select' : 'input');
  control.name = key;
  control.required = !optional;
  if (type === 'select') {
    for (const value of options) {
      const text = key === 'is_repeated_guest' ? (value === '1' ? 'Yes' : 'No') : value;
      control.add(new Option(text, value));
    }
  } else if (type === 'text') {
    control.type = 'text';
    control.maxLength = 100;
  } else {
    control.type = 'number';
    control.min = typeof options === 'number' ? options : 0;
    control.step = type === 'decimal' ? 'any' : '1';
    if (max !== undefined) control.max = max;
  }
  wrapper.append(control);
  return wrapper;
}

const descriptors = new Map(groups.flatMap(([, fields]) => fields.map(field => [field[0], field])));
for (const key of primaryLabels.keys()) primary.append(makeField(descriptors.get(key)));
for (const [title, fields] of groups) {
  const section = document.createElement('fieldset');
  const legend = document.createElement('legend');
  legend.textContent = title;
  const grid = document.createElement('div');
  grid.className = 'fields';
  for (const field of fields) {
    if (!primaryLabels.has(field[0])) grid.append(makeField(field));
  }
  section.append(legend, grid);
  additional.append(section);
}

function clearResult(message = 'Submit the booking to see its estimated risk.') {
  result.dataset.state = 'idle';
  score.textContent = '—';
  description.textContent = message;
  decision.textContent = 'Awaiting prediction';
  bar.style.width = '0%';
  receipt.hidden = true;
  announcement.textContent = '';
}

function setError(message = '') {
  error.textContent = message;
  error.hidden = !message;
}

function resetBooking() {
  for (const [key, value] of Object.entries(sample)) form.elements.namedItem(key).value = value ?? '';
  clearResult();
  setError();
}

function renderPrediction(data, booking) {
  const prediction = formatPrediction(data);
  result.dataset.state = prediction.flag ? 'flagged' : 'scored';
  score.textContent = prediction.percentage;
  bar.style.width = prediction.width + '%';
  const roundedAtCutoff = prediction.percentage === '45.0%' && prediction.width !== 45;
  description.textContent = roundedAtCutoff
    ? 'Rounded to one decimal. Staff action uses the full probability.'
    : 'Estimated chance this reservation will be cancelled.';
  decision.textContent = prediction.flag ? 'Follow-up recommended' : 'No follow-up required';
  const guests = booking.adults + (booking.children ?? 0) + booking.babies;
  const nights = booking.stays_in_week_nights + booking.stays_in_weekend_nights;
  const arrival = [booking.arrival_date_day_of_month, booking.arrival_date_month, booking.arrival_date_year].join(' ');
  document.querySelector('#booking-summary').textContent =
    [booking.hotel, arrival, guests + (guests === 1 ? ' guest' : ' guests'),
      nights + (nights === 1 ? ' night' : ' nights')].join(' · ');
  document.querySelector('#model-version').textContent = data.model_version ?? 'Unavailable';
  document.querySelector('#request-id').textContent = data.request_id ?? 'Unavailable';
  receipt.hidden = false;
  announcement.textContent = 'Cancellation probability ' + prediction.percentage + '. ' + decision.textContent + '.';
  if (window.matchMedia('(max-width: 740px)').matches) result.focus();
}

function setBusy(busy) {
  submit.disabled = busy;
  reset.disabled = busy || !sample;
  for (const field of form.querySelectorAll('input,select')) field.disabled = busy;
  form.setAttribute('aria-busy', String(busy));
  submit.firstChild.textContent = busy ? 'Predicting…' : 'Predict cancellation';
}

reset.addEventListener('click', resetBooking);
form.addEventListener('input', () => {
  clearResult('Submit the updated booking to see its estimated risk.');
  setError();
});
form.addEventListener('invalid', event => {
  if (advanced.contains(event.target)) advanced.open = true;
}, true);

form.addEventListener('submit', async event => {
  event.preventDefault();
  if (submit.disabled) return;
  setError();
  clearResult();
  let booking;
  try {
    booking = parseBooking(Object.fromEntries(new FormData(form)));
  } catch (err) {
    advanced.open = true;
    setError(err.message);
    return;
  }
  setBusy(true);
  decision.textContent = 'Calculating…';
  description.textContent = 'The model is scoring this booking.';
  try {
    const response = await fetch('/predict', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(booking),
      signal: AbortSignal.timeout(65000),
    });
    const data = await response.json().catch(() => null);
    if (!response.ok) throw new Error(apiError(data, response.status));
    renderPrediction(data ?? {}, booking);
  } catch (err) {
    clearResult('No prediction was returned for this booking.');
    setError(err.name === 'TimeoutError' || err instanceof TypeError
      ? 'Unable to reach the prediction service. Check that the stack is running and try again.'
      : err.message);
  } finally {
    setBusy(false);
  }
});

try {
  const response = await fetch('booking.json');
  if (!response.ok) throw new Error();
  sample = await response.json();
  resetBooking();
  setBusy(false);
} catch {
  setError('Could not load the sample booking. Reload the page to try again.');
}
