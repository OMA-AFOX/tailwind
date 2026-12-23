// Tailwind: ties the rules, the pictures, the sound and the buttons together.
import { DT, MOVE, TILE as T, VERSION, again, begin, bits as pressed, step, tile } from './game.js';
import { LEVELS } from './levels.js';
import { drawEnding } from './ending.js';
import { SPOTS, makeMap } from './map.js';
import { add, fromFile, fromLink, link, load, same, store, tidy, toFile } from './save.js';
import { arcade } from './scores.js';
import * as sound from './sound.js';
import { banner, fox, pinwheel, shroom } from './sprites.js';
import { boxStamp, crumbleStamp, dot, featherStamp, foeStamp, fogStamp, raftStamp, resizeStamps, seedStamp, shroomStamp } from './stamps.js';
import { THEMES, backdrop, terrain } from './world.js';

const $ = (id) => document.getElementById(id), stage = $('stage'), g = stage.getContext('2d', { alpha: false }), map = makeMap(), TOP = 18000; // times over five minutes can't be posted
let s = null, level = 0, moves = [], last = -1, frozen = false, marked = 0, won = null;
const board = arcade('tailwind', { boards: [...LEVELS.map((L, i) => [`tailwind-${i + 1}`, `${i + 1}. ${L.name}`]), ['tailwind', 'The whole island']], own: true });

// ---- keeping your place ----
let save = load(), kept = true; const gift = fromLink(), had = save; if (gift) save = add(save, gift);
const keep = () => (kept = store(save));
/** Notes exactly where the fox is, by keeping every button pressed so far. Going back in plays them again in an instant. */
function mark() { if (!s || s.won || s.t < 90) return; marked = s.t; save.run = { level, steps: s.t, version: VERSION, moves }; keep(); }
if (save.run && save.run.version !== VERSION) save.run = null;
let mode = 'title', w = 1, h = 1, dpr = 1, ts = 40, time = 0, first = true;
const go = { left: false, right: false, jump: false, press: false };

// ---- the map ----
let at = Math.min(7, save.at), goal = at, facing = 1; const open = () => Math.min(7, save.done), far = () => (save.done > 7 ? 8 : open()), shiny = () => total() === 24, gold = () => shiny() && (save.seen & 2) > 0 && !save.plain; // spot 8 is the jetty to the next world
function walk(to) { if (to < 0 || to > far() || mode !== 'map') return; goal = to; card(); sound.fx.tick(); }
const tell = (secs) => (secs < 60 ? `${secs.toFixed(1)}s` : `${Math.floor(secs / 60)}:${(Math.floor(secs * 10) / 10 % 60).toFixed(1).padStart(4, '0')}`);
function card() {
  const next = goal === 8; $('play').hidden = next; $('next').disabled = goal >= far(); $('prev').disabled = goal === 0; $('mapcard').classList.toggle('world', next); if (next) { $('number').textContent = 'World 2'; $('name').textContent = 'Across the water'; $('found').innerHTML = ''; $('time').textContent = 'The Crow King flew this way. More islands are on their way.'; return; }
  const L = LEVELS[goal]; sound.ready(L.theme); if (goal === 7) sound.ready('king'); $('name').textContent = L.name; $('number').textContent = `Level ${goal + 1}`; $('found').innerHTML = [0, 1, 2].map((i) => `<i class="${save.feathers[goal] & (1 << i) ? 'got' : ''}"></i>`).join(''); $('time').textContent = save.best[goal] ? `Best time ${tell(save.best[goal])}` : save.done > goal ? '' : 'Not finished yet'; }
function toMap() { mode = 'map'; s = null; if (save.run) { save.run = null; keep(); } show('map'); card(); sound.music('map'); tally(); }
const tally = () => { $('total').textContent = shiny() ? 'All 24 feathers' : `${total()} of 24`; $('again').hidden = save.done < 8; $('all').classList.toggle('full', shiny()); $('tail').hidden = !shiny(); $('tail').textContent = `Golden tail ${save.plain ? 'off' : 'on'}`; };
const total = () => save.feathers.reduce((n, f) => n + (f & 1) + ((f >> 1) & 1) + ((f >> 2) & 1), 0);
function show(name) { document.body.dataset.mode = name; for (const id of ['titlecard', 'mapcard', 'pause', 'finish', 'savecard', 'ending']) $(id).hidden = true; if (name === 'title') $('titlecard').hidden = false; if (name === 'map') $('mapcard').hidden = false; if (name === 'pause') $('pause').hidden = false; if (name === 'finish') $('finish').hidden = false; if (name === 'ending') $('ending').hidden = false; }

// ---- a level ----
let land = null, sky = null, cam = { x: 0, y: 0, ahead: 0, shake: 0 }, bits = [], look = {}, was = {}, acc = 0, curtain = null, told = null, motes = [], bumps = [], pops = [];
function startLevel(i, run = null) {
  level = i; const flags = []; if (run) { s = again(LEVELS[i], run.moves, run.steps, (n) => { if (n.kind === 'check') flags.push(n.x); }); s.news = []; moves = run.moves; last = moves.at(-1)?.[1] ?? 0; frozen = true; } else { s = begin(LEVELS[i]); moves = []; last = 0; frozen = false; save.run = null; } marked = s.t; won = null; fit(); land = terrain(LEVELS[i], ts * dpr); sky = backdrop(LEVELS[i].theme, stage.width, stage.height); resizeStamps(ts * dpr); slow = 0; bits = []; bumps = []; pops = []; told = null; acc = 0; go.press = false; look = { wag: 0, flow: 0, run: 0, stride: 0, glide: 0, squash: 0, spin: 0.5, speed: 0, checks: new Set(flags), press: new Map(), time: 0, gold: gold() }; was = { x: s.x, y: s.y };
  cam = { x: s.x - w / ts / 2, y: 0, ahead: 0, shake: 0 }; aimCamera(1); was = { x: s.x, y: s.y, cx: cam.x, cy: cam.y }; const kinds = { puff: 26, leaf: 26, glow: 34, spray: 16, snow: 70, streak: 26, ember: 34 }, kind = THEMES[LEVELS[i].theme].motes; motes = Array.from({ length: kinds[kind] }, () => ({ x: Math.random(), y: Math.random(), z: 0.4 + Math.random() * 0.9, p: Math.random() * 7 })); mode = 'level'; show('level'); hud(); $('record').textContent = save.best[i] ? `Best ${tell(save.best[i])}` : ''; sound.music(LEVELS[i].theme); $('banner').innerHTML = `<small>Level ${i + 1}</small>${LEVELS[i].name}`; $('banner').className = ''; void $('banner').offsetWidth; $('banner').className = 'on';
}
/** Back to the middle of the level you left */
function rejoin() { const run = save.run; at = goal = run.level; wipe(() => { startLevel(run.level, run); if (s.won) { save.run = null; toMap(); } }); }
/** Closes a circle of dark around the fox, does something, then opens it again */
function wipe(then) { if (curtain) return; curtain = { t: 0, then }; }
let shownTime = '';
/** The clock stops the moment the pinwheel turns, and while the game is paused */
function tick() { const text = tell((s.t - s.won) / 60); if (text !== shownTime) $('clock').textContent = shownTime = text; }
function hud() { $('hearts').innerHTML = [0, 1, 2].map((i) => `<i class="${i < s.hearts ? 'full' : ''}"></i>`).join(''); $('seeds').textContent = s.seeds; $('feathers').innerHTML = [0, 1, 2].map((i) => `<i class="${s.feathers & (1 << i) ? 'got' : save.feathers[level] & (1 << i) ? 'had' : ''}"></i>`).join(''); }
const burst = (n, x, y, o) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = (o.v || 3) * (0.35 + Math.random() * 0.8); bits.push({ x, y, vx: Math.cos(a) * v + (o.vx || 0), vy: Math.sin(a) * v * (o.flat || 1) - (o.up || 0), g: o.g ?? 9, life: (o.life || 0.6) * (0.6 + Math.random() * 0.6), age: 0, r: (o.r || 0.1) * (0.6 + Math.random() * 0.8), c: Array.isArray(o.c) ? o.c[i % o.c.length] : o.c, kind: o.kind }); } };
const pop = (text, x, y) => pops.push({ text, x, y, age: 0 });
function happen(n) {
  window.__tailwind.heard?.(n);
  const t = THEMES[LEVELS[level].theme]; sound.fx[n.kind]?.(n.hard);
  if (n.kind === 'jump') { look.squash = -0.2; burst(5, n.x, n.y, { c: '#ffffffb0', v: 1.6, flat: 0.3, g: -1, life: 0.35, r: 0.12 }); }
  if (n.kind === 'land') { look.squash = n.hard ? 0.26 : 0.14; if (n.hard) burst(7, n.x, n.y, { c: '#ffffffb0', v: 2.4, flat: 0.25, g: -1, life: 0.4, r: 0.13 }); }
  if (n.kind === 'seed') burst(6, n.x, n.y, { c: ['#fff', '#ffd76a'], v: 2, g: -2, life: 0.4, r: 0.06 });
  if (n.kind === 'box') { bumps.push({ x: Math.floor(n.x), y: n.y, t: 0 }); burst(9, n.x, n.y, { c: ['#fff', '#ffb52e'], v: 3, up: 3, r: 0.09 }); pop('+5', n.x, n.y - 0.4); }
  if (n.kind === 'feather') { burst(24, n.x, n.y, { c: ['#ffc928', '#fff3c4', '#ff9f2e'], v: 5, g: 2, life: 0.9, r: 0.1 }); pop('Golden feather', n.x, n.y - 0.6); }
  if (n.kind === 'stomp') { burst(10, n.x, n.y - 0.3, { c: [t.accent, '#fff'], v: 4, r: 0.1 }); cam.shake = Math.max(cam.shake, 0.12); }
  if (n.kind === 'spring') { look.press.set(`${Math.floor(n.x)},${n.y}`, 1); look.squash = -0.3; burst(8, n.x, n.y, { c: ['#ffd2d8', '#fff'], v: 3, up: 3 }); }
  if (n.kind === 'hurt') { cam.shake = 0.35; burst(10, n.x, n.y - 0.5, { c: ['#e8483f', '#fff'], v: 5 }); navigator.vibrate?.(60); } if (n.kind === 'splash') burst(22, n.x, n.y, { c: ['#dff6f5', '#2fb6c4'], v: 4, up: 5, g: 16, r: 0.12, life: 0.8 });
  if (n.kind === 'crumble') burst(9, n.x, n.y + 0.2, { c: ['#c4b8ab', '#9a8f86'], v: 1.6, g: 16, r: 0.14, life: 0.8 }); if (n.kind === 'shatter') burst(10, n.x, n.y - 0.2, { c: ['#dff4ff', '#9fd2f2'], v: 4, g: 14 });
  if (n.kind === 'check') { look.checks.add(n.x); burst(16, n.x, n.y - 1.5, { c: ['#19b5a5', '#ffd23f', '#fff'], v: 4, g: 5, life: 0.8 }); pop('Checkpoint', n.x, n.y - 2.1); } if (n.kind === 'roar') { cam.shake = 0.3; sound.music('king'); } if (n.kind === 'slam') { cam.shake = 0.6; burst(20, n.x, n.y, { c: ['#c98aac', '#8a5c86'], v: 5, up: 3, g: 14, r: 0.16 }); }
  if (n.kind === 'king') { cam.shake = 0.4; burst(26, n.x, n.y - 1, { c: ['#4f3f73', '#241c3b', '#ffd23f'], v: 7, up: 2, g: 5, life: 1.2, r: 0.17 }); if (!n.hp) { pop('The winds are free!', n.x, n.y - 2); sound.music('roost'); } } if (n.kind === 'back' && n.again) { sound.fx.back(); if (s.x < 1e9 && LEVELS[level].theme === 'roost') sound.music('roost'); }
  if (n.kind === 'won') { burst(50, n.x, n.y - 2.5, { c: ['#ff6f59', '#ffd23f', '#19b5a5', '#fff'], v: 8, g: 4, life: 1.6, r: 0.12 }); record(); setTimeout(finish, 1700); }
  if (['hurt', 'fall', 'back', 'seed', 'box', 'feather', 'check'].includes(n.kind)) hud();
}
/** Saved the moment the pinwheel turns, not after the celebration */
function record() {
  const i = level, steps = s.t - s.won, secs = steps / 60, before = save.best[i], news = i === save.done; save.best[i] = before ? Math.min(before, secs) : secs; save.feathers[i] |= s.feathers; if (news) save.done = i + 1; save.at = i; save.run = null; keep(); won = { secs, before, news };
  if (steps < TOP) board.end(steps, moves, undefined, `tailwind-${i + 1}`); $('brag').hidden = !board.live || steps >= TOP;
}
function finish() {
  if (mode !== 'level' || !s?.won || !won) return; const i = level, { secs, before, news } = won;
  $('fname').textContent = i === 7 && news ? 'All eight winds are free' : LEVELS[i].name; $('fline').textContent = i === 7 && news ? 'The Crow King has flown, and every pinwheel on the island is turning.' : news ? 'The wind is back, and the way ahead is clear.' : 'The pinwheel is still turning nicely.'; $('fstats').innerHTML = `<li><b>${tell(secs)}</b>${before && secs < before ? 'New best time' : 'Time'}</li><li><b>${s.seeds}</b>Seeds</li><li><b>${[0, 1, 2].filter((k) => save.feathers[i] & (1 << k)).length} of 3</b>Feathers</li>`; $('onward').textContent = due() ? 'Carry on' : 'Back to the map'; mode = 'finish'; show('finish'); $('onward').focus({ preventScroll: true });
}
/** Which ending is waiting to be seen: 1 for beating the Crow King, 2 for finding every feather */
const due = () => (save.done < 8 ? 0 : !(save.seen & 1) ? 1 : shiny() && !(save.seen & 2) ? 2 : 0);
let act = 0, began = 0;
function ending(n) {
  act = n; began = time; s = null; save.seen |= n; keep(); mode = 'ending'; const left = 24 - total(), whole = save.best.reduce((a, b) => a + b, 0), more = n === 1 && shiny();
  $('ending').classList.toggle('gold', n === 2); $('eworld').textContent = n === 2 ? 'World 1, every feather found' : 'World 1 complete'; $('etitle').textContent = n === 2 ? 'A golden tail' : 'The wind is back';
  $('eline').textContent = n === 2 ? 'You found all 24 golden feathers, and they’ve turned your tail to gold. Wear it in any level. The feather stone on the map is shining too.' : 'You beat the Crow King, and all eight pinwheels are turning. He got away, though, towards the other islands.';
  $('estats').innerHTML = `<li><b>8 of 8</b>Levels</li><li><b>${total()} of 24</b>Feathers</li><li><b>${tell(whole)}</b>Best times in all</li>`; $('ehint').hidden = n === 2 || more; $('ehint').textContent = `${left} golden feather${left === 1 ? ' is' : 's are'} still hidden on the island. Find ${left === 1 ? 'it' : 'them all'} for a special reward.`;
  $('ego').textContent = more ? 'Open your reward' : 'Back to the map'; show('ending'); sound.music(n === 2 ? 'meadow' : 'hills'); sound.fx.won(); if (n === 2) setTimeout(() => mode === 'ending' && act === 2 && sound.fx.feather(), 3300); $('ego').focus({ preventScroll: true });
}
function leaveEnding() { if (mode !== 'ending' || curtain) return; const more = act === 1 && shiny(); wipe(() => { if (more) return ending(2); at = goal = 7; toMap(); walk(8); }); }
function onward() { if (mode !== 'finish') return; const i = level; if (due()) return wipe(() => ending(due())); wipe(() => { at = goal = i; toMap(); if (i < 7 && save.done > i) { goal = i + 1; save.at = goal; keep(); card(); } }); }
function pause(on) { if (on && mode === 'level' && !s.won) { mark(); mode = 'pause'; show('pause'); $('resume').focus({ preventScroll: true }); } else if (!on && mode === 'pause') { mode = 'level'; show('level'); } }

// ---- drawing ----
function fit() { ts = Math.min(h / 14.5, w / 12) * (window.__tailwind?.zoom || 1); ts = Math.round(ts * dpr * 8) / 8 / dpr; }
// Big sharp screens have more pixels than some computers can paint sixty times a second, so there's a limit, and it drops if frames come late
let limit = 3.2e6, slow = 0, eased = 0;
function pace(ms) { if (document.hidden || mode !== 'level' || curtain || ms > 200) return; eased += (ms - eased) * 0.05; slow = eased > 21 ? slow + 1 : Math.max(0, slow - 2); if (slow > 90 && limit > 0.9e6) { limit *= 0.6; slow = 0; eased = 16; resize(); } }
function resize() { w = innerWidth; h = innerHeight; dpr = Math.min(2, devicePixelRatio || 1, Math.sqrt(limit / (w * h))); stage.width = Math.round(w * dpr); stage.height = Math.round(h * dpr); fit(); if (s) { land = terrain(LEVELS[level], ts * dpr); sky = backdrop(LEVELS[level].theme, stage.width, stage.height); resizeStamps(ts * dpr); aimCamera(1); was = { x: s.x, y: s.y, cx: cam.x, cy: cam.y }; } }
function aimCamera(k) {
  const cols = w / ts, rows = h / ts, tall = h > w, low = tall ? 5.4 : 0; cam.ahead += ((s.face * Math.min(3.2, cols * 0.13) + s.vx * 0.12) - cam.ahead) * Math.min(1, k * 0.35); const x = Math.max(0, Math.min(s.W - cols, s.x + cam.ahead - cols / 2)); let y = s.y - rows * (tall ? 0.52 : 0.6); y = Math.min(s.H - rows + low, y); if (s.H + low > rows) y = Math.max(Math.min(THEMES[LEVELS[level].theme].dark ? 0 : -1.5, s.H - rows + low), y); cam.x += (x - cam.x) * Math.min(1, k); cam.y += (y - cam.y) * Math.min(1, k * (s.vy > 12 ? 1.6 : 0.6));
}
function drawLevel(dt, k) {
  const L = LEVELS[level], t = THEMES[L.theme], S = ts * dpr, cols = w / ts, rows = h / ts, sh = cam.shake * cam.shake * 0.9, cx = was.cx + (cam.x - was.cx) * k + (Math.random() - 0.5) * sh, cy = was.cy + (cam.y - was.cy) * k + (Math.random() - 0.5) * sh; sky(g, cx, cy, S);
  const X0 = Math.floor(cx) - 1, X1 = Math.ceil(cx + cols) + 1, Y0 = Math.max(0, Math.floor(cy) - 1), Y1 = Math.min(s.H, Math.ceil(cy + rows) + 1), put = (x, y, f) => { g.save(); g.setTransform(S, 0, 0, S, (x - cx) * S, (y - cy) * S); f(); g.restore(); }; g.save(); g.setTransform(S, 0, 0, S, -cx * S, -cy * S);
  // rising air and gusts
  for (const W of L.winds) if (W.x1 > cx && W.x0 < cx + cols) { if (W.up) { const f = g.createLinearGradient(W.x0, 0, W.x1, 0); f.addColorStop(0, '#ffffff00'); f.addColorStop(0.5, t.dark ? '#ffffff18' : '#ffffff38'); f.addColorStop(1, '#ffffff00'); g.fillStyle = f; for (let i = 0; i < 8; i++) { g.globalAlpha = (i + 1) / 9; g.fillRect(W.x0, W.y0 + i * 0.3, W.x1 - W.x0, 0.3); } g.globalAlpha = 1; g.fillRect(W.x0, W.y0 + 2.4, W.x1 - W.x0, W.y1 - W.y0 - 2.4); g.strokeStyle = '#ffffffc0'; g.lineWidth = 0.06; g.lineCap = 'round'; const H = W.y1 - W.y0; for (let i = 0; i < H * 0.9; i++) { const p = (time * (0.34 + (i % 3) * 0.08) + i * 0.37) % 1, x = W.x0 + 0.3 + ((i * 0.618) % 1) * (W.x1 - W.x0 - 0.6), y = W.y1 - p * H; g.globalAlpha = Math.sin(p * 3.14) * 0.75; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 0.18, y - 0.5, x, y - 1.1); g.stroke(); } g.globalAlpha = 1; } else { const blow = !W.every || s.t % W.every < W.on, soon = W.every && s.t % W.every > W.every - 30, a = blow ? 0.75 : soon ? 0.2 : 0; W.see = (W.see || 0) + (a - (W.see || 0)) * Math.min(1, dt * 6); if (W.see > 0.02) { g.strokeStyle = '#ffffff'; g.lineWidth = 0.055; g.lineCap = 'round'; const wide = W.x1 - W.x0; for (let i = 0; i < wide * 1.3; i++) { const p = (time * Math.abs(W.push) * 0.055 * (1 + (i % 4) * 0.2) + i * 0.618) % 1, d = Math.sign(W.push), x = d > 0 ? W.x0 + p * wide : W.x1 - p * wide, y = cy + ((i * 0.377) % 1) * rows; g.globalAlpha = W.see * Math.sin(p * 3.14) * 0.8; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + d * 0.6, y - 0.16, x + d * 1.2, y + 0.16, x + d * 2, y); g.stroke(); } g.globalAlpha = 1; } } }
  g.restore();
  put(L.goal.x, L.goal.y, () => pinwheel(g, t.accent, look.spin, s.won > 0, 1.25)); for (const c of L.checks) if (c.x > X0 && c.x < X1) put(c.x, c.y, () => banner(g, look.checks.has(c.x) || s.check.x >= c.x, time)); for (const m of s.movers) if (m.x + m.w > X0 && m.x < X1) put(m.px + (m.x - m.px) * k, m.py + (m.y - m.py) * k, () => raftStamp(g, m.w, L.theme));
  g.setTransform(1, 0, 0, 1, 0, 0); if (t.dark && cy < 0) { g.fillStyle = t.body; g.fillRect(0, 0, stage.width, Math.ceil(-cy * S) + 1); } land.draw(g, cx, cy, cols, rows);
  for (let x = Math.max(0, X0); x < Math.min(s.W, X1); x++) for (let y = Y0; y < Y1; y++) { const q = s.grid[y * s.W + x]; if (!q || q === T.ground || q === T.ice) continue; if (q === T.seed) put(x + 0.5, y + 0.5 + Math.sin(time * 2.4 + x * 0.7) * 0.07, () => seedStamp(g, time + x)); else if (q === T.box || q === T.used) { const b = bumps.find((v) => v.x === x && v.y === y); put(x, y - (b ? Math.sin(Math.min(1, b.t / 0.18) * 3.14) * 0.35 : 0), () => boxStamp(g, q === T.used, time)); } else if (q === T.spring) { const id = `${x},${y}`, p = look.press.get(id) || 0; put(x + 0.5, y + 1, () => (p > 0 ? shroom(g, Math.sin(p * 9) * p * 0.8) : shroomStamp(g))); if (p) look.press.set(id, Math.max(0, p - dt * 2.4)); } else if (q === T.crumble) { const c = s.crumble.find((v) => v.at === y * s.W + x && v.left > 0); put(x + (c ? Math.sin(time * 70) * 0.04 : 0), y, () => crumbleStamp(g)); } }
  L.feathers.forEach((f, i) => { if (!(s.feathers & (1 << i)) && f.x > X0 && f.x < X1) put(f.x, f.y + Math.sin(time * 2 + i) * 0.1, () => featherStamp(g, time + i, save.feathers[level] & (1 << i))); });
  for (const f of s.foes) { if (f.x < X0 - 2 || f.x > X1 + 2 || (f.dead && f.y > s.H + 3) || f.dead >= 200 && f.kind !== 'king') continue; const ox = f.ox ?? f.x, oy = f.oy ?? f.y; put(ox + (f.x - ox) * k, oy + (f.y - oy) * k, () => { if (f.dead) { if (f.kind === 'king') g.rotate(f.dead * 0.08); else if (f.dead < 14) g.scale(1.25, 0.3); else g.scale(1, -0.8); } else { const face = f.kind === 'crow' ? (f.x > (f.px ?? f.x) ? -1 : 1) : f.kind === 'king' ? (s.x > f.x ? -1 : 1) : f.kind === 'wave' ? 1 : f.vx > 0 ? -1 : 1; if (f.kind === 'king' && f.mode === 'stuck') g.scale(1, 1); else g.scale(face, 1); } foeStamp(g, f, time + f.x0, t, L.theme); }); }
  // fox
  const fx = was.x + (s.x - was.x) * k, fy = was.y + (s.y - was.y) * k, near = Math.abs(s.x - was.x) < 2; if (!s.out || s.hearts <= 0 && s.out < 30) { if (!(s.hurt && Math.floor(s.hurt / 5) % 2)) put(near ? fx : s.x, (near ? fy : s.y) + 0.03, () => { if (s.out) g.rotate(-s.out * 0.08); g.scale(1.08, 1.08); fox(g, { ...look, air: !s.ground, vy: s.vy, face: s.face, time, hurt: s.hurt > 60 || s.out, happy: s.won > 20 }); }); }
  // water, in front
  if (t.water) { g.setTransform(S, 0, 0, S, -cx * S, -cy * S); const top = s.H - 2, wave = (x) => top + 0.22 + Math.sin(x * 1.3 + time * 2.2) * 0.07 + Math.sin(x * 0.6 - time * 1.4) * 0.06; for (let x = Math.max(0, X0); x < X1; x++) { if (tile(s, x, top) !== T.water) continue; let e = x; while (e < X1 && tile(s, e, top) === T.water && e < s.W) e++; const f = g.createLinearGradient(0, top, 0, s.H + 1); f.addColorStop(0, t.water[0] + 'd8'); f.addColorStop(1, t.water[1]); g.fillStyle = f; g.beginPath(); g.moveTo(x, s.H + 7); for (let q = x; q <= e; q += 0.25) g.lineTo(q, wave(q)); g.lineTo(e, s.H + 7); g.fill(); g.strokeStyle = '#e9fffb'; g.lineWidth = 0.09; g.beginPath(); for (let q = x; q <= e; q += 0.25) g.lineTo(q, wave(q)); g.stroke(); x = e; } }
  // bits
  g.setTransform(S, 0, 0, S, -cx * S, -cy * S); for (const b of bits) { b.age += dt; b.vy += b.g * dt; b.x += b.vx * dt; b.y += b.vy * dt; const a = 1 - b.age / b.life; if (a > 0) { g.globalAlpha = Math.min(1, a * 1.6); dot(g, b.x, b.y, b.r * (0.4 + a * 0.6), b.c); } } bits = bits.filter((b) => b.age < b.life); g.globalAlpha = 1;
  if (t.dark) { fogStamp(g, fx, fy - 0.5, 2.5, Math.max(10, cols * 0.55), cols + 4, rows + 4); }
  mote(t, cx, cy, cols, rows, dt); g.textAlign = 'center'; for (const p of pops) { p.age += dt; const a = Math.min(1, (1.5 - p.age) * 2); g.globalAlpha = Math.max(0, a); g.font = `800 ${0.62}px Nunito, "Avenir Next", "Trebuchet MS", sans-serif`; g.lineJoin = 'round'; g.lineWidth = 0.17; g.strokeStyle = '#3b2440'; const y = p.y - Math.min(1, p.age * 2.2) * 0.8; g.strokeText(p.text, p.x, y); g.fillStyle = '#fff6dc'; g.fillText(p.text, p.x, y); } pops = pops.filter((p) => p.age < 1.5); g.globalAlpha = 1; g.setTransform(1, 0, 0, 1, 0, 0);
}
function mote(t, cx, cy, cols, rows, dt) { const kind = t.motes; for (const m of motes) { const sp = { puff: [0.35, 0.1], leaf: [-0.5, 0.75], glow: [0.1, -0.12], spray: [-0.6, 0.05], snow: [-0.6, 1.25], streak: [-7, 5], ember: [0.3, -0.9] }[kind]; m.x += (sp[0] * m.z * dt) / cols; m.y += (sp[1] * m.z * dt) / rows; const X = (((m.x * cols - cx * (m.z - 0.3) + Math.sin(time * 0.9 + m.p) * 0.5) % (cols + 2)) + cols + 2) % (cols + 2) - 1 + cx, Y = (((m.y * rows - cy * 0.4) % (rows + 2)) + rows + 2) % (rows + 2) - 1 + cy; if (kind === 'leaf') { g.save(); g.translate(X, Y); g.rotate(time * 1.4 * m.z + m.p); g.fillStyle = m.p > 3.5 ? '#d9572f' : '#f0b13a'; g.beginPath(); g.ellipse(0, 0, 0.15 * m.z, 0.075 * m.z, 0, 0, 7); g.fill(); g.restore(); } else if (kind === 'streak') { g.strokeStyle = '#ffffff30'; g.lineWidth = 0.035; g.beginPath(); g.moveTo(X, Y); g.lineTo(X + 0.55 * m.z, Y - 0.4 * m.z); g.stroke(); } else { g.globalAlpha = kind === 'glow' || kind === 'ember' ? 0.35 + Math.sin(time * 2 + m.p) * 0.3 : 0.75; dot(g, X, Y, (kind === 'snow' ? 0.075 : 0.055) * m.z, kind === 'glow' ? '#9ff5ee' : kind === 'ember' ? '#ff9a4d' : '#ffffff'); g.globalAlpha = 1; } } }

function frame(now) {
  const gap = now - (frame.last || now), dt = Math.min(0.05, gap / 1000); frame.last = now; pace(gap); time += dt; requestAnimationFrame(frame); g.setTransform(1, 0, 0, 1, 0, 0);
  if (s) {
    if (mode === 'level' || mode === 'finish') { if (frozen && !curtain) frozen = false; for (acc = frozen ? 0 : Math.min(acc + dt, 0.1); acc >= DT; acc -= DT) { was = { x: s.x, y: s.y, cx: cam.x, cy: cam.y }; for (const f of s.foes) { f.ox = f.x; f.oy = f.y; } const use = window.__tailwind.auto ? window.__tailwind.auto[s.t] || {} : curtain ? {} : go, b = pressed(use); if (b !== last && !s.won) { moves.push([s.t, b]); last = b; } step(s, use); go.press = false; if (s.t - marked > 240) mark(); for (const n of s.news) happen(n); const v = Math.min(1, Math.abs(s.vx) / MOVE.speed); look.run += (v - look.run) * 0.25; look.wag += (3 + look.run * 8) * DT; look.flow += ((s.ground ? 0 : s.vy) - look.flow) * 0.3; look.stride += Math.abs(s.vx) * DT * 2.9; look.glide += ((s.gliding ? 1 : 0) - look.glide) * 0.22; look.squash *= 0.84; look.speed += ((s.won ? 13 : 0) - look.speed) * 0.03; look.spin += look.speed * DT; if (s.won === 40 || s.won > 40 && s.ground && s.won % 50 === 0 && s.won < 160) look.squash = -0.2; for (const b of bumps) b.t += DT; cam.shake = Math.max(0, cam.shake - DT * 0.9); aimCamera(0.13); if (look.gold && s.t % 6 === 0 && (Math.abs(s.vx) > 2 || !s.ground)) burst(1, s.x - s.face * 0.8, s.y - 0.7, { c: ['#ffc928', '#fff3c4'], v: 0.7, g: 1.5, life: 0.7, r: 0.07 }); if (s.gliding && s.t % 5 === 0) burst(1, s.x - s.face * 0.7, s.y - 1.1, { c: '#ffffffa0', v: 0.6, vx: -s.vx * 0.2, g: 0, life: 0.5, r: 0.06 }); }
      const near = LEVELS[level].signs.find((q) => s.x > q.x - 5 && s.x < q.x + 5 && Math.abs(s.y - q.y) < 8); if (near !== told) { told = near; $('hint').textContent = near?.text || $('hint').textContent; $('hint').classList.toggle('on', !!near); } }
    tick(); drawLevel(mode === 'pause' ? 0 : dt, mode === 'pause' ? 1 : acc / DT);
  } else if (mode === 'ending') { g.save(); g.scale(dpr, dpr); drawEnding(g, { w, h, t: time - began, gold: act === 2, themes: LEVELS.map((L) => L.theme) }); g.restore(); } else {
    const d = goal - at, v = Math.min(Math.abs(d), dt * 1.15) * Math.sign(d); at += v; if (v) { const a = SPOTS[Math.min(7, Math.floor(at))], b = SPOTS[Math.min(8, Math.floor(at) + 1)]; facing = (b[0] - a[0]) * v >= 0 ? 1 : -1; } g.save(); g.scale(dpr, dpr); map.draw(g, { w, h, dpr, at, face: facing, run: Math.abs(v) > 0.0001 ? 1 : 0, time, dt, open: open(), done: save.done, themes: LEVELS.map((L) => L.theme), title: mode === 'title', first, feathers: save.feathers, gold: gold() }); g.restore(); first = false;
  }
  if (curtain) { curtain.t += dt; const c = curtain, D = 0.42, k = c.t < D ? 1 - c.t / D : (c.t - D - 0.12) / D; if (c.t >= D && c.then) { const f = c.then; c.then = null; f(); } const e = Math.max(0, Math.min(1, k)), R = Math.hypot(w, h) * 0.62 * e * e * dpr, x = s ? (s.x - cam.x) * ts * dpr : stage.width / 2, y = s ? (s.y - 0.5 - cam.y) * ts * dpr : stage.height / 2; g.fillStyle = '#1b1433'; g.beginPath(); g.rect(0, 0, stage.width, stage.height); g.arc(x, y, R, 0, 7, true); g.fill('evenodd'); if (c.t > D * 2 + 0.12) curtain = null; }
}

// ---- buttons ----
function enter() { if (mode !== 'map' || curtain || goal === 8 || Math.abs(goal - at) > 0.02) return; sound.fx.open(); const i = goal; save.at = i; keep(); wipe(() => startLevel(i)); }

function begun() { if (mode !== 'title' || curtain) return; sound.wake(); if (save.run) rejoin(); else if (due()) wipe(() => ending(due())); else toMap(); }
// ---- the save card ----
const found = (v) => v.feathers.reduce((n, f) => n + (f & 1) + ((f >> 1) & 1) + ((f >> 2) & 1), 0), many = (n) => `${n} golden feather${n === 1 ? '' : 's'}`;
function saveCard(note = '') {
  $('savecard').hidden = false; $('mapcard').hidden = true; $('mine').textContent = save.done ? `You’ve finished ${save.done === 8 ? 'all eight levels' : `${save.done} level${save.done === 1 ? '' : 's'}`} and found ${many(found(save))}.` : 'You haven’t finished a level yet.';
  $('how').textContent = kept ? 'The game also saves by itself, even halfway through a level, so you can close it whenever you like.' : 'This browser isn’t keeping saves, perhaps because it’s a private window. Save to a file or copy a link before you go.'; $('said').textContent = note; if (!kept) $('more').open = true;
}
const shut = () => { $('savecard').hidden = true; if (mode === 'map') { $('mapcard').hidden = false; card(); tally(); } };
/** Adds a save from somewhere else to this one */
function take(v) { const both = add(save, v), news = !same(both, save); save = both; if (news) at = goal = Math.min(7, save.at); keep(); return news ? 'Added to your game.' : 'You already have everything in that save.'; }
$('keep').addEventListener('click', () => (mode === 'map' ? saveCard() : 0)); $('close').addEventListener('click', shut);
$('now').addEventListener('click', () => { keep(); navigator.storage?.persist?.().catch(() => {}); saveCard(kept ? 'Saved on this device.' : 'This browser wouldn’t keep it.'); });
$('file').addEventListener('click', async () => {
  const f = toFile(save); if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); $('said').textContent = 'Saved to a file.';
});
$('pick').addEventListener('change', async (e) => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; const v = await fromFile(f); if (!v) { $('said').textContent = 'That isn’t a Tailwind save.'; return; } const run = v.run?.version === VERSION && !same(add(save, v), save) ? v.run : null, note = take({ ...v, run: null }); if (run) { save.run = run; keep(); shut(); rejoin(); } else saveCard(note); });
$('open').addEventListener('click', () => $('pick').click()); $('link').addEventListener('click', async () => { const t = link(save); try { await navigator.clipboard.writeText(t); $('said').textContent = 'Link copied. It opens the game with this save.'; } catch { prompt('Copy this link:', t); } });
$('scores').addEventListener('click', () => board.open(goal === 8 ? 'tailwind' : `tailwind-${goal + 1}`)); $('brag').addEventListener('click', () => board.open()); $('scores').hidden = !board.live;
for (const n of ['pagehide', 'visibilitychange']) addEventListener(n, () => { if (n === 'pagehide' || document.hidden) mark(); }, true);
if (gift) { const news = !same(save, had); keep(); $('gift').hidden = false; $('gift').textContent = news ? `Save opened: ${save.done} of 8 levels and ${many(found(save))}.` : 'That save has nothing new for you.'; } else if (gift === null) { $('gift').hidden = false; $('gift').textContent = 'That save link is broken. Ask for a new one.'; }

$('start').textContent = save.done || save.at || save.run ? 'Carry on' : 'Start'; if (save.run) { $('where').hidden = false; $('where').textContent = `Level ${save.run.level + 1}, right where you left off`; } $('start').addEventListener('click', begun); $('play').addEventListener('click', enter); $('prev').addEventListener('click', () => walk(goal - 1)); $('next').addEventListener('click', () => walk(goal + 1)); $('resume').addEventListener('click', () => pause(false)); $('leave').addEventListener('click', () => { if (mode === 'pause') wipe(() => { at = goal = level; toMap(); }); }); $('onward').addEventListener('click', onward); $('ego').addEventListener('click', leaveEnding); $('again').addEventListener('click', () => { if (mode === 'map') wipe(() => ending(1)); }); $('tail').addEventListener('click', (e) => { save.plain = !save.plain; keep(); tally(); sound.fx.tick(); e.currentTarget.blur(); }); $('stop').addEventListener('click', () => pause(true));
$('sound').addEventListener('click', (e) => { sound.wake(); sound.mute(!sound.isMuted()); e.currentTarget.textContent = sound.isMuted() ? 'Sound off' : 'Sound on'; e.currentTarget.blur(); });
const KEYS = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', Space: 'jump', ArrowUp: 'jump', KeyW: 'jump', KeyZ: 'jump', KeyX: 'jump' };
addEventListener('keydown', (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey) return; const b = KEYS[e.code]; document.body.classList.remove('touch');
  if (mode === 'level') { if (b) { if (b === 'jump' && !e.repeat) go.press = true; go[b] = true; e.preventDefault(); } if ((e.code === 'Escape' || e.code === 'KeyP') && !e.repeat) pause(true); return; } if (e.repeat) return; if (mode === 'pause' && (e.code === 'Escape' || e.code === 'KeyP')) pause(false);
  if (mode === 'map') { if (!$('savecard').hidden) { if (e.code === 'Escape') shut(); return; } const d = { ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0], ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1] }[e.code]; if (d) { e.preventDefault(); if (Math.abs(goal - at) > 0.3) return; const [x, y] = SPOTS[goal], best = [goal - 1, goal + 1].filter((i) => i >= 0 && i <= far()).map((i) => { const X = SPOTS[i][0] - x, Y = SPOTS[i][1] - y; return [(X * d[0] + Y * d[1]) / Math.hypot(X, Y), i]; }).sort((p, q) => q[0] - p[0])[0]; if (best && best[0] > 0.12) walk(best[1]); } if (e.code === 'Space' || e.code === 'Enter') { if (!e.target.closest?.('#play, #again, #tail, #tools button')) { e.preventDefault(); enter(); } } }
});
addEventListener('keyup', (e) => { const b = KEYS[e.code]; if (b) go[b] = false; }); addEventListener('blur', () => { letGo(); pause(true); });
stage.addEventListener('pointerdown', (e) => { if (mode !== 'map') return; const [x, y] = map.toMap(e.clientX, e.clientY), i = SPOTS.findIndex(([a, b]) => Math.hypot(a - x, b - 20 - y) < 65); if (i === goal && Math.abs(at - goal) < 0.02) enter(); else if (i >= 0) walk(i); });
const pads = [$('left'), $('right'), $('jump')], middle = (p) => { const r = p.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, r.width / 2]; };
/** Which button a finger means. Thumbs wander, so the whole lower right is jump and the lower left is whichever arrow is nearer. */
function under(x, y) { if (y < innerHeight * 0.4) return null; const [jx, , jr] = middle(pads[2]), [rx, , rr] = middle(pads[1]), [lx] = middle(pads[0]); if (x > Math.max(jx - jr - 40, innerWidth * 0.5)) return pads[2]; return x < Math.max(rx + rr + 40, innerWidth * 0.3) ? pads[x < (lx + rx) / 2 ? 0 : 1] : null; }
// The list of fingers on the screen is read afresh every time, so a lift the phone never reported can't leave a button stuck down
let fingers = [];
function touched(e) {
  if (e.type === 'touchstart') document.body.classList.add('touch'); if (mode !== 'level') { if (fingers.length) letGo(); return; }
  if (e.target.closest?.('.corner, .card')) return; if (e.cancelable) e.preventDefault(); fingers = [...e.touches].map((f) => under(f.clientX, f.clientY));
  if (e.type === 'touchstart' && [...e.changedTouches].some((f) => under(f.clientX, f.clientY) === pads[2])) go.press = true; press();
}
const press = () => { for (const p of pads) { const on = fingers.includes(p); go[p.id] = on; p.classList.toggle('on', on); } }, letGo = () => { fingers = []; go.press = false; press(); };
for (const n of ['touchstart', 'touchmove', 'touchend', 'touchcancel']) document.addEventListener(n, touched, { passive: false }); document.addEventListener('contextmenu', (e) => { if (e.target.closest('canvas, #pads')) e.preventDefault(); });
if (matchMedia('(pointer: coarse)').matches) document.body.classList.add('touch'); addEventListener('resize', resize); resize(); show('title'); requestAnimationFrame(frame);
window.__tailwind = { get s() { return s; }, get mode() { return mode; }, startLevel, go, get save() { return save; }, set save(v) { save = tidy(v); }, get moves() { return moves; }, rejoin, mark, toMap, set at(v) { at = goal = v; } };
