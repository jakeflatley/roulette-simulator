"use strict";

/* =========================================================
   UI / FLYING CHIPS – HTML chips that float above the page while being
   dragged, or fly between the chip rack and the 3D table
   Uses: config/game.js, config/timing.js, core/state.js (chipPage),
         ui/dom.js, ui/chip-rack.js (setChipFace),
         scene/animation.js (easeInOutCubic)
   ========================================================= */

// Center point of an element on the screen.
function getCenter(element) {
  const rect = element.getBoundingClientRect();
  return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
}

// CSS transform that centers a floating chip on a point. A different
// scaleY squashes it into an oval, the way a flat chip on the tilted
// table looks from the camera. `turn` spins it (in degrees).
// (CSS applies transforms right to left: spin, then squash, then move –
// so the oval stays level while the chip spins inside it.)
function chipTransform(point, scaleX, scaleY = scaleX, turn = 0) {
  return `translate(${point.x}px, ${point.y}px) translate(-50%, -50%) scale(${scaleX}, ${scaleY}) rotate(${turn}deg)`;
}

// Width of a floating chip in pixels (the --chip-size CSS variable).
function getChipSizePx() {
  return parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--chip-size")) || 64;
}

// Turns a chip's on-screen shape { x, y, width, height } (from
// table/picking.js) into a point plus the scale a floating chip needs to
// match it.
function toChipScale(shape) {
  const size = getChipSizePx();
  return { x: shape.x, y: shape.y, sx: shape.width / size, sy: shape.height / size };
}

// A chip that floats above everything (used while dragging and flying).
function createFloatingChip(value) {
  const chip = document.createElement("span");
  chip.className = "chip floating-chip";
  setChipFace(chip, value, value);
  document.body.appendChild(chip);
  return chip;
}

// Where flights to/from the rack start and end: the chip itself, or the
// arrow button if that chip is on the page that's currently hidden.
// (The All In chip is on the last page.)
function getRackChipCenter(value) {
  const page = value === ALL_IN
    ? CHIP_PAGES.length - 1
    : CHIP_PAGES.findIndex((values) => values.includes(value));
  if (page !== chipPage) return getCenter(chipArrowBtn);
  if (value === ALL_IN) return getCenter(allInChipEl);
  if (page !== chipPage) return getCenter(chipArrowBtn);
  return getCenter(chipsEl.querySelector(`.chip[data-chip="${value}"]`));
}

// Animates a chip along a curved path, like a toss, then removes it.
// from / to: { x, y } screen points with optional sx / sy (scale, default 1).
// Options:
//   arc      – how many pixels the path bows upward
//   spin     – degrees the chip turns on the way (360 = one full turn,
//              so it lands facing the same way it started)
//   duration – milliseconds
//   fadeOut  – fade away on the way (chips returning to the rack)
//   onLand   – runs when the chip arrives (e.g. hand over to the 3D chip)
// Uses the Web Animations API (element.animate), which is like a CSS
// animation you can start from JavaScript.
function flyChip(value, from, to, { arc = 50, spin = 0, duration = CHIP_FLIGHT_MS, fadeOut = false, onLand = null } = {}) {
  const chip = createFloatingChip(value);
  const fromSx = from.sx ?? 1;
  const fromSy = from.sy ?? fromSx;
  const toSx = to.sx ?? 1;
  const toSy = to.sy ?? toSx;

  // A curve (quadratic Bézier) that bends through a point above the
  // middle of the path. We sample it into keyframes so the motion is a
  // smooth arc rather than a straight line.
  const control = { x: (from.x + to.x) / 2, y: Math.min(from.y, to.y) - arc };
  const frames = [];
  const steps = 20;
  for (let i = 0; i <= steps; i++) {
    const t = easeInOutCubic(i / steps); // slow start, slow finish
    const u = 1 - t;
    const point = {
      x: u * u * from.x + 2 * u * t * control.x + t * t * to.x,
      y: u * u * from.y + 2 * u * t * control.y + t * t * to.y,
    };
    frames.push({
      transform: chipTransform(point, fromSx + (toSx - fromSx) * t, fromSy + (toSy - fromSy) * t, spin * t),
      opacity: fadeOut ? 1 - t * t : 1,
    });
  }

  const flight = chip.animate(frames, { duration, easing: "linear", fill: "forwards" });
  flight.onfinish = () => {
    chip.remove();
    if (onLand) onLand();
  };
}
