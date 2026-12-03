// Vowel Market — the word game where the vowels were stolen.
// shots.js: stage one scene for a screenshot, deterministically.
// ?shot=howto shows the rules, ?shot=play a round in progress (vowels bought,
// one strike taken, feedback showing), ?shot=end the finished game. &seed=N
// fixes the words and the market, so the same URL always stages the same game.
// Sets window.__shotReady when the scene is painted (twice, like the starter).

import { advance, buyVowel, createGame, guessWord, startRound } from './engine.js';
import { VOWELS } from './config.js';
import { WORD_BANK } from './words.js';

/** A wrong guess that reads like a real attempt: another bank word of the same length. */
function wrongGuessFor(word) {
  const same = WORD_BANK.map((w) => w[0]).filter((w) => w.length === word.length && w !== word);
  if (same.length > 0) return same[0];
  return `Z${word.slice(1)}`;
}

/** Buy the first two vowels the word actually holds (a real player's opening). */
function buyTwoPresent(game) {
  const word = game.round.word;
  const present = VOWELS.filter((vowel) => word.includes(vowel));
  buyVowel(game, present[0]);
  if (present[1]) buyVowel(game, present[1]);
}

/** Stage one scene on the given game; returns nothing. */
export function stageShot(game, random, shot) {
  if (shot === 'howto') {
    game.screen = 'howto';
    return;
  }
  if (shot === 'play') {
    startRound(game, random);
    buyTwoPresent(game);
    guessWord(game, wrongGuessFor(game.round.word));
    return;
  }
  if (shot === 'end') {
    // Play a full game: buy one vowel and solve every round, except round 5,
    // which is lost on three strikes — a finished game with a real score.
    startRound(game, random);
    for (let round = 0; round < 8; round++) {
      if (round === 4) {
        const wrong = wrongGuessFor(game.round.word);
        guessWord(game, wrong);
        guessWord(game, wrong);
        guessWord(game, wrong);
      } else {
        const word = game.round.word;
        const first = VOWELS.find((vowel) => word.includes(vowel));
        if (first) buyVowel(game, first);
        guessWord(game, word);
      }
      if (round < 7) advance(game, random);
      else advance(game, random);
    }
    return;
  }
  game.screen = 'howto';
}

/** A fresh game built only for staging (the play session uses its own). */
export function createShotGame(random) {
  return createGame(random);
}
