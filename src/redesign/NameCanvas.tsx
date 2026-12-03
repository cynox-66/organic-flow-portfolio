import { useEffect, useRef } from "react";
import { isLite } from "./lite";

// Hero name on a canvas. One cat lives INSIDE the letters (everything is clipped to the glyphs
// with destination-in). Original rig: 2-bone IK legs, diagonal gait, eased speed, a few behaviours
// (wander, sit, stretch, chase the cursor, jump between lines, jump on click). No dependencies.
type Mode = "walk" | "sit" | "stretch" | "jump";
const ease = (a: number, b: number, k: number) => a + (b - a) * k;
const NameCanvas = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!;
    const ctx = c.getContext("2d")!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lite = isLite();
    const L1 = "Dev", L2 = "Jaiswal";
    let W = 0, H = 0, fs = 100, lh = 0, dpr = 1, raf = 0, visible = true, last = 0, prev = 0;
    const mouse = { x: -999, y: -999, active: false };
    const mask = document.createElement("canvas");
    const baseY = (line: number) => lh * (line + 1) - fs * 0.02;
    const cat = { x: 0, gy: 0, line: 1, vx: 0, dir: 1, ph: 0, sit: 0, bow: 0, mode: "walk" as Mode, timer: 2, target: 0, jt: 0, jfrom: 0, jto: 0, jh: 0, lift: 0, hopX: 0 };

    const layout = () => {
      const vw = window.innerWidth;
      fs = vw <= 860 ? Math.min(140, Math.max(64, vw * 0.24)) : Math.min(260, Math.max(76, vw * 0.17));
      dpr = lite ? 1 : Math.min(window.devicePixelRatio || 1, 2);
      lh = fs * 0.86;
      const setF = (x: CanvasRenderingContext2D) => { x.font = `800 ${fs}px "Bricolage Grotesque", sans-serif`; (x as any).letterSpacing = `${-0.03 * fs}px`; };
      setF(ctx);
      const meas = () => Math.ceil(Math.max(ctx.measureText(L1).width, ctx.measureText(L2).width)) + 8;
      let w = meas();
      const avail = Math.min(vw - 48, 1150);
      if (w > avail) { fs = fs * (avail / w) * 0.98; lh = fs * 0.86; setF(ctx); w = meas(); }
      W = w + Math.ceil(fs * 0.06); H = Math.ceil(lh * 2 + fs * 0.12);
      c.width = W * dpr; c.height = H * dpr; c.style.width = W + "px"; c.style.height = H + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      mask.width = W * dpr; mask.height = H * dpr;
      const m = mask.getContext("2d")!;
      m.setTransform(dpr, 0, 0, dpr, 0, 0); setF(m);
      m.textBaseline = "alphabetic"; m.fillStyle = "#000";
      m.fillText(L1, 0, baseY(0)); m.fillText(L2, 0, baseY(1));
      cat.line = 1; cat.gy = baseY(1); cat.x = Math.min(cat.x || W * 0.3, W * 0.85); cat.target = cat.x;
    };

    // two-bone IK: returns knee for a leg from hip to foot
    const ik = (hx: number, hy: number, fx: number, fy: number, l1: number, l2: number, bend: number) => {
      let dx = fx - hx, dy = fy - hy, d = Math.hypot(dx, dy);
      const max = l1 + l2 - 0.5; if (d > max) { dx *= max / d; dy *= max / d; d = max; fx = hx + dx; fy = hy + dy; }
      const a = Math.atan2(dy, dx), cosA = Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)));
      const k = a + bend * Math.acos(cosA);
      return { kx: hx + Math.cos(k) * l1, ky: hy + Math.sin(k) * l1, fx, fy };
    };

    const drawCat = (t: number, speedN: number) => {
      const s = fs * 0.52, bob = Math.abs(Math.sin(cat.ph)) * s * 0.025 * speedN;
      const sit = cat.sit, bow = cat.bow;
      ctx.save();
      ctx.translate(cat.x, cat.gy - cat.lift); ctx.scale(cat.dir, 1);
      const ink = "#101015", far = "#2b2b34";
      ctx.lineCap = "round"; ctx.lineJoin = "round";
      // hips
      const Rx = -0.36 * s - sit * 0.08 * s, Ry = -0.5 * s + sit * 0.26 * s - bob;
      const pitch = -sit * 1.0 + bow * 0.42;
      const fx0 = 0.34 * s;
      const Fx = Rx + Math.cos(pitch) * (fx0 - Rx), Fy = Ry + Math.sin(pitch) * (fx0 - Rx);
      const stride = 0.17 * s * speedN, lift = 0.13 * s * speedN;
      const foot = (hipX: number, ph: number, poseX: number, wSit: number) => {
        const gx = hipX + Math.cos(ph) * stride, gy = -Math.max(0, Math.sin(ph)) * lift;
        return { x: ease(gx, poseX, wSit), y: ease(gy, 0, wSit) };
      };
      const legs = [
        { hx: Rx, hy: Ry, ph: cat.ph + Math.PI, pose: Rx + 0.12 * s, w: sit, bend: -1, col: far, l: 0.3 * s },
        { hx: Fx, hy: Fy, ph: cat.ph, pose: Fx + bow * 0.3 * s, w: Math.max(sit, bow), bend: 1, col: far, l: 0.28 * s },
        { hx: Rx, hy: Ry, ph: cat.ph, pose: Rx + 0.16 * s, w: sit, bend: -1, col: ink, l: 0.3 * s },
        { hx: Fx, hy: Fy, ph: cat.ph + Math.PI, pose: Fx + bow * 0.34 * s, w: Math.max(sit, bow), bend: 1, col: ink, l: 0.28 * s },
      ];
      const drawLeg = (g: typeof legs[number]) => {
        const f = foot(g.hx, g.ph, g.pose, g.w);
        const r = ik(g.hx, g.hy, f.x, f.y, g.l, g.l * 1.05, g.bend);
        ctx.strokeStyle = g.col; ctx.lineWidth = 0.1 * s;
        ctx.beginPath(); ctx.moveTo(g.hx, g.hy); ctx.lineTo(r.kx, r.ky); ctx.lineTo(r.fx + 0.04 * s, r.fy); ctx.stroke();
      };
      // tail (behind body)
      const tb = ease(0.95, -0.15, sit);
      ctx.strokeStyle = ink; ctx.lineWidth = 0.07 * s;
      ctx.beginPath();
      let tx = Rx - 0.05 * s, ty = Ry - 0.06 * s, ang = Math.PI + tb; // pointing rear + up
      ctx.moveTo(tx, ty);
      for (let i = 1; i <= 9; i++) {
        ang = Math.PI + tb * (1 - i * 0.04) * 1 + Math.sin(t * 2.6 - i * 0.55) * 0.35 * (i / 9) * (1 - sit * 0.4) - sit * i * 0.12;
        tx += Math.cos(ang) * 0.1 * s; ty -= Math.sin(ang) * 0.1 * s * -1 * -1;
        ctx.lineTo(tx, ty);
      }
      ctx.stroke();
      drawLeg(legs[0]); drawLeg(legs[1]);
      // body capsule
      ctx.strokeStyle = ink; ctx.lineWidth = 0.4 * s;
      ctx.beginPath(); ctx.moveTo(Rx, Ry); ctx.lineTo(Fx, Fy); ctx.stroke();
      ctx.lineWidth = 0.34 * s; // chest/haunch fill
      ctx.beginPath(); ctx.moveTo(Rx + 0.02 * s, Ry + 0.02 * s); ctx.lineTo(Fx, Fy + 0.02 * s); ctx.stroke();
      drawLeg(legs[2]); drawLeg(legs[3]);
      // head
      const nod = Math.sin(cat.ph * 2) * 0.02 * s * speedN;
      const look = mouse.active ? Math.max(-1, Math.min(1, ((mouse.y - (cat.gy - s * 0.9)) / (s * 2)))) : 0;
      const hx = Fx + Math.cos(pitch) * 0.2 * s + 0.08 * s, hy = Fy - 0.24 * s * (1 + sit * 0.6) + nod - bow * 0.1 * s + look * 0.05 * s;
      ctx.fillStyle = ink; ctx.strokeStyle = ink;
      ctx.beginPath(); ctx.moveTo(Fx, Fy); ctx.lineTo(hx, hy + 0.05 * s); ctx.lineWidth = 0.22 * s; ctx.stroke(); // neck
      ctx.beginPath(); ctx.ellipse(hx, hy, 0.2 * s, 0.17 * s, 0, 0, 6.283); ctx.fill();
      // ears
      ctx.beginPath(); ctx.moveTo(hx - 0.16 * s, hy - 0.06 * s); ctx.lineTo(hx - 0.1 * s, hy - 0.27 * s); ctx.lineTo(hx + 0.02 * s, hy - 0.14 * s);
      ctx.moveTo(hx + 0.02 * s, hy - 0.14 * s); ctx.lineTo(hx + 0.12 * s, hy - 0.28 * s); ctx.lineTo(hx + 0.18 * s, hy - 0.04 * s); ctx.fill();
      // eye + whiskers (light, so they read on the dark head)
      const blink = Math.sin(t * 0.9) > 0.985 ? 0.2 : 1;
      ctx.fillStyle = "#ffd9bf"; ctx.beginPath(); ctx.ellipse(hx + 0.09 * s, hy - 0.02 * s, 0.03 * s, 0.035 * s * blink, 0, 0, 6.283); ctx.fill();
      ctx.strokeStyle = "rgba(255,217,191,.8)"; ctx.lineWidth = Math.max(1, 0.012 * s);
      ctx.beginPath(); ctx.moveTo(hx + 0.16 * s, hy + 0.04 * s); ctx.lineTo(hx + 0.34 * s, hy + 0.0); ctx.moveTo(hx + 0.16 * s, hy + 0.07 * s); ctx.lineTo(hx + 0.33 * s, hy + 0.09 * s); ctx.stroke();
      ctx.restore();
    };

    const think = (dt: number, t: number) => {
      const s = fs * 0.52, top = Math.max(0.2 * s, 0), right = W - fs * 0.3;
      const wantLine = mouse.active ? (mouse.y < lh * 0.95 ? 0 : 1) : cat.line;
      if (cat.mode === "jump") {
        cat.jt += dt / 0.7;
        const k = Math.min(1, cat.jt), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        cat.gy = ease(cat.jfrom, cat.jto, e); cat.lift = Math.sin(k * Math.PI) * cat.jh;
        cat.x += cat.vx * dt * 0.6; cat.ph += dt * 4;
        cat.sit = ease(cat.sit, 0, 0.2); cat.bow = ease(cat.bow, 0, 0.2);
        if (k >= 1) { cat.mode = "walk"; cat.lift = 0; cat.gy = cat.jto; cat.timer = 0.4; }
        return 1.4;
      }
      cat.timer -= dt;
      let targetV = 0, sitT = 0, bowT = 0;
      const chasing = mouse.active;
      if (chasing) {
        if (wantLine !== cat.line && cat.mode === "walk") { // hop to the other line
          cat.mode = "jump"; cat.jt = 0; cat.jfrom = cat.gy; cat.jto = baseY(wantLine); cat.line = wantLine; cat.jh = s * 0.55; cat.vx = Math.sign(mouse.x - cat.x) * s * 0.8; cat.dir = cat.vx >= 0 ? 1 : -1; return 1;
        }
        const dx = mouse.x - cat.x;
        if (Math.abs(dx) > s * 0.7) { targetV = Math.sign(dx) * Math.min(s * 3.2, Math.abs(dx) * 3 + s); cat.mode = "walk"; }
        else { sitT = 1; cat.mode = "sit"; cat.dir = dx >= 0 ? 1 : -1; }
      } else {
        if (cat.timer <= 0) {
          const r = Math.random();
          if (r < 0.45) { cat.mode = "walk"; cat.target = top + Math.random() * (right - top); cat.timer = 2 + Math.random() * 3; }
          else if (r < 0.75) { cat.mode = "sit"; cat.timer = 2.5 + Math.random() * 2; }
          else { cat.mode = "stretch"; cat.timer = 1.8; }
        }
        if (cat.mode === "walk") {
          const dx = cat.target - cat.x;
          if (Math.abs(dx) < s * 0.15) { cat.mode = "sit"; cat.timer = 1.5; } else targetV = Math.sign(dx) * s * 1.5 * Math.min(1, Math.abs(dx) / (s * 0.8) + 0.25);
        }
        sitT = cat.mode === "sit" ? 1 : 0; bowT = cat.mode === "stretch" ? 1 : 0;
      }
      cat.vx = ease(cat.vx, targetV, 1 - Math.exp(-dt * 6)); // eased acceleration
      if (Math.abs(cat.vx) > 6) cat.dir = cat.vx > 0 ? 1 : -1;
      cat.x += cat.vx * dt;
      if (cat.x > right) { cat.x = right; cat.vx = 0; cat.target = right - s; }
      if (cat.x < s * 0.3) { cat.x = s * 0.3; cat.vx = 0; cat.target = s; }
      const k = 1 - Math.exp(-dt * 7);
      cat.sit = ease(cat.sit, sitT, k); cat.bow = ease(cat.bow, bowT, k);
      const sp = Math.min(1, Math.abs(cat.vx) / (s * 1.6));
      cat.ph += dt * (3 + Math.abs(cat.vx) / (s * 0.35));
      return sp;
    };

    const render = (now: number) => {
      raf = requestAnimationFrame(render);
      if (!visible || document.hidden) return;
      if (lite && now - last < 33) return;
      last = now;
      const dt = Math.min(0.05, (now - (prev || now)) / 1000); prev = now;
      const t = reduce ? 1 : now / 1000;
      const sp = reduce ? 0 : think(dt, t);
      ctx.clearRect(0, 0, W, H);
      const g0 = ctx.createLinearGradient(0, 0, W, H);
      const sh = (Math.sin(t * 0.5) + 1) / 2;
      g0.addColorStop(0, "#f4f1ee"); g0.addColorStop(0.35 + sh * 0.3, "#ffd9bf"); g0.addColorStop(1, "#f4f1ee");
      ctx.fillStyle = g0; ctx.fillRect(0, 0, W, H);
      if (mouse.active) {
        const sp2 = ctx.createRadialGradient(mouse.x, mouse.y, 0, mouse.x, mouse.y, fs * 0.9);
        sp2.addColorStop(0, "rgba(255,138,76,.5)"); sp2.addColorStop(1, "rgba(255,138,76,0)");
        ctx.fillStyle = sp2; ctx.fillRect(0, 0, W, H);
      }
      drawCat(t, sp);
      ctx.globalCompositeOperation = "destination-in";
      ctx.drawImage(mask, 0, 0, W, H);
      ctx.globalCompositeOperation = "source-over";
    };

    const mv = (e: PointerEvent) => {
      const r = c.getBoundingClientRect();
      mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
      mouse.active = mouse.x > -30 && mouse.x < W + 30 && mouse.y > -30 && mouse.y < H + 30;
    };
    const click = () => { // hop in place
      if (cat.mode === "jump") return;
      const s = fs * 0.52;
      cat.mode = "jump"; cat.jt = 0; cat.jfrom = cat.jto = cat.gy; cat.jh = s * 0.8; cat.vx = cat.dir * s * 0.5;
    };
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting)); io.observe(c);
    const start = () => { layout(); raf = requestAnimationFrame(render); };
    (document as any).fonts?.load('800 100px "Bricolage Grotesque"').then(start).catch(start);
    const onResize = () => layout();
    window.addEventListener("resize", onResize);
    window.addEventListener("pointermove", mv);
    c.addEventListener("click", click);
    return () => { cancelAnimationFrame(raf); io.disconnect(); window.removeEventListener("resize", onResize); window.removeEventListener("pointermove", mv); c.removeEventListener("click", click); };
  }, []);
  return (
    <h1 className="rd-name">
      <span className="rd-sr">Dev Jaiswal</span>
      <canvas ref={ref} aria-hidden="true" />
    </h1>
  );
};
export default NameCanvas;
