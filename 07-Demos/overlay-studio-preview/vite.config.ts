import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { createRequire } from "node:module";
import path from "node:path";
const require = createRequire(import.meta.url);
export default defineConfig({ plugins: [react()], root: __dirname, resolve: { alias: { react: path.dirname(require.resolve("react/package.json")), "react-dom": path.dirname(require.resolve("react-dom/package.json")) } } });
