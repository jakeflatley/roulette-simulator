"use strict";

/* =========================================================
   TABLE / CHIP MODELS – what a 3D chip looks like, and building a
   stack of them for one bet
   Uses: config/colors.js (CHIP_COLORS), core/rules.js (getBetKey),
         core/chips.js, scene/textures.js, table/layout.js (getSpotByKey)
   ========================================================= */

// Chip size, in table units (a number cell is 1 wide and 1.1 deep).
// The closest two bet spots can be is 0.5 apart – e.g. a number and the
// split on the line next to it – so a chip must be narrower than 0.5 or
// neighbouring stacks would overlap. 0.44 wide leaves a small gap.
// (tests/layout.test.js checks this.)
const CHIP_RADIUS = 0.22;
const CHIP_HEIGHT = 0.045; // about the same thickness-to-width as a real chip
const MAX_STACK = 6;       // most chips drawn in one stack
const CHIP_JITTER = 0.02;  // how far each chip in a stack can sit off-center

const chipCache = {}; // shapes, materials and textures are made once and reused

// Returns chipCache[key], calling make() to create it the first time.
function fromChipCache(key, make) {
  if (!(key in chipCache)) chipCache[key] = make();
  return chipCache[key];
}

/* ---------- shapes & materials ---------- */

function getChipGeometry() {
  if (!chipCache.body) {
    chipCache.body = new THREE.CylinderGeometry(CHIP_RADIUS, CHIP_RADIUS, CHIP_HEIGHT, 40);
    chipCache.face = new THREE.CircleGeometry(CHIP_RADIUS * 0.985, 40);
    chipCache.glow = new THREE.CircleGeometry(CHIP_RADIUS * 2.4, 40);
  }
  return chipCache;
}

// Materials for a chip's body: [side, top, bottom].
function getChipMaterials(denomination) {
  return fromChipCache(`body-${denomination}`, () => {
    const colors = CHIP_COLORS[denomination];
    // Clay chips: a soft sheen, not a mirror shine
    const side = new THREE.MeshStandardMaterial({ map: makeChipSideTexture(colors), roughness: 0.42 });
    const cap = new THREE.MeshStandardMaterial({ color: colors.main, roughness: 0.42 });
    return [side, cap, cap];
  });
}

// The top of the chip with its design and amount.
function getChipFaceMaterial(denomination, label) {
  return fromChipCache(`face-${denomination}-${label}`, () => new THREE.MeshStandardMaterial({
    map: makeChipFaceTexture(CHIP_COLORS[denomination], label),
    roughness: 0.45,
  }));
}

/* ---------- textures (pictures painted on a 2D canvas) ---------- */

// Stripes around the chip's edge.
function makeChipSideTexture(colors) {
  const { canvas, g } = makeCanvas(256, 32);
  paintChipEdge(g, colors, 32);
  return canvasTexture(canvas);
}

// The stripes around a chip's edge: its main color with 8 lighter bands.
// (Also used by the chips lying in the dealer's tray, props/chip-props.js.)
function paintChipEdge(g, colors, height) {
  g.fillStyle = colors.main;
  g.fillRect(0, 0, 256, height);
  g.fillStyle = colors.edge;
  for (let i = 0; i < 8; i++) {
    g.fillRect(i * 32 + 20, 0, 11, height);
  }
}

// Chip top: striped edge, solid center, dashed ring and the amount.
function makeChipFaceTexture(colors, label) {
  const size = 256;
  const c = size / 2;
  const { canvas: paint, g } = makeCanvas(size, size);

  // Edge: a disc of the stripe color, with 8 wedges of the main color over
  // it – 30° of color, then a 15° stripe showing through
  g.fillStyle = colors.edge;
  g.beginPath();
  g.arc(c, c, c, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = colors.main;
  for (let i = 0; i < 8; i++) {
    const start = (i * Math.PI) / 4;
    g.beginPath();
    g.moveTo(c, c);
    g.arc(c, c, c, start, start + Math.PI / 6);
    g.fill();
  }

  // Center
  g.beginPath();
  g.arc(c, c, c * 0.68, 0, Math.PI * 2);
  g.fill();

  // Dashed ring
  g.setLineDash([12, 9]);
  g.lineWidth = 4;
  g.strokeStyle = colors.text === "#ffffff" ? "rgba(255, 255, 255, 0.65)" : "rgba(0, 0, 0, 0.35)";
  g.beginPath();
  g.arc(c, c, c * 0.6, 0, Math.PI * 2);
  g.stroke();

  // Amount
  g.fillStyle = colors.text;
  g.font = `800 ${label.length >= 4 ? 54 : 72}px Cinzel, Georgia, serif`;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(label, c, c + 4);

  return canvasTexture(paint);
}

// Soft gold circle under a winning stack.
function getGlowTexture() {
  return fromChipCache("glowTexture", () => {
    const { canvas: paint, g } = makeCanvas(128, 128);
    const gradient = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gradient.addColorStop(0, "rgba(255, 215, 90, 1)");
    gradient.addColorStop(0.45, "rgba(255, 190, 60, 0.6)");
    gradient.addColorStop(1, "rgba(255, 170, 40, 0)");
    g.fillStyle = gradient;
    g.fillRect(0, 0, 128, 128);
    return canvasTexture(paint);
  });
}

/* ---------- stacks ---------- */

// A repeatable "random" number from 0 to 1, so a stack looks the same
// every time it's rebuilt instead of jiggling.
function seededRandom(seed) {
  const x = Math.sin(seed * 12.9898) * 43758.5453;
  return x - Math.floor(x);
}

// Builds the pile of chips for one bet, sitting on its spot.
function buildChipStack(bet) {
  const spot = getSpotByKey(getBetKey(bet.type, bet.value));
  if (!spot) return null;

  const denomination = getChipDenomination(bet.amount);
  const count = Math.min(MAX_STACK, Math.max(1, Math.ceil(bet.amount / denomination)));
  const shapes = getChipGeometry();
  const seed = [...spot.key].reduce((sum, ch) => sum + ch.charCodeAt(0), 0);

  const stack = new THREE.Group();
  stack.position.set(spot.chipX, 0, spot.chipZ);

  // The top chip and its printed face get their own group, so a newly
  // placed chip can drop onto the stack on its own.
  const top = new THREE.Group();
  stack.add(top);

  // Chips piled up, each slightly off-center like a real stack
  let jitterX = 0;
  let jitterZ = 0;
  for (let i = 0; i < count; i++) {
    jitterX = (seededRandom(seed + i) - 0.5) * CHIP_JITTER;
    jitterZ = (seededRandom(seed + i + 50) - 0.5) * CHIP_JITTER;
    const chip = new THREE.Mesh(shapes.body, getChipMaterials(denomination));
    chip.position.set(jitterX, CHIP_HEIGHT * (i + 0.5), jitterZ);
    chip.rotation.y = seededRandom(seed + i + 100) * Math.PI * 2;
    chip.castShadow = true;
    chip.receiveShadow = true;
    (i === count - 1 ? top : stack).add(chip);
  }

  // Printed top face with the bet amount, facing the player
  const face = new THREE.Mesh(shapes.face, getChipFaceMaterial(denomination, formatChipLabel(bet.amount)));
  face.rotation.x = -Math.PI / 2;
  face.position.set(jitterX, CHIP_HEIGHT * count + 0.001, jitterZ);
  top.add(face);

  stack.userData = { key: spot.key, denomination, count, glow: null, top, waitingForDrop: false };
  return stack;
}

// Adds a pulsing gold pool of light under a winning stack.
function addStackGlow(stack) {
  const glow = new THREE.Mesh(
    getChipGeometry().glow,
    new THREE.MeshBasicMaterial({
      map: getGlowTexture(),
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  glow.rotation.x = -Math.PI / 2;
  glow.position.y = 0.015;
  stack.add(glow);
  stack.userData.glow = glow;
}
