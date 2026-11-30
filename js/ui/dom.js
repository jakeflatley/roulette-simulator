"use strict";

/* =========================================================
   UI / DOM – every page element the game uses, looked up once
   ========================================================= */

// Top bar
const balanceEl = document.getElementById("balance");
const totalBetEl = document.getElementById("total-bet");
const resultEl = document.getElementById("result");
const messageEl = document.getElementById("message");
const resetBtn = document.getElementById("reset-btn");
const potentialWinEl = document.getElementById("potential-win");
const panelBtn = document.getElementById("panel-btn");
const soundBtn = document.getElementById("sound-btn");
const settingsBtn = document.getElementById("settings-btn");
const helpBtn = document.getElementById("help-btn");

// The 3D scene (table + wheel) and the round summary shown over it
const sceneCanvas = document.getElementById("scene");
const summaryEl = document.getElementById("round-summary");

// Bottom bar
const chipRackEl = document.getElementById("chip-rack"); // the chips, the arrow and the All In chip
const chipsEl = document.getElementById("chips");
let allInChipEl = null; // created by buildChipRack() (ui/chip-rack.js)
const chipArrowBtn = document.getElementById("chip-arrow");
const spinBtn = document.getElementById("spin-btn");
const clearBtn = document.getElementById("clear-btn");
const undoBtn = document.getElementById("undo-btn");
const rebetBtn = document.getElementById("rebet-btn");
const doubleBtn = document.getElementById("double-btn");

// Bet tooltip
const betTooltipEl = document.getElementById("bet-tooltip");
const tooltipNameEl = document.getElementById("tooltip-name");
const tooltipOddsEl = document.getElementById("tooltip-odds");
const tooltipDetailEl = document.getElementById("tooltip-detail");

// Settings panel
const settingsPanelEl = document.getElementById("settings-panel");
const tableStyleOptionsEl = document.getElementById("table-style-options");
const effectsVolumeEl = document.getElementById("effects-volume");
const ambienceVolumeEl = document.getElementById("ambience-volume");
const speedButtons = document.querySelectorAll("#settings-panel [data-speed]");
const quickSpinEl = document.getElementById("quick-spin");
const decorationsEl = document.getElementById("decorations");

// How-to-play guide
const helpOverlayEl = document.getElementById("help-overlay");
const helpCloseBtn = document.getElementById("help-close-btn");
const helpDoneBtn = document.getElementById("help-done-btn");
const helpBetTableBody = document.querySelector("#help-bet-table tbody");

// Pop-up
const popupEl = document.getElementById("result-popup");
const popupNumberEl = document.getElementById("popup-number");
const popupColorEl = document.getElementById("popup-color");

// Side panel
const panelEl = document.getElementById("side-panel");
const panelCloseBtn = document.getElementById("panel-close-btn");
const betListEl = document.getElementById("bet-list");
const historyBodyEl = document.getElementById("history-body");

// Results strip and statistics
const resultsStripEl = document.getElementById("results-strip");
const statsNoteEl = document.getElementById("stats-note");
const statsBodyEl = document.getElementById("stats-body");
const statsTotalsEl = document.getElementById("stats-totals");
const balanceChartEl = document.getElementById("balance-chart");
const balanceCaptionEl = document.getElementById("balance-caption");
const colorBarEl = document.getElementById("color-bar");
const colorCaptionEl = document.getElementById("color-caption");
const hotNumbersEl = document.getElementById("hot-numbers");
const coldNumbersEl = document.getElementById("cold-numbers");

// A table row with one cell per text (the history and the help guide's table).
function makeTableRow(texts) {
  const tr = document.createElement("tr");
  texts.forEach((text) => {
    const td = document.createElement("td");
    td.textContent = text;
    tr.appendChild(td);
  });
  return tr;
}
