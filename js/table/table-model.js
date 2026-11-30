"use strict";

/* =========================================================
   TABLE / MODEL – builds the 3D table: the felt, the padded wooden
   rail and the table body underneath
   Uses: config/table-styles.js (getTableStyle), scene/scene.js (scene3d,
         renderer3d, onFrame), scene/textures.js, table/layout.js,
         table/felt-painting.js, table/highlights.js, props/props.js
   ========================================================= */

let feltCanvas = null;   // the 2D canvas the layout is painted on
let feltTexture = null;  // that canvas, as a picture on the 3D felt
let railMaterial = null; // so the rail can change color with the table style

function buildTable() {
  spots = buildSpots();
  buildFelt();
  buildRailAndBody();
  spots.forEach((spot) => {
    spot.glow = makeSpotGlow(spot);
    scene3d.add(spot.glow);
  });
  buildTableProps(); // chip tray, spare chips, drinks (props/props.js)
  onFrame(updateTableEffects);
}

// Repaints the felt and recolors the rail in the chosen table style
// (Settings → Table style). Called when the style changes.
function applyTableStyle() {
  if (!feltCanvas) return; // 3D isn't available
  paintFelt(feltCanvas);
  feltTexture.needsUpdate = true; // tell Three.js the picture changed
  railMaterial.color.setHex(getTableStyle().rail);
}

// The felt: one big flat rectangle with the layout painted on it.
function buildFelt() {
  const width = FELT.maxX - FELT.minX;
  const depth = FELT.maxZ - FELT.minZ;

  feltCanvas = makeCanvas(width * FELT.pxPerUnit, depth * FELT.pxPerUnit).canvas;
  paintFelt(feltCanvas);

  feltTexture = canvasTexture(feltCanvas);
  feltTexture.anisotropy = renderer3d.capabilities.getMaxAnisotropy(); // sharp at an angle

  const felt = new THREE.Mesh(
    new THREE.PlaneGeometry(width, depth),
    // Cloth doesn't reflect much of the room (envMapIntensity), unlike metal
    new THREE.MeshStandardMaterial({ map: feltTexture, roughness: 0.95, metalness: 0, envMapIntensity: 0.35 })
  );
  felt.rotation.x = -Math.PI / 2; // lie flat
  felt.position.set((FELT.minX + FELT.maxX) / 2, 0, (FELT.minZ + FELT.maxZ) / 2);
  felt.receiveShadow = true;
  scene3d.add(felt);

  // The table styles' fonts load from Google a moment after the page, so
  // repaint the layout once they're ready.
  if (document.fonts) {
    Promise.all([
      document.fonts.load('400 48px "Alfa Slab One"'),
      document.fonts.load('500 48px "Roboto Slab"'),
      document.fonts.load('700 48px "Roboto Slab"'),
      document.fonts.load('600 48px "Cinzel"'),
      document.fonts.load('800 48px "Cinzel"'),
      document.fonts.load('700 48px "Inter"'),
    ]).then(() => applyTableStyle()).catch(() => {});
  }
}

// Padded wooden rail around the felt, and the table body underneath.
function buildRailAndBody() {
  const margin = 0.75;
  const outer = roundedRect(FELT.minX - margin, FELT.minZ - margin, FELT.maxX + margin, FELT.maxZ + margin, 1.2);
  outer.holes.push(roundedRect(FELT.minX, FELT.minZ, FELT.maxX, FELT.maxZ, 0.6));

  // ExtrudeGeometry pushes a flat 2D shape up into a 3D solid, and the
  // bevel rounds off its edges – like a padded armrest.
  const railGeometry = new THREE.ExtrudeGeometry(outer, {
    depth: 0.3,
    bevelEnabled: true,
    bevelThickness: 0.12,
    bevelSize: 0.12,
    bevelSegments: 4,
    curveSegments: 16,
  });
  // Polished wood with grain. The rail's 2D shape is about 29 × 10 units,
  // so the grain repeats a few times along it.
  railMaterial = new THREE.MeshStandardMaterial({
    color: getTableStyle().rail,
    map: woodTexture(0.12, 0.35),
    roughness: 0.32,
    metalness: 0.05,
  });
  const rail = new THREE.Mesh(railGeometry, railMaterial);
  rail.rotation.x = -Math.PI / 2; // the shape is drawn flat, so stand it up
  rail.position.y = -0.05;
  rail.castShadow = true;
  rail.receiveShadow = true;
  scene3d.add(rail);

  const body = new THREE.Mesh(
    new THREE.BoxGeometry(FELT.maxX - FELT.minX + 2 * margin, 1.2, FELT.maxZ - FELT.minZ + 2 * margin),
    new THREE.MeshStandardMaterial({ color: 0x24110a, map: woodTexture(0.1, 1), roughness: 0.5 })
  );
  body.position.set((FELT.minX + FELT.maxX) / 2, -0.62, (FELT.minZ + FELT.maxZ) / 2);
  body.receiveShadow = true;
  scene3d.add(body);
}

// A 2D rounded rectangle. Its y is our z, flipped, because the shape gets
// rotated to lie flat.
function roundedRect(x0, z0, x1, z1, r) {
  const shape = new THREE.Shape();
  const y0 = -z1;
  const y1 = -z0;
  shape.moveTo(x0 + r, y0);
  shape.lineTo(x1 - r, y0);
  shape.quadraticCurveTo(x1, y0, x1, y0 + r);
  shape.lineTo(x1, y1 - r);
  shape.quadraticCurveTo(x1, y1, x1 - r, y1);
  shape.lineTo(x0 + r, y1);
  shape.quadraticCurveTo(x0, y1, x0, y1 - r);
  shape.lineTo(x0, y0 + r);
  shape.quadraticCurveTo(x0, y0, x0 + r, y0);
  return shape;
}
