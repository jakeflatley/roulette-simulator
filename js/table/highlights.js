"use strict";

/* =========================================================
   TABLE / HIGHLIGHTS – the gold glow over winning spots, the spot under
   the mouse, and the spot under a dragged chip
   Uses: core/rules.js (isWinningBet), table/layout.js (spots),
         table/chip-stacks.js (chipStacks)
   ========================================================= */

let hoverSpot = null; // spot under the mouse
let dragSpot = null;  // spot under a dragged chip
let boardFade = 1;    // 1 = normal; fades to 0 when the board resets

// A glowing gold frame slightly bigger than the spot, so the glow spills
// over its edges. It starts invisible (opacity 0).
function makeSpotGlow(spot) {
  const margin = 0.2;
  const width = spot.x1 - spot.x0 + margin * 2;
  const depth = spot.z1 - spot.z0 + margin * 2;
  const scale = 64; // pixels per unit

  const { canvas: paint, g } = makeCanvas(Math.round(width * scale), Math.round(depth * scale));
  const m = margin * scale;

  g.shadowColor = "rgba(255, 200, 70, 1)";
  g.shadowBlur = m * 0.9;
  g.strokeStyle = "#ffd970";
  g.lineWidth = 5;
  g.strokeRect(m, m, paint.width - 2 * m, paint.height - 2 * m);
  g.shadowBlur = 0;
  g.fillStyle = "rgba(255, 215, 110, 0.22)";
  g.fillRect(m, m, paint.width - 2 * m, paint.height - 2 * m);

  const glow = new THREE.Mesh(
    new THREE.PlaneGeometry(width, depth),
    new THREE.MeshBasicMaterial({
      map: canvasTexture(paint),
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending, // adds light instead of covering
    })
  );
  glow.rotation.x = -Math.PI / 2;
  glow.position.set(spot.cx, 0.012, spot.cz);
  glow.visible = false;
  return glow;
}

// Runs every frame: fades each spot's glow toward what it should be, and
// pulses the winners.
function updateTableEffects(now) {
  const pulse = 0.7 + 0.3 * Math.sin(now / 220);

  spots.forEach((spot) => {
    let target = 0;
    if (spot.win) target = pulse * boardFade;
    else if (spot === dragSpot) target = 0.85;
    else if (spot === hoverSpot) target = 0.4;

    const material = spot.glow.material;
    material.opacity += (target - material.opacity) * 0.25; // smooth fade
    spot.glow.visible = material.opacity > 0.01;
  });

  chipStacks.forEach((stack) => {
    const glow = stack.userData.glow;
    if (glow) glow.material.opacity = (0.55 + 0.35 * Math.sin(now / 220)) * boardFade;
  });
}

// Lights up every spot that wins with this number. It reuses isWinningBet,
// so the glow always matches the payouts.
// Inside-bet spots (splits, corners...) only light up if there was a bet on
// them – otherwise every number would be surrounded by little glows.
// betKeys: a Set of the keys of the bets that were on the table.
function highlightWinners(number, betKeys = new Set()) {
  spots.forEach((spot) => {
    spot.win = isWinningBet(spot, number) && (!spot.inside || betKeys.has(spot.key));
  });
}

function clearHighlights() {
  spots.forEach((spot) => {
    spot.win = false;
  });
  boardFade = 1;
}

function setHoverSpot(spot) {
  hoverSpot = spot;
}

function setDragSpot(spot) {
  dragSpot = spot;
}
