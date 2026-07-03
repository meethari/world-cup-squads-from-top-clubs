import squads from "../data/worldcup-squads.json";
import clubLogos from "../data/club-logos.json";

export const COUNTRIES = squads.map((country) => ({
  country: country.country,
  players: country.players.map((p) => ({ ...p, logo: clubLogos[p.clubLink] ?? null })),
}));

export function findCountry(name) {
  return COUNTRIES.find((c) => c.country === name);
}

// Groups players by club and orders the groups largest-first, so a country's
// most-represented club appears first in the icon strip.
export function groupByClubDescending(players) {
  const groups = new Map();
  for (const p of players) {
    if (!groups.has(p.clubLink)) groups.set(p.clubLink, []);
    groups.get(p.clubLink).push(p);
  }
  const ordered = [...groups.values()].sort(
    (a, b) => b.length - a.length || a[0].club.localeCompare(b[0].club)
  );
  for (const group of ordered) group.sort((a, b) => a.name.localeCompare(b.name));
  return ordered.flat();
}

export const HOME_ROWS = COUNTRIES.map(({ country, players }) => ({
  country,
  players: groupByClubDescending(players.filter((p) => p.league)),
}))
  .sort((a, b) => b.players.length - a.players.length || a.country.localeCompare(b.country));
