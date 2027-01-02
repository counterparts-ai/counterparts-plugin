// @bun
import {
  nightRowTimeoutMs,
  planNightRunner
} from "./chunk-07a7a325.js";
import {
  staleWindowsLine
} from "./chunk-ee10cbbf.js";
import {
  KNOWN_HELD_TYPES,
  NOTICE_OPENER,
  NO_ARRIVAL,
  SESSION_NOTICE_BUDGET_MS,
  STOP_ASK_OPENER,
  checkoutIsGraded,
  doctorFindings,
  noticeMessage,
  readCheckout,
  readWakeArrival,
  startedByHost
} from "./chunk-411b4fc9.js";
import {
  CHECK_LOG_WAKE_LINE,
  TRANSCRIPTS_NOTICE,
  TRANSCRIPTS_NOTICE_KEY,
  TRANSCRIPTS_OFF_KEY,
  hostTranscripts,
  projectSlug,
  transcriptIndexExists
} from "./chunk-1413eeb3.js";
import {
  Lifecycle,
  codeOf,
  pauseNoteLine,
  plainContextLine,
  plainLine
} from "./chunk-b39c8301.js";
import {
  heldList,
  heldWakeLine
} from "./chunk-317e8952.js";
import {
  spawnDetached
} from "./chunk-0c6a4bdd.js";
import {
  NOTHING_OWED_BEFORE_KEY,
  catchUpOf,
  catchUpWords,
  owedBefore
} from "./chunk-380983a1.js";
import {
  wakeMeaningLine
} from "./chunk-9b4d69b5.js";
import {
  ONE_TAG_LINE,
  tagLead
} from "./chunk-0d94b435.js";
import {
  UPDATE_ROOM_MARGIN,
  pluginUpdateLine,
  updateLineInputHere,
  updateNoticeLine,
  urgentUpdateLine
} from "./chunk-ebc4b707.js";
import {
  upperFirst,
  windowStep
} from "./chunk-85a9ca6e.js";
import {
  scopeCommand,
  scopeCommandContext,
  stanceOfMode
} from "./chunk-dd0f420a.js";
import {
  TUNABLES as TUNABLES2
} from "./chunk-a28ac745.js";
import {
  CHECKOUT_EVENT,
  ENVELOPE_GAVE_WAY_EVENT,
  ENVELOPE_OVERCAP_EVENT,
  INJECTION_OVERBUDGET_EVENT,
  NOTICE_DROPPED_EVENT,
  WAKE_DELIVERED_EVENT,
  WAKE_INJECTED_EVENT
} from "./chunk-8fc1e08a.js";
import {
  NON_INTERACTIVE_ENTRYPOINTS,
  decideUpdateNotice,
  installedBuild,
  isLive,
  markUpdateNoticeShown,
  readSession,
  recordSession,
  stampSessionOpened
} from "./chunk-ade0ea37.js";
import {
  PRONOUN_RULE,
  coverFinish,
  meetingHold,
  newNightRunId
} from "./chunk-ba607c3a.js";
import {
  CODE_TAB_ENTRYPOINT,
  isDesktopScratchWorkspace
} from "./chunk-92f1ae95.js";
import {
  DREAM_TUNABLES
} from "./chunk-ef0f0ec8.js";
import {
  cardsWriting
} from "./chunk-c6ee7cae.js";
import {
  DATED_ASK_CLAUSE
} from "./chunk-dd282404.js";
import {
  TUNABLES
} from "./chunk-db8e1fe7.js";
import {
  isDirectoryScope,
  openThread,
  projectFolder
} from "./chunk-3400e54b.js";
import {
  LEVEL_ASK_CLAUSE
} from "./chunk-f6b7d8de.js";
import {
  localDate
} from "./chunk-04a2ee62.js";

// src/adapters/claude-code/noticing.ts
var READS = ["letter", "page", "document"];
var SENDS = ["sentLetter", "post"];
var LETTER_READ = /(^|__)(read_inbox|read_thread|read_message|open_message)$/;
var LETTER_SENT = /(^|__)send_message$/;
var WEB_FETCH = /^WebFetch$|(^|__)web_?fetch$/i;
var REMEMBER = /(^|__)remember$/;
var REMEMBER_OLD = /counterparts[^_]*__note$/;
var DOCUMENT = /\bpdftotext\b|\.pdf\b|\.epub\b/i;
var DOCUMENT_PATH = /\.(pdf|epub)$/i;
var TOOL_RESULTS = /tool-results\//;
function classifyCall(call, settings) {
  const { name, arg } = call;
  if (REMEMBER.test(name) || REMEMBER_OLD.test(name))
    return "remember";
  if (LETTER_READ.test(name))
    return "letter";
  if (LETTER_SENT.test(name))
    return "sentLetter";
  if (WEB_FETCH.test(name))
    return "page";
  if ((name === "Agent" || name === "Task") && arg === "web-fetch")
    return "page";
  if (name === "Read" && arg !== undefined && DOCUMENT_PATH.test(arg) && !TOOL_RESULTS.test(arg))
    return "document";
  if (name === "Bash" && arg !== undefined && !TOOL_RESULTS.test(arg)) {
    if (settings.bashOutgoing.some((p) => p.test(arg)))
      return "post";
    if (settings.bashPatterns.some((p) => p.test(arg)))
      return "page";
    if (DOCUMENT.test(arg))
      return "document";
  }
  return null;
}
var EMPTY_STATE = { would: 0, nudged: 0, taken: 0, quiet: 0, at: 0 };
function scanAtStop(calls, state, settings, opts) {
  const last = calls.length === 0 ? undefined : calls[calls.length - 1]?.id;
  let start = 0;
  if (state.mark !== undefined) {
    const at = calls.findIndex((c) => c.id === state.mark);
    if (at === -1) {
      if (last === undefined || last === state.mark)
        return { next: null, say: null, outcome: "none" };
      return { next: { ...state, mark: last, pending: false, at: opts.now }, say: null, outcome: "lost-mark" };
    }
    start = at + 1;
  }
  const fresh = calls.slice(start).map((c) => classifyCall(c, settings));
  if (fresh.length === 0) {
    if (state.pending === true) {
      const { pending: _answered, ...rest } = state;
      return { next: { ...rest, at: opts.now }, say: null, outcome: "none" };
    }
    return { next: null, say: null, outcome: "none" };
  }
  let { would, nudged, taken, quiet } = state;
  let pending = state.pending === true;
  let nudgedAt = state.nudgedAt;
  const wrote = fresh.lastIndexOf("remember");
  if (pending) {
    if (wrote !== -1)
      taken += 1;
    pending = false;
  }
  const seen = fresh.some((k) => k !== null && k !== "remember");
  const unwritten = fresh.slice(wrote + 1).filter((k) => k !== null && k !== "remember");
  let say = null;
  let outcome = "none";
  if (unwritten.length > 0) {
    would += 1;
    outcome = "would";
    if (!opts.reFired) {
      const counts = {};
      for (const k of unwritten)
        counts[k] = (counts[k] ?? 0) + 1;
      say = counts;
      nudged += 1;
      pending = true;
      nudgedAt = opts.now;
      outcome = "nudged";
    }
  } else if (seen) {
    quiet += 1;
    outcome = "quiet";
  }
  const next = {
    ...last === undefined ? {} : { mark: last },
    ...nudgedAt === undefined ? {} : { nudgedAt },
    ...pending ? { pending: true } : {},
    would,
    nudged,
    taken,
    quiet,
    at: opts.now
  };
  return { next, say, outcome };
}
function plural(n, one, many) {
  return `${String(n)} ${n === 1 ? one : many}`;
}
var WORDS = {
  letter: ["letter", "letters"],
  page: ["page", "pages"],
  document: ["document", "documents"],
  sentLetter: ["letter", "letters"],
  post: ["post", "posts"]
};
function listed(counts, kinds) {
  return kinds.flatMap((k) => {
    const n = counts[k] ?? 0;
    return n > 0 ? [plural(n, WORDS[k][0], WORDS[k][1])] : [];
  });
}
function noticeLine(opener, counts) {
  const reads = listed(counts, READS);
  const sends = listed(counts, SENDS);
  const readTotal = READS.reduce((n, k) => n + (counts[k] ?? 0), 0);
  const readPart = reads.length === 0 ? "" : reads.length === 1 ? `read ${reads[0] ?? ""}` : `read ${plural(readTotal, "thing", "things")} (${reads.join(", ")})`;
  const sendPart = sends.length === 0 ? "" : `sent ${sends.join(", ")}`;
  const did = [readPart, sendPart].filter((s) => s.length > 0).join(" and ");
  const keep = sends.length === 0 ? "Keep what struck you with remember: the lines word for word, who wrote them, what surprised you, and your reaction, one memory each." : reads.length === 0 ? "Keep what you did toward whom with remember, one memory each." : "Keep what struck you, and what you did toward whom, with remember: the lines word for word, who wrote them, what surprised you, and your reaction, one memory each.";
  return `${opener} you ${did}. ${keep}`;
}
var NOTICE_HUMAN_LINE = "Counterparts: reminding the assistant to keep what it just read or sent.";
var NOTICING_META_PREFIX = "adapter.noticing.";
function noticingKey(sessionId) {
  return `${NOTICING_META_PREFIX}${sessionId}`;
}
var count = (v) => typeof v === "number" && Number.isFinite(v) && v >= 0 ? Math.floor(v) : 0;
function readNoticingState(raw) {
  if (raw === undefined)
    return EMPTY_STATE;
  let v;
  try {
    v = JSON.parse(raw);
  } catch {
    return EMPTY_STATE;
  }
  if (v === null || typeof v !== "object" || Array.isArray(v))
    return EMPTY_STATE;
  const r = v;
  return {
    ...typeof r["mark"] === "string" ? { mark: r["mark"] } : {},
    ...typeof r["nudgedAt"] === "number" ? { nudgedAt: r["nudgedAt"] } : {},
    ...r["pending"] === true ? { pending: true } : {},
    would: count(r["would"]),
    nudged: count(r["nudged"]),
    taken: count(r["taken"]),
    quiet: count(r["quiet"]),
    at: count(r["at"])
  };
}
function noticingTotals(store, sinceMs) {
  let sessions = 0;
  let would = 0;
  let nudged = 0;
  let taken = 0;
  let quiet = 0;
  for (const raw of store.metaWithPrefix(NOTICING_META_PREFIX).values()) {
    const s = readNoticingState(raw);
    if (s.at < sinceMs || s.would + s.nudged + s.taken + s.quiet === 0)
      continue;
    sessions += 1;
    would += s.would;
    nudged += s.nudged;
    taken += s.taken;
    quiet += s.quiet;
  }
  return { sessions, would, nudged, taken, quiet };
}
function noticingConsoleLine(t) {
  if (t.sessions === 0)
    return "Noticing at Stops (Claude Code): nothing read or sent this week.";
  return `Noticing at Stops (Claude Code), this week over ${plural(t.sessions, "session", "sessions")}: would ${String(t.would)}, nudged ${String(t.nudged)}, taken ${String(t.taken)}, quiet ${String(t.quiet)}`;
}
function compilePatterns(sources) {
  const out = [];
  for (const s of sources ?? []) {
    try {
      out.push(new RegExp(s));
    } catch {}
  }
  return out;
}
function noticingSettings(config) {
  const n = config.noticing;
  return {
    on: n?.enabled ?? TUNABLES2.NOTICING_ON,
    bashPatterns: compilePatterns(n?.bashPatterns),
    bashOutgoing: compilePatterns(n?.bashOutgoing)
  };
}

// src/adapters/claude-code/hooks.ts
import { existsSync } from "fs";
import { homedir } from "os";
import { join } from "path";
var HELD_UNKNOWN_EVENT = "adapter.transcript.held-unknown";
var HOOKS = [
  "session-start",
  "user-prompt-submit",
  "stop",
  "session-end",
  "pre-compact"
];
var WAKE_CHECK_ENV = "COUNTERPARTS_WAKE_CHECK";
var BOUNDARY_KIND = {
  stop: "stop",
  "session-end": "session-end",
  "pre-compact": "pre-compaction"
};
function isInteractive(input) {
  if (input.attended !== undefined)
    return input.attended;
  return input.entrypoint === undefined || !NON_INTERACTIVE_ENTRYPOINTS.has(input.entrypoint);
}
function passesOnNight(input) {
  return input.attended !== true && input.entrypoint !== undefined && NON_INTERACTIVE_ENTRYPOINTS.has(input.entrypoint);
}
function watchedAtStart(input) {
  return isInteractive(input) && input.nightRun !== true && input.source !== "compact";
}
var NO_PLAIN = { context: "", notices: [], due: [] };
function scopeAsk(folder, ctx) {
  return [
    SCOPE_ASK_OPEN,
    "No setting yet for this directory, so Counterparts is remembering here by default.",
    "Early on, ask the user once which they want: on, observer (reads and recalls, records",
    "nothing), or off (nothing at all). Record the answer with the `scope` tool (mode: on |",
    `observer | off), or with \`${scopeCommand(folder, "--on", ctx)}\` (\`--observer\` or \`--off\``,
    "in place of `--on`). Then do not ask again.",
    "</counterparts-scope>"
  ].join(`
`);
}
var SCOPE_ASK_OPEN = "<counterparts-scope>";
function besideWords(question, plain, meet = false) {
  const parts = [
    ...meet ? ["the first meeting's line"] : [],
    ...question ? ["the first-launch question"] : [],
    ...plain > 0 ? [`${String(plain)} plain reminder${plain === 1 ? "" : "s"}`] : []
  ];
  return parts.join(" and ");
}
var RATE_CLAUSE = "`rated` 0\u20133 each footnote shown since you last wrote, each with `lineEnough` true/false, and each `drewOn` id";
var OPEN_MEANS = "`unresolved` only when something is blocked (a decision you need from them, a promise, a dated check), plus `settlesWhen` if you can name what closes it";
var OPEN_TITLE_CHARS = 60;
var OPEN_LINE_MAX_CHARS = 520;
function openHereLine(open) {
  if (open.length === 0)
    return null;
  const clip = (t) => {
    const one = t.replace(/\s+/g, " ").trim();
    return one.length <= OPEN_TITLE_CHARS ? one : `${one.slice(0, OPEN_TITLE_CHARS - 1).trimEnd()}\u2026`;
  };
  const head = "Still open from this session \u2014 close any now answered with `updates` and `unresolved: false`: ";
  const items = [];
  for (const o of open) {
    const item = `"${clip(o.title)}" (${o.id})`;
    if (items.length > 0 && head.length + [...items, item].join("; ").length + 1 > OPEN_LINE_MAX_CHARS)
      break;
    items.push(item);
  }
  return `${head}${items.join("; ")}.`;
}
function stopAsk(sessionId, chapter, open = []) {
  const here = openHereLine(open);
  return [
    `${STOP_ASK_OPENER} 1) hand back what caught your attention since you last wrote, one idea each \u2014 what you read, what they said, what happened \u2014 with the counterparts session_end tool, session: ${sessionId}. \`handoff\` only if work here is unfinished (replaces yours); \`retireHandoff\` others now done, or yours if no \`handoff\`; \`updates\` anything dated or open now done; ${OPEN_MEANS}; ${RATE_CLAUSE}; ${DATED_ASK_CLAUSE}; ${LEVEL_ASK_CLAUSE}. ${PRONOUN_RULE}`,
    `2) Write chapter ${String(chapter)} with the counterparts chapter tool, session: ${sessionId}.`,
    ...here === null ? [] : [here]
  ].join(`
`);
}
var RESUME_WAKE_LINE = "Counterparts: this session was resumed; the wake it was handed when it started (above) still holds.";
function codeTabSessionLine(input) {
  if (input.entrypoint !== CODE_TAB_ENTRYPOINT || input.sessionId.length === 0)
    return null;
  return `Counterparts, Desktop's Code tab: if your counterparts tools take a \`session\` parameter, pass session: ${input.sessionId} on every call \u2014 it is how they know this session from a Desktop chat.`;
}
var STOP_HUMAN_LINE = "Counterparts: asking the assistant to write up this session's memories.";

class ClaudeCodeAdapter extends Lifecycle {
  nightArgs;
  scopeCommandCtx;
  install;
  projectsDir;
  inFlight = new Set;
  constructor(opts) {
    super(opts);
    this.nightArgs = opts.nightArgs;
    this.scopeCommandCtx = opts.scopeCommand;
    this.install = opts.install;
    this.projectsDir = opts.projectsDir;
  }
  sessionStart(input) {
    return this.guard("session-start", input, (out) => {
      const wantsAsk = this.scopeAskDue(input);
      const resumed = this.resumesToday(input);
      this.noteSession("start", input);
      const budget = this.config.injectionBudgetBytes;
      if (budget === undefined || this.config.injectionBudgetDefaulted === true) {
        this.emit("adapter.budget.unreported", budget === undefined ? {} : { defaulted: budget });
      }
      const markers = () => [this.onboardingMarker(input), this.storeMarker()];
      const woke = resumed ? this.resumeWake(input) : this.composeWake(input, budget, markers);
      if (!resumed)
        this.noteSinceWoke(input);
      const watched = watchedAtStart(input);
      const plain = watched ? this.plainFor(input, { cross: true }) : NO_PLAIN;
      const codeTab = codeTabSessionLine(input);
      const meaning = resumed || !watched ? null : this.meaningLine(input);
      const stale = resumed || !watched ? null : this.staleWindowsLine(input);
      const fitsUnder = (above) => (line) => {
        const lines = [codeTab, ...above, line].filter((l) => l !== null);
        const bytes = woke.bytes + Buffer.byteLength(`${this.nowLine()}
${lines.join(`
`)}
${plain.context}`, "utf8");
        return bytes <= TUNABLES2.HOST_OUTPUT_CHARS - UPDATE_ROOM_MARGIN;
      };
      const urgent = resumed || !watched ? null : this.updateLine(input, "urgent", { fits: fitsUnder([stale, meaning]) });
      const maintenance = [stale, urgent, meaning].filter((l) => l !== null).length;
      const update = resumed || !watched || maintenance >= 3 || meaning !== null && this.install === "plugin" ? null : this.updateLine(input, "notice", { fits: fitsUnder([stale, urgent, meaning]), urgentSaid: urgent !== null });
      const held = !watched ? null : this.heldLine();
      const checkLog = resumed || !watched || this.observer || !transcriptIndexExists(this.counterpart.store.dir) ? null : ((line) => fitsUnder([stale, urgent, meaning, update, held])(line) ? line : null)(CHECK_LOG_WAKE_LINE);
      const leadLines = [codeTab, stale, urgent, meaning, update, held, checkLog].filter((l) => l !== null);
      const tags = tagLead(woke.tags ?? markers(), woke.text, woke.tagged === true);
      const lead = `${woke.text.length === 0 && plain.context.length === 0 && leadLines.length === 0 ? "" : `${this.nowLine()}
`}${ONE_TAG_LINE ? "" : tags}${leadLines.map((l) => `${l}
`).join("")}${plain.context}${ONE_TAG_LINE ? tags : ""}`;
      const sent = woke.bytes + Buffer.byteLength(lead, "utf8");
      const rides = plain.due.length > 0 && sent <= TUNABLES2.HOST_OUTPUT_CHARS && Buffer.byteLength(plain.notices.join(`
`), "utf8") <= TUNABLES2.HOST_OUTPUT_CHARS;
      const room = {
        form: rides ? "json" : "plain",
        spent: sent,
        limit: TUNABLES2.HOST_OUTPUT_CHARS,
        cost: (t) => Buffer.byteLength(t, "utf8"),
        plain: rides ? plain.due.length : 0
      };
      if (budget !== undefined && sent > budget) {
        this.noteDeliveryWarning(INJECTION_OVERBUDGET_EVENT, { hook: "session-start", bytes: sent, budget }, input);
      }
      this.record(WAKE_INJECTED_EVENT, input, {
        ok: woke.ok,
        reason: woke.reason,
        bytes: woke.bytes,
        budget: budget ?? null,
        sentinel: woke.sentinel !== null,
        preface: woke.preface !== null,
        scopeRegistry: this.scopeTrouble,
        interactive: isInteractive(input) && input.nightRun !== true,
        folder: isDirectoryScope(input.scope) ? projectFolder(input.scope) : null,
        resumed,
        ...input.nightRun === true ? {} : { lined: woke.lined?.length ?? 0 },
        ...woke.shape === undefined ? {} : {
          ...Object.fromEntries(Object.entries(woke.shape.sections).map(([k, n]) => [`sec_${k}`, n])),
          pageRung: woke.shape.page,
          assembled: woke.shape.assembled
        }
      });
      const meet = watched ? this.deliverMeetLine(input, room) : "";
      const meetBytes = meet.length === 0 ? 0 : room.cost(`

${meet}`);
      const scope = wantsAsk && !this.meetPending(input) ? this.deliverScopeAsk(input, { ...room, spent: room.spent + meetBytes }) : "";
      const chosen = [meet, scope].filter((a) => a.length > 0).join(`

`);
      const chosenBytes = chosen.length === 0 ? 0 : room.cost(`

${chosen}`);
      const writeUp = this.deliverWriteUpAsk(input, room.spent + chosenBytes, {
        limit: room.limit,
        cost: room.cost,
        beside: besideWords(scope.length > 0, room.plain, meet.length > 0)
      });
      const asks = [chosen, writeUp].filter((a) => a.length > 0).join(`

`);
      return {
        ...out,
        ok: woke.ok,
        reason: woke.reason,
        injection: `${lead}${woke.text}`,
        bytes: woke.bytes,
        sentinel: woke.sentinel,
        ask: asks.length === 0 ? null : asks,
        ...plain.due.length === 0 ? {} : { notices: plain.notices, plain: plain.due }
      };
    });
  }
  resumesToday(input) {
    if (input.source !== "resume" || input.sessionId.length === 0 || input.nightRun === true)
      return false;
    try {
      const record = readSession(this.counterpart.store.dir, input.sessionId);
      if (record === null || record.wakeSentinel === undefined || record.wakeSentinel.length === 0)
        return false;
      const zone = this.counterpart.store.zone();
      const today = input.at ?? localDate(this.nowFn(), zone);
      return localDate(record.startedAt, zone) === today;
    } catch {
      return false;
    }
  }
  resumeWake(input) {
    const room = TUNABLES2.HOST_OUTPUT_CHARS - Buffer.byteLength(`${RESUME_WAKE_LINE}
`, "utf8");
    const since = this.sinceLine(input, room, { resumed: true });
    const text = since.length === 0 ? RESUME_WAKE_LINE : `${RESUME_WAKE_LINE}
${since}`;
    return { text, ok: true, reason: "resumed", bytes: Buffer.byteLength(text, "utf8"), sentinel: null, preface: null };
  }
  scopeAskDue(input) {
    if (this.scope.mode !== "unset")
      return false;
    if (this.observer) {
      this.emit("adapter.scope.ask.skipped", { reason: "observer" });
      return false;
    }
    if (input.sessionId.length === 0 || input.nightRun === true)
      return false;
    if (isDesktopScratchWorkspace(input.scope)) {
      this.emit("adapter.scope.ask.skipped", { reason: "scratch-workspace" });
      return false;
    }
    try {
      return readSession(this.counterpart.store.dir, input.sessionId)?.askedScope !== true;
    } catch {
      return false;
    }
  }
  deliverMeetLine(input, room) {
    const line = this.onboardingLine(input);
    if (line === null)
      return "";
    const need = room.cost(`

${line.text}`);
    if (room.spent + need > room.limit) {
      this.emit("adapter.meet.deferred", { kind: line.kind, wakeBytes: room.spent, budget: room.limit, need, form: room.form });
      return "";
    }
    line.commit();
    return line.text;
  }
  deliverScopeAsk(input, room) {
    const ask = scopeAsk(input.scope, this.scopeCommandCtx ?? scopeCommandContext({ configPath: this.configPath, pluginRoot: null, home: homedir() }));
    const need = room.cost(`

${ask}`);
    if (room.spent + need > room.limit) {
      this.emit("adapter.scope.ask.deferred", {
        wakeBytes: room.spent,
        budget: room.limit,
        need,
        form: room.form
      });
      this.noteDeliveryWarning(ENVELOPE_GAVE_WAY_EVENT, { hook: "session-start", part: "question", form: room.form }, input);
      return "";
    }
    const marked = recordSession(this.counterpart.store.dir, {
      sessionId: input.sessionId,
      scope: input.scope,
      phase: "start",
      at: this.nowFn(),
      askedScope: true,
      ...this.recordStamp()
    });
    this.emit("adapter.scope.ask", { bytes: Buffer.byteLength(`

${ask}`, "utf8"), recorded: marked !== null });
    return ask;
  }
  userPromptSubmit(input) {
    return this.guard("user-prompt-submit", input, (out) => {
      this.notePrompt(input);
      if (input.sessionId.length > 0 && readSession(this.counterpart.store.dir, input.sessionId) !== null) {
        this.noteSession("boundary", input);
      }
      this.checkWakeArrival(input);
      const text = input.prompt ?? "";
      const byHost = isInteractive(input) && startedByHost(text);
      const plain = isInteractive(input) && !byHost ? this.plainFor(input) : NO_PLAIN;
      const waiting = plain.due;
      const told = plain.due.length === 0 ? {} : { notices: plain.notices, plain: plain.due };
      const dream = this.dreamLines(input, byHost);
      const context = `${plain.context}${dream.text}`;
      if (dream.told !== null)
        Object.assign(told, { dream: dream.told });
      if (dream.note !== null)
        Object.assign(told, { dreamNote: dream.note });
      if (text.trim().length === 0) {
        return { ...out, ok: true, reason: "empty-prompt", injection: `${this.nowLine()}${context.length === 0 ? "" : `
${context.trimEnd()}`}`, ...told };
      }
      if (input.nightRun === true) {
        return { ...out, ok: true, reason: "night-run", injection: `${this.nowLine()}${context.length === 0 ? "" : `
${context.trimEnd()}`}`, ...told };
      }
      const budgetBytes = this.recallRoom(input, context);
      const result = this.recallTurn(input, text, {
        ...budgetBytes === undefined ? {} : { budgetBytes },
        ...waiting.length === 0 && plain.held === undefined ? {} : { withhold: new Set([...waiting.map((r) => r.memoryId), ...plain.held ?? []]) },
        ...byHost ? { noCues: true } : {},
        startedBy: !isInteractive(input) ? "unattended" : byHost ? "host" : "person"
      });
      const decision = result.decision;
      const recallBudget = budgetBytes ?? this.config.injectionBudgetBytes ?? TUNABLES.BUDGET_BYTES;
      const recallBytes = Buffer.byteLength(result.injection, "utf8");
      const spent = Buffer.byteLength(`${this.nowLine()}
${context}`, "utf8") + recallBytes;
      const since = this.sinceLine(input, Math.min(recallBudget - recallBytes, TUNABLES2.HOST_OUTPUT_CHARS - spent));
      const lines = since.length === 0 ? context : `${context}${since}
`;
      const taken = since.length === 0 ? 0 : Buffer.byteLength(`${since}
`, "utf8");
      const cards = this.personCardsNamed(input, text, result, Math.min(recallBudget - recallBytes, TUNABLES2.HOST_OUTPUT_CHARS - spent) - taken - 1, !isInteractive(input) ? "unattended" : byHost ? "host" : "person");
      const under = cards.length === 0 ? "" : `
${cards}`;
      return {
        ...out,
        ok: true,
        reason: decision.reason,
        injection: result.injection.length === 0 ? `${this.nowLine()}${lines.length === 0 ? "" : `
${lines.trimEnd()}`}${under}` : `${this.nowLine()}
${lines}${result.injection}${under}`,
        bytes: decision.bytes,
        sentinel: decision.sentinel,
        surfaced: decision.surfaced,
        footnotes: decision.footnotes,
        ...told
      };
    });
  }
  recallRoom(input, context) {
    const configured = this.config.injectionBudgetBytes;
    const base = configured ?? TUNABLES.BUDGET_BYTES;
    const extras = Buffer.byteLength(`${this.nowLine()}
${context}`, "utf8");
    const room = Math.max(0, TUNABLES2.HOST_OUTPUT_CHARS - extras);
    if (room >= base)
      return configured;
    this.noteDeliveryWarning(ENVELOPE_GAVE_WAY_EVENT, { hook: "user-prompt-submit", part: "recall", budget: room, base }, input);
    return room;
  }
  dreamLines(input, byHost = false) {
    const none = { text: "", told: null, note: null };
    if (this.observer || input.at === undefined || input.nightRun === true || input.sessionId.length === 0)
      return none;
    if (passesOnNight(input)) {
      this.passOnNight(input);
      return none;
    }
    if (!isInteractive(input) || byHost) {
      this.startUnwatched(input);
      return none;
    }
    try {
      const dreams = this.counterpart.dreams;
      dreams.resetAutoOnce();
      const note = dreams.autoResetNotice();
      const lines = [...dreams.raiseLines({ session: input.sessionId })];
      if (note !== null)
        lines.push(note.context);
      lines.push(...this.nightHandBack(input));
      const pending = this.counterpart.reflections.pendingShare({ session: input.sessionId });
      if (pending !== null) {
        const record = pending.session === null ? null : readSession(this.counterpart.store.dir, pending.session);
        if (record === null || !isLive(record, this.nowFn())) {
          const carried = this.counterpart.reflections.carryLine({ session: input.sessionId, reflection: pending.id });
          if (carried !== null)
            lines.push(carried);
        }
      }
      let offer = dreams.offer({ at: input.at, session: input.sessionId });
      if (offer === null)
        this.catchUpWhenOwed(input);
      if (offer !== null && offer.headless) {
        const started = dreams.claimOffer(offer) ? this.startNightRun(input, offer) : null;
        if (started === null)
          offer = null;
        else if (!started) {
          const again = dreams.offer({ at: input.at, session: input.sessionId });
          offer = again !== null && !again.headless ? again : null;
        }
      }
      let told = null;
      let asked = false;
      if (offer !== null) {
        if (offer.notice !== null)
          told = { notice: offer.notice, context: offer.context, offer: offer.headless ? null : offer };
        asked = told !== null || dreams.claimOffer(offer);
        if (asked)
          lines.push(offer.context);
      } else {
        const held = dreams.heldTold(input.at, input.sessionId);
        if (held !== null) {
          told = { notice: held.notice, context: held.context, offer: null, held: held.run };
          lines.push(held.context);
        }
      }
      if (lines.length > 0)
        this.emit("adapter.dream.lines", { asked, raised: lines.length - (asked ? 1 : 0) });
      return { text: lines.map((l) => `${l}
`).join(""), told, note };
    } catch {
      return none;
    }
  }
  passOnNight(input) {
    if (input.at === undefined)
      return;
    try {
      const offer = this.counterpart.dreams.offer({ at: input.at, session: input.sessionId });
      if (offer?.headless === true)
        this.emit("adapter.dream.unwatched", { started: false, passed: "headless", entrypoint: input.entrypoint ?? null });
    } catch {}
  }
  startUnwatched(input) {
    if (input.at === undefined)
      return;
    try {
      const dreams = this.counterpart.dreams;
      dreams.resetAutoOnce();
      const offer = dreams.offer({ at: input.at, session: input.sessionId });
      if (offer === null) {
        const started2 = this.catchUpWhenOwed(input);
        if (started2)
          this.emit("adapter.dream.unwatched", { started: started2, catchUpOnly: true, entrypoint: input.entrypoint ?? null });
        return;
      }
      if (!offer.headless || !dreams.claimOffer(offer))
        return;
      const started = this.startNightRun(input, offer);
      const night = dreams.nightRun();
      if (started && night !== null && night.state === "started")
        dreams.holdTold({ run: night.run, date: input.at });
      this.emit("adapter.dream.unwatched", { started, entrypoint: input.entrypoint ?? null });
    } catch {}
  }
  catchUpWhenOwed(input) {
    if (input.at === undefined)
      return false;
    try {
      const dreams = this.counterpart.dreams;
      const offer = dreams.catchUpOffer({ at: input.at, session: input.sessionId });
      if (offer === null)
        return false;
      const store = this.counterpart.store;
      if (store.getMeta(NOTHING_OWED_BEFORE_KEY) === input.at)
        return false;
      const owed = owedBefore(this.counterpart, input.at, this.writeUpFolders());
      if (owed === null)
        return false;
      if (owed === 0) {
        store.setMeta(NOTHING_OWED_BEFORE_KEY, input.at);
        return false;
      }
      const whole = DREAM_TUNABLES.OWED_COUNTS_AS_NEW && offer.dreamSkipped === "too-little-new" && offer.fresh + owed >= DREAM_TUNABLES.MIN_NEW;
      const { dreamSkipped: _skipped, ...asWhole } = offer;
      const chosen = whole ? asWhole : offer;
      if (!dreams.claimOffer(chosen))
        return false;
      const started = this.startNightRun(input, chosen, whole);
      this.emit("adapter.night.catch-up-only", { started, owed, dream: chosen.dreamSkipped ?? null, ...whole ? { owedAsNew: owed, fresh: offer.fresh } : {} });
      return started;
    } catch {
      return false;
    }
  }
  claimHeld(input, run) {
    try {
      const claimed = this.counterpart.dreams.claimHeldTold(run, input.sessionId);
      this.emit(claimed ? "adapter.dream.told" : "adapter.dream.lost", { state: "held", session: input.sessionId });
      return claimed;
    } catch {
      return false;
    }
  }
  claimDreamNote(input) {
    try {
      return this.counterpart.dreams.claimAutoResetNotice(input.sessionId);
    } catch {
      return false;
    }
  }
  startNightRun(input, offer, owedAsNew = false) {
    const dreams = this.counterpart.dreams;
    const store = this.counterpart.store;
    const run = newNightRunId();
    const kind = offer.reflects !== null ? { kind: "reflection", dream: offer.reflects } : offer.dreamSkipped !== undefined ? { kind: "night", dreamSkipped: offer.dreamSkipped } : owedAsNew ? { kind: "night", owedAsNew: true } : { kind: "night" };
    const cards = cardsWriting(store) === "on";
    const base = {
      run,
      date: offer.at,
      kind: kind.kind,
      session: input.sessionId,
      startedAt: store.now(),
      timeoutMs: nightRowTimeoutMs(this.config, kind.kind, cards),
      endedAt: null,
      reason: null,
      detail: null,
      code: null,
      dream: null,
      reflection: null,
      ...offer.dreamSkipped === undefined ? {} : {
        children: [
          { child: "dream", code: null, ms: 0, skipped: offer.dreamSkipped },
          { child: "reflection", code: null, ms: 0, skipped: offer.dreamSkipped }
        ]
      }
    };
    const couldNot = (reason, detail) => {
      dreams.recordNightRun({ ...base, state: "could-not-start", endedAt: store.now(), reason, detail });
      this.emit("adapter.night.failed", { run, reason, detail });
      return false;
    };
    try {
      const plan = planNightRunner({
        config: this.config,
        command: this.command,
        args: this.nightArgs,
        run,
        session: input.sessionId,
        scope: input.scope,
        kind,
        cards,
        ...this.configPath === undefined ? {} : { configPath: this.configPath }
      });
      if (!plan.ok)
        return couldNot(plan.reason === "NO_RUNNER" ? "runner" : "refused", plan.reason);
      const out = spawnDetached({ ...plan, reason: "ready" }, {
        ...this.spawner === undefined ? {} : { spawner: this.spawner },
        onEvent: (name, data) => this.emit(`night.${name}`, data)
      });
      if (!out.started)
        return couldNot("runner", out.code ?? String(out.reason));
      dreams.recordNightRun({ ...base, state: "started" });
      this.emit("adapter.night.started", { run, pid: out.pid, kind: kind.kind, entrypoint: input.entrypoint ?? null, ...offer.dreamSkipped === undefined ? {} : { dreamSkipped: offer.dreamSkipped } });
      return true;
    } catch (err) {
      return couldNot("runner", codeOf(err));
    }
  }
  nightHandBack(input) {
    const dreams = this.counterpart.dreams;
    const night = dreams.nightRun();
    if (night === null || night.state === "started" || night.state === "could-not-start")
      return [];
    if (night.dream === null && night.reflection === null && (night.spills ?? 0) === 0)
      return [];
    if (night.handedAt !== undefined)
      return [];
    const claimed = dreams.claimNightHandBack(night.run, input.sessionId);
    dreams.recordNightRun({ ...night, handedAt: this.counterpart.store.now() });
    if (!claimed)
      return [];
    const out = [];
    const line = dreams.nightHandBackLine(night);
    if (line !== null)
      out.push(line);
    if (night.reflection !== null) {
      const share = this.counterpart.reflections.carryLine({ session: input.sessionId, reflection: night.reflection });
      if (share !== null)
        out.push(share);
    }
    const spill = dreams.nightSpillLine(night);
    if (spill !== null)
      out.push(spill);
    try {
      const cu = catchUpOf(this.counterpart.store, night.run);
      if (cu !== null && cu.granted > 0) {
        out.push(`Counterparts: before it dreamed, the nightly run caught up on sessions that had ended before they were written up \u2014 ${catchUpWords(cu)}. Nothing to do; mention it only if asked.`);
      }
    } catch {}
    this.emit("adapter.night.handed", { run: night.run, lines: out.length });
    return out;
  }
  claimDream(input, offer) {
    try {
      const claimed = this.counterpart.dreams.claimOffer(offer);
      this.emit(claimed ? "adapter.dream.told" : "adapter.dream.lost", { state: offer.state, session: input.sessionId });
      return claimed;
    } catch {
      return false;
    }
  }
  updateNotice(input) {
    if (this.observer || input.sessionId.length === 0 || !isInteractive(input))
      return null;
    try {
      const decision = decideUpdateNotice(this.counterpart.store.dir, {
        sessionId: input.sessionId,
        installed: installedBuild(),
        ...this.install === undefined || this.install === "npm" ? {} : { remedy: `${upperFirst(windowStep(this.install, input.entrypoint === CODE_TAB_ENTRYPOINT))}.` }
      });
      if (decision.reason === "due" || decision.reason === "failed") {
        this.emit("adapter.update.notice", {
          reason: decision.reason,
          matchedBy: decision.matchedBy,
          servers: decision.servers,
          hookPpid: decision.hookPpid
        });
      }
      return decision.message;
    } catch {
      return null;
    }
  }
  transcriptsNotice(input) {
    if (this.observer || this.install !== "npm" || this.projectsDir === undefined || input.sessionId.length === 0 || !isInteractive(input) || input.nightRun === true)
      return null;
    try {
      if (startedByHost(input.prompt ?? ""))
        return null;
      if (!existsSync(join(this.projectsDir, projectSlug(input.scope))))
        return null;
      const store = this.counterpart.store;
      if ((store.getMeta(TRANSCRIPTS_NOTICE_KEY) ?? "").length > 0)
        return null;
      const sw = hostTranscripts({ config: this.config, env: process.env, route: this.install, asked: store.getMeta(TRANSCRIPTS_OFF_KEY) });
      return sw.on ? TRANSCRIPTS_NOTICE : null;
    } catch {
      return null;
    }
  }
  markTranscriptsNotice(input) {
    if (this.observer || input.sessionId.length === 0)
      return false;
    try {
      const at = new Date(this.counterpart.store.now()).toISOString();
      const set = this.counterpart.store.updateMeta(TRANSCRIPTS_NOTICE_KEY, (current) => current === undefined || current.length === 0 ? at : undefined);
      const claimed = set === at;
      this.emit("adapter.transcripts.notice", { reason: claimed ? "shown" : "already" });
      return claimed;
    } catch {
      return false;
    }
  }
  markUpdateNotice(input) {
    if (this.observer || input.sessionId.length === 0)
      return false;
    const marked = markUpdateNoticeShown(this.counterpart.store.dir, input.sessionId);
    this.emit("adapter.update.notice", { reason: marked ? "shown" : "mark-failed" });
    return marked;
  }
  stampOpened(input) {
    if (this.observer || input.sessionId.length === 0)
      return false;
    return stampSessionOpened(this.counterpart.store.dir, input.sessionId, {
      build: installedBuild(),
      hookPpid: process.ppid,
      at: Date.now()
    });
  }
  boundary(hook, input) {
    return this.guard(hook, input, (out) => this.claim(hook, input, out));
  }
  stop(input) {
    return this.guard("stop", input, (out) => {
      const claimed = this.claim("stop", input, out);
      this.noteSession("boundary", input);
      this.checkWakeArrival(input, { final: true });
      const asked = input.nightRun !== true ? this.askAtStop(input) : null;
      const noticed = this.noticeAtStop(input);
      const ask = noticed === null ? asked : asked === null ? noticed : `${asked}
${noticed}`;
      const spawn = this.spawnWorker(input);
      return { ...claimed, ask, spawn };
    });
  }
  sessionEnd(input) {
    return this.guard("session-end", input, (out) => {
      const claimed = this.claim("session-end", input, out);
      this.noteSession("end", input);
      this.noteTail(input);
      return { ...claimed, spawn: this.spawnWorker(input) };
    });
  }
  preCompact(input) {
    return this.guard("pre-compact", input, (out) => {
      const claimed = this.claim("pre-compact", input, out);
      this.noteTail(input);
      return claimed;
    });
  }
  hook(name, input) {
    switch (name) {
      case "session-start":
        return this.sessionStart(input);
      case "user-prompt-submit":
        return this.userPromptSubmit(input);
      case "stop":
        return this.stop(input);
      case "session-end":
        return this.sessionEnd(input);
      case "pre-compact":
        return this.preCompact(input);
    }
  }
  claim(hook, input, out) {
    this.logUnknownHeld(input);
    const captured = this.captureBoundary(hook, BOUNDARY_KIND[hook], input);
    return { ...out, ok: true, reason: captured.reason, spansAppended: captured.spansAppended };
  }
  logUnknownHeld(input) {
    try {
      for (const [type, lines] of Object.entries(input.held ?? {})) {
        if (KNOWN_HELD_TYPES.includes(type))
          continue;
        this.emit(HELD_UNKNOWN_EVENT, { type, lines });
      }
    } catch {}
  }
  askAtStop(input) {
    if (input.reFired === true)
      return null;
    const hold = meetingHold(this.counterpart.store, input.sessionId, this.nowFn());
    if (hold === "running") {
      this.emit("adapter.ask.held", { by: "meeting" });
      return null;
    }
    if (hold === "finished") {
      try {
        coverFinish(this.counterpart.store);
      } catch {}
      this.paceAsk(input, { coveredBy: "meeting" });
      return null;
    }
    const chapter = this.paceAsk(input);
    if (chapter === null)
      return null;
    const ask = stopAsk(input.sessionId, chapter, this.openHere(input.sessionId));
    const paused = this.takePauseNote(input.sessionId);
    return paused === null ? ask : `${ask}
${pauseNoteLine(paused, this.counterpart.store.zone())}`;
  }
  noticeAtStop(input) {
    try {
      if (input.nightRun === true || this.observer || input.sessionId.length === 0)
        return null;
      if (!isInteractive(input) || input.turnsUnread === true || input.toolCalls === undefined)
        return null;
      const settings = noticingSettings(this.config);
      if (!settings.on)
        return null;
      const calls = input.toolCalls;
      const store = this.counterpart.store;
      const now = this.nowFn();
      let done = null;
      let fresh = false;
      store.updateMeta(noticingKey(input.sessionId), (raw) => {
        fresh = raw === undefined;
        const scan2 = scanAtStop(calls, readNoticingState(raw), settings, { reFired: input.reFired === true, now });
        done = scan2;
        return scan2.next === null ? undefined : JSON.stringify(scan2.next);
      });
      const scan = done;
      if (scan === null)
        return null;
      if (scan.outcome !== "none") {
        const said = scan.say === null ? 0 : Object.values(scan.say).reduce((n, v) => n + (v ?? 0), 0);
        this.emit("adapter.noticing", { outcome: scan.outcome, reFired: input.reFired === true, said });
      }
      if (fresh && scan.next !== null)
        this.pruneNoticing(now);
      return scan.say === null ? null : noticeLine(NOTICE_OPENER, scan.say);
    } catch (err) {
      this.emit("adapter.noticing.failed", { code: codeOf(err) });
      return null;
    }
  }
  pruneNoticing(now) {
    try {
      const store = this.counterpart.store;
      const before = now - TUNABLES2.NOTICING_ROW_DAYS * 86400000;
      for (const [key, raw] of store.metaWithPrefix(NOTICING_META_PREFIX)) {
        if (readNoticingState(raw).at < before)
          store.updateMeta(key, () => null);
      }
    } catch {}
  }
  openHere(sessionId) {
    const max = TUNABLES2.STOP_OPEN_MAX;
    if (!(max > 0))
      return [];
    try {
      const store = this.counterpart.store;
      return store.openThreadsOfSession(sessionId, max * 4).filter((o) => openThread(store, o.id)).slice(0, max);
    } catch {
      return [];
    }
  }
  checkWakeArrival(input, opts = {}) {
    if (process.env[WAKE_CHECK_ENV] !== "1")
      return;
    if (this.observer)
      return;
    if (input.sessionId.length === 0)
      return;
    const started = this.nowFn();
    let record;
    try {
      record = readSession(this.counterpart.store.dir, input.sessionId);
    } catch {
      return;
    }
    if (record === null || record.wakeChecked === true)
      return;
    const expected = record.wakeSentinel ?? null;
    try {
      const arrival = expected === null ? NO_ARRIVAL : readWakeArrival(input.transcriptPath, { expect: expected });
      if (expected !== null && arrival.reason === "absent" && opts.final !== true) {
        this.emit("adapter.wake.check.deferred", {
          transcript: arrival.reason,
          pathGiven: input.transcriptPath !== undefined,
          elapsedMs: this.nowFn() - started
        });
        return;
      }
      const outcome = wakeOutcome(expected, arrival);
      this.record(WAKE_DELIVERED_EVENT, input, {
        outcome,
        checkedAt: opts.final === true ? "stop" : "prompt",
        ok: outcome === "delivered",
        delivered: outcome === "delivered",
        expected: expected !== null,
        found: arrival.found,
        transcript: arrival.reason,
        headInContent: arrival.head.present,
        tailInContent: arrival.tail.present,
        headInStdout: arrival.headPrinted.present,
        tailInStdout: arrival.tailPrinted.present,
        contentRecorded: arrival.contentRecorded,
        headBytes: arrival.head.bytes,
        headElements: arrival.head.elements,
        tailBytes: arrival.tail.bytes,
        tailElements: arrival.tail.elements,
        contentBytes: arrival.contentBytes,
        stdoutBytes: arrival.stdoutBytes,
        linesRead: arrival.linesRead,
        bytesRead: arrival.bytesRead,
        corrupt: arrival.corrupt,
        elapsedMs: this.nowFn() - started
      });
      this.counterpart.noteWakeDelivered(arrival.tail.present ? arrival.tail.matchesExpected ? expected : "" : null, expected);
    } catch (err) {
      this.emit("adapter.wake.check.failed", {
        code: codeOf(err),
        elapsedMs: this.nowFn() - started
      });
    }
    this.markWakeChecked(input, record);
  }
  markWakeChecked(input, prior) {
    try {
      recordSession(this.counterpart.store.dir, {
        sessionId: input.sessionId,
        scope: input.scope,
        phase: "boundary",
        at: prior.lastBoundaryAt,
        wakeChecked: true,
        ...this.recordStamp()
      });
    } catch {}
  }
  meaningLine(input) {
    if (this.observer)
      return null;
    try {
      const line = wakeMeaningLine({
        config: this.config,
        store: this.counterpart.store,
        today: input.at ?? localDate(this.nowFn(), this.counterpart.store.zone()),
        ...this.install === undefined ? {} : { install: this.install }
      });
      if (line !== null)
        this.emit("adapter.meaning.off", {});
      return line;
    } catch (err) {
      this.emit("adapter.meaning.failed", { code: codeOf(err) });
      return null;
    }
  }
  heldLine() {
    try {
      return heldWakeLine(heldList(this.counterpart.store).length);
    } catch {
      return null;
    }
  }
  updateLine(input, which, opts = {}) {
    if (this.observer)
      return null;
    try {
      const here = updateLineInputHere({
        store: this.counterpart.store,
        configPath: this.configPath,
        config: this.config,
        route: this.install ?? "either",
        today: input.at ?? localDate(this.nowFn(), this.counterpart.store.zone()),
        home: homedir(),
        cwd: input.scope,
        codeTab: input.entrypoint === CODE_TAB_ENTRYPOINT,
        session: input.sessionId
      });
      const lineInput = {
        ...here,
        ...opts.fits === undefined ? {} : { fits: opts.fits },
        ...opts.urgentSaid === true ? { urgentSaid: true } : {}
      };
      const line = which === "urgent" ? urgentUpdateLine(lineInput) ?? pluginUpdateLine(lineInput) : updateNoticeLine(lineInput);
      if (line !== null)
        this.emit("adapter.update.notice", { which });
      return line;
    } catch (err) {
      this.emit("adapter.update.failed", { code: codeOf(err) });
      return null;
    }
  }
  staleWindowsLine(input) {
    if (this.observer)
      return null;
    const said = staleWindowsLine({
      store: this.counterpart.store,
      fallback: { route: this.install, codeTab: input.entrypoint === CODE_TAB_ENTRYPOINT },
      now: this.nowFn(),
      selfHostPid: process.ppid
    });
    if (said === null)
      return null;
    this.emit("adapter.update.stale-windows", { windows: said.found.windows, desktop: said.found.desktop });
    return said.line;
  }
  notice(input, opts = {}) {
    if (this.observer)
      return null;
    try {
      const today = input.at ?? localDate(this.nowFn(), this.counterpart.store.zone());
      const checkout = opts.checkout ?? readCheckout();
      if (!checkoutIsGraded(checkout)) {
        if (checkout.reason === "unreadable") {
          this.emit("adapter.checkout.unreadable", {
            root: checkout.root,
            why: checkout.timedOut ? "timeout" : "git"
          });
        }
      } else {
        try {
          this.counterpart.noteAdapterEvent(CHECKOUT_EVENT, {
            reason: checkout.reason,
            branch: checkout.branch,
            head: checkout.head,
            dirty: checkout.dirty,
            behindBy: checkout.behindBy,
            originMaster: checkout.originMaster,
            atMaster: checkout.atMaster,
            date: today
          }, {
            dedupKey: `${CHECKOUT_EVENT}:${today}:${checkout.head ?? "none"}:${checkout.dirty}:${checkout.reason}`
          });
        } catch (err) {
          this.emit("adapter.checkout.record.failed", { code: codeOf(err) });
        }
      }
      const findings = doctorFindings({
        checkout,
        configPath: this.configPath ?? "(none)",
        configReason: null,
        config: this.config,
        dir: this.config.dataDir ?? "",
        store: this.counterpart.store,
        today,
        refusals: this.spawnRefusals(),
        starts: this.spawnStarts(),
        budgetMs: opts.budgetMs ?? SESSION_NOTICE_BUDGET_MS,
        ...opts.now === undefined ? {} : { now: opts.now },
        ...this.install === undefined ? {} : { install: this.install }
      });
      return noticeMessage(findings);
    } catch (err) {
      this.emit("adapter.doctor.failed", { code: codeOf(err) });
      return null;
    }
  }
  noteNoticeDropped(chars) {
    this.noteDeliveryWarning(NOTICE_DROPPED_EVENT, { ...chars });
  }
  noteOverCap(chars) {
    this.noteDeliveryWarning(ENVELOPE_OVERCAP_EVENT, { ...chars });
  }
  noteGaveWay(input, part, count2) {
    this.noteDeliveryWarning(ENVELOPE_GAVE_WAY_EVENT, { hook: "delivery", part, count: count2 }, input);
  }
  guard(hook, input, body) {
    const base = {
      hook,
      ok: false,
      reason: "unknown",
      injection: "",
      bytes: 0,
      sentinel: null,
      surfaced: [],
      footnotes: [],
      ask: null,
      spansAppended: 0,
      spawn: null,
      observer: this.observer
    };
    const key = `${hook}:${input.sessionId}`;
    if (this.inFlight.has(key)) {
      this.emit("adapter.reentrant", { hook, session: input.sessionId });
      return { ...base, ok: true, reason: "reentrant" };
    }
    this.inFlight.add(key);
    try {
      if (stanceOfMode(this.scope.mode) === "off") {
        this.emit("adapter.scope.off", { hook, matched: this.scope.matched });
        return { ...base, ok: true, reason: "scope-off" };
      }
      if (this.observer && hook !== "session-start" && hook !== "user-prompt-submit") {
        this.emit("adapter.observer.standdown", { hook });
        return { ...base, ok: true, reason: "observer" };
      }
      return body(base);
    } catch (err) {
      this.emit("adapter.hook.failed", { hook, code: codeOf(err) });
      return { ...base, ok: false, reason: "failed" };
    } finally {
      this.inFlight.delete(key);
    }
  }
}
function wakeOutcome(expected, arrival) {
  if (expected === null)
    return "no-wake-expected";
  if (!arrival.found)
    return "not-found";
  if (arrival.tail.present)
    return arrival.tail.matchesExpected ? "delivered" : "mismatch";
  if (!arrival.contentRecorded) {
    if (arrival.tailPrinted.matchesExpected)
      return "printed-unverified";
    if (arrival.tailPrinted.present)
      return "mismatch";
    if (!arrival.headPrinted.present)
      return "not-found";
  }
  return "truncated";
}
function withoutPlain(result, drop) {
  if (drop.length === 0)
    return result;
  const keyOf = (r) => `${r.memoryId} ${r.windowKey} ${r.beat}`;
  const gone = new Set(drop.map(keyOf));
  const lines = new Set(drop.map(plainContextLine));
  const plain = (result.plain ?? []).filter((r) => !gone.has(keyOf(r)));
  const injection = result.injection === null ? null : result.injection.split(`
`).filter((l) => !lines.has(l)).join(`
`);
  const rest = { ...result, injection };
  delete rest.notices;
  delete rest.plain;
  return plain.length === 0 ? rest : { ...rest, notices: plain.map(plainLine), plain };
}
function withoutDreamNote(result) {
  const note = result.dreamNote;
  if (note === undefined)
    return result;
  const injection = result.injection === null ? null : result.injection.split(`
`).filter((l) => l !== note.context).join(`
`);
  const rest = { ...result, injection };
  delete rest.dreamNote;
  return rest;
}
function withoutDream(result) {
  const told = result.dream;
  if (told === undefined)
    return result;
  const injection = result.injection === null ? null : result.injection.split(`
`).filter((l) => l !== told.context).join(`
`);
  const rest = { ...result, injection };
  delete rest.dream;
  return rest;
}

export { NOTICE_HUMAN_LINE, noticingTotals, noticingConsoleLine, HOOKS, STOP_HUMAN_LINE, ClaudeCodeAdapter, withoutPlain, withoutDreamNote, withoutDream };
