import { useEffect, useState } from "react";

const COUNTRY = "TZ"; // two-letter country code

export default function WhereToWatch({ id }) {
  const [info, setInfo] = useState(null);
  const [status, setStatus] = useState("Checking where to watch...");

  useEffect(() => {
    const [type, number] = String(id).split("-");
    const key = import.meta.env.VITE_TMDB_KEY;
    fetch(`https://api.themoviedb.org/3/${type}/${number}/watch/providers?api_key=${key}`)
      .then((res) => {
        if (!res.ok) throw new Error();
        return res.json();
      })
      .then((data) => {
        setInfo(data.results?.[COUNTRY] || null);
        setStatus(data.results?.[COUNTRY] ? "" : "No services listed for your country.");
      })
      .catch(() => setStatus("Could not load viewing services."));
  }, [id]);

  const groups = [["Free", "free"], ["Free with ads", "ads"], ["Subscription", "flatrate"], ["Rent", "rent"], ["Buy", "buy"]];

  return (
    <section>
      <h3>Where to watch</h3>
      <p>{status}</p>
      {info && (
        <>
          {groups.filter(([, k]) => info[k]).map(([label, k]) => (
            <p key={k}>{label}: {info[k].map((p) => p.provider_name).join(", ")}</p>
          ))}
          <a className="action" href={info.link} target="_blank" rel="noreferrer">See options</a>
          <p><small>Streaming data from JustWatch.</small></p>
        </>
      )}
    </section>
  );
}
