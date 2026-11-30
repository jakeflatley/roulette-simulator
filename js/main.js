"use strict";

/* =========================================================
   MAIN – starts the game. Loaded last, after every other file.
   ========================================================= */

function init() {
  // Share the pop-up's fade time with the CSS so the two never drift apart.
  document.documentElement.style.setProperty("--popup-fade", `${POPUP_FADE_MS}ms`);

  const has3D = setupScene(); // builds the table and the wheel
  setCamera("board", 0);      // start on the board, no camera move
  buildChipRack();
  buildHelpTable();
  buildTableStyleOptions();
  renderSoundButton();
  renderSettingsPanel();
  render();
  renderLastResult(state.history[0] || null);
  openHelpOnFirstVisit();

  if (!has3D) {
    showMessage("The 3D table couldn't load. Your browser or graphics card may not support WebGL.", "error");
  } else if (state.bets.length > 0) {
    showMessage("Your bets from last time have been restored.");
  } else if (state.balance < MIN_BET) {
    showMessage("You're out of money! Click \"Reset\" to start over.", "error");
  } else {
    showMessage("Pick a chip, then click or drag it onto the board.");
  }
}

init();
