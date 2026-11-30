"use strict";

/* =========================================================
   INPUT / BUTTONS – Spin, Undo, Rebet, Double, Clear, Reset, the side
   panel, the help guide, mute, and starting the sound system
   Uses: core/chips.js, ui/*, game/betting.js, game/round.js (spin),
         table/layout.js, table/picking.js, input/table-input.js
         (flyChipOntoSpot), audio/*
   ========================================================= */

spinBtn.addEventListener("click", spin);
resetBtn.addEventListener("click", resetGame);

/* ---------- chip animations shared by the buttons below ---------- */

// Flies a chip from the rack onto the spot of each placed bet, one after
// another. items: [{ key, amount }]
function flyChipsToTable(items) {
  items.forEach((item, i) => {
    const spot = getSpotByKey(item.key);
    if (!spot) return;
    setTimeout(() => {
      const chipValue = getChipDenomination(item.amount);
      flyChipOntoSpot(chipValue, getRackChipCenter(chipValue), spot, { arc: 70, spin: 360 });
    }, i * 60);
  });
}

// Flies chips from their stacks on the table back to the rack.
// stacks: [{ key, chipValue, from }] from getChipStackScreenPositions()
// (taken BEFORE the bets were removed, while the stacks were still there).
function flyChipsToRack(stacks, amountsByKey = null) {
  stacks.forEach(({ key, chipValue, from }) => {
    const value = amountsByKey ? getChipDenomination(amountsByKey.get(key)) : chipValue;
    flyChip(value, toChipScale(from), getRackChipCenter(value), {
      arc: 60,
      spin: -360,
      fadeOut: true,
      onLand: () => playChipClack(undefined, 0.5, -0.3), // back on the rack
    });
  });
}

/* ---------- Undo / Rebet / Double / Clear ---------- */

// Takes back the last action, and animates the chips going back to the
// rack (or back onto the table, when undoing a Clear or a removal).
function undoWithAnimation() {
  const stacksBefore = getChipStackScreenPositions();
  const action = undoLastAction();
  if (!action) return;

  if (action.kind === "place" || action.kind === "batch") {
    const items = action.kind === "place" ? [action] : action.items;
    const amounts = new Map(items.map((item) => [item.key, item.amount]));
    flyChipsToRack(stacksBefore.filter((stack) => amounts.has(stack.key)), amounts);
  } else {
    const bets = action.kind === "remove" ? [action.bet] : action.bets;
    flyChipsToTable(bets.map((bet) => ({ key: bet.key, amount: bet.amount })));
  }
}

undoBtn.addEventListener("click", undoWithAnimation);
rebetBtn.addEventListener("click", () => flyChipsToTable(rebet()));
doubleBtn.addEventListener("click", () => flyChipsToTable(doubleBets()));

clearBtn.addEventListener("click", () => {
  // Note where each chip stack is on screen BEFORE clearBets() removes them.
  const stacksBefore = getChipStackScreenPositions();
  if (clearBets()) {
    playChipSlide();
    flyChipsToRack(stacksBefore);
  }
});

/* ---------- side panel ---------- */

panelBtn.addEventListener("click", () => {
  toggleSidePanel();
  playTick();
});

panelCloseBtn.addEventListener("click", () => {
  closeSidePanel();
  playTick();
});

/* ---------- help guide ---------- */

helpBtn.addEventListener("click", () => {
  openHelp();
  playTick();
});
helpCloseBtn.addEventListener("click", closeHelp);
helpDoneBtn.addEventListener("click", closeHelp);

// Clicking the dark background around the guide closes it too.
helpOverlayEl.addEventListener("click", (event) => {
  if (event.target === helpOverlayEl) closeHelp();
});

/* ---------- sound ---------- */

// Browsers block sound until the player interacts with the page, so the
// audio starts on the first click or key press. "capture: true" runs this
// before any other click handler, so even the very first click makes a sound.
document.addEventListener("pointerdown", initAudio, { capture: true });
document.addEventListener("keydown", initAudio, { capture: true });

soundBtn.addEventListener("click", () => setSoundMuted(!soundMuted));
