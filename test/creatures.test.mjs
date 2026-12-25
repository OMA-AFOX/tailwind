// Each world has its own creatures, and each creature does what the game's signs say it does.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { build } from '../build.js';
import { cast } from '../casts.js';
import { begin, step } from '../game.js';
import { WORLDS } from '../levels.js';
/** Flat ground in one world, with one creature `far` tiles to the right of the fox. */
const field = (world, letter, far = 6) => { const L = build('Field', 'x', 16, (b) => { b.beat(30).g(60, 5).p(20, 0, 'P').p(20 + far, 0, letter).p(58, 0, 'G'); }); return begin(cast([L], world)[0]); };
const run = (s, n, go = {}, each) => { for (let i = 0; i < n; i++) { step(s, go); each?.(s); } return s; };
/** Drops the fox onto the creature */
const drop = (s, f) => { s.x = f.x; s.y = f.y - 2; s.vy = 4; s.ground = false; for (let i = 0; i < 40; i++) { s.x = f.x; step(s, {}); if (s.news.some((n) => ['stomp', 'clonk', 'boing', 'hurt'].includes(n.kind))) return s.news.find((n) => ['stomp', 'clonk', 'boing', 'hurt'].includes(n.kind)).kind; } return null; };
test('no world borrows another’s walkers', () => {
  const own = WORLDS.map((W) => new Set(W.flatMap((L) => L.foes.map((f) => (f.look ? `${f.kind} as ${f.look}` : f.kind))).filter((k) => !['king', 'press', 'zap', 'fish', 'tumble', 'orb'].includes(k))));
  own.forEach((a, i) => own.forEach((b, j) => { if (i < j) for (const k of a) assert.ok(!b.has(k), `${k} is in World ${i + 1} and World ${j + 1}`); }));
});
test('an armadillo curls up first, then rolls at the fox, then is dizzy and harmless', () => { const s = field(2, 'b'), f = s.foes[0], seen = []; let hit = false; run(s, 300, {}, () => { if (seen.at(-1) !== f.mode) seen.push(f.mode); if (f.mode === 'roll' && Math.abs(f.x - s.x) < 1.5) { hit = true; s.x = 8; } }); assert.deepEqual(seen.slice(0, 4), ['walk', 'curl', 'roll', 'dizzy']); assert.ok(hit, 'it reached the fox'); });
test('a scorpion gives half a second’s warning', () => { const s = field(2, 'h', 5), f = s.foes[0]; let warned = 0, x = null; run(s, 400, {}, () => { if (f.sting && f.sting <= 34) { warned = Math.max(warned, f.sting); x ??= f.x; assert.equal(f.x, x); } if (!f.sting) x = null; }); assert.equal(warned, 34); });
test('a sleeping mushroom hurts nobody, and an awake one can be landed on', () => { const s = field(3, 'b', 0); run(s, 15); assert.equal(s.hearts, 3); const q = field(3, 'b', 3); run(q, 50); assert.equal(drop(q, q.foes[0]), 'stomp'); });
test('a guard takes two landings', () => { const s = field(6, 'b'), f = s.foes[0]; assert.equal(drop(s, f), 'clonk'); assert.equal(f.dead, 0); s.x = 8; run(s, 45); assert.equal(drop(s, f), 'stomp'); assert.ok(f.dead); });
test('a cloud sheep throws the fox higher than anything else you can land on', () => { const high = (s) => { drop(s, s.foes[0]); let top = s.y; run(s, 60, {}, () => { top = Math.min(top, s.y); }); return s.level.H - 5 - top; }; assert.ok(high(field(5, 'b')) > high(field(1, 'b')) + 2.5); });
test('a clockwork mouse only moves on its beats', () => { const s = field(4, 'b', 15), f = s.foes[0]; let x = f.x; run(s, 360, {}, () => { if (!f.go) assert.equal(f.x, x); x = f.x; }); });
for (const [w, letter] of [[1, 'h'], [2, 'h'], [3, 'h'], [4, 'h'], [5, 'h'], [6, 'h']]) test(`the spiky one in World ${w + 1} can’t be landed on`, () => { const s = field(w, letter); assert.equal(drop(s, s.foes[0]), 'hurt'); });
