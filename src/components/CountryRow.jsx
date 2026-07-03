import { useState } from "react";
import LeagueIcon from "./LeagueIcon";

export default function CountryRow({ country, players }) {
  const [revealedIndex, setRevealedIndex] = useState(null);

  return (
    <div className="country-row">
      <span className="country-name">{country}</span>
      <span className="country-count">{players.length}</span>
      <div className="icon-strip">
        {players.map((player, i) => (
          <LeagueIcon
            key={i}
            player={player}
            isRevealed={revealedIndex === i}
            onClick={() => setRevealedIndex(revealedIndex === i ? null : i)}
          />
        ))}
      </div>
    </div>
  );
}
