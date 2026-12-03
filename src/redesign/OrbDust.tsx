import { useEffect, useRef } from "react";
import { isLite } from "./lite";

// Glittering crystal dust inside the orb. Particles live in a unit sphere and slowly rotate; when the
// orb travels across the screen they lag behind it (slosh) and spring back, like grains in a snow globe.
const OrbDust = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!;
    const ctx = c.getContext("2d")!;
    const lite = isLite();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const N = lite ? 18 : 64;
    const P = Array.from({ length: N }, () => {
      const u = Math.random() * 2 - 1, th = Math.random() * Math.PI * 2, r = Math.cbrt(Math.random()) * 0.88, s = Math.sqrt(1 - u * u);
      return { x: r * s * Math.cos(th), y: r * u, z: r * s * Math.sin(th), sz: 1.0 + Math.random() * 2.2, ph: Math.random() * 6.28, w: 0.6 + Math.random() * 0.8, hue: Math.random() };
    });
    const parent = c.parentElement!;
    let S = 0, vis = true, raf = 0, last = 0, prevX = 0, prevY = 0, init = false;
    const sl = { x: 0, y: 0, vx: 0, vy: 0 };
    const rs = () => { const d = lite ? 1 : Math.min(devicePixelRatio || 1, 1.5); S = c.clientWidth; c.width = S * d; c.height = S * d; ctx.setTransform(d, 0, 0, d, 0, 0); };
    const draw = (now: number, dt: number) => {
      const t = now / 1000;
      const rc = parent.getBoundingClientRect();
      if (!init) { prevX = rc.left; prevY = rc.top; init = true; }
      const vx = (rc.left - prevX) / Math.max(dt, 0.001), vy = (rc.top - prevY) / Math.max(dt, 0.001);
      prevX = rc.left; prevY = rc.top;
      // spring the slosh offset toward -velocity lag, with overshoot
      const k = 38, damp = 5.5;
      sl.vx += (-sl.x * k - sl.vx * damp - vx * 0.0045 * k) * dt; sl.vy += (-sl.y * k - sl.vy * damp - vy * 0.0045 * k) * dt;
      sl.x += sl.vx * dt; sl.y += sl.vy * dt;
      sl.x = Math.max(-0.5, Math.min(0.5, sl.x)); sl.y = Math.max(-0.5, Math.min(0.5, sl.y));
      ctx.clearRect(0, 0, S, S);
      ctx.globalCompositeOperation = "lighter";
      const a = reduce ? 0.6 : t * 0.22, cy = Math.cos(a), sy = Math.sin(a), cx = Math.cos(a * 0.6), sx = Math.sin(a * 0.6);
      const R = S / 2;
      for (const p of P) {
        let x = p.x * cy - p.z * sy, z = p.x * sy + p.z * cy, y = p.y * cx - z * sx; z = p.y * sx + z * cx;
        const depth = (z + 1) / 2; // 0 far .. 1 near
        // nearer grains drift more with the slosh (parallax)
        x += sl.x * (0.4 + depth * 0.9) + Math.sin(t * p.w + p.ph) * 0.012;
        y += sl.y * (0.4 + depth * 0.9) + Math.cos(t * p.w * 0.8 + p.ph) * 0.012;
        const d = Math.hypot(x, y); if (d > 0.93) { x *= 0.93 / d; y *= 0.93 / d; }
        const tw = reduce ? 0.8 : 0.45 + 0.55 * Math.abs(Math.sin(t * 1.6 * p.w + p.ph));
        const al = Math.min(1, (0.3 + depth * 0.8) * tw), r = p.sz * (0.7 + depth * 0.9);
        const px = R + x * R, py = R - y * R;
        ctx.fillStyle = p.hue > 0.55 ? `rgba(255,190,150,${al})` : `rgba(190,160,255,${al})`;
        // diamond crystal
        ctx.beginPath(); ctx.moveTo(px, py - r * 1.5); ctx.lineTo(px + r, py); ctx.lineTo(px, py + r * 1.5); ctx.lineTo(px - r, py); ctx.closePath(); ctx.fill();
        if (depth > 0.8 && tw > 0.85) { ctx.fillStyle = `rgba(255,255,255,${al * 0.5})`; ctx.fillRect(px - r * 2.4, py - 0.4, r * 4.8, 0.8); ctx.fillRect(px - 0.4, py - r * 2.4, 0.8, r * 4.8); }
      }
      ctx.globalCompositeOperation = "source-over";
    };
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (!vis || document.hidden || parent.dataset.on === "0") return;
      const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now;
      draw(now, dt);
    };
    const io = new IntersectionObserver(([e]) => (vis = e.isIntersecting)); io.observe(c);
    rs(); window.addEventListener("resize", rs);
    if (lite || reduce) { draw(2000, 0.016); } else raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); io.disconnect(); window.removeEventListener("resize", rs); };
  }, []);
  return <canvas ref={ref} className="rd-orb-dust" aria-hidden="true" />;
};
export default OrbDust;
