"use strict";

/* =========================================================
   INPUT / CHIP RACK – choosing a chip (mouse or keyboard) and the
   arrow that shows the high-stakes chips
   Uses: config/game.js, core/state.js, ui/dom.js, ui/chip-rack.js,
         game/betting.js (selectChip), audio/chip-sounds.js
   ========================================================= */

// Listens on the whole rack, so the All In chip (outside the pages) works too.
chipRackEl.addEventListener("click", (event) => {
  const chip = event.target.closest(".chip");
  if (chip) selectChip(readChipValue(chip));
});

// Enter or Space selects the focused chip, like a button.
chipRackEl.addEventListener("keydown", (event) => {
  if (event.key !== "Enter" && event.key !== " ") return;
  const chip = event.target.closest(".chip");
  if (!chip) return;
  event.preventDefault();
  selectChip(readChipValue(chip));
});

// Arrow next to the rack: slide to the next page of chips.
chipArrowBtn.addEventListener("click", () => {
  chipPage = (chipPage + 1) % CHIP_PAGES.length;
  renderChipRack();
  playChipSlide(-0.4);
});
