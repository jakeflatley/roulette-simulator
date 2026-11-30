"use strict";

/* =========================================================
   SCENE / ENVIRONMENT – a soft, warm "room" for shiny things to reflect.
   Without it, metal has nothing to mirror and looks flat and dark. With
   it, the brass turret gleams, chips look glossy and glass catches light.
   The room is a painted panorama (a 360° picture): dark walls, a warm
   ceiling and a row of glowing lamps – no image files needed.
   Uses: scene/scene.js (renderer3d, scene3d), scene/textures.js (makeCanvas)
   ========================================================= */

function addEnvironmentReflections() {
  const width = 512;
  const height = 256;
  const { canvas, g } = makeCanvas(width, height);

  // Ceiling (top) → walls → floor (bottom)
  const room = g.createLinearGradient(0, 0, 0, height);
  room.addColorStop(0, "#5a4632");
  room.addColorStop(0.45, "#2c2018");
  room.addColorStop(1, "#080605");
  g.fillStyle = room;
  g.fillRect(0, 0, width, height);

  // Warm lamps hanging around the room
  for (let i = 0; i < 6; i++) {
    const x = (i + 0.5) * (width / 6);
    const y = 45 + (i % 2) * 15;
    const lamp = g.createRadialGradient(x, y, 0, x, y, 26);
    lamp.addColorStop(0, "rgba(255, 236, 200, 1)");
    lamp.addColorStop(0.4, "rgba(255, 190, 110, 0.6)");
    lamp.addColorStop(1, "rgba(255, 170, 80, 0)");
    g.fillStyle = lamp;
    g.fillRect(x - 26, y - 26, 52, 52);
  }

  // Three.js turns the panorama into a set of blurred reflections
  // (sharp ones for polished surfaces, soft ones for rough surfaces).
  const panorama = new THREE.CanvasTexture(canvas);
  panorama.mapping = THREE.EquirectangularReflectionMapping;
  const generator = new THREE.PMREMGenerator(renderer3d);
  scene3d.environment = generator.fromEquirectangular(panorama).texture;
  panorama.dispose();
  generator.dispose();
}
