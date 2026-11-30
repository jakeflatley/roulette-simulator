"use strict";

/* =========================================================
   INPUT / CHIP DRAG – dragging a chip from the rack onto the table.
   This uses pointer events instead of the browser's built-in drag and
   drop. Built-in dragging shows a grey box and won't let us change the
   cursor; doing it ourselves means a real chip follows the cursor, the
   cursor shows a grabbing hand, and it works on touch screens too.
   Uses: core/state.js, ui/dom.js, ui/flying-chips.js, game/betting.js,
         table/picking.js, table/highlights.js (setDragSpot),
         input/table-input.js (flyChipOntoSpot), audio/chip-sounds.js
   ========================================================= */

const DRAG_THRESHOLD_PX = 6; // how far the pointer must move before a press becomes a drag
const DRAG_SCALE = 0.7;      // dragged chip size (vs. the rack chip) when not over the table

// While a chip is pressed:
// { chipValue, startX, startY, ghost, point, spot, sx, sy, frame }
let drag = null;

// The bet spot under a point on the screen, or null. Checks that the 3D
// table is actually what's there (not the top bar or chip bar on top of it).
function getBoardSpotAt(x, y) {
  return document.elementFromPoint(x, y) === sceneCanvas ? getSpotAt(x, y) : null;
}

// Runs every frame while dragging. The chip follows the pointer exactly,
// but its size eases toward a target, so it shrinks smoothly:
//  - over a spot: the exact size and tilt it will have on the table
//  - anywhere else: DRAG_SCALE
function updateDragGhost() {
  if (!drag || !drag.ghost) return;

  let targetSx = DRAG_SCALE;
  let targetSy = DRAG_SCALE;
  if (drag.spot) {
    const landing = toChipScale(getChipLanding(drag.spot));
    targetSx = landing.sx;
    targetSy = landing.sy;
  }
  drag.sx += (targetSx - drag.sx) * 0.25;
  drag.sy += (targetSy - drag.sy) * 0.25;

  drag.ghost.style.transform = chipTransform(drag.point, drag.sx, drag.sy);
  drag.frame = requestAnimationFrame(updateDragGhost);
}

function endDrag() {
  if (drag) {
    cancelAnimationFrame(drag.frame);
    if (drag.ghost) drag.ghost.remove();
  }
  setDragSpot(null);
  hideBetTooltip();
  document.body.classList.remove("dragging");
  drag = null;
}

// 1. Press on a chip: get ready to drag (but it might just be a click).
// (Listens on the whole rack, so the All In chip can be dragged too.)
chipRackEl.addEventListener("pointerdown", (event) => {
  const chip = event.target.closest(".chip");
  if (!chip || isSpinning || event.button !== 0) return;

  drag = {
    chipValue: readChipValue(chip),
    startX: event.clientX,
    startY: event.clientY,
    ghost: null,
    point: { x: event.clientX, y: event.clientY },
    spot: null,
    sx: 1, // starts at full size and shrinks once dragging begins
    sy: 1,
    frame: null,
  };
  // Keep receiving pointer events even when the pointer leaves the chip.
  chip.setPointerCapture(event.pointerId);
});

// 2. Move: start dragging once the pointer has moved a little, then follow it.
chipRackEl.addEventListener("pointermove", (event) => {
  if (!drag) return;

  // Don't start dragging until the pointer has actually moved a little,
  // so a normal click still just selects the chip.
  if (!drag.ghost) {
    const distance = Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY);
    if (distance < DRAG_THRESHOLD_PX) return;

    selectChip(drag.chipValue);
    drag.ghost = createFloatingChip(drag.chipValue);
    document.body.classList.add("dragging"); // CSS shows the grabbing-hand cursor
    playChipPickup();
    drag.frame = requestAnimationFrame(updateDragGhost);
  }

  drag.point = { x: event.clientX, y: event.clientY };
  drag.ghost.style.transform = chipTransform(drag.point, drag.sx, drag.sy);
  drag.spot = getBoardSpotAt(drag.point.x, drag.point.y);
  setDragSpot(drag.spot); // glows gold on the table
  if (drag.spot) {
    showBetTooltip(drag.spot, drag.point.x, drag.point.y, drag.chipValue);
  } else {
    hideBetTooltip();
  }
});

// 3. Release: place the bet, or send the chip back to the rack.
chipRackEl.addEventListener("pointerup", (event) => {
  if (!drag) return;

  // Never moved far enough: it was a click, which the click handler handles.
  if (!drag.ghost) {
    drag = null;
    return;
  }

  const chipValue = drag.chipValue;
  // Where the dragged chip is right now, and its current size
  const from = { x: event.clientX, y: event.clientY, sx: drag.sx, sy: drag.sy };
  const spot = getBoardSpotAt(from.x, from.y);
  endDrag();

  const placed = spot ? placeBet(spot.type, spot.value, chipValue) : 0;
  if (placed) {
    // The chip is already about the right size, so this is a short glide
    // to the spot's center before the 3D chip drops onto the stack.
    // (A dragged All In chip turns into the chip its amount shows as.)
    flyChipOntoSpot(getChipDenomination(placed), from, spot, { arc: 10, duration: 160 });
    return;
  }

  // Dropped off the table (or the bet wasn't allowed): back to the rack.
  playChipSlide(screenPan(from.x));
  flyChip(chipValue, from, getRackChipCenter(chipValue), { arc: 30, fadeOut: true });
});

chipRackEl.addEventListener("pointercancel", endDrag);
