import { useState } from "react";
import { Link } from "react-router-dom";
import { LEAGUE_NAMES } from "../leagueMeta";
import ClubIcon from "./ClubIcon";

export default function CountryRow({ country, players }) {
  const [revealedIndex, setRevealedIndex] = useState(null);

  return (
    <Link to={`/country/${encodeURIComponent(country)}`} className="country-row">
      <span className="country-name">{country}</span>
      <span className="country-count">{players.length}</span>
      <div className="icon-strip">
        {players.map((player, i) => (
          <ClubIcon
            key={i}
            player={player}
            tooltip={[player.name, player.club, LEAGUE_NAMES[player.league]]}
            pinned={revealedIndex === i}
            onClick={() => setRevealedIndex(revealedIndex === i ? null : i)}
          />
        ))}
      </div>
    </Link>
  );
}
