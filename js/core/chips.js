"use strict";

/* =========================================================
   CORE / CHIPS – chip maths shared by the HTML chips and the 3D chips
   Uses: config/game.js
   ========================================================= */

// Short label for an amount: 25 -> "25", 1500 -> "1.5K", 2000000 -> "2M".
function formatChipLabel(amount) {
  const short = (n) => (Number.isInteger(n) ? String(n) : n.toFixed(1));
  if (amount >= 1000000) return `${short(amount / 1000000)}M`;
  if (amount >= 1000) return `${short(amount / 1000)}K`;
  return String(amount);
}

// Which chip color to show for a stack: the biggest chip that fits in it.
function getChipDenomination(amount) {
  const fitting = CHIP_VALUES.filter((value) => value <= amount);
  return fitting.length > 0 ? fitting[fitting.length - 1] : CHIP_VALUES[0];
}
