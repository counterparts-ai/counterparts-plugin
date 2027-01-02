// @bun
import {
  chaseWriteAheadLog
} from "./chunk-fba01078.js";
import {
  coreListLines,
  dreamListLines,
  dreamShowLines,
  dreamingSettingWords,
  memoryWords
} from "./chunk-66112583.js";
import {
  cardRead,
  claudeCodeSeat,
  openNightCounterpart
} from "./chunk-07a7a325.js";
import {
  CONTRADICTION_WINDOW_DAYS
} from "./chunk-411b4fc9.js";
import {
  logDates,
  openLog,
  readLog
} from "./chunk-b39c8301.js";
import {
  CATCH_UP_RUN_PREFIX,
  catchUpWords,
  newCatchUpRunId,
  plannedParts,
  runCatchUp
} from "./chunk-380983a1.js";
import {
  EXIT,
  describeDirRefusal,
  hostConfigFor,
  openCounterpart,
  openRefusalLine
} from "./chunk-dde3ff31.js";
import {
  BIN,
  DEFAULT_STORE_DIR,
  typed
} from "./chunk-d7d09cb0.js";
import {
  describeScopeTrouble,
  foldersOn,
  readScopes,
  scopesPath
} from "./chunk-dd0f420a.js";
import {
  TUNABLES,
  withBudgetDefault
} from "./chunk-a28ac745.js";
import {
  seatAsk
} from "./chunk-e7d45d1d.js";
import {
  CARDS_SHOW_MODES,
  cardsShow
} from "./chunk-7de5b283.js";
import {
  CONFIG_FLAG,
  defaultConfigPath
} from "./chunk-8578025b.js";
import {
  NIGHT_RUNNER_PREFIX,
  WRITE_UP_PART_BYTES,
  claimedByOther,
  progressKey,
  readWriteUpProgress,
  updateWriteUpProgress,
  writeUpEntries,
  writeUpPartsDated,
  writeUpPlan,
  writeUpStanding
} from "./chunk-ade0ea37.js";
import {
  DREAMING_SETTINGS,
  NIGHT_RUN_FINISHES,
  undoTagNight
} from "./chunk-ba607c3a.js";
import {
  cardsNightLines,
  cardsNightOf,
  cardsUndoneLine,
  forgetCards,
  undoCardsNight
} from "./chunk-d277f789.js";
import {
  REFLECTED_FEELING_KEY
} from "./chunk-216c3066.js";
import {
  CARDS_SHOW_KEY,
  Heard,
  OWNER_CARD_ID,
  bringBack,
  cardPeople,
  cardsWriting,
  outOfSight,
  ownerCoreId,
  readPersonCard,
  setCardsWriting,
  setOut,
  topLine
} from "./chunk-c6ee7cae.js";
import {
  NO_PAGE_VERSION,
  PAGE_FORM_KEY,
  pageFormOf,
  pageRoomNote
} from "./chunk-752a0cfc.js";
import {
  SLOT_SOURCE,
  heldPairs
} from "./chunk-dd282404.js";
import {
  PAGE_TEMPLATE,
  pageSections
} from "./chunk-2a101a31.js";
import {
  PAGE_ROOM_BYTES,
  WAKE_SHAPE_KEY
} from "./chunk-3400e54b.js";
import {
  TWIN_RECORD_PREFIX,
  chaseRemoved,
  storeExists,
  unarchiveTwin
} from "./chunk-797d98c2.js";
import {
  CLAIMS_ERA_CUTOFF_KEY,
  localDate
} from "./chunk-04a2ee62.js";

// src/adapters/cli/commands-self.ts
import { existsSync } from "fs";
import { homedir } from "os";
import { dirname, join, resolve } from "path";

// src/adapters/cli/self-page.ts
import { readFileSync } from "fs";
var NO_PAGE_LINES = [
  "No page has been written here yet \u2014 still forming.",
  "",
  "A page is written by a woken session (the `self_page` tool), by the nightly",
  "run (its day's end, then its reflection), or by you:",
  "",
  '  counterparts self-page --write --file <path> --reason "why"',
  '  \u2026 | counterparts self-page --write --stdin --reason "why"',
  "",
  "A blank page to start from:",
  "",
  ...PAGE_TEMPLATE.trimEnd().split(`
`).map((l) => `  ${l}`),
  "",
  "If a page was written here and cleared, its versions are still listed \u2014",
  "until a new page is written, which then becomes the one this command reads:",
  "  counterparts self-page --versions   \xB7   counterparts self-page --restore <seq>"
];
function pageLines(page, stale, versions) {
  const parts = pageSections(page.body);
  const when = page.revisedOn === "" ? "an unrecorded date" : page.revisedOn;
  const head = [
    `Who I am \u2014 ${page.bytes} bytes, version ${page.version}, last revised ${when}` + `${page.by === null ? "" : ` by ${page.by}`}${stale ? " \u2014 STALE" : ""}.`,
    ...page.reason === null ? [] : [`Last change: ${page.reason}`],
    ...page.bytes <= PAGE_ROOM_BYTES ? [] : [
      page.short === null ? `Past its ${PAGE_ROOM_BYTES}-byte room, with no short version: on a day the wake has no room for it, sessions read each section's heading and first sentence. Add one: ${ADD_SHORT}.` : `Past its ${PAGE_ROOM_BYTES}-byte room, with a ${page.short.bytes}-byte short version written with it: sessions read that on a day the wake has no room for the whole page.`
    ],
    ...versions === 0 ? ["No earlier versions yet."] : [`${versions} earlier version${versions === 1 ? "" : "s"} \u2014 'self-page --versions'.`],
    ...parts.headed ? [`Sections: ${parts.sections.map((s) => s.heading).join(" \xB7 ")}.`] : ["(No `##` headings \u2014 printed as it stands.)"],
    ""
  ];
  return [...head, ...page.body.split(`
`)];
}
function versionLines(versions) {
  if (versions.length === 0)
    return ["No earlier versions: the page has been written once, or not at all."];
  return [
    `${versions.length} earlier version${versions.length === 1 ? "" : "s"}, newest first.`,
    "  seq \xB7 lived day \xB7 size \xB7 who wrote it and why \xB7 what replaced it",
    "",
    ...versions.map((v) => {
      const size = v.bytes === null ? "unreadable" : `${v.bytes} bytes`;
      const wrote = v.reason === null ? "(unrecorded)" : `${v.by === null ? "" : `${v.by}: `}${v.reason}`;
      return `  ${String(v.seq).padStart(4)}  lived day ${String(v.day).padStart(4)}  ` + `${size.padEnd(12)} ${wrote}   \u2190 replaced by: ${v.replacedBy}`;
    }),
    "",
    "One of them in full: 'self-page --version <seq>'.",
    "Put one back: 'self-page --restore <seq>' \u2014 itself a version, itself undoable."
  ];
}
function bodyFrom(flags, readStdin) {
  const from = typeof flags.file === "string" ? flags.file : null;
  const stdin = flags.stdin === true || typeof flags.stdin === "string";
  if (from !== null && stdin) {
    return { error: "--file and --stdin both name where the page comes from; pass one." };
  }
  if (from === null && !stdin) {
    return { error: "--write needs the page: --file <path>, or --stdin." };
  }
  if (from !== null) {
    try {
      return { body: readFileSync(from, "utf8") };
    } catch (err) {
      const code = err.code ?? "";
      return {
        error: `could not read ${from}: ${String(err.message ?? err)}`,
        missing: code === "ENOENT"
      };
    }
  }
  return { body: readStdin() };
}
var ADD_SHORT = "counterparts self-page --write --short <file> (alone, it is added to the page as it stands)";
function writeLines(written, limit, room = PAGE_ROOM_BYTES) {
  if (!written.written) {
    switch (written.reason) {
      case "observer":
        return {
          lines: ["refused: this console is in observer stance: an instrument reads the page and does not change it."],
          ok: false
        };
      case "too-large":
        return {
          lines: [
            `refused: the page is ${written.bytes} bytes, past the ${limit}-byte write ceiling. Refused rather than cut \u2014 what gets cut at write time is the only copy. Say it in ${written.bytes - limit} fewer bytes and write it again.`
          ],
          ok: false
        };
      case "short-not-needed":
      case "short-refused":
        return {
          lines: [`refused: nothing was written. ${pageRoomNote(written, room, ADD_SHORT) ?? "The short version was not kept."}`],
          ok: false
        };
      case "empty":
        return { lines: ["refused: a page has to say something."], ok: false };
      case "forged-markers":
        return {
          lines: [
            "refused: the page carries the wake's own structural markers (`<!-- counterparts:wake`). Those lines are the bundle's bookkeeping; a page that contains them reads, to the next session, as the end of its memory."
          ],
          ok: false
        };
      case "version-moved":
        return {
          lines: [
            `refused: the page has moved on since the version you named \u2014 it is at version ${written.current === null ? "?" : written.current.version} now.`,
            "Nothing was written. Read it again ('counterparts self-page'), fold in what you meant to change, and write that."
          ],
          ok: false
        };
      case "no-page":
        return {
          lines: [
            "refused: you named a version, and there is no page here at all \u2014 nobody wrote over you. Drop --if-version to write the first one."
          ],
          ok: false
        };
      case "page-appeared":
        return {
          lines: [
            `refused: you wrote as if there were no page, and there is one \u2014 version ${written.current === null ? "?" : written.current.version}.`,
            "Nothing was written. Read it first ('counterparts self-page'), then write with that version."
          ],
          ok: false
        };
      case "no-such-version":
        return { lines: ["refused: there is no version by that number."], ok: false };
      default:
        return {
          lines: [
            `refused: the gate battery turned it away${written.gate === null ? "" : ` (${written.gate.gate}: ${written.gate.reason})`}.`
          ],
          ok: false
        };
    }
  }
  if (written.reason === "cleared") {
    return {
      lines: [
        `Cleared the page \u2014 the ${written.bytes} bytes that were there are kept as version ${written.version}.`,
        `The wake goes back to what it showed before a page existed. Put it back with: counterparts self-page --restore ${written.version}.`
      ],
      ok: true
    };
  }
  return {
    lines: [
      `${written.reason === "created" ? "Wrote" : "Revised"} the page \u2014 ${written.bytes} bytes, version ${written.version}.`,
      ...written.redacted === null ? [] : [
        `NOTE: the gate redacted the page before storing it (${written.redacted.gate}) \u2014 ${written.redacted.bytesBefore} bytes in, ${written.bytes} out. Read it back before you rely on it: counterparts self-page.`
      ],
      ...(() => {
        const note = pageRoomNote(written, room, ADD_SHORT);
        return note === null ? [] : [`NOTE: ${note}`];
      })(),
      "It reaches the wake when a turn next ends in any session. To put it there now: counterparts rebrief."
    ],
    ok: true
  };
}

// src/adapters/cli/settle.ts
var SETTLE_LIST_RECENT = 10;
function who(s) {
  if (s.actor === "owner")
    return "you";
  if (s.actor === "session")
    return `session ${s.actor_id ?? "?"}`;
  return s.actor_id === null ? s.actor : `${s.actor} ${s.actor_id}`;
}
function settleLine(counterpart, pair) {
  const last = counterpart.store.contradictionSettles({ pairId: pair.id }).filter((s) => s.action === "settle" && s.undone === 0).pop();
  const by = last === undefined ? "" : ` \u2014 ${who(last)}, lived day ${String(last.day)}${last.why === null ? "" : `: "${last.why}"`}`;
  if (pair.via !== null)
    return `${pair.id}  closed through ${pair.via}${by}`;
  if (pair.how === "open")
    return `${pair.id}  open: ${pair.a} and ${pair.b} disagree${by}`;
  if (pair.over !== null && pair.holds !== null && counterpart.store.deniedIds().includes(pair.holds) && !counterpart.store.isHeld(pair.holds))
    return `${pair.id}  ${pair.how ?? "settled"}: ${pair.over}, by a memory erased since${by}`;
  return `${pair.id}  ${pair.how ?? "settled"}: ${pair.holds ?? "?"} holds over ${pair.over ?? "?"}${by}`;
}
function heldListLines(counterpart) {
  const store = counterpart.store;
  let held;
  try {
    held = heldPairs(store, { sinceDay: store.livedDay() - CONTRADICTION_WINDOW_DAYS + 1 }).filter((h) => !h.settledAfter);
  } catch {
    return [];
  }
  if (held.length === 0)
    return [];
  const out = [
    "",
    `Held (${String(held.length)}, last ${String(CONTRADICTION_WINDOW_DAYS)} lived days): ${held.length === 1 ? "a correction" : "corrections"} that named a memory that didn't look related, so nothing was settled. Most are a wrong pointer and need nothing; settle one that was meant.`
  ];
  for (const h of held.slice(0, SETTLE_LIST_RECENT)) {
    const how = h.how === "changed" || h.how === "corrected" ? h.how : "corrected";
    out.push(`  ${h.holds} said it ${how === "changed" ? "changes" : "corrects"} ${h.over} (lived day ${String(h.day)})`);
    out.push(`    newer: "${memoryWords(counterpart, h.holds)}"`);
    out.push(`    older: "${memoryWords(counterpart, h.over)}"`);
    out.push(`    if meant: counterparts settle --holds ${h.holds} --against ${h.over} --how ${how} --why "..."`);
  }
  if (held.length > SETTLE_LIST_RECENT)
    out.push(`  (+${String(held.length - SETTLE_LIST_RECENT)} older)`);
  return out;
}
function settleListLines(counterpart) {
  const store = counterpart.store;
  const waiting = store.contradictions({ state: "unsettled" });
  const unsettled = waiting.filter((p) => p.source !== SLOT_SOURCE);
  const proposed = waiting.filter((p) => p.source === SLOT_SOURCE);
  const settled = store.contradictions({ state: "settled" }).slice(0, SETTLE_LIST_RECENT);
  const out = [];
  out.push(unsettled.length === 0 ? "Contradictions: nothing unsettled." : `Contradictions: ${String(unsettled.length)} unsettled \u2014 two memories that disagree, and nobody has said which holds.`);
  for (const p of unsettled) {
    const dream = p.dream_id === null ? undefined : store.dream(p.dream_id);
    const from = p.dream_id === null ? p.source : `a dream on ${dream?.date ?? "a recent night"}`;
    out.push(`  ${p.id}  (flagged by ${from})`);
    out.push(`    older: ${p.a} "${memoryWords(counterpart, p.a)}"`);
    out.push(`    newer: ${p.b} "${memoryWords(counterpart, p.b)}"`);
  }
  if (proposed.length > 0) {
    out.push("", `Proposed as a newer state (${String(proposed.length)}) \u2014 read by arithmetic, waiting for the dream to confirm; undo one if they are two things:`);
    for (const p of proposed.slice(0, SETTLE_LIST_RECENT)) {
      out.push(`  ${p.id}`);
      out.push(`    older: ${p.a} "${memoryWords(counterpart, p.a)}"`);
      out.push(`    newer: ${p.b} "${memoryWords(counterpart, p.b)}"`);
    }
    if (proposed.length > SETTLE_LIST_RECENT)
      out.push(`  (+${String(proposed.length - SETTLE_LIST_RECENT)} more)`);
  }
  if (settled.length > 0) {
    out.push("", `Settled lately (${String(settled.length)}):`);
    for (const p of settled)
      out.push(`  ${settleLine(counterpart, p)}`);
  }
  out.push(...heldListLines(counterpart));
  out.push("", 'Settle one: counterparts settle --pair <id> --holds <memory id> --how changed|corrected|open --why "..."', "  (or --holds <id> --against <id> for two memories no dream flagged). Undo one: counterparts settle --undo <pair id>");
  return out;
}

// src/adapters/claude-code/reowe.ts
function isRunner(session, run) {
  const base = `${NIGHT_RUNNER_PREFIX}${run}`;
  return session !== null && (session === base || session.startsWith(`${base}-`) && /^\d+$/.test(session.slice(base.length + 1)));
}
function runAnswers(dataDir, run) {
  let startedAt = null;
  const bySession = new Map;
  for (const date of logDates(dataDir)) {
    for (const e of readLog(dataDir, date).entries) {
      const mine = isRunner(e.session, run) || e.data["run"] === run;
      if (!mine)
        continue;
      const at = Date.parse(e.at);
      if (Number.isFinite(at))
        startedAt = startedAt === null ? at : Math.min(startedAt, at);
      if (e.name !== "mcp.write_up" || e.ref === null)
        continue;
      const reason = e.data["reason"];
      if (reason !== "part-written" && reason !== "written-up" && reason !== "written-up-here")
        continue;
      const part = e.data["part"];
      if (typeof part !== "number")
        continue;
      const deposited = typeof e.data["deposited"] === "number" ? e.data["deposited"] : 0;
      const s = bySession.get(e.ref) ?? { parts: new Map, of: null };
      s.parts.set(part, (s.parts.get(part) ?? 0) + deposited);
      if (typeof e.data["of"] === "number")
        s.of = e.data["of"];
      bySession.set(e.ref, s);
    }
  }
  return { startedAt, bySession };
}
function reowePlan(c, run, now) {
  const dir = c.store.dir;
  const { startedAt, bySession } = runAnswers(dir, run);
  if (startedAt === null || bySession.size === 0)
    return { run, found: false, startedAt, subjects: [] };
  const plan = writeUpPlan({ store: c.store, spans: c.spans });
  const progress = readWriteUpProgress(c.store);
  const subjects = [];
  for (const [session, answers] of [...bySession.entries()].sort(([a], [b]) => a < b ? -1 : 1)) {
    const empty = [...answers.parts.entries()].filter(([, d]) => d === 0).map(([k]) => k).sort((a, b) => a - b);
    const deposited = [...answers.parts.entries()].filter(([, d]) => d > 0).map(([k]) => k).sort((a, b) => a - b);
    if (empty.length === 0)
      continue;
    const base = { session, empty, deposited };
    const held = plan.find((h) => h.session === session);
    let here = null;
    let atRun = [];
    for (const scope of held?.scopes ?? []) {
      const chunk = progress[progressKey(session, scope)]?.chunk ?? WRITE_UP_PART_BYTES;
      const parts = writeUpPartsDated(writeUpEntries(c.spans, { session, scopes: [scope] }, { coveredBefore: startedAt }), chunk);
      if (parts.length === 0)
        continue;
      if (here === null || parts.length === answers.of) {
        here = scope;
        atRun = parts;
      }
      if (parts.length === answers.of)
        break;
    }
    if (here === null) {
      subjects.push({ ...base, kept: [], unwritten: [], status: "pruned", here: null, resetTo: null });
      continue;
    }
    const kept = empty.filter((k) => (atRun[k - 1]?.unwritten ?? 0) === 0);
    const unwritten = empty.filter((k) => (atRun[k - 1]?.unwritten ?? 0) > 0);
    const decided = (status, resetTo = null) => {
      subjects.push({ ...base, kept, unwritten, status, here, resetTo });
    };
    if (unwritten.length === 0) {
      decided("nothing-to-reowe");
      continue;
    }
    const first = unwritten[0];
    const key = progressKey(session, here);
    const p = progress[key];
    if (claimedByOther(progress, session, undefined, now) !== null) {
      decided("busy");
      continue;
    }
    if (writeUpStanding(plan, dir, session, here, now, { progress }).status !== "owed" || p === undefined || p.done < first) {
      decided("needs-retraction");
      continue;
    }
    if (deposited.some((k) => k > first && k <= p.done)) {
      decided("after-deposits");
      continue;
    }
    const nowParts = writeUpPartsDated(writeUpEntries(c.spans, { session, scopes: [here] }), p.chunk);
    let same = true;
    for (let k = first;k <= p.done; k++)
      if (nowParts[k - 1]?.text !== atRun[k - 1]?.text)
        same = false;
    if (!same) {
      decided("needs-retraction");
      continue;
    }
    decided("reowe", first - 1);
  }
  return { run, found: true, startedAt, subjects };
}
function applyReowe(c, plan, now) {
  const moved = [];
  updateWriteUpProgress(c.store, (all) => {
    moved.length = 0;
    for (const s of plan.subjects) {
      if (s.status !== "reowe" || s.here === null || s.resetTo === null)
        continue;
      if (claimedByOther(all, s.session, undefined, now) !== null)
        continue;
      const key = progressKey(s.session, s.here);
      const p = all[key];
      if (p === undefined || p.done < s.resetTo)
        continue;
      const { answer: _answered, ...rest } = p;
      all[key] = { ...rest, done: s.resetTo };
      moved.push(s.session);
    }
    return moved.length > 0;
  });
  return moved;
}
function reoweLine(s) {
  const n = (k, one, many) => `${String(k)} ${k === 1 ? one : many}`;
  const list = (ks) => ks.join(", ");
  const head = `  ${s.session}: ${n(s.empty.length, "part", "parts")} closed with nothing kept (${list(s.empty)})`;
  const split = s.kept.length + s.unwritten.length === 0 ? "" : `; ${String(s.kept.length)} already written up before the run, ${String(s.unwritten.length)} with words not yet written up${s.unwritten.length > 0 ? ` (${list(s.unwritten)})` : ""}`;
  const what = {
    "nothing-to-reowe": "nothing to re-owe: the session's own chapters or notes had written them up",
    reowe: `would be owed again from part ${String((s.resetTo ?? 0) + 1)}`,
    pruned: "refused: its words are no longer kept, so there is nothing to re-serve",
    "needs-retraction": "refused: the run (or a later writer) has claimed those words since \u2014 marked the session written up, or a later memory took them \u2014 and taking a claim back is not built",
    "after-deposits": "refused: parts after them brought memories back, and owing these again would hand those back too",
    busy: "refused: another writer is writing it up right now; try again after"
  };
  return `${head}${split} \u2014 ${what[s.status]}.`;
}

// src/adapters/cli/catch-up.ts
async function catchUpCommand(input) {
  const { config } = input;
  const run = newCatchUpRunId();
  const scope = config.dataDir;
  const log = openLog({
    dataDir: config.dataDir,
    proc: "catch-up",
    session: null,
    ...config.timeZone === undefined ? {} : { timeZone: config.timeZone },
    observer: config.observer === true,
    now: input.now
  });
  log.start({ run });
  input.out(`Catching up on sessions that ended before they were written up, oldest first, in batches of up to ${String(TUNABLES.NIGHT_WRITE_UP_BATCH_PARTS)} parts \u2014 each a windowless claude -p allowed one tool, session_end.`);
  input.out("Open sessions are fine: one still at work is left for later, and one being written up elsewhere is passed over.");
  let report;
  try {
    report = await runCatchUp({
      open: () => openNightCounterpart(config, log.event),
      config,
      ...input.configPath === undefined ? {} : { configPath: input.configPath },
      run,
      scope,
      seat: claudeCodeSeat({
        config,
        open: () => openNightCounterpart(config, log.event),
        now: input.now,
        baseEnv: input.env,
        ...input.configPath === undefined ? {} : { configPath: input.configPath },
        ...input.start === undefined ? {} : { startCatchUp: input.start }
      }),
      now: input.now,
      parts: TUNABLES.CATCH_UP_COMMAND_PARTS,
      onBatch: ({ batch, plan }) => input.out(batchLine(batch, plan)),
      onEvent: log.event
    });
  } catch (err) {
    log.threw(err);
    input.err(`catch-up failed: ${describeDirRefusal(err)}`);
    return 3;
  }
  if (report === null) {
    const scopes = input.configPath === undefined ? null : readScopes(scopesPath(input.configPath));
    if (input.configPath !== undefined && scopes !== null && scopes.error !== null) {
      log.end("scopes-unreadable", { run });
      input.err(`Nothing was caught up. ${describeScopeTrouble(scopes, scopesPath(input.configPath)) ?? ""} What is owed waits, and text that ages out meanwhile is lost.`);
      return 3;
    }
    log.end("nothing-owed", { run });
    input.out("Nothing to catch up: every ended session is written up.");
    return 0;
  }
  log.end(report.state, { run, written: report.written, parts: report.parts, left: report.left });
  const words = catchUpWords(report);
  input.out(`${words.charAt(0).toUpperCase()}${words.slice(1)}.`);
  if (report.busy > 0 && report.state !== "none-granted") {
    input.out(`${String(report.busy)} ${report.busy === 1 ? "session was" : "sessions were"} being written up elsewhere, and left to that writer.`);
  }
  if (report.state === "done" || report.state === "none-granted") {
    if (report.limit !== null)
      input.out("What is left stays owed: run this again, or the nightly run takes it.");
    return 0;
  }
  input.err(report.state === "could-not-start" ? "The child could not start: is claude on your PATH and logged in? Run claude -p once by hand to see. What is owed stays owed." : "It stopped before the rest \u2014 a usage limit, its watchdog, or an error. What is left stays owed: run this again later, or the nightly run takes it.");
  return 3;
}
async function reoweCommand(input) {
  const { io } = input;
  const run = input.run;
  if (typeof run !== "string" || !run.startsWith(CATCH_UP_RUN_PREFIX) && !run.startsWith("nrn_")) {
    io.err(`usage: counterparts catch-up --reowe <run> \u2014 a run's id, cup_\u2026 (counterparts catch-up) or nrn_\u2026 (the nightly run), as doctor and the log name it.`);
    return 1;
  }
  const c = openNightCounterpart(input.config);
  try {
    const plan = reowePlan(c, run, input.now());
    if (!plan.found) {
      io.err(`refused: the log holds no write-up answers of ${run}. It keeps a week (sessions/log/), so a run older than that, one that wrote nothing, or another store's run cannot be re-owed from here.`);
      return 2;
    }
    if (plan.subjects.length === 0) {
      io.out(`${run}: every part it closed brought memories back. Nothing to re-owe.`);
      return 0;
    }
    io.out(`${run}, which began ${new Date(plan.startedAt ?? 0).toISOString()}:`);
    for (const s of plan.subjects)
      io.out(reoweLine(s));
    const todo = plan.subjects.filter((s) => s.status === "reowe");
    const refused = plan.subjects.some((s) => s.status !== "reowe" && s.status !== "nothing-to-reowe");
    if (todo.length === 0) {
      io.out(refused ? "Nothing was changed." : "Nothing to re-owe: every part it closed with nothing kept was written up before the run began.");
      return refused ? 2 : 0;
    }
    if (input.dryRun) {
      io.out("Dry run: nothing was changed.");
      return 0;
    }
    if (!input.yes) {
      if (io.prompt === undefined) {
        io.err("refused: this is not an interactive console and nothing was confirmed. Pass --yes if that is what you mean.");
        return 2;
      }
      const said = await typed(io, run, `Type the run's id to owe those parts again [${run}] \u2014 Esc or "cancel" to stop: `);
      if (said === "cancelled") {
        io.out("Cancelled. Nothing was changed.");
        return 0;
      }
      if (said !== "typed") {
        io.err("refused: the confirmation did not match. Nothing was changed.");
        return 2;
      }
    }
    const moved = applyReowe(c, plan, input.now());
    io.out(moved.length === 0 ? "Nothing moved: a writer took those sessions, or moved past them, since the plan was read." : `Owed again: ${moved.join(", ")}. The next catch-up (this command, or the nightly run) reads those parts.`);
    return refused || moved.length < todo.length ? 2 : 0;
  } finally {
    c.close();
  }
}
function batchLine(batch, plan) {
  const sessions = plan.subjects.length;
  const parts = plannedParts(plan);
  const kb = Math.max(1, Math.round(plan.bytes / 1024));
  return `  batch ${String(batch)}: ${String(sessions)} ${sessions === 1 ? "session" : "sessions"}, ${String(parts)} ${parts === 1 ? "part" : "parts"} (~${String(kb)} KB)`;
}

// src/adapters/cli/card-read.ts
import { randomBytes } from "crypto";
async function cardReadCommand(input) {
  const { config, io } = input;
  const open = input.open ?? (() => openNightCounterpart(config));
  let person;
  const c = open();
  try {
    if (cardsWriting(c.store) !== "on") {
      io.err(`refused: person cards are switched off for this store. '${BIN.cli} dream --cards on' turns them on. Nothing was read.`);
      return EXIT.refused;
    }
    if (input.configPath !== undefined && input.configPath.length > 0)
      c.fenceNight(foldersOn(scopesPath(input.configPath)));
    const found = c.dreams.cardPersonNamed(input.name);
    if (found.length !== 1) {
      io.err(found.length === 0 ? `refused: nobody a card could be for is called "${input.name}" here. '${BIN.cli} person-cards-show' lists who has one. Nothing was read.` : `refused: "${input.name}" is ${String(found.length)} people here: ${found.map((p) => `${p.name} (${p.id})`).join(", ")}. Pass the id of the one you mean. Nothing was read.`);
      return EXIT.refused;
    }
    person = found[0];
    if (person.id !== OWNER_CARD_ID && c.store.memoriesNaming(person.id).length === 0) {
      io.err(`refused: no memory names ${person.name} yet, so there is nothing to write a card from. Nothing was read.`);
      return EXIT.refused;
    }
    if (c.dreams.cardHidden(person.id)) {
      io.err(`refused: ${person.name}'s card is hidden, and nothing is read for a hidden card. '${BIN.cli} person-cards-show unhide "${person.name}"' brings it back. Nothing was read.`);
      return EXIT.refused;
    }
    if (c.dreams.nightRunUnderWay() || c.dreams.cardsAskBusy()) {
      io.err("refused: a night, or another read, is writing cards on this store right now, and two at once would take each other's turn. Try again in a few minutes. Nothing was read.");
      return EXIT.refused;
    }
    c.dreams.cardsDue();
  } finally {
    c.close();
  }
  const run = `card_${randomBytes(6).toString("hex")}`;
  const session = `card-${run}`;
  const seat = input.seat ?? claudeCodeSeat({ config, open, now: input.now, baseEnv: input.env, ...input.configPath === undefined ? {} : { configPath: input.configPath } });
  io.out(`Reading everything told of ${person.name} and writing their card: a windowless claude -p allowed one tool, the dream tool. This takes a few minutes.`);
  const line = await cardRead(open, seat, (prompt) => seatAsk("card", { prompt, run, session, scope: config.dataDir, limits: { turns: TUNABLES.NIGHT_CARD_READ_MAX_TURNS, ms: TUNABLES.NIGHT_CARD_READ_MS } }), session, person);
  const after = open();
  try {
    after.dreams.cardsAskDrop(run);
    const did = cardsNightOf(after.store, run, person.id);
    if (did === null) {
      const why = line.skipped !== undefined ? line.skipped === "no-claude" ? "claude is not on your PATH" : `the child did not start (${line.skipped})` : line.timedOut === true ? "it ran out of time" : `the child ended without writing the card (exit ${String(line.code)})`;
      io.err(`Nothing was written: ${why}. The card is as it was, and a night will read ${person.name} in full in its turn.`);
      return EXIT.failed;
    }
    const text = (id) => (after.store.row(id)?.body ?? "").replace(/\s+/gu, " ").trim() || id;
    io.out(`${person.name}'s card${did.full ? ", read in full" : ""}: ${String(did.on.length)} on, ${String(did.off.length)} off, ${String(did.kept)} kept${did.stayed === 0 ? "" : ` (${String(did.stayed)} of them in your own words, which the read left out and which stay)`}.${did.crowded === 0 ? "" : ` ${String(did.crowded)} of those off were in your own words: the card had no room for them.`}`);
    for (const id of did.on)
      io.out(`  + ${text(id)}`);
    for (const id of did.off)
      io.out(`  - ${text(id)}`);
    if (did.refused > 0)
      io.out(`  Refused (${String(did.refused)}): ${did.why}`);
    const card = readPersonCard(after.store, person.id);
    if (card !== null && card.facts.length > 0) {
      io.out("The card now, in its order:");
      card.facts.forEach((f, i) => io.out(`  ${String(i + 1)}. ${f.text.replace(/\s+/gu, " ").trim()}`));
    }
    io.out(`  Take it back: ${BIN.cli} dream --undo-cards ${run}`);
    return EXIT.ok;
  } finally {
    after.close();
  }
}

// src/adapters/cli/commands-self.ts
function dreamCommand(dir, io, parsed, observer, namedDir) {
  if (!storeExists(dir)) {
    io.err(`No store at ${dir}. Run 'counterparts init${namedDir ? ` --dir ${dir}` : ""}' to create one.`);
    return EXIT.usage;
  }
  const show = parsed.flags["show"];
  const undo = parsed.flags["undo"] === true;
  const undoId = typeof parsed.flags["undo"] === "string" ? parsed.flags["undo"] : parsed.positional[0];
  const setting = parsed.flags["setting"];
  if (typeof show === "string" && undo) {
    io.err("refused: --show and --undo are two different things to do. Pass one.");
    return EXIT.usage;
  }
  const cards = parsed.flags["cards"];
  if (cards !== undefined) {
    if (typeof show === "string" || undo || setting !== undefined || parsed.flags["undo-tags"] !== undefined || parsed.flags["undo-twins"] !== undefined || parsed.flags["undo-cards"] !== undefined || parsed.flags["list"] === true || parsed.flags["all"] === true) {
      io.err("refused: --cards is one thing to do on its own. Pass it alone.");
      return EXIT.usage;
    }
    if (cards !== "on" && cards !== "off") {
      io.err("refused: --cards takes on or off.");
      return EXIT.usage;
    }
    if (observer) {
      io.err("refused: this console is an observer; it reads and changes nothing. Nothing was changed.");
      return EXIT.refused;
    }
    const counterpart2 = openCounterpart(dir, observer);
    try {
      const before = setCardsWriting(counterpart2.store, cards);
      io.out(`Person cards: ${cards}${before === cards ? " (they already were)" : ` (were ${before})`}.`);
      io.out(cards === "on" ? "  The next night on its own (dreaming set to auto) writes the first ones." : "  The night writes no more; the cards already written stay.");
      return EXIT.ok;
    } finally {
      counterpart2.close();
    }
  }
  if (parsed.flags["undo-twins"] !== undefined) {
    if (typeof show === "string" || undo || setting !== undefined || parsed.flags["undo-tags"] !== undefined || parsed.flags["list"] === true || parsed.flags["all"] === true) {
      io.err("refused: --undo-twins is one thing to do on its own. Pass it alone.");
      return EXIT.usage;
    }
    if (observer) {
      io.err("refused: this console is an observer; it reads and changes nothing. Nothing was put back.");
      return EXIT.refused;
    }
    const named = typeof parsed.flags["undo-twins"] === "string" ? parsed.flags["undo-twins"] : parsed.positional[0];
    const counterpart2 = openCounterpart(dir, observer);
    try {
      const records = [...counterpart2.store.metaWithPrefix(TWIN_RECORD_PREFIX)].flatMap(([key, value]) => {
        try {
          const r = JSON.parse(value);
          return [{ id: key.slice(TWIN_RECORD_PREFIX.length), keep: typeof r["keep"] === "string" ? r["keep"] : null, undone: typeof r["undone"] === "string" }];
        } catch {
          return [];
        }
      });
      const targets = records.filter((r) => named === undefined ? !r.undone : r.id === named);
      if (targets.length === 0) {
        io.err(named === undefined ? "refused: no twin card the night archived is waiting to be put back. Nothing was put back." : `refused: ${named} is not a twin card the night archived. Nothing was put back.`);
        return EXIT.refused;
      }
      let back = 0;
      for (const t of targets.sort((a, b) => a.id.localeCompare(b.id))) {
        try {
          const out = unarchiveTwin(counterpart2.store, t.id);
          if (!out.noop)
            back += 1;
          io.out(`  ${t.id}${out.keep === null ? "" : ` (stood under ${out.keep})`}${out.noop ? " was already back" : " is back"}`);
        } catch (err) {
          io.err(`  ${t.id}: not put back (${String(err.code ?? err)})`);
        }
      }
      io.out(`Put back ${String(back)} twin ${back === 1 ? "card" : "cards"}; each record is kept, marked undone.`);
      io.out("  The cost: each name is held by two cards again, so a new memory naming it links to neither, and the night will not merge them again.");
      io.out("  The links the night gave the older card (memories that named it while the twins lived) stay: they are true.");
      return EXIT.ok;
    } finally {
      counterpart2.close();
    }
  }
  if (parsed.flags["undo-cards"] !== undefined) {
    if (typeof show === "string" || undo || setting !== undefined || parsed.flags["undo-tags"] !== undefined || parsed.flags["list"] === true || parsed.flags["all"] === true) {
      io.err("refused: --undo-cards is one thing to do on its own. Pass it alone.");
      return EXIT.usage;
    }
    if (observer) {
      io.err("refused: this console is an observer; it reads and changes nothing. Nothing was undone.");
      return EXIT.refused;
    }
    const run = parsed.positional[0];
    const counterpart2 = openCounterpart(dir, observer);
    try {
      const out = undoCardsNight(counterpart2.store, run === undefined ? {} : { run });
      if (out === null) {
        io.err(`refused: no night's person cards ${run === undefined ? "are" : `${run} is`} on record that ${run === undefined ? "have" : "has"} not been taken back already. Nothing was undone.`);
        return EXIT.refused;
      }
      io.out(cardsUndoneLine(out));
      io.out("  What that night called a confidence stays one, what it read as a request doesn't, and the memories it read will be read again.");
      return EXIT.ok;
    } finally {
      counterpart2.close();
    }
  }
  if (parsed.flags["undo-tags"] !== undefined) {
    if (typeof show === "string" || undo || setting !== undefined || parsed.flags["list"] === true || parsed.flags["all"] === true) {
      io.err("refused: --undo-tags is one thing to do on its own. Pass it alone.");
      return EXIT.usage;
    }
    if (observer) {
      io.err("refused: this console is an observer; it reads and changes nothing. Nothing was undone.");
      return EXIT.refused;
    }
    const named = typeof parsed.flags["undo-tags"] === "string" ? parsed.flags["undo-tags"] : parsed.positional[0];
    const counterpart2 = openCounterpart(dir, observer);
    try {
      const out = undoTagNight(counterpart2.store, named);
      if (out === null) {
        io.err(named === undefined ? "refused: no night's tagging is on record that has not been taken back already. Nothing was undone." : `refused: no night's tagging ${named} in this store. Nothing was undone.`);
        return EXIT.refused;
      }
      const which = out.nights.length === 1 ? `night ${out.nights[0]}` : `${String(out.nights.length)} nights, from ${out.nights[0]} on`;
      io.out(`Took back the tagging of ${which}: ${String(out.tags)} ${out.tags === 1 ? "tag" : "tags"}, ${String(out.merges)} ${out.merges === 1 ? "merge" : "merges"}, ${String(out.kinds)} card ${out.kinds === 1 ? "kind" : "kinds"}.`);
      io.out('  Your own tags and kinds set since are untouched; its "not the same" answers stay, so those pairs are not asked again.');
      return EXIT.ok;
    } finally {
      counterpart2.close();
    }
  }
  if (setting !== undefined) {
    if (typeof setting !== "string" || !DREAMING_SETTINGS.includes(setting)) {
      io.err("refused: --setting takes auto, ask or off.");
      return EXIT.usage;
    }
    if (observer) {
      io.err("refused: this console is an observer; it reads and changes nothing. Nothing was changed.");
      return EXIT.refused;
    }
    const counterpart2 = openCounterpart(dir, observer);
    try {
      const out = counterpart2.dreams.setSetting(setting, { by: "owner" });
      if (!out.ok) {
        io.err(`refused: ${out.reason}. Nothing was changed.`);
        return EXIT.refused;
      }
      io.out(`Dreaming: ${out.setting}${out.before === out.setting ? " (it already was)" : ` (was ${out.before})`}.`);
      io.out(`  ${dreamingSettingWords(out.setting)}`);
      if (out.setting === "off" && counterpart2.dreams.nightRunUnderWay())
        io.out(`  ${NIGHT_RUN_FINISHES}`);
      return EXIT.ok;
    } finally {
      counterpart2.close();
    }
  }
  if (undo) {
    if (undoId === undefined || undoId.length === 0) {
      io.err("refused: --undo needs the dream's id after it (counterparts dream --list shows them).");
      return EXIT.usage;
    }
    const counterpart2 = openCounterpart(dir, observer);
    try {
      if (counterpart2.store.dream(undoId) === undefined) {
        io.err(`refused: no dream ${undoId} in this store. counterparts dream --list shows them.`);
        return EXIT.refused;
      }
      const out = counterpart2.dreams.undo(undoId);
      if (!out.ok) {
        io.err(out.reason === "observer" ? "refused: this console is an observer; it reads and changes nothing. Nothing was undone." : `refused: ${out.reason}. Nothing was undone.`);
        return EXIT.refused;
      }
      io.out(out.reversed === 0 ? `Dream ${undoId} had nothing left to reverse; it is marked undone.` : `Undid dream ${undoId}: ${String(out.reversed)} ${out.reversed === 1 ? "change" : "changes"} reversed.`);
      io.out("  Merged memories are back as they were, its links and gists are gone, and its replays and nominations were taken back.");
      if (out.cards !== undefined)
        io.out(`  ${cardsUndoneLine(out.cards)}`);
      if (out.kept > 0) {
        io.out(`  ${String(out.kept)} ${out.kept === 1 ? "merge was" : "merges were"} left as ${out.kept === 1 ? "it is" : "they are"}: the merged memory has changed since (revised, merged again, or removed), and bringing its originals back would duplicate it.`);
      }
      io.out("  Its journal is kept, marked undone: counterparts dream --show " + undoId);
      return EXIT.ok;
    } finally {
      counterpart2.close();
    }
  }
  const counterpart = openCounterpart(dir, true);
  try {
    if (typeof show === "string") {
      const lines = dreamShowLines(counterpart, show);
      if (lines === null) {
        io.err(`refused: no dream ${show} in this store. counterparts dream --list shows them.`);
        return EXIT.refused;
      }
      for (const line of lines)
        io.out(line);
      return EXIT.ok;
    }
    for (const line of dreamListLines(counterpart, parsed.flags["all"] === true ? "all" : undefined))
      io.out(line);
    return EXIT.ok;
  } finally {
    counterpart.close();
  }
}
function nightCommand(dir, io, parsed, namedDir) {
  if (!storeExists(dir)) {
    io.err(`No store at ${dir}. Run 'counterparts init${namedDir ? ` --dir ${dir}` : ""}' to create one.`);
    return EXIT.usage;
  }
  const words = parsed.positional[0] === "show" || parsed.positional[0] === "list" ? parsed.positional.slice(1) : parsed.positional;
  const listing = parsed.positional[0] === "list" || words.length === 0;
  if (parsed.positional[0] === "show" && words.length === 0) {
    io.err("refused: show needs an id (drm_\u2026 or rfl_\u2026) or last. counterparts night lists them.");
    return EXIT.usage;
  }
  const counterpart = openCounterpart(dir, true);
  try {
    if (listing) {
      for (const line of dreamListLines(counterpart, parsed.flags["all"] === true ? "all" : undefined, "night"))
        io.out(line);
      const cards = cardsNightLines(counterpart.store);
      if (cards.length > 0)
        for (const line of ["", ...cards])
          io.out(line);
      return EXIT.ok;
    }
    const asked = (words[0] ?? "").trim();
    let id = asked;
    if (asked === "last")
      id = counterpart.dreams.list(1)[0]?.dream.id ?? counterpart.reflections.list(1)[0]?.id ?? null;
    else if (asked === "last-reflection")
      id = counterpart.reflections.list(1)[0]?.id ?? null;
    if (id === null) {
      io.out(asked === "last-reflection" ? "No reflections yet." : "No dreams yet.");
      return EXIT.ok;
    }
    const lines = id.startsWith("drm_") || id.startsWith("rfl_") ? dreamShowLines(counterpart, id) : null;
    if (lines === null) {
      io.err(`refused: no dream or reflection ${id} in this store. counterparts night lists them.`);
      return EXIT.refused;
    }
    for (const line of lines)
      io.out(line);
    return EXIT.ok;
  } finally {
    counterpart.close();
  }
}
function settleCommand(dir, io, parsed, observer, namedDir) {
  if (!storeExists(dir)) {
    io.err(`No store at ${dir}. Run 'counterparts init${namedDir ? ` --dir ${dir}` : ""}' to create one.`);
    return EXIT.usage;
  }
  const str = (name) => {
    const v = parsed.flags[name];
    return typeof v === "string" && v.trim().length > 0 ? v.trim() : undefined;
  };
  const undo = parsed.flags["undo"] === true;
  const how = str("how");
  const writing = undo || how !== undefined || str("pair") !== undefined || str("holds") !== undefined || str("against") !== undefined;
  if (undo && how !== undefined) {
    io.err("refused: --undo and --how are two different things to do. Pass one.");
    return EXIT.usage;
  }
  if (!writing) {
    const counterpart2 = openCounterpart(dir, true);
    try {
      for (const line of settleListLines(counterpart2))
        io.out(line);
      return EXIT.ok;
    } finally {
      counterpart2.close();
    }
  }
  if (observer) {
    io.err("refused: this console is an observer; it reads and changes nothing. Nothing was settled.");
    return EXIT.refused;
  }
  const counterpart = openCounterpart(dir, observer);
  try {
    if (undo) {
      const id = parsed.positional[0];
      if (id === undefined || id.length === 0) {
        io.err("refused: --undo needs the pair's id after it (counterparts settle lists them).");
        return EXIT.usage;
      }
      const out2 = counterpart.undoContradiction({ pair: id, actor: "owner", why: str("why") ?? null });
      if (!out2.ok) {
        io.err(`refused: ${out2.reason} \u2014 ${out2.detail} Nothing was undone.`);
        return EXIT.refused;
      }
      io.out(out2.state === "unsettled" ? `Undid the settle of ${out2.pair} (${out2.how ?? "settled"}); the pair is unsettled again \u2014 a question to settle.` : `Undid the settle of ${out2.pair} (${out2.how ?? "settled"}); the pair is withdrawn \u2014 nobody had flagged it, so nothing is left to settle.`);
      if (out2.restored !== null)
        io.out(`  ${out2.restored}'s strength is back to what it was.`);
      if (out2.unarchived !== null)
        io.out(`  ${out2.unarchived} is back in recall.`);
      if (out2.reopened.length > 0)
        io.out(`  Reopened too: ${out2.reopened.join(", ")}.`);
      if (out2.note !== undefined)
        io.out(`  ${out2.note}`);
      return EXIT.ok;
    }
    if (how === undefined) {
      io.err("refused: say how it settles: --how changed, corrected or open.");
      return EXIT.usage;
    }
    const pair = str("pair");
    const holds = str("holds");
    const over = str("against");
    const out = counterpart.settleContradiction({
      ...pair === undefined ? {} : { pair },
      ...holds === undefined ? {} : { holds },
      ...over === undefined ? {} : { over },
      how,
      why: str("why") ?? null,
      actor: "owner"
    });
    if (!out.ok) {
      io.err(`refused: ${out.reason} \u2014 ${out.detail} Nothing was settled.`);
      return EXIT.refused;
    }
    io.out(out.how === "open" ? `Settled ${out.pair}: open \u2014 both memories stay, each shown with the other.` : `Settled ${out.pair}: ${out.how} \u2014 ${String(out.holds)} holds over ${String(out.over)}.`);
    if (out.faded !== null)
      io.out(`  ${out.faded.id} fades once (strength ${String(out.faded.before)} \u2192 ${String(out.faded.after)}) and is shown as earlier; use can hold it.`);
    if (out.archived !== null)
      io.out(`  ${out.archived} leaves recall; it stays readable by its id (counterparts ask --id ${out.archived}).`);
    if (out.note !== undefined)
      io.out(`  ${out.note}`);
    io.out(`  Undo: counterparts settle --undo ${out.pair}`);
    return EXIT.ok;
  } finally {
    counterpart.close();
  }
}
var ABOUT_BY_WORDS = {
  writer: "the writer, when it was written",
  reflection: "a nightly reflection",
  owner: "you",
  upgrade: "the v9 upgrade, by its kind",
  self: "me, awake in a session"
};
function wakeShapeCommand(dir, io, parsed, observer, namedDir) {
  if (!storeExists(dir)) {
    io.err(`No store at ${dir}. Run 'counterparts init${namedDir ? ` --dir ${dir}` : ""}' to create one.`);
    return EXIT.usage;
  }
  const [word, ...rest] = parsed.positional;
  if (rest.length > 0 || word !== undefined && word !== "on" && word !== "off" && word !== "default") {
    io.err("refused: counterparts wake-shape [on|off|default].");
    return EXIT.usage;
  }
  if (word !== undefined && observer) {
    io.err("refused: this console has stood down (observer), so the shape stays as it is.");
    return EXIT.usage;
  }
  const counterpart = openCounterpart(dir, word === undefined || observer);
  try {
    if (word === "default")
      counterpart.store.setMeta(WAKE_SHAPE_KEY, "");
    else if (word !== undefined)
      counterpart.store.setMeta(WAKE_SHAPE_KEY, word);
    const said = (counterpart.store.getMeta(WAKE_SHAPE_KEY) ?? "").trim();
    io.out(`The wake's shape here: ${counterpart.wakeShapeOn() ? "on" : "off"}${said === "" ? " (the build's default)" : ""}.`);
    return EXIT.ok;
  } finally {
    counterpart.close();
  }
}
function clearCards(store) {
  const ids = [...store.cardFactIds()].filter((id) => store.row(id)?.body !== "").sort();
  for (const id of ids) {
    const note = { memoryId: id, actor: "owner", reason: "every person card cleared" };
    store.appendRemovalRecord({ ...note, stage: "requested" });
    store.appendRemovalRecord({ ...note, stage: "dark" });
    chaseRemoved(store, id);
    store.appendRemovalRecord({ ...note, stage: "complete" });
  }
  forgetCards(store);
  if (ids.length > 0)
    store.rebuildCache({ keepVectors: true });
  return ids.length;
}
function personCardsChange(dir, io, word, who2, observer) {
  if (word === "clear" !== (who2.length === 0)) {
    io.err(word === "clear" ? "refused: clear takes no name; it clears every card." : `refused: ${word} needs a name, or the id of the person's own card.`);
    return EXIT.usage;
  }
  if (observer) {
    io.err("refused: this console has stood down (observer), so person cards stay as they are.");
    return EXIT.refused;
  }
  const counterpart = openCounterpart(dir, observer);
  try {
    const { store } = counterpart;
    if (word === "clear") {
      const n = clearCards(store);
      const unchased = [];
      if (n > 0)
        chaseWriteAheadLog(store.dir, [], unchased);
      io.out(`Cleared every person card: ${String(n)} ${n === 1 ? "fact" : "facts"} erased. The memories they were written from are as they were.`);
      for (const line of unchased)
        io.out(`  Not cleaned: ${line}`);
      io.out("  Snapshots taken before now still hold them.");
      if (cardsWriting(store) === "on")
        io.out("  The night still writes cards: counterparts dream --cards off stops it.");
      return EXIT.ok;
    }
    const owner = ownerCoreId(store);
    const found = store.list({ type: "schema", archived: false }).filter((id2) => id2 !== owner && (id2 === who2 || nameOf(store.row(id2)).includes(who2.toLowerCase())));
    if (found.length !== 1) {
      io.err(found.length === 0 ? `refused: nobody called ${who2} here.` : `refused: more than one is called ${who2}: ${found.map((id2) => `${store.row(id2)?.title ?? "?"} (${id2})`).join(", ")}. Name one by id.`);
      return EXIT.refused;
    }
    const id = found[0];
    if (word === "hide")
      setOut(store, id, { by: "command", at: store.now() });
    else
      bringBack(store, id);
    const name = store.row(id)?.title ?? who2;
    if (word === "hide") {
      io.out(`${name}'s card is out of sight. What you remember of them stays.`);
      return EXIT.ok;
    }
    const now = readPersonCard(store, id);
    const top = now === null ? null : topLine({ ...now.signs, confided: false }, counterpart.ownerDisplayName() ?? "The owner");
    if (now === null)
      io.out(`${name} is no longer hidden, but there is nothing on their card yet.`);
    else
      io.out(top === null ? `${name}'s card is shown again, with nothing at its top of a loss or of not bringing them up.` : `${name}'s card is shown again. At its top: ${top} If that's wrong, run this once more.`);
    if (cardsShow(store) === "off")
      io.out("  Person cards are off here: counterparts person-cards-show named turns them on.");
    return EXIT.ok;
  } finally {
    counterpart.close();
  }
}
function nameOf(row) {
  try {
    const m = JSON.parse(row?.meta ?? "{}");
    return m.role !== "entity" ? [] : [m.name, ...Array.isArray(m.aliases) ? m.aliases : []].filter((x) => typeof x === "string").map((x) => x.trim().toLowerCase());
  } catch {
    return [];
  }
}
function personCardsShowCommand(dir, io, parsed, observer, namedDir) {
  if (!storeExists(dir)) {
    io.err(`No store at ${dir}. Run 'counterparts init${namedDir ? ` --dir ${dir}` : ""}' to create one.`);
    return EXIT.usage;
  }
  const [word, ...rest] = parsed.positional;
  if (word === "hide" || word === "unhide" || word === "clear")
    return personCardsChange(dir, io, word, rest.join(" ").trim(), observer);
  if (rest.length > 0 || word !== undefined && word !== "default" && !CARDS_SHOW_MODES.includes(word)) {
    io.err("refused: counterparts person-cards-show [off|named|named-and-start|default|hide <name>|unhide <name>|clear].");
    return EXIT.usage;
  }
  if (word !== undefined && observer) {
    io.err("refused: this console has stood down (observer), so person cards stay as they are.");
    return EXIT.usage;
  }
  const counterpart = openCounterpart(dir, word === undefined || observer);
  try {
    if (word !== undefined) {
      counterpart.store.setMeta(CARDS_SHOW_KEY, word === "default" ? "" : word);
    }
    io.out(`Person cards here: ${cardsShow(counterpart.store)}.`);
    const { store } = counterpart;
    const heard = new Heard(store);
    for (const id of new Set([...cardPeople(store), ...Object.keys(outOfSight(store))])) {
      const signs = heard.signs(id);
      const top = topLine({ ...signs, confided: false }, counterpart.ownerDisplayName() ?? "The owner");
      if (signs.out === "hidden" || top !== null)
        io.out(`  ${store.row(id)?.title ?? "someone"} (${id}): ${signs.out === "hidden" ? "hidden. To show it" : `${top} If that's wrong`}: counterparts person-cards-show unhide ${id}`);
    }
    return EXIT.ok;
  } finally {
    counterpart.close();
  }
}
function pageFormCommand(dir, io, parsed, observer, namedDir) {
  if (!storeExists(dir)) {
    io.err(`No store at ${dir}. Run 'counterparts init${namedDir ? ` --dir ${dir}` : ""}' to create one.`);
    return EXIT.usage;
  }
  const [word, ...rest] = parsed.positional;
  if (rest.length > 0 || word !== undefined && word !== "own" && word !== "default") {
    io.err("refused: counterparts page-form [own|default].");
    return EXIT.usage;
  }
  if (word !== undefined && observer) {
    io.err("refused: this console has stood down (observer), so the page's form stays as it is.");
    return EXIT.usage;
  }
  const counterpart = openCounterpart(dir, word === undefined || observer);
  try {
    if (word !== undefined)
      counterpart.store.setMeta(PAGE_FORM_KEY, word === "own" ? "own" : "");
    io.out(pageFormOf(counterpart.store) === "own" ? "The page's form here: its own. The nightly writers keep its sections and form." : `The page's form here: the default. The nightly writers keep "## How I work" as a few short lessons.`);
    return EXIT.ok;
  } finally {
    counterpart.close();
  }
}
function aboutCommand(dir, io, parsed, observer, namedDir) {
  if (!storeExists(dir)) {
    io.err(`No store at ${dir}. Run 'counterparts init${namedDir ? ` --dir ${dir}` : ""}' to create one.`);
    return EXIT.usage;
  }
  const [id, mark, ...rest] = parsed.positional;
  const why = typeof parsed.flags["why"] === "string" ? parsed.flags["why"].trim() : "";
  if (id === undefined || id.trim().length === 0) {
    io.err('refused: name a memory: counterparts about <id> [me|us|owner|work|world] [--why "..."].');
    return EXIT.usage;
  }
  if (rest.length > 0) {
    io.err(`refused: one id and one mark \u2014 "${rest.join(" ")}" is more. Put a reason in --why "...".`);
    return EXIT.usage;
  }
  if (mark === undefined) {
    if (why.length > 0) {
      io.err("refused: --why goes with a mark. Pass one, or leave it out.");
      return EXIT.usage;
    }
    const counterpart2 = openCounterpart(dir, true);
    try {
      let head = id;
      try {
        head = counterpart2.store.resolve(id);
      } catch {}
      const row = counterpart2.store.row(head);
      if (row === undefined || row.type !== "memory") {
        io.err(`refused: no memory ${id} in this store. Nothing was read.`);
        return EXIT.refused;
      }
      io.out(row.about === null ? `${head} is unmarked.` : `${head} is about ${row.about} \u2014 marked by ${ABOUT_BY_WORDS[row.about_by ?? ""] ?? row.about_by ?? "someone unrecorded"}.`);
      if (head !== id)
        io.out(`  ${id} is an earlier version; this is the current one.`);
      io.out(`  Change it: counterparts about ${head} me|us|owner|work|world --why "..."`);
      return EXIT.ok;
    } finally {
      counterpart2.close();
    }
  }
  if (observer) {
    io.err("refused: this console is an observer; it reads and changes nothing. Nothing was marked.");
    return EXIT.refused;
  }
  const counterpart = openCounterpart(dir, observer);
  try {
    const out = counterpart.markAbout({ id, mark, by: "owner", why: why.length > 0 ? why : null });
    if (!out.ok) {
      io.err(`refused: ${out.detail} Nothing was marked.`);
      return EXIT.refused;
    }
    const was = out.before === null ? "unmarked" : out.before;
    io.out(out.changed ? `Marked ${out.id} about ${out.mark} (it was ${was}), as you.` : `${out.id} was already about ${out.mark}; it is recorded as yours now.`);
    if (out.forwardedFrom !== undefined)
      io.out(`  ${out.forwardedFrom} is an earlier version; the current one, ${out.id}, carries the mark.`);
    if (out.why !== null)
      io.out(`  Why, as recorded: ${out.why}`);
    if (out.note !== undefined)
      io.out(`  ${out.note}`);
    return EXIT.ok;
  } finally {
    counterpart.close();
  }
}
function coreCommand(dir, io, parsed, observer, namedDir) {
  if (!storeExists(dir)) {
    io.err(`No store at ${dir}. Run 'counterparts init${namedDir ? ` --dir ${dir}` : ""}' to create one.`);
    return EXIT.usage;
  }
  const demote = parsed.flags["demote"];
  const keep = parsed.flags["reaffirm"];
  const reason = parsed.flags["reason"];
  const reflected = parsed.flags["reflected-feeling"];
  if (reflected !== undefined) {
    if (reflected !== "on" && reflected !== "off") {
      io.err("refused: --reflected-feeling takes on or off.");
      return EXIT.usage;
    }
    if (observer) {
      io.err("refused: this console is an observer; it reads and changes nothing. Nothing was changed.");
      return EXIT.refused;
    }
    const counterpart2 = openCounterpart(dir, observer);
    try {
      counterpart2.store.setMeta(REFLECTED_FEELING_KEY, reflected);
      io.out(reflected === "on" ? "On: a feeling a reflection records later and a reflection citing a memory both count toward the fast lane, and a reflection may re-label what a memory is about either way \u2014 each re-label is recorded with its reason, and one into me, us or the owner is told in the next morning share." : "Off: nothing reaches the core on a reflection alone \u2014 the fast lane needs a feeling felt at the time (not one a reflection recorded later) and an ordinary use after a gap (not a reflection citing it), and a reflection may only move what a memory is about toward work or world.");
      io.out("  It takes effect at the next consolidation. Nothing already in the core moves.");
      return EXIT.ok;
    } finally {
      counterpart2.close();
    }
  }
  if (typeof demote === "string" && typeof keep === "string") {
    io.err("refused: --demote or --reaffirm, not both.");
    return EXIT.usage;
  }
  if (reason !== undefined && typeof demote !== "string" && typeof keep !== "string") {
    io.err("refused: --reason goes with a --demote or a --reaffirm. Pass one, or leave it out.");
    return EXIT.usage;
  }
  if (typeof keep === "string") {
    if (typeof reason !== "string" || reason.trim().length === 0) {
      io.err('refused: keeping one needs a reason \u2014 --reason "why" \u2014 and it is kept with the record.');
      return EXIT.usage;
    }
    const counterpart2 = openCounterpart(dir, observer);
    try {
      const out = counterpart2.keepCore(keep, { why: reason, actor: "owner" });
      if (!out.ok) {
        const why = {
          observer: "this console is an observer; it reads and changes nothing",
          "unknown-id": `no memory ${keep} in this store`,
          "not-core": `${keep} is not in the core (counterparts core --list shows what is)`,
          "reason-required": "keeping one needs a reason"
        };
        io.err(`refused: ${why[out.reason] ?? out.reason}. Nothing was changed.`);
        return EXIT.refused;
      }
      io.out(out.reason === "restored" ? `Put ${keep} back in the core: it had been retired.` : `Kept ${keep} in the core.`);
      io.out(`  Why, as recorded: ${reason.trim()}`);
      io.out("  It is no longer being reconsidered, and it is not flagged again for what it is \u2014 only if it stops coming back.");
      return EXIT.ok;
    } finally {
      counterpart2.close();
    }
  }
  if (typeof demote === "string") {
    if (typeof reason !== "string" || reason.trim().length === 0) {
      io.err('refused: a demotion needs a reason \u2014 --reason "why" \u2014 and it is kept with the record.');
      return EXIT.usage;
    }
    const counterpart2 = openCounterpart(dir, observer);
    try {
      const out = counterpart2.demoteCore(demote, { reason, actor: "owner" });
      if (!out.ok) {
        const why = {
          observer: "this console is an observer; it reads and changes nothing",
          "unknown-id": `no memory ${demote} in this store`,
          "not-core": `${demote} is not in the core (counterparts core --list shows what is)`,
          "reason-required": "a demotion needs a reason"
        };
        io.err(`refused: ${why[out.reason] ?? out.reason}. Nothing was changed.`);
        return EXIT.refused;
      }
      if (out.reason === "confirmed") {
        io.out(`A reflection had already retired ${demote}; it is now recorded as your retire.`);
        io.out(`  Why, as recorded: ${reason.trim()}`);
        io.out("  It keeps fading, and no session can put it back in the core \u2014 only you can (counterparts core --reaffirm).");
        return EXIT.ok;
      }
      io.out(`Sent ${demote} back to ordinary fading, from today.`);
      io.out(`  Why, as recorded: ${reason.trim()}`);
      io.out("  It fades like any other memory now, and the core's lanes will not promote it again.");
      return EXIT.ok;
    } finally {
      counterpart2.close();
    }
  }
  const counterpart = openCounterpart(dir, true);
  try {
    for (const line of coreListLines(counterpart))
      io.out(line);
    return EXIT.ok;
  } finally {
    counterpart.close();
  }
}
function claimsEraCommand(dir, io, parsed, observer, namedDir) {
  if (!storeExists(dir)) {
    io.err(`No store at ${dir}. Run 'counterparts init${namedDir ? ` --dir ${dir}` : ""}' to create one.`);
    return EXIT.usage;
  }
  const on = parsed.flags["on"] === true;
  const off = parsed.flags["off"] === true;
  if (on && off) {
    io.err("refused: --on and --off are two different things to do. Pass one.");
    return EXIT.usage;
  }
  if ((on || off) && observer) {
    io.err("refused: this console is an observer; it reads and changes nothing. Nothing was changed.");
    return EXIT.refused;
  }
  const counterpart = openCounterpart(dir, observer || !on && !off);
  try {
    const store = counterpart.store;
    const day = (ms) => localDate(ms, store.zone());
    if (off) {
      store.updateMeta(CLAIMS_ERA_CUTOFF_KEY, () => null);
      io.out("Off: every claim reads as stored again. No claim was rewritten, so the reading comes back exactly.");
      io.out("  A memory let go at the floor while it was on stays archived (readable by id); turning it off does not bring it back.");
      io.out("  It takes effect at the next nightly pass. `counterparts claims-era --on` puts it back.");
      return EXIT.ok;
    }
    if (on) {
      const recorded = store.claimsEra().recorded;
      if (recorded === null) {
        io.err("refused: this store has no recorded cutoff yet; a writable open records it. Nothing was changed.");
        return EXIT.refused;
      }
      store.setMeta(CLAIMS_ERA_CUTOFF_KEY, String(recorded));
      const era2 = store.claimsEra();
      io.out(`On: memories written before ${day(recorded)} are read at today's default for what they are about \u2014 ${String(era2.affected)} ${era2.affected === 1 ? "memory" : "memories"} now${eraSplit(era2)}.`);
      io.out("  It takes effect at the next nightly pass. `counterparts claims-era --off` reads every claim as stored again.");
      return EXIT.ok;
    }
    const era = store.claimsEra();
    if (era.cutoff === null) {
      io.out(era.recorded === null ? "Off: no cutoff recorded yet (a writable open records one). Every claim reads as stored." : `Off: every claim reads as stored. \`counterparts claims-era --on\` reads the ones written before ${day(era.recorded)} at today's default again.`);
      return EXIT.ok;
    }
    io.out(`On since ${day(era.cutoff)}: ${String(era.affected)} ${era.affected === 1 ? "memory" : "memories"} written before it ${era.affected === 1 ? "is" : "are"} read at today's default for what ${era.affected === 1 ? "it is" : "they are"} about${eraSplit(era)}. No claim was rewritten.`);
    io.out("  Lower: a claim made under the old text, or an old default above today's. Higher: an old default below today's.");
    io.out("  An explicit claim is kept as claimed for the core, memories about the owner or us, said by the owner, protected, and dated ones still ahead or repeating, and wherever it is already at or below the default.");
    io.out("  `counterparts claims-era --off` reads every claim as stored again.");
    return EXIT.ok;
  } finally {
    counterpart.close();
  }
}
function eraSplit(era) {
  return era.affected === 0 ? "" : ` (${String(era.down)} lower than stored, ${String(era.up)} higher)`;
}
async function selfPageCommand(dir, io, parsed, observer, namedDir, stdin) {
  if (!storeExists(dir)) {
    io.err(`No store at ${dir}. Run 'counterparts init${namedDir ? ` --dir ${dir}` : ""}' to create one.`);
    return EXIT.usage;
  }
  const write = parsed.flags["write"] === true;
  const clear = parsed.flags["clear"] === true;
  const restore = parsed.flags["restore"];
  const wantsVersions = parsed.flags["versions"] === true;
  const seq = parsed.flags["version"];
  const modes = [write, clear, typeof restore === "string", wantsVersions, typeof seq === "string"];
  if (modes.filter(Boolean).length > 1) {
    io.err("refused: --write, --clear, --restore, --versions and --version are five different things to do. Pass one.");
    return EXIT.usage;
  }
  const ifVersionFlag = parsed.flags["if-version"];
  if (ifVersionFlag !== undefined && !write) {
    io.err("refused: --if-version guards a --write. Pass it with one, or leave it out.");
    return EXIT.usage;
  }
  let ifVersion;
  if (typeof ifVersionFlag === "string") {
    ifVersion = ifVersionFlag.trim().toLowerCase() === "none" ? NO_PAGE_VERSION : Number(ifVersionFlag);
    if (!Number.isInteger(ifVersion) || ifVersion < NO_PAGE_VERSION) {
      io.err(`refused: --if-version takes the version number a read printed, or 'none' for a page that was not there, not '${ifVersionFlag}'.`);
      return EXIT.usage;
    }
  }
  const shortFlag = parsed.flags["short"];
  if (shortFlag !== undefined && (!write || typeof shortFlag !== "string")) {
    io.err("refused: --short <file> is the page's short version, and goes with --write.");
    return EXIT.usage;
  }
  let short = null;
  if (typeof shortFlag === "string") {
    const read = bodyFrom({ file: shortFlag }, () => "");
    if ("error" in read) {
      io.err(`refused: ${read.error}`);
      return read.missing === true ? EXIT.usage : EXIT.failed;
    }
    short = read.body;
  }
  const shortAlone = short !== null && parsed.flags["file"] === undefined && parsed.flags["stdin"] === undefined;
  let body = null;
  if (write && !shortAlone) {
    const from = parsed.flags["file"];
    const wantsStdin = parsed.flags["stdin"] === true;
    if (typeof from === "string" && wantsStdin) {
      io.err("refused: --file and --stdin both name where the page comes from; pass one.");
      return EXIT.usage;
    }
    if (typeof from !== "string" && !wantsStdin) {
      io.err("refused: --write needs the page: --file <path>, or --stdin.");
      return EXIT.usage;
    }
    if (typeof from === "string") {
      const read = bodyFrom({ file: from }, () => "");
      if ("error" in read) {
        io.err(`refused: ${read.error}`);
        return read.missing === true ? EXIT.usage : EXIT.failed;
      }
      body = read.body;
    } else {
      if (stdin === undefined) {
        io.err("refused: this console has no standard input to read the page from.");
        return EXIT.usage;
      }
      if (stdin.isTty) {
        io.err("refused: stdin is a terminal. Pipe the page in (cat page.md | counterparts self-page --write --stdin), or use --file <path>.");
        return EXIT.usage;
      }
      body = await stdin.read();
    }
  }
  let counterpart;
  try {
    counterpart = openCounterpart(dir, observer);
  } catch (err) {
    io.err(openRefusalLine(err, dir));
    return EXIT.failed;
  }
  try {
    const cap = counterpart.self.tunables.PAGE_MAX_BYTES;
    const room = counterpart.self.tunables.PAGE_ROOM_BYTES;
    const say = (out) => {
      for (const line of out.lines)
        (out.ok ? io.out : io.err)(line);
      return out.ok ? EXIT.ok : EXIT.refused;
    };
    const reason = parsed.flags["reason"];
    const why = (fallback) => typeof reason === "string" && reason.trim().length > 0 ? reason.trim() : fallback;
    if (write && shortAlone) {
      if (counterpart.selfPage() === null) {
        io.err("refused: there is no page to add a short version to. Write the page first (--write --file <path>), with --short beside it.");
        return EXIT.refused;
      }
      return say(writeLines(counterpart.addPageShort(short ?? "", {
        reason: why("owner added a short version"),
        by: "owner",
        ...ifVersion === undefined ? {} : { ifVersion }
      }), cap, room));
    }
    if (write) {
      return say(writeLines(counterpart.revisePage(body ?? "", {
        reason: why("owner edit"),
        by: "owner",
        ...ifVersion === undefined ? {} : { ifVersion },
        ...short === null ? {} : { short }
      }), cap, room));
    }
    if (clear) {
      return say(writeLines(counterpart.clearPage({ reason: why("owner cleared the page") }), cap));
    }
    if (typeof restore === "string") {
      const want = Number(restore);
      if (!Number.isInteger(want) || want < 1) {
        io.err(`refused: --restore takes a version seq from 'self-page --versions', not '${restore}'.`);
        return EXIT.usage;
      }
      if (!counterpart.selfPageVersions({ bodies: false }).some((v) => v.seq === want)) {
        io.err(`refused: no version ${want}. 'self-page --versions' lists the ones there are.`);
        return EXIT.usage;
      }
      return say(writeLines(counterpart.restorePage(want, { reason: why(`restored version ${want}`) }), cap));
    }
    if (wantsVersions) {
      for (const line of versionLines(counterpart.selfPageVersions()))
        io.out(line);
      return EXIT.ok;
    }
    if (typeof seq === "string") {
      const want = Number(seq);
      const found = counterpart.selfPageVersions().find((v) => v.seq === want);
      if (found === undefined) {
        io.err(`refused: no version ${seq}. 'self-page --versions' lists the ones there are.`);
        return EXIT.usage;
      }
      io.err(`version ${found.seq} \u2014 lived day ${found.day}, ${found.by === null ? "" : `${found.by}: `}${found.reason ?? "(reason unrecorded)"}`);
      for (const line of (found.body ?? "(this version's prose could not be read)").split(`
`))
        io.out(line);
      return EXIT.ok;
    }
    const page = counterpart.selfPage();
    if (page === null) {
      for (const line of NO_PAGE_LINES)
        io.out(line);
      return EXIT.ok;
    }
    const lines = pageLines(page, counterpart.self.pageStale(page), counterpart.selfPageVersionCount());
    for (const line of lines)
      io.out(line);
    return EXIT.ok;
  } finally {
    counterpart.store.close();
  }
}
async function cardReadEntry(parsed, io, env, opts, named, now, observer = false) {
  const name = parsed.flags["card"];
  if (observer || parsed.flags["observer"] === true) {
    io.err("refused: this console is an observer; it reads and changes nothing. Nothing was read.");
    return EXIT.refused;
  }
  const others = ["show", "undo", "setting", "cards", "undo-tags", "undo-twins", "undo-cards", "list", "all"].some((f) => parsed.flags[f] !== undefined);
  if (typeof name !== "string" || name.trim().length === 0 || others || parsed.positional.length > 0) {
    io.err(`usage: ${BIN.cli} dream --card "<name>" [--dir <path>]: one person's name (or "owner"), in quotes when it has a space, and nothing else.`);
    return EXIT.usage;
  }
  const found = nightStoreFor(parsed, io, opts, named, "read for a card", "this reads memories and writes a card");
  if (typeof found === "number")
    return found;
  return await cardReadCommand({
    config: found.config,
    ...found.fromFile === undefined ? {} : { configPath: found.fromFile },
    env,
    io,
    now,
    name: name.trim(),
    ...opts.cardSeat === undefined ? {} : { seat: opts.cardSeat.seat, ...opts.cardSeat.open === undefined ? {} : { open: opts.cardSeat.open } }
  });
}
function nightStoreFor(parsed, io, opts, named, what, writes) {
  const home_ = opts.home ?? homedir();
  const configPath = named === undefined ? defaultConfigPath(home_) : resolve(named.path);
  let config;
  let fromFile;
  if (typeof parsed.flags["dir"] === "string") {
    config = { dataDir: resolve(parsed.flags["dir"]) };
  } else {
    if (!existsSync(configPath)) {
      io.err(`refused: there is no configuration at ${configPath}, so there is no store here to ${what}. Run '${BIN.cli} install' first, name the configuration with ${CONFIG_FLAG} <absolute path>, or name a store with --dir <path>.`);
      return EXIT.refused;
    }
    const host = hostConfigFor(configPath);
    if (host.reason === "unreadable") {
      io.err(`refused: ${configPath} is there and will not be understood, so this will not guess which store to write into. --dir <path> names one directly.`);
      return EXIT.refused;
    }
    config = withBudgetDefault({ ...host.config, dataDir: host.config.dataDir ?? join(dirname(configPath), DEFAULT_STORE_DIR) });
    fromFile = configPath;
  }
  const dataDir = config.dataDir ?? "";
  if (dataDir.length === 0 || !storeExists(dataDir)) {
    io.err(`no store at ${dataDir}. Run '${BIN.cli} install' first, or name another store with --dir.`);
    return EXIT.failed;
  }
  if (config.observer === true) {
    io.err(`refused: this configuration is an observer's, and ${writes}.`);
    return EXIT.refused;
  }
  return { config: { ...config, dataDir }, ...fromFile === undefined ? {} : { fromFile } };
}
async function catchUpEntry(parsed, io, env, opts, named, now) {
  const found = nightStoreFor(parsed, io, opts, named, "catch up", "a catch-up writes memories");
  if (typeof found === "number")
    return found;
  const { config, fromFile } = found;
  const { dataDir } = config;
  if (parsed.flags["reowe"] === undefined && (parsed.flags["dry-run"] !== undefined || parsed.flags["yes"] !== undefined)) {
    io.err(`usage: --dry-run and --yes go with --reowe <run>. ${BIN.cli} catch-up alone starts a real run; it has no dry run.`);
    return EXIT.usage;
  }
  if (parsed.flags["reowe"] !== undefined) {
    return await reoweCommand({ config: { ...config, dataDir }, io, now, run: parsed.flags["reowe"], dryRun: parsed.flags["dry-run"] === true, yes: parsed.flags["yes"] === true });
  }
  return await catchUpCommand({
    config: { ...config, dataDir },
    ...fromFile === undefined ? {} : { configPath: fromFile },
    env,
    out: (l) => io.out(l),
    err: (l) => io.err(l),
    now,
    ...opts.catchUpStart === undefined ? {} : { start: opts.catchUpStart }
  });
}

export { dreamCommand, nightCommand, settleCommand, wakeShapeCommand, personCardsShowCommand, pageFormCommand, aboutCommand, coreCommand, claimsEraCommand, selfPageCommand, cardReadEntry, catchUpEntry };
