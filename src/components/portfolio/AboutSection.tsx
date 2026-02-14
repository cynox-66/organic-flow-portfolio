import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const panels = [
  {
    title: "Philosophy",
    text: "I believe interfaces should feel like conversations — intuitive, warm, and thoughtfully paced. Every pixel is a word, every animation a pause.",
  },
  {
    title: "Approach",
    text: "Design-driven development. I start with feeling, move to form, then build systems that sustain both. Code is my medium, but experience is the output.",
  },
  {
    title: "Process",
    text: "Research deeply. Prototype boldly. Refine relentlessly. Ship confidently. Then iterate — because the best work evolves.",
  },
  {
    title: "Values",
    text: "Clarity over cleverness. Simplicity over spectacle. Performance as a feature. Accessibility as a foundation, never an afterthought.",
  },
];

const AboutSection = () => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const track = trackRef.current;
      if (!track) return;

      const totalWidth = track.scrollWidth - window.innerWidth;

      gsap.to(track, {
        x: -totalWidth,
        ease: "none",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top",
          end: () => `+=${totalWidth}`,
          scrub: 1,
          pin: true,
          anticipatePin: 1,
        },
      });

      // Animate each panel text on enter
      const panelEls = track.querySelectorAll(".about-panel");
      panelEls.forEach((panel) => {
        gsap.fromTo(
          panel.querySelector(".panel-title"),
          { y: 40, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            scrollTrigger: {
              trigger: panel,
              containerAnimation: gsap.getById?.("aboutScroll") || undefined,
              start: "left 80%",
              end: "left 40%",
              scrub: 1,
            },
          }
        );
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="about"
      ref={sectionRef}
      className="relative overflow-hidden"
      style={{
        background:
          "linear-gradient(90deg, hsl(40, 33%, 97%), hsl(30, 60%, 95%), hsl(45, 70%, 93%))",
      }}
    >
      <div ref={trackRef} className="flex items-center h-screen w-max">
        {/* Intro panel */}
        <div className="flex-shrink-0 w-screen h-full flex items-center justify-center px-6 md:px-20">
          <div className="max-w-2xl">
            <p className="font-display text-sm uppercase tracking-[0.3em] text-muted-foreground mb-4">
              About me
            </p>
            <h2 className="font-display text-4xl md:text-6xl font-bold text-foreground leading-tight">
              Building at the
              <br />
              <span className="text-gradient-peach">intersection of</span>
              <br />
              craft & code.
            </h2>
          </div>
        </div>

        {/* Content panels */}
        {panels.map((panel, i) => (
          <div
            key={i}
            className="about-panel flex-shrink-0 w-screen h-full flex items-center justify-center px-6 md:px-20"
          >
            <div className="max-w-xl">
              <span className="panel-title font-display text-6xl md:text-8xl font-extrabold text-foreground/5 block mb-6">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="font-display text-2xl md:text-4xl font-bold text-foreground mb-4">
                {panel.title}
              </h3>
              <p className="font-body text-lg md:text-xl text-muted-foreground leading-relaxed">
                {panel.text}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default AboutSection;
