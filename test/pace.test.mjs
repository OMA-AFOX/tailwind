import test from 'node:test'; import assert from 'node:assert/strict'; import { pacer } from '../pace.js';
/** Plays `secs` seconds on a made-up computer. `cost(on)` is how long a frame takes given the steps in use, and `noise` adds the odd hiccup from elsewhere */
function run({ hz = 60, secs = 40, cost, noise = () => 0 }) {
  const on = new Set(), step = (name, when) => ({ name, when, on: () => { on.add(name); if (name === 'half') p.half = true; }, off: () => { on.delete(name); if (name === 'half') p.half = false; } });
  const p = pacer([step('half', (s) => s > 105), step('hills'), step('soft')]), beat = 1000 / hz; let ms = 0, n = 0, late = 0, count = 0;
  while (ms < secs * 1000) { const want = p.half ? 1000 / 60 : beat, took = cost(on) + noise(n++), gap = Math.max(want, Math.ceil(took / beat - 1e-9) * beat); ms += gap; if (ms > secs * 750) { count++; if (gap > (1000 / 60) * 1.45) late++; } p.frame(gap); }
  return { on: [...on], report: p.report, late: late / count };
}
test('a computer that keeps up is left alone', () => { for (const hz of [60, 75, 120, 144]) assert.deepEqual(run({ hz, cost: () => 4 }).on, []); });
test('one hiccup changes nothing', () => assert.deepEqual(run({ cost: () => 6, noise: (n) => (n === 500 ? 90 : 0) }).on, []));
test('a fast screen that can’t quite keep up settles at an even sixty', () => { let k = 0; const r = run({ hz: 120, cost: () => (k++ % 3 ? 6 : 10) }); assert.deepEqual(r.on, ['half']); assert.equal(r.late, 0); });
test('regular stutter at sixty is noticed, and the step that helps is kept', () => { const r = run({ cost: (on) => (on.has('hills') ? 9 : 12), noise: (n) => (n % 8 ? 0 : 6) }); assert.deepEqual(r.on, ['hills']); assert.equal(r.late, 0); });
test('a slow computer goes as far as it needs to', () => { const r = run({ cost: (on) => 30 - (on.has('hills') ? 8 : 0) - (on.has('soft') ? 10 : 0) }); assert.ok(r.on.includes('soft')); assert.equal(r.late, 0); });
test('if something else is slowing the computer, the picture stays sharp', () => { const r = run({ cost: () => 5, noise: (n) => (n % 7 ? 0 : 25) }); assert.deepEqual(r.on, []); assert.ok(r.report.stuck); });
