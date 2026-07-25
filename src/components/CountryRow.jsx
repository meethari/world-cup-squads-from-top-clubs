import { Link } from "react-router-dom";
import { playerTooltipLines } from "../leagueMeta";
import { useRevealedIndex } from "../useRevealedIndex";
import ClubIcon from "./ClubIcon";

export default function CountryRow({ country, players }) {
  const revealProps = useRevealedIndex();

  return (
    <Link to={`/country/${encodeURIComponent(country)}`} className="country-row">
      <span className="country-name">{country}</span>
      <span className="country-count">{players.length}</span>
      <div className="icon-strip">
        {players.map((player, i) => (
          <ClubIcon
            key={i}
            player={player}
            tooltip={playerTooltipLines(player, { includeName: true })}
            {...revealProps(i)}
          />
        ))}
      </div>
    </Link>
  );
}
