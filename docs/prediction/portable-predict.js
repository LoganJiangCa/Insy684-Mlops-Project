/* Browser inference for the exported Extra Trees + MLP hotel ensemble. */
const MONTHS = 'January February March April May June July August September October November December'.split(' ');

function bookingFeatures(booking, model) {
  const features = { ...booking };
  const month = MONTHS.indexOf(booking.arrival_date_month) + 1;
  const arrival = new Date(0);
  arrival.setUTCFullYear(booking.arrival_date_year, month - 1, booking.arrival_date_day_of_month);
  if (!month || arrival.getUTCMonth() + 1 !== month || arrival.getUTCDate() !== booking.arrival_date_day_of_month) {
    throw new Error('Enter a valid arrival date.');
  }
  const weekday = (arrival.getUTCDay() + 6) % 7;
  features.children = booking.children ?? 0;
  features.country = booking.country ?? 'UNKNOWN';
  features.meal = booking.meal === 'Undefined' ? 'SC' : booking.meal;
  features.market_segment = booking.market_segment === 'Undefined' ? 'UNKNOWN' : booking.market_segment;
  features.agent = booking.agent == null ? 'NO_AGENT' : String(Math.trunc(booking.agent));
  features.has_agent = Number(features.agent !== 'NO_AGENT');
  features.has_company = Number(booking.company != null);

  features.total_nights = booking.stays_in_weekend_nights + booking.stays_in_week_nights;
  features.zero_night_stay = Number(features.total_nights === 0);
  features.weekend_ratio = features.total_nights ? booking.stays_in_weekend_nights / features.total_nights : NaN;
  features.total_guests = booking.adults + features.children + booking.babies;
  features.is_family = Number(features.children + booking.babies > 0);
  features.has_babies = Number(booking.babies > 0);
  features.adr_per_guest = features.total_guests ? booking.adr / features.total_guests : NaN;
  features.history_count = booking.previous_cancellations + booking.previous_bookings_not_canceled;
  features.has_history = Number(features.history_count > 0);
  features.historical_cancel_rate = features.history_count ? booking.previous_cancellations / features.history_count : 0;

  const lead = booking.lead_time;
  const buckets = ['0-7', '8-30', '31-90', '91-180', '181-365', '366+'];
  const cutoffs = [7, 30, 90, 180, 365, Infinity];
  features.lead_time_bucket = buckets[cutoffs.findIndex(limit => lead <= limit)];
  features.lead_time_log = Math.log1p(Math.max(lead, 0));
  features.adr_log = Math.log1p(Math.max(booking.adr, 0));
  features.total_nights_log = Math.log1p(Math.max(features.total_nights, 0));
  features.is_domestic = Number(features.country === 'PRT');
  features.hotel_market_segment = booking.hotel + ' | ' + features.market_segment;
  features.long_lead_group = Number(lead > 180 && features.market_segment === 'Groups');

  features.arrival_dayofweek = String(weekday);
  features.is_weekend_arrival = Number(weekday >= 5);
  features.month_sin = model.monthSin[month - 1];
  features.month_cos = model.monthCos[month - 1];
  features.estimated_stay_value = booking.adr * features.total_nights;
  return features;
}

function prepare(features, schema) {
  const vector = schema.numeric.map(({ name, cap, median, mean, scale }) => {
    let value = features[name];
    if (Number.isFinite(value) && cap != null) value = Math.min(value, cap);
    if (!Number.isFinite(value)) value = median;
    return (value - mean) / scale;
  });
  for (const { name, values, infrequent } of schema.categories) {
    const value = String(features[name] ?? 'UNKNOWN');
    const index = values.indexOf(value);
    for (let i = 0; i < values.length; i++) vector.push(Number(i === index));
    if (infrequent) vector.push(Number(index === -1));
  }
  return vector;
}

const NODE_BYTES = 28;

function forestProbability(roots, nodes, vector) {
  let sum = 0;
  for (const root of roots) {
    let offset = root * NODE_BYTES;
    while (nodes.getInt32(offset + 4, true) >= 0) {
      const feature = nodes.getInt32(offset, true);
      const threshold = nodes.getFloat64(offset + 12, true);
      // sklearn's tree inference converts its feature matrix to float32 before comparisons.
      const child = Math.fround(vector[feature]) <= threshold ? 4 : 8;
      offset = nodes.getInt32(offset + child, true) * NODE_BYTES;
    }
    sum += nodes.getFloat64(offset + 20, true);
  }
  return sum / roots.length;
}

function mlpProbability(layers, vector) {
  let activation = vector;
  for (let index = 0; index < layers.length; index++) {
    const { input, output, weights, bias } = layers[index];
    const next = bias.slice();
    for (let i = 0; i < input; i++) {
      for (let j = 0; j < output; j++) next[j] += activation[i] * weights[i * output + j];
    }
    activation = index < layers.length - 1 ? next.map(value => Math.max(value, 0)) : next;
  }
  return 1 / (1 + Math.exp(-activation[0]));
}

export function createPredictor(model, forestBytes) {
  const bytes = forestBytes instanceof Uint8Array ? forestBytes : new Uint8Array(forestBytes);
  if (bytes.byteLength !== model.forest.nodeCount * NODE_BYTES) throw new Error('Incomplete prediction model.');
  const nodes = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  return booking => {
    const features = bookingFeatures(booking, model);
    const tree = forestProbability(model.forest.roots, nodes, prepare(features, model.treePrep));
    const mlp = mlpProbability(model.mlp.layers, prepare(features, model.mlpPrep));
    const probability = (tree + mlp) / 2;
    return {
      cancellation_probability: probability,
      member_probabilities: { extra_trees: tree, mlp },
      flag_for_follow_up: probability > 0.45,
      model_name: model.model_name,
      model_version: model.model_version,
    };
  };
}

async function fetchAsset(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error('Could not load the prediction model. Please try again.');
  return response;
}

async function loadModel() {
  const metaUrl = new URL('./model/model.json', import.meta.url);
  const model = await (await fetchAsset(metaUrl)).json();
  const chunks = await Promise.all(model.forest.chunks.map(async file => {
    const data = new Uint8Array(await (await fetchAsset(new URL(file, metaUrl))).arrayBuffer());
    if (data[0] !== 0x1f || data[1] !== 0x8b) return data;
    const stream = new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'));
    return new Uint8Array(await new Response(stream).arrayBuffer());
  }));
  const all = new Uint8Array(chunks.reduce((size, chunk) => size + chunk.byteLength, 0));
  let offset = 0;
  for (const chunk of chunks) {
    all.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return createPredictor(model, all);
}

let pendingModel;
export async function predictBooking(booking) {
  if (!pendingModel) {
    pendingModel = loadModel().catch(error => {
      pendingModel = undefined;
      throw error;
    });
  }
  return (await pendingModel)(booking);
}
