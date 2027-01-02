// @bun
import {
  TRANSCRIPTS_DELETED_KEY,
  excludedBy,
  fenced,
  ftsAvailable,
  pasteShaped,
  transcriptIndexPath
} from "./chunk-1413eeb3.js";
import {
  canonicalScopePath,
  lookupScope,
  pausesIn,
  readScopes,
  stanceOfMode
} from "./chunk-dd0f420a.js";
import {
  ownerWords
} from "./chunk-7de5b283.js";
import {
  isPseudoScope
} from "./chunk-92f1ae95.js";
import {
  stripBoilerplate
} from "./chunk-db8e1fe7.js";
import {
  redactSecrets
} from "./chunk-2a101a31.js";
import {
  hashText
} from "./chunk-797d98c2.js";
import {
  isLocked,
  openDb
} from "./chunk-04a2ee62.js";

// src/adapters/transcripts.ts
import { readFileSync, statSync as statSync2 } from "fs";
import { homedir } from "os";
import { basename, dirname as dirname2, isAbsolute, join } from "path";

// src/core/transcripts/strip.ts
var OUR_MARKERS = ["<!-- counterparts:", "counterparts:wake", "counterparts:recall", "Quietly available (ignorable"];
var INJECTED_LINE = ["<!-- counterparts:", "Quietly available (ignorable"];
var HOOK_OUTPUT = /^(?:SessionStart|UserPromptSubmit|Stop|PreCompact|SessionEnd)(?::\w+)? hook (?:feedback|additional context|said|error|output)\b/i;
var SYSTEM_REMINDER = /<system-reminder(?:\s[^<>]*)?>[\s\S]*?<\/system-reminder(?:\s[^<>]*)?>/gi;
var OUR_BLOCK = /<!--\s*counterparts:([a-z-]+)[^>]*-->[\s\S]*?<!--\s*counterparts:\1\/end[^>]*-->/gi;
var FOOTNOTE = /^- .*\[mem_[0-9a-f]{12}\]\s*$/gm;
function carriesOurMarker(text) {
  return OUR_MARKERS.some((m) => text.includes(m)) || HOOK_OUTPUT.test(text.trimStart());
}
function logText(text, opts = {}) {
  const cut = text.replace(SYSTEM_REMINDER, "").replace(OUR_BLOCK, "").replace(FOOTNOTE, "").trim();
  if (cut.length === 0)
    return null;
  if (opts.typed === true) {
    const kept = cut.split(`
`).filter((line) => !INJECTED_LINE.some((m) => line.includes(m))).join(`
`).trim();
    return kept.length === 0 ? null : kept;
  }
  if (carriesOurMarker(cut))
    return null;
  return cut;
}
function redactLogExtras(text) {
  return text.replace(CARD, (m) => luhn(m.replace(/\D/g, "")) ? "[REDACTED:card-number]" : m).replace(SSN, "[REDACTED:ssn]").replace(SSN_NAMED, (_m, head) => `${head}[REDACTED:ssn]`);
}
var CARD = /(?<![\d.-])\d(?:[ -]?\d){12,18}(?![\d-]|\.\d)/g;
var SSN = /(?<![\d-])(?!000|666|9\d\d)\d{3}([- ])(?!00)\d{2}\1(?!0000)\d{4}(?![\d-])/g;
var SSN_NAMED = /((?:\bssn|\bsocial[ \t]+security(?:[ \t]+(?:number|no\.?|#))?)[ \t]*(?:is|was|:|#|=)?[ \t]*)\d{9}(?!\d)/gi;
function luhn(digits) {
  if (digits.length < 13 || digits.length > 19)
    return false;
  let sum = 0;
  for (let i = 0;i < digits.length; i++) {
    let d = digits.charCodeAt(digits.length - 1 - i) - 48;
    if (i % 2 === 1) {
      d *= 2;
      if (d > 9)
        d -= 9;
    }
    sum += d;
  }
  return sum % 10 === 0;
}

// src/core/transcripts/spans-source.ts
var SPANS_SOURCE = "spans";
function spanTurn(span) {
  if (span.kind !== "conversation" && span.kind !== "assistant")
    return null;
  const raw = typeof span.text === "string" ? span.text : "";
  const words = span.kind === "conversation" ? ownerWords(raw) : redactSecrets(stripBoilerplate(raw).text).trim();
  const text = words === null ? null : logText(words);
  if (text === null)
    return null;
  return {
    session: span.session,
    seq: spanSeq(span),
    at: span.at,
    who: span.kind === "assistant" ? "me" : "owner",
    ...span.kind === "assistant" ? {} : { said: pasteShaped(text) ? "pasted" : "typed" },
    text,
    src: SPANS_SOURCE,
    spanHash: span.hash
  };
}
function spanHasText(span) {
  const raw = typeof span.text === "string" ? span.text : "";
  const words = span.kind === "conversation" ? ownerWords(raw) : stripBoilerplate(raw).text.trim();
  return words !== null && logText(words) !== null;
}
function spanSeq(span) {
  const from = typeof span.from === "number" && Number.isFinite(span.from) ? Math.max(0, Math.floor(span.from)) : 0;
  return 2 * from + (span.kind === "assistant" ? 1 : 0);
}
function turnsOf(spans) {
  const byseq = new Map;
  for (const span of spans) {
    const t = spanTurn(span);
    if (t !== null && !byseq.has(t.seq))
      byseq.set(t.seq, t);
  }
  return [...byseq.values()].sort((a, b) => a.seq - b.seq);
}
function spanTranscripts(buffer) {
  let loaded = null;
  const load = () => {
    if (loaded !== null)
      return loaded;
    const out = new Map;
    const perScope = [];
    const scopesOf = new Map;
    for (const scope of buffer.scopes()) {
      const seen = new Set;
      const bySession = new Map;
      for (const s of [...buffer.spans(scope), ...buffer.claimedSpans(scope), ...buffer.assistantSpans(scope)]) {
        if (typeof s.session !== "string" || s.session.length === 0 || seen.has(s.hash))
          continue;
        if (s.kind !== "conversation" && s.kind !== "assistant")
          continue;
        seen.add(s.hash);
        const list = bySession.get(s.session);
        if (list === undefined)
          bySession.set(s.session, [s]);
        else
          list.push(s);
      }
      for (const session of bySession.keys())
        scopesOf.set(session, (scopesOf.get(session) ?? 0) + 1);
      perScope.push({ scope, bySession });
    }
    for (const { scope, bySession } of perScope) {
      for (const [session, spans] of bySession) {
        if (out.has(session))
          continue;
        if ((scopesOf.get(session) ?? 0) > 1 && !spans.some(spanHasText))
          continue;
        const ats = spans.map((x) => x.at);
        const mark = `${String(spans.length)}:${hashText(spans.map((x) => x.hash).sort().join(","))}`;
        out.set(session, { folder: scope, spans, mark, firstAt: Math.min(...ats), lastAt: Math.max(...ats), seqs: new Set(spans.map(spanSeq)).size });
      }
    }
    loaded = out;
    return out;
  };
  const info = (session, h) => ({ session, src: SPANS_SOURCE, folder: h.folder, firstAt: h.firstAt, lastAt: h.lastAt, turns: h.seqs, mark: h.mark });
  return {
    id: SPANS_SOURCE,
    sessions(window) {
      const out = [];
      for (const [session, h] of load()) {
        if (h.spans.some((t) => (window?.since === undefined || t.at >= window.since) && (window?.until === undefined || t.at < window.until)))
          out.push(info(session, h));
      }
      return out.sort((a, b) => a.firstAt - b.firstAt || (a.session < b.session ? -1 : a.session > b.session ? 1 : 0));
    },
    session(session) {
      const h = load().get(session);
      return h === undefined ? undefined : info(session, h);
    },
    turns(session, read) {
      const h = load().get(session);
      if (h === undefined)
        return [];
      const picked = turnsOf(h.spans).filter((t) => (read?.fromSeq === undefined || t.seq >= read.fromSeq) && (read?.toSeq === undefined || t.seq <= read.toSeq) && (read?.since === undefined || t.at >= read.since) && (read?.until === undefined || t.at < read.until));
      return read?.limit === undefined ? picked : picked.slice(0, Math.max(0, read.limit));
    }
  };
}

// src/core/transcripts/search.ts
import { existsSync, mkdirSync, statSync } from "fs";
import { dirname } from "path";
var TRANSCRIPT_MAX_BYTES = 200 * 1024 * 1024;
var TRANSCRIPT_SLICE_BYTES = 8 * 1024 * 1024;
var TRANSCRIPT_HITS = 20;
var TRANSCRIPT_HITS_MAX = 50;
var TRANSCRIPT_WINDOW_TURNS = 40;
var SCHEMA_VERSION = "5";
var DDL = [
  "CREATE TABLE IF NOT EXISTS meta (key TEXT PRIMARY KEY, value TEXT NOT NULL)",
  `CREATE TABLE IF NOT EXISTS sessions (
     src TEXT NOT NULL, session TEXT NOT NULL, folder TEXT,
     first_at INTEGER, last_at INTEGER, mark TEXT, cursor TEXT,
     PRIMARY KEY (src, session))`,
  `CREATE TABLE IF NOT EXISTS turns (
     id INTEGER PRIMARY KEY, src TEXT NOT NULL, session TEXT NOT NULL, seq INTEGER NOT NULL,
     part INTEGER NOT NULL DEFAULT 0,
     at INTEGER NOT NULL, who TEXT NOT NULL, said TEXT, span_hash TEXT, key TEXT, cwd TEXT, text TEXT NOT NULL,
     UNIQUE (src, session, seq, part))`,
  "CREATE INDEX IF NOT EXISTS turns_at ON turns (at)",
  "CREATE INDEX IF NOT EXISTS turns_session ON turns (session, at)",
  "CREATE TABLE IF NOT EXISTS heads (path TEXT PRIMARY KEY, ino INTEGER, size INTEGER, folder TEXT, first_at INTEGER)",
  "CREATE UNIQUE INDEX IF NOT EXISTS turns_key ON turns (key) WHERE key IS NOT NULL",
  "CREATE VIRTUAL TABLE IF NOT EXISTS turns_fts USING fts5(text, content='turns', content_rowid='id', tokenize='porter unicode61')",
  "CREATE TRIGGER IF NOT EXISTS turns_ai AFTER INSERT ON turns BEGIN INSERT INTO turns_fts (rowid, text) VALUES (new.id, new.text); END",
  "CREATE TRIGGER IF NOT EXISTS turns_ad AFTER DELETE ON turns BEGIN INSERT INTO turns_fts (turns_fts, rowid, text) VALUES ('delete', old.id, old.text); END"
];
function openTranscriptIndex(path, opts = {}) {
  if (!(opts.fts ?? ftsAvailable)())
    return { ok: false, reason: "fts5-unavailable", detail: "this runtime's SQLite has no FTS5" };
  if (opts.look === true && !existsSync(path))
    return { ok: false, reason: "absent", detail: "no index yet" };
  try {
    if (opts.look !== true)
      mkdirSync(dirname(path), { recursive: true });
    const db = openDb(path, { wal: opts.look !== true, ...opts.busyTimeoutMs === undefined ? {} : { busyTimeoutMs: opts.busyTimeoutMs } });
    try {
      const hasMeta = db.get("SELECT 1 AS one FROM sqlite_master WHERE type = 'table' AND name = 'meta'") !== undefined;
      const v = hasMeta ? db.get("SELECT value FROM meta WHERE key = 'schemaVersion'") : undefined;
      if (v?.value !== SCHEMA_VERSION && opts.look !== true) {
        db.transaction(() => {
          if (hasMeta)
            for (const t of ["turns_fts", "turns", "sessions", "heads"])
              db.exec(`DROP TABLE IF EXISTS ${t}`);
          for (const sql of DDL)
            db.exec(sql);
          db.run("INSERT OR REPLACE INTO meta (key, value) VALUES ('schemaVersion', ?)", SCHEMA_VERSION);
        });
      }
    } catch (err) {
      if (!isLocked(err))
        throw err;
    }
    return { ok: true, index: new TranscriptIndex(db) };
  } catch (err) {
    return { ok: false, reason: "unreadable", detail: err instanceof Error ? err.message : String(err) };
  }
}
var STOP = new Set("a an and are as at be but by did do does for from had has have he her his how i if in into is it its me my no not of on or our she so than that the their them then there these they this to us was we were what when where which who why will with would you your about after again all also am any been before can could get got just let like more most much now only other out over some such still too up very want".split(" "));
function looksLikeFts(q) {
  return /["*]|\b(AND|OR|NOT|NEAR)\b/.test(q);
}
function searchTerms(q) {
  const out = [];
  for (const w of q.toLowerCase().match(/[\p{L}\p{N}][\p{L}\p{N}._-]*/gu) ?? []) {
    const t = w.replace(/[._-]+$/, "");
    if (t.length < 2 || STOP.has(t) || out.includes(t))
      continue;
    out.push(t);
  }
  return out;
}
function saidOf(v) {
  return v === "typed" || v === "pasted" || v === "agent" ? v : "unverified";
}
function blockCwds(db, allowCwd) {
  db.exec("CREATE TEMP TABLE IF NOT EXISTS blocked (cwd TEXT PRIMARY KEY)");
  db.run("DELETE FROM temp.blocked");
  if (allowCwd === undefined)
    return;
  const cwds = db.all("SELECT DISTINCT cwd FROM turns WHERE cwd IS NOT NULL").map((r) => r.cwd);
  for (const cwd of cwds) {
    let ok = false;
    try {
      ok = allowCwd(cwd);
    } catch {
      ok = false;
    }
    if (!ok)
      db.run("INSERT OR IGNORE INTO temp.blocked (cwd) VALUES (?)", cwd);
  }
}
function cwdTest(allowCwd) {
  if (allowCwd === undefined)
    return () => true;
  const memo = new Map;
  return (cwd) => {
    if (cwd === null)
      return true;
    let ok = memo.get(cwd);
    if (ok === undefined) {
      try {
        ok = allowCwd(cwd);
      } catch {
        ok = false;
      }
      memo.set(cwd, ok);
    }
    return ok;
  };
}
var OWNER_SAID = "(t.said IS NULL OR t.said IN ('typed', 'unverified'))";
function orQuery(terms) {
  return terms.map((t) => `"${t.replace(/"/g, '""')}"`).join(" OR ");
}

class TranscriptIndex {
  db;
  constructor(db) {
    this.db = db;
  }
  close() {
    try {
      this.db.close();
    } catch {}
  }
  refresh(sources, opts) {
    const out = excludedBy(opts.excluded);
    const clock = opts.clock ?? Date.now;
    const started = clock();
    const cutoff = opts.maxAgeMs === undefined ? Number.NEGATIVE_INFINITY : opts.now - opts.maxAgeMs;
    let read = 0;
    let added = 0;
    let dropped = 0;
    let pending = 0;
    let aged = 0;
    let capped = 0;
    try {
      const ids = sources.map((x) => x.id);
      for (const row of this.db.all(`SELECT src, session FROM sessions WHERE src NOT IN (${ids.map(() => "?").join(", ") || "''"})`, ...ids)) {
        this.dropSession(row.src, row.session);
        dropped += 1;
      }
      const listed = sources.map((source) => ({ source, all: source.sessions(Number.isFinite(cutoff) ? { since: cutoff } : {}) }));
      const marks = (id) => new Map(this.db.all("SELECT session, mark, cursor FROM sessions WHERE src = ?", id).map((r) => [r.session, { mark: r.mark, cursor: r.cursor }]));
      const current = (had, s) => had !== undefined && s.mark !== undefined && had.mark === s.mark;
      const answeredBy = (upToDate) => {
        const out2 = new Map;
        listed.forEach(({ all }, i) => {
          for (const s of all) {
            const prior = out2.get(s.session);
            if (prior === undefined || !upToDate(prior, s.session) && upToDate(i, s.session))
              out2.set(s.session, i);
          }
        });
        return out2;
      };
      const state = listed.map(({ source, all }) => {
        const known = marks(source.id);
        return { known, ok: new Set(all.filter((s) => current(known.get(s.session), s)).map((s) => s.session)) };
      });
      const keep = (i, session, owner2) => {
        const o = owner2.get(session);
        if (o === undefined)
          return false;
        if (o === i)
          return true;
        return o > i;
      };
      let owner = answeredBy((i, session) => state[i].ok.has(session));
      listed.forEach(({ source, all }, i) => {
        const byId = new Map(all.map((s) => [s.session, s]));
        for (const [session, had] of state[i].known) {
          const s = byId.get(session);
          const gone = s === undefined || !keep(i, session, owner);
          const changed = s !== undefined && source.readFrom === undefined && !current(had, s);
          if (gone || changed) {
            this.dropSession(source.id, session);
            if (gone)
              dropped += 1;
          }
        }
      });
      const order = listed.map((_, i) => i).sort((a, b) => Number(listed[a].source.readFrom !== undefined) - Number(listed[b].source.readFrom !== undefined) || a - b);
      const maxBytes = opts.maxBytes ?? TRANSCRIPT_MAX_BYTES;
      const fullAt = maxBytes * 0.9;
      let full = this.liveBytes() > fullAt;
      for (const i of order) {
        const { source, all } = listed[i];
        const known = marks(source.id);
        for (const s of [...all].sort((a, b) => b.lastAt - a.lastAt)) {
          if (!keep(i, s.session, owner))
            continue;
          const had = known.get(s.session);
          if (current(had, s))
            continue;
          if (full && had === undefined && s.lastAt <= this.oldestHeld()) {
            capped += 1;
            continue;
          }
          if (clock() >= opts.deadline) {
            pending += 1;
            continue;
          }
          read += 1;
          const r = this.readSession(source, s, had?.cursor ?? null, had !== undefined, out);
          added += r.added;
          full = this.liveBytes() > fullAt;
          if (r.done)
            state[i].ok.add(s.session);
          else
            pending += 1;
        }
      }
      owner = answeredBy((i, session) => state[i].ok.has(session));
      listed.forEach(({ source }, i) => {
        for (const session of marks(source.id).keys()) {
          const o = owner.get(session);
          if (o !== undefined && o < i && state[o].ok.has(session))
            this.dropSession(source.id, session);
        }
      });
      this.applyExclusion(opts.excluded);
      aged = this.ageOut(cutoff);
      const trimmed = this.cap(opts.maxBytes ?? TRANSCRIPT_MAX_BYTES);
      return { read, added, dropped, pending, aged, capped, trimmed, ms: clock() - started, busy: false };
    } catch (err) {
      if (!isLocked(err))
        throw err;
      return { read, added, dropped, pending: pending + 1, aged, capped, trimmed: 0, ms: clock() - started, busy: true };
    }
  }
  pending(sources, now, maxAgeMs) {
    let n = 0;
    const claimed = new Set;
    for (const source of sources) {
      const known = new Map(this.db.all("SELECT session, mark FROM sessions WHERE src = ?", source.id).map((r) => [r.session, r.mark]));
      for (const s of source.sessions(maxAgeMs === undefined ? {} : { since: now - maxAgeMs })) {
        if (claimed.has(s.session))
          continue;
        claimed.add(s.session);
        const mark = known.get(s.session);
        if (mark === undefined || s.mark === undefined || mark !== s.mark)
          n += 1;
      }
    }
    return n;
  }
  applyExclusion(ex) {
    if (ex === undefined)
      return;
    this.db.transaction(() => {
      if (ex.before !== undefined)
        this.db.run("DELETE FROM turns WHERE at <= ?", ex.before);
      for (const w of ex.windows) {
        if (ex.before !== undefined && w.to <= ex.before)
          continue;
        this.db.run("DELETE FROM turns WHERE session = ? AND at > ? AND at <= ?", w.session, w.from, w.to);
      }
    });
  }
  headCache() {
    return {
      get: (path) => {
        const r = this.db.get("SELECT ino, size, folder, first_at FROM heads WHERE path = ?", path);
        return r === undefined ? undefined : { ino: r.ino, size: r.size, folder: r.folder, firstAt: r.first_at };
      },
      set: (path, h) => {
        try {
          this.db.run("INSERT OR REPLACE INTO heads (path, ino, size, folder, first_at) VALUES (?, ?, ?, ?, ?)", path, h.ino, h.size, h.folder, h.firstAt);
        } catch {}
      }
    };
  }
  readSession(source, s, cursor, had, excluded = () => false) {
    let added = 0;
    let done = true;
    this.db.transaction(() => {
      let turns;
      let next = null;
      if (source.readFrom !== undefined) {
        const r = source.readFrom(s.session, cursor, { maxBytes: TRANSCRIPT_SLICE_BYTES });
        if (r.restart)
          this.db.run("DELETE FROM turns WHERE src = ? AND session = ?", source.id, s.session);
        turns = r.turns;
        next = r.cursor;
        done = r.done;
      } else {
        if (had)
          this.db.run("DELETE FROM turns WHERE src = ? AND session = ?", source.id, s.session);
        turns = source.turns(s.session);
      }
      for (const t of turns) {
        if (excluded(s.session, t.at))
          continue;
        const text = redactLogExtras(redactSecrets(t.text)).trim();
        if (text.length === 0)
          continue;
        this.db.run("INSERT OR IGNORE INTO turns (src, session, seq, part, at, who, said, span_hash, key, cwd, text) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)", source.id, s.session, t.seq, t.part ?? 0, t.at, t.who, t.who === "owner" ? t.said ?? "unverified" : null, t.spanHash ?? null, t.key ?? null, t.cwd ?? null, text);
        added += 1;
      }
      this.db.run("INSERT OR REPLACE INTO sessions (src, session, folder, first_at, last_at, mark, cursor) VALUES (?, ?, ?, ?, ?, ?, ?)", source.id, s.session, s.folder, s.firstAt, s.lastAt, done ? s.mark ?? null : null, next);
    });
    return { added, done };
  }
  dropSession(src, session) {
    this.db.transaction(() => {
      this.db.run("DELETE FROM turns WHERE src = ? AND session = ?", src, session);
      this.db.run("DELETE FROM sessions WHERE src = ? AND session = ?", src, session);
    });
  }
  ageOut(cutoff) {
    if (!Number.isFinite(cutoff))
      return 0;
    const old = this.db.all("SELECT src, session FROM sessions WHERE last_at < ?", cutoff);
    if (old.length === 0)
      return 0;
    let n = 0;
    for (const s of old) {
      n += this.db.get("SELECT COUNT(*) AS n FROM turns WHERE src = ? AND session = ?", s.src, s.session)?.n ?? 0;
      this.dropSession(s.src, s.session);
    }
    return n;
  }
  oldestHeld() {
    return this.db.get("SELECT MIN(last_at) AS n FROM sessions")?.n ?? 0;
  }
  liveBytes() {
    const pages = this.db.get("SELECT page_count AS n FROM pragma_page_count()")?.n ?? 0;
    const free = this.db.get("SELECT freelist_count AS n FROM pragma_freelist_count()")?.n ?? 0;
    const size = this.db.get("SELECT page_size AS n FROM pragma_page_size()")?.n ?? 4096;
    return (pages - free) * size;
  }
  cap(maxBytes) {
    if (this.liveBytes() <= maxBytes)
      return 0;
    let n = 0;
    for (let i = 0;i < 20 && this.liveBytes() > maxBytes * 0.8; i++) {
      const all = this.db.all("SELECT src, session FROM sessions ORDER BY last_at ASC");
      if (all.length === 0)
        return n;
      for (const s of all.slice(0, Math.max(1, Math.ceil(all.length / 10)))) {
        this.dropSession(s.src, s.session);
        n += 1;
      }
    }
    return n;
  }
  sessions(fence, window = {}) {
    const rows = this.db.all(`SELECT s.src, s.session, s.folder, s.first_at, s.last_at, (SELECT COUNT(*) FROM turns t WHERE t.src = s.src AND t.session = s.session) AS n
         FROM sessions s WHERE s.last_at >= ? AND s.first_at < ? ORDER BY s.last_at DESC`, window.since ?? 0, window.until ?? Number.MAX_SAFE_INTEGER);
    return rows.filter((r) => r.n > 0 && fence({ src: r.src, session: r.session, folder: r.folder })).map((r) => ({ src: r.src, session: r.session, folder: r.folder, firstAt: r.first_at, lastAt: r.last_at, turns: r.n }));
  }
  firstWords(src, session, who, allowCwd) {
    const here = cwdTest(allowCwd);
    const owner = who === "owner" ? ` AND ${OWNER_SAID.replace(/t\./g, "")}` : "";
    for (const r of this.db.all(`SELECT text, cwd FROM turns WHERE src = ? AND session = ? AND who = ?${owner} ORDER BY seq, part LIMIT 50`, src, session, who)) {
      if (here(r.cwd))
        return r.text;
    }
    return null;
  }
  search(query, fence, opts = {}) {
    const limit = Math.min(Math.max(1, opts.limit ?? TRANSCRIPT_HITS), TRANSCRIPT_HITS_MAX);
    const offset = Math.max(0, opts.offset ?? 0);
    const terms = searchTerms(query);
    const tries = looksLikeFts(query) ? [query, orQuery(terms)] : [orQuery(terms)];
    const out = excludedBy(opts.excluded);
    const allowed = this.db.all("SELECT src, session, folder FROM sessions").filter((r) => fence({ src: r.src, session: r.session, folder: r.folder }));
    this.db.exec("CREATE TEMP TABLE IF NOT EXISTS allowed (src TEXT NOT NULL, session TEXT NOT NULL, PRIMARY KEY (src, session))");
    this.db.transaction(() => {
      this.db.run("DELETE FROM temp.allowed");
      for (const a of allowed)
        this.db.run("INSERT OR IGNORE INTO temp.allowed (src, session) VALUES (?, ?)", a.src, a.session);
      blockCwds(this.db, opts.allowCwd);
    });
    const folderOf = new Map(allowed.map((a) => [`${a.src}\x00${a.session}`, a.folder]));
    for (const q of tries) {
      if (q.trim().length === 0)
        continue;
      let rows;
      try {
        rows = this.db.all(`SELECT t.src, t.session, t.seq, t.at, t.who, t.said, snippet(turns_fts, 0, '[', ']', '\u2026', 24) AS snip, t.text
             FROM turns_fts JOIN turns t ON t.id = turns_fts.rowid
             JOIN temp.allowed a ON a.src = t.src AND a.session = t.session
            WHERE turns_fts MATCH ? AND t.at >= ? AND t.at < ?
              AND (t.cwd IS NULL OR t.cwd NOT IN (SELECT cwd FROM temp.blocked))${opts.who === undefined ? "" : ` AND t.who = ?${opts.who === "owner" ? ` AND ${OWNER_SAID}` : ""}`}
            ORDER BY rank LIMIT ?`, q, opts.from ?? 0, opts.to ?? Number.MAX_SAFE_INTEGER, ...opts.who === undefined ? [] : [opts.who], offset + limit + 1 + 50);
      } catch {
        continue;
      }
      const kept = rows.filter((r) => folderOf.has(`${r.src}\x00${r.session}`) && !out(r.session, r.at));
      if (kept.length === 0 && q !== tries[tries.length - 1])
        continue;
      const page = kept.slice(offset, offset + limit);
      return {
        hits: page.map((r) => ({
          src: r.src,
          session: r.session,
          seq: r.seq,
          at: r.at,
          who: r.who === "me" ? "me" : "owner",
          ...r.who === "me" ? {} : { said: saidOf(r.said) },
          folder: folderOf.get(`${r.src}\x00${r.session}`) ?? null,
          snippet: r.snip.replace(/\s+/g, " ").trim(),
          text: r.text
        })),
        more: kept.length > offset + limit
      };
    }
    return { hits: [], more: false };
  }
  findSession(idOrPrefix, fence) {
    const like = idOrPrefix.replace(/[%_\\]/g, (c) => `\\${c}`);
    const rows = this.db.all("SELECT src, session, folder, first_at, last_at FROM sessions WHERE session = ? OR session LIKE ? ESCAPE '\\' LIMIT 20", idOrPrefix, `${like}%`).filter((r2) => fence({ src: r2.src, session: r2.session, folder: r2.folder }));
    const exact = rows.filter((r2) => r2.session === idOrPrefix);
    const pick = exact.length > 0 ? exact : rows;
    if (pick.length === 0)
      return { found: null, reason: "none" };
    if (new Set(pick.map((r2) => r2.session)).size > 1)
      return { found: null, reason: "ambiguous" };
    const r = pick[0];
    const n = this.db.get("SELECT COUNT(*) AS n FROM turns WHERE src = ? AND session = ?", r.src, r.session)?.n ?? 0;
    return { found: { src: r.src, session: r.session, folder: r.folder, firstAt: r.first_at, lastAt: r.last_at, turns: n } };
  }
  window(src, session, fromSeq, toSeq, limit = TRANSCRIPT_WINDOW_TURNS, excluded, allowCwd) {
    const out = excludedBy(excluded);
    const here = cwdTest(allowCwd);
    return this.db.all("SELECT src, session, seq, at, who, said, cwd, text FROM turns WHERE src = ? AND session = ? AND seq >= ? AND seq <= ? ORDER BY seq, part", src, session, fromSeq, toSeq).filter((r) => !out(r.session, r.at) && here(r.cwd)).slice(0, limit).map((r) => ({ src: r.src, session: r.session, seq: r.seq, at: r.at, text: r.text, who: r.who === "me" ? "me" : "owner", ...r.who === "me" ? {} : { said: saidOf(r.said) } }));
  }
  stats() {
    const sessions = this.db.get("SELECT COUNT(*) AS n FROM sessions")?.n ?? 0;
    const turns = this.db.get("SELECT COUNT(*) AS n FROM turns")?.n ?? 0;
    const bySource = {};
    for (const r of this.db.all("SELECT src, COUNT(*) AS n FROM sessions GROUP BY src"))
      bySource[r.src] = r.n;
    let bytes = 0;
    try {
      bytes = statSync(this.db.path).size;
    } catch {
      bytes = this.liveBytes();
    }
    return { sessions, turns, bytes, bySource };
  }
}

// src/adapters/transcripts.ts
function capturedFolders(buffer) {
  const out = new Set;
  try {
    for (const scope of buffer.scopes()) {
      if (scope.length === 0 || isPseudoScope(scope))
        continue;
      out.add(scope);
      out.add(canonicalScopePath(scope));
    }
  } catch {}
  return [...out].sort();
}
function transcriptFence(input) {
  const captured = new Set(input.captured.map((f) => {
    try {
      return canonicalScopePath(f);
    } catch {
      return f;
    }
  }));
  const read = input.scopesFile === undefined ? null : readScopes(input.scopesFile);
  if (read !== null && (read.error !== null || read.refused.length > 0))
    return () => false;
  const memo = new Map;
  return (s) => {
    const folder = s.folder;
    if (folder === null || folder.length === 0 || isPseudoScope(folder))
      return false;
    let ok = memo.get(folder);
    if (ok === undefined) {
      try {
        const canonical = canonicalScopePath(folder);
        ok = captured.has(canonical) && stanceOfMode(lookupScope(read?.registry ?? null, canonical).mode) === "on";
      } catch {
        ok = false;
      }
      memo.set(folder, ok);
    }
    return ok;
  };
}
function folderRule(scope, everywhere, opts = {}) {
  if (everywhere)
    return () => true;
  if (scope === null || scope.length === 0 || isPseudoScope(scope))
    return () => false;
  let home;
  let here;
  try {
    home = canonicalScopePath(opts.home ?? homedir());
    here = projectKey(scope, home);
  } catch {
    return () => false;
  }
  const memo = new Map;
  return (folder) => {
    if (folder === null || isPseudoScope(folder))
      return false;
    let ok = memo.get(folder);
    if (ok === undefined) {
      try {
        ok = projectKey(folder, home) === here;
      } catch {
        ok = false;
      }
      memo.set(folder, ok);
    }
    return ok;
  };
}
var PROJECT_KEYS = new Map;
var PROJECT_KEYS_MAX = 4096;
function projectKey(folder, home) {
  const canonical = canonicalScopePath(folder);
  const memoKey = `${home}\x00${canonical}`;
  const known = PROJECT_KEYS.get(memoKey);
  if (known !== undefined)
    return known;
  const key = resolveProject(canonical, home);
  if (key.startsWith("git:")) {
    if (PROJECT_KEYS.size >= PROJECT_KEYS_MAX)
      PROJECT_KEYS.clear();
    PROJECT_KEYS.set(memoKey, key);
  }
  return key;
}
var WORKTREES_LAYOUT = /^(.*?)\/\.claude\/worktrees\/[^/]+(?:\/|$)/;
function resolveProject(folder, home) {
  const exact = `dir:${folder}`;
  if (folder === home)
    return exact;
  let at = folder;
  for (;; ) {
    if (at === home)
      break;
    const dotGit = join(at, ".git");
    let st = null;
    try {
      st = statSync2(dotGit);
    } catch {
      st = null;
    }
    if (st !== null && st.isDirectory())
      return `git:${canonicalScopePath(dotGit)}`;
    if (st !== null && st.isFile()) {
      const common = worktreeCommonDir(dotGit, at);
      if (common !== null)
        return `git:${common}`;
    }
    const parent = dirname2(at);
    if (parent === at)
      break;
    at = parent;
  }
  const layout = WORKTREES_LAYOUT.exec(folder);
  if (layout !== null && layout[1] !== undefined && layout[1].length > 0 && layout[1] !== home)
    return `git:${canonicalScopePath(join(layout[1], ".git"))}`;
  return exact;
}
function worktreeCommonDir(dotGitFile, at) {
  try {
    const m = /^gitdir:\s*(.+?)\s*$/m.exec(readFileSync(dotGitFile, "utf8"));
    if (m === null || m[1] === undefined)
      return null;
    const gitdir = isAbsolute(m[1]) ? m[1] : join(at, m[1]);
    try {
      const raw = readFileSync(join(gitdir, "commondir"), "utf8").trim();
      if (raw.length > 0)
        return canonicalScopePath(isAbsolute(raw) ? raw : join(gitdir, raw));
    } catch {}
    const parent = dirname2(gitdir);
    if (basename(parent) === "worktrees")
      return canonicalScopePath(dirname2(parent));
    return canonicalScopePath(gitdir);
  } catch {
    return null;
  }
}
function cwdRule(scopesFile) {
  const read = scopesFile === undefined ? null : readScopes(scopesFile);
  if (read !== null && (read.error !== null || read.refused.length > 0))
    return () => false;
  const memo = new Map;
  return (cwd) => {
    let ok = memo.get(cwd);
    if (ok === undefined) {
      try {
        ok = !isPseudoScope(cwd) && stanceOfMode(lookupScope(read?.registry ?? null, cwd).mode) === "on";
      } catch {
        ok = false;
      }
      memo.set(cwd, ok);
    }
    return ok;
  };
}
function transcriptSources(w, heads) {
  const extra = w.extra ?? [];
  const vouched = extra.flatMap((src) => {
    try {
      return src.sessions().flatMap((x) => x.folder === null || x.folder.length === 0 ? [] : [x.folder]);
    } catch {
      return [];
    }
  });
  const captured = vouched.length === 0 ? capturedFolders(w.buffer) : [...capturedFolders(w.buffer), ...vouched];
  const fence = transcriptFence({ ...w.scopesFile === undefined ? {} : { scopesFile: w.scopesFile }, captured });
  const allowCwd = cwdRule(w.scopesFile);
  const sources = [];
  const ends = turnEnds(w.buffer);
  const marks = promptMarksBySession(w.buffer);
  let host = null;
  try {
    host = w.host?.(captured, { allowCwd, pauseOf: pausesIn(w.scopesFile, Date.now()), promptMarks: (session) => marks === null ? null : marks.get(session) ?? [], ...heads === undefined ? {} : { heads } }) ?? null;
  } catch {
    host = null;
  }
  const marked = (session) => marks !== null && (marks.get(session)?.length ?? 0) > 0;
  if (host !== null)
    sources.push(fenced(host, (s) => ends.has(s.session) && marked(s.session) && fence(s)));
  const hostSees = host;
  sources.push(fenced(spanTranscripts(w.buffer), (s) => fence(s) && (hostSees === null || !marked(s.session) || hostSees.session(s.session) === undefined)));
  for (const src of extra)
    sources.push(fenced(src, fence));
  return { sources, fence, allowCwd, hostOn: host !== null };
}
function promptMarksBySession(buffer) {
  const out = new Map;
  try {
    for (const scope of buffer.scopes()) {
      for (const [session, list] of buffer.allPromptMarks(scope))
        out.set(session, [...out.get(session) ?? [], ...list]);
    }
  } catch {
    return null;
  }
  return out;
}
function turnEnds(buffer) {
  const out = new Map;
  try {
    for (const scope of buffer.scopes()) {
      for (const b of buffer.boundaries(scope)) {
        if (typeof b.session !== "string" || typeof b.at !== "number" || b.askRaised === false || b.kind !== "stop")
          continue;
        const list = out.get(b.session) ?? [];
        list.push(b.at);
        out.set(b.session, list);
      }
    }
  } catch {}
  for (const list of out.values())
    list.sort((a, b) => a - b);
  return out;
}
function transcriptExclusion(w) {
  const windows = [];
  try {
    for (const scope of w.buffer.scopes())
      windows.push(...w.buffer.struckWindows(scope));
  } catch {}
  let before;
  try {
    const raw = w.meta?.getMeta(TRANSCRIPTS_DELETED_KEY);
    const n = raw === undefined ? NaN : Number(raw);
    if (Number.isFinite(n) && n > 0)
      before = n;
  } catch {}
  return { windows, ...before === undefined ? {} : { before } };
}
function refreshTranscripts(input) {
  const opened = openTranscriptIndex(transcriptIndexPath(input.dataDir), {
    ...input.busyTimeoutMs === undefined ? {} : { busyTimeoutMs: input.busyTimeoutMs },
    ...input.fts === undefined ? {} : { fts: input.fts }
  });
  if (!opened.ok)
    return { index: null, reason: opened.reason, detail: opened.detail };
  const started = Date.now();
  try {
    const { sources, fence, allowCwd } = transcriptSources(input.wiring, opened.index.headCache());
    const excluded = transcriptExclusion(input.wiring);
    const report = opened.index.refresh(sources, {
      now: input.now,
      deadline: started + Math.max(0, input.budgetMs),
      excluded
    });
    return { index: opened.index, report, fence, excluded, allowCwd };
  } catch (err) {
    opened.index.close();
    return { index: null, reason: "unreadable", detail: err instanceof Error ? err.message : String(err) };
  }
}
function askerExclusion(buffer, base, asker) {
  if (asker === null || asker === undefined || asker.length === 0)
    return base;
  const ends = turnEnds(buffer).get(asker) ?? [];
  const from = ends.length === 0 ? Number.NEGATIVE_INFINITY : ends[ends.length - 1];
  return { ...base, windows: [...base.windows, { session: asker, from, to: Number.POSITIVE_INFINITY }] };
}
function searchLogs(q) {
  let index = null;
  try {
    const refreshed = refreshTranscripts({
      dataDir: q.dataDir,
      wiring: q.wiring,
      budgetMs: q.budgetMs,
      now: q.now,
      ...q.busyTimeoutMs === undefined ? {} : { busyTimeoutMs: q.busyTimeoutMs },
      ...q.fts === undefined ? {} : { fts: q.fts }
    });
    if (refreshed.index === null)
      return { ok: false, reason: refreshed.reason, detail: refreshed.detail };
    index = refreshed.index;
    const here = folderRule(q.scope, q.everywhere === true, q.home === undefined ? {} : { home: q.home });
    const fence = refreshed.fence;
    const { hits, more } = index.search(q.question, (s) => fence(s) && here(s.folder), {
      ...q.from === undefined ? {} : { from: q.from },
      ...q.to === undefined ? {} : { to: q.to },
      ...q.who === undefined ? {} : { who: q.who },
      ...q.limit === undefined ? {} : { limit: q.limit },
      ...q.offset === undefined ? {} : { offset: q.offset },
      excluded: askerExclusion(q.wiring.buffer, refreshed.excluded, q.asker),
      allowCwd: refreshed.allowCwd
    });
    return { ok: true, hits, more, pending: refreshed.report.pending, busy: refreshed.report.busy };
  } catch (err) {
    return { ok: false, reason: "unreadable", detail: err instanceof Error ? err.name : "error" };
  } finally {
    index?.close();
  }
}

export { logText, TRANSCRIPT_HITS, TRANSCRIPT_HITS_MAX, TRANSCRIPT_WINDOW_TURNS, searchTerms, folderRule, refreshTranscripts, searchLogs };
