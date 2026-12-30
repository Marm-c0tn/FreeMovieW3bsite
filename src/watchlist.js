import { useSyncExternalStore } from "react";

// Saved in this browser for now. Later the back end can store it per user.
let list = [];
try {
  list = JSON.parse(localStorage.getItem("watchlist")) || [];
} catch {
  list = [];
}
const listeners = new Set();

export function toggle(movie) {
  list = list.some((m) => m.id === movie.id)
    ? list.filter((m) => m.id !== movie.id)
    : [...list, movie];
  try {
    localStorage.setItem("watchlist", JSON.stringify(list));
  } catch {
    // Storage is unavailable; the list lasts until the page reloads
  }
  listeners.forEach((update) => update());
}

function subscribe(update) {
  listeners.add(update);
  return () => listeners.delete(update);
}

export const useWatchlist = () => useSyncExternalStore(subscribe, () => list);
