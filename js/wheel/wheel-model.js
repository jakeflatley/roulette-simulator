"use strict";

/* =========================================================
   WHEEL / MODEL – builds the 3D roulette wheel from simple shapes and
   adds it to the scene at the end of the table
   Uses: config/wheel-layout.js, config/colors.js (WHEEL_COLORS),
         core/rules.js, scene/scene.js (scene3d, renderer3d),
         scene/shapes.js, scene/materials.js, scene/textures.js,
         table/layout.js (WHEEL_POSITION), wheel/wheel-animation.js
   ========================================================= */

// Sizes in 3D units (the whole wheel is about 7 units across).
const WHEEL = {
  rotorRadius: 2.55,  // the spinning part: numbers 2.2–2.55, pockets 1.75–2.2
  numbersInner: 2.2,
  pocketsInner: 1.75,
  ballTrack: 2.85,    // where the ball rolls while spinning
  ballPocket: 1.97,   // where the ball rests in a pocket
  ballSize: 0.085,
};

const FULL_TURN = 2 * Math.PI;

let wheelGroup = null; // the whole wheel (stays null if 3D isn't available)
let rotor;             // the part that spins (pockets, cone, turret)
let ball;

function buildWheel() {
  wheelGroup = new THREE.Group();
  // The bowl's underside is 0.4 below its center, so lift it to sit on the felt.
  wheelGroup.position.set(WHEEL_POSITION.x, 0.4, WHEEL_POSITION.z);

  wheelGroup.add(buildBowl());
  rotor = buildRotor();
  wheelGroup.add(rotor);
  ball = buildBall();
  wheelGroup.add(ball);

  scene3d.add(wheelGroup);
  drawWheel();
  startIdleTurning(); // wheel/wheel-animation.js
}

/* ---------- the parts of the wheel ----------
   (makeMesh, makeFlatRing and latheShape are in scene/shapes.js;
   the brass, metal and wood materials are in scene/materials.js) */

// The wooden bowl and ball track. These don't spin.
function buildBowl() {
  const m = getSharedMaterials();
  const bowl = new THREE.Group();

  // Sloped ball track
  bowl.add(makeMesh(latheShape([[2.55, 0.0], [2.62, 0.12], [3.1, 0.32], [3.2, 0.42]], 96), m.lightWood));

  // Raised outer rim and the outside of the bowl
  bowl.add(makeMesh(latheShape([[3.2, 0.42], [3.32, 0.48], [3.42, 0.44], [3.45, 0.2], [3.4, -0.35], [2.5, -0.4]], 96), m.darkWood));

  // Gold trim
  bowl.add(makeFlatRing(3.32, 0.025, 0.48, m.brass));
  bowl.add(makeFlatRing(2.58, 0.02, 0.04, m.brass));

  // Small brass diamonds on the track that knock the ball around
  for (let i = 0; i < 8; i++) {
    const diamond = makeMesh(new THREE.OctahedronGeometry(0.06), m.brass);
    diamond.scale.y = 0.5;
    bowl.add(placeOnCircle(diamond, (i / 8) * FULL_TURN, 3.02, 0.3));
  }

  return bowl;
}

// Everything that spins: pockets and numbers, dividers, cone and turret.
function buildRotor() {
  const m = getSharedMaterials();
  const group = new THREE.Group();

  // Flat disk painted with the pockets and numbers (see makePocketTexture)
  const texture = makePocketTexture();
  texture.anisotropy = renderer3d.capabilities.getMaxAnisotropy(); // sharper at an angle
  const disk = new THREE.Mesh(
    new THREE.CircleGeometry(WHEEL.rotorRadius, 96),
    new THREE.MeshStandardMaterial({ map: texture, roughness: 0.5, metalness: 0.05 })
  );
  disk.rotation.x = -Math.PI / 2; // lie flat
  disk.position.y = 0.01;
  disk.receiveShadow = true;
  group.add(disk);

  // Metal dividers standing up between the pockets
  const segment = FULL_TURN / WHEEL_ORDER.length;
  const dividerShape = new THREE.BoxGeometry(WHEEL.numbersInner - WHEEL.pocketsInner, 0.08, 0.022);
  const middle = (WHEEL.numbersInner + WHEEL.pocketsInner) / 2;
  for (let i = 0; i < WHEEL_ORDER.length; i++) {
    const angle = i * segment;
    const divider = placeOnCircle(makeMesh(dividerShape, m.metal), angle, middle, 0.05);
    divider.rotation.y = -angle; // point outward from the center
    group.add(divider);
  }
  group.add(makeFlatRing(WHEEL.numbersInner, 0.016, 0.03, m.metal));
  group.add(makeFlatRing(WHEEL.pocketsInner, 0.022, 0.03, m.brass));

  // Wooden cone in the middle
  group.add(makeMesh(latheShape([[1.7, 0.0], [1.55, 0.06], [1.2, 0.2], [0.8, 0.3], [0.45, 0.36], [0, 0.38]], 96), m.coneWood));
  group.add(makeFlatRing(1.62, 0.02, 0.03, m.brass));

  group.add(buildTurret());
  return group;
}

// Brass turret (the handle in the center), like a candlestick, with two
// crossing bars that have a ball on each end.
function buildTurret() {
  const m = getSharedMaterials();
  const turret = new THREE.Group();

  turret.add(makeMesh(latheShape([
    [0.5, 0.36], [0.48, 0.46], [0.25, 0.52], [0.14, 0.6], [0.2, 0.72], [0.12, 0.85],
    [0.08, 1.05], [0.14, 1.15], [0.08, 1.25], [0.12, 1.35], [0, 1.45],
  ], 48), m.brass));

  for (let k = 0; k < 2; k++) {
    const bar = makeMesh(new THREE.CylinderGeometry(0.035, 0.035, 1.1, 16), m.brass);
    bar.rotation.z = Math.PI / 2;     // lie sideways
    bar.rotation.y = (k * Math.PI) / 2;
    bar.position.y = 0.62;
    turret.add(bar);
  }
  for (let k = 0; k < 4; k++) {
    const knob = makeMesh(new THREE.SphereGeometry(0.075, 16, 12), m.brass);
    turret.add(placeOnCircle(knob, (k * Math.PI) / 2, 0.55, 0.62));
  }

  return turret;
}

// The ball: glossy white, so it catches a highlight from the room lights.
function buildBall() {
  const material = new THREE.MeshPhysicalMaterial({
    color: 0xf7f7f7, roughness: 0.12, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.05,
  });
  const sphere = new THREE.Mesh(new THREE.SphereGeometry(WHEEL.ballSize, 24, 16), material);
  sphere.castShadow = true;
  sphere.visible = false;
  return sphere;
}

// Paints the pockets and numbers onto a 2D canvas, which becomes the
// "texture" (picture) on the spinning disk.
// A pocket drawn at canvas angle `a` ends up pointing at
// (cos a, 0, sin a) in 3D – the ball uses the same angles.
function makePocketTexture() {
  const size = 1024;
  const { canvas: paint, g } = makeCanvas(size, size);

  const center = size / 2;
  const px = center / WHEEL.rotorRadius; // pixels per 3D unit
  const segment = FULL_TURN / WHEEL_ORDER.length;

  g.translate(center, center);

  // Wood under everything
  g.fillStyle = "#4a2410";
  g.beginPath();
  g.arc(0, 0, center, 0, FULL_TURN);
  g.fill();

  WHEEL_ORDER.forEach((number, i) => {
    const start = i * segment;
    const end = start + segment;

    g.beginPath();
    g.arc(0, 0, WHEEL.rotorRadius * px, start, end);
    g.arc(0, 0, WHEEL.pocketsInner * px, end, start, true);
    g.closePath();
    g.fillStyle = WHEEL_COLORS[getColor(number)];
    g.fill();

    g.save();
    g.rotate(start + segment / 2 + Math.PI / 2);
    g.fillStyle = "#ffffff";
    g.font = "bold 44px Georgia, serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(formatNumber(number), 0, -((WHEEL.rotorRadius + WHEEL.numbersInner) / 2) * px);
    g.restore();
  });

  // Shade the pocket ring so it looks deeper than the numbers
  g.beginPath();
  g.arc(0, 0, WHEEL.numbersInner * px, 0, FULL_TURN);
  g.arc(0, 0, WHEEL.pocketsInner * px, FULL_TURN, 0, true);
  g.fillStyle = "rgba(0, 0, 0, 0.35)";
  g.fill();

  return new THREE.CanvasTexture(paint);
}
