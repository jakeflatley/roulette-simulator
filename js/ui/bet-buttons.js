"use strict";

/* =========================================================
   UI / BET BUTTONS – turning Undo, Rebet and Double on and off
   depending on what's possible right now
   Uses: ui/dom.js, game/betting.js (canUndo, canRebet, canDouble)
   ========================================================= */

function renderBetButtons() {
  undoBtn.disabled = !canUndo();
  rebetBtn.disabled = !canRebet();
  doubleBtn.disabled = !canDouble();
}
