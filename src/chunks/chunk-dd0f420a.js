// @bun
import {
  defaultConfigPath
} from "./chunk-8578025b.js";
import {
  isPseudoScope,
  pluginConsoleWords
} from "./chunk-92f1ae95.js";

// src/adapters/scopes.ts
import {
  mkdirSync,
  readFileSync,
  realpathSync,
  renameSync,
  unlinkSync,
  writeFileSync
} from "fs";
import { basename, dirname, join, resolve, sep } from "path";
function canonicalScopePath(dir) {
  if (isPseudoScope(dir))
    return dir;
  const abs = withDrive(resolve(dir));
  let head = abs;
  const tail = [];
  for (;; ) {
    try {
      return tail.length === 0 ? onDisk(head) : join(onDisk(head), ...tail);
    } catch {
      const parent = dirname(head);
      if (parent === head)
        return abs;
      tail.unshift(basename(head));
      head = parent;
    }
  }
}
function onDisk(path) {
  if (process.platform !== "win32" && process.platform !== "darwin")
    return realpathSync(path);
  try {
    return withDrive(realpathSync.native(path));
  } catch {
    return withDrive(realpathSync(path));
  }
}
function withDrive(path) {
  return process.platform === "win32" ? path.replace(/^[a-z](?=:)/, (c) => c.toUpperCase()) : path;
}
function isWholePath(key) {
  return key.startsWith("/") || /^[A-Za-z]:[\\/]/.test(key) || key.startsWith("\\\\");
}
var SCOPES_FILE_NAME = "scopes.json";
var SCOPES_VERSION = 1;
var SCOPE_UNREADABLE_EVENT = "adapter.scope.unreadable";
var SCOPE_EVENT = "adapter.scope";
var SCOPE_JOINED_LATE_EVENT = "adapter.scope.joined-late";
var PROMPT_REFUSED_EVENT = "adapter.scope.prompt-refused";
var SCOPE_REFUSED_EVENT = "adapter.scope.entries-refused";
var SCOPE_MODES = ["on", "observer", "off", "paused"];
var RESUME_MODES = ["on", "observer"];
var STANCE_ORDER = ["on", "observer", "off"];
function onSince(verdict) {
  const times = [verdict.entry, ...verdict.alsoOn ?? []].map((e) => Date.parse(e?.since ?? "")).filter(Number.isFinite);
  return times.length === 0 ? Number.NaN : Math.max(...times);
}
function lastPause(verdict, now) {
  const entry = verdict.entry;
  if (entry !== null && stanceOfMode(entry.mode) !== "on")
    return { from: Date.parse(entry.pause?.from ?? entry.since), to: Number.POSITIVE_INFINITY };
  return [entry, ...verdict.alsoOn ?? []].map((e) => ({ from: Date.parse(e?.pause?.from ?? ""), to: Date.parse(e?.pause?.to ?? "") })).filter((p) => p.from < p.to && p.to <= now).sort((a, b) => b.to - a.to)[0];
}
function pausesIn(file, now) {
  const registry = file === undefined ? null : readScopes(file).registry;
  const asked = new Map;
  return (folder) => {
    if (!asked.has(folder))
      asked.set(folder, lastPause(lookupScope(registry, folder), now));
    return asked.get(folder);
  };
}
function scopesPath(configPath) {
  return join(dirname(configPath), SCOPES_FILE_NAME);
}
function emptyRegistry() {
  return { version: SCOPES_VERSION, scopes: {} };
}
function isMode(value) {
  return typeof value === "string" && SCOPE_MODES.includes(value);
}
function isResumeMode(value) {
  return typeof value === "string" && RESUME_MODES.includes(value);
}
function parseRegistry(raw) {
  const whole = (error) => ({
    registry: null,
    error,
    refused: []
  });
  if (raw === null || typeof raw !== "object" || Array.isArray(raw)) {
    return whole("the file is not a JSON object");
  }
  const rec = raw;
  if (Object.keys(rec).length === 0)
    return { registry: emptyRegistry(), error: null, refused: [] };
  if (rec["version"] !== SCOPES_VERSION) {
    return whole(`"version" is ${JSON.stringify(rec["version"])}, and this reads version ${String(SCOPES_VERSION)}`);
  }
  const scopesRaw = rec["scopes"];
  if (scopesRaw === undefined)
    return { registry: emptyRegistry(), error: null, refused: [] };
  if (scopesRaw === null || typeof scopesRaw !== "object" || Array.isArray(scopesRaw)) {
    return whole('"scopes" is not an object');
  }
  const scopes = {};
  const refused = [];
  const refuse = (key, detail) => {
    refused.push({ key, detail });
  };
  for (const [path, value] of Object.entries(scopesRaw)) {
    if (!isWholePath(path) && !isPseudoScope(path)) {
      refuse(path, "the key is not an absolute path");
      continue;
    }
    if (value === null || typeof value !== "object" || Array.isArray(value)) {
      refuse(path, "the entry is not an object");
      continue;
    }
    const entry = value;
    if (!isMode(entry["mode"])) {
      refuse(path, `mode ${JSON.stringify(entry["mode"])}; it takes ${SCOPE_MODES.join(", ")}`);
      continue;
    }
    const since = entry["since"];
    if (typeof since !== "string" || since.length === 0) {
      refuse(path, 'no "since"');
      continue;
    }
    const resumeTo = entry["resumeTo"];
    if (resumeTo !== undefined && !isResumeMode(resumeTo)) {
      refuse(path, `resumeTo ${JSON.stringify(resumeTo)}; it takes ${RESUME_MODES.join(", ")}`);
      continue;
    }
    const note = entry["note"];
    if (note !== undefined && typeof note !== "string") {
      refuse(path, 'a "note" that is not text');
      continue;
    }
    scopes[path] = {
      mode: entry["mode"],
      since,
      ...resumeTo === undefined ? {} : { resumeTo },
      ...note === undefined ? {} : { note },
      ...readPause(entry["pause"])
    };
  }
  return { registry: { version: SCOPES_VERSION, scopes }, error: null, refused };
}
function readPause(raw) {
  const { from, to } = raw ?? {};
  if (typeof from !== "string" || to !== undefined && typeof to !== "string")
    return {};
  return { pause: { from, ...to === undefined ? {} : { to } } };
}
function readScopes(path, read = (p) => readFileSync(p, "utf8")) {
  let text;
  try {
    text = read(path);
  } catch (err) {
    const code = err !== null && typeof err === "object" && typeof err.code === "string" ? err.code : "UNREADABLE";
    if (code === "ENOENT") {
      return { registry: null, present: false, error: null, refused: [], raw: null };
    }
    return {
      registry: null,
      present: true,
      error: `it could not be read (${code})`,
      refused: [],
      raw: null
    };
  }
  let raw;
  try {
    raw = JSON.parse(text);
  } catch (err) {
    return {
      registry: null,
      present: true,
      error: `it is not JSON (${err instanceof Error ? err.message : String(err)})`,
      refused: [],
      raw: text
    };
  }
  const parsed = parseRegistry(raw);
  return {
    registry: parsed.registry,
    present: true,
    error: parsed.error,
    refused: parsed.refused,
    raw: text
  };
}
function describeScopeTrouble(read, path) {
  if (read.error !== null) {
    return `[counterparts] scope registry ${path} could not be read \u2014 ${read.error}. Every directory reads as unset (on); write-ups stop and the night holds until fixed.`;
  }
  if (read.refused.length === 0)
    return null;
  const one = read.refused.length === 1;
  const list = read.refused.map((r) => `${r.key} (${r.detail})`).join("; ");
  return `[counterparts] scope registry ${path}: ${String(read.refused.length)} ${one ? "entry" : "entries"} ` + `could not be read and ${one ? "is" : "are"} IGNORED \u2014 ${list}. ` + `${one ? "That directory reads" : "Those directories read"} as unset (on); every other entry stands.`;
}
function nightHeldWords(path, error) {
  return `The folder setting ${path} will not read (${error}), so tonight holds: no page, no dream, no reflection, nothing written. Fix or remove the file and it runs again.`;
}
function morePrivate(a, b) {
  const rank = (e) => 2 * ["on", "observer", "paused", "off"].indexOf(e.mode) + (resumeTarget(e) === "observer" ? 1 : 0);
  return rank(a) > rank(b);
}
function under(key, dir) {
  if (key === dir)
    return true;
  const base = key.endsWith(sep) ? key : `${key}${sep}`;
  return dir.startsWith(base);
}
function lookupScope(registry, dir) {
  if (registry === null)
    return { mode: "unset", matched: null, entry: null };
  const target = canonicalScopePath(dir);
  let best = null;
  for (const [key, entry] of Object.entries(registry.scopes)) {
    const canonical = canonicalScopePath(key);
    if (!under(canonical, target))
      continue;
    if (best === null || canonical.length > best.canonical.length) {
      best = { key, canonical, entry };
      continue;
    }
    if (canonical !== best.canonical)
      continue;
    if (morePrivate(entry, best.entry))
      best = { key, canonical, entry };
  }
  if (best === null)
    return { mode: "unset", matched: null, entry: null };
  return { mode: best.entry.mode, matched: best.key, entry: best.entry };
}
function stanceOfMode(mode) {
  switch (mode) {
    case "observer":
      return "observer";
    case "off":
    case "paused":
      return "off";
    default:
      return "on";
  }
}
function mostRestrictiveVerdict(primary, other) {
  if (rankOf(other.mode) > rankOf(primary.mode))
    return other;
  if (stanceOfMode(primary.mode) !== "on")
    return primary;
  const also = [...primary.alsoOn ?? [], ...other.entry === null ? [] : [other.entry], ...other.alsoOn ?? []];
  return also.length === 0 ? primary : { ...primary, alsoOn: also };
}
function rankOf(mode) {
  return STANCE_ORDER.indexOf(stanceOfMode(mode));
}
function effectiveStance(configObserver, mode) {
  const fromConfig = configObserver ? "observer" : "on";
  const fromScope = stanceOfMode(mode);
  return STANCE_ORDER.indexOf(fromConfig) >= STANCE_ORDER.indexOf(fromScope) ? fromConfig : fromScope;
}
function foldersOn(file) {
  const read = readScopes(file);
  if (read.error !== null)
    return () => false;
  const seen = new Map;
  return (scope) => {
    let on = seen.get(scope);
    if (on === undefined) {
      try {
        on = stanceOfMode(lookupScope(read.registry, scope).mode) === "on";
      } catch {
        on = false;
      }
      seen.set(scope, on);
    }
    return on;
  };
}
function ownEntry(registry, dir) {
  if (registry === null)
    return null;
  const key = canonicalScopePath(dir);
  let own = null;
  for (const [existing, entry] of Object.entries(registry.scopes)) {
    if (canonicalScopePath(existing) === key && (own === null || morePrivate(entry, own)))
      own = entry;
  }
  return own;
}
function resumeTarget(entry) {
  return entry?.resumeTo ?? "on";
}
function setScope(registry, dir, mode, opts) {
  const base = registry ?? emptyRegistry();
  const key = canonicalScopePath(dir);
  const prior = ownEntry(base, dir) ?? undefined;
  const resumeTo = opts.resumeTo ?? (mode === "paused" ? prior !== undefined && (prior.mode === "on" || prior.mode === "observer") ? prior.mode : resumeTarget(prior ?? null) : undefined);
  const governing = lookupScope(base, dir);
  const wasOn = stanceOfMode(governing.mode) === "on";
  const isOn = stanceOfMode(mode) === "on";
  const from = governing.entry?.pause?.from ?? governing.entry?.since ?? opts.at;
  const pause = wasOn ? isOn ? governing.entry?.pause : { from: opts.at } : isOn ? { from, to: opts.at } : { from };
  const entry = {
    mode,
    since: opts.at,
    ...pause === undefined ? {} : { pause },
    ...resumeTo === undefined ? {} : { resumeTo },
    ...opts.note !== undefined ? opts.note.length === 0 ? {} : { note: opts.note } : prior?.note === undefined ? {} : { note: prior.note }
  };
  const scopes = {};
  for (const [existing, value] of Object.entries(base.scopes)) {
    if (canonicalScopePath(existing) === key)
      continue;
    scopes[existing] = value;
  }
  scopes[key] = entry;
  return { version: SCOPES_VERSION, scopes };
}
function writeScopes(path, registry, cas) {
  mkdirSync(dirname(path), { recursive: true });
  const write = (next, expect) => {
    const tmp = `${path}.${String(process.pid)}.tmp`;
    writeFileSync(tmp, `${JSON.stringify(next, null, 2)}
`, { encoding: "utf8", mode: 384 });
    if (expect !== undefined && rawScopes(path) !== expect) {
      try {
        unlinkSync(tmp);
      } catch {}
      return false;
    }
    renameSync(tmp, path);
    return true;
  };
  if (cas === undefined) {
    write(registry, undefined);
    return;
  }
  if (write(registry, cas.basedOn.raw))
    return;
  write(cas.reapply(readScopes(path).registry), undefined);
}
function rawScopes(path) {
  try {
    return readFileSync(path, "utf8");
  } catch {
    return null;
  }
}
function scopeCommandContext(input) {
  const given = input.configPath ?? "";
  const named = given.length === 0 || scopesPath(given) === scopesPath(defaultConfigPath(input.home)) ? null : given;
  const root = (input.pluginRoot ?? "").trim();
  return { home: input.home, pluginRoot: root.length === 0 ? null : root, configPath: named };
}
function scopeCommand(folder, flag, ctx) {
  const target = shellWord(canonicalScopePath(folder), ctx.home);
  const config = ctx.configPath === null ? "" : ` --config ${shellWord(ctx.configPath, ctx.home)}`;
  return ctx.pluginRoot === null ? `counterparts scope ${target} ${flag}${config}` : `${pluginConsoleWords(ctx.pluginRoot).map((w) => shellWord(w, ctx.home)).join(" ")} scope ${target} ${flag}${config}`;
}
function shortPath(path, home) {
  for (const h of new Set([resolve(home), canonicalScopePath(home)])) {
    if (path === h)
      return "~";
    if (path.startsWith(`${h}/`))
      return `~${path.slice(h.length)}`;
  }
  return path;
}
function shellWord(path, home) {
  const plain = /^[A-Za-z0-9_./@%+=:,-]+$/;
  const short = shortPath(path, home);
  if (short !== path && (short === "~" || plain.test(short.slice(1))))
    return short;
  if (plain.test(path))
    return path;
  return `'${path.replace(/'/g, "'\\''")}'`;
}

export { canonicalScopePath, SCOPES_FILE_NAME, SCOPE_UNREADABLE_EVENT, SCOPE_EVENT, SCOPE_JOINED_LATE_EVENT, PROMPT_REFUSED_EVENT, SCOPE_REFUSED_EVENT, onSince, lastPause, pausesIn, scopesPath, readScopes, describeScopeTrouble, nightHeldWords, lookupScope, stanceOfMode, mostRestrictiveVerdict, effectiveStance, foldersOn, ownEntry, resumeTarget, setScope, writeScopes, scopeCommandContext, scopeCommand, shortPath, shellWord };
