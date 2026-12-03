import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "node:path";
import fs from "node:fs";
import { viteSingleFile } from "vite-plugin-singlefile";

const BKLIT = "/home/claude/src/bklit-ui";
const BKLIT_WEB = `${BKLIT}/apps/web`;
const exts = ["", ".tsx", ".ts", ".jsx", ".js", ".json", "/index.tsx", "/index.ts"];
const tryFile = (p: string) => { for (const e of exts) { const f = p + e; if (fs.existsSync(f) && fs.statSync(f).isFile()) return f; } return null; };

// "@/..." means different roots for the gallery and for bklit's web app.
function scopedAt(): Plugin {
  return {
    name: "scoped-at-alias",
    enforce: "pre",
    resolveId(id, importer) {
      if (!id.startsWith("@/")) return null;
      if (/components\/charts\/(chart-example-frame|featured-chart-hero|chart-gallery-sidebar)$/.test(id) && importer?.startsWith(BKLIT)) return path.resolve("src/shims/bklit-chrome.tsx");
      const root = importer && importer.startsWith(BKLIT) ? BKLIT_WEB : path.resolve("src");
      return tryFile(path.join(root, id.slice(2)));
    },
  };
}

export default defineConfig({
  base: "./",
  plugins: [scopedAt(), react(), tailwindcss(), viteSingleFile()],
  resolve: {
    dedupe: ["react", "react-dom", "react/jsx-runtime"],
    alias: [
      { find: /^@bklitui\/studio(\/.*)?$/, replacement: path.resolve("src/shims/bklit-studio.ts") },
      { find: "next/image", replacement: path.resolve("src/shims/next-image.tsx") },
      { find: "next/link", replacement: path.resolve("src/shims/next-link.tsx") },
      { find: "next-themes", replacement: path.resolve("src/shims/next-themes.ts") },
      { find: "next/navigation", replacement: path.resolve("src/shims/next-navigation.ts") },
      { find: "next/dynamic", replacement: path.resolve("src/shims/next-dynamic.tsx") },
    ],
  },
  server: { fs: { allow: [".", BKLIT] } },
  build: { chunkSizeWarningLimit: 6000, assetsInlineLimit: 100000 },
});
