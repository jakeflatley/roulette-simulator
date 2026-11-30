"use strict";

/* =========================================================
   UI / HELP – the "How to Play" guide. Opens by itself on the first
   visit, and from the "?" button.
   Its payout table is built from PAYOUTS (config/game.js), so it can
   never disagree with what the game actually pays.
   Uses: config/game.js, ui/dom.js
   ========================================================= */

const HELP_SEEN_KEY = "roulette-simulator-help-seen";

// Every bet type, in the order shown in the guide.
const BET_GUIDE = [
  { type: "straight", name: "Straight", where: "On a number", covers: "1 number" },
  { type: "split",    name: "Split",    where: "On the line between 2 numbers", covers: "2 numbers" },
  { type: "street",   name: "Street",   where: "On the near edge of a column of 3", covers: "3 numbers" },
  { type: "corner",   name: "Corner",   where: "Where 4 numbers meet", covers: "4 numbers" },
  { type: "topline",  name: "Top Line", where: "Corner of 0 and 1", covers: "0, 00, 1, 2, 3" },
  { type: "sixline",  name: "Six Line", where: "Near edge, between 2 columns", covers: "6 numbers" },
  { type: "column",   name: "Column",   where: "\"2 to 1\" at the end of a row", covers: "12 numbers" },
  { type: "dozen",    name: "Dozen",    where: "1st 12 / 2nd 12 / 3rd 12", covers: "12 numbers" },
  { type: "red",      name: "Red / Black", where: "The diamonds", covers: "18 numbers" },
  { type: "even",     name: "Even / Odd",  where: "EVEN / ODD", covers: "18 numbers" },
  { type: "low",      name: "Low / High",  where: "1 - 18 / 19 - 36", covers: "18 numbers" },
];

// Fills in the payout table (once, at startup).
function buildHelpTable() {
  BET_GUIDE.forEach((row) => {
    helpBetTableBody.appendChild(makeTableRow([row.name, row.where, row.covers, `${PAYOUTS[row.type]} to 1`]));
  });
}

function isHelpOpen() {
  return helpOverlayEl.classList.contains("open");
}

function openHelp() {
  helpOverlayEl.classList.add("open");
  helpDoneBtn.focus();
}

function closeHelp() {
  if (!isHelpOpen()) return;
  helpOverlayEl.classList.remove("open");
  writeSaved(HELP_SEEN_KEY, true);
}

// Shows the guide automatically the very first time someone plays.
function openHelpOnFirstVisit() {
  if (readSaved(HELP_SEEN_KEY) !== true) openHelp();
}
