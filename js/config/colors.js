"use strict";

/* =========================================================
   CONFIG / COLORS – colors used when drawing in JavaScript
   (page colors live in css/base/variables.css)
   ========================================================= */

// Chip colors for the 3D chips on the table (main color, edge stripes, text).
// The chip rack uses the same colors in css/components/chip.css.
const CHIP_COLORS = {
  1: { main: "#f2f2f2", edge: "#8a8a8a", text: "#2b2b2b" },
  5: { main: "#c1121f", edge: "#ffffff", text: "#ffffff" },
  25: { main: "#16794a", edge: "#ffffff", text: "#ffffff" },
  100: { main: "#1a1a1a", edge: "#e8e8e8", text: "#ffffff" },
  500: { main: "#6a2c9e", edge: "#ffffff", text: "#ffffff" },
  1000: { main: "#e8721c", edge: "#fff1e0", text: "#ffffff" },
  5000: { main: "#f2c230", edge: "#fffbe8", text: "#3a2a00" },
  10000: { main: "#7a1027", edge: "#f3d9a4", text: "#ffffff" },
  25000: { main: "#8ecae6", edge: "#ffffff", text: "#0d2b3e" },
  100000: { main: "#e2589b", edge: "#ffe3f0", text: "#ffffff" },
};

// Colors of the wheel's pockets.
const WHEEL_COLORS = { red: "#b0121b", black: "#151515", green: "#0e7a3a" };
