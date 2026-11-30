"use strict";

/* =========================================================
   Tests for js/core/rules.js – the wheel, colors and which bets win
   ========================================================= */

const ALL_POCKETS = WHEEL_ORDER;                         // 0, 00 and 1-36
const NUMBERS_1_TO_36 = ALL_POCKETS.filter((n) => !isZeroPocket(n));

// Which pockets a bet wins on.
function winningPockets(bet) {
  return ALL_POCKETS.filter((n) => isWinningBet(bet, n));
}

/* ---------- the wheel ---------- */

test("the wheel has 38 different pockets: 0, 00 and 1-36", () => {
  assertEqual(ALL_POCKETS.length, 38);
  assertEqual(new Set(ALL_POCKETS).size, 38, "no pocket appears twice");
  assert(ALL_POCKETS.includes(0), "has 0");
  assert(ALL_POCKETS.includes(DOUBLE_ZERO), "has 00");
  for (let n = 1; n <= 36; n++) assert(ALL_POCKETS.includes(n), `has ${n}`);
});

test("18 red, 18 black and 2 green pockets", () => {
  const count = (color) => ALL_POCKETS.filter((n) => getColor(n) === color).length;
  assertEqual(count("red"), 18, "red");
  assertEqual(count("black"), 18, "black");
  assertEqual(count("green"), 2, "green");
});

test("colors of some well-known numbers", () => {
  assertEqual(getColor(1), "red");
  assertEqual(getColor(2), "black");
  assertEqual(getColor(10), "black");
  assertEqual(getColor(19), "red");
  assertEqual(getColor(0), "green");
  assertEqual(getColor(DOUBLE_ZERO), "green");
});

test("00 is shown as \"00\", not 37", () => {
  assertEqual(formatNumber(DOUBLE_ZERO), "00");
  assertEqual(formatNumber(0), "0");
  assertEqual(formatNumber(17), "17");
});

/* ---------- straight bets ---------- */

test("a straight bet wins only on its own number", () => {
  assertEqual(winningPockets({ type: "straight", value: 17 }), [17]);
  assertEqual(winningPockets({ type: "straight", value: 0 }), [0], "0 doesn't win on 00");
  assertEqual(winningPockets({ type: "straight", value: DOUBLE_ZERO }), [DOUBLE_ZERO], "00 doesn't win on 0");
});

/* ---------- outside bets ---------- */

test("each even-money bet wins on exactly 18 numbers", () => {
  ["red", "black", "odd", "even", "low", "high"].forEach((type) => {
    assertEqual(winningPockets({ type, value: null }).length, 18, type);
  });
});

test("0 and 00 lose every outside bet", () => {
  const outsideBets = [
    ...["red", "black", "odd", "even", "low", "high"].map((type) => ({ type, value: null })),
    ...[1, 2, 3].map((value) => ({ type: "dozen", value })),
    ...[1, 2, 3].map((value) => ({ type: "column", value })),
  ];
  outsideBets.forEach((bet) => {
    assert(!isWinningBet(bet, 0), `${bet.type} ${bet.value} loses on 0`);
    assert(!isWinningBet(bet, DOUBLE_ZERO), `${bet.type} ${bet.value} loses on 00 (stored as 37)`);
  });
});

test("odd / even and low / high split 1-36 correctly", () => {
  NUMBERS_1_TO_36.forEach((n) => {
    assertEqual(isWinningBet({ type: "odd", value: null }, n), n % 2 === 1, `odd on ${n}`);
    assertEqual(isWinningBet({ type: "low", value: null }, n), n <= 18, `low on ${n}`);
  });
});

test("dozens cover 1-12, 13-24 and 25-36", () => {
  [1, 2, 3].forEach((dozen) => {
    const numbers = winningPockets({ type: "dozen", value: dozen }).sort((a, b) => a - b);
    assertEqual(numbers.length, 12, `dozen ${dozen} size`);
    assertEqual(numbers[0], (dozen - 1) * 12 + 1, `dozen ${dozen} start`);
    assertEqual(numbers[11], dozen * 12, `dozen ${dozen} end`);
  });
});

test("columns are 1,4,7…34 / 2,5,8…35 / 3,6,9…36", () => {
  [1, 2, 3].forEach((column) => {
    const numbers = winningPockets({ type: "column", value: column }).sort((a, b) => a - b);
    const expected = Array.from({ length: 12 }, (_, i) => column + i * 3);
    assertEqual(numbers, expected, `column ${column}`);
  });
});

/* ---------- inside bets ---------- */

test("inside bets win on exactly the numbers they cover", () => {
  assertEqual(winningPockets({ type: "split", value: "17-20" }).sort((a, b) => a - b), [17, 20]);
  assertEqual(winningPockets({ type: "street", value: "1-2-3" }).sort((a, b) => a - b), [1, 2, 3]);
  assertEqual(winningPockets({ type: "corner", value: "1-2-4-5" }).sort((a, b) => a - b), [1, 2, 4, 5]);
  assertEqual(winningPockets({ type: "sixline", value: "1-2-3-4-5-6" }).length, 6);
});

test("the top line wins on 0, 00, 1, 2 and 3", () => {
  const bet = { type: "topline", value: makeInsideValue([0, DOUBLE_ZERO, 1, 2, 3]) };
  assertEqual(winningPockets(bet).sort((a, b) => a - b), [0, 1, 2, 3, DOUBLE_ZERO]);
});

test("inside bet values are stored sorted, whatever order they're given in", () => {
  assertEqual(makeInsideValue([5, 4, 2, 1]), "1-2-4-5");
  assertEqual(parseInsideValue("1-2-4-5"), [1, 2, 4, 5]);
});

/* ---------- names & keys ---------- */

test("bet keys combine repeated bets on the same spot", () => {
  assertEqual(getBetKey("red", null), "red");
  assertEqual(getBetKey("straight", 17), "straight:17");
  assertEqual(getBetKey("split", "17-20"), "split:17-20");
});

test("bets have readable names", () => {
  assertEqual(describeBet({ type: "straight", value: DOUBLE_ZERO }), "Number 00");
  assertEqual(describeBet({ type: "dozen", value: 2 }), "2nd Dozen (13-24)");
  assertEqual(describeBet({ type: "split", value: "0-37" }), "Split 0/00");
  assertEqual(describeBet({ type: "sixline", value: "1-2-3-4-5-6" }), "Six Line 1–6");
});

/* ---------- randomness ---------- */

test("random results are always real pockets, and every pocket comes up", () => {
  const seen = new Set();
  for (let i = 0; i < 5000; i++) {
    const n = getRandomNumber();
    assert(ALL_POCKETS.includes(n), `${n} is not a pocket`);
    seen.add(n);
  }
  // With 5000 spins, missing any of the 38 pockets is astronomically unlikely.
  assertEqual(seen.size, 38, "pockets seen");
});
