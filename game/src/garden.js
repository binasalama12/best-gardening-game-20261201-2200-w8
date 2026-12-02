// Planter state and growth simulation. 3x3 wooden planter boxes on the roof.
import { CROPS } from "./config.js";

export function emptyPlanter(i) {
  return { index: i, cropId: null, stage: 0, growth: 0, moisture: 0.45, wateredToday: false, morningWatered: false };
}
export function createGarden() {
  const planters = [];
  for (let i = 0; i < 9; i++) planters.push(emptyPlanter(i));
  return { planters };
}
// stage: 0 empty, 1 sprout, 2 growing, 3 flowering, 4 mature (derived from growth vs growDays)
export function stageOf(p) {
  if (!p.cropId) return 0;
  const need = CROPS[p.cropId].growDays;
  const f = p.growth / need;
  if (f >= 1) return 4;
  if (f >= 0.66) return 3;
  if (f >= 0.33) return 2;
  return 1;
}
// Advance one day: moisture dries by wind rate, growth needs moisture.
// Morning-watered planters (first action of the day was watering them) grow faster.
export function growOneDay(garden, weather) {
  for (const p of garden.planters) {
    if (!p.cropId) { p.moisture = Math.max(0.15, p.moisture - weather.dryRate * 0.4); continue; }
    if (p.moisture > 0.25) {
      let gain = 1;
      if (p.morningWatered) gain += 0.5; // rooftop morning-water bonus
      if (p.moisture > 0.6) gain += 0.25;
      p.growth += gain;
    }
    p.moisture = Math.max(0, p.moisture - weather.dryRate);
    p.wateredToday = false; p.morningWatered = false;
    p.stage = stageOf(p);
  }
}
export function plantAt(garden, i, cropId) {
  const p = garden.planters[i];
  if (p.cropId) return false;
  p.cropId = cropId; p.growth = 0; p.stage = 1;
  return true;
}
export function clearPlanter(p) {
  p.cropId = null; p.growth = 0; p.stage = 0;
}
