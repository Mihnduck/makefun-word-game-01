# Vowel Market — the word game where the vowels were stolen

[![Competition](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![Rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Mihnduck/makefun-word-game-01/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![Reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Mihnduck/makefun-word-game-01/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

An entry for the [make.fun bounty "Build a Word Game People Want to Play"](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01).

## The game

**Vowel Market** — the vowels were stolen. Buy them back — prices change every round.

Each round hides one word. Its consonants are shown; its vowels are blank. The category is your clue. Click a vowel to reveal every place it appears — E and U cost more, because they hide in the most words. Every round one vowel goes **on sale** (half price) and one turns **pricey** (double price). Type the whole word and press Enter: a right guess banks the round's pot, a wrong guess costs a strike and 5 pot. Three strikes end the round. Eight rounds, words get longer and harder — bank as much of the 800 pot as you can.

## How to play

Serve `game/` with any static server and open `index.html` — no install, no network:

```sh
node serve.ts
# then open http://localhost:8080
```

- **Mouse:** click a vowel to buy it; click Guess (or press Enter) to guess.
- **Keyboard:** type your guess, Enter to submit, keys `1`–`5` buy A E I O U.
- **Screenshots:** `?shot=howto|play|end&seed=N` stages one scene deterministically (see `shots.json`).

## Layout

- `game/index.html` — the page shell.
- `game/src/config.js` — the game's numbers (rounds, pot, prices, ratings).
- `game/src/words.js` — the word bank (48 words, 3 difficulties, with category clues).
- `game/src/random.js` — the seeded generator (fixes words and market per seed).
- `game/src/market.js` — the vowel market (sale / pricey rolls, prices).
- `game/src/engine.js` — the state machine (buy, guess, strikes, score, rounds).
- `game/src/render.js` — the three screens (how to play, a round, the end).
- `game/src/input.js` — mouse and keyboard wiring.
- `game/src/shots.js` — deterministic screenshot staging.
- `game/src/main.js` — boot.
- `game/src/style.css` — the look.
- `main.ts` — the hand-in program: copies `game/` + `screenshots/` to `/output` and writes `dossier.json` with the vendored make.fun library.
- `screenshots/` — 3 real renders (how to play, a round in progress, the end of a game).

## Tests

`node test-play.mjs` drives the game in Playwright Headless Shell: the three staged shots, a full interactive 8-round game solved from the skeleton + category (buy a vowel, wrong guess, right guess, next round), no console errors, no network requests, and all 3 screenshots meeting the gate (1280×800, each under 256 KiB). Results in `test-report.json`.

## License

MIT — see [LICENSE](LICENSE).
