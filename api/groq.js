// Vercel serverless function: POST /api/groq (chat), GET /api/groq?path=models|status
import { forwardToGroq } from "./_groq-core.js";

export default async function handler(req, res) {
  const path = req.query.path === "models" || req.query.path === "status" ? req.query.path : "chat";
  if (path === "chat" && req.method !== "POST") return res.status(405).json({ error: { message: "Use POST" } });
  try {
    const out = await forwardToGroq({ key: process.env.GROQ_API_KEY, path, body: req.body });
    res.status(out.status).json(out.json);
  } catch (e) {
    res.status(502).json({ error: { message: "Could not reach Groq: " + e.message } });
  }
}
