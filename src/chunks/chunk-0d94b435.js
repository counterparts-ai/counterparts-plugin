// @bun
import {
  EXPANSIONS_SALT_FILE,
  SESSIONS_DIR,
  canonicalScope
} from "./chunk-ade0ea37.js";
import {
  realpathDeep
} from "./chunk-04a2ee62.js";

// src/adapters/expansions.ts
import { createHash, randomBytes } from "crypto";
import { appendFileSync, mkdirSync, readFileSync, renameSync, statSync, writeFileSync } from "fs";
import { join } from "path";
var EXPANSIONS_FILE = "expansions.jsonl";
var EXPANSION_TTL_MS = 24 * 60 * 60 * 1000;
var EXPANSIONS_MAX_BYTES = 64 * 1024;
var EXPANSIONS_KEEP = 256;
function expansionsPath(dataDir) {
  return join(dataDir, SESSIONS_DIR, EXPANSIONS_FILE);
}
var SALT_BYTES = 16;
function expansionsSaltPath(dataDir) {
  return join(dataDir, SESSIONS_DIR, EXPANSIONS_SALT_FILE);
}
function expansionSalt(dataDir) {
  return saltFrom(dataDir, true);
}
function readExpansionSalt(dataDir) {
  return saltFrom(dataDir, false);
}
function saltFrom(dataDir, mint) {
  const path = expansionsSaltPath(dataDir);
  for (let attempt = 0;attempt < 2; attempt += 1) {
    let salt = null;
    try {
      salt = readFileSync(path, "utf8").trim();
    } catch {}
    if (salt !== null)
      return salt.length === SALT_BYTES * 2 ? salt : null;
    if (attempt === 1 || !mint)
      return null;
    try {
      mkdirSync(join(dataDir, SESSIONS_DIR), { recursive: true });
      writeFileSync(path, `${randomBytes(SALT_BYTES).toString("hex")}
`, {
        encoding: "utf8",
        mode: 384,
        flag: "wx"
      });
    } catch {}
  }
  return null;
}
function handleKey(handle, salt) {
  return createHash("sha256").update(salt).update("\x00").update(handle.trim().toLowerCase()).digest("hex").slice(0, 16);
}
function recordHandleResolution(dataDir, input) {
  const handle = input.handle.trim();
  if (handle.length === 0)
    return false;
  if (input.id !== null && input.id.length === 0)
    return false;
  const salt = expansionSalt(dataDir);
  if (salt === null)
    return false;
  const record = {
    key: handleKey(handle, salt),
    id: input.id,
    at: input.at ?? Date.now(),
    ...input.scope === undefined || input.scope.length === 0 ? {} : { scope: canonicalScope(input.scope) }
  };
  const path = expansionsPath(dataDir);
  try {
    mkdirSync(join(dataDir, SESSIONS_DIR), { recursive: true });
    const line = `${JSON.stringify(record)}
`;
    let size = 0;
    try {
      size = statSync(path).size;
    } catch {}
    if (size + line.length > EXPANSIONS_MAX_BYTES)
      compactExpansions(path, record.at);
    appendFileSync(path, line, { encoding: "utf8", mode: 384 });
  } catch {
    return false;
  }
  return true;
}
function readHandleResolutions(dataDir, opts = {}) {
  const now = opts.now ?? Date.now();
  const ttl = opts.ttlMs ?? EXPANSION_TTL_MS;
  const since = opts.since;
  const want = opts.scope === undefined || opts.scope.length === 0 ? null : canonicalScope(opts.scope);
  const map = new Map;
  const salt = expansionSalt(dataDir);
  if (salt === null)
    return { map, salt: "", ok: false, reason: "unreadable" };
  let raw;
  try {
    raw = readFileSync(expansionsPath(dataDir), "utf8");
  } catch (err) {
    const absent = err?.code === "ENOENT";
    return { map, salt, ok: false, reason: absent ? "absent" : "unreadable" };
  }
  const parsed = parseLines(raw);
  for (const record of parsed.records) {
    if (now - record.at > ttl)
      continue;
    if (want !== null && !scopeMatches(record.scope, want))
      continue;
    if (since !== undefined && record.at < since)
      continue;
    map.set(record.key, record.id);
  }
  if (parsed.lines > 0 && parsed.records.length === 0) {
    return { map, salt, ok: false, reason: "corrupt" };
  }
  return { map, salt, ok: true, reason: "ok" };
}
function scopeMatches(scope, want) {
  if (scope === undefined)
    return false;
  return scope === want || canonicalScope(scope) === want;
}
function translateExpansions(expansions, resolutions, salt) {
  if (resolutions.size === 0)
    return [...expansions];
  return expansions.map((raw) => resolutions.get(handleKey(raw, salt)) ?? raw);
}
function countTranslated(expansions, resolutions, salt) {
  let n = 0;
  for (const raw of expansions) {
    const to = resolutions.get(handleKey(raw, salt));
    if (to !== undefined && to !== null && to !== raw.trim())
      n += 1;
  }
  return n;
}
function compactExpansions(path, now, duringWindow) {
  let buf;
  try {
    buf = readFileSync(path);
  } catch {
    return;
  }
  const offset = buf.length;
  const live = new Map;
  for (const record of parseLines(buf.toString("utf8")).records) {
    if (now - record.at > EXPANSION_TTL_MS)
      continue;
    live.set(record.key, record);
  }
  const keep = [...live.values()].sort((a, b) => a.at - b.at).slice(-EXPANSIONS_KEEP);
  const tmp = `${path}.${String(process.pid)}.tmp`;
  try {
    writeFileSync(tmp, keep.map((r) => `${JSON.stringify(r)}
`).join(""), {
      encoding: "utf8",
      mode: 384
    });
    duringWindow?.();
    const after = readFileSync(path);
    if (after.length > offset)
      appendFileSync(tmp, after.subarray(offset), { mode: 384 });
    renameSync(tmp, path);
  } catch {}
}
function parseLines(raw) {
  const records = [];
  let lines = 0;
  for (const line of raw.split(`
`)) {
    if (line.trim().length === 0)
      continue;
    lines += 1;
    let parsed;
    try {
      parsed = JSON.parse(line);
    } catch {
      continue;
    }
    const record = parseRecord(parsed);
    if (record !== null)
      records.push(record);
  }
  return { records, lines };
}
function parseRecord(raw) {
  if (raw === null || typeof raw !== "object" || Array.isArray(raw))
    return null;
  const rec = raw;
  const key = rec["key"];
  const id = rec["id"];
  const at = rec["at"];
  if (typeof key !== "string" || key.length === 0)
    return null;
  if (id !== null && (typeof id !== "string" || id.length === 0))
    return null;
  if (typeof at !== "number" || !Number.isFinite(at))
    return null;
  const scope = rec["scope"];
  return {
    key,
    id,
    at,
    ...typeof scope === "string" && scope.length > 0 ? { scope } : {}
  };
}

// src/adapters/store-id.ts
import { createHash as createHash2 } from "crypto";
var STORE_ID_PREFIX = "st_";
var STORE_ID_RE = /^st_[0-9a-f]{16}$/;
function storeId(dir, opts = {}) {
  const salt = opts.mint === true ? expansionSalt(dir) : readExpansionSalt(dir);
  if (salt === null)
    return null;
  const real = realpathDeep(dir);
  return STORE_ID_PREFIX + createHash2("sha256").update(`counterparts-store\x00${salt}\x00${real}`, "utf8").digest("hex").slice(0, 16);
}
function storeMarker(dir) {
  const id = storeId(dir, { mint: true });
  return id === null ? "" : `<!-- counterparts:store id=${id} -->`;
}
var ONE_TAG_LINE = true;
var WAKE_HEAD = "<!-- counterparts:wake ";
function wakeTagLead(tags, wakeText) {
  const shown = tags.filter((t) => t.length > 0);
  if (shown.length === 0)
    return "";
  if (!ONE_TAG_LINE)
    return `${shown.join(`
`)}
`;
  return wakeText.startsWith(WAKE_HEAD) ? `${shown.join(" ")} ` : `${shown.join(" ")}
`;
}
var ONE_TAG = true;
var SESSION_TAG_HEAD = "<!-- counterparts:session ";
function markerField(tag) {
  const meet = /^<!--\s*counterparts:onboarding\s+meet=([a-z_]+)\s*-->$/.exec(tag)?.[1];
  if (meet !== undefined)
    return `meet=${meet}`;
  const store = /^<!--\s*counterparts:store\s+id=(st_[0-9a-f]{16})\s*-->$/.exec(tag)?.[1];
  return store === undefined ? null : `store=${store}`;
}
function markerFields(tags) {
  return tags.map(markerField).filter((f) => f !== null);
}
function sessionTag(tags) {
  const fields = markerFields(tags);
  return fields.length === 0 ? "" : `${SESSION_TAG_HEAD}${fields.join(" ")} -->`;
}
function tagLead(tags, wakeText, tagged) {
  if (!ONE_TAG)
    return wakeTagLead(tags, wakeText);
  if (tagged)
    return "";
  const tag = sessionTag(tags);
  return tag.length === 0 ? "" : `${tag}
`;
}

export { recordHandleResolution, readHandleResolutions, translateExpansions, countTranslated, STORE_ID_RE, storeId, storeMarker, ONE_TAG_LINE, ONE_TAG, markerFields, tagLead };
