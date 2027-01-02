// @bun
import {
  BESIDE_OVERDUE_MS,
  CLAIM_LEASE_MS,
  besideWaiting,
  chasedUnsaid,
  claimHold,
  claimUnfinished,
  dueHolds,
  nextHoldAt,
  noteBeside,
  removalRefusal,
  unfinishedErases
} from "./chunk-317e8952.js";
import {
  chaseSidebarStatus
} from "./chunk-5ff42320.js";
import {
  OWNER_ITEMS_KEY,
  forgetOwedItems
} from "./chunk-7de5b283.js";
import {
  forgetErased
} from "./chunk-d277f789.js";
import {
  daySummaries,
  journalFilesFor,
  syncJournalCopy
} from "./chunk-752a0cfc.js";
import {
  SpanBuffer,
  keyFor,
  strikeSpans
} from "./chunk-1dce11a4.js";
import {
  clearCarries
} from "./chunk-db8e1fe7.js";
import {
  NO_MENTIONS,
  findMentions
} from "./chunk-5ec37d9b.js";
import {
  readSelfPage
} from "./chunk-2a101a31.js";
import {
  chaseRemoved,
  exactCopiesOf,
  holdCardFacts,
  indexOwedSince,
  otherWordsOf
} from "./chunk-797d98c2.js";
import {
  indexTerms
} from "./chunk-f6b7d8de.js";
import {
  foldWal,
  isLocked,
  openDb,
  paths,
  rowTombstoned
} from "./chunk-04a2ee62.js";

// src/adapters/cli/removal.ts
import { existsSync, readFileSync, readdirSync, statSync as statSync2 } from "fs";
import { join, relative } from "path";

// src/core/store/write-ahead.ts
import { closeSync, fstatSync, openSync, readSync, statSync } from "fs";
var HEADER = 32;
var FRAME_HEADER = 24;
function read(database, fn) {
  if ((statSync(`${database}-wal`, { throwIfNoEntry: false })?.size ?? 0) < HEADER)
    return null;
  const fd = openSync(`${database}-wal`, "r");
  try {
    const head = Buffer.alloc(HEADER);
    if (readSync(fd, head, 0, HEADER, 0) < HEADER)
      return null;
    return fn(fd, fstatSync(fd).size, head.subarray(16, 24), head.readUInt32BE(8));
  } finally {
    closeSync(fd);
  }
}
function walRound(database) {
  return read(database, (_fd, _size, salts) => salts.toString("hex"));
}
function pastRound(database, round, overwritten = false) {
  const past = read(database, (fd, size, salts, page) => {
    if (salts.toString("hex") === round || page < 512)
      return false;
    const its = Buffer.alloc(8);
    const frame = FRAME_HEADER + page;
    for (let i = Math.ceil((size - HEADER) / frame) - 1;i >= 0; i -= 1) {
      if (readSync(fd, its, 0, 8, HEADER + i * frame + 8) < 8)
        continue;
      if (!its.equals(salts) && !(overwritten && its.every((b) => b === 0)))
        return false;
    }
    return true;
  });
  return past ?? true;
}

// src/adapters/cli/removal.ts
function gone(store, id) {
  const row = store.row(id);
  return row === undefined || rowTombstoned(row);
}
function doomedProse(store, id) {
  try {
    return store.readProse(id);
  } catch {
    return store.heldProse(id) ?? store.unfinishedProse(id);
  }
}
var SPANS_BLIND = "this removal did not reach it, and a later backup would copy it (export would not).";
var JOURNAL_STILL_THERE = "journal/ \u2014 it is a derived copy, and deleting that file by hand loses nothing";
function olderCopiesNote(storeDir) {
  const snapshots = join(storeDir, "..", "snapshots");
  let copies = 0;
  try {
    copies = readdirSync(snapshots).length;
  } catch {}
  return `snapshots and backups TAKEN BEFORE TODAY still hold these words, and the journal ones hold them as plain markdown` + (copies === 0 ? ` \u2014 none in the default location (${relative(storeDir, snapshots)}), and a location set in your host configuration is not visible from this console.` : ` \u2014 ${copies} cop${copies === 1 ? "y" : "ies"} in the default location (${relative(storeDir, snapshots)}), plus anywhere else you have taken one.`) + " A removal does not reach into them; they are yours to delete. Snapshots taken from today carry no journal/ at all.";
}
function jsonlUnder(root) {
  if (!existsSync(root))
    return [];
  const out = [];
  const walk = (at) => {
    for (const name of readdirSync(at).sort()) {
      const full = join(at, name);
      if (statSync2(full).isDirectory())
        walk(full);
      else if (name.endsWith(".jsonl") || name.endsWith(".jsonl.striking"))
        out.push(full);
    }
  };
  walk(root);
  return out;
}
function spanLinesIn(path, hashes, needle) {
  const none = { byHash: 0, byTextJot: 0, byTextOther: 0 };
  let text;
  try {
    text = readFileSync(path, "utf8");
  } catch {
    return none;
  }
  let byHash = 0;
  let byTextJot = 0;
  let byTextOther = 0;
  let parsedAny = false;
  for (const line of text.split(`
`)) {
    if (line.trim().length === 0)
      continue;
    try {
      const record = JSON.parse(line);
      if (typeof record.text !== "string")
        continue;
      parsedAny = true;
      if (typeof record.hash === "string" && hashes.has(record.hash))
        byHash += 1;
      else if (needle !== null && record.text.includes(needle)) {
        if (record.kind === "jot" && record.text.trim() === needle)
          byTextJot += 1;
        else
          byTextOther += 1;
      }
    } catch {}
  }
  if (byHash === 0 && byTextJot === 0 && byTextOther === 0 && !parsedAny && needle !== null && text.includes(needle)) {
    return { byHash: 0, byTextJot: 0, byTextOther: 1 };
  }
  return { byHash, byTextJot, byTextOther };
}
function chaseHashes(store, doc, row) {
  const scope = typeof row?.origin_scope === "string" && row.origin_scope.length > 0 ? row.origin_scope : null;
  const hashes = new Set;
  const origin = doc?.meta?.["origin"];
  if (origin !== null && typeof origin === "object") {
    const spanHash = origin.spanHash;
    if (typeof spanHash === "string" && spanHash.length > 0)
      hashes.add(spanHash);
  }
  const ref = typeof row?.origin_ref === "string" && row.origin_ref.length > 0 ? row.origin_ref : null;
  if (ref !== null && scope !== null) {
    const coverage = join(store.dir, "spans", keyFor(scope), "coverage.jsonl");
    if (existsSync(coverage)) {
      let text = "";
      try {
        text = readFileSync(coverage, "utf8");
      } catch {
        text = "";
      }
      for (const line of text.split(`
`)) {
        if (line.trim().length === 0)
          continue;
        try {
          const mark = JSON.parse(line);
          if (mark.own !== true)
            continue;
          if (mark.proposalId !== ref)
            continue;
          if (typeof mark.spanHash === "string")
            hashes.add(mark.spanHash);
        } catch {}
      }
    }
  }
  return { scope, hashes: [...hashes] };
}
function keptHashes(store, row, hashes, struck) {
  const scope = typeof row?.origin_scope === "string" && row.origin_scope.length > 0 ? row.origin_scope : null;
  if (scope === null)
    return null;
  const proposal = typeof row?.origin_ref === "string" && row.origin_ref.length > 0 ? row.origin_ref : null;
  const own = new Set(hashes);
  const at = join("spans", keyFor(scope));
  const holds = (name, mine) => {
    try {
      return readFileSync(join(store.dir, at, name), "utf8").split(`
`).some((line) => {
        if (line.trim().length === 0)
          return false;
        try {
          return mine(JSON.parse(line));
        } catch {
          return false;
        }
      });
    } catch {
      return false;
    }
  };
  const isOwn = (h) => typeof h === "string" && own.has(h);
  const files = [
    ...holds("proposals.jsonl", (r) => proposal !== null && r["id"] === proposal) ? ["proposals.jsonl"] : [],
    ...holds("coverage.jsonl", (r) => isOwn(r["spanHash"])) ? ["coverage.jsonl"] : [],
    ...struck || holds("consumed.jsonl", (r) => isOwn(r["hash"])) ? ["consumed.jsonl"] : []
  ];
  if (files.length === 0)
    return null;
  return `spans hashes: ${files.join(", ")} under ${at}/ keep${files.length === 1 ? "s" : ""} a hash of this memory's words, not the words, so that a late write-up in the same folder doesn't save them again.`;
}
function spanResidue(store, targetId, body, hashes = [], opts = {}) {
  const row = store.row(targetId);
  const source = typeof row?.source === "string" && row.source.length > 0 ? row.source : null;
  const scope = typeof row?.origin_scope === "string" && row.origin_scope.length > 0 ? row.origin_scope : null;
  const spansRoot = join(store.dir, "spans");
  const scopeDir = scope === null ? spansRoot : join(spansRoot, keyFor(scope));
  const files = jsonlUnder(scopeDir);
  const rel = (path) => relative(store.dir, path);
  const named = scope === null ? "spans/" : `${rel(scopeDir)}/`;
  const none = (state, line, extra = {}) => ({
    surface: "spans",
    state,
    path: null,
    count: 0,
    echoes: 0,
    matchedBy: "none",
    candidates: [],
    line,
    ...extra
  });
  if (files.length === 0) {
    return none("not-applicable", `spans: not applicable \u2014 there is no capture buffer at ${named} for this memory, so nothing of it rode one.`);
  }
  const needle = body.trim().length > 0 ? body.trim() : null;
  const keys = new Set(hashes);
  const contentAllowed = keys.size === 0 && needle !== null;
  const contentScoped = contentAllowed && (scope !== null || opts.crossScopeContent === true);
  let count = 0;
  let echoes = 0;
  let first = null;
  const candidates = [];
  for (const file of files) {
    const hits = spanLinesIn(file, keys, needle);
    const exact = keys.size > 0 ? 0 : hits.byTextJot;
    const mine = keys.size > 0 ? hits.byHash : contentScoped ? hits.byTextJot : 0;
    echoes += keys.size > 0 ? hits.byTextJot + hits.byTextOther : hits.byTextOther;
    if (!contentScoped && exact > 0)
      candidates.push({ file: rel(file), lines: exact });
    if (mine === 0)
      continue;
    count += mine;
    if (first === null)
      first = rel(file);
  }
  const echoNote = echoes === 0 ? "" : ` ${echoes} line${echoes === 1 ? "" : "s"} of conversation under ${named} quote${echoes === 1 ? "s" : ""} these words \u2014 transcript, not this memory's own capture, and left alone here; retention deletes a session's captured text 3 days after it is written up and ended, and never keeps it more than 14 days, so ${echoes === 1 ? "it goes" : "they go"} then (backups made since 2026-10-13 hold none of it).`;
  if (first !== null) {
    const where = count === 1 ? first : `${first} (and ${count - 1} more line${count === 2 ? "" : "s"})`;
    const how = keys.size > 0 ? "matched by the span hash its mint recorded" : opts.crossScopeContent === true && scope === null ? "matched by content across every scope, on your say-so (--strike-by-content-across-scopes)" : "matched by content \u2014 a jot whose whole text is this memory's body";
    return {
      surface: "spans",
      state: "held",
      path: first,
      count,
      echoes,
      matchedBy: keys.size > 0 ? "hash" : "content",
      candidates: [],
      line: `${where} \u2014 the raw capture buffer holds this memory's words (${how}); the removal strikes them out of it.${echoNote}`
    };
  }
  if (candidates.length > 0) {
    const total = candidates.reduce((n, c) => n + c.lines, 0);
    const where = candidates.map((c) => `${c.file} (${c.lines})`).join(", ");
    return {
      surface: "spans",
      state: "unknown",
      path: named,
      count: 0,
      echoes,
      matchedBy: "none",
      candidates,
      line: `${named} \u2014 this memory's provenance records no scope and no span hash, so a chase by content would have to visit EVERY project on this machine. NOT done: ${total} jot line${total === 1 ? "" : "s"} whose whole text is this memory's body would have matched, in ${where}. Look, then re-run with --strike-by-content-across-scopes if they are yours to remove; until then ${SPANS_BLIND}${echoNote}`
    };
  }
  if (needle === null && keys.size === 0) {
    return none("unknown", `${named} \u2014 the prose is already gone and no span hash was recorded, so this console cannot tell whether the words rode the buffer; if they did, ${SPANS_BLIND}${echoNote}`, { echoes, path: named });
  }
  if (keys.size > 0) {
    return none("not-applicable", echoes === 0 ? `spans: not applicable \u2014 this memory's own span is named in its provenance, and no line under ${named} still carries it.` : `spans: not applicable \u2014 this memory's own capture is already gone from ${named}.${echoNote}`, { echoes });
  }
  if (source === "authored") {
    return none("unknown", `${named} \u2014 this memory came through the jot door, so its words rode the buffer; no jot there matches them now, and this console cannot prove the capture is gone; if one survives, ${SPANS_BLIND}${echoNote}`, { echoes, path: named });
  }
  if (source === null) {
    return none("unknown", `${named} \u2014 unknown whether the words rode the buffer: this memory's provenance was never recorded, and a buffer exists; if a jot is there, ${SPANS_BLIND}${echoNote}`, { echoes, path: named });
  }
  return none("not-applicable", `spans: not applicable \u2014 a '${source}' memory is not captured as a jot, and no jot under ${named} holds its words.${echoNote}`, { echoes });
}
var JOURNAL_ECHO_SCAN_MAX = 2000;
function folded(text) {
  return text.replace(/\s+/g, " ").trim();
}
function journalEcho(store, targetId, body, doc, opts) {
  const ids = [];
  const linked = doc?.meta?.["episodeId"];
  if (typeof linked === "string" && linked.length > 0 && linked !== targetId) {
    const row = store.row(linked);
    if (row !== undefined && row.type === "episode" && !rowTombstoned(row))
      ids.push(linked);
  }
  const needle = folded(body);
  let episodes;
  try {
    episodes = store.list({ type: "episode" });
  } catch {
    return { ids, checked: 0, total: 0 };
  }
  if (needle.length === 0)
    return { ids, checked: episodes.length, total: episodes.length };
  const cap = Math.max(0, opts.echoScanMax ?? JOURNAL_ECHO_SCAN_MAX);
  let checked = 0;
  for (const id of episodes) {
    if (checked >= cap)
      break;
    checked += 1;
    if (id === targetId || ids.includes(id))
      continue;
    try {
      const row = store.row(id);
      if (row === undefined || rowTombstoned(row))
        continue;
      if (folded(store.readProse(id).body).includes(needle))
        ids.push(id);
    } catch {}
  }
  return { ids, checked, total: episodes.length };
}
function planRemoval(store, targetId, opts = {}) {
  const none = (reason) => ({
    targetId,
    valid: false,
    reason,
    contamination: [],
    surfaces: [],
    spans: {
      surface: "spans",
      state: "not-applicable",
      path: null,
      count: 0,
      echoes: 0,
      matchedBy: "none",
      candidates: [],
      line: "spans: not applicable \u2014 there is nothing here to have ridden the buffer."
    },
    spanChase: { scope: null, hashes: [], byContent: false },
    unchasable: [],
    leftAlone: [],
    mentions: NO_MENTIONS,
    copies: [],
    reminder: null,
    otherWords: []
  });
  const refusal = removalRefusal(store, targetId, opts.finish === true ? { finish: true } : {});
  if (refusal !== null)
    return none(refusal);
  const row = store.row(targetId);
  if (row === undefined)
    return none("unknown-id");
  let body = "";
  let doc = null;
  const read2 = doomedProse(store, targetId);
  if (read2 !== null) {
    body = read2.body;
    doc = read2;
  }
  const chase = chaseHashes(store, doc, row);
  const copyIds = opts.asCopy === true ? [] : exactCopiesOf(store, targetId, opts.finish === true ? { finish: true } : {});
  const copies = copyIds.map((c) => planRemoval(store, c, { ...opts, asCopy: true, finish: false })).filter((p) => p.valid);
  const otherWords = opts.asCopy === true ? [] : otherWordsOf(store, targetId, copyIds);
  const contamination = [];
  if (body.trim().length > 0) {
    for (const hit of store.search(body, 20)) {
      if (hit.id !== targetId)
        contamination.push(hit.id);
    }
  }
  const versions = store.versions(targetId);
  const earlier = store.earlierHandoffs(targetId).filter((e) => !gone(store, e.id)).length;
  const edges = store.edgesFrom(targetId);
  const prospective = store.prospectiveFor(targetId);
  const spans = spanResidue(store, targetId, body, chase.hashes, opts);
  const hashesKept = keptHashes(store, row, chase.hashes, spans.state === "held");
  const ownJournalFiles = journalFilesFor(store.dir, targetId).length;
  const journalEchoes = journalEcho(store, targetId, body, doc, opts);
  const days = (() => {
    try {
      return daySummaries(store, { unhidden: true }).map((d) => ({ about: d.about, text: d.text }));
    } catch {
      return [];
    }
  })();
  const mentions = findMentions(store, targetId, read2 === null ? null : { title: read2.title ?? null, body: read2.body }, readSelfPage(store), days);
  return {
    targetId,
    valid: true,
    reason: "ok",
    mentions,
    copies,
    reminder: row.event_date,
    otherWords,
    contamination,
    surfaces: [
      { surface: "prose", count: 1 },
      { surface: "versions", count: versions.length },
      ...earlier === 0 ? [] : [{ surface: "earlier versions of this handoff", count: earlier }],
      { surface: "edges", count: edges.length },
      { surface: "prospective", count: prospective.length },
      { surface: "operational rows", count: 1 },
      { surface: "cache", count: 1 },
      { surface: "journal", count: ownJournalFiles },
      ...spans.state === "unknown" ? [] : [{ surface: "spans", count: spans.count }]
    ],
    spans,
    spanChase: {
      scope: chase.scope,
      hashes: chase.hashes,
      byContent: chase.hashes.length === 0 && body.trim().length > 0 && (chase.scope !== null || opts.crossScopeContent === true)
    },
    unchasable: spans.state === "unknown" ? [spans.line] : [],
    leftAlone: [
      ...spans.echoes > 0 ? [
        `spans echo: ${spans.echoes} line${spans.echoes === 1 ? "" : "s"} of conversation quoting these words \u2014 transcript, not this memory's capture. Left on purpose. Nothing prunes the buffer today, so ${spans.echoes === 1 ? "it stays" : "they stay"} there.`
      ] : [],
      ...hashesKept === null ? [] : [hashesKept],
      ...journalEchoes.ids.length > 0 ? [
        `journal echo: ${journalEchoes.ids.length} episode${journalEchoes.ids.length === 1 ? "" : "s"} whose chapters quote these words \u2014 the counterpart's own account of those days, not this memory. Left on purpose, row and markdown copy alike, so ${journalEchoes.ids.length === 1 ? "that .md under journal/ still holds the words" : "those .md files under journal/ still hold the words"}, and any snapshot or backup already taken holds them too. To take one as well: ${journalEchoes.ids.map((id) => `counterparts remove ${id} --confirm`).join(" \xB7 ")}`
      ] : [],
      ...journalEchoes.checked < journalEchoes.total ? [
        `journal echo check was BOUNDED: checked ${journalEchoes.checked} of ${journalEchoes.total} episodes, so an episode past that quoting these words is not named above. 'counterparts export --out <dir> --markdown --plaintext' writes every chapter out if you want to look yourself.`
      ] : [],
      ...row.type === "episode" || journalEchoes.ids.length > 0 ? [olderCopiesNote(store.dir)] : []
    ]
  };
}
function ownerRemoval(store, request, opts = {}) {
  const emit = opts.onEvent ?? (() => {});
  const notes = [];
  const append = (stage, addendum, memoryId = request.targetId) => {
    const because = memoryId === request.targetId ? request.reason : `${request.reason} [with ${request.targetId}]`;
    const note = {
      memoryId,
      stage,
      actor: request.actor,
      reason: withReason(because, addendum)
    };
    if (stage === "complete")
      store.appendRemovalRecord(note, { unless: saidSo(store, memoryId) });
    else
      store.appendRemovalRecord(note);
    notes.push(note);
    if (told === null)
      emit("cli.removal.stage", { stage, target: memoryId });
    else
      told.push({ stage, target: memoryId });
  };
  let told = null;
  const plan = planRemoval(store, request.targetId, {
    ...opts.crossScopeContent === undefined ? {} : { crossScopeContent: opts.crossScopeContent },
    ...opts.finish === true ? { finish: true } : {}
  });
  if (!plan.valid) {
    throw new Error(`removal refused: ${plan.reason}`);
  }
  if (opts.claimed !== true && store.holdState(request.targetId) !== null) {
    if (!claimHold(store, request.targetId, store.now(), { actor: request.actor, console: true })) {
      if (store.holdState(request.targetId) !== null)
        throw new Error("removal refused: being-erased");
      if (store.deniedIds().includes(request.targetId))
        throw new Error("removal refused: already-removed");
    }
  }
  let targets = [plan, ...plan.copies];
  if (opts.finish !== true)
    append("requested");
  const doomedBodies = new Map;
  let doomedText = "";
  for (const t of targets) {
    const doomed = doomedProse(store, t.targetId);
    if (doomed === null)
      continue;
    doomedBodies.set(t.targetId, doomed.body.trim());
    doomedText += `${doomed.title ?? ""}
${doomed.body}
`;
  }
  const earlier = store.earlierHandoffs().filter((e) => (e.of === request.targetId || gone(store, e.of)) && !gone(store, e.id));
  for (const e of earlier)
    doomedText += `${store.row(e.id)?.title ?? ""}
${store.row(e.id)?.body ?? ""}
`;
  const before = store.noteRows(doomedText);
  const said = told = [];
  store.removalStep(() => {
    const copies = new Set(plan.copies.length === 0 ? [] : exactCopiesOf(store, request.targetId, opts.finish === true ? { finish: true } : {}));
    targets = [plan, ...plan.copies.filter((c) => copies.has(c.targetId))];
    if (opts.finish !== true)
      append("dark");
    for (const c of targets.slice(1))
      for (const stage of ["requested", "dark"])
        append(stage, undefined, c.targetId);
  });
  told = null;
  for (const t of said)
    emit("cli.removal.stage", t);
  const copyIds = targets.slice(1).map((c) => c.targetId);
  const chased = [];
  const unchased = [...new Set(targets.flatMap((t) => t.unchasable))];
  const leftAlone = [...new Set(targets.flatMap((t) => t.leftAlone))];
  for (const t of targets) {
    const doomedBody = doomedBodies.get(t.targetId) ?? "";
    if (t.spans.state === "held") {
      try {
        const buffer = new SpanBuffer({ dir: store.dir, day: () => store.livedDay() });
        const report = strikeSpans(buffer, {
          scope: t.spanChase.scope,
          hashes: t.spanChase.hashes,
          ...t.spanChase.byContent && doomedBody.length > 0 ? { predicate: (text) => text.trim() === doomedBody } : {}
        });
        if (report.reason === "STRUCK") {
          chased.push(`spans(${report.struck} line${report.struck === 1 ? "" : "s"} in ${report.files.length} file${report.files.length === 1 ? "" : "s"})`);
          if (report.ledgered > 0) {
            chased.push(`spans ledger(${report.ledgered} hash${report.ledgered === 1 ? "" : "es"} kept in consumed.jsonl so nothing re-captures the words)`);
          }
          if (report.touchedClaim)
            chased.push("spans claim file(rewritten; a restore cannot put it back)");
          emit("cli.removal.spans", {
            struck: report.struck,
            files: report.files.length,
            ledgered: report.ledgered,
            byHash: t.spanChase.hashes.length > 0
          });
          if (report.recovered > 0) {
            chased.push(`spans recovered(${report.recovered} line${report.recovered === 1 ? "" : "s"} folded back out of a crashed strike's aside)`);
          }
        } else {
          unchased.push(`spans (${report.reason}) \u2014 the strike did not run; ${t.spans.path ?? "the capture buffer"} still holds this memory's words, and ${SPANS_BLIND}`);
        }
      } catch {
        unchased.push(`spans (threw) \u2014 the strike did not run; ${t.spans.path ?? "the capture buffer"} still holds this memory's words, and ${SPANS_BLIND}`);
      }
    }
  }
  const earlierGone = [];
  for (const e of earlier) {
    try {
      const record = (stage) => {
        store.appendRemovalRecord({ memoryId: e.id, stage, actor: request.actor, reason: `${request.reason} [with ${e.of}]` });
      };
      record("dark");
      chaseRemoved(store, e.id, request.actor);
      earlierGone.push(e);
    } catch {}
  }
  if (earlierGone.length > 0)
    chased.push(`earlier versions of this handoff(${String(earlierGone.length)})`);
  if (earlierGone.length < earlier.length)
    unchased.push(`earlier versions of this handoff (${String(earlier.length - earlierGone.length)})`);
  const missed = unchased.length;
  try {
    const report = chaseRemoved(store, request.targetId, request.actor, copyIds, missedWords(missed));
    for (const surface of report.removed)
      chased.push(`${surface.surface}(${surface.count})`);
    for (const surface of report.neutralized) {
      chased.push(`${surface.surface}(${surface.count}, tombstoned)`);
    }
    if (copyIds.length > 0)
      chased.push(`joined copies(${copyIds.length}, erased with it: ${copyIds.join(", ")})`);
    for (const t of targets) {
      notes.push({ memoryId: t.targetId, stage: "chased", actor: request.actor });
      emit("cli.removal.stage", { stage: "chased", target: t.targetId });
    }
  } catch {
    unchased.push("operational rows");
  }
  const unfinished = targets.map((t) => t.targetId).filter((id) => wordsLeft(store, id));
  const ids = [...targets.map((t) => t.targetId), ...earlierGone.map((e) => e.id)];
  const soFar = unchased.length;
  const left = [];
  const pass = {
    store,
    ids,
    terms: indexTerms(doomedText),
    mark: before,
    echoed: plan.leftAlone.some((line) => line.startsWith("journal echo:")),
    chased,
    left,
    ...opts.wait === undefined ? {} : { wait: opts.wait },
    ...opts.onStep === undefined ? {} : { onStep: opts.onStep }
  };
  follow(pass, (step) => step.files !== true);
  if (opts.later === undefined)
    follow(pass, (step) => step.files === true);
  const finish = (all) => {
    const left2 = all.filter((l) => l.round === undefined);
    const rounds = besideRounds(all);
    const waits = ids.filter((id) => left2.some((l) => l.id === undefined || l.id === id));
    if (rounds !== null) {
      for (const id of ids)
        if (![...unfinished, ...waits].includes(id))
          noteBeside(store, id, request.actor, rounds, { unless: saidSo(store, id), at: request.requestedAt });
      emit("cli.removal.beside", { target: request.targetId, chased: chased.length, unchased: soFar });
      if (waits.length === 0 && unfinished.length === 0)
        return soFar;
    }
    const over = rounds === null;
    for (const t of targets)
      if (over && ![...unfinished, ...waits].includes(t.targetId))
        append("complete", missedWords(missed), t.targetId);
    for (const e of earlierGone)
      if (over && !waits.includes(e.id))
        store.appendRemovalRecord({ memoryId: e.id, stage: "complete", actor: request.actor, reason: withReason(`${request.reason} [with ${e.of}]`, missedWords(missed)) }, { unless: saidSo(store, e.id) });
    tellLeft(emit, waits, left2);
    emit(unfinished.length > 0 ? "cli.removal.unfinished" : waits.length > 0 ? "cli.removal.waits" : "cli.removal.complete", {
      target: request.targetId,
      chased: chased.length,
      unchased: soFar + left2.length,
      contamination: plan.contamination.length,
      ...copyIds.length === 0 ? {} : { copies: copyIds.length }
    });
    return soFar + left2.length;
  };
  if (opts.later === undefined)
    finish(left);
  else
    opts.later.push({ ids, left, finish });
  unchased.push(...left.map((l) => l.line));
  return { chased, unchased, leftAlone, notes, ...unfinished.length === 0 ? {} : { unfinished }, ...left.length === 0 ? {} : { waits: true } };
}
var FILES = { store: paths.operational, index: paths.cache };
function besideRounds(left) {
  const rounds = left.flatMap((l) => l.round === undefined ? [] : [[l.step.split(" ")[0], l.round]]);
  return rounds.length === 0 ? null : Object.fromEntries(rounds);
}
var AFTER = [
  {
    name: "card facts",
    failed: "facts on a person's card that were written from it",
    run: (a) => void holdCardFacts(a.store, a.ids)
  },
  {
    name: "cards",
    failed: "the ids a person's card keeps",
    run: (a) => forgetErased(a.store)
  },
  {
    name: "journal",
    failed: `journal (threw) \u2014 the markdown copy may still be under ${JOURNAL_STILL_THERE}`,
    run: (a, leave) => {
      let removed = 0;
      let kept = 0;
      for (const id of a.ids) {
        if (a.store.row(id)?.type !== "episode")
          continue;
        const synced = syncJournalCopy(a.store, id);
        if (synced.outcome === "removed")
          removed += 1;
        else if (synced.outcome === "failed") {
          kept += 1;
          leave(`journal (${synced.reason ?? "unknown"}) \u2014 the markdown copy of this episode is still under ${JOURNAL_STILL_THERE}`, id);
        }
      }
      if (removed > 0)
        a.chased.push(`journal(${String(removed)} markdown cop${removed === 1 ? "y" : "ies"})`);
      else if (kept === 0)
        a.chased.push(a.echoed === true ? "journal(0 of its own; other episodes' copies left on purpose, see above)" : "journal(0, nothing beside the row)");
    }
  },
  {
    name: "index",
    failed: "cache",
    run: (a) => {
      a.store.reindexSince(a.mark);
      a.chased.push("cache");
    }
  },
  {
    name: "cue words",
    failed: "operational.cue_edges (words no memory holds now may still be wired to other memories)",
    run: (a) => {
      if (a.left.some((l) => l.step === "index") || a.terms.length === 0)
        return;
      const n = a.store.sweepCueEdges({ staleOnOrBefore: -1, terms: a.terms }, () => false);
      if (n > 0)
        a.chased.push(`operational.cue_edges(${n} more: words no memory holds now)`);
    }
  },
  {
    name: "search words",
    failed: "operational.gate_session (words typed in a conversation)",
    run: (a) => {
      const n = clearCarries(a.store);
      if (n > 0)
        a.chased.push(`operational.gate_session(the words typed in ${String(n)} turns)`);
    }
  },
  {
    name: "waiting lists",
    failed: "meta wake.owner.items (the turn lane's cached lists)",
    run: (a) => {
      if (forgetOwedItems(a.store))
        a.chased.push("meta wake.owner.items (the turn lane's cached lists)");
      else if ((a.store.getMeta(OWNER_ITEMS_KEY) ?? "") !== "")
        throw new Error("not written");
    }
  },
  {
    name: "sidebar",
    failed: "sidebar status file",
    run: (a, leave) => {
      for (const id of a.ids) {
        const sidebar = chaseSidebarStatus(a.store.dir, id);
        if (sidebar?.chased === true)
          a.chased.push(sidebar.line);
        else if (sidebar !== null)
          leave(sidebar.line, id);
      }
    }
  },
  { name: "store file", files: true, failed: "write-ahead log and freed pages", run: (a, leave) => reclaimInto("store", a, leave) },
  { name: "index file", files: true, failed: "cache write-ahead log and freed pages", run: (a, leave) => reclaimInto("index", a, leave) }
];
var STEPS_AFTER_BLANKING = AFTER.map((s) => s.name);
function follow(a, which) {
  for (const step of AFTER) {
    if (!which(step))
      continue;
    a.onStep?.(step.name);
    const leave = (line, id, round) => void a.left.push({ step: step.name, line, ...id === undefined ? {} : { id }, ...round === undefined ? {} : { round } });
    try {
      step.run(a, leave);
    } catch {
      leave(step.failed);
    }
    if (step === AFTER.at(-1))
      a.onStep?.("done");
  }
}
function reclaimInto(file, a, leave) {
  const unchased = [];
  const round = reclaim(a.store.dir, file, a.chased, unchased, a.wait !== false);
  for (const line of unchased)
    leave(line, undefined, round ?? undefined);
}
var missedWords = (n) => n === 0 ? undefined : `${String(n)} surface${n === 1 ? "" : "s"} unchased \u2014 see the console report`;
var withReason = (reason, addendum) => addendum === undefined ? reason : `${reason} [${addendum}]`;
var saidSo = (store, id) => () => store.removalRecord(id).at(-1)?.stage === "complete";
function tellLeft(emit, ids, left) {
  for (const id of ids)
    emit("cli.removal.left", { target: id, steps: [...new Set(left.filter((l) => l.id === undefined || l.id === id).map((l) => l.step))].join(", ") });
}
function chaseWriteAheadLog(dir, chased, unchased) {
  reclaim(dir, "store", chased, unchased, true);
  reclaim(dir, "index", chased, unchased, true);
}
function reclaim(dir, file, chased, unchased, wait) {
  const path = FILES[file](dir);
  const surface = `${file === "index" ? "cache " : ""}write-ahead log and freed pages`;
  if (!existsSync(path))
    return null;
  let db;
  try {
    db = openDb(path, wait ? {} : { busyTimeoutMs: HARDLY_MS });
    db.exec("VACUUM");
    let fold = foldWal(db);
    for (let again = wait ? FOLD_AGAIN : 0;fold.busy && again > 0; again -= 1) {
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, FOLD_APART_MS);
      fold = foldWal(db);
    }
    if (!fold.busy && fold.error === undefined) {
      chased.push(surface);
      return null;
    }
    const round = fold.busy ? walRound(path) : null;
    unchased.push(`${surface} (${round === null ? STILL_THERE : BESIDE_STILL})`);
    return round;
  } catch (err) {
    const why = isLocked(err) ? "the database was busy" : String(err.message ?? err);
    unchased.push(`${surface} (${why}; ${STILL_THERE})`);
    return null;
  } finally {
    try {
      db?.close();
    } catch {}
  }
}
var HARDLY_MS = 100;
var FOLD_AGAIN = 5;
var FOLD_APART_MS = 200;
var BESIDE_STILL = "the memory's rows are gone, but its words may remain in the -wal file until whatever has the store open lets it go";
function finishBeside(store, opts = {}) {
  const still = new Set;
  const seen = new Map;
  const past = (file, round) => {
    const database = FILES[file]?.(store.dir);
    if (database === undefined)
      return false;
    const key = `${file} ${round}`;
    if (!seen.has(key)) {
      try {
        seen.set(key, pastRound(database, round, opts.overwritten?.includes(database) === true));
      } catch {
        seen.set(key, false);
      }
    }
    if (seen.get(key) !== true)
      still.add(database);
    return seen.get(key) === true;
  };
  for (const w of waitingBeside(store)) {
    if (Object.entries(w.rounds).filter(([file, round]) => !past(file, round)).length > 0)
      continue;
    try {
      store.appendRemovalRecord({ memoryId: w.id, stage: "complete", actor: w.actor, reason: withReason(w.reason, w.missed ?? undefined) }, { unless: saidSo(store, w.id) });
      opts.onEvent?.("cli.removal.stage", { stage: "complete", target: w.id });
    } catch {}
  }
  return [...still];
}
function waitingBeside(store) {
  try {
    return besideWaiting(store);
  } catch {
    return [];
  }
}
var STILL_THERE = "the memory's rows are gone, but its words may remain in pages no row points at until " + "the next successful removal or 'counterparts verify --dir <store> --rebuild'";
function sweepHeldRemovals(store, opts = {}) {
  const steps = sweepSteps(store, opts);
  for (;; ) {
    const step = steps.next();
    if (step.done === true)
      return step.value;
  }
}
function* sweepSteps(store, opts = {}) {
  const now = opts.now ?? store.now();
  const due = dueHolds(store, now);
  opts.onEvent?.("cli.removal.sweep.listed", { due: due.length });
  const told = {
    ...opts.onEvent === undefined ? {} : { onEvent: opts.onEvent },
    ...opts.onStep === undefined ? {} : { onStep: opts.onStep }
  };
  const erased = [];
  const failed = [];
  let skipped = 0;
  let taken = 0;
  for (const u of unfinishedErases(store)) {
    if (u.nextAt > now)
      continue;
    const later = [];
    try {
      if (!claimUnfinished(store, u.id, now))
        continue;
      taken += 1;
      const outcome = ownerRemoval(store, { targetId: u.id, actor: u.actor, reason: u.reason, requestedAt: now }, { ...told, claimed: true, finish: true, later });
      if (outcome.unfinished === undefined)
        erased.push({ id: u.id, finish: () => outcome.unchased.length, ...later[0] });
      else
        failed.push({ id: u.id, why: WORDS_LEFT, attempt: u.tries + 1 });
    } catch (err) {
      failed.push({ id: u.id, why: failureCode(err), attempt: u.tries + 1 });
    }
    yield;
  }
  for (const hold of due) {
    let claimed;
    try {
      claimed = claimHold(store, hold.id, now);
    } catch (err) {
      const why = failureCode(err);
      failed.push({ id: hold.id, why: why === "error" ? "claim-failed" : why, attempt: hold.claims + 1 });
      continue;
    }
    if (!claimed) {
      skipped += 1;
      continue;
    }
    const later = [];
    try {
      const outcome = ownerRemoval(store, { targetId: hold.id, actor: "self", reason: HELD_ERASE_WHY, requestedAt: now }, { ...told, claimed: true, later });
      if (outcome.unfinished === undefined)
        erased.push({ id: hold.id, finish: () => outcome.unchased.length, ...later[0] });
      else
        failed.push({ id: hold.id, why: WORDS_LEFT, attempt: hold.claims + 1 });
    } catch (err) {
      failed.push({ id: hold.id, why: failureCode(err), attempt: hold.claims + 1 });
    }
    yield;
  }
  const ours = new Set(erased.flatMap((e) => [e.id, ...e.ids ?? []]));
  const over = chasedUnsaid(store).filter((u) => {
    if (u.nextAt > now || ours.has(u.id))
      return false;
    try {
      return claimUnfinished(store, u.id, now);
    } catch {
      return false;
    }
  });
  const again = new Set([...over.map((u) => u.id), ...erased.flatMap((e) => (e.left ?? []).length > 0 ? e.ids ?? [] : [])]);
  const since = indexOwedSince(store);
  const owed = since !== null && now - since >= CLAIM_LEASE_MS;
  const left = [];
  if (erased.length > 0 || again.size > 0 || owed) {
    const pass = { store, ids: [...again], terms: "all", chased: [], left, ...opts.wait === undefined ? {} : { wait: opts.wait }, ...opts.onStep === undefined ? {} : { onStep: opts.onStep } };
    if (again.size > 0 || owed) {
      try {
        follow({ ...pass, mark: store.noteRows() }, (step) => step.files !== true);
      } catch {
        left.push({ step: "index", line: "cache" });
      }
      yield;
    }
    const stuck = (u) => u.tries > 0 && left.some((l) => l.id === undefined || l.id === u.id);
    const fold = erased.length > 0 || over.some((u) => !stuck(u)) || over.length === 0 && left.length === 0;
    for (const file of AFTER.filter((step) => step.files === true && fold)) {
      follow({ ...pass, mark: NOTHING_READ }, (step) => step === file);
      if (file !== AFTER.at(-1))
        yield;
    }
  }
  const rounds = besideRounds(left);
  const files = left.filter((l) => AFTER.some((step) => step.files === true && step.name === l.step));
  for (const u of over) {
    const its = left.filter((l) => l.round === undefined && (l.id === undefined || l.id === u.id));
    if (its.length > 0) {
      tellLeft(opts.onEvent ?? (() => {}), [u.id], its);
      continue;
    }
    try {
      if (rounds !== null) {
        noteBeside(store, u.id, u.actor, rounds, { unless: saidSo(store, u.id), at: now });
        continue;
      }
      store.appendRemovalRecord({ memoryId: u.id, stage: "complete", actor: u.actor, reason: withReason(u.reason, u.missed ?? undefined) }, { unless: saidSo(store, u.id) });
    } catch {}
  }
  const done = [];
  for (const e of erased) {
    const its = (e.left ?? []).length > 0 ? left : files;
    try {
      done.push({ id: e.id, unchased: e.finish(its) });
    } catch {
      done.push({ id: e.id, unchased: its.filter((l) => l.round === undefined).length + 1 });
    }
  }
  const active = store.holds();
  const still = indexOwedSince(store);
  const beside = finishBeside(store, opts.onEvent === undefined ? {} : { onEvent: opts.onEvent });
  const waits = waitingBeside(store).map((w) => now - w.at > BESIDE_OVERDUE_MS ? BESIDE_OVERDUE_MS : CLAIM_LEASE_MS);
  const nextAt = soonest(soonest(nextHoldAt(store), still === null ? null : Math.max(now, still + CLAIM_LEASE_MS)), waits.length === 0 ? null : now + Math.min(...waits));
  opts.onEvent?.("cli.removal.sweep", { due: due.length + taken, erased: done.length, failed: failed.length, skipped, waiting: active.length, ...over.length === 0 ? {} : { again: over.length }, ...waits.length === 0 ? {} : { beside: waits.length } });
  return { due: due.length + taken, erased: done, failed, skipped, nextAt, beside };
}
var NOTHING_READ = { whole: false, rows: new Map, words: [] };
var soonest = (a, b) => a === null ? b : b === null ? a : Math.min(a, b);
function wordsLeft(store, id) {
  const row = store.row(id);
  return row !== undefined && (row.body !== "" || row.content_hash !== "");
}
var WORDS_LEFT = "words-left";
function failureCode(err) {
  const e = err !== null && typeof err === "object" ? err : {};
  if (typeof e.code === "string" && /^[A-Za-z0-9_.-]{1,40}$/.test(e.code))
    return e.code;
  const refused = typeof e.message === "string" ? /^removal refused: ([a-z0-9-]{1,40})$/.exec(e.message) : null;
  return refused?.[1] ?? "error";
}
var HELD_ERASE_WHY = "asked in chat; erased when its 24-hour hold ran out";

export { planRemoval, ownerRemoval, chaseWriteAheadLog, sweepHeldRemovals };
