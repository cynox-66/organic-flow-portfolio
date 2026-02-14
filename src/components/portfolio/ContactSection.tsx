import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const ContactSection = () => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const [formData, setFormData] = useState({ name: "", email: "", message: "" });
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");

  useEffect(() => {
    const ctx = gsap.context(() => {
      const els = sectionRef.current?.querySelectorAll(".contact-reveal");
      if (!els) return;

      els.forEach((el, i) => {
        gsap.fromTo(
          el,
          { y: 40, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top 70%",
              end: "top 30%",
              scrub: 1,
            },
          }
        );
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("sending");

    // Placeholder — will be wired to Supabase Edge Function later
    try {
      await new Promise((resolve) => setTimeout(resolve, 1500));
      setStatus("sent");
      setFormData({ name: "", email: "", message: "" });
    } catch {
      setStatus("error");
    }
  };

  return (
    <section
      id="contact"
      ref={sectionRef}
      className="relative min-h-screen flex items-center grain-overlay overflow-hidden"
      style={{
        background:
          "linear-gradient(180deg, hsl(40, 33%, 97%) 0%, hsl(0, 80%, 90%) 40%, hsl(0, 100%, 68%) 100%)",
      }}
    >
      <div className="relative z-10 px-6 md:px-12 max-w-4xl mx-auto w-full py-32">
        <div className="contact-reveal text-center mb-16">
          <p className="font-display text-sm uppercase tracking-[0.3em] text-foreground/60 mb-4">
            Let's connect
          </p>
          <h2 className="font-display text-4xl md:text-6xl lg:text-7xl font-bold text-foreground leading-tight">
            Have an idea?
            <br />
            <span className="text-gradient-red">Let's make it real.</span>
          </h2>
        </div>

        <form
          ref={formRef}
          onSubmit={handleSubmit}
          className="contact-reveal space-y-6 max-w-lg mx-auto"
        >
          <div>
            <input
              type="text"
              placeholder="Your name"
              required
              maxLength={100}
              value={formData.name}
              onChange={(e) => setFormData((f) => ({ ...f, name: e.target.value }))}
              className="w-full px-0 py-4 bg-transparent border-b border-foreground/20 font-body text-foreground placeholder:text-foreground/30 focus:outline-none focus:border-foreground/60 transition-colors"
            />
          </div>
          <div>
            <input
              type="email"
              placeholder="Your email"
              required
              maxLength={255}
              value={formData.email}
              onChange={(e) => setFormData((f) => ({ ...f, email: e.target.value }))}
              className="w-full px-0 py-4 bg-transparent border-b border-foreground/20 font-body text-foreground placeholder:text-foreground/30 focus:outline-none focus:border-foreground/60 transition-colors"
            />
          </div>
          <div>
            <textarea
              placeholder="Tell me about your project..."
              required
              maxLength={1000}
              rows={4}
              value={formData.message}
              onChange={(e) => setFormData((f) => ({ ...f, message: e.target.value }))}
              className="w-full px-0 py-4 bg-transparent border-b border-foreground/20 font-body text-foreground placeholder:text-foreground/30 focus:outline-none focus:border-foreground/60 transition-colors resize-none"
            />
          </div>
          <div className="pt-4">
            <button
              type="submit"
              disabled={status === "sending"}
              className="px-10 py-4 rounded-full bg-foreground text-background font-display font-semibold text-sm tracking-wide hover:scale-105 transition-transform duration-300 disabled:opacity-50"
            >
              {status === "sending"
                ? "Sending..."
                : status === "sent"
                  ? "Sent! ✓"
                  : "Send message"}
            </button>
          </div>
          {status === "error" && (
            <p className="text-sm text-foreground/70 font-body">
              Something went wrong. Please try again.
            </p>
          )}
        </form>
      </div>
    </section>
  );
};

export default ContactSection;
