# The seven worlds of Tailwind

For whoever picks this up next, person or AI. All seven worlds are built: 56 levels, 168 feathers.

## Decided by Arthur (December 2026)

- Seven worlds, a bit like a Mario game, each harder than the one before.
- Every world ends with the Crow King. He's always the last fight, as Bowser is in Mario.
- Finishing a world gets a proper success screen. Finding every golden feather in it earns a special bonus, and the map shows that you've done it.
- The levels are timed, so the clock is always on screen.
- He asked for the worlds in this plan to be built, each as much fun as the first, and progressively harder.

## The worlds

| World | Place | New idea | The Crow King's trick | Reward for 24 feathers |
| --- | --- | --- | --- | --- |
| 1 | The Windy Island | Gliding | Dives, gets stuck, and sends out shock waves | A golden tail |
| 2 | The Drowned Castle | The tide rises and falls | Only comes down at low tide, and throws feathers at high tide | A scarf of sea foam |
| 3 | The Glass Desert | Hot air that only rises in the sun, moving cloud shadows, quicksand | Hides in the dust and dives several times in a row | Desert goggles |
| 4 | The Lantern Forest | Ledges that are only there in lantern light | Fights in the dark. A lantern dazzles him | A lantern |
| 5 | The Clockwork City | Ledges, crushers and belts that keep time with the music | Drives a stamping machine that overheats | A clockwork key |
| 6 | The Islands in the Sky | Falling islands, wind that changes direction, lightning | A chase, with a storm behind you | Cloud boots |
| 7 | The Nest | Everything so far, and still air where your tail catches nothing | Three fights in a row | The Crow King's crown |

The story ends in his nest. There's a chick in it that has never flown, because no wind has ever blown that far. That's why he took it. You leave them some of it, he says thank you, and he flies you home over all the worlds (`finale.js`).

Rewards are only for show. They never change how the fox moves, so best times stay fair. Keep it that way.

## Where things are

| Thing | File |
| --- | --- |
| The key to writing a level | the top of `build.js` |
| The levels | `worlds/1.js` to `worlds/7.js` |
| How tides, lanterns, creatures and each king work | `game.js` |
| Names, words and colours for each world | `story.js` |
| What the new places, creatures and weather look like | `THEMES` in `world.js`, `creatures.js`, `effects.js` |
| Maps | `map.js` for World 1, `isles.js` for the rest |
| The little moving landmark beside each level on the maps, hinting at what's in it | `landmarks.js` |
| Which tune plays where | `LEVEL` in `sound.js`, one for each level |
| Which creatures live in which world | `casts.js`. No world borrows another's |

## Rules worth keeping

- **Never change how World 1 plays.** `test/world1.json` holds 48 runs recorded before the other worlds existed, and `test/world1.test.mjs` checks they still turn out the same. If a change to the rules is needed anyway, raise World 1's number in `VERSIONS` in `game.js`. The other worlds have a number each too.
- **Old saves and links must open.** Save codes from before World 2 have eight levels and no `w` at the front.
- **You can always get back from a feather** without losing a heart. `test/finish-a.test.mjs` and `finish-b` check it.
- **Nobody restarts under water.** Starts and checkpoints have to be above high tide.
- **The fox is male.** He, him, his, everywhere. The only "she" is the golden bird in the bonus scene.
- **Hard mode is the same level with harsher rules**, never a different level: three hearts, nothing gives them back, no checkpoints. `begin(level, true)`. `node bots.mjs hard 1-56 20` plays every level that way, Crow Kings and all, and proves each win by playing it back. `test/hard.json` keeps one winning run for each level, so a change that makes one impossible fails the tests.
- Measured on 25 December 2026, with a player whose thumbs aren't perfect: World 1 is won almost every go, most levels from World 3 on about half the time, and the hardest are The Nest and The Long Glide at 3 in 10. In The Long Glide the player leaves the rising air too soon, which a person wouldn't. Aim for 4 in 10 or better, except for the very last level.
- Arthur doesn't play hard mode himself, so it has to be tested this way.
- **Nothing goes above the top of a level.** Anything placed there is dropped, and a feather there can't be seen. `test/hard.test.mjs` checks.
- A ledge placed `up` 3 is the highest you can reach from the ground with one jump, because its top is a tile higher.
- In World 5, every timing is in beats. The city's tune is 120 beats a minute, which is 30 steps of the game to a beat, and the other tunes for levels with a `beat()` are written at exactly that level's speed (`beat=` in `soundtrack/worlds.py`). If you change a level's beat, change its tune's and record it again.

## Measuring how hard a level is

`node bots.mjs play 9-16` plays levels with a stand-in that knows the way but presses buttons late, and counts its falls. `node bots.mjs fight` does the same for the kings. It's a rough guide, not a person: it's bad at waiting for a beat and at long glides, so World 5 and World 6 look harder to it than they are.

Average falls a level when this was written: World 1, 0.3. World 2, 1.5. World 3, 1.2. World 4, 1.9. World 5, 3 or so. World 6, about 6. World 7, about 3, although nothing in it can be glided past.

`node bots.mjs feathers 47` goes for each feather from the checkpoint before it and counts the tries. Most take 1 or 2. Anything over about 5 was too hard for Arthur.

Arthur finished all seven worlds with every feather on 25 December 2026, in 2 to 3 hours. He called it a good mix of challenge from World 5 onwards, and very satisfying to finish. Three things were unfair and have been fixed: a feather in 5-5 was above the top of the screen with its ledges missing, one in 6-7 was close to impossible and the level was the hardest in the game, and the still air in World 7 was too faint to notice before you fell. He finds normal mode easy, which is why there's a hard mode. Keep it off by default.

## Tests to run every time

- `node --test`, which finishes every level, with every feather, and beats every king. It takes about four minutes.
- Finish a world from a fresh save, and from an old one.
- Check the endings, the maps and the clock at phone size.

## The scoreboard

It's in [arthur-fox-consulting](https://github.com/OMA-AFOX/arthur-fox-consulting) under `scores/`. It holds copies of `game.js`, `build.js`, `levels.js` and `worlds/`, and replays every run to check it. **If a level changes, copy them again and republish the server first**, or new times on that level will be refused. Pushing to GitHub doesn't publish it.
