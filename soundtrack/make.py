"""Performs the Tailwind soundtrack, which is written out in score.py. Every instrument is made from maths, so there are no samples.
   python3 make.py             all tracks        python3 make.py meadow     just one
Needs numpy, scipy and ffmpeg. Makes <name>.mp3 (the full track) and loops/<name>.mp3 (what the game plays)."""
import os, subprocess, sys
import numpy as np
from scipy.signal import butter, fftconvolve, lfilter, sosfilt
SR = 44100; rng = np.random.default_rng(8)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def filt(x, lo=None, hi=None, order=2):
    if lo: x = sosfilt(butter(order, lo, 'high', fs=SR, output='sos'), x)
    if hi: x = sosfilt(butter(order, min(hi, 20000), 'low', fs=SR, output='sos'), x)
    return x
def env(n, a, r, hold=None):
    t = np.arange(n) / SR; e = np.minimum(1, t / a); end = n / SR; return e * np.clip((end - t) / r, 0, 1) ** 1.5
from score import TRACKS
CACHE = {}
def cached(f):
    def g(m, d, *a):
        k = (f.__name__, m, round(d, 3), a)
        if k not in CACHE: CACHE[k] = f(m, d, *a)
        return CACHE[k]
    return g
@cached
def pluck(m, d, bright=0.5):  # a nylon string: a burst of noise going round a loop
    f = hz(m); n = int(SR * min(3.2, d + 1.4)); P = SR / f; N = int(P - 0.5); frac = P - 0.5 - N; x = np.zeros(n); b = rng.uniform(-1, 1, N); b = filt(b, None, 1800 + 6500 * bright, 1); x[:N] = b - b.mean(); g = 0.5 ** (1 / (f * (0.35 + 90 / f))); a = np.zeros(N + 3); a[0] = 1; w0, w1 = 0.5 * (1 - frac), 0.5; a[N] -= g * w0; a[N + 1] -= g * w1; a[N + 2] -= g * 0.5 * frac; y = lfilter([1], a, x); t = np.arange(n) / SR; y *= np.clip((n / SR - t) / 0.3, 0, 1); body = filt(y, 90, 420) * 0.6; y = y + body; return y / (np.abs(y).max() + 1e-9)
@cached
def marimba(m, d, *_):
    f = hz(m); n = int(SR * 1.1); t = np.arange(n) / SR; y = sum(a * np.sin(6.2832 * f * k * t) * np.exp(-t * q) for k, a, q in ((1, 1, 5.5), (3.93, 0.32, 16), (9.2, 0.1, 40))); return y * np.minimum(1, t / 0.002) * np.clip((n / SR - t) / 0.1, 0, 1) + filt(rng.normal(0, 1, n), 900, 3500) * np.exp(-t * 160) * 0.18
@cached
def bells(m, d, *_):
    f = hz(m); n = int(SR * 2.6); t = np.arange(n) / SR; return sum(a * np.sin(6.2832 * f * k * t) * np.exp(-t * q) for k, a, q in ((1, 0.8, 1.9), (2.0, 0.35, 2.8), (2.76, 0.28, 4.2), (5.4, 0.16, 7), (8.9, 0.07, 12))) * np.minimum(1, t / 0.003) * np.clip((n / SR - t) / 0.2, 0, 1)
@cached
def flute(m, d, breath=0.05):
    n = int(SR * (d + 0.14)); t = np.arange(n) / SR; vib = 1 + 0.0045 * np.sin(6.2832 * 5.1 * t) * np.clip((t - 0.16) / 0.25, 0, 1); ph = 6.2832 * np.cumsum(hz(m) * vib * (1 - 0.018 * np.exp(-t * 38))) / SR; y = np.sin(ph) + 0.24 * np.sin(2 * ph) + 0.11 * np.sin(3 * ph) + 0.03 * np.sin(4 * ph); air = filt(rng.normal(0, 1, n), hz(m) * 0.9, hz(m) * 4) * breath * (1 + 5 * np.exp(-t * 26)); return (y * 0.7 + air) * env(n, 0.045, 0.14)
@cached
def reed(m, d, *_):  # a small accordion
    n = int(SR * (d + 0.1)); t = np.arange(n) / SR; y = 0
    for det in (-0.004, 0.0035): ph = hz(m) * (1 + det) * t; y = y + sum(np.sin(6.2832 * k * ph) / k ** 1.25 for k in range(1, 12) if hz(m) * k < 9000)
    return filt(y, 180, 3800) * env(n, 0.05, 0.1) * (1 + 0.06 * np.sin(6.2832 * 5.6 * t)) * 0.4
@cached
def strings(m, d, *_):
    n = int(SR * (d + 0.7)); t = np.arange(n) / SR; y = 0
    for i, det in enumerate((-0.0052, -0.002, 0.0018, 0.0049)): ph = hz(m) * (1 + det) * t + i * 0.27 + 0.0012 * np.sin(6.2832 * (4.6 + i * 0.3) * t) * hz(m) / 30; y = y + 2 * (ph % 1) - 1
    return filt(filt(y, 120, 1500), None, 2600, 1) * env(n, 0.28, 0.65) * 0.3
@cached
def brass(m, d, *_):
    n = int(SR * (d + 0.12)); t = np.arange(n) / SR; ph = hz(m) * (1 + 0.003 * np.sin(6.2832 * 5 * t) * np.clip(t - 0.2, 0, 1)) * t; swell = np.minimum(1, t / 0.07); y = sum(np.sin(6.2832 * k * ph) * np.exp(-(k - 1) * (0.42 + 0.5 * (1 - swell))) for k in range(1, 14) if hz(m) * k < 9000); return y * env(n, 0.03, 0.12) * 0.42
@cached
def bass(m, d, *_):
    n = int(SR * (d + 0.12)); t = np.arange(n) / SR; f = hz(m); return (np.sin(6.2832 * f * t) + 0.42 * np.sin(6.2832 * 2 * f * t) * np.exp(-t * 5) + 0.18 * np.sin(6.2832 * 3 * f * t) * np.exp(-t * 9)) * env(n, 0.006, 0.12) * np.exp(-t * 1.3)
@cached
def piano(m, d, *_):
    f = hz(m); n = int(SR * (min(d, 1.6) + 0.35)); t = np.arange(n) / SR; y = 0
    for k in range(1, 11):
        fk = f * k * np.sqrt(1 + 0.0004 * k * k)
        if fk < 11000: y = y + np.sin(6.2832 * fk * t + k) * (0.95 ** (k * k * 0.25)) / k ** 0.9 * (0.75 * np.exp(-t * (2.2 + k * 0.9 + m * 0.012)) + 0.25 * np.exp(-t * (0.7 + k * 0.25)))
    return (y * 0.6 + filt(rng.normal(0, 1, n), 300, 2600) * np.exp(-t * 110) * 0.16) * np.clip((n / SR - t) / 0.12, 0, 1) * np.minimum(1, t / 0.0015)
@cached
def steel(m, d, *_):  # a steel pan: the second and third partials bloom just after the note is struck
    f = hz(m); n = int(SR * (min(d, 0.9) + 0.7)); t = np.arange(n) / SR; return (np.sin(6.2832 * f * t) * np.exp(-t * 3.4) + 0.62 * np.sin(6.2832 * 2.003 * f * t) * np.exp(-t * 4.4) * (1 - np.exp(-t * 90)) + 0.3 * np.sin(6.2832 * 3.01 * f * t) * np.exp(-t * 7) * (1 - np.exp(-t * 60)) + 0.12 * np.sin(6.2832 * 4.17 * f * t) * np.exp(-t * 12)) * np.minimum(1, t / 0.003) * np.clip((n / SR - t) / 0.15, 0, 1) + filt(rng.normal(0, 1, n), 1500, 6000) * np.exp(-t * 170) * 0.1
@cached
def clarinet(m, d, *_):
    n = int(SR * (d + 0.07)); t = np.arange(n) / SR; ph = 6.2832 * np.cumsum(hz(m) * (1 + 0.003 * np.sin(6.2832 * 5.3 * t) * np.clip((t - 0.2) / 0.3, 0, 1)) * (1 - 0.03 * np.exp(-t * 45))) / SR; y = sum(a * np.sin(k * ph) for k, a in ((1, 1), (2, 0.05), (3, 0.42), (4, 0.05), (5, 0.24), (7, 0.13), (9, 0.06)) if hz(m) * k < 12000); return (y * 0.55 + filt(rng.normal(0, 1, n), 1200, 5000) * 0.012) * env(n, 0.022, 0.07)
@cached
def whistle(m, d, *_):
    n = int(SR * (d + 0.09)); t = np.arange(n) / SR; ph = 6.2832 * np.cumsum(hz(m) * (1 + 0.008 * np.sin(6.2832 * 5.6 * t) * np.clip((t - 0.12) / 0.2, 0, 1)) * (1 - 0.05 * np.exp(-t * 30))) / SR; return (np.sin(ph) + 0.05 * np.sin(2 * ph) + filt(rng.normal(0, 1, n), hz(m) * 0.8, hz(m) * 1.8) * 0.07) * env(n, 0.03, 0.09)
@cached
def vibes(m, d, *_):
    f = hz(m); n = int(SR * (min(d, 1.2) + 0.9)); t = np.arange(n) / SR; return (np.sin(6.2832 * f * t) * np.exp(-t * 2.4) + 0.3 * np.sin(6.2832 * 3.98 * f * t) * np.exp(-t * 9) + 0.07 * np.sin(6.2832 * 10 * f * t) * np.exp(-t * 26)) * (1 + 0.22 * np.sin(6.2832 * 5.4 * t)) * np.minimum(1, t / 0.002) * np.clip((n / SR - t) / 0.2, 0, 1) * 0.8
@cached
def organ(m, d, *_):
    n = int(SR * (d + 0.06)); t = np.arange(n) / SR; f = hz(m) * (1 + 0.0018 * np.sin(6.2832 * 6.3 * t) / 6.3); y = sum(a * np.sin(6.2832 * k * hz(m) * t + 0.05 * np.sin(6.2832 * 6.1 * t)) for k, a in ((0.5, 0.45), (1, 1), (1.5, 0.35), (2, 0.6), (3, 0.3), (4, 0.28), (6, 0.12), (8, 0.12)) if hz(m) * k < 12000); return y * 0.34 * env(n, 0.012, 0.05)
@cached
def trumpet(m, d, *_):
    n = int(SR * (d + 0.08)); t = np.arange(n) / SR; ph = 6.2832 * np.cumsum(hz(m) * (1 + 0.004 * np.sin(6.2832 * 5.6 * t) * np.clip((t - 0.18) / 0.2, 0, 1)) * (1 - 0.025 * np.exp(-t * 50))) / SR; swell = np.minimum(1, t / 0.045) * (0.86 + 0.14 * np.exp(-t * 7)); y = sum(np.sin(k * ph) * np.exp(-(k - 1) * (0.24 + 0.42 * (1 - swell))) for k in range(1, 16) if hz(m) * k < 12000); return y * env(n, 0.016, 0.07) * 0.3
@cached
def pizz(m, d, *_):
    y = pluck(m, 0.25, 0.3)[: int(SR * 0.42)].copy(); t = np.arange(len(y)) / SR; return y * np.exp(-t * 7) * np.clip((len(y) / SR - t) / 0.05, 0, 1)
@cached
def box(m, d, *_):  # a music box
    f = hz(m); n = int(SR * 1.8); t = np.arange(n) / SR; return sum(a * np.sin(6.2832 * f * k * t) * np.exp(-t * q) for k, a, q in ((1, 0.9, 3), (3.01, 0.22, 7), (5.9, 0.12, 14), (9.6, 0.05, 25))) * np.minimum(1, t / 0.0015) * np.clip((n / SR - t) / 0.2, 0, 1)
@cached
def surf(m, d, *_):  # a twangy guitar with the tremolo on
    y = pluck(m, d + 0.1, 0.95).copy(); t = np.arange(len(y)) / SR; y = np.tanh(y * 2.2) * 0.7; return y * (0.72 + 0.28 * np.sin(6.2832 * 8.5 * t)) * np.clip((d + 0.35 - t) / 0.2, 0, 1)
@cached
def upright(m, d, *_):  # a plucked double bass
    n = int(SR * (min(d, 0.9) + 0.25)); t = np.arange(n) / SR; f = hz(m); return (np.sin(6.2832 * f * t) + 0.55 * np.sin(6.2832 * 2 * f * t) * np.exp(-t * 4) + 0.3 * np.sin(6.2832 * 3 * f * t) * np.exp(-t * 7) + 0.14 * np.sin(6.2832 * 4 * f * t) * np.exp(-t * 11)) * np.exp(-t * 2.6) * np.minimum(1, t / 0.004) * np.clip((n / SR - t) / 0.08, 0, 1) + filt(rng.normal(0, 1, n), 500, 2200) * np.exp(-t * 90) * 0.1
def hit(kind):
    k = ('hit', kind)
    if k in CACHE: return CACHE[k]
    t = np.arange(int(SR * (0.9 if kind in ('boom', 'crash', 'tom', 'ride') else 0.32))) / SR; N = rng.normal(0, 1, len(t))
    y = {'kick': lambda: np.sin(6.2832 * (48 * t + 9 * (1 - np.exp(-t * 32)))) * np.exp(-t * 13), 'boom': lambda: np.sin(6.2832 * (52 * t + 3 * (1 - np.exp(-t * 20)))) * np.exp(-t * 5) + filt(N, None, 240) * np.exp(-t * 9) * 0.7, 'snare': lambda: filt(N, 900, 7000) * np.exp(-t * 24) * 0.55 + np.sin(6.2832 * 190 * t) * np.exp(-t * 30) * 0.5, 'brush': lambda: filt(N, 1800, 8000) * np.exp(-t * 17) * np.minimum(1, t / 0.012) * 0.5, 'shaker': lambda: filt(N, 5000, 12000) * np.exp(-((t - 0.022) / 0.02) ** 2) * 0.6, 'hat': lambda: filt(N, 7500) * np.exp(-t * 60) * 0.4, 'conga': lambda: np.sin(6.2832 * (215 * t + 3 * (1 - np.exp(-t * 60)))) * np.exp(-t * 17) * 0.8 + filt(N, 800, 3000) * np.exp(-t * 120) * 0.2, 'low': lambda: np.sin(6.2832 * (148 * t + 3 * (1 - np.exp(-t * 50)))) * np.exp(-t * 12) * 0.9, 'clave': lambda: np.sin(6.2832 * 2480 * t) * np.exp(-t * 60) * 0.6, 'bell': lambda: (np.sign(np.sin(6.2832 * 562 * t)) + np.sign(np.sin(6.2832 * 845 * t))) * 0.22 * np.exp(-t * 16), 'snap': lambda: filt(N, 1500, 3600) * (np.exp(-t * 55) + 0.6 * np.exp(-((t - 0.009) / 0.003) ** 2)) * 0.6, 'jingle': lambda: filt(N, 7000, 15000) * np.exp(-t * 22) * (0.7 + 0.3 * np.sin(6.2832 * 31 * t)) * 0.5, 'tamb': lambda: filt(N, 6000, 14000) * np.exp(-t * 26) * 0.5, 'tom': lambda: np.sin(6.2832 * (105 * t + 5 * (1 - np.exp(-t * 26)))) * np.exp(-t * 9) + filt(N, 200, 1200) * np.exp(-t * 60) * 0.2, 'ride': lambda: filt(N, 6500) * (np.exp(-t * 9) * 0.22 + np.exp(-t * 70) * 0.25) + np.sin(6.2832 * 5210 * t) * np.exp(-t * 14) * 0.05, 'clap': lambda: filt(N, 1000, 5200) * (np.exp(-t * 26) * 0.5 + np.exp(-((t - 0.012) / 0.004) ** 2) * 0.5), 'block': lambda: (np.sin(6.2832 * 1180 * t) + 0.5 * np.sin(6.2832 * 1790 * t)) * np.exp(-t * 75) * 0.7, 'crash': lambda: filt(N, 3500) * np.exp(-t * 4.5) * 0.4, 'drip': lambda: np.sin(6.2832 * (1300 * t + 1500 * t * t)) * np.exp(-t * 30) * 0.6}[kind](); CACHE[k] = y; return y
VOICES = dict(pluck=pluck, marimba=marimba, bells=bells, flute=flute, reed=reed, strings=strings, brass=brass, bass=bass, piano=piano, steel=steel, clarinet=clarinet, whistle=whistle, vibes=vibes, organ=organ, trumpet=trumpet, pizz=pizz, box=box, surf=surf, upright=upright)
HELD = {'flute', 'reed', 'strings', 'brass', 'clarinet', 'whistle', 'organ', 'trumpet'}
LOUD = dict(bass=0.5, flute=0.3, marimba=0.4, bells=0.24, pluck=0.45, reed=0.26, brass=0.24, strings=0.2, piano=0.34, steel=0.34, clarinet=0.3, whistle=0.2, vibes=0.36, organ=0.2, trumpet=0.3, pizz=0.5, box=0.34, surf=0.4)
DRUMS = dict(kick=0.52, boom=0.5, snare=0.24, brush=0.2, shaker=0.085, hat=0.075, clap=0.17, block=0.09, drip=0.1, conga=0.2, low=0.24, clave=0.09, bell=0.1, snap=0.2, jingle=0.1, tamb=0.1, tom=0.32, ride=0.16, crash=0.2)
SIDE = dict(shaker=0.4, hat=0.35, block=0.6, drip=-0.6, clap=0.12, conga=-0.35, low=-0.2, clave=0.5, bell=0.45, snap=0.1, jingle=-0.3, tamb=0.35, ride=0.4, tom=-0.2)
NAMES = dict(C=0, D=2, E=4, F=5, G=7, A=9, B=11)
def pitch(s): return NAMES[s[0]] + (1 if '#' in s else -1 if 'b' in s[1:] else 0)
def midi(s): return pitch(s) + 12 * (int(s[-1]) + 1)
KINDS = {'': (0, 4, 7), 'm': (0, 3, 7), '7': (0, 4, 7, 10), 'maj7': (0, 4, 7, 11), 'm7': (0, 3, 7, 10), '6': (0, 4, 7, 9), 'm6': (0, 3, 7, 9), 'dim': (0, 3, 6, 9), '9': (0, 4, 10, 14)}
def chord(s): i = 2 if len(s) > 1 and s[1] in '#b' else 1; return pitch(s[:i] + '4') if i == 1 else pitch(s[:2]), KINDS[s[i:]]
def parse(text, U):
    """A tune as [(bar, step, midi note, length in steps)]"""
    out = []
    for b, bar in enumerate(text.split('|')):
        q = 0
        for tok in bar.split():
            name, _, n = tok.partition('*'); n = int(n or 1)
            if name != 'r': out.append((b, q, midi(name), n))
            q += n
        assert q == U, (b + 1, q, bar)
    return out
def near(root, tones, low, high):
    """The chord's notes, squeezed between two pitches"""
    notes = sorted({m for t in tones for m in range(low, high + 1) if (m - root - t) % 12 == 0}); return notes[:len(tones)]

def perform(T, loop, form=None, end=True):
    U, step, up0 = T['steps'], 60 / T['bpm'] / T['beat_steps'], 0; bar = U * step; bs = T['beat_steps']; form = form or (T['loop'] if loop else T['form']); parts = {k: (parse(v[0], U), v[1]) for k, v in T['tunes'].items()}
    plan = []  # bar by bar: (part, bar in part, options)
    for sec in form:
        name, opt = (sec, {}) if isinstance(sec, str) else sec; tune, ch = parts[name]; a, b = opt.get('bars', (0, len(ch))); plan += [(name, k, opt, k == a, b - a) for k in range(a, b)]
    body = len(plan) * bar; n = int(SR * (body + 4)); dry = np.zeros((n, 2)); wet = np.zeros((n, 2)); human = np.random.default_rng(5)
    def add(y, at, vol, pan=0.0, send=0.25, loose=0.005):
        i = max(0, int(SR * (at + human.uniform(-loose, loose)))); y = y[: max(0, n - i)] * vol * human.uniform(0.9, 1.06); L, R = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
        for k, g in ((0, L), (1, R)): dry[i:i + len(y), k] += y * g; wet[i:i + len(y), k] += y * g * send
    sw = T.get('swing', 0)
    def when(B, q):
        w = q / T['swing_steps'] if sw else q; f = int(w); late = 0
        if sw and f % 2: late = sw * T['swing_steps'] * step * 0.5 * (1 - (w - f)) if w > f else sw * T['swing_steps'] * step * 0.5
        return B * bar + q * step + late
    comp = VOICES[T['comp']]; low = VOICES[T.get('low', 'upright')]; cv = T.get('comp_vol', 0.17); bv = T.get('bass_vol', 0.4)
    for B, (name, k, opt, first, size) in enumerate(plan):
        tune, chords = parts[name]; key = opt.get('key', 0); cs = chords[k].split(); quiet = opt.get('quiet', False); style = opt.get('style', T['style'])
        at = lambda q: cs[min(len(cs) - 1, int(q * len(cs) / U))]
        nxt = plan[(B + 1) % len(plan)]; after = parts[nxt[0]][1][nxt[1]].split()[0]
        def bassnote(c, deg=0, lo=33):
            r, tones = chord(c); m = r + key + (tones[min(deg, len(tones) - 1)] if deg else 0)
            while m >= lo + 12: m -= 12
            while m < lo: m += 12
            return m
        # bass: lists of (step, which note of the chord, length)
        for q, deg, ln in T['bassline'][style]:
            c = at(q)
            if deg == 'to': r = bassnote(after); m = r + (1 if (B + int(q)) % 2 else -1)
            elif isinstance(deg, str): m = bassnote(c) + int(deg)
            else: m = bassnote(c, deg)
            if not (quiet and q >= U / 2 and T['style'] != 'waltz'): add(low(m, ln * step * 0.95), when(B, q), bv * (1.05 if q == 0 else 0.92), -0.05, 0.05)
        # chords
        for q, ln in T['stabs'][style]:
            r, tones = chord(at(q))
            for i, m in enumerate(near(r + key, tones, *T.get('reach', (55, 72)))): add(comp(m, ln * step * 0.9), when(B, q) + i * T.get('strum', 0.006), cv * (0.85 if quiet else 1), -0.42 + i * 0.09, 0.22)
        if T.get('arp') and not opt.get('no_arp'):
            r, tones = chord(at(0)); notes = near(r + key, tones, 60, 84) + [x + 12 for x in near(r + key, tones, 60, 84)]
            for q in range(0, U, T['arp'][1]): r, tones = chord(at(q)); pool = near(r + key, tones, 64, 79); idx = [0, 2, 1, 2, 0, 1, 2, 1][(q // T['arp'][1]) % 8]; add(VOICES[T['arp'][0]](pool[idx % len(pool)] + T['arp'][3], step * 2), when(B, q), T['arp'][2], 0.5, 0.45)
        if T.get('pad') and not quiet:
            for i, c in enumerate(cs):
                r, tones = chord(c)
                for j, m in enumerate(near(r + key, tones, 57, 74)): add(strings(m, bar / len(cs) * 0.95), when(B, i * U // len(cs)), T['pad'] * opt.get('pad', 1), (-0.6, 0.1, 0.65, 0.3)[j % 4], 0.6)
        # drums, with a fill into each new section
        if not opt.get('no_drums'):
            last = k == plan[B][4] - 1 + (opt.get('bars', (0, 0))[0]); fill = last and T.get('fill') and not quiet and not (loop is False and B == len(plan) - 1)
            for kind, pat in T['drums'][opt.get('drums', 'main')].items():
                for q, c in enumerate(pat):
                    if c == '.' or (fill and q >= U // 2 and kind in ('snare', 'brush', 'conga', 'clap')): continue
                    if quiet and kind in ('kick', 'snare', 'boom', 'bell'): continue
                    add(hit(kind), when(B, q), DRUMS[kind] * (1.12 if c == 'X' else 0.5 if c == 'o' else 0.9), SIDE.get(kind, 0), 0.45 if kind == 'drip' else 0.16, 0.003)
            if fill:
                for i, q in enumerate(T['fill'][1]): add(hit(T['fill'][0][i % len(T['fill'][0])]), when(B, q), DRUMS[T['fill'][0][i % len(T['fill'][0])]] * (0.7 + 0.1 * i), (i % 3 - 1) * 0.4, 0.2)
            if first and B and not quiet and T.get('crash', True): add(hit('crash'), when(B, 0), 0.11, 0.3, 0.4)
        # the tune
        lead = opt.get('lead', T['lead']); shift = key + opt.get('octave', 0) * 12
        if lead:
            for b, q, m, ln in tune:
                if b != k: continue
                v = LOUD[lead] * opt.get('vol', 1) * (1.08 if q % (2 * bs) == 0 else 0.98); add(VOICES[lead](m + shift, ln * step * (0.92 if lead in HELD else 1)), when(B, q), v, 0.08, 0.32)
                if opt.get('with'):  # a second player a third or so below, on notes that belong to the chord
                    r, tones = chord(at(q)); h = m + shift - 3
                    while (h - r - key) % 12 not in [x % 12 for x in tones]: h -= 1
                    o = opt['with']; add(VOICES[o](h + opt.get('with_octave', 0) * 12, ln * step * (0.9 if o in HELD else 1)), when(B, q), LOUD[o] * 0.55, 0.45, 0.35)
            if opt.get('answer'):  # another player answers whenever the tune rests
                busy = np.zeros(U, bool)
                for b, q, m, ln in tune:
                    if b == k: busy[q:q + ln if ln * step < 0.5 else q + int(0.5 / step) + 1] = True
                free = [q for q in range(U) if not busy[q]]
                if len(free) >= U // 4:
                    r, tones = chord(at(free[0])); pool = near(r + key, tones, 72, 90); every = max(1, bs // 2)
                    for i, q in enumerate(free[::every][:4]): add(VOICES[opt['answer']](pool[[0, 1, 2, 1][i % 4] % len(pool)], step * every), when(B, q), LOUD[opt['answer']] * 0.5, -0.5, 0.45)
    if not loop and end:
        r, tones = chord(T['last']); key = form[-1][1].get('key', 0) if not isinstance(form[-1], str) else 0; add(low(near(r + key, (0,), 28, 39)[0], 1.4), body, 0.5, 0, 0.1); add(hit('crash'), body, 0.14, 0.3, 0.5); add(hit('kick' if 'boom' not in T['drums']['main'] else 'boom'), body, 0.5)
        for i, m in enumerate(near(r + key, tones, 55, 70) + near(r + key, tones, 72, 86)): add((comp if T['comp'] != 'organ' else organ)(m, 1.5), body + i * 0.012, 0.24, -0.4 + i * 0.13, 0.6)
    t = np.arange(int(SR * T.get('room', 1.3))) / SR; size = t[-1]; room = np.stack([filt(np.random.default_rng(i).normal(0, 1, len(t)), 250, 5600) * np.exp(-t * 6.4 / size) * np.minimum(1, t / 0.01) for i in (1, 2)], 1); room /= np.sqrt((room ** 2).sum(0)); mix = dry + np.stack([fftconvolve(wet[:, i], room[:, i])[:n] for i in (0, 1)], 1) * 0.8
    if loop: # what rings on past the end belongs at the start of the next time round
        L = int(SR * body); mix[: n - L] += mix[L:]; mix = mix[:L]; mix = np.concatenate([mix[-SR // 2:], mix, mix[: SR // 2]])
    else: mix = mix[: int(SR * (body + 3))]; mix[-SR:] *= np.linspace(1, 0, SR)[:, None]
    def bright(x): x = filt(x, 34); return x - 0.35 * filt(x, None, 160) + 0.9 * filt(x, 1500) + 0.8 * filt(x, 5000)
    mix = np.stack([bright(mix[:, i]) for i in (0, 1)], 1); gate = np.abs(mix) > 0.02; mix *= 0.15 / np.sqrt((mix[gate] ** 2).mean()); mix = np.tanh(mix * 1.15) / 1.15; mix *= min(1, 0.93 / np.abs(mix).max()); return mix, body
def save(path, mix, rate, tags=()):
    p = subprocess.Popen(['ffmpeg', '-loglevel', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', '2', '-i', '-', '-b:a', rate, *sum((['-metadata', x] for x in tags), []), path], stdin=subprocess.PIPE); p.stdin.write((mix * 32767).astype('<i2').tobytes()); p.stdin.close(); assert p.wait() == 0
def album():
    """Writes tracks.js, which the game and the album page read"""
    look = dict(king='roost', forest='dusk', city='brass', sky='isles', last='nest', end='meadow'); out = []
    for T in TRACKS:
        long = lambda form: sum((lambda o, ch: (o.get('bars', (0, ch))[1] - o.get('bars', (0, ch))[0]))({} if isinstance(x, str) else x[1], len(T['tunes'][x if isinstance(x, str) else x[0]][1])) for x in form) * T['steps'] * 60 / T['bpm'] / T['beat_steps']
        q = lambda x: "'" + x.replace("'", "’") + "'"; extra = f", look: '{T.get('look') or look.get(T['id'])}'" if (T.get('look') or look.get(T['id'])) and (T.get('look') or look.get(T['id'])) != T['id'] else ''
        out.append(f"  {{ id: '{T['id']}', bpm: {round(T['bpm'], 3):g}, name: {q(T['name'])}, where: {q(T['note'])}, style: {q(T['feel'])}, length: {round(long(T['form']) + 3)}, loop: {long(T['loop']):.4f}{extra}{', world: 3' if T['id'] == 'far' else ''} }},")
    open(os.path.dirname(os.path.abspath(__file__)) + '/tracks.js', 'w').write("// The album, in order. Written by make.py. Lengths are in seconds. `look` is the setting behind a track on the album page, if it isn't called the same.\nexport const TRACKS = [\n" + '\n'.join(out) + '\n];\n')
if __name__ == '__main__':
    album()
    here = os.path.dirname(os.path.abspath(__file__)); os.makedirs(here + '/loops', exist_ok=True)
    for i, T in enumerate(TRACKS):
        if len(sys.argv) > 1 and T['id'] not in sys.argv[1:]: continue
        mix, body = perform(T, False); save(f"{here}/{T['id']}.mp3", mix, '160k', (f"title={T['name']}", 'artist=Arthur Fox', 'album=Tailwind', f'track={i + 1}/{len(TRACKS)}')); lo, lb = perform(T, True); save(f"{here}/loops/{T['id']}.mp3", lo, '96k'); print(T['id'], round(len(mix) / SR, 1), 's; loop', round(lb, 4), 'peak', round(float(np.abs(mix).max()), 2), flush=True)
