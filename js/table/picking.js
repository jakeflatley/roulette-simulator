"use strict";

/* =========================================================
   TABLE / PICKING – connecting the 2D screen and the 3D table:
   which bet spot is under the mouse, and where things on the table
   appear on the screen
   Uses: scene/scene.js (renderer3d, camera3d), scene/camera.js
         (projectToScreen), table/layout.js, table/chip-models.js
         (CHIP_RADIUS, CHIP_HEIGHT), table/chip-stacks.js (chipStacks, CHIP_LIFT)
   ========================================================= */

const raycaster = window.THREE ? new THREE.Raycaster() : null;
const tablePlane = window.THREE ? new THREE.Plane(new THREE.Vector3(0, 1, 0), 0) : null;

// Which bet spot is under a point on the screen? Shoots a ray from the
// camera through that point and sees where it hits the table top.
function getSpotAt(clientX, clientY) {
  if (!renderer3d) return null;
  const pointer = new THREE.Vector2(
    (clientX / window.innerWidth) * 2 - 1,
    -(clientY / window.innerHeight) * 2 + 1
  );
  raycaster.setFromCamera(pointer, camera3d);

  const hit = new THREE.Vector3();
  if (!raycaster.ray.intersectPlane(tablePlane, hit)) return null;

  const contains = (spot) =>
    hit.x >= spot.x0 && hit.x <= spot.x1 && hit.z >= spot.z0 && hit.z <= spot.z1;

  // Inside-bet zones sit on top of the number cells, so check them first:
  // near a line you get the split/corner, in the middle the number.
  return spots.find((spot) => spot.inside && contains(spot))
    || spots.find((spot) => !spot.inside && contains(spot))
    || null;
}

// Where a spot's center appears on the screen.
function getSpotScreenCenter(spot) {
  return projectToScreen(new THREE.Vector3(spot.cx, 0, spot.cz));
}

// How a flat chip at (x, y, z) looks on screen: its center, and how wide
// and tall it appears. It's an oval, because the table is tilted.
function getChipScreenShape(x, y, z) {
  const at = (dx, dz) => projectToScreen(new THREE.Vector3(x + dx, y, z + dz));
  const center = at(0, 0);
  const left = at(-CHIP_RADIUS, 0);
  const right = at(CHIP_RADIUS, 0);
  const far = at(0, -CHIP_RADIUS);
  const near = at(0, CHIP_RADIUS);
  return {
    x: center.x,
    y: center.y,
    width: Math.hypot(right.x - left.x, right.y - left.y),
    height: Math.hypot(near.x - far.x, near.y - far.y),
  };
}

// Where a chip being placed on `spot` is handed over from the flying 2D
// chip to the 3D one: just above the top of the spot's stack.
function getChipLanding(spot) {
  const stack = chipStacks.find((s) => s.userData.key === spot.key);
  const height = stack ? CHIP_HEIGHT * stack.userData.count : 0;
  return getChipScreenShape(spot.chipX, height + CHIP_LIFT, spot.chipZ);
}

// Screen shapes of every chip stack's top (so Clear can fly them back).
function getChipStackScreenPositions() {
  return chipStacks.map((stack) => ({
    key: stack.userData.key,
    chipValue: stack.userData.denomination,
    from: getChipScreenShape(stack.position.x, CHIP_HEIGHT * stack.userData.count, stack.position.z),
  }));
}
