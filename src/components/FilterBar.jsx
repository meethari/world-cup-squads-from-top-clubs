import Select from "react-select";
import { ALL_CLUBS } from "../data";
import { LEAGUE_NAMES } from "../leagueMeta";

const LEAGUE_OPTIONS = Object.entries(LEAGUE_NAMES).map(([slug, name]) => ({ value: slug, label: name }));
const CLUB_OPTIONS = ALL_CLUBS.map((c) => ({ value: c.clubLink, label: c.club, league: c.league }));

const selectStyles = {
  control: (base, state) => ({
    ...base,
    minWidth: 240,
    borderRadius: 999,
    borderColor: state.isFocused ? "var(--accent)" : "var(--border)",
    boxShadow: "none",
    fontFamily: "var(--sans)",
    fontSize: 14,
    "&:hover": { borderColor: "var(--accent)" },
  }),
  valueContainer: (base) => ({ ...base, padding: "2px 10px" }),
  placeholder: (base) => ({ ...base, color: "var(--text)" }),
  menu: (base) => ({ ...base, borderRadius: 14, overflow: "hidden", boxShadow: "var(--shadow)" }),
  option: (base, state) => ({
    ...base,
    fontSize: 14,
    backgroundColor: state.isSelected ? "var(--accent)" : state.isFocused ? "var(--accent-bg)" : "#fff",
    color: state.isSelected ? "#fff" : "var(--text-h)",
    cursor: "pointer",
  }),
  multiValue: (base) => ({ ...base, backgroundColor: "var(--accent-bg)", borderRadius: 999, paddingLeft: 4 }),
  multiValueLabel: (base) => ({ ...base, color: "var(--text-h)", fontSize: 13 }),
  multiValueRemove: (base) => ({
    ...base,
    borderRadius: 999,
    color: "var(--accent)",
    "&:hover": { backgroundColor: "var(--accent)", color: "#fff" },
  }),
};

function formatClubOption(option) {
  return (
    <div className="club-option">
      <span>{option.label}</span>
      {option.league && <span className="club-option-league">{LEAGUE_NAMES[option.league]}</span>}
    </div>
  );
}

export default function FilterBar({ selectedLeagues, onChangeLeagues, selectedClubs, onChangeClubs, onClearAll }) {
  const hasFilters = selectedLeagues.length > 0 || selectedClubs.length > 0;

  return (
    <div className="filter-bar">
      <div className="filter-group">
        <span className="filter-label">Leagues</span>
        <Select
          isMulti
          options={LEAGUE_OPTIONS}
          value={LEAGUE_OPTIONS.filter((o) => selectedLeagues.includes(o.value))}
          onChange={(selected) => onChangeLeagues(selected.map((o) => o.value))}
          placeholder="All leagues"
          styles={selectStyles}
          classNamePrefix="rs"
        />
      </div>

      <div className="filter-group">
        <span className="filter-label">Clubs</span>
        <Select
          isMulti
          options={CLUB_OPTIONS}
          value={CLUB_OPTIONS.filter((o) => selectedClubs.includes(o.value))}
          onChange={(selected) => onChangeClubs(selected.map((o) => o.value))}
          formatOptionLabel={formatClubOption}
          placeholder="All clubs"
          styles={{ ...selectStyles, control: (base, state) => ({ ...selectStyles.control(base, state), minWidth: 260 }) }}
          classNamePrefix="rs"
        />
      </div>

      {hasFilters && (
        <button type="button" className="clear-filters" onClick={onClearAll}>
          Clear filters
        </button>
      )}
    </div>
  );
}
