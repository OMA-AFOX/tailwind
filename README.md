# Tailwind

A platform game about a fox who glides on her tail. The Crow King has stolen the island's eight winds. Finish each level to set its pinwheel turning again.

**Play it:** https://afox.im/experiments/tailwind/

## How to play

Arrow keys or A and D to run. Space to jump, and hold it in the air to glide. On a phone there are buttons on the screen. Each level hides three golden feathers. Find all 24 and the fox's tail turns to gold.

## Files

HTML, CSS and JavaScript. There is nothing to install or build.

- `game.js`: the rules. How the fox runs and jumps is set by `MOVE` at the top.
- `levels.js`: the eight levels, built left to right from short pieces. The key is at the top.
- `world.js`: skies, scenery and ground, with a palette for each level in `THEMES`.
- `sprites.js`: the fox, creatures and objects.
- `map.js`: the island, the feather stone, and the jetty that leads to the next world.
- `ending.js`: what you see after beating the Crow King, and again after finding all 24 feathers.
- `save.js`: keeping your place: in the browser, as a file or as a link. A level you're halfway through is kept as the list of buttons pressed, and played again to get back to the same spot.
- `scores.js`: the best times button. It's kept in the site's repo, which also holds copies of `game.js` and `levels.js` to check times with, so change them together, and raise `VERSION` in `game.js`.
- `sound.js`: sound effects, and playing the music.
- `soundtrack/`: the album page. `score.py` holds all ten tunes, each in its own style, `make.py` performs them, `games.py` holds the tunes for the other games, and `loops/` holds the versions the game plays.
- `video/`: the 30-second launch video and its page.
- `main.js`: ties it together: screens, buttons, camera and saving.
- `solve.mjs`: plays the levels by itself, to prove they can be finished. Run it with `node solve.mjs`, or `node solve.mjs 3` for one level.

Run `node --test` after changing a level or how the fox moves. To play locally, run `npx serve .`.

## Publishing

[arthur-fox-consulting](https://github.com/OMA-AFOX/arthur-fox-consulting) copies the `main` branch into `/experiments/tailwind/` when it is deployed. Keep links relative.

## What's next

The game is planned to grow to seven worlds. Read [WORLDS.md](WORLDS.md) before adding to it.

## Ideas

- Secret exits and branches on the map
- Something to spend seeds on
- A fair way to see best times against other people
