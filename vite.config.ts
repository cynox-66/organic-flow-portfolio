import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { buildJsonLd, buildStaticHtml, buildLlmsTxt, buildSitemap, buildRobots } from "./src/redesign/seo";

// Injects structured data and a static semantic fallback into index.html and emits llms.txt, sitemap.xml and robots.txt
// from one source (src/redesign/seo.ts), so crawlers and the visible page cannot drift apart.
const seo = (): Plugin => ({
  name: "site-seo",
  transformIndexHtml(html) {
    const ld = JSON.stringify(buildJsonLd()).replace(/</g, "\\u003c");
    return html.replace("<!--SEO_JSONLD-->", `<script type="application/ld+json">${ld}</script>`).replace("<!--SEO_STATIC-->", buildStaticHtml());
  },
  generateBundle() {
    this.emitFile({ type: "asset", fileName: "llms.txt", source: buildLlmsTxt() });
    this.emitFile({ type: "asset", fileName: "sitemap.xml", source: buildSitemap() });
    this.emitFile({ type: "asset", fileName: "robots.txt", source: buildRobots() });
  },
});

export default defineConfig({
  server: { host: "::", port: 8080, hmr: { overlay: false } },
  plugins: [react(), seo()],
  resolve: { alias: { "@": path.resolve(__dirname, "./src") } },
  build: { target: "es2020", cssCodeSplit: false },
});
