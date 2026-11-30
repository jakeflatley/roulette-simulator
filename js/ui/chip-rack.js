"use strict";

/* =========================================================
   UI / CHIP RACK – the chips along the bottom of the screen
   Uses: config/game.js, core/state.js, core/chips.js (formatChipLabel), ui/dom.js
   ========================================================= */

// Creates the chip rack: one "page" of chips for each group in CHIP_PAGES.
// The pages sit side by side and the arrow button slides between them.
// Chips are <div>s, not <button>s, because a <button> grabs the pointer in
// ways that get in the way of dragging.
function buildChipRack() {
  CHIP_PAGES.forEach((values) => {
    const page = document.createElement("div");
    page.className = "chip-page";
    values.forEach((value) => page.appendChild(makeRackChip(value)));
    chipsEl.appendChild(page);
  });

  // The All In chip goes at the end of the last page, after the $100K chip.
  // (renderChipRack gives it its label, which includes the balance.)
  allInChipEl = makeRackChip(ALL_IN);
  allInChipEl.id = "all-in-chip";
  chipsEl.lastElementChild.appendChild(allInChipEl);
}

// One chip in the rack, which works like a button (click, Tab, Enter).
function makeRackChip(value) {
  const chip = document.createElement("div");
  chip.className = "chip";
  setChipFace(chip, value, value);
  chip.tabIndex = 0;
  chip.setAttribute("role", "button");
  if (value !== ALL_IN) chip.setAttribute("aria-label", `${formatMoney(value)} chip`);
  return chip;
}

// Sets a chip's color (data-chip, used by css/components/chip.css) and the
// amount written on it. Long labels like "100K" get a smaller font.
function setChipFace(chip, colorValue, amount) {
  if (colorValue === ALL_IN) {
    chip.dataset.chip = ALL_IN;
    chip.innerHTML = '<span class="all-in-label">ALL<br>IN</span>';
    return;
  }
  const label = formatChipLabel(amount);
  chip.dataset.chip = colorValue;
  chip.textContent = label;
  if (label.length >= 4) chip.dataset.size = "small";
  else delete chip.dataset.size;
}

// The value of a chip element in the rack: a number, or ALL_IN.
function readChipValue(chip) {
  return chip.dataset.chip === ALL_IN ? ALL_IN : Number(chip.dataset.chip);
}

// How much a chip bets right now (All In = the whole balance).
function getChipAmount(value) {
  return value === ALL_IN ? state.balance : value;
}

function renderChipRack() {
  chipRackEl.querySelectorAll(".chip").forEach((chip) => {
    const value = readChipValue(chip);
    const amount = getChipAmount(value);
    chip.classList.toggle("selected", value === selectedChip);
    chip.classList.toggle("unaffordable", amount > state.balance || amount < MIN_BET);
    chip.setAttribute("aria-pressed", String(value === selectedChip));
  });

  const allInLabel = `All in: bet your whole balance (${formatMoney(state.balance)})`;
  allInChipEl.title = allInLabel;
  allInChipEl.setAttribute("aria-label", allInLabel);

  // Slide to the current page (the CSS transition animates it).
  chipsEl.style.transform = `translateX(-${chipPage * 100}%)`;

  const onLastPage = chipPage === CHIP_PAGES.length - 1;
  const label = onLastPage ? "Show standard chips" : "Show high-stakes chips";
  chipArrowBtn.classList.toggle("flipped", onLastPage);
  chipArrowBtn.setAttribute("aria-label", label);
  chipArrowBtn.title = label;
}
