# Free-AI

The real AI behind **Asian-AI** and APGA Internet. Free to use, no API key, no cost.

## Use Asian-AI now

Open **https://austintinw-hash.github.io/Free-AI/** in any browser.

1. Create a free account. Accounts stay in your browser.
2. Pick a mode on the new chat screen:
   - **Asian mode**: a strict, funny parent (Mummy) who roasts you about homework, grades and phone games. Ask a sum and you get the answer with a roast.
   - **Normal mode**: a patient learning helper.
3. Your chats save to your account in that browser.

The page runs a **real cloud language model** (Pollinations AI). It needs no install and no key. The free cloud tier allows about one reply every 45 seconds for each network. If it is busy, the page tells you to wait a little and try again.

## Files

- `index.html`: the Asian-AI web app, served by GitHub Pages.
- `cloud-ai.js`: free cloud AI helper. It calls the Pollinations OpenAI-compatible endpoint and returns the reply text.
- `local-ai.js`: runs a small chat model inside the browser with Transformers.js. No server, no key. The model downloads once from Hugging Face and stays cached in the browser.
- `free-ai-data.json`: roast, fact, joke, poem and story data for the built-in reply engine.

## Cloud AI helper

```js
import { chat } from "./cloud-ai.js";

const reply = await chat(
  [
    { role: "system", content: "You are Mummy, a funny Chinese parent." },
    { role: "user", content: "I got 62 on my science test." }
  ],
  { temperature: 0.85, maxTokens: 120 }
);
```

`chat(messages, options)` sends an OpenAI-style message list and resolves to the reply text.

- Endpoint: `https://text.pollinations.ai/openai`
- Model: `openai` (real cloud model; free tier)
- Options: `model`, `temperature`, `maxTokens`, `timeoutMs`, `referrer`
- A 429 reply means the free limit is used up for now. Show the message and let the user retry.

APGA Internet (the `index.html` in the APGA-Internet repo) has the same cloud helper built in, plus the local model runner and the built-in reply lists, so that app stays one single file.

## Local AI

`local-ai.js` exports `loadModel(modelId, onProgress)` and `generate(messages, options, onToken)`.

- Good models: `HuggingFaceTB/SmolLM2-135M-Instruct` (about 110 MB), `HuggingFaceTB/SmolLM2-360M-Instruct`, `onnx-community/Qwen2.5-0.5B-Instruct`, `onnx-community/Qwen2.5-1.5B-Instruct`.
- Fast WebGPU loading with `q4f16` needs the GPU feature `shader-f16`. Without it, the runner uses the CPU (WebAssembly) with `uint8`, `q4`, then `q8`.
- Small models like SmolLM2 135M can ramble. For roast-style replies, use a short system prompt, a few short examples, a low temperature (about 0.35) and few output tokens (about 40).

## Reply data

`free-ai-data.json` holds text pools and rules for the built-in engine in APGA Internet:

- `asianLines`: text, a pool of roasts for Asian mode.
- `asianRules`: list of `{ "match": "<regex>", "answers": ["..."] }`. The first rule that matches the user text is used.
- `normalRules`: the same shape, for Normal mode app answers.
- `facts`: list of `{ "match": "<regex>", "answer": "..." }`, checked after `normalRules`.
- `jokes`, `stories`: text pools.
- `poems`: list of line arrays. `{topic}` is replaced with a word from the user text.

In APGA Internet this data is built into `index.html`, so the app needs no extra files.
