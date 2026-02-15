import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { EASE } from "@/lib/tokens";

// ============================================================
//  BOOT SEQUENCE — Non-Scroll
//
//  Master GSAP timeline. No ScrollTrigger.
//  3-second max duration.
//  Phases:
//    0.0s  → init        Progress line starts
//    0.3s  → diagnostics Stagger 3 diagnostic lines
//    1.2s  → resolve     Lines check-mark, progress hits 100%
//    1.8s  → morph       Container morphs/spins to identity
//    2.4s  → reveal      "DJ" identity lock, fade to page
//    2.8s  → unlock      Remove overlay, enable scroll
//
//  Cleanup: timeline.kill() on unmount
//  Scroll: blocked via Lenis.stop() / body overflow until unlock
// ============================================================

const diagnostics = [
  { text: "Initializing motion engine", delay: 0 },
  { text: "Mapping scroll architecture", delay: 0.15 },
  { text: "Locking render pipeline", delay: 0.3 },
];

interface BootSequenceProps {
  onComplete: () => void;
}

const BootSequence = ({ onComplete }: BootSequenceProps) => {
  const overlayRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const progressTextRef = useRef<HTMLSpanElement>(null);
  const diagContainerRef = useRef<HTMLDivElement>(null);
  const diagRefs = useRef<(HTMLDivElement | null)[]>([]);
  const checkRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const identityRef = useRef<HTMLDivElement>(null);
  const identityTextRef = useRef<HTMLSpanElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const [progressValue, setProgressValue] = useState(0);

  useEffect(() => {
    // Block scroll during boot
    document.body.style.overflow = "hidden";

    const tl = gsap.timeline({
      onComplete: () => {
        document.body.style.overflow = "";
        onComplete();
      },
    });
    tlRef.current = tl;

    // ---- Progress counter object for numeric tweening ----
    const counter = { val: 0 };

    // ============================================================
    //  PHASE: INIT (0.0s – 0.3s)
    // ============================================================
    tl.addLabel("init", 0);

    // Progress bar: 0% → 30%
    tl.to(counter, {
      val: 30,
      duration: 0.3,
      ease: EASE.smooth.gsap,
      onUpdate: () => {
        const v = Math.round(counter.val);
        setProgressValue(v);
        if (progressBarRef.current) {
          progressBarRef.current.style.width = `${v}%`;
        }
      },
    }, "init");

    // ============================================================
    //  PHASE: DIAGNOSTICS (0.3s – 1.2s)
    //  Stagger 3 diagnostic lines in
    // ============================================================
    tl.addLabel("diagnostics", 0.3);

    diagnostics.forEach((diag, i) => {
      const diagEl = diagRefs.current[i];
      const checkEl = checkRefs.current[i];
      if (!diagEl) return;

      // Line appears: y 12 → 0, opacity 0 → 1
      tl.fromTo(
        diagEl,
        { y: 12, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.2, ease: EASE.smooth.gsap },
        0.3 + diag.delay
      );

      // Progress increments per line
      const targetProgress = 30 + (i + 1) * 20; // 50, 70, 90
      tl.to(counter, {
        val: targetProgress,
        duration: 0.15,
        ease: EASE.linear.gsap,
        onUpdate: () => {
          const v = Math.round(counter.val);
          setProgressValue(v);
          if (progressBarRef.current) {
            progressBarRef.current.style.width = `${v}%`;
          }
        },
      }, 0.5 + diag.delay);

      // Check mark appears after line settles
      if (checkEl) {
        tl.fromTo(
          checkEl,
          { scale: 0, opacity: 0 },
          { scale: 1, opacity: 1, duration: 0.15, ease: EASE.elastic.gsap },
          0.65 + diag.delay
        );
      }
    });

    // ============================================================
    //  PHASE: RESOLVE (1.2s – 1.8s)
    //  Progress → 100%, diagnostics compress
    // ============================================================
    tl.addLabel("resolve", 1.2);

    tl.to(counter, {
      val: 100,
      duration: 0.3,
      ease: EASE.smooth.gsap,
      onUpdate: () => {
        const v = Math.round(counter.val);
        setProgressValue(v);
        if (progressBarRef.current) {
          progressBarRef.current.style.width = `${v}%`;
        }
      },
    }, "resolve");

    // Diagnostics: compress upward
    tl.to(diagContainerRef.current, {
      yPercent: -15,
      scale: 0.95,
      opacity: 0.5,
      duration: 0.3,
      ease: EASE.entrance.gsap,
    }, 1.35);

    // Progress text: fade
    tl.to(progressTextRef.current, {
      opacity: 0,
      y: -8,
      duration: 0.2,
      ease: EASE.smooth.gsap,
    }, 1.4);

    // ============================================================
    //  PHASE: MORPH (1.8s – 2.4s)
    //  Container morphs, diagnostics exit, identity prepares
    // ============================================================
    tl.addLabel("morph", 1.8);

    // Container: scale pulse + border-radius morph
    tl.to(containerRef.current, {
      scale: 0.92,
      borderRadius: "50%",
      duration: 0.3,
      ease: EASE.entrance.gsap,
    }, "morph");

    tl.to(containerRef.current, {
      scale: 1,
      borderRadius: "24px",
      rotation: 0,
      duration: 0.25,
      ease: EASE.smooth.gsap,
    }, 2.1);

    // Diagnostics: exit
    tl.to(diagContainerRef.current, {
      opacity: 0,
      scale: 0.8,
      duration: 0.2,
      ease: EASE.smooth.gsap,
    }, "morph");

    // Progress bar: exit
    tl.to(progressBarRef.current?.parentElement, {
      opacity: 0,
      scaleX: 0,
      duration: 0.2,
      ease: EASE.smooth.gsap,
    }, "morph");

    // ============================================================
    //  PHASE: REVEAL (2.4s – 2.8s)
    //  "DJ" identity lock, then fade overlay to transparent
    // ============================================================
    tl.addLabel("reveal", 2.4);

    // Identity: scale 1.2 → 1, opacity 0 → 1
    tl.fromTo(
      identityRef.current,
      { scale: 1.2, opacity: 0 },
      { scale: 1, opacity: 1, duration: 0.25, ease: EASE.smooth.gsap },
      "reveal"
    );

    // Identity text: letter spacing tightens
    tl.fromTo(
      identityTextRef.current,
      { letterSpacing: "0.5em" },
      { letterSpacing: "0.1em", duration: 0.25, ease: EASE.smooth.gsap },
      "reveal"
    );

    // ============================================================
    //  PHASE: UNLOCK (2.8s – 3.0s)
    //  Overlay fades out, scroll unlocked (via onComplete)
    // ============================================================
    tl.addLabel("unlock", 2.8);

    tl.to(overlayRef.current, {
      opacity: 0,
      duration: 0.2,
      ease: EASE.smooth.gsap,
    }, "unlock");

    return () => {
      tl.kill();
      document.body.style.overflow = "";
    };
  }, [onComplete]);

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-[100] flex items-center justify-center"
      style={{
        background:
          "linear-gradient(180deg, var(--dm-bg-base) 0%, var(--dm-bg-warm) 100%)",
      }}
    >
      {/* Boot container */}
      <div
        ref={containerRef}
        className="relative w-[340px] md:w-[420px] px-10 py-12 will-change-transform"
        style={{ borderRadius: "24px" }}
      >
        {/* Progress counter */}
        <div className="mb-8">
          <span
            ref={progressTextRef}
            className="font-display text-5xl md:text-6xl font-extrabold text-foreground tabular-nums"
          >
            {progressValue}%
          </span>
        </div>

        {/* Progress bar */}
        <div className="w-full h-[2px] bg-foreground/10 rounded-full mb-8 overflow-hidden origin-left">
          <div
            ref={progressBarRef}
            className="h-full rounded-full"
            style={{
              width: "0%",
              background: "var(--dm-boot-gradient)",
            }}
          />
        </div>

        {/* Diagnostics */}
        <div ref={diagContainerRef} className="space-y-3 will-change-transform">
          {diagnostics.map((diag, i) => (
            <div
              key={i}
              ref={(el) => { diagRefs.current[i] = el; }}
              className="flex items-center gap-3 will-change-transform"
              style={{ opacity: 0 }}
            >
              <span
                ref={(el) => { checkRefs.current[i] = el; }}
                className="flex-shrink-0 w-4 h-4 rounded-full flex items-center justify-center will-change-transform"
                style={{
                  background: "var(--dm-boot-check-bg)",
                  opacity: 0,
                  transform: "scale(0)",
                }}
              >
                <svg width="8" height="8" viewBox="0 0 10 10" fill="none">
                  <path
                    d="M2 5L4.5 7.5L8 3"
                    stroke="var(--dm-boot-check-stroke)"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
              <span className="font-body text-sm text-muted-foreground">
                {diag.text}
              </span>
            </div>
          ))}
        </div>

        {/* Identity reveal (initially hidden) */}
        <div
          ref={identityRef}
          className="absolute inset-0 flex items-center justify-center will-change-transform"
          style={{ opacity: 0 }}
        >
          <span
            ref={identityTextRef}
            className="font-display text-5xl md:text-7xl font-extrabold text-foreground tracking-[0.5em] select-none"
          >
            DJ
          </span>
        </div>
      </div>
    </div>
  );
};

export default BootSequence;
