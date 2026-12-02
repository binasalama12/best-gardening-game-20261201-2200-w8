// Rooftop wind: the signature mechanic. Windy days dry planters faster.
import { makeRng } from "./random.js";

export function weatherForDay(totalDay, season) {
  const rng = makeRng(9000 + totalDay * 131);
  const roll = rng();
  let wind = 0; // 0 calm, 1 breeze, 2 windy
  if (season === "Winter") wind = roll < 0.6 ? 2 : 1;
  else if (season === "Autumn") wind = roll < 0.35 ? 2 : roll < 0.7 ? 1 : 0;
  else wind = roll < 0.2 ? 2 : roll < 0.55 ? 1 : 0;
  const dryRate = [0.22, 0.38, 0.6][wind];
  const label = ["Calm rooftop", "Light breeze", "WINDY rooftop!"][wind];
  return { wind, dryRate, label };
}
