import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import { forwardToGroq } from "./api/_groq-core.js";

// Serves /api/groq during `npm run dev`, mirroring the Vercel function, using GROQ_API_KEY from .env.
function groqDevApi(key) {
  return {
    name: "groq-dev-api",
    configureServer(server) {
      server.middlewares.use("/api/groq", async (req, res) => {
        const url = new URL(req.url, "http://localhost");
        const p = url.searchParams.get("path");
        const path = p === "models" || p === "status" ? p : "chat";
        let body = null;
        if (req.method === "POST") {
          const chunks = [];
          for await (const c of req) chunks.push(c);
          try { body = JSON.parse(Buffer.concat(chunks).toString() || "null"); } catch { body = null; }
        }
        try {
          const out = await forwardToGroq({ key, path, body });
          res.statusCode = out.status;
          res.setHeader("Content-Type", "application/json");
          res.end(JSON.stringify(out.json));
        } catch (e) {
          res.statusCode = 502;
          res.end(JSON.stringify({ error: { message: "Could not reach Groq: " + e.message } }));
        }
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  // "" prefix loads non-VITE_ vars too; they stay on the server and are NOT bundled into the client.
  const env = loadEnv(mode, process.cwd(), "");
  return {
    plugins: [react(), groqDevApi(env.GROQ_API_KEY)],
    server: { port: 5180, open: true },
  };
});
