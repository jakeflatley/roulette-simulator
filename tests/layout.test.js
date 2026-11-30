"use strict";

/* =========================================================
   Tests for js/table/layout.js – the bet spots on the table
   ========================================================= */

const ALL_SPOTS = buildSpots();
const MAIN_SPOTS = ALL_SPOTS.filter((spot) => !spot.inside);
const INSIDE_SPOTS = ALL_SPOTS.filter((spot) => spot.inside);

const countOfType = (spots, type) => spots.filter((spot) => spot.type === type).length;

test("the main layout has every number and outside bet", () => {
  assertEqual(countOfType(MAIN_SPOTS, "straight"), 38, "0, 00 and 1-36");
  assertEqual(countOfType(MAIN_SPOTS, "column"), 3);
  assertEqual(countOfType(MAIN_SPOTS, "dozen"), 3);
  ["red", "black", "odd", "even", "low", "high"].forEach((type) => {
    assertEqual(countOfType(MAIN_SPOTS, type), 1, type);
  });
});

test("the right number of inside-bet spots", () => {
  // splits: 24 inside each column + 33 between columns + the 0/00 split
  assertEqual(countOfType(INSIDE_SPOTS, "split"), 58);
  assertEqual(countOfType(INSIDE_SPOTS, "street"), 12);
  assertEqual(countOfType(INSIDE_SPOTS, "corner"), 22);
  assertEqual(countOfType(INSIDE_SPOTS, "sixline"), 11);
  assertEqual(countOfType(INSIDE_SPOTS, "topline"), 1);
});

test("every spot is a different bet", () => {
  const keys = ALL_SPOTS.map((spot) => spot.key);
  assertEqual(new Set(keys).size, keys.length);
});

test("number cells are painted the right color", () => {
  MAIN_SPOTS.filter((spot) => spot.type === "straight").forEach((spot) => {
    assertEqual(spot.color, getColor(spot.value), `number ${formatNumber(spot.value)}`);
  });
});

test("inside bets only cover numbers that touch on the table", () => {
  // Position of a number on the layout: column 0-11 and row 1-3.
  const col = (n) => Math.ceil(n / 3) - 1;
  const row = (n) => ((n - 1) % 3) + 1;

  INSIDE_SPOTS.forEach((spot) => {
    const numbers = parseInsideValue(spot.value);
    if (numbers.some(isZeroPocket)) return; // 0/00 split and top line are special

    const cols = new Set(numbers.map(col));
    const rows = new Set(numbers.map(row));
    const name = describeBet(spot);

    if (spot.type === "split") {
      assert(cols.size + rows.size === 3, `${name}: neighbours across or down`);
    } else if (spot.type === "street") {
      assertEqual([cols.size, rows.size], [1, 3], name);
    } else if (spot.type === "corner") {
      assertEqual([cols.size, rows.size], [2, 2], name);
      const [a, b] = [...cols];
      assert(Math.abs(a - b) === 1, `${name}: next-door columns`);
    } else if (spot.type === "sixline") {
      assertEqual([cols.size, rows.size], [2, 3], name);
    }
  });
});

test("chips on neighbouring spots never overlap", () => {
  // Each stack sits on its spot's chip position (chipX, chipZ), and its
  // chips can wander up to half of CHIP_JITTER off-center. Two stacks
  // overlap if they're closer than two chip radii plus that wander.
  const minimumGap = 2 * CHIP_RADIUS + CHIP_JITTER;
  let closest = Infinity;
  let closestPair = "";

  ALL_SPOTS.forEach((a, i) => {
    ALL_SPOTS.slice(i + 1).forEach((b) => {
      const distance = Math.hypot(a.chipX - b.chipX, a.chipZ - b.chipZ);
      if (distance < closest) {
        closest = distance;
        closestPair = `${describeBet(a)} and ${describeBet(b)}`;
      }
    });
  });

  assert(closest >= minimumGap,
    `${closestPair} are ${closest.toFixed(2)} apart, but chips need ${minimumGap.toFixed(2)}`);
});

test("every chip sits fully inside its own spot's area", () => {
  // Only checked for the big spots – inside bets sit on lines on purpose.
  MAIN_SPOTS.forEach((spot) => {
    const name = describeBet(spot);
    assert(spot.chipX - CHIP_RADIUS >= spot.x0 && spot.chipX + CHIP_RADIUS <= spot.x1, `${name} (left/right)`);
    assert(spot.chipZ - CHIP_RADIUS >= spot.z0 && spot.chipZ + CHIP_RADIUS <= spot.z1, `${name} (front/back)`);
  });
});

test("inside-bet zones sit on the lines and never overlap each other", () => {
  INSIDE_SPOTS.forEach((a, i) => {
    INSIDE_SPOTS.slice(i + 1).forEach((b) => {
      const overlap = a.x0 < b.x1 && b.x0 < a.x1 && a.z0 < b.z1 && b.z0 < a.z1;
      assert(!overlap, `${describeBet(a)} overlaps ${describeBet(b)}`);
    });
  });
});
