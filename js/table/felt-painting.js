"use strict";

/* =========================================================
   TABLE / FELT PAINTING – paints the felt and the betting layout onto a
   2D canvas, which becomes the picture ("texture") on the 3D felt.
   How it looks comes from the chosen table style (config/table-styles.js):
   this file only knows HOW to paint ovals, discs, cells, labels and
   patterns – the style says which ones, in which colors.
   Uses: config/table-styles.js (getTableStyle), table/layout.js (LAYOUT, FELT, spots),
         table/felt-patterns.js (paintCloth), table/felt-text.js
   ========================================================= */

// Labels made of a big–small–big mix, like "1 TO 18". Sizes are in table units.
const BIG = 0.34;
const SMALL = 0.2;
const LABEL_PARTS = {
  low: [["1", BIG], ["TO", SMALL], ["18", BIG]],
  high: [["19", BIG], ["TO", SMALL], ["36", BIG]],
  column: [["2", 0.26], ["TO", 0.16], ["1", 0.26]],
};

// A style value can be one color, or { red, black } – pick the right one.
function pickColor(value, color) {
  return typeof value === "object" && !Array.isArray(value) ? value[color] : value;
}

// A fill can be one color or two (a top-to-bottom gradient).
function makeFill(g, value, top, bottom) {
  if (!Array.isArray(value)) return value;
  const gradient = g.createLinearGradient(0, top, 0, bottom);
  gradient.addColorStop(0, value[0]);
  gradient.addColorStop(1, value[1]);
  return gradient;
}

/* ---------- the whole felt ---------- */

function paintFelt(paint) {
  const style = getTableStyle();
  const g = paint.getContext("2d");
  const ppu = FELT.pxPerUnit;
  // table units -> canvas pixels
  const px = (x) => (x - FELT.minX) * ppu;
  const pz = (z) => (z - FELT.minZ) * ppu;

  g.clearRect(0, 0, paint.width, paint.height);
  paintCloth(g, style.cloth, paint.width, paint.height, px(0), pz(0));

  // Inside bets sit on the lines, so they have nothing of their own to paint.
  spots.filter((spot) => !spot.inside).forEach((spot) => paintSpot(g, style, spot, px, pz, ppu));

  if (style.border) paintBorder(g, style.border, px, pz, ppu);
}

/* ---------- one bet spot ---------- */

function paintSpot(g, style, spot, px, pz, ppu) {
  const x = px(spot.x0);
  const y = pz(spot.z0);
  const w = (spot.x1 - spot.x0) * ppu;
  const h = (spot.z1 - spot.z0) * ppu;
  const cx = x + w / 2;
  const cy = y + h / 2;
  const isZero = spot.type === "straight" && spot.color === "green";

  // Contents
  if (spot.type === "straight") {
    // spot.color is "red", "black" or "green" (0 and 00)
    paintNumber(g, isZero ? style.zero : style.numbers, spot.label, spot.color, { x, y, w, h, cx, cy }, ppu);
  } else if (spot.type === "red" || spot.type === "black") {
    paintDiamond(g, style.diamonds, spot.type, cx, cy, ppu);
  } else {
    paintLabel(g, style.labels, spot, cx, cy, ppu);
  }

  // Lines around the spot (0 and 00 can have notched ends)
  g.save();
  g.strokeStyle = style.line.color;
  g.lineWidth = style.line.width * ppu;
  if (style.line.glow) {
    g.shadowColor = style.line.glow;
    g.shadowBlur = 0.12 * ppu;
  }
  if (isZero && style.zero.cell === "notched") {
    paintNotchedOutline(g, x, y, w, h, ppu);
  } else {
    g.strokeRect(x, y, w, h);
  }
  g.restore();
}

// A number (or 0/00) on its shape, as described by the style.
// part: style.numbers or style.zero.  color: "red" | "black" | "green"
function paintNumber(g, part, label, color, box, ppu) {
  const { x, y, w, h, cx, cy } = box;
  const textColor = pickColor(part.text, color);

  g.save();
  switch (part.shape) {
    case "cell":
      g.fillStyle = makeFill(g, pickColor(part.fill, color), y, y + h);
      g.fillRect(x, y, w, h);
      break;
    case "oval":
    case "circle": {
      // Circles are round; ovals are tall, except 0/00's, which are wide.
      const isOval = part.shape === "oval";
      const isZero = color === "green";
      const rx = (isOval && !isZero ? 0.36 : 0.38) * ppu;
      const ry = (!isOval ? 0.38 : isZero ? 0.3 : 0.47) * ppu;
      g.beginPath();
      g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      g.fillStyle = makeFill(g, pickColor(part.fill, color), cy - ry, cy + ry);
      g.fill();
      if (part.outline) {
        g.lineWidth = 0.025 * ppu;
        g.strokeStyle = part.outline;
        g.stroke();
      }
      break;
    }
    case "ring":
      g.beginPath();
      g.arc(cx, cy, 0.36 * ppu, 0, Math.PI * 2);
      g.lineWidth = 0.035 * ppu;
      g.strokeStyle = textColor;
      g.shadowColor = textColor;
      g.shadowBlur = 0.15 * ppu;
      g.stroke();
      break;
    default: // "text": just the number
      break;
  }
  g.restore();

  paintText(g, label, cx, cy, {
    size: part.size * ppu,
    font: part.font,
    weight: part.weight,
    color: textColor,
    outline: part.textOutline,
    glow: part.glow ? textColor : null,
    maxWidth: 0.6 * ppu,
  });
}

// Starts a path through a list of [x, y] points.
function tracePath(g, points) {
  g.beginPath();
  points.forEach(([px, py], i) => (i === 0 ? g.moveTo(px, py) : g.lineTo(px, py)));
}

// The outline of a 0/00 cell with its two left corners cut off, so the
// two cells together form a notched point on the left.
function paintNotchedOutline(g, x, y, w, h, ppu) {
  const cut = 0.28 * ppu;
  tracePath(g, [[x + w, y], [x + cut, y], [x, y + cut], [x, y + h - cut], [x + cut, y + h], [x + w, y + h]]);
  g.stroke();
}

// The red or black diamond on the Red / Black spots.
function paintDiamond(g, diamonds, color, cx, cy, ppu) {
  const hw = 0.72 * ppu; // half width
  const hh = 0.3 * ppu;  // half height
  g.save();
  tracePath(g, [[cx, cy - hh], [cx + hw, cy], [cx, cy + hh], [cx - hw, cy]]);
  g.closePath();

  if (diamonds.style === "outline") {
    // Glowing neon outline
    g.strokeStyle = diamonds[color];
    g.shadowColor = diamonds[color];
    g.shadowBlur = 0.15 * ppu;
    g.lineWidth = 0.04 * ppu;
    g.stroke();
  } else {
    g.fillStyle = makeFill(g, diamonds[color], cy - hh, cy + hh);
    g.fill();
    const edge = diamonds[`${color}Edge`];
    if (edge) {
      g.lineWidth = 0.02 * ppu;
      g.strokeStyle = edge;
      g.stroke();
    }
  }
  g.restore();
}

// Text in an outside spot: "1st 12", "EVEN", "1 TO 18", "2 TO 1" ...
function paintLabel(g, labels, spot, cx, cy, ppu) {
  const textOptions = {
    font: labels.font,
    weight: labels.weight,
    color: labels.color,
    glow: labels.glow || null,
  };

  if (!labels.mixed) {
    // Plain labels, straight from the layout ("1 - 18", "2 to 1" ...)
    const size = spot.type === "column" ? 0.24 : 0.34;
    paintText(g, spot.label, cx, cy, { ...textOptions, size: size * ppu });
    return;
  }

  if (spot.type === "column") {
    // "2 TO 1" reads up the cell, turned on its side
    g.save();
    g.translate(cx, cy);
    g.rotate(-Math.PI / 2);
    paintMixedText(g, LABEL_PARTS.column, 0, 0, ppu, textOptions);
    g.restore();
  } else if (LABEL_PARTS[spot.type]) {
    paintMixedText(g, LABEL_PARTS[spot.type], cx, cy, ppu, textOptions);
  } else {
    paintText(g, spot.label, cx, cy, { ...textOptions, size: 0.36 * ppu });
  }
}

// A pinstripe (or two) around the whole layout.
function paintBorder(g, border, px, pz, ppu) {
  const gap = border.gap * ppu;
  const x = px(LAYOUT.left) - gap;
  const y = pz(LAYOUT.top) - gap;
  const w = 14 * ppu + gap * 2;
  const h = (3 * LAYOUT.row + 2 * LAYOUT.outsideRow) * ppu + gap * 2;

  g.save();
  g.strokeStyle = border.color;
  g.lineWidth = 3;
  if (border.glow) {
    g.shadowColor = border.glow;
    g.shadowBlur = 0.15 * ppu;
  }
  g.strokeRect(x, y, w, h);
  if (border.double) g.strokeRect(x - 8, y - 8, w + 16, h + 16);
  g.restore();
}
