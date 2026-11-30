"use strict";

/* =========================================================
   UI / STATS PANEL – the Statistics section of the "Bets & History"
   panel: totals, the balance chart, the color split, and hot and cold
   numbers. The numbers are worked out in core/stats.js.
   Uses: core/state.js, core/stats.js, core/utils.js (formatMoney),
         ui/dom.js, ui/results-strip.js (makePocketBadge),
         ui/balance-chart.js (renderBalanceChart)
   ========================================================= */

// How often each color comes up in the long run: 18, 18 and 2 of 38 pockets.
const EXPECTED_COLOR_SHARE = { red: 18 / 38, black: 18 / 38, green: 2 / 38 };

function renderStats() {
  const history = state.history;
  const rounds = history.length;

  statsBodyEl.hidden = rounds === 0;
  if (rounds === 0) {
    statsNoteEl.textContent = "Play a round to see your statistics.";
    return;
  }
  statsNoteEl.textContent = `Based on your last ${rounds} round${rounds === 1 ? "" : "s"}.`;

  renderStatTotals(getRoundStats(history));
  renderBalanceChart(getBalanceTimeline(history));
  renderColorSplit(getColorCounts(history), rounds);
  renderNumberList(hotNumbersEl, getHotNumbers(history), (entry) => `${entry.count}×`, "No repeats yet.");
  renderNumberList(coldNumbersEl, getColdNumbers(history), (entry) =>
    entry.spinsAgo === null ? "not yet" : `${entry.spinsAgo} ago`);
}

// The grid of totals: rounds, won, lost, wagered, net, biggest win.
function renderStatTotals(stats) {
  const signed = (amount) => `${amount >= 0 ? "+" : "-"}${formatMoney(Math.abs(amount))}`;
  const items = [
    ["Rounds", stats.rounds],
    ["Won", stats.won],
    ["Lost", stats.lost],
    ["Wagered", formatMoney(stats.wagered)],
    ["Net", signed(stats.net)],
    ["Biggest win", formatMoney(stats.biggestWin)],
  ];

  statsTotalsEl.innerHTML = "";
  items.forEach(([label, value]) => {
    const item = document.createElement("div");
    const dt = document.createElement("dt");
    const dd = document.createElement("dd");
    dt.textContent = label;
    dd.textContent = value;
    if (label === "Net") dd.dataset.sign = stats.net >= 0 ? "positive" : "negative";
    item.append(dt, dd);
    statsTotalsEl.appendChild(item);
  });
}

// A bar split into red, black and green by how often each came up.
function renderColorSplit(counts, rounds) {
  colorBarEl.innerHTML = "";
  const parts = ["red", "black", "green"].map((color) => {
    const share = counts[color] / rounds;
    const segment = document.createElement("span");
    segment.dataset.color = color;
    segment.style.width = `${share * 100}%`;
    colorBarEl.appendChild(segment);
    return `${capitalize(color)} ${percent(share)}`;
  });

  const expected = ["red", "black", "green"].map((c) => percent(EXPECTED_COLOR_SHARE[c])).join(" / ");
  colorCaptionEl.textContent = `${parts.join(" · ")} (expected ${expected})`;
}

// Fills a list with pocket badges, each with a small caption underneath.
function renderNumberList(listEl, entries, caption, emptyText = "") {
  listEl.innerHTML = "";
  if (entries.length === 0) {
    const li = document.createElement("li");
    li.className = "number-list-empty";
    li.textContent = emptyText;
    listEl.appendChild(li);
    return;
  }
  entries.forEach((entry) => {
    const li = document.createElement("li");
    const text = document.createElement("small");
    text.textContent = caption(entry);
    li.append(makePocketBadge(entry.number), text);
    listEl.appendChild(li);
  });
}

function percent(share) {
  return `${(share * 100).toFixed(1)}%`;
}

function capitalize(word) {
  return word[0].toUpperCase() + word.slice(1);
}
