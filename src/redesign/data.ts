export interface Project {
  id: string;
  title: string;
  kind: string;
  badge?: string;
  blurb: string;
  points: string[];
  stack: string[];
  image?: string;
  visual?: "rail" | "gate";
  live?: string;
  code: string;
}

export const PROJECTS: Project[] = [
  {
    id: "01",
    title: "RailNiyojan",
    kind: "Full-stack",
    badge: "Smart India Hackathon project · SIH26027 · Team Aavart",
    blurb:
      "Three railway departments, one schedule, zero turf wars. A solver trims track closure by 62.6% and a human still signs off.",
    points: ["Placed 81 of 90 jobs on a test corridor", "Hackathon prototype, not a production system"],
    stack: ["Next.js", "Python", "OR-Tools"],
    visual: "rail",
    code: "https://github.com/cynox-66/Aavart",
  },
  {
    id: "02",
    title: "Faultline",
    kind: "Full-stack · Dev tool",
    blurb:
      "Ever changed one line and watched everything else catch fire? This shows the blast radius before you hit save.",
    points: ["Maps what depends on what, read-only", "Works as a CLI and an MCP server for AI coding tools"],
    stack: ["TypeScript", "React", "MCP", "Postgres"],
    image: "/faultline.webp",
    live: "https://faultlinehq.vercel.app",
    code: "https://github.com/cynox-66/faultline",
  },
  {
    id: "03",
    title: "Kachmo Studios",
    kind: "Web studio",
    blurb: "My web studio. Sites that load fast and look like someone actually cared.",
    points: ["Built, designed and deployed by me", "Includes concept builds for local brands"],
    stack: ["Next.js", "React", "Vercel"],
    image: "/kachmo.webp",
    live: "https://kachmo.in",
    code: "https://github.com/cynox-66",
  },
  {
    id: "04",
    title: "Meridian",
    kind: "Desktop app",
    blurb: "Notes and planner in one calm app. Works offline, keeps your data on your machine, never asks you to sign up.",
    points: ["Infinite canvas notes, daily tracking, reflection", "Electron + SQLite, local-first"],
    stack: ["Electron", "React", "SQLite"],
    image: "/meridian1.webp",
    code: "https://github.com/cynox-66/Meridian",
  },
  {
    id: "05",
    title: "TrueIntent",
    kind: "Full-stack · Fintech prototype",
    badge: "Razorpay AI Buildathon 2026 · test mode only",
    blurb: "AI agents shouldn't hold the wallet. This is the bouncer between an agent and your money. Fake money only, for now.",
    points: ["Re-checks every payment against what you actually approved", "Live payment keys are refused by design"],
    stack: ["TypeScript", "Postgres", "Razorpay"],
    visual: "gate",
    code: "https://github.com/cynox-66/TrueIntent",
  },
];

export const NODES = [
  { id: "ui", label: "Interface", note: "React, Next.js, GSAP", x: 0.12, y: 0.3,
    text: "The part you see and poke. Fast, accessible, a little bit showy where it earns it.",
    tags: ["React", "Next.js", "GSAP", "Electron"], used: ["Kachmo Studios", "Meridian", "This site"] },
  { id: "api", label: "API", note: "Node.js, Python, REST", x: 0.4, y: 0.18,
    text: "Typed endpoints, solvers and tool servers. Boring in the good way: it does what the contract says.",
    tags: ["Node.js", "Python", "REST", "OR-Tools"], used: ["RailNiyojan solver", "TrueIntent", "Faultline MCP"] },
  { id: "db", label: "Data", note: "Postgres, SQLite, Prisma", x: 0.62, y: 0.5,
    text: "Schemas I can explain later. Postgres for servers, SQLite when the data should stay on your machine.",
    tags: ["Postgres", "SQLite", "Prisma"], used: ["Meridian (local-first)", "TrueIntent", "Faultline"] },
  { id: "ai", label: "Agents", note: "MCP, LLM tooling", x: 0.34, y: 0.72,
    text: "I build tools for AI coding agents, and I work AI-assisted myself. Guardrails first, hype second.",
    tags: ["MCP", "LLM tooling"], used: ["Faultline MCP server", "TrueIntent payment checks"] },
  { id: "ship", label: "Deploy", note: "Vercel, Netlify, GitHub", x: 0.86, y: 0.26,
    text: "If it is not deployed it is a rumour. Previews on every branch, production on merge.",
    tags: ["Vercel", "Netlify", "GitHub", "npm"], used: ["Every project here"] },
];
export const EDGES: [string, string][] = [
  ["ui", "api"],
  ["api", "db"],
  ["api", "ai"],
  ["db", "ship"],
  ["ui", "ai"],
  ["api", "ship"],
];
