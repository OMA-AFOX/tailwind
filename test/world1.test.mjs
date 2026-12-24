import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { begin, step } from '../game.js';
import { LEVELS } from '../levels.js';
// Forty-eight runs of World 1, recorded before the other worlds were built. If one turns out differently, old best times and saves are broken.
const runs = JSON.parse(readFileSync(new URL('./world1.json', import.meta.url))), go = (b) => ({ left: !!(b & 1), right: !!(b & 2), jump: !!(b & 4), press: !!(b & 8) });
test('World 1 plays exactly as it always has', () => { for (const [n, r] of runs.entries()) { const s = begin(LEVELS[r.level]); let k = 0, now = {}, h = 0; while (s.t < r.steps) { if (r.moves[k]?.[0] === s.t) now = go(r.moves[k++][1]); step(s, now); h = (Math.imul(h, 31) + Math.round(s.x * 1e6) + Math.round(s.y * 1e6) * 7 + s.hearts * 13 + s.foes.length) | 0; } assert.equal(h, r.sum, `run ${n}, level ${r.level + 1}`); } });
