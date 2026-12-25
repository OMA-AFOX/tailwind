// Tailwind: ties the rules, the pictures, the sound and the buttons together.
import { DT, MOVE, TILE as T, VERSIONS, again, begin, bits as pressed, step, tile } from './game.js';
import { LEVELS } from './levels.js';
import { drawEnding } from './ending.js';
import { HOME, LONG, makeFinale, over, saying, worldName } from './finale.js';
import * as bonus from './goldwing.js';
import { winds, front, special } from './effects.js';
import { spots, makeMap } from './map.js';
import { add, fromFile, fromLink, link, load, same, store, tidy, toFile } from './save.js';
import { arcade } from './scores.js';
import { EACH, FEATHERS, STORY, TOTAL, count, label, worldOf } from './story.js';
import { pacer } from './pace.js';
import * as sound from './sound.js';
import { banner, fox, pinwheel, shroom } from './sprites.js';
import { boxStamp, crumbleStamp, dot, featherStamp, foeStamp, fogStamp, isletStamp, logStamp, raftStamp, resizeStamps, seedStamp, shroomStamp } from './stamps.js';
import { THEMES, backdrop, smooth, terrain } from './world.js';

const $ = (id) => document.getElementById(id), stage = $('stage'), g = stage.getContext('2d', { alpha: false }), map = makeMap(), TOP = 18000; // times over five minutes can't be posted
let s = null, level = 0, moves = [], last = -1, frozen = false, marked = 0, won = null;
const board = arcade('tailwind', { boards: [...LEVELS.map((L, i) => [`tailwind-${i + 1}`, `${label(i)} ${L.name}`, 'Levels']), ...STORY.map((W, i) => [i ? `tailwind-world-${i + 1}` : 'tailwind', `World ${i + 1}, all eight levels`, 'Whole worlds']), ...LEVELS.map((L, i) => [`tailwind-${i + 1}-hard`, `${label(i)} ${L.name}, hard`, 'Hard mode'])], own: true });

// ---- keeping your place ----
let save = load(), kept = true; const gift = fromLink(), had = save; if (gift) save = add(save, gift);
const keep = () => (kept = store(save));
/** Notes exactly where the fox is, by keeping every button pressed so far. Going back in plays them again in an instant. */
function mark() { if (!s || s.won || s.over || s.t < 90) return; marked = s.t; save.run = { level, steps: s.t, version: VERSIONS[worldOf(level)], moves, hard: s.hard }; keep(); }
if (save.run && save.run.version !== VERSIONS[worldOf(save.run.level)]) save.run = null;
let mode = 'title', w = 1, h = 1, dpr = 1, ts = 40, time = 0, first = true;
const go = { left: false, right: false, jump: false, press: false };

// ---- the map ----
// `goal` and `at` are stops on the map of `world`: 0 to 7 are its levels, and 8 is the jetty to the next one
let world = worldOf(save.at), at = save.at % EACH, goal = at, facing = 1; const doneIn = (w) => Math.max(0, Math.min(EACH, save.done - w * EACH)), open = () => Math.min(EACH - 1, doneIn(world)), finale = () => world === STORY.length - 1, far = () => (doneIn(world) === EACH && !finale() ? EACH : open());
const toughIn = (w) => save.hard.slice(w * EACH, w * EACH + EACH).filter(Boolean).length;
const total = (w = world) => count(save.feathers, w), shiny = (w = world) => total(w) === FEATHERS, seen = (w, n) => (save.seen >> (w * 2)) & n, reached = () => Math.min(STORY.length - 1, Math.floor(save.done / EACH));
/** Rewards won and switched on, one bit for each world */
const wear = () => STORY.reduce((b, _, w) => b | (shiny(w) && seen(w, 2) && !((save.off >> w) & 1) ? 1 << w : 0), 0);
function walk(to) { if (to < 0 || to > far() || mode !== 'map') return; goal = to; card(); sound.fx.tick(); }
const tell = (secs) => (secs < 60 ? `${secs.toFixed(1)}s` : `${Math.floor(secs / 60)}:${(Math.floor(secs * 10) / 10 % 60).toFixed(1).padStart(4, '0')}`);
/** Hard mode is chosen on the map, for any level you've beaten. It's never on when the game opens */
let tough = false; const hardAt = (n) => tough && goal < EACH && save.done > n;
function pick(on) { if (mode !== 'map' || goal === EACH || save.done <= world * EACH + goal || tough === on) return; tough = on; sound.fx.tick(); card(); }
function card() {
  const next = goal === EACH, n = world * EACH + goal; $('play').textContent = next ? 'Set sail' : 'Play'; $('next').disabled = goal >= far(); $('prev').disabled = goal === 0; $('mapcard').classList.toggle('world', next); $('modes').hidden = next || save.done <= n; if (next) { $('number').textContent = `World ${world + 2}`; $('name').textContent = STORY[world + 1].name; $('found').innerHTML = ''; $('time').textContent = STORY[world].next; return; }
  const L = LEVELS[n]; sound.ready(sound.levelTune(n)); if (goal === 7) sound.ready('king'); $('name').textContent = L.name; $('number').textContent = `Level ${label(n)}`; $('found').innerHTML = [0, 1, 2].map((i) => `<i class="${save.feathers[n] & (1 << i) ? 'got' : ''}"></i>`).join(''); const hard = hardAt(n), best = (hard ? save.hard : save.best)[n]; $('mapcard').classList.toggle('tough', hard); for (const b of $('modes').querySelectorAll('button')) b.setAttribute('aria-pressed', String((b.dataset.hard === '1') === hard)); $('modes').querySelector('i').hidden = !save.hard[n]; $('time').textContent = best ? `Best ${hard ? 'hard ' : ''}time ${tell(best)}` : hard ? 'Three hearts, start to finish' : save.done > n ? '' : 'Not finished yet';
}
function toMap() { mode = 'map'; s = null; if (save.run) { save.run = null; keep(); } show('map'); card(); sound.music(sound.tune(`map${world + 1}`)); tally(); }
const tally = () => { $('total').textContent = shiny() ? 'All 24 feathers' : `${total()} of 24`; $('again').hidden = doneIn(world) < EACH; $('again').textContent = finale() ? 'Watch the ending' : 'Replay the victory'; $('all').classList.toggle('full', shiny()); $('chart').hidden = save.done < EACH; $('bonus').hidden = !every(); $('all').querySelector('span').hidden = every(); };
/** Goes to another world's map */
function sail(w, stop = 0) { if (curtain || w < 0 || w > reached()) return; sound.fx.open(); wipe(() => { world = w; at = goal = stop; save.at = Math.min(save.done, TOTAL - 1, w * EACH + Math.min(stop, 7)); keep(); toMap(); if (stop === 0 && !doneIn(w)) name(`World ${w + 1}`, STORY[w].name); }); }
const name = (small, big) => { $('banner').innerHTML = `<small>${small}</small>${big}`; $('banner').className = ''; void $('banner').offsetWidth; $('banner').className = 'on'; };
/** The sea chart: every world reached so far, and the things you've won */
function chart() {
  $('chartcard').hidden = false; $('mapcard').hidden = true; const all = count(save.feathers), kit = STORY.filter((_, w) => shiny(w) && seen(w, 2)); $('charttotal').textContent = `${save.done} of ${TOTAL} levels and ${all} of ${STORY.length * FEATHERS} feathers${save.done ? `. ${save.hard.filter(Boolean).length} of ${TOTAL} on hard.` : ''}`;
  $('worlds').innerHTML = STORY.map((W, w) => (w > reached() ? `<li class="far"><span>${w + 1}</span><b>Still in the mist</b></li>` : `<li><button type="button" data-world="${w}" ${w === world ? 'aria-current="true"' : ''}><span>${w + 1}</span><b>${W.name}</b><small>${doneIn(w)} of 8 levels${toughIn(w) ? `, ${toughIn(w)} on hard` : ''}</small><em class="${shiny(w) ? 'full' : ''}">${total(w)} of 24</em></button></li>`)).join('');
  $('wearing').hidden = !kit.length; $('kit').innerHTML = STORY.map((W, w) => (shiny(w) && seen(w, 2) ? `<button type="button" data-kit="${w}" aria-pressed="${!((save.off >> w) & 1)}">${W.gift[2]}</button>` : '')).join('');
}
function show(name) { document.body.dataset.mode = name; for (const id of ['titlecard', 'mapcard', 'pause', 'finish', 'savecard', 'chartcard', 'ending', 'reel']) $(id).hidden = true; if (name === 'tale') $('reel').hidden = false; if (name === 'title') $('titlecard').hidden = false; if (name === 'map') $('mapcard').hidden = false; if (name === 'pause') $('pause').hidden = false; if (name === 'finish') $('finish').hidden = false; if (name === 'ending') $('ending').hidden = false; }

// ---- a level ----
let land = null, sky = null, cam = { x: 0, y: 0, ahead: 0, shake: 0 }, bits = [], look = {}, was = {}, acc = 0, curtain = null, told = null, motes = [], bumps = [], pops = [];
function startLevel(i, run = null, hard = !!run?.hard) {
  level = i; const flags = []; if (run) { s = again(LEVELS[i], run.moves, run.steps, (n) => { if (n.kind === 'check') flags.push(n.x); }, hard); s.news = []; moves = run.moves; last = moves.at(-1)?.[1] ?? 0; frozen = true; } else { s = begin(LEVELS[i], hard); moves = []; last = 0; frozen = false; save.run = null; } marked = s.t; won = null; fit(); land = terrain(LEVELS[i], ts * dpr); sky = backdrop(LEVELS[i].theme, stage.width, stage.height); resizeStamps(ts * dpr); bits = []; bumps = []; pops = []; told = null; acc = 0; go.press = false; look = { wag: 0, flow: 0, run: 0, stride: 0, glide: 0, squash: 0, spin: 0.5, speed: 0, checks: new Set(flags), press: new Map(), time: 0, wear: wear() }; was = { x: s.x, y: s.y };
  cam = { x: s.x - w / ts / 2, y: 0, ahead: 0, shake: 0 }; aimCamera(1); was = { x: s.x, y: s.y, cx: cam.x, cy: cam.y }; const kinds = { puff: 26, leaf: 26, glow: 34, spray: 16, snow: 70, streak: 26, ember: 34, dust: 46, fly: 26, steam: 14, ash: 40 }, kind = THEMES[LEVELS[i].theme].motes; motes = Array.from({ length: kinds[kind] }, () => ({ x: Math.random(), y: Math.random(), z: 0.4 + Math.random() * 0.9, p: Math.random() * 7 })); mode = 'level'; show('level'); hud(); document.body.classList.toggle('hard', hard); const best = (hard ? save.hard : save.best)[i]; $('record').textContent = best ? `Best ${tell(best)}` : ''; startTune(); name(`Level ${label(i)}`, LEVELS[i].name);
}
/** In levels with machinery, the tune keeps its beat on the machinery's */
const song = () => sound.levelTune(level), rate = () => (LEVELS[level].beat ? sound.speed(song(), LEVELS[level].beat) : 0), played = () => (s ? s.t / 60 : 0), startTune = () => (rate() ? sound.music(song(), rate(), played) : sound.music(song()));
/** Back to the middle of the level you left */
function rejoin() { const run = save.run; world = worldOf(run.level); at = goal = run.level % EACH; tough = !!run.hard; wipe(() => { startLevel(run.level, run); if (s.won) { save.run = null; toMap(); } else if (s.over) startLevel(run.level, null, true); }); }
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
  if (n.kind === 'feather' && s.hard && (save.feathers[level] | s.feathers) !== save.feathers[level]) { save.feathers[level] |= s.feathers; keep(); } // in hard mode a feather is yours even if you don't make it to the end
  if (n.kind === 'feather') { burst(24, n.x, n.y, { c: ['#ffc928', '#fff3c4', '#ff9f2e'], v: 5, g: 2, life: 0.9, r: 0.1 }); pop('Golden feather', n.x, n.y - 0.6); }
  if (n.kind === 'stomp') { burst(10, n.x, n.y - 0.3, { c: [t.accent, '#fff'], v: 4, r: 0.1 }); cam.shake = Math.max(cam.shake, 0.12); }
  if (n.kind === 'clonk') { look.squash = -0.2; burst(12, n.x, n.y, { c: ['#c3cbd8', '#ffffff', '#7d8798'], v: 5, up: 3 }); cam.shake = Math.max(cam.shake, 0.14); }
  if (n.kind === 'boing') { look.squash = -0.35; burst(18, n.x, n.y - 0.4, { c: ['#ffffff', '#d5e4f6'], v: 4, g: -1, life: 0.7, r: 0.17 }); }
  if (n.kind === 'spring') { look.press.set(`${Math.floor(n.x)},${n.y}`, 1); look.squash = -0.3; burst(8, n.x, n.y, { c: ['#ffd2d8', '#fff'], v: 3, up: 3 }); }
  if (n.kind === 'plop') burst(10, n.x, n.y, { c: ['#dff6f5', '#8fdde0'], v: 2.6, up: 4, g: 15, r: 0.1, life: 0.6 }); if (n.kind === 'lamp') { burst(16, n.x, n.y, { c: ['#fff3c0', '#ffb347', '#bff4ff'], v: 4, g: 0, life: 0.7, r: 0.09 }); } if (n.kind === 'sand') burst(8, n.x, n.y, { c: [t.cap, t.shine], v: 2, up: 2, g: 14, r: 0.09 });
  if (n.kind === 'press' && Math.abs(n.x - s.x) < 14) { burst(6, n.x, n.y, { c: ['#ffffff90', t.shine], v: 3, flat: 0.25, g: 0, life: 0.35, r: 0.12 }); if (Math.abs(n.x - s.x) < 7) cam.shake = Math.max(cam.shake, 0.13); } if (n.kind === 'zap') { cam.shake = Math.max(cam.shake, 0.18); burst(8, n.x, Math.min(s.H, n.y + 9), { c: ['#fff6b8', '#ffd23f'], v: 5, g: 6, life: 0.4 }); }
  if (n.kind === 'dazzle') { cam.shake = 0.3; burst(26, n.x, n.y - 1, { c: ['#fff', '#ffe08a'], v: 7, g: 0, life: 0.7, r: 0.13 }); } if (n.kind === 'clank') { cam.shake = Math.max(cam.shake, 0.24); burst(8, n.x, n.y, { c: ['#ffffff90', '#ffb52e'], v: 4, flat: 0.3, g: 2, life: 0.4 }); } if (n.kind === 'steam') burst(24, n.x, n.y, { c: '#ffffffc0', v: 5, up: 3, g: -3, life: 1.1, r: 0.25 });
  if (n.kind === 'hurt') { cam.shake = 0.35; burst(10, n.x, n.y - 0.5, { c: ['#e8483f', '#fff'], v: 5 }); navigator.vibrate?.(60); } if (n.kind === 'splash') burst(22, n.x, n.y, { c: ['#dff6f5', t.water?.[0] || '#2fb6c4'], v: 4, up: 5, g: 16, r: 0.12, life: 0.8 });
  if (n.kind === 'crumble') burst(9, n.x, n.y + 0.2, { c: ['#c4b8ab', '#9a8f86'], v: 1.6, g: 16, r: 0.14, life: 0.8 }); if (n.kind === 'shatter') burst(10, n.x, n.y - 0.2, { c: ['#dff4ff', '#9fd2f2'], v: 4, g: 14 });
  if (n.kind === 'check') { look.checks.add(n.x); burst(16, n.x, n.y - 1.5, { c: ['#19b5a5', '#ffd23f', '#fff'], v: 4, g: 5, life: 0.8 }); pop('Checkpoint', n.x, n.y - 2.1); } if (n.kind === 'roar') { cam.shake = 0.3; sound.music(n.style === 'last' ? 'last' : 'king'); } if (n.kind === 'slam') { cam.shake = 0.6; burst(20, n.x, n.y, { c: [t.shine, t.cap], v: 5, up: 3, g: 14, r: 0.16 }); }
  if (n.kind === 'king') { cam.shake = 0.4; burst(26, n.x, n.y - 1, { c: ['#4f3f73', '#241c3b', '#ffd23f'], v: 7, up: 2, g: 5, life: 1.2, r: 0.17 }); if (!n.hp) { const more = s.foes.some((f) => f.kind === 'king' && !f.dead); pop(more ? 'He’s not finished yet!' : 'The winds are free!', n.x, n.y - 2); startTune(); } } if (n.kind === 'back' && n.again) { sound.fx.back(); startTune(); }
  if (n.kind === 'won') { burst(50, n.x, n.y - 2.5, { c: ['#ff6f59', '#ffd23f', '#19b5a5', '#fff'], v: 8, g: 4, life: 1.6, r: 0.12 }); record(); setTimeout(finish, 1700); }
  if (['hurt', 'fall', 'back', 'seed', 'box', 'feather', 'check'].includes(n.kind)) hud();
}
/** Saved the moment the pinwheel turns, not after the celebration */
function record() {
  const i = level, steps = s.t - s.won, secs = steps / 60, times = s.hard ? save.hard : save.best, before = times[i], news = i === save.done; times[i] = before ? Math.min(before, secs) : secs; save.feathers[i] |= s.feathers; if (news) save.done = i + 1; save.at = i; save.run = null; keep(); won = { secs, before, news, hard: s.hard };
  if (steps < TOP) board.end(steps, moves, undefined, `tailwind-${i + 1}${s.hard ? '-hard' : ''}`); $('brag').hidden = !board.live || steps >= TOP;
}
function finish() {
  if (mode !== 'level' || !s?.won || !won) return; const i = level, { secs, before, news, hard } = won;
  const W = STORY[worldOf(i)], boss = i % EACH === EACH - 1 && news; $('fname').textContent = boss ? W.done[2] : LEVELS[i].name; $('funlock').hidden = !news; $('fline').textContent = hard ? (before ? 'Three hearts, start to finish. Again.' : 'Three hearts, start to finish. That takes some doing.') : boss ? W.done[3] : news ? 'The wind is back, and the way ahead is clear.' : 'The pinwheel is still turning nicely.'; $('fstats').innerHTML = `<li><b>${tell(secs)}</b>${before && secs < before ? `New best${hard ? ' hard' : ''} time` : hard ? 'Hard time' : 'Time'}</li><li><b>${s.seeds}</b>Seeds</li><li><b>${[0, 1, 2].filter((k) => save.feathers[i] & (1 << k)).length} of 3</b>Feathers</li>`; $('onward').textContent = due() ? 'Carry on' : 'Back to the map'; mode = 'finish'; show('finish'); $('onward').focus({ preventScroll: true });
}
/** Which ending of this world is waiting to be seen: 1 for beating the Crow King, 2 for finding every feather */
const due = (w = worldOf(level)) => (doneIn(w) < EACH ? 0 : !seen(w, 1) ? 1 : shiny(w) && !seen(w, 2) ? 2 : every() && !(save.seen & BONUS) ? 3 : 0);
/** Every golden feather in the game, which earns a bonus scene */
const BONUS = 4 ** STORY.length, every = () => save.done === TOTAL && count(save.feathers) === STORY.length * FEATHERS;
let act = 0, began = 0;
/** Once you've seen the bonus scene, she goes over the map now and then */
function flyover() { const p = ((time + 40) % 46) / 13; if (p > 1) return; const k = Math.min(w, h) / 46, x = -k * 9 + p * (w + k * 18), y = h * (0.42 - 0.24 * Math.sin(p * 2.6)); g.save(); g.fillStyle = '#1b2a5a22'; g.beginPath(); g.ellipse(x + k, y + h * 0.22, k * 4.4, k * 1.1, 0, 0, 7); g.fill(); g.translate(x, y); g.rotate(0.22 - p * 0.3); g.scale(k, k); bonus.goldwing(g, time, time * 3.4, { thin: 2 }); g.restore(); }
// The end of the whole game is a short film first, and then the card goes up in front of its last scene
let film = null, reel = 0, aside = 0, passing = null, cues = [];
const FILMS = { 1: { make: makeFinale, saying, over, end: LONG, rest: HOME + 1.5 }, 3: { make: bonus.makeBonus, saying: bonus.saying, over: () => null, end: bonus.CARD, rest: bonus.CARD, cues: bonus.CUES } };
function roll(n = 1) { film = { ...FILMS[n], ...FILMS[n].make(wear()), n }; cues = [...(film.cues || [])]; reel = aside = 0; passing = null; s = null; mode = 'tale'; $('tale').textContent = ''; show('tale'); sound.music(sound.tune('end')); $('skip').focus({ preventScroll: true }); }
function skip() { if (mode === 'tale' && !curtain) wipe(() => { reel = film.rest; cues = []; ending(film.n, true); }); }
function playFilm(dt) {
  reel += dt; if (mode === 'tale') { const line = film.saying(reel), at = film.over(reel); while (cues.length && reel >= cues[0][0]) sound.fx[cues.shift()[1]](); if ($('tale').dataset.line !== line) { $('tale').dataset.line = line; if (line) $('tale').textContent = line; $('tale').classList.toggle('on', !!line); } if (at !== passing) { passing = at; if (at != null) name(...worldName(at)); } if (reel >= film.end) ending(film.n, true); }
  if (mode === 'ending') aside = Math.min(1, aside + dt * 0.9); film.draw(g, { w: stage.width, h: stage.height, ts: ts * dpr, t: reel, dt, aside: aside * aside * (3 - 2 * aside) });
}
function ending(n, after = false) {
  if (((n === 1 && finale()) || n === 3) && !after) return roll(n); if (!after) film = null;
  act = n; began = time; s = null; save.seen |= n === 3 ? BONUS : n << (world * 2); keep(); mode = 'ending'; const W = STORY[world], left = FEATHERS - total(), whole = save.best.slice(world * EACH, world * EACH + EACH).reduce((a, b) => a + b, 0), more = n === 1 && shiny(), [title, line] = n === 2 ? W.gift : W.done;
  $('ending').classList.toggle('gold', n > 1); $('eworld').textContent = `World ${world + 1} ${n === 2 ? 'every feather found' : 'complete'}`.replace(' every', ', every'); $('etitle').textContent = title; $('eline').textContent = line;
  $('estats').innerHTML = `<li><b>8 of 8</b>Levels</li><li><b>${total()} of 24</b>Feathers</li><li><b>${tell(whole)}</b>Best times in all</li>`; const all = after && finale(); if (all) { $('eworld').textContent = 'All seven worlds complete'; $('estats').innerHTML = `<li><b>${save.done} of ${TOTAL}</b>Levels</li><li><b>${count(save.feathers)} of ${STORY.length * FEATHERS}</b>Feathers</li><li><b>${tell(save.best.reduce((a, b) => a + b, 0))}</b>Best times in all</li>`; } $('ehint').hidden = n === 2 || (more && !all); $('ehint').textContent = !left ? 'Want more of a challenge? Every level you’ve beaten has a hard mode, on the map.' : `${left} golden feather${left === 1 ? ' is' : 's are'} still hidden ${W.hint}. Find ${left === 1 ? 'it' : 'them all'} for a special reward.`;
  if (n === 3) { const tough = save.hard.filter(Boolean).length; $('eworld').textContent = 'Every golden feather'; $('etitle').textContent = 'She’s got them all back'; $('eline').textContent = 'You found all 168, and not one of them was yours. She doesn’t seem to mind. Look up now and then, and you might see her go over.'; $('estats').innerHTML = `<li><b>168 of 168</b>Feathers</li><li><b>${tough} of ${TOTAL}</b>Levels on hard</li><li><b>${tell(save.best.reduce((a, b) => a + b, 0))}</b>Best times in all</li>`; $('ehint').hidden = true; }
  $('ego').textContent = more ? 'Open your reward' : bonusNext(n) ? 'One more thing' : 'Back to the map'; show('ending'); sound.music(sound.tune(n === 2 ? 'meadow' : n === 3 || finale() ? 'end' : 'hills')); if (!after) sound.fx.won(); if (n === 2) setTimeout(() => mode === 'ending' && act === 2 && sound.fx.feather(), 3300); $('ego').focus({ preventScroll: true });
}
/** After the last world's endings, the bonus scene comes round again. After any other, only if it hasn't been seen */
const bonusNext = (n) => n !== 3 && !(n === 1 && shiny()) && every() && (finale() || !(save.seen & BONUS));
function leaveEnding() { if (mode !== 'ending' || curtain) return; const more = act === 1 && shiny(), extra = bonusNext(act); wipe(() => { film = null; if (more) return ending(2); if (extra) return ending(3); at = goal = EACH - 1; toMap(); if (!finale() && act !== 3) walk(EACH); }); }
function onward() { if (mode !== 'finish') return; const i = level; world = worldOf(i); if (due()) return wipe(() => ending(due())); wipe(() => { at = goal = i % EACH; toMap(); if (goal < EACH - 1 && save.done > i) { goal++; save.at = i + 1; keep(); card(); } }); }
function pause(on) { if (on && mode === 'level' && !s.won) { mark(); mode = 'pause'; show('pause'); $('resume').focus({ preventScroll: true }); } else if (!on && mode === 'pause') { mode = 'level'; show('level'); } }

// ---- drawing ----
function fit() { ts = Math.min(h / 14.5, w / 12) * (window.__tailwind?.zoom || 1); ts = Math.round(ts * dpr * 8) / 8 / dpr; }
// Big sharp screens have more pixels than some computers can paint sixty times a second, so there's a limit, and it drops if frames come late
let limit = 3.2e6; const sharp = (k) => { limit *= k; resize(); };
const pace = pacer([
  { name: 'sixty a second', when: (screen) => screen > 105, on: () => (pace.half = true), off: () => (pace.half = false) }, // a fast screen asks for twice the drawing
  { name: 'simpler hills', on: () => (smooth.fine = false), off: () => (smooth.fine = true) },
  { name: 'softer picture', when: () => stage.width * stage.height > 1.3e6, on: () => { limit = Math.min(limit, stage.width * stage.height); sharp(0.6); }, off: () => sharp(1 / 0.6) },
  { name: 'softest picture', when: () => stage.width * stage.height > 1.1e6, on: () => { limit = Math.min(limit, stage.width * stage.height); sharp(0.6); }, off: () => sharp(1 / 0.6) },
]);
/** With ?speed on the end of the address, a corner of the screen says how well the game is keeping up */
const meter = new URLSearchParams(location.search).has('speed') ? document.body.appendChild(Object.assign(document.createElement('output'), { id: 'speed' })) : null; if (meter) meter.style.cssText = 'position:fixed;left:10px;bottom:10px;z-index:99;padding:8px 11px;border-radius:8px;background:#3b2440e0;color:#fff6dc;font:600 14px/1.4 system-ui,sans-serif;white-space:pre;pointer-events:none';
let work = 0; const gauge = () => { const p = pace.report; meter.textContent = `${p.rate} frames a second, on a ${p.screen} screen\n${Math.round(p.late * 100)}% late\n${work.toFixed(1)} ms of the game's own work a frame\n${stage.width} by ${stage.height}${p.used.length ? `\nHelping: ${p.used.join(', ')}` : ''}${p.stuck ? '\nSomething else is slowing this down' : ''}`; };
function resize() { w = innerWidth; h = innerHeight; dpr = Math.min(2, devicePixelRatio || 1, Math.sqrt(limit / (w * h))); stage.width = Math.round(w * dpr); stage.height = Math.round(h * dpr); fit(); if (s) { land = terrain(LEVELS[level], ts * dpr); sky = backdrop(LEVELS[level].theme, stage.width, stage.height); resizeStamps(ts * dpr); aimCamera(1); was = { x: s.x, y: s.y, cx: cam.x, cy: cam.y }; } }
function aimCamera(k) {
  const cols = w / ts, rows = h / ts, tall = h > w, low = tall ? 5.4 : 0; cam.ahead += ((s.face * Math.min(3.2, cols * 0.13) + s.vx * 0.12) - cam.ahead) * Math.min(1, k * 0.35); const x = Math.max(0, Math.min(s.W - cols, s.x + cam.ahead - cols / 2)); let y = s.y - rows * (tall ? 0.52 : 0.6); y = Math.min(s.H - rows + low, y); if (s.H + low > rows) y = Math.max(Math.min(THEMES[LEVELS[level].theme].dark ? 0 : -1.5, s.H - rows + low), y); cam.x += (x - cam.x) * Math.min(1, k); cam.y += (y - cam.y) * Math.min(1, k * (s.vy > 12 ? 1.6 : 0.6));
}
function drawLevel(dt, k) {
  const L = LEVELS[level], t = THEMES[L.theme], S = ts * dpr, cols = w / ts, rows = h / ts, sh = cam.shake * cam.shake * 0.9, whole = (v) => Math.round(v * S) / S, /* the ground, the creatures and the fox all move by the same whole pixels, so nothing wobbles against anything else */ cx = whole(was.cx + (cam.x - was.cx) * k + (Math.random() - 0.5) * sh), cy = whole(was.cy + (cam.y - was.cy) * k + (Math.random() - 0.5) * sh); sky(g, cx, cy, S);
  const X0 = Math.floor(cx) - 1, X1 = Math.ceil(cx + cols) + 1, Y0 = Math.max(0, Math.floor(cy) - 1), Y1 = Math.min(s.H, Math.ceil(cy + rows) + 1), put = (x, y, f) => { g.save(); g.setTransform(S, 0, 0, S, (x - cx) * S, (y - cy) * S); f(); g.restore(); }; g.save(); g.setTransform(S, 0, 0, S, -cx * S, -cy * S);
  const view = { s, L, t, time, dt, cx, cy, cols, rows, S }; winds(g, view);
  g.restore();
  put(L.goal.x, L.goal.y, () => pinwheel(g, t.accent, look.spin, s.won > 0, 1.25)); if (!s.hard) for (const c of L.checks) if (c.x > X0 && c.x < X1) put(c.x, c.y, () => banner(g, look.checks.has(c.x) || s.check.x >= c.x, time)); for (const m of s.movers) if (m.x + m.w > X0 && m.x < X1) put(m.px + (m.x - m.px) * k, m.py + (m.y - m.py) * k, () => { if (m.fell && m.fell < 23) g.translate(Math.sin(time * 70) * 0.05, 0); if (m.kind === 'drop') isletStamp(g, m.w, L.theme); else if (m.kind === 'float') logStamp(g, m.w); else raftStamp(g, m.w, L.theme); });
  g.setTransform(1, 0, 0, 1, 0, 0); if (t.dark && cy < 0 && !L.thin) { g.fillStyle = t.body; g.fillRect(0, 0, stage.width, Math.ceil(-cy * S) + 1); } land.draw(g, cx, cy, cols, rows);
  for (let x = Math.max(0, X0); x < Math.min(s.W, X1); x++) for (let y = Y0; y < Y1; y++) { const q = s.grid[y * s.W + x]; if (!q || q === T.ground || q === T.ice) continue; if (q > 32 && special2(q)) { g.save(); g.setTransform(S, 0, 0, S, -cx * S, -cy * S); special(g, q, x, y, view); g.restore(); } else if (q === T.seed) put(x + 0.5, y + 0.5 + Math.sin(time * 2.4 + x * 0.7) * 0.07, () => seedStamp(g, time + x)); else if (q === T.box || q === T.used) { const b = bumps.find((v) => v.x === x && v.y === y); put(x, y - (b ? Math.sin(Math.min(1, b.t / 0.18) * 3.14) * 0.35 : 0), () => boxStamp(g, q === T.used, time)); } else if (q === T.spring) { const id = `${x},${y}`, p = look.press.get(id) || 0; put(x + 0.5, y + 1, () => (p > 0 ? shroom(g, Math.sin(p * 9) * p * 0.8) : shroomStamp(g))); if (p) look.press.set(id, Math.max(0, p - dt * 2.4)); } else if (q === T.crumble) { const c = s.crumble.find((v) => v.at === y * s.W + x && v.left > 0); put(x + (c ? Math.sin(time * 70) * 0.04 : 0), y, () => crumbleStamp(g)); } }
  L.feathers.forEach((f, i) => { if (!(s.feathers & (1 << i)) && f.x > X0 && f.x < X1) put(f.x, f.y + Math.sin(time * 2 + i) * 0.1, () => featherStamp(g, time + i, save.feathers[level] & (1 << i))); });
  for (const f of s.foes) { if (f.x < X0 - 2 || f.x > X1 + 2 || (f.kind === 'fish' && !f.up) || (f.dead && f.y > s.H + 3) || f.dead >= 200 && f.kind !== 'king') continue; const ox = f.ox ?? f.x, oy = f.oy ?? f.y; if (f.kind === 'zap') f.top = cy + 1.5 - f.y; put(ox + (f.x - ox) * k, oy + (f.y - oy) * k, () => { if (f.dead) { if (f.kind === 'king') g.rotate(f.dead * 0.08); else if (f.dead < 14) g.scale(1.25, 0.3); else g.scale(1, -0.8); } else { const face = f.kind === 'crow' ? (f.x > (f.px ?? f.x) ? -1 : 1) : f.kind === 'king' ? (s.x > f.x ? -1 : 1) : f.kind === 'diver' ? (f.swoop > 26 ? -f.dir : s.x > f.x ? -1 : 1) : ['wave', 'orb', 'press', 'zap', 'dart', 'tumble', 'fish', 'icicle'].includes(f.kind) ? 1 : f.vx > 0 ? -1 : 1; if (f.kind === 'king' && f.mode === 'stuck') g.scale(1, 1); else g.scale(face, 1); } foeStamp(g, f, time + f.x0, t, L.theme); }); }
  // fox
  const fx = was.x + (s.x - was.x) * k, fy = was.y + (s.y - was.y) * k, near = Math.abs(s.x - was.x) < 2; if (!s.out || s.hearts <= 0 && s.out < 30) { if (!(s.hurt && Math.floor(s.hurt / 5) % 2)) put(near ? fx : s.x, (near ? fy : s.y) + 0.03, () => { if (s.out) g.rotate(-s.out * 0.08); g.scale(1.08, 1.08); fox(g, { ...look, air: !s.ground, vy: s.vy, face: s.face, time, hurt: s.hurt > 60 || s.out, happy: s.won > 20 }); }); }
  // water, in front
  if (t.water) { g.setTransform(S, 0, 0, S, -cx * S, -cy * S); const top = s.H - 2, wave = (x) => top + 0.22 + Math.sin(x * 1.3 + time * 2.2) * 0.07 + Math.sin(x * 0.6 - time * 1.4) * 0.06; for (let x = Math.max(0, X0); x < X1; x++) { if (tile(s, x, top) !== T.water) continue; let e = x; while (e < X1 && tile(s, e, top) === T.water && e < s.W) e++; const f = g.createLinearGradient(0, top, 0, s.H + 1); f.addColorStop(0, t.water[0] + 'd8'); f.addColorStop(1, t.water[1]); g.fillStyle = f; g.beginPath(); g.moveTo(x, s.H + 7); for (let q = x; q <= e; q += 0.25) g.lineTo(q, wave(q)); g.lineTo(e, s.H + 7); g.fill(); g.strokeStyle = '#e9fffb'; g.lineWidth = 0.09; g.beginPath(); for (let q = x; q <= e; q += 0.25) g.lineTo(q, wave(q)); g.stroke(); x = e; } }
  g.setTransform(S, 0, 0, S, -cx * S, -cy * S); front(g, view, fx, fy);
  // bits
 for (const b of bits) { b.age += dt; b.vy += b.g * dt; b.x += b.vx * dt; b.y += b.vy * dt; const a = 1 - b.age / b.life; if (a > 0) { g.globalAlpha = Math.min(1, a * 1.6); dot(g, b.x, b.y, b.r * (0.4 + a * 0.6), b.c); } } bits = bits.filter((b) => b.age < b.life); g.globalAlpha = 1;
  if (t.dark && !t.night) { fogStamp(g, fx, fy - 0.5, 2.5, Math.max(10, cols * 0.55), cols + 4, rows + 4); }
  mote(t, cx, cy, cols, rows, dt); g.textAlign = 'center'; for (const p of pops) { p.age += dt; const a = Math.min(1, (1.5 - p.age) * 2); g.globalAlpha = Math.max(0, a); g.font = `800 ${0.62}px Nunito, "Avenir Next", "Trebuchet MS", sans-serif`; g.lineJoin = 'round'; g.lineWidth = 0.17; g.strokeStyle = '#3b2440'; const y = p.y - Math.min(1, p.age * 2.2) * 0.8; g.strokeText(p.text, p.x, y); g.fillStyle = '#fff6dc'; g.fillText(p.text, p.x, y); } pops = pops.filter((p) => p.age < 1.5); g.globalAlpha = 1; g.setTransform(1, 0, 0, 1, 0, 0);
}
const NEW = new Set([T.sand, T.beltR, T.beltL, T.tick, T.tock, T.moon, T.lantern, T.gate]), special2 = (q) => NEW.has(q);
function mote(t, cx, cy, cols, rows, dt) { const kind = t.motes; for (const m of motes) { const sp = { puff: [0.35, 0.1], leaf: [-0.5, 0.75], glow: [0.1, -0.12], spray: [-0.6, 0.05], snow: [-0.6, 1.25], streak: [-7, 5], ember: [0.3, -0.9], dust: [-2.6, 0.12], fly: [0.22, -0.08], steam: [0.25, -0.7], ash: [0.25, 0.5] }[kind]; m.x += (sp[0] * m.z * dt) / cols; m.y += (sp[1] * m.z * dt) / rows; const X = (((m.x * cols - cx * (m.z - 0.3) + Math.sin(time * 0.9 + m.p) * 0.5) % (cols + 2)) + cols + 2) % (cols + 2) - 1 + cx, Y = (((m.y * rows - cy * 0.4) % (rows + 2)) + rows + 2) % (rows + 2) - 1 + cy; if (kind === 'leaf') { g.save(); g.translate(X, Y); g.rotate(time * 1.4 * m.z + m.p); g.fillStyle = m.p > 3.5 ? '#d9572f' : '#f0b13a'; g.beginPath(); g.ellipse(0, 0, 0.15 * m.z, 0.075 * m.z, 0, 0, 7); g.fill(); g.restore(); } else if (kind === 'streak') { g.strokeStyle = '#ffffff30'; g.lineWidth = 0.035; g.beginPath(); g.moveTo(X, Y); g.lineTo(X + 0.55 * m.z, Y - 0.4 * m.z); g.stroke(); } else if (kind === 'steam') { g.globalAlpha = 0.09; dot(g, X, Y, 0.4 * m.z, '#ffffff'); g.globalAlpha = 1; } else { g.globalAlpha = kind === 'glow' || kind === 'ember' || kind === 'fly' ? 0.35 + Math.sin(time * 2 + m.p) * 0.3 : 0.75; dot(g, X, Y, (kind === 'snow' ? 0.075 : 0.055) * m.z, kind === 'glow' ? '#9ff5ee' : kind === 'ember' ? '#ff9a4d' : kind === 'fly' ? '#f4ff8a' : kind === 'dust' ? t.shine : kind === 'ash' ? '#cfc8c0' : '#ffffff'); g.globalAlpha = 1; } } }

function frame(now) {
  if (pace.half && now - frame.last < 1000 / 80) { requestAnimationFrame(frame); return; } const started = meter && performance.now();
  const gap = now - (frame.last || now), dt = Math.min(0.05, gap / 1000); frame.last = now; if (mode === 'level' && !curtain && !document.hidden) pace.frame(gap); else pace.pause(); time += dt; requestAnimationFrame(frame); g.setTransform(1, 0, 0, 1, 0, 0);
  if (s) {
    if (mode === 'level' || mode === 'finish') { if (frozen && !curtain) frozen = false; for (acc = frozen ? 0 : Math.min(acc + dt, 0.1); acc >= DT; acc -= DT) { was = { x: s.x, y: s.y, cx: cam.x, cy: cam.y }; for (const f of s.foes) { f.ox = f.x; f.oy = f.y; } const use = window.__tailwind.auto ? window.__tailwind.auto[s.t] || {} : curtain ? {} : go, b = pressed(use); if (b !== last && !s.won) { moves.push([s.t, b]); last = b; } step(s, use); go.press = false; if (s.t - marked > 240) mark(); for (const n of s.news) happen(n); const v = Math.min(1, Math.abs(s.vx) / MOVE.speed); look.run += (v - look.run) * 0.25; look.wag += (3 + look.run * 8) * DT; look.flow += ((s.ground ? 0 : s.vy) - look.flow) * 0.3; look.stride += Math.abs(s.vx) * DT * 2.9; look.glide += ((s.gliding ? 1 : 0) - look.glide) * 0.22; look.squash *= 0.84; look.speed += ((s.won ? 13 : 0) - look.speed) * 0.03; look.spin += look.speed * DT; if (s.won === 40 || s.won > 40 && s.ground && s.won % 50 === 0 && s.won < 160) look.squash = -0.2; for (const b of bumps) b.t += DT; cam.shake = Math.max(0, cam.shake - DT * 0.9); aimCamera(0.13); if (look.wear && s.t % 6 === 0 && (Math.abs(s.vx) > 2 || !s.ground)) { if (look.wear & 1) burst(1, s.x - s.face * 0.8, s.y - 0.7, { c: ['#ffc928', '#fff3c4'], v: 0.7, g: 1.5, life: 0.7, r: 0.07 }); if (look.wear & 2) burst(1, s.x - s.face * 0.7, s.y - 0.8, { c: ['#e6fbff', '#8fd3e6'], v: 0.6, g: -1.4, life: 0.8, r: 0.08 }); if (look.wear & 32 && s.ground) burst(2, s.x, s.y, { c: '#ffffffb0', v: 0.8, flat: 0.4, g: -0.6, life: 0.6, r: 0.15 }); } if (s.gliding && s.t % 5 === 0) burst(1, s.x - s.face * 0.7, s.y - 1.1, { c: '#ffffffa0', v: 0.6, vx: -s.vx * 0.2, g: 0, life: 0.5, r: 0.06 }); }
      const near = LEVELS[level].signs.find((q) => s.x > q.x - 5 && s.x < q.x + 5 && Math.abs(s.y - q.y) < 8); if (near !== told) { told = near; $('hint').textContent = near?.text || $('hint').textContent; $('hint').classList.toggle('on', !!near); } }
    if (s.over && !curtain) { const i = level; wipe(() => { startLevel(i, null, true); name('Out of hearts', 'Back to the start'); }); }
    if (LEVELS[level].beat && mode === 'level' && !curtain && s.t % 60 < 2) sound.inStep(song(), rate(), played);
    tick(); drawLevel(mode === 'pause' ? 0 : dt, mode === 'pause' ? 1 : acc / DT);
  } else if (film) playFilm(dt); else if (mode === 'ending') { g.save(); g.scale(dpr, dpr); drawEnding(g, { w, h, t: time - began, gold: act === 2, world, wear: wear(), themes: LEVELS.slice(world * EACH, world * EACH + EACH).map((L) => L.theme) }); g.restore(); } else {
    const d = goal - at, v = Math.min(Math.abs(d), dt * 1.15) * Math.sign(d); at += v; if (v) { const P = spots(world), a = P[Math.min(7, Math.floor(at))], b = P[Math.min(8, Math.floor(at) + 1)]; facing = (b[0] - a[0]) * v >= 0 ? 1 : -1; } g.save(); g.scale(dpr, dpr); map.draw(g, { w, h, dpr, at, face: facing, run: Math.abs(v) > 0.0001 ? 1 : 0, time, dt, world, open: open(), done: doneIn(world), latest: reached() === world || reached() === world + 1 && save.done % EACH === 0, themes: LEVELS.slice(world * EACH, world * EACH + EACH).map((L) => L.theme), title: mode === 'title', first, feathers: save.feathers.slice(world * EACH, world * EACH + EACH), hard: save.hard.slice(world * EACH, world * EACH + EACH), wear: wear() }); if (save.seen & BONUS && !curtain) flyover(); g.restore(); first = false;
  }
  if (curtain) { curtain.t += dt; const c = curtain, D = 0.42, k = c.t < D ? 1 - c.t / D : (c.t - D - 0.12) / D; if (c.t >= D && c.then) { const f = c.then; c.then = null; f(); } const e = Math.max(0, Math.min(1, k)), R = Math.hypot(w, h) * 0.62 * e * e * dpr, x = s ? (s.x - cam.x) * ts * dpr : stage.width / 2, y = s ? (s.y - 0.5 - cam.y) * ts * dpr : stage.height / 2; g.fillStyle = '#1b1433'; g.beginPath(); g.rect(0, 0, stage.width, stage.height); g.arc(x, y, R, 0, 7, true); g.fill('evenodd'); if (c.t > D * 2 + 0.12) curtain = null; }
  if (meter) { work += (performance.now() - started - work) * 0.05; if (Math.floor(time * 2) !== frame.shown) { frame.shown = Math.floor(time * 2); gauge(); } }
}

// ---- buttons ----
function enter() { if (mode !== 'map' || curtain || Math.abs(goal - at) > 0.02) return; if (goal === EACH) return sail(world + 1); sound.fx.open(); const i = world * EACH + goal; save.at = i; keep(); const hard = hardAt(i); wipe(() => startLevel(i, null, hard)); }

function begun() { if (mode !== 'title' || curtain) return; sound.wake(); if (save.run) rejoin(); else if (due(world)) wipe(() => ending(due(world))); else toMap(); }
// ---- the save card ----
const found = (v) => v.feathers.reduce((n, f) => n + (f & 1) + ((f >> 1) & 1) + ((f >> 2) & 1), 0), many = (n) => `${n} golden feather${n === 1 ? '' : 's'}`;
function saveCard(note = '') {
  $('savecard').hidden = false; $('mapcard').hidden = true; $('mine').textContent = save.done ? `You’ve finished ${save.done === TOTAL ? 'every level' : `${save.done} level${save.done === 1 ? '' : 's'}`} and found ${many(found(save))}.${save.hard.some(Boolean) ? ` You’ve beaten ${save.hard.filter(Boolean).length} on hard.` : ''}` : 'You haven’t finished a level yet.';
  $('how').textContent = kept ? 'The game also saves by itself, even halfway through a level, so you can close it whenever you like.' : 'This browser isn’t keeping saves, perhaps because it’s a private window. Save to a file or copy a link before you go.'; $('said').textContent = note; if (!kept) $('more').open = true;
}
const shut = () => { $('savecard').hidden = $('chartcard').hidden = true; if (mode === 'map') { $('mapcard').hidden = false; card(); tally(); } };
/** Adds a save from somewhere else to this one */
function take(v) { const both = add(save, v), news = !same(both, save); save = both; if (news) { world = worldOf(save.at); at = goal = save.at % EACH; } keep(); return news ? 'Added to your game.' : 'You already have everything in that save.'; }
$('keep').addEventListener('click', () => (mode === 'map' ? saveCard() : 0)); $('close').addEventListener('click', shut);
$('now').addEventListener('click', () => { keep(); navigator.storage?.persist?.().catch(() => {}); saveCard(kept ? 'Saved on this device.' : 'This browser wouldn’t keep it.'); });
$('file').addEventListener('click', async () => {
  const f = toFile(save); if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); $('said').textContent = 'Saved to a file.';
});
$('pick').addEventListener('change', async (e) => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; const v = await fromFile(f); if (!v) { $('said').textContent = 'That isn’t a Tailwind save.'; return; } const run = v.run?.version === VERSIONS[worldOf(v.run?.level || 0)] && !same(add(save, v), save) ? v.run : null, note = take({ ...v, run: null }); if (run) { save.run = run; keep(); shut(); rejoin(); } else saveCard(note); });
$('open').addEventListener('click', () => $('pick').click()); $('link').addEventListener('click', async () => { const t = link(save); try { await navigator.clipboard.writeText(t); $('said').textContent = 'Link copied. It opens the game with this save.'; } catch { prompt('Copy this link:', t); } });
$('scores').addEventListener('click', () => board.open(goal === EACH ? (world ? `tailwind-world-${world + 1}` : 'tailwind') : `tailwind-${world * EACH + goal + 1}${hardAt(world * EACH + goal) ? '-hard' : ''}`)); $('brag').addEventListener('click', () => board.open()); $('scores').hidden = !board.live;
for (const n of ['pagehide', 'visibilitychange']) addEventListener(n, () => { if (n === 'pagehide' || document.hidden) mark(); }, true);
if (gift) { const news = !same(save, had); keep(); $('gift').hidden = false; $('gift').textContent = news ? `Save opened: ${save.done} of ${TOTAL} levels and ${many(found(save))}.` : 'That save has nothing new for you.'; } else if (gift === null) { $('gift').hidden = false; $('gift').textContent = 'That save link is broken. Ask for a new one.'; }

$('start').textContent = save.done || save.at || save.run ? 'Carry on' : 'Start'; if (save.run) { $('where').hidden = false; $('where').textContent = `Level ${label(save.run.level)}, right where you left off`; } $('start').addEventListener('click', begun); $('bonus').addEventListener('click', () => { if (mode === 'map' && !curtain) { sound.fx.open(); wipe(() => ending(3)); } }); $('play').addEventListener('click', enter); $('prev').addEventListener('click', () => walk(goal - 1)); $('next').addEventListener('click', () => walk(goal + 1)); $('resume').addEventListener('click', () => pause(false)); $('leave').addEventListener('click', () => { if (mode === 'pause') wipe(() => { world = worldOf(level); at = goal = level % EACH; toMap(); }); }); $('onward').addEventListener('click', onward); $('ego').addEventListener('click', leaveEnding); $('skip').addEventListener('click', skip); $('again').addEventListener('click', () => { if (mode === 'map') wipe(() => ending(1)); }); $('chart').addEventListener('click', () => (mode === 'map' && !curtain ? chart() : 0)); $('chartclose').addEventListener('click', shut);
$('worlds').addEventListener('click', (e) => { const w = e.target.closest('[data-world]')?.dataset.world; if (w == null) return; if (+w === world) return shut(); $('chartcard').hidden = true; sail(+w); }); $('kit').addEventListener('click', (e) => { const w = e.target.closest('[data-kit]')?.dataset.kit; if (w == null) return; save.off ^= 1 << w; keep(); sound.fx.tick(); chart(); $('kit').querySelector(`[data-kit="${w}"]`)?.focus(); }); $('stop').addEventListener('click', () => pause(true)); $('modes').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { pick(b.dataset.hard === '1'); b.blur(); } });
$('sound').addEventListener('click', (e) => { sound.wake(); sound.mute(!sound.isMuted()); e.currentTarget.textContent = sound.isMuted() ? 'Sound off' : 'Sound on'; e.currentTarget.blur(); });
const KEYS = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', Space: 'jump', ArrowUp: 'jump', KeyW: 'jump', KeyZ: 'jump', KeyX: 'jump' };
addEventListener('keydown', (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey) return; const b = KEYS[e.code]; document.body.classList.remove('touch');
  if (mode === 'level') { if (b) { if (b === 'jump' && !e.repeat) go.press = true; go[b] = true; e.preventDefault(); } if ((e.code === 'Escape' || e.code === 'KeyP') && !e.repeat) pause(true); return; } if (e.repeat) return; if (mode === 'tale' && e.code === 'Escape') return skip(); if (mode === 'pause' && (e.code === 'Escape' || e.code === 'KeyP')) pause(false);
  if (mode === 'map') { if (!$('savecard').hidden || !$('chartcard').hidden) { if (e.code === 'Escape') shut(); return; } if (e.code === 'KeyH') return pick(!tough); const d = { ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0], ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1] }[e.code]; if (d) { e.preventDefault(); if (Math.abs(goal - at) > 0.3) return; const P = spots(world), [x, y] = P[goal], best = [goal - 1, goal + 1].filter((i) => i >= 0 && i <= far()).map((i) => { const X = P[i][0] - x, Y = P[i][1] - y; return [(X * d[0] + Y * d[1]) / Math.hypot(X, Y), i]; }).sort((p, q) => q[0] - p[0])[0]; if (best && best[0] > 0.12) walk(best[1]); } if (e.code === 'Space' || e.code === 'Enter') { if (!e.target.closest?.('#play, #again, #tools button')) { e.preventDefault(); enter(); } } }
});
addEventListener('keyup', (e) => { const b = KEYS[e.code]; if (b) go[b] = false; }); addEventListener('blur', () => { letGo(); pause(true); });
stage.addEventListener('pointerdown', (e) => { if (mode !== 'map') return; const [x, y] = map.toMap(e.clientX, e.clientY), i = spots(world).findIndex(([a, b]) => Math.hypot(a - x, b - 20 - y) < 65); if (i === goal && Math.abs(at - goal) < 0.02) enter(); else if (i >= 0) walk(i); });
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
window.__tailwind = { get s() { return s; }, get mode() { return mode; }, startLevel, go, get save() { return save; }, set save(v) { save = tidy(v); }, get moves() { return moves; }, rejoin, mark, toMap, title() { s = null; mode = 'title'; show('title'); }, set at(v) { world = worldOf(v); at = goal = v % EACH; }, sail, chart, ending: (w, n) => { world = w; ending(n); }, set reel(v) { reel = v; }, get reel() { return reel; } };
