"use strict";

/* =========================================================
   SCENE / CAMERA – where the 3D camera looks, and gliding it between
   the betting layout ("board") and the wheel ("wheel")
   Uses: config/timing.js, scene/scene.js (camera3d, renderer3d),
         scene/animation.js (tween), table/layout.js (WHEEL_POSITION)
   ========================================================= */

const CAMERA_FOV = 30; // camera's vertical field of view, in degrees

let cameraTarget = null; // the point the camera looks at (a THREE.Vector3)
let currentView = "board";
let cameraMoving = false;

// Points the camera at the board or the wheel, gliding there over
// `durationMs`. The data-view attribute on <body> lets CSS react too
// (the chip bar slides away while the camera is on the wheel).
function setCamera(view, durationMs = PAN_DURATION_MS) {
  document.body.dataset.view = view; // "board" | "wheel"
  moveCameraTo(view, durationMs);
}

// Where the camera sits for each view. It backs away on narrow screens so
// everything still fits.
function getViewPose(view) {
  const tanV = Math.tan(THREE.MathUtils.degToRad(CAMERA_FOV / 2));
  const tanH = tanV * camera3d.aspect;

  if (view === "wheel") {
    const target = new THREE.Vector3(WHEEL_POSITION.x, 0.4, WHEEL_POSITION.z);
    const distance = Math.max(3.0 / tanV, 4.2 / tanH);
    return makePose(target, distance, 46);
  }

  // Board: fit the 14-unit-wide layout. The target sits a little toward
  // the player so the layout appears above the chip bar.
  const target = new THREE.Vector3(0, 0, 0.6);
  const distance = Math.max(5.1 / tanV, 7.8 / tanH);
  return makePose(target, distance, 52);
}

// A camera position `distance` away from `target`, looking down at
// `elevationDeg` degrees, from the player's side of the table.
function makePose(target, distance, elevationDeg) {
  const elevation = THREE.MathUtils.degToRad(elevationDeg);
  const position = new THREE.Vector3(
    target.x,
    target.y + distance * Math.sin(elevation),
    target.z + distance * Math.cos(elevation)
  );
  return { position, target };
}

// Glides the camera to "board" or "wheel". It rises up in the middle of
// the move, like a crane shot in a film.
function moveCameraTo(view, durationMs) {
  currentView = view;
  if (!renderer3d) return;

  const fromPosition = camera3d.position.clone();
  const fromTarget = cameraTarget.clone();
  const to = getViewPose(view);
  cameraMoving = durationMs > 0;

  tween(durationMs, (eased, t) => {
    camera3d.position.lerpVectors(fromPosition, to.position, eased);
    camera3d.position.y += Math.sin(Math.PI * t) * 2.5;
    cameraTarget.lerpVectors(fromTarget, to.target, eased);
    camera3d.lookAt(cameraTarget);
  }).then(() => {
    cameraMoving = false;
  });
}

// Snaps the camera to the current view (after the window is resized).
function fitCameraToView() {
  if (cameraMoving) return;
  const pose = getViewPose(currentView);
  camera3d.position.copy(pose.position);
  cameraTarget.copy(pose.target);
  camera3d.lookAt(cameraTarget);
}

// Where a 3D point appears on the screen, in pixels (for the HTML chips
// that fly between the rack and the table).
function projectToScreen(point) {
  const projected = point.clone().project(camera3d);
  return {
    x: ((projected.x + 1) / 2) * window.innerWidth,
    y: ((1 - projected.y) / 2) * window.innerHeight,
  };
}
