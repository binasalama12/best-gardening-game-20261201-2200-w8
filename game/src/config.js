// Rooftop Sprouts - static data: crops, seasons, palette.
// Urban rooftop theme: pale concrete, fresh greens, taxi-yellow accents, city blue sky.

export const CANVAS_W = 1280;
export const CANVAS_H = 720;

// Layout tuned so every HUD element fits inside 1280x720 with nothing clipped.
// Top bar 0..54, scene 54..720, right HUD panel x 892..1268.
export const LAYOUT = {
  topBarH: 54,
  panelX: 892, panelY: 64, panelW: 376, panelH: 642,
  planterX: 36, planterY: 196, planterW: 196, planterH: 92, gapX: 16, gapY: 14,
  charX: 742, charY: 300,
  endDayBtn: { x: 912, y: 646, w: 160, h: 44 },
  sellBtn: { x: 1084, y: 646, w: 164, h: 44 },
};
export function planterRect(i) {
  const col = i % 3, row = Math.floor(i / 3);
  return {
    x: LAYOUT.planterX + col * (LAYOUT.planterW + LAYOUT.gapX),
    y: LAYOUT.planterY + row * (LAYOUT.planterH + LAYOUT.gapY),
    w: LAYOUT.planterW, h: LAYOUT.planterH,
  };
}
export function toolRect(i) { return { x: 912 + i * 86, y: 176, w: 80, h: 40 }; }
export function seedRowRect(i) { return { x: 912, y: 252 + i * 34, w: 336, h: 30 }; }
export function buyRect(i) { return { x: 1180, y: 252 + i * 34, w: 68, h: 30 }; }

export const COLORS = {
  skySpring: "#7ec8e8", skySummer: "#4fa8e0", skyAutumn: "#e8b07a", skyWinter: "#b8c8d8",
  concrete: "#c9cdd2", concreteDark: "#9aa0a8", parapet: "#a8adb5",
  wood: "#8a5f3c", woodDark: "#6e4a2d", soil: "#5b4028", soilWet: "#3e2c1a",
  leaf: "#2fbf4a", leafDark: "#1e8c33", taxi: "#ffd21a", white: "#ffffff",
  panel: "#f4f1e8", panelBorder: "#3a3a3a", ink: "#222222",
};

export const CROPS = {
  basil:    { id: "basil",    name: "Basil",         seedCost: 4,  sellPrice: 11, growDays: 3, color: "#2fbf4a", accent: "#7ee08a", bestSeason: "Summer", shape: "bush" },
  pepper:   { id: "pepper",   name: "Pepper",        seedCost: 7,  sellPrice: 20, growDays: 5, color: "#e23b2e", accent: "#ff7a3c", bestSeason: "Summer", shape: "pepper" },
  cucumber: { id: "cucumber", name: "Cucumber",      seedCost: 6,  sellPrice: 17, growDays: 4, color: "#3fae5a", accent: "#a8e063", bestSeason: "Spring", shape: "vine" },
  tomato:   { id: "tomato",   name: "Cherry Tomato", seedCost: 9,  sellPrice: 26, growDays: 6, color: "#e8452c", accent: "#ff5a3c", bestSeason: "Autumn", shape: "tomato" },
};
export const CROP_IDS = ["basil", "pepper", "cucumber", "tomato"];

export const SEASONS = ["Spring", "Summer", "Autumn", "Winter"];
export const DAYS_PER_SEASON = 7;
export const SEASON_BONUS = 1.5; // sell multiplier in best season

export const TOOLS = [
  { id: "seed", label: "Seed (1)", key: "1" },
  { id: "can", label: "Can (2)", key: "2" },
  { id: "harvest", label: "Harvest (3)", key: "3" },
  { id: "info", label: "Info (4)", key: "4" },
];

export const START_COINS = 40;
export const START_SEEDS = { basil: 3, pepper: 2, cucumber: 2, tomato: 2 };
