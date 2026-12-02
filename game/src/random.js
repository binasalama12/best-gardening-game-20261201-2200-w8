// Deterministic seeded RNG (mulberry32) so screenshot scenes never drift.
export function makeRng(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function rngPick(rng, arr) { return arr[Math.floor(rng() * arr.length)]; }
export function rngRange(rng, lo, hi) { return lo + rng() * (hi - lo); }
