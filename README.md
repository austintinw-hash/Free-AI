# Free-AI

Files for the AI of APGA Internet.

## Files

- `free-ai-data.json`: roast, fact, joke, poem and story data for the built-in reply engine.
- `local-ai.js`: runs a small real chat model inside the browser (Qwen2.5 0.5B or 1.5B, or any other Transformers.js text-generation model). No API key, no server, no cost. The model downloads once from Hugging Face and stays cached in the browser.

APGA Internet loads `local-ai.js` from jsDelivr:

`https://cdn.jsdelivr.net/gh/austintinw-hash/Free-AI@main/local-ai.js`

## Local AI

In the AI tab, open **AI settings** and press **Load local model**.

- WebGPU browsers (Chrome, Edge) run the model on the GPU with `q4f16`.
- Other browsers fall back to the CPU (WebAssembly) with `q4`. It works, but it is slower.
- First load downloads about 490 MB for the 0.5B model. Later loads come from the browser cache.
- Normal mode is told to act as a friendly learning helper. Asian mode keeps the parent roast voice.

## Reply data

Put `free-ai-data.json` in the first level of this repo, on the `main` branch.
APGA Internet loads it from:

`https://raw.githubusercontent.com/austintinw-hash/Free-AI/main/free-ai-data.json`

If that fails, it tries jsDelivr, then a local `free-ai-data.json` next to `index.html`.
If all of them fail, the small built-in lists still work.

## File shape

- `asianLines`: text, a pool of roasts for Asian mode.
- `asianRules`: list of `{ "match": "<regex>", "answers": ["..."] }`. The first rule that matches the user text is used.
- `normalRules`: the same shape, for Normal mode app answers.
- `facts`: list of `{ "match": "<regex>", "answer": "..." }`, checked after `normalRules`.
- `jokes`, `stories`: text pools.
- `poems`: list of line arrays. `{topic}` is replaced with a word from the user text.
- `greetings`: `{ "asian": [...], "normal": [...] }`.

Keep the JSON valid. Write `\\b` for a word boundary in a `match` string.
