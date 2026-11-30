"use strict";

/* =========================================================
   AUDIO / WHEEL SOUNDS – the wheel rumbling and the ball rolling,
   bouncing and settling into a pocket
   Uses: audio/audio-engine.js
   ========================================================= */

// The ball hitting a metal pocket divider: a bright "tick".
function playBallHit(time, volume = 0.5) {
  const pan = (Math.random() * 2 - 1) * 0.3;
  tone({ time, frequency: 2800 + Math.random() * 900, duration: 0.05, volume: 0.12 * volume, type: "triangle", pan });
  noiseBurst({ time, duration: 0.025, volume: 0.45 * volume, frequency: 5200, q: 3, pan });
}

// The whole spin, scheduled in advance to line up with animateWheel():
//   1. the wheel's low rumble, fading as it slows down
//   2. the ball rolling around the track, rattling and slowing
//   3. the ball bouncing and clattering into the pockets
//   4. the ball settling in its pocket
// `landAt` is the fraction of the spin when the ball lands (BALL_LAND_AT).
function playSpinSounds(durationMs, landAt) {
  if (!canPlay()) return;
  const t0 = audio.currentTime;
  const d = durationMs / 1000;
  const land = t0 + d * landAt;
  const dropStart = t0 + d * landAt * 0.6; // matches getBallRadius() in wheel/wheel-animation.js
  const end = t0 + d + 0.4;

  // 1. Wheel rumble
  const rumble = makeNoiseSource();
  const rumbleFilter = audio.createBiquadFilter();
  rumbleFilter.type = "lowpass";
  rumbleFilter.frequency.value = 220;
  const rumbleGain = audio.createGain();
  rumbleGain.gain.setValueAtTime(0.0001, t0);
  rumbleGain.gain.exponentialRampToValueAtTime(0.35, t0 + 0.4);
  rumbleGain.gain.exponentialRampToValueAtTime(0.02, t0 + d);
  rumbleGain.gain.exponentialRampToValueAtTime(0.0001, end);
  rumble.connect(rumbleFilter).connect(rumbleGain);
  output(rumbleGain);
  rumble.start(t0);
  rumble.stop(end);

  // 2. Ball rolling: bright noise with a fast wobble that slows down.
  //    The wobble is an LFO (a slow oscillator) moving the volume up and down.
  const roll = makeNoiseSource();
  const rollFilter = audio.createBiquadFilter();
  rollFilter.type = "bandpass";
  rollFilter.Q.value = 1.2;
  rollFilter.frequency.setValueAtTime(3200, t0);
  rollFilter.frequency.exponentialRampToValueAtTime(1800, land);

  const wobble = audio.createGain();
  wobble.gain.value = 0.5;
  const lfo = audio.createOscillator();
  lfo.frequency.setValueAtTime(22, t0);
  lfo.frequency.exponentialRampToValueAtTime(5, land);
  const lfoDepth = audio.createGain();
  lfoDepth.gain.value = 0.45;
  lfo.connect(lfoDepth).connect(wobble.gain);

  const rollGain = audio.createGain();
  rollGain.gain.setValueAtTime(0.0001, t0);
  rollGain.gain.exponentialRampToValueAtTime(0.2, t0 + 0.3);
  rollGain.gain.exponentialRampToValueAtTime(0.12, dropStart);
  rollGain.gain.exponentialRampToValueAtTime(0.0001, land);

  roll.connect(rollFilter).connect(wobble).connect(rollGain);
  output(rollGain);
  roll.start(t0);
  lfo.start(t0);
  roll.stop(land + 0.05);
  lfo.stop(land + 0.05);

  // 3. Ball dropping: three big bounces (same timing as the animation)...
  for (let k = 1; k <= 3; k++) {
    const time = t0 + d * landAt * (0.6 + (0.4 * k) / 3);
    playBallHit(time, 1 - k * 0.2);
  }
  // ...with smaller rattles off the dividers in between.
  for (let time = dropStart + 0.05; time < land; time += 0.05 + Math.random() * 0.1) {
    playBallHit(time, 0.15 + Math.random() * 0.3);
  }

  // 4. Settling into the pocket
  playBallHit(land + 0.09, 0.3);
  playBallHit(land + 0.17, 0.15);
  noiseBurst({ time: land, duration: 0.06, volume: 0.3, type: "lowpass", frequency: 600 });
}
