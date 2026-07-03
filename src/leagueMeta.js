import premierLeagueLogo from "./assets/leagues/premier-league.svg";
import laLigaLogo from "./assets/leagues/la-liga.svg";
import serieALogo from "./assets/leagues/serie-a.svg";
import bundesligaLogo from "./assets/leagues/bundesliga.svg";
import ligue1Logo from "./assets/leagues/ligue-1.svg";

export const LEAGUE_ORDER = ["premier-league", "la-liga", "serie-a", "bundesliga", "ligue-1"];

export const LEAGUE_META = {
  "premier-league": { name: "Premier League", logo: premierLeagueLogo },
  "la-liga": { name: "La Liga", logo: laLigaLogo },
  "serie-a": { name: "Serie A", logo: serieALogo },
  "bundesliga": { name: "Bundesliga", logo: bundesligaLogo },
  "ligue-1": { name: "Ligue 1", logo: ligue1Logo },
};
