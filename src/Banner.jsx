import "./Banner.css";

export default function Banner({ movie, onSelect }) {
  return (
    <section className="banner">
      {movie.poster_url && <img src={movie.poster_url} alt="" />}
      <div>
        <p>Featured today</p>
        <h2>{movie.title}</h2>
        <p>{movie.release_year}, rated {movie.rating}</p>
        <p className="summary">{movie.description}</p>
        <button className="action" onClick={() => onSelect(movie)}>More info</button>
      </div>
    </section>
  );
}
