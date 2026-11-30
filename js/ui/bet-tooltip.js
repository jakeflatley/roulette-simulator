"use strict";

/* =========================================================
   UI / BET TOOLTIP – the little card that follows the mouse over the
   table: which bet it is, what it pays, and what your bet would win
   Uses: config/game.js (PAYOUTS), core/state.js, core/rules.js (describeBet),
         ui/dom.js
   ========================================================= */

const TOOLTIP_OFFSET = 18; // pixels between the cursor and the tooltip

// spot: the bet spot under the cursor. x, y: cursor position on screen.
// chipValue: the chip that would be added (the selected or dragged chip).
function showBetTooltip(spot, x, y, chipValue = selectedChip) {
  const odds = PAYOUTS[spot.type];
  const bet = state.bets.find((b) => b.key === spot.key);

  tooltipNameEl.textContent = describeBet(spot);
  tooltipOddsEl.textContent = `Pays ${odds} to 1`;
  const amount = getChipAmount(chipValue); // All In = the whole balance
  const verb = chipValue === ALL_IN ? "All in:" : "Bet";
  tooltipDetailEl.textContent = bet
    ? `Your bet ${formatMoney(bet.amount)} · wins ${formatMoney(bet.amount * odds)}`
    : `${verb} ${formatMoney(amount)} to win ${formatMoney(amount * odds)}`;

  betTooltipEl.classList.add("show");

  // Sit below-right of the cursor, but flip to the other side near the
  // edges of the screen so it never goes off screen.
  const { width, height } = betTooltipEl.getBoundingClientRect();
  let left = x + TOOLTIP_OFFSET;
  let top = y + TOOLTIP_OFFSET;
  if (left + width > window.innerWidth - 8) left = x - width - TOOLTIP_OFFSET;
  if (top + height > window.innerHeight - 8) top = y - height - TOOLTIP_OFFSET;
  betTooltipEl.style.transform = `translate(${left}px, ${top}px)`;
}

function hideBetTooltip() {
  betTooltipEl.classList.remove("show");
}
