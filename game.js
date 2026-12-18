export const SAVE_KEY = "tour_obsidienne_3d_modulaire";

export const ASCENSION_SKILLS = [
  { id: "alchemy", name: "Alchimie Éternelle", desc: "+40% de production d'Or/s par rang", maxLevel: 10, baseCost: 1, stepCost: 1 },
  { id: "titan", name: "Frappe Titanesque", desc: "+60% de gain au marteau par rang", maxLevel: 10, baseCost: 1, stepCost: 1 },
  { id: "architect", name: "Architecte Royal", desc: "-8% sur le coût des étages par rang", maxLevel: 6, baseCost: 2, stepCost: 2 },
  { id: "beacon", name: "Phare Céleste", desc: "+50% de butin sur Corbeaux & Dragons", maxLevel: 8, baseCost: 2, stepCost: 1 }
];

export const HAMMERS = [
  { name: "Marteau en Bois", mult: 1, crit: 0.05, cost: 0, head: "#a16207", stroke: "#451a03", desc: "Clic ×1 • 5% Critique (×4)" },
  { name: "Marteau en Fer Forgé", mult: 2.5, crit: 0.12, cost: 180, head: "#cbd5e1", stroke: "#1e293b", desc: "Clic ×2.5 • 12% Critique (×4)" },
  { name: "Marteau en Or Royal", mult: 6, crit: 0.20, cost: 1600, head: "#fbbf24", stroke: "#78350f", desc: "Clic ×6 • 20% Critique (×5)" },
  { name: "Marteau en Mithril", mult: 15, crit: 0.30, cost: 12000, head: "#38bdf8", stroke: "#0c4a6e", desc: "Clic ×15 • 30% Critique (×5)" }
];

export const ERAS = [
  { name: "Pierre Grise", stone: 0x64748b, roof: 0x991b1b, trim: 0xd97706, glow: 0xf59e0b },
  { name: "Marbre Solaire", stone: 0xe2e8f0, roof: 0xd97706, trim: 0xfef08a, glow: 0xfde047 },
  { name: "Obsidienne Arcane", stone: 0x1e1b2e, roof: 0x7e22ce, trim: 0x38bdf8, glow: 0xa855f7 },
  { name: "Cristal Céleste", stone: 0x67e8f9, roof: 0x0284c7, trim: 0xffffff, glow: 0x22d3ee }
];

export const defaultState = () => ({
  gold: 0, era: 0, seals: 0, totalSealsEarned: 0, hammerLevel: 0,
  skills: { alchemy: 0, titan: 0, architect: 0, beacon: 0 },
  items: [
    { id: "mason", name: "Étage de Garde", desc: "+1 étage • +1 villageois • +1 Or/s", baseCost: 15, prod: 1, count: 0, floors: 1 },
    { id: "turret", name: "Échauguette & Guet", desc: "+1 étage • +1 garde archer • +6 Or/s", baseCost: 110, prod: 6, count: 0, floors: 1 },
    { id: "observatory", name: "Flèche d'Alchimiste", desc: "+2 étages • +40 Or/s", baseCost: 850, prod: 40, count: 0, floors: 2 }
  ]
});

export let state = (() => {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return defaultState();
    const p = JSON.parse(raw);
    return { ...defaultState(), ...p, skills: { ...defaultState().skills, ...(p.skills || {}) } };
  } catch {
    return defaultState();
  }
})();

export function resetState() {
  localStorage.removeItem(SAVE_KEY);
  state = defaultState();
}

export const saveGame = () => localStorage.setItem(SAVE_KEY, JSON.stringify(state));

let audioCtx = null;
let soundEnabled = true;

export function playSound(type) {
  if (!soundEnabled) return;
  if (!audioCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (Ctx) audioCtx = new Ctx();
  }
  if (!audioCtx) return;
  if (audioCtx.state === "suspended") audioCtx.resume();
  const now = audioCtx.currentTime;

  const tone = (freq, endFreq, dur, wave, vol, delay = 0) => {
    const o = audioCtx.createOscillator(), g = audioCtx.createGain();
    o.type = wave;
    o.frequency.setValueAtTime(freq, now + delay);
    if (endFreq) o.frequency.exponentialRampToValueAtTime(endFreq, now + delay + dur);
    g.gain.setValueAtTime(vol, now + delay);
    g.gain.exponentialRampToValueAtTime(0.001, now + delay + dur);
    o.connect(g).connect(audioCtx.destination);
    o.start(now + delay);
    o.stop(now + delay + dur + 0.01);
  };

  if (type === "hammer") tone(230, 65, 0.11, "sine", 0.18);
  else if (type === "crit") tone(540, 140, 0.12, "triangle", 0.26);
  else if (type === "buy") { tone(523, null, 0.22, "triangle", 0.15, 0); tone(659, null, 0.25, "triangle", 0.15, 0.06); }
  else if (type === "crow") { tone(880, 620, 0.09, "sawtooth", 0.11, 0); tone(940, 660, 0.09, "sawtooth", 0.11, 0.11); }
  else if (type === "arrow") tone(680, 320, 0.07, "sine", 0.05);
  else if (type === "ascend") [392, 494, 587, 784].forEach((f, i) => tone(f, null, 0.4, "triangle", 0.16, i * 0.08));
}

export const currentEra = () => ERAS[state.era % ERAS.length];
export const getTotalFloors = () => state.items.reduce((s, it) => s + it.count * it.floors, 0);
export const getPrestigeMult = () => (1 + state.totalSealsEarned * 0.25) * (1 + state.skills.alchemy * 0.4);
export const getCost = (it) => Math.max(1, Math.floor(it.baseCost * Math.pow(1.16, it.count) * Math.pow(0.92, state.skills.architect)));
export const getGps = () => state.items.reduce((s, it) => s + it.prod * it.count, 0) * getPrestigeMult();
export const getClickPower = () => Math.max(1, Math.floor((1 + getGps() * 0.12) * HAMMERS[Math.min(state.hammerLevel, 3)].mult * (1 + state.skills.titan * 0.6) * getPrestigeMult()));
export const getPendingPrestige = () => getTotalFloors() < 25 ? 0 : Math.floor((getTotalFloors() - 15) / 10);

export function fmt(n) {
  if (n < 1000) return Math.floor(n).toLocaleString("fr-FR");
  const u = ["k", "M", "B", "T", "Qa"];
  let i = -1, v = n;
  while (v >= 1000 && i < u.length - 1) { v /= 1000; i++; }
  return v.toFixed(2) + " " + u[i];
}

let toastTimer = null;
export function showToast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 2800);
}

export function initUI(callbacks) {
  document.getElementById("sound-btn").addEventListener("click", (e) => {
    soundEnabled = !soundEnabled;
    e.target.textContent = soundEnabled ? "Son : Activé" : "Son : Coupé";
    e.target.classList.toggle("active", soundEnabled);
    if (soundEnabled) playSound("buy");
  });

  document.getElementById("photo-btn").addEventListener("click", (e) => {
    const on = document.body.classList.toggle("photo-mode");
    e.target.textContent = on ? "Quitter Photo" : "Mode Photo";
    e.target.classList.toggle("active", on);
  });

  const treeModal = document.getElementById("tree-modal");
  document.getElementById("open-tree-btn").addEventListener("click", () => { renderSkillTree(callbacks); treeModal.classList.add("open"); });
  document.getElementById("close-tree-btn").addEventListener("click", () => treeModal.classList.remove("open"));
  treeModal.addEventListener("click", (e) => { if (e.target === treeModal) treeModal.classList.remove("open"); });

  document.getElementById("upgrade-hammer-btn").addEventListener("click", () => {
    if (state.hammerLevel >= HAMMERS.length - 1) return;
    const next = HAMMERS[state.hammerLevel + 1];
    if (state.gold < next.cost) return;
    state.gold -= next.cost;
    state.hammerLevel += 1;
    callbacks.onHammerUpgrade();
    playSound("buy");
    showToast(`Forgé : ${next.name} !`);
    updateHUD("Jour");
  });

  document.getElementById("prestige-btn").addEventListener("click", () => {
    const pend = getPendingPrestige();
    if (pend <= 0) return;
    callbacks.onAscend();
    playSound("ascend");
    state.seals += pend;
    state.totalSealsEarned += pend;
    state.era += 1;
    state.gold = 0;
    state.items.forEach(it => it.count = 0);
    callbacks.onTowerChange(false);
    renderShop(callbacks);
    updateHUD("Jour");
    showToast(`Ascension ! +${pend} Sceau${pend > 1 ? "x" : ""} gagné${pend > 1 ? "s" : ""} !`);
  });

  document.getElementById("reset-btn").addEventListener("click", () => {
    if (confirm("Tout effacer et revenir à l'Ère 1 ?")) {
      resetState();
      callbacks.onHammerUpgrade();
      callbacks.onTowerChange(false);
      renderShop(callbacks);
      updateHUD("Jour");
    }
  });
}

export function renderSkillTree(callbacks) {
  document.getElementById("modal-seals").textContent = state.seals;
  const grid = document.getElementById("tree-grid");
  grid.innerHTML = "";
  ASCENSION_SKILLS.forEach((sk) => {
    const lvl = state.skills[sk.id] || 0, max = lvl >= sk.maxLevel, cost = sk.baseCost + lvl * sk.stepCost;
    const node = document.createElement("div");
    node.className = "skill-node" + (lvl > 0 ? " unlocked" : "");
    node.innerHTML = `<div><div class="skill-level">Rang ${lvl} / ${sk.maxLevel}</div><h3>${sk.name}</h3><p>${sk.desc}</p></div><button class="skill-buy-btn" ${max || state.seals < cost ? "disabled" : ""}>${max ? "Niveau Max" : `Améliorer (${cost} Sceau${cost > 1 ? "x" : ""})`}</button>`;
    node.querySelector("button").addEventListener("click", () => {
      if (max || state.seals < cost) return;
      state.seals -= cost;
      state.skills[sk.id] = lvl + 1;
      playSound("ascend");
      renderSkillTree(callbacks);
      if (callbacks) renderShop(callbacks);
      updateHUD("Jour");
    });
    grid.appendChild(node);
  });
}

export function renderShop(callbacks) {
  const list = document.getElementById("shop-list");
  list.innerHTML = "";
  state.items.forEach((item, idx) => {
    const cost = getCost(item);
    const div = document.createElement("div");
    div.className = "item";
    div.innerHTML = `<div class="item-info"><h3>${item.name} (${item.count})</h3><p>${item.desc}</p></div><button class="buy-btn" id="buy-${idx}" ${state.gold < cost ? "disabled" : ""}>${fmt(cost)} Or</button>`;
    div.querySelector("button").addEventListener("click", () => {
      if (state.gold < cost) return;
      state.gold -= cost;
      item.count += 1;
      playSound("buy");
      callbacks.onTowerChange(true);
      renderShop(callbacks);
      updateHUD("Jour");
    });
    list.appendChild(div);
  });
}

export function updateHUD(timeLabel) {
  const era = currentEra(), floors = getTotalFloors();
  document.getElementById("top-seals").textContent = state.seals;
  document.getElementById("era-label").textContent = `Ère ${state.era + 1} • ${era.name} (×${getPrestigeMult().toFixed(1)}) • ${timeLabel}`;
  document.getElementById("gold").textContent = fmt(state.gold) + " Or";
  document.getElementById("gps").textContent = getGps().toFixed(1);
  document.getElementById("height-m").textContent = (12 + floors * 4).toLocaleString("fr-FR");
  document.getElementById("click-val").textContent = fmt(getClickPower());

  const curH = HAMMERS[Math.min(state.hammerLevel, 3)];
  document.getElementById("hammer-name").textContent = curH.name;
  document.getElementById("hammer-desc").textContent = curH.desc;
  const hBtn = document.getElementById("upgrade-hammer-btn");
  if (state.hammerLevel >= 3) {
    hBtn.disabled = true;
    hBtn.textContent = "Max";
  } else {
    const nH = HAMMERS[state.hammerLevel + 1];
    hBtn.disabled = state.gold < nH.cost;
    hBtn.textContent = fmt(nH.cost) + " Or";
  }

  state.items.forEach((it, i) => {
    const b = document.getElementById("buy-" + i);
    if (b) b.disabled = state.gold < getCost(it);
  });

  const pend = getPendingPrestige();
  const pBtn = document.getElementById("prestige-btn");
  const pInfo = document.getElementById("prestige-info");
  if (pend > 0) {
    pBtn.disabled = false;
    pBtn.textContent = `Ascension (+${pend} Sceau${pend > 1 ? "x" : ""})`;
    pInfo.textContent = "Dépense tes Sceaux dans l'Arbre d'Ascension en haut à gauche";
  } else {
    pBtn.disabled = true;
    pBtn.textContent = `Ascension (${floors}/25 étages)`;
    pInfo.textContent = "Construis 25 étages pour débloquer l'Ère suivante";
  }
}