"use strict";

/* =========================================================
   SCENE / LIGHTS – the lighting for the table and the wheel
   Uses: scene/scene.js (scene3d), table/layout.js (WHEEL_POSITION)
   ========================================================= */

function addSceneLights() {
  // Soft light from above (warm) and below (dark wood bounce). Kept low,
  // because the room reflections (scene/environment.js) add light too.
  scene3d.add(new THREE.HemisphereLight(0xfff1dc, 0x2a1408, 0.35));

  // Main light over the whole table. It casts the shadows.
  const sun = new THREE.DirectionalLight(0xffe6c0, 0.75);
  sun.position.set(-3, 18, 9);
  sun.target.position.set(-5, 0, 0);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.bias = -0.0004;
  // The area that can receive shadows (must cover the table and wheel)
  Object.assign(sun.shadow.camera, { left: -18, right: 18, top: 12, bottom: -12, near: 1, far: 50 });
  scene3d.add(sun, sun.target);

  // Warm lamps over the betting layout and over the wheel
  const layoutLamp = new THREE.SpotLight(0xffd9a0, 0.6, 30, Math.PI / 5, 0.6, 1);
  layoutLamp.position.set(0, 12, 1);
  layoutLamp.target.position.set(0, 0, 0.5);
  scene3d.add(layoutLamp, layoutLamp.target);

  const wheelLamp = new THREE.SpotLight(0xffd9a0, 0.7, 30, Math.PI / 6, 0.6, 1);
  wheelLamp.position.set(WHEEL_POSITION.x, 10, 2);
  wheelLamp.target.position.set(WHEEL_POSITION.x, 0, WHEEL_POSITION.z);
  scene3d.add(wheelLamp, wheelLamp.target);

  // Glow from behind the wheel to outline its rim
  const backLight = new THREE.PointLight(0xffb060, 0.5, 30);
  backLight.position.set(WHEEL_POSITION.x - 4, 4, -4);
  scene3d.add(backLight);
}
