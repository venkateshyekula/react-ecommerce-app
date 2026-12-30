import "./SearchBar.css";

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

const SearchBar = ({
  value,
  onChange,
  placeholder = "Search products by name, category, or brand...",
}: SearchBarProps) => {
  return (
    <div className="myn-search">
      <i className="bi bi-search myn-search-icon" aria-hidden="true" />

      <input
        type="search"
        className="myn-search-input"
        value={value}
        placeholder={placeholder}
        aria-label={placeholder}
        onChange={(event) => onChange(event.target.value)}
      />

      {value ? (
        <button
          type="button"
          className="myn-search-clear"
          onClick={() => onChange("")}
          aria-label="Clear search"
        >
          <i className="bi bi-x-lg" aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
};

export default SearchBar;