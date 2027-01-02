// @bun
import {
  daysBetween
} from "./chunk-975a8e5f.js";
import {
  foldersOn,
  scopesPath
} from "./chunk-dd0f420a.js";
import {
  TUNABLES,
  pageWriterMode
} from "./chunk-a28ac745.js";
import {
  seatAsk
} from "./chunk-e7d45d1d.js";
import {
  NIGHT_WRITE_UP_EVENT,
  SELF_BRIEFING_EVENT
} from "./chunk-8fc1e08a.js";
import {
  finding
} from "./chunk-602bae14.js";
import {
  NIGHT_RUNNER_PREFIX,
  NON_INTERACTIVE_ENTRYPOINTS,
  WRITE_UP_CLAIM_MS,
  WRITE_UP_PART_BYTES,
  WRITE_UP_PLUMBING_RULE,
  claimedByOther,
  firstUnwrittenPart,
  grantWriteUps,
  listSessions,
  pointable,
  progressKey,
  readWriteUpProgress,
  recordSession,
  updateWriteUpProgress,
  writeUpEntries,
  writeUpPartsDated,
  writeUpPlan,
  writeUpStanding
} from "./chunk-ade0ea37.js";
import {
  dreamSkippedOf,
  dreamSkippedWords,
  dreamingSetting,
  nightPartsWords,
  nightRunLost,
  nightRunOf,
  nightRunWords,
  nightTokenCount,
  nightTokensWords
} from "./chunk-ba607c3a.js";
import {
  coreBeliefFloors,
  coreFromBeliefs,
  coreSupport,
  pageTrace
} from "./chunk-ef0f0ec8.js";
import {
  dayBefore,
  hasDayBefore,
  lastPageWriterRun,
  pageWriterDue,
  pageWriterNight,
  pageWriterRuns,
  pageWriterStatus
} from "./chunk-752a0cfc.js";
import {
  clearedMarker,
  findPageRow,
  readSelfPage
} from "./chunk-2a101a31.js";
import {
  SELF_TUNABLES
} from "./chunk-3400e54b.js";
import {
  calendarDate
} from "./chunk-04a2ee62.js";

// src/adapters/claude-code/night-catch-up.ts
import { Buffer } from "buffer";
import { randomBytes } from "crypto";

// src/adapters/claude-code/awake.ts
function realSchedule(fn, ms) {
  const t = setTimeout(fn, ms);
  t.unref?.();
  return () => {
    clearTimeout(t);
  };
}
function accounts(opts) {
  const now = opts.now ?? (() => Date.now());
  const tick = opts.tickMs ?? TUNABLES.NIGHT_AWAKE_TICK_MS;
  const gap = opts.gapMs ?? TUNABLES.NIGHT_ASLEEP_GAP_MS;
  let last = now();
  let awake = 0;
  let asleep = 0;
  return {
    tick,
    look() {
      const t = now();
      const elapsed = t - last;
      last = t;
      if (elapsed > gap) {
        const slept = elapsed - tick;
        awake += tick;
        asleep += slept;
        try {
          opts.onSlept?.(slept);
        } catch {}
      } else if (elapsed > 0) {
        awake += elapsed;
      }
    },
    awake: () => awake,
    asleep: () => asleep
  };
}
function awakeMeter(opts = {}) {
  const a = accounts(opts);
  const schedule = opts.schedule ?? realSchedule;
  let cancel = null;
  const step = () => {
    a.look();
    if (cancel !== null)
      cancel = schedule(step, a.tick);
  };
  cancel = schedule(step, a.tick);
  return {
    asleepMs() {
      a.look();
      return a.asleep();
    },
    stop() {
      cancel?.();
      cancel = null;
    }
  };
}
function armAwake(fn, ms, opts = {}) {
  const a = accounts(opts);
  const schedule = opts.schedule ?? realSchedule;
  let cancel = null;
  const step = () => {
    a.look();
    const left = ms - a.awake();
    if (left <= 0) {
      cancel = null;
      fn();
      return;
    }
    cancel = schedule(step, Math.min(a.tick, left));
  };
  cancel = schedule(step, Math.min(a.tick, ms));
  return () => {
    cancel?.();
    cancel = null;
  };
}

// src/adapters/claude-code/night-catch-up.ts
var CATCH_UP_RUN_PREFIX = "cup_";
function newCatchUpRunId() {
  return `${CATCH_UP_RUN_PREFIX}${randomBytes(6).toString("hex")}`;
}
function catchUpRunner(run, batch = 1) {
  return batch <= 1 ? `${NIGHT_RUNNER_PREFIX}${run}` : `${NIGHT_RUNNER_PREFIX}${run}-${String(batch)}`;
}
function plannedParts(plan) {
  return plan.subjects.reduce((n, s) => n + s.served, 0);
}
function catchUpOwing(plan, dataDir, folders) {
  return plan.filter((h) => h.owes && pointable(h, dataDir, folders));
}
function owedBefore(c, date, folders) {
  try {
    const zone = c.store.zone();
    return catchUpOwing(writeUpPlan({ store: c.store, spans: c.spans }), c.store.dir, folders).filter((h) => calendarDate(h.clockFrom, zone) < date).length;
  } catch {
    return null;
  }
}
var NOTHING_OWED_BEFORE_KEY = "night.nothing-owed-before";
function planCatchUp(c, opts) {
  const runner = opts.runner ?? catchUpRunner(opts.run);
  const maxSessions = opts.sessions ?? Number.POSITIVE_INFINITY;
  const maxBytes = opts.bytes ?? TUNABLES.NIGHT_WRITE_UP_BYTES;
  const maxParts = Math.max(1, Math.min(opts.parts ?? TUNABLES.NIGHT_WRITE_UP_BATCH_PARTS, opts.room ?? Number.POSITIVE_INFINITY));
  const dir = c.store.dir;
  const zone = c.store.zone();
  const plan = writeUpPlan({ store: c.store, spans: c.spans });
  const progress = readWriteUpProgress(c.store);
  const owing = catchUpOwing(plan, dir, opts.folders).sort((a, b) => a.clockFrom - b.clockFrom || (a.session < b.session ? -1 : 1));
  const subjects = [];
  let busy = 0;
  let bounded = 0;
  let total = 0;
  let taken = 0;
  for (const h of owing) {
    if (claimedByOther(progress, h.session, runner, opts.now) !== null) {
      busy += 1;
      continue;
    }
    let here = null;
    for (const scope of h.scopes) {
      const s = writeUpStanding(plan, dir, h.session, scope, opts.now, { progress });
      if (s.status === "owed") {
        here = s.here;
        break;
      }
    }
    if (here === null)
      continue;
    const p = progress[progressKey(h.session, here)];
    const chunk = p?.chunk ?? WRITE_UP_PART_BYTES;
    if (p !== undefined && p.answer !== undefined && p.waiting !== true) {
      if (subjects.length >= maxSessions || taken >= maxParts) {
        bounded += 1;
        continue;
      }
      subjects.push({ session: h.session, here, lived: calendarDate(h.clockFrom, zone), from: p.parts, upTo: p.parts, of: p.parts, bytes: 0, done: Math.min(p.done, p.parts), served: 1, passed: [] });
      taken += 1;
      continue;
    }
    const parts = writeUpPartsDated(writeUpEntries(c.spans, { session: h.session, scopes: [here] }), chunk);
    const done = Math.min(p?.done ?? 0, parts.length);
    if (done >= parts.length)
      continue;
    if (subjects.length >= maxSessions || taken >= maxParts) {
      bounded += 1;
      continue;
    }
    const from = firstUnwrittenPart(parts, done + 1);
    const passedParts = [];
    for (let k = done + 1;k < from; k++)
      passedParts.push(k);
    let upTo = from - 1;
    let served = 0;
    let bytes = 0;
    for (let k = from;k <= parts.length; k++) {
      const part = parts[k - 1];
      if (part === undefined)
        break;
      if (k > from && k < parts.length && part.unwritten === 0) {
        passedParts.push(k);
        continue;
      }
      const b = Buffer.byteLength(part.text, "utf8");
      if (taken + served >= maxParts)
        break;
      if (total + bytes + b > maxBytes && !(total === 0 && served === 0))
        break;
      served += 1;
      bytes += b;
      upTo = k;
    }
    while (passedParts.length > 0 && passedParts[passedParts.length - 1] > upTo)
      passedParts.pop();
    if (served === 0) {
      bounded += 1;
      continue;
    }
    if (upTo < parts.length)
      bounded += 1;
    total += bytes;
    taken += served;
    const first = parts[from - 1];
    subjects.push({
      session: h.session,
      here,
      lived: calendarDate(first !== undefined && first.lastAt > 0 ? first.lastAt : h.clockFrom, zone),
      from,
      upTo,
      of: parts.length,
      bytes,
      done,
      served,
      passed: passedParts
    });
  }
  return { runner, subjects, owed: owing.length, busy, bounded, bytes: total };
}
function owedParts(c, now, folders) {
  const dir = c.store.dir;
  const plan = writeUpPlan({ store: c.store, spans: c.spans });
  const progress = readWriteUpProgress(c.store);
  let n = 0;
  for (const h of catchUpOwing(plan, dir, folders)) {
    for (const scope of h.scopes) {
      const s = writeUpStanding(plan, dir, h.session, scope, now, { progress });
      if (s.status !== "owed")
        continue;
      const p = progress[progressKey(h.session, s.here)];
      if (p !== undefined && p.answer !== undefined && p.waiting !== true)
        continue;
      const parts = writeUpPartsDated(writeUpEntries(c.spans, { session: h.session, scopes: [s.here] }), p?.chunk ?? WRITE_UP_PART_BYTES);
      n += Math.max(0, parts.length - Math.min(p?.done ?? 0, parts.length));
    }
  }
  return n;
}
function grantCatchUp(c, plan, opts) {
  const dir = c.store.dir;
  const scope = opts.scope.length > 0 ? opts.scope : dir;
  const kept = [];
  const ok = updateWriteUpProgress(c.store, (all) => {
    kept.length = 0;
    for (const s of plan.subjects) {
      if (claimedByOther(all, s.session, plan.runner, opts.now) !== null)
        continue;
      const key = progressKey(s.session, s.here);
      const p = all[key];
      all[key] = {
        ...p ?? {},
        chunk: p?.chunk ?? WRITE_UP_PART_BYTES,
        parts: s.of,
        done: Math.min(p?.done ?? 0, s.of),
        handedAt: opts.now,
        claim: { by: plan.runner, at: opts.now, upTo: s.upTo }
      };
      kept.push(s);
    }
    return kept.length > 0;
  });
  if (!ok)
    return null;
  const claimed = { ...plan, subjects: [...kept], busy: plan.busy + (plan.subjects.length - kept.length) };
  if (kept.length === 0)
    return claimed;
  try {
    if (grantWriteUps(dir, { runner: plan.runner, scope, subjects: kept.map((s) => s.session), at: opts.now }))
      return claimed;
  } catch {}
  releaseCatchUp(c, claimed, { scope: opts.scope, now: opts.now });
  return null;
}
function endStaleRunners(dir, now) {
  let n = 0;
  try {
    for (const r of listSessions(dir)) {
      if (!r.sessionId.startsWith(NIGHT_RUNNER_PREFIX) || r.endedAt !== null)
        continue;
      if (now - r.lastBoundaryAt < WRITE_UP_CLAIM_MS)
        continue;
      grantWriteUps(dir, { runner: r.sessionId, scope: r.scope, subjects: [], at: now });
      recordSession(dir, { sessionId: r.sessionId, scope: r.scope, phase: "end", at: now });
      n += 1;
    }
  } catch {}
  return n;
}
function releaseCatchUp(c, plan, opts) {
  const dir = c.store.dir;
  const scope = opts.scope.length > 0 ? opts.scope : dir;
  try {
    updateWriteUpProgress(c.store, (map) => {
      let changed = false;
      for (const [key, p] of Object.entries(map)) {
        if (p.claim?.by !== plan.runner)
          continue;
        const { claim: _mine, ...rest } = p;
        map[key] = rest;
        changed = true;
      }
      return changed;
    });
  } catch {}
  try {
    grantWriteUps(dir, { runner: plan.runner, scope, subjects: [], at: opts.now });
    recordSession(dir, { sessionId: plan.runner, scope, phase: "end", at: opts.now });
  } catch {}
}
function renewCatchUp(c, plan, opts) {
  const dir = c.store.dir;
  const scope = opts.scope.length > 0 ? opts.scope : dir;
  try {
    updateWriteUpProgress(c.store, (map) => {
      let changed = false;
      for (const [key, p] of Object.entries(map)) {
        if (p.claim?.by !== plan.runner)
          continue;
        map[key] = { ...p, claim: { ...p.claim, at: opts.now } };
        changed = true;
      }
      return changed;
    });
  } catch {}
  try {
    recordSession(dir, { sessionId: plan.runner, scope, phase: "boundary", at: opts.now });
  } catch {}
}
function catchUpPrompt(plan) {
  const lines = [
    "You are catching up, in a windowless session of your own: some conversations ended before they were written up, and you write them up now \u2014 second-hand, from what was said and what that session said back.",
    `Use only the counterparts session_end tool, always with session: "${plan.runner}". For each session below, in order:`,
    "1. Call session_end with writeUp: <its id> and no memories. It returns one part of that conversation.",
    '2. Call session_end with writeUp: <its id>, part: <that part>, memories: [...] \u2014 what caught your attention in it, one idea each, in your own words. Do not write again what is marked as already written up. If nothing that is not marked so is worth keeping, send memories: [] with nothing: "<one line: why>"; an empty answer without that line is refused while the part holds words not yet written up.',
    `3. Fetch again for its next part, until the answer is "written-up" or the door says this run's allowance for it is spent. Then the next session.`,
    WRITE_UP_PLUMBING_RULE,
    "",
    "Sessions:",
    ...plan.subjects.map((s) => `- ${s.session}: lived ${s.lived}; ${s.upTo === s.from ? `part ${String(s.from)}` : `parts ${String(s.from)}\u2013${String(s.upTo)}`} of ${String(s.of)}.`),
    "",
    "When every session above is done, stop. Nothing else is needed."
  ];
  return lines.join(`
`);
}
function measure(c, subjects, now, folders) {
  const after = writeUpPlan({ store: c.store, spans: c.spans });
  const progress = readWriteUpProgress(c.store);
  let written = 0;
  let parts = 0;
  let allowed = 0;
  let passed = 0;
  let unread = 0;
  const tally = (s, reached) => {
    if (s.served === undefined || s.passed === undefined)
      return;
    const back = s.passed.filter((k) => k <= reached).length;
    passed += back;
    unread += Math.max(0, s.served - Math.max(0, reached - s.done - back));
  };
  for (const s of subjects) {
    if (writeUpStanding(after, c.store.dir, s.session, s.here, now, { progress }).status !== "owed") {
      written += 1;
      allowed += 1;
      parts += Math.max(0, s.of - s.done);
      tally(s, Math.max(s.upTo, s.done + (s.served ?? 0)));
      continue;
    }
    const p = progress[progressKey(s.session, s.here)];
    if (p !== undefined)
      parts += Math.max(0, p.done - s.done);
    if (p !== undefined && p.done >= s.upTo && p.done > s.done)
      allowed += 1;
    tally(s, Math.min(Math.max(p?.done ?? s.done, s.done), s.upTo));
  }
  const left = catchUpOwing(after, c.store.dir, folders).length;
  return { written, parts, left, allowed, passed, unread };
}
async function runChild(input, plan, prompt) {
  const ask = seatAsk("catch-up", {
    prompt,
    run: input.run,
    session: plan.runner,
    scope: input.scope,
    limits: { turns: TUNABLES.NIGHT_WRITE_UP_MAX_TURNS, ms: TUNABLES.NIGHT_WRITE_UP_MS }
  });
  try {
    const answer = await input.seat.answer(ask);
    if (answer.refused !== null)
      return { state: "could-not-start", code: null, detail: null };
    const state = !answer.started ? "could-not-start" : answer.timedOut ? "timed-out" : answer.code === 0 ? "done" : "failed";
    const said = answer.failure;
    const failed = state === "failed" && typeof said === "string" && said.length > 0;
    return { state, code: answer.code, detail: failed ? said : null, ...failed && answer.signedOut === true ? { signedOut: true } : {} };
  } catch {
    return { state: "could-not-start", code: null, detail: null };
  }
}
async function runCatchUp(input) {
  let holding = null;
  const onSlept = () => {
    if (holding === null)
      return;
    const c = input.open();
    try {
      renewCatchUp(c, holding, { scope: input.scope, now: input.now() });
    } finally {
      c.close();
    }
  };
  const meter = input.awake?.(onSlept) ?? awakeMeter({ onSlept });
  try {
    return await catchUpBatches(input, meter, (plan) => {
      holding = plan;
    });
  } finally {
    meter.stop();
  }
}
async function catchUpBatches(input, meter, hold) {
  const startedAt = input.now();
  const folders = () => input.configPath === undefined || input.configPath.length === 0 ? undefined : foldersOn(scopesPath(input.configPath));
  const deadline = startedAt + (input.totalMs ?? TUNABLES.NIGHT_WRITE_UP_TOTAL_MS);
  let room = input.parts ?? TUNABLES.NIGHT_WRITE_UP_PARTS;
  const granted = new Map;
  let batches = 0;
  let state = "done";
  let code = null;
  let detail = null;
  let signedOut = false;
  let parts = 0;
  let passed = 0;
  let unread = 0;
  let busy = 0;
  let bytes = 0;
  let owed = 0;
  let limit = null;
  for (;; ) {
    if (batches > 0 && room <= 0) {
      limit = "parts";
      break;
    }
    if (batches > 0 && input.now() - meter.asleepMs() + TUNABLES.NIGHT_WRITE_UP_MS > deadline) {
      limit = "time";
      break;
    }
    const at = input.now();
    let plan;
    let prompt = "";
    let lost = false;
    try {
      const c = input.open();
      try {
        if (batches === 0)
          endStaleRunners(c.store.dir, at);
        const on = folders();
        plan = planCatchUp(c, { run: input.run, runner: catchUpRunner(input.run, batches + 1), now: at, room, ...on === undefined ? {} : { folders: on } });
        if (batches === 0) {
          if (plan.owed === 0)
            return null;
          owed = plan.owed;
        }
        if (plan.subjects.length > 0) {
          const claimed = grantCatchUp(c, plan, { scope: input.scope, now: at });
          if (claimed === null)
            lost = true;
          else {
            plan = claimed;
            if (plan.subjects.length > 0)
              prompt = catchUpPrompt(plan);
          }
        }
      } finally {
        c.close();
      }
    } catch {
      if (batches === 0)
        return null;
      state = "partial";
      break;
    }
    busy = plan.busy;
    if (lost) {
      state = batches === 0 ? "could-not-start" : "partial";
      break;
    }
    if (plan.subjects.length === 0) {
      if (batches === 0)
        state = "none-granted";
      break;
    }
    batches += 1;
    bytes += plan.bytes;
    room -= plannedParts(plan);
    for (const s of plan.subjects) {
      const key = progressKey(s.session, s.here);
      const was = granted.get(key);
      granted.set(key, { session: s.session, here: s.here, from: was?.from ?? s.from, upTo: s.upTo, of: s.of, done: was?.done ?? s.done });
    }
    try {
      input.onBatch?.({ batch: batches, plan });
    } catch {}
    hold(plan);
    const child = await runChild(input, plan, prompt);
    hold(null);
    code = child.code;
    detail = child.detail;
    signedOut = child.signedOut === true;
    let m = null;
    try {
      const c = input.open();
      try {
        releaseCatchUp(c, plan, { scope: input.scope, now: input.now() });
        m = measure(c, plan.subjects, input.now());
      } finally {
        c.close();
      }
    } catch {
      m = null;
    }
    if (m !== null) {
      parts += m.parts;
      passed += m.passed;
      unread += m.unread;
    }
    if (child.state !== "done") {
      state = child.state === "could-not-start" && batches > 1 ? "partial" : child.state;
      break;
    }
    if (m === null || m.allowed < plan.subjects.length || m.parts === 0 && m.written === 0) {
      state = "partial";
      break;
    }
  }
  const endedAt = input.now();
  const slept = meter.asleepMs();
  const report = (over) => ({
    run: input.run,
    runner: catchUpRunner(input.run),
    state,
    granted: granted.size,
    written: 0,
    parts,
    passed,
    unread,
    left: owed,
    partsLeft: null,
    bounded: 0,
    busy,
    bytes,
    ms: endedAt - startedAt,
    ...slept > 0 ? { sleptMs: slept } : {},
    code,
    detail,
    ...signedOut ? { signedOut: true } : {},
    batches,
    limit,
    ...over
  });
  try {
    const c = input.open();
    try {
      const on = folders();
      const m = measure(c, [...granted.values()], endedAt, on);
      const partsLeft = m.left === 0 ? 0 : owedParts(c, endedAt, on);
      const stopped = m.left > 0 ? limit : null;
      return record(input, report({ written: m.written, left: m.left, partsLeft, limit: stopped, bounded: stopped === null ? 0 : Math.max(0, m.left - busy) }), c);
    } finally {
      c.close();
    }
  } catch {
    return record(input, report({}));
  }
}
function record(input, report, open) {
  const data = {
    run: report.run,
    runner: report.runner,
    state: report.state,
    granted: report.granted,
    written: report.written,
    parts: report.parts,
    passed: report.passed,
    unread: report.unread,
    left: report.left,
    partsLeft: report.partsLeft,
    bounded: report.bounded,
    busy: report.busy,
    bytes: report.bytes,
    ms: report.ms,
    ...report.sleptMs === undefined ? {} : { sleptMs: report.sleptMs },
    code: report.code,
    ...report.detail === null ? {} : { detail: report.detail },
    ...report.signedOut === true ? { signedOut: true } : {},
    batches: report.batches,
    limit: report.limit
  };
  try {
    const write = (c) => {
      if (c.observer)
        return;
      c.store.appendEvent({ name: NIGHT_WRITE_UP_EVENT, day: c.store.livedDay(), ref: report.run, payload: data, dedupKey: `${NIGHT_WRITE_UP_EVENT}:${report.run}` });
    };
    if (open !== undefined)
      write(open);
    else {
      const c = input.open();
      try {
        write(c);
      } finally {
        c.close();
      }
    }
  } catch {}
  try {
    input.onEvent?.({ at: input.now(), name: NIGHT_WRITE_UP_EVENT, ref: report.run, data });
  } catch {}
  return report;
}
function catchUpOf(store, run) {
  try {
    const rows = store.eventLog({ name: NIGHT_WRITE_UP_EVENT, order: "desc", limit: 20 });
    for (const r of rows) {
      if (run !== undefined && r.ref !== run)
        continue;
      const p = JSON.parse(r.payload ?? "{}");
      const n = (k) => typeof p[k] === "number" ? p[k] : 0;
      const state = p["state"];
      return {
        run: typeof r.ref === "string" ? r.ref : "",
        at: r.at,
        state: typeof state === "string" ? state : "done",
        granted: n("granted"),
        written: n("written"),
        parts: n("parts"),
        passed: n("passed"),
        unread: n("unread"),
        left: n("left"),
        bounded: n("bounded"),
        busy: n("busy"),
        bytes: n("bytes"),
        ms: n("ms"),
        code: typeof p["code"] === "number" ? p["code"] : null,
        detail: typeof p["detail"] === "string" && p["detail"].length > 0 ? p["detail"] : null,
        ...p["signedOut"] === true ? { signedOut: true } : {},
        partsLeft: typeof p["partsLeft"] === "number" ? p["partsLeft"] : null,
        batches: typeof p["batches"] === "number" ? p["batches"] : 1,
        limit: p["limit"] === "parts" || p["limit"] === "time" ? p["limit"] : null
      };
    }
  } catch {}
  return null;
}
function catchUpWords(r) {
  const n = (k, one, many) => `${String(k)} ${k === 1 ? one : many}`;
  const partsLeft = typeof r.partsLeft === "number" && r.partsLeft > 0 ? `, ${n(r.partsLeft, "part", "parts")}` : "";
  const left = r.left === 0 ? "nothing left owed" : `${n(r.left, "session", "sessions")} still owed${partsLeft}`;
  if (r.state === "none-granted")
    return `nothing to take (${n(r.busy, "session was", "sessions were")} being written up elsewhere); ${left}`;
  if (r.state === "could-not-start")
    return `could not start; ${left}`;
  const how = r.state === "timed-out" ? " before its watchdog stopped it" : r.state === "failed" ? ` before it failed${typeof r.detail === "string" && r.detail.length > 0 ? ` (${r.detail})` : ""}` : r.state === "partial" ? " \u2014 it stopped before the rest (a usage limit, or it gave up)" : "";
  const over = r.bounded === 0 ? "" : r.limit === "time" ? " (it stopped at its hour)" : ` (${n(r.bounded, "was", "were")} over the run's ceiling)`;
  const passed = typeof r.passed === "number" && r.passed > 0 ? `, ${String(r.passed)} of them already written up in their own session` : "";
  const unread = typeof r.unread === "number" && r.unread > 0 ? `; ${n(r.unread, "part", "parts")} unread` : "";
  return `caught up ${String(r.written)} of ${n(r.granted, "session", "sessions")} (${n(r.parts, "part", "parts")} written${passed}${unread})${how}; ${left}${over}`;
}

// src/adapters/claude-code/doctor-self-page.ts
var DREAM_ROWS = 200;
function dreamingFindings(input, store) {
  let last;
  let ask;
  let setting;
  try {
    last = store.dreams({ limit: DREAM_ROWS }).find((d) => d.state !== "undone");
    ask = store.dreamAsk(input.today);
    setting = dreamingSetting(store);
  } catch {
    return [];
  }
  const when = last === undefined ? null : last.date ?? `lived day ${String(last.day)}`;
  const today = setting === "off" ? "off \u2014 no dreams (counterparts dream --setting ask turns it back on)" : ask === undefined ? "not started today" : ask.state === "declined" ? "asked today; the owner said not today" : ask.state === "launched" ? "started today, in the background" : "asked today";
  const unfinished = last !== undefined && last.state === "begun" ? `; dream ${last.id} is begun and not yet journaled` : "";
  const said = setting === "auto" ? 'auto (the first session of each day starts the nightly run in the background; say "no dreams", or counterparts dream --setting off, to turn it off)' : setting;
  return [
    finding("dreaming", "green", "Dreaming", `${said}; ${when === null ? "has not dreamed yet" : `last dreamed ${when}${last?.title ? ` \u2014 "${last.title}"` : ""}`}; ${today}${unfinished}`, "", { setting, last: when, dream: last?.id ?? null, ask: ask?.state ?? null })
  ];
}
function toldDuring(store, startedAt) {
  try {
    return pageWriterRuns(store, { limit: 50 }).some((r) => r.at >= startedAt && r.summary.trim().length > 0);
  } catch {
    return false;
  }
}
function nightRunFindings(input, store) {
  return [...lastNightFindings(input, store), ...headlessOnlyFindings(store)];
}
var HEADLESS_ONLY_AFTER_MS = 2 * 24 * 60 * 60000;
function headlessOnlyFindings(store) {
  try {
    if (dreamingSetting(store) !== "auto")
      return [];
    const now = store.now();
    const run = nightRunOf(store);
    let headless = 0;
    let oldest = now;
    for (const r of listSessions(store.dir)) {
      if (r.sessionId.startsWith(NIGHT_RUNNER_PREFIX))
        continue;
      if (r.entrypoint === undefined || !NON_INTERACTIVE_ENTRYPOINTS.has(r.entrypoint))
        return [];
      headless += 1;
      oldest = Math.min(oldest, r.startedAt);
    }
    if (headless === 0 || now - (run?.startedAt ?? oldest) < HEADLESS_ONLY_AFTER_MS)
      return [];
    return [
      finding("night-headless", "amber", "Nightly run", `auto; no night ${run === null ? "yet" : `since ${run.date}`}: only headless sessions here this week (claude -p, the Agent SDK), and a night waits for a session a person starts`, "Nothing is lost while it waits: the memories stay queued. Start one session by hand and the night runs.", { setting: "auto", headless })
    ];
  } catch {
    return [];
  }
}
function lastNightFindings(input, store) {
  let setting;
  let run;
  let now;
  try {
    setting = dreamingSetting(store);
    run = nightRunOf(store);
    now = store.now();
  } catch {
    return [];
  }
  if (run === null) {
    if (setting !== "auto")
      return [];
    return [finding("night-run", "green", "Nightly run", "auto; no headless run yet \u2014 the first session a person starts on a day with enough new memory, or with write-ups owed from an earlier day, starts one", "", { setting, state: null })];
  }
  const cu = catchUpOf(store, run.run);
  const caught = cu === null ? "" : `; catch-up: ${catchUpWords(cu)}`;
  const data = {
    setting,
    run: run.run,
    state: run.state,
    date: run.date,
    reason: run.reason,
    code: run.code,
    dream: run.dream,
    reflection: run.reflection,
    ...cu === null ? {} : { catchUp: cu.state, writtenUp: cu.written, writeUpParts: cu.parts, leftOwed: cu.left },
    ...run.usage?.total == null || !Number.isFinite(nightTokenCount(run.usage.total)) ? {} : { tokens: nightTokenCount(run.usage.total) }
  };
  const mins = (ms) => `${String(Math.max(1, Math.round(ms / 60000)))} min`;
  const took = run.endedAt === null ? "" : ` after ${mins(run.endedAt - run.startedAt)}`;
  const skipped = dreamSkippedOf(run);
  const what = run.kind === "reflection" ? "the reflection alone" : skipped !== null ? `the catch-up alone; ${dreamSkippedWords(skipped)}` : "the whole night";
  const missed = writerMissed(run.children ?? []);
  const writerNote = missed === null ? "" : `; day's end was missed (${missed})`;
  const cost = nightTokensWords(run.usage);
  const costNote = (cost === null ? "" : `; ${cost}`) + (toldDuring(store, run.startedAt) ? "; day summary: yes" : "");
  if (run.state === "done") {
    const ids = [run.dream, run.reflection].filter((x) => x !== null).join(", ");
    return [
      finding("night-run", missed !== null && setting === "auto" ? "amber" : "green", "Nightly run", `${setting}; last run ${run.date} (${what}) finished${took}${ids.length > 0 ? ` \u2014 ${ids}` : ""}${costNote}${writerNote}${caught}`, missed === null ? "" : "Nothing to do by hand: tomorrow's writer reads its own day. If it repeats, run claude -p once by hand in a terminal to see why it stops.", { ...data, ...missed === null ? {} : { writerMissed: missed } })
    ];
  }
  if (run.state === "partial") {
    const why = run.reason === "unfinished" ? "" : ` (${nightRunWords(run)})`;
    return [
      finding("night-run", setting === "auto" ? "amber" : "green", "Nightly run", `${setting}; the run of ${run.date} (${what}) was partial${took}: ${nightPartsWords(run)}${why}${costNote}${writerNote}${caught}`, "Nothing to do by hand: a later session picks up what did not run \u2014 a dream cut off is resumed, a reflection cut off runs alone.", { ...data, parts: (run.parts ?? []).join(",") })
    ];
  }
  if (run.state === "started") {
    const lost = nightRunLost(run, now);
    return [
      finding("night-run", lost && setting === "auto" ? "amber" : "green", "Nightly run", lost ? `${setting}; the run of ${run.date} started ${mins(now - run.startedAt)} ago and never reported an end \u2014 its process went away (a restart, a kill)` : `${setting}; running now (${what}), started ${mins(now - run.startedAt)} ago`, lost ? "The next session asks instead of starting another headless run. If this repeats, run claude -p once by hand in a terminal to see whether it hangs (a login, an update prompt)." : "", data)
    ];
  }
  const words = nightRunWords(run);
  const ended = run.state === "could-not-start" ? "could not start" : run.state === "timed-out" ? "timed out" : "failed";
  const fix = run.reason === "no-claude" ? "The headless run starts claude -p: put the claude command on the PATH the hooks see, or set dreaming to ask (counterparts dream --setting ask)." : run.reason === "signed-out" ? "Claude Code lost its sign-in while the run went (a switched account, an expired login). Once it is signed in, the next session asks: say dream there to run it." : run.reason === "quick-exit" ? "Run claude -p once by hand in a terminal to see why it stops (a login, an update prompt, or a claude too old for the night's flags \u2014 update it). Meanwhile the session asks instead." : run.reason === "nothing-ran" ? "The headless run needs the counterparts MCP server registered for claude at user scope (claude mcp list shows it); the server's own mcp.session rows say whether it refused the session." : "A later session starts it again, or asks when it cannot. counterparts dream --setting ask stops the headless runs.";
  return [finding("night-run", setting === "auto" ? "amber" : "green", "Nightly run", `${setting}; the run of ${run.date} (${what}) ${ended}${took}: ${words}${costNote}${writerNote}${caught}`, fix, data)];
}
function writerMissed(children) {
  const w = children.find((c) => c.child === "writer");
  if (w === undefined)
    return null;
  if (w.timedOut === true)
    return "stopped by its watchdog";
  if (w.skipped !== undefined)
    return `could not start: ${w.skipped}`;
  if (w.code !== null && w.code !== 0)
    return `exited ${String(w.code)}`;
  return null;
}
function selfPageFindings(store) {
  const page = readSelfPage(store);
  if (page === null) {
    const cleared = clearedPage(store);
    if (cleared !== null) {
      return [
        finding("self-page", "green", "Self page", `cleared ${cleared.on === "" ? "(date unrecorded)" : `on ${cleared.on}`}` + `${cleared.reason === "" ? "" : ` \u2014 ${cleared.reason}`}; ${cleared.versions} version${cleared.versions === 1 ? "" : "s"} kept`, cleared.versions > 0 ? `Put one back with: counterparts self-page --restore ${cleared.newest}.` : "", { present: false, cleared: true, on: cleared.on, versions: cleared.versions })
      ];
    }
    return [
      finding("self-page", "green", "Self page", "not written yet \u2014 still forming", "", { present: false, cleared: false })
    ];
  }
  const stale = pageStaleOn(page.revisedOn, store.today(), SELF_TUNABLES.PAGE_STALE_DAYS);
  const room = SELF_TUNABLES.PAGE_ROOM_BYTES;
  const overRoom = page.bytes > room;
  const shown = lastPageRung(store);
  const said = shown === null ? "" : `; the last wake showed ${PAGE_RUNG_WORDS[shown] ?? shown}`;
  const detail = `${page.bytes} bytes${overRoom ? ` (past its ${String(room)}-byte room)` : ""}, version ${page.version}` + `${page.short === null ? "" : `, with a ${String(page.short.bytes)}-byte short version`}, last revised ${page.revisedOn === "" ? "(unrecorded)" : page.revisedOn}` + `${page.by === null ? "" : ` by ${page.by}`}${said}`;
  const data = {
    present: true,
    bytes: page.bytes,
    version: page.version,
    revisedOn: page.revisedOn,
    stale,
    wakeShowsAll: !overRoom,
    room,
    hasShort: page.short !== null,
    rung: shown,
    daysSince: calendarDaysSince(page.revisedOn, store.today()),
    staleAfter: SELF_TUNABLES.PAGE_STALE_DAYS
  };
  const short = shown === "outline" || shown === "headings" || shown === "line" || shown === "none";
  const fix = !short ? "" : overRoom ? `Sessions are not reading the page whole. Give it a short version under ${String(room)} bytes (the self_page tool's \`short\`), or bring it under ${String(room)} bytes: counterparts self-page --write.` : `The page is within its room, so the wake's ceiling is too small for it: raise injectionBudgetBytes in the configuration (9000 is the default), or give the page a short version.`;
  return [
    stale ? finding("self-page", "amber", "Self page", `${detail} \u2014 stale (over ${SELF_TUNABLES.PAGE_STALE_DAYS} days)`, `Nothing has revised it lately: check day's end, or amend it yourself with counterparts self-page --write.${fix === "" ? "" : ` ${fix}`}`, data) : short ? finding("self-page", "amber", "Self page", detail, fix, data) : finding("self-page", "green", "Self page", detail, "", data)
  ];
}
function selfPageTraceFindings(store) {
  const page = readSelfPage(store);
  if (page === null)
    return [];
  const t = pageTrace(store, page);
  const n = (k, one, many) => `${String(k)} ${k === 1 ? one : many}`;
  const cited = t.source === "none" ? `no cites kept with it (written by ${page.by ?? "an unrecorded door"})` : `${t.source === "reflection" ? "its reflection's record cites" : "cites"} ${n(t.cites, "memory", "memories")}, ${String(t.live)} live${t.throughLater > 0 ? ` (${String(t.throughLater)} through a later memory)` : ""}, ${String(t.archivedOrMissing)} archived or missing`;
  const perClaim = t.uncited === null ? t.source === "none" ? "" : "; cites were not kept per claim for this version" : `; ${n(t.uncited, "claim", "claims")} with no memory behind ${t.uncited === 1 ? "it" : "them"}`;
  return [
    finding("self-page-trace", "green", "Self page claims", `${n(t.claims, "claim", "claims")}; ${cited}${perClaim}`, "", { claims: t.claims, source: t.source, cites: t.cites, live: t.live, archivedOrMissing: t.archivedOrMissing, throughLater: t.throughLater, uncited: t.uncited })
  ];
}
function coreSupportFindings(store) {
  return [...coreLaneFindings(store), ...coreBeliefFindings(store)];
}
function coreBeliefFindings(store) {
  if (!SELF_TUNABLES.CORE_FROM_BELIEFS)
    return [];
  const f = coreBeliefFloors();
  const r = coreFromBeliefs(store, store.livedDay(), f);
  const els = r.elements;
  const floors = `strength ${String(f.strength)}+, ${String(f.memories)}+ memories, ${String(f.days)}+ lived days`;
  const held = Object.entries(r.held).filter(([, n]) => n > 0).map(([k, n]) => `${String(n)} by ${k}`).join(", ");
  const range = (pick) => {
    const v = els.map(pick);
    const lo = Math.min(...v);
    const hi = Math.max(...v);
    return lo === hi ? String(lo) : `${String(lo)}\u2013${String(hi)}`;
  };
  const what = els.length === 0 ? `none of ${String(r.considered)} ${r.considered === 1 ? "belief" : "beliefs"} about me and us has earned it yet` : `${String(els.length)} of ${String(r.considered)} ${r.considered === 1 ? "belief" : "beliefs"} about me and us; memories ${range((e) => e.memories)}, lived days ${range((e) => e.days)}`;
  return [
    finding("core-beliefs", "green", "Core from beliefs", `${what} (floors: ${floors})${held.length > 0 ? `; held back: ${held}` : ""}`, "", {
      elements: els.length,
      considered: r.considered,
      ...r.held,
      rows: els.map((e) => `${e.id}:${String(e.memories)}m/${String(e.days)}d/${e.strength.toFixed(2)}`).join(" ")
    })
  ];
}
function coreLaneFindings(store) {
  const s = coreSupport(store);
  const els = s.elements;
  if (els.length === 0)
    return [finding("core-support", "green", "Core", "no elements yet", "", { elements: 0 })];
  const range = (pick) => {
    const v = els.map(pick);
    const lo = Math.min(...v);
    const hi = Math.max(...v);
    return lo === hi ? String(lo) : `${String(lo)}\u2013${String(hi)}`;
  };
  return [
    finding("core-support", "green", "Core", `${String(els.length)} ${els.length === 1 ? "element" : "elements"}; ${String(s.oneEpisode)} with one episode behind ${s.oneEpisode === 1 ? "it" : "them"}; ` + `span ${range((e) => e.days)} ${range((e) => e.days) === "1" ? "day" : "days"}, ${range((e) => e.contexts)} ${range((e) => e.contexts) === "1" ? "context" : "contexts"}; returns ${range((e) => e.returns)}, derivations ${range((e) => e.derivations)}, links ${range((e) => e.links)}`, "", {
      elements: els.length,
      oneEpisode: s.oneEpisode,
      rows: els.map((e) => `${e.id}:${String(e.returns)}/${String(e.derivations)}/${String(e.links)}/${String(e.days)}d/${String(e.contexts)}c`).join(" ")
    })
  ];
}
var PAGE_RUNG_WORDS = {
  whole: "it whole",
  short: "its short version",
  outline: "only each section's heading and first sentence",
  headings: "only its section headings",
  line: "one line about it",
  none: "nothing of it \u2014 no room even for a line"
};
function lastPageRung(store) {
  try {
    const row = store.eventLog({ name: SELF_BRIEFING_EVENT, order: "desc", limit: 1 })[0];
    if (row === undefined)
      return null;
    const page = JSON.parse(row.payload ?? "{}")["page"];
    if (typeof page !== "object" || page === null)
      return null;
    const rung = page["rung"];
    return typeof rung === "string" && rung.length > 0 ? rung : null;
  } catch {
    return null;
  }
}
function pageWriterFindings(store, config) {
  const mode = pageWriterMode(config);
  const { today, about } = pageWriterNight(store);
  const last = lastPageWriterRun(store);
  const page = readSelfPage(store);
  const data = {
    mode,
    lastAbout: last?.about ?? "",
    lastOutcome: last?.outcome ?? "",
    ran: last !== null
  };
  const ignored = config.pageWriter?.ignored ?? [];
  if (ignored.length > 0) {
    return [
      finding("page-writer", "amber", "Day's end", `${mode} mode; ${ignored.join("; ")}`, "Fix the pageWriter block in claude-code.json. Nothing else in the file was affected, and memory is unaffected.", { ...data, ignored: ignored.join(" | ") })
    ];
  }
  if (mode === "off") {
    return [
      finding("page-writer", "green", "Day's end", page === null ? "off \u2014 nothing writes the self page on its own, and nothing has been written by hand either" : "off \u2014 the page stands, and from here it changes only when somebody writes it", "", data)
    ];
  }
  if (last === null) {
    const young = !hasDayBefore(store, dayBefore(about, -1));
    return [
      finding("page-writer", "green", "Day's end", young ? `${mode} mode; never run \u2014 this store has no day before ${today} yet` : `${mode} mode; never run \u2014 it is the first part of the next nightly run, before the dream (${about})${dreamingSetting(store) === "off" ? "; dreaming is off, so the nightly run does not start" : ""}`, "", { ...data, young })
    ];
  }
  const status = pageWriterStatus(store, last.about, today);
  const when = `last ran for ${last.about}${last.on === "" ? "" : ` on ${last.on}`}`;
  const owed = pageWriterDue(store, {
    mode,
    today,
    about,
    observer: store.observer,
    asksPerDay: SELF_TUNABLES.PAGE_WRITER_ASKS_PER_DAY
  });
  const staleFor = last.on === "" ? 0 : daysBetween(last.on, today);
  const ranSince = last.on !== "" ? dreamsBetween(store, last.on, today) : 0;
  const overdue = owed.due && staleFor > PAGE_WRITER_STALE_DAYS && ranSince > 0;
  const bad = status.outcome === "failed" || status.outcome === "refused";
  const detail = `${mode} mode; ${when} \u2014 ${status.outcome}` + (status.derived ? " (derived: it was handed the day and wrote nothing)" : "") + (status.run !== null && status.run.detail.length > 0 && !status.derived ? `, ${status.run.detail}` : "") + (owed.due ? `; ${owed.about} is owed` : "") + (overdue ? ` and nothing has been delivered for ${String(staleFor)} days` : "");
  return [
    finding("page-writer", bad || overdue ? "amber" : "green", "Day's end", detail, bad || overdue ? "counterparts mechanisms --all --dir <store> --observer shows the run's own row. Day's end is the first part of the nightly run, before the dream: counterparts dream shows whether the runs are happening and how each ended. counterparts self-page --write amends the page by hand meanwhile." : "", {
      ...data,
      outcome: status.outcome,
      derived: status.derived,
      owedFor: owed.due ? owed.about : "",
      staleFor
    })
  ];
}
var PAGE_WRITER_STALE_DAYS = 2;
function dreamsBetween(store, after, before) {
  try {
    return store.dreams({ limit: 50 }).filter((d) => d.state !== "undone" && d.date !== null && d.date > after && d.date < before).length;
  } catch {
    return 0;
  }
}
function clearedPage(store) {
  const id = findPageRow(store);
  if (id === null)
    return null;
  let marker = null;
  try {
    marker = clearedMarker(store.readProse(id).meta);
  } catch {
    return null;
  }
  if (marker === null)
    return null;
  const versions = store.versions(id);
  const newest = versions.reduce((n, v) => Math.max(n, v.seq), 0);
  return { ...marker, versions: versions.length, newest };
}
function pageStaleOn(revisedOn, today, limit) {
  const days = calendarDaysSince(revisedOn, today);
  return days === null ? true : days > limit;
}
function calendarDaysSince(revisedOn, today) {
  const on = revisedOn.trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(on) || !/^\d{4}-\d{2}-\d{2}$/.test(today))
    return null;
  const a = Date.parse(`${on}T00:00:00Z`);
  const b = Date.parse(`${today}T00:00:00Z`);
  if (!Number.isFinite(a) || !Number.isFinite(b))
    return null;
  return Math.round((b - a) / 86400000);
}

export { awakeMeter, armAwake, CATCH_UP_RUN_PREFIX, newCatchUpRunId, plannedParts, owedBefore, NOTHING_OWED_BEFORE_KEY, runCatchUp, catchUpOf, catchUpWords, dreamingFindings, nightRunFindings, HEADLESS_ONLY_AFTER_MS, writerMissed, selfPageFindings, selfPageTraceFindings, coreSupportFindings, pageWriterFindings, PAGE_WRITER_STALE_DAYS };
