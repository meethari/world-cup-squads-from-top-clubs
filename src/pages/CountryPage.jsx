import { useParams, Link } from "react-router-dom";
import { findCountry } from "../data";
import { playerTooltipLines } from "../leagueMeta";
import { useRevealedIndex } from "../useRevealedIndex";
import ClubIcon from "../components/ClubIcon";

export default function CountryPage() {
  const { countryName } = useParams();
  const country = findCountry(decodeURIComponent(countryName));
  const revealProps = useRevealedIndex();

  const backLink = (
    <Link to="/" className="back-link">
      ← Back to all countries
    </Link>
  );

  if (!country) {
    return (
      <div className="app">
        {backLink}
        <h1>Country not found</h1>
      </div>
    );
  }

  return (
    <div className="app">
      {backLink}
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
                  tooltip={playerTooltipLines(player)}
                  {...revealProps(i)}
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
