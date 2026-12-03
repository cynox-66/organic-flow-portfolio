import RedesignPage from "./redesign/Page";

const NotFound = () => (
  <main style={{ minHeight: "100vh", display: "grid", placeItems: "center", background: "#08080b", color: "#f4f1ee", fontFamily: "system-ui, sans-serif", textAlign: "center", padding: 24 }}>
    <div>
      <h1 style={{ fontSize: "clamp(56px,14vw,140px)", margin: 0, letterSpacing: "-0.03em" }}>404</h1>
      <p style={{ opacity: 0.6 }}>That page does not exist.</p>
      <a href="/" style={{ color: "#ffb286" }}>Back home</a>
    </div>
  </main>
);

const App = () => (window.location.pathname === "/" || window.location.pathname === "/index.html" ? <RedesignPage /> : <NotFound />);
export default App;
