// Vowel Market — the word game where the vowels were stolen.
// random.js: one small seeded random generator, so a screenshot run can fix
// its seed (?seed=N) and stage the exact same game every time.

/** Mulberry32: a tiny deterministic generator from a 32-bit seed. */
export function createRandom(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A new array with the items shuffled (Fisher-Yates), using the given generator. */
export function shuffle(items, random) {
  const out = items.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** One item picked at random from an array. */
export function pick(items, random) {
  return items[Math.floor(random() * items.length)];
}
