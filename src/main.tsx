import { createRoot } from "react-dom/client";
import gsap from "gsap";
import App from "./App.tsx";

gsap.config({ autoSleep: 60, force3D: true });

createRoot(document.getElementById("root")!).render(<App />);
