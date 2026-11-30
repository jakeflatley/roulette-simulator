"use strict";

/* =========================================================
   SCENE / SHAPES – small helpers for building 3D models, shared by the
   wheel and the table props
   ========================================================= */

// A mesh (shape + material) that casts and receives shadows.
function makeMesh(geometry, material) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

// A ring lying flat, e.g. gold trim. `height` is how far above the
// surface it sits.
function makeFlatRing(radius, thickness, height, material) {
  const ring = makeMesh(new THREE.TorusGeometry(radius, thickness, 8, 128), material);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = height;
  return ring;
}

// Puts something on a circle around the center: `radius` out, at `angle`
// (radians), `height` up. Used for the wheel's dividers, diamonds and ball.
function placeOnCircle(object, angle, radius, height) {
  object.position.set(Math.cos(angle) * radius, height, Math.sin(angle) * radius);
  return object;
}

// LatheGeometry spins a 2D outline around the vertical axis to make a
// round 3D shape – like a pottery wheel. Great for anything round: the
// wheel's bowl and cone, the turret, glasses...
// points: [[distance from center, height], ...]
function latheShape(points, segments = 64) {
  return new THREE.LatheGeometry(points.map(([r, y]) => new THREE.Vector2(r, y)), segments);
}

// A random number in a range – handy for making props look less perfect.
function randomBetween(min, max) {
  return min + Math.random() * (max - min);
}
