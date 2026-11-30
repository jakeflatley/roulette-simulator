"use strict";

/* =========================================================
   AUDIO / CHIP SOUNDS – clay chips clacking, sliding and stacking
   Uses: audio/audio-engine.js
   ========================================================= */

// One clay chip hitting another: a sharp click, a short "ring", and a thump.
function playChipClack(time, volume = 1, pan = 0) {
  if (!canPlay()) return;
  const t = time ?? audio.currentTime;
  const pitch = 0.85 + Math.random() * 0.3; // each clack a little different

  noiseBurst({ time: t, duration: 0.03, volume: 0.6 * volume, frequency: 4200 * pitch, q: 2.5, pan });
  tone({ time: t, frequency: 2100 * pitch, duration: 0.05, volume: 0.12 * volume, type: "triangle", pan });
  noiseBurst({ time: t, duration: 0.04, volume: 0.35 * volume, type: "lowpass", frequency: 400, pan });
}

// Chip landing on the table: a clack, then a smaller one as it settles.
function playChipPlace(pan = 0) {
  if (!canPlay()) return;
  const now = audio.currentTime;
  playChipClack(now, 1, pan);
  playChipClack(now + 0.045, 0.35, pan);
}

// Choosing a chip in the rack: a light tap.
function playChipSelect() {
  if (!canPlay()) return;
  playChipClack(audio.currentTime, 0.45, -0.3);
}

// Picking a chip up to drag it: a soft slide off the stack.
function playChipPickup() {
  if (!canPlay()) return;
  noiseBurst({ duration: 0.09, volume: 0.15, type: "highpass", frequency: 2500, pan: -0.3 });
  playChipClack(audio.currentTime, 0.3, -0.3);
}

// Chip sliding across the felt (taken back or returned to the rack).
function playChipSlide(pan = 0) {
  if (!canPlay()) return;
  noiseBurst({ duration: 0.16, volume: 0.22, frequency: 1800, q: 0.7, pan });
}

// Lots of chips at once, e.g. clearing the table or a payout.
function playChipCascade(count = 6, spread = 0.35, volume = 0.7) {
  if (!canPlay()) return;
  const now = audio.currentTime;
  for (let i = 0; i < count; i++) {
    const pan = (Math.random() * 2 - 1) * 0.5;
    playChipClack(now + Math.random() * spread, volume * (0.5 + Math.random() * 0.5), pan);
  }
}
