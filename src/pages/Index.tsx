import { useEffect, useRef, useState, useCallback } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLenis } from "@/hooks/useLenis";
import { EASE } from "@/lib/tokens";
import BootSequence from "@/components/portfolio/BootSequence";
import FloatingNav from "@/components/portfolio/FloatingNav";
import HeroSection from "@/components/portfolio/HeroSection";
import type { HeroHandle } from "@/components/portfolio/HeroSection";
import AboutSection from "@/components/portfolio/AboutSection";
import ProjectsSection from "@/components/portfolio/ProjectsSection";
import DependenciesSection from "@/components/portfolio/DependenciesSection";
import EducationSection from "@/components/portfolio/EducationSection";
import ContactSection from "@/components/portfolio/ContactSection";
import CommandPalette from "@/components/portfolio/CommandPalette";

gsap.registerPlugin(ScrollTrigger);

const Index = () => {
  useLenis();
  const atmoBaseRef = useRef<HTMLDivElement>(null);
  const atmoRadialRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HeroHandle>(null);
  const [bootComplete, setBootComplete] = useState(false);

  // ---- Lifted overlay state (shared by ProjectsSection + EducationSection + CommandPalette) ----
  const [activeProject, setActiveProject] = useState<number | null>(null);
  const [isEducationOpen, setIsEducationOpen] = useState(false);

  const handleBootComplete = useCallback(() => {
    setBootComplete(true);

    // Wait one frame for React to unmount boot overlay DOM,
    // then fire hero reveal so there's no layout overlap.
    requestAnimationFrame(() => {
      if (heroRef.current) {
        heroRef.current.reveal();
      }

      // Refresh ScrollTrigger after boot overlay is removed + hero is revealed
      setTimeout(() => ScrollTrigger.refresh(), 200);
    });
  }, []);

  useEffect(() => {
    const getVar = (name: string) =>
      getComputedStyle(document.documentElement).getPropertyValue(name).trim();

    const ctx = gsap.context(() => {
      // ---- ATMOSPHERE LAYER 1: Warm base gradient crossfade ----
      // Evolves from neutral cream → warm peach → deeper blush across full scroll
      if (atmoBaseRef.current) {
        gsap.fromTo(
          atmoBaseRef.current,
          {
            background: `linear-gradient(180deg, ${getVar("--dm-bg-base")} 0%, ${getVar("--dm-bg-warm")} 50%, ${getVar("--dm-bg-base")} 100%)`,
          },
          {
            background: `linear-gradient(180deg, ${getVar("--dm-bg-warm")} 0%, ${getVar("--dm-bg-blush")} 40%, ${getVar("--dm-bg-deep")} 80%, ${getVar("--dm-bg-deepest")} 100%)`,
            ease: EASE.linear.gsap,
            scrollTrigger: {
              trigger: "body",
              start: "top top",
              end: "bottom bottom",
              scrub: 1,
              invalidateOnRefresh: true,
            },
          }
        );
      }

      // ---- ATMOSPHERE LAYER 2: Radial glow with animated origin shift ----
      // Origin drifts from upper-center to lower-right across scroll
      if (atmoRadialRef.current) {
        gsap.fromTo(
          atmoRadialRef.current,
          {
            background: `radial-gradient(ellipse 100% 80% at 50% 30%, ${getVar("--dm-radial-warm")} 0%, transparent 70%)`,
            opacity: 0.4,
          },
          {
            background: `radial-gradient(ellipse 120% 90% at 65% 70%, ${getVar("--dm-radial-peach")} 0%, transparent 65%)`,
            opacity: 0.6,
            ease: EASE.linear.gsap,
            scrollTrigger: {
              trigger: "body",
              start: "top top",
              end: "bottom bottom",
              scrub: 1,
              invalidateOnRefresh: true,
            },
          }
        );
      }
    });

    return () => ctx.revert();
  }, []);

  return (
    <main className="relative bg-background overflow-x-hidden">
      {/* ---- BOOT SEQUENCE (non-scroll, overlay) ---- */}
      {!bootComplete && <BootSequence onComplete={handleBootComplete} />}

      {/* ---- ATMOSPHERIC BACKGROUND SYSTEM (3 layers) ---- */}

      {/* Layer 1: Warm base gradient — crossfading, not interpolating */}
      <div
        ref={atmoBaseRef}
        className="fixed inset-0 -z-30 pointer-events-none"
        style={{
          background: "var(--dm-bg-base)",
        }}
      />

      {/* Layer 2: Radial glow with shifting origin */}
      <div
        ref={atmoRadialRef}
        className="fixed inset-0 -z-20 pointer-events-none opacity-40"
        style={{
          background: `radial-gradient(ellipse 100% 80% at 50% 30%, var(--dm-radial-warm) 0%, transparent 70%)`,
        }}
      />

      {/* Layer 3: Static noise texture — subtle film grain */}
      <div
        className="fixed inset-0 -z-10 pointer-events-none opacity-[0.025]"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 512 512' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
          backgroundRepeat: "repeat",
          backgroundSize: "512px 512px",
        }}
      />

      <FloatingNav />

      {/* Command Center — receives lifted overlay setters */}
      <CommandPalette
        setActiveProject={setActiveProject}
        setIsEducationOpen={setIsEducationOpen}
      />

      {/* Section 1: System Activation Hero */}
      <HeroSection ref={heroRef} />

      {/* Section 2: Interactive Systems Layer */}
      <AboutSection />

      {/* Section 3: Selected Systems */}
      <ProjectsSection
        activeProject={activeProject}
        setActiveProject={setActiveProject}
      />

      {/* Section 4: Technology Field */}
      <DependenciesSection />

      {/* Section 5: Academic Formation */}
      <EducationSection
        isEducationOpen={isEducationOpen}
        setIsEducationOpen={setIsEducationOpen}
      />

      {/* Section 6: The Invitation */}
      <ContactSection />
    </main>
  );
};

export default Index;
