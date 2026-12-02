// Day / season bookkeeping. A season lasts 7 days; year loops forever.
import { SEASONS, DAYS_PER_SEASON } from "./config.js";

export function createCalendar() {
  return { day: 1, seasonIndex: 0, year: 1, totalDays: 0 };
}
export function seasonName(cal) { return SEASONS[cal.seasonIndex]; }
export function dayInSeason(cal) { return ((cal.day - 1) % DAYS_PER_SEASON) + 1; }
export function advanceDay(cal) {
  cal.totalDays += 1; cal.day += 1;
  if (dayInSeason(cal) === 1 && cal.totalDays > 0) {
    // crossed a season boundary when day wraps past 7
  }
  const idx = Math.floor((cal.day - 1) / DAYS_PER_SEASON) % 4;
  cal.seasonIndex = idx;
  if (cal.day > DAYS_PER_SEASON * 4) { cal.day = 1; cal.year += 1; cal.seasonIndex = 0; }
  return cal;
}
export function setCalendar(cal, season, dayIn) {
  cal.seasonIndex = SEASONS.indexOf(season);
  cal.day = cal.seasonIndex * DAYS_PER_SEASON + dayIn;
  cal.totalDays = cal.day - 1;
  return cal;
}
