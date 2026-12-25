// Every level, in order: eight to a world. Each world is in its own file, and build.js explains how a level is written.
import { cast } from './casts.js';
import one from './worlds/1.js';
import two from './worlds/2.js';
import three from './worlds/3.js';
import four from './worlds/4.js';
import five from './worlds/5.js';
import six from './worlds/6.js';
import seven from './worlds/7.js';
export const WORLDS = [one, two, three, four, five, six, seven].map(cast), LEVELS = WORLDS.flat();
