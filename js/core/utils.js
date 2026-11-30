"use strict";

/* =========================================================
   CORE / UTILS – small general-purpose helpers
   ========================================================= */

// Returns a promise that finishes after `ms` milliseconds.
// Lets spin() pause between steps with `await wait(1000)`.
function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// An amount of money for display: 1234 -> "$1,234".
function formatMoney(amount) {
  return `$${amount.toLocaleString()}`;
}
