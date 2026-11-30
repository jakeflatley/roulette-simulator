"use strict";

/* =========================================================
   UI / RESULTS STRIP – the column of recent winning numbers on the left
   of the screen, newest at the top (like the display board at a real
   roulette table)
   Uses: core/state.js, core/rules.js (getColor, formatNumber), ui/dom.js
   ========================================================= */

const STRIP_LENGTH = 12; // how many recent numbers to show

function renderResultsStrip() {
  resultsStripEl.innerHTML = "";
  state.history.slice(0, STRIP_LENGTH).forEach((record) => {
    resultsStripEl.appendChild(makePocketBadge(record.number, "li"));
  });
}

// A small colored circle with a number in it, like a pocket on the wheel.
// Also used by the hot and cold numbers (ui/stats-panel.js).
function makePocketBadge(number, tag = "span") {
  const badge = document.createElement(tag);
  const color = getColor(number);
  badge.className = "pocket";
  badge.dataset.color = color; // red / black / green in CSS
  badge.textContent = formatNumber(number);
  badge.setAttribute("aria-label", `${formatNumber(number)} ${color}`);
  return badge;
}
