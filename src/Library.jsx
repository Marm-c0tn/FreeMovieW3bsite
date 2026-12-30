import { useEffect, useState } from "react";

const API = "http://localhost:3000"; // your friend's server

function Player({ movie }) {
  const style = { width: "100%", aspectRatio: "16 / 9", border: 0 };
  const youtube = movie.video_url.match(/(?:youtu\.be\/|v=|embed\/)([\w-]{11})/);
  if (youtube) {
    return <iframe title={movie.title} style={style} allowFullScreen
      src={`https://www.youtube.com/embed/${youtube[1]}`} />;
  }
  if (/\.(mp4|webm)(\?|$)/i.test(movie.video_url)) {
    return <video style={style} src={movie.video_url} controls />;
  }
  return <a className="action" href={movie.video_url} target="_blank" rel="noreferrer">Watch {movie.title}</a>;
}

export default function Library() {
  const [movies, setMovies] = useState([]);
  const [status, setStatus] = useState("Loading...");
  const [playing, setPlaying] = useState(null);

  useEffect(() => {
    fetch(`${API}/movies`)
      .then((res) => {
        if (!res.ok) throw new Error();
        return res.json();
      })
      .then((list) => {
        setMovies(list);
        setStatus(list.length ? "" : "No movies added yet.");
      })
      .catch(() => setStatus("The movie server isn't running."));
  }, []);

  return (
    <section>
      <h2>Watch free</h2>
      <p>{status}</p>
      {playing && (
        <>
          <h3>{playing.title}</h3>
          <p>{playing.description}</p>
          <Player movie={playing} />
        </>
      )}
      <div className="grid">
        {movies.map((m) => (
          <button className="card" key={m.id} onClick={() => setPlaying(m)}>
            <div className="poster">
              {m.poster_url ? <img src={m.poster_url} alt="" /> : <span>{m.title}</span>}
            </div>
            <h3>{m.title}</h3>
            <p>{m.year} {m.genre}</p>
          </button>
        ))}
      </div>
    </section>
  );
}
