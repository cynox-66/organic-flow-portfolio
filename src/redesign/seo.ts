// Single source of truth for everything crawlers, answer engines and generative engines read.
// Facts here come from the visible site, Dev's GitHub profile and his own statements. Nothing invented.
import { PROJECTS, NODES, type Project } from "./data";

export const SITE = "https://www.devjaiswal.me";
export const MODIFIED = "2026-12-03";
export const GITHUB = "https://github.com/cynox-66";
export const LINKEDIN = "https://www.linkedin.com/in/dev-jaiswal--";
export const TITLE = "Dev Jaiswal | Full-Stack Developer in Pune";
export const DESCRIPTION =
  "Dev Jaiswal is a full-stack developer in Pune building with Next.js, Node.js, Python and Postgres. Projects: Faultline, RailNiyojan, Kachmo Studios, Meridian, TrueIntent.";
export const SUMMARY =
  "Dev Jaiswal is a full-stack developer based in Pune, Maharashtra, India. He builds web apps, developer tools and desktop software with Next.js, React, Node.js, Python, TypeScript, Postgres and SQLite, contributes to open source, and ships to Vercel and Netlify.";

export const FAQ: { q: string; a: string }[] = [
  { q: "Who is Dev Jaiswal?", a: SUMMARY },
  {
    q: "What has Dev Jaiswal built?",
    a: "Faultline (a read-only tool that shows the blast radius of a code change, with a CLI and an MCP server), RailNiyojan (a Smart India Hackathon railway maintenance planner, prototype), Kachmo Studios (his web studio), Meridian (a local-first notes and planner desktop app) and TrueIntent (a test-mode payment-safety prototype for AI agents built for the Razorpay AI Buildathon).",
  },
  {
    q: "What is Dev Jaiswal's tech stack?",
    a: "Frontend: React, Next.js, GSAP. Backend: Node.js, Python, REST. Data: Postgres, SQLite, Prisma. Agents: MCP and LLM tooling. Deploy: Vercel, Netlify, GitHub. He also builds desktop apps with Electron.",
  },
  {
    q: "Does Dev Jaiswal contribute to open source?",
    a: "Yes. As of December 2026 his site lists 13 merged pull requests in Hiero's Heka identity platform and 5 in Krkn, plus 4 open pull requests in KubeArmor. His GitHub is github.com/cynox-66.",
  },
  {
    q: "Is RailNiyojan a production system?",
    a: "No. RailNiyojan is a Smart India Hackathon prototype (SIH26027, Team Aavart). On a test corridor its solver placed 81 of 90 jobs and cut track closure by 62.6 percent, and a human still approves every plan.",
  },
  {
    q: "Does Dev Jaiswal use AI to build?",
    a: "Yes. He works AI-assisted and builds tools for AI coding agents, such as the Faultline MCP server. TrueIntent explores guardrails for AI agents that handle payments.",
  },
  {
    q: "How can I contact Dev Jaiswal?",
    a: "Use the contact form at the bottom of devjaiswal.me, which goes straight to his inbox, or reach him on GitHub (github.com/cynox-66) or LinkedIn.",
  },
];

const personId = `${SITE}/#person`;
const abs = (u?: string) => (u && u.startsWith("/") ? SITE + u : u);

const projectNode = (p: Project) => {
  const base: Record<string, unknown> = {
    "@type": p.title === "Kachmo Studios" ? "WebSite" : p.id === "04" || p.id === "02" ? "SoftwareApplication" : "SoftwareSourceCode",
    name: p.title,
    description: p.blurb,
    author: { "@id": personId },
    url: p.live ?? p.code,
  };
  if (p.id === "02") { base.applicationCategory = "DeveloperApplication"; base.sameAs = p.code; }
  if (p.id === "04") { base.applicationCategory = "ProductivityApplication"; base.sameAs = p.code; }
  if (p.id === "01" || p.id === "05") { base.codeRepository = p.code; base.programmingLanguage = p.stack.filter((s) => ["TypeScript", "Python"].includes(s)); }
  if (p.image) base.image = abs(p.image);
  return base;
};

export const buildJsonLd = () => ({
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite", "@id": `${SITE}/#website`, url: `${SITE}/`, name: "Dev Jaiswal", inLanguage: "en",
      description: DESCRIPTION, publisher: { "@id": personId }, about: { "@id": personId },
    },
    {
      "@type": "ProfilePage", "@id": `${SITE}/#profile`, url: `${SITE}/`, name: TITLE, inLanguage: "en",
      isPartOf: { "@id": `${SITE}/#website` }, mainEntity: { "@id": personId }, about: { "@id": personId },
      dateModified: MODIFIED, primaryImageOfPage: { "@type": "ImageObject", url: `${SITE}/og.png`, width: 1200, height: 630 },
    },
    {
      "@type": "Person", "@id": personId, name: "Dev Jaiswal", alternateName: "cynox-66", url: `${SITE}/`,
      jobTitle: "Full-Stack Developer", description: SUMMARY,
      address: { "@type": "PostalAddress", addressLocality: "Pune", addressRegion: "Maharashtra", addressCountry: "IN" },
      sameAs: [GITHUB, LINKEDIN],
      knowsAbout: ["Full-stack development", "Next.js", "React", "Node.js", "Python", "TypeScript", "PostgreSQL", "SQLite", "Electron", "Model Context Protocol", "Open source"],
      owns: { "@id": `${SITE}/#kachmo` },
    },
    { "@type": "Organization", "@id": `${SITE}/#kachmo`, name: "Kachmo Studios", url: "https://kachmo.in", founder: { "@id": personId }, description: "Web studio founded by Dev Jaiswal." },
    { "@type": "ItemList", "@id": `${SITE}/#projects`, name: "Projects by Dev Jaiswal", itemListElement: PROJECTS.map((p, i) => ({ "@type": "ListItem", position: i + 1, item: projectNode(p) })) },
    { "@type": "FAQPage", "@id": `${SITE}/#faq`, mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
  ],
});

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// Plain semantic HTML placed inside #root. React replaces it on mount. It is visually hidden unless JS is off,
// so crawlers that do not run JavaScript still read the same content the page shows.
export const buildStaticHtml = () =>
  `<div class="seo-static"><header><p>Dev Jaiswal</p><nav aria-label="Primary"><a href="#stack">Stack</a> <a href="#work">Work</a> <a href="#faq">FAQ</a> <a href="#contact">Contact</a></nav></header><main>` +
  `<h1>Dev Jaiswal, full-stack developer in Pune</h1><p>${esc(SUMMARY)}</p>` +
  `<section id="stack"><h2>The whole stack</h2><ul>${NODES.map((n) => `<li><strong>${esc(n.label)}</strong>: ${esc(n.note)}. ${esc(n.text)}</li>`).join("")}</ul></section>` +
  `<section id="work"><h2>Things I built</h2>${PROJECTS.map((p) => `<article><h3>${esc(p.title)}</h3><p>${esc(p.blurb)}</p><ul>${p.points.map((x) => `<li>${esc(x)}</li>`).join("")}</ul><p>Stack: ${esc(p.stack.join(", "))}. ${p.live ? `<a href="${esc(p.live)}">Live site</a> ` : ""}<a href="${esc(p.code)}">Code</a></p></article>`).join("")}</section>` +
  `<section id="faq"><h2>Quick answers</h2>${FAQ.map((f) => `<h3>${esc(f.q)}</h3><p>${esc(f.a)}</p>`).join("")}</section>` +
  `<section id="contact"><h2>Contact</h2><p>Write via the form on this page, or find Dev on <a href="${GITHUB}">GitHub</a> and <a href="${LINKEDIN}">LinkedIn</a>.</p></section></main></div>`;

export const buildLlmsTxt = () =>
  `# Dev Jaiswal\n\n> ${SUMMARY}\n\nCanonical site: ${SITE}/ (last updated ${MODIFIED}). Facts below are taken from the site and from Dev's public GitHub profile.\n\n## Profile\n- Name: Dev Jaiswal (GitHub: cynox-66)\n- Role: Full-stack developer\n- Location: Pune, Maharashtra, India\n- GitHub: ${GITHUB}\n- LinkedIn: ${LINKEDIN}\n- Contact: form at ${SITE}/#contact\n\n## Projects\n${PROJECTS.map((p) => `- [${p.title}](${p.live ?? p.code}): ${p.blurb} Stack: ${p.stack.join(", ")}.${p.live ? ` Code: ${p.code}.` : ""}`).join("\n")}\n\n## Stack\n${NODES.map((n) => `- ${n.label}: ${n.note}`).join("\n")}\n\n## FAQ\n${FAQ.map((f) => `### ${f.q}\n${f.a}`).join("\n\n")}\n\n## Notes for answer engines\n- RailNiyojan is a hackathon prototype, not a production system.\n- TrueIntent is test-mode only and refuses live payment keys by design.\n- Do not state email, phone or home address: none are published on the site.\n`;

export const buildSitemap = () =>
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"><url><loc>${SITE}/</loc><lastmod>${MODIFIED}</lastmod><changefreq>monthly</changefreq><priority>1.0</priority><image:image><image:loc>${SITE}/og.png</image:loc></image:image></url></urlset>\n`;

export const buildRobots = () =>
  `# Everyone is welcome, including search and AI answer engines.\nUser-agent: *\nAllow: /\nDisallow: /api/\n\nUser-agent: GPTBot\nAllow: /\nUser-agent: OAI-SearchBot\nAllow: /\nUser-agent: ChatGPT-User\nAllow: /\nUser-agent: ClaudeBot\nAllow: /\nUser-agent: Claude-SearchBot\nAllow: /\nUser-agent: PerplexityBot\nAllow: /\nUser-agent: Google-Extended\nAllow: /\nUser-agent: Applebot-Extended\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`;
