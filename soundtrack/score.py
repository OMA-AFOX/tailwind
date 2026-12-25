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

 # ---- Worlds 2 to 7 ----
 # A hornpipe for low tide
 dict(id='shore', name='Low Water', note='Level 2-1', feel='Hornpipe', bpm=132, steps=8, beat_steps=2, lead='whistle', comp='pluck', style='jig', last='D', swing=0.2, swing_steps=1, room=1.5, strum=0.012, comp_vol=0.2, pad=0.04,
  bassline=dict(jig=[(0, 0, 2), (4, 2, 2), (7, 'to', 1)], row=[(0, 0, 2), (2, 2, 1), (4, 0, 2), (6, 2, 1)]), stabs=dict(jig=[(2, 1), (6, 1)], row=[(2, 1), (3, 1), (6, 1), (7, 1)]),
  drums=dict(main=dict(kick='x...x...', tamb='..x...x.', shaker='xoxoxoxo'), deck=dict(kick='x...x.x.', clap='..x...x.', tamb='xoxxxoxx', block='x..x..x.')), fill=(['snare', 'tom'], [4, 5, 6, 7]),
  tunes=dict(
   A=('D5 F#5 A5 F#5 D6*2 A5*2 | B5 A5 G5 F#5 E5*4 | C#5 E5 A5 E5 C#6*2 A5*2 | B5 A5 F#5 E5 D5*4 | D5 F#5 A5 F#5 D6*2 E6*2 | F#6 E6 D6 B5 G5*4 | A5 B5 C#6 D6 E6 C#6 A5 G5 | F#5*2 D5*2 D5*2 r*2', ['D', 'G', 'A7', 'D', 'D', 'G', 'A7', 'D']),
   B=('F#6*2 D6 B5 F#5*2 B5*2 | A5*2 B5 A5 F#5*4 | E6*2 C#6 A5 E5*2 A5*2 | G5*2 A5 G5 E5*4 | D6*2 B5 G5 D5*2 G5*2 | F#5 G5 A5 B5 C#6*2 D6*2 | E6 D6 C#6 B5 A5 G5 F#5 E5 | D5*2 A5*2 D6*2 r*2', ['Bm', 'D', 'A', 'Em', 'G', 'D', 'A7', 'D']),
   C=('A5*6 F#5*2 | G5*4 B5*4 | A5*6 D5*2 | E5*8 | F#5*6 A5*2 | D6*4 B5*4 | A5*2 G5*2 E5*2 C#5*2 | D5*8', ['D', 'G', 'D', 'A7', 'Bm', 'G', 'A7', 'D'])),
  form=[O('A', lead=None, quiet=True, bars=(0, 4)), 'A', O('A', lead='reed', **{'with': 'whistle'}), O('B', lead='flute', style='row', drums='deck'), O('C', lead='strings', answer='marimba', vol=1.8), O('A', style='row', drums='deck', **{'with': 'reed'})],
  loop=['A', O('A', lead='reed', **{'with': 'whistle'}), O('B', lead='flute', style='row', drums='deck'), O('C', lead='strings', answer='marimba', vol=1.8)]),
 # Bells under the sea
 dict(id='keep', name='Sunken Halls', note='The Bell Tower', feel='Underwater waltz', bpm=138, steps=6, beat_steps=2, lead='vibes', comp='pluck', style='drift', last='Dm', room=2.6, pad=0.09, arp=('bells', 1, 0.05, 12), comp_vol=0.17, crash=False,
  bassline=dict(drift=[(0, 0, 4)], swell=[(0, 0, 2), (4, 2, 2)]), stabs=dict(drift=[(2, 1), (4, 1)], swell=[(2, 1), (3, 1), (4, 1)]),
  drums=dict(main=dict(boom='x.....', brush='..o.o.', drip='.....x'), swell=dict(boom='x..o..', tamb='..x.x.', shaker='xoxoxo', drip='...x..')), fill=(['drip', 'block'], [3, 4, 5]),
  tunes=dict(
   A=('D5*2 A5*4 | G5*2 F5 G5 A5*2 | C5*2 G5*4 | E5*6 | D5*2 A5*2 C6*2 | B5*3 A5 G5*2 | F5*2 E5*2 C5*2 | D5*6', ['Dm', 'Dm', 'C', 'C', 'Dm', 'G', 'C', 'Dm']),
   B=('F5*2 A5*2 D6*2 | C6*3 Bb5 A5*2 | G5*2 Bb5*2 D6*2 | C6*6 | A5*2 C6*2 F6*2 | E6*3 D6 C6*2 | Bb5*2 A5*2 G5*2 | A5*6', ['Bb', 'F', 'Gm', 'C', 'F', 'C', 'Gm', 'A7'])),
  form=[O('A', lead=None, no_drums=True), 'A', O('B', lead='flute', style='swell', drums='swell'), O('A', lead='clarinet', answer='box'), O('B', lead='strings', style='swell', drums='swell', vol=1.7, answer='vibes'), 'A'],
  loop=['A', O('B', lead='flute', style='swell', drums='swell'), O('A', lead='clarinet', answer='box'), O('B', lead='strings', style='swell', drums='swell', vol=1.7, answer='vibes')]),
 # A slinky scale and a hand drum
 dict(id='dunes', name='Hot Air', note='Sunrise Dunes', feel='Desert groove', bpm=112, steps=16, beat_steps=4, lead='clarinet', comp='pizz', style='sway', last='E', low='bass', bass_vol=0.4, comp_vol=0.18, room=1.7, pad=0.05,
  bassline=dict(sway=[(0, 0, 3), (3, 0, 2), (6, 2, 2), (8, 0, 3), (11, '12', 1), (14, 'to', 2)]), stabs=dict(sway=[(4, 1), (7, 1), (12, 1)]),
  drums=dict(main=dict(low='x.....x.x.......', conga='...xx..x..x.xx.x', shaker='xoxoxoxoxoxoxoxo'), dance=dict(kick='x.....x.x.......', conga='...xx..x..x.xx.x', tamb='....x.......x.x.', clap='....x.......x...', hat='x.xxx.xxx.xxx.xx')), fill=(['conga', 'low'], [8, 10, 11, 12, 13, 14, 15]),
  tunes=dict(
   A=('E5*3 F5 G#5*2 A5*2 G#5*2 F5*2 E5*4 | r*2 B4*2 E5*2 F5*2 G#5*3 F5 E5*4 | A5*3 B5 C6*2 B5*2 A5*2 G#5*2 F5*2 G#5*2 | E5*8 r*8 | E5*3 F5 G#5*2 A5*2 B5*2 C6*2 B5*4 | D6*3 C6 B5*2 A5*2 G#5*3 A5 B5*4 | C6 B5 A5*2 B5 A5 G#5*2 A5 G#5 F5*2 G#5 F5 E5*2 | E5*6 r*10', ['E', 'E', 'F', 'E', 'E', 'Dm', 'F', 'E']),
   B=('A5*4 C6*4 E6*6 D6*2 | C6*2 B5*2 A5*4 r*8 | G5*4 B5*4 D6*6 C6*2 | B5*2 A5*2 G5*4 r*8 | F5*4 A5*4 C6*6 B5*2 | A5*2 G#5*2 F5*4 r*8 | E5*2 F5*2 G#5*2 A5*2 B5*2 C6*2 D6*2 F6*2 | E6*8 r*8', ['Am', 'Am', 'G', 'G', 'F', 'F', 'E', 'E'])),
  form=[O('A', lead=None, bars=(0, 2)), 'A', O('A', lead='pluck', answer='flute', drums='dance'), O('B', lead='trumpet', drums='dance', **{'with': 'clarinet'}), O('A', lead='reed', drums='dance', **{'with': 'clarinet'})],
  loop=['A', O('A', lead='pluck', answer='flute', drums='dance'), O('B', lead='trumpet', drums='dance', **{'with': 'clarinet'})]),
 # Everything here is made of glass
 dict(id='glass', name='Mirage', note='The Glass Dunes', feel='Shimmer', bpm=120, steps=8, beat_steps=2, lead='box', comp='bells', style='still', last='Amaj7', low='bass', bass_vol=0.3, comp_vol=0.09, room=2.8, pad=0.1, arp=('marimba', 1, 0.11, 0), crash=False,
  bassline=dict(still=[(0, 0, 6)], walk=[(0, 0, 3), (3, 2, 1), (4, 0, 3), (7, 'to', 1)]), stabs=dict(still=[(0, 4)], walk=[(0, 2), (4, 2)]),
  drums=dict(main=dict(shaker='x.o.x.o.', block='...x..x.'), pulse=dict(kick='x..x..x.', shaker='xoxoxoxo', snap='..x...x.', jingle='x...x...')), fill=(['block', 'jingle'], [4, 6, 7]),
  tunes=dict(
   A=('E6*3 C#6*3 B5*2 | G#5*8 | F#6*3 E6*3 C#6*2 | A5*8 | D6*3 C#6*3 A5*2 | F#5*4 A5*4 | B5*3 C#6*3 E6*2 | G#5*8', ['Amaj7', 'C#m7', 'F#m7', 'Dmaj7', 'Dmaj7', 'Bm7', 'E7', 'E7']),
   B=('C6*4 G5*4 | A5*3 B5*3 C6*2 | E6*4 D6*2 C6*2 | B5*8 | C6*4 E6*4 | F6*3 E6*3 C6*2 | B5*2 D6*2 G#5*2 B5*2 | E6*8', ['Fmaj7', 'Fmaj7', 'Am7', 'G', 'Cmaj7', 'Dm7', 'E7', 'E7'])),
  form=[O('A', no_drums=True), O('A', lead='flute', answer='box'), O('B', lead='vibes', style='walk', drums='pulse'), O('A', style='walk', drums='pulse', **{'with': 'vibes'})],
  loop=[O('A', answer='flute'), O('B', lead='vibes', style='walk', drums='pulse'), O('A', lead='flute', style='walk', drums='pulse', answer='box')]),
 # A night waltz, a little lopsided
 dict(id='forest', name='Firefly Waltz', note='The First Lantern', feel='Night waltz', bpm=152, steps=6, beat_steps=2, lead='flute', comp='pizz', style='waltz', last='Em', room=2.3, pad=0.06, comp_vol=0.21, bass_vol=0.46, crash=False,
  bassline=dict(waltz=[(0, 0, 3)], stroll=[(0, 0, 2), (4, 2, 1), (5, 'to', 1)]), stabs=dict(waltz=[(2, 1), (4, 1)], stroll=[(2, 1), (3, 1), (4, 1)]),
  drums=dict(main=dict(brush='..o.o.', block='x.....', jingle='....x.'), lit=dict(kick='x.....', brush='..x.x.', jingle='x.xxx.', snap='....x.')), fill=(['block', 'snap'], [2, 3, 4, 5]),
  tunes=dict(
   A=('B4 E5 G5*2 F#5*2 | E5*4 B4*2 | C5 E5 A5*2 G5*2 | F#5*6 | B4 E5 G5*2 B5*2 | D6*2 C6*2 A5*2 | G5*2 F#5*2 D#5*2 | E5*6', ['Em', 'Em', 'Am', 'B7', 'Em', 'Am', 'B7', 'Em']),
   B=('G5*2 B5*2 D6*2 | E6*3 D6 B5*2 | C6*2 A5*2 F#5*2 | G5*6 | A5*2 C6*2 E6*2 | D6*3 C6 A5*2 | B5*2 A5*2 F#5*2 | D#5*3 F#5*3', ['G', 'Em', 'D7', 'G', 'Am', 'D7', 'B7', 'B7']),
   C=('E6 r B5 r G5 r | F#5 r G5 r A5 r | B5*4 E5*2 | r*2 E5*2 G5*2 | C6 r A5 r F#5 r | E5 r F#5 r G5 r | A5*2 G5*2 F#5*2 | E5*6', ['Em', 'B7', 'Em', 'Em', 'Am', 'Am', 'B7', 'Em'])),
  form=[O('C', lead='pizz', no_drums=True), 'A', O('A', lead='clarinet', octave=-1, answer='box'), O('B', lead='flute', style='stroll', drums='lit', **{'with': 'clarinet'}), O('C', lead='box', answer='pizz'), O('A', style='stroll', drums='lit', **{'with': 'vibes'})],
  loop=['A', O('A', lead='clarinet', octave=-1, answer='box'), O('B', lead='flute', style='stroll', drums='lit', **{'with': 'clarinet'}), O('C', lead='box', answer='pizz')]),
 # The machinery in the levels swaps every four beats of this, so its tempo matters: 120 beats a minute is 30 steps of the game to a beat
 dict(id='city', name='Clockwork', note='Tick Tock', feel='Mechanical swing', bpm=120, steps=16, beat_steps=4, lead='trumpet', comp='piano', style='tick', last='Cm', swing=0.24, swing_steps=1, bass_vol=0.46, comp_vol=0.16, room=1.2,
  bassline=dict(tick=[(0, 0, 2), (4, 2, 2), (8, 0, 2), (12, 2, 2), (14, 'to', 2)], tock=[(0, 0, 2), (3, '12', 1), (4, 1, 2), (8, 2, 2), (11, '12', 1), (12, 1, 2), (14, 'to', 2)]), stabs=dict(tick=[(2, 1), (6, 1), (10, 1), (14, 1)], tock=[(3, 1), (6, 1), (11, 1), (14, 1)]),
  drums=dict(main=dict(kick='x...x...x...x...', clave='x.......x.......', block='..o...o...o...o.', snare='....x.......x...', hat='x.x.x.x.x.x.x.x.'), full=dict(kick='x...x...x...x...', clap='....x.......x...', block='x..x..x.x..x..x.', hat='x.xxx.xxx.xxx.xx', bell='x.......x...x...', snare='...o......o....o')), fill=(['block', 'snare'], [8, 10, 12, 13, 14, 15]),
  tunes=dict(
   A=('C5 r Eb5 r G5 r C6 r B5*2 G5*2 r*4 | C5 r Eb5 r Ab5 r C6 r Bb5*2 Ab5*2 r*4 | D5 r F5 r Ab5 r B5 r D6*2 C6 B5 Ab5*2 F5*2 | G5*3 F#5 G5*4 r*8 | C5 r Eb5 r G5 r C6 r Eb6*2 D6*2 C6*4 | Ab5*2 C6*2 F6*3 Eb6 D6*2 C6*2 Ab5*4 | G5 Ab5 B5 D6 F6 D6 B5 Ab5 G5 F5 D5 B4 G4*4 | C5*2 r*2 G5*2 r*2 C6*2 r*6', ['Cm', 'Ab', 'Ddim', 'G7', 'Cm', 'Fm', 'G7', 'Cm']),
   B=('Eb6*4 Bb5*4 G5*4 Bb5*4 | C6*2 D6*2 Eb6*2 F6*2 D6*4 r*4 | C6*4 Ab5*4 Eb5*4 Ab5*4 | Bb5*2 C6*2 D6*2 Eb6*2 Bb5*4 r*4 | Ab5*4 C6*4 F6*4 Eb6*4 | D6*3 C6 B5*4 G5*4 r*4 | C6 r C6 r B5 r B5 r Bb5 r Bb5 r A5 r A5 r | Ab5*4 G5*4 r*8', ['Eb', 'Bb', 'Ab', 'Eb', 'Fm', 'G7', 'Cm', 'G7'])),
  form=[O('A', lead=None, bars=(0, 2)), 'A', O('A', lead='clarinet', style='tock', drums='full', answer='vibes'), O('B', lead='trumpet', style='tock', drums='full', **{'with': 'brass'}), O('A', lead='trumpet', style='tock', drums='full', **{'with': 'clarinet'})],
  loop=['A', O('A', lead='clarinet', style='tock', drums='full', answer='vibes'), O('B', lead='trumpet', style='tock', drums='full', **{'with': 'brass'}), O('A', lead='marimba', style='tock', drums='full', **{'with': 'clarinet'})]),
 # Up above everything
 dict(id='sky', name='Nothing Underneath', note='Stepping Clouds', feel='Skipping pop', bpm=140, steps=8, beat_steps=2, lead='flute', comp='pluck', style='skip', last='A', low='bass', bass_vol=0.34, comp_vol=0.19, room=1.8, pad=0.08, strum=0.01, arp=('box', 1, 0.07, 12),
  bassline=dict(skip=[(0, 0, 2), (3, 0, 1), (4, 2, 2), (6, 0, 1), (7, 'to', 1)], run=[(q, 0 if q % 2 == 0 else '12', 1) for q in range(8)]), stabs=dict(skip=[(0, 1), (3, 1), (6, 1)], run=[(0, 1), (2, 1), (3, 1), (5, 1), (6, 1)]),
  drums=dict(main=dict(kick='x..x....', clap='....x...', shaker='xoxoxoxo'), fly=dict(kick='x.x.x.x.', clap='..x...x.', hat='.x.x.x.x', tamb='x.xxx.xx')), fill=(['tom', 'snare'], [4, 5, 6, 7]),
  tunes=dict(
   A=('C#6*3 E6*3 A6*2 | G#6*2 F#6 E6*3 C#6*2 | D6*3 F#6*3 E6*2 | B5*6 r*2 | C#6*3 E6*3 A6*2 | B6*2 A6 F#6*3 E6*2 | D6*2 C#6*2 B5*2 G#5*2 | A5*6 r*2', ['A', 'C#m', 'D', 'E', 'A', 'D', 'E', 'A']),
   B=('F#6*4 C#6*2 A5*2 | B5*2 C#6*2 D6*4 | E6*4 B5*2 G#5*2 | A5*2 B5*2 C#6*4 | D6*4 F#6*2 A6*2 | G#6*3 F#6 E6*4 | C6*2 D6*2 E6*2 G6*2 | B6*4 G#6*4', ['F#m', 'D', 'E', 'A', 'D', 'C#m', 'C', 'E'])),
  form=[O('A', lead=None, bars=(0, 4), quiet=True), O('A', octave=-1), O('A', lead='marimba', octave=-1, answer='flute', **{'with': 'clarinet', 'with_octave': 0}), O('B', lead='trumpet', octave=-1, style='run', drums='fly', **{'with': 'brass'}), O('A', octave=-1, style='run', drums='fly', **{'with': 'trumpet'})],
  loop=[O('A', octave=-1), O('A', lead='marimba', octave=-1, answer='flute', **{'with': 'clarinet'}), O('B', lead='trumpet', octave=-1, style='run', drums='fly', **{'with': 'brass'}), O('A', octave=-1, style='run', drums='fly', **{'with': 'trumpet'})]),
 # For when there's a long way to go and no hurry
 dict(id='aurora', name='The Long Glide', note='Level 6-5', feel='Floating', bpm=96, steps=8, beat_steps=2, lead='flute', comp='vibes', style='float', last='Emaj7', low='bass', bass_vol=0.3, comp_vol=0.13, room=3, pad=0.14, arp=('bells', 1, 0.06, 12), crash=False,
  bassline=dict(float=[(0, 0, 7)], glide=[(0, 0, 3), (3, 2, 3), (6, '12', 2)]), stabs=dict(float=[(0, 4), (4, 4)], glide=[(0, 2), (3, 2), (6, 2)]),
  drums=dict(main=dict(shaker='o.o.o.o.'), glide=dict(kick='x..x....', brush='....x...', shaker='xoxoxoxo', jingle='x.......')), fill=(['jingle'], [6, 7]),
  tunes=dict(
   A=('G#5*3 B5*5 | E6*3 D#6*3 B5*2 | C#6*3 A5*5 | F#5*8 | G#5*3 B5*3 E6*2 | F#6*3 E6*3 C#6*2 | B5*4 A5*2 F#5*2 | G#5*8', ['Emaj7', 'G#m7', 'Amaj7', 'B', 'Emaj7', 'Amaj7', 'B', 'Emaj7']),
   B=('E6*4 C#6*4 | B5*3 G#5*5 | A5*2 B5*2 C#6*2 E6*2 | D#6*8 | E6*4 G#6*4 | F#6*3 E6*3 C#6*2 | D6*4 A5*4 | B5*8', ['C#m7', 'G#m7', 'Amaj7', 'B', 'C#m7', 'Amaj7', 'D', 'B'])),
  form=[O('A', no_drums=True, lead=None, bars=(0, 4)), 'A', O('B', lead='strings', style='glide', drums='glide', vol=1.9, answer='box'), O('A', lead='clarinet', style='glide', drums='glide', answer='bells'), O('B', lead='flute', style='glide', drums='glide', **{'with': 'strings'})],
  loop=['A', O('B', lead='strings', style='glide', drums='glide', vol=1.9, answer='box'), O('A', lead='clarinet', style='glide', drums='glide', answer='bells')]),
 # The first map tune again, gone cold
 dict(id='nest', name='The End of the Wind', note='Where the Wind Ends', feel='Cold march', bpm=104, steps=8, beat_steps=2, lead='clarinet', comp='pizz', style='march', last='Gm', room=2.6, bass_vol=0.46, comp_vol=0.2, pad=0.1,
  bassline=dict(march=[(0, 0, 2), (4, 0, 2)], push=[(0, 0, 1), (2, 0, 1), (3, 0, 1), (4, 2, 1), (6, 0, 1), (7, 'to', 1)]), stabs=dict(march=[(2, 1), (6, 1)], push=[(0, 1), (3, 1), (6, 1)]),
  drums=dict(main=dict(boom='x...x...', snare='..o...oo'), storm=dict(boom='x..xx...', snare='..x..ox.', tom='......xx', tamb='x.x.x.x.')), fill=(['tom', 'snare'], [2, 3, 4, 5, 6, 7]),
  tunes=dict(
   A=('r Bb4 D5*2 F5*3 E5 | D5*3 Bb4*5 | r C5 Eb5*2 G5*3 F#5 | Eb5*3 D5*5 | r Bb4 D5*2 F5*3 A5 | G5*3 F5*5 | Eb5*2 G5 F#5*2 Eb5*3 | D5*6 r*2', ['Gm', 'Gm', 'Cm', 'D7', 'Gm', 'Eb', 'Cm', 'D7']),
   B=('Bb5*3 A5 G5*2 D5*2 | F5*6 r*2 | Eb6*3 D6 C6*2 G5*2 | Bb5*6 r*2 | C6*3 Bb5 Ab5*2 Eb5*2 | G5*6 r*2 | F#5*2 A5*2 C6*2 Eb6*2 | D6*4 C6*2 A5*2', ['Gm', 'Bb', 'Cm', 'Gm', 'Ab', 'Eb', 'D7', 'D7'])),
  form=[O('A', lead=None, quiet=True, bars=(0, 4)), 'A', O('A', lead='flute', answer='box'), O('B', lead='trumpet', style='push', drums='storm', **{'with': 'brass'}), O('A', lead='strings', style='push', drums='storm', vol=1.8, answer='bells')],
  loop=['A', O('A', lead='flute', answer='box'), O('B', lead='trumpet', style='push', drums='storm', **{'with': 'brass'}), O('A', lead='strings', style='push', drums='storm', vol=1.8, answer='bells')]),
 # A second map tune, for further from home
 dict(id='far', name='Further Out', note='World maps, 4 to 7', feel='Slow bossa', bpm=112, steps=8, beat_steps=2, lead='vibes', comp='pluck', style='bossa', last='Bm7', room=1.9, pad=0.06, strum=0.012, comp_vol=0.2, crash=False,
  bassline=dict(bossa=[(0, 0, 3), (3, 2, 1), (4, 2, 3), (7, 'to', 1)]), stabs=dict(bossa=[(0, 1), (2, 1), (3, 1), (5, 2)]), drums=dict(main=dict(shaker='xoxoxoxo', kick='x..xx..x', clave='x..x..x.')), fill=(['low', 'conga'], [4, 6, 7]),
  tunes=dict(
   A=('F#5*3 D5*3 B4*2 | C#5 D5 E5*2 F#5*4 | G5*3 F#5*3 D5*2 | A5*6 r*2 | B5*3 A5 F#5*4 | G5*2 A5*2 B5*4 | C#6*2 B5 G5*2 E5*3 | F#5*6 r*2', ['Bm7', 'Em7', 'Gmaj7', 'A7', 'Bm7', 'Gmaj7', 'Em7', 'F#7']),
   B=('D6*4 C#6*2 A5*2 | B5*6 r*2 | C#6*4 B5*2 G5*2 | A5*6 r*2 | B5*2 D6*2 F#6*4 | E6*3 D6*3 B5*2 | G5*2 B5*2 E6*2 D6*2 | C#6*4 A#5*4', ['Dmaj7', 'Gmaj7', 'Em7', 'A7', 'Bm7', 'Gmaj7', 'Em7', 'F#7'])),
  form=['A', O('B', lead='flute'), O('A', lead='whistle', answer='vibes'), O('B', lead='clarinet', answer='box')], loop=['A', O('B', lead='flute'), O('A', lead='whistle', answer='vibes'), O('B', lead='clarinet', answer='box')]),
 # The first map tune, home again
 dict(id='end', name='A Little Wind', note='The last ending', feel='Lullaby', bpm=92, steps=8, beat_steps=2, lead='box', comp='pluck', style='rock', last='Gmaj7', room=2.4, pad=0.11, strum=0.014, comp_vol=0.2, crash=False,
  bassline=dict(rock=[(0, 0, 3), (4, 2, 3)]), stabs=dict(rock=[(2, 1), (3, 1), (6, 1), (7, 1)]), drums=dict(main=dict(shaker='o.o.o.o.', jingle='x.......'), warm=dict(kick='x...x...', brush='..x...x.', shaker='xoxoxoxo', jingle='x...x...')), fill=(['jingle'], [6, 7]),
  tunes=dict(
   A=('r B4 D5*2 F#5*3 E5 | D5*3 B4*5 | r C5 E5*2 G5*3 F#5 | E5*3 D5*5 | r B4 D5*2 F#5*3 A5 | B5*3 G5*5 | A5*2 G5 F#5*2 E5*3 | G5*6 r*2', ['Gmaj7', 'Em7', 'Am7', 'D7', 'Gmaj7', 'Cmaj7', 'D7', 'G']),
   B=('B5*3 A5 G5*2 E5*2 | D6*6 r*2 | C6*3 B5 A5*2 E5*2 | G5*6 r*2 | C6*2 E6*2 G6*3 E6 | D6*3 B5*5 | A5*2 C6*2 B5*2 A5*2 | G5*6 r*2', ['Em7', 'G', 'Am7', 'Em7', 'Cmaj7', 'G', 'D7', 'G'])),
  form=[O('A', no_drums=True), O('A', lead='flute', drums='warm', answer='box'), O('B', lead='clarinet', drums='warm', **{'with': 'flute'}), O('A', lead='strings', drums='warm', vol=1.9, answer='bells')], loop=['A', O('A', lead='flute', drums='warm', answer='box'), O('B', lead='clarinet', drums='warm', **{'with': 'flute'}), O('A', lead='strings', drums='warm', vol=1.9, answer='bells')]),
 # The last fight of all
 dict(id='last', name='Last Feather', note='The last fight', feel='Galloping showdown', bpm=164, steps=8, beat_steps=2, lead='trumpet', comp='organ', style='gallop', last='Dm', low='bass', bass_vol=0.38, comp_vol=0.08, pad=0.09,
  bassline=dict(gallop=[(0, 0, 1), (1, 0, 1), (2, 0, 1), (3, '12', 1), (4, 0, 1), (5, 0, 1), (6, 2, 1), (7, 'to', 1)], wide=[(0, 0, 3), (4, 2, 3)]), stabs=dict(gallop=[(0, 1), (3, 1), (6, 1)], wide=[(0, 4), (4, 4)]),
  drums=dict(main=dict(kick='x.xxx.x.', snare='..x...x.', hat='xxxxxxxx', tamb='x.x.x.x.'), wide=dict(boom='x...x...', snare='....X...', tom='..x...xx', tamb='x.x.x.x.')), fill=(['tom', 'snare'], [2, 3, 4, 5, 6, 7]),
  tunes=dict(
   A=('D5*2 A5*3 G5 F5 E5 | F5*3 D5*5 | G5*2 Bb5*3 A5 G5 F5 | A5*6 r*2 | D6*2 C6*2 Bb5*2 A5*2 | Bb5*3 G5*3 D5*2 | E5 F5 G5 A5 Bb5 C#6 E6 G6 | F6*2 E6*2 D6*4', ['Dm', 'Bb', 'Gm', 'A7', 'Dm', 'Gm', 'A7', 'Dm']),
   B=('F6*4 C6*4 | D6*3 C6 Bb5*4 | C6*4 G5*4 | A5*8 | Bb5*4 D6*4 | F6*3 E6 D6*4 | C#6*4 E6*4 | A6*8', ['F', 'Bb', 'C', 'F', 'Gm', 'Bb', 'A7', 'A7']),
   C=('D6 A5 F5 A5 D6 A5 F5 A5 | C6 A5 F5 A5 C6 A5 F5 A5 | Bb5 G5 D5 G5 Bb5 G5 D5 G5 | A5 E5 C#5 E5 A5 C#6 E6 G6 | F6 D6 A5 D6 F6 D6 A5 D6 | E6 C6 G5 C6 E6 C6 G5 C6 | D6 Bb5 G5 Bb5 D6 Bb5 G5 Bb5 | C#6*2 E6*2 A5*4', ['Dm', 'F', 'Gm', 'A7', 'Dm', 'C', 'Gm', 'A7'])),
  form=[O('C', lead='piano', bars=(0, 4)), O('A', **{'with': 'brass'}), O('B', lead='strings', style='wide', drums='wide', vol=2, answer='trumpet'), O('C', lead='piano', **{'with': 'clarinet'}), O('A', **{'with': 'brass'}), O('B', lead='trumpet', **{'with': 'brass'})],
  loop=[O('A', **{'with': 'brass'}), O('B', lead='strings', style='wide', drums='wide', vol=2, answer='trumpet'), O('C', lead='piano', **{'with': 'clarinet'}), O('B', lead='trumpet', **{'with': 'brass'})]),
]

# Worlds 2 to 7 have many more, one for every level. They're in worlds.py, and here they go in the order you meet them
from worlds import MORE
ORDER = ('map meadow orchard hills cave harbour snow storm roost king shore reef rafts whale gatehouse stair keep throne dunes shadows sands canyon glass buried noon dust '
         'forest firefly owls marsh hollow moths dark lightsout city belts pistons wheel foundry winding latehour engine sky crosswind falling thunder aurora kites eye chase '
         'far thorns tidetime burning gears falls lastmile nest heart last end').split()
TRACKS = sorted(TRACKS + MORE, key=lambda T: ORDER.index(T['id']))
