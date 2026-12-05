import { useEffect, useRef } from "react";
import { isLite } from "./lite";
import { PAL, sit, run, sleep, bow, happy, eat } from "./CatSprites";

// Hero name on a canvas with an 8-bit cat living INSIDE the letters (everything is clipped to the
// glyphs with destination-in). The cat sleeps until the page loads, wakes and stretches, wanders,
// runs after the treat cursor, bumps into the ends of the text like a wall, hops between lines.
type Mode = "sleep" | "wake" | "sit" | "walk" | "run" | "bump" | "hop" | "nap" | "eat" | "happy";
const FISH = "data:image/svg+xml;utf8," + encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' width='32' height='32' shape-rendering='crispEdges'><g fill='#ffb286'><rect x='6' y='12' width='14' height='8'/><rect x='4' y='14' width='2' height='4'/><rect x='20' y='10' width='4' height='4'/><rect x='20' y='18' width='4' height='4'/><rect x='24' y='8' width='2' height='4'/><rect x='24' y='20' width='2' height='4'/></g><g fill='#08080b'><rect x='8' y='14' width='2' height='2'/></g><g fill='#f4f1ee'><rect x='12' y='12' width='2' height='8'/></g></svg>`
);
const mkSprite = (grid: string[], cell: number, dpr: number) => {
  const px = Math.max(1, Math.round(cell * dpr));
  const w = grid[0].length, h = grid.length;
  const tmp = document.createElement("canvas"); tmp.width = w; tmp.height = h;
  const t = tmp.getContext("2d")!;
  grid.forEach((row, y) => [...row].forEach((ch, x) => { if (PAL[ch]) { t.fillStyle = PAL[ch]; t.fillRect(x, y, 1, 1); } }));
  const out = document.createElement("canvas"); out.width = w * px; out.height = h * px;
  const o = out.getContext("2d")!; o.imageSmoothingEnabled = false; o.drawImage(tmp, 0, 0, w * px, h * px);
  return { cv: out, w: (w * px) / dpr, h: (h * px) / dpr };
};
type Spr = ReturnType<typeof mkSprite>;

const NameCanvas = ({ awake = true }: { awake?: boolean }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const awakeRef = useRef(awake);
  awakeRef.current = awake;
  useEffect(() => {
    const c = ref.current!;
    const ctx = c.getContext("2d")!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lite = isLite();
    const L1 = "Dev", L2 = "Jaiswal";
    let W = 0, H = 0, fs = 100, lh = 0, dpr = 1, cell = 6, raf = 0, visible = true, last = 0, prev = 0;
    const lineW = [0, 0];
    const mouse = { x: -999, y: -999, active: false };
    const mask = document.createElement("canvas");
    const baseY = (line: number) => lh * (line + 1) - fs * 0.02;
    const cat = { x: 0, gy: 0, line: 1, vx: 0, dir: 1, ph: 0, mode: "sleep" as Mode, t: 0, target: 0, jt: 0, jfrom: 0, jto: 0, jh: 0, lift: 0, sx: 1, sy: 1, wakeAt: -1, stunned: 0, blinkT: 2, rot: 0, antic: 0 }
    const treat = { on: false, x: 0, line: 1, y: 0, vy: 0, eaten: 0 };
    const hearts: { x: number; y: number; t: number; dx: number }[] = [];
    let heartT = 0;;
    let S: { sit: Spr; sitB: Spr; run: Spr[]; sleep: Spr; bow: Spr; happy: Spr; eat: Spr } | null = null;

    const layout = () => {
      const vw = window.innerWidth;
      fs = vw <= 860 ? Math.min(140, Math.max(64, vw * 0.24)) : Math.min(260, Math.max(76, vw * 0.17));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const setF = (x: CanvasRenderingContext2D) => { x.font = `800 ${fs}px "Bricolage Grotesque", sans-serif`; (x as any).letterSpacing = `${-0.03 * fs}px`; };
      lh = fs * 0.86; setF(ctx);
      const meas = () => [Math.ceil(ctx.measureText(L1).width), Math.ceil(ctx.measureText(L2).width)];
      let [a, b] = meas(); let w = Math.max(a, b) + 8;
      const avail = Math.max(160, Math.min(vw - 48, 1150));
      if (w > avail) { fs = fs * (avail / w) * 0.98; lh = fs * 0.86; setF(ctx); [a, b] = meas(); w = Math.max(a, b) + 8; }
      lineW[0] = a; lineW[1] = b;
      W = w + Math.ceil(fs * 0.06); H = Math.ceil(lh * 2 + fs * 0.12);
      c.width = W * dpr; c.height = H * dpr; c.style.width = W + "px"; c.style.height = H + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      mask.width = W * dpr; mask.height = H * dpr;
      const m = mask.getContext("2d")!; m.setTransform(dpr, 0, 0, dpr, 0, 0); setF(m);
      m.textBaseline = "alphabetic"; m.fillStyle = "#000";
      m.fillText(L1, 0, baseY(0)); m.fillText(L2, 0, baseY(1));
      cell = lite ? Math.max(1.5, Math.round(fs * 0.0215 * dpr)) / dpr : Math.max(3, Math.round((fs * 0.0145) * dpr)) / dpr;
      S = { sit: mkSprite(sit(), cell, dpr), sitB: mkSprite(sit(true), cell, dpr), run: [0, 1, 2, 3, 4, 5].map((p) => mkSprite(run(p), cell, dpr)), sleep: mkSprite(sleep(), cell, dpr), bow: mkSprite(bow(), cell, dpr), happy: mkSprite(happy(), cell, dpr), eat: mkSprite(eat(), cell, dpr) };
      if (cat.mode === "sleep" && !cat.x) { cat.line = 1; cat.x = lineW[1] * 0.42; }
      cat.gy = baseY(cat.line); cat.x = Math.max(lo(), Math.min(hi(), cat.x || lineW[1] * 0.42));
    };
    const half = () => cell * 12;
    const lo = () => half() + 2;
    const hi = () => Math.max(lo() + 10, lineW[cat.line] - half() - 2);

    const drawSpr = (s: Spr, sx = 1, sy = 1, dx = 0) => {
      ctx.save();
      ctx.translate(cat.x + dx, cat.gy - cat.lift); ctx.rotate(cat.rot * cat.dir); ctx.scale(cat.dir * sx, sy);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(s.cv, -s.w / 2, -s.h, s.w, s.h);
      ctx.restore();
    };
    const zs = (t: number) => {
      ctx.fillStyle = "#232323";
      for (let i = 0; i < 3; i++) {
        const k = ((t * 0.5 + i / 3) % 1), x = cat.x + cell * (6 + k * 5), y = cat.gy - cell * (9 + k * 8), z = cell * (1 + i * 0.4);
        ctx.globalAlpha = 1 - k;
        ctx.fillRect(x, y, z * 3, z); ctx.fillRect(x + z * 2, y + z, z, z); ctx.fillRect(x + z, y + z * 2, z, z); ctx.fillRect(x, y + z * 3, z * 3, z);
      }
      ctx.globalAlpha = 1;
    };
    const stars = (t: number) => {
      ctx.fillStyle = "#f9e350";
      for (let i = 0; i < 3; i++) {
        const a = t * 7 + i * 2.1, x = cat.x + Math.cos(a) * cell * 7, y = cat.gy - cell * 20 + Math.sin(a) * cell * 2, u = cell;
        ctx.fillRect(x - u, y, u * 3, u); ctx.fillRect(x, y - u, u, u * 3);
      }
    };

    const setMode = (m: Mode) => { cat.mode = m; cat.t = 0; };
    const think = (dt: number, now: number) => {
      cat.t += dt; cat.blinkT -= dt; if (cat.blinkT < -0.14) cat.blinkT = 2 + Math.random() * 3;
      if (cat.mode !== "bump") { cat.sx += (1 - cat.sx) * Math.min(1, dt * 9); cat.sy += (1 - cat.sy) * Math.min(1, dt * 9); }
      const speedMax = fs * 2.6;
      if (cat.mode === "sleep") {
        if (awakeRef.current) { if (cat.wakeAt < 0) cat.wakeAt = now; if (now - cat.wakeAt > 700) setMode("wake"); }
        return;
      }
      if (cat.mode === "wake") { // 0-0.9 yawn+stretch, 0.9-1.5 shake, then sit
        if (cat.t > 1.6) setMode("sit");
        return;
      }
      if (cat.mode === "hop") {
        cat.jt += dt / 0.65;
        const k = Math.min(1, cat.jt), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        cat.gy = cat.jfrom + (cat.jto - cat.jfrom) * e; cat.lift = Math.sin(k * Math.PI) * cat.jh;
        cat.x = Math.max(lo(), Math.min(hi(), cat.x + cat.vx * dt)); cat.ph += dt * 6;
        if (k >= 1) { cat.lift = 0; cat.gy = cat.jto; setMode("sit"); cat.sy = 0.8; cat.sx = 1.15; }
        return;
      }
      if (cat.mode === "bump") {
        const k = cat.t;
        if (k < 0.12) { cat.sx = 0.68; cat.sy = 1.06; cat.rot = 0; cat.vx = 0; }
        else { cat.vx += (0 - cat.vx) * Math.min(1, dt * 5); cat.x = Math.max(lo(), Math.min(hi(), cat.x + cat.vx * dt)); }
        if (k >= 0.12 && k < 0.16) cat.vx = -cat.dir * fs * 0.7;
        cat.rot = k > 0.12 ? Math.sin(k * 14) * 0.12 * Math.max(0, 1 - (k - 0.12) / 0.7) : 0;
        if (k > 1.0) { cat.rot = 0; cat.stunned = 0; setMode("sit"); cat.dir = -cat.dir; }
        return;
      }
      if (cat.mode === "eat") {
        treat.eaten += dt; cat.dir = treat.x >= cat.x ? 1 : -1;
        if (treat.eaten > 1.9) { treat.on = false; setMode("happy"); cat.sx = 1.08; cat.sy = 0.95; }
        return;
      }
      if (cat.mode === "happy") {
        heartT -= dt;
        if (heartT <= 0) { heartT = 0.28; hearts.push({ x: cat.x + (Math.random() - 0.3) * cell * 6 * cat.dir, y: cat.gy - cell * 17, t: 0, dx: (Math.random() - 0.5) * 2 }); }
        if (cat.t > 3.6 || (mouse.active && cat.t > 1.2 && Math.abs(mouse.x - cat.x) > cell * 14)) setMode("sit");
        return;
      }
      const wantLine = treat.on ? treat.line : mouse.active ? (mouse.y < lh * 0.95 ? 0 : 1) : cat.line;
      if ((treat.on || mouse.active) && wantLine !== cat.line) {
        cat.mode = "hop"; cat.jt = 0; cat.jfrom = cat.gy; cat.jto = baseY(wantLine); cat.line = wantLine; cat.jh = cell * 9;
        cat.vx = Math.sign((treat.on ? treat.x : mouse.x) - cat.x) * fs * 0.8; cat.dir = cat.vx >= 0 ? 1 : -1; return;
      }
      let targetV = 0;
      if (treat.on || mouse.active) {
        const gx = treat.on ? treat.x : mouse.x;
        const dx = gx - cat.x;
        if (treat.on && treat.vy === 0 && Math.abs(dx) <= cell * 7) { setMode("eat"); treat.eaten = 0; cat.vx = 0; cat.dir = dx >= 0 ? 1 : -1; return; }
        if (Math.abs(dx) > cell * (treat.on ? 6 : 5)) { targetV = Math.sign(dx) * Math.min(speedMax, Math.abs(dx) * 4 + fs * 0.9); if (cat.mode !== "run") { setMode("run"); cat.antic = 0.14; cat.dir = dx >= 0 ? 1 : -1; cat.sx = 1.1; cat.sy = 0.84; } }
        else { if (cat.mode !== "sit") { if (cat.mode === "run") { cat.sx = 1.14; cat.sy = 0.9; } setMode("sit"); } cat.dir = dx >= 0 ? 1 : -1; }
      } else {
        if (cat.mode === "sit" && cat.t > 2 + Math.random() * 0.01) {
          const r = Math.random();
          if (r < 0.5) { cat.target = lo() + Math.random() * (hi() - lo()); setMode("walk"); }
          else if (r < 0.75) setMode("nap");
          else cat.t = 0;
        }
        if (cat.mode === "nap" && cat.t > 4) setMode("sit");
        if (cat.mode === "walk") {
          const dx = cat.target - cat.x;
          if (Math.abs(dx) < cell * 1.5) setMode("sit");
          else targetV = Math.sign(dx) * fs * 1.1;
        }
      }
      if (cat.antic > 0) { cat.antic -= dt; targetV = 0; cat.sx = 1.1; cat.sy = 0.84; cat.vx *= 0.5; }
      cat.vx += (targetV - cat.vx) * (1 - Math.exp(-dt * 7));
      if (Math.abs(cat.vx) > 8) cat.dir = cat.vx > 0 ? 1 : -1;
      const nx = cat.x + cat.vx * dt;
      if (nx > hi() || nx < lo()) { // wall: collide
        cat.x = nx > hi() ? hi() : lo();
        if (Math.abs(cat.vx) > fs * 1.6 && cat.mode === "run") { cat.dir = cat.x >= hi() ? 1 : -1; cat.vx = 0; setMode("bump"); cat.sx = 0.7; cat.sy = 1.05; cat.stunned = 1; }
        else { cat.vx = 0; cat.dir = -cat.dir; if (cat.mode === "walk") setMode("sit"); }
      } else cat.x = nx;
      cat.ph += dt * Math.min(14, Math.abs(cat.vx) / (cell * 3.0));
      cat.lift = Math.abs(cat.vx) > 20 ? Math.abs(Math.sin(cat.ph * Math.PI / 3 * 2)) * cell * 0.9 : 0;
    };

    const render = (now: number) => {
      raf = requestAnimationFrame(render);
      if (!visible || document.hidden || !S) return;
      if (lite && now - last < 33) return;
      last = now;
      const dt = Math.min(0.05, (now - (prev || now)) / 1000); prev = now;
      const t = now / 1000;
      if (!reduce) think(dt, now); else if (cat.mode === "sleep") cat.mode = "sit";
      ctx.clearRect(0, 0, W, H);
      const g0 = ctx.createLinearGradient(0, 0, W, H);
      const sh = (Math.sin(t * 0.5) + 1) / 2;
      g0.addColorStop(0, "#f4f1ee"); g0.addColorStop(0.35 + sh * 0.3, "#ffd9bf"); g0.addColorStop(1, "#f4f1ee");
      ctx.fillStyle = g0; ctx.fillRect(0, 0, W, H);
      if (mouse.active) {
        const sp = ctx.createRadialGradient(mouse.x, mouse.y, 0, mouse.x, mouse.y, Math.max(1, fs * 0.9));
        sp.addColorStop(0, "rgba(255,138,76,.5)"); sp.addColorStop(1, "rgba(255,138,76,0)");
        ctx.fillStyle = sp; ctx.fillRect(0, 0, W, H);
      }
      if (treat.on) { treat.vy += dt * fs * 9; treat.y += treat.vy * dt; const gnd = baseY(treat.line); if (treat.y > gnd) { treat.y = gnd; treat.vy = treat.vy > fs * 1.2 ? -treat.vy * 0.28 : 0; } }
      if (treat.on) { const sc = cat.mode === "eat" ? Math.max(0.15, 1 - treat.eaten / 1.9) : 1; const u = cell * 0.9 * sc, tx = treat.x, ty = treat.y - u * 2; ctx.fillStyle = "#ffb286"; ctx.fillRect(tx - u * 3, ty - u, u * 5, u * 2.4); ctx.fillRect(tx + u * 2, ty - u * 2, u * 2, u * 1.4); ctx.fillRect(tx + u * 2, ty + u * 1, u * 2, u * 1.4); ctx.fillRect(tx - u * 4, ty, u, u); ctx.fillStyle = "#e8742c"; ctx.fillRect(tx - u * 2, ty + u * 0.8, u * 4, u * 0.6); ctx.fillStyle = "#08080b"; ctx.fillRect(tx - u * 2, ty - u * 0.4, u * 0.8, u * 0.8); }
      const blink = cat.blinkT < 0;
      switch (cat.mode) {
        case "sleep": case "nap": { const br = Math.sin(t * 1.5) * 0.035 + Math.sin(t * 3) * 0.006; drawSpr(S.sleep, 1 - br * 0.4, 1 + br); zs(t); break; }
        case "wake": {
          if (cat.t < 0.45) { const k = cat.t / 0.45; drawSpr(S.sleep, 1 - k * 0.03, 1 + Math.sin(k * Math.PI) * 0.1); }
          else if (cat.t < 1.15) { const k = (cat.t - 0.45) / 0.7, e = 1 - Math.pow(1 - k, 3); drawSpr(S.bow, 1 + e * 0.1 - Math.sin(k * 9) * 0.01, 1 - e * 0.05 + Math.sin(k * Math.PI) * 0.03); }
          else drawSpr(cat.t % 0.3 < 0.15 ? S.sitB : S.sit, 1, 1 + Math.sin((cat.t - 1.1) * 14) * 0.03);
          break;
        }
        case "eat": { const bob = Math.sin(cat.t * 18) > 0; drawSpr(bob ? S.eat : S.sit, 1, bob ? 0.97 : 1.0, 0); break; }
        case "happy": { const pr = Math.sin(t * 38) * cell * 0.22; drawSpr(S.happy, 1 + Math.sin(t * 9) * 0.015, 1 + Math.sin(t * 9) * 0.02, pr); break; }
        case "run": case "walk": drawSpr(S.run[((Math.floor(cat.ph) % 6) + 6) % 6], 1, 1 + Math.abs(Math.sin(cat.ph * Math.PI * 0.5)) * 0.03); break;
        case "hop": { const k = Math.min(1, cat.jt), st = Math.sin(k * Math.PI); drawSpr(S.run[k < 0.5 ? 1 : 4], 1 - st * 0.1, 1 + st * 0.14); break; }
        case "bump": drawSpr(S.sitB, cat.sx, cat.sy, -cat.dir * cell * 1.5); stars(t); break;
        default: drawSpr(blink ? S.sitB : S.sit, 1, 1 + Math.sin(t * 2) * 0.012);
      }
      ctx.globalCompositeOperation = "destination-in";
      ctx.drawImage(mask, 0, 0, W, H);
      ctx.globalCompositeOperation = "source-over";
      for (let i = hearts.length - 1; i >= 0; i--) { const h = hearts[i]; h.t += dt; if (h.t > 1.6) { hearts.splice(i, 1); continue; } const u = cell * 0.95, hx = h.x + Math.sin(h.t * 4) * cell * 1.2 + h.dx * h.t * cell * 2, hy = h.y - h.t * cell * 9; ctx.globalAlpha = Math.min(1, (1.6 - h.t) * 1.4); ctx.fillStyle = "#ff5c8a"; [[1, 0], [3, 0], [0, 1], [1, 1], [2, 1], [3, 1], [4, 1], [1, 2], [2, 2], [3, 2], [2, 3]].forEach(([a, b]) => ctx.fillRect(hx + a * u, hy + b * u, u, u)); ctx.fillStyle = "#ffc2d4"; ctx.fillRect(hx + u, hy + u, u, u); ctx.globalAlpha = 1; }
    };

    const mv = (e: PointerEvent) => {
      const r = c.getBoundingClientRect();
      mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
      mouse.active = e.pointerType !== "touch" && mouse.x > -30 && mouse.x < W + 30 && mouse.y > -30 && mouse.y < H + 30;
      if (e.pointerType === "touch" && mouse.x >= 0 && mouse.x <= W && mouse.y >= 0 && mouse.y <= H) mouse.active = true;
    };
    const up = () => { if (mouse.x > -900) setTimeout(() => { if (c.matches(":hover") === false) mouse.active = false; }, 1200); };
    const click = (e: MouseEvent) => {
      if (["sleep", "wake", "bump"].includes(cat.mode)) return;
      const r = c.getBoundingClientRect(), y = e.clientY - r.top, x = e.clientX - r.left;
      treat.on = true; treat.line = y < lh * 0.95 ? 0 : 1; treat.x = Math.max(lo(), Math.min(lineW[treat.line] - cell * 8, x)); treat.y = Math.max(0, y - fs * 0.4); treat.vy = 1; treat.eaten = 0;
      mouse.x = x; mouse.y = y; mouse.active = true;
    };
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting)); io.observe(c);
    c.style.cursor = `url("${FISH}") 16 16, pointer`;
    const start = () => { layout(); raf = requestAnimationFrame(render); };
    (document as any).fonts?.load('800 100px "Bricolage Grotesque"').then(start).catch(start);
    const onResize = () => layout();
    window.addEventListener("resize", onResize);
    window.addEventListener("pointermove", mv);
    window.addEventListener("pointerup", up);
    c.addEventListener("click", click);
    return () => { cancelAnimationFrame(raf); io.disconnect(); window.removeEventListener("resize", onResize); window.removeEventListener("pointermove", mv); window.removeEventListener("pointerup", up); c.removeEventListener("click", click); };
  }, []);
  return (
    <h1 className="rd-name">
      <span className="rd-sr">Dev Jaiswal, full-stack developer in Pune</span>
      <canvas ref={ref} aria-hidden="true" />
    </h1>
  );
};
export default NameCanvas;
