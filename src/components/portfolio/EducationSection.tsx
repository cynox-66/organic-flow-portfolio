import { useEffect, useRef, useCallback } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { TYPE, EASE, ENTRANCE } from "@/lib/tokens";

gsap.registerPlugin(ScrollTrigger);

// ============================================================
//  SECTION — EDUCATION / ACADEMIC FORMATION
//
//  Architecture:
//    Collapsed: Minimal institutional card with scroll entrance.
//    Expanded:  Dark overlay panel (identical animation system
//               to ProjectsSection OverlayPanel).
//
//  Overlay animation (Phase 3 spec):
//    Open:  power2.out (backdrop) → expo.out (panel) →
//           power3.out (content stagger) → opacity (image)
//    Close: reverse order, 0.5–0.6s total
//    Transform + opacity ONLY. Kill timeline on unmount.
//
//  Visual:
//    Dark system theme (#0D0D11 base, #15151A panel)
//    Real campus image from /public/education.webp
//    Tinted overlay for readability
//    No sliders, galleries, or auto-rotating elements
// ============================================================

// ---- Icons ----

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

const ChevronIcon = () => (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
    <path
      d="M5 3L9 7L5 11"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

// ---- Education data ----

const EDUCATION = {
  institution: "Vedam School of Technology",
  degree: "B.Tech — Computer Science & Engineering (AI)",
  partner: "Ajeenkya Dy Patil University",
  status: "First Year",
  focusAreas: "Intelligent Systems, Applied AI, Systems Architecture",
  accent: "hsl(38, 55%, 62%)", // Muted institutional gold
  image: "/education.webp",
  description: [
    "I am currently pursuing a Bachelor of Technology in Computer Science & Engineering (Artificial Intelligence) at Vedam School of Technology, operating in academic partnership with Ajeenkya Dy Patil University.",
    "Studying within a modern, emerging academic ecosystem provides the flexibility to experiment, build, and ship systems beyond rigid institutional constraints. The environment encourages interdisciplinary exposure, hands-on engineering, and real-world problem engagement rather than purely theoretical output.",
    "My academic focus centers on intelligent systems, decision architecture, and applied AI. The program serves as structured infrastructure — while my primary growth comes from independently engineering complex systems outside the classroom.",
    "The institution forms the foundation. The systems I build define the trajectory.",
  ],
  details: [
    { label: "Degree", value: "B.Tech CSE (AI)" },
    { label: "Status", value: "First Year" },
    { label: "Academic Partner", value: "Ajeenkya Dy Patil University" },
    { label: "Focus Areas", value: "Intelligent Systems, Applied AI, Systems Architecture" },
  ],
};

// ============================================================
//  EDUCATION OVERLAY PANEL
//  Identical animation architecture to ProjectsSection overlay
// ============================================================

const EducationOverlay = ({ onClose }: { onClose: () => void }) => {
  const panelRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const leftColRef = useRef<HTMLDivElement>(null);
  const imgColRef = useRef<HTMLDivElement>(null);
  const openTlRef = useRef<gsap.core.Timeline | null>(null);
  const closingRef = useRef(false);

  // ---- OPEN TIMELINE (Phase 3 spec) ----
  useEffect(() => {
    const tl = gsap.timeline();
    openTlRef.current = tl;

    // 1. Backdrop fade in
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

    // 3. Left column content stagger
    const leftItems = leftColRef.current?.children;
    if (leftItems && leftItems.length > 0) {
      tl.from(
        leftItems,
        { opacity: 0, y: 24, stagger: 0.08, duration: 0.4, ease: "power3.out" },
        "-=0.2"
      );
    }

    // 4. Image column fade in (opacity only)
    if (imgColRef.current) {
      tl.from(
        imgColRef.current,
        { opacity: 0, duration: 0.5, ease: "power3.out" },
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
    if (imgColRef.current) {
      tl.to(
        imgColRef.current,
        { opacity: 0, duration: 0.25, ease: "power3.out" },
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
                    color: EDUCATION.accent,
                    border: `1px solid ${EDUCATION.accent}30`,
                    background: `${EDUCATION.accent}0a`,
                  }}
                >
                  Academic
                </span>
              </div>

              {/* Accent bar */}
              <div
                className="w-10 h-1 rounded-full mt-5 mb-5"
                style={{ background: EDUCATION.accent }}
              />

              {/* Title */}
              <h3
                className="font-display font-bold mb-2"
                style={{
                  fontSize: TYPE.h2.fontSize,
                  lineHeight: TYPE.h2.lineHeight,
                  letterSpacing: TYPE.h2.letterSpacing,
                  color: "#FFFFFF",
                }}
              >
                {EDUCATION.institution}
              </h3>

              {/* Degree */}
              <p
                className="font-display font-medium mb-2"
                style={{
                  fontSize: TYPE.subtitle.fontSize,
                  lineHeight: TYPE.subtitle.lineHeight,
                  color: "rgba(255, 255, 255, 0.85)",
                }}
              >
                {EDUCATION.degree}
              </p>

              {/* Partner subline */}
              <p
                className="font-body text-sm mb-8"
                style={{ color: "rgba(255, 255, 255, 0.45)" }}
              >
                Academic Partnership with {EDUCATION.partner}
              </p>

              {/* Description paragraphs */}
              <div className="space-y-4 mb-8">
                {EDUCATION.description.map((para, i) => (
                  <p
                    key={i}
                    className="font-body text-sm leading-relaxed"
                    style={{ color: "rgba(255, 255, 255, 0.65)" }}
                  >
                    {para}
                  </p>
                ))}
              </div>

              {/* Separator */}
              <div
                className="mb-6"
                style={{
                  height: 1,
                  background:
                    "linear-gradient(90deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0.04) 100%)",
                }}
              />

              {/* Detail grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4">
                {EDUCATION.details.map((d) => (
                  <div key={d.label}>
                    <p
                      className="font-display text-[10px] uppercase tracking-[0.2em] mb-1"
                      style={{ color: "rgba(255, 255, 255, 0.35)" }}
                    >
                      {d.label}
                    </p>
                    <p
                      className="font-body text-sm"
                      style={{ color: "rgba(255, 255, 255, 0.75)" }}
                    >
                      {d.value}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* ---- RIGHT COLUMN — Campus Image ---- */}
            <div
              ref={imgColRef}
              className="relative will-change-transform overflow-hidden"
              style={{
                borderLeft: "1px solid rgba(255, 255, 255, 0.04)",
                minHeight: 320,
              }}
            >
              {/* Image */}
              <img
                src={EDUCATION.image}
                alt="Vedam School of Technology campus"
                className="absolute inset-0 w-full h-full object-cover"
                loading="lazy"
              />

              {/* Dark tinted overlay */}
              <div
                className="absolute inset-0"
                style={{ background: "rgba(10, 10, 10, 0.55)" }}
              />

              {/* Gradient fade bottom */}
              <div
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(to bottom, transparent 0%, rgba(0, 0, 0, 0.6) 100%)",
                }}
              />

              {/* Subtle glass blur */}
              <div
                className="absolute inset-0"
                style={{
                  backdropFilter: "blur(3px)",
                  WebkitBackdropFilter: "blur(3px)",
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================
//  MAIN SECTION COMPONENT — Collapsed Card
// ============================================================

interface EducationSectionProps {
  isEducationOpen: boolean;
  setIsEducationOpen: (open: boolean) => void;
}

const EducationSection = ({ isEducationOpen, setIsEducationOpen }: EducationSectionProps) => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  // ---- Scroll entrance animation ----
  useEffect(() => {
    const ctx = gsap.context(() => {
      if (cardRef.current) {
        gsap.fromTo(
          cardRef.current,
          { y: 50, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.8,
            ease: EASE.entrance.gsap,
            scrollTrigger: {
              trigger: cardRef.current,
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
    <section id="education" ref={sectionRef} className="relative">
      <div className="px-6 md:px-12 lg:px-20 py-20 md:py-28 max-w-7xl mx-auto">
        {/* Card */}
        <div
          ref={cardRef}
          className="relative max-w-2xl mx-auto cursor-pointer group/edu will-change-transform"
          onClick={() => setIsEducationOpen(true)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              setIsEducationOpen(true);
            }
          }}
        >
          <div
            className="rounded-2xl px-8 py-10 md:px-10 md:py-12"
            style={{
              background: "hsla(20, 10%, 20%, 0.03)",
              border: "1px solid hsla(20, 15%, 70%, 0.12)",
            }}
          >
            {/* Label */}
            <p
              className="font-body mb-4"
              style={{
                fontSize: TYPE.label.fontSize,
                letterSpacing: TYPE.label.letterSpacing,
                textTransform: TYPE.label.textTransform,
                color: "hsla(20, 10%, 50%, 0.6)",
              }}
            >
              Academic Formation
            </p>

            {/* Accent line */}
            <div
              className="w-8 h-[2px] rounded-full mb-6"
              style={{ background: EDUCATION.accent, opacity: 0.6 }}
            />

            {/* Section title */}
            <h2
              className="font-display font-bold text-foreground mb-2"
              style={{
                fontSize: TYPE.h3.fontSize,
                lineHeight: TYPE.h3.lineHeight,
                letterSpacing: TYPE.h3.letterSpacing,
              }}
            >
              Formation
            </h2>

            {/* Subtitle */}
            <p
              className="font-body text-muted-foreground mb-4"
              style={{
                fontSize: TYPE.body.fontSize,
                lineHeight: TYPE.body.lineHeight,
              }}
            >
              Academic Foundation
            </p>

            {/* Institution */}
            <p
              className="font-display font-semibold text-foreground/80"
              style={{
                fontSize: TYPE.subtitle.fontSize,
                lineHeight: TYPE.subtitle.lineHeight,
              }}
            >
              {EDUCATION.institution}
            </p>

            {/* Inspect hint */}
            <div className="flex items-center gap-2 mt-6 opacity-0 group-hover/edu:opacity-100"
              style={{ transition: "opacity 0.3s" }}
            >
              <span
                className="text-[10px] font-display tracking-wide"
                style={{ color: EDUCATION.accent }}
              >
                View Details
              </span>
              <span style={{ color: EDUCATION.accent }}>
                <ChevronIcon />
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Overlay */}
      {isEducationOpen && (
        <EducationOverlay onClose={() => setIsEducationOpen(false)} />
      )}
    </section>
  );
};

export default EducationSection;
