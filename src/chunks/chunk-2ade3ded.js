// @bun
import {
  LEVEL_HINT,
  MEMORY_KINDS,
  WriteNotes,
  allAtDefault,
  cardEcho,
  doneDateAsOccurred,
  dropDimensions,
  factsDropped,
  factsEcho,
  holdsEcho,
  isHow,
  isKind,
  noneEndedEcho,
  noneEndsOf,
  normalizeMemoryFields,
  ownPlumbingEcho,
  peopleEcho,
  quietedEcho,
  readAbout,
  readAboutLoose,
  readDimensions,
  readFeelingsLoose,
  readMemoriesList,
  readNoneWords,
  readPeople,
  readRelayedFrom,
  readReminderLoose,
  readTags,
  readTraitsLoose,
  readWriteFacts,
  relayDiffers,
  reminderEcho,
  removedOf,
  saidByUnread,
  tagsEcho,
  threadOf,
  titleEcho
} from "./chunk-367582eb.js";
import {
  MEMORIES_SAVED_NOTE,
  NEXT_CHAPTER_NOTE,
  TITLE_ASKED_NOTE,
  chatWordsFor,
  threwDetail
} from "./chunk-6d06cb01.js";
import {
  RECALL_CREDIT_EVENT
} from "./chunk-8fc1e08a.js";
import {
  NIGHT_RUNNER_PREFIX,
  WRITE_UP_CLAIM_MS,
  WRITE_UP_KEPT_MARK,
  WRITE_UP_PART_BYTES,
  WRITE_UP_PLUMBING_RULE,
  WRITE_UP_REPLY_MARK,
  claimWriteUpProgress,
  firstUnwrittenPart,
  installedVersion,
  isSessionId,
  liveClaim,
  markNothingNew,
  markWriteUpFetched,
  progressKey,
  readSession,
  readWriteUpProgress,
  sameScope,
  saveWriteUpProgress,
  writeUpEntries,
  writeUpPartsDated,
  writeUpPlan,
  writeUpStanding
} from "./chunk-ade0ea37.js";
import {
  CLAUDE_AI_HOST
} from "./chunk-92f1ae95.js";
import {
  memoryClosedTo
} from "./chunk-c6ee7cae.js";
import {
  CONTRADICTION_TUNABLES,
  DATED_WRITE_UP_RULE,
  NEIGHBOURS_HINT,
  UNRESOLVED_META_KEY,
  particularsDiffer,
  sameTelling
} from "./chunk-dd282404.js";
import {
  CLAIM_NOTHING_NEW,
  claimUnwritten,
  recordWriteUp,
  similarity
} from "./chunk-1dce11a4.js";
import {
  isHandoff
} from "./chunk-db8e1fe7.js";
import {
  redactSecrets
} from "./chunk-2a101a31.js";
import {
  notCurrent
} from "./chunk-4497e4d3.js";
import {
  DREW_ON_MAX_PER_BOUNDARY
} from "./chunk-797d98c2.js";
import {
  LEVEL_ASK_CLAUSE,
  SECOND_HAND_META_KEY,
  SETTLES_WHEN_META_KEY,
  UNBOUND_SESSION,
  isCardFact,
  statusOf
} from "./chunk-f6b7d8de.js";
import {
  RECURRING_META,
  calendarDate,
  localClock,
  rowTombstoned
} from "./chunk-04a2ee62.js";

// src/adapters/mcp/write-up.ts
var BY = "next-session";
var refused = (reason, detail = {}) => ({
  reason,
  isError: true,
  body: { stored: false, writeUp: true, reason, ...detail }
});
var NO_DEPOSITS = { outcomes: [], deposited: 0, duplicates: 0 };
async function writeUpDoor(input) {
  const { args, counterpart } = input;
  const ended = args["writeUp"];
  const present = (v) => v !== undefined && v !== null && !(Array.isArray(v) && v.length === 0);
  if (present(args["handoff"]) || present(args["retireHandoff"])) {
    return refused("handoff-not-accepted", {
      detail: "A handoff is this directory's pointer, written by this session for itself. Send it on its own `session_end`, without `writeUp`."
    });
  }
  if (!isSessionId(ended))
    return refused("unknown-session", { writeUp: typeof ended === "string" ? ended : null });
  if (ended === input.session) {
    return refused("live-session", { writeUp: ended, detail: "That is this session. Its own memories go on an ordinary `session_end`." });
  }
  const plan = writeUpPlan({ store: counterpart.store, spans: counterpart.spans });
  const all = readWriteUpProgress(counterpart.store);
  const record = readSession(input.registryDir, input.session);
  let st;
  if (record?.mayWriteUp?.includes(ended) === true && record.sessionId.startsWith(NIGHT_RUNNER_PREFIX) && (record.endedAt !== null || input.now - record.lastBoundaryAt >= WRITE_UP_CLAIM_MS)) {
    return refused("grant-expired", { writeUp: ended, detail: "This runner's grant has run out. A later catch-up writes that session up." });
  }
  if (record?.mayWriteUp?.includes(ended) === true) {
    const held2 = plan.find((h) => h.session === ended);
    const subject = held2 === undefined ? readSession(input.registryDir, ended) : null;
    const scopes = held2?.scopes ?? (subject === null ? [] : [subject.scope]);
    if (scopes.length === 0)
      return refused("unknown-session", { writeUp: ended });
    let found = null;
    let first = null;
    for (const scope of scopes) {
      const s = writeUpStanding(plan, input.registryDir, ended, scope, input.now, { progress: all });
      if (s.status === "owed") {
        found = s;
        break;
      }
      first ??= s;
    }
    if (found === null) {
      const why = first ?? { status: "unknown-session" };
      if (why.status === "owes-nothing")
        return refused("owes-nothing", { writeUp: ended, why: why.why });
      if (why.status === "live-session") {
        return refused("live-session", { writeUp: ended, detail: "That session is still at work today. It is written up once it is not." });
      }
      return refused(why.status, { writeUp: ended });
    }
    const key = progressKey(ended, found.here);
    st = { held: found.held, here: found.here, key, progress: all[key], all, granted: true };
  } else {
    const standing = writeUpStanding(plan, input.registryDir, ended, input.scope, input.now, { progress: all });
    if (standing.status === "owes-nothing")
      return refused("owes-nothing", { writeUp: ended, why: standing.why });
    if (standing.status !== "owed")
      return refused(standing.status, { writeUp: ended });
    const key = progressKey(ended, standing.here);
    st = { held: standing.held, here: standing.here, key, progress: all[key], all, granted: false };
  }
  const held = liveClaim(st.progress, input.now);
  if (held !== null && held.by !== input.session) {
    return refused("claimed", {
      writeUp: ended,
      detail: held.by.startsWith(NIGHT_RUNNER_PREFIX) ? "The nightly run or counterparts catch-up is writing that session up now. Nothing to do here." : "Another session is writing that session up now. Nothing to do here."
    });
  }
  const mine = record?.writeUpFor?.session === ended ? record.writeUpFor : undefined;
  const { list: raw, readAs } = readMemoriesList(args["memories"]);
  const fetching = raw === undefined || Array.isArray(raw) && raw.length === 0 && mine === undefined;
  if (fetching)
    return handOver(input, ended, st, st.granted ? ended : record?.writeUpPointer, mine);
  const out = await takeBack(input, ended, st, mine, raw);
  return Object.keys(readAs).length === 0 ? out : { ...out, body: { ...out.body, ...readAs } };
}
async function handOver(input, ended, st, pointer, mine) {
  const { counterpart } = input;
  if (pointer !== ended)
    return refused("not-asked", { writeUp: ended });
  const p = st.progress;
  if (p !== undefined && p.answer !== undefined && p.waiting !== true) {
    return finish(input, ended, st, p.parts, p.answer, NO_DEPOSITS, true);
  }
  const answered = mine?.answer !== undefined && (p?.done ?? 0) >= mine.part;
  if (mine?.answer !== undefined && !(st.granted && answered)) {
    return refused("part-already-written", {
      writeUp: ended,
      part: mine.part,
      detail: "This session has written up its part. The next part is handed over at a later session start here."
    });
  }
  const current = st.granted && answered || p?.rewound === true ? undefined : mine;
  const chunk = p?.chunk ?? WRITE_UP_PART_BYTES;
  const parts = writeUpPartsDated(writeUpEntries(counterpart.spans, { session: ended, scopes: [st.here] }), chunk);
  if (parts.length === 0)
    return refused("owes-nothing", { writeUp: ended, why: "no-text" });
  const nextUnwritten = Math.min((p?.done ?? 0) + 1, parts.length);
  const part = current?.part ?? firstUnwrittenPart(parts, nextUnwritten);
  const skipped = current === undefined ? part - nextUnwritten : 0;
  const own = liveClaim(p, input.now);
  const upTo = own !== null && own.by === input.session ? own.upTo : undefined;
  if (upTo !== undefined && part > upTo) {
    return refused("allowance-spent", {
      writeUp: ended,
      part,
      of: parts.length,
      detail: "This batch's allowance for that session is spent. The rest stays owed, for the next batch or a later catch-up."
    });
  }
  const { rewound: _cutFromOldText, ...before } = p ?? {};
  const next = {
    ...before,
    chunk,
    parts: parts.length,
    done: Math.min(skipped > 0 ? part - 1 : p?.done ?? 0, parts.length),
    handedAt: input.now,
    claim: { by: input.session, at: input.now, ...upTo === undefined ? {} : { upTo } }
  };
  const took = claimWriteUpProgress(counterpart.store, st.key, next, input.now);
  if (took === "claimed") {
    return refused("claimed", { writeUp: ended, detail: "Another writer took that session a moment ago. Nothing to do here." });
  }
  if (took === "failed")
    return refused("io-failed", { writeUp: ended });
  if (!markWriteUpFetched(input.registryDir, input.session, { session: ended, part })) {
    return refused("io-failed", { writeUp: ended, detail: "The part could not be recorded as handed to this session." });
  }
  const endedOn = calendarDate(st.held.clockFrom, counterpart.store.zone());
  const saidOn = (parts[part - 1]?.lastAt ?? 0) > 0 ? localClock(parts[part - 1]?.lastAt, counterpart.store.zone()) : endedOn;
  return {
    reason: "part",
    isError: false,
    body: {
      writeUp: true,
      reason: "part",
      session: input.session,
      ended,
      endedOn,
      saidOn,
      part,
      of: parts.length,
      ...skipped > 0 ? { skipped } : {},
      next: `Hand back what caught your attention in this part, one idea each, with session_end: session: ${input.session}, ` + `writeUp: ${ended}, part: ${String(part)}, memories: [...] \u2014 in your own words, as this session's. ` + (st.granted && (parts[part - 1]?.unwritten ?? 0) > 0 ? `If nothing in what is not yet written up is worth keeping, send memories: [] WITH nothing: "<one line: why>" \u2014 an empty answer without that line is refused, and the part stays owed. ` : `memories: [] only if nothing in it held your attention. `) + `Anything marked ${WRITE_UP_KEPT_MARK} was written up before \u2014 by that session or an earlier write-up. ` + `Lines marked ${WRITE_UP_REPLY_MARK} are what that session said back \u2014 context for what was said to it; you are writing it up second-hand. ` + `A day still ahead that it names ("thursday", "the 15th", "next week") goes in that memory's eventDate as a calendar day (YYYY-MM-DD), counted from when it was said (saidOn: ${saidOn}), not from today, and even if that day has passed by now; a word like "thursday" in the field is read from today, and in the text alone it never comes back. ` + `${DATED_WRITE_UP_RULE} ` + `Feelings: ${LEVEL_ASK_CLAUSE}. ` + WRITE_UP_PLUMBING_RULE + (part < parts.length ? st.granted ? " Then fetch the next part the same way (writeUp and no memories)." : " The rest comes at later session starts here." : ""),
      text: parts[part - 1]?.text
    }
  };
}
function reasonGiven(v) {
  return typeof v === "string" && v.trim().length >= 8;
}
async function takeBack(input, ended, st, mine, raw) {
  const { counterpart, args } = input;
  const p = st.progress;
  if (mine === undefined || p === undefined) {
    return refused("not-asked", { writeUp: ended, detail: "Fetch it first: the same call with no memories returns its words." });
  }
  const part = mine.part;
  const said = args["part"];
  const claimed = typeof said === "string" && /^\d+$/.test(said) ? Number(said) : said;
  if (claimed !== undefined && claimed !== part) {
    return refused("wrong-part", { writeUp: ended, part, detail: `This session was handed part ${String(part)}.` });
  }
  const final = part >= p.parts;
  if (p.answer !== undefined && p.waiting !== true) {
    return finish(input, ended, st, p.parts, p.answer, NO_DEPOSITS, true);
  }
  if (p.done >= part)
    return refused("part-already-written", { writeUp: ended, part, of: p.parts });
  if (!Array.isArray(raw))
    return refused("memories-required", { writeUp: ended, part });
  const said2 = raw.length === 0 ? "nothing-new" : "memories";
  const dated = writeUpPartsDated(writeUpEntries(counterpart.spans, { session: ended, scopes: [st.here] }), p.chunk);
  if (st.granted && raw.length === 0 && (dated[part - 1]?.unwritten ?? 0) > 0 && !reasonGiven(args["nothing"])) {
    return refused("reason-required", {
      writeUp: ended,
      part,
      detail: `Part ${String(part)} holds words not yet written up. Hand back what is worth keeping in it, or send memories: [] with nothing: "<one line: why nothing in it is worth keeping>".`
    });
  }
  const livedAt = dated[part - 1]?.lastAt ?? st.held.clockFrom;
  const happenedOn = livedAt > 0 ? calendarDate(livedAt, counterpart.store.zone()) : null;
  const deposits = raw.length === 0 ? NO_DEPOSITS : await input.deposit(raw, final ? { session: ended } : false, st.granted ? st.here : undefined, {
    session: ended,
    happenedOn
  }, { since: livedAt });
  if (said2 === "memories" && deposits.deposited === 0 && deposits.duplicates === 0) {
    return {
      reason: "nothing-landed",
      isError: true,
      body: {
        stored: false,
        writeUp: true,
        reason: "nothing-landed",
        ended,
        part,
        entries: raw.length,
        deposited: 0,
        refused: raw.length,
        outcomes: deposits.outcomes
      }
    };
  }
  const threw = deposits.outcomes.filter((o) => o["reason"] === "threw").length;
  if (threw > 0 && (!final || deposits.deposited === 0)) {
    return {
      reason: "part-not-landed",
      isError: true,
      body: {
        stored: deposits.deposited > 0,
        writeUp: true,
        reason: "part-not-landed",
        ended,
        part,
        entries: raw.length,
        deposited: deposits.deposited,
        refused: raw.length - deposits.deposited,
        outcomes: deposits.outcomes,
        detail: `${String(threw)} of these memories did not land, so part ${String(part)} stays open. Send the same memories again.`
      }
    };
  }
  const answered = markWriteUpFetched(input.registryDir, input.session, { session: ended, part, answer: said2 });
  if (!final) {
    const { claim, ...rest } = p;
    const kept = st.granted && claim !== undefined ? { ...rest, claim: { ...claim, at: input.now } } : rest;
    const advanced = saveWriteUpProgress(counterpart.store, st.key, { ...kept, done: p.rewound === true ? p.done : part });
    return {
      reason: "part-written",
      isError: false,
      body: {
        writeUp: true,
        reason: "part-written",
        answer: said2,
        session: input.session,
        ended,
        part,
        of: p.parts,
        entries: raw.length,
        deposited: deposits.deposited,
        refused: raw.length - deposits.deposited,
        outcomes: deposits.outcomes,
        recorded: advanced && answered
      }
    };
  }
  return finish(input, ended, st, part, said2, deposits, false);
}
function finish(input, ended, st, part, said, deposits, retry) {
  const spans = input.counterpart.spans;
  try {
    spans.claimCoverage({ scope: st.here, session: ended, proposalId: `writeup:${input.session}` });
  } catch {}
  const elsewhere = st.held.scopes.filter((scope) => !sameScope(scope, st.here) && writeUpEntries(spans, { session: ended, scopes: [scope] }).length > 0 && !(() => {
    const q = st.all[progressKey(ended, scope)];
    return q !== undefined && q.done >= q.parts && q.waiting === true;
  })());
  const { claim: _released, ...base } = st.progress ?? { chunk: WRITE_UP_PART_BYTES, parts: part, done: 0, handedAt: input.now };
  const entries = deposits.outcomes.length;
  const threw = deposits.outcomes.filter((o) => o["reason"] === "threw").length;
  const common = {
    writeUp: true,
    answer: said,
    session: input.session,
    ended,
    part,
    of: base.parts,
    entries,
    deposited: deposits.deposited,
    refused: entries - deposits.deposited,
    outcomes: deposits.outcomes,
    ...allAtDefault(deposits.outcomes) ? { levelHint: LEVEL_HINT } : {},
    ...threw === 0 ? {} : { notLanded: threw, notLandedDetail: `${String(threw)} of these memories did not land, and this part is closed.${st.granted ? " This run can't save them." : " Save each of them with remember."}` }
  };
  if (elsewhere.length > 0) {
    saveWriteUpProgress(input.counterpart.store, st.key, { ...base, done: part, answer: said, waiting: true });
    return {
      reason: "written-up-here",
      isError: false,
      body: {
        ...common,
        reason: "written-up-here",
        marked: false,
        elsewhere: elsewhere.length
      }
    };
  }
  const reasons = [recordWriteUp(spans, { scope: st.here, session: ended, by: BY })];
  const marked = reasons.includes("RECORDED");
  if (marked)
    saveWriteUpProgress(input.counterpart.store, st.key, null, { allOf: ended });
  else
    saveWriteUpProgress(input.counterpart.store, st.key, { ...base, done: part, answer: said });
  return {
    reason: "written-up",
    isError: !marked,
    body: {
      ...common,
      reason: "written-up",
      marked,
      ...marked ? {} : { markReasons: [...new Set(reasons)] },
      ...retry ? { detail: "The last part's answer landed on an earlier call; this one only recorded the write-up." } : {}
    }
  };
}

// src/core/write-up-check.ts
var WRITE_UP_CHECK_TUNABLES = {
  ON: true,
  SETTLE: false,
  SAVED_NEAR_MS: 2 * 24 * 3600000,
  SETTLED_SKIP: 0.6,
  SAVED_SKIP: 0.85,
  MAYBE: 0.4,
  CANDIDATES: 20
};
var OPEN_STATUSES = new Set(["asked", "planned", "proposed"]);
function entryKind(e) {
  if (e.updates !== null)
    return null;
  const status = statusOf(e.status);
  if (status === "done")
    return "done";
  if (e.unresolved === true || status !== null && OPEN_STATUSES.has(status))
    return "open";
  return null;
}
function rowOpen(row, meta) {
  if (meta[UNRESOLVED_META_KEY] === true)
    return true;
  const status = statusOf(row.status);
  return status !== null && OPEN_STATUSES.has(status);
}
function lastDayOf(happened) {
  const parts = happened.split("..");
  return (parts[parts.length - 1] ?? happened).trim();
}
function newerThan(row, meta, opts) {
  const day = [row.occurred_on, row.happened_on].find((d) => typeof d === "string" && d.trim() !== "") ?? null;
  const happened = day === null ? null : lastDayOf(day);
  if (meta[SECOND_HAND_META_KEY] === true) {
    if (happened === null || opts.day === null)
      return (row.created_at ?? 0) > opts.since ? "maybe" : "no";
    const theirs = happened.slice(0, Math.min(happened.length, opts.day.length));
    const ours = opts.day.slice(0, theirs.length);
    return theirs > ours ? "newer" : theirs === ours ? "maybe" : "no";
  }
  if ((row.created_at ?? 0) <= opts.since)
    return "no";
  if (happened !== null && opts.day !== null) {
    const theirs = happened.slice(0, Math.min(happened.length, opts.day.length));
    if (theirs < opts.day.slice(0, theirs.length))
      return "no";
  }
  return "newer";
}
function writeUpCheck(store, entry, opts) {
  const T = WRITE_UP_CHECK_TUNABLES;
  if (!T.ON || !(opts.since > 0))
    return null;
  const kind = entryKind(entry);
  if (kind === null)
    return null;
  const text = `${entry.title ?? ""}
${entry.content}`;
  if (text.trim().length === 0)
    return null;
  const skip = new Set(opts.exclude ?? []);
  let saved = null;
  let settled = null;
  let maybe = null;
  try {
    for (const h of store.search(text, T.CANDIDATES)) {
      if (skip.has(h.id))
        continue;
      const row = store.row(h.id);
      if (row === undefined || row.type !== "memory" || row.archived === 1 || row.superseded_by !== null || rowTombstoned(row) || isCardFact(row))
        continue;
      if (notCurrent(store, h.id))
        continue;
      let meta;
      try {
        const prose = store.readProse(h.id);
        if (isHandoff(prose))
          continue;
        meta = prose.meta;
      } catch {
        continue;
      }
      if (opts.closed?.(row) === true)
        continue;
      const theirs = `${row.title ?? ""}
${row.body}`;
      const sim = similarity(text, theirs);
      if (sim < T.MAYBE)
        continue;
      const status = statusOf(row.status);
      const open = rowOpen(row, meta);
      const sameKind = kind === "open" ? open : !open && (status === null || status === "done");
      if (sameKind && sim >= T.SAVED_SKIP && sameTelling(text, theirs) && !particularsDiffer(text, theirs)) {
        if (copyOf(row, meta, entry, kind, opts)) {
          if (saved === null || sim > saved.sim)
            saved = { row, sim };
        } else if (maybe === null || sim > maybe.sim)
          maybe = { row, sim };
        continue;
      }
      if (kind !== "open" || status !== "done")
        continue;
      const when = newerThan(row, meta, opts);
      if (when === "no")
        continue;
      if (T.SETTLE && when === "newer" && sim >= T.SETTLED_SKIP && !particularsDiffer(text, theirs)) {
        if (settled === null || sim > settled.sim)
          settled = { row, sim };
      } else if (maybe === null || sim > maybe.sim)
        maybe = { row, sim };
    }
  } catch {
    return null;
  }
  const match = (row) => ({ id: row.id, title: row.title });
  if (saved !== null)
    return { skip: match(saved.row) };
  if (settled !== null)
    return { settled: match(settled.row) };
  if (maybe !== null)
    return { maybe: match(maybe.row) };
  return null;
}
function dayOf(v) {
  return typeof v === "string" && v.trim() !== "" ? v.trim() : null;
}
function copyOf(row, meta, entry, kind, opts) {
  const same = (mine, theirs) => mine === undefined || mine === null || JSON.stringify(mine) === JSON.stringify(theirs ?? null);
  if ((entry.feelings ?? 0) > 0 || (entry.traits ?? 0) > 0)
    return false;
  if (!same(entry.recurring, meta[RECURRING_META]))
    return false;
  if (!same(entry.about, row.about))
    return false;
  if (!same(entry.kind, row.kind))
    return false;
  if (kind === "done" && statusOf(row.status) !== "done")
    return false;
  if (!same(dayOf(entry.eventDate), dayOf(row.event_date)))
    return false;
  if (!same(entry.settlesWhen, meta[SETTLES_WHEN_META_KEY]))
    return false;
  if (!same(dayOf(entry.remind), dayOf(meta["remind"])))
    return false;
  if (!same(dayOf(entry.occurredOn), dayOf(row.occurred_on)))
    return false;
  if (kind === "open")
    return (opts.elsewhere?.(row) ?? null) === null;
  const happened = dayOf(row.occurred_on) ?? dayOf(row.happened_on);
  if (happened !== null && opts.day !== null) {
    const last = lastDayOf(happened);
    if (last < opts.day.slice(0, last.length))
      return false;
  }
  return Math.abs((row.created_at ?? 0) - opts.since) <= WRITE_UP_CHECK_TUNABLES.SAVED_NEAR_MS;
}
function writeUpSkippedDetail(id) {
  return `Not saved: ${id} already says the same, so this would be a second copy.`;
}
var WRITE_UP_SETTLED_BY_META = "writeUpSettledBy";
function writeUpSettledNote(id) {
  return `Saved as history, not open: ${id}, newer than this session's words, already says it was done, so this would have been born waiting after its answer.`;
}
function writeUpMaybeNote(id, headless) {
  const head = `Saved as sent, but ${id} may already settle it.`;
  return headless ? head : `${head} If it does, close this one: remember with only settle {holds: "${id}", over: this id, how: changed, why: "answered"}.`;
}

// src/adapters/mcp/server-session-end.ts
var ENTRY_CONTENT_REQUIRED = 'Every entry needs `content` (or `text`): the memory in words. To close one that is done, send `updates` with its id, `unresolved: false` or `eventDate: "none"`, and a line saying it is done.';
async function sessionEndTool(server, args) {
  if (server.observer)
    return server["standDown"]("session_end");
  const bound = server["requireBoundSession"](args["session"], "session_end");
  if (bound !== null && !keepsUnnamed(server, args))
    return bound;
  const drewOn = server["drewOnField"](args["drewOn"], "session_end");
  const rated = server["ratedField"](args["rated"], drewOn);
  const extra = { ...drewOn === null ? {} : { drewOn }, ...rated === null ? {} : { rated } };
  if (typeof args["writeUp"] === "string" && args["writeUp"].length > 0)
    return server["writeUpField"](args, extra);
  const unnamed = isUnnamed(server);
  const handoff = unnamed ? server["unnamedHandoffField"](args["handoff"]) : server["writeHandoffField"](args["handoff"]);
  const retiredRaw = args["retireHandoff"];
  const justWritten = handoff !== null && handoff["written"] === true && (handoff["reason"] === "created" || handoff["reason"] === "revised") && typeof handoff["id"] === "string" ? handoff["id"] : null;
  let retired = null;
  if (!unnamed) {
    retired = server["retireHandoffField"](retiredRaw, justWritten);
  } else if (!(Array.isArray(retiredRaw) && retiredRaw.length === 0)) {
    const refused2 = server["unnamedHandoffField"](retiredRaw);
    retired = refused2 === null ? null : [refused2];
  }
  const { list: raw, readAs: memoriesReadAs } = readMemoriesList(args["memories"]);
  const session = server.session ?? UNBOUND_SESSION;
  const landed = handoff !== null && handoff["written"] === true || retired !== null && retired.some((r) => r["written"] === true);
  const noMemories = raw === undefined || Array.isArray(raw) && raw.length === 0;
  const emptyList = Array.isArray(raw) && raw.length === 0;
  if (landed && noMemories || emptyList) {
    const marked = markNothingNew(server["registryDir"], session, server["nowFn"]()) !== null;
    if (emptyList)
      claimUnwritten(server.counterpart.spans, { session, scope: server.scope, by: CLAIM_NOTHING_NEW, ref: session });
    const handoffFailed = handoff !== null && handoff["written"] !== true && handoff["reason"] !== "nothing-to-clear" || retired !== null && retired.some((r) => r["written"] !== true && r["reason"] !== "not-here" && r["reason"] !== "kept");
    server["emit"]("mcp.session_end", session, {
      entries: 0,
      deposited: 0,
      refused: 0,
      handoff: landed,
      nothingNew: true,
      recorded: marked
    });
    return server["result"]({
      session,
      entries: 0,
      deposited: 0,
      refused: 0,
      outcomes: [],
      reason: landed ? "handoff-only" : "nothing-new",
      recorded: marked,
      ...handoff === null ? {} : { handoff },
      ...retired === null ? {} : { retired },
      ...extra,
      ...memoriesReadAs
    }, handoffFailed);
  }
  if (!Array.isArray(raw) || raw.length === 0) {
    return server["refuse"]("session_end", "memories-required", {
      ...handoff === null ? {} : { handoff },
      ...retired === null ? {} : { retired },
      ...extra
    });
  }
  const { outcomes, deposited, duplicates, entries, notes } = await server["depositEntries"](raw, session, server.session === null ? false : undefined);
  const remote = server.host === CLAUDE_AI_HOST;
  server["emit"]("mcp.session_end", session, {
    entries: entries.length,
    deposited,
    refused: entries.length - deposited,
    handoff: handoff === null ? false : handoff["written"] === true,
    ...refusalCounts(outcomes),
    dropped: notes.reduce((s, n) => s + n.dropped.length, 0)
  });
  const answer = server["result"]({
    session,
    entries: entries.length,
    deposited,
    refused: entries.length - deposited,
    outcomes,
    ...outcomes.some((o) => o["neighbours"] !== undefined) ? { neighboursHint: server.settleHint(NEIGHBOURS_HINT) } : {},
    ...allAtDefault(outcomes) ? { levelHint: LEVEL_HINT } : {},
    ...handoff === null ? {} : { handoff },
    ...retired === null ? {} : { retired },
    ...extra,
    ...memoriesReadAs,
    ...remote && unnamed && deposited > 0 ? { savedNote: MEMORIES_SAVED_NOTE } : {}
  }, deposited === 0 && !(remote && duplicates === entries.length));
  server["noteWrite"]("session_end", answer, notes, outcomes);
  return answer;
}
function isUnnamed(server) {
  return server["callBoundBy"] === "most-recent" || server.session === null;
}
function filedUnder(server) {
  return server.session === null ? "" : `, so it was filed under the most recent ${chatWordsFor(server.host).sessionWords} (${server.session}), which may be another chat's`;
}
function keepsUnnamed(server, args) {
  const { session, writeUp } = args;
  if (server.host !== CLAUDE_AI_HOST || typeof session === "string" && session.length > 0)
    return false;
  if (typeof writeUp === "string" && writeUp.length > 0)
    return false;
  const { list } = readMemoriesList(args["memories"]);
  return Array.isArray(list) && list.length > 0;
}
function refusalCounts(outcomes) {
  const out = {};
  for (const o of outcomes) {
    if (o["stored"] === true || typeof o["reason"] !== "string")
      continue;
    const code = typeof o["malformed"] === "string" ? `${o["reason"]}.${o["malformed"]}` : o["reason"];
    const key = `refused.${code}`.replace(/[^A-Za-z0-9_.-]/gu, "_").slice(0, 64);
    out[key] = (out[key] ?? 0) + 1;
  }
  return out;
}
async function depositEntries(server, raw, session, cover, scope, writeUp, check) {
  const entries = [];
  const feelingsOf = [];
  const datedOf = [];
  const aboutOf = [];
  const traitsOf = [];
  const factsOf = [];
  const tagsOf = [];
  const peopleOf = [];
  const relayOf = [];
  const notesOf = [];
  const today = server["today"]();
  const ctx = server["normalizeContext"]();
  for (const sent of raw) {
    const notes = new WriteNotes;
    notesOf.push(notes);
    let item = sent;
    if (typeof sent === "string" && sent.trim().length > 0) {
      item = { content: sent };
      notes.read("entry", "(text)", "{content}");
    }
    if (item === null || typeof item !== "object" || Array.isArray(item)) {
      entries.push({ content: "" });
      feelingsOf.push({ inputs: [] });
      datedOf.push({ fields: {}, remindIgnored: false });
      aboutOf.push({ mark: null });
      traitsOf.push({ inputs: [] });
      factsOf.push({ sent: {}, dropped: [], notes: [] });
      tagsOf.push({ dropped: [] });
      peopleOf.push(undefined);
      relayOf.push(null);
      continue;
    }
    let rec;
    try {
      rec = await normalizeMemoryFields(item, "content", ctx, notes);
    } catch {
      rec = { ...item };
      readNoneWords(rec);
    }
    const draft = { content: rec["content"] };
    if (isKind(rec["kind"]))
      draft["kind"] = rec["kind"];
    else if (rec["kind"] !== undefined && rec["kind"] !== null)
      notes.drop("kind", "kind-unknown", rec["kind"]);
    if (typeof rec["title"] === "string")
      draft["title"] = rec["title"];
    if (typeof rec["updates"] === "string")
      draft["updates"] = rec["updates"];
    if (isHow(rec["how"]) || rec["how"] === null)
      draft["how"] = rec["how"];
    else if (rec["how"] !== undefined)
      notes.drop("how", "how-unknown", rec["how"]);
    if (typeof rec["unresolved"] === "boolean")
      draft["unresolved"] = rec["unresolved"];
    if (rec["settlesWhen"] !== undefined)
      draft["settlesWhen"] = rec["settlesWhen"];
    const claimed = rec["salience"];
    if (claimed === null || typeof claimed === "number" && Number.isFinite(claimed) && claimed >= 0 && claimed <= 1)
      draft["claimed"] = claimed;
    else if (claimed !== undefined)
      notes.drop("salience", "not-a-number", claimed);
    const entryDims = readDimensions(rec) ?? dropDimensions(rec, notes);
    if (Object.keys(entryDims).length > 0)
      draft["salience"] = entryDims;
    const datedRead = readReminderLoose(rec, notes);
    const factsRead = readWriteFacts(rec, today);
    const doneAt = doneDateAsOccurred(rec, datedRead, factsRead, today);
    const dated = doneAt.dated;
    Object.assign(draft, dated.fields);
    datedOf.push(dated);
    entries.push(draft);
    feelingsOf.push(readFeelingsLoose(rec["feelings"], notes));
    aboutOf.push(readAboutLoose(rec["about"], notes));
    traitsOf.push(readTraitsLoose(rec["traits"], notes));
    factsOf.push(doneAt.facts);
    tagsOf.push(readTags(rec));
    peopleOf.push(readPeople(rec));
    relayOf.push(readRelayedFrom(rec, server.counterpart.store, session, notes));
  }
  const outcomes = [];
  let deposited = 0;
  let duplicates = 0;
  const batch = [];
  let listed = 0;
  let reserved = 0;
  const model = server["sessionModel"]();
  const fence = check === undefined ? undefined : writeUpFence(server, scope ?? server.scope);
  for (const [n, draft] of entries.entries()) {
    const feelings = feelingsOf[n] ?? { inputs: [] };
    const dated = datedOf[n] ?? { fields: {}, remindIgnored: false };
    const about = aboutOf[n] ?? { mark: null };
    const traits = traitsOf[n] ?? { inputs: [] };
    const notes = notesOf[n] ?? new WriteNotes;
    if ("refused" in feelings || "refused" in dated || "refused" in about || "refused" in traits) {
      outcomes.push({ stored: false, reason: "threw", detail: "an optional field could not be read", ...notes.payload() });
      continue;
    }
    const sentFacts = factsOf[n] ?? { sent: {}, dropped: [], notes: [] };
    const checked = check === undefined ? null : writeUpCheck(server.counterpart.store, {
      title: typeof draft["title"] === "string" ? draft["title"] : null,
      content: typeof draft["content"] === "string" ? draft["content"] : "",
      status: typeof sentFacts.sent.status === "string" ? sentFacts.sent.status : null,
      unresolved: typeof draft["unresolved"] === "boolean" ? draft["unresolved"] : null,
      updates: typeof draft["updates"] === "string" ? draft["updates"] : null,
      eventDate: typeof draft["eventDate"] === "string" ? draft["eventDate"] : null,
      settlesWhen: draft["settlesWhen"],
      remind: typeof draft["remind"] === "string" ? draft["remind"] : null,
      occurredOn: typeof sentFacts.sent.occurredOn === "string" ? sentFacts.sent.occurredOn : null,
      recurring: draft["recurring"],
      about: about.mark,
      kind: typeof draft["kind"] === "string" ? draft["kind"] : null,
      feelings: feelings.inputs.length,
      traits: traits.inputs.length
    }, { since: check.since, day: writeUp?.happenedOn ?? null, exclude: batch, elsewhere: server["askFolders"](false, scope ?? server.scope).elsewhere, ...fence === undefined ? {} : { closed: fence } });
    if (checked !== null && "skip" in checked) {
      duplicates += 1;
      outcomes.push({
        stored: false,
        reason: "write-up-saved",
        skippedFor: { id: checked.skip.id, ...checked.skip.title === null ? {} : { title: checked.skip.title } },
        detail: writeUpSkippedDetail(checked.skip.id),
        ...notes.payload(factsDropped(sentFacts))
      });
      continue;
    }
    const settledBy = checked !== null && "settled" in checked ? checked.settled : null;
    let facts = sentFacts;
    if (settledBy !== null) {
      const { status: _open, ...rest } = sentFacts.sent;
      facts = { ...sentFacts, sent: rest };
      delete draft["unresolved"];
      delete draft["settlesWhen"];
    }
    const tags = tagsOf[n] ?? { dropped: [] };
    const reader = server["readerDeposit"](about.mark, draft["kind"], model, feelings.inputs, facts.sent);
    const ended = noneEndsOf({ updates: draft["updates"], recurring: draft["recurring"], occurredOn: facts.sent.occurredOn }, (id) => server.counterpart.store.row(id), (id) => server.counterpart["reminderHolder"](id));
    let result;
    try {
      result = await server.counterpart.submitSessionEnd(draft, {
        session,
        scope: scope ?? server.scope,
        at: server["today"](),
        facts: reader.facts,
        ...saidByUnread(facts) ? { saidByUnread: true } : {},
        ...reader.readerMeta === undefined ? {} : { readerMeta: reader.readerMeta },
        ...tags.sent === undefined ? {} : { tags: tags.sent },
        ...peopleOf[n] === undefined ? {} : { people: peopleOf[n] },
        ...reader.host === undefined ? {} : { host: reader.host },
        ...reader.readerSelf === undefined ? {} : { readerSelf: reader.readerSelf },
        about: reader.about,
        siblings: [...batch],
        ...relayOf[n] === null || relayOf[n] === undefined ? {} : { relayedFrom: relayOf[n] },
        ...cover === undefined ? {} : { cover },
        ...model === undefined ? {} : { model },
        ...writeUp === undefined ? {} : { writeUp },
        ...server["nightRun"]() ? { night: true } : {}
      });
    } catch (err) {
      outcomes.push({ stored: false, reason: "threw", detail: threwDetail(err), ...notes.payload(factsDropped(facts)) });
      continue;
    }
    relayDiffers(result, relayOf[n] ?? null, notes);
    if (result.deposited)
      deposited += 1;
    if (settledBy !== null && result.deposited && result.memoryId !== null) {
      try {
        server.counterpart.store.revise(result.memoryId, { meta: { [WRITE_UP_SETTLED_BY_META]: settledBy.id }, reason: "write-up-settled" });
      } catch {}
    }
    if (result.reason === "duplicate-content")
      duplicates += 1;
    const malformed = result.malformed ?? null;
    const room = Math.min(CONTRADICTION_TUNABLES.NEIGHBOURS, CONTRADICTION_TUNABLES.NEIGHBOURS_PER_CALL - listed);
    const neighbours = server["neighboursOf"](result, batch, room, session, scope === undefined && (room > 0 || reserved < 1) ? "elsewhere" : false);
    if (room <= 0 && neighbours.length > 0)
      reserved += 1;
    const askShown = neighbours.find((n2) => n2.openAsk !== undefined)?.id;
    listed += neighbours.length;
    if (result.memoryId !== null)
      batch.push(result.memoryId);
    outcomes.push({
      stored: result.deposited,
      reason: result.reason,
      ...result.memoryId === null ? {} : { id: result.memoryId },
      ...result.gate === null ? {} : { gate: result.gate },
      ...removedOf(Object(raw[n]), result.deposited, result.gate, result.redacted ?? []),
      ...malformed === null ? {} : { malformed },
      ...malformed === "KIND_UNKNOWN" ? { kinds: [...MEMORY_KINDS] } : {},
      ...malformed === "CONTENT_MISSING" || malformed === "CONTENT_EMPTY" ? { detail: ENTRY_CONTENT_REQUIRED } : {},
      ...server["recordFeelings"](result, reader.feelings, model, false),
      ...server["readerOwnNote"](reader),
      ...server["readerHeldNote"](result),
      ...server["readerSelfAbout"](result) ?? server["recordAbout"](result, reader.about),
      ...traits.inputs.length > 0 && server["readerHost"]() ? server["readerKeeps"](result, "traits") : server["recordTraits"](result, traits.inputs, model),
      ...reminderEcho(result, dated, server["today"]()),
      ...quietedEcho(result),
      ...noneEndedEcho(result, ended),
      ...titleEcho(result, TITLE_ASKED_NOTE),
      ...server["dateHintOf"](result, dated, draft["title"], draft["content"], facts.sent.status),
      ...server["sameDatedOf"](result, dated, batch, session),
      ...factsEcho(result, facts),
      ...tagsEcho(result, tags),
      ...peopleEcho(result, peopleOf[n]),
      ...cardEcho(result, server.counterpart.store.noCardsHere),
      ...server["settledOf"](result, draft["how"] !== undefined, scope !== undefined),
      ...threadOf(result),
      ...holdsEcho(server.counterpart.store, result),
      ...ownPlumbingEcho(result),
      ...neighbours.length === 0 ? {} : { neighbours },
      ...server["slotOf"](result),
      ...server["retoldOf"](result),
      ...server["stillDatedNear"](result, dated, facts.sent.status, batch, session),
      ...server["mayCloseOf"](result, { title: draft["title"], text: draft["content"], status: facts.sent.status }, askShown === undefined ? batch : [...batch, askShown]),
      ...server["answersReminder"](result, facts.sent, neighbours),
      ...checked !== null && "maybe" in checked && result.deposited ? { maySettle: { id: checked.maybe.id, ...checked.maybe.title === null ? {} : { title: checked.maybe.title } }, maySettleNote: writeUpMaybeNote(checked.maybe.id, scope !== undefined) } : {},
      ...settledBy !== null && result.deposited ? { settledBy: { id: settledBy.id, ...settledBy.title === null ? {} : { title: settledBy.title } }, settledByNote: writeUpSettledNote(settledBy.id) } : {},
      ...notes.payload(factsDropped(facts))
    });
  }
  return { outcomes, deposited, duplicates, entries, notes: notesOf };
}
async function writeUpField(server, args, extra) {
  const session = server.session;
  const notes = [];
  const written = [];
  const out = await writeUpDoor({
    counterpart: server.counterpart,
    registryDir: server["registryDir"],
    scope: server.scope,
    session,
    now: server["nowFn"](),
    args,
    deposit: async (raw, cover, scope, writeUp, check) => {
      const done = await server["depositEntries"](raw, session, cover, scope, writeUp, check);
      notes.push(...done.notes);
      written.push(...done.outcomes);
      return done;
    }
  });
  if (written.length > 0)
    server["noteWrite"]("session_end", server["result"]({}, false), notes, written);
  const body = out.body;
  const ended = args["writeUp"];
  const known = isSessionId(ended) && readSession(server["registryDir"], ended) !== null;
  server["emit"]("mcp.write_up", known ? ended : undefined, {
    reason: out.reason,
    part: typeof body["part"] === "number" ? body["part"] : null,
    of: typeof body["of"] === "number" ? body["of"] : null,
    deposited: typeof body["deposited"] === "number" ? body["deposited"] : 0,
    marked: typeof body["marked"] === "boolean" ? body["marked"] : null,
    skipped: typeof body["skipped"] === "number" ? body["skipped"] : 0
  });
  if (out.isError && body["stored"] === false && out.reason !== "nothing-landed") {
    server["emit"]("mcp.refused", undefined, { tool: "session_end", reason: out.reason });
  }
  return server["result"](Object.keys(extra).length === 0 ? body : { ...body, ...extra }, out.isError);
}
function drewOnField(server, raw, via) {
  if (raw === undefined || raw === null)
    return null;
  if (!Array.isArray(raw) || !raw.every((id) => typeof id === "string")) {
    return { credited: [], reason: "drewOn-malformed", detail: "drewOn is a list of memory ids, as strings." };
  }
  if (raw.length === 0)
    return null;
  if (isUnnamed(server)) {
    return {
      credited: [],
      reason: "session-unnamed",
      detail: `Name your session to say what you drew on: session: <the id wake gave this chat>. This call named none${filedUnder(server)}.`
    };
  }
  const session = server.session;
  let out;
  try {
    out = server.counterpart.creditDrewOn(session, raw, { at: server["today"](), opened: handedTo(server, session) });
  } catch (err) {
    return { credited: [], reason: "threw", detail: String(err.message ?? err) };
  }
  const byReason = {};
  for (const r of out.refused)
    byReason[r.reason] = (byReason[r.reason] ?? 0) + 1;
  if (out.capped.length > 0)
    byReason["capped"] = out.capped.length;
  server["telemetry"](() => {
    server.counterpart.noteAdapterEvent(RECALL_CREDIT_EVENT, {
      source: "drewOn",
      via,
      reason: out.credited.length > 0 ? "credited" : "nothing-to-credit",
      session,
      date: server["today"](),
      day: out.day,
      considered: out.named,
      credited: out.credited.length,
      refused: byReason,
      ids: out.credited.slice(0, 64),
      how: out.credited.slice(0, 64).map(() => "drewOn"),
      idsTotal: out.credited.length,
      refusedIds: out.refused.slice(0, 64).map((r) => redactSecrets(r.id)),
      capped: out.capped.slice(0, 64),
      linked: out.linked
    });
  });
  return {
    credited: out.credited,
    ...out.refused.length === 0 ? {} : { refused: out.refused },
    ...out.capped.length === 0 ? {} : { capped: out.capped, cap: `At most ${String(DREW_ON_MAX_PER_BOUNDARY)} per boundary, the first named; these were not credited.` },
    ...out.actedOn.length === 0 ? {} : { actedOn: out.actedOn, actedOnNote: "Dated memories you acted on: they will not come back as footnotes around this date again." },
    ...out.replacedHere === undefined ? {} : { replacedHere: out.replacedHere }
  };
}
function handedTo(server, session) {
  const seen = server["seenBySession"];
  return new Set([...seen.get(server["seenKey"]()) ?? [], ...seen.get(session) ?? []]);
}
function ratedField(server, raw, drewOnOutcome) {
  if (raw === undefined || raw === null)
    return null;
  if (!Array.isArray(raw)) {
    return { rated: 0, reason: "rated-malformed", detail: "rated is a list of {id, score} objects, score an integer 0 to 3." };
  }
  if (raw.length === 0)
    return null;
  if (isUnnamed(server)) {
    return { rated: 0, reason: "session-unnamed", detail: "Name your session to rate what you were shown: session: <the id wake gave this chat>." };
  }
  const session = server.session;
  try {
    const opened = handedTo(server, session);
    const credited = drewOnOutcome?.["credited"];
    const drewOn = Array.isArray(credited) ? credited.filter((x) => typeof x === "string") : [];
    const out = server.counterpart.rateShown(session, raw, { opened, drewOn, at: server["today"]() });
    return {
      rated: out.rated.length,
      ...out.refused.length === 0 ? {} : { refused: out.refused.map((r) => r.id.length === 0 ? { index: r.index, reason: r.reason } : { id: r.id, reason: r.reason }) },
      ...out.replaced.length === 0 ? {} : { replaced: out.replaced, replacedNote: "Rated twice in this call: the last score counts." },
      coverage: `${String(out.coverage.rated)} of ${String(out.coverage.shown)} footnotes shown since you last rated`,
      ...out.drewOnUnrated.length === 0 ? {} : { drewOnUnrated: out.drewOnUnrated },
      ...out.recorded || out.rated.length === 0 ? {} : { recorded: false }
    };
  } catch (err) {
    return { rated: 0, reason: "threw", detail: String(err.message ?? err) };
  }
}
function writeHandoffField(server, raw) {
  if (raw === undefined || raw === null)
    return null;
  let out;
  try {
    if (typeof raw !== "string") {
      out = server.counterpart.refuseHandoff("not-text", { session: server.session });
    } else if (server.scopeSource === "store" || sameScope(server.scope, server.counterpart.store.dir)) {
      out = server.counterpart.refuseHandoff("no-scope", { session: server.session });
    } else if (raw.trim().length === 0) {
      out = server.counterpart.clearHandoff({ scope: server.scope, session: server.session });
    } else {
      out = server.counterpart.writeHandoff(raw, {
        scope: server.scope,
        session: server.session,
        model: server["sessionModel"]() ?? null,
        build: server["identity"]?.build.version ?? installedVersion()
      });
    }
  } catch (err) {
    return { written: false, reason: "threw", detail: String(err.message ?? err) };
  }
  server["emit"]("mcp.handoff", out.id ?? undefined, {
    written: out.written,
    reason: out.reason,
    bytes: out.bytes
  });
  return {
    written: out.written,
    reason: out.reason,
    ...out.id === null ? {} : { id: out.id },
    bytes: out.bytes,
    ...out.version === null ? {} : { version: out.version },
    ...out.gate === null ? {} : { gate: out.gate },
    ...out.redacted === null ? {} : { redacted: true },
    ...out.showsForDays === null ? {} : { showsForDays: out.showsForDays },
    ...out.others === undefined || out.others.length === 0 ? {} : { others: out.others }
  };
}
function unnamedHandoffField(server, raw) {
  if (raw === undefined || raw === null)
    return null;
  const words = chatWordsFor(server.host);
  const detail = `Name your session to leave or retire a handoff: session: <the id wake gave this chat>${words.codeTabClause}. This call named none${filedUnder(server)}.`;
  try {
    const out = server.counterpart.refuseHandoff("session-unnamed", { session: server.session });
    server["emit"]("mcp.handoff", undefined, { written: false, reason: out.reason, bytes: 0 });
    return { written: false, reason: out.reason, bytes: 0, detail };
  } catch (err) {
    return { written: false, reason: "threw", detail: String(err.message ?? err) };
  }
}
function retireHandoffField(server, raw, justWritten = null) {
  if (raw === undefined || raw === null)
    return null;
  const ids = typeof raw === "string" ? [raw] : raw;
  if (Array.isArray(ids) && ids.length === 0)
    return null;
  const outcome = (id, out) => {
    server["emit"]("mcp.handoff.retire", out.id ?? undefined, { written: out.written, reason: out.reason });
    return { ...id === null ? {} : { id }, written: out.written, reason: out.reason, bytes: out.bytes };
  };
  try {
    if (!Array.isArray(ids) || ids.some((id) => typeof id !== "string")) {
      return [outcome(null, server.counterpart.refuseHandoff("not-text", { session: server.session }))];
    }
    if (server.scopeSource === "store" || sameScope(server.scope, server.counterpart.store.dir)) {
      return [outcome(null, server.counterpart.refuseHandoff("no-scope", { session: server.session }))];
    }
    return [...new Set(ids)].map((id) => justWritten !== null && id.trim() === justWritten ? { id, written: false, reason: "kept", bytes: 0, detail: "This call's handoff replaced it already; nothing retired." } : outcome(id, server.counterpart.retireHandoff(id, { scope: server.scope, session: server.session })));
  } catch (err) {
    return [{ written: false, reason: "threw", detail: String(err.message ?? err) }];
  }
}
async function chapterTool(server, args) {
  if (server.observer)
    return server["standDown"]("chapter");
  const bound = server["requireBoundSession"](args["session"], "chapter");
  if (bound !== null)
    return bound;
  const drewOn = server["drewOnField"](args["drewOn"], "chapter");
  const withDrewOn = drewOn === null ? {} : { drewOn };
  const text = args["text"];
  if (typeof text !== "string" || text.trim().length === 0) {
    return server["refuse"]("chapter", "text-required", {
      detail: "A chapter has to say something. Nothing worth writing is a real answer \u2014 say nothing at all instead.",
      ...withDrewOn
    });
  }
  const session = server.session;
  const title = args["title"];
  const summary = args["summary"];
  const about = readAbout(args["about"]);
  if ("refused" in about)
    return server["refuse"]("chapter", "about-malformed", { detail: about.refused, ...withDrewOn });
  const model = readSession(server["registryDir"], session)?.model;
  const readerDrops = server["readerHost"]() && (about.mark === "me" || about.mark === "us");
  const chapterAbout = readerDrops ? null : about.mark;
  let written;
  try {
    written = server.counterpart.appendEpisode(session, text, {
      scope: server.scope,
      ...typeof title === "string" && title.length > 0 ? { title } : {},
      ...model === undefined ? {} : { model },
      ...chapterAbout === null ? {} : { about: chapterAbout },
      ...server["readerHost"]() ? { host: server["host"] } : {},
      ...typeof summary === "string" && summary.trim().length > 0 ? { summary } : {},
      ...server.host === CLAUDE_AI_HOST ? { newDayOpens: true } : {}
    });
  } catch (err) {
    return server["refuse"]("chapter", "threw", { detail: String(err.message ?? err), ...withDrewOn });
  }
  server["emit"]("mcp.chapter", written.episodeId ?? undefined, {
    session,
    stored: written.appended,
    reason: written.reason,
    chapter: written.chapter,
    created: written.created
  });
  return server["result"]({
    stored: written.appended,
    reason: written.reason,
    session,
    episodeId: written.episodeId,
    chapter: written.chapter,
    created: written.created,
    ...written.gate === null ? {} : { gate: written.gate },
    ...chapterAbout === null || !written.appended ? {} : { about: chapterAbout },
    ...readerDrops && written.appended ? { aboutDropped: { mark: about.mark, reason: "reader-host", note: `Not marked about ${String(about.mark)}: in this memory that is the counterpart's, and this chapter was written from another host.` } } : {},
    ...written.summary === null ? {} : { summary: summaryAnswer(written.summary) },
    ...server.host === CLAUDE_AI_HOST && written.appended ? { next: NEXT_CHAPTER_NOTE } : {},
    ...withDrewOn
  }, !written.appended);
}
function summaryAnswer(s) {
  const out = { outcome: s.outcome, chapter: s.chapter };
  if (s.id !== null)
    out["memoryId"] = s.id;
  if (s.reason !== undefined)
    out["reason"] = s.reason;
  if (s.outcome === "absent" && s.id === null) {
    out["note"] = "No summary yet: the chapter's opening lines will stand in. Pass `summary` on your next chapter call to write one in your own words.";
  } else if (s.outcome === "kept") {
    out["note"] = "This chapter already has the summary you wrote; a summary is written once.";
  } else if (s.outcome === "refused") {
    out["note"] = "The summary was turned away; the chapter's opening lines will stand in.";
  }
  return out;
}
function writeUpFence(server, here) {
  const on = server["folderOn"]();
  if (on === undefined)
    return;
  const store = server.counterpart.store;
  const at = (here ?? "").trim();
  return (row) => memoryClosedTo(store, row, on, at === "" ? undefined : at);
}

export { ENTRY_CONTENT_REQUIRED, sessionEndTool, depositEntries, writeUpField, drewOnField, ratedField, writeHandoffField, unnamedHandoffField, retireHandoffField, chapterTool };
