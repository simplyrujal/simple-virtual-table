import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// GitHub Pages serves project sites from /<repository-name>/. The deploy
// workflow sets DOCS_BASE from the repository name, so the site keeps working
// if the repository is renamed. Local builds fall back to the requested path.
const base = process.env.DOCS_BASE ?? "/simplevirtualtable/";

export default defineConfig({
  base,
  plugins: [react()],
  build: {
    outDir: "dist",
    sourcemap: false,
  },
});
