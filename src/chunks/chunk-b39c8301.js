// @bun
import {
  planSpawn,
  spawnDetached
} from "./chunk-0c6a4bdd.js";
import {
  crossingWindow,
  readPresence
} from "./chunk-5219d2fe.js";
import {
  ONE_TAG,
  countTranslated,
  markerFields,
  readHandleResolutions,
  storeMarker,
  translateExpansions
} from "./chunk-0d94b435.js";
import {
  PROMPT_REFUSED_EVENT,
  SCOPE_EVENT,
  SCOPE_JOINED_LATE_EVENT,
  SCOPE_REFUSED_EVENT,
  SCOPE_UNREADABLE_EVENT,
  foldersOn,
  lastPause,
  lookupScope,
  onSince,
  pausesIn,
  readScopes,
  scopesPath,
  stanceOfMode
} from "./chunk-dd0f420a.js";
import {
  TUNABLES,
  capabilities
} from "./chunk-a28ac745.js";
import {
  cardsShow,
  namedCards,
  recordStartCards
} from "./chunk-7de5b283.js";
import {
  ADAPTER_ASK_EVENT,
  BOUNDARY_EVENT,
  ENVELOPE_GAVE_WAY_EVENT,
  RECALL_CREDIT_EVENT,
  RECALL_DELIVERED_EVENT,
  SPAWN_FAILED_EVENT,
  SPAWN_REFUSED_EVENT,
  SPAWN_STARTED_EVENT,
  WRITE_UP_FAILED_EVENT
} from "./chunk-8fc1e08a.js";
import {
  CONFIG_FILE_EVENT
} from "./chunk-8578025b.js";
import {
  ASK_ROW_COUNTING,
  NIGHT_RUNNER_PREFIX,
  NON_INTERACTIVE_ENTRYPOINTS,
  SESSIONS_DIR,
  WRITE_UP_PART_BYTES,
  claimedByOther,
  firstUnwrittenPart,
  hostOf,
  isLive,
  listSessions,
  manifestVersionOnDisk,
  markSinceSeen,
  owedWriteUps,
  progressKey,
  pruneSessions,
  pruneWriteUpProgress,
  readSession,
  readWriteUpProgress,
  recordSession,
  saveWriteUpPointer,
  updateWriteUpProgress,
  writeUpEntries,
  writeUpPartsDated,
  writeUpPlan
} from "./chunk-ade0ea37.js";
import {
  ahaDue,
  ahaLine,
  markAha,
  meetOfferDays,
  meetPending,
  meetState,
  noteOffered,
  offerDue,
  offerLine,
  onboardingMarker,
  repeatOffer,
  serverMade,
  settleOffer
} from "./chunk-ba607c3a.js";
import {
  CLAUDE_AI_HOST,
  DEFAULT_HOST,
  LOCAL_APP_HOST,
  packagePath
} from "./chunk-92f1ae95.js";
import {
  NEVER_VOUCHED,
  PLAIN_CROSS_LOOKBACK_DAYS,
  promptKey
} from "./chunk-1dce11a4.js";
import {
  noteWakeOpen
} from "./chunk-db8e1fe7.js";
import {
  isDirectoryScope,
  readIndex,
  writeIndex
} from "./chunk-3400e54b.js";
import {
  ASKS_BYTES,
  CONDITION_LINE
} from "./chunk-4497e4d3.js";
import {
  assertSafeDataDir,
  calendarDate,
  daysBetween,
  isDay,
  isoInstant,
  localClock,
  localDate,
  localTime,
  readableDate,
  resolveZone
} from "./chunk-04a2ee62.js";

// src/adapters/log/index.ts
import { appendFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync } from "fs";
import { join, relative, resolve } from "path";
var LOG_DIR = "log";
var LOG_DAYS = 7;
var PROCESS_START = "process.start";
var PROCESS_END = "process.end";
var LOGGED = {
  names: new Set([
    PROCESS_START,
    PROCESS_END,
    "adapter.boundary",
    "adapter.ask",
    "adapter.writeup.ask",
    "adapter.writeup.deferred",
    "adapter.writeup.skipped",
    "mcp.write_up",
    "mcp.session_end",
    "handoff.written",
    "handoff.cleared",
    "handoff.refused",
    "handoff.lasthere.noroom",
    "adapter.night.started",
    "adapter.night.handed",
    "adapter.night.writeup",
    "adapter.night.spill",
    "adapter.night.slept",
    "adapter.dream.unwatched",
    "dream.night",
    "self.page.writer.ran",
    "dream.begun",
    "dream.journaled",
    "reflection.begun",
    "reflection.finished",
    "adapter.wake.injected",
    "counterpart.self.briefing",
    "counterpart.rebrief",
    "counterpart.wake.shape.declined",
    "counterpart.sleep.cycle",
    "runner.retention",
    "runner.done",
    "runner.steps",
    "runner.transcripts",
    "runner.vacuum",
    "runner.refused",
    "mcp.refused",
    "mcp.result.oversize",
    "adapter.envelope.overcap",
    "adapter.notice.dropped",
    "adapter.injection.overbudget"
  ]),
  suffixes: [".failed", ".threw", ".standdown"]
};
function logged(name) {
  return LOGGED.names.has(name) || LOGGED.suffixes.some((s) => name.endsWith(s));
}
function isFailure(entry) {
  if (entry.name.endsWith(".failed") || entry.name.endsWith(".threw"))
    return true;
  return entry.name === PROCESS_END && entry.data?.["reason"] === "threw";
}
function logDir(dataDir) {
  return join(dataDir, SESSIONS_DIR, LOG_DIR);
}
function logFile(dataDir, date) {
  return join(logDir(dataDir), `${date}.log`);
}
var PLAIN = /^(?:[A-Za-z0-9][A-Za-z0-9._:@+=,/-]{0,159})?$/;
function cleanValue(v) {
  if (v === null || v === undefined)
    return null;
  if (typeof v === "boolean")
    return v;
  if (typeof v === "number")
    return Number.isFinite(v) ? v : null;
  if (typeof v === "string")
    return PLAIN.test(v) && !v.includes("..") ? v : `[text:${String(v.length)}]`;
  if (Array.isArray(v))
    return `[list:${String(v.length)}]`;
  if (typeof v === "object")
    return `[map:${String(Object.keys(v).length)}]`;
  return null;
}
function clean(data) {
  const out = {};
  if (data === undefined)
    return out;
  for (const [k, v] of Object.entries(data)) {
    if (!/^[A-Za-z0-9_.-]{1,64}$/.test(k))
      continue;
    out[k] = cleanValue(v);
  }
  return out;
}
var SRC_ROOT = resolve(packagePath("src"));
function errorFields(err) {
  const name = err !== null && typeof err === "object" ? err.name : undefined;
  const code = err !== null && typeof err === "object" ? err.code : undefined;
  return {
    error: typeof name === "string" ? name : typeof err,
    code: typeof code === "string" ? code : typeof name === "string" ? name : "UNKNOWN",
    where: topFrame(err)
  };
}
function topFrame(err) {
  const stack = err !== null && typeof err === "object" ? err.stack : undefined;
  if (typeof stack !== "string")
    return null;
  for (const line of stack.split(`
`).slice(1)) {
    const m = /\(?((?:file:\/\/)?\/[^()\s]+?\.[jt]s):(\d+)(?::\d+)?\)?\s*$/.exec(line.trim());
    if (m === null)
      continue;
    const file = (m[1] ?? "").replace(/^file:\/\//, "");
    const rel = relative(SRC_ROOT, file);
    if (rel.startsWith("..") || rel.length === 0)
      continue;
    return `${rel}:${m[2] ?? ""}`;
  }
  return null;
}
var OFF = {
  on: false,
  event: () => {},
  start: () => {},
  end: () => {},
  threw: () => {}
};
function openLog(opts) {
  if (opts.observer === true || opts.dataDir === undefined || opts.dataDir.trim().length === 0)
    return OFF;
  let dataDir;
  try {
    dataDir = assertSafeDataDir(opts.dataDir);
  } catch {
    return OFF;
  }
  const now = opts.now ?? (() => Date.now());
  const zone = resolveZone(opts.timeZone);
  const began = now();
  const session = () => {
    const s = typeof opts.session === "function" ? opts.session() : opts.session;
    return s === undefined || s === null || s.length === 0 ? null : s;
  };
  let ready = false;
  const write = (at, name, ref, data) => {
    try {
      if (!ready) {
        if (!existsSync(dataDir))
          return;
        mkdirSync(logDir(dataDir), { recursive: true, mode: 448 });
        ready = true;
      }
      const s = session();
      const line = {
        at: isoInstant(at),
        proc: opts.proc,
        pid: process.pid,
        session: s === null ? null : cleanValue(s),
        name,
        ...ref === undefined || ref === null ? {} : { ref: cleanValue(ref) },
        data: clean(data)
      };
      appendFileSync(logFile(dataDir, localDate(at, zone)), `${JSON.stringify(line)}
`, { encoding: "utf8", mode: 384 });
    } catch {}
  };
  const end = (reason, data) => {
    const at = now();
    write(at, PROCESS_END, null, { ...data ?? {}, ms: at - began, reason });
  };
  return {
    on: true,
    event: (e) => {
      try {
        if (!logged(e.name))
          return;
        write(typeof e.at === "number" ? e.at : now(), e.name, e.ref, e.data);
      } catch {}
    },
    start: (data) => write(now(), PROCESS_START, null, data),
    end,
    threw: (err) => end("threw", errorFields(err))
  };
}
function readLog(dataDir, date) {
  let text;
  try {
    text = readFileSync(logFile(dataDir, date), "utf8");
  } catch {
    return { date, exists: false, entries: [], unreadable: 0 };
  }
  const entries = [];
  let unreadable = 0;
  for (const line of text.split(`
`)) {
    if (line.trim().length === 0)
      continue;
    const entry = parseLine(line);
    if (entry === null)
      unreadable += 1;
    else
      entries.push(entry);
  }
  return { date, exists: true, entries, unreadable };
}
function parseLine(line) {
  let raw;
  try {
    raw = JSON.parse(line);
  } catch {
    return null;
  }
  if (raw === null || typeof raw !== "object" || Array.isArray(raw))
    return null;
  const r = raw;
  if (typeof r["at"] !== "string" || typeof r["proc"] !== "string" || typeof r["name"] !== "string")
    return null;
  const data = r["data"];
  return {
    at: r["at"],
    proc: r["proc"],
    pid: typeof r["pid"] === "number" ? r["pid"] : null,
    session: typeof r["session"] === "string" ? r["session"] : null,
    name: r["name"],
    ref: typeof r["ref"] === "string" ? r["ref"] : null,
    data: data !== null && typeof data === "object" && !Array.isArray(data) ? clean(data) : {}
  };
}
function logDates(dataDir) {
  let names;
  try {
    names = readdirSync(logDir(dataDir));
  } catch {
    return [];
  }
  return names.filter((n) => n.endsWith(".log") && isDay(n.slice(0, -4))).map((n) => n.slice(0, -4)).sort();
}
function pruneLog(dataDir, today, days = LOG_DAYS) {
  let removed = 0;
  for (const date of logDates(dataDir)) {
    try {
      if (daysBetween(date, today) <= days)
        continue;
      rmSync(logFile(dataDir, date), { force: true });
      removed += 1;
    } catch {
      continue;
    }
  }
  return removed;
}
function clearLog(dataDir) {
  let removed = 0;
  let failed = 0;
  for (const date of logDates(dataDir)) {
    try {
      rmSync(logFile(dataDir, date), { force: true });
      removed += 1;
    } catch {
      failed += 1;
    }
  }
  return { removed, failed };
}
function logReading(dataDir, today) {
  const read = readLog(dataDir, today);
  return {
    dir: logDir(dataDir),
    days: logDates(dataDir).length,
    failuresToday: read.entries.filter((e) => isFailure(e)).length,
    linesToday: read.entries.length
  };
}

// src/adapters/lifecycle.ts
var PROMPT_MARK_WINDOW_MS = 5000;
var PROMPT_MARK_STAMP_MS = 120000;
var MARKED_NEAR_MS = 1000;
var PAUSE_NOTE_PREFIX = "adapter.pause-note.";
function pauseNoteLine(note, zone) {
  const day = localDate(note.from, zone) !== localDate(note.to, zone);
  const at = (t) => `${day ? `${localDate(t, zone)} ` : ""}${localTime(t, zone).slice(0, 5)}`;
  return `Memory was paused for part of this session (${at(note.from)} to ${at(note.to)}): leave out of what you write the turns from when memory was paused until it resumed.`;
}
function readPauseNote(raw) {
  if (raw === undefined)
    return null;
  try {
    const v = JSON.parse(raw);
    return typeof v.from === "number" && typeof v.to === "number" ? { from: v.from, to: v.to } : null;
  } catch {
    return null;
  }
}
function vouchedStarts(turns, marks) {
  return matchMarks(turns, marks).vouched;
}
function matchMarks(turns, marks) {
  const bindable = [];
  turns.forEach((t, i) => {
    if (t.prompt !== undefined || t.absorbed !== undefined)
      bindable.push(i);
  });
  const vouched = new Set;
  const late = new Set;
  for (const mark of marks) {
    let passed = false;
    for (const i of bindable) {
      if (i < mark.from)
        continue;
      const t = turns[i];
      const sent = t?.prompt?.sentAt;
      if ((t?.prompt?.key ?? t?.absorbed?.key) !== mark.key) {
        if (sent === undefined)
          break;
        passed = true;
        continue;
      }
      if (sent !== undefined && mark.pause !== undefined && sent >= mark.pause.from && sent < mark.pause.to) {
        passed = true;
        continue;
      }
      if (t?.prompt !== undefined) {
        const repeat = mark.repeat === true;
        const time = sent ?? (repeat ? t.prompt.at ?? Number.POSITIVE_INFINITY : t.prompt.stampLimited === true ? t.prompt.at : undefined);
        const limit = sent !== undefined || repeat ? PROMPT_MARK_WINDOW_MS : PROMPT_MARK_STAMP_MS;
        const inWindow = !(passed && sent === undefined) && (time === undefined || mark.at === undefined || time <= mark.at + limit);
        if (inWindow)
          vouched.add(i);
        else
          late.add(i);
      }
      break;
    }
  }
  for (const i of vouched)
    late.delete(i);
  return { vouched, late };
}
var OWN_MARK_BEFORE_MS = 1000;
function pausedRides(turns, marks, pauseOf, home) {
  const out = new Map;
  const known = [...marks.map((m) => m.pause), home === null ? undefined : pauseOf(home)];
  const sentBy = new Map;
  turns.forEach(({ prompt, absorbed }, i) => {
    const p = prompt ?? absorbed;
    if (p?.sentAt !== undefined)
      sentBy.set(p.key, [...sentBy.get(p.key) ?? [], { i, sent: p.sentAt }]);
  });
  const own = new Map;
  for (const { key = "", from = 0, at = Number.NaN } of marks) {
    const near = (sentBy.get(key) ?? []).filter(({ i, sent }) => from <= i && at >= sent - OWN_MARK_BEFORE_MS && at <= sent + PROMPT_MARK_WINDOW_MS);
    const best = near.sort((a, b) => Math.abs(at - a.sent) - Math.abs(at - b.sent))[0]?.i;
    if (best !== undefined)
      own.set(best, Math.min(at, own.get(best) ?? at));
  }
  let by = -1;
  turns.forEach((t, i) => {
    const { sentAt: sent, cwd } = t.absorbed ?? {};
    if (t.prompt !== undefined)
      by = -1;
    else if (sent !== undefined) {
      const asked = cwd === undefined || cwd === home ? known : [...known, pauseOf(cwd)];
      by = asked.some((p) => p !== undefined && sent >= p.from && sent < p.to && !((own.get(i) ?? p.to) < p.to)) ? i : -1;
    }
    if (by >= 0)
      out.set(i, by);
  });
  return out;
}
var WRITE_UP_OPEN = "<counterparts-write-up>";
var WRITE_UP_CLOSE = "</counterparts-write-up>";
var WRITE_UP_TOOL = "counterparts session_end";
var WRITE_UP_ASK_DATE_KEY = "adapter.writeup.asks.date";
var WRITE_UP_ASK_COUNT_KEY = "adapter.writeup.asks.count";
var WRITE_UP_SHORT_LINE = "It was a short session: one line is enough, or memories: [] only if nothing in it held your attention.";
function writeUpPointer(input) {
  const some = input.waiting === 1 ? "An earlier session here ended before it was written up" : `${String(input.waiting)} earlier sessions here ended before they were written up`;
  const size = input.bytes < 1024 ? "under 1 KB" : `~${String(Math.round(input.bytes / 1024))} KB`;
  const part = input.of <= 1 ? "" : `, part ${String(input.part)} of ${String(input.of)}`;
  return [
    WRITE_UP_OPEN,
    `${some}; the oldest, from ${input.endedOn}, left ${size} of what was said there${part}. To write it up, call ${WRITE_UP_TOOL} with session: ${input.live}, writeUp: ${input.ended} and no memories to get the words, then again with what caught your attention, one idea each (memories: [] only if nothing did).${input.short === true ? ` ${WRITE_UP_SHORT_LINE}` : ""}`,
    WRITE_UP_CLOSE
  ].join(`
`);
}
var EVENT_RING = 500;
var SESSION_FIELD = /^[A-Za-z0-9][A-Za-z0-9_.:-]{0,127}$/;
var SPAWN_REFUSAL_PREFIX = "adapter.spawn.refusals.";
var SPAWN_START_DATE_KEY = "adapter.spawn.started.date";
var SPAWN_START_COUNT_KEY = "adapter.spawn.started.count";

class Lifecycle {
  host;
  counterpart;
  config;
  observer;
  command;
  args;
  spawner;
  onEvent;
  nowFn;
  configPath;
  scope;
  scopeTrouble = null;
  ring = [];
  volatileRefusals = new Map;
  constructor(opts) {
    this.host = opts.host ?? DEFAULT_HOST;
    this.counterpart = opts.counterpart;
    this.config = opts.config;
    this.observer = opts.counterpart.observer;
    this.command = opts.command ?? process.execPath;
    this.args = opts.args ?? [];
    this.spawner = opts.spawner;
    this.onEvent = opts.onEvent;
    this.nowFn = opts.now ?? (() => Date.now());
    this.configPath = opts.configPath;
    this.scope = opts.scope ?? { mode: "unset", matched: null, entry: null };
    if (opts.configPath !== undefined && opts.configPath.length > 0) {
      this.emit(CONFIG_FILE_EVENT, { path: opts.configPath });
    }
    this.emit(SCOPE_EVENT, {
      mode: this.scope.mode,
      matched: this.scope.matched,
      stance: stanceOfMode(this.scope.mode)
    });
    if (opts.scopeUnreadable !== undefined && opts.scopeUnreadable.length > 0) {
      this.emit(SCOPE_UNREADABLE_EVENT, { detail: opts.scopeUnreadable });
    }
    if (opts.scopeRefused !== undefined && opts.scopeRefused.length > 0) {
      this.scopeTrouble = "partial";
      this.emit(SCOPE_REFUSED_EVENT, {
        count: opts.scopeRefused.length,
        keys: opts.scopeRefused.join(", ")
      });
    }
    if (opts.scopeUnreadable !== undefined && opts.scopeUnreadable.length > 0) {
      this.scopeTrouble = "unreadable";
    }
  }
  events(name) {
    return this.ring.filter((e) => name === undefined || e.name === name).map((e) => ({ ...e }));
  }
  capabilities() {
    return capabilities(this.config);
  }
  recordStamp() {
    return {
      ...this.configPath === undefined || this.configPath.length === 0 ? {} : { config: this.configPath },
      host: this.host
    };
  }
  composeWake(input, budget, tags) {
    const dir = this.counterpart.store.dir;
    const asked = tags?.();
    const own = input.nightRun === true || !SESSION_FIELD.test(input.sessionId) ? [] : [`session=${input.sessionId}`];
    const fields = [...asked === undefined || !ONE_TAG ? [] : markerFields(asked), ...own];
    const composed = this.counterpart.wake(budget, { ...input.at === undefined ? {} : { date: input.at } }, {
      ...this.elsewhereHere(input),
      ...input.source === undefined ? {} : { source: input.source },
      ...input.withoutHandoffs === true ? { withoutHandoffs: true } : {},
      ...this.host === LOCAL_APP_HOST ? { ownDatesOnly: true } : {},
      installed: manifestVersionOnDisk(),
      openedWith: (session) => readSession(dir, session)?.opened?.build.version ?? null,
      ...fields.length === 0 ? {} : { headFields: fields },
      ...this.cardsAtStart(input)
    });
    const woke = asked === undefined ? composed : { ...composed, tags: asked, tagged: composed.tagged === true };
    this.noteWakeExpectation(input, woke.sentinel);
    this.noteWakeIndex(input, woke.lined ?? []);
    this.noteWakeThreads(input, woke.threads ?? []);
    if (input.deferStillOpen !== true) {
      this.noteStillOpenShownFor(input, woke);
      this.noteStartCardsFor(input, woke);
    }
    return woke;
  }
  cardsAtStart(input) {
    if (input.nightRun === true || cardsShow(this.counterpart.store) !== "named-and-start")
      return {};
    const foldersOn2 = this.writeUpFolders();
    const beside = Buffer.byteLength(`${this.nowLine()}
${this.plainFor(input, { cross: true }).context}`, "utf8");
    return { cards: { ceiling: TUNABLES.HOST_OUTPUT_CHARS - beside, ...foldersOn2 === undefined ? {} : { foldersOn: foldersOn2 } } };
  }
  noteStartCardsFor(input, woke) {
    if (woke.cards !== undefined)
      recordStartCards(this.counterpart, input.sessionId, woke.cards);
  }
  noteStillOpenShownFor(input, woke) {
    if (input.nightRun !== true && input.attended !== false && !this.headlessSession(input.sessionId))
      this.counterpart.noteStillOpenShown(woke.stillOpenShown ?? woke.threads ?? [], input.sessionId);
  }
  headlessSession(session) {
    try {
      const e = readSession(this.counterpart.store.dir, session)?.entrypoint;
      return e !== undefined && NON_INTERACTIVE_ENTRYPOINTS.has(e);
    } catch {
      return false;
    }
  }
  noteWakeThreads(input, threads) {
    if (input.nightRun === true || input.sessionId.length === 0 || threads.length === 0)
      return;
    const store = this.counterpart.store;
    if (store.observer)
      return;
    try {
      noteWakeOpen(store, input.sessionId, threads, store.livedDay());
    } catch {}
  }
  noteWakeIndex(input, lined) {
    if (input.nightRun === true)
      return;
    const store = this.counterpart.store;
    try {
      if (lined.length === 0 && (readIndex(store, "wake")?.offered.line.length ?? 0) === 0)
        return;
      writeIndex(store, "wake", {
        ref: `wake:${input.sessionId}`,
        at: store.now(),
        offered: { whole: [], excerpt: [], line: [...lined], id: [] },
        looked: []
      });
    } catch {}
  }
  elsewhereHere(input) {
    const dir = this.counterpart.store.dir;
    return {
      scope: input.scope,
      session: input.sessionId.length === 0 ? null : input.sessionId,
      exportsFrom: this.chapterExports(),
      sessions: () => {
        const now = this.nowFn();
        return listSessions(dir).filter((r) => !r.sessionId.startsWith(NIGHT_RUNNER_PREFIX)).map((r) => ({
          session: r.sessionId,
          scope: r.scope,
          startedAt: r.startedAt,
          lastAt: Math.max(r.lastBoundaryAt, r.endedAt ?? 0),
          live: isLive(r, now) && hostOf(r) !== LOCAL_APP_HOST,
          endedAt: r.endedAt,
          model: r.model ?? null,
          headless: r.entrypoint !== undefined && NON_INTERACTIVE_ENTRYPOINTS.has(r.entrypoint)
        }));
      }
    };
  }
  elsewhereListed(input, exportsFrom) {
    const { exportsFrom: _unused, ...here } = this.elsewhereHere(input);
    return this.counterpart.elsewhere({ ...here, ...exportsFrom === undefined ? {} : { exportsFrom } });
  }
  noteSinceWoke(input) {
    if (this.observer || input.nightRun === true || input.sessionId.length === 0)
      return;
    try {
      markSinceSeen(this.counterpart.store.dir, input.sessionId, { at: this.nowFn(), state: "woke" });
    } catch {}
  }
  sinceLine(input, room, opts = {}) {
    if (this.observer || input.nightRun === true || input.sessionId.length === 0)
      return "";
    try {
      const dir = this.counterpart.store.dir;
      const record = readSession(dir, input.sessionId);
      if (record === null)
        return "";
      const now = this.nowFn();
      const seen = record.sinceSeen ?? { at: record.startedAt, state: "woke" };
      if (seen.state === "woke" && opts.resumed !== true) {
        markSinceSeen(dir, input.sessionId, { at: seen.at, state: "armed" });
        return "";
      }
      if (seen.state === "shown" && now - seen.at < TUNABLES.SINCE_LINE_EVERY_MS && opts.resumed !== true)
        return "";
      const lines = this.counterpart.sinceElsewhere({ since: seen.at, until: now, started: seen.state !== "shown" }, this.elsewhereHere(input));
      if (lines === null)
        return "";
      const line = [lines.line, ...lines.shorter].find((l) => Buffer.byteLength(`${l}
`, "utf8") <= room);
      if (line === undefined) {
        this.emit("adapter.since.deferred", { room, need: Buffer.byteLength(`${lines.line}
`, "utf8") });
        return "";
      }
      if (!markSinceSeen(dir, input.sessionId, { at: now, state: "shown" }))
        return "";
      this.emit("adapter.since.shown", { bytes: Buffer.byteLength(line, "utf8") });
      return line;
    } catch (err) {
      this.emit("adapter.since.failed", { code: err instanceof Error ? err.name : "unknown" });
      return "";
    }
  }
  onboardingLine(input) {
    if (this.observer || input.nightRun === true || input.sessionId.length === 0)
      return null;
    const store = this.counterpart.store;
    try {
      const on = input.at ?? store.today();
      const web = this.host === CLAUDE_AI_HOST;
      const offer = offerDue(store, { on, session: input.sessionId, days: meetOfferDays(store, web) });
      if (offer.due) {
        return {
          kind: "offer",
          text: offerLine(offer.state, { web: web || serverMade(store), repeat: !web && repeatOffer(store, on) }),
          commit: () => {
            noteOffered(store, { on, session: input.sessionId, state: false });
            this.emit("adapter.meet.offered", { state: offer.state });
          }
        };
      }
      const live = (id) => {
        const r = store.row(id);
        return r !== undefined && r.archived === 0 && r.superseded_by === null;
      };
      const aha = ahaDue(store, input.sessionId, live);
      if (aha === null)
        return null;
      return {
        kind: "aha",
        text: ahaLine(store.readProse(aha.memoryId).body, aha.memoryId),
        commit: () => {
          markAha(store, input.sessionId);
          this.emit("adapter.meet.aha", { step: aha.step });
        }
      };
    } catch (err) {
      this.emit("adapter.meet.failed", { code: err instanceof Error ? err.name : "unknown" });
      return null;
    }
  }
  onboardingMarker(input) {
    const store = this.counterpart.store;
    if (input !== undefined && !this.observer && input.nightRun !== true && input.sessionId.length > 0) {
      try {
        return onboardingMarker(settleOffer(store, input.at ?? store.today()));
      } catch {}
    }
    return onboardingMarker(meetState(store));
  }
  storeMarker() {
    try {
      return storeMarker(this.counterpart.store.dir);
    } catch {
      return "";
    }
  }
  meetPending(input) {
    try {
      const store = this.counterpart.store;
      return meetPending(store, input.at ?? store.today(), meetOfferDays(store, this.host === CLAUDE_AI_HOST));
    } catch {
      return false;
    }
  }
  chapterExports() {
    if (this.host === LOCAL_APP_HOST)
      return;
    const config = this.configPath;
    if (config === undefined || config.length === 0)
      return;
    let read;
    try {
      read = readScopes(scopesPath(config));
    } catch {
      return;
    }
    if (read.error !== null)
      return;
    return (scope) => {
      try {
        return stanceOfMode(lookupScope(read.registry, scope).mode) === "on";
      } catch {
        return false;
      }
    };
  }
  writeUpFolders() {
    const config = this.configPath;
    return config === undefined || config.length === 0 ? undefined : foldersOn(scopesPath(config));
  }
  noteWakeExpectation(input, sentinel) {
    if (this.observer)
      return;
    if (input.sessionId.length === 0)
      return;
    if (sentinel === null || sentinel.length === 0)
      return;
    const marked = recordSession(this.counterpart.store.dir, {
      sessionId: input.sessionId,
      scope: input.scope,
      phase: "start",
      at: this.nowFn(),
      wakeSentinel: sentinel,
      ...this.recordStamp()
    });
    this.emit("adapter.wake.expected", { recorded: marked !== null });
  }
  nowLine() {
    return `Now: ${localClock(this.nowFn(), this.counterpart.store.zone())}`;
  }
  plainFor(input, opts = {}) {
    const none = { context: "", notices: [], due: [] };
    if (input.at === undefined || input.nightRun === true)
      return none;
    try {
      const read = {};
      const folders = () => {
        if (!("on" in read))
          read.on = this.writeUpFolders();
        return read.on;
      };
      const today = this.counterpart.plainDueToday({ at: input.at, scope: input.scope, folders });
      const at = input.at;
      const crossing = opts.cross === true && isDirectoryScope(input.scope) ? this.counterpart.plainCrossing({
        at,
        lived: () => {
          const w = crossingWindow(at, PLAIN_CROSS_LOOKBACK_DAYS);
          return readPresence(this.counterpart.store, w.from, w.to).lived;
        }
      }) : [];
      if (today.length === 0 && crossing.length === 0)
        return none;
      const on = folders();
      const closed = on === undefined ? new Set : this.counterpart.plainHeldBack([...today, ...crossing].map((r) => r.memoryId), on, input.scope);
      const away = this.counterpart.plainAway(today.map((r) => r.memoryId), input.scope, this.chapterExports());
      const held = new Set([...closed, ...away]);
      const told = today.filter((r) => !held.has(r.memoryId));
      const toldIds = new Set(told.map((r) => r.memoryId));
      const due = [...told, ...crossing.filter((r) => !closed.has(r.memoryId) && !toldIds.has(r.memoryId))];
      return {
        context: due.map((r) => `${plainContextLine(r)}
`).join(""),
        notices: due.map(plainLine),
        due,
        ...held.size === 0 ? {} : { held: [...held] }
      };
    } catch {
      return none;
    }
  }
  claimPlain(input, due) {
    if (input.at === undefined || due.length === 0)
      return [];
    const at = input.at;
    const claimed = due.filter((r) => {
      try {
        return this.counterpart.claimPlainReminder(r, { at, session: input.sessionId });
      } catch {
        return false;
      }
    });
    if (claimed.length > 0)
      this.emit("adapter.plain.told", { count: claimed.length });
    if (claimed.length < due.length)
      this.emit("adapter.plain.lost", { count: due.length - claimed.length });
    return claimed;
  }
  writeUpPointerRetired() {
    try {
      return this.counterpart.dreams.setting() === "auto";
    } catch {
      return false;
    }
  }
  writeUpPointerMayBeDue(input) {
    try {
      if (this.observer)
        return false;
      if (input.sessionId.length === 0 || input.nightRun === true)
        return false;
      if (this.writeUpPointerRetired())
        return false;
      const store = this.counterpart.store;
      const dir = store.dir;
      if (readSession(dir, input.sessionId)?.writeUpPointer !== undefined)
        return false;
      const today = this.counterpart.self.calendarToday();
      const spentToday = store.getMeta(WRITE_UP_ASK_DATE_KEY) === today ? Number(store.getMeta(WRITE_UP_ASK_COUNT_KEY) ?? "0") : 0;
      if (spentToday >= TUNABLES.WRITE_UP_ASKS_PER_DAY)
        return false;
      const plan = writeUpPlan({ store, spans: this.counterpart.spans });
      const zone = store.zone();
      const folders = this.writeUpFolders();
      const owed = owedWriteUps(plan, dir, input.scope, this.nowFn(), {
        exclude: input.sessionId,
        progress: readWriteUpProgress(store),
        pointedToday: (at) => calendarDate(at, zone) === today,
        ...folders === undefined ? {} : { folders }
      });
      return owed.length > 0;
    } catch {
      return false;
    }
  }
  deliverWriteUpAsk(input, spent, opts = {}) {
    try {
      if (this.observer)
        return "";
      if (input.sessionId.length === 0 || input.nightRun === true)
        return "";
      if (this.writeUpPointerRetired()) {
        this.emit("adapter.writeup.skipped", { reason: "night-catches-up" });
        return "";
      }
      const store = this.counterpart.store;
      const dir = store.dir;
      const record = readSession(dir, input.sessionId);
      if (record?.writeUpPointer !== undefined)
        return "";
      const today = this.counterpart.self.calendarToday();
      const spentToday = store.getMeta(WRITE_UP_ASK_DATE_KEY) === today ? Number(store.getMeta(WRITE_UP_ASK_COUNT_KEY) ?? "0") : 0;
      if (spentToday >= TUNABLES.WRITE_UP_ASKS_PER_DAY) {
        this.emit("adapter.writeup.skipped", { reason: "asks-spent", today: spentToday });
        return "";
      }
      const now = this.nowFn();
      const plan = writeUpPlan({ store, spans: this.counterpart.spans });
      pruneWriteUpProgress(store, plan);
      const inFlight = readWriteUpProgress(store);
      const zone = this.counterpart.store.zone();
      const folders = this.writeUpFolders();
      const owed = owedWriteUps(plan, dir, input.scope, now, {
        exclude: input.sessionId,
        progress: inFlight,
        pointedToday: (at) => calendarDate(at, zone) === today,
        ...folders === undefined ? {} : { folders }
      });
      const first = owed[0];
      if (first === undefined)
        return "";
      const { held, here, short } = first;
      const entries = writeUpEntries(this.counterpart.spans, { session: held.session, scopes: [here] });
      if (entries.length === 0)
        return "";
      const key = progressKey(held.session, here);
      const progress = inFlight[key];
      const chunk = progress?.chunk ?? WRITE_UP_PART_BYTES;
      const finished = progress !== undefined && progress.answer !== undefined;
      const cut = finished ? [] : writeUpPartsDated(entries, chunk);
      if (!finished && cut.length === 0)
        return "";
      const partsCount = finished ? progress.parts : cut.length;
      const done = finished ? progress.parts : Math.min(progress?.done ?? 0, partsCount);
      const next = finished ? Math.min(done + 1, partsCount) : firstUnwrittenPart(cut, Math.min(done + 1, partsCount));
      const left = cut.slice(next - 1).filter((p, i, rest) => p.unwritten > 0 || i === rest.length - 1);
      const text = writeUpPointer({
        waiting: owed.length,
        ended: held.session,
        endedOn: calendarDate(held.clockFrom, this.counterpart.store.zone()),
        bytes: left.reduce((n, p) => n + Buffer.byteLength(p.text, "utf8"), 0),
        part: next,
        of: partsCount,
        live: input.sessionId,
        short
      });
      const bytes = (opts.cost ?? ((t) => Buffer.byteLength(t, "utf8")))(`

${text}`);
      const limit = opts.limit ?? TUNABLES.HOST_OUTPUT_CHARS;
      const room = limit - spent;
      const outcome = (o, reason) => {
        saveWriteUpPointer(store, {
          at: now,
          date: today,
          outcome: o,
          ...reason === undefined ? {} : { reason },
          need: bytes,
          room,
          ...limit === TUNABLES.HOST_OUTPUT_CHARS ? {} : { limit },
          ...opts.beside === undefined || opts.beside.length === 0 ? {} : { beside: opts.beside }
        });
      };
      if (bytes > room) {
        this.emit("adapter.writeup.deferred", { reason: "host-cap", need: bytes, room });
        this.noteDeliveryWarning(ENVELOPE_GAVE_WAY_EVENT, { hook: opts.label ?? "session-start", part: "pointer", need: bytes, room }, input);
        outcome("deferred", "host-cap");
        return "";
      }
      let heldElsewhere = false;
      const saved = updateWriteUpProgress(store, (all) => {
        heldElsewhere = claimedByOther(all, held.session, input.sessionId, now) !== null;
        if (heldElsewhere)
          return false;
        const cur = all[key];
        all[key] = {
          ...cur ?? {},
          chunk: cur?.chunk ?? chunk,
          parts: partsCount,
          done: Math.min(cur?.done ?? done, partsCount),
          handedAt: now
        };
        return true;
      });
      if (heldElsewhere) {
        this.emit("adapter.writeup.deferred", { reason: "claimed", need: bytes, room });
        return "";
      }
      const marked = saved && recordSession(dir, {
        sessionId: input.sessionId,
        scope: input.scope,
        phase: "start",
        at: now,
        writeUpPointer: held.session,
        ...this.recordStamp()
      }) !== null;
      if (!marked) {
        this.emit("adapter.writeup.deferred", { reason: "mark-unwritten", need: bytes, room });
        outcome("deferred", "mark-unwritten");
        return "";
      }
      try {
        if (store.getMeta(WRITE_UP_ASK_DATE_KEY) !== today)
          store.setMeta(WRITE_UP_ASK_DATE_KEY, today);
        store.setMeta(WRITE_UP_ASK_COUNT_KEY, String(spentToday + 1));
      } catch {}
      outcome("pointed");
      this.emit("adapter.writeup.ask", {
        ended: held.session,
        part: next,
        of: partsCount,
        bytes,
        owed: owed.length,
        short
      });
      return text;
    } catch (err) {
      this.record(WRITE_UP_FAILED_EVENT, input, { code: codeOf(err) });
      return "";
    }
  }
  recallTurn(input, text, opts = {}) {
    const config = this.configPath;
    const result = this.counterpart.recallForTurn({
      sessionId: input.sessionId,
      text,
      ...opts.budgetBytes === undefined ? {} : { budgetBytes: opts.budgetBytes },
      ...input.turnsUnread === true ? { echo: new Set } : {}
    }, {
      ...input.at === undefined ? {} : { at: input.at },
      ...opts.withhold === undefined ? {} : { withhold: opts.withhold },
      ...input.nightRun === true || opts.noCues === true ? { noCues: true } : {},
      ...this.echoWindow(input),
      ...typeof input.scope !== "string" || input.scope.length === 0 ? {} : { scope: input.scope },
      ...config === undefined || config.length === 0 ? {} : { foldersOn: () => foldersOn(scopesPath(config)) },
      ...opts.startedBy === "person" && input.nightRun !== true ? { attended: true, exportsFrom: this.chapterExports() } : {},
      ...this.config.sessionArms === true && input.nightRun !== true ? { arms: true } : {}
    });
    const decision = result.decision;
    this.record(RECALL_DELIVERED_EVENT, input, {
      reason: decision.reason,
      surfaced: decision.surfaced.length,
      footnotes: decision.footnotes.length,
      beliefs: decision.beliefs?.shown.length ?? 0,
      bytes: decision.bytes,
      budget: decision.budgetBytes,
      observer: decision.observer,
      ...decision.lateMs > 0 ? { lateMs: decision.lateMs } : {},
      semantic: decision.semanticSource,
      semanticFrom: decision.semanticFromTurn,
      echoWindow: input.turnsUnread === true ? "unread" : input.compactedAt === undefined ? "session" : "compaction",
      echoSkipped: decision.echoSkipped,
      projectSkipped: decision.projectSkipped,
      crossProjectLifted: decision.crossProjectLifted,
      turn: decision.turn,
      ...decision.nearMiss === undefined ? {} : {
        habituationCut: decision.habituationCut ?? 0,
        nearMissCount: decision.nearMiss.count,
        capped: decision.capped ?? 0,
        budgetTrimmed: decision.budgetTrimmed ?? 0,
        inhibited: decision.inhibited ?? 0
      },
      ...opts.startedBy === undefined ? {} : { startedBy: opts.startedBy }
    });
    return result;
  }
  personCardsNamed(input, text, recalled, room, startedBy) {
    if (input.nightRun === true || startedBy !== "person" || !(room > 0) || cardsShow(this.counterpart.store) === "off")
      return "";
    const foldersOn2 = this.writeUpFolders();
    return namedCards(this.counterpart, {
      text,
      session: input.sessionId,
      room,
      turn: recalled.decision.turn,
      beside: recalled.injection,
      scope: input.scope,
      ...foldersOn2 === undefined ? {} : { foldersOn: foldersOn2 }
    });
  }
  echoWindow(input) {
    let sessionFrom;
    try {
      if (input.sessionId.length > 0)
        sessionFrom = readSession(this.counterpart.store.dir, input.sessionId)?.startedAt;
    } catch {
      sessionFrom = undefined;
    }
    return {
      ...input.compactedAt === undefined ? {} : { echoSince: input.compactedAt },
      ...sessionFrom === undefined ? {} : { sessionFrom }
    };
  }
  captureBoundary(label, kind, input) {
    const turns = input.nightRun === true ? [] : input.turns ?? [];
    const seal = this.sealJoinedLate(label, input, turns);
    const gate = seal === "none" ? this.gatePrompts(input, turns) : { turns, refused: new Set, refusedPrompts: 0 };
    if (label === "session-end")
      this.takePauseNote(input.sessionId);
    const captured = seal === "failed" || gate.failed === true ? {
      captured: false,
      reason: "IO_FAILED",
      spans: [],
      deduped: 0,
      excluded: turns.length,
      cursorBefore: 0,
      cursorAfter: 0
    } : this.counterpart.captureSpans({
      session: input.sessionId,
      scope: input.scope,
      turns: gate.turns
    });
    const record = this.counterpart.boundary({
      session: input.sessionId,
      scope: input.scope,
      kind
    });
    this.creditAtBoundary(gate.refused.size === 0 ? input : {
      ...input,
      turns: gate.turns,
      expansions: (input.expansions ?? []).filter((e) => !gate.refused.has(e.atTurn - 1) && !gate.refused.has(e.atTurn))
    }, captured.cursorBefore, captured.cursorAfter);
    this.record(BOUNDARY_EVENT, input, {
      hook: label,
      kind: record.kind,
      captured: captured.captured,
      reason: captured.reason,
      spans: captured.spans.length,
      deduped: captured.deduped,
      excluded: captured.excluded,
      ...heldField(input.held),
      cursorBefore: captured.cursorBefore,
      cursorAfter: captured.cursorAfter,
      ask: record.askRaised,
      joinedLate: seal !== "none",
      ...gate.refusedPrompts === 0 ? {} : { refusedPrompts: gate.refusedPrompts },
      ...gate.refusedLate === undefined ? {} : { refusedLate: gate.refusedLate }
    });
    return { reason: captured.reason, spansAppended: captured.spans.length };
  }
  notePrompt(input) {
    if (this.observer || input.nightRun === true || input.sessionId.length === 0)
      return;
    const text = input.prompt ?? "";
    if (text.trim().length === 0)
      return;
    try {
      const turns = input.turns ?? [];
      const key = promptKey(text);
      const now = this.counterpart.spans.now();
      const pause = lastPause(this.scope, now);
      let from = turns.length;
      let repeat = false;
      let last = -1;
      for (let i = turns.length - 1;i >= 0; i--) {
        if (turns[i]?.prompt !== undefined || turns[i]?.absorbed !== undefined) {
          last = i;
          break;
        }
      }
      if (last >= 0 && (turns[last]?.prompt?.key ?? turns[last]?.absorbed?.key) === key) {
        const entry = turns[last]?.entry;
        const tailIsIt = turns.slice(last + 1).every((t) => entry !== undefined && t.entry === entry);
        if (tailIsIt) {
          const start = turns[last]?.prompt;
          const sent = start?.sentAt ?? start?.at;
          if (start !== undefined && sent === undefined)
            return;
          const old = sent !== undefined && (now - sent > PROMPT_MARK_WINDOW_MS || pause !== undefined && sent >= pause.from && sent < pause.to);
          if (old)
            repeat = true;
          else
            from = last;
        }
      }
      this.counterpart.spans.markPrompt({ session: input.sessionId, scope: input.scope, key, from, ...repeat ? { repeat: true } : {}, ...pause === undefined ? {} : { pause } });
    } catch {}
  }
  gatePrompts(input, turns) {
    const none = { turns, refused: new Set, refusedPrompts: 0 };
    if (this.observer || input.sessionId.length === 0 || turns.length === 0)
      return none;
    if (!turns.some((t) => t.prompt !== undefined || t.absorbed?.sentAt !== undefined))
      return none;
    try {
      const spans = this.counterpart.spans;
      const cursor = spans.cursor(input.scope, input.sessionId);
      if (cursor >= turns.length)
        return none;
      const since = spans.promptMarksSince();
      if (since === null)
        return none;
      const starts = [];
      turns.forEach((t, i) => {
        if (t.prompt !== undefined)
          starts.push(i);
      });
      const marks = spans.promptMarks(input.scope, input.sessionId);
      const { vouched, late } = matchMarks(turns, marks);
      const rides = pausedRides(turns, marks, pausesIn(this.configPath ? scopesPath(this.configPath) : undefined, spans.now()), input.scope);
      const refused = new Set;
      const refusedStarts = new Set;
      let governing = -1;
      for (const s of starts) {
        if (s > cursor)
          break;
        governing = s;
      }
      const out = [...turns];
      for (let i = Math.max(0, cursor);i < turns.length; i++) {
        if (turns[i]?.prompt !== undefined)
          governing = i;
        const start = turns[governing]?.prompt;
        const kept = start === undefined || start.at !== undefined && start.at < since || vouched.has(governing);
        const by = kept ? rides.get(i) : governing;
        if (by === undefined)
          continue;
        refused.add(i);
        if (by >= cursor)
          refusedStarts.add(by);
        out[i] = { role: "user", text: "", source: "tool" };
      }
      if (refused.size === 0)
        return none;
      this.emit(PROMPT_REFUSED_EVENT, { prompts: refusedStarts.size, turns: refused.size });
      const paused = this.notePausedStretch(input.sessionId, [...refusedStarts].map((i) => ({ i, p: turns[i]?.prompt ?? turns[i]?.absorbed })), marks);
      const refusedLate = [...refusedStarts].filter((i) => late.has(i) && !paused.has(i)).length;
      return { turns: out, refused, refusedPrompts: refusedStarts.size, ...refusedLate === 0 ? {} : { refusedLate } };
    } catch {
      return { ...none, failed: true };
    }
  }
  notePausedStretch(session, starts, marks = []) {
    const out = new Set;
    try {
      if (session.length === 0 || stanceOfMode(this.scope.mode) !== "on")
        return out;
      const since = onSince(this.scope);
      if (!Number.isFinite(since))
        return out;
      const markedNear = (i, sent) => marks.some((m) => m.from <= i && m.at !== undefined && Math.abs(m.at - sent) <= MARKED_NEAR_MS);
      const hits = starts.filter(({ i, p }) => p !== undefined && p.key !== NEVER_VOUCHED && (p.sentAt ?? p.at) !== undefined && (p.sentAt ?? p.at ?? since) < since && (p.sentAt === undefined || !markedNear(i, p.sentAt)));
      for (const { i } of hits)
        out.add(i);
      const paused = hits.map(({ p }) => p);
      if (paused.length === 0)
        return out;
      const from = Math.min(...paused.map((p) => p.sentAt ?? p.at ?? since));
      this.counterpart.store.updateMeta(`${PAUSE_NOTE_PREFIX}${session}`, (raw) => {
        const was = readPauseNote(raw);
        const note = was === null ? { from, to: since } : { from: Math.min(was.from, from), to: Math.max(was.to, since) };
        return JSON.stringify(note);
      });
    } catch {}
    return out;
  }
  takePauseNote(session) {
    if (this.observer || session.length === 0)
      return null;
    try {
      let taken = null;
      this.counterpart.store.updateMeta(`${PAUSE_NOTE_PREFIX}${session}`, (raw) => {
        taken = readPauseNote(raw);
        return taken === null ? raw : null;
      });
      return taken;
    } catch {
      return null;
    }
  }
  sealJoinedLate(label, input, turns) {
    if (this.observer)
      return "none";
    if (input.sessionId.length === 0)
      return "none";
    try {
      if (readSession(this.counterpart.store.dir, input.sessionId) !== null)
        return "none";
      if (this.counterpart.spans.cursor(input.scope, input.sessionId) !== 0)
        return "none";
    } catch {
      return "none";
    }
    const placeholders = turns.map(() => ({
      role: "user",
      text: "",
      source: "tool"
    }));
    const sealed = this.counterpart.captureSpans({
      session: input.sessionId,
      scope: input.scope,
      turns: placeholders
    });
    const moved = sealed.cursorAfter === turns.length;
    this.emit(SCOPE_JOINED_LATE_EVENT, {
      hook: label,
      mode: this.scope.mode,
      turns: turns.length,
      cursor: sealed.cursorAfter,
      sealed: moved,
      reason: sealed.reason
    });
    if (!moved)
      return "failed";
    this.noteSession("boundary", input);
    return "sealed";
  }
  creditAtBoundary(input, from, to) {
    const started = this.nowFn();
    const day = this.counterpart.store.livedDay();
    const turns = input.turns ?? [];
    const slice = turns.slice(Math.max(0, from), Math.max(from, to));
    const assistantTurns = slice.filter((t) => t.role === "assistant" && (t.source === undefined || t.source === "conversation")).map((t) => t.text);
    const raw = (input.expansions ?? []).filter((e) => e.atTurn > from && e.atTurn <= to).flatMap((e) => [...e.ids]);
    let expansionsRead = "not-read";
    try {
      let resolutions = new Map;
      let salt = "";
      if (raw.length > 0) {
        const dataDir = this.counterpart.store.dir;
        const sessionStartedAt = readSession(dataDir, input.sessionId)?.startedAt;
        const read = readHandleResolutions(dataDir, {
          now: this.nowFn(),
          scope: input.scope,
          ...sessionStartedAt === undefined ? {} : { since: sessionStartedAt }
        });
        resolutions = read.map;
        salt = read.salt;
        expansionsRead = read.reason;
      }
      const resolvedHandles = countTranslated(raw, resolutions, salt);
      const expansions = translateExpansions(raw, resolutions, salt);
      const summary = this.counterpart.creditReferences(input.sessionId, {
        assistantTurns,
        expansions,
        deadline: started + TUNABLES.CREDIT_BUDGET_MS,
        now: this.nowFn
      });
      this.emit(RECALL_CREDIT_EVENT, {
        reason: summary.reason,
        considered: summary.considered,
        expanded: summary.expanded,
        quoted: summary.quoted,
        credited: summary.credited,
        elapsedMs: this.nowFn() - started
      });
      this.counterpart.noteAdapterEvent(RECALL_CREDIT_EVENT, {
        reason: summary.reason,
        session: input.sessionId,
        date: input.at ?? null,
        day: summary.day,
        turns: assistantTurns.length,
        considered: summary.considered,
        expanded: summary.expanded,
        quoted: summary.quoted,
        credited: summary.credited,
        linkedDespite: summary.linkedDespite,
        unresolvedHandles: summary.unresolvedHandles,
        resolvedHandles,
        expansionsRead,
        skippedForBudget: summary.skippedForBudget,
        unreadable: summary.unreadable,
        refused: summary.refused,
        ids: summary.ids.slice(0, 64),
        how: summary.how.slice(0, 64),
        idsTotal: summary.ids.length,
        expandedIds: summary.expandedIds.slice(0, 64),
        expandedTotal: summary.expandedIds.length,
        pointersExpanded: summary.pointersExpanded,
        shownLoud: summary.shown.loud,
        shownFootnotes: summary.shown.footnotes,
        shownPointers: summary.shown.pointers,
        unusedLoud: summary.unused.loud,
        unusedFootnotes: summary.unused.footnotes,
        unusedPointers: summary.unused.pointers,
        shownNotUsed: summary.shownNotUsed.slice(0, 64),
        shownNotUsedTotal: summary.shownNotUsed.length,
        judgedThrough: summary.judgedThrough,
        elapsedMs: this.nowFn() - started
      });
    } catch (err) {
      const code = codeOf(err);
      this.emit(RECALL_CREDIT_EVENT, { reason: "failed", code });
      this.counterpart.noteAdapterEvent(RECALL_CREDIT_EVENT, {
        reason: "failed",
        session: input.sessionId,
        date: input.at ?? null,
        day,
        code,
        turns: assistantTurns.length,
        expansions: raw.length,
        expansionsRead
      });
    }
  }
  noteTail(input) {
    try {
      this.counterpart.noteOrphanTail(input.sessionId, substanceOf(input.turns ?? []), undefined, {
        rebase: input.turnsUnread !== true
      });
    } catch (err) {
      this.emit("adapter.tail.failed", { code: codeOf(err) });
    }
  }
  paceAsk(input, opts = {}) {
    try {
      const substance = substanceOf(input.turns ?? []);
      const chapter = this.counterpart.episodeAsk(input.sessionId, substance, undefined, {
        rebase: input.turnsUnread !== true,
        scope: input.scope
      });
      const outcome = chapter.asked ? "asked" : chapter.verdict.reason === "session-ask-cap" ? "capped" : "paced";
      let coverage = null;
      try {
        coverage = this.counterpart.spans.coverageReport(input.scope);
      } catch (err) {
        this.emit("adapter.coverage.failed", { code: codeOf(err) });
      }
      this.record(ADAPTER_ASK_EVENT, input, {
        asked: chapter.asked,
        outcome,
        reason: chapter.verdict.reason,
        chapter: chapter.chapter,
        turns: substance.turns,
        bytes: substance.bytes,
        counting: ASK_ROW_COUNTING,
        sinceTurns: chapter.verdict.sinceTurns,
        sinceBytes: chapter.verdict.sinceBytes,
        spans: coverage?.spans ?? null,
        covered: coverage?.covered ?? null,
        uncovered: coverage?.uncovered ?? null,
        unaskableSpans: coverage?.unaskableSpans ?? null,
        unaskableBytes: coverage?.unaskableBytes ?? null,
        unwritten: chapter.verdict.unwritten?.pieces ?? null,
        unwrittenMinutes: chapter.verdict.unwritten?.minutes ?? null,
        ...opts.coveredBy === undefined ? {} : { coveredBy: opts.coveredBy }
      });
      return chapter.asked ? chapter.chapter : null;
    } catch (err) {
      this.emit("adapter.ask.failed", { code: codeOf(err) });
      return null;
    }
  }
  noteSession(phase, input) {
    if (this.observer)
      return;
    if (input.sessionId.length === 0)
      return;
    const dir = this.counterpart.store.dir;
    const record = recordSession(dir, {
      sessionId: input.sessionId,
      scope: input.scope,
      phase,
      at: this.nowFn(),
      ...this.recordStamp(),
      ...input.model === undefined ? {} : { model: input.model },
      ...input.entrypoint === undefined ? {} : { entrypoint: input.entrypoint }
    });
    this.emit("adapter.session.registry", { phase, ok: record !== null });
    if (phase === "start") {
      const pruned = pruneSessions(dir, this.nowFn());
      if (pruned > 0)
        this.emit("adapter.session.registry.pruned", { removed: pruned });
      const logs = pruneLog(dir, localDate(this.nowFn(), this.counterpart.store.zone()));
      if (logs > 0)
        this.emit("adapter.log.pruned", { removed: logs });
    }
  }
  spawnWorker(input) {
    const bound = {
      ...input?.sessionId === undefined || input.sessionId.length === 0 ? {} : { session: input.sessionId },
      ...input?.scope === undefined || input.scope.length === 0 ? {} : { scope: input.scope },
      ...this.configPath === undefined || this.configPath.length === 0 ? {} : { configPath: this.configPath }
    };
    const plan = planSpawn({
      config: this.config,
      command: this.command,
      args: this.args,
      priorFailures: 0,
      ...bound
    });
    const prior = plan.ok ? 0 : this.refusalCount(plan.reason);
    const replanned = plan.ok ? plan : planSpawn({
      config: this.config,
      command: this.command,
      args: this.args,
      priorFailures: prior,
      ...bound
    });
    const outcome = spawnDetached(replanned, {
      ...this.spawner === undefined ? {} : { spawner: this.spawner },
      onEvent: (name, data) => this.emit(name, data)
    });
    if (outcome.started) {
      this.clearRefusals();
      this.noteSpawnStart(input);
      return outcome;
    }
    const count = this.bumpRefusal(String(outcome.reason));
    this.noteSpawnRefusal(outcome, count, input);
    return outcome;
  }
  noteSpawnStart(input) {
    if (this.observer)
      return;
    const date = input?.at ?? localDate(this.nowFn(), this.counterpart.store.zone());
    try {
      this.bumpStart(date);
      this.counterpart.noteAdapterEvent(SPAWN_STARTED_EVENT, { date, session: input?.sessionId ?? null }, { dedupKey: `${SPAWN_STARTED_EVENT}:${date}` });
    } catch (err) {
      this.emit("adapter.spawn.record.failed", { code: codeOf(err) });
    }
  }
  spawnStarts() {
    try {
      const store = this.counterpart.store;
      const date = store.getMeta(SPAWN_START_DATE_KEY) ?? null;
      return { date, count: Number(store.getMeta(SPAWN_START_COUNT_KEY) ?? "0") };
    } catch {
      return { date: null, count: 0 };
    }
  }
  bumpStart(date) {
    try {
      const store = this.counterpart.store;
      const on = store.getMeta(SPAWN_START_DATE_KEY);
      const next = on === date ? Number(store.getMeta(SPAWN_START_COUNT_KEY) ?? "0") + 1 : 1;
      if (on !== date)
        store.setMeta(SPAWN_START_DATE_KEY, date);
      store.setMeta(SPAWN_START_COUNT_KEY, String(next));
      return next;
    } catch {
      return 1;
    }
  }
  noteSpawnRefusal(outcome, count, input) {
    if (this.observer)
      return;
    const name = outcome.reason === "SPAWN_FAILED" ? SPAWN_FAILED_EVENT : SPAWN_REFUSED_EVENT;
    const date = input?.at ?? null;
    try {
      this.counterpart.noteAdapterEvent(name, {
        reason: String(outcome.reason),
        code: outcome.code,
        count,
        escalate: outcome.escalate,
        date,
        session: input?.sessionId ?? null
      }, { dedupKey: `${name}:${String(outcome.reason)}:${date ?? "no-date"}` });
    } catch (err) {
      this.emit("adapter.spawn.record.failed", { code: codeOf(err) });
    }
  }
  spawnRefusals() {
    const out = {};
    if (this.observer) {
      for (const [reason, n] of this.volatileRefusals)
        out[reason] = n;
      return out;
    }
    try {
      for (const [key, value] of this.counterpart.store.metaWithPrefix(SPAWN_REFUSAL_PREFIX)) {
        const n = Number(value);
        if (n > 0)
          out[key.slice(SPAWN_REFUSAL_PREFIX.length)] = n;
      }
    } catch (err) {
      this.emit("adapter.spawn.refusals.failed", { code: codeOf(err) });
    }
    return out;
  }
  refusalCount(reason) {
    if (this.observer)
      return this.volatileRefusals.get(reason) ?? 0;
    try {
      return Number(this.counterpart.store.getMeta(`${SPAWN_REFUSAL_PREFIX}${reason}`) ?? "0");
    } catch {
      return 0;
    }
  }
  bumpRefusal(reason) {
    const next = this.refusalCount(reason) + 1;
    if (this.observer) {
      this.volatileRefusals.set(reason, next);
      return next;
    }
    try {
      this.counterpart.store.setMeta(`${SPAWN_REFUSAL_PREFIX}${reason}`, String(next));
    } catch (err) {
      this.emit("adapter.spawn.count.failed", { code: codeOf(err) });
    }
    return next;
  }
  clearRefusals() {
    this.volatileRefusals.clear();
    if (this.observer)
      return;
    try {
      const store = this.counterpart.store;
      for (const [key, value] of store.metaWithPrefix(SPAWN_REFUSAL_PREFIX)) {
        if (value !== "0")
          store.setMeta(key, "0");
      }
    } catch (err) {
      this.emit("adapter.spawn.count.failed", { code: codeOf(err) });
    }
  }
  record(name, input, data) {
    const row = { ...data, date: input.at ?? null, session: input.sessionId };
    this.emit(name, row);
    this.counterpart.noteAdapterEvent(name, row);
  }
  noteDeliveryWarning(name, data, input) {
    this.emit(name, data);
    try {
      const store = this.counterpart.store;
      const day = store.livedDay();
      const session = input?.sessionId ?? null;
      const date = input?.at ?? localDate(this.nowFn(), store.zone());
      const key = [name, String(data["hook"] ?? ""), String(data["part"] ?? ""), session ?? "", String(day)].join(":");
      this.counterpart.noteAdapterEvent(name, { ...data, date, session }, { dedupKey: key });
    } catch {}
  }
  emit(name, data) {
    const event = { at: this.nowFn(), name, data };
    this.ring.push(event);
    if (this.ring.length > EVENT_RING)
      this.ring.shift();
    try {
      this.onEvent?.(event);
    } catch {}
  }
}
function heldField(held) {
  if (held === undefined)
    return {};
  const pairs = Object.keys(held).sort().filter((k) => (held[k] ?? 0) > 0).map((k) => `${k}=${String(held[k])}`);
  return pairs.length === 0 ? {} : { held: pairs.join(",") };
}
function parseHeldField(value) {
  const out = {};
  if (typeof value !== "string")
    return out;
  for (const pair of value.split(",")) {
    const at = pair.lastIndexOf("=");
    if (at <= 0)
      continue;
    const n = Number(pair.slice(at + 1));
    if (Number.isInteger(n) && n > 0)
      out[pair.slice(0, at)] = n;
  }
  return out;
}
function substanceOf(turns) {
  let count = 0;
  let bytes = 0;
  let lastEntry;
  for (const turn of turns) {
    if ((turn.source ?? "conversation") !== "conversation")
      continue;
    bytes += Buffer.byteLength(turn.text, "utf8");
    if (turn.role !== "user")
      continue;
    if (turn.entry !== undefined && turn.entry === lastEntry)
      continue;
    lastEntry = turn.entry;
    count += 1;
  }
  return { turns: count, bytes };
}
function plainLine(r) {
  return reminderWords(r, false);
}
function reminderWords(r, forModel) {
  const max = TUNABLES.PLAIN_WHAT_MAX_CHARS;
  const words = r.what.length <= max ? r.what : `${r.what.slice(0, max - 1).trimEnd()}\u2026`;
  const asks = (r.asks ?? []).filter((a) => !words.includes(a));
  const said = asks.join(" ");
  const what = asks.length === 0 ? words : Buffer.byteLength(said) <= ASKS_BYTES ? `${words} \u2014 ${said}` : forModel ? CONDITION_LINE : words;
  if (r.crossFrom !== undefined)
    return `${r.crossFrom}: ${what}, due ${r.precision === "day" ? readableDate(r.lastDay) : `by ${readableDate(r.lastDay)}`} (not said yet: no session there while it was due)`;
  if (r.late === true)
    return `This was for ${readableDate(r.lastDay)}: ${what}`;
  if (r.beat === "day")
    return `Today: ${what}`;
  if (r.beat === "last-day")
    return `Last day today: ${what}`;
  if (r.precision === "month")
    return `This month: ${what}`;
  return `Until ${readableDate(r.lastDay)}: ${what}`;
}
function plainContextLine(r) {
  return `Their reminder \u2014 ${reminderWords(r, true)} [${r.memoryId}]`;
}
function codeOf(err) {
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

export { LOG_DAYS, openLog, readLog, logDates, clearLog, logReading, PROMPT_MARK_WINDOW_MS, PROMPT_MARK_STAMP_MS, MARKED_NEAR_MS, PAUSE_NOTE_PREFIX, pauseNoteLine, vouchedStarts, matchMarks, pausedRides, WRITE_UP_OPEN, WRITE_UP_CLOSE, WRITE_UP_TOOL, WRITE_UP_ASK_DATE_KEY, WRITE_UP_ASK_COUNT_KEY, WRITE_UP_SHORT_LINE, writeUpPointer, SPAWN_REFUSAL_PREFIX, SPAWN_START_DATE_KEY, SPAWN_START_COUNT_KEY, Lifecycle, heldField, parseHeldField, substanceOf, plainLine, plainContextLine, codeOf };
