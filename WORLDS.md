# Seven worlds: the plan for Tailwind

For whoever picks this up next, person or AI. World 1 is finished. The other six haven't been started.

## Decided by Arthur (December 2026)

- The game grows to **seven worlds**, a bit like a Mario game.
- **Each world is harder** than the one before.
- **Every world ends with the Crow King.** He's always the last fight, as Bowser is in Mario.
- Finishing a world gets a proper success screen. Finding every golden feather in it earns a special bonus, and the map shows that you've done it.
- The map hints that more worlds are coming.
- The levels are timed, so the clock is always on screen.

Everything under "Suggestions" below is an idea to start from. Arthur hasn't agreed to it, so check with him first.

## The story so far

The Crow King stole the island's eight winds. The fox won them back, one pinwheel at a time, and beat him in his castle. He got away over the sea. After World 1 a jetty appears below the castle, with a dotted route to a misty island where you can see him circling. That's World 2, and it's stop nine on the map. Its card says "Across the water".

The ending shows six islands on the horizon, one for each world still to come. `farIsland` in `ending.js` draws their outlines.

## What World 1 set up

| Thing | How it works now |
| --- | --- |
| Shape | Eight levels on one map. The eighth is the castle. |
| Feathers | Three a level, 24 a world. A level's pinwheel turns gold when you have all three. |
| Feather stone | Stands in the middle of the island and fills with gold as you find feathers. It's full at 24. |
| Endings | `due()` in `main.js` decides which one to show: 1 for finishing the world, 2 for every feather. Each plays once by itself, and "Watch the ending" on the map plays them again. |
| Bonus | A golden tail that leaves sparkles. It changes nothing about how the fox moves, so best times stay fair. Keep it that way for later bonuses, or give them their own scoreboard. |
| Clock | Counts steps of the game (60 a second), so it stops when the game is paused and matches the scoreboard exactly. |

## What has to change to add World 2

The number eight is built in to more places than it looks:

1. **`levels.js`**: `LEVELS` is one flat list. Either make it a list of worlds or keep it flat and work out the world from the number.
2. **`save.js`**: `LEVELS = 8`, and the short save code (used for links and the cookie) expects exactly eight levels. **Old saves and links must keep working.** Give the new code a version mark and keep reading the old one. `seen` holds one bit for each ending, so it needs two bits a world.
3. **`map.js`**: `STOPS`, `BENDS`, `DOCK` and `paint()` describe one island. Each world needs its own, and a way to sail between them from the jetty.
4. **`main.js`**: look for `7`, `8` and `24`.
5. **`ending.js`**: the words are in `ending()` in `main.js`. Each world should get its own scene or at least its own colours.
6. **`levels.test.mjs`**: checks that there are eight levels, and that each can be finished with every feather. Extend it, and don't loosen it.
7. **The scoreboard**, in [arthur-fox-consulting](https://github.com/OMA-AFOX/arthur-fox-consulting) under `scores/`: it holds copies of `game.js` and `levels.js` and replays every run to check it. `isGame` and `replay` in `src/replay.js` only accept `tailwind-1` to `tailwind-8`, and "The whole island" in `src/index.js` adds up eight levels. Copy the files over, raise `VERSION` in `game.js` if the rules changed, and republish the server. Pushing to GitHub doesn't publish it.
8. **`soundtrack/`**: every level has its own style of music. Write new tunes for new levels in `score.py`.

Changing how the fox moves (`MOVE` in `game.js`) changes every existing level and makes saved best times unfair. New things should be new tiles, creatures or winds.

## Suggestions

### How it gets harder

One new idea a world, taught safely in its first level, stretched in the middle, and mixed with older ideas near the end. Harder should mean more to think about, with less room for mistakes. It shouldn't mean a slower fox, longer levels without checkpoints, or things you can't see coming. The last three worlds can assume the player is good at gliding.

### The worlds

| World | Place | New idea | The Crow King's new trick |
| --- | --- | --- | --- |
| 1 | The windy island (finished) | Gliding | Dives, gets stuck, and sends out shock waves |
| 2 | A drowned castle and its tide pools | The tide rises and falls, so routes open and close | Fights as the water rises |
| 3 | A desert of glass and dunes | Hot air that only rises in sunlight, and moving shade | Kicks up a sandstorm to hide in |
| 4 | A forest at night | Lanterns that light platforms for a few seconds | Puts out the lights |
| 5 | A clockwork city | Machinery that moves on the beat of the music | Fights from inside a machine |
| 6 | Islands in the sky | Long glides, falling islands and wind that changes direction | A chase, with no ground to stand on |
| 7 | The nest at the end of the wind | Everything so far | Three fights in a row. Then you find out why he wanted the wind |

### Rewards for every feather

Something you can see on the fox, never something that makes her faster. After the golden tail: a lantern scarf, a tail that trails snow, a crown taken from the Crow King. All seven could light up something on a map of the whole sea.

### Before starting World 2

Build one level around its new idea and let Arthur play it. If it's fun on its own, draw the island.

## Tests to run every time

- `node --test`, which plays every level.
- Finish a world from a fresh save, and from a save made before your change.
- Check the endings, the map and the clock at phone size, where the map card covers the bottom of the screen.
