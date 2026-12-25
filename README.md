# Tailwind

A platform game about a fox who glides on his tail. The Crow King has stolen the winds. Chase him through seven worlds and 56 levels, and set every pinwheel turning again.

**Play it:** https://afox.im/experiments/tailwind/

## How to play

Arrow keys or A and D to run. Space to jump, and hold it in the air to glide. On a phone there are buttons on the screen. Each level hides three golden feathers. Find all 24 in a world and you win something to wear.

Beating a level unlocks its hard mode, chosen on the map (or with H): three hearts from start to finish, no checkpoints, and back to the start when they're gone. Hard times are kept and posted separately. Feathers found on hard are kept even if you don't finish.

## Files

HTML, CSS and JavaScript. There is nothing to install or build.

- `game.js`: the rules. How the fox runs and jumps is set by `MOVE` at the top.
- `build.js`: how a level is written, with the key at the top. `worlds/` holds the levels, eight to a file, and `levels.js` puts them in order.
- `story.js`: the names, words and rewards of each world.
- `world.js`: skies, scenery and ground, with a palette for each setting in `THEMES`.
- `sprites.js`: the fox, World 1's creatures, and objects. `creatures.js` has everyone from World 2 onwards.
- `effects.js`: the sea, cloud shadows, lantern light, dust, lightning and the storm.
- `map.js`: World 1's island, and drawing the maps. `isles.js` paints the other six. `landmarks.js` draws the hint beside each level.
- `ending.js`: what you see after beating the Crow King in a world, and again after finding its 24 feathers.
- `finale.js`: the film at the very end: the nest, the flight home over every world with its creatures, and everyone on the hill. It's 80 seconds and can be skipped.
- `goldwing.js`: the bonus scene for finding all 168 golden feathers. She's drawn from exactly 168 of them. Once you've seen it she flies over the maps now and then.
- `save.js`: keeping your place: in the browser, as a file or as a link. A level you're halfway through is kept as the list of buttons pressed, and played again to get back to the same spot.
- `scores.js`: the best times button. It's kept in the site's repo, which also holds copies of the rules and levels to check times with, so change them together, and raise `VERSION` in `game.js` if an old run would turn out differently.
- `sound.js`: sound effects, and playing the music.
- `pace.js`: notices late frames and makes the drawing easier until they stop. Add `?speed` to the game's address to see how well it's keeping up.
- `soundtrack/`: the album page. There are 61 tunes, one for every level and more for the maps, endings and the Crow King. `score.py` holds the first 22 and the running order, `worlds.py` holds the rest, `make.py` performs them and writes `tracks.js`, `games.py` holds the tunes for the other games, and `loops/` holds the versions the game plays.
- `video/`: the 55-second launch video and its page. `making/` holds everything that made it: `score.py` (music), `clips.mjs` (picks moments to film), `film.js` (scenes and words) and `render.py`.
- `main.js`: ties it together: screens, buttons, camera and saving.
- `solve.mjs`: plays the levels by itself, to prove they can be finished. Run it with `node solve.mjs 3`, or `node solve.mjs 9-16` for a world.
- `bots.mjs`: plays them the way a person might, to measure how hard they are.

Run `node --test` after changing a level or how the fox moves. To play locally, run `npx serve .`.

## The cover

`design/cover/cover.html` is the Experiments page's picture, made 25 December 2026, and `cover.py` photographs it. Arthur wanted it kept in the game's own flat style. Hidden on it: a golden feather, and creatures from the later worlds (a sheep, a storm cloud, a jellyfish, a wind-up mouse and a crab).

## Publishing

[arthur-fox-consulting](https://github.com/OMA-AFOX/arthur-fox-consulting) copies the `main` branch into `/experiments/tailwind/` when it is deployed. Keep links relative.

## What's next

All seven worlds are built. Read [WORLDS.md](WORLDS.md) before changing or adding to them.

## Ideas

- Secret exits and branches on the map
- Something to spend seeds on
- A fair way to see best times against other people
