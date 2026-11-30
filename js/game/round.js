"use strict";

/* =========================================================
   GAME / ROUND – one spin of the wheel from start to finish:
   working out the result, the spin sequence, and showing the winnings
   Uses: config/*, core/*, ui/*, audio/*, scene/camera.js (setCamera),
         table/highlights.js, table/chip-stacks.js (fadeOutBoard),
         wheel/wheel-animation.js (animateWheel, BALL_LAND_AT)
   ========================================================= */

// The full spin sequence:
//   1. camera pans to the wheel   2. wheel + ball spin
//   3. winning-number pop-up      4. camera returns, winners glow
//   5. winnings shown, controls unlocked
// With "Quick spin" on, steps 1 and 4 are skipped: the camera stays on
// the table. All times are scaled by the "Animation speed" setting.
async function spin() {
  if (isSpinning) return;

  if (state.bets.length === 0) return showError("Place at least one bet before spinning.");

  playSpinPress();
  isSpinning = true;
  clearResults();
  setControlsDisabled(true);
  closeSidePanel();
  hideBetTooltip();
  undoStack = []; // bets are locked in – nothing to undo after the spin
  showMessage("No more bets!");

  // The result is decided and saved BEFORE the animation starts. That way
  // refreshing the page mid-spin can't be used to dodge a losing result.
  const number = getRandomNumber();
  const betKeys = new Set(state.bets.map((bet) => bet.key));
  const record = settleRound(number);
  saveState();

  // settleRound emptied state.bets, so remember this round's bets to keep
  // their chips on the board.
  lastRound = record;
  showOutcome = false;

  try {
    // 1-2. Spin the wheel (with or without flying over to it)
    if (settings.quickSpin) {
      await playQuickSpin(number);
    } else {
      await playCinematicSpin(number);
    }

    // 3. Winning-number pop-up.
    showPopup(record);
    await wait(scaledTime(POPUP_DURATION_MS));
    hidePopup();
    await wait(POPUP_FADE_MS);

    // 4. Light up the winners, and zoom back out to the board.
    showOutcome = true;
    render();
    highlightWinners(number, betKeys);
    if (!settings.quickSpin) {
      const pan = scaledTime(PAN_DURATION_MS);
      setCamera("board", pan);
      playWhoosh(pan);
      await wait(pan);
    }

    // 5. Show the winnings or losses, then reset the board after a few seconds.
    showRoundResult(record);
    scheduleResultReset();
  } finally {
    // `finally` runs even if something above throws an error, so the
    // controls can never get stuck disabled.
    isSpinning = false;
    setControlsDisabled(false);
  }
}

// The full show: the camera flies to the wheel, which spins until the
// ball lands. The wheel starts just before the camera arrives so the
// motion flows together. The sounds are scheduled to match the animation.
async function playCinematicSpin(number) {
  const pan = scaledTime(PAN_DURATION_MS);
  const spinTime = scaledTime(SPIN_DURATION_MS);

  setCamera("wheel", pan);
  playWhoosh(pan);
  await wait(pan * 0.7);

  playSpinSounds(spinTime, BALL_LAND_AT);
  await animateWheel(number, spinTime);
  await wait(500);
}

// Quick spin: the camera stays on the table. The wheel still spins (off
// screen) so it's in the right place next time you watch it.
async function playQuickSpin(number) {
  const spinTime = scaledTime(QUICK_SPIN_MS);
  showMessage("No more bets! The ball is rolling...");
  playSpinSounds(spinTime, BALL_LAND_AT);
  await animateWheel(number, spinTime);
  await wait(200);
}

// Works out the result of every bet, updates the balance and history, and
// clears the bets for the next round. Returns a record of the round.
function settleRound(number) {
  const color = getColor(number);

  const betResults = state.bets.map((bet) => {
    const won = isWinningBet(bet, number);
    // A winning bet returns the original stake plus the winnings.
    const returned = getPayout(bet, number);
    return { type: bet.type, value: bet.value, amount: bet.amount, won, returned };
  });

  const totalBet = betResults.reduce((sum, b) => sum + b.amount, 0);
  const totalReturned = betResults.reduce((sum, b) => sum + b.returned, 0);

  state.balance += totalReturned;
  state.round += 1;
  state.bets = [];

  const record = {
    round: state.round,
    number,
    color,
    bets: betResults,
    totalBet,
    totalReturned,
    net: totalReturned - totalBet,
    balanceAfter: state.balance,
    time: new Date().toISOString(),
  };

  state.history.unshift(record);
  state.history = state.history.slice(0, MAX_HISTORY);

  return record;
}

// Shows the winnings or losses (round summary, top bar, sound).
function showRoundResult(record) {
  renderLastResult(record);
  const { net, totalBet, totalReturned } = record;

  // [message, message style, sound]
  const [text, type, playSound] =
    net > 0 ? [`You won ${formatMoney(net)}!`, "win", () => playWin(net >= totalBet * 5)] // big fanfare for a 5x+ win
    : net === 0 ? ["You broke even.", "info", playNeutral]
    : totalReturned > 0 ? [`Returned ${formatMoney(totalReturned)} of ${formatMoney(totalBet)} – net -${formatMoney(-net)}`, "loss", playNeutral]
    : [`No winning bets – you lost ${formatMoney(totalBet)}.`, "loss", playLoss];
  playSound();

  summaryEl.textContent = text;
  summaryEl.dataset.type = type;
  summaryEl.classList.add("show");

  if (state.balance < MIN_BET) {
    showMessage("You're out of money! Click \"Reset\" to start over.", "error");
  } else {
    showMessage(`${text} Place your next bets.`, type);
  }
}

// After a round, leave the winning bets lit for RESULT_DISPLAY_MS, then fade
// the chips off the board and reset it for the next round.
function scheduleResultReset() {
  resultTimer = setTimeout(() => {
    fadeOutBoard(CLEAR_FADE_MS); // the 3D chips shrink away and the glow fades
    if (lastRound && lastRound.bets.length > 0) playChipSlide(); // dealer sweeps the table
    resultTimer = setTimeout(() => {
      clearResults();
      render();
    }, CLEAR_FADE_MS);
  }, RESULT_DISPLAY_MS);
}

// Removes the previous round's chips, glow and summary from the board.
function clearResults() {
  clearTimeout(resultTimer);
  resultTimer = null;
  lastRound = null;
  showOutcome = false;
  clearHighlights();
  summaryEl.classList.remove("show");
}
