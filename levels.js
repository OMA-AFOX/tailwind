// The eight levels, built left to right. Each piece of ground or gap is added to the end, and things are placed on the newest piece.
//   g(n, h)          n tiles of ground, h tiles high         gap(n, water)     n tiles of nothing, or water that deep
//   p(dx, up, text)  puts tiles or creatures dx along and `up` tiles above the ground
//   # ground  i ice  = plank  c crumbling plank  Q seed box  ^ thorns  S spring  o seed
//   F feather  K checkpoint  G pinwheel  b beetle  h hedgehog  f frog  w crow  v icicle
const FOES = { b: 'beetle', h: 'hedgehog', f: 'frog', w: 'crow', v: 'icicle' };
function build(name, theme, H, fill, ground = '#') {
  const cells = new Map(), L = { name, theme, H, W: 0, movers: [], foes: [], feathers: [], checks: [], winds: [], signs: [], start: null, goal: null }; let x0 = 0, base = 3;
  const put = (x, up, ch) => cells.set(`${x},${up}`, ch);
  const b = {
    g(n, h = base) { x0 = L.W; base = h; for (let x = 0; x < n; x++) for (let y = 0; y < h; y++) put(x0 + x, y, y === h - 1 ? ground : '#'); L.W += n; return b; },
    gap(n, water = 0) { x0 = L.W; for (let x = 0; x < n; x++) for (let y = 0; y < water; y++) put(x0 + x, y, '~'); L.W += n; return b; },
    p(dx, up, text) {
      [...text].forEach((ch, i) => {
        const x = x0 + dx + i, y = base + up, at = { x: x + 0.5, y: H - y }; if (ch === ' ') return;
        if (FOES[ch]) L.foes.push({ kind: FOES[ch], ...at }); else if (ch === 'F') L.feathers.push({ x: at.x, y: at.y - 0.5 }); else if (ch === 'K') L.checks.push(at); else if (ch === 'G') L.goal = at; else if (ch === 'P') L.start = at; else put(x, y, ch);
      }); return b;
    },
    wall(dx, up, w, h, ch = '#') { for (let x = 0; x < w; x++) for (let y = 0; y < h; y++) put(x0 + dx + x, base + up + y, ch); return b; },
    arc(dx, up, n, high = 2) { for (let i = 0; i < n; i++) put(x0 + dx + i, base + up + Math.round(high * Math.sin(((i + 0.5) / n) * Math.PI)), 'o'); return b; },
    move(dx, up, w, x, y, time, phase = 0) { L.movers.push({ x0: x0 + dx, y0: H - base - up, w, dx: x, dy: -y, time, phase }); return b; },
    lift(dx, w, from, to) { L.winds.push({ up: true, x0: x0 + dx, x1: x0 + dx + w, y0: H - base - to, y1: H - base - from }); return b; },
    gust(dx, w, push, every = 0, on = 0) { L.winds.push({ push, x0: x0 + dx, x1: x0 + dx + w, y0: -9, y1: H + 2, every, on }); return b; },
    say(dx, text) { L.signs.push({ x: x0 + dx + 0.5, y: H - base, text }); return b; },
    king(dx, from, to) { L.foes.push({ kind: 'king', x: x0 + dx, y: H - base, from: x0 + from, to: x0 + to }); return b; },
  };
  fill(b); L.grid = new Uint8Array(L.W * H); for (const [k, ch] of cells) { const [x, y] = k.split(',').map(Number); if (y < H && y >= 0) L.grid[(H - 1 - y) * L.W + x] = ch.charCodeAt(0); } return L;
}

export const LEVELS = [
  build('Dandelion Meadow', 'meadow', 16, (b) => {
    b.g(18).p(3, 0, 'P').say(6, 'Hold jump to go higher.').p(11, 0, 'ooo').g(4, 4).g(5, 6).p(1, 1, 'ooo').g(12, 3).p(6, 0, 'b').p(3, 3, 'QQQ').say(1, 'Jump on beetles. Bump seed boxes from below.');
    b.gap(3).arc(0, 2, 3, 1).g(14, 3).p(3, 2, '====').p(3, 3, 'oooo').p(8, 4, '====').p(8, 5, 'ooFo').p(11, 0, 'b').g(6, 5).p(2, 0, 'oo').gap(4).arc(0, 2, 4).g(9, 5).p(6, 0, 'b');
    b.g(8, 3).p(3, 0, 'K').say(6, 'Fall slowly by holding jump in the air. Your tail catches the wind.').gap(8).arc(0, 3, 8, 2).g(12, 3).p(4, 0, 'ooo').p(8, 0, 'b').g(5, 5).g(5, 7).p(1, 0, 'oo').p(4, 3, '===').p(7, 5, '===').p(8, 6, 'F').gap(6).g(16, 3).p(3, 3, 'QoQ').p(7, 0, 'b').p(12, 0, 'b');
    b.g(7, 3).p(2, 0, '^^^').arc(1, 3, 5, 1).gap(4).p(0, -3, '===').p(1, -2, 'F').g(6, 4).g(6, 6).p(1, 0, 'oooo').g(6, 8).g(16, 3).p(9, 0, 'G');
  }),
  build('Mushroom Orchard', 'orchard', 18, (b) => {
    b.g(14).p(3, 0, 'P').p(10, 0, 'S').say(7, 'Mushrooms throw you high.').p(10, 4, 'o').p(10, 6, 'o').g(8, 8).p(2, 0, 'oooo').p(5, 0, 'b').g(9, 3).p(5, 0, 'S').p(3, 7, '=====').p(4, 8, 'oFo').g(6, 5).p(3, 0, 'b').gap(5).arc(0, 2, 5);
    b.g(16, 4).p(3, 3, 'QQ').p(6, 0, 'f').p(12, 0, 'f').say(1, 'Frogs jump at you. Go under, or land on top.').gap(3).p(1, -1, 'S').p(1, 4, 'o').g(7, 8).p(1, 0, 'ooo').gap(4).g(5, 8).g(12, 3).p(2, 0, 'K').p(6, 0, 'b').p(9, 0, 'b');
    b.gap(12).p(2, -1, 'S').p(6, 1, 'S').p(10, 3, 'S').p(2, 5, 'o').p(6, 6, 'oo').p(10, 8, 'o').g(8, 9).p(3, 0, 'ooo').p(5, 0, 'b').g(10, 3).p(2, 0, '^^').p(7, 0, '^').p(1, 3, 'ooo').g(14, 3).p(4, 0, 'S').p(2, 6, 'ooooo').p(9, 7, '====').p(10, 8, 'F').p(10, 0, 'f');
    b.gap(6).move(1, 0, 3, 0, 5, 4).g(9, 7).p(3, 0, 'b').p(5, 3, 'Q').g(4, 5).gap(7).p(2, -2, '===').p(3, -1, 'F').arc(0, 3, 7, 1).g(6, 5).p(2, 0, 'h').say(0, 'Hedgehogs are too sharp to land on.').g(12, 3).p(2, 0, 'ooo').p(8, 0, 'h').g(6, 3).p(2, 0, 'S').g(18, 7).p(3, 0, 'ooo').p(10, 0, 'G');
  }),
  build('Windmill Hills', 'hills', 24, (b) => {
    b.g(13, 4).p(3, 0, 'P').say(8, 'Hold jump in rising air to ride it up.').gap(4).lift(0, 4, -4, 10).p(1, 2, 'oo').p(1, 5, 'oo').p(1, 8, 'oo').g(10, 11).p(3, 0, 'ooo').p(6, 0, 'b').gap(9).arc(1, 2, 7, 2).g(8, 9).p(4, 0, 'b').p(4, 4, 'w');
    b.gap(12).lift(1, 3, -9, 4).lift(8, 3, -9, 6).p(2, 1, 'o').p(2, 3, 'o').p(9, 3, 'o').p(9, 5, 'o').p(5, -4, '==').p(5, -3, 'F').g(9, 12).p(4, 0, 'K').p(7, 3, 'Q').g(6, 9).p(2, 0, 'h').g(8, 6).p(2, 0, 'ooo').p(6, 0, 'b').gap(5).lift(1, 3, -6, 11).p(2, 4, 'o').p(2, 7, 'o').p(2, 10, 'o');
    b.g(6, 15).p(2, 0, 'oo').gap(14).p(4, -2, '===').p(5, -1, 'o').p(9, -4, '===').p(10, -3, 'o').p(7, 2, 'w').g(12, 8).p(2, 0, 'b').p(8, 0, 'h').p(4, 3, 'QQQ').p(4, 7, 'F').gap(4).lift(0, 4, -8, 9).g(3, 13).gap(4).move(0, 0, 3, 0, 5, 4.4).g(4, 17).p(1, 0, 'oo');
    b.gap(16).lift(4, 3, -17, -3).lift(11, 3, -17, -2).p(5, -5, 'o').p(12, -4, 'o').p(8, -8, 'w').p(8, -13, '===').p(9, -12, 'F').g(8, 13).p(3, 0, 'ooo').g(6, 9).p(2, 0, 'b').g(18, 5).p(2, 0, 'ooo').p(10, 0, 'G');
  }),
  build('Lantern Caves', 'cave', 18, (b) => {
    const roof = (n, up, dx = 0) => b.wall(dx, up, n, 18);
    b.g(12, 4); roof(12, 8); b.p(3, 0, 'P').say(7, 'Cracked ledges fall soon after you land.').p(9, 0, 'oo'); b.gap(9); roof(9, 8); b.p(1, 0, 'cc').p(5, 0, 'cc').arc(0, 2, 9, 1); b.g(10, 4); roof(10, 6); b.p(4, 0, 'b').p(7, 0, 'b').p(3, 2, 'QQ');
    b.g(6, 6); roof(6, 6); b.p(2, 0, 'ooo'); b.gap(8); roof(8, 7); b.p(1, -1, 'ccc').p(5, 1, 'cc').p(1, 1, 'ooo').p(3, -4, '==').p(3, -3, 'F'); b.g(9, 7); roof(9, 6); b.p(3, 0, '^^').p(3, 3, 'oo').p(7, 0, 'b'); b.g(8, 3); roof(8, 9); b.p(3, 0, 'K').p(5, 0, 'oo');
    b.gap(10); roof(10, 9); b.move(1, 0, 3, 5, 0, 4).p(3, 2, 'oooo').p(5, 4, 'w'); b.g(5, 3); roof(5, 9); b.p(3, 0, 'S'); b.g(7, 8); roof(7, 6); b.p(2, 0, 'oo').p(5, 0, 'h'); b.gap(5); roof(5, 6); b.p(0, -1, 'ccccc').p(0, 1, 'ooooo'); b.g(6, 6); roof(6, 6); b.p(3, 0, 'b');
    b.g(4, 3); roof(4, 9); b.p(1, 3, 'cc').p(1, 6, '==').p(1, 7, 'F'); b.g(12, 3); roof(12, 5); b.p(2, 0, '^').p(5, 0, '^^').p(9, 0, '^').p(1, 2, 'oooooooooo'); b.gap(13); roof(13, 9); b.p(1, 0, 'cc').p(4, 2, 'cc').p(7, 4, 'cc').p(10, 2, 'cc').p(4, 4, 'oo').p(7, 6, 'oo').p(10, 4, 'oo');
    b.g(9, 5); roof(9, 7); b.p(2, 0, 'b').p(5, 0, 'h').p(4, 3, 'Q'); b.gap(7); roof(7, 7); b.move(1, -2, 2, 0, 4, 3).move(4, -2, 2, 0, 4, 3, 0.5).p(3, -4, 'F').p(3, -5, '='); b.g(16, 5); roof(16, 8); b.p(2, 0, 'ooo').p(9, 0, 'G');
  }),
  build('Driftwood Harbour', 'harbour', 18, (b) => {
    b.g(12, 4).p(3, 0, 'P').p(7, 0, 'ooo').say(8, 'Boats come and go. Don’t fall in.').gap(11, 2).move(1, -1, 3, 5, 0, 4.5).arc(1, 1, 9, 2).g(7, 4).p(4, 0, 'b').gap(9, 2).p(1, -1, '==').p(4, 0, '==').p(7, 1, '=').p(4, 2, 'oo').g(6, 6).p(2, 3, 'QQ').p(3, 0, 'b');
    b.gap(13, 2).move(0, -1, 3, 4, 0, 4).move(9, -1, 3, -1.5, 3, 5).p(6, 3, 'w').p(4, -4, '===').p(5, -3, 'F').p(3, 1, 'o').p(10, 3, 'o').g(8, 6).p(3, 0, 'f').p(6, 0, 'oo').g(9, 3).p(2, 0, 'K').p(6, 0, 'S').p(5, 6, '===').p(6, 7, 'F');
    b.gap(16, 2).p(1, 0, '===').p(2, 1, 'b').p(6, 2, 'cc').p(9, 3, 'cc').p(12, 1, '===').p(13, 2, 'h').p(6, 4, 'oo').p(9, 5, 'oo').g(6, 5).p(2, 0, 'ooo').gap(12, 2).move(1, 0, 2, 0, 4, 3.4).move(5, 3, 2, 0, -4, 3.4).move(9, 0, 2, 0, 4, 3.4).p(5, 5, 'oo').p(8, 5, 'w');
    b.g(10, 5).p(3, 0, 'f').p(7, 0, 'f').p(4, 4, 'QQQ').gap(5, 2).arc(0, 2, 5).g(5, 3).p(2, 0, 'S').gap(9, 2).p(1, 4, '==').p(5, 6, '==').p(5, 7, 'oo').p(5, 10, 'F').g(6, 7).p(3, 0, 'h').gap(10, 2).move(1, -1, 3, 5, 0, 3.6).p(4, 2, 'w').arc(1, 1, 8, 1).g(17, 5).p(2, 0, 'ooo').p(10, 0, 'G');
  }),
  build('Frostpine Pass', 'snow', 20, (b) => {
    b.g(16, 4).p(3, 0, 'P').say(6, 'Ice is slippery. Slow down early.').p(10, 0, 'ooo').g(8, 6).p(3, 0, 'b').gap(5).arc(0, 2, 5).g(12, 6).p(4, 0, '^').p(8, 0, '^').p(3, 2, 'ooooooo').g(8, 4).p(2, 5, '######').p(3, 4, 'v v').p(4, 0, 'oo').say(0, 'Icicles drop when you walk under them.').g(6, 7).p(3, 0, 'h');
    b.gap(9).p(2, 0, 'ii').p(6, 1, 'ii').p(2, 2, 'oo').p(6, 3, 'oo').p(4, -4, '==').p(4, -3, 'F').g(10, 8).p(3, 0, 'K').p(7, 0, 'b').p(6, 3, 'Q').g(14, 4).p(1, 6, '############').p(3, 5, 'v v  v v').p(3, 0, 'ooooooo').p(9, 0, 'b').gap(4).lift(0, 4, -4, 10).p(1, 3, 'oo').p(1, 7, 'oo').g(8, 12).p(4, 0, 'b');
    b.gap(11).move(1, 0, 3, 6, -1, 4.2).arc(1, 2, 9, 1).p(5, 4, 'w').g(5, 11).g(5, 8).p(2, 0, 'oo').g(10, 5).p(4, 0, '^^').p(8, 0, 'S').p(6, 7, '=====').p(7, 8, 'oFo').g(8, 5).p(3, 0, 'h').p(4, 4, 'QQ').gap(7).p(1, 0, 'cc').p(4, 1, 'cc').g(6, 7).p(3, 0, 'b');
    b.g(15, 4).p(1, 7, '#############').p(3, 6, 'v v v v v').p(2, 0, '^').p(6, 0, '^').p(10, 0, '^').p(3, 2, 'ooooooooo').gap(8).p(3, -2, 'F').p(2, -3, '===').arc(0, 2, 8, 2).g(6, 5).g(18, 7).p(3, 0, 'ooo').p(10, 0, 'G');
  }, 'i'),
  build('Stormcloud Stair', 'storm', 24, (b) => {
    b.g(14, 6).p(3, 0, 'P').say(7, 'A tailwind carries you further. Jump when it blows.').p(10, 0, 'ooo').gap(12).gust(-3, 15, 4.4, 200, 120).arc(1, 3, 10, 2).g(9, 6).p(4, 0, 'b').gap(4).p(0, 2, 'cc').p(3, 4, '=').g(8, 11).p(3, 0, 'ooo').p(6, 0, 'h').gap(10).gust(-1, 11, -2.6).p(2, 0, '==').p(5, 1, '==').p(8, 0, '=').p(2, 2, 'oo').p(5, 3, 'oo');
    b.g(8, 11).p(3, 0, 'K').p(6, 4, 'w').gap(15).gust(-4, 19, 4.6, 200, 130).p(6, -5, '===').p(7, -4, 'F').arc(2, 3, 11, 3).g(7, 9).p(3, 0, 'S').p(2, 9, 'ooo').gap(5).p(1, 6, 'ccc').p(1, 8, 'ooo').g(6, 15).p(3, 0, 'b').gap(13).p(1, -1, 'cc').p(4, -3, 'cc').p(7, -5, 'cc').p(10, -3, 'cc').p(4, -1, 'oo').p(7, -3, 'oo').p(7, 0, 'w');
    b.g(10, 12).p(3, 0, '^').p(6, 0, 'h').p(5, 3, 'QQQ').g(4, 9).gap(14).lift(2, 3, -9, 4).lift(9, 3, -9, 8).gust(5, 4, -2).p(3, 1, 'o').p(3, 3, 'o').p(10, 3, 'o').p(10, 7, 'o').p(6, 4, 'w').p(6, -5, 'F').p(5, -6, '===').g(7, 15).p(3, 0, 'ooo');
    b.gap(12).move(1, 0, 2, 0, -5, 3.6).move(5, -3, 2, 0, 5, 3.6).move(9, 0, 2, 0, -5, 3.6).p(5, 4, 'w').p(5, 6, '==').p(5, 7, 'F').g(6, 13).p(3, 0, 'b').g(6, 10).g(17, 7).p(2, 0, 'ooo').p(10, 0, 'G');
  }),
  build('The Crow King’s Roost', 'roost', 24, (b) => {
    b.g(12, 5).p(3, 0, 'P').p(8, 0, 'oo').g(7, 8).p(3, 0, 'b').gap(8).p(1, 0, 'cc').p(5, 1, 'cc').p(3, 3, 'w').p(3, -4, '==').p(3, -3, 'F').g(8, 9).p(2, 0, '^').p(5, 0, 'h').p(2, 3, 'QQ').gap(4).lift(0, 4, -8, 8).p(1, 2, 'oo').p(1, 6, 'oo').g(7, 16).p(4, 0, 'b').p(3, 4, 'w');
    b.g(6, 12).p(2, 0, 'oo').gap(12).gust(-3, 15, 4.4, 200, 120).arc(1, 3, 10, 2).g(6, 10).p(3, 0, 'K').g(12, 6).p(1, 7, '##########').p(2, 6, 'v v v v').p(3, 0, '^').p(7, 0, '^').p(2, 2, 'ooooooo').gap(11).move(1, 0, 2, 0, 5, 3.4).move(5, 4, 2, 0, -5, 3.4).move(9, 2, 2, 0, 4, 3.4).p(5, 8, '==').p(5, 9, 'F');
    b.g(6, 9).p(3, 0, 'S').g(7, 15).p(3, 0, 'h').p(4, 3, 'Q').gap(10).p(1, -1, 'cc').p(4, -2, 'cc').p(7, -4, 'cc').p(4, 0, 'oo').p(7, -2, 'oo').g(6, 9).p(2, 0, 'ooo').gap(5).p(1, -4, '===').p(2, -3, 'F').g(9, 6).p(5, 0, 'K').say(7, 'Wait for his beak to stick in the ground. Then jump on him.');
    b.g(24, 6).p(1, 5, '===').p(20, 5, '===').king(15, 3, 21).g(16, 6).wall(12, 0, 4, 16).p(6, 0, 'G');
  }),
];
