"use strict";

/* =========================================================
   CONFIG / WHEEL LAYOUT – the numbers on an American roulette wheel
   ========================================================= */

// The 18 red numbers. 0 and 00 are green, everything else is black.
const RED_NUMBERS = new Set([
  1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36,
]);

// "00" isn't a real number, so inside the code we store it as 37 and only
// show it as "00" on screen (see formatNumber in core/rules.js).
const DOUBLE_ZERO = 37;

// The order the pockets appear around an American (double-zero) wheel.
const WHEEL_ORDER = [
  0, 28, 9, 26, 30, 11, 7, 20, 32, 17, 5, 22, 34, 15, 3, 24, 36, 13, 1,
  DOUBLE_ZERO, 27, 10, 25, 29, 12, 8, 19, 31, 18, 6, 21, 33, 16, 4, 23, 35, 14, 2,
];
