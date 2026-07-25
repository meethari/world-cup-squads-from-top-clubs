import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { findCountry } from "../data";
import { LEAGUE_NAMES } from "../leagueMeta";
import ClubIcon from "../components/ClubIcon";

// A malformed percent-escape in the URL makes decodeURIComponent throw, which
// would take down the whole route instead of showing the not-found state.
function safeDecode(value) {
  try {
    return decodeURIComponent(value);
  } catch {
    return null;
  }
}

export default function CountryPage() {
  const { countryName } = useParams();
  const decodedName = safeDecode(countryName);
  const country = decodedName === null ? undefined : findCountry(decodedName);
  const [revealedIndex, setRevealedIndex] = useState(null);

  if (!country) {
    return (
      <div className="app">
        <Link to="/" className="back-link">
          ← Back to all countries
        </Link>
        <h1>Country not found</h1>
      </div>
    );
  }

  return (
    <div className="app">
      <Link to="/" className="back-link">
        ← Back to all countries
      </Link>
      <h1>{country.country}</h1>
      <table className="squad-table">
        <thead>
          <tr>
            <th>Club</th>
            <th>Player</th>
            <th>Position</th>
          </tr>
        </thead>
        <tbody>
          {country.players.map((player, i) => (
            <tr key={i}>
              <td>
                <ClubIcon
                  player={player}
                  tooltip={player.league ? [player.club, LEAGUE_NAMES[player.league]] : [player.club]}
                  pinned={revealedIndex === i}
                  onClick={() => setRevealedIndex(revealedIndex === i ? null : i)}
                />
              </td>
              <td>{player.name}</td>
              <td>{player.position}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
