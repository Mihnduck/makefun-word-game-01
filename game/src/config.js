// Vowel Market — the word game where the vowels were stolen.
// config.js: the game's one place for numbers. Nothing here knows about the DOM;
// engine.js reads these, render.js shows them.

/** How many mystery words make one full game. */
export const ROUNDS = 8;

/** The pot each round starts with. Buying a vowel spends from it; a correct guess banks it. */
export const POT_START = 100;

/** Wrong full-word guesses allowed per round before the round ends. */
export const STRIKES_MAX = 3;

/** Pot lost on each wrong full-word guess. */
export const WRONG_GUESS_COST = 5;

/**
 * What each vowel costs to buy back. E and U cost more because they appear in
 * the most words — the market prices a vowel by how useful it is.
 */
export const BASE_PRICES = { A: 5, E: 10, I: 5, O: 5, U: 10 };

/** A vowel on sale costs half (never less than 2); a pricey one costs double. */
export const SALE_FACTOR = 0.5;
export const PRICEY_FACTOR = 2;
export const MIN_PRICE = 2;

/** The five vowels, in market order. */
export const VOWELS = ['A', 'E', 'I', 'O', 'U'];

/** How many words of each difficulty a game draws (easy, medium, hard). */
export const TIER_COUNTS = { easy: 2, medium: 3, hard: 3 };

/** localStorage key for the best total score. */
export const BEST_KEY = 'vowel-market-best';

/** End-of-game titles by total score (max 800). */
export const RATINGS = [
  { min: 700, title: 'Vowel Tycoon' },
  { min: 550, title: 'Market Master' },
  { min: 400, title: 'Word Trader' },
  { min: 250, title: 'Bargain Hunter' },
  { min: 0, title: 'Window Shopper' },
];
