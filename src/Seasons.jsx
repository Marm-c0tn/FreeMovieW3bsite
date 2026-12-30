import { useEffect, useState } from "react";

const key = import.meta.env.VITE_TMDB_KEY;
const get = (path) =>
  fetch(`https://api.themoviedb.org/3/${path}?api_key=${key}`).then((res) => {
    if (!res.ok) throw new Error();
    return res.json();
  });

export default function Seasons({ id }) {
  const [seasons, setSeasons] = useState([]);
  const [number, setNumber] = useState(null);
  const [episodes, setEpisodes] = useState([]);
  const [status, setStatus] = useState("Loading episodes...");

  useEffect(() => {
    get(`tv/${id}`)
      .then((show) => {
        const list = show.seasons.filter((s) => s.season_number > 0);
        setSeasons(list);
        if (list.length) setNumber(list[0].season_number);
        else setStatus("No episodes listed yet.");
      })
      .catch(() => setStatus("Could not load episodes."));
  }, [id]);

  useEffect(() => {
    if (number === null) return;
    let current = true;
    setStatus("Loading episodes...");
    setEpisodes([]);
    get(`tv/${id}/season/${number}`)
      .then((data) => {
        if (!current) return;
        setEpisodes(data.episodes);
        setStatus("");
      })
      .catch(() => current && setStatus("Could not load episodes."));
    return () => (current = false);
  }, [id, number]);

  return (
    <section>
      <h2>Episodes</h2>
      <div className="chips">
        {seasons.map((s) => (
          <button key={s.id} className={s.season_number === number ? "chip active" : "chip"}
            onClick={() => setNumber(s.season_number)}>
            Season {s.season_number}
          </button>
        ))}
      </div>
      <p>{status}</p>
      <div className="episodes">
        {episodes.map((e) => (
          <article className="episode" key={e.id}>
            <div className="still">
              {e.still_path
                ? <img src={`https://image.tmdb.org/t/p/w300${e.still_path}`} alt="" loading="lazy" />
                : <span>No picture</span>}
            </div>
            <h3>{e.episode_number}. {e.name}</h3>
            <p>{e.overview}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
