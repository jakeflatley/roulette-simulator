"use strict";

/* =========================================================
   SCENE / MATERIALS – materials used by more than one model (the wheel,
   the table and the props). Each is made once and shared.
   A material describes a surface: its color, how rough or shiny it is,
   and whether it's metal. Metals and glass reflect the soft "room" set
   up in scene/environment.js, which is what makes them look polished.
   Uses: scene/textures.js (woodTexture)
   ========================================================= */

const SHARED_MATERIALS = {};

function getSharedMaterials() {
  if (SHARED_MATERIALS.brass) return SHARED_MATERIALS;
  const m = SHARED_MATERIALS;

  // DoubleSide = draw both faces, so lathe shapes look right whichever way they face
  m.brass = new THREE.MeshStandardMaterial({
    color: 0xe8b84a, roughness: 0.24, metalness: 0.9, side: THREE.DoubleSide,
  });
  m.metal = new THREE.MeshStandardMaterial({ color: 0xe0cf98, roughness: 0.25, metalness: 0.85 });

  // Polished woods, with real grain (tinted by their color)
  m.darkWood = new THREE.MeshStandardMaterial({
    color: 0x5a2d12, map: woodTexture(4, 1), roughness: 0.38, side: THREE.DoubleSide,
  });
  m.lightWood = new THREE.MeshStandardMaterial({
    color: 0x6b4122, map: woodTexture(6, 1), roughness: 0.42, side: THREE.DoubleSide,
  });
  m.coneWood = new THREE.MeshStandardMaterial({
    color: 0x74401d, map: woodTexture(3, 1), roughness: 0.36, side: THREE.DoubleSide,
  });

  // See-through glass: mostly transparent, very shiny
  m.glass = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    roughness: 0.04,
    metalness: 0,
    clearcoat: 1,
    clearcoatRoughness: 0.05,
    transparent: true,
    opacity: 0.2,
    side: THREE.DoubleSide,
    depthWrite: false, // so things behind the glass still show through
  });
  m.acrylic = m.glass.clone();
  m.acrylic.opacity = 0.35;

  return m;
}
