import { useEffect } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export const useLenis = () => {
  useEffect(() => {
    if (window.matchMedia("(pointer:coarse)").matches) return; // native scroll on touch: smoother, cheaper
    const lenis = new Lenis({
      duration: 1.4,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      touchMultiplier: 1.8,
      wheelMultiplier: 0.9,
    });

    // Proxy Lenis scroll into ScrollTrigger — single source of truth
    lenis.on("scroll", ScrollTrigger.update);

    // GSAP ticker drives Lenis RAF — no manual ScrollTrigger.update() loops
    const rafCallback = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(rafCallback);
    gsap.ticker.lagSmoothing(0);

    // Staggered refresh to ensure all pinned layouts are measured
    const t1 = setTimeout(() => ScrollTrigger.refresh(), 100);
    const t2 = setTimeout(() => ScrollTrigger.refresh(), 500);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      lenis.destroy();
      gsap.ticker.remove(rafCallback);
    };
  }, []);
};
