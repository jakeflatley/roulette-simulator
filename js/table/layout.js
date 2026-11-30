"use strict";

/* =========================================================
   TABLE / LAYOUT – where everything sits on the table, and the bet
   spots: one rectangle for each bet you can make.
   Uses: config/wheel-layout.js (DOUBLE_ZERO), core/rules.js

   Coordinates: the table top is flat at height y = 0.
   x goes left → right; z goes from the far side (negative) toward the
   player (positive). 1 unit = the width of one number cell.
   ========================================================= */

// Number cells are a little taller than they are wide, like a real mat.
// The whole layout is 14 wide (0/00 column + 12 numbers + "2 to 1") and
// 3 × 1.25 + 2 × 1 = 5.75 deep, centered on the middle of the table.
const LAYOUT = {
  left: -7,         // left edge of the 0/00 column
  top: -2.875,      // far edge of the 3-6-9 ... 36 row
  row: 1.25,        // depth of a number row
  outsideRow: 1.0,  // depth of the dozens row and the red/black row
};

// The felt covers the layout and the wheel, which sits next to the 0.
const FELT = { minX: -18.6, maxX: 8.6, minZ: -4.4, maxZ: 4.4, pxPerUnit: 100 };
const WHEEL_POSITION = { x: -13.4, z: 0 };

// The dealer's chip tray on the far side (props/chip-props.js). Losing
// chips are swept toward it at the end of a round (table/chip-stacks.js).
const DEALER_TRAY_POSITION = { x: -0.4, z: -3.75 };

// Where the player's winnings slide to: the near edge, in front of the layout.
const PLAYER_SIDE_Z = 3.9;

let spots = []; // every bet spot on the layout (filled by buildTable)

// Each spot has a bet `type` and `value` like a real bet, so the same
// rules (isWinningBet) work on both.
// Returns the main spots (numbers and outside bets) followed by the
// inside-bet spots on the lines between numbers.
function buildSpots() {
  return [...buildMainSpots(), ...buildInsideSpots()];
}

// The numbers, 0/00, columns, dozens and even-money bets.
function buildMainSpots() {
  const list = [];
  const add = (type, value, x0, z0, width, depth, label, color = null) => {
    list.push({
      type,
      value,
      key: getBetKey(type, value),
      x0, z0,
      x1: x0 + width,
      z1: z0 + depth,
      cx: x0 + width / 2, // center
      cz: z0 + depth / 2,
      chipX: x0 + width / 2, // where its chips sit (the center, unless moved below)
      chipZ: z0 + depth / 2,
      label,
      color,
      inside: false,
      win: false,
      glow: null,
    });
  };

  const numbersDepth = 3 * LAYOUT.row;

  // 0 and 00 share the left column: 00 on the far side (next to 3),
  // 0 on the near side (next to 1), like a standard American mat.
  add("straight", DOUBLE_ZERO, LAYOUT.left, LAYOUT.top, 1, numbersDepth / 2, "00", "green");
  add("straight", 0, LAYOUT.left, LAYOUT.top + numbersDepth / 2, 1, numbersDepth / 2, "0", "green");

  // Numbers 1-36 in 3 rows (far row: 3, 6, 9 ... 36), plus "2 to 1" column bets
  for (let row = 0; row < 3; row++) {
    const offset = 3 - row; // far row -> 3, middle -> 2, near -> 1
    const z = LAYOUT.top + row * LAYOUT.row;
    for (let col = 0; col < 12; col++) {
      const number = col * 3 + offset;
      add("straight", number, LAYOUT.left + 1 + col, z, 1, LAYOUT.row, String(number), getColor(number));
    }
    add("column", offset, LAYOUT.left + 13, z, 1, LAYOUT.row, "2 to 1");
  }

  // Dozens
  const dozenZ = LAYOUT.top + numbersDepth;
  ["1st 12", "2nd 12", "3rd 12"].forEach((label, i) => {
    add("dozen", i + 1, LAYOUT.left + 1 + i * 4, dozenZ, 4, LAYOUT.outsideRow, label);
  });
  // The middle of each dozen is right below a six line on the edge above,
  // so their chips would touch. Sit dozen chips a little toward the player.
  list.filter((spot) => spot.type === "dozen").forEach((spot) => {
    spot.chipZ += 0.12;
  });

  // Even-money bets
  const outsideZ = dozenZ + LAYOUT.outsideRow;
  [["low", "1 - 18"], ["even", "EVEN"], ["red", ""], ["black", ""], ["odd", "ODD"], ["high", "19 - 36"]]
    .forEach(([type, label], i) => {
      add(type, null, LAYOUT.left + 1 + i * 2, outsideZ, 2, LAYOUT.outsideRow, label);
    });

  return list;
}

// Inside bets sit on the lines between numbers. Each gets a small
// clickable zone centered on its line or corner:
//
//   ┌────┬────┐      split  = on the line between 2 numbers
//   │ 3  │ 6  │      corner = where 4 numbers meet
//   ├──S─C──S─┤      street = on the near edge of a column of 3
//   │ 2  S 5  │      six line = on the near edge, between 2 columns
//   ├──S─C──S─┤
//   │ 1  │ 4  │
//   └─ST─6L─ST┘
function buildInsideSpots() {
  const list = [];
  const pad = 0.14; // half the size of a zone across its line
  const numberAt = (col, row) => col * 3 + (3 - row); // row 0 = far row (3, 6, 9 ...)
  const colLeft = (col) => LAYOUT.left + 1 + col;     // left edge of a number column
  const rowTop = (row) => LAYOUT.top + row * LAYOUT.row; // far edge of a number row
  const numbersNearEdge = rowTop(3);

  const add = (type, numbers, cx, cz, halfWidth, halfDepth) => {
    const value = makeInsideValue(numbers);
    list.push({
      type,
      value,
      key: getBetKey(type, value),
      x0: cx - halfWidth,
      x1: cx + halfWidth,
      z0: cz - halfDepth,
      z1: cz + halfDepth,
      cx,
      cz,
      chipX: cx,
      chipZ: cz,
      label: "",
      color: null,
      inside: true,
      win: false,
      glow: null,
    });
  };

  for (let col = 0; col < 12; col++) {
    const middle = colLeft(col) + 0.5;
    const columnNumbers = [numberAt(col, 0), numberAt(col, 1), numberAt(col, 2)];

    // Splits between rows in this column (e.g. 2/3), and the street
    for (let row = 0; row < 2; row++) {
      add("split", [numberAt(col, row), numberAt(col, row + 1)], middle, rowTop(row + 1), 0.32, pad);
    }
    add("street", columnNumbers, middle, numbersNearEdge, 0.32, pad);

    // Lines shared with the next column: splits (e.g. 2/5), corners, six line
    if (col < 11) {
      const line = colLeft(col + 1);
      const nextNumbers = [numberAt(col + 1, 0), numberAt(col + 1, 1), numberAt(col + 1, 2)];
      for (let row = 0; row < 3; row++) {
        add("split", [numberAt(col, row), numberAt(col + 1, row)], line, rowTop(row) + LAYOUT.row / 2, pad, LAYOUT.row * 0.3);
      }
      for (let row = 0; row < 2; row++) {
        add("corner", [
          numberAt(col, row), numberAt(col, row + 1),
          numberAt(col + 1, row), numberAt(col + 1, row + 1),
        ], line, rowTop(row + 1), pad, pad);
      }
      add("sixline", [...columnNumbers, ...nextNumbers], line, numbersNearEdge, pad, pad);
    }
  }

  // 0/00 split (the line between them) and the top line 0-00-1-2-3
  // (the near corner where 0 meets 1).
  add("split", [0, DOUBLE_ZERO], LAYOUT.left + 0.5, rowTop(1.5), 0.32, pad);
  add("topline", [0, DOUBLE_ZERO, 1, 2, 3], colLeft(0), numbersNearEdge, pad, pad);

  return list;
}

function getSpotByKey(key) {
  return spots.find((spot) => spot.key === key) || null;
}
