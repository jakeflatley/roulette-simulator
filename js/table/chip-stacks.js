"use strict";

/* =========================================================
   TABLE / CHIP STACKS – keeping the chips on the 3D table in sync with
   the bets, dropping newly placed chips in, and clearing the table
   Uses: config/timing.js, core/rules.js (getBetKey), scene/scene.js
         (scene3d, renderer3d), scene/animation.js (tween),
         scene/shapes.js (randomBetween), table/layout.js
         (DEALER_TRAY_POSITION, PLAYER_SIDE_Z), table/chip-models.js,
         table/highlights.js (boardFade)

   How a chip is added to a stack that's already on the table:
     1. The bet changes, so the stack is rebuilt with its new total.
     2. While the 2D chip is flying, the OLD stack stays on the table as a
        "stand-in" (with its old amount printed on top), and the rebuilt
        stack is hidden.
     3. When the flying chip arrives, the rebuilt stack's top chip appears
        in its place and falls onto the stand-in.
     4. The moment it hits, the stand-in is swapped for the rebuilt stack.
   So the old amount stays visible until the new chip covers it.
   ========================================================= */

const CHIP_LIFT = 0.45;    // a placed chip is let go this high above its stack, then drops
const DROP_MS = 150;       // how long the last little fall onto the stack takes
const SETTLE_HOP = 0.035;  // the tiny bounce a chip makes as it lands
const SETTLE_MS = 140;

let chipStacks = []; // 3D chip stacks currently on the table

// Rebuilds the chip stacks on the table to match `bets`.
// outcome: true once the result is shown (winning stacks glow)
// justPlaced: a Set of keys of bets that were just placed (their top chips drop in)
function syncChipStacks(bets, { outcome = false, justPlaced = new Set() } = {}) {
  if (!renderer3d) return;

  // Remember what's on the table right now for each bet – what the player
  // actually SEES, which for a stack still waiting for its chip is its
  // stand-in – and which stacks are still waiting for a flying chip.
  const visibleBefore = new Map();
  const waiting = new Set();
  chipStacks.forEach((stack) => {
    const { key, waitingForDrop, standIn } = stack.userData;
    if (waitingForDrop) waiting.add(key);
    visibleBefore.set(key, standIn || stack);
    scene3d.remove(stack);
  });
  chipStacks = [];

  const standInsInUse = new Set();
  bets.forEach((bet) => {
    const stack = buildChipStack(bet);
    if (!stack) return;
    const key = stack.userData.key;
    stack.userData.won = Boolean(outcome && bet.won); // used by the end-of-round sweep
    if (stack.userData.won) addStackGlow(stack);
    if (justPlaced.has(key) || waiting.has(key)) {
      holdTopChip(stack, visibleBefore.get(key));
      if (stack.userData.standIn) standInsInUse.add(stack.userData.standIn);
    }
    scene3d.add(stack);
    chipStacks.push(stack);
  });

  // Take away any old stand-ins that nothing needs any more (e.g. after Clear).
  visibleBefore.forEach((object) => {
    if (!standInsInUse.has(object)) scene3d.remove(object);
  });
}

// A chip was just placed on this stack. Until the flying 2D chip arrives
// (see landPlacedChip), keep showing what was there before:
//  - if there was already a stack, show that old stack as a stand-in
//  - if the spot was empty, show nothing (hide the new top chip)
function holdTopChip(stack, previous = null) {
  stack.userData.waitingForDrop = true;

  if (previous) {
    stack.userData.standIn = previous;
    stack.visible = false;
    scene3d.add(previous); // (it was taken off the table during the rebuild)
  } else {
    stack.userData.top.visible = false;
  }

  // Safety net: show it anyway if the flight never reports landing.
  // (Generous, because Rebet sends several chips one after another.)
  setTimeout(() => landPlacedChip(stack.userData.key), CHIP_FLIGHT_MS + 1500);
}

// Called when the flying 2D chip reaches the spot. In the same frame, the
// 3D top chip appears exactly where the 2D chip was, then falls the last
// little bit onto the stack. Returns a promise for when it hits.
function landPlacedChip(key) {
  const stack = chipStacks.find((s) => s.userData.key === key && s.userData.waitingForDrop);
  if (!stack) return Promise.resolve();

  const { top, standIn } = stack.userData;
  stack.userData.waitingForDrop = false;

  // While the chip falls, only its top chip is shown – the stand-in
  // underneath still shows the old stack, label and all.
  const lowerChips = stack.children.filter((child) => child !== top);
  if (standIn) lowerChips.forEach((child) => { child.visible = false; });
  stack.visible = true;
  top.visible = true;
  top.position.y = CHIP_LIFT;

  return tween(DROP_MS, (t) => {
    top.position.y = CHIP_LIFT * (1 - t);
  }, (t) => t * t) // speeds up as it falls, like gravity
    .then(() => {
      // A tiny bounce as it settles (not waited for – the clack plays on impact)
      tween(SETTLE_MS, (t) => {
        top.position.y = SETTLE_HOP * Math.sin(Math.PI * t);
      }, (t) => t);

      // It's landed: swap the stand-in for the real stack. (Skipped if the
      // stack was rebuilt mid-fall – the new one now owns the stand-in.)
      if (!standIn || !chipStacks.includes(stack)) return;
      scene3d.remove(standIn);
      stack.userData.standIn = null;
      lowerChips.forEach((child) => { child.visible = true; });
    });
}

// End of a round, like a real dealer clearing the table: losing chips
// are swept toward the dealer's tray, winning chips slide toward the
// player. Both shrink away near the end while the gold glow fades.
function fadeOutBoard(durationMs) {
  const moves = chipStacks.map((stack) => {
    const from = stack.position.clone();
    const to = stack.userData.won
      ? new THREE.Vector3(from.x, 0, PLAYER_SIDE_Z)
      : new THREE.Vector3(
        DEALER_TRAY_POSITION.x + randomBetween(-1.5, 1.5), // spread out a little
        0,
        DEALER_TRAY_POSITION.z + 0.6
      );
    return { stack, from, to };
  });

  return tween(durationMs, (t) => {
    boardFade = 1 - t;
    moves.forEach(({ stack, from, to }) => {
      stack.position.lerpVectors(from, to, t);
      stack.scale.setScalar(Math.max(0.001, 1 - t * t * t)); // stays full size until near the end
    });
  });
}
