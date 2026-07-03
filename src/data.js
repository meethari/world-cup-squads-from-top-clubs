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

// Every Big-5 club that appears in the squads, for the club filter's search list.
export const ALL_CLUBS = (() => {
  const byLink = new Map();
  for (const { players } of COUNTRIES) {
    for (const p of players) {
      if (p.league && !byLink.has(p.clubLink)) {
        byLink.set(p.clubLink, { clubLink: p.clubLink, club: p.club, league: p.league });
      }
    }
  }
  return [...byLink.values()].sort((a, b) => a.club.localeCompare(b.club));
})();

// Recomputes the ranked country rows for a given set of selected leagues/clubs.
// An empty selection for either dimension means "no restriction" on that dimension.
export function computeHomeRows({ leagues = [], clubs = [] } = {}) {
  const leagueSet = new Set(leagues);
  const clubSet = new Set(clubs);
  const filterActive = leagueSet.size > 0 || clubSet.size > 0;

  const rows = COUNTRIES.map(({ country, players }) => {
    const filtered = players.filter(
      (p) => p.league && (leagueSet.size === 0 || leagueSet.has(p.league)) && (clubSet.size === 0 || clubSet.has(p.clubLink))
    );
    return { country, players: groupByClubDescending(filtered) };
  });

  return rows
    .filter((r) => !filterActive || r.players.length > 0)
    .sort((a, b) => b.players.length - a.players.length || a.country.localeCompare(b.country));
}
