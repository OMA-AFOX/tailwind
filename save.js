// Keeping your place. Progress is written to this browser after every change, with a cookie as a second copy.
// Two saves are always added together, never swapped, so opening an old one can't lose anything.
const KEY = 'tailwind', LEVELS = 8, whole = (v, most) => (Number.isInteger(v) && v >= 0 && v <= most ? v : 0);
export const fresh = () => ({ done: 0, at: 0, feathers: Array(LEVELS).fill(0), best: Array(LEVELS).fill(0), run: null, seen: 0, plain: false });
/** Makes sure whatever was read is a real save, whoever wrote it */
export function tidy(v) {
  const s = fresh(); if (!v || typeof v !== 'object') return s; s.done = whole(v.done, LEVELS); s.at = Math.min(whole(v.at, 7), s.done, 7);
  for (let i = 0; i < LEVELS; i++) { s.feathers[i] = whole(v.feathers?.[i], 7); const b = Number(v.best?.[i]); s.best[i] = b > 0 && b < 36000 ? b : 0; }
  s.seen = whole(v.seen, 3); s.plain = v.plain === true; // endings already watched, and the golden tail switched off
  const r = v.run; if (r && Number.isInteger(r.level) && r.level >= 0 && r.level <= Math.min(7, s.done) && whole(r.steps, 216000) && Array.isArray(r.moves) && r.moves.length < 60000 && r.moves.every((m) => Array.isArray(m) && m.length === 2 && m.every((n) => Number.isInteger(n) && n >= 0))) s.run = { level: r.level, steps: r.steps, version: r.version, moves: r.moves };
  return s;
}
export function add(a, b) { const s = fresh(); s.done = Math.max(a.done, b.done); s.at = b.done > a.done ? b.at : a.at; for (let i = 0; i < LEVELS; i++) { s.feathers[i] = a.feathers[i] | b.feathers[i]; s.best[i] = Math.min(a.best[i] || 1e9, b.best[i] || 1e9) % 1e9; } s.run = a.run ?? b.run; s.seen = a.seen; s.plain = a.plain; return s; }
const same = (a, b) => ['done', 'feathers', 'best'].every((k) => String(a[k]) === String(b[k]));

// A save squeezed into a short code, for the cookie and for links. It leaves out a level you're halfway through.
const sum = (t) => [...t].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 46655, 7).toString(36);
export function code(s) { const t = [s.done, s.at, s.feathers.join(''), s.best.map((b) => Math.round(b * 60).toString(36)).join('-')].join('.'); return `${t}.${sum(t)}`; }
export function read(text) { const m = /^((\d)\.(\d)\.(\d{8})\.([0-9a-z-]{15,60}))\.([0-9a-z]+)$/.exec(String(text).trim()); if (!m || sum(m[1]) !== m[6]) return null; return tidy({ done: +m[2], at: +m[3], feathers: [...m[4]].map(Number), best: m[5].split('-').map((b) => parseInt(b, 36) / 60) }); }

export function load() {
  let a = fresh(), b = null; try { a = tidy(JSON.parse(localStorage.getItem(KEY))); } catch { /* nothing yet, or not allowed */ } try { b = read(/(?:^|; )tailwind-save=([^;]+)/.exec(document.cookie)?.[1] ?? ''); } catch { /* not allowed */ } return b ? add(a, b) : a;
}
/** Returns false if this browser won't keep anything */
export function store(s) {
  let ok = false; try { const t = JSON.stringify(s); localStorage.setItem(KEY, t); ok = localStorage.getItem(KEY) === t; } catch { /* private, or full */ }
  try { document.cookie = `tailwind-save=${code(s)}; max-age=31536000; path=${location.pathname.replace(/[^/]*$/, '')}; samesite=lax`; ok ||= document.cookie.includes(code(s)); } catch { /* not allowed */ } return ok;
}
export const link = (s) => `${location.origin}${location.pathname}#save=${code(s)}`;
export function fromLink() { const m = /[#&]save=([^&]+)/.exec(location.hash); if (!m) return undefined; history.replaceState(null, '', location.pathname + location.search); return read(decodeURIComponent(m[1])); }
export const toFile = (s) => new File([JSON.stringify({ game: 'tailwind', saved: new Date().toISOString(), ...s })], `tailwind-save-${new Date().toISOString().slice(0, 10)}.json`, { type: 'application/json' });
export async function fromFile(f) { try { if (f.size > 2e6) return null; const v = JSON.parse(await f.text()); return v?.game === 'tailwind' ? tidy(v) : null; } catch { return null; } }
export { same };
