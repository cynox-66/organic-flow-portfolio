import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const skills = [
  { label: "React", x: "10%", y: "15%", size: "text-2xl md:text-4xl", delay: 0 },
  { label: "TypeScript", x: "55%", y: "10%", size: "text-xl md:text-3xl", delay: 0.1 },
  { label: "Node.js", x: "75%", y: "30%", size: "text-lg md:text-2xl", delay: 0.2 },
  { label: "GSAP", x: "20%", y: "45%", size: "text-3xl md:text-5xl", delay: 0.05 },
  { label: "Three.js", x: "60%", y: "55%", size: "text-xl md:text-3xl", delay: 0.15 },
  { label: "PostgreSQL", x: "5%", y: "70%", size: "text-lg md:text-2xl", delay: 0.25 },
  { label: "Figma", x: "40%", y: "75%", size: "text-2xl md:text-4xl", delay: 0.1 },
  { label: "Tailwind", x: "80%", y: "65%", size: "text-xl md:text-3xl", delay: 0.2 },
  { label: "WebGL", x: "35%", y: "25%", size: "text-lg md:text-2xl", delay: 0.3 },
  { label: "Docker", x: "70%", y: "80%", size: "text-lg md:text-xl", delay: 0.15 },
  { label: "GraphQL", x: "15%", y: "88%", size: "text-xl md:text-2xl", delay: 0.05 },
  { label: "AWS", x: "50%", y: "38%", size: "text-lg md:text-xl", delay: 0.25 },
];

const SkillsSection = () => {
  const sectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const items = sectionRef.current?.querySelectorAll(".skill-item");
      if (!items) return;

      items.forEach((item, i) => {
        const offset = (i % 2 === 0 ? 1 : -1) * (20 + i * 5);

        gsap.fromTo(
          item,
          { y: 60, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top 80%",
              end: "top 30%",
              scrub: 1,
            },
          }
        );

        // Parallax drift
        gsap.to(item, {
          y: offset,
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top bottom",
            end: "bottom top",
            scrub: 2,
          },
        });
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="skills"
      ref={sectionRef}
      className="relative min-h-screen py-32 overflow-hidden"
    >
      {/* Background blobs */}
      <div
        className="absolute top-[10%] left-[20%] w-[400px] h-[400px] rounded-full animate-blob-morph opacity-20"
        style={{
          background: "linear-gradient(135deg, hsl(14, 100%, 83%), hsl(45, 100%, 70%))",
        }}
      />
      <div
        className="absolute bottom-[10%] right-[15%] w-[300px] h-[300px] rounded-full animate-blob-morph opacity-15"
        style={{
          background: "linear-gradient(225deg, hsl(45, 100%, 70%), hsl(0, 100%, 68%))",
          animationDelay: "-3s",
        }}
      />

      <div className="relative z-10 px-6 md:px-12 max-w-7xl mx-auto">
        <p className="font-display text-sm uppercase tracking-[0.3em] text-muted-foreground mb-4">
          Toolkit
        </p>
        <h2 className="font-display text-4xl md:text-6xl font-bold text-foreground mb-20">
          Technologies I
          <br />
          <span className="text-gradient-peach">breathe daily.</span>
        </h2>

        {/* Floating skills */}
        <div className="relative w-full h-[500px] md:h-[600px]">
          {skills.map((skill, i) => (
            <div
              key={skill.label}
              className="skill-item absolute font-display font-bold text-foreground/80 cursor-default hover:text-primary transition-colors duration-500"
              style={{
                left: skill.x,
                top: skill.y,
              }}
            >
              <span className={skill.size}>{skill.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default SkillsSection;
