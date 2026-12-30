const key = import.meta.env.VITE_TMDB_KEY;

export async function searchTmdb(text, signal) {
  const query = new URLSearchParams({ api_key: key, query: text, include_adult: "false" });
  const res = await fetch(`https://api.themoviedb.org/3/search/multi?${query}`, { signal });
  if (!res.ok) throw new Error("Search failed");
  const data = await res.json();
  return data.results
    .filter((m) => m.media_type === "movie" || m.media_type === "tv")
    .map((m) => ({
      id: `${m.media_type}-${m.id}`,
      title: m.title || m.name,
      release_year: (m.release_date || m.first_air_date || "").slice(0, 4),
      genres: [m.media_type === "tv" ? "Series" : "Movie"],
      rating: (m.vote_average || 0).toFixed(1),
      poster_url: m.poster_path ? `https://image.tmdb.org/t/p/w342${m.poster_path}` : "",
      video_url: "",
      description: m.overview || "No description yet.",
    }));
}
