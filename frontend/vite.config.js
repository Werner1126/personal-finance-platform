import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
export default defineConfig({
    plugins: [vue()],
    server: { proxy: { "/api": "http://localhost:8100", "/health": "http://localhost:8100" } },
    build: { rollupOptions: { output: { manualChunks: { vue: ["vue"], element: ["element-plus"] } } } }
});
