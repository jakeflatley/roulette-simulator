"use strict";

/* =========================================================
   CONFIG / TABLE STYLES – the looks the player can choose for the table
   (Settings → Table style). Each style is just a description – colors,
   shapes, fonts and patterns – and table/felt-painting.js paints the
   felt from it. To add a style, copy one and change the values.

   cloth      color (or a 3-color radial gradient), background pattern
              ("cubes" | "grain" | "lattice" | "grid" | "none") and how
              strongly the lamp brightens the middle
   rail       color of the padded rail around the table (a hex number)
   line       the lines between spots; `glow` makes them shine
   numbers    shape behind each number:
                "cell"   – the whole cell is filled red/black
                "oval"   – a tall oval      "circle" – a round disc
                "ring"   – just a glowing outline (no fill)
              fill / text can be one color or { red, black }
   zero       the same for 0 and 00 ("text" = just the number); `cell`
              is "notched" (pointed left end) or "square"
   labels     the text in the outside spots; `mixed` gives "1 TO 18" a
              small "TO" and turns "2 TO 1" on its side
   diamonds   "filled" or "outline", plus colors
   border     an optional pinstripe around the whole layout
   swatch     colors for the little preview in the Settings panel
   ========================================================= */

const SLAB_FONT = '"Alfa Slab One", Georgia, serif';
const SLAB_LABEL_FONT = '"Roboto Slab", Georgia, serif';
const CLASSIC_FONT = 'Cinzel, Georgia, serif';
const MODERN_FONT = 'Inter, system-ui, sans-serif';

const TABLE_STYLES = [
  {
    id: "vegas",
    name: "Las Vegas Classic",
    description: "Green mat, numbers in red and black ovals",
    cloth: { color: "#0b5a2a", pattern: "cubes", patternColor: "rgba(0, 0, 0, 0.08)", lamp: 0.06 },
    rail: 0x4a2511,
    line: { color: "#e8dba4", width: 0.03 },
    numbers: {
      shape: "oval",
      fill: { red: "#d7261e", black: "#111111" },
      outline: "rgba(255, 255, 255, 0.85)",
      text: "#ffffff",
      font: SLAB_LABEL_FONT, weight: "500", size: 0.46, // thinner than the chunky Alfa Slab
    },
    zero: {
      shape: "oval", cell: "notched",
      fill: "#5fb83f", outline: "#e8dba4",
      text: "#ffffff", textOutline: "#0b4d22",
      font: SLAB_LABEL_FONT, weight: "500", size: 0.38,
    },
    labels: { font: SLAB_LABEL_FONT, weight: "700", color: "#ffffff", mixed: true },
    diamonds: { style: "filled", red: "#d7261e", black: "#111111", redEdge: "#7a120d", blackEdge: "#5a5a5a" },
    border: null,
    swatch: { cloth: "#0b5a2a", line: "#e8dba4", red: "#d7261e", black: "#111111", zero: "#5fb83f" },
  },
  {
    id: "monte-carlo",
    name: "Monte Carlo",
    description: "The original: solid red and black cells, gold trim",
    cloth: { gradient: ["#1b7a4b", "#0f5132", "#082a1b"], pattern: "grain", lamp: 0 },
    rail: 0x4a2511,
    line: { color: "rgba(255, 255, 255, 0.85)", width: 0.035 },
    numbers: {
      shape: "cell",
      fill: { red: ["#c8161f", "#960e16"], black: ["#222222", "#0a0a0a"] },
      text: "#ffffff",
      font: CLASSIC_FONT, weight: "600", size: 0.42,
    },
    zero: {
      shape: "text", cell: "square",
      text: "#3ddc84",
      font: CLASSIC_FONT, weight: "600", size: 0.55,
    },
    labels: { font: CLASSIC_FONT, weight: "600", color: "#ffffff", mixed: false },
    diamonds: { style: "filled", red: ["#e0262f", "#9c0f17"], black: ["#2e2e2e", "#050505"] },
    border: { color: "rgba(232, 194, 106, 0.55)", gap: 0.14 },
    swatch: { cloth: "#13643f", line: "#ffffff", red: "#c8161f", black: "#151515", zero: "#3ddc84" },
  },
  {
    id: "sapphire",
    name: "Royal Sapphire",
    description: "Deep blue felt, gold lines, round discs with gold rims",
    cloth: { color: "#0c2a55", pattern: "lattice", patternColor: "rgba(255, 255, 255, 0.045)", lamp: 0.08 },
    rail: 0x2b1a10,
    line: { color: "#d4af37", width: 0.03 },
    numbers: {
      shape: "circle",
      fill: { red: "#c8102e", black: "#0b0b0b" },
      outline: "#d4af37",
      text: "#ffffff",
      font: CLASSIC_FONT, weight: "800", size: 0.36,
    },
    zero: {
      shape: "circle", cell: "notched",
      fill: "#1f8a4c", outline: "#d4af37",
      text: "#ffffff",
      font: CLASSIC_FONT, weight: "800", size: 0.34,
    },
    labels: { font: CLASSIC_FONT, weight: "800", color: "#f1d78a", mixed: true },
    diamonds: { style: "filled", red: "#c8102e", black: "#0b0b0b", redEdge: "#d4af37", blackEdge: "#d4af37" },
    border: { color: "#d4af37", gap: 0.14, double: true },
    swatch: { cloth: "#0c2a55", line: "#d4af37", red: "#c8102e", black: "#0b0b0b", zero: "#1f8a4c" },
  },
  {
    id: "crimson",
    name: "Crimson Velvet",
    description: "Burgundy felt, gold-rimmed ovals, tan numbers",
    cloth: { color: "#56101c", pattern: "lattice", patternColor: "rgba(0, 0, 0, 0.14)", lamp: 0.07 },
    rail: 0x2e0d07,
    line: { color: "#f0d9a8", width: 0.03 },
    numbers: {
      shape: "oval",
      fill: { red: "#c8161f", black: "#141414" }, // the number's own color
      outline: "#c9a24a",
      text: "#f8edd6", // light tan
      font: SLAB_LABEL_FONT, weight: "500", size: 0.46, // thinner than the chunky Alfa Slab

    },
    zero: {
      shape: "oval", cell: "notched",
      fill: "#0e7a3a", outline: "#c9a24a",
      text: "#f8edd6",
      font: SLAB_LABEL_FONT, weight: "500", size: 0.36,
    },
    labels: { font: SLAB_LABEL_FONT, weight: "700", color: "#f5ecd7", mixed: true },
    diamonds: { style: "filled", red: "#d7261e", black: "#111111", redEdge: "#f0d9a8", blackEdge: "#f0d9a8" },
    border: null,
    swatch: { cloth: "#56101c", line: "#f0d9a8", red: "#c8161f", black: "#141414", zero: "#0e7a3a" },
  },
  {
    id: "neon",
    name: "Neon Nights",
    description: "Dark table with glowing neon lines and numbers",
    cloth: { color: "#0b0a12", pattern: "grid", patternColor: "rgba(130, 90, 255, 0.07)", lamp: 0.05 },
    rail: 0x111014,
    line: { color: "#36e2ff", width: 0.025, glow: "rgba(54, 226, 255, 0.9)" },
    numbers: {
      shape: "ring",
      text: { red: "#ff3d81", black: "#e6f7ff" },
      glow: true,
      font: MODERN_FONT, weight: "700", size: 0.4,
    },
    zero: {
      shape: "ring", cell: "notched",
      text: "#39ff88", glow: true,
      font: MODERN_FONT, weight: "700", size: 0.34,
    },
    labels: { font: MODERN_FONT, weight: "700", color: "#e9e4ff", mixed: true, glow: "rgba(170, 120, 255, 0.9)" },
    diamonds: { style: "outline", red: "#ff3d81", black: "#e6f7ff" },
    border: { color: "#ff3d81", gap: 0.14, glow: "rgba(255, 61, 129, 0.9)" },
    swatch: { cloth: "#0b0a12", line: "#36e2ff", red: "#ff3d81", black: "#e6f7ff", zero: "#39ff88" },
  },
];

const DEFAULT_TABLE_STYLE = "vegas";

// The style the player picked in Settings (or the default).
function getTableStyle() {
  return TABLE_STYLES.find((style) => style.id === settings.tableStyle) || TABLE_STYLES[0];
}
