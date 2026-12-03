/**
 * Data layer.
 *  - Wedding details are bundled from src/data/site.json (works on static hosting).
 *  - RSVPs go to the Express API when it runs (/api/rsvp). In a static build (VITE_STATIC=true)
 *    or when the API is unreachable they are kept in this browser's localStorage (demo only:
 *    the couple cannot see them until a backend is connected).
 */
import siteData from '../data/site.json';

const STATIC = import.meta.env.VITE_STATIC === 'true';
const BASE = import.meta.env.BASE_URL || '/';

function withBase(value) {
  if (typeof value === 'string') return /^\/(photos|music|videos|art)\//.test(value) ? BASE + value.slice(1) : value;
  if (Array.isArray(value)) return value.map(withBase);
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, withBase(v)]));
  return value;
}

async function request(url, options) {
  const res = await fetch(url, { headers: { 'Content-Type': 'application/json' }, ...options });
  const body = await res.json().catch(() => null);
  if (!body) throw new TypeError('API unavailable');
  if (!res.ok) throw new Error(body.error || 'Something went wrong. Please try again.');
  return body;
}

const store = {
  read(key) { try { return JSON.parse(localStorage.getItem(key) || '[]'); } catch { return []; } },
  add(key, entry) {
    const saved = { id: crypto.randomUUID?.() || String(Date.now()), createdAt: new Date().toISOString(), ...entry };
    try { localStorage.setItem(key, JSON.stringify([saved, ...store.read(key)].slice(0, 100))); } catch { /* blocked */ }
    return saved;
  }
};

async function withFallback(remote, local) {
  if (STATIC) return local();
  try { return await remote(); } catch (e) {
    if (e instanceof TypeError) return local();
    throw e;
  }
}

export const getSite = async () => withBase(siteData);

export const sendRsvp = (data) => withFallback(
  () => request('/api/rsvp', { method: 'POST', body: JSON.stringify(data) }),
  () => ({ ok: true, ...store.add('wedding.rsvps', data) })
);
