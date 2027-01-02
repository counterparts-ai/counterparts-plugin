// @bun
import {
  PAGE_STORY_LIMITS,
  SET_DOWN_LIMITS
} from "./chunk-3400e54b.js";
import {
  contentRun,
  contentWords,
  hashText
} from "./chunk-797d98c2.js";
import {
  isReaderHostRow,
  stemTerm
} from "./chunk-f6b7d8de.js";
import {
  addDays,
  daysBetween,
  isDay,
  localDate,
  localStamp,
  monthDay,
  parseCalendarDate,
  startOfLocalDay
} from "./chunk-04a2ee62.js";

// src/core/encode/words.ts
var WORD_CHAR = "[\\p{L}\\p{N}_'\u2019-]";
function escapeRegExp(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
var TITLES = ["Mrs", "Mr", "Ms", "Dr", "Prof"];
var TITLE = `(?:${TITLES.join("|")})`;
var GAP = "[^\\S\\n]{1,3}";
var LEAD = new RegExp(`^(?:${TITLE}(?:\\.?${GAP}|\\.?$))+`, "iu");
var BARE = new RegExp(`^${TITLE}(?:\\.?${GAP}${TITLE})*\\.?$`, "u");
var BARE_ANY_CASE = new RegExp(BARE.source, "iu");
var OPENERS = "I|He|She|It|We|You|They|His|Her|Its|My|Our|Your|Their|The|A|An|This|That|These|Those|There|Here|Then|When|While|Where|Why|What|Who|How|After|Before|But|And|Or|So|If|In|On|At|As|By|For|From|With|To|Of|Not|No|Yes|Now|Today|Tomorrow|Yesterday|Later|Also|Still|Once|Since|Because|Maybe|Just|Both|All|Some|Everyone|Nobody|Is|Was|Were|Are|Did|Do|Does|Has|Had|Have";
var OPENER = `(?:${OPENERS})(?![\\p{L}\\p{N}_-])`;
var AS_NOUN = `(?<=(?<![\\p{L}])(?:[Tt]he|[Aa]n?|[Mm]y|[Oo]ur|[Yy]our|[Hh]is|[Hh]er|[Tt]heir)${GAP})`;
var FOLLOWED = `\\.?${GAP}(?:(?:and|&)${GAP}(?=${TITLE}))?(?:${TITLE}\\.?${GAP})*(?!(?<=\\.${GAP})${OPENER})\\p{Lu}`;
var TITLED_NAME = new RegExp(`^(?:${TITLE}\\.?${GAP})+(?:\\p{Lu}\\.[^\\S\\n]{0,3})*(?=\\p{Lu}\\p{Ll})(?!(?<=\\.${GAP})${OPENER})`, "u");
var NOUN_BEFORE = new RegExp(`${AS_NOUN}$`, "u");
var NOUN_PHRASE_BEFORE = new RegExp(`${AS_NOUN}(?:\\p{Ll}+${GAP})?$`, "u");
function isBareTitle(name, anyCase = false) {
  return (anyCase ? BARE_ANY_CASE : BARE).test(name.trim());
}
function foldTitleStop(name) {
  return name.replace(LEAD, (lead) => lead.replace(/\.?\s+/gu, " ").replace(/\.$/u, ""));
}
function titleLead(text, before) {
  const m = TITLED_NAME.exec(text);
  if (m === null)
    return null;
  return /^\p{L}+\./u.test(text) && NOUN_BEFORE.test(before) ? null : m[0];
}
function nounBefore(before) {
  return NOUN_PHRASE_BEFORE.test(before);
}
function anyCase(word) {
  return [...word].map((ch) => `[${ch.toUpperCase()}${ch.toLowerCase()}]`).join("");
}
function termPattern(term, flags) {
  const t = term.trim();
  const lead = LEAD.exec(t)?.[0] ?? "";
  const bare = isBareTitle(t);
  if (lead.length === 0 || lead.length === t.length && !bare)
    return { source: escapeRegExp(t), flags };
  const words = lead.match(/\p{L}+/gu) ?? [];
  if (!bare) {
    return { source: `${words.map((w) => `${w}\\.?${GAP}`).join("")}${escapeRegExp(t.slice(lead.length))}`, flags };
  }
  const spell = words.map((w) => flags.includes("i") ? anyCase(w) : w).join(`\\.?${GAP}`);
  return { source: `(?:${AS_NOUN}${spell}(?=\\.${GAP})|${spell}(?!${FOLLOWED}))`, flags: flags.replace("i", "") };
}
function endsInTitle(name, anyCase2 = false) {
  return isBareTitle(name.trim().split(/\s+/u).at(-1) ?? "", anyCase2);
}
function fromItsTitle(name) {
  const words = name.trim().split(/\s+/u);
  const at = words.findIndex((w) => isBareTitle(w));
  return at < 1 || endsInTitle(name) ? null : words.slice(at).join(" ");
}
function saysTitledName(text, name) {
  const { front, last } = upToTitle(name);
  if (last === "")
    return false;
  return new RegExp(`(?<!${WORD_CHAR})(?!${AS_NOUN}${last}\\.${GAP})${front}${last}(?=${FOLLOWED})`, "u").test(text);
}
function saysOnlyTitled(text, name) {
  if (!saysTitledName(text, name))
    return false;
  if (isBareTitle(name))
    return !occursAsName(text, name);
  const { front, last } = upToTitle(name);
  return !new RegExp(`(?<!${WORD_CHAR})${front}${last}(?!${FOLLOWED})(?:['\u2019]s?)?(?!${WORD_CHAR})`, "u").test(text);
}
function upToTitle(name) {
  const words = name.match(/[\p{L}\p{N}_'\u2019-]+/gu) ?? [];
  const last = words.pop() ?? "";
  return { front: words.map((w) => `${anyCase(w)}\\.?${GAP}`).join(""), last };
}
function wholeWordRegex(term, flags = "iu") {
  const p = termPattern(term, flags);
  return new RegExp(`(?<!${WORD_CHAR})${p.source}(?!${WORD_CHAR})`, p.flags);
}
function nameRegex(term, flags = "iu") {
  const p = termPattern(term, flags);
  return new RegExp(`(?<!${WORD_CHAR})${p.source}(?:['\u2019]s?)?(?!${WORD_CHAR})`, p.flags);
}
function occursAsName(haystack, term) {
  const t = term.trim();
  if (t.length === 0)
    return false;
  return nameRegex(t).test(haystack);
}
function unpossessed(word) {
  const m = /^(.+?)['\u2019]s?$/u.exec(word);
  return m === null ? word : m[1];
}
function occursAsWholeWord(haystack, term) {
  const t = term.trim();
  if (t.length === 0)
    return false;
  return wholeWordRegex(t).test(haystack);
}
function wordTokens(text) {
  return text.toLowerCase().match(WORD_RUN) ?? [];
}
var WORD_RUN = new RegExp(`${WORD_CHAR}+`, "gu");
var NOT_KEPT = /(?!(?=\p{M})[\p{Script=Thai}\p{Script=Lao}\p{Script=Khmer}\p{Script=Myanmar}\u3099\u309A])[^\p{L}\p{N}\s/-]/gu;
function normalizeForFloor(text) {
  return text.toLowerCase().replace(/[`*_~>#\[\]()]/g, " ").replace(NOT_KEPT, " ").replace(/\s+/g, " ").trim();
}
var UNSPACED = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Thai}\p{Script=Lao}\p{Script=Khmer}\p{Script=Myanmar}]/u;
var DENSE = new RegExp(`${UNSPACED.source}|\\p{Script=Hangul}`, "u");
function meaningBlind(text) {
  let letters = 0;
  let dense = 0;
  for (const c of text.match(/\p{L}/gu) ?? []) {
    letters += 1;
    if (DENSE.test(c))
      dense += 1;
  }
  return dense > 0 && dense * 5 >= letters;
}
var segmenter;
function floorWords(normalized) {
  return normalized.split(" ").flatMap((run) => {
    if (!UNSPACED.test(run))
      return [run];
    segmenter ??= new Intl.Segmenter("en", { granularity: "word" });
    return [...segmenter.segment(run)].filter((s) => s.isWordLike === true).map((s) => s.segment);
  }).filter((w) => w.length > 0);
}
function floorMeasure(normalized) {
  if (!DENSE.test(normalized))
    return { chars: normalized.length, words: normalized.length === 0 ? 0 : normalized.split(" ").length };
  const words = floorWords(normalized.normalize("NFC"));
  let chars = 0;
  for (const c of words.join(" "))
    chars += /\p{Script=Han}/u.test(c) ? 3 : /[\uAC00-\uD7A3]/.test(c) ? 2 : /[\p{Script=Hiragana}\p{Script=Katakana}\u30FC]/u.test(c) ? 1.5 : c.length;
  return { chars: Math.floor(chars), words: words.length };
}

// src/core/recall/recency-ask.ts
var RECENCY_PHRASES = [
  "where did we leave off",
  "where were we",
  "pick up where",
  "leave off",
  "left off",
  "most recent",
  "last session",
  "previous session",
  "earlier session",
  "last conversation",
  "previous conversation",
  "last time",
  "last chat",
  "just now",
  "a minute ago",
  "minutes ago",
  "earlier today",
  "this morning",
  "this afternoon",
  "this evening",
  "tonight",
  "last night",
  "today",
  "yesterday",
  "just did",
  "just talked",
  "recently"
];
var ASKS_NOTHING = new Set([
  "a",
  "about",
  "after",
  "again",
  "ago",
  "all",
  "an",
  "and",
  "any",
  "anything",
  "are",
  "as",
  "at",
  "back",
  "be",
  "been",
  "before",
  "between",
  "can",
  "chat",
  "conversation",
  "could",
  "did",
  "discuss",
  "discussed",
  "do",
  "does",
  "doing",
  "done",
  "during",
  "earlier",
  "else",
  "for",
  "from",
  "get",
  "go",
  "going",
  "got",
  "had",
  "happen",
  "happened",
  "has",
  "have",
  "here",
  "how",
  "i",
  "in",
  "is",
  "it",
  "just",
  "last",
  "me",
  "most",
  "my",
  "now",
  "of",
  "on",
  "or",
  "our",
  "previous",
  "recall",
  "recent",
  "recently",
  "remember",
  "said",
  "say",
  "session",
  "sessions",
  "so",
  "talk",
  "talked",
  "tell",
  "that",
  "the",
  "then",
  "there",
  "this",
  "time",
  "to",
  "up",
  "us",
  "was",
  "we",
  "were",
  "what",
  "whatever",
  "when",
  "where",
  "which",
  "while",
  "who",
  "with",
  "work",
  "worked",
  "working",
  "you",
  "your",
  "am",
  "pm"
]);
var CLOCK_RANGE = /\b(\d{1,2})(?::(\d{2}))?\s?(am|pm)?\s*(?:\u2013|\u2014|-|to|until|and)\s*(\d{1,2})(?::(\d{2}))?\s?(am|pm)?\b/i;
var CLOCK_ONE = /\b(?:at\s+(\d{1,2}):(\d{2})\s?(am|pm)?|(\d{1,2})(?::(\d{2}))?\s?(am|pm))\b/i;
function words(text) {
  return ` ${text.toLowerCase().replace(/['\u2019]/g, "").replace(/[^a-z0-9]+/g, " ").trim()} `;
}
function localKey(at, zone) {
  return `${localDate(at, zone)} ${localStamp(at, zone).split(" ")[1] ?? "00:00"}`;
}
var pad = (n) => String(n).padStart(2, "0");
function hour(h, m, ampm, fallback) {
  if (h === undefined)
    return null;
  let hh = Number(h);
  const half = (ampm ?? fallback)?.toLowerCase();
  if (half === "pm" && hh < 12)
    hh += 12;
  if (half === "am" && hh === 12)
    hh = 0;
  const mm = m === undefined ? 0 : Number(m);
  if (hh > 23 || mm > 59)
    return null;
  return hh * 60 + mm;
}
var at = (date, minutes) => `${date} ${pad(Math.floor(Math.max(0, Math.min(minutes, 1439)) / 60))}:${pad(Math.max(0, Math.min(minutes, 1439)) % 60)}`;
function readRecencyAsk(text, clock) {
  const said = words(text);
  const cue = RECENCY_PHRASES.find((p) => said.includes(` ${p} `)) ?? null;
  const matched = CLOCK_RANGE.exec(text);
  const range = matched !== null && (matched[2] !== undefined && matched[5] !== undefined || matched[3] !== undefined || matched[6] !== undefined) ? matched : null;
  const one = range === null ? CLOCK_ONE.exec(text) : null;
  if (cue === null && range === null && one === null)
    return null;
  let rest = said;
  if (cue !== null)
    rest = rest.replace(` ${cue} `, " ");
  const left = rest.split(" ").filter((w) => w.length > 0 && !/^\d+(?:am|pm)?$/.test(w) && !ASKS_NOTHING.has(w) && !RECENCY_PHRASES.includes(w));
  const thin = left.length === 0;
  let window = null;
  if (clock !== undefined) {
    const today = localDate(clock.now, clock.zone);
    const yesterday = addDays(today, -1);
    const date = cue === "yesterday" || cue === "last night" ? yesterday : today;
    if (range !== null) {
      const to = hour(range[4], range[5], range[6]);
      const from = hour(range[1], range[2], range[3], range[6]);
      if (from !== null && to !== null && from <= to)
        window = { from: at(date, from), to: at(date, to) };
    } else if (one !== null) {
      const t = one[1] !== undefined ? hour(one[1], one[2], one[3]) : hour(one[4], one[5], one[6]);
      if (t !== null)
        window = { from: at(date, t - 60), to: at(date, t + 60) };
    } else if (cue === "today" || cue === "earlier today")
      window = { from: at(today, 0), to: at(today, 1439) };
    else if (cue === "this morning")
      window = { from: at(today, 5 * 60), to: at(today, 12 * 60 - 1) };
    else if (cue === "this afternoon")
      window = { from: at(today, 12 * 60), to: at(today, 17 * 60 - 1) };
    else if (cue === "this evening" || cue === "tonight")
      window = { from: at(today, 17 * 60), to: at(today, 1439) };
    else if (cue === "yesterday")
      window = { from: at(yesterday, 0), to: at(yesterday, 1439) };
    else if (cue === "last night")
      window = { from: at(yesterday, 17 * 60), to: at(today, 5 * 60 - 1) };
  }
  return { cue: cue ?? "a clock time", window, thin };
}

// src/core/recall/time-ask.ts
var FUZZY_STRETCH_DAYS = 2;
var NEAR_STRETCH_DAYS = 1;
var OPEN_START = "0001-01-01";
var OPEN_END = "9999-12-31";
var SOFT_WORDS = /\b(?:recently|lately|these days|nowadays)\b/i;
var SOFT_WORDS_ALL = new RegExp(SOFT_WORDS.source, "gi");
var RANGE_PAST = new RegExp("\\b(?:" + [
  "did",
  "didn['\u2019]t",
  "happened",
  "went",
  "said",
  "decided",
  "finished",
  "worked",
  "talked",
  "learned",
  "learnt",
  "wrote",
  "spent",
  "ate",
  "met",
  "saw",
  "fixed",
  "changed",
  "discussed",
  "mentioned",
  "told",
  "sent",
  "bought"
].join("|") + ")\\b", "i");
var MONTH_NAMES = [
  ["january", "jan"],
  ["february", "feb"],
  ["march", "mar"],
  ["april", "apr"],
  ["may"],
  ["june", "jun"],
  ["july", "jul"],
  ["august", "aug"],
  ["september", "sept", "sep"],
  ["october", "oct"],
  ["november", "nov"],
  ["december", "dec"]
];
var MONTH_ALT = MONTH_NAMES.flat().sort((a, b) => b.length - a.length).join("|");
var PART_ALT = "early|mid|late|the start of|the beginning of|the end of|the middle of";
function partOf(word) {
  const w = word.toLowerCase().replace(/\s+/g, " ");
  return w === "early" || w === "the start of" || w === "the beginning of" ? "early" : w === "mid" || w === "the middle of" ? "mid" : "late";
}
function partDays(year, month, part) {
  const ym = `${String(year).padStart(4, "0")}-${pad2(month)}`;
  const last = lastDayOf(year, month);
  return part === "early" ? { from: `${ym}-01`, to: `${ym}-10` } : part === "mid" ? { from: `${ym}-11`, to: `${ym}-20` } : part === "late" ? { from: `${ym}-21`, to: last } : { from: `${ym}-01`, to: last };
}
var WEEKDAY_NAMES = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
var BOUND_ALT = "prior to|up until|up to|as of|as at|through|thru|before|after|since|until|till|by";
var THROUGH_VERB = new RegExp("\\b(?:" + [
  "walk",
  "walks",
  "walked",
  "walking",
  "talk",
  "talks",
  "talked",
  "talking",
  "take",
  "takes",
  "took",
  "taking",
  "run",
  "runs",
  "ran",
  "running",
  "go",
  "goes",
  "went",
  "going",
  "gone",
  "look",
  "looks",
  "looked",
  "looking",
  "read",
  "reads",
  "reading",
  "step",
  "steps",
  "stepped",
  "stepping",
  "get",
  "gets",
  "got",
  "getting",
  "sort",
  "sorted",
  "sorting",
  "think",
  "thought",
  "thinking",
  "work",
  "worked",
  "working",
  "sit",
  "sat",
  "scroll",
  "scrolled",
  "skim",
  "skimmed",
  "dig",
  "dug",
  "comb",
  "combed",
  "search",
  "searched",
  "guide",
  "guided",
  "lead",
  "led",
  "see",
  "saw",
  "flip",
  "flipped",
  "browse",
  "browsed",
  "power",
  "powered",
  "push",
  "pushed",
  "carry",
  "carried",
  "pull",
  "pulled",
  "pulling",
  "make",
  "made",
  "making",
  "struggle",
  "struggled",
  "slog",
  "slogged",
  "muddle",
  "muddled"
].join("|") + ")(?:\\s+(?:me|us|you|them|him|her|it))?(?:\\s+all(?:\\s+the\\s+way)?)?\\s+$" + "|\\b(?:halfway|midway|partway|part\\s+way|half\\s+way|all|right|straight)\\s+$", "i");
var MONTH_ENDS = new RegExp("^(?:\\s*$|\\s*[^\\w\\s]|\\s+(?:" + [
  "at",
  "with",
  "in",
  "on",
  "for",
  "to",
  "from",
  "of",
  "about",
  "near",
  "by",
  "around",
  "over",
  "across",
  "before",
  "after",
  "and",
  "or",
  "but",
  "so",
  "then",
  "when",
  "while",
  "during",
  "because",
  "if",
  "whether",
  "as",
  "until",
  "till",
  "since",
  "we",
  "i",
  "you",
  "they",
  "he",
  "she",
  "it",
  "the",
  "a",
  "an",
  "my",
  "our",
  "your",
  "their",
  "this",
  "that",
  "these",
  "what",
  "who",
  "where",
  "how",
  "which",
  "why",
  "last",
  "this",
  "next",
  "ago"
].join("|") + ")\\b)", "i");
var PASSIVE_BEFORE = new RegExp("\\b(?:[a-z]+(?:ed|en)|" + [
  "said",
  "sent",
  "made",
  "told",
  "done",
  "paid",
  "bought",
  "brought",
  "built",
  "kept",
  "left",
  "held",
  "taught",
  "caught",
  "read",
  "set",
  "put",
  "sold",
  "found",
  "thought",
  "won",
  "lost",
  "led",
  "met",
  "meant",
  "heard",
  "shown",
  "run",
  "begun",
  "sung",
  "drawn",
  "grown",
  "known",
  "thrown",
  "flown",
  "seen",
  "felt",
  "spent",
  "lent",
  "shot"
].join("|") + ")\\s+$", "i");
var pastAsk = (text) => RANGE_PAST.test(text) || /\b(?:was|were|had|wasn['\u2019]t|weren['\u2019]t|hadn['\u2019]t)\b/i.test(text);
var FORWARD_ASK = /\b(?:upcoming|coming|next|starting|starts|begins|scheduled|planned|planning|plans?|due|will|won['\u2019]t|going to|gonna|ahead|expected|expecting|soon)\b|\b\w+['\u2019]ll\b/i;
var PERFECT_ASK = /\bbeen\b|(?:\bhas|\bhave|['\u2019]ve)\s+(?!planned\b|scheduled\b)\w+(?:ed|en)\b/i;
var forwardAsk = (text) => FORWARD_ASK.test(text) && !pastAsk(text) && !PERFECT_ASK.test(text);
function forwardDay(day, text, today) {
  if (!forwardAsk(text))
    return day;
  const near = nearestYear(day, today);
  return near > today ? near : day;
}
function forwardMonthYear(month, text, today) {
  const y = yearFor(month, today);
  if (!forwardAsk(text))
    return y;
  const end = lastDayOf(y, month);
  if (end >= today)
    return y;
  const next = `${String(y + 1).padStart(4, "0")}-${pad2(month)}-01`;
  return daysBetween(today, next) < daysBetween(end, today) ? y + 1 : y;
}
var throughVerb = (word, before) => (word === "through" || word === "thru") && THROUGH_VERB.test(before);
var QUANTITY_AFTER = new RegExp("^(?:\\.\\d+)?\\s*(?:%|(?:" + [
  "seconds?",
  "secs?",
  "minutes?",
  "mins?",
  "hours?",
  "hrs?",
  "hr",
  "days?",
  "nights?",
  "weeks?",
  "wks?",
  "months?",
  "mos",
  "years?",
  "yrs?",
  "decades?",
  "a\\.?m\\.?",
  "p\\.?m\\.?",
  "o['\u2019]clock",
  "percent",
  "pct",
  "times",
  "x",
  "reps",
  "sets",
  "laps",
  "pages?",
  "words",
  "steps",
  "people",
  "persons?",
  "kids",
  "items",
  "points?",
  "pts",
  "km",
  "kms",
  "kilomet(?:er|re)s?",
  "miles?",
  "mi",
  "met(?:er|re)s?",
  "ft",
  "feet",
  "foot",
  "inch(?:es)?",
  "cm",
  "mm",
  "yards?",
  "yds?",
  "kg",
  "kgs",
  "kilos?",
  "grams?",
  "lbs?",
  "pounds?",
  "oz",
  "ounces?",
  "cups?",
  "tbsp",
  "tsp",
  "teaspoons?",
  "tablespoons?",
  "lit(?:er|re)s?",
  "ml",
  "gallons?",
  "gal",
  "pints?",
  "quarts?",
  "servings?",
  "slices?",
  "pieces?",
  "dollars?",
  "bucks",
  "cents?",
  "euros?",
  "k",
  "mph",
  "kph",
  "bpm",
  "rpm",
  "mg",
  "of"
].join("|") + ")(?![a-z]))", "i");
var FRACTION_BEFORE = new RegExp("\\b(?:" + [
  "cut",
  "cuts",
  "cutting",
  "halve[sd]?",
  "halving",
  "reduc(?:e|es|ed|ing)",
  "increas(?:e|es|ed|ing)",
  "decreas(?:e|es|ed|ing)",
  "divid(?:e|es|ed|ing)",
  "multipl(?:y|ies|ied|ying)",
  "grow",
  "grows",
  "grew",
  "grown",
  "growing",
  "shr(?:ink|inks|ank|unk|inking)",
  "rais(?:e|es|ed|ing)",
  "lower(?:s|ed|ing)?",
  "trim(?:s|med|ming)?",
  "slash(?:es|ed|ing)?",
  "boost(?:s|ed|ing)?",
  "scal(?:e|es|ed|ing)",
  "drop(?:s|ped|ping)?",
  "fall",
  "falls",
  "fell",
  "fallen",
  "falling",
  "rise",
  "rises",
  "rose",
  "risen",
  "rising"
].join("|") + ")\\b(?:\\s+[a-z'\u2019]+){0,3}\\s+(?:by|to)\\s*$", "i");
var NUMBER_WORDS = {
  a: 1,
  an: 1,
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10,
  eleven: 11,
  twelve: 12,
  couple: 2,
  "a couple": 2,
  "a couple of": 2,
  few: 3,
  "a few": 3
};
var NUMBER_ALT = "\\d{1,3}|a couple of|a couple|a few|couple|few|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|an|a";
var RANGE_FROM = "(?:(\\d{1,3}|one|two|three|four|five|six|seven|eight|nine|ten|eleven)\\s*(?:-|\u2013|/|\\sor\\s|\\sto\\s)\\s*)?";
var PHRASE_STOP = new Set([
  "what",
  "when",
  "where",
  "who",
  "why",
  "how",
  "which",
  "did",
  "do",
  "does",
  "was",
  "were",
  "is",
  "are",
  "we",
  "i",
  "you",
  "he",
  "she",
  "they",
  "have",
  "had",
  "has",
  "and",
  "or",
  "but",
  "so"
]);
var NOT_EVENTS = new Set([
  "then",
  "time",
  "that time",
  "now",
  "noon",
  "midnight",
  "the time",
  "this time",
  "that",
  "same time",
  "day",
  "days",
  "week",
  "weeks",
  "weekend",
  "month",
  "months",
  "year",
  "morning",
  "afternoon",
  "evening",
  "night",
  "years",
  "period",
  "time period",
  "stretch",
  "meantime",
  "process",
  "whole time"
]);
var GENERIC_NOUNS = new Set([
  "chat",
  "chats",
  "conversation",
  "conversations",
  "talk",
  "talks",
  "discussion",
  "discussions",
  "session",
  "sessions",
  "exchange",
  "exchanges",
  "messages",
  "opportunities",
  "challenges",
  "things",
  "stuff",
  "events",
  "plans",
  "work",
  "times",
  "periods"
]);
var GENERIC_LEAD = new Set([
  "past",
  "recent",
  "upcoming",
  "coming",
  "current",
  "ongoing",
  "previous",
  "prior",
  "whole",
  "entire",
  "various",
  "different",
  "several",
  "many",
  "all",
  "same",
  "future",
  "following",
  "few",
  "couple",
  "of",
  "a",
  "our",
  "my",
  "two",
  "three",
  "four",
  "five",
  "six"
]);
var TALK_ABOUT = /^(?:(?:chat|chats|conversation|conversations|talk|talks|discussion|discussions|session|sessions|exchanges?|messages)\s+)+(?:about|on|over|regarding|around)\s+(?:(?:the|our|my|a|an)\s+)?/i;
function noTopic(phrase) {
  const words2 = phrase.toLowerCase().split(/\s+/).filter((w) => w.length > 0);
  let i = 0;
  while (i < words2.length - 1 && GENERIC_LEAD.has(words2[i]))
    i += 1;
  const left = words2.slice(i).join(" ");
  return left.length === 0 || NOT_EVENTS.has(left) || words2.slice(i).every((w) => GENERIC_NOUNS.has(w) || NOT_EVENTS.has(w));
}
var SESSION_PHRASES = [
  "where did we leave off",
  "where we left off",
  "where were we",
  "pick up where",
  "left off",
  "leave off",
  "our most recent session",
  "most recent session",
  "our last session",
  "last session",
  "previous session",
  "earlier session",
  "our last conversation",
  "last conversation",
  "previous conversation",
  "last chat",
  "last time"
];
function monthOf(word) {
  const w = word.toLowerCase().replace(/\.$/, "");
  const i = MONTH_NAMES.findIndex((names) => names.includes(w));
  return i < 0 ? null : i + 1;
}
function numberOf(word) {
  const w = word.toLowerCase().trim();
  if (/^\d+$/.test(w))
    return Number(w);
  return NUMBER_WORDS[w] ?? null;
}
var pad2 = (n) => String(n).padStart(2, "0");
function lastDayOf(year, month) {
  return parseCalendarDate(`${String(year)}-${pad2(month)}`)?.last ?? `${String(year)}-${pad2(month)}-28`;
}
function monthsBack(ymd, n) {
  const [y, m, d] = ymd.split("-").map(Number);
  const total = y * 12 + (m - 1) - n;
  const year = Math.floor(total / 12);
  const month = total % 12 + 1;
  const last = lastDayOf(year, month);
  return Number(last.slice(8)) < d ? last : `${String(year).padStart(4, "0")}-${pad2(month)}-${pad2(d)}`;
}
function mondayOf(ymd) {
  const since = daysBetween("1970-01-05", ymd);
  return addDays(ymd, -((since % 7 + 7) % 7));
}
function lastWeekday(today, weekday) {
  const todays = (daysBetween("1970-01-04", today) % 7 + 7) % 7;
  const back = (todays - weekday + 7) % 7;
  return addDays(today, -(back === 0 ? 7 : back));
}
function stretched(said, days) {
  if (days <= 0)
    return said;
  return {
    from: said.from === OPEN_START ? OPEN_START : addDays(said.from, -days),
    to: said.to === OPEN_END ? OPEN_END : addDays(said.to, days)
  };
}
function boundOf(text, found) {
  const m = new RegExp(`\\b(${BOUND_ALT})\\s+(the\\s+)?${escape(found)}(['\u2019]s\\b)?`, "i").exec(text);
  if (m === null)
    return null;
  const word = m[1].toLowerCase().replace(/\s+/g, " ");
  if (throughVerb(word, text.slice(0, m.index)))
    return null;
  const bound = word === "before" || word === "prior to" ? "before" : word === "after" ? "after" : word === "since" ? "since" : "through";
  const next = /^\s+([a-z]+)/i.exec(text.slice(m.index + m[0].length))?.[1];
  const possessive = m[3] !== undefined || /['\u2019]s$/i.test(found);
  const named = m[2] !== undefined && next !== undefined && !PHRASE_STOP.has(next.toLowerCase());
  const date = `${found}${m[3] ?? ""}`;
  return { bound, word, phrase: m[0], event: possessive || named ? { cue: `${word} ${m[2] !== undefined ? "the " : ""}${date}`, date } : null };
}
function dated(text, found, firstDay, lastDay, stretch, today, opts = {}) {
  const cue = opts.cue ?? found;
  const b = boundOf(text, found);
  if (b === null) {
    const day = opts.yearless === true && firstDay === lastDay ? forwardDay(firstDay, text, today) : firstDay;
    return ask(cue, { from: day, to: day === firstDay ? lastDay : day }, stretch, without(text, found));
  }
  const roll = opts.yearless === true && (b.bound === "since" || b.bound === "after") && firstDay > today;
  const asOf = b.word === "as of" || b.word === "as at";
  const moved = opts.yearless === true && asOf ? firstDay > today ? lastCome(firstDay, today) : firstDay : opts.yearless === true && (b.bound === "before" || b.bound === "through") ? nearestYear(firstDay, today) : firstDay;
  const first = roll ? lastCome(firstDay, today) : moved;
  const last = roll || moved !== firstDay ? first : lastDay;
  if (b.event !== null) {
    const said2 = b.bound === "since" ? { from: first, to: today } : b.bound === "after" ? { from: first, to: OPEN_END } : { from: OPEN_START, to: last };
    return ask(b.event.cue, said2, b.bound === "since" ? stretch : 0, without(text, b.event.date));
  }
  const said = b.bound === "since" ? { from: first, to: today } : b.bound === "before" ? { from: OPEN_START, to: addDays(first, -1) } : b.bound === "after" ? { from: addDays(last, 1), to: OPEN_END } : { from: OPEN_START, to: last };
  return ask(`${b.word} ${cue}`, said, b.bound === "since" ? stretch : 0, without(text, b.phrase));
}
function yearFor(month, today) {
  const [y, m] = today.split("-").map(Number);
  return month <= m ? y : y - 1;
}
function nearestYear(day, today) {
  const year = Number(today.slice(0, 4));
  let best = day;
  let gap = Number.POSITIVE_INFINITY;
  for (const y of [year - 1, year, year + 1]) {
    const candidate = `${String(y).padStart(4, "0")}${day.slice(4)}`;
    if (!isDay(candidate))
      continue;
    const away = Math.abs(daysBetween(candidate, today));
    if (away <= gap) {
      best = candidate;
      gap = away;
    }
  }
  return best;
}
function lastCome(day, today) {
  const monthDay2 = day.slice(4);
  for (let y = Number(day.slice(0, 4)) - 1;y >= 1; y--) {
    const back = `${String(y).padStart(4, "0")}${monthDay2}`;
    if (back <= today && isDay(back))
      return back;
  }
  return day;
}
function isQuantity(text, m) {
  if (/^0\d$/.test(m[1]) || /^0\d$/.test(m[2]))
    return false;
  const before = text.slice(0, m.index);
  if (/[$\u00A3\u20AC]$/.test(before))
    return true;
  if (QUANTITY_AFTER.test(text.slice(m.index + m[0].length)))
    return true;
  const over = Number(m[1]);
  const under = Number(m[2]);
  return m[3] === undefined && m[0].includes("/") && over < under && under <= 10 && FRACTION_BEFORE.test(before);
}
function firstShortDate(text) {
  const re = /\b(\d{1,2})[-/](\d{1,2})(?:[-/](\d{4}))?\b/g;
  for (let m = re.exec(text);m !== null; m = re.exec(text)) {
    if (!isQuantity(text, m))
      return m;
  }
  return null;
}
var RANGE_END = new RegExp([
  "\\b(\\d{4})-(\\d{2})-(\\d{2})\\b",
  `\\b(${MONTH_ALT})\\.?\\s+(\\d{1,2})(?:st|nd|rd|th)?\\b(?:,?\\s+(\\d{4})\\b)?`,
  `\\b(\\d{1,2})(?:st|nd|rd|th)?\\s+(?:of\\s+)?(${MONTH_ALT})\\b\\.?(?:,?\\s+(\\d{4})\\b)?`,
  "\\b(\\d{1,2})/(\\d{1,2})(?:/(\\d{4}))?\\b",
  `\\b(\\d{1,2})-(\\d{1,2})\\b(?![-/]\\d)(?!\\s+(?:of\\s+)?(?:${MONTH_ALT})\\b)`,
  "\\b(\\d{1,2})(?:st|nd|rd|th)?\\b",
  "\\b((?:19|20)\\d{2})\\b(?![-/]\\d)",
  `\\b(?:(${PART_ALT})[\\s-]+)?(${MONTH_ALT})\\b\\.?(?:,?\\s+(\\d{4})\\b)?`
].join("|"), "gi");
function rangeEnds(text) {
  const out = [];
  RANGE_END.lastIndex = 0;
  for (let m = RANGE_END.exec(text);m !== null; m = RANGE_END.exec(text)) {
    const at2 = m.index;
    const end = at2 + m[0].length;
    const after = text.slice(end);
    const num = (i) => m?.[i] === undefined ? null : Number(m[i]);
    if (m[1] !== undefined) {
      out.push({ at: at2, end, kind: "day", day: Number(m[3]), month: Number(m[2]), year: Number(m[1]) });
    } else if (m[4] !== undefined || m[8] !== undefined) {
      const name = m[4] ?? m[8];
      if (name.toLowerCase() === "may" && !/\bMay\b/.test(m[0]))
        continue;
      out.push({ at: at2, end, kind: "day", day: Number(m[5] ?? m[7]), month: monthOf(name), year: num(m[4] !== undefined ? 6 : 9) });
    } else if (m[10] !== undefined) {
      const shaped = Object.assign([m[0], m[10], m[11], m[12]], { index: at2, input: text });
      if (isQuantity(text, shaped))
        continue;
      out.push({ at: at2, end, kind: "day", day: Number(m[11]), month: Number(m[10]), year: num(12) });
    } else if (m[13] !== undefined) {
      const shaped = Object.assign([m[0], m[13], m[14], undefined], { index: at2, input: text });
      if (isQuantity(text, shaped))
        continue;
      out.push({ at: at2, end, kind: "day", day: Number(m[14]), month: Number(m[13]), year: null });
    } else if (m[15] !== undefined) {
      if (QUANTITY_AFTER.test(after) || /^:\d/.test(after))
        continue;
      out.push({ at: at2, end, kind: "day", day: Number(m[15]), month: null, year: null });
    } else if (m[16] !== undefined) {
      if (/[$\u00A3\u20AC]$/.test(text.slice(0, at2)))
        continue;
      out.push({ at: at2, end, kind: "year", day: 0, month: null, year: Number(m[16]) });
    } else if (m[18] !== undefined) {
      const name = m[18];
      if (name.toLowerCase() === "may" && !/\bMay\b/.test(m[0]))
        continue;
      const part = m[17] === undefined ? undefined : partOf(m[17]);
      out.push({ at: at2, end, kind: "month", day: 0, month: monthOf(name), year: num(19), ...part === undefined ? {} : { part } });
    }
  }
  return out;
}
var monthDay2 = (month, day) => month * 100 + day;
function rangeAsk(text, today) {
  const ends = rangeEnds(text);
  for (let i = 0;i + 1 < ends.length; i += 1) {
    const a = ends[i];
    let b = ends[i + 1];
    if (a.kind !== "day" || b.kind !== "day") {
      const coarse = coarseRange(text, today, a, b);
      if (coarse !== null)
        return coarse;
      continue;
    }
    if (a.month === null && b.month === null)
      continue;
    const tail = text.slice(b.end);
    if (/^\s+\d{1,2}\b/.test(tail))
      continue;
    if (b.month === null) {
      const year = /^,?\s+(\d{4})\b/.exec(tail);
      if (year !== null)
        b = { ...b, end: b.end + year[0].length, year: Number(year[1]) };
      else if (!/^\s*(?:$|[^\w\s])/.test(tail) && !RANGE_GOES_ON.test(tail))
        continue;
    }
    const gap = text.slice(a.end, b.at);
    const before = text.slice(0, a.at);
    const between = /\bbetween\s+(?:the\s+)?$/i.exec(before);
    let start;
    if (between !== null) {
      if (!BETWEEN_GAP.test(gap))
        continue;
      start = between.index;
    } else {
      const comma = a.year !== null ? ",?" : "";
      if (!new RegExp(`^(?:${comma}\\s+(?:to|through|thru|till|until)\\s+(?:the\\s+)?|\\s*[-\u2013\u2014]\\s*)$`, "i").test(gap))
        continue;
      const from2 = /\bfrom\s+(?:the\s+)?$/i.exec(before);
      const the = /\bthe\s+$/i.exec(before);
      start = from2 !== null ? from2.index : the !== null ? the.index : a.at;
    }
    const m1 = a.month ?? b.month;
    const m2 = b.month ?? m1;
    if (m1 === m2 && b.day < a.day && (a.year === null || b.year === null || a.year === b.year))
      continue;
    let y1;
    let y2;
    if (a.year !== null && b.year !== null) {
      y1 = a.year;
      y2 = b.year;
    } else if (a.year !== null) {
      y1 = a.year;
      y2 = monthDay2(m2, b.day) < monthDay2(m1, a.day) ? y1 + 1 : y1;
    } else if (b.year !== null) {
      y2 = b.year;
      y1 = monthDay2(m1, a.day) > monthDay2(m2, b.day) ? y2 - 1 : y2;
    } else {
      y1 = yearFor(m1, today);
      if (!new RegExp(`\\b(${BOUND_ALT})\\s+$`, "i").test(text.slice(0, start))) {
        const ahead = forwardDay(`${String(y1).padStart(4, "0")}-${pad2(m1)}-${pad2(a.day)}`, text, today);
        y1 = Number(ahead.slice(0, 4));
      }
      y2 = monthDay2(m2, b.day) < monthDay2(m1, a.day) ? y1 + 1 : y1;
    }
    const from = `${String(y1).padStart(4, "0")}-${pad2(m1)}-${pad2(a.day)}`;
    const to = `${String(y2).padStart(4, "0")}-${pad2(m2)}-${pad2(b.day)}`;
    if (parseCalendarDate(from)?.precision !== "day" || parseCalendarDate(to)?.precision !== "day" || to < from)
      continue;
    const yearsWritten = a.year !== null && b.year !== null;
    if (!yearsWritten && y2 > y1 && daysBetween(from, to) > RANGE_ROLL_DAYS)
      continue;
    const found = new RegExp(`\\b(${BOUND_ALT})\\s+$`, "i").exec(text.slice(0, start));
    const bound = found !== null && throughVerb(found[1].toLowerCase(), text.slice(0, found.index)) ? null : found;
    if (bound !== null) {
      const word = bound[1].toLowerCase().replace(/\s+/g, " ");
      if ((word === "since" || word === "after") && a.year === null && b.year === null && from > today) {
        const back = (d) => `${String(Number(d.slice(0, 4)) - 1).padStart(4, "0")}${d.slice(4)}`;
        if (isDay(back(from)) && isDay(back(to)))
          return ask(text.slice(bound.index, b.end), word === "since" ? { from: back(from), to: today } : { from: addDays(back(to), 1), to: OPEN_END }, 0, without(text, text.slice(bound.index, b.end)));
      }
      if ((word === "as of" || word === "as at") && a.year === null && b.year === null && from > today) {
        const back = (d) => `${String(Number(d.slice(0, 4)) - 1).padStart(4, "0")}${d.slice(4)}`;
        if (isDay(back(to)))
          return ask(text.slice(bound.index, b.end), { from: OPEN_START, to: back(to) }, 0, without(text, text.slice(bound.index, b.end)));
      }
      const said = word === "before" || word === "prior to" ? { from: OPEN_START, to: addDays(from, -1) } : word === "after" ? { from: addDays(to, 1), to: OPEN_END } : word === "since" ? { from, to: today } : { from: OPEN_START, to };
      const phrase2 = text.slice(bound.index, b.end);
      return ask(phrase2, said, 0, without(text, phrase2));
    }
    const phrase = text.slice(start, b.end);
    return ask(phrase, { from, to }, 0, without(text, phrase));
  }
  return null;
}
var BETWEEN_GAP = /^\s*,?\s+and\s+(?:the\s+)?$/i;
function coarseRange(text, today, a, b) {
  const gap = text.slice(a.end, b.at);
  const before = text.slice(0, a.at);
  const between = /\bbetween\s+(?:the\s+)?$/i.exec(before);
  const fromWord = /\bfrom\s+(?:the\s+)?$/i.exec(before);
  let start;
  if (between !== null) {
    if (!BETWEEN_GAP.test(gap))
      return null;
    start = between.index;
  } else if (fromWord !== null) {
    if (!/^(?:\s+(?:to|through|thru|till|until)\s+(?:the\s+)?|\s*[-\u2013\u2014]\s*)$/i.test(gap))
      return null;
    start = fromWord.index;
  } else if (/^\s+(?:through|thru)\s+$/i.test(gap) && a.kind === "month" && b.kind === "month") {
    start = a.at;
  } else {
    return null;
  }
  if (/^['\u2019]s\b/i.test(text.slice(b.end)))
    return null;
  let from;
  let to;
  if (a.kind === "year" || b.kind === "year") {
    if (a.kind !== "year" || b.kind !== "year" || a.year === null || b.year === null)
      return null;
    if (b.year > Number(today.slice(0, 4)) + YEAR_RANGE_AHEAD)
      return null;
    if (COUNTING_BEFORE.test(text.slice(0, start)))
      return null;
    const tail = text.slice(b.end);
    if (!/^\s*(?:$|[^\w\s])/.test(tail) && !RANGE_GOES_ON.test(tail))
      return null;
    from = `${String(a.year)}-01-01`;
    to = `${String(b.year)}-12-31`;
  } else {
    if (a.month === null || b.month === null)
      return null;
    const m1 = a.month;
    const m2 = b.month;
    const d1 = a.kind === "day" ? a.day : Number(partDays(2000, m1, a.part).from.slice(8));
    const d2 = b.kind === "day" ? b.day : b.part === undefined ? 31 : Number(partDays(2000, m2, b.part).to.slice(8));
    const k1 = monthDay2(m1, d1);
    const k2 = monthDay2(m2, d2);
    let y1;
    let y2;
    if (a.year !== null && b.year !== null) {
      y1 = a.year;
      y2 = b.year;
    } else if (a.year !== null) {
      y1 = a.year;
      y2 = k2 < k1 ? y1 + 1 : y1;
    } else if (b.year !== null) {
      y2 = b.year;
      y1 = k1 > k2 ? y2 - 1 : y2;
    } else {
      y1 = forwardMonthYear(m1, text, today);
      y2 = k2 < k1 ? y1 + 1 : y1;
      if (y2 > y1 && m1 <= Number(today.slice(5, 7)) && RANGE_PAST.test(text)) {
        y1 -= 1;
        y2 -= 1;
      }
    }
    from = `${String(y1).padStart(4, "0")}-${pad2(m1)}-${pad2(d1)}`;
    to = b.kind === "day" ? `${String(y2).padStart(4, "0")}-${pad2(m2)}-${pad2(b.day)}` : partDays(y2, m2, b.part).to;
    if (parseCalendarDate(from)?.precision !== "day" || parseCalendarDate(to)?.precision !== "day")
      return null;
  }
  if (to < from)
    return null;
  const phrase = text.slice(start, b.end);
  return ask(phrase, { from, to }, 0, without(text, phrase));
}
var YEAR_RANGE_AHEAD = 5;
var COUNTING_BEFORE = /\b(?:rent|price|prices|cost|costs|budget|salary|pay|income)\s+$/i;
var RANGE_GOES_ON = new RegExp("^\\s+(?:" + [
  "at",
  "with",
  "in",
  "on",
  "for",
  "to",
  "from",
  "of",
  "about",
  "near",
  "by",
  "around",
  "over",
  "across",
  "before",
  "after",
  "and",
  "or",
  "but",
  "so",
  "then",
  "when",
  "while",
  "during",
  "because",
  "if",
  "whether",
  "we",
  "i",
  "you",
  "they",
  "he",
  "she",
  "it",
  "us",
  "me",
  "them",
  "the",
  "a",
  "an",
  "my",
  "our",
  "your",
  "their",
  "his",
  "her",
  "its",
  "this",
  "that",
  "did",
  "do",
  "does",
  "was",
  "were",
  "is",
  "are",
  "will",
  "would",
  "should",
  "could",
  "can",
  "have",
  "had",
  "has",
  "what",
  "who",
  "where",
  "how",
  "which",
  "why"
].join("|") + ")\\b", "i");
var RANGE_ROLL_DAYS = 62;
function without(text, found) {
  const at2 = text.toLowerCase().indexOf(found.toLowerCase());
  if (at2 < 0)
    return text;
  let start = at2;
  const before = text.slice(0, at2);
  const prep = /\b(?:on|in|from|since|around|during|at|of|over|for|between)\s+$/i.exec(before);
  if (prep !== null)
    start = at2 - prep[0].length;
  return `${text.slice(0, start)} ${text.slice(at2 + found.length)}`.replace(/\s+/g, " ").trim();
}
function ask(cue, said, stretch, rest, extra = {}) {
  return {
    cue,
    said,
    window: said === null ? null : stretched(said, stretch),
    stretch,
    clock: extra.clock ?? null,
    anchor: extra.anchor ?? null,
    rest: rest.replace(SOFT_WORDS_ALL, " ").replace(/\s+/g, " ").trim(),
    ...extra.soft === true ? { soft: true } : {},
    ...extra.bareClock === true ? { bareClock: true } : {},
    ...extra.guessed === true ? { guessed: true } : {}
  };
}
function readTimeAsk(text, clock) {
  const first = readOne(text, clock);
  if (first === null)
    return null;
  const today = localDate(clock.now, clock.zone);
  let read = listOf(text, first, clock) ?? first;
  const coarse = COARSE_NAMED.test(read.cue);
  if (read.said !== null && read.anchor === null && read.soft !== true && read.clock === null && read.said.from !== OPEN_START && read.said.to !== OPEN_END && (read.said.from <= today || coarse)) {
    const lead = text.slice(0, text.toLowerCase().indexOf(read.cue.toLowerCase()));
    const bound = boundOf(text, read.cue);
    if (bound !== null) {
      const counted = /\b(?:day|night|morning|evening|week|weekend|month|year)s?\s+(?:before|after|prior\s+to)\s+(?:the\s+)?$/i.test(lead);
      const ahead2 = read.said.from > today;
      if (!counted && !(ahead2 && bound.bound === "since") && (ahead2 || !(bound.bound === "after" && read.said.to >= today)))
        read = dated(text, read.cue, read.said.from, read.said.to, read.stretch, today);
    } else if (/\bago$/i.test(read.cue) && /\bsince\b[^,.;?!]*$/i.test(lead)) {
      read = ask(`since ${read.cue}`, { from: read.said.from, to: today }, read.stretch, read.rest);
    }
  }
  const ahead = read.said !== null && read.said.to !== OPEN_END && read.said.to > localDate(clock.now, clock.zone);
  if (read.said !== null && read.anchor === null && !ahead && INTERVAL_ASK.test(text))
    return { ...read, soft: true };
  return read;
}
var COARSE_NAMED = new RegExp(`^(?:(?:last|this|next)\\s+(?:year|month|${MONTH_ALT})|(?:${MONTH_ALT})\\b\\.?,?\\s+(?:of\\s+)?(?:last|this|next)\\s+year)$`, "i");
var INTERVAL_ASK = /\bhow\s+(?:long|much\s+time|many\s+(?:days|weeks|months|years|hours|minutes))\b[^?]*?\b(?:after|before|between|since|until|till|passed|elapsed|went\s+by|later|earlier)\b|\b(?:days|weeks|months|years|time)\s+(?:passed|elapsed|went\s+by)\b/i;
function listOf(text, first, clock) {
  if (!listable(first))
    return null;
  const at2 = text.toLowerCase().indexOf(first.cue.toLowerCase());
  if (at2 < 0)
    return null;
  const prep = /^(in|during|over|throughout)\s+/i.exec(first.cue)?.[1];
  let end = at2 + first.cue.length;
  let said = first.said;
  let item = said;
  let stretch = first.stretch;
  let joined = 0;
  let rolled = false;
  let prevCue = first.cue;
  for (let i = 0;i < LIST_MAX; i += 1) {
    const join = LIST_JOIN.exec(text.slice(end));
    if (join === null)
      break;
    const tail = text.slice(end + join[0].length);
    if (tail.trim().length === 0)
      break;
    const starts = (probe, t) => t !== null && probe.toLowerCase().startsWith(t.cue.toLowerCase());
    let next = readOne(tail, clock, text);
    let extra = 0;
    if (!starts(tail, next)) {
      if (prep === undefined)
        break;
      const probe = `${prep} ${tail}`;
      next = readOne(probe, clock, text);
      if (!starts(probe, next))
        break;
      extra = prep.length + 1;
    }
    if (!listable(next))
      break;
    if (!listedDates(prevCue, next.cue))
      break;
    let w = next.said;
    if (/\b\d{4}\b/.test(next.cue) || /\b(?:last|this|next|past|coming)\b/i.test(next.cue)) {
      const years = (cue) => /\byear\b/i.test(cue) || /^(?:(?:back\s+in|in|during|throughout|the\s+year)\s+)?(?:19|20)\d{2}$/i.test(cue.trim());
      if (w.from < item.from && !(years(next.cue) && years(prevCue)))
        break;
    } else {
      const placed = onOrAfter(w, item.from);
      if (placed === null)
        break;
      if (placed.from.slice(0, 4) > item.from.slice(0, 4) && daysBetween(item.from, placed.to) > RANGE_ROLL_DAYS)
        break;
      if (placed.from.slice(0, 4) > item.from.slice(0, 4))
        rolled = true;
      w = placed;
    }
    said = { from: w.from < said.from ? w.from : said.from, to: w.to > said.to ? w.to : said.to };
    item = w;
    stretch = Math.max(stretch, next.stretch);
    end += join[0].length + next.cue.length - extra;
    prevCue = next.cue;
    joined += 1;
  }
  if (joined === 0)
    return null;
  const phrase = text.slice(at2, end);
  const today = localDate(clock.now, clock.zone);
  if (rolled && said.to > today && said.to !== OPEN_END && !/\b\d{4}\b/.test(phrase) && RANGE_PAST.test(text)) {
    const back = (d) => `${String(Number(d.slice(0, 4)) - 1).padStart(4, "0")}${d.slice(4)}`;
    if (isDay(back(said.from)) && isDay(back(said.to)))
      said = { from: back(said.from), to: back(said.to) };
  }
  return ask(phrase, said, stretch, without(text, phrase));
}
var BARE_PAIR = /^(\d{1,2})[-/](\d{1,2})$/;
function plainlyDate(cue) {
  const m = BARE_PAIR.exec(cue.trim());
  if (m === null)
    return true;
  return /^0\d$/.test(m[1]) || /^0\d$/.test(m[2]) || Number(m[2]) > 12;
}
function listedDates(a, b) {
  if (plainlyDate(a) && plainlyDate(b))
    return true;
  const ma = BARE_PAIR.exec(a.trim());
  const mb = BARE_PAIR.exec(b.trim());
  if (ma === null || mb === null)
    return false;
  return plainlyDate(a) || plainlyDate(b) || Number(ma[1]) === Number(mb[1]);
}
var LIST_MAX = 6;
var LIST_JOIN = /^\s*(?:,\s*(?:(?:and|or|&)\s+)?|\s+(?:and|or|&)\s+)(?:(?:on|in|for|from|during|over)\s+)?(?:the\s+)?/i;
function listable(t) {
  return t !== null && t.said !== null && t.anchor === null && t.soft !== true && t.clock === null && t.said.from !== OPEN_START && t.said.to !== OPEN_END;
}
function onOrAfter(w, from) {
  const shift = (d, years2) => `${String(Number(d.slice(0, 4)) + years2).padStart(4, "0")}${d.slice(4)}`;
  let years = Number(from.slice(0, 4)) - Number(w.from.slice(0, 4));
  if (shift(w.from, years) < from)
    years += 1;
  const moved = { from: shift(w.from, years), to: shift(w.to, years) };
  return isDay(moved.from) && isDay(moved.to) ? moved : null;
}
var NOT_POSSESSIVE = "(?!['\u2019]s\\b)";
var NOT_OF_SOMETHING = "(?<!\\b(?:the|my|his|her|their|our|your|its|a|that|whose|final|first)\\s)";
function yearDays(year) {
  const y = String(year).padStart(4, "0");
  return { from: `${y}-01-01`, to: `${y}-12-31` };
}
function yearAsked(year, text, today) {
  const whole = yearDays(year);
  return year === Number(today.slice(0, 4)) && RANGE_PAST.test(text) ? { from: whole.from, to: today } : whole;
}
var YEAR_FIRST = 1900;
var BARE_YEAR_FIRST = 1990;
var YEAR_LEAD = /\b(?:back\s+in|in|during|throughout|the\s+year)\s+(?:the\s+year\s+)?$/i;
var YEAR_LEAD_BOUND = /\b(?:prior to|up until|as of|as at|through|thru|before|after|since|until|till|by)\s+(?:the\s+)?$/i;
function relativeMonth(text, today) {
  const [ty, tm] = today.split("-").map(Number);
  const ofYear = new RegExp(`\\b(${MONTH_ALT})\\b\\.?,?\\s+(?:of\\s+)?(last|this|next)\\s+year\\b${NOT_POSSESSIVE}`, "i").exec(text);
  const lead = new RegExp(`${NOT_OF_SOMETHING}\\b(last|this|next)\\s+(${MONTH_ALT})\\b(?!\\.?\\s+\\d{1,2}(?:st|nd|rd|th)?\\b)${NOT_POSSESSIVE}`, "i").exec(text);
  const m = ofYear !== null && (lead === null || ofYear.index <= lead.index) ? ofYear : lead;
  if (m === null)
    return null;
  const name = m === ofYear ? m[1] : m[2];
  const word = (m === ofYear ? m[2] : m[1]).toLowerCase();
  const month = monthOf(name);
  if (month === null || name.toLowerCase() === "may" && !/\bMay\b/.test(m[0]))
    return null;
  const year = m === ofYear ? word === "last" ? ty - 1 : word === "next" ? ty + 1 : ty : word === "last" ? month < tm ? ty : ty - 1 : word === "next" ? month > tm ? ty : ty + 1 : ty;
  const days = partDays(year, month, undefined);
  return ask(m[0], days, days.from > today ? 0 : FUZZY_STRETCH_DAYS, without(text, m[0]));
}
function yearAsk(text, today, whole = text) {
  const ty = Number(today.slice(0, 4));
  const pastYears = new RegExp(`\\b(?:the\\s+)?(?:past|last)\\s+(${NUMBER_ALT})(?:\\s+of)?\\s+years\\b`, "i").exec(text);
  if (pastYears !== null) {
    const n = Math.max(1, numberOf(pastYears[1]) ?? 2);
    return ask(pastYears[0], { from: monthsBack(today, 12 * n), to: today }, 0, without(text, pastYears[0]));
  }
  const pastYear = /\b(?:(?:in|over|within|during|for)\s+)?the\s+(?:past|last)\s+year\b(?!\s+of\b)(?!['\u2019]s\b)|\bpast\s+year\b(?!\s+of\b)(?!['\u2019]s\b)/i.exec(text);
  if (pastYear !== null)
    return ask(pastYear[0], { from: monthsBack(today, 12), to: today }, 0, without(text, pastYear[0]));
  const comingYear = /\b(?:in|over|within|during|for)\s+the\s+(?:next|coming)\s+year\b(?!\s+of\b)|\bthe\s+(?:next|coming)\s+year\b(?!\s+of\b)/i.exec(text);
  if (comingYear !== null)
    return ask(comingYear[0], { from: today, to: monthsBack(today, -12) }, 0, without(text, comingYear[0]));
  const earlier = /\b(?:earlier|so far)\s+this\s+year\b|\bthis\s+year\s+so\s+far\b/i.exec(text);
  if (earlier !== null)
    return ask(earlier[0], { from: yearDays(ty).from, to: today }, 0, without(text, earlier[0]));
  const later = /\blater\s+this\s+year\b|\bthe\s+rest\s+of\s+(?:this|the)\s+year\b/i.exec(text);
  if (later !== null)
    return ask(later[0], { from: today, to: yearDays(ty).to }, 0, without(text, later[0]));
  const named = [
    { m: new RegExp(`${NOT_OF_SOMETHING}\\blast year\\b${NOT_POSSESSIVE}`, "i").exec(text), cue: "last year", days: () => yearDays(ty - 1) },
    { m: new RegExp(`\\bthis year\\b${NOT_POSSESSIVE}`, "i").exec(text), cue: "this year", days: () => yearAsked(ty, whole, today) },
    { m: new RegExp(`${NOT_OF_SOMETHING}\\bnext year\\b${NOT_POSSESSIVE}`, "i").exec(text), cue: "next year", days: () => yearDays(ty + 1) }
  ].filter((n) => n.m !== null).sort((a, b) => a.m.index - b.m.index)[0];
  if (named !== undefined)
    return ask(named.cue, named.days(), 0, without(text, named.cue));
  const re = /\b((?:19|20)\d{2})\b(?![-/:.,]\d)/g;
  for (let m = re.exec(text);m !== null; m = re.exec(text)) {
    const y = Number(m[1]);
    if (y > ty + YEAR_RANGE_AHEAD)
      continue;
    const before = text.slice(0, m.index);
    const after = text.slice(m.index + m[0].length);
    if (/[$\u00A3\u20AC#\d.,/:_-]$/.test(before) || QUANTITY_AFTER.test(after))
      continue;
    if (/^['\u2019]s\b/i.test(after))
      continue;
    const onward = /^\s+(?:on|onwards?)\b(?!\s+(?:the|a|an|my|our|your|his|her|their)\b)/i.exec(after);
    const fromWord = /\bfrom\s+$/i.exec(before);
    if (fromWord !== null && onward !== null && y >= YEAR_FIRST) {
      const found2 = text.slice(fromWord.index, m.index + m[0].length + onward[0].length);
      const from = yearDays(y).from;
      if (from <= today)
        return ask(found2.replace(/\s+/g, " "), { from, to: today }, 0, without(text, found2));
    }
    if (!/^\s*(?:$|[^\w\s])/.test(after) && !RANGE_GOES_ON.test(after))
      continue;
    if (/^\W*$/.test(before) && /^\W*$/.test(after)) {
      if (y < BARE_YEAR_FIRST)
        continue;
      return ask(m[0], yearAsked(y, whole, today), 0, "", { guessed: true });
    }
    if (y < YEAR_FIRST)
      continue;
    if (/^\s*(?:(?:to|through|thru|till|until)\s+|[-\u2013\u2014]\s*)[$\u00A3\u20AC]?\d/i.test(after))
      continue;
    const bound = YEAR_LEAD_BOUND.exec(before);
    if (bound !== null) {
      const word = bound[0].trim().toLowerCase().replace(/\s+the$/, "");
      if (throughVerb(word, before.slice(0, bound.index)))
        continue;
      if (word === "by" && FRACTION_BEFORE.test(before))
        continue;
      if (COUNTING_BEFORE.test(before.slice(0, bound.index)))
        continue;
      const days = yearDays(y);
      return dated(text, m[0], days.from, days.to, 0, today);
    }
    const lead = YEAR_LEAD.exec(before);
    if (lead === null)
      continue;
    const found = `${lead[0]}${m[0]}`;
    return ask(found.replace(/\s+/g, " "), yearAsked(y, whole, today), 0, without(text, found), { guessed: true });
  }
  return null;
}
var CLAUSE_FILLER = new Set(["and", "so", "then", "but", "well", "ok", "okay", "hey", "also", "now", "oh", "um", "please"]);
var ASKING_CLAUSE = /\b(?:what|whats|when|where|who|whom|whose|why|how|which)\b|^\s*(?:(?:and|so|then|but|ok|okay|now|please)\s+)*(?:did|do|does|is|are|am|was|were|can|could|will|would|should|have|has|had|tell|show|list|remind|give|find|name|recall|summari[sz]e|describe)\b/i;
function inLeadIn(text, cue) {
  const at2 = text.toLowerCase().indexOf(cue.toLowerCase());
  if (at2 < 0)
    return false;
  const edge = /[,;:.!?]+(?:\s+|$)|\s+[-\u2013\u2014]\s+/g;
  let start = 0;
  let end = text.length;
  for (let m = edge.exec(text);m !== null; m = edge.exec(text)) {
    if (m.index + m[0].length <= at2)
      start = m.index + m[0].length;
    else if (m.index >= at2 + cue.length) {
      end = m.index;
      break;
    }
  }
  const later = text.slice(end).replace(/^[,;:.!?\s\u2013\u2014-]+/, "");
  if (later.length === 0 || !later.split(/[,;:.!?]+\s+|\s+[-\u2013\u2014]\s+/).some((c) => ASKING_CLAUSE.test(c.replace(/['\u2019]/g, ""))))
    return false;
  const own = text.slice(start, end);
  if (ASKING_CLAUSE.test(own.replace(/['\u2019]/g, "")))
    return false;
  const others = `${own.slice(0, at2 - start)} ${own.slice(at2 - start + cue.length)}`.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 0 && !CLAUSE_FILLER.has(w));
  return others.length > 0;
}
function readOne(text, clock, whole = text) {
  const today = localDate(clock.now, clock.zone);
  const lower = text.toLowerCase().replace(/[\u2019]/g, "'");
  const event = /\b(around|during|at the time of)\s+((?:the|our|that|my)\s+(?!\d)[^?.!,;:]+)/i.exec(text);
  if (event !== null) {
    const words2 = (event[2] ?? "").trim().split(/\s+/);
    const whole2 = [];
    for (const w of words2) {
      if (PHRASE_STOP.has(w.toLowerCase()))
        break;
      whole2.push(w);
    }
    const kept = whole2.slice(0, 6);
    const phrase = kept.join(" ").replace(/^(the|a|an|our|my|that|this)\s+/i, "").replace(TALK_ABOUT, "").trim();
    if (phrase.length >= 2 && !NOT_EVENTS.has(phrase.toLowerCase()) && !noTopic(phrase) && monthOf(phrase) === null && !/^(today|yesterday|last|this|next|early|mid|late)\b/i.test(phrase)) {
      if (whole2.some((w) => /\d/.test(w))) {
        const lead = event[1];
        const stripped = `${text.slice(0, event.index)}${text.slice(event.index + lead.length)}`;
        const stated = readOne(stripped, clock);
        const at2 = stated === null ? -1 : stripped.toLowerCase().indexOf(stated.cue.toLowerCase(), event.index);
        const own = stated !== null && at2 >= event.index && at2 < event.index + event[0].length - lead.length && (/^(?:on|from|by)\b/i.test(stated.cue) || /\b(?:on|from|by)\s+(?:the\s+)?$/i.test(stripped.slice(event.index, at2)) || /^\s*(?:[?.!,;:]|$)/.test(stripped.slice(at2 + stated.cue.length)));
        if (own && stated !== null && stated.anchor === null && stated.said !== null && stated.clock === null && stated.bareClock !== true)
          return stated;
      }
      const said = `${event[1]} ${kept.join(" ")}`;
      const talk = /^(?:the|a|an|our|my|that|this)\s+/i.test(kept.join(" ")) && TALK_ABOUT.test(kept.join(" ").replace(/^(?:the|a|an|our|my|that|this)\s+/i, ""));
      const rest = talk ? without(text, said.trim().slice(0, said.trim().length - phrase.length).trim()) : without(text, said.trim());
      return ask(said.trim(), null, FUZZY_STRETCH_DAYS, rest, { anchor: { kind: "event", phrase } });
    }
  }
  const plain = ` ${lower.replace(/'/g, "").replace(/[^a-z0-9]+/g, " ").trim()} `;
  const session = SESSION_PHRASES.find((p) => plain.includes(` ${p} `));
  if (session !== undefined) {
    return ask(session, null, 0, removeWords(text, session), { anchor: { kind: "session" } });
  }
  const range = rangeAsk(text, today);
  if (range !== null)
    return range;
  const iso = /\b(\d{4})-(\d{2})(?:-(\d{2}))?\b/.exec(text);
  if (iso !== null) {
    const found = iso[0];
    const parsed = parseCalendarDate(found);
    if (parsed !== null) {
      return dated(text, found, parsed.first, parsed.last, parsed.precision === "day" ? 0 : FUZZY_STRETCH_DAYS, today);
    }
  }
  const short = firstShortDate(text);
  if (short !== null) {
    const m = Number(short[1]);
    const d = Number(short[2]);
    const y = short[3] !== undefined ? Number(short[3]) : m >= 1 && m <= 12 ? yearFor(m, today) : 0;
    const day = m >= 1 && m <= 12 ? `${String(y).padStart(4, "0")}-${pad2(m)}-${pad2(d)}` : null;
    if (day !== null && parseCalendarDate(day)?.precision === "day") {
      return dated(text, short[0], day, day, 0, today, { yearless: short[3] === undefined });
    }
  }
  const named = new RegExp(`\\b(${MONTH_ALT})\\.?\\s+(\\d{1,2})(?:st|nd|rd|th)?\\b(?:,?\\s+(\\d{4})\\b)?|\\b(\\d{1,2})(?:st|nd|rd|th)?\\s+(?:of\\s+)?(${MONTH_ALT})\\b(?:,?\\s+(\\d{4})\\b)?`, "i").exec(text);
  if (named !== null) {
    const month = monthOf(named[1] ?? named[5]);
    const d = Number(named[2] ?? named[4]);
    const year2 = named[3] ?? named[6];
    if (month !== null) {
      const day = `${String(year2 !== undefined ? Number(year2) : yearFor(month, today)).padStart(4, "0")}-${pad2(month)}-${pad2(d)}`;
      if (parseCalendarDate(day)?.precision === "day") {
        return dated(text, named[0], day, day, 0, today, { yearless: year2 === undefined });
      }
    }
  }
  const [ty, tm] = today.split("-").map(Number);
  const pastMonths = new RegExp(`\\b(?:the\\s+)?(?:past|last)\\s+(${NUMBER_ALT})(?:\\s+of)?\\s+months?\\b`, "i").exec(text);
  if (pastMonths !== null) {
    const n = Math.max(1, numberOf(pastMonths[1]) ?? 3);
    return ask(pastMonths[0], { from: monthsBack(today, n), to: today }, 0, without(text, pastMonths[0]));
  }
  const pastMonth = /\b(?:in|over|within|during|for)\s+the\s+(?:past|last)\s+month\b(?!\s+of\b)|\b(?:the\s+)?past\s+month\b(?!\s+of\b)/i.exec(text);
  if (pastMonth !== null) {
    return ask(pastMonth[0], { from: monthsBack(today, 1), to: today }, 0, without(text, pastMonth[0]));
  }
  if (/\blast month\b/i.test(text)) {
    const y = tm === 1 ? ty - 1 : ty;
    const m = tm === 1 ? 12 : tm - 1;
    return ask("last month", { from: `${String(y)}-${pad2(m)}-01`, to: lastDayOf(y, m) }, FUZZY_STRETCH_DAYS, without(text, "last month"));
  }
  if (/\bthis month\b/i.test(text)) {
    return ask("this month", { from: `${String(ty)}-${pad2(tm)}-01`, to: today }, FUZZY_STRETCH_DAYS, without(text, "this month"));
  }
  const comingMonth = /\b(?:in|over|within|during|for)\s+the\s+(?:next|coming)\s+month\b(?!\s+of\b)|\bthe\s+(?:next|coming)\s+month\b(?!\s+of\b)/i.exec(text);
  if (comingMonth !== null) {
    return ask(comingMonth[0], { from: today, to: monthsBack(today, -1) }, 0, without(text, comingMonth[0]));
  }
  if (/(?<!\bthe\s)\bnext month\b/i.test(text)) {
    const y = tm === 12 ? ty + 1 : ty;
    const m = tm === 12 ? 1 : tm + 1;
    return ask("next month", { from: `${String(y)}-${pad2(m)}-01`, to: lastDayOf(y, m) }, 0, without(text, "next month"));
  }
  const rel = relativeMonth(text, today);
  if (rel !== null && !inLeadIn(text, rel.cue))
    return rel;
  const monthBound = new RegExp(`\\b(${BOUND_ALT})\\s+(?:(${PART_ALT})[\\s-]+)?(${MONTH_ALT})\\b\\.?(?:,?\\s+(\\d{4})\\b)?(?!['\u2019]s\\b)`, "i").exec(text);
  if (monthBound !== null) {
    const word = monthBound[1].toLowerCase().replace(/\s+/g, " ");
    const name = monthBound[3];
    const month = monthOf(name);
    const mayOk = name.toLowerCase() !== "may" || /\bMay\b/.test(monthBound[0]);
    const bare = monthBound[2] === undefined && monthBound[4] === undefined;
    const agent = bare && word === "by" && PASSIVE_BEFORE.test(text.slice(0, monthBound.index));
    const named2 = agent || bare && !MONTH_ENDS.test(text.slice(monthBound.index + monthBound[0].length));
    if (month !== null && mayOk && !named2 && !throughVerb(word, text.slice(0, monthBound.index))) {
      const part2 = monthBound[2] === undefined ? undefined : partOf(monthBound[2]);
      const yearText = monthBound[4];
      const begun = word === "since" || word === "after" || word === "as of" || word === "as at" || word === "before" || word === "prior to";
      const pick = () => {
        if (yearText !== undefined)
          return Number(yearText);
        if (begun || pastAsk(text))
          return yearFor(month, today);
        return Number(nearestYear(partDays(ty, month, part2).to, today).slice(0, 4));
      };
      const days = partDays(pick(), month, part2);
      const said = word === "since" ? { from: days.from, to: today } : word === "before" || word === "prior to" ? { from: OPEN_START, to: addDays(days.from, -1) } : word === "after" ? { from: addDays(days.to, 1), to: OPEN_END } : { from: OPEN_START, to: days.to };
      if (said.from <= said.to) {
        const phrase = monthBound[0].trim();
        return ask(phrase, said, word === "since" ? FUZZY_STRETCH_DAYS : 0, without(text, phrase));
      }
    }
  }
  const part = new RegExp(`\\b(${PART_ALT})[\\s-]+(${MONTH_ALT})\\b`, "i").exec(text);
  if (part !== null) {
    const month = monthOf(part[2]);
    if (month !== null) {
      const said = partDays(forwardMonthYear(month, text, today), month, partOf(part[1]));
      return ask(part[0], said, FUZZY_STRETCH_DAYS, without(text, part[0]));
    }
  }
  const inMonth = new RegExp(`\\b(in|during|since|through|throughout|over)\\s+(${MONTH_ALT})\\b(?:\\s+(\\d{4}))?|\\b(${MONTH_ALT})\\s+(\\d{4})\\b`, "i").exec(text);
  if (inMonth !== null) {
    const name = inMonth[2] ?? inMonth[4];
    const month = monthOf(name);
    const mayOk = name.toLowerCase() !== "may" || /\bMay\b/.test(inMonth[0]);
    if (month !== null && mayOk) {
      const yearText = inMonth[3] ?? inMonth[5];
      const isSince = (inMonth[1] ?? "").toLowerCase() === "since";
      const y = yearText !== undefined ? Number(yearText) : isSince ? yearFor(month, today) : forwardMonthYear(month, text, today);
      const first = `${String(y)}-${pad2(month)}-01`;
      const found = inMonth[1] !== undefined ? inMonth[0].slice(inMonth[1].length).trim() : inMonth[0];
      return ask(inMonth[0].trim(), isSince ? { from: first, to: today } : { from: first, to: lastDayOf(y, month) }, FUZZY_STRETCH_DAYS, without(text, found));
    }
  }
  if (/\blast week\b/i.test(text)) {
    const monday = addDays(mondayOf(today), -7);
    return ask("last week", { from: monday, to: addDays(monday, 6) }, FUZZY_STRETCH_DAYS, without(text, "last week"));
  }
  if (/\bthis week\b/i.test(text)) {
    return ask("this week", { from: mondayOf(today), to: today }, FUZZY_STRETCH_DAYS, without(text, "this week"));
  }
  const comingWeek = /\b(?:(?:this|the)\s+coming\s+week|the\s+week\s+ahead|the\s+next\s+(?:week|7 days|seven days))\b/i.exec(text);
  if (comingWeek !== null) {
    return ask(comingWeek[0], { from: today, to: addDays(today, 7) }, 0, without(text, comingWeek[0]));
  }
  if (/(?<!\bthe\s)\bnext week\b/i.test(text)) {
    const monday = addDays(mondayOf(today), 7);
    return ask("next week", { from: monday, to: addDays(monday, 6) }, 0, without(text, "next week"));
  }
  if (/\bthis weekend\b/i.test(text)) {
    const saturday = addDays(mondayOf(today), 5);
    return ask("this weekend", { from: saturday, to: addDays(saturday, 1) }, 0, without(text, "this weekend"));
  }
  const pastWeek = /\b(the\s+)?(past|last)\s+(7 days|seven days|week)\b/i.exec(text);
  if (pastWeek !== null) {
    return ask(pastWeek[0], { from: addDays(today, -6), to: today }, 0, without(text, pastWeek[0]));
  }
  const weeksAgo = new RegExp(`\\b${RANGE_FROM}(${NUMBER_ALT})\\s+weeks?\\s+ago\\b`, "i").exec(text);
  if (weeksAgo !== null) {
    const n = numberOf(weeksAgo[2]) ?? 1;
    const near = weeksAgo[1] === undefined ? n : Math.min(n, numberOf(weeksAgo[1]) ?? n);
    const far = weeksAgo[1] === undefined ? n : Math.max(n, numberOf(weeksAgo[1]) ?? n);
    const monday = addDays(mondayOf(today), -7 * far);
    return ask(weeksAgo[0], { from: monday, to: addDays(mondayOf(today), -7 * near + 6) }, FUZZY_STRETCH_DAYS, without(text, weeksAgo[0]));
  }
  const fewWeeks = /\b(the\s+)?(past|last)\s+(few|couple of|two|three)\s+weeks\b/i.exec(text);
  if (fewWeeks !== null) {
    const n = numberOf(fewWeeks[3]) ?? 3;
    return ask(fewWeeks[0], { from: addDays(today, -7 * n + 1), to: today }, 0, without(text, fewWeeks[0]));
  }
  const weekday = new RegExp(`(?<!\\bthe\\s)\\b(?:last|this past)\\s+(${WEEKDAY_NAMES.join("|")})\\b(?:['\u2019]s\\b)?`, "i").exec(text);
  if (weekday !== null) {
    const day = lastWeekday(today, WEEKDAY_NAMES.indexOf(weekday[1].toLowerCase()));
    return dated(text, weekday[0], day, day, 0, today, { cue: weekday[0].replace(/['\u2019]s$/i, "") });
  }
  const dayBefore = /\bthe day before yesterday\b/i.exec(text);
  if (dayBefore !== null) {
    const day = addDays(today, -2);
    return ask(dayBefore[0], { from: day, to: day }, 0, without(text, dayBefore[0]));
  }
  const daysAgo = new RegExp(`\\b${RANGE_FROM}(${NUMBER_ALT})\\s+days?\\s+ago\\b`, "i").exec(text);
  if (daysAgo !== null) {
    const word = daysAgo[2].toLowerCase();
    if (word === "few" || word === "a few" || word === "couple" || word === "a couple" || word === "a couple of") {
      return ask(daysAgo[0], { from: addDays(today, -5), to: addDays(today, -2) }, NEAR_STRETCH_DAYS, without(text, daysAgo[0]));
    }
    const n = numberOf(word) ?? 1;
    const near = daysAgo[1] === undefined ? n : Math.min(n, numberOf(daysAgo[1]) ?? n);
    const far = daysAgo[1] === undefined ? n : Math.max(n, numberOf(daysAgo[1]) ?? n);
    return ask(daysAgo[0], { from: addDays(today, -far), to: addDays(today, -near) }, NEAR_STRETCH_DAYS, without(text, daysAgo[0]));
  }
  if (/\bthe other day\b/i.test(text)) {
    return ask("the other day", { from: addDays(today, -5), to: addDays(today, -2) }, NEAR_STRETCH_DAYS, without(text, "the other day"));
  }
  const pastDays = new RegExp(`\\b(the\\s+)?(past|last)\\s+(${NUMBER_ALT})\\s+days\\b`, "i").exec(text);
  if (pastDays !== null) {
    const n = Math.max(1, numberOf(pastDays[3]) ?? 3);
    return ask(pastDays[0], { from: addDays(today, -(n - 1)), to: today }, 0, without(text, pastDays[0]));
  }
  const nextDays = new RegExp(`\\b(the\\s+)?(next|coming)\\s+(${NUMBER_ALT})\\s+days\\b`, "i").exec(text);
  if (nextDays !== null) {
    const n = Math.max(1, numberOf(nextDays[3]) ?? 3);
    return ask(nextDays[0], { from: today, to: addDays(today, n) }, 0, without(text, nextDays[0]));
  }
  const dayAfter = /\bthe day after tomorrow\b/i.exec(text);
  if (dayAfter !== null) {
    const day = addDays(today, 2);
    return ask(dayAfter[0], { from: day, to: day }, 0, without(text, dayAfter[0]));
  }
  const tomorrow = /\btomorrow(?:['\u2019]s)?(?:\s+(?:morning|afternoon|evening|night)\b)?/i.exec(text);
  if (tomorrow !== null) {
    const day = addDays(today, 1);
    return ask("tomorrow", { from: day, to: day }, 0, without(text, tomorrow[0]));
  }
  const year = SOFT_WORDS.test(text) ? null : yearAsk(text, today, whole);
  if (year !== null && !inLeadIn(text, year.cue)) {
    const day = readRecencyAsk(text, clock);
    if (day === null || day.window === null || day.cue === "a clock time")
      return year;
  }
  const soft = SOFT_WORDS.exec(text);
  if (soft !== null) {
    return ask(soft[0], { from: addDays(today, -6), to: today }, 0, without(text, soft[0]), { soft: true });
  }
  const recency = readRecencyAsk(text, clock);
  if (recency !== null && recency.window !== null) {
    const from = recency.window.from.slice(0, 10);
    const to = recency.window.to.slice(0, 10);
    const cue = recency.cue;
    if (cue === "a clock time") {
      return ask(cue, { from, to }, 0, text, { clock: { from: recency.window.from, to: recency.window.to }, bareClock: true });
    }
    const rest = removeWords(text, cue);
    const whole2 = recency.window.from.endsWith("00:00") && recency.window.to.endsWith("23:59");
    return ask(cue, { from, to }, 0, rest, whole2 ? {} : { clock: { from: recency.window.from, to: recency.window.to } });
  }
  return null;
}
function escape(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function removeWords(text, phrase) {
  const pattern = phrase.split(" ").map((w) => escape(w).split("").join("['\u2019]?")).join("[^a-z0-9]+");
  const re = new RegExp(`\\b${pattern}\\b`, "i");
  const m = re.exec(text);
  return m === null ? text : without(text, m[0]);
}

// src/core/confided.ts
var GAP2 = "(?:[\\p{L}\\p{N}'-]+ ){0,6}?";
var OTHER = "(?!(?:me|you|us) to\\b)";
var NOT = "(?:\\b(?:do|does|would|wo|ca|should|must|have|has|had|are|is|need|did)n't|\\bcan't|\\b(?:not|never|nobody|no one|none|cannot|dont|wont|cant|shouldnt|mustnt|avoid|without(?= tell)|hate|rather))";
var SHARE = "(?<!\\b(?:its|the|a|his|her|their|my|your|our) )shar(?:e|es|ed|ing)";
var TELL = `\\b(?:(?:tell(?:s|ing)?|told)(?! (?:[\\p{L}'-]+ )?to (?!anyone|anybody|people))|mention(?:s|ed|ing)?|${SHARE}|repeat(?:ed|ing)?|reveal(?:ed|ing)?|disclos(?:e|ed|ing)|blab|spill|spread(?:ing)?|let (?:on|slip|it slip)|say (?:a word|it to|so to|that to|this to|why|where)|bring(?:ing)? (?:it|this|that) up|pass (?:it|this|that) on|find(?:s|ing)? out|found out|get wind|get(?:s|ting)? out|(?:hear|learn)(?:s|ing)? (?:about |of )?(?:it|this|that) from)\\b`;
var UNTOLD = "(?:her|him|them|me|us|my|his|our|the (?:kids|children|boys|girls|family|others|rest|neighbou?rs|team|office)|everyone|everybody|anyone|anybody|people|[A-Z][\\p{L}'-]+)";
var CONDITIONS = [
  new RegExp(`${NOT} ${GAP2}${OTHER}${TELL}`, "iu"),
  /(?:n't|\bnot|\bnever) (?:want|wish|like|going|care|ready|dare|plan(?:ning)?) to (?:say|discuss|announce|talk about|speak (?:of|about))\b|\brather not (?:say|discuss|talk)\b/iu,
  /(?:n't|\bnot|\bnever|\bnobody|\bno one)[^.!?\n]{0,40}? (?:want|wants|wanted|like|need|needs|supposed|meant|ready|for) (?:[\p{L}'-]+ ){1,4}?to (?:know|hear|see|learn|guess|suspect)\b/iu,
  /\b(?:nobody|no one)(?: else)? (?:is|was) (?:supposed|meant|allowed) to know\b/iu,
  /(?:n't|\bnot|\bnever) let (?:[\p{L}'-]+ ){1,4}?(?:know|hear|see|guess|leave|slip|out)\b/iu,
  /(?:shouldn't|mustn't|(?:should|must) (?:not|never)) (?:ever |even )?(?:know|hear|see|be told)\b|\b(?:isn't|aren't|(?:is|are) not) to (?:know|hear|find out|be told)\b/iu,
  /n't know (?:yet|that|we|i|he|she|they)\b|\b(?:nobody|no one|none of (?:them|the \w+)|hardly anyone|few people)(?: else)?(?: \w+){0,2} (?:knows?|knew)\b|(?:n't|\bnot)(?: yet| even)? aware (?:that|of)\b/iu,
  /\bonly (?:[\p{L}'-]+ ){0,4}(?:knows?|knew)\b|\bonly (?:[\p{L}'-]+ ){0,3}(?:to|can|may|should) (?:know|hear)\b|\b(?:has|have|had) no (?:clue|inkling|idea) (?:that|about|we|i|he|she|they)\b/iu,
  /(?:\bhat(?:e|es|ed|ing)|\bdislik(?:e|es|ed)|(?:n't|\bnot) (?:like|want)) (?:it when |that |the idea of )?(?:(?:other )?people|others|anyone|anybody|everyone|everybody) (?:to )?know(?:s|ing)?\b/iu,
  /\bbehind [\p{L}'-]+ back\b|\bwithout (?:[\p{L}'-]+ ){1,3}(?:knowing|finding out)\b|\bin the dark about\b/iu,
  /\bif (?:[\p{L}'-]+ ){1,4}(?:knew|finds? out|found out|got wind|gets wind)\b/iu,
  /\bonly (?:bring (?:it|this|that) up|raise (?:it|this|that)|mention (?:it|this|that))\b|\b(?:will|should|to|must) hear (?:it|this|that) from (?:him|her|them|me|us)\b|\bnot a (?:word|soul|peep)\b|\b(?:say|tell) (?:\w+ )?nothing (?:to|about)\b|\bnothing (?:gets|goes) out\b/iu,
  /\b(?:tell|told|shared? (?:it|this|that)? ?with)\b[^.!?\n]{0,40}?\b(?:(?:but|and) (?:no one|nobody|not)|except|other than|apart from|only (?:once|if|when|after)|unless|until i|until he|until she|until they)\b/iu,
  /\bonly (?:going to |want to |planning to )?(?:tell|telling|told|share|sharing) (?!(?:you|me|us|him|her|them) (?:to|that|about)\b)|\b(?:only|first) (?:one|person)(?: \w+)?(?: \w+)?(?:'s| has| have|'ve| had) told\b/iu,
  /(?<!\b(?:grow|grows|grew|grown|growing|gain|gained|up|lacking) )\bin (?:strict |strictest |total |full |complete |the strictest )?confidence\b|\bconfid(?:ed|es|ing) (?:in|to|that|he|she|they)\b|\bconfidential(?:ly)?\b/iu,
  /\bbetween (?:just |only )?(?:us|ourselves|you and (?:me|i)|me and you|the (?:two|three|four) of us)\b|\bjust (?:for |between )?(?:us|you and me)(?: two)?(?=\s*(?:[.,;:!)]|$))|\bfor your (?:ears|eyes)\b|\b(?:ears|eyes) only\b/iu,
  /\b(?:stays?|staying) (?:here|between|with (?:us|you|me)|in this room|private)\b|\bgo(?:es)? no further\b|\bleave (?:this|the) room\b|\blips are sealed\b/iu,
  /(?<!\bno )\bsecrets?\b(?! (?:meaning|ingredient|sauce|recipe|santa|garden|agent|to ))|\bsecret(?:ly|ive)\b|\bsecrecy\b|\bhush\b|\bunder wraps\b|\boff the record\b|\bon the quiet\b|\bon the down ?low\b|\bmum's the word\b|\b(?:keep|stay)(?:ing)? mum\b|\bsw(?:ore|orn|ears?) (?:[\p{L}'-]+ )?to silence\b/iu,
  /\b(?:plan\p{L}*|is|it's|as|for|have|got) (?:\w+ )?(?:a|the|her|his|their|our) surprise\b(?! (?:that|to (?:me|us|him|her|them)|when|how)\b)(?<!\bas a surprise)|\bsurprise (?:party|trip|gift|present|visit|birthday)\b|\bspoil the surprise\b|\bact surprised\b/iu,
  /\b(?:it|this|that)(?:'s| is| was| has to stay| must stay)(?: \w+)? (?:private|sensitive)\b|\bin private\b|(?:n't|\bnot)(?: yet)? (?:public|common knowledge|official)(?: yet)?\b/iu,
  /\bk(?:eep|ept|eeping)\b[^.!?\n]{0,40}?\bto (?:my|your|him|her|them|our)sel(?:f|ves)\b|\bk(?:eep|ept|eeping) (?:it |this |that |things |them |very |really |the (?:news|whole thing|matter) )*(?:quiet|private|hidden|secret)(?: about)?(?=\s*(?:[.,;:!)]|about|that|for now|until|from|$))/iu,
  new RegExp(`\\b[Kk](?:eep|ept|eeping) (?:[\\p{L}'-]+ ){0,5}(?<!\\b(?:away|off|out|distance|home|back|far|up|\\p{L}+ing) )from ${UNTOLD}(?! \\p{L}+ing\\b)`, "u"),
  new RegExp(`\\b[Hh]id(?:e|ing|den)? (?:(?:it|this|that|something|what|how|the|his|her|my|their|[A-Z][\\p{L}'-]+'s)(?: [\\p{L}'-]+){0,4} )from ${UNTOLD}`, "u"),
  new RegExp(`\\b(?:promis\\p{L}*|sw(?:ore|orn|ear)\\p{L}*|vow\\p{L}*|ask(?:s|ed|ing)?|beg(?:s|ged)?) ${GAP2}(?:not|never|n't) to ${GAP2}(?:tell|say|mention|repeat|share|talk|speak|let|write|bring)\\b`, "iu"),
  /\b(?:promis\p{L}*|asked|made)\b[^.!?\n]{0,30}\bto (?:keep (?:quiet|it|this|that)|sit on)\b|\bwouldn't (?:tell|say a word)\b/iu,
  /\b(?:his|her|their|my|your|our|[\p{L}-]+'s) (?:own )?(?:news|story|secret) to (?:tell|give|share|break)\b|\bbreak the news (?:himself|herself|themselves|myself|first|to)\b|\btell (?:[\p{L}'-]+ )?(?:himself|herself|themselves)\b|\b(?:tell|say) (?:it |them |people |everyone )?(?:himself|herself|themselves|myself|when (?:he|she|they)(?:'s|'re| is| are) ready)\b/iu,
  /\bcareful (?:about |with )?(?:who|whom|what)\b[^.!?\n]{0,30}\b(?:share|tell|say)\b|\b(?:avoid|leave|drop|steer clear of|keep off|stay off) (?:the|that|this) (?:subject|topic)\b|\bsteer clear of (?:it|that|this)\b|\bnot a (?:topic|subject) for\b|\bgo easy on (?:it|that|this)\b/iu,
  /\bleave (?:that|this|it|him|her|the [\p{L}-]+) out (?:when|if|around|with|in front)\b|\bif (?:[\p{L}'-]+ ){1,3}asks?,? (?:just )?(?:say|tell)\b|\bpretend (?:you|we|i) (?:don't|didn't|never|know nothing)\b/iu,
  /(?:n't|\bnot|\bnever)(?: \w+)? (?:write|put) (?:this|that|it|any of (?:this|it)) (?:down|anywhere|on file|on paper|in writing)\b|\b(?:family|us|you) only(?: for now)?(?=\s*(?:[.,;:!)]|$))|\bjust the (?:two|three|four|five) of us\b(?=\s*(?:for now|[.,;:!)]|$))/iu,
  /\btrust(?:s|ed|ing)? (?:me|you|us) with (?:it|this|that|something)\b|\bnot for (?:others|anyone|everyone|sharing|public)\b|\bnone of (?:his|her|their) business\b/iu
];
var ANY = /tell|told|mention|shar|repeat|reveal|disclos|blab|spill|spread|let|say|bring|pass|find|found|wind|get|hear|learn|discuss|announce|talk|speak|know|knew|see|guess|suspect|aware|clue|inkling|idea|behind|dark|word|soul|peep|nothing|confid|between|just|ears|eyes|stay|further|room|lips|secre|hush|wraps|record|quiet|down ?low|mum|silence|surprise|private|sensitive|public|knowledge|official|ke(?:ep|pt)|hid|promis|news|careful|avoid|steer|topic|subject|easy on|leave|ask|pretend|write|put|only|trust|not for|business/iu;
var DETAIL = "(?:days?|dates?|times?|hours?|months?|years?|ages?|names?|surnames?|address(?:es)?|place|locations?|reasons?|details?|numbers?|amounts?|prices?|[Ww]hich one)";
var NOT_GIVEN = [
  new RegExp(`\\b${DETAIL} (?:(?:was|were|is|are|has been|have been) )?not told(?=\\s*(?:[.,;:!)\\]]|$))|\\b${DETAIL} (?:wasn't|weren't|isn't|aren't) told(?=\\s*(?:[.,;:!)\\]]|$))`, "giu"),
  /\b(?:I|we) (?:(?:was|were) not|wasn't|weren't) told(?=\s*(?:[.;:!)\]]|$)| (?:which|what|when|where|how (?:much|many|long|old)|the exact)\b)/giu,
  /\b(?:[Hh]e|[Ss]he|[Tt]hey|(?!(?:I|We|You|And|But|So|Then|Or|Just|Still)\b)\p{Lu}[\p{L}'-]+) (?:didn't|did not) say (?:why|where)\b(?![^.!?\n]*\bto (?:anyone|anybody|people|him|her|them|me|us|my|his|their|the|\p{Lu}))/gu
];
function plain(text) {
  return text.normalize("NFKC").replace(/[\u2019\u2018\u02BC`\u00B4]/gu, "'").replace(/[^\S\n]+/gu, " ");
}
var SENTENCES = /(?<=[.!?]["')\]]?)\s+|\n+/u;
var sentencesOf = (text) => text.split(SENTENCES).filter((p) => p.trim().length > 0);
function conditional(sentence) {
  if (!ANY.test(sentence))
    return false;
  const t = sentence.replace(/\bcan(?:'t|not) wait (?:to (?!tell|share|announce|say)|for\b)/giu, "");
  const said = NOT_GIVEN.reduce((x, re) => x.replace(re, " "), t);
  return CONDITIONS.some((re) => re.test(said));
}
function soundsConfided(text) {
  if (text === null || text === undefined || text.length === 0)
    return false;
  return sentencesOf(plain(text)).some(conditional);
}
var EMPTY = new Set(("a an the and or but nor so if then than that this these those there here it its he she they them him her his hers their theirs i me my mine we us our ours you your yours who whom whose which what when where why how " + "is are was were be been being am do does did done doing have has had having will would shall should can could may might must not no yes to of in on at by for from with without about into onto over under up down out off as " + "said says say told tell tells asked ask asks know knows knew think thinks want wants wanted like likes liked get gets got go goes going went make makes made take takes took just also only very really quite still again now today " + "please mention mentioned repeat repeated share shared secret private quiet keep keeps kept word anything nothing don " + "yesterday tomorrow lately soon ever never always usually often sometimes once twice because since while until before after between person people thing things someone anyone nobody everyone one some any all each every more most much many other another new").split(" "));
function tellingWords(text, names = new Set) {
  const out = new Set;
  for (const w of wordTokens(plain(text))) {
    const word = w.toLowerCase().replace(/'s$|n't$/u, "");
    if (word.length < 2 || EMPTY.has(word) || names.has(word))
      continue;
    out.add(stemTerm(word));
  }
  return out;
}
function heldWords(text) {
  const parts = sentencesOf(plain(text));
  const pair = (i) => tellingWords(`${parts[i] ?? ""} ${parts[i + 1] ?? ""}`);
  const stated = parts.flatMap((p, i) => conditional(p) ? [i] : []);
  if (parts.length <= 2)
    return [tellingWords(text)];
  if (stated.length === 0)
    return parts.slice(1).map((_, i) => pair(i));
  const at2 = new Set;
  for (const i of stated) {
    for (const k of [i - 1, i, ...tellingWords(parts[i]).size <= 2 ? [i - 2] : []])
      if (k >= 0)
        at2.add(Math.min(k, parts.length - 2));
  }
  return [...at2].map(pair);
}

class Confidences {
  parts = [];
  byWord = new Map;
  all = [];
  add(m) {
    const words2 = heldWords(m.text);
    const held = { id: m.id, subjects: m.subjects, at: m.at, words: new Set(words2.flatMap((w) => [...w])) };
    this.all.push(held);
    for (const part of words2) {
      const k = this.parts.push({ held }) - 1;
      for (const w of part) {
        const list = this.byWord.get(w);
        if (list === undefined)
          this.byWord.set(w, [k]);
        else
          list.push(k);
      }
    }
  }
  givesAway(text, person) {
    if (text.size === 0)
      return false;
    const lists = [...text].map((w) => this.byWord.get(w) ?? []).sort((a, b) => a.length - b.length);
    const need = Math.ceil(text.size * 0.5);
    const shared = new Map;
    lists.forEach((list, i) => {
      const starts = i <= text.size - need;
      for (const k of list) {
        const n = shared.get(k);
        if (n !== undefined || starts)
          shared.set(k, (n ?? 0) + 1);
      }
    });
    for (const [k, n] of shared)
      if (n >= need && n / text.size >= (this.parts[k].held.subjects.has(person) ? 0.5 : 0.7))
        return true;
    return false;
  }
}
var HOLD = new RegExp("\\b(?:privat|secre|hush|embargo|vault|sworn|swore|swear|promis|discre|sensitiv|confiden|off limits|tight-lipped|walls have ears|under (?:your|my|her|his) hat|lips|mum\\b|blab|" + "sit on (?:it|that|this)|hold (?:on to |onto )?(?:it|that|this)|k(?:eep|ept|eeping) (?:it|that|this|all|quiet|mum|everything)|stays? (?:between|with|quiet|here|put)|no further|between (?:us|you|ourselves)|" + "(?:it|that|this) (?:gets|got|get) (?:back|out|around)|for (?:you|us|me)(?:,? (?:and (?:nobody|no one)|only|alone))|(?:say|said|saying|breathe) nothing|not a (?:word|soul)|forget (?:i|what|that)|strike that|you (?:didn't|never) hear|i never said|(?:n't|not|never) for (?:anyone|anybody|others|everyone|sharing))" + "|n't for (?:anyone|anybody|others|everyone)|(?:n't|\\b(?:not|never|nobody|no one|rather|without|please no|no need|hate|dread))\\b(?=[^.!?\\n]*\\b(?:it|that|this|any|what|thing|things|one|talk|chat|conversation)\\b)[^.!?\\n]{0,40}?\\b(?:come|came|comes|coming|get|gets|getting|go|goes|going|bring|hear|heard|repeat\\p{L}*|share|shared|pass|passed|tell|telling|mention\\p{L}*|say|talk|spread|leave|for (?:anyone|anybody|others))\\b", "iu");
var HOLDING = new Set(("private privately privacy secrecy secretly strict strictly hush embargo embargoed vault swear swore sworn promise promised discreet discreetly discretion sensitive confidence confidential confidentially " + "limits tight lipped wall walls ears hat lips sealed mum blab sit hold holding stay stays staying between ourselves further breathe soul forget strike hear heard come came comes coming bring brought pass passed passing " + "talk talked talking spread leave leaves leaving rather prefer better please dear sure kindly absolutely completely total totally honestly here there place part bit stuff business matter subject topic conversation chat " + "earlier later today tonight yesterday tomorrow morning afternoon evening night day days week weekend month year last next other ago monday tuesday wednesday thursday friday saturday sunday " + "january february march april may june july august september october november december first second third fourth fifth sixth seventh eighth ninth tenth eleventh twelfth thirteenth fourteenth fifteenth sixteenth seventeenth eighteenth nineteenth twentieth thirtieth " + "moment session time everything something nothing none all news yourself yourselves myself file record writing written down note notes true okay ok yes thanks thank strongly really quite feels feel felt let lets listen remember remembered mind mine ours yours own agreed agree told tells telling saying till til put around back need along treat onto alone nobody else need hate dread").split(" ").map(stemTerm));
var BACK = /\b(?:what|that|which|the (?:thing|things|news|story|bit|part|stuff)|things|everything|anything|all)(?: that)? (?:[\p{L}'-]+ ){1,3}?(?:told|said|shared|mentioned|confided|discussed|talked|spoke|let slip)\b|\b(?:our|that|the) (?:talk|chat|conversation)\b/iu;
var TELLS = /^\s*(?:(?:nobody|no one) (?:else )?(?:came|went)\b|(?:he|she|they)(?:'d| would) rather (?:not )?(?:stay|go|come|leave|sit|get|talk)\b(?!.*\b(?:that|this|it)\b))/iu;
var A_SUNDAY = "2023-01-01";
var WEEKDAYS = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
var HOLD_REACH_DAYS = 3;
function holdAsk(text, at2, names = new Set, confided) {
  if (text.length > 600)
    return null;
  const t = plain(text);
  if (confided === false && !HOLD.test(t))
    return null;
  const asks = sentencesOf(t).filter((s) => (conditional(s) || HOLD.test(s)) && !TELLS.test(s));
  if (asks.length === 0)
    return null;
  const left = (s) => {
    const named = new Set([...s.matchAll(/(?<=[\p{L}\p{N},;:'"]\s+)\p{Lu}[\p{L}'-]+/gu)].flatMap((m) => m[0].toLowerCase().replace(/'s$/u, "").split("-")));
    return [...tellingWords(s.replace(/'(?:d|m|re|ve|ll|s)\b/giu, ""), new Set([...names, ...named]))].filter((w) => !HOLDING.has(w) && !/^\d+(?:st|nd|rd|th)?$/u.test(w)).length;
  };
  const about = (s) => /\babout (?:(?:my|her|his|their|our) )?(?!it\b|that\b|this\b|any\b|what\b|all\b)\p{L}/iu.test(s.replace(/\babout (?:yesterday|last|the other|earlier|today)\b.*/iu, ""));
  const whom = (s) => /\b[Aa]bout \p{Lu}/u.test(s) ? "name" : /\babout (?:him|her|them)\b/iu.test(s) ? "them" : null;
  const told = asks.find((s) => BACK.test(s) && !about(s) && left(s) <= 1);
  if (told !== undefined)
    return { days: daysNamed(told, at2), about: null };
  const of = asks.find((s) => about(s) && whom(s) !== null && left(s) === 0);
  if (of !== undefined)
    return { days: daysNamed(of, at2), about: whom(of) };
  if (left(t) > 0 || about(t) && whom(t) === null)
    return null;
  return { days: daysNamed(asks[0], at2), about: about(t) ? whom(t) : null };
}
function daysNamed(sentence, at2) {
  const s = sentence.replace(/\b(?:until|till|til|before|after|once|by|for)\b[^,;]*/giu, " ");
  const read = readTimeAsk(s, { now: startOfLocalDay(at2.day, at2.zone) + 12 * 3600000, zone: at2.zone });
  if (read?.window != null && read.window.from > addDays(at2.day, -60) && read.window.from <= at2.day)
    return { from: read.window.from, to: read.window.to < at2.day ? read.window.to : at2.day };
  const on = WEEKDAYS.findIndex((d) => new RegExp(`\\b${d}\\b`, "iu").test(s));
  if (on < 0)
    return null;
  const back = ((daysBetween(A_SUNDAY, at2.day) - on) % 7 + 7) % 7;
  const day = addDays(at2.day, -(back === 0 ? 7 : back));
  return { from: day, to: day };
}

// src/core/encode/numbers.ts
var BACK2 = 96;
var AHEAD = 160;
var isBlank = (c) => c === 32 || c === 160 || c === 8239;
var isDash = (c) => c === 45 || c >= 8208 && c <= 8211;
function sepFrom(text, at2, step) {
  let i = at2;
  let kind = null;
  if (isBlank(text.charCodeAt(i))) {
    kind = "space";
    i += step;
    if (isBlank(text.charCodeAt(i)) && isDigit(text, i + step)) {
      kind = "wide";
      i += step;
    }
  }
  if (text.charCodeAt(i) === 8212)
    return kind === null && isDigit(text, i + step) ? { to: i + step, kind: "dash" } : null;
  if (isDash(text.charCodeAt(i))) {
    kind = "dash";
    i += step;
    if (isBlank(text.charCodeAt(i)))
      i += step;
  }
  return kind !== null && isDigit(text, i) ? { to: i, kind } : null;
}
function runAt(text, at2) {
  let start = at2;
  for (;; ) {
    const sep = sepFrom(text, start - 1, -1);
    if (sep === null)
      break;
    let i = sep.to + 1;
    while (i > 0 && at2 - i <= BACK2 && isDigit(text, i - 1))
      i -= 1;
    if (at2 - i > BACK2)
      return alone(text, at2);
    start = i;
  }
  const groups = [];
  let before = null;
  for (let i = start;; ) {
    let end = i;
    while (end < text.length && end - at2 <= AHEAD && isDigit(text, end))
      end += 1;
    if (end - at2 > AHEAD)
      return groups;
    groups.push({ start: i, end, digits: text.slice(i, end), before });
    const sep = sepFrom(text, end, 1);
    if (sep === null)
      return groups;
    before = sep.kind;
    i = sep.to;
  }
}
function alone(text, at2) {
  let end = at2;
  while (end - at2 <= 19 && isDigit(text, end))
    end += 1;
  return end - at2 < 13 || end - at2 > 19 ? null : [{ start: at2, end, digits: text.slice(at2, end), before: null }];
}
function isDigit(text, i) {
  const c = text.charCodeAt(i);
  return c >= 48 && c <= 57;
}
function luhn(digits) {
  let sum = 0;
  for (let i = 0;i < digits.length; i += 1) {
    let d = digits.charCodeAt(digits.length - 1 - i) - 48;
    if (i % 2 === 1) {
      d *= 2;
      if (d > 9)
        d -= 9;
    }
    sum += d;
  }
  return sum % 10 === 0;
}
var NETWORKS = [
  { from: 4, to: 4, lengths: [13, 16, 19], usual: [16] },
  { from: 51, to: 55, lengths: [16], usual: [16] },
  { from: 2221, to: 2720, lengths: [16], usual: [16] },
  { from: 34, to: 34, lengths: [15], usual: [15] },
  { from: 37, to: 37, lengths: [15], usual: [15] },
  { from: 6011, to: 6011, lengths: [16, 17, 18, 19], usual: [16] },
  { from: 644, to: 649, lengths: [16, 17, 18, 19], usual: [16] },
  { from: 65, to: 65, lengths: [16, 17, 18, 19], usual: [16] },
  { from: 62, to: 62, lengths: [16, 17, 18, 19], usual: [16, 19] },
  { from: 3528, to: 3589, lengths: [16, 17, 18, 19], usual: [16] },
  { from: 300, to: 305, lengths: [14, 16, 17, 18, 19], usual: [14] },
  { from: 3095, to: 3095, lengths: [14, 16, 17, 18, 19], usual: [14] },
  { from: 36, to: 36, lengths: [14, 16, 17, 18, 19], usual: [14] },
  { from: 38, to: 39, lengths: [14, 16, 17, 18, 19], usual: [14] },
  ...[5018, 5020, 5038, 5893, 6304, 6759, 6761, 6762, 6763].map((p) => ({ from: p, to: p, lengths: [13, 14, 15, 16, 17, 18, 19], usual: [16] })),
  { from: 2200, to: 2204, lengths: [16, 17, 18, 19], usual: [16] },
  { from: 508, to: 508, lengths: [16], usual: [16] },
  { from: 607, to: 608, lengths: [16], usual: [16] },
  { from: 81, to: 82, lengths: [16], usual: [16] },
  { from: 506099, to: 506198, lengths: [16, 18, 19], usual: [16] },
  { from: 507865, to: 507964, lengths: [16, 18, 19], usual: [16] },
  { from: 9792, to: 9792, lengths: [16], usual: [16] }
];
function cardDigits(digits) {
  if (digits.length < 13 || digits.length > 19)
    return null;
  let found = null;
  for (const n of NETWORKS) {
    const head = Number(digits.slice(0, String(n.from).length));
    if (head < n.from || head > n.to || !n.lengths.includes(digits.length))
      continue;
    if (n.usual.includes(digits.length)) {
      found = "usual";
      break;
    }
    found = "rare";
  }
  return found !== null && luhn(digits) ? found : null;
}
var PRINTED = new Set(["4-4-4-4", "4-6-5", "4-6-4", "4-4-4-4-3"]);
var OTHER_CARD = "business|loyalty|library|membership|member|insurance|health|medicare|sim|sd|rewards?|punch|report|score|index|birthday|greeting|christmas|holiday|post|playing|trading|graphics|video|sound|memory|network|gift|store|phone|calling|transit|bus|id|key|time|trello";
var CARD_NAMES = `(?:(?<!(?<!\\p{L})(?:${OTHER_CARD})[ -])cards?|cardnumber|creditcard|visa(?![ \\t]+(?:application|appointment|interview|case|grant|status|office))|master[ -]?card|amex|american express|diners|jcb|union[ -]?pay|maestro|rupay|credit(?![ \\t]+(?:report|union|score|loss(?:es)?|notes?|memo|check|line|on)(?!\\p{L}))|debit|cc|ccnum|cvv2?|cvc2?|ccv|expiry|expires|tarjeta|carte|karte|kreditkarte|cart\xE3o|cartao|carta)`;
var CARD_WORD = new RegExp(`(?<![\\p{L}\\p{N}])${CARD_NAMES}(?![\\p{L}\\p{N}])|\u5361|\u30AB\u30FC\u30C9`, "iu");
var CARD_GLUED = /(?<![\p{L}])(?:card|visa|mastercard|mc|amex|cc)$/iu;
var LABEL_FILL = "(?:[ \\t_]*(?:numbers?|no\\.|no|num|nbr|nr|ids?|codes?|label|ref|reference|is|was|are|says|shows|[:=#\"'`(>-]|['\u2019]s|(?:for|of|on)[ \\t]+(?:[\\p{L}'\u2019]{1,20}[ \\t]+){0,3}[\\p{L}'\u2019]{1,20}))";
var OTHER_NOUN = "(?:loyalty|library|membership|insurance|health|sim)[ -]card|tracking|imei(?:sv)?|meid|iccid|serial|s/n|isbn|issn|ean|upc|gtin|barcode|routing|iban|sku|waybill|shipment|parcel|package|fedex|ups|usps|dhl|commit|sha|session|timestamp|phone|telephone|tel|mobile|cell|fax|whatsapp|fingerprint|checksum|part|model|catalog";
var OTHER_NOUN_WEAK = "order|invoice|confirmation|booking|reservation|case|ticket|reference|ref|po|transaction|claim|policy|ids?";
var NUMBER_WORD = "[ \\t_]*(?:numbers?|no\\.|no|num|nbr|nr|ids?|#)";
var LABELLED = new RegExp(`(?<!\\p{L})(?:${OTHER_NOUN})${LABEL_FILL}{0,4}[ \\t]*$`, "iu");
var LABELLED_WEAK = new RegExp(`(?<!\\p{L})(?:${OTHER_NOUN_WEAK})${LABEL_FILL}{0,4}[ \\t]*$`, "iu");
var LABELLED_WEAK_SAID = new RegExp(`(?<!\\p{L})(?:${OTHER_NOUN_WEAK})${NUMBER_WORD}${LABEL_FILL}{0,4}[ \\t]*$`, "iu");
var CARD_FOR = /(?<!\p{L})(?:cards?|visa|master[ -]?card|amex)(?:[ \t]+numbers?)?[ \t]+(?:for|over|on|by|from|to|with)[ \t]+(?:[\p{L}'\u2019]{1,20}[ \t]+){0,4}[\p{L}'\u2019]{1,20}[ \t]*(?:(?:is|was)[ \t]*)?[:=]?[ \t]*$/iu;
var LABELLED_ITSELF = new RegExp(`(?<!\\p{L})(?:(?:${OTHER_NOUN})${NUMBER_WORD}|tracking|imei(?:sv)?|meid|iccid|serial|s/n|isbn|issn|ean|upc|gtin|barcode|routing|iban|sku|waybill|commit|sha|timestamp|fingerprint|checksum)${LABEL_FILL}{0,4}[ \\t]*$`, "iu");
var LABEL_AFTER = new RegExp(`^[ \\t]*(?:is|was|\\()[ \\t]*(?:(?:the|my|our|your|his|her|their|an?)[ \\t]+)?(?:[\\p{L}]{1,20}[ \\t]+)?(?:${OTHER_NOUN}|order|invoice|confirmation|booking|reservation|case|ticket|reference|transaction|claim|policy)(?!\\p{L})`, "iu");
var CARD_BEFORE = new RegExp(`(?:(?<![\\p{L}\\p{N}])${CARD_NAMES}(?![\\p{L}\\p{N}])|\u5361|\u30AB\u30FC\u30C9)(?:${LABEL_FILL}|[ \\t]*[,*?/\\\\.|]|[ \\t]+(?:details?|info|I use)){0,5}[ \\t]*$`, "iu");
var CARD_AFTER = new RegExp(`^[ \\t,;|(/-]*(?:exp(?!\\p{L})|expiry|expires|cvv|cvc|valid|(?:0?[1-9]|1[0-2])/\\d\\d(?!\\d)|(?:is|was)?[ \\t]*(?:(?:my|our|your|his|her|their|the)[ \\t]+)?${CARD_NAMES}(?!\\p{L}))`, "iu");
function namedCard(text, start, end) {
  const own = lineBefore(text, start, 80);
  const before = own.trim() === "" ? text.slice(Math.max(0, start - 80), start).replace(/[\r\n]+/g, " ") : own;
  const token = /[^\s"'<>()]*$/.exec(before)?.[0] ?? "";
  if (/:[/]{2}|[?&/].*[=/]/.test(token))
    return LINK_KEY.test(token) || /[?&](?:exp\w*|cvv2?|cvc2?)=/i.test(token + (/^\S*/.exec(lineAfter(text, end, 80))?.[0] ?? ""));
  return CARD_BEFORE.test(before) || CARD_AFTER.test(lineAfter(text, end, 40));
}
var LINK_KEY = /(?:card|visa|(?<![a-z])(?:cc|pan))(?:[[\]_-]|%5[BD]|number|num|no)*=$/i;
var NOT_SSN = `${OTHER_NOUN}|order|invoice|confirmation|booking|ticket|policy|(?<!in )case|claim|reservation|docket|lot|member(?:ship)?|batch|receipt|reference|ref|po|project|contract|quote|stock|catalogue|(?:loan|licen[cs]e|job|file|accounts?|acct|permit|registration)(?=${NUMBER_WORD})|certificate|transaction|patent`;
var LABELLED_NOT_SSN = new RegExp(`(?<!\\p{L})(?:${NOT_SSN})(?:${LABEL_FILL}|[ \\t]+(?:with|from|at|in|to|by)[ \\t]+(?:[\\p{L}'\u2019]{1,20}[ \\t]+){0,3}[\\p{L}'\u2019]{1,20}){0,4}[ \\t]*$`, "iu");
var NOT_SSN_AFTER = new RegExp(`^[ \\t]*(?:is|was|\\()[ \\t]*(?:(?:the|my|our|your|his|her|their|an?)[ \\t]+)?(?:[\\p{L}]{1,20}[ \\t]+)?(?:${NOT_SSN})(?!\\p{L})`, "iu");
var LATIN = /[A-Za-z0-9_\u00c0-\u024f]/;
function touchesBefore(text, start) {
  if (/(?:^|[^\\])\\[nrt]$|(?:^|[^A-Za-z0-9_\u00c0-\u024f])_{1,3}$/.test(text.slice(Math.max(0, start - 4), start)))
    return null;
  const c = text[start - 1] ?? "";
  const b = text[start - 2] ?? "";
  if (LATIN.test(c))
    return "hard";
  if (c === "+" || c === "$" || c === "\u20AC" || c === "\xA3")
    return "hard";
  if (c === "." && isDigit(text, start - 2))
    return "hard";
  if (c === "/" || c === "\\" || c === "." || c === "%" || c === "@")
    return "soft";
  if (c === "=" && /[?&][\w.[\]%-]{1,40}=$/.test(text.slice(Math.max(0, start - 42), start)))
    return "soft";
  if (c === "-" && LATIN.test(b))
    return "soft";
  return null;
}
function touchesAfter(text, end) {
  if (/^(?:\\[nrt]|_{1,3}(?![A-Za-z0-9_\u00c0-\u024f]))/.test(text.slice(end, end + 4)))
    return null;
  const c = text[end] ?? "";
  const n = text[end + 1] ?? "";
  if (LATIN.test(c))
    return "hard";
  if (c === "." && isDigit(text, end + 1))
    return "hard";
  if (c === "@" || c === "\\")
    return "soft";
  if ((c === "-" || c === "/") && /[A-Za-z_]/.test(n))
    return "soft";
  return null;
}
function lineBefore(text, start, reach) {
  const s = text.slice(Math.max(0, start - reach), start);
  return s.slice(Math.max(s.lastIndexOf(`
`), s.lastIndexOf("\r")) + 1);
}
function lineAfter(text, end, reach) {
  return text.slice(end, end + reach).split(/[\r\n]/, 1)[0] ?? "";
}
function cardWordNear(text, start, end) {
  return CARD_WORD.test(text.slice(Math.max(0, start - 80), start)) || CARD_WORD.test(lineAfter(text, end, 40));
}
var EXPIRY = /^(?:0[1-9]|1[0-2])(?:2\d|3\d)$/;
function cardFrom(text, groups, i, afterCard) {
  const first = groups[i];
  let digits = "";
  const ends = [];
  for (let j = i;j < groups.length && digits.length < 19; j += 1) {
    if (j > i + 1 && groups[j].before !== groups[i + 1].before)
      break;
    digits += groups[j].digits;
    if (digits.length >= 13 && digits.length <= 19)
      ends.push({ to: j + 1, digits });
  }
  for (const e of ends.reverse()) {
    const kind = cardDigits(e.digits);
    if (kind === null)
      continue;
    const last = groups[e.to - 1];
    const unbroken = e.to === i + 1;
    const near = cardWordNear(text, first.start, last.end);
    const said = () => namedCard(text, first.start, last.end);
    const printed = unbroken || PRINTED.has(groups.slice(i, e.to).map((g) => String(g.digits.length)).join("-"));
    if ((!printed || kind === "rare" && unbroken) && !said())
      continue;
    const inside = unbroken ? null : groups[i + 1].before;
    if (i === 0) {
      const t = touchesBefore(text, first.start);
      if (t === "hard" && !CARD_GLUED.test(text.slice(Math.max(0, first.start - 12), first.start)))
        continue;
      if (t === "soft" && !said() && !afterCardSlash(text, first.start))
        continue;
    } else if (!afterCard) {
      if (touchesBefore(text, groups[0].start) === "hard")
        continue;
      const prev = groups[i - 1];
      const changed = first.before !== inside || prev.before !== null && prev.before !== first.before;
      if (first.before === "dash" ? !near || inside !== null : !(unbroken || changed || prev.digits.length <= 3))
        continue;
    }
    const next = groups[e.to];
    if (next === undefined) {
      const t = touchesAfter(text, last.end);
      if (t === "hard" && !/^(?:exp|cvv|cvc)/i.test(text.slice(last.end, last.end + 3)))
        continue;
      if (t === "soft" && !said())
        continue;
    } else if (!near && next.before === (inside ?? "dash") && next.digits.length >= 4 && !(inside === "space" && next.digits.length === 5)) {
      if (!EXPIRY.test(next.digits) && cardFrom(text, groups, e.to, true) === null)
        continue;
    }
    if (calledOther(text, first.start, last.end, unbroken))
      continue;
    return e.to;
  }
  return null;
}
function calledOther(text, start, end, unbroken) {
  const before = lineBefore(text, start, 80);
  if (LABEL_AFTER.test(lineAfter(text, end, 60)) || LABELLED_WEAK_SAID.test(before))
    return true;
  if (CARD_FOR.test(before) && !LABELLED_ITSELF.test(before))
    return false;
  return LABELLED.test(before) || unbroken && LABELLED_WEAK.test(before);
}
function afterCardSlash(text, start) {
  const m = /(?<!\d)(\d[\d -]{11,22}\d)\/$/.exec(text.slice(Math.max(0, start - 26), start));
  return m !== null && cardDigits(m[1].replace(/\D/g, "")) !== null;
}
function dottedCard(text, at2) {
  if (!/^\d{4}(?:\.\d{4}){3}(?!\.?\d)/.test(text.slice(at2, at2 + 21)))
    return null;
  const end = at2 + 19;
  if (cardDigits(text.slice(at2, end).replace(/\./g, "")) !== "usual")
    return null;
  if (touchesBefore(text, at2) !== null || touchesAfter(text, end) !== null)
    return null;
  return calledOther(text, at2, end, false) ? null : [at2, end];
}
function cardNumberAt(text, at2) {
  const dotted = dottedCard(text, at2);
  if (dotted !== null)
    return dotted;
  const groups = runAt(text, at2);
  if (groups === null)
    return null;
  let afterCard = false;
  for (let i = 0;i < groups.length; ) {
    if (groups[i].start > at2)
      return null;
    const to = cardFrom(text, groups, i, afterCard);
    if (groups[i].start === at2)
      return to === null ? null : [at2, groups[to - 1].end];
    afterCard = to !== null;
    i = to ?? i + 1;
  }
  return null;
}
var SSN_DIGITS = /^(?!000|666|9)\d{3}(?!00)\d{2}(?!0000)\d{4}$/;
var SSN_NAME = "(?:ssns?|s\\.s\\.n\\.?|ss(?=[ \\t]*#|[ \\t]+(?:numbers?|no|num)(?!\\p{L}))|soc(?:ial)?\\.?[ \\t_-]*sec(?:urity)?\\.?(?:numbers?|num|no)?|social)";
var SSN_FILL = "(?:[ \\t_]*(?:numbers?|no\\.|no|num|nbr|card|is|was|are|and|on[ \\t]+file|account|claim|file|\\d{3}[ -]?\\d{2}[ -]?\\d{4}(?!\\d)|[:=#\"'`(|,*?-]|['\u2019]s|(?:for|of|on)[ \\t]+(?:[\\p{L}'\u2019]{1,20}[ \\t]+){0,3}[\\p{L}'\u2019]{1,20}))";
var SSN_BEFORE = new RegExp(`(?<!\\p{L})${SSN_NAME}(?!\\p{L})${SSN_FILL}{0,8}[ \\t]*$`, "iu");
var SSN_AFTER = new RegExp(`^[ \\t]*(?:[(,-]|is|was)?[ \\t]*(?:(?:my|his|her|their|the|our|your)[ \\t]+)?(?:[\\p{L}]{1,20}['\u2019]s?[ \\t]+)?${SSN_NAME}(?!\\p{L}|[ \\t]+(?:office|administration|benefits?|media|post|page))`, "iu");
function ssnAt(text, at2) {
  const groups = runAt(text, at2);
  if (groups === null)
    return null;
  const i = groups.findIndex((g) => g.start === at2);
  if (i < 0)
    return null;
  for (const take of [3, 2, 1]) {
    const part = groups.slice(i, i + take);
    if (part.length < take)
      continue;
    const digits = part.map((g) => g.digits).join("");
    if (!SSN_DIGITS.test(digits))
      continue;
    const shape = part.map((g) => String(g.digits.length)).join("-");
    const last = part[take - 1];
    const own = lineBefore(text, at2, 80);
    const before = own.trim() === "" ? text.slice(Math.max(0, at2 - 80), at2).replace(/[\r\n]+/g, " ") : own;
    const named = SSN_BEFORE.test(before) || SSN_AFTER.test(lineAfter(text, last.end, 60));
    const next = groups[i + take];
    if (touchesBefore(text, at2) !== null && !(named && touchesBefore(text, at2) === "soft"))
      continue;
    if (next === undefined && touchesAfter(text, last.end) !== null)
      continue;
    if (shape !== "3-2-4") {
      if (!named || !["9", "3-6", "5-4"].includes(shape) || i > 0 && groups[i].before === "dash" || next?.before === "dash")
        continue;
      return [at2, last.end];
    }
    const sep = part[1].before;
    if (part[2].before !== sep)
      continue;
    if (sep !== "dash" && !named)
      continue;
    const alone2 = (i === 0 || groups[i].before !== sep) && (next === undefined || next.before !== sep || text[next.end] === "/");
    if (!alone2 && sep === "dash")
      continue;
    if (i > 0 && groups[i].before === "dash")
      continue;
    if (i > 0 && touchesBefore(text, groups[0].start) === "hard")
      continue;
    if (!named && (LABELLED_NOT_SSN.test(before) || NOT_SSN_AFTER.test(lineAfter(text, last.end, 60))))
      continue;
    return [at2, last.end];
  }
  return null;
}

// src/core/encode/secrets.ts
var REDACTION_MARK = "[REDACTED:";
var REDACTION_RE = /\[REDACTED:[a-z0-9-]+\]/g;
var NOT_REDACTED = "(?!\\[REDACTED:)";
var SCHEME_TAIL = "[a-z0-9+.-]{0,32}";
var AWS_SECRET_SHAPE = "(?:(?<![A-Za-z0-9/+=~.])|(?<=(?:^|[^A-Za-z0-9/+=~.])[A-Za-z_][A-Za-z0-9_]{0,40}=))" + NOT_REDACTED + "(?!/(?:Users|home|usr|var|tmp|opt|etc|private|Volumes|mnt|srv|root|Library|Applications|System)/)" + "(?=[A-Za-z0-9/+=]{0,39}[A-Z])(?=[A-Za-z0-9/+=]{0,39}[a-z])(?=[A-Za-z0-9/+=]{40}(?![A-Za-z0-9/+=]))";
var AWS_SECRET_TOKEN_AFTER_ID = AWS_SECRET_SHAPE + "(?<=\\[REDACTED:aws-access-key-id\\][\\s\\S]{0,200})([A-Za-z0-9/+=]{40})";
var AWS_SECRET_TOKEN_BEFORE_ID = AWS_SECRET_SHAPE + "([A-Za-z0-9/+=]{40})(?=[\\s\\S]{0,200}\\[REDACTED:aws-access-key-id\\])";
var PLAIN_WORDS = /^(?:true|false|null|none|nil|yes|no|on|off|undefined)$/i;
var CODE_REFERENCE = /^[A-Za-z_$][A-Za-z_$]*(?:(?:(?:\.|::|->)[A-Za-z_$][A-Za-z0-9_$]*|\[[^\]\n]{0,60}\]|\([^)\n]{0,80}\))+[[(]?|[[(])[,;]?$/;
var TYPE_NAME = /^(?:str|int|bytes|bool|float|dict|list|tuple|set|object|Any|None|SecretStr|SecretBytes|string|number|boolean|[A-Z][a-z]+(?:[A-Z][a-z0-9]*)+)[,;]?$/;
var PASSWORD_NAME = /(?:password|passwd|passcode|pwd|pw|passphrase|pass)$/i;
var IDENTIFIER_WORD_END = /(?:^|_)(?:token|tokens|key|keys|id|ids)$|[a-z](?:Token|Tokens|Key|Keys|Id|Ids)$/;
var BARE_IDENTIFIER = /^(?:[a-z]{1,12}(?:_[a-z]{1,12})+|[a-z]{1,12}(?:[A-Z][a-z]{1,11})+)$/;
var KEY_FILE = /^([\w./~-]+)\.(?:pem|key|p12|pfx|crt|cer|der|jks)$/i;
function isKeyFilePath(v) {
  const m = KEY_FILE.exec(v);
  if (!m)
    return false;
  if (v.includes("/"))
    return true;
  return /^[A-Za-z_-]{1,40}(?:\.[A-Za-z_-]+)*$/.test(m[1]);
}
function isSetting(value, match, name) {
  const quoted = /^["']/.test(value);
  const v = quoted ? value.slice(1, -1) : value.replace(/[,;]+$/, "");
  if (PLAIN_WORDS.test(v))
    return true;
  if (/^[+-]?\d+(?:\.\d+)?$/.test(v)) {
    return !(PASSWORD_NAME.test(name) && v.replace(/\D/g, "").length >= 6);
  }
  if (!PASSWORD_NAME.test(name) && isKeyFilePath(v))
    return true;
  if (quoted)
    return false;
  if (CODE_REFERENCE.test(v))
    return true;
  if ((!PASSWORD_NAME.test(name) || /pass$/i.test(name) && /(?:_|[a-z])[Pp]ass$/.test(v)) && BARE_IDENTIFIER.test(v) && (IDENTIFIER_WORD_END.test(v) || /pass$/i.test(name)) && name !== name.toUpperCase() && /^[^:=]*=/.test(match.slice(name.length))) {
    return true;
  }
  const sep = /[:=]/.exec(match.slice(name.length))?.[0];
  return sep === ":" && TYPE_NAME.test(v);
}
var ASSIGNED_SEPARATOR = `(?:["']?\\s*[:=]|\\s*(?:\\|\\||\\?\\?))\\s*`;
var NOT_A_PLACEHOLDER = `(?!["']?\\[REDACTED:)`;
var PASSWORD_VALUE = `("[^"\\n]{4,}"|'[^'\\n]{4,}'|[^\\s"'\\n]{4,})`;
var CREDENTIAL_VALUE = `("[^"\\n]{4,}"|'[^'\\n]{4,}'|[^\\s"'\\n,;]{6,})`;
var NAMED_KEY_NAME = "(?:api[ \\t_-]?key|api[ \\t_-]?token|access[ \\t_-]?(?:key|token)|auth[ \\t_-]?token|secret[ \\t_-]?key|private[ \\t_-]?key|client[ \\t_-]?secret|signing[ \\t_-]?(?:key|secret)|license[ \\t_-]?key|token|secret|key)";
var NAMED_KEY_FOR = "[ \\t]+(?:for|of|to|on)[ \\t]+(?:[\\p{L}\\p{N}._-]{1,30}[ \\t]+){0,2}[\\p{L}\\p{N}._-]{1,30}";
var NAMED_KEY_VALUE = "((?=[A-Za-z0-9_\\-+/=.]*\\d)(?=[A-Za-z0-9_\\-+/=.]*[A-Za-z])[A-Za-z0-9_\\-+/=.]{20,}|[A-Za-z0-9_\\-+/=]{32,})";
function bareKey(match, value) {
  const at2 = match.lastIndexOf(value);
  const head = at2 < 0 ? match : match.slice(0, at2);
  return !/(?:api|access|auth|secret|client|private|signing|license|token)/i.test(head);
}
function keyShaped(value) {
  if (!/^[A-Za-z0-9+=]+$/.test(value))
    return false;
  if (/^(?:[0-9a-f]{7,40}|[0-9a-f]{64})$/i.test(value))
    return false;
  for (const run of value.match(/[A-Za-z0-9]+/g) ?? []) {
    if (run.length >= 32)
      return true;
    if (run.length >= 16 && /\d/.test(run) && /[A-Za-z]/.test(run))
      return true;
  }
  return false;
}
var ACCESS_CODE_WORDS = "door|gate|garage|alarm|lock|lockbox|lock[ -]box|keypad|backup|back-up";
var ACCESS_CODE_NAME = new RegExp(`^(?:${ACCESS_CODE_WORDS})[ -]codes?$`);
function accessCode(word) {
  if (!/^#?\d{1,12}(?:[-\u2013]\d{1,8}){0,5}[#*]?$/.test(word))
    return false;
  const digits = word.replace(/\D/g, "").length;
  return digits >= 4 && digits <= 16 && !dateShaped(word);
}
function dateShaped(word) {
  const t = word.replace(/^#|[#*]$/g, "");
  const MONTH = "(?:0?[1-9]|1[0-2])";
  const DAY = "(?:0?[1-9]|[12]\\d|3[01])";
  const YEAR = "(?:19|20)\\d\\d";
  if (new RegExp(`^(?:${YEAR}[-\u2013]${MONTH}[-\u2013]${DAY}|${MONTH}[-\u2013]${DAY}[-\u2013]${YEAR}|${DAY}[-\u2013]${MONTH}[-\u2013]${YEAR})$`).test(t))
    return true;
  const range = /^((?:19|20)\d\d)[-\u2013]((?:19|20)\d\d|\d\d)$/.exec(t);
  if (range === null)
    return false;
  const from = Number(range[1]);
  const to = range[2].length === 2 ? Math.floor(from / 100) * 100 + Number(range[2]) : Number(range[2]);
  return to > from && to - from <= 50;
}
var ONE_CODE = /^(#?\d[\d\-\u2013]{0,30}[#*]?)(?![^\s,.;:)!?])/;
var CODE_BULLET = /^[ \t]*(?:[-*\u2022]|\d{1,2}[.)])[ \t]+/;
var CODE_RUN_MAX = 64;
var codeShape = (word) => word.replace(/^#|[#*]$/g, "").replace(/\d/g, "d");
var BARE_YEAR = /^#?(?:19|20)\d\d$/;
var PHONE_SHAPED = /^(?:\d{3}[-\u2013]\d{4}|\d{3}[-\u2013]\d{3}[-\u2013]\d{4})$/;
function carried(token, shape) {
  return accessCode(token) && codeShape(token) === shape && !PHONE_SHAPED.test(token);
}
function codeLine(text, at2, shape) {
  const seg = text.slice(at2, at2 + 200);
  const nl = seg.search(/\r?\n|\r/);
  const line = nl < 0 ? seg : seg.slice(0, nl);
  const off = CODE_BULLET.exec(line)?.[0].length ?? 0;
  let start = -1;
  let want = shape;
  const ends = [];
  for (const m of line.slice(off).matchAll(/[^\s,]+/g)) {
    const core = m[0].replace(/[.;]$/, "");
    if (want === null ? !accessCode(core) || PHONE_SHAPED.test(core) : !carried(core, want))
      return null;
    want ??= codeShape(core);
    if (start < 0)
      start = at2 + off + m.index;
    ends.push({ end: at2 + off + m.index + core.length, year: BARE_YEAR.test(core) });
  }
  return start < 0 || want === null ? null : { start, ends, shape: want };
}
function codeRun(text, end, shape) {
  const ends = [{ end, year: false }];
  let at2 = end;
  for (let n = 0;n < CODE_RUN_MAX; n += 1) {
    const same = /^[ \t]*[,;]?[ \t]*(?:(?:and|or|&)[ \t]+)?/.exec(text.slice(at2, at2 + 16))?.[0] ?? "";
    const from = at2 + same.length;
    const tok = ONE_CODE.exec(text.slice(from, from + 40));
    if (same.length > 0 && tok !== null && carried(tok[1], shape)) {
      const after = text.slice(from + tok[1].length, from + tok[1].length + 24);
      if (/^[ \t]+\p{L}/u.test(after) && !/^[ \t]+(?:and|or)(?![\p{L}\p{N}_])/u.test(after))
        break;
      at2 = from + tok[1].length;
      ends.push({ end: at2, year: BARE_YEAR.test(tok[1]) });
      continue;
    }
    const brk = /^[ \t]*[,;]?[ \t]*(?:\r?\n|\r)[ \t]*/.exec(text.slice(at2, at2 + 24));
    const next = brk === null ? null : codeLine(text, at2 + brk[0].length, shape);
    if (next === null)
      break;
    ends.push(...next.ends);
    at2 = next.ends[next.ends.length - 1].end;
  }
  while (ends.length > 1 && ends[ends.length - 1].year)
    ends.pop();
  return ends[ends.length - 1].end;
}
var PROSE_NAME = "(password|passwd|pasword|passwrod|passowrd|passcode|" + "(?:seed|recovery|mnemonic|backup|secret)[ -](?:phrase|words)|mnemonic|" + "pass[ -]?phrase|pass[ -]code|pin(?:[ -](?:code|number))?|pw|" + "pwd(?<=(?:my|our|your|his|her|their|the)[ \\t]+(?:[\\p{L}\\p{N}'\u2019-]{1,20}[ \\t]+)?pwd)|" + "pass(?<=(?:^|[\\n,;/|(])[ \\t]{0,8}pass)(?=[ \\t]*:)|" + `(?:${ACCESS_CODE_WORDS}|safe|entry|access|building|locker)[ -]codes?|` + "(?:locker|lock|safe|bike)[ -]comb(?:o|ination)|wi-?fi[ -]key|" + "contrase\xF1a|contrasena|mot de passe|mdp|passwort|kennwort|senha)";
var PROSE_BEFORE = "(?<![\\p{L}\\p{N}_])";
var PROSE_AFTER = "(?![\\p{L}\\p{N}_])";
var PROSE_VERB = "(?:is|iz|was|are|were|es|est|ist|war|\xE9|era)(?![\\p{L}\\p{N}])";
var PROSE_WORD = `(?:\\[REDACTED:(?:card-number|ssn)\\]|(?!${PROSE_VERB})[^\\s.,;:!?"'\`\u201C\u201D\u2018\u2019|[\\]]{1,40})`;
var PROSE_FOR = `[ \\t]+(?:for|to|on|of|at|in|with|from)[ \\t]+(?:${PROSE_WORD}[ \\t]+){0,3}${PROSE_WORD}`;
var PROSE_WHO = "[ \\t]+(?:i|we|you|they|he|she)[ \\t]+" + "(?:use|used|set|picked|chose|have|had|got|gave|sent|told|shared|made|created|mentioned|wrote)" + `(?:[ \\t]+(?:you|me|him|her|them|us))?(?:${PROSE_FOR})?`;
var PROSE_ASIDE = "[ \\t]*(?:,[ \\t]*\\p{L}[^,\\n]{0,40},|\\([ \\t]*\\p{L}[^)\\n]{0,40}\\))";
var PROSE_ADVERB = "(?:[ \\t]+(?:now|currently|still|just|actually|simply|literally|basically|probably|always|like|kinda|honestly)){0,3}";
var PROSE_CONNECTOR = "(" + "[ \\t]+" + PROSE_VERB + "(?:[ \\t]*:)?" + PROSE_ADVERB + "(?:[ \\t]+(?:set|changed|updated|reset)[ \\t]+to)?(?:[ \\t]+the[ \\t]+(?:word|phrase|string|number))?" + "|[ \\t]*['\u2019]s" + "|[ \\t]*:" + "|[ \\t]*(?:->|=>|\u2192)|[ \\t]+[-\u2013\u2014]|[ \\t]*\\||[ \\t]*,|[ \\t]*\\?(?:[ \\t]+it(?:['\u2019]s|[ \\t]+is))?" + "|(?<=\\b(?:change|changed|changing|set|reset|update|updated|switched)\\b[^\\n.]{0,40})[ \\t]+to" + "|(?=[ \\t\\r\\n]))" + "([ \\t]*(?:\\r?\\n[ \\t]*)?)";
var PROSE_GRAMMAR = new Set(("that this these those what which where when there here your their mine yours ours theirs " + "into onto from with without under inside behind about like than then also just only even " + "still again already never always often usually really quite very pretty kind sort none " + "some each every both either neither enough more most less least much many being been " + "something nothing anything everything someone somewhere elsewhere another other whatever " + "because cause unless until since while after before above below later gone back same kinda " + "four five seven eight nine three eleven twelve twenty thirty forty fifty sixty hundred " + "mein meine minha").split(/\s+/));
var PROSE_FUNCTION = new Set(("a an the i me my you your we our us it its he she him her his they them their to of in on at for from " + "with by if or and but so as than then when while because is are was were be been am do does did not no " + "can will would should could this that these those there here what which who whom where why how per via").split(/\s+/));
var PROSE_STOP = new Set(("required mandatory optional needed necessary wrong incorrect correct right invalid valid " + "empty blank missing null expired stale weak strong secure insecure safe unsafe good fine " + "okay great bad simple easy hard long short complex random unique default temporary weird " + "known unknown visible case sensitive loose stuck ready available unavailable plaintext cleartext " + "lowercase uppercase length strength hash complexity requirement requirements rule rules policy " + "format field expiry expiration manager hint prompt entropy history characters chars value salt " + "secret private public personal different new old current problem issue thing part step reset " + "change login sign see " + "falsch richtig leer erforderlich incorrecta incorrecto correcta correcto vac\xEDa vacia " + "obligatoria requerida faux fausse vide obligatoire errada vazia obrigat\xF3ria").split(/\s+/));
var PROSE_PARTICIPLE = new Set(("sent written kept shown stolen given read known hidden taken made held told found lost broken " + "chosen forgotten done seen bought paid built spent shot left meant drawn grown thrown worn torn " + "sworn bound wound hung stuck struck spun split shut spread cast").split(/\s+/));
var PROSE_PARTICIPLE_END = /^\p{L}{2,6}(?:written|stolen|given|shown|taken|chosen|broken|forgotten|hidden|known|made|done|sent|kept)$/iu;
var PROSE_SUFFIX = /^\p{L}+(?:ly|ed|ing|able|ible|less|ful|ous|ive|ic)$/iu;
var PROSE_ALGO = /^(?:md5|sha-?(?:1|2|3|224|256|384|512)|bcrypt|scrypt|argon2(?:id|i|d)?|pbkdf2|utf-?(?:8|16|32)(?:mb[34])?|ascii|base(?:32|64)|aes-?\d*|rsa|hmac|2fa|mfa|otp|totp|hotp)$/i;
var PROSE_PRODUCT = /^(?:1password|lastpass|keepass(?:xc)?|bitwarden|dashlane|nordpass|keeper|protonpass|enpass|roboform|okta|authy|vaultwarden)$/i;
var PROSE_MEASURE = /^(?:[+-]?\d+(?:[.,]\d+)?(?:ms|s|secs?|m|mins?|h|hrs?|d|kb|mb|gb|tb|k|x|px|%)|\d+\/\d+|v\d+(?:\.\d+)+)$/i;
var PW_VERSION = /^1\.(?:0|[1-9]\d?)(?:\.(?:0|[1-9]\d?)(?:-(?:alpha|beta|rc|next|canary|dev)[\d.-]*)?)?$/i;
var PROSE_FILLER = new Set("lol haha lmao btw tho though now ok okay right i iirc fyi please thanks".split(" "));
function describes(word) {
  const w = word.toLowerCase();
  if (PROSE_STOP.has(w) || PROSE_PARTICIPLE.has(w) || PROSE_PARTICIPLE_END.test(w) || PROSE_SUFFIX.test(w) || PROSE_ALGO.test(w))
    return true;
  const last = /-(\p{L}+)$/u.exec(w)?.[1];
  return last !== undefined && w.length > last.length + 1 && (PROSE_STOP.has(last) || PROSE_PARTICIPLE.has(last) || PROSE_SUFFIX.test(last));
}
function isProseWord(word) {
  const core = word.replace(/^[([{'"\u201C\u2018]+|[)\]}!'"\u201D\u2019]+$/g, "");
  if (core.length < 4)
    return true;
  if (PLAIN_WORDS.test(core) || PROSE_GRAMMAR.has(core.toLowerCase()))
    return true;
  if (describes(core) || PROSE_PRODUCT.test(core) || PROSE_MEASURE.test(core))
    return true;
  if (/^(?:~|\.{1,2})?[/]/.test(core) || core.includes("://"))
    return true;
  if (/^[$<{%]/.test(core))
    return true;
  return !/[\p{L}\p{N}]/u.test(core);
}
function secretShaped(word) {
  const t = word.replace(/^[*_([{'"\u201C\u2018`]+/u, "").replace(/[.,;:?!*_)\]}'"\u201D\u2019`|]+$/u, "");
  return /\d/.test(t) || /\p{L}/u.test(t) && /[^\p{L}\p{N}\-_.'\u2019/\\]/u.test(t);
}
function codeShaped(word) {
  return /[[\](){}<>=;]/.test(word) || /^[A-Za-z_$][\w$]*\.[A-Za-z_$][\w$.]*$/.test(word) && !/\.\d+$/.test(word) || CODE_REFERENCE.test(word);
}
function bracketed(word) {
  let t = word.slice(0, PROSE_QUOTE_REACH).replace(/^[*_([{'"\u201C\u2018`]+/u, "");
  for (;; ) {
    const end = t[t.length - 1] ?? "";
    const open = BRACKETS[end];
    if (/[.,;:?!*'"\u201D\u2019`|]/u.test(end) || open !== undefined && t.split(end).length > t.split(open).length)
      t = t.slice(0, -1);
    else
      break;
  }
  if (t.length < 4 || !/[[\](){}<>=;]/.test(t) || t.includes(REDACTION_MARK) || !/^\$\d/.test(t) && isProseWord(t))
    return null;
  if (NAME_AND_DIGITS.test(t))
    return t;
  if (!/\p{L}/u.test(t) || !/[\d@#!$%^&*~+?]/.test(t) || BRACKET_CODE.test(t))
    return null;
  if (/^[A-Za-z_$][A-Za-z_$.]*\([^)]*,$/.test(word))
    return null;
  const head = /^[\p{L}\p{N}-]+/u.exec(t)?.[0] ?? "";
  return describes(head) || PROSE_PRODUCT.test(head) || CODE_REFERENCE.test(t) ? null : t;
}
var BRACKETS = { ")": "(", "]": "[", "}": "{", ">": "<" };
var NAME_AND_DIGITS = /^(?!(?:String|Char|Text|Bytes?|Buffer|Array|Number|Integer|Int|Decimal|Float|Field|Column|Max|Min|Length|Limit|Size|Timeout|Port|Version|Line|Page|Step|Section|Error|Code|Table|Figure)[([{=])\p{Lu}\p{Ll}{2,}(?:\(\d{4,}\)|\[\d{4,}\]|\{\d{4,}\}|=\d{4,})$/u;
var BRACKET_CODE = /^[A-Za-z_$][A-Za-z_$.]*(?:[([{].*[)\]}](?:[.([].*)?|[([{<][A-Za-z_$.,]*|=[^\p{L}]*)$|=>|[=!<>]=|&&|\$\{|^<|["'`]/u;
function changedTo(text, nameEnd, name) {
  const to = /^[ \t]+to[ \t]+/.exec(text.slice(nameEnd, nameEnd + 16));
  const before = text.slice(Math.max(0, nameEnd - name.length - 48), nameEnd - name.length);
  if (to === null || !/\b(?:change|changed|changing|set|reset|update|updated|switched)\b[^\n.]*$/i.test(before))
    return null;
  return proseValue(text, nameEnd + to[0].length, name, to[0].replace(/[ \t]+$/, ""), " ");
}
var TOKEN_LEAD = /^[*_([{'"\u201C\u2018`]+/u;
var TOKEN_TRAIL = /[.,;:?!*_)\]}'"\u201D\u2019`|]+$/u;
var clean = (word) => word.replace(TOKEN_LEAD, "").replace(TOKEN_TRAIL, "");
function phraseRun(tokens) {
  if (tokens.length < 2 || tokens.length > 8)
    return false;
  if (PROSE_GRAMMAR.has(clean(tokens[0] ?? "").toLowerCase()))
    return false;
  let content = 0;
  for (const t of tokens) {
    const w = clean(t).toLowerCase();
    if (w.length === 0 || PROSE_FUNCTION.has(w) || PROSE_MEASURE.test(w) || codeShaped(w))
      return false;
    if (!PROSE_GRAMMAR.has(w) && !describes(w) && !PLAIN_WORDS.test(w))
      content += 1;
  }
  return content >= Math.min(3, tokens.length);
}
var QUOTE_CLOSE = { '"': '"', "\u201C": "\u201D", "\u2018": "\u2019", "'": "'", "`": "`" };
var CLAUSE_END = /[.,;!?:](?=[\s"'\u201D\u2019)*_]|$)|[ \t]+(?:[-\u2013\u2014]|and|but|so|or|then|because)(?=[ \t])|[)\]|]/u;
var PROSE_REACH = 160;
var PROSE_QUOTE_REACH = 64;
var PROSE_SKIP_SYMBOLS = 2;
var PROSE_SEED_WORDS = 24;
function proseValue(text, start, name, connector, gap) {
  const kind = connector.trim().toLowerCase();
  const lower = name.toLowerCase();
  const crossLine = gap.includes(`
`);
  const bare = kind === "";
  if (bare && lower === "pwd")
    return null;
  const wordConnector = bare || /^(?:is|iz|was|are|were|es|est|ist|war|\u00E9|era|['\u2019]s)\b|^to$/u.test(kind) || /^[-\u2013\u2014]$/.test(kind);
  if (wordConnector && !/[ \t]$/.test(connector + gap) && !crossLine)
    return null;
  if (text.startsWith(REDACTION_MARK, start))
    return null;
  const reach = text.slice(start, start + PROSE_REACH);
  const nl = reach.search(/\r?\n|\r/);
  const line = nl < 0 ? reach : reach.slice(0, nl);
  const combo = /comb(?:o|ination)$/.test(lower) || /codes?$/.test(lower) && !/^pass/.test(lower);
  const accessName = ACCESS_CODE_NAME.test(lower);
  const digitsOnly = /^pin/.test(lower) || combo || accessName;
  const seed = /^(?:seed|recovery|mnemonic|backup|secret)[ -]|^mnemonic$/.test(lower);
  if (/^(?:are|were)\b/.test(kind) && !accessName)
    return null;
  const weak = crossLine || bare || /^(?:[-\u2013\u2014]|->|=>|\u2192|\||,)$/.test(kind) || kind.startsWith("?") || lower === "pass";
  const plural = accessName && /codes$/.test(lower);
  if (accessName && crossLine && (plural || kind.endsWith(":"))) {
    const r = codeLine(text, start, null);
    if (r === null)
      return null;
    const last = r.ends[r.ends.length - 1].end;
    return [r.start, codeRun(text, last, r.shape)];
  }
  const dashOrLine = !bare && (/^[-\u2013\u2014]$/.test(kind) || crossLine && (wordConnector || kind.endsWith(":")));
  if ((!weak || dashOrLine) && !digitsOnly && !seed && (wordConnector || dashOrLine) && !/the[ \t]+(?:word|phrase|string|number)$/u.test(kind)) {
    const sent = /^[^\s"\u201C]+/u.exec(line)?.[0] ?? "";
    const value = bracketed(sent);
    const strong = value !== null && /\p{Ll}/u.test(value) && /\p{Lu}/u.test(value) && /\d/.test(value) && (!crossLine || line.trim() === sent);
    if (value !== null && (!weak || strong))
      return [start + sent.indexOf(value), start + sent.indexOf(value) + value.length];
  }
  const close = QUOTE_CLOSE[line[0] ?? ""];
  if (close !== undefined) {
    if (crossLine)
      return null;
    const closeRe = close === "'" ? /'(?![\p{L}\p{N}])/u : new RegExp(close === "`" ? "`" : close);
    const at2 = line.slice(1, PROSE_QUOTE_REACH + 1).search(closeRe);
    if (at2 < 0)
      return null;
    const inner = line.slice(1, at2 + 1).trim();
    if (inner.length < 4 || inner.startsWith(REDACTION_MARK))
      return null;
    if (codeShaped(inner) && (weak || digitsOnly || !wordConnector || /\s/.test(inner) || bracketed(inner) === null))
      return null;
    if (digitsOnly ? !(/^\d{4,12}[#*]?$/.test(inner) || accessName && accessCode(inner)) : weak && !secretShaped(inner))
      return null;
    if (!/\s/.test(inner) && isProseWord(inner))
      return null;
    return [start, start + at2 + 2];
  }
  const endAt = line.search(CLAUSE_END);
  const whole = (endAt < 0 ? line : line.slice(0, endAt)).replace(/[ \t]+$/, "");
  let skipped = 0;
  let from = 0;
  for (let i = 0;i < PROSE_SKIP_SYMBOLS; i += 1) {
    const m = /^[ \t]*(\S+)[ \t]+/u.exec(whole.slice(from));
    if (m === null || !/^(?:[*_~>#\u2022\u00B7-]+|[\p{Extended_Pictographic}\u{FE0F}\u{200D}]+)$/u.test(m[1] ?? ""))
      break;
    from += m[0].length;
    skipped += 1;
  }
  const clause = whole.slice(from);
  const vstart = start + from;
  const tokens = clause.split(/[ \t]+/).filter((t) => t.length > 0);
  const raw = tokens[0];
  if (raw === undefined)
    return null;
  const lead = TOKEN_LEAD.exec(raw)?.[0].length ?? 0;
  const first = raw.slice(lead).replace(TOKEN_TRAIL, "");
  if (first.length < 4 || first.startsWith(REDACTION_MARK) || codeShaped(first))
    return null;
  if (lower === "pw" && bare && !crossLine && skipped === 0 && PW_VERSION.test(first))
    return null;
  const one = [vstart + lead, vstart + lead + first.length];
  const next = clean(tokens[1] ?? "");
  if (crossLine && (tokens.length !== 1 || skipped > 0))
    return null;
  if (digitsOnly) {
    const digits = /^\d{4,12}[#*]?$/.test(first) && !(/^pin/.test(lower) && /[#*]$/.test(first));
    if (!digits && !(combo && /^\d{1,4}(?:[-\u2013]\d{1,4}){2,5}$/.test(first)) && !(accessName && accessCode(first)))
      return null;
    if (accessName && dateShaped(first))
      return null;
    if (/^(?:19|20)\d\d$/.test(first) && /^\p{Ll}+$/u.test(next) && !/^(?:for|to|on|at|in|is|was|and|or)$/.test(next))
      return null;
    if (!accessName || crossLine || !(plural || skipped > 0))
      return one;
    return [one[0], codeRun(text, one[1], codeShape(first))];
  }
  if (bare && !/\d/.test(first))
    return null;
  if (weak && !secretShaped(first))
    return null;
  if (seed && tokens.length >= 3 && tokens.length <= PROSE_SEED_WORDS && tokens.every((t) => /^\p{Ll}+$/u.test(clean(t)))) {
    return [vstart + lead, vstart + clause.replace(TOKEN_TRAIL, "").length];
  }
  if ((/phrase$|words$/.test(lower) || kind.endsWith(":")) && phraseRun(tokens)) {
    return [vstart + lead, vstart + clause.replace(TOKEN_TRAIL, "").length];
  }
  if (/the[ \t]+(?:word|phrase|string|number)$/u.test(kind)) {
    return PROSE_FUNCTION.has(first.toLowerCase()) || PROSE_GRAMMAR.has(first.toLowerCase()) ? null : one;
  }
  if (isProseWord(first))
    return null;
  if (/^\p{Lu}/u.test(first) && tokens.length > 1 && /^\p{Lu}[\p{L}\p{N}]*$/u.test(next)) {
    let n = 1;
    while (n < tokens.length && /^\p{Lu}[\p{L}\p{N}!#$%&*@]*$/u.test(tokens[n] ?? ""))
      n += 1;
    if (n < tokens.length && describes(clean(tokens[n] ?? "")))
      return null;
    const run = new RegExp(`^(?:\\S+[ \\t]+){${String(n - 1)}}\\S+`).exec(clause)?.[0] ?? raw;
    return [vstart + lead, vstart + run.replace(TOKEN_TRAIL, "").length];
  }
  if (/^\p{L}+$/u.test(first) && tokens.length > 1) {
    if (describes(next))
      return null;
    if (/^\p{Ll}+$/u.test(first) && !PROSE_FILLER.has(next.toLowerCase()))
      return null;
  }
  return one;
}
var NAME_WORD = "(?:password|passwd|pasword|passcode|passphrase|pin|pw|pwd)";
var NAME_NEARBY = new RegExp(`(?<![\\p{L}\\p{N}_])${NAME_WORD}(?![\\p{L}\\p{N}_])`, "iu");
var NAME_AFTER = new RegExp(`^[ \\t]*[,\u2014\u2013-]?[ \\t]*(?:the|my|our|your)[ \\t]+(?:[\\p{L}\\p{N}-]{1,20}[ \\t]+){0,2}${NAME_WORD}(?![\\p{L}\\p{N}_])`, "iu");
function nameInClause(text, from, to) {
  const before = text.slice(Math.max(0, from - 80), from);
  const cut = Math.max(...[".", ",", ";", "!", `
`].map((c) => before.lastIndexOf(c)));
  if (NAME_NEARBY.test(cut < 0 ? before : before.slice(cut + 1)))
    return true;
  const after = text.slice(to, to + 48);
  return NAME_AFTER.test(after.split(/\r?\n/)[0] ?? "");
}
function nameNear(text, from, to) {
  const lo = Math.max(0, from - 80);
  const before = text.slice(lo, from);
  const after = text.slice(to, to + 80);
  const b = before.lastIndexOf(`
`);
  const a = after.indexOf(`
`);
  const window = (b < 0 ? before : before.slice(b + 1)) + text.slice(from, to) + (a < 0 ? after : after.slice(0, a));
  return NAME_NEARBY.test(window);
}
function shapedToken(text, start) {
  if (text.startsWith(REDACTION_MARK, start))
    return null;
  const m = /^[^\s"'`\u201C\u201D]{4,64}/u.exec(text.slice(start, start + 65));
  if (m === null)
    return null;
  const candidate = m[0].replace(/[.,;:?)\]}]+$/, "");
  return candidate.length >= 4 && secretShaped(candidate) && !isProseWord(candidate) && !codeShaped(candidate) ? [start, start + candidate.length] : null;
}
var SECRET_FAMILIES = [
  {
    family: "card-number",
    re: /(?<!\d)\d/g,
    value: 0,
    extent: (m, text) => cardNumberAt(text, m.index),
    propagate: true,
    why: "A payment card number: issuer prefix, length and Luhn, and nothing beside it that says it is another number."
  },
  {
    family: "ssn",
    re: /(?<!\d)\d/g,
    value: 0,
    extent: (m, text) => ssnAt(text, m.index),
    propagate: true,
    why: "A US Social Security number: 3-2-4 with a valid area, group and serial, or nine digits the words beside them name."
  },
  {
    family: "private-key-block",
    re: /-----BEGIN [A-Z0-9 ]*PRIVATE KEY-----[\s\S]*?-----END [A-Z0-9 ]*PRIVATE KEY-----/g,
    value: 0,
    why: "PEM/OpenSSH private key, whole block."
  },
  {
    family: "private-key-header",
    re: /-----BEGIN [A-Z0-9 ]*PRIVATE KEY-----/g,
    value: 0,
    why: "A truncated key block is still a key block: never let the header through."
  },
  {
    family: "aws-access-key-id",
    re: /\b(?:AKIA|ASIA|AGPA|AIDA|AROA|ANPA|ANVA)[0-9A-Z]{16}\b/g,
    value: 0,
    why: "AWS key id prefixes."
  },
  {
    family: "aws-secret-access-key",
    re: new RegExp("(?<![A-Za-z0-9])((?:aws[_ \\t-]?secret[_ \\t-]?(?:access[_ \\t-]?)?key|secret[_ \\t-]?access[_ \\t-]?key)" + "(?:[ \\t]*\\[[^\\]\\n]{0,24}\\])?" + `(?:["']?\\]?[ \\t]*(?:[:=>]|,|\\|\\||\\?\\?)[ \\t]*["']?|["']?[ \\t]+["']?))` + NOT_REDACTED + "((?=[A-Za-z0-9/+=]{0,200}?[0-9/+])(?=[A-Za-z0-9/+=]{0,200}?[A-Za-z])[A-Za-z0-9/+=]{16,}" + "|(?=[A-Za-z]{0,39}[A-Z])(?=[A-Za-z]{0,39}[a-z])[A-Za-z]{40}(?![A-Za-z0-9/+=]))", "gi"),
    value: 2,
    propagate: true,
    why: "An AWS secret access key under its own name (env, credentials file, CLI, Dockerfile, code, JSON, XML)."
  },
  {
    family: "aws-secret-access-key",
    re: new RegExp(AWS_SECRET_TOKEN_AFTER_ID, "g"),
    value: 1,
    propagate: true,
    why: "An AWS secret access key written after its key id."
  },
  {
    family: "aws-secret-access-key",
    re: new RegExp(AWS_SECRET_TOKEN_BEFORE_ID, "g"),
    value: 1,
    propagate: true,
    why: "An AWS secret access key written before its key id."
  },
  {
    family: "google-api-key",
    re: /\bAIza[0-9A-Za-z_-]{30,}/g,
    value: 0,
    why: "The v1 incident's own shape (scar \xA77a): 3 live keys, 17 traces."
  },
  {
    family: "github-token",
    re: /\bgh[pousr]_[A-Za-z0-9]{16,}\b/g,
    value: 0,
    why: "GitHub PAT / OAuth / refresh token prefixes."
  },
  {
    family: "gitlab-token",
    re: /\bglpat-[A-Za-z0-9_-]{16,}/g,
    value: 0,
    why: "GitLab personal access token."
  },
  {
    family: "npm-token",
    re: /\bnpm_[A-Za-z0-9]{30,}\b/g,
    value: 0,
    why: "npm automation token."
  },
  {
    family: "slack-token",
    re: /\bxox[abprse]-[A-Za-z0-9-]{10,}/g,
    value: 0,
    why: "Slack bot/user/app tokens."
  },
  {
    family: "stripe-key",
    re: /\b[rs]k_(?:live|test)_[A-Za-z0-9]{10,}\b/g,
    value: 0,
    why: "Stripe secret/restricted keys."
  },
  {
    family: "model-provider-key",
    re: /\bsk-(?:ant-)?[A-Za-z0-9_-]{16,}/g,
    value: 0,
    why: "Anthropic / OpenAI style `sk-` keys."
  },
  {
    family: "jwt",
    re: /\beyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}(?![A-Za-z0-9_-])/g,
    value: 0,
    why: "A signed JWT is a bearer credential."
  },
  {
    family: "bearer-token",
    re: new RegExp(`\\bBearer\\s+${NOT_REDACTED}([A-Za-z0-9._~+/-]{16,}=*)`, "gi"),
    value: 1,
    why: "Authorization header pasted into a note."
  },
  {
    family: "url-credentials",
    re: new RegExp(`\\b([a-z]${SCHEME_TAIL}://[^\\s/:@]+):${NOT_REDACTED}([^\\s/@]+)@`, "gi"),
    value: 2,
    why: "user:password@host \u2014 connection strings are the classic silent leak."
  },
  {
    family: "url-path-token",
    re: new RegExp(`\\b[a-z]${SCHEME_TAIL}://[^\\s"'<>]{0,512}/` + "(?:login|logout|auth|magic|magic-?link|token|invite|reset|verify|otp|signin|sso|session)" + `[a-z-]*(?:/[a-z-]{1,24})?/${NOT_REDACTED}` + "(?![a-z]+(?:-[a-z]+)*(?![A-Za-z0-9_~-]))" + "([A-Za-z0-9_~-]{12,})(?![A-Za-z0-9_~-])", "gi"),
    value: 1,
    why: "A magic-login / invite / reset link carries its bearer token as a URL path " + "segment. The 2026-08-26 replay review found a live staff login link minted " + "whole (its Gap A: `url-credentials` only matches user:pass@host). Scoped to " + "auth-shaped path words so a commit hash in a repo URL does not fire it."
  },
  {
    family: "assigned-credential",
    re: new RegExp("(?<![A-Za-z0-9])(pgpassword|password|passwd|passcode|pwd|pw|passphrase|(?<=[A-Za-z0-9][_-])pass)\\b" + ASSIGNED_SEPARATOR + NOT_A_PLACEHOLDER + PASSWORD_VALUE, "gi"),
    value: 2,
    propagate: true,
    skip: isSetting,
    why: "A password under its own name, in any of the ways code and config spell it."
  },
  {
    family: "assigned-credential",
    re: new RegExp("(?<![A-Za-z0-9])(api[_-]?key|apikey|access[_-]?key|secret[_-]?key[_-]?base|secret[_-]?key|" + "client[_-]?secret|auth[_-]?token|access[_-]?token|refresh[_-]?token|session[_-]?token|" + "bearer[_-]?token|private[_-]?key|signing[_-]?key|session[_-]?key|secret|token|credentials?)\\b" + ASSIGNED_SEPARATOR + NOT_A_PLACEHOLDER + CREDENTIAL_VALUE, "gi"),
    value: 2,
    propagate: true,
    skip: isSetting,
    why: "The catch-all assignment form. Keeps the KEY NAME, redacts only the value: a name is not a claim (\xA73, the ops rule)."
  },
  {
    family: "assigned-credential",
    re: new RegExp("((?<=[a-z0-9])(?:Password|Passwd|Pwd|Passphrase|Secret|Token|ApiKey|SecretKey|AccessKey|PrivateKey|Credentials?)" + "|(?<![A-Za-z0-9])[A-Z][A-Z0-9]*(?:PASSWORD|PASSWD))\\b" + ASSIGNED_SEPARATOR + NOT_A_PLACEHOLDER + PASSWORD_VALUE, "g"),
    value: 2,
    propagate: true,
    skip: (value, match, name) => isSetting(value, match, name) || !/(?:password|passwd|pwd)$/i.test(name) && value.replace(/^["']|["']$/g, "").length < 6,
    why: "A credential under a camelCase or glued name."
  },
  {
    family: "assigned-credential",
    re: new RegExp("(?:(?<![A-Za-z0-9])|(?<=[_-]))(pin(?:[_-]?code)?|passcode)\\b" + ASSIGNED_SEPARATOR + NOT_A_PLACEHOLDER + `("\\d{4,12}"|'\\d{4,12}'|\\d{4,12})(?![\\w.])`, "gi"),
    value: 2,
    propagate: true,
    why: "A PIN under its own name."
  },
  {
    family: "assigned-credential",
    re: new RegExp("(?:(?<![A-Za-z0-9])|(?<=[A-Z0-9]_))(AUTH|BEARER)\\b" + "\\s*=\\s*" + NOT_A_PLACEHOLDER + CREDENTIAL_VALUE, "g"),
    value: 2,
    propagate: true,
    skip: isSetting,
    why: "A bare AUTH / BEARER environment variable."
  },
  {
    family: "password",
    re: new RegExp(PROSE_BEFORE + PROSE_NAME + PROSE_AFTER + `(?:${PROSE_FOR}|${PROSE_WHO}|${PROSE_ASIDE})?` + PROSE_CONNECTOR, "giu"),
    value: 0,
    extent: (m, text) => proseValue(text, m.index + m[0].length, m[1] ?? "", m[2] ?? "", m[3] ?? "") ?? changedTo(text, m.index + (m[1] ?? "").length, m[1] ?? ""),
    propagate: true,
    propagateIf: secretShaped,
    why: "A password, passcode, passphrase, seed phrase, PIN or door code named in a sentence."
  },
  {
    family: "password",
    re: /(?<![\p{L}\p{N}_])(?:it|that|one)(?:['\u2019]s|[ \t]+(?:is|was))[ \t]+/giu,
    value: 0,
    extent: (m, text) => {
      const r = shapedToken(text, m.index + m[0].length);
      return r !== null && nameInClause(text, m.index, r[1]) ? r : null;
    },
    propagate: true,
    propagateIf: secretShaped,
    why: "A password said as 'it's \u2026' in the clause that names it."
  },
  {
    family: "password",
    re: /(?<![\p{L}\p{N}_])(?:set|change|changed|reset|update|updated)[ \t]+(?:it|this|that)[ \t]+to[ \t]+/giu,
    value: 0,
    extent: (m, text) => {
      const r = shapedToken(text, m.index + m[0].length);
      if (r === null || !nameNear(text, m.index, r[1]))
        return null;
      if (/^\d+$/.test(text.slice(r[0], r[1]))) {
        const line = text.slice(m.index, Math.min(text.length, r[1] + 80)).split(/\r?\n/)[0] ?? "";
        if (!/(?<![\p{L}\p{N}_])(?:pin|passcode|code)(?![\p{L}\p{N}_])/iu.test(line))
          return null;
      }
      return r;
    },
    propagate: true,
    propagateIf: secretShaped,
    why: "A password set 'to \u2026' with its name on the same line."
  },
  {
    family: "password",
    re: /(?<![^\s"'(])[^\s"'`\u201C\u201D]{4,64}(?=[ \t]+(?:is|was)[ \t]+(?:my|our|the|your|his|her|their)[ \t]+(?:[\p{L}-]{1,20}[ \t]+){0,2}(?:password|passcode|passphrase|pin|pw)(?![\p{L}\p{N}_]))/giu,
    value: 0,
    extent: (m, text) => shapedToken(text, m.index),
    propagate: true,
    propagateIf: secretShaped,
    why: "A password said before its name."
  },
  {
    family: "password",
    re: new RegExp(`(?<![^\\s"'(])#?\\d[\\d\\-\u2013]{0,30}[#*]?(?=[ \\t]+(?:is|was)[ \\t]+(?:my|our|the|your|his|her|their)[ \\t]+(?:[\\p{L}-]{1,20}[ \\t]+){0,2}(?:${ACCESS_CODE_WORDS})[ -]code[ \\t]*(?:[.,;:!?)]|\\r?\\n|\\r|$|[ \\t](?:for|to|at|on|of|in|and|but|so|if|when|now|until)(?![\\p{L}\\p{N}_])))`, "giu"),
    value: 0,
    extent: (m) => accessCode(m[0]) && !/^(?:19|20)\d\d$/.test(m[0]) ? [m.index, m.index + m[0].length] : null,
    propagate: true,
    propagateIf: secretShaped,
    why: "A door, gate, alarm, keypad, garage or backup code said before its name."
  },
  {
    family: "named-credential",
    re: new RegExp(`(?<![\\p{L}\\p{N}_])${NAMED_KEY_NAME}(?:${NAMED_KEY_FOR})?(?:['\u2019]s|[ \\t]+(?:is|was)(?:[ \\t]*:)?|[ \\t]*[:=])[ \\t]*["'\`]?${NAMED_KEY_VALUE}`, "giu"),
    value: 1,
    skip: (v, match) => bareKey(match, v) && !keyShaped(v),
    why: "A key or token named in a sentence and given after it."
  },
  {
    family: "named-credential",
    re: new RegExp(`(?<![\\p{L}\\p{N}_])(?:here(?:['\u2019]s|[ \\t]+is|s)|this[ \\t]+is)[ \\t]+(?:the|my|our|your|an?)?[ \\t]*(?:[\\p{L}\\p{N}._-]{1,30}[ \\t]+){0,2}${NAMED_KEY_NAME}[ \\t]*[:=-]?[ \\t]*["'\`]?${NAMED_KEY_VALUE}`, "giu"),
    value: 1,
    skip: (v, match) => bareKey(match, v) && !keyShaped(v),
    why: "A key or token handed over as 'here's the key \u2026'."
  },
  {
    family: "named-credential",
    re: new RegExp(`(?<![^\\s"'(])${NAMED_KEY_VALUE}["'\`]?(?=[ \\t]+(?:as|is|was)[ \\t]+(?:the|my|our|your|an?)[ \\t]+(?:[\\p{L}\\p{N}._-]{1,30}[ \\t]+){0,2}${NAMED_KEY_NAME}(?![\\p{L}\\p{N}_])[ \\t]*(?:[.,;:!?)]|\\r?\\n|$|for(?![\\p{L}\\p{N}_])))`, "giu"),
    value: 1,
    skip: (v, match) => bareKey(match, v) && !keyShaped(v),
    why: "A key or token said before its name."
  }
];
function redactOne(text, p, hit, captured) {
  const re = new RegExp(p.re.source, p.re.flags);
  if (p.extent !== undefined)
    return redactByExtent(text, re, p, hit, captured);
  return text.replace(re, (...args) => {
    const match = String(args[0] ?? "");
    const mark = `[REDACTED:${p.family}]`;
    if (p.value === 0) {
      hit();
      captured?.(match);
      return mark;
    }
    const raw = args[p.value];
    const val = typeof raw === "string" ? raw : "";
    const name = typeof args[1] === "string" ? args[1] : "";
    if (val.length > 0 && p.skip?.(val, match, name) === true)
      return match;
    hit();
    if (val.length === 0)
      return mark;
    captured?.(val);
    const at2 = match.lastIndexOf(val);
    if (at2 < 0)
      return mark;
    return `${match.slice(0, at2)}${mark}${match.slice(at2 + val.length)}`;
  });
}
function redactByExtent(text, re, p, hit, captured) {
  const mark = `[REDACTED:${p.family}]`;
  let out = "";
  let from = 0;
  for (let m = re.exec(text);m !== null; m = re.exec(text)) {
    if (m[0].length === 0)
      re.lastIndex += 1;
    const range = p.extent?.(m, text) ?? null;
    if (range === null)
      continue;
    const [start, end] = range;
    if (start < from || end <= start || end > text.length)
      continue;
    hit();
    const value = text.slice(start, end);
    if (p.propagateIf === undefined || p.propagateIf(value))
      captured?.(value);
    out += text.slice(from, start) + mark;
    from = end;
    if (re.lastIndex < end)
      re.lastIndex = end;
  }
  return from === 0 ? text : out + text.slice(from);
}
function unquote(value) {
  return /^(["']).*\1$/s.test(value) ? value.slice(1, -1) : value.replace(/[,;]+$/, "");
}
function propagatable(value) {
  if (value.length < 8 || /\s/.test(value))
    return false;
  return /\d/.test(value) || /[a-z]/.test(value) && /[A-Z]/.test(value) || /[^A-Za-z0-9._-]/.test(value);
}
var COPY_FENCE = /[A-Za-z0-9+]/;
function replaceLiteral(text, value, mark) {
  let out = "";
  let from = 0;
  for (let at2 = text.indexOf(value);at2 !== -1; at2 = text.indexOf(value, at2 + 1)) {
    if (at2 < from)
      continue;
    const before = at2 > 0 ? text[at2 - 1] ?? "" : "";
    const after = text[at2 + value.length] ?? "";
    if (COPY_FENCE.test(before) || COPY_FENCE.test(after))
      continue;
    out += text.slice(from, at2) + mark();
    from = at2 + value.length;
  }
  return from === 0 ? text : out + text.slice(from);
}
function stripRedactions(text) {
  return text.replace(new RegExp(REDACTION_RE.source, REDACTION_RE.flags), " ");
}
function scanSecrets(text, site = "body") {
  const counts = new Map;
  const bump = (family) => {
    counts.set(family, (counts.get(family) ?? 0) + 1);
  };
  const spread = new Map;
  let out = text;
  for (const p of SECRET_FAMILIES) {
    out = redactOne(out, p, () => bump(p.family), p.propagate === true ? (value) => {
      const set = spread.get(p.family) ?? new Set;
      set.add(value);
      spread.set(p.family, set);
    } : undefined);
  }
  if (spread.size > 0) {
    const familyOf = new Map;
    for (const [family, values] of spread) {
      for (const value of values) {
        const bare = unquote(value);
        if (propagatable(bare))
          familyOf.set(bare, family);
      }
    }
    for (const [value, family] of [...familyOf.entries()].sort((a, b) => b[0].length - a[0].length)) {
      out = replaceLiteral(out, value, () => {
        bump(family);
        return `[REDACTED:${family}]`;
      });
    }
  }
  const findings = [...counts.entries()].map(([family, count]) => ({
    family,
    count,
    site
  }));
  const residue = stripRedactions(out).replace(/[^\p{L}\p{N}]/gu, "");
  return {
    redacted: out,
    findings,
    fired: findings.length > 0,
    emptyAfterRedaction: findings.length > 0 && residue.length === 0
  };
}
function redactSecrets(text) {
  return scanSecrets(text).redacted;
}
function redactedTo(text, max) {
  const whole = redactSecrets(text);
  if (whole.length <= max)
    return whole;
  const cut = whole.slice(0, max);
  const at2 = cut.lastIndexOf("[");
  return at2 !== -1 && whole.startsWith(REDACTION_MARK, at2) && !cut.includes("]", at2) ? cut.slice(0, at2) : cut;
}
function takenOut(text) {
  const { fired, redacted } = scanSecrets(text);
  if (!fired)
    return [];
  const between = redacted.split(new RegExp(REDACTION_RE.source, REDACTION_RE.flags));
  const values = [];
  let at2 = between[0].length;
  between.slice(1).forEach((piece, n) => {
    const to = n === between.length - 2 ? text.length - piece.length : text.indexOf(piece, at2 + 1);
    if (to < at2)
      return;
    values.push(text.slice(at2, to).trim());
    at2 = to + piece.length;
  });
  return values.filter((v) => v.length >= 4);
}
function withoutValues(words2, values) {
  let out = words2;
  for (const v of values) {
    const exact = v.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    out = out.replace(new RegExp(`(?<![\\p{L}\\p{N}])${exact}(?![\\p{L}\\p{N}])`, "giu"), () => TAKEN);
    const digits = v.replace(/\D/g, "");
    if (digits.length >= 9 && /^[\d .\u2013\u2014-]+$/.test(v))
      out = out.replace(/\d[\d .\u2013\u2014-]{7,}\d/g, (run) => run.replace(/\D/g, "") === digits ? TAKEN : run);
  }
  return out;
}
var TAKEN = `${REDACTION_MARK}value]`;
var TITLE_JOINS = new Set("vs versus from to and or of for the an is was in on at by with as my our your his her their its not than then no number numbers num card cards ssn ssns".split(" "));
function redactTitle(title, text = "") {
  const scan = scanSecrets(title === "" ? "" : withoutValues(title, takenOut(text)), "handle");
  if (!scan.fired && scan.redacted === title)
    return title;
  const rest = stripRedactions(scan.redacted).replace(/[([{"'`]\s*[)\]}"'`]/g, " ").replace(/\s+/g, " ").replace(/ (?=[)\]}:;,.])/g, "").replace(/^[\s:;,.=#|/\u2013\u2014-]+|[\s:;,=#|/\u2013\u2014-]+$/g, "");
  return (rest.match(/\p{L}{2,}/gu) ?? []).some((w) => !TITLE_JOINS.has(w.toLowerCase())) ? redactSecrets(rest) : "";
}
var NUMBER_FAMILIES = new Set(["card-number", "ssn"]);
function containsSecret(text) {
  return scanSecrets(text).fired;
}

// src/core/self/page.ts
var SELF_PAGE_ROLE = "page";
var SELF_PAGE_REVISED_EVENT = "self.page.revised";
var SELF_PAGE_REFUSED_EVENT = "self.page.refused";
var SELF_PAGE_AUTHORS = ["session", "owner", "writer", "reflection"];
var PAGE_CORE_HEADING = "Core";
var PAGE_LATELY_HEADING = "Lately";
var PAGE_TEMPLATE = [
  `## ${PAGE_CORE_HEADING}`,
  "",
  "Still forming.",
  "",
  `## ${PAGE_LATELY_HEADING}`,
  "",
  "Still forming.",
  ""
].join(`
`);
var PAGE_TITLE = "Who I am";
var PAGE_CLEARED_BODY = "This page has been cleared. Nothing stands here now; what it used to say is kept in this row's versions.";
var PAGE_META_CLEARED = "cleared";
function clearedMarker(meta) {
  const raw = meta[PAGE_META_CLEARED];
  if (typeof raw !== "object" || raw === null || Array.isArray(raw))
    return null;
  const rec = raw;
  return {
    on: typeof rec["on"] === "string" ? rec["on"] : "",
    reason: typeof rec["reason"] === "string" ? rec["reason"] : ""
  };
}
var PAGE_META_REVISED_ON = "revisedOn";
var PAGE_META_REVISED_DAY = "revisedDay";
var PAGE_META_BY = "by";
var PAGE_META_REASON = "reason";
var PAGE_META_SHORT = "short";
function shortOf(meta, body) {
  const raw = meta[PAGE_META_SHORT];
  if (typeof raw !== "object" || raw === null || Array.isArray(raw))
    return null;
  const rec = raw;
  const text = rec["body"];
  const of = rec["of"];
  if (typeof text !== "string" || text.trim().length === 0 || typeof of !== "string")
    return null;
  if (of !== hashText(body))
    return null;
  return { body: text, bytes: byteLengthOf(text) };
}
function findPageRow(store) {
  for (const id of store.list({ type: "schema", kind: "self", archived: false })) {
    try {
      if (store.readProse(id).meta["role"] === SELF_PAGE_ROLE)
        return id;
    } catch {
      continue;
    }
  }
  return null;
}
function isSelfPageRow(store, id) {
  const row = store.row(id);
  if (row === undefined || row.type !== "schema" || row.kind !== "self")
    return false;
  try {
    return store.readProse(id).meta["role"] === SELF_PAGE_ROLE;
  } catch {
    return false;
  }
}
function readSelfPage(store) {
  const id = findPageRow(store);
  if (id === null)
    return null;
  let doc;
  try {
    doc = store.readProse(id);
  } catch {
    return null;
  }
  if (clearedMarker(doc.meta) !== null)
    return null;
  const row = store.row(id);
  const by = doc.meta[PAGE_META_BY];
  const revisedDay = doc.meta[PAGE_META_REVISED_DAY];
  const revisedOn = doc.meta[PAGE_META_REVISED_ON];
  const reason = doc.meta[PAGE_META_REASON];
  return {
    id,
    body: doc.body,
    bytes: byteLengthOf(doc.body),
    revisedOn: typeof revisedOn === "string" ? revisedOn : "",
    revisedDay: typeof revisedDay === "number" ? revisedDay : null,
    by: isAuthor(by) ? by : null,
    reason: typeof reason === "string" && reason.length > 0 ? reason : null,
    version: row?.revision ?? 0,
    short: shortOf(doc.meta, doc.body),
    trace: traceOf(doc.meta, doc.body)
  };
}
function isAuthor(v) {
  return typeof v === "string" && SELF_PAGE_AUTHORS.includes(v);
}
function byteLengthOf(s) {
  return new TextEncoder().encode(s).length;
}
var REVISED_LINE_MAX_CHARS = 160;
var REVISED_DATE = String.raw`(?:(?:\d{4}-\d{1,2}-\d{1,2}|\d{1,2}[/.]\d{1,2}[/.]\d{2,4}|(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+(?:\d{4}|\d{1,2}))(?!\d)|(?:\d{1,2}\s+(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*|today|tonight|yesterday)(?![a-z]))`;
var REVISED_OPENING = new RegExp(String.raw`^last\s+revised\b[\s:,(*_\-\u2013\u2014]*(?:on\s+)?(?:by\s+[^,;:\n]{1,48}?[\s,]+(?:on\s+)?)?${REVISED_DATE}`, "iu");
var LIST_ENTRY = /^\s*(?:[-*+]|\d+[.)])\s+/u;
var FENCE = /^\s{0,3}(?:```|~~~)/u;
function isRevisedLine(line) {
  const t = line.trim();
  if (t.length === 0 || t.length > REVISED_LINE_MAX_CHARS)
    return false;
  return REVISED_OPENING.test(t.replace(/^[>(\[*_\s\-\u2013\u2014]+/u, ""));
}
function stripRevisedLines(body) {
  const lines = body.split(`
`);
  let fenced = false;
  const dateline = lines.map((l) => {
    if (FENCE.test(l)) {
      fenced = !fenced;
      return false;
    }
    return !fenced && isRevisedLine(l);
  });
  const beside = (i) => [i - 1, i + 1].filter((j) => j >= 0 && j < lines.length && (lines[j] ?? "").trim() !== "");
  const kept = (i) => beside(i).some((j) => dateline[j] === true) || LIST_ENTRY.test(lines[i] ?? "") && beside(i).some((j) => LIST_ENTRY.test(lines[j] ?? ""));
  const out = [];
  let stripped = 0;
  for (let i = 0;i < lines.length; i++) {
    const line = lines[i] ?? "";
    if (dateline[i] !== true || kept(i)) {
      out.push(line);
      continue;
    }
    stripped += 1;
    const before = out[out.length - 1];
    if ((before === undefined || before.trim() === "") && (lines[i + 1] ?? "x").trim() === "")
      i += 1;
  }
  return stripped === 0 ? { body, stripped: 0 } : { body: out.join(`
`).trim(), stripped };
}
var HEADING = /^(#{1,6})(?:[ \t]+(\S.*?)|[ \t]*(core|lately))[ \t]*#*[ \t]*$/i;
function pageSections(body) {
  const lines = body.split(`
`);
  const starts = [];
  lines.forEach((line, i) => {
    const m = HEADING.exec(line.trimEnd());
    if (m !== null)
      starts.push({ line: i, heading: (m[2] ?? m[3] ?? "").trim(), level: (m[1] ?? "").length });
  });
  if (starts.length === 0) {
    return { core: "", lately: "", preamble: body.trim(), headed: false, sections: [] };
  }
  const sections = starts.map((s, i) => {
    const end = starts[i + 1]?.line ?? lines.length;
    return { heading: s.heading, level: s.level, body: lines.slice(s.line + 1, end).join(`
`).trim() };
  });
  const named = (name) => sections.find((s) => s.heading.toLowerCase() === name.toLowerCase())?.body ?? "";
  return {
    core: named(PAGE_CORE_HEADING),
    lately: named(PAGE_LATELY_HEADING),
    preamble: lines.slice(0, starts[0]?.line ?? 0).join(`
`).trim(),
    headed: true,
    sections
  };
}
var OUTLINE_SENTENCE_MAX_BYTES = 480;
var ABBREVIATIONS = new Set(["e.g", "i.e", "etc", "vs", "mr", "mrs", "ms", "dr", "st", "no", "cf", "approx"]);
var SENTENCE_END = /[.!?]["'\u201D\u2019)\]*_]*(?=\s|$)/gu;
function firstSentence(text) {
  const para = text.split(/\n\s*\n/).map((p) => p.trim()).find((p) => p.length > 0);
  if (para === undefined)
    return null;
  const lines = para.split(`
`).map((l) => l.trim());
  const first = lines[0] ?? "";
  const block = [];
  if (LIST_ENTRY.test(first))
    block.push(first.replace(LIST_ENTRY, ""));
  else {
    for (const l of lines) {
      if (LIST_ENTRY.test(l))
        break;
      block.push(l);
    }
  }
  const flat = block.join(" ").replace(/\s+/g, " ").trim();
  if (flat.length === 0)
    return null;
  let sentence = null;
  for (const m of flat.matchAll(SENTENCE_END)) {
    const end = (m.index ?? 0) + m[0].length;
    const before = flat.slice(0, m.index ?? 0);
    const word = (/(\S+)$/.exec(before)?.[1] ?? "").toLowerCase().replace(/^[("'\u201C\u2018*_]+/u, "");
    if (m[0].startsWith(".") && (ABBREVIATIONS.has(word) || /^[a-z]$/i.test(word)))
      continue;
    sentence = flat.slice(0, end);
    break;
  }
  const out = sentence ?? (LIST_ENTRY.test(first) ? flat : first.replace(/\s+/g, " "));
  if (out.length === 0 || byteLengthOf(out) > OUTLINE_SENTENCE_MAX_BYTES)
    return null;
  return out;
}
function pageOutline(body) {
  const parts = pageSections(body);
  const lead = firstSentence(parts.preamble);
  if (!parts.headed)
    return { lead, entries: [] };
  const levels = parts.sections.map((s) => s.level);
  const level = levels.includes(2) ? 2 : Math.min(...levels);
  return {
    lead,
    entries: parts.sections.filter((s) => s.level === level && s.heading.length > 0).map((s) => ({ heading: `${"#".repeat(s.level)} ${s.heading}`, sentence: firstSentence(s.body) }))
  };
}
function outlineText(outline) {
  const lines = [];
  if (outline.lead !== null)
    lines.push(outline.lead);
  for (const e of outline.entries) {
    lines.push(e.heading);
    if (e.sentence !== null)
      lines.push(e.sentence);
  }
  return lines.length === 0 ? null : lines.join(`
`);
}
function headingsText(outline) {
  return outline.entries.length === 0 ? null : outline.entries.map((e) => e.heading).join(`
`);
}
var PAGE_META_TRACE = "trace";
function sentencesOf2(flat) {
  const out = [];
  let from = 0;
  for (const m of flat.matchAll(SENTENCE_END)) {
    const at2 = m.index ?? 0;
    const word = (/(\S+)$/.exec(flat.slice(from, at2))?.[1] ?? "").toLowerCase().replace(/^[("'\u201C\u2018*_]+/u, "");
    if (m[0].startsWith(".") && (ABBREVIATIONS.has(word) || /^[a-z]$/i.test(word)))
      continue;
    const s = flat.slice(from, at2 + m[0].length).trim();
    if (s.length > 0)
      out.push(s);
    from = at2 + m[0].length;
  }
  const rest = flat.slice(from).trim();
  if (rest.length > 0)
    out.push(rest);
  return out;
}
function pageClaims(body) {
  const blocks = [];
  let cur = [];
  let fenced = false;
  const flush = () => {
    const flat = cur.join(" ").replace(/\s+/g, " ").trim();
    if (flat.length > 0)
      blocks.push(flat);
    cur = [];
  };
  for (const raw of body.split(`
`)) {
    if (FENCE.test(raw)) {
      flush();
      fenced = !fenced;
      continue;
    }
    if (fenced)
      continue;
    const line = raw.trim();
    if (line.length === 0 || HEADING.test(raw.trimEnd())) {
      flush();
      continue;
    }
    const quoted = line.replace(/^>\s?/u, "");
    if (LIST_ENTRY.test(quoted)) {
      flush();
      cur.push(quoted.replace(LIST_ENTRY, ""));
      continue;
    }
    cur.push(quoted);
  }
  flush();
  return blocks.flatMap(sentencesOf2);
}
function cutSentences(body, drop) {
  const lines = body.split(`
`);
  const out = [];
  let cut = 0;
  let fenced = false;
  let i = 0;
  const plain2 = (raw) => raw.trim().length > 0 && !FENCE.test(raw) && !HEADING.test(raw.trimEnd());
  const entry = (raw) => LIST_ENTRY.test(raw.trim().replace(/^>\s?/u, ""));
  while (i < lines.length) {
    const raw = lines[i];
    if (FENCE.test(raw)) {
      fenced = !fenced;
      out.push(raw);
      i += 1;
      continue;
    }
    if (fenced || !plain2(raw)) {
      out.push(raw);
      i += 1;
      continue;
    }
    let j = i + 1;
    while (j < lines.length && plain2(lines[j]) && !entry(lines[j]))
      j += 1;
    const block = lines.slice(i, j);
    const first = block[0].trim();
    const quote = /^>\s?/u.test(first) ? "> " : "";
    const mark = LIST_ENTRY.exec(first.replace(/^>\s?/u, ""))?.[0].trim() ?? "";
    const indent = /^\s*/.exec(block[0])?.[0] ?? "";
    const sentences = pageClaims(block.join(`
`));
    const keep = sentences.filter((s) => !drop(s));
    if (keep.length === sentences.length) {
      out.push(...block);
    } else {
      cut += sentences.length - keep.length;
      if (keep.length > 0)
        out.push(`${indent}${quote}${mark === "" ? "" : `${mark} `}${keep.join(" ")}`);
    }
    i = j;
  }
  if (cut === 0)
    return { body, cut };
  const tidy = [];
  for (const l of out) {
    if (l.trim().length === 0 && (tidy.length === 0 || tidy[tidy.length - 1].trim().length === 0))
      continue;
    tidy.push(l);
  }
  while (tidy.length > 0 && tidy[tidy.length - 1].trim().length === 0)
    tidy.pop();
  return { body: tidy.join(`
`), cut };
}
function claimNorm(text) {
  return text.replace(/[*_`]/g, "").replace(/[\u201C\u201D]/g, '"').replace(/[\u2018\u2019]/g, "'").replace(/\s+/g, " ").trim().toLowerCase();
}
function claimKey(sentence) {
  return hashText(claimNorm(sentence));
}
var CLAIM_PREFIX_MIN_CHARS = 24;
function traceFor(body, input) {
  const sentences = pageClaims(body);
  const keys = sentences.map(claimKey);
  const norms = sentences.map(claimNorm);
  const whole = [...new Set(input.cites)];
  if (input.claims === undefined || input.claims === null) {
    return { trace: { of: hashText(body), cites: whole, claims: null }, claims: sentences.length, cited: 0, unmatched: 0 };
  }
  const behind = new Map;
  let unmatched = 0;
  for (const c of input.claims) {
    const hit = [];
    if (typeof c.of === "string") {
      keys.forEach((k, i) => {
        if (k === c.of)
          hit.push(i);
      });
    } else if (typeof c.text === "string") {
      for (const part of pageClaims(c.text).map(claimNorm)) {
        if (part.length === 0)
          continue;
        const free = (i) => !hit.includes(i);
        const exact = norms.findIndex((n, i) => n === part && free(i));
        const at2 = exact >= 0 ? exact : part.length >= CLAIM_PREFIX_MIN_CHARS ? norms.findIndex((n, i) => n.startsWith(part) && free(i)) : -1;
        if (at2 >= 0)
          hit.push(at2);
      }
    }
    if (hit.length === 0) {
      unmatched += 1;
      continue;
    }
    for (const i of hit) {
      const set = behind.get(i) ?? new Set;
      for (const id of c.cites)
        set.add(id);
      behind.set(i, set);
    }
  }
  const claims = [...behind.entries()].filter(([, set]) => set.size > 0).sort((a, b) => a[0] - b[0]).map(([i, set]) => ({ of: keys[i], cites: [...set] }));
  for (const c of claims)
    for (const id of c.cites)
      if (!whole.includes(id))
        whole.push(id);
  return { trace: { of: hashText(body), cites: whole, claims }, claims: sentences.length, cited: claims.length, unmatched };
}
function storedTraceOf(meta, body) {
  const raw = meta[PAGE_META_TRACE];
  if (typeof raw !== "object" || raw === null || Array.isArray(raw))
    return null;
  const rec = raw;
  if (rec["of"] !== hashText(body))
    return null;
  const ids = (v) => Array.isArray(v) ? v.filter((x) => typeof x === "string") : [];
  const claims = Array.isArray(rec["claims"]) ? rec["claims"].filter((c) => typeof c === "object" && c !== null && typeof c["of"] === "string").map((c) => ({ of: c["of"], cites: ids(c["cites"]) })) : null;
  return { of: rec["of"], cites: ids(rec["cites"]), claims };
}
function traceOf(meta, body) {
  const stored = storedTraceOf(meta, body);
  if (stored === null)
    return null;
  if (stored.claims === null)
    return { cites: stored.cites, claims: null };
  const byKey = new Map(stored.claims.map((c) => [c.of, c.cites]));
  return { cites: stored.cites, claims: pageClaims(body).map((text) => ({ text, cites: byKey.get(claimKey(text)) ?? [] })) };
}
function laneBlocks(body) {
  const out = [{ heading: "", lines: [] }];
  let fenced = false;
  let inCore = 0;
  for (const line of body.split(`
`)) {
    if (FENCE.test(line))
      fenced = !fenced;
    const m = fenced ? null : HEADING.exec(line.trimEnd());
    const level = m === null ? 0 : (m[1] ?? "").length;
    if (m !== null && (inCore === 0 || level <= inCore)) {
      const heading = (m[2] ?? m[3] ?? "").trim();
      inCore = heading.toLowerCase() === PAGE_CORE_HEADING.toLowerCase() ? Math.max(2, level) : 0;
      out.push({ heading, lines: [line] });
      continue;
    }
    out[out.length - 1].lines.push(line);
  }
  return out;
}
var isCoreBlock = (b) => b.heading.toLowerCase() === PAGE_CORE_HEADING.toLowerCase();
var blockText = (b) => b === undefined ? "" : b.lines.join(`
`).trim();
function joinBlocks(bs, brought) {
  const lines = [];
  bs.forEach((b, i) => {
    if (b !== brought) {
      lines.push(...b.lines);
      return;
    }
    const own = [...b.lines];
    while (own.length > 0 && own[own.length - 1].trim().length === 0)
      own.pop();
    if (lines.length > 0 && lines[lines.length - 1].trim().length > 0)
      lines.push("");
    lines.push(...own);
    if (i < bs.length - 1)
      lines.push("");
  });
  return lines.join(`
`).trim();
}
function splicePageLane(sent, current, lane) {
  if (current === null || current.trim().length === 0)
    return { body: sent, kept: [], empty: false };
  const now = laneBlocks(current);
  const got = laneBlocks(sent);
  const nowCore = coreGroup(now);
  if (lane === "writer") {
    if (nowCore === null)
      return { body: sent, kept: [], empty: false };
    const gotCore = coreGroup(got);
    if (gotCore !== null && blockText(gotCore) === blockText(nowCore))
      return { body: sent, kept: [], empty: false };
    return { body: joinBlocks(withCore(got, nowCore), nowCore), kept: [PAGE_CORE_HEADING], empty: false };
  }
  const headed = got.length > 1;
  const sentCore = headed ? coreGroup(got) : { heading: PAGE_CORE_HEADING, lines: [`## ${PAGE_CORE_HEADING}`, "", sent.trim()] };
  if (sentCore === null || sentCore.lines.slice(1).join(`
`).trim().length === 0)
    return { body: current, kept: [], empty: true };
  const core = { heading: PAGE_CORE_HEADING, lines: [`## ${PAGE_CORE_HEADING}`, ...sentCore.lines.slice(1)] };
  const kept = [];
  if (headed) {
    for (const b of got) {
      if (isCoreBlock(b) || blockText(b).length === 0)
        continue;
      const theirs = now.find((n) => n.heading.toLowerCase() === b.heading.toLowerCase());
      if (blockText(b) !== blockText(theirs))
        kept.push(b.heading === "" ? "the words before the first heading" : b.heading);
    }
  }
  if (nowCore !== null && now.filter(isCoreBlock).length === 1 && blockText(nowCore) === blockText(core))
    return { body: current, kept, empty: false };
  return { body: joinBlocks(withCore(now, core), core), kept, empty: false };
}
function coreBytes(body) {
  if (body === null)
    return 0;
  const core = coreGroup(laneBlocks(body));
  return core === null ? 0 : byteLengthOf(core.lines.join(`
`).trim());
}
function coreClaims(body) {
  if (body === null)
    return [];
  const core = coreGroup(laneBlocks(body));
  return core === null ? [] : pageClaims(core.lines.slice(1).join(`
`));
}
function coreGroup(bs) {
  const cs = bs.filter(isCoreBlock);
  if (cs.length === 0)
    return null;
  const lines = [];
  for (const b of cs) {
    const own = [...b.lines];
    while (own.length > 0 && own[own.length - 1].trim().length === 0)
      own.pop();
    if (lines.length > 0)
      lines.push("");
    lines.push(...own);
  }
  return { heading: PAGE_CORE_HEADING, lines };
}
function withCore(bs, core) {
  const first = bs.findIndex(isCoreBlock);
  const rest = bs.filter((b) => !isCoreBlock(b));
  const at2 = first < 0 ? 1 : bs.slice(0, first).filter((b) => !isCoreBlock(b)).length;
  return [...rest.slice(0, at2), core, ...rest.slice(at2)];
}
function carryTrace(body, next, prev) {
  if (prev === null || prev.claims === null || prev.claims.length === 0)
    return { trace: next, carried: 0 };
  const before = new Map(prev.claims.map((c) => [c.of, c.cites]));
  const own = new Map((next?.claims ?? []).map((c) => [c.of, c.cites]));
  const claims = [];
  const seen = new Set;
  let carried2 = 0;
  for (const key of pageClaims(body).map(claimKey)) {
    if (seen.has(key))
      continue;
    seen.add(key);
    const mine = own.get(key);
    if (mine !== undefined && mine.length > 0) {
      claims.push({ of: key, cites: mine });
      continue;
    }
    const theirs = before.get(key);
    if (theirs !== undefined && theirs.length > 0) {
      claims.push({ of: key, cites: theirs });
      carried2 += 1;
    }
  }
  if (carried2 === 0)
    return { trace: next, carried: 0 };
  const whole = [...next?.cites ?? []];
  for (const c of claims)
    for (const id of c.cites)
      if (!whole.includes(id))
        whole.push(id);
  return { trace: { of: hashText(body), cites: whole, claims }, carried: carried2 };
}

// src/core/self/set-down.ts
var SET_DOWN_TAG = "set down";
var SET_DOWN_HANDLE = "set down";
var SET_DOWN_META = "setDown";
var SET_DOWN_EVENT = "self.page.set_down";
var SET_DOWN_TOLD_KEY = "self.set_down.told";
var SET_DOWN_BACK_EVENT = "self.page.brought_back";
var UNNAMED_WHY = "set down, unnamed";
var UNSURE_WHY = "set down, unnamed (maybe reworded)";
function pageSentences(body) {
  const s = pageSections(body);
  if (!s.headed)
    return pageClaims(body).map((text) => ({ text, section: "" }));
  const out = pageClaims(s.preamble).map((text) => ({ text, section: "" }));
  for (const sec of s.sections)
    for (const text of pageClaims(sec.body))
      out.push({ text, section: sec.heading });
  return out;
}
function shareOf(of, inWords) {
  if (of.size === 0)
    return 0;
  let hit = 0;
  for (const w of of)
    if (inWords.has(w))
      hit += 1;
  return hit / of.size;
}
function bestRun(words2, page, window) {
  let best = { share: 0, match: null };
  for (let i = 0;i < page.length; i += 1) {
    const run = new Set;
    const texts = [];
    for (let k = 0;k < window && i + k < page.length; k += 1) {
      const s = page[i + k];
      if (s === undefined)
        break;
      for (const w of s.words)
        run.add(w);
      texts.push(s.text);
      const share = shareOf(words2, run);
      if (share > best.share)
        best = { share, match: texts.join(" ") };
    }
  }
  return best;
}
function fold(text) {
  return text.replace(/[*_`]/g, "").replace(/[\u201C\u201D]/g, '"').replace(/[\u2018\u2019]/g, "'").replace(/\s+/g, " ").trim().toLowerCase();
}
function names(named, sentence) {
  if (claimKey(named) === claimKey(sentence))
    return true;
  const a = fold(named).replace(/[.!?\u2026"]+$/u, "");
  const b = fold(sentence).replace(/[.!?\u2026"]+$/u, "");
  if (a.length >= CLAIM_PREFIX_MIN_CHARS && b.startsWith(a))
    return true;
  if (b.length >= CLAIM_PREFIX_MIN_CHARS && a.startsWith(b))
    return true;
  return shareOf(contentWords(sentence), contentWords(named)) >= SET_DOWN_LIMITS.NEAR_SHARE;
}
function accountOf(why) {
  if (/^\s*fold/i.test(why))
    return "folded";
  if (/^\s*re-?word/i.test(why))
    return "reworded";
  return "set down";
}
function contained(words2, page) {
  for (const s of page) {
    if (s.words.size >= SET_DOWN_LIMITS.CONTAIN_MIN && shareOf(s.words, words2) === 1)
      return s.text;
    if (words2.size > 0 && shareOf(words2, s.words) === 1)
      return s.text;
  }
  return null;
}
function clauseKept(line, page) {
  for (const part of line.split(/[;:\u2014()]|,\s/u)) {
    const words2 = contentWords(part);
    if (words2.size < SET_DOWN_LIMITS.CONTAIN_MIN)
      continue;
    const near = bestRun(words2, page, SET_DOWN_LIMITS.NEAR_WINDOW);
    if (near.share >= SET_DOWN_LIMITS.CLAUSE_SHARE)
      return near.match;
    const inside = contained(words2, page);
    if (inside !== null)
      return inside;
  }
  return null;
}
function diffSetDowns(before, after, named = []) {
  const now = pageSentences(after).map((s) => ({ ...s, words: contentWords(s.text) }));
  const nowKeys = new Set(now.map((s) => claimKey(s.text)));
  const nowWords = new Set(now.flatMap((s) => [...s.words]));
  const was = pageSentences(before);
  const oldFreq = new Map;
  for (const s of was)
    for (const w of contentWords(s.text))
      oldFreq.set(w, (oldFreq.get(w) ?? 0) + 1);
  const oldKeys = new Set(was.map((s) => claimKey(s.text)));
  const changedRoots = new Set(now.filter((s) => !oldKeys.has(claimKey(s.text))).flatMap((s) => [...s.words].filter((w) => w.length > SET_DOWN_LIMITS.ANCHOR_MIN).map((w) => w.slice(0, SET_DOWN_LIMITS.ANCHOR_MIN + 1))));
  const seen = new Set;
  const used = new Set;
  const verdicts = [];
  for (const s of was) {
    const key = claimKey(s.text);
    if (nowKeys.has(key) || seen.has(key))
      continue;
    seen.add(key);
    const words2 = contentWords(s.text);
    if (words2.size === 0)
      continue;
    const near = bestRun(words2, now, SET_DOWN_LIMITS.NEAR_WINDOW);
    const at2 = named.findIndex((n2, i) => !used.has(i) && names(n2.line, s.text));
    const n = at2 < 0 ? undefined : named[at2];
    const base = { line: s.text, section: s.section };
    if (n !== undefined) {
      used.add(at2);
      const why = n.why.replace(/\s+/g, " ").trim();
      const said = accountOf(why);
      const account = n.onRequest === true || said === "reworded" && saysAsked(why) ? "set down" : said;
      verdicts.push({
        ...base,
        outcome: account === "folded" ? "folded" : account === "reworded" ? "reworded" : "named",
        why: why.length === 0 ? "named, no why given" : why,
        share: near.share,
        match: near.match,
        accounted: true,
        ...account === "set down" && n.skill !== undefined ? { skill: n.skill } : {},
        ...n.onRequest === true ? { onRequest: true } : {}
      });
      continue;
    }
    const inside = contained(words2, now);
    if (inside !== null) {
      verdicts.push({ ...base, outcome: "reworded", why: "still on the page, trimmed or grown", share: near.share, match: inside, accounted: false });
      continue;
    }
    if (near.share >= SET_DOWN_LIMITS.NEAR_SHARE) {
      verdicts.push({ ...base, outcome: "reworded", why: "reworded", share: near.share, match: near.match, accounted: false });
      continue;
    }
    const wide = bestRun(words2, now, SET_DOWN_LIMITS.FOLD_WINDOW);
    const clause = clauseKept(s.text, now);
    const anchored = [...words2].some((w) => w.length >= SET_DOWN_LIMITS.ANCHOR_MIN && (oldFreq.get(w) ?? 0) === 1 && nowWords.has(w));
    const rooted = [...words2].some((w) => w.length > SET_DOWN_LIMITS.ANCHOR_MIN && changedRoots.has(w.slice(0, SET_DOWN_LIMITS.ANCHOR_MIN + 1)));
    verdicts.push(wide.share <= SET_DOWN_LIMITS.GONE_SHARE && clause === null && !anchored && !rooted ? { ...base, outcome: "unnamed", why: UNNAMED_WHY, share: wide.share, match: wide.match, accounted: false } : { ...base, outcome: "unsure", why: UNSURE_WHY, share: wide.share, match: wide.match, accounted: false });
  }
  return { verdicts, unmatchedNamed: named.filter((_, i) => !used.has(i)) };
}
function isSetDown(v) {
  return v.outcome === "named" || v.outcome === "unnamed" || v.outcome === "unsure";
}
function isQuoted(v) {
  return v.outcome === "named" || v.outcome === "unnamed";
}
function preparePage(page) {
  const sentences = pageSentences(page).map((s) => ({ text: s.text, words: contentWords(s.text) }));
  return { keys: new Set(sentences.map((s) => claimKey(s.text))), sentences };
}
function lineOnPage(line, page) {
  const p = typeof page === "string" ? preparePage(page) : page;
  if (p.keys.has(claimKey(line)))
    return true;
  const words2 = contentWords(line);
  return words2.size > 0 && bestRun(words2, p.sentences, SET_DOWN_LIMITS.NEAR_WINDOW).share >= SET_DOWN_LIMITS.NEAR_SHARE;
}
function setDownTitle(line, date) {
  const flat = line.replace(/\s+/g, " ").trim();
  let shown = flat;
  if (flat.length > SET_DOWN_LIMITS.TITLE_CHARS) {
    const cut = flat.slice(0, SET_DOWN_LIMITS.TITLE_CHARS);
    const space = cut.lastIndexOf(" ");
    shown = `${(space > 0 ? cut.slice(0, space) : cut).replace(/[\s,;:\u2014-]+$/u, "")}\u2026`;
  }
  return `Set down from my page ${monthDay(date)}: ${shown}`;
}
function setDownBody(f) {
  const who = f.by === "writer" ? "day's end" : "the reflection";
  const where = f.section.length === 0 ? "" : ` (under "${f.section}")`;
  const moved = f.skill === undefined ? "" : ` Moved to a skill memory: ${f.skill}.`;
  return `${f.line}

Set down from my self page${where} on ${f.date}, when ${who} rewrote it (the line was on version ${String(f.from)}). Why: ${f.why}.${moved}`;
}
function setDownFactsOf(meta) {
  const v = meta[SET_DOWN_META];
  if (v === null || typeof v !== "object")
    return null;
  const f = v;
  if (typeof f["line"] !== "string" || typeof f["why"] !== "string")
    return null;
  const by = f["by"] === "writer" || f["by"] === "reflection" ? f["by"] : "reflection";
  return {
    line: f["line"],
    why: f["why"],
    named: f["named"] === true,
    section: typeof f["section"] === "string" ? f["section"] : "",
    from: typeof f["from"] === "number" ? f["from"] : -1,
    to: typeof f["to"] === "number" ? f["to"] : -1,
    by,
    date: typeof f["date"] === "string" ? f["date"] : "",
    ...Array.isArray(f["restedOn"]) ? { restedOn: f["restedOn"].filter((x) => typeof x === "string") } : {},
    ...typeof f["pos"] === "number" ? { pos: f["pos"] } : {},
    ...f["quiet"] === true ? { quiet: true } : {},
    ...Array.isArray(f["lines"]) ? { lines: f["lines"].filter((x) => typeof x === "string") } : {},
    ...typeof f["skill"] === "string" ? { skill: f["skill"] } : {},
    ...f["onRequest"] === true ? { onRequest: true } : {}
  };
}
var factsOn = (row) => row.meta.includes(`"${SET_DOWN_META}"`) ? setDownFactsOf(JSON.parse(row.meta)) : null;
function isSetDownRow(store, row, page) {
  if (row.type !== "memory" || row.source !== "reflection" || row.origin_ref === null)
    return false;
  return (row.kind === "skill" || row.meta.includes(`"${SET_DOWN_META}"`)) && row.origin_ref === (page === undefined ? findPageRow(store) : page);
}
function intactSetDowns(store, from) {
  const page = findPageRow(store);
  const lines = new Set;
  const skills = new Set;
  const named = new Set;
  for (const id of store.list({ type: "memory", source: "reflection", learnedOnFrom: from })) {
    const row = store.row(id);
    if (row === undefined || !isSetDownRow(store, row, page))
      continue;
    const f = factsOn(row);
    if (f?.skill !== undefined)
      named.add(f.skill);
    if (row.revision !== 0 || row.archived !== 0 || row.superseded_by !== null || row.origin_scope !== null || /"(?:mergedFrom|sources)"/.test(row.meta))
      continue;
    if (row.kind === "skill")
      skills.add(id);
    else if (row.kind === "self" && f !== null)
      lines.add(id);
  }
  return new Set([...lines, ...[...skills].filter((id) => named.has(id))]);
}
var ASKED = /\b(?:ask|request|want)(?:s|ed|ing)?\b(?! (?:for )?(?:a )?(?:shorter|smaller|tighter) pages?\W*$)|\b(?:told|tells?) (?:me|us) (?:not )?to\b|\bsa(?:id|ys) (?:not )?to\b/i;
var PER_SOMEBODY = /\b[Pp]er (?:the owner|his|her|their|[A-Z])/;
var saysAsked = (why) => ASKED.test(why) || PER_SOMEBODY.test(why);
function askedOff(f) {
  return f.onRequest === true || [f.line, ...f.lines ?? []].some(soundsConfided) || f.named && (saysAsked(f.why) || soundsConfided(f.why));
}
var ASKED_OFF_OPENED_KEY = "self.asked_off.opened";
var OPENINGS_KEPT = 100;
var openings = (store) => JSON.parse(store.getMeta(ASKED_OFF_OPENED_KEY) ?? "[]");
function noteAskedOffOpened(store, shown, by) {
  const asked = [...new Set(shown.match(/\bmem_[0-9a-f]+/g))].some((id) => {
    const row = store.row(id);
    const f = row === undefined ? null : factsOn(row);
    return f !== null && askedOff(f);
  });
  if (asked)
    store.setMeta(ASKED_OFF_OPENED_KEY, JSON.stringify([by, ...openings(store)].slice(0, OPENINGS_KEPT)));
}
function openedAskedOff(store, session, since) {
  try {
    return openings(store).some((o) => session !== "" && o.session === session || o.at >= since && (o.night || o.session === "" || session === ""));
  } catch {
    return true;
  }
}
var REPEAT_RUN = 3;
var UNSPACED2 = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Thai}\p{Script=Lao}\p{Script=Khmer}\p{Script=Myanmar}]/u;
function setDownHolds(store, about, summary) {
  try {
    const told = plainText(summary);
    const run = ` ${contentRun(told).join(" ")} `;
    const page = findPageRow(store);
    const back = new Set(page === null ? [] : pageClaims(store.readProse(page).body).map(claimKey));
    let repeats = false;
    for (const id of store.list({ type: "memory", source: "reflection" })) {
      const row = store.row(id);
      if (row === undefined || !isSetDownRow(store, row, page))
        continue;
      const f = factsOn(row);
      if (f !== null && (row.learned_on === null || row.learned_on >= about) && askedOff(f))
        return "set-down-request";
      if (repeats || f !== null && f.lines === undefined && back.has(claimKey(f.line)))
        continue;
      const skill = f?.skill === undefined ? undefined : store.row(f.skill);
      const texts = f === null ? [row.body] : [f.line, ...f.lines ?? [], ...skill === undefined ? [] : [skill.body], ...row.revision === 0 ? [] : [row.body]];
      repeats = texts.some((t) => repeated(plainText(t), told, run));
    }
    return repeats ? "set-down" : null;
  } catch {
    return "set-down";
  }
}
var plainText = (text) => text.normalize("NFKC").toLowerCase().replace(/\s+/g, " ").trim();
function repeated(line, told, run) {
  if (UNSPACED2.test(line) && UNSPACED2.test(told))
    return true;
  const words2 = contentRun(line);
  if (words2.length === 0)
    return line.length > 0 && told.includes(line);
  const n = Math.min(REPEAT_RUN, words2.length);
  return words2.some((_, i) => i + n <= words2.length && run.includes(` ${words2.slice(i, i + n).join(" ")} `));
}
function clipWords(text, max) {
  const flat = text.replace(/\s+/g, " ").trim();
  if (flat.length <= max)
    return flat;
  const cut = flat.slice(0, max - 1);
  const space = cut.lastIndexOf(" ");
  return `${(space > 0 ? cut.slice(0, space) : cut).replace(/[\s,;:\u2014-]+$/u, "")}\u2026`;
}
function readSetDowns(store, limit = SET_DOWN_LIMITS.SCAN) {
  const out = [];
  let ids;
  try {
    ids = store.memoriesTagged(SET_DOWN_TAG);
    if (ids.length === 0)
      ids = store.idsWithMetaKey(SET_DOWN_META);
  } catch {
    return [];
  }
  for (const id of ids) {
    try {
      const r = store.row(id);
      if (r === undefined || r.archived !== 0 || r.superseded_by !== null)
        continue;
      const f = setDownFactsOf(store.readProse(id).meta);
      if (f === null)
        continue;
      out.push({ ...f, id, createdAt: r.created_at ?? 0, birthDay: r.birth_day, uses: r.uses, lastUsedDay: r.last_used_day });
    } catch {}
  }
  out.sort((a, b) => b.createdAt - a.createdAt || b.to - a.to || (b.pos ?? 0) - (a.pos ?? 0) || (a.id < b.id ? 1 : -1));
  return out.slice(0, limit);
}
function nightSetDowns(store, date) {
  return readSetDowns(store).filter((r) => r.date === date).reverse();
}
function skillKey(words2) {
  return words2.trim().replace(/\s+/g, " ").toLowerCase();
}
function recordSetDowns(store, input) {
  const diff = diffSetDowns(input.before.body, input.after, input.named);
  const skip = input.skip ?? new Set;
  const down = diff.verdicts.filter(isSetDown).filter((v) => !skip.has(claimKey(v.line)));
  const kept = down.slice(0, SET_DOWN_LIMITS.MAX_PER_WRITE);
  const rest = down.slice(SET_DOWN_LIMITS.MAX_PER_WRITE);
  const restedOf = (line) => {
    const claims = input.before.trace?.claims ?? null;
    if (claims === null)
      return [];
    const key = claimKey(line);
    return [...claims.find((c) => c.of === key)?.cites ?? []];
  };
  const whyOf = (v) => {
    if (v.outcome !== "named")
      return v.why;
    const scanned = scanSecrets(v.why, "title");
    return scanned.emptyAfterRedaction ? UNNAMED_WHY : clipWords(scanned.redacted, SET_DOWN_LIMITS.WHY_CHARS);
  };
  const put = (facts, title, body) => store.put({
    type: "memory",
    kind: "self",
    title,
    body,
    meta: { [SET_DOWN_META]: facts },
    about: "me",
    aboutBy: input.by === "writer" ? "writer" : "reflection",
    source: "reflection",
    origin: { ...input.session === null ? {} : { session: input.session }, ref: input.pageId },
    salience: { claimed: input.claim },
    physics: { birthDay: input.day, lastUsedDay: input.day },
    tags: [SET_DOWN_TAG],
    tagsVia: "write",
    ...input.model === undefined ? {} : { model: input.model }
  });
  const skills = [];
  let standing = null;
  const standingOf = () => {
    if (standing !== null)
      return standing;
    const denied = new Set(store.deniedIds());
    standing = new Map;
    for (const s of store.standingSkills()) {
      const key = skillKey(s.body);
      if (!denied.has(s.id) && !standing.has(key) && !isReaderHostRow(store.row(s.id)))
        standing.set(key, s.id);
    }
    return standing;
  };
  const skillOf = (v) => {
    if (v.outcome !== "named" || v.skill === undefined)
      return null;
    const scanned = scanSecrets(v.skill, "body");
    if (scanned.emptyAfterRedaction)
      return null;
    const words2 = clipWords(scanned.redacted, PAGE_STORY_LIMITS.SKILL_CHARS);
    const key = skillKey(words2);
    const known = standingOf().get(key);
    if (known !== undefined) {
      if (!skills.includes(known))
        skills.push(known);
      return known;
    }
    const id = store.put({
      type: "memory",
      kind: "skill",
      title: clipWords(words2, SET_DOWN_LIMITS.TITLE_CHARS),
      body: words2,
      source: "reflection",
      origin: { ...input.session === null ? {} : { session: input.session }, ref: input.pageId },
      physics: { birthDay: input.day, lastUsedDay: input.day },
      ...input.model === undefined ? {} : { model: input.model }
    });
    standingOf().set(key, id);
    skills.push(id);
    return id;
  };
  const ids = [];
  for (const [pos, v] of kept.entries()) {
    const restedOn = restedOf(v.line);
    const skill = skillOf(v);
    const facts = {
      line: v.line,
      why: whyOf(v),
      named: v.outcome === "named",
      section: v.section,
      from: input.before.version,
      to: input.version,
      by: input.by,
      date: input.date,
      ...restedOn.length === 0 ? {} : { restedOn },
      pos,
      ...isQuoted(v) ? {} : { quiet: true },
      ...skill === null ? {} : { skill },
      ...askedOff({ ...v, named: v.outcome === "named" }) ? { onRequest: true } : {}
    };
    ids.push(put(facts, setDownTitle(v.line, input.date), setDownBody(facts)));
  }
  if (rest.length > 0) {
    const facts = {
      line: `${String(rest.length)} more lines`,
      why: "past one write's cap; each line and its why are in the body",
      named: false,
      section: "",
      from: input.before.version,
      to: input.version,
      by: input.by,
      date: input.date,
      pos: kept.length,
      quiet: true,
      lines: rest.map((v) => v.line),
      ...rest.some((v) => askedOff({ ...v, named: v.outcome === "named" })) ? { onRequest: true } : {}
    };
    const body = [
      `Set down from my self page on ${input.date}, past one write's cap (the lines were on version ${String(input.before.version)}):`,
      "",
      ...rest.map((v) => `- ${v.line} (${whyOf(v)})`)
    ].join(`
`);
    ids.push(put(facts, `Set down from my page ${monthDay(input.date)}: ${String(rest.length)} more lines`, body));
  }
  const back = [];
  if (input.after !== input.before.body) {
    const was = preparePage(input.before.body);
    const now = preparePage(input.after);
    for (const r of readSetDowns(store)) {
      if (ids.includes(r.id) || r.lines !== undefined)
        continue;
      if (lineOnPage(r.line, now) && !lineOnPage(r.line, was)) {
        back.push(r.id);
        store.appendEvent({ name: SET_DOWN_BACK_EVENT, day: input.day, ref: r.id, payload: { by: input.by, session: input.session, version: input.version } });
      }
    }
  }
  const count = (o, accounted) => diff.verdicts.filter((v) => v.outcome === o && (accounted === undefined || v.accounted === accounted)).length;
  const record = {
    ids,
    named: count("named"),
    unnamed: count("unnamed"),
    unsure: count("unsure"),
    reworded: count("reworded"),
    folded: count("folded"),
    over: rest.length,
    unmatchedNamed: diff.unmatchedNamed.length,
    back,
    skills
  };
  if (diff.verdicts.length > 0 || input.named.length > 0 || back.length > 0) {
    const claimed = diff.verdicts.filter((v) => v.accounted && (v.outcome === "folded" || v.outcome === "reworded") && !skip.has(claimKey(v.line)));
    store.appendEvent({
      name: SET_DOWN_EVENT,
      day: input.day,
      ref: input.pageId,
      payload: {
        by: input.by,
        session: input.session,
        from: input.before.version,
        to: input.version,
        ids,
        named: record.named,
        unnamed: record.unnamed,
        unsure: record.unsure,
        reworded: record.reworded,
        folded: record.folded,
        writerFolded: count("folded", true),
        writerReworded: count("reworded", true),
        engineReworded: count("reworded", false),
        writerClaims: claimed.slice(0, SET_DOWN_LIMITS.AUDIT_MAX).map((v) => ({ line: v.line, as: v.outcome, why: clipWords(scanSecrets(v.why, "title").redacted, SET_DOWN_LIMITS.WHY_CHARS) })),
        ...claimed.length > SET_DOWN_LIMITS.AUDIT_MAX ? { writerClaimsMore: claimed.length - SET_DOWN_LIMITS.AUDIT_MAX } : {},
        over: record.over,
        sentNamed: input.named.length,
        unmatchedNamed: record.unmatchedNamed,
        back,
        ...skills.length === 0 ? {} : { skills }
      }
    });
  }
  return record;
}
function setDownsTouched(store, opts) {
  try {
    const page = opts.page === null ? null : preparePage(opts.page);
    const all = readSetDowns(store).filter((r) => {
      if (r.lines !== undefined || askedOff(r))
        return false;
      const isCore = r.section.toLowerCase() === opts.core.toLowerCase();
      if (opts.lane === "core" && !isCore)
        return false;
      if (opts.lane === "rest" && isCore)
        return false;
      return page === null || !lineOnPage(r.line, page);
    });
    if (all.length === 0)
      return [];
    const out = [];
    const untouched = [];
    for (const r of all) {
      if (r.uses > 0 || r.lastUsedDay > r.birthDay)
        out.push({ ...r, touched: "used" });
      else
        untouched.push(r);
    }
    if (untouched.length > 0) {
      const oldest = untouched.reduce((m, r) => r.createdAt < m.createdAt ? r : m);
      const newer = store.newMemoryIds({ sinceAt: oldest.createdAt, sinceDay: oldest.birthDay, limit: SET_DOWN_LIMITS.RESTATED_READ }).flatMap((id) => {
        const row = store.row(id);
        if (row === undefined || row.type !== "memory")
          return [];
        try {
          const p = store.readProse(id);
          if (setDownFactsOf(p.meta) !== null)
            return [];
          return [{ id, at: row.created_at ?? 0, words: contentWords(`${p.title ?? ""} ${p.body}`) }];
        } catch {
          return [];
        }
      });
      for (const r of untouched) {
        const words2 = contentWords(r.line);
        const hit = newer.find((m) => m.at > r.createdAt && shareOf(words2, m.words) >= SET_DOWN_LIMITS.NEAR_SHARE);
        if (hit !== undefined)
          out.push({ ...r, touched: "restated", by_memory: hit.id });
      }
    }
    out.sort((a, b) => b.createdAt - a.createdAt);
    return out.slice(0, SET_DOWN_LIMITS.BACK_SHOWN);
  } catch {
    return [];
  }
}
function setDownsBackLines(touched, flat) {
  if (touched.length === 0)
    return null;
  return [
    `Lines your page set down that life has touched since (used, or said again in a newer memory). You may bring one back if it holds again, in your own words or as it was; nothing comes back unless you write it:`,
    ...touched.map((t) => `- ${t.id} \xB7 set down ${t.date} (${flat(t.why)}); ${t.touched === "used" ? "used since" : `said again in ${t.by_memory ?? "a newer memory"}`}${t.restedOn === undefined || t.restedOn.length === 0 ? "" : `; it rested on ${t.restedOn.join(", ")} (cite those, or the newer memory, if it goes back)`}: "${flat(t.line)}"`)
  ];
}
function setDownNote(r) {
  if (r === undefined)
    return null;
  const parts = [];
  const set = r.named + r.unnamed + r.unsure;
  if (set > 0) {
    const not = r.unnamed + r.unsure;
    const how = [r.named > 0 ? `${String(r.named)} as you named ${r.named === 1 ? "it" : "them"}` : "", not > 0 ? `${String(not)} you didn't account for, recorded as set down unnamed` : ""].filter((s) => s.length > 0).join(", ");
    parts.push(`Set down ${String(set)} ${set === 1 ? "line" : "lines"} (${how}), kept as memories${r.over > 0 ? ` (${String(r.over)} past the cap in one)` : ""}: recall "${SET_DOWN_HANDLE}".`);
  }
  if (r.folded + r.reworded > 0)
    parts.push(`${String(r.folded + r.reworded)} gone word for word ${r.folded + r.reworded === 1 ? "was" : "were"} folded or reworded, and not set down.`);
  if (r.unmatchedNamed > 0)
    parts.push(`${String(r.unmatchedNamed)} named in setDown ${r.unmatchedNamed === 1 ? "is" : "are"} still on the page or never were, and nothing was recorded for ${r.unmatchedNamed === 1 ? "it" : "them"}.`);
  if (r.back.length > 0)
    parts.push(`Brought back: ${r.back.join(", ")}.`);
  if (r.skills.length > 0)
    parts.push(`Moved to ${r.skills.length === 1 ? "a skill memory" : "skill memories"}: ${r.skills.join(", ")}.`);
  return parts.length === 0 ? null : parts.join(" ");
}
var SET_DOWN_RULE = 'With the page, pass `setDown`: account for EVERY sentence of the page as it stood that you removed or changed, word for word as it was, each with a short why that says which: "reworded" (its point is still on the page in other words), "folded into <the line that carries it now>", or set down \u2014 "retired by <the newer ruling>", "no longer lived", or "room". Your account is trusted as given. A sentence you leave out of it and that is gone is recorded anyway, as set down unnamed; every set-down line is kept as a memory, so taking one out loses nothing. If somebody asked for a line to go, add `onRequest: true` to its entry.';
function setDownsNamedLines(touched, page) {
  if (touched.length === 0)
    return null;
  const headings = new Set(pageSections(page).sections.map((s) => s.heading));
  return [
    `Lines your page set down that have come up again since, by id only: they are no part of the day, so keep them out of \`summary\`. If one may belong on the page again, recall its id to read it; nothing comes back unless you write it:`,
    ...touched.map((t) => `- ${t.id} \xB7 ${headings.has(t.section) ? t.section : "a section since gone"} \xB7 ${t.touched === "restated" ? "said again in a newer memory" : t.uses > 0 ? `came up ${String(t.uses)} time${t.uses === 1 ? "" : "s"}` : "came up again"}`)
  ];
}

export { SELF_PAGE_ROLE, SELF_PAGE_REVISED_EVENT, SELF_PAGE_REFUSED_EVENT, PAGE_CORE_HEADING, PAGE_LATELY_HEADING, PAGE_TEMPLATE, PAGE_TITLE, PAGE_CLEARED_BODY, PAGE_META_CLEARED, clearedMarker, PAGE_META_REVISED_ON, PAGE_META_REVISED_DAY, PAGE_META_BY, PAGE_META_REASON, PAGE_META_SHORT, shortOf, findPageRow, isSelfPageRow, readSelfPage, stripRevisedLines, pageSections, pageOutline, outlineText, headingsText, PAGE_META_TRACE, pageClaims, cutSentences, claimKey, CLAIM_PREFIX_MIN_CHARS, traceFor, storedTraceOf, splicePageLane, coreBytes, coreClaims, carryTrace, isBareTitle, foldTitleStop, titleLead, nounBefore, endsInTitle, fromItsTitle, saysTitledName, saysOnlyTitled, wholeWordRegex, nameRegex, occursAsName, unpossessed, occursAsWholeWord, wordTokens, normalizeForFloor, meaningBlind, floorMeasure, RECENCY_PHRASES, localKey, readRecencyAsk, FUZZY_STRETCH_DAYS, NEAR_STRETCH_DAYS, OPEN_START, OPEN_END, SOFT_WORDS, readTimeAsk, soundsConfided, tellingWords, Confidences, HOLD_REACH_DAYS, holdAsk, stripRedactions, scanSecrets, redactSecrets, redactedTo, takenOut, withoutValues, redactTitle, NUMBER_FAMILIES, containsSecret, SET_DOWN_TAG, SET_DOWN_HANDLE, SET_DOWN_META, SET_DOWN_EVENT, SET_DOWN_TOLD_KEY, SET_DOWN_BACK_EVENT, UNNAMED_WHY, UNSURE_WHY, pageSentences, shareOf, bestRun, accountOf, contained, clauseKept, diffSetDowns, isSetDown, isQuoted, preparePage, lineOnPage, setDownTitle, setDownBody, setDownFactsOf, isSetDownRow, intactSetDowns, askedOff, noteAskedOffOpened, openedAskedOff, setDownHolds, clipWords, readSetDowns, nightSetDowns, recordSetDowns, setDownsTouched, setDownsBackLines, setDownNote, SET_DOWN_RULE, setDownsNamedLines };
