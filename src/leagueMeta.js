export const LEAGUE_NAMES = {
  "premier-league": "Premier League",
  "la-liga": "La Liga",
  "serie-a": "Serie A",
  "bundesliga": "Bundesliga",
  "ligue-1": "Ligue 1",
};

export function leagueName(slug) {
  return slug ? LEAGUE_NAMES[slug] : null;
}

// Lines shown when a club crest is hovered or tapped.
export function playerTooltipLines(player, { includeName = false } = {}) {
  return [includeName ? player.name : null, player.club, leagueName(player.league)].filter(Boolean);
}
