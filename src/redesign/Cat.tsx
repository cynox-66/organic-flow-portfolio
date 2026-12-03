import { useEffect, useRef, useState } from "react";

// Hand-drawn SVG cat. Original artwork (no third-party asset). Eyes follow the cursor,
// tail wags, click for a line.
const LINES = ["meow. hire him.", "he writes tests. sometimes.", "purr-fect pull requests", "i debug, you pet me"];
const Cat = () => {
  const ref = useRef<SVGSVGElement>(null);
  const [say, setSay] = useState<string | null>(null);
  const n = useRef(0);
  useEffect(() => {
    const svg = ref.current!;
    const pupils = svg.querySelectorAll<SVGElement>(".pupil");
    const move = (e: PointerEvent) => {
      const r = svg.getBoundingClientRect();
      const cx = r.left + r.width * 0.5, cy = r.top + r.height * 0.42;
      const a = Math.atan2(e.clientY - cy, e.clientX - cx);
      const d = Math.min(4, Math.hypot(e.clientX - cx, e.clientY - cy) / 60);
      pupils.forEach((p) => (p.style.transform = `translate(${Math.cos(a) * d}px, ${Math.sin(a) * d}px)`));
    };
    window.addEventListener("pointermove", move);
    return () => window.removeEventListener("pointermove", move);
  }, []);
  useEffect(() => { if (!say) return; const t = setTimeout(() => setSay(null), 2200); return () => clearTimeout(t); }, [say]);
  return (
    <div className="rd-cat-wrap">
      {say && <span className="rd-say">{say}</span>}
      <svg ref={ref} className="rd-cat" viewBox="0 0 160 120" role="img" aria-label="A cat. Click it." onClick={() => { setSay(LINES[n.current++ % LINES.length]); }}>
        <g className="tail"><path d="M118 100c24 2 34-14 26-32" fill="none" stroke="#1a1a22" strokeWidth="9" strokeLinecap="round" /></g>
        <ellipse cx="80" cy="96" rx="44" ry="22" fill="#1a1a22" />
        <path d="M46 62l-4-30 22 14zM114 62l4-30-22 14z" fill="#1a1a22" />
        <path d="M49 55l-1-14 10 7zM111 55l1-14-10 7z" fill="#ffb286" opacity=".7" />
        <ellipse cx="80" cy="66" rx="36" ry="30" fill="#1a1a22" />
        <ellipse cx="66" cy="64" rx="8" ry="9" fill="#f4f1ee" /><ellipse cx="94" cy="64" rx="8" ry="9" fill="#f4f1ee" />
        <g className="eyes"><circle className="pupil" cx="66" cy="65" r="4" fill="#08080b" /><circle className="pupil" cx="94" cy="65" r="4" fill="#08080b" /></g>
        <path d="M76 76l4 4 4-4z" fill="#ffb286" />
        <path d="M80 80v4M72 86q4 3 8-2M88 86q-4 3-8-2" fill="none" stroke="#f4f1ee" strokeWidth="1.6" strokeLinecap="round" opacity=".8" />
        <path d="M52 76l-18-3M52 80l-18 3M108 76l18-3M108 80l18 3" stroke="#f4f1ee" strokeWidth="1.2" opacity=".5" />
        <ellipse cx="62" cy="112" rx="10" ry="5" fill="#222230" /><ellipse cx="98" cy="112" rx="10" ry="5" fill="#222230" />
      </svg>
    </div>
  );
};
export default Cat;
