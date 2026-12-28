// Standalone expansion logic; not yet connected to the upstream game.
export const START_YEARS = Object.freeze(Array.from({length:29}, (_,i)=>1998+i));
export const LEVELS = Object.freeze(['middle-school','high-school','juco','d3','d2','fcs','fbs','nfl']);
export function offseason(season) {
  if (!Number.isSafeInteger(season) || season < 1998 || season >= Number.MAX_SAFE_INTEGER) throw new RangeError('Invalid season');
  return {season:season+1,recruitingClass:season+1,draftClass:season+1};
}
export function coachingDestinations(level,{middleSchool=false}={}) {
  if (!LEVELS.includes(level)) throw new RangeError('Unknown level');
  return LEVELS.filter(x=>x!==level && (middleSchool || x!=='middle-school'));
}
export function validateStart(year) {
  if (!START_YEARS.includes(year)) throw new RangeError('Unsupported historical start');
  return year;
}
// Source policy: 247Sports as a recruiting reference, subject to reuse permissions.
// RisingRanks Sports as middle-school design reference only; no scraping or copying
// its database or identifiable youth athletes. Use fictional youth rosters.
