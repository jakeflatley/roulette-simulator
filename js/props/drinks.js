"use strict";

/* =========================================================
   PROPS / DRINKS – a whiskey tumbler and a martini, each on a coaster
   Uses: scene/shapes.js, scene/materials.js (glass, brass)
   ========================================================= */

let drinkMaterials = null;

function getDrinkMaterials() {
  if (!drinkMaterials) {
    const standard = (options) => new THREE.MeshStandardMaterial(options);
    drinkMaterials = {
      coaster: standard({ color: 0x141414, roughness: 0.85 }),
      whiskey: standard({ color: 0xb0601a, roughness: 0.08, transparent: true, opacity: 0.82 }),
      ice: standard({ color: 0xeaf6ff, roughness: 0.1, transparent: true, opacity: 0.55 }),
      martini: standard({ color: 0xf1eecb, roughness: 0.08, transparent: true, opacity: 0.6, side: THREE.DoubleSide }),
      olive: standard({ color: 0x5b7a1e, roughness: 0.4 }),
      pimento: standard({ color: 0xc0392b, roughness: 0.4 }),
      pick: standard({ color: 0xd8c48a, roughness: 0.4 }),
    };
  }
  return drinkMaterials;
}

// A round coaster with a thin brass rim. Drinks are built on top of one.
function makeCoaster() {
  const m = getDrinkMaterials();
  const coaster = new THREE.Group();

  const disc = makeMesh(new THREE.CylinderGeometry(0.36, 0.36, 0.02, 40), m.coaster);
  disc.position.y = 0.01;
  coaster.add(disc);

  coaster.add(makeFlatRing(0.33, 0.01, 0.021, getSharedMaterials().brass));
  return coaster;
}

// A whiskey tumbler: thick glass, amber whiskey, two ice cubes.
function makeTumbler(x, z) {
  const m = getDrinkMaterials();
  const drink = makeCoaster();
  drink.position.set(x, 0, z);

  // Outline: up the outside, over the rim, down the inside to the thick base
  drink.add(new THREE.Mesh(latheShape([
    [0, 0.02], [0.27, 0.02], [0.29, 0.05], [0.3, 0.46],
    [0.28, 0.46], [0.27, 0.12], [0, 0.12],
  ], 48), getSharedMaterials().glass));

  const whiskey = makeMesh(new THREE.CylinderGeometry(0.265, 0.26, 0.15, 40), m.whiskey);
  whiskey.position.y = 0.195;
  drink.add(whiskey);

  [[-0.07, 0.04, 0.5], [0.08, -0.05, 1.3]].forEach(([dx, dz, turn]) => {
    const ice = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.12, 0.13), m.ice);
    ice.position.set(dx, 0.27, dz);
    ice.rotation.set(0.3, turn, 0.2);
    drink.add(ice);
  });
  return drink;
}

// A martini glass with an olive (and its red pimento) on a pick.
function makeMartini(x, z) {
  const m = getDrinkMaterials();
  const drink = makeCoaster();
  drink.position.set(x, 0, z);

  // Foot, stem and cone-shaped bowl
  drink.add(new THREE.Mesh(latheShape([
    [0, 0.022], [0.2, 0.022], [0.2, 0.034], [0.03, 0.05], [0.022, 0.32],
    [0.33, 0.63], [0.32, 0.63], [0.015, 0.34], [0, 0.34],
  ], 48), getSharedMaterials().glass));

  // The drink: a cone filling most of the bowl
  drink.add(new THREE.Mesh(latheShape([[0.001, 0.35], [0.255, 0.56], [0, 0.56]], 48), m.martini));

  const olive = new THREE.Mesh(new THREE.SphereGeometry(0.045, 16, 12), m.olive);
  olive.scale.set(1, 1.25, 1);
  olive.position.set(0.04, 0.47, 0);
  drink.add(olive);

  const pimento = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 8), m.pimento);
  pimento.position.set(0.04, 0.525, 0);
  drink.add(pimento);

  const pick = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.42, 6), m.pick);
  pick.position.set(0.1, 0.55, 0);
  pick.rotation.z = -0.55; // leaning against the rim
  drink.add(pick);
  return drink;
}
