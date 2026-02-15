import { useEffect, useRef, useState, useCallback } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { EASE } from "@/lib/tokens";
import { structuredModeStore } from "@/hooks/useStructuredMode";
import { commandBus } from "@/lib/commandBus";

gsap.registerPlugin(ScrollTrigger);

// ============================================================
//  NAVIGATION RAIL — Right-side minimal vertical icon dock
//
//  Desktop: fixed right rail, vertically centered
//  Mobile (<768px): bottom floating dock, centered horizontal
//
//  Visibility:
//    - Hidden during boot / hero initial
//    - Fades in after first scroll (500ms)
//    - Hidden during System Structured Mode
//    - Reappears when exiting Structured Mode
//
//  Interaction:
//    - Hover: scale 1.12, opacity 1, left tooltip, peach glow
//    - Active section: full opacity, warm indicator line, glow pulse
//    - Click: Lenis smooth scroll to section
//
//  Animation discipline: transform + opacity only, power3.out
// ============================================================

interface NavItem {
  id: string;
  label: string;
  href: string;
  icon: React.ReactNode;
}

// ---- SVG Icons (24px, stroke-based, warm neutral) ----
const SystemIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="3" />
    <circle cx="5" cy="6" r="2" />
    <circle cx="19" cy="6" r="2" />
    <circle cx="5" cy="18" r="2" />
    <circle cx="19" cy="18" r="2" />
    <line x1="9.5" y1="10.5" x2="6.5" y2="7.5" />
    <line x1="14.5" y1="10.5" x2="17.5" y2="7.5" />
    <line x1="9.5" y1="13.5" x2="6.5" y2="16.5" />
    <line x1="14.5" y1="13.5" x2="17.5" y2="16.5" />
  </svg>
);

const ProjectsIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="7" height="7" rx="1.5" />
    <rect x="14" y="3" width="7" height="7" rx="1.5" />
    <rect x="3" y="14" width="7" height="7" rx="1.5" />
    <rect x="14" y="14" width="7" height="7" rx="1.5" />
  </svg>
);

const TechIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 2L2 7l10 5 10-5-10-5z" />
    <path d="M2 17l10 5 10-5" />
    <path d="M2 12l10 5 10-5" />
  </svg>
);

const ContactIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />
  </svg>
);

const CommandIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 3a3 3 0 00-3 3v12a3 3 0 003 3 3 3 0 003-3 3 3 0 00-3-3H6a3 3 0 00-3 3 3 3 0 003 3 3 3 0 003-3V6a3 3 0 00-3-3 3 3 0 00-3 3 3 3 0 003 3h12a3 3 0 003-3 3 3 0 00-3-3z" />
  </svg>
);

// Sun icon for light mode
const SunIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="5" />
    <line x1="12" y1="1" x2="12" y2="3" />
    <line x1="12" y1="21" x2="12" y2="23" />
    <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
    <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
    <line x1="1" y1="12" x2="3" y2="12" />
    <line x1="21" y1="12" x2="23" y2="12" />
    <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
    <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
  </svg>
);

// Moon icon for dark mode
const MoonIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" />
  </svg>
);

// ---- Theme toggle helper ----
const toggleTheme = () => {
  const html = document.documentElement;
  const isDark = html.getAttribute("data-theme") !== "dark";
  html.setAttribute("data-theme", isDark ? "dark" : "light");
  localStorage.setItem("theme", isDark ? "dark" : "light");

  // Atmospheric flash overlay
  document.body.classList.add("theme-flash");
  setTimeout(() => document.body.classList.remove("theme-flash"), 300);
};

const NAV_ITEMS: NavItem[] = [
  { id: "about", label: "System", href: "#about", icon: <SystemIcon /> },
  { id: "projects", label: "Projects", href: "#projects", icon: <ProjectsIcon /> },
  { id: "dependencies", label: "Tech", href: "#dependencies", icon: <TechIcon /> },
  { id: "contact", label: "Contact", href: "#contact", icon: <ContactIcon /> },
];

const FloatingNav = () => {
  const railRef = useRef<HTMLElement>(null);
  const [activeSection, setActiveSection] = useState("");
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);
  const [isDark, setIsDark] = useState(
    () => document.documentElement.getAttribute("data-theme") === "dark"
  );
  const isVisible = useRef(false);
  const isHiddenByStructured = useRef(false);
  const glowTimers = useRef<Map<string, ReturnType<typeof setInterval>>>(new Map());

  // ---- Scroll-based visibility + section tracking ----
  useEffect(() => {
    const triggers: ScrollTrigger[] = [];

    // Rail visibility — fade in after first scroll
    triggers.push(
      ScrollTrigger.create({
        trigger: document.body,
        start: "top -200",
        onUpdate: (self) => {
          const shouldShow = self.progress > 0;
          if (shouldShow !== isVisible.current) {
            isVisible.current = shouldShow;
            if (railRef.current && !isHiddenByStructured.current) {
              gsap.to(railRef.current, {
                opacity: shouldShow ? 1 : 0,
                duration: 0.5,
                ease: EASE.entrance.gsap,
                overwrite: true,
              });
            }
          }
        },
      })
    );

    // Section tracking
    const sectionIds = ["#about", "#projects", "#dependencies", "#contact"];
    sectionIds.forEach((id) => {
      const el = document.querySelector(id);
      if (!el) return;
      triggers.push(
        ScrollTrigger.create({
          trigger: el,
          start: "top center",
          end: "bottom center",
          onEnter: () => setActiveSection(id),
          onEnterBack: () => setActiveSection(id),
        })
      );
    });

    return () => triggers.forEach((t) => t.kill());
  }, []);

  // ---- Structured mode subscription ----
  useEffect(() => {
    const unsub = structuredModeStore.subscribe((active) => {
      isHiddenByStructured.current = active;
      if (railRef.current) {
        gsap.to(railRef.current, {
          opacity: active ? 0 : isVisible.current ? 1 : 0,
          duration: 0.5,
          ease: EASE.entrance.gsap,
          overwrite: true,
          onComplete: () => {
            if (railRef.current) {
              railRef.current.style.pointerEvents = active ? "none" : "auto";
            }
          },
        });
      }
    });
    return unsub;
  }, []);

  // ---- Sync isDark state with data-theme attribute (for external toggles) ----
  useEffect(() => {
    const observer = new MutationObserver(() => {
      setIsDark(document.documentElement.getAttribute("data-theme") === "dark");
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
    return () => observer.disconnect();
  }, []);

  // ---- Glow pulse for active section (every 6s) ----
  useEffect(() => {
    // Clear old timers
    glowTimers.current.forEach((timer) => clearInterval(timer));
    glowTimers.current.clear();

    if (!activeSection) return;

    const itemId = activeSection.replace("#", "");
    const timer = setInterval(() => {
      const el = document.querySelector(`[data-nav-icon="${itemId}"]`);
      if (el) {
        gsap.fromTo(
          el,
          { boxShadow: "var(--dm-nav-glow-zero)" },
          {
            boxShadow: "var(--dm-nav-glow)",
            duration: 0.8,
            ease: EASE.entrance.gsap,
            yoyo: true,
            repeat: 1,
          }
        );
      }
    }, 6000);

    glowTimers.current.set(itemId, timer);

    return () => {
      glowTimers.current.forEach((t) => clearInterval(t));
      glowTimers.current.clear();
    };
  }, [activeSection]);

  const handleClick = useCallback((e: React.MouseEvent, href: string) => {
    e.preventDefault();
    const el = document.querySelector(href);
    if (!el) return;

    // Use native smooth scroll (Lenis intercepts this)
    el.scrollIntoView({ behavior: "smooth" });
  }, []);

  const openCommandCenter = useCallback(() => {
    commandBus.emit("open-command-palette");
  }, []);

  const handleThemeToggle = useCallback(() => {
    toggleTheme();
  }, []);

  const isCmdHovered = hoveredItem === "command-center";
  const isThemeHovered = hoveredItem === "theme-toggle";

  return (
    <nav
      ref={railRef}
      className="fixed z-50"
      style={{ opacity: 0, pointerEvents: "auto" }}
    >
      {/* Desktop: right-side vertical rail */}
      <div
        className="hidden md:flex flex-col items-center gap-[18px] fixed"
        style={{
          right: 28,
          top: "50%",
          transform: "translateY(-50%)",
          width: 56,
          padding: 12,
          borderRadius: 28,
          background: "var(--dm-surface-glass)",
          backdropFilter: "blur(16px)",
          WebkitBackdropFilter: "blur(16px)",
          border: "1px solid var(--dm-border-glass)",
          boxShadow: `0 8px 30px var(--dm-shadow-warm)`,
          overflow: "hidden",
        }}
      >
        {/* Subtle highlight line at top — adds separation in dark mode */}
        <div
          className="absolute top-0 left-[15%] right-[15%] h-px"
          style={{
            background: isDark
              ? "linear-gradient(90deg, transparent, rgba(255,255,255,0.08), transparent)"
              : "transparent",
            transition: "background 0.3s cubic-bezier(0.22, 1, 0.36, 1)",
          }}
        />
        {NAV_ITEMS.map((item) => {
          const isActive = activeSection === item.href;
          const isHovered = hoveredItem === item.id;

          return (
            <div key={item.id} className="relative">
              {/* Active indicator line */}
              <div
                className="absolute -left-[10px] top-1/2 -translate-y-1/2 w-[3px] rounded-full"
                style={{
                  height: isActive ? 20 : 0,
                  background: "hsl(var(--peach))",
                  opacity: isActive ? 1 : 0,
                  transition: "height 0.5s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.5s cubic-bezier(0.22, 1, 0.36, 1)",
                }}
              />

              {/* Tooltip — appears left of rail on hover */}
              <div
                className="absolute right-full mr-3 top-1/2 -translate-y-1/2 whitespace-nowrap"
                style={{
                  opacity: isHovered ? 1 : 0,
                  transform: isHovered
                    ? "translateX(0) translateY(-50%)"
                    : "translateX(6px) translateY(-50%)",
                  transition: "opacity 0.2s cubic-bezier(0.22, 1, 0.36, 1), transform 0.2s cubic-bezier(0.22, 1, 0.36, 1)",
                  pointerEvents: "none",
                }}
              >
                <span
                  className="px-3 py-1.5 rounded-full font-body text-xs font-medium"
                  style={{
                    background: "var(--dm-nav-tooltip-bg)",
                    backdropFilter: "blur(12px)",
                    WebkitBackdropFilter: "blur(12px)",
                    color: "var(--dm-nav-tooltip-text)",
                    border: "1px solid var(--dm-border-glass)",
                  }}
                >
                  {item.label}
                </span>
              </div>

              {/* Icon button */}
              <a
                href={item.href}
                data-nav-icon={item.id}
                onClick={(e) => handleClick(e, item.href)}
                onMouseEnter={() => setHoveredItem(item.id)}
                onMouseLeave={() => setHoveredItem(null)}
                className="flex items-center justify-center w-8 h-8 rounded-full transition-all"
                style={{
                  color: isActive ? "var(--dm-nav-active)" : "var(--dm-nav-inactive)",
                  opacity: isActive ? 1 : isHovered ? 1 : 0.6,
                  transform: isHovered ? "scale(1.12)" : "scale(1)",
                  background: isHovered
                    ? "hsla(14, 100%, 83%, 0.12)"
                    : "transparent",
                  transitionProperty: "transform, opacity, background, color",
                  transitionDuration: "0.3s",
                  transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
                }}
              >
                {item.icon}
              </a>
            </div>
          );
        })}

        {/* Divider */}
        <div
          style={{
            width: 20,
            height: 1,
            background: "var(--dm-dep-separator)",
            borderRadius: 1,
          }}
        />

        {/* Theme toggle — minimal sliding pill */}
        <div className="relative">
          {/* Tooltip */}
          <div
            className="absolute right-full mr-3 top-1/2 -translate-y-1/2 whitespace-nowrap"
            style={{
              opacity: isThemeHovered ? 1 : 0,
              transform: isThemeHovered
                ? "translateX(0) translateY(-50%)"
                : "translateX(6px) translateY(-50%)",
              transition: "opacity 0.2s cubic-bezier(0.22, 1, 0.36, 1), transform 0.2s cubic-bezier(0.22, 1, 0.36, 1)",
              pointerEvents: "none",
            }}
          >
            <span
              className="px-3 py-1.5 rounded-full font-body text-xs font-medium"
              style={{
                background: "var(--dm-nav-tooltip-bg)",
                backdropFilter: "blur(12px)",
                WebkitBackdropFilter: "blur(12px)",
                color: "var(--dm-nav-tooltip-text)",
                border: "1px solid var(--dm-border-glass)",
              }}
            >
              {isDark ? "Light Mode" : "Dark Mode"}
            </span>
          </div>

          <button
            onClick={handleThemeToggle}
            onMouseEnter={() => setHoveredItem("theme-toggle")}
            onMouseLeave={() => setHoveredItem(null)}
            className="flex items-center justify-center rounded-full"
            style={{
              width: 32,
              height: 18,
              padding: 2,
              background: "var(--dm-toggle-track-bg)",
              border: `1px solid var(--dm-toggle-track-border)`,
              cursor: "pointer",
              position: "relative",
              transitionProperty: "background-color, border-color",
              transitionDuration: "0.3s",
              transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
            }}
            aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
          >
            {/* Track knob */}
            <div
              style={{
                position: "absolute",
                top: 2,
                left: isDark ? 15 : 2,
                width: 12,
                height: 12,
                borderRadius: "50%",
                background: "var(--dm-toggle-knob-bg)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transition: "left 0.3s cubic-bezier(0.22, 1, 0.36, 1), background-color 0.3s cubic-bezier(0.22, 1, 0.36, 1)",
                boxShadow: "var(--dm-toggle-knob-shadow)",
              }}
            >
              <div style={{
                color: "var(--dm-toggle-knob-icon)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transition: "color 0.3s cubic-bezier(0.22, 1, 0.36, 1)",
              }}>
                {isDark ? <MoonIcon /> : <SunIcon />}
              </div>
            </div>
          </button>
        </div>

        {/* Command Center button */}
        <div className="relative">
          {/* Tooltip */}
          <div
            className="absolute right-full mr-3 top-1/2 -translate-y-1/2 whitespace-nowrap"
            style={{
              opacity: isCmdHovered ? 1 : 0,
              transform: isCmdHovered
                ? "translateX(0) translateY(-50%)"
                : "translateX(6px) translateY(-50%)",
              transition: "opacity 0.2s cubic-bezier(0.22, 1, 0.36, 1), transform 0.2s cubic-bezier(0.22, 1, 0.36, 1)",
              pointerEvents: "none",
            }}
          >
            <span
              className="px-3 py-1.5 rounded-full font-body text-xs font-medium"
              style={{
                background: "var(--dm-nav-tooltip-bg)",
                backdropFilter: "blur(12px)",
                WebkitBackdropFilter: "blur(12px)",
                color: "var(--dm-nav-tooltip-text)",
                border: "1px solid var(--dm-border-glass)",
              }}
            >
              Command Center
            </span>
          </div>

          <button
            onClick={openCommandCenter}
            onMouseEnter={() => setHoveredItem("command-center")}
            onMouseLeave={() => setHoveredItem(null)}
            className="flex items-center justify-center w-8 h-8 rounded-full transition-all"
            style={{
              color: isCmdHovered ? "var(--dm-nav-active)" : "var(--dm-nav-inactive)",
              opacity: isCmdHovered ? 1 : 0.6,
              transform: isCmdHovered ? "scale(1.12)" : "scale(1)",
              background: isCmdHovered
                ? "hsla(14, 100%, 83%, 0.12)"
                : "transparent",
              transitionProperty: "transform, opacity, background, color",
              transitionDuration: "0.3s",
              transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
            }}
            aria-label="Open Command Center (⌘K)"
          >
            <CommandIcon />
          </button>
        </div>
      </div>

      {/* Mobile: bottom floating dock */}
      <div
        className="flex md:hidden items-center justify-center gap-5 fixed"
        style={{
          bottom: 20,
          left: "50%",
          transform: "translateX(-50%)",
          padding: "10px 20px",
          borderRadius: 28,
          background: "var(--dm-surface-glass)",
          backdropFilter: "blur(16px)",
          WebkitBackdropFilter: "blur(16px)",
          border: "1px solid var(--dm-border-glass)",
          boxShadow: `0 8px 30px var(--dm-shadow-warm)`,
        }}
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activeSection === item.href;

          return (
            <a
              key={item.id}
              href={item.href}
              data-nav-icon={`${item.id}-mobile`}
              onClick={(e) => handleClick(e, item.href)}
              className="relative flex items-center justify-center w-9 h-9 rounded-full transition-all"
              style={{
                color: isActive ? "var(--dm-nav-active)" : "var(--dm-nav-inactive)",
                opacity: isActive ? 1 : 0.55,
                transform: isActive ? "scale(1.08)" : "scale(1)",
                transitionProperty: "transform, opacity, color",
                transitionDuration: "0.3s",
                transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
              }}
            >
              {item.icon}
              {/* Active dot indicator */}
              <div
                className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full"
                style={{
                  background: "hsl(var(--peach))",
                  opacity: isActive ? 1 : 0,
                  transform: isActive ? "scale(1)" : "scale(0)",
                  transition: "opacity 0.3s, transform 0.3s cubic-bezier(0.22, 1, 0.36, 1)",
                }}
              />
            </a>
          );
        })}

        {/* Theme toggle — mobile */}
        <button
          onClick={handleThemeToggle}
          className="relative flex items-center justify-center w-9 h-9 rounded-full"
          style={{
            color: isDark ? "var(--dm-nav-active)" : "var(--dm-nav-inactive)",
            opacity: 0.7,
            transitionProperty: "color, opacity",
            transitionDuration: "0.3s",
            transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
          }}
          aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
        >
          {isDark ? <MoonIcon /> : <SunIcon />}
        </button>

        {/* Command Center — mobile */}
        <button
          onClick={openCommandCenter}
          className="relative flex items-center justify-center w-9 h-9 rounded-full transition-all"
          style={{
            color: "var(--dm-nav-inactive)",
            opacity: 0.55,
            transitionProperty: "transform, opacity, color",
            transitionDuration: "0.3s",
            transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
          }}
          aria-label="Open Command Center"
        >
          <CommandIcon />
        </button>
      </div>
    </nav>
  );
};

export default FloatingNav;
