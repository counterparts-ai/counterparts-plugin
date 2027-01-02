// @bun
import {
  computeNovelty,
  encodeChunk,
  gateProposal,
  placeTaken,
  sayOnCard,
  screenTags
} from "./chunk-d277f789.js";
import {
  TUNABLES as TUNABLES2
} from "./chunk-fd26aaee.js";
import {
  ownerNames
} from "./chunk-216c3066.js";
import {
  noteCloseHintTaken
} from "./chunk-a586aaec.js";
import {
  nightClosedOf,
  reopenNightClosed
} from "./chunk-c6ee7cae.js";
import {
  markWakeBehind
} from "./chunk-752a0cfc.js";
import {
  CONTRADICTION_HELD_EVENT,
  NOT_CARRIED_REMIND_META,
  REMINDER_SPENT_BY_META,
  RETELL_SOURCE,
  TERMINAL_ARCHIVE_LATCHES,
  THREAD_MOVED_TO_META_KEY,
  THREAD_REOPENED_BY_META_KEY,
  UNRESOLVED_META_KEY,
  closeSameness,
  detectRetelling,
  detectSlot,
  expireUnanswerableSlots,
  guardBar,
  heldView,
  mintProposal,
  namedOtherDays,
  proposeSlot,
  settle,
  settleMovedReminder,
  updateRelatedness
} from "./chunk-dd282404.js";
import {
  DATE_FROM_META,
  DATE_LINEAGE_MAX,
  DATE_MOVED_TO_META,
  QUIETED_SAID_BY_META,
  TUNABLES,
  contentHashOf,
  cueModeOf,
  dateWasPatch,
  errCode,
  prepareProposal,
  recurrenceOf,
  settleProposal
} from "./chunk-1dce11a4.js";
import {
  isBeliefRow,
  whyShown
} from "./chunk-db8e1fe7.js";
import {
  OWN_PLUMBING_META_KEY,
  ownPlumbingCue
} from "./chunk-5ec37d9b.js";
import {
  lineOf
} from "./chunk-3400e54b.js";
import {
  headOf,
  notCurrent
} from "./chunk-4497e4d3.js";
import {
  STOPWORDS
} from "./chunk-797d98c2.js";
import {
  PLAN_STATUSES,
  READER_US_META_KEY,
  dateLeftOnOf,
  doneCarried,
  holdsUntilOf,
  inheritFrom,
  isCounterpartIdentityRow,
  isReaderHostRow,
  livedOn,
  occurredOnOf,
  readerSelfOfRow,
  readerUsOfMeta,
  readerUsOfRow,
  saidByOf,
  settlesWhenOf,
  statusOf
} from "./chunk-f6b7d8de.js";
import {
  OCCURRENCE_OF_META,
  addDays,
  isDay,
  localDate,
  occurrenceOnOrAfter,
  parseCalendarDate,
  utcDate
} from "./chunk-04a2ee62.js";

// src/core/bridge.ts
function batteryGate(vectors) {
  if (vectors === undefined)
    return (input) => verdictFor(input, computeNovelty(null, []));
  return async (input) => {
    const verdict = verdictFor(input, computeNovelty(null, []));
    if (!verdict.ok)
      return verdict;
    const vec = await vectors.vector(verdict.title ?? null, verdict.content);
    const novelty = computeNovelty(vec, vec === null ? [] : vectors.context(vec));
    return { ...verdict, novelty: novelty.novelty };
  };
}
function verdictFor(input, novelty) {
  const selfAuthored = input.source === "session-end" || input.source === "jot";
  const proposal = {
    ref: input.span?.hash ?? "authored",
    content: input.content,
    kind: input.kind,
    aliases: input.aliases,
    feeling: input.feeling === null ? null : {
      type: input.feeling.feeling,
      quote: input.feeling.quote,
      subject: input.feeling.subject
    },
    selfAuthoredFeeling: selfAuthored,
    claimedSalience: input.claimed
  };
  if (input.title !== null) {
    proposal.title = input.title;
    proposal.handles = [input.title];
  }
  const dims = dimensionsFrom(input.salience);
  if (dims !== null)
    proposal.dimensions = dims;
  const outcome = gateProposal({
    proposal,
    span: input.span?.text ?? input.content,
    novelty
  });
  const g = outcome.gated;
  if (g.accepted) {
    return {
      ok: true,
      content: g.content,
      title: g.title ?? null,
      aliases: g.aliases,
      records: g.records,
      channels: outcome.channels,
      feeling: g.feeling === null ? null : { feeling: g.feeling.type, quote: "", subject: g.feeling.subject }
    };
  }
  return {
    ok: false,
    gate: g.reason,
    reason: g.blockedBy.join("+"),
    refusedByDesign: true,
    records: g.records,
    channels: outcome.channels,
    blockedBy: [...g.blockedBy]
  };
}
function dimensionsFrom(s) {
  const given = [s.relevance, s.emotional, s.predictive].some((v) => typeof v === "number");
  if (!given)
    return null;
  const n = (v) => typeof v === "number" ? v : 0;
  return { relevance: n(s.relevance), emotional: n(s.emotional), predictive: n(s.predictive) };
}
function gateSweepChunk(chunk, proposals, day, extras = {}, opts = {}) {
  const stripped = proposals.map((p) => ({ ...p, selfAuthoredFeeling: false }));
  const input = {
    ...extras,
    chunkRef: `sweep:${chunk.index}`,
    span: chunk.spans.map((s) => s.text).join(`
`),
    proposals: stripped,
    day
  };
  return encodeChunk(input, opts);
}
function episodeGate() {
  return (input) => {
    const proposal = {
      ref: `episode:${input.sessionId}`,
      content: input.text,
      kind: "self",
      selfAuthoredFeeling: true
    };
    if (input.handles.length > 0)
      proposal.handles = [...input.handles];
    const outcome = gateProposal({
      proposal,
      span: input.text,
      novelty: computeNovelty(null, [])
    });
    const g = outcome.gated;
    if (g.accepted)
      return { ok: true, text: g.content };
    return { ok: false, gate: g.reason, reason: g.blockedBy.join("+") };
  };
}

// src/core/sleep/same.ts
function table(o) {
  return Object.freeze(Object.assign(Object.create(null), o));
}
var KIN = table({
  son: "son",
  sons: "son",
  daughter: "daughter",
  daughters: "daughter",
  wife: "wife",
  husband: "husband",
  mom: "mother",
  mum: "mother",
  mother: "mother",
  dad: "father",
  father: "father",
  brother: "brother",
  brothers: "brother",
  sister: "sister",
  sisters: "sister",
  boyfriend: "boyfriend",
  girlfriend: "girlfriend",
  grandma: "grandmother",
  grandmother: "grandmother",
  grandpa: "grandfather",
  grandfather: "grandfather",
  aunt: "aunt",
  uncle: "uncle",
  niece: "niece",
  nephew: "nephew",
  cousin: "cousin",
  grandson: "grandson",
  granddaughter: "granddaughter",
  stepson: "stepson",
  stepdaughter: "stepdaughter"
});
var WEEKDAYS = table({
  monday: "mon",
  tuesday: "tue",
  wednesday: "wed",
  thursday: "thu",
  friday: "fri",
  saturday: "sat",
  sunday: "sun",
  mon: "mon",
  tue: "tue",
  tues: "tue",
  wed: "wed",
  thu: "thu",
  thur: "thu",
  thurs: "thu",
  fri: "fri",
  sat: "sat",
  sun: "sun"
});
var MONTHS = table({
  jan: 1,
  january: 1,
  feb: 2,
  february: 2,
  mar: 3,
  march: 3,
  apr: 4,
  april: 4,
  may: 5,
  jun: 6,
  june: 6,
  jul: 7,
  july: 7,
  aug: 8,
  august: 8,
  sep: 9,
  sept: 9,
  september: 9,
  oct: 10,
  october: 10,
  nov: 11,
  november: 11,
  dec: 12,
  december: 12
});
var NUMBER_WORDS = table({
  one: "1",
  two: "2",
  three: "3",
  four: "4",
  five: "5",
  six: "6",
  seven: "7",
  eight: "8",
  nine: "9",
  ten: "10",
  eleven: "11",
  twelve: "12",
  thirteen: "13",
  fourteen: "14",
  fifteen: "15",
  sixteen: "16",
  seventeen: "17",
  eighteen: "18",
  nineteen: "19",
  twenty: "20",
  thirty: "30",
  forty: "40",
  fifty: "50",
  sixty: "60",
  seventy: "70",
  eighty: "80",
  ninety: "90",
  hundred: "100"
});
var PETS = table({
  dog: "dog",
  dogs: "dog",
  puppy: "dog",
  pup: "dog",
  cat: "cat",
  cats: "cat",
  kitten: "cat",
  kitty: "cat",
  horse: "horse",
  pony: "horse",
  rabbit: "rabbit",
  bunny: "rabbit",
  hamster: "hamster",
  parrot: "bird",
  bird: "bird",
  goldfish: "fish",
  turtle: "turtle",
  tortoise: "turtle",
  lizard: "lizard",
  snake: "snake",
  goat: "goat",
  chicken: "chicken",
  chickens: "chicken",
  hen: "chicken",
  hens: "chicken"
});
var ZONES = table({
  utc: 0,
  gmt: 0,
  z: 0,
  est: -300,
  edt: -240,
  cst: -360,
  cdt: -300,
  mst: -420,
  mdt: -360,
  pst: -480,
  pdt: -420,
  akst: -540,
  akdt: -480,
  hst: -600,
  ist: 330,
  cet: 60,
  cest: 120,
  bst: 60,
  eet: 120,
  eest: 180,
  wet: 0,
  west: 60,
  jst: 540,
  kst: 540,
  sgt: 480,
  hkt: 480,
  aest: 600,
  aedt: 660,
  nzst: 720,
  nzdt: 780
});
var APPROX = "about|around|roughly|approximately|approx|nearly|almost|some|~";
function numVal(v, tol) {
  const r = (x) => Math.round(x * 100) / 100;
  return tol > 0 ? `${r(v)}~${r(tol)}` : `${r(v)}`;
}
function parseVal(s) {
  if (/^[a-z]+:/.test(s))
    return parseVal(s.slice(s.indexOf(":") + 1));
  const i = s.indexOf("~");
  return i < 0 ? [Number(s), 0] : [Number(s.slice(0, i)), Number(s.slice(i + 1))];
}
function valuesAgree(x, y) {
  const cur = (v) => /^[a-z]+:/.exec(v)?.[0] ?? "";
  if (cur(x) !== cur(y))
    return false;
  const [a, ta] = parseVal(x);
  const [b, tb] = parseVal(y);
  if (Number.isNaN(a) || Number.isNaN(b))
    return x === y;
  return Math.abs(a - b) <= Math.max(ta, tb) + 0.000000001;
}
function halfUnit(raw) {
  const d = raw.includes(".") ? raw.length - raw.indexOf(".") - 1 : 0;
  return 0.5 / 10 ** d;
}
var ROOMS = new Set([
  "kitchen",
  "bathroom",
  "bedroom",
  "garage",
  "basement",
  "attic",
  "hallway",
  "porch",
  "patio",
  "laundry",
  "yard",
  "backyard",
  "driveway",
  "upstairs",
  "downstairs",
  "cellar",
  "loft",
  "shed",
  "barn"
]);
var REGIONS = new Set([
  "alabama",
  "alaska",
  "arizona",
  "arkansas",
  "california",
  "colorado",
  "connecticut",
  "delaware",
  "florida",
  "georgia",
  "hawaii",
  "idaho",
  "illinois",
  "indiana",
  "iowa",
  "kansas",
  "kentucky",
  "louisiana",
  "maine",
  "maryland",
  "massachusetts",
  "michigan",
  "minnesota",
  "mississippi",
  "missouri",
  "montana",
  "nebraska",
  "nevada",
  "ohio",
  "oklahoma",
  "oregon",
  "pennsylvania",
  "tennessee",
  "texas",
  "utah",
  "vermont",
  "virginia",
  "washington",
  "wisconsin",
  "wyoming",
  "carolina",
  "dakota",
  "jersey",
  "hampshire",
  "mexico",
  "york",
  "ontario",
  "quebec",
  "alberta",
  "manitoba",
  "canada",
  "england",
  "scotland",
  "wales",
  "ireland",
  "france",
  "germany",
  "spain",
  "portugal",
  "italy",
  "india",
  "japan",
  "china",
  "australia",
  "brazil",
  "europe",
  "asia",
  "africa",
  "netherlands",
  "sweden",
  "norway",
  "denmark"
]);
var GENERIC_ROLES = new Set(["contractor", "inspector", "coach", "teacher", "tutor", "nurse", "doctor"]);
var ROLES = new Set([
  "plumber",
  "electrician",
  "accountant",
  "doctor",
  "dentist",
  "landlord",
  "lawyer",
  "contractor",
  "mechanic",
  "therapist",
  "vet",
  "nurse",
  "teacher",
  "tutor",
  "coach",
  "realtor",
  "banker",
  "roofer",
  "painter",
  "carpenter",
  "babysitter",
  "nanny",
  "pharmacist",
  "surgeon",
  "pediatrician",
  "optometrist",
  "architect",
  "inspector"
]);
var POLES = table({
  love: "like:+",
  loves: "like:+",
  loved: "like:+",
  likes: "like:+",
  liked: "like:+",
  enjoys: "like:+",
  hate: "like:-",
  hates: "like:-",
  hated: "like:-",
  dislikes: "like:-",
  disliked: "like:-",
  loathes: "like:-",
  passed: "pass:+",
  passes: "pass:+",
  failed: "pass:-",
  fails: "pass:-",
  approved: "approve:+",
  approves: "approve:+",
  accepted: "approve:+",
  accepts: "approve:+",
  rejected: "approve:-",
  rejects: "approve:-",
  declined: "approve:-",
  declines: "approve:-",
  denied: "approve:-",
  won: "win:+",
  wins: "win:+",
  loses: "win:-",
  lost: "win:-",
  lose: "win:-",
  bought: "buy:+",
  buys: "buy:+",
  purchased: "buy:+",
  sold: "buy:-",
  sells: "buy:-",
  hired: "hire:+",
  hires: "hire:+",
  fired: "hire:-",
  fires: "hire:-",
  opened: "open:+",
  reopened: "open:+",
  closed: "open:-",
  increased: "rise:+",
  rose: "rise:+",
  decreased: "rise:-",
  fell: "rise:-",
  enabled: "on:+",
  disabled: "on:-",
  available: "free:+",
  unavailable: "free:-",
  healthy: "well:+",
  sick: "well:-",
  confirmed: "confirm:+",
  confirms: "confirm:+",
  reconfirmed: "confirm:+",
  cancelled: "confirm:-",
  canceled: "confirm:-",
  cancels: "confirm:-",
  attended: "attend:+",
  missed: "attend:-",
  skipped: "attend:-"
});
var MEASURE = new RegExp(`(?:^|[^\\w.:/#$-])(?:(${APPROX})\\s*)?(\\d{1,3}(?:,\\d{3})+(?:\\.\\d+)?|\\d+(?:\\.\\d+)?)\\s*(kgs?|kilos?|kilograms?|grams?|g|mg|mcg|lbs?|pounds?|oz|ounces?|km|kms|kilometers?|kilometres?|miles?|mi|cm|mm|meters?|metres?|ml|liters?|litres?|l|gallons?|gal|gb|mb|tb|kb|mph|kph|km/h|kwh|kw|watts?|w|degrees?|\xB0[cf]?|inch(?:es)?|in\\.|feet|ft|cups?|tbsp|tsp)(?![\\w])`, "g");
var MEASURE_UNIT = table({
  kg: "kg",
  kgs: "kg",
  kilo: "kg",
  kilos: "kg",
  kilogram: "kg",
  kilograms: "kg",
  gram: "g",
  grams: "g",
  g: "g",
  mg: "mg",
  mcg: "mcg",
  lb: "lb",
  lbs: "lb",
  pound: "lb",
  pounds: "lb",
  oz: "oz",
  ounce: "oz",
  ounces: "oz",
  km: "km",
  kms: "km",
  kilometer: "km",
  kilometers: "km",
  kilometre: "km",
  kilometres: "km",
  mile: "mi",
  miles: "mi",
  mi: "mi",
  meter: "m",
  meters: "m",
  metre: "m",
  metres: "m",
  liter: "l",
  liters: "l",
  litre: "l",
  litres: "l",
  l: "l",
  gallon: "gal",
  gallons: "gal",
  watt: "w",
  watts: "w",
  degree: "deg",
  degrees: "deg",
  "\xB0": "deg",
  "\xB0f": "deg",
  "\xB0c": "degc",
  inch: "in",
  inches: "in",
  in: "in",
  feet: "ft",
  cup: "cup",
  cups: "cup"
});
var UNITS = "night|day|hour|minute|week|month|year|ticket|person|people|user|dollar|mile|kid|child|children|guest|seat|room|bed|bath|item|time";
var UNIT_SKIP = new Set([
  "of",
  "and",
  "or",
  "to",
  "in",
  "on",
  "at",
  "by",
  "for",
  "the",
  "a",
  "an",
  "is",
  "was",
  "are",
  "were",
  "am",
  "pm",
  "x",
  "vs",
  "than",
  "more",
  "less",
  "with",
  "from",
  "as",
  "per",
  "into",
  "out",
  "times",
  "then",
  "after",
  "before"
]);
var PLACE_STOP = new Set([
  "the",
  "a",
  "an",
  "i",
  "my",
  "our",
  "his",
  "her",
  "this",
  "that",
  "it",
  "claude",
  "pr",
  "ci",
  "npm",
  "github",
  "chrome",
  "safari",
  "firefox",
  "railway",
  "vercel",
  "slack",
  "discord",
  "reddit",
  "twitter",
  "gmail",
  "google",
  "docs",
  "drive",
  "notion",
  "figma",
  "linear",
  "cursor",
  "codex",
  "chatgpt",
  "haiku",
  "sonnet",
  "opus",
  "fable",
  "desktop",
  "code",
  "terminal",
  "finder",
  "xcode",
  "vscode",
  "macos",
  "linux",
  "windows",
  "ios",
  "android",
  "iphone",
  "ipad",
  "mac",
  "stripe",
  "cloudflare",
  "supabase",
  "postgres",
  "sqlite",
  "bun",
  "node",
  "typescript",
  "python",
  "markdown",
  "json",
  "html",
  "zoom",
  "teams",
  "telegram",
  "whatsapp",
  "messages",
  "mail",
  "calendar",
  "photos",
  "spotify",
  "youtube",
  "amazon",
  "ebay",
  "etsy",
  "airbnb",
  "uber",
  "lyft",
  "excel",
  "word",
  "sheets",
  "dropbox",
  "icloud",
  "testflight",
  "app",
  "store",
  "web",
  "api",
  "cli",
  "mcp",
  "sdk"
]);
var MOTION_TO = /\b(?:fl(?:y|ies|ew|ying|ight)|dr(?:ive|ives|ove|iving)|went|go(?:es|ing)?|mov(?:e|es|ed|ing)|travel(?:s|ed|led|ing)?|trip|head(?:s|ed|ing)?|return(?:s|ed|ing)?|relocat(?:e|es|ed|ing)|arriv(?:e|es|ed|ing)|walk(?:s|ed|ing)?|commut(?:e|es|ed|ing))\s+(?:back\s+|out\s+|over\s+|down\s+|up\s+)?(?:to|into)\s+([A-Z][a-z]{2,})/g;
var NAMED_PLACE = /\b([A-Z][a-z]{2,})\s+(?:Street|St|Avenue|Ave|Road|Rd|Lane|Ln|Drive|Boulevard|Blvd|Park|Lake|Clinic|clinic|Hospital|hospital|School|school|Mall|Center|Centre|Square|Station|station|Airport|airport|Beach|Valley|Hill|Hills)\b/g;
var NAME_STOP = new Set([
  "the",
  "a",
  "an",
  "this",
  "that",
  "these",
  "those",
  "he",
  "she",
  "they",
  "we",
  "it",
  "his",
  "her",
  "our",
  "their",
  "my",
  "your",
  "its",
  "owner",
  "user",
  "assistant",
  "everyone",
  "someone",
  "nobody",
  "today",
  "yesterday",
  "tomorrow",
  "tonight",
  "then",
  "now",
  "also",
  "separately",
  "after",
  "before",
  "from",
  "first",
  "next",
  "last",
  "both",
  "each",
  "every",
  "all",
  "some",
  "no",
  "not",
  "none",
  "one",
  "two",
  "three",
  "there",
  "here",
  "when",
  "while",
  "what",
  "who",
  "why",
  "how",
  "and",
  "but",
  "or",
  "so",
  "if",
  "it's",
  "i",
  "i'm",
  "release",
  "build",
  "test",
  "tests",
  "run",
  "runs",
  "ci",
  "pr",
  "prs",
  "session",
  "seat",
  "seats",
  "note",
  "memory",
  "memories"
]);
var NAME_VERB = /^(?:is|was|has|had|will|would|can|could|did|does|said|says|told|tells|asked|asks|wants|wanted|starts|started|begins|began|got|gets|went|goes|came|comes|made|makes|took|takes|saw|sees|wrote|writes|sent|sends|left|leaves|turned|turns|moved|moves|loves|likes|hates|needs|[a-z]{3,}(?:ed|es))$/;
var RELAY_DATE = /\b(relayed|noted|passed on|written (?:up|down))\s+(?:on\s+)?(?:20\d\d-)?\d{2}-\d{2}\b/gi;
var RELAY_DAY = /(?:relayed|written|noted|logged|posted|reported|recorded|told|passed on)\s+(?:on\s+)?$/i;
var HEDGES = /\b(?:seems?|seemingly|guess(?:ed|ing)?|probably|presumably|likely|maybe|perhaps|not asked|inferred|appears? to|might|i think|assum(?:e|ed|ing)|judging (?:by|from)|suggests?|looks like|apparently|from (?:his|her|their|the) (?:[a-z]+ ){0,2}(?:pattern|patterns|history|habits|behaviou?r))\b/;
var POLE_FLIP = /\b(?:none|no|not|never|nothing|nobody|zero|neither|nor|without)\b|n't\b/;
var STOP_CLAUSE = /\b(?:stopped|quit|ceased|discontinued|gave up|dropped)\s+(?:taking\s+|using\s+|doing\s+)?(?:the\s+|his\s+|her\s+|their\s+|my\s+|our\s+)?((?:[a-z]+\s+){0,3}[a-z]+)/g;
var ATTITUDES = new Set(["lik", "lov", "want", "prefer", "enjoy", "car", "mind", "trust", "agr", "agre", "hat", "need"]);
var NEGATORS = /\b(?:not|never|no longer|no|isn't|aren't|wasn't|weren't|don't|doesn't|didn't|won't|can't|cannot|hasn't|haven't|hadn't|shouldn't|wouldn't|couldn't)\s+(?:yet\s+|been\s+|be\s+|really\s+|actually\s+|a\s+|an\s+|the\s+)?([a-z]+)/g;
var UN_WORDS = /\b(?:un|in)(played|read|done|resolved|answered|merged|published|sent|seen|tested|finished|checked|verified|opened|shipped|reviewed|signed|paid|confirmed|wired|released)\b/g;
var DONE_MARKERS = /\b(?:done|merged|shipped|published|closed|fixed|landed|deployed|finished|completed|answered|resolved|approved|released|installed|pushed|sent|went live|is live|now live)\b/;
var OPEN_MARKERS = /\b(?:pending|waiting|wait(?:s)? on|not yet|no answer yet|todo|to do|planned|will|next step|blocked|queued|draft|unread|unanswered|asked|proposed|open question|in progress|running)\b/;
var STOP = new Set([
  "the",
  "a",
  "an",
  "and",
  "or",
  "of",
  "to",
  "in",
  "on",
  "for",
  "at",
  "by",
  "with",
  "from",
  "is",
  "was",
  "are",
  "were",
  "be",
  "it",
  "its",
  "this",
  "that",
  "as",
  "but",
  "so",
  "if",
  "he",
  "she",
  "they",
  "we",
  "i",
  "my",
  "our",
  "his",
  "her",
  "their",
  "me",
  "him",
  "them",
  "us",
  "you",
  "your",
  "has",
  "have",
  "had",
  "do",
  "does",
  "did",
  "yet",
  "now",
  "then"
]);
function stem(w) {
  let s = w;
  if (s.length > 4 && s.endsWith("ies"))
    s = `${s.slice(0, -3)}y`;
  else if (s.length > 4 && s.endsWith("ied"))
    s = `${s.slice(0, -3)}y`;
  else if (s.length > 5 && s.endsWith("ing"))
    s = s.slice(0, -3);
  else if (s.length > 3 && s.endsWith("ed"))
    s = s.slice(0, -2);
  else if (s.length > 3 && s.endsWith("s") && !s.endsWith("ss"))
    s = s.slice(0, -1);
  return s.length > 3 && s.endsWith("e") ? s.slice(0, -1) : s;
}
var STOPPED = "*stopped";
var OBJ_SKIP = new Set([
  "about",
  "into",
  "over",
  "under",
  "after",
  "before",
  "any",
  "all",
  "some",
  "more",
  "much",
  "very",
  "just",
  "still",
  "really",
  "even",
  "also",
  "only",
  "here",
  "there",
  "out",
  "off",
  "up",
  "down",
  "back",
  "again",
  "one",
  "both"
]);
function firstObject(text, from) {
  const clause = text.slice(from, from + 80).split(/[.;:!?\n]/)[0] ?? "";
  const out = [];
  for (const w of (clause.match(/[a-z]+/g) ?? []).slice(0, 6)) {
    if (w.length > 2 && !STOP.has(w) && !OBJ_SKIP.has(w))
      out.push(stem(w));
    if (out.length === 2)
      break;
  }
  return out;
}
function pad2(n) {
  return n < 10 ? `0${n}` : String(n);
}
function extractParticulars(text) {
  const kin = new Set;
  const days = new Set;
  const weekdays = new Set;
  const times = new Set;
  const versions = new Set;
  const refs = new Set;
  const shas = new Set;
  const storeIds = new Set;
  const runs = new Set;
  const fractions = new Set;
  const decimals = new Set;
  const percents = new Set;
  const numbers = new Set;
  const paths = new Set;
  const negated = new Set;
  const words = new Set;
  const years = new Set;
  const money = new Set;
  const quantities = new Map;
  const places = new Set;
  const roles = new Set;
  const poles = new Set;
  const quotes = new Set;
  const planned = new Set;
  const past = new Set;
  const negObject = new Map;
  const affObject = new Map;
  let rest = text;
  const take = (re, fn) => {
    rest = rest.replace(re, (...args) => {
      const m = args.slice(0, -2);
      fn(m);
      return " ";
    });
  };
  rest = rest.replace(RELAY_DATE, "$1 ");
  take(/\b(?:mem|ctr|drm|epi|prp|sch|rfl|ent|per)_[0-9a-f]{6,}\b/gi, (m) => storeIds.add(m[0].toLowerCase()));
  take(/(?:~\/|\/Users\/[^/\s]+\/|\b[\w.-]+\/)[\w.\-/]*[\w-]\.[a-z]{1,5}\b|~\/[\w.\-/]+/g, (m) => paths.add(m[0].replace(/^\/Users\/[^/\s]+\//, "~/")));
  take(/\bv?(\d+\.\d+\.\d+)\b/g, (m) => versions.add(m[1] ?? m[0]));
  take(/\b(20\d\d)-(\d{2})-(\d{2})(?:T[\d:.]+Z?)?\b/g, (m) => days.add(`${m[2]}-${m[3]}`));
  take(/\b(\d{2})-(\d{2})\b/g, (m) => {
    const mo = Number(m[1]);
    const d = Number(m[2]);
    if (mo >= 1 && mo <= 12 && d >= 1 && d <= 31)
      days.add(`${m[1]}-${m[2]}`);
    else
      numbers.add(m[1] ?? "").add(m[2] ?? "");
  });
  take(/\b(jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\.?\s+(\d{1,2})(?:st|nd|rd|th)?\b/gi, (m) => {
    const mo = MONTHS[(m[1] ?? "").toLowerCase()];
    const d = Number(m[2]);
    if (mo !== undefined && d >= 1 && d <= 31)
      days.add(`${pad2(mo)}-${pad2(d)}`);
  });
  const addTime = (h, mi, zone) => {
    const off = zone === undefined ? undefined : ZONES[zone.toLowerCase()];
    if (off === undefined) {
      times.add(`${pad2(h)}:${pad2(mi)}`);
      return;
    }
    const t = ((h * 60 + mi - off) % 1440 + 1440) % 1440;
    times.add(`${pad2(Math.floor(t / 60))}:${pad2(t % 60)}z`);
  };
  const ZONE_RE = "(?:\\s*(UTC|GMT|Z|[ECMP][SD]T|AK[SD]T|HST|IST|CES?T|BST|EES?T|WES?T|JST|KST|SGT|HKT|AE[SD]T|NZ[SD]T)\\b)?";
  take(new RegExp(`\\b(\\d{1,2})\\s*(am|pm)\\b${ZONE_RE}`, "gi"), (m) => {
    let h = Number(m[1]);
    const ap = (m[2] ?? "").toLowerCase();
    if (ap === "pm" && h < 12)
      h += 12;
    if (ap === "am" && h === 12)
      h = 0;
    addTime(h, 0, m[3]);
  });
  take(new RegExp(`\\b(\\d{1,2}):(\\d{2})(?::\\d{2})?\\s*(am|pm)?\\b${ZONE_RE}`, "gi"), (m) => {
    let h = Number(m[1]);
    const ap = (m[3] ?? "").toLowerCase();
    if (ap === "pm" && h < 12)
      h += 12;
    if (ap === "am" && h === 12)
      h = 0;
    if (h <= 23 && Number(m[2]) <= 59)
      addTime(h, Number(m[2]), m[4]);
  });
  take(/(?:#|\bPR\s*#?|\bpull\/|\bissue\s*#?|\bcard\s*#?)(\d{1,6})\b/gi, (m) => refs.add(m[1] ?? m[0]));
  take(/\b(?=[0-9a-f]*[a-f])(?=[0-9a-f]*\d)[0-9a-f]{7,40}\b/g, (m) => shas.add(m[0].slice(0, 7)));
  take(/\b(run|lap|round|attempt|wave|phase|step|seed|batch|trial|week|wk|sprint|cohort|episode|season)\s*-?\s*(\d+[a-z]?)\b/gi, (m) => {
    const k = (m[1] ?? "").toLowerCase();
    runs.add(`${k === "wk" ? "week" : k}${(m[2] ?? "").toLowerCase()}`);
  });
  take(/\b(Run|Lap|Round|Wave|Phase|Trial|Batch|Arm|Variant|Option|Plan)\s+([A-Z])\b/g, (m) => runs.add(`${(m[1] ?? "").toLowerCase()}${(m[2] ?? "").toLowerCase()}`));
  take(/\b(\d+)\s*(?:of|out of)\s*(\d+)\b/gi, (m) => fractions.add(`${m[1]}/${m[2]}`));
  take(/\b(\d+)\/(\d+)\b/g, (m) => fractions.add(`${m[1]}/${m[2]}`));
  take(/\b(\d+(?:\.\d+)?)\s*%/g, (m) => percents.add(m[1] ?? m[0]));
  take(new RegExp(`(?:\\b(${APPROX})\\s*)?\\$\\s?(\\d{1,3}(?:,\\d{3})+(?:\\.\\d+)?|\\d+(?:\\.\\d+)?)\\s*(k|m|million|thousand|bn|billion)?\\b`, "gi"), (m) => {
    const raw = (m[2] ?? "").replace(/,/g, "");
    const unit = (m[3] ?? "").toLowerCase();
    const mult = unit === "k" || unit === "thousand" ? 1000 : unit === "m" || unit === "million" ? 1e6 : unit === "bn" || unit === "billion" ? 1e9 : 1;
    const v = Number(raw) * mult;
    let tol = mult > 1 ? halfUnit(raw) * mult : 0;
    if (m[1] !== undefined)
      tol = Math.max(tol, 0.05 * v);
    money.add(numVal(v, tol));
  });
  const curOf = (sym) => {
    const t = sym.toLowerCase();
    if (t === "\u20AC" || t.startsWith("eur"))
      return "eur";
    if (t === "\xA3" || t === "gbp" || t === "quid")
      return "gbp";
    if (t === "\xA5" || t === "jpy" || t === "yen")
      return "jpy";
    if (t === "\u20B9" || t === "inr" || t.startsWith("rupee"))
      return "inr";
    if (t === "usd")
      return "";
    return t.replace(/s$/, "");
  };
  const addMoney = (cur, rawIn, unitIn, approx) => {
    const raw = rawIn.replace(/,/g, "");
    const unit = (unitIn ?? "").toLowerCase();
    const mult = unit === "k" || unit === "thousand" ? 1000 : unit === "m" || unit === "million" ? 1e6 : 1;
    const v = Number(raw) * mult;
    let tol = mult > 1 ? halfUnit(raw) * mult : 0;
    if (approx)
      tol = Math.max(tol, 0.05 * v);
    const c = curOf(cur);
    money.add(`${c.length > 0 ? `${c}:` : ""}${numVal(v, tol)}`);
  };
  const AMT = "(\\d{1,3}(?:,\\d{3})+(?:\\.\\d+)?|\\d+(?:\\.\\d+)?)";
  take(new RegExp(`(?:\\b(${APPROX})\\s*)?(\u20AC|\xA3|\xA5|\u20B9|\\b(?:EUR|GBP|JPY|INR|CAD|AUD|CHF|USD|NZD|SEK|NOK|DKK|MXN)\\b)\\s?${AMT}\\s*(k|m|million|thousand)?\\b`, "gi"), (m) => addMoney(m[2] ?? "", m[3] ?? "", m[4], m[1] !== undefined));
  take(new RegExp(`(?:\\b(${APPROX})\\s*)?\\b${AMT}\\s*(k|m|million|thousand)?\\s*(EUR|GBP|JPY|INR|CAD|AUD|CHF|USD|NZD|SEK|NOK|DKK|MXN|euros?|yen|rupees?|quid|pounds? sterling)\\b`, "gi"), (m) => addMoney((m[4] ?? "").replace(/ sterling$/i, "").replace(/^pounds?$/i, "gbp"), m[2] ?? "", m[3], m[1] !== undefined));
  take(/\b((?:19|20)\d\d)\b(?![.,]\d)/g, (m) => years.add(m[1] ?? m[0]));
  take(/\b(\d+\.\d+)\b/g, (m) => decimals.add(m[1] ?? m[0]));
  take(/\b(\d{1,3}(?:,\d{3})+|\d{2,})\b/g, (m) => numbers.add((m[1] ?? m[0]).replace(/,/g, "")));
  const lower = text.toLowerCase();
  const pets = new Set;
  const kinText = lower.replace(/\b([a-z]+)[- ]in[- ]laws?\b/g, (w, k) => {
    const b = KIN[k];
    if (b === undefined)
      return w;
    kin.add(`${b}-in-law`);
    return " ";
  }).replace(/\b(ex|step|half|god)[- ]?([a-z]+)\b/g, (w, pre, k) => {
    const b = KIN[k] ?? (k === "kid" || k === "child" ? "child" : k === "partner" ? "partner" : undefined);
    if (b === undefined)
      return w;
    kin.add(`${pre}-${b}`);
    return " ";
  });
  for (const m of kinText.matchAll(/[a-z]+(?:['\u2019][a-z]*)?/g)) {
    const k = KIN[m[0].replace(/['\u2019](?:s)?$/, "")];
    if (k !== undefined)
      kin.add(k);
  }
  for (const m of lower.matchAll(/[a-z]+(?:['\u2019][a-z]*)?/g)) {
    const w = m[0].replace(/['\u2019](?:s)?$/, "");
    const pet = PETS[w];
    if (pet !== undefined)
      pets.add(pet);
    if (ROOMS.has(w))
      places.add(w);
    const r = ROLES.has(w) ? w : w.endsWith("s") && ROLES.has(w.slice(0, -1)) ? w.slice(0, -1) : null;
    if (r !== null)
      roles.add(r);
    const pole = w === "sold" && /^[\s-]+out\b/.test(lower.slice((m.index ?? 0) + m[0].length)) ? undefined : POLES[w];
    if (pole !== undefined) {
      const before = lower.slice(Math.max(0, (m.index ?? 0) - 60), m.index ?? 0).split(/[.;:!?\n]/).pop() ?? "";
      const flip = POLE_FLIP.test(before.split(/\s+/).filter((x) => x.length > 0).slice(-7).join(" "));
      poles.add(flip ? `${pole.slice(0, -1)}${pole.endsWith("+") ? "-" : "+"}` : pole);
    }
  }
  if (/\bturn(?:ed|s)? down\b/.test(lower))
    poles.add("approve:-");
  if (/\blet (?:[a-z]+ ){1,4}go\b|\blaid off\b/.test(lower))
    poles.add("hire:-");
  if (/\bmade it (?:to|in)\b|\bshowed up\b/.test(lower))
    poles.add("attend:+");
  const numWord = Object.keys(NUMBER_WORDS).join("|");
  const qre = new RegExp(`(?:^|[^\\w.:/#$-])(?:(${APPROX})\\s*)?(\\d{1,3}(?:,\\d{3})+|\\d+|${numWord})\\s+(?:([a-z-]+)\\s+)??((?:[a-z-]+[^s\\W]s)|${UNITS})\\b`, "g");
  for (const m of lower.matchAll(qre)) {
    const raw = m[2] ?? "";
    const unitWord = m[4] ?? "";
    if (UNIT_SKIP.has(unitWord) || STOP.has(unitWord) || MONTHS[unitWord] !== undefined)
      continue;
    if (/^(?:19|20)\d\d$/.test(raw))
      continue;
    const n = Number(NUMBER_WORDS[raw] ?? raw.replace(/,/g, ""));
    const v = numVal(n, m[1] !== undefined ? Math.max(1, 0.05 * n) : 0);
    const mod = m[3] !== undefined && !STOP.has(m[3]) && !UNIT_SKIP.has(m[3]) ? `${stem(m[3])} ` : "";
    const unit = `${mod}${stem(unitWord.replace(/-.*$/, ""))}`;
    const set = quantities.get(unit) ?? new Set;
    set.add(v);
    quantities.set(unit, set);
  }
  for (const m of lower.matchAll(MEASURE)) {
    const u = MEASURE_UNIT[(m[3] ?? "").replace(/\.$/, "")] ?? (m[3] ?? "");
    const n = Number((m[2] ?? "").replace(/,/g, ""));
    const v = numVal(n, m[1] !== undefined ? Math.max(halfUnit(m[2] ?? ""), 0.05 * n) : 0);
    const key = `unit:${u}`;
    const set = quantities.get(key) ?? new Set;
    set.add(v);
    quantities.set(key, set);
  }
  const addPlace = (raw) => {
    const w = (raw ?? "").toLowerCase();
    if (w.length === 0 || PLACE_STOP.has(w) || MONTHS[w] !== undefined || WEEKDAYS[w] !== undefined)
      return;
    if (KIN[w] !== undefined || ROLES.has(w))
      return;
    places.add(w);
  };
  for (const m of text.matchAll(/\b(?:in|at|from|near|visit(?:ing|ed|s)?)\s+([A-Z][a-z]{2,})\b/g))
    addPlace(m[1]);
  for (const m of text.matchAll(MOTION_TO))
    addPlace(m[1]);
  for (const m of text.matchAll(NAMED_PLACE))
    addPlace(m[1]);
  const names = new Set;
  for (const m of text.matchAll(/\b([A-Z][a-z]{2,})(['\u2019]s\b)?(?:\s+([a-z]+))?/g)) {
    const w = (m[1] ?? "").toLowerCase();
    const titled = /\b(?:grandma|grandpa|aunt|uncle|cousin|mr|mrs|ms|dr)\.?\s+$/i.test(text.slice(Math.max(0, (m.index ?? 0) - 10), m.index ?? 0));
    if (m[2] === undefined && !titled && !NAME_VERB.test(m[3] ?? ""))
      continue;
    if (NAME_STOP.has(w) || PLACE_STOP.has(w) || places.has(w) || MONTHS[w] !== undefined || WEEKDAYS[w] !== undefined)
      continue;
    if (KIN[w] !== undefined || ROLES.has(w) || PETS[w] !== undefined || POLES[w] !== undefined)
      continue;
    if (new RegExp(`\\b${w}\\b`).test(text))
      continue;
    names.add(w);
  }
  for (const m of text.matchAll(/(?:^|[\s(:\[])['"\u2018\u201c]((?:[^'"\u2019\u201d\n]|['\u2019](?=[a-z]))[^\n]{2,160}?)['"\u2019\u201d](?=[\s.,;:)!?\]]|$)/g)) {
    const q = (m[1] ?? "").toLowerCase().replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim();
    if (q.split(" ").length >= 2)
      quotes.add(q);
  }
  for (const m of lower.matchAll(/\b(?:plan(?:s|ned|ning)?|going|intends?|aims?|wants?|needs?|will|to-do:?)\s+(?:to\s+)?(?:be\s+)?([a-z]{3,})/g)) {
    const w = m[1] ?? "";
    if (!STOP.has(w))
      planned.add(stem(w));
  }
  for (const w of lower.match(/\b[a-z]{3,}ed\b/g) ?? [])
    past.add(stem(w));
  for (const w of text.match(/\b[A-Za-z]+\b/g) ?? []) {
    const l = w.toLowerCase();
    const day = WEEKDAYS[l];
    if (day === undefined)
      continue;
    if (l.length <= 5 && !/^[A-Z]/.test(w))
      continue;
    weekdays.add(day);
  }
  for (const m of text.matchAll(/\b(?:Mon|Tues?|Wed(?:nes)?|Thu(?:rs?)?|Fri|Satur|Sun)(?:day)?\b/gi)) {
    if (RELAY_DAY.test(text.slice(Math.max(0, (m.index ?? 0) - 24), m.index ?? 0))) {
      const d = WEEKDAYS[m[0].toLowerCase()];
      if (d !== undefined)
        weekdays.delete(d);
    }
  }
  const relDays = new Set;
  if (/\b(?:yesterday|last night)\b/.test(lower))
    relDays.add(-1);
  if (/\b(?:today|tonight|this (?:morning|afternoon|evening))\b/.test(lower))
    relDays.add(0);
  if (/\btomorrow\b/.test(lower))
    relDays.add(1);
  const another = new Set;
  for (const m of lower.matchAll(/\b(?:another|yet another|one more|a second|a new)\s+(?:[a-z]+\s+)?([a-z]{3,})/g))
    another.add(stem(m[1] ?? ""));
  for (const m of lower.matchAll(/\b(?:another|yet another|one more|a second|a new)\s+([a-z]{3,})/g))
    another.add(stem(m[1] ?? ""));
  for (const m of lower.matchAll(NEGATORS)) {
    const w = m[1] ?? "";
    if (w.length > 2 && !STOP.has(w)) {
      const sw = stem(w);
      negated.add(sw);
      if (!negObject.has(sw))
        negObject.set(sw, firstObject(lower, (m.index ?? 0) + m[0].length));
    }
  }
  for (const m of lower.matchAll(STOP_CLAUSE)) {
    const ws = (m[1] ?? "").split(/\s+/).filter((w) => w.length > 2 && !STOP.has(w) && !OBJ_SKIP.has(w));
    for (const w of ws) {
      const sw = stem(w);
      negated.add(sw);
      if (!negObject.has(sw))
        negObject.set(sw, [STOPPED]);
    }
  }
  for (const m of lower.matchAll(UN_WORDS))
    negated.add(stem(m[1] ?? ""));
  const negSpans = lower.replace(NEGATORS, " ").replace(UN_WORDS, " ").replace(STOP_CLAUSE, " ");
  for (const m of negSpans.matchAll(/[a-z]+/g)) {
    const w = m[0];
    if (w.length > 2 && !STOP.has(w)) {
      const sw = stem(w);
      words.add(sw);
      if (!affObject.has(sw))
        affObject.set(sw, firstObject(negSpans, (m.index ?? 0) + w.length));
    }
    const n = NUMBER_WORDS[w];
    if (n !== undefined && n.length >= 2)
      numbers.add(n);
  }
  const months = new Set;
  for (const m of text.matchAll(/\b(January|February|March|April|May|June|July|August|September|October|November|December|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sept?|Oct|Nov|Dec)\b\.?(?!\s*\d)/g)) {
    const w = (m[1] ?? "").toLowerCase();
    if (w === "may" && !/\b(?:in|of|by|since|until|till|early|late|mid|next|last|this|through)\s+$/i.test(text.slice(Math.max(0, (m.index ?? 0) - 10), m.index ?? 0)))
      continue;
    if ((w === "march" || w === "mar") && /^\s+(?:on|to|in|into|through)\b/i.test(text.slice((m.index ?? 0) + m[0].length)))
      continue;
    const mo = MONTHS[w];
    if (mo !== undefined)
      months.add(pad2(mo));
  }
  const caps = new Set;
  for (const m of text.matchAll(/\b[A-Z][a-z]{2,}\b/g)) {
    const before = text.slice(0, m.index ?? 0).trimEnd();
    if (before.length === 0 || /[.!?:;\n(\[\-\u2014"'\u201c]$/.test(before))
      continue;
    caps.add(m[0].toLowerCase());
  }
  const tokens = new Set;
  for (const w of lower.match(/[a-z]+|\d+(?:[.:]\d+)*/g) ?? []) {
    const num = NUMBER_WORDS[w];
    if (num !== undefined)
      tokens.add(num);
    else if (/^\d/.test(w))
      tokens.add(w);
    else if (w.length > 2 && !STOP.has(w))
      tokens.add(stem(w));
  }
  return {
    tokens,
    months,
    caps,
    kin,
    days,
    weekdays,
    times,
    versions,
    refs,
    shas,
    storeIds,
    runs,
    fractions,
    decimals,
    percents,
    numbers,
    paths,
    negated,
    words,
    done: DONE_MARKERS.test(lower),
    open: OPEN_MARKERS.test(lower),
    years,
    money,
    quantities,
    places,
    roles,
    poles,
    quotes,
    planned,
    past,
    negObject,
    affObject,
    hedged: HEDGES.test(lower),
    pets,
    names,
    relDays,
    another,
    shares: new Set([
      ...[...percents].map((x) => String(Math.round(Number(x)))),
      ...[...fractions].map((f) => {
        const [x, y] = f.split("/").map(Number);
        return y !== undefined && x !== undefined && y > 0 && x <= y ? String(Math.round(100 * x / y)) : `f${f}`;
      })
    ]),
    thisSession: /\b(?:clos|end|wrapp|finish|open|start)(?:ed|s|ing)? (?:this|the current) (?:session|seat|chat)\b|\bthis (?:session|seat|chat) (?:closed|ended|wrapped)\b/.test(lower),
    separateItem: /(?:^|[.;:!?\n]\s*)(?:separately|unrelated(?:ly)?|on another note|in other news|side note|another thing)\b(?![-\w])/.test(lower),
    scheduled: /\b(?:scheduled|booked (?:for|in)|is set for|upcoming|coming up|is planned|planned for)\b/.test(lower),
    happened: /\b(?:happened|took place|went (?:well|fine|ok|okay|smoothly)|was held|is done|got done|came and went)\b/.test(lower)
  };
}
function inter(a, b) {
  let n = 0;
  for (const x of a)
    if (b.has(x))
      n += 1;
  return n;
}
function disjoint(a, b) {
  return a.size > 0 && b.size > 0 && inter(a, b) === 0;
}
function differs(a, b, eq = (x, y) => x === y) {
  if (a.size === 0 || b.size === 0)
    return false;
  const lacks = (xs, ys) => [...xs].some((x) => ![...ys].some((y) => eq(x, y)));
  return lacks(a, b) && lacks(b, a);
}
var KEYED_SHORT = 2;
function keyedConflict(a, b, eq) {
  if (!differs(a, b, eq))
    return null;
  const e = eq ?? ((x, y) => x === y);
  const shared = [...a].some((x) => [...b].some((y) => e(x, y)));
  return !shared || a.size <= KEYED_SHORT && b.size <= KEYED_SHORT ? "hard" : "soft";
}
function timesAgree(x, y) {
  const zx = x.endsWith("z");
  const zy = y.endsWith("z");
  if (zx === zy)
    return x === y;
  return x.slice(3, 5) === y.slice(3, 5);
}
function timesNear(x, y) {
  if (timesAgree(x, y))
    return true;
  if (x.endsWith("z") !== y.endsWith("z")) {
    const d = Math.abs(Number(x.slice(3, 5)) - Number(y.slice(3, 5)));
    return Math.min(d, 60 - d) <= 10;
  }
  return minTimeGap(new Set([x]), new Set([y])) <= SAME_TUNABLES.TIME_DRIFT_MIN;
}
var STRONG_SLOTS = ["shas", "storeIds", "refs", "versions", "paths", "runs"];
var WEAK_SLOTS = ["days", "times", "fractions", "decimals", "percents", "numbers"];
function slotSize(p, s) {
  return p[s].size;
}
function compareParticulars(pa, pb) {
  const conflicts = [];
  const flag = (name) => {
    if (!conflicts.includes(name))
      conflicts.push(name);
  };
  const partial = [];
  const keyed = (name, a, b, eq, always = true) => {
    const k = keyedConflict(a, b, eq);
    if (k === "hard" || k === "soft" && always)
      flag(name);
    else if (k === "soft" && !partial.includes(name))
      partial.push(name);
  };
  keyed("who:kin", pa.kin, pb.kin);
  const qualified = (x, y) => [...x.kin].some((k) => {
    const base = /-in-law$/.test(k) ? k.replace(/-in-law$/, "") : /^(?:ex|step|half|god)-/.test(k) ? k.replace(/^[a-z]+-/, "") : null;
    return base !== null && y.kin.has(base) && !y.kin.has(k);
  });
  if (qualified(pa, pb) || qualified(pb, pa))
    flag("who:kin");
  keyed("who:pet", pa.pets, pb.pets);
  keyed("when:day", pa.days, pb.days);
  if (differs(pa.weekdays, pb.weekdays) && !(inter(pa.days, pb.days) > 0 && !differs(pa.days, pb.days))) {
    flag("when:weekday");
  }
  keyed("which:version", pa.versions, pb.versions);
  keyed("how-many:fraction", pa.fractions, pb.fractions);
  if (disjoint(pa.storeIds, pb.storeIds))
    flag("which:memory-ref");
  keyed("which:run", pa.runs, pb.runs);
  if (disjoint(pa.refs, pb.refs))
    flag("which:numbered-item");
  if (disjoint(pa.shas, pb.shas))
    flag("which:commit");
  if (disjoint(pa.decimals, pb.decimals))
    flag("how-many:value");
  if (disjoint(pa.percents, pb.percents))
    flag("how-many:percent");
  const pctOnly = (p) => p.percents.size > 0 && p.fractions.size === 0;
  const fracOnly = (p) => p.fractions.size > 0 && p.percents.size === 0;
  if (pctOnly(pa) && fracOnly(pb) || fracOnly(pa) && pctOnly(pb)) {
    keyed("how-many:share", pa.shares, pb.shares, (x, y) => x === y || Math.abs(Number(x) - Number(y)) <= 2);
  }
  keyed("how-many:money", pa.money, pb.money, valuesAgree, true);
  keyed("when:year", pa.years, pb.years);
  let timeHard = false;
  if (differs(pa.times, pb.times, timesAgree)) {
    flag("when:time");
    timeHard = differs(pa.times, pb.times, timesNear);
  }
  for (const [unit, va] of pa.quantities) {
    const vb = pb.quantities.get(unit);
    if (vb !== undefined)
      keyed("how-many:count", va, vb, valuesAgree, true);
  }
  keyed("when:month", pa.months, pb.months);
  const unmatched = (x, y) => [...x].filter((v) => !y.has(v));
  const levels = (x, y, loose) => x.length > 0 && y.length > 0 && (x.every(loose) && !y.some(loose) || y.every(loose) && !x.some(loose));
  if (differs(pa.places, pb.places) && levels(unmatched(pa.places, pb.places), unmatched(pb.places, pa.places), (v) => REGIONS.has(v))) {
    if (!partial.includes("where:place-level"))
      partial.push("where:place-level");
  } else
    keyed("where:place", pa.places, pb.places);
  if (differs(pa.roles, pb.roles) && levels(unmatched(pa.roles, pb.roles), unmatched(pb.roles, pa.roles), (v) => GENERIC_ROLES.has(v))) {
    if (!partial.includes("who:role-level"))
      partial.push("who:role-level");
  } else
    keyed("who:role", pa.roles, pb.roles);
  if (differs(pa.names, pb.names) && !partial.includes("who:name"))
    partial.push("who:name");
  for (const x of pa.poles) {
    const axis = x.slice(0, -1);
    const other = `${axis}${x.endsWith("+") ? "-" : "+"}`;
    if (pb.poles.has(other) && !pb.poles.has(x) && !pa.poles.has(other)) {
      flag("yes-no:antonym");
      break;
    }
  }
  const flipped = [];
  for (const w of pa.negated) {
    if (pb.words.has(w) && !pb.negated.has(w) && !pa.words.has(w))
      flipped.push(w);
  }
  for (const w of pb.negated) {
    if (pa.words.has(w) && !pa.negated.has(w) && !pb.words.has(w))
      flipped.push(w);
  }
  if (flipped.length > 0)
    flag("yes-no:negation");
  let sharedStrong = 0;
  let onlyStrongA = 0;
  let onlyStrongB = 0;
  for (const s of STRONG_SLOTS) {
    const n = inter(pa[s], pb[s]);
    sharedStrong += n;
    onlyStrongA += pa[s].size - n;
    onlyStrongB += pb[s].size - n;
  }
  let sharedAll = sharedStrong;
  for (const s of WEAK_SLOTS)
    sharedAll += inter(pa[s], pb[s]);
  let sizeA = 0;
  let sizeB = 0;
  const onlyA = [];
  const onlyB = [];
  for (const s of [...STRONG_SLOTS, ...WEAK_SLOTS]) {
    sizeA += slotSize(pa, s);
    sizeB += slotSize(pb, s);
    if ([...pa[s]].some((x) => !pb[s].has(x)))
      onlyA.push(s);
    if ([...pb[s]].some((x) => !pa[s].has(x)))
      onlyB.push(s);
  }
  const small = Math.min(sizeA, sizeB);
  return {
    conflict: conflicts[0] ?? null,
    conflicts,
    timeHard,
    partial,
    flipped,
    sharedStrong,
    sharedAll,
    coverage: small === 0 ? 0 : sharedAll / small,
    onlyA,
    onlyB,
    onlyStrongA,
    onlyStrongB
  };
}
function notACandidate(m) {
  if (m.type === "schema")
    return "schema-row";
  if (m.type === "episode")
    return "episode";
  if (m.type !== "memory")
    return `type:${m.type}`;
  if (m.source === "episode")
    return "chapter";
  if (m.source === "reflection")
    return "reflection";
  if (m.source === "dreamed")
    return "dream";
  if (m.experience)
    return "experience";
  return null;
}
var SAME_TUNABLES = {
  MERGE_WINDOW_MS: 3 * 3600000,
  COS_CLOSE: 0.85,
  COVERAGE_CLOSE: 0.5,
  COS_ANCHORED: 0.75,
  SHARED_ANCHORED: 3,
  COVERAGE_ANCHORED: 0.75,
  ANCHORED_WINDOW_MS: 3600000,
  ANCHORED_LEN_RATIO: 2,
  COS_NEAR_COPY: 0.95,
  NEAR_COPY_WINDOW_MS: 24 * 3600000,
  COS_QUOTE_REWRITE: 0.8,
  TIME_DRIFT_MIN: 60,
  JUDGE_WINDOW_MS: 24 * 3600000,
  QUOTE_SWAP_MAX: 2,
  COS_REWRITE: 0.9,
  REWRITE_WINDOW_MS: 30 * 60000,
  COS_FLIP: 0.8,
  FLIP_WINDOW_MS: 2 * 86400000,
  FLIP_MAX_CHARS: 600,
  SWAP_MAX: 2,
  SWAP_MIN_SHARED: 4,
  STRAY_MIN_WORDS: 6,
  STRAY_MAX_OVERLAP: 0.15,
  SHORT_NOTE_CHARS: 240,
  RELAY_WINDOW_MS: 3 * 3600000,
  BATCH_GAP_MS: 90000
};
function fullText(m) {
  return m.title !== null && m.title.length > 0 ? `${m.title}
${m.body}` : m.body;
}
function later(a, b) {
  const ta = a.createdAt ?? 0;
  const tb = b.createdAt ?? 0;
  if (ta !== tb)
    return ta > tb ? a : b;
  return a.id > b.id ? a : b;
}
function fuller(a, b) {
  const la = fullText(a).length;
  const lb = fullText(b).length;
  if (la !== lb)
    return la > lb ? a : b;
  return later(a, b);
}
function sameVerdict(input, pa, pb) {
  const base = arithmeticVerdict(input, pa, pb);
  if (base.judgeable !== true)
    return base;
  const j = input.judge;
  const opinions = j === undefined || j === null ? [] : Array.isArray(j) ? j : [j];
  return applyJudges(base, opinions, input.a, input.b);
}
var JUDGE_SAMPLES = 2;
var MERGE_KINDS = new Set(["same-event", "same-fact-union"]);
var NEWER_KINDS = new Set(["status-moved", "wording-replaced"]);
function applyJudges(base, js, a, b) {
  const tag = (s) => `judge:${s}`;
  const apartBy = (decidedBy) => ({ verdict: "apart", keep: null, carry: null, decidedBy, judgeable: true });
  if (js.length === 0) {
    return base.verdict === "merge" || base.verdict === "newer" ? apartBy(`needs-judge:${base.decidedBy}`) : base;
  }
  const blocking = js.find((j) => !MERGE_KINDS.has(j.decidedBy) && !NEWER_KINDS.has(j.decidedBy));
  const first = js[0];
  const wantsMerge = js.every((j) => j.verdict === "merge" && j.confidence === "high" && MERGE_KINDS.has(j.decidedBy));
  const wantsNewer = js.every((j) => j.verdict === "newer" && j.confidence === "high" && NEWER_KINDS.has(j.decidedBy));
  if (blocking !== undefined)
    return apartBy(tag(blocking.decidedBy));
  if (js.length < JUDGE_SAMPLES) {
    return wantsMerge || wantsNewer ? apartBy(tag("one-sample")) : apartBy(tag(first.decidedBy));
  }
  if (wantsMerge) {
    if (BUNDLE_RISK.has(base.decidedBy) && js.some((j) => j.decidedBy !== "same-event"))
      return apartBy(tag("union-over-second-topic"));
    if (LATER_STATE.has(base.decidedBy))
      return apartBy(tag("no-merge-over-a-moved-particular"));
    const named = new Set(js.map((j) => j.keep));
    const pick = named.size === 1 && (first.keep === a.id || first.keep === b.id) ? first.keep === a.id ? a : b : null;
    const other = pick === a ? b : a;
    const keep = pick !== null && fullText(pick).length >= KEEP_SHORT_RATIO * fullText(other).length ? pick : fuller(a, b);
    return { verdict: "merge", keep: keep.id, carry: base.verdict === "merge" ? base.carry : null, decidedBy: tag(first.decidedBy), judgeable: true };
  }
  if (wantsNewer) {
    if (base.batchSibling === true)
      return apartBy(tag("newer-over-batch-sibling"));
    const keeps = new Set(js.map((j) => j.keep));
    const keep = first.keep;
    if (keeps.size !== 1 || keep === null || keep !== a.id && keep !== b.id)
      return apartBy(tag("newer-keep-split"));
    const fadedId = keep === a.id ? b.id : a.id;
    if ((base.secondItemIn ?? []).includes(fadedId))
      return apartBy(tag("newer-over-bundle"));
    const [kept, faded] = keep === a.id ? [a, b] : [b, a];
    const pk = extractParticulars(fullText(kept));
    const pf = extractParticulars(fullText(faded));
    if (pk.open && pf.done && !pf.open)
      return apartBy(tag("newer-keeps-open-over-done"));
    return { verdict: "newer", keep, carry: null, decidedBy: tag(first.decidedBy), judgeable: true };
  }
  const split = js.some((j) => j.verdict !== first.verdict || j.confidence !== first.confidence);
  return apartBy(tag(split ? "samples-split" : first.decidedBy));
}
var KEEP_SHORT_RATIO = 0.6;
var BUNDLE_RISK = new Set(["which:second-topic", "which:second-topic-prose", "which:quote"]);
var LATER_STATE = new Set(["yes-no:status-moved", "yes-no:plan-done", "which:quote-reworded"]);
function arithmeticVerdict(input, pa, pb) {
  const { a, b, cosine } = input;
  const T = SAME_TUNABLES;
  const apart = (decidedBy) => ({ verdict: "apart", keep: null, carry: null, decidedBy });
  const skip = (decidedBy) => ({ verdict: "skip", keep: null, carry: null, decidedBy });
  if (a.id === b.id)
    return skip("self-pair");
  const exA = notACandidate(a);
  const exB = notACandidate(b);
  if (exA !== null || exB !== null)
    return skip(`not-candidate:${exA ?? exB}`);
  if (input.linkedBy !== null)
    return skip(`linked:${input.linkedBy}`);
  const A = pa ?? extractParticulars(fullText(a));
  const B = pb ?? extractParticulars(fullText(b));
  const cmp = compareParticulars(A, B);
  const cos = cosine ?? 0;
  const gap = a.createdAt !== null && b.createdAt !== null ? Math.abs(a.createdAt - b.createdAt) : Number.POSITIVE_INFINITY;
  const sameSeat = a.session !== null && a.session === b.session;
  const newer = (decidedBy) => ({ verdict: "newer", keep: later(a, b).id, carry: null, decidedBy });
  const qa = [...A.quotes].filter((q) => !B.quotes.has(q));
  const qb = [...B.quotes].filter((q) => !A.quotes.has(q));
  const secondItemIn = [
    ...cmp.onlyStrongA > 0 || A.separateItem || qa.length > 0 && qb.length === 0 || strayClause(fullText(a), B.tokens) ? [a.id] : [],
    ...cmp.onlyStrongB > 0 || B.separateItem || qb.length > 0 && qa.length === 0 || strayClause(fullText(b), A.tokens) ? [b.id] : []
  ];
  const batchSibling = sameSeat && gap <= T.BATCH_GAP_MS;
  const flags = { secondItemIn, batchSibling };
  const laterState = (decidedBy) => ({
    verdict: "apart",
    keep: null,
    carry: null,
    decidedBy,
    judgeable: true,
    ...flags
  });
  const soft = (decidedBy) => ({
    verdict: "apart",
    keep: null,
    carry: null,
    decidedBy,
    judgeable: gap <= T.JUDGE_WINDOW_MS,
    ...flags
  });
  if (a.people.length > 0 && b.people.length > 0 && !a.people.some((p) => b.people.includes(p))) {
    return apart("who:person");
  }
  if (cmp.conflict === "who:kin")
    return apart("who:kin");
  if (A.thisSession && B.thisSession && a.session !== null && b.session !== null && a.session !== b.session) {
    return apart("which:this-session");
  }
  const anotherOf = (X, Y) => [...X.another].some((w) => Y.tokens.has(w) && !Y.another.has(w));
  const anotherInstance = anotherOf(A, B) || anotherOf(B, A);
  const apartInTime = (X, Y) => [...X.times].some((x) => ![...Y.times].some((y) => timesAgree(x, y)) && minTimeGap(new Set([x]), Y.times) >= 15);
  if (anotherInstance && (A.times.size > 0 && B.times.size > 0 && (apartInTime(A, B) || apartInTime(B, A)) || keyedConflict(A.days, B.days) === "hard")) {
    return apart("which:another-instance");
  }
  if (disjoint(A.names, B.names) && Math.max(fullText(a).length, fullText(b).length) <= T.SHORT_NOTE_CHARS) {
    return apart("who:name");
  }
  if (A.separateItem !== B.separateItem)
    return apart("which:separate-item");
  if (A.relDays.size > 0 && B.relDays.size > 0 && a.createdAt !== null && b.createdAt !== null) {
    const day = (t, off) => addDays(utcDate(t), off);
    const ra = new Set([...A.relDays].map((o) => day(a.createdAt, o)));
    const rb = new Set([...B.relDays].map((o) => day(b.createdAt, o)));
    if (differs(ra, rb))
      return apart("when:relative-day");
  }
  const relayClose = !sameSeat && gap <= T.RELAY_WINDOW_MS;
  if (a.eventDay !== null && b.eventDay !== null && a.eventDay.slice(0, 10) !== b.eventDay.slice(0, 10)) {
    const off = Math.abs(Date.parse(a.eventDay.slice(0, 10)) - Date.parse(b.eventDay.slice(0, 10)));
    if (relayClose && off <= 86400000)
      return soft("when:event-day-relay");
    return apart("when:event-day");
  }
  if (sameSeat && a.saidBy !== null && b.saidBy !== null && a.saidBy === "owner" !== (b.saidBy === "owner")) {
    return apart("source:said-by");
  }
  const guessed = (m, p) => m.saidBy === "inferred" || m.saidBy !== "owner" && p.hedged;
  if (a.saidBy === "owner" && guessed(b, B) || b.saidBy === "owner" && guessed(a, A)) {
    if (relayClose && !A.hedged && !B.hedged)
      return soft("source:owner-vs-relay");
    return apart("source:owner-vs-inferred");
  }
  if (sameSeat && gap <= T.BATCH_GAP_MS && a.updates !== null && b.updates !== null && a.updates !== b.updates) {
    return apart("which:batch-sibling");
  }
  let timeDrift = false;
  const hard = cmp.conflicts.filter((c) => {
    if (c === "yes-no:negation")
      return false;
    if (c === "when:time" && !cmp.timeHard) {
      timeDrift = true;
      return false;
    }
    return true;
  });
  if (hard.length > 0)
    return apart(hard[0] ?? "conflict");
  if (cmp.flipped.length > 0) {
    const short = Math.max(fullText(a).length, fullText(b).length) <= T.FLIP_MAX_CHARS;
    if (cmp.flipped.some((w) => ATTITUDES.has(w)))
      return apart("yes-no:attitude");
    if (short && flipIsSameThing(cmp.flipped, A, B, sameSeat)) {
      if (gap <= T.FLIP_WINDOW_MS && cos >= T.COS_FLIP)
        return laterState("yes-no:status-moved");
      return apart("yes-no:negation");
    }
    return soft("yes-no:negation-elsewhere");
  }
  const [pe, pl] = (a.createdAt ?? 0) <= (b.createdAt ?? 0) ? [A, B] : [B, A];
  const doneNow = [...pe.planned].filter((v) => pl.past.has(v) && !pe.past.has(v) && !pl.planned.has(v));
  const schedThenHappened = pe.scheduled && !pe.happened && pl.happened;
  if ((doneNow.length > 0 || schedThenHappened) && a.createdAt !== b.createdAt) {
    if (gap <= T.FLIP_WINDOW_MS && cos >= T.COS_FLIP)
      return laterState("yes-no:plan-done");
    return apart("yes-no:plan-done");
  }
  if (timeDrift)
    return soft("when:time-drift");
  if (anotherInstance)
    return soft("which:another-maybe");
  if (cmp.partial.length > 0)
    return soft(`${cmp.partial[0]}-partial`);
  if (qa.length > 0 && qb.length > 0) {
    const variant = qa.some((x) => qb.some((y) => quoteVariant(x, y)));
    if (variant && gap <= T.REWRITE_WINDOW_MS && cos >= T.COS_QUOTE_REWRITE)
      return laterState("which:quote-reworded");
    return soft("which:quote");
  }
  if (A.hedged !== B.hedged)
    return soft("source:hedged");
  const swap = oneForOneSwap(A.tokens, B.tokens);
  if (swap !== null && !(sameSeat && gap <= T.REWRITE_WINDOW_MS))
    return apart(swap);
  if (cmp.onlyStrongA + cmp.onlyStrongB > 0)
    return soft("which:second-topic");
  if (sameSeat) {
    if (batchSibling)
      return soft("which:batch-sibling");
    if (gap <= T.REWRITE_WINDOW_MS && cos >= T.COS_REWRITE)
      return newer("same-seat-rewrite");
    return soft("same-seat:not-a-copy");
  }
  let reason = null;
  if (cos >= T.COS_NEAR_COPY && cmp.sharedAll >= 1 && gap <= T.NEAR_COPY_WINDOW_MS)
    reason = "near-copy";
  else if (gap <= T.MERGE_WINDOW_MS && cos >= T.COS_CLOSE && cmp.sharedAll >= 1 && cmp.coverage >= T.COVERAGE_CLOSE) {
    reason = "close-and-shared";
  } else if (gap <= T.ANCHORED_WINDOW_MS && cos >= T.COS_ANCHORED && cmp.sharedStrong >= 1 && cmp.sharedAll >= T.SHARED_ANCHORED && cmp.coverage >= T.COVERAGE_ANCHORED && lengthRatio(a, b) <= T.ANCHORED_LEN_RATIO) {
    reason = "anchored";
  }
  if (reason === null)
    return soft(gap > T.MERGE_WINDOW_MS ? "when:written-apart" : "not-enough-shared");
  if (strayClause(fullText(a), B.tokens) || strayClause(fullText(b), A.tokens)) {
    return soft("which:second-topic-prose");
  }
  if (reason === "near-copy") {
    const d = nearCopyDiff(A, B);
    if (d !== null)
      reason = `near-copy-diff:${d}`;
  }
  const keep = fuller(a, b);
  const other = keep === a ? cmp.onlyB : cmp.onlyA;
  return {
    verdict: "merge",
    keep: keep.id,
    carry: other.length > 0 ? other.join(",") : null,
    decidedBy: reason,
    judgeable: reason !== "near-copy" && gap <= T.JUDGE_WINDOW_MS,
    ...flags
  };
}
var STATUS_STEMS = new Set([
  "not",
  "never",
  "no",
  "none",
  "cancel",
  "cancelled",
  "confirm",
  "confirmed",
  "missed",
  "made",
  "before",
  "after",
  "done",
  "pending",
  "waiting",
  "sold",
  "bought",
  "won",
  "lost",
  "passed",
  "failed",
  "open",
  "opened",
  "closed",
  "approved",
  "rejected",
  "declined",
  "started",
  "stopped",
  "finished",
  "late",
  "early",
  "ex",
  "law",
  "step",
  "half",
  "former",
  "late",
  "postponed",
  "moved",
  "delayed",
  "refund",
  "refunded",
  "returned",
  "broken",
  "fixed",
  "without",
  "only",
  "except",
  "instead",
  "again",
  "another"
].map(stem));
function nearCopyDiff(A, B) {
  const only = (x, y) => [...x].filter((t) => !y.has(t));
  const diff = [...only(A.tokens, B.tokens), ...only(B.tokens, A.tokens)];
  if (diff.some((t) => /^\d/.test(t)))
    return "number";
  if (diff.some((t) => STATUS_STEMS.has(t) || KIN[t] !== undefined || KIN[`${t}s`] !== undefined))
    return "word";
  const capsOnly = (X, Y) => [...X.caps].some((c) => !Y.caps.has(c) && !Y.tokens.has(stem(c)));
  if (capsOnly(A, B) || capsOnly(B, A))
    return "name";
  return null;
}
function minTimeGap(a, b) {
  const mins = (t) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));
  let best = Number.POSITIVE_INFINITY;
  for (const x of a) {
    for (const y of b) {
      const d = Math.abs(mins(x) - mins(y));
      best = Math.min(best, d, 1440 - d);
    }
  }
  return best;
}
function flipIsSameThing(flipped, A, B, sameSeat) {
  for (const w of flipped) {
    const [neg, aff] = A.negated.has(w) && B.words.has(w) ? [A, B] : [B, A];
    const on = neg.negObject.get(w) ?? [];
    const oa = aff.affObject.get(w) ?? [];
    if (on[0] === STOPPED)
      continue;
    if (on.length === 0 && oa.length === 0 && sameSeat)
      continue;
    if (on.length === 0 || oa.length === 0)
      return false;
    const n0 = on[0] ?? "";
    const a0 = oa[0] ?? "";
    if (!(oa.includes(n0) || on.includes(a0)))
      return false;
  }
  return true;
}
function quoteVariant(x, y) {
  const xs = new Set(x.split(" "));
  const ys = new Set(y.split(" "));
  const i = inter(xs, ys);
  const ox = xs.size - i;
  const oy = ys.size - i;
  return i >= 2 && ox >= 1 && oy >= 1 && ox <= SAME_TUNABLES.QUOTE_SWAP_MAX && oy <= SAME_TUNABLES.QUOTE_SWAP_MAX;
}
function oneForOneSwap(a, b) {
  const onlyA = [...a].filter((x) => !b.has(x));
  const onlyB = [...b].filter((x) => !a.has(x));
  const shared = a.size - onlyA.length;
  if (onlyA.length === 0 || onlyB.length === 0)
    return null;
  if (onlyA.length > SAME_TUNABLES.SWAP_MAX || onlyB.length > SAME_TUNABLES.SWAP_MAX)
    return null;
  if (shared < SAME_TUNABLES.SWAP_MIN_SHARED)
    return null;
  const numeric = [...onlyA, ...onlyB].some((x) => /^\d/.test(x));
  return numeric ? "swap:number" : "swap:word";
}
function contentTokens(text) {
  const out = [];
  for (const w of text.toLowerCase().match(/[a-z]+|\d+(?:[.:]\d+)*/g) ?? []) {
    const num = NUMBER_WORDS[w];
    if (num !== undefined)
      out.push(num);
    else if (/^\d/.test(w))
      out.push(w);
    else if (w.length > 2 && !STOP.has(w))
      out.push(stem(w));
  }
  return out;
}
function strayClause(text, other) {
  for (const sentence of text.split(/(?<=[.;!?])\s+|\n+/)) {
    const toks = contentTokens(sentence);
    if (toks.length < SAME_TUNABLES.STRAY_MIN_WORDS)
      continue;
    const hit = toks.filter((t) => other.has(t)).length;
    if (hit / toks.length < SAME_TUNABLES.STRAY_MAX_OVERLAP)
      return true;
  }
  return false;
}
function lengthRatio(a, b) {
  const la = fullText(a).length;
  const lb = fullText(b).length;
  return Math.max(la, lb) / Math.max(1, Math.min(la, lb));
}

// src/core/same-links.ts
var SAME_LINK_TUNABLES = {
  ON: true,
  JUDGE: false,
  LOOKBACK_DAYS: 1,
  NEIGHBOURS: 8,
  COS_FLOOR: 0.7
};
var WOULD_MERGE = /^needs-judge:(?:close-and-shared|anchored)/;
var RELAY_VETOES = new Set(["when:event-day-relay", "source:owner-vs-relay"]);
var MERGE_KINDS2 = new Set(["same-event", "same-fact-union"]);
function sameLinkDecision(input, judge) {
  const { a, b } = input;
  const gap = a.createdAt !== null && b.createdAt !== null ? Math.abs(a.createdAt - b.createdAt) : Number.POSITIVE_INFINITY;
  const sameSeat = a.session !== null && a.session === b.session;
  if (sameSeat && gap <= SAME_TUNABLES.BATCH_GAP_MS)
    return { link: false, why: "batch-sibling" };
  const base = sameVerdict({ ...input, judge: null });
  const arithmetic = (why) => {
    const turn = wordsTurn(a, b);
    return turn === null ? { link: true, why } : { link: false, why: turn };
  };
  if (base.verdict === "skip")
    return { link: false, why: base.decidedBy };
  if (base.verdict === "merge")
    return arithmetic(base.decidedBy);
  if (base.batchSibling === true)
    return { link: false, why: "batch-sibling" };
  if (base.judgeable !== true)
    return { link: false, why: base.decidedBy };
  const opinions = judge ?? [];
  if (opinions.length > 0) {
    if (opinions.every((j) => j.verdict === "merge" && MERGE_KINDS2.has(j.decidedBy)))
      return { link: true, why: `judge:relay` };
    if (opinions.some((j) => j.decidedBy === "bundle"))
      return { link: true, why: "judge:bundle" };
    return { link: false, why: `judge:${opinions[0]?.decidedBy ?? "apart"}` };
  }
  if (WOULD_MERGE.test(base.decidedBy))
    return arithmetic(base.decidedBy);
  if (RELAY_VETOES.has(base.decidedBy)) {
    const eased = base.decidedBy === "when:event-day-relay" ? { ...input, b: { ...b, eventDay: a.eventDay } } : { ...input, a: { ...a, saidBy: null }, b: { ...b, saidBy: null } };
    const again = sameVerdict({ ...eased, judge: null });
    if (again.verdict === "merge" || WOULD_MERGE.test(again.decidedBy))
      return arithmetic(`${base.decidedBy}:${again.decidedBy.replace(/^needs-judge:/, "")}`);
    return { link: false, why: base.decidedBy };
  }
  return { link: false, why: base.decidedBy };
}
var TURNING_WORDS = new Set([
  "on",
  "off",
  "up",
  "down",
  "in",
  "out",
  "over",
  "under",
  "no",
  "not",
  "nor",
  "or",
  "if",
  "he",
  "she",
  "his",
  "her",
  "hers",
  "him",
  "they",
  "them",
  "their",
  "we",
  "us",
  "our",
  "you",
  "your",
  "i",
  "me",
  "my",
  "it",
  "its",
  "almost",
  "nearly",
  "barely",
  "hardly",
  "only",
  "just",
  "unless",
  "until",
  "except",
  "maybe",
  "probably"
]);
function lcsLength(x, y) {
  let prev = new Array(y.length + 1).fill(0);
  let cur = new Array(y.length + 1).fill(0);
  for (let i = 1;i <= x.length; i += 1) {
    for (let j = 1;j <= y.length; j += 1) {
      cur[j] = x[i - 1] === y[j - 1] ? (prev[j - 1] ?? 0) + 1 : Math.max(prev[j] ?? 0, cur[j - 1] ?? 0);
    }
    [prev, cur] = [cur, prev];
  }
  return prev[y.length] ?? 0;
}
function wordsTurn(a, b) {
  const seq = (m) => `${m.title ?? ""}
${m.body}`.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
  const sa = seq(a);
  const sb = seq(b);
  if (sa.join(" ") === sb.join(" "))
    return null;
  const count = (xs) => {
    const m = new Map;
    for (const x of xs)
      m.set(x, (m.get(x) ?? 0) + 1);
    return m;
  };
  const ca = count(sa);
  const cb = count(sb);
  const diff = [];
  for (const [w, n] of ca)
    if ((cb.get(w) ?? 0) !== n)
      diff.push(w);
  for (const [w, n] of cb)
    if ((ca.get(w) ?? 0) !== n && !ca.has(w))
      diff.push(w);
  if (diff.length === 0)
    return "words:order";
  let sharedCount = 0;
  for (const [w, n] of ca)
    sharedCount += Math.min(n, cb.get(w) ?? 0);
  if (lcsLength(sa, sb) < sharedCount)
    return "words:order";
  for (const [w, n] of ca) {
    const m = cb.get(w);
    if (m !== undefined && m !== n && w.length > 2 && !STOPWORDS.has(w))
      return "words:retold";
  }
  if (diff.some((w) => /\d/.test(w)))
    return "words:number";
  if (diff.some((w) => TURNING_WORDS.has(w)))
    return "words:turning-word";
  return null;
}
function relayHolds(relay, original) {
  const v = sameVerdict({ a: original, b: relay, cosine: null, linkedBy: null, judge: null });
  if (v.verdict === "apart" && v.judgeable !== true)
    return { link: false, why: v.decidedBy };
  const turn = wordsTurn(original, relay);
  if (turn !== null)
    return { link: false, why: turn };
  const added = relayAdds(relay, original);
  if (added !== null)
    return { link: false, why: added };
  return { link: true, why: "relay" };
}
var RELAY_EXTRA_WORDS = 8;
var RELAY_ALIGN_MAX = 250000;
function relayAdds(relay, original) {
  const text = `${relay.title ?? ""}
${relay.body}`.toLowerCase();
  const toks = [...text.matchAll(/[\p{L}\p{N}]+/gu)].map((m) => ({ w: m[0], at: m.index ?? 0, end: (m.index ?? 0) + m[0].length }));
  const orig = `${original.title ?? ""}
${original.body}`.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
  const n = toks.length;
  const k = orig.length;
  if (n * k > RELAY_ALIGN_MAX)
    return "words:too-long";
  const dp = Array.from({ length: n + 1 }, () => new Array(k + 1).fill(0));
  for (let i = n - 1;i >= 0; i -= 1) {
    for (let j = k - 1;j >= 0; j -= 1) {
      dp[i][j] = toks[i].w === orig[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }
  const matched = [];
  for (let i = 0, j = 0;i < n && j < k; ) {
    if (toks[i].w === orig[j]) {
      matched.push(i);
      i += 1;
      j += 1;
    } else if (dp[i + 1][j] >= dp[i][j + 1])
      i += 1;
    else
      j += 1;
  }
  if (matched.length === 0)
    return "words:added";
  const first = matched[0];
  const last = matched[matched.length - 1];
  if (last - first + 1 !== matched.length)
    return "words:added";
  if (n - matched.length > RELAY_EXTRA_WORDS)
    return "words:added";
  if (last < n - 1 && /[.;!?]\s*[\p{L}\p{N}]/u.test(text.slice(toks[last].end)))
    return "words:added";
  return null;
}
function sameMemoryOf(store, id, persons, denied = new Set) {
  if (denied.has(id))
    return null;
  const r = store.row(id);
  if (r === undefined || r.archived !== 0 || r.superseded_by !== null)
    return null;
  let meta = {};
  try {
    meta = JSON.parse(r.meta);
  } catch {
    meta = {};
  }
  return {
    id: r.id,
    type: r.type,
    kind: r.kind,
    source: r.source,
    title: r.title,
    body: r.body,
    saidBy: r.said_by,
    folder: r.origin_scope,
    session: r.origin_session,
    createdAt: r.created_at,
    eventDay: r.happened_on ?? r.event_date ?? r.occurred_on ?? null,
    people: store.subjectsOf(id).filter((s) => persons.has(s)),
    updates: typeof meta["updates"] === "string" ? meta["updates"] : null,
    experience: "chapter" in meta || "chapterSummary" in meta || "reflection" in meta || "dreamed" in meta
  };
}
function cosineOf(x, y) {
  if (x === null || y === null || x.length !== y.length || x.length === 0)
    return null;
  let dot = 0;
  let nx = 0;
  let ny = 0;
  for (let i = 0;i < x.length; i += 1) {
    const p = x[i] ?? 0;
    const q = y[i] ?? 0;
    dot += p * q;
    nx += p * p;
    ny += q * q;
  }
  return nx === 0 || ny === 0 ? null : dot / Math.sqrt(nx * ny);
}
function alreadyTied(store, a, b, links) {
  if (a.updates === b.id || b.updates === a.id)
    return "updates";
  if ((links.get(a.id) ?? []).some((l) => l.other === b.id))
    return "same-as";
  const pairs = (store.contradictionsOf([a.id]).get(a.id) ?? []).filter((p) => p.a === b.id || p.b === b.id);
  if (pairs.some((p) => !(p.state === "unsettled" && p.source === "slot")))
    return "contradiction";
  return null;
}
function sameLinkSweep(store, input) {
  const skipped = {};
  const skip = (why) => {
    skipped[why] = (skipped[why] ?? 0) + 1;
  };
  if (!SAME_LINK_TUNABLES.ON)
    return { on: false, examined: 0, linked: [], skipped, skippedForLimit: 0 };
  const T = SAME_LINK_TUNABLES;
  const fresh = store.newMemoryIds({ sinceAt: null, sinceDay: Math.max(0, input.day - T.LOOKBACK_DAYS) });
  const persons = new Set(store.subjectsOfKind("person"));
  const denied = new Set(store.deniedIds());
  const near = store.neighbourReader();
  const memo = new Map;
  const mem = (id) => {
    if (!memo.has(id))
      memo.set(id, sameMemoryOf(store, id, persons, denied));
    return memo.get(id) ?? null;
  };
  const vec = new Map;
  const vectorOf = (id) => {
    if (!vec.has(id))
      vec.set(id, store.vectorOf(id));
    return vec.get(id) ?? null;
  };
  const seen = new Set;
  const linked = [];
  let examined = 0;
  let skippedForLimit = 0;
  for (const id of fresh) {
    const a = mem(id);
    if (a === null || notACandidate(a) !== null) {
      skip("not-a-candidate");
      continue;
    }
    const ids = near(id, T.NEIGHBOURS);
    if (ids === null) {
      skip("no-vector");
      continue;
    }
    const pairs = ids.filter((n) => n !== id);
    const links = store.sameLinksOf([id, ...pairs]);
    for (const n of pairs) {
      const key = id < n ? `${id}\x00${n}` : `${n}\x00${id}`;
      if (seen.has(key))
        continue;
      seen.add(key);
      const b = mem(n);
      if (b === null) {
        skip("not-live");
        continue;
      }
      const cos = cosineOf(vectorOf(id), vectorOf(n));
      if (cos === null || cos < T.COS_FLOOR) {
        skip("below-floor");
        continue;
      }
      const tied = alreadyTied(store, a, b, links);
      examined += 1;
      const judge = T.JUDGE && input.judge !== undefined ? input.judge(a, b) : null;
      const d = sameLinkDecision({ a, b, cosine: cos, linkedBy: tied }, judge);
      if (!d.link) {
        skip(d.why);
        continue;
      }
      if (linked.length >= input.budget) {
        skippedForLimit += 1;
        continue;
      }
      const [later2, earlier] = (a.createdAt ?? 0) > (b.createdAt ?? 0) || (a.createdAt ?? 0) === (b.createdAt ?? 0) && a.id > b.id ? [a, b] : [b, a];
      if (input.apply && !store.linkSame(later2.id, earlier.id, "night")) {
        skip("already-linked");
        continue;
      }
      linked.push({ later: later2.id, earlier: earlier.id, why: d.why });
    }
  }
  return { on: true, examined, linked, skipped, skippedForLimit };
}

// src/core/counterpart-events.ts
var GATE_CHUNK_EVENT = "gate.chunk";
var GATE_DEPOSIT_EVENT = "gate.deposit";
var RECALL_DECISION_EVENT = "recall.decision";
var SWEEP_GATE_EVENT = "sweep.gate";
var SWEEP_WAKE_EVENT = "sweep.wake";
var SLEEP_CYCLE_EVENT = "sleep.cycle";
var SLEEP_CYCLE_HELD_EVENT = "sleep.cycle.held";
var SELF_BRIEFING_EVENT = "self.briefing";
var WAKE_INJECTED_EVENT = "adapter.wake.injected";
var WAKE_DELIVERED_EVENT = "adapter.wake.delivered";
var RECALL_DELIVERED_EVENT = "adapter.recall";
var BOUNDARY_EVENT = "adapter.boundary";
var ADAPTER_ASK_EVENT = "adapter.ask";
var EMBED_BACKFILL_EVENT = "adapter.embed.backfill";
var SEMANTIC_LAG_EVENT = "adapter.semantic.lag";
var RECALL_CREDIT_EVENT = "recall.credit";
var RECALL_RATED_EVENT = "recall.rated";
var ASSOCIATE_FLUSH_EVENT = "associate.flush";
var AWAKE_SUPPORT_EVENT = "belief.support.awake";
var CONTIGUITY_CURSOR_META = "associateContiguityCursor";
var SUBJECTS_BACKFILL_META = "subjects.v12.backfill";
var REGROWN_RELINK_META = TERMINAL_ARCHIVE_LATCHES["episode-regrown"];
var CORRECTED_RELINK_META = TERMINAL_ARCHIVE_LATCHES["corrected"];
var SPAWN_REFUSED_EVENT = "adapter.spawn.refused";
var SPAWN_FAILED_EVENT = "adapter.spawn.failed";
var RUNNER_FAILED_EVENT = "adapter.runner.failed";
var HOOK_CLAIM_LOST_EVENT = "adapter.hook.claim.lost";
var WRITE_UP_FAILED_EVENT = "adapter.writeup.failed";
var NIGHT_WRITE_UP_EVENT = "adapter.night.writeup";
var CAPTURE_FAILED_EVENT = "remember.capture.failed";
var SPAWN_STARTED_EVENT = "adapter.spawn.started";
var MCP_RECALL_EVENT = "mcp.recall";
var MCP_PART_EVENT = "mcp.part";
var MCP_OVERSIZE_EVENT = "mcp.result.oversize";
var MCP_WRITE_EVENT = "mcp.write";
var MCP_SPILLED_EVENT = "mcp.result.spilled";
var ENVELOPE_OVERCAP_EVENT = "adapter.envelope.overcap";
var NOTICE_DROPPED_EVENT = "adapter.notice.dropped";
var ENVELOPE_GAVE_WAY_EVENT = "adapter.envelope.gave-way";
var INJECTION_OVERBUDGET_EVENT = "adapter.injection.overbudget";
var CHECKOUT_EVENT = "adapter.checkout";
var SNAPSHOT_TAKEN_EVENT = "snapshot.taken";
var SNAPSHOT_FAILED_EVENT = "snapshot.failed";
var SNAPSHOT_ROTATED_EVENT = "snapshot.rotated";
var STORE_EXPORT_EVENT = "store.export";
var RENDERED_EVENT = "self.briefing.rendered";
var BRIEFING_PUBLISHED_EVENT = "self.briefing.published";
var TRIM_EVENT = "self.briefing.trim";
var TRIMMED_FIELD = "trimmed";
var CLOCK_PHASE = "clock";
function renderedEvent(events) {
  for (let i = events.length - 1;i >= 0; i -= 1) {
    const e = events[i];
    if (e !== undefined && e.name === RENDERED_EVENT)
      return e;
  }
  return null;
}
function numberField(event, key) {
  const v = event?.data?.[key];
  return typeof v === "number" && Number.isFinite(v) ? v : null;
}
function stringField(event, key) {
  const v = event.data?.[key];
  return typeof v === "string" ? v : null;
}
function nonzero(counts) {
  const out = {};
  let any = false;
  for (const [reason, n] of Object.entries(counts)) {
    if (typeof n === "number" && n > 0) {
      out[reason] = n;
      any = true;
    }
  }
  return any ? out : null;
}
function gateChunkRecord(result, ctx) {
  const pre = result.preselection;
  const fires = {};
  for (const e of result.events) {
    const parts = e.event.split(".");
    const gate = parts[0] === "gate" ? parts[1] : undefined;
    if (gate === undefined)
      continue;
    fires[gate] = (fires[gate] ?? 0) + 1;
  }
  const refusalsByReason = {};
  for (const r of result.refused) {
    refusalsByReason[r.reason] = (refusalsByReason[r.reason] ?? 0) + 1;
  }
  return {
    chunkKey: ctx.chunkKey,
    index: ctx.index,
    scope: ctx.scope,
    session: ctx.session,
    day: result.day,
    proposals: result.accepted.length + result.refused.length,
    accepted: result.accepted.length,
    refused: result.refused.length,
    fullyGated: result.fullyGated,
    effects: result.effects.length,
    blind: pre.blind,
    shown: pre.shown.length,
    shownIds: pre.shown.map((s) => s.id),
    shownLexicalOnly: pre.lexicalIds.filter((id) => !pre.semanticIds.includes(id)).length,
    shownSemanticOnly: pre.semanticOnlyIds.length,
    shownBoth: pre.overlapIds.length,
    candidates: pre.candidates,
    semanticState: pre.semantic.state,
    semanticReason: pre.semantic.reason,
    channels: result.channels.map((c) => ({
      channel: c.channel,
      state: c.state,
      reason: c.reason
    })),
    novelty: result.novelty.novelty,
    noveltyReason: result.novelty.reason,
    fires,
    refusalsByReason,
    refusals: result.refused.map((r) => ({
      ref: r.ref,
      kind: r.kind,
      reason: r.reason,
      blockedBy: [...r.blockedBy]
    }))
  };
}
function recordFor(records, gate) {
  return records.find((r) => r.gate === gate);
}
function gateDepositRecord(records, channels, ctx) {
  const secrets = recordFor(records, "secrets");
  const precision = recordFor(records, "precision");
  const aliases = recordFor(records, "aliases");
  const emotion = recordFor(records, "emotion");
  const floor = recordFor(records, "floor");
  const fires = {};
  for (const r of records) {
    if (r.status === "clear" || r.status === "not-invoked")
      continue;
    fires[r.gate] = (fires[r.gate] ?? 0) + 1;
  }
  const refusalsByReason = {};
  const firstBlock = ctx.blockedBy[0];
  if (firstBlock !== undefined)
    refusalsByReason[firstBlock] = 1;
  return {
    source: ctx.source,
    session: ctx.session,
    scope: ctx.scope,
    day: ctx.day,
    proposals: 1,
    accepted: ctx.accepted ? 1 : 0,
    refused: ctx.accepted ? 0 : 1,
    memoryId: ctx.memoryId,
    contentHash: secrets?.contentHash ?? null,
    kind: ctx.kind,
    gates: records.map((r) => ({
      gate: r.gate,
      status: r.status,
      reason: r.reason,
      ablatable: r.ablatable
    })),
    fires,
    refusalsByReason,
    blockedBy: [...ctx.blockedBy],
    secretFamilies: (secrets?.findings ?? []).map((f) => ({
      family: f.family,
      count: f.count,
      site: f.site
    })),
    hedges: (precision?.hedges ?? []).map((h) => ({ kind: h.kind, count: h.count })),
    aliasesDeclared: aliases?.declared ?? 0,
    aliasesKept: aliases?.kept ?? 0,
    aliasesDropped: (aliases?.dropped ?? []).map((d) => ({ index: d.index, reason: d.reason })),
    feelingExemption: emotion?.exemption ?? false,
    quoteStripped: emotion?.quoteStripped ?? false,
    floorChars: floor?.chars ?? null,
    floorWords: floor?.words ?? null,
    preselection: "not-run",
    preselectionReason: "authored-door-shows-no-schema-cards",
    shown: null,
    channels: channels.map((c) => ({ channel: c.channel, state: c.state, reason: c.reason }))
  };
}
function tierRows(ids, verdicts) {
  return ids.map((id) => {
    const v = verdicts.find((x) => x.id === id);
    return {
      id,
      sal: v?.sal ?? null,
      activation: v?.activation ?? null,
      ...v === undefined ? {} : whyShown(v),
      ...v?.standsFor === undefined ? {} : { standsFor: v.standsFor },
      ...v?.part === undefined ? {} : { part: v.part },
      ...v?.via === undefined ? {} : { via: v.via },
      ...v?.seeAlso === undefined ? {} : { seeAlso: v.seeAlso },
      ...v?.habituated === true ? { habituated: true } : {},
      ...v?.competed === undefined ? {} : { competed: v.competed },
      ...v?.primed === undefined ? {} : {
        primed: {
          link: round4(v.primed.link),
          train: round4(v.primed.train),
          from: v.primed.from,
          ...v.primed.lifted === true ? { lifted: true } : {},
          ...v.primed.tag !== undefined && v.primed.tag > 0 ? { tag: round4(v.primed.tag) } : {},
          ...v.primed.by === undefined ? {} : { by: v.primed.by },
          ...v.primed.top === undefined ? {} : { top: v.primed.top }
        }
      }
    };
  });
}
function round4(x) {
  return Math.round(x * 1e4) / 1e4;
}
function recallDecisionRecord(d, ctx) {
  const surfaceSet = {
    session: d.sessionId,
    turn: d.turn,
    day: d.day,
    date: ctx.date,
    reason: d.reason,
    observer: d.observer,
    budgetBytes: d.budgetBytes,
    bytes: d.bytes,
    surfacedCount: d.surfaced.length,
    footnoteCount: d.footnotes.length,
    affectFlag: d.affectFlag,
    affectReason: d.affectReason,
    moodMatched: d.moodMatched,
    moodMatchedIds: d.moodMatchedIds,
    sentinelRendered: d.sentinel !== null,
    surfaced: tierRows(d.surfaced, d.verdicts),
    footnotes: tierRows(d.footnotes, d.verdicts),
    elapsedMs: d.elapsedMs,
    lateMs: d.lateMs,
    steps: d.steps,
    aborted: d.aborted,
    spread: d.spread,
    dropped: d.dropped,
    linksReached: (d.spread?.pointersShown ?? 0) + (d.spread?.liftedShown ?? 0),
    echoSkipped: d.echoSkipped,
    projectSkipped: d.projectSkipped,
    crossProjectLifted: d.crossProjectLifted,
    habituationCut: d.habituationCut,
    nearMiss: d.nearMiss,
    capped: d.capped,
    budgetTrimmed: d.budgetTrimmed,
    inhibited: d.inhibited,
    loudRefusal: d.loudRefusal,
    pairsCompeted: d.pairsCompeted,
    primed: d.primed,
    beliefs: d.beliefs,
    journalAged: d.journalAged,
    journalCandidates: d.journalCandidates,
    arms: ctx.arms === undefined ? undefined : { ...ctx.arms.arms },
    armsWould: ctx.arms === undefined || Object.keys(ctx.arms.would).length === 0 ? undefined : { ...ctx.arms.would },
    lt3p: d.lt3p
  };
  return surfaceSet;
}

// src/core/counterpart-deposit.ts
function withoutHow(p) {
  const { how: _how, ...rest } = p;
  return rest;
}
function withoutUpdates(p) {
  return { ...withoutHow(p), updates: null };
}
function mintLanded(cp, proposalId) {
  try {
    return cp.store.list({ type: "memory", originRef: proposalId }).length > 0;
  } catch {
    return false;
  }
}
function recordDeposit(cp, result, ctx, source, mint) {
  if (cp.observer || result.records.length === 0 || result.kind === null)
    return;
  const day = cp.store.livedDay();
  const secrets = result.records.find((r) => r.gate === "secrets");
  const contentHash = secrets !== undefined && secrets.gate === "secrets" ? secrets.contentHash : null;
  try {
    cp.store.appendEvent({
      name: GATE_DEPOSIT_EVENT,
      day,
      ref: contentHash,
      payload: gateDepositRecord(result.records, result.channels, {
        source,
        session: ctx.session,
        scope: ctx.scope,
        day,
        accepted: result.reason !== "GATE_REJECTED",
        memoryId: mint?.id ?? null,
        kind: result.kind,
        blockedBy: result.blockedBy
      })
    });
  } catch (err) {
    cp["emit"]("counterpart.deposit.record.failed", undefined, {
      source,
      accepted: mint !== null,
      error: errCode(err)
    });
  }
}
function redactedOf(result) {
  const secrets = result.records.find((r) => r.gate === "secrets");
  const families = secrets !== undefined && secrets.gate === "secrets" ? [...new Set(secrets.findings.map((f) => f.family))] : [];
  return families.length === 0 ? {} : { redacted: families };
}
async function deposit(cp, draft, source, ctx) {
  const none = (reason, gate = null) => ({
    deposited: false,
    reason,
    memoryId: null,
    proposal: null,
    mint: null,
    gate,
    covers: []
  });
  const awakeWrite = ctx.writeUp === undefined && ctx.night !== true;
  let deleted = null;
  const deletedPrior = (proposalId) => {
    if (!awakeWrite)
      return false;
    deleted ??= deletedProposals(cp);
    return deleted.has(proposalId);
  };
  const submit = {
    session: ctx.session,
    scope: ctx.scope,
    source,
    gate: batteryGate(cp["vectors"]),
    ...ctx.ownSpanHash === undefined ? {} : { ownSpanHash: ctx.ownSpanHash },
    ...ctx.cover === undefined ? {} : { cover: ctx.cover },
    resolveUpdates: (declared, content) => cp["resolveUpdatesFor"](ctx.scope, declared, content),
    repeats: (prior) => !deletedPrior(prior.id) && (ctx.host !== undefined || !mintedReaderNote(cp, prior.id)) && (ctx.host !== undefined || !redates(cp, draft, ctx.facts?.occurredOn, prior))
  };
  const result = await prepareProposal(cp.spans, draft, submit);
  if (!result.accepted || result.proposal === null) {
    const reason = result.reason === "OBSERVER" ? "observer" : result.reason === "MALFORMED" ? "malformed" : result.reason === "DUPLICATE_CONTENT" ? "duplicate-content" : result.reason === "GATE_REJECTED" ? "gate-rejected" : result.reason === "GATE_FAILED" ? "gate-failed" : "io-failed";
    cp["emit"]("counterpart.deposit.refused", undefined, {
      source,
      reason,
      gate: result.gate,
      malformed: result.malformed
    });
    cp["recordDeposit"](result, ctx, source, null);
    return { ...none(reason, result.gate), malformed: result.malformed, ...redactedOf(result) };
  }
  const readerHeld = ctx.host === undefined ? null : readerIdentityTarget(cp, result.proposal);
  const held = readerHeld === null ? await cp["guardUpdate"](result.proposal, ctx) : null;
  let carry = cp["carryReminder"](held === null && readerHeld === null ? result.proposal : withoutUpdates(result.proposal), ctx.facts?.status ?? null, ctx.at ?? null);
  const targetDated = carry.from !== null || carry.occurrence !== undefined;
  const closesInWords = closesInWordsAt(cp, carry.proposal, targetDated);
  const carried = cp["carryFacts"](carry.proposal, ctx.facts, targetDated || closesInWords, ctx.writeUp?.happenedOn);
  const facts = carried !== null && ctx.host !== undefined && carried.saidBy === "self" ? { ...carried, saidBy: null } : carried;
  const revised = carry.proposal.updates?.resolved ?? null;
  if (carried?.dateLeft !== undefined)
    carry = { ...carry, proposal: { ...carry.proposal, dateLeft: carried.dateLeft } };
  const quieted = speakerQuiets(cp, carry, facts?.saidBy ?? null, ctx.saidByUnread === true, revised);
  if (quieted)
    carry = { ...carry, proposal: { ...carry.proposal, remind: "quiet", remindQuieted: true } };
  else if (carriedQuietMark(cp, carry, revised, facts?.saidBy ?? null))
    carry = { ...carry, proposal: { ...carry.proposal, remindQuieted: true } };
  const withFacts = facts === null ? carry.proposal : { ...carry.proposal, facts: { ...facts.occurredOn === null ? {} : { occurredOn: facts.occurredOn }, ...facts.saidBy === null ? {} : { saidBy: facts.saidBy }, ...facts.status === null ? {} : { status: facts.status } } };
  const closes = carry.from !== null && carry.proposal.eventDate === null && carry.namedOther === undefined || carry.occurrence !== undefined && carry.occurrence.movedTo === undefined || ctx.facts?.status === "done" || closesInWords && (ctx.facts?.status === undefined || ctx.facts.status === null);
  const titled = carryTitle(cp, withFacts, closes);
  const titledProposal = titled.carried === undefined ? withFacts : { ...withFacts, title: titled.carried.title };
  const tags = carryTags(cp, carry.proposal, ctx.tags);
  const tagged = tags === null || tags.tags.length === 0 ? titledProposal : { ...titledProposal, tags: tags.tags, tagsVia: tags.from === null ? "write" : "carried" };
  const threadCarry = carryThread(cp, tagged, ctx.facts?.status ?? null, carry.occurrence !== undefined);
  const threaded = threadCarry === null ? tagged : threadCarry.proposal;
  const settles = carrySettles(cp, threaded);
  const settled = settles === null ? threaded : { ...threaded, settlesWhen: settles };
  const closesItem = !settled.unresolved && typeof settled.settlesWhen === "string" && (ctx.facts?.status === "done" || threadCarry !== null || revisesOpen(cp, settled));
  const { settlesWhen: _itemTrigger, ...unheld } = settled;
  const minting = closesItem ? unheld : settled;
  const carriedAbout = cp["carryAbout"](carry.proposal, ctx.about);
  const plumbing = ownPlumbingOf(cp, minting, carry.from, ctx.about, carriedAbout?.about ?? null);
  const minting2 = plumbing === null ? minting : plumbing.proposal;
  const unplumbed = plumbing !== null && carriedAbout !== null && plumbing.aboutRefused === carriedAbout.about ? null : carriedAbout;
  const sentAbout = plumbing !== null && plumbing.aboutRefused !== null && plumbing.aboutRefused === ctx.about ? undefined : ctx.about;
  const ownTarget = ctx.host !== undefined && (ctx.about === undefined || ctx.about === null) && ctx.readerSelf === undefined && readerUsOfMeta(ctx.readerMeta ?? null) === null ? carry.proposal.updates?.resolved ?? null : null;
  const ownRow = ownTarget === null ? undefined : cp.store.row(ownTarget);
  const inheritsSelf = readerSelfOfRow(ownRow) !== null;
  const inheritsUs = !inheritsSelf && readerUsOfRow(ownRow) !== null;
  const readerSelf = ctx.readerSelf ?? (ctx.host !== undefined && (unplumbed?.about === "me" || readerHeld?.about === "me" || inheritsSelf) ? { host: ctx.host, model: ctx.model ?? null } : undefined);
  const readerUs = readerSelf !== undefined ? undefined : readerUsOfMeta(ctx.readerMeta ?? null) ?? (ctx.host !== undefined && (unplumbed?.about === "us" || readerHeld?.about === "us" || inheritsUs) ? { host: ctx.host, model: ctx.model ?? null } : undefined);
  const readerMeta = readerUs === undefined ? ctx.readerMeta === undefined || readerSelf === undefined ? ctx.readerMeta : Object.fromEntries(Object.entries(ctx.readerMeta).filter(([k]) => k !== READER_US_META_KEY)) : { ...ctx.readerMeta ?? {}, [READER_US_META_KEY]: { host: readerUs.host, model: readerUs.model } };
  const readerOwn = readerSelf !== undefined || readerUs !== undefined;
  const about = readerOwn && (unplumbed?.about === "me" || unplumbed?.about === "us") ? null : unplumbed;
  let mint;
  try {
    mint = mintProposal(cp.store, minting2, {
      self: cp.self,
      channel: "authored",
      ...plumbing === null ? {} : { ownPlumbing: plumbing.cue },
      ...about !== null ? { about: about.about, inheritedAbout: about } : sentAbout === undefined || readerOwn && (sentAbout === "me" || sentAbout === "us") ? {} : { about: sentAbout },
      ...ctx.model === undefined ? {} : { model: ctx.model },
      ...ctx.writeUp === undefined ? {} : { writeUp: ctx.writeUp },
      ...ctx.host === undefined ? {} : { host: ctx.host },
      ...readerSelf === undefined ? {} : { readerSelf },
      ...readerMeta === undefined ? {} : { readerMeta },
      ...ctx.relayedFrom === undefined ? {} : { relayed: { from: ctx.relayedFrom, by: ctx.session } },
      onEvent: (name, data) => cp["emit"](name, undefined, data)
    });
  } catch (err) {
    const landed = mintLanded(cp, minting2.id);
    if (landed)
      settleProposal(cp.spans, result, submit);
    cp["emit"]("counterpart.deposit.mint.failed", undefined, { source, landed, error: errCode(err) });
    throw err;
  }
  const claimed = settleProposal(cp.spans, result, submit);
  if (!claimed.accepted)
    cp["emit"]("counterpart.deposit.ledger.failed", mint.id, { source });
  const relay = ctx.relayedFrom === undefined || !cp.sameLinksOn ? null : relayCheck(cp, mint.id, ctx.relayedFrom);
  if (relay !== null && relay.link && !cp.observer) {
    try {
      cp.store.linkSame(mint.id, relay.from, "relay");
    } catch (err) {
      cp["emit"]("counterpart.deposit.relay-link.failed", mint.id, { error: errCode(err) });
    }
  }
  const proposal = { ...minting2, covers: result.proposal.covers };
  const chain = carry.from !== null && carry.proposal.eventDate === null && !cp.observer ? reminderChain(cp, carry.from) : [];
  if (carry.retire !== undefined && !cp.observer)
    chain.push(...carry.retire.filter((id) => !chain.includes(id)));
  const moved = carry.from === null ? null : cp["moveReminder"](carry, mint.id);
  const ended = moved === null ? { closed: [], skipped: [] } : closeReminderChain(cp, chain, mint.id, carry.done === true ? "done" : "cancelled");
  const reopened = carry.reopen !== undefined && carry.from !== null && !cp.observer && cp.prospective.reopenOccurrence(carry.from, carry.reopen) ? carry.reopen : null;
  const reminder = moved === null ? null : {
    ...moved,
    ...ended.closed.length === 0 ? {} : { alsoClosed: ended.closed },
    ...ended.skipped.length === 0 ? {} : { chainSkipped: ended.skipped },
    ...reopened === null ? {} : { reopened }
  };
  const closedThread = cp["closeThread"](proposal, mint.id);
  const thread = closedThread === null || threadCarry === null ? closedThread : { ...closedThread, inherited: threadCarry.inherited };
  cp["emit"]("counterpart.deposit", mint.id, {
    source,
    kind: proposal.kind,
    covers: proposal.covers.length,
    updates: mint.updates,
    lifted: mint.lifted,
    blind: mint.blind
  });
  cp["recordDeposit"](result, ctx, source, mint);
  cp["creditNamedIn"](proposal.title ?? null, proposal.content, proposal.day, mint.id, source);
  const people = namePeople(cp, ctx.people, mint.id, proposal.day);
  const doneOn = ctx.writeUp?.happenedOn ?? ctx.at;
  const occurrence = carry.occurrence === undefined ? null : closeOccurrenceFor(cp, carry.occurrence, mint.id, doneOn);
  const awake = ctx.writeUp === undefined && ctx.night !== true;
  const revision = occurrence !== null ? null : cp["applyDeclaredRevision"](proposal, mint, source, ctx.session, awake);
  const revisedId = revision?.targetId ?? null;
  if (revisedId !== null && !cp.observer && TUNABLES.HOLDS_UNTIL) {
    try {
      if (holdsUntilOf(cp.store.readProse(revisedId).meta) !== null)
        noteCloseHintTaken(cp.store, revisedId, mint.id, "holds");
    } catch {}
  }
  if (reminder !== null && reminder.moved && !cp.observer) {
    try {
      settleMovedReminder(cp.store, { remnant: reminder.from, holder: mint.id, actor: "session", actorId: ctx.session, day: proposal.day }, { retarget: cp["retargetLinks"] });
    } catch {}
  }
  if (held !== null)
    cp["recordHold"](held, mint.id, source, ctx, proposal.day);
  const markedAbout = about !== null ? about.about : sentAbout === undefined || sentAbout === null || readerOwn && (sentAbout === "me" || sentAbout === "us") ? null : sentAbout;
  const retold = retellFor(cp, mint.id, proposal, ctx, markedAbout, [
    proposal.updates?.resolved,
    mint.updates,
    revision?.targetId,
    held?.over,
    readerHeld?.over,
    carry.from,
    reminder?.from,
    ...relay !== null && relay.link ? relay.family : []
  ]);
  const notLater = relay !== null && relay.link ? [...ctx.siblings ?? [], ...relay.family] : ctx.siblings ?? [];
  const slot = cp["proposeSlotFor"](mint.id, proposal, ctx.session, retold === null ? notLater : [...notLater, retold.over]);
  markWakeBehind(cp.store, source === "session-end" ? "write-up" : "memory");
  const card = awake ? cardFor(cp, mint.id, proposal.kind, ctx.people, people, [revision?.targetId], retold?.over ?? null) : null;
  return {
    deposited: true,
    reason: "minted",
    memoryId: mint.id,
    proposal,
    mint,
    gate: null,
    covers: proposal.covers,
    ...redactedOf(result),
    ...reminder === null ? {} : { reminder },
    ...occurrence === null ? {} : { occurrence },
    ...revision === null ? {} : { revision },
    ...held === null ? {} : { held },
    ...thread === null ? {} : { thread },
    ...facts === null ? {} : { facts },
    ...tags === null ? {} : { tags },
    ...people === null ? {} : { people },
    ...card === null ? {} : { card },
    ...about === null ? {} : { aboutCarried: { mark: about.about, from: about.from } },
    ...titled.carried === undefined ? {} : { titleCarried: titled.carried },
    ...titled.asked ? { titleAsked: true } : {},
    ...slot === null ? {} : { slot },
    ...retold === null ? {} : { retold },
    ...relay === null ? {} : { relay: { linked: relay.link, why: relay.why } },
    ...plumbing === null ? {} : { ownPlumbing: { cue: plumbing.cue, dropped: plumbing.dropped, aboutRefused: plumbing.aboutRefused } },
    ...readerSelf === undefined ? {} : { readerSelf },
    ...readerUs === undefined ? {} : { readerUs },
    ...readerHeld === null ? {} : { readerHeld },
    ...quieted ? { remindQuieted: true } : {}
  };
}
function retellFor(cp, id, p, ctx, about, touched) {
  if (cp.observer)
    return null;
  try {
    const exclude = [...touched.filter((x) => typeof x === "string"), ...ctx.siblings ?? []];
    const found = detectRetelling(cp.store, { id, exclude, session: ctx.session, about });
    if (found === null)
      return null;
    const out = settle(cp.store, {
      holds: id,
      over: found.over,
      how: "changed",
      actor: "detector",
      actorId: ctx.session,
      why: `retold: near-copy (cos ${String(found.cosine)}, words ${String(found.words)})`,
      day: p.day,
      ...ctx.host === undefined ? {} : { readerHost: true }
    }, { source: RETELL_SOURCE, retarget: cp["retargetLinks"] });
    if (!out.ok || out.how !== "changed")
      return null;
    const row = cp.store.row(found.over);
    const title = row === undefined ? null : row.title ?? lineOf({ body: row.body });
    return { pair: out.pair, over: found.over, title, cosine: found.cosine };
  } catch {
    return null;
  }
}
function carriedQuietMark(cp, carry, updated, saidBy) {
  const p = carry.proposal;
  if (p.eventDate === null || p.remind === "plain" || saidBy === "owner")
    return false;
  return priorUnconfirmed(cp, carry.from ?? priorOf(cp, updated));
}
function priorOf(cp, updated) {
  return updated === null ? null : openThreadOf(cp, updated) ?? updated;
}
function priorUnconfirmed(cp, prior) {
  if (prior === null)
    return false;
  try {
    const doc = cp.store.readProse(prior);
    if (cueModeOf(doc) === "plain")
      return false;
    return doc.meta[QUIETED_SAID_BY_META] === true || cp.store.row(prior)?.said_by === "inferred";
  } catch {
    return false;
  }
}
function speakerQuiets(cp, carry, saidBy, saidByUnread, revised = null) {
  const p = carry.proposal;
  if (p.eventDate === null || p.remind !== "plain" || p.dateIntent?.remind !== "plain")
    return false;
  if (saidBy !== "owner" && priorUnconfirmed(cp, carry.from ?? priorOf(cp, revised)))
    return true;
  if (saidBy !== "inferred" && !(saidByUnread && saidBy === null))
    return false;
  if (carry.from !== null) {
    try {
      if (cueModeOf(cp.store.readProse(carry.from)) === "plain")
        return false;
    } catch {}
  }
  return true;
}
function readerIdentityTarget(cp, p) {
  const target = p.updates?.resolved ?? null;
  if (target === null)
    return null;
  try {
    const row = cp.store.row(target);
    if (row === undefined || !isCounterpartIdentityRow(row))
      return null;
    const about = row.about === "me" || row.about === "us" ? row.about : null;
    if (about !== null)
      return { over: target, about, why: `about-${about}` };
    return { over: target, about: null, why: isBeliefRow(row) ? "belief" : "core" };
  } catch {
    return null;
  }
}
function deletedProposals(cp) {
  const out = new Set;
  try {
    for (const id of cp.store.deniedIds()) {
      const ref = cp.store.row(id)?.origin_ref ?? null;
      if (ref !== null)
        out.add(ref);
    }
  } catch {
    out.clear();
  }
  return out;
}
function redates(cp, draft, sent, prior) {
  if (sent === undefined || typeof draft !== "object" || draft === null)
    return false;
  const named = draft.updates;
  if (typeof named !== "string" || named.length === 0)
    return false;
  try {
    const standing = (id) => {
      const row2 = cp.store.row(id);
      return row2 !== undefined && row2.archived === 0 && row2.superseded_by === null && !notCurrent(cp.store, id) ? row2 : undefined;
    };
    const has = (row2) => occurredOnOf(row2.occurred_on ?? null) === occurredOnOf(sent);
    const row = standing(named);
    if (row === undefined || contentHashOf(row.body) !== prior.contentHash || has(row))
      return false;
    return !cp.store.list({ type: "memory", originRef: prior.id }).some((id) => {
      const own = standing(id);
      return own !== undefined && has(own);
    });
  } catch {
    return false;
  }
}
function mintedReaderNote(cp, proposalId) {
  try {
    return cp.store.list({ type: "memory", originRef: proposalId }).some((id) => isReaderHostRow(cp.store.row(id)));
  } catch {
    return false;
  }
}
var PLUMBING_REFUSED_MARKS = new Set(["me", "us", "owner"]);
function ownPlumbingOf(cp, p, carryFrom, sentAbout, carriedAbout) {
  const cue = ownPlumbingCue({ title: p.title, content: p.content, saidBy: p.facts?.saidBy ?? null });
  if (cue === null)
    return null;
  const target = p.updates?.resolved ?? null;
  let row;
  try {
    row = target === null ? undefined : cp.store.row(target);
  } catch {
    row = undefined;
  }
  const real = row !== undefined && !(row.meta ?? "").includes(`"${OWN_PLUMBING_META_KEY}"`);
  const keepDate = real && carryFrom !== null;
  const keepThread = real && (row?.meta ?? "").includes('"unresolved":true');
  const dropped = [];
  let out = p;
  if (!keepDate && p.eventDate !== null) {
    out = { ...out, eventDate: null, remind: null, recurring: null };
    dropped.push("eventDate");
  }
  if (!keepThread && p.unresolved) {
    const { settlesWhen: _s, ...rest } = out;
    out = { ...rest, unresolved: false };
    dropped.push("unresolved");
  }
  const mark = typeof sentAbout === "string" ? sentAbout : carriedAbout;
  const aboutRefused = mark !== null && PLUMBING_REFUSED_MARKS.has(mark) ? mark : null;
  return { proposal: out, cue, dropped, aboutRefused };
}
function proposeSlotFor(cp, id, p, session, siblings) {
  if (cp.observer)
    return null;
  expireUnanswerableSlots(cp.store, p.day);
  try {
    const declared = p.updates?.resolved ?? null;
    const candidate = detectSlot(cp.store, { id, exclude: declared === null ? siblings : [declared, ...siblings], session });
    if (candidate === null)
      return null;
    const out = proposeSlot(cp.store, { holds: id, candidate, actorId: session, day: p.day });
    return out.ok ? out : null;
  } catch {
    return null;
  }
}
async function guardUpdate(cp, p, ctx) {
  const how = p.how;
  if (how === "open")
    return guardOpenClose(cp, p, ctx);
  if (how !== "changed" && how !== "corrected")
    return null;
  const target = p.updates?.method === "declared" ? p.updates.resolved : null;
  if (target === null)
    return null;
  let row;
  try {
    row = cp.store.row(target);
    if (row === undefined || cp["closesOrRedates"](p, target, row, ctx.facts))
      return null;
    if (isBeliefRow(row) && ctx.facts?.saidBy === "owner" && ctx.writeUp === undefined && ctx.night !== true)
      return null;
  } catch {
    return null;
  }
  const { overVec, textVec } = await pairVectors(cp, p, row);
  const ignoreNames = ownerNamesOf(cp);
  const read = updateRelatedness({
    over: `${row.title ?? ""}
${row.body}`,
    text: `${p.title ?? ""}
${p.content}`,
    overVec,
    textVec,
    ignoreNames,
    ...overVec !== null && textVec !== null ? { bar: guardBar(cp.store) } : {}
  });
  cp["emit"]("counterpart.update.read", target, {
    related: read.related,
    by: read.by,
    cosine: read.cosine,
    shared: read.shared.length,
    how
  });
  if (read.related)
    return null;
  return { over: target, ...heldView(cp.store, row), how, by: read.by, cosine: read.cosine, shared: read.shared.length };
}
async function guardOpenClose(cp, p, ctx) {
  const target = p.updates?.method === "declared" ? p.updates.resolved : null;
  if (target === null)
    return null;
  const closes = ctx.facts?.status === "done" || p.threadSaid === true && p.unresolved === false;
  if (!closes)
    return null;
  let row;
  try {
    row = cp.store.row(target);
    if (row === undefined || row.promoted_identity === 1 || row.band === "identity")
      return null;
    if (openThreadOf(cp, target) === null)
      return null;
  } catch {
    return null;
  }
  const words = {
    over: `${row.title ?? ""}
${row.body}`,
    text: `${p.title ?? ""}
${p.content}`,
    ignoreNames: ownerNamesOf(cp),
    overTags: tagsOfRow(cp, target),
    textTags: sentTags(ctx.tags)
  };
  let read = closeSameness(words);
  if (!read.related) {
    const { overVec, textVec } = await pairVectors(cp, p, row);
    if (overVec !== null && textVec !== null)
      read = closeSameness({ ...words, overVec, textVec, bar: guardBar(cp.store) });
  }
  cp["emit"]("counterpart.update.read", target, {
    related: read.related,
    by: read.by,
    cosine: read.cosine,
    shared: read.shared.length,
    how: "open",
    close: true
  });
  if (read.related)
    return null;
  return { over: target, ...heldView(cp.store, row), how: "open", by: read.by, cosine: read.cosine, shared: read.shared.length };
}
async function pairVectors(cp, p, row) {
  if (cp["vectors"] === undefined)
    return { overVec: null, textVec: null };
  try {
    const textVec = await cp["vectors"].vector(p.title, p.content);
    const overVec = await cp["vectors"].vector(row.title, row.body);
    return { overVec, textVec };
  } catch {
    return { overVec: null, textVec: null };
  }
}
function ownerNamesOf(cp) {
  try {
    return ownerNames(cp.store);
  } catch {
    return [];
  }
}
function tagsOfRow(cp, id) {
  try {
    return cp.store.tagsOf(id).map((t) => t.tag);
  } catch {
    return [];
  }
}
function sentTags(tags) {
  return tags === null || tags === undefined ? [] : tags.filter((t) => typeof t === "string");
}
function closesOrRedates(cp, p, target, row, sent) {
  if (row.promoted_identity === 1 || row.band === "identity")
    return false;
  try {
    if (cp.store.readProse(target).meta[UNRESOLVED_META_KEY] === true)
      return true;
  } catch {}
  const intent = p.dateIntent;
  const closesOrDates = p.threadSaid === true && p.unresolved === false || sent?.status === "done" || intent !== undefined && (intent.eventDate !== "absent" || intent.remind !== null);
  if (closesOrDates && openThreadOf(cp, target) !== null)
    return true;
  if (intent !== undefined && (intent.eventDate !== "absent" || intent.remind !== null) && cp["reminderHolder"](target) !== null)
    return true;
  const now = sent?.status ?? null;
  if (now === "done") {
    const holder = cp["reminderHolder"](target);
    let priorRule = null;
    try {
      priorRule = holder === null ? null : recurrenceOf(cp.store.readProse(holder));
    } catch {
      priorRule = null;
    }
    if (priorRule !== null)
      return true;
  }
  const was = statusOf(row.status ?? null);
  return now !== null && was !== null && now !== was;
}
function recordHold(cp, held, holds, source, ctx, day) {
  const payload = {
    holds,
    over: held.over,
    how: held.how,
    by: held.by,
    cosine: held.cosine,
    shared: held.shared,
    source,
    writeUp: ctx.writeUp !== undefined,
    actor: "session",
    actorId: ctx.session,
    day
  };
  cp["emit"]("counterpart.update.held", holds, { over: held.over, how: held.how, by: held.by, cosine: held.cosine, shared: held.shared, source });
  try {
    cp.store.appendEvent({ name: CONTRADICTION_HELD_EVENT, day, ref: holds, payload });
  } catch (err) {
    cp["emit"]("counterpart.update.held.record.failed", holds, { error: errCode(err) });
  }
}
function carryAbout(cp, p, sent) {
  if (sent !== undefined && sent !== null)
    return null;
  const target = p.updates?.method === "declared" ? p.updates.resolved : null;
  if (target === null)
    return null;
  let row;
  try {
    row = cp.store.row(target);
  } catch {
    return null;
  }
  return row === undefined ? null : inheritFrom([row]).about;
}
function carryTitle(cp, p, closes) {
  if (p.title !== null && p.title.trim().length > 0)
    return { asked: false };
  const target = p.updates?.method === "declared" ? p.updates.resolved : null;
  if (target === null)
    return { asked: false };
  if (closes)
    return { asked: true };
  try {
    const row = cp.store.row(target);
    const title = row?.title ?? null;
    if (row === undefined || title === null || title.trim().length === 0)
      return { asked: false };
    return { carried: { title, from: target }, asked: false };
  } catch {
    return { asked: false };
  }
}
function carryFacts(cp, p, sent, targetDated = false, livedDay = null) {
  const target = p.updates?.method === "declared" ? p.updates.resolved : null;
  let row;
  try {
    row = target === null ? undefined : cp.store.row(target);
  } catch {
    row = undefined;
  }
  const inherited = [];
  const pick = (field, given, prior) => {
    if (given !== undefined)
      return given;
    if (prior !== null)
      inherited.push(field);
    return prior;
  };
  const priorOn = occurredOnOf(row?.occurred_on ?? null);
  const told = livedDay ?? (Number.isFinite(p.at) && p.at > 0 ? localDate(p.at, cp.store.zone()) : cp.store.today());
  const dateDropped = sent?.occurredOn === undefined && priorOn !== null && p.how !== "corrected" && row !== undefined && livedOn(row) < told ? priorOn : null;
  const occurredOn = pick("occurredOn", sent?.occurredOn, dateDropped === null ? priorOn : null);
  const saidBy = pick("saidBy", sent?.saidBy, saidByOf(row?.said_by ?? null));
  const priorStatus = statusOf(row?.status ?? null);
  const closesInWords = p.threadSaid === true && p.unresolved === false && p.dateIntent?.eventDate !== "set" && targetDated;
  const planDropped = sent?.status === undefined && closesInWords && priorStatus !== null && PLAN_STATUSES.includes(priorStatus) ? priorStatus : null;
  const status = pick("status", sent?.status, planDropped === null ? priorStatus : null);
  const dropped = { ...planDropped === null ? {} : { planDropped, from: target }, ...dateDropped === null ? {} : { dateDropped, from: target } };
  const left = occurredOn !== null || row === undefined || sent?.occurredOn === null ? null : dateDropped !== null ? target : dateLeftOnOf(row);
  const dateGone = dateDropped !== null || sent?.occurredOn === null && priorOn !== null;
  const carriedDone = sent?.status === undefined && status === "done" && (dateGone || row !== undefined && doneCarried(row));
  const dateLeft = left === null && (!carriedDone || occurredOn !== null) ? {} : { dateLeft: { ...left === null ? {} : { on: left }, doneCarried: carriedDone } };
  if (occurredOn === null && saidBy === null && status === null && inherited.length === 0) {
    return (sent === undefined || Object.keys(sent).length === 0) && planDropped === null && dateDropped === null && left === null ? null : { occurredOn, saidBy, status, inherited, from: null, ...dropped, ...dateLeft };
  }
  return { occurredOn, saidBy, status, inherited, from: inherited.length > 0 ? target : null, ...dropped, ...dateLeft };
}
function carryTags(cp, p, sent) {
  if (sent === null || sent !== undefined && sent.length === 0)
    return { tags: [], from: null };
  const screened = sent === undefined ? null : screenTags(sent);
  const dropped = screened === null || screened.dropped.length === 0 ? {} : { dropped: screened.dropped };
  if (screened !== null && screened.kept.length > 0)
    return { tags: [...screened.kept], from: null, ...dropped };
  const target = p.updates?.method === "declared" ? p.updates.resolved : null;
  const none = screened === null || screened.dropped.length === 0 ? null : { tags: [], from: null, ...dropped };
  if (target === null)
    return none;
  let prior;
  try {
    prior = cp.store.tagsOf(target).map((t) => t.tag);
  } catch {
    return none;
  }
  return prior.length === 0 ? none : { tags: prior, from: target, ...dropped };
}
function carrySettles(cp, p) {
  if (!p.unresolved || p.settlesWhen !== undefined || p.threadSaid !== true)
    return null;
  const target = p.updates?.method === "declared" ? p.updates.resolved : null;
  if (target === null)
    return null;
  try {
    const meta = cp.store.readProse(target).meta;
    if (meta[UNRESOLVED_META_KEY] === true || nightClosedOf(meta) !== null)
      return settlesWhenOf(meta);
    const head = headOf(cp.store, target);
    if (head === null || head === target)
      return null;
    const at = cp.store.readProse(head).meta;
    return at[UNRESOLVED_META_KEY] === true ? settlesWhenOf(at) : null;
  } catch {
    return null;
  }
}
function carryThread(cp, p, sentStatus, occurrence) {
  if (p.threadSaid === true || occurrence)
    return null;
  const closes = sentStatus === "done" ? "done" : p.dateIntent?.eventDate === "cleared" ? "dateless" : null;
  if (p.how === "open" && closes === null)
    return null;
  const named = p.updates?.method === "declared" ? p.updates.resolved : null;
  if (named === null)
    return null;
  const target = openThreadOf(cp, named);
  if (target === null)
    return null;
  try {
    const row = cp.store.row(target);
    if (row === undefined || row.protected === 1 || row.archived === 1)
      return null;
  } catch {
    return null;
  }
  return closes !== null ? { proposal: { ...p, unresolved: false, threadSaid: true }, inherited: closes } : { proposal: { ...p, unresolved: true, threadSaid: true }, inherited: "open" };
}
function closesInWordsAt(cp, p, targetDated) {
  return p.threadSaid === true && p.unresolved === false && p.dateIntent?.eventDate !== "set" && (targetDated || revisesOpen(cp, p));
}
function revisesOpen(cp, p) {
  const named = p.updates?.method === "declared" ? p.updates.resolved : null;
  return named !== null && openThreadOf(cp, named) !== null;
}
function liveThreadRow(cp, id) {
  const row = cp.store.row(id);
  return row !== undefined && row.archived !== 1 && row.superseded_by === null && !notCurrent(cp.store, id);
}
function openThreadOf(cp, id) {
  try {
    if (cp.store.readProse(id).meta[UNRESOLVED_META_KEY] === true && liveThreadRow(cp, id))
      return id;
  } catch {
    return null;
  }
  return threadHeadOf(cp, id);
}
function threadHeadOf(cp, id) {
  const seen = new Set([id]);
  let at = id;
  try {
    for (let hop = 0;hop < DATE_LINEAGE_MAX; hop++) {
      const next = cp.store.readProse(at).meta[THREAD_MOVED_TO_META_KEY];
      if (typeof next !== "string" || seen.has(next) || cp.store.row(next) === undefined)
        return null;
      seen.add(next);
      if (cp.store.readProse(next).meta[UNRESOLVED_META_KEY] === true && liveThreadRow(cp, next))
        return next;
      at = next;
    }
  } catch {
    return null;
  }
  return null;
}
function closeThread(cp, p, successor) {
  if (p.threadSaid !== true)
    return null;
  const named = p.updates?.method === "declared" ? p.updates.resolved : null;
  if (named === null || named === successor)
    return null;
  const moved = openThreadOf(cp, named);
  const target = moved !== null && moved !== successor ? moved : named;
  let refused = null;
  try {
    const row = cp.store.row(target);
    if (row === undefined)
      return null;
    const meta = cp.store.readProse(target).meta;
    if (meta[UNRESOLVED_META_KEY] !== true) {
      if (p.unresolved === true && nightClosedOf(meta) !== null && row.protected !== 1 && row.archived !== 1) {
        try {
          reopenNightClosed(cp.store, target, { by: "updates", successor, restoreFlag: false });
          cp.store.revise(successor, { meta: { [THREAD_REOPENED_BY_META_KEY]: `night:${target}` }, reason: "thread-reopened" });
        } catch {}
      }
      return null;
    }
    if (row.protected === 1)
      refused = "protected-refuses-revision";
    else if (row.archived === 1)
      refused = "target-archived";
  } catch {
    return null;
  }
  if (refused !== null) {
    cp["emit"]("counterpart.thread.refused", target, { successor, reason: refused });
    return { from: target, closed: false, refused };
  }
  let closed = false;
  try {
    cp.store.revise(target, { meta: { [UNRESOLVED_META_KEY]: false, ...p.unresolved === true ? { [THREAD_MOVED_TO_META_KEY]: successor } : {} }, reason: "thread-closed" });
    closed = true;
  } catch (err) {
    cp["emit"]("counterpart.thread.close.failed", target, { successor, error: errCode(err) });
  }
  if (closed && p.unresolved !== true && !cp.observer)
    noteCloseHintTaken(cp.store, target, successor);
  cp["emit"]("counterpart.thread.closed", target, { successor, closed, carried: p.unresolved });
  return { from: target, closed };
}
function carryReminder(cp, p, sentStatus = null, writerDay = null) {
  const intent = p.dateIntent;
  const target = p.updates?.method === "declared" ? p.updates.resolved : null;
  const none = { proposal: p, from: null, inherited: [] };
  if (intent === undefined || target === null)
    return none;
  const from = cp["reminderHolder"](target, p.how !== "open");
  const resumed = () => {
    if (p.how === "open" || sentStatus === "done" || intent.eventDate !== "set" || p.eventDate === null || intent.remind !== null)
      return none;
    try {
      const mode = cp.store.readProse(target).meta[NOT_CARRIED_REMIND_META];
      if (mode === "plain" || mode === "quiet")
        return { proposal: { ...p, remind: mode }, from: null, inherited: ["remind"] };
    } catch {}
    return none;
  };
  if (from === null)
    return resumed();
  const priorDate = cp.store.row(from)?.event_date ?? null;
  if (priorDate === null)
    return resumed();
  let priorMode = "quiet";
  let priorRule = null;
  let priorOccurrenceOf = null;
  try {
    const prior = cp.store.readProse(from);
    priorMode = cueModeOf(prior);
    priorRule = recurrenceOf(prior);
    const o = prior.meta[OCCURRENCE_OF_META];
    if (o !== undefined && o !== null && typeof o.reminder === "string" && typeof o.occurrence === "string")
      priorOccurrenceOf = { reminder: o.reminder, occurrence: o.occurrence };
  } catch {}
  const aReminder = priorMode === "plain" || intent.remind === "plain" || priorRule !== null;
  const closedInWords = p.threadSaid === true && p.unresolved === false && aReminder;
  const today = writerDay !== null && isDay(writerDay) ? writerDay : cp.store.today();
  const first = parseCalendarDate(priorDate)?.first ?? null;
  const droppedAhead = intent.eventDate === "absent" && closedInWords && sentStatus !== "done" && priorRule === null && first !== null && first > today;
  const spent = intent.eventDate === "absent" && (sentStatus === "done" || closedInWords);
  if (p.how === "open" && !spent && intent.eventDate !== "cleared")
    return none;
  if (spent && priorRule !== null && intent.recurring !== "cleared") {
    return {
      proposal: { ...p, eventDate: null, remind: null, recurring: null },
      from: null,
      inherited: [],
      occurrence: { holder: from, recurring: priorRule }
    };
  }
  const sentDay = intent.eventDate === "set" && typeof p.eventDate === "string" && isDay(p.eventDate) ? p.eventDate : null;
  const onRule = sentDay !== null && priorRule !== null && (sentDay === priorDate || occurrenceOnOrAfter(priorDate, priorRule, sentDay)?.date === sentDay);
  if (sentDay !== null && !onRule && priorRule !== null && intent.recurring === null && sentStatus !== "done") {
    const occ = cp.prospective.movedOccurrence(from, today, sentDay);
    if (occ !== null) {
      const tag = !occ.closed || oneOffsOf(cp, from).some((o) => o.occurrence === occ.occurrence);
      return {
        proposal: { ...p, remind: intent.remind ?? priorMode, recurring: null, ...tag ? { occurrenceOf: { reminder: from, occurrence: occ.occurrence } } : {} },
        from: null,
        inherited: intent.remind === null ? ["remind"] : [],
        occurrence: { holder: from, recurring: priorRule, movedTo: sentDay, occurrenceDate: occ.occurrence }
      };
    }
  }
  let namedOther = [];
  if (intent.eventDate === "absent" && !spent && priorRule === null) {
    let priorTitle;
    let priorBody;
    try {
      const prose = cp.store.readProse(from);
      priorTitle = prose.title;
      priorBody = prose.body;
    } catch {}
    namedOther = namedOtherDays({ title: p.title, text: p.content }, { date: priorDate, title: priorTitle, text: priorBody }, today).map((d) => d.day);
  }
  const eventDate = intent.eventDate === "set" ? p.eventDate : intent.eventDate === "cleared" || spent || namedOther.length > 0 ? null : priorDate;
  const doneQuiet = sentStatus === "done" && priorRule === null && intent.remind === null;
  const remind = eventDate === null ? null : intent.remind ?? (doneQuiet ? "quiet" : priorMode);
  const sentRule = intent.recurring ?? null;
  const wanted = eventDate === null || sentRule === "cleared" ? null : sentRule ?? priorRule;
  const recurring = wanted !== null && isDay(eventDate) ? wanted : null;
  const seriesChanged = priorRule !== null && (sentRule !== null || eventDate === null || eventDate !== priorDate && !onRule);
  const offs = priorRule === null ? [] : oneOffsOf(cp, from);
  const backTo = onRule && sentDay !== null ? offs.filter((o) => o.occurrence === sentDay) : [];
  const retire = [...seriesChanged ? offs.filter((o) => o.eventDate >= today) : [], ...backTo].map((o) => o.id).filter((id, i, all) => all.indexOf(id) === i);
  const inherited = [];
  if (eventDate !== null && intent.eventDate === "absent")
    inherited.push("eventDate");
  if (eventDate !== null && intent.remind === null && !doneQuiet)
    inherited.push("remind");
  if (recurring !== null && sentRule === null)
    inherited.push("recurring");
  return {
    proposal: {
      ...p,
      eventDate,
      remind,
      recurring,
      reminderFrom: from,
      ...namedOther.length > 0 ? { notCarriedRemind: priorMode } : {},
      ...priorOccurrenceOf !== null && eventDate !== null && recurring === null ? { occurrenceOf: priorOccurrenceOf } : {}
    },
    from,
    inherited,
    ...eventDate === null && (sentStatus === "done" || spent) ? { done: true } : {},
    ...wanted !== null && recurring === null ? { recurringDropped: true } : {},
    ...droppedAhead ? { droppedAhead: priorDate, droppedRemind: priorMode } : {},
    ...namedOther.length > 0 ? { namedOther: { was: priorDate, days: namedOther, remind: priorMode } } : {},
    ...retire.length > 0 ? { retire } : {},
    ...backTo.length > 0 && sentDay !== null ? { reopen: sentDay } : {}
  };
}
function oneOffsOf(cp, holder) {
  const out = [];
  const seen = new Set;
  let current = holder;
  for (let hop = 0;current !== null && hop <= DATE_LINEAGE_MAX && !seen.has(current); hop++) {
    seen.add(current);
    try {
      out.push(...cp.store.occurrenceMoves(current));
      const from = cp.store.readProse(current).meta[DATE_FROM_META];
      current = typeof from === "string" ? from : null;
    } catch {
      current = null;
    }
  }
  return out;
}
function closeOccurrenceFor(cp, occ, by, on) {
  const at = on !== undefined && on !== null && isDay(on) ? on : cp.store.today();
  const day = cp.store.livedDay();
  let closed = null;
  let already = false;
  let next = null;
  let alsoClosed = [];
  try {
    const moving = occ.movedTo;
    if (moving !== undefined && cp.store.row(by)?.event_date !== moving) {
      const anchor = cp.store.row(occ.holder)?.event_date ?? null;
      next = anchor === null ? null : occurrenceOnOrAfter(anchor, occ.recurring, at)?.date ?? null;
      cp["emit"]("counterpart.reminder.occurrence", occ.holder, { by, closed: null, already: false, next, movedTo: moving, landed: false });
      return { reminder: occ.holder, recurring: occ.recurring, closed: null, next, movedTo: moving };
    }
    const movedOcc = moving === undefined ? null : occ.occurrenceDate ?? null;
    const open = moving === undefined ? cp.prospective.doneOccurrence(occ.holder, at) : movedOcc === null ? null : cp.prospective.movedOccurrence(occ.holder, at, moving);
    const undelivered = open !== null && !open.closed && cp.prospective.occurrenceUndelivered(occ.holder, open.windowKey);
    const out = moving === undefined ? cp.prospective.closeOccurrence(occ.holder, at, { by, day }) : movedOcc === null ? null : cp.prospective.closeMovedOccurrence(occ.holder, movedOcc, moving, { by, day });
    if (out !== null) {
      closed = out.occurrence;
      already = !out.closedNow;
      next = out.next;
      if (out.closedNow && undelivered)
        cp["creditOccurrence"](occ.holder, out.windowKey, day, moving === undefined ? "done" : "moved");
    }
    const offs = oneOffsOf(cp, occ.holder).filter((o) => o.id !== by);
    const spent = moving !== undefined ? offs.filter((o) => o.occurrence === movedOcc) : offs.filter((o) => closed !== null && o.occurrence === closed || cp.prospective.openOccurrence(o.id, at) !== null);
    if (spent.length > 0)
      alsoClosed = closeReminderChain(cp, spent.map((o) => o.id), by, moving === undefined ? "done" : "moved").closed;
    if (out === null) {
      const anchor = cp.store.row(occ.holder)?.event_date ?? null;
      next = anchor === null ? null : occurrenceOnOrAfter(anchor, occ.recurring, at)?.date ?? null;
    }
  } catch (err) {
    cp["emit"]("counterpart.reminder.occurrence.failed", occ.holder, { by, error: errCode(err) });
  }
  cp["emit"]("counterpart.reminder.occurrence", occ.holder, { by, closed, already, next, movedTo: occ.movedTo ?? null, alsoClosed: alsoClosed.length });
  return {
    reminder: occ.holder,
    recurring: occ.recurring,
    closed,
    ...already ? { already: true } : {},
    next,
    ...occ.movedTo === undefined ? {} : { movedTo: occ.movedTo },
    ...alsoClosed.length > 0 ? { alsoClosed } : {}
  };
}
function reminderHolder(cp, target, followThread = true) {
  let current = target;
  const seen = new Set;
  for (let hop = 0;hop <= DATE_LINEAGE_MAX; hop++) {
    if (seen.has(current))
      return null;
    seen.add(current);
    const row = cp.store.row(current);
    if (row === undefined || row.archived === 1)
      return null;
    if (row.event_date !== null)
      return current;
    let next;
    try {
      const m = cp.store.readProse(current).meta;
      next = typeof m[DATE_MOVED_TO_META] === "string" ? m[DATE_MOVED_TO_META] : followThread ? threadHeadOf(cp, current) : null;
      if (typeof next !== "string")
        return null;
      current = cp.store.resolve(next);
    } catch {
      return null;
    }
  }
  return null;
}
function movedHow(cp, carry) {
  const next = carry.proposal.eventDate;
  if (next !== null)
    return next === cp.store.row(carry.from)?.event_date ? "carried" : "moved";
  if (carry.done === true)
    return "done";
  return carry.namedOther === undefined ? "cancelled" : "left";
}
function moveReminder(cp, carry, successor) {
  const from = carry.from;
  let moved = false;
  try {
    cp.store.revise(from, {
      eventDate: null,
      meta: { [DATE_MOVED_TO_META]: successor, ...dateWasPatch(cp.store, from, movedHow(cp, carry), successor) },
      reason: "reminder-moved"
    });
    moved = true;
  } catch (err) {
    cp["emit"]("counterpart.reminder.move.failed", from, { successor, error: errCode(err) });
  }
  cp["emit"]("counterpart.reminder.moved", successor, {
    from,
    moved,
    eventDate: carry.proposal.eventDate,
    remind: carry.proposal.remind,
    recurring: carry.proposal.recurring ?? null,
    inherited: carry.inherited.join(",") || null
  });
  return {
    from,
    eventDate: carry.proposal.eventDate,
    remind: carry.proposal.remind,
    recurring: carry.proposal.recurring ?? null,
    ...carry.recurringDropped === true ? { recurringDropped: true } : {},
    ...carry.droppedAhead === undefined ? {} : { droppedAhead: carry.droppedAhead, droppedRemind: carry.droppedRemind ?? "quiet" },
    ...carry.namedOther === undefined ? {} : { namedOther: carry.namedOther },
    inherited: carry.inherited,
    moved
  };
}
function reminderChain(cp, from) {
  const seen = new Set([from]);
  const chain = [];
  const queue = [from];
  const pointer = (id, key) => {
    try {
      const next = cp.store.readProse(id).meta[key];
      if (typeof next !== "string")
        return null;
      const row = cp.store.row(next);
      return row === undefined || row.superseded_by !== null || row.archived === 1 ? null : next;
    } catch {
      return null;
    }
  };
  while (queue.length > 0) {
    const id = queue.shift();
    for (const next of [pointer(id, DATE_FROM_META), pointer(id, DATE_MOVED_TO_META)]) {
      if (next === null || seen.has(next))
        continue;
      if (chain.length >= DATE_LINEAGE_MAX)
        return chain;
      seen.add(next);
      chain.push(next);
      queue.push(next);
    }
  }
  return chain;
}
function closeReminderChain(cp, chain, successor, how) {
  const closed = [];
  const skipped = [];
  for (const id of chain) {
    if (id === successor)
      continue;
    const row = cp.store.row(id);
    if (row === undefined || row.archived === 1 || row.event_date === null)
      continue;
    if (row.protected === 1) {
      skipped.push(id);
      continue;
    }
    try {
      cp.store.revise(id, { eventDate: null, meta: { [REMINDER_SPENT_BY_META]: successor, ...dateWasPatch(cp.store, id, how, successor) }, reason: "reminder-spent" });
      closed.push(id);
    } catch (err) {
      cp["emit"]("counterpart.reminder.chain.failed", id, { successor, error: errCode(err) });
    }
  }
  if (closed.length + skipped.length > 0)
    cp["emit"]("counterpart.reminder.chain.closed", successor, { closed: closed.length, skipped: skipped.length });
  return { closed, skipped };
}
function creditNamedIn(cp, title, body, day, memoryId, door) {
  if (cp.observer)
    return;
  try {
    const out = cp.schemas.creditNamedIn({
      text: title === null ? body : `${title}
${body}`,
      day,
      ref: memoryId
    });
    if (out.credited.length + out.refused.length + out.revived.length + out.ambiguous === 0)
      return;
    cp["emit"]("counterpart.mention.named", memoryId, {
      door,
      credited: out.credited.length,
      refused: out.refused.length,
      revived: out.revived.length,
      ambiguous: out.ambiguous,
      day
    });
  } catch (err) {
    cp["emit"]("counterpart.mention.named.failed", memoryId, { door, code: errCode(err) });
  }
}
function namePeople(cp, names, memoryId, day) {
  if (names === undefined || names.length === 0 || cp.observer)
    return null;
  const out = [];
  const seen = new Set;
  for (const raw of names) {
    if (typeof raw !== "string" || raw.trim().length === 0 || seen.has(raw.trim().toLowerCase()))
      continue;
    seen.add(raw.trim().toLowerCase());
    if (seen.size > TUNABLES2.NAMED_PEOPLE_MAX) {
      out.push({ name: raw.trim(), ok: false, reason: "too-many-names", id: null, born: false, refiled: false });
      continue;
    }
    try {
      const r = cp.schemas.namePerson({ name: raw, memoryId, day });
      out.push({ name: r.name, ok: r.ok, reason: r.reason, id: r.id, born: r.born, refiled: r.refiled, ...r.namedOnly ? { namedOnly: true } : {}, ...r.joined === null ? {} : { joined: r.joined }, ...r.near === null ? {} : { near: r.near } });
    } catch (err) {
      out.push({ name: raw.trim(), ok: false, reason: errCode(err), id: null, born: false, refiled: false });
    }
  }
  return out.length === 0 ? null : out;
}
function cardFor(cp, memoryId, kind, sent, people, settled, retold) {
  if (cp.observer)
    return null;
  try {
    for (const old of [...settled, retold]) {
      const took = old === null || old === undefined ? null : placeTaken(cp.store, old, old === retold);
      if (took === null)
        continue;
      const { heir: _heir, ...said } = took;
      return said;
    }
    const names = new Set((sent ?? []).filter((x) => typeof x === "string" && x.trim().length > 0).map((x) => x.trim().toLowerCase()));
    if (kind !== "person" || names.size !== 1 || people === null)
      return null;
    const who = people[0];
    if (who === undefined || !who.ok || who.id === null) {
      const why = who?.reason === "held-as-another-kind" ? "that name is a place, a project or another kind of thing here, not a person" : who?.reason === "second-self-refused" || who?.reason === "near-the-owners-name" ? "that is the owner's name or your own, and their card is not written this way" : `nobody's record took that name (${who?.reason ?? "unknown"})`;
      return { on: false, person: null, name: who?.name ?? null, why };
    }
    return sayOnCard(cp.store, memoryId, who.id);
  } catch (err) {
    return { on: false, person: null, why: errCode(err) };
  }
}
function relayCheck(cp, id, from) {
  try {
    const persons = new Set(cp.store.subjectsOfKind("person"));
    const relay = sameMemoryOf(cp.store, id, persons);
    const original = sameMemoryOf(cp.store, from, persons, new Set(cp.store.deniedIds()));
    if (relay === null || original === null)
      return { from, link: false, why: "unreadable", family: [] };
    const d = relayHolds(relay, original);
    const family = [from, ...(cp.store.sameLinksOf([from]).get(from) ?? []).map((l) => l.other).filter((o) => o !== id)];
    return { from, link: d.link, why: d.why, family };
  } catch {
    return { from, link: false, why: "unreadable", family: [] };
  }
}

export { gateSweepChunk, episodeGate, GATE_CHUNK_EVENT, GATE_DEPOSIT_EVENT, RECALL_DECISION_EVENT, SWEEP_GATE_EVENT, SWEEP_WAKE_EVENT, SLEEP_CYCLE_EVENT, SLEEP_CYCLE_HELD_EVENT, SELF_BRIEFING_EVENT, WAKE_INJECTED_EVENT, WAKE_DELIVERED_EVENT, RECALL_DELIVERED_EVENT, BOUNDARY_EVENT, ADAPTER_ASK_EVENT, EMBED_BACKFILL_EVENT, SEMANTIC_LAG_EVENT, RECALL_CREDIT_EVENT, RECALL_RATED_EVENT, ASSOCIATE_FLUSH_EVENT, AWAKE_SUPPORT_EVENT, CONTIGUITY_CURSOR_META, SUBJECTS_BACKFILL_META, REGROWN_RELINK_META, CORRECTED_RELINK_META, SPAWN_REFUSED_EVENT, SPAWN_FAILED_EVENT, RUNNER_FAILED_EVENT, HOOK_CLAIM_LOST_EVENT, WRITE_UP_FAILED_EVENT, NIGHT_WRITE_UP_EVENT, CAPTURE_FAILED_EVENT, SPAWN_STARTED_EVENT, MCP_RECALL_EVENT, MCP_PART_EVENT, MCP_OVERSIZE_EVENT, MCP_WRITE_EVENT, MCP_SPILLED_EVENT, ENVELOPE_OVERCAP_EVENT, NOTICE_DROPPED_EVENT, ENVELOPE_GAVE_WAY_EVENT, INJECTION_OVERBUDGET_EVENT, CHECKOUT_EVENT, SNAPSHOT_TAKEN_EVENT, SNAPSHOT_FAILED_EVENT, SNAPSHOT_ROTATED_EVENT, STORE_EXPORT_EVENT, BRIEFING_PUBLISHED_EVENT, TRIM_EVENT, TRIMMED_FIELD, CLOCK_PHASE, renderedEvent, numberField, stringField, nonzero, gateChunkRecord, recallDecisionRecord, sameLinkSweep, recordDeposit, deposit, speakerQuiets, proposeSlotFor, guardUpdate, closesOrRedates, recordHold, carryAbout, carryTitle, carryFacts, carryTags, carrySettles, carryThread, openThreadOf, threadHeadOf, closeThread, carryReminder, oneOffsOf, closeOccurrenceFor, reminderHolder, moveReminder, reminderChain, closeReminderChain, creditNamedIn };
