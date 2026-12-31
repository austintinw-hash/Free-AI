// Local AI runner for APGA Internet (https://github.com/austintinw-hash/Free-AI).
// It runs a small chat model fully in the browser with Transformers.js.
// No API key, no server and no money. The model downloads once, then the
// browser caches it on this computer.
//
// Good models to pick:
//   HuggingFaceTB/SmolLM2-135M-Instruct   about 110 MB on WebGPU (smallest)
//   HuggingFaceTB/SmolLM2-360M-Instruct   about 260 MB on WebGPU
//   onnx-community/Qwen2.5-0.5B-Instruct  about 490 MB on WebGPU
//   onnx-community/Qwen2.5-1.5B-Instruct  about 1.1 GB on WebGPU

const TRANSFORMERS_URL = "https://cdn.jsdelivr.net/npm/@huggingface/transformers@4";

let generator = null;
let currentModel = "";
let loadingModel = "";

export function loadedModel() {
  return currentModel;
}

export function modelLoading() {
  return loadingModel;
}

export function hasWebGpu() {
  return typeof navigator !== "undefined" && !!navigator.gpu;
}

// Fast WebGPU loading with q4f16 needs the GPU feature "shader-f16".
// Some graphics cards have WebGPU but not that feature, so check first.
async function canUseFastGpu() {
  if (!hasWebGpu()) return false;
  try {
    const adapter = await navigator.gpu.requestAdapter();
    return !!(adapter && adapter.features && adapter.features.has("shader-f16"));
  } catch (error) {
    return false;
  }
}

// Load a model. onProgress gets simple objects:
// { status: "download", percent, loaded, total } or { status: "note", note }.
export async function loadModel(modelId, onProgress) {
  if (generator && currentModel === modelId) return true;
  if (loadingModel) throw new Error("A model is already loading.");
  loadingModel = modelId;

  const report = (info) => {
    if (typeof onProgress !== "function") return;
    try {
      onProgress(info || {});
    } catch (error) {
      // ignore a broken callback
    }
  };
  const makeProgress = () => {
    const files = new Map();
    return (info) => {
      if (!info || !info.file) {
        report(info);
        return;
      }
      if (info.status === "progress" && info.total) {
        files.set(info.file, { loaded: info.loaded || 0, total: info.total });
        let loaded = 0;
        let total = 0;
        files.forEach((file) => {
          loaded += file.loaded;
          total += file.total;
        });
        report({ status: "download", percent: total ? Math.min(100, Math.round((loaded / total) * 100)) : 0, loaded, total });
      } else if (info.status === "done") {
        files.set(info.file, { loaded: info.total || 0, total: info.total || 0 });
        report({ status: "download", percent: 100, loaded: 0, total: 0 });
      }
    };
  };

  try {
    const { pipeline } = await import(TRANSFORMERS_URL);

    if (await canUseFastGpu()) {
      try {
        generator = await pipeline("text-generation", modelId, {
          device: "webgpu",
          dtype: "q4f16",
          progress_callback: makeProgress()
        });
      } catch (error) {
        report({ status: "note", note: "WebGPU did not work, so the model uses the CPU. It answers slower." });
        generator = null;
      }
    } else if (hasWebGpu()) {
      report({ status: "note", note: "This graphics card does not support the fast mode, so the model runs on the CPU. It answers slower." });
    }
    if (!generator) {
      let lastError = null;
      for (const dtype of ["uint8", "q4", "q8"]) {
        try {
          generator = await pipeline("text-generation", modelId, {
            device: "wasm",
            dtype,
            progress_callback: makeProgress()
          });
          break;
        } catch (error) {
          lastError = error;
          generator = null;
        }
      }
      if (!generator) throw lastError || new Error("Could not load the model on the CPU.");
    }

    currentModel = modelId;
    return true;
  } finally {
    loadingModel = "";
  }
}

// Ask the loaded model. messages uses the OpenAI chat shape:
// [{ role: "system" | "user" | "assistant", content: "..." }].
// onToken(textSoFar) runs as words arrive. Returns the full reply text.
export async function generate(messages, options, onToken) {
  if (!generator) throw new Error("Load the local model first.");
  const { TextStreamer } = await import(TRANSFORMERS_URL);
  const opts = options || {};

  let out = "";
  const streamer = new TextStreamer(generator.tokenizer, {
    skip_prompt: true,
    skip_special_tokens: true,
    callback_function: (token) => {
      out += token;
      if (typeof onToken === "function") {
        try {
          onToken(out);
        } catch (error) {
          // ignore a broken callback
        }
      }
    }
  });

  const result = await generator(messages, {
    max_new_tokens: opts.maxTokens || 220,
    do_sample: true,
    temperature: typeof opts.temperature === "number" ? opts.temperature : 0.7,
    top_p: typeof opts.topP === "number" ? opts.topP : 0.9,
    repetition_penalty: typeof opts.repetitionPenalty === "number" ? opts.repetitionPenalty : 1.1,
    streamer
  });

  let text = String(out || "").trim();
  if (!text && result && result[0] && typeof result[0].generated_text === "string") {
    text = result[0].generated_text.trim();
  }
  if (!text && result && result[0] && Array.isArray(result[0].generated_text)) {
    const last = result[0].generated_text[result[0].generated_text.length - 1];
    if (last && typeof last.content === "string") text = last.content.trim();
  }
  return text;
}
