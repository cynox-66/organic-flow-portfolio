import { useEffect, useRef, forwardRef, useImperativeHandle } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motionStore } from "@/hooks/useMotionStore";
import { TYPE, EASE } from "@/lib/tokens";

gsap.registerPlugin(ScrollTrigger);

// ============================================================
//  HERO SECTION — Full-Bleed Color Field Architecture
//
//  The right ~60% of the hero is occupied by a free-flowing
//  atmospheric field — NOT boxed, NOT confined to the image.
//  Three layers: base glow → organic blob → contour stack.
//  Image floats independently on top, slightly overlapping.
//
//  Architecture:
//    - forwardRef + useImperativeHandle exposes .reveal()
//    - ONE ScrollTrigger for scroll parallax
//    - ONE RAF loop for idle cursor reactivity
//    - hero-field is section-level absolute, NOT image-child
// ============================================================

export interface HeroHandle {
  reveal: () => gsap.core.Timeline;
}

const MAX_CURSOR_PX = 14;

// ============================================================
//  CONTOUR PATHS — 8 organic topographic lines
//  Designed at viewBox="0 0 900 1100" to span large field area.
//  Asymmetric, NOT circular, NOT uniform. Each progressively wider.
//  Some extend past where the image would be, some collapse near it.
// ============================================================
const CONTOUR_PATHS = [
  // C1 — tightest, near center of field
  "M 420 900 C 350 800, 330 680, 370 560 C 410 440, 350 360, 410 280 C 470 200, 560 170, 650 190 C 730 210, 760 300, 740 420 C 720 540, 760 660, 730 770 C 700 850, 630 890, 560 880 C 490 870, 440 900, 420 900 Z",
  // C2
  "M 380 930 C 300 820, 270 660, 320 520 C 370 380, 290 300, 370 220 C 450 140, 570 100, 680 130 C 780 160, 820 280, 790 430 C 760 580, 810 700, 770 810 C 730 890, 640 940, 550 925 C 450 910, 400 940, 380 930 Z",
  // C3
  "M 340 960 C 240 840, 200 640, 270 470 C 340 300, 240 240, 330 150 C 420 60, 580 20, 720 60 C 840 100, 880 260, 840 450 C 800 640, 860 740, 810 850 C 760 930, 660 980, 530 965 C 400 950, 360 970, 340 960 Z",
  // C4
  "M 290 990 C 180 860, 140 620, 220 410 C 300 200, 190 170, 290 80 C 390 -10, 600 -50, 760 0 C 900 40, 940 240, 890 470 C 840 700, 910 780, 850 890 C 790 970, 680 1020, 510 1000 C 350 985, 310 1000, 290 990 Z",
  // C5
  "M 240 1020 C 120 880, 70 600, 170 350 C 260 110, 130 100, 250 10 C 360 -70, 630 -100, 800 -50 C 950 -10, 1000 220, 940 490 C 880 760, 960 820, 890 930 C 820 1010, 700 1060, 490 1040 C 300 1020, 260 1040, 240 1020 Z",
  // C6
  "M 190 1050 C 60 900, 0 570, 120 290 C 220 20, 80 30, 210 -50 C 330 -130, 660 -150, 840 -90 C 1000 -40, 1060 200, 990 510 C 920 820, 1010 870, 930 970 C 850 1050, 720 1100, 470 1080 C 250 1060, 210 1070, 190 1050 Z",
  // C7
  "M 140 1070 C 0 920, -60 540, 80 230 C 190 -60, 30 -30, 170 -100 C 300 -180, 690 -200, 880 -130 C 1050 -70, 1110 180, 1040 530 C 960 880, 1060 910, 970 1010 C 880 1080, 740 1130, 450 1110 C 200 1090, 160 1090, 140 1070 Z",
  // C8 — outermost, most diffuse
  "M 90 1090 C -60 930, -120 510, 30 170 C 150 -120, -20 -80, 130 -150 C 270 -230, 720 -240, 920 -170 C 1100 -100, 1160 160, 1080 550 C 1000 940, 1110 950, 1010 1050 C 910 1120, 760 1160, 430 1140 C 150 1120, 110 1110, 90 1090 Z",
];

// Per-contour config: stroke opacity + float timing
const CONTOUR_CONFIG = [
  { strokeOpacity: 0.55, floatDuration: 13, floatDelay: 0 },
  { strokeOpacity: 0.50, floatDuration: 15, floatDelay: 0.4 },
  { strokeOpacity: 0.45, floatDuration: 14, floatDelay: 0.8 },
  { strokeOpacity: 0.42, floatDuration: 16, floatDelay: 1.2 },
  { strokeOpacity: 0.40, floatDuration: 12, floatDelay: 1.6 },
  { strokeOpacity: 0.38, floatDuration: 17, floatDelay: 2.0 },
  { strokeOpacity: 0.36, floatDuration: 14, floatDelay: 2.4 },
  { strokeOpacity: 0.35, floatDuration: 18, floatDelay: 2.8 },
];

const HeroSection = forwardRef<HeroHandle>((_, ref) => {
  const sectionRef = useRef<HTMLDivElement>(null);

  // Background layers
  const bgRadialRef = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLSpanElement>(null);

  // Field layers (section-level, full-bleed)
  const fieldGlowRef = useRef<HTMLDivElement>(null);
  const fieldBlobRef = useRef<SVGSVGElement>(null);
  const contourRefs = useRef<(SVGGElement | null)[]>([]);

  // Portrait
  const photoWrapRef = useRef<HTMLDivElement>(null);
  const imageWrapperRef = useRef<HTMLDivElement>(null);

  // Reveal-target refs
  const heroContainerRef = useRef<HTMLDivElement>(null);
  const heroTextRefs = useRef<(HTMLElement | null)[]>([]);

  // Cursor state
  const cursorPos = useRef({ x: 0, y: 0 });
  const rafId = useRef(0);

  // ---- Set initial hidden state ----
  // Uses autoAlpha (opacity + visibility) to prevent pre-reveal flash.
  // Inline styles on the elements handle the INITIAL hide;
  // this useEffect is a safety net if React re-renders.
  useEffect(() => {
    if (heroContainerRef.current) {
      gsap.set(heroContainerRef.current, { autoAlpha: 0, y: 8 });
    }
    if (fieldGlowRef.current) {
      gsap.set(fieldGlowRef.current, { autoAlpha: 0 });
    }
    if (fieldBlobRef.current) {
      gsap.set(fieldBlobRef.current, { autoAlpha: 0 });
    }
    contourRefs.current.forEach((el) => {
      if (el) gsap.set(el, { autoAlpha: 0, y: 8 });
    });
    if (imageWrapperRef.current) {
      gsap.set(imageWrapperRef.current, { autoAlpha: 0, scale: 1.15 });
    }
  }, []);

  // ---- Expose .reveal() to parent ----
  useImperativeHandle(ref, () => ({
    reveal: () => {
      // ============================================================
      //  SINGLE MASTER REVEAL TIMELINE
      //  Strict order: container → text stagger → field glow →
      //  field blob → contours → image → micro settle
      //  All using autoAlpha (opacity + visibility) to avoid flash.
      //  Transform + opacity only. No layout properties.
      // ============================================================
      const master = gsap.timeline();

      // 1. Hero container fade in
      master.to(heroContainerRef.current, {
        autoAlpha: 1,
        y: 0,
        duration: 0.5,
        ease: "expo.out",
      });

      // 2. Text stagger — headline, subhead, body, CTA
      const texts = heroTextRefs.current.filter(Boolean) as HTMLElement[];
      if (texts.length) {
        master.fromTo(
          texts,
          { y: 30, autoAlpha: 0 },
          {
            y: 0,
            autoAlpha: 1,
            duration: 0.5,
            stagger: 0.08,
            ease: "power3.out",
          },
          "-=0.35"
        );
      }

      // 3. Field glow fade in
      if (fieldGlowRef.current) {
        master.to(fieldGlowRef.current, {
          autoAlpha: 1,
          duration: 0.8,
          ease: "power2.out",
        }, "-=0.4");
      }

      // 4. Field blob fade in (overlaps with glow)
      if (fieldBlobRef.current) {
        master.to(fieldBlobRef.current, {
          autoAlpha: 1,
          duration: 0.8,
          ease: "power2.out",
        }, "-=0.7");
      }

      // 5. Contour lines stagger in (outermost → innermost)
      const contourEls = [...contourRefs.current].filter(Boolean).reverse() as SVGGElement[];
      if (contourEls.length) {
        master.to(contourEls, {
          autoAlpha: 1,
          y: 0,
          duration: 0.5,
          stagger: 0.12,
          ease: "power2.out",
        }, "-=0.6");
      }

      // 6. Image reveal
      if (imageWrapperRef.current) {
        master.to(imageWrapperRef.current, {
          scale: 1,
          autoAlpha: 1,
          duration: 0.6,
          ease: "power3.out",
        }, "-=0.7");
      }

      // 7. Micro settle
      master.to(heroContainerRef.current, {
        y: 0,
        duration: 0.4,
        ease: "power2.out",
      });

      return master;
    },
  }));

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      // ============================================================
      //  SCROLL PARALLAX
      // ============================================================
      const parallaxTl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "bottom top",
          scrub: 1,
          invalidateOnRefresh: true,
        },
      });

      const pm = motionStore.parallax();

      parallaxTl.to(bgRadialRef.current, {
        yPercent: -6 * pm,
        duration: 1,
        ease: EASE.linear.gsap,
      }, 0);

      parallaxTl.to(fieldGlowRef.current, {
        yPercent: -4 * pm,
        duration: 1,
        ease: EASE.linear.gsap,
      }, 0);

      parallaxTl.to(fieldBlobRef.current, {
        yPercent: -8 * pm,
        duration: 1,
        ease: EASE.linear.gsap,
      }, 0);

      parallaxTl.to(photoWrapRef.current, {
        yPercent: -8 * pm,
        duration: 1,
        ease: EASE.linear.gsap,
      }, 0);

      parallaxTl.to(nameRef.current, {
        yPercent: -3 * pm,
        duration: 1,
        ease: EASE.linear.gsap,
      }, 0);

      // Contour lines: staggered scroll rates
      contourRefs.current.forEach((el, i) => {
        if (!el) return;
        parallaxTl.to(el, {
          yPercent: -(4 + i * 1.2) * pm,
          duration: 1,
          ease: EASE.linear.gsap,
        }, 0);
      });

      // ============================================================
      //  IDLE CURSOR REACTIVITY — RAF loop
      // ============================================================
      const onMouseMove = (e: MouseEvent) => {
        cursorPos.current.x = e.clientX;
        cursorPos.current.y = e.clientY;
      };
      window.addEventListener("mousemove", onMouseMove, { passive: true });

      const clamp = (v: number, max: number) =>
        Math.max(-max, Math.min(max, v));

      const BASE_FACTOR = 0.01;

      const tick = () => {
        const cx = window.innerWidth / 2;
        const cy = window.innerHeight / 2;
        const dx = cursorPos.current.x - cx;
        const dy = cursorPos.current.y - cy;
        const mi = motionStore.parallax();

        // Field glow: 0.3 multiplier (slow, atmospheric)
        if (fieldGlowRef.current) {
          gsap.set(fieldGlowRef.current, {
            x: clamp(dx * BASE_FACTOR * 0.3 * mi, 12),
            y: clamp(dy * BASE_FACTOR * 0.3 * mi, 12),
          });
        }
        // Field blob: 0.5 multiplier
        if (fieldBlobRef.current) {
          gsap.set(fieldBlobRef.current, {
            x: clamp(dx * BASE_FACTOR * 0.5 * mi, 16),
            y: clamp(dy * BASE_FACTOR * 0.5 * mi, 16),
          });
        }
        // Portrait: 0.6 multiplier
        if (photoWrapRef.current) {
          gsap.set(photoWrapRef.current, {
            x: clamp(dx * BASE_FACTOR * 0.6 * mi, MAX_CURSOR_PX),
            y: clamp(dy * BASE_FACTOR * 0.6 * mi, MAX_CURSOR_PX),
          });
        }
        // BG radial: 0.4 multiplier
        if (bgRadialRef.current) {
          gsap.set(bgRadialRef.current, {
            x: clamp(dx * BASE_FACTOR * 0.4 * mi, MAX_CURSOR_PX),
            y: clamp(dy * BASE_FACTOR * 0.4 * mi, MAX_CURSOR_PX),
          });
        }
        // Contour lines: 0.7 multiplier, 20px max
        contourRefs.current.forEach((el) => {
          if (!el) return;
          gsap.set(el, {
            x: clamp(dx * BASE_FACTOR * 0.7 * mi, 20),
            y: clamp(dy * BASE_FACTOR * 0.7 * mi, 20),
          });
        });

        rafId.current = requestAnimationFrame(tick);
      };

      rafId.current = requestAnimationFrame(tick);

      // ---- Blob breathing: slow scale 1 → 1.05 → 1, 12s ----
      if (fieldBlobRef.current) {
        gsap.to(fieldBlobRef.current, {
          scale: 1.05,
          duration: 12,
          yoyo: true,
          repeat: -1,
          ease: "sine.inOut",
        });
      }

      // ---- Contour idle float: translateY ±6px, NO rotation, NO scale ----
      contourRefs.current.forEach((el, i) => {
        if (!el) return;
        gsap.to(el, {
          y: "+=6",
          duration: CONTOUR_CONFIG[i].floatDuration,
          yoyo: true,
          repeat: -1,
          ease: "sine.inOut",
          delay: CONTOUR_CONFIG[i].floatDelay,
        });
      });

      return () => {
        cancelAnimationFrame(rafId.current);
        window.removeEventListener("mousemove", onMouseMove);
      };
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section id="hero" ref={sectionRef} className="relative">
      <div
        className="relative min-h-screen flex items-center overflow-hidden"
        style={{ transformOrigin: "center top" }}
      >
        {/* BG Layer 1: Base gradient */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, var(--dm-bg-base) 0%, var(--dm-bg-base) 50%, var(--dm-bg-base) 100%)",
          }}
        />

        {/* BG Layer 2: Radial glow — idle + scroll reactive */}
        <div
          ref={bgRadialRef}
          className="absolute inset-0 opacity-[0.3] will-change-transform"
          style={{
            background:
              "radial-gradient(ellipse 100% 80% at 50% 45%, var(--dm-radial-peach) 0%, transparent 65%)",
          }}
        />

        {/* Noise texture */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage:
              "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 512 512' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
            backgroundRepeat: "repeat",
            backgroundSize: "512px 512px",
            opacity: 0.02,
          }}
        />

        {/* ============================================================
            HERO FIELD — Full-bleed atmospheric terrain
            Covers right 60% of viewport, extends beyond viewport height.
            NOT clipped to any box. Absolute at section level.
           ============================================================ */}

        {/* Field Layer 1: Base Atmospheric Glow */}
        <div
          ref={fieldGlowRef}
          className="absolute pointer-events-none will-change-transform hidden md:block"
          style={{
            visibility: "hidden",
            top: "-15%",
            right: "-10%",
            width: "65%",
            height: "130%",
            background:
              "var(--dm-hero-glow)",
            filter: "blur(90px)",
            transform: "scale(1.2) translateZ(0)",
            backfaceVisibility: "hidden",
            zIndex: 1,
          }}
        />

        {/* Field Layer 2: Organic Blurred Blob — irregular SVG */}
        <svg
          ref={fieldBlobRef}
          className="absolute pointer-events-none will-change-transform hidden md:block"
          viewBox="0 0 900 1100"
          xmlns="http://www.w3.org/2000/svg"
          preserveAspectRatio="xMidYMid slice"
          style={{
            visibility: "hidden",
            top: "-20%",
            right: "-8%",
            width: "60%",
            height: "140%",
            zIndex: 2,
            filter: "blur(40px)",
            transform: "translateZ(0)",
            backfaceVisibility: "hidden",
          }}
        >
          <defs>
            <linearGradient id="blobFillGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="var(--dm-hero-blob-fill-1a)" stopOpacity="0.25" />
              <stop offset="50%" stopColor="var(--dm-hero-blob-fill-1b)" stopOpacity="0.20" />
              <stop offset="100%" stopColor="var(--dm-hero-blob-fill-1c)" stopOpacity="0.15" />
            </linearGradient>
          </defs>
          {/* Large irregular blob — hand-drawn feeling, NOT circular */}
          <path
            d="M 300 1050 C 150 900, 80 700, 120 500 C 160 300, 50 200, 180 100 C 310 0, 550 -60, 720 -20 C 880 20, 920 200, 870 420 C 820 640, 900 800, 850 920 C 800 1020, 680 1090, 520 1080 C 370 1070, 330 1080, 300 1050 Z"
            fill="url(#blobFillGrad)"
          />
          {/* Secondary smaller inner blob for depth */}
          <path
            d="M 380 920 C 270 810, 220 650, 270 480 C 320 310, 230 240, 330 160 C 430 80, 590 40, 700 80 C 810 120, 840 270, 800 440 C 760 610, 830 720, 790 820 C 750 900, 650 940, 530 930 C 420 920, 400 935, 380 920 Z"
            fill="var(--dm-hero-blob-fill-2)"
          />
        </svg>

        {/* Field Layer 3: Contour Stack — 8 topographic lines */}
        <svg
          className="absolute pointer-events-none hidden md:block"
          viewBox="0 0 900 1100"
          xmlns="http://www.w3.org/2000/svg"
          preserveAspectRatio="xMidYMid slice"
          style={{
            top: "-20%",
            right: "-8%",
            width: "60%",
            height: "140%",
            zIndex: 3,
          }}
        >
          <defs>
            <linearGradient id="contourStrokeGrad" x1="0%" y1="20%" x2="100%" y2="80%">
              <stop offset="0%" stopColor="var(--dm-hero-contour-a)" />
              <stop offset="100%" stopColor="var(--dm-hero-contour-b)" />
            </linearGradient>
          </defs>
          {CONTOUR_PATHS.map((pathD, i) => (
            <g
              key={i}
              ref={(el) => { contourRefs.current[i] = el; }}
              className="will-change-transform"
            >
              <path
                d={pathD}
                fill="none"
                stroke="url(#contourStrokeGrad)"
                strokeWidth={2}
                strokeOpacity={CONTOUR_CONFIG[i].strokeOpacity}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>
          ))}
        </svg>

        {/* ============================================================
            CONTENT LAYER — text + image
            heroContainerRef starts invisible — boot .reveal() drives it
           ============================================================ */}
        <div
          ref={heroContainerRef}
          className="relative z-10 w-full px-6 md:px-12 lg:px-20"
          style={{ visibility: "hidden", transform: "translateZ(0)", backfaceVisibility: "hidden" }}
        >
          <div className="flex flex-col md:flex-row md:items-center md:justify-between">
            {/* LEFT COLUMN — Identity */}
            <div className="flex-1">
              <span
                ref={(el) => { heroTextRefs.current[0] = el; nameRef.current = el; }}
                className="block font-display font-extrabold text-foreground will-change-transform"
                style={{
                  fontSize: TYPE.hero.fontSize,
                  lineHeight: TYPE.hero.lineHeight,
                  letterSpacing: TYPE.hero.letterSpacing,
                  transformOrigin: "left center",
                }}
              >
                Dev
              </span>
              <span
                ref={(el) => { heroTextRefs.current[1] = el; }}
                className="block font-display font-bold mt-2 md:mt-3"
                style={{
                  fontSize: TYPE.h3.fontSize,
                  lineHeight: TYPE.h3.lineHeight,
                  letterSpacing: TYPE.h3.letterSpacing,
                  background:
                    "var(--dm-hero-gradient-text)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  backgroundClip: "text",
                }}
              >
                Full-Stack Developer
              </span>
              <span
                ref={(el) => { heroTextRefs.current[2] = el; }}
                className="block font-body text-muted-foreground mt-6 md:mt-8 max-w-md"
                style={{
                  fontSize: TYPE.bodyLg.fontSize,
                  lineHeight: TYPE.bodyLg.lineHeight,
                  letterSpacing: TYPE.bodyLg.letterSpacing,
                  opacity: 0.7,
                }}
              >
                I build and ship full-stack products with Next.js, Node.js, Python and Postgres, from database to deploy.
              </span>

              {/* CTA */}
              <div
                ref={(el) => { heroTextRefs.current[3] = el; }}
                className="mt-10 md:mt-12"
              >
                <a
                  href="#projects"
                  onClick={(e) => {
                    e.preventDefault();
                    document
                      .querySelector("#projects")
                      ?.scrollIntoView({ behavior: "smooth" });
                  }}
                  className="group inline-flex items-center gap-3 px-8 py-3.5 rounded-full bg-foreground text-background font-display font-semibold text-sm tracking-wide transition-all duration-500 hover:scale-[1.03] hover:shadow-lg hover:shadow-foreground/10"
                >
                  Explore the system
                  <span className="inline-block transition-transform duration-500 group-hover:translate-x-1">
                    →
                  </span>
                </a>
              </div>
            </div>

            {/* RIGHT COLUMN — Image only (field lives at section level) */}
            <div
              ref={photoWrapRef}
              className="hidden md:block flex-shrink-0 ml-12 lg:ml-20 will-change-transform relative"
              style={{ zIndex: 4 }}
            >
              <div
                ref={imageWrapperRef}
                className="overflow-hidden will-change-transform relative"
                style={{
                  visibility: "hidden",
                  width: "clamp(280px, 22vw, 380px)",
                  height: "clamp(340px, 28vw, 480px)",
                  borderRadius: "1.5rem",
                  maskImage:
                    "radial-gradient(ellipse 92% 92% at 50% 50%, black 65%, transparent 100%)",
                  WebkitMaskImage:
                    "radial-gradient(ellipse 92% 92% at 50% 50%, black 65%, transparent 100%)",
                  boxShadow:
                    "var(--dm-hero-portrait-shadow)",
                  transform: "translateZ(0)",
                  backfaceVisibility: "hidden",
                }}
              >
                <img
                  src="/portrait.webp"
                  alt="Dev Jaiswal — portrait"
                  className="w-full h-full select-none"
                  style={{
                    objectFit: "cover",
                    objectPosition: "center 20%",
                  }}
                  draggable={false}
                  loading="eager"
                />
                {/* Inner highlight */}
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    background:
                      "var(--dm-hero-portrait-highlight)",
                    borderRadius: "1.5rem",
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
});

HeroSection.displayName = "HeroSection";

export default HeroSection;