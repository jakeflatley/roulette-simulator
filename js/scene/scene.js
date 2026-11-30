"use strict";

/* =========================================================
   SCENE / SCENE – sets up the 3D world shared by the table and the
   wheel, and runs the render loop.
   Uses: ui/dom.js (sceneCanvas), scene/environment.js, scene/lights.js,
         scene/camera.js, table/table-model.js (buildTable),
         wheel/wheel-model.js (buildWheel)

   How Three.js works, in short:
   - a SCENE holds 3D objects (meshes = a shape + a material)
   - a CAMERA looks at the scene
   - LIGHTS light it, and the RENDERER draws what the camera sees
     onto the <canvas>, about 60 times a second
   ========================================================= */

let renderer3d = null; // stays null if 3D isn't available
let scene3d = null;
let camera3d = null;

// Functions to run every frame (animations register themselves here).
const frameCallbacks = new Set();

// Returns false if 3D graphics aren't available (Three.js didn't load or
// the browser has no WebGL).
function setupScene() {
  if (!window.THREE) {
    console.warn("Three.js didn't load (is js/vendor/three.min.js missing?).");
    return false;
  }
  try {
    renderer3d = new THREE.WebGLRenderer({ canvas: sceneCanvas, antialias: true, alpha: true });
  } catch (error) {
    console.error("WebGL isn't available:", error);
    return false;
  }

  renderer3d.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  renderer3d.shadowMap.enabled = true;
  renderer3d.shadowMap.type = THREE.PCFSoftShadowMap;

  scene3d = new THREE.Scene();
  camera3d = new THREE.PerspectiveCamera(CAMERA_FOV, 1, 0.1, 200);
  cameraTarget = new THREE.Vector3();

  addEnvironmentReflections();
  addSceneLights();
  buildTable();
  buildWheel();

  resizeScene();
  window.addEventListener("resize", resizeScene);
  requestAnimationFrame(renderLoop);
  return true;
}

function renderLoop(now) {
  frameCallbacks.forEach((callback) => callback(now));
  renderer3d.render(scene3d, camera3d);
  requestAnimationFrame(renderLoop);
}

// Runs `callback(now)` every frame. Returns a function that stops it.
function onFrame(callback) {
  frameCallbacks.add(callback);
  return () => frameCallbacks.delete(callback);
}

// Keeps the 3D image sharp and un-stretched when the window changes size.
function resizeScene() {
  const width = window.innerWidth;
  const height = window.innerHeight;
  renderer3d.setSize(width, height, false);
  camera3d.aspect = width / height;
  camera3d.updateProjectionMatrix();
  fitCameraToView();
}
