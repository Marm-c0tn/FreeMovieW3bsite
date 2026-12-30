import Heart from "./Heart";

export default function MovieCard({ movie, onSelect }) {
  const year = movie.release_year ?? movie.year ?? "";

  const genresText = Array.isArray(movie.genres)
    ? movie.genres.join(", ")
    : movie.genre || "";

  const meta = [year, genresText].filter(Boolean).join(", ");
  const ratingText = movie.rating ?? movie.vote_average ?? "";

  return (
    <div className="tile">
      <button className="card" onClick={() => onSelect(movie)}>
        <div className="poster">
          {movie.poster_url ? <img src={movie.poster_url} alt="" /> : <span>{movie.title}</span>}
        </div>
        <h3>{movie.title}</h3>
        {meta && <p>{meta}</p>}
        {ratingText !== "" && <p>Rated {ratingText}</p>}
      </button>
      <Heart movie={movie} />
    </div>
  );
}