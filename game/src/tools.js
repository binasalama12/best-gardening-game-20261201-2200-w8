// Player actions: plant, water, harvest, inspect, sell, buy seeds.
import { CROPS, SEASON_BONUS } from "./config.js";
import { plantAt, clearPlanter, stageOf } from "./garden.js";

export function createInventory() {
  return { seeds: { basil: 3, pepper: 2, cucumber: 2, tomato: 2 }, produce: { basil: 0, pepper: 0, cucumber: 0, tomato: 0 } };
}

export function doPlant(state, idx) {
  const cropId = state.selectedSeed;
  if (state.inv.seeds[cropId] <= 0) return "No " + CROPS[cropId].name + " seeds left - buy more below.";
  if (!plantAt(state.garden, idx, cropId)) return "Planter already occupied.";
  state.inv.seeds[cropId] -= 1;
  state.firstActionDone = true;
  return "Planted " + CROPS[cropId].name + ".";
}
export function doWater(state, idx) {
  const p = state.garden.planters[idx];
  const wasFirst = !state.firstActionDone;
  p.moisture = Math.min(1, p.moisture + 0.55);
  p.wateredToday = true;
  if (wasFirst && p.cropId) { p.morningWatered = true; state.message = "Morning watering! Growth bonus for this planter."; }
  state.firstActionDone = true;
  return state.message || "Watered planter.";
}
export function doHarvest(state, idx) {
  const p = state.garden.planters[idx];
  if (!p.cropId) return "Nothing to harvest here.";
  if (stageOf(p) < 4) return CROPS[p.cropId].name + " is not mature yet.";
  state.inv.produce[p.cropId] += 1;
  const name = CROPS[p.cropId].name;
  clearPlanter(p);
  state.firstActionDone = true;
  return "Harvested " + name + "! Sell it from the harvest panel.";
}
export function infoText(state, idx) {
  const p = state.garden.planters[idx];
  if (!p.cropId) return "Empty planter. Moisture " + Math.round(p.moisture * 100) + "%.";
  const c = CROPS[p.cropId];
  return c.name + " - stage " + stageOf(p) + "/4, moisture " + Math.round(p.moisture * 100) + "%, best in " + c.bestSeason + ".";
}
export function sellAll(state, season) {
  let coins = 0, count = 0;
  for (const id of Object.keys(state.inv.produce)) {
    const n = state.inv.produce[id];
    if (n > 0) {
      let price = CROPS[id].sellPrice;
      if (CROPS[id].bestSeason === season) price = Math.round(price * SEASON_BONUS);
      coins += price * n; count += n; state.inv.produce[id] = 0;
    }
  }
  state.coins += coins;
  return count > 0 ? "Sold " + count + " produce for " + coins + " coins." : "No produce to sell yet.";
}
export function buySeed(state, cropId) {
  const cost = CROPS[cropId].seedCost;
  if (state.coins < cost) return "Not enough coins for " + CROPS[cropId].name + " seeds.";
  state.coins -= cost; state.inv.seeds[cropId] += 1;
  return "Bought 1 " + CROPS[cropId].name + " seed.";
}
