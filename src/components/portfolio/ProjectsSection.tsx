import { useEffect, useRef, useState, useCallback } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { TYPE, EASE, ENTRANCE } from "@/lib/tokens";

gsap.registerPlugin(ScrollTrigger);

// ============================================================
//  SECTION 3 — SELECTED SYSTEMS + OPEN ARCHIVE
//
//  Architecture:
//    Part 1: "SELECTED SYSTEMS" — 3 projects, stacked vertically,
//            alternating left/right alignment.
//    Part 2: Dark floating overlay inspection panel per project.
//    Part 3: "OPEN ARCHIVE" — single CTA redirect to GitHub.
//
//  Overlay system:
//    - Dark system theme (#0D0D11 base, #15151A panel)
//    - Real screenshots from /public (no AI-generated UI)
//    - Prominent Live + GitHub action buttons
//    - GSAP-only animations (Phase 3 spec)
//    - Body scroll lock, Escape key, click-outside close
//
//  Animation discipline (Phase 3):
//    - Open: power2.out (backdrop) → expo.out (panel) → power3.out (content stagger + frame slide)
//    - Close: reverse order, 0.5–0.6s total
//    - Transform + opacity ONLY (no width/height/margin)
//    - Kill timeline on unmount, single instance
// ============================================================

// ---- Types ----

interface ProjectData {
  title: string;
  thesis: string;
  systemType: string;
  tags: string[];
  accent: string;
  highlights: string[];
  architecture: string;
  techLine: string;
  liveUrl?: string;
  githubUrl: string;
  screenshots: string[];
}

// ---- Data ----

const PROJECTS: ProjectData[] = [
  {
    title: "Portfolio Pilot",
    thesis:
      "A capital reallocation simulator with real-time risk analysis and scroll-driven data interpolation.",
    systemType: "Web",
    tags: ["React", "GSAP", "TypeScript"],
    accent: "hsl(18, 90%, 70%)",
    highlights: [
      "Scroll-driven data interpolation animating live sector allocation bars and risk gauges",
      "Real-time portfolio rebalancing with drag-to-adjust allocation controls",
      "System overlay messaging responds to risk threshold breaches",
      "Advisory decision engine with confidence scoring and human-readable reasoning",
      "Agent memory persistence tracking risk posture trends across sessions",
    ],
    architecture:
      "Event-driven pipeline: market data ingest → risk engine → decision layer → UI hydration. The advisory system evaluates positions against sector concentration limits, outputting explainable hold/trim/block decisions with confidence scores. Agent memory retains cross-session posture for trend analysis.",
    techLine: "React · TypeScript · Vite · Tailwind CSS · Alpaca API",
    liveUrl: "https://euphonious-quokka-c1650b.netlify.app",
    githubUrl: "https://github.com/cynox-66/BuriBuri_Trading",
    screenshots: ["/portfolio_pilot1.webp", "/portfolio_pilot2.webp"],
  },
  {
    title: "Meridian",
    thesis:
      "An Electron-based productivity system with local-first architecture and offline persistence.",
    systemType: "Desktop",
    tags: ["Electron", "React", "SQLite"],
    accent: "hsl(45, 100%, 70%)",
    highlights: [
      "IPC bridge architecture between renderer and main process for secure data flow",
      "SQLite-powered offline persistence — no cloud dependency required",
      "Custom window chrome with native drag regions and frameless design",
      "Workspace panel with search, quick thoughts, and organized note collections",
      "Rich text editor with formatting toolbar, multiple page support, and auto-save",
    ],
    architecture:
      "Three-layer stack: Electron main process (file I/O, SQLite, system tray) → IPC bridge (typed channels, validation) → React renderer (state management, UI). The workspace maintains a searchable index of notes and quick thoughts with block-level granularity. Journal and habit tracking run as background services.",
    techLine: "Electron · React · SQLite · TypeScript · Prisma",
    githubUrl:
      "https://github.com/cynox-66/Desktop-based-electron-Productivity-app",
    screenshots: ["/meridian1.webp", "/meridian2.webp", "/meridian3.webp"],
  },
  {
    title: "Mini SPV Node",
    thesis:
      "A lightweight Bitcoin node monitor with peer-level telemetry and raw TCP protocol parsing.",
    systemType: "Infrastructure",
    tags: ["Node.js", "TCP Sockets", "Binary Parsing"],
    accent: "hsl(40, 80%, 72%)",
    highlights: [
      "Raw TCP socket connections to Bitcoin peers without running a full node",
      "Custom binary protocol parsing for block headers and transaction inventory",
      "Peer-level telemetry with connection health monitoring and latency tracking",
      "Minimal resource footprint — SPV verification without full chain storage",
    ],
    architecture:
      "Direct TCP connection to Bitcoin network peers using the native wire protocol. Handshake → version exchange → header sync → inventory relay. Binary parser decodes varints, compact-size integers, and double-SHA256 hashes. Health monitor tracks per-peer latency, last-seen timestamps, and connection stability scores.",
    techLine: "Node.js · TCP Sockets · Binary Protocol · Bitcoin P2P",
    githubUrl: "https://github.com/cynox-66/mini-spv-node",
    screenshots: [],
  },
];

// ============================================================
//  SCREENSHOT GALLERY
//
//  Real images from /public. No generated UI.
//  - object-cover, rounded-2xl, dark glow shadow
//  - Hover scale 1.02 via GSAP
//  - Multiple screenshots: fade transition gallery
//  - No screenshots: minimalist code block preview
// ============================================================

const ScreenshotGallery = ({
  screenshots,
  accent,
  title,
}: {
  screenshots: string[];
  accent: string;
  title: string;
}) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const imgRef = useRef<HTMLDivElement>(null);

  const handleMouseEnter = useCallback(() => {
    if (imgRef.current) {
      gsap.to(imgRef.current, {
        scale: 1.02,
        duration: 0.4,
        ease: "power3.out",
      });
    }
  }, []);

  const handleMouseLeave = useCallback(() => {
    if (imgRef.current) {
      gsap.to(imgRef.current, {
        scale: 1,
        duration: 0.4,
        ease: "power3.out",
      });
    }
  }, []);

  // No screenshots — minimalist code block
  if (screenshots.length === 0) {
    return (
      <div
        className="rounded-2xl overflow-hidden"
        style={{
          background: "#1a1a22",
          border: "1px solid rgba(255,255,255,0.06)",
          boxShadow: "0 16px 48px rgba(0,0,0,0.4)",
        }}
      >
        <div
          className="px-4 py-2.5 flex items-center gap-2"
          style={{
            background: "#111116",
            borderBottom: "1px solid rgba(255,255,255,0.04)",
          }}
        >
          <div className="flex gap-1.5">
            <div className="w-2 h-2 rounded-full" style={{ background: "#ff5f57" }} />
            <div className="w-2 h-2 rounded-full" style={{ background: "#febc2e" }} />
            <div className="w-2 h-2 rounded-full" style={{ background: "#28c840" }} />
          </div>
          <span
            className="text-[10px] font-mono ml-2"
            style={{ color: "rgba(255,255,255,0.3)" }}
          >
            index.js
          </span>
        </div>
        <div className="p-5 font-mono text-[11px] leading-[1.8]" style={{ color: "rgba(255,255,255,0.6)" }}>
          <div>
            <span style={{ color: "rgba(255,255,255,0.25)" }}>1</span>
            <span style={{ color: "hsl(18,90%,70%)", marginLeft: 16 }}>const</span>
            <span style={{ color: "rgba(255,255,255,0.8)", marginLeft: 6 }}>net</span>
            <span style={{ color: "rgba(255,255,255,0.4)", marginLeft: 6 }}>=</span>
            <span style={{ color: "hsl(40,80%,72%)", marginLeft: 6 }}>require</span>
            <span style={{ color: "rgba(255,255,255,0.4)" }}>(</span>
            <span style={{ color: "hsl(120,40%,65%)" }}>'net'</span>
            <span style={{ color: "rgba(255,255,255,0.4)" }}>)</span>
          </div>
          <div>
            <span style={{ color: "rgba(255,255,255,0.25)" }}>2</span>
            <span style={{ color: "hsl(18,90%,70%)", marginLeft: 16 }}>const</span>
            <span style={{ color: "rgba(255,255,255,0.8)", marginLeft: 6 }}>crypto</span>
            <span style={{ color: "rgba(255,255,255,0.4)", marginLeft: 6 }}>=</span>
            <span style={{ color: "hsl(40,80%,72%)", marginLeft: 6 }}>require</span>
            <span style={{ color: "rgba(255,255,255,0.4)" }}>(</span>
            <span style={{ color: "hsl(120,40%,65%)" }}>'crypto'</span>
            <span style={{ color: "rgba(255,255,255,0.4)" }}>)</span>
          </div>
          <div style={{ height: 8 }} />
          <div>
            <span style={{ color: "rgba(255,255,255,0.25)" }}>3</span>
            <span style={{ color: "rgba(255,255,255,0.3)", marginLeft: 16 }}>// Connect to Bitcoin peer via TCP</span>
          </div>
          <div>
            <span style={{ color: "rgba(255,255,255,0.25)" }}>4</span>
            <span style={{ color: "hsl(18,90%,70%)", marginLeft: 16 }}>const</span>
            <span style={{ color: "rgba(255,255,255,0.8)", marginLeft: 6 }}>socket</span>
            <span style={{ color: "rgba(255,255,255,0.4)", marginLeft: 6 }}>=</span>
            <span style={{ color: "rgba(255,255,255,0.8)", marginLeft: 6 }}>net.</span>
            <span style={{ color: "hsl(40,80%,72%)" }}>createConnection</span>
            <span style={{ color: "rgba(255,255,255,0.4)" }}>(</span>
            <span style={{ color: "hsl(200,60%,70%)" }}>8333</span>
            <span style={{ color: "rgba(255,255,255,0.4)" }}>,</span>
            <span style={{ color: "hsl(120,40%,65%)", marginLeft: 4 }}>'seed.bitcoin.sipa.be'</span>
            <span style={{ color: "rgba(255,255,255,0.4)" }}>)</span>
          </div>
          <div style={{ height: 8 }} />
          <div>
            <span style={{ color: "rgba(255,255,255,0.25)" }}>5</span>
            <span style={{ color: "rgba(255,255,255,0.8)", marginLeft: 16 }}>socket.</span>
            <span style={{ color: "hsl(40,80%,72%)" }}>on</span>
            <span style={{ color: "rgba(255,255,255,0.4)" }}>(</span>
            <span style={{ color: "hsl(120,40%,65%)" }}>'connect'</span>
            <span style={{ color: "rgba(255,255,255,0.4)" }}>,</span>
            <span style={{ color: "rgba(255,255,255,0.4)", marginLeft: 4 }}>() =&gt; {"{"}</span>
          </div>
          <div>
            <span style={{ color: "rgba(255,255,255,0.25)" }}>6</span>
            <span style={{ color: "rgba(255,255,255,0.8)", marginLeft: 28 }}>sendVersionMessage</span>
            <span style={{ color: "rgba(255,255,255,0.4)" }}>(socket)</span>
          </div>
          <div>
            <span style={{ color: "rgba(255,255,255,0.25)" }}>7</span>
            <span style={{ color: "rgba(255,255,255,0.4)", marginLeft: 16 }}>{"}"}</span>
            <span style={{ color: "rgba(255,255,255,0.4)" }}>)</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Main image */}
      <div
        ref={imgRef}
        className="rounded-2xl overflow-hidden will-change-transform"
        style={{
          boxShadow: `0 20px 60px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.04)`,
        }}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        <img
          src={screenshots[activeIndex]}
          alt={`${title} screenshot ${activeIndex + 1}`}
          className="w-full h-auto object-cover"
          style={{ display: "block", minHeight: 200 }}
          loading="lazy"
        />
      </div>

      {/* Thumbnail dots / selectors */}
      {screenshots.length > 1 && (
        <div className="flex items-center justify-center gap-2 pt-1">
          {screenshots.map((src, idx) => (
            <button
              key={src}
              onClick={(e) => {
                e.stopPropagation();
                setActiveIndex(idx);
              }}
              className="rounded-lg overflow-hidden"
              style={{
                width: 48,
                height: 32,
                border:
                  idx === activeIndex
                    ? `2px solid ${accent}`
                    : "2px solid rgba(255,255,255,0.08)",
                opacity: idx === activeIndex ? 1 : 0.5,
                transition: "opacity 0.3s, border-color 0.3s",
              }}
              aria-label={`View screenshot ${idx + 1}`}
            >
              <img
                src={src}
                alt=""
                className="w-full h-full object-cover"
                loading="lazy"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

// ---- Icons ----

const ExternalIcon = () => (
  <svg width="13" height="13" viewBox="0 0 14 14" fill="none">
    <path
      d="M11 8.5V11.5C11 12.05 10.55 12.5 10 12.5H2.5C1.95 12.5 1.5 12.05 1.5 11.5V4C1.5 3.45 1.95 3 2.5 3H5.5M8.5 1.5H12.5V5.5M6 8L12.5 1.5"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const GithubIcon = () => (
  <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor">
    <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
  </svg>
);

const CloseIcon = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
    <path
      d="M4.5 4.5L13.5 13.5M13.5 4.5L4.5 13.5"
      stroke="currentColor"
      strokeWidth="1.3"
      strokeLinecap="round"
    />
  </svg>
);

// ============================================================
//  OVERLAY PANEL — Dark system theme
//
//  Background: #0D0D11 (base), #15151A (panel)
//  Text: #FFFFFF (title), rgba(255,255,255,0.75) (body),
//        rgba(255,255,255,0.5) (muted)
//  Accent: hsl(18, 90%, 70%) — deepened peach
//  Real screenshots only. Prominent action buttons.
// ============================================================

const OverlayPanel = ({
  project,
  onClose,
}: {
  project: ProjectData;
  onClose: () => void;
}) => {
  const panelRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const leftColRef = useRef<HTMLDivElement>(null);
  const frameColRef = useRef<HTMLDivElement>(null);
  const openTlRef = useRef<gsap.core.Timeline | null>(null);
  const closingRef = useRef(false);

  // ---- OPEN TIMELINE (Phase 3 spec) ----
  useEffect(() => {
    const tl = gsap.timeline();
    openTlRef.current = tl;

    // 1. Overlay backdrop fade in
    tl.from(
      backdropRef.current,
      { opacity: 0, duration: 0.25, ease: "power2.out" },
      0
    );

    // 2. Panel entrance
    tl.from(
      panelRef.current,
      { opacity: 0, scale: 0.94, y: 40, duration: 0.45, ease: "expo.out" },
      0.05
    );

    // 3. Left column stagger
    const leftItems = leftColRef.current?.children;
    if (leftItems && leftItems.length > 0) {
      tl.from(
        leftItems,
        { opacity: 0, y: 24, stagger: 0.08, duration: 0.4, ease: "power3.out" },
        "-=0.2"
      );
    }

    // 4. Screenshot slide from right
    if (frameColRef.current) {
      tl.from(
        frameColRef.current,
        { opacity: 0, x: 40, duration: 0.5, ease: "power3.out" },
        "-=0.35"
      );
    }

    return () => {
      tl.kill();
    };
  }, []);

  // ---- CLOSE TIMELINE (reverse order, faster) ----
  const animateClose = useCallback(() => {
    if (closingRef.current) return;
    closingRef.current = true;
    if (openTlRef.current) openTlRef.current.kill();

    const tl = gsap.timeline({ onComplete: onClose });

    // 1. Content stagger out
    const leftItems = leftColRef.current?.children;
    if (leftItems && leftItems.length > 0) {
      tl.to(
        leftItems,
        { opacity: 0, y: -12, stagger: 0.03, duration: 0.2, ease: "power3.out" },
        0
      );
    }
    if (frameColRef.current) {
      tl.to(
        frameColRef.current,
        { opacity: 0, x: 20, duration: 0.25, ease: "power3.out" },
        0
      );
    }

    // 2. Panel scale down
    tl.to(
      panelRef.current,
      { opacity: 0, scale: 0.95, y: 16, duration: 0.3, ease: "power3.out" },
      0.1
    );

    // 3. Backdrop fade out
    tl.to(
      backdropRef.current,
      { opacity: 0, duration: 0.25, ease: "power2.out" },
      0.15
    );
  }, [onClose]);

  // ---- Escape key ----
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") animateClose();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [animateClose]);

  // ---- Scroll lock ----
  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-8">
      {/* Backdrop */}
      <div
        ref={backdropRef}
        className="absolute inset-0"
        style={{ background: "rgba(0, 0, 0, 0.7)" }}
        onClick={animateClose}
      />

      {/* Panel */}
      <div
        ref={panelRef}
        className="relative w-full overflow-hidden will-change-transform"
        style={{
          maxWidth: 1200,
          maxHeight: "85vh",
          borderRadius: 20,
          background: "#15151A",
          border: "1px solid rgba(255, 255, 255, 0.06)",
          boxShadow:
            "0 40px 100px rgba(0, 0, 0, 0.6), 0 0 0 1px rgba(255, 255, 255, 0.03)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close button */}
        <button
          onClick={animateClose}
          className="absolute top-4 right-4 z-10 w-9 h-9 rounded-full flex items-center justify-center"
          style={{
            background: "rgba(255, 255, 255, 0.06)",
            color: "rgba(255, 255, 255, 0.5)",
            border: "1px solid rgba(255, 255, 255, 0.08)",
          }}
          onMouseEnter={(e) => {
            gsap.to(e.currentTarget, {
              background: "rgba(255, 255, 255, 0.12)",
              color: "rgba(255, 255, 255, 0.8)",
              duration: 0.2,
              ease: "power2.out",
            });
          }}
          onMouseLeave={(e) => {
            gsap.to(e.currentTarget, {
              background: "rgba(255, 255, 255, 0.06)",
              color: "rgba(255, 255, 255, 0.5)",
              duration: 0.2,
              ease: "power2.out",
            });
          }}
          aria-label="Close overlay"
        >
          <CloseIcon />
        </button>

        {/* Scrollable content */}
        <div className="overflow-y-auto" style={{ maxHeight: "85vh" }}>
          <div className="grid grid-cols-1 lg:grid-cols-[55%_45%] gap-0">
            {/* ---- LEFT COLUMN ---- */}
            <div ref={leftColRef} className="p-8 md:p-10 lg:p-12 lg:pr-8">
              {/* System tag */}
              <div>
                <span
                  className="inline-block px-3 py-1 rounded-full font-body text-[11px] uppercase tracking-[0.2em]"
                  style={{
                    color: project.accent,
                    border: `1px solid ${project.accent}30`,
                    background: `${project.accent}0a`,
                  }}
                >
                  {project.systemType}
                </span>
              </div>

              {/* Accent bar */}
              <div
                className="w-10 h-1 rounded-full mt-5 mb-5"
                style={{ background: project.accent }}
              />

              {/* Title */}
              <h3
                className="font-display font-bold mb-3"
                style={{
                  fontSize: TYPE.h2.fontSize,
                  lineHeight: TYPE.h2.lineHeight,
                  letterSpacing: TYPE.h2.letterSpacing,
                  color: "#FFFFFF",
                }}
              >
                {project.title}
              </h3>

              {/* Thesis */}
              <p
                className="font-body mb-7"
                style={{
                  fontSize: TYPE.bodyLg.fontSize,
                  lineHeight: TYPE.bodyLg.lineHeight,
                  color: "rgba(255, 255, 255, 0.75)",
                }}
              >
                {project.thesis}
              </p>

              {/* Architecture */}
              <div className="mb-7">
                <p
                  className="font-display text-xs uppercase tracking-[0.2em] mb-3"
                  style={{ color: "rgba(255, 255, 255, 0.4)" }}
                >
                  Architecture
                </p>
                <p
                  className="font-body text-sm leading-relaxed mb-5"
                  style={{ color: "rgba(255, 255, 255, 0.6)" }}
                >
                  {project.architecture}
                </p>
                <ul className="space-y-2.5">
                  {project.highlights.map((h, hi) => (
                    <li
                      key={hi}
                      className="flex items-start gap-3 font-body text-sm leading-relaxed"
                      style={{ color: "rgba(255, 255, 255, 0.65)" }}
                    >
                      <span
                        className="w-1.5 h-1.5 rounded-full mt-2 flex-shrink-0"
                        style={{ background: project.accent, opacity: 0.8 }}
                      />
                      {h}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Tech line */}
              <p
                className="font-body text-xs mb-7"
                style={{
                  color: "rgba(255, 255, 255, 0.35)",
                  letterSpacing: "0.03em",
                }}
              >
                {project.techLine}
              </p>

              {/* Action buttons — prominent, always visible */}
              <div className="flex flex-wrap gap-3 pb-4">
                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full font-display font-semibold text-xs tracking-wide"
                    style={{
                      background: project.accent,
                      color: "#0D0D11",
                    }}
                    onMouseEnter={(e) => {
                      gsap.to(e.currentTarget, {
                        y: -1,
                        boxShadow: `0 6px 20px ${project.accent}50`,
                        duration: 0.25,
                        ease: "power3.out",
                      });
                    }}
                    onMouseLeave={(e) => {
                      gsap.to(e.currentTarget, {
                        y: 0,
                        boxShadow: "0 0 0 transparent",
                        duration: 0.25,
                        ease: "power3.out",
                      });
                    }}
                  >
                    Visit Live Project
                    <ExternalIcon />
                  </a>
                )}
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full font-display font-semibold text-xs tracking-wide"
                  style={{
                    border: "1px solid rgba(255, 255, 255, 0.15)",
                    color: "rgba(255, 255, 255, 0.85)",
                    background: "rgba(255, 255, 255, 0.06)",
                  }}
                  onMouseEnter={(e) => {
                    gsap.to(e.currentTarget, {
                      y: -1,
                      borderColor: "rgba(255, 255, 255, 0.25)",
                      background: "rgba(255, 255, 255, 0.1)",
                      duration: 0.25,
                      ease: "power3.out",
                    });
                  }}
                  onMouseLeave={(e) => {
                    gsap.to(e.currentTarget, {
                      y: 0,
                      borderColor: "rgba(255, 255, 255, 0.15)",
                      background: "rgba(255, 255, 255, 0.06)",
                      duration: 0.25,
                      ease: "power3.out",
                    });
                  }}
                >
                  View GitHub Repo
                  <GithubIcon />
                </a>
              </div>
            </div>

            {/* ---- RIGHT COLUMN — Real Screenshots ---- */}
            <div
              ref={frameColRef}
              className="p-6 md:p-8 lg:p-10 lg:pl-4 flex items-center justify-center will-change-transform"
              style={{
                background: "rgba(255, 255, 255, 0.02)",
                borderLeft: "1px solid rgba(255, 255, 255, 0.04)",
              }}
            >
              <div className="w-full max-w-md lg:max-w-none">
                <ScreenshotGallery
                  screenshots={project.screenshots}
                  accent={project.accent}
                  title={project.title}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================
//  MAIN SECTION COMPONENT
// ============================================================

const ProjectsSection = () => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const projectRefs = useRef<(HTMLDivElement | null)[]>([]);
  const archiveRef = useRef<HTMLDivElement>(null);
  const [activeOverlay, setActiveOverlay] = useState<number | null>(null);

  // ---- Scroll entrance animations ----
  useEffect(() => {
    const ctx = gsap.context(() => {
      const headerWords =
        headerRef.current?.querySelectorAll(".proj-header-word");
      if (headerWords) {
        gsap.fromTo(
          headerWords,
          ENTRANCE.headerWord.from,
          {
            ...ENTRANCE.headerWord.to,
            stagger: 0.06,
            scrollTrigger: {
              trigger: headerRef.current,
              start: "top 85%",
              end: "top 40%",
              scrub: 1,
              invalidateOnRefresh: true,
            },
          }
        );
      }

      const subLines =
        headerRef.current?.querySelectorAll(".proj-subline");
      if (subLines) {
        gsap.fromTo(
          subLines,
          ENTRANCE.subline.from,
          {
            ...ENTRANCE.subline.to,
            stagger: 0.04,
            scrollTrigger: {
              trigger: headerRef.current,
              start: "top 80%",
              end: "top 35%",
              scrub: 1,
              invalidateOnRefresh: true,
            },
          }
        );
      }

      projectRefs.current.forEach((el) => {
        if (!el) return;
        gsap.fromTo(
          el,
          { y: 50, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.8,
            ease: EASE.entrance.gsap,
            scrollTrigger: {
              trigger: el,
              start: "top 88%",
              end: "top 50%",
              scrub: 1,
              invalidateOnRefresh: true,
            },
          }
        );
      });

      if (archiveRef.current) {
        gsap.fromTo(
          archiveRef.current,
          { y: 40, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.6,
            ease: EASE.entrance.gsap,
            scrollTrigger: {
              trigger: archiveRef.current,
              start: "top 88%",
              end: "top 55%",
              scrub: 1,
              invalidateOnRefresh: true,
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section id="projects" ref={sectionRef} className="relative">
      {/* ---- HEADER ---- */}
      <div
        ref={headerRef}
        className="px-6 md:px-12 lg:px-20 pt-32 pb-8 max-w-7xl mx-auto"
      >
        <p
          className="proj-subline font-body text-muted-foreground/60 mb-6"
          style={{
            fontSize: TYPE.label.fontSize,
            letterSpacing: TYPE.label.letterSpacing,
            textTransform: TYPE.label.textTransform,
          }}
        >
          Selected systems
        </p>
        <h2
          className="font-display font-bold text-foreground"
          style={{
            fontSize: TYPE.h1.fontSize,
            lineHeight: TYPE.h1.lineHeight,
            letterSpacing: TYPE.h1.letterSpacing,
          }}
        >
          <span className="proj-header-word inline-block mr-[0.3em] will-change-transform">
            Engineered
          </span>
          <br />
          <span className="proj-header-word inline-block text-gradient-peach will-change-transform">
            Deployments.
          </span>
        </h2>
        <div className="mt-6 md:mt-8 max-w-xl">
          <p
            className="proj-subline font-body text-muted-foreground"
            style={{
              fontSize: TYPE.bodyLg.fontSize,
              lineHeight: TYPE.bodyLg.lineHeight,
            }}
          >
            High-impact systems built with architectural intent.
          </p>
        </div>
      </div>

      {/* ---- PROJECT LISTING ---- */}
      <div className="px-6 md:px-12 lg:px-20 max-w-7xl mx-auto pb-24">
        {PROJECTS.map((project, i) => {
          const isRight = i % 2 === 1;

          return (
            <div
              key={project.title}
              ref={(el) => {
                projectRefs.current[i] = el;
              }}
              className="will-change-transform"
              style={{
                paddingTop: i === 0 ? "3rem" : "5rem",
                paddingBottom: "3rem",
              }}
            >
              <div
                className={`flex flex-col cursor-pointer group/proj ${
                  isRight
                    ? "md:items-end md:text-right"
                    : "md:items-start md:text-left"
                }`}
                onClick={() => setActiveOverlay(i)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setActiveOverlay(i);
                  }
                }}
              >
                <div className="max-w-2xl">
                  {/* System type tag */}
                  <span
                    className="inline-block px-3 py-1 rounded-full font-body text-[11px] uppercase tracking-[0.2em] mb-5"
                    style={{
                      color: project.accent,
                      border: `1px solid ${project.accent}30`,
                      background: `${project.accent}08`,
                    }}
                  >
                    {project.systemType}
                  </span>

                  {/* Title + inspect hint */}
                  <div
                    className={`flex items-center gap-3 mb-3 ${
                      isRight ? "md:justify-end" : ""
                    }`}
                  >
                    <h3
                      className="font-display font-bold text-foreground transition-colors duration-300 group-hover/proj:opacity-80"
                      style={{
                        fontSize: TYPE.h2.fontSize,
                        lineHeight: TYPE.h2.lineHeight,
                        letterSpacing: TYPE.h2.letterSpacing,
                      }}
                    >
                      {project.title}
                    </h3>
                    <div
                      className="flex items-center gap-1.5 px-3 py-1 rounded-full opacity-0 group-hover/proj:opacity-100 transition-all duration-400"
                      style={{
                        background: `${project.accent}10`,
                        border: `1px solid ${project.accent}20`,
                      }}
                    >
                      <span
                        className="text-[10px] font-display tracking-wide"
                        style={{ color: project.accent }}
                      >
                        Inspect
                      </span>
                      <svg
                        width="10"
                        height="10"
                        viewBox="0 0 10 10"
                        fill="none"
                        className="transition-transform duration-300 group-hover/proj:translate-x-0.5"
                      >
                        <path
                          d="M1 5H9M6 2L9 5L6 8"
                          stroke={project.accent}
                          strokeWidth="1"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </div>
                  </div>

                  {/* Thesis */}
                  <p
                    className="font-body text-muted-foreground mb-5"
                    style={{
                      fontSize: TYPE.bodyLg.fontSize,
                      lineHeight: TYPE.bodyLg.lineHeight,
                    }}
                  >
                    {project.thesis}
                  </p>

                  {/* Tags */}
                  <div
                    className={`flex flex-wrap gap-2 ${
                      isRight ? "md:justify-end" : ""
                    }`}
                  >
                    {project.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-3 py-1 rounded-full font-body text-xs text-muted-foreground/60"
                        style={{
                          border: "1px solid hsla(20, 15%, 70%, 0.2)",
                          background: "hsla(20, 10%, 20%, 0.03)",
                        }}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Divider */}
              {i < PROJECTS.length - 1 && (
                <div
                  className="mt-12 md:mt-16"
                  style={{
                    height: 1,
                    background:
                      "linear-gradient(90deg, transparent 0%, hsla(20, 15%, 60%, 0.12) 20%, hsla(20, 15%, 60%, 0.12) 80%, transparent 100%)",
                  }}
                />
              )}
            </div>
          );
        })}
      </div>

      {/* ---- OPEN ARCHIVE ---- */}
      <div
        ref={archiveRef}
        className="px-6 md:px-12 lg:px-20 max-w-7xl mx-auto pb-32 will-change-transform"
      >
        <div
          className="mb-20"
          style={{
            height: 1,
            background:
              "linear-gradient(90deg, transparent 0%, hsla(20, 15%, 60%, 0.15) 30%, hsla(20, 15%, 60%, 0.15) 70%, transparent 100%)",
          }}
        />

        <div className="text-center max-w-xl mx-auto">
          <p
            className="font-body text-muted-foreground/60 mb-6"
            style={{
              fontSize: TYPE.label.fontSize,
              letterSpacing: TYPE.label.letterSpacing,
              textTransform: TYPE.label.textTransform,
            }}
          >
            Open archive
          </p>
          <h3
            className="font-display font-bold text-foreground mb-4"
            style={{
              fontSize: TYPE.h3.fontSize,
              lineHeight: TYPE.h3.lineHeight,
              letterSpacing: TYPE.h3.letterSpacing,
            }}
          >
            Remaining Experiments
            <br />
            <span className="text-gradient-peach">& Prototypes</span>
          </h3>
          <p
            className="font-body text-muted-foreground mb-10"
            style={{
              fontSize: TYPE.body.fontSize,
              lineHeight: TYPE.body.lineHeight,
            }}
          >
            Exploratory builds, iterations, and technical studies.
          </p>

          <a
            href="https://github.com/cynox-66"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-3 px-8 py-4 rounded-full font-display font-semibold text-sm tracking-wide group/cta"
            style={{
              color: "hsl(20, 10%, 20%)",
              border: "1px solid hsla(20, 15%, 60%, 0.2)",
              background: "hsla(0, 0%, 100%, 0.3)",
              backdropFilter: "blur(8px)",
              WebkitBackdropFilter: "blur(8px)",
            }}
            onMouseEnter={(e) => {
              gsap.to(e.currentTarget, {
                background: "hsla(14, 100%, 83%, 0.1)",
                borderColor: "hsla(14, 100%, 83%, 0.3)",
                boxShadow: "0 4px 20px hsla(14, 100%, 83%, 0.12)",
                duration: 0.3,
                ease: "power3.out",
              });
            }}
            onMouseLeave={(e) => {
              gsap.to(e.currentTarget, {
                background: "hsla(0, 0%, 100%, 0.3)",
                borderColor: "hsla(20, 15%, 60%, 0.2)",
                boxShadow: "0 0 0 transparent",
                duration: 0.3,
                ease: "power3.out",
              });
            }}
          >
            Explore Full GitHub
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              className="transition-transform duration-300 group-hover/cta:translate-x-1"
            >
              <path
                d="M3 8H13M9 4L13 8L9 12"
                stroke="currentColor"
                strokeWidth="1.3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </a>
        </div>
      </div>

      {/* ---- OVERLAY ---- */}
      {activeOverlay !== null && (
        <OverlayPanel
          project={PROJECTS[activeOverlay]}
          onClose={() => setActiveOverlay(null)}
        />
      )}
    </section>
  );
};

export default ProjectsSection;
