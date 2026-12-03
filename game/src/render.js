// Vowel Market — the word game where the vowels were stolen.
// render.js: everything the player sees. Three screens — how to play, a round
// in progress, and the end of the game — painted from the engine's state, so
// the screenshots show the rules, the market, the feedback and the score.

import { POT_START, ROUNDS, STRIKES_MAX, VOWELS } from './config.js';
import { accuracy, displayWord, hiddenCount, ratingFor } from './engine.js';

/** The three screens, each a function of the game state. */
export function createRenderer(app, status) {
  /** Announce a line to screen readers (never shown). */
  function announce(text) {
    status.textContent = text;
  }

  function strikesDots(round) {
    let dots = '';
    for (let i = 0; i < STRIKES_MAX; i++) dots += i < round.strikes ? '✖ ' : '● ';
    return dots.trim();
  }

  function howtoScreen(game) {
    const best = game.best > 0 ? `<p class="best">Best score so far: <strong>${game.best}</strong></p>` : '';
    return `
      <section class="screen howto">
        <p class="kicker">A WORD GAME ABOUT BUYING BACK WHAT WAS STOLEN</p>
        <h1>VOWEL MARKET</h1>
        <p class="tagline">The vowels were stolen. Buy them back — prices change every round.</p>
        <div class="rules">
          <h2>How to play</h2>
          <ol>
            <li><strong>Read the clue.</strong> Each round hides one word. Its consonants are shown; its vowels are blank. The category is your clue.</li>
            <li><strong>Buy vowels.</strong> Click a vowel to reveal every place it appears. E and U cost more — they hide in the most words. Every round one vowel is <span class="sale">on sale</span> and one is <span class="pricey">pricey</span>.</li>
            <li><strong>Guess the word.</strong> Type the whole word and press Enter. A right guess banks the round's pot; a wrong guess costs a strike and 5 pot. Three strikes end the round.</li>
            <li><strong>Eight rounds.</strong> Words get longer and harder. Bank as much of the 800 pot as you can.</li>
          </ol>
          <h2>Controls</h2>
          <p>Mouse: click a vowel to buy it, click Guess (or press Enter) to guess.<br>
          Keyboard: type your guess, Enter to submit, keys <kbd>1</kbd>–<kbd>5</kbd> buy A E I O U.</p>
        </div>
        ${best}
        <button class="big" data-action="start">Start playing</button>
        <p class="fine">No account, no network, no ads — just you against the market.</p>
      </section>`;
  }

  function playScreen(game) {
    const round = game.round;
    const hidden = hiddenCount(game);
    const hiddenLabel = hidden === 1 ? 'vowel' : 'vowels';
    const marketButtons = VOWELS.map((vowel, i) => {
      const price = round.market.prices[vowel];
      const bought = round.bought.has(vowel);
      const tag = vowel === round.market.sale ? '<span class="tag sale">SALE</span>'
        : vowel === round.market.pricey ? '<span class="tag pricey">PRICEY</span>' : '';
      return `<button class="vowel" data-vowel="${vowel}" ${bought || round.over ? 'disabled' : ''} aria-label="Buy ${vowel} for ${price}">
        <span class="letter">${vowel}</span><span class="price">${bought ? 'OWNED' : price + ' pts'}</span>${tag}<span class="key">(${i + 1})</span>
      </button>`;
    }).join('');
    const letters = displayWord(game).split(' ').map((letter) => {
      const cls = letter === '_' ? 'tile blank' : (VOWELS.includes(letter) ? 'tile vowel' : 'tile');
      return `<span class="${cls}">${letter === '_' ? '' : letter}</span>`;
    }).join('');
    const nextLabel = game.roundIndex + 1 >= ROUNDS ? 'See my score' : 'Next round';
    return `
      <section class="screen play">
        <header class="hud">
          <div class="hud-item"><span class="label">ROUND</span><strong>${game.roundIndex + 1} / ${ROUNDS}</strong></div>
          <div class="hud-item"><span class="label">SCORE</span><strong>${game.score}</strong></div>
          <div class="hud-item pot"><span class="label">POT</span><strong>${round.pot} / ${POT_START}</strong></div>
          <div class="hud-item"><span class="label">STRIKES</span><strong class="strikes">${strikesDots(round)}</strong></div>
        </header>
        <p class="clue">Category: <strong>${round.category}</strong> &nbsp;·&nbsp; ${round.word.length} letters &nbsp;·&nbsp; ${hidden} ${hiddenLabel} still hidden</p>
        <div class="word" aria-label="Mystery word">${letters}</div>
        <div class="market">
          <p class="market-title">THE VOWEL MARKET — click a vowel to buy it</p>
          <div class="vowels">${marketButtons}</div>
        </div>
        <form class="guess" data-form="guess">
          <label for="guess-input">Your guess</label>
          <input id="guess-input" name="guess" type="text" autocomplete="off" autocapitalize="characters"
            spellcheck="false" placeholder="Type the whole word…" ${round.over ? 'disabled' : ''}>
          <button type="submit" ${round.over ? 'disabled' : ''}>Guess</button>
        </form>
        <p class="message ${game.messageKind}" role="status">${game.message}</p>
        ${round.over ? `<button class="big" data-action="next">${nextLabel}</button>` : ''}
        <p class="progress">Words solved: <strong>${game.solved}</strong> &nbsp;·&nbsp; Guesses right: ${game.guessesRight} of ${game.guessesMade}</p>
      </section>`;
  }

  function endScreen(game) {
    const maxScore = ROUNDS * POT_START;
    return `
      <section class="screen end">
        <p class="kicker">GAME OVER</p>
        <h1>${ratingFor(game.score)}</h1>
        <p class="tagline">You banked <strong>${game.score}</strong> of ${maxScore}.</p>
        <div class="stats">
          <div class="stat"><span class="label">WORDS SOLVED</span><strong>${game.solved} / ${ROUNDS}</strong></div>
          <div class="stat"><span class="label">GUESS ACCURACY</span><strong>${accuracy(game)}%</strong></div>
          <div class="stat"><span class="label">BEST SCORE</span><strong>${Math.max(game.best, game.score)}</strong></div>
        </div>
        <p class="verdict">${game.solved === ROUNDS
          ? 'A clean sweep — every word rescued from the market.'
          : game.solved >= 5
            ? 'Most words rescued. The market keeps the rest — for now.'
            : 'The market kept most of the vowels. One more game?'}</p>
        <button class="big" data-action="again">Play again</button>
        <button class="ghost" data-action="howto">How to play</button>
      </section>`;
  }

  /** Paint the screen the engine is on, and announce the latest message. */
  function render(game) {
    if (game.screen === 'howto') app.innerHTML = howtoScreen(game);
    else if (game.screen === 'play') app.innerHTML = playScreen(game);
    else app.innerHTML = endScreen(game);
    if (game.message) announce(game.message);
    const input = app.querySelector('#guess-input');
    if (input && !input.disabled) {
      input.focus();
    } else {
      // The round is over and the guess box is disabled: keyboard focus used
      // to fall to the page body, stranding the player. Move it to the way
      // forward instead (the Next button; nothing to focus on other screens).
      const next = app.querySelector('[data-action="next"]');
      if (next) next.focus();
    }
  }

  return { render };
}
