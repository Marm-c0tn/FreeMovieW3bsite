export default function Footer() {
  return (
    <footer style={{ marginTop: "2rem", borderTop: "4px dotted var(--accent)", paddingTop: "1rem" }}>
      <p>About: Free Movies helps you discover movies and series.</p>
      <p>Contact: <a style={{ color: "var(--accent)" }} href="mailto:you@example.com">Email us</a></p>
      <img src="/tmdb.svg" alt="TMDB logo" width="100" />
      <p><small>This product uses the TMDB API but is not endorsed or certified by TMDB.</small></p>
    </footer>
  );
}
