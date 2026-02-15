import { useEffect, useRef, useState, useCallback, useMemo } from "react";
import gsap from "gsap";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";
import { commandBus } from "@/lib/commandBus";
import { interactionStore, type InteractionState } from "@/lib/interactionStore";

gsap.registerPlugin(ScrollToPlugin);

/* ============================================================
   COMMAND PALETTE — Global Cmd+K / Ctrl+K System

   Architecture:
     - Mounted in Index.tsx (receives lifted setActiveProject + setIsEducationOpen)
     - Global keydown listener: Cmd+K / Ctrl+K opens, Escape closes
     - Fullscreen fixed overlay with frosted backdrop
     - Centered panel: 640px max-width, 20px radius, glass background
     - Autofocused search input with live filtering
     - FLAT list — no grouped sections, no virtual index
     - Arrow key navigation: 1 step, no wrap, no circular
     - Mouse click executes. Hover does NOT override keyboard.
     - Native scroll via overflow-y-auto
     - GSAP-only animation. Transform + opacity only.

   Commands:
     Navigation — scroll to sections via GSAP ScrollToPlugin
     Expand     — open project / education overlays via lifted state
     Actions    — external links, clipboard, dark mode toggle
     Diagnostic — status, about-dev, philosophy
   ============================================================ */

// ---- Types ----

type DiagnosticView = null | "status" | "about-dev" | "philosophy";

interface Command {
  id: string;
  label: string;
  description: string;
  category: string;
  action: () => void;
  keywords: string[];
  diagnosticView?: DiagnosticView;
}

// ---- Helpers ----

const scrollTo = (id: string, offset = 0) => {
  const el = document.getElementById(id);
  if (el) {
    gsap.to(window, {
      scrollTo: { y: el, offsetY: offset },
      duration: 1,
      ease: "power3.inOut",
    });
  }
};

const scrollToTop = () => {
  gsap.to(window, {
    scrollTo: { y: 0 },
    duration: 1,
    ease: "power3.inOut",
  });
};

const copyEmail = () => {
  navigator.clipboard?.writeText("devj2311@gmail.com");
};

const openGithub = () => {
  window.open("https://github.com/cynox-66", "_blank", "noopener,noreferrer");
};

const openLinkedIn = () => {
  window.open(
    "https://linkedin.com/in/devjaiswal",
    "_blank",
    "noopener,noreferrer"
  );
};

const toggleDarkMode = () => {
  const html = document.documentElement;
  const isDark = html.getAttribute("data-theme") !== "dark";
  html.setAttribute("data-theme", isDark ? "dark" : "light");
  localStorage.setItem("theme", isDark ? "dark" : "light");

  // Atmospheric flash overlay
  document.body.classList.add("theme-flash");
  setTimeout(() => document.body.classList.remove("theme-flash"), 300);
};

// ---- Build flat command array ----

const buildCommands = (
  setActiveProject?: (index: number | null) => void,
  setIsEducationOpen?: (open: boolean) => void
): Command[] => [
  // Navigation
  {
    id: "nav-hero",
    label: "Go to Top",
    description: "Scroll to the hero section",
    category: "Navigation",
    action: scrollToTop,
    keywords: ["top", "hero", "home", "start", "beginning"],
  },
  {
    id: "nav-about",
    label: "Go to System Philosophy",
    description: "Scroll to the about section",
    category: "Navigation",
    action: () => scrollTo("about"),
    keywords: ["about", "system", "philosophy", "graph", "architecture"],
  },
  {
    id: "nav-projects",
    label: "Go to Projects",
    description: "Scroll to selected systems",
    category: "Navigation",
    action: () => scrollTo("projects"),
    keywords: ["projects", "systems", "work", "portfolio", "deployments"],
  },
  {
    id: "nav-education",
    label: "Go to Education",
    description: "Scroll to academic formation",
    category: "Navigation",
    action: () => scrollTo("education"),
    keywords: ["education", "academic", "university", "vedam", "degree"],
  },
  {
    id: "nav-dependencies",
    label: "Go to Dependencies",
    description: "Scroll to the technology field",
    category: "Navigation",
    action: () => scrollTo("dependencies"),
    keywords: ["dependencies", "tech", "stack", "toolkit", "technologies", "runtime"],
  },
  {
    id: "nav-contact",
    label: "Go to Contact",
    description: "Scroll to the contact section",
    category: "Navigation",
    action: () => scrollTo("contact"),
    keywords: ["contact", "email", "message", "reach", "connect"],
  },

  // Expand — direct lifted state, no event bus
  {
    id: "expand-portfolio-pilot",
    label: "Expand Portfolio Pilot",
    description: "Open the Portfolio Pilot project overlay",
    category: "Expand",
    action: () => setActiveProject?.(0),
    keywords: ["portfolio", "pilot", "project", "expand", "open", "inspect"],
  },
  {
    id: "expand-meridian",
    label: "Expand Meridian",
    description: "Open the Meridian project overlay",
    category: "Expand",
    action: () => setActiveProject?.(1),
    keywords: ["meridian", "project", "expand", "open", "inspect"],
  },
  {
    id: "expand-spv-node",
    label: "Expand Bitcoin SPV Node",
    description: "Open the Mini SPV Node project overlay",
    category: "Expand",
    action: () => setActiveProject?.(2),
    keywords: [
      "spv",
      "bitcoin",
      "node",
      "project",
      "expand",
      "open",
      "inspect",
    ],
  },
  {
    id: "expand-education",
    label: "Open Education",
    description: "Open the academic formation overlay",
    category: "Expand",
    action: () => setIsEducationOpen?.(true),
    keywords: [
      "education",
      "academic",
      "vedam",
      "expand",
      "open",
      "university",
      "degree",
    ],
  },

  // Actions
  {
    id: "action-github",
    label: "Open GitHub Profile",
    description: "Opens GitHub in a new tab",
    category: "Actions",
    action: openGithub,
    keywords: ["github", "code", "repository", "source", "repos"],
  },
  {
    id: "action-linkedin",
    label: "Open LinkedIn",
    description: "Opens LinkedIn profile in a new tab",
    category: "Actions",
    action: openLinkedIn,
    keywords: ["linkedin", "profile", "social", "network", "connect"],
  },
  {
    id: "action-copy-email",
    label: "Copy Email Address",
    description: "Copy devj2311@gmail.com to clipboard",
    category: "Actions",
    action: copyEmail,
    keywords: ["email", "copy", "clipboard", "mail", "address"],
  },
  {
    id: "action-dark-mode",
    label: "Toggle Dark Mode",
    description: "Switch between light and dark theme",
    category: "Actions",
    action: toggleDarkMode,
    keywords: ["dark", "light", "mode", "theme", "toggle", "night"],
  },

  // Diagnostic
  {
    id: "diag-status",
    label: "System Status",
    description: "View real-time interaction diagnostics",
    category: "Diagnostic",
    action: () => {},
    diagnosticView: "status",
    keywords: [
      "system",
      "status",
      "diagnostics",
      "telemetry",
      "stats",
      "scroll",
      "depth",
    ],
  },
  {
    id: "diag-about-dev",
    label: "About Dev",
    description: "A short philosophical statement",
    category: "Diagnostic",
    action: () => {},
    diagnosticView: "about-dev",
    keywords: ["about", "dev", "developer", "philosophy", "who", "bio"],
  },
  {
    id: "diag-philosophy",
    label: "Reveal Philosophy",
    description: "Uncover the design philosophy",
    category: "Diagnostic",
    action: () => {},
    diagnosticView: "philosophy",
    keywords: [
      "reveal",
      "philosophy",
      "design",
      "motion",
      "logic",
      "systems",
    ],
  },
];

// ---- Icons ----

const SearchIcon = () => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <circle cx="11" cy="11" r="8" />
    <line x1="21" y1="21" x2="16.65" y2="16.65" />
  </svg>
);

const ArrowIcon = () => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 14 14"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M1 7H13M9 3L13 7L9 11" />
  </svg>
);

const NavigationIcon = () => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <polygon points="3 11 22 2 13 21 11 13 3 11" />
  </svg>
);

const ActionIcon = () => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
  </svg>
);

const ExpandIcon = () => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <polyline points="15 3 21 3 21 9" />
    <polyline points="9 21 3 21 3 15" />
    <line x1="21" y1="3" x2="14" y2="10" />
    <line x1="3" y1="21" x2="10" y2="14" />
  </svg>
);

const DiagnosticIcon = () => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
    <line x1="3" y1="9" x2="21" y2="9" />
    <line x1="9" y1="21" x2="9" y2="9" />
  </svg>
);

const getCategoryIcon = (category: string) => {
  switch (category) {
    case "Navigation":
      return <NavigationIcon />;
    case "Actions":
      return <ActionIcon />;
    case "Expand":
      return <ExpandIcon />;
    case "Diagnostic":
      return <DiagnosticIcon />;
    default:
      return <NavigationIcon />;
  }
};

/* ============================================================
   COMPONENT
   ============================================================ */

interface CommandPaletteProps {
  setActiveProject?: (index: number | null) => void;
  setIsEducationOpen?: (open: boolean) => void;
}

const CommandPalette = ({ setActiveProject, setIsEducationOpen }: CommandPaletteProps) => {
  // ---- State (simple, no derived indices) ----
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [diagnosticView, setDiagnosticView] = useState<DiagnosticView>(null);
  const [philosophyOpen, setPhilosophyOpen] = useState(false);
  const [interactionState, setInteractionState] = useState<InteractionState>(
    interactionStore.getSnapshot
  );

  // ---- Refs ----
  const backdropRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const diagRef = useRef<HTMLDivElement>(null);
  const philosophyRef = useRef<HTMLDivElement>(null);
  const philosophyPanelRef = useRef<HTMLDivElement>(null);
  const openTlRef = useRef<gsap.core.Timeline | null>(null);
  const closingRef = useRef(false);
  const diagTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // ---- Flat command list ----
  const commands = useMemo(
    () => buildCommands(setActiveProject, setIsEducationOpen),
    [setActiveProject, setIsEducationOpen]
  );

  // ---- Ranked fuzzy search -> flat filtered list ----
  const filtered = useMemo(() => {
    if (!query.trim()) return commands;
    const q = query.toLowerCase().trim();

    const scored: { cmd: Command; score: number }[] = [];
    for (const cmd of commands) {
      const labelLower = cmd.label.toLowerCase();
      const descLower = cmd.description.toLowerCase();

      let score = 0;
      if (labelLower.startsWith(q)) {
        score = 3;
      } else if (labelLower.includes(q)) {
        score = 2;
      } else if (
        descLower.includes(q) ||
        cmd.keywords.some((kw) => kw.includes(q))
      ) {
        score = 1;
      }

      if (score > 0) scored.push({ cmd, score });
    }

    scored.sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return a.cmd.label.localeCompare(b.cmd.label);
    });

    return scored.map((s) => s.cmd);
  }, [query, commands]);

  // Reset selection when filter changes
  useEffect(() => {
    setSelectedIndex(0);
  }, [filtered]);

  // ---- Subscribe to interaction store ----
  useEffect(() => {
    const unsub = interactionStore.subscribe(() => {
      setInteractionState(interactionStore.getSnapshot());
    });
    return unsub;
  }, []);

  // ---- Live refresh for diagnostic "status" ----
  useEffect(() => {
    if (diagnosticView === "status") {
      diagTimerRef.current = setInterval(() => {
        setInteractionState(interactionStore.getSnapshot());
      }, 1000);
    } else {
      if (diagTimerRef.current) {
        clearInterval(diagTimerRef.current);
        diagTimerRef.current = null;
      }
    }
    return () => {
      if (diagTimerRef.current) {
        clearInterval(diagTimerRef.current);
        diagTimerRef.current = null;
      }
    };
  }, [diagnosticView]);

  // ---- Global Cmd+K / Ctrl+K listener ----
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        e.stopPropagation();
        setIsOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handler, true);
    return () => window.removeEventListener("keydown", handler, true);
  }, []);

  // ---- External open trigger via commandBus (FloatingNav button) ----
  useEffect(() => {
    const unsub = commandBus.on("open-command-palette", () => {
      setIsOpen(true);
    });
    return unsub;
  }, []);

  // ---- Open animation ----
  useEffect(() => {
    if (!isOpen) return;

    // Reset state on open
    setQuery("");
    setSelectedIndex(0);
    setDiagnosticView(null);
    closingRef.current = false;

    // Track
    interactionStore.incrementCommandOpen();
    setInteractionState(interactionStore.getSnapshot());

    // Autofocus
    requestAnimationFrame(() => {
      inputRef.current?.focus();
    });

    // GSAP open timeline
    const tl = gsap.timeline();
    openTlRef.current = tl;

    tl.fromTo(
      backdropRef.current,
      { opacity: 0 },
      { opacity: 1, duration: 0.2, ease: "power2.out" },
      0
    );

    tl.fromTo(
      panelRef.current,
      { opacity: 0, y: 20, scale: 0.98 },
      { opacity: 1, y: 0, scale: 1, duration: 0.35, ease: "power3.out" },
      0.05
    );

    return () => {
      tl.kill();
    };
  }, [isOpen]);

  // ---- Close with animation ----
  const animateClose = useCallback(() => {
    if (closingRef.current || !isOpen) return;
    closingRef.current = true;
    if (openTlRef.current) openTlRef.current.kill();

    const tl = gsap.timeline({
      onComplete: () => {
        setIsOpen(false);
        closingRef.current = false;
      },
    });

    tl.to(
      panelRef.current,
      { opacity: 0, y: 12, scale: 0.97, duration: 0.2, ease: "power3.out" },
      0
    );

    tl.to(
      backdropRef.current,
      { opacity: 0, duration: 0.2, ease: "power2.out" },
      0.05
    );
  }, [isOpen]);

  // ---- Execute command — clean + reliable ----
  const executeCommand = useCallback(
    (cmd: Command) => {
      // Diagnostic commands swap the view instead of closing
      if (cmd.diagnosticView) {
        if (cmd.diagnosticView === "philosophy") {
          animateClose();
          setTimeout(() => {
            setPhilosophyOpen(true);
          }, 250);
        } else {
          setDiagnosticView(cmd.diagnosticView);
          requestAnimationFrame(() => {
            if (diagRef.current) {
              gsap.fromTo(
                diagRef.current,
                { opacity: 0, y: 10 },
                { opacity: 1, y: 0, duration: 0.3, ease: "power3.out" }
              );
            }
          });
        }
        return;
      }

      // Expand commands: fire IMMEDIATELY, then close.
      // Overlay mounts + locks scroll before palette unmounts.
      if (cmd.category === "Expand") {
        cmd.action();
        animateClose();
        return;
      }

      // All other commands: close first, fire after short delay
      animateClose();
      setTimeout(() => {
        cmd.action();
      }, 150);
    },
    [animateClose]
  );

  /* ============================================================
     KEYBOARD NAVIGATION — window-level, no wrapping, no circular
     ============================================================ */
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      // Escape — back from diagnostic or close
      if (e.key === "Escape") {
        e.preventDefault();
        if (diagnosticView) {
          setDiagnosticView(null);
          requestAnimationFrame(() => inputRef.current?.focus());
          return;
        }
        animateClose();
        return;
      }

      // Arrow keys and Enter only in command list mode
      if (diagnosticView) return;

      if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIndex((prev) =>
          prev < filtered.length - 1 ? prev + 1 : prev
        );
        return;
      }

      if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIndex((prev) => (prev > 0 ? prev - 1 : prev));
        return;
      }

      if (e.key === "Enter") {
        e.preventDefault();
        if (filtered[selectedIndex]) {
          executeCommand(filtered[selectedIndex]);
        }
        return;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    isOpen,
    selectedIndex,
    filtered,
    diagnosticView,
    animateClose,
    executeCommand,
  ]);

  // ---- Auto-scroll selected item into view (native, no custom math) ----
  useEffect(() => {
    const el = document.getElementById(`cmd-${selectedIndex}`);
    el?.scrollIntoView({ block: "nearest" });
  }, [selectedIndex]);

  // ---- Philosophy modal animation ----
  useEffect(() => {
    if (!philosophyOpen) return;

    const tl = gsap.timeline();

    tl.fromTo(
      philosophyRef.current,
      { opacity: 0 },
      { opacity: 1, duration: 0.3, ease: "power2.out" },
      0
    );

    tl.fromTo(
      philosophyPanelRef.current,
      { opacity: 0, y: 16, scale: 0.96 },
      { opacity: 1, y: 0, scale: 1, duration: 0.4, ease: "power3.out" },
      0.1
    );

    return () => {
      tl.kill();
    };
  }, [philosophyOpen]);

  const closePhilosophy = useCallback(() => {
    const tl = gsap.timeline({
      onComplete: () => setPhilosophyOpen(false),
    });

    tl.to(
      philosophyPanelRef.current,
      { opacity: 0, y: 10, scale: 0.97, duration: 0.2, ease: "power3.out" },
      0
    );
    tl.to(
      philosophyRef.current,
      { opacity: 0, duration: 0.2, ease: "power2.out" },
      0.05
    );
  }, []);

  // ---- Philosophy escape key ----
  useEffect(() => {
    if (!philosophyOpen) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closePhilosophy();
      }
    };
    window.addEventListener("keydown", handler, true);
    return () => window.removeEventListener("keydown", handler, true);
  }, [philosophyOpen, closePhilosophy]);

  // ---- Computed values for diagnostics ----
  const stabilityIndex = interactionStore.getStabilityIndex();
  const sessionTime = interactionStore.formatTime();

  /* ============================================================
     RENDER
     ============================================================ */
  return (
    <>
      {/* ============================================================
          PHILOSOPHY MODAL — fullscreen centered overlay
          ============================================================ */}
      {philosophyOpen && (
        <div
          ref={philosophyRef}
          className="fixed inset-0 z-[210] flex items-center justify-center px-6"
          onClick={closePhilosophy}
        >
          <div
            className="absolute inset-0"
            style={{
              background: "var(--dm-overlay-backdrop)",
              backdropFilter: "blur(16px)",
              WebkitBackdropFilter: "blur(16px)",
            }}
          />
          <div
            ref={philosophyPanelRef}
            className="relative will-change-transform text-center px-10 py-12"
            style={{
              maxWidth: 520,
              borderRadius: 20,
              background: "var(--dm-surface-glass-strong)",
              backdropFilter: "blur(24px)",
              WebkitBackdropFilter: "blur(24px)",
              border: "1px solid var(--dm-border-glass)",
              boxShadow:
                "0 32px 80px rgba(0, 0, 0, 0.15), inset 0 1px 0 var(--dm-border-glass)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <p
              className="font-display text-[10px] uppercase tracking-[0.25em] font-medium mb-5"
              style={{ color: "hsl(var(--peach))" }}
            >
              Philosophy
            </p>
            <p
              className="font-body text-lg leading-relaxed"
              style={{
                color: "var(--dm-text-primary)",
                fontStyle: "italic",
                letterSpacing: "0.01em",
              }}
            >
              &ldquo;Systems are conversations between logic and
              motion.&rdquo;
            </p>
            <div className="mt-6">
              <span
                className="font-body text-[10px]"
                style={{ color: "var(--dm-text-muted)" }}
              >
                ESC to close
              </span>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================
          COMMAND PALETTE — main panel
          ============================================================ */}
      {isOpen && (
        <div
          className="fixed inset-0 z-[200] flex items-start justify-center pt-[15vh] md:pt-[18vh] px-4"
          role="dialog"
          aria-modal="true"
          aria-label="Command palette"
        >
          {/* Backdrop */}
          <div
            ref={backdropRef}
            className="absolute inset-0"
            style={{
              background: "var(--dm-overlay-light)",
              backdropFilter: "blur(12px)",
              WebkitBackdropFilter: "blur(12px)",
            }}
            onClick={animateClose}
          />

          {/* Panel */}
          <div
            ref={panelRef}
            className="relative w-full will-change-transform"
            style={{
              maxWidth: 640,
              borderRadius: 20,
              background: "var(--dm-surface-glass-mid)",
              backdropFilter: "blur(20px)",
              WebkitBackdropFilter: "blur(20px)",
              border: "1px solid var(--dm-border-glass)",
              boxShadow:
                "0 24px 80px rgba(0, 0, 0, 0.12), 0 8px 32px rgba(0, 0, 0, 0.06), inset 0 1px 0 var(--dm-border-glass)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* ---- Input area ---- */}
            <div
              className="flex items-center gap-3 px-5 py-4"
              style={{
                borderBottom: "1px solid var(--dm-border-subtle)",
              }}
            >
              <span
                style={{ color: "var(--dm-text-muted)", flexShrink: 0 }}
              >
                <SearchIcon />
              </span>
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  if (diagnosticView) setDiagnosticView(null);
                }}
                placeholder={
                  diagnosticView
                    ? "ESC to return to commands\u2026"
                    : "Enter command or search\u2026"
                }
                className="flex-1 bg-transparent outline-none font-body"
                style={{
                  fontSize: "1rem",
                  lineHeight: 1.5,
                  color: "var(--dm-text-primary)",
                  letterSpacing: "0.005em",
                }}
                autoComplete="off"
                spellCheck={false}
              />
              <kbd
                className="hidden sm:inline-flex items-center px-2 py-0.5 rounded font-mono text-[10px]"
                style={{
                  background: "var(--dm-kbd-bg)",
                  color: "var(--dm-kbd-text)",
                  border: "1px solid var(--dm-kbd-border)",
                }}
              >
                ESC
              </kbd>
            </div>

            {/* ---- Content area: diagnostics OR flat command list ---- */}
            {diagnosticView === "status" ? (
              /* ---- SYSTEM STATUS PANEL ---- */
              <div
                ref={diagRef}
                className="px-6 py-6 will-change-transform"
                style={{ minHeight: 220 }}
              >
                <p
                  className="font-display text-[10px] uppercase tracking-[0.25em] font-medium mb-4"
                  style={{ color: "hsl(var(--peach))" }}
                >
                  System Status
                </p>
                <div
                  className="space-y-2.5"
                  style={{
                    borderTop: "1px solid var(--dm-border-subtle)",
                    paddingTop: 16,
                  }}
                >
                  {[
                    {
                      label: "Scroll Depth",
                      value: `${interactionState.scrollDepth}%`,
                    },
                    {
                      label: "Projects Inspected",
                      value: String(interactionState.projectsExpanded),
                    },
                    {
                      label: "Command Invocations",
                      value: String(interactionState.commandOpenCount),
                    },
                    { label: "Session Duration", value: sessionTime },
                    { label: "Stability Index", value: stabilityIndex },
                    {
                      label: "Theme Mode",
                      value: interactionState.darkMode ? "DARK" : "LIGHT",
                    },
                  ].map(({ label, value }) => (
                    <div
                      key={label}
                      className="flex items-center justify-between"
                    >
                      <span
                        className="font-body text-[13px]"
                        style={{ color: "var(--dm-text-muted)" }}
                      >
                        {label}
                      </span>
                      <span
                        className="font-mono text-[13px] font-medium"
                        style={{
                          color: "var(--dm-text-primary)",
                          letterSpacing: "0.04em",
                        }}
                      >
                        {value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ) : diagnosticView === "about-dev" ? (
              /* ---- ABOUT DEV PANEL ---- */
              <div
                ref={diagRef}
                className="px-6 py-8 will-change-transform"
                style={{ minHeight: 160 }}
              >
                <p
                  className="font-display text-[10px] uppercase tracking-[0.25em] font-medium mb-5"
                  style={{ color: "hsl(var(--peach))" }}
                >
                  About Dev
                </p>
                <p
                  className="font-body text-[15px] leading-relaxed"
                  style={{
                    color: "var(--dm-text-primary)",
                    fontStyle: "italic",
                    letterSpacing: "0.01em",
                    maxWidth: 480,
                  }}
                >
                  &ldquo;Dev engineers interactive systems where motion
                  reinforces structure and behavior is
                  intentional.&rdquo;
                </p>
              </div>
            ) : (
              /* ---- FLAT COMMAND LIST (no grouping, no virtual index) ---- */
              <div
                ref={listRef}
                className="overflow-y-auto py-2"
                style={{ maxHeight: 420 }}
              >
                {filtered.length === 0 ? (
                  <div className="px-5 py-8 text-center">
                    <p
                      className="font-body text-sm"
                      style={{ color: "var(--dm-text-muted)" }}
                    >
                      No commands found
                    </p>
                  </div>
                ) : (
                  filtered.map((cmd, index) => {
                    const isSelected = index === selectedIndex;

                    return (
                      <button
                        key={cmd.id}
                        id={`cmd-${index}`}
                        className="w-full flex items-center gap-3 px-5 py-2.5 text-left transition-colors"
                        style={{
                          background: isSelected
                            ? "hsla(14, 100%, 83%, 0.15)"
                            : "transparent",
                          borderRadius: 0,
                        }}
                        onClick={() => executeCommand(cmd)}
                      >
                        {/* Category icon */}
                        <span
                          style={{
                            color: isSelected
                              ? "hsl(var(--peach))"
                              : "var(--dm-text-muted)",
                            flexShrink: 0,
                          }}
                        >
                          {getCategoryIcon(cmd.category)}
                        </span>

                        {/* Label + description */}
                        <div className="flex-1 min-w-0">
                          <p
                            className="font-body text-sm font-medium truncate"
                            style={{
                              color: isSelected
                                ? "var(--dm-text-primary)"
                                : "var(--dm-text-secondary)",
                            }}
                          >
                            {cmd.label}
                          </p>
                          <p
                            className="font-body text-[11px] truncate mt-0.5"
                            style={{
                              color: isSelected
                                ? "var(--dm-text-muted)"
                                : "var(--dm-kbd-text)",
                            }}
                          >
                            {cmd.description}
                          </p>
                        </div>

                        {/* Arrow hint on selected */}
                        {isSelected && (
                          <span
                            style={{
                              color: "hsl(var(--peach))",
                              flexShrink: 0,
                            }}
                          >
                            <ArrowIcon />
                          </span>
                        )}
                      </button>
                    );
                  })
                )}
              </div>
            )}

            {/* ---- Footer hints ---- */}
            <div
              className="flex items-center justify-between px-5 py-2.5"
              style={{
                borderTop: "1px solid var(--dm-border-subtle)",
              }}
            >
              <div className="flex items-center gap-3">
                {diagnosticView ? (
                  <span className="flex items-center gap-1">
                    <kbd
                      className="inline-flex items-center justify-center h-5 px-1.5 rounded font-mono text-[9px]"
                      style={{
                        background: "var(--dm-kbd-bg)",
                        color: "var(--dm-kbd-text)",
                        border: "1px solid var(--dm-kbd-border)",
                      }}
                    >
                      ESC
                    </kbd>
                    <span
                      className="font-body text-[10px] ml-1"
                      style={{ color: "var(--dm-text-muted)" }}
                    >
                      Back
                    </span>
                  </span>
                ) : (
                  <>
                    <span className="flex items-center gap-1">
                      <kbd
                        className="inline-flex items-center justify-center w-5 h-5 rounded font-mono text-[9px]"
                        style={{
                          background: "var(--dm-kbd-bg)",
                          color: "var(--dm-kbd-text)",
                          border: "1px solid var(--dm-kbd-border)",
                        }}
                      >
                        ↑
                      </kbd>
                      <kbd
                        className="inline-flex items-center justify-center w-5 h-5 rounded font-mono text-[9px]"
                        style={{
                          background: "var(--dm-kbd-bg)",
                          color: "var(--dm-kbd-text)",
                          border: "1px solid var(--dm-kbd-border)",
                        }}
                      >
                        ↓
                      </kbd>
                      <span
                        className="font-body text-[10px] ml-1"
                        style={{ color: "var(--dm-text-muted)" }}
                      >
                        Navigate
                      </span>
                    </span>

                    <span className="flex items-center gap-1">
                      <kbd
                        className="inline-flex items-center justify-center h-5 px-1.5 rounded font-mono text-[9px]"
                        style={{
                          background: "var(--dm-kbd-bg)",
                          color: "var(--dm-kbd-text)",
                          border: "1px solid var(--dm-kbd-border)",
                        }}
                      >
                        ↵
                      </kbd>
                      <span
                        className="font-body text-[10px] ml-1"
                        style={{ color: "var(--dm-text-muted)" }}
                      >
                        Execute
                      </span>
                    </span>
                  </>
                )}
              </div>

              <span
                className="font-body text-[10px]"
                style={{ color: "var(--dm-kbd-text)" }}
              >
                ⌘K to toggle
              </span>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default CommandPalette;
