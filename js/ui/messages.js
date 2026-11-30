"use strict";

/* =========================================================
   UI / MESSAGES – the status line in the top bar
   Uses: ui/dom.js, audio/ui-sounds.js (playError)
   ========================================================= */

function showMessage(text, type = "info") {
  messageEl.textContent = text;
  messageEl.dataset.type = type; // "info" | "error" | "win" | "loss" – styled in CSS
}

// Something the player tried isn't allowed: show why, with the error buzz.
// Returns 0, so a function can refuse with `return showError("...")`.
function showError(text) {
  showMessage(text, "error");
  playError();
  return 0;
}
