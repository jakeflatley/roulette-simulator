"use strict";

/* =========================================================
   Tests for the money: payouts, the house edge, potential wins,
   and chip labels (js/core/rules.js, js/core/chips.js)
   ========================================================= */

// One example of every bet type, each with $10 on it.
const EXAMPLE_BETS = [
  { type: "straight", value: 17, amount: 10 },
  { type: "split", value: "17-20", amount: 10 },
  { type: "street", value: "16-17-18", amount: 10 },
  { type: "corner", value: "16-17-19-20", amount: 10 },
  { type: "sixline", value: "16-17-18-19-20-21", amount: 10 },
  { type: "topline", value: makeInsideValue([0, DOUBLE_ZERO, 1, 2, 3]), amount: 10 },
  { type: "column", value: 2, amount: 10 },
  { type: "dozen", value: 2, amount: 10 },
  { type: "red", value: null, amount: 10 },
  { type: "black", value: null, amount: 10 },
  { type: "odd", value: null, amount: 10 },
  { type: "even", value: null, amount: 10 },
  { type: "low", value: null, amount: 10 },
  { type: "high", value: null, amount: 10 },
];

test("a winning bet returns the stake plus the winnings", () => {
  const expected = {
    straight: 360, // 35 to 1: $350 + the $10 back
    split: 180,
    street: 120,
    corner: 90,
    sixline: 60,
    topline: 70,
    column: 30,
    dozen: 30,
    red: 20,
  };
  Object.entries(expected).forEach(([type, returned]) => {
    const bet = EXAMPLE_BETS.find((b) => b.type === type);
    const winner = WHEEL_ORDER.find((n) => isWinningBet(bet, n));
    assertEqual(getPayout(bet, winner), returned, type);
  });
});

test("a losing bet returns nothing", () => {
  EXAMPLE_BETS.forEach((bet) => {
    const loser = WHEEL_ORDER.find((n) => !isWinningBet(bet, n));
    assertEqual(getPayout(bet, loser), 0, bet.type);
  });
});

// The strongest check that the payouts are right: on an American wheel,
// every bet should give back $36 for every $38 bet over all 38 pockets
// (a 5.26% house edge) – except the top line, which gives back $35.
test("every bet has the standard American house edge", () => {
  EXAMPLE_BETS.forEach((bet) => {
    const totalReturned = WHEEL_ORDER.reduce((sum, n) => sum + getPayout(bet, n), 0);
    const perDollar = totalReturned / (bet.amount * WHEEL_ORDER.length);
    const expected = bet.type === "topline" ? 35 / 38 : 36 / 38;
    assert(Math.abs(perDollar - expected) < 1e-9,
      `${bet.type} returns ${perDollar.toFixed(4)} per $1, expected ${expected.toFixed(4)}`);
  });
});

test("potential win is the best possible profit", () => {
  assertEqual(getPotentialWin([]), 0, "no bets");
  assertEqual(getPotentialWin([{ type: "straight", value: 17, amount: 10 }]), 350, "one straight bet");
  assertEqual(getPotentialWin([
    { type: "red", value: null, amount: 10 },
    { type: "black", value: null, amount: 10 },
  ]), 0, "red + black can only break even");
  assertEqual(getPotentialWin([
    { type: "straight", value: 1, amount: 10 },
    { type: "red", value: null, amount: 10 },
  ]), 360, "best case is 1 (a red number): both bets win, $350 + $10");
});

test("chip labels are short", () => {
  assertEqual(formatChipLabel(25), "25");
  assertEqual(formatChipLabel(1000), "1K");
  assertEqual(formatChipLabel(1500), "1.5K");
  assertEqual(formatChipLabel(100000), "100K");
  assertEqual(formatChipLabel(2000000), "2M");
});

test("a stack shows the biggest chip that fits in it", () => {
  assertEqual(getChipDenomination(1), 1);
  assertEqual(getChipDenomination(30), 25);
  assertEqual(getChipDenomination(999), 500);
  assertEqual(getChipDenomination(250000), 100000);
});
