"use strict";

/* =========================================================
   SCENE / TEXTURES – helpers for painting pictures ("textures") in code
   with a 2D canvas, used by the table, chips, wheel and props.
   There are no image files: everything is painted here.
   ========================================================= */

// A blank canvas to paint on. Returns { canvas, g } (g = the 2D painter).
function makeCanvas(width, height) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  return { canvas, g: canvas.getContext("2d") };
}

// Turns a painted canvas into a texture Three.js can put on a 3D shape.
// repeat: [x, y] to tile it (e.g. [1, 16] = 16 copies top to bottom).
function canvasTexture(canvas, repeat = null) {
  const texture = new THREE.CanvasTexture(canvas);
  if (repeat) {
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(repeat[0], repeat[1]);
  }
  return texture;
}

let woodGrainTexture = null;

// Wood grain in shades of grey: wavy streaks that tile seamlessly. Being
// grey, one texture works for every wood – the material's color tints it
// (so the rail can be walnut on one table style and black on another).
function getWoodGrainTexture() {
  if (woodGrainTexture) return woodGrainTexture;

  const size = 512;
  const { canvas, g } = makeCanvas(size, size);
  g.fillStyle = "#ffffff";
  g.fillRect(0, 0, size, size);

  for (let i = 0; i < 110; i++) {
    const y = Math.random() * size;
    // A whole number of waves across, so the left and right edges match
    const waves = 1 + Math.floor(Math.random() * 3);
    const height = 2 + Math.random() * 9;
    const phase = Math.random() * Math.PI * 2;

    g.strokeStyle = Math.random() < 0.75 ? "#8a8a8a" : "#bdbdbd";
    g.globalAlpha = 0.08 + Math.random() * 0.2;
    g.lineWidth = 1 + Math.random() * 3;

    // Draw each streak three times (shifted up and down by the full height)
    // so streaks near the top and bottom edges wrap around seamlessly.
    [-size, 0, size].forEach((shift) => {
      g.beginPath();
      for (let x = 0; x <= size; x += 8) {
        const wavyY = y + shift + Math.sin((x / size) * Math.PI * 2 * waves + phase) * height;
        if (x === 0) g.moveTo(x, wavyY);
        else g.lineTo(x, wavyY);
      }
      g.stroke();
    });
  }
  g.globalAlpha = 1;

  woodGrainTexture = canvasTexture(canvas, [1, 1]);
  return woodGrainTexture;
}

// A wood texture tiled a given number of times (each user needs its own
// copy because the tiling differs, but the painted picture is shared).
function woodTexture(repeatX, repeatY) {
  const texture = getWoodGrainTexture().clone();
  texture.needsUpdate = true;
  texture.repeat.set(repeatX, repeatY);
  return texture;
}
