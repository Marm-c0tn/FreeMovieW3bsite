const key = import.meta.env.VITE_TMDB_KEY;

const rows = [
  { name: "K-Drama", type: "tv", params: { with_origin_country: "KR", with_genres: "18" } },
  { name: "Western", type: "movie", params: { with_origin_country: "US" } },
  { name: "Western", type: "tv", params: { with_origin_country: "US", without_genres: "10763,10764,10767" } },
  { name: "Anime", type: "tv", params: { with_origin_country: "JP", with_genres: "16" } },
  { name: "Indian", type: "movie", params: { with_origin_country: "IN" } },
  { name: "Turkish", type: "tv", params: { with_origin_country: "TR" } },
  { name: "More movies", type: "movie", params: {} },
];

async function loadRow(row) {
  const query = new URLSearchParams({
    api_key: key,
    sort_by: "popularity.desc",
    include_adult: "false",
    "vote_count.gte": "20",
    ...row.params,
  });
  const res = await fetch(`https://api.themoviedb.org/3/discover/${row.type}?${query}`);
  if (!res.ok) throw new Error("TMDB request failed");
  const data = await res.json();
  const movies = data.results.map((m) => ({
    id: `${row.type}-${m.id}`,
    title: m.title || m.name,
    release_year: (m.release_date || m.first_air_date || "").slice(0, 4),
    genres: [row.name === "More movies" ? "Movie" : row.name],
    rating: m.vote_average.toFixed(1),
    poster_url: m.poster_path ? `https://image.tmdb.org/t/p/w342${m.poster_path}` : "",
    video_url: "",
    description: m.overview || "No description yet.",
  }));
  return { name: row.name, movies };
}

export function loadRows() {
  if (!key) return Promise.reject(new Error("No key"));
  // Rows with the same name are mixed: one movie, one series, and so on
  return Promise.all(rows.map(loadRow)).then((loaded) => {
    const merged = new Map();
    for (const { name, movies } of loaded) {
      const first = merged.get(name) || [];
      const length = Math.max(first.length, movies.length);
      const mixed = Array.from({ length }, (_, i) => [first[i], movies[i]]).flat().filter(Boolean);
      merged.set(name, mixed);
    }
    return [...merged].map(([name, movies]) => ({ name, movies }));
  });
}
