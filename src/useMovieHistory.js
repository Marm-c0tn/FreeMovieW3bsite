import { useEffect, useState } from "react";

// Remembers the open movie in browser history, so Back and Forward work
export function useMovieHistory() {
  const [movie, setMovie] = useState(() => window.history.state?.movie || null);

  useEffect(() => {
    const onPop = (e) => setMovie(e.state?.movie || null);
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  function show(next) {
    if (next) window.history.pushState({ movie: next }, "");
    else if (window.history.state?.movie) window.history.replaceState(null, "");
    setMovie(next);
  }

  return [movie, show];
}
