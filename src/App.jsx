import { useEffect, useState } from "react";
import { loadRows } from "./tmdb";
import { searchTmdb } from "./search";
import { fetchMovies } from "./api";
import { useWatchlist } from "./watchlist";
import { useMovieHistory } from "./useMovieHistory";
import Banner from "./Banner";
import CategoryRows from "./CategoryRows";
import Classics from "./Classics";
import Footer from "./Footer";
import Login from "./Login";
import MovieCard from "./MovieCard";
import MovieDetails from "./MovieDetails";
import SearchBar from "./SearchBar";
import "./App.css";
import "./New.css";
import Library from "./Library";
import Admin from "./Admin";

const pages = ["Home", "Movies", "Series", "My list"];

function normalizeBackendMovie(m) {
  return {
    id: `backend-${m.id}`,
    backendId: m.id,
    title: m.title,
    name: m.title,
    genre: m.genre,
    year: m.year,
    overview: m.description || "",
    poster: m.poster_url || "",
    backdrop: m.poster_url || "",
    video_url: m.video_url || "",
    permission: m.permission || "",
    source: "backend",
  };
}

export default function App() {
  const [categories, setCategories] = useState([]);
  const [backendMovies, setBackendMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [page, setPage] = useState("Home");
  const [query, setQuery] = useState("");
  const [found, setFound] = useState({ text: "", list: [], error: false });
  const [selected, setSelected] = useMovieHistory();
  const saved = useWatchlist();
  const text = query.trim();

  function load() {
    setLoading(true);
    setFailed(false);

    Promise.allSettled([loadRows(), fetchMovies()])
      .then(([tmdbRes, backendRes]) => {
        const tmdbRows = tmdbRes.status === "fulfilled" ? tmdbRes.value : [];
        const dbMovies =
          backendRes.status === "fulfilled" && Array.isArray(backendRes.value)
            ? backendRes.value.map(normalizeBackendMovie)
            : [];

        setBackendMovies(dbMovies);

        const rows = [...tmdbRows];
        if (dbMovies.length) {
          rows.unshift({
            name: "From Server",
            movies: dbMovies,
          });
        }

        setCategories(rows);
        if (tmdbRes.status === "rejected" && backendRes.status === "rejected") {
          setFailed(true);
        }
      })
      .finally(() => setLoading(false));
  }

  useEffect(load, []);

  // Wait until typing pauses, then search TMDB + backend movies
  useEffect(() => {
    if (!text) return;
    const controller = new AbortController();
    const timer = setTimeout(() => {
      Promise.allSettled([
        searchTmdb(text, controller.signal),
        fetchMovies({ search: text }),
      ]).then(([tmdbRes, dbRes]) => {
        if (controller.signal.aborted) return;

        const tmdbList = tmdbRes.status === "fulfilled" ? tmdbRes.value : [];
        const dbList =
          dbRes.status === "fulfilled" && Array.isArray(dbRes.value)
            ? dbRes.value.map(normalizeBackendMovie)
            : [];

        if (tmdbRes.status === "rejected" && dbRes.status === "rejected") {
          setFound({ text, list: [], error: true });
          return;
        }

        setFound({ text, list: [...dbList, ...tmdbList], error: false });
      });
    }, 400);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [text]);

  function open(movie) {
    setSelected(movie);
    window.scrollTo(0, 0);
  }

  function search(value) {
    setQuery(value);
    setSelected(null);
  }

  function go(name) {
    setPage(name);
    search("");
  }

  const grid = (list) => (
    <div className="grid">
      {list.map((m) => (
        <MovieCard key={m.id} movie={m} onSelect={open} />
      ))}
    </div>
  );

  let content;
  if (selected) {
    content = (
      <MovieDetails
        key={selected.id}
        movie={selected}
        onBack={() => window.history.back()}
      />
    );
  } else if (text) {
    if (found.text !== text) content = <p>Searching...</p>;
    else if (found.error) content = <p>Search failed. Check your internet.</p>;
    else if (!found.list.length) content = <p>No movies found. Try another title.</p>;
    else content = grid(found.list);
  } else if (page === "My list") {
    content = saved.length ? grid(saved) : <p>Tap a heart to save a movie.</p>;
  } else if (loading) {
    content = (
      <div className="grid" aria-label="Loading movies">
        {Array.from({ length: 10 }, (_, i) => (
          <div key={i} className="skeleton" />
        ))}
      </div>
    );
  } else if (failed) {
    content = (
      <>
        <p>Could not load movies. Check your internet, backend, and VITE_API_URL.</p>
        <button className="action" onClick={load}>
          Try again
        </button>
      </>
    );
  } else {
    const type = page === "Movies" ? "movie-" : page === "Series" ? "tv-" : "";
    const rows = categories
      .map((c) => ({
        ...c,
        movies: c.movies.filter((m) =>
          type ? m.id.startsWith(type) || m.source === "backend" : true
        ),
      }))
      .filter((c) => c.movies.length);

    const featured =
      backendMovies[0] || categories.find((c) => c.name === "More movies")?.movies[0];

    content = (
      <>
        {page === "Home" && featured && <Banner movie={featured} onSelect={open} />}
        <CategoryRows key={page} categories={rows} onSelect={open} />
        {page === "Home" && <Classics />}
        {page === "Home" && <Library />}
      </>
    );
  }

  return (
    <main>
      <header>
        <h1>Free Movies</h1>
        <SearchBar value={query} onChange={search} />
        <Login />
      </header>
      <nav className="chips">
        {pages.map((name) => (
          <button
            key={name}
            className={page === name ? "chip active" : "chip"}
            onClick={() => go(name)}
          >
            {name}
          </button>
        ))}
      </nav>
      {content}
      <Footer />
      <Admin onMoviesChanged={load} />
    </main>
  );
}
