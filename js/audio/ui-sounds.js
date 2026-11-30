"use strict";

/* =========================================================
   AUDIO / UI SOUNDS – buttons, camera moves and round results
   Uses: audio/audio-engine.js, audio/chip-sounds.js (playChipCascade)
   ========================================================= */

/* ---------- interface ---------- */

// "Not allowed" buzz, e.g. not enough money.
function playError() {
  if (!canPlay()) return;
  const now = audio.currentTime;
  tone({ time: now, frequency: 150, duration: 0.14, volume: 0.06, type: "square" });
  tone({ time: now + 0.12, frequency: 115, duration: 0.18, volume: 0.06, type: "square" });
}

// Small click for minor buttons (chip-page arrow, panel).
function playTick() {
  if (!canPlay()) return;
  noiseBurst({ duration: 0.02, volume: 0.25, frequency: 3500, q: 3 });
}

// Pressing Spin: a deep "thunk".
function playSpinPress() {
  if (!canPlay()) return;
  const now = audio.currentTime;
  tone({ time: now, frequency: 110, duration: 0.25, volume: 0.35 });
  noiseBurst({ time: now, duration: 0.05, volume: 0.3, type: "lowpass", frequency: 700 });
}

// The camera moving: a swish of air that rises and falls.
function playWhoosh(durationMs) {
  if (!canPlay()) return;
  const now = audio.currentTime;
  const d = durationMs / 1000;

  const source = makeNoiseSource();
  const filter = audio.createBiquadFilter();
  filter.type = "bandpass";
  filter.Q.value = 0.8;
  filter.frequency.setValueAtTime(300, now);
  filter.frequency.exponentialRampToValueAtTime(1600, now + d * 0.5);
  filter.frequency.exponentialRampToValueAtTime(350, now + d);

  const gain = audio.createGain();
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.16, now + d * 0.45);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + d);

  source.connect(filter).connect(gain);
  output(gain);
  source.start(now);
  source.stop(now + d + 0.05);
}

/* ---------- results ---------- */

// Winning number revealed: a bright chime with a shimmer.
function playReveal() {
  if (!canPlay()) return;
  const now = audio.currentTime;
  [880, 1320, 1760].forEach((frequency, i) => {
    tone({ time: now + i * 0.04, frequency, duration: 1.4, volume: 0.1, attack: 0.01 });
  });
  noiseBurst({ time: now, duration: 0.7, volume: 0.05, type: "highpass", frequency: 6000 });
}

// Player won: a rising arpeggio, then chips being paid out.
// `big` adds an extra high note and more chips.
function playWin(big = false) {
  if (!canPlay()) return;
  const now = audio.currentTime;
  const notes = big ? [523, 659, 784, 1047, 1319] : [523, 659, 784, 1047]; // C E G C (E)
  notes.forEach((frequency, i) => {
    tone({ time: now + i * 0.09, frequency, duration: 0.6, volume: 0.12, type: "triangle", attack: 0.01 });
  });
  setTimeout(() => playChipCascade(big ? 14 : 7, 0.6, 0.6), 350);
}

// Player lost: two soft falling notes.
function playLoss() {
  if (!canPlay()) return;
  const now = audio.currentTime;
  tone({ time: now, frequency: 392, duration: 0.5, volume: 0.1, attack: 0.02 });
  tone({ time: now + 0.22, frequency: 311, duration: 0.8, volume: 0.1, attack: 0.02 });
}

// Got some money back but not a profit: one neutral note.
function playNeutral() {
  if (!canPlay()) return;
  tone({ frequency: 523, duration: 0.6, volume: 0.09, attack: 0.02 });
}
