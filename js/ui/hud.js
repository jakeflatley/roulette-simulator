"use strict";

/* =========================================================
   UI / HUD – the numbers in the top bar
   Uses: core/state.js, core/rules.js (formatNumber, getPotentialWin), ui/dom.js,
         game/betting.js (getTotalBet)
   ========================================================= */

function renderBalance() {
  balanceEl.textContent = state.balance.toLocaleString();
  totalBetEl.textContent = getTotalBet().toLocaleString();
}

// "Potential Win": the most the current bets could win (profit), checking
// every pocket on the wheel (see getPotentialWin in core/rules.js).
function renderPotentialWin() {
  if (state.bets.length === 0) {
    potentialWinEl.textContent = "–";
    delete potentialWinEl.dataset.positive;
    return;
  }
  const win = getPotentialWin(state.bets);
  potentialWinEl.textContent = `${win > 0 ? "+" : ""}${formatMoney(win)}`;
  potentialWinEl.dataset.positive = String(win > 0); // gold in CSS when positive
}

// "Last Result" in the top bar. Pass a round record, or null for none.
function renderLastResult(record) {
  if (!record) {
    resultEl.textContent = "–";
    delete resultEl.dataset.color;
    return;
  }
  resultEl.textContent = `${formatNumber(record.number)} ${record.color.toUpperCase()}`;
  resultEl.dataset.color = record.color; // colors the text red/black/green in CSS
}

// The Spin button pulses when there are bets ready to play.
function renderSpinButton() {
  spinBtn.classList.toggle("ready", state.bets.length > 0);
}
