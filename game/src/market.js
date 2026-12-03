// Vowel Market — the word game where the vowels were stolen.
// market.js: the vowel market. Every round one vowel goes on sale (half price)
// and another turns pricey (double price), so the same vowel is a bargain one
// round and a splurge the next. Buying a vowel reveals every place it appears.

import { BASE_PRICES, MIN_PRICE, PRICEY_FACTOR, SALE_FACTOR, VOWELS } from './config.js';
import { pick } from './random.js';

/** Roll one round's market: a sale vowel and a different pricey vowel. */
export function rollMarket(random) {
  const sale = pick(VOWELS, random);
  let pricey = pick(VOWELS, random);
  while (pricey === sale) pricey = pick(VOWELS, random);
  const prices = {};
  for (const vowel of VOWELS) {
    if (vowel === sale) prices[vowel] = Math.max(MIN_PRICE, Math.floor(BASE_PRICES[vowel] * SALE_FACTOR));
    else if (vowel === pricey) prices[vowel] = BASE_PRICES[vowel] * PRICEY_FACTOR;
    else prices[vowel] = BASE_PRICES[vowel];
  }
  return { sale, pricey, prices };
}

/** How many times a vowel appears in a word (what one purchase reveals). */
export function countVowel(word, vowel) {
  let count = 0;
  for (const letter of word) if (letter === vowel) count++;
  return count;
}
