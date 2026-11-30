"use strict";

/* =========================================================
   INPUT / KEYBOARD – shortcuts
     Space      spin
     Ctrl+Z     undo (Cmd+Z on a Mac)
     ?          how to play
     Esc        close any open panel
   Uses: ui/side-panel.js, ui/settings-panel.js, ui/help.js,
         game/round.js (spin), input/buttons.js (undoWithAnimation)
   ========================================================= */

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeSidePanel();
    toggleSettingsPanel(false);
    closeHelp();
    return;
  }

  // Don't take over keys while a slider or checkbox is being used.
  if (event.target.closest("input, select, textarea")) return;

  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "z") {
    event.preventDefault(); // stop the browser's own undo
    undoWithAnimation();
    return;
  }

  if (event.key === "?") {
    openHelp();
    return;
  }

  // Space spins – but only when nothing else is focused, because Space
  // also presses whichever button or chip has focus.
  const nothingFocused = event.target === document.body || event.target === sceneCanvas;
  if (event.key === " " && nothingFocused && !isHelpOpen()) {
    event.preventDefault(); // stop the page from scrolling
    spin();
  }
});
