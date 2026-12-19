import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";
import {
  state, runtime, HAMMERS, saveGame, playSound, currentEra, getTotalFloors,
  getCount, getGps, getClickPower, getCritChance, getCritMult, getGuardDps,
  getDragonClickDmg, getEventLootMult, getDragonLootMult, getMaxShield,
  addGold, chargeFever, activateFever, registerComboHit, tickTimers,
  checkAchievements, handleOfflineProgress, fmt, showToast, flashScreen,
  spawnFloatingText, initUI, renderShop, renderUpgrades, updateHUD
} from "./game.js?v=3";

// ============================================================
// SCÈNE, CAMÉRA & RENDU CINÉMATIQUE (ACES + OMBRES DOUCES)
// ============================================================
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.1, 1000);

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

// Curseur marteau SVG dynamique
function applyHammerCursor(swing = false) {
  const h = HAMMERS[Math.min(state.hammerLevel, HAMMERS.length - 1)];
  const rot = swing ? -42 : 0;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32"><g transform="rotate(${rot} 22 26)"><rect x="19" y="11" width="4" height="17" rx="1.5" fill="#78350f" stroke="#292524" stroke-width="1.2"/><rect x="8" y="4" width="17" height="9" rx="2.5" fill="${h.head}" stroke="${h.stroke}" stroke-width="1.6"/><rect x="10" y="6" width="13" height="2" rx="1" fill="#ffffff" fill-opacity="0.35"/></g></svg>`;
  renderer.domElement.style.cursor = `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}") 10 8, pointer`;
}
applyHammerCursor(false);

function projectToScreen(vec3) {
  const v = vec3.clone().project(camera);
  return {
    x: (v.x * 0.5 + 0.5) * window.innerWidth,
    y: (-v.y * 0.5 + 0.5) * window.innerHeight
  };
}

// ============================================================
// TEXTURES PROCÉDURALES (PIERRE & TUILES) — ZÉRO FICHIER EXTERNE
// ============================================================
function createStoneTexture() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#c8ccd4";
  ctx.fillRect(0, 0, 256, 256);

  const rows = 8;
  const rh = 256 / rows;
  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * 32;
    const cols = 4;
    const cw = 256 / cols;
    for (let k = -1; k <= cols; k++) {
      const shade = 195 + Math.floor(Math.random() * 48);
      ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
      ctx.fillRect(k * cw + offset + 2, r * rh + 2, cw - 4, rh - 4);
      // Légères marques de taille
      ctx.fillStyle = `rgba(0,0,0,${0.03 + Math.random() * 0.05})`;
      ctx.fillRect(k * cw + offset + 4, r * rh + 6 + Math.random() * 14, cw - 12, 3);
    }
    ctx.fillStyle = "rgba(30,36,48,0.45)";
    ctx.fillRect(0, r * rh, 256, 2);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createRoofTexture() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#d8d8d8";
  ctx.fillRect(0, 0, 256, 256);
  const rows = 10, cols = 8;
  const rh = 256 / rows, cw = 256 / cols;
  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * (cw / 2);
    for (let k = -1; k <= cols; k++) {
      const shade = 185 + Math.floor(Math.random() * 55);
      ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
      ctx.beginPath();
      ctx.roundRect(k * cw + off + 1, r * rh, cw - 2, rh + 2, [0, 0, 8, 8]);
      ctx.fill();
      ctx.strokeStyle = "rgba(0,0,0,0.28)";
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const stoneTex = createStoneTexture();
const roofTex = createRoofTexture();

// ============================================================
// SKY DOME DÉGRADÉ (SHADER GLSL) + LUMIÈRES
// ============================================================
const skyUniforms = {
  uTopColor: { value: new THREE.Color(0x1d4ed8) },
  uMidColor: { value: new THREE.Color(0x60a5fa) },
  uHorizonColor: { value: new THREE.Color(0xfef3c7) },
  uSunDir: { value: new THREE.Vector3(0.4, 0.5, -0.5).normalize() },
  uSunColor: { value: new THREE.Color(0xfffbeb) },
  uSunPower: { value: 1.0 }
};

const skyMat = new THREE.ShaderMaterial({
  side: THREE.BackSide,
  depthWrite: false,
  uniforms: skyUniforms,
  vertexShader: `
    varying vec3 vWorldPos;
    void main() {
      vec4 wp = modelMatrix * vec4(position, 1.0);
      vWorldPos = wp.xyz;
      gl_Position = projectionMatrix * viewMatrix * wp;
    }
  `,
  fragmentShader: `
    uniform vec3 uTopColor;
    uniform vec3 uMidColor;
    uniform vec3 uHorizonColor;
    uniform vec3 uSunDir;
    uniform vec3 uSunColor;
    uniform float uSunPower;
    varying vec3 vWorldPos;
    void main() {
      vec3 dir = normalize(vWorldPos);
      float h = clamp(dir.y, 0.0, 1.0);
      vec3 col = mix(uHorizonColor, uMidColor, smoothstep(0.0, 0.28, h));
      col = mix(col, uTopColor, smoothstep(0.24, 0.92, h));
      float sunAmt = max(dot(dir, normalize(uSunDir)), 0.0);
      col += uSunColor * pow(sunAmt, 14.0) * 0.42 * uSunPower;
      col += uSunColor * pow(sunAmt, 180.0) * 1.1 * uSunPower;
      gl_FragColor = vec4(col, 1.0);
    }
  `
});
const skyDome = new THREE.Mesh(new THREE.SphereGeometry(320, 32, 20), skyMat);
scene.add(skyDome);

// Lumières (Hémisphérique + Soleil à ombres douces + Rim + Phare + Braseros)
const hemiLight = new THREE.HemisphereLight(0xbae6fd, 0x1e3a2f, 0.85);
const sunLight = new THREE.DirectionalLight(0xfff4d6, 2.15);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(2048, 2048);
sunLight.shadow.camera.near = 5;
sunLight.shadow.camera.far = 160;
const sc = 36;
sunLight.shadow.camera.left = -sc;
sunLight.shadow.camera.right = sc;
sunLight.shadow.camera.top = sc + 20;
sunLight.shadow.camera.bottom = -sc;
sunLight.shadow.bias = -0.0005;

const rimLight = new THREE.DirectionalLight(0x7dd3fc, 0.65);
rimLight.position.set(-25, 18, -28);
const moonLight = new THREE.DirectionalLight(0x93c5fd, 0.45);
const beaconLight = new THREE.PointLight(0xfbbf24, 22, 48, 1.5);
const feverLight = new THREE.PointLight(0xfde047, 0, 50, 1.4);
const doorTorchL = new THREE.PointLight(0xf97316, 4.5, 11, 1.6);
doorTorchL.position.set(-1.35, 1.4, 3.35);
const doorTorchR = new THREE.PointLight(0xf97316, 4.5, 11, 1.6);
doorTorchR.position.set(1.35, 1.4, 3.35);
scene.add(hemiLight, sunLight, rimLight, moonLight, beaconLight, feverLight, doorTorchL, doorTorchR);

const moonOrb = new THREE.Mesh(
  new THREE.SphereGeometry(3.2, 20, 20),
  new THREE.MeshBasicMaterial({ color: 0xe2e8f0 })
);
scene.add(moonOrb);

// Étoiles nocturnes
const starCount = 420;
const starGeo = new THREE.BufferGeometry();
const starPos = new Float32Array(starCount * 3);
for (let i = 0; i < starCount; i++) {
  const r = 160 + Math.random() * 110;
  const theta = Math.random() * Math.PI * 2;
  const phi = Math.random() * Math.PI * 0.45;
  starPos[i * 3] = Math.cos(theta) * Math.sin(phi) * r;
  starPos[i * 3 + 1] = Math.cos(phi) * r + 10;
  starPos[i * 3 + 2] = Math.sin(theta) * Math.sin(phi) * r;
}
starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
const starMat = new THREE.PointsMaterial({ color: 0xf8fafc, size: 1.05, transparent: true, opacity: 0, depthWrite: false });
scene.add(new THREE.Points(starGeo, starMat));

// ============================================================
// OCÉAN INFINI ANIMÉ + ÉCUME DE RIVAGE
// ============================================================
const seaGeo = new THREE.PlaneGeometry(520, 520, 58, 58);
seaGeo.rotateX(-Math.PI / 2);
const seaBaseY = new Float32Array(seaGeo.attributes.position.count);
for (let i = 0; i < seaGeo.attributes.position.count; i++) {
  seaBaseY[i] = seaGeo.attributes.position.getY(i);
}
const seaMat = new THREE.MeshStandardMaterial({
  color: 0x0c4a6e,
  emissive: 0x082f49,
  emissiveIntensity: 0.25,
  roughness: 0.22,
  metalness: 0.35,
  flatShading: true
});
const ocean = new THREE.Mesh(seaGeo, seaMat);
ocean.position.y = -2.2;
ocean.receiveShadow = true;
scene.add(ocean);

// Anneaux d'écume discrets autour de l'île
const foamRing1 = new THREE.Mesh(
  new THREE.RingGeometry(10.6, 11.4, 48),
  new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.42, side: THREE.DoubleSide })
);
foamRing1.rotation.x = -Math.PI / 2;
foamRing1.position.y = -2.02;
const foamRing2 = new THREE.Mesh(
  new THREE.RingGeometry(11.9, 12.35, 48),
  new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.22, side: THREE.DoubleSide })
);
foamRing2.rotation.x = -Math.PI / 2;
foamRing2.position.y = -2.03;
scene.add(foamRing1, foamRing2);

// ============================================================
// ÎLE ROCHEUSE SCULPTÉE, COUR PAVÉE, SAPINS & BRASEROS
// ============================================================
function jitterGeometry(geo, amount, yScale = 1) {
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const seed = Math.sin(x * 3.1 + y * 5.7 + z * 2.3) * 0.5 + Math.cos(x * 1.9 - z * 4.1) * 0.5;
    pos.setX(i, x + seed * amount);
    pos.setZ(i, z + seed * amount);
    pos.setY(i, y * yScale);
  }
  geo.computeVertexNormals();
  return geo;
}

// Falaise rocheuse sortant de la mer
const cliffGeo = jitterGeometry(new THREE.CylinderGeometry(9.6, 12.2, 4.4, 24, 3), 0.42);
const cliff = new THREE.Mesh(
  cliffGeo,
  new THREE.MeshStandardMaterial({ color: 0x57534e, roughness: 0.92, flatShading: true })
);
cliff.position.y = -2.1;
cliff.receiveShadow = true;
cliff.castShadow = true;
scene.add(cliff);

// Plateau herbeux naturel (vert sauge/émeraude élégant)
const grassGeo = jitterGeometry(new THREE.CylinderGeometry(9.1, 9.7, 0.95, 28, 1), 0.25);
const grassTop = new THREE.Mesh(
  grassGeo,
  new THREE.MeshStandardMaterial({ color: 0x3b7a4f, roughness: 0.88, flatShading: true })
);
grassTop.position.y = -0.22;
grassTop.receiveShadow = true;
grassTop.castShadow = true;
scene.add(grassTop);

// Cour pavée circulaire + rempart crénelé
const courtyard = new THREE.Mesh(
  new THREE.CylinderGeometry(5.9, 6.2, 0.22, 32),
  new THREE.MeshStandardMaterial({ map: stoneTex, color: 0x94a3b8, roughness: 0.88 })
);
courtyard.position.y = 0.22;
courtyard.receiveShadow = true;
scene.add(courtyard);

const wallMat = new THREE.MeshStandardMaterial({ map: stoneTex, color: 0x64748b, roughness: 0.82 });
const wallRing = new THREE.Mesh(new THREE.CylinderGeometry(5.85, 6.0, 0.72, 32, 1, true), wallMat);
wallRing.position.y = 0.62;
const wallCap = new THREE.Mesh(new THREE.TorusGeometry(5.88, 0.2, 8, 36), wallMat);
wallCap.rotation.x = Math.PI / 2;
wallCap.position.y = 0.92;
wallRing.castShadow = true; wallRing.receiveShadow = true;
wallCap.castShadow = true; wallCap.receiveShadow = true;
scene.add(wallRing, wallCap);

// Merlons du rempart (avec ouverture devant la porte)
for (let i = 0; i < 16; i++) {
  const ang = (i / 16) * Math.PI * 2;
  if (Math.abs(Math.sin(ang)) < 0.28 && Math.cos(ang) > 0.8) continue;
  const merlon = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.55, 0.42), wallMat);
  merlon.position.set(Math.sin(ang) * 5.88, 1.18, Math.cos(ang) * 5.88);
  merlon.rotation.y = ang;
  merlon.castShadow = true;
  merlon.receiveShadow = true;
  scene.add(merlon);
}

// Escalier / chemin dallé
for (let i = 0; i < 5; i++) {
  const step = new THREE.Mesh(
    new THREE.BoxGeometry(1.5 - i * 0.06, 0.14, 0.72),
    new THREE.MeshStandardMaterial({ map: stoneTex, color: 0xa8a29e, roughness: 0.86 })
  );
  step.position.set(0, 0.28 - i * 0.025, 2.75 + i * 0.88);
  step.receiveShadow = true;
  scene.add(step);
}

// Braseros flamboyants de chaque côté de la porte
const brazierFlames = [];
[-1.35, 1.35].forEach(bx => {
  const stand = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.28, 0.95, 8),
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.7, metalness: 0.3 })
  );
  stand.position.set(bx, 0.72, 3.35);
  stand.castShadow = true;
  const bowl = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.18, 0.22, 8),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.7, roughness: 0.4 })
  );
  bowl.position.set(bx, 1.24, 3.35);
  const flame = new THREE.Mesh(
    new THREE.ConeGeometry(0.19, 0.52, 6),
    new THREE.MeshBasicMaterial({ color: 0xfb923c })
  );
  flame.position.set(bx, 1.56, 3.35);
  scene.add(stand, bowl, flame);
  brazierFlames.push(flame);
});

// Rochers côtiers semi-immergés
const rockMat = new THREE.MeshStandardMaterial({ color: 0x57534e, roughness: 0.92, flatShading: true });
for (let i = 0; i < 14; i++) {
  const ang = (i / 14) * Math.PI * 2 + Math.random() * 0.2;
  const dist = 10.1 + Math.random() * 1.6;
  const sz = 0.65 + Math.random() * 1.05;
  const r = new THREE.Mesh(new THREE.DodecahedronGeometry(sz, 0), rockMat);
  r.position.set(Math.cos(ang) * dist, -1.75 + Math.random() * 0.55, Math.sin(ang) * dist);
  r.rotation.set(Math.random(), Math.random(), Math.random());
  r.scale.set(1.2, 0.7, 1.0);
  r.castShadow = true;
  r.receiveShadow = true;
  scene.add(r);
}

// Sapins stylisés multi-étages (couleurs forestières variées)
const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.95, flatShading: true });
const foliagePalette = [0x1b4d3e, 0x225c42, 0x2d6a4f, 0x1e5645];
const treeSpots = [
  [-7.2, 2.2, 1.05], [-6.1, 4.9, 0.9], [-7.9, -1.2, 0.85], [-6.8, -3.9, 1.15],
  [-4.4, -6.5, 0.95], [-1.2, -7.6, 1.1], [2.4, -7.3, 0.88], [5.8, -5.2, 1.2],
  [7.4, -1.5, 0.95], [7.2, 2.8, 1.05], [5.1, 5.6, 0.85], [-3.2, 6.8, 0.78]
];
treeSpots.forEach(([x, z, s], idx) => {
  const tree = new THREE.Group();
  const lMat = new THREE.MeshStandardMaterial({
    color: foliagePalette[idx % foliagePalette.length],
    roughness: 0.88,
    flatShading: true
  });
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.11 * s, 0.18 * s, 0.85 * s, 6), trunkMat);
  trunk.position.y = 0.42 * s;
  trunk.castShadow = true;
  const c1 = new THREE.Mesh(new THREE.ConeGeometry(0.9 * s, 1.5 * s, 7), lMat);
  c1.position.y = 1.3 * s;
  c1.castShadow = true; c1.receiveShadow = true;
  const c2 = new THREE.Mesh(new THREE.ConeGeometry(0.68 * s, 1.25 * s, 7), lMat);
  c2.position.y = 2.15 * s;
  c2.castShadow = true; c2.receiveShadow = true;
  const c3 = new THREE.Mesh(new THREE.ConeGeometry(0.45 * s, 1.0 * s, 7), lMat);
  c3.position.y = 2.85 * s;
  c3.castShadow = true;
  tree.add(trunk, c1, c2, c3);
  tree.position.set(x, 0.22, z);
  tree.rotation.set((Math.random() - 0.5) * 0.06, Math.random() * Math.PI * 2, (Math.random() - 0.5) * 0.06);
  scene.add(tree);
});

// Cristaux magiques près de la falaise (colorés par l'Ère)
const crystalDecoMat = new THREE.MeshStandardMaterial({
  color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.55, roughness: 0.15, metalness: 0.25, flatShading: true
});
[[-4.8, 5.4], [4.9, 5.1], [-5.2, -5.2], [4.5, -5.9]].forEach(([x, z]) => {
  const cluster = new THREE.Group();
  for (let k = 0; k < 3; k++) {
    const sh = new THREE.Mesh(new THREE.OctahedronGeometry(0.24 - k * 0.04, 0), crystalDecoMat);
    sh.scale.set(0.7, 1.7 + k * 0.25, 0.7);
    sh.position.set((k - 1) * 0.2, 0.35, (k % 2) * 0.12);
    sh.rotation.z = (k - 1) * 0.25;
    cluster.add(sh);
  }
  cluster.position.set(x, 0.25, z);
  scene.add(cluster);
});

// Nuages blancs lumineux en nappes
const clouds = [];
const cloudMat = new THREE.MeshStandardMaterial({
  color: 0xffffff, roughness: 0.96, transparent: true, opacity: 0.86, flatShading: true
});
for (let i = 0; i < 9; i++) {
  const g = new THREE.Group();
  const puffs = 4 + (i % 2);
  for (let p = 0; p < puffs; p++) {
    const rad = 1.6 + Math.sin((p / (puffs - 1)) * Math.PI) * 1.4;
    const m = new THREE.Mesh(new THREE.IcosahedronGeometry(rad, 1), cloudMat);
    m.position.set((p - puffs / 2) * 1.85, (Math.random() - 0.5) * 0.5, (Math.random() - 0.5) * 0.9);
    m.scale.set(1.35, 0.48, 0.85);
    g.add(m);
  }
  scene.add(g);
  clouds.push({
    mesh: g,
    angle: (i / 9) * Math.PI * 2,
    radius: 32 + Math.random() * 28,
    height: 16 + Math.random() * 24,
    speed: 0.018 + Math.random() * 0.022
  });
}

// Lucioles / poussière dorée ambiante
const moteCount = 65;
const moteGeo = new THREE.BufferGeometry();
const motePos = new Float32Array(moteCount * 3);
const motePhases = [];
for (let i = 0; i < moteCount; i++) {
  const a = Math.random() * Math.PI * 2;
  const r = 3.5 + Math.random() * 7.5;
  motePos[i * 3] = Math.cos(a) * r;
  motePos[i * 3 + 1] = 0.8 + Math.random() * 14;
  motePos[i * 3 + 2] = Math.sin(a) * r;
  motePhases.push({ a, r, y: motePos[i * 3 + 1], sp: 0.25 + Math.random() * 0.4, off: Math.random() * 10 });
}
moteGeo.setAttribute("position", new THREE.BufferAttribute(motePos, 3));
const moteMat = new THREE.PointsMaterial({ color: 0xfde047, size: 0.22, transparent: true, opacity: 0.72, depthWrite: false });
scene.add(new THREE.Points(moteGeo, moteMat));

// Aura au sol (Fièvre / Pacte)
const groundAura = new THREE.Mesh(
  new THREE.RingGeometry(3.2, 4.3, 48),
  new THREE.MeshBasicMaterial({ color: 0xfbbf24, side: THREE.DoubleSide, transparent: true, opacity: 0, depthWrite: false })
);
groundAura.rotation.x = -Math.PI / 2;
groundAura.position.y = 0.36;
scene.add(groundAura);

// ============================================================
// VILLAGEOIS, GARDES & MAGES
// ============================================================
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

  const vCount = Math.min(18, 2 + getCount(state, "mason"));
  const gCount = Math.min(12, getCount(state, "turret"));
  const mCount = Math.min(6, getCount(state, "bastion"));
  const colors = [0x38bdf8, 0xea580c, 0x9333ea, 0x16a34a, 0xca8a04, 0xdb2777];

  for (let i = 0; i < vCount; i++) {
    const g = new THREE.Group();
    const cloak = new THREE.Mesh(
      new THREE.ConeGeometry(0.2, 0.56, 7),
      new THREE.MeshStandardMaterial({ color: colors[i % colors.length], roughness: 0.85, flatShading: true })
    );
    cloak.position.y = 0.28;
    cloak.castShadow = true;
    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.12, 8, 8),
      new THREE.MeshStandardMaterial({ color: 0xfed7aa, roughness: 0.75 })
    );
    head.position.y = 0.65;
    g.add(cloak, head);
    npcGroup.add(g);
    npcs.push({ mesh: g, r: 6.55 + (i % 2) * 0.45, a: (i / vCount) * Math.PI * 2, s: (i % 2 === 0 ? 1 : -1) * 0.26, bob: i });
  }

  for (let i = 0; i < gCount; i++) {
    const g = new THREE.Group();
    const armor = new THREE.Mesh(
      new THREE.CylinderGeometry(0.15, 0.19, 0.62, 8),
      new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.78, roughness: 0.28 })
    );
    armor.position.y = 0.31;
    armor.castShadow = true;
    const helm = new THREE.Mesh(
      new THREE.SphereGeometry(0.14, 8, 8),
      new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.85, roughness: 0.22 })
    );
    helm.position.y = 0.72;
    const spear = new THREE.Mesh(
      new THREE.CylinderGeometry(0.022, 0.022, 1.25, 6),
      new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.6, roughness: 0.3 })
    );
    spear.position.set(0.22, 0.62, 0);
    g.add(armor, helm, spear);
    npcGroup.add(g);
    guardMeshes.push(g);
    npcs.push({ mesh: g, r: 4.95, a: (i / Math.max(1, gCount)) * Math.PI * 2, s: 0.34, bob: i * 0.8 });
  }

  for (let i = 0; i < mCount; i++) {
    const g = new THREE.Group();
    const robe = new THREE.Mesh(
      new THREE.ConeGeometry(0.22, 0.78, 8),
      new THREE.MeshStandardMaterial({ color: 0x6b21a8, emissive: 0x4c1d95, emissiveIntensity: 0.45, roughness: 0.7 })
    );
    robe.position.y = 0.39;
    robe.castShadow = true;
    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.13, 8, 8),
      new THREE.MeshStandardMaterial({ color: 0xc084fc, emissive: 0xa855f7, emissiveIntensity: 0.7 })
    );
    head.position.y = 0.84;
    g.add(robe, head);
    npcGroup.add(g);
    mageMeshes.push(g);
    guardMeshes.push(g);
    npcs.push({ mesh: g, r: 4.15, a: (i / Math.max(1, mCount)) * Math.PI * 2, s: -0.42, bob: i * 1.1 });
  }
}

// ============================================================
// TOUR D'OBSIDIENNE (TEXTURES, CONTREFORTS, MÂTS & HALOS)
// ============================================================
const towerGroup = new THREE.Group();
scene.add(towerGroup);
const orbiterGroup = new THREE.Group();
scene.add(orbiterGroup);
let towerTopY = 5;
let towerPulse = 1;
let topCrystal = null;
let runeRings = [];
let banners = [];
const windowMat = new THREE.MeshStandardMaterial({
  color: 0x1e293b, emissive: 0xfbbf24, emissiveIntensity: 0.15, roughness: 0.15, metalness: 0.5
});

function rebuildTower3D(withPulse = false) {
  if (withPulse) towerPulse = 1.055;
  const era = currentEra();
  beaconLight.color.setHex(era.glow);
  crystalDecoMat.color.setHex(era.accent);
  crystalDecoMat.emissive.setHex(era.glow);

  while (towerGroup.children.length) towerGroup.remove(towerGroup.children[0]);
  while (orbiterGroup.children.length) orbiterGroup.remove(orbiterGroup.children[0]);
  runeRings = [];
  banners = [];

  const stoneMat = new THREE.MeshStandardMaterial({
    map: stoneTex, color: era.stone, roughness: 0.76, metalness: 0.12
  });
  const roofMat = new THREE.MeshStandardMaterial({
    map: roofTex, color: era.roof, roughness: 0.52, metalness: 0.18
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: era.trim, emissive: era.glow, emissiveIntensity: 0.35, metalness: 0.65, roughness: 0.3
  });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.9 });
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.8, roughness: 0.35 });

  // Socle massif + 4 contreforts
  const baseH = 3.2;
  const baseMesh = new THREE.Mesh(new THREE.CylinderGeometry(2.25, 2.85, baseH, 12), stoneMat);
  baseMesh.position.y = baseH / 2 + 0.25;
  baseMesh.castShadow = true;
  baseMesh.receiveShadow = true;
  towerGroup.add(baseMesh);

  for (let b = 0; b < 4; b++) {
    const ang = b * Math.PI / 2 + Math.PI / 4;
    const buttress = new THREE.Mesh(new THREE.BoxGeometry(0.65, 2.9, 1.15), stoneMat);
    buttress.position.set(Math.sin(ang) * 2.35, 1.55, Math.cos(ang) * 2.35);
    buttress.rotation.y = ang;
    buttress.rotation.x = 0.14;
    buttress.castShadow = true;
    buttress.receiveShadow = true;
    towerGroup.add(buttress);
  }

  // Grande porte cintrée avec cadre en pierre
  const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.25, 1.85, 0.55), trimMat);
  doorFrame.position.set(0, 1.2, 2.42);
  const door = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.62, 0.62), woodMat);
  door.position.set(0, 1.1, 2.44);
  const arch = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.13, 8, 16, Math.PI), trimMat);
  arch.position.set(0, 1.9, 2.66);
  towerGroup.add(doorFrame, door, arch);

  // Étages
  let y = baseH + 0.25;
  const totalFloors = getTotalFloors();
  const floors = Math.min(totalFloors, 80);
  const turretCount = getCount(state, "turret");
  const bannerMat = new THREE.MeshStandardMaterial({
    color: era.roof, side: THREE.DoubleSide, roughness: 0.72
  });

  for (let i = 0; i < floors; i++) {
    const taper = Math.max(0.55, 1 - i * 0.0055);
    const h = 0.88;
    const r = 2.02 * taper;
    const fl = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.965, r, h, 12), stoneMat);
    fl.position.y = y + h / 2;
    fl.castShadow = true;
    fl.receiveShadow = true;
    towerGroup.add(fl);

    // Fenêtres avec rebords en pierre
    for (let w = 0; w < 4; w++) {
      const ang = (w * Math.PI) / 2 + (i % 2) * 0.4;
      const win = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.42, 0.12), windowMat);
      win.position.set(Math.sin(ang) * (r * 0.97), y + h * 0.52, Math.cos(ang) * (r * 0.97));
      win.rotation.y = ang;
      const sill = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.07, 0.22), trimMat);
      sill.position.set(Math.sin(ang) * (r * 0.99), y + h * 0.29, Math.cos(ang) * (r * 0.99));
      sill.rotation.y = ang;
      towerGroup.add(win, sill);
    }

    // Corniche tous les 3 étages
    if (i % 3 === 2) {
      const trim = new THREE.Mesh(new THREE.TorusGeometry(r * 1.03, 0.07, 8, 24), trimMat);
      trim.rotation.x = Math.PI / 2;
      trim.position.y = y + h;
      towerGroup.add(trim);
    }

    // Échauguettes latérales soignées
    if (i < turretCount * 2 && i % 4 === 1) {
      const side = (i % 8 === 1) ? 1 : -1;
      const corbel = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.5, 8), stoneMat);
      corbel.rotation.x = Math.PI;
      corbel.position.set(side * (r + 0.28), y - 0.15, 0);
      const tur = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 1.32, 10), stoneMat);
      tur.position.set(side * (r + 0.28), y + 0.72, 0);
      tur.castShadow = true;
      const mRoof = new THREE.Mesh(new THREE.ConeGeometry(0.46, 0.85, 10), roofMat);
      mRoof.position.set(side * (r + 0.28), y + 1.8, 0);
      mRoof.castShadow = true;
      towerGroup.add(corbel, tur, mRoof);
    }

    // Bannières propres montées sur un mât horizontal (jamais dans le mur !)
    if (i % 7 === 3) {
      const ang = ((i / 7) * 1.9 + 0.4) % (Math.PI * 2);
      const pivot = new THREE.Group();
      pivot.position.set(Math.sin(ang) * r, y + h * 0.75, Math.cos(ang) * r);
      pivot.rotation.y = ang;
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.92, 6), ironMat);
      pole.rotation.x = Math.PI / 2;
      pole.position.z = 0.46;
      const flag = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 1.05), bannerMat);
      flag.position.set(0, -0.52, 0.86);
      flag.rotation.y = Math.PI / 2;
      pivot.add(pole, flag);
      towerGroup.add(pivot);
      banners.push({ mesh: flag, phase: i });
    }

    y += h;
  }

  // Chemin de ronde + créneaux sous la toiture
  const topR = Math.max(1.12, 2.08 * Math.max(0.55, 1 - floors * 0.0055));
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(topR * 1.18, topR * 0.96, 0.65, 12), stoneMat);
  crown.position.y = y + 0.32;
  crown.castShadow = true;
  towerGroup.add(crown);
  for (let c = 0; c < 10; c++) {
    const a = (c / 10) * Math.PI * 2;
    const cm = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.38, 0.28), stoneMat);
    cm.position.set(Math.sin(a) * topR * 1.12, y + 0.72, Math.cos(a) * topR * 1.12);
    cm.rotation.y = a;
    towerGroup.add(cm);
  }

  // Flèche / Toiture élégante + cristal
  const roofH = 2.85;
  const roof = new THREE.Mesh(new THREE.ConeGeometry(topR * 1.24, roofH, 12), roofMat);
  roof.position.y = y + 0.6 + roofH / 2;
  roof.castShadow = true;
  const finial = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.12, 0.65, 8), trimMat);
  finial.position.y = y + 0.6 + roofH + 0.2;
  topCrystal = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.52, 0),
    new THREE.MeshStandardMaterial({
      color: era.accent, emissive: era.glow, emissiveIntensity: 1.15, roughness: 0.1, metalness: 0.2
    })
  );
  topCrystal.position.y = y + 0.6 + roofH + 1.05;
  towerGroup.add(roof, finial, topCrystal);

  // Halos runiques fins & bien écartés de la tour (ne coupent jamais les murs !)
  const ringCount = Math.min(2, Math.floor(getCount(state, "runecircle") / 2) + (state.era >= 1 ? 1 : 0));
  for (let i = 0; i < ringCount; i++) {
    const rr = new THREE.Mesh(
      new THREE.TorusGeometry(topR + 2.35 + i * 0.85, 0.04, 8, 56),
      new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? era.accent : era.glow,
        transparent: true,
        opacity: 0.52
      })
    );
    rr.position.y = Math.max(4.5, y * (0.58 + i * 0.22));
    rr.rotation.x = Math.PI / 2 + (i === 0 ? 0.12 : -0.15);
    orbiterGroup.add(rr);
    runeRings.push({ mesh: rr, speed: (i % 2 === 0 ? 1 : -1) * 0.38, phase: i * 1.5 });
  }

  // Satellites cristallins autour de la flèche
  const satCount = Math.min(5,
    (getCount(state, "observatory") > 0 ? 1 : 0) +
    (getCount(state, "skyforge") > 0 ? 2 : 0) +
    (getCount(state, "sanctuary") > 0 ? 2 : 0)
  );
  for (let i = 0; i < satCount; i++) {
    const sat = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.24, 0),
      new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0xfde047 : era.accent })
    );
    sat.userData = {
      isSat: true,
      angle: (i / Math.max(1, satCount)) * Math.PI * 2,
      r: topR + 2.3,
      y: y + 1.8 + (i % 2) * 0.8
    };
    orbiterGroup.add(sat);
  }

  towerTopY = y + 0.6 + roofH + 1.25;
  beaconLight.position.set(0, towerTopY + 1, 2.5);
  feverLight.position.set(0, towerTopY * 0.55, 5);
  rebuildNPCs();
}

// ============================================================
// PARTICULES, ONDES DE CHOC, FLÈCHES & BOULES DE FEU
// ============================================================
const sparks = [];
const shockwaves = [];
const arrows = [];
const fireballs = [];

const sparkGeo = new THREE.OctahedronGeometry(0.11, 0);
const arrowGeo = new THREE.CylinderGeometry(0.035, 0.035, 0.9, 6);
arrowGeo.rotateX(Math.PI / 2);
const arrowMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
const boltMat = new THREE.MeshBasicMaterial({ color: 0xc084fc });
const fireballGeo = new THREE.DodecahedronGeometry(0.56, 1);

function spawnImpactSparks(pt, color = 0xfbbf24, count = 10, power = 9) {
  const mat = new THREE.MeshBasicMaterial({ color });
  for (let i = 0; i < count; i++) {
    const m = new THREE.Mesh(sparkGeo, mat);
    m.position.copy(pt);
    scene.add(m);
    sparks.push({
      mesh: m,
      vel: new THREE.Vector3((Math.random() - 0.5) * power, 2.5 + Math.random() * power * 0.72, (Math.random() - 0.5) * power),
      life: 0.45 + Math.random() * 0.25,
      maxLife: 0.65
    });
  }
}

function spawnShockwave(pt, color = 0xfbbf24, maxScale = 4.2) {
  const m = new THREE.Mesh(
    new THREE.RingGeometry(0.35, 0.48, 32),
    new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide, transparent: true, opacity: 0.85, depthWrite: false })
  );
  m.position.copy(pt);
  m.lookAt(camera.position);
  scene.add(m);
  shockwaves.push({ mesh: m, life: 0.4, maxLife: 0.4, maxScale });
}

const burstCount = 150;
const burstGeo = new THREE.BufferGeometry();
const burstPos = new Float32Array(burstCount * 3);
const burstVel = [];
for (let i = 0; i < burstCount; i++) burstVel.push(new THREE.Vector3());
burstGeo.setAttribute("position", new THREE.BufferAttribute(burstPos, 3));
const burstMat = new THREE.PointsMaterial({ color: 0xfde047, size: 0.42, transparent: true, opacity: 0, depthWrite: false });
scene.add(new THREE.Points(burstGeo, burstMat));
let burstLife = 0;

function triggerBurst(color = 0xfde047, height = Math.min(towerTopY, 30)) {
  burstLife = 1.4;
  burstMat.color.setHex(color);
  burstMat.opacity = 1;
  for (let i = 0; i < burstCount; i++) {
    burstPos[i * 3] = (Math.random() - 0.5) * 2.5;
    burstPos[i * 3 + 1] = Math.random() * height;
    burstPos[i * 3 + 2] = (Math.random() - 0.5) * 2.5;
    burstVel[i].set((Math.random() - 0.5) * 19, 6 + Math.random() * 17, (Math.random() - 0.5) * 19);
  }
  burstGeo.attributes.position.needsUpdate = true;
}

// ============================================================
// DRAGON & DRAGON ANCIEN (MODÈLE SCULPTÉ)
// ============================================================
const dragonGroup = new THREE.Group();
const dMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, emissive: 0x7f1d1d, emissiveIntensity: 0.5, roughness: 0.45, flatShading: true });
const dBellyMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xb45309, emissiveIntensity: 0.3, flatShading: true });
const dBody = new THREE.Mesh(new THREE.CapsuleGeometry(0.75, 2.0, 5, 8), dMat); dBody.rotation.x = Math.PI / 2;
const dNeck = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.5, 7), dMat); dNeck.rotation.x = Math.PI * 0.42; dNeck.position.set(0, 0.35, 1.55);
const dHead = new THREE.Mesh(new THREE.DodecahedronGeometry(0.68, 0), dMat); dHead.position.set(0, 0.55, 2.35); dHead.scale.set(0.85, 0.78, 1.28);
const dHornL = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.7, 5), dBellyMat); dHornL.position.set(-0.34, 1.0, 2.0); dHornL.rotation.x = -0.6;
const dHornR = dHornL.clone(); dHornR.position.x = 0.34;
const dEyeL = new THREE.Mesh(new THREE.SphereGeometry(0.12, 6, 6), new THREE.MeshBasicMaterial({ color: 0xfde047 })); dEyeL.position.set(-0.28, 0.72, 2.8);
const dEyeR = dEyeL.clone(); dEyeR.position.x = 0.28;
const dTail = new THREE.Mesh(new THREE.ConeGeometry(0.5, 2.8, 6), dMat); dTail.rotation.x = -Math.PI / 2; dTail.position.set(0, 0, -2.55);
const dWingL = new THREE.Group();
const wPanelL = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.08, 1.65), dMat); wPanelL.position.set(-1.9, 0, -0.15); wPanelL.rotation.y = 0.22;
const wBoneL = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 3.8, 6), dBellyMat); wBoneL.rotation.z = Math.PI / 2; wBoneL.position.set(-1.85, 0.06, 0.55);
dWingL.add(wPanelL, wBoneL); dWingL.position.set(-0.4, 0.35, 0.2);
const dWingR = dWingL.clone(); dWingR.scale.x = -1; dWingR.position.x = 0.4;
dragonGroup.add(dBody, dNeck, dHead, dHornL, dHornR, dEyeL, dEyeR, dTail, dWingL, dWingR);
dragonGroup.visible = false;
scene.add(dragonGroup);

let dragonActive = false, dragonIsAncient = false, dragonAngle = 0;
let dragonHp = 100, dragonMaxHp = 100, dragonSiegeLeft = 30, dragonFireCd = 5.5, dragonTimer = 36, guardCd = 0;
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
    dMat.color.setHex(0x6b21a8);
    dMat.emissive.setHex(0xa21caf);
    dragonGroup.scale.setScalar(1.38);
  } else {
    dMat.color.setHex(0xb91c1c);
    dMat.emissive.setHex(0x7f1d1d);
    dragonGroup.scale.setScalar(1.0);
  }
  dragonGroup.visible = true;
  const bar = document.getElementById("boss-bar");
  bar.classList.add("active");
  bar.classList.toggle("ancient", dragonIsAncient);
  document.getElementById("boss-name").textContent = dragonIsAncient ? "👑 Dragon Ancien (Boss)" : "🐉 Dragon de Braise";
  updateBossUI();
  playSound("dragonRoar");
  shakeAmp = Math.max(shakeAmp, 0.4);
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

  let sealDrop = dragonIsAncient ? 1 : 0;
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
  showToast(`${reason} −${fmt(stolen)} Or pillés & Brûlure (-30% Or/s, 15s)`, "danger");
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

// ============================================================
// CORBEAU DORÉ, MÉTÉORE D'ÉTHER & ÉCLAIREUR SOMBRE
// ============================================================
function makeBird(color, emissive, scale = 1) {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color, emissive, emissiveIntensity: 0.75, flatShading: true });
  const body = new THREE.Mesh(new THREE.ConeGeometry(0.32 * scale, 1.25 * scale, 6), mat); body.rotation.x = Math.PI / 2;
  const wL = new THREE.Mesh(new THREE.BoxGeometry(1.35 * scale, 0.05 * scale, 0.42 * scale), mat); wL.position.x = -0.68 * scale;
  const wR = new THREE.Mesh(new THREE.BoxGeometry(1.35 * scale, 0.05 * scale, 0.42 * scale), mat); wR.position.x = 0.68 * scale;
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
const meteorCore = new THREE.Mesh(new THREE.DodecahedronGeometry(0.62, 0), new THREE.MeshBasicMaterial({ color: 0x67e8f9 }));
const meteorRing = new THREE.Mesh(new THREE.TorusGeometry(0.98, 0.07, 8, 24), new THREE.MeshBasicMaterial({ color: 0xc084fc }));
meteorGroup.add(meteorCore, meteorRing);
meteorGroup.visible = false;
scene.add(meteorGroup);
let meteorActive = false, meteorAngle = 0, meteorTimer = 48;

// ============================================================
// INTERACTIONS & CAMÉRA
// ============================================================
function strikeTower(hitPoint, screenX, screenY) {
  registerComboHit();
  const isCrit = Math.random() < getCritChance();
  const gain = Math.max(1, Math.floor(getClickPower(true) * (isCrit ? getCritMult() : 1)));
  addGold(gain);
  state.stats.runClicks += 1;
  state.stats.totalClicks += 1;
  chargeFever(isCrit ? 4.8 : 2.5);

  towerPulse = isCrit ? 1.08 : 1.04;
  shakeAmp = Math.max(shakeAmp, isCrit ? 0.25 : 0.06);
  spawnImpactSparks(hitPoint, isCrit ? 0x38bdf8 : 0xfbbf24, isCrit ? 18 : 8, isCrit ? 12 : 8);
  if (isCrit) spawnShockwave(hitPoint, 0x38bdf8, 3.6);

  const pitch = 0.92 + Math.min(0.75, (runtime.combo - 1) * 0.14);
  playSound(isCrit ? "crit" : "hammer", pitch);
  spawnFloatingText(screenX, screenY, `+${fmt(gain)}${isCrit ? " CRIT!" : ""}`, isCrit ? "crit" : "");
  checkAchievements(callbacks);
  updateHUD(runtime.timeLabel);
}

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let isOrbiting = false, prevX = 0, prevY = 0;
let camYaw = 0.52, camPitch = 0.3, userZoom = 1.0;
let smoothDist = 18, smoothTargetY = 3.5;

renderer.domElement.addEventListener("contextmenu", (e) => e.preventDefault());
renderer.domElement.addEventListener("wheel", (e) => {
  userZoom = Math.max(0.55, Math.min(1.85, userZoom + e.deltaY * 0.0008));
}, { passive: true });

renderer.domElement.addEventListener("pointerdown", (e) => {
  if (e.button === 2) { isOrbiting = true; prevX = e.clientX; prevY = e.clientY; return; }
  if (e.button !== 0) return;

  applyHammerCursor(true);
  setTimeout(() => applyHammerCursor(false), 100);
  pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);

  if (dragonActive && raycaster.intersectObjects(dragonGroup.children, true).length > 0) {
    const isCrit = Math.random() < getCritChance();
    const dmg = getDragonClickDmg(isCrit);
    registerComboHit();
    chargeFever(isCrit ? 5 : 3);
    spawnImpactSparks(dragonGroup.position, isCrit ? 0x38bdf8 : 0xf97316, 14, 11);
    playSound(isCrit ? "crit" : "hammer", 1.15);
    shakeAmp = Math.max(shakeAmp, isCrit ? 0.3 : 0.14);
    damageDragon(dmg, true, isCrit);
    return;
  }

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

  const hits = raycaster.intersectObjects(towerGroup.children, true);
  if (hits.length > 0) {
    strikeTower(hits[0].point, e.clientX, e.clientY);
  }
});

window.addEventListener("pointermove", (e) => {
  if (!isOrbiting) return;
  camYaw -= (e.clientX - prevX) * 0.0075;
  camPitch = Math.max(0.08, Math.min(0.78, camPitch + (e.clientY - prevY) * 0.0055));
  prevX = e.clientX;
  prevY = e.clientY;
});
window.addEventListener("pointerup", (e) => { if (e.button === 2) isOrbiting = false; });
window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// ============================================================
// CALLBACKS & INIT
// ============================================================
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
    shakeAmp = 0.8;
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
    shakeAmp = 0.5;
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

runtime.shield = getMaxShield();
initUI(callbacks);
rebuildTower3D(false);
renderShop(callbacks);
updateHUD(runtime.timeLabel, true);
handleOfflineProgress();

// ============================================================
// BOUCLE D'ANIMATION (CIEL DÉGRADÉ + OCÉAN VIVANT)
// ============================================================
let lastTime = performance.now();
let cycleAngle = 0.72;

const dayTop = new THREE.Color(0x1d4ed8), dayMid = new THREE.Color(0x60a5fa), dayHor = new THREE.Color(0xfde68a);
const duskTop = new THREE.Color(0x312e81), duskMid = new THREE.Color(0xbe185d), duskHor = new THREE.Color(0xfb923c);
const nightTop = new THREE.Color(0x020617), nightMid = new THREE.Color(0x0f172a), nightHor = new THREE.Color(0x1e293b);
const seaDay = new THREE.Color(0x0369a1), seaDusk = new THREE.Color(0x312e81), seaNight = new THREE.Color(0x040d1f);
const bloodTint = new THREE.Color(0x450a0a);

function animate(now) {
  requestAnimationFrame(animate);
  const dt = Math.min(0.1, (now - lastTime) / 1000);
  const tSec = now * 0.001;
  lastTime = now;

  addGold(getGps() * dt);
  tickTimers(dt);

  // Cycle Jour / Crépuscule / Nuit fluide
  cycleAngle += dt * 0.045;
  const sunH = Math.sin(cycleAngle);
  const sunVec = new THREE.Vector3(Math.cos(cycleAngle) * 140, sunH * 140, -65);
  sunLight.position.copy(sunVec);
  moonOrb.position.set(-sunVec.x * 1.1, -sunVec.y * 1.1, -sunVec.z * 1.1);
  moonLight.position.copy(moonOrb.position);
  skyUniforms.uSunDir.value.copy(sunVec).normalize();

  let label = "Jour";
  if (sunH > 0.28) {
    skyUniforms.uTopColor.value.copy(dayTop);
    skyUniforms.uMidColor.value.copy(dayMid);
    skyUniforms.uHorizonColor.value.copy(dayHor);
    seaMat.color.copy(seaDay);
    skyUniforms.uSunColor.value.setHex(0xfffbeb);
    skyUniforms.uSunPower.value = 1.0;
    label = "Jour";
  } else if (sunH > -0.25) {
    const f = (sunH + 0.25) / 0.53;
    const blend = f < 0.5 ? f * 2 : (1 - f) * 2;
    const baseTop = f >= 0.5 ? dayTop : nightTop;
    const baseMid = f >= 0.5 ? dayMid : nightMid;
    const baseHor = f >= 0.5 ? dayHor : nightHor;
    const baseSea = f >= 0.5 ? seaDay : seaNight;
    skyUniforms.uTopColor.value.copy(baseTop).lerp(duskTop, blend);
    skyUniforms.uMidColor.value.copy(baseMid).lerp(duskMid, blend);
    skyUniforms.uHorizonColor.value.copy(baseHor).lerp(duskHor, blend);
    seaMat.color.copy(baseSea).lerp(seaDusk, blend);
    skyUniforms.uSunColor.value.setHex(0xfdba74);
    skyUniforms.uSunPower.value = 0.85;
    label = sunH >= 0 ? "Crépuscule" : "Aube";
  } else {
    skyUniforms.uTopColor.value.copy(nightTop);
    skyUniforms.uMidColor.value.copy(nightMid);
    skyUniforms.uHorizonColor.value.copy(nightHor);
    seaMat.color.copy(seaNight);
    skyUniforms.uSunPower.value = 0.0;
    label = "Nuit";
  }

  if (dragonActive) {
    skyUniforms.uHorizonColor.value.lerp(bloodTint, dragonIsAncient ? 0.45 : 0.3);
    skyUniforms.uMidColor.value.lerp(bloodTint, dragonIsAncient ? 0.35 : 0.22);
  } else if (state.riskMode) {
    skyUniforms.uHorizonColor.value.lerp(bloodTint, 0.14);
  }

  scene.fog = new THREE.FogExp2(skyUniforms.uHorizonColor.value.getHex(), 0.0052);
  sunLight.intensity = Math.max(0.05, sunH) * 2.15;
  hemiLight.intensity = 0.38 + Math.max(0, sunH) * 0.65;
  cloudMat.color.copy(skyUniforms.uHorizonColor.value).lerp(new THREE.Color(0xffffff), 0.72);
  starMat.opacity = Math.max(0, Math.min(1, (-sunH + 0.1) * 1.6));

  // Fenêtres & braseros
  const nightGlow = Math.max(0, Math.min(1, (-sunH + 0.22) * 1.4));
  windowMat.emissiveIntensity = runtime.feverActive ? 2.2 : 0.15 + nightGlow * 1.35;
  windowMat.color.setHex(runtime.feverActive ? 0xfef08a : nightGlow > 0.3 ? 0xfde68a : 0x1e293b);
  brazierFlames.forEach((f, i) => {
    f.scale.set(0.95 + Math.sin(tSec * 14 + i) * 0.15, 0.9 + Math.cos(tSec * 18 + i) * 0.2, 0.95);
  });
  doorTorchL.intensity = 4.2 + Math.sin(tSec * 11) * 0.8;
  doorTorchR.intensity = 4.2 + Math.cos(tSec * 13) * 0.8;

  // Vagues animées de l'océan
  const sPos = seaGeo.attributes.position;
  for (let i = 0; i < sPos.count; i++) {
    const x = sPos.getX(i), z = sPos.getZ(i);
    if (x * x + z * z < 75) continue;
    const wave = Math.sin(x * 0.12 + tSec * 1.25) * 0.28 + Math.cos(z * 0.11 + tSec * 0.95) * 0.24;
    sPos.setY(i, seaBaseY[i] + wave);
  }
  sPos.needsUpdate = true;
  seaGeo.computeVertexNormals();
  foamRing1.scale.setScalar(1 + Math.sin(tSec * 1.8) * 0.035);
  foamRing2.scale.setScalar(1 + Math.cos(tSec * 1.4) * 0.045);

  // Fièvre aura
  if (runtime.feverActive) {
    feverLight.intensity = 24 + Math.sin(now * 0.015) * 8;
    groundAura.material.opacity = 0.52 + Math.sin(now * 0.012) * 0.2;
    groundAura.material.color.setHex(0xfde047);
    groundAura.scale.setScalar(1 + Math.sin(now * 0.009) * 0.08);
  } else if (state.riskMode) {
    feverLight.intensity = 0;
    groundAura.material.opacity = 0.28 + Math.sin(now * 0.005) * 0.1;
    groundAura.material.color.setHex(0xef4444);
    groundAura.scale.setScalar(1);
  } else {
    feverLight.intensity = 0;
    groundAura.material.opacity = 0;
  }

  // Lucioles
  const mPos = moteGeo.attributes.position;
  for (let i = 0; i < moteCount; i++) {
    const p = motePhases[i];
    const a = p.a + tSec * p.sp * 0.16;
    mPos.setXYZ(i, Math.cos(a) * p.r, p.y + Math.sin(tSec * 1.2 + p.off) * 0.65, Math.sin(a) * p.r);
  }
  mPos.needsUpdate = true;
  moteMat.opacity = 0.32 + nightGlow * 0.65;

  // Nuages
  clouds.forEach(c => {
    c.angle += c.speed * dt;
    c.mesh.position.set(Math.cos(c.angle) * c.radius, c.height + Math.sin(tSec * 0.4 + c.angle) * 0.4, Math.sin(c.angle) * c.radius);
    c.mesh.rotation.y = -c.angle;
  });

  // Cristal, halos, satellites & bannières
  if (topCrystal) {
    topCrystal.rotation.y += dt * (runtime.feverActive ? 3.5 : 1.0);
    topCrystal.position.y = towerTopY - 0.18 + Math.sin(tSec * 2.6) * 0.24;
  }
  runeRings.forEach(r => {
    r.mesh.rotation.z += r.speed * dt * (runtime.feverActive ? 2.4 : 1);
  });
  orbiterGroup.children.forEach(ch => {
    if (!ch.userData || !ch.userData.isSat) return;
    ch.userData.angle += dt * (runtime.feverActive ? 2.1 : 0.8);
    ch.position.set(
      Math.cos(ch.userData.angle) * ch.userData.r,
      ch.userData.y + Math.sin(tSec * 2.4 + ch.userData.angle) * 0.4,
      Math.sin(ch.userData.angle) * ch.userData.r
    );
    ch.rotation.y += dt * 1.8;
  });
  banners.forEach(b => {
    b.mesh.rotation.y = Math.PI / 2 + Math.sin(tSec * 3.8 + b.phase) * 0.16;
  });

  // NPCs
  npcs.forEach(n => {
    n.a += n.s * dt;
    n.mesh.position.set(Math.cos(n.a) * n.r, 0.3 + Math.abs(Math.sin(now * 0.008 + n.bob)) * 0.06, Math.sin(n.a) * n.r);
    n.mesh.rotation.y = -n.a + (n.s > 0 ? 0 : Math.PI);
  });

  // Tour squash-stretch & caméra + shake
  towerPulse += (1 - towerPulse) * 0.16;
  towerGroup.scale.set(towerPulse, 1 + (towerPulse - 1) * 0.36, towerPulse);

  const desiredTargetY = Math.min(towerTopY * 0.46, 36);
  const desiredDist = Math.min(86, (17 + towerTopY * 0.72) * userZoom);
  smoothTargetY += (desiredTargetY - smoothTargetY) * 0.06;
  smoothDist += (desiredDist - smoothDist) * 0.06;

  shakeAmp *= Math.pow(0.015, dt);
  const sx = (Math.random() - 0.5) * shakeAmp;
  const sy = (Math.random() - 0.5) * shakeAmp;
  camera.position.set(
    Math.sin(camYaw) * smoothDist * Math.cos(camPitch * 0.55) + sx,
    smoothTargetY + Math.sin(camPitch) * smoothDist * 0.72 + sy,
    Math.cos(camYaw) * smoothDist * Math.cos(camPitch * 0.55)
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
    sw.mesh.material.opacity = (1 - p) * 0.75;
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

  // Boules de feu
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
      if (runtime.shield <= 0 && dragonActive) finishDragonBreach("🛡 Bouclier brisé !");
    }
  }

  // Combat Dragon
  if (!dragonActive) {
    if ((dragonTimer -= dt) <= 0) spawnDragon();
  } else {
    dragonAngle += dt * (dragonIsAncient ? 0.55 : 0.68);
    const dR = Math.min(15.5, 8.2 + towerTopY * 0.11);
    const dH = Math.min(towerTopY * 0.58 + 3.2, 24) + Math.sin(dragonAngle * 2) * 1.6;
    dragonGroup.position.set(Math.cos(dragonAngle) * dR, dH, Math.sin(dragonAngle) * dR);
    dragonGroup.rotation.y = -dragonAngle;
    dWingL.rotation.z = Math.sin(now * 0.011) * 0.42;
    dWingR.rotation.z = -Math.sin(now * 0.011) * 0.42;
    dTail.rotation.y = Math.sin(now * 0.008) * 0.25;

    dragonSiegeLeft -= dt;
    updateBossUI();
    if (dragonSiegeLeft <= 0) {
      finishDragonBreach("⏱ Le Dragon a forcé le siège !");
    } else {
      if ((dragonFireCd -= dt) <= 0) {
        dragonFireCd = (state.riskMode ? 4.4 : 5.6) * (dragonIsAncient ? 0.88 : 1);
        const start = dragonGroup.position.clone();
        const target = new THREE.Vector3(0, Math.min(towerTopY * 0.52, 16), 0);
        const fm = new THREE.Mesh(fireballGeo, new THREE.MeshBasicMaterial({ color: dragonIsAncient ? 0xe879f9 : 0xf97316 }));
        fm.position.copy(start);
        scene.add(fm);
        const dmg = Math.floor((dragonIsAncient ? 28 : 18) * (state.riskMode ? 1.35 : 1) * (state.build === "slayer" ? 1.25 : 1));
        fireballs.push({ mesh: fm, start, target, progress: 0, dmg, isAncient: dragonIsAncient });
      }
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
      crowActive = true; crowAngle = 0; goldCrow.group.visible = true;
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
    if (crowAngle > Math.PI * 4) { crowActive = false; goldCrow.group.visible = false; crowTimer = 26; }
  }

  // Météore d'Éther
  if (!meteorActive) {
    if ((meteorTimer -= dt) <= 0) {
      meteorActive = true; meteorAngle = 0; meteorGroup.visible = true;
      showToast("🌠 Un Météore d'Éther traverse le ciel ! Clique vite !", "arcane");
    }
  } else {
    meteorAngle += dt * 0.62;
    const mR = Math.min(20, 9.5 + towerTopY * 0.16);
    const mY = Math.min(towerTopY * 0.85 + 2, 29) + Math.cos(meteorAngle * 2) * 1.5;
    meteorGroup.position.set(Math.cos(-meteorAngle) * mR, mY, Math.sin(-meteorAngle) * mR);
    meteorCore.rotation.x += dt * 2.5; meteorCore.rotation.y += dt * 2.2;
    meteorRing.rotation.x += dt * 3; meteorRing.rotation.y -= dt * 2;
    if (meteorAngle > Math.PI * 3.2) { meteorActive = false; meteorGroup.visible = false; meteorTimer = 50; }
  }

  // Éclaireur Sombre
  if (state.riskMode || state.era >= 1) {
    if (!darkActive) {
      if ((darkTimer -= dt) <= 0) {
        darkActive = true; darkAngle = 0; darkCrow.group.visible = true;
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
        darkActive = false; darkCrow.group.visible = false; darkTimer = 42;
        const loss = Math.floor(state.gold * 0.03);
        state.gold = Math.max(0, state.gold - loss);
        dragonTimer = Math.max(4, dragonTimer - 8);
        if (loss > 0) showToast(`Éclaireur enfui ! −${fmt(loss)} Or volés !`, "danger");
      }
    }
  }

  // Burst d'explosion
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
