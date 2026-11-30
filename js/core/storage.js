"use strict";

/* =========================================================
   CORE / STORAGE – saving and loading in the browser (localStorage), so
   the game, settings and preferences survive a page refresh
   Uses: config/game.js, core/state.js (state)
   ========================================================= */

/* ---------- safe reading & writing (used by every saved thing) ---------- */

// Storage can be blocked (e.g. private browsing) and saved data can be
// corrupted, so these never throw. The game still works without storage;
// it just won't remember anything after a refresh.
function readSaved(key) {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch (error) {
    return null;
  }
}

function writeSaved(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    // Not saved – see above.
  }
}

/* ---------- the game ---------- */

function createNewState() {
  return {
    balance: STARTING_BALANCE,
    bets: [],     // [{ key, type, value, amount }]
    history: [],  // newest round first
    round: 0,
  };
}

// Load the saved game, falling back to a fresh one if it's missing or
// looks corrupted.
function loadState() {
  const saved = readSaved(STORAGE_KEY);
  const valid =
    saved &&
    Number.isFinite(saved.balance) && saved.balance >= 0 &&
    Array.isArray(saved.bets) &&
    Array.isArray(saved.history) &&
    Number.isInteger(saved.round);
  return valid ? saved : createNewState();
}

function saveState() {
  writeSaved(STORAGE_KEY, state);
}
