import { createRoot } from "react-dom/client";
import gsap from "gsap";
import App from "./App.tsx";
import "./index.css";

// ---- Theme initialization (before first paint) ----
const savedTheme = localStorage.getItem("theme");
if (savedTheme === "dark") {
  document.documentElement.setAttribute("data-theme", "dark");
} else {
  document.documentElement.setAttribute("data-theme", "light");
}

// ---- GSAP global performance config ----
gsap.config({
  autoSleep: 60,
  force3D: true,
});

createRoot(document.getElementById("root")!).render(<App />);
