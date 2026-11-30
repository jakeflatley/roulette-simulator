"use strict";

/* =========================================================
   UI / RENDER – redraws everything from the current state.
   Called after anything changes (a bet placed, a round finished, ...).
   Uses: core/state.js, ui/hud.js, ui/chip-rack.js, ui/side-panel.js,
         ui/results-strip.js, ui/stats-panel.js, table/chip-stacks.js (syncChipStacks)
   ========================================================= */

function render() {
  renderSpinButton();
  renderBetButtons();
  renderBalance();
  renderPotentialWin();
  renderChipRack();
  renderBoardChips();
  renderBets();
  renderHistory();
  renderResultsStrip();
  renderStats();
}

// Puts a 3D chip stack on the table for every bet. Between rounds, the last
// round's chips stay where they were (with a gold glow on the winners).
function renderBoardChips() {
  const showingLastRound = state.bets.length === 0 && lastRound !== null;
  const bets = showingLastRound ? lastRound.bets : state.bets;

  syncChipStacks(bets, {
    outcome: showingLastRound && showOutcome,
    justPlaced: showingLastRound ? new Set() : justPlacedKeys,
  });

  justPlacedKeys = new Set(); // only animate them once
}
