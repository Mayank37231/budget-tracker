import axios from 'axios';
import { getMeta, setMeta } from './storage.js';

const API = process.env.EXCHANGE_API;
const TTL = Number(process.env.CACHE_TTL_SECONDS || 900) * 1000;

let mem = { rate: null, fetchedAt: 0 };

export async function getUsdInrRate() {
  const now = Date.now();
  if (mem.rate && now - mem.fetchedAt < TTL) return mem.rate;

  // persistent cache
  const persisted = getMeta('USD_INR_RATE');
  if (persisted && (now - (persisted.fetchedAt || 0) < TTL)) {
    mem = persisted;
    return mem.rate;
  }

  try {
    const res = await axios.get(API, { timeout: 8000 });
    const rate = res?.data?.rates?.INR;
    if (typeof rate === 'number') {
      mem = { rate, fetchedAt: now };
      setMeta('USD_INR_RATE', mem);
      return rate;
    }
    throw new Error('Invalid rate');
  } catch (e) {
    if (mem.rate) return mem.rate; // in-memory fallback
    if (persisted?.rate) return persisted.rate; // persisted fallback
    return 83; // hard fallback
  }
}
