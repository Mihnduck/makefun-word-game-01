// Vowel Market — the word game where the vowels were stolen.
// input.js: mouse and keyboard. Vowel buttons and the guess form are clicked;
// the guess is typed and Enter submits it; keys 1-5 buy A E I O U. Every
// move goes through the engine, then the renderer repaints the screen.

import { advance, buyVowel, createGame, guessWord, startRound } from './engine.js';
import { VOWELS } from './config.js';

/** Wire the app's clicks, submits and keys to the engine. Returns the game. */
export function createInput(app, game, random, render) {
  function rerender() {
    render(game);
  }

  function newGame() {
    const fresh = createGame(random);
    fresh.best = game.best;
    Object.assign(game, fresh);
    startRound(game, random);
    rerender();
  }

  app.addEventListener('click', (event) => {
    const action = event.target.closest('[data-action]');
    if (action) {
      if (action.dataset.action === 'start') {
        startRound(game, random);
        rerender();
      } else if (action.dataset.action === 'next') {
        advance(game, random);
        rerender();
      } else if (action.dataset.action === 'again') {
        newGame();
      } else if (action.dataset.action === 'howto') {
        game.screen = 'howto';
        rerender();
      }
      return;
    }
    const vowelButton = event.target.closest('[data-vowel]');
    if (vowelButton && !vowelButton.disabled) {
      buyVowel(game, vowelButton.dataset.vowel);
      rerender();
    }
  });

  app.addEventListener('submit', (event) => {
    event.preventDefault();
    const form = event.target.closest('[data-form="guess"]');
    if (!form) return;
    const input = form.querySelector('#guess-input');
    guessWord(game, input.value);
    rerender();
  });

  document.addEventListener('keydown', (event) => {
    if (game.screen !== 'play' || game.round.over) return;
    if (event.target && event.target.id === 'guess-input') return;
    const index = ['1', '2', '3', '4', '5'].indexOf(event.key);
    if (index !== -1) {
      buyVowel(game, VOWELS[index]);
      rerender();
    }
  });

  return { newGame };
}
