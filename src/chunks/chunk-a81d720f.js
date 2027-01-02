// @bun
import {
  observerFromEnv
} from "./chunk-411b4fc9.js";
import {
  StaticEmbedderError,
  loadStaticModel,
  resolveStaticWeights
} from "./chunk-9b4d69b5.js";
import {
  bundledModelDir
} from "./chunk-92f1ae95.js";
import {
  hashText
} from "./chunk-797d98c2.js";

// src/adapters/claude-code/embed-client.ts
import { join } from "path";
function openEmbedder(config, opts = {}) {
  if (config.embedder?.enabled !== true)
    return null;
  if (config.observer === true)
    return null;
  return openStaticEmbedder(opts);
}
function identityCacheFor(config, env = process.env) {
  if (config.observer === true || observerFromEnv(env).on)
    return;
  if (config.dataDir === undefined || config.dataDir.length === 0)
    return;
  return join(config.dataDir, "cache", EMBEDDER_IDENTITY_FILE);
}
var EMBEDDER_IDENTITY_FILE = "embedder-identity.json";
function createStaticEmbedder(model, opts = {}) {
  const emit = opts.onEvent ?? (() => {});
  let hits = 0;
  let misses = 0;
  const identity = { model: model.model, dim: model.dim, rebuild: "inline" };
  let last = null;
  const compute = (text) => {
    if (last !== null && last.text === text) {
      hits += 1;
      return [...last.vec];
    }
    const vec = model.embed(text);
    last = vec === null ? null : { text, vec: [...vec] };
    if (vec === null) {
      misses += 1;
      emit("embed.static.empty", { hash: hashText(text), model: model.model });
    } else
      hits += 1;
    return vec;
  };
  const calibrated = WORD_NORM_CALIBRATED.has(model.model);
  const embed = Object.assign(compute, calibrated ? { identity, wordNorm: (word) => model.wordNorm(word) } : { identity });
  return {
    model: model.model,
    kind: "static",
    ...opts.weights === undefined ? {} : { weights: opts.weights },
    embed,
    vector: async (text) => text.length === 0 ? null : compute(text),
    warm: async (texts) => texts.filter((t) => t.length > 0).length,
    stats: () => ({ hits, misses, cached: 0, fetched: 0, failed: 0, lastFailures: [] })
  };
}
var WORD_NORM_CALIBRATED = new Set(["potion-base-8M"]);
function unavailableStaticEmbedder(code) {
  const embed = () => null;
  return {
    model: "static",
    kind: "static",
    unavailable: code,
    embed,
    vector: async () => null,
    warm: async () => 0,
    stats: () => ({ hits: 0, misses: 0, cached: 0, fetched: 0, failed: 0, lastFailures: [] })
  };
}
function openStaticEmbedder(opts = {}) {
  const emit = opts.onEvent ?? (() => {});
  const bundled = bundledModelDir();
  const found = resolveStaticWeights({
    ...opts.weightsDir === undefined ? {} : { dir: opts.weightsDir },
    ...opts.env === undefined ? {} : { env: opts.env },
    ...bundled === undefined ? {} : { packageDir: bundled }
  });
  if (found === null) {
    emit("embed.refused", { code: "NO_WEIGHTS", kind: "static" });
    return unavailableStaticEmbedder("NO_WEIGHTS");
  }
  try {
    const model = loadStaticModel({ dir: found.dir, ...opts.identityCache === undefined ? {} : { identityCache: opts.identityCache } });
    emit("embed.static.loaded", {
      model: model.model,
      dim: model.dim,
      source: found.source,
      ms: Math.round(model.loadMs)
    });
    return createStaticEmbedder(model, {
      weights: found.source,
      ...opts.onEvent === undefined ? {} : { onEvent: opts.onEvent }
    });
  } catch (err) {
    const code = err instanceof StaticEmbedderError ? err.code : "LOAD_FAILED";
    emit("embed.refused", { code, kind: "static", source: found.source });
    return unavailableStaticEmbedder(code);
  }
}

export { openEmbedder, identityCacheFor };
