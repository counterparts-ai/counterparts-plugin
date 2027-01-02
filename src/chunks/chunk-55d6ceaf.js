// @bun
import {
  promptKey
} from "./chunk-1dce11a4.js";

// src/adapters/codex/transcript.ts
import { readFileSync } from "fs";
var CODEX_STOP_OPENER = "Counterparts, before this session closes:";
var RECALL_TOOL_NAME = /(^|__|\.)recall$/;
function obj(v) {
  return v !== null && typeof v === "object" && !Array.isArray(v) ? v : null;
}
function textOf(content) {
  if (typeof content === "string")
    return content;
  if (!Array.isArray(content))
    return "";
  const parts = [];
  for (const item of content) {
    const o = obj(item);
    if (o === null)
      continue;
    const t = o["text"];
    if (typeof t === "string" && (o["type"] === "input_text" || o["type"] === "output_text" || o["type"] === "text"))
      parts.push(t);
  }
  return parts.join(`
`);
}
function provenancesOf(payload) {
  const meta = obj(payload["internal_chat_message_metadata_passthrough"]);
  const items = meta === null ? null : meta["content_item_metadata"];
  if (!Array.isArray(items))
    return [];
  const out = [];
  for (const it of items) {
    const p = obj(obj(it)?.["provenance"]);
    if (p !== null)
      out.push(p);
  }
  return out;
}
var HOOK_PROMPT = /^\s*<hook_prompt\b/;
var HARNESS_FRAME = /^\s*<(environment_context|user_instructions|turn_aborted|user_shell_command)\b/;
function userTurn(payload, text) {
  const prov = provenancesOf(payload);
  const hook = prov.some((p) => p["hook"] === true) || prov.length === 0 && HOOK_PROMPT.test(text);
  if (hook)
    return { source: text.includes(CODEX_STOP_OPENER) ? "ritual" : "plumbing" };
  if (prov.length > 0) {
    return prov.some((p) => p["type"] === "user") ? { source: "conversation" } : null;
  }
  return HARNESS_FRAME.test(text) ? null : { source: "conversation" };
}
function expansionIds(args) {
  let a = args;
  if (typeof args === "string") {
    try {
      a = JSON.parse(args);
    } catch {
      return [];
    }
  }
  const o = obj(a);
  if (o === null)
    return [];
  const out = [];
  if (typeof o["handle"] === "string")
    out.push(o["handle"]);
  if (Array.isArray(o["ids"])) {
    for (const id of o["ids"])
      if (typeof id === "string")
        out.push(id);
  }
  return out;
}
function parseCodexTranscript(raw) {
  const turns = [];
  const expansions = [];
  let corrupt = 0;
  let model;
  let originator;
  let source;
  let compactedAt;
  const lines = raw.split(`
`);
  for (let ordinal = 0;ordinal < lines.length; ordinal++) {
    const line = (lines[ordinal] ?? "").trim();
    if (line.length === 0)
      continue;
    let rec;
    try {
      rec = obj(JSON.parse(line));
    } catch {
      rec = null;
    }
    if (rec === null) {
      corrupt += 1;
      continue;
    }
    const type = rec["type"];
    const payload = obj(rec["payload"]) ?? {};
    if (type === "session_meta") {
      if (typeof payload["originator"] === "string")
        originator = payload["originator"];
      if (typeof payload["source"] === "string")
        source = payload["source"];
      if (typeof payload["model"] === "string" && payload["model"].length > 0)
        model = payload["model"];
      continue;
    }
    if (type === "turn_context") {
      if (typeof payload["model"] === "string" && payload["model"].length > 0)
        model = payload["model"];
      continue;
    }
    if (type === "compacted") {
      const at = typeof rec["timestamp"] === "string" ? Date.parse(rec["timestamp"]) : NaN;
      if (Number.isFinite(at))
        compactedAt = at;
      continue;
    }
    if (type !== "response_item")
      continue;
    const kind = payload["type"];
    if (kind === "function_call" || kind === "custom_tool_call") {
      const name = payload["name"];
      if (typeof name === "string" && RECALL_TOOL_NAME.test(name)) {
        const ids = expansionIds(payload["arguments"] ?? payload["input"]);
        if (ids.length > 0)
          expansions.push({ atTurn: turns.length, ids });
      }
      continue;
    }
    if (kind !== "message")
      continue;
    const role = payload["role"];
    const text = textOf(payload["content"]);
    if (text.trim().length === 0)
      continue;
    if (role === "assistant") {
      turns.push({ role: "assistant", text, source: "conversation", entry: ordinal });
      continue;
    }
    if (role !== "user")
      continue;
    const read = userTurn(payload, text);
    if (read === null)
      continue;
    if (read.source === "conversation" && provenancesOf(payload).some((p) => p["type"] === "user")) {
      const at = typeof rec["timestamp"] === "string" ? Date.parse(rec["timestamp"]) : NaN;
      turns.push({ role: "user", text, ...read, entry: ordinal, prompt: Number.isFinite(at) ? { key: promptKey(text), at, stampLimited: true } : { key: promptKey(text) } });
      continue;
    }
    turns.push({ role: "user", text, ...read, entry: ordinal });
  }
  return {
    turns,
    corrupt,
    expansions,
    ...model === undefined ? {} : { model },
    ...originator === undefined ? {} : { originator },
    ...source === undefined ? {} : { source },
    ...compactedAt === undefined ? {} : { compactedAt }
  };
}
function readCodexTranscript(path) {
  if (path === undefined || path.length === 0)
    return { turns: [], ok: true, reason: "absent", corrupt: 0, expansions: [] };
  let raw;
  try {
    raw = readFileSync(path, "utf8");
  } catch {
    return { turns: [], ok: false, reason: "unreadable", corrupt: 0, expansions: [] };
  }
  return { ...parseCodexTranscript(raw), ok: true, reason: "read" };
}

export { readCodexTranscript };
