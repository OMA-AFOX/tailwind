"""The Tailwind soundtrack, written out. Each track has its own style.

A tune is a list of bars split by |. A note is a letter, an octave and how many steps it lasts, so C5*3 is a C held for three steps. r is a rest.
Chords are one or two to a bar. `bassline` is (step, note of the chord, length): 0 is the root, 2 the fifth, 'to' leads into the next chord, '12' is an octave up.
`stabs` is when the chords are played. Drum patterns have one letter a step: X loud, x normal, o soft."""
def up(text, n):  # the same tune in another key
    names = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B']; base = dict(C=0, D=2, E=4, F=5, G=7, A=9, B=11); out = []
    for tok in text.split():
        if tok[0] not in base: out.append(tok); continue
        name, star, ln = tok.partition('*'); m = base[name[0]] + (1 if '#' in name else -1 if 'b' in name[1:] else 0) + 12 * int(name[-1]) + n; out.append(names[m % 12] + str(m // 12) + star + ln)
    return ' '.join(out)
O = lambda name, **k: (name, k)

TRACKS = [
 # A lazy bossa nova: gentle, a little wistful, because the wind has gone
 dict(id='map', name='The Still Island', note='World map', feel='Bossa nova', bpm=126, steps=8, beat_steps=2, lead='whistle', comp='pluck', style='bossa', last='Gmaj7', room=1.6, pad=0.05, strum=0.012, comp_vol=0.2,
  bassline=dict(bossa=[(0, 0, 3), (3, 2, 1), (4, 2, 3), (7, 'to', 1)]), stabs=dict(bossa=[(0, 1), (2, 1), (3, 1), (5, 2)]),
  drums=dict(main=dict(shaker='xoxoxoxo', kick='x..xx..x', clave='x..x..x.', low='......xx')), fill=(['low', 'conga'], [4, 5, 6, 7]), crash=False,
  tunes=dict(
   A=('r B4 D5*2 F#5*3 E5 | D5*3 B4*5 | r C5 E5*2 G5*3 F#5 | E5*3 D5*5 | r B4 D5*2 F#5*3 A5 | G5*3 F5*5 | E5*2 G5 F#5*2 E5*3 | D5*6 r*2', ['Gmaj7', 'Em7', 'Am7', 'D7', 'Gmaj7', 'G7', 'Cmaj7', 'D7']),
   B=('B5*3 A5 G5*2 E5*2 | F#5*6 r*2 | C6*3 B5 A5*2 G5*2 | B5*6 r*2 | Bb5*3 A5 G5*2 D5*2 | E5*6 r*2 | A5*3 G5 F5*2 C5*2 | D5*2 E5*2 F#5*2 A5*2', ['Em7', 'Bm7', 'Am7', 'Gmaj7', 'Gm7', 'C7', 'Fmaj7', 'D7']),
   C=('D6 B5 r G5 r B5 A5 G5 | E5 G5 r B5 r D6*3 | C6 A5 r E5 r G5 F#5 E5 | F#5 A5 r C6 r D6*3 | D6 B5 r G5 r F#5 G5 A5 | B5 r F5 r G5 B5 D6*2 | E6*2 D6 C6*2 G5*3 | F#5*2 A5*2 D6*4', ['Gmaj7', 'Em7', 'Am7', 'D7', 'Gmaj7', 'G7', 'Cmaj7', 'D7'])),
  form=[O('A', lead=None, quiet=True, bars=(0, 4)), 'A', O('A', lead='flute', answer='vibes'), O('B', lead='flute', octave=0), O('C', lead='marimba'), O('A', answer='vibes', **{'with': 'flute'})],
  loop=['A', O('A', lead='flute', answer='vibes'), O('B', lead='flute'), O('C', lead='marimba')]),

 # A calypso with a ragtime left hand
 dict(id='meadow', name='Dandelion Meadow', note='Level 1', feel='Calypso rag', bpm=100, steps=16, beat_steps=4, lead='steel', comp='piano', style='rag', last='C6', swing=0.16, swing_steps=1, comp_vol=0.15,
  bassline=dict(rag=[(0, 0, 3), (4, 2, 2), (8, 0, 3), (12, 2, 2), (15, 'to', 1)], calypso=[(0, 0, 3), (3, 2, 2), (6, '12', 2), (8, 0, 3), (11, 2, 2), (14, 'to', 2)]),
  stabs=dict(rag=[(2, 2), (6, 2), (10, 2), (14, 2)], calypso=[(2, 1), (3, 1), (6, 2), (10, 1), (11, 1), (14, 2)]),
  drums=dict(main=dict(kick='x...x...x...x...', shaker='xoxoxoxoxoxoxoxo', clap='....x.......x...', block='x..x..x...x.x...'), carnival=dict(kick='x...x...x...x...', shaker='xoxoxoxoxoxoxoxo', conga='..xx..x...xx..x.', bell='x...x.x...x.x...', snare='....x.......x..o')), fill=(['snare', 'tom'], [8, 10, 11, 12, 14, 15]),
  tunes=dict(
   A=('E5*3 G5*3 C6*2 r*2 B5*2 A5*2 G5*2 | A5*3 F5*3 D5*4 r*2 D5*2 E5*2 | F5*3 A5*3 G#5*2 A5*2 G5*2 E5*4 | D5*3 E5*3 D#5*2 D5*4 r*2 G4*2 | E5*3 G5*3 C6*2 r*2 B5*2 A5*2 G5*2 | A5*3 B5*3 C6*4 r*2 Ab5*2 G5*2 | E5*2 r C5*3 E5*2 D5*2 r G4*2 A4*2 B4 | C5*4 r*2 G5*2 C6*2 r*6', ['C Am', 'F G7', 'F C', 'D7 G7', 'C Am', 'F Fm', 'C G7', 'C']),
   B=('C6*2 C6*2 r*2 Ab5*2 C6*2 r*2 Eb6*4 | D6*2 D6*2 r*2 Bb5*2 D6*6 r*2 | E6*3 D6*3 C6*2 r*2 G5*2 A5*2 B5*2 | C6*3 B5*3 A5*2 G5*6 r*2 | C6*2 C6*2 r*2 Ab5*2 C6*2 r*2 Eb6*4 | D6*2 D6*2 r*2 Bb5*2 D6*6 r*2 | G5*2 F#5*2 G5*2 A5*2 B5*2 r*2 D6*4 | D6*2 C6*2 B5*2 A5*2 G5*2 F5*2 E5*2 D5*2', ['Ab', 'Bb', 'C', 'Am C', 'Ab', 'Bb', 'G G7', 'G7']),
   C=('r*2 C5 F5 A5*2 C6*2 r*2 A5*2 C6*4 | D6*3 C6*3 A5*2 G5*2 A5*2 G5*2 F5*2 | r*2 G5 Bb5 D6*2 F6*2 E6*2 D6*2 C6*2 Bb5*2 | A5*3 C6*3 F5*6 r*4 | r*2 C5 F5 A5*2 C6*2 r*2 A5*2 C6*4 | D6*3 F6*3 D6*2 C#6*2 D6*2 C6*2 A5*2 | G5*2 A5*2 Bb5*2 B5*2 C6*2 D6*2 E6*2 C6*2 | F6*4 r*4 G5*2 A5*2 B5*2 D6*2', ['F', 'Bb F', 'Gm7 C7', 'F', 'F', 'Bb F', 'Gm7 C7', 'F G7'])),
  form=[O('A', lead=None, quiet=True, bars=(6, 8)), 'A', O('B', lead='clarinet', style='calypso', drums='carnival', **{'with': 'marimba'}), O('A', answer='flute'), O('C', lead='piano', comp_vol=1), O('A', style='calypso', drums='carnival', **{'with': 'clarinet'})],
  loop=['A', O('B', lead='clarinet', style='calypso', drums='carnival', **{'with': 'marimba'}), O('A', answer='flute', style='calypso', drums='carnival'), O('C', lead='piano')]),

 # A little swing band
 dict(id='orchard', name='Bounce', note='Mushroom Orchard', feel='Swing', bpm=172, steps=8, beat_steps=2, lead='clarinet', comp='piano', style='walk', last='F6', swing=0.34, swing_steps=1, comp_vol=0.15, bass_vol=0.46,
  bassline=dict(walk=[(0, 0, 2), (2, 1, 2), (4, 2, 2), (6, 'to', 2)]), stabs=dict(walk=[(0, 1), (3, 1), (7, 1)]),
  drums=dict(main=dict(ride='x.xxx.xx', kick='x.......', brush='..x...x.', hat='..x...x.'), stomp=dict(kick='x.x.x.x.', clap='..x...x.', ride='x.xxx.xx')), fill=(['snare', 'snare', 'tom'], [4, 5, 6, 7]),
  tunes=dict(
   A=('C5 D5 F5 A5 r C6 r A5 | G#5 A5 C6*2 A5*2 F5*2 | G5 A5 Bb5 D6 r F6 r D6 | C6 Bb5 G5 E5*3 r*2 | A5*2 r C6 r A5 F5*2 | Eb6*2 r C6 r A5 F5*2 | D6 C6 Bb5 G5 Ab5 Bb5 B5*2 | C6*2 A5 F5*3 r*2', ['F6', 'F6', 'Gm7', 'C7', 'F6', 'F7', 'Bb6 Bdim', 'F6']),
   B=('E5 A5 C#6*2 E6 C#6 A5*2 | G5*2 E5 G5 r A5 r C#6 | D6*2 A5 F#5*3 r*2 | F#5 A5 C6 Eb6 D6*2 C6*2 | B5 D6 F6*2 D6 B5 G5*2 | F5*2 G5 B5 r D6 r F6 | E6*2 C6 Bb5*3 G5*2 | E5 F5 F#5 G5 G#5 A5 Bb5 B5', ['A7', 'A7', 'D7', 'D7', 'G7', 'G7', 'C7', 'C7']),
   C=('C6*2 r C6 r*2 A5*2 | Ab5*2 F5 r C5 r*3 | D6*2 r D6 r*2 Bb5*2 | Ab5*2 F5 r D5 r*3 | C6 r A5 C6 r F5 A5 r | D6 r Ab5 D6 r F5*3 | G5 A5 Bb5 C6 Db6 D6 E6 G6 | F6*2 r*6', ['F6', 'F6', 'Bb6', 'Bb7', 'F6', 'Bdim', 'C7', 'F6'])),
  form=[O('C', lead=None, bars=(4, 8), quiet=True), 'A', O('A', lead='trumpet', **{'with': 'clarinet'}), O('B', lead='vibes'), O('A', answer='vibes'), O('C', lead='trumpet', drums='stomp', answer='piano', **{'with': 'brass'}), O('B', lead='clarinet'), O('A', lead='trumpet', **{'with': 'clarinet'})],
  loop=['A', O('A', lead='trumpet', **{'with': 'clarinet'}), O('B', lead='vibes'), O('A', answer='vibes'), O('C', lead='trumpet', drums='stomp', answer='piano', **{'with': 'brass'})]),

 # Big open chords and a tune that keeps climbing
 dict(id='hills', name='Updraft', note='Windmill Hills', feel='Soaring pop', bpm=128, steps=8, beat_steps=2, lead='flute', comp='pluck', style='lift', last='D', pad=0.085, strum=0.01, arp=('bells', 1, 0.055, 12), low='bass', bass_vol=0.34, comp_vol=0.2,
  bassline=dict(lift=[(0, 0, 3), (3, 0, 3), (6, 2, 2)], drive=[(q, 0 if q % 4 < 3 else '12', 1) for q in range(8)]), stabs=dict(lift=[(0, 2), (3, 2), (6, 1), (7, 1)], drive=[(0, 1), (2, 1), (3, 1), (5, 1), (6, 1)]),
  drums=dict(main=dict(kick='x..x..x.', snare='..x...x.', shaker='xoxoxoxo', tamb='..x...x.'), big=dict(kick='x.x.x.x.', snare='..x...x.', hat='xoxoxoxo', tamb='.x.x.x.x')), fill=(['tom', 'snare'], [4, 5, 6, 7]),
  tunes=dict(
   A=('A5*3 F#5*3 D5*2 | E5 F#5 G#5 B5*3 A5*2 | B5*3 G5*3 D5*2 | F#5 E5 D5 E5*3 r*2 | A5*3 F#5*3 D6*2 | C#6 B5 G#5 B5*3 E6*2 | D6*3 B5*3 G5*2 | A5*2 B5 C#6 D6*2 r*2', ['D', 'E', 'G', 'A', 'D', 'E', 'G', 'A D']),
   B=('F6*3 E6 D6*2 C6*2 | D6*3 Bb5*3 r*2 | E6*3 D6 C6*2 G5*2 | D6*6 r*2 | F6*3 E6 D6*2 A5*2 | Bb5*2 D6*2 F6*4 | E6*2 C6*2 G5*2 C6*2 | C#6*2 B5*2 A5*4', ['F', 'Bb', 'C', 'D', 'F', 'Bb', 'C', 'A']),
   C=('D5 F#5 A5 D6 A5 F#5 A5 D6 | E6*2 D6 B5*3 G#5*2 | B4 D5 G5 B5 G5 D5 G5 B5 | D6*2 B5 G5*3 r*2 | C#5 E5 A5 C#6 A5 E5 A5 C#6 | F#6*2 E6 C#6*3 A5*2 | G6*3 F#6*3 E6*2 | C#6 D6 E6 F#6 E6*4', ['D', 'E', 'G', 'G', 'A', 'F#m', 'G', 'A'])),
  form=[O('A', lead=None, quiet=True, bars=(0, 4)), 'A', O('A', answer='marimba', **{'with': 'clarinet'}), O('B', lead='trumpet', style='drive', drums='big', **{'with': 'brass'}), O('C', lead='marimba'), O('A', style='drive', drums='big', **{'with': 'trumpet'})],
  loop=['A', O('A', answer='marimba', **{'with': 'clarinet'}), O('B', lead='trumpet', style='drive', drums='big', **{'with': 'brass'}), O('C', lead='marimba')]),

 # Sneaking about: a bass riff with holes in it, and finger clicks
 dict(id='cave', name='Lanterns', note='Lantern Caves', feel='Sneaky funk', bpm=106, steps=16, beat_steps=4, lead='vibes', comp='pizz', style='sneak', last='Cm6', swing=0.2, swing_steps=1, room=2.4, bass_vol=0.5, comp_vol=0.2, crash=False,
  bassline=dict(sneak=[(0, 0, 2), (3, '12', 1), (6, 0, 1), (7, 1, 1), (10, 2, 2), (13, '12', 1), (14, 'to', 2)], creep=[(0, 0, 3), (4, 2, 1), (8, 0, 3), (12, 2, 1), (14, 'to', 1)]), stabs=dict(sneak=[(4, 1), (11, 1)], creep=[(2, 1), (6, 1), (10, 1), (14, 1)]),
  drums=dict(main=dict(kick='x.....x...x.....', snap='....x.......x...', shaker='o.xoo.xoo.xoo.xo', drip='...............x'), deep=dict(kick='x.....x...x.....', snap='....x.......x...', block='..x..x....x..x..', hat='xoxoxoxoxoxoxoxo')), fill=(['block', 'conga', 'low'], [10, 12, 13, 14]),
  tunes=dict(
   A=('r*2 C5 Eb5 r G5 r F#5 G5*2 r*6 | r*2 C5 Eb5 r G5 r Bb5 A5*2 r*6 | r*2 F5 Ab5 r C6 r B5 C6*2 r*2 Ab5*4 | G5*2 F#5*2 G5*2 r*2 D5*2 r*6 | r*2 C5 Eb5 r G5 r F#5 G5*2 r*6 | r*2 C6 r B5 r Bb5 r A5*2 Ab5*2 G5*4 | Ab5*3 F5*3 D5*2 r*2 F5*2 Ab5*4 | G5*4 r*4 C5*2 r*6', ['Cm', 'Cm6', 'Fm', 'G7', 'Cm', 'Cm', 'Fm Ddim', 'G7 Cm']),
   B=('Eb5*4 G5*4 Bb5*6 r*2 | Ab5*4 G5*4 F5*6 r*2 | G5*4 C6*4 Eb6*6 r*2 | D6*4 B5*4 G5*6 r*2 | Eb6*2 D6*2 C6*2 Bb5*2 Ab5*4 r*4 | C6*2 B5*2 A5*2 Ab5*2 F5*4 r*4 | G5*2 r*2 G5 G5 r*2 Ab5*2 r*2 B5*2 r*2 | C6*2 r*2 C5*2 r*10', ['Eb', 'Bb7', 'Ab', 'G7', 'Ab', 'Fm', 'G7', 'Cm'])),
  form=[O('A', lead=None, bars=(0, 4)), 'A', O('A', lead='clarinet', octave=-1, answer='vibes'), O('B', lead='flute', style='creep', drums='deep', pad=1), O('A', answer='marimba', **{'with': 'clarinet'})],
  loop=['A', O('A', lead='clarinet', octave=-1, answer='vibes'), O('B', lead='flute', style='creep', drums='deep')]),

 # A sea waltz that changes key halfway, like coming round a headland
 dict(id='harbour', name='High Tide', note='Driftwood Harbour', feel='Sea waltz', bpm=176, steps=6, beat_steps=2, lead='reed', comp='pluck', style='waltz', last='Bb', strum=0.014, comp_vol=0.2, bass_vol=0.44, pad=0.045,
  bassline=dict(waltz=[(0, 0, 3)], roll=[(0, 0, 2), (4, 2, 2)]), stabs=dict(waltz=[(2, 1), (4, 1)], roll=[(2, 1), (3, 1), (4, 1)]),
  drums=dict(main=dict(kick='x.....', tamb='..x.x.', brush='..o.o.'), sway=dict(kick='x.....', tamb='..x.x.', snare='..o.x.', block='x..x..')), fill=(['snare'], [2, 3, 4, 5]),
  tunes=dict(
   A=('F5*4 D5*2 | Bb4*4 D5*2 | C5*2 D5*2 Eb5*2 | C5*6 | Eb5*4 C5*2 | A4*4 C5*2 | D5*2 Eb5*2 E5*2 | F5*6 | F5*4 D5*2 | Bb5*4 F5*2 | G5*2 Ab5*2 G5*2 | Eb5*6 | E5*3 G5*3 | F5*2 D5*2 Bb4*2 | C5*2 Eb5*2 A4*2 | Bb4*4 r*2', ['Bb', 'Bb', 'F7', 'F7', 'Cm', 'F7', 'Bb', 'Bb', 'Bb', 'Bb7', 'Eb', 'Eb', 'Edim', 'Bb', 'F7', 'Bb']),
   B=('D6*3 C6 Bb5*2 | A5*2 Bb5*4 | C6*3 Bb5 A5*2 | F#5*2 A5*4 | Bb5*3 A5 G5*2 | F5*2 G5*4 | A5*2 G5*2 E5*2 | F5*6 | D6*3 C6 Bb5*2 | A5*2 Bb5*4 | C6*3 D6 Eb6*2 | D6*2 C6*4 | Bb5*2 D6*2 F6*2 | E6*2 C6*2 G5*2 | Eb6*2 C6*2 A5*2 | F5*2 G5*2 A5*2', ['Gm', 'Gm', 'D7', 'D7', 'Gm', 'Eb', 'C7', 'F7', 'Gm', 'Gm', 'Cm', 'Ab', 'Bb', 'C7', 'F7', 'F7']),
   C=(up('F5*4 D5*2 | Bb4*4 D5*2 | C5*2 D5*2 Eb5*2 | C5*6 | Eb5*4 C5*2 | A4*4 C5*2 | D5*2 Eb5*2 E5*2 | F5*6 | F5*4 D5*2 | Bb5*4 F5*2 | G5*2 Ab5*2 G5*2 | Eb5*6 | E5*3 G5*3 | F5*2 D5*2 Bb4*2', 3) + ' | C6*2 A5*2 F5*2 | F5*2 G5*2 A5*2', ['Db', 'Db', 'Ab7', 'Ab7', 'Ebm', 'Ab7', 'Db', 'Db', 'Db', 'Db7', 'Gb', 'Gb', 'Gdim', 'Db', 'F7', 'F7'])),
  form=[O('A', lead=None, quiet=True, bars=(0, 4)), 'A', O('B', lead='flute', style='roll', drums='sway', answer='pluck'), O('C', lead='clarinet', **{'with': 'reed'}), O('A', drums='sway', style='roll', **{'with': 'flute'})],
  loop=['A', O('B', lead='flute', style='roll', drums='sway', answer='pluck'), O('C', lead='clarinet', **{'with': 'reed'})]),

 # A music box with a jazz pianist's idea of chords
 dict(id='snow', name='Slow Down Early', note='Frostpine Pass', feel='Music box', bpm=118, steps=8, beat_steps=2, lead='box', comp='pizz', style='skate', last='Gmaj7', swing=0.22, swing_steps=1, room=2.2, pad=0.055, comp_vol=0.2, crash=False,
  bassline=dict(skate=[(0, 0, 2), (4, 2, 2), (7, 'to', 1)]), stabs=dict(skate=[(2, 1), (6, 1)]),
  drums=dict(main=dict(jingle='x.x.x.x.', kick='x...x...', brush='..x...x.'), sleigh=dict(jingle='xoxoxoxo', kick='x...x..x', brush='..x...x.', block='x..x..x.')), fill=(['jingle', 'block'], [4, 5, 6, 7]),
  tunes=dict(
   A=('D6*2 B5 G5*2 B5 D6*2 | C#6*2 A5 E5*2 A5 C#6*2 | C6*2 A5 F#5*2 A5 C6*2 | B5*3 G5*3 r*2 | D6*2 B5 G5*2 B5 F6*2 | E6*2 C6 G5*2 C6 Eb6*2 | D6*2 B5 E5 A5*2 F#5*2 | G5*6 r*2', ['Gmaj7', 'A7', 'D7', 'Gmaj7', 'G7', 'Cmaj7 Cm6', 'G D7', 'G6']),
   B=('r E5 G5 B5 D6*4 | C#6 D6 C#6 B5 A5*4 | r F#5 A5 C6 E6*4 | D6 E6 D6 C6 B5*4 | r G5 Bb5 D6 F6*4 | E6 F6 E6 D6 C6*4 | Eb6*2 C6*2 Ab5*2 C6*2 | D6*4 A5*2 C6*2', ['Em7', 'A7', 'D7', 'Gmaj7', 'Gm7', 'C7', 'Ab', 'D7']),
   C=('B5*6 A5*2 | G5*4 E5*4 | A5*6 G5*2 | F#5*4 D5*4 | D6*6 C6*2 | B5*4 G5*4 | C6*3 B5 A5*2 E5*2 | F#5*2 A5*2 D6*4', ['Gmaj7', 'Em7', 'Am7', 'D7', 'Gmaj7', 'Em7', 'Am7', 'D7'])),
  form=[O('A', bars=(0, 4), no_drums=True, quiet=True), O('A', answer='pizz'), O('B', lead='vibes', drums='sleigh'), O('A', drums='sleigh', **{'with': 'clarinet', 'with_octave': -1}), O('C', lead='flute', answer='box'), O('A', drums='sleigh', answer='flute')],
  loop=[O('A', answer='pizz'), O('B', lead='vibes', drums='sleigh'), O('A', drums='sleigh', **{'with': 'clarinet', 'with_octave': -1}), O('C', lead='flute', answer='box')]),

 # Surf guitar meets a western chase
 dict(id='storm', name='Stormcloud Stair', note='Level 7', feel='Surf western', bpm=156, steps=8, beat_steps=2, lead='trumpet', comp='surf', style='gallop', last='Em', low='bass', bass_vol=0.36, comp_vol=0.13, pad=0.05,
  bassline=dict(gallop=[(0, 0, 2), (2, 0, 1), (3, 0, 1), (4, 2, 2), (6, 2, 1), (7, 'to', 1)], surf=[(0, 0, 2), (3, 0, 1), (4, 2, 2), (7, 'to', 1)]), stabs=dict(gallop=[(0, 1), (2, 1), (3, 1), (4, 1), (6, 1), (7, 1)], surf=[(2, 1), (3, 1), (6, 1)]),
  drums=dict(main=dict(kick='x...x...', snare='..xo..xo', hat='xoxxxoxx'), surf=dict(kick='x..xx...', snare='..x..xx.', tamb='xoxoxoxo', tom='.......x')), fill=(['tom', 'tom', 'snare'], [3, 4, 5, 6, 7]),
  tunes=dict(
   A=('E5*3 G5 B5*4 | A5*2 G5 F#5 G5*4 | D5*3 F#5 A5*4 | G5*2 F#5 E5 F#5*4 | E5*3 G5 B5*2 E6*2 | D6*2 B5 G5 D6*4 | C6*2 B5 A5 G5 A5 F#5*2 | E5*6 r*2', ['Em', 'C', 'D', 'B7', 'Em', 'G', 'Am B7', 'Em']),
   B=('G5*2 B5*2 D6*3 B5 | A5*2 F#5*2 D5*4 | E5*2 G5*2 C6*3 G5 | B5*8 | C6*2 E6*2 D6*2 C6*2 | B5*3 G5*5 | A5*2 C6*2 B5*2 A5*2 | F#5*2 B5*2 D#6*4', ['G', 'D', 'C', 'G', 'Am', 'Em', 'F', 'B7']),
   C=('E6 D6 B5 D6 E6 D6 B5 G5 | A5 B5 A5 G5 E5*4 | C6 B5 G5 B5 C6 B5 G5 E5 | F#5 G5 A5 F#5 D5*4 | E6 F#6 G6 F#6 E6 D6 B5 D6 | E6*2 G6*2 B6*4 | A6 G6 F#6 E6 D#6 E6 F#6 D#6 | E6*2 r E6 r E6 r*2', ['Em', 'Em', 'C', 'D', 'Em', 'G', 'B7', 'Em'])),
  form=[O('C', lead='surf', bars=(4, 8), octave=-1), 'A', O('A', lead='whistle', octave=0, answer='surf'), O('B', lead='trumpet', **{'with': 'brass'}), O('C', lead='surf', octave=-1, style='surf', drums='surf'), O('B', lead='whistle', answer='trumpet'), O('A', **{'with': 'brass'})],
  loop=['A', O('A', lead='whistle', answer='surf'), O('B', lead='trumpet', **{'with': 'brass'}), O('C', lead='surf', octave=-1, style='surf', drums='surf')]),

 # A crooked tango for a crooked king
 dict(id='roost', name='Crow Country', note='The Crow King’s Roost', feel='Spooky tango', bpm=118, steps=8, beat_steps=2, lead='organ', comp='pizz', style='tango', last='Dm', room=2.2, bass_vol=0.46, comp_vol=0.22, pad=0.05,
  bassline=dict(tango=[(0, 0, 2), (3, 0, 1), (4, 2, 2), (6, 0, 2)], tip=[(0, 0, 1), (4, 2, 1)]), stabs=dict(tango=[(2, 1), (3, 1), (6, 1)], tip=[(2, 1), (6, 1)]),
  drums=dict(main=dict(boom='x...x...', snare='...o..x.', clave='x..xx.x.', tamb='....x...'), tiptoe=dict(block='x...x.x.', snap='..x...x.', drip='.......x')), fill=(['snare', 'tom'], [4, 5, 6, 7]),
  tunes=dict(
   A=('A5*3 Bb5 A5 G#5 A5*2 | F5*3 E5 D5*4 | G5*3 A5 G5 F#5 G5*2 | E5*3 D5 C#5*4 | D5 F5 A5 D6*3 C6*2 | Bb5*2 G5 D5*3 r*2 | C#6*2 E6*2 D6 C#6 Bb5 G5 | A5*2 F5 D5*3 r*2', ['Dm', 'Dm', 'Gm', 'A7', 'Dm', 'Gm', 'A7', 'Dm']),
   B=('F5*2 A5 C6*3 A5*2 | Bb5 A5 G5 C6*3 r*2 | E5*2 G5 Bb5*3 G5*2 | A5 G5 F5 A5*3 r*2 | D6*2 Bb5 G5*3 Bb5*2 | C6*2 A5 F5*3 A5*2 | G#5*2 B5*2 D6*2 F6*2 | E6*4 C#6*2 A5*2', ['F', 'C7', 'C7', 'F', 'Gm', 'F', 'G#dim', 'A7']),
   C=('D5 r F5 r A5 r F5 r | G#5*2 A5 r*5 | Bb4 r D5 r G5 r D5 r | F#5*2 G5 r*5 | C#5 r E5 r Bb5 r G5 r | A5*2 G5 E5 C#5*4 | D5 E5 F5 G5 A5 B5 C#6 D6 | r*2 A5*2 D5*2 r*2', ['Dm', 'Dm', 'Gm', 'Gm', 'A7', 'A7', 'Dm', 'Dm'])),
  form=[O('C', lead='pizz', bars=(0, 4), octave=-1, style='tip', drums='tiptoe'), 'A', O('A', lead='reed', answer='pizz'), O('B', lead='clarinet', **{'with': 'reed'}), O('C', lead='clarinet', octave=-1, style='tip', drums='tiptoe', answer='box'), O('A', **{'with': 'brass'})],
  loop=['A', O('A', lead='reed', answer='pizz'), O('B', lead='clarinet', **{'with': 'reed'}), O('C', lead='clarinet', octave=-1, style='tip', drums='tiptoe', answer='box')]),

 # Fast, chromatic and cross
 dict(id='king', name='The Crow King', note='Boss fight', feel='Breakneck chase', bpm=170, steps=8, beat_steps=2, lead='brass', comp='organ', style='chase', last='Cm', low='bass', bass_vol=0.36, comp_vol=0.075, pad=0.06,
  bassline=dict(chase=[(q, 0 if q % 4 != 3 else '12', 1) for q in range(7)] + [(7, 'to', 1)], stomp=[(0, 0, 3), (4, 0, 3)]), stabs=dict(chase=[(2, 1), (6, 1)], stomp=[(0, 4), (4, 4)]),
  drums=dict(main=dict(kick='x.x.x.x.', snare='..x...x.', hat='xxxxxxxx', bell='x..x..x.'), half=dict(boom='x.......', snare='....X...', tamb='x.x.x.x.', tom='......xx')), fill=(['tom', 'snare'], [2, 3, 4, 5, 6, 7]),
  tunes=dict(
   A=('C5 C5 r C5 Eb5*2 D5 C5 | F#5*2 F5*2 Eb5*2 D5*2 | C5 C5 r C5 G5*2 F#5 F5 | Ab5*3 G5*3 r*2 | C6 C6 r C6 B5*2 Bb5 A5 | Ab5*2 G5*2 F#5*2 F5*2 | Db6*3 C6 Ab5*2 F5*2 | G5 Ab5 G5 F5 D5 B4 G4*2', ['Cm', 'Cm', 'Cm', 'Ab G7', 'Cm', 'Ab', 'Db', 'G7']),
   B=('Eb5*6 F5*2 | G5*8 | Ab5*6 Bb5*2 | C6*8 | D6*6 C6*2 | Bb5*4 F5*4 | G5*4 Ab5*4 | B5*4 D6*4', ['Cm', 'Cm', 'Ab', 'Ab', 'Bb', 'Bb', 'G7', 'G7']),
   C=('C6 G5 Eb5 G5 C6 G5 Eb5 G5 | B5 G5 D5 G5 B5 G5 D5 G5 | Bb5 F5 Db5 F5 Bb5 F5 Db5 F5 | A5 F5 C5 F5 A5 F5 C5 F5 | Ab5 Eb5 C5 Eb5 Ab5 Eb5 C5 Eb5 | G5 Eb5 Bb4 Eb5 G5 Eb5 Bb4 Eb5 | F#5 C5 A4 C5 F#5 A5 C6 Eb6 | D6*2 B5*2 G5*4', ['Cm', 'G', 'Bbm', 'F', 'Ab', 'Eb', 'F#dim', 'G7'])),
  form=[O('A', bars=(0, 4), lead='bass', octave=-3), 'A', O('A', lead='trumpet', **{'with': 'brass'}), O('B', lead='strings', style='stomp', drums='half', answer='trumpet', vol=2.2), O('C', lead='piano', **{'with': 'clarinet'}), O('A', lead='trumpet', **{'with': 'brass'})],
  loop=['A', O('A', lead='trumpet', **{'with': 'brass'}), O('B', lead='strings', style='stomp', drums='half', answer='trumpet', vol=2.2), O('C', lead='piano', **{'with': 'clarinet'})]),
]
