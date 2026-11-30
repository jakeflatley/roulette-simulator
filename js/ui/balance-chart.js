"use strict";

/* =========================================================
   UI / BALANCE CHART – a line graph of the balance over recent rounds,
   drawn as SVG (shapes described in code, which stay sharp at any size)
   Uses: core/utils.js (formatMoney), ui/dom.js
   ========================================================= */

const SVG_NS = "http://www.w3.org/2000/svg"; // SVG elements need this "namespace"
const CHART_WIDTH = 400;  // matches the viewBox in index.html
const CHART_HEIGHT = 120;
const CHART_PADDING = 8;  // keeps the line off the very top and bottom

// `balances` is oldest first (see getBalanceTimeline in core/stats.js).
function renderBalanceChart(balances) {
  balanceChartEl.innerHTML = "";
  if (balances.length < 2) return;

  const high = Math.max(...balances);
  const low = Math.min(...balances);
  const start = balances[0];
  const end = balances[balances.length - 1];

  // Turn a round number and a balance into a point on the chart. In SVG,
  // y counts down from the top, so a higher balance means a smaller y.
  const x = (index) => (index / (balances.length - 1)) * CHART_WIDTH;
  const y = (balance) => high === low
    ? CHART_HEIGHT / 2 // a flat line: put it in the middle
    : CHART_PADDING + (1 - (balance - low) / (high - low)) * (CHART_HEIGHT - 2 * CHART_PADDING);

  const points = balances.map((balance, i) => `${x(i)},${y(balance)}`).join(" ");

  // Dashed line at the starting balance, so you can see if you're up or down
  addChartShape("line", { x1: 0, y1: y(start), x2: CHART_WIDTH, y2: y(start), class: "chart-start" });
  // Shaded area under the line
  addChartShape("polygon", { points: `0,${CHART_HEIGHT} ${points} ${CHART_WIDTH},${CHART_HEIGHT}`, class: "chart-area" });
  // The line itself
  addChartShape("polyline", { points, class: "chart-line" });

  balanceChartEl.dataset.trend = end >= start ? "up" : "down"; // colors the line in CSS
  const summary = `${formatMoney(start)} → ${formatMoney(end)}`;
  balanceChartEl.setAttribute("aria-label", `Balance over the last ${balances.length - 1} rounds: ${summary}`);
  balanceCaptionEl.textContent = `${summary} · high ${formatMoney(high)} · low ${formatMoney(low)}`;
}

// Adds an SVG shape to the chart with the given attributes.
function addChartShape(tag, attributes) {
  const shape = document.createElementNS(SVG_NS, tag);
  Object.entries(attributes).forEach(([name, value]) => shape.setAttribute(name, value));
  balanceChartEl.appendChild(shape);
}
