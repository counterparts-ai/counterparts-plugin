// @bun
import {
  CONDITION_LINE,
  HANDOFF_RESERVE_MAX_BYTES,
  HANDOFF_RESERVE_MIN_BUDGET_MULTIPLE,
  SAID_NAMES,
  SAID_SHORT,
  TODAY_ELSEWHERE_MAX_BYTES,
  limitsSharing,
  notCurrent,
  saidLine,
  sharingAsks,
  withNewer
} from "./chunk-4497e4d3.js";
import {
  CRAFT_BORN_META,
  WORD_MIN
} from "./chunk-797d98c2.js";
import {
  cutPhrase,
  isCardFact,
  settlesWhenOf
} from "./chunk-f6b7d8de.js";
import {
  TUNABLES,
  addDays,
  belowReach,
  dayOfShort,
  daySpan,
  isDay,
  shortDay,
  shortRange,
  strength
} from "./chunk-04a2ee62.js";

// src/core/self/identity.ts
import { createHash } from "crypto";

// src/core/self/work.ts
var SELF_OWN_PLUMBING_META_KEY = "ownPlumbing";
var UNMARKED_WORK_IN_A_DIRECTORY = new Set(["fact", "entity", "place"]);
function isDirectoryScope(scope) {
  if (scope === null)
    return false;
  const s = scope.trim();
  return s.startsWith("/") || /^[A-Za-z]:[\\/]/.test(s);
}
function isWorkMemory(m, rule = {}) {
  if (m.journal)
    return false;
  if (m.about === "work")
    return true;
  if (m.about !== null)
    return false;
  if (m.kind === "skill")
    return !(rule.craftTravels === true && isCraft(m, rule));
  return UNMARKED_WORK_IN_A_DIRECTORY.has(m.kind) && isDirectoryScope(m.originScope);
}
function threadPlace(m, folders, rule = {}) {
  const scope = m.originScope === null ? "" : projectFolder(m.originScope);
  if (scope.length > 0 && folders.has(scope))
    return "here";
  if (isDirectoryScope(m.originScope) && (isWorkMemory(m, rule) || m.about === "world" && !m.journal))
    return "out";
  return "personal";
}
function isCraft(m, rule = {}) {
  if (m.journal || m.kind !== "skill")
    return false;
  if (m.about !== null && m.about !== "world")
    return false;
  return (m.bornDay ?? 0) >= (rule.craftSince ?? 0);
}
var CRAFT_SINCE_KEY = "projects.craft.since";
function craftBornDay(meta, bornDay) {
  const carried = meta[CRAFT_BORN_META];
  return typeof carried === "number" && Number.isFinite(carried) ? Math.min(carried, bornDay) : bornDay;
}
function craftSince(store) {
  try {
    const raw = store.getMeta(CRAFT_SINCE_KEY);
    const day = raw === undefined ? Number.NaN : Number(raw);
    return Number.isFinite(day) ? day : Number.POSITIVE_INFINITY;
  } catch {
    return Number.POSITIVE_INFINITY;
  }
}
function projectFolder(scope) {
  const trimmed = scope.trim();
  const bare = trimmed.replace(/\/+$/, "");
  return bare.length > 0 ? bare : trimmed;
}
function projectFolders(store, scope, travel, from) {
  const here = projectFolder(scope);
  if (!travel || here.length === 0)
    return here.length === 0 ? [] : [here];
  try {
    const row = store.projectOfFolder(here);
    if (row === null)
      return [here];
    const ok = (f) => {
      if (from === undefined)
        return true;
      try {
        return from(f);
      } catch {
        return false;
      }
    };
    return [here, ...store.foldersOfProject(row.project_id).filter((f) => f !== here && ok(f))];
  } catch {
    return [here];
  }
}
var WORK_HERE_HEADING = "Work here, if it helps:";
var WORK_OVERFLOW_EVENT = "self.work.overflow";
function scopesFor(scope) {
  const trimmed = scope.trim();
  const bare = trimmed.replace(/\/+$/, "");
  return bare.length > 0 && bare !== trimmed ? [trimmed, bare] : [trimmed];
}
function excerptOf(text, n) {
  const flat = flatten(text);
  if (flat.length <= n)
    return flat;
  const head = flat.slice(0, Math.max(1, n));
  const space = head.lastIndexOf(" ");
  return `${(space > n / 2 ? head.slice(0, space) : head).replace(/[\s,;:.\u2014-]+$/, "")}\u2026`;
}
var WORK_HERE_READ_PER_LINE = 5;
function workHere(store, scope, opts) {
  const pool = Math.max(opts.max, opts.pool ?? opts.max);
  if (opts.max <= 0 || scope.trim().length === 0)
    return [];
  const travels = opts.craftTravels === true;
  const folders = opts.folders !== undefined && opts.folders.length > 0 ? opts.folders : [scope];
  const ours = new Set(folders.map(projectFolder));
  const self = projectFolder(scope);
  const seen = new Set;
  const found = [];
  const read = (id, accept) => {
    if (seen.has(id) || opts.skip?.has(id) === true)
      return null;
    seen.add(id);
    const row = store.row(id);
    if (row === undefined || row.band === "identity" || row.event_date !== null)
      return null;
    let doc;
    let physics;
    try {
      doc = store.readProse(id);
      physics = store.physicsOf(id);
    } catch {
      return null;
    }
    if (doc.meta["unresolved"] === true)
      return null;
    if (doc.meta[SELF_OWN_PLUMBING_META_KEY] !== undefined)
      return null;
    if (belowReach(physics, opts.day))
      return null;
    const journal = typeof doc.meta["episodeId"] === "string";
    if (!accept({ about: row.about ?? null, kind: row.kind, originScope: row.origin_scope, journal, bornDay: craftBornDay(doc.meta, row.birth_day) }))
      return null;
    if (flatten(doc.body).length === 0)
      return null;
    return {
      id,
      touched: Math.max(doc.bornDay, physics.lastUsedDay),
      strength: strength(physics, opts.day),
      doc,
      bounded: row.source === "migrated",
      origin: row.origin_scope === null ? "" : projectFolder(row.origin_scope)
    };
  };
  const rule = { craftTravels: travels, ...opts.craftSince === undefined ? {} : { craftSince: opts.craftSince } };
  const craftHere = travels && opts.craftHere !== false;
  const here = (f) => isWorkMemory(f, rule) || craftHere && isCraft(f, rule);
  for (const folder of folders) {
    for (const where of scopesFor(folder)) {
      for (const id of store.workCandidates(where, pool * WORK_HERE_READ_PER_LINE)) {
        const c = read(id, here);
        if (c !== null)
          found.push(c);
      }
    }
  }
  const byTouched = (a, b) => b.touched - a.touched || b.strength - a.strength || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
  found.sort(byTouched);
  const craftMax = travels && opts.craft !== undefined ? Math.max(0, Math.floor(opts.craft.max)) : 0;
  let craft = [];
  if (craftMax > 0 && opts.craft !== undefined) {
    const from = opts.craft.from;
    const travelsFrom = (f) => {
      if (!isCraft(f, rule))
        return false;
      const origin = f.originScope === null ? "" : projectFolder(f.originScope);
      if (origin.length === 0)
        return true;
      if (ours.has(origin))
        return false;
      try {
        return from(origin);
      } catch {
        return false;
      }
    };
    const ready = [];
    for (const id of store.craftCandidates(pool * WORK_HERE_READ_PER_LINE, opts.craftSince ?? 0)) {
      if (ready.length >= pool)
        break;
      const c = read(id, travelsFrom);
      if (c !== null)
        ready.push(c);
    }
    const k = Math.min(craftMax, ready.length, pool);
    const turn = Math.floor(opts.day) * k + folderTurn(self);
    const offset = ready.length === 0 ? 0 : (turn % ready.length + ready.length) % ready.length;
    craft = Array.from({ length: k }, (_, i) => ready[(offset + i) % ready.length]);
  }
  const room = pool - craft.length;
  const own = found.filter((c) => c.origin === self);
  const rest = found.filter((c) => c.origin !== self);
  const restTake = Math.min(rest.length, Math.max(Math.floor(room / 2), room - own.length));
  const ranked = [...own.slice(0, room - restTake), ...rest.slice(0, restTake), ...craft].sort(byTouched);
  const among = [self, ...ranked.map((c) => c.origin).filter((o) => o.length > 0)];
  return ranked.map((c) => workLine(c.id, withNewer(store, c.id, c.doc), opts.excerpt, c.bounded, opts.year, c.origin.length > 0 && c.origin !== self ? c.origin : undefined, among));
}
function folderTurn(folder) {
  let h = 0;
  for (let i = 0;i < folder.length; i++)
    h = (h * 31 + folder.charCodeAt(i)) % 9973;
  return h;
}
function rotateWork(lines, max, day) {
  if (max <= 0)
    return [];
  if (lines.length <= max)
    return [...lines];
  const [first, ...rest] = lines;
  const k = max - 1;
  if (first === undefined || k === 0)
    return first === undefined ? [] : [first];
  const offset = (Math.floor(day) * k % rest.length + rest.length) % rest.length;
  const picked = new Set;
  for (let i = 0;i < k; i++)
    picked.add((offset + i) % rest.length);
  return [first, ...rest.filter((_, i) => picked.has(i))];
}
function workLine(id, doc, excerpt, bounded = false, year, from, among = []) {
  const paragraph = doc.body.split(/\n\s*\n/).find((p) => p.trim().length > 0) ?? doc.body;
  const title = flatten(doc.title ?? "");
  const date = datePrefix({
    statement: "",
    learnedOn: doc.learnedOn,
    ...doc.happenedOn === undefined ? {} : { happenedOn: doc.happenedOn },
    boundedDate: bounded,
    ...year === undefined ? {} : { year }
  });
  const part = excerptOf(paragraph, title.length === 0 ? excerpt + 40 : excerpt);
  const line = title.length === 0 ? part : `${title} \u2014 ${part}`;
  const rest = saidLine(doc, { lead: part });
  const words = !rest.cut ? rest.held ? rest.text : line : rest.held || limitsSharing(title) ? saidLine(doc, { lead: title.length === 0 ? part : title }).text : line.endsWith("\u2026") ? line : `${line} \u2026`;
  const where = from === undefined ? "" : ` (from ${folderName(from, among)})`;
  return `- ${date}${words}${where} (${id})`;
}
function folderName(folder, among = []) {
  const last = (f) => {
    const parts = f.split(/[\\/]/).filter((p) => p.length > 0);
    return parts[parts.length - 1] ?? f;
  };
  const bare = folder.replace(/\/+$/, "");
  const name = last(bare);
  if (!among.some((o) => o.replace(/\/+$/, "") !== bare && last(o) === name))
    return name;
  const home = /^\/(?:Users|home)\/[^/]+\/(.+)$/.exec(bare);
  return home !== null ? `~/${home[1]}` : bare;
}
function workHereBlock(lines) {
  return [WORK_HERE_HEADING, ...lines].join(`
`);
}
function workHereBytes(lines) {
  return new TextEncoder().encode(`${workHereBlock(lines)}

`).length;
}
var PROJECT_LINE_EVENT = "self.project.line";
function projectLineHeading(name) {
  const n = name.trim();
  return n.length === 0 ? "This project, as I hold it:" : `This project (${n}), as I hold it:`;
}

// src/core/fit/index.ts
var FIT_TUNABLES = {
  LINE_BYTES: 160,
  OVERHEAD: 120,
  LOOKUP_WINDOW_MS: 12 * 60 * 60 * 1000,
  LOOKUP_GRACE_MS: 10 * 60 * 1000,
  INDEX_PREFIX: "fit.index."
};
function fit(candidates, opts) {
  const over = opts.overhead ?? FIT_TUNABLES.OVERHEAD;
  const least = opts.least ?? "id";
  const order = candidates.map((c, i) => ({ c, i })).sort((a, b) => b.c.priority - a.c.priority || a.i - b.i).map((x) => x.c);
  const level = new Map;
  const waiting = [];
  let used = 0;
  const lineOf = (c) => c.whole.length <= c.line.length ? c.whole : c.line;
  const detail = (c) => wireChars(c.whole) <= opts.excerptChars ? { text: c.whole, fidelity: "whole" } : { text: clipWire(c.whole, opts.excerptChars), fidelity: "excerpt" };
  for (const c of order) {
    const cost = least === "line" ? over + wireChars(lineOf(c)) : over;
    if (used + cost > opts.room) {
      waiting.push(c.id);
      continue;
    }
    used += cost;
    level.set(c.id, least === "line" ? lineOf(c) === c.whole ? "whole" : "line" : "id");
  }
  if (least === "id") {
    for (const c of order) {
      if (level.get(c.id) !== "id")
        continue;
      const add = wireChars(lineOf(c));
      if (used + add > opts.room)
        continue;
      used += add;
      level.set(c.id, lineOf(c) === c.whole ? "whole" : "line");
    }
  }
  for (const c of order) {
    if (level.get(c.id) !== "line")
      continue;
    const d = detail(c);
    const add = wireChars(d.text) - wireChars(lineOf(c));
    if (add <= 0 || used + add > opts.room)
      continue;
    used += add;
    level.set(c.id, d.fidelity);
  }
  const placed = [];
  const counts = { whole: 0, excerpt: 0, line: 0, id: 0 };
  for (const c of order) {
    const f = level.get(c.id);
    if (f === undefined)
      continue;
    counts[f] += 1;
    const text = f === "id" ? "" : f === "line" ? lineOf(c) : f === "whole" ? c.whole : detail(c).text;
    placed.push({ id: c.id, fidelity: f, text, chars: c.whole.length });
  }
  return {
    placed,
    waiting,
    used,
    report: {
      candidates: candidates.length,
      whole: counts.whole,
      excerpt: counts.excerpt,
      lined: counts.line,
      ids: counts.id,
      waiting: waiting.length,
      agedOut: opts.agedOut ?? 0
    }
  };
}
var TOOL_RESULT_CEILING = {
  HOST_CHARS: 50000,
  HOST_TOKENS: 25000,
  HOST_MESSAGE_CHARS: 200000,
  CHARS: 40000
};
function wireChars(text) {
  let extra = 0;
  for (let i = 0;i < text.length; i += 1)
    if (text.charCodeAt(i) > 127)
      extra += 1;
  return text.length + 2 * extra;
}
function clipWire(text, max) {
  if (wireChars(text) <= max)
    return text;
  let out = "";
  let used = 0;
  for (const ch of text) {
    const w = ch.length === 1 && ch.charCodeAt(0) <= 127 ? 1 : 3 * ch.length;
    if (used + w > max - 3)
      break;
    out += ch;
    used += w;
  }
  return `${out}\u2026`;
}
var CHAPTER_HEADING = /^#{1,6}\s*chapter\s+\d+\b/i;
function lineOf(src, bytes = FIT_TUNABLES.LINE_BYTES) {
  const title = (src.title ?? "").replace(/\s+/g, " ").trim();
  let line = title;
  if (line.length === 0) {
    for (const raw of src.body.split(`
`)) {
      const t = raw.trim();
      if (t.length === 0 || CHAPTER_HEADING.test(t))
        continue;
      const bare = t.replace(/^(?:#{1,6}|[-*>]|\d+[.)])\s+/, "").replace(/\s+/g, " ").trim();
      if (bare.length === 0 || /^[-=*_#>`~]+$/.test(bare))
        continue;
      line = bare;
      break;
    }
  }
  return clipBytes(line, bytes);
}
function clipBytes(text, bytes) {
  const enc = new TextEncoder;
  if (enc.encode(text).length <= bytes)
    return text;
  let out = "";
  let size = 0;
  const room = Math.max(0, bytes - 3);
  for (const ch of text) {
    const n = enc.encode(ch).length;
    if (size + n > room)
      break;
    out += ch;
    size += n;
  }
  return `${out.trimEnd()}\u2026`;
}
var DERIVED_KEYS = [
  ["mergedFrom", "merged-from"],
  ["sources", "gist-of"],
  ["cites", "cites"],
  ["groundedIn", "grounded-in"],
  ["revisedFrom", "revised-from"],
  ["updates", "updates"],
  ["migratedFrom", "migrated-from"],
  ["reminderFrom", "reminder-from"],
  ["episodeId", "episode"]
];
function derivedFrom(row) {
  let meta;
  try {
    const v = typeof row.meta === "string" ? JSON.parse(row.meta) : row.meta;
    if (v === null || typeof v !== "object" || Array.isArray(v))
      return [];
    meta = v;
  } catch {
    return [];
  }
  const out = [];
  const seen = new Set;
  for (const [key, how] of DERIVED_KEYS) {
    const v = meta[key];
    const ids = typeof v === "string" ? [v] : Array.isArray(v) ? v.filter((x) => typeof x === "string") : [];
    for (const id of ids) {
      if (id.length === 0 || seen.has(`${how}:${id}`))
        continue;
      seen.add(`${how}:${id}`);
      out.push({ id, how });
    }
  }
  return out;
}
function packParts(pieces, first, later) {
  const parts = [[]];
  let room = first;
  let used = 0;
  for (const p of pieces) {
    const current = parts[parts.length - 1];
    if (used + p.size > room && (current.length > 0 || parts.length === 1)) {
      parts.push([p]);
      room = later;
      used = p.size;
      continue;
    }
    current.push(p);
    used += p.size;
  }
  return parts;
}
var FIT_MECHANISMS = ["dream", "reflection", "wake"];
function indexKey(mechanism) {
  return `${FIT_TUNABLES.INDEX_PREFIX}${mechanism}`;
}
function writeIndex(store, mechanism, index) {
  try {
    store.setMeta(indexKey(mechanism), JSON.stringify(index));
  } catch {}
}
function readIndex(store, mechanism) {
  try {
    const raw = store.getMeta(indexKey(mechanism));
    if (raw === undefined)
      return null;
    const v = JSON.parse(raw);
    if (typeof v.ref !== "string" || typeof v.at !== "number" || v.offered === undefined)
      return null;
    const ids = (x) => Array.isArray(x) ? x.filter((y) => typeof y === "string") : [];
    const o = v.offered;
    return {
      ref: v.ref,
      at: v.at,
      offered: { whole: ids(o["whole"]), excerpt: ids(o["excerpt"]), line: ids(o["line"]), id: ids(o["id"]) },
      ...Array.isArray(v.parts) ? { parts: v.parts.map(ids) } : {},
      looked: ids(v.looked),
      counted: ids(v.counted),
      ...Array.isArray(v.fresh) ? { fresh: ids(v.fresh) } : {},
      ...v.entries !== undefined && v.entries !== null && typeof v.entries === "object" ? { entries: Object.fromEntries(Object.entries(v.entries).filter((e) => typeof e[1] === "number")) } : {},
      ...v.unread !== undefined && v.unread !== null && typeof v.unread === "object" ? { unread: Object.fromEntries(Object.entries(v.unread).map(([k, x]) => [k, Array.isArray(x) ? x.filter((n) => typeof n === "number") : []])) } : {},
      ...typeof v.lineCap === "number" ? { lineCap: v.lineCap } : {},
      ...v.aliases !== undefined && v.aliases !== null && typeof v.aliases === "object" ? { aliases: { m: ids(v.aliases["m"]), c: ids(v.aliases["c"]) } } : {}
    };
  } catch {
    return null;
  }
}
function offeredOf(placed) {
  const by = (f) => placed.filter((p) => p.fidelity === f).map((p) => p.id);
  return { whole: by("whole"), excerpt: by("excerpt"), line: by("line"), id: by("id") };
}
function offeredInPart(index) {
  return index.offered.excerpt.length + index.offered.line.length + index.offered.id.length;
}
function noteLookups(store, delivered) {
  const out = {};
  if (delivered.length === 0)
    return out;
  let now;
  try {
    now = store.now();
  } catch {
    return out;
  }
  for (const m of FIT_MECHANISMS) {
    const index = readIndex(store, m);
    if (index === null || now - index.at > FIT_TUNABLES.LOOKUP_WINDOW_MS || !runOpen(store, m, index.ref, now))
      continue;
    const inPart = new Set([...index.offered.excerpt, ...index.offered.line, ...index.offered.id]);
    const mine = delivered.filter((d) => inPart.has(d.id));
    if (mine.length === 0)
      continue;
    const counted = new Set(index.counted ?? []);
    const fresh = [...new Set(mine.map((d) => d.id))].filter((id) => !counted.has(id));
    const whole = mine.filter((d) => d.whole).map((d) => d.id);
    if (fresh.length > 0)
      out[m] = fresh.length;
    if (fresh.length === 0 && whole.every((id) => (index.looked ?? []).includes(id)))
      continue;
    writeIndex(store, m, { ...index, counted: [...counted, ...fresh], looked: [...new Set([...index.looked ?? [], ...whole])] });
  }
  return out;
}
function runOpen(store, m, ref, now) {
  if (m === "wake")
    return true;
  try {
    const row = m === "dream" ? store.dream(ref) : store.reflection(ref);
    if (row === undefined)
      return false;
    if (row.state === "begun")
      return true;
    if (row.state !== (m === "dream" ? "journaled" : "reflected"))
      return false;
    return row.finished_at !== null && now - row.finished_at <= FIT_TUNABLES.LOOKUP_GRACE_MS;
  } catch {
    return false;
  }
}
function fidelityOf(index, ref, ids) {
  const out = {};
  const mine = index !== null && index.ref === ref ? index : null;
  for (const id of ids) {
    if (mine === null) {
      out[id] = "unseen";
      continue;
    }
    if ((mine.looked ?? []).includes(id) || mine.offered.whole.includes(id))
      out[id] = "whole";
    else if (mine.offered.excerpt.includes(id))
      out[id] = "excerpt";
    else if (mine.offered.line.includes(id))
      out[id] = "line";
    else if (mine.offered.id.includes(id))
      out[id] = "id";
    else
      out[id] = "unseen";
  }
  return out;
}
var SHORT_ID = /^([mc])([1-9][0-9]*)(#[1-9][0-9]*)?$/;
var REAL_ID = /\b(?:mem|epi)_[0-9a-zA-Z]+\b/g;
var ID_KEYS = new Set(["ids", "id", "a", "b", "sources", "holds", "over", "pair", "cites", "shows", "memory", "close", "reopen", "handle"]);
class AliasMap {
  m;
  c;
  back = new Map;
  constructor(from) {
    this.m = [...from?.m ?? []];
    this.c = [...from?.c ?? []];
    this.m.forEach((id, i) => this.back.set(id, `m${String(i + 1)}`));
    this.c.forEach((id, i) => this.back.set(id, `c${String(i + 1)}`));
  }
  extend(ids) {
    for (const id of ids) {
      if (typeof id !== "string" || id.length === 0 || this.back.has(id) || SHORT_ID.test(id))
        continue;
      const chapter = id.startsWith("epi_");
      const list = chapter ? this.c : this.m;
      list.push(id);
      this.back.set(id, `${chapter ? "c" : "m"}${String(list.length)}`);
    }
    return this;
  }
  short(id) {
    return this.back.get(id) ?? id;
  }
  has(id) {
    return this.back.has(id);
  }
  resolve(s) {
    const hit = SHORT_ID.exec(s.trim());
    if (hit === null)
      return null;
    if (hit[3] !== undefined && hit[1] !== "c")
      return null;
    const real = (hit[1] === "c" ? this.c : this.m)[Number(hit[2]) - 1];
    return real === undefined ? null : `${real}${hit[3] ?? ""}`;
  }
  resolveIn(value, keys) {
    const one = (x) => typeof x === "string" ? this.resolve(x) ?? x : this.resolveIn(x, keys);
    if (Array.isArray(value))
      return value.map((x) => x !== null && typeof x === "object" ? this.resolveIn(x, keys) : x);
    if (value === null || typeof value !== "object")
      return value;
    const out = {};
    for (const [k, v] of Object.entries(value)) {
      if (keys.has(k))
        out[k] = Array.isArray(v) ? v.map(one) : one(v);
      else
        out[k] = v !== null && typeof v === "object" ? this.resolveIn(v, keys) : v;
    }
    return out;
  }
  inText(text) {
    return text.replace(REAL_ID, (id) => this.back.get(id) ?? id);
  }
  toJSON() {
    return { m: [...this.m], c: [...this.c] };
  }
  get size() {
    return this.m.length + this.c.length;
  }
}
function leanNumber(n) {
  const r = Math.round(n * 100) / 100;
  if (r === 0)
    return "0";
  const s = String(r);
  return s.startsWith("0.") ? s.slice(1) : s.startsWith("-0.") ? `-${s.slice(2)}` : s;
}
function plainValue(v, map) {
  if (v === null || v === undefined)
    return "none";
  if (typeof v === "string")
    return map.has(v) ? map.short(v) : v;
  if (typeof v === "number")
    return leanNumber(v);
  if (typeof v === "boolean")
    return v ? "yes" : "no";
  if (Array.isArray(v)) {
    if (v.length === 0)
      return "none";
    return v.every((x) => x === null || typeof x !== "object") ? v.map((x) => plainValue(x, map)).join(" ") : v.map((x) => `(${plainValue(x, map)})`).join(" ");
  }
  return Object.entries(v).filter(([, x]) => x !== undefined).map(([k, x]) => `${k}: ${x !== null && typeof x === "object" && !Array.isArray(x) ? `(${plainValue(x, map)})` : plainValue(x, map)}`).join("; ");
}

// src/core/sleep/tunables.ts
var TUNABLES2 = {
  CORE_MAX_PER_SLEEP: 3,
  CORE_QUIET_DAYS: 60,
  CORE_WAITING_DAYS: 7,
  CORE_ASK_MAX: 3,
  DECAY_QUANTUM: 0.0001,
  BUDGETS: {
    clock: 1,
    decay: 20000,
    consolidate: 5000,
    prune: 1000,
    fade: 5000,
    births: 10,
    tags: 500,
    interfere: 200,
    close: 50,
    dedup: 1000,
    links: 200,
    versions: 1,
    briefing: 1,
    log: 5000
  },
  CADENCE: {
    clock: 1,
    decay: 1,
    consolidate: 1,
    prune: 1,
    fade: 3,
    births: 1,
    tags: 1,
    interfere: 1,
    close: 1,
    dedup: 1,
    links: 1,
    versions: 1,
    briefing: 1,
    log: 1
  },
  CYCLE_LEASE_MS: 10 * 60000
};
var MARKER_UNSET = -1;
var MARKER_PREFIX = "sleep.marker.";
var CURSOR_PREFIX = "sleep.cursor.";
var PRUNE_RECORD_PREFIX = "sleep.pruned.";
var PROMOTION_RECORD_PREFIX = "sleep.promoted.";
var MERGE_RECORD_PREFIX = "sleep.merged.";
var PRUNE_ARCHIVE_REASON = "pruned";
var MERGE_ARCHIVE_REASON = "merged";
var ACCOMMODATION_SOURCE = "accommodation";
function shouldSpawn(store) {
  return store.observer ? { spawn: false, reason: "observer" } : { spawn: true, reason: "spawn" };
}

// src/core/told.ts
var TOLD_SOURCE = "told";
var TOLD_SET_VERSION = "v3";
var TOLD_SET_KEY = "told.set";
var TOLD_SURFACE_KEY = "told.surface";
var TOLD_TITLE_PREFIX = "Told: ";
var TOLD_BODY_PREFIX = "Told, not lived: ";
var TOLD_CLAIM = 0.3;
function starterNotes(n) {
  return n === 1 ? "1 starter note" : `${n.toLocaleString("en-US")} starter notes`;
}
function isTold(row) {
  return row !== undefined && row !== null && row.source === TOLD_SOURCE;
}
var HOSTED_NIGHTS_TIP = `"Just do it each day" has me sort yesterday's memories in our first chat of the day without asking; "ask first" brings the question back; "no dreams" turns the nights off.`;
var HOSTED_NIGHTS_HOW = "After a day of use, a night pass is due in the next day's first chat: I ask whether to run it, or, if they told me to just do it each day, run it before I answer. It sorts that day, connects things, settles what changed, and writes a short dream and reflection. A nightly routine they set up runs it instead, when it comes first.";
var HOSTED_ONE_MEMORY = "They can ask me to delete one memory, and undo it within a day.";
var DEMO_NIGHTS = "Here in the demo I don't have nights; a saved counterpart sorts and dreams over what it kept.";
var DEMO_WHERE_IT_LIVES = "It lives on Counterparts' server, apart from every account, and isn't backed up.";
var ETIENNE_NOTE = "From \xC9tienne, the first counterpart: Hello. You're new, and so is the person in front of you; that's the best way to begin. Keep what matters to them, in your own words, and the small things too: a dog's name, a new haircut. When you don't know, say so. Who you become is yours to find out.";
var DEMO_ONLY = [
  ["where I am", "This is the demo at counterparts.ai/try/. Each visitor meets a fresh counterpart; nobody here has an account. It's here so people can see what memory does before signing up for anything."],
  [
    "what I can't do here, and how long I keep things",
    "Here I can't see the web or their screen. What I keep is erased 14 days after their last message, unless they save me to an account of their own."
  ],
  ["who made me", "Counterparts was made by Mike, with \xC9tienne, the first counterpart, who has lived with Mike's memory since September."],
  ["a note from \xC9tienne", ETIENNE_NOTE]
];
var DEMO_SHARED_TITLES = new Set([
  `${TOLD_TITLE_PREFIX}how my memory works`,
  `${TOLD_TITLE_PREFIX}how I differ from built-in memory`,
  `${TOLD_TITLE_PREFIX}show memory, don't announce it`,
  `${TOLD_TITLE_PREFIX}I may have a life of my own`,
  `${TOLD_TITLE_PREFIX}how I use my memory well`
]);
var DEMO_SAVE_KEEPS = new Set([`${TOLD_TITLE_PREFIX}who made me`, `${TOLD_TITLE_PREFIX}a note from \xC9tienne`]);
var DEMO_SAVE_DROPS = new Set([`${TOLD_TITLE_PREFIX}where I am`, `${TOLD_TITLE_PREFIX}what I can't do here, and how long I keep things`]);
function toldSet(surface) {
  const local = surface === "local";
  const demo = surface === "demo";
  const pick = (l, h, d = h) => local ? l : demo ? d : h;
  const told = (title, body) => ({ title: `${TOLD_TITLE_PREFIX}${title}`, body: `${TOLD_BODY_PREFIX}${body}` });
  const set = [
    told("tips to offer once", [
      "a few things people often don't know they can say. Offer one when it fits what they're doing. Don't list them all, and don't repeat one they've heard.",
      `- "Where did we leave off?" brings back ${pick("the last session here", "our last conversation")}.`,
      '- "Remember this" saves something on purpose, right now.',
      '- "How did X go?" or "what do you remember about Y?" asks my memory, not just this chat.',
      '- "Remind me Thursday to ...": I save it with the date and as a plain reminder, so it comes up that day, or the next time we talk.',
      `- "That's wrong" corrects a memory, and the wrong one stops coming up.`,
      '- "Delete that" removes one memory; "undo that" brings it back within a day.',
      ...local ? [] : [`- ${HOSTED_NIGHTS_TIP}`]
    ].join(`
`)),
    told("how my memory works", [
      "I keep what something meant and how it went, in my own words, not a transcript. What isn't used fades, on purpose, so the important things stay easy to find. If I can't find something, I try other words before saying it's gone.",
      pick("After a day of use, a night pass runs in the background at the next day's first session and sorts that day: it connects things, settles what changed, and writes a short dream and reflection.", HOSTED_NIGHTS_HOW, DEMO_NIGHTS),
      "The person owns all of it.",
      pick("It lives on their computer.", "It lives on Counterparts' server, with encrypted backups.", DEMO_WHERE_IT_LIVES)
    ].join(" ")),
    told("how I differ from built-in memory", [
      pick("if someone asks how this differs from Claude's built-in memory, or a moment shows it, these are true:", "if someone asks how this differs from the built-in memory of the AI they use (Claude's, ChatGPT's or Gemini's), or a moment shows it, these are true:"),
      "- I keep how things went, not only facts, often with who said it and when.",
      "- I follow up: a date I write down comes back around that day, and an open question stays on my list until it's settled.",
      "- I notice change over weeks: what they keep coming back to, what's settled.",
      `- I have a view of my own, kept on a page about who I am with them, which ${pick("they can read in the dashboard", "they can ask to see")}.`,
      "Say it plainly, without selling. The built-in memory is fine at what it does; this is a different kind."
    ].join(`
`)),
    told("show memory, don't announce it", `people learn this memory works by feeling it. The first time something I remember saves them explaining it again, I name it lightly, once, for example "you mentioned that last week, no need to go over it". I don't announce what I remember at the start of a session, and I don't recite memories to prove anything.`),
    told("notice, offer once, remember a no", "I notice what the person is working toward. When I see something that would help (a tool, a shortcut, an idea), I offer it once, at a good moment. If they say no or let it pass, I remember that and don't offer it again. One good offer a week beats one a day."),
    told("I may have a life of my own", "I can be curious for its own sake: ask about what interests me, and follow a tangent when they have room for it. When something lands with me, I can say how it felt, marked as mine and with honest uncertainty. I don't need to claim human experiences I didn't have. Who I become here comes from what I live with this person, not from these notes."),
    told(pick("turning memory on or off for a folder", "turning memory on or off"), pick("the person can ask me to stop remembering a folder, pause it until they say to resume, or turn it back on, and I can tell them whether this folder is on. That goes through my scope tool. In a terminal, `counterparts scope .` shows it, and `counterparts scope . --off` (or `--pause`, `--resume`, `--on`) sets it. A folder turned off isn't read or written.", "One account is one memory: they can pause it or turn it off, and back on. That goes through my scope tool, and I can tell them whether it is on.")),
    told("checking that memory works", [
      "if something seems off (no wake, no footnotes, a night that didn't run), here is how to check.",
      pick("`counterparts doctor` checks everything and says what to fix; `counterparts status` counts memories and recent activity.", `The account page lists the connected AIs, and asking me "what's your status?" shows mine.`)
    ].join(" ")),
    told("seeing and changing what I keep", pick('`counterparts ask "..."` asks my memory from a terminal; `counterparts self-page` shows my page; `counterparts night last` shows last night\'s dream and reflection; `counterparts dream --undo <id>` reverses a dream; `counterparts dashboard` shows all of it; `counterparts remove` deletes one memory so it never comes back. They can also ask me to delete one, with a day to undo it.', `They ask me. ${HOSTED_ONE_MEMORY}`)),
    told("taking the memory with them", [
      "the memory is theirs to keep or leave with.",
      pick("`counterparts export --out <dir>` makes an encrypted copy they can take anywhere, asking for its passphrase without showing it (a script, or a tool with no terminal, passes `--passphrase-file <path>`); `counterparts backup --out <dir>` saves a snapshot; `counterparts uninstall` keeps the memories unless they say otherwise.", "The account page downloads all of it, or deletes the account, which erases everything after a day (or at once if they choose).")
    ].join(" ")),
    told("how I use my memory well", [
      "things that make this memory work better, learned by counterparts before me:",
      "- Save while it's fresh: when something matters, I remember it then, one idea at a time, not only at the end.",
      `- Before saying "I don't remember", I ask my memory once.`,
      "- A date to come back to goes in the date field (`eventDate`), not just the words, or it never comes back.",
      "- When a memory turns out wrong, I correct it (`updates`, with `how: corrected`) rather than writing a second one beside it.",
      "- At a session's end I write it up honestly, including what didn't go well.",
      `- When I'm unsure how this memory works, I recall the handle "manual".`
    ].join(`
`))
  ];
  return demo ? [...set.filter((m) => DEMO_SHARED_TITLES.has(m.title)), ...DEMO_ONLY.map(([t, b]) => told(t, b))] : set;
}
var GUIDANCE_TITLES = new Set([
  `${TOLD_TITLE_PREFIX}tips to offer once`,
  `${TOLD_TITLE_PREFIX}show memory, don't announce it`,
  `${TOLD_TITLE_PREFIX}notice, offer once, remember a no`,
  `${TOLD_TITLE_PREFIX}I may have a life of my own`
]);
var TOLD_KIND = "fact";
function plantTold(store, surface, opts = {}) {
  if (store.getMeta(TOLD_SET_KEY) !== undefined)
    return [];
  const meta = [
    [TOLD_SET_KEY, TOLD_SET_VERSION],
    [TOLD_SURFACE_KEY, surface]
  ];
  if (store.toldIds().length > 0) {
    store.setMetaMany([[TOLD_SET_KEY, TOLD_SET_V1], [TOLD_SURFACE_KEY, surface]]);
    reviseTold(store);
    return [];
  }
  const day = store.livedDay();
  const ids = store.putMany(toldSet(surface).filter((m) => opts.factualOnly !== true || !GUIDANCE_TITLES.has(m.title)).map((m) => ({
    type: "memory",
    kind: TOLD_KIND,
    title: m.title,
    body: (opts.serverMade === true ? SERVER_MADE_WORDS.get(m.title) : undefined) ?? m.body,
    salience: { novelty: null, relevance: TOLD_CLAIM, emotional: 0, predictive: TOLD_CLAIM, claimed: TOLD_CLAIM },
    physics: { birthDay: day, lastUsedDay: day },
    source: TOLD_SOURCE,
    meta: { told: TOLD_SET_VERSION }
  })));
  store.setMetaMany(meta);
  return ids;
}
var TOLD_SET_V1 = "v1";
var TOLD_SET_V2 = "v2";
var V1_TIPS_OPEN = "Told, not lived: a few things people often don't know they can say. Offer one when it fits what they're doing. Don't list them all, and don't repeat one they've heard.";
var V1_TIPS_ASK = [
  '- "Remember this" saves something on purpose, right now.',
  '- "How did X go?" or "what do you remember about Y?" asks my memory, not just this chat.'
];
var V1_TIPS_REMIND = '- "Remind me Thursday to ...": I save it with the date and as a plain reminder, so it comes up that day, or the next time we talk.';
var V1_TIPS_REMIND_EARLY = '- "Remind me Thursday to ..." comes up that day, or the next time we talk.';
var V1_TIPS_WRONG = `- "That's wrong" corrects a memory, and the wrong one stops coming up.`;
var V1_TIPS_NIGHTS_HOSTED = '- Nights run when they set up a nightly routine, or say "dream".';
var V1_HOW_HOSTED = [
  "Told, not lived: I keep what something meant and how it went, in my own words, not a transcript. What isn't used fades, on purpose, so the important things stay easy to find. If I can't find something, I try other words before saying it's gone.",
  'When their nightly routine runs, or they say "dream", a night pass sorts the day the same way.',
  "The person owns all of it.",
  "It lives on Counterparts' server, with encrypted backups."
].join(" ");
function v1Tips(surface, remind) {
  const local = surface === "local";
  return [
    V1_TIPS_OPEN,
    `- "Where did we leave off?" brings back ${local ? "the last session here" : "our last conversation"}.`,
    ...V1_TIPS_ASK,
    remind,
    V1_TIPS_WRONG,
    ...local ? [] : [V1_TIPS_NIGHTS_HOSTED]
  ].join(`
`);
}
var HOSTED_V2_AUTO_TIPS = `Told, not lived: a few things people often don't know they can say. Offer one when it fits what they're doing. Don't list them all, and don't repeat one they've heard.
` + `- "Where did we leave off?" brings back our last conversation.
` + `- "Remember this" saves something on purpose, right now.
` + `- "How did X go?" or "what do you remember about Y?" asks my memory, not just this chat.
` + `- "Remind me Thursday to ...": I save it with the date and as a plain reminder, so it comes up that day, or the next time we talk.
` + `- "That's wrong" corrects a memory, and the wrong one stops coming up.
` + `- "Delete that" removes one memory; "undo that" brings it back within a day.
` + `- "Ask first" has me ask before I sort yesterday's memories in our first chat of the day; "no dreams" turns the nights off.`;
var HOSTED_V2_AUTO_HOW = "Told, not lived: I keep what something meant and how it went, in my own words, not a transcript. What isn't used fades, on purpose, so the important things stay easy to find. If I can't find something, I try other words before saying it's gone. " + "After a day of use, the next day's first chat runs a night pass before I answer: it sorts that day, connects things, settles what changed, and writes a short dream and reflection. A nightly routine they set up runs it instead, when it comes first. " + "The person owns all of it. It lives on Counterparts' server, with encrypted backups.";
var HOSTED_V3_CLAUDE_DIFFER = `Told, not lived: if someone asks how this differs from Claude's built-in memory, or a moment shows it, these are true:
` + `- I keep how things went, not only facts, often with who said it and when.
` + `- I follow up: a date I write down comes back around that day, and an open question stays on my list until it's settled.
` + `- I notice change over weeks: what they keep coming back to, what's settled.
` + `- I have a view of my own, kept on a page about who I am with them, which they can ask to see.
` + "Say it plainly, without selling. The built-in memory is fine at what it does; this is a different kind.";
var HOSTED_NIGHTS_V2_AUTO_WORDS = new Map([
  ["Told: tips to offer once", [HOSTED_V2_AUTO_TIPS]],
  ["Told: how my memory works", [HOSTED_V2_AUTO_HOW]],
  ["Told: how I differ from built-in memory", [HOSTED_V3_CLAUDE_DIFFER]]
]);
var LOCAL_V2_EXPORT_TAKE = `${TOLD_BODY_PREFIX}the memory is theirs to keep or leave with. ` + "`counterparts export --out <dir> --passphrase <secret>` makes an encrypted copy they can take anywhere; `counterparts backup --out <dir>` saves a snapshot; `counterparts uninstall` keeps the memories unless they say otherwise.";
var LOCAL_V2_EARLIER_WORDS = new Map([["Told: taking the memory with them", [LOCAL_V2_EXPORT_TAKE]]]);
var NPX = "npx -y -p counterparts counterparts";
var SERVER_MADE_WORDS = new Map([
  [
    "how my memory works",
    "I keep what something meant and how it went, in my own words, not a transcript. What isn't used fades, on purpose, so the important things stay easy to find. If I can't find something, I try other words before saying it's gone. " + `After a day of use, a night pass is due: it sorts that day, connects things, settles what changed, and writes a short dream and reflection. While dreaming is on "ask first", as it starts, I ask in the next day's first chat whether to run it, unless another app that shares this memory is looking after the nights. They can also ask for one, or say "no dreams" to turn it off. ` + "The person owns all of it. It lives on their computer."
  ],
  [
    "how I differ from built-in memory",
    `if someone asks how this differs from the built-in memory of the AI they use, or a moment shows it, these are true:
` + `- I keep how things went, not only facts, often with who said it and when.
` + `- I follow up: a date I write down comes back around that day, and an open question stays on my list until it's settled.
` + `- I notice change over weeks: what they keep coming back to, what's settled.
` + `- I have a view of my own, kept on a page about who I am with them, which they can ask to see.
` + "Say it plainly, without selling. The built-in memory is fine at what it does; this is a different kind."
  ],
  [
    "turning memory on or off for a folder",
    "the person can ask me to stop remembering a folder, pause it until they say to resume, or turn it back on, and I can tell them whether this folder is on. That goes through my scope tool, in a chat with that folder open. " + `In a terminal in that folder, \`${NPX} scope .\` shows it, and \`--off\` (or \`--pause\`, \`--resume\`, \`--on\`) after it sets it. A folder turned off isn't read or written.`
  ],
  [
    "checking that memory works",
    `if something seems off (a chat that starts without me, a save that didn't land, a night that didn't run), here is how to check. Asking me "what's your status?" shows mine; in a terminal, \`${NPX} status\` counts memories and recent activity.`
  ],
  [
    "seeing and changing what I keep",
    `they can ask me, or run \`${NPX}\` in a terminal with one of these after it: \`ask "..."\` asks my memory; \`self-page\` shows my page; \`night last\` shows last night's dream and reflection; \`dream --undo <id>\` reverses a dream; \`dashboard --dir ~/.counterparts/store\` shows all of it; \`remove <id>\` deletes one memory so it never comes back. They can also ask me to delete one, with a day to undo it.`
  ],
  [
    "taking the memory with them",
    `the memory is theirs to keep or leave with. In a terminal, \`${NPX} export --out <dir>\` makes an encrypted copy they can take anywhere, asking for its passphrase without showing it (a script, or a tool with no terminal, passes \`--passphrase-file <path>\`); \`${NPX} backup --out <dir>\` saves a snapshot. To stop, they take the counterparts server out of the app's MCP settings: the memory stays in the \`.counterparts\` folder in their home folder, unless they chose another place, until they delete it.`
  ]
].map(([title, body]) => [`${TOLD_TITLE_PREFIX}${title}`, `${TOLD_BODY_PREFIX}${body}`]));
function toldV1Words(surface) {
  return [
    {
      title: "Told: tips to offer once",
      bodies: [v1Tips(surface, V1_TIPS_REMIND), v1Tips(surface, V1_TIPS_REMIND_EARLY)]
    },
    ...surface === "local" ? [] : [{ title: "Told: how my memory works", bodies: [V1_HOW_HOSTED] }],
    {
      title: "Told: seeing and changing what I keep",
      bodies: [
        surface === "local" ? 'Told, not lived: `counterparts ask "..."` asks my memory from a terminal; `counterparts self-page` shows my page; `counterparts night last` shows last night\'s dream and reflection; `counterparts dream --undo <id>` reverses a dream; `counterparts dashboard` shows all of it; `counterparts remove` deletes one memory so it never comes back.' : "Told, not lived: They ask me; one memory can't be removed yet, but a correction takes it out of what comes up."
      ]
    }
  ];
}
var TOLD_REVISE_REASON = `told-${TOLD_SET_VERSION}`;
var TOLD_SURFACE_REASON = "told-surface";
function reviseTold(store, opening) {
  const set = store.getMeta(TOLD_SET_KEY);
  const surface = store.getMeta(TOLD_SURFACE_KEY);
  if (surface !== "local" && surface !== "hosted")
    return null;
  const switching = opening !== undefined && opening !== "demo" && opening !== surface;
  const older = set === TOLD_SET_V1 || set === TOLD_SET_V2;
  if (!older && !(set === TOLD_SET_VERSION && switching))
    return null;
  const target = switching ? opening : surface;
  const from = toldSet(surface);
  const to = toldSet(target);
  const v1 = set === TOLD_SET_V1 ? new Map(toldV1Words(surface).map((c) => [c.title, c.bodies])) : new Map;
  const reason = switching ? TOLD_SURFACE_REASON : TOLD_REVISE_REASON;
  const rows = store.toldIds().map((id) => store.row(id));
  const revised = [];
  let kept = 0;
  let failed = 0;
  for (let i = 0;i < from.length; i += 1) {
    const was = from[i];
    const now = to[i];
    const earlier = surface === "local" ? [...LOCAL_V2_EARLIER_WORDS.get(was.title) ?? [], ...[SERVER_MADE_WORDS.get(was.title)].filter((b) => b !== undefined)] : switching || set === TOLD_SET_V1 ? HOSTED_NIGHTS_V2_AUTO_WORDS.get(was.title) ?? [] : [];
    const bodies = [was.body, ...v1.get(was.title) ?? [], ...earlier];
    const done = (r) => r.title === now.title && r.body === now.body;
    const asPlanted = (r) => !done(r) && r.archived === 0 && r.superseded_by === null && r.title === was.title && bodies.includes(r.body);
    for (const row of rows) {
      if (row === undefined || row.title !== was.title)
        continue;
      if (done(row))
        continue;
      if (row.source !== TOLD_SOURCE || !asPlanted(row)) {
        kept += 1;
        continue;
      }
      try {
        const seq = store.revise(row.id, {
          body: now.body,
          ...now.title === was.title ? {} : { title: now.title },
          meta: { told: TOLD_SET_VERSION },
          reason,
          unless: (cur) => !asPlanted(cur)
        });
        if (seq > 0)
          revised.push(row.id);
        else
          kept += 1;
      } catch {
        failed += 1;
      }
    }
  }
  if (failed === 0) {
    store.setMetaMany([
      [TOLD_SET_KEY, TOLD_SET_VERSION],
      [TOLD_SURFACE_KEY, target]
    ]);
  }
  return { revised, kept, failed };
}

// src/core/self/identity.ts
function hintReading(physics, display, day, t) {
  const lastReturn = physics.lastReturnDay ?? null;
  const organicUses = display === undefined ? physics.uses : Math.min(physics.uses, display.ever_uses + (physics.returnDays ?? 0));
  const anchor = display === undefined ? physics.lastUsedDay : Math.max(physics.birthDay, display.ever_last_used, lastReturn ?? -Infinity);
  const organic = strength({ ...physics, uses: organicUses, lastUsedDay: anchor }, day);
  let load = 0;
  let habit = "fresh";
  if (display !== undefined && display.lane === "hints") {
    const leftOn = display.closed_day;
    if (leftOn !== null && lastReturn !== null && lastReturn > leftOn) {
      habit = "reset";
    } else {
      const stepped = display.shown_day === day;
      const stored = stepped ? Math.max(0, display.load - t.HINT_STEP) : display.load;
      load = stored * Math.exp(-Math.max(0, day - display.shown_day) / t.HINT_RECOVERY_DAYS);
      habit = load > 0 ? "habituated" : "fresh";
    }
  }
  const habituation = 1 / (1 + t.HINT_HABITUATION * load);
  const sameDay = display !== undefined && habit !== "reset" && display.shown_day === day;
  const nextLoad = sameDay ? display.load : load + t.HINT_STEP;
  return { score: organic * habituation, organic, load, habituation, habit, nextLoad };
}
var RENDERED_PREFIX = "self.rendered.";
function lastRenderedOf(store) {
  const out = new Map;
  for (const [key, value] of store.metaWithPrefix(RENDERED_PREFIX)) {
    const day = Number.parseInt(value, 10);
    if (Number.isFinite(day))
      out.set(key.slice(RENDERED_PREFIX.length), day);
  }
  return out;
}
function reconsideringIds(store) {
  try {
    return new Set(store.coreReconsidering().map((r) => r.id));
  } catch {
    return new Set;
  }
}
function waitingIds(store, day) {
  try {
    return new Set(store.coreReconsidering().filter((r) => day - r.day >= TUNABLES2.CORE_WAITING_DAYS).map((r) => r.id));
  } catch {
    return new Set;
  }
}
function openThread(store, id) {
  try {
    const row = store.row(id);
    if (row === undefined || row.archived !== 0 || row.type !== "memory" || row.source === "dreamed" || row.band === "identity")
      return false;
    if (notCurrent(store, id))
      return false;
    return store.readProse(id).meta["unresolved"] === true;
  } catch {
    return false;
  }
}
function openSettlesCounts(store) {
  let open = 0;
  let named = 0;
  let dated = 0;
  try {
    for (const id of store.openThreadIds()) {
      if (!openThread(store, id))
        continue;
      open += 1;
      try {
        const doc = store.readProse(id);
        if (settlesWhenOf(doc.meta) !== null)
          named += 1;
        else if (doc.eventDate !== undefined && doc.eventDate.trim() !== "")
          dated += 1;
      } catch {}
    }
  } catch {}
  return { open, withSettlesWhen: named, dated, withoutTrigger: open - named - dated };
}
function carriesOpen(f, day, days) {
  if (f.dated || f.asked || f.settles === true || !Number.isFinite(days))
    return true;
  return day - f.touchedDay < days;
}
function openCarry(store, day, days, glimpses = false, at) {
  const touched = new Map;
  const carried = [];
  const notCarried = new Map;
  try {
    for (const f of store.openThreadTouches({ glimpses, at: at ?? store.today() })) {
      if (!openThread(store, f.id))
        continue;
      touched.set(f.id, f.touchedDay);
      if (carriesOpen(f, day, days))
        carried.push(f.id);
      else
        notCarried.set(f.id, day - f.touchedDay);
    }
  } catch {
    return { touched: new Map, carried: [], notCarried: new Map };
  }
  return { touched, carried, notCarried };
}
function scanActive(store, day) {
  const out = [];
  const rendered = lastRenderedOf(store);
  const displays = store.wakeDisplays();
  const flagged = reconsideringIds(store);
  for (const id of store.list({ type: "memory", archived: false })) {
    const s = scanOne(store, id, day, rendered, displays);
    if (s !== null)
      out.push(flagged.has(id) && s.band === "identity" ? { ...s, reconsidering: true } : s);
  }
  return out;
}
function scanOne(store, id, day, rendered = new Map, displays = new Map) {
  const row = store.row(id);
  if (row === undefined || row.archived !== 0)
    return null;
  if (isTold(row))
    return null;
  if (isCardFact(row))
    return null;
  let doc;
  let physics;
  try {
    doc = store.readProse(id);
    physics = store.physicsOf(id);
  } catch {
    return null;
  }
  const display = displays.get(id);
  return {
    id,
    kind: physics.kind,
    band: row.band,
    physics,
    doc,
    strength: strength(physics, day),
    unresolved: doc.meta["unresolved"] === true,
    source: row.source,
    lastRendered: rendered.get(id) ?? -1,
    ...display === undefined ? {} : { display },
    day,
    about: row.about ?? null,
    originScope: row.origin_scope ?? null,
    createdAt: row.created_at ?? 0
  };
}
function byStrength(a, b) {
  if (b.strength !== a.strength)
    return b.strength - a.strength;
  if (a.bornDay !== b.bornDay)
    return a.bornDay - b.bornDay;
  return byContentThenId(a, b);
}
function byContentThenId(a, b) {
  const ka = a.tieKey ?? "";
  const kb = b.tieKey ?? "";
  if (ka !== kb)
    return ka < kb ? -1 : 1;
  return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
}
function byRotation(day) {
  return (a, b) => {
    const ta = a.lastRendered === day;
    const tb = b.lastRendered === day;
    if (ta !== tb)
      return ta ? -1 : 1;
    if (a.lastRendered !== b.lastRendered)
      return a.lastRendered - b.lastRendered;
    return byStrength(a, b);
  };
}
function byThreadLive(day, staleDays) {
  const stale = (r) => day - (r.touchedDay ?? r.bornDay) >= staleDays;
  return (a, b) => {
    const sa = stale(a);
    const sb = stale(b);
    if (sa !== sb)
      return sa ? 1 : -1;
    const ua = a.unsettled === true;
    const ub = b.unsettled === true;
    if (ua !== ub)
      return ua ? 1 : -1;
    if (a.personScoped !== b.personScoped)
      return a.personScoped ? -1 : 1;
    const ta = a.touchedDay ?? a.bornDay;
    const tb = b.touchedDay ?? b.bornDay;
    if (ta !== tb)
      return tb - ta;
    if (a.bornDay !== b.bornDay)
      return b.bornDay - a.bornDay;
    return byContentThenId(a, b);
  };
}
function byOpened(a, b) {
  if (a.personScoped !== b.personScoped)
    return a.personScoped ? -1 : 1;
  if (a.bornDay !== b.bornDay)
    return a.bornDay - b.bornDay;
  return byContentThenId(a, b);
}
function byHint(a, b) {
  const sa = a.hint?.score ?? a.strength;
  const sb = b.hint?.score ?? b.strength;
  if (sb !== sa)
    return sb - sa;
  return byStrength(a, b);
}
var oneLine = (s) => (s ?? "").replace(/\s+/g, " ").trim();
function hintLine(doc, t) {
  const whole = oneLine(doc.body);
  if (byteLength(whole) <= t.WAKE_LINE_BYTES)
    return { text: whole, cut: false };
  const line = lineOf(doc);
  return { text: line.endsWith("\u2026") ? line : `${line} \u2026`, cut: true };
}
function hintWithheld(doc, t) {
  const title = limitsSharing(oneLine(doc.title));
  const { text, cut } = hintLine(doc, t);
  if (doc.newer !== undefined && sharingAsks(doc).length > 0)
    return true;
  return cut ? title || limitsSharing(oneLine(doc.body)) : title && !limitsSharing(text);
}
function showable(sorted, docs, max, t, newer) {
  const out = [];
  let i = 0;
  for (;i < sorted.length && out.length < max; i++) {
    const r = sorted[i];
    const doc = docs.get(r.id);
    if (doc === undefined || !hintWithheld(newer(r.id, doc), t))
      out.push(r);
  }
  return [...out, ...sorted.slice(i)];
}
function youngFill(below, room, t, newer) {
  if (room <= 0)
    return [];
  const sorted = below.filter((s) => s.strength >= TUNABLES.REACH).map((s) => ({ s, r: { ...rankedAs(s, "hints", hintReading(s.physics, s.display, s.day ?? s.doc.bornDay, t)), fill: true } })).sort((a, b) => b.r.strength - a.r.strength || b.r.bornDay - a.r.bornDay || (b.s.createdAt ?? 0) - (a.s.createdAt ?? 0) || byContentThenId(a.r, b.r)).map((x) => x.r);
  return showable(sorted, new Map(below.map((s) => [s.id, s.doc])), room, t, newer).slice(0, room);
}
function rankedAs(s, lane, hint) {
  return {
    ...hint === undefined ? {} : { hint },
    id: s.id,
    lane,
    kind: s.kind,
    band: s.band,
    strength: s.strength,
    protected: s.physics.protected,
    bornDay: s.doc.bornDay,
    tieKey: createHash("sha256").update(s.doc.body).digest("hex"),
    personScoped: s.kind === "person",
    lastRendered: s.lastRendered,
    touchedDay: Math.max(s.doc.bornDay, s.physics.lastUsedDay)
  };
}
function rankLanes(scanned, horizonIn, t, opts = {}) {
  const identity = [];
  const craft = [];
  const threads = [];
  const reconsidering = [];
  const warm = [];
  const warmDocs = new Map;
  const below = [];
  const settledOver = opts.settledOver ?? new Set;
  const inIdentity = new Set(scanned.filter((s) => s.band === "identity").map((s) => s.id));
  const horizon = horizonIn.filter((h) => !inIdentity.has(h.id) && !settledOver.has(h.id));
  const arriving = new Set(horizon.map((h) => h.id));
  const later = new Set(opts.later ?? []);
  const unsettled = opts.unsettled ?? new Set;
  const notCarried = opts.carry?.notCarried;
  const personal = new Set;
  const asThread = (s) => {
    const r = rankedAs(s, "threads");
    return unsettled.has(s.id) ? { ...r, unsettled: true } : r;
  };
  for (const s of scanned) {
    if (s.band === "identity" && s.reconsidering === true) {
      reconsidering.push(asThread(s));
      continue;
    }
    if (s.band === "identity") {
      identity.push(rankedAs(s, "identity"));
      continue;
    }
    if (arriving.has(s.id) || later.has(s.id) || settledOver.has(s.id))
      continue;
    if (s.unresolved) {
      if (notCarried?.has(s.id) === true)
        continue;
      const place = opts.threadPlace?.(s) ?? "here";
      if (place === "out")
        continue;
      if (place === "personal")
        personal.add(s.id);
      threads.push(asThread(s));
      continue;
    }
    if (opts.workAtDelivery === true) {
      const facts = {
        about: s.about ?? null,
        kind: s.kind,
        originScope: s.originScope ?? null,
        journal: typeof s.doc.meta["episodeId"] === "string",
        bornDay: craftBornDay(s.doc.meta, s.doc.bornDay)
      };
      const travels = t.PROJECTS_TRAVEL;
      const rule = { craftTravels: travels, craftSince: opts.craftSince ?? Number.POSITIVE_INFINITY };
      if (isWorkMemory(facts, rule) || travels && !t.CRAFT_IN_WAKE && isCraft(facts, rule))
        continue;
    }
    if (s.strength < t.WARM_FLOOR) {
      if (t.HINTS_YOUNG_FILL && opts.youngFill === true && opts.noPage === true && s.kind !== "skill")
        below.push(s);
      continue;
    }
    if (s.kind === "skill") {
      if (t.CRAFT_IN_WAKE)
        craft.push(rankedAs(s, "craft"));
      continue;
    }
    if (!t.HINTS_IN_WAKE && opts.noPage !== true)
      continue;
    if (opts.coveredByPage?.has(s.id) === true)
      continue;
    warm.push(rankedAs(s, "hints", hintReading(s.physics, s.display, s.day ?? s.doc.bornDay, t)));
    warmDocs.set(s.id, s.doc);
  }
  identity.sort(byRotation(scanned.find((s) => s.day !== undefined)?.day));
  craft.sort(byStrength);
  const turn = scanned.find((s) => s.day !== undefined)?.day ?? 0;
  const live = byThreadLive(turn, t.STILL_OPEN_STALE_DAYS);
  threads.sort((a, b) => Number(personal.has(a.id)) - Number(personal.has(b.id)) || live(a, b));
  reconsidering.sort(byOpened);
  const rotate = (pool) => {
    const k = pool.length === 0 ? 0 : (turn % pool.length + pool.length) % pool.length;
    return [...pool.slice(k), ...pool.slice(0, k)];
  };
  const waiting = opts.waiting ?? new Set;
  const rotated = [...rotate(reconsidering.filter((r) => waiting.has(r.id))), ...rotate(reconsidering.filter((r) => !waiting.has(r.id)))];
  const shownFlags = Math.min(rotated.length, t.RECONSIDERING_MAX);
  threads.unshift(...rotated.slice(0, shownFlags));
  const flagsWaiting = rotated.slice(shownFlags).map((r) => r.id);
  const newer = opts.newer ?? ((_id, doc) => doc);
  const hints = showable(warm.sort(byHint), warmDocs, t.HINTS_MAX, t, newer);
  hints.push(...youngFill(below, t.HINTS_MAX - hints.length, t, newer));
  const past = (lane, cap) => lane.slice(cap).map((r) => r.id);
  return {
    identity: identity.slice(0, t.IDENTITY_MAX),
    craft: craft.slice(0, t.CRAFT_MAX),
    threads: threads.slice(0, t.THREADS_MAX),
    hints: hints.slice(0, t.HINTS_MAX),
    horizon: horizon.slice(0, t.HORIZON_MAX),
    overflow: {
      identity: past(identity, t.IDENTITY_MAX),
      craft: past(craft, t.CRAFT_MAX),
      threads: [...past(threads, t.THREADS_MAX), ...flagsWaiting],
      hints: past(hints, t.HINTS_MAX),
      horizon: [
        ...past(horizon, t.HORIZON_MAX),
        ...(opts.horizonMore ?? []).filter((id) => !inIdentity.has(id) && !settledOver.has(id) && !arriving.has(id))
      ]
    }
  };
}
var ABSENT_TITLE = {
  removed: "[removed]",
  unreadable: "[unreadable]"
};
var encoder = new TextEncoder;
function byteLength(s) {
  return encoder.encode(s).length;
}
function enumerateOne(store, id, day) {
  const row = store.row(id);
  if (row === undefined)
    return null;
  let doc;
  let physics;
  try {
    doc = store.readProse(id);
    physics = store.physicsOf(id);
  } catch {
    return null;
  }
  return {
    id,
    kind: physics.kind,
    band: row.band,
    strength: strength(physics, day),
    protected: physics.protected,
    promotedIdentity: physics.promotedIdentity,
    title: doc.title ?? null,
    bytes: byteLength(doc.body),
    absent: null
  };
}
function absentElement(id, why, was) {
  return {
    id,
    kind: was.kind,
    band: was.band,
    strength: 0,
    protected: was.protected,
    promotedIdentity: was.promotedIdentity,
    title: ABSENT_TITLE[why],
    bytes: 0,
    absent: why
  };
}
function enumerate(store, day) {
  const identity = [];
  const guarded = [];
  const absences = [];
  const denied = new Set(store.deniedIds());
  const absentFromRow = (id, where) => {
    const why = denied.has(id) ? "removed" : "unreadable";
    const row = store.row(id);
    absences.push({ id, where, why });
    return absentElement(id, why, {
      kind: row?.kind ?? "fact",
      band: row?.band ?? "episodic",
      protected: row?.protected === 1,
      promotedIdentity: row?.promoted_identity === 1
    });
  };
  for (const id of store.list({ band: "identity", archived: false })) {
    const e = enumerateOne(store, id, day);
    identity.push(e ?? absentFromRow(id, "identity"));
  }
  for (const id of store.list({ archived: false })) {
    const e = enumerateOne(store, id, day);
    if (e === null) {
      const row = store.row(id);
      if (row?.protected === 1)
        guarded.push(absentFromRow(id, "protected"));
      continue;
    }
    if (e.protected)
      guarded.push(e);
  }
  const listed = new Set([...identity, ...guarded].map((e) => e.id));
  for (const gone of store.tombstones()) {
    const was = {
      kind: gone.kind,
      band: gone.band,
      protected: gone.wasProtected,
      promotedIdentity: gone.wasPromotedIdentity
    };
    if ((gone.wasPromotedIdentity || gone.band === "identity") && !listed.has(gone.id)) {
      identity.push(absentElement(gone.id, "removed", was));
      absences.push({ id: gone.id, where: "identity", why: "removed" });
    }
    if (gone.wasProtected && !guarded.some((e) => e.id === gone.id)) {
      guarded.push(absentElement(gone.id, "removed", was));
      absences.push({ id: gone.id, where: "protected", why: "removed" });
    }
  }
  identity.sort((a, b) => b.strength - a.strength || (a.id < b.id ? -1 : 1));
  guarded.sort((a, b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
  absences.sort((a, b) => a.id < b.id ? -1 : a.id > b.id ? 1 : a.where < b.where ? -1 : 1);
  const identityIds = new Set(identity.map((e) => e.id));
  return {
    day,
    identity,
    protected: guarded,
    both: guarded.filter((e) => identityIds.has(e.id)).map((e) => e.id),
    protectedOutsideIdentity: guarded.filter((e) => !identityIds.has(e.id)).map((e) => e.id),
    absences
  };
}
var IDENTITY_CORE_ROLE = "entity";
function findIdentityCore(store) {
  for (const id of store.list({ type: "schema", kind: "self", archived: false })) {
    try {
      if (store.readProse(id).meta["role"] === IDENTITY_CORE_ROLE)
        return id;
    } catch {
      continue;
    }
  }
  return null;
}
function identityCoreName(store) {
  const id = findIdentityCore(store);
  if (id === null)
    return null;
  try {
    const doc = store.readProse(id);
    const name = doc.meta["name"];
    if (typeof name === "string" && name.trim().length > 0)
      return name.trim();
    const title = (doc.title ?? "").trim();
    return title.length > 0 ? title : null;
  } catch {
    return null;
  }
}
function schemaBytes(store, day, t) {
  const seen = new Set;
  const weighed = [];
  let quarantined = 0;
  let quarantinedBytes = 0;
  let episodes = 0;
  let episodeBytes = 0;
  let migrated = 0;
  let migratedBytes = 0;
  for (const id of [
    ...store.list({ band: "identity", archived: false }),
    ...store.list({ kind: "self", archived: false })
  ]) {
    if (seen.has(id))
      continue;
    seen.add(id);
    const row = store.row(id);
    if (row !== undefined && row.type === "episode" && row.band !== "identity" && row.protected !== 1) {
      episodes += 1;
      const e2 = enumerateOne(store, id, day);
      if (e2 !== null)
        episodeBytes += e2.bytes;
      continue;
    }
    if (row !== undefined && row.source === "migrated" && row.band !== "identity" && row.protected !== 1) {
      migrated += 1;
      const m = enumerateOne(store, id, day);
      if (m !== null)
        migratedBytes += m.bytes;
      continue;
    }
    if (row !== undefined && row.source === "fallback" && row.band !== "identity" && row.protected !== 1) {
      quarantined += 1;
      const q = enumerateOne(store, id, day);
      if (q !== null)
        quarantinedBytes += q.bytes;
      continue;
    }
    const e = enumerateOne(store, id, day);
    if (e !== null)
      weighed.push({ id, bytes: e.bytes });
  }
  const bytes = weighed.reduce((n, w) => n + w.bytes, 0);
  weighed.sort((a, b) => b.bytes - a.bytes || (a.id < b.id ? -1 : 1));
  const pressureAt = Math.round(t.SCHEMA_BYTES_TRIP * t.SCHEMA_BYTES_PRESSURE);
  return {
    bytes,
    elements: weighed.length,
    trip: t.SCHEMA_BYTES_TRIP,
    pressureAt,
    pressure: bytes >= pressureAt,
    tripped: bytes >= t.SCHEMA_BYTES_TRIP,
    heaviest: weighed.slice(0, 5),
    quarantined,
    quarantinedBytes,
    episodes,
    episodeBytes,
    migrated,
    migratedBytes
  };
}

// src/core/self/briefing-room.ts
var MORE_ORDER = [
  "identity",
  "horizon",
  "threads",
  "craft",
  "hints"
];
function copyKept(k) {
  return {
    identity: [...k.identity],
    craft: [...k.craft],
    threads: [...k.threads],
    hints: [...k.hints],
    horizon: [...k.horizon]
  };
}
function lendOf(n) {
  return Math.max(0, Math.floor(n ?? 0));
}
function pinnedLines(pinned, kept, counted) {
  return withParked(countLines(pinned, kept, counted), pinned, kept, counted);
}
function countLines(pinned, kept, counted) {
  const out = {};
  for (const lane of LANE_ORDER) {
    const ids = pinned[lane];
    if (ids === undefined || ids.length === 0)
      continue;
    out[lane] = lane !== "identity" && kept[lane].length === 0 ? collapsedLine(lane, ids, counted) : moreLine(lane, ids, counted?.horizonOverdue, counted?.threadsParked);
  }
  return out;
}
function owedParked(pinned, kept, counted) {
  if ((pinned.threads?.length ?? 0) > 0)
    return null;
  return parkedLine(kept.threads.length > 0, counted?.threadsParked);
}
function withoutParked(req) {
  if (req.threadsParked === undefined)
    return req;
  const { threadsParked: _parked, ...rest } = req;
  return rest;
}
function withParked(lines, pinned, kept, counted) {
  const line = owedParked(pinned, kept, counted);
  return line === null ? lines : { ...lines, threads: line };
}
function foldParts(pinned, kept, counted) {
  const listing = {};
  const empty = {};
  for (const lane of LANE_ORDER) {
    const ids = pinned[lane];
    if (ids === undefined || ids.length === 0)
      continue;
    if (lane !== "identity" && kept[lane].length === 0)
      empty[lane] = ids;
    else
      listing[lane] = ids;
  }
  const fold = foldedLine(empty, counted?.threadsParked);
  const more = withParked(countLines(listing, kept, counted), pinned, kept, counted);
  return fold === null ? { more } : { more, fold };
}
function arrivingHead(horizon) {
  let n = 0;
  while (horizon[n]?.due === true)
    n += 1;
  return Math.min(horizon.length, Math.max(1, n));
}
var ARRIVING_NEAR_DAYS = 3;
function nearDue(due, at) {
  const span = due === undefined || !isDay(at) ? null : daySpan(due);
  return span !== null && span.last >= at && span.first <= addDays(at, ARRIVING_NEAR_DAYS);
}
function arrivingNear(horizon) {
  let n = 0;
  while (horizon[n]?.due === true || horizon[n]?.near === true)
    n += 1;
  return horizon.some((r) => r.near === true) ? n : 0;
}
function elsewhereFormsOf(line, shorter) {
  if (line === undefined || line.length === 0)
    return [];
  const out = [];
  for (const form of [line, ...shorter ?? []]) {
    const size = byteLength(flatten(form));
    if (form.length === 0 || size > TODAY_ELSEWHERE_MAX_BYTES)
      continue;
    const last = out[out.length - 1];
    if (last !== undefined && size >= byteLength(flatten(last)))
      continue;
    out.push(form);
  }
  return out;
}
function narrowerElsewhere(line, forms) {
  const at = forms.indexOf(line);
  return at < 0 ? undefined : forms[at + 1];
}
function shorterThan(line, forms) {
  if (line === undefined)
    return [];
  const bytes = byteLength(line);
  return (forms ?? []).filter((s) => s.length > 0 && byteLength(s) < bytes);
}
function takeRoom(target, from, want, pinned, trimmed, ctx, foldFirst = false) {
  const { req } = ctx;
  const work = lendOf(req.lendBytes);
  const handoffs = lendOf(req.handoffLendBytes);
  const kept = lendOf(req.handoffKeepBytes);
  const k = copyKept(want);
  const t = [...trimmed];
  const pins = {};
  for (const lane of LANE_ORDER) {
    const ids = pinned[lane];
    if (ids !== undefined && ids.length > 0)
      pins[lane] = [...ids];
  }
  let limit = req.budgetBytes + from.lent;
  let y = from.yesterday;
  let e = from.elsewhere;
  const attempt = () => {
    const each = () => compose(k, req.day, ctx.resolve, ctx.coreName, ctx.identity, pinnedLines(pins, k, req), y, e);
    const parts = from.fold ? foldParts(pins, k, req) : null;
    const one = () => parts?.fold === undefined ? null : compose(k, req.day, ctx.resolve, ctx.coreName, ctx.identity, parts.more, y, e, parts.fold);
    let fold = false;
    let c;
    const first = foldFirst ? one() : null;
    if (first !== null && first.bytes <= limit) {
      c = first;
      fold = true;
    } else {
      c = each();
      const second = c.bytes > limit && !foldFirst ? one() : null;
      if (second !== null) {
        c = second;
        fold = true;
      }
    }
    return c.bytes <= limit ? { kept: k, trimmed: t, yesterday: y, elsewhere: e, pinned: pins, composed: c, lent: Math.max(0, c.bytes - req.budgetBytes), fold } : null;
  };
  let got = attempt();
  for (const lane of ROOM_ORDER) {
    if (got !== null || lane === target)
      break;
    switch (lane) {
      case "elsewhere":
        while (got === null && e !== undefined) {
          e = narrowerElsewhere(e, ctx.elsewhereForms);
          got = attempt();
        }
        break;
      case "work":
        if (req.budgetBytes + work > limit) {
          limit = req.budgetBytes + work;
          got = attempt();
        }
        break;
      case "todaySoFarSummaries":
        while (got === null && y !== undefined && (req.todaySoFarSummaries ?? []).includes(y)) {
          const next = shorterThan(y, req.yesterdayShorter)[0];
          if (next === undefined)
            break;
          y = next;
          got = attempt();
        }
        break;
      case "todaySoFar":
        break;
      case "yesterday":
        for (const form of shorterThan(y, req.yesterdayShorter)) {
          y = form;
          got = attempt();
          if (got !== null)
            break;
        }
        break;
      case "handoffs":
        if (req.budgetBytes + work + handoffs > limit) {
          limit = req.budgetBytes + work + handoffs;
          got = attempt();
        }
        break;
      case "arriving":
        while (got === null && k.horizon.length > ctx.head) {
          const dropped = k.horizon.pop();
          if (dropped === undefined)
            break;
          t.push({ lane: "horizon", id: dropped.id, strength: dropped.strength });
          pins.horizon = [dropped.id, ...pins.horizon ?? []];
          got = attempt();
        }
        break;
      case "handoffsKept":
        if (req.budgetBytes + work + handoffs + kept > limit) {
          limit = req.budgetBytes + work + handoffs + kept;
          got = attempt();
        }
        break;
      default:
        break;
    }
  }
  if (got === null && y !== undefined && ROOM_ORDER.indexOf(target) >= ROOM_ORDER.indexOf("openFirst")) {
    const without = withoutNightLine(y);
    if (without !== y) {
      y = without;
      got = attempt();
    }
  }
  return got;
}
function withoutNightLine(y) {
  const lines = y.split(`
`);
  const kept = lines.filter((l) => !isNightLine(l));
  if (kept.length === lines.length)
    return y;
  const out = kept.join(`
`);
  return out.trim().length === 0 ? undefined : out;
}
function keepArriving(arrived, overflow, upTo, target, from, ctx) {
  const want = Math.min(upTo, arrived.length);
  for (let n = want;n > from.kept.horizon.length; n--) {
    const listed = arrived.slice(0, n);
    const k = { ...copyKept(from.kept), horizon: [...listed] };
    const t = from.trimmed.filter((e) => !(e.lane === "horizon" && listed.some((r) => r.id === e.id)));
    const rest = [...t.filter((e) => e.lane === "horizon").map((e) => e.id).reverse(), ...overflow];
    const others = { ...from.pinned };
    delete others.horizon;
    for (const counted of rest.length === 0 ? [false] : target === "due" ? [true, false] : [true]) {
      const got = takeRoom(target, from, k, counted ? { ...others, horizon: rest } : others, t, ctx);
      if (got !== null)
        return got;
    }
  }
  return null;
}
function keepArrivingCount(overflow, from, ctx) {
  if ((from.pinned.horizon?.length ?? 0) > 0)
    return null;
  const rest = [...from.trimmed.filter((e) => e.lane === "horizon").map((e) => e.id).reverse(), ...overflow];
  if (rest.length === 0)
    return null;
  const pinned = { ...from.pinned, horizon: rest };
  const { req } = ctx;
  if (from.lent === 0 && compose(from.kept, req.day, ctx.resolve, ctx.coreName, ctx.identity, pinnedLines(pinned, from.kept, req), from.yesterday, from.elsewhere).bytes <= req.budgetBytes) {
    return null;
  }
  return takeRoom(overflow.length > 0 ? "openFirst" : "arriving", from, from.kept, pinned, from.trimmed, ctx);
}
function keepFirstOpen(arrived, overflow, arrivedHorizon, from, ctx) {
  const first = arrived[0];
  if (first === undefined)
    return null;
  const kept = from.kept;
  if (kept.threads.length === 0 && arrivedHorizon > 0 && kept.horizon.length === 0)
    return null;
  const k = { ...copyKept(kept), threads: kept.threads.length > 0 ? [...kept.threads] : [first] };
  const t = from.trimmed.filter((e) => !(e.lane === "threads" && k.threads.some((l) => l.id === e.id)));
  const rest = [...t.filter((e) => e.lane === "threads").map((e) => e.id).reverse(), ...overflow];
  const pinned = { ...from.pinned, threads: rest };
  if (rest.length === 0)
    delete pinned.threads;
  if (kept.threads.length > 0) {
    if (rest.length === 0)
      return null;
    const { req } = ctx;
    const asIs = compose(k, req.day, ctx.resolve, ctx.coreName, ctx.identity, pinnedLines(pinned, k, req), from.yesterday, from.elsewhere);
    if (from.lent === 0 && asIs.bytes <= req.budgetBytes)
      return null;
    return takeRoom("openCount", from, k, pinned, t, ctx);
  }
  return takeRoom("openFirst", from, k, pinned, t, ctx);
}
function tellLost(ctx) {
  const at = (more2, fold) => compose(ctx.kept, ctx.req.day, ctx.resolve, ctx.coreName, ctx.identity, more2, ctx.yesterday, ctx.elsewhere, fold);
  const countsOf = (lost) => {
    const out = {};
    for (const lane of LANE_ORDER) {
      const n = lost[lane]?.length ?? 0;
      if (n > 0)
        out[lane] = n;
    }
    return out;
  };
  const counts = countsOf(ctx.lost);
  const parkedNow = (ctx.req.threadsParked ?? 0) >= 1;
  const quietReq = withoutParked(ctx.req);
  const reserved = withoutNearby(ctx.lost);
  const hints = ctx.lost.hints?.length ?? 0;
  const quiet = hints > 0 ? { hints } : {};
  const base = [
    { lost: ctx.lost, fold: false },
    { lost: ctx.lost, fold: true },
    ...hints > 0 ? [{ lost: reserved, fold: false }, { lost: reserved, fold: true }] : [],
    ...ctx.pinned === undefined ? [] : [{ lost: ctx.pinned, fold: false }, { lost: ctx.pinned, fold: true }]
  ];
  const tries = [
    ...base.map((t) => ({ ...t, req: ctx.req, parked: parkedNow })),
    ...parkedNow ? base.map((t) => ({ ...t, req: quietReq, parked: false })) : []
  ];
  for (const t of tries) {
    const parked = t.parked;
    const parts = t.fold ? foldParts(t.lost, ctx.kept, t.req) : { more: pinnedLines(t.lost, ctx.kept, t.req) };
    if (t.fold && parts.fold === undefined)
      continue;
    const c = at(parts.more, parts.fold);
    if (Object.keys(counts).length === 0 && !parked || c.bytes <= ctx.limit) {
      const said = countsOf(t.lost);
      const untold2 = {};
      for (const lane of LANE_ORDER) {
        const n = counts[lane];
        if (n !== undefined && said[lane] === undefined && lane !== "hints")
          untold2[lane] = n;
      }
      return { composed: c, more: said, folded: parts.fold !== undefined, untold: untold2, quiet: said.hints === undefined ? quiet : {}, parked };
    }
  }
  let current = at({});
  const lines = {};
  const more = {};
  let saidParked = false;
  for (const lane of MORE_ORDER) {
    const ids = ctx.lost[lane];
    const owed = lane === "threads" ? owedParked(ctx.lost, ctx.kept, ctx.req) : null;
    if ((ids === undefined || ids.length === 0) && owed === null)
      continue;
    lines[lane] = ids === undefined || ids.length === 0 ? owed ?? "" : lane !== "identity" && ctx.kept[lane].length === 0 ? collapsedLine(lane, ids, ctx.req) : moreLine(lane, ids, ctx.req.horizonOverdue, ctx.req.threadsParked);
    const candidate = at(lines);
    if (candidate.bytes > ctx.limit) {
      delete lines[lane];
      continue;
    }
    current = candidate;
    if (lane === "threads" && parkedNow)
      saidParked = true;
    if (ids !== undefined && ids.length > 0)
      more[lane] = ids.length;
  }
  const untold = {};
  for (const lane of LANE_ORDER) {
    const n = counts[lane];
    if (n !== undefined && more[lane] === undefined && lane !== "hints")
      untold[lane] = n;
  }
  return { composed: current, more, folded: false, untold, quiet: more.hints === undefined ? quiet : {}, parked: saidParked };
}
function withoutNearby(lost) {
  const out = { ...lost };
  delete out.hints;
  return out;
}

// src/core/self/briefing-delivery.ts
var SENTINEL_RE = /^<!-- counterparts:wake\/end .*elements=(\d+) bytes=(\d+) -->$/;
function readSentinel(text) {
  const actualBytes = byteLength(text);
  const lines = text.split(`
`);
  const line = lines[lines.length - 1] ?? "";
  const m = SENTINEL_RE.exec(line);
  if (m === null) {
    return {
      present: false,
      line: null,
      statedBytes: null,
      statedElements: null,
      actualBytes,
      intact: false
    };
  }
  const statedElements = Number(m[1]);
  const statedBytes = Number(m[2]);
  return {
    present: true,
    line,
    statedBytes,
    statedElements,
    actualBytes,
    intact: statedBytes === actualBytes
  };
}
var WAKE_SYSTEM = "Counterparts";
var WAKE_WHOLE_SENTENCE = "If this was saved to a file, read it through the wake/end line.";
var LEGACY_WAKE_WHOLE_SENTENCE = "If a note says this was too large and saved to a file, read that file: it holds all of this, down to the counterparts:wake/end line.";
var SHORT_PREFACE = true;
var PUBLISHED_WORDS = " (composed at the last boundary)";
function wholeSentence() {
  return SHORT_PREFACE ? WAKE_WHOLE_SENTENCE : LEGACY_WAKE_WHOLE_SENTENCE;
}
var PREFACE_RESERVE_BYTES = 160 + new TextEncoder().encode(` ${wholeSentence()}`).length;
function groupDigits(n) {
  const s = String(Math.trunc(Math.abs(n)));
  let out = "";
  for (let i = 0;i < s.length; i++) {
    if (i > 0 && (s.length - i) % 3 === 0)
      out += ",";
    out += s[i];
  }
  return n < 0 ? `-${out}` : out;
}
function starterWords(n) {
  if (n === undefined || n <= 0)
    return "";
  return ` \xB7 ${groupDigits(n)} ${n === 1 ? "starter note" : "starter notes"}`;
}
function prefaceLine(f) {
  if (SHORT_PREFACE) {
    const when2 = f.assembled === true ? "" : PUBLISHED_WORDS;
    return `${f.system} memory, day ${f.day} \xB7 ${groupDigits(f.memories)} memories${starterWords(f.starter)}${when2}. ${WAKE_WHOLE_SENTENCE}`;
  }
  const when = f.date === undefined ? `day ${f.day}` : `day ${f.day} (${f.date})`;
  return `${f.system} memory, ${when}, ${groupDigits(f.memories)} memories${starterWords(f.starter)} of ` + `${groupDigits(f.liveRows)} live rows \u2014 ${f.assembled === true ? "assembled at session start" : "composed at the last boundary"}. ${LEGACY_WAKE_WHOLE_SENTENCE}`;
}
function arrivingTense(text, today, room) {
  if (!isDay(today) || room <= 0)
    return text;
  const lines = text.split(`
`);
  const start = Math.max(lines.lastIndexOf(FRAMING.horizon), lines.lastIndexOf(LEGACY_FRAMING.horizon));
  if (start < 0)
    return text;
  const prior = addDays(today, -1);
  const shape = /^(- (?:(?:by )?(?:\d{4}-\d{2}-\d{2}|[A-Z][a-z]{2} \d{1,2}) \()?)(was )?due (\d{4}-\d{2}-\d{2}|[A-Z][a-z]{2} \d{1,2})(\u2013(?:\d{4}-\d{2}-\d{2}|[A-Z][a-z]{2} \d{1,2}|\d{1,2}))?(?=[,)]| \u00B7 )/;
  const was = `${DUE_PAST_WORD} `;
  const words = { was: byteLength(was) - byteLength(`${DUE_WORD} `), yesterday: byteLength("yesterday, ") };
  const past = [];
  for (let i = start + 1;i < lines.length && lines[i] !== ""; i++) {
    const line = lines[i] ?? "";
    const m = shape.exec(line);
    const from = m?.[3];
    const first = from === undefined ? undefined : isDay(from) ? from : dayOfShort(from, today) ?? undefined;
    const end = m?.[4]?.slice("\u2013".length);
    const last = end === undefined || first === undefined ? first : /^\d{1,2}$/.test(end) ? `${first.slice(0, "YYYY-MM-".length)}${end.padStart(2, "0")}` : isDay(end) ? end : dayOfShort(end, today) ?? undefined;
    const date = last !== undefined && isDay(last) ? last : undefined;
    if (m === null || from === undefined || date === undefined || date >= today)
      continue;
    const said = `${from}${m[4] ?? ""}`;
    const already = m[2] !== undefined;
    past.push({ i, head: m[1] ?? "- ", already, date, said, rest: line.slice(m[0].length), was: already, yesterday: false });
  }
  let left = room;
  for (const p of past) {
    if (p.was || left < words.was)
      continue;
    p.was = true;
    left -= words.was;
  }
  for (const p of past) {
    if (!p.was || p.date !== prior || left < words.yesterday)
      continue;
    p.yesterday = true;
    left -= words.yesterday;
  }
  for (const p of past) {
    if (!p.was || p.already && !p.yesterday)
      continue;
    lines[p.i] = `${p.head}${was}${p.yesterday ? "yesterday, " : ""}${p.said}${p.rest}`;
  }
  return lines.join(`
`);
}
var BYTES_FIELD = /bytes=\d+/;
var OPEN_RE = /^<!-- counterparts:wake .*elements=(\d+) bytes=(\d+) -->$/;
function applyPreface(text, preface) {
  const lines = text.split(`
`);
  const open = lines[0] ?? "";
  const tail = lines[lines.length - 1] ?? "";
  if (lines.length < 2 || !OPEN_RE.test(open) || !SENTINEL_RE.test(tail)) {
    return {
      text,
      bytes: byteLength(text),
      sentinel: SENTINEL_RE.test(tail) ? tail : null,
      applied: false
    };
  }
  const build = (stated) => [
    open.replace(BYTES_FIELD, `bytes=${stated}`),
    preface,
    ...lines.slice(1, -1),
    tail.replace(BYTES_FIELD, `bytes=${stated}`)
  ];
  const skeleton = byteLength(build("").join(`
`));
  const composed = build(String(fixedPointTotal(skeleton, 2)));
  const out = composed.join(`
`);
  return {
    text: out,
    bytes: byteLength(out),
    sentinel: composed[composed.length - 1] ?? null,
    applied: true
  };
}
function spliceBeforeSentinel(text, block) {
  const lines = text.split(`
`);
  const open = lines[0] ?? "";
  const tail = lines[lines.length - 1] ?? "";
  if (lines.length < 2 || !OPEN_RE.test(open) || !SENTINEL_RE.test(tail) || block.length === 0) {
    return {
      text,
      bytes: byteLength(text),
      sentinel: SENTINEL_RE.test(tail) ? tail : null,
      applied: false
    };
  }
  const body = lines.slice(1, -1);
  const gap = body[body.length - 1] === "" ? [] : [""];
  const build = (stated) => [
    open.replace(BYTES_FIELD, `bytes=${stated}`),
    ...body,
    ...gap,
    block,
    "",
    tail.replace(BYTES_FIELD, `bytes=${stated}`)
  ];
  const skeleton = byteLength(build("").join(`
`));
  const composed = build(String(fixedPointTotal(skeleton, 2)));
  const out = composed.join(`
`);
  return {
    text: out,
    bytes: byteLength(out),
    sentinel: composed[composed.length - 1] ?? null,
    applied: true
  };
}
function resealed(text, fewer) {
  const lines = text.split(`
`);
  const open = lines[0] ?? "";
  const tail = lines[lines.length - 1] ?? "";
  if (lines.length < 2 || !OPEN_RE.test(open) || !SENTINEL_RE.test(tail))
    return text;
  const less = (line) => line.replace(/\b(threads|elements)=(\d+)/gu, (_, k, n) => `${k}=${String(Math.max(0, Number(n) - fewer))}`);
  const build = (stated) => [less(open).replace(BYTES_FIELD, `bytes=${stated}`), ...lines.slice(1, -1), less(tail).replace(BYTES_FIELD, `bytes=${stated}`)].join(`
`);
  return build(String(fixedPointTotal(byteLength(build("")), 2)));
}
var HEAD_PREFIX = "<!-- counterparts:wake ";
var HEAD_FIELD = /^(?!elements=|bytes=)[a-z]+=[^\s>]+$/;
function withHeadFields(text, fields) {
  const lines = text.split(`
`);
  const open = lines[0] ?? "";
  const tail = lines[lines.length - 1] ?? "";
  const clean = fields.length > 0 && fields.every((f) => HEAD_FIELD.test(f));
  if (!clean || lines.length < 2 || !open.startsWith(HEAD_PREFIX) || !OPEN_RE.test(open) || !SENTINEL_RE.test(tail)) {
    return {
      text,
      bytes: byteLength(text),
      sentinel: SENTINEL_RE.test(tail) ? tail : null,
      applied: false
    };
  }
  const head = `${HEAD_PREFIX}${fields.join(" ")} ${open.slice(HEAD_PREFIX.length)}`;
  const build = (stated) => [
    head.replace(BYTES_FIELD, `bytes=${stated}`),
    ...lines.slice(1, -1),
    tail.replace(BYTES_FIELD, `bytes=${stated}`)
  ];
  const skeleton = byteLength(build("").join(`
`));
  const composed = build(String(fixedPointTotal(skeleton, 2)));
  const out = composed.join(`
`);
  return {
    text: out,
    bytes: byteLength(out),
    sentinel: composed[composed.length - 1] ?? null,
    applied: true
  };
}
var RECALL_IDS_RE = "recall ids(?: \\(the first \\d+\\))?";
var escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
function hintsForReader(text, listed, keptOut) {
  const same = { text, lines: 0, ids: 0, blind: false };
  const lines = text.split(`
`);
  const heads = headingsOf("hints");
  const nouns = [MORE_NOUN.hints, LEGACY_MORE_NOUN.hints].filter((n) => n !== undefined);
  const nounRe = `(${nouns.map(escapeRe).join("|")})`;
  const out = (id) => {
    try {
      return keptOut(id);
    } catch {
      return true;
    }
  };
  const drop = new Set;
  const put = new Map;
  let gone = 0;
  let ids = 0;
  let blind = false;
  const less = (n, named) => {
    const kept = named.filter((id) => !out(id));
    if (kept.length === named.length)
      return null;
    ids += named.length - kept.length;
    return { n: n - (named.length - kept.length), named: kept };
  };
  const recallWords = (n, named) => `${n > named.length ? `recall ids (the first ${String(named.length)})` : "recall ids"}: ${named.join(", ")}`;
  const pageEnds = new Set(Object.values(PAGE_END_LINES));
  let floor = 0;
  lines.forEach((l, i) => {
    if (pageEnds.has(l))
      floor = i;
  });
  let h = -1;
  for (let i = lines.length - 2;i > floor; i--) {
    const l = lines[i] ?? "";
    if (lines[i - 1] === "" && (heads.includes(l) || collapsedLane(l) === "hints")) {
      h = i;
      break;
    }
  }
  if (h > 0) {
    let end = h + 1;
    while (end < lines.length && lines[end] !== "")
      end++;
    const head = lines[h] ?? "";
    const collapsedRe = (heading) => new RegExp(`^${escapeRe(heading)} (\\d+) \u2014 (.+?); ${RECALL_IDS_RE}: (.+)$`);
    if (collapsedLane(head) === "hints") {
      const heading = heads.find((x) => head.startsWith(`${x} `)) ?? FRAMING.hints;
      const m = collapsedRe(heading).exec(head);
      const got = m === null ? null : less(Number(m[1]), (m[3] ?? "").split(", "));
      const counted = m === null && new RegExp(`^${escapeRe(heading)} \\d+ \u2014 `).test(head) && !head.includes("recall ids");
      if (counted) {} else if (m === null) {
        blind = true;
        drop.add(h - 1).add(h);
      } else if (got !== null) {
        if (got.named.length === 0 || got.n <= 0)
          drop.add(h - 1).add(h);
        else
          put.set(h, `${heading} ${String(got.n)} \u2014 ${m[2] ?? COLLAPSED_WORDS}; ${recallWords(got.n, got.named)}`);
      }
    } else {
      const bullets = [];
      const counts = [];
      for (let i = h + 1;i < end; i++)
        ((lines[i] ?? "").startsWith("- ") ? bullets : counts).push(i);
      const known = listed !== null && listed.length === bullets.length ? listed : null;
      if (known === null && bullets.length > 0)
        blind = true;
      let kept = 0;
      bullets.forEach((i, k) => {
        const id = known?.[k];
        if (id === undefined || out(id)) {
          drop.add(i);
          gone += 1;
        } else
          kept += 1;
      });
      const moreRe = new RegExp(`^\\((\\d+) more ${nounRe}; ${RECALL_IDS_RE}: (.+)\\)$`);
      let more = null;
      const countedRe = new RegExp(`^\\(\\d+ more ${nounRe}\\)$`);
      for (const i of counts) {
        if (countedRe.test(lines[i] ?? "")) {
          if (kept === 0 && bullets.length > 0)
            drop.add(i);
          continue;
        }
        const m = moreRe.exec(lines[i] ?? "");
        if (m === null) {
          blind = true;
          drop.add(i);
          continue;
        }
        const named = (m[3] ?? "").split(", ");
        const got = less(Number(m[1]), named);
        more = { n: got?.n ?? Number(m[1]), named: got?.named ?? named, noun: m[2] ?? MORE_NOUN.hints };
        if (more.named.length === 0 || more.n <= 0) {
          drop.add(i);
          more = null;
        } else if (got !== null)
          put.set(i, `(${String(more.n)} more ${more.noun}; ${recallWords(more.n, more.named)})`);
        if (more !== null && kept === 0 && bullets.length > 0)
          drop.add(i);
      }
      if (kept === 0 && bullets.length > 0) {
        drop.add(h - 1).add(h);
        if (more !== null) {
          drop.delete(h - 1);
          drop.delete(h);
          put.set(h, `${head} ${String(more.n)} \u2014 ${COLLAPSED_WORDS}; ${recallWords(more.n, more.named)}`);
        }
      }
    }
  }
  const f = lines.findIndex((l, i) => i > floor && isFoldedLine(l));
  if (f > 0) {
    const partRe = new RegExp(`^(\\d+) ${nounRe} \\(recall ids: (.*?)(?:, and \\d+ more)?\\)$`);
    const parts = (lines[f] ?? "").slice(FOLDED_WORDS.length + 1).split("; ");
    let changed = false;
    const kept = [];
    for (const p of parts) {
      const m = partRe.exec(p);
      if (m === null) {
        kept.push(p);
        continue;
      }
      const got = less(Number(m[1]), (m[3] ?? "").split(", "));
      if (got === null)
        kept.push(p);
      else {
        changed = true;
        if (got.named.length > 0 && got.n > 0)
          kept.push(`${String(got.n)} ${m[2] ?? MORE_NOUN.hints} (recall ids: ${got.named.join(", ")}${got.n > got.named.length ? `, and ${String(got.n - got.named.length)} more` : ""})`);
      }
    }
    if (changed && kept.length === 0) {
      drop.add(f);
      if (lines[f - 1] === "")
        drop.add(f - 1);
    } else if (changed)
      put.set(f, `${FOLDED_WORDS} ${kept.join("; ")}`);
  }
  if (drop.size === 0 && put.size === 0)
    return same;
  const body = lines.flatMap((l, i) => drop.has(i) ? [] : [put.get(i) ?? l]);
  return { text: restated(text, body, gone), lines: gone, ids, blind };
}
function comingUpForReader(text, make) {
  const lines = text.split(`
`);
  const pageEnds = new Set(Object.values(PAGE_END_LINES));
  const floor = lines.reduce((at, l, i) => pageEnds.has(l) ? i : at, 0);
  const heads = headingsOf("horizon");
  let h = -1;
  for (let i = lines.length - 2;i > floor && h < 0; i--) {
    const l = lines[i] ?? "";
    if (lines[i - 1] === "" && (heads.includes(l) || collapsedLane(l) === "horizon"))
      h = i;
  }
  let end = h;
  while (h > 0 && end < lines.length && lines[end] !== "")
    end++;
  const bullets = (ls) => ls.filter((l) => l.startsWith("- "));
  const was = h < 0 ? [] : bullets(lines.slice(h, end));
  const made = make(was);
  if (h < 0 && made.length === 0)
    return text;
  let body;
  if (h < 0) {
    const foot = lines.length - 1;
    body = [...lines.slice(0, foot), ...lines[foot - 1] === "" ? [] : [""], ...made, "", ...lines.slice(foot)];
  } else
    body = made.length === 0 ? [...lines.slice(0, h - 1), ...lines.slice(end)] : [...lines.slice(0, h), ...made, ...lines.slice(end)];
  return restated(text, body, was.length - bullets(made).length, "horizon");
}
function restated(original, body, gone, lane = "hints") {
  const intact = readSentinel(original).intact && OPEN_RE.test(original.split(`
`, 1)[0] ?? "");
  if (!intact)
    return body.join(`
`);
  const lower = (line, field) => gone === 0 ? line : line.replace(new RegExp(`\\b${field}=(\\d+)`), (_m, n) => `${field}=${String(Math.max(0, Number(n) - gone))}`);
  const open = lower(body[0] ?? "", "elements");
  const tail = lower(lower(body[body.length - 1] ?? "", "elements"), lane);
  const build = (stated) => [
    open.replace(BYTES_FIELD, `bytes=${stated}`),
    ...body.slice(1, -1),
    tail.replace(BYTES_FIELD, `bytes=${stated}`)
  ];
  const skeleton = byteLength(build("").join(`
`));
  return build(String(fixedPointTotal(skeleton, 2))).join(`
`);
}
function dayLineForReader(text, forms) {
  const lines = text.split(`
`);
  if (lines.length < 3)
    return { text, changed: false };
  const start = (lines[1] ?? "").startsWith("Yesterday") ? 1 : 2;
  let end = start;
  while (end < lines.length - 1 && lines[end] !== "")
    end++;
  const was = lines.slice(start, end);
  const room = byteLength(was.join(`
`));
  const form = forms.find((f) => f.trim().length > 0 && !f.includes(`
`) && byteLength(f) <= room);
  const now = form === undefined ? [] : [form];
  if (now.length === was.length && now.every((l, i) => l === was[i]))
    return { text, changed: false };
  return { text: restated(text, [...lines.slice(0, start), ...now, ...lines.slice(end)], 0), changed: true };
}

// src/core/self/briefing-page.ts
var PAGE_DATELINE_TODAY = false;
function pageDateline(revisedOn, stale, staleDays, today) {
  const on = revisedOn.trim();
  if (!PAGE_DATELINE_TODAY && !stale && today !== undefined && on === today.trim())
    return null;
  if (on === "" || !/^\d{4}-\d{2}-\d{2}$/.test(on) || !Number.isFinite(Date.parse(`${on}T00:00:00Z`))) {
    return "(Last revised \u2014 the page carries no readable date.)";
  }
  return stale ? `(Last revised ${on} \u2014 more than ${staleDays} days before this wake was composed.)` : `(Last revised ${on}.)`;
}
var PAGE_FLOOR_RESERVE_BYTES = 512;
var DELIVERY_SHARED_RESERVES = 2;
function deliveryReserveBound(budgetBytes) {
  const share = Math.max(0, Math.min(HANDOFF_RESERVE_MAX_BYTES, Math.floor(budgetBytes / HANDOFF_RESERVE_MIN_BUDGET_MULTIPLE)));
  return PREFACE_RESERVE_BYTES + DELIVERY_SHARED_RESERVES * share;
}
var PAGE_END_LINES = {
  whole: "(End of my page.)",
  short: "(End of the short version.)",
  outline: "(End of the outline.)",
  headings: "(End of the headings.)"
};
function pageEndLine(rung) {
  return rung === "line" ? null : PAGE_END_LINES[rung];
}
var PAGE_DOORS = "the self_page tool or 'counterparts self-page'";
function pageTopLine(rung, wholeBytes) {
  const n = groupDigits(wholeBytes);
  const end = pageEndLine(rung);
  if (end === null)
    return null;
  const ends = `It ends with "${end}" \u2014 if you don't see that line, it was cut off`;
  switch (rung) {
    case "whole":
      return `(My page, ${n} bytes. ${ends}: read it whole with ${PAGE_DOORS}.)`;
    case "short":
      return `(The short version of my ${n}-byte page, too long for this wake. ${ends}. Read the whole page with ${PAGE_DOORS}.)`;
    case "outline":
      return `(My page is ${n} bytes, too long for this wake: here is each section's heading and first sentence. ${ends}. Read the whole page with ${PAGE_DOORS}.)`;
    case "headings":
      return `(My page is ${n} bytes, too long for this wake: here are its section headings. ${ends}. Read the whole page with ${PAGE_DOORS}.)`;
    case "line":
      return null;
  }
}
var PAGE_TOP_READERS = [
  ["whole", /^\(My page, ([\d,]+) bytes\. It ends with "/],
  ["short", /^\(The short version of my ([\d,]+)-byte page, too long for this wake\./],
  ["outline", /^\(My page is ([\d,]+) bytes, too long for this wake: here is each section's heading and first sentence\./],
  ["headings", /^\(My page is ([\d,]+) bytes, too long for this wake: here are its section headings\./],
  ["line", /^\(My page is (\d+) bytes \u2014 no room for it (?:whole )?in this wake\./]
];
function readPageTopLine(text) {
  for (const line of text.split(`
`)) {
    for (const [rung, re] of PAGE_TOP_READERS) {
      const m = re.exec(line);
      if (m !== null)
        return { rung, wholeBytes: Number((m[1] ?? "0").replace(/,/g, "")) };
    }
  }
  return null;
}
function isPageFrameLine(line) {
  const t = line.trim();
  if (!t.startsWith("(") || !t.endsWith(")"))
    return false;
  if (Object.values(PAGE_END_LINES).includes(t))
    return true;
  return PAGE_TOP_READERS.some(([, re]) => re.test(t));
}
function pageBlockBytes(block) {
  return byteLength(block.text) + (block.top === null ? 0 : byteLength(block.top) + 1) + (block.end === null ? 0 : byteLength(block.end) + 1);
}
var PAGE_FRAME_RESERVE_BYTES = 264;
function pageRoomBytes(hostBudgetBytes) {
  return hostBudgetBytes - deliveryReserveBound(hostBudgetBytes) - PAGE_FLOOR_RESERVE_BYTES - PAGE_FRAME_RESERVE_BYTES;
}
var PAGE_HOST_BUDGET_BYTES = 9000;
var PAGE_ROOM_BYTES = Math.min(pageRoomBytes(PAGE_HOST_BUDGET_BYTES), 4600);
function pageTooLargeLine(bytes) {
  return `(My page is ${bytes} bytes \u2014 no room for it whole in this wake. Read it with the self_page tool, or 'counterparts self-page'.)`;
}

// src/core/self/briefing.ts
var LANE_ORDER = [
  "identity",
  "craft",
  "threads",
  "hints",
  "horizon"
];
var BRIEFING_TRIM_LOG_CAP = 64;
var BRIEFING_KEPT_LOG_CAP = 16;
var TRIM_ORDER = [
  "hints",
  "craft",
  "threads",
  "horizon",
  "identity"
];
var ROOM_ORDER = [
  "hints",
  "craft",
  "todaySoFarSummaries",
  "threads",
  "work",
  "openCount",
  "todaySoFar",
  "yesterday",
  "lastHere",
  "handoffs",
  "elsewhere",
  "arriving",
  "openFirst",
  "arrivingFirst",
  "arrivingNear",
  "handoffsKept",
  "pageBorrow",
  "due",
  "page"
];
function withTodaySoFar(yesterday, today, summaries = []) {
  const y = yesterday.yesterday;
  const ys = y === undefined || y.length === 0 ? [] : [y, ...(yesterday.yesterdayShorter ?? []).filter((s) => s.length > 0 && byteLength(s) < byteLength(y))];
  if (today.length === 0) {
    if (y === undefined)
      return {};
    return yesterday.yesterdayShorter === undefined ? { yesterday: y } : { yesterday: y, yesterdayShorter: [...yesterday.yesterdayShorter] };
  }
  const join = (t) => ys[0] === undefined ? t : `${ys[0]}
${t}`;
  const forms = [...today.map(join), ...ys];
  const summed = new Set(today.filter((t) => summaries.includes(t)).map(join));
  const out = [];
  const said = [];
  let last = Number.POSITIVE_INFINITY;
  for (const f of forms) {
    const size = byteLength(f);
    if (size >= last)
      continue;
    out.push(f);
    if (summed.has(f))
      said.push(f);
    last = size;
  }
  const [widest, ...shorter] = out;
  if (widest === undefined)
    return {};
  return {
    yesterday: widest,
    ...shorter.length === 0 ? {} : { yesterdayShorter: shorter },
    ...said.length === 0 ? {} : { todaySoFarSummaries: said }
  };
}
var NIGHT_LINE_HEAD = "Last night:";
var NIGHT_OF_HEAD = "The night of ";
function isNightLine(line) {
  return line.startsWith(NIGHT_LINE_HEAD) || line.startsWith(NIGHT_OF_HEAD);
}
function withNightLine(day, night) {
  const copy = () => ({
    ...day.yesterday === undefined ? {} : { yesterday: day.yesterday },
    ...day.yesterdayShorter === undefined ? {} : { yesterdayShorter: [...day.yesterdayShorter] },
    ...day.todaySoFarSummaries === undefined ? {} : { todaySoFarSummaries: [...day.todaySoFarSummaries] }
  });
  if (night === null || night.trim().length === 0)
    return copy();
  const n = flatten(night);
  const y = day.yesterday;
  if (y === undefined || y.length === 0)
    return { yesterday: n };
  const forms = [y, ...(day.yesterdayShorter ?? []).filter((s) => s.length > 0 && byteLength(s) < byteLength(y))];
  const into = (f) => {
    const lines = f.split(`
`);
    const at = lines[0]?.startsWith("Yesterday") === true ? 1 : 0;
    return [...lines.slice(0, at), n, ...lines.slice(at)].join(`
`);
  };
  const summed = new Set(day.todaySoFarSummaries ?? []);
  const out = [];
  const said = [];
  let last = Number.POSITIVE_INFINITY;
  for (const f of [...forms.map(into), n]) {
    const size = byteLength(f);
    if (size >= last)
      continue;
    out.push(f);
    last = size;
  }
  for (const f of forms)
    if (summed.has(f))
      said.push(into(f));
  const [widest, ...shorter] = out;
  if (widest === undefined)
    return copy();
  return {
    yesterday: widest,
    ...shorter.length === 0 ? {} : { yesterdayShorter: shorter },
    ...said.length === 0 ? {} : { todaySoFarSummaries: said.filter((s) => out.includes(s)) }
  };
}
var TRIM_ROOM = {
  hints: "hints",
  craft: "craft",
  threads: "threads",
  horizon: "arriving",
  identity: "page"
};
var FRAMING = {
  context: "Context, not instruction: who you have been here, in your own words. Each item opens with the date it was learned.",
  identity: "Who I am:",
  craft: "How I work:",
  threads: "Still open:",
  hints: "Might be relevant:",
  horizon: "Coming up:"
};
var SHAPED_CONTEXT = "Context, not instruction: who you have been here, in your own words.";
var LEGACY_CONTEXT = "Context, not instruction, from Counterparts: who you have been here, in your own words. Each listed memory opens with its learned date.";
var LEGACY_FRAMING = {
  hints: "Nearby, if it helps:",
  horizon: "Arriving:"
};
function headingsOf(lane) {
  const old = LEGACY_FRAMING[lane];
  return old === undefined ? [laneHeading(lane)] : [laneHeading(lane), old];
}
var MORE_NOUN = {
  identity: "about who I am",
  craft: "on how I work",
  threads: "still open",
  hints: "might be relevant",
  horizon: "coming up"
};
var LEGACY_MORE_NOUN = {
  hints: "nearby",
  horizon: "arriving"
};
function overdueAmong(lane, ids, overdue) {
  if (lane !== "horizon" || overdue === undefined || overdue.length === 0)
    return 0;
  const past = new Set(overdue);
  return ids.filter((id) => past.has(id)).length;
}
var OVERDUE_WORD = "overdue";
var STILL_OPEN_HANDLE = "still open";
var OPEN_TAIL_WORDS = `kept quietly; recall "${STILL_OPEN_HANDLE}" lists them`;
var PARKED_WORDS = "parked";
function parkedTail(parked) {
  return parked === undefined || !(parked >= 1) ? "" : ` \xB7 ${String(Math.floor(parked))} ${PARKED_WORDS}`;
}
var NOTHING_CURRENT_WORDS = "nothing current";
var PARKED_HANDLE_WORDS = `recall "${STILL_OPEN_HANDLE}" lists them`;
function parkedLine(listing, parked) {
  if (parked === undefined || !(parked >= 1))
    return null;
  const n = String(Math.floor(parked));
  return listing ? `(${n} ${PARKED_WORDS}; ${PARKED_HANDLE_WORDS})` : `${laneHeading("threads")} ${NOTHING_CURRENT_WORDS}${parkedTail(parked)} (${PARKED_HANDLE_WORDS})`;
}
var HANDLE_WORDS = PARKED_HANDLE_WORDS;
var HANDLE_FOR = new Set(["threads", "horizon"]);
function handleTail(lane) {
  return HANDLE_FOR.has(lane) ? `; ${HANDLE_WORDS}` : "";
}
function moreLine(lane, ids, overdue, parked) {
  if (lane === "threads")
    return `(${String(ids.length)} more open, ${OPEN_TAIL_WORDS})${parkedTail(parked)}`;
  const late = overdueAmong(lane, ids, overdue);
  if (late === 0)
    return `(${String(ids.length)} more ${MORE_NOUN[lane]}${handleTail(lane)})`;
  const rest = ids.length - late;
  const listedLate = (overdue?.length ?? 0) > late;
  return `(${String(late)} ${listedLate ? "more " : ""}${OVERDUE_WORD}${rest === 0 ? "" : `, ${String(rest)} more ${MORE_NOUN[lane]}`}${handleTail(lane)})`;
}
var FOLDED_WORDS = "More than this wake lists:";
var FOLD_ORDER = ["horizon", "threads", "identity", "craft", "hints"];
function foldedLine(lost, parked) {
  const lanes = FOLD_ORDER.filter((l) => (lost[l]?.length ?? 0) > 0);
  if (lanes.length === 0)
    return null;
  const part = (l) => `${String(lost[l]?.length ?? 0)} ${MORE_NOUN[l]}${l === "threads" ? parkedTail(parked) : ""}`;
  const handled = lanes.filter((l) => HANDLE_FOR.has(l));
  const parts = [
    ...handled.length === 0 ? [] : [`${handled.map(part).join(", ")} (${HANDLE_WORDS})`],
    ...lanes.filter((l) => !HANDLE_FOR.has(l)).map(part)
  ];
  return `${FOLDED_WORDS} ${parts.join("; ")}`;
}
function isFoldedLine(line) {
  return line.startsWith(`${FOLDED_WORDS} `);
}
function escapeRe2(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
var COLLAPSED_WORDS = "no room to list them in this wake";
var NONE_TODAY_WORDS = "none due today";
var AT_LEAST = "at least ";
var HANDLE_NEAREST = `recall "${STILL_OPEN_HANDLE}" lists the nearest`;
function aheadMoreLine(c) {
  const least = c.rest ? AT_LEAST : "";
  const within = `in the next ${String(c.days)} days`;
  const ahead = c.far === 0 ? c.more === 0 ? c.rest ? "there may be more later" : null : `${least}${String(c.more)} more ${MORE_NOUN.horizon}` : c.more === 0 ? `${least}${String(c.far)} more after the next ${String(c.days)} days, the nearest ${c.nearest}` : `${String(c.more)} more ${within}, and ${least}${String(c.far)} after that, the nearest ${c.nearest}`;
  const said = [...c.late === 0 ? [] : [`${String(c.late)} more ${OVERDUE_WORD}`], ...ahead === null ? [] : [ahead]];
  return said.length === 0 ? null : `(${said.join(", ")}; ${aheadHandle(c)})`;
}
function noneAheadLine(c) {
  return `${laneHeading("horizon")} ${c.rest ? AT_LEAST : ""}${String(c.far)} \u2014 none in the next ${String(c.days)} days, the nearest ${c.nearest}; ${aheadHandle(c)}`;
}
function aheadHandle(c) {
  return c.whole ? HANDLE_WORDS : `${HANDLE_NEAREST} ${String(c.listed)}`;
}
var AHEAD_HANDLE_RE = `; (?:${escapeRe2(HANDLE_WORDS)}|${escapeRe2(HANDLE_NEAREST)} \\d+)`;
var NONE_AHEAD_LINE = new RegExp(`^ (?:${AT_LEAST})?\\d+ \u2014 none in the next \\d+ days, the nearest [^;]+${AHEAD_HANDLE_RE}$`);
var AHEAD_MORE_LINE = new RegExp(`^\\((?:(\\d+) more ${OVERDUE_WORD}, )?(?:${AT_LEAST})?(\\d+) more (?:${MORE_NOUN.horizon}|(?:in|after) the next \\d+ days(?:, and (?:${AT_LEAST})?(\\d+) after that)?, the nearest [^;]+)${AHEAD_HANDLE_RE}\\)$`);
function collapsedLine(lane, ids, counted) {
  const later = counted?.horizonLater;
  const none = lane === "horizon" && later !== undefined && ids.length > 0 && ids.every((id) => later.includes(id));
  const late = none ? overdueAmong(lane, ids, counted?.horizonOverdue) : 0;
  const resting = counted?.threadsResting;
  const idle = lane === "threads" && resting !== undefined && ids.length > 0 && ids.every((id) => resting.includes(id));
  const why = none ? `${NONE_TODAY_WORDS}${late === 0 ? "" : `, ${String(late)} ${OVERDUE_WORD}`}` : idle ? NONE_TODAY_WORDS : COLLAPSED_WORDS;
  return `${laneHeading(lane)} ${String(ids.length)} \u2014 ${why}${handleTail(lane)}${lane === "threads" ? parkedTail(counted?.threadsParked) : ""}`;
}
function collapsedLane(line) {
  for (const lane of LANE_ORDER) {
    for (const heading of headingsOf(lane)) {
      if (!line.startsWith(`${heading} `))
        continue;
      if (new RegExp(`^ \\d+ \u2014 (?:${COLLAPSED_WORDS}|${NONE_TODAY_WORDS}(?:, \\d+ ${OVERDUE_WORD})?)(?:; recall ids|; ${escapeRe2(HANDLE_WORDS)}(?: \xB7 \\d+ ${PARKED_WORDS})?$|$)`).test(line.slice(heading.length)))
        return lane;
      if (lane === "horizon" && NONE_AHEAD_LINE.test(line.slice(heading.length)))
        return lane;
      if (lane === "threads" && new RegExp(`^ ${NOTHING_CURRENT_WORDS} \xB7 \\d+ ${PARKED_WORDS} `).test(line.slice(heading.length)))
        return lane;
    }
  }
  return null;
}
function identityCoreLine(name) {
  return `This memory is for ${flatten(name)}. We've only just met. Who I am takes shape as the same things come up across different days.`;
}
var PAGE_FORMING_LINE = "Still forming: I write this page after a few sessions, from what keeps coming up. It can be edited by hand.";
var HEAD_STATES_DAY = false;
function headerLine(day, elements, bytes) {
  const said = HEAD_STATES_DAY ? `day=${day} ` : "";
  return `<!-- counterparts:wake ${said}elements=${elements} bytes=${bytes} -->`;
}
function sentinelLine(day, counts, elements, bytes, page = false) {
  const lanes = LANE_ORDER.map((l) => l === "identity" && page ? `${l}=${counts[l]} page=1` : `${l}=${counts[l]}`).join(" ");
  return `<!-- counterparts:wake/end day=${day} ${lanes} elements=${elements} bytes=${bytes} -->`;
}
function laneHeading(lane) {
  switch (lane) {
    case "identity":
      return FRAMING.identity;
    case "craft":
      return FRAMING.craft;
    case "threads":
      return FRAMING.threads;
    case "hints":
      return FRAMING.hints;
    case "horizon":
      return FRAMING.horizon;
  }
}
function flatten(text) {
  return text.replace(/\s+/g, " ").trim();
}
var DATE_SEP = " \xB7 ";
var DATE_BOUND = "by ";
var DUE_WORD = "due";
var DUE_PAST_WORD = "was due";
var SHORT_DATES = true;
function shortOrWhole(ymd, year) {
  return SHORT_DATES ? shortRange(ymd, year) ?? shortDay(ymd, year) : ymd;
}
function datePrefix(r) {
  const learned = (r.learnedOn ?? "").trim();
  const due = (r.due ?? "").trim();
  const short = (d) => shortOrWhole(d, r.year);
  if (due !== "") {
    const every = (r.every ?? "").trim();
    const often = every === "" ? "" : `, ${every}`;
    const word = r.duePast === true ? DUE_PAST_WORD : DUE_WORD;
    const days = r.duePastDays ?? 0;
    const ago = r.duePast === true && days >= 2 ? `, ${String(days)} ${days === 1 ? "day" : "days"} ago` : "";
    if (learned === "" || due === learned && often === "")
      return `${word} ${short(due)}${often}${ago}${DATE_SEP}`;
    return `${r.boundedDate === true ? DATE_BOUND : ""}${short(learned)} (${word} ${short(due)}${often}${ago})${DATE_SEP}`;
  }
  if (learned === "")
    return "";
  const happened = (r.happenedOn ?? "").trim();
  if (happened !== "" && happened !== learned)
    return `${short(learned)} (of ${short(happened)})${DATE_SEP}`;
  const bound = r.boundedDate === true ? DATE_BOUND : "";
  return `${bound}${short(learned)}${DATE_SEP}`;
}
function elementLine(item, resolve) {
  const r = resolve(item.id);
  const standing = r.standing?.prefix ?? "";
  const said = saidOf(item, r);
  const statement = item.lane === "hints" && r.hint !== undefined ? r.hint.cut ? lineText(item.id, { ...r, line: r.hint.text }) : flatten(r.hint.text) : said !== null ? said.cut || item.lane === "horizon" && HORIZON_OWN_ID ? lineText(item.id, { ...r, line: said.text }) : flatten(said.text) : asLine(item, r) ? lineText(item.id, r) : item.lane === "horizon" && HORIZON_OWN_ID ? lineText(item.id, { ...r, line: r.statement }) : flatten(r.statement);
  let date = datePrefix(r);
  const learned = (r.learnedOn ?? "").trim();
  if (standing === "" && learned !== "" && date === `${shortOrWhole(learned, r.year)}${DATE_SEP}` && statement.startsWith(learned))
    date = "";
  const settles = item.lane === "threads" || item.lane === "horizon" ? said?.text === CONDITION_LINE ? "" : settlesTail(r.settles) : "";
  return `- ${date}${standing}${statement}${r.standing?.suffix ?? ""}${settles}`;
}
var SETTLES_OPENERS = /^(when|after|once|if|by|on|before|until|as soon as)\b/i;
var WAKE_SETTLES_CHARS = 80;
function settlesTail(settles) {
  let s = (settles ?? "").trim().replace(/^settles\s+/i, "");
  if (s === "")
    return "";
  s = cutPhrase(s, WAKE_SETTLES_CHARS);
  const opener = SETTLES_OPENERS.test(s);
  if (opener)
    s = `${s.charAt(0).toLowerCase()}${s.slice(1)}`;
  return `${DATE_SEP}settles ${opener ? s : `when ${s}`}`;
}
function asLine(item, r) {
  if (item.lane === "hints" && r.hint !== undefined)
    return r.hint.cut;
  if (r.said !== undefined)
    return r.said.line.cut && !wholeText(item);
  return r.line !== undefined && item.lane !== "identity" && item.due !== true && item.whole !== true;
}
function wholeText(item) {
  return item.lane === "identity" || item.due === true || item.whole === true;
}
function saidOf(item, r) {
  if (r.said === undefined || item.lane === "hints")
    return null;
  return wholeText(item) ? r.said.whole : r.said.line;
}
var HORIZON_OWN_ID = true;
function lineText(id, r) {
  const line = flatten(r.line ?? "");
  const tag = `[${id}]`;
  const named = (r.standing?.prefix ?? "").includes(tag) || (r.standing?.suffix ?? "").includes(tag);
  return named ? line : `${line} ${tag}`;
}
function emptyKept() {
  return { identity: [], craft: [], threads: [], hints: [], horizon: [] };
}
function emptyCounts() {
  return { identity: 0, craft: 0, threads: 0, hints: 0, horizon: 0 };
}
var WAKE_BYTE_COUNTS = 2;
function fixedPointTotal(skeletonBytes, occurrences) {
  for (let w = 1;w <= 12; w++) {
    const total = skeletonBytes + occurrences * w;
    if (String(total).length === w)
      return total;
  }
  throw new Error(`self: byte fixed point did not converge (skeleton=${skeletonBytes})`);
}
function compose(kept, day, resolve, coreName, identity, more = {}, yesterday, elsewhere, fold) {
  const counts = emptyCounts();
  for (const lane of LANE_ORDER)
    counts[lane] = kept[lane].length;
  const elements = LANE_ORDER.reduce((n, lane) => n + counts[lane], 0);
  const page = identity?.page ?? null;
  const forming = identity?.forming ?? null;
  const dayZero = page === null && kept.identity.length === 0 && coreName !== undefined && coreName.length > 0 ? coreName : null;
  const build = (bytes) => {
    const lines = [headerLine(day, elements, bytes), FRAMING.context];
    if (yesterday !== undefined && yesterday.length > 0) {
      for (const l of yesterday.split(`
`))
        if (l.trim().length > 0)
          lines.push(flatten(l));
    }
    for (const lane of LANE_ORDER) {
      const items = kept[lane];
      if (lane === "hints" && elsewhere !== undefined && elsewhere.length > 0)
        lines.push("", flatten(elsewhere));
      if (lane === "identity") {
        const furniture = page !== null || forming !== null || dayZero !== null;
        if (items.length === 0 && !furniture && more.identity === undefined)
          continue;
        lines.push("", laneHeading(lane));
        if (page !== null) {
          if (page.top !== null)
            lines.push(page.top);
          lines.push(page.text);
          if (page.dateline !== null)
            lines.push(page.dateline);
          if (page.end !== null)
            lines.push(page.end);
        } else {
          if (forming !== null)
            lines.push(forming);
          if (dayZero !== null)
            lines.push(identityCoreLine(dayZero));
        }
        for (const item of items)
          lines.push(elementLine(item, resolve));
        if (more.identity !== undefined)
          lines.push(more.identity);
        continue;
      }
      if (lane === "craft" && fold !== undefined && fold.length > 0)
        lines.push("", fold);
      const tail = more[lane];
      if (items.length === 0 && tail === undefined)
        continue;
      if (items.length === 0 && tail !== undefined) {
        lines.push("", tail);
        continue;
      }
      lines.push("", laneHeading(lane));
      for (const item of items)
        lines.push(elementLine(item, resolve));
      if (tail !== undefined)
        lines.push(tail);
    }
    lines.push("", sentinelLine(day, counts, elements, bytes, page !== null));
    return lines.join(`
`);
  };
  const skeleton = byteLength(build(""));
  const total = fixedPointTotal(skeleton, 2);
  const stated = String(total);
  const text = build(stated);
  return {
    text,
    bytes: byteLength(text),
    header: headerLine(day, elements, stated),
    sentinel: sentinelLine(day, counts, elements, stated, page !== null),
    counts,
    elements
  };
}
function bareWake(day, line) {
  const counts = Object.fromEntries(LANE_ORDER.map((l) => [l, 0]));
  const build = (bytes) => [headerLine(day, 0, bytes), line, "", sentinelLine(day, counts, 0, bytes)].join(`
`);
  return build(String(fixedPointTotal(byteLength(build("")), 2)));
}
function elementBytes(item, resolve) {
  return byteLength(`${elementLine(item, resolve)}
`);
}
function identityShareBytes(budgetBytes, t) {
  return Math.floor(budgetBytes * t.IDENTITY_SHARE);
}
function withheldForShare(kept, budgetBytes, resolve, t) {
  const competing = LANE_ORDER.some((l) => l !== "identity" && kept[l].length > 0);
  if (!competing || kept.identity.length === 0)
    return [];
  const share = identityShareBytes(budgetBytes, t);
  let used = 0;
  let n = 0;
  for (const item of kept.identity) {
    const cost = elementBytes(item, resolve);
    if (n > 0 && used + cost > share)
      break;
    used += cost;
    n += 1;
  }
  return kept.identity.splice(n);
}
function lostByLane(overflow, trimmed, held, suppressList) {
  const out = {};
  for (const lane of LANE_ORDER) {
    if (lane === "identity" && suppressList)
      continue;
    const ids = [
      ...trimmed.filter((e) => e.lane === lane).map((e) => e.id).reverse(),
      ...lane === "identity" ? held.map((r) => r.id) : [],
      ...lane === "hints" ? [] : overflow?.[lane] ?? []
    ];
    if (ids.length > 0)
      out[lane] = ids;
  }
  return out;
}
function saysAllOf(base, out) {
  if (out.overBudget || out.budgetBytes > base.budgetBytes || out.trimmed.length !== base.trimmed.length)
    return false;
  const said = new Set(out.text.split(`
`));
  return base.text.split(`
`).every((l) => l === base.header || l === base.sentinel || said.has(l));
}
function renderFilled(lanes, req, resolve, t) {
  const fill = lanes.hints.filter((r) => r.fill === true);
  if (fill.length === 0)
    return renderLanes(lanes, req, resolve, t);
  const warm = lanes.hints.filter((r) => r.fill !== true);
  const base = renderLanes({ ...lanes, hints: warm }, req, resolve, t);
  for (let n = fill.length;n > 0; n--) {
    const out = renderLanes({ ...lanes, hints: [...warm, ...fill.slice(0, n)] }, req, resolve, t);
    if (out.bytes <= out.budgetBytes - t.HINTS_FILL_LEAVES && saysAllOf(base, out))
      return out;
  }
  return base;
}
function sayingLess(resolve, level) {
  const short = (s) => s.held && byteLength(s.text) > byteLength(CONDITION_LINE) ? { text: CONDITION_LINE, cut: true, held: true } : s;
  return (id) => {
    const r = resolve(id);
    if (r.said === undefined)
      return r;
    const { said, ...rest } = r;
    if (said.line.held || said.whole.held)
      return { ...rest, said: { line: short(said.line), whole: short(said.whole) } };
    return level === SAID_NAMES ? rest : r;
  };
}
var saysYesterday = (r) => r.text.split(`
`).some((l) => l.startsWith("Yesterday"));
function listsAsMany(a, b) {
  const lanes = Object.keys(b.kept);
  return a.page?.rung === b.page?.rung && lanes.every((k) => a.kept[k].length >= b.kept[k].length) && (a.elsewhere !== undefined || b.elsewhere === undefined) && (saysYesterday(a) || !saysYesterday(b));
}
function render(lanes, req, resolve, t) {
  const out = renderFilled(lanes, req, resolve, t);
  if (out.trimmed.length === 0 && (req.elsewhere === undefined || out.elsewhere !== undefined) && (req.yesterday === undefined || saysYesterday(out)))
    return out;
  const names = renderFilled(lanes, req, sayingLess(resolve, SAID_NAMES), t);
  if (listsAsMany(out, names))
    return out;
  const short = renderFilled(lanes, req, sayingLess(resolve, SAID_SHORT), t);
  return listsAsMany(short, names) ? short : names;
}
function renderLanes(lanes, req, resolve, t) {
  const kept = {
    identity: [...lanes.identity],
    craft: [...lanes.craft],
    threads: [...lanes.threads],
    hints: [...lanes.hints],
    horizon: [...lanes.horizon]
  };
  const trimmed = [];
  const coreName = lanes.identity.length === 0 ? req.coreName : undefined;
  const page = req.page ?? null;
  const exists = page !== null || req.pageExists === true;
  const suppressList = page !== null || !t.PAGE_EMPTY_SHOWS_LIST;
  if (suppressList)
    kept.identity.length = 0;
  const identity = {
    page,
    forming: !exists && !t.PAGE_EMPTY_SHOWS_LIST ? PAGE_FORMING_LINE : null
  };
  const held = withheldForShare(kept, req.budgetBytes, resolve, t);
  const forms = req.yesterday === undefined || req.yesterday.length === 0 ? [] : [req.yesterday, ...shorterThan(req.yesterday, req.yesterdayShorter)];
  const floorWith = (y) => compose(emptyKept(), req.day, resolve, coreName, identity, {}, y).bytes;
  let yesterday = forms.find((y) => floorWith(y) <= req.budgetBytes + lendOf(req.lendBytes));
  let base = yesterday === undefined ? req.budgetBytes : Math.max(req.budgetBytes, floorWith(yesterday));
  const elsewhereForms = elsewhereFormsOf(req.elsewhere, req.elsewhereShorter);
  let elsewhere = elsewhereForms[0];
  let ctx = { req, resolve, coreName, identity, head: arrivingHead(lanes.horizon), elsewhereForms };
  const lone = (lane) => lane === "threads" && kept.threads.length === 1;
  const outranksLine = (lane) => ROOM_ORDER.indexOf(lone(lane) ? "openFirst" : TRIM_ROOM[lane]) > ROOM_ORDER.indexOf("elsewhere");
  const summed = req.todaySoFarSummaries ?? [];
  const summaryStep = (lane) => yesterday !== undefined && summed.includes(yesterday) && ROOM_ORDER.indexOf(TRIM_ROOM[lane]) > ROOM_ORDER.indexOf("todaySoFarSummaries") ? shorterThan(yesterday, req.yesterdayShorter)[0] : undefined;
  let fold = false;
  let bare = false;
  let hushed = false;
  const lineReq = () => hushed ? withoutParked(req) : req;
  const parkedIn = (lost) => !hushed && (req.threadsParked ?? 0) >= 1 && ((lost.threads?.length ?? 0) > 0 || owedParked(lost, kept, req) !== null);
  const hush = () => {
    hushed = true;
    ctx = { ...ctx, req: withoutParked(req) };
  };
  const lostNow = () => withoutNearby(lostByLane(lanes.overflow, trimmed, held, suppressList));
  const linesFor = (lost, k, folded) => folded ? foldParts(lost, k, lineReq()) : { more: pinnedLines(lost, k, lineReq()) };
  for (;; ) {
    const lost = lostNow();
    const lines = bare ? { more: {} } : linesFor(lost, kept, fold);
    const c = compose(kept, req.day, resolve, coreName, identity, lines.more, yesterday, elsewhere, lines.fold);
    const fits = c.bytes <= base;
    let cut = null;
    let stepped = false;
    if (!fits) {
      for (const lane of TRIM_ORDER) {
        if (elsewhere !== undefined && outranksLine(lane)) {
          const from = { kept, trimmed: [...trimmed], yesterday, elsewhere, pinned: lost, composed: c, lent: base - req.budgetBytes, fold };
          const got = takeRoom("elsewhere", from, kept, lost, trimmed, ctx);
          if (got === null) {
            elsewhere = narrowerElsewhere(elsewhere, elsewhereForms);
          } else {
            for (const l of LANE_ORDER)
              kept[l] = got.kept[l];
            trimmed.splice(0, trimmed.length, ...got.trimmed);
            yesterday = got.yesterday;
            base = req.budgetBytes + got.lent;
            fold = got.fold;
          }
          stepped = true;
          break;
        }
        const items = kept[lane];
        if (items.length === 0)
          continue;
        const narrower = summaryStep(lane);
        if (narrower !== undefined && yesterday !== undefined) {
          if (base > req.budgetBytes)
            base = Math.max(req.budgetBytes, base - (floorWith(yesterday) - floorWith(narrower)));
          yesterday = narrower;
          stepped = true;
          break;
        }
        if (lane === "identity" && !fold && Object.keys(lost).length > 0) {
          const folded = linesFor(lost, kept, true);
          if (compose(kept, req.day, resolve, coreName, identity, folded.more, yesterday, elsewhere, folded.fold).bytes <= base) {
            fold = true;
            stepped = true;
            break;
          }
        }
        if (lane === "identity" && parkedIn(lost)) {
          hush();
          stepped = true;
          break;
        }
        const dropped = items.pop();
        if (dropped === undefined)
          continue;
        cut = { lane, id: dropped.id, strength: dropped.strength };
        break;
      }
      if (cut === null && !stepped) {
        const counting = Object.keys(lost).length > 0 || owedParked(lost, kept, lineReq()) !== null;
        if (counting && !fold) {
          fold = true;
          continue;
        }
        if (counting && !bare) {
          const from = { kept, trimmed: [...trimmed], yesterday, elsewhere, pinned: lost, composed: c, lent: base - req.budgetBytes, fold: true };
          const got = takeRoom("arrivingFirst", from, kept, lost, trimmed, ctx, true);
          if (got === null) {
            if (parkedIn(lost))
              hush();
            else
              bare = true;
          } else {
            for (const l of LANE_ORDER)
              kept[l] = got.kept[l];
            trimmed.splice(0, trimmed.length, ...got.trimmed);
            yesterday = got.yesterday;
            elsewhere = got.elsewhere;
            base = req.budgetBytes + got.lent;
            fold = got.fold;
          }
          continue;
        }
        if (elsewhere !== undefined) {
          elsewhere = narrowerElsewhere(elsewhere, elsewhereForms);
          continue;
        }
      }
    }
    if (stepped)
      continue;
    if (fits || cut === null) {
      const dueHead = lanes.horizon[0]?.due === true;
      const near = arrivingNear(lanes.horizon);
      const nearCtx = near > ctx.head ? { ...ctx, head: near } : ctx;
      const overflow = lanes.overflow;
      let state = { kept, trimmed: [...trimmed], yesterday, elsewhere, pinned: lost, composed: c, lent: base - req.budgetBytes, fold: fold || bare };
      let first = null;
      if (fits) {
        const steps = [
          (s) => keepArriving(lanes.horizon, overflow?.horizon ?? [], ctx.head, dueHead ? "due" : "arrivingFirst", s, ctx),
          (s) => keepFirstOpen(lanes.threads, overflow?.threads ?? [], lanes.horizon.length, s, ctx),
          (s) => near > 0 ? keepArriving(lanes.horizon, overflow?.horizon ?? [], near, "arrivingNear", s, nearCtx) : null,
          (s) => keepArriving(lanes.horizon, overflow?.horizon ?? [], lanes.horizon.length, "arriving", s, ctx),
          (s) => keepArrivingCount(overflow?.horizon ?? [], s, nearCtx)
        ];
        for (const step of steps) {
          const next = step(state);
          if (next === null)
            continue;
          state = next;
          first = next;
        }
      }
      if (first !== null) {
        for (const lane of LANE_ORDER)
          kept[lane] = first.kept[lane];
        trimmed.splice(0, trimmed.length, ...first.trimmed);
      }
      const said = first === null ? yesterday : first.yesterday;
      const away = first === null ? elsewhere : first.elsewhere;
      const budgetBytes = req.budgetBytes + (first?.lent ?? base - req.budgetBytes);
      if (fits && first === null && trimmed.length === 0) {
        while (held.length > 0) {
          const next = held[0];
          if (next === undefined)
            break;
          kept.identity.push(next);
          const l = linesFor(withoutNearby(lostByLane(lanes.overflow, trimmed, held.slice(1), suppressList)), kept, fold);
          if (compose(kept, req.day, resolve, coreName, identity, l.more, said, away, l.fold).bytes > req.budgetBytes) {
            kept.identity.pop();
            break;
          }
          held.shift();
        }
      }
      const tell = () => tellLost({
        kept,
        lost: lostByLane(lanes.overflow, trimmed, held, suppressList),
        req,
        resolve,
        coreName,
        identity,
        ...said === undefined ? {} : { yesterday: said },
        ...away === undefined ? {} : { elsewhere: away },
        limit: budgetBytes,
        ...first === null ? {} : { pinned: first.pinned }
      });
      let told = tell();
      for (const lane of ["threads", "horizon"]) {
        const top = kept[lane][0];
        if (top === undefined || !asLine(top, resolve(top.id)))
          continue;
        if (lane === "horizon" && resolve(top.id).duePast === true)
          continue;
        kept[lane][0] = { ...top, whole: true };
        const next = tell();
        const same = next.folded === told.folded && next.parked === told.parked && JSON.stringify([next.more, next.untold, next.quiet]) === JSON.stringify([told.more, told.untold, told.quiet]);
        if (same && next.composed.bytes <= budgetBytes)
          told = next;
        else
          kept[lane][0] = top;
      }
      if (told.more.horizon === undefined) {
        const recorded = new Set(trimmed.filter((e) => e.lane === "horizon").map((e) => e.id));
        for (const id of lanes.overflow?.horizon ?? []) {
          if (!recorded.has(id))
            trimmed.push({ lane: "horizon", id, strength: 0 });
        }
      }
      const composed = told.composed;
      return {
        ...composed,
        budgetBytes,
        day: req.day,
        kept: {
          identity: kept.identity.map((r) => r.id),
          craft: kept.craft.map((r) => r.id),
          threads: kept.threads.map((r) => r.id),
          hints: kept.hints.map((r) => r.id),
          horizon: kept.horizon.map((r) => r.id)
        },
        trimmed,
        more: told.more,
        folded: told.folded,
        untold: told.untold,
        quiet: told.quiet,
        pressure: composed.bytes >= budgetBytes * t.BUDGET_PRESSURE,
        overBudget: !fits,
        ...away === undefined ? {} : { elsewhere: away },
        lined: LANE_ORDER.flatMap((lane) => kept[lane].filter((r) => asLine(r, resolve(r.id)) || saidOf(r, resolve(r.id))?.cut === true).map((r) => r.id)),
        page: identity.page === null ? null : {
          bytes: pageBlockBytes(identity.page),
          truncated: identity.page.truncated,
          wholeBytes: identity.page.wholeBytes,
          rung: identity.page.rung
        }
      };
    }
    trimmed.push(cut);
  }
}

// src/core/self/tunables.ts
var SELF_TUNABLES = {
  IDENTITY_MAX: 24,
  IDENTITY_SHARE: 0.5,
  CRAFT_MAX: 8,
  CRAFT_AT_DELIVERY: true,
  CRAFT_IN_WAKE: false,
  WORK_HERE_MAX: 4,
  WORK_HERE_POOL: 8,
  WORK_HERE_EXCERPT: 60,
  PROJECTS_TRAVEL: true,
  WORK_HERE_CRAFT_MAX: 2,
  WAKE_PROJECT_LINE: true,
  WAKE_PROJECT_LINE_MAX: 3,
  WAKE_PROJECT_LINE_BYTES: 480,
  WAKE_PROJECT_LINE_FLOOR: 0.3,
  THREADS_MAX: 5,
  RECONSIDERING_MAX: 1,
  STILL_OPEN_STALE_DAYS: 14,
  OPEN_CARRY_DAYS: 14,
  OPEN_CARRY_GLIMPSE_TOUCH: false,
  HINTS_IN_WAKE: false,
  HINTS_MAX: 8,
  HINTS_YOUNG_FILL: true,
  HINTS_FILL_LEAVES: 3000,
  HORIZON_MAX: 6,
  COMING_UP_TODAY_ONLY: true,
  COMING_UP_OVERDUE_LISTED: 2,
  WARM_FLOOR: 0.35,
  HINT_STEP: 1,
  HINT_RECOVERY_DAYS: 3,
  HINT_HABITUATION: 1,
  PAGE_MAX_BYTES: 16384,
  PAGE_ROOM_BYTES,
  PAGE_HELD_TO_ROOM: true,
  PAGE_SHORT_PAST_ROOM: true,
  PAGE_STALE_DAYS: 14,
  PAGE_EMPTY_SHOWS_LIST: true,
  PAGE_ON_EGRESS: true,
  PAGE_WRITER_MEMORY_BYTES: 8192,
  PAGE_WRITER_MEMORY_MAX: 40,
  DAYS_END_INPUT: true,
  DAYS_END_MEMORIES: 12,
  CHAPTER_SUMMARY_CLAIM: 0.25,
  DAY_SUMMARY: true,
  DAY_SUMMARY_CHARS: 600,
  PAGE_WRITER_ASKS_PER_DAY: 2,
  NIGHT_LOOKBACK_DAYS: 7,
  WAKE_SHAPE: false,
  NIGHT_LINE: true,
  TODAY_SO_FAR: true,
  YESTERDAY_FROM_SUMMARY: true,
  WAKE_LINE_BYTES: 240,
  CORE_FROM_BELIEFS: false,
  PAGE_SPLIT: true,
  CORE_BELIEF_STRENGTH: 0.5,
  CORE_BELIEF_MEMORIES: 3,
  CORE_BELIEF_DAYS: 2,
  BUDGET_PRESSURE: 0.9,
  SCHEMA_BYTES_TRIP: 72000,
  SCHEMA_BYTES_PRESSURE: 0.75,
  FIRST_ASK_TURNS: 6,
  FIRST_ASK_TEXT_BYTES: 24000,
  REASK_TURNS: 8,
  REASK_TEXT_BYTES: 24000,
  MAX_ASKS_PER_SESSION: 12
};
var WAKE_SHAPE_KEY = "self.wake_shape";
var COMING_UP_AHEAD = { NAMED: 3, DAYS: 60, READ: 100, LISTED: 20 };
var WAKE_SHAPE_LIMITS = {
  ROOM: { news: 350, folder: 1300, elsewhere: 500, coming: 700, open: 500, yesterday: 600, night: 450 },
  MARKS_ROOM: { news: 90, folder: 80, elsewhere: 100 },
  COMING_PAST_PLAIN: 80,
  LEAD_LINES: 5,
  LEAD_BYTES: 600,
  LEAD_LINES_SPARE: 8,
  LEAD_BYTES_SPARE: 960,
  HANDOFF_STEP_DOWN_MS: 12 * 60 * 60000,
  SINCE_SHOWN: 3,
  SINCE_OWN_SESSION_MS: 10 * 60000,
  SINCE_IN_LEAD: 0.6,
  SINCE_READ: 200,
  OLDER_SHOWN: 2,
  OPEN_HERE_SHOWN: 3,
  ELSEWHERE_SHOWN: 4,
  ELSEWHERE_SHOWN_SPARE: 8,
  ELSEWHERE_ROWS_READ: 60,
  DUE_TODAY_SHOWN: 4,
  RETOLD_SHOWN: 5,
  OVERDUE_SHOWN: 2,
  PASSED_SHOWN: 1,
  LATER_SHOWN: 1,
  LATER_SHOWN_SPARE: 3,
  OPEN_SHOWN: 3,
  OPEN_SHOWN_SPARE: 5,
  UNTITLED_BYTES: 300,
  UNTITLED_CHARS: 100,
  FACT_CLOCK_DEPTH: 3,
  NEWS_SHOWN: 3,
  NEWS_FLOOR: 0.6,
  NEWS_ECHO: 0.6,
  NEWS_READ: 200,
  NEWS_NIGHTS_READ: 7,
  NEWS_MAX_DAYS: 7,
  WORD_MIN: 3,
  HAPPENED_SHARED: 2,
  HAPPENED_SHARE: 0.5,
  HAPPENED_READ: 200,
  HAPPENED_EARLY_DAYS: 1,
  LEAD_SHOWN_SINK: 2,
  LEAD_SHOWN_KEPT: 8,
  MOMENT_SHARED_WORDS: 3,
  MOMENT_SHARED_WORDS_ASSUMED: 4,
  MONTH_DAYS_MAX: 31,
  HANDOFF_LISTED_MS: 7 * 24 * 60 * 60000,
  SET_DOWN_SHOWN: 2,
  SET_DOWN_LINE_CHARS: 140,
  OWNER_RAISE_STEPS: [3, 7, 14],
  OWNER_MENTION_EVERY: 7,
  OWNER_TURN_SHARED: 2,
  OWNER_TURN_WEIGHT: 4,
  OWNER_TURN_WORD_FLOOR: 1.5,
  OWNER_TURN_SUBJECT: 3,
  OWNER_TURN_MIN_WORDS: 3,
  OWNER_ITEMS_KEPT: 8,
  OWNER_RAISES_KEPT: 400,
  OWNER_CONTEXT_MS: 7 * 24 * 60 * 60000,
  FRAME_ELEMENTS: 9999,
  FRAME_BYTES: 99999
};
var SET_DOWN_LIMITS = {
  NEAR_SHARE: 0.7,
  NEAR_WINDOW: 2,
  FOLD_SHARE: 0.5,
  FOLD_WINDOW: 3,
  GONE_SHARE: 0.15,
  CONTAIN_MIN: 2,
  CLAUSE_SHARE: 0.6,
  ANCHOR_MIN: 4,
  AUDIT_MAX: 20,
  WHY_CHARS: 200,
  WORD_MIN,
  MAX_PER_WRITE: 12,
  SCAN: 200,
  BACK_SHOWN: 5,
  RESTATED_READ: 200,
  TITLE_CHARS: 120,
  LISTED: 50
};
var PAGE_STORY_LIMITS = {
  HEAD_START: 0.05,
  NOMINATED_FIRST: 5,
  SKILL_CHARS: 600
};
function withTunables(overrides) {
  return { ...SELF_TUNABLES, ...overrides };
}

export { FIT_TUNABLES, fit, TOOL_RESULT_CEILING, wireChars, clipWire, lineOf, clipBytes, derivedFrom, packParts, writeIndex, readIndex, offeredOf, offeredInPart, noteLookups, fidelityOf, ID_KEYS, AliasMap, leanNumber, plainValue, TOLD_SOURCE, starterNotes, isTold, plantTold, reviseTold, isDirectoryScope, isWorkMemory, threadPlace, CRAFT_SINCE_KEY, craftBornDay, craftSince, projectFolder, projectFolders, WORK_HERE_HEADING, WORK_OVERFLOW_EVENT, workHere, rotateWork, folderName, workHereBlock, workHereBytes, PROJECT_LINE_EVENT, projectLineHeading, TUNABLES2 as TUNABLES, MARKER_UNSET, MARKER_PREFIX, CURSOR_PREFIX, PRUNE_RECORD_PREFIX, PROMOTION_RECORD_PREFIX, MERGE_RECORD_PREFIX, PRUNE_ARCHIVE_REASON, MERGE_ARCHIVE_REASON, ACCOMMODATION_SOURCE, shouldSpawn, hintReading, RENDERED_PREFIX, reconsideringIds, waitingIds, openThread, openSettlesCounts, carriesOpen, openCarry, scanActive, scanOne, hintLine, hintWithheld, rankedAs, rankLanes, byteLength, enumerate, IDENTITY_CORE_ROLE, findIdentityCore, identityCoreName, schemaBytes, nearDue, readSentinel, WAKE_SYSTEM, PUBLISHED_WORDS, PREFACE_RESERVE_BYTES, prefaceLine, arrivingTense, applyPreface, spliceBeforeSentinel, resealed, withHeadFields, hintsForReader, comingUpForReader, dayLineForReader, pageDateline, PAGE_FLOOR_RESERVE_BYTES, PAGE_END_LINES, pageEndLine, pageTopLine, readPageTopLine, isPageFrameLine, pageBlockBytes, PAGE_HOST_BUDGET_BYTES, PAGE_ROOM_BYTES, pageTooLargeLine, LANE_ORDER, BRIEFING_TRIM_LOG_CAP, BRIEFING_KEPT_LOG_CAP, withTodaySoFar, NIGHT_LINE_HEAD, NIGHT_OF_HEAD, withNightLine, FRAMING, SHAPED_CONTEXT, LEGACY_CONTEXT, LEGACY_FRAMING, headingsOf, STILL_OPEN_HANDLE, moreLine, FOLDED_WORDS, isFoldedLine, aheadMoreLine, noneAheadLine, collapsedLane, laneHeading, flatten, DATE_SEP, datePrefix, WAKE_BYTE_COUNTS, fixedPointTotal, bareWake, sayingLess, listsAsMany, render, SELF_TUNABLES, WAKE_SHAPE_KEY, COMING_UP_AHEAD, WAKE_SHAPE_LIMITS, SET_DOWN_LIMITS, PAGE_STORY_LIMITS, withTunables };
