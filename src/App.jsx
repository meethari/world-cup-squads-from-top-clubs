import squads from "../data/worldcup-squads.json";
import { LEAGUE_ORDER } from "./leagueMeta";
import CountryRow from "./components/CountryRow";
import "./App.css";

function withBig5(country) {
  const players = country.players.filter((p) => p.league);
  players.sort(
    (a, b) => LEAGUE_ORDER.indexOf(a.league) - LEAGUE_ORDER.indexOf(b.league) || a.name.localeCompare(b.name)
  );
  return { country: country.country, players };
}

const rows = squads
  .map(withBig5)
  .sort((a, b) => b.players.length - a.players.length || a.country.localeCompare(b.country));

function App() {
  return (
    <div className="app">
      <h1>2026 World Cup — Big 5 League Players</h1>
      <p className="subtitle">
        Countries ranked by number of squad players at a Premier League, La Liga, Serie A, Bundesliga, or Ligue 1
        club. Click an icon to reveal the player's name.
      </p>
      <div className="rows">
        {rows.map((row) => (
          <CountryRow key={row.country} country={row.country} players={row.players} />
        ))}
      </div>
    </div>
  );
}

export default App
