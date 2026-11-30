"use strict";

/* =========================================================
   AUDIO / ENGINE – starts the sound system, the mute setting, and the
   building blocks every sound is made from. There are no audio files:
   every sound is generated with the Web Audio API.
   Uses: core/settings.js (volumes), ui/dom.js (soundBtn),
         audio/ambience.js (startAmbience)

   How Web Audio works, in short:
   - an AudioContext is the "sound card"
   - sources (oscillators = tones, noise buffers = hiss) are connected
     through filters and gain (volume) nodes to the speakers
   - everything is scheduled on the context's own clock (audio.currentTime),
     which is very precise, so sounds can be lined up in advance
   ========================================================= */

const SOUND_PREF_KEY = "roulette-sound-muted";
const MASTER_VOLUME = 0.8;

let audio = null;        // the AudioContext (created on the first click)
let masterGain = null;   // master volume – the mute button fades this to 0
let effectsGain = null;  // volume of the sound effects (Settings → Effects volume)
let ambienceGain = null; // volume of the casino background (Settings → Background volume)
let noiseBuffer = null;  // 2 seconds of random noise, reused by every noisy sound

// Sound path:  effects ─┐
//                       ├─> master (mute) ─> compressor ─> speakers
//              ambience ┘
let soundMuted = readSaved(SOUND_PREF_KEY) === true;

/* ---------- setup ---------- */

// Browsers only allow sound after the player has clicked or pressed a key,
// so input/buttons.js calls this on the first interaction.
function initAudio() {
  if (audio) {
    if (audio.state === "suspended" && !document.hidden) audio.resume();
    return;
  }

  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return; // very old browser: play silently

  audio = new AudioCtx();
  masterGain = audio.createGain();
  masterGain.gain.value = soundMuted ? 0 : MASTER_VOLUME;

  // A compressor stops loud moments (lots of chips at once) from distorting.
  const compressor = audio.createDynamicsCompressor();
  masterGain.connect(compressor).connect(audio.destination);

  effectsGain = audio.createGain();
  ambienceGain = audio.createGain();
  effectsGain.gain.value = settings.effectsVolume;
  ambienceGain.gain.value = settings.ambienceVolume;
  effectsGain.connect(masterGain);
  ambienceGain.connect(masterGain);

  noiseBuffer = makeNoiseBuffer(2);
  startAmbience();

  // Pause all sound while the tab is in the background.
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) audio.suspend();
    else audio.resume();
  });
}

function canPlay() {
  return audio !== null && !soundMuted;
}

/* ---------- mute ---------- */

function setSoundMuted(muted) {
  soundMuted = muted;
  writeSaved(SOUND_PREF_KEY, muted);
  if (masterGain) {
    // Fade rather than cut, to avoid a click.
    masterGain.gain.setTargetAtTime(muted ? 0 : MASTER_VOLUME, audio.currentTime, 0.05);
  }
  renderSoundButton();
}

// Applies the volume settings (called when a Settings slider moves).
function applyAudioSettings() {
  if (!audio) return; // not started yet – initAudio() reads the settings itself
  effectsGain.gain.setTargetAtTime(settings.effectsVolume, audio.currentTime, 0.05);
  ambienceGain.gain.setTargetAtTime(settings.ambienceVolume, audio.currentTime, 0.05);
}

function renderSoundButton() {
  const label = soundMuted ? "Unmute sound" : "Mute sound";
  soundBtn.setAttribute("aria-pressed", String(soundMuted));
  soundBtn.setAttribute("aria-label", label);
  soundBtn.title = label;
}

/* ---------- building blocks ---------- */

function makeNoiseBuffer(seconds) {
  const buffer = audio.createBuffer(1, audio.sampleRate * seconds, audio.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  return buffer;
}

// Turns a screen x position into a left/right speaker position (-1 to 1),
// so a chip placed on the left of the table sounds like it's on the left.
function screenPan(x) {
  const pan = (x / window.innerWidth) * 2 - 1;
  return Math.max(-1, Math.min(1, pan)) * 0.6;
}

// Connects a sound to the speakers, panned left/right. Sounds go through
// the effects volume unless another `bus` (e.g. ambienceGain) is given.
function output(node, pan = 0, bus = effectsGain) {
  if (audio.createStereoPanner) {
    const panner = audio.createStereoPanner();
    panner.pan.value = pan;
    node.connect(panner).connect(bus);
  } else {
    node.connect(bus);
  }
}

// A looping noise source (for continuous sounds like the wheel rumble).
function makeNoiseSource() {
  const source = audio.createBufferSource();
  source.buffer = noiseBuffer;
  source.loop = true;
  return source;
}

// A short burst of filtered noise – the basis of clicks, clacks and swishes.
function noiseBurst({
  time = audio.currentTime,
  duration = 0.05,
  volume = 0.5,
  type = "bandpass",
  frequency = 3000,
  q = 1,
  pan = 0,
  bus = effectsGain,
}) {
  const source = makeNoiseSource();
  const filter = audio.createBiquadFilter();
  filter.type = type;
  filter.frequency.value = frequency;
  filter.Q.value = q;

  const gain = audio.createGain();
  gain.gain.setValueAtTime(volume, time);
  gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

  source.connect(filter).connect(gain);
  output(gain, pan, bus);
  source.start(time, Math.random() * 1.5); // random start point = slightly different every time
  source.stop(time + duration + 0.02);
}

// A single tone that fades out – used for clinks and chimes.
function tone({
  time = audio.currentTime,
  frequency = 440,
  duration = 0.3,
  volume = 0.2,
  type = "sine",
  attack = 0.005,
  pan = 0,
}) {
  const osc = audio.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(frequency, time);

  const gain = audio.createGain();
  gain.gain.setValueAtTime(0.0001, time);
  gain.gain.exponentialRampToValueAtTime(volume, time + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

  osc.connect(gain);
  output(gain, pan);
  osc.start(time);
  osc.stop(time + duration + 0.05);
}
