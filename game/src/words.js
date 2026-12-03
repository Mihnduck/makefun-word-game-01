// Vowel Market — the word game where the vowels were stolen.
// words.js: the word bank. Every word is a common English word with a one-word
// category clue, so a player can solve it from its consonant skeleton plus the
// clue plus whatever vowels they buy back. 48 words: 16 easy (4-5 letters),
// 16 medium (6-7), 16 hard (8-10). No word appears twice.

/** [word, category, tier] — the category is the clue shown beside the skeleton. */
export const WORD_BANK = [
  // Easy: 4-5 letters.
  ['APPLE', 'fruit', 'easy'],
  ['BREAD', 'food', 'easy'],
  ['OCEAN', 'nature', 'easy'],
  ['TIGER', 'animal', 'easy'],
  ['PIANO', 'music', 'easy'],
  ['ROBOT', 'machine', 'easy'],
  ['CLOUD', 'weather', 'easy'],
  ['SNAKE', 'animal', 'easy'],
  ['MANGO', 'fruit', 'easy'],
  ['HORSE', 'animal', 'easy'],
  ['TABLE', 'furniture', 'easy'],
  ['GHOST', 'spooky', 'easy'],
  ['RIVER', 'nature', 'easy'],
  ['MOUSE', 'animal', 'easy'],
  ['STONE', 'nature', 'easy'],
  ['QUEEN', 'royalty', 'easy'],
  // Medium: 6-7 letters.
  ['BANANA', 'fruit', 'medium'],
  ['GUITAR', 'music', 'medium'],
  ['DRAGON', 'myth', 'medium'],
  ['PLANET', 'space', 'medium'],
  ['WINTER', 'season', 'medium'],
  ['CASTLE', 'building', 'medium'],
  ['SPIDER', 'animal', 'medium'],
  ['ROCKET', 'space', 'medium'],
  ['DESERT', 'nature', 'medium'],
  ['MONKEY', 'animal', 'medium'],
  ['BRIDGE', 'structure', 'medium'],
  ['CIRCUS', 'show', 'medium'],
  ['VOLCANO', 'nature', 'medium'],
  ['PIRATE', 'person', 'medium'],
  ['CAMERA', 'device', 'medium'],
  ['FOREST', 'nature', 'medium'],
  // Hard: 8-10 letters.
  ['ELEPHANT', 'animal', 'hard'],
  ['BUTTERFLY', 'animal', 'hard'],
  ['COMPUTER', 'machine', 'hard'],
  ['MOUNTAIN', 'nature', 'hard'],
  ['CHOCOLATE', 'food', 'hard'],
  ['ADVENTURE', 'idea', 'hard'],
  ['HOSPITAL', 'place', 'hard'],
  ['KEYBOARD', 'device', 'hard'],
  ['PINEAPPLE', 'fruit', 'hard'],
  ['WATERFALL', 'nature', 'hard'],
  ['FIREWORKS', 'show', 'hard'],
  ['SANDWICH', 'food', 'hard'],
  ['TELESCOPE', 'space', 'hard'],
  ['AVALANCHE', 'nature', 'hard'],
  ['LIGHTHOUSE', 'building', 'hard'],
  ['STARFISH', 'animal', 'hard'],
];

/** The bank grouped by tier, for the engine to draw a game from. */
export const WORDS_BY_TIER = {
  easy: WORD_BANK.filter((w) => w[2] === 'easy'),
  medium: WORD_BANK.filter((w) => w[2] === 'medium'),
  hard: WORD_BANK.filter((w) => w[2] === 'hard'),
};
