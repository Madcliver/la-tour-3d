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

export const TROPHIES = [
  { id: "f10", name: "Premier Donjon", desc: "Atteindre 10 étages", check: (s) => getTotalFloors(s) >= 10 },
  { id: "f25", name: "Tour des Nuages", desc: "Atteindre 25 étages", check: (s) => getTotalFloors(s) >= 25 },
  { id: "f60", name: "Flèche Céleste", desc: "Atteindre 60 étages", check: (s) => getTotalFloors(s) >= 60 },
  { id: "f100", name: "Citadelle Titanesque", desc: "Atteindre 100 étages", check: (s) => getTotalFloors(s) >= 100 },
  { id: "c100", name: "Apprenti Forgeron", desc: "Donner 100 coups de marteau", check: (s) => s.stats.clicks >= 100 },
  { id: "h3", name: "Maître du Mithril", desc: "Forger le Marteau en Mithril", check: (s) => s.hammerLevel >= 3 },
  { id: "d1", name: "Tueur de Dragon", desc: "Vaincre un Dragon de Braise", check: (s) => s.stats.dragons >= 1 },
  { id: "cr3", name: "Chasseur d'Augures", desc: "Attraper 3 Corbeaux Dorés", check: (s) => s.stats.crows >= 3 },
  { id: "sp5", name: "Archimage de Guerre", desc: "Lancer 5 sorts actifs", check: (s) => s.stats.spells >= 5 },
  { id: "e1", name: "Ascensionné", desc: "Accomplir une Ascension", check: (s) => s.era >= 1 }
];

export const defaultState = () => ({
  gold: 0, era: 0, seals: 0, totalSealsEarned: 0, hammerLevel: 0,
  lastSaveTime: Date.now(),
  unlockedTrophies: [],
  stats: { clicks: 0, dragons: 0, crows: 0, spells: 0 },
  skills: { alchemy: 0, titan: 0, architect: 0, beacon: 0 },
  items: [
    { id: "mason", name: "Étage de Garde", desc: "+1 étage • +1 villageois • +1 Or/s", baseCost: 15, prod: 1, count: 0, floors: 1 },
    { id: "turret", name: "Échauguette & Guet", desc: "+1 étage • +1 garde archer • +6 Or/s", baseCost: 110, prod: 6, count: 0, floors: 1 },
    { id: "observatory", name: "Flèche d'Alchimiste", desc: "+2 étages • +40 Or/s", baseCost: 850, prod: 40, count: 0, floors: 2 },
    { id: "catapult", name: "Catapulte Royale", desc: "+3 étages • +260 Or/s", baseCost: 6500, prod: 260, count: 0, floors: 3 },
    { id: "sanctuary", name: "Sanctuaire des Sceaux", desc: "+5 étages • +1 800 Or/s", baseCost: 48000, prod: 1800, count: 0, floors: 5 }
  ]
});

export let state = (() => {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return defaultState();
    const p = JSON.parse(raw);
    const def = defaultState();
    const mergedItems = def.items.map((dIt) => {
      const saved = (p.items || []).find((x) => x.id === dIt.id);
      return saved ? { ...dIt, count: saved.count || 0 } : dIt;
    });
    return {
      ...def,
      ...p,
      items: mergedItems,
      unlockedTrophies: p.unlockedTrophies || [],
      stats: { ...def.stats, ...(p.stats || {}) },
      skills: { ...def.skills, ...(p.skills || {}) }
    };
  } catch {
    return defaultState();
  }
})();

export function resetState() {
  localStorage.removeItem(SAVE_KEY);
  state = defaultState();
}

export function saveGame() {
  state.lastSaveTime = Date.now();
  localStorage.setItem(SAVE_KEY, JSON.stringify(state));
}

// --- QUÊTES EN CONTINU & COMBO DE FORGE ---
export const QUESTS = [
  { title: "Premiers coups de marteau", target: 15, val: (s) => s.stats.clicks, type: "gold", reward: 60, label: "+60 Or" },
  { title: "Ériger 5 étages", target: 5, val: (s) => getTotalFloors(s), type: "gold", reward: 180, label: "+180 Or" },
  { title: "Forger le Marteau en Fer", target: 1, val: (s) => s.hammerLevel, type: "gold", reward: 450, label: "+450 Or" },
  { title: "Atteindre 12 étages", target: 12, val: (s) => getTotalFloors(s), type: "gold", reward: 1200, label: "+1,20 k Or" },
  { title: "Terrasser 1 Dragon de Braise", target: 1, val: (s) => s.stats.dragons, type: "seals", reward: 1, label: "+1 Sceau" },
  { title: "Bâtir 25 étages", target: 25, val: (s) => getTotalFloors(s), type: "seals", reward: 1, label: "+1 Sceau" },
  { title: "Accomplir la 1ère Ascension", target: 1, val: (s) => s.era, type: "seals", reward: 2, label: "+2 Sceaux" },
  { title: "Forger le Marteau en Mithril", target: 3, val: (s) => s.hammerLevel, type: "seals", reward: 2, label: "+2 Sceaux" },
  { title: "Atteindre 50 étages", target: 50, val: (s) => getTotalFloors(s), type: "seals", reward: 3, label: "+3 Sceaux" },
  { title: "Citadelle de 100 étages", target: 100, val: (s) => getTotalFloors(s), type: "seals", reward: 5, label: "+5 Sceaux" }
];

export const RELICS = [
  { id: "sharp", name: "Enclume Runique", desc: "+35% de gain au marteau", stat: "click", val: 0.35 },
  { id: "mine", name: "Filon d'Or Pur", desc: "+30% de production d'Or/s", stat: "gps", val: 0.30 },
  { id: "crit", name: "Œil du Faucon", desc: "+8% de chance de Coup Critique", stat: "crit", val: 0.08 },
  { id: "greed", name: "Couronne d'Avarice", desc: "+45% de butin sur Corbeaux & Dragons", stat: "loot", val: 0.45 },
  { id: "discount", name: "Plan du Maçon", desc: "-6% sur le coût de tous les étages", stat: "cost", val: 0.06 },
  { id: "combo", name: "Cœur de Braise", desc: "+25% d'efficacité du Combo de Forge", stat: "combo", val: 0.25 }
];

export const getRelicBonus = (stat) => (state.relics || []).filter((id) => RELICS.find((r) => r.id === id)?.stat === stat).reduce((s, id) => s + RELICS.find((r) => r.id === id).val, 0);


export const combo = { value: 0, delay: 0 };
export const getComboMult = () => 1 + (combo.value / 100) * 4; // ×1.0 jusqu'à ×5.0
export function registerHammerHit() {
  combo.value = Math.min(100, combo.value + 7);
  combo.delay = 1.4;
}

export const spells = { frenzyTimer: 0, frenzyCd: 0, meteorCd: 0 };

export function tickSpells(dt) {
  if (combo.delay > 0) combo.delay -= dt;
  else if (combo.value > 0) combo.value = Math.max(0, combo.value - dt * 24);

  const cFill = document.getElementById("combo-fill"), cTxt = document.getElementById("combo-text");
  if (cFill && cTxt) {
    cFill.style.width = combo.value + "%";
    const m = getComboMult();
    cTxt.textContent = combo.value >= 95 ? `COMBO MAX ×${m.toFixed(1)}` : `Combo Forge ×${m.toFixed(1)}`;
    cFill.style.background = combo.value >= 75 ? "linear-gradient(90deg,#f59e0b,#38bdf8)" : "linear-gradient(90deg,#d97706,#fbbf24)";
    }

  if (spells.frenzyTimer > 0) spells.frenzyTimer = Math.max(0, spells.frenzyTimer - dt);
  if (spells.frenzyCd > 0) spells.frenzyCd = Math.max(0, spells.frenzyCd - dt);
  if (spells.meteorCd > 0) spells.meteorCd = Math.max(0, spells.meteorCd - dt);

  const fBtn = document.getElementById("spell-frenzy-btn");
  if (fBtn) {
    fBtn.disabled = spells.frenzyTimer > 0 || spells.frenzyCd > 0;
    fBtn.textContent = spells.frenzyTimer > 0 ? `Frénésie ×3 (${Math.ceil(spells.frenzyTimer)}s)` : spells.frenzyCd > 0 ? `Frénésie (${Math.ceil(spells.frenzyCd)}s)` : "Frénésie ×3 (15s)";
  }
  const mBtn = document.getElementById("spell-meteor-btn");
  if (mBtn) {
    mBtn.disabled = spells.meteorCd > 0;
    mBtn.textContent = spells.meteorCd > 0 ? `Météores (${Math.ceil(spells.meteorCd)}s)` : "Pluie de Météores";
  }
}

let audioCtx = null, soundEnabled = true;
export function playSound(type) {
  if (!soundEnabled) return;
  if (!audioCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (Ctx) audioCtx = new Ctx();
  }
  if (!audioCtx) return;
  if (audioCtx.state === "suspended") audioCtx.resume();
  const now = audioCtx.currentTime;
  const tone = (f, endF, d, w, v, del = 0) => {
    const o = audioCtx.createOscillator(), g = audioCtx.createGain();
    o.type = w; o.frequency.setValueAtTime(f, now + del);
    if (endF) o.frequency.exponentialRampToValueAtTime(endF, now + del + d);
    g.gain.setValueAtTime(v, now + del);
    g.gain.exponentialRampToValueAtTime(0.001, now + del + d);
    o.connect(g).connect(audioCtx.destination);
    o.start(now + del); o.stop(now + del + d + 0.01);
  };
  const pitch = 1 + (combo.value / 100) * 0.65;
  if (type === "hammer") tone(230 * pitch, 65 * pitch, 0.11, "sine", 0.18);
  else if (type === "crit") tone(540 * pitch, 140 * pitch, 0.12, "triangle", 0.26);
  else if (type === "buy") { tone(523, null, 0.22, "triangle", 0.15, 0); tone(659, null, 0.25, "triangle", 0.15, 0.06); }
  else if (type === "crow") { tone(880, 620, 0.09, "sawtooth", 0.11, 0); tone(940, 660, 0.09, "sawtooth", 0.11, 0.11); }
  else if (type === "arrow") tone(680, 320, 0.07, "sine", 0.05);
  else if (type === "meteor") { tone(190, 42, 0.55, "sawtooth", 0.25, 0); tone(140, 35, 0.6, "triangle", 0.22, 0.12); }
  else if (type === "ascend") [392, 494, 587, 784].forEach((f, i) => tone(f, null, 0.4, "triangle", 0.16, i * 0.08));
}

export const currentEra = () => ERAS[state.era % ERAS.length];
export const getTotalFloors = (s = state) => s.items.reduce((sum, it) => sum + it.count * it.floors, 0);
export const getTrophyMult = () => 1 + state.unlockedTrophies.length * 0.10;
export const getFrenzyMult = () => (spells.frenzyTimer > 0 ? 3 : 1);
export const getPrestigeMult = () => (1 + state.totalSealsEarned * 0.25) * (1 + state.skills.alchemy * 0.4) * getTrophyMult() * getFrenzyMult() * (1 + getRelicBonus("gps"));
export const getCost = (it) => Math.max(1, Math.floor(it.baseCost * Math.pow(1.16, it.count) * Math.pow(0.92, state.skills.architect) * Math.max(0.4, 1 - getRelicBonus("cost"))));
export const getGps = () => state.items.reduce((sum, it) => sum + it.prod * it.count, 0) * getPrestigeMult();
export const getClickPower = () => Math.max(1, Math.floor((1 + getGps() * 0.12) * HAMMERS[Math.min(state.hammerLevel, 3)].mult * (1 + state.skills.titan * 0.6) * getPrestigeMult() * (1 + (combo.value / 100) * 4 * (1 + getRelicBonus("combo"))) * (1 + getRelicBonus("click"))));
export const getPendingPrestige = () => getTotalFloors() < 25 ? 0 : Math.floor((getTotalFloors() - 15) / 10);

export function fmt(n) {
  if (n < 1000) return Math.floor(n).toLocaleString("fr-FR");
  const u = ["k", "M", "B", "T", "Qa"]; let i = -1, v = n;
  while (v >= 1000 && i < u.length - 1) { v /= 1000; i++; }
  return v.toFixed(2) + " " + u[i];
}

let toastTimer = null;
export function showToast(msg) {
  const el = document.getElementById("toast");
  if (!el) return;
  el.textContent = msg; el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 3200);
}

export function checkTrophies() {
  let newlyUnlocked = false;
  TROPHIES.forEach((t) => {
    if (!state.unlockedTrophies.includes(t.id) && t.check(state)) {
      state.unlockedTrophies.push(t.id);
      newlyUnlocked = true;
      playSound("ascend");
      showToast(`Trophée débloqué : ${t.name} (+10% Or/s) !`);
    }
  });
  const btnCount = document.getElementById("trophy-count");
  if (btnCount) btnCount.textContent = `${state.unlockedTrophies.length}/${TROPHIES.length}`;
  return newlyUnlocked;
}

function applyOfflineProgress() {
  if (!state.lastSaveTime) return;
  const elapsedSec = Math.min(8 * 3600, Math.floor((Date.now() - state.lastSaveTime) / 1000));
  const gps = getGps();
  if (elapsedSec >= 30 && gps > 0) {
    const earned = Math.floor(gps * elapsedSec * 0.75);
    if (earned > 0) {
      state.gold += earned;
      setTimeout(() => showToast(`Absence (${Math.floor(elapsedSec / 60)} min) : +${fmt(earned)} Or récoltés !`), 700);
    }
  }
  state.lastSaveTime = Date.now();
}

export function checkRelicMilestone() {
  const floors = getTotalFloors();
  const next = state.nextRelicFloor || 10;
  if (floors < next || document.getElementById("relic-choice-modal")?.classList.contains("open")) return;

  let modal = document.getElementById("relic-choice-modal");
  if (!modal) {
    modal = document.createElement("div");
    modal.id = "relic-choice-modal";
    modal.className = "modal-backdrop";
    modal.innerHTML = `<div class="tree-modal" style="max-width:640px;"><div class="tree-header"><h2>Coffre de Relique (Palier ${next} étages !)</h2><span class="seals-pill">Choisis 1 Relique permanente</span></div><div class="tree-grid" id="relic-choices" style="grid-template-columns:repeat(3,1fr);"></div></div>`;
    document.body.appendChild(modal);
  } else {
    modal.querySelector("h2").textContent = `Coffre de Relique (Palier ${next} étages !)`;
  }

  const pool = [...RELICS].sort(() => Math.random() - 0.5).slice(0, 3);
  const grid = document.getElementById("relic-choices");
  grid.innerHTML = "";
  pool.forEach((rel) => {
    const owned = (state.relics || []).filter((id) => id === rel.id).length;
    const card = document.createElement("div");
    card.className = "skill-node unlocked";
    card.innerHTML = `<div><div class="skill-level">Possédée : ×${owned}</div><h3>${rel.name}</h3><p>${rel.desc}</p></div><button class="skill-buy-btn">Choisir cette Relique</button>`;
    card.querySelector("button").addEventListener("click", () => {
      if (!state.relics) state.relics = [];
      state.relics.push(rel.id);
      state.nextRelicFloor = next + 10;
      modal.classList.remove("open");
      playSound("ascend");
      showToast(`Relique obtenue : ${rel.name} !`);
      updateHUD("Jour");
    });
    grid.appendChild(card);
  });
  modal.classList.add("open");
}

export function initUI(callbacks) {
  applyOfflineProgress();

  const topControls = document.querySelector(".top-controls");
  if (topControls && !document.getElementById("open-trophies-btn")) {
    const btn = document.createElement("button");
    btn.id = "open-trophies-btn";
    btn.className = "icon-btn";
    btn.innerHTML = `Trophées (<span id="trophy-count">${state.unlockedTrophies.length}/${TROPHIES.length}</span>)`;
    topControls.appendChild(btn);

    const modal = document.createElement("div");
    modal.id = "trophy-modal";
    modal.className = "modal-backdrop";
    modal.innerHTML = `<div class="tree-modal"><div class="tree-header"><h2>Salle des Trophées (+10% Or/s chacun)</h2><button class="close-modal-btn" id="close-trophy-btn">Fermer</button></div><div class="tree-grid" id="trophy-grid"></div></div>`;
    document.body.appendChild(modal);

    btn.addEventListener("click", () => { renderTrophies(); modal.classList.add("open"); });
    document.getElementById("close-trophy-btn").addEventListener("click", () => modal.classList.remove("open"));
    modal.addEventListener("click", (e) => { if (e.target === modal) modal.classList.remove("open"); });
  }

  if (!document.getElementById("spell-bar")) {
    const bar = document.createElement("div");
    bar.id = "spell-bar";
    bar.style.cssText = "position:fixed;bottom:48px;left:50%;transform:translateX(-50%);display:flex;gap:10px;z-index:25;";
    bar.innerHTML = `<button id="spell-frenzy-btn" class="buy-btn" style="background:linear-gradient(135deg,#d97706,#ea580c);padding:9px 14px;border:1px solid #fde047;">Frénésie ×3 (15s)</button><button id="spell-meteor-btn" class="buy-btn" style="background:linear-gradient(135deg,#dc2626,#7e22ce);padding:9px 14px;border:1px solid #f43f5e;">Pluie de Météores</button>`;
    document.body.appendChild(bar);

    document.getElementById("spell-frenzy-btn").addEventListener("click", () => {
      if (spells.frenzyCd > 0 || spells.frenzyTimer > 0) return;
      spells.frenzyTimer = 15;
      spells.frenzyCd = 45;
      state.stats.spells += 1;
      playSound("ascend");
      checkTrophies();
      showToast("FRÉNÉSIE DU FORGERON ! Production & Clics ×3 pendant 15s !");
      if (callbacks.onFrenzyStart) callbacks.onFrenzyStart();
    });

    document.getElementById("spell-meteor-btn").addEventListener("click", () => {
      if (spells.meteorCd > 0) return;
      spells.meteorCd = 60;
      state.stats.spells += 1;
      playSound("meteor");
      checkTrophies();
      if (callbacks.onCastMeteor) callbacks.onCastMeteor();
    });
  }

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
    checkTrophies();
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
    state.nextRelicFloor = 10;
    state.items.forEach(it => it.count = 0);
    callbacks.onTowerChange(false);
    renderShop(callbacks);
    checkTrophies();
    updateHUD("Jour");
    showToast(`Ascension ! +${pend} Sceau${pend > 1 ? "x" : ""} gagné${pend > 1 ? "s" : ""} !`);
  });

  document.getElementById("reset-btn").addEventListener("click", () => {
    if (confirm("Tout effacer et revenir à l'Ère 1 ?")) {
      resetState();
      callbacks.onHammerUpgrade();
      callbacks.onTowerChange(false);
      renderShop(callbacks);
      checkTrophies();
      updateHUD("Jour");
    }
  });

  checkTrophies();
}

export function renderTrophies() {
  const grid = document.getElementById("trophy-grid");
  if (!grid) return;
  grid.innerHTML = "";
  TROPHIES.forEach((t) => {
    const ok = state.unlockedTrophies.includes(t.id);
    const node = document.createElement("div");
    node.className = "skill-node" + (ok ? " unlocked" : "");
    node.innerHTML = `<div><div class="skill-level">${ok ? "Débloqué (+10% Or/s)" : "Verrouillé"}</div><h3>${t.name}</h3><p>${t.desc}</p></div>`;
    grid.appendChild(node);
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
      checkTrophies();
      updateHUD("Jour");
    });
    list.appendChild(div);
  });
}

export function updateHUD(timeLabel) {
  checkRelicMilestone();

  const hudTop = document.querySelector(".hud-top");
  if (hudTop && !document.getElementById("quest-box")) {
    hudTop.style.pointerEvents = "auto";
    const box = document.createElement("div");
    box.id = "quest-box";
    box.style.cssText = "margin-top:8px;padding-top:7px;border-top:1px solid rgba(251,191,36,0.25);display:flex;flex-direction:column;gap:5px;font-size:0.76rem;";
    box.innerHTML = `<div style="display:flex;align-items:center;gap:8px;"><span id="combo-text" style="font-weight:800;color:#fbbf24;min-width:115px;text-align:left;">Combo Forge ×1.0</span><div style="flex:1;height:6px;background:#1e293b;border-radius:99px;overflow:hidden;"><div id="combo-fill" style="height:100%;width:0%;background:#f59e0b;transition:width 0.08s linear;"></div></div></div><div style="display:flex;justify-content:space-between;align-items:center;gap:8px;"><span id="quest-title" style="color:#e2e8f0;font-weight:700;">Objectif</span><button id="quest-claim-btn" class="buy-btn" style="padding:3px 9px;font-size:0.73rem;min-width:auto;">0/1</button></div>`;
    hudTop.appendChild(box);

    document.getElementById("quest-claim-btn").addEventListener("click", () => {
      const idx = state.questIndex || 0;
      const q = QUESTS[idx % QUESTS.length];
      const mult = Math.floor(idx / QUESTS.length) + 1;
      if (q.val(state) < q.target * mult) return;
      if (q.type === "gold") state.gold += q.reward * mult;
      else { state.seals += q.reward; state.totalSealsEarned += q.reward; }
      state.questIndex = idx + 1;
      playSound("ascend");
      showToast(`Objectif accompli : ${q.label} !`);
      updateHUD(timeLabel);
    });
  }

  const qIdx = state.questIndex || 0, q = QUESTS[qIdx % QUESTS.length], mult = Math.floor(qIdx / QUESTS.length) + 1;
  const curVal = Math.min(q.target * mult, q.val(state)), done = curVal >= q.target * mult;
  const qTitle = document.getElementById("quest-title"), qBtn = document.getElementById("quest-claim-btn");
  if (qTitle && qBtn) {
    qTitle.textContent = `${q.title}${mult > 1 ? ` (Niv.${mult})` : ""}`;
    qBtn.disabled = !done;
    qBtn.textContent = done ? `Réclamer (${q.label})` : `${curVal} / ${q.target * mult}`;
    qBtn.style.background = done ? "#16a34a" : "#334155";
  }

  const era = currentEra(), floors = getTotalFloors();
  document.getElementById("top-seals").textContent = state.seals;
  document.getElementById("era-label").textContent = `Ère ${state.era + 1} • ${era.name} (×${getPrestigeMult().toFixed(1)}) • ${timeLabel}`;
  document.getElementById("gold").textContent = fmt(state.gold) + " Or";
  document.getElementById("gps").textContent = fmt(getGps());
  document.getElementById("height-m").textContent = (12 + floors * 4).toLocaleString("fr-FR");
  document.getElementById("click-val").textContent = fmt(getClickPower());

  const curH = HAMMERS[Math.min(state.hammerLevel, 3)];
  document.getElementById("hammer-name").textContent = curH.name;
  document.getElementById("hammer-desc").textContent = curH.desc;
  const hBtn = document.getElementById("upgrade-hammer-btn");
  if (state.hammerLevel >= 3) { hBtn.disabled = true; hBtn.textContent = "Max"; }
  else { const nH = HAMMERS[state.hammerLevel + 1]; hBtn.disabled = state.gold < nH.cost; hBtn.textContent = fmt(nH.cost) + " Or"; }

  state.items.forEach((it, i) => { const b = document.getElementById("buy-" + i); if (b) b.disabled = state.gold < getCost(it); });

  const pend = getPendingPrestige(), pBtn = document.getElementById("prestige-btn"), pInfo = document.getElementById("prestige-info");
  if (pend > 0) {
    pBtn.disabled = false; pBtn.textContent = `Ascension (+${pend} Sceau${pend > 1 ? "x" : ""})`;
    pInfo.textContent = "Dépense tes Sceaux dans l'Arbre d'Ascension en haut à gauche";
  } else {
    pBtn.disabled = true; pBtn.textContent = `Ascension (${floors}/25 étages)`;
    pInfo.textContent = "Construis 25 étages pour débloquer l'Ère suivante";
  }
}
