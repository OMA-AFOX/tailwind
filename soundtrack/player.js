// The album: an ordinary audio player, with the fox running through each track's level behind it.
import { TILE } from '../game.js';
import { makeMap } from '../map.js';
import { FOES, fox, pinwheel, seed } from '../sprites.js';
import { THEMES, backdrop, terrain } from '../world.js';
import { TRACKS } from './tracks.js';
const $ = (id) => document.getElementById(id), audio = new Audio(), canvas = $('scene'), g = canvas.getContext('2d'), clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`; audio.preload = 'none';
let at = 0, sky = null, land = null, map = null, w = 0, h = 0, dpr = 1, ts = 1, run = 0, x = 0, dragging = false, time = 0, last = 0;

TRACKS.forEach((t, i) => { const li = document.createElement('li'), b = document.createElement('button'); b.type = 'button'; b.innerHTML = `<span>${i + 1}</span><div>${t.name}<small>${t.where} · ${t.style}</small></div><span>${clock(t.length)}</span>`; b.addEventListener('click', () => (i === at && !audio.paused ? audio.pause() : choose(i, true))); li.append(b); $('list').append(li); });
function choose(i, play) {
  const t = TRACKS[(at = (i + TRACKS.length) % TRACKS.length)]; if (!audio.src.endsWith(`/${t.id}.mp3`)) { audio.src = `./${t.id}.mp3`; x = 0; } $('name').textContent = t.name; $('where').textContent = `${t.where} · ${t.style}`; $('length').textContent = clock(t.length); $('save').href = `./${t.id}.mp3`; $('save').download = `${t.name}.mp3`; [...$('list').children].forEach((li, k) => { if (k === at) li.firstChild.setAttribute('aria-current', 'true'); else li.firstChild.removeAttribute('aria-current'); });
  if ('mediaSession' in navigator) navigator.mediaSession.metadata = new MediaMetadata({ title: t.name, artist: 'Arthur Fox', album: 'Tailwind' }); scenery(); if (play) audio.play().catch(() => {});
}
/** An endless flat stretch of the level the track belongs to */
function scenery() {
  const id = TRACKS[at].id, theme = TRACKS[at].look || id; if (id === 'map' || id === 'far') { map ||= makeMap(); sky = land = null; return; } const W = 1600, H = 16, deep = innerWidth > 820 ? 4 : 11, rows = 14.5; ts = h / (innerWidth > 820 ? rows : rows + 7); const grid = new Uint8Array(W * H); for (let c = 0; c < W; c++) for (let r = H - 4; r < H; r++) grid[r * W + c] = r === H - 4 && theme === 'snow' ? TILE.ice : TILE.ground;
  land = terrain({ theme, W, H, grid }, ts * dpr, true); land.ground = H - 4; land.top = land.ground - (h / ts - deep); sky = backdrop(theme, canvas.width, canvas.height);
}
function resize() { w = innerWidth; h = innerHeight; dpr = Math.min(2, devicePixelRatio || 1); canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); scenery(); }
function draw(now) {
  requestAnimationFrame(draw); const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; const on = !audio.paused && !audio.ended, t = TRACKS[at], beat = (audio.currentTime * t.bpm) / 60, S = ts * dpr; time += dt; run += ((on ? 1 : 0) - run) * Math.min(1, dt * 5); x += dt * run * (t.bpm / 23);
  if (t.id === 'map' || t.id === 'far') { const p = (audio.currentTime / t.length) * 7; g.setTransform(dpr, 0, 0, dpr, 0, 0); map.draw(g, { w, h, dpr, at: p, face: 1, run, time, dt, open: 7, world: t.world || 0, done: Math.floor(p + 0.05), themes: Object.keys(THEMES), title: false, first: false }); return; }
  const camX = 6 + x, camY = land.top, bar = beat % 8, hop = on && bar > 6.6 && bar < 7.9 ? (bar - 6.6) / 1.3 : 0, foxX = camX + (w > 820 ? Math.max(3, (w - 420) / ts / 2 - 1) : (w / ts) * 0.42), up = Math.sin(hop * Math.PI) * 2.7, put = (X, Y, f) => { g.save(); g.setTransform(S, 0, 0, S, (X - camX) * S, (Y - camY) * S); f(); g.restore(); };
  g.setTransform(1, 0, 0, 1, 0, 0); sky(g, camX, 0, S); const wide = w / ts, step = (t.bpm / 23) * (60 / t.bpm); for (let i = Math.floor(camX / 40); i <= (camX + wide) / 40 + 1; i++) put(i * 40 + 22, land.ground, () => pinwheel(g, THEMES[t.look || t.id].accent, time * 4 * run + i, true, 1.25));
  land.draw(g, camX, camY, wide, h / ts); if (camY + h / ts > 16) { g.fillStyle = THEMES[t.look || t.id].deep; g.fillRect(0, (16 - camY) * S - 1, canvas.width, canvas.height); }
  const start = foxX - x; for (let i = Math.ceil((x - (foxX - camX) + 0) / step); i < (x + wide) / step; i++) { const X = start + i * step + 0.7; if (X > foxX + 0.3) { const pos = i % 8, high = pos === 7 ? 3 : 0.55; put(X, land.ground - high - Math.abs(Math.sin(beat * Math.PI)) * 0.18 * run, () => seed(g, time + i)); } }
  if (t.id === 'king' || t.id === 'last') put(foxX + 6.5 + Math.sin(time * 0.7) * 1.4, land.ground - 5.6 + Math.sin(beat * Math.PI) * 0.25, () => FOES.king(g, { mode: 'hover', clock: 0 }, time)); if (t.id === 'cave') { const l = g.createRadialGradient((foxX - camX) * S, (land.ground - camY) * S, S * 2.5, (foxX - camX) * S, (land.ground - camY) * S, Math.max(canvas.width, canvas.height) * 0.7); l.addColorStop(0, '#0b082200'); l.addColorStop(1, '#0b0822c0'); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = l; g.fillRect(0, 0, canvas.width, canvas.height); }
  put(foxX, land.ground - up + 0.03, () => { g.scale(1.25, 1.25); fox(g, { run, wag: time * 9, stride: beat * Math.PI, air: hop > 0, vy: (hop - 0.45) * 16, glide: hop > 0.5 ? Math.min(1, (hop - 0.5) * 5) : 0, face: 1, squash: on && !hop ? Math.max(0, 0.05 - (beat % 1) * 0.15) : 0, time, happy: beat % 16 > 14 }); });
}
$('play').addEventListener('click', () => (audio.paused ? audio.play().catch(() => {}) : audio.pause())); $('prev').addEventListener('click', () => (audio.currentTime > 4 ? (audio.currentTime = 0) : choose(at - 1, !audio.paused))); $('next').addEventListener('click', () => choose(at + 1, !audio.paused));
const label = () => { document.body.classList.toggle('playing', !audio.paused); $('play').setAttribute('aria-label', audio.paused ? 'Play' : 'Pause'); }; for (const n of ['play', 'pause']) audio.addEventListener(n, label); audio.addEventListener('ended', () => (at < TRACKS.length - 1 ? choose(at + 1, true) : (choose(0, false), label())));
audio.addEventListener('timeupdate', () => { if (dragging) return; $('now').textContent = clock(audio.currentTime); $('seek').value = (audio.currentTime / (audio.duration || TRACKS[at].length)) * 1000; }); $('seek').addEventListener('input', () => { dragging = true; $('now').textContent = clock(($('seek').value / 1000) * TRACKS[at].length); }); $('seek').addEventListener('change', () => { dragging = false; audio.currentTime = ($('seek').value / 1000) * (audio.duration || TRACKS[at].length); });
addEventListener('keydown', (e) => { if (e.code === 'Space' && !e.target.closest('button, input, a')) { e.preventDefault(); $('play').click(); } }); if ('mediaSession' in navigator) { navigator.mediaSession.setActionHandler('previoustrack', () => $('prev').click()); navigator.mediaSession.setActionHandler('nexttrack', () => $('next').click()); }
addEventListener('resize', resize); resize(); choose(Math.max(0, TRACKS.findIndex((t) => t.id === location.hash.slice(1)))); requestAnimationFrame(draw);
