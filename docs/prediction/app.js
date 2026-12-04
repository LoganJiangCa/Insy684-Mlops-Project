import { BookingValidationError, formatPrediction, groups, parseBooking } from './booking.js';
import { canonicalValue, locales, optionLabel, optionValues, riskPercent, summarizeBooking, translate } from './i18n.js';
import { scoreBooking } from './prediction-client.js';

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
const languageButtons = document.querySelectorAll('[data-lang]');
const primaryKeys = ['hotel', 'lead_time', 'adr', 'adults', 'stays_in_week_nights', 'stays_in_weekend_nights'];
const descriptors = new Map(groups.flatMap(([, fields]) => fields.map(field => [field[0], field])));
const textChoices = new Map();
let lang = 'en';
let sample;
let busy = false;
let lastScore;
let status = 'initialDescription';
let problem;

function makeField([key, , type, options, max, optional]) {
  const wrapper = document.createElement('label');
  const label = document.createElement('span');
  label.dataset.i18n = key;
  const control = document.createElement(type === 'select' ? 'select' : 'input');
  control.name = key;
  control.required = !optional;
  wrapper.append(label, control);
  if (type === 'select') {
    for (const value of options) control.add(new Option(optionLabel(lang, key, value), value));
  } else if (type === 'text') {
    control.type = 'text';
    control.maxLength = 100;
    const values = optionValues(key);
    if (values.length) {
      const list = document.createElement('datalist');
      list.id = 'choices-' + key;
      control.setAttribute('list', list.id);
      for (const value of values) list.append(new Option('', optionLabel(lang, key, value)));
      wrapper.append(list);
      textChoices.set(key, { control, list, values });
    }
  } else {
    control.type = 'number';
    control.min = typeof options === 'number' ? options : 0;
    control.step = type === 'decimal' ? 'any' : '1';
    if (max !== undefined) control.max = max;
  }
  return wrapper;
}

for (const key of primaryKeys) primary.append(makeField(descriptors.get(key)));
for (const [title, fields] of groups) {
  const section = document.createElement('fieldset');
  const legend = document.createElement('legend');
  legend.dataset.i18n = title;
  const grid = document.createElement('div');
  grid.className = 'fields';
  for (const field of fields) {
    if (!primaryKeys.includes(field[0])) grid.append(makeField(field));
  }
  section.append(legend, grid);
  additional.append(section);
}

function renderError() {
  error.hidden = !problem;
  error.textContent = problem ? translate(lang, problem.code, {
    field: translate(lang, problem.field), limit: problem.limit,
  }) : '';
}

function setProblem(next) {
  if (problem?.field) {
    const previous = form.elements.namedItem(problem.field);
    previous.removeAttribute('aria-invalid');
    previous.removeAttribute('aria-describedby');
  }
  problem = next;
  renderError();
  if (next?.field) {
    const field = form.elements.namedItem(next.field);
    if (advanced.contains(field)) advanced.open = true;
    field.setAttribute('aria-invalid', 'true');
    field.setAttribute('aria-describedby', error.id);
    field.focus();
  }
}

function renderResult() {
  if (!lastScore) {
    result.dataset.state = 'idle';
    score.textContent = '—';
    description.textContent = translate(lang, busy ? 'busyDescription' : status);
    decision.textContent = translate(lang, busy ? 'calculating' : 'awaiting');
    bar.style.width = '0%';
    receipt.hidden = true;
    announcement.textContent = busy ? translate(lang, 'busyDescription') : '';
    return;
  }
  const { data, booking, prediction } = lastScore;
  result.dataset.state = prediction.flag ? 'flagged' : 'scored';
  score.textContent = riskPercent(lang, data.cancellation_probability);
  bar.style.width = prediction.width + '%';
  const roundedAtCutoff = prediction.percentage === '45.0%' && prediction.width !== 45;
  description.textContent = translate(lang, roundedAtCutoff ? 'cutoffDescription' : 'scoreDescription');
  decision.textContent = translate(lang, prediction.flag ? 'followUp' : 'noFollowUp');
  document.querySelector('#booking-summary').textContent = summarizeBooking(lang, booking);
  document.querySelector('#model-version').textContent = data.model_version ?? translate(lang, 'unavailable');
  for (const [name, id] of [['extra_trees', 'trees-probability'], ['mlp', 'mlp-probability']]) {
    const node = document.getElementById(id);
    const value = data.member_probabilities?.[name];
    if (node) node.textContent = Number.isFinite(value) ? riskPercent(lang, value) : translate(lang, 'unavailable');
  }
  receipt.hidden = false;
  const punctuation = lang === 'zh' ? '。' : '. ';
  announcement.textContent = translate(lang, 'probabilityTitle') + ' ' + score.textContent + punctuation + decision.textContent + punctuation.trim();
}

function renderAvailability() {
  submit.disabled = busy || !sample;
  reset.disabled = busy || !sample;
  for (const field of form.querySelectorAll('input,select')) field.disabled = busy;
  form.setAttribute('aria-busy', String(busy));
  submit.textContent = translate(lang, busy ? 'predicting' : 'predict');
}

function applyLanguage(next) {
  if (!Object.hasOwn(locales, next)) return;
  const previous = lang;
  lang = next;
  document.documentElement.lang = locales[lang];
  document.title = translate(lang, 'pageTitle');
  for (const node of document.querySelectorAll('[data-i18n]')) {
    const translated = translate(lang, node.dataset.i18n);
    if (translated !== undefined) node.textContent = translated;
  }
  for (const node of document.querySelectorAll('[data-i18n-aria]')) {
    const translated = translate(lang, node.dataset.i18nAria);
    if (translated !== undefined) node.setAttribute('aria-label', translated);
  }
  for (const button of languageButtons) button.setAttribute('aria-pressed', String(button.dataset.lang === lang));
  for (const select of form.querySelectorAll('select')) {
    for (const option of select.options) option.text = optionLabel(lang, select.name, option.value);
  }
  for (const [key, { control, list, values }] of textChoices) {
    const canonical = canonicalValue(previous, key, control.value);
    if (values.includes(canonical)) control.value = optionLabel(lang, key, canonical);
    values.forEach((value, i) => { list.options[i].value = optionLabel(lang, key, value); });
  }
  renderError();
  renderAvailability();
  renderResult();
  document.dispatchEvent(new CustomEvent('panel-language-change', { detail: { lang } }));
}

function resetBooking() {
  for (const [key, value] of Object.entries(sample)) {
    form.elements.namedItem(key).value = textChoices.has(key) ? optionLabel(lang, key, value) : value ?? '';
  }
  lastScore = undefined;
  status = 'initialDescription';
  setProblem();
  renderResult();
}

for (const button of languageButtons) button.addEventListener('click', () => applyLanguage(button.dataset.lang));
form.noValidate = true;
reset.addEventListener('click', resetBooking);
form.addEventListener('input', () => {
  lastScore = undefined;
  status = 'updatedDescription';
  setProblem();
  renderResult();
});

form.addEventListener('submit', async event => {
  event.preventDefault();
  if (submit.disabled) return;
  setProblem();
  const values = Object.fromEntries(new FormData(form));
  for (const key of textChoices.keys()) values[key] = canonicalValue(lang, key, values[key]);
  let booking;
  try {
    const invalidNumber = [...form.querySelectorAll('input[type=number]')].find(node => node.validity.badInput);
    if (invalidNumber) throw new BookingValidationError(invalidNumber.step === 'any' ? 'number' : 'integer', invalidNumber.name);
    booking = parseBooking(values);
  } catch (err) {
    setProblem(err);
    return;
  }
  lastScore = undefined;
  busy = true;
  renderAvailability();
  renderResult();
  try {
    const data = await scoreBooking(booking);
    lastScore = { data, booking, prediction: formatPrediction(data ?? {}) };
  } catch (err) {
    status = 'failedDescription';
    setProblem({ code: err instanceof BookingValidationError ? err.code : 'modelError' });
  } finally {
    busy = false;
    renderAvailability();
    renderResult();
  }
  if (lastScore && window.matchMedia('(max-width: 740px)').matches) result.focus();
});

applyLanguage(lang);
try {
  const response = await fetch('booking.json');
  if (!response.ok) throw new Error();
  sample = await response.json();
  resetBooking();
  renderAvailability();
} catch {
  setProblem({ code: 'sampleError' });
}
