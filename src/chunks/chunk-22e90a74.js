// @bun
import {
  DEFAULT_WIDTH,
  FLOW_EDGES,
  FLOW_NODES,
  MECHANISM_EVIDENCE,
  NEVER,
  NONE,
  NO_EVENT_OF_ITS_OWN,
  PLAIN,
  UNLOGGED_PATH,
  chapterDate,
  columns,
  counted,
  dateOr,
  dateWords,
  eventsOfNode,
  feelingsShown,
  feltScope,
  findNode,
  firstSentence,
  gistOf,
  gistOfDoc,
  heading,
  indent,
  isChapterMemory,
  isSleepCheck,
  laneOf,
  liftDate,
  mechanismEvidence,
  meter,
  narrate,
  narrateForPanel,
  num,
  payloadOf,
  plural,
  primeFelt,
  repeatsOf,
  resolvePayload,
  resolveRef,
  reveal,
  revealHere,
  shownOf,
  stack,
  stripChapterLead,
  style,
  subheading,
  table,
  truncate
} from "./chunk-24e47d68.js";
import {
  zoneBeside
} from "./chunk-a28ac745.js";
import {
  Counterpart,
  EPISODE_REGROWN_REASON,
  LEAVING,
  REMOVED_BY_OWNER
} from "./chunk-e7d45d1d.js";
import {
  DREAM_MERGE_REASON,
  DREAM_UNDONE_REASON
} from "./chunk-ba607c3a.js";
import {
  CARD_FACT_REASON,
  CARD_UNDONE_REASON
} from "./chunk-d277f789.js";
import {
  pageTrace
} from "./chunk-ef0f0ec8.js";
import {
  TUNABLES as TUNABLES3
} from "./chunk-fd26aaee.js";
import {
  PHASES,
  cadenceFor,
  coreContextFor,
  curveSinceDay,
  isEntityCard,
  isJournal,
  markerDue,
  ownerNames,
  readMarker,
  reconsiderWords
} from "./chunk-216c3066.js";
import {
  Heard,
  OWNER_CARD_ID,
  cardPeople,
  cardsWriting,
  memoryFolder,
  ownerCoreId,
  readPersonCard
} from "./chunk-c6ee7cae.js";
import {
  dayBefore,
  readPageTooLargeDetail
} from "./chunk-752a0cfc.js";
import {
  CORRECTED_REASON,
  PRESSURE_UNDONE_REASON,
  pairKey
} from "./chunk-dd282404.js";
import {
  MENTION_CUT_REASON,
  SUMMARY_DUPLICATE_REASON
} from "./chunk-5ec37d9b.js";
import {
  chapterModels,
  readChapterLead
} from "./chunk-665ad052.js";
import {
  SELF_PAGE_REVISED_EVENT,
  pageSections
} from "./chunk-2a101a31.js";
import {
  FOLDED_WORDS,
  FRAMING,
  LANE_ORDER,
  LEGACY_CONTEXT,
  MARKER_UNSET,
  MERGE_ARCHIVE_REASON,
  PRUNE_ARCHIVE_REASON,
  TUNABLES as TUNABLES2,
  WORK_OVERFLOW_EVENT,
  collapsedLane,
  findIdentityCore,
  headingsOf,
  isDirectoryScope,
  isFoldedLine,
  isTold,
  readPageTopLine,
  starterNotes
} from "./chunk-3400e54b.js";
import {
  LAST_HERE_NOROOM_EVENT,
  changedByErased,
  placeWords,
  stampWords
} from "./chunk-4497e4d3.js";
import {
  TRAIT_AXES
} from "./chunk-797d98c2.js";
import {
  feelingValence,
  normalizeTag
} from "./chunk-f6b7d8de.js";
import {
  CORE_EMOTIONS,
  EVENTS_ROLLED_EVENT,
  SHORT_RETENTION_DAYS,
  TUNABLES,
  addDays,
  band,
  chosenDir,
  compareCalendarDates,
  earlierHandoffOf,
  emotionalIntensity,
  floorDay,
  isDay,
  isStoreError,
  localClock,
  localClockZone,
  localDate,
  occurrenceOnOrAfter,
  promotionEligibility,
  pruneVerdict,
  readableRecurrence,
  rep,
  rowToPhysics,
  sal,
  softenedFeeling,
  strength,
  symmetryCheck
} from "./chunk-04a2ee62.js";

// src/adapters/dashboard/registries.ts
var BAND_ORDER = {
  episodic: 0,
  semantic: 1,
  identity: 2
};
var BANDS = Object.keys(BAND_ORDER).sort((a, b) => BAND_ORDER[a] - BAND_ORDER[b]);
var KINDS = Object.keys(TUNABLES.KINDS);
var CYCLE_PHASES = PHASES;
var DURABLE_EVENTS = {
  "adapter.ask": "the Stop ask was evaluated (asked, paced out, or capped for the day)",
  "adapter.authorship.ask": "HISTORICAL: the authorship half of the old two-ask Stop",
  "adapter.boundary": "a session-ending path reached the boundary (spans captured, cursor moved)",
  "adapter.embed.backfill": "the worker gave vectors to memories that had none (embedded, remaining, failed)",
  "adapter.semantic.lag": "the worker left next turn's semantic cue (or named why it could not)",
  "adapter.runner.failed": "the detached worker failed after opening the store (which step, and the code)",
  "adapter.hook.claim.lost": "two Counterparts wirings ran one event and this hook found it already claimed, so it delivered nothing (which hook, which side gave way)",
  "adapter.writeup.failed": "a session start could not compose the pointer to an earlier session's write-up (the code) \u2014 that session was not offered its write-up this time",
  "remember.capture.failed": "a turn's words could not be kept for its write-up (which step of the capture, and the code) \u2014 the next boundary reads the same turns again",
  "adapter.spawn.failed": "the detached worker could not be started at all (the OS said why)",
  "adapter.spawn.refused": "the detached worker was not started, by name (and how many times running)",
  "adapter.spawn.started": "the detached worker DID start, at least once today (one row per date, with the day's count)",
  "mcp.recall": "the session went looking for a memory on purpose (what kind of ask, how much came back, and every verdict that kept something out)",
  "mcp.part": "a later part of a dream's or a reflection's bundle was handed over (which part of how many, and its size)",
  "mcp.result.oversize": "a tool result came to more than the host shows in one answer, and was cut to fit with a note saying so",
  "mcp.write": "a remember or session_end call refused an entry or dropped a field: which entries and why, which optional fields (the memory kept), and the feeling words nothing could place",
  "mcp.result.spilled": "the host showed one of the nightly run's tool results only as a short preview, so the run read part of it (found in the run's own transcript)",
  "adapter.envelope.overcap": "a hook's output was past the host's 10,000-character cap even in plain form, so the host showed only a preview of it",
  "adapter.notice.dropped": "the notice meant for you was dropped from a session start so the rest of the envelope stayed under the host's cap",
  "adapter.envelope.gave-way": "a part of a delivery waited for want of room \u2014 the write-up pointer, the scope question, the turn's recall, a reminder, the dream offer or the update notice (which hook, which part)",
  "adapter.injection.overbudget": "a session start sent more than the ceiling the host reported (what it sent, and the ceiling)",
  "adapter.checkout": "which checkout the hooks were running at session start (branch, short sha, tracked modifications)",
  "adapter.episode.ask": "HISTORICAL: the episode half of the old two-ask Stop",
  "adapter.primacy.deliver": "a hook delivered while the parallel run was on",
  "adapter.primacy.standdown": "a hook withheld delivery so the other system could speak",
  "adapter.recall": "a turn's recall was composed for injection (counts and bytes)",
  "adapter.wake.delivered": "the wake's arrival was checked, at the first prompt or the first Stop",
  "adapter.wake.injected": "a wake bundle was handed to the host (bytes, never text)",
  "band.promoted": "a memory crossed into the identity band",
  "band.transition": "a memory changed bands (the symmetry counter's food)",
  "gate.chunk": "a swept chunk met the gate battery",
  "gate.deposit": "an authored deposit met the gate battery (which gates acted, and what they refused)",
  "memory.pruned": "a memory was let go at the floor",
  "memory.merged": "a duplicate was merged into its original",
  "memory.unmerged": "you put back a row a merge had archived (repair-merged-beliefs)",
  "recall.decision": "a turn decided what came to mind (and what stayed quiet)",
  "revision.pressure": "a belief or an identity element took a credited challenge",
  "sweep.gate": "the crash fallback ran its gate (scopes looked at, every scope's refusal counted by reason, spans swept)",
  "sweep.wake": "the crash fallback was woken as me before it read a transcript (whether a self went, its size, what the cap trimmed, what was held back)",
  "sleep.cycle": "the consolidation cycle ran (every phase by name, with its status, and the run's counts)",
  "sleep.log.swept": "the nightly log sweep deleted event rows past their window (how many, how many wait, the days it rolled up)",
  "events.rolled": "one lived day's per-turn rows summed before the sweep let them go: counts by name, the memories credited for use and the sessions (no memory's words), kept",
  "sleep.cycle.held": "a boundary's cycle stood aside for another holding the store, at the start (its flush ran, no phase did) or part-way when its lease was taken over (the holder's pid, how long it had held)",
  "self.briefing": "the wake briefing was re-rendered (what rendered per lane, which ids each kept, how many the trim dropped and, but for a refresh, which)",
  "self.page.revised": "the written self page was amended (who wrote it, why, how big, and which version it produced)",
  "self.page.refused": "a write to the self page was turned away (empty, past the hard limit, stopped by the gate battery, carrying the wake's own markers, or naming a version the page has moved past)",
  "self.page.writer.ran": "day's end ran \u2014 the night's page update, before the dream (which day it read, in which mode, how many memories it was handed, and whether it revised the page, had nothing to say, was refused or failed)",
  "handoff.written": "a session left a handoff for the next one in that project \u2014 one per session there (how big, which version, and how long it will show)",
  "handoff.shown": "a session opening in that project was handed the pointer to a handoff there (how old it was, what it cost the wake, and how many were live beside it)",
  "handoff.cleared": "a session finished the work in a project and retired a handoff there \u2014 its own, or another's by id \u2014 while any others stand (how big the retired one was, and which version)",
  "handoff.refused": "a handoff was turned away (past the hard limit, stopped by the gate battery, carrying the wake's own markers, written where no project was named, sent as something other than text, sent from a Claude Desktop call that named no session, retiring an id that is not a handoff here, or \u2014 with `no-room` \u2014 composed before the wake had room reserved for its pointer)",
  "handoff.lasthere.noroom": `a session start had no room for the "Last here" line naming the chapter last written in that project, or the later session that wrote none (the bundle's bytes, the ceiling, and whether a handoff was carried in its place)`,
  "handoff.daysummary.held": "a session start held back day's end's summary of a day and fell back to the chapter list, one row per date and cause (what held it and why, in kinds only: a folder set off, paused or to observe, none recorded, no scope setting to ask)",
  "self.work.overflow": 'a session start had more "Work here" lines for its project than it carried \u2014 more than the wake shows, so they rotate, or fewer fitted the room (how many, how many shown)',
  "self.project.line": "a session start in a project's folder had the wake's project line to give: whether it showed, and if not why (no belief above the floor, no room), its bytes and the beliefs it showed",
  "person.cards.shown": "a prompt named someone, or a session started, and there was a person card to show: whether it fitted, who and which facts and memories (by id), its bytes and the room it had",
  "recall.credit": "a boundary decided which memories the replies actually used, and credited them",
  "recall.rated": "a session scored the memories it was shown, 0 to 3 (by lane, whether each was also drawn on, and how many of the footnotes since its last rating it scored) \u2014 and, an experiment since 2026-10-19, what the scores credited and linked",
  "associate.flush": "the boundary's worker wired together the memories its sessions credited together (passes carried, pairs, edge rows written, evictions)",
  "snapshot.taken": "a copy of the whole store was made and kept (which one, how many files, how many are kept, the oldest)",
  "snapshot.failed": "a copy could not be made (which step, and why) \u2014 the store is unharmed, and the worker carried on",
  "snapshot.rotated": "old copies were let go so the newest 14 remain (which ones went, and how many are left)",
  "prospective.fire": "a future date arrived and the reminder was offered into the turn (which window, and how much of its budget is left)",
  "prospective.fire.refused": "a reminder was NOT offered (which brake held \u2014 one row per window per reason per day of use)",
  "prospective.plain": "a reminder its author marked plain was told to the person on its day (which window, which beat \u2014 its day, a month or range opening, or its last day \u2014 and the date; `late` when a day passed untold was told within its week after)",
  "prospective.plain.crossed": "a plain reminder from another folder went unsaid past its day, because its folder had no session, and was told once in the session the person was in, with its folder named (which window, and the date)",
  "journal.copy.written": "a chapter's markdown copy was written beside the store, so the diary is readable in any editor (which episode, which file, how big)",
  "journal.copy.failed": "a chapter's markdown copy could not be written (which episode, and the reason code) \u2014 the chapter itself is safe in the database",
  "store.export": "you exported the store by hand (which kind of export, how many rows went)",
  "remember.prune": "the week-old raw transcript of sessions that owe nothing was deleted (sessions deleted, kept because they still owe a write-up, kept because they are under a week old or still open, any that failed, and the old notes with no session let go line by line \u2014 or STARTED / LATCH_HELD for a pass that has not finished)",
  "store.embedder.reconciled": "an open changed which model the stored vectors are filed under (reset to a new table and refilled, a paid model's vectors held until somebody chooses, a hold released, untagged vectors adopted, a decision deferred, or vectors dropped by a rebuild)",
  "dream.begun": "a dream began: the dreamer was shown what was lived since the last one (how many new memories, how many shown in all, how many chapters)",
  "dream.changed": "a dream changed memories (how many changes landed and were refused, by kind: merges, links, replays, gists, contradictions, feelings, nominations)",
  "dream.journaled": "a dream ended with its journal entry written (how long, and what it changed)",
  "dream.undone": "you reversed a whole dream (how many of its changes were put back)",
  "dream.ask": "the day's dream line started the nightly run or asked first (or again, for a run cut off), you said not today, or the dreaming setting changed",
  "band.demoted": "you sent a core memory back to ordinary fading (and why is kept beside it)",
  "physics.upgrade.census": "after the v8 upgrade, every memory was measured by the old arithmetic and the new (how many moved a band, down or up, and how many would be let go sooner or later)",
  "contradiction.flagged": "two memories that disagree were flagged as a pair, unsettled (by a dream, today)",
  "contradiction.settled": "a pair of memories that disagree was settled \u2014 changed, corrected or open \u2014 and by whom (a session, a dream, a reflection, day's end or you)",
  "contradiction.undone": "a settle was undone: strength put back, a corrected memory back in recall, the pair unsettled again",
  "contradiction.held": "a new memory said it changed or corrected one that looked unrelated to it, so the old one was left as it was and the two were not linked (the writer was shown it and asked to settle it if it meant to)",
  "contradiction.proposed": "a new memory read as the newer state of the same thing as an older one (status moved on, or very close in meaning), so the older was marked possibly out of date (faded a little before 2026-10-19; a flag only since, as an experiment), until the writer or the dream confirms it or says they are two things",
  "coverage.owed": "a session left a stretch that is not written up \u2014 three pieces or more over a quarter of an hour, or any piece when it left no record of its own or spoke after a compaction its record came before \u2014 and is no longer at work, so it owes a write-up (how many pieces, over how long)",
  "coverage.written": 'a stretch of a session was written up (how many pieces, and by whom: the session itself, a "nothing new", a chapter, or the next session)',
  "coverage.lapsed": "an owed stretch nobody wrote up while it was owed was let go \u2014 lost to memory; nothing deleted, its text goes on the ordinary week"
};
var DURABLE_EVENT_NAMES = Object.keys(DURABLE_EVENTS);
function countBy(registry, counts) {
  return registry.map((axis) => {
    const count = counts.get(axis) ?? 0;
    return { axis, count, absent: count === 0 };
  });
}

// src/adapters/dashboard/activity.ts
var DEFAULT_FEED = 30;
var FEED_CEILING = 1000;
function renderActivity(src, opts = {}) {
  const style2 = opts.style ?? PLAIN;
  const store = src.store;
  const limit = opts.limit ?? DEFAULT_FEED;
  const filter = { limit: FEED_CEILING, order: "desc" };
  if (opts.name !== undefined)
    filter.name = opts.name;
  if (opts.ref !== undefined)
    filter.ref = opts.ref;
  const all = store.eventLog(filter).filter((r) => r.name !== EVENTS_ROLLED_EVENT);
  const shown = all.slice(0, limit);
  const held = opts.ref === undefined ? store.eventCounts().filter((c) => opts.name === undefined || c.name === opts.name).reduce((n, c) => n + c.count, 0) : all.length;
  const atLeast = opts.ref !== undefined && all.length >= FEED_CEILING;
  const bound = `I keep events for ${plural(store.retentionDays, "day of use", "days of use")} (the per-turn ones for ${plural(Math.min(SHORT_RETENTION_DAYS, store.retentionDays), "day", "days")}, counted a day at a time before they go); older ones are swept unless ` + "a replay latch holds them. This is what I still have, not everything that ever happened.";
  if (shown.length === 0) {
    return stack(heading("What has happened lately", style2), style2.warn(`${NONE} \u2014 my durable log is empty.`), vocabulary(src, style2), `${subheading("The bounds of this feed", style2)}
${indent(bound)}`);
  }
  const rows = [];
  for (const row of shown) {
    const when = localClock(row.at, store.zone());
    const subject = row.ref === null ? style2.dim("\u2014") : resolveRef(store, row.ref, 44).label;
    rows.push([`day ${row.day}`, style2.dim(when), row.name, subject]);
    const detail = payloadLine(src, row.payload, style2);
    if (detail !== null)
      rows.push(["", "", "", indentDetail(detail)]);
  }
  return stack(heading("What has happened lately", style2), indent(table(rows)), vocabulary(src, style2), `${subheading("The bounds of this feed", style2)}
${indent(bound)}`, `Showing ${shown.length} of ${atLeast ? "at least " : ""}${plural(held, "event")} I hold.`);
}
function vocabulary(src, style2) {
  const counts = new Map(src.store.eventCountsAllTime().map((c) => [c.name, c.count]));
  const rows = DURABLE_EVENT_NAMES.map((name) => {
    const count = counts.get(name) ?? 0;
    return [
      name,
      count === 0 ? style2.warn(NEVER) : String(count),
      DURABLE_EVENTS[name]
    ];
  });
  return `${subheading("Everything I am able to record durably, and how often I have", style2)}
${indent(table(rows, { right: [1] }))}`;
}
function indentDetail(detail) {
  return `\u21B3 ${detail}`;
}
function payloadLine(src, payload, style2) {
  if (payload === null)
    return null;
  let parsed;
  try {
    parsed = JSON.parse(payload);
  } catch {
    return style2.warn("(payload unreadable)");
  }
  if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) {
    return truncate(String(parsed), 72);
  }
  return resolvePayload(src.store, parsed, 40).filter((p) => p.key !== "build").map((p) => `${p.key} ${p.value}`).join(" \xB7 ");
}

// src/adapters/dashboard/browse.ts
var DEFAULT_LIMIT = 20;
function renderBrowse(src, opts = {}) {
  return opts.id === undefined ? renderList(src, opts) : renderOne(src, opts.id, opts);
}
function renderList(src, opts) {
  const style2 = opts.style ?? PLAIN;
  const store = src.store;
  const day = store.livedDay();
  const limit = opts.limit ?? DEFAULT_LIMIT;
  const filter = {};
  if (opts.kind !== undefined)
    filter.kind = opts.kind;
  if (opts.archived !== true)
    filter.archived = false;
  const lines = [];
  for (const id of store.list(filter)) {
    const row = store.row(id);
    if (row === undefined)
      continue;
    if (isJournal(row))
      continue;
    if (earlierHandoffOf(row) !== null)
      continue;
    let gist;
    let s;
    let b;
    try {
      const physics = store.physicsOf(id);
      gist = gistOf(store.readProse(id));
      s = strength(physics, day);
      b = band(physics, day);
    } catch {
      if (opts.band !== undefined && row.band !== opts.band)
        continue;
      lines.push({
        id,
        strength: 0,
        band: row.band,
        kind: row.kind,
        gist: resolveRef(store, id).label,
        archived: row.archived_reason
      });
      continue;
    }
    if (opts.band !== undefined && b !== opts.band)
      continue;
    lines.push({
      id,
      strength: s,
      band: b,
      kind: row.kind,
      gist,
      archived: row.archived === 1 ? row.archived_reason ?? "archived" : null
    });
  }
  lines.sort((a, b) => b.strength - a.strength || (a.id < b.id ? -1 : 1));
  const shown = lines.slice(0, limit);
  const filterNote = [
    opts.band === undefined ? null : `band ${opts.band}`,
    opts.kind === undefined ? null : `kind ${opts.kind}`,
    opts.archived === true ? "archived included" : "live only"
  ].filter((x) => x !== null).join(", ");
  if (shown.length === 0) {
    return stack(heading("The memories I hold", style2), style2.warn(`${NONE} \u2014 nothing matches (${filterNote}).`));
  }
  const rows = [["strength", "", "band", "kind", "what it says", "id"]];
  for (const line of shown) {
    rows.push([
      num(line.strength),
      meter(line.strength, 8),
      line.band,
      line.kind,
      truncate(line.gist, 48) + (line.archived === null ? "" : style2.dim(` (${line.archived})`)),
      line.id
    ]);
  }
  const footer = `${plural(lines.length, "memory", "memories")} match ${filterNote}; showing ${shown.length}, strongest first. ` + "Open one with `browse --id <id>`.";
  return stack(heading("The memories I hold", style2), indent(table(rows, { right: [0] })), footer);
}
function renderOne(src, id, opts) {
  const style2 = opts.style ?? PLAIN;
  const store = src.store;
  const day = store.livedDay();
  const ref = resolveRef(store, id);
  if (!ref.present || ref.headId === null) {
    return stack(heading(`Memory ${id}`, style2), style2.warn(ref.label));
  }
  const headId = ref.headId;
  const doc = store.readProse(headId);
  const row = store.row(headId);
  const physics = store.physicsOf(headId);
  const facts = [
    [
      "record",
      row === undefined ? "\u2014" : `${headId} \xB7 rev ${row.revision} \xB7 ${row.content_hash === "" ? "\u2014" : row.content_hash}`
    ],
    ["kind", physics.kind],
    ["band", `${band(physics, day)} (recorded ${row?.band ?? "\u2014"}, set day ${row?.band_day ?? "\u2014"})`],
    [
      "strength",
      `${num(strength(physics, day))}  ${meter(strength(physics, day), 12)}` + `   salience ${num(sal(physics.salience))} \xB7 repetition ${num(rep(physics))}`
    ],
    [
      "salience",
      `relevance ${num(physics.salience.relevance)} \xB7 emotional ${num(physics.salience.emotional)} \xB7 ` + `predictive ${num(physics.salience.predictive)} \xB7 ` + (physics.salience.novelty === null ? style2.warn("novelty blind (no schema context existed)") : `novelty ${num(physics.salience.novelty)}`) + (physics.salience.claimed === null || physics.salience.claimed === undefined ? "" : ` \xB7 claimed floor ${num(physics.salience.claimed)}`)
    ],
    [
      "use",
      `born day ${physics.birthDay} \xB7 used ${plural(physics.uses, "time")} over ` + `${plural(physics.reinforcedDays ?? 0, "day")} \xB7 last used day ${physics.lastUsedDay}`
    ],
    ["learned on", doc.learnedOn + (doc.happenedOn === undefined ? "" : ` \xB7 happened ${doc.happenedOn}`)],
    [
      "standing",
      [
        physics.consolidated ? "consolidated" : "not yet consolidated",
        physics.promotedIdentity ? "promoted into identity" : "not promoted",
        physics.protected ? style2.bold("PROTECTED \u2014 no revision path reaches it") : "revisable"
      ].join(" \xB7 ")
    ],
    [
      "pressure",
      physics.pressure === 0 ? `${NONE} \u2014 nothing has argued with it` : `${num(physics.pressure)} standing, last challenged on day ${physics.lastChallengedDay ?? "\u2014"}`
    ]
  ];
  if (row?.archived === 1) {
    facts.push(["archived", style2.warn(row.archived_reason ?? "no reason recorded")]);
  }
  if (headId !== id) {
    facts.push(["you asked for", `${id}, which forwards here`]);
  }
  return stack(heading(`${headId}${doc.title === undefined ? "" : ` \u2014 ${doc.title}`}`, style2), indent(table(facts)), `${subheading("What it says", style2)}
${indent(doc.body.trimEnd())}`, referencesBlock(src, headId, doc.meta, row?.superseded_by ?? null, style2));
}
function referencesBlock(src, id, meta, supersededBy, style2) {
  const store = src.store;
  const rows = [];
  if (supersededBy !== null) {
    rows.push(["became", resolveRef(store, supersededBy).label]);
  }
  const entityId = meta["entityId"];
  if (typeof entityId === "string")
    rows.push(["hangs on", resolveRef(store, entityId).label]);
  const updates = meta["updates"];
  if (typeof updates === "string")
    rows.push(["revised", resolveRef(store, updates).label]);
  const grounded = meta["groundedIn"];
  if (Array.isArray(grounded)) {
    for (const g of grounded) {
      if (typeof g === "string")
        rows.push(["grounded in", resolveRef(store, g).label]);
    }
  }
  for (const edge of store.edgesFrom(id)) {
    rows.push([`fires with (${num(edge.weight)})`, resolveRef(store, edge.dst).label]);
  }
  for (const version of store.versions(id)) {
    rows.push([
      `version ${version.seq} (${version.reason}, day ${version.version_day})`,
      version.successor_id === null ? "revised in place" : resolveRef(store, version.successor_id).label
    ]);
  }
  for (const p of store.prospectiveFor(id)) {
    rows.push([`looks ahead to ${p.event_date}`, `${p.state}, fired ${plural(p.fires, "time")}`]);
  }
  const heading_ = subheading("What it points at, resolved just now", style2);
  if (rows.length === 0) {
    return `${heading_}
${indent(style2.warn(`${NONE} \u2014 it points at nothing.`))}`;
  }
  return `${heading_}
${indent(table(rows))}`;
}

// src/adapters/dashboard/identity.ts
function renderIdentity(src, opts = {}) {
  const style2 = opts.style ?? PLAIN;
  const width = opts.width ?? DEFAULT_WIDTH;
  const day = src.store.livedDay();
  const e = src.self.enumerate(day);
  const left = list(src, `Identity band \u2014 what strength earned (${e.identity.length})`, e.identity, style2, true);
  const right = list(src, `Protected \u2014 permanent ink (${e.protected.length})`, e.protected, style2, false);
  const both = e.both.length === 0 ? `${style2.warn(NONE)} \u2014 nothing is both permanent and constitutive.` : e.both.map((id) => resolveRef(src.store, id, 56).label).join(`
`);
  const outside = e.protectedOutsideIdentity.length === 0 ? `${style2.warn(NONE)} \u2014 every permanent element also stands in the identity band.` : e.protectedOutsideIdentity.map((id) => resolveRef(src.store, id, 56).label).join(`
`);
  const opening = `On day ${day} of use I hold ${plural(e.identity.length, "element")} in the identity band ` + `and ${plural(e.protected.length, "element")} under protection. ` + "The first is what repetition and salience earned and physics can still move; " + "the second is ink no revision path reaches, including a revision that would be right.";
  const core = coreLine(src, style2);
  return stack(heading("What I am made of", style2), opening, core, columns(left, right, { width }), `${subheading("Both permanent AND constitutive \u2014 the strictest class", style2)}
${indent(both)}`, `${subheading("Permanent, but outside the identity band", style2)}
${indent(outside)}`, unenumerableBlock(src, e.identity, style2));
}
function coreLine(src, style2) {
  const id = findIdentityCore(src.store);
  if (id === null) {
    return `${style2.warn("No identity core yet")} \u2014 nothing says who this memory is about. ` + 'Seed one with `counterparts install --name "<you>"` or `counterparts init --name "<you>"`; ' + "there is no default for it anywhere.";
  }
  let name = "(unnamed)";
  let born = null;
  try {
    const doc = src.store.readProse(id);
    const fromMeta = doc.meta["name"];
    name = typeof fromMeta === "string" && fromMeta.length > 0 ? fromMeta : doc.title ?? name;
  } catch {}
  try {
    born = src.store.physicsOf(id).birthDay;
  } catch {
    born = null;
  }
  return `Identity core: seeded as ${name}${born === null ? "" : ` on day ${String(born)}`} (${id}).`;
}
function unenumerableBlock(src, enumerated, style2) {
  const seen = new Set(enumerated.map((el) => el.id));
  const missing = src.store.list({ band: "identity", archived: false }).filter((id) => !seen.has(id));
  const heading_ = subheading("Identity-band rows I could not read just now", style2);
  if (missing.length === 0) {
    return `${heading_}
${indent(`${style2.warn(NONE)} \u2014 every element in the band read cleanly.`)}`;
  }
  return `${heading_}
${indent(table(missing.map((id) => [id, resolveRef(src.store, id, 48).label])))}`;
}
function list(src, title, elements, style2, showMeter) {
  if (elements.length === 0) {
    return `${subheading(title, style2)}
${indent(`${style2.warn(NONE)} \u2014 this list is empty.`)}`;
  }
  const rows = elements.map((el) => {
    const ref = resolveRef(src.store, el.id, 40);
    const cells = [
      num(el.strength),
      ...showMeter ? [meter(el.strength, 6)] : [],
      el.kind,
      el.band,
      ref.present ? ref.text ?? "" : style2.warn(ref.label),
      el.id,
      `${el.bytes}b`
    ];
    return cells;
  });
  return `${subheading(title, style2)}
${indent(table(rows, { right: [0] }))}`;
}

// src/adapters/dashboard/stories.ts
var PRESSURE_EVENT = "revision.pressure";
var DEFAULT_STORY_LIMIT = 10;
function contestedBeliefs(src) {
  const store = src.store;
  const candidates = new Set;
  for (const row of store.eventLog({ name: PRESSURE_EVENT, order: "desc", limit: 1000 })) {
    if (row.ref !== null)
      candidates.add(row.ref);
  }
  for (const id of store.list()) {
    const row = store.row(id);
    if (row === undefined || isJournal(row))
      continue;
    if (row.pressure > 0)
      candidates.add(id);
  }
  const groups = new Map;
  for (const id of candidates) {
    const chain = [];
    let cursor = id;
    while (cursor !== undefined && !chain.includes(cursor)) {
      chain.push(cursor);
      const r = store.row(cursor);
      cursor = r === undefined ? undefined : r.superseded_by ?? src.schemas.crossedTo(cursor);
    }
    const head = chain[chain.length - 1] ?? id;
    const group = groups.get(head) ?? [];
    group.push({ id, length: chain.length });
    groups.set(head, group);
  }
  return [...groups.entries()].sort((a, b) => a[0] < b[0] ? -1 : 1).map(([head, members]) => {
    const root = [...members].sort((a, b) => b.length - a.length || (a.id < b.id ? -1 : 1))[0];
    return [root?.id ?? head, head];
  });
}
function renderStories(src, opts = {}) {
  const style2 = opts.style ?? PLAIN;
  const limit = opts.limit ?? DEFAULT_STORY_LIMIT;
  const groups = opts.id === undefined ? contestedBeliefs(src) : [[opts.id, opts.id]];
  if (groups.length === 0) {
    return stack(heading("How my beliefs have changed", style2), style2.warn(`${NONE} \u2014 nothing I hold has been argued with. No belief has taken a single credited challenge.`), "That is a real answer, not an empty panel: a store with no contested belief has never had one, and this line is how I say so.");
  }
  const told = groups.slice(0, limit).map(([root]) => oneStory(src, root ?? "", style2));
  const footer = groups.length > limit ? `${plural(groups.length, "contested belief")}; showing ${limit}. Ask for one with \`stories --id <id>\`.` : `${plural(groups.length, "contested belief")}, all shown.`;
  return stack(heading("How my beliefs have changed", style2), ...told, footer);
}
function oneStory(src, rootId, style2) {
  const store = src.store;
  const story = src.schemas.story(rootId);
  const head = resolveRef(store, story.headId);
  const origin = resolveRef(store, rootId, { follow: false });
  const entityId = (() => {
    try {
      return store.readProse(story.headId).meta["entityId"];
    } catch {
      return;
    }
  })();
  const about = typeof entityId === "string" ? resolveRef(store, entityId).label : `${NONE} (no entity named)`;
  const revised = story.headId !== rootId;
  const facts = [
    ["about", about],
    ["it began as", origin.label],
    ["it now says", revised ? head.label : "the same thing \u2014 nothing has revised it"],
    [
      "pressure standing",
      story.pressure === 0 ? revised ? `${NONE} \u2014 the revision reset it; the successor starts clean` : `${NONE} \u2014 the pressure has decayed, or was never credited` : `${num(story.pressure)} against a bar of ${num(story.bar)}` + (story.lastChallengedDay === null ? "" : `, last argued with on day ${story.lastChallengedDay}`)
    ],
    ["strength of the belief now", num(story.strength)]
  ];
  const beats = story.increments.slice().sort((a, b) => a.day - b.day).map((inc) => {
    const challenger = resolveRef(store, inc.challengerId, 52);
    const crossed = inc.pressureAfter >= inc.bar;
    const step = story.lineage.find((l) => l.id === inc.targetId && l.successorId !== null);
    const verdict = crossed ? step === undefined || step.successorId === null ? style2.warn("crossed the bar \u2014 but I find no supersession recorded") : `${style2.bold("REVISED")}, becoming ${resolveRef(store, step.successorId, 52).label}` : "held";
    return [
      `day ${inc.day}`,
      `challenged by ${challenger.label}`,
      `force ${num(inc.force)}`,
      `pressure ${num(inc.pressureAfter)} of ${num(inc.bar)}`,
      verdict
    ];
  });
  const log = beats.length === 0 ? indent(style2.warn(`${NONE} \u2014 this belief carries pressure but I hold no credited challenge for it. Its increments predate the durable log, or were pruned.`)) : indent(table(beats));
  return stack(subheading(`Belief ${rootId}`, style2), indent(table(facts)), `${indent(subheading("Every credited challenge, in the order it landed", style2))}
${log}`);
}

// src/adapters/dashboard/status.ts
function tally(src, day) {
  const store = src.store;
  const out = {
    byKind: new Map,
    byBand: new Map,
    meanStrength: new Map,
    exits: new Map,
    promoted: 0,
    guarded: 0,
    contested: 0,
    everContested: contestedBeliefs(src).length,
    live: 0,
    memories: 0,
    schemas: 0,
    archived: 0,
    journal: 0
  };
  const strengths = new Map;
  for (const id of store.list()) {
    const row = store.row(id);
    if (row === undefined)
      continue;
    if (earlierHandoffOf(row) !== null)
      continue;
    if (row.archived === 1) {
      out.archived += 1;
      const reason = row.archived_reason ?? "no reason recorded";
      out.exits.set(reason, (out.exits.get(reason) ?? 0) + 1);
      continue;
    }
    if (isJournal(row)) {
      out.journal += 1;
      continue;
    }
    out.live += 1;
    if (row.type === "schema")
      out.schemas += 1;
    else
      out.memories += 1;
    out.byKind.set(row.kind, (out.byKind.get(row.kind) ?? 0) + 1);
    if (row.promoted_identity === 1)
      out.promoted += 1;
    if (row.protected === 1)
      out.guarded += 1;
    if (row.pressure > 0)
      out.contested += 1;
    let liveBand = row.band;
    try {
      const physics = store.physicsOf(id);
      liveBand = band(physics, day);
      const list2 = strengths.get(row.kind) ?? [];
      list2.push(strength(physics, day));
      strengths.set(row.kind, list2);
    } catch {}
    out.byBand.set(liveBand, (out.byBand.get(liveBand) ?? 0) + 1);
  }
  for (const [kind, list2] of strengths) {
    out.meanStrength.set(kind, list2.reduce((a, b) => a + b, 0) / Math.max(1, list2.length));
  }
  return out;
}
function renderStatus(src, opts = {}) {
  const style2 = opts.style ?? PLAIN;
  const day = src.store.livedDay();
  const t = tally(src, day);
  const lastActive = src.store.getMeta("lastActiveDate") ?? "";
  const opening = `I have had ${plural(day, "day of use", "days of use")}` + (lastActive === "" ? "" : ` \u2014 the latest ${/^\d{4}-\d{2}-\d{2}$/.test(lastActive) ? stampWords(lastActive.slice(5)) : lastActive}`) + ". " + (t.live + t.archived + t.journal === 0 ? "I am holding nothing yet." : `I am holding ${plural(t.memories, "memory", "memories")}` + (t.schemas === 0 ? "" : `, plus ${plural(t.schemas, "belief or entity", "beliefs and entities")}`) + (t.archived === 0 ? "" : `, and ${t.archived} more sit archived`) + (t.journal === 0 ? "." : `, beside ${plural(t.journal, "journal entry", "journal entries")} that do not decay.`));
  return stack(heading("What I am, right now", style2), opening, kindBlock(t, style2), bandBlock(t, style2), cycleBlock(src, day, style2), symmetryBlock(src, style2), keepBlock(t, style2), briefingBlock(src, style2));
}
function kindBlock(t, style2) {
  const peak = Math.max(1, ...KINDS.map((k) => t.byKind.get(k) ?? 0));
  const rows = countBy(KINDS, t.byKind).map((axis) => {
    if (axis.absent)
      return [axis.axis, "0", style2.warn(NONE), ""];
    const mean = t.meanStrength.get(axis.axis) ?? 0;
    return [axis.axis, String(axis.count), meter(axis.count / peak), `mean strength ${num(mean)}`];
  });
  return `${subheading("By kind \u2014 every kind I know how to hold", style2)}
${indent(table(rows, { right: [1] }))}`;
}
var BAND_GLOSS = {
  episodic: "still an episode; forgettable",
  semantic: "settled into what I know",
  identity: "constitutive, and physics can still move it"
};
function bandBlock(t, style2) {
  const peak = Math.max(1, ...BANDS.map((b) => t.byBand.get(b) ?? 0));
  const rows = countBy(BANDS, t.byBand).map((axis) => axis.absent ? [axis.axis, "0", style2.warn(NONE), ""] : [axis.axis, String(axis.count), meter(axis.count / peak), BAND_GLOSS[axis.axis]]);
  return `${subheading("By band \u2014 how settled each memory is", style2)}
${indent(table(rows, { right: [1] }))}`;
}
function cycleBlock(src, day, style2) {
  const rows = CYCLE_PHASES.map((phase) => {
    const marker = readMarker(src.store, phase);
    if (marker.health === "torn") {
      return [phase, style2.warn("torn marker"), style2.warn(`unreadable value ${marker.raw ?? ""}`)];
    }
    if (marker.day === MARKER_UNSET)
      return [phase, style2.warn(NEVER), ""];
    const age = day - marker.day;
    return [phase, `last finished day ${marker.day}`, age <= 0 ? "today" : `${plural(age, "day")} ago`];
  });
  return `${subheading("My last cycle \u2014 what finished, and when", style2)}
${indent(table(rows))}`;
}
function symmetryBlock(src, style2) {
  const rows = KINDS.map((kind) => {
    let up = 0;
    let down = 0;
    let unexplained = 0;
    for (const row of src.store.eventLog({ name: "band.transition", limit: 1e5 })) {
      if (row.payload === null)
        continue;
      try {
        const p = JSON.parse(row.payload);
        if (p.kind !== kind)
          continue;
        if (p.cause === "recurve")
          continue;
        if (p.direction === "up") {
          up += 1;
          if (p.cause === "unexplained")
            unexplained += 1;
        } else if (p.direction === "down")
          down += 1;
      } catch {
        continue;
      }
    }
    const verdict = symmetryCheck(kind, { up, down, unexplained });
    const counts = `${up}\u2191/${down}\u2193${unexplained > 0 ? `, ${unexplained} unexplained` : ""}`;
    const label = verdict.reason === "never-asked" ? style2.warn(`never-asked (${counts})`) : verdict.reason === "within-expectation" ? `within-expectation (${counts})` : style2.warn(`up-ratchet suspected (${counts})`);
    return [kind, label];
  });
  return `${subheading("Band symmetry \u2014 the up-ratchet tripwire, by reason", style2)}
${indent(table(rows))}`;
}
function keepBlock(t, style2) {
  const named = [
    [PRUNE_ARCHIVE_REASON, "let go at the floor"],
    [MERGE_ARCHIVE_REASON, "merged into a duplicate"],
    [TUNABLES3.FADE_REASON, "faded out of my vocabulary"]
  ];
  const rows = named.map(([reason, gloss]) => {
    const n = t.exits.get(reason) ?? 0;
    return [reason, n === 0 ? style2.warn(NONE) : String(n), gloss];
  });
  for (const [reason, n] of t.exits) {
    if (named.some(([r]) => r === reason))
      continue;
    rows.push([reason, String(n), "recorded by whatever archived it"]);
  }
  const sentence = `${t.promoted === 0 ? "Nothing" : plural(t.promoted, "memory", "memories")} ` + `${t.promoted === 1 || t.promoted === 0 ? "has" : "have"} crossed into identity; ` + `${t.guarded === 0 ? "nothing is" : `${plural(t.guarded, "memory", "memories")} ${t.guarded === 1 ? "is" : "are"}`} protected; ` + `${t.contested === 0 ? "no belief is" : `${plural(t.contested, "belief")} ${t.contested === 1 ? "is" : "are"}`} under challenge right now.`;
  const ever = t.everContested;
  const history = ever === 0 ? "No belief has ever taken a credited challenge." : `${plural(ever, "belief")} ${ever === 1 ? "has" : "have"} been argued with at some point \u2014 \`stories\` tells each one.`;
  const body = [
    sentence,
    history,
    "",
    "Ways out, counted since birth \u2014 never a per-cycle number I do not durably hold:",
    indent(table(rows, { right: [1] }))
  ].join(`
`);
  return `${subheading("What I have kept, and what I let go", style2)}
${indent(body)}`;
}
function briefingBlock(src, style2) {
  const wake = src.self.wake();
  const line = wake.ok ? `I have a briefing composed and waiting: ${plural(wake.bytes, "byte")}.` : style2.warn(`I have no briefing waiting to give (${wake.reason}).`);
  return `${subheading("What I would say on waking", style2)}
${indent(line)}`;
}

// src/adapters/dashboard/source.ts
class ObserverRequired extends Error {
  constructor() {
    super("the dashboard reads only in observer mode \u2014 open the Counterpart with { observer: true }");
    this.name = "ObserverRequired";
  }
}
function sourceOf(counterpart) {
  if (!counterpart.observer || !counterpart.store.observer)
    throw new ObserverRequired;
  return {
    store: counterpart.store,
    schemas: counterpart.schemas,
    self: counterpart.self,
    observer: true
  };
}

// src/adapters/dashboard/web/memo.ts
var MEMOIZED_READS = new Set([
  "row",
  "read",
  "readProse",
  "physicsOf",
  "deniedIds",
  "list",
  "tombstones",
  "livedDay",
  "getMeta",
  "feelingsFor",
  "subjectsOf",
  "tagsOf"
]);
var BODY_TTL_MS = 60000;
var BODY_MAX = 64;
var BODY_MAX_BYTES = 8 * 1024 * 1024;
var IDLE_RELEASE_MS = 60000;
var MEMOS = new WeakMap;
function copyOut(v) {
  return Array.isArray(v) ? v.slice() : v;
}
var MEMOIZED_SELF_READS = new Set(["enumerate"]);
function keyable(args) {
  return args.every((a) => a === undefined || a === null || ["string", "number", "boolean"].includes(typeof a) || typeof a === "object" && Object.values(a).every((v) => typeof v !== "function" && (typeof v !== "object" || v === null)));
}
function memoized(target, tag, names, memo, store) {
  const wrapped = new Map;
  return new Proxy(target, {
    get(t, prop, receiver) {
      if (store !== undefined && prop === "store")
        return store;
      if (store === undefined && prop === "isDenied")
        return (id) => deniedSet(receiver, memo).has(id);
      const member = Reflect.get(t, prop, receiver);
      if (typeof prop !== "string" || !names.has(prop) || typeof member !== "function")
        return member;
      let fn = wrapped.get(prop);
      if (fn === undefined) {
        const original = member;
        fn = function(...args) {
          if (!keyable(args))
            return original.apply(this, args);
          const key = `${tag}${prop}\x00${JSON.stringify(args)}`;
          let kept = memo.reads.get(key);
          if (kept === undefined) {
            memo.counts.reads += 1;
            try {
              kept = { value: original.apply(this, args) };
            } catch (error) {
              if (!isStoreError(error))
                throw error;
              kept = { error };
            }
            memo.reads.set(key, kept);
          }
          if ("error" in kept)
            throw kept.error;
          return copyOut(kept.value);
        };
        wrapped.set(prop, fn);
      }
      return fn;
    }
  });
}
function deniedSet(store, memo) {
  const key = "deniedSet";
  let kept = memo.reads.get(key);
  if (kept === undefined) {
    kept = { value: new Set(store.deniedIds()) };
    memo.reads.set(key, kept);
  }
  return kept.value;
}
function memoSource(src, memo) {
  const store = memoized(src.store, "", MEMOIZED_READS, memo);
  return { ...src, store, self: memoized(src.self, "self.", MEMOIZED_SELF_READS, memo, store) };
}
function versionOf(store) {
  const mark = store.changeMark();
  if (mark === null)
    return null;
  try {
    return `${mark}|${store.today()}`;
  } catch {
    return null;
  }
}
function memoOf(src) {
  let memo = MEMOS.get(src);
  if (memo === undefined) {
    const reads = new Map;
    const counts = { reads: 0, computed: 0, kept: 0 };
    memo = {
      version: null,
      reads,
      bodies: new Map,
      bodyBytes: 0,
      idle: null,
      counts,
      source: memoSource(src, { reads, counts })
    };
    MEMOS.set(src, memo);
  }
  return memo;
}
function freshSource(src) {
  const memo = memoOf(src);
  const version = versionOf(src.store);
  if (version === null || version !== memo.version) {
    clear(memo);
    memo.version = version;
  }
  if (memo.idle !== null)
    clearTimeout(memo.idle);
  const m = memo;
  memo.idle = setTimeout(() => release(m), IDLE_RELEASE_MS);
  memo.idle.unref?.();
  return { source: memo.source, version };
}
function clear(memo) {
  memo.reads.clear();
  memo.bodies.clear();
  memo.bodyBytes = 0;
}
function release(memo) {
  if (memo.idle !== null)
    clearTimeout(memo.idle);
  memo.idle = null;
  clear(memo);
  memo.version = null;
}
function releaseMemo(src) {
  const memo = MEMOS.get(src);
  if (memo !== undefined)
    release(memo);
}
function keptReply(src, version, key, compute, now = Date.now()) {
  const memo = memoOf(src);
  if (version === null || version !== memo.version) {
    memo.counts.computed += 1;
    return compute();
  }
  const kept = memo.bodies.get(key);
  if (kept !== undefined && now - kept.at < BODY_TTL_MS) {
    memo.counts.kept += 1;
    return kept;
  }
  memo.counts.computed += 1;
  const reply = compute();
  if (reply.status === 200 && reply.body.length <= BODY_MAX_BYTES) {
    drop(memo, key);
    while (memo.bodies.size > 0 && (memo.bodies.size >= BODY_MAX || memo.bodyBytes + reply.body.length > BODY_MAX_BYTES)) {
      const oldest = memo.bodies.keys().next().value;
      if (oldest === undefined)
        break;
      drop(memo, oldest);
    }
    memo.bodies.set(key, { status: reply.status, headers: reply.headers, body: reply.body, at: now });
    memo.bodyBytes += reply.body.length;
  }
  return reply;
}
function drop(memo, key) {
  const kept = memo.bodies.get(key);
  if (kept === undefined)
    return;
  memo.bodies.delete(key);
  memo.bodyBytes -= kept.body.length;
}

// src/adapters/dashboard/index.ts
var VIEWS = ["status", "browse", "stories", "identity", "activity"];
class Dashboard {
  counterpart;
  source;
  style;
  width;
  constructor(opts) {
    const dir = chosenDir(opts);
    const timeZone = opts.timeZone ?? (opts.dir === undefined ? undefined : zoneBeside(opts.dir));
    this.counterpart = Counterpart.open({
      dir,
      ...timeZone === undefined ? {} : { timeZone },
      observer: true
    });
    this.source = sourceOf(this.counterpart);
    this.style = opts.colour === true ? style(true) : PLAIN;
    this.width = opts.width ?? DEFAULT_WIDTH;
  }
  static open(opts = {}) {
    return new Dashboard(opts);
  }
  close() {
    releaseMemo(this.source);
    this.counterpart.close();
  }
  get store() {
    return this.counterpart.store;
  }
  get observer() {
    return this.counterpart.observer;
  }
  status(opts = {}) {
    return renderStatus(this.source, { style: this.style, ...opts });
  }
  browse(opts = {}) {
    return renderBrowse(this.source, { style: this.style, ...opts });
  }
  stories(opts = {}) {
    return renderStories(this.source, { style: this.style, ...opts });
  }
  identity(opts = {}) {
    return renderIdentity(this.source, { style: this.style, width: this.width, ...opts });
  }
  activity(opts = {}) {
    return renderActivity(this.source, { style: this.style, ...opts });
  }
  render(view, args = {}) {
    switch (view) {
      case "status":
        return this.status(args);
      case "browse":
        return this.browse(args);
      case "stories":
        return this.stories(args);
      case "identity":
        return this.identity(args);
      case "activity":
        return this.activity(args);
    }
  }
  all(args = {}) {
    return VIEWS.map((v) => this.render(v, args)).join(`


`);
  }
}

// src/adapters/dashboard/web/views/dreams.ts
var DREAM_LIMIT = 12;
var CORE_HISTORY_LIMIT = 8;
var SEEN_WORDS = {
  excerpt: "seen as an excerpt",
  line: "seen only as a line",
  id: "seen only by its id",
  unseen: "not in that night's bundle"
};
function ref(src, id, here = false) {
  if (id === null)
    return null;
  const r = here ? revealHere(src.store, id, 90) : reveal(src.store, id, 90);
  return { id, text: r.text ?? r.label };
}
function detailOf(c) {
  try {
    const v = JSON.parse(c.detail);
    return v !== null && typeof v === "object" && !Array.isArray(v) ? v : {};
  } catch {
    return {};
  }
}
var idList = (v) => Array.isArray(v) ? v.filter((x) => typeof x === "string") : [];
function changeView(src, c) {
  const d = detailOf(c);
  const memories = [];
  const fidelity = d["fidelity"] !== null && typeof d["fidelity"] === "object" ? d["fidelity"] : {};
  const push = (m) => {
    if (m === null || memories.some((x) => x.id === m.id))
      return;
    const f = fidelity[m.id];
    const seen = typeof f === "string" ? SEEN_WORDS[f] : undefined;
    memories.push(seen === undefined ? m : { ...m, seen });
  };
  let said;
  switch (c.action) {
    case "merge": {
      const { from: merged } = d;
      const originals = idList(merged);
      push(ref(src, c.ref));
      for (const f of originals)
        push(ref(src, f, true));
      said = `merged ${originals.length} near-copies into one`;
      break;
    }
    case "link":
      push(ref(src, c.ref));
      push(ref(src, c.ref2));
      said = "linked two memories";
      break;
    case "replayed":
      push(ref(src, c.ref));
      said = d["counted"] === true ? "replayed it (a return: it fades a little more slowly)" : "replayed it";
      break;
    case "gist":
      push(ref(src, c.ref));
      for (const s of idList(d["sources"]))
        push(ref(src, s));
      said = d["fold"] === true ? `folded ${String(idList(d["sources"]).length)} memories into what they add up to (${String(idList(d["faded"]).length)} faded under it)` : "wrote down a pattern, in its own words (dreamed; it starts low)";
      break;
    case "contradiction":
      push(ref(src, c.ref));
      push(ref(src, c.ref2));
      said = "flagged two memories that disagree (not settled \u2014 raised awake)";
      break;
    case "feeling-now":
      push(ref(src, c.ref));
      said = "recorded how an old feeling sits now";
      break;
    case "nominate-core":
      push(ref(src, c.ref));
      said = "nominated it for the core (only a lane promotes)";
      break;
    default:
      push(ref(src, c.ref));
      push(ref(src, c.ref2));
      said = c.action;
  }
  return { seq: c.seq, action: c.action, said, memories, undone: c.undone === 1 };
}
function dreamView(src, row) {
  const changes = src.store.dreamChanges(row.id);
  const counts = {};
  for (const c of changes) {
    if (c.undone !== 0)
      continue;
    const key = c.action === "gist" && detailOf(c)["fold"] === true ? "fold" : c.action;
    counts[key] = (counts[key] ?? 0) + 1;
  }
  return {
    id: row.id,
    date: row.date,
    day: row.day,
    state: row.state,
    title: row.title,
    journal: row.journal,
    counts,
    changes: changes.map((c) => changeView(src, c))
  };
}
function dreamsView(src, limit = DREAM_LIMIT) {
  const shown = src.store.dreams({ limit });
  const total = Math.max(shown.length, src.store.dreamCount());
  return {
    dreams: shown.map((r) => dreamView(src, r)),
    total,
    more: total - shown.length,
    lastDreamed: shown[0] === undefined ? null : shown[0].date ?? `day ${String(shown[0].day)} of use`
  };
}
function historyRow(src, e) {
  const r = reveal(src.store, e.memory_id, 90);
  return {
    id: e.memory_id,
    text: r.text ?? r.label,
    day: e.day,
    lane: e.lane,
    reason: e.reason,
    dream: e.dream_id
  };
}
function coreHistory(src, limit = CORE_HISTORY_LIMIT) {
  const of = (action) => src.store.coreEvents({ action, limit }).map((e) => historyRow(src, e));
  return { promoted: of("promoted"), demoted: of("demoted"), nominated: of("nominated") };
}

// src/adapters/dashboard/web/views/mechanisms.ts
var MECHANISM_PROOFS = MECHANISM_EVIDENCE;
var MECHANISM_DAYS = 7;
var plural2 = (n, says) => `${n} ${n === 1 ? says[0] : says[1]}`;
function nextRunWords(nextInDays) {
  if (nextInDays <= 0)
    return "at the next session's end";
  return `in ${nextInDays} ${nextInDays === 1 ? "day" : "days"} of use`;
}
function returnWords(r) {
  const out = [];
  if (r.awake > 0)
    out.push(`${r.awake} came back in conversation`);
  if (r.dream > 0)
    out.push(`${r.dream} replayed in a dream`);
  return out;
}
var lead = (keys, one, many, week = true) => ({ keys, says: [one, many], week });
var LEADS = {
  salience: [lead(["deposit", "chunk"], "memory scored as it was written", "memories scored as they were written")],
  emotional: [
    lead(["felt"], "memory saved with a feeling", "memories saved with a feeling"),
    lead(["feltRecalled"], "turn brought a memory carrying a feeling to mind", "turns brought memories carrying a feeling to mind"),
    lead(["weighted"], "new memory held higher for its feeling", "new memories held higher for their feeling"),
    lead(["moodMatched"], "memory a matching mood brought closer", "memories a matching mood brought closer")
  ],
  decay: [
    lead(["belowReach"], "memory below reach now", "memories below reach now", false),
    lead(["pruned"], "memory exited (archived)", "memories exited (archived)"),
    lead(["faded"], "memory faded a band", "memories faded a band"),
    lead(["cards"], "unused card faded", "unused cards faded")
  ],
  retrieval: [
    lead(["turns"], "turn brought memories to mind", "turns brought memories to mind"),
    lead(["lookups"], "deliberate look-up", "deliberate look-ups")
  ],
  association: [lead(["reached"], "memory a link brought to mind", "memories links brought to mind"), lead(["links", "replayed"], "link laid", "links laid")],
  prospective: [
    lead(["plain", "quiet"], "reminder came back", "reminders came back"),
    lead(["held"], "dated memory held", "dated memories held", false)
  ],
  consolidation: [
    lead(["awake"], "came back in conversation", "came back in conversation"),
    lead(["promoted"], "memory became core", "memories became core"),
    lead(["merged", "dreamMerged"], "memory merged", "memories merged"),
    lead(["folded"], "fold in a dream", "folds in a dream"),
    lead(["rose"], "memory rose a band", "memories rose a band"),
    lead(["dream"], "replayed in a dream", "replayed in a dream")
  ],
  dreaming: [
    lead(["changes"], "change a dream made", "changes dreams made"),
    lead(["dreams"], "dream", "dreams")
  ],
  reconsolidation: [
    lead(["pressure"], "correction weighed against an old memory", "corrections weighed against old memories"),
    lead(["settled"], "contradiction settled", "contradictions settled")
  ],
  interference: [
    lead(["dreamMerged"], "near-copy merged in a dream", "near-copies merged in a dream"),
    lead(["folded"], "fold in a dream", "folds in a dream"),
    lead(["flagged"], "pair that disagrees flagged", "pairs that disagree flagged"),
    lead(["proposed"], "memory read as the newer state of an older one", "memories read as the newer state of older ones"),
    lead(["faded"], "earlier memory faded under a newer one", "earlier memories faded under newer ones")
  ],
  "episodic-semantic": [lead(["gist"], "pattern dreamed into a memory of its own", "patterns dreamed into memories of their own")],
  schema: [
    lead(["born", "adopted"], "belief formed", "beliefs formed"),
    lead(["support"], "memory filed as support for a belief", "memories filed as support for beliefs"),
    lead(["contrary"], "memory filed against a belief", "memories filed against beliefs"),
    lead(["held"], "belief held", "beliefs held", false)
  ]
};
function leadOf(v, returns) {
  const candidates = LEADS[v.id];
  if (v.build === "not" || candidates === undefined || candidates.length === 0)
    return null;
  const counts = new Map(v.parts.map((p) => [p.key, p.count]));
  if (returns !== undefined) {
    counts.set("awake", returns.awake);
    counts.set("dream", returns.dream);
  }
  if (v.held !== null)
    counts.set("held", v.held);
  const sum = (c) => c.keys.reduce((t, k) => t + (counts.get(k) ?? 0), 0);
  const pick = candidates.find((c) => sum(c) > 0) ?? candidates[0];
  const n = sum(pick);
  return { n, words: (n === 1 ? pick.says[0] : pick.says[1]) + (pick.week ? " this week" : "") };
}
function lightOf(v, returns) {
  const row = MECHANISM_EVIDENCE.find((m) => m.id === v.id);
  const base = {
    id: v.id,
    family: v.family,
    build: v.build,
    nextInDays: v.schedule?.nextInDays ?? null,
    lead: leadOf(v, returns),
    firedToday: v.firedToday
  };
  if (v.build === "not" || row === undefined) {
    return { ...base, status: "grey", evidence: row?.grey ?? "Not built yet.", events: [] };
  }
  const heldLine = row.held === undefined || v.held === null ? "" : ` ${plural2(v.held, row.held.says)}.`;
  if (v.fired) {
    const said = v.parts.filter((p) => p.count > 0).flatMap((p) => p.key === "returns" && returns !== undefined ? returnWords(returns) : [plural2(p.count, p.says)]);
    const todayLine = v.today === null ? "" : ` ${v.today} today.`;
    return {
      ...base,
      status: "green",
      evidence: `${said.join(", ")} in the last ${MECHANISM_DAYS} days of use.${todayLine}${heldLine}`,
      events: v.events
    };
  }
  if (v.starved !== undefined) {
    const said = v.parts.filter((p) => p.count > 0).map((p) => plural2(p.count, p.says));
    const missing = v.parts.find((p) => p.key === v.starved);
    const none = missing === undefined ? "" : `, but no ${missing.says[0]}`;
    return { ...base, status: "amber", evidence: `${said.join(", ")} in the last ${MECHANISM_DAYS} days of use${none}.${heldLine}`, events: v.events };
  }
  if (v.young !== undefined) {
    const said = v.parts.filter((p) => p.count > 0).map((p) => plural2(p.count, p.says));
    const missing = v.parts.find((p) => p.key === v.young);
    const none = missing === undefined ? "" : ` No ${missing.says[0]} yet; that takes a few weeks of use.`;
    return { ...base, status: "waiting", evidence: `${said.join(", ")} in the last ${MECHANISM_DAYS} days of use.${none}${heldLine}`, events: v.events };
  }
  if (row.held !== undefined && v.held === 0) {
    return { ...base, status: "waiting", evidence: row.held.none, events: [] };
  }
  if (v.schedule !== null && v.schedule.onTime && v.schedule.lastRanDay !== null) {
    return {
      ...base,
      status: "waiting",
      evidence: `Ran on schedule on day ${v.schedule.lastRanDay} of use with nothing to change; ` + `next run ${nextRunWords(v.schedule.nextInDays)}.`,
      events: []
    };
  }
  const censusOnly = row.proofs.length === 0 && (v.held ?? 0) > 0;
  const evidence = v.lastFiredDay === null ? censusOnly ? `Built, but quiet for ${MECHANISM_DAYS} days of use.` : `Built, and no record of it firing yet.` : `Built, but quiet for ${MECHANISM_DAYS} days of use (last fired on day ${v.lastFiredDay} of use).`;
  return { ...base, status: "amber", evidence: `${evidence}${heldLine}`, events: [] };
}
function mechanismsView(src) {
  const store = src.store;
  let livedDay = 0;
  try {
    livedDay = store.livedDay();
  } catch {
    livedDay = 0;
  }
  const fromDay = Math.max(0, livedDay - (MECHANISM_DAYS - 1));
  const today = store.today();
  const zone = store.zone();
  const { verdicts, truncated } = mechanismEvidence(store, {
    sinceDay: fromDay,
    today: livedDay,
    isToday: (row) => localDate(row.at, zone) === today
  });
  const r = store.returnCounts({ sinceDay: fromDay });
  const returns = { awake: r.awake, dream: r.dream };
  return { livedDay, fromDay, days: MECHANISM_DAYS, today, mechanisms: verdicts.map((v) => lightOf(v, returns)), truncated };
}

// src/adapters/dashboard/web/views/shared.ts
var FEED_LIMIT = 40;
var LOG_CEILING = 20000;
function census(src, opts = {}) {
  const store = src.store;
  const day = store.livedDay();
  const filter = opts.includeArchived === true ? {} : { archived: false };
  const out = [];
  const denied = new Set(store.deniedIds());
  for (const id of store.list(filter)) {
    const row = store.row(id);
    if (row === undefined)
      continue;
    if (row.archived !== 1 && denied.has(id))
      continue;
    if (isJournal(row))
      continue;
    if (earlierHandoffOf(row) !== null)
      continue;
    try {
      const physics = store.physicsOf(id);
      const doc = store.readProse(id);
      const g = gistOfDoc(doc, 96);
      const live = band(physics, day);
      out.push({
        id,
        text: g.text,
        kind: row.kind,
        band: live,
        recordedBand: row.band,
        strength: strength(physics, day),
        salience: sal(physics.salience),
        uses: physics.uses,
        bornDay: physics.birthDay,
        lastUsedDay: physics.lastUsedDay,
        ageDays: Math.max(0, day - physics.birthDay),
        protected: physics.protected === true,
        promoted: physics.promotedIdentity === true,
        pressure: physics.pressure,
        archived: row.archived === 1 ? row.archived_reason ?? "archived" : null,
        schema: row.type === "schema",
        unreadable: false
      });
    } catch {
      out.push({
        id,
        text: reveal(store, id, 96).label,
        kind: row.kind,
        band: row.band,
        recordedBand: row.band,
        strength: 0,
        salience: 0,
        uses: 0,
        bornDay: 0,
        lastUsedDay: 0,
        ageDays: 0,
        protected: row.protected === 1,
        promoted: row.promoted_identity === 1,
        pressure: row.pressure,
        archived: row.archived === 1 ? row.archived_reason ?? "archived" : null,
        schema: row.type === "schema",
        unreadable: true
      });
    }
  }
  out.sort((a, b) => b.strength - a.strength || (a.id < b.id ? -1 : 1));
  return out;
}
function countMap(rows, key) {
  const m = new Map;
  for (const r of rows) {
    const v = r[key];
    m.set(v, (m.get(v) ?? 0) + 1);
  }
  return m;
}
function absenceFor(count, everAsked) {
  if (count > 0)
    return null;
  return everAsked ? NONE : NEVER;
}
function memoriesHeld(src) {
  const denied = new Set(src.store.deniedIds());
  let n = 0;
  for (const id of src.store.list({ type: "memory", archived: false }))
    if (!denied.has(id))
      n += 1;
  return n;
}
function eventCountsByName(src) {
  return new Map(src.store.eventCountsAllTime().map((c) => [c.name, c.count]));
}

// src/adapters/dashboard/web/views/mechanism-panel.ts
var PANEL_ACTIVITY = 4;
var PICTURE_ROWS = 5;
var ACTIVITY_LOOKBACK = 200;
var FADE_AHEAD = 60;
var FADE_BEHIND = 60;
function said(src, id, width = 72) {
  const r = reveal(src.store, id, width);
  return { id, text: r.text ?? r.label };
}
function saidLine(m) {
  return { id: m.id, text: m.text };
}
function mergeRepeats(lines) {
  const out = [];
  for (const line of lines) {
    const last = out[out.length - 1];
    if (last !== undefined && last.text === line.text && last.name === line.name) {
      last.repeats += 1;
      last.fromDay = Math.min(last.fromDay, line.day);
    } else
      out.push({ ...line, repeats: 1, fromDay: line.day });
  }
  return out;
}
function mechanismPanel(src, id) {
  const store = src.store;
  const livedDay = store.livedDay();
  const proof = MECHANISM_PROOFS.find((m) => m.id === id);
  if (proof === undefined)
    return { id, found: false, built: false, livedDay, activity: [], picture: null };
  if (proof.build === "not")
    return { id, found: true, built: false, livedDay, activity: [], picture: null };
  return { id, found: true, built: true, livedDay, activity: mechanismActivity(src, id), picture: pictureOf(src, id, livedDay) };
}
function mechanismActivity(src, id) {
  return feltScope(src.store, () => activityOf(src, id));
}
function activityOf(src, id) {
  const store = src.store;
  const proof = MECHANISM_PROOFS.find((m) => m.id === id);
  if (proof === undefined || proof.build === "not")
    return [];
  const backing = [];
  for (const p of proof.proofs) {
    const rows = store.eventLog({ name: p.event, order: "desc", limit: ACTIVITY_LOOKBACK });
    if (p.reads !== undefined)
      primeFelt(store, rows);
    for (const row of rows) {
      if (counted(p, row, store) > 0)
        backing.push(row);
    }
  }
  const seen = new Set;
  const ordered = backing.sort((a, b) => b.seq - a.seq).filter((r) => seen.has(r.seq) ? false : (seen.add(r.seq), true));
  const lines = [];
  let groups = 0;
  let lastText = null;
  for (const row of ordered) {
    const line = narrateForPanel(id, store, row);
    if (line.text !== lastText) {
      groups += 1;
      lastText = line.text;
      if (groups > PANEL_ACTIVITY)
        break;
    }
    lines.push(line);
  }
  return mergeRepeats(lines).slice(0, PANEL_ACTIVITY);
}
function pictureOf(src, id, day) {
  switch (id) {
    case "decay":
      return decayPicture(src, day);
    case "retrieval":
      return retrievalPicture(src, day);
    case "consolidation":
      return consolidationPicture(src, day);
    case "salience":
      return saliencePicture(src, day);
    case "emotional":
      return emotionalPicture(src);
    case "association":
      return associationPicture(src);
    case "prospective":
      return prospectivePicture(src, day);
    case "dreaming":
      return dreamingPicture(src);
    case "episodic-semantic":
      return gistPicture(src);
    case "reconsolidation":
      return reconsolidationPicture(src);
    case "interference":
      return interferencePicture(src);
    case "schema":
      return schemaPicture(src);
    default:
      return null;
  }
}
var windowStart = (day) => Math.max(0, day - (MECHANISM_DAYS - 1));
function standingDreams(src) {
  return src.store.dreams({ limit: 20 }).filter((d) => d.state !== "undone");
}
function decayPicture(src, day) {
  const store = src.store;
  const fading = census(src).filter((m) => !m.schema && !m.promoted && !m.unreadable);
  const picks = [];
  if (fading.length <= 4)
    picks.push(...fading);
  else {
    for (const q of [0, 0.35, 0.7, 1]) {
      const m = fading[Math.round(q * (fading.length - 1))];
      if (m !== undefined && !picks.includes(m))
        picks.push(m);
    }
  }
  const to = day + FADE_AHEAD;
  let from = day;
  const curves = picks.map((m) => {
    const physics = store.physicsOf(m.id);
    const curve = fadeCurve(physics, day);
    from = Math.min(from, curve.from);
    return { ...saidLine(m), kind: m.kind, band: m.band, lastUsedDay: physics.lastUsedDay, now: round(m.strength), points: curve.points, archiveDay: curve.archiveDay };
  });
  return {
    kind: "decay",
    day,
    from,
    to,
    semanticFloor: TUNABLES.THETA_SEM,
    archiveLine: TUNABLES.PHI_PRUNE,
    curves
  };
}
function idsOf(v) {
  if (!Array.isArray(v))
    return [];
  const out = [];
  for (const item of v) {
    if (typeof item === "string")
      out.push(item);
    else if (item !== null && typeof item === "object" && typeof item.id === "string") {
      out.push(item.id);
    }
  }
  return out;
}
function retrievalPicture(src, day) {
  const store = src.store;
  const turns = [];
  for (const row of store.eventLog({ name: "recall.decision", order: "desc", limit: ACTIVITY_LOOKBACK })) {
    const p = payloadOf(row);
    const surfaced = idsOf(p["surfaced"]);
    const footnotes = idsOf(p["footnotes"]);
    if (surfaced.length + footnotes.length === 0)
      continue;
    const memories = [
      ...surfaced.map((id) => ({ id, said: true })),
      ...footnotes.map((id) => ({ id, said: false }))
    ].slice(0, 6).map(({ id, said: aloud }) => ({ ...said(src, id, 64), said: aloud, usedSince: usedSince(src, id, row.day) }));
    const turn = typeof p["turn"] === "number" ? p["turn"] : 0;
    turns.push({ seq: row.seq, day: row.day, turn, memories });
    if (turns.length >= 3)
      break;
  }
  return { kind: "retrieval", turns, use: recallUse(src, day) };
}
function usedSince(src, id, day) {
  try {
    const physics = src.store.physicsOf(id);
    return physics.lastUsedDay >= day && physics.lastUsedDay > physics.birthDay;
  } catch {
    return false;
  }
}
function recallUse(src, day, span = MECHANISM_DAYS) {
  const from = Math.max(0, day - (span - 1));
  const byDay = new Map;
  for (const row of src.store.eventLog({ name: "recall.decision", sinceDay: from, order: "desc", limit: LOG_CEILING })) {
    const p = payloadOf(row);
    let seen = byDay.get(row.day);
    if (seen === undefined) {
      seen = new Map;
      byDay.set(row.day, seen);
    }
    for (const id of idsOf(p["surfaced"]))
      seen.set(id, true);
    for (const id of idsOf(p["footnotes"]))
      if (!seen.has(id))
        seen.set(id, false);
  }
  const tally2 = { brought: 0, used: 0 };
  const saidT = { brought: 0, used: 0 };
  const footT = { brought: 0, used: 0 };
  const perDay = [];
  for (let d = from;d <= day; d++) {
    const seen = byDay.get(d);
    let brought = 0;
    let used = 0;
    for (const [id, aloud] of seen ?? []) {
      const u = usedSince(src, id, d);
      brought += 1;
      if (u)
        used += 1;
      const t = aloud ? saidT : footT;
      t.brought += 1;
      if (u)
        t.used += 1;
    }
    tally2.brought += brought;
    tally2.used += used;
    perDay.push({ day: d, brought, used });
  }
  return { ...tally2, days: day - from + 1, said: saidT, footnote: footT, perDay };
}
function consolidationPicture(src, day) {
  const store = src.store;
  const since = windowStart(day);
  const counts = store.returnCounts({ sinceDay: since });
  const awake = [];
  const dream = [];
  for (const id of store.list({ archived: false })) {
    const row = store.row(id);
    if (row === undefined || isJournal(row))
      continue;
    const woke = row.last_return_day !== null && row.last_return_day >= since;
    const dreamt = row.last_dream_day !== null && row.last_dream_day >= since;
    if (!woke && !dreamt)
      continue;
    const rets = store.returnsOf(id).filter((r) => r.day >= since);
    for (const [source2, into] of [["awake", awake], ["dream", dream]]) {
      const mine = rets.filter((r) => r.source === source2);
      if (mine.length > 0)
        into.push({ id, day: Math.max(...mine.map((r) => r.day)), times: mine.length });
    }
  }
  const merged = new Map;
  const addMerge = (id, at) => {
    const cur = merged.get(id);
    merged.set(id, { day: Math.max(cur?.day ?? at, at), times: (cur?.times ?? 0) + 1 });
  };
  let merges = 0;
  for (const row of store.eventLog({ name: "memory.merged", sinceDay: since, order: "desc", limit: LOG_CEILING })) {
    const kept = payloadOf(row)["originalId"];
    merges += 1;
    if (typeof kept === "string")
      addMerge(kept, row.day);
  }
  for (const d of standingDreams(src).filter((x) => x.day >= since)) {
    for (const c of store.dreamChanges(d.id)) {
      if (c.action !== "merge" || c.undone !== 0)
        continue;
      merges += 1;
      if (c.ref !== null)
        addMerge(c.ref, d.day);
    }
  }
  const newest = (a, b) => b.day - a.day || b.times - a.times || (a.id < b.id ? -1 : 1);
  const groups = [
    awake.sort(newest).map((r) => ({ ...r, how: "awake" })),
    [...merged.entries()].map(([id, m]) => ({ id, ...m })).sort(newest).map((r) => ({ ...r, how: "merged" })),
    dream.sort(newest).map((r) => ({ ...r, how: "dream" }))
  ];
  const seen = new Set;
  const picked = [];
  const take = (g, most) => {
    for (const r of g) {
      if (picked.length >= PICTURE_ROWS || most <= 0)
        return;
      if (seen.has(r.id))
        continue;
      seen.add(r.id);
      picked.push(r);
      most -= 1;
    }
  };
  take(groups[0], 3);
  take(groups[1], 1);
  take(groups[2], 1);
  for (const g of groups)
    take(g, PICTURE_ROWS);
  const order = { awake: 0, merged: 1, dream: 2 };
  const memories = picked.sort((a, b) => order[a.how] - order[b.how]).map((r) => ({ ...said(src, r.id), how: r.how, day: r.day, times: r.times }));
  return {
    kind: "consolidation",
    returns: { awake: counts.awake, dream: counts.dream, days: MECHANISM_DAYS },
    merges,
    memories
  };
}
function emotionalPicture(src) {
  const store = src.store;
  const out = [];
  const newestFirst = census(src).filter((m) => !m.schema && !m.unreadable).sort((a, b) => b.bornDay - a.bornDay || (a.id < b.id ? 1 : -1));
  for (const m of newestFirst) {
    const row = store.row(m.id);
    if (row === undefined)
      continue;
    const feelings = feelingsShown(store, m.id);
    if (!(row.emotional > 0 || feelings.some((f) => f.strength > 0)))
      continue;
    out.push({
      ...saidLine(m),
      bornDay: m.bornDay,
      emotional: round(row.emotional),
      feelings: [...feelings].sort((a, b) => b.strength - a.strength).slice(0, 2)
    });
    if (out.length >= PICTURE_ROWS)
      break;
  }
  return { kind: "emotional", memories: out };
}
function prospectivePicture(src, day) {
  const store = src.store;
  const since = windowStart(day);
  const rows = [
    ...store.eventLog({ name: "prospective.plain", sinceDay: since, order: "desc", limit: 200 }).map((r) => ({ r, plain: true })),
    ...store.eventLog({ name: "prospective.fire", sinceDay: since, order: "desc", limit: 200 }).map((r) => ({ r, plain: false }))
  ].sort((a, b) => b.r.seq - a.r.seq);
  const seen = new Set;
  const came = [];
  for (const { r, plain } of rows) {
    if (r.ref === null || seen.has(r.ref))
      continue;
    seen.add(r.ref);
    came.push({ ...said(src, r.ref), day: r.day, plain });
    if (came.length >= PICTURE_ROWS)
      break;
  }
  const today = store.getMeta("lastActiveDate");
  const from = typeof today === "string" && /^\d{4}-\d{2}-\d{2}$/.test(today) ? today : "0001-01-01";
  for (const { r } of rows)
    if (r.ref !== null)
      seen.add(r.ref);
  const repeating = new Map;
  for (const r of store.recurringMemories()) {
    const closed = new Set(store.prospectiveFor(r.id).filter((p) => p.state === "suppressed").map((p) => p.window_key));
    let next = occurrenceOnOrAfter(r.eventDate, r.recurring, from);
    for (let steps = 0;next !== null && closed.has(`d:${next.date}`) && steps < 64; steps++)
      next = occurrenceOnOrAfter(r.eventDate, r.recurring, addDays(next.date, 1));
    if (next !== null)
      repeating.set(r.id, { date: next.date, repeats: readableRecurrence(r.eventDate, r.recurring) });
  }
  const ahead = [
    ...store.datedMemories(from, "9999-12-31").filter((d) => !repeating.has(d.id)).map((d) => ({ id: d.id, date: d.eventDate })),
    ...[...repeating].map(([id, r]) => ({ id, ...r }))
  ].filter((d) => !seen.has(d.id)).sort((a, b) => compareCalendarDates(a.date, b.date) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  const waiting = ahead.slice(0, Math.max(0, PICTURE_ROWS - came.length)).map((d) => ({ ...said(src, d.id), date: d.date, ...d.repeats === undefined || d.repeats === "" ? {} : { repeats: d.repeats } }));
  return { kind: "prospective", came, waiting, counts: { came: seen.size, waiting: ahead.length } };
}
var DREAM_DID = {
  merge: "merged near-copies into this",
  link: "linked it to another",
  replayed: "replayed it",
  gist: "wrote this pattern",
  contradiction: "flagged a disagreement",
  "feeling-now": "said how the feeling sits now",
  "nominate-core": "suggested it for the core"
};
function dreamingPicture(src) {
  const store = src.store;
  const last = standingDreams(src)[0];
  if (last === undefined)
    return { kind: "dreaming", dream: null, memories: [] };
  const changes = store.dreamChanges(last.id).filter((c) => c.undone === 0);
  const seen = new Set;
  const memories = [];
  for (const c of changes) {
    if (c.ref === null || seen.has(c.ref))
      continue;
    seen.add(c.ref);
    memories.push({ ...said(src, c.ref), did: DREAM_DID[c.action] ?? c.action });
    if (memories.length >= PICTURE_ROWS)
      break;
  }
  return {
    kind: "dreaming",
    dream: { id: last.id, date: last.date, day: last.day, title: last.title, changes: changes.length },
    memories
  };
}
function gistPicture(src) {
  const gists = [];
  for (const d of standingDreams(src)) {
    for (const c of src.store.dreamChanges(d.id)) {
      if (c.action !== "gist" || c.undone !== 0 || c.ref === null)
        continue;
      gists.push({ ...said(src, c.ref), day: d.day, date: d.date });
      if (gists.length >= PICTURE_ROWS)
        return { kind: "episodic-semantic", gists };
    }
  }
  return { kind: "episodic-semantic", gists };
}
function saliencePicture(src, day) {
  const since = windowStart(day);
  const written = census(src).filter((m) => !m.schema && !m.unreadable && m.bornDay >= since);
  const memories = written.sort((a, b) => b.salience - a.salience || b.bornDay - a.bornDay || (a.id < b.id ? -1 : 1)).slice(0, PICTURE_ROWS).map((m) => ({ ...saidLine(m), salience: round(m.salience), bornDay: m.bornDay, memKind: m.kind }));
  return { kind: "salience", memories, written: written.length, days: MECHANISM_DAYS };
}
function associationPicture(src) {
  const store = src.store;
  const weight = new Map;
  let links = 0;
  for (const id of store.list({ archived: false })) {
    const row = store.row(id);
    if (row === undefined || isJournal(row))
      continue;
    for (const edge of store.edgesFrom(id)) {
      links += 1;
      for (const end of [id, edge.dst]) {
        const cur = weight.get(end) ?? { w: 0, d: 0 };
        cur.w += edge.weight;
        cur.d += 1;
        weight.set(end, cur);
      }
    }
  }
  const hubs = [...weight.entries()].sort((a, b) => b[1].w - a[1].w || (a[0] < b[0] ? -1 : 1)).slice(0, PICTURE_ROWS).map(([id, v]) => ({ ...said(src, id), weight: round(v.w), degree: v.d }));
  return { kind: "association", hubs, links };
}
function interferencePicture(src) {
  const pairs = src.store.contradictions({ limit: PICTURE_ROWS * 4 }).filter((p) => p.state !== "withdrawn" && p.via === null).slice(0, Math.max(1, Math.floor(PICTURE_ROWS / 2))).map((p) => ({
    id: p.id,
    day: p.settled_day ?? p.flagged_day,
    state: p.state,
    how: p.how,
    older: said(src, p.a),
    newer: said(src, p.b)
  }));
  return { kind: "interference", pairs };
}
function reconsolidationPicture(src) {
  const store = src.store;
  const revisions = store.eventLog({ name: "revision.pressure", order: "desc", limit: PICTURE_ROWS }).map((row) => {
    const p = payloadOf(row);
    const targetId = typeof p["targetId"] === "string" ? p["targetId"] : row.ref ?? "";
    const challengerId = typeof p["challengerId"] === "string" ? p["challengerId"] : "";
    const here = revealHere(store, targetId, 72);
    const pressure = typeof p["pressureAfter"] === "number" ? p["pressureAfter"] : 0;
    const bar = typeof p["bar"] === "number" ? p["bar"] : 0;
    return {
      seq: row.seq,
      day: row.day,
      target: { id: targetId, text: here.text ?? here.label },
      challenger: said(src, challengerId),
      pressure: round(pressure),
      bar: round(bar),
      crossed: bar > 0 && pressure >= bar
    };
  });
  return { kind: "reconsolidation", revisions };
}
function schemaPicture(src) {
  const store = src.store;
  if (!store.hasColumn("memories", "birth_route"))
    return { kind: "schema", beliefs: [] };
  const born = [];
  for (const id of store.list({ type: "schema", archived: false })) {
    const row = store.row(id);
    if (row === undefined || row.birth_route === null || row.birth_route === undefined || row.birth_route === "migrated")
      continue;
    born.push({ id, day: row.birth_day ?? 0, at: row.created_at ?? 0, route: row.birth_route });
  }
  born.sort((a, b) => b.day - a.day || b.at - a.at || (a.id < b.id ? -1 : 1));
  const beliefs = born.slice(0, PICTURE_ROWS).map((b) => {
    const filed = store.supportOf(b.id);
    return {
      ...said(src, b.id),
      day: b.day,
      route: b.route,
      support: filed.filter((r) => r.stance === "support").length,
      against: filed.filter((r) => r.stance === "contrary").length
    };
  });
  return { kind: "schema", beliefs };
}
function fadeCurve(physics, day) {
  const from = Math.max(physics.lastUsedDay, day - FADE_BEHIND);
  const to = day + FADE_AHEAD;
  const points = [];
  let archiveDay = null;
  for (let d = from;d <= to; d++) {
    const s = strength(physics, d);
    points.push([d, round(s)]);
    if (archiveDay === null && d > day && s < TUNABLES.PHI_PRUNE)
      archiveDay = d;
  }
  return { from, to, points, archiveDay };
}
function letGoDay(physics, day, horizon, recurring = false, curveSince = null) {
  if (strength(physics, day + horizon) >= TUNABLES.PHI_PRUNE)
    return null;
  for (let d = day;d <= day + horizon; d++) {
    if (pruneVerdict(physics, d, { inLiveRevisionChain: false, recurring, curveSince }).prune)
      return d;
  }
  return null;
}
function putAwayDay(physics, day, curveSince = null) {
  const under = floorDay(physics);
  if (under === null)
    return null;
  const at = Math.max(under, curveSince ?? Number.NEGATIVE_INFINITY) + TUNABLES.D_FLOOR_DAYS;
  return Math.max(at, day);
}
function round(x) {
  return Number.isFinite(x) ? Math.round(x * 1000) / 1000 : 0;
}

// src/adapters/dashboard/web/views/meta.ts
function lastActive(raw) {
  return raw === undefined || raw.trim().length === 0 ? null : raw;
}
function metaView(src) {
  const store = src.store;
  const rows = store.list().length;
  return {
    dir: store.dir,
    day: store.livedDay(),
    lastActive: lastActive(store.getMeta("lastActiveDate")),
    observer: true,
    retentionDays: store.retentionDays,
    empty: rows === 0,
    rows,
    lastSeq: store.eventLog({ order: "desc", limit: 1 })[0]?.seq ?? 0,
    generatedAt: Date.now()
  };
}

// src/adapters/dashboard/web/ask-voice.ts
function displayName(name) {
  if (typeof name !== "string")
    return null;
  const trimmed = name.trim().replace(/\s+/g, " ");
  if (trimmed.length === 0)
    return null;
  return trimmed.replace(/(^|[\s-])(\p{Ll})/gu, (_m, sep, ch) => sep + ch.toUpperCase());
}
function wordSet(words) {
  return new Set(words.split(/\s+/).filter((w) => w.length > 0));
}
var AUX = wordSet(`
  do does did have has had can could will would should shall might may must don't doesn't
  didn't haven't hasn't hadn't can't cannot couldn't won't wouldn't shouldn't mightn't mustn't
  are were aren't weren't
`);
var PREP = wordSet(`
  about to for with of from at on in by like than without toward towards around into onto upon
  between among against behind near beside besides beyond past through under over within via
  regarding concerning
`);
var OBJECT_VERBS = wordSet(`
  tell tells told ask asks asked remind reminds reminded help helps helped make makes made let
  lets show shows showed shown give gives gave given teach teaches taught thank thanks thanked
  call calls called send sends sent bring brings brought need needs needed want wants wanted
  trust trusts trusted love loves loved likes liked hate hates hated see sees saw seen hear
  hears heard meet meets met know knows knew understand understands understood bother bothers
  bothered surprise surprises surprised annoy annoys annoyed hurt hurts get gets got keep
  keeps kept pay pays paid trained built named warn warned promise promised
`);
var CLAUSE = wordSet(`
  what who when where why how which whether if that and but or so because since until while
  before after once unless though although as whenever wherever whatever whoever then
`);
var AFTER_SUBJECT = wordSet(`
  am are were was aren't weren't wasn't have has had haven't do don't did didn't does can
  can't could couldn't will won't would wouldn't should shouldn't might may must said say says
  know knew think thought remember remembered recall recalled learn learned learnt like liked
  want wanted feel felt mean meant believe believed notice noticed write wrote written find
  found see saw hear heard need needed get got tell told ask asked decide decided keep kept
  forget forgot understand understood prefer preferred love loved hate hated care cared wish
  wished hope hoped guess guessed make made seem seemed noted stored saved ever never just
  still also really actually already even always usually often sometimes first last once
`);
var LITERAL_CHUNK = /(?:^|[^\p{L}\p{N}])(?:mem|epi|sch)_|[/\\@=<>{}[\]#|~^*$%_]|:\/\/|[\p{L}\p{N}][.:][\p{L}\p{N}]/u;
var SPACE = /\s/u;
var CLOSE_AFTER = /[\s.,!?;:)\]}"\u201D]/u;
var OPEN_BEFORE = /[\s([{]/u;
function literalMask(s) {
  const mask = new Array(s.length).fill(false);
  const mark = (from, to) => {
    for (let k = from;k < to; k++)
      mask[k] = true;
  };
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    let end = -1;
    if (c === '"' || c === "`") {
      const close = s.indexOf(c, i + 1);
      end = close === -1 ? s.length : close + 1;
    } else if (c === "\u201C") {
      const close = s.indexOf("\u201D", i + 1);
      end = close === -1 ? s.length : close + 1;
    } else if ((c === "'" || c === "\u2018") && (i === 0 || OPEN_BEFORE.test(s[i - 1])) && i + 1 < s.length && !SPACE.test(s[i + 1])) {
      for (let j = i + 1;j < s.length; j++) {
        const d = s[j];
        if ((d === "'" || d === "\u2019") && !SPACE.test(s[j - 1]) && (j + 1 === s.length || CLOSE_AFTER.test(s[j + 1]))) {
          end = j + 1;
          break;
        }
      }
    }
    if (end > i) {
      mark(i, end);
      i = end;
    } else {
      i++;
    }
  }
  for (const m of s.matchAll(/\S+/gu)) {
    const start = m.index ?? 0;
    const chunk = m[0].replace(/[.,!?;:)\]}"'\u2019\u201D]+$/u, "");
    if (LITERAL_CHUNK.test(chunk))
      mark(start, start + m[0].length);
  }
  return mask;
}
var WORD = /[\p{L}\p{N}_]+(?:['\u2019-][\p{L}\p{N}_]+)*/gu;
function words(s, mask) {
  const out = [];
  for (const m of s.matchAll(WORD)) {
    const start = m.index ?? 0;
    const end = start + m[0].length;
    let literal = false;
    for (let k = start;k < end; k++)
      if (mask[k] === true)
        literal = true;
    out.push({
      start,
      end,
      raw: m[0],
      key: m[0].toLowerCase().replace(/\u2019/g, "'"),
      literal,
      prev: null,
      next: null,
      sentenceStart: false
    });
  }
  for (let w = 0;w < out.length; w++) {
    const cur = out[w];
    const before = w === 0 ? null : out[w - 1];
    const gapBefore = before === null ? s.slice(0, cur.start) : s.slice(before.end, cur.start);
    cur.sentenceStart = before === null || /[.!?\n]/.test(gapBefore);
    if (before !== null && !before.literal && /^[ \t]+$/.test(gapBefore) && !maskedIn(mask, before.end, cur.start)) {
      cur.prev = before.key;
      before.next = cur.literal ? null : cur.key;
    }
  }
  return out;
}
function maskedIn(mask, from, to) {
  for (let k = from;k < to; k++)
    if (mask[k] === true)
      return true;
  return false;
}
function youRole(w) {
  if (w.prev !== null && AUX.has(w.prev))
    return "subject";
  if (w.prev !== null && (PREP.has(w.prev) || OBJECT_VERBS.has(w.prev)))
    return "object";
  if (w.prev !== null && w.next === null)
    return "object";
  if (w.prev === null || CLAUSE.has(w.prev))
    return "subject";
  if (w.next !== null && AFTER_SUBJECT.has(w.next))
    return "subject";
  return "object";
}
var BE_AFTER_YOU = { are: "am", were: "was", "aren't": "am not", "weren't": "wasn't" };
var BE_BEFORE_YOU = { are: "am", were: "was", "aren't": "aren't", "weren't": "wasn't" };
function toMyVoice(question, ownerName) {
  const name = displayName(ownerName);
  const mask = literalMask(question);
  const list2 = words(question, mask);
  const owner = (key) => {
    if (name !== null) {
      const n = (t2) => ({ text: t2, fixedCase: true });
      switch (key) {
        case "i":
        case "me":
        case "myself":
          return n(name);
        case "my":
        case "mine":
          return n(`${name}'s`);
        case "i'm":
          return n(`${name} is`);
        case "i've":
          return n(`${name} has`);
        case "i'll":
          return n(`${name} will`);
        case "i'd":
          return n(`${name}'d`);
        default:
          return null;
      }
    }
    const SWAP = {
      i: "you",
      me: "you",
      myself: "yourself",
      my: "your",
      mine: "yours",
      "i'm": "you're",
      "i've": "you've",
      "i'll": "you'll",
      "i'd": "you'd"
    };
    const t = SWAP[key];
    return t === undefined ? null : { text: t, fixedCase: false };
  };
  const replace = (w) => {
    const k = w.key;
    if (k === "am" || k === "was" || k === "wasn't" || k in BE_AFTER_YOU) {
      if (w.prev === "you" && k in BE_AFTER_YOU)
        return { text: BE_AFTER_YOU[k], fixedCase: false };
      if (w.prev === "i") {
        if (name !== null)
          return k === "am" ? { text: "is", fixedCase: false } : null;
        const T = { am: "are", was: "were", "wasn't": "weren't" };
        return T[k] === undefined ? null : { text: T[k], fixedCase: false };
      }
      if (w.next === "you" && k in BE_BEFORE_YOU)
        return { text: BE_BEFORE_YOU[k], fixedCase: false };
      if (w.next === "i") {
        if (name !== null) {
          const T2 = { am: "is", "aren't": "isn't" };
          return T2[k] === undefined ? null : { text: T2[k], fixedCase: false };
        }
        const T = { am: "are", was: "were", "wasn't": "weren't" };
        return T[k] === undefined ? null : { text: T[k], fixedCase: false };
      }
      return null;
    }
    switch (k) {
      case "you":
        return { text: youRole(w) === "subject" ? "I" : "me", fixedCase: youRole(w) === "subject" };
      case "you're":
        return { text: "I'm", fixedCase: true };
      case "you've":
        return { text: "I've", fixedCase: true };
      case "you'd":
        return { text: "I'd", fixedCase: true };
      case "you'll":
        return { text: "I'll", fixedCase: true };
      case "yourself":
        return { text: "myself", fixedCase: false };
      case "yours":
        return { text: "mine", fixedCase: false };
      case "your":
        return { text: "my", fixedCase: false };
      default:
        return owner(k);
    }
  };
  let out = "";
  let at = 0;
  for (const w of list2) {
    if (w.literal)
      continue;
    const r = replace(w);
    if (r === null)
      continue;
    out += question.slice(at, w.start) + cased(w, r);
    at = w.end;
  }
  out += question.slice(at);
  return { text: out, changed: out !== question };
}
function cased(w, r) {
  const raw = w.raw;
  const text = raw.includes("\u2019") ? r.text.replace(/'/g, "\u2019") : r.text;
  const upper = raw.length > 1 && raw === raw.toUpperCase() && raw !== raw.toLowerCase();
  if (upper && w.key !== "i")
    return text.toUpperCase();
  const first = raw.charAt(0);
  const wasCapital = first !== first.toLowerCase();
  const isOwnerI = w.key === "i" || w.key.startsWith("i'");
  const capital = wasCapital && (!isOwnerI || w.sentenceStart);
  if (capital)
    return text.charAt(0).toUpperCase() + text.slice(1);
  if (r.fixedCase)
    return text;
  return text.charAt(0).toLowerCase() + text.slice(1);
}

// src/adapters/dashboard/web/views/archive-words.ts
function groupOf(reason) {
  const group = LEAVING[reason];
  if (group === undefined)
    throw new Error(`archive-words: "${reason}" has no group in core/leaving.ts`);
  return group;
}
var CORRECTION_ERASED = "corrected \u2014 the correction was erased; this one stays readable";
var ARCHIVE_WORDS = [
  { reason: "handoff-cleared", many: "old handoff notes cleared", one: "old handoff note cleared", group: groupOf("handoff-cleared") },
  { reason: "handoff-duplicate", many: "duplicate handoff notes retired", one: "a repeated handoff note, cleared", group: groupOf("handoff-duplicate") },
  { reason: TUNABLES3.REVISED_REASON, many: "revised", one: "revised \u2014 a newer version replaced it", group: groupOf(TUNABLES3.REVISED_REASON) },
  { reason: TUNABLES3.REPLACED_REASON, many: "replaced by a correction", one: "replaced by a correction", group: groupOf(TUNABLES3.REPLACED_REASON) },
  { reason: CORRECTED_REASON, many: "corrected by a newer memory", one: "corrected \u2014 a newer memory holds; this one stays readable", group: groupOf(CORRECTED_REASON) },
  { reason: PRESSURE_UNDONE_REASON, many: "core changes undone", one: "a core change that was undone \u2014 the earlier one stands again", group: groupOf(PRESSURE_UNDONE_REASON) },
  { reason: "supersede", many: "replaced by a newer version", one: "replaced by a newer version", group: groupOf("supersede") },
  { reason: EPISODE_REGROWN_REASON, many: "rebuilt from the journal", one: "replaced by a newer version", group: groupOf(EPISODE_REGROWN_REASON) },
  { reason: SUMMARY_DUPLICATE_REASON, many: "second summaries of one chapter", one: "a second summary of the same chapter \u2014 the other stands", group: groupOf(SUMMARY_DUPLICATE_REASON) },
  { reason: TUNABLES3.TWIN_REASON, many: "twin cards merged", one: "a second card for the same name \u2014 the older one stands for it", group: groupOf(TUNABLES3.TWIN_REASON) },
  { reason: TUNABLES3.TITLE_REASON, many: "cards named by a title alone", one: 'a card called only "Mrs", "Dr" or the like \u2014 each person gets their own', group: groupOf(TUNABLES3.TITLE_REASON) },
  { reason: TUNABLES3.FADE_REASON, many: "faded from use", one: "faded away \u2014 nothing mentions it any more", group: groupOf(TUNABLES3.FADE_REASON) },
  { reason: PRUNE_ARCHIVE_REASON, many: "let go at the floor", one: "let go at the floor \u2014 too weak for too long", group: groupOf(PRUNE_ARCHIVE_REASON) },
  { reason: MERGE_ARCHIVE_REASON, many: "merged duplicates", one: "merged into a near-duplicate", group: groupOf(MERGE_ARCHIVE_REASON) },
  { reason: CARD_FACT_REASON, many: "card facts replaced", one: "a fact on a person's card \u2014 replaced, or the memory it came from changed", group: groupOf(CARD_FACT_REASON) },
  { reason: CARD_UNDONE_REASON, many: "card facts taken back", one: "a fact on a person's card \u2014 its night was taken back, the memories it came from stand", group: groupOf(CARD_UNDONE_REASON) },
  { reason: DREAM_MERGE_REASON, many: "merged in a dream", one: "merged in a dream into a near-copy", group: groupOf(DREAM_MERGE_REASON) },
  { reason: DREAM_UNDONE_REASON, many: "undone with their dream", one: "made in a dream that was undone \u2014 the originals stand", group: groupOf(DREAM_UNDONE_REASON) },
  { reason: REMOVED_BY_OWNER, many: "removed by you", one: "removed by you", group: groupOf(REMOVED_BY_OWNER) },
  { reason: MENTION_CUT_REASON, many: "summaries that told only of a deleted memory", one: "a chapter summary that told only of a memory you deleted", group: groupOf(MENTION_CUT_REASON) }
];
var ARCHIVE_PHRASES = ARCHIVE_WORDS.map((w) => [w.reason, w.many]);
var BY_REASON = new Map(ARCHIVE_WORDS.map((w) => [w.reason, w]));
function archiveEntry(reason) {
  return reason === null ? undefined : BY_REASON.get(reason);
}
function unmappedArchiveWords(reason) {
  return reason === null || reason.length === 0 ? "archived, no reason recorded" : `archived (${reason})`;
}
function archiveWords(reason, superseded) {
  const entry = archiveEntry(reason);
  if (entry !== undefined)
    return entry.one;
  if (superseded)
    return "revised \u2014 a newer version replaced it";
  return unmappedArchiveWords(reason);
}

// src/adapters/dashboard/web/views/fence.ts
var norm = (scope) => scope.trim().replace(/\/+$/, "");
function fencedFolder(store, row, depth = 0) {
  if (row === undefined)
    return null;
  let folder;
  try {
    folder = memoryFolder(store, row);
  } catch {
    return null;
  }
  if (folder !== null && isDirectoryScope(folder)) {
    const key = norm(folder);
    return key.length === 0 || key === norm(store.dir) ? null : key;
  }
  if (depth < SOURCE_DEPTH) {
    for (const id of madeFrom(row)) {
      if (id === row.id)
        continue;
      const f = fencedFolder(store, store.row(id), depth + 1);
      if (f !== null)
        return f;
    }
  }
  return null;
}
var SOURCE_DEPTH = 3;
function madeFrom(row) {
  const meta = row.meta;
  if (typeof meta !== "string" || !meta.includes("mergedFrom") && !meta.includes("sources") && !meta.includes("cites"))
    return [];
  try {
    const m = JSON.parse(meta);
    const out = [];
    for (const k of ["mergedFrom", "sources", "cites"]) {
      const v = m[k];
      if (Array.isArray(v)) {
        for (const x of v)
          if (typeof x === "string")
            out.push(x);
      }
    }
    return out;
  } catch {
    return [];
  }
}
function fencedMemory(store, id) {
  const own = fencedFolder(store, store.row(id));
  if (own !== null)
    return own;
  let head = null;
  try {
    const r = reveal(store, id, 16);
    head = r.present ? r.headId : null;
  } catch {
    return null;
  }
  return head === null || head === id ? null : fencedFolder(store, store.row(head));
}
function folderWords(folder, among = []) {
  if (/^(?:\/(?:Users|home)|[A-Za-z]:[\\/]Users)[\\/][^\\/]+[\\/]*$/.test(folder.trim()))
    return "~";
  return placeWords(folder, among);
}

// src/adapters/dashboard/web/views/today.ts
var TODAY_LINES = 6;
var TODAY_LOOKBACK = 30;
function isWritten(row, id, denied) {
  return row !== undefined && !denied.has(id) && row.type === "memory" && !isJournal(row) && !isChapterMemory(row) && !isTold(row);
}
function writtenToday(store, row, today = store.today()) {
  return typeof row.created_at === "number" && localDate(row.created_at, store.zone()) === today;
}
function newTodayIn(store, written) {
  const today = store.today();
  let n = 0;
  for (const list2 of written.values())
    for (const m of list2)
      if (writtenToday(store, m.row, today))
        n += 1;
  return n;
}
function homeTally(row, id, told, denied) {
  if (denied.has(id) || row === undefined || isJournal(row))
    return null;
  return told.has(id) ? "starter" : "counted";
}
function homeCount(store) {
  const told = new Set(store.toldIds());
  const denied = new Set(store.deniedIds());
  let n = 0;
  for (const id of store.list({ archived: false }))
    if (homeTally(store.row(id), id, told, denied) === "counted")
      n += 1;
  return n;
}
function addWritten(out, row, id) {
  const list2 = out.get(row.birth_day) ?? [];
  list2.push({ id, at: typeof row.created_at === "number" ? row.created_at : 0, row });
  out.set(row.birth_day, list2);
}
function writtenOn(src, from) {
  const out = new Map;
  const denied = new Set(src.store.deniedIds());
  for (const id of src.store.list({ archived: false })) {
    const row = src.store.row(id);
    if (!isWritten(row, id, denied) || row.birth_day < from)
      continue;
    addWritten(out, row, id);
  }
  return out;
}
function words2(src, id, r = reveal(src.store, id, 90)) {
  const title = !r.present || r.headId === null ? null : (src.store.row(r.headId)?.title ?? "").trim();
  return { text: title || wordEnd(r.text ?? r.label) };
}
function wordEnd(text) {
  if (!text.endsWith("\u2026"))
    return text;
  const cut = text.slice(0, -1).replace(/\s+\S*$/, "").replace(/[\s,;:\u2014-]+$/, "");
  return cut.length > 0 ? `${cut}\u2026` : text;
}
var NEWEST_LINES = 3;
function newestWritten(src, n = NEWEST_LINES, written = writtenOn(src, 0)) {
  const all = [...written.values()].flat().sort((a, b) => b.at - a.at || (a.id < b.id ? 1 : -1));
  const out = [];
  const heads = new Set;
  const denied = all.length === 0 ? new Set : new Set(src.store.deniedIds());
  for (const m of all) {
    if (out.length >= n)
      break;
    if (fencedFolder(src.store, m.row) !== null)
      continue;
    if (heldOver(src, m.id, denied))
      continue;
    const r = reveal(src.store, m.id, 90);
    const head = r.present && r.headId !== null ? r.headId : m.id;
    if (head !== m.id && fencedFolder(src.store, src.store.row(head)) !== null)
      continue;
    if (heads.has(head))
      continue;
    heads.add(head);
    out.push({ id: head, text: words2(src, m.id, r).text });
  }
  return out;
}
function heldOver(src, id, denied) {
  const pairs = src.store.contradictionsOf([id]).get(id) ?? [];
  return pairs.some((p) => {
    if (p.state !== "settled" || p.over !== id || p.holds === null || p.holds === id)
      return false;
    const holder = src.store.row(p.holds);
    if (holder !== undefined && p.via === null && holder.archived === 1 && holder.body === "" && holder.content_hash === "")
      return true;
    return holder !== undefined && holder.archived !== 1 && isWritten(holder, p.holds, denied);
  });
}
function todayView(src) {
  const store = src.store;
  const today = store.livedDay();
  const from = Math.max(0, today - TODAY_LOOKBACK);
  const written = writtenOn(src, from);
  const promoted = store.coreEvents({ action: "promoted", limit: 200 }).filter((e) => e.day >= from);
  const dreams = store.dreams({ limit: 40 }).filter((d) => d.state === "journaled" && d.day >= from);
  const pruned = store.eventLog({ name: "memory.pruned", sinceDay: from, order: "desc", limit: 2000 });
  const fences = new Map;
  const fenceOf = (id) => {
    if (!fences.has(id))
      fences.set(id, fencedMemory(store, id));
    return fences.get(id) ?? null;
  };
  let among = new Set;
  const specialsOn = (day2) => {
    const out = [];
    const coreBy = new Map;
    for (const e of promoted) {
      if (e.day !== day2)
        continue;
      const folder = fenceOf(e.memory_id);
      if (folder !== null) {
        const g = coreBy.get(folder) ?? { n: 0, at: 0 };
        coreBy.set(folder, { n: g.n + 1, at: Math.max(g.at, e.at) });
        continue;
      }
      const w = words2(src, e.memory_id);
      out.push({
        line: {
          kind: "core",
          text: `\u201C${w.text}\u201D became part of who I am`,
          to: { hash: "self/settling" }
        },
        at: e.at
      });
    }
    for (const [folder, g] of coreBy) {
      out.push({
        line: { kind: "core", text: `${g.n} from ${folderWords(folder, among)} became part of who I am`, to: { hash: "self/settling" } },
        at: g.at
      });
    }
    const dream = dreams.find((d) => d.day === day2);
    if (dream !== undefined) {
      out.push({
        line: { kind: "dream", text: "Dreamed", to: { hash: "self/dreams" } },
        at: dream.finished_at ?? dream.started_at
      });
    }
    const gone = pruned.filter((e) => e.day === day2);
    if (gone.length > 0) {
      const one = gone.length === 1 ? gone[0].ref : null;
      const w = one !== null && fenceOf(one) === null ? words2(src, one) : null;
      out.push({
        line: {
          kind: "let-go",
          text: gone.length > 1 ? `Let go of ${gone.length} memories that had faded` : w !== null && w.text ? `Let go of \u201C${w.text}\u201D \u2014 it had faded` : "Let go of a memory that had faded",
          to: { hash: "memories?state=archived" }
        },
        at: gone[0].at
      });
    }
    return out;
  };
  let day = today;
  let specials = specialsOn(today);
  let mine = written.get(today) ?? [];
  if (specials.length === 0 && mine.length === 0) {
    for (let d = today - 1;d >= from; d--) {
      const s = specialsOn(d);
      const w = written.get(d) ?? [];
      if (s.length > 0 || w.length > 0) {
        day = d;
        specials = s;
        mine = w;
        break;
      }
    }
  }
  among = new Set([...mine.map((m) => m.id), ...promoted.filter((e) => e.day === day).map((e) => e.memory_id)].map(fenceOf).filter((f) => f !== null));
  if (among.size > 1)
    specials = specialsOn(day);
  const fills = [];
  const byFolder = new Map;
  for (const m of mine) {
    const folder = fenceOf(m.id);
    if (folder === null) {
      fills.push({ at: m.at, n: 1, id: m.id, make: () => ({ kind: "written", text: words2(src, m.id).text, to: { memory: m.id } }) });
      continue;
    }
    const g = byFolder.get(folder) ?? { n: 0, at: 0 };
    byFolder.set(folder, { n: g.n + 1, at: Math.max(g.at, m.at) });
  }
  for (const [folder, g] of byFolder) {
    fills.push({ at: g.at, n: g.n, id: folder, make: () => ({ kind: "folder", text: `${g.n} written in ${folderWords(folder, among)}`, to: { hash: "memories?state=live" } }) });
  }
  const newestFirst = fills.sort((a, b) => b.at - a.at || (a.id < b.id ? 1 : -1));
  const room = Math.max(0, TODAY_LINES - specials.length - (newestFirst.length > TODAY_LINES - specials.length ? 1 : 0));
  const kept = newestFirst.slice(0, room);
  const shown = kept.map((f) => ({ line: f.make(), at: f.at }));
  const lines = [...specials, ...shown].sort((a, b) => b.at - a.at).map((d) => d.line);
  const rest = mine.length - kept.reduce((sum, f) => sum + f.n, 0);
  if (rest > 0) {
    lines.push({ kind: "more", text: `and ${rest} more`, to: { hash: "memories?state=live" } });
  }
  return {
    day,
    label: day === today ? "Today" : day === today - 1 ? "Yesterday" : `Day ${day}`,
    fallback: day !== today,
    lines,
    newToday: newTodayIn(store, written)
  };
}

// src/adapters/dashboard/web/views/memories.ts
var NEAR_LET_GO_DAYS = 14;
var FIRM_AHEAD_DAYS = 30;
function holdOf(physics, day, opts) {
  if (physics.promotedIdentity === true || physics.protected === true)
    return "firm";
  if (opts.prunable && letGoDay(physics, day, NEAR_LET_GO_DAYS, opts.recurring === true, opts.curveSince ?? null) !== null)
    return "fading";
  if (strength(physics, day + FIRM_AHEAD_DAYS) >= TUNABLES.THETA_SEM)
    return "firm";
  return "settling";
}
var KIND_GLOSS = {
  self: "who I am \u2014 salience only, and the slowest to be argued out of",
  person: "someone I know \u2014 salience carries it, repetition does not",
  entity: "a thing in the world \u2014 both arms count",
  skill: "how to do something \u2014 repetition is nearly all of it, and it erodes slowest",
  place: "somewhere \u2014 repetition-driven, slow to erode",
  fact: "a plain fact \u2014 erodes fastest, and the cheapest to overturn"
};
var KIND_PLAIN = {
  self: { label: "About me", what: "who I am", fades: "fade slowly", corrects: "hardest to argue out of" },
  person: { label: "People", what: "someone I know", fades: "fade slowly", corrects: "hard to correct" },
  entity: { label: "Things", what: "a thing in the world", fades: "fade fairly fast", corrects: "take some arguing to correct" },
  skill: { label: "Skills", what: "how to do something", fades: "fade slowest", corrects: "easy to correct" },
  place: { label: "Places", what: "somewhere", fades: "fade fairly fast", corrects: "easy to correct" },
  fact: { label: "Facts", what: "a plain fact", fades: "fade fastest", corrects: "easiest to correct" }
};
function fadeSpeed(kappa) {
  const all = KINDS.map((k) => TUNABLES.KINDS[k].kappa);
  const lo = Math.min(...all);
  const hi = Math.max(...all);
  return hi === lo ? 1 : 0.2 + 0.8 * ((kappa - lo) / (hi - lo));
}
function memoriesView(src, opts = {}) {
  const store = src.store;
  const day = store.livedDay();
  const rows = census(src);
  const toldIds = new Set(store.toldIds());
  const starter = rows.filter((r) => toldIds.has(r.id)).length;
  const limit = opts.limit ?? 4000;
  const byKind = countMap(rows, "kind");
  const everLived = day > 0 || rows.length > 0;
  const meanByKind = new Map;
  for (const r of rows) {
    const list2 = meanByKind.get(r.kind) ?? [];
    list2.push(r.strength);
    meanByKind.set(r.kind, list2);
  }
  const steps = 10;
  const strengthByBand = Array.from({ length: steps }, (_, i) => ({
    from: i / steps,
    to: (i + 1) / steps,
    bands: Object.fromEntries(BANDS.map((b) => [b, 0]))
  }));
  for (const r of rows) {
    const step = strengthByBand[Math.min(steps - 1, Math.max(0, Math.floor(r.strength * steps)))];
    if (step !== undefined)
      step.bands[r.band] = (step.bands[r.band] ?? 0) + 1;
  }
  const hold = { firm: 0, settling: 0, fading: 0, journal: 0 };
  const curveSince = curveSinceDay(store, day);
  for (const m of rows) {
    const row = store.row(m.id);
    if (row !== undefined && isChapterMemory(row))
      hold.journal += 1;
    else if (m.unreadable)
      hold.settling += 1;
    else {
      try {
        hold[holdOf(store.physicsOf(m.id), day, {
          prunable: row === undefined || !isEntityCard(row),
          recurring: row !== undefined && repeatsOf(row) !== null,
          curveSince
        })] += 1;
      } catch {
        hold.settling += 1;
      }
    }
  }
  return {
    day,
    total: rows.length - starter,
    newToday: newTodayOf(src),
    owner: ownerOf(src),
    memories: rows.filter((r) => !r.schema).length - starter,
    starter,
    schemas: rows.filter((r) => r.schema).length,
    hold,
    nearLetGoDays: NEAR_LET_GO_DAYS,
    firmAheadDays: FIRM_AHEAD_DAYS,
    feelings: feelingsView(src, rows),
    strengthByBand,
    points: rows.slice(0, limit),
    pointsAbsent: rows.length === 0 ? everLived ? NONE : NEVER : null,
    kinds: KINDS.map((kind) => {
      const count = byKind.get(kind) ?? 0;
      const list2 = meanByKind.get(kind) ?? [];
      const tunables = TUNABLES.KINDS[kind];
      return {
        kind,
        count,
        meanStrength: list2.length === 0 ? 0 : list2.reduce((a, b) => a + b, 0) / list2.length,
        absent: absenceFor(count, everLived),
        wSal: tunables.wSal,
        wRep: tunables.wRep,
        kappa: tunables.kappa,
        iota: tunables.iota,
        gloss: KIND_GLOSS[kind],
        plain: KIND_PLAIN[kind] ?? { label: kind, what: KIND_GLOSS[kind] ?? kind, fades: "", corrects: "" },
        fadeSpeed: fadeSpeed(tunables.kappa)
      };
    })
  };
}
function newTodayOf(src) {
  try {
    return todayView(src).newToday;
  } catch {
    return 0;
  }
}
function ownerOf(src) {
  try {
    return displayName(ownerNames(src.store)[0] ?? null);
  } catch {
    return null;
  }
}
function feelingsView(src, rows = census(src)) {
  const sides = new Map(CORE_EMOTIONS.map((c) => [c, { yours: side(), mine: side() }]));
  let carrying = 0;
  for (const m of rows) {
    const felt = feelingsShown(src.store, m.id);
    if (felt.length > 0)
      carrying += 1;
    for (const f of felt) {
      const at = sides.get(f.core);
      const s = f.whose === "owner" ? at?.yours : f.whose === "self" ? at?.mine : undefined;
      if (s === undefined)
        continue;
      s.count += 1;
      s.sum += Math.max(0, Math.min(1, f.strength));
      s.words.set(f.word, (s.words.get(f.word) ?? 0) + 1);
    }
  }
  return {
    carrying,
    owner: ownerOf(src),
    cores: CORE_EMOTIONS.map((core) => {
      const at = sides.get(core) ?? { yours: side(), mine: side() };
      return { core, yours: sideOut(at.yours), mine: sideOut(at.mine) };
    })
  };
}
var side = () => ({ count: 0, sum: 0, words: new Map });
function sideOut(s) {
  return {
    count: s.count,
    sum: Math.round(s.sum * 1000) / 1000,
    words: [...s.words.entries()].map(([word, count]) => ({ word, count })).sort((a, b) => b.count - a.count || (a.word < b.word ? -1 : 1))
  };
}
var LIST_MAX = 200;
function schemaRole(meta) {
  try {
    const m = JSON.parse(meta);
    if (m["role"] === "current-state")
      return "current state";
    if (typeof m["entityId"] === "string")
      return "belief";
    return "entity";
  } catch {
    return "entity";
  }
}
function versionKey(store, row) {
  if (isChapterMemory(row)) {
    try {
      const ep = JSON.parse(row.meta)["episodeId"];
      if (typeof ep === "string")
        return `episode:${ep}`;
    } catch {}
  }
  let next = row.superseded_by;
  if (next === null)
    return null;
  const seen = new Set;
  for (let i = 0;i < 50 && !seen.has(next); i++) {
    seen.add(next);
    const r = store.row(next);
    if (r === undefined || r.superseded_by === null)
      break;
    next = r.superseded_by;
  }
  return `head:${next}`;
}
function firstLine(body, width) {
  const line = body.split(`
`).map((l) => l.trim()).find((l) => l.length > 0 && !l.startsWith("#"));
  const t = line ?? body.trim();
  return t.length > width ? `${t.slice(0, width - 1).trimEnd()}\u2026` : t;
}
function memoryListView(src, opts = {}) {
  const store = src.store;
  const day = store.livedDay();
  const curveSince = curveSinceDay(store, day);
  const state = opts.state === "archived" || opts.state === "all" ? opts.state : "live";
  const kind = KINDS.includes(opts.kind) ? opts.kind : null;
  const band2 = BANDS.includes(opts.band) ? opts.band : null;
  const limit = Math.max(1, Math.min(LIST_MAX, Math.floor(opts.limit ?? 50)));
  const offset = Math.max(0, Math.floor(opts.offset ?? 0));
  const onlyCore = opts.core === true;
  const onlyJournal = opts.journal === true;
  const sort = opts.sort === "oldest" ? "oldest" : "newest";
  const word = typeof opts.feeling === "string" ? opts.feeling.trim().toLowerCase() : "";
  const feeling = word.length > 0 && (opts.whose === "owner" || opts.whose === "self") ? { word, whose: opts.whose } : null;
  const feelingCore = feeling === null && CORE_EMOTIONS.includes(opts.feelingCore ?? "") ? opts.feelingCore : null;
  const felt = (id) => {
    if (feeling === null && feelingCore === null)
      return true;
    return feelingsShown(store, id).some((f) => feeling !== null ? f.whose === feeling.whose && f.word.toLowerCase() === feeling.word : f.core === feelingCore);
  };
  const onlyHold = opts.hold === "firm" || opts.hold === "settling" || opts.hold === "fading" ? opts.hold : null;
  const all = [];
  let live = 0;
  let archived = 0;
  const denied = new Set(store.deniedIds());
  for (const id of store.list({})) {
    const row = store.row(id);
    if (row === undefined || isJournal(row))
      continue;
    if (row.archived !== 1 && denied.has(id))
      continue;
    if (earlierHandoffOf(row) !== null)
      continue;
    const isArchived = row.archived === 1;
    if (isArchived)
      archived += 1;
    else
      live += 1;
    if (state === "live" && isArchived)
      continue;
    if (state === "archived" && !isArchived)
      continue;
    let b = row.band;
    let s = 0;
    const chapter = isChapterMemory(row);
    let hold = null;
    const repeats = isArchived || chapter ? null : repeatsOf(row);
    try {
      const physics = rowToPhysics(row);
      b = band(physics, day);
      s = strength(physics, day);
      if (!isArchived && !chapter)
        hold = holdOf(physics, day, { prunable: !isEntityCard(row), recurring: repeats !== null, curveSince });
    } catch {
      if (!isArchived && !chapter)
        hold = "settling";
    }
    all.push({
      id,
      kind: row.kind,
      band: b,
      strength: s,
      bornDay: row.birth_day,
      learnedOn: row.learned_on,
      createdAt: row.created_at ?? null,
      archived: isArchived,
      core: row.promoted_identity === 1,
      journal: chapter,
      hold,
      repeats,
      group: isArchived ? versionKey(store, row) : null,
      versions: 1,
      cores: new Set(feelingsShown(store, id).map((f) => f.core))
    });
  }
  const kinds = Object.fromEntries(KINDS.map((k) => [k, 0]));
  const bands = Object.fromEntries(BANDS.map((b) => [b, 0]));
  let core = 0;
  let journal = 0;
  const holds = { firm: 0, settling: 0, fading: 0 };
  const feelingCounts = Object.fromEntries(CORE_EMOTIONS.map((c) => [c, 0]));
  for (const r of all) {
    for (const c of r.cores)
      feelingCounts[c] = (feelingCounts[c] ?? 0) + 1;
    if (r.hold !== null)
      holds[r.hold] += 1;
    kinds[r.kind] = (kinds[r.kind] ?? 0) + 1;
    bands[r.band] = (bands[r.band] ?? 0) + 1;
    if (r.core)
      core += 1;
    if (r.journal)
      journal += 1;
  }
  const filtered = all.filter((r) => (kind === null || r.kind === kind) && (band2 === null || r.band === band2) && (!onlyCore || r.core) && (!onlyJournal || r.journal) && (onlyHold === null || r.hold === onlyHold) && (feelingCore !== null && feeling === null ? r.cores.has(feelingCore) : felt(r.id)));
  const newestFirst = (a, b) => b.bornDay - a.bornDay || (b.createdAt ?? -Infinity) - (a.createdAt ?? -Infinity) || (a.learnedOn < b.learnedOn ? 1 : a.learnedOn > b.learnedOn ? -1 : 0) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
  filtered.sort(newestFirst);
  const lead2 = new Map;
  const matching = [];
  for (const r of filtered) {
    const first = r.group === null ? undefined : lead2.get(r.group);
    if (first !== undefined) {
      first.versions += 1;
      continue;
    }
    if (r.group !== null)
      lead2.set(r.group, r);
    matching.push(r);
  }
  if (sort === "oldest")
    matching.reverse();
  const rows = matching.slice(offset, offset + limit).map((r) => {
    const row = store.row(r.id);
    const here = revealHere(store, r.id, 160);
    let title = null;
    let line;
    let text;
    if (!here.present)
      line = text = here.label;
    else {
      const t = row?.title ?? null;
      title = t !== null && t.trim().length > 0 ? t.trim() : null;
      line = firstLine(row?.body ?? "", 160) || here.label;
      text = "";
    }
    const shown = shownOf(row?.body ?? "", {
      chapter: r.journal,
      learnedOn: r.learnedOn,
      chapterDay: row?.happened_on ?? null,
      absent: !here.present,
      absentLabel: text
    });
    const words3 = r.journal && here.present ? firstSentence(shown.text) : shown.text;
    return {
      id: r.id,
      title,
      line,
      kind: r.kind,
      band: r.band,
      strength: r.strength,
      bornDay: r.bornDay,
      livedDays: Math.max(0, day - r.bornDay),
      archived: r.archived ? row?.archived_reason === CORRECTED_REASON && changedByErased(store, r.id) ? CORRECTION_ERASED : archiveWords(row?.archived_reason ?? null, (row?.superseded_by ?? null) !== null) : null,
      earlier: !r.archived && changedByErased(store, r.id) ? "an earlier version \u2014 the newer one was erased" : null,
      archivedReason: r.archived ? row?.archived_reason ?? null : null,
      schema: row?.type === "schema",
      schemaRole: row?.type === "schema" ? schemaRole(row.meta) : null,
      text: words3 || line,
      date: shown.date,
      dateFrom: shown.dateFrom,
      core: r.core,
      protected: row?.protected === 1,
      journal: r.journal,
      feelings: feelingsShown(store, r.id),
      createdAt: r.createdAt,
      hold: r.hold,
      repeats: !here.present ? null : r.repeats,
      versions: r.versions
    };
  });
  const everLived = day > 0 || live + archived > 0;
  return {
    day,
    state,
    kind,
    band: band2,
    core: onlyCore,
    journal: onlyJournal,
    hold: onlyHold,
    feeling,
    feelingCore,
    sort,
    offset,
    limit,
    total: matching.length,
    counts: { live, archived, kinds, bands, core, journal, hold: holds, feelings: feelingCounts },
    rows,
    absent: matching.length === 0 ? everLived ? NONE : NEVER : null
  };
}

// src/adapters/dashboard/web/views/rows.ts
var BAND_GLOSS2 = {
  episodic: "still an episode; forgettable, and most stay here",
  semantic: "settled into what I know",
  identity: "constitutive \u2014 and physics can still move it"
};
function livedDays(src, id) {
  try {
    const physics = src.store.physicsOf(id);
    return { bornDay: physics.birthDay, lastUsedDay: physics.lastUsedDay };
  } catch {
    return { bornDay: 0, lastUsedDay: 0 };
  }
}
function contestedRows(src) {
  const store = src.store;
  const out = [];
  for (const [rootId] of contestedBeliefs(src)) {
    if (rootId === undefined)
      continue;
    let story;
    try {
      story = src.schemas.story(rootId);
    } catch {
      continue;
    }
    const began = revealHere(store, rootId, FULL);
    const now = reveal(store, story.headId, FULL);
    const [beganShown, nowShown] = divergentPair(began.text ?? began.label, now.text ?? now.label);
    let about = NONE;
    try {
      const entityId = store.readProse(story.headId).meta["entityId"];
      if (typeof entityId === "string") {
        const r = reveal(store, entityId, 60);
        about = r.text ?? r.label;
      }
    } catch {
      about = NONE;
    }
    out.push({
      id: rootId,
      headId: story.headId,
      about,
      began: beganShown,
      now: nowShown,
      beganFull: began.text ?? began.label,
      nowFull: now.text ?? now.label,
      pressure: story.pressure,
      bar: story.bar,
      fraction: story.bar > 0 ? Math.min(1.4, story.pressure / story.bar) : 0,
      revised: story.headId !== rootId,
      challenges: story.increments.length,
      lastChallengedDay: story.lastChallengedDay
    });
  }
  return out.sort((a, b) => b.fraction - a.fraction || (a.id < b.id ? -1 : 1));
}
var FULL = 400;
function clipTo(text, width) {
  return text.length <= width ? text : `${text.slice(0, width - 1).trimEnd()}\u2026`;
}
function divergentPair(a, b, width = 150) {
  if (a === b)
    return [clipTo(a, width), clipTo(b, width)];
  let i = 0;
  const shared = Math.min(a.length, b.length);
  while (i < shared && a[i] === b[i])
    i += 1;
  let start = i;
  while (start > 0 && !/\s/.test(a[start - 1] ?? ""))
    start -= 1;
  const lead2 = Math.min(start, Math.floor(width / 3));
  const from = start - lead2;
  const head = from > 0 ? "\u2026" : "";
  return [`${head}${clipTo(a.slice(from), width)}`, `${head}${clipTo(b.slice(from), width)}`];
}
function chapters(src, limit) {
  const store = src.store;
  const out = [];
  for (const id of store.list({ archived: false })) {
    const row = store.row(id);
    if (row === undefined || !isJournal(row))
      continue;
    try {
      const doc = store.readProse(id);
      const body = doc.body.trim();
      const opening = firstSentences(body, 260);
      out.push({
        id,
        title: doc.title ?? "an unnamed chapter",
        day: doc.bornDay,
        bytes: new TextEncoder().encode(body).length,
        opening
      });
    } catch {
      out.push({ id, title: reveal(store, id, 60).label, day: 0, bytes: 0, opening: "" });
    }
  }
  return out.sort((a, b) => b.day - a.day || (a.id < b.id ? -1 : 1)).slice(0, limit);
}
function firstSentences(body, max) {
  const lines = body.split(`
`).map((l) => l.trim()).filter((l) => l.length > 0 && !l.startsWith("#") && !l.startsWith("<!--"));
  const joined = lines.join(" ");
  return joined.length <= max ? joined : `${joined.slice(0, max).trimEnd()}\u2026`;
}

// src/adapters/dashboard/web/views/self-map.ts
var MAP_MAX = 60;
function selfMap(src, core, candidates) {
  const store = src.store;
  const day = store.livedDay();
  const nodes = [];
  const seen = new Set;
  for (const c of core) {
    if (seen.has(c.id) || nodes.length >= MAP_MAX)
      continue;
    seen.add(c.id);
    nodes.push({ id: c.id, text: c.text, strength: round2(c.strength), core: true, oneReturnAway: false, ready: false, closeness: 2 });
  }
  for (const c of candidates) {
    if (seen.has(c.id) || nodes.length >= MAP_MAX)
      continue;
    seen.add(c.id);
    const r = reveal(store, c.id, 110);
    let s = 0;
    try {
      s = strength(store.physicsOf(c.id), day);
    } catch {}
    nodes.push({
      id: c.id,
      text: r.text ?? r.label,
      strength: round2(s),
      core: false,
      oneReturnAway: c.oneReturnAway,
      ready: c.eligible,
      closeness: round2(c.closeness)
    });
  }
  const drawn = new Set(nodes.map((n) => n.id));
  const byPair = new Map;
  for (const n of nodes) {
    let edges;
    try {
      edges = store.edgesFrom(n.id);
    } catch {
      continue;
    }
    for (const e of edges) {
      if (!drawn.has(e.dst) || e.dst === n.id)
        continue;
      const key = pairKey(n.id, e.dst);
      const prior = byPair.get(key);
      if (prior === undefined || e.weight > prior.weight) {
        const [a, b] = n.id < e.dst ? [n.id, e.dst] : [e.dst, n.id];
        byPair.set(key, { a, b, weight: round2(e.weight) });
      }
    }
  }
  const links = [...byPair.values()].sort((x, y) => x.a < y.a ? -1 : x.a > y.a ? 1 : x.b < y.b ? -1 : 1);
  const total = core.length + candidates.filter((c) => !core.some((k) => k.id === c.id)).length;
  return { nodes, links, total, more: Math.max(0, total - nodes.length) };
}
var round2 = (x) => Math.round(x * 1000) / 1000;

// src/adapters/dashboard/web/views/traits.ts
var WEEK_AGO_DAYS = 7;
var TRAIT_ROWS_MAX = 40;
function balanceOf(nudges, poles) {
  let signed = 0;
  let unsigned = 0;
  for (const n of nudges) {
    const sign = n.toward === poles[1] ? 1 : n.toward === poles[0] ? -1 : 0;
    if (sign === 0)
      continue;
    const w = clamp01(n.strength) * clamp01(n.firmness);
    signed += sign * w;
    unsigned += w;
  }
  if (!(unsigned > 0))
    return null;
  return round3(signed / unsigned);
}
function firmnessThen(store, id, dayThen, thenMs) {
  try {
    const row = store.row(id);
    if (row === undefined)
      return 0;
    const said2 = store.coreEvents({ memoryId: id }).filter((e) => e.action === "promoted" || e.action === "demoted");
    const before = said2.find((e) => e.day <= dayThen);
    const after = said2.filter((e) => e.day > dayThen).at(-1);
    const coreThen = before !== undefined ? before.action === "promoted" : after !== undefined ? after.action === "demoted" : row.promoted_identity === 1;
    if (coreThen)
      return 1;
    const returns = store.returnsOf(id).filter((r) => r.day <= dayThen).reduce((sum, r) => sum + r.weight, 0);
    const felt = store.feelingsFor(id).filter((f) => f.created_at <= thenMs).map((f) => f.strength);
    const physics = store.physicsOf(id);
    return clamp01(strength({ ...physics, promotedIdentity: false, returns, feelingPeak: felt.length === 0 ? null : Math.max(...felt), feelingLater: false }, dayThen));
  } catch {
    return 0;
  }
}
function traitsView(src) {
  const store = src.store;
  const day = store.livedDay();
  const zone = store.zone();
  const thenMs = store.now() - WEEK_AGO_DAYS * 86400000;
  const weekAgoDate = localDate(thenMs, zone);
  const dayThen = Math.max(0, day - WEEK_AGO_DAYS);
  let all;
  try {
    all = store.traitsAll({ live: false });
  } catch {
    all = [];
  }
  const state = new Map;
  const stateOf = (id) => {
    const seen = state.get(id);
    if (seen !== undefined)
      return seen;
    let out = { live: false, leftOn: null, born: Infinity };
    try {
      const r = store.row(id);
      if (r !== undefined) {
        const live2 = r.archived === 0 && r.superseded_by === null;
        out = { live: live2, leftOn: live2 || r.updated_at === null ? null : localDate(r.updated_at, zone), born: r.birth_day };
      }
    } catch {}
    state.set(id, out);
    return out;
  };
  const live = all.filter((n) => stateOf(n.memory_id).live);
  const pool = new Map;
  const twins = new Map;
  for (const n of all) {
    if (localDate(n.created_at, zone) > weekAgoDate)
      continue;
    const st = stateOf(n.memory_id);
    if (!st.live && !(st.leftOn !== null && st.leftOn > weekAgoDate))
      continue;
    const same = [n.axis, n.toward, n.strength, n.created_at].join("|");
    const twin = (twins.get(n.memory_id + "|" + same) ?? 0) + 1;
    twins.set(n.memory_id + "|" + same, twin);
    const key = same + "|" + twin;
    const held = pool.get(key);
    if (held === undefined || st.born < stateOf(held.memory_id).born)
      pool.set(key, n);
  }
  const old = [...pool.values()];
  const thenMemo = new Map;
  const firmThen = (id) => {
    let f = thenMemo.get(id);
    if (f === undefined) {
      f = round3(firmnessThen(store, id, dayThen, thenMs));
      thenMemo.set(id, f);
    }
    return f;
  };
  const memo = new Map;
  const about = (id) => {
    const seen = memo.get(id);
    if (seen !== undefined)
      return seen;
    let firmness = 0;
    try {
      firmness = store.row(id)?.promoted_identity === 1 ? 1 : strength(store.physicsOf(id), day);
    } catch {}
    const r = reveal(store, id, 110);
    const out = { firmness: round3(clamp01(firmness)), text: r.text ?? r.label };
    memo.set(id, out);
    return out;
  };
  const known = new Set;
  const axes = TRAIT_AXES.map((axis) => {
    const poles = axis.poles;
    const on = live.filter((n) => n.axis === axis.id && poles.includes(n.toward));
    const rows = on.map((n) => {
      known.add(n.memory_id);
      const m = about(n.memory_id);
      return {
        id: n.memory_id,
        text: m.text,
        toward: n.toward,
        strength: round3(clamp01(n.strength)),
        firmness: m.firmness,
        carriedBy: n.carried_by,
        at: n.created_at
      };
    });
    const then = old.filter((n) => n.axis === axis.id && poles.includes(n.toward)).map((n) => ({ toward: n.toward, strength: n.strength, firmness: firmThen(n.memory_id) }));
    const sorted = [...rows].sort((a, b) => b.strength * b.firmness - a.strength * a.firmness || b.at - a.at || (a.id < b.id ? -1 : 1));
    return {
      id: axis.id,
      poles,
      gloss: axis.gloss,
      balance: balanceOf(rows, poles),
      weekAgo: then.length === 0 ? null : balanceOf(then, poles),
      memories: new Set(rows.map((r) => r.id)).size,
      nudges: rows.length,
      rows: sorted.slice(0, TRAIT_ROWS_MAX),
      more: Math.max(0, sorted.length - TRAIT_ROWS_MAX)
    };
  });
  return {
    axes,
    memories: known.size,
    nudges: axes.reduce((s, a) => s + a.nudges, 0),
    weekAgoDate
  };
}
var clamp01 = (x) => Number.isFinite(x) ? Math.max(0, Math.min(1, x)) : 0;
var round3 = (x) => Math.round(x * 1000) / 1000;

// src/adapters/dashboard/web/views/mind.ts
function mindView(src) {
  const store = src.store;
  const day = store.livedDay();
  const e = src.self.enumerate(day);
  const wake = src.self.wake();
  const page = src.self.page();
  const sections = pageSections(page?.body ?? "");
  const everLived = day > 0 || store.list().length > 0;
  const seen = new Set(e.identity.map((el) => el.id));
  const unreadable = store.list({ band: "identity", archived: false }).filter((id) => !seen.has(id)).map((id) => ({ id, label: reveal(store, id, 72).label }));
  const shape = (el) => {
    const r = reveal(store, el.id, 120);
    return {
      id: el.id,
      text: r.text ?? r.label,
      kind: el.kind,
      band: el.band,
      strength: el.strength,
      bytes: el.bytes,
      ...livedDays(src, el.id)
    };
  };
  const identity = e.identity.map(shape);
  const guarded = e.protected.map(shape);
  const outside = e.protectedOutsideIdentity.map((id) => {
    const r = reveal(store, id, 90);
    return { id, text: r.text ?? r.label };
  });
  const stories = storyViews(src);
  const read = journalChapters(src);
  const history = pageHistory(src, page);
  const candidates = coreCandidates(src, page?.id ?? null);
  return {
    opening: `Day ${day} \xB7 Who I am`,
    identity,
    identityAbsent: e.identity.length === 0 ? everLived ? NONE : NEVER : null,
    guarded,
    guardedAbsent: e.protected.length === 0 ? everLived ? NONE : NEVER : null,
    both: e.both,
    protectedOutsideIdentity: outside,
    unreadable,
    wake: {
      ok: wake.ok,
      reason: wake.reason,
      bytes: wake.bytes,
      preface: wake.preface,
      lanes: wake.ok ? wakeLanes(wake.text) : [],
      absent: wake.ok ? null : everLived ? NONE : NEVER
    },
    page: page === null ? null : {
      present: true,
      body: page.body,
      bytes: page.bytes,
      revisedOn: page.revisedOn,
      by: page.by,
      reason: page.reason,
      version: page.version,
      stale: src.self.pageStale(page),
      staleAfter: src.self.tunables.PAGE_STALE_DAYS,
      core: sections.core,
      lately: sections.lately,
      headed: sections.headed,
      sections: sections.sections.map((x) => ({ heading: x.heading, body: x.body })),
      trace: pageTrace(src.store, page)
    },
    pageAbsent: page === null ? everLived ? NONE : NEVER : null,
    pageVersions: src.self.pageVersions(),
    chapters: chapters(src, 12),
    chaptersAbsent: chapters(src, 1).length === 0 ? everLived ? NONE : NEVER : null,
    stories,
    storiesAbsent: stories.length === 0 ? everLived ? NONE : NEVER : null,
    pageHistory: history,
    ...pageDays(src, history),
    settling: settlingView(src, {
      core: identity,
      guarded,
      outside,
      unreadable,
      stories,
      candidates,
      absent: everLived ? NONE : NEVER
    }),
    map: selfMap(src, identity, candidates.raw),
    traits: traitsView(src),
    wakeList: wakeList(src, wake.ok ? wake.text : null, page),
    ...journal(read, JOURNAL_LIMIT, everLived ? NONE : NEVER),
    pageBehind: pageBehind(src, page, read),
    writer: writerLine(src),
    ...dreamsPart(src)
  };
}
function dreamsPart(src) {
  const dreams = dreamsView(src);
  return { dreams, dreamsAbsent: dreams.dreams.length === 0 ? NEVER : null };
}
var TONIGHT = "Tonight's run tries again.";
var WRITER_REASON = {
  watchdog: { why: "it ran out of time", next: () => TONIGHT },
  "no-room": {
    why: "the session start had no room left to ask (the old way)",
    next: () => "It runs inside the nightly run now, where there is room.",
    more: () => "Until 2026-09-28 day's end was asked at the start of a session, beside the wake, and only when the ask fitted what the host lets a session start with. " + "This night it did not fit, so it was held back rather than cut short. The writer runs inside the nightly run now, handed its day in a tool result, with no such limit."
  },
  "scope-question": {
    why: "the first-launch question took its turn (the old way)",
    next: () => "It runs inside the nightly run now, and waits for no question.",
    more: () => "Until 2026-09-28 a session start carried one question at most, and the first-launch question could go first. The writer runs inside the nightly run now."
  },
  off: {
    why: "the writer is switched off",
    next: () => "Turning it on (pageWriter.mode in claude-code.json) brings it back."
  },
  "host-mode": { why: "it runs in host mode, from its own windowless session" },
  observer: { why: "the session was read-only", next: () => "An ordinary session will be asked." },
  "no-previous-day": { why: "there was no earlier day to read" },
  "already-claimed": { why: "that night was already handled" },
  "asks-spent": { why: "it had already been asked as often as it may", next: () => TONIGHT },
  "no-memories": { why: "nothing was remembered that day" },
  "not-host-mode": { why: "it is not set to run on its own" }
};
function writerReason(detail) {
  const d = detail.trim();
  if (d === "")
    return "no reason was recorded";
  const known = WRITER_REASON[d];
  if (known !== undefined)
    return known.why;
  const exit = /^exit (\S+)$/.exec(d);
  if (exit !== null)
    return `it stopped with an error (exit ${exit[1]})`;
  const large = readPageTooLargeDetail(d);
  if (large !== null) {
    return `the page it sent was ${String(large.bytes)} bytes, ${String(large.over)} over the ${String(large.limit)}-byte limit${large.then === "" ? "" : `, and was ${large.then}`}`;
  }
  return d.replace(/[-_]+/g, " ");
}
function writerNext(detail, lastNight) {
  const d = detail.trim();
  const known = WRITER_REASON[d];
  if (known !== undefined)
    return known.next === undefined ? null : known.next(lastNight);
  if (/^exit \S+$/.test(d))
    return TONIGHT;
  if (readPageTooLargeDetail(d) !== null)
    return TONIGHT;
  return null;
}
var WRITER_IS = "Day's end reads the day just gone, once a night \u2014 the first part of the nightly run, before the dream and the reflection \u2014 and rewrites the page when something about who I am moved.";
var WRITER_ABOUT = `${WRITER_IS} This is its newest night.`;
var shortDay = (iso) => dateOr(iso);
function writerWords(status, yesterday) {
  if (status === null) {
    const none = "No run recorded yet";
    return {
      ran: false,
      about: "",
      outcome: null,
      derived: false,
      lastNight: false,
      when: "",
      what: none,
      next: null,
      line: none,
      more: `${WRITER_IS} It has not run on this store yet.`,
      absent: NEVER
    };
  }
  const detail = status.run?.detail ?? "";
  const lastNight = status.about !== "" && status.about === yesterday;
  let what;
  let next = null;
  let reasoned = false;
  switch (status.outcome) {
    case "revised":
      what = "rewrote it";
      break;
    case "nothing-to-say":
      what = status.derived ? "was handed the day and left it as is" : "read the day and kept it as is";
      break;
    case "refused":
      what = `tried, but the rewrite was turned away \u2014 ${writerReason(detail)}`;
      reasoned = true;
      break;
    case "failed":
      if (status.derived) {
        what = "started and never finished";
        next = TONIGHT;
      } else {
        what = `couldn't rewrite it \u2014 ${writerReason(detail)}`;
        next = writerNext(detail, lastNight);
        reasoned = true;
      }
      break;
    case "asked":
      what = "was handed the day in today's nightly run; no answer yet";
      break;
    case "started":
      what = "is running now";
      break;
    default:
      if (status.run === null) {
        what = "nothing ran, and nothing says why";
      } else {
        what = `not rewritten \u2014 ${writerReason(detail)}`;
        next = writerNext(detail, lastNight);
        reasoned = true;
      }
  }
  const when = lastNight ? "Last night" : status.about === "" ? "Its last run" : `The night of ${shortDay(status.about)}`;
  const on = status.run?.on ?? "";
  const recorded = isIsoDay(on) ? ` Recorded ${shortDay(on)}.` : "";
  const story = reasoned ? WRITER_REASON[detail.trim()]?.more?.(lastNight) : undefined;
  const more = WRITER_ABOUT + (story === undefined ? "" : ` ${story}`) + recorded;
  const line = `${when}: ${what}.` + (next === null ? "" : ` ${next}`);
  return { ran: true, about: status.about, outcome: status.outcome, derived: status.derived, lastNight, when, what, next, line, more, absent: null };
}
function writerLine(src) {
  try {
    const today = src.self.calendarToday();
    const last = src.self.pageWriterRuns()[0];
    if (last === undefined)
      return writerWords(null, dayBefore(today));
    return writerWords(src.self.pageWriterStatus(last.about, today), dayBefore(today));
  } catch {
    return writerWords(null, "");
  }
}
var JOURNAL_LIMIT = 60;
var PAGE_BEHIND_LIVED_DAYS = 2;
function countOf(n, one, many) {
  return n === 1 ? `a ${one}` : `${String(n)} ${many}`;
}
function pageBehindWords(x) {
  const when = isIsoDay(x.date) ? shortDay(x.date) : `on day ${String(x.writtenDay)} of use`;
  const parts = [x.livedDays === 1 ? "1 day of use" : `${String(x.livedDays)} days of use`];
  if (x.chapters > 0)
    parts.push(countOf(x.chapters, "chapter", "chapters"));
  if (x.dreams > 0)
    parts.push(countOf(x.dreams, "dream", "dreams"));
  const list2 = parts.length === 1 ? parts[0] : `${parts.slice(0, -1).join(", ")} and ${parts[parts.length - 1]}`;
  return `Written ${when} \u2014 ${list2} since.`;
}
var DREAMS_COUNTED = 1000;
function pageBehind(src, page, chapters2) {
  if (page === null || page.revisedDay === null)
    return null;
  const writtenDay = page.revisedDay;
  const livedDays2 = src.store.livedDay() - writtenDay;
  if (livedDays2 < PAGE_BEHIND_LIVED_DAYS)
    return null;
  let dreams = 0;
  try {
    dreams = src.store.dreams({ limit: DREAMS_COUNTED }).filter((d) => d.day > writtenDay).length;
  } catch {}
  const x = {
    date: page.revisedOn.trim(),
    writtenDay,
    livedDays: livedDays2,
    chapters: chapters2.filter((c) => c.day > writtenDay).length,
    dreams
  };
  return { ...x, line: pageBehindWords(x) };
}
function dateOfMs(at, zone) {
  if (!Number.isFinite(at) || at <= 0)
    return null;
  return localDate(at, zone);
}
function pageHistory(src, page) {
  const versions = src.self.pageVersions().slice().sort((a, b) => a.seq - b.seq);
  const at = new Map;
  const onDay = new Map;
  const pageId = page?.id ?? null;
  const zone = src.store.zone();
  try {
    const rows = pageId === null ? src.store.eventLog({ name: SELF_PAGE_REVISED_EVENT, order: "desc", limit: LOG_LIMIT }) : src.store.eventLog({ name: SELF_PAGE_REVISED_EVENT, ref: pageId, order: "desc", limit: LOG_LIMIT });
    for (const row of rows) {
      const payload = JSON.parse(row.payload ?? "{}");
      const v = payload["version"];
      if (typeof v === "number" && !at.has(v)) {
        at.set(v, row.at);
        onDay.set(v, row.day);
      }
    }
  } catch {}
  const steps = versions.map((v, i) => ({
    n: i + 1,
    seq: v.seq,
    current: false,
    day: onDay.get(v.seq - 1) ?? (i > 0 ? versions[i - 1].day : null),
    date: at.has(v.seq - 1) ? dateOfMs(at.get(v.seq - 1), zone) : null,
    by: v.by,
    reason: v.reason,
    body: v.body,
    bytes: v.bytes
  }));
  if (page !== null) {
    steps.push({
      n: steps.length + 1,
      seq: page.version + 1,
      current: true,
      day: page.revisedDay,
      date: page.revisedOn.length > 0 ? page.revisedOn : at.has(page.version) ? dateOfMs(at.get(page.version), zone) : null,
      by: page.by,
      reason: page.reason,
      body: page.body,
      bytes: page.bytes
    });
  }
  return steps;
}
var LOG_LIMIT = 2000;
var PAGE_DAYS_MAX = 90;
var WRITER_RUNS_READ = 500;
function pageDayWords(w) {
  const what = w.what;
  const lead2 = /^(not |nothing )/.test(what) ? what.charAt(0).toUpperCase() + what.slice(1) : `Day's end ${what}`;
  return `${lead2}.` + (w.next === null ? "" : ` ${w.next}`);
}
function pageDayUnrecorded(today) {
  return today ? { why: "Not rewritten today; day's end has not run yet.", more: `${WRITER_IS} It runs at most once a night, when a session starts.` } : { why: "Not rewritten, and day's end left no record that day.", more: `${WRITER_IS} Nothing in the record says it ran on this day of use.` };
}
function pageDays(src, history) {
  const dated = history.filter((s) => s.day !== null);
  const undated = history.length - dated.length;
  if (dated.length === 0)
    return { pageDays: [], pageDaysUndated: undated, pageDaysEarlier: 0 };
  const today = src.store.livedDay();
  const first = Math.max(Math.min(...dated.map((s) => s.day)), today - (PAGE_DAYS_MAX - 1));
  let calendar = "";
  let runs = [];
  try {
    calendar = src.self.calendarToday();
    runs = src.self.pageWriterRuns({ limit: WRITER_RUNS_READ });
  } catch {}
  const yesterday = calendar === "" ? "" : dayBefore(calendar);
  const lastActive2 = src.store.getMeta("lastActiveDate") ?? "";
  const newestDate = isIsoDay(lastActive2) ? lastActive2 : null;
  const cycleDate = new Map;
  try {
    for (const row of src.store.eventLog({ name: "sleep.cycle", sinceDay: first, order: "desc", limit: LOG_LIMIT })) {
      const date = JSON.parse(row.payload ?? "{}")["date"];
      if (typeof date === "string" && isIsoDay(date))
        cycleDate.set(row.day, date);
    }
  } catch {}
  const newestRun = new Map;
  for (const r of runs)
    if (!newestRun.has(r.day))
      newestRun.set(r.day, r);
  const toldOn = new Map;
  for (const r of runs)
    if (r.summary.trim().length > 0 && !toldOn.has(r.day))
      toldOn.set(r.day, { about: r.about, text: r.summary.trim() });
  const told = (d) => {
    const t = toldOn.get(d);
    return t === undefined ? {} : { told: t };
  };
  const out = [];
  for (let d = first;d <= Math.max(first, today); d += 1) {
    const steps = dated.filter((s) => s.day === d);
    const isToday = d === today && calendar !== "" && newestDate === calendar;
    const run = newestRun.get(d);
    const runDate = run !== undefined && isIsoDay(run.on) ? run.on : null;
    if (steps.length > 0) {
      const last = steps[steps.length - 1];
      out.push({
        day: d,
        date: last.date ?? runDate ?? (d === today ? newestDate : null) ?? cycleDate.get(d) ?? null,
        today: isToday,
        seqs: steps.map((s) => s.seq),
        by: last.by,
        reason: last.reason,
        why: null,
        more: null,
        ...told(d)
      });
      continue;
    }
    let words3;
    if (run === undefined) {
      words3 = pageDayUnrecorded(isToday);
    } else {
      let w;
      try {
        w = writerWords(src.self.pageWriterStatus(run.about, calendar || undefined), yesterday);
      } catch {
        w = writerWords({ about: run.about, outcome: run.outcome, derived: false, run }, yesterday);
      }
      words3 = { why: pageDayWords(w), more: w.more };
    }
    out.push({
      day: d,
      date: runDate ?? (d === today ? newestDate : null) ?? cycleDate.get(d) ?? null,
      today: isToday,
      seqs: [],
      by: null,
      reason: null,
      ...words3,
      ...told(d)
    });
  }
  return { pageDays: out, pageDaysUndated: undated, pageDaysEarlier: first - Math.min(...dated.map((s) => s.day)) };
}
function oneReturnAway(v) {
  return v.fast.intensity >= v.fast.needIntensity && !v.fast.met && v.blockedBy.length === 1 && v.blockedBy[0] === "no-lane-yet";
}
function coreCandidates(src, pageId) {
  const store = src.store;
  const day = store.livedDay();
  const raw = [];
  let outOfReach = 0;
  let sentBack = 0;
  for (const id of store.list({ archived: false })) {
    const row = store.row(id);
    if (row === undefined || isJournal(row) || row.type === "schema" || id === pageId)
      continue;
    let p;
    try {
      p = store.physicsOf(id);
    } catch {
      continue;
    }
    if (p.promotedIdentity)
      continue;
    const ctx = coreContextFor(store, row, day);
    if (!ctx.aboutMe && ctx.selfRelevantFeeling !== true) {
      outOfReach += 1;
      continue;
    }
    const v = promotionEligibility(p, ctx);
    if (v.blockedBy.includes("demoted-by-owner")) {
      sentBack += 1;
      continue;
    }
    const returned = v.fast.gap !== null && v.fast.gap >= v.fast.needGap;
    const fast = Math.min(1, v.fast.intensity / v.fast.needIntensity) + (returned ? 1 : 0);
    const slow = Math.min(1, v.slow.days / v.slow.needDays) + Math.min(1, v.slow.span / v.slow.needSpan);
    raw.push({
      id,
      kind: p.kind,
      feeling: v.fast.intensity,
      returned,
      days: v.slow.days,
      span: v.slow.span,
      lane: v.lane,
      eligible: v.eligible,
      closeness: Math.max(fast, slow),
      oneReturnAway: oneReturnAway(v)
    });
  }
  raw.sort((a, b) => b.closeness - a.closeness || b.days - a.days || (a.id < b.id ? -1 : 1));
  return { raw, outOfReach, sentBack };
}
function settlingView(src, x) {
  const store = src.store;
  const { raw, outOfReach, sentBack } = x.candidates;
  const candidates = raw.slice(0, CANDIDATE_LIMIT).map((r) => {
    const t = reveal(store, r.id, 110);
    return {
      id: r.id,
      text: t.text ?? t.label,
      kind: r.kind,
      feeling: r.feeling,
      needFeeling: TUNABLES.CORE_FAST_FEELING,
      returned: r.returned,
      days: r.days,
      requiredDays: TUNABLES.CORE_SLOW_DAYS,
      span: r.span,
      needSpan: TUNABLES.CORE_SLOW_SPAN_DAYS,
      lane: r.lane,
      eligible: r.eligible,
      oneReturnAway: r.oneReturnAway
    };
  });
  const row = (el) => ({
    id: el.id,
    text: el.text,
    kind: el.kind ?? "fact"
  });
  const reconsidering = store.coreReconsidering().map((r) => {
    const t = reveal(store, r.id, 110);
    return { id: r.id, text: t.text ?? t.label, kind: store.row(r.id)?.kind ?? "fact", why: reconsiderWords(r.reason), day: r.day };
  });
  return {
    core: x.core.map(row),
    reconsidering,
    guarded: x.guarded.map(row),
    contested: x.stories.map((s) => ({
      id: s.id,
      about: s.about,
      now: s.nowFull,
      revised: s.revised,
      fraction: s.fraction,
      pressure: s.pressure,
      bar: s.bar
    })),
    outside: x.outside.map((o) => ({ id: o.id, text: o.text, kind: "fact" })),
    unreadable: x.unreadable,
    candidates,
    onTheWay: raw.filter((r) => r.days > 0).length,
    unused: raw.filter((r) => r.days === 0).length,
    outOfReach,
    sentBack,
    history: coreHistory(src),
    rule: {
      needFeeling: TUNABLES.CORE_FAST_FEELING,
      needGap: TUNABLES.CORE_FAST_GAP_DAYS,
      days: TUNABLES.CORE_SLOW_DAYS,
      sessions: TUNABLES.CORE_SLOW_SESSIONS,
      window: TUNABLES.CORE_SLOW_WINDOW_DAYS,
      span: TUNABLES.CORE_SLOW_SPAN_DAYS,
      everyDays: TUNABLES2.CADENCE.consolidate,
      cap: TUNABLES2.CORE_MAX_PER_SLEEP,
      quietDays: TUNABLES2.CORE_QUIET_DAYS
    },
    coreAbsent: x.core.length === 0 ? x.absent : null,
    guardedAbsent: x.guarded.length === 0 ? x.absent : null,
    contestedAbsent: x.stories.length === 0 ? x.absent : null
  };
}
var CANDIDATE_LIMIT = 5;
var PART_LABEL = {
  furniture: "headers",
  page: "self page",
  identity: "who I am",
  craft: "how I work",
  threads: "still open",
  hints: "might be relevant",
  horizon: "coming up"
};
function wakeParts(text, hasPage) {
  const headings = new Map;
  for (const lane of LANE_ORDER)
    for (const h of headingsOf(lane))
      headings.set(h, lane);
  const bytes = new Map;
  const order = [];
  const add = (key, n) => {
    if (!bytes.has(key))
      order.push(key);
    bytes.set(key, (bytes.get(key) ?? 0) + n);
  };
  let current = "furniture";
  const lines = text.split(`
`);
  lines.forEach((raw, i) => {
    const n = new TextEncoder().encode(raw).length + (i < lines.length - 1 ? 1 : 0);
    const line = raw.trim();
    const lane = headings.get(line);
    if (lane !== undefined) {
      current = lane === "identity" && hasPage ? "page" : lane;
      add("furniture", n);
      return;
    }
    const collapsed = collapsedLane(line);
    if (collapsed !== null) {
      current = collapsed;
      add(collapsed, n);
      return;
    }
    if (line.startsWith("<!--") || line === FRAMING.context || line === LEGACY_CONTEXT || isFoldedLine(line)) {
      add("furniture", n);
      return;
    }
    add(current, n);
  });
  return order.map((key) => ({ key, label: PART_LABEL[key] ?? key, bytes: bytes.get(key) ?? 0 })).filter((p) => p.bytes > 0);
}
function lastRender(src) {
  try {
    const [row] = src.store.eventLog({ name: "self.briefing", order: "desc", limit: 1 });
    if (row === undefined)
      return null;
    const p = JSON.parse(row.payload ?? "{}");
    const budget = p["budget"];
    const day = p["day"];
    const list2 = Array.isArray(p["trimmed"]) ? p["trimmed"] : [];
    const total = typeof p["trimmedTotal"] === "number" ? p["trimmedTotal"] : list2.length;
    const lanes = [];
    for (const t of list2) {
      const lane = t !== null && typeof t === "object" ? t.lane : undefined;
      if (typeof lane === "string" && !lanes.includes(lane))
        lanes.push(lane);
    }
    const perLane = p["trimmedLanes"];
    if (list2.length === 0 && perLane !== null && typeof perLane === "object")
      lanes.push(...Object.keys(perLane));
    return {
      budget: typeof budget === "number" && budget > 0 ? budget : null,
      day: typeof day === "number" ? day : null,
      trimmed: total,
      trimmedLanes: lanes
    };
  } catch {
    return null;
  }
}
var wakePartLabel = (key) => PART_LABEL[key] ?? key;
var lineText = (item) => item.replace(/^(\S+\s\u00B7\s|by\s\S+\s\u00B7\s)/, "");
function wakeMemory(store, id) {
  const row = store.row(id);
  if (row === undefined || row.archived === 1)
    return null;
  const t = reveal(store, id, 110);
  const title = !t.present || row.title === null || row.title.trim() === "" ? null : row.title.trim();
  return { id, text: t.text ?? t.label, title };
}
function arrivingOf(store, lines) {
  if (lines.length === 0)
    return [];
  const known = [];
  try {
    const ids = new Set([...store.datedMemories("0000-01-01", "9999-12-31").map((d) => d.id), ...store.prospectiveMemoryIds()]);
    for (const id of ids) {
      const row = store.row(id);
      if (row === undefined || row.archived === 1)
        continue;
      const first = row.body.split(/\n\s*\n/).find((p) => p.trim().length > 0) ?? row.body;
      const said2 = first.replace(/\s+/g, " ").trim();
      if (said2.length >= 8)
        known.push({ id, said: said2 });
    }
  } catch {}
  return lines.map((line) => {
    const hit = known.find((k) => line === k.said) ?? known.find((k) => line.includes(k.said.slice(0, 80)));
    const m = hit === undefined ? null : wakeMemory(store, hit.id);
    return m ?? { id: null, text: line, title: null };
  });
}
function wakeList(src, text, page) {
  if (text === null)
    return { ok: false, page: null, nearby: [], nearbyLines: [], arriving: [], also: [] };
  const store = src.store;
  const lanes = wakeLanes(text);
  const lines = (lane) => lanes.filter((l) => l.lane === lane).flatMap((l) => l.items);
  const hasPage = page !== null && wakeParts(text, true).some((p) => p.key === "page");
  const rendered = lastRender(src);
  const pageLine = !hasPage || page === null ? null : {
    date: isIsoDay(page.revisedOn.trim()) ? page.revisedOn.trim() : null,
    writtenDay: page.revisedDay,
    livedDaysAgo: page.revisedDay === null ? null : Math.max(0, store.livedDay() - page.revisedDay),
    newerThanWake: page.revisedDay !== null && rendered?.day != null && page.revisedDay > rendered.day
  };
  let nearby = [];
  try {
    const open = [...store.wakeDisplays().values()].filter((r) => r.lane === "hints" && r.closed_day === null).sort((a, b) => b.shown_day - a.shown_day || (a.memory_id < b.memory_id ? -1 : 1));
    nearby = open.flatMap((r) => {
      const m = wakeMemory(store, r.memory_id);
      return m === null ? [] : [m];
    });
  } catch {}
  const also = [];
  for (const lane of ["identity", "craft", "threads"]) {
    const n = lines(lane).length;
    if (n > 0 && !(lane === "identity" && hasPage))
      also.push({ label: PART_LABEL[lane] ?? lane, lines: n });
  }
  return {
    ok: true,
    page: pageLine,
    nearby,
    nearbyLines: nearby.length > 0 ? [] : lines("hints").map(lineText),
    arriving: arrivingOf(store, lines("horizon").map(lineText)),
    also
  };
}
var CHAPTER_SPLIT = /^(?=[ \t]*#{1,6}[ \t]*chapter[ \t]+\d+)/im;
var MONTH_INDEX = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };
function headingIso(date) {
  if (date === null)
    return null;
  const m = /^[A-Za-z]{3},?\s+(\d{1,2})\s+([A-Za-z]{3})[A-Za-z]*\s+(\d{4})$/.exec(date.trim());
  if (m === null)
    return null;
  const month = MONTH_INDEX[m[2].toLowerCase()];
  if (month === undefined)
    return null;
  return `${m[3]}-${String(month).padStart(2, "0")}-${m[1].padStart(2, "0")}`;
}
var isIsoDay = (s) => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s);
function journalChapters(src) {
  const store = src.store;
  const all = [];
  for (const id of store.list({ archived: false })) {
    const row = store.row(id);
    if (row === undefined || !isJournal(row))
      continue;
    const rowIso = isIsoDay(row.happened_on) ? row.happened_on : isIsoDay(row.learned_on) ? row.learned_on : null;
    let doc;
    try {
      doc = store.readProse(id);
    } catch {
      all.push({ id, chapter: 1, title: reveal(store, id, 60).label, model: null, first: "", text: null, bytes: 0, day: 0, date: null, iso: rowIso, isoFromHeading: false });
      continue;
    }
    const models = chapterModels(doc.meta ?? {});
    const parts = doc.body.split(CHAPTER_SPLIT).filter((p) => p.trim().length > 0);
    const title = doc.title ?? "an unnamed chapter";
    parts.forEach((part, i) => {
      const lead2 = readChapterLead(part);
      const n = lead2.chapters[0] ?? i + 1;
      const rest = lead2.rest.trim();
      const first = rest.split(`
`).map((l) => l.trim()).find((l) => l.length > 0 && !l.startsWith("#") && !l.startsWith("<!--")) ?? "";
      const fromHeading = headingIso(lead2.date);
      all.push({
        id,
        chapter: n,
        title: parts.length > 1 ? `${title} \xB7 chapter ${n}` : title,
        model: lead2.model ?? models[String(n)] ?? null,
        first: first.length > 200 ? `${first.slice(0, 200).trimEnd()}\u2026` : first,
        text: rest,
        bytes: new TextEncoder().encode(rest).length,
        day: lead2.livedDay ?? doc.bornDay,
        date: lead2.date,
        iso: fromHeading ?? rowIso,
        isoFromHeading: fromHeading !== null
      });
    });
  }
  const iso = (c) => c.iso ?? "";
  all.sort((a, b) => b.day - a.day || (iso(a) < iso(b) ? 1 : iso(a) > iso(b) ? -1 : 0) || (a.id < b.id ? 1 : a.id > b.id ? -1 : b.chapter - a.chapter));
  return all;
}
function journal(all, limit, absent) {
  const sent = all.slice(0, limit);
  const days = [];
  let headed = false;
  for (const c of sent) {
    let d = days[days.length - 1];
    if (d === undefined || d.day !== c.day || headed && c.isoFromHeading && d.iso !== c.iso) {
      d = { day: c.day, date: c.date, iso: c.iso, chapters: [] };
      days.push(d);
      headed = c.isoFromHeading;
    }
    if (d.date === null && c.date !== null)
      d.date = c.date;
    if (c.iso !== null && (d.iso === null || !headed && c.isoFromHeading)) {
      d.iso = c.iso;
      headed = c.isoFromHeading;
    }
    const { day: _day, date: _date, iso: _iso, isoFromHeading: _headed, ...chapter } = c;
    d.chapters.push(chapter);
  }
  return { journal: days, journalAbsent: all.length === 0 ? absent : null, journalMore: all.length - sent.length };
}
function wakeLanes(text) {
  const headings = new Map;
  for (const lane of LANE_ORDER)
    for (const h of headingsOf(lane))
      headings.set(h, lane);
  const lanes = [];
  let current = {
    heading: "How this arrives",
    lane: null,
    items: []
  };
  for (const raw of text.split(`
`)) {
    const line = raw.trim();
    if (line.startsWith("<!--"))
      continue;
    if (line.length === 0)
      continue;
    const lane = headings.get(line);
    const collapsed = collapsedLane(line);
    if (collapsed !== null) {
      if (current.items.length > 0)
        lanes.push(current);
      const said2 = headingsOf(collapsed).find((h) => line.startsWith(`${h} `)) ?? FRAMING[collapsed];
      current = { heading: FRAMING[collapsed], lane: collapsed, items: [line.slice(said2.length).trim()] };
      continue;
    }
    if (isFoldedLine(line)) {
      if (current.items.length > 0)
        lanes.push(current);
      lanes.push({ heading: FOLDED_WORDS, lane: null, items: [line.slice(FOLDED_WORDS.length).trim()] });
      current = { heading: "", lane: null, items: [] };
      continue;
    }
    const mdHeading = /^#{1,6}\s+(.*)$/.exec(line);
    if (lane !== undefined || mdHeading !== null) {
      if (current.items.length > 0)
        lanes.push(current);
      current = {
        heading: lane === undefined ? mdHeading?.[1] ?? line : line,
        lane: lane ?? null,
        items: []
      };
      continue;
    }
    current.items.push(line.replace(/^[-*]\s+/, ""));
  }
  if (current.items.length > 0)
    lanes.push(current);
  return lanes;
}
function storyViews(src) {
  const store = src.store;
  return contestedRows(src).map((row) => {
    let story;
    try {
      story = src.schemas.story(row.id);
    } catch {
      return { ...row, beats: [], beatsAbsent: NONE };
    }
    const beats = story.increments.slice().sort((a, b) => a.day - b.day).map((inc) => {
      const crossed = inc.pressureAfter >= inc.bar;
      const step = story.lineage.find((l) => l.id === inc.targetId && l.successorId !== null);
      const successorId = crossed ? step?.successorId ?? null : null;
      const became = successorId === null ? null : reveal(store, successorId, 96).text;
      const verdict = crossed ? step === undefined || step.successorId === null ? "it cleared the bar \u2014 but I find no supersession recorded" : "it cleared the bar, and I changed my mind" : "under the bar \u2014 held";
      const c = reveal(store, inc.challengerId, 72);
      return {
        day: inc.day,
        challenger: c.text ?? c.label,
        force: inc.force,
        pressureAfter: inc.pressureAfter,
        bar: inc.bar,
        fraction: inc.bar > 0 ? Math.min(1.3, inc.pressureAfter / inc.bar) : 0,
        verdict,
        became,
        becameId: successorId,
        crossed
      };
    });
    return {
      ...row,
      beats,
      beatsAbsent: beats.length === 0 ? "(none yet) \u2014 this belief carries pressure but I hold no credited challenge for it: the increments predate the durable log, or were swept." : null
    };
  });
}

// src/adapters/dashboard/web/views/overview.ts
function heroHeadline(x) {
  const parts = [
    x.lived ? `Day ${x.day}${x.owner === null ? "" : ` with ${x.owner}`}` : "Nothing lived yet",
    `${x.memories} ${x.memories === 1 ? "memory" : "memories"}`
  ];
  if ((x.starter ?? 0) > 0)
    parts.push(starterNotes(x.starter ?? 0));
  if (x.newToday > 0)
    parts.push(`${x.newToday} new today`);
  return parts.join(" \xB7 ");
}
function ownerName(src) {
  try {
    return displayName(ownerNames(src.store)[0] ?? null);
  } catch {
    return null;
  }
}
function homeMap(src, identity) {
  const core = identity.map((el) => {
    const r = reveal(src.store, el.id, 120);
    return { id: el.id, text: r.text ?? r.label, strength: el.strength };
  });
  return fenceMap(src, selfMap(src, core, coreCandidates(src, src.self.page()?.id ?? null).raw));
}
function fencedText(src, id) {
  const f = fencedMemory(src.store, id);
  return f === null ? null : `Written in ${folderWords(f)}`;
}
function fenceMap(src, map) {
  const folders = new Map;
  for (const n of map.nodes) {
    const f = fencedMemory(src.store, n.id);
    if (f !== null)
      folders.set(n.id, f);
  }
  if (folders.size === 0)
    return map;
  const among = [...folders.values()];
  return { ...map, nodes: map.nodes.map((n) => folders.has(n.id) ? { ...n, text: `Written in ${folderWords(folders.get(n.id), among)}` } : n) };
}
function overviewView(src) {
  const store = src.store;
  const day = store.livedDay();
  const toldIds = new Set(store.toldIds());
  const all = census(src);
  const rows = all.filter((r) => !toldIds.has(r.id));
  const starter = all.length - rows.length;
  const held = rows.filter((r) => !r.schema);
  const beliefs = rows.length - held.length;
  const archived = census(src, { includeArchived: true }).filter((r) => r.archived !== null);
  const journal2 = chapters(src, 5);
  const journalCount = store.list().filter((id) => {
    const row = store.row(id);
    return row !== undefined && isJournal(row);
  }).length;
  const e = src.self.enumerate(day);
  const wake = src.self.wake();
  const contested = contestedRows(src);
  const byBand = countMap(rows, "band");
  const peak = Math.max(1, ...BANDS.map((b) => byBand.get(b) ?? 0));
  const everLived = day > 0 || rows.length > 0 || journalCount > 0;
  const promotedDays = new Map;
  for (const row of store.eventLog({ name: "band.promoted", order: "desc", limit: LOG_CEILING })) {
    if (row.ref !== null)
      promotedDays.set(row.ref, row.day);
  }
  const tiles = [
    {
      label: "days of use",
      value: String(day),
      note: lastActive(store.getMeta("lastActiveDate")) === null ? "the clock has never moved" : `last of them ${lastActive(store.getMeta("lastActiveDate")) ?? ""}`,
      accent: "cyan",
      absent: day === 0
    },
    { label: "memories held", value: String(held.length), note: "live, journal excluded", accent: "cyan", absent: held.length === 0 },
    {
      label: "beliefs and entities",
      value: String(beliefs),
      note: "held like memories, counted apart",
      accent: "teal",
      absent: beliefs === 0
    },
    { label: "archived", value: String(archived.length), note: "held, not gone", accent: "teal", absent: archived.length === 0 },
    { label: "journal entries", value: String(journalCount), note: "chapters \u2014 these do not decay", accent: "purple", absent: journalCount === 0 },
    { label: "identity band", value: String(e.identity.length), note: "what strength earned", accent: "purple", absent: e.identity.length === 0 },
    { label: "protected", value: String(e.protected.length), note: "permanent ink, no revision reaches it", accent: "amber", absent: e.protected.length === 0 },
    {
      label: "contested beliefs",
      value: String(contested.length),
      note: contested.length === 0 ? "nothing has argued with me" : "arguments in progress or settled",
      accent: contested.some((c) => c.fraction >= 1) ? "amber" : "teal",
      absent: contested.length === 0
    },
    {
      label: "last cycle",
      value: lastCycleDay(src) === null ? NEVER : `day ${lastCycleDay(src)}`,
      note: "the newest phase marker I hold",
      accent: "teal",
      absent: lastCycleDay(src) === null
    },
    {
      label: "wake bytes",
      value: wake.ok ? String(wake.bytes) : NEVER,
      note: wake.ok ? "composed and waiting for the next session" : `nothing waiting (${wake.reason})`,
      accent: wake.ok ? "cyan" : "amber",
      absent: !wake.ok
    }
  ];
  const opening = day === 0 && rows.length === 0 ? "I have not had a day of use yet. Everything below is what I would be able to tell you, and the honest word for how much of it I know is on each panel." : `I have had ${day} ${day === 1 ? "day" : "days"} of use. I am holding ${held.length} ${held.length === 1 ? "memory" : "memories"}` + (beliefs === 0 ? "" : ` and ${beliefs} ${beliefs === 1 ? "belief or entity" : "beliefs and entities"}`) + (archived.length === 0 ? "" : `, with ${archived.length} more archived`) + (journalCount === 0 ? "." : `, beside ${journalCount} journal ${journalCount === 1 ? "entry" : "entries"} that do not decay.`);
  const memories = rows.length;
  const today = todayView(src);
  const hero = {
    headline: heroHeadline({ day, lived: !(day === 0 && rows.length === 0), owner: ownerName(src), memories, newToday: today.newToday, starter }),
    memories,
    newToday: today.newToday,
    starter,
    day
  };
  return {
    hero,
    today,
    newest: newestWritten(src),
    feelings: feelingsView(src, rows),
    map: homeMap(src, e.identity),
    opening,
    tiles,
    bands: BANDS.map((b) => {
      const count = byBand.get(b) ?? 0;
      return {
        label: b,
        count,
        fraction: count / peak,
        note: BAND_GLOSS2[b],
        absent: absenceFor(count, everLived)
      };
    }),
    bandNote: "Memories start episodic and climb only by being used on separate days. Most fade where they started \u2014 that is the design, not a shortfall.",
    feed: [],
    identity: e.identity.slice(0, 12).map((el) => {
      const r = reveal(store, el.id, 90);
      return {
        id: el.id,
        text: fencedText(src, el.id) ?? r.text ?? r.label,
        kind: el.kind,
        band: el.band,
        strength: el.strength,
        promotedDay: promotedDays.get(el.id) ?? null,
        ...livedDays(src, el.id)
      };
    }),
    identityAbsent: e.identity.length === 0 ? everLived ? NONE : NEVER : null,
    guarded: e.protected.slice(0, 12).map((el) => {
      const r = reveal(store, el.id, 90);
      return {
        id: el.id,
        text: fencedText(src, el.id) ?? r.text ?? r.label,
        kind: el.kind,
        ...livedDays(src, el.id)
      };
    }),
    guardedAbsent: e.protected.length === 0 ? everLived ? NONE : NEVER : null,
    contested: contested.map((c) => {
      const t = fencedText(src, c.id) ?? (c.headId === null ? null : fencedText(src, c.headId));
      return t === null ? c : { ...c, about: t, began: t, now: t, beganFull: t, nowFull: t };
    }),
    contestedAbsent: contested.length === 0 ? everLived ? NONE : NEVER : null,
    chapters: journal2.map((ch) => {
      const t = fencedText(src, ch.id);
      return t === null ? ch : { ...ch, title: t, opening: "" };
    }),
    chaptersAbsent: journal2.length === 0 ? everLived ? NONE : NEVER : null
  };
}
function homeView(src) {
  const store = src.store;
  const day = store.livedDay();
  const told = new Set(store.toldIds());
  const denied = new Set(store.deniedIds());
  const counted2 = [];
  const written = new Map;
  let starter = 0;
  for (const id of store.list({ archived: false })) {
    const row = store.row(id);
    const tally2 = homeTally(row, id, told, denied);
    if (tally2 === null || row === undefined)
      continue;
    if (tally2 === "starter") {
      starter += 1;
      continue;
    }
    counted2.push({ id });
    if (isWritten(row, id, denied))
      addWritten(written, row, id);
  }
  const memories = counted2.length;
  const newToday = newTodayIn(store, written);
  return {
    hero: {
      headline: heroHeadline({ day, lived: !(day === 0 && memories === 0), owner: ownerName(src), memories, newToday, starter }),
      memories,
      newToday,
      starter,
      day
    },
    newest: newestWritten(src, NEWEST_LINES, written),
    feelings: feelingsView(src, counted2),
    map: homeMap(src, src.self.enumerate(day).identity)
  };
}
function lastCycleDay(src) {
  let newest = null;
  for (const phase of CYCLE_PHASES) {
    const marker = readMarker(src.store, phase);
    if (marker.health === "torn" || marker.day === MARKER_UNSET)
      continue;
    newest = newest === null ? marker.day : Math.max(newest, marker.day);
  }
  return newest;
}

// src/adapters/feelings-line.ts
function whoseLabel(whose) {
  return whose === "owner" ? "you" : whose === "self" ? "me" : whose;
}
function feelingWord(row) {
  if (row.emotion === "other")
    return row.other_word ?? "other";
  const dot = row.emotion.indexOf(".");
  return dot >= 0 ? row.emotion.slice(dot + 1) : row.emotion;
}
function shownFeelings(rows, ageDays) {
  return rows.map((r) => ({
    who: whoseLabel(r.whose),
    word: feelingWord(r),
    strength: r.strength,
    now: softenedFeeling(r.strength, ageDays, feelingValence(r))
  }));
}
var n1 = (x) => x.toFixed(1);
function feelingsLine(rows, ageDays) {
  const shown = shownFeelings(rows, ageDays);
  if (shown.length === 0)
    return "";
  const order = (who) => who === "you" ? 0 : who === "me" ? 1 : 2;
  const people = [...new Set(shown.map((s) => s.who))].sort((a, b) => order(a) - order(b) || (a < b ? -1 : 1));
  return people.map((who) => {
    const words3 = shown.filter((s) => s.who === who).map((s) => {
      const at = n1(s.strength);
      const now = n1(s.now);
      return now === at ? `${s.word} ${at}` : `${s.word} ${at} (now ${now})`;
    });
    return `${who}: ${words3.join(", ")}`;
  }).join(" \xB7 ");
}

// src/adapters/dashboard/web/views/memory.ts
function coreRoad(verdict) {
  const onlyNoLane = verdict.blockedBy.length === 1 && verdict.blockedBy[0] === "no-lane-yet";
  const blocked = verdict.blockedBy.includes("not-about-me") ? "not-about-me" : verdict.blockedBy.includes("demoted-by-owner") ? "demoted-by-owner" : null;
  return {
    byUse: onlyNoLane,
    days: verdict.slow.days,
    required: verdict.slow.needDays,
    span: verdict.slow.span,
    needSpan: verdict.slow.needSpan,
    holdShort: verdict.slow.strength !== null && verdict.slow.strength < verdict.slow.needStrength,
    oneReturn: onlyNoLane && !verdict.fast.met && verdict.fast.intensity >= verdict.fast.needIntensity,
    needGap: verdict.support?.needGap ?? verdict.fast.needGap,
    lane: verdict.lane,
    eligible: verdict.eligible,
    blocked,
    ...verdict.support === undefined ? {} : { support: { level: verdict.support.level, need: verdict.support.needLevel } }
  };
}
function subjectOf(store, id, meta) {
  const isSelf = (cardId) => (store.row(cardId)?.subject_kind ?? null) === "self";
  const nameOf = (cardId) => {
    const row = store.row(cardId);
    if (row === undefined || row.archived === 1 || row.body === "" || row.superseded_by !== null)
      return null;
    if (store.deniedIds().includes(cardId))
      return null;
    try {
      const m = JSON.parse(row.meta);
      if (m["role"] !== "entity")
        return null;
      const name = typeof m["name"] === "string" ? m["name"].trim() : "";
      return name.length > 0 ? name : (row.subject_kind ?? null) === "self" ? "Me" : row.title ?? cardId;
    } catch {
      return null;
    }
  };
  if (meta["role"] === "entity") {
    const name = nameOf(id);
    return name === null ? null : { id, name, isCard: true, self: isSelf(id) };
  }
  const entityId = meta["entityId"];
  if (meta["role"] === "belief" && typeof entityId === "string") {
    const name = nameOf(entityId);
    return name === null ? null : { id: entityId, name, isCard: false, self: isSelf(entityId) };
  }
  return null;
}
function memoryWords(src, id) {
  const store = src.store;
  const r = reveal(store, id, 120);
  if (!r.present || r.headId === null)
    return null;
  try {
    const doc = store.readProse(r.headId);
    const row = store.row(r.headId);
    return {
      title: doc.title ?? "",
      text: doc.body.trim(),
      kind: store.physicsOf(r.headId).kind,
      learnedOn: doc.learnedOn,
      journal: row === undefined ? false : isJournal(row)
    };
  } catch {
    return null;
  }
}
function memoryDetail(src, id) {
  const store = src.store;
  const day = store.livedDay();
  const r = reveal(store, id, 120);
  const empty = {
    found: false,
    id,
    headId: r.headId,
    askedFor: null,
    journal: false,
    title: "",
    text: "",
    revision: 0,
    contentHash: "",
    kind: "fact",
    band: "episodic",
    recordedBand: "\u2014",
    strength: 0,
    salience: { relevance: 0, emotional: 0, predictive: 0, novelty: null, claimed: null, combined: 0 },
    repetition: 0,
    uses: 0,
    reinforcedDays: 0,
    bornDay: 0,
    lastUsedDay: 0,
    learnedOn: "\u2014",
    happenedOn: null,
    consolidated: false,
    promoted: false,
    protected: false,
    pressure: 0,
    bar: null,
    archived: null,
    removal: store.removalRecord(id).map((x) => ({ stage: x.stage, actor: x.actor, reason: x.reason, at: x.at })),
    edges: [],
    points: [],
    versions: [],
    prospective: [],
    feelingsLine: "",
    intensity: 0,
    absence: r.label,
    chapter: false,
    day,
    curve: null,
    curveNote: null,
    useDays: [],
    promotion: {
      byUse: false,
      days: 0,
      required: TUNABLES.CORE_SLOW_DAYS,
      span: 0,
      needSpan: TUNABLES.CORE_SLOW_SPAN_DAYS,
      holdShort: false,
      oneReturn: false,
      needGap: TUNABLES.CORE_FAST_GAP_DAYS,
      lane: null,
      eligible: false,
      blocked: null
    },
    feelings: [],
    model: null,
    eventDate: null,
    createdAt: null,
    writtenOn: null,
    writtenClock: null,
    archivedWords: null,
    timeline: [],
    shownText: "",
    writtenDate: null,
    about: null,
    aboutBy: null,
    subject: null
  };
  if (!r.present || r.headId === null)
    return empty;
  const headId = r.headId;
  let doc;
  let row;
  let physics;
  try {
    doc = store.readProse(headId);
    row = store.row(headId);
    physics = store.physicsOf(headId);
  } catch {
    return empty;
  }
  const chapter = row !== undefined && isChapterMemory(row);
  const journal2 = row === undefined ? false : isJournal(row);
  const verdict = promotionEligibility(physics, row !== undefined ? coreContextFor(store, { ...row, id: headId }, day) : { aboutMe: false, day });
  let curve = null;
  let curveNote = null;
  if (journal2 || chapter)
    curveNote = "a journal chapter \u2014 kept as written, not scored";
  else if (physics.promotedIdentity === true)
    curveNote = "in the core \u2014 it doesn't fade";
  else {
    const c = fadeCurve(physics, day);
    const repeats = row === undefined || row.archived === 1 ? null : repeatsOf(row);
    const kept = physics.protected === true;
    const away = putAwayDay(physics, day, curveSinceDay(store, day));
    curve = {
      day,
      ...c,
      archiveDay: repeats === null && !kept && away !== null && away <= c.to ? away : null,
      archiveLine: TUNABLES.PHI_PRUNE,
      semanticFloor: TUNABLES.THETA_SEM,
      repeats,
      protected: kept
    };
  }
  const points = [];
  const push = (role, target) => {
    if (typeof target !== "string")
      return;
    const rr = reveal(store, target, 80);
    points.push({ role, id: target, text: rr.text ?? rr.label });
  };
  if (row?.superseded_by !== null && row?.superseded_by !== undefined)
    push("became", row.superseded_by);
  push("hangs on", doc.meta["entityId"]);
  push("revised", doc.meta["updates"]);
  const grounded = doc.meta["groundedIn"];
  if (Array.isArray(grounded))
    for (const gid of grounded)
      push("grounded in", gid);
  return {
    found: true,
    id: headId,
    headId,
    askedFor: headId === id ? null : id,
    journal: journal2,
    title: doc.title ?? "",
    text: doc.body.trim(),
    revision: row?.revision ?? 0,
    contentHash: row?.content_hash ?? "",
    kind: physics.kind,
    band: band(physics, day),
    recordedBand: `${row?.band ?? "\u2014"} (set day ${row?.band_day ?? "\u2014"})`,
    strength: strength(physics, day),
    salience: {
      relevance: physics.salience.relevance,
      emotional: physics.salience.emotional,
      predictive: physics.salience.predictive,
      novelty: physics.salience.novelty,
      claimed: physics.salience.claimed ?? null,
      combined: sal(physics.salience)
    },
    repetition: rep(physics),
    uses: physics.uses,
    reinforcedDays: physics.reinforcedDays ?? 0,
    bornDay: physics.birthDay,
    lastUsedDay: physics.lastUsedDay,
    learnedOn: doc.learnedOn,
    happenedOn: doc.happenedOn ?? null,
    consolidated: physics.consolidated === true,
    promoted: physics.promotedIdentity === true,
    protected: physics.protected === true,
    pressure: physics.pressure,
    bar: physics.pressure > 0 ? barFor(src, headId) : null,
    archived: row?.archived === 1 ? row.archived_reason ?? "archived" : null,
    removal: store.removalRecord(headId).map((x) => ({ stage: x.stage, actor: x.actor, reason: x.reason, at: x.at })),
    edges: store.edgesFrom(headId).map((edge) => {
      const rr = reveal(store, edge.dst, 72);
      return { id: edge.dst, text: rr.text ?? rr.label, weight: edge.weight };
    }),
    points,
    versions: store.versions(headId).map((v) => ({
      seq: v.seq,
      reason: v.reason,
      day: v.version_day,
      became: v.successor_id === null ? "revised in place" : reveal(store, v.successor_id, 72).label
    })),
    prospective: store.prospectiveFor(headId).map((p) => ({
      date: p.event_date,
      state: p.state,
      fires: p.fires,
      precision: p.precision
    })),
    feelingsLine: feelingsLine(store.feelingsFor(headId), day - physics.birthDay),
    intensity: emotionalIntensity(physics),
    absence: null,
    chapter,
    day,
    curve,
    curveNote,
    useDays: useDaysOf(src, headId),
    promotion: coreRoad(verdict),
    feelings: feelingsWithCarry(src, headId),
    model: row?.model ?? null,
    eventDate: row?.event_date ?? null,
    createdAt: row?.created_at ?? null,
    ...writtenWhen(row?.created_at ?? null, doc.learnedOn, store.zone()),
    archivedWords: row?.archived === 1 ? row.archived_reason === CORRECTED_REASON && changedByErased(store, headId) ? CORRECTION_ERASED : archiveWords(row.archived_reason ?? null, row.superseded_by !== null) : null,
    timeline: timelineOf(src, headId, doc.meta["updates"]),
    ...cardWords(doc.body.trim(), chapter, row?.happened_on ?? null),
    about: row?.about ?? null,
    aboutBy: row?.about === null || row?.about === undefined ? null : row.about_by ?? null,
    subject: row?.type === "schema" ? subjectOf(store, headId, doc.meta) : null
  };
}
function writtenWhen(createdAt, learnedOn, zone) {
  if (createdAt !== null && createdAt > 0) {
    return { writtenOn: localDate(createdAt, zone) || null, writtenClock: localClockZone(createdAt, zone) || null };
  }
  return { writtenOn: isDay(learnedOn) ? learnedOn : null, writtenClock: null };
}
function useDaysOf(src, id) {
  const days = new Set;
  let rows;
  try {
    rows = src.store.eventLog({ name: "recall.credit", order: "desc", limit: LOG_CEILING });
  } catch {
    return [];
  }
  let rolledDays = new Set;
  try {
    const rolled = src.store.rolledDays();
    rolledDays = rolled.days;
    for (const r of rolled.rows)
      for (const d of r.used[id] ?? [])
        if (typeof d === "number")
          days.add(d);
  } catch {}
  for (const e of rows) {
    if (rolledDays.has(e.day))
      continue;
    if (e.payload === null || !e.payload.includes(id))
      continue;
    try {
      const p = JSON.parse(e.payload);
      const ids = p["ids"];
      if (!Array.isArray(ids) || !ids.includes(id))
        continue;
      days.add(typeof p["day"] === "number" ? p["day"] : e.day);
    } catch {}
  }
  return [...days].sort((a, b) => a - b);
}
function feelingsWithCarry(src, id) {
  const words3 = feelingsShown(src.store, id);
  let rows = [];
  try {
    rows = src.store.feelingsFor(id);
  } catch {
    rows = [];
  }
  return words3.map((f, i) => ({ ...f, carriedBy: rows[i]?.carried_by ?? "" }));
}
function timelineOf(src, id, updates) {
  const store = src.store;
  const steps = [];
  const words3 = (other) => {
    const rr = revealHere(store, other, 90);
    return { text: rr.text ?? rr.label };
  };
  for (const other of store.list({ archived: true })) {
    if (other === id)
      continue;
    const o = store.row(other);
    if (o === undefined || o.superseded_by !== id)
      continue;
    const v = store.versions(other).find((x) => x.successor_id === id);
    steps.push({ rel: "replaced", id: other, ...words3(other), day: v?.version_day ?? null, seq: null, ...why(v?.reason ?? o.archived_reason) });
  }
  if (typeof updates === "string" && updates !== id) {
    steps.push({ rel: "corrects", id: updates, ...words3(updates), day: null, seq: null, reason: null, dream: false });
  }
  let became = null;
  for (const v of store.versions(id)) {
    if (v.successor_id === null) {
      steps.push({ rel: "revised", id: null, text: "its words were rewritten in place", day: v.version_day, seq: v.seq, ...why(v.reason) });
    } else {
      became = { rel: "became", id: v.successor_id, ...words3(v.successor_id), day: v.version_day, seq: v.seq, ...why(v.reason) };
    }
  }
  const row = store.row(id);
  if (became === null && row !== undefined && row.superseded_by !== null) {
    became = { rel: "became", id: row.superseded_by, ...words3(row.superseded_by), day: null, seq: null, ...why(row.archived_reason) };
  }
  if (became === null && changedByErased(store, id)) {
    became = { rel: "became", id: null, text: "", day: null, seq: null, reason: "erased since", dream: false };
  }
  if (became !== null)
    steps.push(became);
  return steps;
}
function why(reason) {
  const r = reason ?? null;
  return { reason: r, dream: r === DREAM_MERGE_REASON };
}
function barFor(src, id) {
  try {
    return src.schemas.story(id).bar;
  } catch {
    return null;
  }
}
function cardWords(body, chapter, chapterDay = null) {
  if (chapter) {
    const lead2 = readChapterLead(body);
    const bare = stripChapterLead(lead2.rest.trim());
    const day = chapterDay !== null && /^\d{4}-\d{2}-\d{2}$/.test(chapterDay) ? chapterDay : null;
    return { shownText: bare.rest || lead2.rest.trim() || body, writtenDate: chapterDate(lead2.date) ?? bare.date ?? day };
  }
  const lifted = liftDate(body);
  return { shownText: lifted.rest, writtenDate: lifted.date };
}

// src/adapters/dashboard/web/views/search.ts
function searchView(src, q, limit = 25) {
  const store = src.store;
  const day = store.livedDay();
  const query = q.trim();
  if (query.length === 0)
    return { q: "", hits: [], close: [], total: 0, absent: NEVER };
  let raw;
  let journal2;
  let denied;
  try {
    raw = store.search(query, Math.max(limit * 2, store.countMemories() + 1));
    journal2 = new Set(store.list({ type: "episode" }));
    denied = new Set(store.deniedIds());
  } catch {
    return { q: query, hits: [], close: [], total: 0, absent: NONE };
  }
  const matched = raw.filter((hit) => !journal2.has(hit.id) && !denied.has(hit.id));
  const hits = [];
  for (const hit of matched) {
    const h = hitOf(store, hit.id, hit.score, day);
    if (h !== null)
      hits.push(h);
    if (hits.length >= limit)
      break;
  }
  const close = hits.length < CLOSE_BELOW ? closeMatches(store, query, new Set([...matched.map((h) => h.id), ...denied]), day) : [];
  return {
    q: query,
    hits,
    close,
    total: Math.max(hits.length, matched.length),
    absent: hits.length === 0 && close.length === 0 ? NONE : null
  };
}
function hitOf(store, id, score, day) {
  const row = store.row(id);
  if (row === undefined || isJournal(row))
    return null;
  const r = reveal(store, id, 100);
  let s = 0;
  let b = row.band;
  try {
    const physics = store.physicsOf(id);
    s = strength(physics, day);
    b = band(physics, day);
  } catch {}
  const chapter = isChapterMemory(row);
  const shown = shownOf(row.body, {
    chapter,
    learnedOn: row.learned_on,
    chapterDay: row.happened_on ?? null,
    absent: !r.present,
    absentLabel: r.text ?? r.label
  });
  return {
    id,
    score,
    text: r.text ?? r.label,
    kind: row.kind,
    band: b,
    strength: s,
    title: row.title === null || row.title.trim() === "" ? null : row.title.trim(),
    shown: shown.text || (r.text ?? r.label),
    date: shown.date,
    dateFrom: shown.dateFrom,
    core: row.promoted_identity === 1,
    protected: row.protected === 1,
    journal: chapter,
    feelings: feelingsShown(store, id)
  };
}
var CLOSE_BELOW = 5;
var CLOSE_MAX = 10;
var words3 = (text) => text.toLowerCase().split(/[^a-z0-9]+/).filter((t) => t.length >= 2);
var typosAllowed = (n) => n < 4 ? 0 : n < 7 ? 1 : 2;
function typoDistance(a, b, max) {
  if (Math.abs(a.length - b.length) > max)
    return max + 1;
  let prev2 = [];
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1;i <= a.length; i++) {
    const cur = [i];
    let best = i;
    for (let j = 1;j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let d = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1])
        d = Math.min(d, prev2[j - 2] + 1);
      cur.push(d);
      if (d < best)
        best = d;
    }
    if (best > max)
      return max + 1;
    prev2 = prev;
    prev = cur;
  }
  return prev[b.length];
}
function closeMatches(store, query, exact, day) {
  const wanted = [...new Set(words3(query))].filter((t) => typosAllowed(t.length) > 0 && !/^\d+$/.test(t));
  if (wanted.length === 0)
    return [];
  const found = [];
  let ids;
  try {
    ids = store.list({ archived: false }).filter((id) => !exact.has(id));
  } catch {
    return [];
  }
  for (const id of ids) {
    const row = store.row(id);
    if (row === undefined || row.type === "episode" || isJournal(row))
      continue;
    const own = new Set(words3(`${row.title ?? ""} ${row.body}`));
    let met = 0;
    let typos = 0;
    const matched = [];
    for (const t of wanted) {
      const max = typosAllowed(t.length);
      let best = null;
      for (const w of own) {
        if (w === t) {
          best = null;
          break;
        }
        const d = typoDistance(t, w, max);
        if (d <= max && (best === null || d < best.d))
          best = { w, d };
      }
      if (best !== null) {
        met += 1;
        typos += best.d;
        matched.push(best.w);
      }
    }
    if (met > 0)
      found.push({ id, met, typos, matched });
  }
  found.sort((a, b) => b.met - a.met || a.typos - b.typos || (a.id < b.id ? -1 : 1));
  const out = [];
  for (const f of found) {
    const h = hitOf(store, f.id, 0, day);
    if (h !== null)
      out.push({ ...h, matched: f.matched });
    if (out.length >= CLOSE_MAX)
      break;
  }
  return out;
}

// src/adapters/dashboard/web/views/activity.ts
function activityView(src, opts = {}) {
  const store = src.store;
  const limit = opts.limit ?? FEED_LIMIT;
  const filter = { limit: LOG_CEILING, order: "desc" };
  if (opts.name !== undefined && opts.name.length > 0)
    filter.name = opts.name;
  const all = store.eventLog(filter).reverse().filter((r) => r.name !== EVENTS_ROLLED_EVENT);
  const since = opts.sinceSeq;
  const lane = opts.lane;
  const inLane = (r) => lane === undefined || laneOf(r.name, payloadOf(r)) === lane;
  const events = since !== undefined ? all.filter((r) => r.seq > since).slice(opts.limit === undefined ? 0 : -Math.max(1, limit)).map((row) => narrate(store, row)) : opts.fold === true ? foldedNewest(store, all, limit, inLane) : newestIn(all, limit, inLane).map((row) => narrate(store, row));
  const lastSeq = all.length === 0 ? 0 : all[all.length - 1]?.seq ?? 0;
  const everLived = store.livedDay() > 0 || store.list().length > 0;
  const counts = eventCountsByName(src);
  const total = filter.name !== undefined ? counts.get(filter.name) ?? 0 : [...counts.values()].reduce((n, c) => n + c, 0);
  return {
    events,
    total,
    lastSeq,
    retentionDays: store.retentionDays,
    bound: `I keep events for ${store.retentionDays} days of use (the per-turn ones for ${Math.min(SHORT_RETENTION_DAYS, store.retentionDays)}, counted a day at a time before they go); older ones are swept unless a replay latch holds them. ` + "This is what I still have, not everything that ever happened.",
    absent: events.length === 0 ? everLived ? NONE : NEVER : null,
    vocabulary: DURABLE_EVENT_NAMES.map((name) => {
      const count = counts.get(name) ?? 0;
      return {
        name,
        count,
        description: DURABLE_EVENTS[name],
        absent: count === 0 ? NEVER : null,
        node: FLOW_NODES.find((nd) => eventsOfNode(nd.key).includes(name))?.key ?? null
      };
    })
  };
}
function newestIn(rows, limit, keep) {
  const out = [];
  for (let i = rows.length - 1;i >= 0 && out.length < limit; i--) {
    const r = rows[i];
    if (r !== undefined && keep(r))
      out.push(r);
  }
  return out;
}
function foldedNewest(store, rows, limit, keep) {
  const lines = [];
  let groups = 0;
  let last = null;
  for (let i = rows.length - 1;i >= 0; i--) {
    const r = rows[i];
    if (r === undefined || !keep(r))
      continue;
    const line = narrate(store, r);
    if (last === null || line.text !== last.text || line.name !== last.name) {
      groups += 1;
      if (groups > limit)
        break;
    }
    last = line;
    lines.push(line);
  }
  return mergeRepeats(lines);
}
function eventDetail(src, seq) {
  const store = src.store;
  for (const row of store.eventLog({ limit: LOG_CEILING, order: "desc" })) {
    if (row.seq === seq)
      return { found: true, event: narrate(store, row), when: localClock(row.at, store.zone()) };
  }
  return { found: false, event: null, when: null };
}

// src/adapters/dashboard/web/views/flow-view.ts
function flowView(src, feedLimit = 24) {
  const store = src.store;
  const rows = census(src).filter((r) => !r.schema);
  const day = store.livedDay();
  const activity = activityView(src, { limit: feedLimit });
  const counts = new Map;
  for (const v of activity.vocabulary) {
    if (v.node === null)
      continue;
    counts.set(v.node, (counts.get(v.node) ?? 0) + v.count);
  }
  const nodes = FLOW_NODES.map((node) => {
    const count = counts.get(node.key) ?? 0;
    const silent = eventsOfNode(node.key).length === 0 || count === 0;
    return {
      key: node.key,
      label: node.label,
      sub: node.sub,
      x: node.x,
      y: node.y,
      w: node.w,
      h: node.h,
      accent: node.accent,
      count,
      state: nodeState(src, node.key, count, rows.length, day),
      silent
    };
  });
  return {
    nodes,
    edges: FLOW_EDGES,
    lastSeq: activity.lastSeq,
    feed: activity.events,
    note: "Only particles mean activity. A still diagram is a still machine \u2014 nothing here drifts for decoration."
  };
}
function nodeState(src, key, count, memories, day) {
  const store = src.store;
  switch (key) {
    case "store":
      return memories === 0 ? NONE : `${memories} memories held`;
    case "physics":
      return day === 0 ? NEVER : `day ${day} on the clock`;
    case "associate": {
      let edges = 0;
      for (const id of store.list({ archived: false }))
        edges += store.edgesFrom(id).length;
      return edges === 0 ? NONE : `${edges} directed edges`;
    }
    case "prospective": {
      let armed = 0;
      let fired = 0;
      for (const id of store.list({ archived: false })) {
        for (const p of store.prospectiveFor(id)) {
          if (p.state === "fired")
            fired += 1;
          else
            armed += 1;
        }
      }
      return armed + fired === 0 ? NONE : `${armed} waiting \xB7 ${fired} fired`;
    }
    case "self": {
      const e = src.self.enumerate(day);
      return e.identity.length === 0 && e.protected.length === 0 ? NONE : `${e.identity.length} in the band \xB7 ${e.protected.length} permanent`;
    }
    case "wake": {
      const wake = src.self.wake();
      return wake.ok ? `${wake.bytes} bytes waiting` : NEVER;
    }
    case "schemas": {
      const entities = src.schemas.entities().length;
      return entities === 0 ? NONE : `${entities} entities`;
    }
    case "spans":
      return day === 0 ? NEVER : "silent by design";
    case "session": {
      const sessions = new Set;
      for (const name of eventsOfNode("session")) {
        for (const row of store.eventLog({ name, order: "desc", limit: LOG_CEILING }))
          if (row.ref !== null)
            sessions.add(row.ref);
      }
      for (const row of store.eventLog({ name: "recall.decision", order: "desc", limit: LOG_CEILING })) {
        if (row.ref !== null)
          sessions.add(row.ref);
      }
      try {
        for (const r of store.rolledDays().rows)
          for (const s of r.sessions)
            sessions.add(s);
      } catch {}
      return sessions.size === 0 ? day === 0 ? NEVER : NONE : `${sessions.size} sessions seen`;
    }
    case "remember":
      return memories === 0 ? day === 0 ? NEVER : NONE : `${memories} came through`;
    case "encode":
      if (count > 0)
        return `${count} recorded`;
      if (memories > 0)
        return `${memories} passed \xB7 no gate record for them`;
      return day === 0 ? NEVER : NONE;
    default:
      return count === 0 ? NEVER : `${count} recorded`;
  }
}
function nodeDetail(src, key, limit = 8) {
  const node = findNode(key);
  if (node === undefined) {
    return {
      found: false,
      key,
      label: "",
      what: "",
      analog: "",
      breaks: "",
      eventNames: [],
      noEventOfItsOwn: null,
      unloggedPath: null,
      recent: [],
      recentAbsent: NEVER,
      state: ""
    };
  }
  const store = src.store;
  const names = eventsOfNode(node.key);
  const rows = [];
  for (const name of names)
    rows.push(...store.eventLog({ name, order: "desc", limit: LOG_CEILING }));
  rows.sort((a, b) => a.seq - b.seq);
  const recent = rows.slice(-limit).reverse().map((row) => narrate(store, row));
  const everLived = store.livedDay() > 0 || store.list().length > 0;
  const counts = eventCountsByName(src);
  const recorded = names.reduce((n, name) => n + (counts.get(name) ?? 0), 0);
  return {
    found: true,
    key: node.key,
    label: node.label,
    what: node.what,
    analog: node.analog,
    breaks: node.breaks,
    eventNames: names,
    noEventOfItsOwn: NO_EVENT_OF_ITS_OWN[node.key] ?? null,
    unloggedPath: UNLOGGED_PATH[node.key] ?? null,
    recent,
    recentAbsent: recent.length === 0 ? names.length === 0 ? null : everLived ? NONE : NEVER : null,
    state: nodeState(src, node.key, recorded, memoriesHeld(src), store.livedDay())
  };
}

// src/adapters/dashboard/web/views/health.ts
var PAGE_CUT = /\[This page is (\d+) bytes; the wake shows the first (\d+)\./;
function pageCostOf(text) {
  const cut = PAGE_CUT.exec(text);
  if (cut !== null)
    return { whole: Number(cut[1]), shown: Number(cut[2]), rung: "cut" };
  const top = readPageTopLine(text);
  if (top === null || top.rung === "whole" || top.rung === "short")
    return null;
  return { whole: top.wholeBytes, shown: 0, rung: top.rung };
}
function wakeCosts(src, text, renderDay) {
  const page = pageCostOf(text);
  const dropped = new Set;
  try {
    const since = renderDay ?? src.store.livedDay();
    for (const row of src.store.eventLog({ name: "handoff.refused", sinceDay: since, order: "desc", limit: LOG_CEILING })) {
      if (payloadOf2(row.payload)["reason"] === "no-room")
        dropped.add(row.ref ?? `seq:${row.seq}`);
    }
  } catch {}
  const lastHere = new Set;
  try {
    const since = renderDay ?? src.store.livedDay();
    for (const row of src.store.eventLog({ name: LAST_HERE_NOROOM_EVENT, sinceDay: since, order: "desc", limit: LOG_CEILING })) {
      lastHere.add(row.ref ?? `seq:${row.seq}`);
    }
  } catch {}
  const work = new Set;
  try {
    const since = renderDay ?? src.store.livedDay();
    for (const row of src.store.eventLog({ name: WORK_OVERFLOW_EVENT, sinceDay: since, order: "desc", limit: LOG_CEILING })) {
      const p = payloadOf2(row.payload);
      if (p["cause"] === "room")
        work.add(typeof p["scope"] === "string" ? p["scope"] : `seq:${row.seq}`);
    }
  } catch {}
  let writerHeld = false;
  try {
    const last = src.self.pageWriterRuns({ limit: 1 })[0];
    if (last !== undefined) {
      const s = src.self.pageWriterStatus(last.about, src.self.calendarToday());
      writerHeld = s.outcome !== "revised" && s.outcome !== "nothing-to-say" && (s.run?.detail ?? "").trim() === "no-room";
    }
  } catch {
    writerHeld = false;
  }
  return { page, handoffs: dropped.size, lastHere: lastHere.size, work: work.size, writerHeld };
}
var NO_COSTS = { page: null, handoffs: 0, lastHere: 0, work: 0, writerHeld: false };
function wakeBudget(src) {
  const wake = src.self.wake();
  const render = lastRender(src);
  if (!wake.ok)
    return { ok: false, bytes: 0, budget: render?.budget ?? null, parts: [], trimmed: 0, trimmedFrom: [], costs: NO_COSTS };
  return {
    ok: true,
    bytes: wake.bytes,
    budget: render?.budget ?? null,
    parts: wakeParts(wake.text, src.self.page() !== null),
    trimmed: render?.trimmed ?? 0,
    trimmedFrom: (render?.trimmedLanes ?? []).map(wakePartLabel),
    costs: wakeCosts(src, wake.text, render?.day ?? null)
  };
}
var PHASE_GLOSS = {
  clock: "start the next day of use",
  decay: "let unused memories weaken",
  consolidate: "strengthen and promote what was used",
  prune: "let go of what fell to the floor",
  fade: "fade cards nothing mentions any more",
  dedup: "merge duplicates",
  versions: "tidy old versions",
  briefing: "write the next wake briefing",
  log: "sweep old log rows"
};
var CYCLE_LOOKBACK = 60;
function payloadOf2(raw) {
  if (raw === null)
    return {};
  try {
    const v = JSON.parse(raw);
    return v !== null && typeof v === "object" && !Array.isArray(v) ? v : {};
  } catch {
    return {};
  }
}
var REMOVAL_STAGES = new Set(["requested", "dark", "chased", "complete"]);
var ALWAYS_SHOWN = new Set([PRUNE_ARCHIVE_REASON, MERGE_ARCHIVE_REASON, REMOVED_BY_OWNER]);
var ARCHIVE_ITEMS_CAP = 200;
var ADAPTER_EVENTS = [
  "adapter.ask",
  "adapter.boundary",
  "adapter.recall",
  "adapter.wake.injected",
  "adapter.wake.delivered",
  "adapter.primacy.deliver",
  "adapter.primacy.standdown",
  "adapter.embed.backfill",
  "adapter.semantic.lag",
  "adapter.authorship.ask",
  "adapter.episode.ask"
];
var ADAPTER_NOTE = {
  "adapter.wake.injected": "bytes handed to the host, never the text",
  "adapter.wake.delivered": "whether the briefing actually arrived, checked at the first prompt or the first Stop",
  "adapter.recall": "how long recall took, when the adapter recorded it",
  "adapter.ask": "asked, paced out, or capped for the day",
  "adapter.authorship.ask": "historical \u2014 nothing writes this now",
  "adapter.episode.ask": "historical \u2014 nothing writes this now"
};
function healthView(src) {
  const store = src.store;
  const day = store.livedDay();
  const everLived = day > 0 || store.list().length > 0;
  const phases = CYCLE_PHASES.map((phase) => {
    const marker = readMarker(store, phase);
    if (marker.health === "torn") {
      return { phase, day: null, ago: null, torn: true, absent: "torn marker" };
    }
    if (marker.day === MARKER_UNSET)
      return { phase, day: null, ago: null, torn: false, absent: NEVER };
    return { phase, day: marker.day, ago: Math.max(0, day - marker.day), torn: false, absent: null };
  });
  const transitions = store.eventLog({ name: "band.transition", order: "desc", limit: LOG_CEILING });
  const symmetry = KINDS.map((kind) => {
    let up = 0;
    let down = 0;
    let unexplained = 0;
    for (const row of transitions) {
      if (row.payload === null)
        continue;
      try {
        const p = JSON.parse(row.payload);
        if (p.kind !== kind)
          continue;
        if (p.cause === "recurve")
          continue;
        if (p.direction === "up") {
          up += 1;
          if (p.cause === "unexplained")
            unexplained += 1;
        } else if (p.direction === "down")
          down += 1;
      } catch {
        continue;
      }
    }
    const verdict = symmetryCheck(kind, { up, down, unexplained });
    return { kind, up, down, unexplained, reason: verdict.reason, ok: verdict.reason === "within-expectation" };
  });
  const counts = eventCountsByName(src);
  const records = DURABLE_EVENT_NAMES.map((name) => {
    const count = counts.get(name) ?? 0;
    const adapter = ADAPTER_EVENTS.includes(name);
    return {
      name,
      gloss: DURABLE_EVENTS[name],
      count,
      absent: count === 0 ? NEVER : null,
      adapter,
      note: adapter ? ADAPTER_NOTE[name] ?? "counts and reasons; never text" : null
    };
  }).sort((a, b) => b.count === a.count ? 0 : b.count - a.count);
  const span = 21;
  const from = Math.max(0, day - span + 1);
  const days = Array.from({ length: Math.max(1, Math.min(span, day + 1)) }, (_, i) => from + i);
  const cells = [];
  for (const name of DURABLE_EVENT_NAMES) {
    const rows = store.eventLog({ name, sinceDay: from, order: "desc", limit: LOG_CEILING });
    const per = new Map;
    for (const row of rows)
      per.set(row.day, (per.get(row.day) ?? 0) + 1);
    for (const d of days) {
      const count = per.get(d) ?? 0;
      if (count > 0)
        cells.push({ day: d, name, count });
    }
  }
  const removals = store.removalRecord().map((x) => ({
    id: x.memory_id,
    label: reveal(store, x.memory_id, 72).label,
    stage: x.stage,
    actor: x.actor,
    reason: x.reason,
    at: x.at
  }));
  const newest = phases.reduce((m, p) => p.day === null ? m : m === null ? p.day : Math.max(m, p.day), null);
  const lastCycleRow = store.eventLog({ name: "sleep.cycle", order: "desc", limit: CYCLE_LOOKBACK }).find((row) => !isSleepCheck(payloadOf2(row.payload)));
  const cyclePhases = phases.map((p) => {
    const cadence = cadenceFor(p.phase);
    const state = p.torn ? "torn" : p.day === null ? "never" : p.day === newest ? "ran" : newest !== null && markerDue(p.day, newest, cadence) === "due" ? "behind" : "waiting";
    const nextInDays = state === "waiting" && p.day !== null ? Math.max(0, p.day + cadence - day) : null;
    return { phase: p.phase, gloss: PHASE_GLOSS[p.phase] ?? p.phase, state, day: p.day, nextInDays };
  });
  const cycleOn = lastCycleRow === undefined ? null : localDate(lastCycleRow.at, store.zone()) || null;
  const cycle = {
    day: newest,
    at: lastCycleRow === undefined ? null : lastCycleRow.at,
    on: cycleOn,
    today: cycleOn !== null && cycleOn === store.today(),
    ran: cyclePhases.filter((p) => p.state === "ran").length,
    waiting: cyclePhases.filter((p) => p.state === "waiting").length,
    total: cyclePhases.length,
    phases: cyclePhases
  };
  const archivedAt = new Map;
  const byReason = new Map;
  for (const id of store.list()) {
    const row = store.row(id);
    if (row === undefined || row.archived !== 1 || earlierHandoffOf(row) !== null)
      continue;
    const reason = row.archived_reason ?? "";
    if (reason === REMOVED_BY_OWNER)
      continue;
    archivedAt.set(id, row.updated_at ?? row.created_at ?? 0);
    const ids = byReason.get(reason) ?? [];
    ids.push(id);
    byReason.set(reason, ids);
  }
  const newestFirst = (ids, at) => [...ids].sort((a, b) => at(b) - at(a) || (a < b ? -1 : 1));
  const removedLatest = new Map;
  const denied = new Set(store.deniedIds());
  const ofHandoff = (id) => {
    const row = store.row(id);
    const of = row === undefined ? null : earlierHandoffOf(row);
    return of !== null && denied.has(of);
  };
  for (const r of removals)
    if (REMOVAL_STAGES.has(r.stage) && !ofHandoff(r.id))
      removedLatest.set(r.id, r);
  const removedIds = new Set(removedLatest.keys());
  for (const id of store.list()) {
    const row = store.row(id);
    if (row !== undefined && row.archived === 1 && row.archived_reason === REMOVED_BY_OWNER && !ofHandoff(id))
      removedIds.add(id);
  }
  const reasons = [];
  const memoryOf = (id) => {
    try {
      const meta = store.readProse(id).meta;
      const ep = meta["episodeId"];
      const chapter = meta["chapterSummary"] === undefined ? null : meta["chapter"];
      if (typeof ep === "string" && ep.length > 0 && typeof chapter === "number")
        return `episode:${ep}#${String(chapter)}`;
      return typeof ep === "string" && ep.length > 0 ? `episode:${ep}` : id;
    } catch {
      return id;
    }
  };
  const itemsOf = (ids) => {
    const items = [];
    const byMemory = new Map;
    let listed = 0;
    for (const id of newestFirst(ids, (x) => archivedAt.get(x) ?? 0)) {
      const key = memoryOf(id);
      const same = byMemory.get(key);
      if (same !== undefined) {
        same.times += 1;
        listed += 1;
        continue;
      }
      if (items.length >= ARCHIVE_ITEMS_CAP)
        break;
      const r = revealHere(store, id, 90);
      const item = { id, label: r.text ?? r.label, note: null, times: 1 };
      items.push(item);
      byMemory.set(key, item);
      listed += 1;
    }
    return { items, listed };
  };
  for (const [reason, phrase] of ARCHIVE_PHRASES) {
    if (reason === REMOVED_BY_OWNER) {
      const ids2 = [...removedIds];
      if (ids2.length === 0 && !ALWAYS_SHOWN.has(reason))
        continue;
      const items = newestFirst(ids2, (id) => removedLatest.get(id)?.at ?? 0).slice(0, ARCHIVE_ITEMS_CAP).map((id) => {
        const rec = removedLatest.get(id);
        return {
          id,
          label: rec?.label ?? reveal(store, id, 72).label,
          note: rec === undefined ? null : `${rec.stage} \xB7 by ${rec.actor}${rec.reason ? ` \xB7 ${rec.reason}` : ""}`,
          times: 1
        };
      });
      reasons.push({ reason, phrase, count: ids2.length, known: true, listed: items.length, items });
      continue;
    }
    const ids = byReason.get(reason) ?? [];
    byReason.delete(reason);
    if (ids.length === 0 && !ALWAYS_SHOWN.has(reason))
      continue;
    reasons.push({ reason, phrase, count: ids.length, known: true, ...itemsOf(ids) });
  }
  for (const [reason, ids] of byReason) {
    reasons.push({
      reason: reason === "" ? "(none)" : reason,
      phrase: unmappedArchiveWords(reason),
      count: ids.length,
      known: false,
      ...itemsOf(ids)
    });
  }
  const archive = { total: reasons.reduce((n, r) => n + r.count, 0), reasons };
  return {
    cycle,
    archive,
    wake: wakeBudget(src),
    phases,
    symmetry,
    records,
    heatmap: { days, names: [...DURABLE_EVENT_NAMES], cells },
    removals,
    removalsAbsent: removals.length === 0 ? everLived ? NONE : NEVER : null,
    blind: BLIND_SPOTS
  };
}
var BLIND_SPOTS = [
  {
    what: "What one cycle did.",
    why: "There is no durable per-cycle outcome record \u2014 the report goes back to its caller and is gone. What survives is each phase's completion marker and each row's archived-with-reason state, so every exit count on this page is SINCE BIRTH, never 'this cycle'."
  },
  {
    what: "A protected element I can no longer read.",
    why: "Protection is a flag on the row whose physics stopped reading, so a removed protected element simply leaves the list. The identity band is queryable and that half is recovered above; this half is not (INTERFACE-GAPS \xA73)."
  },
  {
    what: "Recall latency, unless an adapter recorded it.",
    why: "The core times its own surfacing race and reports it in the decision row. A turn whose adapter wrote no `adapter.recall` leaves no latency behind at all."
  },
  {
    what: "Anything older than the retention window.",
    why: "The event log is bounded telemetry, not canonical memory. Rows past the window are swept unless a replay latch holds them, so every count on this page is 'what I still have', not 'what ever happened'."
  },
  {
    what: "Whether a memory was ever actually useful to you.",
    why: "I record that the reply used it, which is the closest thing I have. Whether it helped is a judgement only you can make, and nothing here should be read as evidence of it."
  },
  {
    what: "Anything a host did not tell me.",
    why: "The wake bundle's arrival, the ask's outcome, the bytes injected \u2014 all of it reaches me only if the adapter wrote a row. Silence on this page is sometimes the adapter's silence, not the machine's."
  }
];

// src/adapters/dashboard/web/views/pulse.ts
function pulse(src) {
  const activity = activityView(src, { limit: 1 });
  return {
    day: src.store.livedDay(),
    memories: memoriesHeld(src),
    events: activity.total,
    lastSeq: activity.lastSeq
  };
}

// src/adapters/dashboard/web/views/subjects.ts
var SUBJECT_ORDER = ["person", "project", "place", "topic", "self"];
var KIND_WORDS = {
  person: "person",
  project: "project",
  place: "place",
  topic: "topic",
  self: "me"
};
var GROUP_WORDS = {
  person: "People",
  project: "Projects",
  place: "Places",
  topic: "Topics",
  self: "Me"
};
var BELIEFS_SHOWN = 12;
var SOURCES_SHOWN = 5;
var MEMORIES_SHOWN = 12;
var CLOUD_MAX = 60;
var NEAR_MAX = 6;
function metaOf(row) {
  try {
    const m = JSON.parse(row.meta);
    return typeof m === "object" && m !== null ? m : {};
  } catch {
    return {};
  }
}
function readSchemas(store) {
  const denied = new Set(store.deniedIds());
  const cards = [];
  const beliefs = [];
  for (const id of store.list({ type: "schema", archived: false })) {
    if (denied.has(id))
      continue;
    const row = store.row(id);
    if (row === undefined || row.body === "" || row.superseded_by !== null)
      continue;
    const meta = metaOf(row);
    if (meta["role"] === "entity") {
      const subjectKind = row.subject_kind ?? null;
      const name = typeof meta["name"] === "string" ? meta["name"].trim() : "";
      const aliases = Array.isArray(meta["aliases"]) ? meta["aliases"].filter((a) => typeof a === "string") : [];
      cards.push({
        id,
        name: name.length > 0 ? name : subjectKind === "self" ? "Me" : row.title ?? id,
        aliases,
        subjectKind,
        owner: row.kind === "self",
        row
      });
    } else if (meta["role"] === "belief" && typeof meta["entityId"] === "string") {
      const g = meta["groundedIn"];
      beliefs.push({
        id,
        entityId: meta["entityId"],
        groundedIn: Array.isArray(g) ? g.filter((x) => typeof x === "string") : [],
        row
      });
    }
  }
  return { cards, beliefs };
}
function tagKeysOf(card) {
  if (card.subjectKind === "self")
    return [];
  return [...new Set([card.name, ...card.aliases].map(normalizeTag).filter((t) => t.length > 0))];
}
function subjectByTag(cards, bySize) {
  let ordered = cards;
  if (bySize !== undefined) {
    const size = new Map(cards.map((c) => [c.id, bySize.memoriesNaming(c.id).length]));
    ordered = [...cards].sort((a, b) => (size.get(b.id) ?? 0) - (size.get(a.id) ?? 0));
  }
  const out = new Map;
  for (const c of ordered)
    for (const k of tagKeysOf(c))
      if (!out.has(k))
        out.set(k, c.id);
  return out;
}
function counted2(row) {
  return row !== undefined && row.archived === 0 && row.superseded_by === null && !isJournal(row);
}
function memoriesOf(store, card, beliefs, tagged) {
  const own = new Set([card.id, ...beliefs.filter((b) => b.entityId === card.id).map((b) => b.id)]);
  const via = new Map;
  for (const m of store.memoriesNaming(card.id))
    if (!own.has(m))
      via.set(m, "names");
  if (tagged) {
    for (const k of tagKeysOf(card)) {
      for (const m of store.memoriesTagged(k)) {
        if (own.has(m))
          continue;
        const was = via.get(m);
        via.set(m, was === undefined || was === "tag" ? "tag" : "both");
      }
    }
  }
  const found = [];
  const denied = new Set(store.deniedIds());
  for (const m of via.keys()) {
    const row = store.row(m);
    if (counted2(row) && !denied.has(m))
      found.push({ id: m, row });
  }
  return { via, found };
}
function cardWords2(body) {
  const text = body.split(`
`).filter((l) => !/^\s*#/.test(l)).join(`
`).trim();
  if (/^Born by mention on lived day \d+\.\s*Asserts nothing yet\.?$/i.test(text))
    return "";
  return text;
}
function hasTags(store) {
  return store.tagCounts({ limit: 1 }).length > 0;
}
function sizer(weights) {
  const lo = Math.sqrt(Math.min(...weights, Infinity));
  const hi = Math.sqrt(Math.max(...weights, 0));
  return (w) => hi <= lo ? 3 : 1 + Math.round((Math.sqrt(w) - lo) / (hi - lo) * 4);
}
function subjectsView(src) {
  const store = src.store;
  const { cards, beliefs } = readSchemas(store);
  const beliefCount = new Map;
  for (const b of beliefs)
    beliefCount.set(b.entityId, (beliefCount.get(b.entityId) ?? 0) + 1);
  const tagged = hasTags(store);
  const counts = tagged ? store.tagCounts() : [];
  const tagWeight = new Map(counts.map((c) => [c.tag, c.memories]));
  const every = cards.map((c) => ({
    id: c.id,
    name: c.name,
    kind: c.subjectKind,
    owner: c.owner,
    beliefs: beliefCount.get(c.id) ?? 0,
    memories: memoriesOf(store, c, beliefs, tagged).found.length,
    cards: 1
  }));
  every.sort((a, b) => b.memories - a.memories || b.beliefs - a.beliefs || a.name.localeCompare(b.name));
  const lead2 = new Map;
  const rows = [];
  for (const r of every) {
    const key = normalizeTag(r.name);
    const first = lead2.get(key);
    if (first !== undefined) {
      lead2.set(key, { ...first, cards: first.cards + 1 });
      continue;
    }
    lead2.set(key, r);
    rows.push(r);
  }
  for (let i = 0;i < rows.length; i++)
    rows[i] = lead2.get(normalizeTag(rows[i].name));
  const byId = new Map(cards.map((c) => [c.id, c]));
  const tagToSubject = subjectByTag(rows.map((r) => byId.get(r.id)).filter((c) => c !== undefined));
  const groups = [...SUBJECT_ORDER, null].map((kind) => ({
    kind,
    label: kind === null ? "Not sorted yet" : GROUP_WORDS[kind] ?? kind,
    subjects: rows.filter((r) => r.kind === kind)
  })).filter((g) => g.subjects.length > 0);
  const candidates = [];
  const worded = new Set;
  for (const r of rows) {
    const weight = r.memories + r.beliefs;
    const word = normalizeTag(r.name);
    if (weight === 0 || worded.has(word))
      continue;
    worded.add(word);
    candidates.push({ key: `s:${r.id}`, word: r.name, subject: r.id, kind: r.kind, weight });
  }
  for (const c of counts) {
    if (tagToSubject.has(c.tag))
      continue;
    candidates.push({ key: `t:${c.tag}`, word: c.tag, subject: null, kind: null, weight: c.memories });
  }
  candidates.sort((a, b) => b.weight - a.weight || a.word.localeCompare(b.word));
  const kept = candidates.slice(0, CLOUD_MAX);
  const keyOfTag = (tag) => {
    const s = tagToSubject.get(tag);
    return s === undefined ? `t:${tag}` : `s:${s}`;
  };
  const size = sizer(kept.map((k) => k.weight));
  const inCloud = new Set(kept.map((k) => k.key));
  const cloud = kept.map((k) => {
    let near = [];
    if (tagged) {
      const card = k.subject === null ? undefined : byId.get(k.subject);
      const own = card === undefined ? [k.word] : tagKeysOf(card);
      if (own.length > 0 && own.some((t) => tagWeight.has(t))) {
        near = [...new Set(store.tagNeighbours(own, { limit: NEAR_MAX * 2 }).map((n) => keyOfTag(n.tag)))].filter((key) => key !== k.key && inCloud.has(key)).slice(0, NEAR_MAX);
      }
    }
    return { ...k, size: size(k.weight), near };
  }).sort((a, b) => a.word.localeCompare(b.word, undefined, { sensitivity: "base" }));
  const everLived = store.livedDay() > 0;
  return {
    cloud,
    cloudMore: Math.max(0, candidates.length - kept.length),
    tagged,
    cloudAbsent: cloud.length > 0 ? null : everLived ? NONE : NEVER,
    groups,
    total: rows.length,
    beliefs: beliefs.length,
    self: store.selfSubject(),
    absent: rows.length > 0 ? null : everLived ? NONE : NEVER
  };
}
function beliefLine(store, b, day) {
  const physics = store.physicsOf(b.id);
  const filed = store.supportOf(b.id);
  const counted3 = new Set(filed.map((f) => f.memoryId));
  const sources = [];
  const ordered = [...filed].sort((x, y) => x.stance === y.stance ? y.day - x.day : x.stance === "support" ? -1 : 1);
  for (const f of ordered) {
    const r = reveal(store, f.memoryId, 140);
    sources.push({
      id: f.memoryId,
      text: r.text ?? r.label,
      present: r.present,
      stance: f.stance === "contrary" ? "contrary" : "support",
      route: f.route,
      day: f.day
    });
  }
  for (const g of b.groundedIn) {
    if (counted3.has(g))
      continue;
    counted3.add(g);
    const r = reveal(store, g, 140);
    sources.push({ id: g, text: r.text ?? r.label, present: r.present, stance: "cited", route: null, day: null });
  }
  const support = filed.filter((f) => f.stance !== "contrary");
  const days = new Set(support.map((f) => f.bornDay ?? f.day));
  const row = b.row;
  return {
    id: b.id,
    text: row.body.trim(),
    strength: strength(physics, day),
    band: band(physics, day),
    support: support.length,
    contrary: filed.length - support.length,
    supportDays: days.size,
    sources: sources.slice(0, SOURCES_SHOWN),
    sourcesMore: Math.max(0, sources.length - SOURCES_SHOWN),
    route: row.birth_route ?? null,
    confidence: row.confidence ?? null,
    about: row.about ?? null,
    bornDay: physics.birthDay,
    protected: physics.protected === true,
    core: physics.promotedIdentity === true,
    pressure: physics.pressure
  };
}
function subjectView(src, id) {
  const store = src.store;
  const wanted = id === "me" ? store.selfSubject() : id;
  if (wanted === null) {
    return { found: false, id, absent: `${NONE} \u2014 I have no page about myself yet; it is made with my first belief about me.` };
  }
  const { cards, beliefs } = readSchemas(store);
  const card = cards.find((c) => c.id === wanted);
  if (card === undefined) {
    if (store.row(wanted) === undefined)
      return { found: false, id, absent: "no subject has that id" };
    const r = reveal(store, wanted, 60);
    return { found: false, id, absent: r.present ? "that memory is not a subject" : r.label };
  }
  const day = store.livedDay();
  const tagged = hasTags(store);
  const lines = beliefs.filter((b) => b.entityId === card.id).map((b) => beliefLine(store, b, day));
  lines.sort((a, b) => b.strength - a.strength || b.support - a.support || (a.id < b.id ? -1 : 1));
  const { via, found } = memoriesOf(store, card, beliefs, tagged);
  found.sort((a, b) => b.row.birth_day - a.row.birth_day || (b.row.created_at ?? 0) - (a.row.created_at ?? 0) || (a.id < b.id ? 1 : -1));
  const memories = found.slice(0, MEMORIES_SHOWN).map(({ id: m, row }) => {
    const r = reveal(store, m, 200);
    const shown = shownOf(row.body, { chapter: false, learnedOn: row.learned_on, absent: !r.present, absentLabel: r.label });
    const t = row.title?.trim() ?? "";
    return {
      id: m,
      title: t.length > 0 ? t : null,
      text: shown.text,
      kind: row.kind,
      date: shown.date,
      dateFrom: shown.dateFrom,
      core: row.promoted_identity === 1,
      protected: row.protected === 1,
      feelings: feelingsShown(store, m),
      via: via.get(m) ?? "names",
      bornDay: row.birth_day
    };
  });
  const keys = tagKeysOf(card);
  let near = [];
  if (tagged && keys.length > 0) {
    const tagToSubject = subjectByTag(cards, store);
    near = store.tagNeighbours(keys, { limit: 12 }).map((n) => ({ tag: n.tag, together: n.together, subject: tagToSubject.get(n.tag) ?? null }));
  }
  const shownBeliefs = lines.slice(0, BELIEFS_SHOWN);
  return {
    found: true,
    id: card.id,
    name: card.name,
    aliases: card.aliases,
    kind: card.subjectKind,
    kindWords: card.subjectKind === null ? "not sorted yet" : KIND_WORDS[card.subjectKind] ?? card.subjectKind,
    owner: card.owner,
    self: card.subjectKind === "self",
    text: cardWords2(card.row.body),
    bornDay: card.row.birth_day,
    beliefs: shownBeliefs,
    beliefsMore: Math.max(0, lines.length - shownBeliefs.length),
    beliefsAbsent: lines.length > 0 ? null : NONE,
    memories,
    memoriesTotal: found.length,
    memoriesAbsent: found.length > 0 ? null : NONE,
    near,
    tagged,
    personCard: readPersonCard(store, card.owner ? OWNER_CARD_ID : card.id) === null ? null : card.owner ? OWNER_CARD_ID : card.id
  };
}
function tagView(src, raw) {
  const store = src.store;
  const tag = normalizeTag(raw);
  const ids = tag.length === 0 ? [] : store.memoriesTagged(tag);
  const denied = new Set(tag.length === 0 ? [] : store.deniedIds());
  const rows = ids.map((id) => ({ id, row: store.row(id) })).filter((x) => counted2(x.row) && !denied.has(x.id)).sort((a, b) => b.row.birth_day - a.row.birth_day || (a.id < b.id ? 1 : -1));
  const { cards } = readSchemas(store);
  const tagToSubject = subjectByTag(cards, store);
  return {
    tag,
    total: rows.length,
    memories: rows.slice(0, MEMORIES_SHOWN).map(({ id, row }) => {
      const r = reveal(store, id, 140);
      return { id, text: r.text ?? r.label, bornDay: row.birth_day };
    }),
    near: tag.length === 0 ? [] : store.tagNeighbours([tag], { limit: 10 }).map((n) => ({ tag: n.tag, together: n.together, subject: tagToSubject.get(n.tag) ?? null })),
    absent: rows.length > 0 ? null : NONE
  };
}

// src/adapters/dashboard/web/views/people.ts
var dateWords2 = dateWords;
function nameOf(row) {
  if (row === undefined)
    return "";
  try {
    const meta = JSON.parse(row.meta);
    if (meta !== null && typeof meta.name === "string" && meta.name.trim().length > 0)
      return meta.name.trim();
  } catch {}
  return (row.title ?? "").trim();
}
function topWords(s) {
  const e = s.ending;
  const heard = e === null ? "" : ((d) => d === null ? "" : ` (heard ${d})`)(dateWords2(e.date));
  const says = [
    e === null ? null : e.how === "died" ? e.sure ? "They have died." : `I think they may have died${heard}. Open a memory below if that's wrong.` : e.sure ? "You two have parted ways." : `I think you two may have parted ways${heard}.`,
    s.out === "asked" ? "You asked me not to bring them up." : null,
    s.confided ? "You told me some of this in confidence." : null
  ].filter((x) => x !== null);
  return says.length === 0 ? null : says.join(" ");
}
function shown(card, name, top, subject) {
  return {
    id: card.personId,
    name,
    owner: card.personId === OWNER_CARD_ID,
    kind: card.kind,
    relation: card.role,
    top,
    subject,
    facts: card.facts.map((f) => ({ id: f.id, text: f.text, saidBy: f.saidBy, date: f.date, who: f.who === true })),
    notes: card.notes.map((n) => ({ id: n.id, text: n.text, date: n.date })),
    best: card.best.map((b) => ({ id: b.id, title: b.title }))
  };
}
function peopleView(src) {
  const store = src.store;
  const writing = cardsWriting(store);
  const called = ownerName(src);
  const core = ownerCoreId(store);
  const heard = new Heard(store);
  const people = [];
  for (const id of new Set([OWNER_CARD_ID, ...cardPeople(store)])) {
    if (id === core)
      continue;
    const card = readPersonCard(store, id, { heard });
    if (card === null)
      continue;
    const owner = id === OWNER_CARD_ID;
    const name = owner ? called ?? "You" : nameOf(store.row(id)) || "(no name)";
    people.push(shown(card, name, topWords(card.signs), owner ? core : id));
  }
  const rank = (p) => p.owner ? 0 : p.kind === "person" ? 1 : 2;
  people.sort((a, b) => rank(a) - rank(b) || a.name.localeCompare(b.name) || (a.id < b.id ? -1 : 1));
  return { writing, people };
}
export { freshSource, keptReply, Dashboard, DREAM_LIMIT, dreamsView, mechanismsView, memoriesHeld, mechanismPanel, mechanismActivity, metaView, toMyVoice, homeCount, memoriesView, memoryListView, mindView, overviewView, homeView, feelingsLine, memoryWords, memoryDetail, searchView, activityView, eventDetail, flowView, nodeDetail, healthView, pulse, subjectsView, subjectView, tagView, peopleView };
