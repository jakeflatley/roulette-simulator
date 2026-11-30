"use strict";

/* =========================================================
   UI / SIDE PANEL – the "Bets & History" panel
   Uses: config/game.js (PAYOUTS), core/state.js, core/rules.js,
         ui/dom.js, game/betting.js (removeBet)
   ========================================================= */

function toggleSidePanel() {
  panelEl.classList.toggle("open");
}

function closeSidePanel() {
  panelEl.classList.remove("open");
}

// The list of bets on the table this round, each with a Remove button.
function renderBets() {
  betListEl.innerHTML = "";

  if (state.bets.length === 0) {
    const li = document.createElement("li");
    li.textContent = "No bets placed.";
    betListEl.appendChild(li);
    return;
  }

  state.bets.forEach((bet) => {
    const li = document.createElement("li");

    const label = document.createElement("span");
    label.textContent = `${describeBet(bet)} – ${formatMoney(bet.amount)} (pays ${PAYOUTS[bet.type]} to 1)`;

    const removeBtn = document.createElement("button");
    removeBtn.type = "button";
    removeBtn.textContent = "Remove";
    removeBtn.addEventListener("click", () => removeBet(bet.key));

    li.append(label, removeBtn);
    betListEl.appendChild(li);
  });
}

// The table of past rounds, newest first.
function renderHistory() {
  historyBodyEl.innerHTML = "";

  if (state.history.length === 0) {
    const row = makeTableRow(["No rounds played yet."]);
    row.firstChild.colSpan = 7; // stretch across every column
    historyBodyEl.appendChild(row);
    return;
  }

  state.history.forEach((record) => {
    const betSummary = record.bets
      .map((b) => `${describeBet(b)} ${formatMoney(b.amount)} ${b.won ? "✔" : "✘"}`)
      .join(", ");

    historyBodyEl.appendChild(makeTableRow([
      record.round,
      `${formatNumber(record.number)} ${record.color}`,
      betSummary,
      formatMoney(record.totalBet),
      formatMoney(record.totalReturned),
      `${record.net >= 0 ? "+" : "-"}${formatMoney(Math.abs(record.net))}`,
      formatMoney(record.balanceAfter),
    ]));
  });
}
