import { HOME_ROWS } from "../data";
import CountryRow from "../components/CountryRow";

export default function HomePage() {
  return (
    <div className="app">
      <h1>2026 World Cup — Big 5 League Players</h1>
      <p className="subtitle">
        Countries ranked by number of squad players at a Premier League, La Liga, Serie A, Bundesliga, or Ligue 1
        club. Hover a club crest to reveal the player's name. Click a country for the full squad.
      </p>
      <div className="rows">
        {HOME_ROWS.map((row) => (
          <CountryRow key={row.country} country={row.country} players={row.players} />
        ))}
      </div>
    </div>
  );
}
