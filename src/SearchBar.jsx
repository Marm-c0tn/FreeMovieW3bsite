export default function SearchBar({ value, onChange }) {
  return (
    <input
      className="search"
      type="search"
      aria-label="Search movies by title"
      placeholder="Search movies by title"
      value={value}
      onChange={(e) => onChange(e.target.value)}
    />
  );
}
