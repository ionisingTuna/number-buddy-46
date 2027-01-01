// Static build for GitHub Pages, which serves the site from /number-buddy-46/.
// The default vite.config.ts is untouched, so the Lovable build is unchanged.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

export default defineConfig({
  vite: { base: "/number-buddy-46/" },
  tanstackStart: {
    spa: {
      enabled: true,
      maskPath: "/",
      prerender: { enabled: true, outputPath: "/index.html", crawlLinks: true, retryCount: 3 },
    },
  },
});
