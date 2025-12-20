// Shared LLM model configuration used by both client UI and server action.

export const DEFAULT_LLM_MODEL = 'mistralai/devstral-2512:free';

const BASE_MODEL_OPTIONS = [
  {
    value: DEFAULT_LLM_MODEL,
    label: 'Devstral (free) — mistralai/devstral-2512:free',
  },
  {
    value: 'kwaipilot/kat-coder-pro:free',
    label: 'kwaipilot/kat-coder-pro:free',
  },
  {
    value: 'xiaomi/mimo-v2-flash:free',
    label: 'xiaomi/mimo-v2-flash:free',
  },
  {
    value: 'nvidia/nemotron-nano-12b-v2-vl:free',
    label: 'nvidia/nemotron-nano-12b-v2-vl:free',
  },
  {
    value: 'TNG:DeepSeek-R1T-Chimera:free',
    label: 'tngtech/deepseek-r1t-chimera:free',
  },
];

function parseCommaList(value) {
  if (!value) return [];
  return String(value)
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

export function getClientModelOptions() {
  // Allows adding custom models at build time, e.g.
  // NEXT_PUBLIC_LLM_MODELS="qwen/qwen-2.5-72b-instruct,meta-llama/llama-3.1-8b-instruct"
  const extra = parseCommaList(process.env.NEXT_PUBLIC_LLM_MODELS);
  const extrasAsOptions = extra.map((value) => ({ value, label: `Custom — ${value}` }));

  const seen = new Set();
  return [...BASE_MODEL_OPTIONS, ...extrasAsOptions].filter((opt) => {
    if (seen.has(opt.value)) return false;
    seen.add(opt.value);
    return true;
  });
}

export function getAllowedModelsForServer() {
  // Server-side allowlist: base options + extra models from env.
  // Prefer OPENROUTER_ALLOWED_MODELS for runtime control.
  const allowFromEnv = [
    ...parseCommaList(process.env.OPENROUTER_ALLOWED_MODELS),
    ...parseCommaList(process.env.NEXT_PUBLIC_LLM_MODELS),
  ];

  const allowed = new Set([
    ...BASE_MODEL_OPTIONS.map((o) => o.value),
    ...allowFromEnv,
  ]);

  return allowed;
}

export function normalizeRequestedModel(requestedModel) {
  const allowed = getAllowedModelsForServer();
  if (requestedModel && allowed.has(requestedModel)) return requestedModel;
  return DEFAULT_LLM_MODEL;
}
