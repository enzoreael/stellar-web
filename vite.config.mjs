import { defineConfig } from "vite";
import { fileURLToPath, URL } from "node:url";

// Dev server only: the site is plain HTML, CSS and JS.
export default defineConfig({
    root: fileURLToPath(new URL(".", import.meta.url)),
    clearScreen: false,
    server: {
        port: 4321,
        open: true,
    },
});
