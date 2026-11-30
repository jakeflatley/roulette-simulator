"use strict";

/* =========================================================
   SCENE / ANIMATION – easing curves and tween(), the helper every
   3D animation uses (camera moves, chips dropping, the board fading)
   Uses: scene/scene.js (renderer3d, onFrame)
   ========================================================= */

// Easing curves turn steady progress (0 → 1) into natural-looking motion.

// Slow start, fast middle, slow finish.
function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

// Starts fast and slows down smoothly, like a spinning wheel.
function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

// Animates something over `durationMs`. `update(easedT, rawT)` is called
// every frame with progress from 0 to 1. Returns a promise for the end.
function tween(durationMs, update, easing = easeInOutCubic) {
  return new Promise((resolve) => {
    if (!renderer3d || durationMs <= 0) {
      update(1, 1);
      resolve();
      return;
    }
    const start = performance.now();
    const stop = onFrame((now) => {
      const t = Math.min(Math.max((now - start) / durationMs, 0), 1);
      update(easing(t), t);
      if (t >= 1) {
        stop();
        resolve();
      }
    });
  });
}
