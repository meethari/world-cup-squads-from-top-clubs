export default function ClubIcon({ player, tooltip }) {
  return (
    <span className="club-icon">
      {player.logo ? (
        <img src={player.logo} alt={player.club} />
      ) : (
        <span className="club-icon-fallback">{player.club.slice(0, 2).toUpperCase()}</span>
      )}
      <span className="reveal-label">{tooltip}</span>
    </span>
  );
}
