// Shared by the Vercel function (api/groq.js) and the Vite dev server (vite.config.js).
// The Groq key lives only in the server environment (GROQ_API_KEY); it is never sent to the browser.
const GROQ_URL = "https://api.groq.com/openai/v1";
const MAX_TOKENS = 8192; // reasoning models spend part of this on thinking

export async function forwardToGroq({ key, path, body }) {
  if (path === "status") return { status: 200, json: { configured: !!key } };
  if (!key) return { status: 503, json: { error: { message: "GROQ_API_KEY is not set on the server. Add it to .env (local) or Vercel env vars, or enter a key in Settings." } } };

  if (path === "models") {
    const r = await fetch(`${GROQ_URL}/models`, { headers: { Authorization: `Bearer ${key}` } });
    return { status: r.status, json: await r.json() };
  }

  // Chat completions: only pass through the fields the app uses, and cap output size.
  if (!body || !Array.isArray(body.messages)) return { status: 400, json: { error: { message: "messages[] required" } } };
  const payload = {
    model: body.model,
    messages: body.messages,
    temperature: typeof body.temperature === "number" ? body.temperature : 0.7,
    max_tokens: Math.min(Number(body.max_tokens) || MAX_TOKENS, MAX_TOKENS),
    ...(body.response_format ? { response_format: body.response_format } : {}),
    ...(["low", "medium", "high"].includes(body.reasoning_effort) ? { reasoning_effort: body.reasoning_effort } : {}),
  };
  const r = await fetch(`${GROQ_URL}/chat/completions`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
    body: JSON.stringify(payload),
  });
  return { status: r.status, json: await r.json() };
}
