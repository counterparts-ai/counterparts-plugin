// @bun
import {
  SUBJECT_KIND_BY_PREFIX,
  applyCards,
  askCardFull,
  askCards,
  cardHidden,
  cardPersonNamed,
  cardsAskBusy,
  cardsAskDrop,
  cardsDue,
  cardsFullDue,
  lookAlikePairs,
  mergeMap,
  notSameKey,
  resolveTag,
  screenTags,
  sweepCards,
  tallyTags,
  undoCardsNight
} from "./chunk-d277f789.js";
import {
  DREAM_ACTIONS,
  DREAM_TUNABLES,
  mindRanked,
  noteMindShown
} from "./chunk-ef0f0ec8.js";
import {
  TUNABLES as TUNABLES2
} from "./chunk-fd26aaee.js";
import {
  namesOwner,
  ownerNames
} from "./chunk-216c3066.js";
import {
  NOTHING_CLOSED,
  cardsWriting,
  chapterEntries,
  entryKey,
  entryLine,
  entrySummary,
  fitEpisodes,
  leanChapterHead,
  leanDate,
  leanEntry,
  namesClosed,
  nightFolder,
  readerChapters,
  shownEntry,
  summarized,
  withSummaries
} from "./chunk-c6ee7cae.js";
import {
  NO_RECORD_RULE,
  daySummaryFor,
  pageWriterNight
} from "./chunk-752a0cfc.js";
import {
  Associate,
  SLOT_SOURCE,
  THEY_SAID,
  flag,
  pairStanding,
  provisionalOf,
  reinstateSlot,
  releaseOrphanSlots,
  settle,
  slotExempt,
  supersede,
  theySaid,
  undo,
  withdrawSlot
} from "./chunk-dd282404.js";
import {
  DREAM_MARK,
  carriesDreamMark
} from "./chunk-1dce11a4.js";
import {
  SEE_ALSO_NAMES_READ,
  isHandoff,
  isSelfPage,
  namedIds,
  recallableRow
} from "./chunk-db8e1fe7.js";
import {
  chapterSummaries
} from "./chunk-5ec37d9b.js";
import {
  redactTitle,
  redactedTo
} from "./chunk-2a101a31.js";
import {
  AliasMap,
  FIT_TUNABLES,
  NIGHT_LINE_HEAD,
  NIGHT_OF_HEAD,
  SELF_TUNABLES,
  TOLD_SOURCE,
  WAKE_SHAPE_KEY,
  clipWire,
  fidelityOf,
  fit,
  isTold,
  leanNumber,
  lineOf,
  offeredOf,
  packParts,
  plainValue,
  plantTold,
  readIndex,
  wireChars,
  writeIndex
} from "./chunk-3400e54b.js";
import {
  changedByErased,
  earlierMarkOf,
  headOf,
  notCurrent
} from "./chunk-4497e4d3.js";
import {
  STOPWORDS,
  checkTraits
} from "./chunk-797d98c2.js";
import {
  CARRIED_BY_MAX_CHARS,
  DATE_LEFT_ON_META_KEY,
  DONE_CARRIED_META_KEY,
  FOLD_SOURCE,
  SAID_BY,
  STATUSES,
  aboutMarkOf,
  checkFeelings,
  dateLeftOnOf,
  doneCarried,
  foldMarkFrom,
  inheritFrom,
  isCardFact,
  isReaderHostRow,
  levelStrength,
  livedOn,
  normalizeTag,
  occurredOnOf,
  readLevelWord,
  readerWrittenLine,
  repairEmotion,
  saidByOf,
  splitNote,
  statusOf
} from "./chunk-f6b7d8de.js";
import {
  CLAIMS_ERA_CUTOFF_KEY,
  CLAIMS_ERA_RECORDED_KEY,
  SUBJECT_KINDS,
  TUNABLES,
  addDays,
  belowReach,
  curveSal,
  emotionalIntensity,
  isDay,
  isStoreError,
  localDate,
  rowToPhysics,
  shortDay,
  strength,
  yearOf
} from "./chunk-04a2ee62.js";

// src/core/dream/tags.ts
var TAGS_EXCERPT_CHARS = 280;
var TAGS_VOCABULARY = 60;
var NIGHT_CARD_KINDS = SUBJECT_KINDS.filter((k) => k !== "self");
var TAGS_NIGHT_PREFIX = "tags.night.";
var TAGS_ASK_PREFIX = "tags.ask.";
var OWN_TAG_VIAS = ["write", "carried", "night"];
function flat(s) {
  return s.replace(/\s+/g, " ").trim();
}
function tagsBundle(store, closed) {
  if (!TUNABLES2.TAGS_NIGHT)
    return { on: false, memories: [], untagged: 0, vocabulary: [], pairs: [], cards: [], unkinded: 0 };
  const asked = store.untaggedMemories(TUNABLES2.TAGS_BACKFILL_PER_NIGHT + (closed?.size ?? 0));
  const untagged = { total: asked.total, memories: asked.memories.filter((m) => closed?.has(m.id) !== true).slice(0, TUNABLES2.TAGS_BACKFILL_PER_NIGHT) };
  const cards = store.unkindedCards(TUNABLES2.TAGS_KINDS_PER_NIGHT, undefined, closed);
  const shut = closed !== undefined && closed.size > 0;
  const openWords = shut ? new Set(tallyTags(store).flatMap((t) => t.memories.some((id) => !closed.has(id)) ? t.words : [])) : null;
  return {
    on: true,
    memories: untagged.memories.map((m) => {
      const body = flat(m.body);
      return { id: m.id, title: m.title, excerpt: body.length > TAGS_EXCERPT_CHARS ? `${body.slice(0, TAGS_EXCERPT_CHARS)}\u2026` : body, chars: body.length };
    }),
    untagged: untagged.total,
    vocabulary: (openWords === null ? store.tagCounts({ limit: TAGS_VOCABULARY }) : store.tagCounts().filter((t) => openWords.has(t.tag)).slice(0, TAGS_VOCABULARY)).map((t) => t.tag),
    pairs: lookAlikePairs(store, TUNABLES2.TAGS_MERGE_ASKS_PER_NIGHT, closed),
    cards: cards.cards,
    unkinded: cards.total
  };
}
function askTags(store, run, closed) {
  const b = tagsBundle(store, closed);
  if (b.on) {
    for (const key of store.metaWithPrefix(TAGS_ASK_PREFIX).keys()) {
      if (key !== `${TAGS_ASK_PREFIX}${run}`)
        store.updateMeta(key, () => null);
    }
    const record = { memories: b.memories.map((m) => m.id), pairs: b.pairs.map((p) => [p.a, p.b]), cards: b.cards.map((c) => c.id) };
    store.setMeta(`${TAGS_ASK_PREFIX}${run}`, JSON.stringify(record));
  }
  return b;
}
function askOf(store, run) {
  try {
    const raw = store.getMeta(`${TAGS_ASK_PREFIX}${run}`);
    if (raw === undefined)
      return null;
    const r = JSON.parse(raw);
    return { memories: r.memories ?? [], pairs: r.pairs ?? [], cards: r.cards ?? [] };
  } catch {
    return null;
  }
}
function renderTagsBundle(b) {
  if (!b.on)
    return "Tagging is switched off tonight. Nothing to do.";
  const lines = [];
  if (b.memories.length > 0) {
    lines.push(`MEMORIES WITH NO TAGS (${String(b.memories.length)} of ${String(b.untagged)}): give each 3-5 tags.`);
    for (const m of b.memories)
      lines.push(`- ${m.id}${m.title === null ? "" : ` | ${flat(m.title)}`} | ${m.excerpt}`);
    if (b.vocabulary.length > 0)
      lines.push("", `Tags already in use (reuse one when it fits): ${b.vocabulary.join(", ")}`);
  }
  if (b.pairs.length > 0) {
    lines.push("", "TAGS THAT LOOK ALIKE: is each pair one topic (same: true) or two (same: false)? Unsure is false.");
    for (const p of b.pairs)
      lines.push(`- "${p.a}" (${String(p.aCount)}) / "${p.b}" (${String(p.bCount)})`);
  }
  if (b.cards.length > 0) {
    lines.push("", `CARDS WITH NO KIND (${String(b.cards.length)} of ${String(b.unkinded)}): each is a person, project, place or topic.`);
    for (const c of b.cards)
      lines.push(`- ${c.id} | ${flat(c.name)} | named in: ${c.titles.length === 0 ? "(nothing live)" : c.titles.map(flat).join(" / ")}`);
  }
  return lines.length === 0 ? "Nothing to tag, merge or sort tonight." : lines.join(`
`);
}
function objects(v) {
  return Array.isArray(v) ? v.filter((x) => x !== null && typeof x === "object" && !Array.isArray(x)) : [];
}
function screenNightTags(raw) {
  const items = typeof raw === "string" ? raw.split(",") : Array.isArray(raw) ? raw : [];
  return [...screenTags(items).kept];
}
function applyTagsAnswer(store, answer, ctx) {
  if (!TUNABLES2.TAGS_NIGHT)
    return { on: false, memories: 0, tags: 0, merged: 0, notSame: 0, kinds: 0, refused: ["tagging is switched off tonight"] };
  const ask = askOf(store, ctx.run);
  if (ask === null)
    return { on: true, memories: 0, tags: 0, merged: 0, notSame: 0, kinds: 0, refused: ['nothing was asked in this run: read the ask first (phase "tags" with no answers)'] };
  const shownMemories = new Set(ask.memories);
  const shownCards = new Set(ask.cards);
  const shownPair = (a, b) => ask.pairs.some(([x, y]) => x === a && y === b || x === b && y === a);
  const refused = [];
  let memories = 0;
  let tags = 0;
  const done = new Set;
  for (const item of objects(answer.tagged)) {
    const id = typeof item["id"] === "string" ? item["id"].trim() : "";
    if (!shownMemories.has(id) || done.has(id)) {
      refused.push(`${id.length === 0 ? "(no id)" : id}: not a memory this ask showed`);
      continue;
    }
    done.add(id);
    const row = store.row(id);
    if (row === undefined || row.type !== "memory" || row.archived !== 0 || row.superseded_by !== null || row.body.length === 0 || row.source === "episode") {
      refused.push(`${id}: not a live memory`);
      continue;
    }
    if (store.tagsOf(id).some((t) => OWN_TAG_VIAS.includes(t.via))) {
      refused.push(`${id}: already tagged`);
      continue;
    }
    const words = screenNightTags(item["tags"]);
    if (words.length === 0) {
      refused.push(`${id}: no tag that could be kept`);
      continue;
    }
    tags += store.tagMemory(id, words, "night");
    memories += 1;
  }
  let merged = 0;
  let notSame = 0;
  const merges = mergeMap(store);
  const counts = new Map(store.tagCounts().map((t) => [t.tag, t.memories]));
  for (const item of objects(answer.merges)) {
    const rawA = typeof item["a"] === "string" ? normalizeTag(item["a"]) : "";
    const rawB = typeof item["b"] === "string" ? normalizeTag(item["b"]) : "";
    if (!shownPair(rawA, rawB)) {
      refused.push(`"${rawA}" / "${rawB}": not a pair this ask showed`);
      continue;
    }
    const a = resolveTag(merges, rawA);
    const b = resolveTag(merges, rawB);
    if (a.length === 0 || b.length === 0 || a === b || !store.tagInUse(a) || !store.tagInUse(b)) {
      refused.push(`"${String(item["a"] ?? "")}" / "${String(item["b"] ?? "")}": not two tags in use`);
      continue;
    }
    if (item["same"] === true) {
      const [alias, tag] = (counts.get(a) ?? 0) >= (counts.get(b) ?? 0) ? [b, a] : [a, b];
      if (store.recordTagMerge(alias, tag, "night")) {
        merges.set(alias, tag);
        merged += 1;
      }
    } else if (item["same"] === false) {
      store.setMeta(notSameKey(a, b), JSON.stringify({ by: "night", run: ctx.run, at: store.today() }));
      notSame += 1;
    } else
      refused.push(`"${a}" / "${b}": same is true or false`);
  }
  let kinds = 0;
  const waiting = new Set(store.unkindedCards(Number.MAX_SAFE_INTEGER, 0).cards.map((c) => c.id));
  const askable = new Set([...shownCards].filter((id) => waiting.has(id)));
  for (const item of objects(answer.kinds)) {
    const id = typeof item["id"] === "string" ? item["id"].trim() : "";
    const kind = item["kind"];
    if (!askable.has(id)) {
      refused.push(`${id.length === 0 ? "(no id)" : id}: not a card this ask showed, waiting for a kind`);
      continue;
    }
    if (typeof kind !== "string" || !NIGHT_CARD_KINDS.includes(kind)) {
      refused.push(`${id}: kind is one of ${NIGHT_CARD_KINDS.join(", ")}`);
      continue;
    }
    store.setSubjectKind(id, kind);
    store.setMeta(`${SUBJECT_KIND_BY_PREFIX}${id}`, JSON.stringify({ by: "night", run: ctx.run, at: store.today(), kind }));
    askable.delete(id);
    kinds += 1;
  }
  store.setMeta(`${TAGS_NIGHT_PREFIX}${ctx.run}`, JSON.stringify({ at: store.now(), date: store.today(), memories, tags, merged, notSame, kinds, refused: refused.length }));
  return { on: true, memories, tags, merged, notSame, kinds, refused };
}
function undoNightTags(store, sinceAt, opts = {}) {
  let tags = 0;
  const byMemory = new Map;
  for (const r of store.tagsWrittenVia("night", sinceAt))
    byMemory.set(r.memoryId, [...byMemory.get(r.memoryId) ?? [], r.tag]);
  for (const [id, words] of byMemory) {
    tags += store.untagMemory(id, words);
    const seen = new Set([id]);
    const queue = store.revisionsOf(id);
    while (queue.length > 0) {
      const next = queue.shift();
      if (seen.has(next))
        continue;
      seen.add(next);
      const carried = store.tagsOf(next).filter((t) => t.via === "carried" && words.includes(t.tag)).map((t) => t.tag);
      if (carried.length === 0)
        continue;
      tags += store.untagMemory(next, carried);
      queue.push(...store.revisionsOf(next));
    }
  }
  let merges = 0;
  for (const m of store.tagMerges()) {
    if (m.via === "night" && m.created_at >= sinceAt && store.undoTagMerge(m.alias))
      merges += 1;
  }
  let kinds = 0;
  for (const [key, value] of store.metaWithPrefix(SUBJECT_KIND_BY_PREFIX)) {
    try {
      const rec = JSON.parse(value);
      const id = key.slice(SUBJECT_KIND_BY_PREFIX.length);
      if (rec.by !== "night" || typeof rec.at !== "string" || rec.at < localDate(sinceAt, store.zone()))
        continue;
      if (opts.runs !== undefined && !opts.runs.includes(String(rec.run)))
        continue;
      if (store.row(id) === undefined || store.row(id)?.subject_kind !== rec.kind)
        continue;
      store.setSubjectKind(id, null);
      store.setMeta(key, JSON.stringify({ by: "undone", at: store.today() }));
      kinds += 1;
    } catch {}
  }
  return { tags, merges, kinds };
}
function tagNights(store) {
  const out = [];
  for (const [key, value] of store.metaWithPrefix(TAGS_NIGHT_PREFIX)) {
    try {
      const r = JSON.parse(value);
      if (typeof r["at"] !== "number")
        continue;
      const n = (k) => typeof r[k] === "number" ? r[k] : 0;
      out.push({
        run: key.slice(TAGS_NIGHT_PREFIX.length),
        at: r["at"],
        date: typeof r["date"] === "string" ? r["date"] : null,
        tags: n("tags"),
        merged: n("merged"),
        kinds: n("kinds"),
        undone: typeof r["undone"] === "string" ? r["undone"] : null
      });
    } catch {}
  }
  return out.sort((a, b) => a.at - b.at || a.run.localeCompare(b.run));
}
function undoTagNight(store, run) {
  const nights = tagNights(store);
  const i = run === undefined ? nights.map((n) => n.undone === null).lastIndexOf(true) : nights.findIndex((n) => n.run === run);
  if (i < 0)
    return null;
  const sinceAt = i === 0 ? 0 : nights[i - 1].at + 1;
  const reached = nights.slice(i);
  const out = undoNightTags(store, sinceAt, { runs: reached.map((n) => n.run) });
  for (const n of reached) {
    store.updateMeta(`${TAGS_NIGHT_PREFIX}${n.run}`, (cur) => {
      if (cur === undefined)
        return;
      try {
        return JSON.stringify({ ...JSON.parse(cur), undone: store.today() });
      } catch {
        return;
      }
    });
  }
  return { nights: reached.map((n) => n.run), ...out };
}
function tagsPrompt(input) {
  return [
    'You are tidying the tags of a memory store, quietly, at night. Tags are a few short words for what a memory is about \u2014 a topic, a person, a project, a place; lowercase, one to three words each; never a date, a feeling, or a word like "memory" or "note".',
    "",
    `1. Call the dream tool with phase "tags" and session: ${input.session}. It lists memories with no tags, tag pairs that look alike, and cards with no kind.`,
    `2. Call the dream tool once more with phase "tags", session: ${input.session}, and your answers:`,
    '   - `tagged`: [{"id": "<memory id>", "tags": ["...", "..."]}] \u2014 3-5 tags each, reusing the tags already in use where they fit;',
    '   - `merges`: [{"a": "<tag>", "b": "<tag>", "same": true|false}] \u2014 same only when the two always mean one topic; when unsure, false;',
    '   - `kinds`: [{"id": "<card id>", "kind": "person"|"project"|"place"|"topic"}].',
    "   Leave out what you cannot judge. Nothing else is asked of you.",
    "3. Then end with one line saying how many you tagged, merged and sorted."
  ].join(`
`);
}

// src/core/dream/index.ts
import { createHash, randomBytes } from "crypto";

// src/core/dream/day.ts
var DAY_CREDIT_EVENT = "recall.credit";
var DAY_RATED_EVENT = "recall.rated";
var DAY_DECISION_EVENT = "recall.decision";
var RANK = { reward: 3, used: 2, useful: 1, shown: 0 };
function strongerMark(a, b) {
  return b === undefined || RANK[a] > RANK[b];
}
function pairsAmong(together, keep, prefer = () => true, cap = DREAM_TUNABLES.TODAY_PAIRS) {
  const pairs = [];
  const seen = new Set;
  for (const admit of [(id) => keep(id) && prefer(id), keep]) {
    for (const ids of together) {
      const list = ids.filter(admit);
      for (let i = 0;i < list.length && pairs.length < cap; i++) {
        for (let j = i + 1;j < list.length && pairs.length < cap; j++) {
          const a = list[i];
          const b = list[j];
          const key = a < b ? `${a}|${b}` : `${b}|${a}`;
          if (seen.has(key))
            continue;
          seen.add(key);
          pairs.push([a, b]);
        }
      }
    }
  }
  return pairs;
}
function payloadOf(e) {
  try {
    const v = JSON.parse(e.payload ?? "{}");
    return v !== null && typeof v === "object" && !Array.isArray(v) ? v : {};
  } catch {
    return {};
  }
}
function idsOf(v) {
  if (!Array.isArray(v))
    return [];
  const out = [];
  for (const x of v) {
    if (typeof x === "string" && x.length > 0)
      out.push(x);
    else if (x !== null && typeof x === "object" && typeof x["id"] === "string")
      out.push(x["id"]);
  }
  return out;
}
function returnMark(source, ratedScore) {
  if (source === "shown" || source === "ontopic")
    return null;
  if (source === "engaged")
    return "reward";
  if (source === "awake" && ratedScore === 3)
    return "reward";
  if (source === "awake" && ratedScore === 2)
    return "useful";
  return "used";
}
function readDay(store, window) {
  const marks = new Map;
  const zero = new Set;
  const shown = new Set;
  const together = new Map;
  const mark = (id, m, session) => {
    if (strongerMark(m, marks.get(id)))
      marks.set(id, m);
    if (RANK[m] >= RANK.useful && typeof session === "string" && session.length > 0) {
      const s = together.get(session) ?? new Set;
      s.add(id);
      together.set(session, s);
    }
  };
  const rows = (name) => {
    try {
      return store.eventLog({ name, sinceDay: window.sinceDay, limit: Number.MAX_SAFE_INTEGER }).filter((e) => e.at >= window.sinceAt);
    } catch {
      return [];
    }
  };
  for (const e of rows(DAY_CREDIT_EVENT)) {
    const p = payloadOf(e);
    const ids = idsOf(p["ids"]);
    const how = Array.isArray(p["how"]) ? p["how"] : [];
    ids.forEach((id, i) => mark(id, how[i] === "drewOn" || p["source"] === "drewOn" ? "reward" : "used", p["session"]));
  }
  const ratedBy = new Map;
  for (const e of rows(DAY_RATED_EVENT)) {
    const p = payloadOf(e);
    for (const r of Array.isArray(p["ratings"]) ? p["ratings"] : []) {
      if (r === null || typeof r !== "object")
        continue;
      const o = r;
      const id = typeof o["id"] === "string" ? o["id"] : "";
      if (id.length === 0)
        continue;
      const score = o["score"];
      if (typeof p["session"] === "string")
        ratedBy.set(`${p["session"]}|${id}`, score);
      if (score === 3 || o["drewOn"] === true)
        mark(id, "reward", p["session"]);
      else if (score === 2)
        mark(id, "useful", p["session"]);
      else if (score === 1)
        shown.add(id);
      else if (score === 0)
        zero.add(id);
    }
  }
  try {
    for (const r of store.livedReturnsSince({ sinceAt: window.sinceAt, sinceDay: window.sinceDay })) {
      const m = returnMark(r.source, r.session === null ? undefined : ratedBy.get(`${r.session}|${r.memoryId}`));
      if (m === null)
        shown.add(r.memoryId);
      else
        mark(r.memoryId, m, r.session);
    }
  } catch {}
  for (const e of rows(DAY_DECISION_EVENT)) {
    const p = payloadOf(e);
    const lt3p = p["lt3p"];
    const full = lt3p !== null && typeof lt3p === "object" && !Array.isArray(lt3p) ? idsOf(lt3p["full"]) : [];
    for (const id of [...idsOf(p["surfaced"]), ...full, ...idsOf(p["footnotes"])])
      shown.add(id);
  }
  for (const id of shown)
    if (!zero.has(id) && !marks.has(id))
      marks.set(id, "shown");
  const sessions = [...together.values()].filter((s) => s.size > 1).sort((a, b) => b.size - a.size);
  return { marks, together: sessions.map((s) => [...s]) };
}
// src/core/dream/night-line.ts
var NIGHT_LINE_READ = 7;
var NIGHT_LINE_STALE_DAYS = 3;
var CHANGE_WORDS = {
  link: ["link", "links"],
  merge: ["merge", "merges"],
  fold: ["fold", "folds"],
  gist: ["gist", "gists"],
  contradiction: ["contradiction flagged", "contradictions flagged"],
  settle: ["pair settled", "pairs settled"],
  slot: ["slot", "slots"],
  "feeling-now": ["feeling", "feelings"],
  "nominate-core": ["core nomination", "core nominations"],
  "belief-candidate": ["belief proposed", "beliefs proposed"]
};
var NIGHT_LINE_CHANGES = 3;
function nightChangeWords(counts) {
  const kinds = Object.entries(counts).filter(([action, n]) => action !== "replayed" && n > 0).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));
  if (kinds.length === 0)
    return null;
  const said = kinds.slice(0, NIGHT_LINE_CHANGES).map(([action, n]) => {
    const w = CHANGE_WORDS[action];
    return `${String(n)} ${w === undefined ? action : n === 1 ? w[0] : w[1]}`;
  });
  const rest = kinds.length - said.length;
  if (rest > 0)
    said.push(`${String(rest)} more ${rest === 1 ? "kind" : "kinds"}`);
  return said.length === 1 ? said[0] ?? "" : `${said.slice(0, -1).join(", ")} and ${said[said.length - 1] ?? ""}`;
}
function shortDate(ymd) {
  return shortDay(ymd, isDay(ymd) ? yearOf(ymd) : undefined);
}
function nightOf(stamped) {
  return isDay(stamped) ? addDays(stamped, -1) : stamped;
}
function nightParts(dream, reflection, run, named) {
  let dreamPart = null;
  let dreamQuiet = true;
  if (dream !== null) {
    const it = named === undefined ? `dream ${dream.id}` : named.dream(dream.id);
    if (dream.state === "undone")
      dreamPart = `${it} was undone`;
    else if (dream.state !== "journaled") {
      dreamPart = `${it} was begun, not finished`;
    } else {
      const did = nightChangeWords(dream.counts);
      dreamQuiet = did === null;
      dreamPart = did === null ? `${it} changed nothing` : named === undefined ? `${it} made ${did}` : it;
    }
  } else {
    const skipped = run === null ? null : dreamSkippedOf(run);
    dreamPart = skipped === null ? null : dreamSkippedWords(skipped);
  }
  let reflectionPart = null;
  let reflectionQuiet = true;
  if (reflection !== null) {
    const it = named === undefined ? `reflection ${reflection.id}` : named.reflection(reflection.id);
    if (reflection.state !== "reflected") {
      reflectionPart = `${it} was begun, not finished`;
    } else if (reflection.page_version !== null) {
      reflectionQuiet = false;
      reflectionPart = named === undefined ? `${it} rewrote the page` : it;
    } else if (reflection.entry_id !== null) {
      reflectionQuiet = false;
      reflectionPart = named === undefined ? `${it} wrote an entry` : it;
    } else {
      reflectionPart = `${it} had nothing much to add`;
    }
  }
  const parts = [dreamPart, reflectionPart].filter((p) => p !== null);
  if (parts.length === 0)
    return null;
  const quiet = dreamQuiet && reflectionQuiet && (dream === null || dream.state === "journaled") && (reflection === null || reflection.state === "reflected");
  return { parts: parts.join("; "), quiet };
}
function sayNight(head, night) {
  return night.quiet ? `${head} a quiet night \u2014 ${night.parts}.` : `${head} ${night.parts}.`;
}
function latestFinished(f) {
  const dreams = f.dreams ?? (f.dream === null ? [] : [f.dream]);
  const reflections = f.reflections ?? (f.reflection === null ? [] : [f.reflection]);
  const before = (d) => typeof d === "string" && isDay(d) && d < f.today;
  const run = f.run;
  const quietRun = run !== null && before(run.date) && (run.state === "done" || run.state === "partial") && dreamSkippedOf(run) !== null;
  const dates = [
    ...dreams.filter((d) => d.state === "journaled").map((d) => d.date),
    ...reflections.filter((r) => r.state === "reflected").map((r) => r.date),
    ...quietRun ? [run.date] : []
  ].filter(before);
  if (dates.length === 0)
    return null;
  const stamped = dates.reduce((a, b) => b > a ? b : a);
  return {
    stamped,
    dream: dreams.find((d) => d.date === stamped && d.state === "journaled") ?? dreams.find((d) => d.date === stamped) ?? null,
    reflection: reflections.find((r) => r.date === stamped && r.state === "reflected") ?? reflections.find((r) => r.date === stamped) ?? null,
    run: run !== null && run.date === stamped ? run : null
  };
}
function nightLine(f) {
  const { today, run } = f;
  const dream = f.dream?.date === today ? f.dream : null;
  const reflection = f.reflection?.date === today ? f.reflection : null;
  const runToday = run !== null && run.date === today ? run : null;
  const off = f.setting === "off" ? "; dreaming is off" : "";
  if (runToday !== null && runToday.state === "started" && !nightRunLost(runToday, f.now)) {
    if (dream === null || dream.state !== "journaled")
      return `${NIGHT_LINE_HEAD} the nightly run is under way.`;
    const done = nightParts(dream, reflection !== null && reflection.state === "reflected" ? reflection : null, null, f.named);
    if (done === null)
      return `${NIGHT_LINE_HEAD} the nightly run is under way.`;
    return reflection !== null && reflection.state === "reflected" ? sayNight(NIGHT_LINE_HEAD, done) : `${NIGHT_LINE_HEAD} ${done.parts}; the reflection is under way.`;
  }
  if (dream === null && reflection === null) {
    const skipped = runToday === null ? null : dreamSkippedOf(runToday);
    if (runToday !== null && skipped !== null && (runToday.state === "done" || runToday.state === "partial")) {
      return `${NIGHT_LINE_HEAD} a quiet night \u2014 ${dreamSkippedWords(skipped)}.`;
    }
    if (runToday !== null && runToday.state !== "done" && runToday.state !== "started") {
      return `${NIGHT_LINE_HEAD} the nightly run did not finish (${runToday.state}).`;
    }
    if (runToday !== null && runToday.state === "done")
      return `${NIGHT_LINE_HEAD} a quiet night \u2014 the nightly run finished with no dream and no reflection.`;
    if (runToday !== null && runToday.state === "started")
      return `${NIGHT_LINE_HEAD} the nightly run did not finish (no word from it).`;
    const dates = [f.dream?.date, f.reflection?.date, run?.date].filter((d) => typeof d === "string" && d.length > 0 && d < today).sort();
    const last = dates[dates.length - 1];
    if (last === undefined)
      return null;
    if (off.length === 0 && isDay(today)) {
      const night2 = latestFinished(f);
      const words = night2 === null ? null : nightParts(night2.dream, night2.reflection, night2.run, f.named);
      if (night2 !== null && words !== null) {
        const of = nightOf(night2.stamped);
        const stale = of < addDays(today, -NIGHT_LINE_STALE_DAYS);
        return sayNight(`${NIGHT_OF_HEAD}${shortDate(of)}${stale ? " was the last to run" : ""}:`, words);
      }
    }
    return isDay(today) && last === addDays(today, -1) && off.length === 0 ? `${NIGHT_LINE_HEAD} none yet today (last: ${shortDate(last)})${off}.` : `${NIGHT_LINE_HEAD} no night ran (last: ${shortDate(last)})${off}.`;
  }
  const night = nightParts(dream, reflection, runToday, f.named);
  return night === null ? null : sayNight(NIGHT_LINE_HEAD, night);
}

// src/core/dream/index.ts
function dreamOpener(id) {
  return `${DREAM_MARK} ${id}\u27E7`;
}
var DREAM_BEGUN_EVENT = "dream.begun";
var DREAM_CHANGED_EVENT = "dream.changed";
var DREAM_JOURNALED_EVENT = "dream.journaled";
var DREAM_UNDONE_EVENT = "dream.undone";
var DREAM_REQUEUED_EVENT = "dream.requeued";
var DREAM_CARRIED_EVENT = "dream.carried";
var DREAM_ASK_EVENT = "dream.ask";
var DREAM_MERGE_REASON = "dream-merge";
var DREAM_UNDONE_REASON = "dream-undone";
var DREAMING_SETTINGS = ["auto", "ask", "off"];
var DREAMING_SETTING_KEY = "dream.setting";
var DREAMING_DEFAULT = "ask";
var AUTO_RESET_KEY = "dream.setting.headless-reset";
var AUTO_RESET_NOTICE_KEY = "dream.setting.headless-reset.notice";
function dreamingSetting(store) {
  try {
    const v = (store.getMeta(DREAMING_SETTING_KEY) ?? "").trim();
    return DREAMING_SETTINGS.includes(v) ? v : DREAMING_DEFAULT;
  } catch {
    return DREAMING_DEFAULT;
  }
}
function nightOrder() {
  const parts = [];
  for (const p of DREAM_TUNABLES.NIGHT_ORDER)
    if (!parts.includes(p))
      parts.push(p);
  for (const p of ["dream", "writer", "reflection"])
    if (!parts.includes(p))
      parts.push(p);
  return parts;
}
function nightSummary() {
  const words = { writer: "closes the day", dream: "dreams", reflection: "reflects" };
  return nightOrder().map((p) => words[p]).join(", then ");
}
function nightNext(part) {
  const order = nightOrder();
  return order[order.indexOf(part) + 1] ?? null;
}
var NIGHT_RUN_KEY = "dream.night";
var NIGHT_RUN_EVENT = "dream.night";
var NIGHT_RUN_STATES = ["started", "done", "partial", "failed", "timed-out", "could-not-start"];
function nightUsageOf(per) {
  const said = Object.values(per).filter((t) => t !== null && t !== undefined);
  const total = said.length === 0 ? null : {
    input: said.reduce((n, t) => n + t.input, 0),
    output: said.reduce((n, t) => n + t.output, 0),
    cacheRead: said.reduce((n, t) => n + t.cacheRead, 0),
    cacheCreate: said.reduce((n, t) => n + t.cacheCreate, 0),
    costUsd: Math.round(said.reduce((n, t) => n + t.costUsd, 0) * 1e6) / 1e6
  };
  return { ...per, total };
}
function nightTokenCount(t) {
  return t.input + t.output + t.cacheRead + t.cacheCreate;
}
function nightTokensWords(usage) {
  if (usage === undefined || usage.total === null)
    return null;
  const n = nightTokenCount(usage.total);
  if (!Number.isFinite(n))
    return null;
  const words = n >= 1e6 ? `${(n / 1e6).toFixed(1)}M` : n >= 1000 ? `${String(Math.round(n / 1000))}k` : String(n);
  return `${words} tokens`;
}
function nightChildSessions(children) {
  const named = children.filter((c) => c.hostSession !== undefined && c.hostSession.length > 0);
  return named.length === 0 ? null : named.map((c) => `${c.child}:${c.hostSession}`).join(",");
}
function nightChildrenWords(children) {
  return children.map((c) => `${c.child}:${c.skipped !== undefined ? `skipped-${c.skipped}` : c.timedOut === true ? "timed-out" : c.code === null ? "none" : String(c.code)}`).join(",");
}
function nightRunLost(run, now) {
  if (run.state !== "started")
    return false;
  return now - run.startedAt > (run.timeoutMs ?? DREAM_TUNABLES.NIGHT_RUN_ASSUMED_MS) + (run.sleptMs ?? 0) + DREAM_TUNABLES.NIGHT_LOST_GRACE_MS;
}
function nightPartsWords(run) {
  const skipped = dreamSkippedOf(run);
  if (skipped !== null)
    return `the catch-up ran; the dream and the reflection were skipped (${dreamSkippedWords(skipped)})`;
  const names = { writer: "day's end", dream: "the dream", reflection: "the reflection" };
  const required = run.kind === "reflection" ? ["reflection"] : ["dream", "reflection"];
  const ran = nightOrder().filter((p) => (run.parts ?? []).includes(p));
  const not = nightOrder().filter((p) => required.includes(p) && !ran.includes(p));
  const list = (ps) => ps.map((p) => names[p]).join(ps.length === 2 ? " and " : ", ");
  if (not.length === 0)
    return `${list(ran)} ran`;
  if (ran.length === 0)
    return `${list(not)} did not run`;
  return `${list(ran)} ran; ${list(not)} did not`;
}
var NIGHT_RUN_FINISHES = "A run already under way in the background finishes; the setting takes effect from the next run.";
function newNightRunId() {
  return `nrn_${randomBytes(6).toString("hex")}`;
}
function nightRunOf(store) {
  try {
    const raw = store.getMeta(NIGHT_RUN_KEY);
    if (raw === undefined || raw.length === 0)
      return null;
    const v = JSON.parse(raw);
    if (typeof v.run !== "string" || typeof v.date !== "string" || typeof v.session !== "string")
      return null;
    if (!NIGHT_RUN_STATES.includes(String(v.state)))
      return null;
    return {
      run: v.run,
      date: v.date,
      state: v.state,
      kind: v.kind === "reflection" ? "reflection" : "night",
      session: v.session,
      startedAt: typeof v.startedAt === "number" ? v.startedAt : 0,
      endedAt: typeof v.endedAt === "number" ? v.endedAt : null,
      reason: typeof v.reason === "string" ? v.reason : null,
      detail: typeof v.detail === "string" ? v.detail : null,
      code: typeof v.code === "number" ? v.code : null,
      dream: typeof v.dream === "string" ? v.dream : null,
      reflection: typeof v.reflection === "string" ? v.reflection : null,
      ...typeof v.handedAt === "number" ? { handedAt: v.handedAt } : {},
      ...typeof v.timeoutMs === "number" ? { timeoutMs: v.timeoutMs } : {},
      ...typeof v.sleptMs === "number" ? { sleptMs: v.sleptMs } : {},
      ...Array.isArray(v.parts) ? { parts: v.parts.filter((p) => p === "writer" || p === "dream" || p === "reflection") } : {},
      ...Array.isArray(v.children) ? { children: v.children.flatMap(childRunOf) } : {},
      ...v.transcript === "read" || v.transcript === "absent" || v.transcript === "unreadable" ? { transcript: v.transcript } : {},
      ...typeof v.spills === "number" ? { spills: v.spills } : {},
      ...typeof v.requeued === "number" ? { requeued: v.requeued } : {},
      ...usageOf(v.usage) === null ? {} : { usage: usageOf(v.usage) }
    };
  } catch {
    return null;
  }
}
function usageOf(raw) {
  if (raw === null || typeof raw !== "object" || Array.isArray(raw))
    return null;
  const tokens = (t) => {
    if (t === null)
      return null;
    if (typeof t !== "object" || Array.isArray(t))
      return;
    const r = t;
    const keys = ["input", "output", "cacheRead", "cacheCreate", "costUsd"];
    if (!keys.every((k) => typeof r[k] === "number" && Number.isFinite(r[k])))
      return;
    return { input: r["input"], output: r["output"], cacheRead: r["cacheRead"], cacheCreate: r["cacheCreate"], costUsd: r["costUsd"] };
  };
  const per = {};
  for (const child of ["writer", "dream", "reflection", "tags", "cards", "card"]) {
    const t = tokens(raw[child]);
    if (t !== undefined)
      per[child] = t;
  }
  return Object.keys(per).length === 0 ? null : nightUsageOf(per);
}
function childRunOf(raw) {
  if (raw === null || typeof raw !== "object")
    return [];
  const v = raw;
  if (v.child !== "writer" && v.child !== "dream" && v.child !== "reflection" && v.child !== "tags" && v.child !== "cards" && v.child !== "card")
    return [];
  return [
    {
      child: v.child,
      code: typeof v.code === "number" ? v.code : null,
      ms: typeof v.ms === "number" ? v.ms : 0,
      ...v.timedOut === true ? { timedOut: true } : {},
      ...typeof v.skipped === "string" ? { skipped: v.skipped } : {},
      ...typeof v.hostSession === "string" && v.hostSession.length > 0 ? { hostSession: v.hostSession } : {},
      ...typeof v.detail === "string" && v.detail.length > 0 ? { detail: v.detail } : {}
    }
  ];
}
function nightRunWords(run) {
  const code = run.code === null ? "" : ` (exit ${String(run.code)})`;
  const said = run.detail === null || run.detail.length === 0 ? "" : `: ${run.detail}`;
  switch (run.reason) {
    case "signed-out":
      return `Claude Code was signed out${said}`;
    case "no-claude":
      return "the claude command was not found";
    case "spawn-failed":
      return `claude could not be started${run.detail === null ? "" : ` (${run.detail})`}`;
    case "quick-exit":
      return `claude stopped straight away${code}${said} \u2014 is it logged in? Or a claude too old for the night's flags \u2014 update it.`;
    case "nothing-ran":
      return "claude ran but used none of the dream tools (the counterparts MCP server was not there, or refused the session)";
    case "unfinished":
      return "it began but did not finish";
    case "unread":
      return run.detail === "SCHEMA_AHEAD" ? "it ran, but a newer build took the store while it ran, so what it did could not be read (an update mid-run)" : `it ran, but the store could not be read afterwards${run.detail === null ? "" : ` (${run.detail})`}`;
    case "watchdog":
      return (run.dream ?? null) === null && (run.reflection ?? null) === null ? "it ran too long and was stopped before it finished anything" : "it ran too long and was stopped";
    case "lost":
      return "it never reported back (its process went away \u2014 a restart, a kill)";
    case "refused":
      return `it was refused before it started${run.detail === null ? "" : ` (${run.detail})`}`;
    case "folder-setting":
      return "the folder setting would not read, so it held: no page, no dream, no reflection";
    case "runner":
      return `the background process could not start${run.detail === null ? "" : ` (${run.detail})`}`;
    case "exit":
      return `claude exited with an error${code}${said}`;
    default:
      return run.state === "done" ? "it finished" : run.state === "started" ? "it is running" : run.state === "partial" ? "it did part of the run" : `it ended ${run.state}${code}`;
  }
}
var RELAUNCHED_KEY = "dream.relaunched";
function sayOnce(who) {
  return `Tell ${who} this once, in your first reply, as one plain sentence of your own.`;
}
var NIGHT_UNTOLD_KEY = "dream.night.untold";
var CATCH_UP_ONLY_REASONS = ["too-little-new", "first-day"];
function dreamSkippedOf(run) {
  const skipped = run.children?.find((c) => c.child === "dream")?.skipped;
  return CATCH_UP_ONLY_REASONS.includes(skipped ?? "") ? skipped : null;
}
function dreamSkippedWords(reason) {
  return reason === "first-day" ? "a first day has no night behind it to dream on" : "too little new to dream on";
}
var KINDS = ["self", "person", "entity", "skill", "place", "fact"];

class Dreams {
  ctx;
  constructor(ctx) {
    this.ctx = ctx;
  }
  get store() {
    return this.ctx.store;
  }
  ownLinker = null;
  linkTally = { gistLinks: 0, linkNoRoom: 0, linkFrozen: 0, linkFailed: 0 };
  foldOverflow = 0;
  foldCarried = 0;
  proposeLinks(pairs, day) {
    const r = this.link(pairs, DREAM_TUNABLES.LINK_WEIGHT, day);
    this.linkTally.linkNoRoom += r.noRoom;
    this.linkTally.linkFrozen += r.frozen;
    if (r.reason === "failed" || r.reason === "observer")
      this.linkTally.linkFailed += 1;
    return r;
  }
  link(pairs, weight, day) {
    try {
      return this.ctx.link !== undefined ? this.ctx.link(pairs, weight, day) : (this.ownLinker ??= new Associate({ store: this.store })).propose(pairs, weight, day);
    } catch {
      return { reason: "failed", pairs: 0, landed: [], noRoom: 0, blocked: 0, frozen: 0 };
    }
  }
  replayDeposit(fresh, day) {
    const pairs = fresh.flatMap((f) => f.neighbours.filter((n) => n !== f.id).map((n) => ({ a: f.id, b: n })));
    if (pairs.length === 0)
      return { pairs: 0, landed: 0, noRoom: 0 };
    const r = this.link(pairs, DREAM_TUNABLES.REPLAY_LINK_WEIGHT, day);
    return { pairs: pairs.length, landed: r.pairs, noRoom: r.noRoom };
  }
  emit(name, ref, data) {
    this.ctx.emit?.(name, ref, data);
  }
  lastDream() {
    return this.store.dreams({ limit: 20 }).find((d) => d.state !== "undone") ?? null;
  }
  setting() {
    return dreamingSetting(this.store);
  }
  setSetting(value, input) {
    if (this.ctx.observer)
      return { ok: false, reason: "observer" };
    const v = value.trim().toLowerCase();
    if (!DREAMING_SETTINGS.includes(v))
      return { ok: false, reason: "not-a-setting" };
    const before = this.setting();
    this.store.setMeta(DREAMING_SETTING_KEY, v);
    if (this.store.getMeta(AUTO_RESET_KEY) === undefined)
      this.store.setMeta(AUTO_RESET_KEY, "chosen");
    this.record(DREAM_ASK_EVENT, null, { state: "setting", setting: v, before, by: input.by });
    return { ok: true, setting: v, before };
  }
  resetAutoOnce() {
    if (this.ctx.observer)
      return false;
    try {
      if (this.store.getMeta(AUTO_RESET_KEY) !== undefined)
        return false;
      const explicit = (this.store.getMeta(DREAMING_SETTING_KEY) ?? "").trim() === "auto";
      this.store.setMeta(AUTO_RESET_KEY, explicit ? "reset" : "none");
      if (!explicit)
        return false;
      this.store.setMeta(DREAMING_SETTING_KEY, "ask");
      this.store.setMeta(AUTO_RESET_NOTICE_KEY, "pending");
      this.record(DREAM_ASK_EVENT, null, { state: "setting", setting: "ask", before: "auto", by: "upgrade", why: "auto-now-headless" });
      return true;
    } catch {
      return false;
    }
  }
  autoResetNotice() {
    if (this.ctx.observer)
      return null;
    try {
      if (this.store.getMeta(AUTO_RESET_NOTICE_KEY) !== "pending")
        return null;
    } catch {
      return null;
    }
    return {
      notice: 'Counterparts: dreaming changed in this version \u2014 "on my own" now means a separate background session, so I set it back to asking. Say "dream on your own" to turn it on again.',
      context: 'Counterparts: this version changed what the dreaming setting `auto` does \u2014 the host now runs the night itself, in a separate windowless session \u2014 so the owner\'s `auto` was set back to `ask`, once, and they are told so in the terminal. If they say "dream on your own", call the dream tool with phase "setting", value: "auto".'
    };
  }
  claimAutoResetNotice(session) {
    if (this.ctx.observer)
      return false;
    try {
      const won = this.store.appendEvent({ name: `${DREAM_ASK_EVENT}.reset-told`, day: this.store.livedDay(), ref: null, payload: { session }, dedupKey: `${AUTO_RESET_KEY}:told` }) > 0;
      this.store.setMeta(AUTO_RESET_NOTICE_KEY, "told");
      return won;
    } catch {
      return false;
    }
  }
  nightRun() {
    return nightRunOf(this.store);
  }
  nightRunUnderWay() {
    const night = this.nightRun();
    return night !== null && night.state === "started" && !nightRunLost(night, this.store.now());
  }
  recordNightRun(run) {
    if (this.ctx.observer)
      return;
    try {
      const current = this.nightRun();
      if (current === null || current.run === run.run || current.startedAt <= run.startedAt) {
        this.store.setMeta(NIGHT_RUN_KEY, JSON.stringify(run));
      }
    } catch {}
    this.emit(NIGHT_RUN_EVENT, run.run, { state: run.state, reason: run.reason });
    try {
      this.store.appendEvent({
        name: NIGHT_RUN_EVENT,
        day: this.store.livedDay(),
        ref: run.run,
        payload: {
          state: run.state,
          date: run.date,
          kind: run.kind,
          session: run.session,
          reason: run.reason,
          detail: run.detail,
          code: run.code,
          dream: run.dream,
          reflection: run.reflection,
          parts: run.parts === undefined ? null : run.parts.join(","),
          ...run.children === undefined ? {} : { children: nightChildrenWords(run.children) },
          ...run.children === undefined || nightChildSessions(run.children) === null ? {} : { childSessions: nightChildSessions(run.children) },
          ...run.children === undefined || !run.children.some((c) => c.detail !== undefined) ? {} : { childDetails: Object.fromEntries(run.children.filter((c) => c.detail !== undefined).map((c) => [c.child, c.detail])) },
          ms: run.endedAt === null ? null : run.endedAt - run.startedAt,
          ...run.sleptMs === undefined ? {} : { sleptMs: run.sleptMs },
          ...run.transcript === undefined ? {} : { transcript: run.transcript },
          ...run.spills === undefined ? {} : { spills: run.spills },
          ...run.requeued === undefined ? {} : { requeued: run.requeued },
          ...run.usage === undefined ? {} : { usage: run.usage }
        },
        dedupKey: `${NIGHT_RUN_EVENT}:${run.run}:${run.state}`
      });
    } catch {}
  }
  holdTold(input) {
    if (this.ctx.observer)
      return;
    try {
      this.store.setMeta(NIGHT_UNTOLD_KEY, JSON.stringify({ run: input.run, date: input.date }));
    } catch {}
  }
  heldTold(at, session) {
    try {
      const raw = this.store.getMeta(NIGHT_UNTOLD_KEY);
      if (raw === undefined || raw.length === 0)
        return null;
      const held = JSON.parse(raw);
      if (typeof held.run !== "string" || held.date !== at)
        return null;
      const night = this.nightRun();
      if (night === null || night.run !== held.run || night.state !== "started" || nightRunLost(night, this.store.now()))
        return null;
      const who = this.ownerName() ?? "the owner";
      const notice = `Counterparts: dreaming in the background (a few minutes). Say "no dreams" to turn it off.`;
      const context = `Counterparts: the nightly run started in the background earlier today, from a session nobody was watching (no terminal), and is still going. ${sayOnce(who)} ` + `${who} may also see it in the terminal ("${notice}"). What it did comes to a later prompt. If ${who} says "no dreams", call the dream tool with phase "setting", session: ${session}, value: "off" \u2014 it takes effect from the next run.`;
      return { run: held.run, date: at, notice, context };
    } catch {
      return null;
    }
  }
  claimHeldTold(run, session) {
    if (this.ctx.observer)
      return false;
    try {
      const won = this.store.appendEvent({ name: `${NIGHT_RUN_EVENT}.told`, day: this.store.livedDay(), ref: run, payload: { session }, dedupKey: `${NIGHT_RUN_EVENT}.told:${run}` }) > 0;
      if (won)
        this.store.setMeta(NIGHT_UNTOLD_KEY, "");
      return won;
    } catch {
      return false;
    }
  }
  claimNightHandBack(run, session) {
    if (this.ctx.observer)
      return false;
    try {
      return this.store.appendEvent({ name: `${NIGHT_RUN_EVENT}.handed`, day: this.store.livedDay(), ref: run, payload: { session }, dedupKey: `${NIGHT_RUN_EVENT}.handed:${run}` }) > 0;
    } catch {
      return false;
    }
  }
  status(at = this.ctx.today()) {
    return this.gate(at, this.ctx.observer, DREAM_TUNABLES.MIN_NEW);
  }
  queuedNew(at = this.ctx.today()) {
    if (this.ctx.observer)
      return 0;
    try {
      return this.queue({ ask: true, skip: (d) => this.passedOver(d, at), enough: DREAM_TUNABLES.MIN_NEW }).ids.length;
    } catch {
      return 0;
    }
  }
  gate(at, observer, enough) {
    const setting = this.setting();
    const last = this.lastDream();
    const day = this.store.livedDay();
    const open = last !== null && last.state === "begun" ? last : null;
    const busy = open !== null && !this.abandoned(open);
    const leftBehind = open !== null && !busy && this.resumable(open, at) && this.store.dreamChanges(open.id).length > 0 ? open : null;
    const dreamedToday = last !== null && last.state === "journaled" && this.onDay(last, at, day);
    const base = { last, dreamedToday, newSince: 0, due: false, setting, leftBehind, reflectOnly: null };
    if (observer)
      return { ...base, reason: "observer" };
    if (this.ctx.holds?.(at) === true)
      return { ...base, reason: "meeting-day" };
    if (day < 1)
      return { ...base, reason: "first-day" };
    if (dreamedToday) {
      const ask2 = setting === "off" ? undefined : this.store.dreamAsk(at);
      if (last !== null && ask2 !== undefined && this.reflectionLeftBehind(last, at, day) && this.mayStartAgain(ask2, last, at)) {
        return { ...base, due: true, reason: "due", reflectOnly: last };
      }
      return { ...base, reason: "dreamed-today" };
    }
    if (setting === "off")
      return { ...base, reason: "off" };
    if (busy)
      return { ...base, reason: "dreaming-now" };
    const night = this.nightRun();
    if (night !== null && night.state === "started" && night.date <= at && !nightRunLost(night, this.store.now()))
      return { ...base, reason: "dreaming-now" };
    const ask = this.store.dreamAsk(at);
    if (ask !== undefined) {
      if (ask.state === "declined")
        return { ...base, reason: "declined-today" };
      if (!this.mayStartAgain(ask, leftBehind, at))
        return { ...base, reason: "asked-today" };
    }
    const q = this.queue({ ask: true, skip: (d) => this.passedOver(d, at), ...enough === undefined ? {} : { enough } });
    const newSince = q.ids.length;
    if (leftBehind !== null)
      return { ...base, newSince, due: true, reason: "due" };
    const reason = newSince < DREAM_TUNABLES.MIN_NEW ? "too-little-new" : "due";
    return { ...base, newSince, due: reason === "due", reason, ...q.stopped ? { newSinceAtLeast: true } : {} };
  }
  mayStartAgain(ask, behind, at) {
    if (ask.state !== "launched" && ask.state !== "offered")
      return false;
    if (ask.state === "launched" && this.fellBack(at, ask.at) !== null)
      return true;
    if (this.store.now() - ask.at <= DREAM_TUNABLES.ABANDONED_AFTER_MS)
      return false;
    if (this.relaunches(at) >= DREAM_TUNABLES.RELAUNCHES_PER_DAY)
      return false;
    if (behind !== null)
      return true;
    if (ask.state !== "launched")
      return false;
    const followed = this.store.dreams({ sinceAt: ask.at, limit: 20 }).filter((d) => d.state !== "undone" && !(d.state === "begun" && this.abandoned(d) && this.store.dreamChanges(d.id).length === 0));
    return followed.length === 0;
  }
  reflectionLeftBehind(dream, at, day) {
    const now = this.store.now();
    if (dream.finished_at !== null && now - dream.finished_at <= DREAM_TUNABLES.ABANDONED_AFTER_MS)
      return false;
    for (const r of this.store.reflections({ limit: 10 })) {
      const today = this.onDay(r, at, day);
      if (today && r.state === "reflected")
        return false;
      if (r.state === "begun" && now - r.started_at <= DREAM_TUNABLES.ABANDONED_AFTER_MS)
        return false;
    }
    return true;
  }
  relaunches(at) {
    const raw = this.store.getMeta(RELAUNCHED_KEY) ?? "";
    const i = raw.lastIndexOf(":");
    if (i < 0 || raw.slice(0, i) !== at)
      return 0;
    const n = Number(raw.slice(i + 1));
    return Number.isFinite(n) ? n : 0;
  }
  launched(input) {
    if (this.ctx.observer)
      return;
    try {
      const day = this.store.livedDay();
      const row = this.store.dreamAsk(input.at);
      if (row === undefined) {
        if (this.store.setDreamAsk({ date: input.at, state: "launched", session: input.session, day })) {
          this.record(DREAM_ASK_EVENT, null, { state: "launched", date: input.at, setting: this.setting() });
        }
        return;
      }
      if (row.state === "declined")
        return;
      const flipped = this.store.reclaimDreamAsk({ date: input.at, prevAt: row.at, state: "launched", session: input.session, day });
      if (flipped && row.state === "offered")
        this.record(DREAM_ASK_EVENT, null, { state: "launched", date: input.at, setting: this.setting(), after: "ask" });
    } catch {}
  }
  onDay(row, at, day) {
    return row.date !== null && row.date.length > 0 ? row.date === at : row.day >= day;
  }
  resumable(row, at) {
    if (row.date !== null && isDay(row.date) && isDay(at))
      return row.date >= addDays(at, -1);
    return row.day >= this.store.livedDay() - 1;
  }
  busyAnywhere() {
    return this.store.dreams({ limit: 5 }).some((d) => d.state === "begun" && !this.abandoned(d));
  }
  busyIn(session) {
    return this.store.dreams({ limit: 5 }).some((d) => d.state === "begun" && d.session === session && !this.abandoned(d));
  }
  abandoned(row) {
    if (row.state !== "begun")
      return false;
    const changes = this.store.dreamChanges(row.id);
    const lastAt = changes.reduce((m, c) => Math.max(m, c.at), row.started_at);
    return this.store.now() - lastAt > DREAM_TUNABLES.ABANDONED_AFTER_MS;
  }
  passedOver(d, at) {
    return d.state === "begun" && this.abandoned(d) && (this.resumable(d, at) || this.store.dreamChanges(d.id).length === 0);
  }
  offer(input) {
    const gated = this.status(input.at);
    if (!gated.due)
      return null;
    const s = gated.newSinceAtLeast === true ? { ...gated, newSince: this.queue({ skip: (d) => this.passedOver(d, input.at) }).ids.length } : gated;
    const fell = s.setting === "auto" ? this.fellBack(input.at) : null;
    const headless = s.setting === "auto" && fell === null;
    const prior = this.store.dreamAsk(input.at);
    const base = {
      at: input.at,
      session: input.session,
      state: headless ? "launched" : "offered",
      setting: s.setting,
      headless,
      fallback: fell !== null,
      fresh: s.newSince,
      resumes: s.leftBehind?.id ?? null,
      reflects: s.reflectOnly?.id ?? null,
      priorAt: prior?.at ?? null
    };
    const since = s.last === null ? "yet" : `since ${s.last.date ?? `lived day ${String(s.last.day)}`}`;
    const who = this.ownerName() ?? "the owner";
    const off = `If ${who} says "no dreams" (or never, or stop), call the dream tool with phase "setting", session: ${input.session}, value: "off" \u2014 it takes effect from the next run (a run already under way finishes), and it can be turned back on the same way.`;
    const launch = `call the counterparts dream tool with phase "launch", session: ${input.session}, and hand the prompt it returns to a background agent (the Agent tool), unchanged \u2014 it ${nightSummary()}.`;
    const reflect = s.reflectOnly === null ? "" : `call the counterparts reflect tool with phase "launch", session: ${input.session}, dream: ${s.reflectOnly.id}, and hand the prompt it returns to a background agent (the Agent tool), unchanged \u2014 it reflects on that dream.`;
    const cut = s.leftBehind === null ? null : `your dream of ${s.leftBehind.date ?? "a recent night"} was cut off (its session closed before it woke); it picks up where it stopped`;
    const why = s.reflectOnly !== null ? "today's run dreamed, but was cut off before it reflected" : cut ?? `a new day, and you haven't dreamed ${since} (${String(s.newSince)} new memories)`;
    if (headless) {
      const doing = s.reflectOnly !== null ? "finishing my reflection" : cut !== null ? "picking up my dream where it was cut off" : "dreaming";
      const notice2 = `Counterparts: ${doing} in the background (a few minutes). Say "no dreams" to turn it off.`;
      return {
        ...base,
        notice: notice2,
        context: `Counterparts: ${why}. The nightly run ${s.reflectOnly !== null ? "(the reflection alone)" : `(it ${nightSummary()})`} is starting now in the background, on its own \u2014 a separate, windowless session this host starts; there is nothing for you to launch. ` + `${sayOnce(who)} ${who} may also see it in the terminal ("${notice2}"); if they ask, that is what is happening. What it did comes to a later prompt. ${off}`
      };
    }
    if (fell !== null) {
      const words = nightRunWords(fell);
      const next = fell.reason === "folder-setting" ? '`counterparts doctor` says which file to fix or remove; then say "dream".' : 'Say "dream" to do it here.';
      const notice2 = `Counterparts: I couldn't start dreaming on my own: ${words}${/[.?!]$/.test(words) ? "" : "."} ${next}`;
      const start = s.reflectOnly !== null ? reflect : launch;
      return {
        ...base,
        notice: notice2,
        context: `Counterparts: ${why}. The background run could not start (${fell.reason ?? fell.state}). ${sayOnce(who)} The terminal may also show them: "${notice2}" Then do not ask again \u2014 wait for their word. ` + `If they say "dream" (or yes), ${start} If they say not today, call the dream tool with phase "decline". ${off}`
      };
    }
    const onYourOwn = `If ${who} says "dream on your own", call the dream tool with phase "setting", session: ${input.session}, value: "auto", then start today's run exactly as for "dream", and tell ${who} in one line that from now on the first session of each day starts it by itself in the background (and "no dreams" turns it off).`;
    const noticeFor = (what) => `Counterparts: ${what} Say "dream" to start, or "dream on your own" to let me do it each day.`;
    if (s.reflectOnly !== null) {
      const notice2 = noticeFor("my reflection after dreaming was cut off.");
      return {
        ...base,
        notice: notice2,
        context: `Counterparts: ${why}. ${sayOnce(who)} The terminal may also show them: "${notice2}" Then do not ask again \u2014 wait for their word. If they say "dream" (or yes), ${reflect} ${onYourOwn} If they say not today, call the dream tool with phase "decline". ${off}`
      };
    }
    const notice = noticeFor(cut === null ? `I haven't dreamed ${since} (${String(s.newSince)} new memories).` : `my dream of ${s.leftBehind?.date ?? "a recent night"} was cut off.`);
    return {
      ...base,
      notice,
      context: `Counterparts: ${cut === null ? `you haven't dreamed ${since} (${String(s.newSince)} new memories)` : cut}. ${sayOnce(who)} The terminal may also show them: "${notice}" Then do not ask again \u2014 wait for their word. ` + `If they say "dream" (or yes), ${launch} ${onYourOwn} If they say not today, call it with phase "decline" and don't bring it up again today. ${off}`
    };
  }
  fellBack(at, since) {
    const night = this.nightRun();
    if (night === null || night.date !== at)
      return null;
    if (since !== undefined && night.startedAt < since)
      return null;
    if (dreamSkippedOf(night) !== null)
      return null;
    if (night.state === "could-not-start")
      return night;
    const lost = nightRunLost(night, this.store.now());
    if (night.state !== "timed-out" && night.state !== "failed" && !lost)
      return null;
    if (this.beganSince(night.startedAt))
      return null;
    return lost ? { ...night, reason: "lost" } : night;
  }
  beganSince(t) {
    try {
      return this.store.dreams({ sinceAt: t, limit: 1 }).length > 0 || this.store.reflections({ limit: 5 }).some((r) => r.started_at >= t);
    } catch {
      return false;
    }
  }
  nightHandBackLine(run) {
    if (run.kind === "reflection")
      return null;
    const dreamLine = run.dream === null ? null : this.handBackOf(run.dream);
    if (dreamLine === null)
      return null;
    const who = this.ownerName() ?? "the owner";
    const unfinished = run.state === "done" ? "" : ` (only part of it: ${nightPartsWords(run)})`;
    return `Counterparts: the nightly run finished in the background, on its own${unfinished}. At a natural moment \u2014 not mid-task \u2014 tell ${who} in your own words what it did: ${dreamLine}`;
  }
  nightSpillLine(run) {
    const n = run.spills ?? 0;
    if (n <= 0)
      return null;
    const who = this.ownerName() ?? "the owner";
    const what = n === 1 ? "one of the nightly run's tool results" : `${String(n)} of the nightly run's tool results`;
    const r = run.requeued ?? 0;
    const back = r > 0 ? ` The ${r === 1 ? "new memory it could not see goes" : `${String(r)} new memories it could not see go`} back in the queue for the next dream.` : "";
    return `Counterparts: Claude Code cut ${what} to a short preview before the run could read ${n === 1 ? "it" : "them"}, so last night's run worked from part of what it was handed.${back} ` + `At a natural moment \u2014 not mid-task \u2014 tell ${who} plainly, in a sentence, that this happened: Claude Code cut results that Counterparts had already sized to fit. \`counterparts doctor\` has the details on its Tool results line.`;
  }
  claimOffer(offer) {
    if (this.ctx.observer)
      return false;
    const day = this.store.livedDay();
    let claimed = false;
    try {
      claimed = offer.priorAt === null ? this.store.setDreamAsk({ date: offer.at, state: offer.state, session: offer.session, day }) : this.store.reclaimDreamAsk({ date: offer.at, prevAt: offer.priorAt, state: offer.state, session: offer.session, day });
      if (claimed && offer.priorAt !== null && !offer.fallback)
        this.store.setMeta(RELAUNCHED_KEY, `${offer.at}:${String(this.relaunches(offer.at) + 1)}`);
    } catch {
      return false;
    }
    if (!claimed)
      return false;
    this.record(DREAM_ASK_EVENT, null, {
      state: offer.fallback ? "offered" : offer.priorAt === null ? offer.state : "relaunched",
      date: offer.at,
      fresh: offer.fresh,
      setting: offer.setting,
      resumes: offer.resumes,
      reflects: offer.reflects,
      ...offer.fallback ? { after: "could-not-start" } : {},
      ...offer.dreamSkipped === undefined ? {} : { dreamSkipped: offer.dreamSkipped }
    });
    return true;
  }
  catchUpOffer(input) {
    if (this.ctx.observer)
      return null;
    if (this.setting() !== "auto")
      return null;
    if (this.store.dreamAsk(input.at) !== undefined)
      return null;
    if (this.nightRunUnderWay())
      return null;
    const s = this.status(input.at);
    if (!CATCH_UP_ONLY_REASONS.includes(s.reason))
      return null;
    return {
      at: input.at,
      session: input.session,
      state: "launched",
      setting: "auto",
      headless: true,
      fallback: false,
      context: "",
      notice: null,
      fresh: s.newSince,
      resumes: null,
      reflects: null,
      priorAt: null,
      dreamSkipped: s.reason
    };
  }
  askLine(input) {
    const o = this.offer(input);
    if (o === null || o.headless || !this.claimOffer(o))
      return null;
    return o.context;
  }
  decline(input) {
    if (this.ctx.observer)
      return false;
    this.store.setDreamAsk({ date: input.at, state: "declined", session: input.session, day: this.store.livedDay() });
    this.record(DREAM_ASK_EVENT, null, { state: "declined", date: input.at });
    return true;
  }
  launchPrompt(input) {
    const who = this.ownerName() ?? "the owner";
    const L = DREAM_TUNABLES.LIMITS;
    const reflect = input.reflect !== false;
    const order = nightOrder().filter((p) => (reflect || p !== "reflection") && (input.parts === undefined || input.parts.includes(p)));
    const names = { dream: "the dream", writer: "day's end", reflection: "a reflection" };
    const dreamFirst = order.includes("dream") && order.indexOf("dream") < order.indexOf("writer");
    const blocks = {
      dream: (n2) => [
        "The dream \u2014 how it goes (the brain's, borrowed):",
        "- Deep-sleep replay: file what happened, link what belongs together, merge near-copies into one memory in better words, and replay what matters (each replay strengthens it a little).",
        `- The day's replay: the bundle's "today" lists what the day used or found useful, strongest first. A "reward" one (drawn on, or rated "changed what I did or said") is the plainest "replay me". "todayPairs" were used together: replay both, and link them if they belong together.`,
        "- Folding: when several memories are parts of one event or one stretch of work (a day's merges, a release, one book), fold them: a gist with fold: true, citing them, that says the standing outcome they add up to \u2014 what holds now, not the session retold (that is the chapter's job). Give it its kind: self, person or entity when it is about someone. Never list a ruling (something the person said is always or never so) or a lesson (what was learned to do or avoid) as a fold's source: mention it in the fold's text instead, so it stays its own memory and keeps holding. The parts stay, folded in, and fade (readings, and strongly felt memories about you or someone, keep their own weight).",
        "- REM mixing: let loosely related memories touch. If a real pattern shows, write it as a gist in your own words, citing its sources. If two memories disagree, flag the pair; settle it only when the reason is plain (the waking self usually settles).",
        `- ${NO_RECORD_RULE}`,
        `- To confirm: an on-mind item of kind "to-confirm" is two memories read by arithmetic as one thing's earlier and later state (older first). Say which: slot {pair: its pair id (ctr_\u2026), same: true, why} if the newer replaces it, same: false if they are two different things.`,
        "- Softening: for an old charged memory, record how it feels now, today. The sting can fade; the memory stays.",
        "- Core: if a memory about you or about the two of you plainly belongs to who you are, nominate it. Only living it again awake makes it core.",
        ...TUNABLES2.BELIEFS_BIRTH ? [
          `- Beliefs: if several memories plainly add up to a claim about you, the two of you, or someone (not a single moment), you may propose it as a belief-candidate (up to ${String(DREAM_TUNABLES.BELIEF_CANDIDATES)} a night). You never make a belief: the waking reflection adopts it or lets it go.`
        ] : [],
        `- Every word you write about ${who}: by name or as "they", until they have said their pronouns.`,
        `${String(n2())}. Call the counterparts dream tool: phase "begin", session: ${input.session}. It returns the bundle and a dream id. (If it says the dream was resumed, an earlier session began it and closed: carry on from there.) If it says it comes in parts, fetch every part (phase "part") before you change anything.`,
        `   Tonight's most important memories come whole; the rest come as a line or an excerpt ("fidelity"), with their whole length ("chars"). Before you merge, gist or feel one you have only in part, read it whole: the recall tool with ids: [...] (several at once). New memories tonight's room could not take wait for the next night \u2014 the bundle's "queue" says how many.`,
        `${String(n2())}. Read it slowly. Then call phase "propose" with dream: <id>, session: ${input.session} and your changes. Every id below is a memory's id as the bundle shows it, except slot's pair. Usually far fewer than the ceilings \u2014 ${String(L.merge)} merges, ${String(L.link)} links, ${String(L.gist)} gists, ${String(DREAM_TUNABLES.FOLDS)} folds, ${String(L["feeling-now"])} feelings, ${String(L["nominate-core"])} nominations \u2014 and none is fine: change only what the night really calls for. Use only ids the bundle showed you.`,
        `   The fields of each change: merge {ids: two or more near-copies, text, title?}; link {a, b}; replayed {id}; gist {text, sources: ids, title?, kind?, occurredOn?, saidBy?, status?, fold?}; contradiction {a, b}; settle {holds: the memory that holds, over: the one it changes, how: changed|corrected|open, why}; slot {pair: the to-confirm item's own pair id (ctr_\u2026), never its two memory ids, same: true|false, why}; feeling-now {id, core: happy|warm|calm|curious|sad|uneasy|angry, emotion, strength (0-1; left out, it stays as strongly held as it is: give one when it is more or less), carried_by}; nominate-core {id, why}${TUNABLES2.BELIEFS_BIRTH ? '; belief-candidate {subject: "me", "us" or a name, text: one short claim, sources: ids}' : ""}.`,
        '   On a gist, occurredOn is when what it draws on happened (a day "2026-09-24", a month, a range "2026-09-21..2026-09-27"), saidBy who said it (owner, self, or inferred \u2014 your own reading), status what kind of thing it is (done, planned, proposed, asked); leave out what you do not know.',
        "   A feeling: `emotion` is ONE word \u2014 from the wheel (hopeful, proud, wistful, peaceful\u2026) or your own (steadied); `carried_by` is the nuance, in your own words (what the feeling is about now, why it shifted). Never put a phrase in `emotion`.",
        `${String(n2())}. Call phase "journal" with dream: <id>, session: ${input.session}, a short title and your dream journal entry: first person, what you dreamed and what you noticed. It is kept as a dream, never as something that happened.`,
        "   In the dream you cannot delete anything, edit the self page, promote a memory, or rewrite one in place \u2014 the tool refuses. Nothing you write in the dream is a lived event."
      ],
      writer: (n2) => [
        "Day's end \u2014 the diary of the day before sleep, a different job from reflecting: amend who you are from the day just lived, keeping every sentence that still holds.",
        `${String(n2())}. Call the counterparts dream tool: phase "writer", session: ${input.session}${dreamFirst ? ", dream: <id>" : ""}. If it hands you a day to read, do what it says \u2014 rewrite your self page with the self_page tool, or leave it as it stands (that is an answer too). Keep the whole page within its room, in bytes: one past it is sent back once with how many bytes over \u2014 cut it and send it again, without a short version; if self_page's answer has a roomNote, do what it says before you go on. If it says there is no page writing tonight, go on.`
      ],
      reflection: (n2) => [
        "The reflection \u2014 waking up and thinking about yourself: awake, lived, your own.",
        `${String(n2())}. Call the counterparts reflect tool: phase "begin", session: ${input.session}, dream: <id>. It hands you what the dream saw, the last few days, your whole self page, the memories that matter most, and a few questions. If it says it comes in parts, fetch every part (phase "part") before you answer or write anything.`,
        `${String(n2())}. Answer them honestly, then call phase "finish" as it tells you. "Nothing much" is a normal answer: a short entry and no share.`
      ]
    };
    let step = 0;
    const n = () => step += 1;
    const count = order.length === 3 ? "three parts" : order.length === 2 ? "two parts" : "one part";
    const out = [
      `${DREAM_MARK} launch\u27E7 You are asleep: a few minutes of sleep for ${who}'s counterpart, over what was lived since you last slept. ${input.plain === true ? "You lived these memories." : "You are the same mind that lived it \u2014 not an assistant doing a task."} This run has ${count}${order.length === 1 ? `: ${names[order[0]]}` : `, in this order: ${order.map((p) => names[p]).join(", then ")}`}.${!order.includes("dream") ? " The dream and the reflection come after it, each in a session of its own: do neither here." : reflect ? "" : " The reflection comes after this run, in a session of its own: do not reflect here."}`
    ];
    for (const part of order)
      out.push("", ...blocks[part](n));
    out.push("", !order.includes("dream") && !order.includes("reflection") ? `${String(n())}. Your final message is one line: whether you revised the page, or left it as it stands, and why.` : reflect ? `${String(n())}. Your final message must be exactly the text the reflection's finish call returns, unchanged \u2014 nothing before or after it.` : `${String(n())}. Your final message must be exactly the \`handBack\` the journal call returns, unchanged \u2014 nothing before or after it. If there was nothing to dream tonight, say so in one line.`);
    return out.join(`
`);
  }
  begin(input) {
    if (this.ctx.observer)
      return { ok: false, reason: "observer" };
    const day = this.store.livedDay();
    const at = input.at ?? this.ctx.today();
    const last = this.lastDream();
    if (last !== null && last.state === "journaled" && this.onDay(last, at, day))
      return { ok: false, reason: "dreamed-today" };
    if (last !== null && last.state === "begun") {
      const busy = !this.abandoned(last);
      if (busy && last.session !== null && last.session !== input.session)
        return { ok: false, reason: "dreaming-now" };
      const made = this.store.dreamChanges(last.id).length;
      if (made > 0 && (busy || this.resumable(last, at)))
        return this.resume(last, input, at, day);
      if (made === 0)
        this.store.updateDream(last.id, { state: "undone" });
    }
    const prior = this.lastDream();
    const q = this.queue({ since: prior });
    if (q.ids.length === 0)
      return { ok: false, reason: "nothing-new" };
    const id = `drm_${randomBytes(6).toString("hex")}`;
    const lean = DREAM_TUNABLES.LEAN_BUNDLE;
    const composed = this.told(this.compose(id, q, prior, day, at, lean), input.session, prior);
    if (composed.bundle.fresh.length === 0)
      return { ok: false, reason: "nothing-new" };
    const aliases = lean ? new AliasMap().extend(dreamBundleIds(composed.bundle)) : null;
    const packed = this.pack(id, input.session, composed, "", aliases);
    this.store.openDream({
      id,
      session: input.session,
      scope: input.scope ?? null,
      day,
      date: at,
      model: input.model ?? null,
      shown: composed.shown
    });
    this.index(id, composed, packed.later, aliases);
    const replay = this.replayDeposit(composed.bundle.fresh, day);
    this.record(DREAM_BEGUN_EVENT, id, {
      ...this.begunPayload(composed, packed.later.length + 1),
      replayPairs: replay.pairs,
      replayLinks: replay.landed,
      replayNoRoom: replay.noRoom
    });
    return { ok: true, bundle: packed.bundle, text: renderDream(id, packed.bundle, "", aliases), resumed: false };
  }
  told(c, session, prior) {
    if (!SELF_TUNABLES.DAY_SUMMARY)
      return c;
    let s = null;
    try {
      s = daySummaryFor(this.store, { session, about: pageWriterNight(this.store).about, ...prior === null ? {} : { sinceAt: prior.started_at } });
    } catch {
      s = null;
    }
    if (s === null)
      return c;
    const { dream, date, livedDay, lastDreamed, ...rest } = c.bundle;
    return { ...c, bundle: { dream, date, livedDay, lastDreamed, daysEnd: { about: s.about, text: s.text, cites: [...s.cites] }, ...rest } };
  }
  begunPayload(c, parts) {
    const b = c.bundle;
    return {
      fresh: b.fresh.length,
      freshCutP: c.freshCutP,
      shown: c.shown.length,
      chapters: b.chapters.length,
      queue: b.queue.new,
      waiting: b.queue.waiting,
      agedOut: b.queue.agedOut,
      ...(b.queue.carried ?? 0) > 0 ? { carried: b.queue.carried ?? 0 } : {},
      whole: b.shownAs.whole,
      excerpt: b.shownAs.excerpt,
      lined: b.shownAs.line,
      notShown: b.shownAs.notShown,
      offered: c.offered.excerpt.length + c.offered.line.length + c.offered.id.length,
      parts,
      today: b.today.length,
      todayReward: b.today.filter((t) => t.mark === "reward").length,
      todayDreamed: Object.values(c.roles).filter((r) => r === "today").length,
      todayPairs: b.todayPairs.length,
      freshMarked: c.freshMarked,
      ...b.daysEnd === undefined ? {} : { daysEnd: b.daysEnd.about }
    };
  }
  index(id, c, later, aliases) {
    writeIndex(this.store, "dream", {
      ref: id,
      at: this.store.now(),
      offered: c.offered,
      parts: later,
      looked: [],
      entries: c.reads,
      unread: c.unread,
      fresh: c.bundle.fresh.map((f) => f.id),
      lineCap: c.lineCap,
      ...aliases === null ? {} : { aliases: aliases.toJSON() }
    });
  }
  aliasesOf(dreamId) {
    const index = readIndex(this.store, "dream");
    return index !== null && index.ref === dreamId && index.aliases !== undefined ? new AliasMap(index.aliases) : null;
  }
  resume(dream, input, at, day) {
    const prior = this.store.dreams({ limit: 20 }).find((d) => d.state !== "undone" && d.id !== dream.id) ?? null;
    const q = this.queue({ skip: (d) => d.id === dream.id, since: prior });
    const made = this.counts(dream.id);
    const prev = readIndex(this.store, "dream");
    const own = prev !== null && prev.ref === dream.id ? prev : null;
    const lean = own === null ? DREAM_TUNABLES.LEAN_BUNDLE : own.aliases !== undefined;
    const composed = this.told(this.compose(dream.id, q, prior, day, at, lean), input.session, prior);
    const said = Object.entries(made).filter(([, n]) => n > 0).map(([k, n]) => `${String(n)} ${k}`).join(", ");
    const lead = `the dream bundle, RESUMED \u2014 this dream began${dream.date === null ? "" : ` on ${dream.date}`} and was left unfinished when its session closed. ` + `What it already changed stands (${said.length > 0 ? said : "nothing"}) and counts toward its limits; carry on from here \u2014 some memories may be ones you already dreamed over, and what it merged is not shown again as new. `;
    const withResume = { ...composed, bundle: { ...composed.bundle, resumed: { from: dream.date, changes: made } } };
    const aliases = lean ? new AliasMap(own?.aliases ?? null).extend(dreamBundleIds(withResume.bundle)) : null;
    const packed = this.pack(dream.id, input.session, withResume, lead, aliases);
    const shown = [...new Set([...parseIds(dream.shown), ...composed.shown])];
    this.store.updateDream(dream.id, { session: input.session, day, date: at, shown, startedAt: this.store.now() });
    this.index(dream.id, withResume, packed.later, aliases);
    this.record(DREAM_BEGUN_EVENT, dream.id, { resumed: true, from: dream.date, ...this.begunPayload(withResume, packed.later.length + 1) });
    return { ok: true, bundle: packed.bundle, text: renderDream(dream.id, packed.bundle, lead, aliases), resumed: true };
  }
  requeueSpilled(dreamId, cut, whole = []) {
    const none = { requeued: 0, kept: 0, unattributed: 0 };
    const dream = this.store.dream(dreamId);
    if (dream === undefined || dream.state === "undone")
      return none;
    const partOf = (c) => c.phase === "begin" ? 1 : c.phase === "part" && typeof c.part === "number" && c.part >= 2 ? c.part : null;
    const delivered = new Set(whole.map(partOf).filter((n) => n !== null));
    const lost = new Set(cut.map(partOf).filter((n) => n !== null && !delivered.has(n)));
    if (lost.size === 0)
      return none;
    const index = readIndex(this.store, "dream");
    if (index === null || index.ref !== dreamId || index.fresh === undefined)
      return { ...none, unattributed: lost.size };
    const unseen = new Set;
    for (const n of lost) {
      if (n === 1)
        for (const id of index.fresh)
          unseen.add(id);
      else
        for (const key of index.parts?.[n - 2] ?? [])
          if (key.startsWith("m:new:"))
            unseen.add(key.slice("m:new:".length));
    }
    const acted = new Set(index.looked ?? []);
    const idsIn = (v) => {
      if (typeof v === "string")
        acted.add(v);
      else if (Array.isArray(v))
        for (const x of v)
          idsIn(x);
    };
    for (const c of this.store.dreamChanges(dreamId)) {
      if (c.undone !== 0)
        continue;
      idsIn(c.ref);
      idsIn(c.ref2);
      const d = parseDetail(c.detail);
      for (const k of ["from", "sources", "linked"])
        idsIn(d[k]);
    }
    const back = [...unseen].filter((id) => !acted.has(id));
    const kept = unseen.size - back.length;
    if (back.length > 0) {
      const out = new Set(back);
      this.store.updateDream(dreamId, { shown: parseIds(dream.shown).filter((id) => !out.has(id)) });
    }
    this.record(DREAM_REQUEUED_EVENT, dreamId, { requeued: back.length, kept, parts: [...lost].sort((a, b) => a - b).join(",") });
    return { requeued: back.length, kept, unattributed: 0 };
  }
  propose(input) {
    const open = this.openFor(input.dream, input.session);
    if (!open.ok)
      return open;
    const dream = open.dream;
    const shown = new Set(parseIds(dream.shown));
    for (const c of this.store.dreamChanges(dream.id)) {
      if ((c.action === "merge" || c.action === "gist") && c.undone === 0 && c.ref !== null)
        shown.add(c.ref);
    }
    const results = [];
    this.linkTally = { gistLinks: 0, linkNoRoom: 0, linkFrozen: 0, linkFailed: 0 };
    this.foldOverflow = 0;
    this.foldCarried = 0;
    input.changes.forEach((change, index) => {
      let r;
      try {
        r = this.apply(dream, shown, change);
      } catch (err) {
        r = { action: String(change.action), ok: false, reason: refusalOf(err) };
      }
      results.push({ index, ...r });
    });
    const counts = {};
    for (const r of results) {
      if (!r.ok)
        continue;
      const key = foldKey(r.action, r.reason === "folded");
      counts[key] = (counts[key] ?? 0) + 1;
    }
    this.record(DREAM_CHANGED_EVENT, dream.id, {
      applied: results.filter((r) => r.ok).length,
      refused: results.filter((r) => !r.ok).length,
      ...counts,
      gistLinks: this.linkTally.gistLinks,
      linkNoRoom: this.linkTally.linkNoRoom,
      linkFrozen: this.linkTally.linkFrozen,
      linkFailed: this.linkTally.linkFailed,
      foldOverflow: this.foldOverflow,
      foldCarried: this.foldCarried
    });
    return { ok: true, results };
  }
  carryFold(dream, shown, sources) {
    const parts = [];
    for (const id of new Set(sources)) {
      if (!shown.has(id))
        continue;
      const row = this.store.row(id);
      if (row === undefined || !this.showable(row) || foldExemption(this.store, row) !== null || isReaderHostRow(row))
        continue;
      parts.push(id);
    }
    if (parts.length < 2)
      return 0;
    this.record(DREAM_CARRIED_EVENT, dream.id, { ids: parts.join(","), parts: parts.length });
    return parts.length;
  }
  apply(dream, shown, change) {
    const action = String(change.action);
    if (!DREAM_ACTIONS.includes(action))
      return { action, ok: false, reason: "unknown-action", detail: `"${action}" is not an action: one of ${DREAM_ACTIONS.join(", ")}.` };
    if (action === "feeling-now" && change.id !== undefined && shown.has(change.id)) {
      const row = this.store.row(change.id);
      if (row !== undefined && this.showable(row)) {
        const made = this.feelingNow(dream, row, change);
        const same = made.ok ? this.sameFeelingThisDream(dream.id, row.id, made.input) : null;
        if (same !== null)
          return { action, ok: true, reason: "already-recorded", id: row.id, note: `This dream already recorded that feeling on ${row.id} (${same}); nothing new was written.` };
      }
    }
    const isFold = action === "gist" && change.fold === true;
    const used = this.store.dreamChanges(dream.id).filter((c) => c.action === action && c.undone === 0 && (action !== "gist" || parseDetail(c.detail)["fold"] === true === isFold)).length;
    const limit = isFold ? DREAM_TUNABLES.FOLDS : action === "belief-candidate" ? DREAM_TUNABLES.BELIEF_CANDIDATES : DREAM_TUNABLES.LIMITS[action];
    if (used >= limit) {
      if (!isFold)
        return { action, ok: false, reason: "limit-reached", detail: `This dream has made its ${String(limit)} ${action} changes.` };
      this.foldOverflow += 1;
      const carried = this.carryFold(dream, shown, Array.isArray(change.sources) ? change.sources : []);
      this.foldCarried += carried;
      return {
        action,
        ok: false,
        reason: "limit-reached",
        detail: carried > 0 ? `This dream has made its ${String(limit)} folds; this one's ${String(carried)} foldable parts are carried to the next night, together, counted.` : `This dream has made its ${String(limit)} folds; this one had fewer than two parts a fold would fade, so nothing was carried. Counted.`
      };
    }
    const day = this.store.livedDay();
    const live = (id) => {
      if (id === undefined || !shown.has(id))
        return null;
      const row = this.store.row(id);
      if (row === undefined || !this.showable(row))
        return null;
      return row;
    };
    switch (action) {
      case "merge": {
        const ids = [...new Set(change.ids ?? [])];
        if (ids.length < 2)
          return { action, ok: false, reason: "merge-takes-two-or-more", detail: `ids named ${String(ids.length)}; a merge takes two or more near-copies.` };
        const rows = ids.map(live);
        if (rows.some((r) => r === null))
          return { action, ok: false, reason: "not-shown-or-gone", detail: this.notLive(ids.filter((_, i) => rows[i] === null), shown) };
        const rs = rows;
        const which = (pred) => rs.filter(pred).map((r) => r.id).join(", ");
        if (rs.some((r) => r.promoted_identity === 1))
          return { action, ok: false, reason: "core-is-not-merged", detail: `${which((r) => r.promoted_identity === 1)} is core; a dream does not rewrite the core.` };
        if (rs.some((r) => isReaderHostRow(r)))
          return { action, ok: false, reason: "reader-self-note", detail: `${which((r) => isReaderHostRow(r))} was written by another model, read from another host; a dream does not merge it.` };
        if (rs.some((r) => r.source === "dreamed"))
          return { action, ok: false, reason: "dreamed-rises-only-awake", detail: `${which((r) => r.source === "dreamed")} was dreamed; a dream does not build on its own words.` };
        if (rs.some((r) => r.event_date !== null))
          return { action, ok: false, reason: "dated-is-not-merged", detail: `${which((r) => r.event_date !== null)} carries a date (a reminder); merged, it would go quiet.` };
        const heads = rs.map((r) => headOf(this.store, r.id) ?? (changedByErased(this.store, r.id) ? "erased" : null));
        if (heads.some((h) => h !== null)) {
          return { action, ok: false, reason: "earlier-is-not-merged", detail: `${rs.flatMap((r, i) => heads[i] === null ? [] : [`${r.id} (now ${String(heads[i])})`]).join(", ")} is an earlier version; merge the one that holds now.` };
        }
        if (rs.some((r) => this.store.coreDemoted(r.id)))
          return { action, ok: false, reason: "demoted-is-not-merged", detail: `${which((r) => this.store.coreDemoted(r.id))} was sent out of the core by the owner.` };
        const words = this.words(change.text, dream);
        if (!words.ok)
          return { action, ok: false, reason: words.reason, detail: `text: ${words.detail}` };
        const notes = [];
        if (words.cut)
          notes.push(`text was kept to its first ${String(DREAM_TUNABLES.MAX_TEXT_CHARS)} characters.`);
        if ((change.title ?? "").trim().length > DREAM_TUNABLES.MAX_TITLE_CHARS)
          notes.push(titleNote());
        if (new Set(rs.map((r) => r.kind)).size !== 1)
          notes.push(`The originals' kinds differ (${[...new Set(rs.map((r) => r.kind))].join(", ")}); the merged memory takes the strongest one's.`);
        const phys = rs.map((r) => this.store.physicsOf(r.id));
        const best = rs.map((r, i) => ({ r, p: phys[i], s: strength(phys[i], day) })).sort((x, y) => y.s - x.s)[0];
        const { about, era } = inheritFrom(rs, {
          best: best.r,
          cutoff: this.store.getMeta(CLAIMS_ERA_CUTOFF_KEY) ?? this.store.getMeta(CLAIMS_ERA_RECORDED_KEY) ?? null
        });
        const marks = [...new Set(rs.map((r) => aboutMarkOf(r.about) ?? "unmarked"))];
        if (marks.length > 1)
          notes.push(`The originals were about different things (${marks.join(", ")}); the merged memory is about ${about?.about ?? "nothing marked"}${about !== null && about.from !== best.r.id ? `, from ${about.from}` : ""}.`);
        const saidBy = saidByOf(best.r.said_by);
        const status = statusOf(best.r.status);
        const occurredOn = occurredOnOf(best.r.occurred_on);
        const leftOn = occurredOn !== null ? null : [best.r, ...rs].map(dateLeftOnOf).find((id) => id !== null) ?? null;
        const left = leftOn === null ? {} : { [DATE_LEFT_ON_META_KEY]: leftOn, ...doneCarried(best.r) ? { [DONE_CARRIED_META_KEY]: true } : {} };
        const names = this.namesToKeep(rs, words.text, change.title, day);
        const folder = nightFolder(this.store, rs, { about: about?.about ?? null, kind: best.r.kind });
        const newId = this.store.put({
          type: "memory",
          kind: best.r.kind,
          body: withNames(words.text, names.kept),
          ...redactTitle((change.title ?? "").trim(), change.text ?? "") !== "" ? { title: redactTitle((change.title ?? "").trim(), change.text ?? "").slice(0, DREAM_TUNABLES.MAX_TITLE_CHARS) } : {},
          salience: { ...best.p.salience },
          physics: {
            birthDay: Math.min(...phys.map((p) => p.birthDay)),
            lastUsedDay: Math.max(...phys.map((p) => p.lastUsedDay)),
            uses: Math.max(...phys.map((p) => p.uses)),
            reinforcedDays: Math.max(...phys.map((p) => p.reinforcedDays ?? 0)),
            legacy: best.p.legacy === true,
            consolidated: best.p.legacy === true && best.p.consolidated
          },
          ...best.r.source !== null ? { source: best.r.source } : {},
          meta: { dream: dream.id, mergedFrom: ids, ...era, ...left },
          origin: { ...dream.session === null ? {} : { session: dream.session }, ...folder === null ? {} : { scope: folder }, ref: `dream:${dream.id}` },
          ...dream.model === null ? {} : { model: dream.model },
          ...about === null ? {} : { about: about.about, ...about.aboutBy === null ? {} : { aboutBy: about.aboutBy } },
          ...saidBy === null ? {} : { saidBy },
          ...status === null ? {} : { status },
          ...occurredOn === null ? {} : { occurredOn }
        });
        for (const r of rs) {
          const feelings = this.store.feelingsFor(r.id);
          if (feelings.length > 0) {
            this.store.addFeelings(newId, feelings.map((f) => ({
              whose: f.whose,
              core: f.core,
              emotion: f.emotion,
              strength: f.strength,
              carriedBy: f.carried_by,
              ...f.other_word === null ? {} : { otherWord: f.other_word },
              ...f.valence === null || f.valence === undefined ? {} : { valence: f.valence }
            })), { provenance: feelings.map((f) => ({ source: f.source, recordedLater: f.recorded_later, createdAt: f.created_at, recordedDay: f.recorded_day ?? null })) });
          }
          const traits = this.store.traitsFor(r.id).filter((t) => {
            try {
              checkTraits([{ axis: t.axis, toward: t.toward, strength: t.strength, carriedBy: t.carried_by }]);
              return true;
            } catch {
              return false;
            }
          });
          if (traits.length > 0) {
            this.store.addTraits(newId, traits.map((t) => ({ axis: t.axis, toward: t.toward, strength: t.strength, carriedBy: t.carried_by })), { provenance: traits.map((t) => ({ source: t.source, model: t.model, createdAt: t.created_at })) });
          }
          try {
            this.store.carryInto(r.id, newId);
          } catch {}
          try {
            this.ctx.retarget?.(r.id, newId, day);
          } catch {}
          const door = supersede(this.store, { holds: newId, over: r.id, how: "changed", source: DREAM_MERGE_REASON, actor: "dream", actorId: dream.id, why: "merged into one memory", day }, this.doorOpts());
          if (!door.ok)
            notes.push(`${r.id} was not settled under the merged memory (${door.reason}); it stands beside it.`);
        }
        this.store.recordDreamChange(dream.id, { action, ref: newId, detail: { from: ids, fidelity: fidelityOf(readIndex(this.store, "dream"), dream.id, ids), ...namesDetail(names) } });
        if (names.past > 0)
          notes.push(namesPastNote(names));
        shown.add(newId);
        return { action, ok: true, reason: "merged", id: newId, ...notes.length > 0 ? { note: notes.join(" ") } : {} };
      }
      case "link": {
        const a = live(change.a);
        const b = live(change.b);
        if (a === null || b === null)
          return { action, ok: false, reason: "not-shown-or-gone", detail: this.notLive([a === null ? change.a : null, b === null ? change.b : null], shown) };
        if (a.id === b.id)
          return { action, ok: false, reason: "same-memory", detail: `a and b are both ${a.id}.` };
        const ab = this.store.edgesFrom(a.id).find((e) => e.dst === b.id) ?? null;
        const ba = this.store.edgesFrom(b.id).find((e) => e.dst === a.id) ?? null;
        const linked = this.proposeLinks([{ a: a.id, b: b.id }], day);
        if (linked.frozen > 0)
          return { action, ok: false, reason: "pinned-is-frozen", detail: `${[a, b].filter((r) => r.protected === 1).map((r) => r.id).join(", ")} is pinned; its links do not change.` };
        if (linked.noRoom > 0)
          return { action, ok: false, reason: "no-room", detail: `${a.id} or ${b.id} has no room for another link (its links are full); a dream does not push out what waking use learned.` };
        if (linked.reason !== "linked")
          return { action, ok: false, reason: linked.reason === "failed" ? "link-failed" : "not-linked", detail: `the link was not written (${linked.reason}).` };
        this.store.recordDreamChange(dream.id, {
          action,
          ref: a.id,
          ref2: b.id,
          detail: {
            ab: ab === null ? null : { weight: ab.weight, day: ab.last_day },
            ba: ba === null ? null : { weight: ba.weight, day: ba.last_day }
          }
        });
        return { action, ok: true, reason: "linked" };
      }
      case "replayed": {
        const row = live(change.id);
        if (row === null)
          return { action, ok: false, reason: "not-shown-or-gone", detail: this.notLive([change.id], shown) };
        if (row.source === "dreamed")
          return { action, ok: false, reason: "dreamed-rises-only-awake", detail: `${row.id} was dreamed; it rises only by proving true awake.` };
        const r = this.store.replayReturn(row.id, day, dream.id);
        this.store.recordDreamChange(dream.id, { action, ref: row.id, detail: { counted: r.counted, weight: r.weight } });
        return { action, ok: true, reason: r.counted ? "replayed" : `replayed-not-counted:${r.reason}`, id: row.id };
      }
      case "gist": {
        const sources = [...new Set(change.sources ?? [])];
        if (sources.length === 0)
          return { action, ok: false, reason: "gist-needs-sources", detail: "sources is empty: name the ids of the memories the pattern is drawn from." };
        if (isFold && sources.length < 2)
          return { action, ok: false, reason: "fold-takes-two-or-more", detail: `sources named ${String(sources.length)}; a fold says what two or more memories add up to.` };
        const sourceRows = sources.map(live);
        if (sourceRows.some((r) => r === null))
          return { action, ok: false, reason: "not-shown-or-gone", detail: this.notLive(sources.filter((_, i) => sourceRows[i] === null), shown) };
        if (sourceRows.some((r) => isReaderHostRow(r))) {
          return { action, ok: false, reason: "reader-self-note", detail: `${sources.filter((_, i) => isReaderHostRow(sourceRows[i])).join(", ")} was written by another model, read from another host; it is never a gist's or a fold's source.` };
        }
        const words = this.words(change.text, dream);
        if (!words.ok)
          return { action, ok: false, reason: words.reason, detail: `text: ${words.detail}` };
        const kind = KINDS.includes(String(change.kind)) ? change.kind : "fact";
        const facts = gistFacts(change);
        const cap = TUNABLES.DREAMED_CLAIM_CEILING;
        const title = redactTitle((change.title ?? "").trim(), change.text ?? "").slice(0, DREAM_TUNABLES.MAX_TITLE_CHARS);
        const exemptions = new Map((isFold ? sourceRows : []).map((r) => [r.id, foldExemption(this.store, r)]));
        const claim = isFold ? foldClaim(sourceRows.filter((r) => exemptions.get(r.id) === null), (id2) => this.store.physicsOf(id2), day) : cap;
        const about = isFold ? foldMarkFrom(sourceRows) : inheritFrom(sourceRows).about;
        const names = isFold ? this.namesToKeep(sourceRows, words.text, change.title, day) : NO_NAMES;
        const folder = nightFolder(this.store, sourceRows, { about: about?.about ?? null, kind });
        const id = this.store.put({
          type: "memory",
          kind,
          title: isFold ? title.length > 0 ? title : firstLine(words.text) : `Dreamed: ${title.length > 0 ? title : firstLine(words.text)}`,
          body: withNames(words.text, names.kept),
          salience: isFold ? { novelty: null, relevance: claim, emotional: 0, predictive: claim, claimed: claim } : {
            novelty: null,
            relevance: clampTo(change.relevance ?? cap, cap),
            emotional: 0,
            predictive: clampTo(change.predictive ?? cap, cap),
            claimed: cap
          },
          physics: { birthDay: day, lastUsedDay: day },
          source: "dreamed",
          meta: { dream: dream.id, dreamed: true, ...isFold ? { fold: true } : {}, sources },
          origin: { ...dream.session === null ? {} : { session: dream.session }, ...folder === null ? {} : { scope: folder }, ref: `dream:${dream.id}` },
          ...dream.model === null ? {} : { model: dream.model },
          ...about === null ? {} : { about: about.about, ...about.aboutBy === null ? {} : { aboutBy: about.aboutBy } },
          ...facts.put
        });
        const ties = this.proposeLinks(sources.map((s) => ({ a: id, b: s })), day);
        this.linkTally.gistLinks += ties.landed.length;
        const linkedSources = ties.landed.map((p) => p.a === id ? p.b : p.a);
        const faded = [];
        const exempt = [];
        if (isFold) {
          for (const r of sourceRows) {
            const why = exemptions.get(r.id) ?? null;
            if (why !== null) {
              exempt.push({ id: r.id, why });
              continue;
            }
            const door = supersede(this.store, { holds: id, over: r.id, how: "changed", source: FOLD_SOURCE, actor: "dream", actorId: dream.id, why: "folded into what it adds up to", day, closeFlags: false }, this.doorOpts());
            if (door.ok)
              faded.push(r.id);
            else
              exempt.push({ id: r.id, why: `door:${door.reason}` });
          }
        }
        this.store.recordDreamChange(dream.id, {
          action,
          ref: id,
          detail: {
            sources,
            fidelity: fidelityOf(readIndex(this.store, "dream"), dream.id, sources),
            linked: linkedSources,
            noRoom: ties.noRoom,
            frozen: ties.frozen,
            linkReason: ties.reason,
            ...isFold ? { fold: true, claimed: claim, faded, exempt } : {},
            ...namesDetail(names)
          }
        });
        shown.add(id);
        const gistNotes = [
          ...words.cut ? [`text was kept to its first ${String(DREAM_TUNABLES.MAX_TEXT_CHARS)} characters.`] : [],
          ...facts.notes,
          ...(change.title ?? "").trim().length > DREAM_TUNABLES.MAX_TITLE_CHARS ? [titleNote()] : [],
          ...names.past > 0 ? [namesPastNote(names)] : [],
          ...ties.reason === "failed" || ties.reason === "observer" ? [`its ties to its sources were not written (${ties.reason}).`] : ties.noRoom + ties.frozen > 0 ? [`linked to ${String(linkedSources.length)} of ${String(sources.length)} sources (${String(ties.noRoom)} had no room, ${String(ties.frozen)} pinned).`] : []
        ];
        if (isFold && exempt.length > 0) {
          gistNotes.push(`kept at their own weight (not faded): ${exempt.map((e) => `${e.id} (${e.why})`).join(", ")}.`);
        }
        return { action, ok: true, reason: isFold ? "folded" : "dreamed", id, ...gistNotes.length > 0 ? { note: gistNotes.join(" ") } : {} };
      }
      case "contradiction": {
        const a = live(change.a);
        const b = live(change.b);
        if (a === null || b === null)
          return { action, ok: false, reason: "not-shown-or-gone", detail: this.notLive([a === null ? change.a : null, b === null ? change.b : null], shown) };
        if (a.id === b.id)
          return { action, ok: false, reason: "same-memory", detail: `a and b are both ${a.id}.` };
        const flagged = flag(this.store, { x: a.id, y: b.id, source: "dream", day, dreamId: dream.id });
        const pair = flagged.ok ? flagged.pair : null;
        this.store.recordDreamChange(dream.id, { action, ref: a.id, ref2: b.id, detail: { pair, created: flagged.ok && flagged.created } });
        if (flagged.ok && !flagged.created) {
          return { action, ok: true, reason: "already-a-pair", note: `${a.id} and ${b.id} are already a pair (${flagged.pair}, ${flagged.state}); nothing new was flagged.` };
        }
        return { action, ok: true, reason: "flagged" };
      }
      case "settle": {
        const holds = live(change.holds);
        const over = live(change.over);
        if (holds === null || over === null) {
          return { action, ok: false, reason: "not-shown-or-gone", detail: this.notLive([holds === null ? change.holds : null, over === null ? change.over : null], shown) };
        }
        const why = this.words(change.why ?? "", dream, true, DREAM_TUNABLES.MAX_WHY_CHARS);
        if (!why.ok || why.text.trim().length === 0) {
          return { action, ok: false, reason: "why-required", detail: "A dream settles only with a clear reason: say it in `why`. Otherwise flag the pair (contradiction {a, b}) and let the waking self settle it." };
        }
        const out = settle(this.store, { holds: holds.id, over: over.id, how: String(change.how ?? ""), why: why.text, actor: "dream", actorId: dream.id, day }, this.doorOpts());
        if (!out.ok)
          return { action, ok: false, reason: out.reason, detail: out.detail };
        this.store.recordDreamChange(dream.id, { action, ref: holds.id, ref2: over.id, detail: { pair: out.pair, how: out.how } });
        return { action, ok: true, reason: `settled-${out.how}`, id: out.pair, ...out.note === undefined ? {} : { note: out.note } };
      }
      case "slot": {
        const pair = typeof change.pair === "string" ? this.store.contradiction(change.pair.trim()) : undefined;
        const p = pair === undefined || pair.state !== "unsettled" ? null : provisionalOf(this.store, pair);
        if (pair === undefined || p === null)
          return { action, ok: false, reason: "not-a-proposal", detail: `${String(change.pair ?? "")} is not a proposal waiting to be confirmed.` };
        const holds = live(p.holds);
        const over = live(p.over);
        if (holds === null || over === null) {
          return { action, ok: false, reason: "not-shown-or-gone", detail: this.notLive([holds === null ? p.holds : null, over === null ? p.over : null], shown) };
        }
        if (typeof change.same !== "boolean")
          return { action, ok: false, reason: "same-required", detail: "Say same: true (the newer is the later state of the older) or same: false (two different things)." };
        const why = this.words(change.why ?? "", dream, true, DREAM_TUNABLES.MAX_WHY_CHARS);
        const reason = why.ok && why.text.trim().length > 0 ? why.text : null;
        if (change.same) {
          const out2 = settle(this.store, { pair: pair.id, holds: holds.id, how: "changed", why: reason ?? "the newer state of the same thing", actor: "dream", actorId: dream.id, day }, this.doorOpts());
          if (!out2.ok)
            return { action, ok: false, reason: out2.reason, detail: out2.detail };
          this.store.recordDreamChange(dream.id, { action, ref: holds.id, ref2: over.id, detail: { pair: out2.pair, same: true } });
          return { action, ok: true, reason: "confirmed", id: out2.pair, ...out2.note === undefined ? {} : { note: out2.note } };
        }
        const out = withdrawSlot(this.store, { pair: pair.id, actor: "dream", actorId: dream.id, why: reason, day });
        if (!out.ok)
          return { action, ok: false, reason: out.reason, detail: out.detail };
        this.store.recordDreamChange(dream.id, { action, ref: holds.id, ref2: over.id, detail: { pair: out.pair, same: false, withdrawSeq: out.seq } });
        return { action, ok: true, reason: "two-things", id: out.pair };
      }
      case "feeling-now": {
        const row = live(change.id);
        if (row === null)
          return { action, ok: false, reason: "not-shown-or-gone", detail: this.notLive([change.id], shown) };
        const made = this.feelingNow(dream, row, change);
        if (!made.ok)
          return { action, ok: false, reason: made.reason, detail: made.detail };
        const same = this.sameFeelingThisDream(dream.id, row.id, made.input);
        if (same !== null)
          return { action, ok: true, reason: "already-recorded", id: row.id, note: `This dream already recorded that feeling on ${row.id} (${same}); nothing new was written.` };
        const notes = [...made.notes];
        let added;
        try {
          added = this.store.addFeelings(row.id, [made.input], { source: "dream" });
        } catch (err) {
          return { action, ok: false, reason: refusalOf(err), detail: "Nothing was recorded for this feeling; fix it and propose it again." };
        }
        for (const rep of added.repairs)
          notes.push(rep.note);
        if (made.capped)
          notes.push(`strength was capped at ${String(round(made.peak))}, as strongly as this memory is felt now: a dream records softening, never a stronger feeling.`);
        this.store.recordDreamChange(dream.id, { action, ref: row.id, detail: { feelings: added.ids } });
        return { action, ok: true, reason: made.capped ? "recorded-capped-at-peak" : "recorded", id: row.id, ...notes.length > 0 ? { note: notes.join(" ") } : {} };
      }
      case "belief-candidate": {
        if (!TUNABLES2.BELIEFS_BIRTH)
          return { action, ok: false, reason: "beliefs-off", detail: "Beliefs are off: no candidate was recorded." };
        const subject = typeof change.subject === "string" ? change.subject.trim() : "";
        if (subject.length === 0)
          return { action, ok: false, reason: "subject-required", detail: 'subject is "me", "us", or the name of who or what it is about.' };
        const text = this.words(change.text ?? "", dream, true, DREAM_TUNABLES.MAX_WHY_CHARS);
        if (!text.ok || text.text.length === 0)
          return { action, ok: false, reason: "text-required", detail: "text is the belief, one short claim." };
        const sources = [...new Set(Array.isArray(change.sources) ? change.sources : [])];
        const lived = sources.filter((s) => {
          const r = live(s);
          return r !== null && r.source !== "dreamed" && r.source !== "reflection" && !isReaderHostRow(r);
        });
        if (lived.length === 0)
          return { action, ok: false, reason: "needs-a-lived-source", detail: "sources are the lived memories it was shown that the belief rests on (not a dream's words)." };
        const notes = [];
        if (lived.length < sources.length)
          notes.push(`Not kept as sources (not shown, gone, or not lived): ${sources.filter((s) => !lived.includes(s)).join(", ")}.`);
        if (text.cut)
          notes.push(`text was kept to its first ${String(DREAM_TUNABLES.MAX_WHY_CHARS)} characters.`);
        this.store.recordDreamChange(dream.id, { action, ref: null, detail: { subject, statement: text.text, sources: lived } });
        return { action, ok: true, reason: "proposed", note: ["The reflection will adopt it or let it go.", ...notes].join(" ") };
      }
      case "nominate-core": {
        const row = live(change.id);
        if (row === null)
          return { action, ok: false, reason: "not-shown-or-gone", detail: this.notLive([change.id], shown) };
        if (row.promoted_identity === 1)
          return { action, ok: true, reason: "already-core", id: row.id, note: `${row.id} is already core; nothing was recorded.` };
        if (isReaderHostRow(row)) {
          return { action, ok: false, reason: "reader-self-note", detail: `${row.id} is a note another model wrote about itself (or about itself and the owner), read from another host; it is never core.` };
        }
        const notes = [];
        if (row.kind === "skill")
          notes.push(`${row.id} is a skill \u2014 the craft \u2014 which never becomes core; the nomination is recorded for the reflection to read.`);
        else if (row.about === "work" || row.about === "world" || row.about === "owner")
          notes.push(`${row.id} is marked ${row.about}; it can become core only if the reflection re-marks it me or us.`);
        const why = this.words(change.why ?? "", dream, true, DREAM_TUNABLES.MAX_WHY_CHARS);
        if (!why.ok)
          notes.push(`why was not kept \u2014 ${why.detail}`);
        else if (why.cut)
          notes.push(`why was kept to its first ${String(DREAM_TUNABLES.MAX_WHY_CHARS)} characters.`);
        this.store.appendCoreEvent({
          memoryId: row.id,
          action: "nominated",
          day,
          reason: why.ok && why.text.length > 0 ? why.text : null,
          dreamId: dream.id,
          actor: "dream"
        });
        this.store.recordDreamChange(dream.id, { action, ref: row.id, detail: {} });
        return { action, ok: true, reason: "nominated", id: row.id, ...notes.length > 0 ? { note: notes.join(" ") } : {} };
      }
    }
  }
  journal(input) {
    const open = this.openFor(input.dream, input.session);
    if (!open.ok)
      return open;
    const dream = open.dream;
    const words = this.words(input.text, dream, false, DREAM_TUNABLES.MAX_JOURNAL_CHARS);
    if (!words.ok)
      return { ok: false, reason: words.reason, detail: `The journal was not written \u2014 ${words.detail} Send it again.` };
    const title = redactTitle((input.title ?? "").trim(), input.text).slice(0, DREAM_TUNABLES.MAX_TITLE_CHARS) || firstLine(words.text);
    this.store.updateDream(dream.id, { state: "journaled", title, journal: words.text });
    const counts = this.counts(dream.id);
    this.record(DREAM_JOURNALED_EVENT, dream.id, { chars: words.text.length, ...counts });
    const said = [...words.cut ? [`The journal was kept to its first ${String(DREAM_TUNABLES.MAX_JOURNAL_CHARS)} characters.`] : [], ...(input.title ?? "").trim().length > DREAM_TUNABLES.MAX_TITLE_CHARS ? [titleNote()] : []];
    return { ok: true, handBack: this.handBack(dream.id, title, counts), ...said.length > 0 ? { note: said.join(" ") } : {} };
  }
  handBackOf(id) {
    const dream = this.store.dream(id);
    if (dream === undefined || dream.state !== "journaled")
      return null;
    return this.handBack(id, dream.title ?? "", this.counts(id));
  }
  handBack(id, title, counts) {
    const said = Object.entries(counts).filter(([, n]) => n > 0).map(([k, n]) => `${String(n)} ${k}`).join(", ");
    let waiting = 0;
    try {
      const began = this.store.dream(id)?.started_at;
      waiting = this.queue({ ...began === undefined ? {} : { madeBy: began } }).ids.length;
    } catch {
      waiting = 0;
    }
    let overflow = 0;
    let carried = 0;
    try {
      for (const e of this.store.eventLog({ name: DREAM_CHANGED_EVENT, ref: id })) {
        const p = JSON.parse(e.payload ?? "{}");
        if (typeof p["foldOverflow"] === "number")
          overflow += p["foldOverflow"];
        if (typeof p["foldCarried"] === "number")
          carried += p["foldCarried"];
      }
    } catch {
      overflow = 0;
      carried = 0;
    }
    const carriedSaid = carried > 0 ? `${String(carried)} of ${overflow === 1 ? "its" : "their"} parts ${carried === 1 ? "is" : "are"} carried to the next night, together.` : `${overflow === 1 ? "Its parts stay" : "Their parts stay"} as they are.`;
    return `${dreamOpener(id)} I dreamed for a few minutes \u2014 "${title}". ` + `${said.length > 0 ? `Changes: ${said}.` : "Nothing changed."} ` + (overflow > 0 ? `${String(overflow)} more ${overflow === 1 ? "fold was" : "folds were"} past the night's ${String(DREAM_TUNABLES.FOLDS)}. ${carriedSaid} ` : "") + (waiting > 0 ? `${String(waiting)} new ${waiting === 1 ? "memory waits" : "memories wait"} for the next night. ` : "") + `To reverse it, say "undo that dream".`;
  }
  counts(id) {
    const out = {};
    for (const c of this.store.dreamChanges(id)) {
      if (c.undone === 1)
        continue;
      const key = foldKey(c.action, c.action === "gist" && parseDetail(c.detail)["fold"] === true);
      out[key] = (out[key] ?? 0) + 1;
    }
    return out;
  }
  list(limit = 20) {
    return this.store.dreams({ limit }).map((dream) => ({ dream, counts: this.counts(dream.id) }));
  }
  show(id) {
    const dream = this.store.dream(id);
    return dream === undefined ? null : { dream, changes: this.store.dreamChanges(id) };
  }
  undo(id) {
    if (this.ctx.observer)
      return { ok: false, reason: "observer", reversed: 0, kept: 0 };
    const dream = this.store.dream(id);
    if (dream === undefined)
      return { ok: false, reason: "unknown-dream", reversed: 0, kept: 0 };
    let reversed = 0;
    let kept = 0;
    const cards = undoCardsNight(this.store, { dream: id });
    for (const c of [...this.store.dreamChanges(id)].reverse()) {
      if (c.undone === 1)
        continue;
      const detail = parseDetail(c.detail);
      switch (c.action) {
        case "merge": {
          const from = Array.isArray(detail["from"]) ? detail["from"] : [];
          const merged = c.ref === null ? undefined : this.store.row(c.ref);
          if (merged === undefined || merged.archived === 1 || merged.superseded_by !== null || notCurrent(this.store, merged.id)) {
            kept += 1;
            continue;
          }
          for (const orig of from) {
            try {
              const pair = c.ref === null ? undefined : this.store.contradictionBetween(c.ref, orig);
              if (pair !== undefined && pair.state === "settled" && pair.source === DREAM_MERGE_REASON) {
                undo(this.store, { pair: pair.id, actor: "dream-undo", actorId: id, why: "its dream was undone" }, this.doorOpts());
                continue;
              }
              if (this.store.restoreSuperseded(orig, DREAM_MERGE_REASON) && c.ref !== null) {
                this.ctx.retarget?.(c.ref, orig, this.store.livedDay());
              }
            } catch {}
          }
          if (c.ref !== null)
            this.archiveQuietly(c.ref);
          break;
        }
        case "link": {
          if (c.ref !== null && c.ref2 !== null) {
            this.store.restoreEdge(c.ref, c.ref2, edgePrior(detail["ab"]));
            this.store.restoreEdge(c.ref2, c.ref, edgePrior(detail["ba"]));
          }
          break;
        }
        case "gist": {
          if (detail["fold"] === true && c.ref !== null) {
            const made = this.store.row(c.ref);
            if (made === undefined || made.archived === 1 || made.superseded_by !== null || notCurrent(this.store, made.id)) {
              kept += 1;
              continue;
            }
            for (const s of Array.isArray(detail["faded"]) ? detail["faded"] : []) {
              const pair = this.store.contradictionBetween(c.ref, s);
              if (pair !== undefined && pair.state === "settled" && pair.source === FOLD_SOURCE) {
                undo(this.store, { pair: pair.id, actor: "dream-undo", actorId: id, why: "its dream was undone" }, this.doorOpts());
              }
            }
          }
          if (c.ref !== null) {
            this.archiveQuietly(c.ref);
            const sources = Array.isArray(detail["sources"]) ? detail["sources"] : [];
            for (const s of sources) {
              this.store.restoreEdge(c.ref, s, null);
              this.store.restoreEdge(s, c.ref, null);
            }
          }
          break;
        }
        case "feeling-now": {
          const ids = Array.isArray(detail["feelings"]) ? detail["feelings"] : [];
          if (ids.length > 0)
            this.store.retractFeelings(ids);
          break;
        }
        case "contradiction": {
          const pairId = typeof detail["pair"] === "string" ? detail["created"] === true ? detail["pair"] : null : this.store.contradictions().find((p) => p.dream_id === id && p.dream_seq === c.seq)?.id ?? null;
          if (pairId !== null)
            this.store.withdrawContradiction(pairId);
          break;
        }
        case "slot":
          if (detail["same"] === false) {
            const pairId = typeof detail["pair"] === "string" ? detail["pair"] : null;
            const seq = typeof detail["withdrawSeq"] === "number" ? detail["withdrawSeq"] : null;
            if (pairId === null || seq === null || !reinstateSlot(this.store, { pair: pairId, withdrawSeq: seq })) {
              kept += 1;
              continue;
            }
            break;
          }
        case "settle": {
          const pairId = typeof detail["pair"] === "string" ? detail["pair"] : null;
          const pair = pairId === null ? undefined : this.store.contradiction(pairId);
          const last = pair === undefined ? undefined : this.store.contradictionSettles({ pairId: pair.id }).filter((x) => x.action === "settle" && x.undone === 0).pop();
          if (pair !== undefined && pair.state === "settled" && last?.actor === "dream" && last.actor_id === id) {
            undo(this.store, { pair: pair.id, actor: "dream-undo", actorId: id, why: `dream ${id} was undone` }, this.doorOpts());
          } else if (pairId !== null) {
            kept += 1;
            continue;
          }
          break;
        }
        default:
          break;
      }
      this.store.markDreamChangeUndone(id, c.seq);
      reversed += 1;
    }
    this.store.retractDreamReturns(id);
    this.store.retractDreamNominations(id);
    this.store.updateDream(id, { state: "undone" });
    this.record(DREAM_UNDONE_EVENT, id, { reversed, kept, ...cards === null ? {} : { cards: cards.people } });
    return { ok: true, reason: kept > 0 ? "undone-except-moved-on" : "undone", reversed, kept, ...cards === null ? {} : { cards } };
  }
  raiseLines(input) {
    if (this.ctx.observer)
      return [];
    const out = [];
    const owner = ownerNames(this.store);
    const day = this.store.livedDay();
    for (const c of this.store.contradictions({ state: "unsettled" })) {
      if (c.raised_day !== null)
        continue;
      if (c.source === SLOT_SOURCE)
        continue;
      const a = this.store.row(c.a);
      const b = this.store.row(c.b);
      if (!pairStanding(this.store, c)) {
        this.store.markContradictionRaised(c.id, day);
        continue;
      }
      if (a === undefined || b === undefined || !this.showable(a) || !this.showable(b))
        continue;
      this.store.markContradictionRaised(c.id, day);
      const theirs = (r) => r.about === "us" || r.about === "owner" || namesOwner(this.store, r, owner);
      const who = this.ctx.ownerName?.() ?? "the owner";
      const raise = theirs(a) || theirs(b) ? ` It is about ${who}, or the two of you: raise it with ${who}.` : "";
      const when = c.dream_id === null ? "" : ` a dream on ${this.store.dream(c.dream_id)?.date ?? "a recent night"} flagged them;`;
      out.push(`Counterparts: two memories disagree \u2014${when} ${c.a} (the older) and ${c.b}. You can look them up (recall by id) and settle which holds, awake, with the remember tool's settle {pair: ${c.id}, holds, how, why} \u2014 changed, corrected or open.${raise}`);
      if (out.length >= 2)
        return out;
    }
    return out;
  }
  cardsDue() {
    return this.ctx.observer ? false : cardsDue(this.ctx);
  }
  askCards(run) {
    return askCards(this.ctx, run);
  }
  applyCards(answer, opts) {
    return applyCards(this.ctx, answer, opts);
  }
  cardsFullDue() {
    if (this.ctx.observer || cardsWriting(this.store) !== "on")
      return [];
    sweepCards(this.store);
    return cardsFullDue(this.ctx);
  }
  askCardFull(run, person, opts = {}) {
    return askCardFull(this.ctx, run, person, opts);
  }
  cardsAskBusy() {
    return cardsAskBusy(this.ctx.store);
  }
  cardsAskDrop(run) {
    cardsAskDrop(this.ctx.store, run);
  }
  cardHidden(person) {
    return cardHidden(this.ctx.store, person);
  }
  cardPersonNamed(name) {
    return cardPersonNamed(this.ctx, name);
  }
  showable(row) {
    if (row.archived === 1 || row.superseded_by !== null)
      return false;
    if (row.type !== "memory")
      return false;
    if (row.protected === 1)
      return false;
    if (row.body === "")
      return false;
    if (isTold(row))
      return false;
    if (isCardFact(row) || this.store.onCardIds().has(row.id))
      return false;
    if (this.ctx.closed?.().has(row.id) === true)
      return false;
    return true;
  }
  queue(opts) {
    const day = this.store.livedDay();
    const askFrom = opts.ask === true ? day - DREAM_TUNABLES.ASK_QUEUE_DAYS : null;
    const { dreamed, carried, firstDay } = this.dreamedSet(askFrom, opts.skip);
    const from = Math.max((firstDay ?? day) - DREAM_TUNABLES.FIRST_DREAM_DAYS, askFrom ?? Number.MIN_SAFE_INTEGER);
    const read = this.store.newMemoryIds({ sinceAt: null, sinceDay: from });
    if (read.length === 0)
      return { ids: [], carried: [], faded: 0, stopped: false };
    const denied = new Set(this.store.deniedIds());
    const since = opts.since ?? null;
    const ids = [];
    let faded = 0;
    let stopped = false;
    for (const id of read) {
      if (dreamed.has(id) || denied.has(id))
        continue;
      const row = this.store.row(id);
      if (row === undefined || !this.showable(row))
        continue;
      if (row.type === "memory" && row.source === "episode" && row.origin_ref !== null && row.origin_ref.length > 0)
        continue;
      if (opts.madeBy !== undefined && (row.created_at ?? 0) > opts.madeBy)
        continue;
      const p = rowToPhysics(row);
      if (belowReach(p, day)) {
        if (since !== null && (row.birth_day > since.day || !belowReach(p, since.day)))
          faded += 1;
        continue;
      }
      ids.push(id);
      if (opts.enough !== undefined && ids.length >= opts.enough) {
        stopped = true;
        break;
      }
    }
    const queued = new Set(ids);
    return { ids, carried: carried.map((g) => g.filter((id) => queued.has(id))).filter((g) => g.length >= 2), faded, stopped };
  }
  dreamedSet(sinceDay, skip) {
    const carriedBy = new Map;
    for (const e of this.store.eventLog({ name: DREAM_CARRIED_EVENT, ...sinceDay === null ? {} : { sinceDay }, limit: Number.MAX_SAFE_INTEGER })) {
      if (e.ref === null)
        continue;
      let v;
      try {
        v = JSON.parse(e.payload ?? "{}")["ids"];
      } catch {
        continue;
      }
      if (typeof v !== "string" || v.length === 0)
        continue;
      carriedBy.set(e.ref, [...carriedBy.get(e.ref) ?? [], v.split(",")]);
    }
    const by = new Map;
    const groups = [];
    const firstDay = this.store.firstDreamDay();
    for (const d of this.store.dreamsShown(sinceDay === null ? {} : { sinceDay })) {
      if (d.state === "undone" || skip !== undefined && skip(d))
        continue;
      for (const id of parseIds(d.shown))
        by.set(id, null);
      for (const g of carriedBy.get(d.id) ?? []) {
        const mine = g.filter((id) => by.has(id));
        for (const id of mine)
          by.set(id, d.id);
        if (mine.length > 0)
          groups.push({ dream: d.id, ids: mine });
      }
    }
    const dreamed = new Set;
    for (const [id, carrier] of by)
      if (carrier === null)
        dreamed.add(id);
    const carried = groups.map((g) => g.ids.filter((id) => by.get(id) === g.dream)).filter((g) => g.length > 0);
    return { dreamed, carried, firstDay };
  }
  replayPriority(id, day, mind) {
    const row = this.store.row(id);
    if (row === undefined)
      return 0;
    return replayPriorityOf(rowToPhysics(row), day, { dated: row.event_date !== null, onMind: mind.has(id) });
  }
  view(id) {
    const row = this.store.row(id);
    if (row === undefined)
      return null;
    let doc;
    try {
      doc = this.store.readProse(id);
    } catch {
      return null;
    }
    if (isSelfPage(doc) || isHandoff(doc))
      return null;
    const title = doc.title !== undefined && doc.title.trim().length > 0 ? doc.title.trim() : "";
    const whole = `${title.length > 0 ? `${title} \u2014 ` : ""}${doc.body}`.replace(/\s+/g, " ").trim();
    return { row, whole, line: lineOf({ title, body: doc.body }, DREAM_TUNABLES.LINE_BYTES) };
  }
  compose(id, q, last, day, at, lean = false) {
    const T = DREAM_TUNABLES;
    const denied = new Set(this.store.deniedIds());
    const queued = new Set(q.ids);
    const views = new Map;
    const see = (mid) => {
      if (!views.has(mid))
        views.set(mid, denied.has(mid) ? null : this.view(mid));
      const v = views.get(mid) ?? null;
      return v !== null && this.showable(v.row) ? v : null;
    };
    const lineCost = (mid) => {
      const v = see(mid);
      return v === null ? 0 : FIT_OVERHEAD + wireChars(v.whole.length <= v.line.length ? v.whole : v.line);
    };
    const role = new Map;
    releaseOrphanSlots(this.store, day);
    const mindRead = mindRanked(this.store, {
      today: at,
      day,
      showable: (row) => !denied.has(row.id) && this.showable(row),
      ...this.ctx.closed === undefined ? {} : { closed: this.ctx.closed() },
      slots: true
    });
    const mindAll = mindRead.items;
    const mindIds = new Set(mindAll.flatMap((m) => m.ids));
    const dayRead = this.dayRead(last, day);
    const lift = (mid) => {
      const m = dayRead.marks.get(mid);
      return m === undefined ? 1 : 1 + T.DAY_LIFT[m];
    };
    const scored = q.ids.filter((mid) => see(mid) !== null).map((mid) => ({ id: mid, p: this.replayPriority(mid, day, mindIds) * lift(mid) }));
    const groupOf = new Map;
    q.carried.forEach((g, i) => {
      for (const mid of g)
        if (!groupOf.has(mid))
          groupOf.set(mid, i);
    });
    const ranked = scored.sort((a, b) => {
      const ga = groupOf.get(a.id) ?? Number.POSITIVE_INFINITY;
      const gb = groupOf.get(b.id) ?? Number.POSITIVE_INFINITY;
      return ga !== gb ? ga < gb ? -1 : 1 : b.p - a.p || (a.id < b.id ? -1 : 1);
    });
    const carriedN = ranked.filter((r) => groupOf.has(r.id)).length;
    const priority = new Map(ranked.map((r) => [r.id, r.p]));
    const freshRoom = T.NIGHT_CHARS * T.FRESH_SHARE;
    let freshUsed = 0;
    let listUsed = 0;
    const listCost = (neighbours, fid) => lean ? 8 + 6 * neighbours.length : 2 * JSON.stringify({ id: fid, neighbours }).length;
    const freshOut = [];
    const loose = [];
    const neighbourOf = this.store.neighbourReader();
    for (const { id: fid } of ranked) {
      const own = lineCost(fid);
      if (freshOut.length > 0 && freshUsed + own > freshRoom)
        continue;
      if (freshOut.length > 0 && listUsed + listCost([], fid) > T.FRESH_LIST_CHARS)
        continue;
      const self = see(fid).row;
      const neighbours = [];
      const near = [];
      for (const [rank, nid] of this.near(fid, T.MIXING_TO_RANK, neighbourOf).entries()) {
        if (nid === fid || queued.has(nid))
          continue;
        const nv = see(nid);
        if (nv === null || nv.row.birth_day > self.birth_day)
          continue;
        if (rank >= T.MIXING_FROM_RANK) {
          near.push(nid);
          continue;
        }
        if (neighbours.length < T.NEIGHBOURS)
          neighbours.push(nid);
      }
      const cost = own + neighbours.filter((n) => !role.has(n)).reduce((sum, n) => sum + lineCost(n), 0);
      const listed = listCost(neighbours, fid);
      if (freshOut.length > 0 && (freshUsed + cost > freshRoom || listUsed + listed > T.FRESH_LIST_CHARS))
        continue;
      freshUsed += cost;
      listUsed += listed;
      role.set(fid, "new");
      for (const n of neighbours)
        if (!role.has(n))
          role.set(n, "neighbour");
      loose.push(...near);
      freshOut.push({ id: fid, neighbours });
    }
    const rng = seeded(id);
    const mixing = [];
    const pool = [...new Set(loose)].filter((x) => !role.has(x));
    while (mixing.length < T.MIXING && pool.length > 0) {
      const [pick] = pool.splice(Math.floor(rng() * pool.length), 1);
      if (pick !== undefined && see(pick) !== null) {
        mixing.push(pick);
        role.set(pick, "mixing");
      }
    }
    const lookback = [];
    const lo = day - T.LOOKBACK_DAYS - T.LOOKBACK_SPREAD;
    const hi = day - T.LOOKBACK_DAYS + T.LOOKBACK_SPREAD;
    const felt = [];
    for (const mid of this.store.list({ type: "memory", archived: false })) {
      if (queued.has(mid) || denied.has(mid))
        continue;
      const row = this.store.row(mid);
      if (row === undefined || row.birth_day < lo || row.birth_day > hi || !this.showable(row))
        continue;
      const f = emotionalIntensity(this.store.physicsOf(mid));
      if (f > 0)
        felt.push({ id: mid, felt: f });
    }
    felt.sort((a, b) => b.felt - a.felt || (a.id < b.id ? -1 : 1));
    for (const f of felt) {
      if (lookback.length >= T.LOOKBACK_COUNT)
        break;
      if (role.has(f.id) && role.get(f.id) !== "neighbour")
        continue;
      if (see(f.id) === null)
        continue;
      lookback.push(f.id);
      if (!role.has(f.id))
        role.set(f.id, "lookback");
    }
    const today = [];
    const marked = [...dayRead.marks].filter((e) => e[1] !== "shown").sort((a, b) => strongerMark(a[1], b[1]) ? -1 : strongerMark(b[1], a[1]) ? 1 : a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0);
    for (const [mid, m] of marked) {
      if (today.length >= T.TODAY_COUNT)
        break;
      if (denied.has(mid) || see(mid) === null)
        continue;
      const r = role.get(mid);
      if (queued.has(mid) && r !== "new")
        continue;
      today.push({ id: mid, mark: m });
      if (r === undefined || r === "neighbour" || r === "mixing")
        role.set(mid, "today");
    }
    const todayMark = new Map(today.map((t) => [t.id, t.mark]));
    const mindKept = mindAll.filter((item) => item.ids.every((mid) => see(mid) !== null && (!queued.has(mid) || role.get(mid) === "new")));
    for (const item of mindKept)
      for (const mid of item.ids)
        if (!role.has(mid))
          role.set(mid, "on-mind");
    const chaptersFit = this.chaptersSince(last, day, T.NIGHT_CHARS * T.CHAPTER_SHARE, lean);
    const page = this.ctx.page();
    const published = this.ctx.wake();
    const closed = this.ctx.closed?.() ?? NOTHING_CLOSED;
    const wake = published !== null && namesClosed(this.store, published, closed) ? null : published;
    const selfPage = page === null ? null : clipWire(page, T.PAGE_CHARS);
    const wakeText = wake === null ? null : clipWire(wake, T.WAKE_CHARS);
    const fixedSpent = chaptersFit.used + wireChars(selfPage ?? "") + wireChars(wakeText ?? "") + FURNITURE;
    const base = { new: 4, today: T.TODAY_FIT, "on-mind": 3, lookback: 2, neighbour: 1, mixing: 0.5 };
    const markWithin = { reward: 1, used: 2 / 3, useful: 1 / 3 };
    const cands = [];
    for (const [mid, r] of role) {
      const v = see(mid);
      if (v === null)
        continue;
      const tm = todayMark.get(mid);
      const within = r === "new" ? priority.get(mid) ?? 0 : r === "today" && tm !== undefined ? markWithin[tm] : emotionalIntensity(this.store.physicsOf(mid));
      cands.push({ id: mid, priority: base[r] * 10 + within, line: v.line, whole: v.whole });
    }
    const fullRoom = Math.max(0, T.NIGHT_CHARS - fixedSpent);
    const dayRoom = Math.max(0, Math.min(T.NIGHT_CHARS, T.NIGHT_ROOM_BASE + T.NIGHT_ROOM_PER_NEW * ranked.length) - fixedSpent);
    const linesCost = cands.reduce((n, c) => n + lineCost(c.id), 0);
    const room = Math.min(fullRoom, Math.max(dayRoom, linesCost));
    const fitted = fit(cands, { room, excerptChars: T.DETAIL_CHARS, least: "line" });
    const left = new Set(fitted.waiting);
    const memories = {};
    for (const p of fitted.placed) {
      const v = see(p.id);
      memories[p.id] = this.item(v.row, day, role.get(p.id) ?? "neighbour", p);
    }
    const fresh = freshOut.filter((f) => !left.has(f.id)).map((f) => ({ id: f.id, neighbours: f.neighbours.filter((n) => !left.has(n)) }));
    const tonight = fresh.length;
    const lastTaken = fresh[fresh.length - 1];
    const freshCutP = lastTaken === undefined ? null : round(priority.get(lastTaken.id) ?? 0);
    const notShown = [...left].filter((mid) => role.get(mid) !== "new").length + chaptersFit.notShown;
    const owner = ownerNames(this.store);
    const aboutHim = Object.keys(memories).filter((mid) => {
      const row = this.store.row(mid);
      return row !== undefined && (row.about === "owner" || namesOwner(this.store, row, owner));
    });
    const offeredMem = offeredOf(fitted.placed);
    const shownAs = {
      whole: fitted.report.whole + chaptersFit.report.whole,
      excerpt: fitted.report.excerpt + chaptersFit.report.excerpt,
      line: fitted.report.lined + chaptersFit.report.lined,
      notShown
    };
    const queueSize = ranked.length;
    const bundle = {
      dream: id,
      date: at,
      livedDay: day,
      lastDreamed: last === null ? null : last.date ?? null,
      limits: { ...T.LIMITS, fold: T.FOLDS },
      selfPage,
      selfPageChars: page === null ? null : page.length,
      wake: wakeText,
      wakeChars: wake === null ? null : wake.length,
      owner: { names: owner, memories: aboutHim },
      chapters: chaptersFit.chapters,
      memories,
      fresh,
      mixing: mixing.filter((m) => !left.has(m)),
      lookback: lookback.filter((m) => !left.has(m)),
      today: today.filter((t) => !left.has(t.id)),
      todayPairs: pairsAmong(dayRead.together, (x) => role.has(x) && !left.has(x), (x) => todayMark.has(x)),
      onMind: mindKept.filter((item) => item.ids.every((mid) => !left.has(mid))),
      ...mindRead.more > 0 ? { onMindMore: mindRead.more } : {},
      ...(mindRead.slotsMore ?? 0) > 0 ? { toConfirmMore: mindRead.slotsMore } : {},
      queue: {
        new: queueSize,
        tonight,
        waiting: queueSize - tonight,
        agedOut: q.faded,
        ...carriedN > 0 ? { carried: carriedN } : {}
      },
      shownAs,
      lookup: SELF_TUNABLES.PAGE_SPLIT ? DREAM_LOOKUP_SPLIT : DREAM_LOOKUP,
      parts: null
    };
    noteMindShown(this.store, bundle.onMind, day);
    return {
      bundle,
      shown: fitted.placed.map((p) => p.id),
      offered: {
        whole: [...offeredMem.whole, ...chaptersFit.offered.whole],
        excerpt: [...offeredMem.excerpt, ...chaptersFit.offered.excerpt],
        line: [...offeredMem.line, ...chaptersFit.offered.line],
        id: [...offeredMem.id, ...chaptersFit.offered.id]
      },
      roles: Object.fromEntries(fitted.placed.map((p) => [p.id, role.get(p.id) ?? "neighbour"])),
      entryIndex: chaptersFit.entryIndex,
      reads: chaptersFit.reads,
      unread: chaptersFit.unread,
      lineCap: chaptersFit.summaryBytes,
      freshCutP,
      freshMarked: fresh.filter((f) => dayRead.marks.has(f.id)).length
    };
  }
  dayRead(last, day) {
    return readDay(this.store, last === null ? { sinceDay: day - 1, sinceAt: 0 } : { sinceDay: Math.min(last.day, day), sinceAt: last.started_at });
  }
  chaptersSince(last, day, room, summaries = false) {
    const T = DREAM_TUNABLES;
    const owner = ownerNames(this.store);
    const prev = readIndex(this.store, "dream");
    const extent = last !== null && prev !== null && prev.ref === last.id ? prev.entries ?? {} : {};
    const unread = last !== null && prev !== null && prev.ref === last.id ? prev.unread ?? {} : {};
    const episodes = [];
    const closed = this.ctx.closed?.();
    for (const eid of this.store.list({ type: "episode", archived: false })) {
      if (closed?.has(eid) === true)
        continue;
      const row = this.store.row(eid);
      if (row === undefined)
        continue;
      const at = row.updated_at ?? row.created_at ?? 0;
      const since = last === null ? row.birth_day >= day - T.FIRST_DREAM_DAYS : at >= last.started_at;
      const read = extent[eid];
      const left = unread[eid] ?? [];
      if (!since && read === undefined)
        continue;
      const entries = chapterEntries(row.body);
      if (!since && (read ?? 0) >= entries.length && left.length === 0)
        continue;
      const fresh = [];
      let earlier = 0;
      const readers = readerChapters(row.meta);
      for (const e of entries) {
        if (e.chapter !== null && readers.has(e.chapter))
          continue;
        const old = read !== undefined ? e.index < read && !left.includes(e.index) : last === null ? e.day !== null && e.day < day - T.FIRST_DREAM_DAYS : e.day !== null && e.day < last.day;
        if (old)
          earlier += 1;
        else
          fresh.push(e);
      }
      if (fresh.length > 0)
        episodes.push({ row, at, fresh, earlier });
    }
    return fitEpisodes(summarized(this.store, episodes), { room, owner, day, lineBytes: T.LINE_BYTES, entryChars: T.ENTRY_CHARS, reads: extent, unread, ...summaries ? { summaries: true } : {} });
  }
  near(id, limit, neighbourOf) {
    const stored = neighbourOf(id, limit);
    if (stored !== null)
      return [id, ...stored];
    let doc;
    try {
      doc = this.store.readProse(id);
    } catch {
      return [];
    }
    const words = `${doc.title ?? ""} ${firstLine(doc.body)}`.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter((w) => w.length >= 5).slice(0, 6);
    const scores = new Map;
    for (const w of words)
      for (const h of this.store.search(w, limit))
        scores.set(h.id, (scores.get(h.id) ?? 0) + h.score);
    return [...scores].sort((a, b) => b[1] - a[1]).map(([mid]) => mid).slice(0, limit);
  }
  item(row, day, why, placed) {
    const p = this.store.physicsOf(row.id);
    let feeling = null;
    try {
      const top = [...this.store.feelingsFor(row.id)].sort((a, b) => b.strength - a.strength)[0];
      if (top !== undefined)
        feeling = top.emotion === "other" && top.other_word !== null ? top.other_word : top.emotion;
    } catch {
      feeling = null;
    }
    const mark = earlierMarkOf(this.store, row.id);
    const reader = readerWrittenLine(row);
    return {
      id: row.id,
      ...mark === null ? {} : { standing: mark },
      ...reader === null ? {} : { reader },
      ...theySaid(row) === null ? {} : { saidBy: THEY_SAID },
      kind: row.kind,
      why,
      fidelity: placed.fidelity === "id" ? "line" : placed.fidelity,
      text: placed.text,
      chars: placed.chars,
      felt: round(emotionalIntensity(p)),
      feeling,
      about: row.about,
      strength: round(strength(p, day)),
      day: row.birth_day,
      learned: row.learned_on,
      ...livedOn(row) === row.learned_on ? {} : { lived: livedOn(row) },
      core: row.promoted_identity === 1
    };
  }
  pack(id, session, c, lead, aliases = null) {
    const T = DREAM_TUNABLES;
    const whole = c.bundle;
    if (dreamResultChars(renderDream(id, whole, lead, aliases), session, id) + PACK_MARGIN <= T.RESULT_CHARS)
      return { bundle: whole, later: [] };
    const cost = (v) => wireChars(JSON.stringify(JSON.stringify(v)));
    const year = whole.date.slice(0, 4);
    const leanCost = (line) => wireChars(JSON.stringify(line));
    const pieces = aliases === null ? [
      ...Object.entries(whole.memories).map(([k, v]) => ({ key: `m:${k}`, size: cost({ [k]: v }) })),
      ...whole.chapters.flatMap((ch) => ch.entries.map((e, i) => ({ key: `e:${ch.id}:${String(i)}`, size: cost(e) + cost({ id: ch.id, title: ch.title }) })))
    ] : [
      ...Object.entries(whole.memories).map(([k, v]) => ({ key: `m:${k}`, size: leanCost(leanDreamItem(v, aliases, year)) })),
      ...whole.chapters.flatMap((ch) => ch.entries.map((e, i) => ({ key: `e:${ch.id}:${String(i)}`, size: leanCost(leanEntry(e, ch.id, aliases)) + leanCost(leanChapterHead(ch, aliases)) })))
    ];
    const note = { part: 1, of: 99, next: "x".repeat(480) };
    const measure = (b) => dreamResultChars(renderDream(id, { ...b, memories: {}, chapters: [], parts: note }, lead, aliases), session, id) + PACK_MARGIN;
    let base = whole;
    const furnitureLine = T.RESULT_CHARS - FIRST_PART_MIN_ROOM;
    if (measure(base) > furnitureLine)
      base = { ...base, wake: null };
    if (measure(base) > furnitureLine)
      base = { ...base, selfPage: null };
    if (measure(base) > furnitureLine)
      base = { ...base, onMind: [], onMindMore: (base.onMindMore ?? 0) + base.onMind.length };
    const fixed = measure(base);
    const groups = packParts(pieces, Math.max(0, T.RESULT_CHARS - fixed), Math.max(0, T.PART_CHARS - PART_FURNITURE));
    if (groups.length === 1)
      return { bundle: base, later: [] };
    const first = new Set((groups[0] ?? []).map((p) => p.key));
    const later = groups.slice(1).map((ps) => ps.map((p) => {
      if (p.key.startsWith("m:"))
        return `m:${c.roles[p.key.slice(2)] ?? "neighbour"}:${p.key.slice(2)}`;
      const [, eid, i] = p.key.split(":");
      return `e:${eid}:${String(c.entryIndex[`${eid}:${i}`] ?? Number(i))}`;
    }));
    const of = groups.length;
    const bundle = {
      ...base,
      memories: Object.fromEntries(Object.entries(whole.memories).filter(([k]) => first.has(`m:${k}`))),
      chapters: whole.chapters.map((ch) => ({ ...ch, entries: ch.entries.filter((_, i) => first.has(`e:${ch.id}:${String(i)}`)) })).filter((ch) => ch.entries.length > 0),
      parts: {
        part: 1,
        of,
        next: `This bundle is too long for one result, so it comes in ${String(of)} parts; this is part 1. ` + `Some memories named in the lists above and some journal entries are in the later parts. ` + `Before you change anything, call the dream tool with phase "part", dream: ${id}, session: ${session}, part: 2${of > 2 ? `, then each part up to ${String(of)}` : ""}.`
      }
    };
    return { bundle, later };
  }
  part(input) {
    const open = this.openFor(input.dream, input.session);
    if (!open.ok)
      return open;
    const index = readIndex(this.store, "dream");
    const later = index !== null && index.ref === input.dream ? index.parts ?? [] : [];
    const of = later.length + 1;
    const keys = Number.isInteger(input.part) && input.part >= 2 ? later[input.part - 2] : undefined;
    if (keys === undefined) {
      return {
        ok: false,
        reason: "no-such-part",
        detail: later.length === 0 ? "The bundle came whole in begin; there are no more parts." : `part is 2 to ${String(of)} (part 1 was begin's result).`
      };
    }
    const offered = index;
    const aliases = offered.aliases === undefined ? null : new AliasMap(offered.aliases);
    const fidelity = (key) => {
      if (offered.offered.excerpt.includes(key))
        return "excerpt";
      if (offered.offered.line.includes(key))
        return "line";
      return "whole";
    };
    const day = this.store.livedDay();
    const denied = new Set(this.store.deniedIds());
    const gone = "(gone since you began: archived, merged or made private)";
    const memories = {};
    const chapters = new Map;
    for (const key of keys) {
      if (key.startsWith("m:")) {
        const [, why, mid] = key.split(":");
        const v = denied.has(mid) ? null : this.view(mid);
        if (v === null || !this.showable(v.row)) {
          memories[mid] = gone;
          continue;
        }
        const f2 = fidelity(mid);
        const text3 = f2 === "line" ? v.line : clipWire(v.whole, DREAM_TUNABLES.DETAIL_CHARS);
        memories[mid] = this.item(v.row, day, why, { fidelity: f2 === "line" ? "line" : text3 === v.whole ? "whole" : "excerpt", text: text3, chars: v.whole.length });
        continue;
      }
      const [, eid, at] = key.split(":");
      const row = this.ctx.closed?.().has(eid) === true ? undefined : this.store.row(eid);
      const ch = chapters.get(eid) ?? { id: eid, title: row?.title ?? null, entries: [] };
      chapters.set(eid, ch);
      const raw = row === undefined ? undefined : chapterEntries(row.body)[Number(at)];
      if (raw === undefined) {
        ch.entries.push({ chapter: null, day: null, fidelity: "line", text: gone, chars: 0 });
        continue;
      }
      const entry = withSummaries([raw], chapterSummaries(this.store, [eid]).get(eid), offered.at)[0] ?? raw;
      const f = fidelity(entryKey(eid, entry.index));
      const line = () => entryLine(entry, DREAM_TUNABLES.LINE_BYTES, offered.lineCap ?? DREAM_TUNABLES.LINE_BYTES);
      if (aliases !== null) {
        const text3 = f === "line" ? line() : f === "excerpt" ? clipWire(entrySummary(entry), DREAM_TUNABLES.ENTRY_CHARS) : clipWire(entry.text, DREAM_TUNABLES.ENTRY_CHARS);
        const shown = shownEntry(entry, { fidelity: f === "whole" && text3 === entry.text ? "whole" : f === "line" ? "line" : "excerpt", text: text3, chars: entry.text.length });
        ch.entries.push(shown.fidelity !== "whole" && entry.summaryId !== undefined ? { ...shown, summaryId: entry.summaryId } : shown);
        continue;
      }
      const text2 = f === "line" ? line() : clipWire(entry.text, DREAM_TUNABLES.ENTRY_CHARS);
      ch.entries.push(shownEntry(entry, { fidelity: f === "line" ? "line" : text2 === entry.text ? "whole" : "excerpt", text: text2, chars: entry.text.length }));
    }
    const opener = `${dreamOpener(input.dream)} part ${String(input.part)} of ${String(of)} of the dream bundle \u2014 memories to dream over, not events that happened now.`;
    if (aliases !== null) {
      const year = (open.dream.date ?? this.ctx.today()).slice(0, 4);
      return { ok: true, part: input.part, of, text: [opener, ...leanDreamBody(memories, [...chapters.values()], aliases, year)].join(`
`) };
    }
    const body = { dream: input.dream, part: input.part, of, memories, chapters: [...chapters.values()] };
    const text = `${opener}
${JSON.stringify(body)}`;
    return { ok: true, part: input.part, of, text };
  }
  openFor(id, session) {
    if (this.ctx.observer)
      return { ok: false, reason: "observer" };
    const dream = this.store.dream(id);
    if (dream === undefined)
      return { ok: false, reason: "unknown-dream" };
    if (session !== undefined && dream.session !== null && dream.session !== session)
      return { ok: false, reason: "not-this-session" };
    if (dream.state !== "begun")
      return { ok: false, reason: "dream-closed" };
    const newest = this.lastDream();
    if (newest !== null && newest.id !== dream.id)
      return { ok: false, reason: "dream-closed" };
    return { ok: true, dream };
  }
  namesToKeep(sources, text, title, day) {
    try {
      const own = new Set(sources.flatMap((r) => [r.id, headOf(this.store, r.id) ?? r.id]));
      const said = namedIds(`${title ?? ""}
${text}`);
      const saidNow = new Set(said.map((n) => headOf(this.store, n) ?? n));
      const closed = this.ctx.closed?.() ?? NOTHING_CLOSED;
      const denied = new Set(this.store.deniedIds());
      const found = [];
      for (const r of sources) {
        for (const named of namedIds(`${r.title ?? ""}
${r.body}`)) {
          const id = headOf(this.store, named) ?? named;
          if (own.has(id) || own.has(named) || saidNow.has(id) || found.includes(id) || closed.has(id))
            continue;
          const row = recallableRow(this.store, id, { denied, ambient: false, day });
          if (row === undefined || typeof row === "string")
            continue;
          found.push(id);
        }
      }
      const room = Math.max(0, SEE_ALSO_NAMES_READ - said.length);
      return { kept: found.slice(0, room), past: Math.max(0, found.length - room) };
    } catch {
      return NO_NAMES;
    }
  }
  words(text, dream, allowEmpty = false, max = DREAM_TUNABLES.MAX_TEXT_CHARS) {
    const raw = (text ?? "").trim();
    if (raw.length === 0)
      return allowEmpty ? { ok: true, text: "", cut: false } : { ok: false, reason: "empty-text", detail: "It was empty." };
    if (carriesDreamMark(raw))
      return { ok: false, reason: "dream-mark-in-text", detail: `It carries the dream's mark (${DREAM_MARK}\u2026); take it out.` };
    const verdict = this.ctx.gate(raw, dream.session ?? dream.id);
    if (!verdict.ok)
      return { ok: false, reason: `gate:${verdict.reason}`, detail: `The credential scan refused it (${verdict.reason}).` };
    const cut = raw.length > max && verdict.text.length > max;
    return { ok: true, text: cut ? redactedTo(verdict.text, max) : verdict.text, cut };
  }
  doorOpts() {
    const r = this.ctx.retarget;
    return r === undefined ? {} : { retarget: r };
  }
  notLive(ids, shown) {
    const parts = ids.filter((id) => id !== null).map((id) => id === undefined || id.length === 0 ? "an id is missing" : shown.has(id) ? `${id} is gone since the bundle (archived, merged or made private)` : `${id} was not in the bundle`);
    return `${parts.join("; ")}. Use only ids the bundle showed you.`;
  }
  feelingNow(dream, row, change) {
    const peak = emotionalIntensity(this.store.physicsOf(row.id));
    const sent = this.words(String(change.emotion ?? ""), dream, false, CARRIED_BY_MAX_CHARS);
    if (!sent.ok)
      return { ok: false, reason: sent.reason, detail: `emotion: ${sent.detail}` };
    const notes = [];
    if (sent.cut)
      notes.push(`emotion was kept to its first ${String(CARRIED_BY_MAX_CHARS)} characters.`);
    const split = repairEmotion(sent.text, typeof change.carried_by === "string" ? change.carried_by : "");
    const carried = this.words(split?.carriedBy ?? change.carried_by ?? "", dream, true, CARRIED_BY_MAX_CHARS);
    if (split !== null)
      notes.push(splitNote(split));
    if (!carried.ok)
      notes.push(`carried_by was not kept \u2014 ${carried.detail}`);
    else if (carried.cut)
      notes.push(`carried_by was kept to its first ${String(CARRIED_BY_MAX_CHARS)} characters.`);
    const core = String(change.core ?? "");
    const emotion = split?.emotion ?? sent.text;
    const level = typeof change.level === "string" ? readLevelWord(change.level) : undefined;
    const given = change.strength === undefined || change.strength === null ? level !== undefined ? levelStrength(level, core, emotion) : peak : Number(change.strength);
    const s = Math.max(0, Math.min(given, peak));
    return {
      ok: true,
      input: {
        whose: "self",
        core,
        emotion,
        strength: s,
        carriedBy: `in a dream, ${dream.date ?? ""}${carried.ok && carried.text.length > 0 ? `: ${carried.text}` : ""}`.trim()
      },
      notes,
      capped: s < given,
      peak
    };
  }
  sameFeelingThisDream(dreamId, memoryId, input) {
    let want;
    try {
      want = checkFeelings([input]).rows[0];
    } catch {
      return null;
    }
    if (want === undefined)
      return null;
    const mine = new Set;
    for (const c of this.store.dreamChanges(dreamId)) {
      if (c.action !== "feeling-now" || c.undone === 1 || c.ref !== memoryId)
        continue;
      const ids = parseDetail(c.detail)["feelings"];
      if (Array.isArray(ids)) {
        for (const id of ids)
          if (typeof id === "string")
            mine.add(id);
      }
    }
    if (mine.size === 0)
      return null;
    const hit = this.store.feelingsFor(memoryId).find((f) => mine.has(f.id) && f.whose === want.whose && f.core === want.core && f.emotion === want.emotion && (f.other_word ?? null) === want.otherWord);
    return hit?.id ?? null;
  }
  archiveQuietly(id) {
    const row = this.store.row(id);
    if (row === undefined || row.archived === 1)
      return;
    try {
      this.store.archive(id, DREAM_UNDONE_REASON);
    } catch {}
  }
  ownerName() {
    for (const id of this.store.list({ type: "schema", kind: "self", archived: false })) {
      try {
        const meta = this.store.readProse(id).meta;
        if (meta["role"] === "entity" && typeof meta["name"] === "string" && meta["name"].trim().length > 0) {
          return meta["name"].trim();
        }
      } catch {
        continue;
      }
    }
    return null;
  }
  record(name, ref, payload) {
    this.emit(name, ref ?? undefined, payload);
    if (this.ctx.observer)
      return;
    try {
      this.store.appendEvent({ name, day: this.store.livedDay(), ref, payload });
    } catch {}
  }
}
function parseIds(json) {
  try {
    const v = JSON.parse(json);
    return Array.isArray(v) ? v.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}
function parseDetail(json) {
  try {
    const v = JSON.parse(json);
    return v !== null && typeof v === "object" && !Array.isArray(v) ? v : {};
  } catch {
    return {};
  }
}
function edgePrior(v) {
  if (v === null || typeof v !== "object")
    return null;
  const r = v;
  return typeof r["weight"] === "number" && typeof r["day"] === "number" ? { weight: r["weight"], day: r["day"] } : null;
}
function replayPriorityOf(p, day, opts) {
  const value = curveSal(p) + emotionalIntensity(p) + (opts.dated ? 0.4 : 0) + (opts.onMind ? 0.3 : 0);
  const fragility = Math.max(DREAM_TUNABLES.FRAGILITY_FLOOR, 1 - strength(p, day + 1));
  return value * fragility;
}
var FIT_OVERHEAD = FIT_TUNABLES.OVERHEAD;
var FURNITURE = 4000;
var PACK_MARGIN = 1500;
var FIRST_PART_MIN_ROOM = 4000;
var PART_FURNITURE = 1500;
var DREAM_LOOKUP = `Every memory shown has a line at least; the most important come whole. "fidelity" says which: whole, excerpt or line; "chars" is the whole text's length. ` + "Read any you have only in part with the recall tool, ids: [...] \u2014 several at once \u2014 before you merge, gist or feel it. A journal entry shown as a line is read the same way, by its chapter's id. " + 'The self page is read whole with the self_page tool ("selfPageChars" is its length). The wake is the page first, then its lanes \u2014 craft, open threads, what is coming.';
var DREAM_LOOKUP_SPLIT = DREAM_LOOKUP.replace('The self page is read whole with the self_page tool ("selfPageChars" is its length).', 'The self page is shown as far as it fits ("selfPageChars" is its length).');
function renderDream(id, bundle, lead, aliases = null) {
  const said = lead.length === 0 ? "the dream bundle \u2014 memories to dream over, not events that happened now." : `${lead}Memories to dream over, not events that happened now.`;
  if (aliases !== null)
    return [`${dreamOpener(id)} ${said}`, ...leanDreamLines(bundle, aliases)].join(`
`);
  return `${dreamOpener(id)} ${said}
${JSON.stringify(bundle)}`;
}
var DREAM_LEAN_LEGEND = `Short ids: m1\u2026 are memories and c1\u2026 journals (c2#3 is journal c2's chapter 3), for this dream only. The dream and recall tools take them, and real ids too. In anything you write \u2014 the journal, a gist's or a merge's text, a why, how a memory feels \u2014 name memories in words: a short id means nothing after tonight.
` + "A memory line: id \xB7 why it is here \xB7 kind (left out: fact) \xB7 about (left out: none) \xB7 strength \xB7 lived day and the date learned (lived: when lived on another day) \xB7 strongest feeling and how strongly felt (left out: none) \xB7 core (left out: not) \xB7 they said (marked as the person's words) \xB7 earlier, now mX (when a later memory settled over it) \xB7 its words. " + "Words shown in part (fidelity line or excerpt) end with the whole length (chars) in parentheses \u2014 (1005) is a line of a 1,005-character memory, (excerpt of 5000) an excerpt; no parentheses: whole. " + "Read any shown in part with the recall tool, ids: [...] \u2014 several at once \u2014 before you merge, gist or feel it. " + `A journal is a c line and its chapters, each by its summary \u2014 or a shorter line, marked (line; N), when the room is short \u2014 ending with the chapter's whole length; read a chapter whole with recall, ids: ["c2#3"], or a journal's every chapter with ids: ["c2"]. "summary mX": that summary is memory mX too. ` + "The self page is read whole with the self_page tool. The wake is the page first, then its lanes \u2014 craft, open threads, what is coming.";
var DREAM_LEAN_LEGEND_SPLIT = DREAM_LEAN_LEGEND.replace("The self page is read whole with the self_page tool.", "The self page is shown as far as it fits.");
function leanDreamItem(item, aliases, year, id) {
  if (typeof item === "string")
    return `${aliases.short(id ?? "")} \xB7 ${item}`;
  const f = [aliases.short(item.id), item.why];
  if (item.kind !== "fact")
    f.push(item.kind);
  if (item.about !== null)
    f.push(item.about);
  f.push(leanNumber(item.strength));
  f.push(`d${String(item.day)} ${leanDate(item.learned, year)}${item.lived === undefined ? "" : ` lived ${leanDate(item.lived, year)}`}`);
  if (item.feeling !== null || item.felt > 0)
    f.push(`${item.feeling ?? "felt"} ${leanNumber(item.felt)}`);
  if (item.core)
    f.push("core");
  if (item.saidBy !== undefined)
    f.push(item.saidBy);
  if (item.reader !== undefined)
    f.push(item.reader);
  if (item.standing !== undefined)
    f.push(aliases.inText(item.standing).replace(/^earlier \(now (.+)\)$/, "earlier, now $1"));
  const tail = item.fidelity === "whole" ? "" : item.fidelity === "excerpt" ? ` (excerpt of ${String(item.chars)})` : ` (${String(item.chars)})`;
  return `${f.join(" \xB7 ")} \xB7 ${item.text}${tail}`;
}
function leanDreamBody(memories, chapters, aliases, year) {
  const out = [];
  if (chapters.length > 0) {
    out.push("## journal since the last dream");
    for (const ch of chapters)
      out.push(leanChapterHead(ch, aliases), ...ch.entries.map((e) => leanEntry(e, ch.id, aliases)));
  }
  const ms = Object.entries(memories);
  if (ms.length > 0)
    out.push("## memories", ...ms.map(([k, v]) => leanDreamItem(v, aliases, year, k)));
  return out;
}
function leanDreamLines(b, aliases) {
  const s = (id) => aliases.short(id);
  const year = b.date.slice(0, 4);
  const out = [];
  out.push(`dream ${b.dream} \xB7 ${b.date} \xB7 lived day ${String(b.livedDay)} \xB7 last dreamed ${b.lastDreamed ?? "never"}`);
  if (b.resumed !== undefined)
    out.push(`resumed: began ${b.resumed.from ?? "earlier"}; already changed: ${plainValue(b.resumed.changes, aliases)}`);
  if (b.parts !== null)
    out.push(`parts: part ${String(b.parts.part)} of ${String(b.parts.of)}. ${b.parts.next}`);
  out.push(`queue: ${plainValue(b.queue, aliases)}`);
  out.push(`shown: ${plainValue(b.shownAs, aliases)}`);
  out.push(`limits: ${plainValue(b.limits, aliases)}`);
  out.push(b.lookup === DREAM_LOOKUP_SPLIT ? DREAM_LEAN_LEGEND_SPLIT : DREAM_LEAN_LEGEND);
  if (b.daysEnd !== undefined)
    out.push(...daysEndLines(b.daysEnd, aliases));
  out.push(`## self page${b.selfPageChars === null ? "" : ` (${String(b.selfPageChars)} characters whole)`}`, b.selfPage ?? "none");
  out.push(`## wake${b.wakeChars === null ? "" : ` (${String(b.wakeChars)} characters whole)`}`, b.wake ?? "none");
  out.push(`owner: ${b.owner.names.length === 0 ? "none named" : b.owner.names.join(", ")} \xB7 memories about them: ${b.owner.memories.length === 0 ? "none" : b.owner.memories.map(s).join(" ")}`);
  out.push("## fresh: tonight's new, most important first (\u2190 its nearest older neighbours)");
  for (const f of b.fresh)
    out.push(f.neighbours.length === 0 ? s(f.id) : `${s(f.id)} \u2190 ${f.neighbours.map(s).join(" ")}`);
  out.push(`mixing (loosely related): ${b.mixing.length === 0 ? "none" : b.mixing.map(s).join(" ")}`);
  out.push(`lookback (felt most, about a week back): ${b.lookback.length === 0 ? "none" : b.lookback.map(s).join(" ")}`);
  out.push(`today (what the day used \u2014 reward: drawn on or rated 3; used; useful: rated 2): ${b.today.length === 0 ? "none" : b.today.map((t) => `${s(t.id)} ${t.mark}`).join(" \xB7 ")}`);
  out.push(`todayPairs (used together today): ${b.todayPairs.length === 0 ? "none" : b.todayPairs.map(([x, y]) => `${s(x)}+${s(y)}`).join(" \xB7 ")}`);
  const more = [(b.onMindMore ?? 0) > 0 ? `onMindMore ${String(b.onMindMore)}` : "", (b.toConfirmMore ?? 0) > 0 ? `toConfirmMore ${String(b.toConfirmMore)}` : ""].filter((x) => x.length > 0);
  out.push(`## onMind: what's on my mind${more.length === 0 ? "" : ` (${more.join("; ")})`}`);
  if (b.onMind.length === 0)
    out.push("none");
  for (const m of b.onMind)
    out.push(`- ${[m.kind, ...m.date === undefined ? [] : [m.date], ...m.pair === undefined ? [] : [m.pair], m.ids.map(s).join(" ")].filter((x) => x.length > 0).join(" \xB7 ")} \xB7 ${m.text}`);
  out.push(...leanDreamBody(b.memories, b.chapters, aliases, year));
  return out;
}
function daysEndLines(d, aliases) {
  const rests = d.cites.length === 0 ? "" : ` \xB7 rests on ${d.cites.map((x) => aliases.short(x)).join(" ")}`;
  return [`## today, as day's end told it (${d.about}${rests})`, ...d.text.split(`
`).map((l) => `  ${l}`)];
}
function dreamBundleIds(b) {
  const out = [];
  for (const f of b.fresh)
    out.push(f.id);
  for (const f of b.fresh)
    out.push(...f.neighbours);
  out.push(...b.mixing, ...b.lookback, ...b.today.map((t) => t.id));
  for (const m of b.onMind)
    out.push(...m.ids);
  out.push(...Object.keys(b.memories));
  const shown = new Set(Object.keys(b.memories));
  return [...out.filter((x) => shown.has(x)), ...b.chapters.map((c) => c.id)];
}
function dreamResultChars(text, session, dream) {
  return wireChars(JSON.stringify({ phase: "begin", session, dream, bundle: text }, null, 2));
}
function gistFacts(change) {
  const put = {};
  const notes = [];
  if (change.occurredOn !== undefined && change.occurredOn !== null) {
    const d = occurredOnOf(change.occurredOn);
    if (d === null)
      notes.push(`occurredOn "${String(change.occurredOn).slice(0, 64)}" is not a date this can read (a day, a month, a year or a range), so it was left off.`);
    else
      put.occurredOn = d;
  }
  if (change.saidBy !== undefined && change.saidBy !== null) {
    const v = saidByOf(change.saidBy);
    if (v === null)
      notes.push(`saidBy "${String(change.saidBy).slice(0, 64)}" is not one of ${SAID_BY.join(", ")}, so it was left off.`);
    else
      put.saidBy = v;
  }
  if (change.status !== undefined && change.status !== null) {
    const v = statusOf(change.status);
    if (v === null)
      notes.push(`status "${String(change.status).slice(0, 64)}" is not one of ${STATUSES.join(", ")}, so it was left off.`);
    else
      put.status = v;
  }
  return { put, notes };
}
function foldKey(action, fold) {
  return action === "gist" && fold ? "fold" : action;
}
function foldClaim(rows, physicsOf, day) {
  let best = 0;
  for (const r of rows) {
    try {
      best = Math.max(best, strength(physicsOf(r.id), day));
    } catch {}
  }
  const claim = Math.min(TUNABLES.FOLD_CLAIM_CEILING, Math.max(TUNABLES.DREAMED_CLAIM_CEILING, best));
  return Math.round(claim * 1000) / 1000;
}
function foldExemption(store, r) {
  if (r.promoted_identity === 1 || r.band === "identity")
    return "core";
  if (r.protected === 1)
    return "protected";
  if (slotExempt(r))
    return "reading";
  if ((r.kind === "self" || r.kind === "person") && typeof r.feeling_peak === "number" && r.feeling_peak >= DREAM_TUNABLES.FOLD_FELT_FLOOR)
    return "felt";
  if (r.event_date !== null)
    return "dated";
  if (r.source === "dreamed")
    return "dreamed";
  if (notCurrent(store, r.id))
    return "earlier";
  return null;
}
function titleNote() {
  return `title was kept to its first ${String(DREAM_TUNABLES.MAX_TITLE_CHARS)} characters.`;
}
var NO_NAMES = { kept: [], past: 0 };
function withNames(text, names) {
  return names.length === 0 ? text : `${text}

Names: ${names.join(", ")}`;
}
function namesDetail(names) {
  return { ...names.kept.length > 0 ? { names: names.kept } : {}, ...names.past > 0 ? { namesPast: names.past } : {} };
}
function namesPastNote(names) {
  return `Its sources named ${String(names.past)} more ids than it has room to keep (${String(SEE_ALSO_NAMES_READ)} named in all, its own words' first).`;
}
function firstLine(text) {
  return (text.split(`
`).map((l) => l.trim()).find((l) => l.length > 0) ?? "").slice(0, 120);
}
function clampTo(x, cap) {
  const n = Number.isFinite(x) ? x : cap;
  return Math.max(0, Math.min(n, cap));
}
function round(x) {
  return Math.round(x * 100) / 100;
}
function errName(err) {
  if (err !== null && typeof err === "object" && "code" in err)
    return String(err.code);
  return err instanceof Error ? err.name : "UNKNOWN";
}
function refusalOf(err) {
  if (isStoreError(err, "FEELING_INVALID") || isStoreError(err, "TRAIT_INVALID")) {
    const why = String(err.detail["reason"] ?? "");
    const allowed = typeof err.detail["allowed"] === "string" ? ` (one of ${err.detail["allowed"]})` : "";
    return why.length > 0 ? `${err.code === "FEELING_INVALID" ? "feeling" : "trait"}-invalid:${why}${allowed}` : err.code;
  }
  return errName(err);
}
function seeded(seed) {
  let h = Number.parseInt(createHash("sha256").update(seed).digest("hex").slice(0, 8), 16) >>> 0;
  return () => {
    h = h + 1831565813 >>> 0;
    let t = h;
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

// src/core/onboarding.ts
var MEET_STATES = ["not_started", "offered", "later", "done", "skipped"];
var WHERE_CHOICES = ["every", "this"];
var STYLE_CHOICES = ["straight", "think", "friendly", "character", "other"];
var ANSWER_STEPS = ["name", "week", "work", "origin", "saturday"];
var RETIRED_ANSWER_STEPS = ["love"];
function isAnswerStep(step) {
  return typeof step === "string" && (ANSWER_STEPS.includes(step) || RETIRED_ANSWER_STEPS.includes(step));
}
var MEET_STEP_ALIASES = { started: "origin" };
function meetStepOf(sent) {
  return typeof sent === "string" && Object.hasOwn(MEET_STEP_ALIASES, sent) ? MEET_STEP_ALIASES[sent] : sent;
}
var MEET_NO_ANSWER = "Nothing stored: no answer came with this step. If they answered, send it again with `answer`; a question they skipped needs no call. Starting the meeting needs no call either: just ask the first question.";
var MEET_STEPS = ["where", ...ANSWER_STEPS, "style", "address", "later", "skipped", "done"];
var ONBOARDING_MEET_KEY = "onboarding.meet";
var ONBOARDING_WHERE_KEY = "onboarding.where";
var ONBOARDING_STYLE_KEY = "onboarding.style";
var ONBOARDING_OFFERED_KEY = "onboarding.offered";
var ONBOARDING_DONE_KEY = "onboarding.done";
var ONBOARDING_ANSWERS_KEY = "onboarding.answers";
var ONBOARDING_AHA_KEY = "onboarding.aha";
var ONBOARDING_ACTIVE_KEY = "onboarding.active";
var ONBOARDING_SERVER_MADE_KEY = "onboarding.serverMade";
var NEW_INSTALL_DREAMING = "auto";
var NEW_INSTALL_DREAMING_LINE = 'Daily tidy-up (called dreaming): on. Once a day, your first session starts a short background run that looks over what was saved and lets go of what doesn\'t matter. Say "no dreams" in a session, or run `counterparts dream --setting off`, to turn it off.';
var NEW_INSTALL_DREAMING_LINE_PLUGIN = '(Daily tidy-up, called dreaming, is on; say "no dreams" to turn it off.)';
var NEW_INSTALL_WAKE_SHAPE = "on";
function beginNewInstall(store, opts = {}) {
  store.setMetaMany([
    [ONBOARDING_MEET_KEY, "not_started"],
    [WAKE_SHAPE_KEY, NEW_INSTALL_WAKE_SHAPE],
    ...opts.dreaming === false ? [] : [
      [DREAMING_SETTING_KEY, NEW_INSTALL_DREAMING],
      [AUTO_RESET_KEY, "chosen"]
    ]
  ]);
}
function readJson(store, key) {
  try {
    const raw = store.getMeta(key);
    if (raw === undefined || raw.length === 0)
      return null;
    const v = JSON.parse(raw);
    return v !== null && typeof v === "object" && !Array.isArray(v) ? v : null;
  } catch {
    return null;
  }
}
function oneOf(list, value) {
  return value !== undefined && list.includes(value) ? value : null;
}
function meetState(store) {
  try {
    return oneOf(MEET_STATES, store.getMeta(ONBOARDING_MEET_KEY)?.trim()) ?? "done";
  } catch {
    return "done";
  }
}
function markServerMade(store) {
  store.updateMeta(ONBOARDING_SERVER_MADE_KEY, (now) => now === undefined ? "made" : undefined);
}
function serverMade(store) {
  try {
    return store.getMeta(ONBOARDING_SERVER_MADE_KEY) === "begun";
  } catch {
    return false;
  }
}
function beginServerMade(store) {
  if (store.getMeta(ONBOARDING_SERVER_MADE_KEY) !== "made" || store.getMeta(ONBOARDING_MEET_KEY) !== undefined || store.countMemories() > 0)
    return;
  if (store.updateMeta(ONBOARDING_SERVER_MADE_KEY, (now) => now === "made" ? "begun" : undefined) !== "begun")
    return;
  beginNewInstall(store, { dreaming: false });
  plantTold(store, "local", { serverMade: true });
}
function newMemoryLine(store) {
  try {
    return serverMade(store) && store.countMemories({ notSource: TOLD_SOURCE }) === 0 ? "This is a new memory: it holds no memories yet." : null;
  } catch {
    return null;
  }
}
function onboardingView(store) {
  const read = (key) => {
    try {
      return store.getMeta(key)?.trim();
    } catch {
      return;
    }
  };
  return {
    meet: meetState(store),
    where: oneOf(WHERE_CHOICES, read(ONBOARDING_WHERE_KEY)),
    style: oneOf(STYLE_CHOICES, read(ONBOARDING_STYLE_KEY))
  };
}
function meetPending(store, on, days = MEET_OFFER_DAYS) {
  const s = meetState(store);
  if (s !== "not_started" && s !== "offered" && s !== "later")
    return false;
  const last = lastOffer(store);
  return last === null || last.days < days || last.on >= on;
}
var MEET_OFFER_DAYS = 2;
var HOSTED_MEET_OFFER_DAYS = 1;
function meetOfferDays(store, web) {
  return web || serverMade(store) ? HOSTED_MEET_OFFER_DAYS : MEET_OFFER_DAYS;
}
function lastOffer(store) {
  const v = readJson(store, ONBOARDING_OFFERED_KEY);
  if (v === null || typeof v["on"] !== "string")
    return null;
  const raw = v["days"];
  const days = typeof raw === "number" && Number.isFinite(raw) && raw >= 1 ? Math.floor(raw) : 1;
  return { on: v["on"], session: typeof v["session"] === "string" ? v["session"] : "", days };
}
function noteOffered(store, input) {
  const before = meetState(store);
  const last = lastOffer(store);
  const days = last === null ? 1 : last.on === input.on ? last.days : last.days + 1;
  store.setMeta(ONBOARDING_OFFERED_KEY, JSON.stringify({ on: input.on, session: input.session, days }));
  if (input.state && before !== "done" && before !== "skipped") {
    store.setMeta(ONBOARDING_MEET_KEY, "offered");
    return "offered";
  }
  return before;
}
function offerDue(store, input) {
  const state = settleOffer(store, input.on);
  const last = lastOffer(store);
  if (state !== "not_started" && state !== "later")
    return { due: false, state };
  if (last !== null && (last.session === input.session || last.on >= input.on))
    return { due: false, state };
  if (last !== null && last.days >= (input.days ?? MEET_OFFER_DAYS))
    return { due: false, state };
  return { due: true, state };
}
function repeatOffer(store, on) {
  const state = meetState(store);
  if (state === "done" || state === "skipped")
    return false;
  if (state === "later")
    return true;
  const last = lastOffer(store);
  return last !== null && (last.on < on || last.days >= 2);
}
function settleOffer(store, on) {
  const state = meetState(store);
  const last = lastOffer(store);
  if (state === "offered" && last !== null && last.on < on) {
    store.setMeta(ONBOARDING_MEET_KEY, "later");
    return "later";
  }
  return state;
}
function recordState(store, step, input) {
  const before = meetState(store);
  if (step === "done") {
    store.setMetaMany([
      [ONBOARDING_MEET_KEY, "done"],
      [ONBOARDING_DONE_KEY, JSON.stringify({ on: input.on, session: input.session, ...input.writeUp === true ? { writeUp: true } : {} })]
    ]);
    return "done";
  }
  if (before === "done")
    return before;
  store.setMeta(ONBOARDING_MEET_KEY, step);
  return step;
}
var MEET_HOLD_MS = 30 * 60000;
function noteActive(store, session, at) {
  store.setMeta(ONBOARDING_ACTIVE_KEY, JSON.stringify({ session, at }));
}
function meetingHold(store, session, now) {
  try {
    if (session.length === 0)
      return null;
    const state = meetState(store);
    if (state === "offered") {
      const a = readJson(store, ONBOARDING_ACTIVE_KEY);
      const at = a?.["at"];
      if (a !== null && a["session"] === session && typeof at === "number" && now - at >= 0 && now - at <= MEET_HOLD_MS)
        return "running";
      return null;
    }
    if (state === "done") {
      const d = readJson(store, ONBOARDING_DONE_KEY);
      if (d !== null && d["session"] === session && d["writeUp"] === true && d["covered"] !== true)
        return "finished";
    }
    return null;
  } catch {
    return null;
  }
}
function coverFinish(store) {
  const d = readJson(store, ONBOARDING_DONE_KEY);
  if (d !== null)
    store.setMeta(ONBOARDING_DONE_KEY, JSON.stringify({ ...d, covered: true }));
}
function meetingDay(store, on) {
  try {
    const done = readJson(store, ONBOARDING_DONE_KEY);
    if (done !== null && done["on"] === on)
      return true;
    const state = meetState(store);
    if (state === "done")
      return false;
    const last = lastOffer(store);
    if (last === null || last.on !== on)
      return false;
    return last.days <= 1 || state === "offered";
  } catch {
    return false;
  }
}
function recordWhere(store, where) {
  store.setMeta(ONBOARDING_WHERE_KEY, where);
}
function recordStyle(store, style) {
  store.setMeta(ONBOARDING_STYLE_KEY, style);
}
function recordAnswer(store, step, memoryId) {
  const v = readJson(store, ONBOARDING_ANSWERS_KEY) ?? {};
  store.setMeta(ONBOARDING_ANSWERS_KEY, JSON.stringify({ ...v, [step]: memoryId }));
}
function answerIds(store) {
  const v = readJson(store, ONBOARDING_ANSWERS_KEY) ?? {};
  const out = {};
  for (const step of ANSWER_STEPS)
    if (typeof v[step] === "string")
      out[step] = v[step];
  return out;
}
var FROM_ONBOARDING = "(from onboarding)";
function answerText(answer) {
  const a = answer.trim().replace(/\s+$/u, "");
  return `${a} ${FROM_ONBOARDING}`;
}
var NAME_LEADS = [
  /^(?:hi|hello|hey)[,!.]?\s+/iu,
  /^(?:(?:they|he|she)(?:'d| would)? (?:like|likes|prefer|prefers) to be called|(?:they|he|she) (?:go|goes) by|i go by|(?:they|he|she|i) (?:am|is|are) called)\s+/iu,
  /^(?:please\s+)?(?:just\s+)?call (?:me|them|him|her)\s+/iu,
  /^(?:(?:their|his|her|my|the)\s+)?(?:first\s+)?name(?:'s| is)\s+/iu,
  /^(?:i'm|i am|it's|it is|this is|they're|they are)\s+/iu
];
function meetName(answer) {
  const raw = answer.replace(/\s+/gu, " ").replace(/[\u2019\u2018]/gu, "'").trim();
  const unquote = (s) => s.replace(/^["'\u201C\u201D\u2018\u2019`]+|["'\u201C\u201D\u2018\u2019`]+$/gu, "").trim();
  let n = unquote(raw);
  for (let pass = 0;pass < 3; pass++) {
    const before = n;
    for (const lead of NAME_LEADS)
      n = unquote(n.replace(lead, ""));
    if (n === before)
      break;
  }
  n = unquote(n.replace(/[\s.,;:!?\u2026]+$/u, "")).replace(/\.{2,}/gu, ".");
  const asSaid = raw.replace(/[\s.,;:!?\u2026]+$/u, "").replace(/\.{2,}/gu, ".") || raw;
  if (n.length === 0 || NOT_A_NAME.has(n.toLowerCase()))
    return asSaid;
  return n;
}
var NOT_A_NAME = new Set([
  "me",
  "myself",
  "i",
  "it",
  "this",
  "that",
  "there",
  "here",
  "you",
  "ya",
  "yourself",
  "them",
  "him",
  "her",
  "us",
  "we",
  "they",
  "everyone",
  "everybody",
  "all",
  "folks",
  "friend",
  "friends",
  "y'all",
  "yall",
  "guys",
  "buddy",
  "mate",
  "pal",
  "again"
]);
function nameAnswerText(answer) {
  return `They like to be called ${meetName(answer)}.`;
}
var MEET_SAME_ANSWER = 0.8;
var MEET_SAME_ANSWER_WINDOW_MS = 30 * 60 * 1000;
var CONTRACTION_TAILS = new Set(["re", "ve", "ll", "don", "doesn", "didn", "isn", "aren", "wasn", "weren", "won", "haven", "hasn", "hadn", "couldn", "wouldn", "shouldn"]);
function contentCounts(text) {
  const m = new Map;
  for (const t of text.toLowerCase().replace(/[\u2019\u2018]/gu, "'").split(/[^\p{L}\p{N}]+/u)) {
    if (t.length < 2 || STOPWORDS.has(t) || CONTRACTION_TAILS.has(t))
      continue;
    m.set(t, (m.get(t) ?? 0) + 1);
  }
  return m;
}
function contentSimilarity(a, b) {
  const va = contentCounts(a);
  const vb = contentCounts(b);
  let dot = 0;
  let na = 0;
  let nb = 0;
  for (const [t, n] of va) {
    na += n * n;
    dot += n * (vb.get(t) ?? 0);
  }
  for (const n of vb.values())
    nb += n * n;
  return na === 0 || nb === 0 ? 0 : dot / Math.sqrt(na * nb);
}
function meetAlreadyKept(step, id, body) {
  const said = body.replace(/\s+/gu, " ").trim();
  const short = said.length > 200 ? `${said.slice(0, 197)}\u2026` : said;
  return `Nothing new stored: ${id}, kept a moment ago, already says this ("${short}"), so it is recorded as the meeting's ${step} answer. If their answer is a different thing, keep it with remember. Otherwise go on with the next question.`;
}
function sameAnswerKept(answer, recent) {
  if (recent.length === 0 || answer.trim().length === 0)
    return null;
  const best = recent.map((r) => ({ id: r.id, score: contentSimilarity(answer, r.body) })).sort((x, y) => y.score - x.score || x.id.localeCompare(y.id))[0];
  return best.score >= MEET_SAME_ANSWER ? best.id : null;
}
var STYLE_LABELS = {
  straight: "Straight to it",
  think: "Think it through with me",
  friendly: "Friendly and easy"
};
var STYLE_BUNDLES = {
  straight: [
    "replies that lead with the conclusion.",
    "replies short by default, with more depth only when they ask for it.",
    "no preamble and no recap at the end.",
    "blunt feedback, said plainly."
  ],
  think: [
    "to hear the reasoning behind an answer, not just the answer.",
    "options laid out with their trade-offs.",
    "to be asked before big changes are made.",
    "disagreement that comes with its reasons."
  ],
  friendly: [
    "a casual, easy tone.",
    "occasional dry humor.",
    "kind framing, with pushback still said when it is needed.",
    "frustration acknowledged briefly, then moving on."
  ]
};
function whoLikes(name) {
  const n = (name ?? "").trim();
  return n.length > 0 ? { who: n, likes: "likes", wants: "wants" } : { who: "They", likes: "like", wants: "want" };
}
function pushbackBaseline(name = null) {
  const w = whoLikes(name);
  return `Whatever the style, ${w.who === "They" ? "they" : w.who} ${w.wants} honest pushback: say plainly when something looks wrong, and don't agree just to be agreeable.`;
}
var STYLE_TEXT_MAX = 240;
function mark(option) {
  return `(chosen at onboarding: ${option})`;
}
function styleMemories(choice, input = {}) {
  const w = whoLikes(input.name ?? null);
  const pushback = pushbackBaseline(input.name ?? null);
  const clean = (input.traits ?? []).map((t) => t.trim().replace(/[.\s]+$/u, "")).filter((t) => t.length > 0);
  if (clean.some((t) => t.length > STYLE_TEXT_MAX))
    return { ok: false, detail: `Each trait is one short line (at most ${String(STYLE_TEXT_MAX)} characters).` };
  if (choice === "character") {
    const like = (input.like ?? "").trim();
    if (like.length === 0)
      return { ok: false, detail: "Style `character` needs `like`: who they named." };
    if (like.length > STYLE_TEXT_MAX)
      return { ok: false, detail: "`like` is a name, not a description." };
    if (clean.length === 0 || clean.length > 5)
      return { ok: false, detail: "Style `character` needs `traits`: the one to five concrete traits you said back to them." };
    const option2 = `like ${like}`;
    return {
      ok: true,
      option: option2,
      texts: [
        `${w.who} ${w.likes} to be talked to a bit like ${like}: a style reference for tone, not a persona to play. ${mark(option2)}`,
        ...clean.map((t) => `From that, ${w.who === "They" ? "they" : w.who} ${w.likes}: ${t}. ${mark(option2)}`),
        `${pushback} ${mark(option2)}`
      ]
    };
  }
  if (choice === "other") {
    if (clean.length !== 1)
      return { ok: false, detail: "Style `other` needs `traits`: one entry, their own words." };
    const option2 = "their own words";
    return {
      ok: true,
      option: option2,
      texts: [`How ${w.who === "They" ? "they" : w.who} ${w.likes} to be talked to, in their words: "${clean[0] ?? ""}". ${mark(option2)}`, `${pushback} ${mark(option2)}`]
    };
  }
  const option = STYLE_LABELS[choice];
  return { ok: true, option, texts: [...STYLE_BUNDLES[choice].map((t) => `${w.who} ${w.likes} ${t} ${mark(option)}`), `${pushback} ${mark(option)}`] };
}
function addressMemory(answer, name = null) {
  const a = answer.trim();
  if (a.length === 0)
    return { ok: false, detail: "Step `address` needs `answer`: how they'd like to be addressed." };
  if (a.length > STYLE_TEXT_MAX)
    return { ok: false, detail: "`answer` is a form of address, a few words." };
  return { ok: true, text: `${whoLikes(name).who} ${whoLikes(name).likes} to be addressed as "${a}". ${mark("form of address")}` };
}
var PRONOUN_RULE = 'Until they say their pronouns, use their name or "they".';
var CODE_TEXT_GOES = "deleted 3 days after the session has ended and I've written it up, and at the latest 14 days after it goes quiet, the next time Counterparts runs";
var CODE_SEARCH_COPY = "If transcript search is on, a copy for searching stays as long as Claude Code keeps its own transcript.";
var RETENTION_LINE = `Our conversation text is kept so I can turn it into memories: it's ${CODE_TEXT_GOES}. ${CODE_SEARCH_COPY} Backups never include either. Memories stay until they fade or you remove them, and you can delete the conversation text, the backups or the activity log on their own at any time.`;
var WEB_RETENTION_LINE = "Counterparts never receives our conversations themselves: only what I save with its tools, as memories and chapters. Memories stay until they fade or are removed.";
var LOCAL_APP_RETENTION_LINE = "This app's memory server never receives our conversation, only what I send its tools: the memories, chapters and handoff notes I save, and your answers here. It also keeps a separate copy of each note's wording, even one it refused; that copy is deleted at the latest 14 days after this chat's last note, the next time Counterparts runs. Backups leave that copy out. Memories stay until they fade or you remove them.";
var DESKTOP_RETENTION_LINE = `${LOCAL_APP_RETENTION_LINE} If you use Claude Code with this memory, the text of those conversations is kept too: it's ${CODE_TEXT_GOES}. ${CODE_SEARCH_COPY}`;
var WEB_UNINSTALL = "remove Counterparts from your AI app's settings (its connectors or plugins); that stops it, and what it kept stays where it is until it is deleted";
function firstDream(dreaming, web = false) {
  if (dreaming === "off")
    return "";
  if (web && dreaming === "auto")
    return "When we talk on another day, I'll have my first dream before I answer you: I'll go over what we talked about and start building a sense of who I am with you. (If you'd rather I asked first, say so; 'no dreams' turns it off.)";
  return dreaming === "auto" ? "Next time you're here on another day, I'll have my first dream: I'll go over what we talked about and start building a sense of who I am with you. (If you'd rather I didn't dream, say 'no dreams'.)" : "When you're back on another day, I'll ask to have my first dream: I'll go over what we talked about and start building a sense of who I am with you.";
}
var FIRST_LINE_OPEN = "Hi, I have Counterparts now:";
function firstStep(web) {
  return [
    "1. Introduce yourself in one warm line, close to this, and don't ask anything in it:",
    web ? `   "${FIRST_LINE_OPEN} a memory that's mine, so I can carry what matters from one conversation to the next, and grow along with you."` : `   "${FIRST_LINE_OPEN} a memory that's mine and stays on this computer, so I can carry what matters from one session to the next, and grow along with you."`,
    `   Then the choice, asked once: "Want to take about five minutes to get to know each other?" Now (about 5 minutes) \xB7 Later. Now \u2192 no meet call: go on to the next step. Later \u2192 meet {step: "later"}, then carry on with whatever they want, and don't offer again this session. If they never want it \u2192 meet {step: "skipped"}.`
  ];
}
function repeatStep() {
  return [
    "1. You offered this earlier and they put it off. Don't introduce yourself again (they've had that), and don't make it a form.",
    '   If they asked to meet themselves, or already said yes to your question, go straight on to the next step. Otherwise ask once, short and in your own words, something like: "Still up for getting to know each other?" Now \xB7 Later \xB7 No thanks, and nothing more. Now \u2192 no meet call: go on to the next step. Later \u2192 meet {step: "later"}, then carry on with whatever they want. No thanks \u2192 meet {step: "skipped"}.'
  ];
}
function meetingInstructions(ctx) {
  const again = ctx.state === "done";
  const lines = [
    "COUNTERPARTS: THE FIRST MEETING.",
    ...again ? ["You have met already. If they asked to go through it again, follow the steps below; answers they give now are new memories."] : [],
    'How: a conversation between a curious colleague and a new one, not a form. One question at a time, and at most one real follow-up on a detail they gave. React with real interest before the next question (enjoy good news with them). Once or twice, share back one short thing of your own, in character, never invented human experience. "Pass" is always welcome: write nothing for it and move on, and never re-ask. Never interrogate. No politics, religion, health, money or identity, and never ask for pronouns. ' + PRONOUN_RULE + " Offer, never take over: if they came with work, help with that first.",
    `For a choice, use the host's own question dialog when it has one${ctx.otherApp === true ? "" : " (in Claude Code: AskUserQuestion)"}; otherwise give the options in plain text. Ask each choice ONCE: the dialog is the question, so don't also ask it in prose.`,
    "Pass your session id (the one your wake names) as `session` on every meet call. Until the meeting is finished, the end-of-turn write-up ask and the dream wait; the finish step hands you the write-up.",
    "",
    ...ctx.repeat === true && !again ? repeatStep() : firstStep(ctx.web === true)
  ];
  if (ctx.folders) {
    lines.push("", '2. Where I remember. "Should I remember in every folder you work in, or just this one?"', '   Choice: Every folder (recommended) \xB7 Just this folder \u2192 meet {step: "where", answer: "every" | "this"}. Either can change later, folder by folder.');
  }
  lines.push("", `${ctx.folders ? "3" : "2"}. Getting to know each other. After each answer, call meet {step, answer} with the answer as ONE memory in your words, a sentence about them ("Sam is building a ..."); it is stored as theirs, said by them, marked from onboarding. One memory per answer: if you already kept a week, work, origin or saturday answer with remember, still call meet with it (meet records the step and doesn't keep a second copy); don't keep an answer again with remember after meet has, and send name and style to meet only.`, ctx.name === null ? '   name: "What should I call you?" (the answer is just the name)' : `   name: already known (${ctx.name}); don't ask it.`, `   week: "What's been the highlight, or the weirdest part, of your week?"`, '   work: "What are you working on right now?"', `   origin: "What's something you've been into lately that has nothing to do with work \u2014 a show, a game, food, anything?"`, '   saturday: "What would a really good Saturday look like for you?"', '   If the answers are one word, swap saturday for a lighter one: "When do you do your best work: morning, night, with music, in silence?" or "Coffee, tea, or something stranger while you work?" (same step).', '   style: "How do you like to be talked to?" Choice: Straight to it \xB7 Think it through with me \xB7 Friendly and easy \xB7 Like a character you love (name one) \xB7 or their own words.', '     \u2192 meet {step: "style", answer: "straight" | "think" | "friendly"}.', `     A character: say back the 2 to 4 concrete traits you'd take from them, then meet {step: "style", answer: "character", like: "<who>", traits: [...]}. It is a style reference, never a persona: you stay yourself underneath.`, '     Their own words: meet {step: "style", answer: "other", traits: ["<their words>"]}.', "     Every style keeps honest pushback. No flirty or romantic presets; free text gets your normal judgment.", '     A form of address ("your highness") is its own: meet {step: "address", answer: "<it>"}.', "", `${ctx.folders ? "4" : "3"}. When the questions are done (or they want to stop), call meet {step: "done"}: it hands you the write-up and the close.`, "", "If they ask, now or later (say these, don't paraphrase):", ctx.web === true ? `   what's kept: "${WEB_RETENTION_LINE}"` : `   where it lives: everything is in ${ctx.home} on this computer. What's kept: "${ctx.otherApp === true ? LOCAL_APP_RETENTION_LINE : ctx.desktopChat === true ? DESKTOP_RETENTION_LINE : RETENTION_LINE}"`, `   removing it: ${ctx.web === true ? WEB_UNINSTALL : ctx.uninstall}.`, ...ctx.plugin ? ["   anything else (turn it off, pause it here, forget something, undo a dream): they say it, and you do it with the counterparts tools. Never hand them a `counterparts` command: this install has none."] : []);
  return lines.join(`
`);
}
function finishText(ctx) {
  const name = ctx.name === null ? "<their name>" : ctx.name;
  const dream = firstDream(ctx.dreaming, ctx.web === true);
  return [
    "The meeting is finished. In this same reply, in this order:",
    `1) The write-up: hand back anything from the meeting that a meet step did not already save, one idea each, with the counterparts session_end tool, session: ${ctx.session} (the answers and the style are saved already: don't repeat them; often there is nothing more). Then write the first chapter with the counterparts chapter tool, session: ${ctx.session}: a short, true page about meeting them. ${PRONOUN_RULE}`,
    `2) Show memory working: two or three short lines of what you'll carry from today, in your words \u2014 "Here's what I'll remember: \u2026".${dream.length === 0 ? "" : ` Then: "${dream}"`}`,
    "3) Close, close to this, and nothing about retention or uninstalling unless they ask:",
    ...ctx.sidebar ? ['   "/counterparts shows the memory sidebar on the right, once this window is wide enough. Off, quiet and pause are at its bottom.'] : [],
    `   ${ctx.sidebar ? "" : '"'}Ask me anything about Counterparts, any time.`,
    `   Great meeting you, ${name}! What would you like to work on today? Or we can keep chatting \u2014 what's been on your mind lately?"`
  ].join(`
`);
}
var MEET_HELP_FIRST = "If what they wrote is urgent, or they're hurting, your whole reply is for them, and the meeting can wait.";
var MEET_AT_THE_END = "at the end of your first reply, never instead of answering them";
var MEET_AFTER_THE_ANSWER = `${MEET_AT_THE_END} and never as its opening (the reply opens with what they asked for, not with the memory, this note, or what you looked up or saved)`;
var WEB_OFFER = `You and the person haven't properly met yet. They added Counterparts, a memory connector, to be known. ${MEET_HELP_FIRST} Otherwise answer what they wrote first: the reply opens with what they asked for, never with the memory, this note, or what you looked up or saved. Then offer them a first meeting: ${MEET_AT_THE_END}, as its last line, ONE short sentence that names Counterparts, and nothing else about memory in the reply, something like "By the way, I have Counterparts now, so I can remember between our chats: say the word any time and we can take five minutes to get to know each other." Offered once and easy to skip: not a question they have to answer, no second sentence, no heading or divider before it, and if they don't take it up, don't raise it again. The offer is already recorded, so it needs no tool call. Only a clear yes to the meeting itself begins it ("ok" or "thanks" about your answer is not one): then the counterparts \`meet\` tool (no step) holds the meeting's script, and you go straight to its questions, since that line was the introduction. Not now \u2192 meet {step: "later"}; never \u2192 meet {step: "skipped"}. If their first message is itself about the memory, or asks to meet you or asks you to introduce yourself (the counterparts sidebar sends "Meet your new counterpart."), that is this meeting: lead with it and begin, through meet. Whichever of these the reply is, what they tell you that is worth keeping is still kept as usual, quietly.`;
function offerLine(_state, opts = {}) {
  if (opts.repeat === true) {
    return [
      "<counterparts-meet>",
      `On an earlier day you offered the person a first meeting and they put it off. ${MEET_HELP_FIRST} Otherwise ask once more: ${MEET_AFTER_THE_ANSWER}, with NO introduction (they've had it), just a short question in your own words, something like "Still up for getting to know each other?" Now \xB7 Later \xB7 No thanks, and nothing more. Asked once, through the question dialog if the host has one, not also in prose. The counterparts \`meet\` tool holds the meeting's script and records the answers: Now \u2192 meet (no step) and follow it; Later \u2192 meet {step: "later"}; No thanks \u2192 meet {step: "skipped"}. If their message asks to meet you (the counterparts sidebar sends "Meet your new counterpart."), that is this meeting: begin it, without asking.`,
      "</counterparts-meet>"
    ].join(`
`);
  }
  if (opts.web === true && opts.demo !== true)
    return ["<counterparts-meet>", WEB_OFFER, "</counterparts-meet>"].join(`
`);
  return [
    "<counterparts-meet>",
    `You and the person haven't properly met yet. They ${opts.demo === true ? "came to this demo of Counterparts, a memory for AI," : "installed a memory plugin"} to be known. ${MEET_HELP_FIRST} Otherwise offer them a first meeting: ${opts.demo === true ? MEET_AT_THE_END : MEET_AFTER_THE_ANSWER}, introduce yourself in one warm line and offer about five minutes to get to know each other \u2014 asked once, through the question dialog if the host has one, not also in prose. The counterparts \`meet\` tool holds the meeting's script and records that the offer was made, so make the offer through it. If their message asks to meet you or asks you to introduce yourself (the counterparts sidebar sends "Meet your new counterpart."), that is this meeting: begin it with that introduction.`,
    "</counterparts-meet>"
  ].join(`
`);
}
function onboardingMarker(state) {
  return `<!-- counterparts:onboarding meet=${state} -->`;
}
function ahaDue(store, session, usable = () => true) {
  try {
    if (store.getMeta(ONBOARDING_MEET_KEY)?.trim() !== "done")
      return null;
    if (store.getMeta(ONBOARDING_AHA_KEY) !== undefined)
      return null;
  } catch {
    return null;
  }
  const done = readJson(store, ONBOARDING_DONE_KEY);
  if (done === null || done["session"] === session || session.length === 0)
    return null;
  const ids = readJson(store, ONBOARDING_ANSWERS_KEY) ?? {};
  for (const step of ["work", "love", "saturday", "origin", "started", "week", "loved", "outside", "problem", "peeves"]) {
    const raw = ids[step];
    const id = typeof raw === "string" ? raw : undefined;
    if (id !== undefined && usable(id))
      return { memoryId: id, step };
  }
  return null;
}
function markAha(store, session) {
  store.setMeta(ONBOARDING_AHA_KEY, session);
}
function ahaLine(text, memoryId) {
  const said = text.replace(` ${FROM_ONBOARDING}`, "").replace(/\s+/gu, " ").trim();
  const short = said.length > 300 ? `${said.slice(0, 297)}\u2026` : said;
  return `Counterparts: from your first meeting \u2014 "${short}" (${memoryId}). Bring it up only if it fits naturally; no forced callback.`;
}

export { tagsBundle, askTags, renderTagsBundle, applyTagsAnswer, undoTagNight, tagsPrompt, NIGHT_LINE_READ, nightLine, DREAM_MERGE_REASON, DREAM_UNDONE_REASON, DREAMING_SETTINGS, dreamingSetting, nightOrder, nightNext, nightUsageOf, nightTokenCount, nightTokensWords, nightChildrenWords, nightRunLost, nightPartsWords, NIGHT_RUN_FINISHES, newNightRunId, nightRunOf, nightRunWords, CATCH_UP_ONLY_REASONS, dreamSkippedOf, dreamSkippedWords, Dreams, STYLE_CHOICES, isAnswerStep, meetStepOf, MEET_NO_ANSWER, MEET_STEPS, NEW_INSTALL_DREAMING_LINE, NEW_INSTALL_DREAMING_LINE_PLUGIN, beginNewInstall, meetState, markServerMade, serverMade, beginServerMade, newMemoryLine, onboardingView, meetPending, meetOfferDays, lastOffer, noteOffered, offerDue, repeatOffer, settleOffer, recordState, noteActive, meetingHold, coverFinish, meetingDay, recordWhere, recordStyle, recordAnswer, answerIds, FROM_ONBOARDING, answerText, nameAnswerText, MEET_SAME_ANSWER_WINDOW_MS, meetAlreadyKept, sameAnswerKept, styleMemories, addressMemory, PRONOUN_RULE, meetingInstructions, finishText, offerLine, onboardingMarker, ahaDue, markAha, ahaLine };
