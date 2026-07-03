import { LEAGUE_META } from "../leagueMeta";

export default function LeagueIcon({ player, isRevealed, onClick }) {
  const meta = LEAGUE_META[player.league];
  return (
    <span className="league-icon" onClick={onClick}>
      <img src={meta.logo} alt={meta.name} title={`${meta.name} — click to reveal player`} />
      {isRevealed && <span className="reveal-label">{player.name}</span>}
    </span>
  );
}
