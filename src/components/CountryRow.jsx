import { Link } from "react-router-dom";
import ClubIcon from "./ClubIcon";

export default function CountryRow({ country, players }) {
  return (
    <Link to={`/country/${encodeURIComponent(country)}`} className="country-row">
      <span className="country-name">{country}</span>
      <span className="country-count">{players.length}</span>
      <div className="icon-strip">
        {players.map((player, i) => (
          <ClubIcon key={i} player={player} tooltip={player.name} />
        ))}
      </div>
    </Link>
  );
}
