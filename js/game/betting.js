"use strict";

/* =========================================================
   GAME / BETTING – picking chips, placing and removing bets, Undo,
   Rebet, Double, clearing the table and resetting the game
   Uses: config/game.js, core/rules.js, core/state.js, core/storage.js,
         ui/messages.js, ui/hud.js, ui/chip-rack.js, ui/render.js,
         audio/*, game/round.js (clearResults)
   ========================================================= */

/* ---------- helpers ---------- */

// Only the chip values on screen are allowed as a single wager.
function isValidWager(amount) {
  return CHIP_VALUES.includes(amount);
}

function getTotalBet() {
  return state.bets.reduce((sum, bet) => sum + bet.amount, 0);
}

// Adds money to a bet (creating it if needed) and takes it from the balance.
// No checks or messages – the functions below do those first.
function addToBet(type, value, amount) {
  const key = getBetKey(type, value);
  const existing = state.bets.find((bet) => bet.key === key);
  if (existing) {
    existing.amount += amount;
  } else {
    state.bets.push({ key, type, value, amount });
  }
  state.balance -= amount;
  justPlacedKeys.add(key); // render() drops this chip onto the table
  return key;
}

// Takes money off a bet (removing it when it reaches $0) and refunds it.
function takeFromBet(key, amount) {
  const index = state.bets.findIndex((bet) => bet.key === key);
  if (index === -1) return;
  const bet = state.bets[index];
  const taken = Math.min(amount, bet.amount);
  bet.amount -= taken;
  state.balance += taken;
  if (bet.amount <= 0) state.bets.splice(index, 1);
}

// Saves, redraws and shows a message – the end of every betting action.
function finishBetChange(message) {
  saveState();
  render();
  showMessage(message);
}

/* ---------- choosing a chip ---------- */

function selectChip(value) {
  if (isSpinning || (value !== ALL_IN && !isValidWager(value))) return;
  if (value !== selectedChip) playChipSelect();
  selectedChip = value;
  renderChipRack();
}

/* ---------- placing & removing ---------- */

// `chip` is a chip value, or ALL_IN to bet the whole balance.
// Returns the amount placed, or 0 if the bet wasn't allowed. (The input
// code uses this to decide whether, and which chip, to animate onto the table.)
function placeBet(type, value, chip = selectedChip) {
  if (isSpinning) return 0;

  const allIn = chip === ALL_IN;
  const amount = allIn ? state.balance : chip;

  if (allIn && amount < MIN_BET) return showError("You have nothing left to go all in with.");
  if (!allIn && !isValidWager(amount)) return showError("Please pick a chip first.");
  if (amount > state.balance) {
    return showError(`Insufficient balance. You have ${formatMoney(state.balance)} left – pick a smaller chip.`);
  }

  // If the last round is still on the board, clear it first.
  clearResults();

  // The wager is taken out of the balance as soon as it's placed, so the
  // player can never bet more than they have across multiple bets.
  const key = addToBet(type, value, amount);
  undoStack.push({ kind: "place", key, amount });

  if (allIn) playChipCascade(8, 0.35); // a whole stack pushed forward
  finishBetChange(`${allIn ? "All in!" : "Placed"} ${formatMoney(amount)} on ${describeBet({ type, value })}.`);
  return amount;
}

function removeBet(key) {
  if (isSpinning) return;

  const bet = state.bets.find((b) => b.key === key);
  if (!bet) return;

  const removed = { ...bet }; // a copy: takeFromBet sets bet.amount to 0
  undoStack.push({ kind: "remove", bet: removed });
  takeFromBet(key, removed.amount);
  playChipSlide();
  finishBetChange(`Removed bet on ${describeBet(removed)}. ${formatMoney(removed.amount)} returned.`);
}

// Returns true if any bets were cleared (the input code then flies the chips back).
function clearBets() {
  if (isSpinning) return false;
  if (state.bets.length === 0) {
    clearResults();
    render();
    showMessage("There are no bets to clear.");
    return false;
  }

  const refund = getTotalBet();
  undoStack.push({ kind: "clear", bets: state.bets.map((bet) => ({ ...bet })) });
  state.balance += refund;
  state.bets = [];

  finishBetChange(`All bets cleared. ${formatMoney(refund)} returned.`);
  return true;
}

/* ---------- Undo ---------- */

function canUndo() {
  return !isSpinning && undoStack.length > 0;
}

// Takes back the most recent betting action. Returns what was undone, so
// the input code can animate the chips (or null if there was nothing).
function undoLastAction() {
  if (!canUndo()) return null;
  const action = undoStack.pop();

  if (action.kind === "place") {
    takeFromBet(action.key, action.amount);
  } else if (action.kind === "batch") {
    action.items.forEach((item) => takeFromBet(item.key, item.amount));
  } else {
    // "remove" or "clear": put the bets back on the table
    const bets = action.kind === "remove" ? [action.bet] : action.bets;
    bets.forEach((bet) => {
      if (bet.amount <= state.balance) addToBet(bet.type, bet.value, bet.amount);
    });
  }

  playChipSlide();
  finishBetChange("Undone.");
  return action;
}

/* ---------- Rebet & Double ---------- */

// The bets from the most recent round, for Rebet.
function getLastRoundBets() {
  return state.history.length > 0 ? state.history[0].bets : [];
}

// Rebet: only when the table is empty and there was a previous round.
function canRebet() {
  return !isSpinning && state.bets.length === 0 && getLastRoundBets().length > 0;
}

// Double: only when there are bets on the table.
function canDouble() {
  return !isSpinning && state.bets.length > 0;
}

// Places last round's bets again. Returns the placed items [{ key, amount }].
function rebet() {
  if (!canRebet()) return [];
  return placeBatch(getLastRoundBets(), "Rebet");
}

// Puts the same amount again on every bet, doubling it.
function doubleBets() {
  if (!canDouble()) return [];
  return placeBatch(state.bets, "Doubled");
}

// Places several bets at once – all of them, or none if the money isn't there.
function placeBatch(bets, label) {
  const total = bets.reduce((sum, bet) => sum + bet.amount, 0);
  if (total > state.balance) {
    showError(`${label} needs ${formatMoney(total)}, but you only have ${formatMoney(state.balance)}.`);
    return [];
  }

  clearResults();
  // Copy first: when doubling, `bets` is state.bets, which addToBet changes.
  const items = bets
    .map((bet) => ({ type: bet.type, value: bet.value, amount: bet.amount }))
    .map((bet) => ({ key: addToBet(bet.type, bet.value, bet.amount), amount: bet.amount }));
  undoStack.push({ kind: "batch", items });

  finishBetChange(`${label}: ${formatMoney(total)} placed.`);
  return items;
}

/* ---------- reset ---------- */

function resetGame() {
  if (isSpinning) return;
  if (!confirm(`Reset the game? Your balance will go back to ${formatMoney(STARTING_BALANCE)} and history will be erased.`)) return;

  state = createNewState();
  undoStack = [];
  clearResults();
  playChipCascade(10, 0.5); // a fresh stack of chips
  saveState();
  render();
  renderLastResult(null);
  showMessage("Game reset. Place your bets!");
}
