import path from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import monkey from "vite-plugin-monkey";

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    // vite-plugin-monkey precisa ser o último plugin.
    monkey({
      entry: "src/main.tsx",
      userscript: {
        name: "React Userscript",
        namespace: "react-userscripts-shadcn",
        version: "1.0.0",
        description: "Userscript com React, Tailwind e shadcn/ui isolados em Shadow DOM.",
        // Troque pelos sites onde o script deve rodar.
        match: ["https://*.popmundo.com/*"],
        grant: "none",
      },
      build: {
        fileName: "react-userscript.user.js",
      },
    }),
  ],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src"),
    },
  },
});
