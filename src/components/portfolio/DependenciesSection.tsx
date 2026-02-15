// ============================================================
//  DependenciesSection — Premium 2.0: System Field
// ============================================================

import { useRef, useEffect, useCallback, useMemo } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SPACING, TYPE, EASE } from "@/lib/tokens";

gsap.registerPlugin(ScrollTrigger);

// ============================================================
//  DATA
// ============================================================

type Dependency = {
  name: string;
  category: "frontend" | "backend" | "infrastructure";
  brandColor: string;
};

const DEPENDENCIES: Dependency[] = [
  { name: "React", category: "frontend", brandColor: "#61DAFB" },
  { name: "TypeScript", category: "frontend", brandColor: "#3178C6" },
  { name: "Next.js", category: "frontend", brandColor: "#F5F5F5" },
  { name: "GSAP", category: "frontend", brandColor: "#88CE02" },
  { name: "Three.js", category: "frontend", brandColor: "#049EF4" },
  { name: "Node.js", category: "backend", brandColor: "#339933" },
  { name: "Python", category: "backend", brandColor: "#3776AB" },
  { name: "PostgreSQL", category: "backend", brandColor: "#4169E1" },
  { name: "Redis", category: "backend", brandColor: "#DC382D" },
  { name: "Docker", category: "infrastructure", brandColor: "#2496ED" },
  { name: "AWS", category: "infrastructure", brandColor: "#FF9900" },
  { name: "Git", category: "infrastructure", brandColor: "#F05032" },
];

const CATEGORY_META: Record<
  Dependency["category"],
  { label: string; wash: string }
> = {
  frontend: { label: "Frontend", wash: "hsla(190, 60%, 50%, 0.03)" },
  backend: { label: "Backend", wash: "hsla(140, 50%, 45%, 0.03)" },
  infrastructure: {
    label: "Infrastructure",
    wash: "hsla(35, 70%, 55%, 0.03)",
  },
};

const CATEGORIES: Dependency["category"][] = [
  "frontend",
  "backend",
  "infrastructure",
];

const CONNECTIONS: [string, string][] = [
  ["React", "TypeScript"],
  ["React", "GSAP"],
  ["React", "Three.js"],
  ["React", "Next.js"],
  ["Node.js", "PostgreSQL"],
  ["Node.js", "Redis"],
  ["Python", "PostgreSQL"],
  ["Docker", "AWS"],
  ["Node.js", "TypeScript"],
];

// ============================================================
//  POSITION COMPUTATION
// ============================================================

type NodePosition = {
  dep: Dependency;
  left: number;
  top: number;
};

function computePositions(): NodePosition[] {
  const rows: Record<Dependency["category"], number> = {
    frontend: 18,
    backend: 50,
    infrastructure: 82,
  };

  const grouped: Record<Dependency["category"], Dependency[]> = {
    frontend: [],
    backend: [],
    infrastructure: [],
  };

  DEPENDENCIES.forEach((d) => grouped[d.category].push(d));

  const positions: NodePosition[] = [];

  CATEGORIES.forEach((cat) => {
    const items = grouped[cat];
    const count = items.length;
    const startX = 10;
    const endX = 90;
    const step = count > 1 ? (endX - startX) / (count - 1) : 0;

    items.forEach((dep, i) => {
      positions.push({
        dep,
        left: count > 1 ? startX + step * i : 50,
        top: rows[cat],
      });
    });
  });

  return positions;
}

const NODE_POSITIONS = computePositions();

// ============================================================
//  CONNECTIVITY MAPS
// ============================================================

const NAME_TO_INDEX = new Map<string, number>();
NODE_POSITIONS.forEach((p, i) => NAME_TO_INDEX.set(p.dep.name, i));

function buildAdjacency(): Map<number, Set<number>> {
  const adj = new Map<number, Set<number>>();
  NODE_POSITIONS.forEach((_, i) => adj.set(i, new Set()));

  CONNECTIONS.forEach(([a, b]) => {
    const ai = NAME_TO_INDEX.get(a);
    const bi = NAME_TO_INDEX.get(b);
    if (ai !== undefined && bi !== undefined) {
      adj.get(ai)!.add(bi);
      adj.get(bi)!.add(ai);
    }
  });

  return adj;
}

const ADJACENCY = buildAdjacency();

const CONNECTION_EDGES: { from: number; to: number }[] = [];
CONNECTIONS.forEach(([a, b]) => {
  const ai = NAME_TO_INDEX.get(a);
  const bi = NAME_TO_INDEX.get(b);
  if (ai !== undefined && bi !== undefined) {
    CONNECTION_EDGES.push({ from: ai, to: bi });
  }
});

// ============================================================
//  COMPONENT
// ============================================================

const DependenciesSection = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const nodeRefs = useRef<(HTMLDivElement | null)[]>([]);
  const pathRefs = useRef<(SVGPathElement | null)[]>([]);
  const driftTweens = useRef<gsap.core.Tween[]>([]);
  const entranceTl = useRef<gsap.core.Timeline | null>(null);
  const proximityCleanup = useRef<(() => void) | null>(null);
  const isHovering = useRef(false);

  const isTouchDevice = useMemo(
    () =>
      typeof window !== "undefined" &&
      ("ontouchstart" in window || navigator.maxTouchPoints > 0),
    []
  );

  // ============================================================
  //  SVG PATH COMPUTATION
  // ============================================================

  const computeSvgPaths = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();

    CONNECTION_EDGES.forEach((edge, i) => {
      const path = pathRefs.current[i];
      if (!path) return;

      const fromPos = NODE_POSITIONS[edge.from];
      const toPos = NODE_POSITIONS[edge.to];

      const x1 = (fromPos.left / 100) * rect.width;
      const y1 = (fromPos.top / 100) * rect.height;
      const x2 = (toPos.left / 100) * rect.width;
      const y2 = (toPos.top / 100) * rect.height;

      const cx = (x1 + x2) / 2;
      const cy = (y1 + y2) / 2 - Math.abs(x2 - x1) * 0.12;

      path.setAttribute("d", "M " + x1 + " " + y1 + " Q " + cx + " " + cy + " " + x2 + " " + y2);
    });
  }, []);

  // ============================================================
  //  GSAP LIFECYCLE
  // ============================================================

  useEffect(() => {
    const section = sectionRef.current;
    const header = headerRef.current;
    const canvas = canvasRef.current;
    if (!section || !header || !canvas) return;

    computeSvgPaths();
    const handleResize = () => computeSvgPaths();
    window.addEventListener("resize", handleResize);

    const ctx = gsap.context(() => {
      // 1. Section fade
      gsap.set(section, { opacity: 0 });
      gsap.to(section, {
        opacity: 1,
        duration: 0.6,
        ease: EASE.entrance.gsap,
        scrollTrigger: {
          trigger: section,
          start: "top 80%",
          once: true,
        },
      });

      // 2. Header entrance
      const headerWords = header.querySelectorAll(".dep-header-word");
      gsap.set(headerWords, { opacity: 0, y: 30 });

      gsap.to(headerWords, {
        opacity: 1,
        y: 0,
        duration: 0.7,
        stagger: 0.12,
        ease: EASE.entrance.gsap,
        scrollTrigger: {
          trigger: section,
          start: "top 70%",
          once: true,
        },
      });

      // 3. Category labels entrance
      const catLabels = canvas.querySelectorAll(".dep-category-label");
      gsap.set(catLabels, { opacity: 0, x: -15 });

      gsap.to(catLabels, {
        opacity: 1,
        x: 0,
        duration: 0.5,
        stagger: 0.1,
        ease: EASE.entrance.gsap,
        scrollTrigger: {
          trigger: section,
          start: "top 65%",
          once: true,
        },
      });

      // 4. Node entrance (staggered)
      const nodes = nodeRefs.current.filter(Boolean) as HTMLDivElement[];
      gsap.set(nodes, { opacity: 0, y: 20, scale: 0.92 });

      entranceTl.current = gsap.timeline({
        scrollTrigger: {
          trigger: canvas,
          start: "top 65%",
          once: true,
        },
        onComplete: () => {
          startDrift();
          drawConnectionLines();
          if (!isTouchDevice) setupProximity();
        },
      });

      entranceTl.current.to(nodes, {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.55,
        stagger: {
          each: 0.06,
          from: "start",
        },
        ease: EASE.entrance.gsap,
      });
    }, section);

    return () => {
      ctx.revert();
      window.removeEventListener("resize", handleResize);
      driftTweens.current.forEach((t) => t.kill());
      driftTweens.current = [];
      proximityCleanup.current?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ============================================================
  //  SVG CONNECTION LINE DRAW
  // ============================================================

  const drawConnectionLines = useCallback(() => {
    pathRefs.current.forEach((path) => {
      if (!path) return;
      const length = path.getTotalLength();
      gsap.set(path, {
        strokeDasharray: length,
        strokeDashoffset: length,
        opacity: 1,
      });
      gsap.to(path, {
        strokeDashoffset: 0,
        duration: 0.6,
        ease: EASE.entrance.gsap,
        delay: Math.random() * 0.3,
      });
    });
  }, []);

  // ============================================================
  //  IDLE DRIFT
  // ============================================================

  const startDrift = useCallback(() => {
    nodeRefs.current.forEach((node) => {
      if (!node) return;
      const range = 2 + Math.random() * 2;
      const dur = 14 + Math.random() * 4;

      const tween = gsap.to(node, {
        y: "+=" + range,
        duration: dur,
        ease: "sine.inOut",
        yoyo: true,
        repeat: -1,
        delay: Math.random() * 4,
      });

      driftTweens.current.push(tween);
    });
  }, []);

  // ============================================================
  //  CURSOR PROXIMITY (gsap.quickTo)
  // ============================================================

  const setupProximity = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const quickXs: gsap.QuickToFunc[] = [];
    const quickYs: gsap.QuickToFunc[] = [];

    nodeRefs.current.forEach((node) => {
      if (!node) {
        quickXs.push(null as unknown as gsap.QuickToFunc);
        quickYs.push(null as unknown as gsap.QuickToFunc);
        return;
      }
      quickXs.push(
        gsap.quickTo(node, "x", { duration: 0.6, ease: EASE.smooth.gsap })
      );
      quickYs.push(
        gsap.quickTo(node, "y", { duration: 0.6, ease: EASE.smooth.gsap })
      );
    });

    var RADIUS = 100;
    var MAX_SHIFT = 3;

    const handleMove = (e: MouseEvent) => {
      if (isHovering.current) return;
      const canvasRect = canvas.getBoundingClientRect();
      const mx = e.clientX - canvasRect.left;
      const my = e.clientY - canvasRect.top;

      NODE_POSITIONS.forEach((pos, i) => {
        if (!quickXs[i] || !quickYs[i]) return;
        const nx = (pos.left / 100) * canvasRect.width;
        const ny = (pos.top / 100) * canvasRect.height;

        const dx = mx - nx;
        const dy = my - ny;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < RADIUS && dist > 0) {
          const factor = (1 - dist / RADIUS) * MAX_SHIFT;
          const angle = Math.atan2(dy, dx);
          quickXs[i](-Math.cos(angle) * factor);
          quickYs[i](-Math.sin(angle) * factor);
        } else {
          quickXs[i](0);
          quickYs[i](0);
        }
      });
    };

    canvas.addEventListener("mousemove", handleMove);
    proximityCleanup.current = () => {
      canvas.removeEventListener("mousemove", handleMove);
    };
  }, []);

  // ============================================================
  //  INTELLIGENT HOVER
  // ============================================================

  const handleMouseEnter = useCallback((index: number) => {
    isHovering.current = true;
    const dep = NODE_POSITIONS[index].dep;
    const connected = ADJACENCY.get(index) ?? new Set<number>();

    // Primary node
    const primaryNode = nodeRefs.current[index];
    if (primaryNode) {
      gsap.to(primaryNode, {
        scale: 1.04,
        duration: 0.3,
        ease: EASE.smooth.gsap,
      });
      const nameEl = primaryNode.querySelector(".dep-name") as HTMLElement | null;
      const dotEl = primaryNode.querySelector(".dep-dot") as HTMLElement | null;
      if (nameEl) {
        nameEl.style.color = dep.brandColor;
        nameEl.style.letterSpacing = "0.02em";
      }
      if (dotEl) {
        dotEl.style.background = dep.brandColor;
        dotEl.style.boxShadow = "0 0 10px " + dep.brandColor + "50";
      }
    }

    // Connected nodes brighten
    connected.forEach((ci) => {
      const node = nodeRefs.current[ci];
      if (!node) return;
      gsap.to(node, {
        scale: 1.02,
        opacity: 1,
        duration: 0.3,
        ease: EASE.smooth.gsap,
      });
    });

    // Unrelated nodes fade
    NODE_POSITIONS.forEach((_, i) => {
      if (i === index || connected.has(i)) return;
      const node = nodeRefs.current[i];
      if (!node) return;
      gsap.to(node, {
        opacity: 0.4,
        duration: 0.3,
        ease: EASE.smooth.gsap,
      });
    });

    // Connection lines: highlight connected
    CONNECTION_EDGES.forEach((edge, ei) => {
      const path = pathRefs.current[ei];
      if (!path) return;
      if (edge.from === index || edge.to === index) {
        gsap.to(path, {
          stroke: dep.brandColor,
          strokeOpacity: 0.5,
          duration: 0.3,
          ease: EASE.smooth.gsap,
        });
      } else {
        gsap.to(path, {
          strokeOpacity: 0.03,
          duration: 0.3,
          ease: EASE.smooth.gsap,
        });
      }
    });
  }, []);

  const handleMouseLeave = useCallback((_index: number) => {
    isHovering.current = false;

    // Reset all nodes
    NODE_POSITIONS.forEach((_, i) => {
      const node = nodeRefs.current[i];
      if (!node) return;

      gsap.to(node, {
        scale: 1,
        opacity: 1,
        duration: 0.35,
        ease: EASE.smooth.gsap,
      });

      const nameEl = node.querySelector(".dep-name") as HTMLElement | null;
      const dotEl = node.querySelector(".dep-dot") as HTMLElement | null;
      if (nameEl) {
        nameEl.style.color = "";
        nameEl.style.letterSpacing = "";
      }
      if (dotEl) {
        dotEl.style.background = "";
        dotEl.style.boxShadow = "";
      }
    });

    // Reset all connection lines
    pathRefs.current.forEach((path) => {
      if (!path) return;
      gsap.to(path, {
        stroke: "hsla(20, 10%, 50%, 0.08)",
        strokeOpacity: 1,
        duration: 0.35,
        ease: EASE.smooth.gsap,
      });
    });
  }, []);

  // ============================================================
  //  RENDER
  // ============================================================

  const rowTops = [18, 50, 82];

  return (
    <section
      id="dependencies"
      ref={sectionRef}
      className="relative overflow-hidden"
      style={{
        paddingTop: SPACING.sectionPyLg,
        paddingBottom: SPACING.sectionPyLg,
      }}
    >
      {/* Category radial washes */}
      {CATEGORIES.map((cat, i) => (
        <div
          key={"wash-" + cat}
          className="absolute inset-x-0 pointer-events-none"
          style={{
            top: (20 + i * 28) + "%",
            height: "30%",
            background: "radial-gradient(ellipse 80% 60% at 50% 50%, " + CATEGORY_META[cat].wash + ", transparent)",
          }}
        />
      ))}

      <div className="relative z-10 px-6 md:px-12 lg:px-20 max-w-7xl mx-auto">
        {/* HEADER */}
        <div ref={headerRef} className="mb-20 md:mb-28">
          <p
            className="dep-header-word font-body text-muted-foreground/60 mb-6 will-change-transform"
            style={{
              fontSize: TYPE.label.fontSize,
              letterSpacing: TYPE.label.letterSpacing,
              textTransform: TYPE.label.textTransform as React.CSSProperties["textTransform"],
            }}
          >
            Technology field
          </p>
          <h2
            className="font-display font-bold text-foreground mb-4"
            style={{
              fontSize: TYPE.h1.fontSize,
              lineHeight: TYPE.h1.lineHeight,
              letterSpacing: TYPE.h1.letterSpacing,
            }}
          >
            <span className="dep-header-word inline-block mr-[0.3em] will-change-transform">
              Runtime
            </span>
            <br />
            <span className="dep-header-word inline-block text-gradient-peach will-change-transform">
              dependencies.
            </span>
          </h2>
          <p
            className="dep-header-word font-body text-muted-foreground/60 will-change-transform"
            style={{
              fontSize: TYPE.body.fontSize,
              lineHeight: TYPE.body.lineHeight,
            }}
          >
            Hover any node. Inspect the stack layer.
          </p>
        </div>

        {/* DEPENDENCY CANVAS */}
        <div
          ref={canvasRef}
          className="relative w-full"
          style={{ height: SPACING.skillFieldHeight }}
        >
          {/* SVG connection lines (behind nodes) */}
          <svg
            ref={svgRef}
            className="absolute inset-0 w-full h-full pointer-events-none"
            style={{ zIndex: 0 }}
          >
            {CONNECTION_EDGES.map((_edge, i) => (
              <path
                key={"conn-" + i}
                ref={(el) => {
                  pathRefs.current[i] = el;
                }}
                fill="none"
                stroke="hsla(20, 10%, 50%, 0.08)"
                strokeWidth="1"
                strokeLinecap="round"
                style={{ opacity: 0 }}
              />
            ))}
          </svg>

          {/* Category row labels */}
          {CATEGORIES.map((cat, i) => (
            <div
              key={cat}
              className="dep-category-label absolute left-0 will-change-transform"
              style={{ top: (rowTops[i] - 6) + "%" }}
            >
              <span
                className="font-body text-muted-foreground/30"
                style={{
                  fontSize: "10px",
                  letterSpacing: "0.2em",
                  textTransform: "uppercase",
                }}
              >
                {CATEGORY_META[cat].label}
              </span>
            </div>
          ))}

          {/* Soft gradient separators */}
          {[0, 1].map((i) => (
            <div
              key={"sep-" + i}
              className="absolute left-[5%] right-[5%] h-px pointer-events-none"
              style={{
                top: (34 + i * 30) + "%",
                background:
                  "linear-gradient(90deg, transparent 0%, hsla(20, 10%, 50%, 0.07) 30%, hsla(20, 10%, 50%, 0.07) 70%, transparent 100%)",
              }}
            />
          ))}

          {/* Dependency nodes */}
          {NODE_POSITIONS.map((pos, index) => (
            <div
              key={pos.dep.name}
              ref={(el) => {
                nodeRefs.current[index] = el;
              }}
              className="absolute cursor-default will-change-transform"
              style={{
                left: pos.left + "%",
                top: pos.top + "%",
                transform: "translate(-50%, -50%)",
                opacity: 0,
                zIndex: 1,
              }}
              onMouseEnter={() => handleMouseEnter(index)}
              onMouseLeave={() => handleMouseLeave(index)}
            >
              <div className="flex flex-col items-center gap-1.5 select-none">
                <div
                  className="dep-dot w-1.5 h-1.5 rounded-full"
                  style={{
                    background: "hsla(20, 10%, 50%, 0.25)",
                    transition: "background 0.2s, box-shadow 0.2s",
                  }}
                />
                <span
                  className="dep-name font-display font-semibold text-sm md:text-base whitespace-nowrap"
                  style={{
                    color: "hsla(20, 10%, 30%, 0.55)",
                    transition: "color 0.2s, letter-spacing 0.2s",
                    letterSpacing: "-0.01em",
                  }}
                >
                  {pos.dep.name}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default DependenciesSection;
