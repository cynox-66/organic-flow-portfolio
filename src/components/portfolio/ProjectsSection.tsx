import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const projects = [
  {
    title: "Solstice",
    subtitle: "Interactive Data Platform",
    description:
      "A real-time analytics dashboard with fluid data visualizations, designed for clarity at scale. Built with WebGL particle systems and streaming data pipelines.",
    tags: ["React", "D3.js", "WebGL", "Node.js"],
    gradient: "linear-gradient(135deg, hsl(14, 100%, 83%) 0%, hsl(45, 100%, 70%) 100%)",
    year: "2025",
  },
  {
    title: "Meridian",
    subtitle: "Creative Agency Website",
    description:
      "An award-winning agency site with scroll-driven storytelling, 3D transitions, and a custom CMS. Every interaction feels intentional and choreographed.",
    tags: ["Next.js", "Three.js", "GSAP", "Sanity"],
    gradient: "linear-gradient(135deg, hsl(45, 100%, 70%) 0%, hsl(0, 100%, 68%) 100%)",
    year: "2024",
  },
  {
    title: "Aurelia",
    subtitle: "E-Commerce Experience",
    description:
      "A luxury fashion platform where browsing feels like flipping through a magazine. Kinetic typography, smooth page transitions, and an obsessive attention to detail.",
    tags: ["React", "Framer Motion", "Shopify", "TypeScript"],
    gradient: "linear-gradient(135deg, hsl(0, 100%, 68%) 0%, hsl(14, 100%, 83%) 100%)",
    year: "2024",
  },
];

const ProjectsSection = () => {
  const sectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const projectEls = sectionRef.current?.querySelectorAll(".project-block");
      if (!projectEls) return;

      projectEls.forEach((el, i) => {
        const title = el.querySelector(".project-title");
        const info = el.querySelector(".project-info");
        const bgText = el.querySelector(".project-bg-text");
        const direction = i % 2 === 0 ? 1 : -1;

        // Title slide in
        gsap.fromTo(
          title,
          { x: 80 * direction, opacity: 0 },
          {
            x: 0,
            opacity: 1,
            scrollTrigger: {
              trigger: el,
              start: "top 75%",
              end: "top 30%",
              scrub: 1,
            },
          }
        );

        // Info slide from opposite
        gsap.fromTo(
          info,
          { x: -60 * direction, opacity: 0 },
          {
            x: 0,
            opacity: 1,
            scrollTrigger: {
              trigger: el,
              start: "top 65%",
              end: "top 25%",
              scrub: 1,
            },
          }
        );

        // Background text parallax
        gsap.to(bgText, {
          y: -100,
          scrollTrigger: {
            trigger: el,
            start: "top bottom",
            end: "bottom top",
            scrub: 2,
          },
        });

        // Pin the first project
        if (i === 0) {
          ScrollTrigger.create({
            trigger: el,
            start: "top top",
            end: "+=50%",
            pin: true,
          });
        }
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section id="projects" ref={sectionRef} className="relative">
      <div className="px-6 md:px-12 py-20 max-w-7xl mx-auto">
        <p className="font-display text-sm uppercase tracking-[0.3em] text-muted-foreground mb-4">
          Selected work
        </p>
        <h2 className="font-display text-4xl md:text-6xl font-bold text-foreground mb-20">
          Projects that
          <br />
          <span className="text-gradient-peach">push boundaries.</span>
        </h2>
      </div>

      {projects.map((project, i) => (
        <div
          key={i}
          className="project-block relative min-h-screen flex items-center overflow-hidden"
        >
          {/* Gradient background */}
          <div
            className="absolute inset-0 opacity-10"
            style={{ background: project.gradient }}
          />

          {/* Background text */}
          <div className="project-bg-text absolute inset-0 flex items-center justify-center pointer-events-none select-none">
            <span className="font-display text-[12rem] md:text-[20rem] font-extrabold text-foreground/[0.03] whitespace-nowrap">
              {project.title}
            </span>
          </div>

          <div className="relative z-10 px-6 md:px-12 max-w-7xl mx-auto w-full">
            <div
              className={`flex flex-col ${i % 2 === 0 ? "md:flex-row" : "md:flex-row-reverse"} items-center gap-12 md:gap-20`}
            >
              {/* Project visual placeholder */}
              <div className="project-title flex-1 w-full">
                <div
                  className="w-full aspect-[4/3] rounded-2xl"
                  style={{
                    background: project.gradient,
                    opacity: 0.6,
                  }}
                />
              </div>

              {/* Project info */}
              <div className="project-info flex-1 w-full max-w-lg">
                <span className="font-body text-sm text-muted-foreground uppercase tracking-widest">
                  {project.year}
                </span>
                <h3 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold text-foreground mt-2 mb-2">
                  {project.title}
                </h3>
                <p className="font-display text-lg text-primary font-medium mb-4">
                  {project.subtitle}
                </p>
                <p className="font-body text-muted-foreground leading-relaxed mb-6">
                  {project.description}
                </p>
                <div className="flex flex-wrap gap-2">
                  {project.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-4 py-1.5 rounded-full border border-foreground/10 text-sm font-body text-muted-foreground"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      ))}
    </section>
  );
};

export default ProjectsSection;
