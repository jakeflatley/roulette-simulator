"use strict";

/* =========================================================
   INPUT / TABLE – clicking, hovering and right-clicking the 3D table.
   The table is drawn on a canvas, so there are no buttons to click.
   Instead getSpotAt() (table/picking.js) works out which bet spot is
   under the mouse by shooting a ray from the camera onto the table.
   Uses: core/state.js, ui/dom.js, ui/flying-chips.js, game/betting.js,
         table/picking.js, table/highlights.js, table/chip-stacks.js,
         input/chip-drag.js (drag), audio/*
   ========================================================= */

// Click a spot: place the selected chip, which flies there from the rack.
sceneCanvas.addEventListener("click", (event) => {
  if (isSpinning) return;
  const spot = getSpotAt(event.clientX, event.clientY);
  if (!spot) return;

  const chip = selectedChip;
  const placed = placeBet(spot.type, spot.value, chip);
  if (placed) {
    // Toss a chip from the rack. For All In, the chip that flies is the
    // one the 3D stack will show for that amount.
    flyChipOntoSpot(getChipDenomination(placed), getRackChipCenter(chip), spot, { arc: 70, spin: 360 });
    showBetTooltip(spot, event.clientX, event.clientY); // now shows "Your bet ..."
  }
});

// Flies a 2D chip to just above a spot. When it arrives, the 3D chip
// takes over and drops onto the stack, and the clack plays as it hits.
// Used for clicks, drags, Rebet, Double and Undo.
// options: as flyChip (arc, spin, duration).
function flyChipOntoSpot(value, from, spot, options = {}) {
  flyChip(value, from, toChipScale(getChipLanding(spot)), {
    ...options,
    onLand: () => landPlacedChip(spot.key).then(() => playChipPlace(screenPan(getSpotScreenCenter(spot).x))),
  });
}

// Hovering a spot lights it up, shows a pointing-hand cursor, and shows
// what the bet pays.
sceneCanvas.addEventListener("pointermove", (event) => {
  if (drag) return; // the drag code handles highlighting while dragging
  const spot = isSpinning ? null : getSpotAt(event.clientX, event.clientY);
  setHoverSpot(spot);
  sceneCanvas.style.cursor = spot ? "pointer" : "default";
  if (spot) {
    showBetTooltip(spot, event.clientX, event.clientY);
  } else {
    hideBetTooltip();
  }
});

sceneCanvas.addEventListener("pointerleave", () => {
  setHoverSpot(null);
  hideBetTooltip();
});

// Right-click a spot to take that bet back.
sceneCanvas.addEventListener("contextmenu", (event) => {
  event.preventDefault();
  const spot = getSpotAt(event.clientX, event.clientY);
  if (spot) removeBet(spot.key);
});
