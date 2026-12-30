import { useState } from "react";

// Add a film only after checking its rights. "id" is the end of its archive.org address.
const films = [{ id: "night_of_the_living_dead", title: "Night of the Living Dead (1968, horror)" }];

export default function Classics() {
  const [playing, setPlaying] = useState(null);

  return (
    <section>
      <h2>Free classics</h2>
      <div className="chips">
        {films.map((f) => (
          <button key={f.id} className="chip" onClick={() => setPlaying(playing === f ? null : f)}>
            {playing === f ? "Close" : "Play"} {f.title}
          </button>
        ))}
      </div>
      {playing && (
        <iframe
          title={playing.title}
          src={`https://archive.org/embed/${playing.id}`}
          style={{ width: "100%", aspectRatio: "16 / 9", border: 0 }}
          allowFullScreen
        />
      )}
    </section>
  );
}
