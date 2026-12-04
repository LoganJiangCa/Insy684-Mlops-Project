import { predictBooking } from './portable-predict.js';

export async function scoreBooking(booking) {
  try {
    return await predictBooking(booking);
  } catch {
    throw new Error('The online model could not load. Check your connection and try again.');
  }
}
