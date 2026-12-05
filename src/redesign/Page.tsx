import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLenis } from "../hooks/useLenis";
import Silk from "./Silk";
const NodesViz = lazy(() => import("./NodesViz"));
import Cat from "./Cat";
import Orb from "./Orb";
import NameCanvas from "./NameCanvas";
import { PROJECTS, NODES } from "./data";
import { LINKEDIN } from "./seo";

const ASKED: { q: string; a: string }[] = [
  { q: "So what have you actually built?", a: "Five things so far. Faultline shows the blast radius of a code change. RailNiyojan is a railway planner I built for a hackathon. Kachmo is my web studio. Meridian is a local-first notes and planner app. TrueIntent is a test-mode payment guardrail for AI agents. Pick one above and poke it." },
  { q: "What do you build with?", a: "React, Next.js and GSAP up front. Node and Python behind it. Postgres, SQLite and Prisma for data. MCP and LLM tooling when agents get involved. Vercel to ship it." },
  { q: "Open source, really?", a: "Really, and I am still at it. 13 merged PRs in Hiero/Heka, 5 in Krkn, and 4 in KubeArmor still waiting for review. I keep sending more." },
  { q: "Is RailNiyojan a real production system?", a: "No. It is a hackathon prototype. On a test corridor it placed 81 of 90 jobs, and a human still signs off on every plan. Please do not let it run an actual railway yet." },
  { q: "Do you use AI to build?", a: "Yes, and I also build tools for AI coding agents, like the Faultline MCP server. TrueIntent is me thinking about what happens when those agents hold a wallet." },
  { q: "Fine, how do I reach you?", a: "The form below. It lands straight in my inbox, no bots in between. GitHub and LinkedIn work too." },
];
import { isLite } from "./lite";
import "./redesign.css";

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

const STACK = ["Next.js", "React", "Node.js", "Python", "TypeScript", "Postgres", "SQLite", "MCP", "Electron", "Vercel"];

const Loader = ({ onWake, onDone }: { onWake: () => void; onDone: () => void }) => {
  const num = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dur = reduce ? 0.3 : isLite() ? 0.8 : 1.1;
    const obj = { v: 0 };
    const tl = gsap.timeline({ onComplete: onDone });
    tl.from(".rd-ld-mark", { y: 10, duration: 0.6, ease: "expo.out" }, 0)
      .from(".rd-ld-z i", { opacity: 0, y: 6, stagger: 0.16, duration: 0.45, ease: "power2.out" }, 0.25)
      .to(obj, { v: 100, duration: dur, ease: "power2.inOut", onUpdate: () => { if (num.current) num.current.textContent = String(Math.round(obj.v)).padStart(3, "0"); } }, 0.1)
      .to(".rd-ld-bar i", { scaleX: 1, duration: dur, ease: "power2.inOut" }, 0.1)
      .to(".rd-ld-z i", { y: -10, opacity: 0, stagger: 0.05, duration: 0.3, ease: "power2.in" }, ">0.05")
      .to(".rd-ld-content", { opacity: 0, duration: 0.3, ease: "power2.in" }, ">-0.1")
      .add(onWake, "<0.1")
      .to(".rd-ld-top", { yPercent: -100, duration: 0.8, ease: "expo.inOut" }, "<0.05")
      .to(".rd-ld-bot", { yPercent: 100, duration: 0.8, ease: "expo.inOut" }, "<");
    return () => { tl.kill(); };
  }, [onWake, onDone]);
  return (
    <div className="rd-loader" role="status" aria-label="Loading">
      <div className="rd-ld-top" /><div className="rd-ld-bot" />
      <div className="rd-ld-content">
        <div className="rd-ld-mark" aria-hidden="true">DJ<span>.</span><em className="rd-ld-z"><i>z</i><i>z</i><i>Z</i></em></div>
        <div className="rd-ld-bar"><i /></div>
        <div className="rd-ld-meta rd-mono"><span>Waking up</span><span ref={num}>000</span></div>
      </div>
    </div>
  );
};

const Roll = ({ text }: { text: string }) => (
  <span className="rd-roll" aria-label={text}>
    {text.split("").map((c, i) => (<i key={i} aria-hidden="true" style={{ ["--i" as string]: i }}>{c === " " ? "\u00a0" : c}</i>))}
  </span>
);

const Visual = ({ kind }: { kind: "rail" | "gate" }) =>
  kind === "rail" ? (
    <div className="rd-vis">
      <p className="rd-mono rd-dim">Track closure, test corridor</p>
      <div className="rd-bar"><span className="rd-mono">Teams planning alone</span><div><i style={{ ["--w" as string]: "100%" }} /></div><b>5,340 min</b></div>
      <div className="rd-bar rd-bar-win"><span className="rd-mono">Joint plan</span><div><i style={{ ["--w" as string]: "37.4%" }} /></div><b>1,995 min</b></div>
      <p className="rd-vis-foot rd-mono"><em>-62.6%</em> closure · 81 of 90 jobs placed · 2.68x work per closed minute</p>
    </div>
  ) : (
    <div className="rd-vis">
      <p className="rd-mono rd-dim">Demo scenario, test mode</p>
      <ol className="rd-gate">
        <li><span className="rd-mono">1</span>Agent asks to pay</li>
        <li><span className="rd-mono">2</span>Intent matches approval?</li>
        <li><span className="rd-mono">3</span>Price matches?</li>
        <li className="rd-gate-stop"><span className="rd-mono">✕</span>Blocked</li>
      </ol>
      <p className="rd-vis-foot rd-mono"><em>₹0</em> moved</p>
    </div>
  );

const Project = ({ p, open, onToggle, onHover }: { p: (typeof PROJECTS)[number]; open: boolean; onToggle: () => void; onHover: (img: string | null) => void }) => (
  <article className={`rd-proj ${open ? "is-open" : ""}`}>
    <div className="rd-proj-row">
    <h3 className="rd-proj-h">
    <button
      className="rd-proj-head"
      onClick={onToggle}
      onMouseEnter={() => onHover(p.image ?? null)}
      onMouseLeave={() => onHover(null)}
      aria-expanded={open}
    >
      <span className="rd-mono rd-dim">{p.id}</span>
      <span className="rd-proj-title"><Roll text={p.title} /></span>
      <span className="rd-mono rd-dim rd-proj-kind">{p.kind}</span>
      <span className="rd-plus" aria-hidden="true" />
    </button>
    </h3>
    <a className="rd-visit rd-mag" href={p.live ?? p.code} target="_blank" rel="noopener noreferrer" aria-label={`${p.live ? "Open live site" : "Open code"} for ${p.title}`}>
      {p.live ? "Live" : "Code"} <i>↗</i>
    </a>
    </div>
    <div className="rd-proj-body" style={{ gridTemplateRows: open ? "1fr" : "0fr" }}>
      <div>
        <div className="rd-proj-inner">
          <div className="rd-proj-text">
            {p.badge && <span className="rd-badge">{p.badge}</span>}
            <p className="rd-lead">{p.blurb}</p>
            <ul>{p.points.map((x) => <li key={x}>{x}</li>)}</ul>
            <div className="rd-tags">{p.stack.map((s) => <span key={s}>{s}</span>)}</div>
            <div className="rd-links">
              {p.live && <a href={p.live} target="_blank" rel="noopener noreferrer">Live site ↗</a>}
              <a href={p.code} target="_blank" rel="noopener noreferrer">Code on GitHub ↗</a>
            </div>
          </div>
          <div className="rd-proj-media">
            {p.image ? <img src={p.image} alt={`${p.title} preview`} width={1200} height={750} loading="lazy" decoding="async" /> : p.visual ? <Visual kind={p.visual} /> : null}
          </div>
        </div>
      </div>
    </div>
  </article>
);

const Contact = () => {
  const [f, setF] = useState({ name: "", email: "", message: "" });
  const [hp, setHp] = useState("");
  const [st, setSt] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [err, setErr] = useState("");
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (st === "sending") return;
    setSt("sending"); setErr("");
    try {
      const r = await fetch("/api/send", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...f, website: hp }) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error || "Something went wrong");
      setSt("sent"); setF({ name: "", email: "", message: "" });
      setTimeout(() => setSt("idle"), 5000);
    } catch (x) { setSt("error"); setErr(x instanceof Error ? x.message : "Failed to send"); }
  };
  return (
    <form className="rd-form" onSubmit={submit}>
      <input className="rd-hp" tabIndex={-1} autoComplete="off" value={hp} onChange={(e) => setHp(e.target.value)} aria-hidden="true" />
      <label><span className="rd-mono">Name</span><input required maxLength={100} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></label>
      <label><span className="rd-mono">Email</span><input required type="email" maxLength={255} value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></label>
      <label><span className="rd-mono">Message</span><textarea required rows={4} maxLength={2000} value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} /></label>
      <button className="rd-btn" disabled={st === "sending"}>{st === "sending" ? "Sending…" : st === "sent" ? "Sent. Talk soon." : "Send it"}</button>
      {st === "error" && <p className="rd-err" role="alert">{err}</p>}
    </form>
  );
};

const RedesignPage = () => {
  useLenis();
  const [ready, setReady] = useState(false);
  const [gone, setGone] = useState(false);
  const wake = useCallback(() => setReady(true), []);
  const done = useCallback(() => setGone(true), []);
  const [open, setOpen] = useState<string | null>("01");
  const [silk, setSilk] = useState(true);
  
  const [layer, setLayer] = useState("ui");
  const [hoverImg, setHoverImg] = useState<string | null>(null);
  const prev = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const orb = useRef<HTMLDivElement>(null);

  const [warm, setWarm] = useState(false);
  useEffect(() => {
    // warm the hover previews once the page is idle, so hover is instant but load stays light
    let id = 0;
    const go = () => { id = window.setTimeout(() => { setWarm(true); PROJECTS.forEach((q) => { if (q.image) { const im = new Image(); im.src = q.image; im.decode?.().catch(() => {}); } }); }, 2500); };
    if (document.readyState === "complete") go(); else window.addEventListener("load", go, { once: true });
    return () => { clearTimeout(id); window.removeEventListener("load", go); };
  }, []);
  useEffect(() => { document.title = "Dev Jaiswal | Full-Stack Developer"; document.documentElement.setAttribute("data-theme", "dark"); }, []);

  // cursor-following project preview (desktop)
  useEffect(() => {
    const el = prev.current; if (!el) return;
    const xTo = gsap.quickTo(el, "x", { duration: 0.5, ease: "power3" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.5, ease: "power3" });
    const move = (e: PointerEvent) => { xTo(e.clientX + 24); yTo(e.clientY - 110); };
    window.addEventListener("pointermove", move);
    return () => window.removeEventListener("pointermove", move);
  }, []);

  useEffect(() => {
    if (!ready) return;
    const ctx = gsap.context(() => {
      gsap.from(".rd-name canvas", { opacity: 0, y: 40, duration: 1.1, ease: "expo.out" });
      gsap.from(".rd-hero-fade", { opacity: 0, y: 18, duration: 0.9, stagger: 0.08, delay: 0.45, ease: "power3.out" });
      const lite0 = isLite();
      // Scroll reveals run on an IntersectionObserver with a bottom margin, so they start BEFORE the
      // element enters the screen. Slow scrolling can no longer leave a section waiting. Content is
      // only hidden if it is below the fold, 
      const pending = new Map<Element, () => void>();
      const io = new IntersectionObserver((es) => es.forEach((e) => {
        if (!e.isIntersecting) return;
        const run = pending.get(e.target); if (run) { pending.delete(e.target); io.unobserve(e.target); run(); }
      }), { rootMargin: "0px 0px 18% 0px" });
      const onceVisible = (el: Element, run: () => void) => { pending.set(el, run); io.observe(el); };
      gsap.utils.toArray<HTMLElement>(".rd-reveal").forEach((el) => {
        if (el.closest("#contact") && lite0) return; // the contact form is never hidden on phones
        if (el.getBoundingClientRect().top < window.innerHeight) return;
        el.classList.add("rd-hide");
        onceVisible(el, () => el.classList.remove("rd-hide"));
      });
      if (!lite0) gsap.to(".rd-hero-bg", { yPercent: 12, ease: "none", scrollTrigger: { trigger: ".rd-hero", start: "top top", end: "bottom top", scrub: true } });
      gsap.utils.toArray<HTMLElement>(".rd-sec h2").forEach((h) => {
        const play = (t: gsap.core.Animation) => onceVisible(h, () => t.play());
        if (h.hasAttribute("data-rich")) {
          play(gsap.from(h.querySelectorAll(".rd-w > span"), { yPercent: 115, rotate: 4, duration: 0.6, stagger: 0.035, ease: "expo.out", paused: true }));
          gsap.from(h.querySelector(".rd-dot"), { scale: 0, rotate: -90, duration: 0.6, delay: 0.3, ease: "back.out(2)", paused: true });
          const dot = gsap.getTweensOf(h.querySelector(".rd-dot"))[0];
          onceVisible(h.querySelector(".rd-dot")!, () => dot.play());
          return;
        }
        const words = h.textContent!.split(" ");
        h.innerHTML = words.map((w) => `<span class="rd-w"><span>${w}</span></span>`).join(" ");
        play(gsap.from(h.querySelectorAll(".rd-w > span"), { yPercent: 115, rotate: 4, duration: 0.6, stagger: 0.035, ease: "expo.out", paused: true }));
      });
      // orb follows the page: one pose per section
      const lite = isLite();
      const vw = window.innerWidth;
      const poses: Record<string, gsap.TweenVars> = lite
        ? { top: { opacity: 0 }, stack: { opacity: 0.35, x: vw * 0.45, y: 80, scale: 1 }, work: { opacity: 0.28, x: -vw * 0.2, y: 260, scale: 1 }, contact: { opacity: 0.55, x: vw * 0.3, y: 40, scale: 1.1 } }
        : { top: { opacity: 0 }, stack: { opacity: 0.4, x: -vw * 0.1, y: window.innerHeight * 0.45, scale: 0.9 }, work: { opacity: 0.2, x: vw * 0.66, y: window.innerHeight * 0.25, scale: 1 }, contact: { opacity: 0.55, x: vw * 0.6, y: -window.innerHeight * 0.1, scale: 1.05 } };
      const go = (k: string) => { if (orb.current) { orb.current.dataset.on = k === "top" ? "0" : "1"; gsap.to(orb.current, { ...poses[k], duration: 1.4, ease: "power3.out", overwrite: true }); } };
      gsap.set(orb.current, { ...poses.top, x: vw * 0.5, y: 100 });
      ["top", "stack", "work", "contact"].forEach((k) => ScrollTrigger.create({ trigger: "#" + k, start: "top 55%", end: "bottom 55%", onEnter: () => go(k), onEnterBack: () => go(k) }));
      // mono eyebrows decode on scroll
      if (!lite0 && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        gsap.utils.toArray<HTMLElement>(".rd-sec .rd-mono.rd-accent").forEach((el) => {
          const txt = el.textContent || ""; const o = { p: 0 };
          ScrollTrigger.create({ trigger: el, start: "top 92%", once: true, onEnter: () => gsap.to(o, { p: 1, duration: 0.9, ease: "none", onUpdate: () => {
            const n = Math.floor(o.p * txt.length);
            el.textContent = txt.slice(0, n) + txt.slice(n).replace(/[^ ]/g, () => "01#/<>_"[Math.floor(Math.random() * 7)]);
          }, onComplete: () => { el.textContent = txt; } }) });
        });
      }
      gsap.to(".rd-marquee-track", { xPercent: -50, ease: "none", repeat: -1, duration: 28 });
    }, root);
    const fine = window.matchMedia("(hover:hover) and (pointer:fine)").matches;
    const cleanups: (() => void)[] = [];
    if (fine) {
      root.current!.querySelectorAll<HTMLElement>(".rd-btn, .rd-mag").forEach((el) => {
        const xt = gsap.quickTo(el, "x", { duration: 0.5, ease: "elastic.out(1,0.5)" });
        const yt = gsap.quickTo(el, "y", { duration: 0.5, ease: "elastic.out(1,0.5)" });
        const mv = (e: PointerEvent) => { const r = el.getBoundingClientRect(); xt((e.clientX - r.left - r.width / 2) * 0.28); yt((e.clientY - r.top - r.height / 2) * 0.28); };
        const lv = () => { xt(0); yt(0); };
        el.addEventListener("pointermove", mv); el.addEventListener("pointerleave", lv);
        cleanups.push(() => { el.removeEventListener("pointermove", mv); el.removeEventListener("pointerleave", lv); });
      });
      root.current!.querySelectorAll<HTMLElement>(".rd-proj-media, .rd-nodes").forEach((el) => {
        const rx = gsap.quickTo(el, "rotationX", { duration: 0.6, ease: "power3" });
        const ry = gsap.quickTo(el, "rotationY", { duration: 0.6, ease: "power3" });
        gsap.set(el, { transformPerspective: 900 });
        const mv = (e: PointerEvent) => { const r = el.getBoundingClientRect(); ry(((e.clientX - r.left) / r.width - 0.5) * 8); rx(-((e.clientY - r.top) / r.height - 0.5) * 8); };
        const lv = () => { rx(0); ry(0); };
        el.addEventListener("pointermove", mv); el.addEventListener("pointerleave", lv);
        cleanups.push(() => { el.removeEventListener("pointermove", mv); el.removeEventListener("pointerleave", lv); });
      });
    }
    const navEl = root.current!.querySelector(".rd-nav");
    const fab = root.current!.querySelector(".rd-fab");
    const sc = ScrollTrigger.create({ start: 40, end: "max", onUpdate: (s) => navEl?.classList.toggle("scrolled", s.scroll() > 40) });
    const fabHide = ScrollTrigger.create({ trigger: "#contact", start: "top 85%", end: "max", onToggle: (s) => fab?.classList.toggle("off", s.isActive) });
    const heroHide = ScrollTrigger.create({ trigger: ".rd-hero", start: "top top", end: "bottom 60%", onToggle: (s) => fab?.classList.toggle("off", s.isActive) });
    const glow = root.current!.querySelector<HTMLElement>(".rd-glow");
    const gm = (e: PointerEvent) => { if (!glow) return; const r = glow.getBoundingClientRect(); glow.style.setProperty("--mx", e.clientX - r.left + "px"); glow.style.setProperty("--my", e.clientY - r.top + "px"); };
    if (fine) window.addEventListener("pointermove", gm);
    cleanups.push(() => window.removeEventListener("pointermove", gm));
    const prog = root.current!.querySelector<HTMLElement>(".rd-progress");
    const bar = ScrollTrigger.create({ start: 0, end: "max", onUpdate: (s) => { prog?.style.setProperty("--prog", String(s.progress)); } });
    const t = setTimeout(() => ScrollTrigger.refresh(), 300);
    return () => { clearTimeout(t); sc.kill(); fabHide.kill(); heroHide.kill(); bar.kill(); cleanups.forEach((f) => f()); ctx.revert(); };
  }, [ready]);

  return (
    <div ref={root} className="rd">
      {!gone && <Loader onWake={wake} onDone={done} />}
      <a className="rd-skip" href="#stack">Skip to content</a>
      <div className="rd-progress" />
      <div ref={orb} className="rd-orb-fixed" data-on="0" aria-hidden="true">{!isLite() && <Orb className="rd-orb" />}{isLite() && <div className="rd-orb-lite" />}</div>
      <header className="rd-nav">
        <a href="#top" className="rd-logo rd-mono">DJ<i>.</i></a>
        <nav aria-label="Primary">
          <a href="#work">Work</a><a href="#stack">Stack</a><a href="#contact">Contact</a>
          <a className="rd-nav-cta" href="https://github.com/cynox-66" target="_blank" rel="noopener noreferrer">GitHub ↗</a>
        </nav>
      </header>

      <main>
      <section id="top" className="rd-hero">
        {silk && !isLite() ? <Silk className="rd-hero-bg" /> : <div className="rd-hero-bg rd-hero-bg-lite" aria-hidden="true" />}
        <div className="rd-hero-shade" />
        <div className="rd-wrap rd-hero-inner">
          <p className="rd-mono rd-hero-fade rd-accent">Full-stack dev · Pune · ships things</p>
          <NameCanvas awake={ready} />
          <p className="rd-hero-sub rd-hero-fade">I turn "wouldn't it be cool if" into deployed software. Next.js, Node, Python, Postgres, and a stubborn streak.</p>
          <div className="rd-hero-actions rd-hero-fade">
            <a className="rd-btn" href="#work">Show me the work</a>
            <a className="rd-btn rd-btn-ghost" href="#contact">Say hi</a>
          </div>
        </div>
        <div className="rd-scroll rd-mono rd-dim">Scroll</div>
      </section>

      <div className="rd-marquee" aria-hidden="true">
        <div className="rd-marquee-track">
          {[...STACK, ...STACK, ...STACK, ...STACK].map((s, i) => (<span key={i}>{s}<i>✦</i></span>))}
        </div>
      </div>

      <section id="stack" className="rd-sec rd-wrap">
        <div className="rd-reveal rd-sec-head">
          <p className="rd-mono rd-accent">01 / The whole stack</p>
          <h2 data-rich className="rd-rich">
            {["Frontend", "to", "database."].map((w) => <span key={w}><span className="rd-w"><span>{w}</span></span>{" "}</span>)}
            <span className="rd-w"><span>Yes,</span></span>{" "}<span className="rd-w"><span>I</span></span>{" "}
            <span className="rd-w"><span><span className="rd-glow">touch</span></span></span>{" "}
            <span className="rd-w"><span>all</span></span>{" "}<span className="rd-w"><span>of</span></span>{" "}
            <span className="rd-nb"><span className="rd-w"><span>it</span></span><span className="rd-dot" role="img" aria-label="." /></span>
          </h2>
          <p className="rd-lead">Five layers, one person. Pick one and see what I actually built there.</p>
        </div>
        <div className="rd-layers rd-reveal">
          <ol className="rd-layer-list">
            {NODES.map((n, i) => (
              <li key={n.id}>
                <button className={layer === n.id ? "on" : ""} onClick={() => setLayer(n.id)} onMouseEnter={() => !isLite() && setLayer(n.id)} aria-pressed={layer === n.id}>
                  <span className="rd-mono rd-dim">0{i + 1}</span>
                  <b>{n.label}</b>
                  <em className="rd-mono">{n.note}</em>
                </button>
              </li>
            ))}
          </ol>
          <div className="rd-layer-card">
            <Suspense fallback={<div className="rd-nodes" />}><NodesViz selected={layer} onSelect={setLayer} /></Suspense>
            {(() => { const n = NODES.find((n) => n.id === layer)!; return (
              <div className="rd-detail" key={n.id} aria-live="polite">
                <h3>{n.label}</h3>
                <p>{n.text}</p>
                <div className="rd-tags">{n.tags.map((t) => <span key={t}>{t}</span>)}</div>
                <p className="rd-mono rd-dim">Used in: {n.used.join(" · ")}</p>
              </div>); })()}
          </div>
        </div>
      </section>

      <section id="work" className="rd-sec rd-wrap">
        <div className="rd-reveal rd-sec-head">
          <p className="rd-mono rd-accent">02 / Receipts</p>
          <h2>Things I built (and finished).</h2>
        </div>
        <div className="rd-projects rd-reveal">
          {PROJECTS.map((p) => (
            <Project key={p.id} p={p} open={open === p.id} onToggle={() => setOpen(open === p.id ? null : p.id)} onHover={setHoverImg} />
          ))}
        </div>
        <div className="rd-oss rd-reveal">
          <p className="rd-mono rd-accent">Open source</p>
          <p className="rd-lead">Also: 13 merged PRs in Hiero/Heka, 5 in Krkn, 4 in KubeArmor still open. Yes, strangers merged my code, and I am not done.</p>
          <a href="https://github.com/cynox-66" target="_blank" rel="noopener noreferrer" className="rd-link">github.com/cynox-66 ↗</a>
        </div>
      </section>

      <section id="faq" className="rd-sec rd-wrap rd-faq" aria-labelledby="faq-h">
        <div className="rd-reveal rd-sec-head">
          <p className="rd-mono rd-accent">03 / Asked a lot-ish</p>
          <h2 id="faq-h">Skimmers, this one is for you.</h2>
        </div>
        <div className="rd-faq-list rd-reveal">
          {ASKED.map((f) => (
            <details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>
          ))}
        </div>
      </section>

      <section id="contact" className="rd-sec rd-wrap rd-split rd-contact" aria-labelledby="contact-h">
        <div className="rd-reveal">
          <p className="rd-mono rd-accent">04 / Contact</p>
          <h2 id="contact-h">Got something worth building?</h2>
          <p className="rd-lead">Write me. It lands straight in my inbox, no bots in between.</p>
          <Cat />
          <div className="rd-links">
            <a href="https://github.com/cynox-66" target="_blank" rel="noopener noreferrer">GitHub ↗</a>
            <a href={LINKEDIN} target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>
          </div>
        </div>
        <div className="rd-reveal"><Contact /></div>
      </section>

      </main>

      <footer className="rd-foot rd-wrap rd-mono rd-dim"><span>© 2026 Dev Jaiswal</span><span>Hand-built in Pune. No template was harmed.</span></footer>

      <a href="#contact" className="rd-fab rd-btn" aria-label="Jump to contact form">Contact</a>
      <div ref={prev} className={`rd-preview ${hoverImg ? "on" : ""}`}>{warm && PROJECTS.filter((q) => q.image).map((q) => <img key={q.id} src={q.image} alt="" width={1200} height={750} decoding="async" className={hoverImg === q.image ? "show" : ""} />)}</div>
    </div>
  );
};
export default RedesignPage;
