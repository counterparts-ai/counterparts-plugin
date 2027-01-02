// @bun
import {
  hashText,
  isObserver
} from "./chunk-797d98c2.js";
import {
  SETTLE_HOWS,
  SHARED_SESSIONS,
  cosine,
  cutPhrase,
  isKnownSession,
  settlesWhenOf,
  statusOf,
  tokenize
} from "./chunk-f6b7d8de.js";
import {
  RECURRING_META,
  TUNABLES,
  addDays,
  aheadKey,
  chosenDir,
  daySpan,
  daysBetween,
  isDay,
  isRecurrence,
  localDate,
  occurrenceBetween,
  occurrenceOf,
  occurrenceOnOrAfter,
  parseCalendarDate,
  readLooseDate,
  resolveZone,
  sal,
  strength
} from "./chunk-04a2ee62.js";

// src/core/dream/mark.ts
var DREAM_MARK = "\u27E6counterparts:dream";
function carriesDreamMark(text) {
  return text.includes(DREAM_MARK);
}

// src/core/remember/tunables.ts
var TUNABLES2 = {
  MIN_CLAIM_BYTES: 200,
  STALE_CLAIM_MS: 10 * 60000,
  CONSUMED_LEDGER_MAX: 2000,
  CRASH_STALE_MS: 12 * 60 * 60000,
  CHUNK_BYTES: 12000,
  MAX_SPAN_FAILURES: 3,
  UPDATES_FLOOR: 0.55,
  UPDATES_MARGIN: 0.1,
  UPDATES_CANDIDATES: 8,
  SWEEP_WAKE_BYTES: null,
  RETENTION_MS: 3 * 24 * 60 * 60000,
  RETENTION_MAX_MS: 14 * 24 * 60 * 60000,
  HOLDS_UNTIL: false
};
function validateWatchdog(timeoutMs, staleClaimMs = TUNABLES2.STALE_CLAIM_MS) {
  if (!Number.isFinite(timeoutMs) || timeoutMs <= 0) {
    return { ok: false, reason: "TIMEOUT_NOT_FINITE" };
  }
  if (timeoutMs >= staleClaimMs)
    return { ok: false, reason: "TIMEOUT_EXCEEDS_STALENESS" };
  return { ok: true, reason: "OK" };
}

// src/core/remember/spans.ts
import {
  appendFileSync as appendFileSync3,
  existsSync as existsSync3,
  mkdirSync,
  readFileSync as readFileSync2,
  readdirSync,
  renameSync as renameSync2,
  rmSync as rmSync2,
  statSync,
  writeFileSync
} from "fs";
import { randomBytes } from "crypto";
import { basename as basename2, join } from "path";

// src/core/remember/owner-strike-seam.ts
import {
  appendFileSync,
  closeSync,
  existsSync,
  fsyncSync,
  openSync,
  readFileSync,
  renameSync,
  rmSync,
  writeSync
} from "fs";
import { basename } from "path";
var GRANTS = new WeakMap;
function grantSpanStrike(buffer, access) {
  GRANTS.set(buffer, access);
}
var TEXT_STREAMS = ["conversation", "jot", "assistant"];
var EMPTY = {
  reason: "NOTHING",
  struck: 0,
  files: [],
  scopes: 0,
  ledgered: 0,
  touchedClaim: false,
  recovered: 0
};
function strikeSpans(buffer, request) {
  const access = GRANTS.get(buffer);
  if (access === undefined)
    throw new Error("SPAN_STRIKE_UNGRANTED");
  if (access.observer) {
    access.mutate("strike", () => {
      return;
    });
    return { ...EMPTY, reason: "OBSERVER" };
  }
  const hashes = new Set(request.hashes ?? []);
  const sessions = new Set(request.sessions ?? []);
  const predicate = request.predicate;
  const by = request.by ?? "owner";
  if (hashes.size === 0 && sessions.size === 0 && predicate === undefined)
    return EMPTY;
  const matches = (span) => {
    if (hashes.has(span.hash) && (request.within === undefined || span.session === request.within))
      return true;
    if (typeof span.session === "string" && sessions.has(span.session))
      return true;
    if (predicate === undefined || typeof span.text !== "string")
      return false;
    return span.kind === "jot" && predicate(span.text);
  };
  const scopes = request.scope === null ? access.scopes() : [request.scope];
  const files = [];
  let struck = 0;
  let ledgered = 0;
  let touchedClaim = false;
  let recovered = 0;
  let failed = false;
  let observed = false;
  for (const scope of scopes) {
    if (!existsSync(access.scopeDir(scope)))
      continue;
    const targets = [
      ...TEXT_STREAMS.map((kind) => access.streamPath(scope, kind)),
      access.path(scope, "quarantine.jsonl"),
      ...access.claimFiles(scope)
    ];
    for (const file of targets) {
      const back = access.mutate("strike", () => foldAside(file));
      if (back.ok)
        recovered += back.value;
      else if (back.reason === "OBSERVER")
        observed = true;
      else
        failed = true;
    }
    const doomed = new Set;
    const capturesOf = new Map;
    const doomedSpans = [];
    for (const file of targets) {
      for (const span of [...access.readLines(file), ...access.readLines(`${file}.striking`)]) {
        if (typeof span.session === "string" && typeof span.at === "number") {
          const set = capturesOf.get(span.session) ?? new Set;
          set.add(span.at);
          capturesOf.set(span.session, set);
        }
        if (typeof span.hash === "string" && matches(span)) {
          doomed.add(span.hash);
          if (typeof span.session === "string" && typeof span.at === "number")
            doomedSpans.push({ session: span.session, at: span.at });
        }
      }
    }
    if (doomed.size === 0)
      continue;
    const windows = [];
    if (by === "owner") {
      const seen = new Set;
      for (const d of doomedSpans) {
        const k = `${d.session}\x00${String(d.at)}`;
        if (seen.has(k))
          continue;
        seen.add(k);
        const earlier = [...capturesOf.get(d.session) ?? []].filter((t) => t < d.at);
        windows.push({ session: d.session, from: earlier.length === 0 ? 0 : Math.max(...earlier), to: d.at });
      }
    }
    const ledger = access.mutate("strike", () => {
      access.ensureScope(scope);
      const file = access.path(scope, "consumed.jsonl");
      const held = new Set(access.readLines(file).map((l) => l.hash));
      const fresh = [...doomed].filter((h) => !held.has(h));
      if (fresh.length > 0) {
        const at = access.now();
        appendFileSync(file, `${fresh.map((hash) => JSON.stringify({ hash, at })).join(`
`)}
`, "utf8");
        if (by === "retention")
          access.trimLedger(file);
      }
      return fresh.length;
    });
    if (!ledger.ok) {
      if (ledger.reason === "OBSERVER")
        observed = true;
      else
        failed = true;
      continue;
    }
    ledgered += ledger.value;
    let scopeStruck = 0;
    let scopeFiles = 0;
    for (const file of targets) {
      const outcome = access.mutate("strike", () => rewrite(access, file, matches));
      if (!outcome.ok) {
        if (outcome.reason === "OBSERVER")
          observed = true;
        else
          failed = true;
        continue;
      }
      if (outcome.value === 0)
        continue;
      struck += outcome.value;
      scopeStruck += outcome.value;
      scopeFiles += 1;
      files.push({ file: relName(access, scope, file), struck: outcome.value });
      if (file.includes(`${sep}claims${sep}`))
        touchedClaim = true;
    }
    access.mutate("strike", () => {
      access.ensureScope(scope);
      appendFileSync(access.path(scope, "strikes.jsonl"), `${JSON.stringify({
        at: access.now(),
        day: access.day(),
        by,
        files: scopeFiles,
        struck: scopeStruck,
        ledgered: ledger.value,
        ...windows.length === 0 ? {} : { windows }
      })}
`, "utf8");
    });
  }
  const reason = observed ? "OBSERVER" : failed ? "IO_FAILED" : struck > 0 || ledgered > 0 ? "STRUCK" : recovered > 0 ? "RECOVERED" : "NOTHING";
  if (reason !== "NOTHING") {
    access.emit("remember.span.struck", undefined, {
      by,
      reason,
      struck,
      files: files.length,
      scopes: scopes.length,
      ledgered,
      touchedClaim,
      recovered
    });
  }
  return { reason, struck, files, scopes: scopes.length, ledgered, touchedClaim, recovered };
}
var sep = "/";
function relName(access, scope, file) {
  const dir = access.scopeDir(scope);
  const rel = file.startsWith(dir) ? file.slice(dir.length + 1) : basename(file);
  return `${basename(dir)}/${rel}`;
}
function foldAside(file) {
  const aside = `${file}.striking`;
  if (!existsSync(aside))
    return 0;
  const held = new Set;
  for (const line of lines(file)) {
    const span = parse(line);
    if (span !== null)
      held.add(span.hash);
  }
  const back = [];
  for (const line of lines(aside)) {
    const span = parse(line);
    if (span !== null) {
      if (held.has(span.hash))
        continue;
      held.add(span.hash);
    }
    back.push(line);
  }
  if (back.length > 0)
    appendDurably(file, `${back.join(`
`)}
`);
  rmSync(aside, { force: true });
  return back.length;
}
function appendDurably(file, text) {
  const fd = openSync(file, "a");
  try {
    writeSync(fd, text);
    fsyncSync(fd);
  } finally {
    closeSync(fd);
  }
}
function rewrite(access, file, matches) {
  const aside = `${file}.striking`;
  foldAside(file);
  if (!existsSync(file))
    return 0;
  const hits = lines(file).filter((line) => {
    const span = parse(line);
    return span !== null && matches(span);
  }).length;
  if (hits === 0)
    return 0;
  renameSync(file, aside);
  const keep = [];
  const seen = new Set;
  let struck = 0;
  for (const line of lines(aside)) {
    const span = parse(line);
    if (span === null) {
      keep.push(line);
      continue;
    }
    if (matches(span)) {
      struck += 1;
      continue;
    }
    if (seen.has(span.hash))
      continue;
    seen.add(span.hash);
    keep.push(line);
  }
  if (keep.length > 0)
    appendDurably(file, `${keep.join(`
`)}
`);
  rmSync(aside, { force: true });
  return struck;
}
function lines(file) {
  if (!existsSync(file))
    return [];
  try {
    return readFileSync(file, "utf8").split(`
`).filter((l) => l.trim().length > 0);
  } catch {
    return [];
  }
}
function parse(line) {
  try {
    const span = JSON.parse(line);
    return typeof span.hash === "string" && typeof span.text === "string" ? span : null;
  } catch {
    return null;
  }
}

// src/core/remember/write-up-seam.ts
import { appendFileSync as appendFileSync2, existsSync as existsSync2 } from "fs";
var WRITE_UP_BY = ["next-session", "owner", "api"];
var GRANTS2 = new WeakMap;
function grantWriteUp(buffer, access) {
  GRANTS2.set(buffer, access);
}
function textFiles(access, scope) {
  const kinds = ["conversation", "jot", "assistant"];
  return [
    ...kinds.map((kind) => access.streamPath(scope, kind)),
    access.path(scope, "quarantine.jsonl"),
    ...access.claimFiles(scope)
  ];
}
function recordWriteUp(buffer, input) {
  const access = GRANTS2.get(buffer);
  if (access === undefined)
    throw new Error("WRITE_UP_UNGRANTED");
  if (access.observer) {
    access.mutate("writeup", () => {
      return;
    });
    return "OBSERVER";
  }
  if (!WRITE_UP_BY.includes(input.by))
    return "BAD_BY";
  if (!access.scopes().includes(input.scope) || !existsSync2(access.scopeDir(input.scope))) {
    return "UNKNOWN_SCOPE";
  }
  const holds = textFiles(access, input.scope).some((file) => access.readLines(file).some((s) => s.session === input.session && typeof s.text === "string"));
  if (!holds)
    return "NO_TEXT";
  const record = { session: input.session, at: access.now(), by: input.by };
  const out = access.mutate("writeup", () => {
    appendFileSync2(access.path(input.scope, "writeups.jsonl"), `${JSON.stringify(record)}
`, "utf8");
  });
  if (!out.ok)
    return out.reason === "OBSERVER" ? "OBSERVER" : "IO_FAILED";
  access.emit("remember.writeup", input.session, { by: input.by });
  return "RECORDED";
}

// src/core/remember/spans.ts
var PROMPT_MARK_ROTATE_BYTES = 1024 * 1024;
var EVENT_RING = 500;
function promptMarksSinceIn(dir) {
  const file = join(dir, "spans", "prompt-marks-since.json");
  if (!existsSync3(file))
    return null;
  try {
    const v = JSON.parse(readFileSync2(file, "utf8")).since;
    return typeof v === "number" && Number.isFinite(v) ? v : 0;
  } catch {
    return 0;
  }
}

class SpanBuffer {
  dir;
  root;
  observer;
  minClaimBytes;
  staleClaimMs;
  crashStaleMs;
  consumedLedgerMax;
  maxSpanFailures;
  nowFn;
  dayFn;
  onEvent;
  redactFn;
  ring = [];
  constructor(opts = {}) {
    this.dir = chosenDir(opts);
    this.root = join(this.dir, "spans");
    this.observer = isObserver(opts);
    this.minClaimBytes = opts.minClaimBytes ?? TUNABLES2.MIN_CLAIM_BYTES;
    this.staleClaimMs = opts.staleClaimMs ?? TUNABLES2.STALE_CLAIM_MS;
    this.crashStaleMs = opts.crashStaleMs ?? TUNABLES2.CRASH_STALE_MS;
    this.consumedLedgerMax = opts.consumedLedgerMax ?? TUNABLES2.CONSUMED_LEDGER_MAX;
    this.maxSpanFailures = opts.maxSpanFailures ?? TUNABLES2.MAX_SPAN_FAILURES;
    this.nowFn = opts.now ?? (() => Date.now());
    this.dayFn = opts.day ?? (() => 0);
    this.onEvent = opts.onEvent;
    this.redactFn = opts.redact;
    const access = {
      observer: this.observer,
      scopes: () => this.scopes(),
      scopeDir: (scope) => this.scopeDir(scope),
      path: (scope, name) => this.path(scope, name),
      claimFiles: (scope) => this.claimFiles(scope),
      streamPath: (scope, kind) => this.streamPath(scope, kind),
      ensureScope: (scope) => this.ensureScope(scope),
      readLines: (file) => this.readLines(file),
      mutate: (site, fn) => this.mutate(site, fn),
      emit: (name, ref, data) => this.emit(name, ref, data),
      now: () => this.nowFn(),
      day: () => this.dayFn(),
      trimLedger: (file) => this.trimLedger(file)
    };
    grantSpanStrike(this, access);
    const { ensureScope: _ensure, day: _day, trimLedger: _trim, ...writeUpAccess } = access;
    grantWriteUp(this, writeUpAccess);
  }
  now() {
    return this.nowFn();
  }
  day() {
    return this.dayFn();
  }
  mutate(site, fn) {
    if (this.observer) {
      this.emit("remember.observer.standdown", undefined, { site });
      return { ok: false, reason: "OBSERVER", code: "OBSERVER" };
    }
    try {
      return { ok: true, value: fn() };
    } catch (err) {
      const code = errCode(err);
      this.emit("remember.write.failed", undefined, { site, code });
      return { ok: false, reason: "IO_FAILED", code };
    }
  }
  emit(name, ref, data) {
    const event = { at: this.nowFn(), name };
    if (ref !== undefined)
      event.ref = ref;
    if (data !== undefined)
      event.data = data;
    this.ring.push(event);
    if (this.ring.length > EVENT_RING)
      this.ring.shift();
    this.onEvent?.(event);
  }
  events(name) {
    return this.ring.filter((e) => name === undefined || e.name === name).map((e) => ({ ...e }));
  }
  redact(text, kind) {
    if (this.redactFn === undefined)
      return text;
    const out = this.redactFn(text);
    if (out.findings.length > 0) {
      const data = { kind };
      for (const f of out.findings)
        data[f.family] = f.count;
      this.emit("remember.span.redacted", undefined, data);
    }
    return out.redacted;
  }
  redactedText(text) {
    return this.redactFn === undefined ? text : this.redactFn(text).redacted;
  }
  capture(input) {
    try {
      return this.captureInner(input);
    } catch (err) {
      const code = errCode(err);
      this.emit("remember.capture.failed", undefined, { code });
      return {
        captured: false,
        reason: "IO_FAILED",
        spans: [],
        deduped: 0,
        excluded: 0,
        cursorBefore: 0,
        cursorAfter: 0
      };
    }
  }
  captureInner(input) {
    const cursorBefore = this.cursor(input.scope, input.session);
    const empty = (reason, cursorAfter = cursorBefore) => ({
      captured: false,
      reason,
      spans: [],
      deduped: 0,
      excluded: 0,
      cursorBefore,
      cursorAfter
    });
    if (this.observer) {
      this.emit("remember.observer.standdown", undefined, { site: "capture" });
      return empty("OBSERVER");
    }
    const slice = input.turns.slice(cursorBefore);
    if (slice.length === 0)
      return empty("NOTHING_NEW");
    const kept = slice.filter((t) => enters(t));
    const excluded = slice.length - kept.length;
    if (kept.length === 0) {
      const advanced = this.mutate("capture", () => this.writeCursor(input.scope, input.session, input.turns.length));
      const out = empty(advanced.ok ? "ALL_EXCLUDED" : "IO_FAILED", advanced.ok ? input.turns.length : cursorBefore);
      out.excluded = excluded;
      return out;
    }
    const at = this.nowFn();
    const day = this.dayFn();
    const drafts = [];
    for (const kind of ["conversation", "assistant"]) {
      const text = this.redact(kept.filter((t) => kind === "assistant" ? t.role === "assistant" : t.role !== "assistant").map((t) => t.text).join(`

`), kind);
      if (text.trim().length === 0)
        continue;
      drafts.push({
        hash: hashText(text),
        session: input.session,
        scope: input.scope,
        kind,
        text,
        at,
        day,
        from: cursorBefore,
        to: input.turns.length
      });
    }
    const seen = this.seenHashes(input.scope);
    const fresh = drafts.filter((s) => !seen.has(s.hash));
    const deduped = drafts.length - fresh.length;
    const written = this.mutate("capture", () => {
      this.ensureScope(input.scope);
      for (const span of fresh) {
        appendFileSync3(this.streamPath(span.scope, span.kind), `${JSON.stringify(span)}
`, "utf8");
      }
      this.writeCursor(input.scope, input.session, input.turns.length);
      return fresh;
    });
    if (!written.ok) {
      const out = empty("IO_FAILED");
      out.excluded = excluded;
      out.deduped = deduped;
      return out;
    }
    for (const span of fresh) {
      this.emit("remember.span.appended", span.hash, {
        session: span.session,
        kind: span.kind,
        bytes: span.text.length,
        day: span.day
      });
    }
    if (deduped > 0) {
      this.emit("remember.span.deduped", undefined, { scope: keyFor(input.scope), count: deduped });
    }
    this.claimNotedTurn(input.scope, input.session, cursorBefore, fresh, typedAfterReply(kept));
    return {
      captured: fresh.length > 0,
      reason: fresh.length > 0 ? "APPENDED" : "DEDUPED",
      spans: fresh,
      deduped,
      excluded,
      cursorBefore,
      cursorAfter: input.turns.length
    };
  }
  claimNotedTurn(scope, session, from, fresh, later) {
    try {
      const turn = fresh.filter((s) => s.kind === "conversation");
      if (turn.length === 0)
        return;
      const notes = new Set(this.readSpans(this.streamPath(scope, "jot")).filter((s) => s.session === session && s.from === from).map((s) => s.hash));
      if (notes.size === 0)
        return;
      const marks = this.coverage(scope);
      const note = marks.filter((m) => m.own === true && m.session === session && typeof m.spanHash === "string" && notes.has(m.spanHash)).sort((a, b) => (a.at ?? 0) - (b.at ?? 0))[0];
      if (note === undefined || typeof note.proposalId !== "string")
        return;
      if (later) {
        this.emit("remember.coverage.turn.skipped", note.proposalId, { reason: "more-than-one-turn" });
        return;
      }
      const covered = new Set(marks.map((m) => m.spanHash));
      const at = this.nowFn();
      const proposalId = note.proposalId;
      const taken = turn.filter((s) => !covered.has(s.hash)).map((s) => ({ spanHash: s.hash, proposalId, session, at, own: false }));
      if (taken.length === 0)
        return;
      const out = this.mutate("coverage", () => {
        appendFileSync3(this.path(scope, "coverage.jsonl"), `${taken.map((m) => JSON.stringify(m)).join(`
`)}
`, "utf8");
      });
      if (out.ok)
        this.emit("remember.coverage.claimed", proposalId, { spans: taken.length, withheld: 0, turn: true });
    } catch (err) {
      this.emit("remember.coverage.turn.failed", undefined, { code: errCode(err) });
    }
  }
  jot(input) {
    const cursorBefore = this.cursor(input.scope, input.session);
    const base = {
      captured: false,
      reason: "APPENDED",
      spans: [],
      deduped: 0,
      excluded: 0,
      cursorBefore,
      cursorAfter: cursorBefore
    };
    if (this.observer) {
      this.emit("remember.observer.standdown", undefined, { site: "jot" });
      return { ...base, reason: "OBSERVER" };
    }
    if (input.text.trim().length === 0)
      return { ...base, reason: "NOTHING_NEW" };
    let text;
    try {
      text = this.redact(input.text, "jot");
    } catch (err) {
      this.emit("remember.capture.failed", undefined, { code: errCode(err), site: "jot" });
      return { ...base, reason: "IO_FAILED" };
    }
    const span = {
      hash: hashText(text),
      session: input.session,
      scope: input.scope,
      kind: "jot",
      text,
      at: this.nowFn(),
      day: this.dayFn(),
      from: cursorBefore,
      to: cursorBefore
    };
    if (this.seenHashes(input.scope).has(span.hash)) {
      this.emit("remember.span.deduped", span.hash, { scope: keyFor(input.scope), count: 1 });
      const held = this.spans(input.scope).some((s) => s.kind === "jot" && s.hash === span.hash && s.session === input.session) && !this.coveredHashes(input.scope).has(span.hash);
      return { ...base, reason: "DEDUPED", deduped: 1, ...held ? { heldLine: span.hash } : {} };
    }
    const written = this.mutate("jot", () => {
      this.ensureScope(span.scope);
      appendFileSync3(this.streamPath(span.scope, "jot"), `${JSON.stringify(span)}
`, "utf8");
    });
    if (!written.ok)
      return { ...base, reason: "IO_FAILED" };
    this.emit("remember.span.appended", span.hash, {
      session: span.session,
      kind: "jot",
      bytes: span.text.length,
      day: span.day
    });
    return { ...base, captured: true, reason: "APPENDED", spans: [span] };
  }
  boundary(input) {
    const record = {
      session: input.session,
      scope: input.scope,
      kind: input.kind,
      at: this.nowFn(),
      day: this.dayFn(),
      askRaised: !this.observer
    };
    const written = this.mutate("boundary", () => {
      this.ensureScope(input.scope);
      appendFileSync3(this.path(input.scope, "boundaries.jsonl"), `${JSON.stringify(record)}
`, "utf8");
    });
    if (written.ok) {
      this.emit("remember.boundary", input.session, { kind: input.kind, ask: record.askRaised });
    }
    return record;
  }
  markPrompt(input) {
    const mark = { session: input.session, key: input.key, from: input.from, at: this.nowFn(), ...input.repeat === true ? { repeat: true } : {}, ...input.pause === undefined ? {} : { pause: input.pause } };
    const written = this.mutate("mark", () => {
      this.ensureScope(input.scope);
      const file = this.path(input.scope, "prompts.jsonl");
      if (existsSync3(file) && statSync(file).size > PROMPT_MARK_ROTATE_BYTES) {
        renameSync2(file, this.path(input.scope, "prompts.old.jsonl"));
      }
      appendFileSync3(file, `${JSON.stringify(mark)}
`, "utf8");
      this.ensurePromptMarksSince();
    });
    return written.ok;
  }
  promptMarks(scope, session) {
    return this.readPromptMarks(scope, session);
  }
  allPromptMarks(scope) {
    const out = new Map;
    for (const m of this.readPromptMarks(scope)) {
      const list = out.get(m.session) ?? [];
      list.push(m);
      out.set(m.session, list);
    }
    return out;
  }
  readPromptMarks(scope, session) {
    const out = [];
    for (const name of ["prompts.jsonl", "prompts.old.jsonl"]) {
      let raw;
      try {
        raw = readFileSync2(this.path(scope, name), "utf8");
      } catch (err) {
        if (errCode(err) === "ENOENT")
          continue;
        throw err;
      }
      for (const line of raw.split(`
`)) {
        if (line.trim().length === 0)
          continue;
        try {
          const m = JSON.parse(line);
          if (m !== null && typeof m === "object" && typeof m.session === "string" && (session === undefined || m.session === session) && typeof m.key === "string" && typeof m.from === "number")
            out.push(m);
        } catch {}
      }
    }
    const seen = new Set;
    return out.filter((m) => {
      const k = `${m.session}|${m.at}|${m.from}|${m.key}`;
      if (seen.has(k))
        return false;
      seen.add(k);
      return true;
    }).sort((a, b) => a.at - b.at || a.from - b.from);
  }
  promptMarksSince() {
    return promptMarksSinceIn(this.dir);
  }
  beginPromptMarks() {
    if (existsSync3(join(this.root, "prompt-marks-since.json")))
      return;
    this.mutate("mark", () => this.ensurePromptMarksSince());
  }
  ensurePromptMarksSince() {
    const file = join(this.root, "prompt-marks-since.json");
    if (existsSync3(file))
      return;
    mkdirSync(this.root, { recursive: true });
    try {
      writeFileSync(file, `${JSON.stringify({ since: this.nowFn() })}
`, { encoding: "utf8", flag: "wx" });
    } catch (err) {
      if (errCode(err) !== "EEXIST")
        throw err;
    }
  }
  cursor(scope, session) {
    const file = join(this.root, "cursors", `${keyFor(scope)}.${keyFor(session)}.json`);
    if (!existsSync3(file))
      return 0;
    try {
      const parsed = JSON.parse(readFileSync2(file, "utf8"));
      const value = parsed.turns;
      return typeof value === "number" && Number.isFinite(value) && value >= 0 ? value : 0;
    } catch {
      this.emit("remember.cursor.unreadable", undefined, {
        scope: keyFor(scope),
        session: keyFor(session)
      });
      return 0;
    }
  }
  spans(scope) {
    return [
      ...this.readSpans(this.streamPath(scope, "conversation")),
      ...this.readSpans(this.streamPath(scope, "jot"))
    ].sort((a, b) => a.at - b.at);
  }
  assistantSpans(scope) {
    return this.readSpans(this.streamPath(scope, "assistant"));
  }
  boundaries(scope) {
    return this.readLines(this.path(scope, "boundaries.jsonl"));
  }
  claimedSpans(scope) {
    return this.claimFiles(scope).flatMap((file) => this.readSpans(file));
  }
  struckWindows(scope) {
    const out = [];
    for (const r of this.readLines(this.path(scope, "strikes.jsonl"))) {
      if (r.by !== "owner" || !Array.isArray(r.windows))
        continue;
      for (const w of r.windows) {
        if (typeof w?.session === "string" && typeof w.from === "number" && typeof w.to === "number")
          out.push({ session: w.session, from: w.from, to: w.to });
      }
    }
    return out;
  }
  writeUps(scope) {
    return this.readLines(this.path(scope, "writeups.jsonl")).filter((r) => typeof r.session === "string" && typeof r.at === "number");
  }
  crashedSessions(scope, opts = {}) {
    const staleMs = opts.staleMs ?? this.crashStaleMs;
    const now = this.nowFn();
    const lastAt = new Map;
    const endedNormally = new Set;
    for (const b of this.boundaries(scope)) {
      if (typeof b.session !== "string")
        continue;
      const at = typeof b.at === "number" ? b.at : 0;
      lastAt.set(b.session, Math.max(lastAt.get(b.session) ?? 0, at));
      if (b.kind === "session-end")
        endedNormally.add(b.session);
    }
    const crashed = new Set;
    for (const [session, at] of lastAt) {
      if (endedNormally.has(session))
        continue;
      if (now - at >= staleMs)
        crashed.add(session);
    }
    return crashed;
  }
  crashedPending(scope, opts = {}) {
    const sessions = this.crashedSessions(scope, opts);
    if (sessions.size === 0)
      return { sessions, spans: 0, uncovered: 0 };
    const covered = this.coveredHashes(scope);
    const seen = new Set;
    let spans = 0;
    let uncovered = 0;
    const consider = (span) => {
      if (!sessions.has(span.session))
        return;
      if (seen.has(span.hash))
        return;
      seen.add(span.hash);
      spans += 1;
      if (!covered.has(span.hash))
        uncovered += 1;
    };
    for (const span of this.spans(scope))
      consider(span);
    for (const file of this.claimFiles(scope)) {
      for (const span of this.readSpans(file))
        consider(span);
    }
    return { sessions, spans, uncovered };
  }
  coverage(scope) {
    return this.readLines(this.path(scope, "coverage.jsonl"));
  }
  coveredHashes(scope) {
    return new Set(this.coverage(scope).map((c) => c.spanHash));
  }
  withheldHashes(scope) {
    return new Set(this.coverage(scope).filter((c) => c.own).map((c) => c.spanHash));
  }
  seenHashes(scope) {
    const seen = new Set;
    for (const s of this.spans(scope))
      seen.add(s.hash);
    for (const s of this.assistantSpans(scope))
      seen.add(s.hash);
    for (const file of this.claimFiles(scope)) {
      for (const s of this.readSpans(file))
        seen.add(s.hash);
    }
    for (const line of this.readLines(this.path(scope, "consumed.jsonl"))) {
      seen.add(line.hash);
    }
    return seen;
  }
  scopes() {
    const legend = this.legend();
    return [...legend.values()].sort();
  }
  coverageReport(scope) {
    const spans = this.spans(scope);
    const covered = this.coveredHashes(scope);
    const bounds = this.boundaries(scope);
    const last = bounds.length > 0 ? Math.max(...bounds.map((b) => b.at)) : null;
    const tail = last === null ? spans : spans.filter((s) => s.at > last);
    const report = {
      scope,
      spans: spans.length,
      covered: spans.filter((s) => covered.has(s.hash)).length,
      uncovered: spans.filter((s) => !covered.has(s.hash)).length,
      unaskableSpans: tail.length,
      unaskableBytes: tail.reduce((n, s) => n + s.text.length, 0),
      lastBoundaryAt: last,
      quarantined: this.quarantined(scope).length
    };
    this.emit("remember.coverage.measured", keyFor(scope), {
      spans: report.spans,
      covered: report.covered,
      uncovered: report.uncovered,
      unaskableSpans: report.unaskableSpans,
      unaskableBytes: report.unaskableBytes,
      quarantined: report.quarantined
    });
    return report;
  }
  failureCounts(scope) {
    const days = new Map;
    for (const line of this.readLines(this.path(scope, "failures.jsonl"))) {
      if (typeof line.hash !== "string")
        continue;
      const set = days.get(line.hash) ?? new Set;
      set.add(typeof line.day === "number" ? line.day : -1 - set.size);
      days.set(line.hash, set);
    }
    return new Map([...days.entries()].map(([hash, set]) => [hash, set.size]));
  }
  quarantined(scope) {
    return this.readSpans(this.path(scope, "quarantine.jsonl"));
  }
  noteFailures(scope, spans, code) {
    if (spans.length === 0)
      return { retry: [], quarantined: [] };
    const counts = this.failureCounts(scope);
    const day = this.dayFn();
    const failedToday = new Set(this.readLines(this.path(scope, "failures.jsonl")).filter((l) => typeof l.hash === "string" && l.day === day).map((l) => l.hash));
    const at = this.nowFn();
    const retry = [];
    const quarantined = [];
    for (const span of spans) {
      const n = (counts.get(span.hash) ?? 0) + (failedToday.has(span.hash) ? 0 : 1);
      counts.set(span.hash, n);
      if (n >= this.maxSpanFailures)
        quarantined.push(span);
      else
        retry.push(span);
    }
    const out = this.mutate("failure", () => {
      this.ensureScope(scope);
      const file = this.path(scope, "failures.jsonl");
      const lines2 = spans.map((s) => JSON.stringify({ hash: s.hash, at, day, code }));
      appendFileSync3(file, `${lines2.join(`
`)}
`, "utf8");
      this.trimLedger(file);
      if (quarantined.length > 0) {
        appendFileSync3(this.path(scope, "quarantine.jsonl"), `${quarantined.map((s) => JSON.stringify(s)).join(`
`)}
`, "utf8");
      }
    });
    if (!out.ok)
      return { retry: [...spans], quarantined: [] };
    if (quarantined.length > 0) {
      this.emit("remember.span.quarantined", undefined, {
        scope: keyFor(scope),
        spans: quarantined.length,
        code
      });
    }
    return { retry, quarantined };
  }
  claim(scope, opts = {}) {
    if (this.observer) {
      this.emit("remember.observer.standdown", undefined, { site: "claim" });
      return { claimed: false, reason: "OBSERVER", bytes: 0 };
    }
    const minBytes = opts.minBytes ?? this.minClaimBytes;
    const staleMs = opts.staleClaimMs ?? this.staleClaimMs;
    const id = `clm_${randomBytes(6).toString("hex")}`;
    const claimPath = join(this.claimsDir(scope), `${id}.jsonl`);
    const staged = this.mutate("claim", () => {
      this.ensureScope(scope);
      mkdirSync(this.claimsDir(scope), { recursive: true });
      const live = this.streamPath(scope, "conversation");
      const jots = this.streamPath(scope, "jot");
      let any = false;
      if (existsSync3(live)) {
        renameSync2(live, claimPath);
        any = true;
      }
      if (existsSync3(jots)) {
        const aside = join(this.claimsDir(scope), `${id}.jots.jsonl`);
        renameSync2(jots, aside);
        appendFileSync3(claimPath, readFileSync2(aside, "utf8"), "utf8");
        rmSync2(aside, { force: true });
        any = true;
      }
      return any;
    });
    if (!staged.ok) {
      return { claimed: false, reason: staged.reason === "OBSERVER" ? "OBSERVER" : "IO_FAILED", bytes: 0 };
    }
    const merged = this.mergeOrphans(scope, claimPath, id, staleMs);
    const spans = this.readSpans(claimPath);
    const bytes = spans.reduce((n, s) => n + s.text.length, 0);
    const claim = { id, scope, path: claimPath, spans, bytes, mergedOrphans: merged };
    if (spans.length === 0) {
      rmSync2(claimPath, { force: true });
      return { claimed: false, reason: "EMPTY", bytes: 0 };
    }
    if (bytes < minBytes) {
      this.restore(claim);
      this.emit("remember.claim.refused", id, { reason: "BELOW_MIN_CLAIM", bytes, minBytes });
      return { claimed: false, reason: "BELOW_MIN_CLAIM", bytes };
    }
    this.emit("remember.claim", id, {
      scope: keyFor(scope),
      spans: spans.length,
      bytes,
      mergedOrphans: merged.length
    });
    return { claimed: true, claim };
  }
  consume(claim, opts = {}) {
    const skip = new Set((opts.except ?? []).map((s) => s.hash));
    const kept = claim.spans.filter((s) => !skip.has(s.hash));
    const out = this.mutate("consume", () => {
      this.ensureScope(claim.scope);
      if (kept.length > 0) {
        const file = this.path(claim.scope, "consumed.jsonl");
        const lines2 = kept.map((s) => JSON.stringify({ hash: s.hash, at: s.at }));
        appendFileSync3(file, `${lines2.join(`
`)}
`, "utf8");
        this.trimLedger(file);
      }
      rmSync2(claim.path, { force: true });
    });
    if (!out.ok) {
      return { consumed: false, reason: out.reason === "OBSERVER" ? "OBSERVER" : "IO_FAILED" };
    }
    this.emit("remember.claim.consumed", claim.id, {
      spans: kept.length,
      excepted: claim.spans.length - kept.length,
      bytes: kept.reduce((n, s) => n + s.text.length, 0)
    });
    return { consumed: true, reason: "CONSUMED" };
  }
  restore(claim, only) {
    const wanted = only ?? claim.spans;
    const out = this.mutate("restore", () => {
      this.ensureScope(claim.scope);
      const held = this.seenHashesExcludingClaim(claim);
      const back = wanted.filter((s) => !held.has(s.hash));
      for (const span of back) {
        appendFileSync3(this.streamPath(claim.scope, span.kind === "jot" ? "jot" : "conversation"), `${JSON.stringify(span)}
`, "utf8");
      }
      return back.length;
    });
    if (!out.ok) {
      this.emit("remember.claim.restore.failed", claim.id, { spans: wanted.length });
      return { restored: false, reason: out.reason === "OBSERVER" ? "OBSERVER" : "IO_FAILED", spans: 0 };
    }
    if (only === undefined)
      rmSync2(claim.path, { force: true });
    this.emit("remember.claim.restored", claim.id, { spans: out.value, partial: only !== undefined });
    return { restored: true, reason: "RESTORED", spans: out.value };
  }
  async arc(claim, work, commit) {
    let value;
    try {
      value = await work(claim.spans);
      await commit(value);
    } catch (err) {
      const code = errCode(err);
      const restored = this.restore(claim);
      this.emit("remember.arc.failed", claim.id, { code, restored: restored.restored });
      return {
        ok: false,
        reason: restored.restored ? "RESTORED" : "RESTORE_FAILED",
        code
      };
    }
    this.consume(claim);
    this.emit("remember.arc.done", claim.id, { spans: claim.spans.length });
    return { ok: true, value };
  }
  claimCoverage(input) {
    if (this.observer) {
      this.emit("remember.observer.standdown", undefined, { site: "coverage" });
      return [];
    }
    const covered = this.coveredHashes(input.scope);
    const at = this.nowFn();
    const live = this.spans(input.scope).filter((s) => s.session === input.session && !covered.has(s.hash));
    let taken = live;
    if (input.ownTurn === true) {
      const own = live.find((s) => s.kind === "jot" && s.hash === input.ownSpanHash);
      taken = own === undefined ? [] : live.filter((s) => s === own || s.kind === "conversation" && s.from === own.from);
    }
    const marks = taken.map((s) => ({
      spanHash: s.hash,
      proposalId: input.proposalId,
      session: input.session,
      at,
      own: input.ownSpanHash !== undefined && input.ownSpanHash !== null && s.hash === input.ownSpanHash
    }));
    if (marks.length === 0)
      return [];
    const out = this.mutate("coverage", () => {
      this.ensureScope(input.scope);
      appendFileSync3(this.path(input.scope, "coverage.jsonl"), `${marks.map((m) => JSON.stringify(m)).join(`
`)}
`, "utf8");
    });
    if (!out.ok)
      return [];
    this.emit("remember.coverage.claimed", input.proposalId, {
      spans: marks.length,
      withheld: marks.filter((m) => m.own).length
    });
    return marks;
  }
  recordProposal(scope, record) {
    const out = this.mutate("proposal", () => {
      this.ensureScope(scope);
      appendFileSync3(this.path(scope, "proposals.jsonl"), `${JSON.stringify(record)}
`, "utf8");
    });
    return out.ok;
  }
  proposalLedgerWritable(scope) {
    const out = this.mutate("proposal", () => {
      this.ensureScope(scope);
      appendFileSync3(this.path(scope, "proposals.jsonl"), "", "utf8");
    });
    return out.ok;
  }
  proposalRecords(scope) {
    return this.readLines(this.path(scope, "proposals.jsonl"));
  }
  scopeDir(scope) {
    return join(this.root, keyFor(scope));
  }
  path(scope, name) {
    return join(this.scopeDir(scope), name);
  }
  streamPath(scope, kind) {
    const name = kind === "assistant" ? "assistant.jsonl" : kind === "jot" ? "jots.jsonl" : "buffer.jsonl";
    return this.path(scope, name);
  }
  claimsDir(scope) {
    return this.path(scope, "claims");
  }
  claimFiles(scope) {
    const dir = join(this.scopeDir(scope), "claims");
    if (!existsSync3(dir))
      return [];
    return readdirSync(dir).filter((f) => f.endsWith(".jsonl")).map((f) => join(dir, f)).sort();
  }
  ensureScope(scope) {
    const dir = this.scopeDir(scope);
    if (existsSync3(dir))
      return;
    mkdirSync(dir, { recursive: true });
    mkdirSync(join(this.root, "cursors"), { recursive: true });
    const legend = this.legend();
    legend.set(keyFor(scope), scope);
    const file = join(this.root, "scopes.json");
    const tmp = `${file}.${process.pid}.tmp`;
    writeFileSync(tmp, JSON.stringify(Object.fromEntries(legend), null, 2), "utf8");
    renameSync2(tmp, file);
  }
  legend() {
    const file = join(this.root, "scopes.json");
    if (!existsSync3(file))
      return new Map;
    try {
      const parsed = JSON.parse(readFileSync2(file, "utf8"));
      return new Map(Object.entries(parsed));
    } catch {
      this.emit("remember.legend.unreadable", undefined, {});
      return new Map;
    }
  }
  writeCursor(scope, session, turns) {
    const dir = join(this.root, "cursors");
    mkdirSync(dir, { recursive: true });
    const file = join(dir, `${keyFor(scope)}.${keyFor(session)}.json`);
    const tmp = `${file}.${process.pid}.${randomBytes(3).toString("hex")}.tmp`;
    writeFileSync(tmp, JSON.stringify({ scope, session, turns }), "utf8");
    renameSync2(tmp, file);
  }
  mergeOrphans(scope, claimPath, id, staleMs) {
    const merged = [];
    const now = this.nowFn();
    const held = new Set(this.readSpans(claimPath).map((s) => s.hash));
    for (const line of this.readLines(this.path(scope, "consumed.jsonl"))) {
      held.add(line.hash);
    }
    for (const file of this.claimFiles(scope)) {
      if (file === claimPath)
        continue;
      let age = Infinity;
      try {
        age = now - statSync(file).mtimeMs;
      } catch {
        continue;
      }
      if (age < staleMs)
        continue;
      const spans = this.readSpans(file).filter((s) => !held.has(s.hash));
      try {
        if (spans.length > 0) {
          appendFileSync3(claimPath, `${spans.map((s) => JSON.stringify(s)).join(`
`)}
`, "utf8");
          for (const s of spans)
            held.add(s.hash);
        }
        rmSync2(file, { force: true });
        merged.push(file);
        this.emit("remember.claim.orphan.merged", id, { spans: spans.length, ageMs: Math.round(age) });
      } catch (err) {
        this.emit("remember.claim.orphan.failed", id, { code: errCode(err) });
      }
    }
    return merged;
  }
  seenHashesExcludingClaim(claim) {
    const held = new Set;
    for (const s of this.spans(claim.scope))
      held.add(s.hash);
    for (const file of this.claimFiles(claim.scope)) {
      if (file === claim.path)
        continue;
      for (const s of this.readSpans(file))
        held.add(s.hash);
    }
    for (const line of this.readLines(this.path(claim.scope, "consumed.jsonl"))) {
      held.add(line.hash);
    }
    return held;
  }
  trimLedger(file) {
    const lines2 = readFileSync2(file, "utf8").split(`
`).filter((l) => l.length > 0);
    if (lines2.length <= this.consumedLedgerMax)
      return;
    const keep = lines2.slice(lines2.length - this.consumedLedgerMax);
    const tmp = `${file}.${process.pid}.tmp`;
    writeFileSync(tmp, `${keep.join(`
`)}
`, "utf8");
    renameSync2(tmp, file);
    this.emit("remember.ledger.trimmed", undefined, {
      ledger: basename2(file),
      dropped: lines2.length - keep.length,
      kept: keep.length
    });
  }
  readSpans(file) {
    return this.readLines(file).filter((s) => typeof s.hash === "string" && typeof s.text === "string");
  }
  readLines(file) {
    if (!existsSync3(file))
      return [];
    let raw = "";
    try {
      raw = readFileSync2(file, "utf8");
    } catch (err) {
      this.emit("remember.read.failed", undefined, { code: errCode(err) });
      return [];
    }
    const out = [];
    let corrupt = 0;
    for (const line of raw.split(`
`)) {
      if (line.trim().length === 0)
        continue;
      try {
        out.push(JSON.parse(line));
      } catch {
        corrupt += 1;
      }
    }
    if (corrupt > 0)
      this.emit("remember.line.corrupt", undefined, { count: corrupt });
    return out;
  }
}
function enters(turn) {
  const source = turn.source ?? "conversation";
  if (source === "foreign")
    return false;
  if (source === "ritual")
    return false;
  if (source === "dream" || carriesDreamMark(turn.text))
    return false;
  if (source === "plumbing")
    return false;
  return source === "conversation" || source === "injected";
}
function typedAfterReply(kept) {
  let replied = false;
  for (const t of kept) {
    if (t.role === "assistant")
      replied = true;
    else if (replied && (t.source ?? "conversation") === "conversation")
      return true;
  }
  return false;
}
var NEVER_VOUCHED = "never-vouched";
function promptKey(text) {
  const typed = text.replace(/<system-reminder\b[^>]*>[\s\S]*?<\/system-reminder[^>]*>/g, " ");
  return hashText(typed.replace(/\s+/g, " ").trim()).slice(0, 16);
}
function keyFor(value) {
  return hashText(value).slice(0, 12);
}
function errCode(err) {
  if (err !== null && typeof err === "object") {
    const code = err.code;
    if (typeof code === "string")
      return code;
    const name = err.name;
    if (typeof name === "string")
      return name;
  }
  return "UNKNOWN";
}

// src/core/remember/proposals.ts
import { randomBytes as randomBytes2 } from "crypto";
var KIND_SET = {
  self: true,
  person: true,
  entity: true,
  skill: true,
  place: true,
  fact: true
};
var AUTHOR_DIMENSIONS = ["relevance", "emotional", "predictive"];
var DRAFT_FIELDS = [
  "content",
  "kind",
  "title",
  "claimed",
  "salience",
  "feeling",
  "aliases",
  "updates",
  "how",
  "unresolved",
  "settlesWhen",
  "eventDate",
  "remind",
  "recurring"
];
var SETTLES_WHEN_CHARS = 160;
function cleanSettlesWhen(v) {
  const kept = cutPhrase(v, SETTLES_WHEN_CHARS);
  return kept.length === 0 ? null : kept;
}
function holdsUntilDate(phrase, today, zone) {
  const bare = phrase.trim().replace(/^(?:until|till|through|by)\s+/iu, "");
  return readLooseDate(bare, today, "ahead", zone)?.text ?? null;
}
function intake(raw, clean = (t) => t) {
  if (raw === null || typeof raw !== "object" || Array.isArray(raw)) {
    return { ok: false, reason: "NOT_AN_OBJECT", text: typeof raw === "string" ? raw : null, dropped: [] };
  }
  const rec = raw;
  const dropped = Object.keys(rec).filter((k) => !DRAFT_FIELDS.includes(k));
  const text = typeof rec["content"] === "string" ? rec["content"] : null;
  const bad = (reason) => ({ ok: false, reason, text, dropped });
  if (rec["content"] === undefined)
    return bad("CONTENT_MISSING");
  if (typeof rec["content"] !== "string")
    return bad("CONTENT_MISSING");
  if (rec["content"].trim().length === 0)
    return bad("CONTENT_EMPTY");
  if (rec["kind"] !== undefined) {
    if (typeof rec["kind"] !== "string" || !(rec["kind"] in KIND_SET))
      return bad("KIND_UNKNOWN");
  }
  if (rec["title"] !== undefined && typeof rec["title"] !== "string")
    return bad("TITLE_NOT_STRING");
  if (rec["claimed"] !== undefined && rec["claimed"] !== null) {
    if (typeof rec["claimed"] !== "number" || !Number.isFinite(rec["claimed"])) {
      return bad("CLAIMED_NOT_NUMERIC");
    }
    if (rec["claimed"] < 0 || rec["claimed"] > 1)
      return bad("CLAIMED_OUT_OF_RANGE");
  }
  if (rec["updates"] !== undefined && typeof rec["updates"] !== "string") {
    return bad("UPDATES_NOT_STRING");
  }
  if (rec["how"] !== undefined && rec["how"] !== null) {
    if (typeof rec["how"] !== "string" || !SETTLE_HOWS.includes(rec["how"]))
      return bad("HOW_UNKNOWN");
  }
  if (rec["salience"] !== undefined && rec["salience"] !== null) {
    const s = rec["salience"];
    if (typeof s !== "object" || Array.isArray(s))
      return bad("DIMENSION_OUT_OF_RANGE");
    for (const dim of AUTHOR_DIMENSIONS) {
      const v = s[dim];
      if (v === undefined)
        continue;
      if (typeof v !== "number" || !Number.isFinite(v) || v < 0 || v > 1) {
        return bad("DIMENSION_OUT_OF_RANGE");
      }
    }
  }
  if (rec["aliases"] !== undefined) {
    const a = rec["aliases"];
    if (!Array.isArray(a) || a.some((x) => typeof x !== "string" || x.trim().length === 0)) {
      return bad("ALIASES_NOT_STRINGS");
    }
  }
  if (rec["feeling"] !== undefined) {
    const f = rec["feeling"];
    if (f === null || typeof f !== "object")
      return bad("FEELING_MALFORMED");
    const g = f;
    if (typeof g["feeling"] !== "string" || typeof g["quote"] !== "string" || typeof g["subject"] !== "string" || g["feeling"].trim().length === 0) {
      return bad("FEELING_MALFORMED");
    }
  }
  let eventDate;
  if (rec["eventDate"] !== undefined && rec["eventDate"] !== null) {
    const v = rec["eventDate"];
    const read = typeof v === "string" ? parseCalendarDate(v) : null;
    if (read === null)
      return bad("EVENT_DATE_UNREADABLE");
    eventDate = read.text;
  }
  if (rec["remind"] !== undefined && rec["remind"] !== null) {
    if (rec["remind"] !== "plain" && rec["remind"] !== "quiet")
      return bad("REMIND_UNKNOWN");
  }
  let recurring;
  if (rec["recurring"] !== undefined && rec["recurring"] !== null) {
    if (!isRecurrence(rec["recurring"]))
      return bad("RECURRING_UNKNOWN");
    if (eventDate !== undefined && !isDay(eventDate))
      return bad("RECURRING_NEEDS_DAY");
    recurring = rec["recurring"];
  }
  const draft = { content: rec["content"] };
  if (eventDate !== undefined) {
    draft.eventDate = eventDate;
    draft.remind = rec["remind"] === "plain" ? "plain" : "quiet";
    if (recurring !== undefined)
      draft.recurring = recurring;
  } else {
    if (rec["remind"] !== undefined && rec["remind"] !== null)
      dropped.push("remind");
    if (recurring !== undefined)
      dropped.push("recurring");
  }
  if (rec["kind"] !== undefined)
    draft.kind = rec["kind"];
  if (typeof rec["title"] === "string")
    draft.title = rec["title"];
  if (rec["claimed"] !== undefined)
    draft.claimed = rec["claimed"];
  if (rec["salience"] !== undefined && typeof rec["salience"] === "object" && rec["salience"] !== null) {
    draft.salience = rec["salience"];
  }
  if (rec["feeling"] !== undefined)
    draft.feeling = rec["feeling"];
  if (rec["aliases"] !== undefined)
    draft.aliases = rec["aliases"];
  if (typeof rec["updates"] === "string")
    draft.updates = rec["updates"];
  if (typeof rec["how"] === "string") {
    if (draft.updates !== undefined)
      draft.how = rec["how"];
    else
      dropped.push("how");
  }
  draft.unresolved = rec["unresolved"] === true;
  if (rec["settlesWhen"] !== undefined) {
    const sw = rec["settlesWhen"];
    const kept = typeof sw === "string" ? cleanSettlesWhen(clean(sw)) : null;
    if (draft.unresolved && sw === null)
      draft.settlesWhen = null;
    else if (draft.unresolved && kept !== null)
      draft.settlesWhen = kept;
    else if (!draft.unresolved && kept !== null && TUNABLES2.HOLDS_UNTIL)
      draft.settlesWhen = kept;
    else if (sw !== null)
      dropped.push("settlesWhen");
  }
  const dateIntent = {
    eventDate: eventDate !== undefined ? "set" : rec["eventDate"] === null ? "cleared" : "absent",
    remind: rec["remind"] === "plain" || rec["remind"] === "quiet" ? rec["remind"] : null,
    recurring: recurring ?? (rec["recurring"] === null ? "cleared" : null)
  };
  const threadSaid = typeof rec["unresolved"] === "boolean";
  return { ok: true, draft, dropped, dateIntent, threadSaid };
}
var NO_GATE = () => ({ ok: false, gate: "none", reason: "NO_GATE_INJECTED" });
async function prepareProposal(buffer, raw, ctx) {
  const base = {
    accepted: false,
    reason: "OBSERVER",
    proposal: null,
    coverage: [],
    gate: null,
    malformed: null,
    degradedToSpan: false,
    droppedFields: [],
    records: [],
    channels: [],
    kind: null,
    blockedBy: []
  };
  if (buffer.observer) {
    buffer.emit("remember.observer.standdown", undefined, { site: "proposal" });
    return base;
  }
  const parsed = intake(raw, (t) => buffer.redactedText(t));
  if (!parsed.ok) {
    let degraded = false;
    if (parsed.text !== null && parsed.text.trim().length > 0) {
      degraded = buffer.jot({ session: ctx.session, scope: ctx.scope, text: parsed.text }).captured;
    }
    buffer.emit("remember.proposal.malformed", undefined, {
      reason: parsed.reason,
      degraded,
      dropped: parsed.dropped.length
    });
    return {
      ...base,
      reason: "MALFORMED",
      malformed: parsed.reason,
      degradedToSpan: degraded,
      droppedFields: parsed.dropped
    };
  }
  const draft = parsed.draft;
  const redacted = buffer.redactedText(draft.content);
  const contentHash = contentHashOf(redacted);
  const priors = buffer.proposalRecords(ctx.scope);
  if (redacted === draft.content && priors.some((p) => p.accepted && p.contentHash === contentHash && (ctx.repeats?.(p) ?? true))) {
    buffer.emit("remember.proposal.duplicate", contentHash, { session: ctx.session });
    return { ...base, reason: "DUPLICATE_CONTENT", droppedFields: parsed.dropped };
  }
  const kind = draft.kind ?? "fact";
  const own = ctx.ownSpanHash === undefined || ctx.ownSpanHash === null ? null : buffer.spans(ctx.scope).find((s) => s.hash === ctx.ownSpanHash) ?? null;
  const gate = ctx.gate ?? NO_GATE;
  let verdict;
  try {
    verdict = await gate({
      content: draft.content,
      kind,
      aliases: draft.aliases ?? [],
      feeling: draft.feeling ?? null,
      title: draft.title ?? null,
      claimed: draft.claimed ?? null,
      salience: draft.salience ?? {},
      span: own === null ? null : { hash: own.hash, text: own.text },
      source: ctx.source,
      day: buffer.day()
    });
  } catch (err) {
    buffer.emit("remember.proposal.gate.failed", undefined, { session: ctx.session });
    return { ...base, reason: "GATE_FAILED", gate: "unknown", droppedFields: parsed.dropped, malformed: null, kind, blockedBy: [] };
  }
  if (!verdict.ok) {
    buffer.emit("remember.proposal.rejected", contentHash, {
      gate: verdict.gate,
      reason: verdict.reason
    });
    return {
      ...base,
      reason: "GATE_REJECTED",
      gate: verdict.gate,
      droppedFields: parsed.dropped,
      records: verdict.records ?? [],
      channels: verdict.channels ?? [],
      kind,
      blockedBy: verdict.blockedBy ?? []
    };
  }
  let updates = null;
  if (draft.updates !== undefined && ctx.resolveUpdates !== undefined) {
    updates = await ctx.resolveUpdates(draft.updates, verdict.content);
  }
  const { novelty: _claimedNovelty, ...authoredDims } = draft.salience ?? {};
  const proposal = {
    id: `prp_${randomBytes2(6).toString("hex")}`,
    source: ctx.source,
    session: ctx.session,
    scope: ctx.scope,
    content: verdict.content,
    kind,
    title: verdict.title !== undefined ? verdict.title : draft.title ?? null,
    salience: {
      ...authoredDims,
      ...verdict.novelty === undefined ? {} : { novelty: verdict.novelty },
      claimed: draft.claimed ?? null
    },
    feeling: verdict.feeling !== undefined ? verdict.feeling : draft.feeling ?? null,
    aliases: [...verdict.aliases ?? draft.aliases ?? []],
    updates,
    ...draft.updates === undefined ? {} : { how: draft.how ?? "changed", howSent: draft.how !== undefined },
    unresolved: draft.unresolved === true,
    ...draft.settlesWhen !== undefined && (draft.unresolved === true || TUNABLES2.HOLDS_UNTIL && draft.settlesWhen !== null) ? { settlesWhen: draft.settlesWhen } : {},
    eventDate: draft.eventDate ?? null,
    remind: draft.eventDate === undefined ? null : draft.remind ?? "quiet",
    recurring: draft.eventDate === undefined ? null : draft.recurring ?? null,
    dateIntent: parsed.dateIntent,
    ...parsed.threadSaid ? { threadSaid: true } : {},
    at: buffer.now(),
    day: buffer.day(),
    contentHash,
    covers: [],
    ownSpanHash: own?.hash ?? null
  };
  if (!buffer.proposalLedgerWritable(ctx.scope)) {
    return {
      ...base,
      reason: "IO_FAILED",
      droppedFields: parsed.dropped,
      records: verdict.records ?? [],
      channels: verdict.channels ?? [],
      kind,
      blockedBy: []
    };
  }
  return {
    accepted: true,
    reason: "ACCEPTED",
    proposal,
    coverage: [],
    gate: null,
    malformed: null,
    degradedToSpan: false,
    droppedFields: parsed.dropped,
    records: verdict.records ?? [],
    channels: verdict.channels ?? [],
    kind,
    blockedBy: []
  };
}
function settleProposal(buffer, prepared, ctx) {
  const proposal = prepared.proposal;
  if (proposal === null)
    return prepared;
  const coverage = ctx.cover === false ? [] : buffer.claimCoverage({
    scope: ctx.scope,
    session: ctx.cover === undefined ? ctx.session : ctx.cover.session,
    proposalId: proposal.id,
    ownSpanHash: ctx.cover === undefined ? proposal.ownSpanHash : null,
    ...ctx.source === "jot" && ctx.cover === undefined ? { ownTurn: true } : {}
  });
  proposal.covers = coverage.map((c) => c.spanHash);
  const record = {
    id: proposal.id,
    contentHash: proposal.contentHash,
    session: proposal.session,
    source: proposal.source,
    at: proposal.at,
    day: proposal.day,
    covers: proposal.covers,
    accepted: true
  };
  if (!buffer.recordProposal(ctx.scope, record)) {
    return { ...prepared, accepted: false, reason: "IO_FAILED", proposal: null };
  }
  buffer.emit("remember.proposal.accepted", proposal.id, {
    source: proposal.source,
    kind: proposal.kind,
    claimed: proposal.salience.claimed,
    covers: proposal.covers.length,
    updates: proposal.updates?.method ?? "none"
  });
  return { ...prepared, coverage };
}
var ALREADY_AUTHORED_MARK = "[already authored by the experiencer]";
function markCovered(spans, covered) {
  return spans.map((span) => ({ span, mark: covered.has(span.hash) ? ALREADY_AUTHORED_MARK : null }));
}
function renderForSweep(marked) {
  return marked.map((m) => m.mark === null ? m.span.text : `${m.mark}
${m.span.text}`).join(`

---

`);
}
function contentHashOf(text) {
  return hashText(normalize(text));
}
function normalize(text) {
  return text.trim().replace(/\s+/g, " ").toLowerCase();
}

// src/core/remember/updates.ts
async function resolveUpdates(declared, ctx) {
  const floor = ctx.floor ?? TUNABLES2.UPDATES_FLOOR;
  const marginBar = ctx.margin ?? TUNABLES2.UPDATES_MARGIN;
  const base = {
    declared,
    floor,
    marginBar,
    hintUsed: false,
    score: null,
    margin: null
  };
  const done = (r) => {
    ctx.onEvent?.("remember.updates.resolved", {
      method: r.method,
      reason: r.reason,
      resolved: r.resolved,
      declared: r.declared,
      score: r.score,
      margin: r.margin,
      hintUsed: r.hintUsed
    });
    return r;
  };
  if (declared === null || declared.trim().length === 0) {
    return done({ ...base, resolved: null, method: "none", reason: "NO_DECLARATION" });
  }
  const hit = await ctx.resolveId(declared);
  if (typeof hit === "string" && hit.length > 0) {
    return done({ ...base, resolved: hit, method: "declared", reason: "DECLARED_RESOLVED" });
  }
  if (ctx.removed !== undefined && await ctx.removed(declared)) {
    return done({ ...base, resolved: null, method: "none", reason: "DECLARED_REMOVED" });
  }
  const limit = ctx.limit ?? TUNABLES2.UPDATES_CANDIDATES;
  const candidates = await ctx.candidates({ scope: ctx.scope, content: ctx.content, limit });
  if (candidates.length === 0) {
    return done({ ...base, resolved: null, method: "content", reason: "NO_CANDIDATES" });
  }
  const scored = candidates.map((c) => ({ candidate: c, score: similarity(ctx.content, c.text) })).sort((a, b) => b.score - a.score || a.candidate.id.localeCompare(b.candidate.id));
  const best = scored[0];
  if (best === undefined) {
    return done({ ...base, resolved: null, method: "content", reason: "NO_CANDIDATES" });
  }
  const runnerUp = scored[1]?.score ?? 0;
  const margin = best.score - runnerUp;
  const withScores = { ...base, score: round(best.score), margin: round(margin) };
  if (best.score < floor) {
    return done({ ...withScores, resolved: null, method: "content", reason: "BELOW_FLOOR" });
  }
  if (margin < marginBar) {
    const tied = scored.filter((s) => s.score >= floor && best.score - s.score < marginBar);
    const hinted = tied.filter((s) => mentions(s.candidate, declared));
    const only = hinted.length === 1 ? hinted[0] : undefined;
    if (only !== undefined) {
      return done({
        ...withScores,
        resolved: only.candidate.id,
        method: "content+hint",
        reason: "MATCHED",
        hintUsed: true,
        score: round(only.score)
      });
    }
    return done({ ...withScores, resolved: null, method: "content", reason: "AMBIGUOUS" });
  }
  return done({ ...withScores, resolved: best.candidate.id, method: "content", reason: "MATCHED" });
}
function mentions(candidate, declared) {
  if (candidate.id === declared)
    return true;
  if ((candidate.aliases ?? []).some((a) => a === declared))
    return true;
  return new RegExp(`(^|[^A-Za-z0-9_])${escapeRe(declared)}([^A-Za-z0-9_]|$)`).test(candidate.text);
}
function similarity(a, b) {
  const va = counts(a);
  const vb = counts(b);
  const vocab = [...new Set([...va.keys(), ...vb.keys()])];
  if (vocab.length === 0)
    return 0;
  return cosine(vocab.map((t) => va.get(t) ?? 0), vocab.map((t) => vb.get(t) ?? 0));
}
function counts(text) {
  const m = new Map;
  for (const t of tokenize(text))
    m.set(t, (m.get(t) ?? 0) + 1);
  return m;
}
function round(n) {
  return Math.round(n * 1000) / 1000;
}
function escapeRe(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// src/core/remember/fallback.ts
var OK_STOP_REASONS = [
  "end_turn",
  "stop",
  "stop_sequence",
  "tool_use"
];
var SWEEP_REASONS = [
  "OBSERVER",
  "NO_CRASHED_SESSION",
  "NOTHING_TO_SWEEP",
  "NOTHING_UNCLAIMED",
  "BELOW_MIN_CLAIM",
  "IO_FAILED",
  "SWEPT"
];
var NOISY_NOW_SWEEP_REASONS = ["IO_FAILED", "OBSERVER"];
var NOISY_IF_CHRONIC_SWEEP_REASONS = ["BELOW_MIN_CLAIM"];
async function sweep(buffer, opts) {
  const report = {
    scope: opts.scope,
    ran: false,
    reason: "OBSERVER",
    claimId: null,
    chunks: [],
    spansSwept: 0,
    spansRestored: 0,
    spansQuarantined: 0,
    proposals: 0,
    consumed: false
  };
  if (buffer.observer) {
    buffer.emit("remember.observer.standdown", undefined, { site: "sweep" });
    return report;
  }
  const staleOpt = opts.crashStaleMs === undefined ? {} : { staleMs: opts.crashStaleMs };
  const pending = buffer.crashedPending(opts.scope, staleOpt);
  if (pending.spans === 0) {
    const reason = pending.sessions.size === 0 ? "NO_CRASHED_SESSION" : "NOTHING_TO_SWEEP";
    buffer.emit("remember.sweep.skipped", undefined, {
      scope: opts.scope,
      reason,
      crashedSessions: pending.sessions.size,
      uncovered: pending.uncovered
    });
    return { ...report, reason };
  }
  const crashed = pending.sessions;
  const claimed = buffer.claim(opts.scope, {
    ...opts.minBytes !== undefined ? { minBytes: opts.minBytes } : {},
    ...opts.staleClaimMs !== undefined ? { staleClaimMs: opts.staleClaimMs } : {}
  });
  if (!claimed.claimed) {
    const reason = claimed.reason === "BELOW_MIN_CLAIM" ? "BELOW_MIN_CLAIM" : claimed.reason === "EMPTY" ? "NOTHING_TO_SWEEP" : claimed.reason === "OBSERVER" ? "OBSERVER" : "IO_FAILED";
    return { ...report, reason };
  }
  const claim = claimed.claim;
  report.claimId = claim.id;
  const withheld = buffer.withheldHashes(opts.scope);
  const covered = buffer.coveredHashes(opts.scope);
  const eligible = [];
  const ineligible = [];
  for (const span of claim.spans) {
    if (withheld.has(span.hash))
      continue;
    if (crashed.has(span.session))
      eligible.push(span);
    else
      ineligible.push(span);
  }
  const uncovered = eligible.filter((s) => !covered.has(s.hash));
  if (uncovered.length === 0) {
    const back2 = buffer.restore(claim, ineligible);
    const consumed = back2.restored ? buffer.consume(claim, { except: ineligible }).consumed : false;
    buffer.emit("remember.sweep.skipped", claim.id, {
      scope: opts.scope,
      reason: "NOTHING_UNCLAIMED",
      retired: eligible.length
    });
    return {
      ...report,
      reason: "NOTHING_UNCLAIMED",
      spansRestored: back2.spans,
      consumed
    };
  }
  const chunks = chunkSpans(eligible, covered, opts.chunkBytes ?? TUNABLES2.CHUNK_BYTES);
  const okStop = opts.okStopReasons ?? OK_STOP_REASONS;
  const failed = [];
  for (const chunk of chunks) {
    const outcome = await runChunk(buffer, chunk, opts, okStop);
    report.chunks.push(outcome);
    if (outcome.ok) {
      report.spansSwept += chunk.spans.length;
      report.proposals += outcome.proposals;
    } else {
      const noted = buffer.noteFailures(opts.scope, chunk.spans, outcome.code ?? outcome.reason);
      failed.push(...noted.retry);
      report.spansQuarantined += noted.quarantined.length;
    }
  }
  const restoredSpans = [...failed, ...ineligible];
  const back = buffer.restore(claim, restoredSpans);
  report.spansRestored = back.spans;
  if (!back.restored) {
    buffer.emit("remember.sweep.restore.failed", claim.id, { spans: failed.length });
    return { ...report, ran: true, reason: "SWEPT", consumed: false };
  }
  report.consumed = buffer.consume(claim, { except: restoredSpans }).consumed;
  buffer.emit("remember.sweep.done", claim.id, {
    scope: opts.scope,
    chunks: report.chunks.length,
    swept: report.spansSwept,
    restored: report.spansRestored,
    quarantined: report.spansQuarantined,
    proposals: report.proposals
  });
  return { ...report, ran: true, reason: "SWEPT" };
}
async function sweepAll(buffer, opts) {
  const out = [];
  for (const scope of buffer.scopes()) {
    out.push(await sweep(buffer, { ...opts, scope }));
  }
  return out;
}
async function runChunk(buffer, chunk, opts, okStop) {
  const base = {
    index: chunk.index,
    ok: false,
    reason: "THREW",
    spans: chunk.spans.length,
    bytes: chunk.bytes,
    proposals: 0,
    code: null
  };
  let result;
  try {
    result = await opts.interpret(chunk);
  } catch (err) {
    const code = errCode(err);
    buffer.emit("remember.chunk.failed", undefined, { index: chunk.index, reason: "THREW", code });
    return { ...base, reason: "THREW", code };
  }
  if (result === null || typeof result !== "object") {
    buffer.emit("remember.chunk.failed", undefined, { index: chunk.index, reason: "MALFORMED_RESULT" });
    return { ...base, reason: "MALFORMED_RESULT" };
  }
  if (result.stopReason !== undefined && !okStop.includes(result.stopReason)) {
    buffer.emit("remember.chunk.failed", undefined, {
      index: chunk.index,
      reason: "TRUNCATED",
      stopReason: result.stopReason
    });
    return { ...base, reason: "TRUNCATED", code: result.stopReason };
  }
  if (result.proposals !== undefined && !Array.isArray(result.proposals)) {
    buffer.emit("remember.chunk.failed", undefined, { index: chunk.index, reason: "MALFORMED_RESULT" });
    return { ...base, reason: "MALFORMED_RESULT" };
  }
  const proposals = result.proposals ?? [];
  if (proposals.length === 0) {
    buffer.emit("remember.chunk.empty", undefined, { index: chunk.index, spans: chunk.spans.length });
    return { ...base, ok: true, reason: "EMPTY" };
  }
  if (opts.apply !== undefined) {
    try {
      await opts.apply(proposals, chunk);
    } catch (err) {
      const code = errCode(err);
      buffer.emit("remember.chunk.failed", undefined, {
        index: chunk.index,
        reason: "APPLY_FAILED",
        code
      });
      return { ...base, reason: "APPLY_FAILED", code, proposals: proposals.length };
    }
  }
  buffer.emit("remember.chunk.applied", undefined, {
    index: chunk.index,
    spans: chunk.spans.length,
    proposals: proposals.length
  });
  return { ...base, ok: true, reason: "APPLIED", proposals: proposals.length };
}
function chunkSpans(spans, covered, chunkBytes) {
  const chunks = [];
  let current = [];
  let bytes = 0;
  const flush = () => {
    if (current.length === 0)
      return;
    const marked = markCovered(current, covered);
    chunks.push({
      index: chunks.length,
      spans: current,
      marked,
      prompt: renderForSweep(marked),
      bytes
    });
    current = [];
    bytes = 0;
  };
  for (const span of spans) {
    if (current.length > 0 && bytes + span.text.length > chunkBytes)
      flush();
    current.push(span);
    bytes += span.text.length;
  }
  flush();
  return chunks;
}

// src/core/coverage/index.ts
import { Buffer } from "buffer";

// src/core/coverage/tunables.ts
var COVERAGE_TUNABLES = {
  ASK_PIECES: 3,
  ASK_AFTER_MS: 30 * 60000,
  OWED_PIECES: 3,
  OWED_SPAN_MS: 15 * 60000,
  UNRECORDED_OWED_PIECES: 1,
  LAPSE_DAYS_OF_USE: 14,
  SMALL_STRETCH_PIECES: 6
};

// src/core/coverage/index.ts
function stretchOf(pieces) {
  if (pieces.length === 0)
    return null;
  let firstAt = Infinity;
  let lastAt = -Infinity;
  let bytes = 0;
  const scopes = new Set;
  for (const p of pieces) {
    firstAt = Math.min(firstAt, p.at);
    lastAt = Math.max(lastAt, p.at);
    bytes += p.bytes;
    scopes.add(p.scope);
  }
  return {
    pieces: pieces.length,
    bytes,
    firstAt,
    lastAt,
    minutes: Math.floor((lastAt - firstAt) / 60000),
    scopes: [...scopes].sort(),
    times: pieces.map((p) => p.at).sort((a, b) => a - b)
  };
}
var atOf = (s) => typeof s.at === "number" && Number.isFinite(s.at) ? s.at : 0;
function piecesIn(buffer, scope) {
  const seen = new Set;
  const out = [];
  for (const s of [...buffer.spans(scope), ...buffer.claimedSpans(scope).filter((x) => x.kind !== "assistant")]) {
    if (seen.has(s.hash))
      continue;
    seen.add(s.hash);
    out.push(s);
  }
  return out;
}
function sessionStretch(buffer, session, scopes) {
  const pieces = [];
  for (const scope of scopes ?? buffer.scopes()) {
    const covered = buffer.coveredHashes(scope);
    for (const s of piecesIn(buffer, scope)) {
      if (s.session !== session || covered.has(s.hash))
        continue;
      pieces.push({ at: atOf(s), bytes: Buffer.byteLength(s.text, "utf8"), scope });
    }
  }
  return stretchOf(pieces);
}
function askFromStretch(stretch, lastAskAt, now, t = COVERAGE_TUNABLES) {
  if (stretch === null)
    return false;
  const fresh = lastAskAt === null ? stretch.pieces : stretch.times.filter((at) => at > lastAskAt).length;
  if (fresh < t.ASK_PIECES)
    return false;
  return now - Math.max(stretch.firstAt, lastAskAt ?? -Infinity) >= t.ASK_AFTER_MS;
}
function recordClaims(marks) {
  const notes = new Set;
  for (const m of marks)
    if (m.own === true && typeof m.proposalId === "string")
      notes.add(m.proposalId);
  const out = new Set;
  for (const m of marks)
    if (typeof m.proposalId === "string" && !notes.has(m.proposalId))
      out.add(m.proposalId);
  return out;
}
function isDebt(stretch, recorded) {
  if (stretch === null)
    return false;
  return overFloor(stretch) || !recorded && stretch.pieces >= COVERAGE_TUNABLES.UNRECORDED_OWED_PIECES;
}
function overFloor(stretch) {
  if (stretch === null)
    return false;
  return stretch.pieces >= COVERAGE_TUNABLES.OWED_PIECES && stretch.lastAt - stretch.firstAt >= COVERAGE_TUNABLES.OWED_SPAN_MS;
}
function daysOfUse(buffer, zone) {
  const dates = new Set;
  for (const scope of buffer.scopes()) {
    for (const b of buffer.boundaries(scope)) {
      if (b.kind !== "stop" || typeof b.at !== "number" || !Number.isFinite(b.at))
        continue;
      const d = localDate(b.at, zone);
      if (d.length > 0)
        dates.add(d);
    }
  }
  return [...dates].sort();
}
function usesAfter(uses, date) {
  let n = 0;
  for (const d of uses)
    if (d > date)
      n += 1;
  return n;
}
function ledger(buffer, opts) {
  const today = localDate(opts.now, opts.zone);
  const uses = daysOfUse(buffer, opts.zone);
  const tallies = new Map;
  const tally = (session) => {
    if (typeof session !== "string" || session.length === 0)
      return null;
    let t = tallies.get(session);
    if (t === undefined) {
      t = { scopes: new Set, all: [], unwritten: [], pieces: 0, lastCaptureAt: 0, endAt: null, writtenUpAt: null, recorded: false, compactions: [], recordPieceAts: [] };
      tallies.set(session, t);
    }
    return t;
  };
  for (const scope of buffer.scopes()) {
    const marks = buffer.coverage(scope);
    const covered = new Set(marks.map((m) => m.spanHash));
    const records = recordClaims(marks);
    const pieces = piecesIn(buffer, scope);
    const pieceAt = new Map;
    for (const s of pieces)
      pieceAt.set(s.hash, atOf(s));
    for (const m of marks) {
      if (!records.has(m.proposalId))
        continue;
      const t = tally(m.session);
      if (t === null)
        continue;
      t.recorded = true;
      const at = pieceAt.get(m.spanHash);
      if (at !== undefined)
        t.recordPieceAts.push(at);
    }
    for (const s of pieces) {
      const t = tally(s.session);
      if (t === null)
        continue;
      const at = atOf(s);
      t.scopes.add(scope);
      t.pieces += 1;
      t.lastCaptureAt = Math.max(t.lastCaptureAt, at);
      const piece = { at, bytes: Buffer.byteLength(s.text, "utf8"), scope };
      t.all.push(piece);
      if (!covered.has(s.hash))
        t.unwritten.push(piece);
    }
    for (const s of buffer.assistantSpans(scope)) {
      const t = tally(s.session);
      if (t !== null)
        t.lastCaptureAt = Math.max(t.lastCaptureAt, atOf(s));
    }
    for (const b of buffer.boundaries(scope)) {
      if (b.kind !== "session-end" && b.kind !== "pre-compaction" || typeof b.at !== "number")
        continue;
      const t = tally(b.session);
      if (t === null)
        continue;
      if (b.kind === "session-end")
        t.endAt = Math.max(t.endAt ?? 0, b.at);
      else
        t.compactions.push(b.at);
    }
    for (const w of buffer.writeUps(scope)) {
      const t = tally(w.session);
      if (t !== null)
        t.writtenUpAt = Math.max(t.writtenUpAt ?? 0, w.at);
    }
  }
  const out = [];
  for (const [session, t] of [...tallies.entries()].sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0)) {
    if (t.pieces === 0)
      continue;
    let hostEnd = null;
    try {
      hostEnd = opts.host?.(session).endedAt ?? null;
    } catch {
      hostEnd = null;
    }
    const endAt = maxOf(t.endAt, hostEnd);
    const ended = endAt !== null && endAt >= t.lastCaptureAt;
    const state = ended ? "ended" : localDate(t.lastCaptureAt, opts.zone) < today ? "quiet" : "active";
    const unwritten = t.writtenUpAt === null ? t.unwritten : t.unwritten.filter((p) => p.at > t.writtenUpAt);
    const stretch = stretchOf(unwritten);
    const floor = overFloor(stretch);
    const recorded = t.recorded || t.writtenUpAt !== null;
    const cut = tailCut(t.compactions, t.recordPieceAts, t.writtenUpAt);
    const tail = cut === null ? [] : unwritten.filter((p) => p.at > cut);
    const debt = isDebt(stretch, recorded) || isDebt(stretchOf(tail), false);
    const since = stretch === null ? 0 : usesAfter(uses, localDate(stretch.lastAt, opts.zone));
    const lapsed = debt && since >= COVERAGE_TUNABLES.LAPSE_DAYS_OF_USE;
    const owed = debt && state !== "active" && !lapsed;
    const perDate = {};
    const open = new Set(unwritten);
    for (const p of t.all) {
      const d = localDate(p.at, opts.zone);
      const cell = perDate[d] ??= { pieces: 0, written: 0 };
      cell.pieces += 1;
      if (!open.has(p))
        cell.written += 1;
    }
    out.push({
      session,
      scopes: [...t.scopes].sort(),
      state,
      lastCaptureAt: t.lastCaptureAt,
      endedAt: ended ? endAt : null,
      pieces: t.pieces,
      written: t.pieces - unwritten.length,
      stretch,
      overFloor: floor,
      recorded,
      compactedAt: t.compactions.length === 0 ? null : Math.max(...t.compactions),
      tailFrom: cut,
      compactionTail: tail.length,
      owed,
      lapsed,
      small: owed && (stretch?.pieces ?? 0) < COVERAGE_TUNABLES.SMALL_STRETCH_PIECES,
      daysOfUseSince: since,
      perDate
    });
  }
  return out;
}
function tailCut(compactions, recordPieceAts, writtenUpAt) {
  let recordAt = writtenUpAt ?? -Infinity;
  for (const at of recordPieceAts)
    if (at > recordAt)
      recordAt = at;
  let cut = null;
  for (const c of compactions)
    if (c > recordAt && (cut === null || c < cut))
      cut = c;
  return cut;
}
function maxOf(a, b) {
  if (a === null)
    return b;
  if (b === null)
    return a;
  return Math.max(a, b);
}
var CLAIM_NOTHING_NEW = "nothing-new";
var CLAIM_CHAPTER = "chapter";
var CLAIM_WRITE_UP = "writeup";
function claimUnwritten(buffer, input) {
  try {
    const marks = buffer.claimCoverage({
      scope: input.scope,
      session: input.session,
      proposalId: `${input.by}:${input.ref}:${String(buffer.now())}`
    });
    return { pieces: marks.length };
  } catch {
    return { pieces: 0 };
  }
}
function writerOf(claim, markSession, proposalSession) {
  if (claim.startsWith(`${CLAIM_NOTHING_NEW}:`))
    return "nothing-new";
  if (claim.startsWith(`${CLAIM_CHAPTER}:`))
    return "chapter";
  if (claim.startsWith(`${CLAIM_WRITE_UP}:`))
    return "next-session";
  if (claim.startsWith("prp_")) {
    return proposalSession === undefined || proposalSession === markSession ? "session" : "next-session";
  }
  return "other";
}
function chapterClaims(buffer, scope) {
  const norm = (s) => s.trim().replace(/\/+$/, "");
  const out = new Set;
  try {
    for (const held of buffer.scopes()) {
      if (norm(held) !== norm(scope))
        continue;
      for (const m of buffer.coverage(held)) {
        if (typeof m.proposalId !== "string" || !m.proposalId.startsWith(`${CLAIM_CHAPTER}:`))
          continue;
        const id = m.proposalId.slice(CLAIM_CHAPTER.length + 1).split("#")[0];
        if (id !== undefined && id.length > 0)
          out.add(id);
      }
    }
  } catch {
    return out;
  }
  return out;
}
function sessionsHere(buffer, scope, opts = {}) {
  const norm = (s) => s.trim().replace(/\/+$/, "");
  const seen = new Map;
  const wanted = (session) => typeof session === "string" && isKnownSession(session) && (opts.only === undefined || opts.only.has(session));
  const note = (session, at, day) => {
    if (!Number.isFinite(at) || at <= 0)
      return;
    const lived = typeof day === "number" && Number.isFinite(day) ? day : null;
    const held = seen.get(session);
    if (held === undefined)
      seen.set(session, { session, firstAt: at, lastAt: at, ended: false, lastDay: lived, held: false });
    else {
      held.firstAt = Math.min(held.firstAt, at);
      held.lastAt = Math.max(held.lastAt, at);
      if (lived !== null)
        held.lastDay = Math.max(held.lastDay ?? lived, lived);
    }
  };
  const ended = new Set;
  try {
    for (const held of buffer.scopes()) {
      if (norm(held) !== norm(scope))
        continue;
      for (const b of buffer.boundaries(held)) {
        if (!wanted(b.session))
          continue;
        if (b.kind === "stop")
          note(b.session, b.at, b.day);
        else if (b.kind === "session-end")
          ended.add(b.session);
      }
      for (const s of piecesIn(buffer, held)) {
        if (!wanted(s.session))
          continue;
        note(s.session, atOf(s), s.day);
        const t = seen.get(s.session);
        if (t !== undefined)
          t.held = true;
      }
    }
  } catch {
    return [];
  }
  for (const s of seen.values())
    s.ended = ended.has(s.session);
  return [...seen.values()].sort((a, b) => b.lastAt - a.lastAt);
}
var COVERAGE_OWED_EVENT = "coverage.owed";
var COVERAGE_WRITTEN_EVENT = "coverage.written";
var COVERAGE_LAPSED_EVENT = "coverage.lapsed";
var COVERAGE_WRITTEN_THROUGH_KEY = "coverage.written.through";
var WRITTEN_SLACK_MS = 10 * 60000;
var KNOWN_ROW_CEILING = 5000;
function recordCoverage(buffer, store, opts) {
  if (buffer.observer)
    return { reason: "observer", owed: 0, lapsed: 0, written: 0, rows: 0 };
  let rows = 0;
  let owed = 0;
  let lapsed = 0;
  let written = 0;
  try {
    const day = store.livedDay();
    const known = new Set;
    for (const name of [COVERAGE_OWED_EVENT, COVERAGE_LAPSED_EVENT]) {
      for (const row of store.eventLog({ name, order: "desc", limit: KNOWN_ROW_CEILING })) {
        if (row.dedup_key !== null)
          known.add(row.dedup_key);
      }
    }
    for (const row of store.eventLog({ name: COVERAGE_WRITTEN_EVENT, order: "desc", limit: KNOWN_ROW_CEILING })) {
      try {
        const p = JSON.parse(row.payload ?? "{}");
        known.add(writtenKey(String(p["scope"] ?? ""), String(p["session"] ?? ""), row.ref ?? ""));
      } catch {}
    }
    const append = (name, key, payload, opts2) => {
      if (known.has(key))
        return;
      known.add(key);
      const seq = store.appendEvent({
        name,
        day,
        payload,
        ...opts2.dedup ? { dedupKey: key } : {},
        ...opts2.ref === undefined ? {} : { ref: opts2.ref }
      });
      if (seq !== 0)
        rows += 1;
    };
    for (const e of ledger(buffer, opts)) {
      const s = e.stretch;
      if (s === null || !(e.owed || e.lapsed))
        continue;
      const payload = {
        session: e.session,
        scope: keyFor(s.scopes[0] ?? ""),
        scopes: s.scopes.length,
        pieces: s.pieces,
        minutes: s.minutes,
        from: localDate(s.firstAt, opts.zone),
        to: localDate(s.lastAt, opts.zone),
        state: e.state,
        compactionTail: e.compactionTail
      };
      if (e.owed) {
        owed += 1;
        append(COVERAGE_OWED_EVENT, `${COVERAGE_OWED_EVENT}:${e.session}:${String(s.firstAt)}`, payload, { dedup: true });
      } else {
        lapsed += 1;
        append(COVERAGE_LAPSED_EVENT, `${COVERAGE_LAPSED_EVENT}:${e.session}:${String(s.firstAt)}`, { ...payload, daysOfUse: e.daysOfUseSince }, { dedup: true });
      }
    }
    const through = Number(store.getMeta(COVERAGE_WRITTEN_THROUGH_KEY) ?? "NaN");
    if (Number.isFinite(through))
      written = writtenRows(buffer, through - WRITTEN_SLACK_MS, opts, append);
    if (!Number.isFinite(through) || opts.now - through >= WRITTEN_SLACK_MS) {
      store.setMeta(COVERAGE_WRITTEN_THROUGH_KEY, String(opts.now));
    }
    return { reason: "recorded", owed, lapsed, written, rows };
  } catch {
    return { reason: "failed", owed, lapsed, written, rows };
  }
}
function writtenKey(scopeKey, session, claim) {
  return `${COVERAGE_WRITTEN_EVENT}:${scopeKey}:${session}:${claim}`;
}
function writtenRows(buffer, from, opts, append) {
  let n = 0;
  for (const scope of buffer.scopes()) {
    const marks = buffer.coverage(scope).filter((m) => typeof m.at === "number" && m.at > from && m.at <= opts.now);
    if (marks.length === 0)
      continue;
    const pieceAt = new Map(buffer.spans(scope).map((s) => [s.hash, atOf(s)]));
    const proposals = new Map;
    for (const p of buffer.proposalRecords(scope)) {
      if (typeof p?.id === "string" && typeof p.session === "string")
        proposals.set(p.id, p.session);
    }
    const groups = new Map;
    for (const m of marks) {
      if (typeof m.session !== "string" || typeof m.proposalId !== "string")
        continue;
      const key = `${m.session}\x00${m.proposalId}`;
      const g = groups.get(key) ?? { session: m.session, claim: m.proposalId, hashes: [] };
      g.hashes.push(m.spanHash);
      groups.set(key, g);
    }
    for (const g of groups.values()) {
      const times = g.hashes.map((h) => pieceAt.get(h)).filter((t) => t !== undefined);
      const minutes = times.length === 0 ? 0 : Math.floor((Math.max(...times) - Math.min(...times)) / 60000);
      append(COVERAGE_WRITTEN_EVENT, writtenKey(keyFor(scope), g.session, g.claim), {
        session: g.session,
        scope: keyFor(scope),
        pieces: g.hashes.length,
        minutes,
        by: writerOf(g.claim, g.session, proposals.get(g.claim))
      }, { ref: g.claim, dedup: false });
      n += 1;
    }
  }
  return n;
}
function lapsesSince(store, sinceAt) {
  try {
    const out = [];
    for (const row of store.eventLog({ name: COVERAGE_LAPSED_EVENT, order: "desc", limit: 5000 })) {
      if (row.at < sinceAt)
        break;
      let p = {};
      try {
        p = JSON.parse(row.payload ?? "{}");
      } catch {
        continue;
      }
      out.push({
        session: typeof p["session"] === "string" ? p["session"] : "",
        pieces: typeof p["pieces"] === "number" ? p["pieces"] : 0,
        minutes: typeof p["minutes"] === "number" ? p["minutes"] : 0,
        at: row.at
      });
    }
    return out;
  } catch {
    return [];
  }
}

// src/core/remember/owes.ts
import { Buffer as Buffer2 } from "buffer";
var RETENTION_EVENT = "remember.prune";
var NO_HOST_EVIDENCE = {
  open: false,
  endedAt: null
};
var clockOr = (ms, fallback) => typeof ms === "number" && Number.isFinite(ms) && ms > 0 ? ms : fallback;
function retentionSources(store, opts = {}) {
  let zone;
  try {
    zone = store.zone?.() ?? resolveZone();
  } catch {
    zone = resolveZone();
  }
  return {
    host: (session) => {
      try {
        return opts.host?.(session) ?? NO_HOST_EVIDENCE;
      } catch {
        return { ...NO_HOST_EVIDENCE, open: true };
      }
    },
    zone,
    retentionMs: clockOr(opts.retentionMs, TUNABLES2.RETENTION_MS),
    maxMs: clockOr(opts.maxMs, TUNABLES2.RETENTION_MAX_MS)
  };
}
var numberOr = (v, fallback) => typeof v === "number" && Number.isFinite(v) ? v : fallback;
function planRetention(buffer, sources) {
  const now = buffer.now();
  const tallies = new Map;
  const tally = (session) => {
    if (typeof session !== "string" || session.length === 0)
      return null;
    let t = tallies.get(session);
    if (t === undefined) {
      t = {
        scopes: new Set,
        lines: 0,
        bytes: 0,
        captured: 0,
        lastCaptureAt: 0,
        lastActivityAt: 0,
        writtenUpAt: null
      };
      tallies.set(session, t);
    }
    return t;
  };
  for (const scope of buffer.scopes()) {
    const text = (span, captured) => {
      const t = tally(span.session);
      if (t === null)
        return;
      const at = numberOr(span.at, 0);
      t.scopes.add(scope);
      t.lines += 1;
      t.bytes += Buffer2.byteLength(span.text, "utf8");
      if (captured)
        t.captured += 1;
      t.lastCaptureAt = Math.max(t.lastCaptureAt, at);
      t.lastActivityAt = Math.max(t.lastActivityAt, at);
    };
    for (const s of buffer.spans(scope))
      text(s, true);
    for (const s of buffer.assistantSpans(scope))
      text(s, false);
    for (const s of buffer.quarantined(scope))
      text(s, s.kind !== "assistant");
    for (const s of buffer.claimedSpans(scope))
      text(s, s.kind !== "assistant");
    for (const b of buffer.boundaries(scope)) {
      const t = tally(b.session);
      if (t === null)
        continue;
      t.lastActivityAt = Math.max(t.lastActivityAt, numberOr(b.at, 0));
    }
    for (const w of buffer.writeUps(scope)) {
      const t = tally(w.session);
      if (t === null)
        continue;
      t.writtenUpAt = Math.max(t.writtenUpAt ?? 0, w.at);
    }
  }
  const hostFacts = new Map;
  const host = (session) => {
    let h = hostFacts.get(session);
    if (h === undefined) {
      h = sources.host(session);
      hostFacts.set(session, h);
    }
    return h;
  };
  const entries = new Map(ledger(buffer, { now, zone: sources.zone, host: (s) => ({ endedAt: host(s).endedAt }) }).map((e) => [e.session, e]));
  const out = [];
  for (const [session, t] of [...tallies.entries()].sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0)) {
    if (t.lines === 0)
      continue;
    const h = host(session);
    const entry = entries.get(session);
    const facts = {
      capturedText: t.captured > 0,
      writtenUp: t.writtenUpAt !== null && t.writtenUpAt >= t.lastCaptureAt,
      state: entry?.state ?? null,
      unwritten: entry?.stretch?.pieces ?? 0,
      minutes: entry?.stretch?.minutes ?? 0,
      lapsed: entry?.lapsed === true
    };
    const owes = entry?.owed === true && !facts.writtenUp;
    const clockFrom = Math.max(t.lastActivityAt, t.writtenUpAt ?? 0, h.endedAt ?? 0);
    const maxMs = clockOr(sources.maxMs, TUNABLES2.RETENTION_MAX_MS);
    const retentionMs = clockOr(sources.retentionMs, TUNABLES2.RETENTION_MS);
    const verdict = t.lastActivityAt > 0 && now - t.lastActivityAt >= maxMs ? "deleted" : h.open ? "kept-live" : owes ? "kept-owed" : now - clockFrom < retentionMs ? "kept-young" : "deleted";
    out.push({
      session,
      scopes: [...t.scopes].sort(),
      facts,
      owes,
      small: owes && entry?.small === true,
      overFloor: entry?.overFloor === true,
      open: h.open,
      clockFrom,
      lines: t.lines,
      bytes: t.bytes,
      verdict
    });
  }
  return out;
}
function planUnboundLines(buffer, sources) {
  const now = buffer.now();
  const maxMs = clockOr(sources.maxMs, TUNABLES2.RETENTION_MAX_MS);
  const retentionMs = Math.min(clockOr(sources.retentionMs, TUNABLES2.RETENTION_MS), maxMs);
  const out = [];
  for (const scope of buffer.scopes()) {
    const covered = buffer.coveredHashes(scope);
    const held = [
      ...buffer.spans(scope),
      ...buffer.assistantSpans(scope),
      ...buffer.quarantined(scope),
      ...buffer.claimedSpans(scope)
    ];
    for (const session of SHARED_SESSIONS) {
      const due = new Map;
      const stays = new Set;
      for (const s of held) {
        if (s.session !== session)
          continue;
        const at = numberOr(s.at, 0);
        const written = s.kind === "assistant" || covered.has(s.hash);
        if (at <= 0 || now - at < (written ? retentionMs : maxMs)) {
          stays.add(s.hash);
          continue;
        }
        const cell = due.get(s.hash) ?? { lines: 0, bytes: 0 };
        cell.lines += 1;
        cell.bytes += Buffer2.byteLength(s.text, "utf8");
        due.set(s.hash, cell);
      }
      const hashes = [...due.keys()].filter((h) => !stays.has(h));
      if (hashes.length === 0)
        continue;
      out.push({
        scope,
        session,
        hashes,
        lines: hashes.reduce((n, h) => n + (due.get(h)?.lines ?? 0), 0),
        bytes: hashes.reduce((n, h) => n + (due.get(h)?.bytes ?? 0), 0)
      });
    }
  }
  return out;
}
function retentionRow(report, date, clocks = {}) {
  return {
    date,
    reason: report.reason,
    scopes: report.scopes,
    deleted: report.deleted,
    keptOwed: report.keptOwed,
    keptYoung: report.keptYoung,
    keptLive: report.keptLive,
    failed: report.failed,
    lines: report.lines,
    bytes: report.bytes,
    unboundLines: report.unboundLines,
    retentionDays: Math.round(clockOr(clocks.retentionMs, TUNABLES2.RETENTION_MS) / 86400000),
    maxDays: Math.round(clockOr(clocks.maxMs, TUNABLES2.RETENTION_MAX_MS) / 86400000)
  };
}
var RETENTION_LOOKBACK_DAYS = 90;
var RETENTION_ROW_CEILING = 5000;
function retentionRuns(store) {
  let rows;
  try {
    rows = store.eventLog({
      name: RETENTION_EVENT,
      sinceDay: Math.max(0, store.livedDay() - RETENTION_LOOKBACK_DAYS),
      order: "desc",
      limit: RETENTION_ROW_CEILING
    });
  } catch {
    return [];
  }
  const out = [];
  for (const row of rows) {
    let p;
    try {
      p = JSON.parse(row.payload ?? "{}");
    } catch {
      continue;
    }
    out.push({
      date: typeof p["date"] === "string" ? p["date"] : "",
      reason: typeof p["reason"] === "string" ? p["reason"] : "",
      scopes: numberOr(p["scopes"], 0),
      deleted: numberOr(p["deleted"], 0),
      keptOwed: numberOr(p["keptOwed"], 0),
      keptYoung: numberOr(p["keptYoung"], 0),
      keptLive: numberOr(p["keptLive"], 0),
      failed: numberOr(p["failed"], 0),
      lines: numberOr(p["lines"], 0),
      bytes: numberOr(p["bytes"], 0),
      unboundLines: numberOr(p["unboundLines"], 0),
      at: row.at,
      day: row.day,
      seq: row.seq
    });
  }
  return out.sort((a, b) => b.at !== a.at ? b.at - a.at : b.seq - a.seq).map(({ seq: _seq, ...run }) => run);
}
function lastRetentionRun(store) {
  return retentionRuns(store)[0] ?? null;
}
// src/core/prospective/windows.ts
function precisionOf(date) {
  const c = parseCalendarDate(date);
  return c === null || c.text !== date ? null : c.precision;
}
var TAG = { day: "d:", month: "m:", range: "r:" };
function windowKey(eventDate, precision) {
  return `${TAG[precision]}${eventDate}`;
}
function parseWindowKey(key) {
  const tag = key.slice(0, 2);
  const date = key.slice(2);
  const want = tag === "d:" ? "day" : tag === "m:" ? "month" : tag === "r:" ? "range" : null;
  if (want === null)
    return null;
  return precisionOf(date) === want ? { eventDate: date, precision: want } : null;
}
function staggerDays(salt, t) {
  const n = Math.max(0, Math.floor(t.MONTH_STAGGER_DAYS));
  if (n <= 1 || salt.length === 0)
    return 0;
  let h = 2166136261;
  for (let i = 0;i < salt.length; i++) {
    h ^= salt.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h % n;
}
function windowFor(eventDate, precision, t, salt = "") {
  if (precision === "year")
    return null;
  const c = parseCalendarDate(eventDate);
  if (c === null || c.text !== eventDate || c.precision !== precision)
    return null;
  const opensOn = addDays(c.first, -t.LEAD_DAYS);
  const closesOn = addDays(c.last, t.GRACE_DAYS);
  if (precision === "month") {
    const peakOn = addDays(c.first, staggerDays(salt, t));
    return {
      key: windowKey(eventDate, "month"),
      eventDate,
      precision: "month",
      opensOn,
      peakOn,
      peakUntil: peakOn,
      firstDay: c.first,
      lastDay: c.last,
      closesOn
    };
  }
  return {
    key: windowKey(eventDate, precision),
    eventDate,
    precision,
    opensOn,
    peakOn: c.first,
    peakUntil: c.last,
    firstDay: c.first,
    lastDay: c.last,
    closesOn
  };
}
function recurringWindowAt(anchor, rule, at, t, salt = "") {
  if (!isDay(anchor) || !isDay(at))
    return null;
  const occ = (k) => k < 0 ? null : occurrenceOf(anchor, rule, k);
  const opensOf = (k) => {
    const o = occ(k);
    const lead = addDays(o, -t.LEAD_DAYS);
    const prev = occ(k - 1);
    if (prev === null)
      return lead;
    const after = addDays(prev, 1);
    return lead > after ? lead : after;
  };
  const windowOf = (k) => {
    const o = occ(k);
    if (o === null)
      return null;
    const w = windowFor(o, "day", t, salt);
    if (w === null)
      return null;
    const grace = addDays(o, t.GRACE_DAYS);
    const nextOpens = addDays(opensOf(k + 1), -1);
    return {
      ...w,
      opensOn: opensOf(k),
      closesOn: grace < nextOpens ? grace : nextOpens,
      anchor,
      recurring: rule
    };
  };
  const next = occurrenceOnOrAfter(anchor, rule, at);
  if (next === null)
    return null;
  const last = windowOf(next.k - 1);
  if (last !== null && at <= last.closesOn)
    return last;
  return windowOf(next.k);
}
function phaseOf(w, at) {
  if (at < w.opensOn)
    return "pending";
  return at > w.closesOn ? "passed" : "arrived";
}
function rampAt(w, at, t) {
  if (phaseOf(w, at) !== "arrived")
    return 0;
  if (at <= w.peakOn) {
    const toPeak = daysBetween(w.opensOn, w.peakOn);
    if (toPeak <= 0)
      return 1;
    return t.RAMP_OPEN + (1 - t.RAMP_OPEN) * (daysBetween(w.opensOn, at) / toPeak);
  }
  if (at <= w.peakUntil)
    return 1;
  const tail = daysBetween(w.peakUntil, w.closesOn);
  if (tail <= 0)
    return 1;
  return 1 - (1 - t.RAMP_CLOSE) * (daysBetween(w.peakUntil, at) / tail);
}
function imminence(w, at) {
  const until = at >= w.firstDay ? 0 : daysBetween(at, w.firstDay);
  return [until, daysBetween(w.firstDay, w.lastDay) + 1];
}

// src/core/prospective/derive.ts
var EXCLUDED_KINDS = ["skill"];
function encodeDateOk(learnedOn) {
  if (learnedOn === null)
    return false;
  const p = precisionOf(learnedOn);
  return p === "day";
}
function derive(memory, dates, at, t) {
  const blockedBy = [];
  const s = sal(memory.salience);
  if (memory.archived)
    blockedBy.push("archived");
  if (memory.journal)
    blockedBy.push("journal");
  if (EXCLUDED_KINDS.includes(memory.kind))
    blockedBy.push("excluded-kind");
  if (!encodeDateOk(memory.learnedOn))
    blockedBy.push("missing-encode-date");
  if (memory.faded === true && memory.recurring !== true)
    blockedBy.push("faded");
  if (s < t.SALIENCE_FLOOR && memory.explicitDate !== true)
    blockedBy.push("below-salience-floor");
  const windows = [];
  const rejectedDates = [];
  const seen = new Set;
  for (const d of dates) {
    const precision = precisionOf(d.date);
    if (precision === null) {
      rejectedDates.push({ date: d.date, reason: "malformed-date" });
      continue;
    }
    if (precision === "year") {
      rejectedDates.push({ date: d.date, reason: "year-only-precision" });
      continue;
    }
    const w = d.recurring !== undefined && precision === "day" ? recurringWindowAt(d.date, d.recurring, at, t, memory.id) : windowFor(d.date, precision, t, memory.id);
    if (w === null) {
      rejectedDates.push({ date: d.date, reason: "malformed-date" });
      continue;
    }
    if (seen.has(w.key))
      continue;
    seen.add(w.key);
    windows.push({ ...w, phase: phaseOf(w, at) });
  }
  windows.sort((a, b) => a.opensOn < b.opensOn ? -1 : a.opensOn > b.opensOn ? 1 : 0);
  if (windows.length === 0) {
    blockedBy.push(rejectedDates[0]?.reason ?? "no-event-date");
  } else if (windows.every((w) => w.phase === "passed")) {
    blockedBy.push("window-passed");
  }
  if (memory.done === true && memory.recurring !== true && windows.length > 0 && windows.every((w) => w.lastDay <= at)) {
    blockedBy.push("done");
  }
  return {
    memoryId: memory.id,
    eligible: blockedBy.length === 0,
    reason: blockedBy[0] ?? "eligible",
    blockedBy,
    windows,
    rejectedDates,
    salience: s
  };
}

// src/core/prospective/tunables.ts
var TEMPORAL_MAX_TIER = "footnoted";
var TUNABLES3 = {
  SALIENCE_FLOOR: 0.6,
  LEAD_DAYS: TUNABLES.HOLD_LEAD_DAYS,
  GRACE_DAYS: TUNABLES.HOLD_GRACE_DAYS,
  CUE_STRENGTH: 0.5,
  FIRES_PER_WINDOW: 2,
  HORIZON_ITEMS: 2,
  RAMP_OPEN: 0.4,
  RAMP_CLOSE: 0.2,
  FADED_STRENGTH: TUNABLES.PHI_PRUNE,
  MAX_SESSION_WINDOWS: 200,
  MONTH_STAGGER_DAYS: 7,
  HOLD_LAST_FIRE_FOR_AFTER: true
};
function withTunables(overrides = {}) {
  return { ...TUNABLES3, ...overrides };
}

// src/core/prospective/index.ts
var PROSPECTIVE_FIRE_EVENT = "prospective.fire";
var PROSPECTIVE_REFUSED_EVENT = "prospective.fire.refused";
var PROSPECTIVE_PLAIN_EVENT = "prospective.plain";
var PROSPECTIVE_PLAIN_CROSSED_EVENT = "prospective.plain.crossed";
var PLAIN_CROSS_AFTER_LIVED_DAYS = 2;
var PLAIN_CROSS_LOOKBACK_DAYS = 30;
var PLAIN_CROSS_RANGE_REACH_DAYS = 92;
var PLAIN_OTHER_NAMED = 2;
var PLAIN_OTHER_TITLE_CHARS = 48;
var CUE_MODE_META = "remind";
function cueModeOf(doc) {
  return doc.meta[CUE_MODE_META] === "plain" ? "plain" : "quiet";
}
function owedOf(row, repeats = false) {
  if (repeats)
    return true;
  let meta = {};
  if (typeof row.meta === "string") {
    try {
      const parsed = JSON.parse(row.meta);
      if (parsed !== null && typeof parsed === "object")
        meta = parsed;
    } catch {
      meta = {};
    }
  } else if (row.meta !== null && row.meta !== undefined)
    meta = row.meta;
  const open = meta["unresolved"];
  if (open !== false && (statusOf(row.status) === "planned" || statusOf(row.status) === "asked"))
    return true;
  if (open === true || open !== false && settlesWhenOf(meta) !== null)
    return true;
  return cueModeOf({ meta }) === "plain" || meta[RECURRING_META] !== undefined && meta[RECURRING_META] !== null;
}
var QUIETED_SAID_BY_META = "remindQuieted";
function unconfirmedOf(row) {
  if (row.event_date === null || row.event_date.length === 0)
    return false;
  let meta = {};
  if (typeof row.meta === "string") {
    try {
      const parsed = JSON.parse(row.meta);
      if (parsed !== null && typeof parsed === "object")
        meta = parsed;
    } catch {
      meta = {};
    }
  } else if (row.meta !== null && row.meta !== undefined)
    meta = row.meta;
  if (cueModeOf({ meta }) === "plain")
    return false;
  return row.said_by === "inferred" || meta[QUIETED_SAID_BY_META] === true;
}
function plainDueOn(item, at) {
  if (item.mode !== "plain" || item.eventDate === undefined || !isDay(item.eventDate) || !isDay(at))
    return false;
  return item.eventDate === at || item.eventDate === addDays(at, 1);
}
function byArrivingOrder(at) {
  const tier = (x) => plainDueOn(x, at) ? 0 : x.mode === "plain" ? 1 : 2;
  const away = (x) => {
    const span = isDay(at) ? daySpan(x.eventDate) : null;
    if (span === null)
      return Number.POSITIVE_INFINITY;
    if (span.first > at)
      return daysBetween(at, span.first);
    if (span.last < at)
      return daysBetween(span.last, at);
    return 0;
  };
  return (a, b) => tier(a) - tier(b) || away(a) - away(b);
}
function recurrenceOf(doc) {
  const rule = doc.meta?.[RECURRING_META];
  return isRecurrence(rule) && isDay(doc.eventDate) ? rule : null;
}
var DATE_FROM_META = "reminderFrom";
var DATE_MOVED_TO_META = "reminderMovedTo";
var DATE_WAS_META = "reminderWas";
var REMINDER_ENDS = new Set(["carried", "moved", "left", "cancelled", "done"]);
function datesWas(meta) {
  const raw = meta[DATE_WAS_META];
  if (!Array.isArray(raw))
    return [];
  return raw.filter((r) => {
    const w = r;
    return typeof w === "object" && w !== null && typeof w.date === "string" && REMINDER_ENDS.has(w.how) && typeof w.by === "string";
  });
}
function dateWasPatch(store, id, how, by) {
  try {
    const date = store.row(id)?.event_date ?? null;
    if (date === null)
      return {};
    return { [DATE_WAS_META]: [...datesWas(store.readProse(id).meta), { date, how, by }] };
  } catch {
    return {};
  }
}
function dateBackPatch(store, id, date) {
  try {
    const had = datesWas(store.readProse(id).meta);
    if (had.at(-1)?.date !== date)
      return {};
    return { [DATE_WAS_META]: had.length === 1 ? null : had.slice(0, -1) };
  } catch {
    return {};
  }
}
var MOVE_WALK_MAX = 1200;
var DATE_LINEAGE_MAX = 16;
var WINDOW_STATES = ["armed", "fired", "suppressed", "expired"];
function windowStateOf(row) {
  const s = row?.state;
  return WINDOW_STATES.find((x) => x === s) ?? "armed";
}
var CUE_ONLY_BRAKES = new Set([
  "over-fired",
  "already-fired-today",
  "held-for-after",
  "told-plainly-today",
  "session-dedup"
]);
var AHEAD_OCCURRENCES = 8;
function contentDates(doc) {
  const v = doc.eventDate;
  if (typeof v !== "string" || v === "")
    return [];
  const rule = recurrenceOf(doc);
  return [rule === null ? { date: v } : { date: v, recurring: rule }];
}
function recurringIn(store, from, to) {
  return store.recurringMemories().filter((r) => occurrenceBetween(r.eventDate, r.recurring, from, to) !== null).map((r) => r.id);
}
function candidateSpan(at, t) {
  if (!isDay(at))
    return null;
  return { from: addDays(at, -t.GRACE_DAYS), to: addDays(at, t.LEAD_DAYS) };
}
var TIE = 0.000000001;

class Prospective {
  store;
  tunables;
  observer;
  onEvent;
  now;
  ring = [];
  sessionFired = new Map;
  constructor(opts) {
    this.store = opts.store;
    this.tunables = withTunables(opts.tunables ?? {});
    this.observer = opts.store.observer;
    this.onEvent = opts.onEvent;
    this.now = opts.now ?? (() => Date.now());
  }
  derive(memory, dates, at) {
    return derive(memory, dates, at, this.tunables);
  }
  deriveFor(memoryId, at, extra = [], day) {
    const loaded = this.load(memoryId, extra, day ?? this.store.livedDay());
    if (loaded === null)
      return null;
    return derive(loaded.memory, loaded.dates, at, this.tunables);
  }
  arrivals(input) {
    return this.arrive(input, false);
  }
  arrive(input, lane) {
    const day = input.day ?? this.store.livedDay();
    const arrivals = [];
    const suppressed = [];
    const refused = [];
    const denied = new Set(this.store.deniedIds());
    const span = candidateSpan(input.at, this.tunables);
    const ids = new Set(span === null ? [] : this.store.datedMemories(span.from, span.to).map((d) => d.id));
    if (span !== null)
      for (const id of recurringIn(this.store, span.from, span.to))
        ids.add(id);
    for (const id of input.extraDates?.keys() ?? [])
      ids.add(id);
    let considered = 0;
    const order = new Map;
    for (const id of ids) {
      if (denied.has(id))
        continue;
      const row = this.store.row(id);
      if (row === undefined || row.superseded_by !== null)
        continue;
      const loaded = this.load(id, input.extraDates?.get(id) ?? [], day);
      if (loaded === null)
        continue;
      considered += 1;
      const p = derive(loaded.memory, loaded.dates, input.at, this.tunables);
      if (!p.eligible) {
        refused.push({ memoryId: id, reason: p.reason });
        continue;
      }
      const rows = this.firingRowsFor(id);
      const mode = cueModeOf(loaded.doc);
      const toldToday = !lane && mode === "plain" && this.plainToldOn(id, input.at);
      for (const w of p.windows) {
        const stateRow = rows.get(w.key);
        const braked = this.brakeFor(w, stateRow, {
          at: input.at,
          day,
          refractory: input.refractory === true,
          sessionId: input.sessionId
        }) ?? (toldToday ? "told-plainly-today" : null);
        const pastQuiet = mode !== "plain" && (w.precision === "day" || w.precision === "range") && isDay(input.at) && w.lastDay < input.at;
        const brake = lane && !pastQuiet && braked !== null && CUE_ONLY_BRAKES.has(braked) ? null : braked;
        if (brake !== null) {
          suppressed.push({ memoryId: id, windowKey: w.key, reason: brake });
          continue;
        }
        const ramp = rampAt(w, input.at, this.tunables);
        arrivals.push({
          memoryId: id,
          windowKey: w.key,
          eventDate: w.eventDate,
          precision: w.precision,
          opensOn: w.opensOn,
          peakOn: w.peakOn,
          closesOn: w.closesOn,
          ramp,
          cueWeight: this.tunables.CUE_STRENGTH * ramp,
          maxTier: TEMPORAL_MAX_TIER,
          state: windowStateOf(stateRow),
          fires: stateRow?.fires ?? 0,
          lastFiredDay: stateRow?.last_fired_day ?? null,
          strength: loaded.strength,
          mode,
          ...w.anchor === undefined || w.recurring === undefined ? {} : { anchor: w.anchor, recurring: w.recurring }
        });
        order.set(`${id} ${w.key}`, imminence(w, input.at));
      }
    }
    const soon = (a) => order.get(`${a.memoryId} ${a.windowKey}`) ?? [0, 0];
    arrivals.sort((a, b) => {
      const d = b.ramp * b.strength - a.ramp * a.strength;
      if (Math.abs(d) > TIE)
        return d;
      const [au, aw] = soon(a);
      const [bu, bw] = soon(b);
      if (au !== bu)
        return au - bu;
      if (aw !== bw)
        return aw - bw;
      return a.windowKey < b.windowKey ? -1 : a.windowKey > b.windowKey ? 1 : a.memoryId < b.memoryId ? -1 : 1;
    });
    for (const s of suppressed) {
      if (s.reason === "window-not-open")
        continue;
      this.emit("prospective.suppressed", s.memoryId, {
        window: s.windowKey,
        reason: s.reason,
        day
      });
    }
    this.emit("prospective.arrivals", undefined, {
      day,
      considered,
      arrived: arrivals.length,
      suppressed: suppressed.length,
      refused: refused.length,
      observer: this.observer
    });
    return { at: input.at, day, observer: this.observer, arrivals, suppressed, considered, refused };
  }
  horizon(input) {
    const considered = this.arrive(input, true);
    if (input.previousSessionHighAffect === true) {
      this.emit("prospective.horizon", undefined, {
        reason: "high-affect-previous-session",
        items: 0,
        arrived: considered.arrivals.length
      });
      return {
        items: [],
        more: [],
        told: [],
        reason: "high-affect-previous-session",
        suppressedWholesale: true,
        considered
      };
    }
    const excluded = { notDay: [], daily: [], told: [] };
    const toldArrivals = [];
    const offered = considered.arrivals.filter((a) => {
      if (a.precision !== "day" && a.precision !== "range")
        excluded.notDay.push(a.memoryId);
      else if (a.recurring === "daily")
        excluded.daily.push(a.memoryId);
      else if (this.toldForGood(a, input.at)) {
        excluded.told.push(a.memoryId);
        toldArrivals.push(a);
      } else
        return true;
      return false;
    });
    if (excluded.notDay.length + excluded.daily.length + excluded.told.length > 0) {
      this.emit("prospective.horizon.excluded", undefined, {
        notDay: excluded.notDay.length,
        daily: excluded.daily.length,
        told: excluded.told.length,
        notDayIds: excluded.notDay.join(","),
        dailyIds: excluded.daily.join(","),
        toldIds: excluded.told.join(",")
      });
    }
    const ordered = [...offered].sort(byArrivingOrder(input.at));
    const items = ordered.slice(0, this.tunables.HORIZON_ITEMS);
    const more = ordered.slice(items.length);
    const reason = items.length === 0 ? "nothing-arrived" : "selected";
    this.emit("prospective.horizon", undefined, {
      reason,
      items: items.length,
      more: more.length,
      arrived: considered.arrivals.length,
      ids: items.map((i) => i.memoryId).join(",")
    });
    return { items, more, told: toldArrivals.sort(byArrivingOrder(input.at)), reason, suppressedWholesale: false, considered };
  }
  ahead(input) {
    if (!isDay(input.at))
      return { items: [], rest: false };
    const at = input.at;
    const day = input.day ?? this.store.livedDay();
    const skip = new Set([...this.store.deniedIds(), ...input.skip ?? []]);
    const tomorrow = addDays(at, 1);
    const queue = this.store.datedAhead(at, input.limit + 1, skip).map((d) => ({ id: d.id, key: aheadKey(d.eventDate, at) }));
    for (const r of this.store.recurringMemories()) {
      if (skip.has(r.id) || r.recurring === "daily")
        continue;
      const next = occurrenceOnOrAfter(r.eventDate, r.recurring, tomorrow);
      if (next !== null)
        queue.push({ id: r.id, key: next.date, repeat: r });
    }
    queue.sort((a, b) => a.key < b.key ? -1 : a.key > b.key ? 1 : a.id < b.id ? -1 : 1);
    const beyond = queue[input.limit]?.key ?? null;
    let rest = beyond !== null;
    const items = [];
    for (const { id, repeat } of queue.slice(0, input.limit)) {
      const loaded = this.load(id, [], day);
      if (loaded === null)
        continue;
      const p = derive(loaded.memory, loaded.dates, at, this.tunables);
      if (!p.eligible)
        continue;
      let rows = null;
      const closed = (key) => {
        rows ??= this.firingRowsFor(id);
        return ["suppressed", "expired"].includes(rows.get(key)?.state ?? "");
      };
      if (repeat !== undefined) {
        let from = tomorrow;
        for (let i = 0;i < AHEAD_OCCURRENCES; i += 1) {
          const next = occurrenceOnOrAfter(repeat.eventDate, repeat.recurring, from);
          const w2 = next === null ? null : windowFor(next.date, "day", this.tunables, id);
          if (next === null || w2 === null)
            break;
          if (!closed(w2.key)) {
            if (beyond !== null && next.date > beyond)
              rest = true;
            else
              items.push({ memoryId: id, eventDate: next.date, anchor: repeat.eventDate, recurring: repeat.recurring });
            break;
          }
          from = addDays(next.date, 1);
        }
        continue;
      }
      const w = p.windows.find((x) => (x.precision === "month" ? x.lastDay >= at : x.phase === "pending") && !closed(x.key));
      if (w !== undefined)
        items.push({ memoryId: id, eventDate: w.eventDate });
    }
    return { items, rest };
  }
  plainUnsaid(input) {
    if (this.observer || !isDay(input.at))
      return [];
    const at = input.at;
    const from = addDays(at, -PLAIN_CROSS_LOOKBACK_DAYS);
    const out = [];
    try {
      const dated = this.store.datedMemories(from, addDays(at, -1), { since: addDays(from, -PLAIN_CROSS_RANGE_REACH_DAYS).slice(0, 7) });
      if (dated.length === 0)
        return out;
      let denied = null;
      let repeating = null;
      for (const d of dated) {
        const precision = precisionOf(d.eventDate);
        if (precision === null || precision === "year")
          continue;
        const w = windowFor(d.eventDate, precision, this.tunables, d.id);
        if (w === null || w.lastDay >= at || w.lastDay < from)
          continue;
        const row = this.store.row(d.id);
        if (row === undefined || row.superseded_by !== null || row.archived === 1)
          continue;
        if (!(row.meta ?? "").includes('"plain"'))
          continue;
        denied ??= new Set(this.store.deniedIds());
        repeating ??= new Set(this.store.recurringMemories().map((r) => r.id));
        if (denied.has(d.id) || repeating.has(d.id))
          continue;
        if (["day", "opens", "last-day"].some((beat2) => this.plainTold(d.id, w.key, beat2)))
          continue;
        if (this.plainCrossed(d.id, w.key))
          continue;
        if (this.firingRowsFor(d.id).get(w.key)?.state === "suppressed")
          continue;
        let doc;
        try {
          doc = this.store.read(d.id).doc;
        } catch {
          continue;
        }
        if (doc.type === "episode" || cueModeOf(doc) !== "plain")
          continue;
        const written = doc.learnedOn.slice(0, 10);
        if (!isDay(written) || written > w.lastDay)
          continue;
        const beat = w.precision === "day" ? "day" : "last-day";
        out.push({ memoryId: d.id, windowKey: w.key, eventDate: w.eventDate, precision: w.precision, beat, firstDay: w.firstDay, lastDay: w.lastDay, late: true });
      }
    } catch {
      return out;
    }
    return out;
  }
  plainCrossed(memoryId, windowKey2) {
    for (const id of this.lineage(memoryId)) {
      for (const e of this.store.eventLog({ name: PROSPECTIVE_PLAIN_CROSSED_EVENT, ref: id, order: "desc", limit: 50 })) {
        if (e.dedup_key === `${PROSPECTIVE_PLAIN_CROSSED_EVENT}:${id}:${windowKey2}`)
          return true;
      }
    }
    return false;
  }
  claimCross(due, opts) {
    if (this.observer)
      return false;
    try {
      const seq = this.store.appendEvent({
        name: PROSPECTIVE_PLAIN_CROSSED_EVENT,
        day: opts.day ?? this.store.livedDay(),
        ref: due.memoryId,
        payload: {
          window: due.windowKey,
          precision: due.precision,
          date: opts.at,
          ...isKnownSession(opts.session) ? { session: opts.session } : {}
        },
        dedupKey: `${PROSPECTIVE_PLAIN_CROSSED_EVENT}:${due.memoryId}:${due.windowKey}`
      });
      if (seq > 0)
        this.emit(PROSPECTIVE_PLAIN_CROSSED_EVENT, due.memoryId, { window: due.windowKey });
      return seq > 0;
    } catch {
      return false;
    }
  }
  plainDue(input) {
    if (this.observer || !isDay(input.at))
      return [];
    const at = input.at;
    const denied = new Set(this.store.deniedIds());
    const out = [];
    const due = [];
    const repeating = new Set;
    for (const r of this.store.recurringMemories()) {
      repeating.add(r.id);
      const occurrence = occurrenceBetween(r.eventDate, r.recurring, at, at);
      if (occurrence !== null) {
        due.push({ id: r.id, eventDate: occurrence });
        continue;
      }
      const last = recurringWindowAt(r.eventDate, r.recurring, at, this.tunables, r.id);
      if (last !== null && last.eventDate < at && at <= last.closesOn) {
        due.push({ id: r.id, eventDate: last.eventDate, lateUntil: last.closesOn });
      }
    }
    for (const d of this.store.datedMemories(at, at))
      if (!repeating.has(d.id))
        due.push(d);
    for (const d of this.store.datedMemories(addDays(at, -this.tunables.GRACE_DAYS), addDays(at, -1))) {
      if (repeating.has(d.id) || !isDay(d.eventDate))
        continue;
      due.push({ ...d, lateUntil: addDays(d.eventDate, this.tunables.GRACE_DAYS) });
    }
    for (const dated of due) {
      const id = dated.id;
      if (denied.has(id))
        continue;
      const row = this.store.row(id);
      if (row === undefined || row.superseded_by !== null)
        continue;
      let doc;
      try {
        doc = this.store.read(id).doc;
      } catch {
        continue;
      }
      if (doc.type === "episode" || cueModeOf(doc) !== "plain")
        continue;
      const precision = precisionOf(dated.eventDate);
      if (precision === null || precision === "year")
        continue;
      const w = windowFor(dated.eventDate, precision, this.tunables, id);
      if (w === null)
        continue;
      if (!repeating.has(id) && w.lastDay <= at && statusOf(row.status ?? null) === "done")
        continue;
      if (this.firingRowsFor(id).get(w.key)?.state === "suppressed")
        continue;
      const late = dated.lateUntil !== undefined;
      if (late) {
        const written = doc.learnedOn.slice(0, 10);
        if (w.precision !== "day" || at <= w.lastDay || at > dated.lateUntil)
          continue;
        if (!isDay(written) || written > w.eventDate)
          continue;
        if (this.plainCrossed(id, w.key))
          continue;
      } else if (at < w.firstDay || at > w.lastDay)
        continue;
      const beat = w.precision === "day" ? "day" : at === w.lastDay ? "last-day" : "opens";
      if (this.plainTold(id, w.key, beat))
        continue;
      out.push({
        memoryId: id,
        windowKey: w.key,
        eventDate: w.eventDate,
        precision: w.precision,
        beat,
        firstDay: w.firstDay,
        lastDay: w.lastDay,
        ...late ? { late: true } : {}
      });
    }
    return [...out.filter((d) => d.late !== true), ...out.filter((d) => d.late === true)];
  }
  claimPlain(due, opts) {
    if (this.observer)
      return false;
    const day = opts.day ?? this.store.livedDay();
    try {
      const seq = this.store.appendEvent({
        name: PROSPECTIVE_PLAIN_EVENT,
        day,
        ref: due.memoryId,
        payload: {
          window: due.windowKey,
          beat: due.beat,
          precision: due.precision,
          date: opts.at,
          mode: "plain",
          ...due.late === true ? { late: true } : {},
          ...isKnownSession(opts.session) ? { session: opts.session } : {}
        },
        dedupKey: `${PROSPECTIVE_PLAIN_EVENT}:${due.memoryId}:${due.windowKey}:${due.beat}`
      });
      if (seq > 0) {
        this.emit("prospective.plain", due.memoryId, { window: due.windowKey, beat: due.beat, day });
      }
      return seq > 0;
    } catch {
      return false;
    }
  }
  occurrenceUndelivered(memoryId, windowKey2) {
    if (this.observer)
      return false;
    try {
      if (recurrenceOf(this.store.read(memoryId).doc) === null)
        return false;
      if ((this.firingRowsFor(memoryId).get(windowKey2)?.fires ?? 0) > 0)
        return false;
      return !this.plainTold(memoryId, windowKey2, "day");
    } catch {
      return false;
    }
  }
  toldForGood(a, at) {
    if (a.mode !== "plain")
      return false;
    const span = a.precision === "month" || !isDay(at) ? null : daySpan(a.eventDate);
    if (span !== null && span.last >= at)
      return false;
    return this.plainTold(a.memoryId, a.windowKey, a.precision === "day" ? "day" : "last-day");
  }
  plainTold(memoryId, windowKey2, beat) {
    for (const id of this.lineage(memoryId)) {
      for (const e of this.plainRows(id)) {
        if (e.dedup_key === `${PROSPECTIVE_PLAIN_EVENT}:${id}:${windowKey2}:${beat}`)
          return true;
      }
    }
    return false;
  }
  plainToldOn(memoryId, at, by) {
    for (const id of this.lineage(memoryId)) {
      for (const e of this.plainRows(id)) {
        try {
          const p = JSON.parse(e.payload ?? "{}");
          if (p.date === at && (by === undefined || by(typeof p.session === "string" ? p.session : null)))
            return true;
        } catch {}
      }
    }
    return false;
  }
  lineage(memoryId) {
    const out = [memoryId];
    let current = memoryId;
    for (let hop = 0;hop < DATE_LINEAGE_MAX; hop++) {
      const raw = this.store.row(current)?.meta;
      if (raw === undefined)
        break;
      let from;
      try {
        from = JSON.parse(raw)[DATE_FROM_META];
      } catch {
        break;
      }
      if (typeof from !== "string" || out.includes(from))
        break;
      out.push(from);
      current = from;
    }
    return out;
  }
  firingRowsFor(memoryId) {
    const out = this.rowsFor(memoryId);
    for (const id of this.lineage(memoryId).slice(1)) {
      for (const [key, row] of this.rowsFor(id))
        if (!out.has(key))
          out.set(key, row);
    }
    return out;
  }
  plainRows(memoryId) {
    return this.store.eventLog({ name: PROSPECTIVE_PLAIN_EVENT, ref: memoryId, order: "desc", limit: 50 });
  }
  arm(memoryId, windowKey2) {
    return this.write("arm", memoryId, windowKey2, (parsed, row) => ({
      state: windowStateOf(row),
      fires: row?.fires ?? 0,
      lastFiredDay: row?.last_fired_day ?? null,
      eventDate: parsed.eventDate,
      precision: parsed.precision
    }));
  }
  fire(input) {
    const day = input.day ?? this.store.livedDay();
    if (this.observer) {
      this.emit("prospective.observer.standdown", input.memoryId, {
        site: "fire",
        window: input.windowKey
      });
      return { fired: false, reason: "observer", derivation: null, fires: 0, state: "armed" };
    }
    const loaded = this.load(input.memoryId, input.dates ?? [], day);
    if (loaded === null) {
      return { fired: false, reason: "unknown-memory", derivation: null, fires: 0, state: "armed" };
    }
    const p = derive(loaded.memory, loaded.dates, input.at, this.tunables);
    if (!p.eligible) {
      this.emit("prospective.fire.refused", input.memoryId, {
        window: input.windowKey,
        reason: "not-eligible",
        derivation: p.reason,
        day
      });
      this.noteRefusal(input.memoryId, input.windowKey, "not-eligible", day, p.reason);
      return { fired: false, reason: "not-eligible", derivation: p.reason, fires: 0, state: "armed" };
    }
    const w = p.windows.find((x) => x.key === input.windowKey);
    const rows = this.firingRowsFor(input.memoryId);
    const row = rows.get(input.windowKey);
    if (w === undefined) {
      this.emit("prospective.fire.refused", input.memoryId, {
        window: input.windowKey,
        reason: "window-not-derived",
        day
      });
      this.noteRefusal(input.memoryId, input.windowKey, "window-not-derived", day, null);
      return {
        fired: false,
        reason: "window-not-derived",
        derivation: null,
        fires: row?.fires ?? 0,
        state: windowStateOf(row)
      };
    }
    const brake = this.brakeFor(w, row, {
      at: input.at,
      day,
      refractory: input.refractory === true,
      sessionId: input.sessionId
    });
    if (brake !== null) {
      this.emit("prospective.fire.refused", input.memoryId, {
        window: input.windowKey,
        reason: brake,
        day
      });
      this.noteRefusal(input.memoryId, input.windowKey, brake, day, null);
      return {
        fired: false,
        reason: brake,
        derivation: null,
        fires: row?.fires ?? 0,
        state: windowStateOf(row)
      };
    }
    const fires = (row?.fires ?? 0) + 1;
    this.store.setProspective({
      memoryId: input.memoryId,
      windowKey: input.windowKey,
      eventDate: w.eventDate,
      precision: w.precision,
      state: "fired",
      fires,
      lastFiredDay: day
    });
    if (input.sessionId !== undefined)
      this.markSession(input.sessionId, input.windowKey);
    this.emit("prospective.fired", input.memoryId, {
      window: input.windowKey,
      precision: w.precision,
      fires,
      cap: this.tunables.FIRES_PER_WINDOW,
      ramp: rampAt(w, input.at, this.tunables),
      day
    });
    this.note(PROSPECTIVE_FIRE_EVENT, input.memoryId, day, {
      window: input.windowKey,
      precision: w.precision,
      fires,
      cap: this.tunables.FIRES_PER_WINDOW,
      mode: cueModeOf(loaded.doc),
      date: input.at,
      ...isKnownSession(input.sessionId) ? { session: input.sessionId } : {}
    });
    return { fired: true, reason: "fired", derivation: null, fires, state: "fired" };
  }
  noteRefusal(memoryId, windowKey2, reason, day, derivation) {
    this.note(PROSPECTIVE_REFUSED_EVENT, memoryId, day, { window: windowKey2, reason, derivation }, `${PROSPECTIVE_REFUSED_EVENT}:${memoryId}:${windowKey2}:${reason}:${String(day)}`);
  }
  note(name, memoryId, day, payload, dedupKey) {
    if (this.observer)
      return;
    try {
      this.store.appendEvent({
        name,
        day,
        ref: memoryId,
        payload,
        ...dedupKey === undefined ? {} : { dedupKey }
      });
    } catch {}
  }
  reference(memoryId, windowKey2, day) {
    const d = day ?? this.store.livedDay();
    return this.write("reference", memoryId, windowKey2, (parsed, row) => ({
      state: "suppressed",
      fires: row?.fires ?? 0,
      lastFiredDay: row?.last_fired_day ?? null,
      eventDate: parsed.eventDate,
      precision: parsed.precision,
      extra: { day: d }
    }));
  }
  actedOn(memoryId, at, day) {
    if (this.observer || !isDay(at))
      return [];
    const d = day ?? this.store.livedDay();
    const loaded = this.load(memoryId, [], d);
    if (loaded === null)
      return [];
    const p = derive(loaded.memory, loaded.dates, at, this.tunables);
    if (!p.eligible)
      return [];
    const mode = cueModeOf(loaded.doc);
    const out = [];
    for (const w of p.windows) {
      if (phaseOf(w, at) !== "arrived")
        continue;
      if (mode === "plain" && !this.plainTold(memoryId, w.key, w.precision === "day" ? "day" : "last-day"))
        continue;
      if (this.reference(memoryId, w.key, d).recorded)
        out.push(w.key);
    }
    return out;
  }
  openOccurrence(memoryId, at) {
    if (!isDay(at))
      return null;
    let doc;
    try {
      doc = this.store.read(memoryId).doc;
    } catch {
      return null;
    }
    const date = doc.eventDate;
    if (date === undefined)
      return null;
    const rule = recurrenceOf(doc);
    let w;
    if (rule !== null) {
      w = recurringWindowAt(date, rule, at, this.tunables, memoryId);
    } else {
      const precision = precisionOf(date);
      w = precision === null || precision === "year" ? null : windowFor(date, precision, this.tunables, memoryId);
    }
    if (w === null || phaseOf(w, at) !== "arrived")
      return null;
    const next = rule === null ? null : occurrenceOnOrAfter(date, rule, addDays(w.eventDate, 1))?.date ?? null;
    return {
      memoryId,
      windowKey: w.key,
      occurrence: w.eventDate,
      firstDay: w.firstDay,
      recurring: rule,
      next,
      closed: this.firingRowsFor(memoryId).get(w.key)?.state === "suppressed"
    };
  }
  doneOccurrence(memoryId, at) {
    const open = this.openOccurrence(memoryId, at);
    if (open === null || open.recurring === null || at >= open.firstDay)
      return open;
    try {
      const doc = this.store.read(memoryId).doc;
      const anchor = doc.eventDate;
      if (anchor === undefined)
        return open;
      const w = recurringWindowAt(anchor, open.recurring, at, this.tunables, memoryId);
      if (w === null)
        return open;
      const prev = recurringWindowAt(anchor, open.recurring, addDays(w.opensOn, -1), this.tunables, memoryId);
      if (prev === null || prev.eventDate >= open.occurrence)
        return open;
      if (at > addDays(prev.eventDate, this.tunables.GRACE_DAYS))
        return open;
      const written = doc.learnedOn.slice(0, 10);
      if (!isDay(written) || written > prev.eventDate)
        return open;
      if (this.firingRowsFor(memoryId).get(prev.key)?.state === "suppressed")
        return open;
      return {
        memoryId,
        windowKey: prev.key,
        occurrence: prev.eventDate,
        firstDay: prev.firstDay,
        recurring: open.recurring,
        next: open.occurrence,
        closed: false
      };
    } catch {
      return open;
    }
  }
  closeOccurrence(memoryId, at, opts = {}) {
    if (this.observer)
      return null;
    const open = this.doneOccurrence(memoryId, at);
    if (open === null || open.recurring === null)
      return null;
    if (open.closed)
      return { ...open, closedNow: false };
    const d = opts.day ?? this.store.livedDay();
    const out = this.write("reference", memoryId, open.windowKey, (parsed, row) => ({
      state: "suppressed",
      fires: row?.fires ?? 0,
      lastFiredDay: row?.last_fired_day ?? null,
      eventDate: parsed.eventDate,
      precision: parsed.precision,
      extra: { day: d, why: "done", ...opts.by === undefined ? {} : { by: opts.by } }
    }));
    return { ...open, closed: out.recorded, closedNow: out.recorded };
  }
  movedOccurrence(memoryId, at, to) {
    if (!isDay(at) || !isDay(to))
      return null;
    let doc;
    try {
      doc = this.store.read(memoryId).doc;
    } catch {
      return null;
    }
    const anchor = doc.eventDate;
    const rule = recurrenceOf(doc);
    if (anchor === undefined || rule === null || !isDay(anchor))
      return null;
    const open = this.openOccurrence(memoryId, at);
    const floor = open !== null && open.recurring !== null ? open.occurrence : occurrenceOnOrAfter(anchor, rule, at)?.date ?? null;
    if (floor === null)
      return null;
    let before = null;
    let after = floor;
    for (let steps = 0;after !== null && after < to && steps < MOVE_WALK_MAX; steps++) {
      before = after;
      after = occurrenceOnOrAfter(anchor, rule, addDays(after, 1))?.date ?? null;
    }
    const picks = [before, after].filter((d) => d !== null);
    if (picks.length === 0)
      return null;
    const distance = (d) => Math.abs(daysBetween(d, to));
    const occurrence = [...picks].sort((x, y) => distance(x) - distance(y) || (x < y ? -1 : 1))[0];
    return this.occurrenceRecord(memoryId, anchor, rule, occurrence);
  }
  occurrenceRecord(memoryId, anchor, rule, occurrence) {
    const w = recurringWindowAt(anchor, rule, occurrence, this.tunables, memoryId);
    if (w === null || w.eventDate !== occurrence)
      return null;
    return {
      memoryId,
      windowKey: w.key,
      occurrence: w.eventDate,
      firstDay: w.firstDay,
      recurring: rule,
      next: occurrenceOnOrAfter(anchor, rule, addDays(w.eventDate, 1))?.date ?? null,
      closed: this.firingRowsFor(memoryId).get(w.key)?.state === "suppressed"
    };
  }
  closeMovedOccurrence(memoryId, occurrence, to, opts = {}) {
    if (this.observer)
      return null;
    let occ = null;
    try {
      const doc = this.store.read(memoryId).doc;
      const rule = recurrenceOf(doc);
      if (doc.eventDate !== undefined && rule !== null)
        occ = this.occurrenceRecord(memoryId, doc.eventDate, rule, occurrence);
    } catch {
      occ = null;
    }
    if (occ === null)
      return null;
    if (occ.closed)
      return { ...occ, closedNow: false };
    const d = opts.day ?? this.store.livedDay();
    const out = this.write("reference", memoryId, occ.windowKey, (parsed, row) => ({
      state: "suppressed",
      fires: row?.fires ?? 0,
      lastFiredDay: row?.last_fired_day ?? null,
      eventDate: parsed.eventDate,
      precision: parsed.precision,
      extra: { day: d, why: "moved", to, ...opts.by === undefined ? {} : { by: opts.by } }
    }));
    return { ...occ, closed: out.recorded, closedNow: out.recorded };
  }
  reopenOccurrence(memoryId, occurrence) {
    if (this.observer)
      return false;
    const key = `d:${occurrence}`;
    const row = this.rowsFor(memoryId).get(key);
    if (row === undefined || row.state !== "suppressed")
      return false;
    const out = this.write("arm", memoryId, key, (parsed, r) => ({
      state: "armed",
      fires: r?.fires ?? 0,
      lastFiredDay: r?.last_fired_day ?? null,
      eventDate: parsed.eventDate,
      precision: parsed.precision,
      extra: { why: "moved-back" }
    }));
    return out.recorded;
  }
  expire(memoryId, windowKey2, reason = "window-closed") {
    return this.write("expire", memoryId, windowKey2, (parsed, row) => ({
      state: "expired",
      fires: row?.fires ?? 0,
      lastFiredDay: row?.last_fired_day ?? null,
      eventDate: parsed.eventDate,
      precision: parsed.precision,
      extra: { why: reason }
    }));
  }
  reschedule(input) {
    if (this.observer) {
      this.emit("prospective.observer.standdown", input.memoryId, { site: "reschedule" });
      return { rescheduled: false, reason: "observer", retiredKey: null, armedKey: null };
    }
    const loaded = this.load(input.memoryId, input.dates ?? [], this.store.livedDay());
    if (loaded === null) {
      return { rescheduled: false, reason: "unknown-memory", retiredKey: null, armedKey: null };
    }
    const nextPrecision = precisionOf(input.nextDate);
    const nextWindow = nextPrecision === null ? null : windowFor(input.nextDate, nextPrecision, this.tunables, input.memoryId);
    if (nextWindow === null) {
      this.emit("prospective.reschedule.refused", input.memoryId, { reason: "malformed-date" });
      return { rescheduled: false, reason: "malformed-date", retiredKey: null, armedKey: null };
    }
    if (input.expectCurrentDate === input.nextDate) {
      this.emit("prospective.reschedule.refused", input.memoryId, { reason: "unchanged" });
      return { rescheduled: false, reason: "unchanged", retiredKey: null, armedKey: null };
    }
    const p = derive(loaded.memory, loaded.dates, input.at, this.tunables);
    const current = p.windows.find((w) => w.eventDate === input.expectCurrentDate);
    if (current === undefined) {
      this.emit("prospective.reschedule.refused", input.memoryId, {
        reason: "stale-proposal",
        expected: input.expectCurrentDate
      });
      return { rescheduled: false, reason: "stale-proposal", retiredKey: null, armedKey: null };
    }
    const rows = this.rowsFor(input.memoryId);
    const old = rows.get(current.key);
    this.store.setProspective({
      memoryId: input.memoryId,
      windowKey: current.key,
      eventDate: current.eventDate,
      precision: current.precision,
      state: "expired",
      fires: old?.fires ?? 0,
      lastFiredDay: old?.last_fired_day ?? null
    });
    this.store.setProspective({
      memoryId: input.memoryId,
      windowKey: nextWindow.key,
      eventDate: nextWindow.eventDate,
      precision: nextWindow.precision,
      state: "armed",
      fires: 0,
      lastFiredDay: null
    });
    this.emit("prospective.rescheduled", input.memoryId, {
      from: current.key,
      to: nextWindow.key,
      spentFiresRetired: old?.fires ?? 0,
      why: input.reason ?? "reschedule"
    });
    return {
      rescheduled: true,
      reason: "rescheduled",
      retiredKey: current.key,
      armedKey: nextWindow.key
    };
  }
  events(name) {
    return this.ring.filter((e) => name === undefined || e.name === name).map((e) => ({ ...e }));
  }
  brakeFor(w, row, ctx) {
    if (ctx.refractory)
      return "refractory";
    const phase = phaseOf(w, ctx.at);
    if (phase === "pending")
      return "window-not-open";
    if (phase === "passed")
      return "stale-window";
    if (row !== undefined) {
      const state = windowStateOf(row);
      if (state === "suppressed")
        return "already-referenced";
      if (state === "expired")
        return "stale-window";
      if (row.fires >= this.tunables.FIRES_PER_WINDOW)
        return "over-fired";
      if (row.last_fired_day !== null && row.last_fired_day === ctx.day) {
        return "already-fired-today";
      }
      if (this.tunables.HOLD_LAST_FIRE_FOR_AFTER && w.precision !== "day" && this.tunables.FIRES_PER_WINDOW >= 2 && row.fires >= this.tunables.FIRES_PER_WINDOW - 1 && ctx.at <= w.lastDay) {
        return "held-for-after";
      }
    }
    if (ctx.sessionId !== undefined && this.sessionFired.get(ctx.sessionId)?.has(w.key) === true) {
      return "session-dedup";
    }
    return null;
  }
  load(memoryId, extra, day) {
    const row = this.store.row(memoryId);
    if (row === undefined)
      return null;
    let read;
    try {
      read = this.store.read(memoryId);
    } catch {
      return null;
    }
    const explicit = contentDates(read.doc);
    const dates = [...explicit, ...extra];
    const seen = new Set;
    const s = strength(read.physics, day);
    return {
      memory: {
        id: memoryId,
        kind: read.physics.kind,
        salience: read.physics.salience,
        archived: read.archived,
        learnedOn: read.doc.learnedOn === "" ? null : read.doc.learnedOn,
        journal: read.doc.type === "episode",
        explicitDate: explicit.length > 0,
        faded: s <= this.tunables.FADED_STRENGTH && read.physics.hold?.state !== "pending",
        recurring: recurrenceOf(read.doc) !== null,
        done: statusOf(row.status ?? null) === "done"
      },
      doc: read.doc,
      dates: dates.filter((d) => seen.has(d.date) ? false : (seen.add(d.date), true)),
      strength: s
    };
  }
  rowsFor(memoryId) {
    const out = new Map;
    for (const r of this.store.prospectiveFor(memoryId))
      out.set(r.window_key, r);
    return out;
  }
  markSession(sessionId, key) {
    let set = this.sessionFired.get(sessionId);
    if (set === undefined) {
      set = new Set;
      this.sessionFired.set(sessionId, set);
    }
    if (set.size >= this.tunables.MAX_SESSION_WINDOWS) {
      const oldest = set.values().next();
      if (!oldest.done)
        set.delete(oldest.value);
    }
    set.add(key);
  }
  write(site, memoryId, windowKey2, next) {
    if (this.observer) {
      this.emit("prospective.observer.standdown", memoryId, { site, window: windowKey2 });
      return { recorded: false, reason: "observer", state: "armed" };
    }
    const parsed = parseWindowKey(windowKey2);
    if (parsed === null) {
      this.emit(`prospective.${site}.refused`, memoryId, {
        window: windowKey2,
        reason: "malformed-window-key"
      });
      return { recorded: false, reason: "malformed-window-key", state: "armed" };
    }
    if (!this.store.has(memoryId)) {
      this.emit(`prospective.${site}.refused`, memoryId, {
        window: windowKey2,
        reason: "unknown-memory"
      });
      return { recorded: false, reason: "unknown-memory", state: "armed" };
    }
    const row = this.rowsFor(memoryId).get(windowKey2);
    const v = next(parsed, row);
    this.store.setProspective({
      memoryId,
      windowKey: windowKey2,
      eventDate: v.eventDate,
      precision: v.precision,
      state: v.state,
      fires: v.fires,
      lastFiredDay: v.lastFiredDay
    });
    this.emit(`prospective.${site === "arm" ? "armed" : site === "reference" ? "referenced" : "expired"}`, memoryId, {
      window: windowKey2,
      state: v.state,
      fires: v.fires,
      ...v.extra ?? {}
    });
    return { recorded: true, reason: "recorded", state: v.state };
  }
  emit(name, ref, data) {
    const e = { at: this.now(), name };
    if (ref !== undefined)
      e.ref = ref;
    if (data !== undefined)
      e.data = data;
    this.ring.push(e);
    if (this.ring.length > 500)
      this.ring.shift();
    this.onEvent?.(e);
  }
}

export { strikeSpans, recordWriteUp, DREAM_MARK, carriesDreamMark, TUNABLES2 as TUNABLES, validateWatchdog, promptMarksSinceIn, SpanBuffer, NEVER_VOUCHED, promptKey, keyFor, errCode, AUTHOR_DIMENSIONS, holdsUntilDate, intake, prepareProposal, settleProposal, contentHashOf, resolveUpdates, similarity, SWEEP_REASONS, NOISY_NOW_SWEEP_REASONS, NOISY_IF_CHRONIC_SWEEP_REASONS, sweep, sweepAll, COVERAGE_TUNABLES, sessionStretch, askFromStretch, ledger, CLAIM_NOTHING_NEW, CLAIM_CHAPTER, claimUnwritten, chapterClaims, sessionsHere, recordCoverage, lapsesSince, RETENTION_EVENT, NO_HOST_EVIDENCE, retentionSources, planRetention, planUnboundLines, retentionRow, retentionRuns, lastRetentionRun, windowKey, recurringWindowAt, withTunables, PROSPECTIVE_PLAIN_EVENT, PROSPECTIVE_PLAIN_CROSSED_EVENT, PLAIN_CROSS_AFTER_LIVED_DAYS, PLAIN_CROSS_LOOKBACK_DAYS, PLAIN_OTHER_NAMED, PLAIN_OTHER_TITLE_CHARS, CUE_MODE_META, cueModeOf, owedOf, QUIETED_SAID_BY_META, unconfirmedOf, plainDueOn, recurrenceOf, DATE_FROM_META, DATE_MOVED_TO_META, datesWas, dateWasPatch, dateBackPatch, DATE_LINEAGE_MAX, Prospective };
