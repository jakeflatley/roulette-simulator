"use strict";

/* =========================================================
   PROPS / CHIP PROPS – decorative chips: spare stacks, loose chips and
   the dealer's chip tray
   Uses: config/colors.js (CHIP_COLORS), core/chips.js (formatChipLabel),
         scene/shapes.js, scene/textures.js,
         table/chip-models.js (chip sizes, shapes, materials, paintChipEdge)
   ========================================================= */

let trayMaterials = null;

function getTrayMaterials() {
  if (!trayMaterials) {
    trayMaterials = {
      body: new THREE.MeshStandardMaterial({ color: 0x24170e, map: woodTexture(2, 1), roughness: 0.3, metalness: 0.05 }),
      ridge: new THREE.MeshStandardMaterial({ color: 0x3a2616, map: woodTexture(1, 1), roughness: 0.28 }),
    };
  }
  return trayMaterials;
}

/* ---------- stacks & loose chips ---------- */

// A stack of chips of one value, a little messy, with the value on top.
function makeChipStack(value, count, x, z) {
  const stack = new THREE.Group();
  stack.position.set(x, 0, z);
  stack.rotation.y = randomBetween(0, Math.PI * 2);

  const shapes = getChipGeometry();
  for (let i = 0; i < count; i++) {
    const chip = new THREE.Mesh(shapes.body, getChipMaterials(value));
    chip.position.set(randomBetween(-0.015, 0.015), CHIP_HEIGHT * (i + 0.5), randomBetween(-0.015, 0.015));
    chip.rotation.y = randomBetween(0, Math.PI * 2);
    chip.castShadow = true;
    stack.add(chip);
  }

  const face = new THREE.Mesh(shapes.face, getChipFaceMaterial(value, formatChipLabel(value)));
  face.rotation.x = -Math.PI / 2;
  face.position.y = CHIP_HEIGHT * count + 0.001;
  stack.add(face);
  return stack;
}

// A single chip lying on the felt.
function makeLooseChip(value, x, z, turn) {
  const chip = makeChipStack(value, 1, x, z);
  chip.rotation.y = turn;
  return chip;
}

/* ---------- the dealer's chip tray ---------- */

// The edge of a chip, repeated, for a row of chips lying on their sides
// in the tray. Dark seams separate the chips.
function getChipRollMaterial(value, chipsPerRow) {
  const key = `roll-${value}`;
  if (!chipCache[key]) {
    const { canvas, g } = makeCanvas(256, 16);
    paintChipEdge(g, CHIP_COLORS[value], 16);
    g.fillStyle = "rgba(0, 0, 0, 0.5)"; // the gap between two chips
    g.fillRect(0, 0, 256, 2);
    chipCache[key] = new THREE.MeshStandardMaterial({
      map: canvasTexture(canvas, [1, chipsPerRow]), // one band per chip
      roughness: 0.42,
    });
  }
  return chipCache[key];
}

// A dark wooden tray with ridges, holding rows of chips lying on their
// sides, sorted by value.
function makeChipTray(x, z) {
  const m = getTrayMaterials();
  const rows = [1, 1, 5, 5, 25, 25, 100, 100, 500, 1000];
  const chipsPerRow = 16;
  const rowSpacing = CHIP_RADIUS * 2 + 0.07;
  const rowLength = chipsPerRow * CHIP_HEIGHT;
  const width = rows.length * rowSpacing + 0.16;
  const depth = rowLength + 0.2;

  const tray = new THREE.Group();
  tray.position.set(x, 0, z);

  // Base and the low walls at the front and back
  const base = makeMesh(new THREE.BoxGeometry(width, 0.08, depth), m.body);
  base.position.y = 0.04;
  tray.add(base);
  [-1, 1].forEach((side) => {
    const wall = makeMesh(new THREE.BoxGeometry(width, 0.2, 0.05), m.body);
    wall.position.set(0, 0.1, side * (depth / 2 - 0.025));
    tray.add(wall);
  });

  const rollShape = new THREE.CylinderGeometry(CHIP_RADIUS, CHIP_RADIUS, rowLength, 32);
  const ridgeShape = new THREE.BoxGeometry(0.035, 0.13, depth - 0.1);

  rows.forEach((value, i) => {
    const rowX = -width / 2 + 0.08 + rowSpacing * (i + 0.5);

    // A row of chips lying on their sides (a cylinder along the tray)
    const cap = getChipFaceMaterial(value, formatChipLabel(value));
    const roll = makeMesh(rollShape, [getChipRollMaterial(value, chipsPerRow), cap, cap]);
    roll.rotation.x = Math.PI / 2;
    roll.position.set(rowX, 0.08 + CHIP_RADIUS * 0.8, 0);
    tray.add(roll);

    // Ridge between this row and the next
    if (i < rows.length - 1) {
      const ridge = new THREE.Mesh(ridgeShape, m.ridge);
      ridge.position.set(rowX + rowSpacing / 2, 0.12, 0);
      tray.add(ridge);
    }
  });

  return tray;
}
