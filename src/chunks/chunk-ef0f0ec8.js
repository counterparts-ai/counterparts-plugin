// @bun
import {
  TUNABLES as TUNABLES4
} from "./chunk-fd26aaee.js";
import {
  aboutMe,
  acceptsReflectedFeeling,
  keepCore,
  laterFeelingWasReflections,
  ownerNames,
  promotionRecordKey,
  reconsiderWords,
  retireCore,
  selfRelevantFeeling
} from "./chunk-216c3066.js";
import {
  holdsForTheNight,
  holdsMayHaveEnded,
  markHoldsMayHaveEnded
} from "./chunk-a586aaec.js";
import {
  chapterEntries,
  entryKey,
  entryLine,
  entrySummary,
  fitEpisodes,
  leanChapterHead,
  leanDate,
  leanEntry,
  nightClosedOf,
  readerChapters,
  reopenNightClosed,
  reopenedFromNight,
  shownEntry,
  summarized,
  withSummaries
} from "./chunk-c6ee7cae.js";
import {
  PAGE_STORIES_RULE,
  STORY_RESERVE_MIN_FREE,
  STORY_TAG,
  daySummaries,
  pageCraftRule,
  pageFormOf,
  pageWritingRule,
  storyReserveReflectionNote
} from "./chunk-752a0cfc.js";
import {
  CONTRADICTION_TUNABLES,
  SLOT_SOURCE,
  THREAD_CLOSED_BY_META_KEY,
  THREAD_REOPENED_BY_META_KEY,
  UNRESOLVED_META_KEY,
  settle,
  slotsToConfirm
} from "./chunk-dd282404.js";
import {
  DREAM_MARK,
  TUNABLES as TUNABLES2,
  carriesDreamMark,
  similarity
} from "./chunk-1dce11a4.js";
import {
  isHandoff,
  isSelfPage
} from "./chunk-db8e1fe7.js";
import {
  chapterSummaries
} from "./chunk-5ec37d9b.js";
import {
  CLAIM_PREFIX_MIN_CHARS,
  PAGE_CORE_HEADING,
  SET_DOWN_TAG,
  claimKey,
  endsInTitle,
  pageClaims,
  pageSections,
  readSelfPage,
  redactSecrets,
  redactTitle,
  redactedTo,
  setDownsBackLines,
  setDownsTouched,
  traceFor
} from "./chunk-2a101a31.js";
import {
  AliasMap,
  FIT_TUNABLES,
  SELF_TUNABLES,
  TOOL_RESULT_CEILING,
  TUNABLES as TUNABLES3,
  clipWire,
  derivedFrom,
  fit,
  folderName,
  isTold,
  isWorkMemory,
  leanNumber,
  lineOf,
  offeredInPart,
  offeredOf,
  openCarry,
  plainValue,
  projectFolder,
  readIndex,
  wireChars,
  writeIndex
} from "./chunk-3400e54b.js";
import {
  HANDOFF_LIFE_DAYS,
  daysLeft,
  earlierMarkOf,
  headOf,
  liveHandoffRows,
  newestPerScope,
  notCurrent
} from "./chunk-4497e4d3.js";
import {
  TRAIT_AXES,
  TRAIT_CARRIED_BY_MAX_CHARS
} from "./chunk-797d98c2.js";
import {
  ABOUT_MARKS,
  CARRIED_BY_MAX_CHARS,
  CORE_ABOUT_MARKS,
  FEELING_SOURCES,
  LATER_FEELING_SOURCES,
  aboutMarkOf,
  checkFeelings,
  holdsUntilOf,
  isCardFact,
  isReaderHostRow,
  readIntensifier,
  readLevelWord,
  readerWrittenLine,
  repairEmotion,
  settlesWhenOf,
  splitNote
} from "./chunk-f6b7d8de.js";
import {
  TUNABLES,
  addDays,
  daysBetween,
  emotionalIntensity,
  isDay,
  isStoreError,
  localDate,
  lookupWord,
  readableDate,
  rowToPhysics,
  strength
} from "./chunk-04a2ee62.js";

// src/core/dream/reflect.ts
import { randomBytes } from "crypto";

// src/core/self/measures.ts
var REFLECTION_REF = /\breflection (rfl_[0-9a-f]+)/;
function pageTrace(store, page) {
  const claims = pageClaims(page.body);
  let source = "none";
  let ids = [];
  if (page.trace !== null) {
    source = "page";
    ids = [...page.trace.cites];
  } else {
    const ref = REFLECTION_REF.exec(page.reason ?? "")?.[1];
    if (page.by === "reflection" && ref !== undefined) {
      try {
        const raw = JSON.parse(store.reflection(ref)?.cites ?? "[]");
        if (Array.isArray(raw)) {
          ids = raw.filter((x) => typeof x === "string");
          source = "reflection";
        }
      } catch {}
    }
  }
  const distinct = [...new Set(ids)];
  let live = 0;
  let throughLater = 0;
  for (const id of distinct) {
    if (citedState(store, id) === "live") {
      live += 1;
      continue;
    }
    const later = laterHead(store, id);
    if (later !== null && citedState(store, later) === "live" && mergedFrom(store, later, id)) {
      live += 1;
      throughLater += 1;
    }
  }
  const perClaim = page.trace?.claims ?? null;
  const hypotheses = perClaim === null ? null : perClaim.filter((c) => c.cites.length === 0).map((c) => c.text);
  return {
    claims: claims.length,
    source,
    cites: distinct.length,
    live,
    archivedOrMissing: distinct.length - live,
    throughLater,
    uncited: hypotheses === null ? null : hypotheses.length,
    hypotheses
  };
}
function laterHead(store, id) {
  try {
    return headOf(store, id);
  } catch {
    return null;
  }
}
function mergedFrom(store, into, id, depth = 0) {
  if (depth >= 4)
    return false;
  try {
    const from = JSON.parse(store.row(into)?.meta ?? "{}")["mergedFrom"];
    if (!Array.isArray(from))
      return false;
    return from.some((x) => typeof x === "string" && (x === id || mergedFrom(store, x, id, depth + 1)));
  } catch {
    return false;
  }
}
function citedState(store, id) {
  try {
    const r = store.row(id);
    if (r === undefined)
      return "missing";
    return r.archived === 1 ? "archived" : "live";
  } catch {
    return "missing";
  }
}
function coreSupport(store) {
  const elements = [];
  try {
    const core = new Set;
    for (const id of store.list({ archived: false })) {
      if (store.row(id)?.promoted_identity === 1)
        core.add(id);
    }
    if (core.size === 0)
      return { elements, oneEpisode: 0 };
    const linked = new Map;
    for (const e of store.allEdges()) {
      for (const [a, b] of [
        [e.src, e.dst],
        [e.dst, e.src]
      ]) {
        if (!core.has(a) || a === b)
          continue;
        const set = linked.get(a) ?? new Set;
        set.add(b);
        linked.set(a, set);
      }
    }
    for (const id of core) {
      const row = store.row(id);
      if (row === undefined)
        continue;
      const days = new Set([row.birth_day]);
      const contexts = new Set;
      const place = (r) => {
        if (r === undefined)
          return;
        days.add(r.birth_day);
        if (r.origin_scope !== null && r.origin_scope.length > 0)
          contexts.add(r.origin_scope);
      };
      place(row);
      let returns = 0;
      try {
        const rows = store.returnsOf(id);
        returns = rows.length;
        for (const r of rows)
          days.add(r.day);
      } catch {
        returns = 0;
      }
      const made = new Set;
      for (const d of derivedFrom(row)) {
        const key = d.id.split("#")[0] ?? d.id;
        if (key.length > 0 && key !== id && !made.has(key)) {
          made.add(key);
          place(store.row(key));
        }
      }
      const ref = row.origin_ref ?? "";
      const refKey = ref.split("#")[0] ?? "";
      if (refKey.length > 0 && refKey !== id && !made.has(refKey) && (refKey.startsWith("epi_") || store.row(refKey) !== undefined)) {
        made.add(refKey);
        place(store.row(refKey));
      }
      const links = linked.get(id)?.size ?? 0;
      elements.push({ id, returns, derivations: made.size, links, days: days.size, contexts: contexts.size });
    }
  } catch {}
  return { elements, oneEpisode: elements.filter((e) => e.days <= 1).length };
}
var LIVED_SUPPORT_ROUTES = new Set(["testimony", "choice", "use"]);
function livedSupportDays(rows) {
  const support = rows.filter((r) => r.stance === "support" && r.bornDay !== null);
  let lastLivedBorn = Number.NEGATIVE_INFINITY;
  for (const r of support)
    if (LIVED_SUPPORT_ROUTES.has(r.route))
      lastLivedBorn = Math.max(lastLivedBorn, r.bornDay);
  const days = new Set;
  for (const r of support) {
    const born = r.bornDay;
    if (LIVED_SUPPORT_ROUTES.has(r.route) || r.route === "found" && born < lastLivedBorn)
      days.add(born);
  }
  return days.size;
}
function coreBeliefFloors() {
  return {
    strength: SELF_TUNABLES.CORE_BELIEF_STRENGTH,
    memories: SELF_TUNABLES.CORE_BELIEF_MEMORIES,
    days: SELF_TUNABLES.CORE_BELIEF_DAYS,
    max: SELF_TUNABLES.IDENTITY_MAX
  };
}
function beliefCoreCandidates(store, day) {
  const out = [];
  try {
    const me = store.selfSubject();
    if (me === null)
      return out;
    for (const id of store.list({ type: "schema", archived: false })) {
      const row = store.row(id);
      if (row === undefined || row.archived === 1 || row.superseded_by !== null || !row.meta.includes('"belief"'))
        continue;
      let meta;
      let statement;
      try {
        const doc = store.readProse(id);
        meta = doc.meta;
        statement = doc.body;
      } catch {
        continue;
      }
      if (meta["role"] !== "belief" || meta["entityId"] !== me)
        continue;
      const p = store.physicsOf(id);
      let memories = 0;
      let days = 0;
      try {
        const rows = store.supportOf(id);
        memories = rows.filter((r) => r.stance === "support" && r.route !== "link").length;
        days = livedSupportDays(rows);
      } catch {
        memories = 0;
        days = 0;
      }
      out.push({
        id,
        statement,
        about: row.about === "me" ? "me" : row.about === "us" ? "us" : null,
        strength: strength(p, day),
        memories,
        days,
        contested: meta["contested"] !== undefined
      });
    }
  } catch {}
  return out.sort((a, b) => b.strength - a.strength || (a.id < b.id ? -1 : 1));
}
function coreBeliefMiss(b, floors) {
  if (b.contested)
    return "contested";
  if (b.strength < floors.strength)
    return "strength";
  if (b.memories < floors.memories)
    return "memories";
  if (b.days < floors.days)
    return "days";
  return null;
}
function coreFromBeliefs(store, day, floors = coreBeliefFloors()) {
  const all = beliefCoreCandidates(store, day);
  const held = { contested: 0, strength: 0, memories: 0, days: 0, cap: 0 };
  const elements = [];
  for (const b of all) {
    const miss = coreBeliefMiss(b, floors);
    if (miss !== null)
      held[miss] += 1;
    else if (elements.length >= floors.max)
      held.cap += 1;
    else
      elements.push(b);
  }
  return { elements, considered: all.length, held };
}

// src/core/dream/feeling-weeks.ts
var FEELING_WEEKS_TUNABLES = {
  WEEKS: 4,
  CORES_SHOWN: 4,
  MIN_CHANGE: 2,
  CHANGED: 3,
  RESTS_ON: 6,
  PER_CHANGE: 3
};
var COUNTED_SOURCES = new Set([null, ...FEELING_SOURCES.filter((x) => x !== "dream")]);
var LATER = new Set(LATER_FEELING_SOURCES);
var OWN = "reflection";
function feelingWeeks(store, today, citable) {
  const T = FEELING_WEEKS_TUNABLES;
  if (!isDay(today))
    return null;
  const span = T.WEEKS * 7;
  const first = addDays(today, -(span - 1));
  const zone = store.zone();
  const rows = new Map;
  const lived = (id) => {
    if (!rows.has(id)) {
      const r = store.row(id);
      rows.set(id, r === undefined || r.source === "dreamed" || r.source === "reflection" ? null : r);
    }
    return rows.get(id) ?? null;
  };
  const hits = [];
  const back = { self: {}, owner: {} };
  for (const f of store.feelingsLive()) {
    if (!COUNTED_SOURCES.has(f.source ?? null))
      continue;
    if (f.whose !== "self" && f.whose !== "owner")
      continue;
    const day = localDate(f.created_at, zone);
    if (day < first || day > today)
      continue;
    if (lived(f.memory_id) === null)
      continue;
    const ago = daysBetween(day, today);
    const week = T.WEEKS - 1 - Math.floor(ago / 7);
    if (week < 0 || week >= T.WEEKS)
      continue;
    hits.push({ memory: f.memory_id, whose: f.whose, core: f.core, week, strength: f.strength, own: f.source === OWN });
    if (LATER.has(f.source ?? null))
      back[f.whose][f.core] = (back[f.whose][f.core] ?? 0) + 1;
  }
  if (hits.length === 0)
    return null;
  const tally = (whose, withOwn = true) => {
    const out = new Map;
    for (const h of hits) {
      if (h.whose !== whose || !withOwn && h.own)
        continue;
      const counts = out.get(h.core) ?? new Array(T.WEEKS).fill(0);
      counts[h.week] = (counts[h.week] ?? 0) + 1;
      out.set(h.core, counts);
    }
    return out;
  };
  const sum = (xs) => xs.reduce((n, x) => n + x, 0);
  const top = (m) => Object.fromEntries([...m].sort((a, b) => sum(b[1]) - sum(a[1]) || (a[0] < b[0] ? -1 : 1)).slice(0, T.CORES_SHOWN));
  const mineAll = tally("self");
  const ownerAll = tally("owner");
  const half = Math.floor(T.WEEKS / 2);
  const changes = [];
  for (const [whose, m] of [["self", tally("self", false)], ["owner", tally("owner", false)]]) {
    for (const [core, counts] of m) {
      const before = sum(counts.slice(0, half));
      const recent = sum(counts.slice(half));
      if (recent >= before + T.MIN_CHANGE && recent >= 2 * before)
        changes.push({ whose, core, before, recent, up: true });
      else if (before >= recent + T.MIN_CHANGE && before >= 2 * recent)
        changes.push({ whose, core, before, recent, up: false });
    }
  }
  changes.sort((a, b) => Math.abs(b.recent - b.before) - Math.abs(a.recent - a.before) || (a.whose < b.whose ? 1 : -1) || (a.core < b.core ? -1 : 1));
  const shownChanges = changes.slice(0, T.CHANGED);
  const changed = shownChanges.map((c) => `${c.whose === "self" ? "my" : "the owner's"} ${c.core} ${c.up ? "up" : "down"}: ${String(c.before)} in the two weeks before, ${String(c.recent)} in the last two`);
  const restsOn = [];
  const add = (pick, n) => {
    const ranked = hits.filter(pick).sort((a, b) => b.strength - a.strength || b.week - a.week || (a.memory < b.memory ? -1 : 1));
    let took = 0;
    for (const h of ranked) {
      if (restsOn.length >= T.RESTS_ON || took >= n)
        return;
      if (restsOn.includes(h.memory))
        continue;
      const r = lived(h.memory);
      if (r === null || !citable(r))
        continue;
      restsOn.push(h.memory);
      took += 1;
    }
  };
  for (const c of shownChanges)
    add((h) => !h.own && h.whose === c.whose && h.core === c.core && (c.up ? h.week >= half : h.week < half), T.PER_CHANGE);
  if (shownChanges.length === 0) {
    const commonest = [...mineAll].sort((a, b) => sum(b[1]) - sum(a[1]) || (a[0] < b[0] ? -1 : 1))[0]?.[0];
    if (commonest !== undefined)
      add((h) => h.whose === "self" && h.core === commonest, T.PER_CHANGE);
  }
  return {
    weeks: Array.from({ length: T.WEEKS }, (_, i) => addDays(first, i * 7)),
    mine: top(mineAll),
    owner: top(ownerAll),
    lookingBack: { mine: back.self, owner: back.owner },
    changed,
    restsOn
  };
}
function awakeFeelingCounts(store) {
  let total = 0;
  let fast = 0;
  let owner = 0;
  for (const f of store.feelingsLive()) {
    if (f.source !== "awake")
      continue;
    total += 1;
    if (f.strength >= TUNABLES.CORE_FAST_FEELING)
      fast += 1;
    if (f.whose === "owner")
      owner += 1;
  }
  return { total, fast, owner };
}

// src/core/dream/unmarked.ts
var PERSONAL_WORDS = [
  "visit",
  "visited",
  "visiting",
  "visitor",
  "visitors",
  "friend",
  "friends",
  "family",
  "wife",
  "husband",
  "partner",
  "girlfriend",
  "boyfriend",
  "kid",
  "kids",
  "son",
  "daughter",
  "mom",
  "mum",
  "dad",
  "mother",
  "father",
  "sister",
  "brother",
  "parents",
  "grandma",
  "grandpa",
  "grandmother",
  "grandfather",
  "cousin",
  "aunt",
  "uncle",
  "niece",
  "nephew",
  "birthday",
  "wedding",
  "funeral",
  "anniversary",
  "weekend",
  "vacation",
  "holiday",
  "trip",
  "travel",
  "travelling",
  "traveling",
  "dinner",
  "lunch",
  "breakfast",
  "cooking",
  "cooked",
  "sick",
  "ill",
  "illness",
  "pneumonia",
  "flu",
  "fever",
  "hospital",
  "surgery",
  "tired",
  "exhausted",
  "worn",
  "burned",
  "burnt",
  "stressed",
  "anxious",
  "lonely",
  "grief",
  "grieving",
  "garden",
  "dog",
  "cat",
  "pet",
  "hike",
  "hiking",
  "beach",
  "movie",
  "concert",
  "music",
  "taxes",
  "rent",
  "apartment",
  "moving",
  "church"
];
function personNames(rows, owner) {
  const out = new Set;
  const skip = new Set(owner);
  const add = (v) => {
    if (typeof v !== "string")
      return;
    const n = v.trim().toLowerCase();
    if (n.length >= 3 && n.length <= 40 && !skip.has(n))
      out.add(n);
  };
  for (const r of rows) {
    let meta = {};
    try {
      const parsed = JSON.parse(r.meta);
      if (parsed !== null && typeof parsed === "object" && !Array.isArray(parsed))
        meta = parsed;
    } catch {
      meta = {};
    }
    add(meta["name"]);
    add(meta["entity"]);
    if (Array.isArray(meta["aliases"]))
      for (const a of meta["aliases"])
        add(a);
    const t = (r.title ?? "").trim();
    if (t.length > 0 && t.split(/\s+/).length <= 3)
      add(t);
  }
  return [...out];
}
function wordsPattern(words) {
  const alts = words.filter((w) => w.length > 0).map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  if (alts.length === 0)
    return null;
  return new RegExp(`(?:^|[^\\p{L}\\p{N}])(?:${alts.join("|")})(?:$|[^\\p{L}\\p{N}])`, "u");
}
var UNMARKED_WEIGHTS = { felt: 2, person: 2, word: 1, entity: 1, owner: 1 };
function unmarkedRanker(names) {
  const people = wordsPattern(names.people);
  const owner = wordsPattern(names.owner);
  const words = wordsPattern(PERSONAL_WORDS);
  const W = UNMARKED_WEIGHTS;
  return (c) => {
    const text = `${c.title ?? ""} ${c.body}`.toLowerCase();
    return (c.felt ? W.felt : 0) + (people !== null && people.test(text) ? W.person : 0) + (words !== null && words.test(text) ? W.word : 0) + (c.kind === "entity" ? W.entity : 0) + (owner !== null && owner.test(text) ? W.owner : 0);
  };
}
function orderUnmarked(candidates, names, lately, cap) {
  const rank = unmarkedRanker(names);
  const ranked = candidates.map((c) => ({ c, r: rank(c) })).sort((a, b) => b.r - a.r || b.c.uses - a.c.uses || a.c.createdAt - b.c.createdAt || (a.c.id < b.c.id ? -1 : 1)).map((x) => x.c.id);
  return [...ranked.filter((x) => !lately.has(x)), ...ranked.filter((x) => lately.has(x))].slice(0, Math.max(0, cap));
}

// src/core/dream/look-back.ts
var LOOK_BACK_TUNABLES = {
  EVERY: 3,
  OFFER: 3,
  MIN_AGE_DAYS: 7,
  REST: 6
};
function lookBackOf(detail) {
  const raw = detail["lookBack"];
  if (typeof raw !== "object" || raw === null || Array.isArray(raw))
    return null;
  const rec = raw;
  const ids = (v) => Array.isArray(v) ? v.filter((x) => typeof x === "string") : [];
  return {
    offered: ids(rec["offered"]),
    ...rec["taken"] === undefined ? {} : { taken: ids(rec["taken"]) },
    ...rec["felt"] === undefined ? {} : { felt: ids(rec["felt"]) }
  };
}
function lookBackDue(recent, every = LOOK_BACK_TUNABLES.EVERY) {
  return recent.slice(0, Math.max(0, every - 1)).every((x) => x === null);
}
function sampleLookBack(pool, lately, seed, n = LOOK_BACK_TUNABLES.OFFER) {
  const rank = (x) => (lately.has(x.id) ? 2 : 0) + (x.why === "nominated" ? 0 : 1);
  return [...pool].map((x) => ({ x, r: rank(x), k: hash(`${seed}:${x.id}`) })).sort((a, b) => a.r - b.r || a.k - b.k || (a.x.id < b.x.id ? -1 : 1)).slice(0, n).map((e) => e.x);
}
function hash(s) {
  let h = 2166136261;
  for (let i = 0;i < s.length; i += 1) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h;
}
function lookBackAsk(n, where = '"## Core"', held = false) {
  return `- lookBack (tonight only, every few nights): ${String(n)} older ${n === 1 ? "memory" : "memories"} not on your page now \u2014 nominated as a story, or about you or the two of you. Read ${n === 1 ? "it" : "them"} the way you'd come across an old photo: no task in it (a line each; recall by id reads one whole). If one belongs on the page now, write it into ${where} in your own words and cite it in page.claims${held ? "; the room held for a story is there for it" : ""}. Most nights none does, and passing them by is an answer. If one moves you now, you may record how it feels now in feelings \u2014 only what you feel now, at the strength you feel it: a feeling recorded now replaces how strongly it is held, lower as well as higher. Leaving one unfelt is the ordinary case. You may cite one in the entry too, if you think about it there.`;
}

// src/core/dream/tunables.ts
var DREAM_TUNABLES = {
  MIN_NEW: 3,
  OWED_COUNTS_AS_NEW: true,
  FIRST_DREAM_DAYS: 7,
  ABANDONED_AFTER_MS: 30 * 60000,
  RELAUNCHES_PER_DAY: 2,
  NIGHT_LOST_GRACE_MS: 10 * 60000,
  NIGHT_RUN_ASSUMED_MS: 20 * 60000,
  NIGHT_ORDER: ["writer", "dream", "reflection"],
  ASK_QUEUE_DAYS: 7,
  FRAGILITY_FLOOR: 0.1,
  NIGHT_CHARS: 1e5,
  NIGHT_ROOM_BASE: 40000,
  NIGHT_ROOM_PER_NEW: 1500,
  LEAN_BUNDLE: true,
  REFLECT_ROOM_ORDER: true,
  REFLECT_CANDIDATES_CAP: true,
  SAW_OLDER: 40,
  REFLECT_CHAPTER_CHARS: 16000,
  TIMELINE_DAYS: 21,
  TIMELINE_LINE_CHARS: 240,
  FRESH_SHARE: 0.5,
  CHAPTER_SHARE: 0.3,
  FRESH_LIST_CHARS: 16000,
  NEIGHBOURS: 4,
  MIXING: 5,
  MIXING_FROM_RANK: 12,
  MIXING_TO_RANK: 40,
  LOOKBACK_DAYS: 7,
  LOOKBACK_SPREAD: 2,
  LOOKBACK_COUNT: 5,
  DAY_LIFT: { reward: 3, used: 2, useful: 2, shown: 0.5 },
  TODAY_COUNT: 20,
  TODAY_PAIRS: 12,
  TODAY_FIT: 3.5,
  DETAIL_CHARS: 4000,
  LINE_BYTES: 200,
  ENTRY_CHARS: 6000,
  PAGE_CHARS: 6000,
  WAKE_CHARS: 6000,
  RESULT_CHARS: TOOL_RESULT_CEILING.CHARS,
  PART_CHARS: TOOL_RESULT_CEILING.CHARS,
  LIMITS: {
    merge: 10,
    link: 20,
    gist: 3,
    replayed: 60,
    contradiction: 10,
    settle: 5,
    slot: 4,
    "feeling-now": 10,
    "nominate-core": 3,
    "belief-candidate": 2
  },
  BELIEF_CANDIDATES: 2,
  FOLDS: 5,
  FOLD_FELT_FLOOR: 0.5,
  LINK_WEIGHT: 0.1,
  REPLAY_LINK_WEIGHT: 0.05,
  MAX_TEXT_CHARS: 8000,
  MAX_JOURNAL_CHARS: 30000,
  MAX_TITLE_CHARS: 200,
  MAX_WHY_CHARS: 1000,
  PROJECT_JOIN_ASK: true,
  PROJECT_JOIN_WINDOW: 14,
  PROJECT_JOIN_DAYS: 3,
  PROJECT_JOIN_SUBJECTS: 3,
  PROJECT_JOIN_OVERLAP: 0.4,
  PROJECT_JOIN_OVERLAP_MAX: 0.25,
  PROJECT_JOIN_GENERAL: 3,
  PROJECT_JOIN_EXPIRE_DAYS: 3,
  PROJECT_JOIN_REST: 7,
  DREAM_RECALL_MEANING_BAR: 0.45,
  DREAM_RECALL_UNNAMED_MAX: 1,
  DREAM_RECALL_NAMED_FLOOR: 0.3,
  DREAM_RECALL_PASSAGE_CHARS: 1500,
  DREAM_RECALL_REACH_DAYS: 1,
  DREAM_RECALL_REACH_GROWTH: 3,
  DREAM_RECALL_REACH_MAX_DAYS: 90
};
var DREAM_ACTIONS = Object.keys(DREAM_TUNABLES.LIMITS);

// src/core/dream/mind.ts
var MIND_TUNABLES = {
  MAX_ITEMS: 5,
  COMING_UP_DAYS: 14,
  TEXT_CHARS: 200,
  HABITUATION: 0.5,
  REASK_AFTER_DAYS: 7
};
var MIND_SEEN_PREFIX = "mind.seen.";
function readMindSeen(store, pair) {
  try {
    const raw = store.getMeta(`${MIND_SEEN_PREFIX}${pair}`);
    if (raw === undefined)
      return null;
    const v = JSON.parse(raw);
    return typeof v.times === "number" && typeof v.day === "number" ? { times: v.times, day: v.day, reasked: v.reasked === true } : null;
  } catch {
    return null;
  }
}
function noteMindShown(store, items, day) {
  for (const item of items) {
    if (item.pair === undefined)
      continue;
    try {
      const seen = readMindSeen(store, item.pair);
      let times = seen?.times ?? 0;
      if (seen !== null) {
        const used = Math.max(...item.ids.map((id) => store.physicsOf(id).lastUsedDay));
        if (used > seen.day)
          times = 0;
      }
      const reask = reaskDue(store.contradiction(item.pair)?.flagged_day ?? null, seen, day);
      if (reask)
        times = 0;
      store.setMeta(`${MIND_SEEN_PREFIX}${item.pair}`, JSON.stringify({ times: times + 1, day, ...reask || seen?.reasked === true ? { reasked: true } : {} }));
    } catch {}
  }
}
function reaskDue(flaggedDay, seen, day) {
  return seen !== null && !seen.reasked && flaggedDay !== null && day - flaggedDay >= MIND_TUNABLES.REASK_AFTER_DAYS;
}
function mindRanked(store, input) {
  const T = MIND_TUNABLES;
  const scored = [];
  const push = (item, score) => {
    scored.push({ item, score, order: scored.length });
  };
  const words = (id) => {
    const row = store.row(id);
    if (row === undefined || !input.showable(row))
      return null;
    return lineOf({ title: row.title, body: row.body }, T.TEXT_CHARS);
  };
  if (isDay(input.today)) {
    try {
      for (const d of store.datedMemories(input.today, addDays(input.today, T.COMING_UP_DAYS))) {
        if (notCurrent(store, d.id))
          continue;
        const text = words(d.id);
        if (text === null)
          continue;
        const start = d.eventDate.slice(0, 10);
        let away = T.COMING_UP_DAYS;
        try {
          away = isDay(start) ? Math.max(0, daysBetween(input.today, start)) : T.COMING_UP_DAYS;
        } catch {
          away = T.COMING_UP_DAYS;
        }
        push({ kind: "coming-up", text, ids: [d.id], date: d.eventDate }, 1 + (1 - Math.min(away, T.COMING_UP_DAYS) / T.COMING_UP_DAYS));
      }
    } catch {}
  }
  try {
    let n = 0;
    for (const c of store.contradictions({ state: "unsettled" })) {
      if (c.source === SLOT_SOURCE)
        continue;
      const a = words(c.a);
      const b = words(c.b);
      if (a === null || b === null)
        continue;
      const pair = c.id;
      const seen = readMindSeen(store, pair);
      let times = seen?.times ?? 0;
      if (seen !== null) {
        try {
          const used = Math.max(store.physicsOf(c.a).lastUsedDay, store.physicsOf(c.b).lastUsedDay);
          if (used > seen.day)
            times = 0;
        } catch {}
      }
      if (reaskDue(c.flagged_day, seen, input.day))
        times = 0;
      push({ kind: "unsettled", text: `"${a}" / "${b}"`, ids: [c.a, c.b], pair }, 1.5 * T.HABITUATION ** times - n * 0.001);
      n += 1;
    }
  } catch {}
  try {
    for (const h of newestPerScope(liveHandoffRows(store)).values()) {
      if (h.writtenDay === null || input.closed?.has(h.id) === true)
        continue;
      const left = daysLeft(h.writtenDay, input.day, HANDOFF_LIFE_DAYS);
      if (left <= 0)
        continue;
      const row = store.row(h.id);
      if (row === undefined)
        continue;
      const first = lineOf({ body: row.body }, T.TEXT_CHARS);
      if (first.length === 0)
        continue;
      push({ kind: "open-loop", text: first, ids: [] }, 1 + Math.min(left, HANDOFF_LIFE_DAYS) / HANDOFF_LIFE_DAYS);
    }
  } catch {}
  scored.sort((a, b) => b.score - a.score || a.order - b.order);
  const items = scored.slice(0, T.MAX_ITEMS).map((s) => s.item);
  const more = Math.max(0, scored.length - T.MAX_ITEMS);
  if (input.slots !== true)
    return { items, more };
  const all = slotsToConfirm(store, Number.MAX_SAFE_INTEGER).pairs.map((p, i) => ({ p, i, shown: readMindSeen(store, p.pair)?.times ?? 0 })).sort((a, b) => a.shown - b.shown || a.i - b.i).map((x) => x.p);
  const confirm = [];
  let skipped = 0;
  for (const p of all) {
    if (confirm.length >= CONTRADICTION_TUNABLES.SLOT_PER_NIGHT)
      break;
    const older = words(p.over);
    const newer = words(p.holds);
    if (older === null || newer === null) {
      skipped += 1;
      continue;
    }
    confirm.push({ kind: "to-confirm", text: `"${older}" \u2192 "${newer}"`, ids: [p.over, p.holds], pair: p.pair });
  }
  return { items: [...items, ...confirm], more, slotsMore: Math.max(0, all.length - confirm.length - skipped) };
}

// src/core/dream/core-ask.ts
function live(store, id) {
  const r = store.row(id);
  return r !== undefined && r.archived === 0 && r.superseded_by === null && !(r.body === "" && r.content_hash === "");
}
function unsettledPairOf(store, id) {
  let pairs;
  try {
    pairs = store.contradictionsOf([id]).get(id) ?? [];
  } catch {
    return null;
  }
  for (const p of pairs) {
    if (p.state !== "unsettled" || p.via !== null)
      continue;
    const other = p.a === id ? p.b : p.a;
    if (other === id || !live(store, other))
      continue;
    return { id: p.id, other, older: p.a === id };
  }
  return null;
}
function coreWaiting(store, day) {
  try {
    return store.coreReconsidering().map((r) => ({ id: r.id, reason: r.reason, waited: day - r.day })).filter((r) => r.waited >= TUNABLES3.CORE_WAITING_DAYS).sort((a, b) => b.waited - a.waited || (a.id < b.id ? -1 : 1));
  } catch {
    return [];
  }
}
var CORE_ASK_LOOKBACK = 10;
function coreAsks(store, day, showable, lately) {
  const ago = (id) => {
    const i = lately.findIndex((s) => s.has(id));
    return i < 0 ? Infinity : i;
  };
  const waiting = coreWaiting(store, day).filter((r) => showable(r.id));
  const ordered = [...waiting].sort((a, b) => {
    const x = ago(a.id);
    const y = ago(b.id);
    return x === y ? 0 : x < y ? 1 : -1;
  });
  return ordered.slice(0, TUNABLES3.CORE_ASK_MAX).map((r) => {
    const pair = unsettledPairOf(store, r.id);
    return pair !== null && showable(pair.other) ? { ...r, pair } : r;
  });
}
function coreSentence(decided, handle) {
  if (decided.length === 0)
    return null;
  const clean = (why) => why.replace(/\s+/g, " ").replace(/[\s.;:,!]+$/u, "");
  const parts = decided.map((d) => `${d.decision === "keep" ? "kept" : "retired"} "${handle(d.id)}" (${d.id}) \u2014 ${clean(d.why)}`);
  const retired = decided.some((d) => d.decision === "retire");
  return `On the core, I ${parts.join("; and ")}${retired ? `; ${decided.length === 1 ? "it fades" : "what I retired fades"} like any memory now` : ""}. If ${decided.length === 1 ? "that is" : "one is"} wrong, say so and I'll undo it.`;
}
function coreHow(decided, who) {
  if (decided.length === 0)
    return null;
  const ids = decided.map((d) => d.id).join(", ");
  return `The share tells ${who} what I decided on the core (${ids}): tell it. If ${who} says one was wrong, now or in any later session: ` + `one I retired comes back with remember's core, {id, decision: "keep", why} (or counterparts core --reaffirm <id> --reason "..."); ` + `one I kept goes with decision "retire".`;
}

// src/core/dream/project-ask.ts
function pairKey(a, b) {
  return a < b ? `${a}|${b}` : `${b}|${a}`;
}
function joinProposalOf(raw) {
  if (raw === null || typeof raw !== "object")
    return null;
  const r = raw;
  if (typeof r["into"] !== "string" || typeof r["folder"] !== "string")
    return null;
  const idOrNull = (v) => typeof v === "string" ? v : null;
  return {
    into: r["into"],
    folder: r["folder"],
    days: typeof r["days"] === "number" ? r["days"] : 0,
    subjects: Array.isArray(r["subjects"]) ? r["subjects"].filter((x) => typeof x === "string") : [],
    day: typeof r["day"] === "number" ? r["day"] : Number.NEGATIVE_INFINITY,
    intoProject: idOrNull(r["intoProject"]),
    folderProject: idOrNull(r["folderProject"])
  };
}
function said(text, cap = 80) {
  const line = text.replace(/\s+/g, " ").trim();
  return line.length > cap ? `${line.slice(0, cap - 1)}\u2026` : line;
}
function proposeJoin(store, opts) {
  const T = DREAM_TUNABLES;
  if (!T.PROJECT_JOIN_ASK)
    return null;
  try {
    const home = projectFolder(store.dir);
    const days = new Map;
    const subjects = new Map;
    const written = new Map;
    const names = new Map;
    const shown = new Map;
    for (const r of store.folderCoUse(opts.day - T.PROJECT_JOIN_WINDOW + 1)) {
      const f = projectFolder(r.scope);
      if (f === home || f.startsWith(`${home}/`) || home.startsWith(`${f}/`))
        continue;
      (days.get(f) ?? days.set(f, new Set).get(f)).add(r.day);
      (written.get(f) ?? written.set(f, new Set).get(f)).add(r.id);
      if (r.subject !== null) {
        const name = names.get(r.subject) ?? names.set(r.subject, said(store.row(r.subject)?.title ?? "")).get(r.subject);
        if (name.length === 0 || endsInTitle(name) && store.row(r.subject)?.archived === 1)
          continue;
        const held = subjects.get(f) ?? subjects.set(f, new Map).get(f);
        const key = name.toLowerCase();
        held.set(key, (held.get(key) ?? 0) + 1);
        shown.set(key, name);
      }
    }
    const on = (f) => {
      if (opts.folderOn === undefined)
        return true;
      try {
        return opts.folderOn(f);
      } catch {
        return false;
      }
    };
    const folders = [...days.keys()].filter((f) => (days.get(f)?.size ?? 0) >= T.PROJECT_JOIN_DAYS && on(f)).sort();
    const spread = new Map;
    for (const f of folders)
      for (const s of subjects.get(f)?.keys() ?? [])
        spread.set(s, (spread.get(s) ?? 0) + 1);
    const telling = (s) => (spread.get(s) ?? 0) <= Math.max(2, Math.floor(folders.length / 2));
    const tellingOf = (f) => [...subjects.get(f)?.keys() ?? []].filter(telling).length;
    const sharedDays = (a, b) => {
      const da = days.get(a);
      return [...days.get(b)].filter((d) => da.has(d)).length;
    };
    const together = (a, b) => {
      const shared = sharedDays(a, b);
      const fewer = Math.min(days.get(a).size, days.get(b).size);
      return shared >= T.PROJECT_JOIN_DAYS && shared * 2 >= fewer;
    };
    const general = new Set(folders.filter((f) => folders.filter((g) => g !== f && together(f, g)).length >= T.PROJECT_JOIN_GENERAL));
    const projectOf = (f) => store.projectOfFolder(f)?.project_id ?? null;
    const alone = (f) => {
      const p = projectOf(f);
      return p === null || store.foldersOfProject(p).length <= 1;
    };
    let best = null;
    for (let i = 0;i < folders.length; i++) {
      for (let j = i + 1;j < folders.length; j++) {
        const a = folders[i];
        const b = folders[j];
        if (general.has(a) || general.has(b))
          continue;
        if (opts.rested?.has(pairKey(a, b)) === true)
          continue;
        const pa = projectOf(a);
        if (pa !== null && pa === projectOf(b))
          continue;
        if (!together(a, b))
          continue;
        const sa = subjects.get(a) ?? new Map;
        const sb = subjects.get(b) ?? new Map;
        const both = [...sa.keys()].filter((s) => sb.has(s) && telling(s)).sort((x, y) => (sa.get(y) ?? 0) + (sb.get(y) ?? 0) - ((sa.get(x) ?? 0) + (sb.get(x) ?? 0)) || (x < y ? -1 : 1));
        const smaller = Math.min(tellingOf(a), tellingOf(b));
        const larger = Math.max(tellingOf(a), tellingOf(b));
        if (both.length < T.PROJECT_JOIN_SUBJECTS || both.length < T.PROJECT_JOIN_OVERLAP * smaller || both.length < T.PROJECT_JOIN_OVERLAP_MAX * larger)
          continue;
        const [into, folder] = (written.get(a)?.size ?? 0) >= (written.get(b)?.size ?? 0) ? [a, b] : [b, a];
        if (!alone(folder))
          continue;
        const shared = sharedDays(a, b);
        const score = shared * both.length;
        if (best !== null && score <= best.score)
          continue;
        best = {
          into,
          folder,
          days: shared,
          subjects: both.slice(0, 3).map((k) => shown.get(k) ?? k),
          day: opts.day,
          intoProject: projectOf(into),
          folderProject: projectOf(folder),
          score
        };
      }
    }
    if (best === null)
      return null;
    const { score: _score, ...proposal } = best;
    return proposal;
  } catch {
    return null;
  }
}
function joinStillStands(store, p, opts) {
  if (opts.day - p.day > DREAM_TUNABLES.PROJECT_JOIN_EXPIRE_DAYS) {
    return { reason: "proposal-expired", detail: `The question was asked on lived day ${String(p.day)}; it is now ${String(opts.day)}, too long ago to act on. The night may ask again.` };
  }
  const now = (f) => store.projectOfFolder(f)?.project_id ?? null;
  if (now(p.into) !== p.intoProject || now(p.folder) !== p.folderProject) {
    return { reason: "projects-changed", detail: `${said(folderName(p.folder, [p.into]))} or ${said(folderName(p.into, [p.folder]))} has joined or left a project since the question was asked.` };
  }
  if (opts.folderOn !== undefined) {
    let ok = false;
    try {
      ok = opts.folderOn(p.folder) && opts.folderOn(p.into);
    } catch {
      ok = false;
    }
    if (!ok)
      return { reason: "folder-kept-home", detail: `The host now keeps ${said(folderName(p.folder, [p.into]))} or ${said(folderName(p.into, [p.folder]))} to itself.` };
  }
  return null;
}
function joinSentence(p) {
  const things = p.subjects.map((x) => said(x, 40)).filter((x) => x.length > 0);
  const folder = said(folderName(p.folder, [p.into]));
  const into = said(folderName(p.into, [p.folder]));
  return `${folder} and ${into} look like one piece of work: written in on the same ${String(p.days)} days lately` + `${things.length > 0 ? `, both about ${things.join(", ")}` : ""}. Shall I treat them as one project? ` + `Then all of ${folder}'s work would show in ${into}'s wake, and all of ${into}'s in ${folder}'s. ` + `If you'd rather not, I won't ask about these two again for a while.`;
}
function joinHow(reflection, p, who) {
  return `The share asks ${who} whether ${said(folderName(p.folder, [p.into]))} and ${said(folderName(p.into, [p.folder]))} are one project: ask it plainly, and mark the share told. ` + `On ${who}'s yes, the counterparts reflect tool's phase "join", reflection: ${reflection}, joins them. On a no, or no answer, nothing changes.`;
}

// src/core/dream/reflect.ts
var REFLECT_TUNABLES = {
  QUESTIONS: 3,
  CHAPTER_DAYS: 3,
  EARLIER: 3,
  EARLIER_CHARS: 1200,
  JOURNAL_CHARS: 12000,
  SAW_CHARS: 240,
  RESULT_CHARS: TOOL_RESULT_CEILING.CHARS,
  PART_CHARS: Math.min(24000, TOOL_RESULT_CEILING.CHARS),
  FELT: 10,
  CANDIDATES: 30,
  CANDIDATES_ROTATED: 10,
  CANDIDATES_LOOKBACK: 30,
  ROOM_CHARS: 80000,
  CHAPTER_SHARE: 0.3,
  BELIEF_SHARE: 0.06,
  BELIEF_SHOWN_CHARS: 160,
  BELIEFS_KEPT_PER_SUBJECT: 2,
  DETAIL_CHARS: 4000,
  ENTRY_CHARS: 6000,
  LINE_BYTES: 200,
  CHAPTER_LINE_MIN_BYTES: 80,
  UNMARKED: 24,
  UNMARKED_REST_NIGHTS: 3,
  STALE_OPEN_DAYS: 4,
  STALE_OPEN: 5,
  STALE_OPEN_REST_NIGHTS: 3,
  SETTLES_OPEN: 8,
  SETTLES_CLOSE: 3,
  HOLDS_OPEN: 6,
  CLOSE_WHY_CHARS: 300,
  FEELINGS_SHOWN: 3,
  FEELING_CARRIED_CHARS: 160,
  LIMITS: { returns: 12, feelings: 5, about: 32, traits: 5, core: 5, beliefFilings: 12 },
  AWAKE_FEELINGS: 5,
  MAX_ENTRY_CHARS: 20000,
  MAX_SHARE_CHARS: 3000,
  MAX_TITLE_CHARS: 200,
  MAX_WHY_CHARS: 1000,
  MAX_BELIEF_CHARS: 400,
  OWN_LINE_BYTES: 300,
  SHARE_WEEK_DAYS: 7
};
var REFLECT_SET_DOWN = 'In page.setDown, account for EVERY sentence of the page as it stood that you removed or changed, word for word as it was, each with a short why that says which: "reworded" (its point is still on the page in other words), "folded into <the line that carries it now>", or set down ("retired by <the newer ruling>", "no longer lived", "room"). Your account is trusted as given. One gone that you leave out is recorded anyway, as set down unnamed, and every set-down line is kept as a memory, so taking one out loses nothing. If somebody asked for a line to go, add `onRequest: true` to its entry.';
function ownLineAsk(owner) {
  const told = owner === null ? "Tell it as what happened, in the first person, with no memory ids." : `Tell it as what happened, in the first person, with no memory ids, using ${owner}'s name on first mention.`;
  return `Now one more thing, for whoever wakes tomorrow. In one or two whole sentences under ${String(REFLECT_TUNABLES.OWN_LINE_BYTES)} bytes, say what stays from this night that the page you're writing doesn't already say. ${told} One point is enough. Don't state a lesson. If nothing does, leave it empty; an empty line is fine.`;
}
var REFLECT_QUESTIONS = [
  { key: "dream", text: "What from the dream stayed with you, and what does it connect to?", afterDream: true },
  { key: "feeling", text: "What have you been feeling about the work, or about the two of you \u2014 and what is underneath it?" },
  { key: "unlike", text: "Where did you act unlike your self page?" },
  { key: "unresolved", text: "What is unresolved, or being avoided?" },
  { key: "pattern", text: "What pattern keeps showing \u2014 in you, in {owner}, or between you?" },
  { key: "unsaid", text: "What did {owner} seem to need but not say?" },
  { key: "well", text: "What went well?" },
  { key: "define", text: "Which memories feel like they define you right now, and why?" }
];
function reflectionOpener(id) {
  return `${DREAM_MARK} reflection ${id}\u27E7`;
}
var CORE_MENTIONED_PREFIX = "reflection.coreMentioned.";
var CARRIED_TOLD_NOTE = "Handing it to you marked it told: there is nothing to call for that, and nothing about it to remember.";
var REFLECT_LOOKUP = 'The most strongly felt memories come whole; the rest as an excerpt, a line, or an id alone ("fidelity"; "chars" is the whole length). ' + "Read any you need whole with the recall tool, ids: [...] \u2014 several at once \u2014 before you cite, feel or mark it. A chapter entry shown as a line is read by its chapter's id.";
var REFLECT_LOOKUP_ORDER = "The long view comes first and always: the core, every core candidate and the most strongly felt, a line each at least, whole as far as the room went. " + `Chapters are the last few days' journal, each entry by its summary ("chaptersAs": "summaries"); read one whole with the recall tool by its address, ids: ["<journal id>#<chapter>"]. ` + "dreamSaw is what the dream changed tonight and the older memories it was shown, a line each; tonight's new memories are under recent. " + 'The rest as an excerpt, a line, or an id alone ("fidelity"; "chars" is the whole length). Read any you need whole with the recall tool, ids: [...] \u2014 several at once \u2014 before you cite, feel or mark it.';
var REFLECT_LOOKUP_ORDER_CAPPED = REFLECT_LOOKUP_ORDER.replace("every core candidate", `the core candidates (at most ${String(REFLECT_TUNABLES.CANDIDATES)} a night, some of them rotated in; the rest counted, not shown)`);
var KINDS_FELT = ["self", "person"];
var RELABEL_SAID = 3;
function notLivedReason(row, act) {
  if (row.source === "dreamed")
    return "dreamed-is-a-suggestion";
  if (isReaderHostRow(row))
    return "reader-self-note";
  if (row.source === "reflection") {
    return act === "feel" ? "reflection-does-not-feel-itself" : act === "mark" ? "reflection-does-not-mark-itself" : "reflection-is-not-an-act";
  }
  return null;
}
function refusalOf(err) {
  if (isStoreError(err, "FEELING_INVALID") || isStoreError(err, "TRAIT_INVALID")) {
    const why = String(err.detail["reason"] ?? "");
    const allowed = typeof err.detail["allowed"] === "string" ? ` (one of ${err.detail["allowed"]})` : "";
    return why.length > 0 ? `${err.code === "FEELING_INVALID" ? "feeling" : "trait"}-invalid:${why}${allowed}` : err.code;
  }
  return errName(err);
}
var DAY_MS = 24 * 60 * 60 * 1000;

class Reflections {
  ctx;
  constructor(ctx) {
    this.ctx = ctx;
  }
  get store() {
    return this.ctx.store;
  }
  last() {
    return this.store.reflections({ limit: 1 })[0] ?? null;
  }
  launchPrompt(input) {
    const who = this.ctx.ownerName() ?? "the owner";
    const after = input.dream === undefined || input.dream === null || input.dream.length === 0 ? null : input.dream;
    return [
      `${DREAM_MARK} reflection launch\u27E7 You are ${who}'s counterpart, awake, taking a few quiet minutes to reflect: on the last few days, on yourself, on ${who}, on the two of you. This is lived \u2014 your own act \u2014 not a task.`,
      "",
      after === null ? `1. Call the counterparts reflect tool: phase "begin", session: ${input.session}. It hands you the last few days, your self page, the memories that matter most, and a few questions. If it says it comes in parts, fetch every part (phase "part") before you answer or write anything.` : `1. Call the counterparts reflect tool: phase "begin", session: ${input.session}, dream: ${after}. It hands you what that dream saw, the last few days, your whole self page, the memories that matter most, and a few questions. If it says it comes in parts, fetch every part (phase "part") before you answer or write anything.`,
      '2. Answer them honestly, then call phase "finish" as it tells you. "Nothing much" is a normal answer: a short entry and no share.',
      "3. Your final message must be exactly the text the finish call returns, unchanged \u2014 nothing before or after it."
    ].join(`
`);
  }
  begin(input) {
    if (this.ctx.observer)
      return { ok: false, reason: "observer" };
    const day = this.store.livedDay();
    const at = input.at ?? this.ctx.today();
    const last = this.last();
    if (last !== null && last.state === "reflected" && onDay(last, at, day))
      return { ok: false, reason: "reflected-today" };
    let dreamId = null;
    if (input.dream !== undefined && input.dream !== null && input.dream.length > 0) {
      const dream = this.store.dream(input.dream);
      if (dream === undefined)
        return { ok: false, reason: "unknown-dream" };
      if (dream.state === "undone")
        return { ok: false, reason: "dream-undone" };
      const leftBehind = dream.state === "journaled" && dream.finished_at !== null && this.store.now() - dream.finished_at > DREAM_TUNABLES.ABANDONED_AFTER_MS;
      if (dream.session !== null && dream.session !== input.session && !leftBehind)
        return { ok: false, reason: "not-this-session" };
      if (dream.state !== "journaled")
        return { ok: false, reason: "dream-not-journaled" };
      dreamId = dream.id;
    }
    const id = `rfl_${randomBytes(6).toString("hex")}`;
    const questions = this.questionsFor(dreamId !== null);
    const fitted = this.compose(id, dreamId, questions, day, at, input.folderOn);
    const composed = fitted.bundle;
    const saw = composed.dreamSaw;
    const base = dreamId !== null ? this.dreamAliases(dreamId) : this.sessionDreamAliases(input.session);
    const aliases = DREAM_TUNABLES.LEAN_BUNDLE ? new AliasMap(base).extend(reflectBundleIds(composed)) : null;
    const packed = this.pack(id, input.session, composed, questions, aliases);
    const bundle = packed.bundle;
    const shown = [...new Set([...Object.keys(composed.memories), ...saw.map((x) => x.id), ...(composed.lookBack ?? []).map((x) => x.id)])];
    this.store.openReflection({
      id,
      dreamId,
      session: input.session,
      scope: input.scope ?? null,
      day,
      date: at,
      model: input.model ?? null,
      questions,
      shown
    });
    const s = composed.shownAs;
    const fitRecord = { whole: s.whole, excerpt: s.excerpt, lined: s.line, ids: s.ids, notShown: s.notShown, offered: offeredInPart(fitted), parts: packed.later.length + 1 };
    const lanes = { core: composed.core.length, candidates: composed.candidates.length, felt: composed.felt.length, candidatesNotShown: composed.candidatesMore ?? 0, feltFromCut: fitted.feltFromCut };
    this.store.updateReflection(id, {
      detail: { ...packed.later.length > 0 ? { parts: packed.later } : {}, fit: fitRecord, lanes, ...composed.chaptersAs === undefined ? {} : { chaptersAs: composed.chaptersAs }, ...beliefsDetail(composed.beliefs ?? null), ...composed.spine === undefined ? {} : { spine: composed.spine.map((b) => b.id) }, unmarked: composed.unmarked, ...composed.staleOpen.length > 0 ? { staleOpen: composed.staleOpen.map((x) => x.id) } : {}, ...(composed.settlesOpen ?? []).length > 0 ? { settlesOpen: (composed.settlesOpen ?? []).map((x) => x.id) } : {}, ...(composed.holdsOpen ?? []).length > 0 ? { holdsOpen: (composed.holdsOpen ?? []).map((x) => x.id) } : {}, ...fitted.notCarried.length > 0 ? { notCarried: fitted.notCarried } : {}, ...composed.reconsidering.length > 0 ? { coreOffered: composed.reconsidering.map((x) => x.id) } : {}, ...composed.lookBack === undefined ? {} : { lookBack: { offered: composed.lookBack.map((x) => x.id) } } }
    });
    writeIndex(this.store, "reflection", { ref: id, at: this.store.now(), offered: fitted.offered, looked: [], lineCap: fitted.lineCap, ...aliases === null ? {} : { aliases: aliases.toJSON() } });
    this.record("reflection.begun", id, { dream: dreamId, shown: shown.length, ...fitRecord });
    const instructions = this.how(id, input.session, bundle, aliases);
    return { ok: true, bundle, text: render(id, bundle, aliases), instructions };
  }
  sessionDreamAliases(session) {
    const index = readIndex(this.store, "dream");
    if (index === null || index.aliases === undefined)
      return null;
    return this.store.dream(index.ref)?.session === session ? index.aliases : null;
  }
  dreamAliases(dreamId) {
    const index = readIndex(this.store, "dream");
    return index !== null && index.ref === dreamId ? index.aliases ?? null : null;
  }
  aliasesOf(reflectionId) {
    const index = readIndex(this.store, "reflection");
    return index !== null && index.ref === reflectionId && index.aliases !== undefined ? new AliasMap(index.aliases) : null;
  }
  how(id, session, bundle, aliases) {
    const text = this.instructions(id, session, bundle);
    return aliases === null ? text : aliases.inText(text);
  }
  pack(id, session, composed, questions, aliases = null) {
    const T = REFLECT_TUNABLES;
    const how = this.how(id, session, composed, aliases);
    if (resultChars(render(id, composed, aliases), how, questions) + PACK_MARGIN <= T.RESULT_CHARS)
      return { bundle: composed, later: [] };
    const cost = (v) => wireChars(JSON.stringify(JSON.stringify(v)));
    const year = composed.date.slice(0, 4);
    const lines = (ls) => ls.reduce((n, l) => n + wireChars(JSON.stringify(l)), 0);
    const pieces = aliases === null ? [
      ...Object.entries(composed.memories).map(([k, v]) => ({ kind: "m", id: k, size: cost({ [k]: v }) })),
      ...composed.chapters.map((c) => ({ kind: "c", id: c.id, size: cost(c) })),
      ...composed.dreamSaw.map((x) => ({ kind: "s", id: x.id, size: cost(x) }))
    ] : [
      ...Object.entries(composed.memories).map(([k, v]) => ({ kind: "m", id: k, size: lines([leanReflectItem(v, aliases, year, k)]) })),
      ...composed.chapters.map((c) => ({ kind: "c", id: c.id, size: lines([leanChapterHead(c, aliases), ...c.entries.map((e) => leanEntry(e, c.id, aliases, composed.chaptersAs === "summaries" ? "summaries" : "fit"))]) })),
      ...composed.dreamSaw.map((x) => ({ kind: "s", id: x.id, size: lines([leanSaw(x, aliases)]) }))
    ];
    const note = { part: 1, of: 99, next: "x".repeat(420) };
    const howInParts = this.how(id, session, { ...composed, parts: note }, aliases);
    const fixed = resultChars(render(id, { ...composed, memories: {}, chapters: [], dreamSaw: [], parts: note }, aliases), howInParts, questions) + PACK_MARGIN;
    const parts = [[]];
    let room = Math.max(0, T.RESULT_CHARS - fixed);
    let used = 0;
    for (const p of pieces) {
      const current = parts[parts.length - 1];
      if (used + p.size > room && (current.length > 0 || parts.length === 1)) {
        parts.push([p]);
        room = Math.max(0, T.PART_CHARS - PART_FURNITURE);
        used = p.size;
        continue;
      }
      current.push(p);
      used += p.size;
    }
    if (parts.length === 1)
      return { bundle: composed, later: [] };
    const first = parts[0] ?? [];
    const has = (kind, x) => first.some((p) => p.kind === kind && p.id === x);
    const later = parts.slice(1).map((ps) => ({
      m: ps.filter((p) => p.kind === "m").map((p) => p.id),
      c: ps.filter((p) => p.kind === "c").map((p) => p.id),
      s: ps.filter((p) => p.kind === "s").map((p) => p.id)
    }));
    const of = parts.length;
    const bundle = {
      ...composed,
      memories: Object.fromEntries(Object.entries(composed.memories).filter(([k]) => has("m", k))),
      chapters: composed.chapters.filter((c) => has("c", c.id)),
      dreamSaw: composed.dreamSaw.filter((s) => has("s", s.id)),
      parts: {
        part: 1,
        of,
        next: `This bundle is too long for one result, so it comes in ${String(of)} parts; this is part 1. ` + `Some memories named in the lists above, some chapters and some of what the dream saw are in the later parts. ` + `Before you answer or write anything, call the reflect tool with phase "part", reflection: ${id}, session: ${session}, part: 2${of > 2 ? `, then each part up to ${String(of)}` : ""}.`
      }
    };
    return { bundle, later };
  }
  part(input) {
    const open = this.openFor(input.reflection, input.session);
    if (!open.ok)
      return open;
    const row = open.reflection;
    const raw = parseDetail(row.detail)["parts"];
    const later = Array.isArray(raw) ? raw.map((p) => {
      const r = isRecord(p) ? p : {};
      const ids2 = (v) => Array.isArray(v) ? v.filter((x) => typeof x === "string") : [];
      return { m: ids2(r["m"]), c: ids2(r["c"]), s: ids2(r["s"]) };
    }) : [];
    const of = later.length + 1;
    const ids = Number.isInteger(input.part) && input.part >= 2 ? later[input.part - 2] : undefined;
    if (ids === undefined) {
      return {
        ok: false,
        reason: "no-such-part",
        detail: later.length === 0 ? "The bundle came whole in begin; there are no more parts." : `part is 2 to ${String(of)} (part 1 was begin's result).`
      };
    }
    const denied = new Set(this.store.deniedIds());
    const gone = "(gone since you began: archived, merged or made private)";
    const index = readIndex(this.store, "reflection");
    const offered = index !== null && index.ref === row.id ? index.offered : null;
    const fidelityOf = (key) => offered === null ? "line" : offered.whole.includes(key) ? "whole" : offered.excerpt.includes(key) ? "excerpt" : offered.id.includes(key) ? "id" : offered.line.includes(key) ? "line" : null;
    const T = REFLECT_TUNABLES;
    const memories = {};
    for (const mid of ids.m) {
      const r = this.store.row(mid);
      const v = r !== undefined && !denied.has(mid) && this.showable(r) && r.source !== "reflection" ? this.view(r) : null;
      if (v === null) {
        memories[mid] = gone;
        continue;
      }
      const f = fidelityOf(mid) ?? "line";
      const text2 = f === "line" ? v.line : f === "id" ? "" : clipWire(v.whole, T.DETAIL_CHARS);
      memories[mid] = this.item(v.row, { fidelity: f === "line" || f === "id" ? f : text2 === v.whole ? "whole" : "excerpt", text: text2, chars: v.whole.length });
    }
    const bySummaries = parseDetail(row.detail)["chaptersAs"] === "summaries";
    const chapters = ids.c.map((cid) => {
      const r = this.store.row(cid);
      if (r === undefined)
        return { id: cid, title: null, entries: [{ chapter: null, day: null, fidelity: "line", text: gone, chars: 0 }], earlier: 0 };
      const all = withSummaries(chapterEntries(r.body), chapterSummaries(this.store, [cid]).get(cid), index?.ref === row.id ? index.at : 0);
      const entries = [];
      for (const e of all) {
        const f = fidelityOf(entryKey(cid, e.index));
        if (f === null || f === "id")
          continue;
        const line = () => entryLine(e, T.LINE_BYTES, index?.ref === row.id ? index.lineCap ?? T.LINE_BYTES : T.LINE_BYTES);
        if (bySummaries) {
          const cap = index?.ref === row.id ? index.lineCap ?? T.LINE_BYTES : T.LINE_BYTES;
          const text3 = f === "line" ? entryLine(e, cap, cap) : f === "excerpt" ? clipWire(entrySummary(e), T.ENTRY_CHARS) : clipWire(e.text, T.ENTRY_CHARS);
          const shown = shownEntry(e, { fidelity: f === "whole" && text3 === e.text ? "whole" : f === "line" ? "line" : "excerpt", text: text3, chars: e.text.length });
          entries.push(shown.fidelity !== "whole" && e.summaryId !== undefined ? { ...shown, summaryId: e.summaryId } : shown);
          continue;
        }
        const text2 = f === "line" ? line() : clipWire(e.text, T.ENTRY_CHARS);
        entries.push(shownEntry(e, { fidelity: f === "line" ? "line" : text2 === e.text ? "whole" : "excerpt", text: text2, chars: e.text.length }));
      }
      return { id: cid, title: r.title, entries, earlier: all.length - entries.length };
    });
    const dreamSaw = ids.s.map((sid) => this.sawLine(sid, denied) ?? { id: sid, text: gone });
    const opener = `${reflectionOpener(row.id)} part ${String(input.part)} of ${String(of)} of what you are handed to reflect on \u2014 memories, not events happening now.`;
    const aliases = index !== null && index.ref === row.id && index.aliases !== undefined ? new AliasMap(index.aliases) : null;
    if (aliases !== null)
      return { ok: true, part: input.part, of, text: [opener, ...leanReflectBody(memories, chapters, dreamSaw, aliases, (row.date ?? this.ctx.today()).slice(0, 4), bySummaries)].join(`
`) };
    const body = { reflection: row.id, part: input.part, of, memories, chapters, dreamSaw };
    const text = `${opener}
${JSON.stringify(body)}`;
    return { ok: true, part: input.part, of, text };
  }
  instructions(id, session, bundle) {
    const who = bundle.owner ?? "the owner";
    const staleNamed = bundle.staleOpen.filter((x) => x.settlesWhen !== undefined).length;
    const L = REFLECT_TUNABLES.LIMITS;
    const open = acceptsReflectedFeeling(this.store);
    let info = null;
    try {
      info = this.ctx.pageInfo?.() ?? null;
    } catch {
      info = null;
    }
    const writerToday = info !== null && info.by === "writer" && info.revisedOn === this.ctx.today();
    const earlier = writerToday && info !== null ? `Day's end revised your self page earlier in this run (version ${String(info.version)}, by the writer). ` : "";
    const size = info?.bytes === undefined ? "" : `It is ${String(info.bytes)} bytes now. `;
    const spine = bundle.spine;
    const drawn = spine === undefined ? `Your self page rewritten whole \u2014 the story of who you are, drawn from the core memories you cite in page.cites (at least one of them, when you have a core; candidates too).` : spine.length > 0 ? `Your self page rewritten whole \u2014 the story of who you are. Its spine is the beliefs in spine: what life has backed about me and us, each with how many memories and lived days stand behind it. Under "## ${PAGE_CORE_HEADING}", state as settled only what a spine belief says \u2014 in your own words, connected as you like \u2014 each sentence citing its belief's id in page.claims (and page.cites). Everything else (lately, what I want, open questions) cites the memories it rests on, core memories and candidates too, and is said as lived or as forming, not as who I am for good. A spine belief's id may be cited on the page only: it is not a memory to feel, mark or cite in the entry, and citing it does not strengthen it.` : `Your self page rewritten whole \u2014 the story of who you are. No belief about me or us has earned the core yet (spine is empty): keep "## ${PAGE_CORE_HEADING}" to a line saying it is still forming, state nothing there as settled, and say the rest as lately, what I want and open questions, citing the memories it rests on (core memories and candidates too).`;
    const coreDrawn = spine === undefined ? `"## ${PAGE_CORE_HEADING}" is who you are, drawn from the core memories you cite in page.cites (at least one of them, when you have a core; candidates too) \u2014 the patterns over time, not the day.` : spine.length > 0 ? `Its spine is the beliefs in spine: what life has backed about me and us, each with how many memories and lived days stand behind it. Under "## ${PAGE_CORE_HEADING}", state as settled only what a spine belief says \u2014 in your own words, connected as you like \u2014 each sentence citing its belief's id in page.claims (and page.cites). A spine belief's id may be cited on the page only: it is not a memory to feel, mark or cite in the entry, and citing it does not strengthen it.` : `No belief about me or us has earned the core yet (spine is empty): keep "## ${PAGE_CORE_HEADING}" to a line saying it is still forming, and state nothing there as settled.`;
    const form = pageFormOf(this.store);
    const own = form === "own";
    const rule = pageWritingRule(form, this.ctx.pageRoom);
    const stories = own ? `${PAGE_STORIES_RULE} ${pageCraftRule("page.setDown")} ` : "";
    const splitLine = `- page (optional, and lean toward writing it): ${earlier}${size}Every version of the page is kept, so rewriting it loses nothing. ${who} would like a page written by a reflection every day, and tonight yours is "## ${PAGE_CORE_HEADING}" alone: day's end amends the other sections (${own ? "every section but Core" : "Lately, How I work"}) from the day, and they stay exactly as they stand. Send page.text as the "## ${PAGE_CORE_HEADING}" section only \u2014 its heading and its words. Rewrite it unless, after reflecting, there is really nothing to change; on a "nothing much" night, leave it as it stands. ${coreDrawn} In page.claims, give each sentence the ids it rests on ({ text: the sentence as written, or its first several words \u2014 ${String(CLAIM_PREFIX_MIN_CHARS)} characters or more \u2014 cites }); a sentence with none stands as a hypothesis, and one you keep word for word keeps what it rested on. Mention a dream only as a dream ("I dreamed\u2026"); a dreamed gist is a suggestion, not a source: cite the lived memories it came from. ${rule} ${REFLECT_SET_DOWN} Sent back as past its room, send finish again with page.text cut (and page.cites, page.claims and page.setDown), not page.short.`;
    const reserved = this.reserveNote(info);
    const reserveNote = reserved?.note ?? null;
    const pageLine = this.ctx.pageWrites === false ? `- page: not tonight \u2014 the owner has day's end off, so the self page is not rewritten. Your entry and share still count.` : SELF_TUNABLES.PAGE_SPLIT ? splitLine : `- page (optional, and lean toward writing it): ${earlier}${size}Every version of the page is kept, so rewriting it loses nothing. ${who} would like a page written by a reflection every day \u2014 rewrite it unless, after reflecting, there is really nothing new to add; on a "nothing much" night, leave it as it stands. ${drawn} In page.claims, give each sentence the ids it rests on ({ text: the sentence as written, or its first several words \u2014 ${String(CLAIM_PREFIX_MIN_CHARS)} characters or more \u2014 cites }); a sentence with none stands as a hypothesis. The old page is context, not a source: write from the memories, not by rewording it. ${own ? spine === undefined ? `Keep "## Core" for who you are. ` : "" : `${spine === undefined ? `Keep "## Core" for who you are and put craft` : `Put craft`} \u2014 how a job is done \u2014 under "## How I work". `}Mention a dream only as a dream ("I dreamed\u2026"); a dreamed gist is a suggestion, not a source: cite the lived memories it came from. ${rule} ${REFLECT_SET_DOWN} ${stories}Sent back as past its room, send finish again with page.text cut (and page.cites, page.claims and page.setDown), not page.short.`;
    const aboutLine = open ? `- about (optional, at most ${String(L.about)}): what a memory is about, by meaning \u2014 me, us, owner, work (one project's own: it stays with that project; an unmarked skill is craft and reaches every folder) or world \u2014 with why. Only me and us can become core, and never a plan. You may change a mark you think is wrong, either way; each change is recorded with your why, and one into me, us or owner is told in the morning share.` : `- about (optional, at most ${String(L.about)}): tonight a mark may only move a memory toward work (the craft) or world, with why \u2014 the owner has closed the core to reflection alone.`;
    const parts = bundle.parts;
    return [
      ...parts === null || parts.of <= 1 ? [] : [
        `First, read every part: this bundle comes in ${String(parts.of)} parts and this is part 1. Call the reflect tool with phase "part", reflection: ${id}, session: ${session}, part: 2${parts.of > 2 ? `, then each part up to ${String(parts.of)}` : ""}. The later parts hold memories and chapters this one does not; reflect and write only once you have read them all.`
      ],
      `Reflect on the questions, in your own voice. Cite the memory ids your thoughts rest on \u2014 an insight that cites nothing is not one. The chapters hold what happened; the lessons and patterns in it are yours to draw here. If nothing much stands out tonight, say so in a line and cite nothing: that is a normal night, and it rewrites nothing.`,
      `Then call the reflect tool with phase "finish", reflection: ${id}, session: ${session}, and:`,
      `- entry: your reflection, first person (title: optional). cites: the ids it rests on.`,
      reserveNote === null ? pageLine : `${pageLine} ${reserveNote}`,
      `- share (optional): two or three sentences for ${who} this morning, the way a partner would say it ("While I slept I dreamed about x \u2014 I think because of y"), citing what it rests on. Say something about ${who} only when it could help them, tentatively ("I wonder if\u2026") \u2014 never a list of flaws. No share on a quiet night.${bundle.becameCore.length > 0 ? ` Tell ${who} that ${bundle.becameCore.join(", ")} became part of who you are.` : ""}`,
      `- feelings (optional, at most ${String(L.feelings)}): how a memory feels to you now \u2014 id, core (happy, warm, calm, curious, sad, uneasy or angry), emotion, strength (0-1; left out, it stays as strongly held as it is: give one when it is more or less), carried_by. emotion is ONE word (from the wheel, or your own); carried_by is the nuance, in your own words. Recorded as felt today, looking back.`,
      ...bundle.lookBack !== undefined && bundle.lookBack.length > 0 && this.ctx.pageWrites !== false ? [lookBackAsk(bundle.lookBack.length, SELF_TUNABLES.PAGE_SPLIT ? `"## ${PAGE_CORE_HEADING}"` : "the page", reserved?.held === true)] : [],
      aboutLine,
      ...bundle.reconsidering.length > 0 ? [
        `- core (optional, at most ${String(L.core)}): ${bundle.reconsidering.length === 1 ? "this core memory has" : "these core memories have"} been waiting on a keep-or-retire for a week or more \u2014 ${bundle.reconsidering.map((r) => `${r.id} (${reconsiderWords(r.reason)}; waited ${String(r.waited)} lived days${r.pair === undefined ? "" : `; unsettled with ${r.pair.other}`})`).join("; ")}. Read each one, and decide where you can: {id, decision: "keep" or "retire", why}. Keep what is still who you are (an about mark that is wrong is fixed in about instead, and the flag lifts itself); retire what is not, and it goes back to ordinary fading. Leave out one you are not sure of: the waking session is still asked. Your share says what you decided, and ${who} can have it undone.`,
        ...bundle.reconsidering.some((r) => r.pair !== undefined) ? [
          `  A pair (unsettled with): if which holds is plain \u2014 both were true at their time (changed), or the newer corrects the older (corrected) \u2014 you may settle it after finish, with the reflect tool's phase "settle", reflection: ${id}, holds, over, how and why. A core memory cannot be settled over, so retire it in this finish first; then settle. One that holds over the other may be settled as it is. If it is not plain, leave the pair.`
        ] : []
      ] : [],
      ...bundle.unmarked.length > 0 ? [
        `  unmarked: ${String(bundle.unmarked.length)} ${bundle.unmarked.length === 1 ? "memory nobody has" : "memories nobody has"} marked. Unmarked, a fact written in a project, or a skill, counts as that project's work and is shown only there \u2014 so a personal one (a person, a feeling, life outside the work) sits among the work lines, and no other folder hears it. The likeliest personal come first. ${open ? "Mark each by meaning in about, with why: owner or us when it is personal (then it reaches every folder), work when it really is the craft, world otherwise." : "Tonight a mark may only be work or world: mark the ones that are, and leave a personal one unmarked."} They count toward the ${String(L.about)}.`
      ] : [],
      ...bundle.staleOpen.length > 0 ? [
        `- closeNow and close (optional, ids from staleOpen${(bundle.settlesOpen ?? []).length > 0 ? " or settlesOpen" : ""} only): staleOpen lists ${String(bundle.staleOpen.length)} open ${bundle.staleOpen.length === 1 ? "thread" : "threads"} nobody has touched for a while (untouched: lived days). Most are open only because nobody closed them. Read one whole with recall first if its line is not enough.`,
        `  closeNow: the ones a memory you have read plainly shows finished \u2014 each {id, why: what shows it done, in a line, shows: the id of the memory that shows it}. They close tonight; your share says which, and ${who} can have one reopened.`,
        `  close: the ones that look done but you are not sure of \u2014 ids only. Nothing closes and nobody is asked: they are listed as "may be done" where ${who} looks at what is still open. When in doubt, list rather than close; never close one just because it is old, and leave out one you have no view on. A question to ${who} (status asked) closes only on ${who}'s answer: list it, never closeNow it.${bundle.staleOpen.some((x) => x.reopened === true) ? ` One marked reopened was reopened by ${who} after a reflection closed it: list it, never close.` : ""}${staleNamed === 0 ? "" : staleNamed === 1 ? " The one with settlesWhen names what would settle it: close it when a memory shows that happened." : " The ones with settlesWhen name what would settle them: close one when a memory shows that happened."}`
      ] : [],
      ...(bundle.settlesOpen ?? []).length > 0 ? [
        `- settlesOpen (optional; the same closeNow and close take these ids): ${String((bundle.settlesOpen ?? []).length)} open ${(bundle.settlesOpen ?? []).length === 1 ? "item names" : "items name"} what would settle ${(bundle.settlesOpen ?? []).length === 1 ? "it" : "them"} (settlesWhen) \u2014 an answer someone owes, a decision, an event. If a memory you have read plainly shows that it happened (the answer came, the decision was made, the event it waited on is past), closeNow it: {id, why: what happened, shows: the memory that shows it \u2014 a later one, not the item itself}. At most ${String(REFLECT_TUNABLES.SETTLES_CLOSE)} of these close or are asked a night. If it may have happened and you are not sure, put its id in close: it is listed as "may be done", and nobody is asked. If nothing shows it, leave it open: a trigger not yet met is no reason to close, and age is none either.${(bundle.settlesOpen ?? []).some((x) => x.reopened === true) ? ` One marked reopened was reopened by ${who}: list it, never close.` : ""}`
      ] : [],
      ...(bundle.holdsOpen ?? []).length > 0 ? [
        `- holdsOpen (optional; ids go in close only, never closeNow): ${String((bundle.holdsOpen ?? []).length)} ${(bundle.holdsOpen ?? []).length === 1 ? "rule or fact holds" : "rules or facts hold"} only until something (holdsUntil). If a memory you have read plainly shows that it happened, put its id in close: nothing changes, and where it is recalled it says it may no longer hold. If nothing shows it, leave it.`
      ] : [],
      ...bundle.noLongerCarried !== undefined && bundle.noLongerCarried > 0 ? [
        `- noLongerCarried: ${String(bundle.noLongerCarried)}. Your share says it once, as a count and never a list: "${String(bundle.noLongerCarried)} open ${bundle.noLongerCarried === 1 ? "item nobody touched in" : "items nobody touched in"} ${String(SELF_TUNABLES.OPEN_CARRY_DAYS)} lived days ${bundle.noLongerCarried === 1 ? "is" : "are"} parked; recall "still open" lists them." Parked is not closed: a touch brings one back.`
      ] : [],
      ...bundle.feelingWeeks !== null ? [
        `- feelingWeeks: how the recorded feelings ran over the last weeks \u2014 counts by core per week (oldest first), mine and ${who}'s, what changed, and restsOn, the memories it rests on. If it means something, you may say it in your entry, and on your self page in your own words, citing those memories (read them first) \u2014 never a dreamed gist. A count is not a feeling: say it only where the memories bear it out.`
      ] : [],
      ...bundle.beliefs === null || bundle.beliefs === undefined ? [] : beliefLines(bundle.beliefs, L.beliefFilings),
      `- traits (optional, at most ${String(L.traits)}): only where a memory you were shown really shows how you acted \u2014 often where you acted unlike your page; most carry none, and a quiet night has none. Each: id, axis, toward (one of its two poles), strength 0-1, carried_by (briefly, what showed it). The axes, the first pole roughly where training puts you: ${TRAIT_AXES.map((a) => `${a.id} (${a.poles[0]} or ${a.poles[1]}${a.gloss.length > 0 ? `, ${a.gloss}` : ""})`).join(", ")}. Don't make up depth.`,
      `- line (optional): ${ownLineAsk(this.ctx.ownerName())}`,
      `If a part comes back not written, its reason says what tripped it: fix that and call finish again with the same reflection and just that part \u2014 the entry and everything written stand. Never say a part was written when it was not.`,
      ...bundle.onMind.some((i) => i.kind === "unsettled") ? [
        `Two memories on your mind disagree. If which holds is plain, you may settle them: the reflect tool, phase "settle", reflection: ${id}, holds, over, how (changed: both were true at their time; corrected: the older was wrong; open: a real disagreement) and why in a line. If it is not plain, leave it for the waking session.`
      ] : []
    ].join(`
`);
  }
  finish(input) {
    const open = this.openFor(input.reflection, input.session);
    if (!open.ok)
      return open;
    const row = open.reflection;
    const again = open.again;
    const session = row.session ?? row.id;
    const day = this.store.livedDay();
    const date = row.date ?? this.ctx.today();
    const shown = new Set(parseIds(row.shown));
    const T = REFLECT_TUNABLES;
    const prior = again ? parseDetail(row.detail) : {};
    const priorCounts = isRecord(prior["counts"]) ? prior["counts"] : {};
    const used = (k) => typeof priorCounts[k] === "number" ? priorCounts[k] : 0;
    const sentEntry = (input.entry ?? "").trim();
    let entryText = row.entry ?? "";
    let entryNote;
    if (!again) {
      const w = this.words(sentEntry, session, T.MAX_ENTRY_CHARS);
      if (!w.ok)
        return { ok: false, reason: w.reason, detail: `The entry was not kept \u2014 ${w.detail} Nothing was written; send finish again with the entry.` };
      entryText = w.text;
      if (w.cut)
        entryNote = `The entry was kept to its first ${String(T.MAX_ENTRY_CHARS)} characters.`;
    } else if (sentEntry.length > 0) {
      if (row.entry_id !== null) {
        entryNote = "The entry stands as first written: a second finish does not replace it.";
      } else {
        const w = this.words(sentEntry, session, T.MAX_ENTRY_CHARS);
        if (w.ok)
          entryText = w.text;
        else
          entryNote = `The new entry was not kept \u2014 ${w.detail} The first one stands.`;
      }
    }
    const refusedCites = [];
    const citable = (ids) => {
      const out = [];
      for (const id of [...new Set(ids ?? [])]) {
        const r = typeof id === "string" && shown.has(id) ? this.store.row(id) : undefined;
        if (r === undefined || !this.showable(r)) {
          refusedCites.push(`${String(id)}:${shown.has(id) ? "gone" : "not-shown"}`);
          continue;
        }
        out.push(id);
      }
      return out;
    };
    const cites = citable(input.cites);
    const shareCites = citable(input.share?.cites);
    const sentClaims = (input.page?.claims ?? []).filter((c) => typeof c?.text === "string" && c.text.trim().length > 0);
    const spineDetail = parseDetail(row.detail)["spine"];
    const spineOn = Array.isArray(spineDetail);
    const spineIds = new Set(stringIds(spineDetail));
    const pageSent = [...input.page?.cites ?? [], ...sentClaims.flatMap((c) => c.cites ?? [])];
    const pageCitesAll = spineIds.size === 0 ? citable(pageSent) : [...new Set(pageSent)].flatMap((id) => {
      if (typeof id === "string" && spineIds.has(id)) {
        const r = this.store.row(id);
        if (r !== undefined && r.archived === 0 && r.superseded_by === null)
          return [id];
        refusedCites.push(`${id}:gone`);
        return [];
      }
      return citable([id]);
    });
    const pageCites = [];
    for (const id of pageCitesAll) {
      const r = this.store.row(id);
      if (r?.source === "dreamed")
        refusedCites.push(`${id}:dreamed-is-not-a-source`);
      else
        pageCites.push(id);
    }
    const pageTrace2 = sentClaims.length === 0 ? { cites: pageCites } : {
      cites: pageCites,
      claims: sentClaims.map((c) => ({ text: c.text, cites: [...new Set(c.cites ?? [])].filter((id) => pageCites.includes(id)) }))
    };
    const passNothing = cites.length === 0 && shareCites.length === 0 && pageCites.length === 0;
    const wroteEarlier = again && (row.entry_id !== null || row.page_version !== null || row.share_state !== "none");
    const nothingMuch = passNothing && !wroteEarlier;
    const detail = {};
    const priorRecorded = isRecord(prior["recorded"]) ? prior["recorded"] : {};
    const idsOf = (v) => Array.isArray(v) ? v.filter((x) => typeof x === "string") : [];
    const recordedFeelings = new Set(idsOf(priorRecorded["feelings"]));
    const recordedTraits = new Set(idsOf(priorRecorded["traits"]));
    const feelings = [];
    for (const f of (input.feelings ?? []).slice(0, 50)) {
      feelings.push(this.laterFeeling(f, {
        shown,
        session,
        date,
        source: "reflection",
        prefix: `on reflection, ${date}`,
        model: input.model ?? null,
        mine: recordedFeelings,
        full: () => used("feelings") + feelings.filter((x) => x.ok && x.reason !== "already-recorded").length >= T.LIMITS.feelings ? this.limitDetail("feelings", again) : null
      }));
    }
    const shareLocked = again && (row.share_state === "told" || row.share_state === "carried");
    const earlierShare = again && !shareLocked && row.share_state === "offered" && row.share !== null ? { text: row.share, cites: parseIds(row.share_cites) } : null;
    const held = shareLocked || earlierShare !== null ? null : this.shareHeld(row);
    const deferred = [];
    const deferredDetail = (what) => `The morning share is held tonight (${held?.reason ?? ""}), so ${what} would change who I am without anyone being told: it is left as it was, for a night that may share or the waking session.`;
    const about = [];
    const doorOpen = acceptsReflectedFeeling(this.store);
    const movedIn = [];
    for (const a of (input.about ?? []).slice(0, 50)) {
      const id = typeof a.id === "string" ? a.id : null;
      if (used("about") + about.filter((x) => x.ok).length >= T.LIMITS.about) {
        about.push({ id, ok: false, reason: "limit-reached", detail: this.limitDetail("about", again) });
        continue;
      }
      const mark = String(a.about ?? "");
      if (!ABOUT_MARKS.includes(mark)) {
        about.push({ id, ok: false, reason: "about-is-me-us-owner-work-or-world", detail: `"${mark}" is not a mark: use one of ${ABOUT_MARKS.join(", ")}.` });
        continue;
      }
      const r = id !== null && shown.has(id) ? this.store.row(id) : undefined;
      if (r === undefined || !this.showable(r)) {
        about.push({ id, ok: false, reason: "not-shown-or-gone", detail: this.notCitable(id, shown) });
        continue;
      }
      if (mark !== "work" && isWorkMemory({ about: aboutMarkOf(r.about), kind: r.kind, originScope: r.origin_scope, journal: isJournalCopy(r) }) && !folderIsOn(r.origin_scope, input.folderOn)) {
        about.push({ id, ok: false, reason: "folder-off-work-only", detail: `${r.id} was written in a folder that is set off or paused; it stays that folder's work.` });
        continue;
      }
      const core = CORE_ABOUT_MARKS.includes(mark);
      const notes = [];
      if (r.kind === "skill" && core)
        notes.push("A skill memory is the craft \u2014 how I work \u2014 and never becomes core, whatever its mark.");
      const notLived = core ? notLivedReason(r, "mark") : null;
      if (notLived !== null) {
        about.push({ id, ok: false, reason: notLived, detail: `${r.id} was written by a ${r.source === "dreamed" ? "dream" : "reflection"}; only work or world may be set on it.` });
        continue;
      }
      if (core && !doorOpen) {
        about.push({ id, ok: false, reason: "door-closed-work-or-world-only", detail: "The owner has closed the core to reflection alone: tonight a mark may only move toward work or world." });
        continue;
      }
      if (held !== null && core && r.kind !== "skill" && !CORE_ABOUT_MARKS.includes(r.about ?? "")) {
        deferred.push({ id: r.id, part: "about", to: mark });
        about.push({ id, ok: false, reason: "deferred-share-held", detail: deferredDetail(`marking ${r.id} ${mark}`) });
        continue;
      }
      const why = this.words(a.why ?? "", session, T.MAX_WHY_CHARS, true);
      const whyText = why.ok && why.text.length > 0 ? why.text : "no why given";
      if (!why.ok)
        notes.push(`The why was not kept \u2014 ${why.detail}`);
      else if (why.text.length === 0)
        notes.push("No why was given; the mark records that. Say why next time.");
      else if (why.cut)
        notes.push(`The why was kept to its first ${String(T.MAX_WHY_CHARS)} characters.`);
      try {
        const set = this.store.setAbout(r.id, mark, { by: "reflection", day, why: `${whyText} (reflection ${row.id})`, dreamId: row.dream_id });
        const wasCore = set.before !== null && CORE_ABOUT_MARKS.includes(set.before);
        if (core && !wasCore && r.kind !== "skill")
          movedIn.push({ id: r.id, mark });
        about.push({
          id,
          ok: true,
          reason: set.changed ? set.before === null ? "marked" : "relabeled" : "unchanged",
          ...notes.length > 0 ? { note: notes.join(" ") } : {}
        });
      } catch (err) {
        about.push({ id, ok: false, reason: errName(err), detail: "Nothing was marked for this one." });
      }
    }
    const coreDecisions = [];
    const decidedNow = [];
    for (const c of (input.core ?? []).slice(0, 50)) {
      const id = typeof c.id === "string" ? c.id : null;
      if (used("core") + coreDecisions.filter((x) => x.ok).length >= T.LIMITS.core) {
        coreDecisions.push({ id, ok: false, reason: "limit-reached", detail: this.limitDetail("core", again) });
        continue;
      }
      const r = id !== null && shown.has(id) ? this.store.row(id) : undefined;
      if (r === undefined || !this.showable(r)) {
        coreDecisions.push({ id, ok: false, reason: "not-shown-or-gone", detail: this.notCitable(id, shown) });
        continue;
      }
      if (c.decision !== "keep" && c.decision !== "retire") {
        coreDecisions.push({ id, ok: false, reason: "decision-is-keep-or-retire", detail: 'decision is "keep" or "retire".' });
        continue;
      }
      const why = this.words(c.why ?? "", session, T.MAX_WHY_CHARS, true);
      if (!why.ok || why.text.length === 0) {
        coreDecisions.push({ id, ok: false, reason: "why-required", detail: why.ok ? "Say why: a decision on the core is kept with its reason." : `The why was not kept \u2014 ${why.detail}` });
        continue;
      }
      if (held !== null && c.decision === "retire") {
        deferred.push({ id: r.id, part: "core", to: "retire" });
        coreDecisions.push({ id, ok: false, reason: "deferred-share-held", detail: deferredDetail(`retiring ${r.id}`) });
        continue;
      }
      const reason = `${why.text} (reflection ${row.id})`;
      const out = c.decision === "keep" ? keepCore(this.store, { id: r.id, why: reason, actor: "reflection", day, dreamId: row.dream_id }) : retireCore(this.store, { id: r.id, reason, actor: "reflection", day, dreamId: row.dream_id });
      const pair = out.ok && c.decision === "retire" ? unsettledPairOf(this.store, r.id) : null;
      const pairNote = pair === null ? undefined : shown.has(pair.other) ? `${r.id} is still in an unsettled pair with ${pair.other} (${pair.id}). If which holds is plain, settle it now: the reflect tool's phase "settle", reflection: ${row.id}, holds, over, how and why. If it is not plain, leave it: the pair stays unsettled.` : `${r.id} is still in an unsettled pair with ${pair.other} (${pair.id}), which this reflection was not shown: the pair stays unsettled.`;
      coreDecisions.push(out.ok ? { id, ok: true, reason: out.reason, ...pairNote === undefined ? {} : { note: pairNote } } : { id, ok: false, reason: out.reason, detail: out.reason === "not-core" ? `${r.id} is not in the core.` : "Nothing was decided for this one." });
      if (out.ok)
        decidedNow.push({ id: r.id, decision: c.decision, why: why.text });
    }
    const traits = [];
    for (const t of (input.traits ?? []).slice(0, 50)) {
      const id = typeof t.id === "string" ? t.id : null;
      const r = id !== null && shown.has(id) ? this.store.row(id) : undefined;
      if (r === undefined || !this.showable(r)) {
        traits.push({ id, ok: false, reason: "not-shown-or-gone", detail: this.notCitable(id, shown) });
        continue;
      }
      const notLived = notLivedReason(r, "trait");
      if (notLived !== null) {
        traits.push({ id, ok: false, reason: notLived, detail: `${r.id} was written by a ${r.source === "dreamed" ? "dream" : "reflection"}, not a moment you acted in.` });
        continue;
      }
      const axis = String(t.axis ?? "");
      const toward = String(t.toward ?? "");
      const same = this.store.traitsFor(r.id).find((x) => recordedTraits.has(x.id) && x.axis === axis && x.toward === toward);
      if (same !== undefined) {
        traits.push({ id, ok: true, reason: "already-recorded", note: `This reflection already recorded that nudge on ${r.id} (${same.id}); nothing new was written.` });
        continue;
      }
      if (used("traits") + traits.filter((x) => x.ok && x.reason !== "already-recorded").length >= T.LIMITS.traits) {
        traits.push({ id, ok: false, reason: "limit-reached", detail: this.limitDetail("traits", again) });
        continue;
      }
      const carried = this.words(t.carried_by ?? "", session, TRAIT_CARRIED_BY_MAX_CHARS, true);
      const full2 = `on reflection, ${date}${carried.ok && carried.text.length > 0 ? `: ${carried.text}` : ""}`;
      const kept = full2.length <= TRAIT_CARRIED_BY_MAX_CHARS ? full2 : `${full2.slice(0, TRAIT_CARRIED_BY_MAX_CHARS - 1)}\u2026`;
      const notes = [];
      if (!carried.ok)
        notes.push(`carried_by was not kept \u2014 ${carried.detail}`);
      else if (kept !== full2 || carried.cut)
        notes.push(`carried_by was kept to its first ${String(TRAIT_CARRIED_BY_MAX_CHARS)} characters.`);
      try {
        const added = this.store.addTraits(r.id, [{ axis, toward, strength: typeof t.strength === "number" ? t.strength : Number.NaN, carriedBy: kept }], { source: "reflection", ...input.model ? { model: input.model } : {} });
        for (const tid of added.ids)
          recordedTraits.add(tid);
        traits.push({ id, ok: true, reason: "recorded", ...notes.length > 0 ? { note: notes.join(" ") } : {} });
      } catch (err) {
        traits.push({ id, ok: false, reason: refusalOf(err), detail: "Nothing was recorded for this one; fix it and send it again." });
      }
    }
    const returned = [];
    const returnsLeft = Math.max(0, T.LIMITS.returns - used("returned"));
    for (const id of pageCites.filter((x) => spineIds.has(x)))
      returned.push({ id, counted: false, reason: "a-belief-is-not-returned" });
    const citedAll = [...new Set([...cites, ...shareCites, ...pageCites])].filter((x) => !spineIds.has(x));
    for (const id of citedAll.slice(0, returnsLeft)) {
      const source = this.store.row(id)?.source;
      if (source === "dreamed" || source === "reflection") {
        returned.push({ id, counted: false, reason: source === "dreamed" ? "dreamed-rises-only-awake" : "reflection-does-not-return-itself" });
        continue;
      }
      try {
        const r = this.store.reflectReturn(id, day, { session: row.id });
        returned.push({ id, counted: r.counted, reason: r.reason });
      } catch (err) {
        returned.push({ id, counted: false, reason: errName(err) });
      }
    }
    for (const id of citedAll.slice(returnsLeft))
      returned.push({ id, counted: false, reason: "returns-limit-reached" });
    const priorTitle = typeof prior["title"] === "string" ? prior["title"] : null;
    const title = redactTitle((input.title ?? "").trim(), sentEntry).slice(0, T.MAX_TITLE_CHARS) || priorTitle || firstLine(entryText) || date;
    if ((input.title ?? "").trim().length > T.MAX_TITLE_CHARS) {
      entryNote = [entryNote, `The title was kept to its first ${String(T.MAX_TITLE_CHARS)} characters.`].filter((x) => x !== undefined).join(" ");
    }
    let entryId = again ? row.entry_id : null;
    let entryReason = again ? row.entry_id !== null ? "stands" : "on-the-record" : "on-the-record";
    if (entryId === null && cites.length > 0) {
      entryId = this.store.put({
        type: "memory",
        kind: "self",
        title: `Reflected: ${title}`,
        body: entryText,
        salience: { novelty: null, relevance: 0.5, emotional: 0.3, predictive: 0.5 },
        physics: { birthDay: day, lastUsedDay: day },
        source: "reflection",
        meta: { reflection: row.id, ...row.dream_id === null ? {} : { dream: row.dream_id }, cites },
        origin: { ...row.session === null ? {} : { session: row.session }, ...row.scope === null ? {} : { scope: row.scope }, ref: `reflection:${row.id}` },
        ...input.model ? { model: input.model } : row.model !== null ? { model: row.model } : {}
      });
      entryReason = "kept-as-memory";
    }
    const earlierPage = again && row.page_version !== null ? row.page_version : null;
    let page = earlierPage !== null ? { written: true, reason: "written-earlier", version: earlierPage } : { written: false, reason: "not-written", version: null };
    const pageText = (input.page?.text ?? "").trim();
    let pageRefused = false;
    let unsettled = null;
    if (pageText.length > 0) {
      const stands = earlierPage === null ? "" : " The page written earlier stands.";
      const refuse = (reason, why) => {
        page = { written: false, reason, version: null, detail: `${why}${stands}` };
        pageRefused = true;
      };
      const coreShown = spineOn ? [...spineIds] : [...shown].filter((id) => this.store.row(id)?.promoted_identity === 1);
      const restsOnCore = coreShown.length === 0 || pageCites.some((id) => coreShown.includes(id));
      if (this.ctx.pageWrites === false) {
        refuse("page-writer-off", "The owner has day's end off, so the self page is not rewritten.");
      } else if (pageCites.length === 0) {
        const sentIds = [...input.page?.cites ?? [], ...sentClaims.flatMap((c) => c.cites ?? [])];
        const bad = refusedCites.filter((c) => sentIds.some((id) => c.startsWith(`${id}:`)));
        refuse("page-needs-cites", `page.cites${sentClaims.length > 0 ? " and page.claims name" : " names"} no memory the page can rest on${bad.length > 0 ? ` (${bad.join(", ")})` : ""}: put the ids of memories you were shown in page.cites and send the page again.`);
      } else if (carriesDreamMark(pageText)) {
        refuse("dream-mark-in-text", `The page carries the dream's mark (${DREAM_MARK}\u2026): take it out and send the page again.`);
      } else {
        const shortSent = (input.page?.short ?? "").trim();
        const shortWhy = shortSent.length === 0 ? null : this.shortRefusal(shortSent);
        const shortText = shortWhy === null ? shortSent : "";
        const w = this.ctx.writePage(pageText, {
          reason: `reflection ${row.id}${row.dream_id === null ? "" : ` after dream ${row.dream_id}`}`,
          session: row.session,
          model: input.model ?? row.model,
          reflection: row.id,
          ...shortText.length === 0 ? {} : { short: shortText },
          trace: pageTrace2,
          setDown: (input.page?.setDown ?? []).flatMap((s) => typeof s?.line === "string" && s.line.trim().length > 0 ? [{ line: s.line.trim(), why: typeof s.why === "string" ? s.why.trim() : "", ...typeof s.skill === "string" && s.skill.trim().length > 0 ? { skill: s.skill.trim() } : {}, ...s.onRequest === true ? { onRequest: true } : {} }] : [])
        });
        if (w.ok) {
          const unmatched = w.unmatched ?? 0;
          unsettled = spineOn ? this.coreUnsettled(spineIds, pageTrace2) : null;
          const notes = [
            ...restsOnCore ? [] : spineOn ? [`It cites none of the beliefs in the spine (${coreShown.slice(0, 5).join(", ")}${coreShown.length > 5 ? ", \u2026" : ""}); the page's core is meant to rest on them.`] : [`It cites none of the core memories you were shown (${coreShown.slice(0, 5).join(", ")}${coreShown.length > 5 ? ", \u2026" : ""}); the page is meant to rest on them.`],
            ...unsettled === null || unsettled.length === 0 ? [] : [
              `${String(unsettled.length)} ${unsettled.length === 1 ? "sentence" : "sentences"} under "## ${PAGE_CORE_HEADING}" ${unsettled.length === 1 ? "rests" : "rest"} on no belief in the spine (${unsettled.slice(0, 3).map((x) => `"${clipWire(x, 60)}"`).join(", ")}${unsettled.length > 3 ? ", \u2026" : ""}): a line there is said as settled \u2014 cite the belief it says, or move it out of "## ${PAGE_CORE_HEADING}" and say it as forming.`
            ],
            ...unmatched === 0 ? [] : [`${String(unmatched)} of page.claims matched no sentence on the page (quote each one as written), so ${unmatched === 1 ? "its" : "their"} ids count for the whole page only.`],
            ...shortWhy === null ? [] : [`The short version was not kept: it ${shortWhy.why}.`],
            ...w.note === undefined || w.note === null ? [] : [w.note]
          ];
          page = {
            written: true,
            reason: "rewritten",
            version: w.version,
            ...notes.length === 0 ? {} : { note: notes.join(" ") }
          };
        } else if (w.reason === "too-large" && w.bytes !== undefined && w.limit !== undefined) {
          refuse(w.reason, `The page is ${String(w.bytes)} bytes, past the ${String(w.limit)}-byte write ceiling. Say it in ${String(w.bytes - w.limit)} fewer bytes (tighten, merge, or drop what no longer holds) and send the page again.`);
        } else if (w.reason === "past-room") {
          refuse(w.reason, `${w.note ?? `The page is ${String(w.bytes ?? 0)} bytes, past its ${String(w.limit ?? 0)}-byte room: cut it and send the page again \u2014 cut, don't add a short version.`} Call finish again with this reflection and just page (text, cites, claims and setDown).`);
        } else if (w.reason === "lane-empty") {
          refuse(w.reason, `Tonight the reflection writes "## ${PAGE_CORE_HEADING}" alone, and page.text has headings but no "## ${PAGE_CORE_HEADING}": send that section (its heading and its words). Every other section stays as it stands.`);
        } else {
          refuse(w.reason, `The self page refused it (${w.reason}).`);
        }
      }
    } else if ((input.page?.short ?? "").trim().length > 0) {
      const shortWhy = this.shortRefusal((input.page?.short ?? "").trim());
      if (earlierPage === null) {
        page = {
          written: false,
          reason: "short-needs-page",
          version: null,
          detail: "A short version goes with the page this reflection wrote: send page.text with page.short."
        };
        pageRefused = true;
      } else if (this.ctx.pageWrites === false) {
        page = {
          written: false,
          reason: "page-writer-off",
          version: earlierPage,
          detail: "The owner has day's end off, so the self page is not rewritten. The page written earlier stands."
        };
        pageRefused = true;
      } else if (shortWhy !== null) {
        page = { written: false, reason: shortWhy.reason, version: earlierPage, detail: `The short version ${shortWhy.why}. The page written earlier stands.` };
        pageRefused = true;
      } else {
        const w = this.ctx.writePage(null, {
          reason: `reflection ${row.id}: added a short version`,
          session: row.session,
          model: input.model ?? row.model,
          reflection: row.id,
          short: (input.page?.short ?? "").trim(),
          ifVersion: earlierPage
        });
        if (w.ok) {
          page = {
            written: true,
            reason: "short-added",
            version: w.version,
            ...w.note === undefined || w.note === null ? {} : { note: w.note }
          };
        } else {
          page = {
            written: false,
            reason: w.reason,
            version: earlierPage,
            detail: `${w.note ?? `The short version was not added (${w.reason}).`} The page written earlier stands.`
          };
          pageRefused = true;
        }
      }
    }
    let shareText = earlierShare?.text ?? "";
    let finalShareCites = [...earlierShare?.cites ?? []];
    let share = earlierShare !== null ? { offered: true, reason: "offered-earlier" } : shareLocked ? { offered: false, reason: `${row.share_state}-earlier` } : { offered: false, reason: nothingMuch ? "nothing-much" : "no-share" };
    const rawShare = (input.share?.text ?? "").trim();
    let shareMiss = null;
    if (rawShare.length > 0) {
      if (shareLocked) {
        shareMiss = "";
        share = {
          offered: false,
          reason: `share-already-${row.share_state}`,
          detail: `The morning share was already ${row.share_state === "told" ? "told" : "handed to another session to tell"}, so it is not replaced.`
        };
      } else if (nothingMuch) {
        shareMiss = "";
        share = {
          offered: false,
          reason: "share-needs-cites",
          detail: "Nothing tonight cites a memory, so it is a quiet night and shares nothing: put the ids the share rests on in share.cites and send it again."
        };
      } else {
        const w = this.words(rawShare, session, T.MAX_SHARE_CHARS);
        if (w.ok) {
          shareText = w.text;
          finalShareCites = [...shareCites];
          const notes = [];
          if (shareCites.length === 0)
            notes.push("It cites no memory you were shown, so telling it records nothing on one.");
          if (w.cut)
            notes.push(`It was kept to its first ${String(T.MAX_SHARE_CHARS)} characters.`);
          share = { offered: true, reason: earlierShare !== null ? "replaced" : "offered", ...notes.length > 0 ? { note: notes.join(" ") } : {} };
        } else {
          shareMiss = "";
          share = { offered: earlierShare !== null, reason: w.reason, detail: `${w.detail}${earlierShare !== null ? " The earlier share stands." : ""}` };
        }
      }
    }
    if (shareMiss !== null)
      shareMiss = `${share.reason}${share.detail !== undefined ? `: ${share.detail}` : ""}`;
    const becameCore = shareLocked ? [] : this.becameCoreUnsaid(row.id);
    const unsaid = becameCore.filter((id) => !finalShareCites.includes(id));
    if (unsaid.length > 0) {
      const lines = unsaid.map((id) => `I think "${this.handle(id)}" has become part of who I am.`);
      shareText = [shareText, ...lines].filter((x) => x.length > 0).join(" ");
      finalShareCites.push(...unsaid);
      share = { ...share, offered: true, reason: share.offered ? share.reason : "became-core" };
    }
    const priorMoved = Array.isArray(prior["movedIn"]) ? prior["movedIn"] : [];
    const movedAll = [...priorMoved, ...movedIn.filter((m) => !priorMoved.some((p) => p.id === m.id))];
    const relabelLines = shareLocked ? [] : this.relabelSentences(movedAll.filter((m) => !finalShareCites.includes(m.id)));
    if (relabelLines.length > 0) {
      shareText = [shareText, ...relabelLines].filter((x) => x.length > 0).join(" ");
      for (const m of movedAll)
        if (!finalShareCites.includes(m.id))
          finalShareCites.push(m.id);
      share = { ...share, offered: true, reason: share.offered ? share.reason : "relabeled" };
    }
    const tellAlso = shareLocked ? this.relabelSentences(movedIn.filter((m) => !priorMoved.some((p) => p.id === m.id))) : [];
    const offeredSettles = stringIds(parseDetail(row.detail)["settlesOpen"]);
    const offeredStale = new Set([...stringIds(parseDetail(row.detail)["staleOpen"]), ...offeredSettles]);
    const priorProposed = stringIds(prior["closeProposed"]);
    const priorSelfClosed = selfClosedOf(prior["selfClosed"]);
    const proposed = [...priorProposed];
    const toClose = [];
    const closeRefused = [];
    const closeNotes = [];
    let askedInstead = 0;
    const isClosed = (cid) => priorSelfClosed.some((x) => x.id === cid) || toClose.some((x) => x.id === cid);
    const settlesOnly = new Set(offeredSettles.filter((x) => !stringIds(parseDetail(row.detail)["staleOpen"]).includes(x)));
    const spentOn = (settles) => [...proposed, ...priorSelfClosed.map((x) => x.id), ...toClose.map((x) => x.id)].filter((x) => settlesOnly.has(x) === settles).length;
    const full = (cid) => settlesOnly.has(cid) ? spentOn(true) >= T.SETTLES_CLOSE : spentOn(false) >= T.STALE_OPEN;
    const stillOpen = (cid) => {
      const r = this.store.row(cid);
      if (r === undefined || r.archived !== 0 || !this.showable(r))
        return null;
      try {
        const meta = this.store.readProse(cid).meta;
        return meta[UNRESOLVED_META_KEY] === true ? { row: r, meta } : null;
      } catch {
        return null;
      }
    };
    const askedToo = new Set((input.close ?? []).filter((x) => typeof x === "string"));
    let heldClose = 0;
    for (const c of (input.closeNow ?? []).slice(0, 50)) {
      const cid = isRecord(c) && typeof c["id"] === "string" ? c["id"] : null;
      if (cid === null || isClosed(cid))
        continue;
      if (askedToo.has(cid)) {
        closeNotes.push(`${cid}: sent in both close and closeNow, so asked, not closed.`);
        continue;
      }
      if (proposed.includes(cid)) {
        closeRefused.push({ id: cid, reason: "already-listed" });
        continue;
      }
      if (!offeredStale.has(cid)) {
        closeRefused.push({ id: cid, reason: "not-offered" });
        continue;
      }
      if (shareLocked) {
        closeRefused.push({ id: cid, reason: `share-already-${row.share_state}` });
        continue;
      }
      if (full(cid)) {
        closeRefused.push({ id: cid, reason: "limit" });
        continue;
      }
      const why = this.words(typeof c["why"] === "string" ? c["why"] : "", session, T.CLOSE_WHY_CHARS);
      if (!why.ok) {
        closeRefused.push({ id: cid, reason: why.reason === "empty-text" ? "why-required" : why.reason });
        continue;
      }
      const open2 = stillOpen(cid);
      if (open2 === null) {
        closeRefused.push({ id: cid, reason: "no-longer-open" });
        continue;
      }
      if (held !== null) {
        proposed.push(cid);
        askedInstead += 1;
        heldClose += 1;
        closeNotes.push(`${cid}: listed as may be done instead of closed (the morning share is held: ${held.reason}).`);
        continue;
      }
      const guard = typeof open2.meta[THREAD_REOPENED_BY_META_KEY] === "string" ? "reopened-by-owner" : open2.row.status === "asked" ? "asked-of-the-owner" : threadGuard(open2.row);
      if (guard === "reopened-by-owner" || guard === "asked-of-the-owner") {
        proposed.push(cid);
        askedInstead += 1;
        closeNotes.push(`${cid}: listed as may be done instead of closed (${guard}).`);
        continue;
      }
      if (guard !== null) {
        closeRefused.push({ id: cid, reason: guard });
        continue;
      }
      const showsId = isRecord(c) && typeof c["shows"] === "string" ? c["shows"].trim() : "";
      const shows = showsId.length > 0 && this.store.row(showsId) !== undefined ? showsId : null;
      if (showsId.length > 0 && shows === null)
        closeNotes.push(`${cid}: shows ${showsId} is not a memory, so only the why is kept.`);
      if (why.cut)
        closeNotes.push(`${cid}: its why was kept to its first ${String(T.CLOSE_WHY_CHARS)} characters.`);
      const weak = offeredSettles.includes(cid) ? this.weakShows(open2.row, shows) : null;
      if (weak !== null)
        closeNotes.push(`${cid}: closed, but ${weak}; the share says so.`);
      toClose.push({ id: cid, why: why.text.replace(/\s+/g, " "), ...shows === null ? {} : { shows }, ...weak === null ? {} : { weak } });
    }
    const offeredHolds = new Set(stringIds(parseDetail(row.detail)["holdsOpen"]));
    const holdsMarked = [];
    for (const cid of [...new Set(input.close ?? [])]) {
      if (typeof cid !== "string")
        continue;
      if (offeredHolds.has(cid) && !offeredStale.has(cid)) {
        const r = this.store.row(cid);
        if (r === undefined || r.archived !== 0 || r.superseded_by !== null || notCurrent(this.store, cid))
          closeRefused.push({ id: cid, reason: "no-longer-live" });
        else
          holdsMarked.push(cid);
        continue;
      }
      if (proposed.includes(cid) || isClosed(cid))
        continue;
      if (!offeredStale.has(cid)) {
        closeRefused.push({ id: cid, reason: "not-offered" });
        continue;
      }
      if (shareLocked) {
        closeRefused.push({ id: cid, reason: `share-already-${row.share_state}` });
        continue;
      }
      if (full(cid)) {
        closeRefused.push({ id: cid, reason: "limit" });
        continue;
      }
      if (stillOpen(cid) === null) {
        closeRefused.push({ id: cid, reason: "no-longer-open" });
        continue;
      }
      proposed.push(cid);
    }
    if (holdsMarked.length > 0)
      markHoldsMayHaveEnded(this.store, holdsMarked, this.store.today());
    const priorCloseLine = typeof prior["closeLine"] === "string" ? prior["closeLine"] : null;
    const reopenedSince = new Set(stringIds(parseDetail(row.detail)["reopened"]));
    const closedAll = [...priorSelfClosed, ...toClose].filter((x) => !reopenedSince.has(x.id));
    let closeLine = null;
    if (!shareLocked && closedAll.length > 0) {
      if (priorCloseLine !== null)
        shareText = withoutLine(shareText, priorCloseLine);
      closeLine = this.closeSentences(closedAll);
      shareText = [shareText, closeLine ?? ""].filter((x) => x.length > 0).join(" ");
      share = { ...share, offered: true, reason: share.offered ? share.reason : "closed-said" };
    }
    const priorDecided = coreDecidedOf(prior["coreDecided"]);
    const decidedAll = [...priorDecided.filter((p) => !decidedNow.some((d) => d.id === p.id)), ...decidedNow];
    const priorCoreLine = typeof prior["coreLine"] === "string" ? prior["coreLine"] : null;
    let coreLine = null;
    if (!shareLocked && decidedAll.length > 0) {
      if (priorCoreLine !== null)
        shareText = withoutLine(shareText, priorCoreLine);
      coreLine = coreSentence(decidedAll, (x) => this.handle(x));
      shareText = [shareText, coreLine ?? ""].filter((x) => x.length > 0).join(" ");
      for (const d of decidedAll)
        if (!finalShareCites.includes(d.id))
          finalShareCites.push(d.id);
      share = { ...share, offered: true, reason: share.offered ? share.reason : "core-decided" };
    }
    const coreTell = shareLocked ? [coreSentence(decidedNow, (x) => this.handle(x))].filter((x) => x !== null) : [];
    const priorJoin = joinProposalOf(prior["joinProposed"]);
    const priorJoinLine = typeof prior["joinLine"] === "string" ? prior["joinLine"] : null;
    let joinProposed = null;
    let joinLine = null;
    if (!shareLocked && held === null) {
      joinProposed = priorJoin ?? proposeJoin(this.store, { day: this.store.livedDay(), rested: this.joinRested(row.id), ...input.folderOn === undefined ? {} : { folderOn: input.folderOn } });
      if (joinProposed !== null) {
        if (priorJoinLine !== null)
          shareText = withoutLine(shareText, priorJoinLine);
        joinLine = joinSentence(joinProposed);
        shareText = [shareText, joinLine].filter((x) => x.length > 0).join(" ");
        share = { ...share, offered: true, reason: share.offered ? share.reason : "join-proposed" };
      }
    }
    let heldSaid = null;
    if (held !== null) {
      shareMiss = null;
      if (share.offered || rawShare.length > 0) {
        share = { offered: false, reason: held.reason, detail: held.detail };
        heldSaid = held.reason;
      } else if (heldClose > 0 || deferred.length > 0)
        heldSaid = held.reason;
    }
    let shareWritten = !shareLocked;
    if (!shareLocked && earlierShare !== null) {
      const claimed = this.store.updateReflection(row.id, {
        share: share.offered ? shareText : null,
        shareCites: share.offered ? finalShareCites : [],
        shareState: share.offered ? "offered" : "none",
        ifShareState: "offered"
      });
      shareWritten = false;
      if (!claimed) {
        share = { offered: false, reason: "share-already-carried", detail: "Another session took the morning share to tell while this finish ran, so it is not replaced." };
        shareMiss = `${share.reason}: ${share.detail ?? ""}`;
      }
    }
    const shareStands = shareWritten || !shareLocked && earlierShare !== null && share.offered;
    if (shareStands && share.offered)
      for (const id of becameCore)
        this.store.setMeta(`${CORE_MENTIONED_PREFIX}${id}`, row.id);
    const planned = [];
    for (const x of toClose) {
      if (shareStands)
        planned.push(x);
      else
        closeRefused.push({ id: x.id, reason: "share-already-carried" });
    }
    let selfClosed = [...priorSelfClosed, ...planned];
    const { adopted: candidatesAdopted, tried: candidatesTried, ...beliefParts } = this.finishBeliefs(input, { row, shown, day, session, used, again });
    const ownLine = this.ownLine(input.line, session, prior);
    const pageStands = page.written || earlierPage !== null;
    const entryCites = [...new Set([...idsOf(prior["entryCites"]), ...cites])];
    const offeredUnmarkedIds = stringIds(parseDetail(row.detail)["unmarked"]);
    const unmarkedMarked = [...new Set([...stringIds(prior["unmarkedMarked"]), ...about.filter((a) => a.ok && a.id !== null && offeredUnmarkedIds.includes(a.id)).map((a) => a.id)])];
    const counts = {
      cites: entryCites.length,
      returned: used("returned") + returned.filter((r) => r.counted).length,
      feelings: used("feelings") + feelings.filter((f) => f.ok && f.reason !== "already-recorded").length,
      about: used("about") + about.filter((a) => a.ok).length,
      unmarkedOffered: offeredUnmarkedIds.length,
      unmarkedMarked: unmarkedMarked.length,
      core: used("core") + coreDecisions.filter((x) => x.ok).length,
      traits: used("traits") + traits.filter((t) => t.ok && t.reason !== "already-recorded").length,
      page: pageStands,
      share: shareLocked ? true : share.offered,
      becameCore: becameCore.length,
      movedIntoCore: movedAll.length,
      closeAsked: (shareStands ? proposed : priorProposed).length,
      selfClosed: selfClosed.length,
      closeAskedInstead: used("closeAskedInstead") + (shareStands ? askedInstead : 0),
      coreOffered: stringIds(parseDetail(row.detail)["coreOffered"]).length,
      coreKept: decidedAll.filter((d) => d.decision === "keep").length,
      coreRetired: decidedAll.filter((d) => d.decision === "retire").length,
      beliefBirths: used("beliefBirths") + beliefParts.births.filter((x) => x.ok && x.reason === "born").length,
      beliefFilings: used("beliefFilings") + beliefParts.filings.filter((x) => x.ok && x.reason === "filed").length,
      beliefRetired: used("beliefRetired") + beliefParts.retire.filter((x) => x.ok).length,
      beliefAdopted: used("beliefAdopted") + beliefParts.adopt.filter((x) => x.ok).length
    };
    detail["counts"] = counts;
    const allRefused = [...Array.isArray(prior["refusedCites"]) ? prior["refusedCites"] : [], ...refusedCites];
    if (allRefused.length > 0)
      detail["refusedCites"] = allRefused.slice(0, 20).map((c) => redactSecrets(c.slice(0, c.lastIndexOf(":"))) + c.slice(c.lastIndexOf(":")));
    const refusedReturns = {};
    if (isRecord(prior["refusedReturns"])) {
      for (const [k, v] of Object.entries(prior["refusedReturns"]))
        if (typeof v === "number")
          refusedReturns[k] = v;
    }
    for (const r of returned)
      if (!r.counted)
        refusedReturns[r.reason] = (refusedReturns[r.reason] ?? 0) + 1;
    if (Object.keys(refusedReturns).length > 0)
      detail["refusedReturns"] = refusedReturns;
    detail["title"] = title;
    if (heldSaid !== null)
      detail["shareHeld"] = heldSaid;
    if (deferred.length > 0)
      detail["deferred"] = [...Array.isArray(prior["deferred"]) ? prior["deferred"] : [], ...deferred];
    else if (Array.isArray(prior["deferred"]))
      detail["deferred"] = prior["deferred"];
    if (ownLine.line !== null)
      detail["line"] = ownLine.line;
    if (ownLine.refused > 0)
      detail["lineRefused"] = ownLine.refused;
    if (unsettled !== null)
      detail["coreUnsettled"] = unsettled.length;
    else if (typeof prior["coreUnsettled"] === "number")
      detail["coreUnsettled"] = prior["coreUnsettled"];
    if (movedAll.length > 0)
      detail["movedIn"] = movedAll;
    if (entryCites.length > 0)
      detail["entryCites"] = entryCites;
    detail["recorded"] = { feelings: [...recordedFeelings], traits: [...recordedTraits] };
    const parts = parseDetail(row.detail)["parts"];
    if (Array.isArray(parts))
      detail["parts"] = parts;
    const fitRecord = parseDetail(row.detail)["fit"];
    if (isRecord(fitRecord))
      detail["fit"] = fitRecord;
    const lanesRecord = parseDetail(row.detail)["lanes"];
    if (isRecord(lanesRecord))
      detail["lanes"] = lanesRecord;
    const chaptersAs = parseDetail(row.detail)["chaptersAs"];
    if (typeof chaptersAs === "string")
      detail["chaptersAs"] = chaptersAs;
    const offeredUnmarked = parseDetail(row.detail)["unmarked"];
    if (Array.isArray(offeredUnmarked))
      detail["unmarked"] = offeredUnmarked;
    if (Array.isArray(offeredUnmarked))
      detail["unmarkedMarked"] = unmarkedMarked;
    const offeredStaleList = parseDetail(row.detail)["staleOpen"];
    if (Array.isArray(offeredStaleList))
      detail["staleOpen"] = offeredStaleList;
    const offeredSettlesList = parseDetail(row.detail)["settlesOpen"];
    if (Array.isArray(offeredSettlesList))
      detail["settlesOpen"] = offeredSettlesList;
    const offeredHoldsList = parseDetail(row.detail)["holdsOpen"];
    if (Array.isArray(offeredHoldsList))
      detail["holdsOpen"] = offeredHoldsList;
    if (holdsMarked.length > 0 || Array.isArray(prior["holdsMarked"]))
      detail["holdsMarked"] = [...new Set([...stringIds(prior["holdsMarked"]), ...holdsMarked])];
    const notCarriedList = parseDetail(row.detail)["notCarried"];
    if (Array.isArray(notCarriedList))
      detail["notCarried"] = notCarriedList;
    const keptProposed = shareStands ? proposed : priorProposed;
    if (keptProposed.length > 0)
      detail["closeProposed"] = keptProposed;
    const keptLine = shareStands ? closeLine : priorCloseLine;
    if (keptLine !== null)
      detail["closeLine"] = keptLine;
    const closedEarlier = parseDetail(row.detail)["closed"];
    if (Array.isArray(closedEarlier))
      detail["closed"] = closedEarlier;
    if (selfClosed.length > 0)
      detail["selfClosed"] = selfClosed;
    const reopenedEarlier = parseDetail(row.detail)["reopened"];
    if (Array.isArray(reopenedEarlier))
      detail["reopened"] = reopenedEarlier;
    const lookBackBegun = lookBackOf(parseDetail(row.detail));
    if (lookBackBegun !== null) {
      const offeredLB = new Set(lookBackBegun.offered);
      const priorLB = lookBackOf(prior);
      const taken = [...new Set([...priorLB?.taken ?? [], ...page.written && page.version !== null && page.reason !== "written-earlier" ? pageCites.filter((x) => offeredLB.has(x)) : []])];
      const felt = [...new Set([...priorLB?.felt ?? [], ...feelings.filter((f) => f.ok && f.reason !== "already-recorded" && f.id !== null && offeredLB.has(f.id)).map((f) => f.id)])];
      detail["lookBack"] = { offered: lookBackBegun.offered, taken, felt };
      this.record("reflection.lookback", row.id, { offered: lookBackBegun.offered.length, taken: taken.length, felt: felt.length, page: pageStands });
    }
    const offeredCore = parseDetail(row.detail)["coreOffered"];
    if (Array.isArray(offeredCore))
      detail["coreOffered"] = offeredCore;
    if (spineOn)
      detail["spine"] = [...spineIds];
    if (decidedAll.length > 0)
      detail["coreDecided"] = decidedAll;
    const keptCoreLine = shareStands ? coreLine : priorCoreLine;
    if (keptCoreLine !== null)
      detail["coreLine"] = keptCoreLine;
    const keptJoin = shareStands ? joinProposed : priorJoin;
    if (keptJoin !== null)
      detail["joinProposed"] = keptJoin;
    const keptJoinLine = shareStands ? joinLine : priorJoinLine;
    if (keptJoinLine !== null)
      detail["joinLine"] = keptJoinLine;
    if (prior["joined"] !== undefined)
      detail["joined"] = prior["joined"];
    Object.assign(detail, beliefsDetailOf(parseDetail(row.detail)));
    const bornEarlier = stringIds(parseDetail(row.detail)["beliefsBorn"]);
    const bornAll = [...bornEarlier, ...beliefParts.births.filter((x) => x.ok && x.reason === "born" && x.id !== null).map((x) => x.id)];
    if (bornAll.length > 0)
      detail["beliefsBorn"] = bornAll;
    const adoptedAll = [
      ...stringIds(parseDetail(row.detail)["beliefsAdopted"]),
      ...beliefParts.births.filter((x) => x.ok && x.reason === "adopted-from-dream" && x.id !== null).map((x) => x.id)
    ];
    if (adoptedAll.length > 0)
      detail["beliefsAdopted"] = adoptedAll;
    const candidatesNow = new Map(decidedPairs(parseDetail(row.detail)["candidatesDecided"]));
    for (const [cid, bid] of candidatesAdopted)
      candidatesNow.set(cid, bid);
    if (input.beliefs !== undefined && input.beliefs !== null && this.ctx.schemas !== undefined && TUNABLES4.BELIEFS_BIRTH) {
      for (const [cid, c] of stringIdsPairs(parseDetail(row.detail)["beliefCandidates"])) {
        if (!candidatesNow.has(cid) && !candidatesTried.has(cid) && !this.restsOnDeleted(c.sources))
          candidatesNow.set(cid, "let-go");
      }
    }
    if (candidatesNow.size > 0)
      detail["candidatesDecided"] = [...candidatesNow];
    if (again)
      detail["finishes"] = (typeof prior["finishes"] === "number" ? prior["finishes"] : 1) + 1;
    this.store.updateReflection(row.id, {
      ...again ? {} : { state: "reflected" },
      entry: entryText,
      entryId,
      cites: [...new Set([...parseIds(row.cites), ...cites, ...pageCites])],
      ...!shareWritten ? {} : {
        share: share.offered ? shareText : null,
        shareCites: share.offered ? finalShareCites : [],
        shareState: share.offered ? "offered" : "none"
      },
      pageVersion: page.written ? page.version : earlierPage,
      detail
    });
    const failed = new Set;
    for (const x of planned) {
      try {
        this.store.revise(x.id, {
          meta: { [UNRESOLVED_META_KEY]: false, [THREAD_CLOSED_BY_META_KEY]: { reflection: row.id, why: x.why, ...x.shows === undefined ? {} : { shows: x.shows } } },
          reason: "thread-closed"
        });
      } catch (err) {
        failed.add(x.id);
        closeRefused.push({ id: x.id, reason: `failed: ${String(err.message ?? err).slice(0, 120)}` });
      }
    }
    if (failed.size > 0) {
      selfClosed = selfClosed.filter((x) => !failed.has(x.id));
      const fixed = this.closeSentences(selfClosed.filter((x) => !reopenedSince.has(x.id)));
      if (closeLine !== null)
        shareText = [withoutLine(shareText, closeLine), fixed ?? ""].filter((x) => x.length > 0).join(" ");
      closeLine = fixed;
      if (shareText.length === 0)
        share = { offered: false, reason: "no-share" };
      counts.selfClosed = selfClosed.length;
      counts.share = share.offered;
      if (selfClosed.length > 0)
        detail["selfClosed"] = selfClosed;
      else
        delete detail["selfClosed"];
      if (closeLine !== null)
        detail["closeLine"] = closeLine;
      else
        delete detail["closeLine"];
      this.store.updateReflection(row.id, { detail });
      this.store.updateReflection(row.id, {
        share: share.offered ? shareText : null,
        ...share.offered ? {} : { shareCites: [], shareState: "none" },
        ifShareState: "offered"
      });
    }
    const said2 = selfClosed.filter((x) => !reopenedSince.has(x.id));
    this.record("reflection.finished", row.id, {
      dream: row.dream_id,
      nothingMuch,
      again,
      ...counts
    });
    const missed = [];
    if (pageRefused)
      missed.push(`page \u2014 ${page.reason}${page.detail !== undefined ? `: ${page.detail}` : ""}`);
    if (shareMiss !== null)
      missed.push(`share \u2014 ${shareMiss}`);
    if (ownLine.miss !== null)
      missed.push(`line \u2014 ${ownLine.miss}`);
    for (const c of closeRefused)
      missed.push(`close (${c.id}) \u2014 ${c.reason}`);
    for (const [part, list] of [["feelings", feelings], ["about", about], ["core", coreDecisions], ["traits", traits], ["beliefs.births", beliefParts.births], ["beliefs.filings", beliefParts.filings], ["beliefs.retire", beliefParts.retire], ["beliefs.adopt", beliefParts.adopt]]) {
      list.forEach((x, i) => {
        if (!x.ok && x.reason !== "deferred-share-held")
          missed.push(`${part}[${String(i)}]${x.id === null ? "" : ` (${x.id})`} \u2014 ${x.reason}${x.detail !== undefined ? `: ${x.detail}` : ""}`);
      });
    }
    const retry = missed.length === 0 ? null : `Not written: ${missed.join("; ")}. You can fix these and call finish again with reflection ${row.id} and just those parts \u2014 the entry and everything already written stand.`;
    const worded = (text) => (text ?? "").trim().length > 0;
    const holds = (v) => Array.isArray(v) ? v.length > 0 : isRecord(v) ? Object.values(v).some(holds) : v !== null && v !== undefined;
    const sentAgain = (part) => {
      if (part === "page")
        return worded(input.page?.text) || worded(input.page?.short);
      if (part === "share")
        return worded(input.share?.text);
      return [part, ...part === "close" ? ["closeNow"] : []].some((k) => holds(input[k]));
    };
    const sentBack = [...new Set([...stringIds(prior["sentBack"]).filter((p) => !sentAgain(p)), ...missed.map((m) => /^[a-z]+/.exec(m)?.[0] ?? "unnamed")])];
    if (sentBack.length > 0)
      this.store.updateReflection(row.id, { detail: { ...detail, sentBack, sentBackAt: this.store.now() } });
    const how = shareStands ? [
      this.closeHow(row.id, proposed, said2.map((x) => x.id)),
      coreLine === null ? null : coreHow(decidedAll, this.ctx.ownerName() ?? "the owner"),
      joinProposed === null ? null : joinHow(row.id, joinProposed, this.ctx.ownerName() ?? "the owner")
    ].filter((x) => x !== null) : [];
    const handBack = this.handBack(row, !shareLocked && share.offered ? shareText : null, nothingMuch, pageStands, [...tellAlso, ...coreTell], how.length > 0 ? how.join(" ") : null);
    return {
      ok: true,
      outcome: {
        handBack,
        nothingMuch,
        entryId,
        again,
        entry: { reason: entryReason, ...entryNote === undefined ? {} : { note: entryNote } },
        returned,
        page,
        share,
        line: ownLine.result,
        feelings,
        about,
        core: coreDecisions,
        traits,
        beliefs: beliefParts,
        refusedCites,
        close: { proposed: keptProposed, closed: selfClosed, refused: closeRefused, ...closeNotes.length > 0 ? { notes: closeNotes } : {} },
        retry
      }
    };
  }
  ownLine(sent, session, prior) {
    const stood = typeof prior["line"] === "string" ? prior["line"] : null;
    const refused = typeof prior["lineRefused"] === "number" ? prior["lineRefused"] : 0;
    if (refused >= 2)
      return { line: "", refused, result: { kept: false, reason: "kept-empty" }, miss: null };
    if (sent === undefined) {
      const reason = stood === null ? "no-line" : stood.length > 0 ? "kept-earlier" : "empty";
      return { line: stood, refused, result: { kept: stood !== null && stood.length > 0, reason }, miss: null };
    }
    const text = sent.replace(/\s+/g, " ").trim();
    if (text.length === 0)
      return { line: "", refused, result: { kept: false, reason: "empty" }, miss: null };
    const max = REFLECT_TUNABLES.OWN_LINE_BYTES;
    const bytes = Buffer.byteLength(text, "utf8");
    const past = (what) => ({ ok: false, reason: "past-room", detail: `It is ${what}, past its ${String(max)}.` });
    const scanned = bytes > max ? past(`${String(bytes)} bytes`) : this.words(text, session, max);
    const w = scanned.ok && Buffer.byteLength(scanned.text, "utf8") > max ? past(`${String(Buffer.byteLength(scanned.text, "utf8"))} bytes with the credential scan's mark in place of a credential`) : scanned;
    if (w.ok)
      return { line: w.text, refused, result: { kept: true, reason: stood !== null && stood.length > 0 ? "replaced" : "kept" }, miss: null };
    if (stood !== null && stood.length > 0)
      return { line: stood, refused, result: { kept: true, reason: w.reason, detail: `${w.detail} The earlier line stands.` }, miss: null };
    if (refused === 0) {
      const detail = `${w.detail} A line is never cut: say it again in one or two whole sentences under ${String(max)} bytes, or send it empty. Sent back again, it stays empty tonight.`;
      return { line: stood, refused: 1, result: { kept: false, reason: w.reason, detail }, miss: `${w.reason}: ${detail}` };
    }
    return { line: "", refused: 2, result: { kept: false, reason: "kept-empty", detail: `${w.detail} It was sent back once already, so tonight's line stays empty. Don't send it again.` }, miss: null };
  }
  notCitable(id, shown) {
    if (id === null)
      return "No id was given.";
    if (!shown.has(id))
      return `${id} was not among the memories you were shown; use an id from the bundle.`;
    return `${id} is gone since you were shown it (archived, merged or made private).`;
  }
  candidatesDecided(dreamId) {
    const out = new Map;
    for (const r of this.store.reflections({ dreamId, limit: 50 })) {
      for (const [cid, v] of decidedPairs(parseDetail(r.detail)["candidatesDecided"]))
        if (!out.has(cid))
          out.set(cid, v);
    }
    return out;
  }
  restsOnDeleted(sources) {
    const denied = new Set(this.store.deniedIds());
    return sources.some((id) => denied.has(id));
  }
  beliefsInPlay(day, memoryIds, dreamId = null) {
    const schemas = this.ctx.schemas;
    if (schemas === undefined || !TUNABLES4.BELIEFS_BIRTH)
      return null;
    const me = schemas.ensureSelfSubject();
    const named = new Map;
    for (const mid of memoryIds) {
      for (const sid of this.store.subjectsOf(mid)) {
        if (sid !== me)
          named.set(sid, (named.get(sid) ?? 0) + 1);
      }
    }
    const cards = [...named].filter(([sid]) => {
      const e = schemas.entity(sid);
      return e !== undefined && !e.archived;
    }).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).slice(0, Math.max(0, TUNABLES4.BELIEF_SUBJECTS_SHOWN - 1)).map(([sid]) => sid);
    const subjects = [me, ...cards].map((sid) => {
      const all = schemas.beliefStanding(sid, day);
      const shownNow = all.slice(0, TUNABLES4.BELIEFS_SHOWN_PER_SUBJECT);
      const e = schemas.entity(sid);
      const row = this.store.row(sid);
      return {
        id: sid,
        name: sid === me ? "me (and us)" : e?.name ?? sid,
        kind: sid === me ? "me" : row?.subject_kind ?? e?.kind ?? "entity",
        beliefs: shownNow.map((b) => ({
          id: b.id,
          statement: clipWire(b.statement, REFLECT_TUNABLES.BELIEF_SHOWN_CHARS),
          strength: Math.round(b.strength * 100) / 100,
          support: b.support,
          against: b.against,
          ...b.about === null ? {} : { about: b.about },
          ...b.contested ? {
            contested: true,
            contestedBy: this.store.supportOf(b.id).filter((r) => r.stance === "contrary").map((r) => r.memoryId)
          } : {}
        })),
        more: all.length - shownNow.length
      };
    });
    const decided = dreamId === null ? new Map : this.candidatesDecided(dreamId);
    const candidates = dreamId === null ? [] : this.store.dreamChanges(dreamId).filter((c) => c.action === "belief-candidate" && c.undone === 0).map((c) => {
      const d = parseDetail(c.detail);
      return {
        id: `${dreamId}#${String(c.seq)}`,
        subject: typeof d["subject"] === "string" ? d["subject"] : "me",
        statement: typeof d["statement"] === "string" ? clipWire(d["statement"], REFLECT_TUNABLES.BELIEF_SHOWN_CHARS) : "",
        sources: stringIds(d["sources"])
      };
    }).filter((c) => c.statement.length > 0 && !decided.has(c.id) && !this.restsOnDeleted(c.sources));
    const room = REFLECT_TUNABLES.ROOM_CHARS * REFLECT_TUNABLES.BELIEF_SHARE;
    const section = { subjects, births: TUNABLES4.BELIEF_BIRTHS_PER_REFLECTION, ...candidates.length > 0 ? { candidates } : {} };
    const keep = REFLECT_TUNABLES.BELIEFS_KEPT_PER_SUBJECT;
    const pick = (floor, withMe) => {
      let at = -1;
      subjects.forEach((s, i) => {
        if (i === 0 && !withMe || s.beliefs.length <= floor)
          return;
        if (at === -1 || s.beliefs.length >= subjects[at].beliefs.length)
          at = i;
      });
      return at;
    };
    while (wireChars(JSON.stringify(section)) > room) {
      let at = pick(keep, true);
      if (at === -1)
        at = pick(0, false);
      if (at === -1)
        at = pick(0, true);
      if (at === -1)
        break;
      const subj = subjects[at];
      let weakest = 0;
      subj.beliefs.forEach((b, i) => {
        if (b.strength < subj.beliefs[weakest].strength)
          weakest = i;
      });
      subjects[at] = { ...subj, beliefs: subj.beliefs.filter((_, i) => i !== weakest), more: subj.more + 1 };
    }
    return section;
  }
  finishBeliefs(input, ctx) {
    const out = { births: [], filings: [], retire: [], adopt: [], adopted: new Map, tried: new Set };
    const sent = input.beliefs ?? null;
    if (sent === null)
      return out;
    const schemas = this.ctx.schemas;
    const off = schemas === undefined || !TUNABLES4.BELIEFS_BIRTH;
    const offPart = (id) => ({ id, ok: false, reason: "beliefs-off", detail: "Beliefs are off tonight: nothing was born, filed or retired." });
    const shownDetail = beliefsDetailOf(parseDetail(ctx.row.detail));
    const me = typeof shownDetail.beliefSelf === "string" ? shownDetail.beliefSelf : null;
    const subjects = new Set(shownDetail.beliefSubjects ?? []);
    const shownBeliefs = new Set(shownDetail.beliefsShown ?? []);
    const contestedShown = new Set(shownDetail.beliefsContested ?? []);
    const born = new Set([...stringIds(parseDetail(ctx.row.detail)["beliefsBorn"]), ...stringIds(parseDetail(ctx.row.detail)["beliefsAdopted"])]);
    const lived = (id) => {
      if (typeof id !== "string" || !ctx.shown.has(id))
        return "not-shown-or-gone";
      const r = this.store.row(id);
      if (r === undefined || !this.showable(r) || this.restsOnDeleted([id]))
        return "not-shown-or-gone";
      if (r.source === "dreamed" || r.source === "reflection")
        return "not-lived";
      if (isReaderHostRow(r))
        return "not-lived";
      return null;
    };
    const retireOne = (beliefId, why) => {
      if (schemas === undefined)
        return offPart(beliefId);
      if (!contestedShown.has(beliefId)) {
        return { id: beliefId, ok: false, reason: "not-contested", detail: `${beliefId} was not shown to this reflection as contested: only a contested belief is let go here.` };
      }
      let by;
      try {
        by = this.store.readProse(beliefId).meta["contested"]?.["by"];
      } catch {
        by = undefined;
      }
      if (typeof by !== "string")
        return { id: beliefId, ok: false, reason: "not-contested", detail: `${beliefId} carries no contested mark now.` };
      const w = this.words(why, ctx.session, T_WHY, true);
      if (!w.ok || w.text.length === 0)
        return { id: beliefId, ok: false, reason: "why-required", detail: "Say why it is let go, in a line." };
      const settled = settle(this.store, { holds: by, over: beliefId, how: "corrected", why: w.text, actor: "reflection", actorId: ctx.row.id });
      return settled.ok ? { id: beliefId, ok: true, reason: "retired" } : { id: beliefId, ok: false, reason: settled.reason, ...settled.detail === undefined ? {} : { detail: settled.detail } };
    };
    const bornSoFar = stringIds(parseDetail(ctx.row.detail)["beliefsBorn"]);
    for (const b of (sent.births ?? []).slice(0, 20)) {
      if (off) {
        out.births.push(offPart(null));
        continue;
      }
      const sch = schemas;
      if (bornSoFar.length >= TUNABLES4.BELIEF_BIRTHS_PER_REFLECTION) {
        out.births.push({ id: null, ok: false, reason: "limit-reached", detail: `A reflection births at most ${String(TUNABLES4.BELIEF_BIRTHS_PER_REFLECTION)} beliefs${ctx.again ? ", counting the earlier finish" : ""}; file support for one already held instead.` });
        continue;
      }
      const asked = typeof b.subject === "string" ? b.subject.trim() : "";
      const subject = asked === "me" || asked === "us" || me !== null && asked === me ? me : subjects.has(asked) ? asked : null;
      if (subject === null) {
        out.births.push({ id: null, ok: false, reason: "subject-not-shown", detail: `subject is "me" (for me or us) or an id from beliefs.subjects; "${asked}" is neither.` });
        continue;
      }
      const notes = [];
      const onMe = subject === me;
      const aboutAsked = b.about ?? (asked === "us" ? "us" : undefined);
      const about = onMe ? aboutAsked === "us" ? "us" : "me" : undefined;
      if (!onMe && aboutAsked !== undefined)
        notes.push("about is for a belief about me or us, on me; on another subject it was left off.");
      const w = this.words(oneLine(b.statement ?? ""), ctx.session, REFLECT_TUNABLES.MAX_BELIEF_CHARS);
      if (!w.ok || w.text.length === 0) {
        out.births.push({ id: null, ok: false, reason: "statement-required", detail: w.ok ? "A belief is one short claim, in statement." : w.detail });
        continue;
      }
      if (w.cut)
        notes.push(`The statement was kept to its first ${String(REFLECT_TUNABLES.MAX_BELIEF_CHARS)} characters.`);
      const cites = [...new Set(b.cites ?? [])];
      const good = cites.filter((c) => lived(c) === null);
      if (good.length === 0) {
        out.births.push({ id: null, ok: false, reason: "needs-a-lived-cite", detail: "A belief rests on lived memories you were shown: cite at least one (not a dream's words or a reflection's entry)." });
        continue;
      }
      if (good.length < cites.length)
        notes.push(`Not filed as support (not shown, gone, or not lived): ${cites.filter((c) => !good.includes(c)).join(", ")}.`);
      const pasted = good.find((c) => similarity(w.text, this.store.row(c)?.body ?? "") > TUNABLES4.BELIEF_PASTED);
      if (pasted !== undefined) {
        out.births.push({ id: null, ok: false, reason: "pasted-from-memory", detail: `The statement is ${pasted}'s own words: a belief is the claim the memories add up to, in a line of your own.` });
        continue;
      }
      const replaces = typeof b.replaces === "string" && b.replaces.length > 0 ? b.replaces : null;
      if (replaces !== null && !contestedShown.has(replaces)) {
        out.births.push({ id: replaces, ok: false, reason: "replaces-not-contested", detail: `${replaces} was not shown to this reflection as contested: only a contested belief is said better here; file to it instead.` });
        continue;
      }
      if (replaces !== null && sch.element(replaces)?.entityId !== subject) {
        out.births.push({ id: replaces, ok: false, reason: "replaces-other-subject", detail: `${replaces} is a belief about another subject than "${asked}".` });
        continue;
      }
      if (replaces !== null) {
        const evidence = new Set(this.store.supportOf(replaces).filter((r) => r.stance === "contrary").map((r) => r.memoryId));
        if (!good.some((c) => evidence.has(c))) {
          out.births.push({ id: replaces, ok: false, reason: "replaces-without-the-evidence", detail: `A replacement rests on what went against ${replaces}: cite one of its contestedBy memories.` });
          continue;
        }
      }
      const replacedText = replaces === null ? null : sch.element(replaces)?.statement ?? null;
      if (replaces !== null && replacedText !== null && similarity(w.text, replacedText) >= TUNABLES4.BELIEF_SAME_CLAIM && !negationDiffers(w.text, replacedText)) {
        out.births.push({ id: replaces, ok: false, reason: "replaces-same-claim", detail: `It says what ${replaces} says: a replacement says something else \u2014 or let it go with retire.` });
        continue;
      }
      const near = sch.nearestBelief(subject, w.text, replaces ?? undefined);
      if (near !== null) {
        out.births.push({ id: near.id, ok: false, reason: "near-duplicate", detail: `It says what ${near.id} says ("${clipWire(near.statement, 120)}"): file support for that one in beliefs.filings instead.` });
        continue;
      }
      const made = sch.addBelief({ entityId: subject, statement: w.text, day: ctx.day, birthRoute: "reflection", channel: "authored", groundedIn: good, ...about === undefined ? {} : { about } });
      if (!made.ok || made.id === null) {
        out.births.push({ id: null, ok: false, reason: made.reason });
        continue;
      }
      born.add(made.id);
      bornSoFar.push(made.id);
      this.noteBorn(ctx.row.id, bornSoFar);
      const routes = [];
      for (const c of good) {
        const f = sch.fileSupport({ beliefId: made.id, memoryId: c, stance: "support", day: ctx.day });
        if (f.ok && f.route !== null)
          routes.push(f.route);
      }
      notes.unshift(`Born weak, backed by ${String(routes.length)} ${routes.length === 1 ? "memory" : "memories"} (${routes.join(", ")}).`);
      if (replaces !== null) {
        const r = retireOne(replaces, `said better by ${made.id}`);
        notes.push(r.ok ? `${replaces} was let go: ${made.id} says it better.` : `${replaces} was not let go (${r.reason}).`);
        if (r.ok)
          out.retire.push(r);
      }
      out.births.push({ id: made.id, ok: true, reason: "born", note: notes.join(" ") });
    }
    for (const f of (sent.filings ?? []).slice(0, 50)) {
      const beliefId = typeof f.belief === "string" ? f.belief : null;
      if (off) {
        out.filings.push(offPart(beliefId));
        continue;
      }
      const sch = schemas;
      if (ctx.used("beliefFilings") + out.filings.filter((x) => x.ok && x.reason === "filed").length >= REFLECT_TUNABLES.LIMITS.beliefFilings) {
        out.filings.push({ id: beliefId, ok: false, reason: "limit-reached", detail: this.limitDetail("beliefFilings", ctx.again) });
        continue;
      }
      if (beliefId === null || !(shownBeliefs.has(beliefId) || born.has(beliefId))) {
        out.filings.push({ id: beliefId, ok: false, reason: "belief-not-shown", detail: "belief is the id of a belief in beliefs.subjects, or one born in this finish." });
        continue;
      }
      if (f.stance !== "support" && f.stance !== "contrary") {
        out.filings.push({ id: beliefId, ok: false, reason: "stance-is-support-or-contrary", detail: 'stance is "support" (it backs the belief) or "contrary" (it goes against it).' });
        continue;
      }
      const bad = lived(f.memory);
      if (bad !== null) {
        out.filings.push({ id: beliefId, ok: false, reason: bad, detail: bad === "not-lived" ? `${String(f.memory)} is a dream's words or a reflection's entry: only what was lived backs a belief.` : this.notCitable(typeof f.memory === "string" ? f.memory : null, ctx.shown) });
        continue;
      }
      const r = sch.fileSupport({ beliefId, memoryId: f.memory, stance: f.stance, day: ctx.day });
      if (r.reason === "already-counted") {
        out.filings.push({ id: beliefId, ok: true, reason: "already-counted", note: `${String(f.memory)} was counted for this belief already: a memory counts once.` });
        continue;
      }
      out.filings.push(r.ok ? {
        id: beliefId,
        ok: true,
        reason: "filed",
        note: `${String(f.memory)} counted ${f.stance === "support" ? "for" : "against"} it as ${String(r.route)} (${String(Math.round(r.weight * 100) / 100)})${r.revision?.contested === true ? "; it is now contested" : ""}.${r.note === undefined ? "" : ` ${r.note}`}`
      } : { id: beliefId, ok: false, reason: r.reason });
    }
    const offered = new Map(stringIdsPairs(parseDetail(ctx.row.detail)["beliefCandidates"]));
    const decidedBefore = ctx.row.dream_id === null ? new Map : this.candidatesDecided(ctx.row.dream_id);
    for (const a of (sent.adopt ?? []).slice(0, 10)) {
      const cid = typeof a.candidate === "string" ? a.candidate : null;
      if (off) {
        out.adopt.push(offPart(cid));
        continue;
      }
      const sch = schemas;
      const cand = cid === null ? undefined : offered.get(cid);
      if (cid === null || cand === undefined || cand.statement === "" || this.restsOnDeleted(cand.sources)) {
        out.adopt.push({ id: cid, ok: false, reason: "candidate-not-shown", detail: "candidate is an id from beliefs.candidates (tonight's dream's)." });
        continue;
      }
      const was = out.adopted.get(cid) ?? decidedBefore.get(cid);
      if (was !== undefined) {
        out.adopt.push(was === "let-go" ? { id: cid, ok: false, reason: "let-go", detail: `${cid} was let go when an earlier finish closed without adopting it.` } : { id: cid, ok: false, reason: "already-adopted", detail: `${cid} was adopted already, as ${was}: file to that belief in beliefs.filings instead.` });
        continue;
      }
      out.tried.add(cid);
      const asked = (typeof a.subject === "string" && a.subject.trim().length > 0 ? a.subject : cand.subject).trim();
      const byName = [...subjects].find((sid) => sch.entity(sid)?.name.toLowerCase() === asked.toLowerCase());
      const subject = asked === "me" || asked === "us" || me !== null && asked === me ? me : subjects.has(asked) ? asked : byName ?? null;
      if (subject === null) {
        out.adopt.push({ id: cid, ok: false, reason: "subject-not-shown", detail: `"${asked}" is not a subject shown in beliefs.subjects: name one ("me", "us", or a subject's id) in subject.` });
        continue;
      }
      const w = this.words(oneLine(typeof a.statement === "string" && a.statement.trim().length > 0 ? a.statement : cand.statement), ctx.session, REFLECT_TUNABLES.MAX_BELIEF_CHARS);
      if (!w.ok || w.text.length === 0) {
        out.adopt.push({ id: cid, ok: false, reason: "statement-required", detail: w.ok ? "The belief is one short claim." : w.detail });
        continue;
      }
      const good = cand.sources.filter((c) => lived(c) === null);
      const pastedFrom = good.find((c) => similarity(w.ok ? w.text : "", this.store.row(c)?.body ?? "") > TUNABLES4.BELIEF_PASTED);
      if (pastedFrom !== undefined) {
        out.adopt.push({ id: cid, ok: false, reason: "pasted-from-memory", detail: `It is ${pastedFrom}'s own words: adopt it with a statement of your own.` });
        continue;
      }
      if (good.length === 0) {
        out.adopt.push({ id: cid, ok: false, reason: "needs-a-lived-cite", detail: "None of its sources is a lived memory still standing: nothing would back it." });
        continue;
      }
      const near = sch.nearestBelief(subject, w.text);
      if (near !== null) {
        out.adopt.push({ id: near.id, ok: false, reason: "near-duplicate", detail: `It says what ${near.id} says ("${clipWire(near.statement, 120)}"): file its sources to that one in beliefs.filings instead.` });
        continue;
      }
      const about = subject === me ? asked === "us" ? "us" : "me" : undefined;
      const made = sch.addBelief({ entityId: subject, statement: w.text, day: ctx.day, birthRoute: "dream", channel: "authored", groundedIn: good, fromCandidate: cid, ...about === undefined ? {} : { about } });
      if (!made.ok || made.id === null) {
        out.adopt.push({ id: cid, ok: false, reason: made.reason });
        continue;
      }
      born.add(made.id);
      out.adopted.set(cid, made.id);
      out.tried.delete(cid);
      for (const c of good)
        sch.fileSupport({ beliefId: made.id, memoryId: c, stance: "support", day: ctx.day });
      out.adopt.push({ id: cid, ok: true, reason: "adopted", note: `Born weak as ${made.id}, backed by ${String(good.length)} of its sources.` });
      out.births.push({ id: made.id, ok: true, reason: "adopted-from-dream" });
    }
    for (const x of (sent.retire ?? []).slice(0, 20)) {
      const beliefId = typeof x.belief === "string" ? x.belief : null;
      if (off) {
        out.retire.push(offPart(beliefId));
        continue;
      }
      if (beliefId === null) {
        out.retire.push({ id: null, ok: false, reason: "belief-required", detail: "belief is the id of a contested belief in beliefs.subjects." });
        continue;
      }
      out.retire.push(retireOne(beliefId, x.why ?? ""));
    }
    return out;
  }
  noteBorn(reflection, born) {
    const row = this.store.reflection(reflection);
    if (row === undefined)
      return;
    this.store.updateReflection(reflection, { detail: { ...parseDetail(row.detail), beliefsBorn: [...born] } });
  }
  limitDetail(part, again) {
    return `A reflection records at most ${String(REFLECT_TUNABLES.LIMITS[part])} ${part === "about" ? "about marks" : part === "core" ? "core decisions" : part === "beliefFilings" ? "belief filings" : part}${again ? ", counting the earlier finish" : ""}.`;
  }
  handBack(row, share, nothingMuch, page, tellAlso = [], closeHow = null) {
    const who = this.ctx.ownerName() ?? "the owner";
    const dreamLine = row.dream_id === null ? null : this.ctx.dreamLine(row.dream_id);
    const head = dreamLine ?? `${reflectionOpener(row.id)} I reflected for a few minutes.`;
    const pageLine = page ? " I rewrote my self page." : "";
    if (share === null) {
      const also = tellAlso.length === 0 ? "" : ` Tell ${who} in your own words: ${tellAlso.join(" ")}`;
      return `${head}
${reflectionOpener(row.id)} I reflected afterwards${nothingMuch ? " \u2014 nothing much tonight" : ""}; nothing to share this morning.${pageLine}${also}`;
    }
    return `${head}
${reflectionOpener(row.id)} I reflected afterwards.${pageLine} Morning share for ${who} \u2014 tell it in your own words, as a telling ("While I slept I dreamed\u2026", "I've been thinking\u2026"), tentatively where it is about ${who}. ` + `Once you have told it, the counterparts reflect tool's phase "told", reflection: ${row.id}, marks it told, so another session does not carry it and tell it again.${closeHow === null ? "" : ` ${closeHow}`}
${share}`;
  }
  told(input) {
    if (this.ctx.observer)
      return { ok: false, reason: "observer", cited: 0 };
    const row = this.store.reflection(input.reflection);
    if (row === undefined)
      return { ok: false, reason: "unknown-reflection", cited: 0 };
    if (row.share_state === "told")
      return { ok: false, reason: "already-told", cited: 0 };
    if (row.share_state !== "offered" && row.share_state !== "carried")
      return { ok: false, reason: "no-share", cited: 0 };
    this.store.updateReflection(row.id, { shareState: "told", shareSession: input.session });
    const cited = this.toldOnCites(row);
    this.record("reflection.told", row.id, { cited, via: "tool" });
    return { ok: true, reason: "told", cited };
  }
  toldOnCites(row) {
    const day = this.store.livedDay();
    const ids = parseIds(row.share_cites);
    for (const id of ids) {
      if (this.store.row(id) === undefined)
        continue;
      this.store.appendCoreEvent({ memoryId: id, action: "told", day, reason: row.id, dreamId: row.dream_id, actor: "session" });
    }
    return ids.length;
  }
  close(input) {
    if (this.ctx.observer)
      return { ok: false, reason: "observer" };
    const row = this.store.reflection(input.reflection);
    if (row === undefined)
      return { ok: false, reason: "unknown-reflection" };
    const d = parseDetail(row.detail);
    const proposed = new Set(stringIds(d["closeProposed"]));
    if (proposed.size === 0)
      return { ok: false, reason: "nothing-proposed" };
    const ids = [...new Set(input.ids)].filter((x) => typeof x === "string" && x.length > 0);
    if (ids.length === 0)
      return { ok: false, reason: "ids-required" };
    const closed = [];
    const already = [];
    const refused = [];
    for (const id of ids) {
      if (!proposed.has(id)) {
        refused.push({ id, reason: "not-proposed" });
        continue;
      }
      const r = this.store.row(id);
      if (r === undefined) {
        refused.push({ id, reason: "gone" });
        continue;
      }
      let open = false;
      try {
        open = this.store.readProse(id).meta[UNRESOLVED_META_KEY] === true;
      } catch {
        refused.push({ id, reason: "unreadable" });
        continue;
      }
      if (!open) {
        already.push(id);
        continue;
      }
      const why = threadGuard(r);
      if (why !== null) {
        refused.push({ id, reason: why });
        continue;
      }
      try {
        this.store.revise(id, { meta: { [UNRESOLVED_META_KEY]: false }, reason: "thread-closed" });
        closed.push(id);
      } catch (err) {
        refused.push({ id, reason: `failed: ${String(err.message ?? err).slice(0, 120)}` });
      }
    }
    if (closed.length > 0) {
      const fresh = this.store.reflection(row.id);
      const detail = parseDetail(fresh?.detail ?? row.detail);
      detail["closed"] = [...new Set([...stringIds(detail["closed"]), ...closed])];
      this.store.updateReflection(row.id, { detail });
    }
    this.record("reflection.closed", row.id, { closed: closed.length, already: already.length, refused: refused.length, session: input.session });
    return { ok: true, closed, already, refused };
  }
  reopen(input) {
    if (this.ctx.observer)
      return { ok: false, reason: "observer" };
    let only = null;
    if (typeof input.reflection === "string" && input.reflection.length > 0) {
      only = this.store.reflection(input.reflection) ?? null;
      if (only === null)
        return { ok: false, reason: "unknown-reflection" };
      if (selfClosedOf(parseDetail(only.detail)["selfClosed"]).length === 0)
        return { ok: false, reason: "nothing-closed" };
    }
    const ids = [...new Set(input.ids)].filter((x) => typeof x === "string" && x.length > 0);
    if (ids.length === 0)
      return { ok: false, reason: "ids-required" };
    const reopened = [];
    const already = [];
    const refused = [];
    const byReflection = new Map;
    const notMine = only === null ? "not-closed-by-a-reflection" : "not-closed-by-this-reflection";
    for (const id of ids) {
      const r = this.store.row(id);
      let meta;
      try {
        meta = r === undefined ? {} : this.store.readProse(id).meta;
      } catch {
        refused.push({ id, reason: "unreadable" });
        continue;
      }
      if (only === null && r !== undefined && (nightClosedOf(meta) !== null || reopenedFromNight(meta))) {
        if (meta[UNRESOLVED_META_KEY] === true) {
          already.push(id);
          continue;
        }
        const why2 = threadGuard(r);
        if (why2 !== null) {
          refused.push({ id, reason: why2 });
          continue;
        }
        try {
          if (nightClosedOf(meta) === null)
            already.push(id);
          else if (reopenNightClosed(this.store, id, { by: "reopen", session: input.session, restoreFlag: true }))
            reopened.push(id);
          else
            refused.push({ id, reason: notMine });
        } catch (err) {
          refused.push({ id, reason: `failed: ${String(err.message ?? err).slice(0, 120)}` });
        }
        continue;
      }
      const named = isRecord(meta[THREAD_CLOSED_BY_META_KEY]) ? meta[THREAD_CLOSED_BY_META_KEY]["reflection"] : null;
      const closer = only ?? (typeof named === "string" ? this.store.reflection(named) ?? null : null);
      if (closer === null || !selfClosedOf(parseDetail(closer.detail)["selfClosed"]).some((x) => x.id === id)) {
        refused.push({ id, reason: notMine });
        continue;
      }
      if (r === undefined) {
        refused.push({ id, reason: "gone" });
        continue;
      }
      if (meta[UNRESOLVED_META_KEY] === true) {
        already.push(id);
        continue;
      }
      const why = threadGuard(r);
      if (why !== null) {
        refused.push({ id, reason: why });
        continue;
      }
      try {
        this.store.revise(id, { meta: { [UNRESOLVED_META_KEY]: true, [THREAD_REOPENED_BY_META_KEY]: closer.id }, reason: "thread-reopened" });
        reopened.push(id);
        byReflection.set(closer.id, [...byReflection.get(closer.id) ?? [], id]);
      } catch (err) {
        refused.push({ id, reason: `failed: ${String(err.message ?? err).slice(0, 120)}` });
      }
    }
    for (const [rid, back] of byReflection) {
      const fresh = this.store.reflection(rid);
      if (fresh === undefined)
        continue;
      const detail = parseDetail(fresh.detail);
      detail["reopened"] = [...new Set([...stringIds(detail["reopened"]), ...back])];
      this.store.updateReflection(rid, { detail });
      this.record("reflection.reopened", rid, { reopened: back.length, session: input.session });
    }
    if (byReflection.size === 0) {
      this.record("reflection.reopened", only?.id ?? ids[0] ?? "", { reopened: 0, already: already.length, refused: refused.length, session: input.session });
    }
    return { ok: true, reopened, already, refused };
  }
  shareHeld(row) {
    const s = this.ctx.shares;
    if (s === undefined)
      return null;
    if (this.sharesOff())
      return { reason: "host-off", detail: "The host has the morning share off, so none is offered; the entry and everything else stand." };
    const cap = s.perWeek;
    if (typeof cap !== "number" || !Number.isFinite(cap) || cap < 0)
      return null;
    const until = row.date !== null && isDay(row.date) ? row.date : this.store.today();
    const since = addDays(until, -(REFLECT_TUNABLES.SHARE_WEEK_DAYS - 1));
    let told = 0;
    for (const r of this.store.reflections({ limit: 200 })) {
      if (r.id === row.id || r.date === null || r.date < since || r.date > until)
        continue;
      if (r.share !== null && (r.share_state === "offered" || r.share_state === "told" || r.share_state === "carried"))
        told += 1;
    }
    if (told < Math.floor(cap))
      return null;
    return {
      reason: "weekly-cap",
      detail: `The host allows ${String(Math.floor(cap))} morning share${Math.floor(cap) === 1 ? "" : "s"} a week and ${String(told)} ${told === 1 ? "was" : "were"} offered in the last ${String(REFLECT_TUNABLES.SHARE_WEEK_DAYS)} days, so none is offered tonight; the entry and everything else stand.`
    };
  }
  sharesOff() {
    const s = this.ctx.shares;
    if (s === undefined)
      return false;
    return s.mode === "off" || typeof s.perWeek === "number" && s.perWeek >= 0 && s.perWeek < 1;
  }
  pendingShare(input) {
    if (this.ctx.observer || this.sharesOff())
      return null;
    const row = this.store.reflectionsWithShare("offered", 1)[0];
    if (row === undefined || row.share === null || row.session === input.session)
      return null;
    return row;
  }
  carryLine(input) {
    if (this.ctx.observer || this.sharesOff())
      return null;
    const row = this.store.reflection(input.reflection);
    if (row === undefined || row.share_state !== "offered" || row.share === null)
      return null;
    if (!this.store.updateReflection(row.id, { shareState: "told", shareSession: input.session, ifShareState: "offered", detail: { ...parseDetail(row.detail), toldVia: "carry" } }))
      return null;
    const cited = this.toldOnCites(row);
    this.record("reflection.told", row.id, { cited, via: "carry" });
    const who = this.ctx.ownerName() ?? "the owner";
    const when = row.date ?? "recently";
    const d = parseDetail(row.detail);
    const reopened = new Set(stringIds(d["reopened"]));
    const close = this.closeHow(row.id, stringIds(d["closeProposed"]), selfClosedOf(d["selfClosed"]).map((x) => x.id).filter((x) => !reopened.has(x)));
    const core = typeof d["coreLine"] === "string" ? coreHow(coreDecidedOf(d["coreDecided"]), who) : null;
    const asked = joinProposalOf(d["joinProposed"]);
    const join = asked === null || d["joined"] !== undefined ? null : joinHow(row.id, asked, who);
    return `Counterparts: after reflecting on ${when}, you left a morning share for ${who} that was never told. At a natural moment \u2014 not mid-task \u2014 tell it in your own words, as a telling ("When I last reflected\u2026"), tentatively where it is about ${who}. ` + `${CARRIED_TOLD_NOTE}${close === null ? "" : ` ${close}`}${core === null ? "" : ` ${core}`}${join === null ? "" : ` ${join}`} The share: ${row.share}`;
  }
  joinRested(current) {
    const out = new Set;
    for (const r of this.store.reflections({ limit: DREAM_TUNABLES.PROJECT_JOIN_REST + 1 }).filter((x) => x.id !== current).slice(0, DREAM_TUNABLES.PROJECT_JOIN_REST)) {
      const p = joinProposalOf(parseDetail(r.detail)["joinProposed"]);
      if (p !== null)
        out.add(pairKey(p.into, p.folder));
    }
    return out;
  }
  joinProposal(reflection) {
    const row = this.store.reflection(reflection);
    if (row === undefined)
      return null;
    const d = parseDetail(row.detail);
    return d["joined"] !== undefined ? null : joinProposalOf(d["joinProposed"]);
  }
  recordJoined(reflection, project, session) {
    if (this.ctx.observer)
      return;
    const row = this.store.reflection(reflection);
    if (row === undefined)
      return;
    const detail = { ...parseDetail(row.detail), joined: { project, session, day: this.store.livedDay() } };
    this.store.updateReflection(row.id, { detail });
    this.record("reflection.project.joined", row.id, { project });
  }
  list(limit = 20) {
    return this.store.reflections({ limit });
  }
  show(id) {
    return this.store.reflection(id) ?? null;
  }
  questionsFor(afterDream) {
    const pool = REFLECT_QUESTIONS.filter((q) => afterDream || q.afterDream !== true);
    const n = this.store.reflections({ limit: 1000 }).length;
    const who = this.ctx.ownerName() ?? "the owner";
    const out = [];
    const start = n * REFLECT_TUNABLES.QUESTIONS % pool.length;
    for (let i = 0;i < Math.min(REFLECT_TUNABLES.QUESTIONS, pool.length); i += 1) {
      const q = pool[(start + i) % pool.length];
      if (q !== undefined)
        out.push(q.text.replaceAll("{owner}", who));
    }
    return out;
  }
  compose(id, dreamId, questions, day, at, folderOn) {
    const T = REFLECT_TUNABLES;
    const order = DREAM_TUNABLES.REFLECT_ROOM_ORDER;
    const P = order ? { dreamed: 10, becameCore: 10, core: 9, candidates: 8, felt: 7 } : { dreamed: 5, becameCore: 5, core: 4, candidates: 2, felt: 1 };
    const denied = new Set(this.store.deniedIds());
    const priority = new Map;
    const views = new Map;
    const see = (mid) => {
      if (!views.has(mid)) {
        const row = denied.has(mid) ? undefined : this.store.row(mid);
        views.set(mid, row === undefined || !this.showable(row) || row.source === "reflection" || isTold(row) ? null : this.view(row));
      }
      return views.get(mid) ?? null;
    };
    const take = (base) => (mid) => {
      if (see(mid) === null)
        return false;
      const p = base * 10 + emotionalIntensity(this.store.physicsOf(mid));
      priority.set(mid, Math.max(priority.get(mid) ?? -Infinity, p));
      return true;
    };
    let dreamed = null;
    if (dreamId !== null) {
      const dream = this.store.dream(dreamId);
      const changes = this.store.dreamChanges(dreamId).filter((c) => c.undone === 0);
      const gists = changes.filter((c) => c.action === "gist" && c.ref !== null).map((c) => c.ref).filter(take(P.dreamed));
      const nominations = this.store.coreEvents({ action: "nominated" }).filter((e) => e.dream_id === dreamId && take(P.dreamed)(e.memory_id)).map((e) => ({ id: e.memory_id, why: e.reason }));
      dreamed = {
        title: dream?.title ?? null,
        journal: dream?.journal == null ? null : clipWire(dream.journal, T.JOURNAL_CHARS),
        gists,
        nominations
      };
    }
    const core = [];
    const candidates = [];
    const felt = [];
    const recent = [];
    const unmarked = [];
    const people = [];
    const withFeelings = new Set(this.store.feelingsLive().map((x) => x.memory_id));
    const owners = ownerNames(this.store);
    const reflectedOpen = acceptsReflectedFeeling(this.store);
    for (const mid of this.store.list({ type: "memory", archived: false })) {
      if (denied.has(mid))
        continue;
      const row = this.store.row(mid);
      if (row === undefined || !this.showable(row) || row.source === "dreamed" || row.source === "reflection" || isTold(row))
        continue;
      const f = emotionalIntensity(this.store.physicsOf(mid));
      if (row.birth_day >= day - T.CHAPTER_DAYS && !isJournalCopy(row))
        recent.push({ id: mid, felt: f, at: row.created_at ?? 0 });
      if ((row.about ?? null) === null && isWorkMemory({ about: null, kind: row.kind, originScope: row.origin_scope, journal: isJournalCopy(row) }) && folderIsOn(row.origin_scope, folderOn)) {
        unmarked.push({ id: mid, kind: row.kind, title: row.title, body: row.body, uses: row.uses, createdAt: row.created_at ?? 0, felt: withFeelings.has(mid) });
      }
      if (row.kind === "person")
        people.push({ title: row.title, meta: row.meta });
      if (row.promoted_identity === 1) {
        core.push({ id: mid, felt: f });
        continue;
      }
      const candidate = (aboutMe(this.store, row) || selfRelevantFeeling(this.store, row, reflectedOpen)) && !this.store.coreDemoted(mid);
      if (candidate)
        candidates.push({ id: mid, felt: f, at: row.created_at ?? 0 });
      if (f > 0 && (candidate || KINDS_FELT.includes(row.kind)))
        felt.push({ id: mid, felt: f });
    }
    const byFelt = (a, b) => b.felt - a.felt || (a.id < b.id ? -1 : 1);
    const coreIds = core.sort(byFelt).map((c) => c.id).filter(take(P.core));
    const candidatesAll = candidates.sort((a, b) => b.felt - a.felt || b.at - a.at || (a.id < b.id ? -1 : 1)).map((c) => c.id).filter((x) => !coreIds.includes(x) && see(x) !== null);
    const candidateIds = (DREAM_TUNABLES.REFLECT_CANDIDATES_CAP ? this.capCandidates(id, candidatesAll) : candidatesAll).filter(take(P.candidates));
    const candidatesMore = candidatesAll.length - candidateIds.length;
    const feltAll = felt.sort(byFelt).map((c) => c.id).filter((x) => !candidateIds.includes(x));
    const feltIds = feltAll.slice(0, T.FELT).filter(take(P.felt));
    const recentIds = recent.sort((a, b) => b.felt - a.felt || b.at - a.at || (a.id < b.id ? -1 : 1)).map((c) => c.id).filter(take(3));
    const mindRead = mindRanked(this.store, {
      today: at,
      day,
      showable: (row) => !denied.has(row.id) && this.showable(row),
      ...this.ctx.closed === undefined ? {} : { closed: this.ctx.closed() }
    });
    const onMind = mindRead.items.filter((item) => item.ids.every(take(3)));
    const becameCore = this.becameCoreUnsaid().filter(take(P.becameCore));
    const offeredLately = this.store.reflections({ limit: CORE_ASK_LOOKBACK + 1 }).filter((r) => r.id !== id).slice(0, CORE_ASK_LOOKBACK).map((r) => new Set(stringIds(parseDetail(r.detail)["coreOffered"])));
    const reconsidering = coreAsks(this.store, day, (mid) => see(mid) !== null, offeredLately).filter((r) => take(6)(r.id)).map((r) => r.pair === undefined || take(6)(r.pair.other) ? r : { id: r.id, reason: r.reason, waited: r.waited });
    const weeks = feelingWeeks(this.store, at, (r) => !denied.has(r.id) && this.showable(r));
    const weeksRest = weeks === null ? [] : weeks.restsOn.filter(take(3));
    const lately = new Set(this.store.reflections({ limit: T.UNMARKED_REST_NIGHTS + 1 }).filter((r) => r.id !== id).slice(0, T.UNMARKED_REST_NIGHTS).flatMap((r) => {
      const u = parseDetail(r.detail)["unmarked"];
      return Array.isArray(u) ? u.filter((x) => typeof x === "string") : [];
    }));
    for (const cid of this.store.list({ type: "schema", kind: "person", archived: false })) {
      const card = this.store.row(cid);
      if (card !== undefined)
        people.push({ title: card.title, meta: card.meta });
    }
    const unmarkedIds = orderUnmarked(unmarked, { owner: owners, people: personNames(people, owners) }, lately, T.UNMARKED).filter(take(2));
    const staleOpen = this.staleOpen(id, day, see);
    const settlesOpen = this.settlesOpen(id, day, see, new Set(staleOpen.map((x) => x.id)));
    const holdsOpen = this.holdsOpen(id, day, see);
    const uncarried = this.noLongerCarried(id, day);
    const lookBack = this.ctx.lookBack === undefined || this.ctx.pageWrites === false ? undefined : this.lookBackOffer(id, day, see);
    const lineCost = (mid) => {
      const v = see(mid);
      return FIT_TUNABLES.OVERHEAD + wireChars(v.whole.length <= v.line.length ? v.whole : v.line);
    };
    const offerRoom = unmarkedIds.reduce((n, mid) => n + lineCost(mid), 0);
    const dreamSaw = [];
    const longView = order ? [...new Set([...dreamed?.gists ?? [], ...(dreamed?.nominations ?? []).map((n) => n.id), ...becameCore, ...coreIds, ...candidateIds, ...feltIds])] : [];
    if (order && dreamId !== null) {
      const dream = this.store.dream(dreamId);
      const fresh = this.dreamFresh(dreamId, dream, day);
      const skip = new Set(longView);
      const changed = [];
      for (const c of this.store.dreamChanges(dreamId)) {
        if (c.undone !== 0 || !SAW_CHANGED.has(c.action))
          continue;
        for (const ref of [c.ref, c.ref2])
          if (ref !== null && !changed.includes(ref))
            changed.push(ref);
      }
      for (const mid of changed) {
        if (skip.has(mid) || fresh.has(mid) || this.store.row(mid)?.archived === 1)
          continue;
        const line = this.sawLine(mid, denied);
        if (line === null)
          continue;
        dreamSaw.push(line);
        skip.add(mid);
      }
      let older = 0;
      for (const mid of dream === undefined ? [] : parseIds(dream.shown)) {
        if (older >= DREAM_TUNABLES.SAW_OLDER)
          break;
        if (skip.has(mid) || fresh.has(mid))
          continue;
        const line = this.sawLine(mid, denied);
        if (line === null)
          continue;
        dreamSaw.push(line);
        skip.add(mid);
        older += 1;
      }
    } else if (dreamId !== null) {
      const dream = this.store.dream(dreamId);
      const ids = dream === undefined ? [] : parseIds(dream.shown);
      for (const c of this.store.dreamChanges(dreamId)) {
        if ((c.action === "merge" || c.action === "gist") && c.undone === 0 && c.ref !== null)
          ids.push(c.ref);
      }
      for (const mid of [...new Set(ids)]) {
        const line = this.sawLine(mid, denied);
        if (line !== null)
          dreamSaw.push(line);
      }
    }
    const chaptersFit = order ? this.recentChapters(day, DREAM_TUNABLES.REFLECT_CHAPTER_CHARS, true) : this.recentChapters(day, T.ROOM_CHARS * T.CHAPTER_SHARE);
    const timeline = order && SELF_TUNABLES.DAY_SUMMARY ? this.timeline(at, dreamId) : undefined;
    const beliefs = this.beliefsInPlay(day, [...priority.keys()], dreamId);
    const spine = SELF_TUNABLES.CORE_FROM_BELIEFS ? coreFromBeliefs(this.store, day).elements.map((b) => ({
      id: b.id,
      statement: clipWire(b.statement, REFLECT_TUNABLES.BELIEF_SHOWN_CHARS),
      ...b.about === null ? {} : { about: b.about },
      strength: Math.round(b.strength * 100) / 100,
      memories: b.memories,
      days: b.days
    })) : null;
    for (const s of beliefs?.subjects ?? [])
      for (const x of s.beliefs)
        for (const m of x.contestedBy ?? [])
          take(5)(m);
    const page = this.ctx.page();
    const setDownBack = this.ctx.pageWrites === false ? null : setDownsBackLines(setDownsTouched(this.store, { page, lane: SELF_TUNABLES.PAGE_SPLIT ? "core" : null, core: PAGE_CORE_HEADING }), (x) => x.replace(/\s+/g, " ").trim());
    const earlier = this.store.reflections({ limit: T.EARLIER + 4 }).filter((r) => r.state === "reflected" && r.entry !== null && r.id !== id).slice(0, T.EARLIER).map((r) => ({ date: r.date, entry: clipWire(r.entry ?? "", T.EARLIER_CHARS) }));
    const spent = chaptersFit.used + (timeline === undefined ? 0 : timelineChars(timeline)) + wireChars(page ?? "") + wireChars(dreamed?.journal ?? "") + earlier.reduce((n, e) => n + wireChars(e.entry), 0) + dreamSaw.reduce((n, s) => n + wireChars(s.text) + 30, 0) + staleOpen.reduce((n, s) => n + wireChars(s.text) + wireChars(s.settlesWhen ?? "") + 40, 0) + settlesOpen.reduce((n, s) => n + wireChars(s.text) + wireChars(s.settlesWhen) + 40, 0) + holdsOpen.reduce((n, s) => n + wireChars(s.text) + wireChars(s.holdsUntil) + 30, 0) + (lookBack ?? []).reduce((n, s) => n + wireChars(s.text) + 60, 0) + (beliefs === null ? 0 : wireChars(JSON.stringify(beliefs))) + (spine === null ? 0 : wireChars(JSON.stringify(spine)));
    const avail = Math.max(0, T.ROOM_CHARS - spent - REFLECT_FURNITURE);
    const candOf = (mid, p) => {
      const v = see(mid);
      return { id: mid, priority: p, line: v.line, whole: v.whole };
    };
    const sawIds = new Set(order ? dreamSaw.map((s) => s.id) : []);
    const cands = [...priority].filter(([mid]) => !sawIds.has(mid)).map(([mid, p]) => candOf(mid, p));
    const thinIn = (f) => new Set([...f.waiting, ...f.placed.filter((p) => p.fidelity === "id").map((p) => p.id)]);
    const plain = fit(cands, { room: avail, excerptChars: T.DETAIL_CHARS });
    let fitted = plain;
    if (order && [...longView, ...unmarkedIds].some((x) => thinIn(plain).has(x))) {
      const longRoom = longView.reduce((n, mid) => n + lineCost(mid), 0);
      const offerReserve = Math.min(offerRoom, Math.max(avail, unmarkedOfferCap()));
      const room = Math.max(0, avail - longRoom - offerReserve);
      const shared = fit(cands, { room, excerptChars: T.DETAIL_CHARS });
      const thin = thinIn(shared);
      const rescueLong = longView.filter((x) => thin.has(x));
      const spare = Math.max(0, room - shared.used);
      const long = fit(rescueLong.map((mid) => candOf(mid, priority.get(mid) ?? 0)), { room: longRoom + spare, excerptChars: T.DETAIL_CHARS, least: "line" });
      const merged = mergeFits(shared, long);
      const thin2 = thinIn(merged);
      const rescueOffer = unmarkedIds.filter((x) => thin2.has(x) && !rescueLong.includes(x));
      const offer = fit(rescueOffer.map((mid) => candOf(mid, 0)), { room: offerReserve + Math.max(0, longRoom + spare - long.used), excerptChars: T.DETAIL_CHARS, least: "line" });
      fitted = mergeFits(merged, offer);
    } else if (!order && unmarkedIds.some((x) => thinIn(plain).has(x))) {
      const reserve = Math.min(offerRoom, avail);
      const room = avail - reserve;
      const shared = fit(cands, { room, excerptChars: T.DETAIL_CHARS });
      const thin = thinIn(shared);
      const rescue = unmarkedIds.filter((x) => thin.has(x));
      const offer = fit(rescue.map((mid) => candOf(mid, 0)), { room: reserve + Math.max(0, room - shared.used), excerptChars: T.DETAIL_CHARS, least: "line" });
      fitted = mergeFits(shared, offer);
    }
    const left = new Set(fitted.waiting);
    const kept = (x) => !left.has(x);
    const memories = {};
    for (const p of fitted.placed)
      memories[p.id] = this.item(see(p.id).row, p);
    const o = offeredOf(fitted.placed);
    const offered = {
      whole: [...o.whole, ...chaptersFit.offered.whole],
      excerpt: [...o.excerpt, ...chaptersFit.offered.excerpt],
      line: [...o.line, ...chaptersFit.offered.line, ...dreamSaw.map((s) => s.id)],
      id: [...o.id, ...chaptersFit.offered.id]
    };
    const bundle = {
      reflection: id,
      dream: dreamId,
      date: at,
      owner: this.ctx.ownerName(),
      questions,
      dreamed: dreamed === null ? null : { ...dreamed, gists: dreamed.gists.filter(kept), nominations: dreamed.nominations.filter((n) => kept(n.id)) },
      dreamSaw,
      parts: null,
      selfPage: page,
      ...setDownBack === null ? {} : { setDownBack },
      ...timeline === undefined ? {} : { timeline },
      chapters: chaptersFit.chapters,
      ...order ? { chaptersAs: "summaries" } : {},
      earlier,
      onMind: onMind.filter((item) => item.ids.every(kept)),
      ...mindRead.more > 0 ? { onMindMore: mindRead.more } : {},
      core: coreIds.filter(kept),
      ...spine === null ? {} : { spine },
      candidates: candidateIds.filter(kept),
      ...candidatesMore > 0 ? { candidatesMore } : {},
      felt: feltIds.filter(kept),
      recent: recentIds.filter(kept),
      becameCore: becameCore.filter(kept),
      reconsidering: reconsidering.filter((r) => kept(r.id)).map((r) => r.pair === undefined || kept(r.pair.other) ? r : { id: r.id, reason: r.reason, waited: r.waited }),
      feelingWeeks: weeks === null ? null : { ...weeks, restsOn: weeksRest.filter(kept) },
      unmarked: unmarkedIds.filter(kept),
      staleOpen,
      ...settlesOpen.length > 0 ? { settlesOpen } : {},
      ...holdsOpen.length > 0 ? { holdsOpen } : {},
      ...lookBack === undefined ? {} : { lookBack },
      ...uncarried.fresh > 0 ? { noLongerCarried: uncarried.fresh } : {},
      ...beliefs === null ? {} : { beliefs },
      memories,
      feltOf: feltAll.length,
      shownAs: {
        whole: fitted.report.whole + chaptersFit.report.whole,
        excerpt: fitted.report.excerpt + chaptersFit.report.excerpt,
        line: fitted.report.lined + chaptersFit.report.lined,
        ids: fitted.report.ids,
        notShown: fitted.waiting.length + chaptersFit.notShown
      },
      lookup: order ? DREAM_TUNABLES.REFLECT_CANDIDATES_CAP ? REFLECT_LOOKUP_ORDER_CAPPED : REFLECT_LOOKUP_ORDER : REFLECT_LOOKUP,
      limits: beliefs === null ? limitsWithoutBeliefs(T.LIMITS) : { ...T.LIMITS }
    };
    noteMindShown(this.store, bundle.onMind, day);
    const cut = new Set(candidatesAll.filter((x) => !candidateIds.includes(x)));
    const feltFromCut = bundle.felt.filter((x) => cut.has(x)).length;
    return { bundle, offered, lineCap: chaptersFit.summaryBytes, notCarried: uncarried.all, feltFromCut };
  }
  view(row) {
    let doc;
    try {
      doc = this.store.readProse(row.id);
    } catch {
      return null;
    }
    if (isSelfPage(doc) || isHandoff(doc))
      return null;
    const title = doc.title !== undefined && doc.title.trim().length > 0 ? doc.title.trim() : "";
    const whole = `${title.length > 0 ? `${title} \u2014 ` : ""}${doc.body}`.replace(/\s+/g, " ").trim();
    return { row, whole, line: lineOf({ title, body: doc.body }, REFLECT_TUNABLES.LINE_BYTES) };
  }
  sawLine(id, denied) {
    if (denied.has(id))
      return null;
    const row = this.store.row(id);
    if (row === undefined || !this.showable(row) || row.source === "reflection")
      return null;
    let doc;
    try {
      doc = this.store.readProse(id);
    } catch {
      return null;
    }
    if (isSelfPage(doc) || isHandoff(doc))
      return null;
    const head = doc.title !== undefined && doc.title.trim().length > 0 ? `${doc.title.trim()} \u2014 ` : "";
    const flat = `${head}${doc.body}`.replace(/\s+/g, " ").trim();
    const mark = earlierMarkOf(this.store, id);
    return { id, text: `${mark === null ? "" : `${mark}: `}${clipWire(flat, REFLECT_TUNABLES.SAW_CHARS)}` };
  }
  coreUnsettled(spine, trace) {
    try {
      const body = this.ctx.page();
      if (body === null)
        return [];
      const core = pageSections(body).core;
      if (core.trim().length === 0)
        return [];
      const stored = traceFor(body, { cites: trace.cites, claims: trace.claims ?? null }).trace;
      const backed = new Set((stored.claims ?? []).filter((c) => c.cites.some((id) => spine.has(id))).map((c) => c.of));
      return pageClaims(core).filter((sentence) => !backed.has(claimKey(sentence)));
    } catch {
      return [];
    }
  }
  shortRefusal(text) {
    if (carriesDreamMark(text)) {
      return { reason: "dream-mark-in-text", why: `carries the dream's mark (${DREAM_MARK}\u2026) \u2014 take it out` };
    }
    return null;
  }
  capCandidates(mine, ranked) {
    const T = REFLECT_TUNABLES;
    if (ranked.length <= T.CANDIDATES)
      return [...ranked];
    const headN = T.CANDIDATES - T.CANDIDATES_ROTATED;
    const tail = ranked.slice(headN);
    const ago = new Map;
    const earlier = this.store.reflections({ limit: T.CANDIDATES_LOOKBACK + 1 }).filter((r) => r.id !== mine).slice(0, T.CANDIDATES_LOOKBACK);
    earlier.forEach((r, i) => {
      for (const x of parseIds(r.shown))
        if (!ago.has(x))
          ago.set(x, i);
    });
    const rank = new Map(tail.map((x, i) => [x, i]));
    const rotated = [...tail].sort((a, b) => (ago.get(b) ?? Infinity) - (ago.get(a) ?? Infinity) || (rank.get(a) ?? 0) - (rank.get(b) ?? 0)).slice(0, T.CANDIDATES_ROTATED);
    const chosen = new Set([...ranked.slice(0, headN), ...rotated]);
    return ranked.filter((x) => chosen.has(x));
  }
  becameCoreUnsaid(mine) {
    const out = [];
    for (const e of this.store.coreEvents({ action: "promoted", limit: 50 })) {
      const said2 = this.store.getMeta(`${CORE_MENTIONED_PREFIX}${e.memory_id}`);
      if (said2 !== undefined && said2 !== mine)
        continue;
      const row = this.store.row(e.memory_id);
      if (row === undefined || row.promoted_identity !== 1 || !this.showable(row))
        continue;
      if (!this.promotedThroughReflection(e.memory_id))
        continue;
      if (!out.includes(e.memory_id))
        out.push(e.memory_id);
    }
    return out;
  }
  promotedThroughReflection(id) {
    try {
      const raw = this.store.getMeta(promotionRecordKey(id));
      if (raw === undefined)
        return false;
      const rec = JSON.parse(raw);
      return rec.reflectionOnly === true || laterFeelingWasReflections(rec);
    } catch {
      return false;
    }
  }
  recentChapters(day, room, summaries = false) {
    const T = REFLECT_TUNABLES;
    const episodes = [];
    const closed = this.ctx.closed?.();
    for (const id of this.store.list({ type: "episode", archived: false })) {
      if (closed?.has(id) === true)
        continue;
      const row = this.store.row(id);
      if (row === undefined)
        continue;
      const at = row.updated_at ?? row.created_at ?? 0;
      if (row.birth_day < day - T.CHAPTER_DAYS && at < this.store.now() - T.CHAPTER_DAYS * DAY_MS)
        continue;
      const entries = chapterEntries(row.body);
      const readers = readerChapters(row.meta);
      const fresh = entries.filter((e) => this.entryInView(e, day) && (e.chapter === null || !readers.has(e.chapter)));
      if (fresh.length > 0)
        episodes.push({ row, at, fresh, earlier: entries.length - fresh.length });
    }
    if (!summaries)
      return fitEpisodes(summarized(this.store, episodes), { room, owner: ownerNames(this.store), day, lineBytes: T.LINE_BYTES, entryChars: T.ENTRY_CHARS });
    const withSum = summarized(this.store, episodes);
    const n = withSum.reduce((k, ep) => k + ep.fresh.length, 0);
    const lineBytes = Math.max(T.CHAPTER_LINE_MIN_BYTES, Math.min(T.LINE_BYTES, Math.floor(room / Math.max(1, n)) - FIT_TUNABLES.OVERHEAD));
    const lines = withSum.reduce((k, ep) => k + ep.fresh.reduce((m, e) => m + FIT_TUNABLES.OVERHEAD + wireChars(entryLine(e, lineBytes, lineBytes)), 0), 0);
    return fitEpisodes(withSum, { room: Math.max(room, lines), owner: ownerNames(this.store), day, lineBytes, summaryBytes: lineBytes, entryChars: T.ENTRY_CHARS, summaries: true });
  }
  timeline(at, dreamId) {
    const D = DREAM_TUNABLES;
    const days = Math.max(0, Math.floor(D.TIMELINE_DAYS));
    const cap = Math.max(1, Math.floor(D.TIMELINE_LINE_CHARS));
    let told = [];
    let opened = "";
    try {
      told = daySummaries(this.store);
      if (dreamId !== null) {
        const begun = this.store.eventLog({ name: "dream.begun", order: "desc", limit: 50 }).find((r) => r.ref === dreamId);
        const d = JSON.parse(begun?.payload ?? "{}")["daysEnd"];
        if (typeof d === "string" && isDay(d))
          opened = d;
      }
    } catch {
      told = [];
    }
    const through = opened !== "" ? opened : dayBeforeDate(at);
    const dates = [];
    for (let i = 0;i < days && isDay(through); i += 1)
      dates.push(addDays(through, -i));
    const closed = this.ctx.closed?.();
    const byDate = new Map(told.filter((x) => closed === undefined || !x.cites.some((id) => closed.has(id))).map((x) => [x.about, x]));
    const missing = dates.filter((d) => !byDate.has(d));
    const fromChapters = missing.length === 0 ? new Map : this.chapterLinesByDate(missing);
    const lines = [];
    let without = 0;
    for (const date of dates) {
      const t = byDate.get(date);
      if (t !== undefined) {
        const flat = t.text.replace(/\s+/g, " ").trim();
        const first = (t.text.split(`
`).map((l) => l.trim()).find((l) => l.length > 0) ?? "").replace(/\s+/g, " ");
        const text = flat.length <= cap ? flat : clipChars(first, cap);
        lines.push({ date, from: "days-end", text, chars: flat.length });
        continue;
      }
      const ch = fromChapters.get(date);
      if (ch === undefined || ch.length === 0) {
        without += 1;
        continue;
      }
      const share = Math.max(TIMELINE_PIECE_MIN_CHARS, Math.floor(cap / ch.length) - 3);
      const joined = ch.join(" \xB7 ");
      lines.push({ date, from: "chapters", text: clipChars(ch.map((x) => clipChars(x, share)).join(" \xB7 "), cap), chars: joined.length, chapters: ch.length });
    }
    return { days, through, lines, without };
  }
  chapterLinesByDate(dates) {
    const out = new Map;
    if (dates.length === 0)
      return out;
    const oldest = [...dates].sort()[0];
    const said2 = new Map(dates.map((d) => [readableDate(d), d]));
    try {
      const zone = this.store.zone();
      const episodes = [];
      const closed = this.ctx.closed?.();
      for (const id of this.store.list({ type: "episode", archived: false })) {
        if (closed?.has(id) === true)
          continue;
        const row = this.store.row(id);
        if (row === undefined || row.superseded_by !== null || row.body.length === 0)
          continue;
        const at = row.updated_at ?? row.created_at;
        if (at === null || localDate(at, zone) < oldest)
          continue;
        const all = chapterEntries(row.body);
        const readers = readerChapters(row.meta);
        const fresh = all.filter((e) => e.date !== null && said2.has(e.date) && (e.chapter === null || !readers.has(e.chapter)));
        if (fresh.length > 0)
          episodes.push({ row: { id, title: row.title }, at, fresh, earlier: all.length - fresh.length });
      }
      for (const ep of summarized(this.store, episodes).sort((a, b) => a.at - b.at)) {
        for (const e of ep.fresh) {
          const date = e.date === null ? undefined : said2.get(e.date);
          if (date === undefined)
            continue;
          const first = (entrySummary(e).split(`
`).map((l) => l.trim()).find((l) => l.length > 0) ?? "").replace(/\s+/g, " ");
          if (first.length === 0)
            continue;
          const list = out.get(date) ?? [];
          list.push(first);
          out.set(date, list);
        }
      }
    } catch {
      return out;
    }
    return out;
  }
  dreamFresh(dreamId, dream, day) {
    const index = readIndex(this.store, "dream");
    const inWindow = (mid) => {
      const row = this.store.row(mid);
      return row !== undefined && row.birth_day >= day - REFLECT_TUNABLES.CHAPTER_DAYS;
    };
    if (index !== null && index.ref === dreamId && index.fresh !== undefined)
      return new Set(index.fresh.filter(inWindow));
    const out = new Set;
    for (const mid of dream === undefined ? [] : parseIds(dream.shown))
      if (inWindow(mid))
        out.add(mid);
    return out;
  }
  entryInView(e, day) {
    return e.day === null || e.day >= day - REFLECT_TUNABLES.CHAPTER_DAYS;
  }
  item(row, placed) {
    const feelings = this.store.feelingsFor(row.id).sort((a, b) => b.strength - a.strength).slice(0, REFLECT_TUNABLES.FEELINGS_SHOWN).map((f) => ({
      whose: f.whose,
      emotion: f.emotion === "other" && f.other_word !== null ? f.other_word : f.emotion,
      strength: round(f.strength),
      later: f.recorded_later ?? null,
      by: f.source ?? null,
      carried_by: cut(f.carried_by, REFLECT_TUNABLES.FEELING_CARRIED_CHARS) ?? ""
    }));
    const about = row.about === null ? null : ABOUT_MARKS.includes(row.about) ? row.about : null;
    const mark = earlierMarkOf(this.store, row.id);
    const reader = readerWrittenLine(row);
    return {
      id: row.id,
      ...mark === null ? {} : { standing: mark },
      ...reader === null ? {} : { reader },
      kind: row.kind,
      fidelity: placed.fidelity,
      text: placed.text,
      chars: placed.chars,
      felt: round(emotionalIntensity(this.store.physicsOf(row.id))),
      feelings,
      about,
      core: row.promoted_identity === 1,
      learned: row.learned_on,
      dreamed: row.source === "dreamed"
    };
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
    if (isCardFact(row) || this.store.onCardIds().has(row.id))
      return false;
    if (this.ctx.closed?.().has(row.id) === true)
      return false;
    return true;
  }
  noLongerCarried(id, day) {
    const all = [...openCarry(this.store, day, SELF_TUNABLES.OPEN_CARRY_DAYS, SELF_TUNABLES.OPEN_CARRY_GLIMPSE_TOUCH).notCarried.keys()].sort();
    if (all.length === 0)
      return { all, fresh: 0 };
    const before = new Set;
    try {
      for (const r of this.store.reflections({ limit: 60 })) {
        if (r.id === id || r.share === null)
          continue;
        if (r.share_state !== "offered" && r.share_state !== "carried" && r.share_state !== "told")
          continue;
        for (const x of stringIds(parseDetail(r.detail)["notCarried"]))
          before.add(x);
        if (r.share_state === "carried" || r.share_state === "told")
          break;
      }
    } catch {}
    return { all, fresh: all.filter((x) => !before.has(x)).length };
  }
  staleOpen(id, day, see) {
    const T = REFLECT_TUNABLES;
    const found = [];
    const carry = openCarry(this.store, day, SELF_TUNABLES.OPEN_CARRY_DAYS, SELF_TUNABLES.OPEN_CARRY_GLIMPSE_TOUCH);
    for (const mid of carry.carried) {
      const v = see(mid);
      if (v === null)
        continue;
      const untouched = day - Math.max(v.row.birth_day, v.row.last_used_day);
      if (untouched < T.STALE_OPEN_DAYS)
        continue;
      let reopened = false;
      let settles = null;
      try {
        const meta = this.store.readProse(mid).meta;
        reopened = typeof meta[THREAD_REOPENED_BY_META_KEY] === "string";
        settles = settlesWhenOf(meta);
      } catch {
        continue;
      }
      found.push({ id: mid, text: v.line, untouched, ...reopened ? { reopened: true } : {}, ...settles === null ? {} : { settlesWhen: settles } });
    }
    found.sort((a, b) => b.untouched - a.untouched || (a.id < b.id ? -1 : 1));
    return this.rotated(id, "staleOpen", found).slice(0, T.STALE_OPEN);
  }
  lookBackOffer(id, day, see) {
    const T = LOOK_BACK_TUNABLES;
    const before = this.store.reflections({ limit: Math.max(T.EVERY, 40) }).filter((r) => r.id !== id);
    if (!lookBackDue(before.filter((r) => r.state === "reflected").map((r) => lookBackOf(parseDetail(r.detail))), T.EVERY))
      return;
    const lately = new Set(before.map((r) => lookBackOf(parseDetail(r.detail))).filter((x) => x !== null).slice(0, T.REST).flatMap((x) => [...x.offered]));
    let onPage;
    try {
      onPage = new Set(readSelfPage(this.store)?.trace?.cites ?? []);
    } catch {
      onPage = new Set;
    }
    let nominated;
    let setDown;
    try {
      nominated = new Set(this.store.memoriesTagged(STORY_TAG));
      setDown = new Set(this.store.memoriesTagged(SET_DOWN_TAG));
    } catch {
      nominated = new Set;
      setDown = new Set;
    }
    const pool = [];
    for (const mid of this.store.list({ type: "memory", archived: false })) {
      if (onPage.has(mid) || setDown.has(mid))
        continue;
      const row = this.store.row(mid);
      if (row === undefined || row.promoted_identity === 1 || row.birth_day > day - T.MIN_AGE_DAYS)
        continue;
      const about = row.about ?? null;
      const why = nominated.has(mid) ? "nominated" : about === "me" || about === "us" ? about : null;
      if (why === null || row.source === "dreamed")
        continue;
      const v = see(mid);
      if (v === null)
        continue;
      pool.push({ id: mid, text: v.line, learned: row.learned_on, why });
    }
    return sampleLookBack(pool, lately, id, T.OFFER);
  }
  reserveNote(info) {
    if (this.ctx.lookBack === undefined || this.ctx.pageWrites === false)
      return null;
    let r = null;
    try {
      r = this.ctx.lookBack.reserve();
    } catch {
      r = null;
    }
    if (r === null)
      return null;
    const room = this.ctx.pageRoom ?? SELF_TUNABLES.PAGE_ROOM_BYTES;
    const free = info?.bytes === undefined ? 0 : Math.max(0, room - info.bytes);
    return { note: storyReserveReflectionNote(free, r.held), held: r.held > 0 && free >= STORY_RESERVE_MIN_FREE };
  }
  rotated(id, key, found) {
    const T = REFLECT_TUNABLES;
    const lately = new Set(this.store.reflections({ limit: T.STALE_OPEN_REST_NIGHTS + 1 }).filter((r) => r.id !== id).slice(0, T.STALE_OPEN_REST_NIGHTS).flatMap((r) => stringIds(parseDetail(r.detail)[key])));
    return [...found.filter((x) => !lately.has(x.id)), ...found.filter((x) => lately.has(x.id))];
  }
  settlesOpen(id, day, see, skip) {
    const T = REFLECT_TUNABLES;
    const found = [];
    const carry = openCarry(this.store, day, SELF_TUNABLES.OPEN_CARRY_DAYS, SELF_TUNABLES.OPEN_CARRY_GLIMPSE_TOUCH);
    for (const mid of carry.carried) {
      if (skip.has(mid))
        continue;
      let meta;
      try {
        meta = this.store.readProse(mid).meta;
      } catch {
        continue;
      }
      const settles = settlesWhenOf(meta);
      if (settles === null)
        continue;
      const v = see(mid);
      if (v === null)
        continue;
      if (v.row.birth_day >= day)
        continue;
      const untouched = Math.max(0, day - Math.max(v.row.birth_day, v.row.last_used_day));
      const reopened = typeof meta[THREAD_REOPENED_BY_META_KEY] === "string";
      found.push({ id: mid, text: v.line, settlesWhen: settles, untouched, ...reopened ? { reopened: true } : {} });
    }
    found.sort((a, b) => b.untouched - a.untouched || (a.id < b.id ? -1 : 1));
    return this.rotated(id, "settlesOpen", found).slice(0, T.SETTLES_OPEN);
  }
  holdsOpen(id, day, see) {
    if (!TUNABLES2.HOLDS_UNTIL || REFLECT_TUNABLES.HOLDS_OPEN <= 0)
      return [];
    const marked = holdsMayHaveEnded(this.store);
    const found = [];
    try {
      for (const r of this.store.holdsUntilHeads(1)) {
        if (marked.has(r.id) || notCurrent(this.store, r.id))
          continue;
        let holds;
        try {
          holds = holdsUntilOf(JSON.parse(r.meta));
        } catch {
          continue;
        }
        if (holds === null || !holdsForTheNight(holds, this.store.today()))
          continue;
        const v = see(r.id);
        if (v === null || v.row.birth_day >= day)
          continue;
        found.push({ id: r.id, text: v.line, holdsUntil: holds, born: v.row.birth_day });
      }
    } catch {
      return [];
    }
    found.sort((a, b) => a.born - b.born || (a.id < b.id ? -1 : 1));
    return this.rotated(id, "holdsOpen", found).slice(0, REFLECT_TUNABLES.HOLDS_OPEN).map((x) => ({ id: x.id, text: x.text, holdsUntil: x.holdsUntil }));
  }
  closeHow(reflection, _ids, closed = []) {
    if (closed.length === 0)
      return null;
    const who = this.ctx.ownerName() ?? "the owner";
    const out = [];
    if (closed.length > 0) {
      out.push(`The share tells ${who} that I closed ${closed.length === 1 ? "an open thread that looked done" : "some open threads that looked done"} (${closed.join(", ")}): tell it. ` + `If ${who} says one is not done ("undo", "that one isn't"), now or in any later session, the counterparts reflect tool's phase "reopen", reopen: [that id], reopens it \u2014 the thread's id is enough.`);
    }
    return out.join(" ");
  }
  weakShows(item, shows) {
    if (shows === null)
      return "I named no memory that shows it";
    if (shows === item.id)
      return "the memory I pointed to is the open item itself";
    const r = this.store.row(shows);
    if (r === undefined)
      return "I named no memory that shows it";
    const older = r.created_at !== null && item.created_at !== null ? r.created_at < item.created_at : r.birth_day < item.birth_day;
    return older ? "the memory I pointed to is older than the open item" : null;
  }
  closeSentences(closed) {
    const lines = [];
    if (closed.length > 0) {
      const named = closed.map((x) => `"${this.handle(x.id)}" (${x.id}) \u2014 ${x.why.replace(/[\s.;:,!]+$/u, "")}${x.weak === undefined ? "" : ` (though ${x.weak})`}`).join("; ");
      lines.push(closed.length === 1 ? `I closed one open thread that looked done: ${named}. If it isn't, say so and I'll reopen it.` : `I closed ${countWord(closed.length)} open threads that looked done: ${named}. If one isn't, say so and I'll reopen it.`);
    }
    return lines.length === 0 ? null : lines.join(" ");
  }
  relabelSentences(moves) {
    if (moves.length === 0)
      return [];
    const back = moves.length === 1 ? "If it isn't, say so and I'll mark it back." : "If one isn't, say so and I'll mark it back.";
    return [...this.relabelSaid(moves), back];
  }
  relabelSaid(moves) {
    const one = (m) => `I've come to think "${this.handle(m.id)}" is ${m.mark === "me" ? "about who I am" : m.mark === "us" ? "about the two of us" : "about you"}.`;
    if (moves.length <= RELABEL_SAID)
      return moves.map(one);
    const said2 = moves.slice(0, RELABEL_SAID - 1).map(one);
    const rest = moves.length - said2.length;
    const by = ["owner", "us", "me"].map((k) => ({ k, n: moves.slice(said2.length).filter((m) => m.mark === k).length })).filter((x) => x.n > 0).map((x) => `${String(x.n)} ${x.k === "owner" ? "about you" : x.k === "us" ? "about the two of us" : "about who I am"}`);
    return [...said2, `And ${String(rest)} more I've come to think are personal, not work (${by.join(", ")}), so every folder hears them now.`];
  }
  handle(id) {
    const row = this.store.row(id);
    if (row === undefined)
      return id;
    const line = ((row.title ?? "").trim() || (row.body.split(`
`).find((l) => l.trim().length > 0) ?? "")).replace(/\s+/g, " ").trim();
    return line.length > 80 ? `${line.slice(0, 79)}\u2026` : line || id;
  }
  laterFeeling(f, o) {
    const id = typeof f.id === "string" ? f.id : null;
    const r = id !== null && o.shown.has(id) ? this.store.row(id) : undefined;
    if (r === undefined || !this.showable(r)) {
      const detail = o.source === "awake" && id !== null && !o.shown.has(id) ? `${id} was not shown in this session; read it first (the recall tool, ids: ["${id}"]), then record how it feels now.` : this.notCitable(id, o.shown);
      return { id, ok: false, reason: "not-shown-or-gone", detail };
    }
    const notLived = notLivedReason(r, "feel");
    if (notLived !== null) {
      return { id, ok: false, reason: notLived, detail: `${r.id} was written by a ${r.source === "dreamed" ? "dream" : "reflection"}; feel the memories it came from instead.` };
    }
    const sent = this.words(String(f.emotion ?? ""), o.session, CARRIED_BY_MAX_CHARS);
    if (!sent.ok)
      return { id, ok: false, reason: sent.reason, detail: `emotion: ${sent.detail}` };
    const sentCarried = typeof f.carried_by === "string" ? f.carried_by : "";
    const split = repairEmotion(sent.text, sentCarried);
    const carried = this.words(split?.carriedBy ?? sentCarried, o.session, CARRIED_BY_MAX_CHARS, true);
    const strength2 = typeof f.strength === "number" && Number.isFinite(f.strength) ? Math.max(0, Math.min(1, f.strength)) : undefined;
    const valence = typeof f.valence === "number" && Number.isFinite(f.valence) ? Math.max(-1, Math.min(1, f.valence)) : undefined;
    let emotion = split?.emotion ?? sent.text;
    let level = typeof f.level === "string" ? readLevelWord(f.level) : typeof f.strength === "string" ? readLevelWord(f.strength) : undefined;
    const lead = lookupWord(emotion) === undefined ? readIntensifier(emotion) : null;
    if (lead !== null && lookupWord(lead.word) !== undefined) {
      emotion = lead.word;
      if (level === undefined && lead.level !== null)
        level = lead.level;
    }
    const now = emotionalIntensity(rowToPhysics(r));
    const kept = strength2 === undefined && level === undefined && now > 0 ? Math.round(now * 1000) / 1000 : undefined;
    const feeling = {
      whose: o.whose ?? "self",
      core: typeof f.core === "string" ? f.core : "",
      emotion,
      ...strength2 === undefined && level !== undefined ? { level } : {},
      ...kept === undefined ? {} : { strength: kept },
      ...strength2 === undefined ? {} : { strength: strength2 },
      ...valence === undefined ? {} : { valence },
      carriedBy: `${o.prefix}${carried.ok && carried.text.length > 0 ? `: ${carried.text}` : ""}`
    };
    const same = sameFeeling(this.store, r.id, o.mine, feeling);
    if (same !== null) {
      return { id, ok: true, reason: "already-recorded", note: `${o.source === "reflection" ? "This reflection" : "This call"} already recorded that feeling on ${r.id} (${same}); nothing new was written.` };
    }
    const gated = o.gate?.(r) ?? null;
    if (gated !== null)
      return { id, ok: false, ...gated };
    const full = o.full();
    if (full !== null)
      return { id, ok: false, reason: "limit-reached", detail: full };
    const notes = [];
    if (sent.cut)
      notes.push(`emotion was kept to its first ${String(CARRIED_BY_MAX_CHARS)} characters.`);
    if (split !== null)
      notes.push(splitNote(split));
    if (!carried.ok)
      notes.push(`carried_by was not kept \u2014 ${carried.detail}`);
    else if (carried.cut)
      notes.push(`carried_by was kept to its first ${String(CARRIED_BY_MAX_CHARS)} characters.`);
    try {
      const added = this.store.addFeelings(r.id, [feeling], { source: o.source, recordedLater: o.date, ...o.model ? { model: o.model } : {} });
      for (const fid of added.ids)
        o.mine.add(fid);
      for (const rep of added.repairs)
        notes.push(rep.note);
      return { id, ok: true, reason: "recorded-later", ...notes.length > 0 ? { note: notes.join(" ") } : {} };
    } catch (err) {
      return { id, ok: false, reason: refusalOf(err), detail: "Nothing was recorded for this one; fix it and send it again." };
    }
  }
  feelAgain(input) {
    if (this.ctx.observer)
      return { ok: false, reason: "observer" };
    const date = this.ctx.today();
    const mine = new Set;
    const out = [];
    const written = () => out.filter((x) => x.ok && x.reason === "recorded-later").length;
    for (const f of input.feelings.slice(0, 50)) {
      const whose = f.whose === "owner" ? "owner" : "self";
      out.push(this.laterFeeling(f, {
        shown: input.shown,
        session: input.session,
        date,
        source: "awake",
        prefix: `looking back, awake, ${date}`,
        model: input.model ?? null,
        mine,
        whose,
        gate: (r) => this.store.feelingsFor(r.id).some((x) => x.source === "awake" && x.recorded_later === date) ? { reason: "once-a-day", detail: `${r.id} already has a feeling recorded looking back, awake, today; one a calendar day per memory.` } : null,
        full: () => written() >= REFLECT_TUNABLES.AWAKE_FEELINGS ? `At most ${String(REFLECT_TUNABLES.AWAKE_FEELINGS)} feelings looking back in one call.` : null
      }));
    }
    this.record("feelings.awake", input.session, { sent: input.feelings.length, written: written() });
    return { ok: true, feelings: out };
  }
  settle(input) {
    const open = this.openFor(input.reflection, input.session);
    if (!open.ok)
      return { ok: false, reason: open.reason === "observer" ? "observer" : "failed", detail: `The reflection is not open for a settle (${open.reason}).` };
    const row = open.reflection;
    const shown = new Set(parseIds(row.shown));
    for (const id of [input.holds, input.over]) {
      if (!shown.has(id))
        return { ok: false, reason: "unknown-memory", detail: `${id} was not shown to this reflection; settle only what it was shown.` };
    }
    const why = this.words(input.why, row.session ?? row.id, DREAM_TUNABLES.MAX_WHY_CHARS);
    if (!why.ok)
      return { ok: false, reason: "failed", detail: `A reflection settles only with a plain reason, in \`why\` \u2014 ${why.detail}` };
    return settle(this.store, { holds: input.holds, over: input.over, how: input.how, why: why.text, actor: "reflection", actorId: row.id });
  }
  busyAnywhere() {
    const now = this.store.now();
    return this.store.reflections({ limit: 5 }).some((r) => r.state === "begun" && now - r.started_at <= DREAM_TUNABLES.ABANDONED_AFTER_MS);
  }
  busyIn(session) {
    const now = this.store.now();
    const quiet = DREAM_TUNABLES.ABANDONED_AFTER_MS;
    return this.store.reflections({ limit: 5 }).some((r) => {
      if (r.session !== session)
        return false;
      if (r.state === "begun")
        return now - r.started_at <= quiet;
      const detail = parseDetail(r.detail);
      return stringIds(detail["sentBack"]).length > 0 && typeof detail["sentBackAt"] === "number" && now - detail["sentBackAt"] <= quiet && this.openFor(r.id, session).ok;
    });
  }
  openFor(id, session) {
    if (this.ctx.observer)
      return { ok: false, reason: "observer" };
    const row = this.store.reflection(id);
    if (row === undefined)
      return { ok: false, reason: "unknown-reflection" };
    if (session !== undefined && row.session !== null && row.session !== session)
      return { ok: false, reason: "not-this-session" };
    const newest = this.last();
    if (newest !== null && newest.id !== row.id)
      return { ok: false, reason: "reflection-closed" };
    if (row.state === "begun")
      return { ok: true, reflection: row, again: false };
    if (row.state === "reflected" && onDay(row, this.ctx.today(), this.store.livedDay()))
      return { ok: true, reflection: row, again: true };
    return { ok: false, reason: "reflection-closed" };
  }
  words(text, session, max, allowEmpty = false) {
    const raw = (text ?? "").trim();
    if (raw.length === 0)
      return allowEmpty ? { ok: true, text: "", cut: false } : { ok: false, reason: "empty-text", detail: "It was empty." };
    if (carriesDreamMark(raw))
      return { ok: false, reason: "dream-mark-in-text", detail: `It carries the dream's mark (${DREAM_MARK}\u2026); take it out.` };
    const verdict = this.ctx.gate(raw, session);
    if (!verdict.ok)
      return { ok: false, reason: `gate:${verdict.reason}`, detail: `The credential scan refused it (${verdict.reason}).` };
    const cut = raw.length > max && verdict.text.length > max;
    return { ok: true, text: cut ? redactedTo(verdict.text, max) : verdict.text, cut };
  }
  record(name, ref, payload) {
    this.ctx.emit?.(name, ref, payload);
  }
}
var T_WHY = DREAM_TUNABLES.MAX_WHY_CHARS;
function beliefsDetail(b) {
  if (b === null || b.subjects.length === 0)
    return {};
  const all = b.subjects.flatMap((s) => s.beliefs);
  return {
    beliefSelf: b.subjects[0]?.id,
    beliefSubjects: b.subjects.map((s) => s.id),
    beliefsShown: all.map((x) => x.id),
    beliefsContested: all.filter((x) => x.contested === true).map((x) => x.id),
    ...b.candidates === undefined || b.candidates.length === 0 ? {} : { beliefCandidates: b.candidates.map((c) => [c.id, { subject: c.subject, statement: c.statement, sources: c.sources }]) }
  };
}
function stringIdsPairs(v) {
  if (!Array.isArray(v))
    return [];
  const out = [];
  for (const p of v) {
    if (!Array.isArray(p) || typeof p[0] !== "string" || !isRecord(p[1]))
      continue;
    const d = p[1];
    out.push([p[0], { subject: typeof d["subject"] === "string" ? d["subject"] : "me", statement: typeof d["statement"] === "string" ? d["statement"] : "", sources: stringIds(d["sources"]) }]);
  }
  return out;
}
function decidedPairs(v) {
  if (!Array.isArray(v))
    return [];
  return v.filter((p) => Array.isArray(p) && typeof p[0] === "string" && typeof p[1] === "string");
}
function beliefsDetailOf(d) {
  const out = {};
  if (typeof d["beliefSelf"] === "string")
    out.beliefSelf = d["beliefSelf"];
  for (const k of ["beliefSubjects", "beliefsShown", "beliefsContested"]) {
    const ids = stringIds(d[k]);
    if (ids.length > 0)
      out[k] = ids;
  }
  if (Array.isArray(d["beliefCandidates"]))
    out["beliefCandidates"] = d["beliefCandidates"];
  return out;
}
function beliefLines(b, filings) {
  const contested = b.subjects.some((s) => s.beliefs.some((x) => x.contested === true));
  return [
    `- beliefs (optional; most nights need few or none): beliefs.subjects is what I hold about the subjects in play tonight \u2014 each belief with its strength, and how many memories back it (support) or go against it. A belief is a claim life has to back: it starts weak and grows only as lived memories back it, each counted once. Filing support for a belief already here beats writing a new one.`,
    `  filings (at most ${String(filings)}): {belief, memory, stance: "support" or "contrary"} \u2014 a lived memory you were shown that backs a belief here, or goes against it. One counted before adds nothing.`,
    `  births (at most ${String(b.births)} new beliefs; most nights need none): {subject: "me" (for me or us) or a subject's id, statement: one short claim in your own words \u2014 not a memory's words, cites: the lived memories it rests on, about: "me" or "us" on me}. One that says what a belief here already says is refused with that belief's id: file to it instead.`,
    ...b.candidates !== undefined && b.candidates.length > 0 ? [
      `  candidates: tonight's dream proposed ${b.candidates.length === 1 ? "a belief" : `${String(b.candidates.length)} beliefs`} \u2014 a dream suggests, you decide. adopt: {candidate, subject?, statement?} for one that rings true (you may say it better); the rest are let go. An adopted one starts weak, its lived sources its first support.`
    ] : [],
    ...contested ? [
      `  contested: a belief marked contested met more against it than its support holds. Read what went against it; then either let it go \u2014 retire: {belief, why} \u2014 or say it better as a birth with replaces: its id, citing what went against it (contestedBy; the new one starts weak). Leave it if you are not sure.`
    ] : []
  ];
}
var NEGATIONS = new Set(["not", "no", "never", "none", "nobody", "nothing", "neither", "nor"]);
function negationDiffers(a, b) {
  const count = (text) => {
    const m = new Map;
    for (const raw of text.toLowerCase().replace(/[\u2019']/g, "'").split(/[^a-z']+/)) {
      if (raw.length === 0)
        continue;
      const word = raw.endsWith("n't") ? "not" : raw;
      if (NEGATIONS.has(word))
        m.set(word, (m.get(word) ?? 0) + 1);
    }
    return m;
  };
  const x = count(a);
  const y = count(b);
  for (const k of new Set([...x.keys(), ...y.keys()]))
    if ((x.get(k) ?? 0) !== (y.get(k) ?? 0))
      return true;
  return false;
}
function oneLine(text) {
  return text.replace(/\s+/g, " ").trim();
}
function limitsWithoutBeliefs(l) {
  const { beliefFilings: _omit, ...rest } = l;
  return rest;
}
function parseIds(json) {
  try {
    const v = JSON.parse(json);
    return Array.isArray(v) ? v.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}
function sameFeeling(store, memoryId, mine, input) {
  if (mine.size === 0)
    return null;
  let want;
  try {
    want = checkFeelings([input]).rows[0];
  } catch {
    return null;
  }
  if (want === undefined)
    return null;
  const hit = store.feelingsFor(memoryId).find((f) => mine.has(f.id) && f.whose === want.whose && f.core === want.core && f.emotion === want.emotion && (f.other_word ?? null) === want.otherWord);
  return hit?.id ?? null;
}
function parseDetail(json) {
  try {
    const v = JSON.parse(json);
    return isRecord(v) ? v : {};
  } catch {
    return {};
  }
}
function isRecord(v) {
  return v !== null && typeof v === "object" && !Array.isArray(v);
}
function cut(text, max) {
  if (text === null)
    return null;
  return text.length <= max ? text : `${text.slice(0, max)}\u2026`;
}
function mergeFits(shared, offer) {
  const moved = new Set(offer.placed.map((p) => p.id));
  const placed = [...offer.placed, ...shared.placed.filter((p) => !moved.has(p.id))];
  const waiting = shared.waiting.filter((x) => !moved.has(x));
  const count = (f) => placed.filter((p) => p.fidelity === f).length;
  return {
    placed,
    waiting,
    report: { ...shared.report, whole: count("whole"), excerpt: count("excerpt"), lined: count("line"), ids: count("id"), waiting: waiting.length }
  };
}
var REFLECT_FURNITURE = 4000;
var SAW_CHANGED = new Set(["merge", "gist", "link", "settle", "slot", "contradiction", "feeling-now"]);
function onDay(row, at, day) {
  return row.date !== null && row.date.length > 0 ? row.date === at : row.day >= day;
}
function stringIds(v) {
  return Array.isArray(v) ? v.filter((x) => typeof x === "string") : [];
}
function coreDecidedOf(v) {
  if (!Array.isArray(v))
    return [];
  return v.flatMap((x) => isRecord(x) && typeof x["id"] === "string" && (x["decision"] === "keep" || x["decision"] === "retire") && typeof x["why"] === "string" ? [{ id: x["id"], decision: x["decision"], why: x["why"] }] : []);
}
function selfClosedOf(v) {
  if (!Array.isArray(v))
    return [];
  const out = [];
  for (const x of v) {
    if (!isRecord(x) || typeof x["id"] !== "string" || typeof x["why"] !== "string")
      continue;
    out.push({ id: x["id"], why: x["why"], ...typeof x["shows"] === "string" ? { shows: x["shows"] } : {}, ...typeof x["weak"] === "string" ? { weak: x["weak"] } : {} });
  }
  return out;
}
function threadGuard(r) {
  if (r.protected === 1)
    return "protected-refuses-revision";
  if (r.archived === 1)
    return "target-archived";
  return null;
}
function withoutLine(text, line) {
  return text.replace(` ${line}`, "").replace(line, "").trim();
}
function countWord(n) {
  return ["two", "three", "four", "five"][n - 2] ?? String(n);
}
function render(id, bundle, aliases = null) {
  const opener = `${reflectionOpener(id)} what you are handed to reflect on \u2014 memories and a dream, not events happening now.`;
  if (aliases !== null)
    return [opener, ...leanReflectLines(bundle, aliases)].join(`
`);
  return `${opener}
${JSON.stringify(bundle)}`;
}
var REFLECT_LEAN_LEGEND = `Short ids: m1\u2026 are memories and c1\u2026 journals (c2#3 is journal c2's chapter 3) \u2014 the same numbers the dream used tonight, then more. The reflect and recall tools take them, and real ids too; in anything you write \u2014 the entry, the share, the page, a why, how a memory feels \u2014 name memories in words (a short id means nothing after tonight), and cite them by id.
` + "A memory line: id \xB7 kind (left out: fact) \xB7 about (left out: none) \xB7 how strongly felt \xB7 learned \xB7 core (left out: not) \xB7 dreamed (a dream wrote it: a suggestion, not lived) \xB7 feelings: whose, the word, strength, who recorded it and when, if later \u2014 and what carried it \xB7 earlier, now mX (when a later memory settled over it) \xB7 its words. " + "Words shown in part end with the whole length in parentheses: (1005) is a line, (excerpt of 5000) an excerpt, (id only; 1005) no words; no parentheses: whole. " + `Read any you need whole with the recall tool, ids: [...] \u2014 several at once \u2014 before you cite, feel or mark it. A chapter shown in part is read by its address, ids: ["c2#3"], or its journal's id.`;
var REFLECT_LEAN_LEGEND_ORDER = `${REFLECT_LEAN_LEGEND}
` + `The room was filled in this order, the first three always shown: the page, your last reflections and what the dream put forward; the long view \u2014 core, candidates, felt \u2014 a line each at least, whole as far as the room went; the last few days' chapters, each by its summary (a recall of its address, ids: ["c2#3"], reads it whole). Then what the dream changed tonight and the older memories it saw (dreamSaw: tonight's new memories are under recent, not there), and the rest as far as the room went.`;
function timelineLines(t, year) {
  const without = t.without === 0 ? "" : `; ${String(t.without)} ${t.without === 1 ? "day" : "days"} without a summary or a chapter`;
  const out = [`## timeline: the last ${String(t.days)} days through ${leanDate(t.through, year)}, a line a day \u2014 day's end's summary, or (chapters) that day's chapters' first lines${without}`];
  for (const l of t.lines) {
    const from = l.from === "chapters" ? ` (chapters${l.chapters === undefined ? "" : `; ${String(l.chapters)}`})` : "";
    const tail = l.text.length >= l.chars && !l.text.endsWith("\u2026") ? "" : ` (${String(l.chars)})`;
    out.push(`${leanDate(l.date, year)}${from} \xB7 ${l.text}${tail}`);
  }
  return out;
}
var TIMELINE_PIECE_MIN_CHARS = 60;
function timelineChars(t) {
  return 160 + t.lines.reduce((n, l) => n + wireChars(l.text) + 40, 0);
}
function clipChars(text, cap) {
  if (text.length <= cap)
    return text;
  const cut2 = text.slice(0, Math.max(1, cap - 1));
  const at = cut2.lastIndexOf(" ");
  return `${(at > cap * 0.6 ? cut2.slice(0, at) : cut2).trimEnd()}\u2026`;
}
function dayBeforeDate(at) {
  return isDay(at) ? addDays(at, -1) : "";
}
function leanReflectItem(item, aliases, year, id) {
  if (typeof item === "string")
    return `${aliases.short(id ?? "")} \xB7 ${item}`;
  const f = [aliases.short(item.id)];
  if (item.kind !== "fact")
    f.push(item.kind);
  if (item.about !== null)
    f.push(item.about);
  f.push(`felt ${leanNumber(item.felt)}`);
  f.push(`learned ${leanDate(item.learned, year)}`);
  if (item.core)
    f.push("core");
  if (item.dreamed)
    f.push("dreamed");
  if (item.feelings.length > 0) {
    f.push(`feelings: ${item.feelings.map((x) => `${x.whose} ${x.emotion} ${leanNumber(x.strength)}${x.by === null ? "" : ` by ${x.by}`}${x.later === null ? "" : ` later ${x.later}`}${x.carried_by.length === 0 ? "" : `, carried by ${x.carried_by}`}`).join(" | ")}`);
  }
  if (item.reader !== undefined)
    f.push(item.reader);
  if (item.standing !== undefined)
    f.push(aliases.inText(item.standing).replace(/^earlier \(now (.+)\)$/, "earlier, now $1"));
  const tail = item.fidelity === "whole" ? "" : item.fidelity === "excerpt" ? ` (excerpt of ${String(item.chars)})` : item.fidelity === "id" ? ` (id only; ${String(item.chars)})` : ` (${String(item.chars)})`;
  return `${f.join(" \xB7 ")} \xB7 ${item.text}${tail}`;
}
function leanSaw(s, aliases) {
  return `${aliases.short(s.id)} \xB7 ${s.text.replace(/^earlier \(now ([^)]+)\)/, (_m, head) => `earlier, now ${aliases.short(head)}`)}`;
}
function leanReflectBody(memories, chapters, dreamSaw, aliases, year, ordered = false, timeline) {
  const out = [];
  const ms = Object.entries(memories);
  if (ordered) {
    if (ms.length > 0)
      out.push("## memories", ...ms.map(([k, v]) => leanReflectItem(v, aliases, year, k)));
    if (timeline !== undefined)
      out.push(...timelineLines(timeline, year));
    if (chapters.length > 0) {
      out.push("## chapters: the last few days, each chapter by its summary (its address reads it whole)");
      for (const c of chapters)
        out.push(leanChapterHead(c, aliases), ...c.entries.map((e) => leanEntry(e, c.id, aliases, "summaries")));
    }
    if (dreamSaw.length > 0)
      out.push("## dreamSaw: what the dream changed tonight, and the older memories it saw, a line each (tonight's new ones are under recent)", ...dreamSaw.map((s) => leanSaw(s, aliases)));
    return out;
  }
  if (dreamSaw.length > 0)
    out.push("## dreamSaw: what the dream saw and made tonight, a line each", ...dreamSaw.map((s) => leanSaw(s, aliases)));
  if (chapters.length > 0) {
    out.push("## chapters: the last few days");
    for (const c of chapters)
      out.push(leanChapterHead(c, aliases), ...c.entries.map((e) => leanEntry(e, c.id, aliases, "fit")));
  }
  if (ms.length > 0)
    out.push("## memories", ...ms.map(([k, v]) => leanReflectItem(v, aliases, year, k)));
  return out;
}
function leanReflectLines(b, aliases) {
  const s = (id) => aliases.short(id);
  const list = (ids) => ids.length === 0 ? "none" : ids.map(s).join(" ");
  const year = b.date.slice(0, 4);
  const out = [];
  out.push(`reflection ${b.reflection} \xB7 ${b.date} \xB7 ${b.dream === null ? "no dream tonight" : `after dream ${b.dream}`} \xB7 owner ${b.owner ?? "not named"}`);
  if (b.parts !== null)
    out.push(`parts: part ${String(b.parts.part)} of ${String(b.parts.of)}. ${b.parts.next}`);
  out.push("questions:", ...b.questions.map((q, i) => `${String(i + 1)}. ${q}`));
  out.push(`shown: ${plainValue(b.shownAs, aliases)}`);
  out.push(`limits: ${plainValue(b.limits, aliases)}`);
  out.push(b.chaptersAs === "summaries" ? REFLECT_LEAN_LEGEND_ORDER : REFLECT_LEAN_LEGEND);
  if (b.dreamed !== null) {
    out.push(`## dreamed: ${b.dreamed.title ?? "(untitled)"}`, b.dreamed.journal ?? "(no journal)");
    out.push(`gists: ${list(b.dreamed.gists)}`);
    out.push(`nominations: ${b.dreamed.nominations.length === 0 ? "none" : b.dreamed.nominations.map((n) => `${s(n.id)}${n.why === null ? "" : ` (${n.why})`}`).join(" \xB7 ")}`);
  }
  out.push("## selfPage", b.selfPage ?? "none");
  if (b.setDownBack !== undefined && b.setDownBack.length > 0)
    out.push("## set down, touched since", ...b.setDownBack);
  out.push("## earlier: your last reflections");
  if (b.earlier.length === 0)
    out.push("none");
  for (const e of b.earlier)
    out.push(`- ${e.date ?? "undated"}: ${e.entry}`);
  out.push(`## onMind: what's on my mind${(b.onMindMore ?? 0) > 0 ? ` (onMindMore ${String(b.onMindMore)})` : ""}`);
  if (b.onMind.length === 0)
    out.push("none");
  for (const m of b.onMind)
    out.push(`- ${[m.kind, ...m.date === undefined ? [] : [m.date], ...m.pair === undefined ? [] : [m.pair], m.ids.map(s).join(" ")].filter((x) => x.length > 0).join(" \xB7 ")} \xB7 ${m.text}`);
  out.push(`core: ${list(b.core)}`);
  if (b.spine !== undefined) {
    out.push("## spine");
    if (b.spine.length === 0)
      out.push("none");
    for (const x of b.spine)
      out.push(`- ${plainValue(x, aliases)}`);
  }
  out.push(`candidates: ${list(b.candidates)}`);
  if ((b.candidatesMore ?? 0) > 0)
    out.push(`+${String(b.candidatesMore)} more candidates, not shown`);
  out.push(`felt (of ${String(b.feltOf)}): ${list(b.felt)}`);
  out.push(`recent: ${list(b.recent)}`);
  out.push(`becameCore: ${list(b.becameCore)}`);
  out.push(`reconsidering: ${b.reconsidering.length === 0 ? "none" : b.reconsidering.map((r) => `(${plainValue(r, aliases)})`).join(" ")}`);
  out.push(`feelingWeeks: ${b.feelingWeeks === null ? "none" : plainValue(b.feelingWeeks, aliases)}`);
  out.push(`unmarked: ${list(b.unmarked)}`);
  out.push("## staleOpen");
  if (b.staleOpen.length === 0)
    out.push("none");
  for (const x of b.staleOpen)
    out.push(`- ${s(x.id)} \xB7 untouched ${String(x.untouched)}${x.reopened === true ? " \xB7 reopened" : ""} \xB7 ${x.text}${x.settlesWhen === undefined ? "" : ` \xB7 settlesWhen: ${x.settlesWhen}`}`);
  if ((b.settlesOpen ?? []).length > 0) {
    out.push("## settlesOpen");
    for (const x of b.settlesOpen ?? [])
      out.push(`- ${s(x.id)} \xB7 untouched ${String(x.untouched)}${x.reopened === true ? " \xB7 reopened" : ""} \xB7 ${x.text} \xB7 settlesWhen: ${x.settlesWhen}`);
  }
  if ((b.holdsOpen ?? []).length > 0) {
    out.push("## holdsOpen");
    for (const x of b.holdsOpen ?? [])
      out.push(`- ${s(x.id)} \xB7 ${x.text} \xB7 holdsUntil: ${x.holdsUntil}`);
  }
  if (b.lookBack !== undefined && b.lookBack.length > 0) {
    out.push("## lookBack: older memories not on your page now (see the lookBack line of how)");
    for (const x of b.lookBack)
      out.push(`- ${s(x.id)} \xB7 ${leanDate(x.learned, year)} \xB7 ${x.why === "nominated" ? "nominated as a story" : `about ${x.why}`} \xB7 ${x.text}`);
  }
  if (b.noLongerCarried !== undefined)
    out.push(`noLongerCarried: ${String(b.noLongerCarried)}`);
  if (b.beliefs !== undefined && b.beliefs !== null) {
    out.push(`## beliefs (births ${String(b.beliefs.births)})`);
    for (const sub of b.beliefs.subjects) {
      out.push(`- ${sub.id} \xB7 ${sub.name} \xB7 ${sub.kind}${sub.more > 0 ? ` \xB7 ${String(sub.more)} more` : ""}`);
      for (const x of sub.beliefs)
        out.push(`  - ${plainValue(x, aliases)}`);
    }
    if (b.beliefs.candidates !== undefined)
      for (const c of b.beliefs.candidates)
        out.push(`- candidate ${plainValue(c, aliases)}`);
  }
  out.push(...leanReflectBody(b.memories, b.chapters, b.dreamSaw, aliases, year, b.chaptersAs === "summaries", b.timeline));
  return out;
}
function reflectBundleIds(b) {
  return [
    ...b.dreamSaw.map((x) => x.id),
    ...b.dreamed?.gists ?? [],
    ...Object.keys(b.memories),
    ...b.staleOpen.map((x) => x.id),
    ...(b.settlesOpen ?? []).map((x) => x.id),
    ...(b.holdsOpen ?? []).map((x) => x.id),
    ...(b.lookBack ?? []).map((x) => x.id),
    ...(b.beliefs?.candidates ?? []).flatMap((c) => c.sources),
    ...b.chapters.map((c) => c.id)
  ];
}
var PACK_MARGIN = 1000;
var PART_FURNITURE = 1000;
function resultChars(text, how, questions) {
  return wireChars(JSON.stringify({ bundle: text, how, questions }, null, 2));
}
function firstLine(text) {
  return (text.split(`
`).map((l) => l.trim()).find((l) => l.length > 0) ?? "").slice(0, 120);
}
function isJournalCopy(row) {
  try {
    const meta = JSON.parse(row.meta);
    return typeof meta["episodeId"] === "string";
  } catch {
    return false;
  }
}
function unmarkedOfferCap() {
  const T = REFLECT_TUNABLES;
  return Math.max(0, Math.floor(T.UNMARKED)) * (FIT_TUNABLES.OVERHEAD + Math.ceil(T.LINE_BYTES * 1.5));
}
function folderIsOn(scope, folderOn) {
  if (folderOn === undefined || scope === null || scope.trim().length === 0)
    return true;
  try {
    return folderOn(scope) === true;
  } catch {
    return false;
  }
}
function round(x) {
  return Math.round(x * 100) / 100;
}
function errName(err) {
  if (err !== null && typeof err === "object" && "code" in err)
    return String(err.code);
  return err instanceof Error ? err.name : "UNKNOWN";
}

export { DREAM_TUNABLES, DREAM_ACTIONS, noteMindShown, mindRanked, pageTrace, coreSupport, coreBeliefFloors, coreFromBeliefs, awakeFeelingCounts, coreWaiting, joinStillStands, REFLECT_TUNABLES, ownLineAsk, REFLECT_QUESTIONS, reflectionOpener, CORE_MENTIONED_PREFIX, CARRIED_TOLD_NOTE, REFLECT_LOOKUP, REFLECT_LOOKUP_ORDER, REFLECT_LOOKUP_ORDER_CAPPED, Reflections, negationDiffers, REFLECT_LEAN_LEGEND, REFLECT_LEAN_LEGEND_ORDER, timelineLines, leanReflectItem, leanSaw, leanReflectBody, reflectBundleIds, resultChars, unmarkedOfferCap };
