"use strict";

/* =========================================================
   Tests for js/core/stats.js – statistics from the round history
   ========================================================= */

// A made-up round record with just the fields the stats use.
function fakeRound(number, totalBet, totalReturned, balanceAfter) {
  return { number, totalBet, totalReturned, net: totalReturned - totalBet, balanceAfter };
}

// Newest first, like state.history. Start: $1,000.
//   round 1: 17, bet 100, lost       → 900
//   round 2: 17, bet 50, won 100     → 950
//   round 3: 00, bet 200, returned 200 (broke even) → 950
//   round 4: 5, bet 10, won 360      → 1300
const SAMPLE_HISTORY = [
  fakeRound(5, 10, 360, 1300),
  fakeRound(DOUBLE_ZERO, 200, 200, 950),
  fakeRound(17, 50, 100, 950),
  fakeRound(17, 100, 0, 900),
];

test("stats: totals, wins, losses and biggest win", () => {
  assertEqual(getRoundStats(SAMPLE_HISTORY), {
    rounds: 4,
    won: 2,
    lost: 1, // breaking even is neither
    wagered: 360,
    returned: 660,
    net: 300,
    biggestWin: 350,
  });
});

test("stats: empty history gives zeros", () => {
  const stats = getRoundStats([]);
  assertEqual(stats.rounds, 0);
  assertEqual(stats.net, 0);
  assertEqual(stats.biggestWin, 0);
});

test("stats: color counts", () => {
  // 5 is red, 17 is black, 00 is green
  assertEqual(getColorCounts(SAMPLE_HISTORY), { red: 1, black: 2, green: 1 });
});

test("stats: hot numbers need to come up at least twice", () => {
  assertEqual(getHotNumbers(SAMPLE_HISTORY), [{ number: 17, count: 2 }]);
  assertEqual(getHotNumbers([]), []);
});

test("stats: cold numbers are the longest unseen, never-seen first", () => {
  const cold = getColdNumbers(SAMPLE_HISTORY, 38);
  assertEqual(cold.length, 38, "every pocket is listed");
  // 35 pockets never came up; they come first, lowest number first
  assertEqual(cold[0], { number: 0, spinsAgo: null });
  assertEqual(cold[1], { number: 1, spinsAgo: null });
  // Then the ones that did, longest ago first: 17 (3 spins ago), 00 (2), 5 (the last spin)
  assertEqual(cold.slice(-3), [
    { number: 17, spinsAgo: 3 },
    { number: DOUBLE_ZERO, spinsAgo: 2 },
    { number: 5, spinsAgo: 1 },
  ]);
});

test("stats: balance timeline starts before the oldest round", () => {
  assertEqual(getBalanceTimeline(SAMPLE_HISTORY), [1000, 900, 950, 950, 1300]);
  assertEqual(getBalanceTimeline([]), []);
});
