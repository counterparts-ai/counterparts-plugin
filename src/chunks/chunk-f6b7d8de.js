// @bun
import {
  CLAIMS_ERA_CUTOFF_KEY,
  CLAIMS_ERA_RECORDED_KEY,
  CORE_EMOTIONS,
  EARLIER_OF_META,
  ERA_WRITTEN_AT_META,
  OCCURRENCE_OF_META,
  OTHER_EMOTION,
  RECURRING_META,
  StoreError,
  TUNABLES,
  V10_CORES,
  addDays,
  aheadKey,
  calendarOverlaps,
  closestKeys,
  compareCalendarDates,
  earlierHandoffOf,
  emotionalIntensity,
  eraCarriedFrom,
  feelingNumbers,
  isCoreEmotion,
  isDay,
  isRecurrence,
  lookupWord,
  openDb,
  parseCalendarDate,
  reachExempt,
  readIndexesMissing,
  remapV10Feeling,
  resolveEmotion,
  rowToPhysics,
  supportCredit,
  supportedPhysics
} from "./chunk-04a2ee62.js";
// src/core/store/feelings.ts
var FEELING_WHOSE = ["owner", "self"];
var FEELING_SOURCES = ["session", "dream", "reflection", "awake"];
var LATER_FEELING_SOURCES = ["reflection", "awake"];
var CARRIED_BY_MAX_CHARS = 1000;
var OTHER_WORD_MAX_CHARS = 80;
var DEFAULT_STRENGTH_CAP = 0.55;
function defaultStrength(core, emotion, otherWord) {
  return Math.min(feelingNumbers(core, emotion, otherWord).intensity, DEFAULT_STRENGTH_CAP);
}
var FEELING_LEVELS = ["faint", "mild", "ordinary", "strong", "overwhelming"];
var LEVEL_ASK_CLAUSE = 'each feeling with its level, ordinary included: "moved (strong)"';
var LEVEL_WORDS = {
  faint: "faint",
  slight: "faint",
  faintly: "faint",
  slightly: "faint",
  mild: "mild",
  light: "mild",
  low: "mild",
  gentle: "mild",
  mildly: "mild",
  soft: "mild",
  ordinary: "ordinary",
  moderate: "ordinary",
  medium: "ordinary",
  usual: "ordinary",
  strong: "strong",
  intense: "strong",
  high: "strong",
  deep: "strong",
  strongly: "strong",
  intensely: "strong",
  overwhelming: "overwhelming",
  overpowering: "overwhelming",
  "very strong": "overwhelming",
  extreme: "overwhelming"
};
function readLevelWord(text) {
  return LEVEL_WORDS[text.trim().toLowerCase().replace(/\s+/gu, " ")];
}
var LEVEL_STRONG_MIN = 0.7;
var LEVEL_OVERWHELMING_MIN = 0.9;
function levelStrength(level, core, emotion, otherWord) {
  const d = defaultStrength(core, emotion, otherWord);
  const r = (n) => Math.round(n * 1000) / 1000;
  switch (level) {
    case "faint":
      return r(0.4 * d);
    case "mild":
      return r(0.7 * d);
    case "ordinary":
      return d;
    case "strong":
      return r(Math.min(1, Math.max(LEVEL_STRONG_MIN, d + 0.2)));
    case "overwhelming":
      return r(Math.min(1, Math.max(LEVEL_OVERWHELMING_MIN, d + 0.4)));
  }
}
var LEVEL_INTENSIFIERS = [
  ["a little bit", "mild"],
  ["a little", "mild"],
  ["a bit", "mild"],
  ["a tad", "mild"],
  ["kind of", "mild"],
  ["sort of", "mild"],
  ["kinda", "mild"],
  ["sorta", "mild"],
  ["somewhat", "mild"],
  ["mildly", "mild"],
  ["gently", "mild"],
  ["slightly", "faint"],
  ["faintly", "faint"],
  ["barely", "faint"],
  ["very", "strong"],
  ["really", "strong"],
  ["so", "strong"],
  ["deeply", "strong"],
  ["truly", "strong"],
  ["super", "strong"],
  ["genuinely", "strong"],
  ["strongly", "strong"],
  ["intensely", "strong"],
  ["a lot", "strong"],
  ["most", "strong"],
  ["profoundly", "strong"],
  ["extremely", "overwhelming"],
  ["incredibly", "overwhelming"],
  ["utterly", "overwhelming"],
  ["completely", "overwhelming"],
  ["totally", "overwhelming"],
  ["overwhelmingly", "overwhelming"],
  ["immensely", "overwhelming"],
  ["quite", null],
  ["rather", null],
  ["pretty", null],
  ["more", null],
  ["i feel", null],
  ["i felt", null],
  ["i'm", null],
  ["i am", null],
  ["i was", null],
  ["feeling", null],
  ["felt", null],
  ["feel", null],
  ["am", null],
  ["was", null],
  ["being", null],
  ["got", null],
  ["getting", null],
  ["became", null],
  ["become", null]
].slice().sort((a, b) => b[0].length - a[0].length);
function readIntensifier(phrase) {
  let rest = phrase.trim().replace(/\s+/gu, " ");
  let level = null;
  let took = false;
  for (;; ) {
    const lower = rest.toLowerCase();
    const hit = LEVEL_INTENSIFIERS.find(([w]) => lower.startsWith(`${w} `));
    if (hit === undefined)
      break;
    if (level === null && hit[1] !== null)
      level = hit[1];
    rest = rest.slice(hit[0].length + 1).trim();
    took = true;
  }
  if (!took || rest.length === 0)
    return null;
  return { word: rest, level };
}
function feltDay(row) {
  return typeof row.recorded_day === "number" && Number.isFinite(row.recorded_day) ? row.recorded_day : row.birth_day;
}
function feelingValence(row) {
  const own = row.valence;
  if (typeof own === "number" && Number.isFinite(own))
    return Math.max(-1, Math.min(1, own));
  return feelingNumbers(row.core, row.emotion, row.other_word).valence;
}
var STRONG_BREAK = /\s*(?:[:;\u2014\u2013]|\s-\s)\s*/u;
var ANY_BREAK = /\s*(?:[:;,\u2014\u2013]|\s-\s)\s*/u;
function repairEmotion(emotion, carriedBy) {
  const raw = emotion.trim();
  const long = raw.length > OTHER_WORD_MAX_CHARS;
  if (!long && !STRONG_BREAK.test(raw))
    return null;
  const cut = (long ? ANY_BREAK : STRONG_BREAK).exec(raw);
  let head;
  let tail;
  if (cut !== null && cut.index > 0) {
    head = raw.slice(0, cut.index).trim();
    tail = raw.slice(cut.index + cut[0].length).trim();
  } else {
    const stripped = raw.replace(/^[\s:;,\u2014\u2013-]+/u, "").trim();
    if (stripped.length > 0 && stripped !== raw) {
      const again = repairEmotion(stripped, carriedBy);
      return again ?? { emotion: stripped, carriedBy: carriedBy.trim(), tail: "" };
    }
    head = stripped.length > 0 ? stripped : raw;
    tail = "";
  }
  if (head.length > OTHER_WORD_MAX_CHARS) {
    const [kept, rest] = fitWords(head, OTHER_WORD_MAX_CHARS);
    head = kept;
    tail = [rest, tail].filter((x) => x.length > 0).join(" ");
  }
  if (head.length === 0)
    return null;
  const carried = carriedBy.trim();
  const joined = tail.length === 0 ? carried : carried.length === 0 ? tail : `${carried}; ${tail}`;
  return { emotion: head, carriedBy: joined, tail };
}
function fitWords(text, max) {
  if (text.length <= max)
    return [text, ""];
  const at = text.lastIndexOf(" ", max);
  if (at > 0)
    return [text.slice(0, at).trim(), text.slice(at).trim()];
  return [text.slice(0, max), text.slice(max)];
}
function splitNote(split, field = "emotion") {
  return `"${split.emotion}" was kept as the ${field === "emotion" ? "emotion" : "word"}${split.tail.length > 0 ? " and the rest went to carried_by" : ""}: ${field} is one word, carried_by holds the nuance.`;
}
function keepCarried(text) {
  return text.length <= CARRIED_BY_MAX_CHARS ? text : `${text.slice(0, CARRIED_BY_MAX_CHARS - 1)}\u2026`;
}
function invalid(index, reason, extra = {}) {
  throw new StoreError("FEELING_INVALID", { index, reason, ...extra });
}
function checkFeelings(inputs) {
  const rows = [];
  const notices = [];
  const repairs = [];
  inputs.forEach((given, i) => {
    let f = given;
    if (f === null || typeof f !== "object")
      invalid(i, "not-an-object");
    if (typeof f.whose !== "string" || !FEELING_WHOSE.includes(f.whose)) {
      invalid(i, "whose-unknown", { allowed: FEELING_WHOSE.join("|") });
    }
    const sentCore = f.core ?? "";
    if (typeof sentCore !== "string")
      invalid(i, "core-unknown", { allowed: CORE_EMOTIONS.join("|") });
    const named = sentCore.trim();
    if (named.length > 0 && !isCoreEmotion(named) && !V10_CORES.includes(named)) {
      invalid(i, "core-unknown", { allowed: CORE_EMOTIONS.join("|") });
    }
    if (f.strength !== undefined && (typeof f.strength !== "number" || !Number.isFinite(f.strength) || f.strength < 0 || f.strength > 1)) {
      invalid(i, "strength-out-of-range");
    }
    if (f.valence !== undefined && (typeof f.valence !== "number" || !Number.isFinite(f.valence) || f.valence < -1 || f.valence > 1)) {
      invalid(i, "valence-out-of-range");
    }
    if (f.carriedBy !== undefined && typeof f.carriedBy !== "string")
      invalid(i, "carried-by-not-a-string");
    if (typeof f.emotion !== "string" || f.emotion.trim().length === 0)
      invalid(i, "emotion-missing");
    if (f.otherWord !== undefined && typeof f.otherWord !== "string")
      invalid(i, "other-word-not-a-string");
    const split = (field, text) => {
      const fixed = repairEmotion(text, f.carriedBy ?? "");
      if (fixed === null)
        return;
      f = field === "emotion" ? { ...f, emotion: fixed.emotion, carriedBy: fixed.carriedBy } : { ...f, otherWord: fixed.emotion, carriedBy: fixed.carriedBy };
      repairs.push({
        index: i,
        field,
        was: text.trim(),
        now: fixed.emotion,
        note: splitNote(fixed, field)
      });
    };
    split("emotion", f.emotion);
    if (typeof f.otherWord === "string")
      split("other_word", f.otherWord);
    const sentCarried = f.carriedBy ?? "";
    const carriedBy = keepCarried(sentCarried);
    if (carriedBy !== sentCarried) {
      repairs.push({
        index: i,
        field: "carried_by",
        was: sentCarried,
        now: carriedBy,
        note: `carried_by was kept to its first ${String(CARRIED_BY_MAX_CHARS)} characters.`
      });
    }
    if (f.beneath !== undefined && typeof f.beneath !== "string" && typeof f.beneath !== "number") {
      invalid(i, "beneath-not-an-id-or-index");
    }
    const isOther = f.emotion.trim().toLowerCase() === OTHER_EMOTION;
    let core;
    if (isCoreEmotion(named))
      core = named;
    else if (named.length > 0) {
      core = remapV10Feeling(named, isOther ? OTHER_EMOTION : f.emotion, f.otherWord ?? null).core;
      repairs.push({
        index: i,
        field: "core",
        was: named,
        now: core,
        note: `"${named}" is not one of the cores now (${CORE_EMOTIONS.join(", ")}); it was stored under ${core}.`
      });
    } else {
      const home = lookupWord(isOther ? f.otherWord ?? "" : f.emotion)?.entry.core;
      if (home === undefined)
        invalid(i, "core-unknown", { allowed: CORE_EMOTIONS.join("|") });
      core = home;
    }
    let emotion;
    let otherWord = null;
    if (isOther) {
      const word = (f.otherWord ?? "").trim();
      if (word.length === 0)
        invalid(i, "other-word-missing");
      emotion = OTHER_EMOTION;
      otherWord = word;
      notices.push({ index: i, word, core, closest: closestKeys(core, word.toLowerCase()) });
    } else {
      const read = resolveEmotion(core, f.emotion);
      if (read.kind === "wheel") {
        emotion = read.entry.key;
        if (read.alias !== undefined)
          notices.push({ index: i, word: read.alias, core, closest: [], readAs: read.entry.key });
      } else {
        emotion = OTHER_EMOTION;
        otherWord = read.word;
        notices.push({ index: i, word: otherWord, core, closest: read.closest });
      }
    }
    if (typeof f.beneath === "number") {
      if (!Number.isInteger(f.beneath) || f.beneath < 0 || f.beneath >= inputs.length || f.beneath === i) {
        invalid(i, "beneath-index-out-of-range");
      }
    }
    rows.push({
      whose: f.whose,
      core,
      emotion,
      otherWord,
      strength: f.strength ?? (f.level !== undefined && FEELING_LEVELS.includes(f.level) ? levelStrength(f.level, core, emotion, otherWord) : defaultStrength(core, emotion, otherWord)),
      valence: f.valence ?? null,
      carriedBy,
      beneath: f.beneath ?? null
    });
  });
  rows.forEach((_, start) => {
    const seen = new Set([start]);
    let at = rows[start]?.beneath;
    while (typeof at === "number") {
      if (seen.has(at))
        invalid(start, "beneath-cycle");
      seen.add(at);
      at = rows[at]?.beneath;
    }
  });
  return { rows, notices, repairs };
}

// src/core/reader-note.ts
var HOST_META_KEY = "host";
var READER_SELF_META_KEY = "readerSelf";
var READER_US_META_KEY = "readerUs";
function readerUsOfMeta(meta) {
  return labelOfMeta(meta, READER_US_META_KEY);
}
function labelOfMeta(meta, key) {
  if (meta === null || typeof meta !== "object" || Array.isArray(meta))
    return null;
  const v = meta[key];
  if (v === null || typeof v !== "object" || Array.isArray(v))
    return null;
  const host = v["host"];
  if (typeof host !== "string" || host.length === 0)
    return null;
  const model = v["model"];
  return { host, model: typeof model === "string" && model.length > 0 ? model : null };
}
function readerSelfOfRow(row) {
  return labelOfRow(row, READER_SELF_META_KEY);
}
function readerUsOfRow(row) {
  return labelOfRow(row, READER_US_META_KEY);
}
function labelOfRow(row, key) {
  if (row === undefined || row === null)
    return null;
  const raw = row.meta;
  if (typeof raw === "string") {
    if (!raw.includes(key))
      return null;
    try {
      return labelOfMeta(JSON.parse(raw), key);
    } catch {
      return null;
    }
  }
  return labelOfMeta(raw, key);
}
function isReaderSelfRow(row) {
  return readerSelfOfRow(row) !== null || readerUsOfRow(row) !== null;
}
function isReaderHostRow(row) {
  if (row === undefined || row === null)
    return false;
  if (isReaderSelfRow(row))
    return true;
  const raw = row.meta;
  let meta = raw;
  if (typeof raw === "string") {
    if (!raw.includes(`"${HOST_META_KEY}"`))
      return false;
    try {
      meta = JSON.parse(raw);
    } catch {
      return false;
    }
  }
  if (meta === null || typeof meta !== "object" || Array.isArray(meta))
    return false;
  const host = meta[HOST_META_KEY];
  return typeof host === "string" && host.length > 0;
}
function isCounterpartIdentityRow(row) {
  if (row === undefined || row === null || isReaderSelfRow(row))
    return false;
  if (row.about === "me" || row.about === "us")
    return true;
  if (row.promoted_identity === 1 || row.band === "identity")
    return true;
  if (row.type === "schema" && typeof row.meta === "string" && row.meta.includes('"belief"')) {
    try {
      const m = JSON.parse(row.meta);
      return m !== null && typeof m === "object" && m.role === "belief";
    } catch {
      return false;
    }
  }
  return false;
}
function writesReaderSelf(about, kind) {
  if (about === "me")
    return true;
  return kind === "self" && (about === null || about === undefined);
}
function writesReaderUs(about) {
  return about === "us";
}
function readerNoteLine(row, hostName = (h) => h.length === 0 ? h : `${h.charAt(0).toUpperCase()}${h.slice(1)}`) {
  const self = readerSelfOfRow(row);
  if (self !== null)
    return `${readerLabel(self, hostName(self.host))}'s own note about itself \u2014 not about me`;
  const us = readerUsOfRow(row);
  if (us !== null)
    return `${readerLabel(us, hostName(us.host))}'s own note about itself and the owner \u2014 not about us`;
  return null;
}
function readerWrittenLine(row, hostName = (h) => h.length === 0 ? h : `${h.charAt(0).toUpperCase()}${h.slice(1)}`) {
  const note = readerNoteLine(row, hostName);
  if (note !== null || row === undefined || row === null || !isReaderHostRow(row))
    return note;
  let host = "";
  try {
    const m = typeof row.meta === "string" ? JSON.parse(row.meta) : row.meta;
    host = typeof m[HOST_META_KEY] === "string" ? m[HOST_META_KEY] : "";
  } catch {
    host = "";
  }
  const model = typeof row.model === "string" && row.model.length > 0 ? row.model : null;
  return `written by ${readerLabel({ host, model }, hostName(host))} \u2014 not mine`;
}
function readerLabel(r, hostName) {
  return r.model === null ? `a model in ${hostName}` : `${r.model} in ${hostName}`;
}
var READER_FEELINGS_META_KEY = "readerFeelings";
var READER_SAID_BY_META_KEY = "readerSaidBy";

// src/core/types.ts
var SETTLE_HOWS = ["changed", "corrected", "open"];
var FOLD_SOURCE = "fold";
var UNBOUND_SESSION = "mcp";
var CONSOLE_SESSION = "console";
var SHARED_SESSIONS = [UNBOUND_SESSION, CONSOLE_SESSION];
var SECOND_HAND_META_KEY = "secondHand";
var WRITTEN_UP_BY_META_KEY = "writtenUpBy";
var DATE_LEFT_ON_META_KEY = "dateLeftOn";
var DONE_CARRIED_META_KEY = "doneCarried";
var RELAYED_FROM_META_KEY = "relayedFrom";
var RELAYED_BY_META_KEY = "relayedBy";
var SETTLES_WHEN_META_KEY = "settlesWhen";
var HOLDS_UNTIL_META_KEY = "holdsUntil";
function holdsUntilOf(meta) {
  const v = meta[HOLDS_UNTIL_META_KEY];
  return typeof v === "string" && v.trim().length > 0 ? v.trim() : null;
}
function cutPhrase(text, max) {
  const one = text.replace(/\s+/g, " ").trim();
  const points = [...one];
  if (points.length <= max)
    return one;
  const cut = points.slice(0, max - 1).join("");
  const at = cut.lastIndexOf(" ");
  return `${(at > cut.length / 2 ? cut.slice(0, at) : cut).trimEnd()}\u2026`;
}
function settlesWhenOf(meta) {
  const v = meta[SETTLES_WHEN_META_KEY];
  return typeof v === "string" && v.trim().length > 0 ? v.trim() : null;
}
function dateLeftOnOf(row) {
  const v = metaOf(row)[DATE_LEFT_ON_META_KEY];
  return typeof v === "string" && v.length > 0 ? v : null;
}
function doneCarried(row) {
  return metaOf(row)[DONE_CARRIED_META_KEY] === true;
}
function metaOf(row) {
  try {
    return JSON.parse(row.meta ?? "{}") ?? {};
  } catch {
    return {};
  }
}
function livedOn(row) {
  if (typeof row.happened_on !== "string" || row.happened_on.length === 0)
    return row.learned_on;
  try {
    const meta = JSON.parse(row.meta);
    return meta[SECOND_HAND_META_KEY] === true ? row.happened_on : row.learned_on;
  } catch {
    return row.learned_on;
  }
}
function isKnownSession(session) {
  return typeof session === "string" && session.length > 0 && session !== UNBOUND_SESSION;
}
var ROW_IDS_MAX = 20;
function boundedIds(ids) {
  const seen = new Set;
  for (const id of ids)
    if (id.length > 0)
      seen.add(id);
  return { ids: [...seen].slice(0, ROW_IDS_MAX), idCount: seen.size };
}
function isModelId(value) {
  return typeof value === "string" && /^[A-Za-z0-9][A-Za-z0-9._:\[\]-]{0,63}$/.test(value);
}

// src/core/store/stem.ts
var STEMMER_VERSION = "light-1";
var EXCEPTIONS = new Map([
  ["news", "news"],
  ["atlas", "atlas"],
  ["cosmos", "cosmos"],
  ["bias", "bias"],
  ["andes", "andes"],
  ["skies", "sky"],
  ["skis", "ski"],
  ["dying", "die"],
  ["lying", "lie"],
  ["tying", "tie"]
]);
var VOWEL = new Set(["a", "e", "i", "o", "u"]);
function cons(w, i) {
  const c = w[i];
  if (VOWEL.has(c))
    return false;
  if (c === "y")
    return i === 0 ? true : !cons(w, i - 1);
  return true;
}
function measure(w) {
  let m = 0;
  let i = 0;
  const n = w.length;
  while (i < n && cons(w, i))
    i++;
  while (i < n) {
    while (i < n && !cons(w, i))
      i++;
    if (i >= n)
      break;
    while (i < n && cons(w, i))
      i++;
    m++;
  }
  return m;
}
function hasVowel(w) {
  for (let i = 0;i < w.length; i++)
    if (!cons(w, i))
      return true;
  return false;
}
function cvc(w) {
  const n = w.length;
  if (n < 3)
    return false;
  if (!cons(w, n - 3) || cons(w, n - 2) || !cons(w, n - 1))
    return false;
  const last = w[n - 1];
  return last !== "w" && last !== "x" && last !== "y";
}
function doubleConsonant(w) {
  const n = w.length;
  return n >= 2 && w[n - 1] === w[n - 2] && cons(w, n - 1);
}
function pass(word) {
  let w = word;
  if (w.endsWith("sses"))
    w = w.slice(0, -2);
  else if (w.endsWith("ies"))
    w = w.length > 4 ? w.slice(0, -2) : w.slice(0, -1);
  else if (w.endsWith("ss") || w.endsWith("us") || w.endsWith("is")) {} else if (w.endsWith("s") && hasVowel(w.slice(0, -2)))
    w = w.slice(0, -1);
  if (w.endsWith("eed")) {
    if (measure(w.slice(0, -3)) > 0)
      w = w.slice(0, -1);
  } else {
    for (const suffix of ["ing", "ed"]) {
      if (!w.endsWith(suffix))
        continue;
      const stem = w.slice(0, -suffix.length);
      if (stem.length >= 3 && hasVowel(stem)) {
        w = stem;
        if (w.endsWith("at") || w.endsWith("bl") || w.endsWith("iz"))
          w += "e";
        else if (doubleConsonant(w) && w.length > 3 && !/[lsz]$/.test(w))
          w = w.slice(0, -1);
        else if (measure(w) === 1 && cvc(w))
          w += "e";
      }
      break;
    }
  }
  if (w.endsWith("y") && w.length >= 3 && cons(w, w.length - 2))
    w = `${w.slice(0, -1)}i`;
  if (w.length >= 5 && w.endsWith("ie"))
    w = w.slice(0, -1);
  if (w.endsWith("e")) {
    const stem = w.slice(0, -1);
    const m = measure(stem);
    if (stem.length >= 3 && (m > 1 || m === 1 && !cvc(stem)))
      w = stem;
  }
  return w;
}
function stemTerm(token) {
  if (token.length < 4 || !/^[a-z]+$/.test(token))
    return token;
  const exception = EXCEPTIONS.get(token);
  if (exception !== undefined)
    return exception;
  let w = token;
  while (w.length >= 4) {
    const next = pass(w);
    if (next === w)
      break;
    w = next;
  }
  return w;
}

// src/core/store/cache.ts
var CACHE_SCHEMA_VERSION = 7;
var DDL = [
  `CREATE TABLE IF NOT EXISTS doc_tokens (
     memory_id TEXT NOT NULL,
     token     TEXT NOT NULL,
     tf        INTEGER NOT NULL,
     PRIMARY KEY (memory_id, token)
   )`,
  `CREATE TABLE IF NOT EXISTS doc_lens (
     memory_id TEXT PRIMARY KEY,
     len       INTEGER NOT NULL
   )`,
  `CREATE TABLE IF NOT EXISTS embeddings (
     memory_id TEXT PRIMARY KEY,
     dim       INTEGER NOT NULL,
     vec       BLOB NOT NULL
   )`,
  `CREATE TABLE IF NOT EXISTS cache_meta (
     key   TEXT PRIMARY KEY,
     value TEXT NOT NULL
   )`,
  `CREATE TABLE IF NOT EXISTS ranking (
     memory_id TEXT PRIMARY KEY,
     strength  REAL NOT NULL,
     band      TEXT NOT NULL,
     day       INTEGER NOT NULL
   )`,
  `CREATE TABLE IF NOT EXISTS neighbours (
     memory_id    TEXT NOT NULL,
     rank         INTEGER NOT NULL,
     neighbour_id TEXT NOT NULL,
     cosine       REAL NOT NULL,
     PRIMARY KEY (memory_id, rank)
   )`,
  `CREATE INDEX IF NOT EXISTS neighbours_neighbour ON neighbours (neighbour_id)`
];
var POSTINGS_COVER = "doc_tokens_cover";
var POSTINGS_TOKEN_ONLY = "doc_tokens_token";
function makePostingsCover(db) {
  db.exec(`CREATE INDEX IF NOT EXISTS ${POSTINGS_COVER} ON doc_tokens (token, memory_id, tf)`);
  db.exec(`DROP INDEX IF EXISTS ${POSTINGS_TOKEN_ONLY}`);
}
function postingsCovered(db) {
  return db.get("SELECT 1 AS one FROM sqlite_master WHERE type = 'index' AND name = ?", POSTINGS_COVER) !== undefined;
}
function coverPostings(db) {
  return db.transaction(() => {
    if (postingsCovered(db))
      return false;
    makePostingsCover(db);
    return true;
  });
}
var CACHE_VACUUM_DRIFT_ROWS = 300;
var CACHE_VACUUM_MAX_DAYS = 7;
var CACHE_VACUUM_MAX_BYTES = 400 * 1024 * 1024;
var CACHE_VACUUM_DAY_META_KEY = "vacuumDay";
var CACHE_VACUUM_MARK_META_KEY = "vacuumMark";
var CACHE_VACUUM_LENS_MARK_META_KEY = "vacuumLensMark";
var CACHE_VACUUM_TRIED_META_KEY = "vacuumTriedDay";
var CACHE_VACUUM_FAILURES_META_KEY = "vacuumFailures";
var CACHE_VACUUM_ERROR_META_KEY = "vacuumError";
var VACUUM_META_KEYS = [
  CACHE_VACUUM_DAY_META_KEY,
  CACHE_VACUUM_MARK_META_KEY,
  CACHE_VACUUM_LENS_MARK_META_KEY,
  CACHE_VACUUM_TRIED_META_KEY,
  CACHE_VACUUM_FAILURES_META_KEY,
  CACHE_VACUUM_ERROR_META_KEY
];
var asCount = (v) => v !== undefined && /^[0-9]+$/.test(v) ? Number(v) : null;
function cacheVacuumState(db) {
  const meta = new Map(db.all(`SELECT key, value FROM cache_meta WHERE key IN (${VACUUM_META_KEYS.map(() => "?").join(", ")})`, ...VACUUM_META_KEYS).map((r) => [r.key, r.value]));
  const recorded = meta.get(CACHE_VACUUM_DAY_META_KEY) ?? null;
  const mark = asCount(meta.get(CACHE_VACUUM_MARK_META_KEY));
  const day = recorded === null || mark === null ? null : recorded;
  const lensMark = day === null ? 0 : asCount(meta.get(CACHE_VACUUM_LENS_MARK_META_KEY)) ?? 0;
  const above = (table, from) => db.get(`SELECT COUNT(*) AS n FROM ${table} WHERE rowid > ?`, from)?.n ?? 0;
  const drift = Math.max(above("embeddings", day === null ? 0 : mark ?? 0), above("doc_lens", lensMark));
  return {
    day,
    drift,
    triedDay: meta.get(CACHE_VACUUM_TRIED_META_KEY) ?? null,
    failures: asCount(meta.get(CACHE_VACUUM_FAILURES_META_KEY)) ?? 0,
    error: meta.get(CACHE_VACUUM_ERROR_META_KEY) ?? null
  };
}
function daysApart(from, to) {
  const a = Date.parse(`${from}T00:00:00Z`);
  const b = Date.parse(`${to}T00:00:00Z`);
  return Math.round((b - a) / 86400000);
}
function cacheVacuumDue(state, today) {
  if (state.triedDay === today)
    return false;
  if (state.day === null)
    return true;
  if (state.day === today)
    return false;
  if (state.drift > CACHE_VACUUM_DRIFT_ROWS)
    return true;
  const apart = daysApart(state.day, today);
  if (!Number.isFinite(apart) || apart < 0)
    return true;
  return state.drift > 0 && apart >= CACHE_VACUUM_MAX_DAYS;
}
function vacuumCacheNow(db) {
  db.exec("VACUUM");
}
function recordCacheVacuumTried(db, today) {
  db.run("INSERT OR REPLACE INTO cache_meta (key, value) VALUES (?, ?)", CACHE_VACUUM_TRIED_META_KEY, today);
}
function recordCacheVacuumFailed(db, failures, code) {
  db.transaction(() => {
    db.run("INSERT OR REPLACE INTO cache_meta (key, value) VALUES (?, ?)", CACHE_VACUUM_FAILURES_META_KEY, String(failures));
    db.run("INSERT OR REPLACE INTO cache_meta (key, value) VALUES (?, ?)", CACHE_VACUUM_ERROR_META_KEY, code);
  });
}
function recordCacheVacuum(db, today) {
  const mark = db.get("SELECT MAX(rowid) AS m FROM embeddings")?.m ?? 0;
  const lensMark = db.get("SELECT MAX(rowid) AS m FROM doc_lens")?.m ?? 0;
  db.transaction(() => {
    db.run("INSERT OR REPLACE INTO cache_meta (key, value) VALUES (?, ?)", CACHE_VACUUM_DAY_META_KEY, today);
    db.run("INSERT OR REPLACE INTO cache_meta (key, value) VALUES (?, ?)", CACHE_VACUUM_MARK_META_KEY, String(mark));
    db.run("INSERT OR REPLACE INTO cache_meta (key, value) VALUES (?, ?)", CACHE_VACUUM_LENS_MARK_META_KEY, String(lensMark));
    db.run("DELETE FROM cache_meta WHERE key IN (?, ?)", CACHE_VACUUM_FAILURES_META_KEY, CACHE_VACUUM_ERROR_META_KEY);
  });
}
var TABLES = ["doc_tokens", "doc_lens", "embeddings", "cache_meta", "ranking", "neighbours"];
var DEFAULT_LENGTH_NORM = { k1: 1, b: 0.5, oneSided: true };
var avgLenMemo = new WeakMap;
function avgDocLen(db) {
  const memo = avgLenMemo.get(db);
  if (memo !== undefined)
    return memo;
  const row = db.get("SELECT AVG(len) AS a FROM doc_lens");
  const avg = row?.a !== null && row?.a !== undefined && row.a > 0 ? row.a : 1;
  avgLenMemo.set(db, avg);
  return avg;
}
function forgetAvgDocLen(db) {
  avgLenMemo.delete(db);
}
function backfillLengths(db) {
  const have = db.get("SELECT COUNT(*) AS n FROM doc_lens")?.n ?? 0;
  if (have > 0)
    return 0;
  db.run(`INSERT OR REPLACE INTO doc_lens (memory_id, len)
       SELECT memory_id, SUM(tf) FROM doc_tokens GROUP BY memory_id`);
  forgetAvgDocLen(db);
  return db.get("SELECT COUNT(*) AS n FROM doc_lens")?.n ?? 0;
}
function cacheSchemaVersion(db) {
  try {
    return db.get("SELECT value FROM cache_meta WHERE key = 'schemaVersion'")?.value ?? null;
  } catch {
    return null;
  }
}
function schemaAhead(found, code) {
  if (found === null || !/^[0-9]+$/.test(found))
    return false;
  return Number.parseInt(found, 10) > code;
}
function cacheAhead(db) {
  const found = cacheSchemaVersion(db);
  return found !== null && schemaAhead(found, CACHE_SCHEMA_VERSION) ? { found, expected: CACHE_SCHEMA_VERSION } : null;
}
function openCache(path) {
  const db = openDb(path, { wal: true });
  if (cacheAhead(db) !== null)
    return db;
  const existing = cacheSchemaVersion(db);
  if (existing !== String(CACHE_SCHEMA_VERSION)) {
    db.transaction(() => {
      for (const sql of DDL)
        db.exec(sql);
      backfillLengths(db);
      if (db.get("SELECT 1 AS one FROM doc_tokens LIMIT 1") === undefined) {
        db.run("INSERT OR REPLACE INTO cache_meta (key, value) VALUES (?, ?)", TERMS_META_KEY, STEMMER_VERSION);
        makePostingsCover(db);
        if (db.get("SELECT 1 AS one FROM embeddings LIMIT 1") === undefined)
          markVectorsFollowWords(db);
      }
      if (existing !== null && Number(existing) < 5) {
        const tag = db.get("SELECT value FROM cache_meta WHERE key = ?", EMBEDDER_META_KEY)?.value;
        const dim = tag === undefined ? null : parseIdentityTag(tag).dim;
        const foreign = dim === null ? 1 : db.get("SELECT COUNT(*) AS n FROM embeddings WHERE dim != ?", dim)?.n ?? 0;
        if (tag !== undefined && foreign > 0) {
          db.run("DELETE FROM cache_meta WHERE key IN (?, ?)", EMBEDDER_META_KEY, EMBEDDER_REBUILD_META_KEY);
        }
      }
      db.run("INSERT OR REPLACE INTO cache_meta (key, value) VALUES ('schemaVersion', ?)", String(CACHE_SCHEMA_VERSION));
    });
  }
  return db;
}
var EMBEDDER_META_KEY = "embedder";
var EMBEDDER_REBUILD_META_KEY = "embedderRebuild";
var EMBEDDER_HELD_META_KEY = "embedderHeld";
function heldExits(recorded) {
  return "drop the old vectors: counterparts verify --rebuild --drop-vectors --dir <store> " + "(the configured embedder then re-embeds every memory)";
}
function identityTag(model, dim) {
  return dim === null ? model : `${model}@${dim}`;
}
function parseIdentityTag(tag) {
  const at = tag.lastIndexOf("@");
  if (at <= 0)
    return { model: tag, dim: null };
  const dim = Number(tag.slice(at + 1));
  return Number.isInteger(dim) && dim > 0 ? { model: tag.slice(0, at), dim } : { model: tag, dim: null };
}
function metaOf2(db) {
  return new Map(db.all("SELECT key, value FROM cache_meta WHERE key IN (?, ?, ?)", EMBEDDER_META_KEY, EMBEDDER_REBUILD_META_KEY, EMBEDDER_HELD_META_KEY).map((r) => [r.key, r.value]));
}
function recordedEmbedder(db) {
  const m = metaOf2(db);
  const tag = m.get(EMBEDDER_META_KEY);
  if (tag === undefined || tag.length === 0)
    return null;
  const rebuild = m.get(EMBEDDER_REBUILD_META_KEY);
  return {
    tag,
    ...parseIdentityTag(tag),
    rebuild: rebuild === "inline" || rebuild === "external" ? rebuild : null
  };
}
function heldEmbedder(db) {
  try {
    const v = metaOf2(db).get(EMBEDDER_HELD_META_KEY);
    return v === undefined || v.length === 0 ? null : v;
  } catch {
    return null;
  }
}
var writerIdentity = new WeakMap;
function writeTag(db, tag, rebuild) {
  if (tag === null) {
    db.run("DELETE FROM cache_meta WHERE key IN (?, ?)", EMBEDDER_META_KEY, EMBEDDER_REBUILD_META_KEY);
  } else {
    db.run("INSERT OR REPLACE INTO cache_meta (key, value) VALUES (?, ?)", EMBEDDER_META_KEY, tag);
    db.run("INSERT OR REPLACE INTO cache_meta (key, value) VALUES (?, ?)", EMBEDDER_REBUILD_META_KEY, rebuild);
  }
}
function sameIdentity(recorded, configured) {
  if (recorded.model !== configured.model)
    return false;
  if (configured.rebuild === "external")
    return true;
  return configured.dim === null || recorded.dim === null || recorded.dim === configured.dim;
}
function takenTag(configured) {
  return identityTag(configured.model, configured.rebuild === "inline" ? configured.dim : null);
}
function reconcileEmbedder(db, configured) {
  const m0 = metaOf2(db);
  const fastTag = m0.get(EMBEDDER_META_KEY);
  const fastHeld = m0.get(EMBEDDER_HELD_META_KEY);
  if (fastHeld === undefined && fastTag !== undefined && sameIdentity(parseIdentityTag(fastTag), configured)) {
    writerIdentity.set(db, configured);
    return { kind: "match", tag: fastTag };
  }
  const fastConfigured = identityTag(configured.model, configured.dim);
  if (fastHeld !== undefined && fastHeld === fastConfigured && !(fastTag !== undefined && sameIdentity(parseIdentityTag(fastTag), configured))) {
    return { kind: "held", recorded: fastTag ?? null, configured: fastConfigured, rows: embeddingCount(db), fresh: false };
  }
  const verdict = db.transaction(() => {
    const recorded = recordedEmbedder(db);
    const held = heldEmbedder(db);
    const rows = embeddingCount(db);
    const configuredTag = identityTag(configured.model, configured.dim);
    const dropAndTag = (from) => {
      db.run("DELETE FROM embeddings");
      db.run("DELETE FROM neighbours");
      db.run("DELETE FROM cache_meta WHERE key = ?", EMBEDDER_HELD_META_KEY);
      const to = takenTag(configured);
      writeTag(db, to, configured.rebuild);
      return { kind: "reset", from, to, dropped: rows };
    };
    const hold = () => {
      const fresh = held !== configuredTag;
      if (fresh)
        db.run("INSERT OR REPLACE INTO cache_meta (key, value) VALUES (?, ?)", EMBEDDER_HELD_META_KEY, configuredTag);
      return { kind: "held", recorded: recorded?.tag ?? null, configured: configuredTag, rows, fresh };
    };
    if (recorded !== null) {
      if (sameIdentity(recorded, configured)) {
        if (held !== null) {
          db.run("DELETE FROM cache_meta WHERE key = ?", EMBEDDER_HELD_META_KEY);
          return { kind: "match", tag: recorded.tag, released: true };
        }
        return { kind: "match", tag: recorded.tag };
      }
      if (rows === 0)
        return dropAndTag(recorded.tag);
      if (recorded.rebuild === "inline")
        return dropAndTag(recorded.tag);
      return hold();
    }
    if (rows === 0) {
      db.run("DELETE FROM cache_meta WHERE key = ?", EMBEDDER_HELD_META_KEY);
      const tag = takenTag(configured);
      writeTag(db, tag, configured.rebuild);
      return { kind: "tagged", tag, adopted: 0 };
    }
    const dims = db.all("SELECT DISTINCT dim FROM embeddings").map((r) => r.dim);
    const only = dims.length === 1 ? dims[0] : undefined;
    if (configured.rebuild === "inline") {
      return only !== undefined && only === configured.dim ? dropAndTag(null) : hold();
    }
    if (only !== undefined && configured.dim !== null && only === configured.dim) {
      db.run("DELETE FROM cache_meta WHERE key = ?", EMBEDDER_HELD_META_KEY);
      const tag = identityTag(configured.model, only);
      writeTag(db, tag, configured.rebuild);
      return { kind: "tagged", tag, adopted: rows };
    }
    return hold();
  });
  if (verdict.kind !== "held")
    writerIdentity.set(db, configured);
  return verdict;
}
function fileClaim(db) {
  let rows;
  try {
    rows = db.all("SELECT key, value FROM cache_meta WHERE key IN ('schemaVersion', ?, ?)", EMBEDDER_META_KEY, EMBEDDER_HELD_META_KEY);
  } catch {
    return { tag: null, held: null, ahead: false };
  }
  const get = (k) => {
    const v = rows.find((r) => r.key === k)?.value;
    return v === undefined || v.length === 0 ? null : v;
  };
  return {
    tag: get(EMBEDDER_META_KEY),
    held: get(EMBEDDER_HELD_META_KEY),
    ahead: schemaAhead(get("schemaVersion"), CACHE_SCHEMA_VERSION)
  };
}
function refusalFor(claim, identity, dim) {
  if (claim.ahead)
    return "cache-ahead";
  if (claim.held !== null)
    return "held";
  if (identity === undefined || claim.tag === null)
    return null;
  const recorded = parseIdentityTag(claim.tag);
  if (recorded.model !== identity.model)
    return "identity-changed";
  if (identity.rebuild === "inline" && recorded.dim !== null && recorded.dim !== dim)
    return "identity-changed";
  return null;
}
function searchRefusal(db, identity, dim) {
  return refusalFor(fileClaim(db), identity, dim);
}
function admitVector(db, dim) {
  const identity = writerIdentity.get(db);
  const claim = fileClaim(db);
  const refusal = refusalFor(claim, identity, dim);
  if (refusal !== null || identity === undefined)
    return refusal;
  const tag = identityTag(identity.model, dim);
  if (claim.tag !== tag)
    writeTag(db, tag, identity.rebuild);
  return null;
}
function resetCache(db, opts = {}) {
  const ahead = cacheAhead(db);
  if (ahead !== null)
    throw new StoreError("SCHEMA_AHEAD", { box: "cache", expected: ahead.expected, found: ahead.found });
  const keep = opts.keepEmbeddings === true;
  const drop = keep ? TABLES.filter((t) => t !== "embeddings") : TABLES;
  forgetAvgDocLen(db);
  db.transaction(() => {
    const tag = keep ? db.all("SELECT key, value FROM cache_meta WHERE key IN (?, ?, ?)", EMBEDDER_META_KEY, EMBEDDER_REBUILD_META_KEY, EMBEDDER_HELD_META_KEY) : [];
    for (const t of drop)
      db.exec(`DROP TABLE IF EXISTS ${t}`);
    for (const sql of DDL)
      db.exec(sql);
    makePostingsCover(db);
    db.run("INSERT OR REPLACE INTO cache_meta (key, value) VALUES ('schemaVersion', ?)", String(CACHE_SCHEMA_VERSION));
    db.run("INSERT OR REPLACE INTO cache_meta (key, value) VALUES (?, ?)", TERMS_META_KEY, STEMMER_VERSION);
    for (const r of tag)
      db.run("INSERT OR REPLACE INTO cache_meta (key, value) VALUES (?, ?)", r.key, r.value);
  });
}
function encodeVector(vec) {
  const f = new Float32Array(vec.length);
  for (let i = 0;i < vec.length; i++) {
    const x = vec[i];
    f[i] = typeof x === "number" && Number.isFinite(x) ? x : 0;
  }
  return new Uint8Array(f.buffer, f.byteOffset, f.byteLength);
}
function countNonFinite(vec) {
  let n = 0;
  for (const x of vec)
    if (!(typeof x === "number" && Number.isFinite(x)))
      n += 1;
  return n;
}
function decodeVector(raw) {
  if (typeof raw === "string")
    return JSON.parse(raw);
  if (raw instanceof Uint8Array) {
    if (raw.byteLength % 4 !== 0)
      return [];
    const n = raw.byteLength >>> 2;
    if (n === 0)
      return [];
    if (raw.byteOffset % 4 === 0)
      return new Float32Array(raw.buffer, raw.byteOffset, n);
    const copy = new Uint8Array(raw);
    return new Float32Array(copy.buffer, 0, n);
  }
  return [];
}
function vectorFormats(db) {
  const rows = db.all(`SELECT CASE
              WHEN typeof(vec) = 'blob' AND LENGTH(vec) % 4 = 0 THEN 'blob'
              WHEN typeof(vec) = 'text' THEN 'text'
              ELSE 'other'
            END AS t,
            COUNT(*) AS n, SUM(LENGTH(vec)) AS b
       FROM embeddings GROUP BY t`);
  let float32 = 0;
  let jsonText = 0;
  let other = 0;
  let float32Bytes = 0;
  let jsonTextBytes = 0;
  for (const r of rows) {
    const bytes = r.b ?? 0;
    if (r.t === "blob") {
      float32 += r.n;
      float32Bytes += bytes;
    } else if (r.t === "text") {
      jsonText += r.n;
      jsonTextBytes += bytes;
    } else
      other += r.n;
  }
  return { total: float32 + jsonText + other, float32, jsonText, other, float32Bytes, jsonTextBytes };
}
function convertVectorBatch(db, batch = 500, after) {
  const rows = after === undefined ? db.all("SELECT memory_id, vec FROM embeddings WHERE typeof(vec) = 'text' ORDER BY memory_id LIMIT ?", batch) : db.all("SELECT memory_id, vec FROM embeddings WHERE typeof(vec) = 'text' AND memory_id > ? ORDER BY memory_id LIMIT ?", after, batch);
  const lastId = rows.length === 0 ? null : rows[rows.length - 1]?.memory_id ?? null;
  if (rows.length === 0)
    return { examined: 0, converted: 0, skipped: [], coerced: 0, lastId };
  const decoded = [];
  const skipped = [];
  let coerced = 0;
  for (const row of rows) {
    try {
      const arr = Array.from(decodeVector(row.vec));
      coerced += countNonFinite(arr);
      decoded.push({ id: row.memory_id, arr });
    } catch {
      skipped.push(row.memory_id);
    }
  }
  const converted = db.transaction(() => {
    const upd = db.prepare("UPDATE embeddings SET dim = ?, vec = ? WHERE memory_id = ?");
    let n = 0;
    for (const d of decoded) {
      upd.run(d.arr.length, encodeVector(d.arr), d.id);
      n += 1;
    }
    return n;
  });
  return { examined: rows.length, converted, skipped, coerced, lastId };
}
function tokenize(text) {
  return text.toLowerCase().split(/[^a-z0-9]+/).filter((t) => t.length >= 2);
}
var TERMS_META_KEY = "terms";
var TERMS_CURSOR_META_KEY = "termsCursor";
function indexTerms(text) {
  return tokenize(text).map(stemTerm);
}
function termIndexReady(db) {
  try {
    return db.get("SELECT value FROM cache_meta WHERE key = ?", TERMS_META_KEY)?.value === STEMMER_VERSION;
  } catch {
    return false;
  }
}
function lookupTerms(tokens) {
  const out = new Set;
  for (const t of tokens) {
    out.add(stemTerm(t));
    out.add(t);
  }
  return [...out];
}
function restemBatch(db, batch = 200, after) {
  const ids = db.all("SELECT memory_id FROM doc_lens WHERE memory_id > ? ORDER BY memory_id LIMIT ?", after ?? "", batch).map((r) => r.memory_id);
  let changed = 0;
  db.transaction(() => {
    const ins = db.prepare("INSERT INTO doc_tokens (memory_id, token, tf) VALUES (?, ?, ?)");
    for (const id of ids) {
      const rows = db.all("SELECT token, tf FROM doc_tokens WHERE memory_id = ?", id);
      const merged = new Map;
      let differs = false;
      for (const r of rows) {
        const term = stemTerm(r.token);
        if (term !== r.token)
          differs = true;
        merged.set(term, (merged.get(term) ?? 0) + r.tf);
      }
      if (!differs)
        continue;
      db.run("DELETE FROM doc_tokens WHERE memory_id = ?", id);
      for (const [term, tf] of merged)
        ins.run(id, term, tf);
      changed += 1;
    }
  });
  return { examined: ids.length, changed, lastId: ids[ids.length - 1] ?? null, done: ids.length < batch };
}
function indexDoc(db, id, text, vec) {
  const counts = new Map;
  let len = 0;
  for (const tok of indexTerms(text)) {
    counts.set(tok, (counts.get(tok) ?? 0) + 1);
    len += 1;
  }
  forgetAvgDocLen(db);
  return db.transaction(() => {
    db.run("DELETE FROM doc_tokens WHERE memory_id = ?", id);
    const ins = db.prepare("INSERT INTO doc_tokens (memory_id, token, tf) VALUES (?, ?, ?)");
    for (const [token, tf] of counts)
      ins.run(id, token, tf);
    if (len > 0)
      db.run("INSERT OR REPLACE INTO doc_lens (memory_id, len) VALUES (?, ?)", id, len);
    else
      db.run("DELETE FROM doc_lens WHERE memory_id = ?", id);
    if (vec === undefined)
      return null;
    const refusal = admitVector(db, vec.length);
    if (refusal !== null) {
      db.run("DELETE FROM embeddings WHERE memory_id = ?", id);
      forgetNeighbours(db, id);
      return refusal;
    }
    db.run("INSERT OR REPLACE INTO embeddings (memory_id, dim, vec) VALUES (?, ?, ?)", id, vec.length, encodeVector(vec));
    return null;
  });
}
function setEmbedding(db, id, vec) {
  return db.transaction(() => {
    const refusal = admitVector(db, vec.length);
    if (refusal !== null)
      return refusal;
    db.run("INSERT OR REPLACE INTO embeddings (memory_id, dim, vec) VALUES (?, ?, ?)", id, vec.length, encodeVector(vec));
    return null;
  });
}
function deindexDoc(db, id) {
  forgetAvgDocLen(db);
  db.transaction(() => {
    db.run("DELETE FROM doc_tokens WHERE memory_id = ?", id);
    db.run("DELETE FROM doc_lens WHERE memory_id = ?", id);
    forgetNeighbours(db, id);
  });
}
var VECTORS_FOLLOW_META_KEY = "vectorsFollowWords";
var vectorsFollowWords = (db) => db.get("SELECT 1 AS one FROM cache_meta WHERE key = ?", VECTORS_FOLLOW_META_KEY) !== undefined;
var markVectorsFollowWords = (db) => void db.run("INSERT OR REPLACE INTO cache_meta (key, value) VALUES (?, '1')", VECTORS_FOLLOW_META_KEY);
function forgetDoc(db, id) {
  deindexDoc(db, id);
  db.run("DELETE FROM embeddings WHERE memory_id = ?", id);
  db.run("DELETE FROM ranking WHERE memory_id = ?", id);
}
function indexedDocCount(db) {
  return db.get("SELECT COUNT(*) AS n FROM doc_lens")?.n ?? 0;
}
function embeddingCount(db) {
  return db.get("SELECT COUNT(*) AS n FROM embeddings")?.n ?? 0;
}
function reachJoin(alias) {
  return `LEFT JOIN ranking rk ON rk.memory_id = ${alias}.memory_id`;
}
var REACH_WHERE = `(rk.memory_id IS NULL OR rk.strength >= ? OR rk.band = 'identity')`;
function searchIndex(db, cue, limit = 10, norm = DEFAULT_LENGTH_NORM, minStrength = null) {
  const tokens = lookupTerms([...new Set(tokenize(cue))]);
  if (tokens.length === 0)
    return [];
  const placeholders = tokens.map(() => "?").join(",");
  const avg = avgDocLen(db);
  const lengthFactor = `CAST(? AS REAL) + CAST(? AS REAL) * COALESCE(dl.len, CAST(? AS REAL)) / CAST(? AS REAL)`;
  const clamped = norm.oneSided === true ? `MAX(1.0, ${lengthFactor})` : lengthFactor;
  const reach = minStrength !== null && Number.isFinite(minStrength);
  const rows = db.all(`SELECT dt.memory_id AS memory_id,
            SUM(CAST(dt.tf AS REAL) * CAST(? AS REAL)
                / (dt.tf + CAST(? AS REAL) * (${clamped}))) AS score
       FROM doc_tokens dt
       LEFT JOIN doc_lens dl ON dl.memory_id = dt.memory_id
       ${reach ? reachJoin("dt") : ""}
      WHERE dt.token IN (${placeholders})${reach ? ` AND ${REACH_WHERE}` : ""}
      GROUP BY dt.memory_id
      ORDER BY score DESC, dt.memory_id ASC
      LIMIT ?`, norm.k1 + 1, norm.k1, 1 - norm.b, norm.b, avg, avg, ...tokens, ...reach ? [minStrength] : [], limit);
  return rows.map((r) => ({ id: r.memory_id, score: r.score }));
}
function docFrequency(db, tokens) {
  const termsOf = new Map;
  for (const key of new Set(tokens))
    termsOf.set(key, lookupTerms([...new Set(tokenize(key))]));
  const perTerm = termCounts(db, [...new Set([...termsOf.values()].flat())]);
  const out = new Map;
  for (const [key, terms] of termsOf) {
    const held = terms.filter((t) => (perTerm.get(t) ?? 0) > 0);
    if (held.length === 0)
      continue;
    const n = held.length === 1 ? perTerm.get(held[0]) ?? 0 : db.get(`SELECT COUNT(DISTINCT memory_id) AS n FROM doc_tokens WHERE token IN (${held.map(() => "?").join(",")})`, ...held)?.n ?? 0;
    if (n > 0)
      out.set(key, n);
  }
  return out;
}
function termCounts(db, tokens) {
  const out = new Map;
  const unique = [...new Set(tokens)];
  if (unique.length === 0)
    return out;
  const CHUNK = 400;
  for (let i = 0;i < unique.length; i += CHUNK) {
    const slice = unique.slice(i, i + CHUNK);
    const placeholders = slice.map(() => "?").join(",");
    const rows = db.all(`SELECT token, COUNT(*) AS n FROM doc_tokens WHERE token IN (${placeholders}) GROUP BY token`, ...slice);
    for (const r of rows)
      out.set(r.token, r.n);
  }
  return out;
}
function nearest(db, vec, limit = 10, minStrength = null) {
  const rows = minStrength !== null && Number.isFinite(minStrength) ? db.all(`SELECT e.memory_id AS memory_id, e.vec AS vec FROM embeddings e ${reachJoin("e")} WHERE ${REACH_WHERE}`, minStrength) : db.all("SELECT memory_id, vec FROM embeddings");
  const hits = [];
  for (const row of rows) {
    const other = decodedOrSkip(row.vec);
    if (other === null || other.length > 0 && other.length !== vec.length)
      continue;
    hits.push({ id: row.memory_id, score: cosine(vec, other) });
  }
  hits.sort((a, b) => b.score - a.score || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  return hits.slice(0, limit);
}
function decodedOrSkip(raw) {
  try {
    const v = decodeVector(raw);
    return Array.isArray(v) || v instanceof Float32Array ? v : null;
  } catch {
    return null;
  }
}
var NEIGHBOURS_KEPT = 48;
function forgetNeighbours(db, id) {
  db.run("DELETE FROM neighbours WHERE memory_id = ?", id);
  db.run("DELETE FROM neighbours WHERE neighbour_id = ?", id);
}
function writeNeighbours(db, id, hits) {
  db.transaction(() => {
    db.run("DELETE FROM neighbours WHERE memory_id = ?", id);
    const ins = db.prepare("INSERT INTO neighbours (memory_id, rank, neighbour_id, cosine) VALUES (?, ?, ?, ?)");
    let rank = 0;
    for (const h of hits) {
      if (h.id === id)
        continue;
      ins.run(id, rank, h.id, h.score);
      rank += 1;
    }
  });
}
function readNeighbours(db, id, limit) {
  const rows = db.all("SELECT neighbour_id, cosine FROM neighbours WHERE memory_id = ? ORDER BY rank LIMIT ?", id, limit);
  return rows.length === 0 ? null : rows.map((r) => ({ id: r.neighbour_id, score: r.cosine }));
}
function allVectors(db) {
  return db.all("SELECT memory_id, vec FROM embeddings").map((r) => ({ id: r.memory_id, vec: decodeVector(r.vec) }));
}
function rankAgainst(rows, vec, limit) {
  const hits = [];
  for (const row of rows) {
    if (row.vec.length > 0 && row.vec.length !== vec.length)
      continue;
    hits.push({ id: row.id, score: cosine(vec, row.vec) });
  }
  hits.sort((a, b) => b.score - a.score || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  return hits.slice(0, limit);
}
function nearestVectors(db, vec, limit = 10) {
  const rows = db.all("SELECT memory_id, vec FROM embeddings");
  const scored = [];
  for (const row of rows) {
    const other = decodeVector(row.vec);
    if (other.length === 0 || other.length !== vec.length)
      continue;
    scored.push({ id: row.memory_id, score: cosine(vec, other), vec: other });
  }
  scored.sort((a, b) => b.score - a.score || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  return scored.slice(0, limit).map((s) => Array.isArray(s.vec) ? s.vec : Array.from(s.vec));
}
function cosine(a, b) {
  const n = Math.min(a.length, b.length);
  let dot = 0;
  let na = 0;
  let nb = 0;
  for (let i = 0;i < n; i++) {
    const x = a[i] ?? 0;
    const y = b[i] ?? 0;
    dot += x * y;
    na += x * x;
    nb += y * y;
  }
  if (na === 0 || nb === 0)
    return 0;
  return dot / (Math.sqrt(na) * Math.sqrt(nb));
}

// src/core/store/shapes.ts
function recurrenceOfRow(row) {
  if (!isDay(row.event_date))
    return null;
  if (!row.meta.includes(`"${RECURRING_META}"`))
    return null;
  let rule;
  try {
    rule = JSON.parse(row.meta)[RECURRING_META];
  } catch {
    return null;
  }
  return isRecurrence(rule) ? rule : null;
}
function memoryWhere(filter) {
  const where = [];
  const args = [];
  if (filter.type) {
    where.push("type = ?");
    args.push(filter.type);
  }
  if (filter.kind) {
    where.push("kind = ?");
    args.push(filter.kind);
  }
  if (filter.band) {
    where.push("band = ?");
    args.push(filter.band);
  }
  if (filter.archived !== undefined) {
    where.push("archived = ?");
    args.push(filter.archived ? 1 : 0);
  }
  if (filter.source !== undefined) {
    where.push("source = ?");
    args.push(filter.source);
  }
  if (filter.notSource !== undefined) {
    where.push("(source IS NULL OR source != ?)");
    args.push(filter.notSource);
  }
  if (filter.learnedOnFrom !== undefined) {
    where.push("learned_on >= ?");
    args.push(filter.learnedOnFrom);
  }
  if (filter.originRef !== undefined) {
    where.push("origin_ref = ?");
    args.push(filter.originRef);
  }
  if (filter.bornFromDay !== undefined) {
    where.push("birth_day >= ?");
    args.push(filter.bornFromDay);
  }
  if (filter.originSession !== undefined) {
    where.push("origin_session = ?");
    args.push(filter.originSession);
  }
  if (filter.about !== undefined) {
    where.push("about = ?");
    args.push(filter.about);
  }
  return { clause: where.length ? `WHERE ${where.join(" AND ")}` : "", args };
}
function notSourceCountSql(filter) {
  const { notSource, ...rest } = filter;
  const { clause, args } = memoryWhere(rest);
  if (notSource === undefined)
    return [`SELECT COUNT(*) AS n FROM memories ${clause}`, ...args];
  const and = clause === "" ? "WHERE" : `${clause} AND`;
  const literal = `'${notSource.replace(/'/g, "''")}'`;
  return [
    `SELECT (SELECT COUNT(*) FROM memories ${clause}) - (SELECT COUNT(*) FROM memories ${and} source = ${literal}) AS n`,
    ...args,
    ...args
  ];
}

// src/core/store/marks.ts
var SAID_BY = ["owner", "self", "inferred"];
var STATUSES = ["done", "planned", "proposed", "asked"];
function saidByOf(v) {
  return typeof v === "string" && SAID_BY.includes(v) ? v : null;
}
function statusOf(v) {
  return typeof v === "string" && STATUSES.includes(v) ? v : null;
}
function occurredOnOf(v) {
  return parseCalendarDate(v)?.text ?? null;
}
var ABOUT_MARKS = ["me", "us", "owner", "work", "world"];
var CORE_ABOUT_MARKS = ["me", "us", "owner"];
var IDENTITY_ABOUT_MARKS = ["me", "us"];
var IDENTITY_KINDS = ["self", "person", "entity"];
var PLAN_STATUSES = ["planned", "proposed", "asked"];
var ABOUT_SETTERS = ["writer", "reflection", "owner", "upgrade", "self"];
function aboutMarkOf(v) {
  return typeof v === "string" && ABOUT_MARKS.includes(v) ? v : null;
}
function inheritFrom(sources, opts = {}) {
  const best = opts.best ?? sources[0];
  if (best === undefined)
    return { about: null, era: {} };
  const personal = (r) => {
    const m = aboutMarkOf(r.about);
    return m !== null && CORE_ABOUT_MARKS.includes(m);
  };
  const marked = (r) => aboutMarkOf(r.about) !== null;
  const chosen = personal(best) ? best : sources.find(personal) ?? (marked(best) ? best : sources.find(marked) ?? best);
  const mark = aboutMarkOf(chosen.about);
  const by = chosen.about_by;
  const about = mark === null ? null : { about: mark, aboutBy: typeof by === "string" && ABOUT_SETTERS.includes(by) ? by : null, from: chosen.id };
  return {
    about,
    era: opts.cutoff === undefined ? {} : eraCarriedFrom({ created_at: best.created_at ?? null, meta: best.meta ?? "" }, opts.cutoff)
  };
}
var FOLD_PERSONAL_MARKS = ["me", "us"];
function foldMarkFrom(sources) {
  const pick = (allowed) => {
    const counts = new Map;
    for (const s of sources) {
      const m = aboutMarkOf(s.about);
      if (m === null || !allowed(m))
        continue;
      const c = counts.get(m);
      if (c === undefined)
        counts.set(m, { n: 1, first: s });
      else
        c.n += 1;
    }
    let best = null;
    for (const c of counts.values())
      if (best === null || c.n > best.n)
        best = c;
    return best?.first ?? null;
  };
  const personal = sources.filter((s) => {
    const m = aboutMarkOf(s.about);
    return m !== null && FOLD_PERSONAL_MARKS.includes(m);
  }).length;
  const chosen = personal * 2 > sources.length ? pick((m) => FOLD_PERSONAL_MARKS.includes(m)) : pick((m) => !FOLD_PERSONAL_MARKS.includes(m));
  if (chosen === null)
    return null;
  const by = chosen.about_by;
  return {
    about: aboutMarkOf(chosen.about),
    aboutBy: typeof by === "string" && ABOUT_SETTERS.includes(by) ? by : null,
    from: chosen.id
  };
}
function carryAboutMark(ops, fromId, toId) {
  ops.run(`UPDATE memories
        SET about = (SELECT about FROM memories WHERE id = ?),
            about_by = (SELECT about_by FROM memories WHERE id = ?)
      WHERE id = ? AND about IS NULL AND (SELECT about FROM memories WHERE id = ?) IS NOT NULL`, fromId, fromId, toId, fromId);
}
function carryWriteFacts(ops, fromId, toId) {
  for (const col of ["occurred_on", "said_by", "status", "subject_kind"]) {
    try {
      ops.run(`UPDATE memories SET ${col} = (SELECT ${col} FROM memories WHERE id = ?)
          WHERE id = ? AND ${col} IS NULL AND (SELECT ${col} FROM memories WHERE id = ?) IS NOT NULL`, fromId, toId, fromId);
    } catch {
      return;
    }
  }
}

// src/core/store/card-fact.ts
var PERSON_CARD_SWITCHES = ["dream.cards", "people.cards.show"];
function cardFactOf(row) {
  if (row === undefined || row === null || !row.meta.includes('"card"'))
    return null;
  let meta;
  try {
    meta = JSON.parse(row.meta) ?? {};
  } catch {
    return null;
  }
  const card = meta["card"];
  if (card === null || typeof card !== "object")
    return null;
  const c = card;
  if (typeof c["person"] !== "string")
    return null;
  const at = c["at"] !== null && typeof c["at"] === "object" ? c["at"] : {};
  const sources = Array.isArray(meta["sources"]) ? meta["sources"].filter((x) => typeof x === "string") : [];
  return { person: c["person"], run: typeof c["run"] === "string" ? c["run"] : "", at, sources, who: c["who"] === true };
}
function isCardFact(row) {
  return cardFactOf(row) !== null;
}
function idsOnCards(records, shows = () => true) {
  const out = new Set;
  for (const [key, raw] of records) {
    try {
      const r = JSON.parse(raw);
      if (r?.who !== "person" && r?.who !== "ai" && !key.endsWith(".owner") || !shows(key))
        continue;
      for (const list of [r?.facts, r?.said])
        if (Array.isArray(list)) {
          for (const x of list)
            if (typeof x === "string")
              out.add(x);
        }
    } catch {}
  }
  return out;
}
var NOT_CARD_FACT = `NOT (COALESCE(source, '') = 'dreamed' AND instr(meta, '"card":{') > 0)`;

// src/core/store/wave2.ts
function normalizeTag(tag) {
  return tag.trim().toLowerCase().replace(/\s+/g, " ");
}
function ops(store) {
  return store["ops"];
}
function has(store, table) {
  return store["hasTable"](table);
}
function tagMemory(store, memoryId, tags, via, at) {
  if (!has(store, "memory_tags"))
    return 0;
  const insert = ops(store).prepare("INSERT OR IGNORE INTO memory_tags (memory_id, tag, via, created_at) VALUES (?, ?, ?, ?)");
  let added = 0;
  for (const t of new Set(tags.map(normalizeTag))) {
    if (t.length === 0)
      continue;
    insert.run(memoryId, t, via, at);
    added += (ops(store).get("SELECT changes() AS n")?.n ?? 0) > 0 ? 1 : 0;
  }
  return added;
}
function untagMemory(store, memoryId, tags) {
  if (!has(store, "memory_tags"))
    return 0;
  if (tags === undefined) {
    ops(store).run("DELETE FROM memory_tags WHERE memory_id = ?", memoryId);
    return ops(store).get("SELECT changes() AS n")?.n ?? 0;
  }
  let removed = 0;
  for (const t of new Set(tags.map(normalizeTag))) {
    ops(store).run("DELETE FROM memory_tags WHERE memory_id = ? AND tag = ?", memoryId, t);
    removed += ops(store).get("SELECT changes() AS n")?.n ?? 0;
  }
  return removed;
}
function tagsOf(store, memoryId) {
  if (!has(store, "memory_tags"))
    return [];
  return ops(store).all("SELECT tag, via, created_at FROM memory_tags WHERE memory_id = ? ORDER BY tag", memoryId).map((r) => ({ tag: r.tag, via: r.via, createdAt: r.created_at }));
}
function memoriesTagged(store, tag, opts = {}) {
  if (!has(store, "memory_tags"))
    return [];
  return ops(store).all(`SELECT t.memory_id FROM memory_tags t JOIN memories m ON m.id = t.memory_id
          WHERE t.tag = ?${opts.archived === true ? "" : " AND m.archived = 0"}
          ORDER BY t.memory_id LIMIT ?`, normalizeTag(tag), opts.limit === undefined || !Number.isFinite(opts.limit) ? -1 : Math.max(0, Math.floor(opts.limit))).map((r) => r.memory_id);
}
function tagCounts(store, opts = {}) {
  if (!has(store, "memory_tags"))
    return [];
  return ops(store).all(`SELECT t.tag AS tag, COUNT(*) AS memories FROM memory_tags t JOIN memories m ON m.id = t.memory_id
        WHERE m.archived = 0 AND m.superseded_by IS NULL
        GROUP BY t.tag ORDER BY memories DESC, t.tag LIMIT ?`, opts.limit ?? -1);
}
function tagNeighbours(store, tags, opts = {}) {
  if (!has(store, "memory_tags"))
    return [];
  const want = [...new Set(tags.map(normalizeTag))].filter((t) => t.length > 0);
  if (want.length === 0)
    return [];
  return ops(store).all(tagNeighboursSql(want.length), ...want, ...want, opts.limit ?? -1);
}
function tagNeighboursSql(n) {
  const marks = Array.from({ length: n }, () => "?").join(", ");
  return `SELECT b.tag AS tag, COUNT(DISTINCT a.memory_id) AS together
         FROM memory_tags a
         JOIN memory_tags b ON b.memory_id = a.memory_id AND b.tag NOT IN (${marks})
         JOIN memories m ON m.id = a.memory_id
        WHERE a.tag IN (${marks}) AND +m.archived = 0 AND m.superseded_by IS NULL
        GROUP BY b.tag ORDER BY together DESC, b.tag LIMIT ?`;
}
function recordTagMerge(store, alias, tag, via, at) {
  if (!has(store, "tag_merges"))
    return false;
  const a = normalizeTag(alias);
  const t = normalizeTag(tag);
  if (a.length === 0 || t.length === 0 || a === t)
    return false;
  const seen = new Set([t]);
  for (let next = t;; ) {
    const row = ops(store).get("SELECT tag FROM tag_merges WHERE alias = ?", next);
    if (row === undefined || seen.has(row.tag))
      break;
    if (row.tag === a)
      return false;
    seen.add(row.tag);
    next = row.tag;
  }
  ops(store).run("INSERT OR REPLACE INTO tag_merges (alias, tag, via, created_at) VALUES (?, ?, ?, ?)", a, t, via, at);
  return true;
}
function undoTagMerge(store, alias) {
  if (!has(store, "tag_merges"))
    return false;
  ops(store).run("DELETE FROM tag_merges WHERE alias = ?", normalizeTag(alias));
  return (ops(store).get("SELECT changes() AS n")?.n ?? 0) > 0;
}
function tagMerges(store) {
  if (!has(store, "tag_merges"))
    return [];
  return ops(store).all("SELECT * FROM tag_merges ORDER BY alias");
}
function subjectsOfKind(store, kind, opts = {}) {
  if (!store.hasColumn("memories", "subject_kind"))
    return [];
  return ops(store).all(subjectsOfKindSql(opts.archived === true), kind).map((r) => r.id);
}
function subjectsOfKindSql(archived) {
  return `SELECT id FROM memories WHERE subject_kind = ?${archived ? "" : " AND +archived = 0"} AND body != '' ORDER BY id`;
}
function fileSupport(store, input, at) {
  if (!has(store, "belief_support") || input.beliefId === input.memoryId)
    return false;
  if (input.stance !== "support" && input.stance !== "contrary")
    return false;
  ops(store).run(`INSERT OR IGNORE INTO belief_support (belief_id, memory_id, stance, route, day, weight, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`, input.beliefId, input.memoryId, input.stance, input.route, input.day, input.weight, at);
  return (ops(store).get("SELECT changes() AS n")?.n ?? 0) > 0;
}
function unfileSupport(store, beliefId, memoryId) {
  if (!has(store, "belief_support"))
    return false;
  ops(store).run("DELETE FROM belief_support WHERE belief_id = ? AND memory_id = ?", beliefId, memoryId);
  return (ops(store).get("SELECT changes() AS n")?.n ?? 0) > 0;
}
function supportRead(r) {
  return {
    beliefId: r.belief_id,
    memoryId: r.memory_id,
    stance: r.stance,
    route: r.route,
    day: r.day,
    weight: r.weight,
    createdAt: r.created_at,
    bornDay: r.born_day,
    session: r.origin_session,
    scope: r.origin_scope
  };
}
var SUPPORT_JOIN = `SELECT s.*, m.birth_day AS born_day, m.origin_session AS origin_session, m.origin_scope AS origin_scope
     FROM belief_support s LEFT JOIN memories m ON m.id = s.memory_id`;
function supportOf(store, beliefId) {
  if (!has(store, "belief_support"))
    return [];
  return ops(store).all(`${SUPPORT_JOIN} WHERE s.belief_id = ? ORDER BY s.day, s.memory_id`, beliefId).map(supportRead);
}
function supportGivenBy(store, memoryId) {
  if (!has(store, "belief_support"))
    return [];
  return ops(store).all(`${SUPPORT_JOIN} WHERE s.memory_id = ? ORDER BY s.belief_id`, memoryId).map(supportRead);
}
var BELIEF_SUPPORT_META_PREFIX = "belief.support.";
function recountSupport(store, beliefId) {
  const out = new Map;
  if (!has(store, "belief_support"))
    return out;
  const belief = store.row(beliefId);
  if (belief === undefined)
    return out;
  const rows = ops(store).all(`${SUPPORT_JOIN} WHERE s.belief_id = ? ORDER BY s.day, s.created_at, s.rowid`, beliefId);
  const filings = rows.map((r) => {
    const m = store.row(r.memory_id);
    const feeling = m === undefined ? 0 : emotionalIntensity({ salience: rowToPhysics(m).salience, feelingPeak: m.feeling_peak_lived ?? m.feeling_peak ?? null });
    return {
      memoryId: r.memory_id,
      stance: r.stance === "contrary" ? "contrary" : "support",
      route: r.route,
      day: r.day,
      bornDay: r.born_day,
      session: r.origin_session,
      scope: r.origin_scope,
      feeling
    };
  });
  const credit = supportCredit(filings);
  const write = ops(store).prepare("UPDATE belief_support SET weight = ? WHERE belief_id = ? AND memory_id = ?");
  filings.forEach((f, i) => {
    const w = credit.weights[i] ?? 0;
    write.run(w, beliefId, f.memoryId);
    out.set(f.memoryId, w);
  });
  const next = supportedPhysics(rowToPhysics(belief), credit);
  ops(store).run("INSERT OR REPLACE INTO meta (key, value) VALUES (?, ?)", `${BELIEF_SUPPORT_META_PREFIX}${beliefId}`, JSON.stringify({ sum: next.support ?? 0, days: next.supportDays ?? 0 }));
  ops(store).run("UPDATE memories SET last_used_day = ? WHERE id = ?", next.lastUsedDay, beliefId);
  return out;
}
function setFolderProject(store, folder, projectId, via, at) {
  if (!has(store, "folder_projects"))
    return;
  ops(store).run("INSERT OR REPLACE INTO folder_projects (folder, project_id, via, created_at) VALUES (?, ?, ?, ?)", folder, projectId, via, at);
}
function clearFolderProject(store, folder) {
  if (!has(store, "folder_projects"))
    return false;
  ops(store).run("DELETE FROM folder_projects WHERE folder = ?", folder);
  return (ops(store).get("SELECT changes() AS n")?.n ?? 0) > 0;
}
function projectOfFolder(store, folder) {
  if (!has(store, "folder_projects"))
    return null;
  return ops(store).get("SELECT * FROM folder_projects WHERE folder = ?", folder) ?? null;
}
function folderProjects(store) {
  if (!has(store, "folder_projects"))
    return [];
  return ops(store).all("SELECT * FROM folder_projects ORDER BY project_id, folder");
}
function foldersOfProject(store, projectId) {
  if (!has(store, "folder_projects"))
    return [];
  return ops(store).all("SELECT folder FROM folder_projects WHERE project_id = ? ORDER BY folder", projectId).map((r) => r.folder);
}
function recordRecallTurn(store, input, at) {
  if (!has(store, "recall_turns"))
    return;
  ops(store).run(`INSERT OR REPLACE INTO recall_turns (session_id, turn, at, day, candidates, shown)
     VALUES (?, ?, ?, ?, ?, ?)`, input.sessionId, input.turn, at, input.day, input.candidates, JSON.stringify([...input.shown]));
}
function recallTurns(store, opts = {}) {
  if (!has(store, "recall_turns"))
    return [];
  const where = [];
  const args = [];
  if (opts.sessionId !== undefined) {
    where.push("session_id = ?");
    args.push(opts.sessionId);
  }
  if (opts.sinceDay !== undefined) {
    where.push("day >= ?");
    args.push(opts.sinceDay);
  }
  return ops(store).all(`SELECT * FROM recall_turns${where.length > 0 ? ` WHERE ${where.join(" AND ")}` : ""} ORDER BY at, session_id, turn`, ...args);
}
function cueEdgesFor(store, tokens) {
  if (tokens.length === 0 || !has(store, "cue_edges"))
    return [];
  const out = [];
  const unique = [...new Set(tokens)];
  for (let i = 0;i < unique.length; i += 400) {
    const slice = unique.slice(i, i + 400);
    out.push(...ops(store).all(`SELECT token, memory_id, weight, last_day FROM cue_edges WHERE token IN (${slice.map(() => "?").join(",")}) ORDER BY token, memory_id`, ...slice));
  }
  return out;
}
function cueEdgesOf(store, memoryId) {
  if (!has(store, "cue_edges"))
    return [];
  return ops(store).all("SELECT token, memory_id, weight, last_day FROM cue_edges WHERE memory_id = ? ORDER BY weight DESC, token", memoryId);
}
function cueTokens(store) {
  return has(store, "cue_edges") ? ops(store).all("SELECT DISTINCT token FROM cue_edges").map((r) => r.token) : [];
}
function writeCueEdges(store, rows, at) {
  if (rows.length === 0 || !has(store, "cue_edges"))
    return 0;
  const upsert = ops(store).prepare(`INSERT INTO cue_edges (token, memory_id, weight, last_day, created_at, updated_at, source)
     VALUES (?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT (token, memory_id) DO UPDATE SET weight = excluded.weight, last_day = excluded.last_day,
       updated_at = excluded.updated_at, source = excluded.source`);
  const drop = ops(store).prepare("DELETE FROM cue_edges WHERE token = ? AND memory_id = ?");
  for (const r of rows) {
    if (!(r.weight > 0))
      drop.run(r.token, r.memoryId);
    else
      upsert.run(r.token, r.memoryId, r.weight, r.lastDay, at, at, r.source);
  }
  return rows.length;
}
function sweepCueEdges(store, opts, dead) {
  if (!has(store, "cue_edges"))
    return 0;
  const db = ops(store);
  const changes = () => db.get("SELECT changes() AS n")?.n ?? 0;
  db.run("DELETE FROM cue_edges WHERE memory_id NOT IN (SELECT id FROM memories WHERE archived = 0 AND superseded_by IS NULL)");
  let n = changes();
  for (const token of new Set(opts.unheld ?? [])) {
    db.run("DELETE FROM cue_edges WHERE token = ?", token);
    n += changes();
  }
  for (const id of new Set(opts.denied)) {
    db.run("DELETE FROM cue_edges WHERE memory_id = ?", id);
    n += changes();
  }
  const stale = db.all("SELECT token, memory_id, weight, last_day FROM cue_edges WHERE last_day <= ?", opts.staleOnOrBefore);
  const drop = db.prepare("DELETE FROM cue_edges WHERE token = ? AND memory_id = ?");
  for (const r of stale) {
    if (!dead(r))
      continue;
    drop.run(r.token, r.memory_id);
    n += 1;
  }
  return n;
}

// src/core/store/reads-memories.ts
var LATER_SQL = LATER_FEELING_SOURCES.map((x) => `'${x}'`).join(", ");
var RECORDED_LATER_SQL = ["dream", ...LATER_FEELING_SOURCES].map((x) => `'${x}'`).join(", ");
var MAX_CHAIN = 32;
var NIGHTLY_SQL = `(COALESCE(source, '') IN ('dreamed', 'reflection')
  OR COALESCE(origin_ref, '') LIKE 'dream:%' OR COALESCE(origin_ref, '') LIKE 'reflection:%')`;
var birthRouteSeen = new WeakSet;
function hasBirthRoute(store) {
  if (birthRouteSeen.has(store))
    return true;
  if (!store.hasColumn("memories", "birth_route"))
    return false;
  birthRouteSeen.add(store);
  return true;
}
function row(store, id) {
  return store["ops"].get(`SELECT m.*,
              (SELECT value FROM meta WHERE key = 'lastActiveDate') AS today_date,
              (SELECT value FROM meta WHERE key = '${CLAIMS_ERA_CUTOFF_KEY}') AS claims_era_cutoff,
              COALESCE(
                (SELECT MAX(f.strength) FROM feelings f
                  WHERE f.memory_id = m.id AND f.source IN (${RECORDED_LATER_SQL})
                    AND f.created_at = (SELECT MAX(g.created_at) FROM feelings g WHERE g.memory_id = m.id AND g.source IN (${RECORDED_LATER_SQL}))),
                (SELECT MAX(f.strength) FROM feelings f WHERE f.memory_id = m.id)) AS feeling_peak,
              EXISTS (SELECT 1 FROM feelings g WHERE g.memory_id = m.id AND g.source IN (${RECORDED_LATER_SQL})) AS feeling_later,
              (SELECT MAX(f.strength) FROM feelings f
                WHERE f.memory_id = m.id AND (f.source IS NULL OR f.source NOT IN (${LATER_SQL}))) AS feeling_peak_lived,
              ${hasBirthRoute(store) ? `CASE WHEN m.birth_route IS NOT NULL THEN (SELECT value FROM meta WHERE key = '${BELIEF_SUPPORT_META_PREFIX}' || m.id) END` : "NULL"} AS belief_support
         FROM memories m WHERE m.id = ?`, id);
}
function read(store, id) {
  const row2 = store["requireRow"](id);
  const doc = store["docOf"](row2);
  if (row2.archived === 1) {
    store["emit"]("store.archived.read", id, { reason: row2.archived_reason });
  }
  return {
    doc,
    physics: rowToPhysics(row2),
    band: row2.band,
    bandDay: row2.band_day,
    archived: row2.archived === 1,
    archivedReason: row2.archived_reason,
    supersededBy: row2.superseded_by,
    revision: row2.revision,
    contentHash: row2.content_hash,
    createdAt: row2.created_at,
    updatedAt: row2.updated_at,
    model: row2.model,
    about: aboutMarkOf(row2.about),
    aboutBy: row2.about_by ?? null
  };
}
function resolve(store, id) {
  let current = id;
  const seen = new Set;
  for (let depth = 0;depth <= MAX_CHAIN; depth++) {
    if (seen.has(current))
      throw new StoreError("ID_CYCLE", { id, at: current });
    seen.add(current);
    if (store["isDenied"](current))
      return current;
    const row2 = store.row(current);
    if (row2 === undefined) {
      throw new StoreError(current === id ? "ID_UNKNOWN" : "ID_DANGLING", { id, at: current });
    }
    if (row2.superseded_by === null)
      return current;
    current = row2.superseded_by;
  }
  throw new StoreError("ID_CHAIN_TOO_DEEP", { id, max: MAX_CHAIN });
}
function copiesOf(store, refs) {
  const out = new Map;
  const unique = [...new Set(refs)];
  const CHUNK = 500;
  for (let i = 0;i < unique.length; i += CHUNK) {
    const part = unique.slice(i, i + CHUNK);
    const rows = store["ops"].all(`SELECT id, origin_ref, about FROM memories
          WHERE type = 'memory' AND archived = 0 AND origin_ref IN (${part.map(() => "?").join(", ")})
          ORDER BY id`, ...part);
    for (const r of rows) {
      const held = out.get(r.origin_ref) ?? [];
      held.push({ id: r.id, about: r.about });
      out.set(r.origin_ref, held);
    }
  }
  return out;
}
function workCandidates(store, scope, limit) {
  return store["ops"].all(`SELECT id FROM memories
          WHERE type = 'memory' AND archived = 0 AND origin_scope = ?
            AND band != 'identity' AND event_date IS NULL AND body != ''
            AND COALESCE(source, '') != 'episode'
            AND (about = 'work' OR (about IS NULL AND kind IN ('skill', 'fact', 'entity', 'place')))
          ORDER BY MAX(birth_day, last_used_day) DESC, id
          LIMIT ?`, scope, Math.max(0, Math.floor(limit))).map((r) => r.id);
}
function standingSkills(store) {
  return store["ops"].all(`SELECT id, body FROM memories
        WHERE type = 'memory' AND kind = 'skill' AND archived = 0 AND superseded_by IS NULL AND body != ''
        ORDER BY birth_day, id`);
}
function craftCandidates(store, limit, sinceDay) {
  if (!Number.isFinite(sinceDay))
    return [];
  return store["ops"].all(`SELECT id FROM memories
          WHERE type = 'memory' AND archived = 0 AND kind = 'skill'
            AND (about IS NULL OR about = 'world') AND birth_day >= ?
            AND band != 'identity' AND event_date IS NULL AND body != ''
          ORDER BY MAX(birth_day, last_used_day) DESC, id
          LIMIT ?`, Math.floor(sinceDay), Math.max(0, Math.floor(limit))).map((r) => r.id);
}
function folderCoUse(store, sinceDay) {
  return store["ops"].all(`SELECT m.id AS id, m.origin_scope AS scope, m.birth_day AS day, s.subject_id AS subject
       FROM memories m LEFT JOIN memory_subjects s ON s.memory_id = m.id
      WHERE m.type = 'memory' AND m.origin_scope LIKE '/%' AND m.birth_day >= ? AND m.body != ''`, Math.floor(sinceDay));
}
function planCandidates(store, input) {
  const scopes = input.scopes.filter((s) => s.length > 0);
  const statuses = input.statuses.filter((s) => STATUSES.includes(s));
  if (scopes.length === 0 || input.limit <= 0)
    return [];
  const marks = (n) => Array.from({ length: n }, () => "?").join(", ");
  const status = statuses.length === 0 ? "" : `status IN (${marks(statuses.length)}) OR `;
  return store["ops"].all(`SELECT id FROM memories
          WHERE type = 'memory' AND archived = 0 AND superseded_by IS NULL AND body != ''
            AND source = 'authored' AND origin_scope IN (${marks(scopes.length)}) AND created_at > ?
            AND (${status}meta LIKE '%"unresolved":true%')
          ORDER BY created_at DESC, id
          LIMIT ?`, ...scopes, input.after, ...statuses, Math.max(0, Math.floor(input.limit))).map((r) => r.id);
}
var SCHEMA_IDS_SQL = `SELECT id FROM memories WHERE type = 'schema' ORDER BY id`;
function schemaIds(store) {
  return store["ops"].all(SCHEMA_IDS_SQL).map((r) => r.id);
}
var schemaIndexOf = new WeakMap;
function hasSchemaIndex(store) {
  const known = schemaIndexOf.get(store);
  if (known !== undefined)
    return known;
  const has2 = !readIndexesMissing(store["ops"]).includes(SCHEMA_INDEX);
  schemaIndexOf.set(store, has2);
  return has2;
}
function forgetSchemaIndex(store) {
  schemaIndexOf.delete(store);
}
var SCHEMA_INDEX = "memories_schema";
function listSql(filter, schemaIndexed) {
  const { type, kind, archived, ...rest } = filter;
  if (type === "schema" && schemaIndexed && memoryWhere(rest).clause === "") {
    const where = ["type = 'schema'"];
    const args2 = [];
    if (kind) {
      where.push("+kind = ?");
      args2.push(kind);
    }
    if (archived !== undefined) {
      where.push("+archived = ?");
      args2.push(archived ? 1 : 0);
    }
    return { sql: `SELECT id FROM memories WHERE ${where.join(" AND ")} ORDER BY id`, args: args2 };
  }
  const { clause, args } = memoryWhere(filter);
  return { sql: `SELECT id FROM memories ${clause} ORDER BY id`, args };
}
function list(store, filter) {
  const { sql, args } = listSql(filter, filter.type === "schema" && hasSchemaIndex(store));
  return store["ops"].all(sql, ...args).map((r) => r.id);
}
var BORN_SCHEMA_SQL = `SELECT id FROM memories WHERE birth_route IS NOT NULL AND type = 'schema'`;
function bornSchemaIds(store) {
  if (!hasBirthRoute(store))
    return [];
  return store["ops"].all(BORN_SCHEMA_SQL).map((r) => r.id).sort((a, b) => a < b ? -1 : a > b ? 1 : 0);
}
var LIVE_BY_DATE = "+archived = 0";
function datedMemoriesSql(opts = {}) {
  return `SELECT id, event_date FROM memories
        WHERE event_date IS NOT NULL AND event_date <= ?${opts.since === undefined ? "" : " AND event_date >= ?"}${opts.archived === true ? "" : ` AND ${LIVE_BY_DATE}`}`;
}
function recurringMemoriesSql(opts = {}) {
  return `SELECT id, event_date, meta FROM memories
        WHERE event_date IS NOT NULL AND meta LIKE '%"${RECURRING_META}":"%'${opts.archived === true ? "" : ` AND ${LIVE_BY_DATE}`}
        ORDER BY +id`;
}
function datedMemories(store, from, to, opts = {}) {
  const rows = store["ops"].all(datedMemoriesSql(opts), `${to}~`, ...opts.since === undefined ? [] : [opts.since]);
  return rows.filter((r) => calendarOverlaps(r.event_date, from, to)).sort((a, b) => compareCalendarDates(a.event_date, b.event_date) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0)).map((r) => ({ id: r.id, eventDate: r.event_date }));
}
function datedAheadSql(where) {
  return `SELECT id, event_date FROM memories
        WHERE event_date IS NOT NULL AND event_date ${where === "after" ? `> ? AND event_date <= '9999-12-31~'` : "= ?"} AND ${LIVE_BY_DATE} AND superseded_by IS NULL
          AND meta NOT LIKE '%"${RECURRING_META}":"%' AND id NOT IN (SELECT value FROM json_each(?))
        ORDER BY event_date, id LIMIT ?`;
}
function datedAhead(store, at, limit, skip = []) {
  const out = JSON.stringify([...new Set([...store.deniedIds(), ...skip])]);
  const read2 = (where, date) => store["ops"].all(datedAheadSql(where), date, out, limit);
  return [...read2("on", at.slice(0, "YYYY-MM".length)), ...read2("after", at)].map((r) => ({ id: r.id, eventDate: r.event_date, key: aheadKey(r.event_date, at) })).sort((a, b) => a.key < b.key ? -1 : a.key > b.key ? 1 : a.id < b.id ? -1 : 1).slice(0, limit).map(({ id, eventDate }) => ({ id, eventDate }));
}
function occurrenceMoves(store, reminder) {
  const rows = store["ops"].all(`SELECT id, event_date, meta FROM memories
      WHERE event_date IS NOT NULL AND meta LIKE '%"${OCCURRENCE_OF_META}":%' AND ${LIVE_BY_DATE} AND superseded_by IS NULL
      ORDER BY +id`);
  const out = [];
  for (const r of rows) {
    try {
      const v = JSON.parse(r.meta)[OCCURRENCE_OF_META];
      if (v !== undefined && v !== null && v.reminder === reminder && typeof v.occurrence === "string")
        out.push({ id: r.id, eventDate: r.event_date, occurrence: v.occurrence });
    } catch {}
  }
  return out;
}
function earlierHandoffs(store, of) {
  const rows = store["ops"].all(`SELECT id, type, kind, archived, meta FROM memories
      WHERE type = 'schema' AND kind = 'place' AND archived = 1 AND meta LIKE '%"${EARLIER_OF_META}":"%'
      ORDER BY rowid DESC`);
  return rows.flatMap((r) => {
    const live = earlierHandoffOf(r);
    return live === null || of !== undefined && live !== of ? [] : [{ id: r.id, of: live }];
  });
}
function recurringMemories(store, opts = {}) {
  const rows = store["ops"].all(recurringMemoriesSql(opts));
  const out = [];
  for (const r of rows) {
    const rule = recurrenceOfRow(r);
    if (rule !== null)
      out.push({ id: r.id, eventDate: r.event_date, recurring: rule });
  }
  return out;
}
function recallRows(store) {
  const v12 = store.hasColumn("memories", "occurred_on");
  const v7 = store.hasColumn("memories", "event_date");
  return store["ops"].all(`SELECT id, type, kind, title, learned_on, created_at, updated_at,
              ${v12 ? "occurred_on, said_by, status" : "NULL AS occurred_on, NULL AS said_by, NULL AS status"},
              ${v7 ? "event_date" : "NULL AS event_date"},
              source, origin_session, origin_scope, origin_ref,
              CASE WHEN type = 'memory' THEN NULL ELSE meta END AS meta
         FROM memories
        WHERE archived = 0 AND superseded_by IS NULL AND NOT (body = '' AND content_hash = '')
        ORDER BY id`);
}
function memoriesWrittenSince(store, at) {
  return store["ops"].all(`SELECT id, origin_session, created_at, birth_day, ${NIGHTLY_SQL} AS nightly FROM memories
          WHERE type = 'memory' AND created_at >= ? AND origin_session IS NOT NULL
            AND archived = 0 AND superseded_by IS NULL
          ORDER BY created_at, rowid`, at).map((r) => ({ id: r.id, session: r.origin_session, at: r.created_at, bornDay: r.birth_day, nightly: r.nightly === 1 }));
}
function livedReturnsSince(store, filter = {}) {
  return store["ops"].all(`SELECT memory_id, source, session FROM returns
          WHERE at >= ? AND day >= ? AND source NOT IN ('dream', 'reflection', 'legacy')
          ORDER BY at, memory_id`, filter.sinceAt ?? 0, filter.sinceDay ?? -2147483648).map((r) => ({ memoryId: r.memory_id, source: r.source, session: r.session }));
}
function memoryCountsByScopeSince(store, at) {
  return store["ops"].all(`SELECT origin_scope, COUNT(*) AS n FROM memories
          WHERE type = 'memory' AND created_at IS NOT NULL AND created_at >= ? AND origin_scope IS NOT NULL AND origin_scope != ''
            AND archived = 0 AND superseded_by IS NULL AND NOT ${NIGHTLY_SQL}
          GROUP BY origin_scope
          ORDER BY n DESC, origin_scope`, at).map((r) => ({ scope: r.origin_scope, count: r.n }));
}
function memoriesWrittenHereSince(store, scope, since, until, limit) {
  return store["ops"].all(`SELECT id FROM memories
        WHERE type = 'memory' AND archived = 0 AND superseded_by IS NULL
          AND created_at IS NOT NULL AND created_at > ? AND created_at <= ?
          AND origin_scope = ?
        ORDER BY created_at DESC, id LIMIT ?`, since, until, scope, Math.max(0, Math.floor(limit))).flatMap((r) => {
    const row2 = store.row(r.id);
    return row2 === undefined ? [] : [row2];
  });
}
function aboutUsWrittenSince(store, since, until, limit) {
  return store["ops"].all(`SELECT id FROM memories
        WHERE type = 'memory' AND archived = 0 AND superseded_by IS NULL
          AND created_at IS NOT NULL AND created_at > ? AND created_at <= ?
          AND (about IN ('owner', 'us')
               OR (kind = 'person' AND (about IS NULL OR about != 'work')
                   AND meta NOT LIKE '%"${READER_US_META_KEY}"%' AND meta NOT LIKE '%"${READER_SELF_META_KEY}"%'))
          AND COALESCE(source, '') != 'told' AND NOT ${NIGHTLY_SQL}
          AND meta NOT LIKE '%"${STORE_OWN_PLUMBING_META_KEY}"%'
        ORDER BY created_at DESC, id LIMIT ?`, since, until, Math.max(0, Math.floor(limit))).flatMap((r) => {
    const row2 = store.row(r.id);
    return row2 === undefined ? [] : [row2];
  });
}
var DONE_WRITTEN_SINCE_SQL = `SELECT id FROM memories
        WHERE type = 'memory' AND +archived = 0 AND superseded_by IS NULL AND status = 'done'
          AND created_at IS NOT NULL AND created_at > ? AND NOT ${NIGHTLY_SQL}
        ORDER BY created_at, id LIMIT ?`;
function doneWrittenSince(store, since, limit) {
  return store["ops"].all(DONE_WRITTEN_SINCE_SQL, since, Math.max(0, Math.floor(limit))).flatMap((r) => {
    const row2 = store.row(r.id);
    return row2 === undefined ? [] : [row2];
  });
}
function countWrittenHereSince(store, scope, since, until) {
  return store["ops"].all(`SELECT COUNT(*) AS n FROM memories WHERE type = 'memory' AND created_at IS NOT NULL AND created_at > ? AND created_at <= ? AND origin_scope = ?
          AND ${NOT_CARD_FACT}`, since, until, scope)[0]?.n ?? 0;
}
function supersededPairs(store) {
  return store["ops"].all(`SELECT id, superseded_by AS by FROM memories WHERE superseded_by IS NOT NULL AND type = 'memory'`).map((r) => ({ id: r.id, by: r.by }));
}
function workEventRows(store) {
  const v14 = store.hasColumn("memories", "birth_route");
  return store["ops"].all(`SELECT id, title, substr(body, 1, 121) AS body, origin_scope, kind, band, birth_day, created_at, status, said_by, uses,
              protected, promoted_identity, event_date, meta, novelty, relevance, emotional, predictive, claimed, fade,
              ${v14 ? "birth_route" : "NULL AS birth_route"}
         FROM memories
        WHERE type = 'memory' AND archived = 0 AND superseded_by IS NULL AND about = 'work'
          AND source = 'authored' AND origin_scope IS NOT NULL AND origin_scope != '' AND body != ''
        ORDER BY birth_day, created_at, id`).map((r) => ({
    id: r.id,
    title: r.title,
    body: r.body,
    scope: r.origin_scope,
    kind: r.kind,
    band: r.band,
    birthDay: r.birth_day,
    createdAt: r.created_at ?? 0,
    status: r.status,
    saidBy: r.said_by,
    uses: r.uses,
    protected: r.protected === 1,
    promoted: r.promoted_identity === 1,
    eventDate: r.event_date,
    meta: r.meta,
    novelty: r.novelty,
    relevance: r.relevance,
    emotional: r.emotional,
    predictive: r.predictive,
    claimed: r.claimed,
    belief: r.birth_route !== null,
    fade: typeof r.fade === "number" && r.fade > 0 && r.fade < 1 ? r.fade : 1
  }));
}
var STORE_OWN_PLUMBING_META_KEY = "ownPlumbing";
function memoryTitlesByScopeSince(store, at, opts = {}) {
  const per = Math.max(0, Math.floor(opts.perScope ?? 2));
  if (per === 0)
    return [];
  const sessions = opts.sessions === undefined ? null : [...new Set(opts.sessions.filter((x) => x.length > 0))];
  if (sessions !== null && sessions.length === 0)
    return [];
  const by = sessions === null ? "origin_scope" : "origin_session";
  const only = sessions === null ? "" : `AND origin_session IN (${sessions.map(() => "?").join(", ")})`;
  const status = store.hasColumn("memories", "status") ? "status" : "NULL";
  const personal = CORE_ABOUT_MARKS.map((m) => `'${m}'`).join(", ");
  const marked = STATUSES.map((m) => `'${m}'`).join(", ");
  const denied = JSON.stringify(store.deniedIds());
  return store["ops"].all(`SELECT id, origin_scope, origin_session, head, created_at, tier, about, kind FROM (
         SELECT *, ROW_NUMBER() OVER (PARTITION BY ${by} ORDER BY tier, created_at DESC, id) AS rank FROM (
           SELECT id, origin_scope, origin_session, created_at, about, kind,
                  COALESCE(NULLIF(TRIM(title), ''), SUBSTR(body, 1, 240)) AS head,
                  CASE WHEN ${status} IN (${marked}) THEN 0
                       WHEN about = 'work' OR (about IS NULL AND kind IN ('skill', 'fact', 'entity', 'place')) THEN 1
                       ELSE 2 END AS tier
             FROM memories
            WHERE type = 'memory' AND created_at IS NOT NULL AND created_at >= ? AND created_at < ?
              AND origin_scope IS NOT NULL AND origin_scope != '' ${only}
              AND archived = 0 AND superseded_by IS NULL AND body != ''
              AND band != 'identity' AND event_date IS NULL AND COALESCE(about, '') NOT IN (${personal})
              AND COALESCE(source, '') != 'episode' AND COALESCE(origin_ref, '') NOT LIKE 'epi\\_%' ESCAPE '\\'
              AND meta NOT LIKE '%"episodeId"%' AND NOT ${NIGHTLY_SQL}
              AND meta NOT LIKE '%"unresolved":true%' AND meta NOT LIKE '%"secondHand":true%'
              AND meta NOT LIKE '%"${STORE_OWN_PLUMBING_META_KEY}"%'
              AND id NOT IN (SELECT value FROM json_each(?))
         ) WHERE tier < 2
       ) WHERE rank <= ?
       ORDER BY origin_scope, rank`, at, opts.until ?? Number.MAX_SAFE_INTEGER, ...sessions ?? [], denied, per * 4).map((r) => ({ id: r.id, scope: r.origin_scope, session: r.origin_session, title: r.head, at: r.created_at, tier: r.tier, about: r.about, kind: r.kind }));
}
var OPEN_USED_DAY_META = "usedDay";
function openTouchedSql(glimpses) {
  const used = glimpses ? "m.last_used_day" : `CASE WHEN EXISTS (SELECT 1 FROM returns g WHERE g.memory_id = m.id AND g.day = m.last_used_day AND g.source = 'shown')
           THEN COALESCE((SELECT MAX(u.day) FROM returns u WHERE u.memory_id = m.id AND u.source IN ('awake', 'engaged', 'ontopic')), m.birth_day)
           ELSE m.last_used_day END`;
  return `MAX(m.birth_day,
      ${used},
      COALESCE(CASE WHEN json_valid(m.meta) THEN CAST(json_extract(m.meta, '$.${OPEN_USED_DAY_META}') AS INTEGER) END, m.birth_day),
      COALESCE((SELECT MAX(v.version_day) FROM versions v WHERE v.memory_id = m.id), m.birth_day))`;
}
function openThreadTouches(store, opts = {}) {
  const only = opts.ids === undefined ? null : [...new Set(opts.ids)];
  if (only !== null && only.length === 0)
    return [];
  const settles = `CASE WHEN json_valid(m.meta) AND json_type(m.meta, '$.${SETTLES_WHEN_META_KEY}') = 'text'
                         AND TRIM(json_extract(m.meta, '$.${SETTLES_WHEN_META_KEY}')) <> '' THEN 1 ELSE 0 END`;
  const at = opts.at !== undefined && isDay(opts.at) ? opts.at : null;
  const behind = (date) => {
    if (at === null)
      return false;
    const c = parseCalendarDate(date);
    return c !== null && addDays(c.last, TUNABLES.HOLD_GRACE_DAYS) < at;
  };
  return store["ops"].all(`SELECT m.id AS id, m.event_date AS event_date, m.status AS status, ${openTouchedSql(opts.glimpses === true)} AS touched,
              ${settles} AS settles, CASE WHEN m.meta LIKE '%"${RECURRING_META}":"%' THEN 1 ELSE 0 END AS recurring
         FROM memories m
        WHERE m.type = 'memory' AND m.archived = 0 AND m.meta LIKE '%"unresolved":true%'${only === null ? "" : ` AND m.id IN (${only.map(() => "?").join(", ")})`}
        ORDER BY m.birth_day, m.id`, ...only ?? []).map((r) => ({
    id: r.id,
    touchedDay: r.touched,
    dated: r.event_date !== null && (r.recurring === 1 || !behind(r.event_date)),
    asked: r.status === "asked",
    settles: r.settles === 1
  }));
}
function askedOpenStamps(store) {
  return store["ops"].all(`SELECT m.id AS id, m.revision AS revision
       FROM memories m INDEXED BY memories_open
      WHERE m.archived = 0 AND m.meta LIKE '%"unresolved":true%' AND m.type = 'memory' AND m.status = 'asked'
      ORDER BY m.id`);
}
function openItemHeads(store, bodyChars) {
  return store["ops"].all(`SELECT m.id AS id, m.type AS type, m.title AS title, substr(m.body, 1, ?) AS body, m.meta AS meta,
              m.origin_scope AS origin_scope, m.origin_ref AS origin_ref, m.source AS source,
              m.status AS status, m.created_at AS created_at
         FROM memories m INDEXED BY memories_open
        WHERE m.archived = 0 AND m.meta LIKE '%"unresolved":true%'
          AND m.type = 'memory' AND m.superseded_by IS NULL AND m.band <> 'identity' AND m.protected = 0
          AND COALESCE(m.source, '') <> 'told' AND NOT ${NIGHTLY_SQL}
          AND m.id NOT IN (SELECT value FROM json_each(?))
        ORDER BY COALESCE(m.created_at, 0) DESC, m.id DESC`, Math.max(1, Math.floor(bodyChars)), JSON.stringify(store.deniedIds())).map((r) => ({
    id: r.id,
    type: r.type,
    title: r.title,
    body: r.body,
    meta: r.meta ?? "{}",
    scope: r.origin_scope,
    origin_scope: r.origin_scope,
    origin_ref: r.origin_ref,
    source: r.source,
    status: r.status,
    createdAt: r.created_at ?? 0
  }));
}
function holdsUntilHeads(store, bodyChars) {
  return store["ops"].all(`SELECT m.id AS id, m.type AS type, m.title AS title, substr(m.body, 1, ?) AS body, m.meta AS meta,
              m.origin_scope AS origin_scope, m.origin_ref AS origin_ref, m.source AS source,
              m.status AS status, m.created_at AS created_at
         FROM memories m
        WHERE m.archived = 0 AND m.meta LIKE '%"holdsUntil":%'
          AND m.type = 'memory' AND m.superseded_by IS NULL AND m.band <> 'identity' AND m.protected = 0
          AND COALESCE(m.source, '') <> 'told' AND NOT ${NIGHTLY_SQL}
          AND m.id NOT IN (SELECT value FROM json_each(?))
        ORDER BY COALESCE(m.created_at, 0) DESC, m.id DESC`, Math.max(1, Math.floor(bodyChars)), JSON.stringify(store.deniedIds())).map((r) => ({
    id: r.id,
    type: r.type,
    title: r.title,
    body: r.body,
    meta: r.meta ?? "{}",
    scope: r.origin_scope,
    origin_scope: r.origin_scope,
    origin_ref: r.origin_ref,
    source: r.source,
    status: r.status,
    createdAt: r.created_at ?? 0
  }));
}
function openThreadsOfSession(store, session, limit) {
  if (session.length === 0 || !(limit > 0))
    return [];
  return store["ops"].all(`SELECT m.id AS id, m.title AS title, m.body AS body
         FROM memories m
        WHERE m.type = 'memory' AND m.archived = 0 AND m.superseded_by IS NULL
          AND m.meta LIKE '%"unresolved":true%' AND NOT ${NIGHTLY_SQL}
          AND (m.origin_session = ?
               OR m.id IN (SELECT r.memory_id FROM returns r WHERE r.session = ? AND r.source IN ('awake', 'engaged')))
        ORDER BY ${openTouchedSql(false)} DESC, COALESCE(m.created_at, 0) DESC, m.id
        LIMIT ?`, session, session, Math.floor(limit)).map((r) => ({ id: r.id, title: (r.title ?? "").trim() || (r.body.split(`
`).find((l) => l.trim().length > 0) ?? "").trim() }));
}
function sessionBefore(store, at, session, scope) {
  const row2 = store["ops"].get(`SELECT origin_session, created_at FROM memories
      WHERE type = 'memory' AND origin_session IS NOT NULL AND origin_session != ? AND created_at IS NOT NULL AND created_at < ?
        ${scope === undefined ? "" : "AND origin_scope = ?"} AND COALESCE(source, '') != 'told' AND NOT ${NIGHTLY_SQL}
      ORDER BY created_at DESC, id LIMIT 1`, session ?? "", at, ...scope === undefined ? [] : [scope]);
  return row2 === undefined ? null : { session: row2.origin_session, at: row2.created_at };
}
function memoriesOfSession(store, session) {
  return store["ops"].all(`SELECT id, origin_session, created_at, birth_day FROM memories
          WHERE type = 'memory' AND origin_session = ? AND created_at IS NOT NULL
            AND archived = 0 AND superseded_by IS NULL AND NOT ${NIGHTLY_SQL}
          ORDER BY created_at, rowid`, session).map((r) => ({ id: r.id, session: r.origin_session, at: r.created_at, bornDay: r.birth_day }));
}
function sessionMemoryIds(store, session, opts = {}) {
  return store["ops"].all(`SELECT id FROM memories
          WHERE archived = 0 AND birth_day >= ? AND type = 'memory' AND origin_session = ?
            AND created_at IS NOT NULL AND created_at >= ?
            AND NOT ${NIGHTLY_SQL}`, opts.fromDay ?? -2147483648, session, opts.sinceAt ?? 0).map((r) => r.id);
}
function readVersion(store, id, seq) {
  store["refuseIfDenied"](id);
  const row2 = store["ops"].get("SELECT * FROM versions WHERE memory_id = ? AND seq = ?", id, seq);
  if (row2 === undefined)
    throw new StoreError("VERSION_UNKNOWN", { id, seq });
  store["emit"]("store.version.read", id, { seq, reason: row2.reason });
  return store["versionDoc"](id, row2);
}
function tombstones(store) {
  const rows = store["ops"].all(`SELECT t.*,
              (SELECT r.stage FROM removal_record r
                WHERE r.memory_id = t.memory_id ORDER BY r.seq DESC LIMIT 1) AS last_stage,
              (SELECT COUNT(*) FROM memories m WHERE m.id = t.memory_id) AS row_survives
         FROM removal_tombstone t
        ORDER BY t.memory_id`);
  return rows.map((r) => ({
    id: r.memory_id,
    type: r.type,
    kind: r.kind,
    band: r.band,
    wasProtected: r.protected === 1,
    wasPromotedIdentity: r.promoted_identity === 1,
    supersededBy: r.superseded_by,
    stage: r.last_stage ?? "dark",
    at: r.at,
    rowSurvives: r.row_survives > 0,
    chased: {
      versions: r.versions,
      edges: r.edges,
      prospective: r.prospective,
      gateRows: r.gate_rows
    }
  }));
}
function removalRecord(store, id) {
  const rows = id === undefined ? store["ops"].all("SELECT * FROM removal_record ORDER BY seq") : store["ops"].all("SELECT * FROM removal_record WHERE memory_id = ? ORDER BY seq", id);
  store["emit"]("store.removalRecord.read", id, { rows: rows.length });
  return rows;
}
function newMemoryIds(store, filter) {
  const base = `SELECT id FROM memories
                   WHERE type = 'memory' AND archived = 0 AND superseded_by IS NULL AND protected = 0
                     AND (source IS NULL OR source NOT IN ('dreamed', 'told'))
                     AND (origin_ref IS NULL OR origin_ref NOT LIKE 'dream:%')`;
  const order = "ORDER BY COALESCE(created_at, 0) DESC, birth_day DESC, id LIMIT ?";
  const limit = filter.limit ?? -1;
  const rows = filter.sinceAt === null ? filter.beforeDay === undefined ? store["ops"].all(`${base} AND birth_day >= ? ${order}`, filter.sinceDay, limit) : store["ops"].all(`${base} AND birth_day >= ? AND birth_day < ? ${order}`, filter.sinceDay, filter.beforeDay, limit) : store["ops"].all(`${base} AND (created_at > ? OR (created_at IS NULL AND birth_day > ?)) ${order}`, filter.sinceAt, filter.sinceDay, limit);
  return rows.map((r) => r.id);
}
function writeFieldShare(store, since) {
  if (!store.hasColumn("memories", "occurred_on"))
    return null;
  const row2 = store["ops"].get(`SELECT COUNT(*) AS written,
              COALESCE(SUM(occurred_on IS NOT NULL), 0) AS occurred_on,
              COALESCE(SUM(said_by IS NOT NULL), 0) AS said_by,
              COALESCE(SUM(status IS NOT NULL), 0) AS status,
              COALESCE(SUM(occurred_on IS NOT NULL AND said_by IS NOT NULL AND status IS NOT NULL), 0) AS all_three
         FROM memories
        WHERE type = 'memory' AND body != ''
          AND (source = 'dreamed' OR (source = 'authored' AND (origin_ref IS NULL OR origin_ref NOT LIKE 'dream:%')))
          AND (? IS NULL OR created_at >= ?)`, since, since);
  return {
    written: row2?.written ?? 0,
    occurredOn: row2?.occurred_on ?? 0,
    saidBy: row2?.said_by ?? 0,
    status: row2?.status ?? 0,
    all: row2?.all_three ?? 0
  };
}
function neighbourReader(store) {
  let table = null;
  return (id, limit) => {
    const vec = store.vectorOf(id);
    if (vec === null)
      return null;
    if (!store["rankable"](vec.length, "neighbourReader"))
      return [];
    const stored = readNeighbours(store["cache"], id, limit);
    if (stored !== null)
      return stored.map((h) => h.id);
    table ??= allVectors(store["cache"]);
    const hits = rankAgainst(table, vec, NEIGHBOURS_KEPT + 1).filter((h) => h.id !== id);
    if (!store.observer) {
      try {
        writeNeighbours(store["cache"], id, hits);
      } catch {}
    }
    return hits.slice(0, limit).map((h) => h.id);
  };
}
function claimsEra(store) {
  const num = (v) => {
    const n = v === undefined || v === "" ? Number.NaN : Number(v);
    return Number.isFinite(n) ? n : null;
  };
  const cutoff = num(store.getMeta(CLAIMS_ERA_CUTOFF_KEY));
  const recorded = num(store.getMeta(CLAIMS_ERA_RECORDED_KEY));
  let down = 0;
  let up = 0;
  if (cutoff !== null) {
    for (const { id } of store["ops"].all(`SELECT id FROM memories WHERE archived = 0 AND type = 'memory' AND claimed IS NOT NULL
           AND (created_at IS NULL OR created_at < ? OR meta LIKE '%"${ERA_WRITTEN_AT_META}"%')`, cutoff)) {
      const row2 = store.row(id);
      if (row2 === undefined || reachExempt(row2) || row2.claimed === null)
        continue;
      const era = rowToPhysics(row2).eraClaim;
      if (typeof era !== "number")
        continue;
      if (era < row2.claimed)
        down += 1;
      else
        up += 1;
    }
  }
  return { cutoff, recorded, affected: down + up, down, up };
}
function belowReachCount(store) {
  const ranking = store.rankingAll();
  let n = 0;
  for (const r of store["ops"].all("SELECT * FROM memories WHERE archived = 0 AND type != 'episode'")) {
    if (reachExempt(r))
      continue;
    const rk = ranking.get(r.id);
    if (rk !== undefined && rk.band !== "identity" && rk.strength < TUNABLES.REACH)
      n += 1;
  }
  return n;
}
function reachCensus(store) {
  const ranking = store.rankingAll();
  const exempt = { journal: 0, chapterCopies: 0, handoffs: 0, cards: 0, selfPage: 0 };
  const out = { live: 0, inReach: 0, belowReach: 0, underFloor: 0, unranked: 0, exempt };
  for (const r of store["ops"].all("SELECT * FROM memories WHERE archived = 0")) {
    if (r.type === "episode") {
      exempt.journal += 1;
      continue;
    }
    if (reachExempt(r)) {
      if (r.type === "memory") {
        exempt.chapterCopies += 1;
      } else {
        let role = null;
        try {
          role = JSON.parse(r.meta)?.role ?? null;
        } catch {
          role = null;
        }
        if (role === "handoff")
          exempt.handoffs += 1;
        else if (role === "entity")
          exempt.cards += 1;
        else
          exempt.selfPage += 1;
      }
      continue;
    }
    out.live += 1;
    const rk = ranking.get(r.id);
    if (rk === undefined)
      out.unranked += 1;
    else if (rk.band === "identity" || rk.strength >= TUNABLES.REACH)
      out.inReach += 1;
    else {
      out.belowReach += 1;
      if (rk.strength < TUNABLES.PHI_PRUNE)
        out.underFloor += 1;
    }
  }
  return out;
}
function memoryFlow(store, sinceDay, sinceAt) {
  const counted = (rows) => rows.filter((r) => !reachExempt(r)).length;
  const born = counted(store["ops"].all("SELECT * FROM memories WHERE birth_day >= ? AND type != 'episode'", sinceDay));
  const archived = counted(store["ops"].all("SELECT * FROM memories WHERE archived = 1 AND type != 'episode' AND COALESCE(updated_at, 0) >= ?", sinceAt));
  return { born, archived };
}
function returnCounts(store, filter = {}) {
  const r = store["ops"].get(`SELECT SUM(CASE WHEN source = 'awake' THEN 1 ELSE 0 END) AS awake,
              SUM(CASE WHEN source = 'dream' THEN 1 ELSE 0 END) AS dream,
              SUM(CASE WHEN source = 'reflection' THEN 1 ELSE 0 END) AS reflection,
              COUNT(DISTINCT CASE WHEN source NOT IN ('legacy', 'shown', 'ontopic') THEN memory_id END) AS memories
         FROM returns WHERE at >= ? AND day >= ? AND source != 'legacy'`, filter.sinceAt ?? 0, filter.sinceDay ?? -2147483648);
  return { awake: r?.awake ?? 0, dream: r?.dream ?? 0, reflection: r?.reflection ?? 0, memories: r?.memories ?? 0 };
}

export { SETTLE_HOWS, FOLD_SOURCE, UNBOUND_SESSION, CONSOLE_SESSION, SHARED_SESSIONS, SECOND_HAND_META_KEY, WRITTEN_UP_BY_META_KEY, DATE_LEFT_ON_META_KEY, DONE_CARRIED_META_KEY, RELAYED_FROM_META_KEY, RELAYED_BY_META_KEY, SETTLES_WHEN_META_KEY, HOLDS_UNTIL_META_KEY, holdsUntilOf, cutPhrase, settlesWhenOf, dateLeftOnOf, doneCarried, livedOn, isKnownSession, boundedIds, isModelId, FEELING_WHOSE, FEELING_SOURCES, LATER_FEELING_SOURCES, CARRIED_BY_MAX_CHARS, OTHER_WORD_MAX_CHARS, DEFAULT_STRENGTH_CAP, defaultStrength, FEELING_LEVELS, LEVEL_ASK_CLAUSE, readLevelWord, LEVEL_STRONG_MIN, LEVEL_OVERWHELMING_MIN, levelStrength, readIntensifier, feltDay, feelingValence, repairEmotion, splitNote, checkFeelings, HOST_META_KEY, READER_SELF_META_KEY, READER_US_META_KEY, readerUsOfMeta, readerSelfOfRow, readerUsOfRow, isReaderSelfRow, isReaderHostRow, isCounterpartIdentityRow, writesReaderSelf, writesReaderUs, readerNoteLine, readerWrittenLine, readerLabel, READER_FEELINGS_META_KEY, READER_SAID_BY_META_KEY, PERSON_CARD_SWITCHES, cardFactOf, isCardFact, idsOnCards, NOT_CARD_FACT, STEMMER_VERSION, stemTerm, normalizeTag, tagMemory, untagMemory, tagsOf, memoriesTagged, tagCounts, tagNeighbours, recordTagMerge, undoTagMerge, tagMerges, subjectsOfKind, fileSupport, unfileSupport, supportOf, supportGivenBy, BELIEF_SUPPORT_META_PREFIX, recountSupport, setFolderProject, clearFolderProject, projectOfFolder, folderProjects, foldersOfProject, recordRecallTurn, recallTurns, cueEdgesFor, cueEdgesOf, cueTokens, writeCueEdges, sweepCueEdges, CACHE_SCHEMA_VERSION, postingsCovered, coverPostings, CACHE_VACUUM_DRIFT_ROWS, CACHE_VACUUM_MAX_BYTES, CACHE_VACUUM_TRIED_META_KEY, cacheVacuumState, cacheVacuumDue, vacuumCacheNow, recordCacheVacuumTried, recordCacheVacuumFailed, recordCacheVacuum, DEFAULT_LENGTH_NORM, avgDocLen, backfillLengths, schemaAhead, cacheAhead, openCache, EMBEDDER_META_KEY, EMBEDDER_REBUILD_META_KEY, EMBEDDER_HELD_META_KEY, heldExits, identityTag, parseIdentityTag, recordedEmbedder, heldEmbedder, reconcileEmbedder, searchRefusal, resetCache, encodeVector, countNonFinite, decodeVector, vectorFormats, convertVectorBatch, tokenize, TERMS_META_KEY, TERMS_CURSOR_META_KEY, indexTerms, termIndexReady, lookupTerms, restemBatch, indexDoc, setEmbedding, deindexDoc, vectorsFollowWords, markVectorsFollowWords, forgetDoc, indexedDocCount, embeddingCount, searchIndex, docFrequency, nearest, NEIGHBOURS_KEPT, forgetNeighbours, writeNeighbours, nearestVectors, cosine, SAID_BY, STATUSES, saidByOf, statusOf, occurredOnOf, ABOUT_MARKS, CORE_ABOUT_MARKS, IDENTITY_ABOUT_MARKS, IDENTITY_KINDS, PLAN_STATUSES, ABOUT_SETTERS, aboutMarkOf, inheritFrom, foldMarkFrom, carryAboutMark, carryWriteFacts, recurrenceOfRow, memoryWhere, notSourceCountSql, row, read, resolve, copiesOf, workCandidates, standingSkills, craftCandidates, folderCoUse, planCandidates, SCHEMA_IDS_SQL, schemaIds, hasSchemaIndex, forgetSchemaIndex, listSql, list, BORN_SCHEMA_SQL, bornSchemaIds, datedMemoriesSql, recurringMemoriesSql, datedMemories, datedAheadSql, datedAhead, occurrenceMoves, earlierHandoffs, recurringMemories, recallRows, memoriesWrittenSince, livedReturnsSince, memoryCountsByScopeSince, memoriesWrittenHereSince, aboutUsWrittenSince, DONE_WRITTEN_SINCE_SQL, doneWrittenSince, countWrittenHereSince, supersededPairs, workEventRows, STORE_OWN_PLUMBING_META_KEY, memoryTitlesByScopeSince, OPEN_USED_DAY_META, openThreadTouches, askedOpenStamps, openItemHeads, holdsUntilHeads, openThreadsOfSession, sessionBefore, memoriesOfSession, sessionMemoryIds, readVersion, tombstones, removalRecord, newMemoryIds, writeFieldShare, neighbourReader, claimsEra, belowReachCount, reachCensus, memoryFlow, returnCounts };
