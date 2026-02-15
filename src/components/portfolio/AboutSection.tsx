import { useEffect, useRef, useState, useCallback, useMemo } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { TYPE, EASE, SPACING, ENTRANCE } from "@/lib/tokens";
import { structuredModeStore } from "@/hooks/useStructuredMode";

gsap.registerPlugin(ScrollTrigger);

// ============================================================
//  SECTION 2 — DETERMINISTIC ARCHITECTURAL SYSTEM MAP
//
//  Three interaction modes:
//    1. IDLE — Organic field: subtle drift (2-4px), breathing scale,
//       soft connection lines (opacity 0.2-0.3)
//    2. HOVER — Magnetic highlight: node scales 1.08, connected lines
//       brighten (0.7), unrelated fade (0.1), glow on connected nodes
//    3. CLICK — Structured mode: deterministic ring layout,
//       right-side info panel, subtle overlay
//
//  Animation discipline:
//    - GSAP power3.out only
//    - Transform + opacity only (no layout reflows)
//    - Duration 0.5-0.8s
//    - No bounce, elastic, or stagger chaos
//
//  Performance:
//    - RAF loop gated by IntersectionObserver
//    - All physics in refs (no React state in hot path)
//    - Transform only (no layout recalc)
// ============================================================

interface SystemNode {
  id: string;
  label: string;
  description: string;
  philosophy: string;
  skills: string[];
  projects: string[];
  x: number;
  y: number;
  accent: string;
  ring: 0 | 1 | 2; // 0 = can be center, 1 = first ring, 2 = second ring
}

const SYSTEM_NODES: SystemNode[] = [
  {
    id: "data",
    label: "Data",
    description: "Persistent state, queryable and fast",
    philosophy: "Data is the foundation. Every decision flows from how state is stored, queried, and transformed. I design schemas that tell their own story.",
    skills: ["PostgreSQL", "Redis", "Prisma ORM", "Data Modeling"],
    projects: ["Solstice Analytics", "Meridian CMS"],
    x: 50,
    y: 45,
    accent: "hsl(0, 80%, 75%)",
    ring: 0,
  },
  {
    id: "frontend",
    label: "Frontend",
    description: "Component systems built for scale",
    philosophy: "Interfaces should feel like conversations — intuitive, warm, and thoughtfully paced. Every component is a contract between intent and experience.",
    skills: ["React / Next.js", "TypeScript", "Tailwind CSS", "Component Architecture"],
    projects: ["Aurelia Platform", "Portfolio System"],
    x: 18,
    y: 25,
    accent: "hsl(14, 100%, 83%)",
    ring: 1,
  },
  {
    id: "backend",
    label: "Backend",
    description: "API layers with zero ambiguity",
    philosophy: "APIs are the nervous system. Every endpoint should be predictable, documented, and resilient. I build backends that make frontend developers smile.",
    skills: ["Node.js / Express", "GraphQL", "REST Architecture", "Auth Systems"],
    projects: ["Solstice API", "Meridian Backend"],
    x: 75,
    y: 20,
    accent: "hsl(45, 100%, 70%)",
    ring: 1,
  },
  {
    id: "motion",
    label: "Motion",
    description: "Scroll-driven animation with intent",
    philosophy: "Motion is meaning. Every animation should reinforce structure, not decorate it. Timing, easing, and choreography are as deliberate as the code.",
    skills: ["GSAP / ScrollTrigger", "Lenis", "CSS Transitions", "Physics-based Motion"],
    projects: ["Portfolio Interactions", "Aurelia Transitions"],
    x: 25,
    y: 72,
    accent: "hsl(14, 100%, 83%)",
    ring: 1,
  },
  {
    id: "performance",
    label: "Performance",
    description: "Sub-second loads, measurable metrics",
    philosophy: "Performance is a feature, not an afterthought. I obsess over bundle sizes, render cycles, and perceived load times because users feel every millisecond.",
    skills: ["Core Web Vitals", "Bundle Splitting", "SSR / ISR", "Lighthouse Audits"],
    projects: ["Solstice Optimization", "Meridian SSR"],
    x: 85,
    y: 55,
    accent: "hsl(30, 80%, 78%)",
    ring: 2,
  },
  {
    id: "infrastructure",
    label: "Infra",
    description: "Deploy pipelines that don't break",
    philosophy: "Infrastructure should be invisible when it works and immediately diagnosable when it doesn't. I build pipelines that deploy with confidence.",
    skills: ["Docker", "AWS / Vercel", "CI/CD Pipelines", "Monitoring"],
    projects: ["Full-stack Deployments", "CI Pipeline Design"],
    x: 58,
    y: 82,
    accent: "hsl(45, 80%, 75%)",
    ring: 2,
  },
  {
    id: "devops",
    label: "DevOps",
    description: "Automated workflows, zero manual steps",
    philosophy: "If you're doing it manually more than twice, automate it. DevOps isn't a role — it's a mindset that pervades every part of the development lifecycle.",
    skills: ["GitHub Actions", "Terraform", "Container Orchestration", "Log Aggregation"],
    projects: ["Pipeline Automation", "Infrastructure as Code"],
    x: 40,
    y: 88,
    accent: "hsl(0, 60%, 72%)",
    ring: 2,
  },
];

const CONNECTIONS: [number, number][] = [
  [0, 1], // Data → Frontend
  [0, 2], // Data → Backend
  [0, 3], // Data → Motion
  [1, 2], // Frontend → Backend
  [1, 3], // Frontend → Motion
  [2, 4], // Backend → Performance
  [2, 5], // Backend → Infra
  [3, 6], // Motion → DevOps
  [4, 5], // Performance → Infra
  [5, 6], // Infra → DevOps
];

// ---- Structured layout: ring positions (relative to center, in % offset) ----
// These are offsets from graph center for the structured mode
const RING_1_RADIUS = 28; // % from center
const RING_2_RADIUS = 42; // % from center

function computeStructuredPositions(centerIndex: number): { x: number; y: number }[] {
  const centerX = 38; // slightly left to make room for panel
  const centerY = 50;

  // Separate nodes into center, ring1, ring2
  const ring1Indices: number[] = [];
  const ring2Indices: number[] = [];

  SYSTEM_NODES.forEach((node, i) => {
    if (i === centerIndex) return;
    // Direct connections → ring 1
    const isDirect = CONNECTIONS.some(
      ([a, b]) => (a === centerIndex && b === i) || (b === centerIndex && a === i)
    );
    if (isDirect) {
      ring1Indices.push(i);
    } else {
      ring2Indices.push(i);
    }
  });

  const positions: { x: number; y: number }[] = SYSTEM_NODES.map(() => ({ x: 0, y: 0 }));

  // Center node
  positions[centerIndex] = { x: centerX, y: centerY };

  // Ring 1 — evenly spaced
  ring1Indices.forEach((idx, i) => {
    const angle = (i / ring1Indices.length) * Math.PI * 2 - Math.PI / 2;
    positions[idx] = {
      x: centerX + Math.cos(angle) * RING_1_RADIUS,
      y: centerY + Math.sin(angle) * RING_2_RADIUS * 0.7,
    };
  });

  // Ring 2 — evenly spaced, offset rotation
  ring2Indices.forEach((idx, i) => {
    const angle = (i / ring2Indices.length) * Math.PI * 2 - Math.PI / 4;
    positions[idx] = {
      x: centerX + Math.cos(angle) * RING_2_RADIUS,
      y: centerY + Math.sin(angle) * RING_2_RADIUS * 0.7,
    };
  });

  // Clamp all positions to valid range
  return positions.map(p => ({
    x: Math.max(8, Math.min(72, p.x)),
    y: Math.max(10, Math.min(90, p.y)),
  }));
}

// ---- Idle drift constants ----
const DRIFT_MAX = 3; // px — very subtle
const DRIFT_SPEED = 0.0008; // radians per frame — slow

const AboutSection = () => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const graphRef = useRef<HTMLDivElement>(null);
  const nodeRefs = useRef<(HTMLDivElement | null)[]>([]);
  const svgRef = useRef<SVGSVGElement>(null);
  const pathRefs = useRef<(SVGPathElement | null)[]>([]);
  const blobRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const [hoveredNode, setHoveredNode] = useState<string | null>(null);
  const [selectedNode, setSelectedNode] = useState<string | null>(null);

  // Structured mode = a node is selected
  const isStructured = selectedNode !== null;

  // Focused node (hover takes visual priority for line highlighting)
  const focusedId = hoveredNode || selectedNode;
  const focusedIndex = focusedId
    ? SYSTEM_NODES.findIndex((n) => n.id === focusedId)
    : -1;

  // Connected IDs for the focused node
  const connectedIds = useMemo(() => {
    const set = new Set<string>();
    if (focusedIndex >= 0) {
      set.add(SYSTEM_NODES[focusedIndex].id);
      CONNECTIONS.forEach(([a, b]) => {
        if (a === focusedIndex) set.add(SYSTEM_NODES[b].id);
        if (b === focusedIndex) set.add(SYSTEM_NODES[a].id);
      });
    }
    return set;
  }, [focusedIndex]);

  // Selected node data for panel
  const selectedData = selectedNode
    ? SYSTEM_NODES.find((n) => n.id === selectedNode) || null
    : null;

  // ---- Physics refs (no React state in hot path) ----
  const rafId = useRef<number>(0);
  const isInViewport = useRef(false);
  const frameCount = useRef(0);
  const breathPhases = useRef<number[]>(
    SYSTEM_NODES.map((_, i) => (i * Math.PI * 2) / SYSTEM_NODES.length)
  );
  const driftPhases = useRef<{ px: number; py: number }[]>(
    SYSTEM_NODES.map((_, i) => ({
      px: (i * 1.3) % (Math.PI * 2),
      py: (i * 0.9 + 1.7) % (Math.PI * 2),
    }))
  );

  // Track whether we're currently in structured layout (for RAF loop)
  const structuredRef = useRef(false);

  // ============================================================
  //  IDLE RAF LOOP — subtle drift + breathing
  //  Only runs when NOT in structured mode
  // ============================================================
  const idleLoop = useCallback(() => {
    if (!isInViewport.current || structuredRef.current) {
      rafId.current = requestAnimationFrame(idleLoop);
      return;
    }

    frameCount.current++;

    SYSTEM_NODES.forEach((_, i) => {
      const nodeEl = nodeRefs.current[i];
      if (!nodeEl) return;

      // Drift — slow Lissajous curve, 2-4px max
      driftPhases.current[i].px += DRIFT_SPEED * (1 + i * 0.15);
      driftPhases.current[i].py += DRIFT_SPEED * (0.8 + i * 0.1);
      const dx = Math.sin(driftPhases.current[i].px) * DRIFT_MAX;
      const dy = Math.cos(driftPhases.current[i].py) * DRIFT_MAX;

      // Breathing scale — 1 → 1.02 → 1
      breathPhases.current[i] += 0.008 + i * 0.001;
      const breath = 1 + Math.sin(breathPhases.current[i]) * 0.01;

      nodeEl.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(${breath})`;
    });

    rafId.current = requestAnimationFrame(idleLoop);
  }, []);

  // ============================================================
  //  STRUCTURED MODE TRANSITIONS
  // ============================================================
  const enterStructuredMode = useCallback((nodeId: string) => {
    const index = SYSTEM_NODES.findIndex((n) => n.id === nodeId);
    if (index < 0) return;

    structuredRef.current = true;
    structuredModeStore.set(true);
    setSelectedNode(nodeId);

    const graph = graphRef.current;
    if (!graph) return;
    const graphRect = graph.getBoundingClientRect();
    const positions = computeStructuredPositions(index);

    // Animate all nodes to structured positions
    SYSTEM_NODES.forEach((_, i) => {
      const nodeEl = nodeRefs.current[i];
      if (!nodeEl) return;

      const targetX = (positions[i].x / 100) * graphRect.width;
      const targetY = (positions[i].y / 100) * graphRect.height;
      const baseX = (SYSTEM_NODES[i].x / 100) * graphRect.width;
      const baseY = (SYSTEM_NODES[i].y / 100) * graphRect.height;

      gsap.to(nodeEl, {
        x: targetX - baseX,
        y: targetY - baseY,
        scale: i === index ? 1.12 : 1,
        duration: 0.6,
        ease: "power3.out",
      });
    });

    // Animate SVG paths to structured positions
    CONNECTIONS.forEach(([a, b], ci) => {
      const pathEl = pathRefs.current[ci];
      if (!pathEl) return;

      const posA = positions[a];
      const posB = positions[b];
      const midX = (posA.x + posB.x) / 2;
      const midY = (posA.y + posB.y) / 2;

      // Determine connection relevance
      const isConnected = a === index || b === index;

      gsap.to(pathEl, {
        attr: {
          d: `M ${posA.x} ${posA.y} Q ${midX} ${midY} ${posB.x} ${posB.y}`,
          "stroke-opacity": isConnected ? 0.5 : 0.08,
          "stroke-width": isConnected ? 0.35 : 0.12,
        },
        duration: 0.6,
        ease: "power3.out",
      });
    });

    // Overlay fade in
    if (overlayRef.current) {
      gsap.to(overlayRef.current, {
        opacity: 1,
        duration: 0.5,
        ease: "power3.out",
        onStart: () => {
          if (overlayRef.current) overlayRef.current.style.pointerEvents = "auto";
        },
      });
    }

    // Panel slide in
    if (panelRef.current) {
      gsap.to(panelRef.current, {
        x: 0,
        opacity: 1,
        duration: 0.6,
        ease: "power3.out",
        delay: 0.1,
      });
    }
  }, []);

  const exitStructuredMode = useCallback(() => {
    structuredRef.current = false;
    structuredModeStore.set(false);
    setSelectedNode(null);

    // Animate all nodes back to original positions
    SYSTEM_NODES.forEach((_, i) => {
      const nodeEl = nodeRefs.current[i];
      if (!nodeEl) return;

      gsap.to(nodeEl, {
        x: 0,
        y: 0,
        scale: 1,
        duration: 0.6,
        ease: "power3.out",
      });
    });

    // Animate SVG paths back to organic positions
    CONNECTIONS.forEach(([a, b], ci) => {
      const pathEl = pathRefs.current[ci];
      if (!pathEl) return;

      const nodeA = SYSTEM_NODES[a];
      const nodeB = SYSTEM_NODES[b];
      const midX = (nodeA.x + nodeB.x) / 2;
      const midY = (nodeA.y + nodeB.y) / 2;

      gsap.to(pathEl, {
        attr: {
          d: `M ${nodeA.x} ${nodeA.y} Q ${midX} ${midY} ${nodeB.x} ${nodeB.y}`,
          "stroke-opacity": 0.25,
          "stroke-width": 0.18,
        },
        duration: 0.6,
        ease: "power3.out",
      });
    });

    // Overlay fade out
    if (overlayRef.current) {
      gsap.to(overlayRef.current, {
        opacity: 0,
        duration: 0.5,
        ease: "power3.out",
        onComplete: () => {
          if (overlayRef.current) overlayRef.current.style.pointerEvents = "none";
        },
      });
    }

    // Panel slide out
    if (panelRef.current) {
      gsap.to(panelRef.current, {
        x: 60,
        opacity: 0,
        duration: 0.5,
        ease: "power3.out",
      });
    }
  }, []);

  // Handle node click
  const handleNodeClick = useCallback(
    (nodeId: string) => {
      if (selectedNode === nodeId) {
        exitStructuredMode();
      } else if (selectedNode !== null) {
        // Switch to different node in structured mode
        enterStructuredMode(nodeId);
      } else {
        enterStructuredMode(nodeId);
      }
    },
    [selectedNode, enterStructuredMode, exitStructuredMode]
  );

  // ============================================================
  //  LIFECYCLE
  // ============================================================
  useEffect(() => {
    // IntersectionObserver — gate RAF
    const observer = new IntersectionObserver(
      ([entry]) => {
        isInViewport.current = entry.isIntersecting;
      },
      { threshold: 0.05 }
    );
    if (sectionRef.current) observer.observe(sectionRef.current);

    // Start idle RAF loop
    rafId.current = requestAnimationFrame(idleLoop);

    // ---- ScrollTrigger entrance animations ----
    const ctx = gsap.context(() => {
      const masterTl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top bottom",
          end: "bottom top",
          scrub: 1,
          invalidateOnRefresh: true,
        },
      });

      // Header words entrance
      const headerWords = headerRef.current?.querySelectorAll(".sys-header-word");
      if (headerWords) {
        headerWords.forEach((word, i) => {
          masterTl.fromTo(
            word,
            ENTRANCE.headerWord.from,
            { ...ENTRANCE.headerWord.to, duration: ENTRANCE.headerWord.duration },
            i * ENTRANCE.headerWord.stagger
          );
        });
      }

      // Subtext
      const subLines = headerRef.current?.querySelectorAll(".sys-subline");
      if (subLines) {
        subLines.forEach((line, i) => {
          masterTl.fromTo(
            line,
            ENTRANCE.subline.from,
            { ...ENTRANCE.subline.to, duration: ENTRANCE.subline.duration },
            0.1 + i * ENTRANCE.subline.stagger
          );
        });
      }

      // Nodes entrance
      const nodes = nodeRefs.current.filter(Boolean) as HTMLDivElement[];
      nodes.forEach((node, i) => {
        masterTl.fromTo(
          node,
          ENTRANCE.node.from,
          { ...ENTRANCE.node.to, duration: ENTRANCE.node.duration, ease: EASE.entrance.gsap },
          0.18 + i * ENTRANCE.node.stagger
        );
      });

      // Blob drift
      if (blobRef.current) {
        masterTl.fromTo(
          blobRef.current,
          { scale: 0.85, rotation: -8 },
          { scale: 1.08, rotation: 12, duration: 0.8, ease: EASE.linear.gsap },
          0
        );
      }
    }, sectionRef);

    // Initialize panel off-screen
    if (panelRef.current) {
      gsap.set(panelRef.current, { x: 60, opacity: 0 });
    }
    if (overlayRef.current) {
      gsap.set(overlayRef.current, { opacity: 0 });
      overlayRef.current.style.pointerEvents = "none";
    }

    return () => {
      cancelAnimationFrame(rafId.current);
      observer.disconnect();
      ctx.revert();
    };
  }, [idleLoop]);

  return (
    <section
      id="about"
      ref={sectionRef}
      className="relative min-h-screen overflow-hidden"
      style={{
        paddingTop: SPACING.sectionPy,
        paddingBottom: SPACING.sectionPy,
        background: "var(--dm-section-gradient)",
      }}
    >
      {/* Ambient blob */}
      <div
        ref={blobRef}
        className="absolute top-[10%] right-[5%] w-[500px] h-[500px] organic-blob opacity-[0.06] will-change-transform"
        style={{
          background: "var(--dm-ambient-blob)",
          filter: "blur(70px)",
        }}
      />

      {/* Structured mode overlay — subtle darkening */}
      <div
        ref={overlayRef}
        className="absolute inset-0 z-[5]"
        style={{
          background: "var(--dm-section-overlay)",
          opacity: 0,
          pointerEvents: "none",
        }}
        onClick={exitStructuredMode}
      />

      <div className="relative z-10 px-6 md:px-12 lg:px-20 max-w-7xl mx-auto">
        {/* Header */}
        <div ref={headerRef} className="mb-16 md:mb-24">
          <p
            className="font-body text-muted-foreground/60 mb-6"
            style={{
              fontSize: TYPE.label.fontSize,
              letterSpacing: TYPE.label.letterSpacing,
              textTransform: TYPE.label.textTransform,
            }}
          >
            System architecture
          </p>
          <h2
            className="font-display font-bold text-foreground"
            style={{
              fontSize: TYPE.h1.fontSize,
              lineHeight: TYPE.h1.lineHeight,
              letterSpacing: TYPE.h1.letterSpacing,
            }}
          >
            <span className="sys-header-word inline-block mr-[0.3em] will-change-transform">How</span>
            <span className="sys-header-word inline-block mr-[0.3em] will-change-transform">the</span>
            <span className="sys-header-word inline-block mr-[0.3em] will-change-transform">layers</span>
            <br />
            <span className="sys-header-word inline-block text-gradient-peach will-change-transform">connect.</span>
          </h2>
          <div className="mt-6 md:mt-8 max-w-lg space-y-1">
            <p
              className="sys-subline font-body text-muted-foreground"
              style={{
                fontSize: TYPE.bodyLg.fontSize,
                lineHeight: TYPE.bodyLg.lineHeight,
              }}
            >
              Every system has dependencies.
            </p>
            <p
              className="sys-subline font-body text-muted-foreground"
              style={{
                fontSize: TYPE.bodyLg.fontSize,
                lineHeight: TYPE.bodyLg.lineHeight,
              }}
            >
              These are mine. Click to explore.
            </p>
          </div>
        </div>

        {/* Graph + Panel container */}
        <div className="relative flex gap-0">
          {/* Interactive node graph */}
          <div
            ref={graphRef}
            className="relative w-full flex-1 min-w-0"
            style={{ height: SPACING.nodeGraphHeight }}
          >
            {/* SVG connections layer */}
            <svg
              ref={svgRef}
              className="absolute inset-0 w-full h-full pointer-events-none"
              preserveAspectRatio="none"
              viewBox="0 0 100 100"
            >
              {CONNECTIONS.map(([a, b], i) => {
                const lineConnected =
                  focusedIndex >= 0 && (a === focusedIndex || b === focusedIndex);
                const hasFocus = focusedId !== null;
                return (
                  <path
                    key={i}
                    ref={(el) => { pathRefs.current[i] = el; }}
                    d={`M ${SYSTEM_NODES[a].x} ${SYSTEM_NODES[a].y} Q ${(SYSTEM_NODES[a].x + SYSTEM_NODES[b].x) / 2} ${(SYSTEM_NODES[a].y + SYSTEM_NODES[b].y) / 2} ${SYSTEM_NODES[b].x} ${SYSTEM_NODES[b].y}`}
                    stroke="hsl(var(--foreground))"
                    strokeWidth={lineConnected ? "0.35" : "0.18"}
                    strokeOpacity={hasFocus ? (lineConnected ? "0.7" : "0.1") : "0.25"}
                    fill="none"
                    className="will-change-transform"
                    style={{
                      transition: "stroke-width 0.5s cubic-bezier(0.22,1,0.36,1), stroke-opacity 0.5s cubic-bezier(0.22,1,0.36,1)",
                    }}
                  />
                );
              })}
            </svg>

            {/* Nodes */}
            {SYSTEM_NODES.map((node, i) => {
              const isFocused = focusedId === node.id;
              const isConnected = connectedIds.has(node.id);
              const hasFocus = focusedId !== null;
              const dimmed = hasFocus && !isConnected;
              const isSelected = selectedNode === node.id;

              return (
                <div
                  key={node.id}
                  ref={(el) => { nodeRefs.current[i] = el; }}
                  className="absolute will-change-transform cursor-pointer select-none"
                  style={{
                    left: `${node.x}%`,
                    top: `${node.y}%`,
                    transform: "translate(-50%, -50%)",
                    zIndex: isFocused ? 20 : 10,
                  }}
                  onMouseEnter={() => setHoveredNode(node.id)}
                  onMouseLeave={() => setHoveredNode(null)}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleNodeClick(node.id);
                  }}
                >
                  {/* Node dot */}
                  <div
                    className="rounded-full transition-all duration-500"
                    style={{
                      width: isSelected ? 20 : isFocused ? 18 : 14,
                      height: isSelected ? 20 : isFocused ? 18 : 14,
                      background: isFocused || isConnected
                        ? node.accent
                        : "var(--dm-node-default)",
                      opacity: dimmed ? 0.35 : isFocused ? 1 : isConnected ? 0.8 : 0.5,
                      transform: isFocused ? "scale(1.08)" : "scale(1)",
                      boxShadow: isFocused
                        ? `0 0 20px ${node.accent}60, 0 0 40px ${node.accent}25`
                        : isConnected
                          ? `0 0 12px ${node.accent}20`
                          : "none",
                      transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
                    }}
                  />

                  {/* Node label */}
                  <span
                    className="absolute left-full ml-3 top-1/2 -translate-y-1/2 font-display font-bold text-sm md:text-base whitespace-nowrap pointer-events-none transition-all duration-500"
                    style={{
                      color: isFocused || isConnected
                        ? node.accent
                        : "var(--dm-node-default)",
                      opacity: dimmed ? 0.3 : isFocused ? 1 : isConnected ? 0.85 : 0.65,
                      transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
                    }}
                  >
                    {node.label}
                  </span>
                </div>
              );
            })}
          </div>

          {/* ---- INFO PANEL (Right Side) ---- */}
          <div
            ref={panelRef}
            className="absolute right-0 top-0 h-full z-30 flex items-start pt-4"
            style={{
              width: "clamp(340px, 35%, 460px)",
              pointerEvents: isStructured ? "auto" : "none",
            }}
          >
            <div
              className="w-full rounded-2xl border overflow-hidden"
              style={{
                background: "var(--dm-panel-bg)",
                backdropFilter: "blur(24px)",
                WebkitBackdropFilter: "blur(24px)",
                borderColor: "var(--dm-panel-border)",
                boxShadow: "var(--dm-panel-shadow)",
              }}
            >
              {selectedData && (
                <div className="p-7 md:p-8">
                  {/* Close button */}
                  <button
                    onClick={exitStructuredMode}
                    className="absolute top-6 right-6 w-8 h-8 flex items-center justify-center rounded-full transition-colors duration-300"
                    style={{
                      background: "var(--dm-kbd-bg)",
                    }}
                    onMouseEnter={(e) => {
                      (e.currentTarget as HTMLElement).style.background = "var(--dm-kbd-bg)";
                    }}
                    onMouseLeave={(e) => {
                      (e.currentTarget as HTMLElement).style.background = "var(--dm-kbd-bg)";
                    }}
                  >
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                      <path d="M1 1L13 13M13 1L1 13" stroke="var(--dm-text-secondary)" strokeWidth="1.5" strokeLinecap="round" />
                    </svg>
                  </button>

                  {/* Accent line */}
                  <div
                    className="w-10 h-1 rounded-full mb-6"
                    style={{ background: selectedData.accent }}
                  />

                  {/* Title */}
                  <h3
                    className="font-display font-bold text-2xl md:text-3xl mb-2"
                    style={{ color: "var(--dm-text-primary)" }}
                  >
                    {selectedData.label}
                  </h3>
                  <p
                    className="font-body text-sm mb-6"
                    style={{ color: selectedData.accent }}
                  >
                    {selectedData.description}
                  </p>

                  {/* Philosophy */}
                  <p
                    className="font-body text-sm leading-relaxed mb-8"
                    style={{ color: "var(--dm-text-secondary)" }}
                  >
                    {selectedData.philosophy}
                  </p>

                  {/* Tech stack */}
                  <div className="mb-8">
                    <p
                      className="font-display text-xs uppercase tracking-[0.2em] mb-3"
                      style={{ color: "var(--dm-text-muted)" }}
                    >
                      Tech Stack
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {selectedData.skills.map((skill) => (
                        <span
                          key={skill}
                          className="px-3 py-1.5 rounded-full font-body text-xs"
                          style={{
                            background: "var(--dm-kbd-bg)",
                            color: "var(--dm-text-secondary)",
                            border: "1px solid var(--dm-panel-border)",
                          }}
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Related projects */}
                  <div>
                    <p
                      className="font-display text-xs uppercase tracking-[0.2em] mb-3"
                      style={{ color: "var(--dm-text-muted)" }}
                    >
                      Related Projects
                    </p>
                    <div className="space-y-2">
                      {selectedData.projects.map((project) => (
                        <a
                          key={project}
                          href="#projects"
                          className="group/proj flex items-center gap-2 py-2 px-3 rounded-lg transition-colors duration-300"
                          style={{ background: "transparent" }}
                          onMouseEnter={(e) => {
                            (e.currentTarget as HTMLElement).style.background = "var(--dm-kbd-bg)";
                          }}
                          onMouseLeave={(e) => {
                            (e.currentTarget as HTMLElement).style.background = "transparent";
                          }}
                        >
                          <span
                            className="font-body text-sm transition-colors duration-300"
                            style={{ color: "var(--dm-text-secondary)" }}
                          >
                            {project}
                          </span>
                          <svg
                            width="12"
                            height="12"
                            viewBox="0 0 12 12"
                            fill="none"
                            className="opacity-0 group-hover/proj:opacity-60 transition-opacity duration-300"
                          >
                            <path
                              d="M2 6H10M7 3L10 6L7 9"
                              stroke="var(--dm-text-muted)"
                              strokeWidth="1.2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        </a>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
