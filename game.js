// The rules of Tailwind, with no pictures or sound. One step is a sixtieth of a second and distances are in tiles.
// x is the fox's middle and y is her feet. y goes down, like the rows of the level.
export const DT = 1 / 60, VERSIONS = [1, 2, 2, 2, 3, 3, 3]; // one for each world: change it when a run played there before would no longer turn out the same
/** Sine from plain sums, because browsers round their own slightly differently and a run has to play back the same everywhere */
const cos = (a) => sin(a + 1.5707963267948966), TURN = 6.283185307179586, sin = (a) => { a -= Math.floor(a / TURN + 0.5) * TURN; if (a > TURN / 4) a = TURN / 2 - a; else if (a < -TURN / 4) a = -TURN / 2 - a; const q = a * a; return a * (1 - (q / 6) * (1 - (q / 20) * (1 - (q / 42) * (1 - (q / 72) * (1 - (q / 110) * (1 - (q / 156) * (1 - q / 210))))))); };
export const MOVE = { speed: 7.4, ground: 48, air: 34, stop: 52, iceGo: 15, iceStop: 5, jump: 18.7, up: 42, down: 64, fall: 19, glideFall: 2.3, glideTime: 66, spring: 25, bounce: 12.5, puff: 21.5, coyote: 6, buffer: 8, half: 0.36, tall: 0.86 };
const c = (s) => s.charCodeAt(0), T = { air: 0, ground: c('#'), ice: c('i'), box: c('Q'), used: c('U'), plank: c('='), crumble: c('c'), thorn: c('^'), water: c('~'), spring: c('S'), seed: c('o'), sand: c('q'), beltR: c('>'), beltL: c('<'), tick: c('A'), tock: c('B'), moon: c('m'), lantern: c('L'), gate: c('D') };
export const TILE = T;
const solid = (t) => t === T.ground || t === T.ice || t === T.box || t === T.used || t === T.beltR || t === T.beltL || t === T.gate, near = (a, b, d) => Math.abs(a - b) < d;

// ---- things that came after World 1. Each one only happens in a level that asks for it, so older levels play exactly as they did ----
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), part = (v) => v - Math.floor(v);
/** How far the tide is in, 0 to 1. It waits a while at the top and the bottom */
export const tideAt = (L, t) => clamp((1 - 1.5 * cos((t / 60 / L.tide.time + (L.tide.phase || 0)) * TURN)) / 2, 0, 1);
/** Is this spot under a cloud's shadow? */
export const shaded = (L, t, x) => { const q = L.clouds; return !!q && part((x - (q.speed * t) / 60 - (q.from || 0)) / (q.wide + q.gap)) * (q.wide + q.gap) < q.wide; };
/** Which half of the beat it is: blocks marked A are there on true, blocks marked B on false. `soon` is just before they swap */
export const ticking = (L, t) => { const n = L.beat * 4; return { a: Math.floor(t / n) % 2 === 0, soon: t % n >= n - L.beat, beat: Math.floor(t / L.beat), n: t % L.beat }; };
/** Is a wind, hot column or geyser blowing? */
export const blowing = (s, w) => (w.sun ? !shaded(s.level, s.t, (w.x0 + w.x1) / 2) : !w.every || (s.t + (w.late || 0)) % w.every < w.on);
/** A wind that keeps changing its mind: which way it's going now */
export const gusting = (s, w) => { if (!w.swap) return w.push; const k = s.t % (w.swap * 2), q = k % w.swap; return q > w.swap - 26 ? 0 : k < w.swap ? w.push : -w.push; };
/** One-way ledges that come and go */
const ledge = (s, t) => t === T.plank || t === T.crumble || t === T.spring || (t === T.moon && s.lit > 0) || ((t === T.tick || t === T.tock) && ticking(s.level, s.t).a === (t === T.tick));

/** `hard` is hard mode: three hearts from the start of the level to the pinwheel, no way to win any back, and checkpoints that do nothing. Lose all three and it's over */
export function begin(level, hard = false) {
  const s = { level, hard, over: false, W: level.W, H: level.H, grid: Uint8Array.from(level.grid), t: 0, x: level.start.x, y: level.start.y, vx: 0, vy: 0, face: 1, ground: true, coyote: 0, buffer: 0, held: false, glide: MOVE.glideTime, gliding: false, ride: -1, hearts: 3, safe: { ...level.start }, check: { ...level.start }, hurt: 0, out: 0, seeds: 0, feathers: 0, won: 0, crumble: [], foes: [], movers: level.movers.map((m) => ({ ...m, x: m.x0, y: m.y0 })), news: [], wind: 0, lift: false, sink: 0, lit: 0, dim: 0, sea: null, still: false, storm: level.chase ? -99 : null };
  s.foes = level.foes.map(wakeFoe); s.movers.forEach((m) => { m.fell = 0; m.vy = 0; }); place(s); return s;
}
const wakeFoe = (f) => ({ ...f, x0: f.x, y0: f.y, vx: f.kind === 'beetle' ? -1.6 : f.kind === 'hedgehog' ? -1.1 : f.vx || 0, vy: 0, dead: 0, clock: Math.floor((f.x * 13) % 60), ...(f.kind === 'king' ? { hp: f.hp || 3, hp0: f.hp || 3, mode: 'wait', y: f.y - 7 } : {}) });
/** A copy, for looking ahead */
export const copy = (s) => ({ ...s, grid: s.grid.slice(), safe: { ...s.safe }, check: { ...s.check }, crumble: s.crumble.map((k) => ({ ...k })), foes: s.foes.map((f) => ({ ...f })), movers: s.movers.map((m) => ({ ...m })), news: [] });
export const tile = (s, col, row) => (col < 0 || col >= s.W ? T.ground : row < 0 || row >= s.H ? 0 : s.grid[row * s.W + col]);

function place(s) {
  const L = s.level; if (L.tide) s.sea = s.H - (L.tide.low + (L.tide.high - L.tide.low) * tideAt(L, s.t));
  for (const m of s.movers) {
    if (m.kind) { m.px = m.x; m.py = m.y; if (m.kind === 'float') m.y = Math.min(m.y0, s.sea - 0.12); else if (m.kind === 'ring') { const a = (s.t / 60 / m.time + (m.phase || 0)) * TURN; m.x = m.x0 + cos(a) * m.r; m.y = m.y0 + sin(a) * m.r; } else if (m.kind === 'drop' && m.fell) { m.fell++; if (m.fell > 22) { m.vy = Math.min(14, m.vy + 16 * DT); m.y += m.vy * DT; } if (m.fell > 210) { m.y = m.py = m.y0; m.vy = m.fell = 0; } } continue; }
    const k = (1 - cos((s.t / 60 / m.time + (m.phase || 0)) * Math.PI * 2)) / 2; m.px = m.x; m.py = m.y; m.x = m.x0 + m.dx * k; m.y = m.y0 + m.dy * k;
  }
}
const inSolid = (s, x, y) => { const H = MOVE.half; for (let r = Math.floor(y - MOVE.tall + 0.001); r <= Math.floor(y - 0.001); r++) for (let k = Math.floor(x - H); k <= Math.floor(x + H - 0.001); k++) if (solid(tile(s, k, r))) return true; return false; };

function harm(s, from) {
  if (s.hurt || s.out || s.won) return; s.hearts--; s.hurt = 100; s.news.push({ kind: 'hurt', x: s.x, y: s.y });
  if (s.hearts <= 0) { s.out = 1; return; } s.vy = -9; s.vx = from > s.x ? -6 : 6; s.ground = false; s.gliding = false;
}
function tumble(s) { s.news.push({ kind: 'fall', x: s.x, y: s.y }); s.hearts--; s.out = 1; }
function comeBack(s) {
  if (s.hard && s.hearts <= 0) { s.over = true; s.news.push({ kind: 'over', x: s.x, y: s.y }); return; }
  const again = s.hearts <= 0, p = again ? s.check : s.safe; Object.assign(s, { x: p.x, y: p.y, vx: 0, vy: 0, out: 0, hurt: 100, glide: MOVE.glideTime, gliding: false, ground: true, ride: -1 });
  for (const k of s.crumble) s.grid[k.at] = T.crumble; s.crumble = []; s.sink = 0; if (again) { s.hearts = 3; const beaten = s.foes.filter((f) => f.kind === 'king' && f.dead && f.to < s.check.x); s.foes = s.level.foes.map(wakeFoe); for (const f of s.foes) if (beaten.some((k) => k.x0 === f.x0)) f.dead = 999; } if (s.storm != null && s.storm > -99) s.storm = Math.min(s.storm, p.x - (again ? 15 : 11)); s.lit = 0; s.news.push({ kind: 'back', again });
}

/** One step. `go` is { left, right, jump, press }. `press` is a new push of the jump button, which counts even if it was let go again before this step. */
export function step(s, go) {
  s.news = []; s.t++; if (s.over) return; place(s); const M = MOVE;
  if (s.out) { if (++s.out > 50) comeBack(s); foes(s); return; }
  if (s.won) { s.won++; go = {}; }
  if (s.hurt) s.hurt--; if (s.lit) s.lit--; if (s.dim) s.dim--;
  if (s.storm != null && !s.won) { const C = s.level.chase; if (s.storm === -99) { if (s.x > C.from) { s.storm = s.x - 15; s.news.push({ kind: 'roar' }); } } else if (s.x > C.to) s.storm = Math.max(-98, s.storm - 6 * DT); else { s.storm += (C.speed + Math.max(0, s.x - s.storm - 17) * 0.5) * DT; if (s.x < s.storm) { tumble(s); return; } } }
  // carried by whatever she's standing on
  if (s.ride >= 0) { const m = s.movers[s.ride], nx = s.x + m.x - m.px; if (!inSolid(s, nx, s.y)) s.x = nx; s.y = m.y; }
  // wind
  s.wind = 0; s.lift = false; s.still = false; for (const w of s.level.winds) if (s.x > w.x0 && s.x < w.x1 && s.y > w.y0 && s.y < w.y1 + 0.5) { if (w.still) s.still = true; else if (w.up) { if (blowing(s, w)) s.lift = true; } else if (!w.every || s.t % w.every < w.on) s.wind = gusting(s, w); }
  const under = s.ground ? tile(s, Math.floor(s.x), Math.floor(s.y + 0.02)) : 0, ice = under === T.ice, belt = s.sink ? 0 : under === T.beltR ? 3.4 : under === T.beltL ? -3.4 : 0, want = ((go.right ? 1 : 0) - (go.left ? 1 : 0)) * M.speed * (s.sink ? 0.42 : 1) + belt + s.wind * (s.ground ? 0.35 : 1);
  const rate = want && (belt || go.left || go.right) ? (s.ground ? (ice ? M.iceGo : M.ground) : M.air) : s.ground ? (ice ? M.iceStop : M.stop) : M.air * 0.8;
  s.vx += Math.max(-rate * DT, Math.min(rate * DT, want - s.vx)); if (go.right !== go.left) s.face = go.right ? 1 : go.left ? -1 : s.face;
  // jumping and gliding
  if (go.press || (go.jump && !s.held)) s.buffer = M.buffer; else if (s.buffer) s.buffer--;
  s.coyote = s.ground ? M.coyote : Math.max(0, s.coyote - 1);
  if (s.buffer && s.coyote) { s.vy = -M.jump; s.ground = false; s.ride = -1; s.buffer = s.coyote = 0; s.rising = true; s.news.push({ kind: 'jump', x: s.x, y: s.y }); }
  s.held = !!go.jump; if (s.vy >= 0 || !go.jump) s.rising = false;
  const wasGliding = s.gliding; s.gliding = !s.ground && !!go.jump && (s.vy > 0 || (s.lift && !s.rising)) && (s.glide > 0 || s.lift) && !s.coyote && !s.still;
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
    for (let r = Math.floor(was - 0.001); r <= Math.floor(ny) && land == null; r++) for (let k = a; k <= b; k++) { const t = tile(s, k, r); if (r >= was - 0.12 && (solid(t) || ledge(s, t))) { land = r; s.ride = -1; break; } }
    for (let i = 0; i < s.movers.length; i++) { const m = s.movers[i]; if (s.x + M.half > m.x && s.x - M.half < m.x + m.w && was <= Math.max(m.y, m.py) + 0.14 && ny >= m.y - 0.06 && (land == null || m.y < land)) { land = m.y; s.ride = i; } }
    if (s.ride >= 0 && s.movers[s.ride].kind === 'drop' && !s.movers[s.ride].fell) { s.movers[s.ride].fell = 1; s.news.push({ kind: 'crack', x: s.x, y: s.y }); }
    if (land != null) {
      s.y = land; let bounce = false;
      if (s.ride < 0) for (let k = a; k <= b; k++) { const at = land * s.W + k, t = tile(s, k, land); if (t === T.spring && near(k + 0.5, s.x, 0.75)) bounce = k; if (t === T.crumble && !s.crumble.some((q) => q.at === at)) { s.crumble.push({ at, left: 34 }); s.news.push({ kind: 'crack', x: k + 0.5, y: land }); } }
      if (bounce !== false) { s.vy = -M.spring; s.flung = true; s.glide = M.glideTime; s.news.push({ kind: 'spring', x: bounce + 0.5, y: land }); }
      else { s.ground = true; if (!wasGround) s.news.push({ kind: 'land', x: s.x, y: s.y, hard: fast > 12 }); s.vy = 0; s.glide = M.glideTime; s.flung = false; if (s.ride < 0 && [-1, 0, 1].every((d) => solid(tile(s, Math.floor(s.x) + d, land)) && ![T.thorn, T.water].includes(tile(s, Math.floor(s.x) + d, land - 1))) && !s.foes.some((f) => !f.dead && near(f.x, s.x, 2) && near(f.y, s.y, 2)) && (!s.level.tide || s.y < s.H - s.level.tide.high - 0.2)) s.safe = { x: s.x, y: s.y }; }
    } else { s.y = ny; s.ride = -1; }
    if (s.level.sand && !s.ground) quicksand(s, wasGround);
  } else {
    s.sink = 0;
    s.ride = -1; if (inSolid(s, s.x, ny)) { const r = Math.floor(ny - M.tall); s.y = r + 1 + M.tall; s.vy = 1; s.flung = false; const k = Math.floor(s.x), at = [k, k - 1, k + 1].find((q) => tile(s, q, r) === T.box && near(q + 0.5, s.x, 0.86)); s.news.push({ kind: 'bump', x: s.x, y: r + 1 }); if (at != null) { s.grid[r * s.W + at] = T.used; s.seeds += 5; s.news.push({ kind: 'box', x: at + 0.5, y: r }); } } else s.y = ny;
  }
  for (const k of s.crumble) { k.left--; if (k.left === 0) { s.grid[k.at] = T.air; s.news.push({ kind: 'crumble', x: (k.at % s.W) + 0.5, y: Math.floor(k.at / s.W) }); } if (k.left < -170) s.grid[k.at] = T.crumble; } if (s.crumble.length && s.crumble[0].left < -170) s.crumble = s.crumble.filter((k) => k.left >= -170);
  // what she's touching
  for (let r = Math.floor(s.y - M.tall); r <= Math.floor(s.y - 0.05); r++) for (let k = Math.floor(s.x - 0.45); k <= Math.floor(s.x + 0.45); k++) { const t = tile(s, k, r); if (t === T.seed) { s.grid[r * s.W + k] = 0; s.seeds++; s.news.push({ kind: 'seed', x: k + 0.5, y: r + 0.5 }); } else if (t === T.thorn && s.y > r + 0.35 && near(k + 0.5, s.x, 0.72)) harm(s, k + 0.5); else if (t === T.lantern) light(s, k + 0.5, r + 0.5); else if (t === T.water && s.y > r + 0.6) { s.news.push({ kind: 'splash', x: s.x, y: r }); tumble(s); return; } }
  if (s.sea != null && s.y > s.sea + 0.62) { s.news.push({ kind: 'splash', x: s.x, y: s.sea }); tumble(s); return; }
  if (s.y > s.H + 1.5) { tumble(s); return; }
  s.level.feathers.forEach((f, i) => { if (!(s.feathers & (1 << i)) && near(f.x, s.x, 0.8) && near(f.y, s.y - 0.45, 0.85)) { s.feathers |= 1 << i; s.news.push({ kind: 'feather', x: f.x, y: f.y }); } });
  if (!s.hard) for (const p of s.level.checks) if (s.check.x < p.x && near(p.x, s.x, 0.7) && s.y <= p.y + 0.1 && s.y > p.y - 3) { s.check = { ...p }; s.hearts = 3; s.news.push({ kind: 'check', x: p.x, y: p.y }); }
  const G = s.level.goal; if (!s.won && near(G.x, s.x, 0.9) && s.y > G.y - 4 && s.y < G.y + 0.2 && !s.foes.some((f) => f.kind === 'king' && !f.dead)) { s.won = 1; s.news.push({ kind: 'won', x: G.x, y: G.y }); }
  foes(s);
}

/** Quicksand: you can wade slowly and jump out, but stand still and it takes you */
function quicksand(s, was) {
  const k = Math.floor(s.x); let r = Math.floor(s.y - 0.001); if (tile(s, k, r) !== T.sand) { s.sink = 0; return; } while (tile(s, k, r - 1) === T.sand) r--;
  if (!was) { s.y = Math.min(s.y, r + 0.3); s.news.push({ kind: 'sand', x: s.x, y: r }); } else s.y = Math.max(s.y - 0.05, r + 0.02) + 0.95 * DT;
  s.sink = Math.max(0.01, s.y - r); s.vy = 0; s.ground = true; s.glide = MOVE.glideTime; if (s.sink > 1.05) tumble(s);
}
function light(s, x, y) { if (s.dim) return; const all = s.level.glow || 300; if (s.lit < all - 30) s.news.push({ kind: 'lamp', x, y }); s.lit = all; }

function foes(s) {
  const M = MOVE;
  for (const f of s.foes) {
    if (f.dead) { if (f.dead < 200) { f.dead++; if (f.dead > 14) { f.vy += 40 * DT; f.y += f.vy * DT; } } continue; }
    if (!near(f.x, s.x, 19)) continue; f.clock++; let high = 0.7, wide = 0.42, stomp = true, sharp = true;
    if (f.kind === 'beetle' || f.kind === 'hedgehog') { const next = f.x + f.vx * DT, k = Math.floor(next + Math.sign(f.vx) * 0.42), r = Math.floor(f.y + 0.02), under = tile(s, k, r); if (solid(tile(s, k, r - 1)) || !(solid(under) || under === T.plank) || [T.thorn, T.spring].includes(tile(s, k, r - 1))) f.vx *= -1; else f.x = next; if (f.kind === 'hedgehog') stomp = false; }
    else if (f.kind === 'frog') { const beat = f.clock % 96; if (beat === 60) { f.vy = -14.5; f.dir = s.x > f.x ? 1 : -1; } if (f.vy || f.y < f.y0) { f.y += f.vy * DT; f.vy += 42 * DT; const x = f.x + (f.dir || 0) * 1.7 * DT; if (near(x, f.x0, 1.6)) f.x = x; if (f.y >= f.y0) { f.y = f.y0; f.vy = 0; } } }
    else if (f.kind === 'crow') { const q = f.clock / 60; f.px = f.x; f.x = f.x0 + sin(q * 1.1) * 2.6; f.y = f.y0 + sin(q * 2.2) * 0.7; }
    else if (EXTRA[f.kind]) { const q = EXTRA[f.kind](s, f); if (!q) continue; high = q.high; wide = q.wide; stomp = q.stomp; if (q.soft) sharp = false; if (q.long && !s.out && !s.won && near(f.x, s.x, wide + M.half) && s.y > f.y - high && s.y - M.tall < f.y) { harm(s, f.x); continue; } }
    else if (f.kind === 'icicle') { stomp = false; wide = 0.25; high = 0.9; if (!f.shake) { if (near(f.x, s.x, 1.5) && s.y > f.y && s.y < f.y + 11 && !s.out) { f.shake = 1; s.news.push({ kind: 'creak', x: f.x, y: f.y }); } } else if (f.shake < 24) f.shake++; else { f.vy = Math.min(16, f.vy + 40 * DT); f.y += f.vy * DT; if (solid(tile(s, Math.floor(f.x), Math.floor(f.y))) || f.y > s.H + 2) { f.dead = 200; s.news.push({ kind: 'shatter', x: f.x, y: f.y }); continue; } } }
    else if (f.kind === 'wave') { f.x += f.vx * DT; stomp = false; high = 0.55; wide = 0.3; if (--f.life <= 0) { f.dead = 200; continue; } }
    else if (f.kind === 'king') { if (f.style) STYLES[f.style](s, f); else king(s, f); high = f.high || 1.7; wide = f.wide || 1.05; stomp = f.mode === 'stuck'; sharp = ['dive', 'aim', 'hover', 'swoop', 'march', 'skim'].includes(f.mode); }
    if (s.out || s.won) continue;
    if (near(f.x, s.x, wide + M.half) && s.y > f.y - high && s.y - M.tall < f.y) {
      if (stomp && s.vy > 0 && !s.ground && s.y - s.vy * DT * 2.5 < f.y - high * 0.45) {
        s.vy = -M.bounce; s.y = f.y - high; s.glide = M.glideTime; s.rising = true; if (s.held) { s.vy = -M.jump * 0.92; }
        if (f.kind === 'king') { f.hp--; f.mode = 'rise'; f.clock = 0; s.news.push({ kind: 'king', hp: f.hp, x: f.x, y: f.y - 1 }); if (f.style === 'dark') { s.lit = 0; s.dim = 150; } if (!f.hp) { f.dead = 1; f.vy = -9; for (let i = 0; i < s.grid.length; i++) if (s.grid[i] === T.gate && near(i % s.W, f.to, 14)) s.grid[i] = T.air; for (const w of s.foes) if (w.kind === 'wave' || w.kind === 'dart') w.dead = 200; } } else if (f.armour) { f.armour--; f.stun = 34; s.news.push({ kind: 'clonk', x: f.x, y: f.y - high }); } else { f.dead = 1; f.vy = -3; if (f.kind === 'sheep') { s.vy = -M.puff; s.flung = true; } s.news.push({ kind: f.kind === 'sheep' ? 'boing' : 'stomp', x: f.x, y: f.y }); }
      } else if (sharp) harm(s, f.x);
    }
  }
  if (s.fresh?.length) { s.foes.push(...s.fresh); s.fresh = null; }
}
/** Takes a walker one step along its ground. Returns false, and turns it round, where the ground runs out or something's in the way */
function stroll(s, f, v, reach = 0.42) { const next = f.x + v * DT, k = Math.floor(next + Math.sign(v) * reach), r = Math.floor(f.y + 0.02), under = tile(s, k, r), ahead = tile(s, k, r - 1); if (solid(ahead) || !(solid(under) || under === T.plank) || ahead === T.thorn || ahead === T.spring) { f.vx = -Math.abs(f.vx) * Math.sign(v); return false; } f.x = next; return true; }
const sees = (s, f, far, up = 1.6) => near(f.x, s.x, far) && near(f.y, s.y, up) && !s.out && !s.won;
/** Creatures from World 2 onwards. Each moves itself and says how big it is, and whether you can land on it */
const EXTRA = {
  // scuttles in bursts and stops to look about
  crab(s, f) { const go = f.clock % 110 < 72; if (go) { const next = f.x + f.vx * DT, k = Math.floor(next + Math.sign(f.vx) * 0.45), r = Math.floor(f.y + 0.02), under = tile(s, k, r); if (solid(tile(s, k, r - 1)) || !(solid(under) || under === T.plank) || tile(s, k, r - 1) === T.thorn) f.vx *= -1; else f.x = next; } return { high: 0.6, wide: 0.5, stomp: true }; },
  // World 2: a sea urchin, creeping along. All spikes
  urchin(s, f) { stroll(s, f, f.vx); return { high: 0.72, wide: 0.4, stomp: false }; },
  // World 3: an armadillo. When it sees you it curls up, waits a moment, and rolls at you. Then it's too dizzy to do it again for a bit
  armadillo(s, f) {
    f.mode ||= 'walk'; f.n = (f.n || 0) + 1; const turn = (m) => { f.mode = m; f.n = 0; };
    if (f.mode === 'walk') { stroll(s, f, f.vx); if (sees(s, f, 7) && f.n > 40) { turn('curl'); f.vx = Math.abs(f.vx) * (s.x > f.x ? 1 : -1); s.news.push({ kind: 'creak', x: f.x, y: f.y }); } }
    else if (f.mode === 'curl') { if (f.n > 32) turn('roll'); }
    else if (f.mode === 'roll') { const v = Math.sign(f.vx) * Math.min(6, 2 + f.n * 0.16); f.spin = (f.spin || 0) + v * DT; if (!stroll(s, f, v) || f.n > 84) turn('dizzy'); }
    else if (f.n > 80) turn('walk');
    return { high: 0.66, wide: 0.42, stomp: true, soft: f.mode === 'dizzy' };
  },
  // World 3: a scorpion. It stops and lifts its tail, then darts forward
  scorpion(s, f) {
    f.n = (f.n || 0) + 1; if (!f.sting) { stroll(s, f, f.vx); if (sees(s, f, 3.6) && f.n > 70) { f.sting = 1; f.vx = Math.abs(f.vx) * (s.x > f.x ? 1 : -1); s.news.push({ kind: 'creak', x: f.x, y: f.y }); } }
    else { f.sting++; if (f.sting > 34 && f.sting < 50 && !stroll(s, f, Math.sign(f.vx) * 6)) f.sting = 50; if (f.sting > 74) { f.sting = 0; f.n = 0; } }
    return { high: 0.7, wide: 0.46, stomp: false };
  },
  // World 4: looks like any other mushroom until you come close. Then it gets up and follows you about
  toadstool(s, f) {
    f.up ||= 0; if (sees(s, f, f.up ? 9 : 3.4, 3)) { if (!f.up) s.news.push({ kind: 'creak', x: f.x, y: f.y }); f.up = Math.min(40, f.up + 1); } else if (f.up) f.up = f.up > 40 ? 40 : f.up - 0.25; if (f.up < 0.3) f.up = 0;
    if (f.up >= 28) { if (f.clock % 50 === 0 && !near(f.x, s.x, 0.6)) f.vx = Math.abs(f.vx) * (s.x > f.x ? 1 : -1); stroll(s, f, f.vx); }
    return { high: 0.72, wide: 0.42, stomp: true, soft: f.up < 24 };
  },
  // World 4: a chestnut burr, rolling to and fro. It slows before it turns
  burr(s, f) { f.go = f.go == null ? f.vx : f.go + clamp(f.vx - f.go, -0.09, 0.09); if (!stroll(s, f, f.go)) f.go = 0; f.spin = (f.spin || 0) + f.go * DT; return { high: 0.66, wide: 0.4, stomp: false }; },
  // World 5: a clockwork mouse, which runs on two beats and winds itself up on the next two
  windup(s, f) { const n = s.level.beat, q = (s.t % (n * 4)) / n; f.go = q < 2; if (f.go) stroll(s, f, f.vx, 0.45); return { high: 0.62, wide: 0.46, stomp: true }; },
  // World 5: a saw on a track. It crawls for two beats and races for two
  saw(s, f) { const n = s.level.beat, q = (s.t % (n * 4)) / n, v = Math.sign(f.vx) * (q < 2 ? 1 : 3.4); stroll(s, f, v); f.fast = q >= 2; f.spin = (f.spin || 0) + v * DT * 2; return { high: 0.6, wide: 0.42, stomp: false }; },
  // World 6: a sheep made of cloud. Land on it and it goes off like a spring
  sheep(s, f) { stroll(s, f, f.vx); return { high: 0.74, wide: 0.5, stomp: true }; },
  // World 6: a scrap of storm. It flickers, then crackles, and then it's bigger than it looks
  sparky(s, f) { const q = f.clock % 170; f.soon = q >= 80 && q < 112; f.on = q >= 112; stroll(s, f, f.vx); if (q === 112 && near(f.x, s.x, 10)) s.news.push({ kind: 'crackle', x: f.x, y: f.y }); return { high: f.on ? 1.05 : 0.6, wide: f.on ? 0.68 : 0.42, stomp: false }; },
  // World 7: a young crow in a helmet. The first landing knocks it off. Then he's cross
  guard(s, f) { if (f.stun) { f.stun--; if (!f.stun) f.vx = 3.6 * (s.x > f.x ? 1 : -1); } else { if (!f.armour && f.clock % 60 === 0 && !near(f.x, s.x, 1)) f.vx = Math.abs(f.vx) * (s.x > f.x ? 1 : -1); stroll(s, f, f.vx); } return { high: f.armour ? 0.86 : 0.7, wide: 0.42, stomp: true, soft: !!f.stun }; },
  // World 7: a bramble that has learnt to walk
  bramble(s, f) { stroll(s, f, f.vx); return { high: 0.98, wide: 0.42, stomp: false }; },
  // leaps out of the water, or out of a pit
  fish(s, f) { const top = s.sea != null ? Math.min(f.y0, s.sea + 0.6) : f.y0, q = f.clock % 130; if (q === 0) { f.vy = -f.leap; f.y = top; f.up = true; s.news.push({ kind: 'plop', x: f.x, y: top }); } if (f.up) { f.y += f.vy * DT; f.vy += 30 * DT; if (f.vy > 0 && f.y > top) f.up = false; } else { f.y = top + 1.4; return null; } return { high: 0.7, wide: 0.36, stomp: true }; },
  // waits up high, then swoops down in a curve towards you
  diver(s, f) { f.px = f.x; if (!f.swoop) { f.y = f.y0 + sin(f.clock / 20) * 0.15; if (f.rest) f.rest--; else if (near(f.x, s.x, 5.5) && s.y > f.y0 + 0.5 && s.y < f.y0 + 8 && !s.out) { f.swoop = 1; f.dir = s.x > f.x ? 1 : -1; f.deep = clamp(s.y - 0.5 - f.y0, 2, 5.5); f.sx = f.x; s.news.push({ kind: 'caw', x: f.x, y: f.y }); } } else { f.swoop++; const p = (f.swoop - 26) / 78; if (p > 0) { f.x = f.sx + f.dir * 8 * p; f.y = f.y0 + sin(p * Math.PI) * f.deep; } else f.y = f.y0 - sin((f.swoop / 26) * Math.PI) * 0.4; if (p >= 1) { f.swoop = 0; f.rest = 50; } } return { high: 0.7, wide: 0.45, stomp: true }; },
  // rolls along with the wind and starts again when it gets to the end
  tumble(s, f) { f.x += f.vx * DT; const r = Math.floor(f.y0 + 0.02); f.hop = (f.hop || 0) + 1; f.y = f.y0 - Math.abs(sin(f.hop * 0.075)) * 0.9; if (Math.abs(f.x - f.x0) > f.range || solid(tile(s, Math.floor(f.x), r - 1))) { f.x = f.x0; f.hop = 0; } return { high: 0.8, wide: 0.36, stomp: false }; },
  // a light, or a spark, that goes round and round
  orb(s, f) { const a = (s.t / 60 / f.time + (f.phase || 0)) * TURN; f.x = f.x0 + cos(a) * f.r; f.y = f.y0 + sin(a) * f.r; return { high: 0.6, wide: 0.26, stomp: false }; },
  // a crusher: slams on the beat, waits, and winds back up
  press(s, f) { const n = s.level.beat, q = ((s.t + (f.phase || 0) * n) % (n * 4)) / n, k = q < 0.16 ? q / 0.16 : q < 1.2 ? 1 : q < 3 ? 1 - (q - 1.2) / 1.8 : 0, was = f.k || 0; f.k = k; f.y = f.y0 + f.len * k; if (k === 1 && was < 1) s.news.push({ kind: 'press', x: f.x, y: f.y }); return { high: f.len * k + 0.9, wide: 0.86, stomp: false, long: true }; },
  // a thundercloud. It flickers, then strikes straight down
  zap(s, f) { const q = (s.t + (f.phase || 0)) % 170; f.on = q >= 112 && q < 142; f.soon = q >= 66 && q < 112; if (q === 112) s.news.push({ kind: 'zap', x: f.x, y: f.y0 }); f.y = f.y0 + f.len; return f.on ? { high: f.len, wide: 0.3, stomp: false, long: true } : null; },
  // a black feather thrown by the Crow King
  dart(s, f) { f.x += f.vx * DT; f.y += f.vy * DT; if (--f.life <= 0 || solid(tile(s, Math.floor(f.x), Math.floor(f.y)))) { f.dead = 200; return null; } return { high: 0.5, wide: 0.2, stomp: false }; },
};
const wave = (f, d, v) => ({ kind: 'wave', x: f.x + d, y: f.y0, x0: f.x, y0: f.y0, vx: d * v, vy: 0, life: 120, clock: 0, dead: 0 });
const dart = (s, f, v, off = 0) => { const dx = s.x + off - f.x, dy = s.y - 0.4 - (f.y - 0.6), d = Math.max(0.5, Math.sqrt(dx * dx + dy * dy)); return { kind: 'dart', x: f.x, y: f.y - 0.6, x0: f.x, y0: f.y, vx: (dx / d) * v, vy: (dy / d) * v, life: 170, clock: 0, dead: 0 }; };
const drift = (f, x, v) => { const g = clamp(x, f.from + 1, f.to); f.x += clamp(g - f.x, -v * DT, v * DT); }, turnTo = (f, mode) => { f.mode = mode; f.clock = 0; };
/** Waking up when the fox arrives, and going back to sleep if she leaves. Returns true while asleep */
function asleep(s, f) { if (f.mode === 'wait') { f.clock = 0; if (s.x > f.from && s.x < f.to + 4) { turnTo(f, 'hover'); f.n = 0; s.news.push({ kind: 'roar', style: f.style }); } return true; } if (s.x < f.from - 8) { f.mode = 'wait'; f.y = f.y0 - 7; return true; } return false; }
function slam(s, f, waves, v) { f.y = f.y0; s.news.push({ kind: 'slam', x: f.x, y: f.y }); if (waves) s.fresh = [-1, 1].map((d) => wave(f, d, v)); }
/** The Crow King's other fights, one for each world */
const STYLES = {
  // World 2: he only comes down when the tide is out. While it's in, he throws feathers
  tide(s, f) {
    if (asleep(s, f)) return; const top = f.y0 - 7, rage = f.hp0 - f.hp, wet = s.sea < f.y0 + 0.4;
    if (f.mode === 'hover') { drift(f, s.x, 6); f.y += (top + sin(f.clock / 14) * 0.35 - f.y) * 0.08; if (wet) { if (f.clock % (84 - rage * 12) === 60) { s.fresh = [dart(s, f, 6 + rage * 0.8)]; s.news.push({ kind: 'throw' }); } if (f.clock > 900) f.clock = 0; } else if (f.clock > 92 - rage * 18) { turnTo(f, 'aim'); s.news.push({ kind: 'aim' }); } }
    else if (f.mode === 'aim') { f.y -= 0.8 * DT; if (wet) turnTo(f, 'hover'); else if (f.clock > 32 - rage * 4) turnTo(f, 'dive'); }
    else if (f.mode === 'dive') { f.y += (16 + rage * 2) * DT; if (f.y >= f.y0) { turnTo(f, 'stuck'); slam(s, f, true, 4.6 + rage); } }
    else if (f.mode === 'stuck') { if (f.clock > 95 || wet) turnTo(f, 'rise'); }
    else { f.y += (top - f.y) * 0.05; if (f.clock > 50) turnTo(f, 'hover'); }
  },
  // World 3: he hides in the dust and dives several times in a row. Only the last one sticks
  sand(s, f) {
    if (asleep(s, f)) return; const top = f.y0 - 5.5, rage = f.hp0 - f.hp; f.hide = f.mode === 'hover' || f.mode === 'skim';
    if (f.mode === 'hover') { drift(f, s.x, 7.5); f.y += (top + sin(f.clock / 14) * 0.35 - f.y) * 0.08; if (f.clock > 88 - rage * 14) { turnTo(f, 'aim'); f.n = 0; s.news.push({ kind: 'aim' }); } }
    else if (f.mode === 'aim') { f.y -= 0.8 * DT; if (f.clock > (f.n ? 24 : 34) - rage * 2) turnTo(f, 'dive'); }
    else if (f.mode === 'dive') { f.y += (16 + rage * 2) * DT; if (f.y >= f.y0) { const last = f.n >= 1 + (rage > 1 ? 1 : 0); slam(s, f, last || rage > 0, 4.4 + rage * 0.8); turnTo(f, last ? 'stuck' : 'skim'); f.n++; } }
    else if (f.mode === 'skim') { f.y += (top + 0.6 - f.y) * 0.13; drift(f, s.x, 8.5); if (f.clock > 38) { turnTo(f, 'aim'); s.news.push({ kind: 'aim' }); } }
    else if (f.mode === 'stuck') { if (f.clock > 95) turnTo(f, 'rise'); }
    else { f.y += (top - f.y) * 0.05; if (f.clock > 50) turnTo(f, 'hover'); }
  },
  // World 4: he puts out the lights and swoops in the dark. Lighting a lantern dazzles him
  dark(s, f) {
    if (asleep(s, f)) return; const top = f.y0 - 6, rage = f.hp0 - f.hp;
    if (s.lit > 0 && !s.dim && ['hover', 'aim', 'swoop'].includes(f.mode)) { turnTo(f, 'dive'); s.news.push({ kind: 'dazzle', x: f.x, y: f.y }); }
    if (f.mode === 'hover') { if (!f.clock || f.side == null) f.side = s.x > (f.from + f.to) / 2 ? -1 : 1; drift(f, f.side < 0 ? f.from + 1 : f.to, 9); f.y += (top - f.y) * 0.08; if (f.clock > 80 - rage * 14) { turnTo(f, 'aim'); s.news.push({ kind: 'aim' }); } }
    else if (f.mode === 'aim') { if (f.clock > 36 - rage * 5) { turnTo(f, 'swoop'); f.sx = f.x; f.ex = f.side < 0 ? f.to : f.from + 1; } }
    else if (f.mode === 'swoop') { const p = f.clock / (84 - rage * 12); f.x = f.sx + (f.ex - f.sx) * p; f.y = top + sin(Math.min(1, p) * Math.PI) * 5.6; if (p >= 1) { f.side *= -1; f.n++; turnTo(f, f.n % 2 ? 'aim' : 'hover'); if (rage) { s.fresh = [dart(s, f, 6.5)]; s.news.push({ kind: 'throw' }); } } }
    else if (f.mode === 'dive') { f.y += 13 * DT; if (f.y >= f.y0) { turnTo(f, 'stuck'); slam(s, f, false); s.lit = Math.max(s.lit, 150); } }
    else if (f.mode === 'stuck') { if (f.clock > 135) { turnTo(f, 'rise'); s.lit = 0; s.dim = 120; } }
    else { f.y += (top - f.y) * 0.05; if (f.clock > 50) { f.side = null; turnTo(f, 'hover'); } }
  },
  // World 5: he drives a stamping machine. It overheats, and then you can reach him on top
  machine(s, f) {
    const rage = f.hp0 - f.hp, n = s.level.beat; if (f.mode === 'wait') { f.high = 3.9; f.wide = 1.5; f.clock = 0; f.y = f.y0; if (s.x > f.from) { turnTo(f, 'march'); f.n = 0; f.step = 0; f.dir = -1; s.news.push({ kind: 'roar', style: f.style }); } return; }
    if (s.x < f.from - 8) { f.mode = 'wait'; return; } f.high = f.mode === 'stuck' ? Math.max(1.9, f.high - 6 * DT) : Math.min(3.9, f.high + 4 * DT);
    if (f.mode === 'march') { const q = s.t % (n * 2); if (q === 0) { f.dir = s.x > f.x ? 1 : -1; f.n++; } if (q < 16) { f.x = clamp(f.x + f.dir * (4.6 + rage * 1.3) * DT, f.from + 2, f.to); f.step = q / 16; } if (q === 16) { f.step = 0; s.news.push({ kind: 'clank', x: f.x, y: f.y }); if (f.n % 3 === 0) s.fresh = [-1, 1].map((d) => ({ ...wave(f, d, 4.6 + rage), x: f.x + d * 1.6 })); } if (f.n % 3 === 1 && q === n) { s.fresh = [dart(s, { x: f.x, y: f.y - 3 }, 6 + rage)]; s.news.push({ kind: 'throw' }); } if (f.n >= 8 && q === 17) { turnTo(f, 'stuck'); s.news.push({ kind: 'steam', x: f.x, y: f.y - 3 }); } }
    else if (f.mode === 'stuck') { if (f.clock > 200) { turnTo(f, 'march'); f.n = 0; } }
    else if (f.clock > 50) { turnTo(f, 'march'); f.n = 0; }
  },
  // World 6: a chase. He tires at each of his perches, and that's when you can land on him
  chase(s, f) {
    if (f.i == null) f.i = Math.min(f.spots.length - 1, f.spots.filter((p) => p[0] < s.check.x).length); while (f.i < f.spots.length - 1 && s.x > f.spots[f.i][0] + 8) f.i++; const at = f.spots[f.i]; f.to = f.spots.at(-1)[0] + 6; if (f.mode === 'wait') { f.clock = 0; f.x = at[0]; f.y = at[1]; if (s.x > f.from) { turnTo(f, 'stuck'); s.news.push({ kind: 'roar', style: f.style }); } return; }
    f.high = 1.5; f.wide = 1.15; f.float = true;
    if (f.mode === 'rise') { f.y -= 7 * DT; if (f.clock > 26) { turnTo(f, 'swoop'); f.i = Math.min(f.i + 1, f.spots.length - 1); } return; }
    const dx = at[0] - f.x, dy = at[1] + sin(s.t / 22) * 0.4 - f.y; f.x += clamp(dx * 0.05, -13 * DT, 13 * DT); f.y += clamp(dy * 0.07, -9 * DT, 9 * DT); f.mode = near(dx, 0, 1) && near(dy, 0, 1.2) ? 'stuck' : 'swoop'; if (f.clock % 105 === 0 && near(f.x, s.x, 13) && !near(f.x, s.x, 5)) { s.fresh = [dart(s, f, 6 + (f.hp0 - f.hp) * 0.7)]; s.news.push({ kind: 'throw' }); }
  },
  // World 7: a bit of everything
  last(s, f) {
    if (asleep(s, f)) return; const top = f.y0 - 6, rage = f.hp0 - f.hp;
    if (f.mode === 'hover') { drift(f, s.x, 7); f.y += (top + sin(f.clock / 14) * 0.35 - f.y) * 0.08; if (f.clock === 30) { s.fresh = [-2.4, 0, 2.4].slice(0, 1 + Math.min(2, rage)).map((o) => dart(s, f, 6.2, o)); s.news.push({ kind: 'throw' }); } if (f.clock > 84 - rage * 9) { turnTo(f, 'aim'); s.news.push({ kind: 'aim' }); f.next = f.n % 2 ? 'dive' : 'swoop'; f.n++; f.sx = null; } }
    else if (f.mode === 'aim') { if (f.next === 'swoop') { const e = s.x > (f.from + f.to) / 2 ? f.from + 1 : f.to; if (f.sx == null) f.sx = e; drift(f, f.sx, 13); if (f.clock > 44) { turnTo(f, 'swoop'); f.sx = f.x; f.ex = f.x < (f.from + f.to) / 2 ? f.to : f.from + 1; } } else if (f.clock > 30 - rage * 3) turnTo(f, 'dive'); }
    else if (f.mode === 'swoop') { const p = f.clock / (82 - rage * 7); f.x = f.sx + (f.ex - f.sx) * p; f.y = top + sin(Math.min(1, p) * Math.PI) * 5.6; if (p >= 1) turnTo(f, 'hover'); }
    else if (f.mode === 'dive') { f.y += (17 + rage * 1.6) * DT; if (f.y >= f.y0) { const again = rage > 1 && !f.twice; slam(s, f, true, 4.6 + rage * 0.8); f.twice = again; turnTo(f, again ? 'skim' : 'stuck'); } }
    else if (f.mode === 'skim') { f.y += (top + 0.6 - f.y) * 0.13; drift(f, s.x, 8.5); if (f.clock > 38) { f.next = 'dive'; turnTo(f, 'aim'); s.news.push({ kind: 'aim' }); } }
    else if (f.mode === 'stuck') { if (f.clock > 86) turnTo(f, 'rise'); }
    else { f.y += (top - f.y) * 0.05; if (f.clock > 50) turnTo(f, 'hover'); }
  },
};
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
export function again(level, moves, most, heard, hard = false) {
  const s = begin(level, hard); let next = 0, go = {}; while (s.t < most && !s.won && !s.over) { if (moves[next]?.[0] === s.t) go = unbits(moves[next++][1]); step(s, go); if (heard) for (const n of s.news) heard(n); } s.used = next; return s;
}
