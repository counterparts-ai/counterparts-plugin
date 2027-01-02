// @bun
import {
  CORE_ABOUT_MARKS,
  FOLD_SOURCE,
  isKnownSession,
  isModelId
} from "./chunk-f6b7d8de.js";
import {
  EARLIER_OF_META,
  abbreviationAt,
  cosine,
  localDate,
  localStamp,
  readableDate
} from "./chunk-04a2ee62.js";

// src/core/self/deleted-titles.ts
var TITLE_CUT_REASON = "cut: its title quoted a deleted memory";
var TITLE_RESTORE_REASON = "restored: the deleted memory it quoted came back";
var TITLE_CUTS_KEY = "self.mentions.titles";
var TITLE_QUOTE_TUNABLES = {
  PHRASE_WORDS: 3,
  PHRASE_CHARS: 15,
  PART_WORDS: 3,
  PART_SHARE: 0.6
};
function normTitle(text) {
  return text.normalize("NFKC").toLowerCase().replace(/[\u2019\u2018]/g, "'").replace(/'s\b/g, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim().split(" ").map((w) => w.length >= 4 && w.endsWith("s") && !w.endsWith("ss") ? w.slice(0, -1) : w).join(" ");
}
var words = (n) => n.length === 0 ? 0 : n.split(" ").length;
var phraseIn = (phrase, text) => ` ${text} `.includes(` ${phrase} `);
function titleQuotes(candidate, memoryTitle) {
  const c = normTitle(candidate ?? "");
  const m = normTitle(memoryTitle);
  if (c.length === 0 || m.length === 0)
    return false;
  if (c === m)
    return true;
  const t = TITLE_QUOTE_TUNABLES;
  if (words(m) >= t.PHRASE_WORDS && m.length >= t.PHRASE_CHARS && phraseIn(m, c))
    return true;
  return words(c) >= t.PART_WORDS && words(c) >= Math.ceil(words(m) * t.PART_SHARE) && phraseIn(c, m);
}
function memoryTitleOf(doc) {
  const t = (doc?.title ?? "").trim();
  return t.length > 0 ? t : null;
}
function isChapterRow(row) {
  return row !== undefined && (row.type === "episode" || row.source === "episode");
}
var UNTITLED_CHAPTER = "untitled chapter";
function titleCutRows(store) {
  return new Set([...readTitleCuts(store).values()].flat());
}
function rowsQuotingTitle(store, id, memoryTitle) {
  try {
    const denied = new Set(store.deniedIds());
    const out = [];
    const ids = [...store.list({ type: "episode", archived: false }), ...store.list({ type: "memory", source: "episode", archived: false })];
    for (const rid of ids) {
      if (rid === id || denied.has(rid))
        continue;
      const row = store.row(rid);
      if (row === undefined || row.superseded_by !== null)
        continue;
      if (titleQuotes(row.title, memoryTitle))
        out.push(rid);
    }
    return out;
  } catch {
    return [];
  }
}
function readTitleCuts(store) {
  const out = new Map;
  try {
    const raw = JSON.parse(store.getMeta(TITLE_CUTS_KEY) ?? "{}");
    if (typeof raw !== "object" || raw === null || Array.isArray(raw))
      return out;
    for (const [k, v] of Object.entries(raw)) {
      if (!Array.isArray(v))
        continue;
      const ids = v.filter((x) => typeof x === "string");
      if (ids.length > 0)
        out.set(k, ids);
    }
  } catch {}
  return out;
}
var RECORD_MAX = 500;
function writeTitleCuts(store, cuts) {
  const entries = [...cuts].filter(([, ids]) => ids.length > 0).slice(-RECORD_MAX);
  store.setMeta(TITLE_CUTS_KEY, JSON.stringify(Object.fromEntries(entries)));
}
function titleBeforeCut(store, rowId) {
  try {
    const row = store.row(rowId);
    if (row === undefined || (row.title ?? "").trim().length > 0)
      return null;
    const cut = store.versions(rowId).filter((v) => v.reason === TITLE_CUT_REASON).pop();
    const t = (cut?.title ?? "").trim();
    return t.length > 0 ? t : null;
  } catch {
    return null;
  }
}
function titleCutWords(cut) {
  const parts = [];
  if (cut.chapters > 0)
    parts.push(cut.chapters === 1 ? "one chapter" : `${String(cut.chapters)} chapters`);
  if (cut.summaries > 0)
    parts.push(cut.summaries === 1 ? "one chapter summary" : `${String(cut.summaries)} chapter summaries`);
  if (parts.length === 0)
    return null;
  return `Its title is also off ${parts.join(" and ")} named after it.`;
}

// src/core/excerpt.ts
var BREAK = "\u2029";
var BREAKS = /(?<![^\S\n])[^\S\n]*\n[^\S\n]*(?:(?:\n\s*)+|(?=(?:[-*+\u2022]|\d{1,3}[.)])[^\S\n]))/gu;
function flattenKeepingBreaks(text) {
  return text.trim().replace(BREAKS, BREAK).replace(/[^\S\u2029]+/gu, " ").replace(/ ?\u2029[\u2029 ]*/gu, BREAK);
}
function unbroken(text) {
  return text.replaceAll(BREAK, " ");
}
var STOP = /(?<![.!?\u2026])([.!?\u2026]+)(["'\u201D\u2019\u00BB)\]]*)(?=\s|$)|[\u3002\uFF01\uFF1F\uFF61\u061F\u06D4\u0964\u0965\u0589\u1362\u104B\u17D4]+["'\u201D\u2019\u300D\u300F\u300B\u3011\uFF09)\]]*|\u2029/gu;
var SHORT_FORM = /(?:^|[\s("'\u201C\u2018])(?:Inc|Ltd|Co|Corp|Rev|Fr|Gen|Col|Capt|Lt|Sgt|Sen|Gov|Hon|approx|dept|est|vol|cf|ca|bzw|Hr|Mme|Mlle|Sra?|Srta|(?:\p{L}\.)+\p{L})$/u;
var NUMBER = /(?:^|\s)\d{1,2}$/u;
function ends(text, m) {
  const at = m.index ?? 0;
  const stops = m[1];
  if (stops === undefined)
    return true;
  const closed = (m[2] ?? "").length > 0;
  if (stops === "." && !closed) {
    const before = text.slice(Math.max(0, at - 16), at);
    return !(NUMBER.test(before) || SHORT_FORM.test(before) || abbreviationAt(text, at, true));
  }
  return !/^\s+\p{Ll}/u.test(text.slice(at + m[0].length, at + m[0].length + 4));
}
function* sentenceEnds(text, from, to) {
  const re = new RegExp(STOP.source, STOP.flags);
  re.lastIndex = Math.max(0, from - 8);
  for (let m = re.exec(text);m !== null && m.index <= to; m = re.exec(text)) {
    const end = m[0] === BREAK ? m.index : m.index + m[0].length;
    if (end > to)
      return;
    if (end >= from && end > 0 && ends(text, m))
      yield end;
  }
  if (text.length >= from && text.length <= to)
    yield text.length;
}
function pastSpace(text, at) {
  let i = at;
  while (i < text.length && /\s/u.test(text[i]))
    i += 1;
  return i;
}
var PASS_ON = "(?:tell(?:ing)?|told|say(?:ing)?(?! (?:sorry|hello|hi|goodbye|thanks|thank you|please)\\b)(?![^.!?]{1,40}\\bto me\\b)|mention(?:ed|ing)?|repeat(?:ed|ing)?(?! (?:your|my|him|her|our|them)sel)|shar(?:e|ed|ing)|pass(?:ed|ing)? (?:on|along|(?:it|this|that|them)(?= (?:on|along|to|around|round)\\b| ?(?:[.,;:!?]|$)))|spread|let (?:on|slip)|br(?:ing|inging|ought) (?:up|(?:it|this|that) up)|rais(?:e|ed|ing) (?:it|this|that)|find(?:ing)? out|hear(?:s|d|ing)? (?:of|about|it|this|that|the news)|disclos(?:e|ed|ing)|reveal(?:ed|ing)?|discuss(?:ed|ing)?|(?:talk|speak)(?:ing)? (?:about|of)|forward(?:ed|ing)? (?:it|this|that))";
var NOT = "(?:(?:do|does|did|ca|wo|should|must|have|has|had|would|could|is|are|was|were|need|ought|might)n['\u2019]?t|not|never|cannot|nobody|no one)";
var NOT_SILENT = "(?:(?:wo|should|must|have|has|had|is|are|was|were|need|ought|might)n['\u2019]?t|(?<!\\b(?:could|would|can|do|does|did) )(?:not|never)|nobody|no one)";
var IT = "(?:it|this|that|them|all of (?:it|this|that))(?: one)?";
var QUIET = "(?:quiet|private|secret|between|from|under wraps)";
var CANT = "(?:can['\u2019]?t|cannot|can not)";
var WONT = "(?:['\u2019]d not| (?:wouldn['\u2019]t|would not|won['\u2019]t|will not|would never))";
var THEN_DO = `[^.!?]{1,60}(?:, then|,? and then|\\bbefore you)\\b(?![^.!?]{0,60}\\b(?:${PASS_ON}|know|ask)\\b)`;
var SELF = "to (?:your|my|him|her|them|our)sel(?:f|ves)";
var phrase = (p) => {
  if (typeof p === "string")
    return { needs: null, re: new RegExp(p, "iu") };
  const needs = p.needs?.split("|") ?? null;
  return p.opens === undefined ? { needs, re: new RegExp(p.is, "iu") } : { needs, re: new RegExp(p.is, "iuy"), opens: new RegExp(`\\b(?:${p.opens})`, "giu") };
};
var WHOM = "(?:\\p{Lu}[\\p{L}'\u2019-]{1,20}|him|her|them|everyone|everybody|anyone|anybody|(?:my|our|his|her|their|your|the) (?:\\p{L}{1,12} )?(?:mother|father|mum|mom|dad|parents?|sister|brother|kids|children|son|daughter|wife|husband|partner|family|boss|manager|team|landlord|clients?|others|press))\\b";
var NAMED = [
  `\\b(?:[Kk]eep(?:ing|s)?|[Kk]ept|[Hh]id(?:e|es|ing|den)?|[Ww]ithh[eo]ld(?:ing)?) (?:[\\p{L}\\p{N}'\u2019-]{1,20} ){0,6}from ${WHOM}`,
  `\\b(?:[Dd]o not|[Dd]on['\u2019]?t|[Nn]ever) (?:show|text|e-?mail|message|warn|tip off|alert|copy in|cc|(?:show|text|e-?mail|send|give|leave|leak|read|mail) (?:it|this|that|these|any of (?:it|this|that)) (?:to|with|near|for)) ${WHOM}`,
  `\\b(?:must|should|can|may|do|does)(?:n['\u2019]t| not|not| never) (?:reach|get (?:to|back to|out to)|leak to|fall into the hands of) ${WHOM}`,
  `\\b(?:[Oo]nly|[Jj]ust) (?:\\p{Lu}[\\p{L}'\u2019-]{1,20}|you|I|me|us|we|him|her)(?:,? (?:and|or) (?:\\p{Lu}[\\p{L}'\u2019-]{1,20}|you|I|me|him|her))? (?:knows?|(?:is|are|am) (?:in on|aware))\\b`,
  `(?:^|[.!?;:,(] ?)[Nn]ot for ${WHOM}(?= ?(?:[.,;:!?)]|$))|\\bfor (?:you|us|me|${WHOM}) only\\b`
];
var ASKS = [
  { needs: "do not|don't|don\u2019t|dont", opens: `do not|don['\u2019]?t`, is: `(?<!\\b(?:I|we|he|she|they|it|who) )\\b(?:do not|don['\u2019]?t)\\b(?! (?:forget|hesitate|fail|be afraid) to\\b)[^.!?]{0,60}\\b${PASS_ON}\\b` },
  { opens: `never|not|rather not`, is: `\\b(?:(?<!\\b(?:could|would|can|have|I|we|he|she|they|it|who) )never|(?:not|never) (?:ever )?to|rather not) (?:\\p{L}{1,20} )?${PASS_ON}\\b` },
  `\\b(?:(?:must|should|need|ought|may)(?:n['\u2019]?t| not| never)|you (?:can['\u2019]t|cannot|won['\u2019]t)|you['\u2019]ll not)\\b[^.!?]{0,40}\\b${PASS_ON}\\b`,
  `\\bI (?:wouldn['\u2019]t|would not)\\b[^.!?]{0,20}\\b${PASS_ON}\\b[^.!?]{0,40}\\b(?:yet|until|till|if I were you)\\b`,
  `\\b${NOT} (?:want|wish|like)\\b[^.!?]{1,40}\\b${PASS_ON}\\b|\\b${NOT} (?:(?:want|wish|like)(?! to\\b)|let)\\b[^.!?]{1,40}\\b(?:(?:know|see|hear|learn)(?:ing)?|used|named|published|known)\\b`,
  `\\brather (?:\\p{L}{1,20} ){1,2}(?:did not|didn['\u2019]?t|not|never)\\b[^.!?]{0,40}\\b(?:${PASS_ON}|know|hear)\\b`,
  `(?:\\bwould not|\\bwouldn['\u2019]?t|\\bwill not|\\bwon['\u2019]?t|['\u2019]d not) have (?!been\\b|ever\\b|just\\b|to\\b)(?:\\p{L}{1,20} ){1,3}(?:told|know|hear|mentioned|repeated)\\b`,
  `\\b(?:must|should|need|may)(?:n['\u2019]t| not| never) (?:ever )?(?:know|learn|hear|see (?:it|this|that))\\b|\\bnot to (?:know|learn|hear)\\b`,
  `(?:\\bnot|n['\u2019]t) (?:supposed|meant|allowed|ready) to ${PASS_ON}\\b`,
  `(?:\\bnot|n['\u2019]t) (?:(?:supposed|meant|allowed|ready|going|gonna) )?to (?:know|hear|find out|learn|be told)\\b|\\b(?:no one|nobody|none of them) (?:\\p{L}{1,20} ){0,4}(?:should|must|can|may|is to|needs to|has to|gets to) (?:know|hear|find out|learn|see (?:it|this|that))\\b`,
  `\\bask(?:ed|s)\\b[^.!?]{0,20}\\b(?:(?:I|we|you|they) (?:do not|don['\u2019]?t|not|never)|nobody|no one)\\b[^.!?]{0,20}\\b(?:tell|say|mention|repeat|share)\\b`,
  `\\bmake sure\\b[^.!?]{0,30}\\b(?:does not|doesn['\u2019]?t|do not|don['\u2019]?t|never|nobody|no one)\\b[^.!?]{0,20}\\b(?:finds? out|hears?|knows?|learns?)\\b`,
  "\\b(?:(?:can|could|will|would) you (?:please )?not|let['\u2019]?s not|better not) (?:please )?(?:tell|say|mention|repeat|share)\\b|\\bnot to be (?:told|said|mentioned|repeated|shared|passed on)\\b",
  { needs: "can't|can\u2019t|cant|cannot|can not", opens: `${CANT} `, is: `\\b${CANT} (?:(?:tell|mention|share) (?!yet\\b|if\\b|whether\\b|how\\b|wh\\p{L}{1,4}\\b|the difference\\b)|(?:say|repeat) (?:anything|it|this|that|so)\\b)[^.!?]{0,40}\\b(?:yet|until|till)\\b|(?<!\\b(?:I|we|you) )\\b${CANT} (?:know|find out|hear|learn)(?= ?(?:[.,;:!?)]|$)| (?:about|of|yet|until|till|that|it|this|any)\\b)` },
  { needs: "tell no|say nothing|hold off|holding off", opens: `tell no|say nothing|hold(?:ing)? off`, is: "(?<!\\b(?:I|we|he|she|they|you|also|would|could|did) )\\b(?:tell (?:no one|nobody)|say nothing (?:to|of|about|until|before|yet|for now))\\b|\\bhold(?:ing)? off (?:on )?(?:telling|saying|mentioning|sharing)\\b" },
  { needs: "between|just for you", opens: `between|just for you`, is: "\\bbetween (?:us|you and me|the two of us|ourselves)\\b(?<!\\b(?:split|divided?)\\b[^.!?]{0,40})|\\bjust for you\\b" },
  "\\bin (?:strict |the strictest )?confidence\\b|\\bconfidential(?:ly)?\\b|\\boff the record\\b",
  `\\bkeep (?:${IT} ${QUIET}|quiet|secret|private|between)\\b|\\bkeep ${IT} ${SELF}\\b`,
  `\\bkeep(?:ing)? (?:[\\p{L}\\p{N}'\u2019-]{1,20} ){1,5}(?:private|secret|hidden|quiet|under wraps|${SELF})\\b`,
  `\\b(?:stay|stays|remain|remains|kept|be|is|it['\u2019]s|that['\u2019]s) (?:(?:strictly|very|still|all) )?private(?= ?(?:[.,;:!?)]|$)| (?:for|and|until|till|so|but|between)\\b)`,
  "\\b(?:leave|leaving|keep|keeping) (?:[\\p{L}'\u2019-]{1,20} ){1,4}out of (?:it|this|that)\\b",
  `\\bavoid(?:ing)?\\b[^.!?]{0,20}\\b${PASS_ON}\\b|\\bdiscre(?:et|etly|tion)\\b`,
  `\\b(?:wants?|wanted|like|prefers?|let (?:me|him|her|them|us)|going|plans?|planning) (?:to )?(?:be the one to )?(?:tell|break|announce|share)\\b[^.!?]{0,30}\\b(?:(?:my|him|her|your|them|our)sel(?:f|ves)|first|in person)\\b`,
  "\\b(?:until|till|before|unless) [^.!?]{1,30}\\b(?:official|announc(?:e|es|ed|ement)|public)\\b|\\bcareful (?:who|whom|what) (?:you|we|I) (?:tell|say|share)\\b|\\b(?:only tell|tell only)\\b|\\blid on (?:it|this|that)\\b",
  "\\beyes only\\b|\\binternal(?: use)? only\\b|\\bNDA\\b|\\bnot for (?:sharing|publication|release|distribution|anyone else)\\b",
  `\\b(?:ask(?:ed|s)?|begged|want(?:ed|s)?|told|made)\\b[^.!?]{0,30}\\bto keep ${IT}(?= (?:until|till|for now|safe)\\b| ?(?:[.,;:!?]|$))`,
  `\\bpromis(?:e|ed|ing)(?: (?!not\\b|never\\b)\\p{L}{1,20})?[:,]? (?:not|never) to\\b`,
  `\\b(?:promised?(?: \\p{L}{1,20}){0,2}?(?: that)? (?:I|we)${WONT}|(?:said|swore|agreed)(?: that)? (?:I|we)${WONT}\\b[^.!?]{0,40}\\b${PASS_ON})\\b`,
  "\\bI(?:['\u2019]ve| have| had|['\u2019]d)? promised (?:him|her|them)(?= ?(?:[.,;:!?]|$))",
  { needs: "wait |not until|not till", opens: `(?:wait|not) (?:until|till)`, is: `(?<!\\b(?:had|have|has) to )(?<!n['\u2019]t )\\bwait (?:until|till)\\b(?!${THEN_DO})|(?<!\\b(?:was|is|were|did|had|has) )\\bnot (?:until|till)\\b` },
  "\\bnot before\\b[^.!?]{0,60}\\b(?:knows?|told|hears?|heard)\\b",
  "\\bnot a (?:word|peep) (?:to|of|about)\\b|\\b(?:breathe|utter|say) a word\\b|\\b(?:keep|stay) mum\\b|\\blips (?:are )?sealed\\b|\\bspoil(?:ing)? (?:it|this|that|the surprise)\\b|\\bunder embargo\\b|\\bembargoed\\b|\\bneed[- ]to[- ]know\\b|\\bbehind (?:his|her|their|\\p{L}{1,20}['\u2019]s) back\\b|\\b(?:do not|don['\u2019]?t|never) (?:post|publish|announce|advertise|broadcast) (?:it|this|that|any of (?:it|this|that)|about|anything)\\b|\\bmum['\u2019]s the word\\b|\\bforget you heard\\b|\\bstays? that way\\b|\\bsit(?:ting)? on (?:it|this|that|the news)\\b|\\bhold(?:ing)? (?:off on )?the (?:news|announcement)\\b|\\bno spoilers\\b|\\bbe the one to (?:tell|break|say|announce)\\b|\\bstays? (?:in (?:this room|here|the family|the room|house|the team)|with (?:us|me)|inside the)\\b|\\bif [\\p{L}'\u2019-]{1,20} asks?\\b|\\b(?:not|never|n['\u2019]t) come up (?:with|around|at|in front)\\b"
].map(phrase).concat(NAMED.map((p) => ({ needs: null, re: new RegExp(p, "u") })));
var HELD = [
  { opens: `(?:wo|should|must|have|has|had|is|are|was|were|need|ought|might)n['\u2019]?t|not|never|nobody|no one`, is: `(?!(?:nobody|no one) told (?:me|us)\\b|(?<=\\bI(?: have|['\u2019]ve) )never heard of\\b)\\b${NOT_SILENT}\\b(?![^.!?]{0,60}\\bsay(?:ing)?\\b)[^.!?]{0,60}\\b${PASS_ON}\\b` },
  { needs: "know|no idea", is: "\\b(?:nobody|no one|only (?:you|I|we)|just (?:you|us))\\b[^.!?]{0,20}\\bknows?\\b|\\b(?:has|have) no idea\\b" },
  { needs: " know", opens: `(?:does not|doesn['\u2019]?t|did not|didn['\u2019]?t|don['\u2019]?t) know`, is: "\\b(?:does not|doesn['\u2019]?t|did not|didn['\u2019]?t) know(?= ?(?:[.,;:!?)]|$)| (?:yet|about|that|it|any|I|we|you|he|she|they|my|our)\\b)|(?<!\\b(?:I|we|you|who) )\\bdon['\u2019]?t know (?:yet|about (?:it|this|that))\\b" },
  { needs: "confided|secre", opens: `confided|the secret|secre`, is: "\\bconfided\\b|(?<!\\b(?:client|API|the) )\\bsecret(?:ly)?\\b(?! santa\\b)|\\bthe secret\\b(?! (?:to|santa)\\b)|\\bsecrecy\\b" },
  { needs: "in the dark", is: "\\bin the dark (?:about|on|until|till|for now)\\b" },
  { needs: "unaware", is: "\\bunaware\\b" },
  { needs: "still think", is: "\\bstill thinks (?:I|we|it|he|she|they)(?:['\u2019]\\p{L}{1,2})?\\b" },
  { needs: "aware", is: "\\b(?:n['\u2019]t|not) aware\\b" },
  { needs: "without", is: "\\bwithout (?:telling|letting (?:\\p{L}{1,20} ){1,3}know|(?:\\p{L}{1,20} ){1,2}knowing)\\b" },
  { needs: "hush|not a word", is: "\\bhush[- ]hush\\b|\\bnot a word\\b" },
  { needs: "on the quiet", is: "\\bon the quiet\\b" },
  { needs: "surprise", is: "\\ba surprise for\\b" },
  { needs: "surprise", is: "\\b(?:it['\u2019]s|its|is|as|be|still) (?:meant to be |supposed to be )?a surprise\\b" },
  { needs: "public|announc|common know", is: "\\b(?:(?:is|are)n['\u2019]t|not|hasn['\u2019]t been|not been) (?:yet )?(?:public|announc(?:ed|ing)|common knowledge)\\b" },
  { needs: "upset|furious|crushed|hurt|devastated|angry|cross|livid|mortified", is: "\\b(?:upset|furious|crushed|hurt|devastated|angry|cross|livid|mortified) (?:if|to) [^.!?]{1,30}\\b(?:knew|know|heard?|found out|find out|learn(?:ed|t)?)\\b" },
  `\\bke(?:eps|pt|eping) (?:${IT} ${QUIET}|quiet|secret|private|between|${IT} ${SELF})\\b`
].map(phrase);
function lineShown(text, limit) {
  const { end, mid } = closeAt(text, 0, limit);
  return end === text.length ? text : `${text.slice(0, end)}${mid ? MORE : " (more)"}`;
}
function firstOf({ re, opens }, words2) {
  if (opens === undefined)
    return re.exec(words2);
  opens.lastIndex = 0;
  for (let at = opens.exec(words2);at !== null; at = opens.exec(words2)) {
    re.lastIndex = at.index;
    const m = re.exec(words2);
    if (m !== null)
      return m;
    opens.lastIndex = at.index + 1;
  }
  return null;
}
function matchOf(list, words2) {
  const small = words2.toLowerCase();
  for (const p of list) {
    const m = p.needs === null || p.needs.some((n) => small.includes(n)) ? firstOf(p, words2) : null;
    if (m !== null)
      return m;
  }
  return null;
}
function limitsSharing(words2) {
  return matchOf(ASKS, words2) !== null || matchOf(HELD, words2) !== null;
}
var REQUEST_CHARS = 240;
function requestsIn(text) {
  const out = [];
  if (!limitsSharing(text))
    return out;
  let from = 0;
  for (const end of sentenceEnds(text, 1, text.length)) {
    if (end <= from)
      continue;
    const start = pastSpace(text, from);
    const words2 = text.slice(start, end);
    const asked = matchOf(ASKS, words2);
    const m = asked ?? matchOf(HELD, words2);
    if (m !== null)
      out.push({ start, words: words2, at: m.index, end: m.index + m[0].length, asks: asked !== null });
    from = end;
  }
  return out;
}
var FOLLOW_CHARS = 80;
function overOf(limit) {
  return Math.min(200, Math.floor(limit / 2));
}
function mostShown(limit) {
  return limit + 2 * overOf(limit);
}
function closeAt(text, from, limit, keep = from, over = overOf(limit)) {
  const hard = from + limit;
  if (text.length <= hard)
    return { end: text.length, mid: false };
  let near = -1;
  for (const end of sentenceEnds(text, Math.max(from + 1, keep), hard + over)) {
    near = end;
    if (end >= hard)
      break;
  }
  if (near >= 0 && near >= from + limit * 0.5)
    return { end: alongAfter(text, near, over), mid: false };
  return { end: wordEnd(text, from, Math.max(limit, keep - from), keep), mid: true };
}
function alongAfter(text, end, over) {
  let limited = -1;
  let short = end;
  let from = end;
  for (const next of sentenceEnds(text, end + 1, end + over)) {
    if (limitsSharing(text.slice(from, next)))
      limited = next;
    if (next <= end + FOLLOW_CHARS)
      short = next;
    from = next;
  }
  return limited > 0 ? Math.max(limited, short) : short;
}
function wordEnd(text, from, limit, keep) {
  let end = Math.min(text.length, from + Math.max(1, limit));
  if (/\s/u.test(text[end] ?? " "))
    return end;
  if (/[\ud800-\udbff]/.test(text[end - 1] ?? ""))
    end -= 1;
  const space = text.lastIndexOf(" ", end);
  return space >= keep && space > from + limit * 0.6 ? space : end;
}
var MORE = "\u2026 (more)";
function openAt(text, start, end, limit) {
  const over = overOf(limit);
  const back = Math.max(0, end - limit - over);
  const starts = back === 0 ? [pastSpace(text, 0)] : [];
  for (const e of sentenceEnds(text, back, start)) {
    const s = pastSpace(text, e);
    if (s <= start && s !== starts[starts.length - 1])
      starts.push(s);
  }
  const own = starts[starts.length - 1];
  if (own === undefined) {
    const from2 = Math.max(0, start - Math.floor(Math.max(0, limit - (end - start)) / 3));
    const space = from2 === 0 || /\s/u.test(text[from2 - 1] ?? "") ? from2 - 1 : text.indexOf(" ", from2);
    let at = space >= from2 - 1 && space < start ? space + 1 : from2;
    if (at < start && /[\udc00-\udfff]/.test(text[at] ?? ""))
      at += 1;
    return { start: at, mid: at > 0 };
  }
  let from = own;
  const next = sentenceEnds(text, end, own + limit + over).next();
  const done = next.done === true ? end : next.value;
  for (let i = starts.length - 2;i >= 0; i--) {
    const s = starts[i];
    if (own - s > Math.max(over, FOLLOW_CHARS))
      break;
    const limits = limitsSharing(text.slice(s, starts[i + 1]));
    if (done - s > (limits ? limit + over : limit))
      continue;
    if (limits || own - s <= FOLLOW_CHARS)
      from = s;
  }
  if (from + limit > text.length)
    from = starts.find((s) => s <= from && text.length - s <= limit) ?? from;
  return { start: from, mid: false };
}
function headShown(body, limit, over = overOf(limit), id = null) {
  const read = body.slice(0, limit * 4 + 1000);
  const rest = body.length - read.length;
  const flat = flattenKeepingBreaks(read);
  const { end, mid } = closeAt(flat, 0, limit, 0, over);
  const words2 = unbroken(flat.slice(0, end));
  return end === flat.length && rest === 0 ? words2 : `${words2}${mid ? "\u2026" : ""} ${leftOut(flat.length - end + rest, mid, id)}`;
}
function leftOut(chars, mid, id = null) {
  const n = String(Math.max(1, chars));
  return `[${mid ? "cut mid-sentence, " : ""}${n} more characters: ${id === null ? "open it" : `recall ${id}`}]`;
}

// src/core/said-line.ts
var CONDITION_LINE = "a memory with a condition: open it first";
var HANDOFF_CONDITION_LINE = "a handoff with a condition: open it first";
var SAID_LINE_BYTES = 240;
var SAID_WHOLE = 0;
var SAID_SHORT = 1;
var SAID_NAMES = 2;
var SAID_BARE = 3;
var oneLine = (s) => (s ?? "").replace(/\s+/g, " ").trim();
var bytes = (s) => new TextEncoder().encode(s).length;
var bare = (s) => s.replace(/[.\u2026\s]+$/u, "");
function quoted(src, words2) {
  return saidLine(src, { lead: words2, max: 0 }).text;
}
var rejoined = (text) => text.replace(/([^\s.!?\u2026:;])[^\S\n]*\n(?:[^\S\n]*\n)+[^\S\n]*(?=\p{Ll})/gu, "$1 ");
function asksOf(text) {
  const flat = flattenKeepingBreaks(rejoined(text));
  if (!limitsSharing(flat))
    return { asks: [], known: true };
  const asks = requestsIn(flat).map((r) => ({ words: oneLine(unbroken(r.words)), core: oneLine(unbroken(r.words.slice(r.at))).replace(/[\s.!?\u2026)\]"'\u201D\u2019]+$/u, "") }));
  if (asks.length > 0)
    return { asks, known: true };
  const whole = oneLine(text);
  return limitsSharing(flat.replaceAll(BREAK, ". ")) ? { asks: [{ words: whole, core: whole }], known: false } : { asks: [], known: true };
}
var notIn = (asks, text) => {
  const small = text.toLowerCase();
  return asks.filter((a) => !small.includes(a.core.toLowerCase()));
};
var newerAsks = (src) => (src.newer ?? []).flatMap((n) => [...asksOf(n.body).asks, ...notIn(asksOf(n.title ?? "").asks, oneLine(n.body))]).filter((a, i, all) => all.findIndex((b) => b.core === a.core) === i && notIn([a], `${oneLine(src.title)} ${oneLine(src.body)}`).length > 0);
function sharingAsks(src) {
  const own = [...asksOf(src.body).asks, ...notIn(asksOf(src.title ?? "").asks, oneLine(src.body))];
  return [...new Set([...own, ...newerAsks(src)].map((a) => a.words))];
}
var ASKS_BYTES = 480;
var asksMemo = new Map;
var ASKS_KEPT = 64;
function asksIn(body) {
  let asks = asksMemo.get(body);
  if (asks === undefined) {
    asks = sharingAsks({ body });
    if (asksMemo.size >= ASKS_KEPT)
      asksMemo.clear();
    asksMemo.set(body, asks);
  }
  return asks;
}
function asksPast(body, shown) {
  const said = oneLine(shown.join(" "));
  const missing = asksIn(body).filter((a) => !said.includes(a));
  if (missing.length === 0)
    return null;
  const asks = missing.join(" ");
  return bytes(asks) <= ASKS_BYTES ? asks : CONDITION_LINE;
}
var CONDITION_CHARS = 480;
function listedAs(requests, title, instead = CONDITION_LINE) {
  const asks = requests.join(" ");
  if (asks.length === 0)
    return { title };
  return asks.length <= CONDITION_CHARS ? { title, condition: asks } : { title: instead };
}
function saidLine(src, o) {
  const body = oneLine(src.body);
  const title = oneLine(src.title);
  const lead = oneLine(o.lead);
  const max = o.max ?? SAID_LINE_BYTES;
  const mark = (t) => t.endsWith("\u2026") ? t : `${t} \u2026`;
  const own = asksOf(src.title ?? "").asks;
  const later = newerAsks(src);
  const beside = (words2, asks2) => asks2.length === 0 ? words2 : `${words2} \u2014 ${asks2.map((a) => a.words).join(" ")}`;
  if (body.length === 0 || bare(lead) === bare(body)) {
    const more2 = [...notIn(own, lead), ...later];
    const text = beside(lead, more2);
    if (more2.length === 0)
      return { text, cut: false, held: false };
    return { text: bytes(text) <= max ? text : CONDITION_LINE, cut: true, held: true };
  }
  const { asks, known } = asksOf(src.body);
  const size = bytes(body);
  if (own.length === 0 && asks.length === 0 && later.length === 0)
    return size <= (o.whole ?? 0) ? { text: body, cut: false, held: false } : { text: mark(lead), cut: true, held: false };
  const more = notIn(own, body);
  if (asks.length > 0 || own.length === 0) {
    const text = beside(body, [...more, ...later]);
    if (bytes(text) <= Math.max(o.whole ?? 0, Math.min(max, SAID_LINE_BYTES)))
      return { text, cut: false, held: true };
  }
  if (known && (more.length === 0 || lead.includes(title))) {
    const text = mark(beside(lead, [...asks.filter((a) => !lead.includes(a.words)), ...later]));
    if (bytes(text) <= max)
      return { text, cut: true, held: true };
  }
  return { text: CONDITION_LINE, cut: true, held: true };
}

// src/core/recall/standing.ts
var STANDING_MAX_POINTERS = 2;
function live(store, id) {
  const r = store.row(id);
  return r !== undefined && r.archived === 0 && r.superseded_by === null && !(r.body === "" && r.content_hash === "");
}
function ids(list) {
  return list.slice(0, STANDING_MAX_POINTERS).map((x) => `[${x}]`).join(", ");
}
function unsettledIn(store, id, pairs) {
  return pairs.some((p) => p.via === null && p.state === "unsettled" && p.a === id && live(store, p.a) && live(store, p.b));
}
function unsettledAmong(store, ids2) {
  const out = new Set;
  if (ids2.length === 0)
    return out;
  try {
    const all = store.contradictionsOf(ids2);
    for (const id of ids2) {
      if (unsettledIn(store, id, all.get(id) ?? []))
        out.add(id);
    }
  } catch {
    return new Set;
  }
  return out;
}
function unsettledCompetition(store, candidates, day, tune) {
  const out = new Map;
  const reached = new Set(candidates.filter((c) => c.linkOnly !== true && c.cue + c.semantic > 0).map((c) => c.id));
  if (reached.size < 2 || !(tune.k > 0))
    return out;
  try {
    const all = store.contradictionsOf([...reached]);
    const vectors = new Map;
    const vec = (id) => {
      if (!vectors.has(id))
        vectors.set(id, store.vectorOf(id));
      return vectors.get(id) ?? null;
    };
    const room = 1 - tune.simFloor;
    for (const id of reached) {
      for (const p of all.get(id) ?? []) {
        if (!reached.has(p.b) || !unsettledIn(store, id, [p]))
          continue;
        const va = vec(p.a);
        const vb = vec(p.b);
        if (va === null || vb === null || va.length !== vb.length)
          continue;
        const sim = room > 0 ? Math.min(1, Math.max(0, (cosine(va, vb) - tune.simFloor) / room)) : 0;
        const born = store.row(p.b)?.birth_day;
        const age = typeof born === "number" ? Math.max(0, day - born) : Number.POSITIVE_INFINITY;
        const fresh = tune.windowDays > 0 ? Math.max(0, 1 - age / tune.windowDays) : 0;
        const factor = 1 - Math.min(1, tune.k) * sim * fresh;
        if (!(factor < 1))
          continue;
        const prev = out.get(id);
        if (prev === undefined || factor < prev.factor)
          out.set(id, { with: p.b, factor, sim, fresh });
      }
    }
  } catch {
    return new Map;
  }
  return out;
}
function standingOf(store, id, opts = {}) {
  const pairs = (opts.pairs ?? store.contradictionsOf([id]).get(id) ?? []).filter((p) => p.via === null && p.state !== "withdrawn");
  let changedOver = false;
  const earlier = [];
  const parts = [];
  const correctedBy = [];
  const corrects = [];
  const disagrees = [];
  const unsettled = [];
  for (const p of pairs) {
    const other = p.a === id ? p.b : p.a;
    if (p.state === "settled") {
      if (p.how === "changed") {
        if (p.over === id && p.holds !== null)
          changedOver = true;
        else if (p.holds === id && p.over !== null)
          (isFoldPair(p) ? parts : earlier).push(p.over);
      } else if (p.how === "corrected") {
        if (p.over === id && p.holds !== null)
          correctedBy.push(p.holds);
        else if (p.holds === id && p.over !== null)
          corrects.push(p.over);
      } else if (p.how === "open") {
        disagrees.push(other);
      }
    } else if (unsettledIn(store, id, [p])) {
      unsettled.push(p.b);
    }
  }
  const rank = opts.rank;
  for (const list of [earlier, parts]) {
    if (rank === undefined || list.length < 2)
      continue;
    const at = new Map(list.map((x) => [x, rank(x)]));
    list.sort((x, y) => {
      const a = at.get(x);
      const b = at.get(y);
      if (a === undefined || b === undefined)
        return a === undefined && b === undefined ? 0 : a === undefined ? 1 : -1;
      return b - a;
    });
  }
  const after = changedOver ? labelHead(store, id) : null;
  const now = after === null || after.held === true ? [] : [after.id];
  const front = [];
  const back = [];
  const said = [];
  if (opts.byId === true) {
    const row = store.row(id);
    if (row !== undefined && row.superseded_by !== null) {
      front.push(`Replaced by [${row.superseded_by}]`);
      said.push(`replaced by ${row.superseded_by}`);
    }
  }
  const correctors = correctedBy.filter((x) => !erasedRow(store, x));
  if (correctors.length > 0) {
    front.push(`Corrected by ${ids(correctors)}`);
    said.push(`corrected by ${correctors.slice(0, STANDING_MAX_POINTERS).join(", ")}`);
  } else if (correctedBy.length > 0) {
    front.push("Corrected (the correction was erased)");
    said.push("corrected; the correction was erased");
  }
  if (after?.erased === true) {
    front.push("Earlier (its replacement was erased)");
    said.push("earlier; its replacement was erased");
  } else if (after?.held === true && !SAME_SAID_SOURCES.has(newestOverIn(pairs, id)?.source ?? "")) {
    front.push("Earlier (its replacement was deleted)");
    said.push("earlier; its replacement was deleted");
  } else if (now.length > 0) {
    if (after?.folded === true) {
      front.push(`Folded into ${ids(now)}`);
      said.push(`folded into ${now.slice(0, STANDING_MAX_POINTERS).join(", ")}`);
    } else if (after?.faded === true) {
      front.push(`Earlier (its replacement ${ids(now)} has faded)`);
      said.push(`earlier \u2014 its replacement ${now.join(", ")} has faded`);
    } else {
      front.push(`Earlier (now ${ids(now)})`);
      said.push(`earlier \u2014 now ${now.slice(0, STANDING_MAX_POINTERS).join(", ")}`);
    }
  }
  if (unsettled.length > 0) {
    front.push(`Unsettled \u2014 may be out of date, see ${ids(unsettled)}`);
    said.push(`unsettled \u2014 may be out of date, see ${unsettled.slice(0, STANDING_MAX_POINTERS).join(", ")}`);
  }
  if (earlier.length > 0) {
    back.push(`earlier: ${ids(earlier)}`);
    said.push(`earlier: ${earlier.slice(0, STANDING_MAX_POINTERS).join(", ")}`);
  }
  if (parts.length > 0 && opts.led !== true) {
    back.push(`folds in ${ids(parts)}`);
    said.push(`folds in ${parts.slice(0, STANDING_MAX_POINTERS).join(", ")}`);
  }
  if (corrects.length > 0) {
    back.push(`corrects ${ids(corrects)}`);
    said.push(`corrects ${corrects.slice(0, STANDING_MAX_POINTERS).join(", ")}`);
  }
  if (disagrees.length > 0) {
    back.push(`disagrees with ${ids(disagrees)}`);
    said.push(`disagrees with ${disagrees.slice(0, STANDING_MAX_POINTERS).join(", ")}`);
  }
  if (said.length === 0)
    return null;
  return {
    prefix: front.length === 0 ? "" : `${front.join("; ")}: `,
    suffix: back.length === 0 ? "" : ` (${back.join("; ")})`,
    note: said.join("; ")
  };
}
var HEAD_MAX_STEPS = 50;
function liveRow(store, id) {
  const r = store.row(id);
  return r !== undefined && r.archived === 0 && r.superseded_by === null && !(r.body === "" && r.content_hash === "");
}
function pairOrder(a, b) {
  return a.flagged_day - b.flagged_day || a.created_at - b.created_at;
}
function newestOverIn(pairs, id) {
  const mine = [...pairs].reverse().filter((p) => p.state === "settled" && p.via === null && p.over === id && p.holds !== null && (p.how === "changed" || p.how === "corrected")).sort(pairOrder);
  return mine[mine.length - 1];
}
function newestOver(store, id) {
  return newestOverIn(store.contradictionsOf([id]).get(id) ?? [], id);
}
function erasedRow(store, id) {
  const r = store.row(id);
  return r !== undefined && r.archived === 1 && r.body === "" && r.content_hash === "";
}
function changedByErased(store, id) {
  try {
    const holder = newestHolder(store, id);
    return holder !== null && erasedRow(store, holder);
  } catch {
    return false;
  }
}
function notCurrent(store, id) {
  return headOf(store, id) !== null || changedByErased(store, id);
}
function replacementGone(store, id) {
  try {
    const after = labelHead(store, id);
    return after?.erased === true || after?.held === true;
  } catch {
    return false;
  }
}
function newestHolder(store, id) {
  return newestOver(store, id)?.holds ?? null;
}
function isFoldPair(p) {
  return p.how === "changed" && p.source === FOLD_SOURCE;
}
function foldedOver(store, id, head) {
  if (head === null)
    return false;
  try {
    const p = newestOver(store, id);
    return p !== undefined && isFoldPair(p) && p.holds === head;
  } catch {
    return false;
  }
}
function foldedOverIn(pairs, id, head) {
  if (head === null)
    return false;
  const p = newestOverIn(pairs, id);
  return p !== undefined && isFoldPair(p) && p.holds === head;
}
function headOf(store, id) {
  try {
    const seen = new Set([id]);
    const start = store.row(id);
    if (start === undefined)
      return null;
    let next = start.superseded_by ?? newestHolder(store, id);
    let end = null;
    for (let steps = 0;next !== null && steps < HEAD_MAX_STEPS; steps++) {
      if (seen.has(next))
        break;
      seen.add(next);
      const r = store.row(next);
      if (r === undefined)
        break;
      if (!liveRow(store, next)) {
        next = r.superseded_by;
        continue;
      }
      end = next;
      next = newestHolder(store, next);
    }
    return end === id ? null : end;
  } catch {
    return null;
  }
}
var NEWER_MAX = 20;
function newerThan(store, id) {
  const out = [];
  const parts = [];
  try {
    const seen = new Set([id]);
    const next = [id];
    for (let at = next.shift();at !== undefined && seen.size <= NEWER_MAX; at = next.shift()) {
      const to = [store.row(at)?.superseded_by ?? null];
      for (const p of store.contradictionsOf([at]).get(at) ?? []) {
        if (p.state === "withdrawn")
          continue;
        to.push(p.over === at ? p.holds : p.over === null && p.a === at ? p.b : null);
        if (at === id && isFoldPair(p) && p.holds === id)
          parts.push(p.over);
      }
      for (const t of to) {
        if (t === null || seen.has(t))
          continue;
        seen.add(t);
        next.push(t);
        const r = liveRow(store, t) ? store.row(t) : undefined;
        if (r !== undefined)
          out.push(r);
      }
    }
    for (const t of parts) {
      const r = t !== null && !seen.has(t) && liveRow(store, t) ? store.row(t) : undefined;
      if (r !== undefined)
        out.push(r);
    }
  } catch {}
  return out;
}
function withNewer(store, id, src) {
  const newer = newerThan(store, id);
  return newer.length === 0 ? src : { ...src, newer };
}
var REQUESTS_KEPT = 2000;
var REQUESTS = new WeakMap;
function requestsOf(store, id) {
  const row = store.row(id);
  if (row === undefined)
    return [];
  const newer = newerThan(store, id);
  const of = [row, ...newer].map((r) => `${r.id}:${String(r.revision)}:${r.content_hash}`).join(" ");
  let kept = REQUESTS.get(store);
  if (kept === undefined)
    REQUESTS.set(store, kept = new Map);
  const had = kept.get(id);
  if (had?.of === of)
    return had.asks;
  const asks = sharingAsks({ title: row.title, body: row.body, newer });
  if (kept.size >= REQUESTS_KEPT)
    kept.clear();
  kept.set(id, { of, asks });
  return asks;
}
var FORGOTTEN_REASONS = new Set(["pruned", "faded-by-decay"]);
var CORRECTED_ARCHIVE_REASON = "corrected";
var SAME_SAID_SOURCES = new Set([FOLD_SOURCE, "dream-merge", "retell"]);
function deniedBy(store) {
  let denied;
  return (id) => {
    if (denied === undefined) {
      try {
        denied = new Set(store.deniedIds?.() ?? []);
      } catch {
        denied = null;
      }
    }
    return denied === null || denied.has(id);
  };
}
function lastSettled(store, pairs) {
  const seqs = pairs.map((p) => {
    const trail = store.contradictionSettles?.({ pairId: p.id }) ?? [];
    return trail.reduce((n, s) => s.action === "settle" && s.undone === 0 ? Math.max(n, s.seq) : n, -1);
  });
  const last = seqs.pop() ?? -1;
  return last >= 0 && seqs.every((n) => n < last);
}
function labelHead(store, id) {
  try {
    const denied = deniedBy(store);
    const seen = new Set([id]);
    const start = store.row(id);
    if (start === undefined)
      return null;
    let end = null;
    let gone = null;
    let held = null;
    let erased = null;
    let sameSaid = start.superseded_by !== null;
    const crossed = [];
    let stopped = false;
    const over = (x) => {
      const pairs = store.contradictionsOf([x]).get(x) ?? [];
      const p = newestOverIn(pairs.filter((q) => q.holds === null || !denied(q.holds)), x) ?? newestOverIn(pairs, x);
      if (p !== undefined && SAME_SAID_SOURCES.has(p.source))
        sameSaid = true;
      if (p !== undefined)
        crossed.push(p);
      return p;
    };
    const first = start.superseded_by === null ? over(id) : undefined;
    let next = start.superseded_by ?? first?.holds ?? null;
    for (let steps = 0;next !== null && steps < HEAD_MAX_STEPS; steps++) {
      if (next === id && lastSettled(store, crossed))
        return null;
      if (seen.has(next))
        break;
      seen.add(next);
      const r = store.row(next);
      if (r === undefined)
        break;
      if (liveRow(store, next)) {
        if (stopped) {} else if (denied(next))
          held = next;
        else
          end = next;
      } else if (r.superseded_by !== null) {
        next = r.superseded_by;
        continue;
      } else {
        const forgotten = FORGOTTEN_REASONS.has(r.archived_reason ?? "");
        if (sameSaid || !forgotten && r.archived_reason !== CORRECTED_ARCHIVE_REASON)
          stopped = true;
        if (!sameSaid && gone === null && erasedRow(store, next))
          erased = next;
        if (!stopped && forgotten && !denied(next))
          gone = next;
      }
      next = over(next)?.holds ?? null;
    }
    const folded = first !== undefined && isFoldPair(first) && first.holds === (end ?? held);
    if (end !== null)
      return end === id ? null : { id: end, faded: false, folded };
    if (gone !== null)
      return { id: gone, faded: true, folded: false };
    if (erased !== null && held === null)
      return { id: erased, faded: false, folded: false, erased: true };
    return held === null ? null : { id: held, faded: false, folded, held: true };
  } catch {
    return null;
  }
}
function earlierMark(head, folded = false, faded = false) {
  if (faded)
    return `earlier (its replacement ${head} has faded)`;
  return folded ? `folded into ${head}` : `earlier (now ${head})`;
}
var EARLIER_ERASED = "earlier (its replacement was erased)";
function earlierMarkOf(store, id) {
  const h = labelHead(store, id);
  if (h?.erased === true)
    return EARLIER_ERASED;
  return h === null || h.held === true ? null : earlierMark(h.id, h.folded, h.faded);
}

// src/core/handoff/index.ts
var HANDOFF_ROLE = "handoff";
var HANDOFF_KIND = "place";
var HANDOFF_WRITTEN_EVENT = "handoff.written";
var HANDOFF_SHOWN_EVENT = "handoff.shown";
var HANDOFF_REFUSED_EVENT = "handoff.refused";
var HANDOFF_CLEARED_EVENT = "handoff.cleared";
var HANDOFF_MAX_BYTES = 2048;
var HANDOFF_EXCERPT_BYTES = 160;
var HANDOFF_RESERVE_MAX_BYTES = 1949;
var HANDOFF_RESERVE_MARGIN_BYTES = 48;
var HANDOFF_RESERVE_MIN_BUDGET_MULTIPLE = 8;
function reserveBytes(blockBytes, budgetBytes) {
  let best = 0;
  for (const b of blockBytes) {
    if (b <= 0)
      continue;
    const want = Math.min(b + HANDOFF_RESERVE_MARGIN_BYTES, HANDOFF_RESERVE_MAX_BYTES);
    if (want * HANDOFF_RESERVE_MIN_BUDGET_MULTIPLE <= budgetBytes && want > best)
      best = want;
  }
  return best;
}
var HANDOFF_LIFE_DAYS = 14;
var HANDOFF_META_SCOPE = "scope";
var HANDOFF_META_WRITTEN_ON = "writtenOn";
var HANDOFF_META_WRITTEN_DAY = "writtenDay";
var HANDOFF_META_SESSION = "session";
var HANDOFF_META_MODEL = "model";
var HANDOFF_META_WRITTEN_AT = "writtenAt";
var HANDOFF_META_BUILD = "build";
var HANDOFF_VERSION_MAX_CHARS = 16;
var HANDOFF_LEAD_LINES = 5;
var HANDOFF_LEAD_LINE_BYTES = 240;
var SESSION_SHORT_CHARS = 8;
var REAL_SENTENCE_WORDS = 4;
var HANDOFF_OTHERS_SHOWN = 2;
var LAST_HERE_TITLE_BYTES = 100;
var WAKE_MARKER = "<!-- counterparts:wake";
function sessionKey(session) {
  return typeof session === "string" && session.trim().length > 0 ? session : null;
}
function byteLengthOf(s) {
  return new TextEncoder().encode(s).length;
}
function flatten(text) {
  return text.replace(/[\p{Cc}\p{Cf}]/gu, (c) => /\s/u.test(c) ? " " : "").replace(/\s+/g, " ").trim();
}
function isHandoffDoc(doc) {
  return doc.type === "schema" && doc.meta["role"] === HANDOFF_ROLE;
}
function isHandoffRow(store, id) {
  const row = store.row(id);
  if (row === undefined || row.type !== "schema" || row.kind !== HANDOFF_KIND)
    return false;
  try {
    return isHandoffDoc(store.readProse(id));
  } catch {
    return false;
  }
}
function handoffAuthorship(store, id) {
  try {
    if (!isHandoffRow(store, id))
      return null;
    const row = store.row(id);
    const meta = store.readProse(id).meta;
    const session = meta[HANDOFF_META_SESSION];
    const metaAt = meta[HANDOFF_META_WRITTEN_AT];
    const on = meta[HANDOFF_META_WRITTEN_ON];
    let at = typeof metaAt === "number" && Number.isFinite(metaAt) ? metaAt : null;
    try {
      const logged = store.eventLog({ name: HANDOFF_WRITTEN_EVENT, ref: id, order: "desc", limit: 1 })[0];
      if (logged !== undefined)
        at = logged.at;
    } catch {}
    if (at === null)
      at = row?.updated_at ?? row?.created_at ?? null;
    return {
      session: typeof session === "string" && session.length > 0 ? session : null,
      at,
      on: typeof on === "string" && /^\d{4}-\d{2}-\d{2}$/.test(on) ? on : null,
      scope: typeof meta[HANDOFF_META_SCOPE] === "string" && meta[HANDOFF_META_SCOPE].length > 0 ? meta[HANDOFF_META_SCOPE] : null
    };
  } catch {
    return null;
  }
}
function liveHandoffRows(store) {
  const out = [];
  for (const id of store.list({ type: "schema", kind: HANDOFF_KIND, archived: false })) {
    try {
      const meta = store.readProse(id).meta;
      if (meta["role"] !== HANDOFF_ROLE)
        continue;
      const scope = meta[HANDOFF_META_SCOPE];
      const day = meta[HANDOFF_META_WRITTEN_DAY];
      const session = meta[HANDOFF_META_SESSION];
      const at = meta[HANDOFF_META_WRITTEN_AT];
      out.push({
        id,
        scope: typeof scope === "string" ? scope : "",
        writtenDay: typeof day === "number" ? day : null,
        session: typeof session === "string" && session.length > 0 ? session : null,
        writtenAt: typeof at === "number" && Number.isFinite(at) ? at : null
      });
    } catch {
      continue;
    }
  }
  return out;
}
function newer(a, b) {
  const da = a.writtenDay ?? -1;
  const db = b.writtenDay ?? -1;
  if (da !== db)
    return da > db;
  const ta = a.writtenAt ?? -1;
  const tb = b.writtenAt ?? -1;
  if (ta !== tb)
    return ta > tb;
  return a.id > b.id;
}
function newestBy(rows, key) {
  const best = new Map;
  for (const r of rows) {
    if (r.scope.length === 0)
      continue;
    const k = key(r);
    const held = best.get(k);
    if (held === undefined || newer(r, held))
      best.set(k, r);
  }
  return best;
}
function newestPerScope(rows) {
  return newestBy(rows, (r) => r.scope);
}
function newestPerKey(rows) {
  return newestBy(rows, (r) => `${r.scope}\x00${r.session ?? ""}`);
}
function findHandoffRow(store, scope, session) {
  const want = scope.trim();
  if (want.length === 0)
    return null;
  const rows = liveHandoffRows(store).filter((r) => r.scope === want && (session === undefined || r.session === (session ?? null)));
  return newestPerScope(rows).get(want)?.id ?? null;
}
function duplicateHandoffRows(store, scope, session = null) {
  const want = scope.trim();
  if (want.length === 0)
    return [];
  const rows = liveHandoffRows(store).filter((r) => r.scope === want && r.session === session);
  const winner = newestPerScope(rows).get(want)?.id ?? null;
  return rows.filter((r) => r.id !== winner).map((r) => r.id);
}
function readHandoff(store, scope, session) {
  const id = findHandoffRow(store, scope, session);
  if (id === null)
    return null;
  return handoffOf(store, { id, scope: scope.trim(), writtenDay: null, session: null, writtenAt: null });
}
function liveHandoffsFor(store, scope, day, lifeDays = HANDOFF_LIFE_DAYS) {
  const want = scope.trim();
  if (want.length === 0)
    return [];
  return handoffsNewestFirst(store, liveHandoffRows(store).filter((r) => r.scope === want), day, lifeDays);
}
function handoffsNewestFirst(store, rows, day, lifeDays) {
  const kept = [...newestPerKey(rows).values()].filter((r) => r.writtenDay !== null && daysLeft(r.writtenDay, day, lifeDays) > 0).sort((a, b) => newer(a, b) ? -1 : newer(b, a) ? 1 : 0);
  const out = [];
  for (const r of kept) {
    const h = handoffOf(store, r);
    if (h !== null && !expired(h, day, lifeDays))
      out.push(h);
  }
  return out;
}
function handoffOf(store, live2) {
  const id = live2.id;
  let doc;
  try {
    doc = store.readProse(id);
  } catch {
    return null;
  }
  const scope = live2.scope;
  const row = store.row(id);
  const writtenDay = doc.meta[HANDOFF_META_WRITTEN_DAY];
  const writtenOn = doc.meta[HANDOFF_META_WRITTEN_ON];
  const session = doc.meta[HANDOFF_META_SESSION];
  const model = doc.meta[HANDOFF_META_MODEL];
  const writtenAt = doc.meta[HANDOFF_META_WRITTEN_AT];
  const build = doc.meta[HANDOFF_META_BUILD];
  return {
    id,
    scope,
    body: doc.body,
    bytes: byteLengthOf(doc.body),
    writtenOn: typeof writtenOn === "string" ? writtenOn : "",
    writtenDay: typeof writtenDay === "number" ? writtenDay : null,
    session: typeof session === "string" && session.length > 0 ? session : null,
    model: isModelId(model) ? model : null,
    writtenAt: typeof writtenAt === "number" && Number.isFinite(writtenAt) ? writtenAt : null,
    build: isVersion(build) ? build : null,
    version: row?.revision ?? 0
  };
}
function isVersion(v) {
  return typeof v === "string" && v.length <= HANDOFF_VERSION_MAX_CHARS && /^\d+(\.\d+){0,3}(-[0-9A-Za-z.]+)?$/.test(v);
}
function versionOlder(a, b) {
  if (!isVersion(a) || !isVersion(b))
    return false;
  const parse = (v) => {
    const cut = v.indexOf("-");
    const core = cut < 0 ? v : v.slice(0, cut);
    return { nums: core.split(".").map(Number), tag: cut >= 0 };
  };
  const pa = parse(a);
  const pb = parse(b);
  for (let i = 0;i < Math.max(pa.nums.length, pb.nums.length); i++) {
    const x = pa.nums[i] ?? 0;
    const y = pb.nums[i] ?? 0;
    if (x !== y)
      return x < y;
  }
  return pa.tag && !pb.tag;
}
function staleWords(opts) {
  const release = versionOlder(opts.writtenWith, opts.installed);
  if (!release && opts.newerChapter !== true)
    return null;
  const age = opts.age ?? null;
  const old = age !== null && Number.isFinite(age) && age >= 1 ? `${String(Math.floor(age))} ${age < 2 ? "day" : "days"} old` : null;
  const since = opts.newerChapter !== true ? null : old === null ? "a newer chapter here since" : `${old}, with a newer chapter here since`;
  const parts = [since ?? old, release ? `release ${opts.writtenWith} then, ${opts.installed} now` : null];
  return parts.filter((p) => p !== null).join("; ");
}
function expired(h, day, lifeDays = HANDOFF_LIFE_DAYS) {
  if (h.writtenDay === null)
    return true;
  return daysLeft(h.writtenDay, day, lifeDays) <= 0;
}
function daysLeft(writtenDay, day, lifeDays = HANDOFF_LIFE_DAYS) {
  return lifeDays - (day - writtenDay);
}
var EXCERPT_MIN_SENTENCE = 20;
var ELLIPSIS = "\u2026";
function isHeading(line) {
  const t = line.trim();
  return t.length === 0 || /^#{1,6}\s/.test(t) || /^[=-]{3,}$/.test(t);
}
function excerpt(body, capBytes = HANDOFF_EXCERPT_BYTES) {
  const lines = body.split(`
`);
  const line = lines.find((l) => !isHeading(l)) ?? lines.find((l) => l.trim().length > 0) ?? body;
  const flat = flatten(line).replace(/^(?:[-*+\u2022]|\d{1,3}[.)])\s+/u, "");
  let first = flat;
  for (const m of flat.matchAll(/[.!?](?=\s)/gu)) {
    const end = (m.index ?? 0) + 1;
    if (end < EXCERPT_MIN_SENTENCE)
      continue;
    first = flat.slice(0, end);
    break;
  }
  return cutToBytes(first, capBytes);
}
function laterWords(m) {
  const words2 = excerpt(m.title, LAST_HERE_TITLE_BYTES);
  return m.more === true && !words2.endsWith("\u2026") ? `${words2} \u2026` : words2;
}
function laterQuote(m) {
  const own = (m.title ?? "").trim();
  const title = own.length > 0 ? own : excerpt(m.body);
  const bare2 = (s) => flatten(s).replace(/[.\u2026\s]+$/u, "");
  const words2 = excerpt(title, LAST_HERE_TITLE_BYTES);
  const more = bare2(words2) !== bare2(m.body);
  const limited = more ? limitsSharing(flatten(own)) || limitsSharing(flatten(m.body)) : limitsSharing(flatten(own)) && !limitsSharing(words2);
  return limited || m.newer !== undefined && sharingAsks(m).length > 0 ? null : { title, more };
}
function nextAt(flat) {
  let at = -1;
  for (const m of flat.matchAll(/(?<![\p{L}\p{N}])next\b[^.:!?]{0,24}:/giu))
    at = m.index ?? at;
  return at;
}
function shortSession(session) {
  return (session ?? "unknown").slice(0, SESSION_SHORT_CHARS);
}
var NOT_SEATS = new Set(["NEXT", "TODO", "DONE", "NOTE", "NOTES", "STATUS", "WIP", "OPEN", "LIVE", "PLAN", "HANDOFF"]);
function seatOf(body) {
  const word = /^([A-Z][A-Z0-9]{3,})\b/.exec(body.trim())?.[1];
  return word === undefined || NOT_SEATS.has(word) ? null : word;
}
function withoutLabel(body) {
  return body.replace(/^\s*[A-Z][A-Z0-9-]{3,}\s+\d\d-\d\d(\s+\d\d?:\d\d)?(\s+\([^)]*\))?\s*[:.]?\s*/, "");
}
function firstRealSentence(body) {
  const flat = flatten(withoutLabel(body)).replace(/^[A-Z][A-Z0-9-]{3,}\s*[:.]\s*/, "");
  let last = flat;
  for (const p of flat.split(/(?<=[.!?])\s+/)) {
    last = p;
    if ((p.match(/[A-Za-z]{2,}/g) ?? []).length >= REAL_SENTENCE_WORDS)
      return p;
  }
  return last;
}
var TITLE_WORDS = (x) => (x.toLowerCase().match(/[a-z0-9#.]{3,}/g) ?? []).map((w) => w.replace(/\.$/, ""));
function titleInLead(title, lead, share) {
  const t = TITLE_WORDS(title);
  if (t.length === 0)
    return false;
  const l = new Set(TITLE_WORDS(lead));
  return t.filter((w) => l.has(w)).length / t.length >= share;
}
function leadOf(body, lines, bytes2) {
  const text = withoutLabel(body);
  const all = handoffLead(text, Number.MAX_SAFE_INTEGER, bytes2);
  const kept = handoffLead(text, lines, bytes2);
  const out = [...kept];
  const size = (x) => x.reduce((n, l) => n + byteLengthOf(l) + 1, 0);
  const nextLast = /^next\b/i.test(out[out.length - 1] ?? "");
  while (out.length > 1 && size(out) > bytes2)
    out.splice(nextLast ? out.length - 2 : out.length - 1, 1);
  return { lines: out, cut: out.length < all.length };
}
function handoffLead(body, maxLines = HANDOFF_LEAD_LINES, lineBytes = HANDOFF_LEAD_LINE_BYTES) {
  const pieces = [];
  const sentences = (flat) => {
    let from = 0;
    for (const m of flat.matchAll(/[.!?](?=\s)/gu)) {
      const end = (m.index ?? 0) + 1;
      if (end - from < EXCERPT_MIN_SENTENCE)
        continue;
      pieces.push({ text: cutToBytes(flat.slice(from, end).trim(), lineBytes), next: false });
      from = end;
    }
    const rest = flat.slice(from).trim();
    if (rest.length > 0)
      pieces.push({ text: cutToBytes(rest, lineBytes), next: false });
  };
  const lines = body.split(`
`).filter((l) => !isHeading(l) && l.trim().length > 0).map(flatten);
  let nextLine = -1;
  for (let i = lines.length - 1;i >= 0 && nextLine < 0; i--)
    if (nextAt(lines[i] ?? "") >= 0)
      nextLine = i;
  lines.forEach((flat, i) => {
    const at = i === nextLine ? nextAt(flat) : -1;
    if (byteLengthOf(flat) <= lineBytes) {
      pieces.push({ text: flat, next: at >= 0 });
      return;
    }
    if (at < 0) {
      sentences(flat);
      return;
    }
    const before = flat.slice(0, at).replace(/[\s,;\u2014-]+$/u, "");
    if (before.length > 0)
      sentences(before);
    pieces.push({ text: cutToBytes(flat.slice(at), lineBytes), next: true });
  });
  if (pieces.length === 0)
    return [excerpt(body)];
  if (pieces.length <= maxLines)
    return pieces.map((p) => p.text);
  const part = pieces.findIndex((p) => p.next);
  if (part < 0 || part < maxLines || maxLines < 2)
    return pieces.slice(0, maxLines).map((p) => p.text);
  return [...pieces.slice(0, maxLines - 1), pieces[part]].map((p) => p.text);
}
function cutToBytes(first, capBytes) {
  if (byteLengthOf(first) <= capBytes)
    return first;
  const room = Math.max(0, capBytes - byteLengthOf(ELLIPSIS));
  const bytes2 = new TextEncoder().encode(first);
  const prefix = new TextDecoder("utf-8", { fatal: false }).decode(bytes2.slice(0, room));
  const clean = prefix.replace(/\uFFFD+$/u, "");
  const atEnd = /^\s/u.test(first.slice(clean.length));
  const space = clean.lastIndexOf(" ");
  const word = first.slice(space + 1).split(/\s/u, 1)[0] ?? "";
  const kept = atEnd || space <= 0 || byteLengthOf(word) > room ? clean : clean.slice(0, space);
  return `${kept.trimEnd()}${ELLIPSIS}`;
}
var WIDEST_POINTER_SINCE = {
  written: "12-31 23:59",
  stale: staleWords({
    writtenWith: "8".repeat(HANDOFF_VERSION_MAX_CHARS),
    installed: "9".repeat(HANDOFF_VERSION_MAX_CHARS),
    newerChapter: true,
    age: 9999
  })
};
function modelWords(id) {
  const bare2 = id.replace(/^claude-/, "").replace(/\[[^\]]*\]$/, "").replace(/-\d{8}$/, "");
  const m = /^([a-z]+)-(\d{1,2}(?:-\d{1,2})*)$/.exec(bare2);
  const family = m?.[1];
  const version = m?.[2];
  if (family === undefined || version === undefined)
    return flatten(id);
  return `${family.charAt(0).toUpperCase()}${family.slice(1)} ${version.replace(/-/g, ".")}`;
}
function sessionWords(session, model, reader = null) {
  const who = session === null || session.length === 0 ? "an earlier session" : !isKnownSession(session) ? UNIDENTIFIED_SESSION_WORDS : isKnownSession(reader) && session === reader ? "this session" : `session ${flatten(session).slice(0, 8)}`;
  return model === null ? who : `${who} on ${modelWords(model)}`;
}
var UNIDENTIFIED_SESSION_WORDS = "a session that hadn't been identified yet";
function whenWords(h, since, author = null, nested = false) {
  const by = author === null ? "" : ` by ${author}`;
  if (since === null || since.written.length === 0) {
    const on = /^\d{4}-\d{2}-\d{2}$/.test(h.writtenOn.trim()) ? h.writtenOn.trim() : "an unrecorded date";
    return `${on}${by}`;
  }
  const stale = since.stale === undefined || since.stale === null ? "" : nested ? ` \u2014 ${since.stale}` : ` (${since.stale})`;
  return `written ${since.written}${by}${stale}`;
}
var PLAN_STATUSES = ["planned", "proposed", "asked"];
var SINCE_SHOWN = 3;
var SINCE_TITLE_BYTES = 60;
var SINCE_SAME_ANSWER_MS = 5 * 60000;
var SINCE_READ = 30;
function planWord(status, unresolved) {
  if (typeof status === "string" && PLAN_STATUSES.includes(status))
    return status;
  return unresolved ? "open" : null;
}
function sinceLine(plans, several) {
  const shown = plans.items.slice(0, SINCE_SHOWN);
  if (shown.length === 0)
    return null;
  const more = plans.more + plans.items.length - shown.length;
  const lead = several ? "Since the newest handoff here:" : "Since this handoff:";
  const list = shown.map((p) => `${p.title} (${p.word}, ${p.id})`).join("; ");
  return flatten(`${lead} ${list}${more > 0 ? `; and ${String(more)} more` : ""}.`);
}
function scopeSpellings(scope) {
  const trimmed = scope.trim();
  const bare2 = trimmed.replace(/\/+$/, "");
  return bare2.length > 0 && bare2 !== trimmed ? [trimmed, bare2] : [trimmed];
}
var HANDOFFS_HERE_HANDLE = "handoffs here";
var STANDS_HEAD = "Where this folder stands:";
var STANDS_BEFORE = "Before that:";
var STANDS_SINCE = "Since then:";
var STANDS_OTHERS = "Other handoffs here, newest first:";
function chapterNamed(e) {
  const t = (e.chapter.title ?? "").trim() || e.chapter.excerpt.trim();
  return t.length === 0 ? "" : ` \u2014 "${excerpt(t, LAST_HERE_TITLE_BYTES)}" (${e.chapter.id})`;
}
var FURTHER_DOWN = "(further down) ";
function entryWords(e, reader, says) {
  const chapter = e.mentions.find((m) => m.kind === "chapter" || m.kind === "later");
  const handoff = e.mentions.find((m) => m.kind === "handoff");
  const said = e.mentions.find((m) => m.kind === "said");
  const model = chapter?.kind === "chapter" ? chapter.entry.chapter.model : handoff?.h.handoff.model ?? null;
  const session = chapter?.session ?? handoff?.session ?? said?.session ?? null;
  const who = sessionWords(session, model, reader);
  const parts = [];
  let chapterBytes = 0;
  if (chapter?.kind === "chapter") {
    const c = chapter.entry.chapter;
    const titled = (c.title ?? "").trim().length > 0;
    const first = chapter.sentence && handoff === undefined && titled && c.excerpt.length > 0 ? ` ${excerpt(c.excerpt, HANDOFF_EXCERPT_BYTES)}` : "";
    parts.push(`${who}, ${chapter.entry.when}${chapterNamed(chapter.entry)}.${first}`);
  } else if (chapter?.kind === "later") {
    const l = chapter.later;
    const what = l.memory === null ? handoff === undefined && l.unquoted !== true ? ", no chapter, not written up yet." : ", no chapter." : `, no chapter \u2014 "${laterWords(l.memory)}" (${l.memory.id}).`;
    parts.push(`${who}, ${l.when}${what}`);
  }
  if (parts[0] !== undefined)
    chapterBytes = byteLengthOf(parts[0]);
  if (said !== undefined) {
    const s = said.said;
    parts.push(`${parts.length === 0 ? `${who}, last` : "Last"} said ${s.when}: "${s.quote}" \u2014 recall "${s.handle}".`);
  }
  let lead = [];
  let handoffBytes = 0;
  if (handoff !== undefined) {
    const h = handoff.h;
    const when = whenWords(h.handoff, h.since);
    const own = handoffLead(h.handoff.body, handoff.lead);
    const asks = says === SAID_BARE ? null : asksPast(h.handoff.body, own);
    const held = asks !== null && (says === SAID_NAMES || asks === CONDITION_LINE);
    const lines = held ? [HANDOFF_CONDITION_LINE] : asks === null ? own : own.length === 1 ? [`${own[0] ?? ""} \u2014 ${asks}`] : [...own, `${FURTHER_DOWN}${asks}`];
    const open = `${parts.length === 0 ? `a handoff from ${who},` : "Its handoff,"} ${h.since === null ? `on ${when}` : when} (${h.handoff.id})`;
    const words2 = lines.length === 1 ? `${open}: ${lines[0] ?? ""}` : `${open}:`;
    if (lines.length > 1)
      lead = lines.map((l) => `  ${l}`);
    handoffBytes = byteLengthOf(words2) + 1 + lead.reduce((n, l) => n + byteLengthOf(l) + 1, 0);
    parts.push(words2);
  }
  return { head: parts.join(" "), lead, handoffId: handoff?.h.handoff.id ?? null, handoffBytes, chapterBytes };
}
function handoffQuoted(body, names) {
  const words2 = excerpt(body);
  const s = saidLine({ body }, { lead: words2, max: 0 });
  return s.text === CONDITION_LINE ? HANDOFF_CONDITION_LINE : names ? words2 : s.text;
}
function otherLine(h, reader, names = false) {
  const on = /^\d{4}-(\d{2}-\d{2})$/.exec(h.writtenOn.trim())?.[1];
  return flatten(`- ${sessionWords(h.session, null, reader)}${on === undefined ? "" : `, ${on}`}: ${handoffQuoted(h.body, names)} (${h.id})`);
}
function doorWords(shown, live2, day, lifeDays) {
  if (live2.length === 0)
    return null;
  const rest = live2.length - shown.length;
  const older = shown.length === 0 ? "" : "older ";
  const count = rest > 0 ? `+${String(rest)} ${older}handoff${rest === 1 ? "" : "s"}: recall "${HANDOFFS_HERE_HANDLE}" lists ${rest === 1 ? "it" : "them"}.` : "";
  if (shown.length === 0)
    return `(${count})`;
  const only = shown.length === 1 && rest === 0 ? shown[0] : undefined;
  if (only !== undefined) {
    const left = only.writtenDay === null ? lifeDays : daysLeft(only.writtenDay, day, lifeDays);
    return `(Expand it by its id with recall; retire it once done with session_end's retireHandoff: [id]. It stops showing after ${left <= 1 ? "one more day" : `${String(left)} more days`} of use.)`;
  }
  return `(${count === "" ? "" : `${count} `}Expand one by its id with recall; retire a finished one with session_end's retireHandoff: [id]. Each stops showing after ${String(lifeDays)} days of use.)`;
}
function standsLadder(input) {
  const lifeDays = input.lifeDays ?? HANDOFF_LIFE_DAYS;
  const reader = input.reader ?? null;
  const live2 = input.handoffs.filter((s) => !expired(s.handoff, input.day, lifeDays));
  const newest = live2[0];
  const others = live2.slice(1, 1 + HANDOFF_OTHERS_SHOWN).map((s) => s.handoff);
  const liveHs = live2.map((s) => s.handoff);
  const leadMost = newest === undefined ? 0 : Math.max(1, handoffLead(newest.handoff.body, HANDOFF_LEAD_LINES).length);
  const later = input.later ?? null;
  const lead = later === null ? input.chapter ?? null : null;
  const before = later?.before ?? null;
  const beforeOk = before !== null && input.named?.(before.entry.chapter.id) !== true;
  const plans = input.plans ?? null;
  const planIds = (plans?.items ?? []).slice(0, 3).map((p) => p.id);
  const said = input.said ?? null;
  const aboutMe = input.aboutMe ?? null;
  const rung = (c2) => {
    const mentions = [];
    if (lead !== null)
      mentions.push({ kind: "chapter", session: lead.entry.chapter.session, at: lead.at, entry: lead.entry, sentence: c2.sentence });
    if (later !== null)
      mentions.push({ kind: "later", session: later.later.session, at: later.at, later: later.later });
    if (c2.before && before !== null)
      mentions.push({ kind: "chapter", session: before.entry.chapter.session, at: before.at, entry: before.entry, sentence: false });
    if (newest !== undefined && !c2.noHandoff)
      mentions.push({ kind: "handoff", session: newest.handoff.session, at: newest.at ?? 0, h: newest, lead: c2.lead });
    if (c2.said && said !== null)
      mentions.push({ kind: "said", session: said.session, at: said.at, said });
    return render(mentions, c2, liveHs, others, { day: input.day, lifeDays, reader, plans: c2.plans ? plans : null, aboutMe: c2.aboutMe ? aboutMe : null, planIds, names: input.names === true || input.bare === true, says: input.bare === true ? SAID_BARE : c2.neutral ? SAID_NAMES : SAID_WHOLE });
  };
  let c = {
    aboutMe: aboutMe !== null,
    said: said !== null,
    sentence: lead !== null && newest === undefined,
    before: beforeOk,
    others: others.length,
    plans: planIds.length > 0,
    lead: leadMost,
    under: true,
    neutral: false,
    noHandoff: false
  };
  const steps = [c];
  const step = (next) => {
    c = { ...c, ...next };
    steps.push(c);
  };
  if (c.aboutMe)
    step({ aboutMe: false });
  if (c.said)
    step({ said: false });
  if (c.sentence)
    step({ sentence: false });
  if (c.before)
    step({ before: false });
  if (newest !== undefined)
    step({ under: false });
  for (let k = others.length - 1;k >= 0; k--)
    step({ others: k });
  if (c.plans)
    step({ plans: false });
  for (let n = leadMost - 1;n >= 1; n--)
    step({ lead: n });
  if (newest !== undefined)
    step({ neutral: true });
  if (newest !== undefined && (lead !== null || later !== null))
    step({ under: true, others: 0, plans: false, noHandoff: true });
  const out = [];
  const seen = new Set;
  for (const s of steps) {
    const r = rung(s);
    if (r === null || seen.has(r.block))
      continue;
    seen.add(r.block);
    out.push(r);
  }
  return out;
}
function render(all, c, liveHs, others, opts) {
  const entries = group(all);
  const kept = c.under ? entries : entries.slice(0, 1);
  const mentions = kept.flatMap((e) => e.mentions);
  const lines = [];
  const bytesOf = new Map;
  let chapterBytes = 0;
  kept.forEach((e, i) => {
    const w = entryWords(e, opts.reader, opts.says);
    if (w.handoffId !== null)
      bytesOf.set(w.handoffId, w.handoffBytes);
    chapterBytes += w.chapterBytes;
    const lead = kept[0];
    const word = i === 0 ? STANDS_HEAD : lead !== undefined && e.at > lead.at ? STANDS_SINCE : STANDS_BEFORE;
    lines.push(flatten(`${word} ${w.head}`), ...w.lead);
  });
  const hasEntry = lines.length > 0;
  const leadShown = liveHs.filter((h) => bytesOf.has(h.id));
  const otherShown = leadShown.length === 0 ? [] : others.slice(0, c.others);
  if (otherShown.length > 0) {
    lines.push(STANDS_OTHERS);
    for (const h of otherShown) {
      const l = otherLine(h, opts.reader, opts.names);
      bytesOf.set(h.id, byteLengthOf(l) + 1);
      lines.push(l);
    }
  }
  const shown = [...leadShown, ...otherShown];
  const door = hasEntry ? doorWords(shown, liveHs, opts.day, opts.lifeDays) : null;
  if (door !== null)
    lines.push(flatten(door));
  const since = opts.plans === null || !hasEntry ? null : sinceLine(opts.plans, liveHs.length > 1);
  if (since !== null)
    lines.push(flatten(since));
  if (opts.aboutMe !== null)
    lines.push(flatten(opts.aboutMe));
  if (lines.length === 0)
    return null;
  return {
    block: lines.join(`
`),
    shown,
    handoffBytes: shown.map((h) => bytesOf.get(h.id) ?? 0),
    live: liveHs.length,
    plans: since === null ? [] : opts.planIds,
    chapter: mentions.some((m) => m.kind === "later" || m.kind === "chapter"),
    chapterBytes,
    said: mentions.some((m) => m.kind === "said"),
    aboutMe: opts.aboutMe !== null,
    aboutMeBytes: opts.aboutMe === null ? 0 : byteLengthOf(flatten(opts.aboutMe)) + 1
  };
}
function group(mentions) {
  const entries = new Map;
  for (const m of mentions) {
    const key = m.session === null || m.session.length === 0 ? `handoff:${m.kind === "handoff" ? m.h.handoff.id : ""}` : `session:${m.session}`;
    const e = entries.get(key);
    entries.set(key, e === undefined ? { key, at: m.at, mentions: [m] } : { key, at: Math.max(e.at, m.at), mentions: [...e.mentions, m] });
  }
  return [...entries.values()].sort((a, b) => Number(b.mentions.some((m) => m.kind === "handoff")) - Number(a.mentions.some((m) => m.kind === "handoff")) || b.at - a.at || (a.key < b.key ? -1 : a.key > b.key ? 1 : 0));
}
function handoffRungBytes(handoffs, day, plans) {
  return standsLadder({ handoffs, day, plans, bare: true }).map((r) => byteLengthOf(r.block));
}
function chapterRungBytes(facts, day, reader) {
  return standsLadder({ handoffs: [], day, reader, ...facts }).map((r) => byteLengthOf(r.block));
}
function handoffsListed(handoffs, day, lifeDays = HANDOFF_LIFE_DAYS) {
  return handoffs.filter((h) => !expired(h, day, lifeDays)).map((h) => {
    const said = listedAs(sharingAsks({ body: h.body }), excerpt(h.body), HANDOFF_CONDITION_LINE);
    return {
      id: h.id,
      writtenOn: h.writtenOn,
      session: h.session,
      model: h.model ?? null,
      excerpt: said.title,
      ...said.condition === undefined ? {} : { condition: said.condition },
      daysLeft: h.writtenDay === null ? lifeDays : daysLeft(h.writtenDay, day, lifeDays)
    };
  });
}

class Handoffs {
  store;
  gate;
  observer;
  onEvent;
  nowFn;
  settled;
  listed;
  shown;
  constructor(opts) {
    this.store = opts.store;
    this.gate = opts.gate;
    this.observer = opts.observer === true;
    this.onEvent = opts.onEvent;
    this.nowFn = opts.now ?? Date.now;
    this.settled = opts.settled;
    this.listed = opts.listed;
    this.shown = opts.shown;
  }
  emit(name, ref, data) {
    this.onEvent?.({
      at: this.nowFn(),
      name,
      ...ref === undefined ? {} : { ref },
      ...data === undefined ? {} : { data }
    });
  }
  read(scope, day) {
    return this.readAll(scope, day)[0] ?? null;
  }
  readAll(scope, day) {
    const all = liveHandoffsFor(this.store, scope, day ?? this.store.livedDay());
    const shown = this.shown;
    return shown === undefined ? all : all.flatMap((h) => shown(h) ?? []);
  }
  readAny(scope, session) {
    return readHandoff(this.store, scope, session);
  }
  anyLive(day) {
    return this.liveBlockBytes(day).length > 0;
  }
  liveBlockBytes(day) {
    return [...this.liveBlockBytesByScope(day).values()].flat();
  }
  liveBlockBytesByScope(day) {
    const d = day ?? this.store.livedDay();
    const out = new Map;
    const byScope = new Map;
    for (const row of liveHandoffRows(this.store)) {
      if (row.scope.length === 0)
        continue;
      const held = byScope.get(row.scope);
      if (held === undefined)
        byScope.set(row.scope, [row]);
      else
        held.push(row);
    }
    for (const [scope, rows] of byScope) {
      const hs = handoffsNewestFirst(this.store, rows, d, HANDOFF_LIFE_DAYS);
      const plans = hs[0] === undefined ? null : this.plansSince(scope, hs[0]);
      const rungs = handoffRungBytes(hs.map((h, i) => ({ handoff: h, at: null, since: i === 0 ? WIDEST_POINTER_SINCE : null })), d, plans);
      if (rungs.length > 0)
        out.set(scope, rungs);
    }
    return out;
  }
  write(input) {
    const day = input.day ?? this.store.livedDay();
    const draft = input.body.replace(/\r\n/g, `
`).trim();
    let bytes2 = byteLengthOf(draft);
    const scope = input.scope.trim();
    const session = sessionKey(input.session);
    const none = { id: null, version: null, gate: null, redacted: null, showsForDays: null };
    const refuse = (reason, detail = {}, extra = {}) => this.refuse(reason, { day, session, bytes: bytes2, ...detail }, { ...none, ...extra });
    if (this.observer) {
      this.emit("handoff.observer.standdown", undefined, { site: "write" });
      return { ...none, written: false, reason: "observer", bytes: bytes2 };
    }
    if (scope.length === 0 || sameDirectory(scope, this.store.dir)) {
      return refuse("no-scope", {});
    }
    if (draft.length === 0)
      return refuse("empty", {});
    if (bytes2 > HANDOFF_MAX_BYTES) {
      return refuse("too-large", { bytes: bytes2, limit: HANDOFF_MAX_BYTES });
    }
    if (draft.includes(WAKE_MARKER))
      return refuse("forged-markers", { bytes: bytes2 });
    const verdict = this.gate({ text: draft, handles: [], sessionId: `handoff:${session ?? ""}` });
    if (!verdict.ok) {
      return refuse("gate-refused", { bytes: bytes2, gate: verdict.gate, gateReason: verdict.reason }, { gate: { gate: verdict.gate, reason: verdict.reason } });
    }
    const text = verdict.text ?? draft;
    if (text.length === 0)
      return refuse("empty-after-gate", {});
    const redacted = text === draft ? null : { gate: "secrets", bytesBefore: bytes2 };
    bytes2 = byteLengthOf(text);
    const meta = {
      role: HANDOFF_ROLE,
      [HANDOFF_META_SCOPE]: scope,
      [HANDOFF_META_WRITTEN_ON]: this.store.today(),
      [HANDOFF_META_WRITTEN_DAY]: day,
      [HANDOFF_META_SESSION]: session,
      [HANDOFF_META_WRITTEN_AT]: this.nowFn(),
      ...isModelId(input.model) ? { [HANDOFF_META_MODEL]: input.model } : {},
      ...isVersion(input.build) ? { [HANDOFF_META_BUILD]: input.build } : {}
    };
    const existing = findHandoffRow(this.store, scope, session);
    let id;
    let version;
    let earlier = null;
    try {
      if (existing === null) {
        id = this.store.put({
          type: "schema",
          kind: HANDOFF_KIND,
          title: handoffTitle(scope),
          body: text,
          meta,
          learnedOn: this.store.today()
        });
        version = 0;
      } else {
        id = existing;
        const patch = { body: text, title: handoffTitle(scope), meta, reason: "handoff" };
        ({ version, earlier } = this.store.reviseKeeping(existing, patch, () => this.earlierEntry(existing, text), "handoff-cleared"));
      }
    } catch (err) {
      const code = err.code;
      return refuse("store-refused", { bytes: bytes2, code: typeof code === "string" ? code : "UNKNOWN" });
    }
    this.store.updatePhysics(id, { lastUsedDay: day });
    for (const stale of duplicateHandoffRows(this.store, scope, session)) {
      if (stale === id)
        continue;
      try {
        this.store.archive(stale, "handoff-duplicate");
        this.emit("handoff.duplicate.retired", stale, {});
      } catch {}
    }
    this.store.appendEvent({
      name: HANDOFF_WRITTEN_EVENT,
      day,
      ref: id,
      payload: {
        session,
        bytes: bytes2,
        version,
        created: existing === null,
        ...redacted === null ? {} : { redacted: true, redactedBy: redacted.gate },
        lifeDays: HANDOFF_LIFE_DAYS
      }
    });
    this.emit(HANDOFF_WRITTEN_EVENT, id, {
      bytes: bytes2,
      version,
      created: existing === null
    });
    return {
      written: true,
      reason: existing === null ? "created" : "revised",
      id,
      version,
      bytes: bytes2,
      gate: null,
      redacted,
      showsForDays: HANDOFF_LIFE_DAYS,
      others: this.neighbours(scope, session, day),
      ...earlier === null ? {} : { earlier }
    };
  }
  earlierEntry(id, next) {
    const doc = this.store.readProse(id);
    if (doc.body === next)
      return null;
    for (const e of this.store.earlierHandoffs(id)) {
      try {
        if (this.store.readProse(e.id).body === doc.body)
          return null;
      } catch {}
    }
    const at = handoffAuthorship(this.store, id)?.at ?? null;
    const model = this.store.row(id)?.model ?? null;
    return {
      type: "schema",
      kind: HANDOFF_KIND,
      ...doc.title === undefined ? {} : { title: doc.title },
      body: doc.body,
      learnedOn: doc.learnedOn,
      ...model === null ? {} : { model },
      meta: { ...doc.meta, ...at === null ? {} : { [HANDOFF_META_WRITTEN_AT]: at }, [EARLIER_OF_META]: id }
    };
  }
  neighbours(scope, session, day) {
    try {
      return this.readAll(scope, day).filter((h) => h.session !== session).map((h) => ({ id: h.id, session: h.session, writtenOn: h.writtenOn, excerpt: excerpt(h.body) }));
    } catch {
      return [];
    }
  }
  plansSince(scope, h) {
    const none = { items: [], more: 0 };
    try {
      const after = this.writtenAt(h);
      if (after === null)
        return none;
      const ids2 = this.store.planCandidates({
        scopes: scopeSpellings(scope),
        after,
        statuses: PLAN_STATUSES,
        limit: SINCE_READ
      });
      if (ids2.length === 0)
        return none;
      const ask = (f) => {
        try {
          return f?.() ?? new Set;
        } catch {
          return new Set;
        }
      };
      const settled = ask(this.settled);
      const listed = ask(this.listed);
      const found = [];
      for (const id of ids2) {
        if (settled.has(id) || listed.has(id))
          continue;
        const row = this.store.row(id);
        if (row === undefined)
          continue;
        if (h.session !== null && row.origin_session === h.session && (row.created_at ?? 0) - after <= SINCE_SAME_ANSWER_MS) {
          continue;
        }
        let doc;
        try {
          doc = this.store.readProse(id);
        } catch {
          continue;
        }
        if (typeof doc.meta["episodeId"] === "string")
          continue;
        const word = planWord(row.status ?? null, doc.meta["unresolved"] === true);
        if (word === null)
          continue;
        const title = flatten(doc.title ?? "");
        const text = quoted(withNewer(this.store, id, doc), excerpt(title.length > 0 ? title : doc.body, SINCE_TITLE_BYTES));
        if (text.length === 0)
          continue;
        found.push({ id, title: text, word });
      }
      return { items: found.slice(0, SINCE_SHOWN), more: Math.max(0, found.length - SINCE_SHOWN) };
    } catch {
      return none;
    }
  }
  writtenAt(h) {
    try {
      const row = this.store.eventLog({ name: HANDOFF_WRITTEN_EVENT, ref: h.id, order: "desc", limit: 1 })[0];
      return row === undefined ? h.writtenAt ?? null : row.at;
    } catch {
      return h.writtenAt ?? null;
    }
  }
  noteShown(h, opts) {
    if (this.observer) {
      this.emit("handoff.observer.standdown", undefined, { site: "noteShown" });
      return;
    }
    const day = opts.day ?? this.store.livedDay();
    let seq = 0;
    try {
      seq = this.store.appendEvent({
        name: HANDOFF_SHOWN_EVENT,
        day,
        ref: h.id,
        dedupKey: `${HANDOFF_SHOWN_EVENT}:${h.id}:${day}`,
        payload: {
          session: opts.session ?? null,
          bytes: opts.bytes,
          ageDays: h.writtenDay === null ? null : day - h.writtenDay,
          version: h.version,
          ...opts.among === undefined || opts.among <= 1 ? {} : { among: opts.among },
          ...opts.plans === undefined || opts.plans <= 0 ? {} : { plans: opts.plans }
        }
      });
    } catch {}
    this.emit(HANDOFF_SHOWN_EVENT, h.id, { bytes: opts.bytes, first: seq !== 0 });
  }
  noteNoRoom(h, opts) {
    if (this.observer)
      return;
    const day = opts.day ?? this.store.livedDay();
    this.refuse("no-room", { day, session: null, bytes: opts.bytes, budget: opts.budget }, { id: h.id, version: null, gate: null, redacted: null, showsForDays: null }, `${HANDOFF_REFUSED_EVENT}:no-room:${h.id}:${day}`, h.id);
  }
  clear(scope, opts = {}) {
    const day = opts.day ?? this.store.livedDay();
    const session = sessionKey(opts.session);
    const none = { id: null, version: null, gate: null, redacted: null, showsForDays: null };
    if (this.observer) {
      this.emit("handoff.observer.standdown", undefined, { site: "clear" });
      return { ...none, written: false, reason: "observer", bytes: 0 };
    }
    const trimmed = scope.trim();
    if (trimmed.length === 0 || sameDirectory(trimmed, this.store.dir)) {
      return this.refuse("no-scope", { day, session, bytes: 0 }, none);
    }
    const h = readHandoff(this.store, trimmed, session);
    if (h === null) {
      return this.refuse("nothing-to-clear", { day, session, bytes: 0 }, none);
    }
    for (const id of [h.id, ...duplicateHandoffRows(this.store, trimmed, session)]) {
      this.store.archive(id, "handoff-cleared");
    }
    this.store.appendEvent({
      name: HANDOFF_CLEARED_EVENT,
      day,
      ref: h.id,
      payload: { session, bytes: h.bytes, version: h.version }
    });
    this.emit(HANDOFF_CLEARED_EVENT, h.id, { bytes: h.bytes });
    return { ...none, written: true, reason: "cleared", id: h.id, bytes: h.bytes };
  }
  retire(id, opts) {
    const day = opts.day ?? this.store.livedDay();
    const session = sessionKey(opts.session);
    const none = { id: null, version: null, gate: null, redacted: null, showsForDays: null };
    if (this.observer) {
      this.emit("handoff.observer.standdown", undefined, { site: "retire" });
      return { ...none, written: false, reason: "observer", bytes: 0 };
    }
    const scope = opts.scope.trim();
    if (scope.length === 0 || sameDirectory(scope, this.store.dir)) {
      return this.refuse("no-scope", { day, session, bytes: 0 }, none);
    }
    const want = id.trim();
    const live2 = liveHandoffRows(this.store).find((r) => r.id === want && r.scope === scope);
    const h = live2 === undefined ? null : handoffOf(this.store, live2);
    if (h === null)
      return this.refuse("not-here", { day, session, bytes: 0 }, none);
    for (const stale of [h.id, ...duplicateHandoffRows(this.store, scope, h.session).filter((d) => d !== h.id)]) {
      this.store.archive(stale, "handoff-cleared");
    }
    this.store.appendEvent({
      name: HANDOFF_CLEARED_EVENT,
      day,
      ref: h.id,
      payload: { session, bytes: h.bytes, version: h.version, byId: true, author: h.session }
    });
    this.emit(HANDOFF_CLEARED_EVENT, h.id, { bytes: h.bytes, byId: true });
    return { ...none, written: true, reason: "cleared", id: h.id, bytes: h.bytes };
  }
  refuseWrite(reason, opts = {}) {
    const none = { id: null, version: null, gate: null, redacted: null, showsForDays: null };
    if (this.observer) {
      this.emit("handoff.observer.standdown", undefined, { site: "refuseWrite" });
      return { ...none, written: false, reason: "observer", bytes: 0 };
    }
    return this.refuse(reason, { day: opts.day ?? this.store.livedDay(), session: opts.session ?? null, bytes: 0 }, none);
  }
  refuse(reason, detail, base, dedupKey, ref) {
    const { day, ...payload } = detail;
    this.emit(HANDOFF_REFUSED_EVENT, ref, { reason, bytes: detail.bytes });
    try {
      this.store.appendEvent({
        name: HANDOFF_REFUSED_EVENT,
        day,
        ...ref === undefined ? {} : { ref },
        ...dedupKey === undefined ? {} : { dedupKey },
        payload: { reason, ...payload }
      });
    } catch {}
    return { ...base, written: false, reason, bytes: detail.bytes };
  }
}
function sameDirectory(a, b) {
  const norm = (s) => s.replace(/\/+$/, "");
  return norm(a.trim()) === norm(b.trim());
}
function handoffTitle(scope) {
  return `Handoff \u2014 ${scope}`;
}

// src/core/handoff/last-here.ts
var LAST_HERE_LIFE_DAYS = HANDOFF_LIFE_DAYS;
var LAST_HERE_NOROOM_EVENT = "handoff.lasthere.noroom";
var DAY_SUMMARY_HELD_EVENT = "handoff.daysummary.held";
var HEADING = /^## chapter \d+ \u2014 (?:[^\n]* \u00B7 )?lived day \d+[ \t]*$/gm;
function chaptersBySession(store, opts = {}) {
  const out = new Map;
  let ids2;
  let denied;
  try {
    ids2 = store.list({
      type: "episode",
      archived: false,
      ...opts.fromDay === undefined ? {} : { bornFromDay: opts.fromDay }
    });
    denied = ids2.length === 0 ? new Set : new Set(store.deniedIds());
  } catch {
    return out;
  }
  let copies;
  try {
    copies = store.copiesOf(ids2);
  } catch {
    copies = null;
  }
  for (const id of ids2) {
    if (denied.has(id))
      continue;
    try {
      const row = store.row(id);
      if (row === undefined || row.superseded_by !== null || row.body.length === 0)
        continue;
      let session = row.origin_session;
      if (session === null || session.length === 0) {
        const meta = JSON.parse(row.meta || "{}");
        session = typeof meta["sessionId"] === "string" ? meta["sessionId"] : null;
      }
      if (!isKnownSession(session))
        continue;
      const createdAt = row.created_at ?? 0;
      const writtenAt = row.updated_at ?? createdAt;
      const held = out.get(session);
      if (held !== undefined && held.writtenAt >= writtenAt)
        continue;
      const body = opts.shown === undefined ? row.body : opts.shown(id, row.body);
      const { day } = latestChapter(body);
      const first = firstChapter(body);
      out.set(session, {
        id,
        session,
        model: isModelId(row.model) ? row.model : null,
        title: opts.untitled?.has(id) === true && (row.title ?? "").trim().length === 0 ? UNTITLED_CHAPTER : row.title === null || row.title.trim().length === 0 ? null : row.title,
        excerpt: opts.untitled?.has(id) === true && (row.title ?? "").trim().length === 0 ? "" : excerpt(first.text),
        chapters: first.count,
        writtenAt,
        createdAt,
        writtenDay: day ?? (Number.isFinite(row.birth_day) ? row.birth_day : null),
        scope: row.origin_scope === null || row.origin_scope.length === 0 ? null : row.origin_scope,
        aboutMe: (copies?.get(id) ?? []).some((c) => c.about !== null && CORE_ABOUT_MARKS.includes(c.about))
      });
    } catch {
      continue;
    }
  }
  return out;
}
function latestChapter(body) {
  let last = null;
  for (const m of body.matchAll(HEADING))
    last = m;
  if (last === null)
    return { text: body, day: null };
  const day = /lived day (\d+)/.exec(last[0])?.[1];
  return { text: body.slice((last.index ?? 0) + last[0].length), day: day === undefined ? null : Number(day) };
}
function firstChapter(body) {
  const heads = [...body.matchAll(HEADING)];
  const first = heads[0];
  if (first === undefined)
    return { text: body, count: 1 };
  const start = (first.index ?? 0) + first[0].length;
  const next = heads[1];
  return { text: body.slice(start, next === undefined ? undefined : next.index), count: heads.length };
}
function stampWords(stamp) {
  const m = /^(\d{2})-(\d{2})(?=$| )/.exec(stamp);
  const mo = m === null ? undefined : SHORT_MONTHS[Number(m[1]) - 1];
  return m === null || mo === undefined ? stamp : `${mo} ${String(Number(m[2]))}${stamp.slice(5)}`;
}
var SHORT_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
var MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
function chaptersOf(body) {
  const heads = [...body.matchAll(HEADING)];
  if (heads.length === 0)
    return [{ text: body, date: null, heading: null }];
  return heads.map((h, i) => {
    const start = (h.index ?? 0) + h[0].length;
    const next = heads[i + 1];
    const m = /(\d{1,2}) ([A-Za-z]{3}) (\d{4})/.exec(h[0]);
    const month = m === null ? -1 : MONTHS.indexOf((m[2] ?? "").toLowerCase());
    const date = m === null || month < 0 ? null : `${m[3]}-${String(month + 1).padStart(2, "0")}-${m[1].padStart(2, "0")}`;
    return { text: body.slice(start, next === undefined ? undefined : next.index), date, heading: h[0].trim() };
  });
}
var norm = (s) => s.trim().replace(/\/+$/, "");
function chaptersHere(chapters, here, day, opts = {}) {
  const lifeDays = opts.lifeDays ?? LAST_HERE_LIFE_DAYS;
  const out = [];
  for (const chapter of chapters.values()) {
    if (opts.reader !== undefined && opts.reader !== null && chapter.session === opts.reader)
      continue;
    if (chapter.writtenDay !== null && day - chapter.writtenDay >= lifeDays)
      continue;
    const s = here.sessions.get(chapter.session);
    const isHere = chapter.scope !== null ? norm(chapter.scope) === norm(here.scope) : here.claimed.has(chapter.id) || s !== undefined;
    if (!isHere)
      continue;
    out.push({
      chapter,
      firstAt: Math.min(s?.firstAt ?? chapter.createdAt, chapter.createdAt || Infinity),
      lastAt: Math.max(s?.lastAt ?? 0, chapter.writtenAt)
    });
  }
  return out.sort((a, b) => b.chapter.writtenAt - a.chapter.writtenAt || (a.chapter.id < b.chapter.id ? 1 : -1));
}
var LATER_HERE_TRIED = 3;
var YESTERDAY_SHOWN = 4;
var YESTERDAY_TITLE_BYTES = 60;
var DATED_HEADING = /^## chapter \d+ \u2014 (?:([A-Za-z]{3} \d{1,2} [A-Za-z]{3} \d{4}) \u00B7 )?(?:[^\n]* \u00B7 )?lived day \d+[ \t]*$/gm;
function chaptersWrittenOn(row, date, zone) {
  const said = readableDate(date);
  if (said.length === 0)
    return 0;
  let dated = 0;
  let that = 0;
  for (const m of row.body.matchAll(DATED_HEADING)) {
    if (m[1] === undefined)
      continue;
    dated += 1;
    if (m[1] === said)
      that += 1;
  }
  if (dated === 0 && localDate(row.created_at ?? 0, zone) === date)
    that = 1;
  return that;
}
function chaptersOn(store, date, opts = {}) {
  const out = [];
  const said = readableDate(date);
  if (said.length === 0)
    return out;
  let ids2;
  let denied;
  try {
    ids2 = store.list({ type: "episode", archived: false, ...opts.fromDay === undefined ? {} : { bornFromDay: opts.fromDay } });
    denied = ids2.length === 0 ? new Set : new Set(store.deniedIds());
  } catch {
    return out;
  }
  const zone = store.zone();
  let copies;
  try {
    copies = store.copiesOf(ids2);
  } catch {
    copies = null;
  }
  for (const id of ids2) {
    if (denied.has(id))
      continue;
    try {
      const row = store.row(id);
      if (row === undefined || row.superseded_by !== null || row.body.length === 0)
        continue;
      const that = chaptersWrittenOn(row, date, zone);
      if (that === 0)
        continue;
      out.push({
        id,
        title: row.title === null || row.title.trim().length === 0 ? null : row.title,
        chapters: that,
        createdAt: row.created_at ?? 0,
        scope: row.origin_scope === null || row.origin_scope.length === 0 ? null : row.origin_scope,
        aboutMe: (copies?.get(id) ?? []).some((c) => c.about !== null && CORE_ABOUT_MARKS.includes(c.about))
      });
    } catch {
      continue;
    }
  }
  return out.sort((a, b) => a.createdAt - b.createdAt || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
}
var YESTERDAY_PLACES_SHOWN = 5;
function placesWords(places) {
  const real = places.filter((p) => p.sessions > 0 && p.scope.trim().length > 0);
  if (real.length === 0)
    return null;
  const sorted = [...real].sort((a, b) => b.sessions - a.sessions || (a.scope < b.scope ? -1 : a.scope > b.scope ? 1 : 0));
  const total = sorted.reduce((n, p) => n + p.sessions, 0);
  const shown = sorted.slice(0, YESTERDAY_PLACES_SHOWN).map((p) => `${placeWords(p.scope, places.map((r) => r.scope))}${p.sessions > 1 && sorted.length > 1 ? ` (${String(p.sessions)})` : ""}`);
  const more = sorted.length - shown.length;
  return `${total === 1 ? "a session" : `${String(total)} sessions`} in ${shown.join(", ")}${more > 0 ? `, +${String(more)} more` : ""}`;
}
function yesterdayLine(day, date, titles = YESTERDAY_SHOWN, places = [], dated = true) {
  const head = dated ? `Yesterday, ${stampWords(date.slice(5))}:` : "Yesterday:";
  const body = yesterdayBody(day, titles, places);
  return body === null ? null : flatten(`${head} ${body}.`);
}
function yesterdayBody(day, titles, places) {
  const where = placesWords(places);
  if (day.length === 0)
    return where;
  const shown = day.filter((c) => c.title !== null).slice(0, Math.max(0, Math.min(titles, YESTERDAY_SHOWN))).map((c) => `"${excerpt(c.title ?? "", YESTERDAY_TITLE_BYTES)}" (${c.id})`);
  const rest = day.length - shown.length;
  const elsewhere = where === null ? "" : rest > 0 || shown.length === 0 ? `; ${where}` : `; and ${where}`;
  if (shown.length === 0)
    return `${String(rest)} ${rest === 1 ? "session" : "sessions"}${elsewhere}`;
  const more = rest > 0 ? `; and ${String(rest)} more` : "";
  return `${shown.join("; ")}${more}${elsewhere}`;
}
var YESTERDAY_UNDATED_AT_START = true;
function yesterdayShorter(day, date, places = [], dated = true) {
  const out = [];
  let last = yesterdayLine(day, date, YESTERDAY_SHOWN, places, dated);
  const titled = day.filter((c) => c.title !== null).length;
  for (let n = Math.min(YESTERDAY_SHOWN, titled) - 1;n >= 1; n--) {
    const line = yesterdayLine(day, date, n, places, dated);
    if (line === null || last === null || line.length >= last.length)
      continue;
    out.push(line);
    last = line;
  }
  return out;
}
var YESTERDAY_SUMMARY_WORDS = "in day's end's words:";
var YESTERDAY_SUMMARY_CHAPTERS = "Chapters:";
function yesterdaySummaryForms(summary, day, date, places = [], dated = true) {
  const text = flatten(summary);
  const plain = yesterdayLine(day, date, YESTERDAY_SHOWN, places, dated);
  const plainForms = plain === null ? [] : [plain, ...yesterdayShorter(day, date, places, dated)];
  if (text.length === 0)
    return plainForms;
  const head = dated ? `Yesterday, ${stampWords(date.slice(5))}, ${YESTERDAY_SUMMARY_WORDS}` : `Yesterday, ${YESTERDAY_SUMMARY_WORDS}`;
  const lead = `${head} ${text}`;
  const candidates = [];
  const titled = day.filter((c) => c.title !== null).length;
  for (let n = Math.min(YESTERDAY_SHOWN, titled);n >= 0; n--) {
    const body = yesterdayBody(day, n, places);
    candidates.push(flatten(body === null ? lead : `${lead} ${YESTERDAY_SUMMARY_CHAPTERS} ${body}.`));
  }
  return narrowing([...candidates, ...plainForms]);
}
function narrowing(forms) {
  const out = [];
  let last = Number.POSITIVE_INFINITY;
  for (const f of forms) {
    const size = Buffer.byteLength(f, "utf8");
    if (f.length === 0 || size >= last)
      continue;
    out.push(f);
    last = size;
  }
  return out;
}
var TODAY_SO_FAR_HEAD = "Today so far here:";
var TODAY_SO_FAR_SHOWN = 4;
var TODAY_SO_FAR_SUMMARY_BYTES = 120;
var TODAY_SO_FAR_SUMMARY_NARROW_BYTES = 60;
function todaySoFarLine(chapters, titles = TODAY_SO_FAR_SHOWN, summaryBytes = TODAY_SO_FAR_SUMMARY_BYTES) {
  const said = (c) => summaryBytes > 0 && c.summary.trim().length > 0;
  const nameable = chapters.filter((c) => c.title !== null || said(c));
  const keep = Math.max(0, Math.min(titles, TODAY_SO_FAR_SHOWN));
  const shown = keep === 0 ? [] : nameable.slice(-keep);
  if (shown.length === 0)
    return null;
  const rest = chapters.length - shown.length;
  const items = shown.map((c) => {
    const when = c.time.length > 0 ? `${c.time} ` : "";
    const name = c.title === null ? `(${c.id})` : `"${excerpt(c.title, YESTERDAY_TITLE_BYTES)}" (${c.id})`;
    return `${when}${name}${said(c) ? ` \u2014 ${excerpt(c.summary, summaryBytes).replace(/\.$/u, "")}` : ""}`;
  });
  const more = rest > 0 ? `; and ${String(rest)} earlier` : "";
  return flatten(`${TODAY_SO_FAR_HEAD} ${items.join("; ")}${more}.`);
}
function todaySoFarForms(chapters) {
  const forms = [
    todaySoFarLine(chapters, TODAY_SO_FAR_SHOWN, TODAY_SO_FAR_SUMMARY_BYTES),
    todaySoFarLine(chapters, TODAY_SO_FAR_SHOWN, TODAY_SO_FAR_SUMMARY_NARROW_BYTES)
  ];
  for (let n = TODAY_SO_FAR_SHOWN;n >= 1; n--)
    forms.push(todaySoFarLine(chapters, n, 0));
  return narrowing(forms.filter((f) => f !== null));
}
function todaySoFarSummaryForms(chapters, forms) {
  const titles = todaySoFarLine(chapters, TODAY_SO_FAR_SHOWN, 0);
  if (titles === null)
    return [];
  const bytes2 = Buffer.byteLength(titles, "utf8");
  return forms.filter((f) => Buffer.byteLength(f, "utf8") > bytes2);
}
function placeWords(scope, among = []) {
  const bare2 = scope.trim().replace(/\/+$/, "");
  const name = lastPart(bare2);
  let clash = false;
  for (const other of among) {
    const o = other.trim().replace(/\/+$/, "");
    if (o !== bare2 && lastPart(o) === name)
      clash = true;
  }
  return flatten(name.length > 0 && !clash ? name : bare2.replace(/^\/(?:Users|home)\/[^/]+(?=\/|$)/, "~"));
}
function lastPart(path) {
  const parts = path.split(/[\\/]/).filter((p) => p.length > 0);
  return parts[parts.length - 1] ?? "";
}
function elsewhereLine(chapter, date, reader = null, among = []) {
  const where = chapter.scope === null ? "another project" : placeWords(chapter.scope, among);
  const words2 = (chapter.title ?? "").trim() || chapter.excerpt.trim();
  const named = words2.length === 0 ? "" : ` \u2014 "${excerpt(words2, LAST_HERE_TITLE_BYTES)}" (${chapter.id})`;
  return flatten(`${ELSEWHERE_HEAD} ${where}: ${sessionWords(chapter.session, chapter.model, reader)}, ${date}${named}.`);
}
var ELSEWHERE_HEAD = "A chapter about me from";
var TODAY_ELSEWHERE_MAX_DIRS = 5;
var TODAY_ELSEWHERE_MAX_BYTES = 300;
var ELSEWHERE_TITLES_MAX = 2;
var ELSEWHERE_TITLE_BYTES = 48;
var ELSEWHERE_QUIET_MS = 2 * 60 * 60 * 1000;
var HERE_ALSO_OPEN = "Here, also open:";
function elsewhereNamedIn(text) {
  const out = new Set;
  for (const line of text.split(`
`)) {
    if (!line.startsWith("Today, elsewhere: ") && !line.startsWith(`${HERE_ALSO_OPEN} `))
      continue;
    for (const m of line.matchAll(/\((mem_[0-9a-f]+)\)/g))
      if (m[1] !== undefined)
        out.add(m[1]);
  }
  return out;
}
function todayElsewhereLines(dirs, zone, here = [], now, quietMs = ELSEWHERE_QUIET_MS, own = []) {
  const named = dirs.filter((d) => d.firstAt !== null || d.memories > 0 || d.chapter !== null).sort((a, b) => Number(b.live) - Number(a.live) || (b.lastAt ?? 0) - (a.lastAt ?? 0) || b.memories - a.memories || (a.scope < b.scope ? -1 : a.scope > b.scope ? 1 : 0));
  const clock = (at) => localStamp(at, zone).split(" ")[1] ?? "";
  const start = (firstAt, lastAt) => lastAt !== null && localDate(firstAt, zone) !== localDate(lastAt, zone) ? localStamp(firstAt, zone) : clock(firstAt);
  const quiet = (lastAt, from) => {
    if (now === undefined || lastAt === null || lastAt === undefined || now - lastAt < quietMs)
      return "";
    const at = localDate(lastAt, zone) === localDate(now, zone) ? clock(lastAt) : localStamp(lastAt, zone);
    return from !== null && clock(from) === clock(lastAt) && localDate(from, zone) === localDate(lastAt, zone) ? ", quiet since then" : `, quiet since ${at}`;
  };
  const places = [...own, ...dirs.map((d) => d.scope), ...here.flatMap((h) => h.scope === undefined ? [] : [h.scope])];
  const one = (d, chapters, titles) => {
    const hush = d.live ? quiet(d.lastAt, d.firstAt) : "";
    const when = d.firstAt === null ? "" : d.live ? ` open since ${start(d.firstAt, d.lastAt)}${hush.length > 0 ? hush : " (live)"}` : ` ${start(d.firstAt, d.lastAt)}\u2013${clock(d.lastAt ?? d.firstAt)}`;
    const named2 = !chapters || d.chapter === null ? "" : chapterWords(d.chapter);
    const chapter = named2.length === 0 ? "" : ` \u2014 ${named2}`;
    return `${placeWords(d.scope, places)}${when}${chapter}${countWords(d.memories, d.titles, titles)}`;
  };
  const oneHere = (h, titles) => `${sessionWords(h.session, h.model)}${h.scope === undefined ? "" : ` in ${placeWords(h.scope, places)}`}${h.startedAt === null ? "" : ` since ${start(h.startedAt, h.lastAt ?? null)}${quiet(h.lastAt, h.startedAt)}`}${titleWords(h.titles, titles)}`;
  return elsewhereForms("Today, elsewhere:", named, one, { sessions: hereOrder(here), one: oneHere, head: HERE_ALSO_OPEN });
}
function hereOrder(here) {
  const newest = (h) => Math.max(h.startedAt ?? 0, ...h.titles.map((m) => m.at));
  return [...here].sort((a, b) => newest(b) - newest(a) || (a.session < b.session ? -1 : a.session > b.session ? 1 : 0));
}
function elsewhereForms(head, named, one, here = { sessions: [], one: () => "", head: HERE_ALSO_OPEN }) {
  const sessions = here.sessions;
  if (named.length === 0 && sessions.length === 0)
    return null;
  const all = [
    ...sessions.map((h) => ({ here: true, h })),
    ...named.map((d) => ({ here: false, d }))
  ];
  const words2 = new Map;
  const wordsOf = (i, chapters, t) => {
    const e = all[i];
    if (e === undefined)
      return "";
    const key = `${String(i)}|${e.here || !chapters ? "" : "c"}|${String(t)}`;
    let w = words2.get(key);
    if (w === undefined) {
      w = e.here ? here.one(e.h, t) : one(e.d, chapters, t);
      words2.set(key, w);
    }
    return w;
  };
  const line = (k, chapters, titles) => {
    const shown = all.slice(0, k);
    const hereWords = [];
    const dirWords = [];
    shown.forEach((e, i) => (e.here ? hereWords : dirWords).push(wordsOf(i, chapters, titles[i] ?? 0)));
    const restDirs = named.length - dirWords.length;
    const restHere = sessions.length - hereWords.length;
    const dirs = dirWords.length > 0 ? `${dirWords.join("; ")}${restDirs === 0 ? "" : `; +${String(restDirs)} more`}` : restDirs > 0 ? `${String(restDirs)} other ${restDirs === 1 ? "project" : "projects"}` : "";
    const mine = hereWords.length > 0 ? `${hereWords.join("; ")}${restHere === 0 ? "" : `; +${String(restHere)} more`}` : restHere > 0 ? `${String(restHere)} other ${restHere === 1 ? "session" : "sessions"}` : "";
    if (mine.length === 0)
      return flatten(`${head} ${dirs}.`);
    if (dirs.length === 0)
      return flatten(`${here.head} ${mine}.`);
    return flatten(`${head} ${dirs}. ${HERE_ALSO_OPEN} ${mine}.`);
  };
  const candidates = [];
  for (let k = Math.min(all.length, TODAY_ELSEWHERE_MAX_DIRS);k >= 1; k--) {
    const allots = allotments(k, ELSEWHERE_TITLES_MAX).sort((a, b) => sum(b) - sum(a) || Math.max(0, ...a) - Math.max(0, ...b));
    for (const titles of allots)
      candidates.push(line(k, true, titles), line(k, false, titles));
  }
  candidates.push(line(0, false, []));
  const forms = [];
  let lastSize = Infinity;
  for (const form of candidates) {
    const size = Buffer.byteLength(form, "utf8");
    if (size > TODAY_ELSEWHERE_MAX_BYTES || size >= lastSize)
      continue;
    forms.push(form);
    lastSize = size;
  }
  const [widest, ...shorter] = forms;
  return widest === undefined ? null : { line: widest, shorter };
}
function allotments(k, max) {
  if (k === 0)
    return [[]];
  const out = [];
  for (let first = max;first >= 0; first--)
    for (const rest of allotments(k - 1, first))
      out.push([first, ...rest]);
  return out;
}
function sum(xs) {
  return xs.reduce((n, x) => n + x, 0);
}
function chapterWords(c) {
  const words2 = (c.title ?? "").trim() || c.excerpt.trim();
  return words2.length === 0 ? "" : `"${excerpt(words2, LAST_HERE_TITLE_BYTES)}" (${c.id})`;
}
function countWords(memories, titles, shown) {
  const listed = (titles ?? []).slice(0, Math.max(0, shown)).map((m) => `"${titleSaid(m)}" (${m.id})`);
  const n = Math.max(memories, listed.length);
  if (n === 0)
    return "";
  const count = `, ${String(n)} ${n === 1 ? "memory" : "memories"}`;
  return listed.length === 0 ? count : `${count}: ${listed.join(", ")}`;
}
function titleSaid(m) {
  const words2 = excerpt(m.title, ELSEWHERE_TITLE_BYTES);
  return m.says?.(words2) ?? words2;
}
function titleWords(titles, shown) {
  const listed = titles.slice(0, Math.max(0, shown)).map((m) => `"${titleSaid(m)}" (${m.id})`);
  return listed.length === 0 ? "" : `: ${listed.join(", ")}`;
}
function sinceElsewhereLines(dirs, since, zone, here = [], own = []) {
  const named = dirs.filter((d) => d.startedAt !== null || d.endedAt !== null || d.memories > 0 || d.chapter !== null).sort((a, b) => Math.max(b.startedAt ?? 0, b.endedAt ?? 0, b.chapter?.writtenAt ?? 0, ...(b.titles ?? []).map((m) => m.at)) - Math.max(a.startedAt ?? 0, a.endedAt ?? 0, a.chapter?.writtenAt ?? 0, ...(a.titles ?? []).map((m) => m.at)) || b.memories - a.memories || (a.scope < b.scope ? -1 : a.scope > b.scope ? 1 : 0));
  const clock = (at) => localStamp(at, zone).split(" ")[1] ?? "";
  const when = (at) => localDate(at, zone) === localDate(since.now, zone) ? clock(at) : localStamp(at, zone);
  const places = [...own, ...dirs.map((d) => d.scope), ...here.flatMap((h) => h.scope === undefined ? [] : [h.scope])];
  const one = (d, chapters, titles) => {
    const state = d.startedAt !== null ? ` open since ${when(d.startedAt)}` : d.live ? " open" : d.endedAt !== null ? ` ended ${when(d.endedAt)}` : "";
    const named2 = !chapters || d.chapter === null ? "" : chapterWords(d.chapter);
    const chapter = named2.length === 0 ? "" : `, chapter ${named2}`;
    return `${placeWords(d.scope, places)}${state}${chapter}${countWords(d.memories, d.titles, titles)}`;
  };
  const head = since.started ? `Since you started (${when(since.at)}):` : `Since ${when(since.at)}:`;
  const changed = here.filter((h) => h.startedAt !== null || h.titles.length > 0);
  const oneHere = (h, titles) => `${sessionWords(h.session, h.model)}${h.scope === undefined ? "" : ` in ${placeWords(h.scope, places)}`}${h.startedAt === null ? "" : ` open since ${when(h.startedAt)}`}${titleWords(h.titles, titles)}`;
  return elsewhereForms(head, named, one, { sessions: hereOrder(changed), one: oneHere, head: `${head} ${HERE_ALSO_OPEN.toLowerCase()}` });
}

export { TITLE_CUT_REASON, TITLE_RESTORE_REASON, normTitle, memoryTitleOf, isChapterRow, titleCutRows, rowsQuotingTitle, readTitleCuts, writeTitleCuts, titleBeforeCut, titleCutWords, flattenKeepingBreaks, unbroken, sentenceEnds, lineShown, limitsSharing, REQUEST_CHARS, requestsIn, overOf, mostShown, closeAt, MORE, openAt, headShown, leftOut, CONDITION_LINE, HANDOFF_CONDITION_LINE, SAID_WHOLE, SAID_SHORT, SAID_NAMES, SAID_BARE, quoted, sharingAsks, ASKS_BYTES, asksPast, listedAs, saidLine, STANDING_MAX_POINTERS, unsettledAmong, unsettledCompetition, standingOf, HEAD_MAX_STEPS, pairOrder, changedByErased, notCurrent, replacementGone, isFoldPair, foldedOver, foldedOverIn, headOf, newerThan, withNewer, requestsOf, FORGOTTEN_REASONS, CORRECTED_ARCHIVE_REASON, SAME_SAID_SOURCES, labelHead, earlierMark, EARLIER_ERASED, earlierMarkOf, HANDOFF_REFUSED_EVENT, HANDOFF_RESERVE_MAX_BYTES, HANDOFF_RESERVE_MARGIN_BYTES, HANDOFF_RESERVE_MIN_BUDGET_MULTIPLE, reserveBytes, HANDOFF_LIFE_DAYS, HANDOFF_META_SCOPE, HANDOFF_META_WRITTEN_AT, flatten, isHandoffDoc, isHandoffRow, handoffAuthorship, liveHandoffRows, newestPerScope, versionOlder, staleWords, daysLeft, laterQuote, shortSession, seatOf, firstRealSentence, titleInLead, leadOf, modelWords, sessionWords, HANDOFFS_HERE_HANDLE, STANDS_HEAD, FURTHER_DOWN, standsLadder, chapterRungBytes, handoffsListed, Handoffs, handoffTitle, LAST_HERE_LIFE_DAYS, LAST_HERE_NOROOM_EVENT, DAY_SUMMARY_HELD_EVENT, chaptersBySession, latestChapter, stampWords, chaptersOf, chaptersHere, LATER_HERE_TRIED, chaptersWrittenOn, chaptersOn, yesterdayLine, YESTERDAY_UNDATED_AT_START, yesterdayShorter, yesterdaySummaryForms, TODAY_SO_FAR_HEAD, todaySoFarForms, todaySoFarSummaryForms, placeWords, elsewhereLine, ELSEWHERE_HEAD, TODAY_ELSEWHERE_MAX_BYTES, ELSEWHERE_TITLES_MAX, HERE_ALSO_OPEN, elsewhereNamedIn, todayElsewhereLines, sinceElsewhereLines };
