"use strict";

/* =========================================================
   CORE / SETTINGS – the player's preferences (volumes, animation speed,
   quick spin, table style), saved in the browser separately from the game
   Uses: config/table-styles.js (TABLE_STYLES, DEFAULT_TABLE_STYLE)
   ========================================================= */

const SETTINGS_KEY = "roulette-simulator-settings";

const DEFAULT_SETTINGS = {
  effectsVolume: 0.8,  // 0 to 1
  ambienceVolume: 0.5, // 0 to 1 – the casino background
  speed: "normal",     // "slow" | "normal" | "fast"
  quickSpin: false,    // true = stay on the table instead of flying to the wheel
  tableStyle: DEFAULT_TABLE_STYLE, // an id from config/table-styles.js
  decorations: true,   // chip tray, spare chips and drinks on the table
};

// How much each animation speed stretches or shrinks the spin sequence.
const SPEED_FACTORS = { slow: 1.4, normal: 1, fast: 0.55 };

let settings = loadSettings();

// Loads saved settings, keeping only valid values and filling in defaults.
function loadSettings() {
  const loaded = { ...DEFAULT_SETTINGS };
  const saved = readSaved(SETTINGS_KEY) || {};
  if (isVolume(saved.effectsVolume)) loaded.effectsVolume = saved.effectsVolume;
  if (isVolume(saved.ambienceVolume)) loaded.ambienceVolume = saved.ambienceVolume;
  if (saved.speed in SPEED_FACTORS) loaded.speed = saved.speed;
  if (typeof saved.quickSpin === "boolean") loaded.quickSpin = saved.quickSpin;
  if (typeof saved.decorations === "boolean") loaded.decorations = saved.decorations;
  if (TABLE_STYLES.some((style) => style.id === saved.tableStyle)) loaded.tableStyle = saved.tableStyle;
  return loaded;
}

function isVolume(value) {
  return Number.isFinite(value) && value >= 0 && value <= 1;
}

function saveSettings() {
  writeSaved(SETTINGS_KEY, settings);
}

// Scales a spin-sequence time by the chosen animation speed.
function scaledTime(ms) {
  return ms * SPEED_FACTORS[settings.speed];
}
