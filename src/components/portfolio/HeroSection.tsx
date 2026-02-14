import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const HeroSection = () => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const subtitleRef = useRef<HTMLParagraphElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const blob1Ref = useRef<HTMLDivElement>(null);
  const blob2Ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const lines = headlineRef.current?.querySelectorAll(".hero-line");
      if (lines) {
        gsap.fromTo(
          lines,
          { y: 80, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 1.2,
            stagger: 0.15,
            ease: "power3.out",
          }
        );
      }

      gsap.fromTo(
        subtitleRef.current,
        { y: 30, opacity: 0 },
        { y: 0, opacity: 1, duration: 1, delay: 0.6, ease: "power3.out" }
      );

      gsap.fromTo(
        ctaRef.current,
        { y: 20, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.8, delay: 0.9, ease: "power3.out" }
      );

      // Parallax on scroll
      if (lines) {
        lines.forEach((line, i) => {
          gsap.to(line, {
            y: (i + 1) * -40,
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top top",
              end: "bottom top",
              scrub: 1,
            },
          });
        });
      }

      // Blob parallax
      gsap.to(blob1Ref.current, {
        y: -120,
        scale: 1.1,
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top",
          end: "bottom top",
          scrub: 1.5,
        },
      });

      gsap.to(blob2Ref.current, {
        y: -80,
        scale: 0.9,
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top",
          end: "bottom top",
          scrub: 1,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative min-h-screen flex items-center justify-center overflow-hidden"
    >
      {/* Background blobs */}
      <div
        ref={blob1Ref}
        className="absolute top-[-10%] right-[-5%] w-[600px] h-[600px] animate-blob-morph opacity-40"
        style={{
          background:
            "linear-gradient(135deg, hsl(14, 100%, 83%), hsl(45, 100%, 70%))",
        }}
      />
      <div
        ref={blob2Ref}
        className="absolute bottom-[-15%] left-[-10%] w-[500px] h-[500px] animate-blob-morph opacity-30"
        style={{
          background:
            "linear-gradient(225deg, hsl(45, 100%, 70%), hsl(0, 100%, 68%))",
          animationDelay: "-4s",
        }}
      />

      {/* Content */}
      <div className="relative z-10 px-6 md:px-12 max-w-6xl mx-auto">
        <h1
          ref={headlineRef}
          className="font-display font-extrabold text-foreground leading-[0.95] tracking-tight"
        >
          <span className="hero-line block text-5xl md:text-7xl lg:text-[6rem]">
            I craft digital
          </span>
          <span className="hero-line block text-5xl md:text-7xl lg:text-[6rem] text-gradient-peach">
            experiences that
          </span>
          <span className="hero-line block text-5xl md:text-7xl lg:text-[6rem]">
            feel alive.
          </span>
        </h1>

        <p
          ref={subtitleRef}
          className="mt-8 text-lg md:text-xl text-muted-foreground max-w-xl font-body leading-relaxed"
        >
          Full-stack developer specializing in immersive web experiences,
          creative interfaces, and systems that move with intention.
        </p>

        <div ref={ctaRef} className="mt-10 flex gap-4 flex-wrap">
          <a
            href="#projects"
            className="inline-flex items-center gap-2 px-8 py-4 rounded-full bg-foreground text-background font-display font-semibold text-sm tracking-wide hover:scale-105 transition-transform duration-300"
          >
            View my work
          </a>
          <a
            href="#contact"
            className="inline-flex items-center gap-2 px-8 py-4 rounded-full border border-foreground/20 font-display font-semibold text-sm tracking-wide hover:bg-foreground/5 transition-colors duration-300"
          >
            Get in touch
          </a>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
