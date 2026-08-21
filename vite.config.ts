import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath, URL } from "node:url";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const apiTarget = env.VITE_API_PROXY_TARGET || "http://127.0.0.1:9191";
  const commonTarget = env.VITE_COMMON_PROXY_TARGET || "http://127.0.0.1:8831";

  return {
    plugins: [react()],
    resolve: {
      alias: {
        "@": fileURLToPath(new URL("./src", import.meta.url)),
      },
    },
    server: {
      port: 3000,
      proxy: {
        "/apis": {
          target: apiTarget,
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/apis/, ""),
        },
        "/commons": {
          target: commonTarget,
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/commons/, ""),
        },
      },
    },
  };
});
