import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";
import { mcpPlugin } from "@lovable.dev/mcp-js/stacks/supabase/vite";
import seoPrerender from "./seo-prerender";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
  },
  plugins: [react(), mcpPlugin(), seoPrerender(), mode === "development" && componentTagger()].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
    dedupe: ["react", "react-dom", "react/jsx-runtime"],
  },
  build: {
    rollupOptions: {
      output: {
        // Libraries change rarely, the site's own code often. Keeping them in separate files lets returning
        // visitors reuse the cached libraries after each publish instead of downloading everything again.
        manualChunks(id) {
          // Only libraries the first page needs anyway; ones used by a single lazy page stay with that page.
          if (/[\\/]node_modules[\\/](react|react-dom|scheduler|react-router|react-router-dom|@remix-run|framer-motion|motion-dom|motion-utils|@supabase|iceberg-js|i18next|react-i18next|i18next-browser-languagedetector|@tanstack)[\\/]/.test(id)) return "vendor";
        },
      },
    },
  },
}));
