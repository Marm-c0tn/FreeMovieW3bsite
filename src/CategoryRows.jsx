import { useEffect, useRef } from "react";
import MovieCard from "./MovieCard";
import "./Rows.css";

function Row({ movies, reverse, onSelect }) {
  const row = useRef(null);
  const paused = useRef(false);

  // Keep the position inside the list so it loops both ways
  function wrap() {
    const el = row.current;
    const half = el.scrollWidth / 2;
    if (el.scrollLeft >= half) el.scrollLeft -= half;
    else if (el.scrollLeft <= 0) el.scrollLeft += half - 1;
  }

  // Move slowly while the person is not using the row
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => {
      if (!paused.current && row.current) row.current.scrollLeft += reverse ? -1 : 1;
    }, 30);
    return () => clearInterval(timer);
  }, [reverse]);

  const move = (amount) => row.current.scrollBy({ left: amount, behavior: "smooth" });
  const pause = () => (paused.current = true);
  const play = () => (paused.current = false);

  return (
    <div className="scroller" onMouseEnter={pause} onMouseLeave={play} onTouchStart={pause} onTouchEnd={play}>
      <button className="arrow left" aria-label="Scroll left" onClick={() => move(-500)}>‹</button>
      <div className="row" ref={row} onScroll={wrap}>
        {[...movies, ...movies].map((movie, i) => (
          <div className="slide" key={i} aria-hidden={i >= movies.length}>
            <MovieCard movie={movie} onSelect={onSelect} />
          </div>
        ))}
      </div>
      <button className="arrow right" aria-label="Scroll right" onClick={() => move(500)}>›</button>
    </div>
  );
}

export default function CategoryRows({ categories, onSelect }) {
  return categories.map((category, i) => (
    <section key={category.name}>
      <h2>{category.name}</h2>
      <Row movies={category.movies} reverse={i % 2 === 1} onSelect={onSelect} />
    </section>
  ));
}
