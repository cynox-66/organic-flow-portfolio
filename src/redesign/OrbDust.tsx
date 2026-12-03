import { useEffect, useRef } from "react";
import { isLite } from "./lite";

// Volumetric dust inside the glass orb. Grains live in a 3D ball with perspective. Grains behind the
// centre draw on a canvas UNDER the translucent glass (dimmer, blurrier, violet), grains in front draw
// OVER it (sharper, warmer). Each grain fades toward the rim, the whole thing is clipped to the sphere,
// parallax follows the pointer, and the grains lag behind when the orb travels, then spring back.
const glow = (rgb: string) => {
  const s = 64, k = document.createElement("canvas"); k.width = k.height = s;
  const x = k.getContext("2d")!, g = x.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  g.addColorStop(0, `rgba(${rgb},1)`); g.addColorStop(0.18, `rgba(${rgb},.85)`); g.addColorStop(0.5, `rgba(${rgb},.18)`); g.addColorStop(1, `rgba(${rgb},0)`);
  x.fillStyle = g; x.fillRect(0, 0, s, s); return k;
};
const OrbDust = () => {
  const back = useRef<HTMLCanvasElement>(null);
  const front = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cb = back.current!, cf = front.current!;
    const xb = cb.getContext("2d")!, xf = cf.getContext("2d")!;
    const lite = isLite();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const N = lite ? 22 : 90;
    const SP = [glow("255,196,160"), glow("176,150,255"), glow("255,255,255")];
    const P = Array.from({ length: N }, () => {
      const u = Math.random() * 2 - 1, th = Math.random() * Math.PI * 2, r = Math.cbrt(Math.random()) * 0.86, s = Math.sqrt(1 - u * u);
      return { x: r * s * Math.cos(th), y: r * u, z: r * s * Math.sin(th), sz: 0.5 + Math.pow(Math.random(), 2.2) * 1.8, ph: Math.random() * 6.28, w: 0.5 + Math.random() * 0.9, c: Math.random() < 0.5 ? 0 : Math.random() < 0.75 ? 1 : 2, vx: (Math.random() - 0.5) * 0.04, vy: (Math.random() - 0.5) * 0.04 };
    });
    const parent = cb.parentElement!;
    let S = 0, vis = true, raf = 0, last = 0, px0 = 0, py0 = 0, init = false, mx = 0, my = 0, tx = 0, ty = 0;
    const sl = { x: 0, y: 0, vx: 0, vy: 0 };
    const rs = () => { const d = lite ? 1 : Math.min(devicePixelRatio || 1, 1.5); S = cb.clientWidth; for (const [c, x] of [[cb, xb], [cf, xf]] as const) { c.width = S * d; c.height = S * d; x.setTransform(d, 0, 0, d, 0, 0); } };
    const mv = (e: PointerEvent) => { tx = e.clientX / innerWidth - 0.5; ty = 0.5 - e.clientY / innerHeight; };
    const sm = (a: number, b: number, v: number) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
    const draw = (now: number, dt: number) => {
      const t = now / 1000, R = S / 2;
      const rc = parent.getBoundingClientRect();
      if (!init) { px0 = rc.left; py0 = rc.top; init = true; }
      const vx = (rc.left - px0) / Math.max(dt, 0.001), vy = (rc.top - py0) / Math.max(dt, 0.001);
      px0 = rc.left; py0 = rc.top;
      mx += (tx - mx) * 0.05; my += (ty - my) * 0.05;
      const k = 30, dmp = 4.2;
      sl.vx += (-sl.x * k - sl.vx * dmp - vx * 0.0034 * k) * dt; sl.vy += (-sl.y * k - sl.vy * dmp - vy * 0.0034 * k) * dt;
      sl.x += sl.vx * dt; sl.y += sl.vy * dt;
      sl.x = Math.max(-0.45, Math.min(0.45, sl.x)); sl.y = Math.max(-0.45, Math.min(0.45, sl.y));
      for (const x of [xb, xf]) { x.save(); x.clearRect(0, 0, S, S); x.beginPath(); x.arc(R, R, R * 0.965, 0, Math.PI * 2); x.clip(); x.globalCompositeOperation = "lighter"; }
      const a = reduce ? 0.8 : t * 0.14 + mx * 0.9, b = reduce ? 0.3 : Math.sin(t * 0.11) * 0.25 + my * 0.7;
      const ca = Math.cos(a), sa = Math.sin(a), cb2 = Math.cos(b), sb = Math.sin(b);
      for (const p of P) {
        // slow flow, then rotate the whole ball
        const fx = p.x + Math.sin(t * p.w + p.ph) * 0.03 + p.vx * Math.sin(t * 0.3 + p.ph), fy = p.y + Math.cos(t * p.w * 0.9 + p.ph) * 0.03 + p.vy * Math.cos(t * 0.27 + p.ph), fz = p.z;
        let x = fx * ca - fz * sa, z = fx * sa + fz * ca, y = fy * cb2 - z * sb; z = fy * sb + z * cb2;
        const depth = (z + 1) / 2;
        const persp = 1 / (1.5 - z * 0.5);
        x = x * persp * 1.5; y = y * persp * 1.5;
        // sloshing lag, near grains move farther than far ones (parallax)
        x += sl.x * (0.25 + depth * 1.1); y += sl.y * (0.25 + depth * 1.1);
        const d = Math.hypot(x, y);
        if (d > 0.94) { x *= 0.94 / d; y *= 0.94 / d; }
        const rim = 1 - sm(0.62, 0.95, Math.hypot(x, y)); // fade toward the glass wall
        const tw = reduce ? 0.85 : 0.6 + 0.4 * Math.sin(t * 1.3 * p.w + p.ph);
        const front2 = z >= 0;
        const blur = 1 + (1 - depth) * 1.6; // far grains are soft (depth of field)
        const size = p.sz * persp * (R * 0.06) * blur * (front2 ? 1 : 1.15);
        const al = Math.min(1, (front2 ? 0.45 + depth * 1.0 : 0.22 + depth * 0.8) * rim * tw);
        if (al < 0.02) continue;
        const ctx = front2 ? xf : xb;
        ctx.globalAlpha = al;
        const spr = SP[front2 || p.c !== 0 ? p.c : 1];
        const px = R + x * R, py = R - y * R;
        ctx.drawImage(spr, px - size, py - size, size * 2, size * 2);
        if (front2 && p.sz > 1.6 && tw > 0.9) { ctx.globalAlpha = al * 0.9; const s2 = size * 0.35; ctx.drawImage(SP[2], px - s2, py - s2, s2 * 2, s2 * 2); }
      }
      for (const x of [xb, xf]) { x.globalAlpha = 1; x.restore(); }
    };
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (!vis || document.hidden || parent.dataset.on === "0") return;
      const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now;
      draw(now, dt);
    };
    const io = new IntersectionObserver(([e]) => (vis = e.isIntersecting)); io.observe(cb);
    rs(); window.addEventListener("resize", rs);
    if (lite || reduce) draw(3000, 0.016); else { window.addEventListener("pointermove", mv); raf = requestAnimationFrame(loop); }
    return () => { cancelAnimationFrame(raf); io.disconnect(); window.removeEventListener("resize", rs); window.removeEventListener("pointermove", mv); };
  }, []);
  return (<><canvas ref={back} className="rd-orb-dust back" aria-hidden="true" /><canvas ref={front} className="rd-orb-dust front" aria-hidden="true" /></>);
};
export default OrbDust;
