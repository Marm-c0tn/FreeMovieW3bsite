import { useEffect, useState } from "react";
import Heart from "./Heart";
import Seasons from "./Seasons";
import WhereToWatch from "./WhereToWatch";

export default function MovieDetails({ movie, onBack }) {
  const [trailer, setTrailer] = useState("");
  const [status, setStatus] = useState("Looking for a trailer...");
  const [playing, setPlaying] = useState(Boolean(window.history.state?.playing));

  // The browser's Back button closes the trailer page
  useEffect(() => {
    const onPop = (e) => setPlaying(Boolean(e.state?.playing));
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  function openTrailer() {
    window.history.pushState({ ...window.history.state, playing: true }, "");
    setPlaying(true);
  }

  useEffect(() => {
    const [type, id] = String(movie.id).split("-");
    const key = import.meta.env.VITE_TMDB_KEY;
    fetch(`https://api.themoviedb.org/3/${type}/${id}/videos?api_key=${key}`)
      .then((res) => res.json())
      .then((data) => {
        const videos = (data.results || []).filter((v) => v.site === "YouTube" && v.type === "Trailer");
        const best = videos.find((v) => v.official) || videos[0];
        setTrailer(best ? `https://www.youtube.com/watch?v=${best.key}` : "");
        setStatus(best ? "" : "No trailer yet.");
      })
      .catch(() => setStatus("Could not load the trailer."));
  }, [movie.id]);

  if (playing && trailer) {
    return (
      <div style={{ position: "fixed", inset: 0, zIndex: 30, background: "var(--bg)", overflowY: "auto", padding: "1rem" }}>
        <button className="action" onClick={() => window.history.back()}>Back</button>
        <h2>{movie.title}: trailer</h2>
        <iframe
          title={`${movie.title} trailer`}
          src={trailer.replace("watch?v=", "embed/") + "?autoplay=1"}
          style={{ display: "block", width: "100%", maxWidth: "1100px", margin: "0 auto", aspectRatio: "16 / 9", border: 0 }}
          allow="autoplay; encrypted-media; picture-in-picture"
          allowFullScreen
        />
      </div>
    );
  }

  return (
    <section>
      <button className="action" onClick={onBack}>Back to movies</button>
      <div className="details">
        <div className="tile">
          <div className="poster">
            {movie.poster_url ? <img src={movie.poster_url} alt="" /> : <span>{movie.title}</span>}
          </div>
          <Heart movie={movie} />
        </div>
        <div>
          <h2>{movie.title}</h2>
          <p>{movie.release_year}, {movie.genres.join(", ")}</p>
          <p>Rated {movie.rating}</p>
          <p>{movie.description}</p>
          {trailer ? (
            <button className="action" onClick={openTrailer}>Watch trailer</button>
          ) : (
            <p>{status}</p>
          )}
        </div>
      </div>
      <WhereToWatch id={movie.id} />
      {String(movie.id).startsWith("tv-") && <Seasons id={String(movie.id).slice(3)} />}
    </section>
  );
}
