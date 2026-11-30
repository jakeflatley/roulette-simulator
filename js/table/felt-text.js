"use strict";

/* =========================================================
   TABLE / FELT TEXT – writing on the felt: the numbers and labels,
   with an optional outline or neon glow
   ========================================================= */

// Centered text. options: size (px), font, weight, color, and optionally
// outline (a dark edge), glow (a colored halo) and maxWidth (shrink to fit).
function paintText(g, text, cx, cy, { size, font, weight, color, outline = null, glow = null, maxWidth = Infinity }) {
  g.save();
  g.font = `${weight} ${Math.round(size)}px ${font}`;
  const width = g.measureText(text).width;
  if (width > maxWidth) {
    g.font = `${weight} ${Math.round(size * (maxWidth / width))}px ${font}`;
  }
  g.textAlign = "center";
  g.textBaseline = "middle";
  const y = cy + size * 0.06; // nudge down: digits sit a bit high

  if (outline) {
    g.lineJoin = "round";
    g.lineWidth = size * 0.17;
    g.strokeStyle = outline;
    g.strokeText(text, cx, y);
  }

  applyTextShadow(g, glow, size * 0.4);
  g.fillStyle = color;
  g.fillText(text, cx, y);
  g.restore();
}

// Text made of parts in different sizes on one line, centered on (cx, cy).
// parts: [[text, size], ...] e.g. [["1", 0.34], ["TO", 0.2], ["18", 0.34]]
// (sizes are in table units; ppu = pixels per unit)
function paintMixedText(g, parts, cx, cy, ppu, { font, weight, color, glow = null }) {
  const gap = 0.07 * ppu;
  const fontFor = (size) => `${weight} ${Math.round(size * ppu)}px ${font}`;

  const widths = parts.map(([text, size]) => {
    g.font = fontFor(size);
    return g.measureText(text).width;
  });
  const total = widths.reduce((sum, w) => sum + w, 0) + gap * (parts.length - 1);

  g.save();
  g.textAlign = "left";
  g.textBaseline = "middle";
  g.fillStyle = color;
  applyTextShadow(g, glow, 0.12 * ppu);

  let x = cx - total / 2;
  parts.forEach(([text, size], i) => {
    g.font = fontFor(size);
    g.fillText(text, x, cy + size * ppu * 0.06);
    x += widths[i] + gap;
  });
  g.restore();
}

// A colored glow if given, otherwise a soft dark drop shadow.
function applyTextShadow(g, glow, glowSize) {
  if (glow) {
    g.shadowColor = glow;
    g.shadowBlur = glowSize;
  } else {
    g.shadowColor = "rgba(0, 0, 0, 0.45)";
    g.shadowBlur = 3;
    g.shadowOffsetY = 2;
  }
}
