import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { TYPE, EASE, SPACING, ENTRANCE } from "@/lib/tokens";

gsap.registerPlugin(ScrollTrigger);

const ContactSection = () => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const footerRef = useRef<HTMLDivElement>(null);
  const [formData, setFormData] = useState({ name: "", email: "", message: "" });
  const [honeypot, setHoneypot] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const successCheckRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // ======== ONE master timeline for ALL contact section animations ========
      const masterTl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 80%",
          end: "top 10%",
          scrub: 1,
          invalidateOnRefresh: true,
        },
      });

      // ---- Header words: TRANSFORMATION entrance ----
      const headerWords = headerRef.current?.querySelectorAll(".contact-word");
      if (headerWords) {
        headerWords.forEach((word, i) => {
          masterTl.fromTo(
            word,
            ENTRANCE.headerWord.from,
            { ...ENTRANCE.headerWord.to, duration: 0.12 },
            i * 0.04
          );
        });
      }

      // ---- Form fields: transformation entrance ----
      const fields = formRef.current?.querySelectorAll(".form-field");
      if (fields) {
        fields.forEach((field, i) => {
          masterTl.fromTo(
            field,
            ENTRANCE.field.from,
            { ...ENTRANCE.field.to, duration: ENTRANCE.field.duration },
            0.28 + i * ENTRANCE.field.stagger
          );
        });
      }

      // ---- Footer: transformation entrance (subtle shift, already mostly visible) ----
      masterTl.fromTo(
        footerRef.current,
        { yPercent: 10, opacity: 0.5 },
        { yPercent: 0, opacity: 1, duration: 0.15 },
        0.55
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status === "sending" || status === "sent") return;

    setStatus("sending");
    setErrorMsg("");

    try {
      const res = await fetch("/api/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          website: honeypot, // honeypot field — bots fill it, humans don't
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Something went wrong");
      }

      setStatus("sent");
      setFormData({ name: "", email: "", message: "" });

      // Animate checkmark
      requestAnimationFrame(() => {
        if (successCheckRef.current) {
          const path = successCheckRef.current.querySelector("path");
          if (path) {
            const length = path.getTotalLength();
            gsap.set(path, { strokeDasharray: length, strokeDashoffset: length });
            gsap.to(path, {
              strokeDashoffset: 0,
              duration: 0.5,
              ease: "power3.out",
              delay: 0.1,
            });
          }
          gsap.fromTo(
            successCheckRef.current,
            { scale: 0.5, opacity: 0 },
            { scale: 1, opacity: 1, duration: 0.4, ease: "back.out(2)" }
          );
        }
      });

      // Reset after 4s
      setTimeout(() => setStatus("idle"), 4000);
    } catch (err: unknown) {
      setStatus("error");
      setErrorMsg(err instanceof Error ? err.message : "Something went wrong. Please try again.");
      setTimeout(() => setStatus("idle"), 3000);
    }
  };

  return (
    <section
      id="contact"
      ref={sectionRef}
      className="relative min-h-screen flex flex-col justify-center overflow-hidden"
      style={{
        background:
          "linear-gradient(180deg, var(--dm-bg-base) 0%, var(--dm-radial-warm) 30%, var(--dm-radial-peach) 60%, var(--dm-bg-contact-end) 100%)",
      }}
    >
      {/* Ambient blob — decorative, no scroll trigger */}
      <div
        className="absolute top-[20%] right-[10%] w-[400px] h-[400px] organic-blob opacity-[0.12]"
        style={{
          background:
            "radial-gradient(ellipse at 50% 50%, var(--dm-contact-blob-1) 0%, transparent 60%)",
          filter: "blur(60px)",
        }}
      />
      <div
        className="absolute bottom-[15%] left-[5%] w-[300px] h-[300px] organic-blob opacity-[0.1]"
        style={{
          background:
            "radial-gradient(ellipse at 50% 50%, var(--dm-contact-blob-2) 0%, transparent 60%)",
          filter: "blur(50px)",
          animationDelay: "-5s",
        }}
      />

      <div className="relative z-10 px-6 md:px-12 lg:px-20 max-w-5xl mx-auto w-full py-32">
        {/* Header */}
        <div ref={headerRef} className="mb-16 md:mb-24">
          <p
            className="font-body text-foreground/40 mb-6"
            style={{
              fontSize: TYPE.label.fontSize,
              letterSpacing: TYPE.label.letterSpacing,
              textTransform: TYPE.label.textTransform,
            }}
          >
            Let's connect
          </p>
          <h2
            className="font-display font-bold text-foreground"
            style={{
              fontSize: TYPE.h1.fontSize,
              lineHeight: 0.95,
              letterSpacing: TYPE.h1.letterSpacing,
            }}
          >
            <span className="contact-word inline-block mr-[0.3em] will-change-transform">Have</span>
            <span className="contact-word inline-block mr-[0.3em] will-change-transform">an</span>
            <span className="contact-word inline-block mr-[0.3em] will-change-transform">idea?</span>
            <br />
            <span className="contact-word inline-block mr-[0.3em] text-gradient-red will-change-transform">Let's</span>
            <span className="contact-word inline-block mr-[0.3em] text-gradient-red will-change-transform">make</span>
            <span className="contact-word inline-block text-gradient-red will-change-transform">it&nbsp;real.</span>
          </h2>
        </div>

        {/* Form */}
        <form
          ref={formRef}
          onSubmit={handleSubmit}
          className="max-w-xl space-y-8"
        >
          <div className="form-field will-change-transform">
            <input
              type="text"
              placeholder="Your name"
              required
              maxLength={100}
              value={formData.name}
              onChange={(e) => setFormData((f) => ({ ...f, name: e.target.value }))}
              className="w-full px-0 py-5 bg-transparent border-b border-foreground/15 font-body text-lg text-foreground placeholder:text-foreground/25 focus:outline-none focus:border-foreground/40 transition-colors duration-500"
            />
          </div>
          <div className="form-field will-change-transform">
            <input
              type="email"
              placeholder="Your email"
              required
              maxLength={255}
              value={formData.email}
              onChange={(e) => setFormData((f) => ({ ...f, email: e.target.value }))}
              className="w-full px-0 py-5 bg-transparent border-b border-foreground/15 font-body text-lg text-foreground placeholder:text-foreground/25 focus:outline-none focus:border-foreground/40 transition-colors duration-500"
            />
          </div>
          <div className="form-field will-change-transform">
            <textarea
              placeholder="Tell me about your project..."
              required
              maxLength={2000}
              rows={4}
              value={formData.message}
              onChange={(e) => setFormData((f) => ({ ...f, message: e.target.value }))}
              className="w-full px-0 py-5 bg-transparent border-b border-foreground/15 font-body text-lg text-foreground placeholder:text-foreground/25 focus:outline-none focus:border-foreground/40 transition-colors duration-500 resize-none"
            />
          </div>

          {/* Honeypot — invisible to humans, bots fill it */}
          <input
            type="text"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            style={{ position: "absolute", left: "-9999px", opacity: 0, height: 0, width: 0 }}
            value={honeypot}
            onChange={(e) => setHoneypot(e.target.value)}
          />

          <div className="form-field pt-4 will-change-transform">
            <button
              type="submit"
              disabled={status === "sending" || status === "sent"}
              className="group inline-flex items-center gap-3 px-10 py-4 rounded-full bg-foreground text-background font-display font-semibold text-sm tracking-wide transition-all duration-500 hover:scale-[1.03] hover:shadow-lg hover:shadow-foreground/10 disabled:opacity-50 disabled:hover:scale-100"
            >
              {status === "sending" ? (
                <>
                  <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeDasharray="31.4 31.4" />
                  </svg>
                  Sending...
                </>
              ) : status === "sent" ? (
                <>
                  <svg
                    ref={successCheckRef}
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    style={{ flexShrink: 0 }}
                  >
                    <path
                      d="M4 12L10 18L20 6"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  Message sent
                </>
              ) : (
                <>
                  Send message
                  <span className="inline-block transition-transform duration-500 group-hover:translate-x-1">
                    →
                  </span>
                </>
              )}
            </button>
          </div>
          {status === "sent" && (
            <p className="text-sm text-foreground/50 font-body animate-in fade-in duration-200">
              Message sent successfully. I'll get back to you soon.
            </p>
          )}
          {status === "error" && (
            <p className="text-sm text-foreground/60 font-body animate-in fade-in duration-200">
              {errorMsg || "Something went wrong. Please try again."}
            </p>
          )}
        </form>
      </div>

      {/* Footer — visible by default, NOT opacity-0 */}
      <div
        ref={footerRef}
        className="relative z-10 px-6 md:px-12 lg:px-20 pb-12 flex flex-col md:flex-row justify-between items-start md:items-end gap-6 max-w-5xl mx-auto w-full"
      >
        <div>
          <p className="font-display text-sm font-semibold text-foreground/40 tracking-wide">
            Dev Jaiswal
          </p>
          <p className="font-body text-xs text-foreground/25 mt-1">
            Engineered in code. Shipped with intent.
          </p>
        </div>
        <div className="flex gap-6">
          <a
            href="#"
            className="font-body text-sm text-foreground/40 link-underline hover:text-foreground/70 transition-colors duration-300"
          >
            GitHub
          </a>
          <a
            href="#"
            className="font-body text-sm text-foreground/40 link-underline hover:text-foreground/70 transition-colors duration-300"
          >
            LinkedIn
          </a>
          <a
            href="#"
            className="font-body text-sm text-foreground/40 link-underline hover:text-foreground/70 transition-colors duration-300"
          >
            Twitter
          </a>
        </div>
      </div>
    </section>
  );
};

export default ContactSection;
