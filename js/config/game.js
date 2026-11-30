"use strict";

/* =========================================================
   CONFIG / GAME – the money rules: balance, chips and payouts
   ========================================================= */

const STARTING_BALANCE = 1000;
const MIN_BET = 1;
const STORAGE_KEY = "roulette-simulator-state"; // where the game is saved in the browser
const MAX_HISTORY = 50; // most rounds kept in the history

// Chip denominations, in "pages". The rack shows one page at a time and the
// arrow next to it reveals the high-stakes page.
const CHIP_PAGES = [
  [1, 5, 25, 100, 500, 1000],    // standard
  [5000, 10000, 25000, 100000],  // high stakes
];
const CHIP_VALUES = CHIP_PAGES.flat(); // every chip in one list: [1, 5, ... 100000]
const DEFAULT_CHIP = 25;

// The special "All In" chip, which bets the whole balance on one spot.
// It's stored in selectedChip like a normal chip value, so it needs a
// value no real chip can have.
const ALL_IN = "all-in";

// Payout odds for each bet type ("35" means 35 to 1).
const PAYOUTS = {
  // Inside bets (on the numbers and the lines between them)
  straight: 35, // a single number
  split: 17,    // 2 numbers next to each other
  street: 11,   // a row of 3 numbers
  corner: 8,    // 4 numbers that meet at a corner
  topline: 6,   // 0, 00, 1, 2, 3
  sixline: 5,   // 2 rows of 3 numbers
  // Outside bets
  red: 1,
  black: 1,
  odd: 1,
  even: 1,
  low: 1,  // 1-18
  high: 1, // 19-36
  dozen: 2,
  column: 2,
};
