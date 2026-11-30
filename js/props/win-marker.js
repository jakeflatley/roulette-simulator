"use strict";

/* =========================================================
   PROPS / WIN MARKER – the "dolly" a dealer puts on the winning number:
   a clear acrylic cylinder with a brass crown
   Uses: scene/shapes.js, scene/materials.js
   ========================================================= */

function makeWinMarker(x, z) {
  const m = getSharedMaterials();
  const marker = new THREE.Group();
  marker.position.set(x, 0, z);

  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 0.32, 32), m.acrylic);
  body.position.y = 0.16;
  marker.add(body);

  const crown = makeMesh(new THREE.CylinderGeometry(0.14, 0.13, 0.05, 32), m.brass);
  crown.position.y = 0.345;
  marker.add(crown);

  const knob = makeMesh(new THREE.SphereGeometry(0.05, 16, 12), m.brass);
  knob.position.y = 0.39;
  marker.add(knob);
  return marker;
}
