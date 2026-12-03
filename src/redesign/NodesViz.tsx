import { useEffect, useRef } from "react";
import { NODES, EDGES } from "./data";
import { isLite } from "./lite";

// Interactive service graph. Nodes float and ease toward the cursor, packets travel the
// edges, hover lights connections, click selects a layer (detail panel lives in Page).
const NodesViz = ({ selected, onSelect }: { selected: string; onSelect: (id: string) => void }) => {
  const cv = useRef<HTMLCanvasElement>(null);
  const sel = useRef(selected);
  sel.current = selected;
  const cb = useRef(onSelect);
  cb.current = onSelect;

  useEffect(() => {
    const canvas = cv.current!;
    const ctx = canvas.getContext("2d")!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lite = isLite();
    let w = 0, h = 0, raf = 0, visible = true, hover: string | null = null, last = 0;
    const mouse = { x: -999, y: -999 };
    const dpr = lite ? 1 : Math.min(window.devicePixelRatio || 1, 2);
    const pos = NODES.map((n, i) => ({ ...n, px: 0, py: 0, ox: 0, oy: 0, sc: 1, ph: i * 1.7, init: false }));
    const byId = Object.fromEntries(pos.map((n) => [n.id, n]));
    const packets = EDGES.flatMap((e, i) => [
      { e, t: (i * 0.17) % 1, s: 0.0022 + (i % 3) * 0.0009 },
      { e, t: (i * 0.17 + 0.5) % 1, s: 0.0018 + (i % 2) * 0.001 },
    ]);
    const resize = () => {
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const hit = (mx: number, my: number) => {
      for (const n of pos) if (Math.hypot(mx - n.px, my - n.py) < (lite ? 40 : 34)) return n.id;
      return null;
    };
    const local = (e: PointerEvent) => { const r = canvas.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; };
    const onMove = (e: PointerEvent) => { local(e); hover = hit(mouse.x, mouse.y); canvas.style.cursor = hover ? "pointer" : "default"; };
    const onLeave = () => { hover = null; mouse.x = mouse.y = -999; };
    const onClick = (e: PointerEvent) => { local(e); const id = hit(mouse.x, mouse.y); if (id) cb.current(id); };
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(canvas);
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (!visible || document.hidden) return;
      if (lite && now - last < 33) return;
      last = now;
      const t = reduce ? 0 : now / 1000;
      ctx.clearRect(0, 0, w, h);
      const m = w < 600;
      for (const n of pos) {
        const bx = (m ? 0.1 + n.x * 0.8 : n.x) * w + Math.sin(t * 0.6 + n.ph) * 7;
        const by = (m ? 0.08 + n.y * 0.84 : n.y) * h + Math.cos(t * 0.5 + n.ph) * 7;
        // ease toward the cursor a little (lerp), springs back on leave
        const d = Math.hypot(mouse.x - bx, mouse.y - by);
        const pull = d < 150 && !lite ? (1 - d / 150) * 0.16 : 0;
        n.ox += ((mouse.x - bx) * pull - n.ox) * 0.12;
        n.oy += ((mouse.y - by) * pull - n.oy) * 0.12;
        if (!n.init) { n.px = bx; n.py = by; n.init = true; }
        n.px += (bx + n.ox - n.px) * 0.2; n.py += (by + n.oy - n.py) * 0.2;
        const target = n.id === hover ? 1.35 : n.id === sel.current ? 1.2 : 1;
        n.sc += (target - n.sc) * 0.15;
      }
      const a = hover ?? sel.current;
      for (const [x, y] of EDGES) {
        const p = byId[x], q = byId[y];
        const on = a === x || a === y;
        ctx.strokeStyle = on ? "rgba(250,160,110,0.85)" : "rgba(255,255,255,0.14)";
        ctx.lineWidth = on ? 1.6 : 1;
        ctx.beginPath(); ctx.moveTo(p.px, p.py); ctx.lineTo(q.px, q.py); ctx.stroke();
      }
      for (const k of packets) {
        if (!reduce) k.t = (k.t + k.s) % 1;
        const p = byId[k.e[0]], q = byId[k.e[1]];
        const on = a === k.e[0] || a === k.e[1];
        ctx.fillStyle = on ? "#ffb98a" : "rgba(255,255,255,0.7)";
        ctx.beginPath();
        ctx.arc(p.px + (q.px - p.px) * k.t, p.py + (q.py - p.py) * k.t, on ? 3 : 2, 0, 6.283);
        ctx.fill();
      }
      for (const n of pos) {
        const on = a === n.id;
        const linked = EDGES.some(([x, y]) => (x === a && y === n.id) || (y === a && x === n.id));
        const r = 7 * n.sc;
        if (on || linked) {
          const g = ctx.createRadialGradient(n.px, n.py, 0, n.px, n.py, 50);
          g.addColorStop(0, `rgba(250,160,110,${on ? 0.4 : 0.22})`); g.addColorStop(1, "rgba(250,160,110,0)");
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(n.px, n.py, 50, 0, 6.283); ctx.fill();
        }
        if (n.id === sel.current) {
          ctx.strokeStyle = "rgba(255,185,138,.6)"; ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.arc(n.px, n.py, r + 6 + (reduce ? 0 : (Math.sin(now / 400) + 1) * 2.5), 0, 6.283); ctx.stroke();
        }
        ctx.fillStyle = on ? "#ffb98a" : linked ? "#f0d7c4" : "#ffffff";
        ctx.beginPath(); ctx.arc(n.px, n.py, r, 0, 6.283); ctx.fill();
        ctx.fillStyle = on || linked ? "#fff" : "rgba(255,255,255,0.7)";
        ctx.font = "500 12px 'Geist Mono', ui-monospace, monospace";
        ctx.textAlign = "center";
        ctx.fillText(n.label.toUpperCase(), n.px, n.py + 30);
      }
    };
    resize();
    window.addEventListener("resize", resize);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerleave", onLeave);
    canvas.addEventListener("pointerdown", onClick);
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf); io.disconnect();
      window.removeEventListener("resize", resize);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
      canvas.removeEventListener("pointerdown", onClick);
    };
  }, []);

  return (
    <div className="rd-nodes">
      <canvas ref={cv} className="rd-nodes-canvas" aria-label="Interactive map of the stack layers. Use the list to pick a layer." />
    </div>
  );
};
export default NodesViz;
