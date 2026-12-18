const threeUrl = "https://" + "cdn.jsdelivr.net" + "/npm/three@0.160.0/build/three.module.js";
const THREE = await import(threeUrl);

import {
  state, HAMMERS, saveGame, playSound, currentEra, getTotalFloors,
  getGps, getClickPower, fmt, showToast, initUI, renderShop, updateHUD, checkTrophies,
  spells, tickSpells, registerHammerHit, setDragonAttacking, getRelicBonus, getEnchantLevel
} from "./game.js?v=10";

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(52, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;
document.body.appendChild(renderer.domElement);

// --- TEXTURES PROCÉDURALES (PIERRE & HERBE) ---
function createStoneTexture() {
  const c = document.createElement("canvas");
  c.width = 256; c.height = 256;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#94a3b8";
  ctx.fillRect(0, 0, 256, 256);
  const rows = 8, cols = 4, rh = 256 / rows, cw = 256 / cols;
  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * (cw / 2);
    for (let col = -1; col <= cols; col++) {
      const shade = 135 + Math.floor(Math.random() * 45);
      ctx.fillStyle = `rgb(${shade},${shade},${shade + 6})`;
      ctx.fillRect(col * cw + offset + 2, r * rh + 2, cw - 4, rh - 4);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 1);
  return tex;
}

function createGrassTexture() {
  const c = document.createElement("canvas");
  c.width = 256; c.height = 256;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#166534";
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2800; i++) {
    ctx.fillStyle = Math.random() > 0.5 ? "rgba(34,197,94,0.22)" : "rgba(5,46,22,0.25)";
    ctx.fillRect(Math.random() * 256, Math.random() * 256, 3, 3);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 6);
  return tex;
}

const stoneBumpTex = createStoneTexture();
const grassTex = createGrassTexture();

function applyHammerCursor(swing = false) {
  const h = HAMMERS[Math.min(state.hammerLevel, HAMMERS.length - 1)];
  const ns = "http://" + "www.w3.org" + "/2000/svg";
  const svg = `<svg xmlns="${ns}" width="28" height="28" viewBox="0 0 32 32"><g transform="rotate(${swing ? -55 : -15} 16 16)"><rect x="14" y="11" width="4" height="17" rx="1.5" fill="#92400e" stroke="#451a03" stroke-width="1.2"/><rect x="6" y="5" width="20" height="8" rx="2" fill="${h.head}" stroke="${h.stroke}" stroke-width="1.5"/></g></svg>`;
  renderer.domElement.style.cursor = `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}") 8 8, pointer`;
}
applyHammerCursor(false);

// --- ÉCLAIRAGE & OMBRES PORTÉES ---
const ambientLight = new THREE.HemisphereLight(0xbae6fd, 0x14532d, 0.85);
const sunLight = new THREE.DirectionalLight(0xfffbeb, 2.3);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(1024, 1024);
sunLight.shadow.camera.near = 10;
sunLight.shadow.camera.far = 140;
const dCam = 26;
sunLight.shadow.camera.left = -dCam;
sunLight.shadow.camera.right = dCam;
sunLight.shadow.camera.top = dCam;
sunLight.shadow.camera.bottom = -dCam;
sunLight.shadow.bias = -0.0008;

const moonLight = new THREE.DirectionalLight(0x60a5fa, 0.45);
const beaconLight = new THREE.PointLight(0xf59e0b, 16, 52);
const torchLight = new THREE.PointLight(0xf97316, 6, 14);
torchLight.position.set(0, 2.2, 3.4);
scene.add(ambientLight, sunLight, moonLight, beaconLight, torchLight);

const sunOrb = new THREE.Mesh(new THREE.SphereGeometry(2.4, 16, 16), new THREE.MeshBasicMaterial({ color: 0xfde047 }));
const moonOrb = new THREE.Mesh(new THREE.SphereGeometry(1.6, 16, 16), new THREE.MeshBasicMaterial({ color: 0xe2e8f0 }));
scene.add(sunOrb, moonOrb);

// --- ÉTOILES & LUCIOLES ---
const starCount = 450;
const starGeo = new THREE.BufferGeometry();
const starPos = new Float32Array(starCount * 3);
for (let i = 0; i < starCount; i++) {
  const r = 130 + Math.random() * 60;
  const theta = Math.random() * Math.PI * 2;
  const phi = Math.acos(Math.random() * 0.85);
  starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
  starPos[i * 3 + 1] = r * Math.cos(phi) + 10;
  starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
}
starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
const starMat = new THREE.PointsMaterial({ color: 0xf8fafc, size: 0.75, transparent: true, opacity: 0 });
scene.add(new THREE.Points(starGeo, starMat));

const fireflyCount = 35;
const fireflyGeo = new THREE.BufferGeometry();
const fireflyPos = new Float32Array(fireflyCount * 3);
const fireflyBase = [];
for (let i = 0; i < fireflyCount; i++) {
  const a = Math.random() * Math.PI * 2, rad = 6 + Math.random() * 7, y = 0.5 + Math.random() * 3.5;
  fireflyBase.push({ a, rad, y, phase: Math.random() * 6 });
  fireflyPos[i * 3] = Math.cos(a) * rad;
  fireflyPos[i * 3 + 1] = y;
  fireflyPos[i * 3 + 2] = Math.sin(a) * rad;
}
fireflyGeo.setAttribute("position", new THREE.BufferAttribute(fireflyPos, 3));
const fireflyMat = new THREE.PointsMaterial({ color: 0xfde047, size: 0.24, transparent: true, opacity: 0 });
scene.add(new THREE.Points(fireflyGeo, fireflyMat));

// --- COLLINE, REMPART, PONT-LEVIS & FORÊT ---
// --- OCÉAN ANIMÉ, PLAGE DE SABLE & ÎLE ---
const oceanGeo = new THREE.PlaneGeometry(420, 420, 48, 48);
oceanGeo.rotateX(-Math.PI / 2);
const oceanMat = new THREE.MeshStandardMaterial({
  color: 0x0284c7, roughness: 0.22, metalness: 0.55, flatShading: true
});
const oceanMesh = new THREE.Mesh(oceanGeo, oceanMat);
oceanMesh.position.y = -2.6;
oceanMesh.receiveShadow = true;
scene.add(oceanMesh);

// Plage de sable doré autour de l'île
const beach = new THREE.Mesh(
  new THREE.CylinderGeometry(14.8, 18.2, 1.4, 36),
  new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.9 })
);
beach.position.y = -2.35;
beach.receiveShadow = true;
scene.add(beach);

const hill = new THREE.Mesh(
  new THREE.CylinderGeometry(7.5, 15.0, 3.2, 36),
  new THREE.MeshStandardMaterial({ map: grassTex, bumpMap: grassTex, bumpScale: 0.08, roughness: 0.92 })
);
hill.position.y = -1.6;
hill.receiveShadow = true;


const wallMat = new THREE.MeshStandardMaterial({ color: 0x475569, bumpMap: stoneBumpTex, bumpScale: 0.06, roughness: 0.8 });
const wallRing = new THREE.Mesh(new THREE.TorusGeometry(5.6, 0.36, 10, 40), wallMat);
wallRing.rotation.x = Math.PI / 2;
wallRing.position.y = 0.25;
wallRing.castShadow = true;
wallRing.receiveShadow = true;
scene.add(hill, wallRing);

for (let i = 0; i < 24; i++) {
  const a = (i / 24) * Math.PI * 2;
  if (Math.abs(Math.sin(a)) < 0.18 && Math.cos(a) > 0) continue;
  const merlon = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.32, 0.35), wallMat);
  merlon.position.set(Math.sin(a) * 5.6, 0.62, Math.cos(a) * 5.6);
  merlon.rotation.y = a;
  merlon.castShadow = true;
  scene.add(merlon);
}

const bridgeGroup = new THREE.Group();
const bridgePlank = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.14, 3.7), new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.8 }));
bridgePlank.position.set(0, 0.08, 4.35);
bridgePlank.receiveShadow = true;
const chainMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.85 });
const chainL = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 2.3, 6), chainMat);
chainL.position.set(-0.62, 0.85, 3.2); chainL.rotation.x = 0.65;
const chainR = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 2.3, 6), chainMat);
chainR.position.set(0.62, 0.85, 3.2); chainR.rotation.x = 0.65;
bridgeGroup.add(bridgePlank, chainL, chainR);

const torchFlames = [];
[-1.05, 1.05].forEach((tx, idx) => {
  const sconce = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.03, 0.55, 6), chainMat);
  sconce.position.set(tx, 1.5, 2.55);
  const flame = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), new THREE.MeshBasicMaterial({ color: 0xf97316 }));
  flame.position.set(tx, 1.85, 2.55);
  bridgeGroup.add(sconce, flame);
  torchFlames.push({ mesh: flame, offset: idx * 2.1 });
});
scene.add(bridgeGroup);

const forestGroup = new THREE.Group();
scene.add(forestGroup);
const trunkMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.9 });
const pineMat = new THREE.MeshStandardMaterial({ color: 0x14532d, roughness: 0.8 });

for (let i = 0; i < 26; i++) {
  const ang = (i / 26) * Math.PI * 2 + (i % 3) * 0.08;
  if (Math.abs(Math.sin(ang)) < 0.24 && Math.cos(ang) > 0) continue;
  const dist = 7.7 + (i % 4) * 1.2;
  const scale = 0.78 + (i % 3) * 0.28;
  const tree = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 0.7, 6), trunkMat);
  trunk.position.y = 0.35; trunk.castShadow = true;
  const c1 = new THREE.Mesh(new THREE.ConeGeometry(0.65, 1.3, 7), pineMat);
  c1.position.y = 1.1; c1.castShadow = true;
  const c2 = new THREE.Mesh(new THREE.ConeGeometry(0.48, 1.1, 7), pineMat);
  c2.position.y = 1.8; c2.castShadow = true;
  tree.add(trunk, c1, c2);
  tree.scale.setScalar(scale);
  tree.position.set(Math.sin(ang) * dist, -0.35 - (dist - 7.5) * 0.22, Math.cos(ang) * dist);
  forestGroup.add(tree);
}

// --- NUAGES FLOTTANTS ---
const clouds = [];
const cloudMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.82, roughness: 1 });
for (let i = 0; i < 10; i++) {
  const cg = new THREE.Group();
  for (let p = 0; p < 3; p++) {
    const puff = new THREE.Mesh(new THREE.DodecahedronGeometry(1.1 + (p % 2) * 0.4, 1), cloudMat);
    puff.position.set((p - 1) * 1.15, (p % 2) * 0.25, 0);
    puff.scale.set(1.3, 0.65, 0.9);
    cg.add(puff);
  }
  const rad = 16 + (i % 4) * 5;
  const ang = (i / 10) * Math.PI * 2;
  const baseY = 12 + (i % 5) * 6;
  cg.position.set(Math.cos(ang) * rad, baseY, Math.sin(ang) * rad);
  scene.add(cg);
  clouds.push({ mesh: cg, rad, ang, speed: 0.03 + (i % 3) * 0.012, baseY });
}
// --- VILLAGEOIS & GARDES ---
const npcGroup = new THREE.Group();
scene.add(npcGroup);
let npcs = [];
let guardMeshes = [];


function rebuildNPCs() {
  while (npcGroup.children.length) npcGroup.remove(npcGroup.children[0]);
  npcs = [];
  guardMeshes = [];
  const vCount = Math.min(18, 2 + state.items[0].count);
  const gCount = Math.min(12, 1 + state.items[1].count);
  const colors = [0x38bdf8, 0xf97316, 0xa855f7, 0x22c55e, 0xeab308];

  for (let i = 0; i < vCount; i++) {
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.55, 8), new THREE.MeshStandardMaterial({ color: colors[i % colors.length] }));
    body.position.y = 0.28; body.castShadow = true;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 8), new THREE.MeshStandardMaterial({ color: 0xfed7aa }));
    head.position.y = 0.66; head.castShadow = true;
    g.add(body, head);
    npcGroup.add(g);
    npcs.push({ mesh: g, r: 6.45 + (i % 2) * 0.35, a: (i / vCount) * Math.PI * 2, s: (i % 2 === 0 ? 1 : -1) * 0.3, bob: i });
  }

  for (let i = 0; i < gCount; i++) {
    const g = new THREE.Group();
    const armor = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.19, 0.6, 8), new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.75, roughness: 0.25 }));
    armor.position.y = 0.3; armor.castShadow = true;
    const helm = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.85 }));
    helm.position.y = 0.7; helm.castShadow = true;
    const spear = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.15, 6), new THREE.MeshStandardMaterial({ color: 0xfbbf24 }));
    spear.position.set(0.22, 0.58, 0);
    g.add(armor, helm, spear);
    npcGroup.add(g);
    guardMeshes.push(g);
    npcs.push({ mesh: g, r: 4.85, a: (i / Math.max(1, gCount)) * Math.PI * 2, s: 0.36, bob: i * 0.8 });
  }
}

// --- TOUR MÉDIÉVALE HAUTE DÉFINITION ---
const towerGroup = new THREE.Group();
scene.add(towerGroup);
let towerTopY = 4;
let towerPulse = 1;
let banners = [];
let crystalMesh = null;
const windowMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, emissive: 0xfbbf24, emissiveIntensity: 0 });

function rebuildTower3D(withPulse = false) {
  if (withPulse) towerPulse = 1.06;
  const era = currentEra();
  beaconLight.color.setHex(era.glow);
  while (towerGroup.children.length) towerGroup.remove(towerGroup.children[0]);
  banners = [];

  const stoneMat = new THREE.MeshStandardMaterial({
    color: era.stone, bumpMap: stoneBumpTex, bumpScale: 0.07, roughness: 0.62, metalness: 0.18
  });
  const roofMat = new THREE.MeshStandardMaterial({ color: era.roof, roughness: 0.45, metalness: 0.1 });
  const trimMat = new THREE.MeshStandardMaterial({ color: era.trim, emissive: era.glow, emissiveIntensity: 0.4, metalness: 0.5 });
  const bannerMat = new THREE.MeshStandardMaterial({ color: era.roof, emissive: era.glow, emissiveIntensity: 0.25, side: THREE.DoubleSide });

  const baseH = 3.2;
  const baseMesh = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.6, baseH, 16), stoneMat);
  baseMesh.position.y = baseH / 2;
  baseMesh.castShadow = true;
  baseMesh.receiveShadow = true;

  for (let b = 0; b < 6; b++) {
    const ba = (b / 6) * Math.PI * 2 + 0.52;
    if (Math.abs(Math.sin(ba)) < 0.25 && Math.cos(ba) > 0) continue;
    const buttress = new THREE.Mesh(new THREE.BoxGeometry(0.45, 2.2, 0.7), stoneMat);
    buttress.position.set(Math.sin(ba) * 2.45, 1.1, Math.cos(ba) * 2.45);
    buttress.rotation.y = ba;
    buttress.castShadow = true;
    towerGroup.add(buttress);
  }

  const door = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.55, 0.45), new THREE.MeshStandardMaterial({ color: 0x451a03 }));
  door.position.set(0, 0.77, 2.35);
  towerGroup.add(baseMesh, door);

  [-1.35, 1.35].forEach((bx, idx) => {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.4, 6), trimMat);
    pole.position.set(bx, 1.8, 2.35);
    const cloth = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 1.25), bannerMat);
    cloth.position.set(bx, 2.25, 2.45);
    towerGroup.add(pole, cloth);
    banners.push({ mesh: cloth, offset: idx * 1.5 });
  });

  let y = baseH;
  const floors = Math.min(getTotalFloors(), 110);
  for (let i = 0; i < floors; i++) {
    const taper = Math.max(0.5, 1 - i * 0.005), h = 0.85, r = 1.95 * taper;
    const fl = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.96, r, h, 16), stoneMat);
    fl.position.y = y + h / 2;
    fl.castShadow = true;
    fl.receiveShadow = true;
    towerGroup.add(fl);

    for (let w = 0; w < 4; w++) {
      const ang = (w * Math.PI) / 2 + (i % 2) * 0.4;
      const win = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.38, 0.15), windowMat);
      win.position.set(Math.sin(ang) * (r * 0.97), y + h * 0.5, Math.cos(ang) * (r * 0.97));
      win.rotation.y = ang;
      towerGroup.add(win);
    }
    if (i % 3 === 2) {
      const trim = new THREE.Mesh(new THREE.TorusGeometry(r * 1.03, 0.07, 8, 24), trimMat);
      trim.rotation.x = Math.PI / 2;
      trim.position.y = y + h;
      towerGroup.add(trim);
    }
    if (i < state.items[1].count * 2 && i % 4 === 1) {
      const side = (i % 8 === 1) ? 1 : -1;
      const tur = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 1.3, 10), stoneMat);
      tur.position.set(side * (r + 0.25), y + 0.5, 0);
      tur.castShadow = true;
      const mRoof = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.75, 10), roofMat);
      mRoof.position.set(side * (r + 0.25), y + 1.5, 0);
      mRoof.castShadow = true;
      towerGroup.add(tur, mRoof);
    }
    y += h;
  }

  const topR = Math.max(0.98, 2.05 * Math.max(0.5, 1 - floors * 0.005));
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(topR * 1.08, topR * 0.98, 0.45, 16), stoneMat);
  crown.position.y = y + 0.22;
  crown.castShadow = true;
  towerGroup.add(crown);

  for (let m = 0; m < 10; m++) {
    const ma = (m / 10) * Math.PI * 2;
    const crenel = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.28, 0.22), stoneMat);
    crenel.position.set(Math.sin(ma) * (topR * 1.02), y + 0.55, Math.cos(ma) * (topR * 1.02));
    crenel.rotation.y = ma;
    towerGroup.add(crenel);
  }

  const roofH = 2.4;
  const roof = new THREE.Mesh(new THREE.ConeGeometry(topR * 1.15, roofH, 16), roofMat);
  roof.position.y = y + 0.4 + roofH / 2;
  roof.castShadow = true;

  crystalMesh = new THREE.Mesh(new THREE.OctahedronGeometry(0.45, 0), trimMat);
  crystalMesh.position.y = y + roofH + 1.05;

  const beam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.35, 18, 12, 1, true),
    new THREE.MeshBasicMaterial({ color: era.glow, transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false })
  );
  beam.position.y = y + roofH + 10;

  towerGroup.add(roof, crystalMesh, beam);

  // Ère 2+ : Galion Royal amarré au port
  if (state.era >= 1) {
    const ship = new THREE.Group();
    ship.name = "royalShip";
    const hull = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.7, 3.8), new THREE.MeshStandardMaterial({ color: 0x78350f }));
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 3.2, 6), trimMat); mast.position.y = 1.6;
    const sail = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.9), new THREE.MeshStandardMaterial({ color: 0xfef3c7, side: THREE.DoubleSide })); sail.position.set(0, 1.8, 0.1);
    ship.add(hull, mast, sail);
    ship.position.set(16.5, -2.1, 7.5); ship.rotation.y = 0.6;
    towerGroup.add(ship);
  }
  // Ère 3+ : 4 Obélisques flottants en obsidienne
  if (state.era >= 2) {
    for (let o = 0; o < 4; o++) {
      const oa = (o / 4) * Math.PI * 2 + 0.4;
      const ob = new THREE.Mesh(new THREE.OctahedronGeometry(0.65, 0), trimMat);
      ob.scale.set(0.6, 2.6, 0.6);
      ob.position.set(Math.cos(oa) * 8.2, 4.5 + (o % 2) * 2, Math.sin(oa) * 8.2);
      towerGroup.add(ob);
    }
  }
  // Ère 4+ : Anneau Astral lumineux autour du sommet
  if (state.era >= 3) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(topR * 2.5, 0.08, 8, 36), trimMat);
    ring.rotation.x = Math.PI / 2.4; ring.position.y = y + 1.2;
    towerGroup.add(ring);
  }
  // Catapultes Royales visibles sur le rempart
  const catCount = Math.min(8, state.items[3]?.count || 0);
  for (let c = 0; c < catCount; c++) {
    const ca = (c / Math.max(1, catCount)) * Math.PI * 2 + 0.3;
    const cat = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.45, 0.9), new THREE.MeshStandardMaterial({ color: 0x92400e }));
    cat.position.set(Math.sin(ca) * 5.6, 0.65, Math.cos(ca) * 5.6);
    cat.rotation.y = ca;
    towerGroup.add(cat);
  }

  towerTopY = y + roofH + 1.4;
  beaconLight.position.set(0, towerTopY + 1, 2);
  rebuildNPCs();
}


// --- ÉTINCELLES, FLÈCHES, MÉTÉORES & SOUFFLE DE FEU ---
const sparks = [];
const arrows = [];
const meteors = [];
const sparkGeo = new THREE.OctahedronGeometry(0.11, 0);
const meteorGeo = new THREE.DodecahedronGeometry(0.55, 1);
const meteorMat = new THREE.MeshBasicMaterial({ color: 0xf97316 });
const arrowGeo = new THREE.CylinderGeometry(0.03, 0.03, 0.85, 6);
arrowGeo.rotateX(Math.PI / 2);
const arrowMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });

function spawnImpactSparks(pt, crit = false) {
  const mat = new THREE.MeshBasicMaterial({ color: crit ? 0x38bdf8 : 0xfbbf24 });
  for (let i = 0; i < (crit ? 16 : 8); i++) {
    const m = new THREE.Mesh(sparkGeo, mat);
    m.position.copy(pt);
    scene.add(m);
    sparks.push({ mesh: m, vel: new THREE.Vector3((Math.random() - 0.5) * 9, 2.5 + Math.random() * 6, (Math.random() - 0.5) * 9), life: 0.45 });
  }
}

function castMeteorRain() {
  const targetCenter = dragonActive ? dragonGroup.position.clone() : new THREE.Vector3(0, Math.min(towerTopY * 0.5, 16), 0);
  for (let i = 0; i < 7; i++) {
    const m = new THREE.Mesh(meteorGeo, meteorMat);
    const dest = targetCenter.clone().add(new THREE.Vector3((Math.random() - 0.5) * 5, (Math.random() - 0.5) * 3, (Math.random() - 0.5) * 5));
    const start = dest.clone().add(new THREE.Vector3((Math.random() - 0.5) * 10, 26 + i * 3, (Math.random() - 0.5) * 10));
    m.position.copy(start);
    scene.add(m);
    meteors.push({ mesh: m, start, dest, progress: -i * 0.12 });
  }
  if (dragonActive) {
    showToast("PLUIE DE MÉTÉORES ! Dégâts massifs sur le Dragon !");
    damageDragon(Math.ceil(dragonMaxHp * 0.45));
  } else {
    const loot = Math.max(120, Math.floor(getGps() * 35 + getClickPower() * 20));
    state.gold += loot;
    showToast(`PLUIE DE MÉTÉORES ! Trésor céleste : +${fmt(loot)} Or !`);
    updateHUD(timeLabel);
  }
}

// --- DRAGON DE BRAISE ARTICULÉ (CORNES, QUEUE ONDULANTE, SOUFFLE DE FEU) ---
const dragonGroup = new THREE.Group();
const dScaleMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, emissive: 0x7f1d1d, emissiveIntensity: 0.5, roughness: 0.4 });
const dBellyMat = new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0xea580c, emissiveIntensity: 0.4 });
const dHornMat = new THREE.MeshStandardMaterial({ color: 0xfde047, metalness: 0.6 });

const dTorso = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.85, 2.6, 8), dScaleMat);
dTorso.rotation.x = Math.PI / 2;
const dNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.55, 1.2, 8), dScaleMat);
dNeck.position.set(0, 0.35, 1.5);
dNeck.rotation.x = Math.PI / 3;

const dHeadGroup = new THREE.Group();
dHeadGroup.position.set(0, 0.72, 2.1);
const dSkull = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.55, 0.95), dScaleMat);
const dJaw = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.22, 0.85), dBellyMat);
dJaw.position.set(0, -0.25, 0.05);
const dHornL = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.95, 6), dHornMat);
dHornL.position.set(-0.26, 0.42, -0.35); dHornL.rotation.x = -0.65;
const dHornR = dHornL.clone(); dHornR.position.x = 0.26;
const dEyeMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
const dEyeL = new THREE.Mesh(new THREE.SphereGeometry(0.09, 6, 6), dEyeMat); dEyeL.position.set(-0.32, 0.1, 0.25);
const dEyeR = dEyeL.clone(); dEyeR.position.x = 0.32;
dHeadGroup.add(dSkull, dJaw, dHornL, dHornR, dEyeL, dEyeR);

const dWingL = new THREE.Group();
const dWingLMesh = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.08, 1.35), dBellyMat);
dWingLMesh.position.x = -1.7;
dWingL.add(dWingLMesh);
const dWingR = new THREE.Group();
const dWingRMesh = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.08, 1.35), dBellyMat);
dWingRMesh.position.x = 1.7;
dWingR.add(dWingRMesh);

// Queue articulée en 5 segments
const dragonTailSegments = [];
let parentTail = dragonGroup;
for (let t = 0; t < 5; t++) {
  const segGroup = new THREE.Group();
  segGroup.position.set(0, 0, t === 0 ? -1.3 : -0.78);
  const r1 = Math.max(0.08, 0.48 - t * 0.08);
  const segMesh = new THREE.Mesh(new THREE.CylinderGeometry(r1 * 0.75, r1, 0.85, 7), dScaleMat);
  segMesh.rotation.x = Math.PI / 2;
  segMesh.position.z = -0.38;
  segGroup.add(segMesh);
  parentTail.add(segGroup);
  dragonTailSegments.push(segGroup);
  parentTail = segGroup;
}

dragonGroup.add(dTorso, dNeck, dHeadGroup, dWingL, dWingR);
dragonGroup.visible = false;
scene.add(dragonGroup);

let dragonActive = false, dragonAngle = 0, dragonHp = 100, dragonMaxHp = 100, dragonTimer = 28, guardCd = 0, breathCd = 0;

function spawnDragon() {
  dragonActive = true;
  dragonAngle = 0;
  dragonMaxHp = Math.floor((60 + Math.max(1, getTotalFloors()) * 18) * (1 + state.era * 0.6));
  dragonHp = dragonMaxHp;
  dragonGroup.visible = true;
  document.getElementById("boss-bar").classList.add("active");
  setDragonAttacking(true);

  const isLeviathan = (state.stats.dragons + 1) % 5 === 0;
  dragonGroup.scale.setScalar(isLeviathan ? 1.85 : 1.0);
  dScaleMat.color.setHex(isLeviathan ? 0x581c87 : 0xb91c1c);
  if (isLeviathan) {
    dragonMaxHp = Math.floor(dragonMaxHp * 2.4);
    dragonHp = dragonMaxHp;
    document.querySelector(".boss-title span").textContent = "⚠️ LÉVIATHAN ASTRAL ATTAQUE !";
  } else {
    document.querySelector(".boss-title span").textContent = "Dragon de Braise attaque !";
  }

  updateBossUI();
  showToast(isLeviathan ? "ALERTE MAXIMALE ! Un Léviathan Astral assiège la tour !" : "Alerte ! Un Dragon de Braise assiège la tour !");
}


function updateBossUI() {
  if (!dragonActive) return;
  document.getElementById("boss-fill").style.width = Math.max(0, (dragonHp / dragonMaxHp) * 100) + "%";
  document.getElementById("boss-hp-text").textContent = `${Math.max(0, Math.ceil(dragonHp))} / ${dragonMaxHp} PV`;
}

function damageDragon(dmg) {
  if (!dragonActive) return;
  dragonHp -= dmg;
  updateBossUI();
  if (dragonHp <= 0) {
        setDragonAttacking(false);
    const etherGain = Math.max(2, Math.round((2 + state.era) * (1 + state.skills.beacon * 0.5 + getRelicBonus("loot"))));
    state.ether += etherGain;
    spawnFloatingText(dragonGroup.position, `+${etherGain} Éther ✨`, true);

    const reward = Math.max(80, Math.floor((getGps() * 45 + getClickPower() * 25) * (1 + state.skills.beacon * 0.5)));
    state.gold += reward;
    state.stats.dragons += 1;
        if (state.stats.dragons % 5 === 0) {
      state.seals += 1; state.totalSealsEarned += 1;
      showToast("LÉVIATHAN TERRASSÉ ! +1 Sceau d'Ascension obtenu !");
    }
    spawnImpactSparks(dragonGroup.position, true);
    dragonActive = false;
    dragonGroup.visible = false;
    document.getElementById("boss-bar").classList.remove("active");
    dragonTimer = 42 + Math.random() * 18;
    playSound("ascend");
    checkTrophies();
    showToast(`Dragon vaincu ! Butin : +${fmt(reward)} Or`);
    updateHUD(timeLabel);
  const shipObj = towerGroup.getObjectByName("royalShip");
  if (shipObj) {
    const sailing = (state.expeditionEnd || 0) > Date.now();
    shipObj.position.x += ((sailing ? 48 : 16.5) - shipObj.position.x) * 0.02;
    shipObj.position.y = -2.1 + Math.sin(now * 0.003) * 0.15;
  }


    
  }
}

// --- CORBEAU DORÉ ARTICULÉ ---
const crowGroup = new THREE.Group();
const cMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xd97706, emissiveIntensity: 0.75, metalness: 0.4 });
const cBody = new THREE.Mesh(new THREE.ConeGeometry(0.32, 1.05, 8), cMat); cBody.rotation.x = Math.PI / 2;
const cHead = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 8), cMat); cHead.position.set(0, 0.14, 0.55);
const cBeak = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.35, 6), dHornMat); cBeak.rotation.x = Math.PI / 2; cBeak.position.set(0, 0.12, 0.85);
const cTail = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.05, 0.5), cMat); cTail.position.set(0, 0.05, -0.65);
const cWingL = new THREE.Group();
const cWingLMesh = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.05, 0.42), cMat); cWingLMesh.position.x = -0.58;
cWingL.add(cWingLMesh);
const cWingR = new THREE.Group();
const cWingRMesh = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.05, 0.42), cMat); cWingRMesh.position.x = 0.58;
cWingR.add(cWingRMesh);
crowGroup.add(cBody, cHead, cBeak, cTail, cWingL, cWingR);
crowGroup.visible = false;
scene.add(crowGroup);
let crowActive = false, crowAngle = 0, crowTimer = 15;

const burstCount = 120;
const burstGeo = new THREE.BufferGeometry();
const burstPos = new Float32Array(burstCount * 3);
const burstVel = [];
for (let i = 0; i < burstCount; i++) burstVel.push(new THREE.Vector3());
burstGeo.setAttribute("position", new THREE.BufferAttribute(burstPos, 3));
const burstPoints = new THREE.Points(burstGeo, new THREE.PointsMaterial({ color: 0xfde047, size: 0.35, transparent: true, opacity: 0 }));
scene.add(burstPoints);
let burstLife = 0;

function triggerAscensionBurst() {
  burstLife = 1.5;
  burstPoints.material.opacity = 1;
  for (let i = 0; i < burstCount; i++) {
    burstPos[i * 3] = (Math.random() - 0.5) * 2;
    burstPos[i * 3 + 1] = Math.random() * Math.min(towerTopY, 30);
    burstPos[i * 3 + 2] = (Math.random() - 0.5) * 2;
    burstVel[i].set((Math.random() - 0.5) * 18, 6 + Math.random() * 16, (Math.random() - 0.5) * 18);
  }
  burstGeo.attributes.position.needsUpdate = true;
}

// --- CONTRÔLES SOURIS, TEXTES FLOTTANTS & SCREEN SHAKE ---
const raycaster = new THREE.Raycaster(), pointer = new THREE.Vector2();
let isOrbiting = false, prevX = 0, camYaw = 0.5, zoomFactor = 1.0, smoothDist = 16, smoothTargetY = 3, timeLabel = "Jour";
let camShake = 0;
const floatingTexts = [];

function spawnFloatingText(worldPos, text, isCrit = false) {
  const c = document.createElement("canvas");
  c.width = 256; c.height = 64;
  const ctx = c.getContext("2d");
  ctx.font = isCrit ? "900 32px system-ui, sans-serif" : "800 26px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.strokeStyle = "#0f172a";
  ctx.lineWidth = 6;
  ctx.strokeText(text, 128, 44);
  ctx.fillStyle = isCrit ? "#38bdf8" : "#fde047";
  ctx.fillText(text, 128, 44);

  const tex = new THREE.CanvasTexture(c);
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
  sprite.position.copy(worldPos).add(new THREE.Vector3((Math.random() - 0.5) * 0.8, 0.6, (Math.random() - 0.5) * 0.8));
  sprite.scale.set(isCrit ? 3.6 : 2.6, isCrit ? 0.9 : 0.65, 1);
  scene.add(sprite);
  floatingTexts.push({ sprite, tex, life: 0.95, vy: isCrit ? 3.2 : 2.2 });
}

renderer.domElement.addEventListener("wheel", (e) => {
  e.preventDefault();
  zoomFactor = Math.max(0.5, Math.min(2.2, zoomFactor + e.deltaY * 0.001));
}, { passive: false });

renderer.domElement.addEventListener("contextmenu", (e) => e.preventDefault());
renderer.domElement.addEventListener("pointerdown", (e) => {
  if (e.button === 2) { isOrbiting = true; prevX = e.clientX; return; }
  if (e.button !== 0) return;

  applyHammerCursor(true);
  setTimeout(() => applyHammerCursor(false), 110);
  pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);

  if (dragonActive && raycaster.intersectObjects(dragonGroup.children, true).length > 0) {
    const dmg = 14 + state.hammerLevel * 12;
    spawnImpactSparks(dragonGroup.position, true);
    spawnFloatingText(dragonGroup.position, `-${dmg} PV !`, true);
    camShake = 0.25;
    playSound("crit");
    damageDragon(dmg);
    return;
  }
  if (crowActive && raycaster.intersectObjects(crowGroup.children, true).length > 0) {
    const bonus = Math.max(25, Math.floor((getGps() * 25 + getClickPower() * 15) * (1 + state.skills.beacon * 0.5)));
    state.gold += bonus;
    state.stats.crows += 1;
    state.ether += 1
    spawnImpactSparks(crowGroup.position, true);
    spawnFloatingText(crowGroup.position, `+${fmt(bonus)} Or !`, true);
    camShake = 0.2;
    playSound("crow");
    crowActive = false;
    crowGroup.visible = false;
    crowTimer = 22 + Math.random() * 15;
    checkTrophies();
    showToast(`Corbeau intercepté : +${fmt(bonus)} Or !`);
    updateHUD(timeLabel);
    return;
  }
  const hits = raycaster.intersectObjects(towerGroup.children, true);
  if (hits.length > 0) {
    const h = HAMMERS[Math.min(state.hammerLevel, 3)], crit = Math.random() < h.crit;
    const gain = getClickPower() * (crit ? (state.hammerLevel >= 2 ? 5 : 4) : 1);
    state.gold += gain;
    state.stats.clicks += 1;
        if (!registerHammerHit()) return;
    towerPulse = crit ? 1.11 : 1.055;
    camShake = crit ? 0.28 : 0.08;
    spawnImpactSparks(hits[0].point, crit);
    spawnFloatingText(hits[0].point, crit ? `CRITIQUE +${fmt(gain)} !` : `+${fmt(gain)}`, crit);
    playSound(crit ? "crit" : "hammer");
    checkTrophies();
    updateHUD(timeLabel);
  }
});

window.addEventListener("pointermove", (e) => { if (isOrbiting) { camYaw -= (e.clientX - prevX) * 0.008; prevX = e.clientX; } });
window.addEventListener("pointerup", (e) => { if (e.button === 2) isOrbiting = false; });
window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

const callbacks = {
  onHammerUpgrade: () => { applyHammerCursor(false); camShake = 0.25; },
  onTowerChange: (pulse) => {
    rebuildTower3D(pulse);
    if (pulse) { camShake = 0.2; spawnImpactSparks(new THREE.Vector3(0, towerTopY - 1.5, 0), true); }
  },
  onAscend: () => { triggerAscensionBurst(); camShake = 0.5; },
  onFrenzyStart: () => { triggerAscensionBurst(); camShake = 0.35; },
  onCastMeteor: () => { castMeteorRain(); camShake = 0.45; }
};

initUI(callbacks);
rebuildTower3D(false);
renderShop(callbacks);
updateHUD(timeLabel);

// --- BOUCLE D'ANIMATION ---
let lastTime = performance.now(), cycleAngle = 0.8;
const daySky = new THREE.Color(0x60a5fa), duskSky = new THREE.Color(0xfb923c), nightSky = new THREE.Color(0x090d1f), workSky = new THREE.Color();
const daySea = new THREE.Color(0x0284c7), duskSea = new THREE.Color(0xc2410c), nightSea = new THREE.Color(0x082f49), workSea = new THREE.Color();

function animate(now) {
  requestAnimationFrame(animate);
  const dt = Math.min(0.1, (now - lastTime) / 1000);
  lastTime = now;

  tickSpells(dt);
  state.gold += getGps() * dt;
  cycleAngle += dt * 0.07;
  const sunH = Math.sin(cycleAngle);
  sunOrb.position.set(Math.cos(cycleAngle) * 55, sunH * 55, -22);
  moonOrb.position.set(-Math.cos(cycleAngle) * 55, -sunH * 55, -22);
  sunLight.position.copy(sunOrb.position);
  moonLight.position.copy(moonOrb.position);

  if (sunH > 0.25) { workSky.copy(daySky); workSea.copy(daySea); timeLabel = "Jour"; }
  else if (sunH > -0.25) {
    const t = (sunH + 0.25) / 0.5;
    const blend = t < 0.5 ? t * 2 : (1 - t) * 2;
    workSky.copy(nightSky).lerp(duskSky, blend);
    workSea.copy(nightSea).lerp(duskSea, blend);
    timeLabel = sunH >= 0 ? "Crépuscule" : "Aube";
  } else { workSky.copy(nightSky); workSea.copy(nightSea); timeLabel = "Nuit"; }

  scene.background = workSky;
  scene.fog = new THREE.FogExp2(workSky.getHex(), 0.0055);
  oceanMat.color.copy(workSea);
  sunLight.intensity = Math.max(0, sunH) * 2.5;
  ambientLight.intensity = 0.5 + Math.max(0, sunH) * 0.7;

  // Vagues douces sur l'océan
  const posAttr = oceanGeo.attributes.position;
  const tWave = now * 0.0018;
  for (let i = 0; i < posAttr.count; i++) {
    const vx = posAttr.getX(i), vz = posAttr.getZ(i);
    if (vx * vx + vz * vz > 240) {
      posAttr.setY(i, Math.sin(vx * 0.14 + tWave) * 0.28 + Math.cos(vz * 0.14 + tWave * 0.8) * 0.28);
    }
  }
  posAttr.needsUpdate = true;

  const nightGlow = Math.max(0, Math.min(1, (-sunH + 0.2) * 1.4));
  windowMat.emissiveIntensity = nightGlow * 1.45;
  windowMat.color.setHex(nightGlow > 0.3 ? 0xfef08a : 0x1e293b);
  starMat.opacity = nightGlow * 0.9;
  fireflyMat.opacity = nightGlow * 0.85;
  torchLight.intensity = 5 + nightGlow * 9 + Math.sin(now * 0.025) * 1.5;
  beaconLight.intensity = spells.frenzyTimer > 0 ? 30 + Math.sin(now * 0.03) * 8 : 16;

  torchFlames.forEach((tf) => {
    const s = 0.85 + Math.sin(now * 0.02 + tf.offset) * 0.25;
    tf.mesh.scale.set(s, s * 1.3, s);
  });

  if (crystalMesh) crystalMesh.rotation.y += dt * (spells.frenzyTimer > 0 ? 5.0 : 1.4);

  if (nightGlow > 0.05) {
    for (let i = 0; i < fireflyCount; i++) {
      const fb = fireflyBase[i];
      fb.a += dt * 0.25;
      fireflyPos[i * 3] = Math.cos(fb.a) * fb.rad;
      fireflyPos[i * 3 + 1] = fb.y + Math.sin(now * 0.003 + fb.phase) * 0.4;
      fireflyPos[i * 3 + 2] = Math.sin(fb.a) * fb.rad;
    }
    fireflyGeo.attributes.position.needsUpdate = true;
  }

  clouds.forEach((c) => {
    c.ang += c.speed * dt;
    c.mesh.position.set(Math.cos(c.ang) * c.rad, c.baseY + Math.sin(now * 0.001 + c.ang) * 0.5, Math.sin(c.ang) * c.rad);
    c.mesh.lookAt(0, c.baseY, 0);
  });
  banners.forEach((b) => { b.mesh.rotation.x = Math.sin(now * 0.004 + b.offset) * 0.16; });

  npcs.forEach((n) => {
    n.a += n.s * dt;
    n.mesh.position.set(Math.cos(n.a) * n.r, Math.abs(Math.sin(now * 0.008 + n.bob)) * 0.08, Math.sin(n.a) * n.r);
    n.mesh.rotation.y = -n.a + (n.s > 0 ? 0 : Math.PI);
  });

  updateHUD(timeLabel);

  towerPulse += (1 - towerPulse) * 0.18;
  towerGroup.scale.set(towerPulse, 1 + (towerPulse - 1) * 0.45, towerPulse);

  // Caméra + Tremblement d'impact (Screen Shake)
  camShake = Math.max(0, camShake - dt * 1.4);
  const shakeX = (Math.random() - 0.5) * camShake;
  const shakeY = (Math.random() - 0.5) * camShake;

  const baseDist = Math.min(82, 14 + towerTopY * 0.72) * zoomFactor;
  smoothTargetY += (Math.min(towerTopY * 0.48, 44) - smoothTargetY) * 0.05;
  smoothDist += (baseDist - smoothDist) * 0.08;
  camera.position.set(Math.sin(camYaw) * smoothDist + shakeX, smoothTargetY + smoothDist * 0.32 + shakeY, Math.cos(camYaw) * smoothDist);
  camera.lookAt(shakeX * 0.5, smoothTargetY + shakeY * 0.5, 0);

  // Textes flottants (+Or, Critique, Dégâts)
  for (let i = floatingTexts.length - 1; i >= 0; i--) {
    const ft = floatingTexts[i];
    ft.life -= dt;
    ft.sprite.position.y += ft.vy * dt;
    ft.sprite.material.opacity = Math.max(0, ft.life / 0.95);
    if (ft.life <= 0) {
      scene.remove(ft.sprite);
      ft.tex.dispose();
      ft.sprite.material.dispose();
      floatingTexts.splice(i, 1);
    }
  }

  for (let i = sparks.length - 1; i >= 0; i--) {
    const s = sparks[i];
    s.life -= dt;
    s.vel.y -= 16 * dt;
    s.mesh.position.addScaledVector(s.vel, dt);
    s.mesh.scale.setScalar(Math.max(0, s.life / 0.45));
    if (s.life <= 0) { scene.remove(s.mesh); sparks.splice(i, 1); }
  }

  for (let i = arrows.length - 1; i >= 0; i--) {
    const a = arrows[i];
    a.progress += dt * 3.2;
    a.mesh.position.lerpVectors(a.start, a.target, Math.min(1, a.progress));
    if (a.progress >= 1) { scene.remove(a.mesh); arrows.splice(i, 1); }
  }

  for (let i = meteors.length - 1; i >= 0; i--) {
    const m = meteors[i];
    m.progress += dt * 1.9;
    if (m.progress >= 0) {
      m.mesh.position.lerpVectors(m.start, m.dest, Math.min(1, m.progress));
      m.mesh.rotation.x += dt * 8;
      if (Math.random() < 0.5) spawnImpactSparks(m.mesh.position, false);
    }
    if (m.progress >= 1) {
      spawnImpactSparks(m.dest, true);
      scene.remove(m.mesh);
      meteors.splice(i, 1);
    }
  }

    if (!dragonActive) { if ((dragonTimer -= dt) <= 0) spawnDragon(); }
  else {
    dragonAngle += dt * 0.65;
    const dR = Math.min(14, 7.5 + towerTopY * 0.1), dH = Math.min(towerTopY * 0.55 + 3, 24) + Math.sin(dragonAngle * 2) * 1.4;
    dragonGroup.position.set(Math.cos(dragonAngle) * dR, dH, Math.sin(dragonAngle) * dR);
    dragonGroup.rotation.y = -dragonAngle;
    dWingL.rotation.z = Math.sin(now * 0.012) * 0.45;
    dWingR.rotation.z = -Math.sin(now * 0.012) * 0.45;
    dragonTailSegments.forEach((seg, idx) => { seg.rotation.y = Math.sin(now * 0.008 - idx * 0.6) * 0.25; });

    if ((breathCd -= dt) <= 0) {
      breathCd = 0.08;
      const mouthWorld = new THREE.Vector3(0, 0.6, 2.5).applyMatrix4(dragonGroup.matrixWorld);
      const toTower = new THREE.Vector3(0, dH - 1, 0).sub(mouthWorld).normalize().multiplyScalar(11);
      const fm = new THREE.Mesh(sparkGeo, meteorMat);
      fm.position.copy(mouthWorld);
      scene.add(fm);
      sparks.push({ mesh: fm, vel: toTower, life: 0.38 });
    }

        if ((guardCd -= dt) <= 0 && (guardMeshes.length > 0 || (state.items[3]?.count || 0) > 0)) {
      guardCd = 0.7;
      const catCount = Math.min(8, state.items[3]?.count || 0);
      const runeMult = 1 + getEnchantLevel("runeGuard") * 0.5;
      if (guardMeshes.length > 0) {
        const sh = guardMeshes[Math.floor(Math.random() * guardMeshes.length)];
        const start = sh.position.clone().add(new THREE.Vector3(0, 0.8, 0));
        const m = new THREE.Mesh(arrowGeo, arrowMat);
        m.position.copy(start); m.lookAt(dragonGroup.position); scene.add(m);
        arrows.push({ mesh: m, start, target: dragonGroup.position.clone(), progress: 0 });
        playSound("arrow");
        damageDragon(guardMeshes.length * 2.5 * runeMult);
      }
      if (catCount > 0) {
        const bStart = new THREE.Vector3((Math.random() - 0.5) * 6, 1.2, (Math.random() - 0.5) * 6);
        const bm = new THREE.Mesh(meteorGeo, meteorMat);
        bm.scale.setScalar(0.5); bm.position.copy(bStart); scene.add(bm);
        arrows.push({ mesh: bm, start: bStart, target: dragonGroup.position.clone(), progress: 0 });
        damageDragon(catCount * 14 * runeMult);
      }
    }
  }


  if (!crowActive) {
    if ((crowTimer -= dt) <= 0) {
      crowActive = true;
      crowAngle = 0;
      crowGroup.visible = true;
      showToast("Un Corbeau Doré survole la tour ! Clique dessus !");
    }
  } else {
    crowAngle += dt * 0.85;
    const oR = Math.min(18, 6.5 + towerTopY * 0.14), fY = Math.min(towerTopY * 0.75, 28) + Math.sin(crowAngle * 3) * 1.2;
    crowGroup.position.set(Math.cos(crowAngle) * oR, fY, Math.sin(crowAngle) * oR);
    crowGroup.rotation.y = -crowAngle;
    cWingL.rotation.z = Math.sin(now * 0.018) * 0.55;
    cWingR.rotation.z = -Math.sin(now * 0.018) * 0.55;
    if (crowAngle > Math.PI * 4) { crowActive = false; crowGroup.visible = false; crowTimer = 25; }
  }

  if (burstLife > 0) {
    burstLife -= dt;
    burstPoints.material.opacity = Math.max(0, burstLife / 1.5);
    for (let i = 0; i < burstCount; i++) {
      burstPos[i * 3] += burstVel[i].x * dt;
      burstPos[i * 3 + 1] += burstVel[i].y * dt;
      burstPos[i * 3 + 2] += burstVel[i].z * dt;
    }
    burstGeo.attributes.position.needsUpdate = true;
  }

  renderer.render(scene, camera);
}

requestAnimationFrame(animate);
setInterval(saveGame, 5000);
