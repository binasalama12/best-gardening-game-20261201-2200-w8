// Canvas rendering for Rooftop Sprouts: skyline, rooftop, planters, crops,
// gardener character (with watering can when the can tool is selected) and
// the full HUD (season calendar, seed inventory, harvest inventory, tools).
import { COLORS, CROPS, CROP_IDS, SEASONS, DAYS_PER_SEASON, LAYOUT, planterRect, toolRect, seedRowRect } from "./config.js";
import { stageOf } from "./garden.js";
import { dayInSeason, seasonName } from "./calendar.js";
import { makeRng } from "./random.js";

function rect(ctx, x, y, w, h, fill) { ctx.fillStyle = fill; ctx.fillRect(x, y, w, h); }
function txt(ctx, s, x, y, size, color, align, bold) {
  ctx.fillStyle = color || COLORS.ink; ctx.font = (bold ? "bold " : "") + size + "px sans-serif";
  ctx.textAlign = align || "left"; ctx.textBaseline = "top"; ctx.fillText(s, x, y);
}
function circle(ctx, x, y, r, fill) { ctx.fillStyle = fill; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); }

function drawSkyline(ctx, season, wind) {
  const sky = { Spring: COLORS.skySpring, Summer: COLORS.skySummer, Autumn: COLORS.skyAutumn, Winter: COLORS.skyWinter }[season];
  rect(ctx, 0, 0, 1280, 720, sky);
  // sun / pale winter disc
  circle(ctx, 108, 92, season === "Winter" ? 26 : 32, season === "Autumn" ? "#ffdf8a" : "#ffe95a");
  // clouds, nudged by wind
  const drift = wind * 18;
  ctx.fillStyle = "rgba(255,255,255,0.9)";
  for (const [cx, cy] of [[300 + drift, 84], [560 + drift, 64], [760 - drift, 96]]) {
    ctx.beginPath(); ctx.arc(cx, cy, 20, 0, 7); ctx.arc(cx + 24, cy + 4, 15, 0, 7); ctx.arc(cx - 24, cy + 5, 14, 0, 7); ctx.fill();
  }
  if (season === "Winter") { ctx.fillStyle = "#fff"; const r = makeRng(42); for (let i = 0; i < 60; i++) ctx.fillRect(r() * 880, 54 + r() * 200, 3, 3); }
  // deterministic city skyline: grey towers with lit windows, one taxi sign
  const rng = makeRng(777);
  let x = 0;
  while (x < 890) {
    const w = 52 + rng() * 46, h = 70 + rng() * 95;
    rect(ctx, x, 196 - h, w, h, ["#8fa3b5", "#a7b6c4", "#7d92a6"][Math.floor(rng() * 3)]);
    ctx.fillStyle = "#ffe98a";
    for (let wy = 206 - h; wy < 182; wy += 14) for (let wx = x + 7; wx < x + w - 8; wx += 13) if (rng() > 0.45) ctx.fillRect(wx, wy, 6, 8);
    x += w + 6;
  }
  rect(ctx, 618, 118, 64, 18, COLORS.taxi); txt(ctx, "TAXI", 650, 120, 13, "#222", "center", true);
  // rooftop: parapet + pale concrete slab + water tank
  rect(ctx, 0, 186, 880, 12, COLORS.parapet);
  rect(ctx, 0, 198, 880, 522, COLORS.concrete);
  ctx.strokeStyle = COLORS.concreteDark; ctx.lineWidth = 1;
  for (let gx = 0; gx < 880; gx += 88) { ctx.beginPath(); ctx.moveTo(gx, 198); ctx.lineTo(gx, 720); ctx.stroke(); }
  for (let gy = 286; gy < 720; gy += 88) { ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(880, gy); ctx.stroke(); }
  // water tank on legs (right of the beds, left of HUD panel)
  rect(ctx, 742, 84, 108, 74, "#b5763a"); rect(ctx, 742, 84, 108, 10, "#8a5f3c");
  rect(ctx, 752, 158, 8, 34, "#666"); rect(ctx, 832, 158, 8, 34, "#666");
  txt(ctx, "WATER", 796, 112, 13, "#fff", "center", true);
  // wind streaks on windy days
  if (wind > 0) { ctx.strokeStyle = "rgba(255,255,255,0.85)"; ctx.lineWidth = 3; for (let i = 0; i < wind * 3; i++) { const y = 70 + i * 22; ctx.beginPath(); ctx.moveTo(180 + i * 60, y); ctx.lineTo(260 + i * 60, y); ctx.stroke(); } }
}

function drawCrop(ctx, p, r) {
  if (!p.cropId) return;
  const c = CROPS[p.cropId], st = stageOf(p), cx = r.x + r.w / 2, base = r.y + 30;
  ctx.strokeStyle = COLORS.leafDark; ctx.lineWidth = 3;
  if (st === 1) { // sprout: two tiny leaves
    ctx.beginPath(); ctx.moveTo(cx, base); ctx.lineTo(cx, base - 12); ctx.stroke();
    circle(ctx, cx - 6, base - 13, 5, COLORS.leaf); circle(ctx, cx + 6, base - 13, 5, COLORS.leaf);
    return;
  }
  const hgt = st === 2 ? 22 : st === 3 ? 34 : 44;
  for (const dx of [-22, 0, 22]) {
    ctx.beginPath(); ctx.moveTo(cx + dx, base); ctx.lineTo(cx + dx, base - hgt); ctx.stroke();
    circle(ctx, cx + dx - 7, base - hgt + 4, 7, COLORS.leaf); circle(ctx, cx + dx + 7, base - hgt + 2, 7, COLORS.leaf);
  }
  if (st >= 3) { // flowers
    for (const dx of [-22, 0, 22]) circle(ctx, cx + dx, base - hgt - 4, 4, st === 3 ? "#fff36b" : c.accent);
  }
  if (st === 4) { // mature produce, shape per crop
    for (const dx of [-24, 0, 24]) {
      if (c.shape === "pepper") { rect(ctx, cx + dx - 6, base - 34, 12, 18, c.color); }
      else if (c.shape === "tomato") { circle(ctx, cx + dx, base - 28, 8, c.color); circle(ctx, cx + dx + 12, base - 20, 7, c.color); }
      else if (c.shape === "vine") { ctx.fillStyle = "#7ec850"; ctx.fillRect(cx + dx - 4, base - 38, 8, 24); }
      else { circle(ctx, cx + dx, base - 30, 9, "#57d977"); circle(ctx, cx + dx, base - 18, 8, "#3ecf5f"); }
    }
  }
}

function drawPlanter(ctx, p, selected) {
  const r = planterRect(p.index);
  rect(ctx, r.x, r.y, r.w, r.h, COLORS.wood);
  rect(ctx, r.x, r.y, r.w, 8, COLORS.woodDark); rect(ctx, r.x, r.y + r.h - 8, r.w, 8, COLORS.woodDark);
  rect(ctx, r.x + 8, r.y + 10, r.w - 16, 24, p.moisture > 0.45 ? "#3e2c1a" : COLORS.soil);
  drawCrop(ctx, p, r);
  // moisture bar + stage label along the bottom of the box
  rect(ctx, r.x + 8, r.y + r.h - 20, r.w - 16, 6, "#ddd");
  rect(ctx, r.x + 8, r.y + r.h - 20, (r.w - 16) * p.moisture, 6, "#3a9ad9");
  if (p.cropId) txt(ctx, CROPS[p.cropId].name + " " + stageOf(p) + "/4" + (p.morningWatered ? " AM+" : ""), r.x + 8, r.y + 38, 11, "#fff");
  if (selected) { ctx.strokeStyle = COLORS.taxi; ctx.lineWidth = 4; ctx.strokeRect(r.x - 2, r.y - 2, r.w + 4, r.h + 4); }
}

function drawCharacter(ctx, state) {
  const x = LAYOUT.charX, y = LAYOUT.charY;
  // legs, body (taxi-yellow tee), head, cap
  rect(ctx, x - 14, y + 78, 10, 34, "#33507a"); rect(ctx, x + 5, y + 78, 10, 34, "#33507a");
  rect(ctx, x - 20, y + 28, 42, 52, COLORS.taxi);
  circle(ctx, x + 1, y + 12, 17, "#f2c79b");
  rect(ctx, x - 17, y - 6, 36, 9, COLORS.leafDark);
  // arm reaching toward the beds
  ctx.strokeStyle = "#f2c79b"; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(x - 16, y + 38); ctx.lineTo(x - 44, y + 56); ctx.stroke();
  if (state.tool === "can") {
    // watering can IN HAND: grey body, spout, handle, blue droplets
    rect(ctx, x - 72, y + 48, 34, 24, "#8fa3b5"); rect(ctx, x - 72, y + 42, 34, 7, "#6e8296");
    ctx.strokeStyle = "#6e8296"; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x - 70, y + 58); ctx.lineTo(x - 92, y + 70); ctx.stroke();
    ctx.fillStyle = "#3a9ad9"; for (let i = 0; i < 5; i++) ctx.fillRect(x - 96 - i * 3, y + 76 + i * 6, 3, 6);
    txt(ctx, "CAN", x - 55, y + 76, 10, "#446", "center", true);
  } else if (state.tool === "seed") {
    rect(ctx, x - 62, y + 48, 22, 16, "#fff"); txt(ctx, "SEED", x - 51, y + 51, 8, "#333", "center", true);
  } else if (state.tool === "harvest") {
    rect(ctx, x - 64, y + 50, 26, 18, "#b5763a"); txt(ctx, "BOX", x - 51, y + 53, 8, "#fff", "center", true);
  }
  txt(ctx, "Gardener", x + 1, y + 118, 12, "#333", "center", true);
}

function drawHUD(ctx, state) {
  const { calendar: cal, weather, inv } = state;
  const season = seasonName(cal);
  // top bar
  rect(ctx, 0, 0, 1280, LAYOUT.topBarH, "#263238");
  txt(ctx, "ROOFTOP SPROUTS", 16, 8, 24, "#fff", "left", true);
  txt(ctx, "Coins: " + state.coins, 330, 12, 20, COLORS.taxi, "left", true);
  txt(ctx, season + " - Day " + dayInSeason(cal) + " of " + DAYS_PER_SEASON + "  (Day " + cal.day + ", Year " + cal.year + ")", 520, 6, 18, "#fff", "left", true);
  txt(ctx, weather.label + "  dry " + Math.round(weather.dryRate * 100) + "%", 520, 30, 13, "#bfe3ff");
  txt(ctx, "Keys 1-4 tools - click a planter", 1010, 16, 13, "#cfd8dc");
  // right panel
  const P = LAYOUT;
  rect(ctx, P.panelX, P.panelY, P.panelW, P.panelH, COLORS.panel);
  ctx.strokeStyle = COLORS.panelBorder; ctx.lineWidth = 2; ctx.strokeRect(P.panelX, P.panelY, P.panelW, P.panelH);
  let y = P.panelY + 10;
  txt(ctx, "SEASON CALENDAR", 912, y, 16, COLORS.ink, "left", true); y += 22;
  SEASONS.forEach((s, i) => {
    const bx = 912 + i * 84;
    rect(ctx, bx, y, 78, 26, s === season ? COLORS.taxi : "#ddd");
    txt(ctx, s.slice(0, 3), bx + 39, y + 5, 13, "#222", "center", true);
  });
  y += 32;
  txt(ctx, "Season progress:", 912, y, 12, "#555");
  for (let d = 1; d <= DAYS_PER_SEASON; d++) { rect(ctx, 912 + (d - 1) * 34, y + 16, 28, 10, d <= dayInSeason(cal) ? COLORS.leaf : "#ccc"); }
  y += 36;
  txt(ctx, "TOOLS  (keys 1-4)", 912, y, 15, COLORS.ink, "left", true); y += 4;
  const labels = ["Seed", "Can", "Harvest", "Info"];
  labels.forEach((lb, i) => {
    const r = toolRect(i);
    rect(ctx, r.x, r.y, r.w, r.h, state.tool === ["seed", "can", "harvest", "info"][i] ? COLORS.taxi : "#fff");
    ctx.strokeStyle = "#333"; ctx.strokeRect(r.x, r.y, r.w, r.h);
    txt(ctx, (i + 1) + " " + lb, r.x + r.w / 2, r.y + 12, 12, "#222", "center", true);
  });
  y = 226;
  txt(ctx, "SEED INVENTORY - click row to select, Buy adds 1", 912, y, 12, COLORS.ink, "left", true);
  CROP_IDS.forEach((id, i) => {
    const r = seedRowRect(i), c = CROPS[id];
    rect(ctx, r.x, r.y, r.w, r.h, state.selectedSeed === id ? "#ffe97a" : "#fff");
    ctx.strokeStyle = "#999"; ctx.strokeRect(r.x, r.y, r.w, r.h);
    circle(ctx, r.x + 14, r.y + 15, 7, c.color);
    txt(ctx, c.name + " x" + inv.seeds[id] + "  grow " + c.growDays + "d  sell " + c.sellPrice + (c.bestSeason === season ? " *" : ""), r.x + 26, r.y + 7, 12, "#222");
    rect(ctx, 1180, r.y, 68, 30, "#dff3ff"); txt(ctx, "Buy " + c.seedCost, 1214, r.y + 7, 12, "#125", "center", true);
  });
  y = 404;
  txt(ctx, "HARVEST INVENTORY", 912, y, 15, COLORS.ink, "left", true); y += 24;
  CROP_IDS.forEach((id, i) => {
    const c = CROPS[id];
    circle(ctx, 926, y + 8 + i * 22, 6, c.color);
    txt(ctx, c.name + ": " + inv.produce[id] + (c.bestSeason === season ? "  (season bonus x1.5!)" : ""), 938, y + i * 22, 13, "#222");
  });
  y += 96;
  txt(ctx, "Selected seed: " + CROPS[state.selectedSeed].name, 912, y, 13, "#333", "left", true); y += 20;
  txt(ctx, state.message || "Plant, water in the morning, harvest at stage 4.", 912, y, 12, "#333");
  // buttons along the panel bottom, inside 720px height
  rect(ctx, P.endDayBtn.x, P.endDayBtn.y, P.endDayBtn.w, P.endDayBtn.h, COLORS.leafDark);
  txt(ctx, "END DAY >", P.endDayBtn.x + P.endDayBtn.w / 2, P.endDayBtn.y + 13, 16, "#fff", "center", true);
  rect(ctx, P.sellBtn.x, P.sellBtn.y, P.sellBtn.w, P.sellBtn.h, "#b5763a");
  txt(ctx, "SELL ALL", P.sellBtn.x + P.sellBtn.w / 2, P.sellBtn.y + 13, 16, "#fff", "center", true);
}

export function render(ctx, state) {
  drawSkyline(ctx, seasonName(state.calendar), state.weather.wind);
  txt(ctx, "3x3 rooftop planter boxes - moisture carries over each night; windy days dry soil faster.", 36, 168, 14, "#263238", "left", true);
  state.garden.planters.forEach((p) => drawPlanter(ctx, p, false));
  drawCharacter(ctx, state);
  txt(ctx, "Morning tip: water first thing for a +growth bonus (AM+).", 36, 540, 14, "#263238");
  txt(ctx, "Basil 3d - Cucumber 4d - Pepper 5d - Cherry Tomato 6d. Star = best season for that crop.", 36, 562, 13, "#455a64");
  if (seasonName(state.calendar) === "Winter") txt(ctx, "Winter on the roof: quiet beds, strong wind - plan for Spring!", 36, 590, 15, "#37474f", "left", true);
  drawHUD(ctx, state);
}
