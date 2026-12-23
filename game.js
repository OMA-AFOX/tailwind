// The rules of Tailwind, with no pictures or sound. One step is a sixtieth of a second and distances are in tiles.
// x is the fox's middle and y is her feet. y goes down, like the rows of the level.
export const DT = 1 / 60, VERSION = 1; // change VERSION when a run played before would no longer turn out the same
/** Sine from plain sums, because browsers round their own slightly differently and a run has to play back the same everywhere */
const cos = (a) => sin(a + 1.5707963267948966), TURN = 6.283185307179586, sin = (a) => { a -= Math.floor(a / TURN + 0.5) * TURN; if (a > TURN / 4) a = TURN / 2 - a; else if (a < -TURN / 4) a = -TURN / 2 - a; const q = a * a; return a * (1 - (q / 6) * (1 - (q / 20) * (1 - (q / 42) * (1 - (q / 72) * (1 - (q / 110) * (1 - (q / 156) * (1 - q / 210))))))); };
export const MOVE = { speed: 7.4, ground: 48, air: 34, stop: 52, iceGo: 15, iceStop: 5, jump: 18.7, up: 42, down: 64, fall: 19, glideFall: 2.3, glideTime: 66, spring: 25, bounce: 12.5, coyote: 6, buffer: 8, half: 0.36, tall: 0.86 };
const c = (s) => s.charCodeAt(0), T = { air: 0, ground: c('#'), ice: c('i'), box: c('Q'), used: c('U'), plank: c('='), crumble: c('c'), thorn: c('^'), water: c('~'), spring: c('S'), seed: c('o') };
export const TILE = T;
const solid = (t) => t === T.ground || t === T.ice || t === T.box || t === T.used, near = (a, b, d) => Math.abs(a - b) < d;

export function begin(level) {
  const s = { level, W: level.W, H: level.H, grid: Uint8Array.from(level.grid), t: 0, x: level.start.x, y: level.start.y, vx: 0, vy: 0, face: 1, ground: true, coyote: 0, buffer: 0, held: false, glide: MOVE.glideTime, gliding: false, ride: -1, hearts: 3, safe: { ...level.start }, check: { ...level.start }, hurt: 0, out: 0, seeds: 0, feathers: 0, won: 0, crumble: [], foes: [], movers: level.movers.map((m) => ({ ...m, x: m.x0, y: m.y0 })), news: [], wind: 0, lift: false };
  s.foes = level.foes.map(wakeFoe); place(s); return s;
}
const wakeFoe = (f) => ({ ...f, x0: f.x, y0: f.y, vx: f.kind === 'beetle' ? -1.6 : f.kind === 'hedgehog' ? -1.1 : 0, vy: 0, dead: 0, clock: Math.floor((f.x * 13) % 60), ...(f.kind === 'king' ? { hp: 3, mode: 'wait', y: f.y - 7 } : {}) });
/** A copy, for looking ahead */
export const copy = (s) => ({ ...s, grid: s.grid.slice(), safe: { ...s.safe }, check: { ...s.check }, crumble: s.crumble.map((k) => ({ ...k })), foes: s.foes.map((f) => ({ ...f })), movers: s.movers.map((m) => ({ ...m })), news: [] });
export const tile = (s, col, row) => (col < 0 || col >= s.W ? T.ground : row < 0 || row >= s.H ? 0 : s.grid[row * s.W + col]);

function place(s) { for (const m of s.movers) { const k = (1 - cos((s.t / 60 / m.time + (m.phase || 0)) * Math.PI * 2)) / 2; m.px = m.x; m.py = m.y; m.x = m.x0 + m.dx * k; m.y = m.y0 + m.dy * k; } }
const inSolid = (s, x, y) => { const H = MOVE.half; for (let r = Math.floor(y - MOVE.tall + 0.001); r <= Math.floor(y - 0.001); r++) for (let k = Math.floor(x - H); k <= Math.floor(x + H - 0.001); k++) if (solid(tile(s, k, r))) return true; return false; };

function harm(s, from) {
  if (s.hurt || s.out || s.won) return; s.hearts--; s.hurt = 100; s.news.push({ kind: 'hurt', x: s.x, y: s.y });
  if (s.hearts <= 0) { s.out = 1; return; } s.vy = -9; s.vx = from > s.x ? -6 : 6; s.ground = false; s.gliding = false;
}
function tumble(s) { s.news.push({ kind: 'fall', x: s.x, y: s.y }); s.hearts--; s.out = 1; }
function comeBack(s) {
  const again = s.hearts <= 0, p = again ? s.check : s.safe; Object.assign(s, { x: p.x, y: p.y, vx: 0, vy: 0, out: 0, hurt: 100, glide: MOVE.glideTime, gliding: false, ground: true, ride: -1 });
  for (const k of s.crumble) s.grid[k.at] = T.crumble; s.crumble = []; if (again) { s.hearts = 3; s.foes = s.level.foes.map(wakeFoe); } s.news.push({ kind: 'back', again });
}

/** One step. `go` is { left, right, jump, press }. `press` is a new push of the jump button, which counts even if it was let go again before this step. */
export function step(s, go) {
  s.news = []; s.t++; place(s); const M = MOVE;
  if (s.out) { if (++s.out > 50) comeBack(s); foes(s); return; }
  if (s.won) { s.won++; go = {}; }
  if (s.hurt) s.hurt--;
  // carried by whatever she's standing on
  if (s.ride >= 0) { const m = s.movers[s.ride], nx = s.x + m.x - m.px; if (!inSolid(s, nx, s.y)) s.x = nx; s.y = m.y; }
  // wind
  s.wind = 0; s.lift = false; for (const w of s.level.winds) if (s.x > w.x0 && s.x < w.x1 && s.y > w.y0 && s.y < w.y1 + 0.5) { if (w.up) s.lift = true; else if (!w.every || s.t % w.every < w.on) s.wind = w.push; }
  const under = s.ground ? tile(s, Math.floor(s.x), Math.floor(s.y + 0.02)) : 0, ice = under === T.ice, want = ((go.right ? 1 : 0) - (go.left ? 1 : 0)) * M.speed + s.wind * (s.ground ? 0.35 : 1);
  const rate = want && (go.left || go.right) ? (s.ground ? (ice ? M.iceGo : M.ground) : M.air) : s.ground ? (ice ? M.iceStop : M.stop) : M.air * 0.8;
  s.vx += Math.max(-rate * DT, Math.min(rate * DT, want - s.vx)); if (go.right !== go.left) s.face = go.right ? 1 : go.left ? -1 : s.face;
  // jumping and gliding
  if (go.press || (go.jump && !s.held)) s.buffer = M.buffer; else if (s.buffer) s.buffer--;
  s.coyote = s.ground ? M.coyote : Math.max(0, s.coyote - 1);
  if (s.buffer && s.coyote) { s.vy = -M.jump; s.ground = false; s.ride = -1; s.buffer = s.coyote = 0; s.rising = true; s.news.push({ kind: 'jump', x: s.x, y: s.y }); }
  s.held = !!go.jump; if (s.vy >= 0 || !go.jump) s.rising = false;
  const wasGliding = s.gliding; s.gliding = !s.ground && !!go.jump && (s.vy > 0 || (s.lift && !s.rising)) && (s.glide > 0 || s.lift) && !s.coyote;
  if (s.gliding && !wasGliding) s.news.push({ kind: 'glide' });
  if (!s.ground) {
    s.vy = Math.min(M.fall, s.vy + (s.vy < 0 && (go.jump || s.flung) ? M.up : M.down) * DT); if (s.vy >= 0) s.flung = false;
    if (s.gliding) { if (s.lift) { s.vy = Math.max(-6.5, s.vy - 95 * DT); s.glide = M.glideTime; } else { s.vy = Math.min(s.vy, Math.max(M.glideFall, s.vy - 150 * DT)); s.glide--; } }
  }
  // sideways
  const nx = s.x + s.vx * DT; if (inSolid(s, nx, s.y)) { if (s.vx > 0) s.x = Math.floor(nx + M.half) - M.half - 0.001; else s.x = Math.floor(nx - M.half) + 1 + M.half + 0.001; s.vx = 0; } else s.x = nx;
  // up and down
  const was = s.y, ny = s.y + (s.ground ? 0.05 : s.vy * DT), a = Math.floor(s.x - M.half), b = Math.floor(s.x + M.half - 0.001), fast = s.vy; let land = null; const wasGround = s.ground; s.ground = false;
  if (s.vy >= 0) {
    for (let r = Math.floor(was - 0.001); r <= Math.floor(ny) && land == null; r++) for (let k = a; k <= b; k++) { const t = tile(s, k, r); if (r >= was - 0.12 && (solid(t) || t === T.plank || t === T.crumble || t === T.spring)) { land = r; s.ride = -1; break; } }
    for (let i = 0; i < s.movers.length; i++) { const m = s.movers[i]; if (s.x + M.half > m.x && s.x - M.half < m.x + m.w && was <= Math.max(m.y, m.py) + 0.14 && ny >= m.y - 0.06 && (land == null || m.y < land)) { land = m.y; s.ride = i; } }
    if (land != null) {
      s.y = land; let bounce = false;
      if (s.ride < 0) for (let k = a; k <= b; k++) { const at = land * s.W + k, t = tile(s, k, land); if (t === T.spring && near(k + 0.5, s.x, 0.75)) bounce = k; if (t === T.crumble && !s.crumble.some((q) => q.at === at)) { s.crumble.push({ at, left: 34 }); s.news.push({ kind: 'crack', x: k + 0.5, y: land }); } }
      if (bounce !== false) { s.vy = -M.spring; s.flung = true; s.glide = M.glideTime; s.news.push({ kind: 'spring', x: bounce + 0.5, y: land }); }
      else { s.ground = true; if (!wasGround) s.news.push({ kind: 'land', x: s.x, y: s.y, hard: fast > 12 }); s.vy = 0; s.glide = M.glideTime; s.flung = false; if (s.ride < 0 && [-1, 0, 1].every((d) => solid(tile(s, Math.floor(s.x) + d, land)) && ![T.thorn, T.water].includes(tile(s, Math.floor(s.x) + d, land - 1))) && !s.foes.some((f) => !f.dead && near(f.x, s.x, 2) && near(f.y, s.y, 2))) s.safe = { x: s.x, y: s.y }; }
    } else { s.y = ny; s.ride = -1; }
  } else {
    s.ride = -1; if (inSolid(s, s.x, ny)) { const r = Math.floor(ny - M.tall); s.y = r + 1 + M.tall; s.vy = 1; s.flung = false; const k = Math.floor(s.x), at = [k, k - 1, k + 1].find((q) => tile(s, q, r) === T.box && near(q + 0.5, s.x, 0.86)); s.news.push({ kind: 'bump', x: s.x, y: r + 1 }); if (at != null) { s.grid[r * s.W + at] = T.used; s.seeds += 5; s.news.push({ kind: 'box', x: at + 0.5, y: r }); } } else s.y = ny;
  }
  for (const k of s.crumble) { k.left--; if (k.left === 0) { s.grid[k.at] = T.air; s.news.push({ kind: 'crumble', x: (k.at % s.W) + 0.5, y: Math.floor(k.at / s.W) }); } if (k.left < -170) s.grid[k.at] = T.crumble; } if (s.crumble.length && s.crumble[0].left < -170) s.crumble = s.crumble.filter((k) => k.left >= -170);
  // what she's touching
  for (let r = Math.floor(s.y - M.tall); r <= Math.floor(s.y - 0.05); r++) for (let k = Math.floor(s.x - 0.45); k <= Math.floor(s.x + 0.45); k++) { const t = tile(s, k, r); if (t === T.seed) { s.grid[r * s.W + k] = 0; s.seeds++; s.news.push({ kind: 'seed', x: k + 0.5, y: r + 0.5 }); } else if (t === T.thorn && s.y > r + 0.35 && near(k + 0.5, s.x, 0.72)) harm(s, k + 0.5); else if (t === T.water && s.y > r + 0.6) { s.news.push({ kind: 'splash', x: s.x, y: r }); tumble(s); return; } }
  if (s.y > s.H + 1.5) { tumble(s); return; }
  s.level.feathers.forEach((f, i) => { if (!(s.feathers & (1 << i)) && near(f.x, s.x, 0.8) && near(f.y, s.y - 0.45, 0.85)) { s.feathers |= 1 << i; s.news.push({ kind: 'feather', x: f.x, y: f.y }); } });
  for (const p of s.level.checks) if (s.check.x < p.x && near(p.x, s.x, 0.7) && s.y <= p.y + 0.1 && s.y > p.y - 3) { s.check = { ...p }; s.hearts = 3; s.news.push({ kind: 'check', x: p.x, y: p.y }); }
  const G = s.level.goal; if (!s.won && near(G.x, s.x, 0.9) && s.y > G.y - 4 && s.y < G.y + 0.2 && !s.foes.some((f) => f.kind === 'king' && !f.dead)) { s.won = 1; s.news.push({ kind: 'won', x: G.x, y: G.y }); }
  foes(s);
}

function foes(s) {
  const M = MOVE;
  for (const f of s.foes) {
    if (f.dead) { if (f.dead < 200) { f.dead++; if (f.dead > 14) { f.vy += 40 * DT; f.y += f.vy * DT; } } continue; }
    if (!near(f.x, s.x, 19)) continue; f.clock++; let high = 0.7, wide = 0.42, stomp = true, sharp = true;
    if (f.kind === 'beetle' || f.kind === 'hedgehog') { const next = f.x + f.vx * DT, k = Math.floor(next + Math.sign(f.vx) * 0.42), r = Math.floor(f.y + 0.02), under = tile(s, k, r); if (solid(tile(s, k, r - 1)) || !(solid(under) || under === T.plank) || [T.thorn, T.spring].includes(tile(s, k, r - 1))) f.vx *= -1; else f.x = next; if (f.kind === 'hedgehog') stomp = false; }
    else if (f.kind === 'frog') { const beat = f.clock % 96; if (beat === 60) { f.vy = -14.5; f.dir = s.x > f.x ? 1 : -1; } if (f.vy || f.y < f.y0) { f.y += f.vy * DT; f.vy += 42 * DT; const x = f.x + (f.dir || 0) * 1.7 * DT; if (near(x, f.x0, 1.6)) f.x = x; if (f.y >= f.y0) { f.y = f.y0; f.vy = 0; } } }
    else if (f.kind === 'crow') { const q = f.clock / 60; f.px = f.x; f.x = f.x0 + sin(q * 1.1) * 2.6; f.y = f.y0 + sin(q * 2.2) * 0.7; }
    else if (f.kind === 'icicle') { stomp = false; wide = 0.25; high = 0.9; if (!f.shake) { if (near(f.x, s.x, 1.5) && s.y > f.y && s.y < f.y + 11 && !s.out) { f.shake = 1; s.news.push({ kind: 'creak', x: f.x, y: f.y }); } } else if (f.shake < 24) f.shake++; else { f.vy = Math.min(16, f.vy + 40 * DT); f.y += f.vy * DT; if (solid(tile(s, Math.floor(f.x), Math.floor(f.y))) || f.y > s.H + 2) { f.dead = 200; s.news.push({ kind: 'shatter', x: f.x, y: f.y }); continue; } } }
    else if (f.kind === 'wave') { f.x += f.vx * DT; stomp = false; high = 0.55; wide = 0.3; if (--f.life <= 0) { f.dead = 200; continue; } }
    else if (f.kind === 'king') { king(s, f); high = 1.7; wide = 1.05; stomp = f.mode === 'stuck'; sharp = f.mode === 'dive' || f.mode === 'aim' || f.mode === 'hover'; }
    if (s.out || s.won) continue;
    if (near(f.x, s.x, wide + M.half) && s.y > f.y - high && s.y - M.tall < f.y) {
      if (stomp && s.vy > 0 && !s.ground && s.y - s.vy * DT * 2.5 < f.y - high * 0.45) {
        s.vy = -M.bounce; s.y = f.y - high; s.glide = M.glideTime; s.rising = true; if (s.held) { s.vy = -M.jump * 0.92; }
        if (f.kind === 'king') { f.hp--; f.mode = 'rise'; f.clock = 0; s.news.push({ kind: 'king', hp: f.hp, x: f.x, y: f.y - 1 }); if (!f.hp) { f.dead = 1; f.vy = -9; for (const w of s.foes) if (w.kind === 'wave') w.dead = 200; } } else { f.dead = 1; f.vy = -3; s.news.push({ kind: 'stomp', x: f.x, y: f.y }); }
      } else if (sharp) harm(s, f.x);
    }
  }
  if (s.fresh?.length) { s.foes.push(...s.fresh); s.fresh = null; }
}
/** The Crow King hovers, takes aim, dives, and gets his beak stuck. That's when to jump on him. */
function king(s, f) {
  const top = f.y0 - 5.5, rage = 3 - f.hp;
  if (f.mode === 'wait') { f.clock = 0; if (s.x > f.from) { f.mode = 'hover'; s.news.push({ kind: 'roar' }); } return; }
  if (s.x < f.from - 8) { f.mode = 'wait'; f.y = f.y0 - 7; return; }
  if (f.mode === 'hover') { const goal = Math.max(f.from + 1, Math.min(f.to, s.x)); f.x += Math.max(-6.5 * DT, Math.min(6.5 * DT, goal - f.x)); f.y += (top + sin(f.clock / 14) * 0.35 - f.y) * 0.08; if (f.clock > 105 - rage * 22) { f.mode = 'aim'; f.clock = 0; s.news.push({ kind: 'aim' }); } }
  else if (f.mode === 'aim') { f.y -= 0.8 * DT; if (f.clock > 34 - rage * 5) { f.mode = 'dive'; f.clock = 0; } }
  else if (f.mode === 'dive') { f.y += (15 + rage * 2) * DT; if (f.y >= f.y0) { f.y = f.y0; f.mode = 'stuck'; f.clock = 0; s.news.push({ kind: 'slam', x: f.x, y: f.y }); if (rage) s.fresh = [-1, 1].map((d) => ({ kind: 'wave', x: f.x + d, y: f.y0, x0: f.x, y0: f.y0, vx: d * (4.4 + rage), vy: 0, life: 120, clock: 0, dead: 0 })); } }
  else if (f.mode === 'stuck') { if (f.clock > 105) { f.mode = 'rise'; f.clock = 0; } }
  else { f.y += (top - f.y) * 0.05; if (f.clock > 50) { f.mode = 'hover'; f.clock = 0; } }
}

/** The buttons as one number, for keeping a list of what was pressed and when */
export const bits = (go) => (go.left ? 1 : 0) + (go.right ? 2 : 0) + (go.jump ? 4 : 0) + (go.press ? 8 : 0);
const unbits = (n) => ({ left: !!(n & 1), right: !!(n & 2), jump: !!(n & 4), press: !!(n & 8) });
/** Plays a level again from its list of [step, buttons]. Stops at the pinwheel or after `most` steps. */
export function again(level, moves, most, heard) {
  const s = begin(level); let next = 0, go = {}; while (s.t < most && !s.won) { if (moves[next]?.[0] === s.t) go = unbits(moves[next++][1]); step(s, go); if (heard) for (const n of s.news) heard(n); } s.used = next; return s;
}
