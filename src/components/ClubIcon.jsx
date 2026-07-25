import { useState } from "react";

export default function ClubIcon({ player, tooltip, pinned, onClick }) {
  const [logoFailed, setLogoFailed] = useState(false);
  const initials = (player.club ?? "").slice(0, 2).toUpperCase() || "?";

  return (
    <span
      className={`club-icon${pinned ? " pinned" : ""}`}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        onClick?.();
      }}
    >
      {player.logo && !logoFailed ? (
        <img
          src={player.logo}
          alt={player.club}
          onError={() => {
            console.error(`Failed to load club logo for ${player.club}: ${player.logo}`);
            setLogoFailed(true);
          }}
        />
      ) : (
        <span className="club-icon-fallback">{initials}</span>
      )}
      <span className="reveal-label">
        {tooltip.filter(Boolean).map((line, i) => (
          <span key={i} className="reveal-line">
            {line}
          </span>
        ))}
      </span>
    </span>
  );
}
