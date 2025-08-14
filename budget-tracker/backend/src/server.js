import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import { TransactionSchema } from './validators.js';
import { readAll, writeAll } from './storage.js';
import { getUsdInrRate } from './rateCache.js';

const app = express();
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

app.get('/api/health', (req, res) => res.json({ ok: true }));

app.get('/api/rate', async (req, res) => {
  const rate = await getUsdInrRate();
  res.json({ rate });
});

app.get('/api/transactions', (req, res) => {
  const items = readAll().sort((a,b) => (a.created_utc < b.created_utc ? 1 : -1));
  res.json(items);
});

app.get('/api/summary', (req, res) => {
  const items = readAll();
  const total = items.reduce((s, t) => s + (Number(t.amount_in_inr) || 0), 0);
  const count = items.length;
  const by = {};
  for (const t of items) {
    const key = t.category;
    by[key] = (by[key] || 0) + (Number(t.amount_in_inr) || 0);
  }
  res.json({ total, count, byCategory: Object.entries(by).map(([category, total]) => ({ category, total })) });
});

app.post('/api/transactions', async (req, res) => {
  try {
    const parsed = TransactionSchema.parse(req.body);
    const offline = req.query.offline === '1';
    const created_utc = new Date().toISOString();

    let needs_conversion = false;
    let amount_in_inr = null;

    if (!offline) {
      try {
        const rate = await getUsdInrRate();
        amount_in_inr = parsed.currency === 'USD' ? parsed.amount * rate : parsed.amount;
      } catch {
        needs_conversion = true;
      }
    } else {
      needs_conversion = true;
    }

    if (!needs_conversion && amount_in_inr == null) needs_conversion = true;

    const items = readAll();
    const tx = {
      id: items.length ? (items[items.length - 1].id + 1) : 1,
      amount: parsed.amount,
      currency: parsed.currency,
      category: parsed.category,
      description: parsed.description || null,
      amount_in_inr,
      created_utc,
      needs_conversion: needs_conversion ? 1 : 0
    };
    items.push(tx);
    writeAll(items);
    res.status(201).json(tx);
  } catch (e) {
    res.status(400).json({ error: e.message || 'Invalid payload' });
  }
});

// background endpoint to try converting pending ones (can be called by client occasionally)
app.post('/api/convert-pending', async (req, res) => {
  const items = readAll();
  const rate = await getUsdInrRate();
  let updated = 0;
  for (const t of items) {
    if (t.needs_conversion && t.amount_in_inr == null) {
      t.amount_in_inr = t.currency === 'USD' ? t.amount * rate : t.amount;
      t.needs_conversion = 0;
      updated++;
    }
  }
  writeAll(items);
  res.json({ updated });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`API listening on http://localhost:${PORT}`));
