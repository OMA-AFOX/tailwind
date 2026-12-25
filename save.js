// Keeping your place. Progress is written to this browser after every change, with a cookie as a second copy.
// Two saves are always added together, never swapped, so opening an old one can't lose anything.
import { EACH, TOTAL } from './story.js';
const KEY = 'tailwind', LEVELS = TOTAL, whole = (v, most) => (Number.isInteger(v) && v >= 0 && v <= most ? v : 0);
// `best` is the best time on each level, and `hard` is the best in hard mode. 0 means not done yet
export const fresh = () => ({ done: 0, at: 0, feathers: Array(LEVELS).fill(0), best: Array(LEVELS).fill(0), hard: Array(LEVELS).fill(0), run: null, seen: 0, off: 0 });
/** Makes sure whatever was read is a real save, whoever wrote it */
export function tidy(v) {
  const s = fresh(); if (!v || typeof v !== 'object') return s; s.done = whole(v.done, LEVELS); s.at = Math.min(whole(v.at, LEVELS - 1), s.done, LEVELS - 1);
  for (let i = 0; i < LEVELS; i++) { s.feathers[i] = whole(v.feathers?.[i], 7); for (const k of ['best', 'hard']) { const b = Number(v[k]?.[i]); s[k][i] = b > 0 && b < 36000 && (k === 'best' || i < s.done) ? b : 0; } }
  s.seen = whole(v.seen, 2 * 4 ** (LEVELS / EACH) - 1); s.off = whole(v.off, 2 ** (LEVELS / EACH) - 1) | (v.plain === true ? 1 : 0); // endings already watched (two bits a world, and one more for the bonus scene), and rewards switched off (one bit a world). `plain` is from before World 2
  const r = v.run; if (r && Number.isInteger(r.level) && r.level >= 0 && r.level <= Math.min(LEVELS - 1, s.done) && whole(r.steps, 216000) && Array.isArray(r.moves) && r.moves.length < 60000 && r.moves.every((m) => Array.isArray(m) && m.length === 2 && m.every((n) => Number.isInteger(n) && n >= 0))) s.run = { level: r.level, steps: r.steps, version: r.version, moves: r.moves, hard: r.hard === true && r.level < s.done };
  return s;
}
export function add(a, b) { const s = fresh(); s.done = Math.max(a.done, b.done); s.at = b.done > a.done ? b.at : a.at; for (let i = 0; i < LEVELS; i++) { s.feathers[i] = a.feathers[i] | b.feathers[i]; for (const k of ['best', 'hard']) s[k][i] = Math.min(a[k][i] || 1e9, b[k][i] || 1e9) % 1e9; } s.run = a.run ?? b.run; s.seen = a.seen | b.seen; s.off = a.off; return s; }
const same = (a, b) => ['done', 'feathers', 'best', 'hard'].every((k) => String(a[k]) === String(b[k]));

// A save squeezed into a short code, for the cookie and for links. It leaves out a level you're halfway through.
const sum = (t) => [...t].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 46655, 7).toString(36);
// Saves from before World 2 have no `w` at the front, and exactly eight levels. Ones with hard-mode times start with `y` and have those at the end. They must all always open.
export function code(s) { let n = LEVELS; while (n > EACH && !s.feathers[n - 1] && !s.best[n - 1] && !s.hard[n - 1]) n--; const times = (q) => q.slice(0, n).map((b) => Math.round(b * 60).toString(36)).join('-'), tough = s.hard.some(Boolean), t = [tough ? 'y' : 'w', s.done, s.at, s.seen.toString(36), s.feathers.slice(0, n).join(''), times(s.best), ...(tough ? [times(s.hard)] : [])].join('.'); return `${t}.${sum(t)}`; }
export function read(text) {
  const t = String(text).trim(), times = (q) => q.split('-').map((b) => parseInt(b, 36) / 60); let m = /^(w\.(\d+)\.(\d+)\.([0-9a-z]+)\.([0-7]{8,56})\.([0-9a-z-]+))\.([0-9a-z]+)$/.exec(t); if (m) return sum(m[1]) === m[7] ? tidy({ done: +m[2], at: +m[3], seen: parseInt(m[4], 36), feathers: [...m[5]].map(Number), best: times(m[6]) }) : null;
  m = /^(y\.(\d+)\.(\d+)\.([0-9a-z]+)\.([0-7]{8,56})\.([0-9a-z-]+)\.([0-9a-z-]+))\.([0-9a-z]+)$/.exec(t); if (m) return sum(m[1]) === m[8] ? tidy({ done: +m[2], at: +m[3], seen: parseInt(m[4], 36), feathers: [...m[5]].map(Number), best: times(m[6]), hard: times(m[7]) }) : null;
  m = /^((\d)\.(\d)\.(\d{8})\.([0-9a-z-]{15,60}))\.([0-9a-z]+)$/.exec(t); return !m || sum(m[1]) !== m[6] ? null : tidy({ done: +m[2], at: +m[3], feathers: [...m[4]].map(Number), best: times(m[5]) });
}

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
