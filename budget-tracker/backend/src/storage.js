import fs from 'fs';
import path from 'path';

const DATA_FILE = process.env.DATA_FILE || './data/transactions.json';
const META_FILE = process.env.META_FILE || './data/meta.json';

function ensureFiles() {
  fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
  if (!fs.existsSync(DATA_FILE)) fs.writeFileSync(DATA_FILE, JSON.stringify({ transactions: [] }, null, 2));
  if (!fs.existsSync(META_FILE)) fs.writeFileSync(META_FILE, JSON.stringify({}, null, 2));
}
ensureFiles();

export function readAll() {
  const raw = fs.readFileSync(DATA_FILE, 'utf8');
  const { transactions } = JSON.parse(raw || '{"transactions":[]}');
  return transactions || [];
}

export function writeAll(transactions) {
  fs.writeFileSync(DATA_FILE, JSON.stringify({ transactions }, null, 2));
}

export function getMeta(key) {
  const raw = fs.readFileSync(META_FILE, 'utf8');
  const obj = JSON.parse(raw || '{}');
  return obj[key];
}

export function setMeta(key, value) {
  const raw = fs.readFileSync(META_FILE, 'utf8');
  const obj = JSON.parse(raw || '{}');
  obj[key] = value;
  fs.writeFileSync(META_FILE, JSON.stringify(obj, null, 2));
}
