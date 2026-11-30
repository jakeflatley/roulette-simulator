"use strict";

/* =========================================================
   CORE / RULES – the rules of roulette, as pure functions
   (same input → same output, and they never change anything else)
   Uses: config/game.js (PAYOUTS), config/wheel-layout.js

   A bet is { type, value, amount }:
   - outside bets: type "red", "dozen", ... and value null or 1-3
   - straight:     value is the number (0-36, or 37 for 00)
   - inside bets:  value lists the numbers it covers, e.g. "1-2-4-5"
   ========================================================= */

// Bets placed on the lines between numbers, covering several numbers.
const INSIDE_BET_TYPES = ["split", "street", "corner", "sixline", "topline"];

/* ---------- numbers ---------- */

// True for the two green pockets, 0 and 00.
function isZeroPocket(number) {
  return number === 0 || number === DOUBLE_ZERO;
}

// Turns the internal number into what the player sees (37 -> "00").
function formatNumber(number) {
  return number === DOUBLE_ZERO ? "00" : String(number);
}

function getColor(number) {
  if (isZeroPocket(number)) return "green";
  return RED_NUMBERS.has(number) ? "red" : "black";
}

/* ---------- inside bets ---------- */

function isInsideBet(type) {
  return INSIDE_BET_TYPES.includes(type);
}

// The value stored for an inside bet: its numbers, sorted, joined with "-".
// [5, 4, 1, 2] -> "1-2-4-5"
function makeInsideValue(numbers) {
  return [...numbers].sort((a, b) => a - b).join("-");
}

// The reverse: "1-2-4-5" -> [1, 2, 4, 5]
function parseInsideValue(value) {
  return String(value).split("-").map(Number);
}

/* ---------- winning & paying ---------- */

// Returns true if the bet wins for the given winning number.
function isWinningBet(bet, number) {
  if (bet.type === "straight") return bet.value === number;

  // Inside bets win if the number is one of the numbers they cover
  // (this includes 0 and 00 for the 0/00 split and the top line).
  if (isInsideBet(bet.type)) return parseInsideValue(bet.value).includes(number);

  // 0 and 00 are neither red/black, odd/even, high/low, nor in any dozen or
  // column, so every outside bet loses when either comes up.
  // (This check matters: without it, 00 (stored as 37) would count as "high".)
  if (isZeroPocket(number)) return false;

  switch (bet.type) {
    case "red":    return getColor(number) === "red";
    case "black":  return getColor(number) === "black";
    case "odd":    return number % 2 === 1;
    case "even":   return number % 2 === 0;
    case "low":    return number <= 18;
    case "high":   return number >= 19;
    case "dozen":  return Math.ceil(number / 12) === bet.value;      // 1-12 -> 1, 13-24 -> 2, 25-36 -> 3
    case "column": return ((number - 1) % 3) + 1 === bet.value;      // 1,4,7... -> 1   2,5,8... -> 2   3,6,9... -> 3
    default:       return false;
  }
}

// How much money comes back for a bet: the stake plus the winnings if it
// wins ("35 to 1" on $10 returns $360), or 0 if it loses.
function getPayout(bet, number) {
  return isWinningBet(bet, number) ? bet.amount * (PAYOUTS[bet.type] + 1) : 0;
}

// The most a set of bets could win (profit), trying every pocket on the wheel.
function getPotentialWin(bets) {
  if (bets.length === 0) return 0;
  const totalBet = bets.reduce((sum, bet) => sum + bet.amount, 0);
  const best = Math.max(...WHEEL_ORDER.map((number) =>
    bets.reduce((sum, bet) => sum + getPayout(bet, number), 0)
  ));
  return best - totalBet;
}

/* ---------- names ---------- */

// A unique key for a bet, so the same bet placed twice gets combined.
function getBetKey(type, value) {
  return value === null ? type : `${type}:${value}`;
}

// Human-readable name for a bet, e.g. "Number 17", "Split 17/20" or
// "2nd Dozen (13-24)".
function describeBet(bet) {
  const ordinal = ["", "1st", "2nd", "3rd"];
  const numbers = isInsideBet(bet.type) ? parseInsideValue(bet.value).map(formatNumber) : [];

  switch (bet.type) {
    case "straight": return `Number ${formatNumber(bet.value)}`;
    case "split":    return `Split ${numbers.join("/")}`;
    case "street":   return `Street ${numbers.join("/")}`;
    case "corner":   return `Corner ${numbers.join("/")}`;
    case "sixline":  return `Six Line ${numbers[0]}–${numbers[numbers.length - 1]}`;
    case "topline":  return "Top Line 0/00/1/2/3";
    case "red":      return "Red";
    case "black":    return "Black";
    case "odd":      return "Odd";
    case "even":     return "Even";
    case "low":      return "Low (1-18)";
    case "high":     return "High (19-36)";
    case "dozen": {
      const start = (bet.value - 1) * 12 + 1;
      return `${ordinal[bet.value]} Dozen (${start}-${start + 11})`;
    }
    case "column":   return `${ordinal[bet.value]} Column`;
    default:         return bet.type;
  }
}

/* ---------- randomness ---------- */

// Picks a random pocket from the wheel (0, 00, or 1-36).
// crypto.getRandomValues is a better random source than Math.random, and
// throwing away values above `limit` keeps every pocket exactly equally likely.
function getRandomNumber() {
  const count = WHEEL_ORDER.length; // 38
  const limit = Math.floor(0x100000000 / count) * count;
  const buffer = new Uint32Array(1);
  let value;
  do {
    crypto.getRandomValues(buffer);
    value = buffer[0];
  } while (value >= limit);
  return WHEEL_ORDER[value % count];
}
