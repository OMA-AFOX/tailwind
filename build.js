// Builds a level from left to right. Each piece of ground or gap is added to the end, and things are placed on the newest piece.
//   g(n, h)          n tiles of ground, h tiles high         gap(n, water)     n tiles of nothing, or water that deep
//   p(dx, up, text)  puts tiles or creatures dx along and `up` tiles above the ground
//   # ground  i ice  = plank  c crumbling plank  Q seed box  ^ thorns  S spring  o seed
//   F feather  K checkpoint  G pinwheel  P start  b beetle  h hedgehog  f frog  w crow  v icicle
// World 2: x crab  j leaping fish  d diving bird, and tide() and float()
// World 3: q quicksand  t tumbleweed, and heat(), clouds() and pit()
// World 4: m a ledge that's only there in lantern light  L lantern, and orb()
// World 5: A and B ledges that swap on the beat  > < moving belts, and beat(), press() and ring()
// World 6: sky(), swap(), drop(), zap() and chase()
// World 7: still(), where a tail catches nothing. D is a gate that opens when the king beside it is beaten
const FOES = { b: 'beetle', h: 'hedgehog', f: 'frog', w: 'crow', v: 'icicle', x: 'crab', j: 'fish', d: 'diver', t: 'tumble' }, MORE = { x: { vx: -3 }, j: { leap: 15 }, t: { vx: -4.2, range: 16 } };
export function build(name, theme, H, fill, ground = '#') {
  const cells = new Map(), L = { name, theme, H, W: 0, movers: [], foes: [], feathers: [], checks: [], winds: [], signs: [], start: null, goal: null }; let x0 = 0, base = 3;
  const put = (x, up, ch) => cells.set(`${x},${up}`, ch);
  const b = {
    g(n, h = base) { x0 = L.W; base = h; for (let x = 0; x < n; x++) for (let y = L.thin ? Math.max(0, h - 2 - Math.round(Math.min(x + 1, n - x, 4) * 0.8)) : 0; y < h; y++) put(x0 + x, y, y === h - 1 ? ground : '#'); L.W += n; return b; },
    /** From here on, ground floats: it's a few tiles thick with nothing underneath */
    sky() { L.thin = true; return b; },
    gap(n, water = 0) { x0 = L.W; for (let x = 0; x < n; x++) for (let y = 0; y < water; y++) put(x0 + x, y, '~'); L.W += n; return b; },
    p(dx, up, text) {
      [...text].forEach((ch, i) => {
        const x = x0 + dx + i, y = base + up, at = { x: x + 0.5, y: H - y }; if (ch === ' ') return;
        if (FOES[ch]) L.foes.push({ kind: FOES[ch], ...at, ...MORE[ch] }); else if (ch === 'F') L.feathers.push({ x: at.x, y: at.y - 0.5 }); else if (ch === 'K') L.checks.push(at); else if (ch === 'G') L.goal = at; else if (ch === 'P') L.start = at; else { if (ch === 'q') L.sand = true; if (ch === 'L') (L.lamps ||= []).push([x + 0.5, H - y - 0.5]); if (y >= H) (L.lost ||= []).push(`${ch} at ${x},${y}`); put(x, y, ch); }
      }); return b;
    },
    wall(dx, up, w, h, ch = '#') { for (let x = 0; x < w; x++) for (let y = 0; y < h; y++) put(x0 + dx + x, base + up + y, ch); return b; },
    arc(dx, up, n, high = 2) { for (let i = 0; i < n; i++) put(x0 + dx + i, base + up + Math.round(high * Math.sin(((i + 0.5) / n) * Math.PI)), 'o'); return b; },
    move(dx, up, w, x, y, time, phase = 0) { L.movers.push({ x0: x0 + dx, y0: H - base - up, w, dx: x, dy: -y, time, phase }); return b; },
    lift(dx, w, from, to, more) { L.winds.push({ ...more, up: true, x0: x0 + dx, x1: x0 + dx + w, y0: H - base - to, y1: H - base - from }); return b; },
    gust(dx, w, push, every = 0, on = 0) { L.winds.push({ push, x0: x0 + dx, x1: x0 + dx + w, y0: -9, y1: H + 2, every, on }); return b; },
    say(dx, text) { L.signs.push({ x: x0 + dx + 0.5, y: H - base, text }); return b; },
    king(dx, from, to, more) { L.foes.push({ kind: 'king', x: x0 + dx, y: H - base, from: x0 + from, to: x0 + to, ...more }); return b; },
    foe(kind, dx, up, more) { L.foes.push({ kind, x: x0 + dx + 0.5, y: H - base - up, ...more }); return b; },
    /** The sea goes from `low` tiles deep to `high`, there and back in `time` seconds */
    tide(low, high, time, phase = 0) { L.tide = { low, high, time, phase }; return b; },
    /** A raft that lies on the bottom until the tide picks it up */
    float(dx, up, w) { L.movers.push({ kind: 'float', x0: x0 + dx, y0: H - base - up, w }); return b; },
    /** Hot air that only rises in sunlight, and the clouds whose shadows switch it off */
    heat(dx, w, from, to) { return b.lift(dx, w, from, to, { sun: true }); }, clouds(wide, gap, speed, from = 0) { L.clouds = { wide, gap, speed, from }; return b; },
    /** A jet that blows for `on` steps in every `every` */
    jet(dx, w, from, to, every, on, late = 0) { return b.lift(dx, w, from, to, { every, on, late }); },
    pit(n, h) { b.g(n, h); for (let x = 0; x < n; x++) for (const y of [h - 1, h - 2]) put(x0 + x, y, 'q'); L.sand = true; return b; },
    glow(secs) { L.glow = secs * 60; return b; }, beat(steps) { L.beat = steps; return b; },
    /** `n` lights going round a middle point */
    orb(dx, up, r, time, n = 1) { for (let i = 0; i < n; i++) L.foes.push({ kind: 'orb', x: x0 + dx + 0.5, y: H - base - up, r, time, phase: i / n }); return b; },
    press(dx, up, len, phase = 0) { return b.foe('press', dx, up, { len, phase }); }, zap(dx, up, len, phase = 0) { return b.foe('zap', dx, up, { len, phase }); },
    /** `n` ledges on a wheel */
    ring(dx, up, w, r, time, n) { for (let i = 0; i < n; i++) L.movers.push({ kind: 'ring', x0: x0 + dx - w / 2, y0: H - base - up, w, r, time, phase: i / n }); return b; },
    drop(dx, up, w) { L.movers.push({ kind: 'drop', x0: x0 + dx, y0: H - base - up, w }); return b; },
    swap(dx, w, push, every) { L.winds.push({ push, swap: every, x0: x0 + dx, x1: x0 + dx + w, y0: -9, y1: H + 2 }); return b; }, still(dx, w) { L.winds.push({ still: true, x0: x0 + dx, x1: x0 + dx + w, y0: -9, y1: H + 2 }); return b; },
    chase(speed, dx = 0) { L.chase = { speed, from: x0 + dx, to: 1e9 }; return b; }, safe(dx = 0) { L.chase.to = x0 + dx; return b; },
    at: (dx, up) => [x0 + dx, H - base - up],
  };
  fill(b); L.grid = new Uint8Array(L.W * H); for (const [k, ch] of cells) { const [x, y] = k.split(',').map(Number); if (y < H && y >= 0) L.grid[(H - 1 - y) * L.W + x] = ch.charCodeAt(0); } return L;
}

