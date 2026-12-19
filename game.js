export const SAVE_KEY = "tour_obsidienne_3d_modulaire";

export const ERAS = [
  { name: "Pierre Grise", stone: 0x64748b, roof: 0x991b1b, trim: 0xd97706, glow: 0xf59e0b, accent: 0xfbbf24 },
  { name: "Marbre Solaire", stone: 0xe2e8f0, roof: 0xd97706, trim: 0xfef08a, glow: 0xfde047, accent: 0xf59e0b },
  { name: "Obsidienne Arcane", stone: 0x1e1b2e, roof: 0x7e22ce, trim: 0x38bdf8, glow: 0xa855f7, accent: 0xc084fc },
  { name: "Cristal Céleste", stone: 0x67e8f9, roof: 0x0284c7, trim: 0xffffff, glow: 0x22d3ee, accent: 0x38bdf8 },
  { name: "Or Astral", stone: 0x451a03, roof: 0xf59e0b, trim: 0xfef08a, glow: 0xfbbf24, accent: 0xfde047 },
  { name: "Néant Étoilé", stone: 0x0f172a, roof: 0xec4899, trim: 0x67e8f9, glow: 0xf472b6, accent: 0xa855f7 }
];

export const HAMMERS = [
  { name: "Marteau en Bois", mult: 1, crit: 0.05, critMult: 4, cost: 0, head: "#a16207", stroke: "#451a03" },
  { name: "Marteau en Fer Forgé", mult: 2.5, crit: 0.10, critMult: 4, cost: 180, head: "#cbd5e1", stroke: "#1e293b" },
  { name: "Marteau Acier Runique", mult: 5.5, crit: 0.15, critMult: 4.5, cost: 1200, head: "#60a5fa", stroke: "#1e3a8a" },
  { name: "Marteau en Or Royal", mult: 12, crit: 0.20, critMult: 5, cost: 7500, head: "#fbbf24", stroke: "#78350f" },
  { name: "Marteau en Mithril", mult: 28, crit: 0.26, critMult: 5.5, cost: 48000, head: "#38bdf8", stroke: "#0c4a6e" },
  { name: "Marteau d'Obsidienne", mult: 65, crit: 0.32, critMult: 6, cost: 320000, head: "#a855f7", stroke: "#2e1065" },
  { name: "Marteau Solaire", mult: 150, crit: 0.38, critMult: 6.5, cost: 2400000, head: "#fb923c", stroke: "#7c2d12" },
  { name: "Marteau d'Éternité", mult: 360, crit: 0.45, critMult: 7.5, cost: 20000000, head: "#67e8f9", stroke: "#083344" }
];

export const BUILDS = [
  {
    id: "titan",
    name: "Marteau de Titan",
    icon: "⚔️",
    tag: "Actif • Critique",
    pros: [
      "Puissance de clic ×2.5",
      "+15% chance de Critique & Combo max ×8",
      "+80% dégâts de clic contre les Dragons"
    ],
    con: "Malus : -25% Or/s passif"
  },
  {
    id: "architect",
    name: "Seigneur-Architecte",
    icon: "🏰",
    tag: "Idle • Défense",
    pros: [
      "Or/s passif ×1.8 & coût des étages -10%",
      "Gardes & mages ×2.5 dégâts anti-Dragon",
      "Régénération continue du Bouclier"
    ],
    con: "Malus : -30% puissance de clic"
  },
  {
    id: "slayer",
    name: "Pacte du Brasier",
    icon: "🔥",
    tag: "Risque • Boss",
    pros: [
      "Butin Dragons & Météores ×2.5",
      "Or/s ×2 en Mode Siège (ou ×1.4 si Bouclier < 80%)",
      "25% chance de +1 Sceau sur Dragon normal"
    ],
    con: "Malus : Dragons +40% PV & feu plus fort"
  },
  {
    id: "alchemist",
    name: "Alchimiste Astral",
    icon: "✨",
    tag: "Synergie • Fièvre",
    pros: [
      "Charge de Fièvre ×1.9 & durée +6s",
      "Fièvre porte Clic ×4 et Or/s ×4",
      "+2% Or/s par palier de 5 étages de chaque bâtiment"
    ],
    con: "Malus : -15% Or/s hors Fièvre"
  }
];

export const MILESTONES = [10, 25, 50, 75, 100, 150, 200];

export const BUILDING_DEFS = [
  { id: "mason", name: "Étage de Garde", icon: "🧱", shortDesc: "+1 villageois • Pierre solide", baseCost: 15, prod: 1, floors: 1, growth: 1.14, unlockGold: 0 },
  { id: "workshop", name: "Atelier de Maçon", icon: "⚒️", shortDesc: "Outils & réparation facilitée", baseCost: 95, prod: 5, floors: 1, growth: 1.145, unlockGold: 30 },
  { id: "turret", name: "Échauguette & Guet", icon: "🏹", shortDesc: "+1 garde archer (DPS Dragon)", baseCost: 450, prod: 22, floors: 1, growth: 1.15, unlockGold: 200 },
  { id: "observatory", name: "Flèche d'Alchimiste", icon: "🔮", shortDesc: "+2 étages • Orbe alchimique", baseCost: 2400, prod: 95, floors: 2, growth: 1.15, unlockGold: 1000 },
  { id: "runecircle", name: "Cercle de Runes", icon: "🌀", shortDesc: "+25 Bouclier max & Fièvre+", baseCost: 14000, prod: 420, floors: 2, growth: 1.15, unlockGold: 6000 },
  { id: "skyforge", name: "Forge Céleste", icon: "🌟", shortDesc: "+3 étages • Booste le clic", baseCost: 85000, prod: 2100, floors: 3, growth: 1.155, unlockGold: 40000 },
  { id: "bastion", name: "Bastion des Dragons", icon: "🛡️", shortDesc: "Mages anti-Dragon & Bouclier+", baseCost: 520000, prod: 11000, floors: 3, growth: 1.155, unlockGold: 250000 },
  { id: "sanctuary", name: "Sanctuaire d'Éternité", icon: "👁️", shortDesc: "+4 étages • Résonance d'Ère", baseCost: 3600000, prod: 65000, floors: 4, growth: 1.16, unlockGold: 1500000 }
];

export const ASCENSION_SKILLS = [
  // Branche Forge (Actif)
  { id: "titan", branch: "forge", name: "Frappe Titanesque", desc: "+55% puissance de clic par rang", maxLevel: 10, baseCost: 1, stepCost: 1 },
  { id: "combo", branch: "forge", name: "Combo Persistant", desc: "+0.8 Combo max & déclin plus lent par rang", maxLevel: 6, baseCost: 1, stepCost: 1 },
  { id: "dragonslayer", branch: "forge", name: "Lame Draconique", desc: "+45% dégâts clic vs Dragons par rang", maxLevel: 8, baseCost: 2, stepCost: 1 },
  { id: "critcore", branch: "forge", name: "Cœur de Critique", desc: "+3% Crit & +0.4× mult Crit par rang", maxLevel: 6, baseCost: 2, stepCost: 2 },
  // Branche Royaume (Idle/Éco)
  { id: "alchemy", branch: "kingdom", name: "Alchimie Éternelle", desc: "+35% Or/s passif par rang", maxLevel: 10, baseCost: 1, stepCost: 1 },
  { id: "architect", branch: "kingdom", name: "Architecte Royal", desc: "-6% coût des étages par rang", maxLevel: 6, baseCost: 2, stepCost: 2 },
  { id: "legion", branch: "kingdom", name: "Légion d'Archers", desc: "+45% dégâts des Gardes & Mages par rang", maxLevel: 8, baseCost: 1, stepCost: 1 },
  { id: "steward", branch: "kingdom", name: "Intendant d'Or", desc: "Démarre chaque Ère avec +150×rang² Or", maxLevel: 6, baseCost: 2, stepCost: 1 },
  // Branche Arcane (Méta/Risque)
  { id: "beacon", branch: "arcane", name: "Phare Céleste", desc: "+45% butin Corbeaux, Météores & Dragons", maxLevel: 8, baseCost: 1, stepCost: 1 },
  { id: "resonance", branch: "arcane", name: "Résonance de Sceaux", desc: "+20% Sceaux gagnés à l'Ascension", maxLevel: 8, baseCost: 2, stepCost: 2 },
  { id: "aegis", branch: "arcane", name: "Bouclier Runique", desc: "+35 Bouclier max & +1.5 régén/s par rang", maxLevel: 6, baseCost: 1, stepCost: 1 },
  { id: "catalyst", branch: "arcane", name: "Catalyseur de Fièvre", desc: "+20% charge Fièvre & +2s durée par rang", maxLevel: 6, baseCost: 2, stepCost: 1 }
];

export const RUN_UPGRADES = [
  { id: "u_mason1", name: "Mortier Renforcé", desc: "Étage de Garde ×2 Or/s", cost: 120, req: (s) => getCount(s, "mason") >= 5, mult: { building: "mason", v: 2 } },
  { id: "u_click1", name: "Poignée Équilibrée", desc: "Puissance de clic ×1.8", cost: 250, req: (s) => s.stats.runClicks >= 25, mult: { click: 1.8 } },
  { id: "u_work1", name: "Grue à Poulies", desc: "Atelier de Maçon ×2 Or/s", cost: 750, req: (s) => getCount(s, "workshop") >= 5, mult: { building: "workshop", v: 2 } },
  { id: "u_synergy1", name: "Travail d'Équipe", desc: "Chaque villageois (Étage) donne +3% clic", cost: 1400, req: (s) => getCount(s, "mason") >= 10, special: "villager_click" },
  { id: "u_turret1", name: "Flèches Barbelées", desc: "Gardes ×2 dégâts & Échauguette ×2 Or/s", cost: 2800, req: (s) => getCount(s, "turret") >= 5, mult: { building: "turret", v: 2, guard: 2 } },
  { id: "u_crow1", name: "Appât Doré", desc: "Corbeaux & Météores ×1.8 butin et plus fréquents", cost: 4500, req: (s) => s.stats.runGold >= 2000, mult: { event: 1.8 } },
  { id: "u_mason2", name: "Pierre Taillée", desc: "Étage de Garde ×2.5 Or/s", cost: 9000, req: (s) => getCount(s, "mason") >= 25, mult: { building: "mason", v: 2.5 } },
  { id: "u_obs1", name: "Alambic Solaire", desc: "Flèche d'Alchimiste ×2 Or/s", cost: 16000, req: (s) => getCount(s, "observatory") >= 5, mult: { building: "observatory", v: 2 } },
  { id: "u_fever1", name: "Soufflet de Forge", desc: "Fièvre charge +40% plus vite & dure +3s", cost: 24000, req: (s) => s.stats.runGold >= 12000, special: "fever_boost" },
  { id: "u_shield1", name: "Maçonnerie de Fer", desc: "+50 Bouclier max & régén 2 PV/s", cost: 32000, req: (s) => s.stats.runDragons >= 1 || s.stats.runGold >= 18000, special: "shield_regen" },
  { id: "u_work2", name: "Scierie Automatique", desc: "Atelier de Maçon ×2.5 Or/s", cost: 55000, req: (s) => getCount(s, "workshop") >= 20, mult: { building: "workshop", v: 2.5 } },
  { id: "u_click2", name: "Tranchant Incandescent", desc: "Clic ×2.2 & +5% Critique", cost: 75000, req: (s) => s.stats.runGold >= 35000, mult: { click: 2.2, crit: 0.05 } },
  { id: "u_rune1", name: "Glyphes de Prospérité", desc: "Cercle de Runes ×2 Or/s", cost: 110000, req: (s) => getCount(s, "runecircle") >= 5, mult: { building: "runecircle", v: 2 } },
  { id: "u_turret2", name: "Carreaux Runiques", desc: "Gardes ×2.2 dégâts & Échauguette ×2.5", cost: 160000, req: (s) => getCount(s, "turret") >= 20, mult: { building: "turret", v: 2.5, guard: 2.2 } },
  { id: "u_global1", name: "Décret Royal", desc: "Toute la production Or/s ×1.5", cost: 260000, req: (s) => getTotalFloorsRaw(s) >= 40, mult: { global: 1.5 } },
  { id: "u_obs2", name: "Quintessence", desc: "Flèche d'Alchimiste ×2.5 Or/s", cost: 420000, req: (s) => getCount(s, "observatory") >= 15, mult: { building: "observatory", v: 2.5 } },
  { id: "u_forge1", name: "Cœur d'Étoile", desc: "Forge Céleste ×2 Or/s & Clic ×1.8", cost: 680000, req: (s) => getCount(s, "skyforge") >= 5, mult: { building: "skyforge", v: 2, click: 1.8 } },
  { id: "u_bounty", name: "Chasseur de Trophées", desc: "Butin des Dragons ×2", cost: 950000, req: (s) => s.stats.totalDragons >= 3 || s.stats.runGold >= 450000, mult: { dragonLoot: 2 } },
  { id: "u_bastion1", name: "Chevaliers d'Obsidienne", desc: "Bastion ×2 Or/s & Gardes ×2", cost: 3200000, req: (s) => getCount(s, "bastion") >= 5, mult: { building: "bastion", v: 2, guard: 2 } },
  { id: "u_global2", name: "Couronne d'Obsidienne", desc: "Tout Or/s ×1.75 & Clic ×1.75", cost: 8500000, req: (s) => getTotalFloorsRaw(s) >= 85, mult: { global: 1.75, click: 1.75 } },
  { id: "u_sanc1", name: "Chœur Éternel", desc: "Sanctuaire d'Éternité ×2.5 Or/s", cost: 24000000, req: (s) => getCount(s, "sanctuary") >= 3, mult: { building: "sanctuary", v: 2.5 } },
  { id: "u_global3", name: "Apothéose", desc: "Or/s ×2.2 & Butin Dragons ×1.5", cost: 75000000, req: (s) => getTotalFloorsRaw(s) >= 130, mult: { global: 2.2, dragonLoot: 1.5 } }
];

export const ACHIEVEMENTS = [
  { id: "a_click1", icon: "🔨", name: "Premier Coup", desc: "Frapper la tour 1 fois", check: (s) => s.stats.totalClicks >= 1 },
  { id: "a_click100", icon: "💪", name: "Bras d'Acier", desc: "Atteindre 150 coups de marteau", check: (s) => s.stats.totalClicks >= 150 },
  { id: "a_click1k", icon: "⚡", name: "Marteau Inlassable", desc: "Atteindre 1 000 coups", check: (s) => s.stats.totalClicks >= 1000 },
  { id: "a_combo", icon: "🔥", name: "En Feu !", desc: "Atteindre un Combo ×3.5", check: (s) => s.stats.bestCombo >= 3.5 },
  { id: "a_fever", icon: "🌟", name: "Fièvre Forge", desc: "Déclencher la Fièvre 1 fois", check: (s) => s.stats.totalFevers >= 1 },
  { id: "a_f10", icon: "🏠", name: "Donjon Modeste", desc: "Atteindre 10 étages", check: (s) => s.stats.bestFloors >= 10 },
  { id: "a_f25", icon: "🏰", name: "Tour Royale", desc: "Atteindre 25 étages", check: (s) => s.stats.bestFloors >= 25 },
  { id: "a_f60", icon: "🗼", name: "Gratte-Ciel Arcanique", desc: "Atteindre 60 étages", check: (s) => s.stats.bestFloors >= 60 },
  { id: "a_f120", icon: "☁️", name: "Dans les Nuages", desc: "Atteindre 120 étages", check: (s) => s.stats.bestFloors >= 120 },
  { id: "a_gold10k", icon: "💰", name: "Coffre Plein", desc: "Cumuler 10k Or au total", check: (s) => s.stats.totalGold >= 10000 },
  { id: "a_gold1m", icon: "💎", name: "Trésor Impérial", desc: "Cumuler 1M Or au total", check: (s) => s.stats.totalGold >= 1000000 },
  { id: "a_gold1b", icon: "👑", name: "Empereur d'Or", desc: "Cumuler 1B Or au total", check: (s) => s.stats.totalGold >= 1000000000 },
  { id: "a_crow", icon: "🐦", name: "Œil de Faucon", desc: "Intercepter 3 Corbeaux / Météores", check: (s) => s.stats.totalEvents >= 3 },
  { id: "a_dragon1", icon: "🐉", name: "Tueur de Braise", desc: "Vaincre votre 1er Dragon", check: (s) => s.stats.totalDragons >= 1 },
  { id: "a_dragon10", icon: "⚔️", name: "Fléau des Dragons", desc: "Vaincre 10 Dragons", check: (s) => s.stats.totalDragons >= 10 },
  { id: "a_ancient", icon: "💜", name: "Chasseur d'Anciens", desc: "Terrasser un Dragon Ancien", check: (s) => s.stats.totalAncients >= 1 },
  { id: "a_asc1", icon: "✦", name: "Renaissance", desc: "Accomplir votre 1re Ascension", check: (s) => s.era >= 1 },
  { id: "a_build", icon: "📜", name: "Voie Choisie", desc: "Adopter une Voie de Build", check: (s) => s.build !== "none" }
];

// --- ÉTAT PERSISTÉ & ÉTAT DYNAMIQUE ---
export function defaultState() {
  return {
    version: 2,
    gold: 0,
    era: 0,
    seals: 0,
    totalSealsEarned: 0,
    bonusRunSeals: 0,
    hammerLevel: 0,
    build: "none",
    buildSwappedFree: true,
    riskMode: false,
    buyMult: "1",
    lastSavedAt: Date.now(),
    skills: {
      titan: 0, combo: 0, dragonslayer: 0, critcore: 0,
      alchemy: 0, architect: 0, legion: 0, steward: 0,
      beacon: 0, resonance: 0, aegis: 0, catalyst: 0
    },
    counts: Object.fromEntries(BUILDING_DEFS.map(b => [b.id, 0])),
    upgrades: [],
    achievements: [],
    stats: {
      runGold: 0,
      totalGold: 0,
      runClicks: 0,
      totalClicks: 0,
      bestCombo: 1,
      runDragons: 0,
      totalDragons: 0,
      totalAncients: 0,
      totalEvents: 0,
      totalFevers: 0,
      bestFloors: 0
    }
  };
}

function loadAndMigrateState() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return defaultState();
    const p = JSON.parse(raw);
    const def = defaultState();
    const merged = {
      ...def,
      ...p,
      skills: { ...def.skills, ...(p.skills || {}) },
      counts: { ...def.counts, ...(p.counts || {}) },
      stats: { ...def.stats, ...(p.stats || {}) },
      upgrades: Array.isArray(p.upgrades) ? p.upgrades : [],
      achievements: Array.isArray(p.achievements) ? p.achievements : []
    };
    // Migration depuis la v1 (items[])
    if (Array.isArray(p.items)) {
      p.items.forEach(it => {
        if (it && it.id && typeof it.count === "number" && merged.counts[it.id] !== undefined) {
          merged.counts[it.id] = Math.max(merged.counts[it.id], it.count);
        }
      });
    }
    if (!p.version || p.version < 2) {
      merged.stats.totalGold = Math.max(merged.stats.totalGold, merged.gold || 0);
      merged.stats.runGold = Math.max(merged.stats.runGold, merged.gold || 0);
      merged.version = 2;
    }
    return merged;
  } catch {
    return defaultState();
  }
}

export let state = loadAndMigrateState();

export const runtime = {
  combo: 1.0,
  comboTimer: 0,
  fever: 0,
  feverActive: false,
  feverTimeLeft: 0,
  triumphTimeLeft: 0,
  burnTimeLeft: 0,
  shield: 100,
  timeLabel: "Jour",
  dragonsDefeatedThisEra: 0,
  activeTab: "tower",
  activeModalTab: "builds"
};

runtime.shield = 100;

export function saveGame() {
  state.lastSavedAt = Date.now();
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  } catch { /* ignore quota */ }
}

export function resetState() {
  localStorage.removeItem(SAVE_KEY);
  state = defaultState();
  runtime.combo = 1;
  runtime.comboTimer = 0;
  runtime.fever = 0;
  runtime.feverActive = false;
  runtime.feverTimeLeft = 0;
  runtime.triumphTimeLeft = 0;
  runtime.burnTimeLeft = 0;
  runtime.shield = getMaxShield();
  runtime.dragonsDefeatedThisEra = 0;
}

// --- UTILITAIRES ---
export function getCount(s, id) {
  return (s.counts && s.counts[id]) || 0;
}

function getTotalFloorsRaw(s) {
  return BUILDING_DEFS.reduce((sum, b) => sum + getCount(s, b.id) * b.floors, 0);
}

export const getBuildingDef = (id) => BUILDING_DEFS.find(b => b.id === id);
export const currentEra = () => ERAS[state.era % ERAS.length];
export const currentBuild = () => BUILDS.find(b => b.id === state.build) || null;
export const getTotalFloors = () => getTotalFloorsRaw(state);
export const getUnlockedBuildingsCount = () => BUILDING_DEFS.filter(b => isBuildingUnlocked(b)).length;

export function isBuildingUnlocked(b) {
  return b.unlockGold === 0 || state.stats.runGold >= b.unlockGold || getCount(state, b.id) > 0;
}

export function hasUpgrade(id) {
  return state.upgrades.includes(id);
}

export function getMilestoneMult(count) {
  let m = 1;
  for (const t of MILESTONES) if (count >= t) m *= 2;
  return m;
}

export function getNextMilestone(count) {
  for (const t of MILESTONES) if (count < t) return t;
  return null;
}

export function getAchievementBonus() {
  return 1 + state.achievements.length * 0.05;
}

export function getMaxShield() {
  const base = 100;
  const fromRunes = getCount(state, "runecircle") * 25;
  const fromBastion = getCount(state, "bastion") * 15;
  const fromSkill = state.skills.aegis * 35;
  const fromUpg = hasUpgrade("u_shield1") ? 50 : 0;
  return base + fromRunes + fromBastion + fromSkill + fromUpg;
}

export function getShieldRegen() {
  let r = state.skills.aegis * 1.5;
  if (state.build === "architect") r += 2.2;
  if (hasUpgrade("u_shield1")) r += 2;
  r += getCount(state, "workshop") * 0.15;
  return r;
}

export function getRepairCost() {
  const missing = Math.max(0, getMaxShield() - runtime.shield);
  if (missing <= 0 && runtime.burnTimeLeft <= 0) return 0;
  const base = Math.max(25, Math.floor(getGps() * 8 + missing * 1.5));
  const disc = Math.max(0.4, 1 - getCount(state, "workshop") * 0.03);
  return Math.max(15, Math.floor(base * disc));
}

export function getMaxCombo() {
  let max = 4.0 + state.skills.combo * 0.8;
  if (state.build === "titan") max += 4.0;
  return max;
}

export function getFeverDuration() {
  let d = 12 + state.skills.catalyst * 2;
  if (state.build === "alchemist") d += 6;
  if (hasUpgrade("u_fever1")) d += 3;
  return d;
}

export function getFeverChargeMult() {
  let m = 1 + state.skills.catalyst * 0.2;
  if (state.build === "alchemist") m *= 1.9;
  if (hasUpgrade("u_fever1")) m *= 1.4;
  m *= 1 + Math.min(0.6, getCount(state, "runecircle") * 0.04);
  return m;
}

// --- COÛTS BULK ---
export function getCostDiscount() {
  let d = Math.pow(0.94, state.skills.architect);
  if (state.build === "architect") d *= 0.90;
  return d;
}

export function getSingleCost(b, countOverride = null) {
  const c = countOverride === null ? getCount(state, b.id) : countOverride;
  return Math.max(1, Math.floor(b.baseCost * Math.pow(b.growth, c) * getCostDiscount()));
}

export function getBulkBuyInfo(b, mode = state.buyMult) {
  const start = getCount(state, b.id);
  const disc = getCostDiscount();
  const r = b.growth;
  const first = b.baseCost * Math.pow(r, start) * disc;

  const totalCostFor = (n) => {
    if (n <= 0) return 0;
    if (n === 1) return Math.max(1, Math.floor(first));
    return Math.max(1, Math.floor(first * (Math.pow(r, n) - 1) / (r - 1)));
  };

  if (mode === "1") return { qty: 1, cost: totalCostFor(1) };
  if (mode === "10") return { qty: 10, cost: totalCostFor(10) };

  // MAX
  let qty = 0;
  if (state.gold >= totalCostFor(1)) {
    const est = Math.floor(Math.log(1 + state.gold * (r - 1) / Math.max(1, first)) / Math.log(r));
    qty = Math.max(1, Math.min(500, est));
    while (totalCostFor(qty + 1) <= state.gold && qty < 500) qty++;
    while (qty > 1 && totalCostFor(qty) > state.gold) qty--;
  }
  return { qty: Math.max(1, qty), cost: totalCostFor(Math.max(1, qty)), canAfford: state.gold >= totalCostFor(1) };
}

// --- PRODUCTION & MULTIPLICATEURS ---
export function getGlobalGoldMult() {
  let m = (1 + state.totalSealsEarned * 0.25) * getAchievementBonus();
  if (state.riskMode) m *= 1.6;
  if (runtime.triumphTimeLeft > 0) m *= 1.5;
  if (runtime.burnTimeLeft > 0) m *= 0.7;
  if (state.build === "slayer") {
    if (state.riskMode) m *= 2.0;
    else if (runtime.shield < getMaxShield() * 0.8) m *= 1.4;
  }
  RUN_UPGRADES.forEach(u => {
    if (u.mult && u.mult.global && hasUpgrade(u.id)) m *= u.mult.global;
  });
  return m;
}

export function getBuildingGps(b) {
  const c = getCount(state, b.id);
  if (c <= 0) return 0;
  let prod = b.prod * c * getMilestoneMult(c);
  RUN_UPGRADES.forEach(u => {
    if (u.mult && u.mult.building === b.id && hasUpgrade(u.id)) prod *= u.mult.v;
  });
  return prod;
}

export function getRawGps() {
  let sum = BUILDING_DEFS.reduce((s, b) => s + getBuildingGps(b), 0);
  if (state.build === "alchemist") {
    const synergyStacks = BUILDING_DEFS.reduce((s, b) => s + Math.floor(getCount(state, b.id) / 5), 0);
    sum *= 1 + synergyStacks * 0.02;
  }
  return sum;
}

export function getGpsMultiplier() {
  let m = getGlobalGoldMult() * (1 + state.skills.alchemy * 0.35);
  if (state.build === "titan") m *= 0.75;
  else if (state.build === "architect") m *= 1.8;
  else if (state.build === "alchemist") m *= runtime.feverActive ? 4.0 : 0.85;
  if (runtime.feverActive && state.build !== "alchemist") m *= 2.0;
  return m;
}

export function getGps() {
  return getRawGps() * getGpsMultiplier();
}

export function getCritChance() {
  const h = HAMMERS[Math.min(state.hammerLevel, HAMMERS.length - 1)];
  let c = h.crit + state.skills.critcore * 0.03;
  if (state.build === "titan") c += 0.15;
  if (hasUpgrade("u_click2")) c += 0.05;
  return Math.min(0.85, c);
}

export function getCritMult() {
  const h = HAMMERS[Math.min(state.hammerLevel, HAMMERS.length - 1)];
  return h.critMult + state.skills.critcore * 0.4;
}

export function getClickPower(includeCombo = true) {
  const h = HAMMERS[Math.min(state.hammerLevel, HAMMERS.length - 1)];
  const skyforgePct = 0.015 * Math.min(20, getCount(state, "skyforge"));
  const base = 1 + getGps() * (0.08 + skyforgePct);
  let m = h.mult * (1 + state.skills.titan * 0.55) * getGlobalGoldMult();
  if (hasUpgrade("u_synergy1")) m *= 1 + Math.min(1.5, getCount(state, "mason") * 0.03);
  RUN_UPGRADES.forEach(u => {
    if (u.mult && u.mult.click && hasUpgrade(u.id)) m *= u.mult.click;
  });
  if (state.build === "titan") m *= 2.5;
  else if (state.build === "architect") m *= 0.7;
  if (runtime.triumphTimeLeft > 0) m *= 1.25;
  if (runtime.feverActive) m *= state.build === "alchemist" ? 4.0 : 3.0;
  if (includeCombo) m *= runtime.combo;
  return Math.max(1, Math.floor(base * m));
}

export function getGuardDps() {
  const archers = Math.max(0, getCount(state, "turret"));
  const knights = Math.max(0, getCount(state, "bastion"));
  let base = archers * 3.5 + knights * 18;
  if (base <= 0) return 0;
  let m = 1 + state.skills.legion * 0.45;
  if (state.build === "architect") m *= 2.5;
  RUN_UPGRADES.forEach(u => {
    if (u.mult && u.mult.guard && hasUpgrade(u.id)) m *= u.mult.guard;
  });
  return base * m;
}

export function getDragonClickDmg(isCrit = false) {
  let dmg = (14 + state.hammerLevel * 14) * (1 + state.skills.dragonslayer * 0.45);
  if (state.build === "titan") dmg *= 1.8;
  if (runtime.feverActive) dmg *= 1.8;
  if (isCrit) dmg *= 1.75;
  return Math.max(10, Math.floor(dmg));
}

export function getEventLootMult() {
  let m = 1 + state.skills.beacon * 0.45;
  if (state.riskMode) m *= 1.5;
  if (state.build === "slayer") m *= 2.5;
  if (hasUpgrade("u_crow1")) m *= 1.8;
  return m;
}

export function getDragonLootMult() {
  let m = getEventLootMult();
  RUN_UPGRADES.forEach(u => {
    if (u.mult && u.mult.dragonLoot && hasUpgrade(u.id)) m *= u.mult.dragonLoot;
  });
  return m;
}

export function canAscend() {
  return getTotalFloors() >= 25 || state.stats.runGold >= 50000;
}

export function getPendingSealsRaw() {
  if (!canAscend()) return 0;
  const fromGold = Math.floor(Math.pow(state.stats.runGold / 14000, 0.43));
  const fromFloors = Math.floor(Math.max(0, getTotalFloors() - 15) / 10);
  const base = Math.max(1, fromGold + fromFloors);
  let mult = 1 + state.skills.resonance * 0.2;
  if (state.riskMode) mult *= 1.15;
  return Math.floor(base * mult) + (state.bonusRunSeals || 0);
}

export function getNextSealProgress() {
  const floors = getTotalFloors();
  if (!canAscend()) {
    return Math.min(1, Math.max(floors / 25, state.stats.runGold / 50000));
  }
  const exact = Math.pow(state.stats.runGold / 14000, 0.43);
  return Math.min(1, Math.max(0.05, exact - Math.floor(exact)));
}

export function addGold(amount) {
  if (amount <= 0 || !isFinite(amount)) return;
  state.gold += amount;
  state.stats.runGold += amount;
  state.stats.totalGold += amount;
}

export function chargeFever(rawAmount) {
  if (runtime.feverActive) return;
  const wasReady = runtime.fever >= 100;
  runtime.fever = Math.min(100, runtime.fever + rawAmount * getFeverChargeMult());
  if (!wasReady && runtime.fever >= 100) {
    playSound("feverReady");
    showToast("⚡ Fièvre prête ! Appuie sur Espace ou clique le bouton !", "arcane");
  }
}

export function activateFever(callbacks, free = false) {
  if (!free && (runtime.feverActive || runtime.fever < 100)) return false;
  if (!free) runtime.fever = 0;
  runtime.feverActive = true;
  runtime.feverTimeLeft = getFeverDuration();
  state.stats.totalFevers += 1;
  playSound("fever");
  flashScreen("fever");
  showToast(`🔥 FIÈVRE FORGE ACTIVE (${runtime.feverTimeLeft.toFixed(0)}s) !`, "arcane");
  if (callbacks && callbacks.onFeverStart) callbacks.onFeverStart();
  checkAchievements(callbacks);
  return true;
}

export function registerComboHit() {
  const gain = state.build === "titan" ? 0.16 : 0.11;
  runtime.combo = Math.min(getMaxCombo(), runtime.combo + gain);
  runtime.comboTimer = 2.6 + state.skills.combo * 0.25;
  if (runtime.combo > state.stats.bestCombo) {
    state.stats.bestCombo = Number(runtime.combo.toFixed(2));
  }
}

export function tickTimers(dt) {
  if (runtime.comboTimer > 0) {
    runtime.comboTimer -= dt;
    if (runtime.comboTimer <= 0) {
      runtime.combo = Math.max(1, runtime.combo - dt * 1.4);
      if (runtime.combo > 1.01) runtime.comboTimer = 0.05;
      else runtime.combo = 1;
    }
  }
  if (runtime.feverActive) {
    runtime.feverTimeLeft -= dt;
    if (runtime.feverTimeLeft <= 0) {
      runtime.feverActive = false;
      runtime.feverTimeLeft = 0;
      runtime.fever = 0;
    }
  }
  if (runtime.triumphTimeLeft > 0) runtime.triumphTimeLeft = Math.max(0, runtime.triumphTimeLeft - dt);
  if (runtime.burnTimeLeft > 0) runtime.burnTimeLeft = Math.max(0, runtime.burnTimeLeft - dt);

  const maxS = getMaxShield();
  if (runtime.shield > maxS) runtime.shield = maxS;
  if (runtime.shield < maxS && runtime.burnTimeLeft <= 0) {
    runtime.shield = Math.min(maxS, runtime.shield + getShieldRegen() * dt);
  }
}

// --- FORMATAGE ---
export function fmt(n) {
  if (!isFinite(n)) return "0";
  const abs = Math.abs(n);
  if (abs < 1000) return Math.floor(n).toLocaleString("fr-FR");
  const u = ["k", "M", "B", "T", "Qa", "Qi", "Sx", "Sp"];
  let i = -1, v = n;
  while (Math.abs(v) >= 1000 && i < u.length - 1) { v /= 1000; i++; }
  return (Math.abs(v) >= 100 ? v.toFixed(1) : v.toFixed(2)) + " " + u[i];
}

export function fmtTime(sec) {
  const s = Math.max(0, Math.ceil(sec));
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  return `${m}m ${s % 60}s`;
}

// --- AUDIO PROCÉDURAL ---
let audioCtx = null;
let soundEnabled = true;
const lastSoundAt = {};

export function playSound(type, pitchScale = 1) {
  if (!soundEnabled) return;
  const nowMs = performance.now();
  const minGap = type === "arrow" ? 90 : type === "hammer" ? 35 : 25;
  if (lastSoundAt[type] && nowMs - lastSoundAt[type] < minGap) return;
  lastSoundAt[type] = nowMs;

  if (!audioCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (Ctx) audioCtx = new Ctx();
  }
  if (!audioCtx) return;
  if (audioCtx.state === "suspended") audioCtx.resume();
  const now = audioCtx.currentTime;

  const tone = (freq, endFreq, dur, wave, vol, delay = 0) => {
    const o = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    o.type = wave;
    o.frequency.setValueAtTime(Math.max(40, freq), now + delay);
    if (endFreq) o.frequency.exponentialRampToValueAtTime(Math.max(30, endFreq), now + delay + dur);
    g.gain.setValueAtTime(0.0001, now + delay);
    g.gain.linearRampToValueAtTime(vol, now + delay + 0.008);
    g.gain.exponentialRampToValueAtTime(0.001, now + delay + dur);
    o.connect(g).connect(audioCtx.destination);
    o.start(now + delay);
    o.stop(now + delay + dur + 0.02);
  };

  if (type === "hammer") tone(210 * pitchScale, 68, 0.1, "sine", 0.17);
  else if (type === "crit") {
    tone(520 * pitchScale, 150, 0.13, "triangle", 0.24);
    tone(1040 * pitchScale, 780, 0.16, "sine", 0.11, 0.02);
  } else if (type === "buy") {
    tone(523, null, 0.18, "triangle", 0.14, 0);
    tone(659, null, 0.22, "triangle", 0.14, 0.06);
  } else if (type === "upgrade") {
    [440, 554, 659].forEach((f, i) => tone(f, null, 0.2, "triangle", 0.14, i * 0.055));
  } else if (type === "crow") {
    tone(880, 620, 0.09, "sawtooth", 0.09, 0);
    tone(1120, 860, 0.11, "triangle", 0.11, 0.09);
  } else if (type === "meteor") {
    [587, 784, 987, 1174].forEach((f, i) => tone(f, null, 0.22, "sine", 0.12, i * 0.05));
  } else if (type === "arrow") {
    tone(720, 310, 0.065, "sine", 0.045);
  } else if (type === "fireball") {
    tone(180, 52, 0.28, "sawtooth", 0.15);
    tone(95, 38, 0.34, "square", 0.06, 0.02);
  } else if (type === "dragonRoar") {
    tone(160, 82, 0.45, "sawtooth", 0.16, 0);
    tone(118, 60, 0.52, "triangle", 0.14, 0.08);
  } else if (type === "victory") {
    [392, 494, 587, 784, 988].forEach((f, i) => tone(f, null, 0.32, "triangle", 0.14, i * 0.07));
  } else if (type === "ascend") {
    [293, 392, 494, 587, 784, 1174].forEach((f, i) => tone(f, null, 0.45, "triangle", 0.15, i * 0.075));
  } else if (type === "fever") {
    [440, 659, 880, 1318].forEach((f, i) => tone(f, f * 1.03, 0.32, "sawtooth", 0.07, i * 0.04));
  } else if (type === "feverReady") {
    tone(660, null, 0.16, "sine", 0.12, 0);
    tone(880, null, 0.25, "sine", 0.12, 0.09);
  } else if (type === "ach") {
    [587, 740, 880].forEach((f, i) => tone(f, null, 0.24, "sine", 0.11, i * 0.06));
  } else if (type === "error") {
    tone(160, 115, 0.14, "sawtooth", 0.09);
  }
}

// --- TOAST, FLASH & TEXTES FLOTTANTS ---
let toastTimer = null;
export function showToast(msg, variant = "") {
  const el = document.getElementById("toast");
  if (!el) return;
  el.textContent = msg;
  el.className = "toast show" + (variant ? " " + variant : "");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 2700);
}

let flashTimer = null;
export function flashScreen(kind, duration = 220) {
  const el = document.getElementById("screen-flash");
  if (!el) return;
  el.className = "screen-flash " + kind;
  clearTimeout(flashTimer);
  flashTimer = setTimeout(() => { el.className = "screen-flash"; }, duration);
}

export function spawnFloatingText(x, y, text, kind = "") {
  const layer = document.getElementById("floating-layer");
  if (!layer) return;
  // Limite pour garder 60fps même lors de gros clics
  while (layer.children.length > 28) layer.removeChild(layer.firstChild);
  const el = document.createElement("div");
  el.className = "float-text" + (kind ? " " + kind : "");
  el.textContent = text;
  const jitterX = (Math.random() - 0.5) * 26;
  el.style.left = `${x + jitterX}px`;
  el.style.top = `${y}px`;
  layer.appendChild(el);
  setTimeout(() => el.remove(), 1450);
}

// --- HAUTS FAITS ---
let unseenAchCount = 0;

export function checkAchievements(callbacks) {
  const floors = getTotalFloors();
  if (floors > state.stats.bestFloors) state.stats.bestFloors = floors;
  let unlockedNow = 0;
  for (const a of ACHIEVEMENTS) {
    if (state.achievements.includes(a.id)) continue;
    if (a.check(state)) {
      state.achievements.push(a.id);
      unlockedNow++;
      unseenAchCount++;
      playSound("ach");
      showToast(`🏆 Haut Fait : ${a.name} (+5% Or permanent) !`, "success");
    }
  }
  if (unlockedNow > 0 && runtime.activeTab === "challenges") {
    unseenAchCount = 0;
    renderAchievements();
  }
  if (unlockedNow > 0 && callbacks && callbacks.onAchievement) {
    callbacks.onAchievement();
  }
}

// --- OFFLINE PROGRESS ---
export function handleOfflineProgress() {
  const now = Date.now();
  const elapsedSec = Math.min(8 * 3600, Math.max(0, (now - (state.lastSavedAt || now)) / 1000));
  if (elapsedSec < 45) return;
  const gps = getGps();
  if (gps < 0.5) return;
  const gain = Math.floor(gps * elapsedSec * 0.5);
  if (gain <= 0) return;
  addGold(gain);
  const modal = document.getElementById("offline-modal");
  document.getElementById("offline-desc").textContent =
    `Absent ${fmtTime(elapsedSec)} : tes bâtisseurs ont produit à 50% de rendement.`;
  document.getElementById("offline-gain").textContent = `+${fmt(gain)} Or`;
  modal.classList.add("open");
}

// --- INITIALISATION UI & ÉVÉNEMENTS ---
export function initUI(callbacks) {
  // Onglets panneau droit
  document.querySelectorAll(".tab-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const tab = btn.dataset.tab;
      runtime.activeTab = tab;
      document.querySelectorAll(".tab-btn").forEach(b => b.classList.toggle("active", b === btn));
      document.querySelectorAll(".tab-pane").forEach(p => p.classList.toggle("active", p.id === "tab-" + tab));
      if (tab === "upgrades") renderUpgrades(callbacks);
      if (tab === "challenges") {
        unseenAchCount = 0;
        renderAchievements();
        renderStats();
      }
      updateHUD(runtime.timeLabel, true);
    });
  });

  // Onglets modale Voies / Arbre
  document.querySelectorAll(".modal-tab").forEach(btn => {
    btn.addEventListener("click", () => {
      const mtab = btn.dataset.mtab;
      runtime.activeModalTab = mtab;
      document.querySelectorAll(".modal-tab").forEach(b => b.classList.toggle("active", b === btn));
      document.querySelectorAll(".modal-pane").forEach(p => p.classList.toggle("active", p.id === "mtab-" + mtab));
    });
  });

  // Buy mult ×1 / ×10 / MAX
  document.querySelectorAll(".mult-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      state.buyMult = btn.dataset.mult;
      document.querySelectorAll(".mult-btn").forEach(b => b.classList.toggle("active", b === btn));
      renderShop(callbacks);
      updateHUD(runtime.timeLabel, true);
    });
  });

  // Son
  document.getElementById("sound-btn").addEventListener("click", (e) => {
    soundEnabled = !soundEnabled;
    e.currentTarget.textContent = soundEnabled ? "🔊 Son" : "🔇 Muet";
    e.currentTarget.classList.toggle("active", soundEnabled);
    if (soundEnabled) playSound("buy");
  });

  // Photo
  document.getElementById("photo-btn").addEventListener("click", (e) => {
    const on = document.body.classList.toggle("photo-mode");
    e.currentTarget.textContent = on ? "Quitter Photo" : "📷 Photo";
    e.currentTarget.classList.toggle("active", on);
  });

  // Pacte de risque (2 boutons synchronisés)
  const toggleRisk = () => {
    state.riskMode = !state.riskMode;
    playSound(state.riskMode ? "dragonRoar" : "buy");
    showToast(
      state.riskMode ? "⚔ Pacte de Risque ACTIVÉ ! Or ×1.6, Dragons renforcés !" : "Pacte de Risque désactivé.",
      state.riskMode ? "danger" : ""
    );
    if (callbacks.onRiskToggle) callbacks.onRiskToggle(state.riskMode);
    updateHUD(runtime.timeLabel, true);
  };
  document.getElementById("risk-quick-btn").addEventListener("click", toggleRisk);
  document.getElementById("risk-toggle-btn").addEventListener("click", toggleRisk);

  // Fièvre
  document.getElementById("fever-btn").addEventListener("click", () => activateFever(callbacks));

  // Réparer le bouclier
  document.getElementById("repair-btn").addEventListener("click", () => {
    const cost = getRepairCost();
    if (cost <= 0 || state.gold < cost) return;
    state.gold -= cost;
    runtime.shield = getMaxShield();
    runtime.burnTimeLeft = 0;
    playSound("upgrade");
    showToast("🛡 Bouclier intégralement restauré !", "success");
    updateHUD(runtime.timeLabel, true);
  });

  // Modale Arbre & Voies
  const treeModal = document.getElementById("tree-modal");
  const openTree = () => {
    renderBuilds(callbacks);
    renderSkillTree(callbacks);
    document.getElementById("modal-seals").textContent = state.seals;
    treeModal.classList.add("open");
  };
  document.getElementById("open-tree-btn").addEventListener("click", openTree);
  document.getElementById("close-tree-btn").addEventListener("click", () => treeModal.classList.remove("open"));
  treeModal.addEventListener("click", (e) => { if (e.target === treeModal) treeModal.classList.remove("open"); });

  // Respec Arbre
  document.getElementById("respec-btn").addEventListener("click", () => {
    let refund = 0;
    for (const sk of ASCENSION_SKILLS) {
      const lvl = state.skills[sk.id] || 0;
      for (let i = 0; i < lvl; i++) refund += sk.baseCost + i * sk.stepCost;
      state.skills[sk.id] = 0;
    }
    if (refund <= 0) { showToast("Aucun Sceau à rembourser."); return; }
    state.seals += refund;
    playSound("ascend");
    showToast(`Arbre réinitialisé : +${refund} Sceaux remboursés !`, "arcane");
    renderSkillTree(callbacks);
    renderShop(callbacks);
    updateHUD(runtime.timeLabel, true);
  });

  // Fermer offline modal
  document.getElementById("close-offline-btn").addEventListener("click", () => {
    document.getElementById("offline-modal").classList.remove("open");
    playSound("victory");
  });

  // Forger marteau
  document.getElementById("upgrade-hammer-btn").addEventListener("click", () => {
    if (state.hammerLevel >= HAMMERS.length - 1) return;
    const next = HAMMERS[state.hammerLevel + 1];
    if (state.gold < next.cost) return;
    state.gold -= next.cost;
    state.hammerLevel += 1;
    callbacks.onHammerUpgrade();
    playSound("upgrade");
    flashScreen("loot", 180);
    showToast(`⚒ Forgé : ${next.name} !`, "success");
    updateHUD(runtime.timeLabel, true);
  });

  // Ascension
  document.getElementById("prestige-btn").addEventListener("click", () => {
    const pend = getPendingSealsRaw();
    if (pend <= 0) return;
    callbacks.onAscend();
    playSound("ascend");
    flashScreen("ascend", 420);
    state.seals += pend;
    state.totalSealsEarned += pend;
    state.bonusRunSeals = 0;
    state.era += 1;
    state.buildSwappedFree = true;
    const startGold = state.skills.steward > 0 ? 150 * state.skills.steward * state.skills.steward : 0;
    state.gold = startGold;
    state.hammerLevel = 0;
    state.upgrades = [];
    state.stats.runGold = startGold;
    state.stats.runClicks = 0;
    state.stats.runDragons = 0;
    BUILDING_DEFS.forEach(b => state.counts[b.id] = 0);

    runtime.combo = 1;
    runtime.comboTimer = 0;
    runtime.fever = 0;
    runtime.feverActive = false;
    runtime.feverTimeLeft = 0;
    runtime.triumphTimeLeft = 0;
    runtime.burnTimeLeft = 0;
    runtime.shield = getMaxShield();
    runtime.dragonsDefeatedThisEra = 0;

    callbacks.onHammerUpgrade();
    callbacks.onTowerChange(false);
    renderShop(callbacks);
    renderUpgrades(callbacks);
    checkAchievements(callbacks);
    updateHUD(runtime.timeLabel, true);
    showToast(`✦ Ascension vers l'Ère ${state.era + 1} ! +${pend} Sceau${pend > 1 ? "x" : ""} !`, "arcane");
    saveGame();
  });

  // Export / Import / Reset
  document.getElementById("export-btn").addEventListener("click", () => {
    saveGame();
    const encoded = btoa(unescape(encodeURIComponent(JSON.stringify(state))));
    if (navigator.clipboard) {
      navigator.clipboard.writeText(encoded).then(
        () => showToast("Sauvegarde copiée dans le presse-papiers !", "success"),
        () => prompt("Copie ce code de sauvegarde :", encoded)
      );
    } else {
      prompt("Copie ce code de sauvegarde :", encoded);
    }
  });

  document.getElementById("import-btn").addEventListener("click", () => {
    const code = prompt("Colle ton code de sauvegarde :");
    if (!code) return;
    try {
      const parsed = JSON.parse(decodeURIComponent(escape(atob(code.trim()))));
      if (!parsed || typeof parsed !== "object") throw new Error("invalid");
      localStorage.setItem(SAVE_KEY, JSON.stringify(parsed));
      state = loadAndMigrateState();
      runtime.shield = getMaxShield();
      callbacks.onHammerUpgrade();
      callbacks.onTowerChange(false);
      renderShop(callbacks);
      renderUpgrades(callbacks);
      renderAchievements();
      updateHUD(runtime.timeLabel, true);
      showToast("Sauvegarde importée !", "success");
    } catch {
      playSound("error");
      showToast("Code de sauvegarde invalide.", "danger");
    }
  });

  document.getElementById("reset-btn").addEventListener("click", () => {
    if (confirm("Tout effacer et revenir à l'Ère 1 ?")) {
      resetState();
      callbacks.onHammerUpgrade();
      callbacks.onTowerChange(false);
      renderShop(callbacks);
      renderUpgrades(callbacks);
      renderAchievements();
      renderStats();
      updateHUD(runtime.timeLabel, true);
    }
  });

  // Raccourcis clavier
  window.addEventListener("keydown", (e) => {
    if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
    if (e.code === "Space") {
      e.preventDefault();
      if (runtime.fever >= 100 && !runtime.feverActive) activateFever(callbacks);
      else if (callbacks.onCenterStrike) callbacks.onCenterStrike();
    } else if (e.key.toLowerCase() === "t") {
      if (treeModal.classList.contains("open")) treeModal.classList.remove("open");
      else openTree();
    } else if (e.key.toLowerCase() === "p") {
      document.getElementById("photo-btn").click();
    } else if (e.key === "Escape") {
      treeModal.classList.remove("open");
    }
  });

  renderBuilds(callbacks);
  renderSkillTree(callbacks);
  renderUpgrades(callbacks);
  renderAchievements();
  renderStats();
}

// --- RENDU VOIES (BUILDS) ---
export function renderBuilds(callbacks) {
  const grid = document.getElementById("builds-grid");
  if (!grid) return;
  grid.innerHTML = "";
  const isFree = state.build === "none" || state.buildSwappedFree || state.totalSealsEarned === 0;
  const swapCost = isFree ? 0 : 1;

  BUILDS.forEach(b => {
    const selected = state.build === b.id;
    const card = document.createElement("div");
    card.className = "build-card" + (selected ? " selected" : "");
    card.innerHTML = `
      <div>
        <div class="build-head">
          <span class="build-icon">${b.icon}</span>
          <div>
            <div class="build-tag">${b.tag}</div>
            <h3>${b.name}</h3>
          </div>
        </div>
        <ul class="build-pros">${b.pros.map(p => `<li>${p}</li>`).join("")}</ul>
        <div class="build-con">${b.con}</div>
      </div>
      <button class="skill-buy-btn ${selected ? "selected" : ""}" ${selected || state.seals < swapCost ? "disabled" : ""}>
        ${selected ? "✓ Voie Active" : swapCost === 0 ? "Choisir (Gratuit)" : `Adopter (${swapCost} Sceau)`}
      </button>
    `;
    card.querySelector("button").addEventListener("click", () => {
      if (selected || state.seals < swapCost) return;
      state.seals -= swapCost;
      state.build = b.id;
      if (swapCost === 0 && state.totalSealsEarned > 0) state.buildSwappedFree = false;
      playSound("ascend");
      showToast(`${b.icon} Voie adoptée : ${b.name} !`, "arcane");
      renderBuilds(callbacks);
      renderShop(callbacks);
      checkAchievements(callbacks);
      updateHUD(runtime.timeLabel, true);
      saveGame();
    });
    grid.appendChild(card);
  });
}

// --- RENDU ARBRE DE COMPÉTENCES (3 BRANCHES) ---
export function renderSkillTree(callbacks) {
  document.getElementById("modal-seals").textContent = state.seals;
  const grid = document.getElementById("tree-grid");
  if (!grid) return;
  grid.innerHTML = "";

  const branches = [
    { key: "forge", label: "⚔ Forge (Actif)" },
    { key: "kingdom", label: "🏰 Royaume (Idle)" },
    { key: "arcane", label: "✦ Arcane (Méta)" }
  ];

  branches.forEach(br => {
    const col = document.createElement("div");
    col.className = "branch-col";
    col.innerHTML = `<div class="branch-title ${br.key}">${br.label}</div>`;
    ASCENSION_SKILLS.filter(s => s.branch === br.key).forEach(sk => {
      const lvl = state.skills[sk.id] || 0;
      const max = lvl >= sk.maxLevel;
      const cost = sk.baseCost + lvl * sk.stepCost;
      const node = document.createElement("div");
      node.className = "skill-node" + (lvl > 0 ? " unlocked" : "");
      node.innerHTML = `
        <div>
          <div class="skill-level">Rang ${lvl} / ${sk.maxLevel}</div>
          <h3>${sk.name}</h3>
          <p>${sk.desc}</p>
        </div>
        <button class="skill-buy-btn" ${max || state.seals < cost ? "disabled" : ""}>
          ${max ? "Max" : `${cost} Sceau${cost > 1 ? "x" : ""}`}
        </button>
      `;
      node.querySelector("button").addEventListener("click", () => {
        if (max || state.seals < cost) return;
        state.seals -= cost;
        state.skills[sk.id] = lvl + 1;
        playSound("ascend");
        renderSkillTree(callbacks);
        renderBuilds(callbacks);
        renderShop(callbacks);
        updateHUD(runtime.timeLabel, true);
        saveGame();
      });
      col.appendChild(node);
    });
    grid.appendChild(col);
  });
}

// --- RENDU BOUTIQUE (BÂTIMENTS) ---
export function renderShop(callbacks) {
  const list = document.getElementById("shop-list");
  if (!list) return;
  list.innerHTML = "";

  BUILDING_DEFS.forEach((b, idx) => {
    const unlocked = isBuildingUnlocked(b);
    const count = getCount(state, b.id);
    const bulk = getBulkBuyInfo(b);
    const mMult = getMilestoneMult(count);
    const nextM = getNextMilestone(count);
    const prevM = nextM ? (MILESTONES[MILESTONES.indexOf(nextM) - 1] || 0) : 0;
    const pct = nextM ? Math.min(100, ((count - prevM) / (nextM - prevM)) * 100) : 100;
    const gpsMult = getGpsMultiplier();
    const displayProd = unlocked ? (count > 0 ? getBuildingGps(b) * gpsMult : b.prod * mMult * gpsMult) : b.prod;

    const div = document.createElement("div");
    div.className = "item" + (!unlocked ? " locked" : "") + (unlocked && state.gold >= bulk.cost ? " affordable" : "");
    div.id = `shop-card-${b.id}`;
    if (!unlocked) {
      div.innerHTML = `
        <div class="item-body">
          <h3>🔒 ${b.name}</h3>
          <p>Débloqué à ${fmt(b.unlockGold)} Or cumulés cette Ère</p>
        </div>
        <button class="buy-btn" id="buy-${idx}" disabled>Verrouillé</button>
      `;
    } else {
      const canBuy = state.gold >= bulk.cost;
      div.innerHTML = `
        <div class="item-body">
          <div class="item-top">
            <h3>${b.icon} ${b.name}</h3>
            <span class="count-pill">${count}${mMult > 1 ? ` • ×${mMult}` : ""}</span>
          </div>
          <p>${b.shortDesc} • +${b.floors} ét.</p>
          <div class="item-meta">
            <span>${count > 0 ? `${fmt(displayProd)} Or/s` : `+${fmt(displayProd)} Or/s`}</span>
            <span>${nextM ? `Palier ${count}/${nextM} (×2)` : "Paliers Max"}</span>
          </div>
          <div class="milestone-track"><div class="milestone-fill" style="width:${pct}%"></div></div>
        </div>
        <button class="buy-btn" id="buy-${idx}" ${canBuy ? "" : "disabled"}>
          ${fmt(bulk.cost)} Or
          <span class="buy-qty">+${bulk.qty}</span>
        </button>
      `;
      div.querySelector("button").addEventListener("click", () => {
        const nowBulk = getBulkBuyInfo(b);
        if (state.gold < nowBulk.cost) return;
        const oldM = getMilestoneMult(getCount(state, b.id));
        state.gold -= nowBulk.cost;
        state.counts[b.id] = getCount(state, b.id) + nowBulk.qty;
        const newM = getMilestoneMult(state.counts[b.id]);
        if (newM > oldM) {
          playSound("victory");
          showToast(`✨ Palier atteint ! ${b.name} ×2 Or/s !`, "success");
        } else {
          playSound("buy");
        }
        callbacks.onTowerChange(true);
        checkAchievements(callbacks);
        renderShop(callbacks);
        if (runtime.activeTab === "upgrades") renderUpgrades(callbacks);
        updateHUD(runtime.timeLabel, true);
      });
    }
    list.appendChild(div);
  });
}

// --- RENDU ATELIER (AMÉLIORATIONS) ---
export function renderUpgrades(callbacks) {
  const list = document.getElementById("upgrades-list");
  if (!list) return;
  document.getElementById("upgrades-owned").textContent = `${state.upgrades.length}/${RUN_UPGRADES.length}`;
  list.innerHTML = "";

  const available = RUN_UPGRADES.filter(u => !hasUpgrade(u.id) && u.req(state));
  if (available.length === 0) {
    list.innerHTML = `<div class="pane-desc" style="text-align:center;padding:16px 6px;">${
      state.upgrades.length >= RUN_UPGRADES.length
        ? "Toutes les améliorations de cette Ère sont acquises !"
        : "Construis plus d'étages et gagne de l'Or pour débloquer de nouvelles améliorations."
    }</div>`;
    return;
  }

  available.sort((a, b) => a.cost - b.cost).forEach(u => {
    const canBuy = state.gold >= u.cost;
    const card = document.createElement("div");
    card.className = "upgrade-card" + (canBuy ? " affordable" : "");
    card.dataset.uid = u.id;
    card.innerHTML = `
      <div class="item-info">
        <h3>${u.name}</h3>
        <p>${u.desc}</p>
      </div>
      <button class="forge-btn" ${canBuy ? "" : "disabled"}>${fmt(u.cost)} Or</button>
    `;
    card.querySelector("button").addEventListener("click", () => {
      if (state.gold < u.cost || hasUpgrade(u.id)) return;
      state.gold -= u.cost;
      state.upgrades.push(u.id);
      playSound("upgrade");
      showToast(`🔧 Recherche : ${u.name} !`, "success");
      renderUpgrades(callbacks);
      renderShop(callbacks);
      updateHUD(runtime.timeLabel, true);
    });
    list.appendChild(card);
  });
}

// --- RENDU HAUTS FAITS & STATS ---
export function renderAchievements() {
  const list = document.getElementById("achievements-list");
  if (!list) return;
  document.getElementById("ach-count").textContent = `${state.achievements.length}/${ACHIEVEMENTS.length}`;
  document.getElementById("ach-bonus").textContent = `+${state.achievements.length * 5}% Or`;
  list.innerHTML = "";
  const sorted = [...ACHIEVEMENTS].sort((a, b) => {
    const ad = state.achievements.includes(a.id) ? 0 : 1;
    const bd = state.achievements.includes(b.id) ? 0 : 1;
    return ad - bd;
  });
  sorted.forEach(a => {
    const done = state.achievements.includes(a.id);
    const el = document.createElement("div");
    el.className = "ach-item" + (done ? " done" : "");
    el.innerHTML = `<div class="ach-icon">${done ? a.icon : "🔒"}</div><div class="ach-text"><h4>${a.name}</h4><p>${a.desc}</p></div>`;
    list.appendChild(el);
  });
}

export function renderStats() {
  const grid = document.getElementById("stats-grid");
  if (!grid) return;
  const rows = [
    ["Or (cette Ère)", fmt(state.stats.runGold)],
    ["Or (total)", fmt(state.stats.totalGold)],
    ["Record Étages", state.stats.bestFloors.toLocaleString("fr-FR")],
    ["Record Combo", `×${state.stats.bestCombo.toFixed(1)}`],
    ["Dragons vaincus", state.stats.totalDragons],
    ["Anciens vaincus", state.stats.totalAncients],
    ["Événements", state.stats.totalEvents],
    ["DPS Gardes", fmt(getGuardDps())]
  ];
  grid.innerHTML = rows.map(([k, v]) => `<div class="stat-box"><div class="stat-label">${k}</div><div class="stat-val">${v}</div></div>`).join("");
}

// --- HUD RAPIDE & THROTTLÉ ---
let lastSlowHudMs = 0;
let lastUnlockedCount = -1;

export function updateHUD(timeLabel, forceSlow = false) {
  runtime.timeLabel = timeLabel || runtime.timeLabel;
  const nowMs = performance.now();
  const era = currentEra();
  const floors = getTotalFloors();
  const gps = getGps();
  const clickVal = getClickPower();
  const build = currentBuild();

  // Valeurs temps réel
  document.getElementById("gold").textContent = fmt(state.gold) + " Or";
  document.getElementById("gps").textContent = fmt(gps);
  document.getElementById("height-m").textContent = (12 + floors * 4).toLocaleString("fr-FR");
  document.getElementById("click-val").textContent = fmt(clickVal);

  // Bouclier
  const maxS = getMaxShield();
  const shPct = Math.max(0, Math.min(100, (runtime.shield / maxS) * 100));
  document.getElementById("shield-text").textContent = `${Math.ceil(runtime.shield)} / ${maxS}`;
  const shFill = document.getElementById("shield-fill");
  shFill.style.width = `${shPct}%`;
  shFill.classList.toggle("low", shPct < 35);
  document.getElementById("shield-card").classList.toggle("burn", runtime.burnTimeLeft > 0);
  const repCost = getRepairCost();
  const repBtn = document.getElementById("repair-btn");
  if (repCost <= 0) {
    repBtn.disabled = true;
    repBtn.textContent = "Intact";
  } else {
    repBtn.disabled = state.gold < repCost;
    repBtn.textContent = `Réparer ${fmt(repCost)}`;
  }

  // Combo
  const maxC = getMaxCombo();
  document.getElementById("combo-text").textContent = `×${runtime.combo.toFixed(1)}`;
  document.getElementById("combo-fill").style.width = `${Math.max(0, ((runtime.combo - 1) / (maxC - 1)) * 100)}%`;

  // Fièvre
  const fBtn = document.getElementById("fever-btn");
  const fFill = document.getElementById("fever-fill");
  const fText = document.getElementById("fever-text");
  const hudTop = document.querySelector(".hud-top");
  if (runtime.feverActive) {
    const pct = (runtime.feverTimeLeft / getFeverDuration()) * 100;
    fFill.style.width = `${Math.max(0, pct)}%`;
    fText.textContent = `🔥 FIÈVRE ${runtime.feverTimeLeft.toFixed(1)}s`;
    fBtn.disabled = true;
    fBtn.className = "fever-btn active";
    hudTop.classList.add("fever-active");
  } else if (runtime.fever >= 100) {
    fFill.style.width = "100%";
    fText.textContent = "⚡ ACTIVER FIÈVRE !";
    fBtn.disabled = false;
    fBtn.className = "fever-btn ready";
    hudTop.classList.remove("fever-active");
  } else {
    fFill.style.width = `${runtime.fever}%`;
    fText.textContent = `⚡ Fièvre ${Math.floor(runtime.fever)}%`;
    fBtn.disabled = true;
    fBtn.className = "fever-btn";
    hudTop.classList.remove("fever-active");
  }

  if (!forceSlow && nowMs - lastSlowHudMs < 140) return;
  lastSlowHudMs = nowMs;

  // Infos moins fréquentes
  const topSeals = document.getElementById("top-seals");
  topSeals.textContent = state.seals;
  topSeals.classList.toggle("pulse", state.seals > 0);
  document.getElementById("era-label").textContent = `Ère ${state.era + 1} • ${era.name} • ${runtime.timeLabel}`;
  document.getElementById("build-pill").textContent = build ? `${build.icon} ${build.name}` : "Voie : Libre";

  // Risk buttons
  const riskQ = document.getElementById("risk-quick-btn");
  riskQ.textContent = state.riskMode ? "⚔ Pacte : ON" : "⚔ Pacte : Off";
  riskQ.classList.toggle("risk-on", state.riskMode);
  const riskT = document.getElementById("risk-toggle-btn");
  riskT.textContent = state.riskMode ? "Désactiver" : "Activer";
  riskT.classList.toggle("on", state.riskMode);
  document.getElementById("risk-card").classList.toggle("on", state.riskMode);

  // Buff chips
  const buffs = [];
  if (runtime.feverActive) buffs.push(`<span class="buff-chip fever">🔥 Fièvre ${Math.ceil(runtime.feverTimeLeft)}s</span>`);
  if (runtime.triumphTimeLeft > 0) buffs.push(`<span class="buff-chip triumph">🏆 Triomphe +50% Or (${Math.ceil(runtime.triumphTimeLeft)}s)</span>`);
  if (runtime.burnTimeLeft > 0) buffs.push(`<span class="buff-chip burn">🔥 Brûlure -30% Or (${Math.ceil(runtime.burnTimeLeft)}s)</span>`);
  if (state.riskMode) buffs.push(`<span class="buff-chip risk">⚔ Pacte ×1.6 Or</span>`);
  document.getElementById("active-buffs").innerHTML = buffs.join("");

  // Marteau
  const curH = HAMMERS[Math.min(state.hammerLevel, HAMMERS.length - 1)];
  document.getElementById("hammer-tier").textContent = `Niv. ${state.hammerLevel + 1}/${HAMMERS.length}`;
  document.getElementById("hammer-name").textContent = curH.name;
  document.getElementById("hammer-desc").textContent =
    `Clic ×${curH.mult} • ${Math.round(getCritChance() * 100)}% Crit (×${getCritMult().toFixed(1)})`;
  const hBtn = document.getElementById("upgrade-hammer-btn");
  if (state.hammerLevel >= HAMMERS.length - 1) {
    hBtn.disabled = true;
    hBtn.textContent = "Max";
  } else {
    const nH = HAMMERS[state.hammerLevel + 1];
    hBtn.disabled = state.gold < nH.cost;
    hBtn.textContent = fmt(nH.cost) + " Or";
  }

  // Boutique buttons & auto-unlock detection
  const unlockedNow = getUnlockedBuildingsCount();
  if (lastUnlockedCount !== -1 && unlockedNow > lastUnlockedCount && typeof window.__refreshShop === "function") {
    window.__refreshShop();
  }
  lastUnlockedCount = unlockedNow;

  BUILDING_DEFS.forEach((b, i) => {
    const btn = document.getElementById("buy-" + i);
    const card = document.getElementById(`shop-card-${b.id}`);
    if (!btn || !card || !isBuildingUnlocked(b)) return;
    const bulk = getBulkBuyInfo(b);
    const can = state.gold >= bulk.cost;
    btn.disabled = !can;
    btn.innerHTML = `${fmt(bulk.cost)} Or<span class="buy-qty">+${bulk.qty}</span>`;
    card.classList.toggle("affordable", can);
  });

  // Badge améliorations achetables
  const affUpg = RUN_UPGRADES.filter(u => !hasUpgrade(u.id) && u.req(state) && state.gold >= u.cost).length;
  const uBadge = document.getElementById("upgrades-badge");
  uBadge.hidden = affUpg === 0;
  uBadge.textContent = affUpg;
  if (runtime.activeTab === "upgrades") {
    document.querySelectorAll("#upgrades-list .upgrade-card").forEach(card => {
      const u = RUN_UPGRADES.find(x => x.id === card.dataset.uid);
      if (!u) return;
      const can = state.gold >= u.cost;
      card.classList.toggle("affordable", can);
      const btn = card.querySelector("button");
      if (btn) btn.disabled = !can;
    });
  }

  // Badge hauts faits
  const aBadge = document.getElementById("ach-badge");
  aBadge.hidden = unseenAchCount === 0;
  aBadge.textContent = unseenAchCount;

  if (runtime.activeTab === "challenges") renderStats();

  // Ascension footer
  const pend = getPendingSealsRaw();
  const pBtn = document.getElementById("prestige-btn");
  const pInfo = document.getElementById("prestige-info");
  const pBar = document.getElementById("prestige-bar");
  pBar.style.width = `${getNextSealProgress() * 100}%`;
  if (pend > 0) {
    pBtn.disabled = false;
    pBtn.textContent = `✦ Ascension (+${pend} Sceau${pend > 1 ? "x" : ""})`;
    pInfo.textContent = state.bonusRunSeals > 0
      ? `Inclut +${state.bonusRunSeals} Sceau bonus de Dragon Ancien !`
      : "Débloque l'Ère suivante et garde tes Sceaux & Hauts Faits";
  } else {
    pBtn.disabled = true;
    pBtn.textContent = `Ascension (${floors}/25 ét. • ${fmt(state.stats.runGold)}/50k)`;
    pInfo.textContent = "Atteins 25 étages ou 50k Or pour déclencher l'Ascension";
  }
}
