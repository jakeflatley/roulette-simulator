"use strict";

/* =========================================================
   UI / CONTROLS – locking and unlocking the controls during a spin
   Uses: ui/dom.js
   ========================================================= */

function setControlsDisabled(disabled) {
  document
    .querySelectorAll("#bottom-bar button, #bet-list button, #reset-btn")
    .forEach((button) => { button.disabled = disabled; });

  // Chips are <div>s, which have no `disabled` property, so we mark them
  // instead. (The click/drag handlers also check isSpinning.)
  chipRackEl.querySelectorAll(".chip").forEach((chip) => {
    chip.setAttribute("aria-disabled", String(disabled));
  });

  // Unlocking turns every bottom-bar button on, but Undo / Rebet / Double
  // should only be on when they can actually do something.
  if (!disabled) renderBetButtons();
}
