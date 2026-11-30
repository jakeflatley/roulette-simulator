"use strict";

/* =========================================================
   CORE / STATE – everything about the game that changes while playing
   Uses: config/game.js, core/storage.js (loadState)
   (The wheel's own animation values live in wheel/wheel-animation.js.)
   ========================================================= */

// --- Saved between visits (see core/storage.js) ---
let state = loadState(); // { balance, bets, history, round }

// --- Only for this visit (not saved) ---
let isSpinning = false;
let selectedChip = DEFAULT_CHIP; // the chip the player has picked
let chipPage = 0;                // which page of CHIP_PAGES the rack shows
let justPlacedKeys = new Set();  // bets that were just placed, so their chips can animate in

// Every betting action this round, newest last, so Undo can take them back.
// { kind: "place", key, amount }    one chip placed
// { kind: "batch", items }          Rebet / Double (several at once)
// { kind: "remove", bet }           a bet taken off with right-click
// { kind: "clear", bets }           the Clear button
let undoStack = [];

// The last spin's results. Kept so its chips stay on the board, glowing or
// not, for a few seconds after the round ends.
let lastRound = null;
let showOutcome = false; // true once the winning areas are highlighted
let resultTimer = null;  // timer that clears the board after RESULT_DISPLAY_MS
