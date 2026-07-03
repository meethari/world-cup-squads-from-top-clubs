import { useMemo, useState } from "react";
import { computeHomeRows } from "../data";
import CountryRow from "../components/CountryRow";
import FilterBar from "../components/FilterBar";

export default function HomePage() {
  const [selectedLeagues, setSelectedLeagues] = useState([]);
  const [selectedClubs, setSelectedClubs] = useState([]);

  const rows = useMemo(
    () => computeHomeRows({ leagues: selectedLeagues, clubs: selectedClubs }),
    [selectedLeagues, selectedClubs]
  );

  function clearAll() {
    setSelectedLeagues([]);
    setSelectedClubs([]);
  }

  return (
    <div className="app">
      <h1>2026 World Cup — Big 5 League Players</h1>
      <p className="subtitle">
        Countries ranked by number of squad players at a Premier League, La Liga, Serie A, Bundesliga, or Ligue 1
        club. Hover a club crest to reveal the player's name. Click a country for the full squad.
      </p>
      <FilterBar
        selectedLeagues={selectedLeagues}
        onChangeLeagues={setSelectedLeagues}
        selectedClubs={selectedClubs}
        onChangeClubs={setSelectedClubs}
        onClearAll={clearAll}
      />
      {rows.length === 0 ? (
        <p className="no-results">No players match the selected filters.</p>
      ) : (
        <div className="rows">
          {rows.map((row) => (
            <CountryRow key={row.country} country={row.country} players={row.players} />
          ))}
        </div>
      )}
    </div>
  );
}
