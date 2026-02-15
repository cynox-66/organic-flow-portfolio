// ============================================================
//  DESIGN TOKENS — Phase 3: Visual Tone + Motion Calibration
//
//  Single source of truth for:
//    1. Typography Scale (clamp values, tracking, weight)
//    2. Depth Ratio System (6 layers)
//    3. Motion Intensity Mapping (multiplier formulas)
//    4. Spacing System (section, grid, component)
//    5. Animation Easing Rules (4 allowed curves)
//
//  Rule: Every numeric value referenced by animation code
//  must come from this file or be derived from it.
// ============================================================

// ============================================================
//  1. TYPOGRAPHY SCALE
//
//  Font hierarchy:
//    Display: Syne (headings, identity, labels)
//    Body:    Space Grotesk (paragraphs, UI, metadata)
//
//  Scale uses fluid clamp(min, preferred, max)
//  min = mobile 375px, max = desktop 1440px
// ============================================================

export const TYPE = {
  // Display scale (Syne)
  hero: {
    fontSize: "clamp(3.2rem, 8vw, 7.5rem)",     // 51px → 120px
    lineHeight: 0.95,
    letterSpacing: "-0.03em",
    fontWeight: 800,
  },
  h1: {
    fontSize: "clamp(2.4rem, 5.5vw, 5rem)",      // 38px → 80px
    lineHeight: 1.05,
    letterSpacing: "-0.02em",
    fontWeight: 700,
  },
  h2: {
    fontSize: "clamp(1.8rem, 4vw, 3.5rem)",      // 29px → 56px
    lineHeight: 1.08,
    letterSpacing: "-0.015em",
    fontWeight: 700,
  },
  h3: {
    fontSize: "clamp(1.4rem, 2.5vw, 2.2rem)",    // 22px → 35px
    lineHeight: 1.15,
    letterSpacing: "-0.01em",
    fontWeight: 600,
  },
  subtitle: {
    fontSize: "clamp(1.1rem, 2vw, 1.6rem)",      // 18px → 26px
    lineHeight: 1.2,
    letterSpacing: "0em",
    fontWeight: 500,
  },

  // Body scale (Space Grotesk)
  bodyLg: {
    fontSize: "clamp(1rem, 1.3vw, 1.2rem)",      // 16px → 19px
    lineHeight: 1.7,
    letterSpacing: "0.005em",
    fontWeight: 400,
  },
  body: {
    fontSize: "clamp(0.9rem, 1.1vw, 1.05rem)",   // 14px → 17px
    lineHeight: 1.7,
    letterSpacing: "0.005em",
    fontWeight: 400,
  },
  bodySm: {
    fontSize: "clamp(0.8rem, 0.95vw, 0.9rem)",   // 13px → 14px
    lineHeight: 1.6,
    letterSpacing: "0.01em",
    fontWeight: 400,
  },

  // UI scale
  label: {
    fontSize: "0.75rem",                          // 12px fixed
    lineHeight: 1.4,
    letterSpacing: "0.25em",
    fontWeight: 500,
    textTransform: "uppercase" as const,
  },
  caption: {
    fontSize: "0.625rem",                         // 10px fixed
    lineHeight: 1.4,
    letterSpacing: "0.2em",
    fontWeight: 500,
  },
  tag: {
    fontSize: "0.75rem",                          // 12px
    lineHeight: 1.3,
    letterSpacing: "0.02em",
    fontWeight: 400,
  },
} as const;


// ============================================================
//  2. DEPTH RATIO SYSTEM — 6 LAYERS
//
//  Each layer defines:
//    zScale    — scroll parallax multiplier (yPercent per progress)
//    parallaxY — RAF cursor-follow Y multiplier
//    opacity   — base opacity at rest
//    blur      — CSS blur in px (0 = sharp)
//
//  Layer 0 = deepest (atmosphere), Layer 5 = foreground
// ============================================================

export const DEPTH = [
  { name: "atmosphere", zScale: 0.03,  parallaxY: 0.008, opacity: 0.04, blur: 80 },  // Layer 0
  { name: "ambient",    zScale: 0.08,  parallaxY: 0.012, opacity: 0.08, blur: 60 },  // Layer 1
  { name: "connector",  zScale: 0.12,  parallaxY: 0.02,  opacity: 0.10, blur: 0  },  // Layer 2
  { name: "content",    zScale: 0.0,   parallaxY: 0.0,   opacity: 1.0,  blur: 0  },  // Layer 3 (reference)
  { name: "element",    zScale: -0.06, parallaxY: 0.04,  opacity: 0.85, blur: 0  },  // Layer 4
  { name: "foreground", zScale: -0.10, parallaxY: 0.06,  opacity: 1.0,  blur: 0  },  // Layer 5
] as const;

// Skill field specific depth ratios (cursor-follow only)
export const SKILL_DEPTH_RATIOS = [0.015, 0.035, 0.055] as const; // Layer 0/1/2


// ============================================================
//  3. MOTION INTENSITY MAPPING
//
//  motionIntensity: 0.6 → 1.4  (default 1.0)
//
//  Each derived multiplier is a function of intensity.
//  Formulas designed so 0.6 = noticeably reduced, 1.4 = noticeably enhanced,
//  but none feel broken or excessive.
//
//  Exact values at each level:
//
//  Multiplier          | 0.6    | 1.0    | 1.4
//  --------------------|--------|--------|--------
//  parallax            | 0.50   | 1.00   | 1.50
//  blobAmplitude       | 0.65   | 1.00   | 1.35
//  nodeElastic         | 0.55   | 1.00   | 1.45
//  tiltIntensity       | 0.40   | 0.70   | 1.00
//  depthScale          | 0.80   | 1.00   | 1.20
//  entranceMagnitude   | 0.60   | 1.00   | 1.40
// ============================================================

export const MOTION_FORMULAS = {
  // Linear interpolation: maps 0.6→target_low, 1.0→target_mid, 1.4→target_high
  parallax:          (i: number) => lerp(0.50, 1.50, normalize(i)),
  blobAmplitude:     (i: number) => lerp(0.65, 1.35, normalize(i)),
  nodeElastic:       (i: number) => lerp(0.55, 1.45, normalize(i)),
  tiltIntensity:     (i: number) => lerp(0.40, 1.00, normalize(i)),
  depthScale:        (i: number) => lerp(0.80, 1.20, normalize(i)),
  entranceMagnitude: (i: number) => lerp(0.60, 1.40, normalize(i)),
} as const;

/** Normalize intensity 0.6–1.4 → 0–1 */
function normalize(intensity: number): number {
  return (intensity - 0.6) / 0.8;
}

/** Linear interpolation */
function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}


// ============================================================
//  4. SPACING SYSTEM
//
//  All spacing is relative to viewport or rem.
//  Section = vertical rhythm between major sections
//  Grid    = horizontal container + gaps
//  Node    = interactive element spacing
// ============================================================

export const SPACING = {
  // Section vertical padding
  sectionPy: "clamp(6rem, 12vh, 10rem)",        // 96px → 160px
  sectionPyLg: "clamp(8rem, 16vh, 14rem)",       // 128px → 224px (hero, contact)

  // Container horizontal padding
  containerPx: {
    sm: "1.5rem",                                 // 24px
    md: "3rem",                                   // 48px (md breakpoint)
    lg: "5rem",                                   // 80px (lg breakpoint)
  },

  // Max content width
  maxContent: "72rem",                            // 1152px
  maxContentNarrow: "48rem",                      // 768px

  // Grid gaps
  gridGap: {
    tight: "0.5rem",                              // 8px (tags, small items)
    base: "1.5rem",                               // 24px (default grid)
    wide: "2rem",                                 // 32px (card sections)
    section: "2.5rem",                            // 40px (between modules)
  },

  // Header to content gap
  headerGap: {
    sm: "3rem",                                   // 48px
    md: "4rem",                                   // 64px
    lg: "6rem",                                   // 96px
  },

  // Node / interactive element spacing
  nodeGraphHeight: "clamp(400px, 50vh, 650px)",
  skillFieldHeight: "clamp(500px, 60vh, 750px)",

  // Component internal spacing
  cardPadding: {
    sm: "1.5rem",                                 // 24px
    md: "2rem",                                   // 32px
    lg: "2.5rem",                                 // 40px
  },
} as const;


// ============================================================
//  5. ANIMATION EASING RULES
//
//  ONLY 4 ALLOWED CURVES IN THE ENTIRE CODEBASE:
//
//  1. EASE_SMOOTH — Default UI transitions
//     Use for: hover states, color changes, opacity shifts
//     GSAP: "power2.out"
//     CSS:  cubic-bezier(0.25, 0.46, 0.45, 0.94)
//
//  2. EASE_ENTRANCE — Element entrance / exit
//     Use for: scroll entrances, reveal animations, stagger
//     GSAP: "power3.out"
//     CSS:  cubic-bezier(0.22, 1, 0.36, 1)
//
//  3. EASE_ELASTIC — Spring-like interactive feedback
//     Use for: drag release, button press, expand/collapse
//     GSAP: "back.out(1.4)"
//     CSS:  cubic-bezier(0.34, 1.56, 0.64, 1)
//
//  4. EASE_LINEAR — Scroll-driven motion
//     Use for: parallax, scroll progress, continuous drift
//     GSAP: "none"
//     CSS:  linear
//
//  NO OTHER EASING VALUES ARE ALLOWED.
// ============================================================

export const EASE = {
  smooth: {
    gsap: "power2.out",
    css: "cubic-bezier(0.25, 0.46, 0.45, 0.94)",
    duration: { fast: 0.25, base: 0.4, slow: 0.6 },
  },
  entrance: {
    gsap: "power3.out",
    css: "cubic-bezier(0.22, 1, 0.36, 1)",
    duration: { fast: 0.3, base: 0.5, slow: 0.8 },
  },
  elastic: {
    gsap: "back.out(1.4)",
    css: "cubic-bezier(0.34, 1.56, 0.64, 1)",
    duration: { fast: 0.3, base: 0.5, slow: 0.7 },
  },
  linear: {
    gsap: "none",
    css: "linear",
    duration: { base: 1.0 }, // Typically matched to scroll
  },
} as const;


// ============================================================
//  PHYSICS CONSTANTS — About Section Node Graph
// ============================================================

export const PHYSICS = {
  springStiffness: 0.06,     // Lower = softer return (was 0.08)
  springDamping: 0.82,       // Higher = less bounce (was 0.75)
  proximityRadius: 180,      // px — cursor repulsion zone (was 200)
  elasticStrengthBase: 0.12, // SVG path offset multiplier (was 0.15)
  maxNodeOffset: 70,         // px — clamp to prevent runaway (was 80)
  maxSkillOffset: 25,        // px — skill field cursor offset cap (was 30)
} as const;


// ============================================================
//  SCROLL ENTRANCE DEFAULTS
//  Consistent entrance animation values across all sections
// ============================================================

export const ENTRANCE = {
  // Word-by-word header reveal
  headerWord: {
    from: { yPercent: 20, scale: 1.04, opacity: 0.65 },
    to:   { yPercent: 0,  scale: 1,    opacity: 1 },
    duration: 0.1,
    stagger: 0.025,
  },
  // Subtext / paragraph lines
  subline: {
    from: { yPercent: 12, opacity: 0.5 },
    to:   { yPercent: 0,  opacity: 0.85 },
    duration: 0.1,
    stagger: 0.03,
  },
  // Modules / cards
  module: {
    visual: {
      from: { scale: 0.94, yPercent: 6, opacity: 0.65 },
      to:   { scale: 1,    yPercent: 0, opacity: 1 },
    },
    info: {
      from: { yPercent: 12, opacity: 0.5 },
      to:   { yPercent: 0,  opacity: 1 },
    },
    duration: 0.5,
    offset: 0.08,
  },
  // Nodes (about graph)
  node: {
    from: { scale: 0.88, opacity: 0.55 },
    to:   { scale: 1,    opacity: 1 },
    duration: 0.1,
    stagger: 0.03,
  },
  // Form fields
  field: {
    from: { yPercent: 15, scale: 1.02, opacity: 0.6 },
    to:   { yPercent: 0,  scale: 1,    opacity: 1 },
    duration: 0.12,
    stagger: 0.05,
  },
} as const;
