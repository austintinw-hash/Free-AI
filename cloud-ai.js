// Free cloud AI for Asian-AI (https://github.com/austintinw-hash/Free-AI).
// It calls Pollinations AI, a free text API that needs no key. A real language
// model runs in the cloud, so any browser with internet can use it.
//
// Usage:
//   import { chat } from "./cloud-ai.js";
//   const reply = await chat([{ role: "user", content: "Hello" }]);
//
// options: { model, temperature, maxTokens, timeoutMs, signal }

export const CLOUD_AI_URL = "https://text.pollinations.ai/openai";
export const CLOUD_AI_MODEL = "openai";

export async function chat(messages, options) {
  const opts = options || {};
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), opts.timeoutMs || 45000);
  try {
    const response = await fetch(opts.url || CLOUD_AI_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: opts.model || CLOUD_AI_MODEL,
        messages,
        temperature: typeof opts.temperature === "number" ? opts.temperature : 0.7,
        max_tokens: opts.maxTokens || 300,
        private: true,
        referrer: opts.referrer || "asian-ai-free-ai"
      }),
      signal: opts.signal || controller.signal
    });
    if (response.status === 429) {
      throw new Error("Free cloud AI is busy. It allows one reply every 45 seconds. Wait a little, then try again.");
    }
    if (!response.ok) throw new Error("Cloud AI error: HTTP " + response.status);
    const data = await response.json();
    const choice = data && data.choices && data.choices[0];
    const text = choice && choice.message ? choice.message.content : "";
    return String(text || "").trim();
  } finally {
    clearTimeout(timeout);
  }
}

export function hasCloudAi() {
  return typeof fetch === "function";
}
