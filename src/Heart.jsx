import { toggle, useWatchlist } from "./watchlist";
import "./Extras.css";

export default function Heart({ movie }) {
  const liked = useWatchlist().some((m) => m.id === movie.id);
  return (
    <button
      className="heart"
      aria-pressed={liked}
      aria-label={`${liked ? "Remove" : "Save"} ${movie.title}`}
      onClick={() => toggle(movie)}
    >
      {liked ? "♥" : "♡"}
    </button>
  );
}
