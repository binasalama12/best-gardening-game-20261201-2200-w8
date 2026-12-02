// Deterministic screenshot scenes selected with ?shot=1..4 at load.
// Every value below is fixed (no free Math.random), so captures are stable.
import { setCalendar } from "./calendar.js";
import { weatherForDay } from "./weather.js";
import { stageOf } from "./garden.js";

function put(state, idx, cropId, growth, moisture, morning) {
  const p = state.garden.planters[idx];
  p.cropId = cropId; p.growth = growth; p.moisture = moisture;
  p.morningWatered = !!morning; p.stage = stageOf(p);
}
export function applyShot(state, n) {
  if (n === 1) {
    // Cover: Spring morning, mixed growth stages, gardener holding the can.
    setCalendar(state.calendar, "Spring", 3);
    put(state, 0, "basil", 3, 0.8, true); put(state, 1, "cucumber", 2, 0.65, false);
    put(state, 2, "tomato", 1, 0.5, false); put(state, 3, "pepper", 0.4, 0.4, false);
    put(state, 4, "basil", 1.4, 0.7, false); put(state, 6, "cucumber", 0.3, 0.55, false);
    state.tool = "can"; state.coins = 46;
    state.message = "Morning watering! Growth bonus for this planter.";
  } else if (n === 2) {
    // Summer abundance, lush beds, inventories clearly stocked.
    setCalendar(state.calendar, "Summer", 5);
    put(state, 0, "basil", 3, 0.85, false); put(state, 1, "pepper", 4, 0.7, false);
    put(state, 2, "tomato", 4, 0.6, false); put(state, 3, "cucumber", 4, 0.9, false);
    put(state, 4, "basil", 2, 0.75, false); put(state, 5, "pepper", 2.5, 0.5, false);
    put(state, 7, "tomato", 2, 0.65, false); put(state, 8, "basil", 1, 0.8, false);
    state.inv.seeds = { basil: 4, pepper: 3, cucumber: 2, tomato: 2 };
    state.inv.produce = { basil: 2, pepper: 1, cucumber: 1, tomato: 0 };
    state.tool = "seed"; state.coins = 73;
    state.message = "Summer rooftop in full leaf - basil loves this season.";
  } else if (n === 3) {
    // Autumn harvest: many mature crops, harvest box full.
    setCalendar(state.calendar, "Autumn", 6);
    put(state, 0, "tomato", 6, 0.6, false); put(state, 1, "tomato", 6, 0.55, false);
    put(state, 2, "pepper", 5, 0.5, false); put(state, 3, "basil", 3, 0.7, false);
    put(state, 4, "cucumber", 4, 0.6, false); put(state, 5, "tomato", 5, 0.45, false);
    put(state, 8, "pepper", 3, 0.5, false);
    state.inv.produce = { basil: 3, pepper: 4, cucumber: 2, tomato: 5 };
    state.inv.seeds = { basil: 1, pepper: 1, cucumber: 0, tomato: 1 };
    state.tool = "harvest"; state.coins = 118;
    state.message = "Harvest day! Cherry tomatoes earn a season bonus in Autumn.";
  } else if (n === 4) {
    // Winter: quiet empty roof, calendar panel is the star.
    setCalendar(state.calendar, "Winter", 4);
    put(state, 4, "basil", 0.4, 0.3, false);
    state.garden.planters.forEach((p) => { if (!p.cropId) p.moisture = 0.25; });
    state.inv.produce = { basil: 0, pepper: 0, cucumber: 0, tomato: 0 };
    state.tool = "info"; state.coins = 132;
    state.message = "Winter - WINDY rooftop! Beds rest until Spring, day 4 of 7 shown above.";
  }
  state.weather = weatherForDay(state.calendar.totalDays, { 1: "Spring", 2: "Summer", 3: "Autumn", 4: "Winter" }[n] || "Spring");
  if (n === 4) state.weather = { wind: 2, dryRate: 0.6, label: "WINDY rooftop!" };
  return state;
}
export function shotFromQuery() {
  const m = /[?&]shot=([1-4])/.exec(window.location.search || "");
  return m ? parseInt(m[1], 10) : 0;
}
