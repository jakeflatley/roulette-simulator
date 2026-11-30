"use strict";

/* =========================================================
   CORE / STATS – statistics worked out from the round history, as pure
   functions (same input → same output, they never change anything).
   `history` is newest first, like state.history. The history keeps the
   last MAX_HISTORY rounds, so these cover those rounds.
   Uses: config/wheel-layout.js (WHEEL_ORDER), core/rules.js (getColor)
   ========================================================= */

// Adds up one field of every round, e.g. sumOf(history, "totalBet").
function sumOf(history, field) {
  return history.reduce((sum, record) => sum + record[field], 0);
}

// The totals shown in the Statistics section.
function getRoundStats(history) {
  const wagered = sumOf(history, "totalBet");
  const returned = sumOf(history, "totalReturned");
  return {
    rounds: history.length,
    won: history.filter((record) => record.net > 0).length,
    lost: history.filter((record) => record.net < 0).length,
    wagered,
    returned,
    net: returned - wagered,
    biggestWin: Math.max(0, ...history.map((record) => record.net)),
  };
}

// How many times each color came up: { red, black, green }.
function getColorCounts(history) {
  const counts = { red: 0, black: 0, green: 0 };
  history.forEach((record) => { counts[getColor(record.number)] += 1; });
  return counts;
}

// "Hot" numbers: the ones that came up most, at least twice.
// Returns [{ number, count }], most first; ties go to the most recent.
function getHotNumbers(history, limit = 5) {
  // A Map remembers the order things were added – newest first here –
  // and sort() keeps that order for ties.
  const counts = new Map();
  history.forEach((record) => counts.set(record.number, (counts.get(record.number) || 0) + 1));

  return [...counts]
    .map(([number, count]) => ({ number, count }))
    .filter((entry) => entry.count >= 2)
    .sort((a, b) => b.count - a.count)
    .slice(0, limit);
}

// "Cold" numbers: the ones that haven't come up for the longest.
// Returns [{ number, spinsAgo }]. spinsAgo is how many spins ago it last
// came up (1 = the last spin), or null if it isn't in the history at all.
function getColdNumbers(history, limit = 5) {
  // Never seen counts as older than anything in the history.
  const age = (entry) => (entry.spinsAgo === null ? history.length + 1 : entry.spinsAgo);

  return WHEEL_ORDER
    .map((number) => {
      const index = history.findIndex((record) => record.number === number);
      return { number, spinsAgo: index === -1 ? null : index + 1 };
    })
    .sort((a, b) => age(b) - age(a) || a.number - b.number)
    .slice(0, limit);
}

// The balance over time, oldest first: the balance before the oldest round
// in the history, then the balance after each round. (Bets leave the
// balance when they're placed, so before a round = after it − its net.)
function getBalanceTimeline(history) {
  if (history.length === 0) return [];
  const oldest = history[history.length - 1];
  const after = history.map((record) => record.balanceAfter).reverse();
  return [oldest.balanceAfter - oldest.net, ...after];
}
