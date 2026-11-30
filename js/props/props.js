"use strict";

/* =========================================================
   PROPS / PROPS – puts the decoration on the empty parts of the table:
   the dealer's chip tray, a win marker, spare chip stacks and drinks.
   Purely for looks – nothing here affects the game, and clicks go
   straight through (the table works out bet spots mathematically).
   Settings → Table decorations turns it all on or off.
   The props themselves are built in the other files in this folder.
   Uses: core/settings.js, scene/scene.js (scene3d), table/layout.js,
         props/chip-props.js, props/win-marker.js, props/drinks.js

   Free space on the felt (see table/layout.js):
     far side      z -4.4 … -3.2   (behind the 3-6-9 row) → chip tray
     player's side z  3.2 …  4.4   (in front of 1-18 / 19-36) → stacks, a drink
     left gap      x -9.9 … -7.3   (between the wheel and 0/00) → stacks, a drink
   ========================================================= */

let propsGroup = null;

// Spare chip stacks: [x, z, chip value, how many chips]
const SPARE_STACKS = [
  // player's side
  [4.6, 3.8, 25, 6],
  [5.15, 3.65, 100, 4],
  [5.05, 4.1, 5, 9],
  [-5.7, 3.75, 500, 3],
  [-6.2, 3.95, 1, 7],
  // between the wheel and the layout
  [-8.45, -2.4, 1000, 5],
  [-8.0, -2.85, 100, 8],
  [-8.6, -1.75, 25, 4],
];

// Single chips lying on the felt: [x, z, chip value, turn]
const LOOSE_CHIPS = [
  [5.7, 3.95, 25, 0.4],
  [-5.2, 4.0, 5, 1.9],
];

function buildTableProps() {
  propsGroup = new THREE.Group();

  // Far side: the dealer's chip tray, the win marker and a martini
  propsGroup.add(makeChipTray(DEALER_TRAY_POSITION.x, DEALER_TRAY_POSITION.z));
  propsGroup.add(makeWinMarker(3.0, -3.7));
  propsGroup.add(makeMartini(7.85, -3.7));

  // Spare chips and whiskey on the player's side and by the wheel
  SPARE_STACKS.forEach(([x, z, value, count]) => propsGroup.add(makeChipStack(value, count, x, z)));
  LOOSE_CHIPS.forEach(([x, z, value, turn]) => propsGroup.add(makeLooseChip(value, x, z, turn)));
  propsGroup.add(makeTumbler(6.55, 3.8));
  propsGroup.add(makeTumbler(-8.45, 2.55));

  propsGroup.traverse((object) => {
    if (object.isMesh) object.receiveShadow = true;
  });
  scene3d.add(propsGroup);
  applyDecorations();
}

// Shows or hides the decoration (Settings → Table decorations).
function applyDecorations() {
  if (propsGroup) propsGroup.visible = settings.decorations;
}
