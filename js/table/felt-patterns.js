"use strict";

/* =========================================================
   TABLE / FELT PATTERNS – the cloth under the layout: its color and
   faint background pattern, as chosen by the table style
   (cloth.pattern: "cubes" | "grain" | "lattice" | "grid" | "none")
   ========================================================= */

const CLOTH_PATTERNS = {
  cubes: paintCubes,
  grain: paintGrain,
  lattice: paintLattice,
  grid: paintGrid,
};

// Fills the whole canvas with the cloth: a color (or a radial gradient),
// a soft pool of lamp light, then the pattern.
function paintCloth(g, cloth, width, height, centerX, centerY) {
  if (cloth.gradient) {
    const [inner, middle, outer] = cloth.gradient;
    const gradient = g.createRadialGradient(centerX, centerY, 0, centerX, centerY, width * 0.6);
    gradient.addColorStop(0, inner);
    gradient.addColorStop(0.5, middle);
    gradient.addColorStop(1, outer);
    g.fillStyle = gradient;
  } else {
    g.fillStyle = cloth.color;
  }
  g.fillRect(0, 0, width, height);

  // A little brighter under the lamp over the layout
  if (cloth.lamp > 0) {
    const light = g.createRadialGradient(centerX, centerY, 0, centerX, centerY, width * 0.5);
    light.addColorStop(0, `rgba(255, 255, 255, ${cloth.lamp})`);
    light.addColorStop(1, "rgba(255, 255, 255, 0)");
    g.fillStyle = light;
    g.fillRect(0, 0, width, height);
  }

  const pattern = CLOTH_PATTERNS[cloth.pattern];
  if (pattern) pattern(g, width, height, cloth.patternColor);
}

// "Tumbling blocks": rows of hexagons, each split into three diamonds so
// it looks like little cubes.
function paintCubes(g, width, height, color) {
  const size = 20;                    // hexagon radius in pixels
  const stepX = size * Math.sqrt(3);  // distance between hexagons in a row
  const stepY = size * 1.5;           // distance between rows
  const corner = (cx, cy, k) => {
    const angle = (Math.PI / 3) * k - Math.PI / 2; // pointy-top hexagon
    return [cx + size * Math.cos(angle), cy + size * Math.sin(angle)];
  };

  g.strokeStyle = color;
  g.lineWidth = 1.5;
  g.beginPath();
  for (let row = 0, cy = 0; cy < height + size; row++, cy += stepY) {
    const offset = row % 2 === 0 ? 0 : stepX / 2;
    for (let cx = offset; cx < width + size; cx += stepX) {
      const [x0, y0] = corner(cx, cy, 0);
      g.moveTo(x0, y0);
      for (let k = 1; k <= 6; k++) g.lineTo(...corner(cx, cy, k % 6));
      [0, 2, 4].forEach((k) => {
        g.moveTo(cx, cy);
        g.lineTo(...corner(cx, cy, k));
      });
    }
  }
  g.stroke();
}

// Fine random specks, like woven cloth.
function paintGrain(g, width, height) {
  for (let i = 0; i < 40000; i++) {
    g.fillStyle = Math.random() < 0.5 ? "rgba(255, 255, 255, 0.03)" : "rgba(0, 0, 0, 0.05)";
    g.fillRect(Math.random() * width, Math.random() * height, 2, 2);
  }
}

// Criss-crossing diagonal lines, like a quilted pattern.
function paintLattice(g, width, height, color) {
  const step = 34;
  g.strokeStyle = color;
  g.lineWidth = 1.5;
  g.beginPath();
  for (let x = -height; x < width; x += step) {
    g.moveTo(x, 0);
    g.lineTo(x + height, height);
    g.moveTo(x + height, 0);
    g.lineTo(x, height);
  }
  g.stroke();
}

// A square grid.
function paintGrid(g, width, height, color) {
  const step = 40;
  g.strokeStyle = color;
  g.lineWidth = 1;
  g.beginPath();
  for (let x = 0; x < width; x += step) {
    g.moveTo(x, 0);
    g.lineTo(x, height);
  }
  for (let y = 0; y < height; y += step) {
    g.moveTo(0, y);
    g.lineTo(width, y);
  }
  g.stroke();
}
