"use strict";

/* =========================================================
   WHEEL / ANIMATION – spinning the wheel and rolling the ball into
   the winning pocket
   Uses: config/timing.js, config/wheel-layout.js, core/utils.js (wait),
         scene/scene.js (onFrame), scene/animation.js (easeOutCubic),
         wheel/wheel-model.js (WHEEL, FULL_TURN, wheelGroup, rotor, ball)
   ========================================================= */

const BALL_LAND_AT = 0.8; // the ball lands 80% of the way through the spin

// Height of the wheel's surface at a distance from its center, so the ball
// can roll down the sloped track into the pockets. [distance, height] pairs.
const SURFACE_PROFILE = [
  [0, 0.01],
  [2.55, 0.01],
  [2.62, 0.12],
  [3.1, 0.32],
];

const IDLE_SPEED = 0.25;     // radians per second the wheel turns between spins
const IDLE_RAMP_MS = 2500;   // how long it takes to get back up to that speed after a spin

let wheelRotation = 0; // angle of the wheel, in radians
let ballAngle = 0;     // angle of the ball MEASURED RELATIVE TO THE WHEEL
let ballRadius = null; // ball's distance from the center (null = not shown yet)
let ballLift = 0;      // extra height while the ball bounces

let wheelSpinning = false; // true while animateWheel() is running
let idleSince = 0;         // when the last spin finished

/* ---------- idle turning ---------- */

// A real roulette wheel never quite stops between spins – it keeps
// turning slowly. (The ball, resting in its pocket, turns with it.)
// After a spin, the wheel eases back up to this slow speed instead of
// jumping straight to it.
function startIdleTurning() {
  let lastFrame = null;
  onFrame((now) => {
    if (wheelSpinning) {
      lastFrame = null;
      return;
    }
    if (lastFrame !== null) {
      const seconds = Math.min((now - lastFrame) / 1000, 0.1); // ignore long pauses (hidden tab)
      const rampUp = Math.min((now - idleSince) / IDLE_RAMP_MS, 1);
      wheelRotation = (wheelRotation + IDLE_SPEED * rampUp * seconds) % FULL_TURN;
      drawWheel();
    }
    lastFrame = now;
  });
}

/* ---------- positioning ---------- */

// Height of the wheel surface at distance r from the center.
function getSurfaceHeight(r) {
  for (let i = 1; i < SURFACE_PROFILE.length; i++) {
    const [r1, h1] = SURFACE_PROFILE[i];
    if (r <= r1) {
      const [r0, h0] = SURFACE_PROFILE[i - 1];
      return h0 + ((r - r0) / (r1 - r0)) * (h1 - h0);
    }
  }
  return SURFACE_PROFILE[SURFACE_PROFILE.length - 1][1];
}

// Moves the rotor and ball to match wheelRotation / ballAngle / ballRadius.
// (The render loop in scene/scene.js draws the result every frame.)
function drawWheel() {
  if (!wheelGroup) return;

  rotor.rotation.y = wheelRotation;

  if (ballRadius === null) {
    ball.visible = false;
    return;
  }

  // ballAngle is relative to the wheel, so subtract the wheel's turn to
  // get where the ball is in the room.
  const angle = ballAngle - wheelRotation;
  ball.visible = true;
  placeOnCircle(ball, angle, ballRadius, getSurfaceHeight(ballRadius) + WHEEL.ballSize + ballLift);
}

/* ---------- animation ---------- */

// Ball's distance from the center at progress b (0 → 1): rolls around the
// track, then drops inward. Also sets ballLift for the bounces.
function getBallRadius(b, startRadius) {
  ballLift = 0;
  if (b < 0.1) {
    // Climb from wherever it was (e.g. last round's pocket) up to the track
    return startRadius + (WHEEL.ballTrack - startRadius) * (b / 0.1);
  }
  if (b < 0.6) return WHEEL.ballTrack;

  const drop = (b - 0.6) / 0.4; // 0 → 1 during the drop
  ballLift = Math.abs(Math.sin(drop * Math.PI * 3)) * 0.18 * (1 - drop);
  return WHEEL.ballTrack + (WHEEL.ballPocket - WHEEL.ballTrack) * drop;
}

// Spins the wheel one way and the ball the other, ending with the ball in
// the pocket for `winningNumber`. Returns a promise that resolves when done,
// so spin() can `await` it.
function animateWheel(winningNumber, durationMs = SPIN_DURATION_MS) {
  if (!wheelGroup) return wait(1500); // no 3D available – just pause briefly

  return new Promise((resolve) => {
    const segment = FULL_TURN / WHEEL_ORDER.length;
    const index = WHEEL_ORDER.indexOf(winningNumber);

    // The wheel turns 3–4 times and stops at a random angle.
    const startRotation = wheelRotation;
    const endRotation = startRotation + 3 * FULL_TURN + Math.random() * FULL_TURN;

    // The ball is tracked RELATIVE to the wheel, so "land in pocket i" just
    // means "end at the center of pocket i". It laps the wheel 8+ times,
    // which makes it travel the opposite way to the pockets.
    const targetBallAngle = (index + 0.5) * segment;
    const startBallAngle = ballAngle;
    let ahead = (targetBallAngle - startBallAngle) % FULL_TURN;
    if (ahead < 0) ahead += FULL_TURN;
    const endBallAngle = startBallAngle + 8 * FULL_TURN + ahead;

    const startRadius = ballRadius === null ? WHEEL.ballTrack : ballRadius;
    const startTime = performance.now();
    wheelSpinning = true; // pause the slow idle turning

    // Runs every frame via the scene's render loop.
    const stop = onFrame((now) => {
      const t = Math.min(Math.max((now - startTime) / durationMs, 0), 1);

      // Wheel slows over the whole spin.
      wheelRotation = startRotation + (endRotation - startRotation) * easeOutCubic(t);

      // Ball finishes its own journey at BALL_LAND_AT, then rides in its
      // pocket while the wheel finishes slowing down.
      const b = Math.min(t / BALL_LAND_AT, 1);
      ballAngle = startBallAngle + (endBallAngle - startBallAngle) * easeOutCubic(b);
      ballRadius = getBallRadius(b, startRadius);

      drawWheel();

      if (t >= 1) {
        stop();
        // Keep the angles small so they don't grow forever.
        wheelRotation %= FULL_TURN;
        ballAngle = targetBallAngle;
        wheelSpinning = false;
        idleSince = now; // the idle turning eases back in from here
        resolve();
      }
    });
  });
}
