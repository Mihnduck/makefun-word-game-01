// Vowel Market — the word game where the vowels were stolen.
// main.js: boot. Read the URL (?shot=howto|play|end&seed=N stages one scene
// for a screenshot; no query shows the how-to screen), build the game, wire
// the input, and paint the first screen. ?seed=N fixes the words and the
// market; without it every visit draws a new game.

import { BEST_KEY } from './config.js';
import { createGame } from './engine.js';
import { createInput } from './input.js';
import { createRandom } from './random.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);
const random = createRandom(seed);

const app = document.getElementById('app');
const status = document.getElementById('status');
const game = createGame(random);
const { render } = createRenderer(app, status);
createInput(app, game, random, render);

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score then lasts this visit only.
  }
}

game.best = readBest();

// The end screen's score becomes the best when it beats the stored one.
const originalRender = render;
function renderAndSave(current) {
  if (current.screen === 'end' && current.score > current.best) {
    current.best = current.score;
    saveBest(current.score);
  }
  originalRender(current);
}

if (shot) {
  stageShot(game, random, shot);
  renderAndSave(game);
  renderAndSave(game);
  window.__shotReady = true;
} else {
  renderAndSave(game);
}
