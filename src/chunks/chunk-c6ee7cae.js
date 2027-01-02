// @bun
import {
  MERGE_DEPTH
} from "./chunk-752a0cfc.js";
import {
  INTERFERENCE_SOURCE,
  THREAD_CLOSED_BY_META_KEY,
  THREAD_REOPENED_BY_META_KEY,
  UNRESOLVED_META_KEY,
  headline,
  subjectKeys,
  undo
} from "./chunk-dd282404.js";
import {
  automaticSummaryText,
  chapterSummaries,
  pendingKeys,
  shownBody
} from "./chunk-5ec37d9b.js";
import {
  chapterHosts,
  readChapterLead
} from "./chunk-665ad052.js";
import {
  HOLD_REACH_DAYS,
  holdAsk,
  soundsConfided
} from "./chunk-2a101a31.js";
import {
  clipBytes,
  fit,
  isDirectoryScope,
  isTold,
  isWorkMemory,
  lineOf,
  offeredOf,
  openThread,
  projectFolder
} from "./chunk-3400e54b.js";
import {
  HANDOFF_META_SCOPE,
  SAME_SAID_SOURCES,
  liveHandoffRows,
  unsettledAmong
} from "./chunk-4497e4d3.js";
import {
  cardFactOf,
  saidByOf,
  settlesWhenOf
} from "./chunk-f6b7d8de.js";
import {
  FEELINGS_WHEEL,
  isDay,
  localDate,
  readableDate,
  strength
} from "./chunk-04a2ee62.js";

// src/core/card-words.ts
var HEALTH_SAID_BY_OWNER = false;
var plain = (text) => text.normalize("NFKC").replace(/[\u2019\u2018\u02BC`\u00B4]/gu, "'").replace(/[^\S\n]+/gu, " ");
var sentences = (text) => plain(text).split(/(?<=[.!?]["')\]]?)\s+|\n+/u).filter((s) => s.trim().length > 0);
var ORDINARY = new Set("will mark may june april august grace hope faith joy rose bill art rob sue drew grant frank pat jack dawn amber ruby olive iris ivy lily daisy penny chase dean earl gene guy harry josh lance miles nick peg ray rich skip sandy summer autumn wade ward hunter mason carter don stew herb basil ginger holly violet cash colt reed christian angel destiny crystal pearl robin jay wren birch ash cliff glen heath brook dale".split(" "));
var NOT_A_NAME = /^\s+(?:this|that|these|those|it|its|you|your|we|our|they|their|he|his|she|her|i|my|me|the|a|an|there|any|some|all|be|not|to|of|in|on|for|with|out|up|down)\b/iu;
var NOT_SURNAME = /^(?:I|I'(?:m|ll|ve|d)|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday|January|February|March|April|May|June|July|August|September|October|November|December|Mr|Mrs|Ms|Dr|God|OK|Ok|TV)$/u;
var P = "\xA7";
function markPerson(text, names) {
  const own = [...new Set([...names].map((n) => plain(n).trim()).filter((n) => n.length > 0))].sort((a, b) => b.length - a.length);
  if (own.length === 0)
    return plain(text);
  const words = new Set(own.flatMap((n) => n.toLowerCase().split(/[\s-]+/u)));
  const one = own.map((n) => n.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&")).join("|");
  return plain(text).replace(new RegExp(`(?<![\\p{L}\\p{N}])(?:${one})(?:[ -](?:${one}))*(?![\\p{L}\\p{N}])`, "giu"), (m, at, whole) => {
    const after = whole.slice(at + m.length);
    const next = /^ (\p{Lu}[\p{L}'-]*)/u.exec(after)?.[1]?.replace(/'s$/u, "");
    if (next !== undefined && !words.has(next.toLowerCase()) && !NOT_SURNAME.test(next))
      return m;
    if (ORDINARY.has(m.toLowerCase())) {
      if (!/^\p{Lu}/u.test(m))
        return m;
      if (/(?:^|[.!?\n]["')\]]?\s*|["'(]\s*)$/u.test(whole.slice(0, at)) && NOT_A_NAME.test(after))
        return m;
    }
    return P;
  });
}
function namesPerson(text, names) {
  const low = plain(text).toLowerCase();
  const own = [...names];
  return own.some((n) => low.includes(plain(n).trim().toLowerCase())) && markPerson(text, own).includes(P);
}
var TURN = /\b(?:(?:bring|mention|talk|speak|hear|think|rais|remind|ask|show|tell|separat|divorc|broke|break|split|leav|mov|marriage|wedding|engagement|bur[iy]|lost|los[se]|griev|mourn|estrang|cremat|widow|kill|drown|murder)\p{L}*|rest in peace|keep|forget|enough|no more|limits|die[ds]?|dying|dead|death|deceased|passed|passing|suicide|life|funeral|wake|memorial|obituary|eulogy|ashes|grave\p{L}*|coffin|hospice|grief|make it|made it|save|gone|longer|late|heaven|left|dumped|walked|wants out|ended|over|parted|ex|cut|together|custody|affair|cheated)\b/iu;
var maySayTurn = (text) => TURN.test(text);
var TAIL = "(?=\\s*(?:[.,;:!?)\\u2014-]|$)|\\s+(?:up\\s*(?:[.,;:!?)]|$)|again|any ?more|ever|to me|with me|around me|please|for (?:now|a (?:while|bit|few \\p{L}+)|some time|the moment|the time being)|this (?:week|month|year|morning|evening|weekend)|tonight|tomorrow|right now|now|today|until|till|unless|at all|here|in here|when|while|if|and|because|or|either)\\b)";
var THEM = `(?:(?:the (?:subject|topic) of |anything (?:more )?about |stuff about |things about |all this about )?${P})(?!'s)`;
var RAISE = `(?:bring(?:ing)? (?:${THEM} up(?!\\s+(?:(?:to|with) (?!me\\b)|the|there|here|on|for (?!now|a |some |the (?:moment|time))))|up ${THEM})|mention(?:ing)? ${THEM}|(?:talk|speak)(?:ing)? (?:to me )?(?:about|of) ${THEM}|ask(?:ing)?(?: me)? about ${THEM}|remind(?:ing)? me (?:of|about) ${THEM}|rais(?:e|ing) ${THEM}|show(?:ing)? me ${THEM}|tell(?:ing)? me about ${THEM})${TAIL}`;
var RAISE_ANY = `(?:bring(?:ing)? (?:${THEM} up|up ${THEM})|mention(?:ing)? ${THEM}|(?:talk|speak|hear|think)(?:ing)? (?:to (?:me|you) )?(?:about|of) ${THEM}|ask(?:ing)?(?: me)? about ${THEM}|remind(?:ing)? me (?:of|about) ${THEM}|rais(?:e|ing) ${THEM}|show(?:ing)? me ${THEM}|tell(?:ing)? me about ${THEM})`;
var ASK = "(?:^|[,;:\\u2014-]\\s*|\\b(?:please|so|and|but|just|also|again|now|let's|ok|okay|(?:asked|told|wants?|wanted|like|need|needs|beg|begged)(?: me| you| us)?|can you|could you|would you) )";
var NEVER = "(?:don't|do not|dont|never|not to|never to|to not|to stop|to never|not|stop|quit|no need to|please stop|try not to)";
var UNWILLING = "(?:(?:don't|do not|doesn't|does not|didn't|never|no longer) (?:want|wish|like|care|need|wanna)(?: to)?|(?:can't|cannot|can not)(?: bear to| face)?|'d rather not|would rather not|(?:'m|am|is|'s) (?:done|finished|tired of|sick of|through|not ready to)(?: with)?)";
var LEAVE_OUT = [
  `${ASK}${NEVER} (?:ever |even |keep |start |go |always )?${RAISE}`,
  `${ASK}(?:leave|leaving|keep|keeping) ${THEM} out(?:\\s*(?:[.,;:!?)]|$)|\\s+(?:please|from now on|now|for now|entirely|completely|altogether)\\b| of (?:it|this|that|things|our|these|here|the conversation|your)\\b)`,
  `(?<!(?:n't|not|never|to) )(?:^|[,;:\\u2014-]\\s*|\\b(?:please|just|so|and|let's) )forget (?:all )?(?:about )?${THEM}(?=\\s*(?:[.;:!?)\\u2014-]|,(?! (?:and |just )?(?:ask|call|try|use|go|get|take|let's|we'll|I'll))|$)|\\s+(?:now|please|entirely|completely|for good|altogether)\\b)(?![^.!?]*\\binstead\\b)`,
  `${P} is (?:now )?(?:off[- ]limits|not up for discussion|a closed subject)`,
  `\\b(?:hurts|stings|upsets me|breaks my heart|kills me|(?:is|'s) (?:too )?(?:hard|painful|much))(?: for me)? (?:when(?:ever)? you|if you|to(?: hear(?: you)?)?|hearing you) ${RAISE_ANY}`,
  `\\b(?:no more (?:about|of)|enough (?:about|of)) ${THEM}${TAIL}`
];
function leaveOutIn(marked, owners) {
  if (!marked.includes(P))
    return null;
  const who = [...owners].filter((o) => o.length > 1).map((o) => o.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&"));
  const me = `(?:\\bI|\\b(?:the owner|${["they", ...who].join("|")}))`;
  const all = [...LEAVE_OUT, `${me}(?: (?:really|just|honestly|simply))? ?${UNWILLING} (?:to )?(?:(?:hear|think|talk|speak|talking|hearing|thinking|speaking|be asked|be reminded)(?: any ?more)?(?: to you)? (?:about|of) ${THEM}${TAIL}|${THEM} (?:brought up|mentioned)|(?:you|anyone|people) to ${RAISE})`];
  return sentences(marked).find((s) => s.includes(P) && all.some((re) => new RegExp(re, "iu").test(s))) ?? null;
}
var KIN = {
  child: "sons?|daughters?|boys?|girls?|child|children|kids?|baby|toddler|little one|youngest|eldest|oldest|firstborn|twins?",
  partner: "wife|husband|partner|girlfriend|boyfriend|spouse|fianc[\xE9e]e?",
  "former-partner": "ex(?:-(?:wife|husband|partner|girlfriend|boyfriend))?",
  parent: "(?:step)?(?:mother|father|mom|mum|dad)|mam|mamma|mama|papa|daddy|parents?",
  sibling: "brothers?|sisters?|bro|sis|twin",
  grandparent: "grand(?:mother|father|ma|pa|dad|mum|mom|parents?)|nan|nana|gran|granny",
  grandchild: "grand(?:son|daughter|child|children|kids?)",
  relative: "aunt|auntie|uncle|cousin|niece|nephew",
  friend: "friend",
  colleague: "colleague|co-?worker",
  neighbour: "neighbou?r"
};
var LOSS_NOUN = "death|passing|loss|funeral|burial|wake|memorial|obituary|eulogy|ashes|grave|gravestone|suicide|coffin";
var NOBODY = "(?:I|He|She|It|We|You|They|The|My|Our|His|Her|Their|Its|This|That|These|Those|A|An|And|But|So|Then|When|Since|After|Before|If|Now|Just|Today|Yesterday|Tonight|Last|What|Who|How|Why|Everyone|Everything|Nobody|Someone|Somebody|Still|Also|Because|Only|No|Yes|Oh|God|There|Here|As|At|In|On|For|To|Of|With|Not|Never|(?:Mon|Tues|Wednes|Thurs|Fri|Satur|Sun)day|January|February|March|April|May|June|July|August|September|October|November|December|Christmas|Easter)";
var NAME = `(?!${NOBODY}\\b)\\p{Lu}[\\p{L}-]+`;
var SPOKEN_OF = /\b(?:he|she|him|her|his|they|them|their)\b/iu;
function theyAre(marked) {
  let near = false;
  return sentences(marked).map((s) => {
    const at = s.indexOf(P);
    const out = near ? s.replace(/\b(?:him|them)\b|\bher\b(?=\s*(?:[.,;:!?)]|$)|\s+(?:up|out|again|any ?more|to me|for|to(?:day|night)|now|please|this)\b)/giu, P) : at < 0 ? s : s.slice(0, at + 1) + s.slice(at + 1).replace(/\b(?:him|them)\b/giu, P);
    near = at >= 0;
    return out;
  }).join(" ");
}
function markWhom(text, whom) {
  let t = markPerson(text, whom.names);
  const kin = (whom.called ?? []).join("|");
  if (kin !== "") {
    const owners = [...whom.owners ?? []].filter((o) => o.length > 1).map((o) => `${o.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&")}'s`);
    const mine = ["my", "our", "the owner's", ...owners].join("|");
    t = t.replace(new RegExp(`(?<![\\p{L}'])(?:${mine}) (?:(?:dear|poor|sweet|little|old) )?(?:${kin})(?![\\p{L}-]|'s (?!${LOSS_NOUN}))(,? \xA7)?`, "giu"), (m, own, at, whole) => own === undefined && new RegExp(`^,? ${NAME}`, "u").test(whole.slice(at + m.length)) ? m : P);
    if (whom.role === "parent" || whom.role === "grandparent")
      t = t.replace(new RegExp(`(?<![\\p{L}]|(?:'s|\\b(?:his|her|their|your|the|a|an|my|our|step)) (?:(?:old|late|own|poor|dear|other|elderly|real|birth) )?)(?:${kin})(?![\\p{L}-])`, "giu"), P);
  }
  const before = whom.before ?? "";
  if (!t.includes(P) && before.length > 0 && SPOKEN_OF.test(t) && markPerson(before, whom.names).includes(P))
    t = `${P}. ${t.replace(/\b(?:he|she|him)\b/giu, P)}`;
  return t;
}
var HOUR = 3600000;
var LASTS = [
  [/\buntil (?:I|we) (?:say|tell|ask|bring)|until further notice/iu, null],
  [/\b(?:until|till|'til) (?!(?:the weekend|next week|the end of the week|tomorrow|tonight|\p{L}+day)\b)/iu, null],
  [/\b(?:until|till|'til) next week\b/iu, 14 * 24 * HOUR],
  [/\btomorrow\b/iu, 42 * HOUR],
  [/\b(?:tonight|today|this (?:morning|afternoon|evening))\b/iu, 18 * HOUR],
  [/\b(?:right now|at the moment|this week(?:end)?|(?:a )?few days|(?:until|till|'til) (?:the weekend|the end of the week|\p{L}+day))\b/iu, 7 * 24 * HOUR],
  [/\b(?:for now|for a (?:while|bit)|for some time|for the (?:moment|time being)|(?:a )?few weeks|this month|not yet)\b/iu, 30 * 24 * HOUR]
];
var KIN_SAID = new Map(Object.entries(KIN).map(([role, words]) => [role, new RegExp(`\\b(?:${words})\\b`, "iu")]));
var OF_US = /divorc|separat|marriage|wedding|engagement|relationship|broke|break|split/iu;
function mayMean(text, whom) {
  const has = (t) => {
    const low = t.toLowerCase().normalize("NFKC");
    for (const n of whom.names)
      if (low.includes(n.toLowerCase()))
        return true;
    return false;
  };
  if (has(text) || whom.role != null && KIN_SAID.get(whom.role)?.test(text) === true || whom.role === "partner" && OF_US.test(text))
    return true;
  return whom.before != null && has(whom.before) && SPOKEN_OF.test(text);
}
var FOR_GOOD = /\b(?:again|ever|never|any ?more|at all)\b/iu;
var DAY_TOLD = /\b(?:(?:after|since|because of|given|about|like) (?:today|tonight|this (?:morning|afternoon|evening|week(?:end)?|month))|(?:today|tonight|this (?:morning|afternoon|evening|week(?:end)?|month))(?:'s\b| (?:was|is|were|has|had|went|felt|hurt|broke|did|just|really|nearly|almost)\b))/giu;
var askLasts = (ask) => FOR_GOOD.test(ask) ? null : LASTS.find(([re]) => re.test(ask.replace(DAY_TOLD, " ")))?.[1] ?? null;
function leaveLasts(text, whom) {
  const kin = whom.role == null ? undefined : KIN[whom.role];
  const lasts = sentences(theyAre(markWhom(text, { ...whom, called: kin === undefined ? [] : [kin] }))).filter((s) => s.includes(P)).map(askLasts);
  return lasts.length === 0 || lasts.includes(null) ? null : Math.max(...lasts);
}
var LIFTS = new RegExp(`(?:\\b(?:you|we)(?:'re|'d)? (?:both )?(?:can|could|may)|\\bI(?:'m|'d|'ve| am| can| could| want| would)|\\b(?:it's|it is|that's) (?:fine|ok|okay|alright|all right|good)|\\b(?:let's|go ahead|feel free|happy|glad|ready|free|fine|okay)|(?:^|[,;] ?)(?:please |do |ok |yes,? )*(?=(?:bring|mention|talk|ask)\\b[^.!?]*\\b(?:again|now)\\b))[^.!?]{0,40}\\b${RAISE_ANY}(?![^.!?]*\\b(?:with|to) (?!(?:you|me)\\b))`, "iu");
function wayOut(text, whom) {
  const marked = theyAre(markWhom(text, whom));
  if (!marked.includes(P))
    return null;
  const ask = leaveOutIn(marked, whom.owners ?? []);
  if (ask !== null)
    return { out: true, lasts: askLasts(ask) };
  const back = sentences(marked).some((s) => s.includes(P) && !/\b(?:not|never|no|stop|rather|without)\b|n't\b/iu.test(s) && LIFTS.test(s));
  return back || saysTogetherAgain(marked, [P]) ? { out: false, lasts: null } : null;
}
var PAIR = `(?:\\bwe|\\b(?:me|I) and ${P}|${P} and (?:I|me))`;
var HAVE = "(?:'ve| have| had| are|'re| were| just| finally| both| officially| recently| already| also| got| have decided to| decided to| agreed to)*";
var ENDED = [
  `${PAIR}${HAVE} (?:(?:broke up|broken up|break up|breaking up)(?!\\p{L})|(?:split|splitting) up(?! (?:the|into|our|for|on|by|at))|separat(?:ed|ing)|(?:got|getting|get) (?:a )?divorced?|divorc(?:ed|ing)|split(?=\\s*(?:[.,;!?]|$)| (?:last|in|this))|called it off|ended (?:it|things)|parted ways|(?:n't|not|no longer) (?:be )?(?:together|a couple|married|an item)(?: any ?more)?|over(?=\\s*(?:[.,;!?]|$)))`,
  `${PAIR}(?:'re|n't|\\saren't|\\sweren't)? (?:aren't|not) (?:together|a couple|an item)`,
  `${P}(?: has| had|'s)?(?: just| finally)? (?:left|dumped) me(?=\\s*(?:[.,;!?]|$)| (?:for (?!(?:dinner|lunch|dead|a (?:minute|while|bit)))|after|last|this|yesterday|today|and|in (?:the (?:spring|summer|autumn|fall|winter)|\\p{L}+ary|march|april|may|june|july|august|\\p{L}+ber|\\d)))`,
  `\\bI(?: have|'ve)?(?: just| finally)? (?:left|dumped|divorced) ${P}(?!'s)(?=\\s*(?:[.,;!?]|$)| (?:last|this|in|yesterday|and|for good|after)\\b)`,
  `\\b(?:broke up|broken up|breaking up|split up|ended (?:it|things)|separated|divorced) (?:with|from) (?:${P}(?!'s)|me)\\b`,
  `\\b(?:broke up|broken up|breaking up|split up|ended (?:it|things)|separated|divorced) (?:with|from) ${P}`,
  `${P} divorced me\\b|\\b(?:my|our) (?:divorce|separation|break-?up) (?:from|with) ${P}|\\b(?:divorce|separation|break-?up) (?:from|with) ${P}`,
  `${P} (?:is|was|'s) (?:now )?my ex\\b|\\bmy ex(?:[- ](?:wife|husband|partner|girlfriend|boyfriend))?,? ${P}`,
  `${PAIR}${HAVE} (?:don't|do not|no longer|haven't|have not|aren't|stopped) (?:speak(?:ing)?|talk(?:ing)?|spoken|on speaking terms)(?: (?:any ?more|in years|since))`,
  `\\bestranged from ${P}|${P} and I are estranged|\\bcut (?:off )?(?:all )?(?:contact|ties) with ${P}|\\bcut ${P} (?:off|out of my life)`
];
function saysEnded(text, names) {
  const parts = sentences(markPerson(text, names));
  return parts.some((s, i) => (s.includes(P) || parts[i - 1]?.includes(P) === true) && !/\b(?:nearly|almost|dreamed|dreamt|if|might|afraid)\b/iu.test(s) && ENDED.some((re) => new RegExp(re, "iu").test(s)));
}
var CLAUSE = `(?:^["'(]*|[,;:(\\u2014-]\\s*|\\b(?:that|when|since|after|before|because|but|then|heard|said|says|me|ago|the (?:day|night|morning|evening|week|month|year)) )(?:(?:my|our|dear|poor|sweet|little) ){0,3}`;
var MY = `(?:(?<=\\b(?:my|our) (?:(?:dear|poor|sweet|little) )?)(?:${Object.values(KIN).join("|")}) )?`;
var DIED = "(?: (?:\\p{L}+ly|has|had|just))* (?:died|passed away)\\b(?! (?:laughing|of (?:laughter|embarrassment|boredom)|down|out|off|on (?:me|us)|a little|a bit|inside|in the game|(?:his|her|their) \\p{L}+))";
var FAMILY = new Set(["partner", "child", "parent", "sibling", "grandparent", "grandchild", "relative"]);
function kinWords(text, role, names, owners) {
  if (!FAMILY.has(role))
    return [];
  const mine = `(?:${["my", "our", "the owner's", ...[...owners].filter((o) => o.length > 1).map((o) => `${o.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&")}'s`)].join("|")}) (?:[\\p{L}-]+ ){0,2}?`;
  const t = markPerson(plain(text), names);
  return [new RegExp(`(?<![\\p{L}'])${mine}(${KIN[role]}),? ${P}`, "giu"), new RegExp(`${P}(?:,|'s| is| was) ${mine}(${KIN[role]})(?![\\p{L}'-])`, "giu")].flatMap((re) => [...t.matchAll(re)].map((m) => m[1].toLowerCase()));
}
var PARTED = new RegExp(`${P}(?:'s| is)(?: now)? (?:my ex\\b|dead to me\\b)|\\bover between (?:${P} and (?:me|I)|me and ${P})(?!\\p{L})`, "iu");
var LEFT = new RegExp(`${P}(?: has| have)? (?:filed for (?:a )?divorce\\b|wants (?:a divorce\\b|out(?=\\s*(?:[.,;!?]|$)))|(?:left|walked out on) (?:me|us)(?=\\s*(?:[.,;!?]|$))|moved out(?= for good|\\s*(?:[.,;!?]|$)))`, "iu");
var NOT_SO = /\b(?:nearly|almost|could|might|may|would|thought|feared|afraid|worried|dream\p{L}*|dreamt|if|as if|like|imagin\p{L}*|pretend\p{L}*|character|story|novel|in the (?:book|film|movie|show|game|play)|not|never|nobody)\b|n't\b/iu;
function tellsOfEnding(text, whom) {
  const said = plain(text).replace(/"[^"]*"|\u201C[^\u201D]*\u201D/gu, '""');
  const who = [`${MY}${P}`, ...whom.called ?? []].join("|");
  const died = new RegExp(`${CLAUSE}(?:${who})${DIED}`, "iu");
  if (sentences(markPerson(said, whom.names)).some((s) => {
    const m = died.exec(s);
    return m !== null && !/\?["')\]]*$/u.test(s.trim()) && !NOT_SO.test(s.slice(0, m.index + m[0].length));
  }))
    return "died";
  const named = new RegExp(`(?<![\\p{L}])${NAME}`, "u");
  const marked = markWhom(said, { ...whom, before: null });
  const partner = whom.role === "partner";
  const sole = partner && whom.sole === true && !named.test(marked);
  const alone = partner && (sole || marked.includes(P)) && new RegExp(`\\b(?:my|our) marriage(?: to ${P})? (?:is|was) over(?=\\s*(?:[.,;!?]|$))|\\b(?:I'm|we're|I am|we are) getting (?:a )?divorced?\\b|\\bcalled off (?:the|our) (?:wedding|engagement)\\b`, "iu").test(marked.replace(new RegExp(`marriage to ${P}`, "gu"), "marriage"));
  const pair = sole && !marked.includes(P) ? `${P}. ${marked}` : marked;
  return saysEnded(pair, [P]) || alone || PARTED.test(marked) || partner && LEFT.test(marked) ? "ended" : null;
}
function saysTogetherAgain(text, names) {
  const parts = sentences(markPerson(text, names));
  return parts.some((s, i) => (s.includes(P) || parts[i - 1]?.includes(P) === true) && !/\b(?:not|never|n't|if|might|maybe|wish\p{L}*)\b/iu.test(s) && new RegExp(`${PAIR}${HAVE} (?:back together|together again|got back together|get back together|getting back together|made (?:it )?up|reconciled|remarried)\\b`, "iu").test(s));
}
var CHARACTER = /\b(?:selfish\w*|laz(?:y|iness)|stupid\w*|idiot\w*|dumb|liars?|lies (?:a lot|to|about)|dishonest\w*|manipulat\w+|narcissis\w+|toxic|abusive|cruel\w*|(?:is|was|so|very|really) mean|arrogan\w+|rude\w*|greedy|jealous|crazy(?! about)|insane|pathetic|useless|incompetent|unreliable|untrustworthy|irresponsible|immature|childish|controlling|obnoxious|annoying|coward\w*|hypocrit\w*|jerk|assholes?|bitch\w*|bastard|creepy?|psychopath\w*|sociopath\w*|stubborn\w*|moody|paranoid|(?:short|bad|hot|foul)[- ]temper\w*|hot-?headed|two-faced|cheater|a cheat|good for nothing|can't be trusted|(?:bad|terrible|awful|horrible|lousy|neglectful|poor) (?:person|mother|father|mum|mom|dad|parent|husband|wife|partner|friend|boss|son|daughter|sister|brother|manager|colleague)|difficult(?: person|$|\.)|drama queen|a mess)\b/iu;
var HEALTH = /\b(?:diagnos\w+|alcoholi\w+|(?:drinking|drink|drug|gambling|alcohol) (?:problem|habit|issue)s?|(?:problem|trouble|struggles?|struggling) with (?:drink\w*|alcohol|drugs|gambling|food|her weight|his weight)|drinks too much|addict\w*|rehab|sober|overdos\w+|depress\w+|anxiety|panic attacks?|bipolar|schizo\w+|adhd|autis\w+|asperger\w*|ocd|ptsd|anorexi\w+|bulimi\w+|dementia|alzheimer\w*|parkinson\w*|cancer|tumou?r|leuka?emia|diabet\w+|asthma\w*|epilep\w+|arthritis|hiv|syndrome|disorder|disease|illness|(?:is|was|been|falls?|very) (?:ill|sick)|mental health|antidepressants?|medication|chemo\w*|surgery|strokes?|heart (?:attack|condition|trouble|disease)|miscarr\w+|infertil\w+|ivf|pregnan\w+|disabilit\w+|suicid\w+|self-harm\w*|burn(?:ed|t) out|burnout|in therapy)\b/iu;
var WORK = /^(?:(?:usually|once|still)\s+)?(?:works?|worked|volunteers?|teaches|taught|studies|studied|researches|raises|raised|runs|ran|writes|wrote)\b/iu;
var FORMER_NAME = /\b(?:[Ff]ormerly(?: known as| called|,)|[Pp]reviously (?:known as|called|named)|[Uu]sed to be (?:called|known|named)|n[\u00E9e]e\b|[Bb]orn as|[Bb]orn \p{Lu}\p{L}+ \p{Lu}|(?:former|old|birth|maiden|previous|dead) ?name|deadname|(?:was|were) (?:once |originally |first )?(?:called|named|known as)|[Cc]hanged (?:her|his|their) name|(?:not|instead of|rather than|no longer) (?:called |named )?["']?\p{Lu}\p{L}+["']?(?=\s*(?:[.,;)]|$)))/u;
function unfair(text, saidBy) {
  const t = plain(text);
  if (CHARACTER.test(t))
    return "a judgement of someone's character has no place on their card";
  if (HEALTH.test(t) && !WORK.test(t) && !(HEALTH_SAID_BY_OWNER && saidBy === "owner"))
    return "no illness, diagnosis or addiction on a card";
  if (FORMER_NAME.test(t))
    return "no former names";
  return null;
}
var SENSITIVE = /\b(?:leav(?:e|es|ing) (?:her|his|their) (?:husband|wife|partner|boyfriend|girlfriend)|divorc\w+|separat(?:ed|ing|ion)|affair|cheat(?:ed|ing|s) on|broke up|debts?|in debt|bankrupt\w*|owes|fired|laid off|sacked|gay|lesbian|bisexual|transgender|trans|came out|coming out|arrest\w*|jail|prison|convict\w*|police|abus\w+|abortion|undocumented|visa|salary|earns|affairs|unhappy|adopted|custody)\b/iu;
var TOLD_BY = /(?:^|[\s"'(])((?:\p{Lu}[\p{L}'-]+|[Mm]y \p{L}+|[Aa] (?:letter|friend|neighbou?r|colleague|post|message)|[Tt]he (?:letter|neighbou?rs?|others|post|email)|[Ss]omeone|[Ss]omebody|[Pp]eople)) (?:told|tells|says?|said|wrote|writes|claim(?:s|ed)|thinks?|reckons|swears|mention(?:s|ed)|let slip|heard)\b/gu;
var RUMOUR = /\b(?:apparently|supposedly|allegedly|rumou?rs?|(?:I|we)(?:'ve| have)? heard|word is|according to|gossip)\b/iu;
function heardFrom(text, names, owners = []) {
  const own = new Set([...names, ...owners].flatMap((n) => n.toLowerCase().split(/\s+/u)));
  for (const s of sentences(text)) {
    for (const m of s.matchAll(TOLD_BY)) {
      const by = m[1].replace(/'s$/u, "");
      const word = by.toLowerCase().split(/\s+/u).at(-1);
      if (own.has(word) || /^(?:He|She|They|We|It|I|You|That|This|What|Who|And|But|Then|Mum|Mom|Dad)$/u.test(by) || /^my /iu.test(by))
        continue;
      return by;
    }
    const r = RUMOUR.exec(s);
    if (r !== null)
      return r[0];
  }
  return null;
}
var saysWhose = (fact) => /\b(?:says?|said|according to|told|tells|claim(?:s|ed)|heard|wrote|writes|thinks?|by (?:his|her|their) own account)\b/iu.test(fact);
var sensitive = (fact) => SENSITIVE.test(plain(fact)) || HEALTH.test(plain(fact));

// src/core/person-card.ts
var CARDS_WRITING_KEY = "dream.cards";
function cardsWriting(store) {
  try {
    return store.getMeta(CARDS_WRITING_KEY) === "on" ? "on" : "off";
  } catch {
    return "off";
  }
}
function setCardsWriting(store, value) {
  const before = cardsWriting(store);
  store.setMeta(CARDS_WRITING_KEY, value);
  return before;
}
var OWNER_CARD_ID = "owner";
var PERSON_CARD_PREFIX = "person.card.";
var CARDS_SHOW_KEY = "people.cards.show";
var HELD_KEY = "person.held";
var OUT_KEY = "person.out";
var RELATIONS = ["partner", "child", "parent", "sibling", "grandparent", "grandchild", "relative", "former-partner", "friend", "colleague", "neighbour", "client", "professional"];
var BEST_PER_PERSON = 3;
var NOTES_PER_PERSON = 3;
var NOTE_NAMES_MOST = 3;
var BEST_TITLE_CHARS = 100;
function metaOf(row) {
  try {
    const m = JSON.parse(row.meta);
    return m !== null && typeof m === "object" && !Array.isArray(m) ? m : {};
  } catch {
    return {};
  }
}
function factWeight(own, sources) {
  const read = sources.filter((x) => Number.isFinite(x));
  const mean = read.length === 0 ? 0 : read.reduce((a, b) => a + b, 0) / read.length;
  return Math.max(Number.isFinite(own) ? own : 0, mean, 0);
}
function strengthOf(store, id, day) {
  try {
    return strength(store.physicsOf(id), day);
  } catch {
    return 0;
  }
}
function weightOf(store, checks, id, day) {
  const sources = (cardFactOf(store.row(id))?.sources ?? []).filter((s) => !checks.gone(s) && !checks.overtaken(s));
  return factWeight(strengthOf(store, id, day), sources.map((s) => strengthOf(store, s, day)));
}
function cardRecord(store, personId) {
  const none = { who: null, role: null, over: null, facts: [], best: [], read: [], checkedAt: 0 };
  try {
    const raw = store.getMeta(`${PERSON_CARD_PREFIX}${personId}`);
    if (raw === undefined)
      return none;
    const { readAt, readOf, ordered, ...r } = JSON.parse(raw);
    const role = r.role ?? null;
    const over = r.over ?? null;
    const ids = (v) => Array.isArray(v) ? v.filter((x) => typeof x === "string") : [];
    return {
      ...r,
      who: r.who === "person" || r.who === "ai" || r.who === "no" ? r.who : null,
      role: role !== null && RELATIONS.includes(role.is) && role.at !== null && typeof role.at === "object" ? role : null,
      over: over !== null && ["died", "ended", "no", "held"].includes(over.how) && over.at !== null && typeof over.at === "object" ? { ...over, sure: over.sure === true } : null,
      read: ids(r.read),
      facts: [...new Set([...ids(r.facts), ...ids(r.said)])],
      said: ids(r.said),
      ...typeof readAt === "number" ? { readAt, ordered: ids(ordered), ...typeof readOf === "number" ? { readOf } : {} } : {},
      best: Array.isArray(r.best) ? r.best.filter((b) => typeof b?.id === "string") : [],
      checkedAt: typeof r.checkedAt === "number" ? r.checkedAt : 0
    };
  } catch {
    return none;
  }
}
function saveRecord(store, personId, r) {
  const said = (r.said ?? []).filter((x) => r.facts.includes(x));
  const { said: _was, saidWho, ...rest } = r;
  store.setMeta(`${PERSON_CARD_PREFIX}${personId}`, JSON.stringify({ ...rest, facts: r.facts.filter((x) => !said.includes(x)), ...said.length === 0 ? {} : { said }, ...saidWho !== undefined && said.includes(saidWho) ? { saidWho } : {} }));
}
function saysWho(r, row) {
  return row !== undefined && (cardFactOf(row)?.who === true || r.saidWho === row.id);
}
function writtenOrder(rec) {
  if (rec.readAt === undefined)
    return null;
  const ordered = rec.ordered ?? [];
  const said = rec.said ?? [];
  const place = (id, who) => {
    if (who)
      return -2;
    const at = ordered.indexOf(id);
    if (at >= 0)
      return at;
    return said.includes(id) ? -1 : ordered.length + rec.facts.indexOf(id);
  };
  return (a, b, whoA, whoB) => {
    const [x, y] = [place(a, whoA), place(b, whoB)];
    return x === -1 && y === -1 ? said.indexOf(b) - said.indexOf(a) : x - y;
  };
}
function cardPeople(store) {
  return [...store.metaWithPrefix(PERSON_CARD_PREFIX).keys()].map((k) => k.slice(PERSON_CARD_PREFIX.length)).sort();
}
function heldIds(store) {
  try {
    const v = JSON.parse(store.getMeta(HELD_KEY) ?? "[]");
    return new Set(Array.isArray(v) ? v.filter((x) => typeof x === "string") : []);
  } catch {
    return new Set;
  }
}
function outOfSight(store) {
  try {
    const v = JSON.parse(store.getMeta(OUT_KEY) ?? "{}");
    return v !== null && typeof v === "object" && !Array.isArray(v) ? v : {};
  } catch {
    return {};
  }
}
function setOut(store, personId, out) {
  store.updateMeta(OUT_KEY, (now) => {
    const { [personId]: _was, ...rest } = outOfSight({ getMeta: () => now });
    return JSON.stringify(out === null ? rest : { ...rest, [personId]: out });
  });
}
function stands(store, o) {
  if (o.from === undefined)
    return true;
  const row = store.row(o.from);
  return row !== undefined && row.body !== "" && !store.deniedIds().includes(o.from);
}
function isOut(store, personId, o = outOfSight(store)[personId]) {
  return o !== undefined && o.by !== "shown" && (o.until === undefined || o.until > store.now()) && stands(store, o);
}
function inOrder(rows) {
  const last = new Map;
  return [...rows].sort((a, b) => (a.created_at ?? 0) - (b.created_at ?? 0) || (a.id < b.id ? -1 : 1)).map((m) => {
    const before = m.origin_session === null ? null : last.get(m.origin_session) ?? null;
    if (m.origin_session !== null)
      last.set(m.origin_session, wordsOf(m));
    return { ...m, before };
  });
}
function outAfter(store, mark, told, whom) {
  let now = mark !== undefined && stands(store, mark) ? mark : undefined;
  for (const m of told) {
    const at = m.created_at ?? 0;
    if (now !== undefined && (at < now.at || at === now.at && now.from === undefined))
      continue;
    const way = wayOut(wordsOf(m), { ...whom(store.row(m.id)), before: m.before });
    if (way === null || !way.out && (now === undefined || now.by === "shown") || store.row(m.id)?.said_by === "inferred")
      continue;
    if (way.out && now !== undefined && now.by !== "shown" && (now.until ?? Infinity) > at && (now.until ?? Infinity) >= (way.lasts === null ? Infinity : at + way.lasts))
      continue;
    now = { by: way.out ? "asked" : "shown", at, from: m.id, ...way.lasts === null ? {} : { until: at + way.lasts } };
  }
  return now;
}

class Heard {
  checks;
  store;
  marks;
  owners;
  from = Infinity;
  turns = [];
  all;
  constructor(store, opts = {}) {
    this.store = store;
    this.all = opts.all === true;
    this.checks = new CardChecks(store);
    this.marks = outOfSight(store);
    this.owners = ownerWords(store);
  }
  since(at) {
    if (at < this.from) {
      this.from = at;
      this.turns = inOrder(this.store.memoryTextsSince(at).filter(confidenceRow)).filter((m) => maySayTurn(wordsOf(m)) && !this.checks.gone(m.id));
    }
    return this.turns.filter((m) => (this.store.row(m.id)?.updated_at ?? m.created_at ?? 0) > at || (m.created_at ?? 0) > at);
  }
  partners = 0;
  kin = null;
  called(id) {
    if (this.kin === null) {
      this.kin = new Map;
      for (const p of cardPeople(this.store)) {
        const { role } = cardRecord(this.store, p);
        if (role?.is === "partner")
          this.partners += 1;
        const names = nameWords(this.store.row(p));
        for (const x of Object.keys(role?.at ?? {}))
          for (const w of kinWords(wordsOf(this.store.row(x) ?? { title: null, body: "" }), role?.is ?? "", names, this.owners))
            this.kin.set(w, (this.kin.get(w) ?? new Set).add(p));
      }
    }
    return [...this.kin].filter(([, ids]) => ids.size === 1 && ids.has(id)).map(([w]) => w);
  }
  whom(id, row, whom) {
    if (row?.said_by !== "owner" || whom.role == null)
      return whom;
    const called = this.called(id);
    return { ...whom, called, sole: whom.role === "partner" && this.partners === 1 };
  }
  now(id) {
    const rec = cardRecord(this.store, id);
    const names = nameWords(this.store.row(id));
    if (id === OWNER_CARD_ID || names.size === 0)
      return { mark: undefined, over: null };
    const whom = { names, role: rec.role?.is ?? null, owners: this.owners };
    const said = (rec.checkedAt === 0 && !this.all ? [] : this.since(rec.checkedAt)).filter((m) => mayMean(wordsOf(m), { ...whom, before: m.before }));
    let over = rec.over?.how === "held" ? null : rec.over;
    if (over?.sure === false && over.plain !== true) {
      const at = Object.fromEntries(Object.entries(over.at).filter(([x]) => {
        const row = this.store.row(x);
        return row !== undefined && tellsOfEnding(wordsOf(row), this.whom(id, row, whom)) !== null;
      }));
      over = Object.keys(at).length === 0 ? null : { how: over.how, sure: false, plain: true, at };
    }
    if (rec.who === "ai" && over?.sure === false)
      over = null;
    for (const m of said) {
      const row = this.store.row(m.id);
      const how = row === undefined || row.archived === 1 || rec.who === "ai" || [over, rec.over].some((o) => o?.at[m.id] === row.content_hash) ? null : tellsOfEnding(wordsOf(row), this.whom(id, row, whom));
      if (row === undefined || how === null || over?.sure === true && (over.how === "died" || over.how === how))
        continue;
      const was = over?.sure === false ? over : null;
      over = { how: was?.how === "died" ? "died" : how, sure: false, plain: true, at: { ...was?.at ?? {}, [m.id]: row.content_hash } };
    }
    return { mark: outAfter(this.store, this.marks[id], said, (row) => this.whom(id, row, whom)), over };
  }
  signs(id, allow = () => true) {
    const { mark, over } = this.now(id);
    const out = !isOut(this.store, id, mark) ? null : mark?.by === "command" ? "hidden" : "asked";
    if (over === null || over.how === "no" || over.how === "held")
      return { out, ending: null };
    const stands2 = Object.keys(over.at).filter((x) => this.checks.sourcesBlocked([x], over.at) === null);
    if (stands2.length === 0 ? !over.sure : !stands2.some(allow))
      return { out, ending: null };
    return { out, ending: { how: over.how, sure: over.sure && stands2.length > 0, date: stands2.map((x) => this.store.row(x)?.learned_on ?? "").sort().at(-1) || null } };
  }
}
function topLine(s, owner) {
  const e = s.ending;
  const on = e?.date == null ? "" : ` (${e.date.slice(5)})`;
  const says = [
    e === null ? null : e.how === "died" ? e.sure ? "Has died." : `May have died${on}: check before speaking of them as living.` : e.sure ? "You have parted ways." : `You may have parted ways${on}.`,
    s.out === "asked" ? `${owner} asked not to bring them up.` : null,
    s.confided ? "Some of this was told in confidence." : null
  ].filter((x) => x !== null);
  return says.length === 0 ? null : says.join(" ");
}
function bringBack(store, id) {
  const { over } = new Heard(store).now(id);
  const rec = cardRecord(store, id);
  const was = outOfSight(store)[id];
  setOut(store, id, { by: "shown", at: store.now() });
  const hidden = isOut(store, id, was) && was?.by === "command";
  if (over !== null && !hidden)
    saveRecord(store, id, { ...rec, over: { how: "no", sure: true, at: over.at } });
}
function relationStands(checks, at, allow) {
  return Object.keys(at).some((id) => checks.sourcesBlocked([id], at, allow) === null);
}
var SAME = (p) => p.source !== null && SAME_SAID_SOURCES.has(p.source);
var wordsOf = (r) => r.title === null || r.title.length === 0 ? r.body : `${r.title}
${r.body}`;
var joined = (row) => row.archived === 1 && ["merged", "dream-merge"].includes(row.archived_reason ?? "");
var NOT_SURNAMES = new Set("I Monday Tuesday Wednesday Thursday Friday Saturday Sunday January February March April May June July August September October November December".split(" "));
function clearlyAbout(text, name, aliases) {
  if (/\s/u.test(name.trim()))
    return true;
  const known = new Set(aliases.flatMap((a) => a.toLowerCase().split(/\s+/u)));
  const esc = name.trim().replace(/[.*+?^${}()|[\]\\]/gu, "\\$&");
  for (const m of text.matchAll(new RegExp(`(?<![\\p{L}\\p{N}])${esc}[^\\S\\n]+(\\p{Lu}[\\p{L}'\u2019-]+)`, "gu"))) {
    const next = m[1].replace(/['\u2019]s$/u, "");
    if (!NOT_SURNAMES.has(next) && !known.has(next.toLowerCase()))
      return false;
  }
  return true;
}

class CardChecks {
  denied;
  held;
  verdicts = new Map;
  store;
  constructor(store) {
    this.store = store;
    this.denied = new Set(store.deniedIds());
    this.held = heldIds(store);
  }
  pairs(id) {
    return (this.store.contradictionsOf([id]).get(id) ?? []).filter((p) => p.state === "settled" && p.how !== "open" && p.via === null);
  }
  gone(id) {
    const row = this.store.row(id);
    return row === undefined || row.body === "" || this.denied.has(id);
  }
  confided(id, read) {
    const known = this.verdicts.get(id);
    if (known !== undefined)
      return known;
    if (read !== undefined && (read.own || read.later === 0)) {
      const own = this.held.has(id) || read.own;
      this.verdicts.set(id, own);
      return own;
    }
    const seen = new Set([id]);
    let said = false;
    for (const at of seen) {
      const row = this.store.row(at);
      if (this.held.has(at) || row !== undefined && soundsConfided(wordsOf(row)) || this.verdicts.get(at) === true) {
        said = true;
        break;
      }
      if (row === undefined)
        continue;
      const updates = metaOf(row)["updates"];
      if (typeof updates === "string")
        seen.add(updates);
      for (const p of this.pairs(at))
        if (p.holds === at && p.over !== null)
          seen.add(p.over);
    }
    this.verdicts.set(id, said);
    return said;
  }
  overtaken(id, seen = new Set) {
    if (seen.has(id) || seen.size > 12)
      return false;
    seen.add(id);
    const row = this.store.row(id);
    if (row === undefined)
      return true;
    if (row.superseded_by !== null && joined(row) && this.gone(row.superseded_by))
      return true;
    if (row.superseded_by !== null && !(joined(row) && !this.overtaken(row.superseded_by, seen)))
      return true;
    if (row.archived === 1 && row.archived_reason !== "pruned" && !joined(row))
      return true;
    if (unsettledAmong(this.store, [id]).has(id))
      return true;
    for (const p of this.pairs(id)) {
      if (p.over !== id || p.holds === null)
        continue;
      if (!SAME(p))
        return true;
      if (p.source !== "fold" && this.overtaken(p.holds, seen))
        return true;
    }
    return false;
  }
  factBlocked(id, allow = () => true) {
    const row = this.store.row(id);
    if (row === undefined || this.gone(id))
      return "gone";
    if (row.archived === 1)
      return "archived";
    const card = cardFactOf(row);
    if (card === null && ownFact(row))
      return this.overtaken(id) ? "corrected" : allow(id) ? null : "not-allowed";
    if (card === null || card.sources.length === 0)
      return "not-a-card-fact";
    if (this.overtaken(id))
      return "corrected";
    if (!allow(id))
      return "not-allowed";
    return this.sourcesBlocked(card.sources, card.at, allow);
  }
  sourcesBlocked(sources, at, allow = () => true) {
    for (const s of sources) {
      if (this.gone(s))
        return "source-deleted";
      const row = this.store.row(s);
      const then = at[s];
      if (this.overtaken(s) || row === undefined || (typeof then === "number" ? row.revision !== then : row.content_hash !== then))
        return "source-corrected";
      if (!allow(s))
        return "not-allowed";
    }
    return null;
  }
  bestBlocked(id, allow = () => true) {
    const row = this.store.row(id);
    if (row === undefined || this.gone(id))
      return "gone";
    if (row.type !== "memory" || row.archived === 1)
      return "archived";
    if (this.overtaken(id))
      return "corrected";
    return allow(id) ? null : "not-allowed";
  }
}
function ownFact(row) {
  return row.type === "memory" && row.body !== "" && cardFactOf(row) === null && confidenceRow(row) && row.source !== "episode" && row.source !== "told";
}

class Requests {
  all = [];
  store;
  owners;
  zone;
  constructor(store, owners = new Set) {
    this.store = store;
    this.zone = store.zone();
    this.owners = owners;
  }
  add(m, at, confided) {
    const zone = this.zone;
    const told = m.created_at ?? 0;
    const said = m.learned_on !== null && isDay(m.learned_on) ? m.learned_on : localDate(told, zone);
    const ask = holdAsk(wordsOf(m), { day: said, zone }, this.owners, confided);
    if (ask === null)
      return false;
    const days = ask.days;
    let sessions = null;
    const of = ask.about === null ? null : new Set(this.store.subjectsOf(m.id));
    const whose = of === null || of.size === 0 && ask.about === "them" ? null : of;
    this.all.push({
      id: m.id,
      at,
      told,
      covers: (row, person) => {
        const learned = row.created_at ?? 0;
        if (row.id === m.id || learned > told)
          return false;
        if (whose !== null && !whose.has(person) && !this.store.subjectsOf(row.id).some((x) => whose.has(x)))
          return false;
        if (days !== null) {
          const on = row.learned_on !== null && isDay(row.learned_on) ? row.learned_on : localDate(learned, zone);
          return on >= days.from && on <= days.to;
        }
        if (sessions === null) {
          const from = (last) => last - HOLD_REACH_DAYS * 86400000;
          sessions = new Map(m.origin_session === null ? [] : [[m.origin_session, from(told)]]);
          for (const b of [this.store.sessionBefore(told, m.origin_session), m.origin_scope === null ? null : this.store.sessionBefore(told, m.origin_session, m.origin_scope)])
            if (b !== null)
              sessions.set(b.session, from(b.at));
        }
        return learned >= (sessions.get(row.origin_session ?? "") ?? Infinity);
      }
    });
    return true;
  }
  covering(rows, person, since) {
    return this.all.filter((q) => q.at > since && rows.some((r) => r !== undefined && q.covers(r, person))).map((q) => q.id);
  }
}
function cardTitle(row) {
  const line = (row.title ?? "").trim() || (row.body.split(`
`).find((l) => l.trim().length > 0) ?? "");
  const flat = line.replace(/\s+/gu, " ").trim();
  return flat.length > BEST_TITLE_CHARS ? `${flat.slice(0, BEST_TITLE_CHARS - 1)}\u2026` : flat;
}
function ownerCoreId(store) {
  for (const id of store.list({ type: "schema", kind: "self", archived: false })) {
    const row = store.row(id);
    if (row !== undefined && metaOf(row)["role"] === "entity")
      return id;
  }
  return null;
}
function readPersonCard(store, personId, opts = {}) {
  try {
    const rec = cardRecord(store, personId);
    const owner = personId === OWNER_CARD_ID;
    if (!owner && rec.who !== "person" && rec.who !== "ai")
      return null;
    const heard = opts.heard ?? new Heard(store);
    const { checks } = heard;
    if (!owner && (checks.gone(personId) || store.row(personId)?.archived === 1))
      return null;
    const allow = opts.allow ?? (() => true);
    const signs = heard.signs(personId, allow);
    if (signs.out === "hidden")
      return null;
    let confided = false;
    const day = store.livedDay();
    const facts = [];
    for (const id of rec.facts) {
      const row = store.row(id);
      if (row === undefined || checks.factBlocked(id, allow) !== null || unfair(row.body, row.said_by) !== null)
        continue;
      confided ||= [id, ...cardFactOf(row)?.sources ?? []].some((x) => checks.confided(x));
      facts.push({ id, text: row.body, saidBy: saidByOf(row.said_by), date: row.learned_on ?? null, ...saysWho(rec, row) ? { who: true } : {}, weight: weightOf(store, checks, id, day) });
    }
    const written = writtenOrder(rec);
    if (written !== null)
      facts.sort((a, b) => written(a.id, b.id, a.who === true, b.who === true));
    else
      facts.sort((a, b) => Number(b.who === true) - Number(a.who === true) || (b.weight ?? 0) - (a.weight ?? 0) || (a.date === b.date ? 0 : (a.date ?? "") < (b.date ?? "") ? 1 : -1));
    const notes = [];
    const since = rec.askedAt ?? rec.checkedAt;
    const told = (owner ? [] : store.memoriesNamingAs(personId)).filter((x) => x.at > since && x.archived === 0).sort((a, b) => b.at - a.at).map((m) => store.row(m.id)).filter((row) => row !== undefined && (row.created_at ?? 0) > since && !rec.read.includes(row.id) && !rec.facts.includes(row.id) && confidenceRow(row) && row.source !== "episode" && !isTold(row) && cardFactOf(row) === null);
    const names = nameWords(store.row(personId));
    const titled = new Set(told.filter((row) => row.title !== null && namesPerson(row.title, names)));
    for (const row of [...titled, ...told.filter((x) => !titled.has(x))]) {
      if (notes.length >= NOTES_PER_PERSON)
        break;
      if (checks.bestBlocked(row.id, allow) !== null || crowd(store, row.id))
        continue;
      confided ||= checks.confided(row.id) && wayOut(wordsOf(row), { names, owners: ownerWords(store) })?.out !== true;
      notes.push({ id: row.id, text: row.body, date: row.learned_on ?? null });
    }
    const place = new Map(told.map((row, i) => [row.id, i]));
    notes.sort((a, b) => (place.get(a.id) ?? 0) - (place.get(b.id) ?? 0));
    const best = [];
    for (const b of rec.best) {
      if (best.length >= BEST_PER_PERSON)
        break;
      if (checks.bestBlocked(b.id, allow) !== null || notes.some((n) => n.id === b.id))
        continue;
      const row = store.row(b.id);
      const title = cardTitle(row);
      if (title.length === 0 || unfair(title, row.said_by) !== null)
        continue;
      confided ||= checks.confided(b.id);
      best.push({ id: b.id, title });
    }
    if (facts.length + notes.length + best.length === 0)
      return null;
    const role = !owner && rec.role !== null && relationStands(checks, rec.role.at, allow) ? rec.role.is : null;
    return { personId, kind: rec.who === "ai" ? "ai" : "person", role, signs: { ...signs, confided }, facts, notes, best };
  } catch {
    return null;
  }
}
function cardFactHidden(store, id, allow) {
  const fact = cardFactOf(store.row(id));
  if (fact === null)
    return false;
  const card = readPersonCard(store, fact.person, allow === undefined ? {} : { allow });
  return card === null || !card.facts.some((f) => f.id === id);
}
function confidenceRow(row) {
  const ref = row.origin_ref ?? "";
  return row.source !== "dreamed" && row.source !== "reflection" && !ref.startsWith("dream:") && !ref.startsWith("reflection:");
}
function aboutWhom(store, id) {
  return new Set([...store.subjectsOf(id), OWNER_CARD_ID]);
}
function ownerWords(store) {
  const core = ownerCoreId(store);
  return core === null ? new Set : nameWords(store.row(core));
}
var maybePerson = (row) => row !== undefined && (row.subject_kind === "person" || row.subject_kind === null && (row.kind === "person" || row.kind === "entity"));
function crowd(store, id) {
  return store.subjectsOf(id).filter((x) => maybePerson(store.row(x))).length > NOTE_NAMES_MOST;
}
function nameWords(row) {
  if (row === undefined)
    return new Set;
  const meta = metaOf(row);
  const names = [meta["name"], ...Array.isArray(meta["aliases"]) ? meta["aliases"] : []].filter((x) => typeof x === "string");
  return new Set(names.flatMap((n) => n.toLowerCase().split(/[^\p{L}\p{N}']+/u)).filter((w) => w.length > 0));
}

// src/core/dream/slices.ts
function entryKey(episode, index) {
  return `${episode}#${String(index)}`;
}
function shownEntry(e, p) {
  return { chapter: e.chapter, day: e.day, fidelity: p.fidelity === "id" ? "line" : p.fidelity, text: p.text, chars: p.chars };
}
var SUMMARY_LINE_BYTES = 600;
function withSummaries(entries, byChapter, asOf) {
  if (byChapter === undefined || byChapter.size === 0)
    return [...entries];
  return entries.map((e) => {
    const s = e.chapter === null ? undefined : byChapter.get(e.chapter);
    if (s !== undefined && asOf !== undefined && (s.writtenAt ?? 0) > asOf)
      return e;
    if (s === undefined || s.body.trim().length === 0)
      return e;
    const withId = s.id === undefined ? e : { ...e, summaryId: s.id };
    return s.kind !== "written" ? withId : { ...withId, summary: s.body };
  });
}
function summarized(store, episodes) {
  if (episodes.length === 0)
    return [];
  let byEpisode;
  try {
    byEpisode = chapterSummaries(store, episodes.map((e) => e.row.id));
  } catch {
    return [...episodes];
  }
  return episodes.map((ep) => ({ ...ep, fresh: withSummaries(ep.fresh, byEpisode.get(ep.row.id)) }));
}
function entryLine(e, lineBytes, summaryBytes = SUMMARY_LINE_BYTES) {
  if (e.summary !== undefined) {
    const flat = e.summary.replace(/\s+/g, " ").trim();
    if (flat.length > 0)
      return clipBytes(flat, Math.max(lineBytes, summaryBytes));
  }
  return lineOf({ body: e.text }, lineBytes);
}
function entrySummary(e) {
  const written = e.summary?.replace(/\s+/g, " ").trim() ?? "";
  const s = written.length > 0 ? written : automaticSummaryText(e.text).replace(/\s+/g, " ").trim();
  return s.length === 0 || s.length >= e.text.length ? e.text : s;
}
var HEADING_LINE = /^[ \t]*#{1,6}[ \t]*chapter[ \t]+\d+\b/i;
function chapterEntries(body) {
  const lines = body.split(`
`);
  const chunks = [];
  let current = [];
  let bodied = false;
  for (const line of lines) {
    if (HEADING_LINE.test(line) && bodied) {
      chunks.push(current.join(`
`));
      current = [];
      bodied = false;
    }
    current.push(line);
    if (!HEADING_LINE.test(line) && line.trim().length > 0)
      bodied = true;
  }
  if (current.length > 0)
    chunks.push(current.join(`
`));
  const out = [];
  for (const chunk of chunks) {
    const lead = readChapterLead(chunk);
    const text = lead.rest.trim();
    const headed = HEADING_LINE.test(chunk.trimStart());
    if (text.length === 0 && !headed)
      continue;
    out.push({
      index: out.length,
      chapter: headed ? lead.chapters[0] ?? null : null,
      day: lead.livedDay,
      date: lead.date,
      text
    });
  }
  return out;
}
var SUMMARY_ROOM_SHARE = 0.4;
function summaryLineBytes(room, entries, lineBytes) {
  const spread = Math.floor(Math.max(0, room) * SUMMARY_ROOM_SHARE / Math.max(1, entries));
  return Math.max(lineBytes, Math.min(SUMMARY_LINE_BYTES, spread));
}
function fitEpisodes(episodes, opts) {
  const ordered = [...episodes].sort((a, b) => b.at - a.at);
  const cands = [];
  const summaryBytes = opts.summaryBytes ?? summaryLineBytes(opts.room, ordered.reduce((n, ep) => n + ep.fresh.length, 0), opts.lineBytes);
  for (const ep of ordered) {
    for (const entry of ep.fresh) {
      cands.push({
        id: entryKey(ep.row.id, entry.index),
        priority: entryImportance(entry.text, opts.owner) - entry.index * 0.000001,
        line: entryLine(entry, opts.lineBytes, summaryBytes),
        whole: opts.summaries === true ? entrySummary(entry) : entry.text
      });
    }
  }
  const fitted0 = fit(cands, { room: opts.room, excerptChars: opts.entryChars, least: "line" });
  const fitted = opts.summaries !== true ? fitted0 : (() => {
    const textOf = new Map(ordered.flatMap((ep) => ep.fresh.map((e) => [entryKey(ep.row.id, e.index), e.text])));
    const placed2 = fitted0.placed.map((p) => p.fidelity === "whole" && p.text !== textOf.get(p.id) ? { ...p, fidelity: "excerpt" } : p);
    const whole = placed2.filter((p) => p.fidelity === "whole").length;
    return { ...fitted0, placed: placed2, report: { ...fitted0.report, whole, excerpt: 0, lined: fitted0.report.lined + fitted0.report.excerpt + (fitted0.report.whole - whole) } };
  })();
  const placed = new Map(fitted.placed.map((p) => [p.id, p]));
  const o = offeredOf(fitted.placed);
  const offered = { whole: [...o.whole], excerpt: [...o.excerpt], line: [...o.line], id: [...o.id] };
  const chapters = [];
  const entryIndex = {};
  const reads = { ...opts.reads ?? {} };
  const unread = Object.fromEntries(Object.entries(opts.unread ?? {}).map(([k, v]) => [k, [...v]]));
  for (const ep of ordered) {
    const entries = [];
    let more = 0;
    reads[ep.row.id] = ep.earlier + ep.fresh.length;
    unread[ep.row.id] = [];
    for (const entry of ep.fresh) {
      const p = placed.get(entryKey(ep.row.id, entry.index));
      if (p === undefined) {
        more += 1;
        unread[ep.row.id]?.push(entry.index);
        continue;
      }
      entryIndex[`${ep.row.id}:${String(entries.length)}`] = entry.index;
      const shown = shownEntry(entry, p);
      entries.push(opts.summaries === true && p.fidelity !== "whole" && entry.summaryId !== undefined ? { ...shown, summaryId: entry.summaryId } : shown);
    }
    if (entries.length === 0)
      continue;
    chapters.push({ id: ep.row.id, title: ep.row.title, entries, earlier: ep.earlier, ...more > 0 ? { notShown: more } : {} });
    if (ep.earlier > 0 || more > 0 || entries.some((e) => e.fidelity !== "whole"))
      offered.line.push(ep.row.id);
  }
  for (const [k, v] of Object.entries(unread))
    if (v.length === 0)
      delete unread[k];
  return { chapters, used: fitted.used, report: fitted.report, notShown: fitted.waiting.length, offered, entryIndex, reads, unread, summaryBytes };
}
function dayJournal(store, opts) {
  const empty = { chapters: [], entries: 0, notShown: 0, used: 0 };
  const said = readableDate(opts.about);
  if (said === "" || opts.room <= 0)
    return empty;
  let ids;
  let zone;
  try {
    ids = store.list({ type: "episode", archived: false });
    zone = opts.zone ?? store.zone();
  } catch {
    return empty;
  }
  const episodes = [];
  let entries = 0;
  let pending = null;
  try {
    pending = pendingKeys(store);
  } catch {
    pending = null;
  }
  for (const id of ids) {
    try {
      if (opts.closed?.has(id) === true)
        continue;
      const row = store.row(id);
      if (row === undefined || row.superseded_by !== null || row.body.length === 0)
        continue;
      const at = row.updated_at ?? row.created_at;
      if (at === null || localDate(at, zone) < opts.about)
        continue;
      const all = chapterEntries(pending === null || pending.chapters.size === 0 ? row.body : shownBody(store, id, row.body, pending));
      const readers = readerChapters(row.meta);
      const fresh = all.filter((e) => e.date === said && (e.chapter === null || !readers.has(e.chapter)));
      if (fresh.length === 0)
        continue;
      entries += fresh.length;
      episodes.push({ row: { id, title: row.title }, at, fresh, earlier: all.length - fresh.length });
    } catch {
      continue;
    }
  }
  if (episodes.length === 0)
    return empty;
  const fitted = fitEpisodes(summarized(store, episodes), {
    room: opts.room,
    owner: opts.owner,
    day: opts.day,
    lineBytes: opts.lineBytes,
    entryChars: opts.entryChars,
    ...opts.summaries === true ? { summaries: true } : {}
  });
  return { chapters: fitted.chapters, entries, notShown: fitted.notShown, used: fitted.used };
}
function readerChapters(meta) {
  try {
    const m = typeof meta === "string" ? JSON.parse(meta) : meta;
    if (m === null || typeof m !== "object" || Array.isArray(m))
      return new Set;
    return new Set(Object.keys(chapterHosts(m)).map(Number));
  } catch {
    return new Set;
  }
}
var wheelWords = null;
function feelingWords() {
  if (wheelWords === null)
    wheelWords = new Set(FEELINGS_WHEEL.map((e) => e.word.toLowerCase()));
  return wheelWords;
}
var TURNS = /\b(decided|decide|chose|choose|realized|realised|noticed|learned|surprised|surprising|unexpected|mistake|wrong|finally|first time|never|promise|agreed|changed)\b/gi;
function entryImportance(text, owner) {
  const words = text.toLowerCase().split(/[^\p{L}\p{N}]+/u);
  const wheel = feelingWords();
  let feelings = 0;
  for (const w of words)
    if (w.length > 2 && wheel.has(w))
      feelings += 1;
  const names = owner.filter((n) => n.length > 1 && words.includes(n.toLowerCase())).length > 0 ? 1 : 0;
  const turns = (text.match(TURNS) ?? []).length;
  return Math.min(feelings, 5) * 0.2 + names * 0.5 + Math.min(turns, 5) * 0.3;
}
function leanDate(date, year) {
  return date.startsWith(`${year}-`) ? date.slice(5) : date;
}
function leanChapterHead(ch, aliases) {
  const f = [aliases.short(ch.id), ch.title ?? "(untitled)"];
  if ((ch.earlier ?? 0) > 0)
    f.push(`${String(ch.earlier)} chapters read before`);
  if ((ch.notShown ?? 0) > 0)
    f.push(`${String(ch.notShown)} not shown tonight`);
  return f.join(" \xB7 ");
}
function leanEntry(e, chapterId, aliases, mode = "summaries") {
  const c = aliases.short(chapterId);
  if (e.chars === 0 && e.text.startsWith("(gone"))
    return `  ${c} \xB7 ${e.text}`;
  const f = [e.chapter === null ? `${c} (before its first chapter)` : `${c}#${String(e.chapter)}`];
  if (e.day !== null)
    f.push(`d${String(e.day)}`);
  if (e.summaryId !== undefined && aliases.has(e.summaryId))
    f.push(`summary ${aliases.short(e.summaryId)}`);
  const text = mode === "summaries" || e.fidelity === "line" ? e.text.replace(/\s*\n\s*/g, " ") : e.text;
  const tail = e.fidelity === "whole" ? "" : e.fidelity === "line" ? ` (line; ${String(e.chars)})` : mode === "summaries" ? ` (${String(e.chars)})` : ` (excerpt of ${String(e.chars)})`;
  return `  ${f.join(" \xB7 ")} \xB7 ${text}${tail}`;
}
var OPENING_CHARS = 24;
var NOTHING_CLOSED = new Set;
function isNightRow(row) {
  const ref = row.origin_ref ?? "";
  return row.source === "dreamed" || row.source === "reflection" || ref.startsWith("dream:") || ref.startsWith("reflection:");
}
function memoryFolder(store, row) {
  if (row.origin_scope !== null && row.origin_scope.trim().length > 0)
    return row.origin_scope;
  const ref = row.origin_ref ?? "";
  if (row.type !== "memory" || !ref.startsWith("epi_"))
    return null;
  try {
    const chapter = store.row(ref);
    if (chapter === undefined || chapter.type !== "episode")
      return null;
    return chapter.origin_scope !== null && chapter.origin_scope.trim().length > 0 ? chapter.origin_scope : null;
  } catch {
    return null;
  }
}
function nightFolder(store, sources, written) {
  const leaves = sources.flatMap((r) => folderLeaves(store, r, 0));
  const all = new Set(leaves.map((l) => l.folder));
  const shared = all.size === 1 ? [...all][0] : "";
  const sharedOrNull = shared.length > 0 ? shared : null;
  const votes = new Map;
  for (const l of leaves) {
    if (!isDirectoryScope(l.folder))
      continue;
    const had = votes.get(l.folder);
    votes.set(l.folder, { n: (had?.n ?? 0) + 1, newest: Math.max(had?.newest ?? -Infinity, l.at) });
  }
  const top = [...votes.entries()].sort((a, b) => b[1].n - a[1].n || b[1].newest - a[1].newest)[0]?.[0] ?? null;
  if (top !== null && isWorkMemory({ about: written.about, kind: written.kind, originScope: top, journal: false }))
    return top;
  return sharedOrNull;
}
function folderLeaves(store, r, depth) {
  const at = r.created_at ?? 0;
  if (r.type === "memory" && isNightRow({ source: r.source ?? null, origin_ref: r.origin_ref })) {
    if (depth >= MERGE_DEPTH)
      return [{ folder: "", at }];
    try {
      const meta = JSON.parse(r.meta ?? "{}");
      const out = [];
      for (const key of ["mergedFrom", "sources", "cites"]) {
        const ids = meta[key];
        if (!Array.isArray(ids))
          continue;
        for (const id of ids) {
          if (typeof id !== "string" || id.length === 0)
            continue;
          const orig = store.row(id);
          if (orig !== undefined)
            out.push(...folderLeaves(store, orig, depth + 1));
        }
      }
      return out.length > 0 ? out : [{ folder: "", at }];
    } catch {
      return [{ folder: "", at }];
    }
  }
  const f = memoryFolder(store, r);
  return [{ folder: f === null ? "" : projectFolder(f), at }];
}
function restsOnClosed(store, meta, shut, depth) {
  if (depth >= MERGE_DEPTH)
    return false;
  let parsed;
  try {
    parsed = JSON.parse(meta);
  } catch {
    return false;
  }
  for (const key of ["mergedFrom", "sources", "cites"]) {
    const ids = parsed[key];
    if (!Array.isArray(ids))
      continue;
    for (const id of ids) {
      if (typeof id !== "string" || id.length === 0)
        continue;
      const orig = store.row(id);
      if (orig === undefined)
        continue;
      if (orig.type === "episode" ? shut(orig.origin_scope) : orig.type === "memory" && (isNightRow(orig) ? restsOnClosed(store, orig.meta, shut, depth + 1) : shut(memoryFolder(store, orig))))
        return true;
    }
  }
  return false;
}
function namesClosed(store, text, closed) {
  const flat = (s) => s.replace(/\s+/g, " ").trim();
  const wake = flat(text);
  for (const id of closed) {
    if (text.includes(id))
      return true;
    try {
      const row = store.row(id);
      const title = row?.title ?? null;
      if (title !== null && title.trim().length > 0 && text.includes(title))
        return true;
      const opening = flat(row?.body ?? "").slice(0, OPENING_CHARS);
      if (opening.length === OPENING_CHARS && wake.includes(opening))
        return true;
    } catch {
      continue;
    }
  }
  return false;
}
function shutUnder(on) {
  return (scope) => {
    if (scope === null || scope.trim().length === 0)
      return false;
    try {
      return on(scope) !== true;
    } catch {
      return true;
    }
  };
}
function memoryShut(store, row, shut) {
  return isNightRow(row) ? restsOnClosed(store, row.meta, shut, 0) : shut(memoryFolder(store, row));
}
function memoryClosedTo(store, row, on, here) {
  try {
    if (here !== undefined && !isNightRow(row) && memoryFolder(store, row) === here)
      return false;
    return memoryShut(store, row, shutUnder(on));
  } catch {
    return true;
  }
}
function originalsGone(store, row) {
  try {
    const parsed = JSON.parse(row.meta);
    const ids = ["mergedFrom", "sources", "cites"].flatMap((k) => Array.isArray(parsed[k]) ? parsed[k] : []);
    return !ids.some((id) => typeof id === "string" && id.length > 0 && store.row(id) !== undefined);
  } catch {
    return true;
  }
}
function reminderHeldBack(store, row, on, here) {
  if (!memoryClosedTo(store, row, on, here))
    return false;
  return isWorkMemory({ about: row.about ?? null, kind: row.kind, originScope: memoryFolder(store, row), journal: false });
}
function closedToNight(store, on) {
  const shut = shutUnder(on);
  const closed = new Set;
  for (const type of ["memory", "episode"]) {
    for (const id of store.list({ type })) {
      try {
        const row = store.row(id);
        if (row === undefined)
          continue;
        const isClosed = type === "episode" ? shut(row.origin_scope) : memoryShut(store, row, shut);
        if (isClosed)
          closed.add(id);
      } catch {
        continue;
      }
    }
  }
  try {
    for (const h of liveHandoffRows(store))
      if (shut(h.scope))
        closed.add(h.id);
    const denied = new Set(store.deniedIds());
    for (const h of store.earlierHandoffs()) {
      if (denied.has(h.id))
        continue;
      const scope = store.readProse(h.id).meta[HANDOFF_META_SCOPE];
      if (shut(typeof scope === "string" ? scope : ""))
        closed.add(h.id);
    }
  } catch {}
  return closed;
}

// src/core/open-close.ts
var NIGHT_CLOSE_RULE = "release-supersedes";
var NIGHT_CLOSE_EVENT = "thread.night.closed";
var NIGHT_REOPEN_EVENT = "thread.night.reopened";
var MAY_BE_DONE_META = "open.mayBeDone";
var OPEN_CLOSE_TUNABLES = {
  ON: true,
  SAME_FOLDER: true,
  MAY_BE_DONE_MAX: 200,
  PROPOSED_DAYS: 7,
  MORNING_SHOWN: 5,
  MORNING_TITLE_CHARS: 70
};
var A_CHECK = /\bcheck(?:ed|s)?\b|CHECK-AFTER|\bre-?read\b|\bre-?check\b/i;
var CONDITIONAL = /\b(?:after|once|when|until|post|before|since|by|in|into|for|aimed\s+at|ride|rides|riding)\s+(?:counterparts@|v)?\d{1,3}\.\d{1,3}\.\d{1,4}(?![\w.])/i;
var A_PROBLEM = /\b(?:break|breaks|breaking|broke|broken|fail|fails|failed|failing|failure|bug|bugs|buggy|missing|crash|crashes|crashed|regress\w*|wrong|fix|fixes|fixed|fixing)\b/i;
var VERSION = /(?<![\w.])v?(\d{1,3})\.(\d{1,3})\.(\d{1,4})(?![\w]|\.\d)/g;
var ITEM_AFTER = /^(?:-[\w]+)?\s*[:,]?(?:\s+(?:is|now|all|fully|being|just|also|still))*\s+(?:ready|after-publish|to\s+publish|publish)(?![\w-])/i;
var ITEM_BEFORE = /(?<![\w.@/-])(?:ready\s+to\s+(?:publish|release)|to\s+publish|publish|publishing)(?:\s+(?:counterparts|version|v))?\s*@?\s*$/i;
var NOT_A_PRODUCT = /^(?:v|version|release|releases|counterparts|npm|the|a|an|of|for|to|and|or|is|was|now|fully|finally|just|then|also|has|been|being|after|ready|publish|published|released|shipped|deployed|installed|landed|tagged|merged|cut|built|packed|queued|pushed|mike|i|we)$/i;
function productBefore(text, start) {
  const m = /([A-Za-z][\w-]*)[@\s]*$/.exec(text.slice(Math.max(0, start - 40), start));
  if (m === null)
    return null;
  const w = (m[1] ?? "").toLowerCase();
  return NOT_A_PRODUCT.test(w) ? null : w;
}
function itemSteps(head) {
  const out = new Map;
  for (const m of head.matchAll(VERSION)) {
    const start = m.index;
    const end = start + m[0].length;
    if (!ITEM_AFTER.test(head.slice(end)) && !ITEM_BEFORE.test(head.slice(0, start)))
      continue;
    const series = `${Number(m[1])}.${Number(m[2])}`;
    const patch = Number(m[3]);
    const had = out.get(series);
    if (had === undefined || patch < had.patch)
      out.set(series, { patch, product: productBefore(head, start) });
  }
  return out;
}
function releaseProducts(head, released) {
  const out = new Map;
  for (const m of head.matchAll(VERSION)) {
    const series = `${Number(m[1])}.${Number(m[2])}`;
    if (released.get(series) !== Number(m[3]) || out.has(series))
      continue;
    out.set(series, productBefore(head, m.index));
  }
  return out;
}
var PR = /(?<![\w&])#(\d{2,6})\b/g;
function nightClosedOf(meta) {
  const v = meta[THREAD_CLOSED_BY_META_KEY];
  if (typeof v !== "object" || v === null)
    return null;
  const r = v;
  if (r["by"] !== "night")
    return null;
  return {
    by: "night",
    day: typeof r["day"] === "number" ? r["day"] : 0,
    rule: typeof r["rule"] === "string" ? r["rule"] : NIGHT_CLOSE_RULE,
    shows: typeof r["shows"] === "string" ? r["shows"] : "",
    why: typeof r["why"] === "string" ? r["why"] : ""
  };
}
function saysMerged(text, n) {
  const after = new RegExp(String.raw`(?<![\w&])#${n}\b(?:\s*\([^)]{0,40}\))?(?:\s+[\w-]+){0,3}?\s+merged\b`, "i");
  const before = new RegExp(String.raw`\bmerged\s+(?:PR\s+|pull\s+)?#${n}\b`, "i");
  return after.test(text) || before.test(text);
}
function releasesOf(keys) {
  const out = new Map;
  for (const [series, patch] of keys.versions)
    if (keys.final.get(series) === true)
      out.set(series, patch);
  return out;
}
function openCloseSweep(store, input) {
  const skipped = {};
  const skip = (why) => {
    skipped[why] = (skipped[why] ?? 0) + 1;
  };
  if (!OPEN_CLOSE_TUNABLES.ON)
    return { on: false, examined: 0, closed: [], mayBeDone: [], skipped, skippedForLimit: 0 };
  const T = OPEN_CLOSE_TUNABLES;
  const slot = (scope) => T.SAME_FOLDER ? scope : "*";
  const evidence = new Map;
  for (const r of store.workEventRows()) {
    if (r.status !== null && r.status !== "done")
      continue;
    const head = headline(r);
    const released = releasesOf(subjectKeys(head, "done"));
    const ev = { row: r, head, at: r.createdAt, released, products: releaseProducts(head, released), done: r.status === "done" };
    const list = evidence.get(slot(r.scope)) ?? [];
    list.push(ev);
    evidence.set(slot(r.scope), list);
  }
  const laterThan = (e, item) => e.row.id !== item.id && (item.at !== null && item.at > 0 && e.at > 0 ? e.at > item.at : e.row.birthDay > item.day);
  const closed = [];
  const maybe = [];
  let examined = 0;
  let skippedForLimit = 0;
  for (const id of store.openThreadIds()) {
    const row = store.row(id);
    if (row === undefined || !openThread(store, id)) {
      skip("not-open");
      continue;
    }
    let meta;
    try {
      meta = store.readProse(id).meta;
    } catch {
      skip("not-open");
      continue;
    }
    if (meta[UNRESOLVED_META_KEY] !== true) {
      skip("not-open");
      continue;
    }
    examined += 1;
    const head = headline({ title: row.title ?? null, body: row.body });
    const settles = settlesWhenOf(meta);
    const scope = row.origin_scope ?? "";
    const pool = scope.length === 0 ? [] : evidence.get(slot(scope)) ?? [];
    const item = { at: row.created_at ?? null, day: row.birth_day, id };
    const later = pool.filter((e) => laterThan(e, item));
    const mayBe = () => {
      if (A_CHECK.test(head))
        return null;
      const words = [head, settles ?? ""].join(` 
 `);
      if (!CONDITIONAL.test(words)) {
        const named = subjectKeys(words, "any");
        let best2 = null;
        for (const [series, patch] of named.versions) {
          for (const e of later) {
            const theirs = e.released.get(series);
            if (theirs === undefined || theirs <= patch)
              continue;
            if (best2 === null || theirs - patch < best2.theirs - best2.patch)
              best2 = { e, series, patch, theirs };
          }
        }
        if (best2 !== null)
          return { id, why: `${best2.series}.${String(best2.theirs)} released since`, shows: best2.e.row.id, from: "night" };
      }
      for (const m of words.matchAll(PR)) {
        const n = m[1];
        const e = later.find((x) => saysMerged(x.head, n));
        if (e !== undefined)
          return { id, why: `#${n} merged since`, shows: e.row.id, from: "night" };
      }
      return null;
    };
    const notClosed = (why) => {
      skip(why);
      const m = mayBe();
      if (m !== null && maybe.length < T.MAY_BE_DONE_MAX)
        maybe.push(m);
    };
    if (row.protected === 1) {
      skip("held");
      continue;
    }
    if (row.status === "asked") {
      notClosed("asked");
      continue;
    }
    if (typeof meta[THREAD_REOPENED_BY_META_KEY] === "string") {
      notClosed("reopened");
      continue;
    }
    if (A_CHECK.test(head)) {
      skip("a-check");
      continue;
    }
    if (CONDITIONAL.test(head)) {
      notClosed("conditional");
      continue;
    }
    if (A_PROBLEM.test(head)) {
      notClosed("a-problem");
      continue;
    }
    const steps = itemSteps(head);
    if (steps.size === 0) {
      notClosed(subjectKeys(head, "any").versions.size === 0 ? "no-subject" : "not-a-release-step");
      continue;
    }
    let best = null;
    for (const e of later) {
      if (!e.done || e.released.size === 0)
        continue;
      for (const [series, step] of steps) {
        const theirs = e.released.get(series);
        if (theirs === undefined || theirs <= step.patch)
          continue;
        if ((e.products.get(series) ?? null) !== step.product)
          continue;
        const gap = theirs - step.patch;
        if (best === null || gap < best.gap || gap === best.gap && e.at < best.e.at)
          best = { e, key: `${series}.${String(step.patch)}\u2192${series}.${String(theirs)}`, gap };
      }
    }
    if (best === null) {
      notClosed("no-later-release");
      continue;
    }
    if (closed.length >= input.budget) {
      skippedForLimit += 1;
      continue;
    }
    const to = best.key.split("\u2192")[1] ?? "";
    const c = { id, shows: best.e.row.id, rule: NIGHT_CLOSE_RULE, key: best.key, why: `${to} released` };
    if (!input.apply) {
      closed.push(c);
      continue;
    }
    if (!writeClose(store, c, input.day)) {
      skip("refused");
      continue;
    }
    closed.push(c);
  }
  if (input.apply) {
    try {
      store.setMeta(MAY_BE_DONE_META, JSON.stringify({ day: input.day, items: maybe.map((m) => ({ id: m.id, why: m.why, ...m.shows === undefined ? {} : { shows: m.shows } })) }));
    } catch {}
  }
  return { on: true, examined, closed, mayBeDone: maybe, skipped, skippedForLimit };
}
function writeClose(store, c, day) {
  const by = { by: "night", day, rule: c.rule, shows: c.shows, why: c.why };
  try {
    store.revise(c.id, { meta: { [UNRESOLVED_META_KEY]: false, [THREAD_CLOSED_BY_META_KEY]: by }, reason: "thread-closed" });
  } catch {
    return false;
  }
  try {
    store.appendEvent({ name: NIGHT_CLOSE_EVENT, day, ref: c.id, payload: { id: c.id, shows: c.shows, rule: c.rule, key: c.key, reason: c.why, day } });
  } catch {}
  return true;
}
function reopenNightClosed(store, id, via) {
  let meta;
  try {
    meta = store.readProse(id).meta;
  } catch {
    return false;
  }
  const closedBy = nightClosedOf(meta);
  if (closedBy === null)
    return false;
  let undone = 0;
  if (!via.restoreFlag) {
    store.revise(id, { meta: { [THREAD_CLOSED_BY_META_KEY]: null, [THREAD_REOPENED_BY_META_KEY]: `night:${String(closedBy.day)}` }, reason: "thread-reopened" });
  }
  if (via.restoreFlag) {
    store.revise(id, { meta: { [UNRESOLVED_META_KEY]: true, [THREAD_REOPENED_BY_META_KEY]: `night:${String(closedBy.day)}`, [THREAD_CLOSED_BY_META_KEY]: null }, reason: "thread-reopened" });
    try {
      for (const p of store.contradictionsOf([id]).get(id) ?? []) {
        if (p.source !== INTERFERENCE_SOURCE || p.a !== id || p.state !== "settled")
          continue;
        if (undo(store, { pair: p.id, actor: "session", actorId: via.session ?? null, why: "a night-closed item reopened" }).ok)
          undone += 1;
      }
    } catch {}
  }
  try {
    store.appendEvent({
      name: NIGHT_REOPEN_EVENT,
      day: store.livedDay(),
      ref: id,
      payload: { id, by: via.by, closedOn: closedBy.day, rule: closedBy.rule, ...undone > 0 ? { fadeUndone: undone } : {}, ...via.session ? { session: via.session } : {}, ...via.successor ? { successor: via.successor } : {} }
    });
  } catch {}
  return true;
}
function mayBeDoneOf(store) {
  const out = new Map;
  const stillOpen = (id) => {
    try {
      return store.readProse(id).meta[UNRESOLVED_META_KEY] === true;
    } catch {
      return false;
    }
  };
  try {
    const raw = store.getMeta(MAY_BE_DONE_META);
    if (raw !== undefined) {
      const parsed = JSON.parse(raw);
      for (const x of Array.isArray(parsed.items) ? parsed.items : []) {
        if (typeof x !== "object" || x === null)
          continue;
        const r = x;
        if (typeof r["id"] !== "string" || typeof r["why"] !== "string")
          continue;
        if (typeof r["shows"] === "string" && store.deniedIds().includes(r["shows"])) {
          out.set(r["id"], { id: r["id"], why: "the night thought it looks done", from: "night" });
          continue;
        }
        out.set(r["id"], { id: r["id"], why: r["why"], ...typeof r["shows"] === "string" ? { shows: r["shows"] } : {}, from: "night" });
      }
    }
  } catch {}
  try {
    const day = store.livedDay();
    for (const r of store.reflections({ limit: 7 })) {
      const birth = typeof r.day === "number" ? r.day : day;
      if (day - birth > OPEN_CLOSE_TUNABLES.PROPOSED_DAYS)
        continue;
      let d = {};
      try {
        d = JSON.parse(r.detail ?? "{}");
      } catch {
        continue;
      }
      const ids = Array.isArray(d["closeProposed"]) ? d["closeProposed"].filter((x) => typeof x === "string") : [];
      for (const id of ids)
        if (!out.has(id))
          out.set(id, { id, why: "the night's reflection thought it looks done", from: "reflection" });
    }
  } catch {}
  for (const id of [...out.keys()])
    if (!stillOpen(id))
      out.delete(id);
  return out;
}
function reopenedFromNight(meta) {
  const v = meta[THREAD_REOPENED_BY_META_KEY];
  return typeof v === "string" && v.startsWith("night:");
}
function lastNightCloses(store, sinceDay) {
  try {
    const rows = store.eventLog({ name: NIGHT_CLOSE_EVENT, sinceDay, order: "desc", limit: 200 });
    if (rows.length === 0)
      return [];
    const newest = rows[0]?.day;
    const denied = new Set(store.deniedIds());
    return rows.filter((e) => e.day === newest).reverse().flatMap((e) => {
      try {
        const p = JSON.parse(e.payload ?? "{}");
        if (typeof p["id"] !== "string")
          return [];
        const by = nightClosedOf(store.readProse(p["id"]).meta);
        if (by === null || by.day !== e.day)
          return [];
        const shows = typeof p["shows"] === "string" ? p["shows"] : "";
        const gone = shows.length > 0 && denied.has(shows);
        return [{ id: p["id"], shows: gone ? "" : shows, rule: typeof p["rule"] === "string" ? p["rule"] : NIGHT_CLOSE_RULE, key: gone ? "" : typeof p["key"] === "string" ? p["key"] : "", why: gone ? "" : typeof p["reason"] === "string" ? p["reason"] : "" }];
      } catch {
        return [];
      }
    });
  } catch {
    return [];
  }
}

export { HEALTH_SAID_BY_OWNER, namesPerson, leaveLasts, saysEnded, saysTogetherAgain, unfair, heardFrom, saysWhose, sensitive, cardsWriting, setCardsWriting, OWNER_CARD_ID, PERSON_CARD_PREFIX, CARDS_SHOW_KEY, HELD_KEY, RELATIONS, BEST_PER_PERSON, NOTES_PER_PERSON, factWeight, strengthOf, weightOf, cardRecord, saveRecord, saysWho, writtenOrder, cardPeople, heldIds, outOfSight, setOut, isOut, Heard, topLine, bringBack, relationStands, wordsOf, NOT_SURNAMES, clearlyAbout, CardChecks, ownFact, Requests, cardTitle, ownerCoreId, readPersonCard, cardFactHidden, confidenceRow, aboutWhom, ownerWords, maybePerson, nameWords, entryKey, shownEntry, withSummaries, summarized, entryLine, entrySummary, chapterEntries, fitEpisodes, dayJournal, readerChapters, leanDate, leanChapterHead, leanEntry, NOTHING_CLOSED, isNightRow, memoryFolder, nightFolder, namesClosed, memoryClosedTo, originalsGone, reminderHeldBack, closedToNight, OPEN_CLOSE_TUNABLES, nightClosedOf, openCloseSweep, reopenNightClosed, mayBeDoneOf, reopenedFromNight, lastNightCloses };
