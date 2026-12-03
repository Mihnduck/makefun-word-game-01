// Vowel Market — the word game where the vowels were stolen.
// engine.js: the game's state machine. It knows nothing about the DOM: it
// takes a move (buy a vowel, guess the word) and returns what happened, so
// the renderer only has to show the state. Screens: 'howto' -> 'play' -> 'end'.

import {
  BASE_PRICES,
  POT_START,
  RATINGS,
  ROUNDS,
  STRIKES_MAX,
  TIER_COUNTS,
  VOWELS,
  WRONG_GUESS_COST,
} from './config.js';
import { rollMarket } from './market.js';
import { shuffle } from './random.js';
import { WORDS_BY_TIER } from './words.js';

/** A fresh game: 2 easy, 3 medium, 3 hard words, shuffled inside each tier. */
export function createGame(random) {
  const rounds = [];
  for (const tier of ['easy', 'medium', 'hard']) {
    const picked = shuffle(WORDS_BY_TIER[tier], random).slice(0, TIER_COUNTS[tier]);
    for (const [word, category] of picked) rounds.push({ word, category, tier });
  }
  return {
    screen: 'howto',
    roundIndex: 0,
    rounds,
    score: 0,
    solved: 0,
    guessesMade: 0,
    guessesRight: 0,
    best: 0,
    round: null,
    message: '',
    messageKind: '',
  };
}

/** Start (or restart) the current round: fresh pot, no strikes, no vowels bought. */
export function startRound(game, random) {
  const { word, category, tier } = game.rounds[game.roundIndex];
  game.round = {
    word,
    category,
    tier,
    pot: POT_START,
    strikes: 0,
    bought: new Set(),
    market: rollMarket(random),
    over: false,
  };
  game.screen = 'play';
  game.message = `Round ${game.roundIndex + 1} of ${ROUNDS} — a ${tier} ${category}. Buy vowels or guess the word!`;
  game.messageKind = 'info';
}

/** The word as the player sees it: consonants shown, bought vowels shown, the rest blank. */
export function displayWord(game) {
  const { word, bought } = game.round;
  return [...word]
    .map((letter) => (VOWELS.includes(letter) ? (bought.has(letter) ? letter : '_') : letter))
    .join(' ');
}

/** How many letters of the word are still hidden. */
export function hiddenCount(game) {
  const { word, bought } = game.round;
  return [...word].filter((letter) => VOWELS.includes(letter) && !bought.has(letter)).length;
}

/**
 * Buy one vowel: reveal every place it appears, spend its price from the pot.
 * Returns { ok, reason } — a vowel already bought, or one the word does not
 * hold, still costs nothing and changes nothing.
 */
export function buyVowel(game, vowel) {
  const round = game.round;
  if (round.over) return { ok: false, reason: 'This round is over.' };
  if (round.bought.has(vowel)) return { ok: false, reason: `${vowel} is already yours.` };
  const count = [...round.word].filter((letter) => letter === vowel).length;
  if (count === 0) {
    game.message = `${vowel} is not in this word — no charge, no reveal.`;
    game.messageKind = 'info';
    return { ok: false, reason: 'absent' };
  }
  const price = round.market.prices[vowel];
  round.bought.add(vowel);
  round.pot = Math.max(0, round.pot - price);
  game.message = `${vowel} revealed — ${count} ${count === 1 ? 'letter' : 'letters'}! (−${price} pot)`;
  game.messageKind = 'good';
  return { ok: true, count, price };
}

/**
 * Guess the whole word. A right guess banks the pot and ends the round; a
 * wrong guess costs a strike and 5 pot, and three strikes end the round.
 * Returns { ok, banked } — banked is the pot won, or 0.
 */
export function guessWord(game, rawGuess) {
  const round = game.round;
  if (round.over) return { ok: false, reason: 'This round is over.' };
  const guess = rawGuess.trim().toUpperCase();
  if (guess.length === 0) return { ok: false, reason: 'Type a word first.' };
  if (!/^[A-Z]+$/.test(guess)) return { ok: false, reason: 'Letters only, please.' };
  game.guessesMade++;
  if (guess === round.word) {
    game.guessesRight++;
    game.solved++;
    const banked = round.pot;
    game.score += banked;
    round.over = true;
    game.message = `Correct! ${round.word} — you bank ${banked}.`;
    game.messageKind = 'good';
    return { ok: true, banked };
  }
  round.strikes++;
  round.pot = Math.max(0, round.pot - WRONG_GUESS_COST);
  if (round.strikes >= STRIKES_MAX) {
    round.over = true;
    game.message = `Three strikes — the word was ${round.word}. No pot this round.`;
    game.messageKind = 'bad';
    return { ok: false, banked: 0, roundOver: true };
  }
  game.message = `Not ${guess} — strike ${round.strikes} of ${STRIKES_MAX} (−${WRONG_GUESS_COST} pot).`;
  game.messageKind = 'bad';
  return { ok: false, banked: 0 };
}

/** Move to the next round, or to the end screen after round 8. */
export function advance(game, random) {
  game.roundIndex++;
  if (game.roundIndex >= ROUNDS) {
    game.screen = 'end';
    game.message = '';
    return false;
  }
  startRound(game, random);
  return true;
}

/** The end-of-game title for a total score. */
export function ratingFor(score) {
  return RATINGS.find((r) => score >= r.min).title;
}

/** Guess accuracy across the whole game, as a percentage. */
export function accuracy(game) {
  if (game.guessesMade === 0) return 100;
  return Math.round((game.guessesRight / game.guessesMade) * 100);
}

export { BASE_PRICES };
