import { movies } from "./movies";

// Made-up titles. Replace them with real, legally available movies.
const make = (start, genre, titles) =>
  titles.map((title, i) => ({
    id: start + i, title, genres: [genre], release_year: 2025, rating: 7.5,
    duration: 100, poster_url: "", video_url: "", description: "Description coming soon.",
  }));

export const categories = [
  { name: "K-Drama", movies: make(100, "K-Drama", ["Seoul Rain", "Spring Letter", "Night Cafe", "First Snow"]) },
  { name: "Western", movies: make(200, "Western", ["Dust Valley", "Last Rider", "Red Canyon", "Silver Town"]) },
    { name: "Anime", movies: make(300, "Anime", ["Sky Ronin", "Spirit Academy", "Moon Blade", "Neon Fox"]) },
  { name: "Indian", movies: make(400, "Indian", ["Monsoon Song", "Two Weddings", "Jaipur Nights", "The Tea Seller"]) },
  { name: "Turkish", movies: make(500, "Turkish", ["Bosphorus Bridge", "The Carpet House", "Old Harbour", "Winter Rose"]) },
  { name: "More movies", movies },
]