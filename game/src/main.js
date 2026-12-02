// Bootstrap and input for Rooftop Sprouts: mouse clicks on planters, seed
// rows and buttons; keyboard 1-4 switches tools. The full loop lives here:
// plant -> water -> days pass -> harvest -> sell -> buy seeds -> repeat.
import { START_COINS, LAYOUT, planterRect, toolRect, seedRowRect, buyRect, CROP_IDS } from "./config.js";
import { createCalendar, advanceDay, seasonName } from "./calendar.js";
import { createGarden, growOneDay } from "./garden.js";
import { weatherForDay } from "./weather.js";
import { createInventory, doPlant, doWater, doHarvest, infoText, sellAll, buySeed } from "./tools.js";
import { render } from "./render.js";
import { applyShot, shotFromQuery } from "./shots.js";
import { sndPlant, sndWater, sndHarvest, sndCoin, sndDay } from "./sound.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const state = {
  coins: START_COINS, garden: createGarden(), inv: createInventory(),
  calendar: createCalendar(), weather: weatherForDay(0, "Spring"),
  tool: "can", selectedSeed: "basil", firstActionDone: false,
  message: "Welcome to the roof! Pick the can (2) and water, or plant seeds (1).",
};
const shot = shotFromQuery();
if (shot) applyShot(state, shot);

function draw() { render(ctx, state); }
function inside(x, y, r) { return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h; }

function endDay() {
  growOneDay(state.garden, state.weather);
  advanceDay(state.calendar);
  state.weather = weatherForDay(state.calendar.totalDays, seasonName(state.calendar));
  state.firstActionDone = false;
  state.message = "A new day: " + seasonName(state.calendar) + " day " + state.calendar.day + ". " + state.weather.label + ".";
  sndDay(); draw();
}

canvas.addEventListener("click", (ev) => {
  const box = canvas.getBoundingClientRect();
  const x = (ev.clientX - box.left) * (canvas.width / box.width);
  const y = (ev.clientY - box.top) * (canvas.height / box.height);
  if (inside(x, y, LAYOUT.endDayBtn)) { endDay(); return; }
  if (inside(x, y, LAYOUT.sellBtn)) { state.message = sellAll(state, seasonName(state.calendar)); sndCoin(); draw(); return; }
  for (let i = 0; i < 4; i++) if (inside(x, y, toolRect(i))) { state.tool = ["seed", "can", "harvest", "info"][i]; draw(); return; }
  for (let i = 0; i < CROP_IDS.length; i++) {
    if (inside(x, y, buyRect(i))) { state.message = buySeed(state, CROP_IDS[i]); sndCoin(); draw(); return; }
    if (inside(x, y, seedRowRect(i))) { state.selectedSeed = CROP_IDS[i]; state.tool = "seed"; draw(); return; }
  }
  for (let i = 0; i < 9; i++) {
    if (!inside(x, y, planterRect(i))) continue;
    if (state.tool === "seed") { state.message = doPlant(state, i); sndPlant(); }
    else if (state.tool === "can") { state.message = doWater(state, i); sndWater(); }
    else if (state.tool === "harvest") { state.message = doHarvest(state, i); sndHarvest(); }
    else { state.message = infoText(state, i); }
    draw(); return;
  }
});
window.addEventListener("keydown", (ev) => {
  const map = { 1: "seed", 2: "can", 3: "harvest", 4: "info" };
  if (map[ev.key]) { state.tool = map[ev.key]; draw(); }
  if (ev.key === "Enter" || ev.key === " ") { /* space reserved; End Day is the button */ }
});
draw();
