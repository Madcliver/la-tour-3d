import * as THREE from "three";
import {
  state, runtime, HAMMERS, saveGame, playSound, currentEra, getTotalFloors,
  getCount, getGps, getClickPower, getCritChance, getCritMult, getGuardDps,
  getDragonClickDmg, getEventLootMult, getDragonLootMult, getMaxShield,
  addGold, chargeFever, activateFever, registerComboHit, tickTimers,
  checkAchievements, handleOfflineProgress, fmt, showToast, flashScreen,
  spawnFloatingText, initUI, renderShop, renderUpgrades, updateHUD
} from "./game.js";

// --- SCÈNE, CAMÉRA & RENDERER ---
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(52, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
document.body.appendChild(renderer.domElement);

// Curseur marteau SVG valide et dynamique
function applyHammerCursor(swing = false) {
  const h = HAMMERS[Math.min(state.hammerLevel, HAMMERS.length - 1)];
  const rot = swing ? -42 : 0;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32"><g transform="rotate(${rot} 22 26)"><rect x="19" y="11" width="4" height="17" rx="1.5" fill="#78350f" stroke="#292524" stroke-width="1.2"/><rect x="8" y="4" width="17" height="9" rx="2.5" fill="${h.head}" stroke="${h.stroke}" stroke-width="1.6"/><rect x="10" y="6" width="13" height="2" rx="1" fill="#ffffff" fill-opacity="0.35"/></g></svg>`;
  renderer.domElement.style.cursor = `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}") 10 8, pointer`;
}
applyHammerCursor(false);

// Projection 3D -> écran pour textes flottants
function projectToScreen(vec3) {
  const v = vec3.clone().project(camera);
  return {
    x: (v.x * 0.5 + 0.5) * window.innerWidth,
    y: (-v.y * 0.5 + 0.5) * window.innerHeight
  };
}

// --- LUMIÈRES & CIEL ---
const ambientLight = new THREE.AmbientLight(0x94a3b8, 1.0);
const sunLight = new THREE.DirectionalLight(0xfffbeb, 2.2);
const moonLight = new THREE.DirectionalLight(0x60a5fa, 0.55);
const beaconLight = new THREE.PointLight(0xf59e0b, 18, 56);
const feverLight = new THREE.PointLight(0xfde047, 0, 42);
scene.add(ambientLight, sunLight, moonLight, beaconLight, feverLight);

const sunOrb = new THREE.Mesh(
  new THREE.SphereGeometry(2.4, 18, 18),
  new THREE.MeshBasicMaterial({ color: 0xfde047 })
);
const moonOrb = new THREE.Mesh(
  new THREE.SphereGeometry(1.6, 16, 16),
  new THREE.MeshBasicMaterial({ color: 0xe2e8f0 })
);
scene.add(sunOrb, moonOrb);

// Étoiles nocturnes
const starCount = 320;
const starGeo = new THREE.BufferGeometry();
const starPos = new Float32Array(starCount * 3);
for (let i = 0; i < starCount; i++) {
  const r = 90 + Math.random() * 140;
  const theta = Math.random() * Math.PI * 2;
  const phi = Math.random() * Math.PI * 0.48;
  starPos[i * 3] = Math.cos(theta) * Math.sin(phi) * r;
  starPos[i * 3 + 1] = Math.cos(phi) * r + 8;
  starPos[i * 3 + 2] = Math.sin(theta) * Math.sin(phi) * r;
}
starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
const starMat = new THREE.PointsMaterial({ color: 0xf8fafc, size: 0.75, transparent: true, opacity: 0 });
const stars = new THREE.Points(starGeo, starMat);
scene.add(stars);

// Nuages low-poly flottants
const clouds = [];
const cloudMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.95, transparent: true, opacity: 0.78 });
for (let i = 0; i < 8; i++) {
  const g = new THREE.Group();
  const puffs = 3 + (i % 2);
  for (let p = 0; p < puffs; p++) {
    const m = new THREE.Mesh(new THREE.DodecahedronGeometry(1.2 + Math.random() * 0.8, 1), cloudMat);
    m.position.set((p - 1) * 1.4, (Math.random() - 0.5) * 0.4, (Math.random() - 0.5) * 0.8);
    m.scale.set(1.2, 0.58, 0.85);
    g.add(m);
  }
  scene.add(g);
  clouds.push({
    mesh: g,
    angle: (i / 8) * Math.PI * 2,
    radius: 20 + Math.random() * 18,
    height: 11 + Math.random() * 24,
    speed: 0.03 + Math.random() * 0.04
  });
}

// --- DIORAMA DE L'ÎLE ---
const hill = new THREE.Mesh(
  new THREE.CylinderGeometry(7.8, 14.5, 3.8, 32),
  new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.92 })
);
hill.position.y = -1.9;
const dirtBase = new THREE.Mesh(
  new THREE.CylinderGeometry(14.5, 9.5, 2.2, 24),
  new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.96 })
);
dirtBase.position.y = -4.9;
const waterRing = new THREE.Mesh(
  new THREE.TorusGeometry(13.6, 0.85, 10, 48),
  new THREE.MeshStandardMaterial({ color: 0x0284c7, emissive: 0x0369a1, emissiveIntensity: 0.35, roughness: 0.25 })
);
waterRing.rotation.x = Math.PI / 2;
waterRing.position.y = -3.7;
const wallRing = new THREE.Mesh(
  new THREE.TorusGeometry(5.8, 0.38, 8, 40),
  new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.8 })
);
wallRing.rotation.x = Math.PI / 2;
wallRing.position.y = 0.25;
scene.add(hill, dirtBase, waterRing, wallRing);

// Créneaux / piliers de rempart
for (let i = 0; i < 12; i++) {
  const ang = (i / 12) * Math.PI * 2;
  const pillar = new THREE.Mesh(
    new THREE.BoxGeometry(0.55, 0.95, 0.55),
    new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.78 })
  );
  pillar.position.set(Math.sin(ang) * 5.8, 0.45, Math.cos(ang) * 5.8);
  pillar.rotation.y = ang;
  scene.add(pillar);
}

// Chemin de pierre et petite enclume/lanterne devant la porte
for (let i = 0; i < 4; i++) {
  const stone = new THREE.Mesh(
    new THREE.BoxGeometry(1.15 - i * 0.08, 0.14, 0.75),
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.85 })
  );
  stone.position.set(0, 0.04, 2.8 + i * 0.95);
  scene.add(stone);
}
const lanternPost = new THREE.Mesh(
  new THREE.CylinderGeometry(0.05, 0.06, 1.3, 6),
  new THREE.MeshStandardMaterial({ color: 0x334155 })
);
lanternPost.position.set(1.5, 0.65, 3.6);
const lanternGlow = new THREE.Mesh(
  new THREE.OctahedronGeometry(0.2, 0),
  new THREE.MeshBasicMaterial({ color: 0xfde047 })
);
lanternGlow.position.set(1.5, 1.35, 3.6);
scene.add(lanternPost, lanternGlow);

// Sapins low-poly & cristaux décoratifs
const trunkMat = new THREE.MeshStandardMaterial({ color: 0x713f12, roughness: 0.9 });
const leafMat = new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.85 });
const crystalDecoMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.5, roughness: 0.2 });

[
  [-6.8, 2.6, 1.05], [-5.4, 5.2, 0.85], [6.9, 1.9, 1.1],
  [5.8, -4.6, 0.95], [-6.2, -4.4, 1.2], [1.8, -6.9, 0.9], [-2.5, -6.8, 0.8]
].forEach(([x, z, s]) => {
  const tree = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14 * s, 0.2 * s, 0.7 * s, 6), trunkMat);
  trunk.position.y = 0.35 * s;
  const c1 = new THREE.Mesh(new THREE.ConeGeometry(0.75 * s, 1.4 * s, 7), leafMat);
  c1.position.y = 1.25 * s;
  const c2 = new THREE.Mesh(new THREE.ConeGeometry(0.55 * s, 1.1 * s, 7), leafMat);
  c2.position.y = 2.0 * s;
  tree.add(trunk, c1, c2);
  tree.position.set(x, 0, z);
  scene.add(tree);
});

[
  [-3.8, 5.8], [4.2, 5.2], [-4.8, -5.8], [4.6, -5.6]
].forEach(([x, z]) => {
  const crys = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), crystalDecoMat);
  crys.position.set(x, 0.32, z);
  crys.scale.set(0.75, 1.5, 0.75);
  scene.add(crys);
});

// Anneau d'aura au sol (Fièvre / Pacte)
const groundAura = new THREE.Mesh(
  new THREE.RingGeometry(3.2, 4.1, 40),
  new THREE.MeshBasicMaterial({ color: 0xfbbf24, side: THREE.DoubleSide, transparent: true, opacity: 0 })
);
groundAura.rotation.x = -Math.PI / 2;
groundAura.position.y = 0.08;
scene.add(groundAura);

// --- VILLAGEOIS, GARDES & MAGES ---
const npcGroup = new THREE.Group();
scene.add(npcGroup);
let npcs = [];
let guardMeshes = [];
let mageMeshes = [];

function rebuildNPCs() {
  while (npcGroup.children.length) npcGroup.remove(npcGroup.children[0]);
  npcs = [];
  guardMeshes = [];
  mageMeshes = [];

  const vCount = Math.min(20, 2 + getCount(state, "mason"));
  const gCount = Math.min(14, getCount(state, "turret"));
  const mCount = Math.min(8, getCount(state, "bastion"));
  const colors = [0x38bdf8, 0xf97316, 0xa855f7, 0x22c55e, 0xeab308, 0xf472b6];

  for (let i = 0; i < vCount; i++) {
    const g = new THREE.Group();
    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.18, 0.55, 8),
      new THREE.MeshStandardMaterial({ color: colors[i % colors.length] })
    );
    body.position.y = 0.28;
    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.13, 8, 8),
      new THREE.MeshStandardMaterial({ color: 0xfed7aa })
    );
    head.position.y = 0.66;
    g.add(body, head);
    npcGroup.add(g);
    npcs.push({ mesh: g, r: 6.55 + (i % 2) * 0.4, a: (i / vCount) * Math.PI * 2, s: (i % 2 === 0 ? 1 : -1) * 0.3, bob: i });
  }

  for (let i = 0; i < gCount; i++) {
    const g = new THREE.Group();
    const armor = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.19, 0.62, 8),
      new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.72, roughness: 0.3 })
    );
    armor.position.y = 0.31;
    const helm = new THREE.Mesh(
      new THREE.SphereGeometry(0.14, 8, 8),
      new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.8 })
    );
    helm.position.y = 0.72;
    const spear = new THREE.Mesh(
      new THREE.CylinderGeometry(0.025, 0.025, 1.2, 6),
      new THREE.MeshStandardMaterial({ color: 0xfbbf24 })
    );
    spear.position.set(0.22, 0.6, 0);
    g.add(armor, helm, spear);
    npcGroup.add(g);
    guardMeshes.push(g);
    npcs.push({ mesh: g, r: 5.0, a: (i / Math.max(1, gCount)) * Math.PI * 2, s: 0.36, bob: i * 0.8 });
  }

  for (let i = 0; i < mCount; i++) {
    const g = new THREE.Group();
    const robe = new THREE.Mesh(
      new THREE.ConeGeometry(0.22, 0.78, 8),
      new THREE.MeshStandardMaterial({ color: 0x6b21a8, emissive: 0x4c1d95, emissiveIntensity: 0.45 })
    );
    robe.position.y = 0.39;
    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.13, 8, 8),
      new THREE.MeshStandardMaterial({ color: 0xc084fc, emissive: 0xa855f7, emissiveIntensity: 0.6 })
    );
    head.position.y = 0.82;
    g.add(robe, head);
    npcGroup.add(g);
    mageMeshes.push(g);
    guardMeshes.push(g);
    npcs.push({ mesh: g, r: 4.15, a: (i / Math.max(1, mCount)) * Math.PI * 2, s: -0.45, bob: i * 1.1 });
  }
}

// --- TOUR D'OBSIDIENNE ---
const towerGroup = new THREE.Group();
scene.add(towerGroup);
const orbiterGroup = new THREE.Group();
scene.add(orbiterGroup);
let towerTopY = 4;
let towerPulse = 1;
let topCrystal = null;
let runeRings = [];
let banners = [];
const windowMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, emissive: 0xfbbf24, emissiveIntensity: 0 });

function rebuildTower3D(withPulse = false) {
  if (withPulse) towerPulse = 1.07;
  const era = currentEra();
  beaconLight.color.setHex(era.glow);
  crystalDecoMat.color.setHex(era.accent);
  crystalDecoMat.emissive.setHex(era.glow);

  while (towerGroup.children.length) towerGroup.remove(towerGroup.children[0]);
  while (orbiterGroup.children.length) orbiterGroup.remove(orbiterGroup.children[0]);
  runeRings = [];
  banners = [];

  const stoneMat = new THREE.MeshStandardMaterial({ color: era.stone, roughness: 0.62, metalness: 0.18 });
  const roofMat = new THREE.MeshStandardMaterial({ color: era.roof, roughness: 0.45, metalness: 0.1 });
  const trimMat = new THREE.MeshStandardMaterial({ color: era.trim, emissive: era.glow, emissiveIntensity: 0.45 });

  // Base fortifiée
  const baseH = 3.2;
  const baseMesh = new THREE.Mesh(new THREE.CylinderGeometry(2.25, 2.75, baseH, 12), stoneMat);
  baseMesh.position.y = baseH / 2;
  const door = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.55, 0.45), new THREE.MeshStandardMaterial({ color: 0x451a03 }));
  door.position.set(0, 0.78, 2.4);
  const arch = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.12, 8, 12, Math.PI), trimMat);
  arch.position.set(0, 1.52, 2.46);
  towerGroup.add(baseMesh, door, arch);

  // Étages visuels (cap 85 pour fluidité parfaite)
  let y = baseH;
  const totalFloors = getTotalFloors();
  const floors = Math.min(totalFloors, 85);
  const turretCount = getCount(state, "turret");
  const bannerMat = new THREE.MeshStandardMaterial({ color: era.roof, side: THREE.DoubleSide, emissive: era.roof, emissiveIntensity: 0.18 });

  for (let i = 0; i < floors; i++) {
    const taper = Math.max(0.52, 1 - i * 0.0058);
    const h = 0.85;
    const r = 1.98 * taper;
    const fl = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.96, r, h, 12), stoneMat);
    fl.position.y = y + h / 2;
    towerGroup.add(fl);

    for (let w = 0; w < 4; w++) {
      const ang = (w * Math.PI) / 2 + (i % 2) * 0.4;
      const win = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.38, 0.14), windowMat);
      win.position.set(Math.sin(ang) * (r * 0.97), y + h * 0.5, Math.cos(ang) * (r * 0.97));
      win.rotation.y = ang;
      towerGroup.add(win);
    }

    if (i % 3 === 2) {
      const trim = new THREE.Mesh(new THREE.TorusGeometry(r * 1.04, 0.075, 8, 22), trimMat);
      trim.rotation.x = Math.PI / 2;
      trim.position.y = y + h;
      towerGroup.add(trim);
    }

    // Échauguettes latérales
    if (i < turretCount * 2 && i % 4 === 1) {
      const side = (i % 8 === 1) ? 1 : -1;
      const tur = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.37, 1.35, 8), stoneMat);
      tur.position.set(side * (r + 0.28), y + 0.52, 0);
      const mRoof = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.8, 8), roofMat);
      mRoof.position.set(side * (r + 0.28), y + 1.55, 0);
      towerGroup.add(tur, mRoof);
    }

    // Bannières flottantes
    if (i % 6 === 3) {
      const ang = ((i / 6) * 1.7) % (Math.PI * 2);
      const flag = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 1.15), bannerMat);
      flag.position.set(Math.sin(ang) * (r + 0.32), y + 0.25, Math.cos(ang) * (r + 0.32));
      flag.rotation.y = ang;
      towerGroup.add(flag);
      banners.push({ mesh: flag, baseRot: ang, phase: i });
    }

    y += h;
  }

  // Sommet, toit & cristal
  const topR = Math.max(1.05, 2.08 * Math.max(0.52, 1 - floors * 0.0058));
  const roofH = 2.6;
  const roof = new THREE.Mesh(new THREE.ConeGeometry(topR * 1.2, roofH, 12), roofMat);
  roof.position.y = y + roofH / 2;
  topCrystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.55, 0), trimMat);
  topCrystal.position.y = y + roofH + 0.85;
  towerGroup.add(roof, topCrystal);

  // Anneaux runiques flottants (Cercles de Runes ou Ère >= 2)
  const ringCount = Math.min(3, Math.floor(getCount(state, "runecircle") / 2) + (state.era >= 1 ? 1 : 0));
  for (let i = 0; i < ringCount; i++) {
    const rr = new THREE.Mesh(
      new THREE.TorusGeometry(topR + 1.35 + i * 0.65, 0.06, 8, 36),
      new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? era.glow : era.accent, transparent: true, opacity: 0.75 })
    );
    rr.position.y = Math.max(3.5, y * (0.45 + i * 0.25));
    rr.rotation.x = Math.PI / 2 + (i - 1) * 0.25;
    orbiterGroup.add(rr);
    runeRings.push({ mesh: rr, speed: (i % 2 === 0 ? 1 : -1) * (0.55 + i * 0.2), phase: i * 1.7 });
  }

  // Satellites alchimiques / célestes
  const satCount = Math.min(6,
    (getCount(state, "observatory") > 0 ? 1 : 0) +
    (getCount(state, "skyforge") > 0 ? 2 : 0) +
    (getCount(state, "sanctuary") > 0 ? 3 : 0)
  );
  for (let i = 0; i < satCount; i++) {
    const sat = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.26, 0),
      new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0xfde047 : era.accent })
    );
    orbiterGroup.add(sat);
    sat.userData = { isSat: true, angle: (i / Math.max(1, satCount)) * Math.PI * 2, r: topR + 2.0, y: y + roofH * 0.6 + (i % 2) * 0.8 };
  }

  towerTopY = y + roofH + 1.2;
  beaconLight.position.set(0, towerTopY + 1, 2);
  feverLight.position.set(0, towerTopY * 0.55, 4);
  rebuildNPCs();
}

// --- PARTICULES, ONDES DE CHOC, FLÈCHES & BOULES DE FEU ---
const sparks = [];
const shockwaves = [];
const arrows = [];
const fireballs = [];

const sparkGeo = new THREE.OctahedronGeometry(0.12, 0);
const arrowGeo = new THREE.CylinderGeometry(0.035, 0.035, 0.9, 6);
arrowGeo.rotateX(Math.PI / 2);
const arrowMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
const boltMat = new THREE.MeshBasicMaterial({ color: 0xc084fc });
const fireballGeo = new THREE.DodecahedronGeometry(0.55, 1);

function spawnImpactSparks(pt, color = 0xfbbf24, count = 10, power = 9) {
  const mat = new THREE.MeshBasicMaterial({ color });
  for (let i = 0; i < count; i++) {
    const m = new THREE.Mesh(sparkGeo, mat);
    m.position.copy(pt);
    scene.add(m);
    sparks.push({
      mesh: m,
      vel: new THREE.Vector3((Math.random() - 0.5) * power, 2.5 + Math.random() * power * 0.75, (Math.random() - 0.5) * power),
      life: 0.45 + Math.random() * 0.25,
      maxLife: 0.65
    });
  }
}

function spawnShockwave(pt, color = 0xfbbf24, maxScale = 4.2) {
  const m = new THREE.Mesh(
    new THREE.RingGeometry(0.35, 0.52, 24),
    new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide, transparent: true, opacity: 0.85 })
  );
  m.position.copy(pt);
  m.lookAt(camera.position);
  scene.add(m);
  shockwaves.push({ mesh: m, life: 0.42, maxLife: 0.42, maxScale });
}

// Explosion d'Ascension / Victoire
const burstCount = 160;
const burstGeo = new THREE.BufferGeometry();
const burstPos = new Float32Array(burstCount * 3);
const burstVel = [];
for (let i = 0; i < burstCount; i++) burstVel.push(new THREE.Vector3());
burstGeo.setAttribute("position", new THREE.BufferAttribute(burstPos, 3));
const burstMat = new THREE.PointsMaterial({ color: 0xfde047, size: 0.42, transparent: true, opacity: 0 });
const burstPoints = new THREE.Points(burstGeo, burstMat);
scene.add(burstPoints);
let burstLife = 0;

function triggerBurst(color = 0xfde047, height = Math.min(towerTopY, 30)) {
  burstLife = 1.4;
  burstMat.color.setHex(color);
  burstMat.opacity = 1;
  for (let i = 0; i < burstCount; i++) {
    burstPos[i * 3] = (Math.random() - 0.5) * 2.5;
    burstPos[i * 3 + 1] = Math.random() * height;
    burstPos[i * 3 + 2] = (Math.random() - 0.5) * 2.5;
    burstVel[i].set((Math.random() - 0.5) * 20, 6 + Math.random() * 18, (Math.random() - 0.5) * 20);
  }
  burstGeo.attributes.position.needsUpdate = true;
}

// --- DRAGON & DRAGON ANCIEN ---
const dragonGroup = new THREE.Group();
const dMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, emissive: 0x991b1b, emissiveIntensity: 0.7 });
const dBody = new THREE.Mesh(new THREE.ConeGeometry(1.0, 3.3, 7), dMat); dBody.rotation.x = Math.PI / 2;
const dHead = new THREE.Mesh(new THREE.DodecahedronGeometry(0.78, 0), dMat); dHead.position.z = 1.7;
const dEyeL = new THREE.Mesh(new THREE.SphereGeometry(0.14, 6, 6), new THREE.MeshBasicMaterial({ color: 0xfde047 }));
dEyeL.position.set(-0.3, 0.25, 2.25);
const dEyeR = dEyeL.clone(); dEyeR.position.x = 0.3;
const dWingL = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.12, 1.25), dMat); dWingL.position.x = -1.85;
const dWingR = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.12, 1.25), dMat); dWingR.position.x = 1.85;
dragonGroup.add(dBody, dHead, dEyeL, dEyeR, dWingL, dWingR);
dragonGroup.visible = false;
scene.add(dragonGroup);

let dragonActive = false;
let dragonIsAncient = false;
let dragonAngle = 0;
let dragonHp = 100;
let dragonMaxHp = 100;
let dragonSiegeLeft = 30;
let dragonFireCd = 5.5;
let dragonTimer = 36;
let guardCd = 0;
let shakeAmp = 0;

function spawnDragon() {
  dragonActive = true;
  dragonAngle = 0;
  dragonIsAncient = (runtime.dragonsDefeatedThisEra + 1) % 3 === 0;
  const riskHp = state.riskMode ? 1.45 : 1;
  const buildHp = state.build === "slayer" ? 1.4 : 1;
  const baseHp = (75 + Math.max(1, getTotalFloors()) * 22 + state.era * 90) * (1 + state.era * 0.55);
  dragonMaxHp = Math.floor(baseHp * riskHp * buildHp * (dragonIsAncient ? 1.95 : 1));
  dragonHp = dragonMaxHp;
  dragonSiegeLeft = dragonIsAncient ? 38 : 30;
  dragonFireCd = 4.8;

  if (dragonIsAncient) {
    dMat.color.setHex(0x7e22ce);
    dMat.emissive.setHex(0xc026d3);
    dragonGroup.scale.setScalar(1.38);
  } else {
    dMat.color.setHex(0xdc2626);
    dMat.emissive.setHex(0x991b1b);
    dragonGroup.scale.setScalar(1.0);
  }
  dragonGroup.visible = true;
  const bar = document.getElementById("boss-bar");
  bar.classList.add("active");
  bar.classList.toggle("ancient", dragonIsAncient);
  document.getElementById("boss-name").textContent = dragonIsAncient ? "👑 Dragon Ancien (Boss)" : "🐉 Dragon de Braise";
  updateBossUI();
  playSound("dragonRoar");
  shakeAmp = Math.max(shakeAmp, 0.45);
  showToast(
    dragonIsAncient ? "👑 ALERTE : Un Dragon Ancien assiège la tour (+1 Sceau si vaincu) !" : "🔥 Un Dragon de Braise attaque la tour !",
    dragonIsAncient ? "arcane" : "danger"
  );
}

function updateBossUI() {
  if (!dragonActive) return;
  document.getElementById("boss-fill").style.width = `${Math.max(0, (dragonHp / dragonMaxHp) * 100)}%`;
  document.getElementById("boss-hp-text").textContent = `${fmt(Math.max(0, Math.ceil(dragonHp)))} / ${fmt(dragonMaxHp)} PV`;
  document.getElementById("boss-timer").textContent = `${Math.max(0, dragonSiegeLeft).toFixed(1)}s`;
}

function finishDragonDefeat() {
  const pos = projectToScreen(dragonGroup.position);
  const reward = Math.max(
    110,
    Math.floor((getGps() * 48 + getClickPower() * 28) * getDragonLootMult() * (dragonIsAncient ? 2.4 : 1))
  );
  addGold(reward);
  runtime.dragonsDefeatedThisEra += 1;
  state.stats.runDragons += 1;
  state.stats.totalDragons += 1;
  if (dragonIsAncient) state.stats.totalAncients += 1;

  let sealDrop = 0;
  if (dragonIsAncient) sealDrop += 1;
  if (state.build === "slayer" && !dragonIsAncient && Math.random() < 0.25) sealDrop += 1;
  if (sealDrop > 0) state.bonusRunSeals = (state.bonusRunSeals || 0) + sealDrop;

  runtime.triumphTimeLeft = 20;
  chargeFever(dragonIsAncient ? 45 : 28);
  spawnImpactSparks(dragonGroup.position, dragonIsAncient ? 0xc084fc : 0xfbbf24, 26, 14);
  spawnShockwave(dragonGroup.position, dragonIsAncient ? 0xc084fc : 0xf97316, 6.5);
  triggerBurst(dragonIsAncient ? 0xc084fc : 0xfde047);
  spawnFloatingText(pos.x, pos.y, `+${fmt(reward)} Or${sealDrop > 0 ? ` • +${sealDrop} Sceau` : ""}`, "bonus");
  flashScreen("loot", 240);
  shakeAmp = Math.max(shakeAmp, 0.7);

  dragonActive = false;
  dragonGroup.visible = false;
  document.getElementById("boss-bar").classList.remove("active");
  dragonTimer = (state.riskMode ? 32 : 48) + Math.random() * 18;
  playSound("victory");
  showToast(
    `🏆 ${dragonIsAncient ? "Dragon Ancien" : "Dragon"} vaincu ! +${fmt(reward)} Or${sealDrop > 0 ? ` & +${sealDrop} Sceau !` : ""} (Triomphe +50% Or 20s)`,
    "success"
  );
  checkAchievements(callbacks);
  renderUpgrades(callbacks);
  updateHUD(runtime.timeLabel, true);
}

function finishDragonBreach(reason) {
  const pct = state.riskMode ? 0.25 : 0.15;
  const stolen = Math.floor(state.gold * pct);
  state.gold = Math.max(0, state.gold - stolen);
  runtime.burnTimeLeft = 15;
  runtime.combo = 1;
  runtime.comboTimer = 0;
  runtime.shield = Math.max(getMaxShield() * 0.25, runtime.shield);

  flashScreen("dmg", 350);
  shakeAmp = Math.max(shakeAmp, 0.9);
  playSound("fireball");
  spawnImpactSparks(new THREE.Vector3(0, towerTopY * 0.5, 0), 0xef4444, 24, 13);

  dragonActive = false;
  dragonGroup.visible = false;
  document.getElementById("boss-bar").classList.remove("active");
  dragonTimer = (state.riskMode ? 34 : 50) + Math.random() * 15;
  showToast(
    `${reason} −${fmt(stolen)} Or pillés & Brûlure (-30% Or/s, 15s)`,
    "danger"
  );
  updateHUD(runtime.timeLabel, true);
}

function damageDragon(dmg, fromClick = false, isCrit = false) {
  if (!dragonActive) return;
  dragonHp -= dmg;
  if (fromClick) {
    const p = projectToScreen(dragonGroup.position);
    spawnFloatingText(p.x, p.y - 16, `−${fmt(dmg)}${isCrit ? "!" : ""}`, isCrit ? "crit" : "dmg");
  }
  updateBossUI();
  if (dragonHp <= 0) finishDragonDefeat();
}

// --- CORBEAU DORÉ, MÉTÉORE D'ÉTHER & CORBEAU SOMBRE ---
function makeBird(color, emissive, scale = 1) {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color, emissive, emissiveIntensity: 0.85 });
  const body = new THREE.Mesh(new THREE.ConeGeometry(0.36 * scale, 1.15 * scale, 6), mat); body.rotation.x = Math.PI / 2;
  const wL = new THREE.Mesh(new THREE.BoxGeometry(1.15 * scale, 0.06 * scale, 0.36 * scale), mat); wL.position.x = -0.58 * scale;
  const wR = new THREE.Mesh(new THREE.BoxGeometry(1.15 * scale, 0.06 * scale, 0.36 * scale), mat); wR.position.x = 0.58 * scale;
  g.add(body, wL, wR);
  g.visible = false;
  scene.add(g);
  return { group: g, wL, wR };
}

const goldCrow = makeBird(0xfbbf24, 0xd97706, 1.05);
let crowActive = false, crowAngle = 0, crowTimer = 14;

const darkCrow = makeBird(0x1f2937, 0xdc2626, 1.1);
let darkActive = false, darkAngle = 0, darkTimer = 42;

const meteorGroup = new THREE.Group();
const meteorCore = new THREE.Mesh(
  new THREE.DodecahedronGeometry(0.62, 0),
  new THREE.MeshBasicMaterial({ color: 0x67e8f9 })
);
const meteorRing = new THREE.Mesh(
  new THREE.TorusGeometry(0.95, 0.08, 8, 20),
  new THREE.MeshBasicMaterial({ color: 0xa855f7 })
);
meteorGroup.add(meteorCore, meteorRing);
meteorGroup.visible = false;
scene.add(meteorGroup);
let meteorActive = false, meteorAngle = 0, meteorTimer = 48;

// --- COUP DE MARTEAU SUR LA TOUR ---
function strikeTower(hitPoint, screenX, screenY) {
  registerComboHit();
  const isCrit = Math.random() < getCritChance();
  const gain = Math.max(1, Math.floor(getClickPower(true) * (isCrit ? getCritMult() : 1)));
  addGold(gain);
  state.stats.runClicks += 1;
  state.stats.totalClicks += 1;
  chargeFever(isCrit ? 4.8 : 2.5);

  towerPulse = isCrit ? 1.095 : 1.045;
  shakeAmp = Math.max(shakeAmp, isCrit ? 0.3 : 0.07);
  spawnImpactSparks(hitPoint, isCrit ? 0x38bdf8 : 0xfbbf24, isCrit ? 18 : 8, isCrit ? 12 : 8);
  if (isCrit) spawnShockwave(hitPoint, 0x38bdf8, 3.6);

  const pitch = 0.92 + Math.min(0.75, (runtime.combo - 1) * 0.14);
  playSound(isCrit ? "crit" : "hammer", pitch);
  spawnFloatingText(screenX, screenY, `+${fmt(gain)}${isCrit ? " CRIT!" : ""}`, isCrit ? "crit" : "");
  checkAchievements(callbacks);
  updateHUD(runtime.timeLabel);
}

// --- CONTRÔLES SOURIS ---
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let isOrbiting = false, prevX = 0, prevY = 0;
let camYaw = 0.5, camPitch = 0.34, userZoom = 1.0;
let smoothDist = 16, smoothTargetY = 3;

renderer.domElement.addEventListener("contextmenu", (e) => e.preventDefault());
renderer.domElement.addEventListener("wheel", (e) => {
  userZoom = Math.max(0.55, Math.min(1.8, userZoom + e.deltaY * 0.0008));
}, { passive: true });

renderer.domElement.addEventListener("pointerdown", (e) => {
  if (e.button === 2) {
    isOrbiting = true;
    prevX = e.clientX;
    prevY = e.clientY;
    return;
  }
  if (e.button !== 0) return;

  applyHammerCursor(true);
  setTimeout(() => applyHammerCursor(false), 100);
  pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);

  // 1. Dragon
  if (dragonActive && raycaster.intersectObjects(dragonGroup.children, true).length > 0) {
    const isCrit = Math.random() < getCritChance();
    const dmg = getDragonClickDmg(isCrit);
    registerComboHit();
    chargeFever(isCrit ? 5 : 3);
    spawnImpactSparks(dragonGroup.position, isCrit ? 0x38bdf8 : 0xf97316, 14, 11);
    playSound(isCrit ? "crit" : "hammer", 1.15);
    shakeAmp = Math.max(shakeAmp, isCrit ? 0.32 : 0.14);
    damageDragon(dmg, true, isCrit);
    return;
  }

  // 2. Météore d'Éther
  if (meteorActive && raycaster.intersectObjects(meteorGroup.children, true).length > 0) {
    const bonus = Math.max(120, Math.floor((getGps() * 35 + getClickPower() * 20) * getEventLootMult()));
    addGold(bonus);
    chargeFever(55);
    state.stats.totalEvents += 1;
    spawnImpactSparks(meteorGroup.position, 0x67e8f9, 22, 13);
    spawnShockwave(meteorGroup.position, 0xa855f7, 5);
    spawnFloatingText(e.clientX, e.clientY, `+${fmt(bonus)} Or • +55% Fièvre`, "bonus");
    playSound("meteor");
    flashScreen("loot", 180);
    meteorActive = false;
    meteorGroup.visible = false;
    meteorTimer = 46 + Math.random() * 24;
    showToast(`🌠 Météore d'Éther capturé ! +${fmt(bonus)} Or & Fièvre chargée !`, "arcane");
    checkAchievements(callbacks);
    updateHUD(runtime.timeLabel, true);
    return;
  }

  // 3. Corbeau Doré
  if (crowActive && raycaster.intersectObjects(goldCrow.group.children, true).length > 0) {
    const bonus = Math.max(40, Math.floor((getGps() * 26 + getClickPower() * 16) * getEventLootMult()));
    addGold(bonus);
    registerComboHit();
    chargeFever(22);
    state.stats.totalEvents += 1;
    spawnImpactSparks(goldCrow.group.position, 0xfde047, 16, 11);
    spawnFloatingText(e.clientX, e.clientY, `+${fmt(bonus)} Or`, "bonus");
    playSound("crow");
    crowActive = false;
    goldCrow.group.visible = false;
    crowTimer = (state.upgrades.includes("u_crow1") ? 18 : 25) + Math.random() * 14;
    showToast(`🐦 Corbeau Doré intercepté : +${fmt(bonus)} Or !`, "success");
    checkAchievements(callbacks);
    updateHUD(runtime.timeLabel, true);
    return;
  }

  // 4. Corbeau Sombre
  if (darkActive && raycaster.intersectObjects(darkCrow.group.children, true).length > 0) {
    const bonus = Math.max(85, Math.floor((getGps() * 32 + getClickPower() * 18) * getEventLootMult()));
    addGold(bonus);
    chargeFever(18);
    state.stats.totalEvents += 1;
    spawnImpactSparks(darkCrow.group.position, 0xef4444, 16, 11);
    spawnFloatingText(e.clientX, e.clientY, `STOPPÉ ! +${fmt(bonus)}`, "crit");
    playSound("crit", 1.25);
    darkActive = false;
    darkCrow.group.visible = false;
    darkTimer = 38 + Math.random() * 20;
    showToast(`🦅 Éclaireur Sombre intercepté : +${fmt(bonus)} Or !`, "success");
    checkAchievements(callbacks);
    updateHUD(runtime.timeLabel, true);
    return;
  }

  // 5. Tour
  const hits = raycaster.intersectObjects(towerGroup.children, true);
  if (hits.length > 0) {
    strikeTower(hits[0].point, e.clientX, e.clientY);
  }
});

window.addEventListener("pointermove", (e) => {
  if (!isOrbiting) return;
  camYaw -= (e.clientX - prevX) * 0.008;
  camPitch = Math.max(0.12, Math.min(0.85, camPitch + (e.clientY - prevY) * 0.006));
  prevX = e.clientX;
  prevY = e.clientY;
});
window.addEventListener("pointerup", (e) => { if (e.button === 2) isOrbiting = false; });
window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// --- CALLBACKS ---
const callbacks = {
  onHammerUpgrade: () => {
    applyHammerCursor(false);
    spawnShockwave(new THREE.Vector3(0, Math.min(towerTopY * 0.5, 10), 0), 0x38bdf8, 5.2);
  },
  onTowerChange: (pulse) => {
    rebuildTower3D(pulse);
    if (pulse) spawnShockwave(new THREE.Vector3(0, Math.min(towerTopY - 2, 22), 0), currentEra().glow, 4.5);
  },
  onAscend: () => {
    triggerBurst(0xc084fc, Math.min(towerTopY, 34));
    shakeAmp = 0.85;
    if (dragonActive) {
      dragonActive = false;
      dragonGroup.visible = false;
      document.getElementById("boss-bar").classList.remove("active");
    }
    dragonTimer = 38;
  },
  onFeverStart: () => {
    triggerBurst(0xfbbf24, Math.min(towerTopY, 26));
    spawnShockwave(new THREE.Vector3(0, 2, 0), 0xfde047, 9);
    shakeAmp = 0.55;
  },
  onRiskToggle: (on) => {
    if (on && !dragonActive) dragonTimer = Math.min(dragonTimer, 18);
  },
  onCenterStrike: () => {
    const pt = new THREE.Vector3(0, Math.min(towerTopY * 0.45, 12), 1.8);
    const sp = projectToScreen(pt);
    strikeTower(pt, sp.x, sp.y);
  },
  onAchievement: () => {
    spawnShockwave(new THREE.Vector3(0, towerTopY, 0), 0xfde047, 4.5);
  }
};

window.__refreshShop = () => renderShop(callbacks);

// Initialisation
runtime.shield = getMaxShield();
initUI(callbacks);
rebuildTower3D(false);
renderShop(callbacks);
updateHUD(runtime.timeLabel, true);
handleOfflineProgress();

// --- BOUCLE D'ANIMATION ---
let lastTime = performance.now();
let cycleAngle = 0.85;
const daySky = new THREE.Color(0x38bdf8);
const duskSky = new THREE.Color(0xf97316);
const nightSky = new THREE.Color(0x070b19);
const bloodTint = new THREE.Color(0x3b0712);
const workSky = new THREE.Color();

function animate(now) {
  requestAnimationFrame(animate);
  const dt = Math.min(0.1, (now - lastTime) / 1000);
  lastTime = now;

  // Économie & timers
  addGold(getGps() * dt);
  tickTimers(dt);

  // Cycle Jour / Nuit
  cycleAngle += dt * 0.055;
  const sunH = Math.sin(cycleAngle);
  sunOrb.position.set(Math.cos(cycleAngle) * 65, sunH * 65, -26);
  moonOrb.position.set(-Math.cos(cycleAngle) * 65, -sunH * 65, -26);
  sunLight.position.copy(sunOrb.position);
  moonLight.position.copy(moonOrb.position);

  let label = "Jour";
  if (sunH > 0.25) { workSky.copy(daySky); label = "Jour"; }
  else if (sunH > -0.25) {
    const t = (sunH + 0.25) / 0.5;
    workSky.copy(nightSky).lerp(duskSky, t < 0.5 ? t * 2 : (1 - t) * 2);
    label = sunH >= 0 ? "Crépuscule" : "Aube";
  } else {
    workSky.copy(nightSky);
    label = "Nuit";
  }
  if (dragonActive) workSky.lerp(bloodTint, dragonIsAncient ? 0.42 : 0.28);
  else if (state.riskMode) workSky.lerp(bloodTint, 0.14);

  scene.background = workSky;
  scene.fog = new THREE.FogExp2(workSky.getHex(), 0.0068);
  sunLight.intensity = Math.max(0, sunH) * 2.3;
  ambientLight.intensity = 0.48 + Math.max(0, sunH) * 0.85;
  starMat.opacity = Math.max(0, Math.min(1, (-sunH + 0.15) * 1.4));

  const nightGlow = Math.max(0, Math.min(1, (-sunH + 0.22) * 1.4));
  windowMat.emissiveIntensity = runtime.feverActive ? 2.1 : nightGlow * 1.35;
  windowMat.color.setHex(runtime.feverActive ? 0xfef08a : nightGlow > 0.3 ? 0xfef08a : 0x1e293b);

  // Fièvre aura
  if (runtime.feverActive) {
    feverLight.intensity = 18 + Math.sin(now * 0.015) * 6;
    groundAura.material.opacity = 0.48 + Math.sin(now * 0.012) * 0.2;
    groundAura.material.color.setHex(0xfde047);
    groundAura.scale.setScalar(1 + Math.sin(now * 0.009) * 0.08);
  } else if (state.riskMode) {
    feverLight.intensity = 0;
    groundAura.material.opacity = 0.26 + Math.sin(now * 0.005) * 0.1;
    groundAura.material.color.setHex(0xef4444);
    groundAura.scale.setScalar(1);
  } else {
    feverLight.intensity = 0;
    groundAura.material.opacity = 0;
  }

  // Nuages
  clouds.forEach(c => {
    c.angle += c.speed * dt;
    c.mesh.position.set(Math.cos(c.angle) * c.radius, c.height + Math.sin(now * 0.0007 + c.angle) * 0.4, Math.sin(c.angle) * c.radius);
    c.mesh.rotation.y = -c.angle;
  });

  // Cristal du sommet, anneaux runiques, satellites & bannières
  if (topCrystal) {
    topCrystal.rotation.y += dt * (runtime.feverActive ? 3.5 : 1.1);
    topCrystal.position.y = towerTopY - 0.35 + Math.sin(now * 0.003) * 0.25;
  }
  runeRings.forEach(r => {
    r.mesh.rotation.z += r.speed * dt * (runtime.feverActive ? 2.4 : 1);
    r.mesh.rotation.y += r.speed * 0.35 * dt;
  });
  orbiterGroup.children.forEach(ch => {
    if (!ch.userData || !ch.userData.isSat) return;
    ch.userData.angle += dt * (runtime.feverActive ? 2.2 : 0.85);
    ch.position.set(
      Math.cos(ch.userData.angle) * ch.userData.r,
      ch.userData.y + Math.sin(now * 0.003 + ch.userData.angle) * 0.45,
      Math.sin(ch.userData.angle) * ch.userData.r
    );
    ch.rotation.y += dt * 2;
  });
  banners.forEach(b => {
    b.mesh.rotation.y = b.baseRot + Math.sin(now * 0.004 + b.phase) * 0.14;
  });

  // NPCs
  npcs.forEach(n => {
    n.a += n.s * dt;
    n.mesh.position.set(Math.cos(n.a) * n.r, Math.abs(Math.sin(now * 0.008 + n.bob)) * 0.08, Math.sin(n.a) * n.r);
    n.mesh.rotation.y = -n.a + (n.s > 0 ? 0 : Math.PI);
  });

  // Tour squash-stretch & caméra + shake
  towerPulse += (1 - towerPulse) * 0.17;
  towerGroup.scale.set(towerPulse, 1 + (towerPulse - 1) * 0.38, towerPulse);

  const desiredTargetY = Math.min(towerTopY * 0.48, 36);
  const desiredDist = Math.min(82, (15 + towerTopY * 0.72) * userZoom);
  smoothTargetY += (desiredTargetY - smoothTargetY) * 0.06;
  smoothDist += (desiredDist - smoothDist) * 0.06;

  shakeAmp *= Math.pow(0.015, dt);
  const sx = (Math.random() - 0.5) * shakeAmp;
  const sy = (Math.random() - 0.5) * shakeAmp;
  camera.position.set(
    Math.sin(camYaw) * smoothDist * Math.cos(camPitch * 0.6) + sx,
    smoothTargetY + Math.sin(camPitch) * smoothDist * 0.75 + sy,
    Math.cos(camYaw) * smoothDist * Math.cos(camPitch * 0.6)
  );
  camera.lookAt(0, smoothTargetY, 0);

  // Étincelles
  for (let i = sparks.length - 1; i >= 0; i--) {
    const s = sparks[i];
    s.life -= dt;
    s.vel.y -= 17 * dt;
    s.mesh.position.addScaledVector(s.vel, dt);
    s.mesh.rotation.x += dt * 6;
    s.mesh.scale.setScalar(Math.max(0, s.life / s.maxLife));
    if (s.life <= 0) { scene.remove(s.mesh); sparks.splice(i, 1); }
  }

  // Ondes de choc
  for (let i = shockwaves.length - 1; i >= 0; i--) {
    const sw = shockwaves[i];
    sw.life -= dt;
    const p = 1 - Math.max(0, sw.life / sw.maxLife);
    sw.mesh.scale.setScalar(1 + p * sw.maxScale);
    sw.mesh.material.opacity = (1 - p) * 0.8;
    if (sw.life <= 0) { scene.remove(sw.mesh); shockwaves.splice(i, 1); }
  }

  // Flèches & traits arcanes
  for (let i = arrows.length - 1; i >= 0; i--) {
    const a = arrows[i];
    a.progress += dt * 3.4;
    a.mesh.position.lerpVectors(a.start, a.target, Math.min(1, a.progress));
    a.mesh.position.y += Math.sin(Math.min(1, a.progress) * Math.PI) * 1.4;
    if (a.progress >= 1) { scene.remove(a.mesh); arrows.splice(i, 1); }
  }

  // Boules de feu du Dragon
  for (let i = fireballs.length - 1; i >= 0; i--) {
    const fb = fireballs[i];
    fb.progress += dt * 1.15;
    fb.mesh.position.lerpVectors(fb.start, fb.target, Math.min(1, fb.progress));
    fb.mesh.rotation.x += dt * 6;
    fb.mesh.rotation.y += dt * 5;
    if (fb.progress >= 1) {
      scene.remove(fb.mesh);
      fireballs.splice(i, 1);
      runtime.shield = Math.max(0, runtime.shield - fb.dmg);
      spawnImpactSparks(fb.target, fb.isAncient ? 0xc026d3 : 0xf97316, 16, 11);
      spawnShockwave(fb.target, fb.isAncient ? 0xc084fc : 0xef4444, 4.2);
      flashScreen("dmg", 170);
      shakeAmp = Math.max(shakeAmp, 0.55);
      playSound("fireball");
      if (runtime.shield <= 0 && dragonActive) {
        finishDragonBreach("🛡 Bouclier brisé !");
      }
    }
  }

  // Combat Dragon
  if (!dragonActive) {
    if ((dragonTimer -= dt) <= 0) spawnDragon();
  } else {
    dragonAngle += dt * (dragonIsAncient ? 0.55 : 0.68);
    const dR = Math.min(15, 7.8 + towerTopY * 0.11);
    const dH = Math.min(towerTopY * 0.58 + 3.2, 24) + Math.sin(dragonAngle * 2) * 1.6;
    dragonGroup.position.set(Math.cos(dragonAngle) * dR, dH, Math.sin(dragonAngle) * dR);
    dragonGroup.rotation.y = -dragonAngle;
    dWingL.rotation.z = Math.sin(now * 0.012) * 0.45;
    dWingR.rotation.z = -Math.sin(now * 0.012) * 0.45;

    dragonSiegeLeft -= dt;
    updateBossUI();
    if (dragonSiegeLeft <= 0) {
      finishDragonBreach("⏱ Le Dragon a forcé le siège !");
    } else {
      // Souffle de feu périodique
      if ((dragonFireCd -= dt) <= 0) {
        dragonFireCd = (state.riskMode ? 4.4 : 5.6) * (dragonIsAncient ? 0.88 : 1);
        const start = dragonGroup.position.clone();
        const target = new THREE.Vector3(0, Math.min(towerTopY * 0.52, 16), 0);
        const fm = new THREE.Mesh(
          fireballGeo,
          new THREE.MeshBasicMaterial({ color: dragonIsAncient ? 0xe879f9 : 0xf97316 })
        );
        fm.position.copy(start);
        scene.add(fm);
        const dmg = Math.floor((dragonIsAncient ? 28 : 18) * (state.riskMode ? 1.35 : 1) * (state.build === "slayer" ? 1.25 : 1));
        fireballs.push({ mesh: fm, start, target, progress: 0, dmg, isAncient: dragonIsAncient });
      }

      // Tir des gardes & mages
      const gDps = getGuardDps();
      if (gDps > 0 && (guardCd -= dt) <= 0 && guardMeshes.length > 0) {
        guardCd = 0.65;
        const sh = guardMeshes[Math.floor(Math.random() * guardMeshes.length)];
        const isMage = mageMeshes.includes(sh);
        const start = sh.position.clone().add(new THREE.Vector3(0, 0.85, 0));
        const m = new THREE.Mesh(arrowGeo, isMage ? boltMat : arrowMat);
        m.position.copy(start);
        m.lookAt(dragonGroup.position);
        scene.add(m);
        arrows.push({ mesh: m, start, target: dragonGroup.position.clone(), progress: 0 });
        playSound("arrow");
        damageDragon(gDps * 0.65, false, false);
      }
    }
  }

  // Corbeau Doré
  if (!crowActive) {
    if ((crowTimer -= dt) <= 0) {
      crowActive = true;
      crowAngle = 0;
      goldCrow.group.visible = true;
      showToast("🐦 Un Corbeau Doré survole la tour ! Clique dessus !");
    }
  } else {
    crowAngle += dt * 0.86;
    const oR = Math.min(18, 6.8 + towerTopY * 0.14);
    const fY = Math.min(towerTopY * 0.72, 26) + Math.sin(crowAngle * 3) * 1.3;
    goldCrow.group.position.set(Math.cos(crowAngle) * oR, fY, Math.sin(crowAngle) * oR);
    goldCrow.group.rotation.y = -crowAngle;
    goldCrow.wL.rotation.z = Math.sin(now * 0.018) * 0.55;
    goldCrow.wR.rotation.z = -Math.sin(now * 0.018) * 0.55;
    if (crowAngle > Math.PI * 4) {
      crowActive = false;
      goldCrow.group.visible = false;
      crowTimer = 26;
    }
  }

  // Météore d'Éther
  if (!meteorActive) {
    if ((meteorTimer -= dt) <= 0) {
      meteorActive = true;
      meteorAngle = 0;
      meteorGroup.visible = true;
      showToast("🌠 Un Météore d'Éther traverse le ciel ! Clique vite !", "arcane");
    }
  } else {
    meteorAngle += dt * 0.62;
    const mR = Math.min(20, 9.5 + towerTopY * 0.16);
    const mY = Math.min(towerTopY * 0.85 + 2, 29) + Math.cos(meteorAngle * 2) * 1.5;
    meteorGroup.position.set(Math.cos(-meteorAngle) * mR, mY, Math.sin(-meteorAngle) * mR);
    meteorCore.rotation.x += dt * 2.5;
    meteorCore.rotation.y += dt * 2.2;
    meteorRing.rotation.x += dt * 3;
    meteorRing.rotation.y -= dt * 2;
    if (meteorAngle > Math.PI * 3.2) {
      meteorActive = false;
      meteorGroup.visible = false;
      meteorTimer = 50;
    }
  }

  // Corbeau Sombre (actif en Mode Siège ou dès l'Ère 2)
  if (state.riskMode || state.era >= 1) {
    if (!darkActive) {
      if ((darkTimer -= dt) <= 0) {
        darkActive = true;
        darkAngle = 0;
        darkCrow.group.visible = true;
        showToast("🦅 Un Éclaireur Sombre approche ! Intercepte-le !", "danger");
      }
    } else {
      darkAngle += dt * 1.05;
      const sR = Math.min(16, 7.2 + towerTopY * 0.12);
      const sY = Math.min(towerTopY * 0.55 + 2, 22) + Math.sin(darkAngle * 4) * 1.1;
      darkCrow.group.position.set(Math.cos(darkAngle) * sR, sY, Math.sin(darkAngle) * sR);
      darkCrow.group.rotation.y = -darkAngle;
      darkCrow.wL.rotation.z = Math.sin(now * 0.022) * 0.6;
      darkCrow.wR.rotation.z = -Math.sin(now * 0.022) * 0.6;
      if (darkAngle > Math.PI * 3.4) {
        darkActive = false;
        darkCrow.group.visible = false;
        darkTimer = 42;
        const loss = Math.floor(state.gold * 0.03);
        state.gold = Math.max(0, state.gold - loss);
        dragonTimer = Math.max(4, dragonTimer - 8);
        if (loss > 0) showToast(`Éclaireur enfui ! −${fmt(loss)} Or volés !`, "danger");
      }
    }
  }

  // Particules d'explosion (Ascension / Victoire / Fièvre)
  if (burstLife > 0) {
    burstLife -= dt;
    burstMat.opacity = Math.max(0, burstLife / 1.4);
    for (let i = 0; i < burstCount; i++) {
      burstPos[i * 3] += burstVel[i].x * dt;
      burstPos[i * 3 + 1] += burstVel[i].y * dt;
      burstPos[i * 3 + 2] += burstVel[i].z * dt;
      burstVel[i].y -= 9 * dt;
    }
    burstGeo.attributes.position.needsUpdate = true;
  }

  updateHUD(label);
  renderer.render(scene, camera);
}

requestAnimationFrame(animate);
setInterval(saveGame, 5000);
window.addEventListener("beforeunload", saveGame);
