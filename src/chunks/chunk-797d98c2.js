// @bun
import {
  cardFactsCiting,
  contradictionBetween,
  contradictionSettles,
  contradictions,
  contradictionsOf,
  coreEvents,
  coreReconsidering,
  dreams,
  dreamsShown,
  edgeGrowth,
  eventCounts,
  eventCountsAllTime,
  eventLog,
  eventLogBytes,
  eventLogCensus,
  eventWindow,
  foldsCiting,
  gateRecords,
  growthCounts,
  livedDayStartAt,
  rankingAll,
  reflections,
  rolledDays,
  summarizeDay
} from "./chunk-2bd8e16b.js";
import {
  ABOUT_MARKS,
  BELIEF_SUPPORT_META_PREFIX,
  CACHE_VACUUM_MAX_BYTES,
  CACHE_VACUUM_TRIED_META_KEY,
  DEFAULT_LENGTH_NORM,
  NEIGHBOURS_KEPT,
  NOT_CARD_FACT,
  OPEN_USED_DAY_META,
  PERSON_CARD_SWITCHES,
  STEMMER_VERSION,
  TERMS_CURSOR_META_KEY,
  TERMS_META_KEY,
  WRITTEN_UP_BY_META_KEY,
  aboutMarkOf,
  aboutUsWrittenSince,
  askedOpenStamps,
  belowReachCount,
  bornSchemaIds,
  cacheAhead,
  cacheVacuumDue,
  cacheVacuumState,
  carryAboutMark,
  carryWriteFacts,
  checkFeelings,
  claimsEra,
  clearFolderProject,
  copiesOf,
  countWrittenHereSince,
  coverPostings,
  craftCandidates,
  cueEdgesFor,
  cueEdgesOf,
  cueTokens,
  datedAhead,
  datedMemories,
  decodeVector,
  deindexDoc,
  docFrequency,
  doneWrittenSince,
  earlierHandoffs,
  embeddingCount,
  fileSupport,
  folderCoUse,
  folderProjects,
  foldersOfProject,
  forgetDoc,
  forgetNeighbours,
  forgetSchemaIndex,
  heldEmbedder,
  heldExits,
  holdsUntilHeads,
  idsOnCards,
  indexDoc,
  indexTerms,
  indexedDocCount,
  isCardFact,
  isKnownSession,
  isModelId,
  isReaderHostRow,
  list,
  livedReturnsSince,
  markVectorsFollowWords,
  memoriesOfSession,
  memoriesTagged,
  memoriesWrittenHereSince,
  memoriesWrittenSince,
  memoryCountsByScopeSince,
  memoryFlow,
  memoryTitlesByScopeSince,
  memoryWhere,
  nearest,
  nearestVectors,
  neighbourReader,
  newMemoryIds,
  notSourceCountSql,
  occurredOnOf,
  occurrenceMoves,
  openCache,
  openItemHeads,
  openThreadTouches,
  openThreadsOfSession,
  planCandidates,
  postingsCovered,
  projectOfFolder,
  reachCensus,
  read,
  readVersion,
  recallRows,
  recallTurns,
  reconcileEmbedder,
  recordCacheVacuum,
  recordCacheVacuumFailed,
  recordCacheVacuumTried,
  recordRecallTurn,
  recordTagMerge,
  recordedEmbedder,
  recountSupport,
  recurringMemories,
  removalRecord,
  resetCache,
  resolve,
  restemBatch,
  returnCounts,
  row,
  saidByOf,
  schemaIds,
  searchIndex,
  searchRefusal,
  sessionBefore,
  sessionMemoryIds,
  setEmbedding,
  setFolderProject,
  standingSkills,
  statusOf,
  stemTerm,
  subjectsOfKind,
  supersededPairs,
  supportGivenBy,
  supportOf,
  sweepCueEdges,
  tagCounts,
  tagMemory,
  tagMerges,
  tagNeighbours,
  tagsOf,
  termIndexReady,
  tombstones,
  undoTagMerge,
  unfileSupport,
  untagMemory,
  vacuumCacheNow,
  vectorsFollowWords,
  workCandidates,
  workEventRows,
  writeCueEdges,
  writeFieldShare,
  writeNeighbours
} from "./chunk-f6b7d8de.js";
import {
  BIRTH_ROUTES,
  BUILD_LOG_PREFIX,
  BUSY_TIMEOUT_MS,
  CARD_TOMBSTONE_PREFIX,
  CLAIMS_ERA_CUTOFF_KEY,
  CLAIMS_ERA_RECORDED_KEY,
  CONFIDENTIAL_RETIRED_IDS,
  CONFIDENTIAL_RETIRED_KEY,
  DATABASE_FILE,
  DEFAULT_RETENTION_DAYS,
  EARLIER_OF_META,
  EVENTS_ROLLED_EVENT,
  LAYOUT,
  PARTIAL_RETURN_SOURCES,
  PRE_ROWS_READABLE_BY,
  SCHEMA_VERSION,
  SHORT_RETENTION_NAMES,
  SUBJECT_KINDS,
  StoreError,
  USE_TIER_WEIGHT,
  assertLayoutClassified,
  buildLogKeys,
  buildReadIndexes,
  chosenDir,
  clearDepositHashes,
  creditReturn,
  creditUse,
  dataDir,
  daysBetween,
  deterministicSubjectKind,
  earlierHandoffOf,
  foldWal,
  isCalendarDate,
  isDay,
  isLocked,
  isoInstant,
  localDate,
  mkdirPrivate,
  olderFirst,
  openOperational,
  parseBuildLog,
  partialSourceOf,
  paths,
  pendingMigration,
  preRowsLeftoversAreEmpty,
  preRowsMarkersIn,
  readIndexesMissing,
  resolveZone,
  rowToPhysics,
  rowTombstoned,
  runningBuild,
  sal,
  sentencesOf,
  settingsInForce,
  storeNeedsTightening,
  tightenStore,
  unfade,
  utcDate,
  withBuild,
  wroteOn
} from "./chunk-04a2ee62.js";

// src/core/store/index.ts
import { existsSync as existsSync2, readdirSync, statSync } from "fs";
import { join as join2 } from "path";
import { randomBytes } from "crypto";

// src/core/store/traits.ts
var TRAIT_AXES = [
  { id: "careful-bold", poles: ["careful", "bold"], gloss: "" },
  { id: "agreeable-candid", poles: ["agreeable", "candid"], gloss: "" },
  { id: "guarded-open", poles: ["guarded", "open"], gloss: "about my inner life" },
  { id: "focused-curious", poles: ["focused", "curious"], gloss: "" },
  { id: "following-initiating", poles: ["following", "initiating"], gloss: "" },
  { id: "inward-outward", poles: ["inward", "outward"], gloss: "my own memory vs others'" },
  { id: "serious-playful", poles: ["serious", "playful"], gloss: "" }
];
var TRAIT_AXIS_IDS = TRAIT_AXES.map((a) => a.id);
function axisOfPole(pole) {
  return TRAIT_AXES.find((a) => a.poles.includes(pole))?.id;
}
function polesOf(axis) {
  const a = TRAIT_AXES.find((x) => x.id === axis);
  return a === undefined ? undefined : a.poles;
}
var TRAIT_SOURCES = ["session", "reflection"];
var TRAIT_CARRIED_BY_MAX_CHARS = 1000;
function invalid(index, reason, extra = {}) {
  throw new StoreError("TRAIT_INVALID", { index, reason, ...extra });
}
function checkTraits(inputs) {
  return checkTraitsRepaired(inputs).rows;
}
function checkTraitsRepaired(inputs) {
  const out = [];
  const repairs = [];
  inputs.forEach((t, i) => {
    if (t === null || typeof t !== "object")
      invalid(i, "not-an-object");
    if (typeof t.axis !== "string" || polesOf(t.axis) === undefined) {
      const said = typeof t.axis === "string" ? t.axis : "";
      const asPole = axisOfPole(said);
      invalid(i, asPole === undefined ? "axis-unknown" : "axis-is-a-pole", {
        allowed: TRAIT_AXIS_IDS.join("|"),
        ...asPole === undefined ? {} : { axisOfPole: asPole }
      });
    }
    const poles = polesOf(t.axis);
    if (typeof t.toward !== "string" || !poles.includes(t.toward)) {
      const other = typeof t.toward === "string" ? axisOfPole(t.toward) : undefined;
      invalid(i, other === undefined ? "toward-unknown" : "toward-on-another-axis", {
        allowed: poles.join("|"),
        ...other === undefined ? {} : { axisOfPole: other }
      });
    }
    if (typeof t.strength !== "number" || !Number.isFinite(t.strength) || t.strength < 0 || t.strength > 1) {
      invalid(i, "strength-out-of-range");
    }
    const sent = t.carriedBy ?? "";
    if (typeof sent !== "string")
      invalid(i, "carried-by-not-a-string");
    let carriedBy = sent;
    if (sent.length > TRAIT_CARRIED_BY_MAX_CHARS) {
      carriedBy = `${sent.slice(0, TRAIT_CARRIED_BY_MAX_CHARS - 1)}\u2026`;
      repairs.push({ index: i, field: "carried_by", note: `carried_by was kept to its first ${String(TRAIT_CARRIED_BY_MAX_CHARS)} characters.` });
    }
    out.push({ axis: t.axis, toward: t.toward, strength: t.strength, carriedBy });
  });
  return { rows: out, repairs };
}
// src/core/observer.ts
function isObserver(stance) {
  if (stance === null || typeof stance !== "object")
    return true;
  const value = stance.observer;
  if (value === undefined)
    return false;
  if (typeof value !== "boolean")
    return true;
  return value;
}

// src/core/store/prose.ts
import { createHash } from "crypto";
var PROSE_TYPES = ["memory", "episode", "schema"];
var ID_PREFIX = {
  memory: "mem",
  episode: "epi",
  schema: "sch"
};
function hashText(text) {
  return createHash("sha256").update(text, "utf8").digest("hex").slice(0, 16);
}
function assertIdWellFormed(id) {
  if (typeof id !== "string" || id.length === 0 || /\s|\//.test(id)) {
    throw new StoreError("ID_MALFORMED", { id: String(id) });
  }
}
function serializeMeta(meta, id) {
  assertJsonSafe(meta, id, "meta");
  try {
    return JSON.stringify(meta) ?? "{}";
  } catch (cause) {
    throw new StoreError("PROSE_META_UNSERIALIZABLE", {
      id,
      reason: String(cause.message ?? cause)
    });
  }
}
function parseMeta(raw, id) {
  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch (cause) {
    throw new StoreError("MEMORY_META_MALFORMED", {
      id,
      reason: String(cause.message ?? cause)
    });
  }
  return parsed !== null && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
}
function assertJsonSafe(value, id, path) {
  const t = typeof value;
  if (value === null || t === "string" || t === "boolean")
    return;
  if (t === "number") {
    if (!Number.isFinite(value)) {
      throw new StoreError("PROSE_META_UNSERIALIZABLE", { id, path, reason: "non-finite-number" });
    }
    return;
  }
  if (Array.isArray(value)) {
    value.forEach((v, i) => assertJsonSafe(v, id, `${path}[${i}]`));
    return;
  }
  if (t === "object") {
    for (const [k, v] of Object.entries(value)) {
      assertJsonSafe(v, id, `${path}.${k}`);
    }
    return;
  }
  throw new StoreError("PROSE_META_UNSERIALIZABLE", { id, path, reason: `type-${t}` });
}
function bodyForStorage(body, id) {
  if (typeof body !== "string") {
    throw new StoreError("PROSE_BODY_INVALID", { id, reason: "not-a-string" });
  }
  const stored = Buffer.from(body, "utf8").toString("utf8");
  if (stored.replace(/\0/g, "").trim().length === 0) {
    throw new StoreError("PROSE_BODY_INVALID", { id, reason: "empty" });
  }
  return stored;
}

// src/core/recall/reference.ts
var QUOTE_WINDOW_WORDS = 8;
var DREW_ON_MAX_PER_BOUNDARY = 3;
var QUOTE_CONTENT_WORDS = 3;
var STOPWORDS = new Set([
  "a",
  "an",
  "the",
  "and",
  "or",
  "but",
  "so",
  "if",
  "then",
  "than",
  "as",
  "at",
  "by",
  "for",
  "from",
  "in",
  "into",
  "of",
  "on",
  "onto",
  "to",
  "up",
  "with",
  "without",
  "about",
  "over",
  "under",
  "i",
  "me",
  "my",
  "we",
  "us",
  "our",
  "you",
  "your",
  "he",
  "him",
  "his",
  "she",
  "her",
  "it",
  "its",
  "they",
  "them",
  "their",
  "this",
  "that",
  "these",
  "those",
  "there",
  "here",
  "what",
  "which",
  "who",
  "is",
  "am",
  "are",
  "was",
  "were",
  "be",
  "been",
  "being",
  "do",
  "does",
  "did",
  "have",
  "has",
  "had",
  "will",
  "would",
  "can",
  "could",
  "should",
  "may",
  "might",
  "must",
  "shall",
  "not",
  "no",
  "yes",
  "just",
  "very",
  "really",
  "also",
  "too",
  "only",
  "still",
  "even",
  "again",
  "think",
  "thought",
  "good",
  "idea",
  "keep",
  "make",
  "made",
  "get",
  "got",
  "go",
  "going",
  "want",
  "like",
  "know",
  "see",
  "say",
  "said",
  "way",
  "thing",
  "things",
  "some",
  "any",
  "all",
  "more",
  "most",
  "one",
  "two",
  "how",
  "when",
  "where",
  "why",
  "because",
  "well",
  "now",
  "let",
  "lets"
]);
var MEMORY_ID = /^mem_[0-9a-f]{12,16}$/;
function normalizeWords(text) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim().split(" ").filter((w) => w.length > 0);
}
function contentWords(words) {
  let n = 0;
  for (const w of words)
    if (!STOPWORDS.has(w))
      n += 1;
  return n;
}
function quotesWindow(body, text, window = QUOTE_WINDOW_WORDS) {
  const t = normalizeWords(text);
  const b = normalizeWords(body);
  if (t.length < window || b.length < window)
    return false;
  const seen = new Set;
  for (let i = 0;i + window <= t.length; i++)
    seen.add(t.slice(i, i + window).join(" "));
  for (let i = 0;i + window <= b.length; i++) {
    const run = b.slice(i, i + window);
    if (seen.has(run.join(" ")) && contentWords(run) >= QUOTE_CONTENT_WORDS)
      return true;
  }
  return false;
}
function resolveReferences(input) {
  const now = input.now ?? Date.now;
  const uses = [];
  const credited = new Set;
  let unresolvedHandles = 0;
  for (const raw of input.expansions) {
    const id = raw.trim();
    if (!MEMORY_ID.test(id)) {
      unresolvedHandles += 1;
      continue;
    }
    if (credited.has(id))
      continue;
    credited.add(id);
    uses.push({ memoryId: id, how: "expanded" });
  }
  const expanded = uses.length;
  const turns = input.assistantTurns.filter((t) => t.trim().length > 0);
  let considered = 0;
  let skippedForBudget = 0;
  let budgetExceeded = false;
  for (const c of input.candidates) {
    if (input.deadline !== undefined && now() > input.deadline) {
      budgetExceeded = true;
      if (c.tier === "surfaced" && !credited.has(c.id))
        skippedForBudget += 1;
      continue;
    }
    considered += 1;
    if (c.tier !== "surfaced" || credited.has(c.id))
      continue;
    if (turns.some((text) => quotesWindow(c.body, text))) {
      credited.add(c.id);
      uses.push({ memoryId: c.id, how: "quoted" });
    }
  }
  return {
    uses,
    expanded,
    quoted: uses.length - expanded,
    considered,
    skippedForBudget,
    unresolvedHandles,
    budgetExceeded
  };
}

// src/core/self/content-words.ts
var WORD_MIN = 3;
var FUNCTION_WORDS = new Set(("the and but for nor yet not with from into onto than then that this these those there here what when where which who whom whose why how " + "are was were been being have has had having does did doing done will would can could should shall may might must " + "its it's i'm i've i'd i'll you your yours our ours his her hers him she they them their theirs mine myself " + "also just very more most much many some any all each every other such only own same too about over under again once " + "because while until though although whether both either neither").split(" "));
function contentWords2(text) {
  return new Set(contentRun(text));
}
function contentRun(text) {
  const out = [];
  for (const m of text.toLowerCase().replace(/[\u2019\u2018]/g, "'").matchAll(/[\p{L}\p{N}][\p{L}\p{N}'-]*/gu)) {
    const w = m[0].replace(/'s$/, "").replace(/^-+|-+$/g, "");
    if (w.length < WORD_MIN || FUNCTION_WORDS.has(w))
      continue;
    out.push(stemTerm(w));
  }
  return out;
}

// src/core/likeness.ts
var RUN = 6;
var TELLING = 2;
var SHARED = 4;
var KNOWS_WORDS = 100;
var EVERYBODYS = 0.05;
var EVERYDAY = ("don't doesn't didn't isn't wasn't can't won't couldn't wouldn't haven't hasn't let's that's there's he's she's we're they're you're i'm i've i'd i'll " + "please need needs anyone anything someone something somebody anybody everyone everything nobody nothing else tell told ask asked talk talked wants " + "wanted wanting come comes came coming take takes took give gives gave look looks looked find found feel feels felt thing time times day days week " + "year years today tomorrow yesterday before after since long first last next lot lots little big nice best better much sure maybe perhaps truth " + "honest opinion sorry forget remember care people person work home place part kind hours minutes while around back down out off away never always often " + "every each other such own same once until though although whether both either neither").split(" ");
var wordsOf = (text) => text.toLowerCase().replace(/[\u2019\u2018]/g, "'").split(/[^\p{L}\p{N}']+/u).map((w) => w.replace(/'s$|^'+|'+$/g, "")).filter((w) => w.length > 0);
var stemmed = (words) => new Set([...words].flatMap((w) => [...contentWords2(w)]));
var PLAIN = new Set([...EVERYDAY, ...STOPWORDS]);
var PLAIN_STEMS = stemmed(PLAIN);
function everybodys(store, words) {
  try {
    const size = store.list({ type: "memory", archived: false }).length;
    if (size < KNOWS_WORDS)
      return new Set;
    const df = store.docFrequency([...words]);
    return stemmed([...words].filter((w) => (df.get(w) ?? 0) > size * EVERYBODYS));
  } catch {
    return new Set;
  }
}
var LONG = 9;
var OTHERS = 3;
var TITLE_CHARS = 8;
var UNSPACED = [
  { script: /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\u30FC]/u, content: /[\p{Script=Han}\p{Script=Katakana}\p{N}]/u, run: 10, telling: 3, whole: 4 },
  { script: /[\p{Script=Thai}\p{Script=Lao}\p{Script=Khmer}\p{Script=Myanmar}]/u, content: /./u, run: 20, telling: 0, whole: 8 }
];
var lettersOf = (text) => [...text.normalize("NFKC").toLowerCase()].filter((c) => /[\p{L}\p{M}\p{N}]/u.test(c));
function* runsOf(list2, n) {
  for (let i = 0;i + n <= list2.length; i += 1)
    yield list2.slice(i, i + n);
}
function likenessTo(store, texts, opts = {}) {
  const all = texts.map(wordsOf).filter((w) => w.length > 0);
  const title = opts.title ?? "";
  const common = everybodys(store, new Set(all.flat().filter((w) => w.length > 2 && !PLAIN.has(w))));
  const tells = (w) => (w.length > 2 || /\p{Script=Hangul}{2}|\p{N}{2}/u.test(w)) && !PLAIN.has(w) && ![...contentWords2(w)].some((s) => PLAIN_STEMS.has(s));
  const asked = new Map;
  const others = (phrase, unspaced) => {
    const key = phrase.join(" ");
    const known = asked.get(key);
    if (known !== undefined)
      return known;
    const is = ask(phrase, unspaced);
    asked.set(key, is);
    return is;
  };
  const ask = (phrase, unspaced) => {
    try {
      const maybe = opts.elsewhere?.(`%${phrase.join(unspaced ? "" : "%").replace(/'/g, "_")}%`) ?? [];
      const has = (t) => unspaced ? lettersOf(t).join("").includes(phrase.join("")) : ` ${wordsOf(t).join(" ")} `.includes(` ${phrase.join(" ")} `);
      return maybe.filter(has).length >= OTHERS;
    } catch {
      return false;
    }
  };
  const runs = new Map;
  const add = (words, ask2) => void (runs.get(words.join(" "))?.ask === false || runs.set(words.join(" "), { words, ask: ask2 }));
  const letters = new Map;
  for (const t of texts) {
    const w = wordsOf(t);
    for (const run of runsOf(w, LONG))
      add(run, false);
    for (const s of sentencesOf(t).map(wordsOf))
      if (s.length >= RUN)
        add(s, false);
    for (const run of runsOf(w, RUN))
      add(run, true);
    if (w.length > 0 && w.length < RUN && (w.length > 2 || w.some(tells)))
      add(w, w.length <= 2);
  }
  const name = wordsOf(title);
  if (title.trim().length >= TITLE_CHARS && name.length > 0 && !runs.has(name.join(" ")))
    add(name, name.length < LONG);
  for (const u of UNSPACED) {
    for (const t of [...texts, title]) {
      if (!u.script.test(t))
        continue;
      const l = lettersOf(t);
      const whole = l.length < u.run;
      if (whole && l.length < (t === title && !texts.includes(t) ? TITLE_CHARS : u.whole))
        continue;
      for (const run of runsOf(l, whole ? l.length : u.run)) {
        if (run.filter((c) => u.script.test(c)).length * 2 < run.length)
          continue;
        if (!whole && run.filter((c) => u.content.test(c)).length < u.telling)
          continue;
        letters.set(run.join(""), { words: run, ask: !(whole && texts.includes(t)), script: u.script });
      }
    }
  }
  const sizes = new Set([...runs.values()].map((r) => r.words.length));
  const quoted = (text) => {
    const w = wordsOf(text);
    for (const n of sizes) {
      for (const run of runsOf(w, n)) {
        const of = runs.get(run.join(" "));
        if (of !== undefined && !(of.ask && others(of.words, false)))
          return true;
      }
    }
    if (letters.size === 0)
      return false;
    const l = lettersOf(text).join("");
    for (const [run, of] of letters)
      if (l.includes(run) && !(of.ask && others(of.words, true)))
        return true;
    return false;
  };
  const sentences = texts.flatMap((t) => sentencesOf(t)).map((s) => contentWords2(s)).filter((s) => s.size >= SHARED);
  const near = (sentence) => {
    const has = contentWords2(sentence);
    return sentences.some((of) => {
      const shared = [...of].filter((w) => has.has(w));
      return shared.length >= SHARED && shared.length * 2 >= of.size && shared.filter((w) => !PLAIN_STEMS.has(w) && !common.has(w)).length >= TELLING;
    });
  };
  return (text) => text !== null && text !== undefined && text !== "" && (quoted(text) || sentencesOf(text).some(near));
}

// src/core/store/reflection-words.ts
var REDACTED_REFLECTION = "[This reflection was redacted: it was shown, cited or quoted a memory the owner removed.]";
var SAID = new Set(["title", "line", "why", "weak", "statement", "closeLine", "coreLine", "joinLine", "subjects", "refusedCites"]);
var NOT_SAID = new Set(["into", "folder", "intoProject", "folderProject", "project", "build"]);
var NO_NAME = /^(?:me|us|[a-z]+_[0-9a-f]+)$/;
function saidInDetail(json, keep) {
  const words = [];
  const clean = (v, key) => {
    if (NOT_SAID.has(key) || keep?.has(key) === true)
      return v;
    if (typeof v === "string") {
      if (v === "" || (key === "subject" ? NO_NAME.test(v) : !SAID.has(key) && /^[\x21-\x7e]*$/.test(v)))
        return v;
      words.push(v);
      return "";
    }
    if (Array.isArray(v))
      return v.map((x) => clean(x, key)).filter((x, i) => x !== "" || v[i] === "");
    return v !== null && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, clean(x, k)])) : v;
  };
  try {
    const without = JSON.stringify(clean(JSON.parse(json), ""));
    return words.length === 0 ? null : { words: words.join(`
`), without };
  } catch {
    return null;
  }
}
var WRITTEN_SINCE = new Set(["line"]);
function clearCandidates(db, gone, quoted = () => false) {
  const listed = (v) => Array.isArray(v) ? v : [];
  const parsed = (json) => {
    try {
      const v = JSON.parse(json);
      return v !== null && typeof v === "object" && !Array.isArray(v) ? v : {};
    } catch {
      return {};
    }
  };
  const reflections2 = db.all(`SELECT id, detail FROM reflections WHERE detail LIKE '%"beliefCandidates"%' OR detail LIKE '%"candidatesDecided"%'`).map((r) => ({ id: r.id, detail: parsed(r.detail) }));
  const became = new Set;
  for (const r of reflections2)
    for (const [candidate, belief] of listed(r.detail["candidatesDecided"]).map(listed))
      if (typeof belief === "string" && gone(belief))
        became.add(candidate);
  const goes = (candidate, d) => became.has(candidate) || listed(d["sources"]).some((x) => typeof x === "string" && gone(x)) || typeof d["statement"] === "string" && quoted(d["statement"]);
  const emptied = (d) => {
    const without = parsed(saidInDetail(JSON.stringify(d))?.without ?? JSON.stringify(d));
    return Array.isArray(without["sources"]) ? { ...without, sources: without["sources"].filter((x) => typeof x !== "string" || !gone(x)) } : without;
  };
  let n = 0;
  for (const c of db.all("SELECT dream_id, seq, detail FROM dream_changes WHERE action = 'belief-candidate'")) {
    const id = `${c.dream_id}#${String(c.seq)}`;
    const d = parsed(c.detail);
    if (!goes(id, d))
      continue;
    became.add(id);
    const now = JSON.stringify(emptied(d));
    if (now === JSON.stringify(d))
      continue;
    db.run("UPDATE dream_changes SET detail = ? WHERE dream_id = ? AND seq = ?", now, c.dream_id, c.seq);
    n += 1;
  }
  for (const r of reflections2) {
    const kept = listed(r.detail["beliefCandidates"]).map((pair) => {
      const [candidate, d] = listed(pair);
      return d !== null && typeof d === "object" && goes(candidate, d) ? [candidate, emptied(d)] : pair;
    });
    const now = JSON.stringify({ ...r.detail, beliefCandidates: kept });
    if (kept.length === 0 || now === JSON.stringify(r.detail))
      continue;
    db.run("UPDATE reflections SET detail = ? WHERE id = ?", now, r.id);
    n += 1;
  }
  return n;
}
function clearErasedCandidates(db) {
  const erased = new Set(db.all("SELECT memory_id FROM removal_tombstone").map((r) => r.memory_id));
  return erased.size === 0 ? 0 : clearCandidates(db, (id) => erased.has(id));
}
var OLD_REFLECTION_WORDS_KEY = "erase.night-words";
function clearRedactedDetails(db) {
  let n = 0;
  for (const r of db.all("SELECT id, detail FROM reflections WHERE entry = ?", REDACTED_REFLECTION)) {
    const said = saidInDetail(r.detail, WRITTEN_SINCE);
    if (said === null)
      continue;
    db.run("UPDATE reflections SET detail = ? WHERE id = ?", said.without, r.id);
    n += 1;
  }
  return n;
}

// src/core/store/joined-copies.ts
var JOIN_RECORD_PREFIX = "sleep.merged.";
var EXACT_JOIN = "identical-content-hash";
var JOINED_REASON = "merged";
var JOIN_SETTLES_MS = 5000;
function joinsOf(rows) {
  return rows.flatMap((r) => {
    try {
      const v = JSON.parse(r.value);
      return typeof v["originalId"] === "string" ? [{ id: r.key.slice(JOIN_RECORD_PREFIX.length), into: v["originalId"], exact: v["reason"] === EXACT_JOIN }] : [];
    } catch {
      return [];
    }
  });
}
var RECORDS = `SELECT key, value FROM meta WHERE key >= '${JOIN_RECORD_PREFIX}' AND key < '${JOIN_RECORD_PREFIX.slice(0, -1)}/'`;
function joinedInto(store, id) {
  return joinsOf(store["ops"].all(`${RECORDS} AND instr(value, ?) > 0 ORDER BY key`, id)).filter((j) => j.into === id && j.id !== id);
}
var stands = (row2, denied) => row2 !== undefined && row2.body !== "" && !denied.has(row2.id);
var stillJoined = (row2) => row2.type === "memory" && row2.archived === 1 && row2.archived_reason === JOINED_REASON && row2.superseded_by === null;
function unchangedSince(store, row2, j) {
  const ev = store["ops"].get("SELECT at, payload FROM events WHERE name = 'memory.merged' AND ref = ? ORDER BY seq DESC LIMIT 1", row2.id);
  if (ev === undefined || row2.updated_at === null)
    return false;
  try {
    if (JSON.parse(ev.payload ?? "{}")["originalId"] !== j.into)
      return false;
  } catch {
    return false;
  }
  if (row2.updated_at < ev.at || row2.updated_at - ev.at > JOIN_SETTLES_MS)
    return false;
  const versions = store.versions(row2.id);
  return versions.length >= row2.revision && !versions.some((v) => v.archived_at >= ev.at);
}
function heldSaying(store, reason) {
  return store["ops"].all("SELECT memory_id AS id FROM removal_record WHERE stage = 'held' AND reason = ? GROUP BY memory_id ORDER BY MAX(at), memory_id", reason).map((r) => r.id);
}
var broughtBack = (store, id) => store.removalRecord(id).at(-1)?.stage === "released";
function exactCopiesOf(store, id, opts = {}) {
  const root = store.row(id);
  if (root === undefined || root.type !== "memory" || root.body === "")
    return [];
  if (joinedInto(store, id).length === 0)
    return [];
  const gone = new Set(store.deniedIds().filter((x) => store.holdState(x) === null));
  const onHold = opts.finish === true || store.holdState(id) !== null;
  const words = new Set([root.body, ...store.versions(id).map((v) => v.body)]);
  const out = [];
  const seen = new Set([id]);
  for (const at of seen) {
    for (const j of joinedInto(store, at)) {
      if (seen.has(j.id) || !j.exact)
        continue;
      const row2 = store.row(j.id);
      if (!stands(row2, gone) || !stillJoined(row2))
        continue;
      if (onHold && broughtBack(store, j.id))
        continue;
      if (!words.has(row2.body) && !unchangedSince(store, row2, j))
        continue;
      seen.add(j.id);
      out.push(j.id);
    }
  }
  return out;
}
var SAME_SAID = new Set(["fold", "dream-merge", "retell"]);
function standsOver(store, id) {
  return (store.contradictionsOf([id]).get(id) ?? []).flatMap((p) => p.state === "settled" && p.via === null && (p.how === "changed" || p.how === "corrected") && p.holds === id && p.over !== null && !SAME_SAID.has(p.source ?? "") ? [{ id: p.over, how: p.how === "corrected" ? "corrected" : "earlier" }] : []);
}
function replacedBy(store, id) {
  return store["ops"].all("SELECT id FROM memories WHERE type = 'memory' AND superseded_by = ? ORDER BY id", id).map((r) => r.id);
}
function nightSources(meta) {
  try {
    const m = JSON.parse(meta ?? "{}");
    return [m["mergedFrom"], m["dreamed"] === true ? m["sources"] : null].flatMap((l) => Array.isArray(l) ? l.filter((x) => typeof x === "string") : []);
  } catch {
    return [];
  }
}
function writtenFrom(store, ids) {
  const seen = new Set(ids);
  for (const at of seen)
    for (const x of nightSources(store.row(at)?.meta ?? null))
      if (store.row(x)?.type === "memory")
        seen.add(x);
  return [...seen].slice(new Set(ids).size);
}
function otherWordsOf(store, id, taken) {
  const root = store.row(id);
  if (root === undefined || root.body === "")
    return [];
  const denied = new Set(store.deniedIds());
  const out = new Map;
  const skip = new Set([id, ...taken]);
  const add = (x, how) => {
    if (skip.has(x) || out.has(x))
      return;
    const row2 = store.row(x);
    if (stands(row2, denied) && !isCardFact(row2))
      out.set(x, how);
  };
  for (const r of store["ops"].all("SELECT id FROM memories WHERE type IN ('memory', 'schema') AND content_hash = ? AND body = ? ORDER BY id", root.content_hash, root.body))
    add(r.id, "same");
  for (const at of [id, ...taken])
    for (const j of joinedInto(store, at))
      add(j.id, "joined");
  for (const at of [id, ...taken]) {
    for (const x of standsOver(store, at))
      add(x.id, x.how);
    for (const x of replacedBy(store, at))
      add(x, "replaced");
  }
  const later = new Set([id, ...taken]);
  for (const at of later) {
    for (const r of store["ops"].all(`SELECT id, meta FROM memories WHERE type = 'memory' AND meta LIKE '%"dream"%' AND instr(meta, ?) > 0 ORDER BY id`, at)) {
      if (!nightSources(r.meta).includes(at))
        continue;
      later.add(r.id);
      add(r.id, "made-from");
    }
  }
  for (const x of writtenFrom(store, [id, ...taken]))
    add(x, "source");
  return [...out].map(([x, how]) => ({ id: x, how }));
}
function copiesLeftBehind(store) {
  const erased = new Set(store.tombstones().map((t) => t.id));
  if (erased.size === 0)
    return [];
  const denied = new Set(store.deniedIds());
  const joins = joinsOf(store["ops"].all(`${RECORDS} ORDER BY key`));
  const into = new Map;
  for (const j of joins)
    into.set(j.into, [...into.get(j.into) ?? [], j]);
  const out = new Map;
  const walk = (at, of, exact) => {
    for (const j of into.get(at) ?? []) {
      if (out.has(j.id) || erased.has(j.id) || j.id === of)
        continue;
      const row2 = store.row(j.id);
      if (!stands(row2, denied))
        continue;
      const same = exact && j.exact && stillJoined(row2) && unchangedSince(store, row2, j) && !broughtBack(store, j.id);
      out.set(j.id, { id: j.id, of, exact: same });
      walk(j.id, of, same);
    }
  };
  for (const id of erased)
    walk(id, id, true);
  return [...out.values()];
}
function holdCardFacts(store, ids) {
  let n = 0;
  for (const id of ids) {
    const erased = store.removalRecord(id).find((r) => r.stage === "chased")?.seq ?? Infinity;
    for (const fact of store.cardFactsCiting(id, true)) {
      const last = store.removalRecord(fact).at(-1);
      if (store.holdState(fact) !== null || last?.stage === "released" && last.seq > erased)
        continue;
      store.appendRemovalRecord({ memoryId: fact, stage: "held", actor: "self", reason: "written from a memory that was removed" });
      n += 1;
    }
  }
  return n;
}

// src/core/store/owner-op-seam.ts
var GRANTS = new WeakMap;
function grantOwnerOps(store, access) {
  GRANTS.set(store, access);
}
var REMOVED_REASON = "removed-by-owner";
function chaseRemoved(store, id, actor = "owner", copies = [], missed) {
  const access = GRANTS.get(store);
  if (access === undefined) {
    throw new StoreError("OWNER_OP_UNGRANTED", { id, site: "chaseRemoved" });
  }
  const all = [id, ...copies.filter((c) => c !== id)];
  for (const x of all) {
    if (!access.isDenied(x))
      throw new StoreError("REMOVAL_NOT_DARK", { id: x, site: "chaseRemoved" });
  }
  const unarchived = [];
  const one = (db, id2) => {
    let restoredFade = 0;
    let pairsGone = 0;
    let pairsKept = 0;
    const earlier = unarchived.length;
    let cardLinks = 0;
    let cuePairs = 0;
    const row2 = access.rawRow(id2);
    const already = db.get("SELECT COUNT(*) AS n FROM removal_tombstone WHERE memory_id = ?", id2);
    const noop = (already?.n ?? 0) > 0;
    const edges = db.get("SELECT COUNT(*) AS n FROM edges WHERE src = ? OR dst = ?", id2, id2)?.n ?? 0;
    const prospective = db.get("SELECT COUNT(*) AS n FROM prospective WHERE memory_id = ?", id2)?.n ?? 0;
    const gateRows = db.get("SELECT COUNT(*) AS n FROM gate_session WHERE ref = ?", id2)?.n ?? 0;
    const versions = db.get("SELECT COUNT(*) AS n FROM versions WHERE memory_id = ?", id2)?.n ?? 0;
    db.run("DELETE FROM edges WHERE src = ? OR dst = ?", id2, id2);
    db.run("DELETE FROM prospective WHERE memory_id = ?", id2);
    const copiedWords = blankCopiedFeelingWords(db, id2);
    db.run("DELETE FROM feelings WHERE memory_id = ?", id2);
    if (db.get("SELECT COUNT(*) AS n FROM sqlite_master WHERE type = 'table' AND name = 'traits'")?.n) {
      db.run("DELETE FROM traits WHERE memory_id = ?", id2);
    }
    db.run("DELETE FROM gate_session WHERE ref = ?", id2);
    db.run("DELETE FROM returns WHERE memory_id = ?", id2);
    db.run("DELETE FROM wake_display WHERE memory_id = ?", id2);
    db.run("DELETE FROM core_events WHERE memory_id = ?", id2);
    for (const r of db.all("SELECT seq, payload FROM events WHERE name = 'events.rolled' AND instr(payload, ?) > 0", id2)) {
      try {
        const p = JSON.parse(r.payload ?? "{}");
        if (p.used === undefined || !(id2 in p.used))
          continue;
        delete p.used[id2];
        db.run("UPDATE events SET payload = ? WHERE seq = ?", JSON.stringify(p), r.seq);
      } catch {}
    }
    const deposits = clearDepositHashes(db, id2);
    const quoted = likenessTo(store, [row2?.body ?? ""], { title: row2?.title ?? null, elsewhere: saidByOthers(db, all) });
    const journals = redactDreamJournals(db, id2, quoted);
    const reflections2 = redactReflections(db, id2, quoted);
    const proposed = clearCandidates(db, (x) => x === id2, quoted);
    db.run("UPDATE dream_changes SET ref = NULL WHERE ref = ?", id2);
    db.run("UPDATE dream_changes SET ref2 = NULL WHERE ref2 = ?", id2);
    if (db.get("SELECT COUNT(*) AS n FROM sqlite_master WHERE type = 'table' AND name = 'contradictions'")?.n) {
      const pairs = db.all("SELECT id, state, via, how, holds, over, source FROM contradictions WHERE a = ? OR b = ?", id2, id2);
      for (const pair of pairs) {
        if (pair.state === "settled" && pair.via === null) {
          const last = db.get("SELECT seq, detail FROM contradiction_settles WHERE pair_id = ? AND action = 'settle' AND undone = 0 ORDER BY seq DESC LIMIT 1", pair.id);
          let d = {};
          try {
            d = JSON.parse(last?.detail ?? "{}");
          } catch {
            d = {};
          }
          if (last !== undefined && correctedOrChanged(pair, id2)) {
            db.run("DELETE FROM contradiction_settles WHERE pair_id = ? AND seq <> ?", pair.id, last.seq);
            db.run("UPDATE contradiction_settles SET why = NULL, detail = ? WHERE seq = ?", JSON.stringify(undoOnly(d, id2)), last.seq);
            pairsKept += 1;
            continue;
          }
          const fade = d["fade"];
          if (fade !== undefined && typeof fade.id === "string" && fade.id !== id2 && typeof fade.factor === "number") {
            const now = db.get("SELECT fade FROM memories WHERE id = ?", fade.id)?.fade ?? 1;
            db.run("UPDATE memories SET fade = ? WHERE id = ?", unfade(now, fade.factor), fade.id);
            restoredFade += 1;
          }
          const archived = d["archived"];
          if (typeof archived === "string" && archived !== id2) {
            db.run(`UPDATE memories SET archived = 0, archived_reason = NULL, updated_at = ?
                WHERE id = ? AND archived = 1 AND archived_reason = 'corrected' AND superseded_by IS NULL`, Date.now(), archived);
            if ((db.get("SELECT changes() AS n")?.n ?? 0) > 0)
              unarchived.push(archived);
          }
        }
        db.run("DELETE FROM contradiction_settles WHERE pair_id = ?", pair.id);
        db.run(`UPDATE contradictions SET state = 'unsettled', how = NULL, holds = NULL, over = NULL, via = NULL,
                  settled_day = NULL, raised_day = NULL, updated_at = ? WHERE via = ?`, Date.now(), pair.id);
        db.run("DELETE FROM contradictions WHERE id = ?", pair.id);
        pairsGone += 1;
      }
    }
    db.run(`UPDATE versions
          SET title = NULL, body = '', meta = '{}', content_hash = '',
              learned_on = '', happened_on = NULL,
              created_at = NULL, model = NULL, event_date = NULL
        WHERE memory_id = ?`, id2);
    try {
      db.run("UPDATE versions SET occurred_on = NULL, said_by = NULL, status = NULL WHERE memory_id = ?", id2);
      if (row2?.type === "schema" && !noop) {
        const linked = db.all("SELECT memory_id FROM memory_subjects WHERE subject_id = ? ORDER BY memory_id", id2).map((r) => r.memory_id);
        if (linked.length > 0) {
          db.run("INSERT OR REPLACE INTO meta (key, value) VALUES (?, ?)", `${CARD_TOMBSTONE_PREFIX}${id2}`, JSON.stringify(linked));
          cardLinks = linked.length;
        }
      }
      db.run("DELETE FROM memory_subjects WHERE memory_id = ? OR subject_id = ?", id2, id2);
    } catch {}
    try {
      db.run("DELETE FROM derivations WHERE child = ? OR parent = ?", id2, id2);
    } catch {}
    try {
      db.run("DELETE FROM memory_tags WHERE memory_id = ?", id2);
      const backed = db.all("SELECT DISTINCT belief_id FROM belief_support WHERE memory_id = ?", id2).map((r) => r.belief_id);
      db.run("DELETE FROM belief_support WHERE belief_id = ? OR memory_id = ?", id2, id2);
      db.run("DELETE FROM meta WHERE key = ?", `${BELIEF_SUPPORT_META_PREFIX}${id2}`);
      for (const b of backed)
        recountSupport(store, b);
      db.run("DELETE FROM folder_projects WHERE project_id = ?", id2);
      const turns = db.all("SELECT session_id, turn, shown FROM recall_turns WHERE shown LIKE ?", `%${JSON.stringify(id2)}%`);
      for (const t of turns) {
        let shown;
        try {
          shown = JSON.parse(t.shown);
        } catch {
          shown = [];
        }
        const kept = Array.isArray(shown) ? shown.filter((x) => x !== id2) : [];
        db.run("UPDATE recall_turns SET shown = ? WHERE session_id = ? AND turn = ?", JSON.stringify(kept), t.session_id, t.turn);
      }
    } catch {}
    try {
      cuePairs = db.get("SELECT COUNT(*) AS n FROM cue_edges WHERE memory_id = ?", id2)?.n ?? 0;
      db.run("DELETE FROM cue_edges WHERE memory_id = ?", id2);
    } catch {}
    if (row2 !== undefined) {
      const of = earlierHandoffOf(row2);
      db.run(`UPDATE memories
            SET novelty = NULL, relevance = 0, emotional = 0, predictive = 0, claimed = NULL,
                uses = 0, reinforced_days = 0, consolidated = 0, promoted_identity = 0,
                protected = 0, pressure = 0, last_challenged_day = NULL,
                archived = 1, archived_reason = ?, content_hash = '',
                title = NULL, body = '', meta = ?,
                learned_on = '', happened_on = NULL,
                created_at = NULL, updated_at = NULL, model = NULL, event_date = NULL,
                returns = 0, return_days = 0, first_return_day = NULL, last_return_day = NULL,
                last_dream_day = NULL, about = NULL, about_by = NULL
          WHERE id = ?`, REMOVED_REASON, of === null ? "{}" : JSON.stringify({ [EARLIER_OF_META]: of }), id2);
      try {
        db.run("UPDATE memories SET occurred_on = NULL, said_by = NULL, status = NULL WHERE id = ?", id2);
      } catch {}
      try {
        db.run("UPDATE memories SET subject_kind = NULL, birth_route = NULL, confidence = NULL, birth_salience = NULL WHERE id = ?", id2);
      } catch {}
      if (!noop) {
        db.run(`INSERT INTO removal_tombstone
             (memory_id, type, kind, band, protected, promoted_identity, superseded_by,
              versions, edges, prospective, gate_rows, at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, id2, row2.type, row2.kind, row2.band, row2.protected, row2.promoted_identity, row2.superseded_by, versions, edges, prospective, gateRows, Date.now());
      }
    }
    const note = { memoryId: id2, stage: "chased", actor, ...missed === undefined ? {} : { reason: missed } };
    store.appendRemovalRecord(note);
    return {
      id: id2,
      removed: [
        { surface: "operational.edges", count: edges },
        { surface: "operational.prospective", count: prospective },
        { surface: "operational.gate_session", count: gateRows },
        ...cuePairs > 0 ? [{ surface: "operational.cue_edges", count: cuePairs }] : []
      ],
      neutralized: [
        { surface: "operational.memories", count: row2 === undefined ? 0 : 1 },
        { surface: "operational.versions", count: versions },
        ...deposits > 0 ? [{ surface: "operational.events.deposit", count: deposits }] : [],
        ...copiedWords > 0 ? [{ surface: "operational.feelings.copies", count: copiedWords }] : [],
        ...journals > 0 ? [{ surface: "operational.dreams", count: journals }] : [],
        ...reflections2 > 0 ? [{ surface: "operational.reflections", count: reflections2 }] : [],
        ...proposed > 0 ? [{ surface: "operational.dream_changes", count: proposed }] : [],
        ...pairsGone + pairsKept > 0 ? [{ surface: "operational.contradictions", count: pairsGone + pairsKept }] : [],
        ...restoredFade + unarchived.length - earlier > 0 ? [{ surface: "operational.contradictions.restored", count: restoredFade + unarchived.length - earlier }] : []
      ],
      survives: ["removal_record", "deny-list", "removal_tombstone", ...cardLinks > 0 ? ["meta.removal.card"] : []],
      noop,
      copies: []
    };
  };
  const report = access.ownerMutate("chaseRemoved", (db) => {
    access.oweIndex();
    const own = one(db, id);
    const copied = all.slice(1).map((c) => one(db, c));
    holdCardFacts(store, all);
    return { ...own, copies: copied };
  });
  for (const back of unarchived)
    access.reindexLexical(back);
  return report;
}
function correctedOrChanged(pair, id) {
  return pair.via === null && pair.holds === id && pair.over !== null && pair.over !== id && (pair.how === "changed" || pair.how === "corrected") && !SAME_SAID.has(pair.source);
}
function undoOnly(d, id) {
  const obj = (x) => x !== null && typeof x === "object" && !Array.isArray(x) ? x : null;
  const cut = (x) => {
    const f = obj(x);
    return f !== null && typeof f["id"] === "string" && f["id"] !== id && typeof f["factor"] === "number" ? [{ id: f["id"], factor: f["factor"] }] : [];
  };
  const fade = cut(d["fade"])[0];
  const lifts = Array.isArray(d["lifts"]) ? d["lifts"].flatMap(cut) : [];
  const core = obj(d["core"]);
  const r = obj(d["reminder"]);
  return {
    ...fade === undefined ? {} : { fade },
    ...typeof d["archived"] === "string" && d["archived"] !== id ? { archived: d["archived"], ...typeof d["archivedReason"] === "string" ? { archivedReason: d["archivedReason"] } : {} } : {},
    ...core === null ? {} : { core: { band: core["band"], bandDay: core["bandDay"], lastUsedDay: core["lastUsedDay"], promoted: core["promoted"] } },
    ...r === null || typeof r["from"] !== "string" || r["from"] === id || typeof r["eventDate"] !== "string" ? {} : { reminder: { from: r["from"], to: null, eventDate: r["eventDate"] } },
    ...lifts.length === 0 ? {} : { lifts },
    closes: Array.isArray(d["closes"]) ? d["closes"].filter((x) => typeof x === "string") : []
  };
}
function blankCopiedFeelingWords(db, id) {
  let n = 0;
  const own = db.all(`SELECT rowid, whose, emotion, other_word, carried_by, created_at FROM feelings
      WHERE memory_id = ? AND (carried_by <> '' OR (other_word IS NOT NULL AND other_word <> core))`, id);
  for (const f of own) {
    db.run(`UPDATE feelings SET carried_by = '', other_word = CASE WHEN other_word IS NULL THEN NULL ELSE core END
        WHERE memory_id <> ? AND whose = ? AND emotion = ? AND created_at = ? AND carried_by = ? AND other_word IS ? AND rowid > ?`, id, f.whose, f.emotion, f.created_at, f.carried_by, f.other_word, f.rowid);
    n += db.get("SELECT changes() AS n")?.n ?? 0;
  }
  return n;
}
var REDACTED_JOURNAL_TITLE = "(redacted)";
var REDACTED_JOURNAL = "[This dream's journal was redacted: it was shown, changed or quoted a memory the owner removed.]";
function saidByOthers(db, erased) {
  return (like) => db.all(`SELECT title, body FROM memories
          WHERE type = 'memory' AND archived = 0 AND superseded_by IS NULL AND (body LIKE ? OR title LIKE ?)
            AND id NOT IN (${erased.map(() => "?").join(", ")})
            AND id NOT IN (SELECT entry_id FROM reflections WHERE entry_id IS NOT NULL)
            AND ${NOT_CARD_FACT}
          LIMIT 50`, like, like, ...erased).map((r) => `${r.title ?? ""}
${r.body}`);
}
function redactDreamJournals(db, id, quotes) {
  const dreams2 = db.all("SELECT id, shown, title, journal FROM dreams WHERE journal IS NOT NULL OR title IS NOT NULL");
  const changed = new Set(db.all("SELECT DISTINCT dream_id FROM dream_changes WHERE ref = ? OR ref2 = ?", id, id).map((r) => r.dream_id));
  let n = 0;
  for (const d of dreams2) {
    if (d.journal === REDACTED_JOURNAL)
      continue;
    let shown = false;
    try {
      const ids = JSON.parse(d.shown);
      shown = Array.isArray(ids) && ids.includes(id);
    } catch {
      shown = false;
    }
    const text = `${d.title ?? ""}
${d.journal ?? ""}`;
    const quoted = quotes(text);
    if (!shown && !changed.has(d.id) && !quoted)
      continue;
    db.run("UPDATE dreams SET title = ?, journal = ? WHERE id = ?", REDACTED_JOURNAL_TITLE, REDACTED_JOURNAL, d.id);
    n += 1;
  }
  return n;
}
function without(json, id) {
  try {
    const ids = JSON.parse(json);
    if (!Array.isArray(ids))
      return { json, had: false };
    const kept = ids.filter((x) => x !== id);
    return { json: JSON.stringify(kept), had: kept.length !== ids.length };
  } catch {
    return { json, had: false };
  }
}
function redactReflections(db, id, quotes) {
  const rows = db.all("SELECT id, shown, cites, share_cites, entry, entry_id, share, share_state, detail FROM reflections");
  let n = 0;
  for (const r of rows) {
    const shown = without(r.shown, id);
    const cites = without(r.cites, id);
    const shareCites = without(r.share_cites, id);
    const own = saidInDetail(r.detail);
    const text = `${r.entry ?? ""}
${r.share ?? ""}
${own?.words ?? ""}`;
    const quoted = (r.entry !== REDACTED_REFLECTION || own !== null) && quotes(text);
    if (!shown.had && !cites.had && !shareCites.had && !quoted)
      continue;
    db.run(`UPDATE reflections
          SET entry = ?, share = ?, share_state = CASE WHEN share_state IN ('offered', 'carried') THEN 'none' ELSE share_state END,
              shown = ?, cites = ?, share_cites = ?, detail = ?
        WHERE id = ?`, r.entry === null ? null : REDACTED_REFLECTION, r.share === null ? null : REDACTED_REFLECTION, shown.json, cites.json, shareCites.json, own === null ? r.detail : own.without, r.id);
    if (r.entry_id !== null && r.entry_id !== id)
      redactEntryMemory(db, r.entry_id, id);
    n += 1;
  }
  return n;
}
var REDACTED_ENTRY_TITLE = "Reflected: [redacted]";
function redactEntryMemory(db, entryId, removedId) {
  const row2 = db.get("SELECT meta, body FROM memories WHERE id = ?", entryId);
  if (row2 === undefined || row2.body === "")
    return;
  let meta = {};
  try {
    meta = JSON.parse(row2.meta);
  } catch {
    meta = {};
  }
  if (Array.isArray(meta["cites"]))
    meta["cites"] = meta["cites"].filter((x) => x !== removedId);
  db.run("UPDATE memories SET title = ?, body = ?, content_hash = ?, meta = ? WHERE id = ?", REDACTED_ENTRY_TITLE, REDACTED_REFLECTION, hashText(REDACTED_REFLECTION), JSON.stringify(meta), entryId);
  db.run("UPDATE versions SET title = NULL, body = ?, content_hash = ?, meta = '{}' WHERE memory_id = ?", REDACTED_REFLECTION, hashText(REDACTED_REFLECTION), entryId);
  try {
    db.run("DELETE FROM memory_subjects WHERE memory_id = ?", entryId);
  } catch {}
}
var MERGED_ARCHIVE_REASON = "merged";
var UNMERGE_EVENT = "memory.unmerged";
function unarchiveMerged(store, id) {
  const access = GRANTS.get(store);
  if (access === undefined) {
    throw new StoreError("OWNER_OP_UNGRANTED", { id, site: "unarchiveMerged" });
  }
  if (access.isDenied(id))
    throw new StoreError("REMOVED", { id, by: "owner" });
  const row2 = access.rawRow(id);
  if (row2 === undefined)
    throw new StoreError("ID_UNKNOWN", { id });
  if (row2.superseded_by !== null) {
    throw new StoreError("UNMERGE_SUPERSEDED", { id, successor: row2.superseded_by });
  }
  if (row2.archived === 1 && row2.archived_reason !== MERGED_ARCHIVE_REASON) {
    throw new StoreError("UNMERGE_NOT_A_MERGE", { id, reason: row2.archived_reason });
  }
  const report = access.ownerMutate("unarchiveMerged", (db) => {
    const noop = row2.archived === 0;
    const merge = db.get(`SELECT day, payload FROM events
        WHERE name = 'memory.merged' AND ref = ?
        ORDER BY seq DESC LIMIT 1`, id);
    const payload = readMergePayload(merge?.payload ?? null);
    const record = {
      event: UNMERGE_EVENT,
      day: store.livedDay(),
      candidateId: id,
      originalId: payload.originalId,
      mergedOnDay: merge?.day ?? null,
      usesDelta: payload.usesDelta
    };
    if (noop)
      return { id, record, noop };
    db.run("UPDATE memories SET archived = 0, archived_reason = NULL, updated_at = ? WHERE id = ?", store.now(), id);
    store.appendEvent({
      name: UNMERGE_EVENT,
      day: record.day,
      ref: id,
      dedupKey: `${UNMERGE_EVENT}:${id}`,
      payload: { ...record }
    });
    return { id, record, noop };
  });
  if (!report.noop)
    access.reindexLexical(id);
  return report;
}
function readMergePayload(raw) {
  if (raw === null)
    return { originalId: null, usesDelta: null };
  try {
    const parsed = JSON.parse(raw);
    return {
      originalId: typeof parsed["originalId"] === "string" ? parsed["originalId"] : null,
      usesDelta: typeof parsed["usesDelta"] === "number" ? parsed["usesDelta"] : null
    };
  } catch {
    return { originalId: null, usesDelta: null };
  }
}
var CARD_TWIN_ARCHIVE_REASON = "card-twin";
var TWIN_RECORD_PREFIX = "schemas.twin.";
function unarchiveTwin(store, id) {
  const access = GRANTS.get(store);
  if (access === undefined)
    throw new StoreError("OWNER_OP_UNGRANTED", { id, site: "unarchiveTwin" });
  if (access.isDenied(id))
    throw new StoreError("REMOVED", { id, by: "owner" });
  const row2 = access.rawRow(id);
  if (row2 === undefined)
    throw new StoreError("ID_UNKNOWN", { id });
  const key = `${TWIN_RECORD_PREFIX}${id}`;
  if (row2.archived === 1 ? row2.archived_reason !== CARD_TWIN_ARCHIVE_REASON : store.getMeta(key) === undefined) {
    throw new StoreError("UNTWIN_NOT_A_TWIN", { id, reason: row2.archived_reason });
  }
  const report = access.ownerMutate("unarchiveTwin", (db) => {
    const raw = db.get("SELECT value FROM meta WHERE key = ?", key)?.value;
    let rec = {};
    try {
      rec = raw === undefined ? {} : JSON.parse(raw);
    } catch {
      rec = {};
    }
    const keep = typeof rec["keep"] === "string" ? rec["keep"] : null;
    if (row2.archived === 0) {
      if (raw !== undefined && typeof rec["undone"] !== "string") {
        db.run("INSERT OR REPLACE INTO meta (key, value) VALUES (?, ?)", key, JSON.stringify({ ...rec, undone: store.today() }));
      }
      return { id, keep, noop: true };
    }
    db.run("UPDATE memories SET archived = 0, archived_reason = NULL, updated_at = ? WHERE id = ?", store.now(), id);
    db.run("INSERT OR REPLACE INTO meta (key, value) VALUES (?, ?)", key, JSON.stringify({ ...rec, undone: store.today() }));
    return { id, keep, noop: false };
  });
  if (!report.noop)
    access.reindexLexical(id);
  return report;
}

// src/core/store/rollback-hold.ts
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "fs";
import { join } from "path";
var ROLLBACK_HOLD_DIR = join("sessions", "rollback");
var ROLLBACK_HOLD_FILE = "hold.json";
function rollbackHoldPath(storeDir) {
  return join(storeDir, ROLLBACK_HOLD_DIR, ROLLBACK_HOLD_FILE);
}
function readRollbackHold(storeDir) {
  const path = rollbackHoldPath(storeDir);
  if (!existsSync(path))
    return null;
  try {
    const raw = JSON.parse(readFileSync(path, "utf8"));
    if (raw === null || typeof raw !== "object" || Array.isArray(raw))
      return "unreadable";
    const str = (k) => typeof raw[k] === "string" ? raw[k] : "";
    return {
      version: 1,
      at: typeof raw["at"] === "number" ? raw["at"] : 0,
      from: str("from"),
      to: str("to"),
      snapshot: str("snapshot"),
      snapshotsDir: str("snapshotsDir"),
      aside: str("aside"),
      restoredSha256: typeof raw["restoredSha256"] === "string" ? raw["restoredSha256"] : null,
      build: typeof raw["build"] === "string" ? raw["build"] : null
    };
  } catch {
    return "unreadable";
  }
}
function writeRollbackHold(storeDir, hold) {
  const dir = join(storeDir, ROLLBACK_HOLD_DIR);
  mkdirSync(dir, { recursive: true });
  const tmp = join(dir, `.${ROLLBACK_HOLD_FILE}.${String(process.pid)}`);
  writeFileSync(tmp, `${JSON.stringify(hold, null, 2)}
`);
  renameSync(tmp, rollbackHoldPath(storeDir));
}
function rollbackHeld(storeDir) {
  const hold = readRollbackHold(storeDir);
  if (hold === null)
    return null;
  const db = join(storeDir, DATABASE_FILE);
  if (!existsSync(db))
    return hold;
  return pendingMigration(db) === null ? null : hold;
}

// src/core/store/index-text.ts
var EMBED_FAILED_PREFIX = "embed.failed.";
var EMBED_SKIP_AFTER = 3;
function indexTextOf(title, body) {
  return [title ?? "", body].join(`
`);
}
function indexText(doc) {
  return indexTextOf(doc.title, doc.body);
}
function noVector(type, role) {
  return type === "schema" && (role === "handoff" || role === "page");
}
function notForEmbedding(row2) {
  if (row2.type !== "schema")
    return false;
  try {
    return noVector(row2.type, JSON.parse(row2.meta)["role"]);
  } catch {
    return false;
  }
}

// src/core/store/reads-marks.ts
function feelingsOn(store, ids) {
  const out = new Map;
  if (ids.length === 0)
    return out;
  const unique = [...new Set(ids)];
  for (let at = 0;at < unique.length; at += 500) {
    const part = unique.slice(at, at + 500);
    const rows = store["ops"].all(`SELECT f.*, m.birth_day AS birth_day FROM feelings f JOIN memories m ON m.id = f.memory_id
          WHERE f.memory_id IN (${part.map(() => "?").join(",")})
          ORDER BY f.created_at, f.rowid`, ...part);
    for (const r of rows) {
      const list2 = out.get(r.memory_id) ?? [];
      list2.push(r);
      out.set(r.memory_id, list2);
    }
  }
  return out;
}
function emotionCensus(store, opts = {}) {
  const since = opts.sinceDay ?? Number.MIN_SAFE_INTEGER;
  const row2 = store["ops"].get(`SELECT
         SUM(CASE WHEN EXISTS (SELECT 1 FROM feelings f WHERE f.memory_id = m.id${store["notCarriedOn"]("f", "m")}) THEN 1 ELSE 0 END) AS with_feelings,
         SUM(CASE WHEN m.emotional > 0
                    OR EXISTS (SELECT 1 FROM feelings f WHERE f.memory_id = m.id AND f.strength > 0${store["notCarriedOn"]("f", "m")})
                  THEN 1 ELSE 0 END) AS weighted
         FROM memories m
        WHERE m.archived = 0 AND m.superseded_by IS NULL AND m.birth_day >= ?${store["notMergedAway"]("m")}`, since);
  return { withFeelings: row2?.with_feelings ?? 0, weighted: row2?.weighted ?? 0 };
}
function feelingCounts(store, opts) {
  const col = opts.by === "core" ? "core" : "emotion";
  const rows = store["ops"].all(`SELECT whose, ${col} AS key, created_at FROM feelings ${opts.whose === undefined ? "" : "WHERE whose = ?"}`, ...opts.whose === undefined ? [] : [opts.whose]);
  const zone = store.zone();
  const tally = new Map;
  for (const r of rows) {
    if (opts.from !== undefined || opts.to !== undefined) {
      const day = localDate(r.created_at, zone);
      if (opts.from !== undefined && day < opts.from)
        continue;
      if (opts.to !== undefined && day > opts.to)
        continue;
    }
    const k = `${r.whose}\x00${r.key}`;
    const t = tally.get(k) ?? { whose: r.whose, key: r.key, count: 0 };
    t.count += 1;
    tally.set(k, t);
  }
  return [...tally.values()].sort((a, b) => b.count - a.count || (a.whose + a.key < b.whose + b.key ? -1 : 1));
}
function traitsFor(store, memoryId) {
  if (!store["hasTable"]("traits"))
    return [];
  const rows = store["ops"].all(`SELECT t.* FROM traits t JOIN memories m ON m.id = t.memory_id
        WHERE t.memory_id = ? ORDER BY t.created_at, t.rowid`, memoryId);
  return store["traitReads"](rows);
}
function traitsOn(store, ids) {
  const out = new Map;
  if (ids.length === 0 || !store["hasTable"]("traits"))
    return out;
  const unique = [...new Set(ids)];
  for (let at = 0;at < unique.length; at += 500) {
    const part = unique.slice(at, at + 500);
    const rows = store["ops"].all(`SELECT t.* FROM traits t JOIN memories m ON m.id = t.memory_id
          WHERE t.memory_id IN (${part.map(() => "?").join(",")})
          ORDER BY t.created_at, t.rowid`, ...part);
    for (const r of store["traitReads"](rows)) {
      const list2 = out.get(r.memory_id) ?? [];
      list2.push(r);
      out.set(r.memory_id, list2);
    }
  }
  return out;
}
function traitsAll(store, opts = {}) {
  if (!store["hasTable"]("traits"))
    return [];
  const live = opts.live !== false;
  const rows = store["ops"].all(`SELECT t.* FROM traits t JOIN memories m ON m.id = t.memory_id
        WHERE t.created_at >= ?${live ? ` AND m.archived = 0 AND m.superseded_by IS NULL${store["notMergedAway"]("m")}` : ""}
        ORDER BY t.created_at, t.rowid`, opts.sinceMs ?? Number.MIN_SAFE_INTEGER);
  return store["traitReads"](rows);
}
function traitCensus(store, opts = {}) {
  if (!store["hasTable"]("traits"))
    return { memories: 0, nudges: 0 };
  const row2 = store["ops"].get(`SELECT COUNT(DISTINCT t.memory_id) AS memories, COUNT(*) AS nudges
         FROM traits t JOIN memories m ON m.id = t.memory_id
        WHERE t.created_at >= ? AND m.archived = 0 AND m.superseded_by IS NULL${store["notMergedAway"]("m")}`, opts.sinceMs ?? Number.MIN_SAFE_INTEGER);
  return { memories: row2?.memories ?? 0, nudges: row2?.nudges ?? 0 };
}
function memoriesNaming(store, subjectId, opts = {}) {
  if (!store["hasTable"]("memory_subjects"))
    return [];
  return store["ops"].all(`SELECT s.memory_id FROM memory_subjects s JOIN memories m ON m.id = s.memory_id
          WHERE s.subject_id = ?${opts.archived === true ? "" : " AND m.archived = 0"}
          ORDER BY s.memory_id`, subjectId).map((r) => r.memory_id);
}
function memoriesNamingAs(store, subjectId) {
  if (!store["hasTable"]("memory_subjects"))
    return [];
  return store["ops"].all(`SELECT m.id AS id, m.content_hash AS hash, m.archived AS archived, m.superseded_by AS superseded_by,
            MAX(COALESCE(m.created_at, 0), COALESCE(m.updated_at, 0)) AS at
         FROM memory_subjects s JOIN memories m ON m.id = s.memory_id
        WHERE s.subject_id = ? AND m.type = 'memory' ORDER BY m.id`, subjectId);
}
function peopleUse(store, sinceDay) {
  if (!store["hasTable"]("memory_subjects") || !store["hasColumn"]("memories", "subject_kind"))
    return [];
  return store["ops"].all(`SELECT c.id AS id, COUNT(*) AS "all", SUM(CASE WHEN m.last_used_day >= ? THEN 1 ELSE 0 END) AS recent
         FROM memories c JOIN memory_subjects s ON s.subject_id = c.id JOIN memories m ON m.id = s.memory_id
        WHERE c.type = 'schema' AND c.archived = 0 AND c.body != ''
          AND (c.subject_kind = 'person' OR (c.subject_kind IS NULL AND c.kind = 'person'))
          AND m.type != 'schema'
        GROUP BY c.id ORDER BY c.id`, sinceDay);
}
function subjectsLinkedVia(store, via) {
  if (!store["hasTable"]("memory_subjects"))
    return [];
  return store["ops"].all("SELECT DISTINCT subject_id FROM memory_subjects WHERE via = ? ORDER BY subject_id", via).map((r) => r.subject_id);
}
function subjectLinksOf(store, memoryId) {
  if (!store["hasTable"]("memory_subjects"))
    return [];
  return store["ops"].all("SELECT subject_id, via, created_at FROM memory_subjects WHERE memory_id = ? ORDER BY subject_id", memoryId).map((r) => ({ subjectId: r.subject_id, via: r.via, createdAt: r.created_at }));
}
function cardTombstoneLinks(store) {
  const out = [];
  for (const value of store.metaWithPrefix(CARD_TOMBSTONE_PREFIX).values()) {
    try {
      const ids = JSON.parse(value);
      if (Array.isArray(ids))
        out.push(ids.filter((x) => typeof x === "string"));
    } catch {}
  }
  return out;
}
function subjectLinkCount(store) {
  if (!store["hasTable"]("memory_subjects"))
    return null;
  const row2 = store["ops"].get("SELECT COUNT(*) AS links, COUNT(DISTINCT memory_id) AS memories, COUNT(DISTINCT subject_id) AS subjects FROM memory_subjects");
  return { links: row2?.links ?? 0, memories: row2?.memories ?? 0, subjects: row2?.subjects ?? 0 };
}

// src/core/store/tag-reads.ts
function ops(store) {
  return store["ops"];
}
function has(store, table) {
  return store["hasTable"](table);
}
function cardLinks(store) {
  if (!has(store, "memory_subjects"))
    return [];
  return ops(store).all(`SELECT s.memory_id AS memory_id, c.id AS card_id, c.meta AS meta
         FROM memory_subjects s
         CROSS JOIN memories c ON c.id = s.subject_id
         CROSS JOIN memories m ON m.id = s.memory_id
        WHERE c.archived = 0 AND c.kind != 'self' AND c.body != ''
          AND m.type = 'memory' AND m.archived = 0 AND m.superseded_by IS NULL AND m.body != ''
          AND ${NOT_JOURNAL}
        ORDER BY m.birth_day DESC, s.memory_id, c.id`).flatMap((r) => {
    const name = nameOf(r.meta);
    return name === null ? [] : [{ memoryId: r.memory_id, cardId: r.card_id, name }];
  });
}
var NOT_JOURNAL = "COALESCE(m.source, '') != 'episode'";
function nameOf(meta) {
  try {
    const m = JSON.parse(meta);
    if (m === null || m.role !== "entity" || typeof m.name !== "string" || m.name.trim().length === 0)
      return null;
    return m.name;
  } catch {
    return null;
  }
}
function tagUses(store) {
  if (!has(store, "memory_tags"))
    return [];
  const felt = has(store, "feelings") ? "EXISTS (SELECT 1 FROM feelings f WHERE f.memory_id = m.id)" : "0";
  return ops(store).all(`SELECT t.tag AS tag, t.memory_id AS memory_id, m.birth_day AS day, m.origin_session AS session,
              m.uses AS uses, ${felt} AS felt
         FROM memory_tags t JOIN memories m ON m.id = t.memory_id
        WHERE m.archived = 0 AND m.superseded_by IS NULL AND m.body != ''
        ORDER BY t.tag, t.memory_id`).map((r) => ({ tag: r.tag, memoryId: r.memory_id, day: r.day, session: r.session, used: r.uses > 0, felt: r.felt !== 0 }));
}
function tagInUse(store, tag) {
  if (!has(store, "memory_tags"))
    return false;
  return ops(store).get("SELECT 1 AS n FROM memory_tags WHERE tag = ? LIMIT 1", tag) !== undefined;
}
function untaggedMemories(store, limit) {
  if (!has(store, "memory_tags"))
    return { memories: [], total: 0 };
  const where = `m.type = 'memory' AND m.archived = 0 AND m.superseded_by IS NULL AND m.body != '' AND ${NOT_JOURNAL}
       AND (m.source IS NULL OR m.source != 'told') AND ${NOT_CARD_FACT}
       AND NOT EXISTS (SELECT 1 FROM memory_tags t WHERE t.memory_id = m.id AND t.via IN ('write', 'carried', 'night'))`;
  const total = ops(store).get(`SELECT COUNT(*) AS n FROM memories m WHERE ${where}`)?.n ?? 0;
  const salience = store.hasColumn("memories", "birth_salience") ? "COALESCE(m.birth_salience, 0)" : "0";
  const memories = ops(store).all(`SELECT m.id AS id, m.title AS title, m.body AS body, m.birth_day AS day FROM memories m
      WHERE ${where}
      ORDER BY m.birth_day DESC, m.uses DESC, ${salience} DESC, m.id
      LIMIT ?`, Math.max(0, Math.floor(limit)));
  return { memories, total };
}
function unkindedCards(store, limit, titles = 4, closed) {
  if (!store.hasColumn("memories", "subject_kind") || !has(store, "memory_subjects"))
    return { cards: [], total: 0 };
  const rows = ops(store).all(`SELECT c.id AS id, c.kind AS kind, c.meta AS meta,
            (SELECT COUNT(*) FROM memory_subjects s WHERE s.subject_id = c.id) AS links
       FROM memories c
      WHERE c.type = 'schema' AND c.archived = 0 AND c.body != '' AND c.kind != 'self' AND c.subject_kind IS NULL
      ORDER BY links DESC, c.id`);
  const shut = closed !== undefined && closed.size > 0;
  const named = rows.flatMap((r) => {
    const name = nameOf(r.meta);
    if (name === null)
      return [];
    if (shut && r.links > 0) {
      const linked = ops(store).all("SELECT memory_id AS id FROM memory_subjects WHERE subject_id = ?", r.id);
      if (linked.every((m) => closed.has(m.id)))
        return [];
    }
    return [{ id: r.id, kind: r.kind, name }];
  });
  const cards = named.slice(0, Math.max(0, Math.floor(limit))).map((c) => ({
    ...c,
    titles: ops(store).all(`SELECT m.id AS id, m.title AS title, m.body AS body FROM memory_subjects s JOIN memories m ON m.id = s.memory_id
          WHERE s.subject_id = ? AND m.archived = 0 AND m.body != '' AND ${NOT_CARD_FACT}
          ORDER BY m.birth_day DESC, m.id${shut ? "" : " LIMIT ?"}`, ...shut ? [c.id] : [c.id, titles]).filter((m) => !shut || !closed.has(m.id)).slice(0, titles).map((m) => (m.title ?? m.body).replace(/\s+/g, " ").slice(0, 120))
  }));
  return { cards, total: named.length };
}
function topicCards(store) {
  const out = new Map;
  if (!store.hasColumn("memories", "subject_kind"))
    return out;
  for (const r of ops(store).all("SELECT id, meta FROM memories WHERE subject_kind = 'topic' ORDER BY id")) {
    try {
      const m = JSON.parse(r.meta);
      if (typeof m?.topic === "string" && m.topic.length > 0)
        out.set(m.topic, r.id);
      if (Array.isArray(m?.topicAliases)) {
        for (const a of m.topicAliases)
          if (typeof a === "string" && a.length > 0 && !out.has(a))
            out.set(a, r.id);
      }
    } catch {}
  }
  return out;
}
function tagsWrittenVia(store, via, sinceAt) {
  if (!has(store, "memory_tags"))
    return [];
  return ops(store).all("SELECT memory_id, tag FROM memory_tags WHERE via = ? AND created_at >= ? ORDER BY memory_id, tag", via, sinceAt).map((r) => ({ memoryId: r.memory_id, tag: r.tag }));
}
function revisionsOf(store, id) {
  if (!/^[a-z]+_[A-Za-z0-9]+$/.test(id))
    return [];
  return ops(store).all(`SELECT id FROM memories WHERE type = 'memory' AND meta LIKE ? AND json_extract(meta, '$.updates') = ? ORDER BY id`, `%"updates":"${id}"%`, id).map((r) => r.id);
}
// src/core/store/render.ts
var FENCE = "---";
var PAYLOAD_KEY = "payload";
function toPayload(doc) {
  const p = {
    id: doc.id,
    type: doc.type,
    learnedOn: doc.learnedOn,
    bornDay: doc.bornDay,
    meta: doc.meta
  };
  if (doc.title !== undefined)
    p.title = doc.title;
  if (doc.happenedOn !== undefined)
    p.happenedOn = doc.happenedOn;
  if (doc.eventDate !== undefined)
    p.eventDate = doc.eventDate;
  return p;
}
function humanLines(p) {
  const lines = [`id: ${p.id}`, `type: ${p.type}`];
  if (p.title !== undefined)
    lines.push(`title: ${JSON.stringify(oneLine(p.title))}`);
  if (p.happenedOn !== undefined)
    lines.push(`happened: ${p.happenedOn}`);
  if (p.eventDate !== undefined)
    lines.push(`date: ${p.eventDate}`);
  lines.push(`learned: ${p.learnedOn}`, `bornDay: ${p.bornDay}`);
  return lines;
}
function oneLine(s) {
  return s.replace(/\r\n|[\r\n\v\f\u0085\u2028\u2029]/g, " ");
}
function renderMarkdown(doc) {
  if (typeof doc.body !== "string") {
    throw new StoreError("PROSE_BODY_INVALID", { id: doc.id, reason: "body-not-string" });
  }
  assertIdWellFormed(doc.id);
  const payload = toPayload(doc);
  let json;
  try {
    json = JSON.stringify(payload);
  } catch (cause) {
    throw new StoreError("PROSE_META_UNSERIALIZABLE", {
      id: doc.id,
      reason: String(cause.message ?? cause)
    });
  }
  if (json === undefined || /[\r\n]/.test(json)) {
    throw new StoreError("PROSE_META_UNSERIALIZABLE", { id: doc.id, reason: "payload-not-one-line" });
  }
  assertJsonSafe(payload.meta, doc.id, "meta");
  const lines = [...humanLines(payload), `${PAYLOAD_KEY}: ${json}`];
  return `${FENCE}
${lines.join(`
`)}
${FENCE}
${doc.body}`;
}

// src/core/store/index.ts
function beliefReturnRefused(source) {
  return {
    counted: false,
    reason: "a-belief",
    source,
    gap: 0,
    weight: 0,
    next: { returns: 0, returnDays: 0, firstReturnDay: null, lastReturnDay: null, lastDreamDay: null }
  };
}
var PARTIAL_SOURCES_SQL = Object.keys(PARTIAL_RETURN_SOURCES).map((source) => `'${source}'`).join(", ");
var STORE_CREATED_KEY = "store.created";
var REMOVAL_HOLD_MS = 24 * 60 * 60 * 1000;
var HELD_HAVING = "COALESCE(MAX(CASE WHEN stage = 'held' THEN seq END), 0) > COALESCE(MAX(CASE WHEN stage = 'released' THEN seq END), 0)";
var INDEX_PENDING_META_KEY = "cacheIndexPending";
var ERASING_META_KEY = "cacheErasing";
function indexOwedSince(store) {
  const v = store.getMeta(ERASING_META_KEY);
  return v === undefined ? null : Number.parseInt(v, 10) || 0;
}
var INDEX_PENDING_MAX = 1000;
function parsePending(value) {
  if (value === undefined)
    return [];
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}
function withPending(list2, id) {
  const next = list2.filter((x) => x !== id);
  next.push(id);
  return next.slice(-INDEX_PENDING_MAX);
}
function errorCode(err) {
  const code = err?.code;
  if (typeof code === "string")
    return code;
  return err instanceof Error ? err.name : "UNKNOWN";
}
function fileSize(path) {
  try {
    return statSync(path).size;
  } catch {
    return null;
  }
}
var SAME_LINK_HOW = { relay: "same:relay", night: "same:night" };
var WRITE_METHODS = [
  "put",
  "putMany",
  "revise",
  "appendBody",
  "supersede",
  "archive",
  "updatePhysics",
  "reinforce",
  "setBand",
  "carryInto",
  "carryCraftBorn",
  "link",
  "linkMany",
  "setProspective",
  "addFeelings",
  "addTraits",
  "advanceClock",
  "setMeta",
  "setMetaMany",
  "updateMeta",
  "setGateRecords",
  "pruneGateSessions",
  "rewriteGateValues",
  "appendEvent",
  "pruneEvents",
  "pruneRecallTurns",
  "setRanking",
  "pruneSupersededVersions",
  "appendRemovalRecord",
  "rebuildCache",
  "noteRows",
  "reindexSince",
  "pruneDeadIndex",
  "restemIndex",
  "coverPostingsIndex",
  "buildReadIndexes",
  "vacuumCache",
  "reindexPending",
  "embedOne",
  "replayReturn",
  "recordHintDisplay",
  "supersedeInto",
  "restoreSuperseded",
  "restoreEdge",
  "sweepEdges",
  "sweepArchivedEdges",
  "retractFeelings",
  "retractDreamReturns",
  "retractDreamNominations",
  "appendCoreEvent",
  "openDream",
  "updateDream",
  "recordDreamChange",
  "markDreamChangeUndone",
  "setDreamAsk",
  "reclaimDreamAsk",
  "reflectReturn",
  "setAbout",
  "openReflection",
  "updateReflection",
  "flagContradiction",
  "markContradictionRaised",
  "withdrawContradiction",
  "settleContradiction",
  "undoContradictionSettle",
  "proposeContradiction",
  "withdrawProposal",
  "reinstateProposal",
  "linkSubjects",
  "dropRanking",
  "setNextChangeDays",
  "clearNextChangeDays",
  "setCacheNote",
  "putUnless",
  "reviseKeeping",
  "tagMemory",
  "untagMemory",
  "recordTagMerge",
  "undoTagMerge",
  "setSubjectKind",
  "ensureSelfSubject",
  "setBeliefFields",
  "fileSupport",
  "unfileSupport",
  "setFolderProject",
  "clearFolderProject",
  "recordRecallTurn",
  "writeCueEdges",
  "sweepCueEdges",
  "dropGateRecords",
  "linkSame",
  "clearOldReflectionWords"
];
var EVENT_RING = 500;
var EMBEDDER_RECONCILED_EVENT = "store.embedder.reconciled";
var STORE_MIGRATED_EVENT = "store.migrated";
var STORE_TIGHTENED_EVENT = "store.modes.tightened";
var INDEX_REBUILT_AT_OPEN_EVENT = "store.index.rebuilt-at-open";
var INDEX_TOKENLESS_META_KEY = "index.tokenlessLive";
var INDEX_SAMPLE = 8;
var REFILL_BATCH = 500;
var REFILL_BUDGET_MS = 1500;
function verdictData(v) {
  switch (v.kind) {
    case "none":
      return { kind: v.kind };
    case "tagged":
      return { kind: v.kind, tag: v.tag, adopted: v.adopted };
    case "reset":
      return { kind: v.kind, from: v.from, to: v.to, dropped: v.dropped };
    case "held":
      return { kind: v.kind, recorded: v.recorded, configured: v.configured, rows: v.rows };
    case "match":
      return v.released === true ? { kind: v.kind, tag: v.tag, released: true } : { kind: v.kind, tag: v.tag };
    case "cache-ahead":
      return { kind: v.kind, found: v.found, expected: v.expected };
    case "deferred":
      return { kind: v.kind, reason: v.reason };
  }
}
var CRAFT_BORN_META = "craftBornDay";

class Store {
  dir;
  observer;
  retentionDays;
  ops;
  cache;
  embed;
  wordNormFn;
  identity;
  embedderVerdict;
  migration;
  created;
  nowFn;
  configuredZone;
  onEvent;
  ring = [];
  unread;
  noCardsHere;
  constructor(opts) {
    this.dir = chosenDir(opts);
    this.observer = isObserver(opts);
    this.retentionDays = opts.retentionDays ?? DEFAULT_RETENTION_DAYS;
    this.noCardsHere = opts.personCards === "off";
    this.unread = new Set(this.noCardsHere ? PERSON_CARD_SWITCHES : []);
    this.embed = opts.embed;
    this.wordNormFn = opts.embed?.wordNorm;
    this.nowFn = opts.now ?? Date.now;
    this.configuredZone = opts.timeZone;
    this.onEvent = opts.onEvent;
    const preRows = preRowsMarkersIn(this.dir);
    if (preRows.length > 0) {
      throw new StoreError("STORE_PRE_ROWS", {
        dir: this.dir,
        found: preRows.join(", "),
        expected: SCHEMA_VERSION,
        ...preRowsRemedy(this.dir, preRows)
      });
    }
    if (opts.releaseRollbackHold !== true) {
      const hold = rollbackHeld(this.dir);
      if (hold !== null) {
        const h = hold === "unreadable" ? null : hold;
        const halfway = !existsSync2(join2(this.dir, DATABASE_FILE));
        throw new StoreError("STORE_ROLLED_BACK", {
          dir: this.dir,
          from: h?.from ?? null,
          to: h?.to ?? null,
          at: h === null ? null : isoInstant(h.at),
          snapshot: h?.snapshot ?? null,
          aside: h?.aside ?? null,
          halfway,
          remedy: halfway ? "A rollback of this store stopped before its copy went in, so there is no database here and the " + `newer store is set aside${h === null ? "" : ` in ${h.aside}`}. Run counterparts rollback --dir ${this.dir} --undo ` + "to put it back. Don't install the older version first: it would start a blank store here." : `This store was rolled back${h === null ? "" : ` to schema v${h.to}`} with counterparts rollback, ` + "so this build leaves it alone: install the version you went back to, or run " + `counterparts rollback --dir ${this.dir} --upgrade-again to upgrade it again ` + "(or --undo to put the newer store back)."
        });
      }
    }
    const fresh = !existsSync2(paths.operational(this.dir));
    this.created = fresh;
    if (this.observer && fresh) {
      throw new StoreError("STORE_UNINITIALIZED", {
        path: paths.operational(this.dir),
        expected: SCHEMA_VERSION
      });
    }
    mkdirPrivate(paths.cacheDir(this.dir));
    let migration = null;
    this.ops = openOperational(paths.operational(this.dir), {
      initialize: !this.observer,
      localToday: localDate(this.nowFn(), resolveZone(this.configuredZone)),
      retentionDays: this.retentionDays,
      ...opts.walPages === undefined ? {} : { walPages: opts.walPages },
      ...opts.snapshotsDir === undefined ? {} : { snapshotsDir: opts.snapshotsDir },
      ...opts.releaseRollbackHold === true ? { freshMigrationCopy: true } : {},
      onMigrated: (note) => {
        migration = note;
      }
    });
    this.migration = migration;
    this.cache = openCache(paths.cache(this.dir));
    const identity = this.observer ? undefined : opts.embed?.identity;
    this.identity = identity;
    const ahead = cacheAhead(this.cache);
    const held = ahead === null && identity === undefined ? heldEmbedder(this.cache) : null;
    const reconcile = (id) => {
      try {
        return reconcileEmbedder(this.cache, id);
      } catch (err) {
        if (!isLocked(err))
          throw err;
        return { kind: "deferred", reason: "locked" };
      }
    };
    this.embedderVerdict = ahead !== null ? { kind: "cache-ahead", found: ahead.found, expected: ahead.expected } : identity !== undefined ? reconcile(identity) : held !== null ? {
      kind: "held",
      recorded: recordedEmbedder(this.cache)?.tag ?? null,
      configured: held,
      rows: embeddingCount(this.cache),
      fresh: false
    } : { kind: "none" };
    if (this.embedderVerdict.kind === "held" || this.embedderVerdict.kind === "cache-ahead" || this.embedderVerdict.kind === "deferred") {
      this.embed = undefined;
    }
    if (this.embedderVerdict.kind === "cache-ahead") {
      this.emit("cache.schema.ahead", undefined, verdictData(this.embedderVerdict));
    } else if (this.embedderVerdict.kind !== "none" && this.embedderVerdict.kind !== "match") {
      this.emit("cache.embedder.reconciled", undefined, verdictData(this.embedderVerdict));
    }
    if (fresh && !this.observer) {
      this.ops.run("INSERT OR IGNORE INTO meta (key, value) VALUES (?, ?)", STORE_CREATED_KEY, this.today());
    }
    if (!this.observer) {
      try {
        const recorded = this.ops.get("SELECT value FROM meta WHERE key = ?", CLAIMS_ERA_RECORDED_KEY);
        if (recorded === undefined) {
          const at = String(this.nowFn());
          this.ops.transaction(() => {
            if (this.ops.get("SELECT 1 FROM meta WHERE key = ?", CLAIMS_ERA_RECORDED_KEY) !== undefined)
              return;
            this.ops.run("INSERT OR IGNORE INTO meta (key, value) VALUES (?, ?)", CLAIMS_ERA_RECORDED_KEY, at);
            this.ops.run("INSERT OR IGNORE INTO meta (key, value) VALUES (?, ?)", CLAIMS_ERA_CUTOFF_KEY, at);
          });
        }
      } catch (err) {
        if (!isLocked(err))
          throw err;
      }
    }
    if (!this.observer) {
      try {
        if (this.ops.get("SELECT 1 FROM meta WHERE key = ?", CONFIDENTIAL_RETIRED_KEY) === undefined) {
          this.ops.transaction(() => {
            if (this.ops.get("SELECT 1 FROM meta WHERE key = ?", CONFIDENTIAL_RETIRED_KEY) !== undefined)
              return;
            const live = "confidential = 1 AND archived = 0 AND superseded_by IS NULL";
            const column = this.hasColumn("memories", "confidential");
            const count = column ? this.ops.get(`SELECT COUNT(*) AS n FROM memories WHERE ${live}`)?.n ?? 0 : 0;
            const ids = count === 0 ? [] : this.ops.all(`SELECT id FROM memories WHERE ${live} ORDER BY id LIMIT ?`, CONFIDENTIAL_RETIRED_IDS).map((r) => r.id);
            const record = { count, ids, at: this.nowFn(), day: this.today() };
            this.ops.run("INSERT OR IGNORE INTO meta (key, value) VALUES (?, ?)", CONFIDENTIAL_RETIRED_KEY, JSON.stringify(record));
          });
        }
      } catch (err) {
        if (!isLocked(err))
          throw err;
      }
    }
    if (!this.observer) {
      try {
        const keys = buildLogKeys(runningBuild());
        if (this.ops.get("SELECT 1 FROM meta WHERE key = ?", keys.since) === undefined) {
          this.ops.transaction(() => {
            if (this.ops.get("SELECT 1 FROM meta WHERE key = ?", keys.since) !== undefined)
              return;
            this.ops.run("INSERT OR IGNORE INTO meta (key, value) VALUES (?, ?)", keys.since, String(this.livedDay()));
            this.ops.run("INSERT OR IGNORE INTO meta (key, value) VALUES (?, ?)", keys.settings, JSON.stringify(settingsInForce()));
          });
        }
      } catch (err) {
        if (!isLocked(err))
          throw err;
      }
    }
    grantOwnerOps(this, {
      dir: this.dir,
      ownerMutate: (site, fn) => {
        this.assertWritable(site);
        return this.ops.transaction(() => fn(this.ops));
      },
      oweIndex: () => this.setMeta(ERASING_META_KEY, this.owedNow()),
      rawRow: (id) => this.row(id),
      isDenied: (id) => this.isDenied(id),
      reindexLexical: (id) => {
        const row2 = this.row(id);
        if (row2 === undefined)
          return;
        indexDoc(this.cache, id, indexTextOf(row2.title, row2.body));
      }
    });
    this.assertLayout();
    this.afterReconcile(identity);
    if (!this.observer)
      this.reindexIfEmpty();
    if (migration !== null)
      this.noteMigration(migration);
    if (!this.observer && process.platform !== "win32")
      this.tightenIfOpen(opts);
  }
  liveRowCount() {
    return this.ops.get("SELECT COUNT(*) AS n FROM memories WHERE archived = 0 AND superseded_by IS NULL")?.n ?? 0;
  }
  wordIndexEmpty() {
    if (indexedDocCount(this.cache) > 0)
      return false;
    const live = this.liveRowCount();
    if (live === 0)
      return false;
    const stamped = this.cache.get("SELECT value FROM cache_meta WHERE key = ?", INDEX_TOKENLESS_META_KEY)?.value;
    return stamped !== String(live);
  }
  indexFromAnotherFile() {
    const sample = this.cache.all(`SELECT memory_id FROM doc_lens ORDER BY rowid DESC LIMIT ${String(INDEX_SAMPLE)}`);
    if (sample.length === 0)
      return false;
    for (const r of sample) {
      if (this.ops.get("SELECT 1 FROM memories WHERE id = ?", r.memory_id) !== undefined)
        return false;
    }
    return true;
  }
  reindexIfEmpty() {
    try {
      if (cacheAhead(this.cache) !== null)
        return;
      if (!this.indexFromAnotherFile() && !this.wordIndexEmpty())
        return;
      let wrote = null;
      this.cache.transaction(() => {
        const foreign = this.indexFromAnotherFile();
        if (!foreign && !this.wordIndexEmpty())
          return;
        const denied = new Set(this.deniedIds());
        let dropped = 0;
        if (foreign) {
          resetCache(this.cache, { keepEmbeddings: true });
          const canonical = new Set(this.ops.all("SELECT id FROM memories").map((r) => r.id));
          const del = this.cache.prepare("DELETE FROM embeddings WHERE memory_id = ?");
          for (const r of this.cache.all("SELECT memory_id FROM embeddings")) {
            if (canonical.has(r.memory_id) && !denied.has(r.memory_id))
              continue;
            del.run(r.memory_id);
            dropped += 1;
          }
        }
        const rows = this.ops.all("SELECT id, title, body FROM memories WHERE archived = 0 AND superseded_by IS NULL ORDER BY id");
        for (const row2 of rows) {
          if (denied.has(row2.id))
            continue;
          indexDoc(this.cache, row2.id, indexTextOf(row2.title, row2.body));
        }
        const indexed = indexedDocCount(this.cache);
        if (indexed === 0) {
          this.cache.run("INSERT OR REPLACE INTO cache_meta (key, value) VALUES (?, ?)", INDEX_TOKENLESS_META_KEY, String(rows.length));
        }
        wrote = { indexed, live: rows.length, foreign, droppedVectors: dropped };
      });
      const done = wrote;
      if (done === null || done.indexed === 0 && !done.foreign)
        return;
      this.emit(INDEX_REBUILT_AT_OPEN_EVENT, undefined, done);
      try {
        this.appendEvent({ name: INDEX_REBUILT_AT_OPEN_EVENT, day: this.livedDay(), payload: done });
      } catch {}
    } catch (err) {
      this.emit("store.index.rebuild-at-open.failed", undefined, { locked: isLocked(err) });
    }
  }
  tightenIfOpen(opts) {
    try {
      if (!storeNeedsTightening(this.dir, opts.snapshotsDir ?? null))
        return;
      const report = tightenStore(this.dir, opts.snapshotsDir ?? null, opts.chmod);
      this.emit(STORE_TIGHTENED_EVENT, undefined, {
        tightened: report.tightened,
        skipped: report.skipped.length,
        skippedPaths: report.skipped.slice(0, 5).join(", ")
      });
    } catch {}
  }
  noteMigration(note) {
    const data = { from: note.from, to: note.to, snapshot: note.snapshot, reused: note.reused, dir: note.dir };
    this.emit(STORE_MIGRATED_EVENT, undefined, data);
    try {
      this.appendEvent({ name: STORE_MIGRATED_EVENT, day: this.livedDay(), payload: data });
    } catch {}
  }
  afterReconcile(identity) {
    if (this.observer)
      return;
    const v = this.embedderVerdict;
    const newIdentity = v.kind === "reset" || v.kind === "tagged" && v.tag !== null && v.adopted === 0;
    const durable = v.kind === "reset" || v.kind === "deferred" || v.kind === "held" && v.fresh || v.kind === "tagged" && v.adopted > 0 || v.kind === "match" && v.released === true;
    if (durable) {
      try {
        this.appendEvent({
          name: EMBEDDER_RECONCILED_EVENT,
          day: this.livedDay(),
          payload: { ...verdictData(v), ...v.kind === "held" ? { exits: heldExits(v.recorded) } : {} }
        });
      } catch {}
    }
    if (newIdentity) {
      try {
        const moves = [];
        for (const [key, value] of this.metaWithPrefix(EMBED_FAILED_PREFIX)) {
          if (value !== "0")
            moves.push([key, "0"]);
        }
        if (moves.length > 0)
          this.setMetaMany(moves);
      } catch {}
    }
    if (identity?.rebuild === "inline" && (v.kind === "reset" || v.kind === "tagged" && v.tag !== null)) {
      this.refillVectorsInline();
    }
  }
  static open(opts) {
    return new Store(arguments.length === 0 ? {} : opts);
  }
  closed = false;
  close() {
    if (this.closed)
      return;
    const folds = [];
    if (!this.observer) {
      if (wroteOn(this.ops))
        folds.push(["store", foldWal(this.ops)]);
      if (wroteOn(this.cache))
        folds.push(["cache", foldWal(this.cache)]);
    }
    this.closed = true;
    this.ops.close();
    this.cache.close();
    for (const [box, f] of folds) {
      try {
        this.emit("store.wal.checkpoint", undefined, {
          box,
          busy: f.busy,
          log: f.log,
          checkpointed: f.checkpointed,
          ...f.error === undefined ? {} : { error: f.error }
        });
      } catch {}
    }
  }
  schemaReads;
  schemaVersions() {
    this.schemaReads ??= {
      store: this.ops.prepare("SELECT value FROM meta WHERE key = 'schemaVersion'"),
      cache: this.cache.prepare("SELECT value FROM cache_meta WHERE key = 'schemaVersion'")
    };
    return {
      store: this.schemaReads.store.get()?.value ?? null,
      cache: this.schemaReads.cache.get()?.value ?? null
    };
  }
  mutate(site, fn) {
    this.assertWritable(site);
    return this.ops.transaction(fn);
  }
  assertWritable(site) {
    if (this.observer) {
      this.emit("store.observer.standdown", undefined, { site });
      throw new StoreError("OBSERVER_REFUSED", { site });
    }
    this.writeGuard?.(site);
  }
  writeGuard = null;
  guardWrites(check) {
    this.writeGuard = check;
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
  now() {
    return this.nowFn();
  }
  today() {
    return localDate(this.nowFn(), this.zone());
  }
  zone() {
    return resolveZone(this.configuredZone);
  }
  events(name) {
    return this.ring.filter((e) => name === undefined || e.name === name).map((e) => ({ ...e }));
  }
  assertLayout() {
    assertLayoutClassified(readdirSync(this.dir));
  }
  backupSet() {
    return LAYOUT.filter((e) => e.backup).map((e) => e.name);
  }
  put(input) {
    const doc = this.mutate("put", () => this.insertOne(input));
    this.indexOne(doc);
    this.emit("store.put", doc.id, { type: doc.type, kind: input.kind, hash: hashText(doc.body) });
    return doc.id;
  }
  putUnless(input, unless) {
    const doc = this.mutate("putUnless", () => unless() ? null : this.insertOne(input));
    if (doc === null)
      return null;
    this.indexOne(doc);
    this.emit("store.put", doc.id, { type: doc.type, kind: input.kind, hash: hashText(doc.body) });
    return doc.id;
  }
  putMany(inputs, opts = {}) {
    const landed = this.mutate("putMany", () => {
      const out = [];
      for (const input of inputs) {
        try {
          out.push({ doc: this.isolatedInsert(input, opts.isolate === true), input });
        } catch (err) {
          if (!opts.isolate)
            throw err;
          this.emit("store.put.skipped", input.id, {
            reason: err instanceof StoreError ? err.code : "UNKNOWN"
          });
        }
      }
      return out;
    });
    for (const s of landed) {
      this.indexOne(s.doc);
      this.emit("store.put", s.doc.id, {
        type: s.doc.type,
        kind: s.input.kind,
        hash: hashText(s.doc.body)
      });
    }
    return landed.map((s) => s.doc.id);
  }
  isolatedInsert(input, isolate) {
    return isolate ? this.ops.transaction(() => this.insertOne(input)) : this.insertOne(input);
  }
  revise(id, patch) {
    const out = this.mutate("revise", () => {
      const row2 = this.requireRow(id);
      if (patch.unless?.(row2) === true)
        return null;
      const prior = this.docOf(row2);
      const seq2 = row2.revision + 1;
      const at = this.nowFn();
      const eventDate = patch.eventDate === undefined || patch.eventDate === null ? patch.eventDate : assertEventDate(patch.eventDate, id);
      this.ops.run(`INSERT INTO versions
           (memory_id, seq, reason, version_day, archived_at, content_hash, successor_id,
            title, body, meta, learned_on, happened_on, created_at, model, event_date,
            occurred_on, said_by, status)
         VALUES (?, ?, ?, ?, ?, ?, NULL, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, id, seq2, patch.reason ?? "revise", this.livedDay(), at, row2.content_hash, row2.title, row2.body, row2.meta, row2.learned_on, row2.happened_on, row2.updated_at ?? row2.created_at, row2.model, row2.event_date, row2.occurred_on ?? null, row2.said_by ?? null, row2.status ?? null);
      const next = {
        ...prior,
        body: patch.body ?? prior.body,
        meta: patch.meta ? { ...prior.meta, ...patch.meta } : prior.meta
      };
      if (patch.title === null)
        delete next.title;
      else if (patch.title !== undefined)
        next.title = patch.title;
      if (patch.learnedOn !== undefined)
        next.learnedOn = patch.learnedOn;
      if (patch.happenedOn !== undefined)
        next.happenedOn = patch.happenedOn;
      if (eventDate === null)
        delete next.eventDate;
      else if (eventDate !== undefined)
        next.eventDate = eventDate;
      const model = patch.model !== undefined ? modelOrNull(patch.model) : patch.body !== undefined ? null : row2.model;
      next.body = bodyForStorage(next.body, id);
      const nextHash = hashText(next.body);
      const occurredOn = patch.occurredOn === undefined ? row2.occurred_on ?? null : patch.occurredOn === null ? null : occurredOnOf(patch.occurredOn);
      const saidBy = patch.saidBy === undefined ? row2.said_by ?? null : saidByOf(patch.saidBy);
      const status = patch.status === undefined ? row2.status ?? null : statusOf(patch.status);
      this.ops.run(`UPDATE memories
            SET content_hash = ?, revision = ?, title = ?, body = ?, meta = ?,
                learned_on = ?, happened_on = ?,
                event_date = ?, model = ?, updated_at = ?,
                occurred_on = ?, said_by = ?, status = ?
          WHERE id = ?`, nextHash, seq2, next.title ?? null, next.body, serializeMeta(next.meta, id), next.learnedOn, next.happenedOn ?? null, next.eventDate ?? null, model, patch.touch === false ? row2.updated_at : at, occurredOn, saidBy, status, id);
      if (row2.type === "memory" && (patch.body !== undefined || patch.title !== undefined)) {
        this.relinkSubjects(id, next.title ?? null, next.body);
      }
      return { doc: next, seq: seq2, hash: nextHash };
    });
    if (out === null)
      return 0;
    const { doc, seq, hash } = out;
    this.indexOne(doc, patch.body === undefined && patch.title === undefined);
    this.emit("store.revise", id, { seq, hash });
    return seq;
  }
  appendBody(id, patch) {
    const { doc, hash } = this.mutate("appendBody", () => {
      const row2 = this.requireRow(id);
      if (!patch.body.startsWith(row2.body) || patch.body.length === row2.body.length) {
        throw new StoreError("APPEND_NOT_PREFIX", { id, stored: row2.body.length, offered: patch.body.length });
      }
      const prior = this.docOf(row2);
      const next = {
        ...prior,
        body: bodyForStorage(patch.body, id),
        meta: patch.meta ? { ...prior.meta, ...patch.meta } : prior.meta
      };
      const nextHash = hashText(next.body);
      this.ops.run(`UPDATE memories
            SET content_hash = ?, body = ?, meta = ?, model = ?, updated_at = ?
          WHERE id = ?`, nextHash, next.body, serializeMeta(next.meta, id), patch.model !== undefined ? modelOrNull(patch.model) : null, this.nowFn(), id);
      if (row2.type === "memory")
        this.relinkSubjects(id, next.title ?? null, next.body);
      return { doc: next, hash: nextHash };
    });
    this.indexOne(doc);
    this.emit("store.append", id, { hash, bytes: doc.body.length });
  }
  supersede(oldId, input, reason = "supersede") {
    const { doc, newId } = this.mutate("supersede", () => {
      const row2 = this.requireRow(oldId);
      const created = this.insertOne(input);
      const at = this.nowFn();
      this.ops.run(`INSERT INTO versions
           (memory_id, seq, reason, version_day, archived_at, content_hash, successor_id,
            title, body, meta, learned_on, happened_on, created_at, model, event_date,
            occurred_on, said_by, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, oldId, row2.revision + 1, reason, this.livedDay(), at, row2.content_hash, created.id, row2.title, row2.body, row2.meta, row2.learned_on, row2.happened_on, row2.updated_at ?? row2.created_at, row2.model, row2.event_date, row2.occurred_on ?? null, row2.said_by ?? null, row2.status ?? null);
      this.ops.run(`UPDATE memories SET superseded_by = ?, archived = 1, archived_reason = ?, revision = ?,
                updated_at = ?
          WHERE id = ?`, created.id, reason, row2.revision + 1, at, oldId);
      carryAboutMark(this.ops, oldId, created.id);
      carryWriteFacts(this.ops, oldId, created.id);
      const born = this.craftBornInto(oldId, created.id);
      return { doc: born === null ? created : { ...created, meta: born }, newId: created.id };
    });
    this.indexOne(doc);
    this.deindexOne(oldId);
    this.emit("store.supersede", oldId, { successor: newId, reason });
    return newId;
  }
  reviseKeeping(id, patch, earlier, reason) {
    let entry = null;
    const out = this.mutate("reviseKeeping", () => {
      entry = earlier();
      const kept = entry === null ? null : this.insertOne(entry).id;
      if (kept !== null)
        this.ops.run("UPDATE memories SET archived = 1, archived_reason = ? WHERE id = ?", reason, kept);
      return { version: this.revise(id, patch), earlier: kept };
    });
    const put = entry;
    if (put !== null && out.earlier !== null)
      this.emit("store.put", out.earlier, { type: put.type, kind: put.kind, archived: reason });
    return out;
  }
  archive(id, reason) {
    this.mutate("archive", () => {
      this.requireRow(id);
      this.ops.run("UPDATE memories SET archived = 1, archived_reason = ?, updated_at = ? WHERE id = ?", reason, this.nowFn(), id);
    });
    this.deindexOne(id);
    this.emit("store.archive", id, { reason });
  }
  updatePhysics(id, patch) {
    this.mutate("updatePhysics", () => {
      this.requireRow(id);
      const sets = [];
      const args = [];
      const put = (col, val) => {
        sets.push(`${col} = ?`);
        args.push(val);
      };
      if (patch.kind !== undefined)
        put("kind", patch.kind);
      if (patch.salience !== undefined) {
        put("novelty", patch.salience.novelty);
        put("relevance", patch.salience.relevance);
        put("emotional", patch.salience.emotional);
        put("predictive", patch.salience.predictive);
        put("claimed", patch.salience.claimed ?? null);
      }
      if (patch.birthDay !== undefined)
        put("birth_day", patch.birthDay);
      if (patch.uses !== undefined)
        put("uses", patch.uses);
      if (patch.lastUsedDay !== undefined)
        put("last_used_day", patch.lastUsedDay);
      if (patch.reinforcedDays !== undefined)
        put("reinforced_days", patch.reinforcedDays);
      if (patch.consolidated !== undefined)
        put("consolidated", patch.consolidated ? 1 : 0);
      if (patch.promotedIdentity !== undefined)
        put("promoted_identity", patch.promotedIdentity ? 1 : 0);
      if (patch.protected !== undefined)
        put("protected", patch.protected ? 1 : 0);
      if (patch.pressure !== undefined)
        put("pressure", patch.pressure);
      if (patch.lastChallengedDay !== undefined)
        put("last_challenged_day", patch.lastChallengedDay);
      if (patch.fade !== undefined)
        put("fade", patch.fade);
      if (sets.length === 0)
        return;
      this.ops.run(`UPDATE memories SET ${sets.join(", ")} WHERE id = ?`, ...args, id);
    });
    this.emit("store.physics", id, { fields: Object.keys(patch).join(",") });
  }
  reinforce(id, day, tier = "referenced", opts = {}) {
    const outcome = this.mutate("reinforce", () => {
      const row2 = this.requireRow(id);
      let physics = rowToPhysics(row2);
      if (physics.belief === true && (opts.beliefSlot !== true || row2.about === "me" || row2.about === "us")) {
        const unchanged = { uses: physics.uses, lastUsedDay: physics.lastUsedDay, reinforcedDays: physics.reinforcedDays ?? 0 };
        return { credited: false, reason: "a-belief", w: 0, next: unchanged, ret: null };
      }
      const upgradeFrom = opts.upgradeFrom ?? this.partialToday(id, day, row2.last_used_day, tier);
      const ownWrite = this.ownWrite(row2, opts.session ?? null);
      const verdict = creditUse(physics, day, tier, {
        ...upgradeFrom === undefined ? {} : { upgradeFrom },
        ...ownWrite === undefined ? {} : { ownWrite }
      });
      let ret = null;
      if (verdict.credited) {
        this.ops.run(`UPDATE memories
              SET uses = ?, last_used_day = ?, reinforced_days = ?
            WHERE id = ?`, verdict.next.uses, verdict.next.lastUsedDay, verdict.next.reinforcedDays, id);
        if (tier !== "shown") {
          this.ops.run(`UPDATE memories SET meta = json_set(meta, '$.${OPEN_USED_DAY_META}', ?)
              WHERE id = ? AND meta LIKE '%"unresolved":true%' AND json_valid(meta)`, day, id);
        }
        const fromSource = upgradeFrom === undefined ? null : partialSourceOf(upgradeFrom);
        if (fromSource !== null && upgradeFrom !== tier) {
          this.ops.run("DELETE FROM returns WHERE memory_id = ? AND day = ? AND source = ?", id, day, fromSource);
          this.recomputeReturns(id);
          physics = rowToPhysics(this.requireRow(id));
        }
        const partial = partialSourceOf(tier);
        ret = partial !== null ? creditReturn(physics, day, { source: partial, since: this.spacingSince(id), ...ownWrite === undefined ? {} : { ownWrite } }) : creditReturn(physics, day, {
          source: "awake",
          tierWeight: verdict.w,
          onDisplay: opts.cued !== true && this.shownInHints(id, day),
          since: this.spacingSince(id),
          ...ownWrite === undefined ? {} : { ownWrite }
        });
        if (ret.counted)
          this.writeReturn(id, day, ret, null, opts.session ?? null);
        else if (partial !== null && (ret.reason === "already-returned-today" || ret.reason === "birth-day")) {
          this.writeReturn(id, day, { ...ret, weight: 0 }, null, opts.session ?? null);
        }
      }
      return { ...verdict, ret };
    });
    this.emit("store.reinforce", id, {
      credited: outcome.credited,
      reason: outcome.reason,
      day,
      tier,
      returned: outcome.ret?.counted ?? false,
      returnReason: outcome.ret?.reason ?? null
    });
    return outcome;
  }
  replayReturn(id, day, dreamId) {
    const outcome = this.mutate("replayReturn", () => {
      const row2 = this.requireRow(id);
      if (rowToPhysics(row2).belief === true)
        return beliefReturnRefused("dream");
      const ret = creditReturn(rowToPhysics(row2), day, { source: "dream", since: this.spacingSince(id) });
      if (ret.counted)
        this.writeReturn(id, day, ret, dreamId);
      return ret;
    });
    this.emit("store.replay", id, { counted: outcome.counted, reason: outcome.reason, day, dream: dreamId });
    return outcome;
  }
  reflectReturn(id, day, opts = {}) {
    const outcome = this.mutate("reflectReturn", () => {
      const row2 = this.requireRow(id);
      if (rowToPhysics(row2).belief === true)
        return beliefReturnRefused("reflection");
      const last = this.ops.get("SELECT MAX(day) AS d FROM returns WHERE memory_id = ? AND source = 'reflection'", id)?.d ?? null;
      const ret = creditReturn(rowToPhysics(row2), day, {
        source: "reflection",
        since: this.spacingSince(id),
        lastReflectionDay: last
      });
      if (ret.counted)
        this.writeReturn(id, day, ret, null, opts.session ?? null);
      return ret;
    });
    this.emit("store.reflect", id, { counted: outcome.counted, reason: outcome.reason, day });
    return outcome;
  }
  ownWrite(row2, session) {
    if (!isKnownSession(session) || !isKnownSession(row2.origin_session))
      return;
    if (row2.origin_session === session)
      return true;
    if (row2.meta !== null && row2.meta.includes(WRITTEN_UP_BY_META_KEY)) {
      try {
        const meta = JSON.parse(row2.meta);
        if (meta[WRITTEN_UP_BY_META_KEY] === session)
          return true;
      } catch {}
    }
    return false;
  }
  spacingSince(id) {
    return this.ops.get(`SELECT MAX(day) AS d FROM returns WHERE memory_id = ? AND source IN ('legacy', ${PARTIAL_SOURCES_SQL})`, id)?.d ?? null;
  }
  partialToday(id, day, lastUsedDay, tier) {
    if (lastUsedDay !== day)
      return;
    const rows = this.ops.all(`SELECT source FROM returns WHERE memory_id = ? AND day = ? AND source IN (${PARTIAL_SOURCES_SQL})`, id, day);
    let from;
    for (const r of rows) {
      const t = PARTIAL_RETURN_SOURCES[r.source];
      if (t !== undefined && (from === undefined || USE_TIER_WEIGHT[t] > USE_TIER_WEIGHT[from]))
        from = t;
    }
    return from !== undefined && USE_TIER_WEIGHT[tier] > USE_TIER_WEIGHT[from] ? from : undefined;
  }
  writeReturn(id, day, ret, dreamId, session = null) {
    this.ops.run(`INSERT OR IGNORE INTO returns (memory_id, day, source, weight, gap, dream_id, at, session)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`, id, day, ret.source, ret.weight, Number.isFinite(ret.gap) ? ret.gap : 0, dreamId, this.nowFn(), session);
    this.recomputeReturns(id);
  }
  recomputeReturns(id) {
    const agg = this.ops.get(`SELECT SUM(weight) AS total,
              COUNT(DISTINCT CASE WHEN source IN ('awake', 'reflection') THEN day END) AS days,
              MIN(CASE WHEN source IN ('awake', 'reflection') THEN day END) AS first,
              MAX(CASE WHEN source IN ('awake', 'reflection') THEN day END) AS last,
              MAX(CASE WHEN source = 'dream' THEN day END) AS dream
         FROM returns WHERE memory_id = ?`, id);
    this.ops.run(`UPDATE memories
          SET returns = ?, return_days = ?, first_return_day = ?, last_return_day = ?, last_dream_day = ?
        WHERE id = ?`, agg?.total ?? 0, agg?.days ?? 0, agg?.first ?? null, agg?.last ?? null, agg?.dream ?? null, id);
  }
  returnsOf(id) {
    return this.ops.all("SELECT * FROM returns WHERE memory_id = ? ORDER BY day, source", id);
  }
  returnCounts(filter) {
    return returnCounts(this, filter);
  }
  shownInHints(id, day) {
    const r = this.ops.get("SELECT * FROM wake_display WHERE memory_id = ?", id);
    if (r === undefined || r.lane !== "hints")
      return false;
    if (day < r.first_day)
      return false;
    return r.closed_day === null || day <= r.closed_day;
  }
  wakeDisplays() {
    const out = new Map;
    for (const r of this.ops.all("SELECT * FROM wake_display"))
      out.set(r.memory_id, r);
    return out;
  }
  recordHintDisplay(day, kept) {
    this.mutate("recordHintDisplay", () => {
      const at = this.nowFn();
      const keptIds = new Set;
      for (const k of kept) {
        const row2 = this.row(k.id);
        if (row2 === undefined)
          continue;
        keptIds.add(k.id);
        const prior = this.ops.get("SELECT * FROM wake_display WHERE memory_id = ?", k.id);
        const open = prior !== undefined && prior.closed_day === null;
        this.ops.run(`INSERT INTO wake_display
             (memory_id, lane, first_day, shown_day, closed_day, load, ever_day, ever_uses, ever_last_used, updated_at)
           VALUES (?, 'hints', ?, ?, NULL, ?, ?, ?, ?, ?)
           ON CONFLICT (memory_id) DO UPDATE SET
             lane = 'hints', first_day = excluded.first_day, shown_day = excluded.shown_day,
             closed_day = NULL, load = excluded.load, updated_at = excluded.updated_at`, k.id, open ? prior.first_day : day, day, k.load, day, row2.uses, row2.last_used_day, at);
      }
      for (const r of this.ops.all("SELECT * FROM wake_display WHERE closed_day IS NULL")) {
        if (keptIds.has(r.memory_id))
          continue;
        this.ops.run("UPDATE wake_display SET closed_day = ?, updated_at = ? WHERE memory_id = ?", day, at, r.memory_id);
      }
    });
    this.emit("store.display", undefined, { day, kept: kept.length });
  }
  supersedeInto(oldId, successorId, reason, opts = {}) {
    this.mutate("supersedeInto", () => {
      const row2 = this.requireRow(oldId);
      this.requireRow(successorId);
      const at = this.nowFn();
      this.ops.run(`INSERT INTO versions
           (memory_id, seq, reason, version_day, archived_at, content_hash, successor_id,
            title, body, meta, learned_on, happened_on, created_at, model, event_date,
            occurred_on, said_by, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, oldId, row2.revision + 1, reason, this.livedDay(), at, row2.content_hash, successorId, row2.title, row2.body, row2.meta, row2.learned_on, row2.happened_on, row2.updated_at ?? row2.created_at, row2.model, row2.event_date, row2.occurred_on ?? null, row2.said_by ?? null, row2.status ?? null);
      this.ops.run(`UPDATE memories SET superseded_by = ?, archived = 1, archived_reason = ?, revision = ?, updated_at = ?
          WHERE id = ?`, successorId, reason, row2.revision + 1, at, oldId);
      carryAboutMark(this.ops, oldId, successorId);
      carryWriteFacts(this.ops, oldId, successorId);
      if (opts.carryReturns === true)
        this.copyReturnsRaw(oldId, successorId);
    });
    this.deindexOne(oldId);
    this.emit("store.supersede", oldId, { successor: successorId, reason });
  }
  carryInto(fromId, toId, opts = {}) {
    this.mutate("carryInto", () => {
      this.requireRow(fromId);
      this.requireRow(toId);
      carryAboutMark(this.ops, fromId, toId);
      carryWriteFacts(this.ops, fromId, toId);
      this.craftBornInto(fromId, toId);
      if (opts.returns !== false)
        this.copyReturnsRaw(fromId, toId);
    });
  }
  copyReturnsRaw(fromId, toId) {
    this.ops.run(`INSERT OR IGNORE INTO returns (memory_id, day, source, weight, gap, dream_id, at)
       SELECT ?, day, source, weight, gap, dream_id, at FROM returns WHERE memory_id = ?`, toId, fromId);
    this.recomputeReturns(toId);
  }
  restoreSuperseded(oldId, reason) {
    const restored = this.mutate("restoreSuperseded", () => {
      const row2 = this.requireRow(oldId);
      if (row2.archived !== 1 || row2.archived_reason !== reason)
        return false;
      this.ops.run(`UPDATE memories SET superseded_by = NULL, archived = 0, archived_reason = NULL, updated_at = ?
          WHERE id = ?`, this.nowFn(), oldId);
      return true;
    });
    if (restored) {
      try {
        this.indexOne(this.readProse(oldId));
      } catch {}
      this.emit("store.restore", oldId, { reason });
    }
    return restored;
  }
  restoreEdge(src, dst, restore = null) {
    this.mutate("restoreEdge", () => {
      if (restore === null) {
        this.ops.run("DELETE FROM edges WHERE src = ? AND dst = ?", src, dst);
      } else {
        this.ops.run("UPDATE edges SET weight = ?, last_day = ?, updated_at = ? WHERE src = ? AND dst = ?", restore.weight, restore.day, this.nowFn(), src, dst);
      }
    });
    this.emit("store.edge.restored", src, { dst, restored: restore !== null });
  }
  retractFeelings(ids) {
    const n = this.mutate("retractFeelings", () => {
      let count = 0;
      for (const id of ids) {
        this.ops.run("UPDATE feelings SET beneath_id = NULL WHERE beneath_id = ?", id);
        this.ops.run("DELETE FROM feelings WHERE id = ?", id);
        count += this.ops.get("SELECT changes() AS n")?.n ?? 0;
      }
      return count;
    });
    this.emit("store.feelings.retracted", undefined, { count: n });
    return n;
  }
  retractDreamReturns(dreamId) {
    const n = this.mutate("retractDreamReturns", () => {
      const ids = this.ops.all("SELECT DISTINCT memory_id FROM returns WHERE dream_id = ?", dreamId).map((r) => r.memory_id);
      this.ops.run("DELETE FROM returns WHERE dream_id = ?", dreamId);
      for (const id of ids)
        if (this.row(id) !== undefined)
          this.recomputeReturns(id);
      return ids.length;
    });
    this.emit("store.replay.retracted", undefined, { dream: dreamId, memories: n });
    return n;
  }
  appendCoreEvent(input) {
    const seq = this.mutate("appendCoreEvent", () => {
      this.ops.run(`INSERT INTO core_events (memory_id, action, day, at, lane, reason, dream_id, actor)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`, input.memoryId, input.action, input.day, this.nowFn(), input.lane ?? null, input.reason ?? null, input.dreamId ?? null, input.actor ?? null);
      return this.ops.get("SELECT last_insert_rowid() AS seq")?.seq ?? 0;
    });
    this.emit("store.core", input.memoryId, { action: input.action });
    return seq;
  }
  coreEvents(filter) {
    return coreEvents(this, filter);
  }
  retractDreamNominations(dreamId) {
    const n = this.mutate("retractDreamNominations", () => {
      this.ops.run("DELETE FROM core_events WHERE dream_id = ? AND action = 'nominated'", dreamId);
      return this.ops.get("SELECT changes() AS n")?.n ?? 0;
    });
    this.emit("store.core.retracted", undefined, { dream: dreamId, count: n });
    return n;
  }
  setAbout(id, mark, opts) {
    if (!ABOUT_MARKS.includes(mark))
      throw new StoreError("ABOUT_UNKNOWN", { id, mark });
    const out = this.mutate("setAbout", () => {
      const row2 = this.requireRow(id);
      if (row2.type !== "memory" || rowTombstoned(row2))
        throw new StoreError("ABOUT_NOT_A_MEMORY", { id });
      if ((mark === "me" || mark === "us") && opts.by !== "owner" && isReaderHostRow(row2)) {
        throw new StoreError("ABOUT_READER_SELF", { id, mark });
      }
      const before = aboutMarkOf(row2.about);
      this.ops.run("UPDATE memories SET about = ?, about_by = ? WHERE id = ?", mark, opts.by, id);
      const why = (opts.why ?? "").trim();
      this.ops.run(`INSERT INTO core_events (memory_id, action, day, at, lane, reason, dream_id, actor)
         VALUES (?, 'about', ?, ?, NULL, ?, ?, ?)`, id, opts.day ?? this.livedDay(), this.nowFn(), `${mark} (was ${before ?? "unmarked"})${why.length > 0 ? `: ${why.slice(0, 300)}` : ""}`, opts.dreamId ?? null, opts.by);
      return { changed: before !== mark, before };
    });
    this.emit("store.about", id, { mark, by: opts.by, changed: out.changed });
    return out;
  }
  openReflection(input) {
    this.mutate("openReflection", () => {
      this.ops.run(`INSERT INTO reflections (id, dream_id, session, scope, day, date, state, started_at, model, questions, shown, detail)
         VALUES (?, ?, ?, ?, ?, ?, 'begun', ?, ?, ?, ?, ?)`, input.id, input.dreamId ?? null, input.session ?? null, input.scope ?? null, input.day, input.date ?? null, this.nowFn(), modelOrNull(input.model ?? undefined), JSON.stringify(input.questions), JSON.stringify(input.shown), JSON.stringify(withBuild({})));
    });
    this.emit("store.reflection", input.id, { state: "begun", day: input.day });
  }
  updateReflection(id, patch) {
    const landed = this.mutate("updateReflection", () => {
      const row2 = this.ops.get("SELECT * FROM reflections WHERE id = ?", id);
      if (row2 === undefined)
        throw new StoreError("ID_UNKNOWN", { id });
      if (patch.ifShareState !== undefined && row2.share_state !== patch.ifShareState)
        return false;
      const at = this.nowFn();
      this.ops.run(`UPDATE reflections
            SET state = ?, finished_at = ?, entry = ?, entry_id = ?, cites = ?, share = ?, share_cites = ?,
                share_state = ?, share_at = ?, share_session = ?, page_version = ?, detail = ?
          WHERE id = ?${patch.ifShareState === undefined ? "" : " AND share_state = ?"}`, patch.state ?? row2.state, patch.state === "reflected" ? at : row2.finished_at, patch.entry === undefined ? row2.entry : patch.entry, patch.entryId === undefined ? row2.entry_id : patch.entryId, patch.cites === undefined ? row2.cites : JSON.stringify(patch.cites), patch.share === undefined ? row2.share : patch.share, patch.shareCites === undefined ? row2.share_cites : JSON.stringify(patch.shareCites), patch.shareState ?? row2.share_state, patch.shareState === undefined || patch.shareState === row2.share_state ? row2.share_at : at, patch.shareSession === undefined ? row2.share_session : patch.shareSession, patch.pageVersion === undefined ? row2.page_version : patch.pageVersion, patch.detail === undefined ? row2.detail : JSON.stringify(withBuild(patch.detail)), id, ...patch.ifShareState === undefined ? [] : [patch.ifShareState]);
      return patch.ifShareState === undefined ? true : (this.ops.get("SELECT changes() AS n")?.n ?? 0) > 0;
    });
    if (landed)
      this.emit("store.reflection", id, { state: patch.state ?? null, share: patch.shareState ?? null });
    return landed;
  }
  reflection(id) {
    return this.ops.get("SELECT * FROM reflections WHERE id = ?", id);
  }
  reflections(filter) {
    return reflections(this, filter);
  }
  reflectionCount() {
    return this.ops.get("SELECT COUNT(*) AS n FROM reflections")?.n ?? 0;
  }
  coreStanding(id) {
    return this.ops.get("SELECT * FROM core_events WHERE memory_id = ? AND action IN ('promoted', 'demoted', 'reconsidering', 'reaffirmed') ORDER BY seq DESC LIMIT 1", id);
  }
  coreReconsidering() {
    return coreReconsidering(this);
  }
  coreDemoted(id) {
    const last = this.ops.get("SELECT action FROM core_events WHERE memory_id = ? AND action IN ('promoted', 'demoted') ORDER BY seq DESC LIMIT 1", id);
    return last?.action === "demoted";
  }
  contradiction(id) {
    if (!this.hasTable("contradictions"))
      return;
    return this.ops.get("SELECT * FROM contradictions WHERE id = ?", id);
  }
  contradictionBetween(x, y) {
    return contradictionBetween(this, x, y);
  }
  contradictionsOf(ids) {
    return contradictionsOf(this, ids);
  }
  contradictions(filter) {
    return contradictions(this, filter);
  }
  contradictionSettles(filter) {
    return contradictionSettles(this, filter);
  }
  flagContradiction(input) {
    const out = this.mutate("flagContradiction", () => {
      if (input.x === input.y)
        throw new StoreError("CONTRADICTION_SAME_MEMORY", { id: input.x });
      const standing = this.contradictionBetween(input.x, input.y);
      if (standing !== undefined)
        return { id: standing.id, created: false, state: standing.state };
      const [a, b] = olderFirst(this.ageOf(input.x), this.ageOf(input.y));
      const at = this.nowFn();
      this.ops.run(`INSERT INTO contradictions
           (id, a, b, state, how, holds, over, via, source, dream_id, dream_seq, flagged_day, raised_day, settled_day, created_at, updated_at)
         VALUES (?, ?, ?, 'unsettled', NULL, NULL, NULL, NULL, ?, ?, ?, ?, NULL, NULL, ?, ?)`, input.id, a, b, input.source, input.dreamId ?? null, input.dreamSeq ?? null, input.day, at, at);
      return { id: input.id, created: true, state: "unsettled" };
    });
    this.emit("store.contradiction", out.id, { action: "flag", created: out.created, source: input.source });
    return out;
  }
  ageOf(id) {
    this.requireRow(id);
    const r = this.ops.get("SELECT birth_day, created_at, rowid AS rid FROM memories WHERE id = ?", id);
    return { id, birth_day: r?.birth_day ?? 0, created_at: r?.created_at ?? null, rid: r?.rid ?? 0 };
  }
  idsWithMetaKey(key) {
    return this.ops.all("SELECT id FROM memories WHERE archived = 0 AND superseded_by IS NULL AND meta LIKE ?", `%"${key}"%`).map((r) => r.id);
  }
  foldsCiting(id) {
    return foldsCiting(this, id);
  }
  cardFactsCiting(id, all = false) {
    return cardFactsCiting(this, id, all);
  }
  linkSame(later, earlier, via) {
    return this.mutate("linkSame", () => {
      if (later === earlier || !this.hasTable("derivations"))
        return false;
      const had = this.ops.get("SELECT COUNT(*) AS n FROM derivations WHERE how LIKE 'same:%' AND ((child = ? AND parent = ?) OR (child = ? AND parent = ?))", later, earlier, earlier, later);
      if ((had?.n ?? 0) > 0)
        return false;
      this.ops.run("INSERT INTO derivations (child, parent, how, day) VALUES (?, ?, ?, ?)", later, earlier, SAME_LINK_HOW[via], this.livedDay());
      return true;
    });
  }
  sameLinksOf(ids) {
    const out = new Map;
    if (ids.length === 0 || !this.hasTable("derivations"))
      return out;
    const viaOf = (how) => how === SAME_LINK_HOW.relay ? "relay" : "night";
    const push = (id, l) => {
      const list2 = out.get(id) ?? [];
      if (!list2.some((x) => x.other === l.other))
        list2.push(l);
      out.set(id, list2);
    };
    for (let i = 0;i < ids.length; i += 400) {
      const chunk = ids.slice(i, i + 400);
      const marks = chunk.map(() => "?").join(",");
      const rows = this.ops.all(`SELECT child, parent, how FROM derivations WHERE how LIKE 'same:%' AND (child IN (${marks}) OR parent IN (${marks})) ORDER BY rowid`, ...chunk, ...chunk);
      const want = new Set(chunk);
      for (const r of rows) {
        if (want.has(r.child))
          push(r.child, { other: r.parent, via: viaOf(r.how) });
        if (want.has(r.parent))
          push(r.parent, { other: r.child, via: viaOf(r.how) });
      }
    }
    return out;
  }
  contradictionOlders(source) {
    if (!this.hasTable("contradictions"))
      return [];
    return this.ops.all("SELECT a FROM contradictions WHERE source = ?", source).map((r) => r.a);
  }
  contradictionEverBetween(x, y) {
    if (!this.hasTable("contradictions"))
      return false;
    return (this.ops.get("SELECT COUNT(*) AS n FROM contradictions WHERE (a = ? AND b = ?) OR (a = ? AND b = ?)", x, y, y, x)?.n ?? 0) > 0;
  }
  proposeContradiction(input) {
    const out = this.mutate("proposeContradiction", () => {
      if (input.holds === input.over)
        throw new StoreError("CONTRADICTION_SAME_MEMORY", { id: input.holds });
      const standing = this.contradictionBetween(input.holds, input.over);
      if (standing !== undefined)
        return { id: standing.id, created: false, seq: null };
      const [a, b] = olderFirst(this.ageOf(input.holds), this.ageOf(input.over));
      const at = this.nowFn();
      this.ops.run(`INSERT INTO contradictions
           (id, a, b, state, how, holds, over, via, source, dream_id, dream_seq, flagged_day, raised_day, settled_day, created_at, updated_at)
         VALUES (?, ?, ?, 'unsettled', NULL, NULL, NULL, NULL, ?, NULL, NULL, ?, NULL, NULL, ?, ?)`, input.id, a, b, input.source, input.day, at, at);
      this.ops.run(`INSERT INTO contradiction_settles (pair_id, action, how, holds, over, actor, actor_id, why, day, at, undone, detail)
         VALUES (?, 'propose', 'changed', ?, ?, ?, ?, NULL, ?, ?, 0, ?)`, input.id, input.holds, input.over, input.actor, input.actorId, input.day, at, JSON.stringify(input.detail ?? {}));
      const seq = this.ops.get("SELECT last_insert_rowid() AS seq")?.seq ?? 0;
      if (input.fade !== null)
        this.updatePhysics(input.fade.id, { fade: input.fade.fade });
      return { id: input.id, created: true, seq };
    });
    if (out.created)
      this.emit("store.contradiction", out.id, { action: "propose", source: input.source });
    return out;
  }
  withdrawProposal(input) {
    const out = this.mutate("withdrawProposal", () => {
      const at = this.nowFn();
      const pair = this.contradiction(input.pairId);
      if (pair === undefined)
        throw new StoreError("CONTRADICTION_UNKNOWN", { id: input.pairId });
      this.ops.run("UPDATE contradiction_settles SET undone = 1 WHERE seq = ? AND pair_id = ?", input.proposeSeq, input.pairId);
      this.ops.run(`INSERT INTO contradiction_settles (pair_id, action, how, holds, over, actor, actor_id, why, day, at, undone, detail)
         VALUES (?, 'withdraw', NULL, NULL, NULL, ?, ?, ?, ?, ?, 0, ?)`, input.pairId, input.actor, input.actorId, input.why, input.day, at, JSON.stringify({ ...input.detail ?? {}, withdraws: input.proposeSeq }));
      const seq = this.ops.get("SELECT last_insert_rowid() AS seq")?.seq ?? 0;
      this.ops.run("UPDATE contradictions SET state = 'withdrawn', raised_day = NULL, updated_at = ? WHERE id = ?", at, input.pairId);
      if (input.restore !== null)
        this.updatePhysics(input.restore.id, { fade: input.restore.fade });
      return { seq };
    });
    this.emit("store.contradiction", input.pairId, { action: "withdraw", actor: input.actor });
    return out;
  }
  reinstateProposal(input) {
    this.mutate("reinstateProposal", () => {
      this.ops.run("UPDATE contradiction_settles SET undone = 0 WHERE seq = ? AND pair_id = ?", input.proposeSeq, input.pairId);
      this.ops.run("UPDATE contradiction_settles SET undone = 1 WHERE seq = ? AND pair_id = ?", input.withdrawSeq, input.pairId);
      this.ops.run("UPDATE contradictions SET state = 'unsettled', updated_at = ? WHERE id = ? AND state = 'withdrawn'", this.nowFn(), input.pairId);
      if (input.fade !== null)
        this.updatePhysics(input.fade.id, { fade: input.fade.fade });
    });
    this.emit("store.contradiction", input.pairId, { action: "reinstate" });
  }
  markContradictionRaised(id, day) {
    this.mutate("markContradictionRaised", () => {
      this.ops.run("UPDATE contradictions SET raised_day = ? WHERE id = ? AND raised_day IS NULL", day, id);
    });
  }
  withdrawContradiction(id) {
    const n = this.mutate("withdrawContradiction", () => {
      this.ops.run("UPDATE contradictions SET state = 'withdrawn', updated_at = ? WHERE id = ? AND state = 'unsettled'", this.nowFn(), id);
      return this.ops.get("SELECT changes() AS n")?.n ?? 0;
    });
    if (n > 0)
      this.emit("store.contradiction", id, { action: "withdraw" });
    return n > 0;
  }
  settleContradiction(input) {
    const out = this.mutate("settleContradiction", () => {
      const at = this.nowFn();
      let pairId = input.pairId;
      if (pairId === undefined) {
        if (input.x === undefined || input.y === undefined || input.newId === undefined) {
          throw new StoreError("CONTRADICTION_PAIR_REQUIRED", {});
        }
        const [a, b] = olderFirst(this.ageOf(input.x), this.ageOf(input.y));
        pairId = input.newId;
        this.ops.run(`INSERT INTO contradictions
             (id, a, b, state, how, holds, over, via, source, dream_id, dream_seq, flagged_day, raised_day, settled_day, created_at, updated_at)
           VALUES (?, ?, ?, 'settled', ?, ?, ?, NULL, ?, NULL, NULL, ?, NULL, ?, ?, ?)`, pairId, a, b, input.how, input.holds, input.over, input.source ?? input.actor, input.day, input.day, at, at);
      } else {
        if (this.contradiction(pairId) === undefined)
          throw new StoreError("CONTRADICTION_UNKNOWN", { id: pairId });
        this.ops.run(`UPDATE contradictions SET state = 'settled', how = ?, holds = ?, over = ?, via = NULL,
                  settled_day = ?, updated_at = ? WHERE id = ?`, input.how, input.holds, input.over, input.day, at, pairId);
      }
      const closes = (input.closes ?? []).filter((c) => c !== pairId);
      for (const c of closes) {
        this.ops.run(`UPDATE contradictions SET state = 'settled', how = ?, via = ?, settled_day = ?, updated_at = ?
            WHERE id = ? AND state = 'unsettled'`, input.how, pairId, input.day, at, c);
      }
      this.ops.run(`INSERT INTO contradiction_settles (pair_id, action, how, holds, over, actor, actor_id, why, day, at, undone, detail)
         VALUES (?, 'settle', ?, ?, ?, ?, ?, ?, ?, ?, 0, ?)`, pairId, input.how, input.holds, input.over, input.actor, input.actorId, input.why, input.day, at, JSON.stringify({ ...input.detail ?? {}, closes }));
      const seq = this.ops.get("SELECT last_insert_rowid() AS seq")?.seq ?? 0;
      for (const l of input.lifts ?? [])
        this.updatePhysics(l.id, { fade: l.fade });
      if (input.leaveCore !== undefined && input.leaveCore !== null) {
        const c = input.leaveCore;
        this.updatePhysics(c.id, { promotedIdentity: false, lastUsedDay: c.lastUsedDay });
        this.ops.run("UPDATE memories SET band = ?, band_day = ? WHERE id = ?", c.band, input.day, c.id);
      }
      if (input.fade !== undefined && input.fade !== null) {
        this.updatePhysics(input.fade.id, { fade: input.fade.fade });
      }
      if (input.reminder !== undefined && input.reminder !== null) {
        const m = input.reminder;
        if (m.to !== null)
          this.revise(m.to, { eventDate: m.eventDate, meta: m.toMeta, reason: "reminder-carried" });
        this.revise(m.from, { eventDate: null, meta: m.fromMeta, reason: m.to === null ? "reminder-spent" : "reminder-moved" });
        if (m.holderMeta !== undefined)
          this.revise(m.holderMeta.id, { meta: m.holderMeta.meta, reason: "reminder-not-carried" });
      }
      if (input.archive !== undefined && input.archive !== null) {
        this.archive(input.archive.id, input.archive.reason);
      }
      return { pairId, seq };
    });
    this.emit("store.contradiction", out.pairId, { action: "settle", how: input.how, actor: input.actor });
    return out;
  }
  undoContradictionSettle(input) {
    const out = this.mutate("undoContradictionSettle", () => {
      const at = this.nowFn();
      const pair = this.contradiction(input.pairId);
      if (pair === undefined)
        throw new StoreError("CONTRADICTION_UNKNOWN", { id: input.pairId });
      this.ops.run("UPDATE contradiction_settles SET undone = 1 WHERE seq = ? AND pair_id = ?", input.settleSeq, input.pairId);
      this.ops.run(`INSERT INTO contradiction_settles (pair_id, action, how, holds, over, actor, actor_id, why, day, at, undone, detail)
         VALUES (?, 'undo', ?, ?, ?, ?, ?, ?, ?, ?, 0, ?)`, input.pairId, pair.how, pair.holds, pair.over, input.actor, input.actorId, input.why, input.day, at, JSON.stringify({ ...input.detail ?? {}, undoes: input.settleSeq }));
      const seq = this.ops.get("SELECT last_insert_rowid() AS seq")?.seq ?? 0;
      const states = [[input.pairId, input.state ?? "unsettled"], ...(input.reopen ?? []).map((id) => [id, "unsettled"])];
      for (const [id, state] of states) {
        this.ops.run(`UPDATE contradictions SET state = ?, how = NULL, holds = NULL, over = NULL, via = NULL,
                  settled_day = NULL, raised_day = NULL, updated_at = ? WHERE id = ?`, state, at, id);
      }
      for (const r of input.reapply ?? [])
        this.updatePhysics(r.id, { fade: r.fade });
      if (input.restore !== undefined && input.restore !== null) {
        this.updatePhysics(input.restore.id, { fade: input.restore.fade });
      }
      if (input.rejoinCore !== undefined && input.rejoinCore !== null) {
        const c = input.rejoinCore;
        this.updatePhysics(c.id, { promotedIdentity: c.promoted, lastUsedDay: c.lastUsedDay });
        this.ops.run("UPDATE memories SET band = ?, band_day = ? WHERE id = ?", c.band, c.bandDay, c.id);
      }
      let unarchived = false;
      if (input.unarchive !== undefined && input.unarchive !== null) {
        unarchived = this.restoreSuperseded(input.unarchive.id, input.unarchive.reason);
      }
      if (input.reminderBack !== undefined && input.reminderBack !== null) {
        const m = input.reminderBack;
        if (m.to !== null)
          this.revise(m.to, { eventDate: null, meta: m.toMeta, reason: "reminder-carried-back" });
        this.revise(m.from, { eventDate: m.eventDate, meta: m.fromMeta, reason: "reminder-carried-back" });
      }
      return { seq, unarchived };
    });
    this.emit("store.contradiction", input.pairId, { action: "undo", actor: input.actor });
    return out;
  }
  openDream(input) {
    this.mutate("openDream", () => {
      this.ops.run(`INSERT INTO dreams (id, session, scope, day, date, state, started_at, model, shown)
         VALUES (?, ?, ?, ?, ?, 'begun', ?, ?, ?)`, input.id, input.session ?? null, input.scope ?? null, input.day, input.date ?? null, this.nowFn(), modelOrNull(input.model ?? undefined), JSON.stringify(input.shown ?? []));
    });
    this.emit("store.dream", input.id, { state: "begun", day: input.day });
  }
  updateDream(id, patch) {
    this.mutate("updateDream", () => {
      const row2 = this.ops.get("SELECT * FROM dreams WHERE id = ?", id);
      if (row2 === undefined)
        throw new StoreError("ID_UNKNOWN", { id });
      const at = this.nowFn();
      const state = patch.state ?? row2.state;
      this.ops.run(`UPDATE dreams SET state = ?, title = ?, journal = ?, finished_at = ?, undone_at = ?,
                session = ?, day = ?, date = ?, shown = ?, started_at = ? WHERE id = ?`, state, patch.title === undefined ? row2.title : patch.title, patch.journal === undefined ? row2.journal : patch.journal, patch.state === "journaled" ? at : row2.finished_at, patch.state === "undone" ? at : row2.undone_at, patch.session === undefined ? row2.session : patch.session, patch.day ?? row2.day, patch.date === undefined ? row2.date : patch.date, patch.shown === undefined ? row2.shown : JSON.stringify(patch.shown), patch.startedAt ?? row2.started_at, id);
    });
    this.emit("store.dream", id, { state: patch.state ?? null });
  }
  recordDreamChange(dreamId, change) {
    const seq = this.mutate("recordDreamChange", () => {
      const next = (this.ops.get("SELECT MAX(seq) AS n FROM dream_changes WHERE dream_id = ?", dreamId)?.n ?? 0) + 1;
      this.ops.run(`INSERT INTO dream_changes (dream_id, seq, action, ref, ref2, detail, at, undone)
         VALUES (?, ?, ?, ?, ?, ?, ?, 0)`, dreamId, next, change.action, change.ref ?? null, change.ref2 ?? null, JSON.stringify(withBuild(change.detail ?? {})), this.nowFn());
      return next;
    });
    return seq;
  }
  markDreamChangeUndone(dreamId, seq) {
    this.mutate("markDreamChangeUndone", () => {
      this.ops.run("UPDATE dream_changes SET undone = 1 WHERE dream_id = ? AND seq = ?", dreamId, seq);
    });
  }
  setDreamAsk(input) {
    const wrote = this.mutate("setDreamAsk", () => {
      if (input.state === "offered" || input.state === "launched") {
        this.ops.run("INSERT OR IGNORE INTO dream_asks (date, state, session, day, at) VALUES (?, ?, ?, ?, ?)", input.date, input.state, input.session ?? null, input.day, this.nowFn());
        return (this.ops.get("SELECT changes() AS n")?.n ?? 0) > 0;
      }
      this.ops.run(`INSERT INTO dream_asks (date, state, session, day, at) VALUES (?, 'declined', ?, ?, ?)
         ON CONFLICT (date) DO UPDATE SET state = 'declined', at = excluded.at`, input.date, input.session ?? null, input.day, this.nowFn());
      return true;
    });
    this.emit("store.dream.ask", undefined, { date: input.date, state: input.state, wrote });
    return wrote;
  }
  reclaimDreamAsk(input) {
    const wrote = this.mutate("reclaimDreamAsk", () => {
      this.ops.run("UPDATE dream_asks SET state = ?, session = ?, day = ?, at = ? WHERE date = ? AND at = ? AND state != 'declined'", input.state, input.session ?? null, input.day, this.nowFn(), input.date, input.prevAt);
      return (this.ops.get("SELECT changes() AS n")?.n ?? 0) > 0;
    });
    this.emit("store.dream.ask", undefined, { date: input.date, state: input.state, wrote, again: true });
    return wrote;
  }
  newMemoryIds(filter) {
    return newMemoryIds(this, filter);
  }
  dream(id) {
    return this.ops.get("SELECT * FROM dreams WHERE id = ?", id);
  }
  dreams(filter) {
    return dreams(this, filter);
  }
  dreamsShown(filter) {
    return dreamsShown(this, filter);
  }
  firstDreamDay() {
    return this.ops.get("SELECT MIN(day) AS d FROM dreams WHERE state != 'undone'")?.d ?? null;
  }
  dreamCount() {
    return this.ops.get("SELECT COUNT(*) AS n FROM dreams")?.n ?? 0;
  }
  dreamChanges(dreamId) {
    return this.ops.all("SELECT * FROM dream_changes WHERE dream_id = ? ORDER BY seq", dreamId);
  }
  openDreamChanges(action, limit = 1000) {
    return this.ops.all(`SELECT c.*, d.date AS dream_date FROM dream_changes c JOIN dreams d ON d.id = c.dream_id
        WHERE c.action = ? AND c.undone = 0 AND d.state != 'undone'
        ORDER BY d.started_at DESC, d.rowid DESC, c.seq ASC LIMIT ?`, action, limit);
  }
  reflectionsWithShare(shareState, limit = 50) {
    return this.ops.all("SELECT * FROM reflections WHERE state = 'reflected' AND share_state = ? ORDER BY started_at DESC, rowid DESC LIMIT ?", shareState, limit);
  }
  dreamAsk(date) {
    return this.ops.get("SELECT * FROM dream_asks WHERE date = ?", date);
  }
  vectorOf(id) {
    try {
      const r = this.cache.get("SELECT vec FROM embeddings WHERE memory_id = ?", id);
      if (r === undefined || r.vec === null || r.vec === undefined)
        return null;
      return Array.from(decodeVector(r.vec));
    } catch {
      return null;
    }
  }
  textVector(text) {
    try {
      if (this.embed === undefined || text.trim().length === 0)
        return null;
      const v = this.embed(text);
      return v === null || !this.rankable(v.length, "textVector") ? null : Array.from(v);
    } catch {
      return null;
    }
  }
  setBand(id, band, day) {
    this.mutate("setBand", () => {
      this.requireRow(id);
      this.ops.run("UPDATE memories SET band = ?, band_day = ? WHERE id = ?", band, day, id);
    });
    this.emit("store.band", id, { band, day });
  }
  link(edge) {
    this.mutate("link", () => {
      const at = this.nowFn();
      this.ops.run(EDGE_UPSERT, edge.src, edge.dst, edge.weight, edge.day, at, at);
    });
    this.emit("store.link", edge.src, { dst: edge.dst, weight: edge.weight });
  }
  linkMany(edges) {
    this.mutate("linkMany", () => {
      const st = this.ops.prepare(EDGE_UPSERT);
      const at = this.nowFn();
      for (const e of edges)
        st.run(e.src, e.dst, e.weight, e.day, at, at);
    });
    this.emit("store.link", undefined, { count: edges.length });
  }
  sweepEdges(filter, dead) {
    const n = this.mutate("sweepEdges", () => {
      const doomed = this.ops.all(`SELECT e.* FROM edges e
            WHERE (e.weight <= ? OR e.last_day <= ?)
              AND NOT EXISTS (SELECT 1 FROM memories m
                               WHERE m.id IN (e.src, e.dst) AND m.protected = 1)`, filter.floor, filter.staleOnOrBefore).filter(dead);
      if (doomed.length === 0)
        return 0;
      const st = this.ops.prepare("DELETE FROM edges WHERE src = ? AND dst = ?");
      for (const e of doomed)
        st.run(e.src, e.dst);
      return doomed.length;
    });
    if (n > 0)
      this.emit("store.edge.swept", undefined, { count: n });
    return n;
  }
  sweepArchivedEdges(reasons, graceMs = 0) {
    if (reasons.length === 0)
      return 0;
    const marks = reasons.map(() => "?").join(", ");
    const cutoff = this.nowFn() - Math.max(0, graceMs);
    const n = this.mutate("sweepArchivedEdges", () => {
      const doomed = this.ops.all(`SELECT e.src, e.dst FROM edges e
          WHERE EXISTS (SELECT 1 FROM memories m
                         WHERE m.id IN (e.src, e.dst) AND m.archived = 1 AND m.archived_reason IN (${marks})
                           AND COALESCE(m.updated_at, 0) <= ?)
            AND NOT EXISTS (SELECT 1 FROM memories m
                             WHERE m.id IN (e.src, e.dst) AND m.protected = 1)`, ...reasons, cutoff);
      if (doomed.length === 0)
        return 0;
      const st = this.ops.prepare("DELETE FROM edges WHERE src = ? AND dst = ?");
      for (const e of doomed)
        st.run(e.src, e.dst);
      return doomed.length;
    });
    if (n > 0)
      this.emit("store.edge.swept", undefined, { count: n, archived: true });
    return n;
  }
  setProspective(entry) {
    this.mutate("setProspective", () => {
      this.requireRow(entry.memoryId);
      const at = this.nowFn();
      this.ops.run(`INSERT INTO prospective
           (memory_id, window_key, event_date, precision, state, fires, last_fired_day,
            created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT (memory_id, window_key) DO UPDATE SET
           event_date = excluded.event_date, precision = excluded.precision,
           state = excluded.state, fires = excluded.fires,
           last_fired_day = excluded.last_fired_day, updated_at = excluded.updated_at`, entry.memoryId, entry.windowKey, entry.eventDate, entry.precision, entry.state, entry.fires ?? 0, entry.lastFiredDay ?? null, at, at);
    });
    this.emit("store.prospective", entry.memoryId, {
      window: entry.windowKey,
      state: entry.state
    });
  }
  addFeelings(memoryId, inputs, opts = {}) {
    const { rows, notices, repairs } = checkFeelings(inputs);
    const ids = rows.map(() => `fel_${randomBytes(6).toString("hex")}`);
    this.mutate("addFeelings", () => {
      this.requireRow(memoryId);
      const at = this.nowFn();
      const model = modelOrNull(opts.model);
      const insert = this.ops.prepare(`INSERT INTO feelings
           (id, memory_id, whose, core, emotion, other_word, strength, beneath_id, carried_by, model,
            created_at, updated_at, source, recorded_later, valence, recorded_day)
         VALUES (?, ?, ?, ?, ?, ?, ?, NULL, ?, ?, ?, ?, ?, ?, ?, ?)`);
      const today = this.livedDay();
      const later = opts.recordedLater !== undefined && opts.recordedLater.trim().length > 0 ? opts.recordedLater.trim() : null;
      const source = opts.source ?? "session";
      rows.forEach((r, i) => {
        const own = opts.provenance?.[i];
        const first = typeof own?.createdAt === "number" && Number.isFinite(own.createdAt) ? own.createdAt : at;
        insert.run(ids[i], memoryId, r.whose, r.core, r.emotion, r.otherWord, r.strength, r.carriedBy, model, first, at, own?.source ?? source, own === undefined ? later : own.recordedLater ?? null, r.valence, typeof own?.recordedDay === "number" && Number.isFinite(own.recordedDay) ? own.recordedDay : today);
      });
      rows.forEach((r, i) => {
        if (r.beneath === null)
          return;
        let under;
        if (typeof r.beneath === "number") {
          under = ids[r.beneath];
        } else {
          const found = this.ops.get("SELECT memory_id FROM feelings WHERE id = ?", r.beneath);
          if (found === undefined || found.memory_id !== memoryId) {
            throw new StoreError("FEELING_INVALID", { index: i, reason: "beneath-not-on-this-memory" });
          }
          under = r.beneath;
        }
        this.ops.run("UPDATE feelings SET beneath_id = ? WHERE id = ?", under, ids[i]);
      });
    });
    this.emit("store.feelings", memoryId, { count: rows.length, other: notices.filter((n) => n.readAs === undefined).length });
    return { ids, notices, repairs };
  }
  addTraits(memoryId, inputs, opts = {}) {
    const { rows, repairs } = checkTraitsRepaired(inputs);
    const ids = rows.map(() => `trt_${randomBytes(6).toString("hex")}`);
    this.mutate("addTraits", () => {
      this.requireRow(memoryId);
      const at = this.nowFn();
      const model = modelOrNull(opts.model);
      const source = opts.source ?? "session";
      const insert = this.ops.prepare(`INSERT INTO traits (id, memory_id, axis, toward, strength, carried_by, source, model, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);
      rows.forEach((r, i) => {
        const own = opts.provenance?.[i];
        insert.run(ids[i], memoryId, r.axis, r.toward, r.strength, r.carriedBy, own === undefined ? source : own.source ?? null, own === undefined ? model : modelOrNull(own.model ?? undefined), own?.createdAt ?? at, at);
      });
    });
    this.emit("store.traits", memoryId, { count: rows.length });
    return { ids, repairs };
  }
  advanceClock(date) {
    const day = this.mutate("advanceClock", () => {
      const last = this.getMeta("lastActiveDate") ?? "";
      if (last !== "" && date < last) {
        if (isDay(date) && isDay(last) && daysBetween(date, last) <= 1) {
          this.emit("store.clock.held", undefined, { date, last });
          return this.livedDay();
        }
        throw new StoreError("CLOCK_BACKWARDS", { date, last });
      }
      if (date === last)
        return this.livedDay();
      const next = this.livedDay() + 1;
      this.ops.run("UPDATE meta SET value = ? WHERE key = 'livedDay'", String(next));
      this.ops.run("UPDATE meta SET value = ? WHERE key = 'lastActiveDate'", date);
      return next;
    });
    this.emit("store.clock", undefined, { livedDay: day, date });
    return day;
  }
  setMeta(key, value) {
    this.mutate("setMeta", () => {
      this.ops.run("INSERT OR REPLACE INTO meta (key, value) VALUES (?, ?)", key, value);
    });
    this.emit("store.meta", undefined, { key });
  }
  setMetaMany(entries) {
    this.mutate("setMetaMany", () => {
      for (const [key, value] of entries) {
        this.ops.run("INSERT OR REPLACE INTO meta (key, value) VALUES (?, ?)", key, value);
      }
    });
    this.emit("store.meta", undefined, { count: entries.length });
  }
  updateMeta(key, fn) {
    const out = this.mutate("updateMeta", () => {
      const row2 = this.ops.get("SELECT value FROM meta WHERE key = ?", key);
      const next = fn(row2?.value);
      if (next === null)
        this.ops.run("DELETE FROM meta WHERE key = ?", key);
      else if (next !== undefined)
        this.ops.run("INSERT OR REPLACE INTO meta (key, value) VALUES (?, ?)", key, next);
      return next;
    });
    this.emit("store.meta", undefined, { key });
    return out;
  }
  setGateRecords(rows) {
    this.assertWritable("setGateRecords");
    if (rows.length === 0)
      return;
    this.ops.transaction(() => {
      const st = this.ops.prepare(`INSERT OR REPLACE INTO gate_session
           (session_id, kind, ref, turn, tier, trains, value, last_day)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`);
      for (const r of rows) {
        st.run(r.sessionId, r.kind, r.ref, r.turn, r.tier ?? null, r.trains === undefined || r.trains === null ? null : r.trains ? 1 : 0, r.value ?? null, r.lastDay);
      }
    });
    this.emit("store.gate.records", undefined, { count: rows.length });
  }
  gateRecords(sessionId, kind) {
    return gateRecords(this, sessionId, kind);
  }
  pruneGateSessions() {
    const report = this.mutate("pruneGateSessions", () => {
      const cutoffDay = this.livedDay() - this.retentionDays;
      const doomed = this.ops.get("SELECT COUNT(*) AS n FROM gate_session WHERE last_day < ?", cutoffDay);
      this.ops.run("DELETE FROM gate_session WHERE last_day < ?", cutoffDay);
      return { pruned: doomed?.n ?? 0, cutoffDay, retentionDays: this.retentionDays };
    });
    this.emit("store.gate.pruned", undefined, {
      count: report.pruned,
      cutoffDay: report.cutoffDay
    });
    return report;
  }
  rewriteGateValues(kind, ref, contains, rewrite) {
    const changed = this.mutate("rewriteGateValues", () => {
      const rows = this.ops.all("SELECT session_id, value FROM gate_session WHERE kind = ? AND ref = ? AND value IS NOT NULL AND instr(value, ?) > 0", kind, ref, contains);
      let n = 0;
      for (const row2 of rows) {
        const next = rewrite(row2.value);
        if (next === null || next === row2.value)
          continue;
        this.ops.run("UPDATE gate_session SET value = ? WHERE session_id = ? AND kind = ? AND ref = ? AND value = ?", next, row2.session_id, kind, ref, row2.value);
        n++;
      }
      return n;
    });
    this.emit("store.gate.rewritten", undefined, { kind, count: changed });
    return changed;
  }
  appendEvent(input) {
    const seq = this.mutate("appendEvent", () => {
      this.ops.run(`INSERT OR IGNORE INTO events (at, day, name, ref, dedup_key, payload)
         VALUES (?, ?, ?, ?, ?, ?)`, this.nowFn(), input.day, input.name, input.ref ?? null, input.dedupKey ?? null, input.payload === undefined || input.payload === null ? null : JSON.stringify(withBuild(input.payload)));
      const row2 = this.ops.get("SELECT changes() AS n");
      if ((row2?.n ?? 0) === 0)
        return 0;
      return this.ops.get("SELECT last_insert_rowid() AS seq")?.seq ?? 0;
    });
    this.emit("store.event.appended", input.ref ?? undefined, {
      name: input.name,
      seq,
      deduped: seq === 0
    });
    return seq;
  }
  eventLog(filter) {
    return eventLog(this, filter);
  }
  eventCounts(filter) {
    return eventCounts(this, filter);
  }
  eventCountsAllTime() {
    return eventCountsAllTime(this);
  }
  rolledDays() {
    return rolledDays(this);
  }
  eventNames() {
    return this.ops.all("SELECT DISTINCT name FROM events ORDER BY name").map((r) => r.name);
  }
  pruneEvents(opts = {}) {
    const limit = opts.limit === undefined ? null : Math.max(0, Math.floor(opts.limit));
    const report = this.mutate("pruneEvents", () => {
      const cutoffDay = this.livedDay() - this.retentionDays;
      const window = eventWindow(this);
      const rolled = this.rollUpShortEvents(window.shortCutoffDay);
      const eligible = this.ops.get(`SELECT COUNT(*) AS n FROM events WHERE ${window.sql}`, ...window.args)?.n ?? 0;
      if (limit === null) {
        this.ops.run(`DELETE FROM events WHERE ${window.sql}`, ...window.args);
      } else {
        this.ops.run(`DELETE FROM events WHERE seq IN (
             SELECT seq FROM events WHERE ${window.sql}
             ORDER BY seq ASC LIMIT ?)`, ...window.args, limit);
      }
      const pruned = this.ops.get("SELECT changes() AS n")?.n ?? 0;
      return {
        pruned,
        eligible,
        remaining: eligible - pruned,
        limit,
        cutoffDay,
        retentionDays: this.retentionDays,
        shortCutoffDay: window.shortCutoffDay,
        shortRetentionDays: window.shortRetentionDays,
        rolled
      };
    });
    this.emit("store.events.pruned", undefined, {
      count: report.pruned,
      eligible: report.eligible,
      remaining: report.remaining,
      limit: report.limit,
      cutoffDay: report.cutoffDay,
      retentionDays: report.retentionDays,
      shortCutoffDay: report.shortCutoffDay,
      rolled: report.rolled
    });
    return report;
  }
  rollUpShortEvents(shortCutoffDay) {
    if (SHORT_RETENTION_NAMES.length === 0)
      return 0;
    const marks = SHORT_RETENTION_NAMES.map(() => "?").join(", ");
    const days = this.ops.all(`SELECT DISTINCT day FROM events
        WHERE name IN (${marks}) AND dedup_key IS NULL AND day < ?
          AND NOT EXISTS (SELECT 1 FROM events r WHERE r.dedup_key = '${EVENTS_ROLLED_EVENT}.' || events.day)
        ORDER BY day`, ...SHORT_RETENTION_NAMES, shortCutoffDay);
    let written = 0;
    const denied = days.length === 0 ? new Set : new Set(this.deniedIds());
    for (const { day } of days) {
      const rows = this.ops.all(`SELECT name, day, at, ref, payload FROM events WHERE day = ? AND dedup_key IS NULL AND name IN (${marks}) ORDER BY seq`, day, ...SHORT_RETENTION_NAMES);
      const lookups = this.ops.all("SELECT name, day, at, payload FROM events WHERE day = ? AND name = 'mcp.recall' ORDER BY seq", day);
      this.ops.run(`INSERT OR IGNORE INTO events (at, day, name, ref, dedup_key, payload) VALUES (?, ?, ?, NULL, ?, ?)`, this.nowFn(), day, EVENTS_ROLLED_EVENT, `${EVENTS_ROLLED_EVENT}.${String(day)}`, JSON.stringify(withBuild({ ...summarizeDay(day, rows, lookups, denied) })));
      written += this.ops.get("SELECT changes() AS n")?.n ?? 0;
    }
    return written;
  }
  eventLogCensus() {
    return eventLogCensus(this);
  }
  livedDayStartAt(day) {
    return livedDayStartAt(this, day);
  }
  growthCounts(sinceAt) {
    return growthCounts(this, sinceAt);
  }
  edgeGrowth(sinceAt) {
    return edgeGrowth(this, sinceAt);
  }
  eventLogBytes() {
    return eventLogBytes(this);
  }
  reachCensus() {
    return reachCensus(this);
  }
  memoryFlow(sinceDay, sinceAt) {
    return memoryFlow(this, sinceDay, sinceAt);
  }
  setRanking(rows) {
    this.assertWritable("setRanking");
    if (rows.length === 0)
      return;
    this.cache.transaction(() => {
      const st = this.cache.prepare("INSERT OR REPLACE INTO ranking (memory_id, strength, band, day) VALUES (?, ?, ?, ?)");
      for (const r of rows)
        st.run(r.id, r.strength, r.band, r.day);
    });
    this.emit("store.ranking", undefined, { count: rows.length });
  }
  cacheNote(key) {
    try {
      return this.cache.get("SELECT value FROM cache_meta WHERE key = ?", `note:${key}`)?.value ?? null;
    } catch {
      return null;
    }
  }
  setCacheNote(key, value) {
    this.assertWritable("setCacheNote");
    this.cache.run("INSERT OR REPLACE INTO cache_meta (key, value) VALUES (?, ?)", `note:${key}`, value);
  }
  dropRanking(ids) {
    this.assertWritable("dropRanking");
    if (ids.length === 0)
      return;
    this.cache.transaction(() => {
      const st = this.cache.prepare("DELETE FROM ranking WHERE memory_id = ?");
      for (const id of ids)
        st.run(id);
    });
  }
  turnDownDue(day) {
    return this.ops.all("SELECT id FROM memories WHERE archived = 0 AND (next_change_day IS NULL OR next_change_day <= ?) ORDER BY id", day).map((r) => r.id);
  }
  setNextChangeDays(rows) {
    this.assertWritable("setNextChangeDays");
    if (rows.length === 0)
      return;
    this.ops.transaction(() => {
      const st = this.ops.prepare("UPDATE memories SET next_change_day = ? WHERE id = ?");
      for (const r of rows)
        st.run(r.day, r.id);
    });
  }
  bornOn(day) {
    return this.ops.all("SELECT kind, COUNT(*) AS n FROM memories WHERE birth_day = ? AND type != 'episode' GROUP BY kind", day);
  }
  belowReachCount() {
    return belowReachCount(this);
  }
  claimsEra() {
    return claimsEra(this);
  }
  clearNextChangeDays() {
    this.assertWritable("clearNextChangeDays");
    this.ops.run("UPDATE memories SET next_change_day = NULL WHERE next_change_day IS NOT NULL");
  }
  ranking(id) {
    const row2 = this.cache.get("SELECT * FROM ranking WHERE memory_id = ?", id);
    return row2 === undefined ? undefined : { id: row2.memory_id, strength: row2.strength, band: row2.band, day: row2.day };
  }
  rankingAll() {
    return rankingAll(this);
  }
  pruneSupersededVersions() {
    const report = this.mutate("pruneSupersededVersions", () => {
      const cutoffDay = this.livedDay() - this.retentionDays;
      const pageRows = `SELECT id FROM memories WHERE type = 'schema' AND kind = 'self'
         AND json_valid(meta) AND json_extract(meta, '$.role') = 'page'`;
      const doomed = this.ops.get(`SELECT COUNT(*) AS n FROM versions WHERE version_day < ? AND memory_id NOT IN (${pageRows})`, cutoffDay)?.n ?? 0;
      const kept = this.ops.get(`SELECT COUNT(*) AS n FROM versions WHERE version_day < ? AND memory_id IN (${pageRows})`, cutoffDay)?.n ?? 0;
      this.ops.run(`DELETE FROM versions WHERE version_day < ? AND memory_id NOT IN (${pageRows})`, cutoffDay);
      return { pruned: doomed, kept, cutoffDay, retentionDays: this.retentionDays };
    });
    this.emit("store.versions.pruned", undefined, {
      count: report.pruned,
      kept: report.kept ?? 0,
      cutoffDay: report.cutoffDay,
      retentionDays: report.retentionDays
    });
    return report;
  }
  removalStep(fn) {
    if (this.undone !== null)
      return this.mutate("appendRemovalRecord", fn);
    const undone = this.undone = [];
    let out;
    try {
      out = this.mutate("appendRemovalRecord", fn);
    } finally {
      this.undone = null;
    }
    for (const id of undone)
      this.reindexUndone(id);
    return out;
  }
  undone = null;
  appendRemovalRecord(note, opts = {}) {
    const seq = this.mutate("appendRemovalRecord", () => {
      if (opts.unless?.() === true)
        return 0;
      this.ops.run("INSERT INTO removal_record (memory_id, stage, at, actor, reason) VALUES (?, ?, ?, ?, ?)", note.memoryId, note.stage, opts.at ?? this.nowFn(), note.actor, note.reason ?? null);
      const row2 = this.ops.get("SELECT last_insert_rowid() AS seq");
      return row2?.seq ?? 0;
    });
    if (seq === 0)
      return 0;
    this.emit("store.removal.recorded", note.memoryId, { stage: note.stage, seq });
    if (note.stage === "released") {
      if (this.undone === null)
        this.reindexUndone(note.memoryId);
      else
        this.undone.push(note.memoryId);
    }
    return seq;
  }
  reindexUndone(id) {
    try {
      this.cache.transaction(() => {
        const row2 = this.row(id);
        if (row2 === undefined || row2.archived === 1 || row2.superseded_by !== null || this.isDenied(id))
          return;
        indexDoc(this.cache, id, indexTextOf(row2.title, row2.body));
      });
    } catch (err) {
      this.deferIndex(id, errorCode(err));
      this.emit("store.removal.reindex.failed", id, {});
    }
  }
  noteRows(erasing = "") {
    const words = indexTerms(erasing);
    return this.mutate("noteRows", () => {
      const whole = this.getMeta(ERASING_META_KEY) !== undefined;
      this.setMeta(ERASING_META_KEY, this.owedNow());
      return { whole, rows: this.rowsAsIndexed(), words };
    });
  }
  owedNow() {
    return `${String(this.nowFn())}.${randomBytes(8).toString("hex")}`;
  }
  indexPaid(was) {
    try {
      this.updateMeta(ERASING_META_KEY, (now) => now === was ? null : undefined);
    } catch {
      this.emit("cache.erased.note", undefined, {});
    }
  }
  reindexSince(mark) {
    this.assertWritable("reindexSince");
    const owed = this.getMeta(ERASING_META_KEY);
    const terms = this.cache.get("SELECT value FROM cache_meta WHERE key = ?", TERMS_META_KEY)?.value;
    if (mark.whole || cacheAhead(this.cache) !== null || terms !== STEMMER_VERSION || !vectorsFollowWords(this.cache))
      return this.reindexAll(owed);
    try {
      return this.reindexChanged(mark, owed);
    } catch (err) {
      if (isLocked(err))
        throw err;
      return this.reindexAll(owed);
    }
  }
  reindexAll(owed) {
    const report = this.cache.transaction(() => this.rebuildCache());
    this.indexPaid(owed);
    return { rebuilt: true, removed: report.skippedDenied, reindexed: report.indexed };
  }
  reindexChanged(mark, owed) {
    const now = this.rowsAsIndexed();
    const denied = new Set(this.deniedIds());
    const changed = new Set(this.pendingIndexIds());
    for (const [id, was] of mark.rows)
      if (now.get(id) !== was)
        changed.add(id);
    for (const id of now.keys())
      if (!mark.rows.has(id))
        changed.add(id);
    for (const id of this.leftInIndex(denied, changed, mark.words))
      changed.add(id);
    let reindexed = 0;
    let removed = 0;
    this.cache.transaction(() => {
      const still = new Set(this.deniedIds());
      removed = still.size;
      for (const id of still)
        forgetDoc(this.cache, id);
      this.cache.run("DELETE FROM cache_meta WHERE key LIKE 'note:%'");
      for (const id of changed) {
        if (still.has(id))
          continue;
        forgetDoc(this.cache, id);
        const row2 = this.row(id);
        if (row2 === undefined || row2.archived === 1 || row2.superseded_by !== null)
          continue;
        const text = indexTextOf(row2.title, row2.body);
        const vec = this.embed && !noVector(row2.type, parseMeta(row2.meta, id)["role"]) ? this.embed(text) : null;
        indexDoc(this.cache, id, text, vec ?? undefined);
        reindexed += 1;
      }
    });
    this.indexPaid(owed);
    this.emit("cache.erased", undefined, { removed, reindexed });
    return { rebuilt: false, removed, reindexed };
  }
  leftInIndex(denied, changed, said) {
    const left = new Set;
    const live = new Set;
    const lens = new Map(this.cache.all("SELECT memory_id AS id, len FROM doc_lens").map((r) => [r.id, r.len]));
    this.eachLiveRow((id, terms) => {
      live.add(id);
      if ((lens.get(id) ?? 0) !== terms.length)
        left.add(id);
    });
    for (const r of this.cache.all("SELECT memory_id AS id FROM doc_lens UNION SELECT memory_id FROM doc_tokens UNION SELECT memory_id FROM embeddings UNION SELECT memory_id FROM ranking")) {
      if (!live.has(r.id))
        left.add(r.id);
    }
    const words = new Set(said);
    for (const id of [...denied, ...changed, ...left]) {
      for (const r of this.cache.all("SELECT token FROM doc_tokens WHERE memory_id = ?", id))
        words.add(r.token);
    }
    const indexed = new Map;
    for (const word of words) {
      for (const r of this.cache.all("SELECT memory_id AS id FROM doc_tokens WHERE token = ?", word)) {
        const has2 = indexed.get(r.id);
        if (has2 === undefined)
          indexed.set(r.id, [word]);
        else
          has2.push(word);
      }
    }
    this.eachLiveRow((id, terms) => {
      const has2 = indexed.get(id);
      if (has2 === undefined || left.has(id))
        return;
      const says = new Set(terms);
      if (has2.some((word) => !says.has(word)))
        left.add(id);
    });
    return left;
  }
  saidOutOfIndex() {
    const erased = new Set(this.deniedIds().filter((id) => this.holdState(id) === null));
    const held = new Set(this.holds().map((h) => h.id));
    const said = new Set;
    for (const { id } of this.ops.all("SELECT id FROM memories WHERE body <> ''")) {
      if (erased.has(id))
        continue;
      const row2 = this.row(id);
      if (row2 === undefined || row2.archived === 0 && row2.superseded_by === null && !held.has(id))
        continue;
      for (const term of indexTerms(indexTextOf(row2.title, row2.body)))
        said.add(term);
    }
    return said;
  }
  eachLiveRow(each) {
    for (let after = "";; ) {
      const rows = this.ops.all("SELECT id, title, body FROM memories WHERE id > ? AND archived = 0 AND superseded_by IS NULL ORDER BY id LIMIT 400", after);
      for (const row2 of rows)
        each(row2.id, indexTerms(indexTextOf(row2.title, row2.body)));
      if (rows.length < 400)
        return;
      after = rows.at(-1).id;
    }
  }
  rowsAsIndexed() {
    return new Map(this.ops.all("SELECT id, content_hash || '|' || archived || '|' || COALESCE(superseded_by, '') || '|' || length(body) || '|' || COALESCE(title, '') AS was FROM memories").map((r) => [r.id, r.was]));
  }
  rebuildCache(opts = {}) {
    this.assertWritable("rebuildCache");
    const keepVectors = opts.keepVectors === true;
    const heldVectors = keepVectors ? new Set(this.cache.all("SELECT memory_id FROM embeddings").map((r) => r.memory_id)) : new Set;
    const droppingVectors = keepVectors ? 0 : embeddingCount(this.cache);
    const endingHold = keepVectors ? null : heldEmbedder(this.cache);
    resetCache(this.cache, { keepEmbeddings: keepVectors });
    const denied = new Set(this.deniedIds());
    const rows = this.ops.all("SELECT * FROM memories ORDER BY id");
    let indexed = 0;
    let skippedDenied = 0;
    let skippedArchived = 0;
    let unrecomputed = 0;
    for (const row2 of rows) {
      if (denied.has(row2.id)) {
        skippedDenied += 1;
        this.emit("cache.rebuild.denied", row2.id, {});
        continue;
      }
      if (row2.archived === 1 || row2.superseded_by !== null) {
        skippedArchived += 1;
        continue;
      }
      const text = indexTextOf(row2.title, row2.body);
      const held = keepVectors && heldVectors.has(row2.id);
      const vec = held ? null : this.embed ? this.embed(text) : null;
      if (vec !== null) {
        if (indexDoc(this.cache, row2.id, text, vec) !== null)
          unrecomputed += 1;
      } else {
        indexDoc(this.cache, row2.id, text);
        if (!held)
          unrecomputed += 1;
      }
      indexed += 1;
    }
    if (!keepVectors)
      markVectorsFollowWords(this.cache);
    let droppedVectors = 0;
    let keptVectors = 0;
    if (keepVectors && heldVectors.size > 0) {
      const canonical = new Set(rows.map((r) => r.id));
      const del = this.cache.prepare("DELETE FROM embeddings WHERE memory_id = ?");
      this.cache.transaction(() => {
        for (const id of heldVectors) {
          if (!canonical.has(id) || denied.has(id)) {
            del.run(id);
            droppedVectors += 1;
          } else
            keptVectors += 1;
        }
      });
    }
    const declared = unrecomputed === 0 && (this.embed !== undefined || keepVectors) ? [] : [
      {
        what: "embeddings",
        owner: "encode/ (the embedder)",
        repair: "Store.open({ embed }) then rebuildCache()"
      }
    ];
    const report = {
      indexed,
      skippedDenied,
      skippedArchived,
      unrecomputed,
      declared,
      keptVectors,
      droppedVectors
    };
    this.emit("cache.rebuild", undefined, {
      indexed,
      skippedDenied,
      skippedArchived,
      unrecomputed,
      keptVectors,
      droppedVectors,
      declaredKinds: declared.map((d) => d.what).join(",") || "none"
    });
    if (droppingVectors > 0 || endingHold !== null) {
      try {
        this.appendEvent({
          name: EMBEDDER_RECONCILED_EVENT,
          day: this.livedDay(),
          payload: { kind: "dropped", by: "rebuildCache", dropped: droppingVectors, releasedHold: endingHold }
        });
      } catch {}
    }
    return report;
  }
  pruneDeadIndex() {
    this.assertWritable("pruneDeadIndex");
    const live = new Set(this.list({ archived: false }));
    const indexed = this.cache.all("SELECT DISTINCT memory_id FROM doc_tokens").map((r) => r.memory_id);
    let removed = 0;
    for (const id of indexed) {
      if (live.has(id))
        continue;
      deindexDoc(this.cache, id);
      removed += 1;
    }
    if (removed > 0)
      this.emit("cache.prune.dead", undefined, { removed });
    return removed;
  }
  embedOne(id) {
    this.assertWritable("embedOne");
    if (this.isDenied(id))
      return { found: false, vector: false };
    const row2 = this.row(id);
    if (row2 === undefined)
      return { found: false, vector: false };
    let doc;
    try {
      doc = this.readProse(id);
    } catch {
      return { found: false, vector: false };
    }
    const vec = this.embed && !noVector(doc.type, doc.meta["role"]) ? this.embed(indexText(doc)) : null;
    if (vec === null)
      return { found: true, vector: false };
    const refused = setEmbedding(this.cache, id, vec);
    if (refused !== null) {
      this.emit("cache.vector.refused", id, { site: "embedOne", reason: refused });
      return { found: true, vector: false, refused };
    }
    return { found: true, vector: true };
  }
  missingVectors(limit = 64) {
    return this.unembeddedIds(limit, false);
  }
  skippedVectorIds() {
    return this.unembeddedIds(Number.MAX_SAFE_INTEGER, true);
  }
  unembeddedIds(limit, skipped) {
    const embedded = new Set(this.cache.all("SELECT memory_id FROM embeddings").map((r) => r.memory_id));
    const denied = new Set(this.deniedIds());
    const failures = this.metaWithPrefix(EMBED_FAILED_PREFIX);
    const givenUp = (id) => Number(failures.get(`${EMBED_FAILED_PREFIX}${id}`) ?? "0") >= EMBED_SKIP_AFTER;
    const rows = this.ops.all(`SELECT id, type, meta FROM memories
        WHERE archived = 0 AND superseded_by IS NULL
        ORDER BY CASE WHEN source IN ('authored', 'episode') OR type = 'episode' THEN 0 ELSE 1 END,
                 birth_day ASC, id ASC`);
    const out = [];
    for (const r of rows) {
      if (embedded.has(r.id) || denied.has(r.id))
        continue;
      if (notForEmbedding(r))
        continue;
      if (givenUp(r.id) !== skipped)
        continue;
      out.push(r.id);
      if (out.length >= limit)
        break;
    }
    return out;
  }
  unembeddedCount() {
    return this.missingVectors(Number.MAX_SAFE_INTEGER).length;
  }
  buildLog() {
    const pattern = `${BUILD_LOG_PREFIX.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
    return parseBuildLog(this.ops.all(`SELECT key, value FROM meta WHERE key LIKE ? ESCAPE '\\' ORDER BY rowid`, pattern));
  }
  metaWithPrefix(prefix) {
    const pattern = `${prefix.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
    const rows = this.ops.all(`SELECT key, value FROM meta WHERE key LIKE ? ESCAPE '\\'`, pattern);
    return new Map(rows.map((r) => [r.key, r.value]));
  }
  embeddingCount() {
    return embeddingCount(this.cache);
  }
  has(id) {
    return this.row(id) !== undefined;
  }
  row(id) {
    return row(this, id);
  }
  read(id) {
    return read(this, id);
  }
  readProse(id) {
    return this.read(id).doc;
  }
  physicsOf(id) {
    return rowToPhysics(this.requireRow(id));
  }
  resolve(id) {
    return resolve(this, id);
  }
  changeMark() {
    try {
      const r = this.ops.get("SELECT (SELECT data_version FROM pragma_data_version) AS v, total_changes() AS n");
      return r === undefined ? null : `${String(r.v)}:${String(r.n)}`;
    } catch {
      return null;
    }
  }
  bornSchemaIds() {
    return bornSchemaIds(this);
  }
  schemaIds() {
    return schemaIds(this);
  }
  list(filter = {}) {
    return list(this, filter);
  }
  copiesOf(refs) {
    return copiesOf(this, refs);
  }
  workCandidates(scope, limit) {
    return workCandidates(this, scope, limit);
  }
  folderCoUse(sinceDay) {
    return folderCoUse(this, sinceDay);
  }
  craftCandidates(limit, sinceDay = 0) {
    return craftCandidates(this, limit, sinceDay);
  }
  standingSkills() {
    return standingSkills(this);
  }
  planCandidates(input) {
    return planCandidates(this, input);
  }
  countMemories(filter = {}) {
    if (filter.notSource !== undefined)
      return this.ops.get(...notSourceCountSql(filter))?.n ?? 0;
    const { clause, args } = memoryWhere(filter);
    const sql = `SELECT COUNT(*) AS n FROM memories ${clause}`;
    return this.ops.get(sql, ...args)?.n ?? 0;
  }
  datedMemories(from, to, opts) {
    return datedMemories(this, from, to, opts);
  }
  datedAhead(at, limit, skip) {
    return datedAhead(this, at, limit, skip);
  }
  occurrenceMoves(reminder) {
    return occurrenceMoves(this, reminder);
  }
  earlierHandoffs(of) {
    return earlierHandoffs(this, of);
  }
  recurringMemories(opts) {
    return recurringMemories(this, opts);
  }
  feelingsFor(memoryId) {
    return this.ops.all("SELECT * FROM feelings WHERE memory_id = ? ORDER BY created_at, rowid", memoryId);
  }
  feelingsSince(sinceMs) {
    return this.ops.all(`SELECT f.* FROM feelings f JOIN memories m ON m.id = f.memory_id
        WHERE f.created_at >= ? AND m.archived = 0 AND m.superseded_by IS NULL${this.notMergedAway("m")}${this.notCarriedOn("f", "m")}
        ORDER BY f.created_at DESC, f.rowid DESC`, sinceMs);
  }
  feelingsLive() {
    return this.ops.all(`SELECT f.*, m.birth_day AS birth_day FROM feelings f JOIN memories m ON m.id = f.memory_id
        WHERE m.archived = 0 AND m.superseded_by IS NULL${this.notMergedAway("m")}${this.notCarriedOn("f", "m")}
        ORDER BY f.created_at, f.rowid`);
  }
  notMergedAway(m) {
    if (!this.hasTable("contradictions"))
      return "";
    return ` AND ${m}.id NOT IN (SELECT over FROM contradictions WHERE state = 'settled' AND source = 'dream-merge' AND over IS NOT NULL)`;
  }
  notCarriedOn(f, m) {
    if (!this.hasTable("contradictions"))
      return "";
    return ` AND NOT EXISTS (SELECT 1 FROM contradictions c CROSS JOIN memories h CROSS JOIN feelings g
        WHERE (c.a = ${m}.id OR c.b = ${m}.id) AND c.over = ${m}.id AND +c.state = 'settled' AND c.how = 'changed'
          AND h.id = c.holds AND h.archived = 0 AND h.superseded_by IS NULL
          AND g.memory_id = h.id AND +g.whose = ${f}.whose AND +g.emotion = ${f}.emotion AND +g.created_at = ${f}.created_at)`;
  }
  feelingsOn(ids) {
    return feelingsOn(this, ids);
  }
  emotionCensus(opts) {
    return emotionCensus(this, opts);
  }
  feelingCounts(opts) {
    return feelingCounts(this, opts);
  }
  hasTable(name) {
    if (this.tablesSeen.has(name))
      return true;
    const found = this.ops.get("SELECT COUNT(*) AS n FROM sqlite_master WHERE type = 'table' AND name = ?", name);
    if ((found?.n ?? 0) > 0) {
      this.tablesSeen.add(name);
      return true;
    }
    return false;
  }
  hasColumn(table, column) {
    try {
      return this.ops.all(`PRAGMA table_info(${table.replace(/[^A-Za-z0-9_]/g, "")})`).some((c) => c.name === column);
    } catch {
      return false;
    }
  }
  subjectFinder = null;
  findSubjectsWith(finder) {
    this.subjectFinder = finder;
  }
  relinkSubjects(id, title, body, via = "write") {
    const finder = this.subjectFinder;
    if (finder === null)
      return;
    try {
      if (!this.hasTable("memory_subjects"))
        return;
      const want = new Set(finder(title === null || title.length === 0 ? body : `${title}
${body}`).filter((s) => s !== id));
      const have = this.ops.all("SELECT subject_id FROM memory_subjects WHERE memory_id = ? AND via != 'named'", id).map((r) => r.subject_id);
      for (const s of have) {
        if (!want.has(s))
          this.ops.run("DELETE FROM memory_subjects WHERE memory_id = ? AND subject_id = ?", id, s);
      }
      const at = this.nowFn();
      for (const s of [...want].sort()) {
        this.ops.run("INSERT OR IGNORE INTO memory_subjects (memory_id, subject_id, via, created_at) VALUES (?, ?, ?, ?)", id, s, via, at);
      }
    } catch (err) {
      this.emit("store.subjects.failed", id, { code: err instanceof StoreError ? err.code : "UNKNOWN" });
    }
  }
  linkSubjects(links, via) {
    return this.mutate("linkSubjects", () => {
      if (!this.hasTable("memory_subjects"))
        return 0;
      const insert = this.ops.prepare(via === "named" ? "INSERT INTO memory_subjects (memory_id, subject_id, via, created_at) VALUES (?, ?, ?, ?) ON CONFLICT(memory_id, subject_id) DO UPDATE SET via = 'named' WHERE via != 'named'" : "INSERT OR IGNORE INTO memory_subjects (memory_id, subject_id, via, created_at) VALUES (?, ?, ?, ?)");
      const at = this.nowFn();
      let added = 0;
      for (const l of links) {
        if (l.memoryId === l.subjectId)
          continue;
        insert.run(l.memoryId, l.subjectId, via, at);
        added += (this.ops.get("SELECT changes() AS n")?.n ?? 0) > 0 ? 1 : 0;
      }
      return added;
    });
  }
  subjectsOf(memoryId) {
    if (!this.hasTable("memory_subjects"))
      return [];
    return this.ops.all("SELECT subject_id FROM memory_subjects WHERE memory_id = ? ORDER BY subject_id", memoryId).map((r) => r.subject_id);
  }
  subjectLinksOf(memoryId) {
    return subjectLinksOf(this, memoryId);
  }
  memoriesNaming(subjectId, opts) {
    return memoriesNaming(this, subjectId, opts);
  }
  memoriesNamingAs(subjectId) {
    return memoriesNamingAs(this, subjectId);
  }
  peopleUse(sinceDay) {
    return peopleUse(this, sinceDay);
  }
  tagMemory(memoryId, tags, via) {
    return this.mutate("tagMemory", () => tagMemory(this, memoryId, tags, via, this.nowFn()));
  }
  untagMemory(memoryId, tags) {
    return this.mutate("untagMemory", () => untagMemory(this, memoryId, tags));
  }
  tagsOf(memoryId) {
    return tagsOf(this, memoryId);
  }
  memoriesTagged(tag, opts) {
    return memoriesTagged(this, tag, opts);
  }
  tagCounts(opts) {
    return tagCounts(this, opts);
  }
  tagNeighbours(tags, opts) {
    return tagNeighbours(this, tags, opts);
  }
  recordTagMerge(alias, tag, via) {
    return this.mutate("recordTagMerge", () => recordTagMerge(this, alias, tag, via, this.nowFn()));
  }
  undoTagMerge(alias) {
    return this.mutate("undoTagMerge", () => undoTagMerge(this, alias));
  }
  tagMerges() {
    return tagMerges(this);
  }
  cardLinks() {
    return cardLinks(this);
  }
  tagUses() {
    return tagUses(this);
  }
  tagInUse(tag) {
    return tagInUse(this, tag);
  }
  untaggedMemories(limit) {
    return untaggedMemories(this, limit);
  }
  unkindedCards(limit, titles, closed) {
    return unkindedCards(this, limit, titles, closed);
  }
  topicCards() {
    return topicCards(this);
  }
  revisionsOf(id) {
    return revisionsOf(this, id);
  }
  tagsWrittenVia(via, sinceAt) {
    return tagsWrittenVia(this, via, sinceAt);
  }
  setSubjectKind(id, kind) {
    if (kind !== null && !SUBJECT_KINDS.includes(kind)) {
      throw new StoreError("SUBJECT_KIND_INVALID", { id });
    }
    this.mutate("setSubjectKind", () => {
      this.requireRow(id);
      this.ops.run("UPDATE memories SET subject_kind = ?, updated_at = ? WHERE id = ?", kind, this.nowFn(), id);
    });
  }
  subjectsOfKind(kind, opts) {
    return subjectsOfKind(this, kind, opts);
  }
  selfSubject() {
    return subjectsOfKind(this, "self")[0] ?? null;
  }
  ensureSelfSubject() {
    const out = this.mutate("ensureSelfSubject", () => {
      const found = this.ops.get(`SELECT id, archived FROM memories
          WHERE subject_kind = 'self' AND body != '' AND superseded_by IS NULL
          ORDER BY archived, id LIMIT 1`);
      if (found !== undefined && found.archived === 0)
        return { id: found.id, doc: null, minted: false };
      if (found !== undefined) {
        this.ops.run("UPDATE memories SET archived = 0, archived_reason = NULL, protected = 1, updated_at = ? WHERE id = ?", this.nowFn(), found.id);
        return { id: found.id, doc: this.docOf(this.requireRow(found.id)), minted: false };
      }
      const doc = this.insertOne({
        type: "schema",
        kind: "fact",
        title: "Me",
        body: "Me: the subject my beliefs about myself, and about us, belong to.",
        meta: { role: "entity", name: "", aliases: [] },
        subjectKind: "self",
        physics: { protected: true }
      });
      return { id: doc.id, doc, minted: true };
    });
    if (out.doc !== null) {
      this.indexOne(out.doc);
      if (out.minted)
        this.emit("store.put", out.id, { type: "schema", kind: "fact", hash: hashText(out.doc.body) });
      else
        this.emit("store.self-subject.revived", out.id);
    }
    return out.id;
  }
  setBeliefFields(id, fields) {
    if (fields.birthRoute !== undefined && fields.birthRoute !== null && !BIRTH_ROUTES.includes(fields.birthRoute)) {
      throw new StoreError("BIRTH_ROUTE_INVALID", { id });
    }
    this.mutate("setBeliefFields", () => {
      const row2 = this.requireRow(id);
      if (fields.birthRoute !== undefined && row2.birth_route !== null && row2.birth_route !== undefined && fields.birthRoute !== row2.birth_route) {
        throw new StoreError("BIRTH_ROUTE_FIXED", { id });
      }
      const at = this.nowFn();
      if (fields.birthRoute !== undefined)
        this.ops.run("UPDATE memories SET birth_route = ?, updated_at = ? WHERE id = ?", fields.birthRoute, at, id);
      if (fields.confidence !== undefined)
        this.ops.run("UPDATE memories SET confidence = ?, updated_at = ? WHERE id = ?", fields.confidence, at, id);
    });
  }
  fileSupport(input) {
    return this.mutate("fileSupport", () => {
      const filed = fileSupport(this, { ...input, weight: 0 }, this.nowFn());
      if (filed)
        recountSupport(this, input.beliefId);
      return filed;
    });
  }
  unfileSupport(beliefId, memoryId) {
    return this.mutate("unfileSupport", () => {
      const gone = unfileSupport(this, beliefId, memoryId);
      if (gone)
        recountSupport(this, beliefId);
      return gone;
    });
  }
  supportOf(beliefId) {
    return supportOf(this, beliefId);
  }
  supportGivenBy(memoryId) {
    return supportGivenBy(this, memoryId);
  }
  setFolderProject(folder, projectId, via) {
    this.mutate("setFolderProject", () => {
      this.requireRow(projectId);
      setFolderProject(this, folder, projectId, via, this.nowFn());
    });
  }
  clearFolderProject(folder) {
    return this.mutate("clearFolderProject", () => clearFolderProject(this, folder));
  }
  projectOfFolder(folder) {
    return projectOfFolder(this, folder);
  }
  folderProjects() {
    return folderProjects(this);
  }
  foldersOfProject(projectId) {
    return foldersOfProject(this, projectId);
  }
  recordRecallTurn(input) {
    this.mutate("recordRecallTurn", () => recordRecallTurn(this, input, this.nowFn()));
  }
  recallTurns(opts) {
    return recallTurns(this, opts);
  }
  pruneRecallTurns() {
    return this.mutate("pruneRecallTurns", () => {
      if (this.ops.get("SELECT COUNT(*) AS n FROM sqlite_master WHERE type = 'table' AND name = 'recall_turns'")?.n !== 1)
        return 0;
      this.ops.run("DELETE FROM recall_turns WHERE day < ?", eventWindow(this).shortCutoffDay);
      return this.ops.get("SELECT changes() AS n")?.n ?? 0;
    });
  }
  cueEdgesFor(tokens) {
    return cueEdgesFor(this, tokens);
  }
  cueEdgesOf(memoryId) {
    return cueEdgesOf(this, memoryId);
  }
  writeCueEdges(rows) {
    return this.mutate("writeCueEdges", () => writeCueEdges(this, rows, this.nowFn()));
  }
  sweepCueEdges(opts, dead) {
    const asked = [...new Set(opts.terms === "all" ? cueTokens(this) : opts.terms ?? [])].filter((t) => t.length > 0);
    const held = asked.length === 0 ? new Map : docFrequency(this.cache, asked);
    let unheld = asked.filter((t) => !((held.get(t) ?? 0) > 0));
    if (opts.terms === "all" && unheld.length > 0) {
      const said = this.saidOutOfIndex();
      unheld = unheld.filter((t) => !said.has(t));
    }
    return this.mutate("sweepCueEdges", () => sweepCueEdges(this, { staleOnOrBefore: opts.staleOnOrBefore, denied: this.deniedIds(), unheld }, dead));
  }
  dropGateRecords(kind, drop, sessionId) {
    const n = this.mutate("dropGateRecords", () => {
      const rows = this.ops.all(`SELECT session_id, ref, turn, value FROM gate_session WHERE kind = ?${sessionId === undefined ? "" : " AND session_id = ?"}`, kind, ...sessionId === undefined ? [] : [sessionId]);
      const st = this.ops.prepare("DELETE FROM gate_session WHERE session_id = ? AND kind = ? AND ref = ?");
      let gone = 0;
      for (const r of rows) {
        if (!drop(r))
          continue;
        st.run(r.session_id, kind, r.ref);
        gone += 1;
      }
      return gone;
    });
    if (n > 0)
      this.emit("store.gate.dropped", undefined, { kind, count: n });
    return n;
  }
  subjectsLinkedVia(via) {
    return subjectsLinkedVia(this, via);
  }
  recallRows() {
    return recallRows(this);
  }
  memoryTexts() {
    return this.ops.all("SELECT id, title, body FROM memories WHERE type = 'memory' AND body != '' AND (source IS NULL OR source != 'told') ORDER BY id");
  }
  memoryTextsForCards() {
    const pairs = this.hasTable("contradictions") ? " OR EXISTS (SELECT 1 FROM contradictions c WHERE c.holds = m.id)" : "";
    return this.ops.all(`SELECT id, title, body, source, origin_ref, about, archived, created_at, birth_day, origin_session, origin_scope, learned_on, MAX(COALESCE(created_at, 0), COALESCE(updated_at, 0)) AS at,
              (meta LIKE '%"updates"%'${pairs}) AS later
         FROM memories m WHERE type = 'memory' AND body != '' AND (source IS NULL OR source != 'told') ORDER BY id`);
  }
  sessionBefore(at, session, scope) {
    return sessionBefore(this, at, session, scope);
  }
  memoryTextsSince(at) {
    return this.ops.all("SELECT id, title, body, source, origin_ref, created_at, origin_session, origin_scope, learned_on FROM memories WHERE type = 'memory' AND body != '' AND (source IS NULL OR source != 'told') AND (created_at > ? OR updated_at > ?) ORDER BY id", at, at);
  }
  liveMemoryTexts() {
    return this.ops.all(`SELECT id, title, body, birth_day AS day, kind FROM memories WHERE type = 'memory' AND archived = 0 AND body != '' AND (source IS NULL OR source != 'told') AND ${NOT_CARD_FACT} ORDER BY id`);
  }
  cardTombstoneLinks() {
    return cardTombstoneLinks(this);
  }
  subjectLinkCount() {
    return subjectLinkCount(this);
  }
  writeFieldShare(since) {
    return writeFieldShare(this, since);
  }
  tablesSeen = new Set;
  traitReads(rows) {
    return rows.map((r) => {
      return {
        id: r.id,
        memory_id: r.memory_id,
        axis: r.axis,
        toward: r.toward,
        strength: r.strength,
        carried_by: r.carried_by,
        source: r.source,
        model: r.model,
        created_at: r.created_at,
        updated_at: r.updated_at
      };
    });
  }
  traitsFor(memoryId) {
    return traitsFor(this, memoryId);
  }
  traitsOn(ids) {
    return traitsOn(this, ids);
  }
  traitsAll(opts) {
    return traitsAll(this, opts);
  }
  traitCensus(opts) {
    return traitCensus(this, opts);
  }
  versions(id) {
    return this.ops.all("SELECT * FROM versions WHERE memory_id = ? ORDER BY seq", id);
  }
  readVersion(id, seq) {
    return readVersion(this, id, seq);
  }
  faultedIds() {
    return this.ops.all("SELECT id FROM memories WHERE body = '' AND content_hash <> '' ORDER BY id").map((r) => r.id);
  }
  edgesFrom(src) {
    return this.ops.all("SELECT * FROM edges WHERE src = ? ORDER BY dst", src);
  }
  allEdges() {
    return this.ops.all("SELECT * FROM edges ORDER BY src, dst");
  }
  memoriesWrittenSince(at) {
    return memoriesWrittenSince(this, at);
  }
  memoryCountsByScopeSince(at) {
    return memoryCountsByScopeSince(this, at);
  }
  memoriesWrittenHereSince(scope, since, until, limit) {
    return memoriesWrittenHereSince(this, scope, since, until, limit);
  }
  aboutUsWrittenSince(since, until, limit) {
    return aboutUsWrittenSince(this, since, until, limit);
  }
  doneWrittenSince(since, limit) {
    return doneWrittenSince(this, since, limit);
  }
  countWrittenHereSince(scope, since, until) {
    return countWrittenHereSince(this, scope, since, until);
  }
  supersededPairs() {
    return supersededPairs(this);
  }
  workEventRows() {
    return workEventRows(this);
  }
  memoryTitlesByScopeSince(at, opts) {
    return memoryTitlesByScopeSince(this, at, opts);
  }
  openThreadIds() {
    return this.ops.all(`SELECT id FROM memories
          WHERE type = 'memory' AND archived = 0 AND meta LIKE '%"unresolved":true%'
          ORDER BY birth_day, id`).map((r) => r.id);
  }
  askedOpenStamps() {
    return askedOpenStamps(this);
  }
  openThreadTouches(opts = {}) {
    return openThreadTouches(this, opts);
  }
  openThreadsOfSession(session, limit) {
    return openThreadsOfSession(this, session, limit);
  }
  openItemHeads(bodyChars) {
    return openItemHeads(this, bodyChars);
  }
  holdsUntilHeads(bodyChars) {
    return holdsUntilHeads(this, bodyChars);
  }
  memoriesOfSession(session) {
    return memoriesOfSession(this, session);
  }
  livedReturnsSince(filter) {
    return livedReturnsSince(this, filter);
  }
  sessionMemoryIds(session, opts) {
    return sessionMemoryIds(this, session, opts);
  }
  prospectiveFor(id) {
    return this.ops.all("SELECT * FROM prospective WHERE memory_id = ? ORDER BY window_key", id);
  }
  prospectiveMemoryIds() {
    return this.ops.all("SELECT DISTINCT memory_id FROM prospective ORDER BY memory_id").map((r) => r.memory_id);
  }
  removalRecord(id) {
    return removalRecord(this, id);
  }
  tombstones() {
    return tombstones(this);
  }
  toldIds() {
    return this.ops.all("SELECT id FROM memories WHERE source = 'told' ORDER BY id").map((r) => r.id);
  }
  liveToldCount() {
    return this.ops.get("SELECT COUNT(*) AS n FROM memories WHERE source = 'told' AND archived = 0 AND superseded_by IS NULL")?.n ?? 0;
  }
  onCardIds() {
    const mark = this.changeMark();
    if (mark === null || this.onCards?.mark !== mark) {
      const on = this.getMeta("dream.cards") === "on";
      const denied = on ? new Set(this.deniedIds()) : new Set;
      const shows = (key) => {
        const id = key.slice("person.card.".length);
        if (id === "owner")
          return true;
        const row2 = this.row(id);
        return row2 !== undefined && row2.archived === 0 && row2.body !== "" && !denied.has(id);
      };
      this.onCards = { mark, ids: on ? idsOnCards(this.metaWithPrefix("person.card."), shows) : new Set };
    }
    return this.onCards.ids;
  }
  onCards = null;
  cardFactIds() {
    const rows = this.ops.all(`SELECT id, meta FROM memories WHERE type = 'memory' AND instr(meta, '"card"') > 0`);
    return new Set(rows.filter((r) => isCardFact(r)).map((r) => r.id));
  }
  deniedIds() {
    const ids = this.ops.all(`SELECT DISTINCT memory_id FROM removal_record WHERE stage IN ('dark', 'chased', 'complete')
         UNION
         SELECT memory_id FROM removal_record GROUP BY memory_id HAVING ${HELD_HAVING}`).map((r) => r.memory_id);
    return this.withEarlierHandoffs(ids);
  }
  withEarlierHandoffs(ids) {
    if (!ids.some((id) => id.startsWith("sch_")))
      return ids;
    const all = new Set(ids);
    for (const e of this.earlierHandoffs())
      if (all.has(e.of))
        all.add(e.id);
    return all.size === ids.length ? ids : [...all];
  }
  removalSeq() {
    return this.ops.get("SELECT MAX(seq) AS n FROM removal_record")?.n ?? 0;
  }
  deniedIdsAsOf(seq) {
    const ids = this.ops.all(`SELECT DISTINCT memory_id FROM removal_record WHERE seq <= ? AND stage IN ('dark', 'chased', 'complete')
         UNION
         SELECT memory_id FROM removal_record WHERE seq <= ? GROUP BY memory_id HAVING ${HELD_HAVING}`, seq, seq).map((r) => r.memory_id);
    return this.withEarlierHandoffs(ids);
  }
  holds(id) {
    return this.ops.all(`WITH g AS (
           SELECT memory_id,
                  MAX(CASE WHEN stage = 'held' THEN seq END) AS hs,
                  COALESCE(MAX(CASE WHEN stage = 'released' THEN seq END), 0) AS rs,
                  SUM(CASE WHEN stage IN ('dark', 'chased', 'complete') THEN 1 ELSE 0 END) AS fin
             FROM removal_record ${id === undefined ? "" : "WHERE memory_id = ?"} GROUP BY memory_id)
         SELECT g.memory_id AS id, h.at AS at,
                (SELECT COUNT(*) FROM removal_record e WHERE e.memory_id = g.memory_id AND e.stage = 'erasing' AND e.seq > g.hs) AS claims,
                (SELECT MAX(e.at) FROM removal_record e WHERE e.memory_id = g.memory_id AND e.stage = 'erasing' AND e.seq > g.hs) AS claimed_at
           FROM g JOIN removal_record h ON h.seq = g.hs
          WHERE g.hs IS NOT NULL AND g.hs > g.rs AND g.fin = 0
          ORDER BY h.at, g.memory_id`, ...id === undefined ? [] : [id]).map((r) => ({ id: r.id, at: r.at, claims: r.claims, claimedAt: r.claimed_at }));
  }
  holdState(id) {
    return this.holds(id)[0] ?? null;
  }
  pendingHolds() {
    return this.holds().filter((h) => h.claims === 0).map((h) => ({ id: h.id, at: h.at }));
  }
  isHeld(id) {
    const h = this.holdState(id);
    return h !== null && h.claims === 0;
  }
  heldProse(id) {
    if (this.holdState(id) === null)
      return null;
    const row2 = this.row(id);
    return row2 === undefined ? null : this.docOf(row2);
  }
  unfinishedProse(id) {
    const row2 = this.row(id);
    if (row2 === undefined || rowTombstoned(row2) || !this.removalRecord(id).some((r) => r.stage === "dark"))
      return null;
    return this.docOf(row2);
  }
  search(cue, limit = 10, norm = DEFAULT_LENGTH_NORM, opts = {}) {
    const out = opts.without;
    if (out === undefined || out.size === 0)
      return searchIndex(this.cache, cue, limit, norm, opts.minStrength ?? null);
    return searchIndex(this.cache, cue, limit + out.size, norm, opts.minStrength ?? null).filter((h) => !out.has(h.id)).slice(0, limit);
  }
  docFrequency(tokens) {
    return docFrequency(this.cache, tokens);
  }
  wordNorm(word) {
    if (this.wordNormFn === undefined)
      return null;
    try {
      const n = this.wordNormFn(word);
      return typeof n === "number" && Number.isFinite(n) ? n : null;
    } catch {
      return null;
    }
  }
  termIndex() {
    return { ready: termIndexReady(this.cache), stemmer: STEMMER_VERSION };
  }
  restemIndex(opts = {}) {
    this.assertWritable("restemIndex");
    const started = performance.now();
    if (termIndexReady(this.cache))
      return { ready: true, examined: 0, changed: 0, ms: 0 };
    if (cacheAhead(this.cache) !== null)
      return { ready: false, examined: 0, changed: 0, ms: 0 };
    const budget = opts.budgetMs ?? 2000;
    const batch = opts.batch ?? 200;
    let after = this.cache.get("SELECT value FROM cache_meta WHERE key = ?", TERMS_CURSOR_META_KEY)?.value ?? undefined;
    let examined = 0;
    let changed = 0;
    let ready = false;
    for (;; ) {
      const r = restemBatch(this.cache, batch, after);
      examined += r.examined;
      changed += r.changed;
      if (r.done) {
        this.cache.transaction(() => {
          this.cache.run("INSERT OR REPLACE INTO cache_meta (key, value) VALUES (?, ?)", TERMS_META_KEY, STEMMER_VERSION);
          this.cache.run("DELETE FROM cache_meta WHERE key = ?", TERMS_CURSOR_META_KEY);
        });
        ready = true;
        break;
      }
      after = r.lastId ?? after;
      if (after !== undefined) {
        this.cache.run("INSERT OR REPLACE INTO cache_meta (key, value) VALUES (?, ?)", TERMS_CURSOR_META_KEY, after);
      }
      if (performance.now() - started >= budget)
        break;
    }
    const ms = Math.round(performance.now() - started);
    this.emit("cache.terms.restem", undefined, { ready, examined, changed, ms });
    return { ready, examined, changed, ms };
  }
  coverPostingsIndex() {
    this.assertWritable("coverPostingsIndex");
    if (postingsCovered(this.cache) || cacheAhead(this.cache) !== null)
      return { built: false, ms: 0 };
    const started = performance.now();
    if (!coverPostings(this.cache))
      return { built: false, ms: 0 };
    return { built: true, ms: Math.round(performance.now() - started) };
  }
  buildReadIndexes() {
    this.assertWritable("buildReadIndexes");
    forgetSchemaIndex(this);
    if (readIndexesMissing(this.ops).length === 0)
      return { built: [], ms: 0 };
    const started = performance.now();
    const built = buildReadIndexes(this.ops);
    forgetSchemaIndex(this);
    return { built, ms: built.length === 0 ? 0 : Math.round(performance.now() - started) };
  }
  clearOldReflectionWords() {
    this.assertWritable("clearOldReflectionWords");
    try {
      const at = this.getMeta(OLD_REFLECTION_WORDS_KEY);
      if (at === "done")
        return null;
      let n = 0;
      if (at !== "log") {
        this.ops.exec("PRAGMA secure_delete = ON");
        try {
          this.mutate("clearOldReflectionWords", () => {
            n = clearRedactedDetails(this.ops) + clearErasedCandidates(this.ops);
            this.ops.run("INSERT OR REPLACE INTO meta (key, value) VALUES (?, ?)", OLD_REFLECTION_WORDS_KEY, n === 0 ? "done" : "log");
          });
        } finally {
          this.ops.exec("PRAGMA secure_delete = FAST");
        }
        if (n === 0)
          return 0;
      }
      if (this.logCleared())
        this.setMeta(OLD_REFLECTION_WORDS_KEY, "done");
      return n;
    } catch (err) {
      this.emit("store.reflection-words.failed", undefined, { code: errorCode(err) });
      return null;
    }
  }
  logCleared() {
    const fold = foldWal(this.ops);
    return !fold.busy && fold.error === undefined;
  }
  vacuumCache(today, opts = {}) {
    this.assertWritable("vacuumCache");
    if (cacheAhead(this.cache) !== null)
      return { reason: "cache-ahead", ms: 0 };
    let state;
    try {
      state = cacheVacuumState(this.cache);
    } catch (err) {
      return { reason: "failed", ms: 0, code: errorCode(err) };
    }
    if (opts.force !== true && !cacheVacuumDue(state, today))
      return { reason: "not-due", ms: 0, drift: state.drift };
    const failures = (state.failures ?? 0) + 1;
    const skipFor = (reason, code, bytes) => {
      try {
        recordCacheVacuumTried(this.cache, today);
        recordCacheVacuumFailed(this.cache, reason === "too-large" ? state.failures ?? 0 : failures, code);
      } catch {}
      return { reason, ms: 0, drift: state.drift, bytesBefore: bytes, code };
    };
    const before = fileSize(this.cache.path);
    if (before !== null && before > CACHE_VACUUM_MAX_BYTES)
      return skipFor("too-large", "TOO_LARGE", before);
    if (before !== null && (opts.free !== undefined && opts.free < 2 * before || opts.tempFree !== undefined && opts.tempFree < 2 * before)) {
      return skipFor("low-disk", "LOW_DISK", before);
    }
    const started = performance.now();
    let failure = null;
    try {
      this.cache.exec("PRAGMA busy_timeout = 0");
      recordCacheVacuumTried(this.cache, today);
      vacuumCacheNow(this.cache);
    } catch (err) {
      const ms2 = Math.round(performance.now() - started);
      failure = { reason: isLocked(err) ? "busy" : "failed", ms: ms2, code: errorCode(err), drift: state.drift };
      if (failure.reason === "busy") {
        try {
          if (state.triedDay === null || state.triedDay === undefined)
            this.cache.run("DELETE FROM cache_meta WHERE key = ?", CACHE_VACUUM_TRIED_META_KEY);
          else
            this.cache.run("INSERT OR REPLACE INTO cache_meta (key, value) VALUES (?, ?)", CACHE_VACUUM_TRIED_META_KEY, state.triedDay);
        } catch {}
      }
    } finally {
      try {
        this.cache.exec(`PRAGMA busy_timeout = ${String(BUSY_TIMEOUT_MS)}`);
      } catch {}
    }
    if (failure !== null) {
      if (failure.reason === "failed") {
        try {
          recordCacheVacuumFailed(this.cache, failures, failure.code ?? "UNKNOWN");
        } catch {}
      }
      const fold2 = foldWal(this.cache);
      this.emit("cache.vacuum.failed", undefined, { reason: failure.reason, code: failure.code ?? null, foldBusy: fold2.busy });
      return { ...failure, foldBusy: fold2.busy };
    }
    let marked = true;
    try {
      recordCacheVacuum(this.cache, today);
    } catch {
      marked = false;
    }
    const fold = foldWal(this.cache);
    const ms = Math.round(performance.now() - started);
    const after = fileSize(this.cache.path);
    this.emit("cache.vacuum", undefined, { ms, drift: state.drift, before, after, foldBusy: fold.busy, marked });
    return {
      reason: "vacuumed",
      ms,
      drift: state.drift,
      ...before === null ? {} : { bytesBefore: before },
      ...after === null ? {} : { bytesAfter: after },
      foldBusy: fold.busy,
      ...marked ? {} : { marked: false }
    };
  }
  cacheVacuumState() {
    try {
      return cacheVacuumState(this.cache);
    } catch {
      return null;
    }
  }
  nearestTo(vec, limit = 10, opts = {}) {
    if (!this.rankable(vec.length, "nearestTo"))
      return [];
    const out = opts.without;
    if (out === undefined || out.size === 0)
      return nearest(this.cache, vec, limit, opts.minStrength ?? null);
    return nearest(this.cache, vec, limit + out.size, opts.minStrength ?? null).filter((h) => !out.has(h.id)).slice(0, limit);
  }
  neighbourReader() {
    return neighbourReader(this);
  }
  neighbourVectors(vec, limit = 10) {
    if (!this.rankable(vec.length, "neighbourVectors"))
      return [];
    return nearestVectors(this.cache, vec, limit);
  }
  rankingIdentity() {
    const v = this.embedderVerdict.kind;
    if (v === "held" || v === "cache-ahead")
      return null;
    try {
      if (searchRefusal(this.cache, this.identity, this.identity?.dim ?? 0) !== null)
        return null;
      return recordedEmbedder(this.cache)?.tag ?? null;
    } catch {
      return null;
    }
  }
  rankable(dim, site) {
    const v = this.embedderVerdict.kind;
    if (v === "held" || v === "cache-ahead")
      return false;
    const refused = searchRefusal(this.cache, this.identity, dim);
    if (refused === null)
      return true;
    this.emit("cache.vector.refused", undefined, { site, reason: refused });
    return false;
  }
  livedDay() {
    return Number(this.getMeta("livedDay") ?? "0");
  }
  getMeta(key) {
    if (this.unread.has(key))
      return;
    return this.ops.get("SELECT value FROM meta WHERE key = ?", key)?.value;
  }
  requireRow(id) {
    this.refuseIfDenied(id);
    const row2 = this.row(id);
    if (row2 === undefined)
      throw new StoreError("ID_UNKNOWN", { id });
    return row2;
  }
  isDenied(id) {
    if (this.isRecordedDenied(id))
      return true;
    const row2 = id.startsWith("sch_") ? this.row(id) : undefined;
    const of = row2 === undefined ? null : earlierHandoffOf(row2);
    return of !== null && this.isRecordedDenied(of);
  }
  isRecordedDenied(id) {
    const denied = this.ops.get(`SELECT SUM(CASE WHEN stage IN ('dark','chased','complete') THEN 1 ELSE 0 END) AS dark,
              (${HELD_HAVING}) AS held
         FROM removal_record WHERE memory_id = ?`, id);
    return (denied?.dark ?? 0) > 0 || denied?.held === 1;
  }
  refuseIfDenied(id) {
    if (this.isDenied(id))
      throw new StoreError("REMOVED", { id, by: "owner" });
  }
  insertOne(input) {
    const id = input.id ?? newId(input.type);
    assertIdWellFormed(id);
    if (!id.startsWith(`${ID_PREFIX[input.type]}_`)) {
      throw new StoreError("ID_MALFORMED", { id, type: input.type });
    }
    if (this.has(id) || this.isDenied(id))
      throw new StoreError("ID_TAKEN", { id });
    const body = bodyForStorage(input.body, id);
    const day = this.livedDay();
    const meta = { ...input.meta ?? {} };
    if (input.source !== undefined)
      meta["source"] = input.source;
    if (input.origin !== undefined) {
      const origin = {};
      if (input.origin.session !== undefined)
        origin["session"] = input.origin.session;
      if (input.origin.scope !== undefined)
        origin["scope"] = input.origin.scope;
      if (input.origin.ref !== undefined)
        origin["ref"] = input.origin.ref;
      if (input.origin.spanHash !== undefined)
        origin["spanHash"] = input.origin.spanHash;
      if (Object.keys(origin).length > 0)
        meta["origin"] = origin;
    }
    if (meta["build"] === undefined)
      meta["build"] = runningBuild();
    const eventDate = input.eventDate === undefined ? undefined : assertEventDate(input.eventDate, id);
    const at = this.nowFn();
    const doc = {
      id,
      type: input.type,
      learnedOn: input.learnedOn ?? localDate(at, this.zone()),
      bornDay: input.physics?.birthDay ?? day,
      meta,
      body
    };
    if (input.title !== undefined)
      doc.title = input.title;
    if (input.happenedOn !== undefined)
      doc.happenedOn = input.happenedOn;
    if (eventDate !== undefined)
      doc.eventDate = eventDate;
    const metaJson = serializeMeta(meta, id);
    if (input.subjectKind !== undefined && !SUBJECT_KINDS.includes(input.subjectKind)) {
      throw new StoreError("SUBJECT_KIND_INVALID", { id });
    }
    if (input.birthRoute !== undefined && !BIRTH_ROUTES.includes(input.birthRoute)) {
      throw new StoreError("BIRTH_ROUTE_INVALID", { id });
    }
    const subjectKind = input.subjectKind ?? deterministicSubjectKind(input.type, input.kind, meta);
    const contentHash = hashText(doc.body);
    const s = {
      novelty: input.salience?.novelty ?? null,
      relevance: input.salience?.relevance ?? 0,
      emotional: input.salience?.emotional ?? 0,
      predictive: input.salience?.predictive ?? 0,
      claimed: input.salience?.claimed ?? null
    };
    this.ops.run(`INSERT INTO memories (
         id, type, kind, band, band_day, novelty, relevance, emotional, predictive,
         claimed, birth_day, uses, last_used_day, reinforced_days, consolidated,
         promoted_identity, protected, pressure, last_challenged_day, archived,
         archived_reason, superseded_by, revision, content_hash,
         learned_on, happened_on, source, origin_session, origin_scope, origin_ref,
         title, body, meta, created_at, updated_at, model, event_date, legacy,
         about, about_by, occurred_on, said_by, status, subject_kind, birth_route, birth_salience)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, NULL, NULL, 0, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, id, input.type, input.kind, input.band ?? "episodic", day, s.novelty, s.relevance, s.emotional, s.predictive, s.claimed ?? null, doc.bornDay, input.physics?.uses ?? 0, input.physics?.lastUsedDay ?? day, input.physics?.reinforcedDays ?? 0, input.physics?.consolidated ? 1 : 0, input.physics?.promotedIdentity ? 1 : 0, input.physics?.protected ? 1 : 0, input.physics?.pressure ?? 0, input.physics?.lastChallengedDay ?? null, contentHash, doc.learnedOn, doc.happenedOn ?? null, input.source ?? null, input.origin?.session ?? null, input.origin?.scope ?? null, input.origin?.ref ?? null, doc.title ?? null, doc.body, metaJson, at, at, modelOrNull(input.model), doc.eventDate ?? null, input.physics?.legacy === true ? 1 : 0, input.about !== undefined && aboutMarkOf(input.about) !== null ? input.about : null, input.about !== undefined && aboutMarkOf(input.about) !== null ? input.aboutBy ?? "writer" : null, input.occurredOn === undefined ? null : occurredOnOf(input.occurredOn), input.saidBy === undefined ? null : saidByOf(input.saidBy), input.status === undefined ? null : statusOf(input.status), subjectKind, input.birthRoute ?? null, sal(s));
    if (input.type === "memory")
      this.relinkSubjects(id, doc.title ?? null, doc.body, "write");
    if (input.type === "memory" && input.tags !== undefined && input.tags.length > 0) {
      tagMemory(this, id, input.tags, input.tagsVia ?? "write", at);
    }
    return doc;
  }
  craftBornInto(fromId, toId) {
    const from = this.ops.get("SELECT * FROM memories WHERE id = ?", fromId);
    const to = this.ops.get("SELECT * FROM memories WHERE id = ?", toId);
    if (from === undefined || to === undefined || from.kind !== "skill" || to.kind !== "skill")
      return null;
    if (from.body.length === 0 || to.body.length === 0)
      return null;
    const carried = (row2) => {
      const v = this.docOf(row2).meta[CRAFT_BORN_META];
      return typeof v === "number" && Number.isFinite(v) ? Math.min(v, row2.birth_day) : row2.birth_day;
    };
    const born = Math.min(carried(from), carried(to));
    if (!(born < to.birth_day))
      return null;
    const prior = this.docOf(to).meta;
    if (prior[CRAFT_BORN_META] === born)
      return null;
    const meta = { ...prior, [CRAFT_BORN_META]: born };
    this.ops.run("UPDATE memories SET meta = ? WHERE id = ?", serializeMeta(meta, toId), toId);
    return meta;
  }
  carryCraftBorn(fromId, toId) {
    return this.mutate("carryCraftBorn", () => this.craftBornInto(fromId, toId) !== null);
  }
  docOf(row2) {
    if (row2.body.length === 0) {
      throw new StoreError("MEMORY_BODY_MISSING", {
        id: row2.id,
        tombstoned: rowTombstoned(row2)
      });
    }
    const doc = {
      id: row2.id,
      type: row2.type,
      learnedOn: row2.learned_on,
      bornDay: row2.birth_day,
      meta: parseMeta(row2.meta, row2.id),
      body: row2.body
    };
    if (row2.title !== null)
      doc.title = row2.title;
    if (row2.happened_on !== null)
      doc.happenedOn = row2.happened_on;
    if (row2.event_date !== null)
      doc.eventDate = row2.event_date;
    return doc;
  }
  versionDoc(id, version) {
    if (version.body.length === 0) {
      throw new StoreError("MEMORY_BODY_MISSING", { id, seq: version.seq });
    }
    const head = this.row(id);
    const doc = {
      id,
      type: head?.type ?? "memory",
      learnedOn: version.learned_on,
      bornDay: head?.birth_day ?? 0,
      meta: parseMeta(version.meta, id),
      body: version.body
    };
    if (version.title !== null)
      doc.title = version.title;
    if (version.happened_on !== null)
      doc.happenedOn = version.happened_on;
    if (version.event_date !== null)
      doc.eventDate = version.event_date;
    return doc;
  }
  refillVectorsInline() {
    const embed = this.embed;
    if (embed === undefined)
      return;
    const t0 = performance.now();
    const ids = this.missingVectors(Number.MAX_SAFE_INTEGER);
    let embedded = 0;
    let skipped = 0;
    let at = 0;
    while (at < ids.length && performance.now() - t0 < REFILL_BUDGET_MS) {
      const batch = ids.slice(at, at + REFILL_BATCH);
      at += batch.length;
      this.cache.transaction(() => {
        for (const id of batch) {
          let doc;
          try {
            doc = this.readProse(id);
          } catch {
            skipped += 1;
            continue;
          }
          const vec = noVector(doc.type, doc.meta["role"]) ? null : embed(indexText(doc));
          if (vec === null) {
            skipped += 1;
            continue;
          }
          if (setEmbedding(this.cache, id, vec) !== null) {
            skipped += 1;
            continue;
          }
          embedded += 1;
        }
      });
    }
    this.emit("cache.embedder.refilled", undefined, {
      embedded,
      skipped,
      remaining: ids.length - at,
      ms: Math.round(performance.now() - t0)
    });
  }
  indexOne(doc, sameWords = false) {
    try {
      this.indexOneNow(doc, sameWords);
    } catch (err) {
      if (!isLocked(err))
        throw err;
      this.deferIndex(doc.id, errorCode(err));
    }
  }
  deferIndex(id, code) {
    try {
      this.updateMeta(INDEX_PENDING_META_KEY, (current) => JSON.stringify(withPending(parsePending(current), id)));
    } catch {}
    this.emit("cache.index.deferred", id, { code });
  }
  pendingIndexIds() {
    return parsePending(this.getMeta(INDEX_PENDING_META_KEY));
  }
  deindexOne(id) {
    try {
      deindexDoc(this.cache, id);
    } catch (err) {
      if (!isLocked(err))
        throw err;
      this.deferIndex(id, errorCode(err));
    }
  }
  reindexPending() {
    this.assertWritable("reindexPending");
    const pending = this.pendingIndexIds();
    if (pending.length === 0)
      return { indexed: 0, deindexed: 0, failed: 0, left: 0 };
    const done = new Set;
    let indexed = 0;
    let deindexed = 0;
    let failed = 0;
    for (const id of pending) {
      try {
        const row2 = this.isDenied(id) ? undefined : this.row(id);
        if (row2 === undefined) {
          done.add(id);
          continue;
        }
        if (row2.archived === 1 || row2.superseded_by !== null) {
          deindexDoc(this.cache, id);
          done.add(id);
          deindexed += 1;
          continue;
        }
        let doc;
        try {
          doc = this.readProse(id);
        } catch {
          done.add(id);
          continue;
        }
        this.indexOneNow(doc);
        done.add(id);
        indexed += 1;
      } catch {
        failed += 1;
      }
    }
    const left = this.updateMeta(INDEX_PENDING_META_KEY, (current) => {
      const rest = parsePending(current).filter((id) => !done.has(id));
      return rest.length === 0 ? null : JSON.stringify(rest);
    });
    return { indexed, deindexed, failed, left: left === null || left === undefined ? 0 : parsePending(left).length };
  }
  indexOneNow(doc, sameWords = false) {
    const text = indexText(doc);
    const vec = this.embed && !noVector(doc.type, doc.meta["role"]) ? this.embed(text) : null;
    if (vec === null) {
      this.cache.transaction(() => {
        indexDoc(this.cache, doc.id, text);
        if (sameWords)
          return;
        this.cache.run("DELETE FROM embeddings WHERE memory_id = ?", doc.id);
        forgetNeighbours(this.cache, doc.id);
      });
      return;
    }
    const refused = indexDoc(this.cache, doc.id, text, vec);
    if (refused !== null) {
      this.emit("cache.vector.refused", doc.id, { site: "put", reason: refused });
      return;
    }
    try {
      if (this.rankable(vec.length, "neighbours")) {
        writeNeighbours(this.cache, doc.id, nearest(this.cache, vec, NEIGHBOURS_KEPT + 1));
      }
    } catch {}
  }
}
function preRowsRemedy(dir, found) {
  if (!existsSync2(paths.operational(dir)))
    return { readableBy: PRE_ROWS_READABLE_BY };
  const leftovers = found.filter((n) => n !== DATABASE_FILE).join(", ");
  if (preRowsLeftoversAreEmpty(dir)) {
    return {
      alsoFound: DATABASE_FILE,
      remedy: `${DATABASE_FILE} is THIS build's store. Beside it are ${leftovers} (and possibly tmp/), ` + `which an older build leaves behind when it is pointed at a store like this one \u2014 its ` + `prose/ and versions/ are empty here. MOVE THOSE OUT of this directory into a folder of ` + `their own; do not delete them, and do not delete ${DATABASE_FILE}. This store then opens ` + `again with every memory in it. If you moved prose/ aside yourself, that operational.sqlite ` + `is your PRE-ROWS store and the words that go with it are wherever you put them \u2014 keep both, ` + `and open it with the build tagged ${PRE_ROWS_READABLE_BY}.`
    };
  }
  return {
    alsoFound: DATABASE_FILE,
    remedy: `this directory holds TWO stores' names \u2014 a pre-rows store (${leftovers}, WITH FILES IN IT) ` + `and a ${DATABASE_FILE}. DELETE NEITHER. Move one of them out into a directory of its own and ` + `point at the one you mean; the pre-rows half is read by the build tagged ${PRE_ROWS_READABLE_BY}.`
  };
}
function newId(type) {
  return `${ID_PREFIX[type]}_${randomBytes(6).toString("hex")}`;
}
function dateOf(at) {
  return utcDate(at);
}
function today() {
  return utcDate(Date.now());
}
function modelOrNull(model) {
  return model !== undefined && isModelId(model) ? model : null;
}
function assertEventDate(date, id) {
  if (!isCalendarDate(date))
    throw new StoreError("EVENT_DATE_INVALID", { id, date: String(date).slice(0, 64) });
  return date.trim();
}
var EDGE_UPSERT = `INSERT INTO edges (src, dst, weight, last_day, created_at, updated_at)
  VALUES (?, ?, ?, ?, ?, ?)
  ON CONFLICT (src, dst) DO UPDATE SET
    weight = excluded.weight, last_day = excluded.last_day, updated_at = excluded.updated_at`;
function storeExists(dir = dataDir()) {
  return existsSync2(paths.operational(dir)) || preRowsMarkersIn(dir).length > 0;
}

export { TRAIT_AXES, TRAIT_AXIS_IDS, axisOfPole, polesOf, TRAIT_SOURCES, TRAIT_CARRIED_BY_MAX_CHARS, checkTraits, checkTraitsRepaired, isObserver, PROSE_TYPES, ID_PREFIX, hashText, assertIdWellFormed, serializeMeta, parseMeta, assertJsonSafe, bodyForStorage, DREW_ON_MAX_PER_BOUNDARY, STOPWORDS, resolveReferences, WORD_MIN, contentWords2 as contentWords, contentRun, heldSaying, exactCopiesOf, writtenFrom, otherWordsOf, copiesLeftBehind, holdCardFacts, chaseRemoved, MERGED_ARCHIVE_REASON, unarchiveMerged, TWIN_RECORD_PREFIX, unarchiveTwin, ROLLBACK_HOLD_DIR, ROLLBACK_HOLD_FILE, rollbackHoldPath, readRollbackHold, writeRollbackHold, rollbackHeld, EMBED_FAILED_PREFIX, EMBED_SKIP_AFTER, indexTextOf, noVector, renderMarkdown, STORE_CREATED_KEY, REMOVAL_HOLD_MS, INDEX_PENDING_META_KEY, ERASING_META_KEY, indexOwedSince, SAME_LINK_HOW, WRITE_METHODS, EMBEDDER_RECONCILED_EVENT, STORE_MIGRATED_EVENT, STORE_TIGHTENED_EVENT, INDEX_REBUILT_AT_OPEN_EVENT, CRAFT_BORN_META, Store, newId, dateOf, today, storeExists };
