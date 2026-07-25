import Select from "react-select";
import { ALL_CLUBS } from "../data";
import { LEAGUE_NAMES, leagueName } from "../leagueMeta";

const LEAGUE_OPTIONS = Object.entries(LEAGUE_NAMES).map(([slug, name]) => ({ value: slug, label: name }));
const CLUB_OPTIONS = ALL_CLUBS.map((c) => ({ value: c.clubLink, label: c.club, league: c.league }));

const selectStyles = {
  control: (base, state) => ({
    ...base,
    width: "100%",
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
      {option.league && <span className="club-option-league">{leagueName(option.league)}</span>}
    </div>
  );
}

function MultiSelectFilter({ label, options, selected, onChange, placeholder, formatOptionLabel }) {
  return (
    <div className="filter-group">
      <span className="filter-label">{label}</span>
      <Select
        isMulti
        options={options}
        value={options.filter((o) => selected.includes(o.value))}
        onChange={(chosen) => onChange(chosen.map((o) => o.value))}
        formatOptionLabel={formatOptionLabel}
        placeholder={placeholder}
        styles={selectStyles}
        classNamePrefix="rs"
      />
    </div>
  );
}

export default function FilterBar({ selectedLeagues, onChangeLeagues, selectedClubs, onChangeClubs, onClearAll }) {
  const hasFilters = selectedLeagues.length > 0 || selectedClubs.length > 0;

  return (
    <div className="filter-bar">
      <MultiSelectFilter
        label="Leagues"
        options={LEAGUE_OPTIONS}
        selected={selectedLeagues}
        onChange={onChangeLeagues}
        placeholder="All leagues"
      />

      <MultiSelectFilter
        label="Clubs"
        options={CLUB_OPTIONS}
        selected={selectedClubs}
        onChange={onChangeClubs}
        placeholder="All clubs"
        formatOptionLabel={formatClubOption}
      />

      {hasFilters && (
        <button type="button" className="clear-filters" onClick={onClearAll}>
          Clear filters
        </button>
      )}
    </div>
  );
}
