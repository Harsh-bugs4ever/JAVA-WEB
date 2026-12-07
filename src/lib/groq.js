import { useEffect, useState } from "react";
import { DEFAULT_MODEL } from "./store.jsx";

const GROQ_URL = "https://api.groq.com/openai/v1";

// Preferred models, best first. Used when the configured model has been retired.
const PREFERRED = ["openai/gpt-oss-120b", "openai/gpt-oss-20b", "qwen/qwen3.8-27b"];
const NOT_CHAT = /whisper|tts|guard|orpheus|safeguard|allam|embed/i;
let autoModel = null; // model picked automatically after a model_not_found error

async function send(settings, model, messages, json, temperature) {
  const body = JSON.stringify({
    model,
    messages,
    temperature,
    ...(json ? { response_format: { type: "json_object" } } : {}),
    ...(/gpt-oss/.test(model) ? { reasoning_effort: "low" } : {}),
  });
  // With a key in Settings, call Groq directly; otherwise /api/groq adds GROQ_API_KEY server-side.
  return settings.apiKey
    ? fetch(`${GROQ_URL}/chat/completions`, { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${settings.apiKey}` }, body })
    : fetch("/api/groq", { method: "POST", headers: { "Content-Type": "application/json" }, body });
}

async function readError(res) {
  try { const e = (await res.json()).error || {}; return { code: e.code, msg: e.message || "" }; }
  catch { return { code: null, msg: "" }; }
}

export async function groqChat(settings, messages, { json = true, temperature = 0.7 } = {}) {
  let model = autoModel || settings.model || DEFAULT_MODEL;
  let res = await send(settings, model, messages, json, temperature);
  if (!res.ok) {
    let err = await readError(res);
    if (res.status === 404 || err.code === "model_not_found") {
      // The model was retired: pick the best available one and retry once.
      const ids = await groqModels(settings.apiKey).catch(() => []);
      const pick = PREFERRED.find(id => ids.includes(id)) || ids[0];
      if (pick && pick !== model) {
        autoModel = model = pick;
        res = await send(settings, model, messages, json, temperature);
        if (res.ok) return parse(res, json);
        err = await readError(res);
      }
    }
    throw new Error(`Groq error ${res.status}${err.msg ? " — " + err.msg : ""}`);
  }
  return parse(res, json);
}
export const activeModel = settings => autoModel || settings.model || DEFAULT_MODEL;

async function parse(res, json) {
  const text = (await res.json()).choices[0].message.content;
  return json ? JSON.parse(text) : text;
}

export async function groqModels(apiKey) {
  const res = apiKey
    ? await fetch(`${GROQ_URL}/models`, { headers: { Authorization: `Bearer ${apiKey}` } })
    : await fetch("/api/groq?path=models");
  if (!res.ok) throw new Error(`Could not load models (${res.status})`);
  return (await res.json()).data.map(m => m.id).filter(id => !NOT_CHAT.test(id)).sort();
}

// Does the server have GROQ_API_KEY? Cached for the session.
let statusPromise;
export function serverKeyStatus() {
  statusPromise ??= fetch("/api/groq?path=status")
    .then(r => (r.ok ? r.json() : { configured: false }))
    .then(j => !!j.configured)
    .catch(() => false);
  return statusPromise;
}

// Small hook so pages can react to it
export function useGroqReady(settings) {
  const [server, setServer] = useState(null);
  useEffect(() => { serverKeyStatus().then(setServer); }, []);
  return { ready: !!settings.apiKey || server === true, server, checking: server === null && !settings.apiKey };
}

export function generateMcqs(settings, { module, topics, difficulty, count }) {
  return groqChat(settings, [
    { role: "system", content: "You are an expert Java interviewer who writes precise, unambiguous multiple-choice questions. Reply ONLY with valid JSON." },
    {
      role: "user",
      content: `Create ${count} ${difficulty}-level MCQs on "${module.name}" covering: ${topics.join("; ")}. Mix conceptual, code-output and scenario questions. Each has exactly 4 options and one correct answer; vary the correct index. Put code in "code" (plain text, \\n newlines), not in "question". Return JSON: {"questions":[{"question":string,"code":string|null,"options":[string,string,string,string],"answer":number (0-3),"explanation":string,"subtopic":string}]}`,
    },
  ]).then(out => {
    const qs = (out.questions || []).filter(q => Array.isArray(q.options) && q.options.length === 4 && Number.isInteger(q.answer) && q.answer >= 0 && q.answer < 4);
    if (!qs.length) throw new Error("Groq returned no valid questions — try again.");
    return qs;
  });
}

export function generateProject(settings, { module, known }) {
  return groqChat(settings, [
    { role: "system", content: "You are a senior Java mentor. Reply ONLY with JSON." },
    {
      role: "user",
      content: `Design a hands-on mini application a learner should build right after finishing "${module.name}" (subtopics: ${module.subtopics.join(", ")}). Base idea: "${module.project}". They know: ${known.join(", ")}. Use only technologies they know. Return JSON: {"title":string,"description":string (2 sentences),"features":string[] (4-6),"tasks":string[] (6-10 concrete ordered build steps),"stretch":string[] (2-3)}`,
    },
  ]);
}
