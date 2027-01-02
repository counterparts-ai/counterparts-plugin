// @bun
import {
  logText
} from "./chunk-c02dbfde.js";
import {
  attributePeers,
  classifyBlock,
  entryAuthor,
  parseTranscript,
  queuedPromptOf
} from "./chunk-411b4fc9.js";
import {
  TRANSCRIPTS_NOTICE_KEY,
  TRANSCRIPTS_OFF_KEY,
  hostTranscripts,
  pasteShaped,
  projectSlug
} from "./chunk-1413eeb3.js";
import {
  pausedRides,
  vouchedStarts
} from "./chunk-b39c8301.js";
import {
  carriesDreamMark
} from "./chunk-1dce11a4.js";

// src/adapters/claude-code/host-transcripts.ts
import { closeSync, fstatSync, openSync, readSync, readdirSync, statSync } from "fs";
import { basename, join } from "path";
var CLAUDE_CODE_SOURCE = "claude-code";
var USER_DROP_PREFIX = [
  "<task-notification>",
  "<command-name>",
  "<command-message>",
  "<command-args>",
  "<local-command-",
  "<artifact-content-authored-by-",
  "This session is being continued",
  "[Request interrupted by user",
  "Caveat:",
  "<bash-input>",
  "<bash-stdout>",
  "<bash-stderr>",
  "<user-memory-input>"
];
var HEAD_BYTES = 64 * 1024;
var HEAD_MAX_BYTES = 1024 * 1024;
function textOf(content) {
  if (typeof content === "string")
    return content;
  if (!Array.isArray(content))
    return "";
  return content.filter((b) => b !== null && typeof b === "object" && b.type === "text" && typeof b.text === "string").map((b) => b.text).join(`
`);
}
var AGENT_ORIGINS = new Set(["peer", "coordinator"]);
var HANDBACK_OPENER = /^Another Claude session sent a message:\s*/;
var AGENT_TAG = /<\/?agent-message\b[^>]*>/gi;
function originKind(d) {
  const origin = d["origin"];
  if (origin === null || typeof origin !== "object" || Array.isArray(origin))
    return;
  const kind = origin["kind"];
  return typeof kind === "string" ? kind : undefined;
}
function entryOf(line) {
  if (!line.includes('"user"') && !line.includes('"assistant"') && !line.includes('"queued_command"'))
    return null;
  if (line.length > 256 * 1024 && line.includes('"tool_result"') && line.includes('"type":"user"'))
    return null;
  try {
    const parsed = JSON.parse(line);
    if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed))
      return null;
    const d = parsed;
    return d["type"] === "user" || d["type"] === "assistant" || d["type"] === "attachment" ? d : null;
  } catch {
    return null;
  }
}
function contentOf(d) {
  const msg = d["message"];
  return msg !== null && typeof msg === "object" ? msg.content : undefined;
}
function hasToolResult(content) {
  return Array.isArray(content) && content.some((b) => b !== null && typeof b === "object" && b.type === "tool_result");
}
function turnOf(d, session, seq, allowCwd) {
  let queued;
  if (d["type"] === "attachment") {
    queued = queuedPromptOf(d);
    if (queued === undefined)
      return [];
  }
  const type = queued === undefined ? d["type"] : "user";
  if (type !== "user" && type !== "assistant")
    return [];
  if (d["isSidechain"] === true)
    return [];
  const cwd = d["cwd"];
  if (allowCwd !== undefined && typeof cwd === "string" && cwd.length > 0 && !allowCwd(cwd))
    return [];
  const ts = typeof d["timestamp"] === "string" ? Date.parse(d["timestamp"]) : NaN;
  if (!Number.isFinite(ts))
    return [];
  const content = queued ?? contentOf(d);
  let raw;
  const author = queued !== undefined ? "human" : type === "user" ? entryAuthor(d, "user") : "unknown";
  const kind = originKind(d);
  const agent = queued === undefined && type === "user" && kind !== undefined && AGENT_ORIGINS.has(kind);
  const typed = type === "user" && !agent && author === "human";
  if (queued !== undefined) {
    raw = textOf(content);
  } else if (type === "user") {
    if (d["isCompactSummary"] === true)
      return [];
    if (!agent && (d["isMeta"] === true || author === "host"))
      return [];
    if (hasToolResult(content))
      return [];
    raw = textOf(content);
  } else {
    if (!Array.isArray(content) || !content.some((b) => b !== null && typeof b === "object" && b.type === "text"))
      return [];
    raw = textOf(content);
  }
  if (type === "user" && !typed && (carriesDreamMark(raw) || ["foreign", "ritual"].includes(classifyBlock(raw))))
    return [];
  const text = logText(raw, { typed });
  if (text === null)
    return [];
  if (type === "user" && !typed && !agent && USER_DROP_PREFIX.some((p) => text.startsWith(p)))
    return [];
  if (type === "assistant" && text === "No response requested.")
    return [];
  const uuid = d["uuid"];
  const base = {
    session,
    seq,
    at: ts,
    src: CLAUDE_CODE_SOURCE,
    ...typeof cwd === "string" && cwd.length > 0 ? { cwd } : {}
  };
  const withKey = (i) => i === 0 && typeof uuid === "string" && uuid.length > 0 ? { key: uuid } : {};
  if (type === "assistant")
    return [{ ...base, who: "me", text, ...withKey(0) }];
  if (agent) {
    const body = text.replace(HANDBACK_OPENER, "").replace(AGENT_TAG, "").trim();
    return body.length === 0 ? [] : [{ ...base, who: "owner", said: "agent", text: body, ...withKey(0) }];
  }
  const own = typed ? "typed" : "unverified";
  const pieces = [];
  const ownPiece = (t) => {
    const trimmed = t.trim();
    if (trimmed.length > 0)
      pieces.push({ said: pasteShaped(trimmed) ? "pasted" : own, text: trimmed });
  };
  let at = 0;
  WRAPPED.lastIndex = 0;
  for (let m = WRAPPED.exec(text);m !== null; m = WRAPPED.exec(text)) {
    ownPiece(text.slice(at, m.index));
    if (m[3] !== undefined) {
      const body = m[3].trim();
      if (body.length > 0)
        pieces.push({ said: "pasted", text: `[pasted] ${body}` });
    } else {
      const labelled = attributePeers(m[0]).text.trim();
      if (labelled.length > 0)
        pieces.push({ said: "agent", text: labelled });
    }
    at = m.index + m[0].length;
  }
  ownPiece(text.slice(at));
  return pieces.map((p, i) => ({ ...base, who: "owner", said: p.said, text: p.text, ...i === 0 ? {} : { part: i }, ...withKey(i) }));
}
var WRAPPED = /<cross-session-message\b([^>]*)>([\s\S]*?)<\/cross-session-message>|<pasted[_-]content\b[^>]*>([\s\S]*?)(?:<\/pasted[_-]content>|$)/gi;
function entryTurns(line, session, seq, allowCwd) {
  const d = entryOf(line);
  return d === null ? [] : turnOf(d, session, seq, allowCwd);
}
function parseCursor(raw) {
  if (raw === null || raw.length === 0)
    return null;
  try {
    const c = JSON.parse(raw);
    if (typeof c.o === "number" && typeof c.l === "number" && typeof c.i === "number" && c.o >= 0 && c.l >= 0)
      return { o: c.o, l: c.l, i: c.i };
  } catch {}
  return null;
}
function readSlice(path, from, max) {
  const fd = openSync(path, "r");
  try {
    const st = fstatSync(fd);
    const size = st.size;
    const chunks = [];
    let at = from;
    let want = Math.max(1, max);
    for (;; ) {
      if (at >= size)
        break;
      const buf = Buffer.alloc(Math.min(want, size - at));
      const n = readSync(fd, buf, 0, buf.length, at);
      if (n <= 0)
        break;
      chunks.push(buf.subarray(0, n));
      at += n;
      if (buf.subarray(0, n).includes(10))
        break;
      want = HEAD_BYTES;
    }
    const all = Buffer.concat(chunks);
    const nl = all.lastIndexOf(10);
    const whole = nl < 0 ? Buffer.alloc(0) : all.subarray(0, nl + 1);
    return { text: whole.toString("utf8"), end: from + whole.length, size, ino: Number(st.ino) };
  } finally {
    closeSync(fd);
  }
}
function claudeCodeTranscripts(opts) {
  let files = null;
  const heads = new Map;
  const list = () => {
    if (files !== null)
      return files;
    const out = new Map;
    let dirs = [];
    try {
      dirs = readdirSync(opts.projectsDir);
    } catch {
      dirs = [];
    }
    for (const dir of dirs.sort()) {
      if (!opts.wantDir(dir))
        continue;
      const full = join(opts.projectsDir, dir);
      let names = [];
      try {
        names = readdirSync(full).filter((n) => n.endsWith(".jsonl"));
      } catch {
        continue;
      }
      for (const name of names.sort()) {
        const path = join(full, name);
        try {
          const st = statSync(path);
          if (!st.isFile())
            continue;
          const session = basename(name, ".jsonl");
          if (!out.has(session))
            out.set(session, { path, session, size: st.size, mtimeMs: Math.floor(st.mtimeMs), ino: Number(st.ino) });
        } catch {
          continue;
        }
      }
    }
    files = out;
    return out;
  };
  const head = (f) => {
    const known = heads.get(f.path);
    if (known !== undefined)
      return known;
    const kept = opts.heads?.get(f.path);
    if (kept !== undefined && kept.ino === f.ino && kept.size <= f.size && kept.folder !== null && kept.firstAt !== null) {
      const h2 = { folder: kept.folder, firstAt: kept.firstAt };
      heads.set(f.path, h2);
      return h2;
    }
    let folder = null;
    let firstAt = null;
    try {
      for (let span = HEAD_BYTES;span <= HEAD_MAX_BYTES && (folder === null || firstAt === null); span *= 4) {
        const { text, end, size } = readSlice(f.path, 0, span);
        for (const line of text.split(`
`)) {
          if (line.length === 0)
            continue;
          try {
            const d = JSON.parse(line);
            if (folder === null && typeof d["cwd"] === "string" && d["cwd"].length > 0)
              folder = d["cwd"];
            if (firstAt === null && (d["type"] === "user" || d["type"] === "assistant") && typeof d["timestamp"] === "string") {
              const t = Date.parse(d["timestamp"]);
              if (Number.isFinite(t))
                firstAt = t;
            }
          } catch {}
          if (folder !== null && firstAt !== null)
            break;
        }
        if (end >= size)
          break;
      }
    } catch {}
    const h = { folder, firstAt };
    heads.set(f.path, h);
    if (folder !== null && firstAt !== null)
      opts.heads?.set(f.path, { ino: f.ino, size: f.size, folder, firstAt });
    return h;
  };
  const info = (f) => {
    const h = head(f);
    return {
      session: f.session,
      src: CLAUDE_CODE_SOURCE,
      folder: h.folder,
      firstAt: h.firstAt ?? f.mtimeMs,
      lastAt: f.mtimeMs,
      turns: 0,
      mark: `${String(f.size)}:${String(f.mtimeMs)}${opts.promptMarks === undefined ? "" : `:${String(opts.promptMarks(f.session)?.length ?? "x")}`}`
    };
  };
  const readFrom = (session, cursor, read) => {
    const f = list().get(session);
    if (f === undefined)
      return { turns: [], cursor: cursor ?? "", restart: false, done: true };
    let c = parseCursor(cursor);
    let restart = false;
    try {
      const st = statSync(f.path);
      if (c !== null && (Number(st.ino) !== c.i || st.size < c.o)) {
        c = null;
        restart = true;
      }
      const from = c?.o ?? 0;
      const marks = opts.promptMarks?.(session);
      if (marks === null || marks !== undefined && marks.length === 0) {
        return { turns: [], cursor: cursor ?? "", restart: false, done: true, held: true };
      }
      let max = read?.maxBytes ?? Number.MAX_SAFE_INTEGER;
      for (;; ) {
        const slice = readSlice(f.path, from, max);
        const atEnd = slice.end >= slice.size;
        const r = marks === undefined ? readAll(slice.text, session, c?.l ?? 0, from) : readMarked(f.path, slice, head(f).folder, session, c?.l ?? 0, from, marks);
        if (r.held && r.cursorByte === from && !atEnd && max < slice.size - from) {
          max = Math.min(Number.MAX_SAFE_INTEGER, max * 2);
          continue;
        }
        const next = { o: r.cursorByte, l: r.cursorLine, i: slice.ino };
        return {
          turns: r.turns,
          cursor: JSON.stringify(next),
          restart: restart || c === null,
          done: atEnd || r.cursorByte >= f.size,
          ...r.held && atEnd ? { held: true } : {}
        };
      }
    } catch {
      return { turns: [], cursor: cursor ?? "", restart: false, done: true };
    }
  };
  const readAll = (text, session, line0, from) => {
    const turns = [];
    let line = line0;
    let bytes = from;
    const lines = text.split(`
`);
    lines.pop();
    for (const l of lines) {
      turns.push(...entryTurns(l, session, line, opts.allowCwd));
      line += 1;
      bytes += Buffer.byteLength(l, "utf8") + 1;
    }
    return { turns, cursorByte: bytes, cursorLine: line, held: false };
  };
  const readMarked = (path, slice, folder, session, line0, from, marks) => {
    const parsed = parseTranscript(from === 0 ? slice.text : readSlice(path, 0, slice.end).text);
    const vouched = vouchedStarts(parsed.turns, marks);
    const rides = pausedRides(parsed.turns, marks, opts.pauseOf ?? (() => {
      return;
    }), folder);
    const starts = [];
    let kept = false;
    for (const p of [...parsed.promptLines ?? []].sort((a, b) => a.line - b.line)) {
      const start = parsed.turns[p.turn]?.prompt !== undefined;
      if (start)
        kept = vouched.has(p.turn);
      if (start || kept)
        starts.push({ line: p.line, ok: kept && !rides.has(p.turn) });
    }
    let k = -1;
    const governing = (line2) => {
      while (k + 1 < starts.length && starts[k + 1].line <= line2)
        k += 1;
      return k >= 0 ? starts[k] : null;
    };
    const turns = [];
    let line = line0;
    let bytes = from;
    let tail = null;
    let tailOk = true;
    const lines = slice.text.split(`
`);
    lines.pop();
    for (const l of lines) {
      const g = governing(line);
      if (g !== null && g.line === line) {
        tail = { line, byte: bytes };
        tailOk = g.ok;
      } else if (g === null) {
        tailOk = false;
      }
      if (g !== null && g.ok) {
        const d = entryOf(l);
        if (d !== null)
          turns.push(...turnOf(d, session, line, opts.allowCwd));
      }
      line += 1;
      bytes += Buffer.byteLength(l, "utf8") + 1;
    }
    if (!tailOk && tail !== null)
      return { turns, cursorByte: tail.byte, cursorLine: tail.line, held: true };
    return { turns, cursorByte: bytes, cursorLine: line, held: false };
  };
  return {
    id: CLAUDE_CODE_SOURCE,
    sessions(window) {
      const out = [];
      for (const f of list().values()) {
        if (window?.since !== undefined && f.mtimeMs < window.since)
          continue;
        const s = info(f);
        if (window?.until !== undefined && s.firstAt >= window.until)
          continue;
        out.push(s);
      }
      return out.sort((a, b) => a.firstAt - b.firstAt || (a.session < b.session ? -1 : a.session > b.session ? 1 : 0));
    },
    session(session) {
      const f = list().get(session);
      return f === undefined ? undefined : info(f);
    },
    turns(session, read) {
      const all = readFrom(session, null).turns;
      const picked = all.filter((t) => (read?.fromSeq === undefined || t.seq >= read.fromSeq) && (read?.toSeq === undefined || t.seq <= read.toSeq) && (read?.since === undefined || t.at >= read.since) && (read?.until === undefined || t.at < read.until));
      return read?.limit === undefined ? picked : picked.slice(0, Math.max(0, read.limit));
    },
    readFrom
  };
}

// src/adapters/claude-code/transcripts-wiring.ts
function claudeCodeHost(opts) {
  return (captured, aid) => {
    try {
      const sw = hostTranscripts({
        config: opts.config,
        env: opts.env,
        ...opts.route === undefined ? {} : { route: opts.route },
        ...opts.transpiled === undefined ? {} : { transpiled: opts.transpiled },
        asked: opts.store.getMeta(TRANSCRIPTS_OFF_KEY)
      });
      if (!sw.on)
        return null;
      if ((opts.store.getMeta(TRANSCRIPTS_NOTICE_KEY) ?? "").length === 0)
        return null;
      const slugs = new Set(captured.map(projectSlug));
      return claudeCodeTranscripts({
        projectsDir: opts.projectsDir,
        wantDir: (dir) => slugs.has(dir),
        ...aid === undefined ? {} : { allowCwd: aid.allowCwd, promptMarks: aid.promptMarks, pauseOf: aid.pauseOf, ...aid.heads === undefined ? {} : { heads: aid.heads } }
      });
    } catch {
      return null;
    }
  };
}

export { claudeCodeHost };
