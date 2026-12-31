# Free-AI

Data file for the built-in AI of APGA Internet.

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
