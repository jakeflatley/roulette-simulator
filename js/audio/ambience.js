"use strict";

/* =========================================================
   AUDIO / AMBIENCE – the quiet casino background: a low murmur of the
   room plus the occasional distant chip clink
   Uses: audio/audio-engine.js, audio/chip-sounds.js, core/state.js (isSpinning)
   ========================================================= */

function startAmbience() {
  const murmur = makeNoiseSource();
  const filter = audio.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 450;

  const gain = audio.createGain();
  gain.gain.value = 0.035;

  // Slow swell, like a crowd getting louder and quieter
  const swell = audio.createOscillator();
  swell.frequency.value = 0.12;
  const swellDepth = audio.createGain();
  swellDepth.gain.value = 0.015;
  swell.connect(swellDepth).connect(gain.gain);

  murmur.connect(filter).connect(gain);
  output(gain, 0, ambienceGain); // background volume, not effects volume
  murmur.start();
  swell.start();

  scheduleDistantClink();
}

// A distant chip clink, played through the background volume.
function playDistantClink(time, pan) {
  const pitch = 0.85 + Math.random() * 0.3;
  noiseBurst({ time, duration: 0.03, volume: 0.05, frequency: 4200 * pitch, q: 2.5, pan, bus: ambienceGain });
  noiseBurst({ time, duration: 0.04, volume: 0.03, type: "lowpass", frequency: 400, pan, bus: ambienceGain });
}

function scheduleDistantClink() {
  setTimeout(() => {
    if (canPlay() && !isSpinning) {
      const pan = (Math.random() * 2 - 1) * 0.9;
      const clinks = 1 + Math.floor(Math.random() * 3);
      for (let i = 0; i < clinks; i++) {
        playDistantClink(audio.currentTime + i * (0.06 + Math.random() * 0.1), pan);
      }
    }
    scheduleDistantClink();
  }, 2500 + Math.random() * 5000);
}
