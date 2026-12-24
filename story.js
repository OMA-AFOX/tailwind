// The seven worlds: their names, what you win, and what's said when you finish one. Rewards are only ever for show, so best times stay fair.
export const STORY = [
  { name: 'The Windy Island', next: 'The Crow King flew this way. Something is sticking out of the water.', hint: 'on the island',
    done: ['The wind is back', 'You beat the Crow King, and all eight pinwheels are turning. He got away, though, towards the other islands.', 'All eight winds are free', 'The Crow King has flown, and every pinwheel on the island is turning.'],
    gift: ['A golden tail', 'You found all 24 golden feathers, and they’ve turned your tail to gold. Wear it in any level. The feather stone on the map is shining too.', 'Golden tail'], sky: ['#2f9fd0', '#8fdcec', '#fff0cf'], land: ['#7cc653', '#69b04c', '#579a45'], sea: ['#7fd3d8', '#2a9dba', '#17608f'] },
  { name: 'The Drowned Castle', next: 'He’s gone inland, to where the sand starts. Bring water.', hint: 'around the castle',
    done: ['The tide has turned', 'His throne is under water again, and good riddance. He was last seen flying south, dripping.', 'The castle is yours', 'The Crow King has flown, and the sea can go in and out as it likes.'],
    gift: ['A scarf of sea foam', 'Every feather from the drowned castle. Your scarf has turned the colour of breaking waves, and it leaves bubbles.', 'Foam scarf'], sky: ['#2b6f86', '#7cc9bd', '#ffe3bd'], land: ['#6fae7f', '#55936e', '#437a60'], sea: ['#7ad0c6', '#2c8f9e', '#0d3f5a'] },
  { name: 'The Glass Desert', next: 'He’s hiding among the trees, where the light can’t get in.', hint: 'in the desert',
    done: ['The dust has settled', 'You can see for miles now, which is how you spotted him sneaking off towards the forest.', 'The dust has settled', 'The Crow King has flown, and taken most of the sand with him.'],
    gift: ['Desert goggles', 'Every feather from the desert. These should keep the sand out, and they look very dashing.', 'Desert goggles'], sky: ['#d9694a', '#ffb873', '#fff0c4'], land: ['#f0c67c', '#dba75e', '#bf8748'], sea: ['#f0c08a', '#c98a5c', '#8a5a4a'] },
  { name: 'The Lantern Forest', next: 'Can you hear ticking? It’s coming from across the water.', hint: 'in the forest',
    done: ['The lights are back on', 'Every lantern in the forest is burning. He never could stand being looked at.', 'The lights are back on', 'The Crow King has flown, and the owls have the forest to themselves.'],
    gift: ['A lantern of your own', 'Every feather from the forest. Wear this at your neck and it’s never quite dark.', 'Lantern'], sky: ['#11184a', '#4a4a94', '#f0a68c'], land: ['#3f8f78', '#2f7466', '#235a55'], sea: ['#6a6ab0', '#33407f', '#161c4a'] },
  { name: 'The Clockwork City', next: 'The only way left is up.', hint: 'in the city',
    done: ['Time’s up', 'His machine has gone for scrap, and the city clock is right for the first time in years. He’s gone up into the clouds.', 'Time’s up', 'The Crow King has flown, and left a lot of cogs behind.'],
    gift: ['A clockwork key', 'Every feather from the city. The key goes round by itself. Nobody knows what it winds.', 'Clockwork key'], sky: ['#49708f', '#d9b98a', '#ffe9bd'], land: ['#c99a54', '#a97a42', '#855c36'], sea: ['#a9b8b8', '#5f7f8f', '#33506a'] },
  { name: 'The Islands in the Sky', next: 'He’s flown home, and he’s too tired to go any further. Finish it.', hint: 'in the sky',
    done: ['Nowhere left to fly', 'You chased him right across the sky. There’s only one place he can go now: home, to the end of the wind.', 'You caught him', 'The Crow King has flown, but only just.'],
    gift: ['Cloud boots', 'Every feather from the sky. They leave a puff of cloud wherever you step.', 'Cloud boots'], sky: ['#3f8fe0', '#9fd4fb', '#fff4e0'], land: ['#8ad468', '#6cbb57', '#54a04b'], sea: ['#ffffff', '#cfe6f8', '#8fbbe0'] },
  { name: 'The Nest', next: '', hint: 'around the nest',
    done: ['Why he took the wind', 'There’s a chick in the nest. It’s never been able to fly, because no wind has ever blown this far. That’s all he wanted it for. So you let a little of it stay.', 'It’s over', 'The Crow King isn’t fighting any more. He’s looking at something in the nest.'],
    gift: ['The Crow King’s crown', 'All 24, right to the end of the wind. He took off his crown and held it out to you. It’s a bit big.', 'Crown'], sky: ['#4a3f7a', '#e08a86', '#ffe6b8'], land: ['#b39468', '#957852', '#775d42'], sea: ['#e0a89a', '#80608a', '#3a2f5c'] },
];
export const EACH = 8, TOTAL = STORY.length * EACH, FEATHERS = EACH * 3;
/** A world counted from 0, and a level counted from 0 in it */
export const worldOf = (i) => Math.floor(i / EACH), label = (i) => `${worldOf(i) + 1}-${(i % EACH) + 1}`;
const three = (f) => (f & 1) + ((f >> 1) & 1) + ((f >> 2) & 1);
/** Feathers found in one world, or in all of them */
export const count = (feathers, w = null) => (w == null ? feathers : feathers.slice(w * EACH, w * EACH + EACH)).reduce((n, f) => n + three(f), 0);
