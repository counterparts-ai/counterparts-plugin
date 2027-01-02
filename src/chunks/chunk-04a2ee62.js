// @bun
var __require = import.meta.require;

// src/core/store/operational.ts
import { createHash } from "crypto";
import { existsSync as existsSync5, readFileSync, realpathSync as realpathSync3 } from "fs";
import { dirname as dirname4, join as join4 } from "path";
import { fileURLToPath } from "url";

// src/core/feelings-wheel.ts
var CORE_EMOTIONS = ["happy", "warm", "calm", "curious", "sad", "uneasy", "angry"];
var V10_CORES = ["happy", "sad", "fear", "anger", "surprise", "disgust"];
var OTHER_EMOTION = "other";
var CORE_NUMBERS = {
  happy: { valence: 0.7, intensity: 0.5 },
  warm: { valence: 0.7, intensity: 0.5 },
  calm: { valence: 0.5, intensity: 0.35 },
  curious: { valence: 0.3, intensity: 0.45 },
  sad: { valence: -0.6, intensity: 0.45 },
  uneasy: { valence: -0.5, intensity: 0.4 },
  angry: { valence: -0.7, intensity: 0.55 }
};
var TREE = {
  happy: [
    ["hopeful", ["encouraged", "optimistic", "open"]],
    ["eager", ["anticipating", "excited", "energetic"]],
    ["amused", ["playful", "delighted"]],
    ["joyful", ["glad", "ecstatic", "liberated"]],
    ["engaged", ["absorbed", "inspired"]],
    ["proud", ["confident", "accomplished", "courageous", "powerful", "important", "provocative"]]
  ],
  warm: [
    ["fond", ["affectionate", "loving"]],
    ["grateful", ["appreciated"]],
    ["trusted", ["entrusted", "respected", "validated"]],
    ["close", ["kinship", "belonging", "intimate", "accepted"]],
    ["moved", ["tender", "sensitive"]]
  ],
  calm: [
    ["steadied", ["settled", "grounded"]],
    ["relieved", ["reassured", "unburdened"]],
    ["content", ["completion", "fulfilled", "satisfied"]],
    ["peaceful", ["serene", "relaxed", "at ease"]]
  ],
  curious: [
    ["interested", ["intrigued", "inquisitive"]],
    ["recognized", ["that's me", "familiar"]],
    ["clarified", ["realized", "it clicked"]],
    ["amazed", ["awe", "wonder", "surprised", "astonished"]],
    ["confused", ["perplexed", "puzzled"]]
  ],
  sad: [
    ["wistful", ["bittersweet"]],
    ["rueful", ["sorry", "regretful"]],
    ["disappointed", ["bummed", "let down", "disillusioned", "bored", "apathetic", "indifferent"]],
    ["lonely", ["isolated", "abandoned", "ignored", "victimized", "rejected", "alienated"]],
    ["grieving", ["heartbroken", "despair", "empty", "depressed", "powerless"]],
    ["wounded", ["stung"]]
  ],
  uneasy: [
    ["caught out", ["sheepish", "caught", "exposed", "seen", "embarrassed", "humiliated", "ridiculed", "disrespected", "vulnerable"]],
    ["guilty", ["remorseful", "ashamed"]],
    ["unsettled", ["disoriented", "uncertain"]],
    ["insecure", ["inadequate", "inferior", "incompetent", "worthless", "insignificant", "submissive"]],
    ["wary", ["cautious", "suspicious", "avoidance", "hesitant"]],
    ["worried", ["anxious", "nervous", "overwhelmed"]],
    ["afraid", ["scared", "startled", "frightened", "terrified", "shocked", "dismayed"]]
  ],
  angry: [
    ["frustrated", ["annoyed", "irritated", "infuriated", "mad", "furious", "enraged", "aggressive", "provoked", "hostile", "threatened"]],
    ["hurt", ["betrayed", "resentful", "devastated", "jealous", "violated"]],
    ["critical", ["disapproval", "judgmental", "skeptical", "sarcastic", "distant", "withdrawn"]],
    ["disgusted", ["revolted", "contempt", "aversion", "repugnant", "revulsion", "loathing", "detestable", "awful", "hateful"]]
  ]
};
var NUMBERS = {
  excited: [null, 0.65],
  ecstatic: [0.9, 0.85],
  content: [null, 0.25],
  serene: [null, 0.25],
  confused: [-0.2, null],
  surprised: [0, 0.5],
  amazed: [null, 0.6],
  wistful: [-0.3, 0.35],
  bittersweet: [0, 0.4],
  rueful: [-0.4, 0.35],
  bored: [-0.3, 0.2],
  apathetic: [-0.3, 0.2],
  indifferent: [-0.2, 0.15],
  grieving: [-0.8, 0.7],
  guilty: [-0.6, 0.5],
  humiliated: [-0.7, 0.7],
  afraid: [null, 0.6],
  terrified: [-0.8, 0.9],
  overwhelmed: [null, 0.65],
  annoyed: [-0.5, 0.35],
  irritated: [-0.5, 0.35],
  furious: [-0.8, 0.85],
  enraged: [-0.8, 0.9],
  infuriated: [-0.8, 0.85]
};
var BLENDS = {
  recognized: "warm",
  tender: "sad",
  bittersweet: "happy",
  hurt: "sad",
  wounded: "angry"
};
var SELF_RELEVANT = new Set(["recognized"]);
var LABELS = { wounded: "hurt" };
function build() {
  const out = [];
  const seen = new Set;
  const add = (e) => {
    if (seen.has(e.key))
      throw new Error(`feelings wheel: "${e.key}" is placed twice`);
    seen.add(e.key);
    out.push(e);
  };
  const numbers = (word, from) => {
    const own = NUMBERS[word];
    return own === undefined ? from : { valence: own[0] ?? from.valence, intensity: own[1] ?? from.intensity };
  };
  for (const core of CORE_EMOTIONS) {
    const base = CORE_NUMBERS[core];
    add({ key: core, word: core, core, ring: "core", parent: null, ...base });
    for (const [middle, outer] of TREE[core]) {
      const group = numbers(middle, base);
      const blend = BLENDS[middle];
      const self = SELF_RELEVANT.has(middle);
      const marks = { ...blend === undefined ? {} : { alsoCore: blend }, ...self ? { selfRelevant: true } : {} };
      const label = LABELS[middle];
      add({ key: middle, word: middle, core, ring: "middle", parent: null, ...group, ...marks, ...label === undefined ? {} : { label } });
      for (const word of outer) {
        const own = BLENDS[word];
        add({
          key: word,
          word,
          core,
          ring: "outer",
          parent: middle,
          ...numbers(word, group),
          ...marks,
          ...own === undefined ? {} : { alsoCore: own }
        });
      }
    }
  }
  return out;
}
var FEELINGS_WHEEL = build();
var BY_KEY = new Map(FEELINGS_WHEEL.map((e) => [e.key, e]));
var ALIASES = {
  thankful: "grateful",
  touched: "moved",
  nostalgic: "wistful",
  inquiring: "curious",
  trust: "trusted",
  recognition: "recognized",
  realised: "realized",
  sceptical: "skeptical",
  disapproving: "disapproval",
  fear: "afraid",
  anger: "angry",
  surprise: "surprised",
  disgust: "disgusted"
};
function isCoreEmotion(value) {
  return typeof value === "string" && CORE_EMOTIONS.includes(value);
}
function wheelEntry(key) {
  return BY_KEY.get(key);
}
function lookupWord(word) {
  const raw = word.trim().toLowerCase();
  const direct = BY_KEY.get(raw);
  if (direct !== undefined)
    return { entry: direct };
  const dot = raw.indexOf(".");
  const prefix = raw.slice(0, Math.max(0, dot));
  if (dot > 0 && (V10_CORES.includes(prefix) || isCoreEmotion(prefix))) {
    const bare = BY_KEY.get(raw.slice(dot + 1));
    if (bare !== undefined)
      return { entry: bare };
  }
  const aliased = Object.hasOwn(ALIASES, raw) ? BY_KEY.get(ALIASES[raw]) : undefined;
  return aliased === undefined ? undefined : { entry: aliased, alias: word.trim() };
}
function coresOfFeeling(core, emotion) {
  const entry = BY_KEY.get(emotion);
  const out = isCoreEmotion(core) ? [core] : [];
  if (entry !== undefined) {
    if (!out.includes(entry.core))
      out.push(entry.core);
    if (entry.alsoCore !== undefined && !out.includes(entry.alsoCore))
      out.push(entry.alsoCore);
  }
  return out;
}
function entryOfFeeling(emotion, otherWord) {
  if (emotion !== OTHER_EMOTION)
    return lookupWord(emotion)?.entry;
  return otherWord === null || otherWord === undefined ? undefined : lookupWord(otherWord)?.entry;
}
function feelingNumbers(core, emotion, otherWord) {
  const entry = entryOfFeeling(emotion, otherWord);
  const stored = isCoreEmotion(core) ? CORE_NUMBERS[core] : undefined;
  if (entry !== undefined) {
    const sits = stored === undefined || entry.core === core || entry.alsoCore === core;
    return { valence: sits ? entry.valence : stored.valence, intensity: entry.intensity };
  }
  return stored ?? { valence: 0, intensity: CORE_NUMBERS.curious.intensity };
}
function isSelfRelevantFeeling(emotion, otherWord) {
  return entryOfFeeling(emotion, otherWord)?.selfRelevant === true;
}
function underCore(e, core) {
  return e.core === core || e.alsoCore === core;
}
function resolveEmotion(core, emotion) {
  const found = lookupWord(emotion);
  if (found !== undefined) {
    return { kind: "wheel", entry: found.entry, home: underCore(found.entry, core), ...found.alias === undefined ? {} : { alias: found.alias } };
  }
  const raw = emotion.trim().toLowerCase();
  return { kind: "other", word: emotion.trim(), closest: closestKeys(core, raw) };
}
function closestKeys(core, word, n = 3) {
  const w = word.trim().toLowerCase();
  if (w.length === 0)
    return [];
  const limit = w.length >= 6 ? 2 : 1;
  const fits = (e) => e.ring !== "core" && underCore(e, core);
  const best = new Map;
  const offer = (key, d) => {
    if (d > limit)
      return;
    const had = best.get(key);
    if (had === undefined || d < had)
      best.set(key, d);
  };
  for (const e of FEELINGS_WHEEL)
    if (fits(e))
      offer(e.key, editDistance(w, e.word));
  for (const [alias, key] of Object.entries(ALIASES)) {
    const e = BY_KEY.get(key);
    if (e !== undefined && fits(e))
      offer(key, editDistance(w, alias));
  }
  return [...best.entries()].sort((a, b) => a[1] - b[1] || (a[0] < b[0] ? -1 : 1)).slice(0, n).map(([key]) => key);
}
var GUILT = new Set(["guilty", ...TREE.uneasy.find(([m]) => m === "guilty")?.[1] ?? []]);
var V10_FALLBACK = {
  happy: "happy",
  sad: "sad",
  fear: "uneasy",
  anger: "angry",
  surprise: "curious",
  disgust: "angry"
};
function remapV10Feeling(core, emotion, otherWord) {
  const entry = entryOfFeeling(emotion, otherWord);
  const key = emotion === OTHER_EMOTION || entry === undefined ? emotion : entry.key;
  if (!V10_CORES.includes(core))
    return { core, emotion: key };
  const old = core;
  const byWord = () => {
    if (entry === undefined)
      return null;
    if (isCoreEmotion(old) && underCore(entry, old))
      return old;
    return entry.core;
  };
  let now;
  if (old === "happy" || old === "surprise")
    now = byWord() ?? V10_FALLBACK[old];
  else if (old === "sad")
    now = entry !== undefined && GUILT.has(entry.key) ? "uneasy" : "sad";
  else
    now = V10_FALLBACK[old];
  return { core: now, emotion: key };
}
function editDistance(a, b) {
  const prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1;i <= a.length; i++) {
    let diag = prev[0];
    prev[0] = i;
    for (let j = 1;j <= b.length; j++) {
      const up = prev[j];
      prev[j] = Math.min(up + 1, prev[j - 1] + 1, diag + (a[i - 1] === b[j - 1] ? 0 : 1));
      diag = up;
    }
  }
  return prev[b.length];
}
var THESAURUS_WORDS = {
  happy: [
    "cheerful",
    "cheery",
    "pleased",
    "chuffed",
    "elated",
    "thrilled",
    "overjoyed",
    "jubilant",
    "euphoric",
    "giddy",
    "gleeful",
    "jolly",
    "merry",
    "upbeat",
    "buoyant",
    "sunny",
    "blissful",
    "bliss",
    "stoked",
    "pumped",
    "psyched",
    "hyped",
    "keen",
    "enthusiastic",
    "enthused",
    "motivated",
    "energized",
    "energised",
    "invigorated",
    "exhilarated",
    "exuberant",
    "triumphant",
    "victorious",
    "joy",
    "happiness",
    "delight",
    "glee",
    "elation",
    "excitement",
    "anticipation",
    "hope",
    "optimism",
    "pride",
    "lighthearted",
    "light-hearted",
    "silly",
    "goofy",
    "tickled",
    "entertained",
    "fun",
    "good",
    "great",
    "wonderful",
    "fantastic",
    "awesome",
    "lucky",
    "fortunate",
    "productive",
    "capable",
    "competent",
    "empowered",
    "determined",
    "immersed",
    "in the zone",
    "in flow",
    "flow",
    "focused",
    "accomplishment",
    "achievement",
    "successful",
    "chipper",
    "bubbly",
    "high-spirited",
    "jazzed",
    "eager to start",
    "satisfied with myself",
    "proud of myself",
    "pleased with myself",
    "uplifted",
    "hopefulness",
    "elevated",
    "bright",
    "zestful",
    "joyous",
    "heartened",
    "cheered",
    "overjoyous",
    "anticipatory",
    "expectant",
    "looking forward",
    "festive"
  ],
  warm: [
    "caring",
    "compassionate",
    "empathetic",
    "empathic",
    "sympathetic",
    "kind",
    "friendly",
    "affection",
    "love",
    "loved",
    "adoring",
    "devoted",
    "cherished",
    "connected",
    "bonded",
    "attached",
    "warmhearted",
    "warm-hearted",
    "protective",
    "supportive",
    "supported",
    "cared for",
    "understood",
    "heard",
    "appreciative",
    "gratitude",
    "thanks",
    "indebted",
    "admiring",
    "admiration",
    "respectful",
    "trusting",
    "welcome",
    "welcomed",
    "included",
    "embraced",
    "companionship",
    "camaraderie",
    "solidarity",
    "friendship",
    "fondness",
    "tenderness",
    "warmth",
    "closeness",
    "intimacy",
    "heartwarmed",
    "heart-warmed",
    "honored",
    "honoured",
    "valued",
    "acknowledged",
    "believed in",
    "nurturing",
    "generous",
    "forgiving",
    "loyal",
    "smitten",
    "infatuated",
    "romantic",
    "sentimental",
    "empathy",
    "compassion",
    "sympathy",
    "blessed",
    "cozy",
    "cosy",
    "affectionately",
    "doting",
    "tenderhearted",
    "softhearted",
    "partnership",
    "teamwork",
    "rapport",
    "allied",
    "reunited",
    "befriended"
  ],
  calm: [
    "tranquil",
    "placid",
    "quiet",
    "still",
    "composed",
    "collected",
    "centered",
    "centred",
    "balanced",
    "steady",
    "stable",
    "secure",
    "safe",
    "comfortable",
    "comfy",
    "easy",
    "easygoing",
    "mellow",
    "chill",
    "chilled",
    "laid-back",
    "laid back",
    "unhurried",
    "patient",
    "rested",
    "refreshed",
    "restored",
    "renewed",
    "soothed",
    "comforted",
    "eased",
    "released",
    "lighter",
    "unworried",
    "untroubled",
    "carefree",
    "resolved",
    "closure",
    "gratified",
    "contentment",
    "peace",
    "at peace",
    "serenity",
    "relief",
    "assured",
    "certain",
    "sure",
    "clear-headed",
    "present",
    "mindful",
    "anchored",
    "calmer",
    "calmness",
    "equanimity",
    "poised",
    "level-headed",
    "unbothered",
    "unflustered",
    "zen",
    "restful",
    "quieted",
    "stilled",
    "breathing easier",
    "done and dusted",
    "wrapped up",
    "sorted",
    "satisfaction"
  ],
  curious: [
    "fascinated",
    "captivated",
    "wondering",
    "pondering",
    "thoughtful",
    "reflective",
    "contemplative",
    "introspective",
    "bewildered",
    "baffled",
    "mystified",
    "stumped",
    "questioning",
    "investigative",
    "exploratory",
    "explorative",
    "attentive",
    "alert",
    "observant",
    "aha",
    "enlightened",
    "insightful",
    "illuminated",
    "clarity",
    "self-aware",
    "realization",
    "realisation",
    "epiphany",
    "eureka",
    "dumbfounded",
    "flabbergasted",
    "awed",
    "awestruck",
    "in awe",
    "wonderstruck",
    "marveling",
    "marvelling",
    "impressed",
    "deja vu",
    "d\xE9j\xE0 vu",
    "curiosity",
    "interest",
    "intrigue",
    "wonderment",
    "speculative",
    "analytical",
    "puzzlement",
    "confusion",
    "perplexity",
    "mystery",
    "spellbound",
    "enthralled",
    "riveted",
    "gripped",
    "nosy",
    "nosey",
    "probing",
    "inquiring mind",
    "seeking"
  ],
  sad: [
    "suicidal",
    "abused",
    "terrible",
    "horrible",
    "hurting",
    "unhappy",
    "sorrowful",
    "sorrow",
    "sadness",
    "down",
    "blue",
    "low",
    "glum",
    "gloomy",
    "melancholy",
    "melancholic",
    "mournful",
    "morose",
    "downcast",
    "downhearted",
    "dejected",
    "despondent",
    "crestfallen",
    "dispirited",
    "discouraged",
    "disheartened",
    "demoralized",
    "demoralised",
    "deflated",
    "defeated",
    "hopeless",
    "miserable",
    "wretched",
    "forlorn",
    "desolate",
    "heartsick",
    "heavy-hearted",
    "heavy",
    "tearful",
    "weepy",
    "crying",
    "mourning",
    "bereaved",
    "grief",
    "homesick",
    "longing",
    "yearning",
    "pining",
    "missing",
    "nostalgia",
    "regret",
    "apologetic",
    "left out",
    "excluded",
    "unwanted",
    "unloved",
    "neglected",
    "forgotten",
    "overlooked",
    "alone",
    "lonesome",
    "disconnected",
    "letdown",
    "underwhelmed",
    "flat",
    "meh",
    "numb",
    "hollow",
    "blah",
    "unmotivated",
    "uninspired",
    "resigned",
    "aching",
    "broken",
    "crushed",
    "gutted",
    "shattered",
    "loneliness",
    "disappointment",
    "heartache",
    "sorry for myself",
    "down in the dumps",
    "bummed out",
    "sombre",
    "somber",
    "grim",
    "dismal",
    "low-spirited"
  ],
  uneasy: [
    "traumatized",
    "traumatised",
    "triggered",
    "unsafe",
    "tense",
    "stressed",
    "stressed out",
    "on edge",
    "edgy",
    "jittery",
    "jumpy",
    "restless",
    "uncomfortable",
    "awkward",
    "self-conscious",
    "shame",
    "embarrassment",
    "mortified",
    "flustered",
    "rattled",
    "shaken",
    "shaky",
    "unnerved",
    "spooked",
    "alarmed",
    "panicked",
    "panicky",
    "panic",
    "dread",
    "dreading",
    "apprehensive",
    "fearful",
    "timid",
    "shy",
    "intimidated",
    "helpless",
    "out of my depth",
    "swamped",
    "overloaded",
    "pressured",
    "under pressure",
    "troubled",
    "disturbed",
    "distressed",
    "concerned",
    "preoccupied",
    "doubtful",
    "unsure",
    "torn",
    "conflicted",
    "ambivalent",
    "adrift",
    "off-balance",
    "off balance",
    "unsteady",
    "impostor",
    "imposter",
    "like a fraud",
    "out of place",
    "defensive",
    "guilt",
    "culpable",
    "contrite",
    "chastened",
    "corrected",
    "caught off guard",
    "blindsided",
    "reluctant",
    "distrustful",
    "mistrustful",
    "paranoid",
    "creeped out",
    "horrified",
    "petrified",
    "unprepared",
    "uneasiness",
    "unease",
    "anxiety",
    "worry",
    "nervousness",
    "stress",
    "tension",
    "concern",
    "antsy",
    "strained",
    "fretful",
    "fretting",
    "frazzled",
    "harried",
    "hassled",
    "insecurity",
    "self-doubt",
    "doubt",
    "dread-filled",
    "queasy",
    "squeamish",
    "wobbly",
    "skittish",
    "anxiousness",
    "on tenterhooks",
    "stressful",
    "unnerving",
    "nerve-wracking",
    "hurried",
    "rushed",
    "pressed for time",
    "time-pressed",
    "frantic",
    "jitters",
    "obligated"
  ],
  angry: [
    "harassed",
    "irked",
    "peeved",
    "miffed",
    "cross",
    "vexed",
    "exasperated",
    "aggravated",
    "fed up",
    "sick of it",
    "indignant",
    "outraged",
    "livid",
    "fuming",
    "seething",
    "incensed",
    "irate",
    "wrathful",
    "bitter",
    "spiteful",
    "vindictive",
    "frustration",
    "annoyance",
    "irritation",
    "rage",
    "fury",
    "resentment",
    "grumpy",
    "cranky",
    "crabby",
    "grouchy",
    "irritable",
    "testy",
    "touchy",
    "prickly",
    "impatient",
    "offended",
    "insulted",
    "slighted",
    "affronted",
    "patronized",
    "patronised",
    "cheated",
    "wronged",
    "envious",
    "envy",
    "grossed out",
    "repulsed",
    "sickened",
    "nauseated",
    "appalled",
    "scornful",
    "disdainful",
    "contemptuous",
    "rebellious",
    "defiant",
    "hate",
    "dislike",
    "displeased",
    "pissed",
    "pissed off",
    "ticked off",
    "teed off",
    "hacked off",
    "riled",
    "riled up",
    "worked up",
    "heated",
    "hot-headed",
    "bristling",
    "annoyed as hell",
    "up in arms",
    "steamed",
    "huffy",
    "galled",
    "bugged",
    "needled",
    "provocation",
    "hostility",
    "outrage",
    "indignation",
    "disgruntled",
    "sour"
  ]
};
function buildThesaurus() {
  const wheel = new Set(FEELINGS_WHEEL.map((e) => e.key));
  const out = new Map;
  for (const core of CORE_EMOTIONS) {
    for (const raw of THESAURUS_WORDS[core]) {
      const word = raw.trim().toLowerCase();
      if (wheel.has(word))
        throw new Error(`feelings thesaurus: "${word}" is on the wheel already`);
      if (Object.hasOwn(ALIASES, word))
        throw new Error(`feelings thesaurus: "${word}" is a wheel alias already`);
      const had = out.get(word);
      if (had !== undefined)
        throw new Error(`feelings thesaurus: "${word}" is under ${had} and ${core}`);
      out.set(word, core);
    }
  }
  return out;
}
var FEELINGS_THESAURUS = buildThesaurus();

// src/core/physics/clock.ts
var BOUNDARY_HOUR_DEFAULT = 4;

// src/core/physics/index.ts
var TUNABLES = {
  REP_PER_USE: 0.12,
  REP_SCALE_USES: 3,
  REP_CAP: 0.5,
  CONS_BONUS: 0.2,
  THETA_SEM: 0.5,
  RETURN_SPACING_DAYS: 7,
  RETURN_GAIN: 1,
  DREAM_RETURN_WEIGHT: 0.5,
  REFLECTION_RETURN_WEIGHT: 1,
  ENGAGED_RETURN_WEIGHT: 0.5,
  ENGAGED_RECURRENCE_WEIGHT: 0.5,
  SHOWN_RECURRENCE_WEIGHT: 0.1,
  ONTOPIC_RECURRENCE_WEIGHT: 0.25,
  AWAKE_RETURN_MIN_WEIGHT: 0.75,
  REFLECTION_SPACING_DAYS: 7,
  DREAMED_CLAIM_CEILING: 0.3,
  FOLD_CLAIM_CEILING: 0.6,
  CORE_FAST_FEELING: 0.6,
  CORE_FAST_ABOVE_DEFAULT: 0.1,
  CORE_FAST_RELATIVE_FLOOR: 0.5,
  CORE_FAST_ACCEPTS_REFLECTED_FEELING: true,
  CORE_FAST_GAP_DAYS: 2,
  CORE_SLOW_DAYS: 4,
  CORE_SLOW_SESSIONS: 3,
  CORE_SLOW_SPAN_DAYS: 7,
  CORE_SLOW_WINDOW_DAYS: 30,
  CORE_DOOR_SUPPORT: "off",
  CORE_SUPPORT_GAP_DAYS: 2,
  CORE_SUPPORT_LINE: 0.1005,
  SWEEP_CLAIM_CEILING: 0.6,
  AUTHORED_DEFAULT_CLAIM: 0.25,
  DEFAULT_CLAIM_WORK_EVENT: 0.2,
  DEFAULT_CLAIM_WORLD: 0.35,
  DEFAULT_CLAIM_PERSONAL: 0.4,
  S0: 0.4,
  STABILITY_GAIN: 8,
  EMO_Q: 0.5,
  BETA: 0.5,
  BOUNDARY_HOUR: BOUNDARY_HOUR_DEFAULT,
  DECAY_SHAPE: "power-law",
  POWER_LAW_PSI: 1,
  REACH: 0.15,
  HOLD_GRACE_DAYS: 7,
  HOLD_LEAD_DAYS: 3,
  K_NEAREST: 8,
  EMO_LIFT: 0.15,
  FELT_HEIGHT_CAP: 0.49,
  S_FEELING: 20,
  S_FEELING_NEGATIVE: 14,
  S_FEELING_POSITIVE: 28,
  W_REFERENCED: 1,
  W_ENGAGED: 1,
  W_SURFACED: 0.25,
  W_FOOTNOTED: 0,
  W_SHOWN: 0.1,
  W_ONTOPIC: 0.25,
  W_USEFUL: 0.75,
  S_PRESSURE: 60,
  F_DAY_CAP_SLOW: 0.35,
  SLOW_KIND_IOTA: 0.8,
  H_SUPERSEDED_DAYS: 90,
  BELIEF_BIRTH_CEILING: 0.3,
  SUPPORT_TESTIMONY: 1,
  SUPPORT_CHOICE: 1,
  SUPPORT_USE: 0.5,
  SUPPORT_FOUND: 0.7,
  SUPPORT_FOUND_ECHOED: 1,
  SUPPORT_RETURN: 1,
  SUPPORT_LINK: 0.25,
  SUPPORT_LINK_MAX: 0.5,
  SUPPORT_LINK_FLOOR: 0.35,
  SUPPORT_SAME_DAY: 0.5,
  SUPPORT_SAME_SESSION: 0.25,
  SUPPORT_SAME_FOLDER: 0.75,
  SUPPORT_FEELING: 0.5,
  BELIEF_SUPPORT_CAP: 0.9,
  BELIEF_SUPPORT_SCALE: 4,
  BELIEF_RESIST_FLOOR: 0.1,
  BELIEF_RESIST_CAP: 1,
  BELIEF_RESIST_SCALE: 3,
  BELIEF_RESIST_DAYS: 14,
  BELIEF_CONTESTED_FADE: 0.5,
  TAU_DUP: 0.95,
  PHI_PRUNE: 0.02,
  D_FLOOR_DAYS: 14,
  SYMMETRY_MAX_UP_DOWN_RATIO: 4,
  SYMMETRY_MIN_SAMPLE: 20,
  OWN_WRITE_GATE: true,
  CUE_LEARNING: true,
  CHANGED_FADE: 0.5,
  KINDS: {
    self: { wSal: 1, wRep: 0, kappa: 0.7, iota: 0.9 },
    person: { wSal: 1, wRep: 0, kappa: 0.75, iota: 0.8 },
    entity: { wSal: 1, wRep: 1, kappa: 0.85, iota: 0.5 },
    skill: { wSal: 1, wRep: 1, kappa: 0.5, iota: 0.25 },
    place: { wSal: 1, wRep: 1, kappa: 0.85, iota: 0.25 },
    fact: { wSal: 1, wRep: 1, kappa: 1, iota: 0.2 }
  }
};
function coreDoorMode(v = TUNABLES.CORE_DOOR_SUPPORT) {
  if (v === true || v === "on" || v === "true")
    return "on";
  if (v === "shadow")
    return "shadow";
  return "off";
}
function kindPhysics(kind) {
  return TUNABLES.KINDS[kind];
}
function clamp01(x) {
  return x < 0 ? 0 : x > 1 ? 1 : x;
}
function reinforcedDays(m) {
  return m.reinforcedDays ?? 0;
}
function cosine(a, b) {
  if (a.length !== b.length) {
    throw new Error(`cosine: dimension mismatch ${a.length} vs ${b.length}`);
  }
  let dot = 0;
  let na = 0;
  let nb = 0;
  for (let i = 0;i < a.length; i++) {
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
function novelty(v, context) {
  if (context.length === 0)
    return null;
  let best = -1;
  for (const e of context)
    best = Math.max(best, cosine(v, e));
  return clamp01(1 - best);
}
function isBlindEncoding(s) {
  return s.novelty === null;
}
function sal(s) {
  const dims = [s.relevance, s.predictive];
  if (s.novelty !== null)
    dims.unshift(s.novelty);
  let sum = 0;
  for (const x of dims)
    sum += clamp01(x);
  const mean = sum / dims.length;
  return clamp01(Math.max(mean, s.claimed ?? 0));
}
function curveSal(m) {
  const era = m.eraClaim;
  if (typeof era !== "number" || !Number.isFinite(era))
    return sal(m.salience);
  if (era < (m.salience.claimed ?? 0) && m.eraExempt !== true)
    return clamp01(era);
  return sal({ ...m.salience, claimed: era });
}
function computedSal(s) {
  return sal({ ...s, claimed: null });
}
function defaultClaimFor(input) {
  const about = input.about ?? null;
  if (about === "owner" || about === "us" || about === "me" || input.saidBy === "owner" || input.kind === "self" || input.kind === "person") {
    return { claim: TUNABLES.DEFAULT_CLAIM_PERSONAL, class: "personal" };
  }
  if (about === "world")
    return { claim: TUNABLES.DEFAULT_CLAIM_WORLD, class: "world" };
  if (about === "work") {
    return input.status === "done" ? { claim: TUNABLES.DEFAULT_CLAIM_WORK_EVENT, class: "work-event" } : { claim: TUNABLES.AUTHORED_DEFAULT_CLAIM, class: "work" };
  }
  return { claim: TUNABLES.AUTHORED_DEFAULT_CLAIM, class: "unmarked" };
}
function clampSalienceAtSeam(dims, claimedSal, ceiling = 1, defaultClaim = null) {
  const raw = claimedSal === null ? null : clamp01(claimedSal);
  const capped = raw !== null && raw > ceiling;
  const defaulted = raw === null && defaultClaim !== null;
  const claimed = raw === null ? defaultClaim === null ? null : clamp01(defaultClaim) : Math.min(raw, ceiling);
  const salience = { ...dims, claimed };
  const computed = computedSal(salience);
  const lifted = !defaulted && claimed !== null && claimed > computed;
  return {
    salience,
    lifted,
    blind: isBlindEncoding(salience),
    capped,
    defaulted,
    rawClaim: capped ? raw : null,
    event: lifted || capped ? {
      event: "salience.lifted",
      computed,
      claimed: raw,
      applied: sal(salience),
      ceiling,
      capped
    } : null,
    defaultEvent: defaulted ? {
      event: "salience.defaulted",
      computed,
      floor: claimed,
      applied: sal(salience)
    } : null
  };
}
function rep(m) {
  if (!(m.uses > 0))
    return 0;
  return TUNABLES.REP_CAP * (1 - Math.exp(-m.uses / TUNABLES.REP_SCALE_USES));
}
function cons(m) {
  return m.consolidated ? TUNABLES.CONS_BONUS : 0;
}
function base(m) {
  const k = kindPhysics(m.kind);
  if (m.belief === true)
    return Math.max(k.wSal * salArm(m), supportArm(m)) + cons(m);
  return Math.max(k.wSal * salArm(m), k.wRep * rep(m)) + cons(m);
}
function supportArm(m) {
  const support = m.support ?? 0;
  if (m.belief !== true || !(support > 0))
    return 0;
  return TUNABLES.BELIEF_SUPPORT_CAP * (1 - Math.exp(-support / TUNABLES.BELIEF_SUPPORT_SCALE));
}
function beliefResistance(m) {
  const spread = Math.min(1, Math.log(1 + Math.max(0, m.supportDays ?? 0)) / Math.log(1 + TUNABLES.BELIEF_RESIST_DAYS));
  const backed = 1 - Math.exp(-Math.max(0, m.support ?? 0) / TUNABLES.BELIEF_RESIST_SCALE);
  return TUNABLES.BELIEF_RESIST_FLOOR + (TUNABLES.BELIEF_RESIST_CAP - TUNABLES.BELIEF_RESIST_FLOOR) * backed * spread;
}
function emotionalIntensity(m) {
  const peak = m.feelingPeak;
  const felt = typeof peak === "number" && Number.isFinite(peak) ? clamp01(peak) : null;
  if (m.feelingLater === true && felt !== null)
    return felt;
  return Math.max(clamp01(m.salience.emotional), felt ?? 0);
}
function salArm(m) {
  const own = curveSal(m);
  const lifted = clamp01(own + TUNABLES.EMO_LIFT * emotionalIntensity(m));
  return own >= TUNABLES.THETA_SEM ? lifted : Math.min(lifted, Math.max(own, TUNABLES.FELT_HEIGHT_CAP));
}
function softenedFeeling(strength, ageDays, valence) {
  const age = Number.isFinite(ageDays) ? Math.max(0, ageDays) : 0;
  return clamp01(strength) * Math.exp(-age / feelingSofteningDays(valence));
}
function feelingSofteningDays(valence) {
  const v = typeof valence === "number" && Number.isFinite(valence) ? Math.max(-1, Math.min(1, valence)) : 0;
  const end = v < 0 ? TUNABLES.S_FEELING_NEGATIVE : TUNABLES.S_FEELING_POSITIVE;
  return TUNABLES.S_FEELING + Math.abs(v) * (end - TUNABLES.S_FEELING);
}
function steepnessInput(m) {
  return clamp01(curveSal(m) + TUNABLES.EMO_Q * emotionalIntensity(m));
}
function stability(m) {
  const kappa = kindPhysics(m.kind).kappa;
  if (m.promotedIdentity === true || !(kappa > 0))
    return Number.POSITIVE_INFINITY;
  const q = m.belief === true ? Math.max(steepnessInput(m), supportArm(m)) : steepnessInput(m);
  return TUNABLES.S0 * Math.exp(TUNABLES.STABILITY_GAIN * q) * (1 + TUNABLES.BETA * Math.log(1 + Math.max(0, m.uses))) * returnFactor(m.returns ?? 0) / kappa;
}
function returnFactor(returns) {
  const r = Number.isFinite(returns) ? Math.max(0, returns) : 0;
  return 1 + TUNABLES.RETURN_GAIN * Math.log(1 + r);
}
function decayCurve(elapsedDays, s, shape = TUNABLES.DECAY_SHAPE) {
  const dt = Math.max(0, elapsedDays);
  if (s === Number.POSITIVE_INFINITY)
    return 1;
  switch (shape) {
    case "flat":
      return Math.max(0, 1 - dt / s);
    case "power-law":
      return Math.pow(1 + dt / s, -TUNABLES.POWER_LAW_PSI);
    case "exponential":
    default:
      return Math.exp(-dt / s);
  }
}
function decayAnchor(m) {
  return Math.max(m.lastUsedDay, m.lastReturnDay ?? Number.NEGATIVE_INFINITY, m.lastDreamDay ?? Number.NEGATIVE_INFINITY);
}
function elapsed(m, d) {
  return m.hold?.state === "pending" ? 0 : Math.max(0, d - decayAnchor(m));
}
function decay(m, d, shape = TUNABLES.DECAY_SHAPE) {
  if (m.promotedIdentity)
    return 1;
  return decayCurve(elapsed(m, d), stability(m), shape);
}
function height(m) {
  return clamp01(base(m) * fadeOf(m));
}
function strength(m, d, shape = TUNABLES.DECAY_SHAPE) {
  return clamp01(base(m) * decay(m, d, shape) * fadeOf(m));
}
function belowReach(m, d, shape = TUNABLES.DECAY_SHAPE) {
  if (m.promotedIdentity)
    return false;
  return strength(m, d, shape) < TUNABLES.REACH;
}
function daysUntilBelow(m, theta, shape = TUNABLES.DECAY_SHAPE) {
  if (m.promotedIdentity)
    return null;
  const h = height(m);
  if (h < theta)
    return 0;
  if (m.hold?.state === "pending")
    return null;
  const S = stability(m);
  if (S === Number.POSITIVE_INFINITY)
    return null;
  if (shape === "power-law" && TUNABLES.POWER_LAW_PSI === 1) {
    return Math.floor(S * (h / theta - 1)) + 1;
  }
  for (let t = 1;t <= 1e5; t++)
    if (h * decayCurve(t, S, shape) < theta)
      return t;
  return null;
}
function floorDay(m, shape = TUNABLES.DECAY_SHAPE) {
  const t = daysUntilBelow(m, TUNABLES.PHI_PRUNE, shape);
  return t === null ? null : decayAnchor(m) + t;
}
var NEVER_CHANGES = 1e9;
function nextChangeDay(m, d, shape = TUNABLES.DECAY_SHAPE) {
  if (m.promotedIdentity)
    return NEVER_CHANGES;
  if ((m.hold ?? null) !== null)
    return d + 1;
  const anchor = decayAnchor(m);
  const now = strength(m, d, shape);
  const candidates = [];
  for (const theta of [TUNABLES.THETA_SEM, TUNABLES.REACH]) {
    if (now < theta)
      continue;
    const t = daysUntilBelow(m, theta, shape);
    if (t !== null)
      candidates.push(anchor + t);
  }
  const floor = daysUntilBelow(m, TUNABLES.PHI_PRUNE, shape);
  if (floor !== null)
    candidates.push(anchor + floor + TUNABLES.D_FLOOR_DAYS);
  const next = candidates.filter((x) => x > d).sort((a, b) => a - b)[0];
  return next === undefined ? NEVER_CHANGES : next;
}
function fadeOf(m) {
  const f = m.fade;
  return typeof f === "number" && Number.isFinite(f) && f > 0 && f < 1 ? f : 1;
}
function changedFade(m, d, factor = TUNABLES.CHANGED_FADE, shape = TUNABLES.DECAY_SHAPE) {
  if (m.promotedIdentity)
    return null;
  if (!Number.isFinite(factor) || factor <= 0 || factor >= 1)
    return null;
  const fade = fadeOf(m) * factor;
  return {
    fade,
    factor,
    before: strength(m, d, shape),
    after: strength({ ...m, fade }, d, shape)
  };
}
function unfade(fade, factor) {
  if (!Number.isFinite(factor) || factor <= 0)
    return fade;
  const next = fade / factor;
  return next >= 1 - 0.000000001 ? 1 : next;
}
function band(m, d, shape = TUNABLES.DECAY_SHAPE) {
  if (m.promotedIdentity)
    return "identity";
  return strength(m, d, shape) >= TUNABLES.THETA_SEM ? "semantic" : "episodic";
}
function rowRecurrence(m) {
  const days = m.returnDays ?? 0;
  return {
    days,
    fullDays: days,
    sessions: days,
    first: m.firstReturnDay ?? null,
    last: m.lastReturnDay ?? null,
    anchored: days > 0,
    lastEver: m.lastReturnDay ?? null
  };
}
function coreFeeling(m, acceptsReflected) {
  return acceptsReflected || m.feelingPeakLived === undefined ? emotionalIntensity(m) : emotionalIntensity({ ...m, feelingPeak: m.feelingPeakLived, feelingLater: false });
}
function coreDoorSupport(filings, opts = {}) {
  const credit = supportCredit(filings);
  const born = opts.bornDay;
  let lived = credit.livedOn.length;
  if (typeof born === "number" && lived > 0) {
    const days = new Set([born]);
    for (const d of credit.livedOn)
      days.add(d - born < TUNABLES.CORE_SUPPORT_GAP_DAYS ? born : d);
    lived = days.size;
  }
  const height2 = TUNABLES.BELIEF_SUPPORT_CAP * (1 - Math.exp(-credit.uses / TUNABLES.BELIEF_SUPPORT_SCALE));
  const daysFactor = lived <= 0 ? 0 : Math.min(1, Math.log(1 + lived) / Math.log(1 + TUNABLES.BELIEF_RESIST_DAYS));
  return {
    support: credit.uses,
    days: lived,
    height: height2,
    daysFactor,
    level: height2 * daysFactor,
    filings: filings.map((f, i) => ({ memoryId: f.memoryId, route: f.route, day: f.day, session: f.session, weight: credit.weights[i] ?? 0 })),
    earlier: opts.earlier === true
  };
}
var NO_CORE_DOOR_SUPPORT = { support: 0, days: 0, height: 0, daysFactor: 0, level: 0, filings: [], earlier: false };
function promotionEligibility(m, ctx, supportDoor = coreDoorMode() === "on") {
  const accepts = ctx.acceptsReflectedFeeling ?? TUNABLES.CORE_FAST_ACCEPTS_REFLECTED_FEELING;
  const intensity = coreFeeling(m, accepts);
  const days = m.returnDays ?? 0;
  const last = m.lastReturnDay ?? null;
  const gap = last === null ? null : last - m.birthDay;
  const fastLast = !accepts && ctx.organicReturnDay !== undefined ? ctx.organicReturnDay : last;
  const fastGap = fastLast === null ? null : fastLast - m.birthDay;
  const felt = intensity >= TUNABLES.CORE_FAST_FEELING || ctx.stronglyFelt === true;
  const fastMet = felt && fastGap !== null && fastGap >= TUNABLES.CORE_FAST_GAP_DAYS;
  const now = ctx.day === undefined ? null : strength(m, ctx.day);
  const rec = ctx.recurrence ?? rowRecurrence(m);
  const span = rec.first === null || rec.last === null ? 0 : rec.last - rec.first;
  const slowMet = rec.days >= TUNABLES.CORE_SLOW_DAYS - 0.000000001 && rec.fullDays >= 1 && rec.sessions >= TUNABLES.CORE_SLOW_SESSIONS && span >= TUNABLES.CORE_SLOW_SPAN_DAYS && rec.anchored && rec.earlier !== true && (now === null || now >= TUNABLES.REACH);
  const door = supportDoor;
  const sup = ctx.support ?? NO_CORE_DOOR_SUPPORT;
  const supportMet = door && sup.level >= TUNABLES.CORE_SUPPORT_LINE - 0.000000001 && !sup.earlier && (now === null || now >= TUNABLES.REACH);
  const opened = door ? supportMet : fastMet;
  const blockedBy = [];
  if (m.promotedIdentity)
    blockedBy.push("already-identity");
  if (!ctx.aboutMe && !(ctx.selfRelevantFeeling === true && opened))
    blockedBy.push("not-about-me");
  if (ctx.demoted === true)
    blockedBy.push("demoted-by-owner");
  if (door ? !supportMet : !fastMet && !slowMet)
    blockedBy.push("no-lane-yet");
  return {
    eligible: blockedBy.length === 0,
    reason: blockedBy[0] ?? "eligible",
    blockedBy,
    lane: door ? supportMet ? "support" : null : fastMet ? "fast" : slowMet ? "slow" : null,
    fast: {
      met: fastMet,
      intensity,
      needIntensity: TUNABLES.CORE_FAST_FEELING,
      gap: fastGap,
      needGap: TUNABLES.CORE_FAST_GAP_DAYS
    },
    slow: {
      met: slowMet,
      days: rec.days,
      needDays: TUNABLES.CORE_SLOW_DAYS,
      sessions: rec.sessions,
      needSessions: TUNABLES.CORE_SLOW_SESSIONS,
      span,
      needSpan: TUNABLES.CORE_SLOW_SPAN_DAYS,
      anchored: rec.anchored,
      strength: now,
      needStrength: TUNABLES.REACH
    },
    ...door ? {
      support: {
        met: supportMet,
        level: sup.level,
        needLevel: TUNABLES.CORE_SUPPORT_LINE,
        support: sup.support,
        days: sup.days,
        filings: sup.filings.length,
        strength: now,
        needStrength: TUNABLES.REACH,
        earlier: sup.earlier,
        needGap: TUNABLES.CORE_SUPPORT_GAP_DAYS
      }
    } : {},
    base: base(m),
    returnDays: days
  };
}
function consolidationEligibility(m, d, opts = {}, shape = TUNABLES.DECAY_SHAPE) {
  const b = band(m, d, shape);
  const blockedBy = [];
  if (m.legacy !== true)
    blockedBy.push("not-legacy");
  if (opts.archived === true)
    blockedBy.push("archived");
  if (m.consolidated)
    blockedBy.push("already-consolidated");
  if (d <= m.birthDay)
    blockedBy.push("born-today");
  if (b !== "semantic" && !m.promotedIdentity)
    blockedBy.push("below-semantic-floor");
  return {
    eligible: blockedBy.length === 0,
    reason: blockedBy[0] ?? "eligible",
    blockedBy,
    band: b,
    birthDay: m.birthDay
  };
}
function promote(m, d, ctx) {
  const verdict = promotionEligibility(m, { ...ctx, day: d });
  if (!verdict.eligible || verdict.lane === null)
    return { promoted: false, verdict, crossing: null, next: null };
  const sup = verdict.lane === "support" ? ctx.support ?? NO_CORE_DOOR_SUPPORT : null;
  return {
    promoted: true,
    verdict,
    crossing: {
      event: "band.promoted",
      day: d,
      kind: m.kind,
      lane: verdict.lane,
      base: verdict.base,
      intensity: verdict.fast.intensity,
      returnDays: verdict.returnDays,
      reinforcedDays: verdict.returnDays,
      ...sup === null ? {} : { support: { level: sup.level, line: TUNABLES.CORE_SUPPORT_LINE, sum: sup.support, days: sup.days, filings: sup.filings } }
    },
    next: { promotedIdentity: true }
  };
}
var PARTIAL_RETURN_SOURCES = {
  engaged: "engaged",
  shown: "shown",
  ontopic: "ontopic"
};
function partialSourceOf(tier) {
  if (tier === "engaged")
    return TUNABLES.W_ENGAGED < TUNABLES.AWAKE_RETURN_MIN_WEIGHT ? "engaged" : null;
  return tier === "shown" || tier === "ontopic" ? tier : null;
}
function spacingWeight(gap) {
  if (!Number.isFinite(gap) || gap <= 0)
    return 0;
  return 1 - Math.exp(-gap / TUNABLES.RETURN_SPACING_DAYS);
}
function lastReturnAnchor(m) {
  return Math.max(m.birthDay, m.lastReturnDay ?? -Infinity, m.lastDreamDay ?? -Infinity);
}
function creditReturn(m, d, opts) {
  const unchanged = {
    returns: m.returns ?? 0,
    returnDays: m.returnDays ?? 0,
    firstReturnDay: m.firstReturnDay ?? null,
    lastReturnDay: m.lastReturnDay ?? null,
    lastDreamDay: m.lastDreamDay ?? null
  };
  const gap = d - Math.max(lastReturnAnchor(m), opts.since ?? -Infinity);
  const refuse = (reason) => ({
    counted: false,
    reason,
    source: opts.source,
    gap,
    weight: 0,
    next: unchanged
  });
  const tier = opts.source === "dream" ? TUNABLES.DREAM_RETURN_WEIGHT : opts.source === "reflection" ? TUNABLES.REFLECTION_RETURN_WEIGHT : opts.source === "engaged" ? TUNABLES.ENGAGED_RETURN_WEIGHT : opts.source === "shown" ? TUNABLES.W_SHOWN : opts.source === "ontopic" ? TUNABLES.W_ONTOPIC : opts.tierWeight ?? TUNABLES.W_REFERENCED;
  if (tier <= 0)
    return refuse("ignorable-tier");
  if (opts.source === "awake" && tier < TUNABLES.AWAKE_RETURN_MIN_WEIGHT)
    return refuse("not-referenced");
  if (d === m.birthDay && TUNABLES.OWN_WRITE_GATE && opts.ownWrite === true)
    return refuse("own-write");
  if (d <= m.birthDay)
    return refuse("birth-day");
  if (opts.source === "awake" && opts.onDisplay === true)
    return refuse("on-display");
  if (PARTIAL_RETURN_SOURCES[opts.source] !== undefined) {
    if (gap <= 0)
      return refuse("already-returned-today");
    const weight2 = tier * spacingWeight(gap);
    return {
      counted: true,
      reason: "counted",
      source: opts.source,
      gap,
      weight: weight2,
      next: { ...unchanged, returns: unchanged.returns + weight2 }
    };
  }
  const sameKindGap = opts.source !== "dream" ? d - Math.max(m.birthDay, m.lastReturnDay ?? -Infinity) : gap;
  if (sameKindGap <= 0)
    return refuse("already-returned-today");
  if (opts.source === "reflection" && opts.lastReflectionDay !== null && opts.lastReflectionDay !== undefined && d - opts.lastReflectionDay < TUNABLES.REFLECTION_SPACING_DAYS) {
    return refuse("reflection-spaced");
  }
  if (opts.source === "dream" && m.lastDreamDay !== null && m.lastDreamDay !== undefined && d - m.lastDreamDay < TUNABLES.RETURN_SPACING_DAYS) {
    return refuse("dream-spaced");
  }
  const weight = (opts.source === "awake" ? Math.min(1, tier) : tier) * spacingWeight(gap);
  const next = { ...unchanged, returns: unchanged.returns + weight };
  if (opts.source === "dream") {
    next.lastDreamDay = d;
  } else {
    next.lastReturnDay = d;
    next.returnDays = unchanged.returnDays + 1;
    if (next.firstReturnDay === null)
      next.firstReturnDay = d;
  }
  return { counted: true, reason: "counted", source: opts.source, gap, weight, next };
}
var SUPPORT_ROUTES = ["testimony", "choice", "use", "found", "link"];
var CORE_SUPPORT_ROUTES = ["return", "reencoded"];
var LIVED_ROUTES = new Set(["testimony", "choice", "use", ...CORE_SUPPORT_ROUTES]);
var UNKNOWN_FOLDER = "(unknown folder)";
function supportRouteWeight(route) {
  switch (route) {
    case "testimony":
      return TUNABLES.SUPPORT_TESTIMONY;
    case "choice":
      return TUNABLES.SUPPORT_CHOICE;
    case "use":
      return TUNABLES.SUPPORT_USE;
    case "found":
      return TUNABLES.SUPPORT_FOUND;
    case "link":
      return TUNABLES.SUPPORT_LINK;
    case "return":
    case "reencoded":
      return TUNABLES.SUPPORT_RETURN;
    default:
      return 0;
  }
}
function supportCredit(filings) {
  const seen = {
    support: { days: new Set, sessions: new Set, scopes: new Set },
    contrary: { days: new Set, sessions: new Set, scopes: new Set }
  };
  let lastLivedBorn = Number.NEGATIVE_INFINITY;
  for (const f of filings) {
    if (f.stance === "support" && LIVED_ROUTES.has(f.route) && f.bornDay !== null)
      lastLivedBorn = Math.max(lastLivedBorn, f.bornDay);
  }
  const linked = { support: 0, contrary: 0 };
  const weights = [];
  let uses = 0;
  let lastDay = null;
  const days = new Set;
  const livedDays = new Set;
  for (const f of filings) {
    let w;
    let echoed = false;
    if (f.route === "link") {
      w = Math.max(0, Math.min(TUNABLES.SUPPORT_LINK, TUNABLES.SUPPORT_LINK_MAX - linked[f.stance]));
      linked[f.stance] += w;
    } else {
      echoed = f.route === "found" && f.bornDay !== null && lastLivedBorn > f.bornDay;
      const route = echoed ? TUNABLES.SUPPORT_FOUND_ECHOED : supportRouteWeight(f.route);
      const s = seen[f.stance];
      const scope = f.scope ?? UNKNOWN_FOLDER;
      const spread = f.session !== null && s.sessions.has(f.session) ? TUNABLES.SUPPORT_SAME_SESSION : f.bornDay !== null && s.days.has(f.bornDay) ? TUNABLES.SUPPORT_SAME_DAY : s.scopes.has(scope) ? TUNABLES.SUPPORT_SAME_FOLDER : 1;
      const feeling = Number.isFinite(f.feeling) ? clamp01(f.feeling) : 0;
      w = route * spread * (1 + TUNABLES.SUPPORT_FEELING * feeling);
      if (f.session !== null)
        s.sessions.add(f.session);
      if (f.bornDay !== null)
        s.days.add(f.bornDay);
      s.scopes.add(scope);
    }
    weights.push(w);
    if (f.stance === "support" && w > 0) {
      uses += w;
      lastDay = lastDay === null ? f.day : Math.max(lastDay, f.day);
      days.add(LIVED_ROUTES.has(f.route) || echoed ? f.bornDay ?? f.day : f.day);
      if (LIVED_ROUTES.has(f.route) || echoed)
        livedDays.add(f.bornDay ?? f.day);
    }
  }
  return { weights, uses, lastDay, days: days.size, livedDays: livedDays.size, livedOn: [...livedDays].sort((a, b) => a - b) };
}
function supportedPhysics(m, credit) {
  return {
    support: credit.uses,
    supportDays: credit.days,
    lastUsedDay: Math.max(m.lastUsedDay, credit.lastDay ?? m.lastUsedDay)
  };
}
var BAND_RANK = { episodic: 0, semantic: 1, identity: 2 };
function bandMove(from, to) {
  const delta = BAND_RANK[to] - BAND_RANK[from];
  return delta > 0 ? "up" : delta < 0 ? "down" : "none";
}
function symmetryCheck(kind, counts) {
  const { up, down } = counts;
  const unexplained = Math.max(0, counts.unexplained ?? 0);
  const ratio = down === 0 ? up === 0 ? 0 : Infinity : up / down;
  const expectedMax = TUNABLES.SYMMETRY_MAX_UP_DOWN_RATIO;
  const shape = { kind, up, down, ratio, expectedMax, unexplained };
  if (unexplained > 0)
    return { ok: false, reason: "ratchet-suspected", ...shape };
  if (up + down < TUNABLES.SYMMETRY_MIN_SAMPLE) {
    return { ok: true, reason: "never-asked", ...shape };
  }
  if (ratio > expectedMax)
    return { ok: false, reason: "ratchet-suspected", ...shape };
  return { ok: true, reason: "within-expectation", ...shape };
}
var USE_TIER_WEIGHT = {
  referenced: TUNABLES.W_REFERENCED,
  engaged: TUNABLES.W_ENGAGED,
  surfaced: TUNABLES.W_SURFACED,
  footnoted: TUNABLES.W_FOOTNOTED,
  shown: TUNABLES.W_SHOWN,
  ontopic: TUNABLES.W_ONTOPIC,
  useful: TUNABLES.W_USEFUL
};
function creditUse(m, d, tier, opts = {}) {
  const w = USE_TIER_WEIGHT[tier];
  const days = reinforcedDays(m);
  const unchanged = { uses: m.uses, lastUsedDay: m.lastUsedDay, reinforcedDays: days };
  if (w <= 0)
    return { credited: false, reason: "ignorable-tier", w, next: unchanged };
  const gate = TUNABLES.OWN_WRITE_GATE && opts.ownWrite !== undefined;
  if (gate && opts.ownWrite === true && d === m.birthDay)
    return { credited: false, reason: "own-write", w, next: unchanged };
  if (!gate && d === m.birthDay)
    return { credited: false, reason: "birth-day", w, next: unchanged };
  if (d < m.lastUsedDay)
    return { credited: false, reason: "stale-day", w, next: unchanged };
  if (gate && opts.ownWrite === false && d === m.birthDay && d === m.lastUsedDay && days === 0) {
    return { credited: true, reason: "credited", w, next: { uses: m.uses + w, lastUsedDay: d, reinforcedDays: 1 } };
  }
  if (d === m.lastUsedDay) {
    const from = opts.upgradeFrom === undefined ? 0 : USE_TIER_WEIGHT[opts.upgradeFrom];
    if (from > 0 && from < w) {
      return { credited: true, reason: "credited", w, next: { uses: m.uses + (w - from), lastUsedDay: d, reinforcedDays: days } };
    }
    return { credited: false, reason: "already-credited-today", w, next: unchanged };
  }
  return {
    credited: true,
    reason: "credited",
    w,
    next: { uses: m.uses + w, lastUsedDay: d, reinforcedDays: days + 1 }
  };
}
function challengeForce(challenger, d, shape = TUNABLES.DECAY_SHAPE) {
  return strength(challenger, d, shape) * sal(challenger.salience);
}
function pressureAt(m, d, shape = "exponential") {
  if (m.pressure <= 0 || m.lastChallengedDay === null)
    return 0;
  return m.pressure * decayCurve(d - m.lastChallengedDay, TUNABLES.S_PRESSURE, shape);
}
function revisionBar(target, d, shape = TUNABLES.DECAY_SHAPE) {
  if (target.belief === true)
    return beliefResistance(target);
  return kindPhysics(target.kind).iota * strength(target, d, shape);
}
function applyChallenge(targetId, target, challenge, d, shape = TUNABLES.DECAY_SHAPE, opts = {}) {
  const bar = revisionBar(target, d, shape);
  const pressureBefore = pressureAt(target, d);
  const unchanged = { pressure: target.pressure, lastChallengedDay: target.lastChallengedDay };
  const refuse = (reason) => ({
    verdict: "hold",
    credited: false,
    reason,
    force: 0,
    pressureBefore,
    pressureAfter: pressureBefore,
    bar,
    next: unchanged,
    log: null
  });
  if (challenge.declaredUpdates === null)
    return refuse("no-declared-target");
  if (challenge.declaredUpdates !== targetId)
    return refuse("target-mismatch");
  const topUp = target.lastChallengedDay !== null && d === target.lastChallengedDay && opts.creditedToday !== undefined;
  if (target.lastChallengedDay !== null && d === target.lastChallengedDay && !topUp) {
    return refuse("already-challenged-today");
  }
  if (target.lastChallengedDay !== null && d < target.lastChallengedDay)
    return refuse("stale-day");
  const factor = challenge.weight === undefined || !Number.isFinite(challenge.weight) ? 1 : Math.max(0, challenge.weight);
  const rawForce = Math.max(challengeForce(challenge.physics, d, shape) * factor, challenge.floor ?? 0);
  const slow = target.belief === true || kindPhysics(target.kind).iota >= TUNABLES.SLOW_KIND_IOTA;
  const dayForce = slow ? Math.min(rawForce, TUNABLES.F_DAY_CAP_SLOW) : rawForce;
  const already = topUp ? Math.max(0, opts.creditedToday ?? 0) : 0;
  if (topUp && dayForce <= already)
    return refuse("already-challenged-today");
  const force = dayForce - already;
  const pressureAfter = pressureBefore + force;
  const revise = pressureAfter > bar;
  return {
    verdict: revise ? "revise" : "hold",
    credited: true,
    reason: revise ? "revised" : "below-bar",
    force,
    pressureBefore,
    pressureAfter,
    bar,
    next: { pressure: pressureAfter, lastChallengedDay: d },
    log: {
      event: "revision.pressure",
      day: d,
      challengerId: challenge.id,
      force,
      pressureAfter,
      bar
    }
  };
}
function supersedeRecord(predecessorId, successorId, d) {
  return {
    event: "memory.superseded",
    predecessorId,
    successorId,
    day: d,
    resolvableUntilDay: d + TUNABLES.H_SUPERSEDED_DAYS
  };
}
function supersededResolvable(supersededOnDay, d) {
  return d - supersededOnDay <= TUNABLES.H_SUPERSEDED_DAYS;
}
function successorSeed(target, opts = {}) {
  const inherit = opts.inheritIdentity ?? true;
  return {
    promotedIdentity: inherit ? target.promotedIdentity : false,
    pressure: 0,
    lastChallengedDay: null
  };
}
function dedupVerdict(input) {
  if (input.declaredUpdates !== null && input.declaredUpdates === input.originalId) {
    return { verdict: "leave-alone", reason: "declared-revision-never-merged", effect: null };
  }
  if (input.revisionSuccessorPair === true) {
    return { verdict: "leave-alone", reason: "revision-successor-never-merged", effect: null };
  }
  if (input.sameContentHash === true) {
    return { verdict: "merge", reason: "identical-content-hash", effect: { usesDelta: 1 } };
  }
  const cos = input.cosine ?? null;
  if (cos === null) {
    return { verdict: "leave-alone", reason: "no-similarity-supplied", effect: null };
  }
  if (cos >= TUNABLES.TAU_DUP) {
    return { verdict: "merge", reason: "cosine-at-or-above-tau", effect: { usesDelta: 1 } };
  }
  return { verdict: "leave-alone", reason: "below-tau", effect: null };
}
function pruneVerdict(m, d, ctx, shape = TUNABLES.DECAY_SHAPE) {
  const s = strength(m, d, shape);
  const b = band(m, d, shape);
  const dwellDays = d - decayAnchor(m);
  const under = floorDay(m, shape);
  const since = typeof ctx.curveSince === "number" && Number.isFinite(ctx.curveSince) ? ctx.curveSince : Number.NEGATIVE_INFINITY;
  const belowFloorDays = under === null || under > d ? 0 : d - Math.max(under, since);
  const blockedBy = [];
  if (s >= TUNABLES.PHI_PRUNE)
    blockedBy.push("above-floor");
  else if (belowFloorDays < TUNABLES.D_FLOOR_DAYS)
    blockedBy.push("dwell-too-short");
  if (b !== "episodic")
    blockedBy.push("band-not-episodic");
  const floorLetsGo = blockedBy.length === 0;
  if (m.protected && floorLetsGo)
    blockedBy.push("protected");
  if (ctx.inLiveRevisionChain && floorLetsGo)
    blockedBy.push("in-live-revision-chain");
  if (ctx.recurring === true && floorLetsGo)
    blockedBy.push("recurring");
  const prune = blockedBy.length === 0;
  return {
    prune,
    reason: blockedBy[0] ?? "prunable",
    blockedBy,
    strength: s,
    band: b,
    dwellDays,
    belowFloorDays,
    record: prune ? {
      event: "memory.pruned",
      day: d,
      kind: m.kind,
      band: b,
      birthDay: m.birthDay,
      lastUsedDay: m.lastUsedDay,
      uses: m.uses,
      strength: s
    } : null
  };
}

// src/core/time.ts
var FALLBACK_ZONE = "UTC";
var formatters = new Map;
function formatter(zone, shape) {
  const key = `${shape}|${zone}`;
  let f = formatters.get(key);
  if (f === undefined) {
    f = shape === "stamp" ? new Intl.DateTimeFormat("en-US", {
      timeZone: zone,
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23"
    }) : shape === "date" ? new Intl.DateTimeFormat("en-US", {
      timeZone: zone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      weekday: "short"
    }) : new Intl.DateTimeFormat("en-US", {
      timeZone: zone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      weekday: "short",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
      timeZoneName: "short"
    });
    formatters.set(key, f);
  }
  return f;
}
function isZone(name) {
  if (typeof name !== "string" || name.trim().length === 0 || name.length > 64)
    return false;
  if (!/^[A-Za-z]/.test(name))
    return false;
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: name });
    return true;
  } catch {
    return false;
  }
}
function machineZone() {
  try {
    const z = new Intl.DateTimeFormat().resolvedOptions().timeZone;
    return isZone(z) ? z : FALLBACK_ZONE;
  } catch {
    return FALLBACK_ZONE;
  }
}
function resolveZone(configured) {
  return configured !== undefined && configured !== null && isZone(configured) ? configured : machineZone();
}
function partsOf(at, zone, shape) {
  const d = new Date(at);
  if (!Number.isFinite(d.getTime()))
    return null;
  let raw;
  try {
    raw = formatter(zone, shape).formatToParts(d);
  } catch {
    if (zone === FALLBACK_ZONE)
      return null;
    return partsOf(at, FALLBACK_ZONE, shape);
  }
  const out = {};
  for (const p of raw)
    out[p.type] = p.value;
  return {
    year: (out["year"] ?? "").padStart(4, "0"),
    month: out["month"] ?? "",
    day: out["day"] ?? "",
    weekday: out["weekday"] ?? "",
    hour: out["hour"] ?? "",
    minute: out["minute"] ?? "",
    dayPeriod: (out["dayPeriod"] ?? "").toLowerCase(),
    timeZoneName: out["timeZoneName"] ?? ""
  };
}
function localDate(at, zone) {
  const z = zone === undefined || !isZoneCached(zone) ? machineZone() : zone;
  const p = partsOf(at, z, "date");
  return p === null ? "" : `${p.year}-${p.month}-${p.day}`;
}
function localClock(at, zone) {
  const z = zone === undefined || !isZoneCached(zone) ? machineZone() : zone;
  const p = partsOf(at, z, "clock");
  if (p === null)
    return "";
  const mo = MONTHS[Number(p.month) - 1] ?? p.month;
  return `${p.weekday} ${String(Number(p.day))} ${mo} ${p.year}, ${p.hour}:${p.minute} ${p.dayPeriod} ${p.timeZoneName}`.trim();
}
var timeFormatters = new Map;
function localTime(at, zone) {
  const z = zone === undefined || !isZoneCached(zone) ? machineZone() : zone;
  const d = new Date(at);
  if (!Number.isFinite(d.getTime()))
    return "";
  let f = timeFormatters.get(z);
  if (f === undefined) {
    f = new Intl.DateTimeFormat("en-GB", { timeZone: z, hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" });
    timeFormatters.set(z, f);
  }
  const out = {};
  for (const p of f.formatToParts(d))
    out[p.type] = p.value;
  return `${out["hour"] ?? ""}:${out["minute"] ?? ""}:${out["second"] ?? ""}`;
}
function localStamp(at, zone) {
  const z = zone === undefined || !isZoneCached(zone) ? machineZone() : zone;
  const p = partsOf(at, z, "stamp");
  if (p === null)
    return "";
  return `${p.month}-${p.day} ${p.hour}:${p.minute}`;
}
function localClockZone(at, zone) {
  const z = zone === undefined || !isZoneCached(zone) ? machineZone() : zone;
  const p = partsOf(at, z, "stamp");
  const q = partsOf(at, z, "clock");
  if (p === null)
    return "";
  return `${p.hour}:${p.minute}${q === null || q.timeZoneName === "" ? "" : ` ${q.timeZoneName}`}`;
}
function localStampAfter(at, after, zone) {
  const z = zone === undefined || !isZoneCached(zone) ? machineZone() : zone;
  const p = partsOf(at, z, "stamp");
  const q = partsOf(after, z, "stamp");
  if (p === null)
    return "";
  const clock = `${p.hour}:${p.minute}`;
  return q !== null && q.month === p.month && q.day === p.day ? clock : `${p.month}-${p.day} ${clock}`;
}
function startOfLocalDay(ymd, zone) {
  const z = zone === undefined || !isZoneCached(zone) ? machineZone() : zone;
  const utcMidnight = Date.parse(`${ymd}T00:00:00Z`);
  if (!isDay(ymd) || !Number.isFinite(utcMidnight))
    throw new RangeError(`startOfLocalDay: not a day: ${ymd}`);
  const minute = 60000;
  let before = Math.floor((utcMidnight - 15 * 3600000) / minute);
  let onOrAfter = Math.floor((utcMidnight + 13 * 3600000) / minute);
  while (onOrAfter - before > 1) {
    const mid = Math.floor((before + onOrAfter) / 2);
    if (localDate(mid * minute, z) < ymd)
      before = mid;
    else
      onOrAfter = mid;
  }
  return onOrAfter * minute;
}
function todayIn(zone, at = Date.now()) {
  return localDate(at, zone);
}
function utcDate(at) {
  const d = new Date(at);
  return Number.isFinite(d.getTime()) ? d.toISOString().slice(0, 10) : "";
}
function isoInstant(at) {
  const d = new Date(at);
  return Number.isFinite(d.getTime()) ? d.toISOString() : "";
}
var zoneOk = new Map;
function isZoneCached(zone) {
  let ok = zoneOk.get(zone);
  if (ok === undefined) {
    ok = isZone(zone);
    zoneOk.set(zone, ok);
  }
  return ok;
}
var DAY_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
var MONTH_RE = /^(\d{4})-(\d{2})$/;
var YEAR_RE = /^(\d{4})$/;
var RANGE_SEP = "..";
var MINUTE_MS = 60000;
var MINUTES_PER_HOUR = 60;
var MINUTES_PER_DAY = 1440;
var AGE_IN_HOURS_UNDER_MINUTES = 2 * MINUTES_PER_DAY;
var WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
function pad2(n) {
  return String(n).padStart(2, "0");
}
function dayNumber(y, m, d) {
  const yy = m <= 2 ? y - 1 : y;
  const era = Math.floor(yy / 400);
  const yoe = yy - era * 400;
  const mp = (m + 9) % 12;
  const doy = Math.floor((153 * mp + 2) / 5) + d - 1;
  const doe = yoe * 365 + Math.floor(yoe / 4) - Math.floor(yoe / 100) + doy;
  return era * 146097 + doe - 719468;
}
function fromDayNumber(z) {
  const zz = z + 719468;
  const era = Math.floor(zz / 146097);
  const doe = zz - era * 146097;
  const yoe = Math.floor((doe - Math.floor(doe / 1460) + Math.floor(doe / 36524) - Math.floor(doe / 146096)) / 365);
  const doy = doe - (365 * yoe + Math.floor(yoe / 4) - Math.floor(yoe / 100));
  const mp = Math.floor((5 * doy + 2) / 153);
  const d = doy - Math.floor((153 * mp + 2) / 5) + 1;
  const m = mp < 10 ? mp + 3 : mp - 9;
  const y = yoe + era * 400 + (m <= 2 ? 1 : 0);
  return `${String(y).padStart(4, "0")}-${pad2(m)}-${pad2(d)}`;
}
function daysInMonth(y, m) {
  return dayNumber(m === 12 ? y + 1 : y, m === 12 ? 1 : m + 1, 1) - dayNumber(y, m, 1);
}
function dayOf(ymd) {
  const m = DAY_RE.exec(ymd);
  if (m === null)
    return null;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  if (y < 1 || mo < 1 || mo > 12 || d < 1 || d > daysInMonth(y, mo))
    return null;
  return dayNumber(y, mo, d);
}
function isDay(ymd) {
  return typeof ymd === "string" && dayOf(ymd) !== null;
}
function yearOf(ymd) {
  return isDay(ymd) ? DAY_RE.exec(ymd)?.[1] ?? "" : "";
}
function shortDay(ymd, year) {
  const m = DAY_RE.exec(ymd);
  if (m === null || year === undefined || m[1] !== year || !isDay(ymd))
    return ymd;
  return `${MONTHS[Number(m[2]) - 1] ?? m[2]} ${String(Number(m[3]))}`;
}
function dayOfShort(text, today) {
  const m = /^([A-Z][a-z]{2}) (\d{1,2})$/.exec(text.trim());
  const t = dayOf(today);
  const month = m === null ? -1 : MONTHS.indexOf(m[1] ?? "");
  const y = Number(yearOf(today));
  if (m === null || t === null || month < 0)
    return null;
  let best = null;
  let gap = Number.POSITIVE_INFINITY;
  for (const year of [y - 1, y, y + 1]) {
    const ymd = `${String(year).padStart(4, "0")}-${pad2(month + 1)}-${pad2(Number(m[2]))}`;
    const d = dayOf(ymd);
    if (d === null || Math.abs(d - t) >= gap)
      continue;
    gap = Math.abs(d - t);
    best = ymd;
  }
  return best;
}
function parseCalendarDate(text) {
  if (typeof text !== "string")
    return null;
  const s = text.trim();
  if (s.includes(RANGE_SEP)) {
    const [a, b, ...rest] = s.split(RANGE_SEP);
    if (rest.length > 0 || a === undefined || b === undefined)
      return null;
    const x = dayOf(a);
    const y = dayOf(b);
    if (x === null || y === null || y < x)
      return null;
    return { text: s, precision: "range", first: a, last: b };
  }
  if (dayOf(s) !== null)
    return { text: s, precision: "day", first: s, last: s };
  const mm = MONTH_RE.exec(s);
  if (mm !== null) {
    const [y, mo] = [Number(mm[1]), Number(mm[2])];
    if (y < 1 || mo < 1 || mo > 12)
      return null;
    return { text: s, precision: "month", first: `${mm[1]}-${mm[2]}-01`, last: `${mm[1]}-${mm[2]}-${pad2(daysInMonth(y, mo))}` };
  }
  const yy = YEAR_RE.exec(s);
  if (yy !== null && Number(yy[1]) >= 1)
    return { text: s, precision: "year", first: `${yy[1]}-01-01`, last: `${yy[1]}-12-31` };
  return null;
}
function aheadKey(date, at) {
  const d = date === at.slice(0, "YYYY-MM".length) ? parseCalendarDate(date) : null;
  return d === null ? date : d.last;
}
function daySpan(text) {
  const c = parseCalendarDate(text);
  return c === null || c.precision !== "day" && c.precision !== "range" ? null : { first: c.first, last: c.last };
}
function shortRange(text, year) {
  const c = parseCalendarDate(text);
  if (c === null || c.precision !== "range")
    return null;
  const a = shortDay(c.first, year);
  if (c.first === c.last)
    return a;
  const b = shortDay(c.last, year);
  const sameMonth = a !== c.first && b !== c.last && c.first.slice(0, "YYYY-MM".length) === c.last.slice(0, "YYYY-MM".length);
  return `${a}\u2013${sameMonth ? String(Number(c.last.slice("YYYY-MM-".length))) : b}`;
}
function plainDate(text, year) {
  const c = parseCalendarDate(text);
  if (c === null || c.precision === "year")
    return text;
  const own = yearOf(c.first);
  const last = yearOf(c.last);
  const tail = own === year ? "" : own;
  if (c.precision === "month")
    return `${MONTH_NAMES[Number(c.first.slice("YYYY-".length, "YYYY-MM".length)) - 1] ?? ""}${tail === "" ? "" : ` ${tail}`}`;
  if (own !== last)
    return `${shortDay(c.first, own)}, ${own}\u2013${shortDay(c.last, last)}, ${last}`;
  return `${shortRange(text, own) ?? shortDay(text, own)}${tail === "" ? "" : `, ${tail}`}`;
}
function isCalendarDate(text) {
  return parseCalendarDate(text) !== null;
}
function monthDay(ymd) {
  return ymd.slice("YYYY-".length);
}
function stampDay(stamp) {
  return stamp.slice(0, "YYYY-MM-DD".length);
}
function ageWords(at, now) {
  const min = Math.max(0, Math.round((now - at) / MINUTE_MS));
  const count = (n, w) => `${String(n)} ${w}${n === 1 ? "" : "s"}`;
  if (min < MINUTES_PER_HOUR)
    return `${String(min)} min`;
  if (min < AGE_IN_HOURS_UNDER_MINUTES)
    return count(Math.round(min / MINUTES_PER_HOUR), "hour");
  return count(Math.round(min / MINUTES_PER_DAY), "day");
}
function addDays(ymd, n) {
  const d = dayOf(ymd);
  if (d === null)
    throw new Error(`addDays: not a calendar day: ${ymd}`);
  return fromDayNumber(d + n);
}
function daysBetween(a, b) {
  const x = dayOf(a);
  const y = dayOf(b);
  if (x === null || y === null)
    throw new Error(`daysBetween: not calendar days: ${a}, ${b}`);
  return y - x;
}
function monthBounds(month) {
  const c = parseCalendarDate(month);
  return c !== null && c.precision === "month" ? { first: c.first, last: c.last } : null;
}
function compareCalendarDates(a, b) {
  const x = parseCalendarDate(a);
  const y = parseCalendarDate(b);
  if (x === null || y === null)
    return x === null && y === null ? a.localeCompare(b) : x === null ? 1 : -1;
  if (x.first !== y.first)
    return x.first < y.first ? -1 : 1;
  if (x.last !== y.last)
    return x.last < y.last ? -1 : 1;
  return 0;
}
function calendarOverlaps(date, from, to) {
  const c = parseCalendarDate(date);
  return c !== null && c.first <= to && c.last >= from;
}
function readableDate(ymd) {
  const d = dayOf(ymd.trim());
  if (d === null)
    return "";
  const [y, mo, dd] = ymd.trim().split("-").map(Number);
  const weekday = WEEKDAYS[((d + 4) % 7 + 7) % 7];
  return `${weekday} ${String(dd)} ${MONTHS[mo - 1]} ${String(y)}`;
}
var calendarDate = localDate;
var RECURRENCES = ["daily", "weekly", "monthly", "yearly"];
var NONE_WORD = "none";
function isRecurrence(v) {
  return typeof v === "string" && RECURRENCES.includes(v);
}
var MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December"
];
var WEEKDAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
function readableMonth(ym, today) {
  const c = parseCalendarDate(ym);
  if (c === null || c.precision !== "month")
    return null;
  const name = MONTH_NAMES[Number(c.first.slice(5, 7)) - 1];
  if (name === undefined)
    return null;
  return c.first.slice(0, 4) === today.slice(0, 4) ? name : `${name} ${c.first.slice(0, 4)}`;
}
function monthsAfter(y, m, d, k) {
  const total = y * 12 + (m - 1) + k;
  const yy = Math.floor(total / 12);
  const mm = total % 12 + 1;
  return dayNumber(yy, mm, Math.min(d, daysInMonth(yy, mm)));
}
function occurrenceNumber(y, m, d, rule, k) {
  switch (rule) {
    case "daily":
      return dayNumber(y, m, d) + k;
    case "weekly":
      return dayNumber(y, m, d) + 7 * k;
    case "monthly":
      return monthsAfter(y, m, d, k);
    case "yearly":
      return monthsAfter(y, m, d, 12 * k);
  }
}
function anchorParts(anchor) {
  if (dayOf(anchor) === null)
    return null;
  const [y, m, d] = anchor.split("-").map(Number);
  return [y, m, d];
}
function occurrenceOf(anchor, rule, k) {
  const p = anchorParts(anchor);
  if (p === null || !Number.isInteger(k) || k < 0)
    return null;
  return fromDayNumber(occurrenceNumber(p[0], p[1], p[2], rule, k));
}
function occurrenceOnOrAfter(anchor, rule, ymd) {
  const p = anchorParts(anchor);
  const target = dayOf(ymd);
  if (p === null || target === null)
    return null;
  const [y, m, d] = p;
  const start = dayNumber(y, m, d);
  if (target <= start)
    return { k: 0, date: anchor };
  let k = rule === "daily" ? target - start : rule === "weekly" ? Math.floor((target - start) / 7) : rule === "monthly" ? Math.max(0, (Number(ymd.slice(0, 4)) - y) * 12 + (Number(ymd.slice(5, 7)) - m) - 1) : Math.max(0, Number(ymd.slice(0, 4)) - y - 1);
  while (occurrenceNumber(y, m, d, rule, k) < target)
    k += 1;
  return { k, date: fromDayNumber(occurrenceNumber(y, m, d, rule, k)) };
}
function occurrenceBetween(anchor, rule, from, to) {
  const next = occurrenceOnOrAfter(anchor, rule, from);
  return next !== null && next.date <= to ? next.date : null;
}
function ordinal(n) {
  const tens = n % 100;
  const suffix = tens >= 11 && tens <= 13 ? "th" : n % 10 === 1 ? "st" : n % 10 === 2 ? "nd" : n % 10 === 3 ? "rd" : "th";
  return `${String(n)}${suffix}`;
}
function readableRecurrence(anchor, rule) {
  const p = anchorParts(anchor);
  if (p === null)
    return "";
  const [, m, d] = p;
  switch (rule) {
    case "daily":
      return "every day";
    case "weekly":
      return `every ${WEEKDAY_NAMES[((dayNumber(p[0], m, d) + 4) % 7 + 7) % 7] ?? ""}`;
    case "monthly":
      return `every month on the ${ordinal(d)}`;
    case "yearly":
      return `every ${MONTH_NAMES[m - 1] ?? ""} ${String(d)}`;
  }
}
var LOOSE_MONTH_NAMES = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];
var LOOSE_WEEKDAY_NAMES = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
function monthOf(word) {
  const w = word.replace(/\.$/u, "");
  if (w.length < 3)
    return null;
  for (const [i, name] of LOOSE_MONTH_NAMES.entries()) {
    if (name.startsWith(w))
      return i + 1;
  }
  return w === "sept" ? 9 : null;
}
function weekdayOf(word) {
  const w = word.replace(/\.$/u, "");
  if (w.length < 3)
    return null;
  for (const [i, name] of LOOSE_WEEKDAY_NAMES.entries()) {
    if (name.startsWith(w))
      return i;
  }
  return null;
}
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
  "a couple of": 2,
  "a couple": 2,
  couple: 2,
  "a few": 3,
  few: 3,
  several: 3
};
function countOf(word) {
  if (/^\d{1,3}$/u.test(word))
    return Number(word);
  return NUMBER_WORDS[word] ?? null;
}
var pad = (n) => String(n).padStart(2, "0");
function ymdParts(ymd) {
  return { y: Number(ymd.slice(0, 4)), m: Number(ymd.slice(5, 7)), d: Number(ymd.slice(8, 10)) };
}
function daysIn(y, m) {
  const bounds = monthBounds(`${String(y).padStart(4, "0")}-${pad(m)}`);
  return bounds === null ? 31 : Number(bounds.last.slice(8, 10));
}
function dayText(y, m, d) {
  if (m < 1 || m > 12 || d < 1 || d > daysIn(y, m))
    return null;
  return `${String(y).padStart(4, "0")}-${pad(m)}-${pad(d)}`;
}
function monthText(y, m) {
  return `${String(y).padStart(4, "0")}-${pad(m)}`;
}
function shiftMonth(y, m, by) {
  const index = y * 12 + (m - 1) + by;
  return { y: Math.floor(index / 12), m: index % 12 + 1 };
}
function addMonths(ymd, by) {
  const { y, m, d } = ymdParts(ymd);
  const to = shiftMonth(y, m, by);
  return dayText(to.y, to.m, Math.min(d, daysIn(to.y, to.m)));
}
function weekdayOfDay(ymd) {
  const { y, m, d } = ymdParts(ymd);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}
function mondayOf(ymd) {
  return addDays(ymd, -((weekdayOfDay(ymd) + 6) % 7));
}
function range(first, last) {
  return first === last ? first : `${first}..${last}`;
}
function partOfMonth(part, y, m) {
  const last = daysIn(y, m);
  const at = (a, b) => range(dayText(y, m, a), dayText(y, m, b));
  switch (part) {
    case "early":
    case "beginning of":
    case "start of":
    case "the beginning of":
    case "the start of":
      return at(1, 10);
    case "mid":
    case "middle of":
    case "the middle of":
      return at(11, 20);
    case "late":
    case "end of":
    case "the end of":
      return at(21, last);
    default:
      return null;
  }
}
var PART = "(early|mid|late|beginning of|start of|middle of|end of|the beginning of|the start of|the middle of|the end of)";
function readLooseDate(value, today, lean, zone) {
  const exact = parseCalendarDate(value);
  if (exact !== null)
    return { text: exact.text, words: false };
  if (typeof value !== "string" || parseCalendarDate(today)?.precision !== "day")
    return null;
  if (/^\s*\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/u.test(value)) {
    const t = value.trim();
    const at = Date.parse(t);
    if (!Number.isFinite(at))
      return null;
    const zoned = /(?:Z|[+-]\d{2}(?::?\d{2})?)$/iu.test(t);
    const day = zone === undefined || !zoned ? t.slice(0, 10) : localDate(at, zone);
    return parseCalendarDate(day) === null ? null : { text: day, words: true };
  }
  const said = value.trim().toLowerCase().replace(/[\u2019`]/gu, "'").replace(/,/gu, " ").replace(/\s+/gu, " ").replace(/[.!]+$/u, "").replace(/^(?:on|by|around|about|for|at|due|starting|from)\s+/u, "").trim();
  if (said.length === 0 || said.length > 60)
    return null;
  const read = readWords(said, today, lean);
  if (read === null)
    return null;
  const held = parseCalendarDate(read);
  if (held === null)
    return null;
  const ty = Number(today.slice(0, 4));
  if (held.first > `${String(ty + LOOSE_YEARS_AHEAD).padStart(4, "0")}${today.slice(4)}` || held.last < `${String(ty - LOOSE_YEARS_BACK).padStart(4, "0")}${today.slice(4)}`)
    return null;
  return { text: held.text, words: true };
}
var LOOSE_YEARS_AHEAD = 10;
var LOOSE_YEARS_BACK = 100;
var TIME_OF_DAY = /\s+(?:(?:in the\s+)?(?:morning|afternoon|evening|night)|at\s+\S+(?:\s*(?:am|pm))?|\d{1,2}:\d{2}\s*(?:am|pm)?|\d{1,2}\s*(?:am|pm))$/u;
function readWords(s, today, lean) {
  const whole = readDayWords(s, today, lean);
  if (whole !== null)
    return whole;
  const day = s.replace(TIME_OF_DAY, "").trim();
  return day !== s && day.length > 0 ? readDayWords(day, today, lean) : null;
}
function readDayWords(s, today, lean) {
  const { y: ty, m: tm, d: td } = ymdParts(today);
  switch (s) {
    case "today":
    case "tonight":
    case "this morning":
    case "this afternoon":
    case "this evening":
    case "now":
    case "right now":
      return today;
    case "tomorrow":
    case "tmrw":
    case "tomorrow's":
      return addDays(today, 1);
    case "the day after tomorrow":
    case "day after tomorrow":
      return addDays(today, 2);
    case "yesterday":
    case "last night":
      return addDays(today, -1);
    case "the day before yesterday":
    case "day before yesterday":
      return addDays(today, -2);
    default:
      break;
  }
  let m;
  m = /^(?:in\s+)?(\d{1,3}|a couple of|a couple|a few|[a-z]+)\s+(day|week|month|year)s?(?:\s+(?:from now|from today|later|time))?$/u.exec(s);
  if (m !== null && (s.startsWith("in ") || /from (?:now|today)|later|time$/u.test(s))) {
    const n = countOf(m[1]);
    if (n === null)
      return null;
    return shift(today, m[2], n);
  }
  m = /^(\d{1,3}|a couple of|a couple|a few|[a-z]+)\s+(day|week|month|year)s?\s+ago$/u.exec(s);
  if (m !== null) {
    const n = countOf(m[1]);
    if (n === null)
      return null;
    return shift(today, m[2], -n);
  }
  m = /^(next|this|last|the coming|the past|this coming|this past)\s+(week|month|year|weekend)$/u.exec(s);
  if (m !== null) {
    const which = m[1];
    const by = which === "next" || which === "the coming" || which === "this coming" ? 1 : which === "this" ? 0 : -1;
    const unit = m[2];
    if (unit === "week") {
      const monday = addDays(mondayOf(today), 7 * by);
      return range(monday, addDays(monday, 6));
    }
    if (unit === "weekend") {
      const saturday = addDays(mondayOf(today), 5 + 7 * by);
      return range(saturday, addDays(saturday, 1));
    }
    if (unit === "month") {
      const to = shiftMonth(ty, tm, by);
      return monthText(to.y, to.m);
    }
    return String(ty + by).padStart(4, "0");
  }
  if (s === "the weekend" || s === "weekend" || s === "this weekend") {
    const saturday = addDays(mondayOf(today), 5);
    return range(saturday, addDays(saturday, 1));
  }
  if (s === "end of the week" || s === "the end of the week" || s === "end of this week" || s === "the end of this week") {
    const friday = addDays(mondayOf(today), 4);
    return lean === "ahead" && friday < today ? addDays(friday, 7) : friday;
  }
  m = new RegExp(`^${PART}\\s+(?:the\\s+)?(next|this|last)\\s+month$`, "u").exec(s) ?? new RegExp(`^${PART}\\s+the\\s+month$`, "u").exec(s);
  if (m !== null) {
    const by = m[2] === "next" ? 1 : m[2] === "last" ? -1 : 0;
    const to = shiftMonth(ty, tm, by);
    return partOfMonth(m[1], to.y, to.m);
  }
  m = /^(?:(next|this|last|coming|this coming|this past|past)\s+)?([a-z]+)$/u.exec(s);
  if (m !== null) {
    const wd = weekdayOf(m[2]);
    if (wd !== null && m[2].length >= 3 && monthOf(m[2]) === null) {
      const which = m[1] ?? "";
      const now = weekdayOfDay(today);
      const after = (wd - now + 7) % 7 || 7;
      const before = (now - wd + 7) % 7 || 7;
      if (which === "next" || which === "coming" || which === "this coming")
        return addDays(today, after);
      if (which === "last" || which === "past" || which === "this past")
        return addDays(today, -before);
      if (wd === now)
        return today;
      return lean === "ahead" ? addDays(today, after) : addDays(today, -before);
    }
  }
  m = new RegExp(`^${PART}\\s+([a-z.]+)(?:\\s+(\\d{4}))?$`, "u").exec(s);
  if (m !== null) {
    const mo = monthOf(m[2]);
    if (mo === null)
      return null;
    const y = m[3] !== undefined ? Number(m[3]) : yearFor(mo, null, ty, tm, td, lean);
    return partOfMonth(m[1], y, mo);
  }
  m = /^([a-z.]+)\s+(\d{1,2})(?:st|nd|rd|th)?(?:\s+(\d{4}))?$/u.exec(s);
  if (m !== null && monthOf(m[1]) !== null)
    return looseMonthDay(monthOf(m[1]), Number(m[2]), m[3], ty, tm, td, lean);
  m = /^(?:the\s+)?(\d{1,2})(?:st|nd|rd|th)?(?:\s+of)?\s+([a-z.]+)(?:\s+(\d{4}))?$/u.exec(s);
  if (m !== null && monthOf(m[2]) !== null)
    return looseMonthDay(monthOf(m[2]), Number(m[1]), m[3], ty, tm, td, lean);
  m = /^(?:(next|last|this)\s+)?([a-z.]+)(?:\s+(\d{4}))?$/u.exec(s);
  if (m !== null) {
    const mo = monthOf(m[2]);
    let y;
    if (mo === null)
      return readNthOf(s, ty, tm, td, lean);
    if (m[3] !== undefined)
      y = Number(m[3]);
    else if (m[1] === "next")
      y = mo > tm ? ty : ty + 1;
    else if (m[1] === "last")
      y = mo < tm ? ty : ty - 1;
    else if (m[1] === "this")
      y = ty;
    else
      y = yearFor(mo, null, ty, tm, td, lean);
    return monthText(y, mo);
  }
  return readNthOf(s, ty, tm, td, lean);
}
function readNthOf(s, ty, tm, td, lean) {
  const m = /^the\s+(\d{1,2})(?:st|nd|rd|th)$/u.exec(s);
  if (m !== null) {
    const d = Number(m[1]);
    const inThis = d >= td ? lean === "ahead" || d === td : lean === "back";
    const to = inThis ? { y: ty, m: tm } : shiftMonth(ty, tm, lean === "ahead" ? 1 : -1);
    return dayText(to.y, to.m, d);
  }
  return null;
}
function shift(today, unit, n) {
  if (unit === "day")
    return addDays(today, n);
  if (unit === "week")
    return addDays(today, 7 * n);
  if (unit === "month")
    return addMonths(today, n);
  return addMonths(today, 12 * n);
}
function yearFor(mo, d, ty, tm, td, lean) {
  const key = mo * 100 + (d ?? (lean === "ahead" ? 31 : 1));
  const now = tm * 100 + td;
  if (lean === "ahead")
    return key >= now ? ty : ty + 1;
  return key <= now ? ty : ty - 1;
}
function looseMonthDay(mo, d, year, ty, tm, td, lean) {
  if (mo === null)
    return null;
  const y = year !== undefined ? Number(year) : yearFor(mo, d, ty, tm, td, lean);
  return dayText(y, mo, d);
}
var SENTENCE_END = /[.!?](?=\s|$)/g;
var CLAUSE_END = /[.!?;](?=\s|$)/g;
var ABBREV_BEFORE = /(?:^|[\s("'\u201C\u2018])(?:Dr|Mr|Mrs|Ms|St|Jr|Sr|Prof|Mt|vs|etc|[Ee]\.g|[Ii]\.e|[ap]\.m|[AP]\.M|[A-HJ-Z])$/u;
var NUMBER_ABBREV = /(?:^|[\s("'\u201C\u2018])No$/u;
var DATE_ABBREV = /(?:^|[\s("'\u201C\u2018])(?:Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec|Mon|Tue|Tues|Wed|Thu|Thur|Thurs|Fri|Sat|Sun)$/u;
function abbreviationAt(s, dot, dated) {
  if (s[dot] !== ".")
    return false;
  const before = s.slice(Math.max(0, dot - 16), dot);
  if (ABBREV_BEFORE.test(before))
    return true;
  const after = s.slice(dot + 1, dot + 16);
  if (dated && DATE_ABBREV.test(before) && /^\s+(?:the\s+)?\d/u.test(after))
    return true;
  return NUMBER_ABBREV.test(before) && /^\s+\d/u.test(after);
}
function firstBy(s, end, dated) {
  end.lastIndex = 0;
  for (let m = end.exec(s);m !== null; m = end.exec(s)) {
    if (!abbreviationAt(s, m.index, dated))
      return s.slice(0, m.index + 1);
  }
  return s;
}
function firstSentence(s) {
  return firstBy(s, SENTENCE_END, false);
}
var LINE_MARKER = /^(?:[-*\u2022]\s+|#{1,6}\s+|\d{1,2}[.)]\s+)/u;
function sentencesOf(text, clauses = false) {
  if (typeof text !== "string")
    return [];
  const end = clauses ? CLAUSE_END : SENTENCE_END;
  const out = [];
  for (const line of text.split(`
`)) {
    let rest = line.trim().replace(LINE_MARKER, "");
    while (rest.length > 0) {
      const s = firstBy(rest, end, true);
      const t = flat(s).replace(/;$/u, "");
      if (t.length > 0)
        out.push(t);
      rest = rest.slice(s.length).trim();
    }
  }
  return out;
}
var DATED_MONTHS = ["January|Jan", "February|Feb", "March|Mar", "April|Apr", "May", "June|Jun", "July|Jul", "August|Aug", "September|Sept|Sep", "October|Oct", "November|Nov", "December|Dec"];
var DATED_WEEKDAYS = ["Sunday|Sun", "Monday|Mon", "Tuesday|Tues|Tue", "Wednesday|Wed", "Thursday|Thurs|Thur|Thu", "Friday|Fri", "Saturday|Sat"];
var ALL_MONTHS = DATED_MONTHS.join("|");
var ALL_WEEKDAYS = DATED_WEEKDAYS.join("|");
var LOWER_IS_A_WORD = new Set(["may", "march", "mar", "sat", "sun", "wed", "mon", "fri", "jan", "dec", "aug"]);
var DATED_MAX_DAYS = 31;
var DATED_LINE_CHARS = 120;
function namedDays(eventDate) {
  if (typeof eventDate !== "string")
    return null;
  const span = daySpan(eventDate.trim().replace(/\s*\.\.\s*/, ".."));
  if (span === null)
    return null;
  const a = dayOf(span.first);
  const b = dayOf(span.last);
  if (a === null || b === null)
    return null;
  const numbers = b - a + 1 > DATED_MAX_DAYS ? [a, b] : Array.from({ length: b - a + 1 }, (_, i) => a + i);
  return numbers.map((z) => {
    const ymd = fromDayNumber(z);
    const [y, mo, d] = ymd.split("-").map(Number);
    return { ymd, y, mo, d, wd: ((z + 4) % 7 + 7) % 7 };
  });
}
var NUM_LEAD = String.raw`(?<![\d:$\u00A3\u20AC.,/#\p{L}-])`;
var NUM_TAIL = String.raw`(?![\d:%]|[.,]\d|\p{L}|-\p{L})`;
var ORD = String.raw`(?:st|nd|rd|th)?`;
var ANY_DAY = String.raw`0?\d{1,2}${ORD}`;
var RANGE_JOIN = String.raw`\s*(?:\u2013|\u2014|-|to|through|thru|until|till|and)\s*(?:the\s+)?`;
var YEAR_WORD = /(?<![\d-])(?:19|20)\d{2}(?![\d-])/gu;
var dateWord = (w) => w !== undefined && !(w === w.toLowerCase() && LOWER_IS_A_WORD.has(w.replace(/\.$/u, "")));
function dayMatches(sentence, day) {
  const month = `(?<w>${DATED_MONTHS[day.mo - 1] ?? "x^"})\\.?`;
  const weekday = `(?<w>${DATED_WEEKDAYS[day.wd] ?? "x^"})\\.?`;
  const dd = `0?${String(day.d)}${ORD}`;
  const n = (x) => `${NUM_LEAD}${x}${NUM_TAIL}`;
  const patterns = [
    `${n(dd)}(?:${RANGE_JOIN}${n(ANY_DAY)})?\\s+(?:of\\s+)?${month}(?!\\p{L})`,
    `(?<!\\p{L})${month}\\s+(?:the\\s+)?${n(ANY_DAY)}${RANGE_JOIN}${n(dd)}`,
    `(?<!\\p{L})${month}\\s+(?:the\\s+)?${n(dd)}`,
    `(?<!\\p{L})${weekday},?\\s+(?:the\\s+)?${n(dd)}`
  ];
  const out = [];
  for (const p of patterns) {
    const re = new RegExp(p, "giu");
    for (let m = re.exec(sentence);m !== null; m = re.exec(sentence)) {
      if (dateWord(m.groups?.["w"]))
        out.push({ at: m.index, end: m.index + m[0].length });
    }
  }
  const iso = new RegExp(`(?<!\\d)${day.ymd}(?!\\d)`, "u").exec(sentence);
  if (iso !== null)
    out.push({ at: iso.index, end: iso.index + day.ymd.length });
  const md = new RegExp(`(?<![\\d/])0?${String(day.mo)}/0?${String(day.d)}/(?:${String(day.y)}|${String(day.y % 100).padStart(2, "0")})(?!\\d)`, "u").exec(sentence);
  if (md !== null)
    out.push({ at: md.index, end: md.index + md[0].length });
  return out;
}
function weighSentence(sentence, days) {
  const none = { named: 0, at: Infinity, end: -1 };
  const years = [...sentence.matchAll(YEAR_WORD)].map((m) => Number(m[0]));
  let named = 0;
  let at = Infinity;
  let end = -1;
  for (const day of days) {
    if (years.length > 0 && !years.includes(day.y))
      continue;
    const ms = dayMatches(sentence, day);
    if (ms.length === 0)
      continue;
    named += 1;
    for (const m of ms) {
      at = Math.min(at, m.at);
      end = Math.max(end, m.end);
    }
  }
  return named === 0 ? none : { named, at, end };
}
function namesSomeDay(text) {
  const any = (re, group = "w") => {
    for (const m of text.matchAll(re))
      if (dateWord(m.groups?.[group]))
        return true;
    return false;
  };
  const day = String.raw`${String.raw`(?<![\d:$\u00A3\u20AC.,/#\p{L}-])`}0?\d{1,2}${ORD}${String.raw`(?![\d:%]|[.,]\d|\p{L}|-\p{L})`}`;
  return /(?<!\d)\d{4}-\d{2}-\d{2}(?!\d)/u.test(text) || any(new RegExp(`${day}(?:${RANGE_JOIN}${day})?\\s+(?:of\\s+)?(?<w>${ALL_MONTHS})\\.?(?!\\p{L})`, "giu")) || any(new RegExp(`(?<!\\p{L})(?<w>${ALL_MONTHS})\\.?\\s+(?:the\\s+)?${day}`, "giu")) || any(new RegExp(`(?<!\\p{L})(?<w>${ALL_WEEKDAYS})\\.?,?\\s+(?:the\\s+)?${day}`, "giu"));
}
function datedText(text) {
  return text.replace(/\n+Names: [^\n]*\s*$/u, "");
}
var flat = (s) => s.replace(/\s+/gu, " ").trim();
function bestNaming(text, days) {
  const all = sentencesOf(datedText(text), true);
  let best = null;
  for (let index = 0;index < all.length; index++) {
    const sentence = all[index] ?? "";
    const w = weighSentence(sentence, days);
    if (w.named > 0 && (best === null || w.named > best.named))
      best = { sentence, index, ...w };
  }
  return best;
}
function capDated(sentence, at, end) {
  const chars = [...sentence];
  if (chars.length <= DATED_LINE_CHARS)
    return sentence;
  const a = [...sentence.slice(0, at)].length;
  let start = 0;
  if (a > DATED_LINE_CHARS - 40) {
    start = Math.max(0, a - 30);
    const sp2 = chars.indexOf(" ", start);
    if (sp2 >= 0 && sp2 + 1 <= a)
      start = sp2 + 1;
  }
  const room = DATED_LINE_CHARS - (start > 0 ? 1 : 0);
  const window = chars.slice(start, start + room).join("");
  const from = Math.max(0, Math.min([...sentence.slice(0, end)].length - start, window.length) - 1);
  const tail = window.slice(from);
  const clause = /,|\s(?=and\s)/u.exec(tail.slice(1));
  const prefix = start > 0 ? "\u2026" : "";
  if (clause !== null) {
    const stop = from + 1 + clause.index + (clause[0] === "," ? 1 : 0);
    return `${prefix}${window.slice(0, stop).trimEnd()}`;
  }
  const sp = window.lastIndexOf(" ");
  return `${prefix}${(sp > from ? window.slice(0, sp) : window).trimEnd()}\u2026`;
}
function datedSentence(text, eventDate, title, options) {
  if (typeof text !== "string")
    return null;
  const r = options?.recurring;
  if (r !== undefined && r !== null && r !== false && r !== "")
    return null;
  const days = namedDays(eventDate);
  if (days === null)
    return null;
  const t = typeof title === "string" ? flat(title) : "";
  const lead = t.length > 0 ? t : sentencesOf(datedText(text))[0] ?? "";
  if (!namesSomeDay(lead) || weighSentence(lead, days).named > 0)
    return null;
  const hit = bestNaming(text, days);
  if (hit === null)
    return null;
  return capDated(hit.sentence, hit.at, hit.end);
}
var YEARLESS_AHEAD_DAYS = 120;
function daysAheadNamed(text, today) {
  if (typeof text !== "string" || !isDay(today) || text.length === 0)
    return [];
  const out = new Map;
  const day = `${NUM_LEAD}0?\\d{1,2}${ORD}${NUM_TAIL}`;
  const year = String.raw`(?:,?\s+(?<y>(?:19|20)\d{2})(?![\d-]))?`;
  const shapes = [
    new RegExp(`(?<!\\d)(?<iso>\\d{4}-\\d{2}-\\d{2})(?!\\d)`, "gu"),
    new RegExp(`${day}\\s+(?:of\\s+)?(?<w>${ALL_MONTHS})\\.?(?!\\p{L})${year}`, "giu"),
    new RegExp(`(?<!\\p{L})(?<w>${ALL_MONTHS})\\.?\\s+(?:the\\s+)?${day}${year}`, "giu")
  ];
  const limit = addDays(today, YEARLESS_AHEAD_DAYS);
  for (const sentence of sentencesOf(text, true)) {
    const years = [...sentence.matchAll(YEAR_WORD)].map((m) => m[0]);
    for (const re of shapes) {
      for (const m of sentence.matchAll(re)) {
        const iso = m.groups?.["iso"];
        if (iso === undefined && !dateWord(m.groups?.["w"]))
          continue;
        const words = m[0].trim();
        const read = readLooseDate(iso ?? words, today, "ahead");
        if (read === null || !isDay(read.text) || read.text <= today)
          continue;
        const stated = iso !== undefined || m.groups?.["y"] !== undefined;
        if (!stated && (read.text > limit || years.length > 0 && !years.includes(read.text.slice(0, 4))))
          continue;
        if (!out.has(read.text))
          out.set(read.text, words);
      }
    }
  }
  return [...out.entries()].sort((a, b) => a[0] < b[0] ? -1 : 1).map(([d, words]) => ({ day: d, words }));
}

// src/core/store/db.ts
import { existsSync as existsSync3 } from "fs";
import { createRequire } from "module";

// src/core/store/errors.ts
class StoreError extends Error {
  code;
  detail;
  constructor(code, detail = {}) {
    super(`${code} ${JSON.stringify(detail)}`);
    this.name = "StoreError";
    this.code = code;
    this.detail = detail;
  }
}
function isStoreError(e, code) {
  return e instanceof StoreError && (code === undefined || e.code === code);
}

// src/core/store/private.ts
import { chmodSync, existsSync as existsSync2, lstatSync, mkdirSync, readdirSync as readdirSync2, readlinkSync, realpathSync } from "fs";
import { homedir as homedir2 } from "os";
import { dirname as dirname2, join as join2, parse, resolve as resolve2 } from "path";

// src/core/store/paths.ts
import { existsSync, readdirSync, statSync } from "fs";
import { homedir } from "os";
import { basename, dirname, join, resolve, relative, isAbsolute } from "path";
var DATA_DIR_ENV = "COUNTERPARTS_DATA_DIR";
var REQUIRE_EXPLICIT_DIR_ENV = "COUNTERPARTS_REQUIRE_EXPLICIT_DIR";
var DEFAULT_DATA_DIR_NAME = ".counterparts";
var DEFAULT_STORE_SUBDIR = "store";
var SNAPSHOTS_DIR_NAME = "snapshots";
function defaultSnapshotsDir(storeDir) {
  const store = resolve(storeDir);
  if (basename(store) !== DEFAULT_STORE_SUBDIR)
    return null;
  return join(dirname(store), SNAPSHOTS_DIR_NAME);
}
var DATABASE_FILE = "counterparts.sqlite";
var FORBIDDEN_ROOT_NAMES = [".bansai", ".claude-engram"];
function forbiddenRoots() {
  const home = homedir();
  return FORBIDDEN_ROOT_NAMES.map((n) => resolve(join(home, n)));
}
function isPathSegment(s) {
  return typeof s === "string" && s.length > 0 && s.length <= 128 && /^[A-Za-z0-9_-]+$/.test(s);
}
function isWithin(parent, child) {
  const rel = relative(resolve(parent), resolve(child));
  return rel === "" || !rel.startsWith("..") && !isAbsolute(rel);
}
function assertSafeDataDir(dir) {
  const resolved = resolve(dir);
  for (const root of forbiddenRoots()) {
    if (isWithin(root, resolved)) {
      throw new StoreError("DATA_DIR_FORBIDDEN", { root });
    }
  }
  return resolved;
}
var EXPLICIT_DIR_ARMING_VALUES = ["1", "true", "on"];
var EXPLICIT_DIR_DISARMING_VALUES = ["0", "false", "off"];
function explicitDirSetting(env = process.env) {
  const value = (env[REQUIRE_EXPLICIT_DIR_ENV] ?? "").trim();
  if (value.length === 0)
    return { armed: false, malformed: null };
  const word = value.toLowerCase();
  if (EXPLICIT_DIR_ARMING_VALUES.includes(word))
    return { armed: true, value };
  if (EXPLICIT_DIR_DISARMING_VALUES.includes(word))
    return { armed: false, malformed: null };
  return { armed: false, malformed: value };
}
function explicitDirRequired(env = process.env) {
  const setting = explicitDirSetting(env);
  if (!setting.armed && setting.malformed !== null) {
    throw new StoreError("EXPLICIT_DIR_GUARD_MALFORMED", {
      guard: REQUIRE_EXPLICIT_DIR_ENV,
      value: setting.malformed,
      accepted: EXPLICIT_DIR_ARMING_VALUES.join("|"),
      off: EXPLICIT_DIR_DISARMING_VALUES.join("|")
    });
  }
  return setting.armed;
}
function explicitDirMalformedRefusal(value) {
  return `refused: ${REQUIRE_EXPLICIT_DIR_ENV} is set to '${value}', which this will not guess at \u2014 it arms on ` + `${EXPLICIT_DIR_ARMING_VALUES.join(", ")} and stands down on ${EXPLICIT_DIR_DISARMING_VALUES.join(", ")} ` + "(case and surrounding whitespace ignored), and a safety guard fails closed on anything else. " + "Unset it, set it to 1, or set it to 0.";
}
function describeGuardRefusal(err, remedy) {
  if (isStoreError(err, "IMPLICIT_DEFAULT_DIR_REFUSED")) {
    return `refused: ${String(err.detail["guard"])} and no store was named, so this would have opened the ` + `default data dir, ${String(err.detail["dir"])} \u2014 on a machine with an install, somebody's live ` + `memory. ${remedy}`;
  }
  if (isStoreError(err, "EXPLICIT_DIR_GUARD_MALFORMED")) {
    return explicitDirMalformedRefusal(String(err.detail["value"]));
  }
  return null;
}
function defaultDataDir() {
  return join(homedir(), DEFAULT_DATA_DIR_NAME, DEFAULT_STORE_SUBDIR);
}
function dataDir(env = process.env) {
  const fromEnv = env[DATA_DIR_ENV];
  if (fromEnv && fromEnv.trim().length > 0)
    return assertSafeDataDir(fromEnv);
  const fallback = defaultDataDir();
  const setting = explicitDirSetting(env);
  if (setting.armed) {
    throw new StoreError("IMPLICIT_DEFAULT_DIR_REFUSED", {
      guard: `${REQUIRE_EXPLICIT_DIR_ENV}=${setting.value}`,
      dir: fallback,
      remedy: `name the store: pass dir (--dir on a command line, "dataDir" in a host configuration), or set ${DATA_DIR_ENV}`
    });
  }
  explicitDirRequired(env);
  return assertSafeDataDir(fallback);
}
var MEANT_DIR = ["dataDir", "storeDir", "directory", "folder", "path"];
function named(v) {
  if (typeof v === "string") {
    if (v.trim().length === 0)
      return "a blank string";
    return /^(~|\.{1,2})?\/[^\n]*$/.test(v) ? `the string ${JSON.stringify(v.slice(0, 120))}` : `a string of ${v.length} characters`;
  }
  if (v === null || v === undefined)
    return String(v);
  return Array.isArray(v) ? "a list" : typeof v === "object" ? "an object" : `a ${typeof v}`;
}
function chosenDir(opts) {
  const refuse = (passed) => {
    throw new StoreError("DIR_ARGUMENT_REFUSED", { passed, remedy: 'name the folder: { dir: "/a/folder" }, or leave dir out for the default store' });
  };
  if (typeof opts !== "object" || opts === null || Array.isArray(opts))
    return refuse(`${named(opts)} instead of options`);
  if ("dir" in opts) {
    const dir = opts.dir;
    return typeof dir === "string" && dir.trim().length > 0 ? assertSafeDataDir(dir) : refuse(`dir: ${named(dir)}`);
  }
  const meant = MEANT_DIR.find((k) => (k in opts));
  if (meant !== undefined)
    return refuse(`${meant}, which is not an option`);
  return assertSafeDataDir(dataDir());
}
var LAYOUT = [
  {
    name: DATABASE_FILE,
    match: "prefix",
    backup: true,
    why: "Box 2 \u2014 the canonical database. The memories themselves live here since the floor (schema v6): bodies, their archived versions, and every structured field. Backed up as a database, never rebuilt."
  },
  {
    name: "cache",
    match: "exact",
    backup: false,
    why: "Box 3 \u2014 rebuildable embeddings/FTS. Never backed up; its loss is a re-index."
  },
  {
    name: "spans",
    match: "exact",
    backup: false,
    why: "remember/'s capture buffer: conversation text awaiting its write-up, kept 3 days after that (never more than 14). Never backed up: backups never hold conversation text (Mike, 2026-10-13)."
  },
  {
    name: "journal",
    match: "exact",
    backup: false,
    why: "The counterpart's diary, ALSO written as markdown files as each chapter lands (owner, 2026-09-17 \xA715 item 9) \u2014 a COPY, kept because plain files outlive the system that wrote them. The chapters themselves are rows like every other memory, so this directory is derived: it is not backed up, and a restored store regenerates every file from its rows at the next boundary. Deliberately excluded rather than merely absent: copying it put removed episodes' words into every rotating snapshot as plain greppable markdown (f6f7 review MAJOR-5)."
  },
  {
    name: "sessions",
    match: "exact",
    backup: false,
    why: "adapters/sessions.ts \u2014 the live-session registry a host's hooks leave for its tools, plus the notes one process leaves another inside it: adapters/expansions.ts' handle log and associate/pending.ts' co-activation deltas (sessions/association/). Host state, not memory: no content, and its loss costs a lazy bind or one pass's reinforcement, never a memory. New state of that kind goes INSIDE this directory rather than beside it, because `assertLayout()` runs in the store's constructor and a store opened by code that predates the name would refuse to open at all."
  }
];
function isDatabaseSidecar(name) {
  return name.endsWith("-shm");
}
function holdsNoData(path) {
  if (isDatabaseSidecar(path))
    return true;
  if (!path.endsWith("-wal"))
    return false;
  try {
    return statSync(path).size === 0;
  } catch {
    return true;
  }
}
function classifyTopLevel(name) {
  return LAYOUT.find((e) => e.match === "exact" ? e.name === name : name.startsWith(e.name));
}
function assertLayoutClassified(names) {
  for (const name of names) {
    if (!classifyTopLevel(name)) {
      throw new StoreError("LAYOUT_UNCLASSIFIED", { name });
    }
  }
}
var paths = {
  operational: (dir) => join(dir, DATABASE_FILE),
  cacheDir: (dir) => join(dir, "cache"),
  cache: (dir) => join(dir, "cache", "cache.sqlite")
};
var PRE_ROWS_MARKERS = ["operational.sqlite", "prose", "versions"];
var PRE_ROWS_READABLE_BY = "floor/v5-last";
function preRowsMarkersIn(dir) {
  const found = PRE_ROWS_MARKERS.filter((name) => existsSync(join(dir, name)));
  let entries = [];
  try {
    entries = readdirSync(dir);
  } catch {
    return found;
  }
  for (const entry of entries) {
    const lower = entry.toLowerCase();
    if (!PRE_ROWS_MARKERS.some((m) => lower.startsWith(`${m}-`)))
      continue;
    if (!found.includes(entry))
      found.push(entry);
  }
  return found;
}
function preRowsLeftoversAreEmpty(dir) {
  const holdsAFile = (at) => {
    let names;
    try {
      names = readdirSync(at);
    } catch {
      return false;
    }
    for (const name of names) {
      const full = join(at, name);
      try {
        if (statSync(full).isDirectory() ? holdsAFile(full) : true)
          return true;
      } catch {}
    }
    return false;
  };
  return !["prose", "versions"].some((d) => holdsAFile(join(dir, d)));
}
function describePreRowsRefusal(err, remedy) {
  if (!isStoreError(err, "STORE_PRE_ROWS"))
    return null;
  const detail = err.detail;
  const dir = typeof detail["dir"] === "string" ? detail["dir"] : String(detail["path"] ?? "");
  const found = String(detail["found"] ?? "");
  const own = typeof detail["remedy"] === "string" ? detail["remedy"] : null;
  const shape = detail["reason"] === "no-body-column";
  const what = shape ? `it is a schema v${found} database under this build's own filename` : `it keeps its memories in files (${found})`;
  return `refused: ${dir} was written before this build's floor \u2014 ${what}, ` + `and this build keeps them in the database. NOTHING WAS TOUCHED. ` + (own ?? `The build that reads it is tagged ${PRE_ROWS_READABLE_BY}: check it out ` + `(git checkout ${PRE_ROWS_READABLE_BY}) to open this store, or name a store this build wrote.`) + ` ${remedy}`;
}

// src/core/store/private.ts
var PRIVATE_DIR_MODE = 448;
var PRIVATE_FILE_MODE = 384;
var OPEN_BITS = 63;
var SPECIAL_BITS = 3584;
function chmodQuiet(path, mode, chmod = chmodSync) {
  try {
    chmod(path, mode);
    return true;
  } catch {
    return false;
  }
}
function mkdirPrivate(dir, chmod = chmodSync) {
  const target = resolve2(dir);
  const created = [];
  let head = target;
  while (!existsSync2(head)) {
    danglingLink(head);
    created.push(head);
    const up = dirname2(head);
    if (up === head)
      break;
    head = up;
  }
  mkdirSync(target, { recursive: true, mode: PRIVATE_DIR_MODE });
  for (const d of created)
    chmodQuiet(d, PRIVATE_DIR_MODE, chmod);
}
function danglingLink(path) {
  let target;
  try {
    if (!lstatSync(path).isSymbolicLink())
      return;
    target = readlinkSync(path);
  } catch {
    return;
  }
  const where = resolve2(dirname2(path), target);
  throw new Error(`${path} is a symbolic link to ${where}, which is not there. ` + `Make that directory (mkdir -p "${where}") or remove the link (rm "${path}"), then run this again.`);
}
function isOpen(path) {
  try {
    const st = lstatSync(path);
    if (st.isSymbolicLink())
      return false;
    if ((st.mode & SPECIAL_BITS) !== 0)
      return false;
    return (st.mode & OPEN_BITS) !== 0;
  } catch {
    return false;
  }
}
function realRoot(path) {
  try {
    return realpathSync(path);
  } catch {
    return resolve2(path);
  }
}
var SNAPSHOT_ENTRY_NAMES = [
  /^\d{4}-\d{2}-\d{2}T\d{2}-\d{2}-\d{2}-\d{3}Z$/,
  /^\d{4}-\d{2}-\d{2}T\d{2}-\d{2}-\d{2}-\d{3}Z-pre-migration-v[0-9A-Za-z]+-to-v[0-9A-Za-z]+$/,
  /^\.partial-\d{4}-\d{2}-\d{2}T\d{2}-\d{2}-\d{2}-\d{3}Z-\d+$/,
  /^\.taking-\d{4}-\d{2}-\d{2}$/
];
function closableDir(dir, home = homedir2()) {
  const h = realRoot(home);
  const d = realRoot(dir);
  if (d === h || isWithin(d, h))
    return false;
  try {
    const st = lstatSync(d);
    if (!st.isDirectory())
      return false;
    if ((st.mode & 2) !== 0 || (st.mode & SPECIAL_BITS) !== 0)
      return false;
    const uid = typeof process.getuid === "function" ? process.getuid() : null;
    return uid === null || st.uid === uid;
  } catch {
    return false;
  }
}
function snapshotsDirRoots(snapshotsDir, storeDir, home = homedir2()) {
  const none = { only: [], recursive: [] };
  const real = realRoot(snapshotsDir);
  const store = realRoot(storeDir);
  const h = realRoot(home);
  try {
    assertSafeDataDir(snapshotsDir);
    assertSafeDataDir(real);
  } catch {
    return none;
  }
  if (real === parse(real).root || real === h || isWithin(real, h))
    return none;
  if (isWithin(store, real) || isWithin(real, store))
    return none;
  let names;
  try {
    if (!lstatSync(real).isDirectory())
      return none;
    names = readdirSync2(real);
  } catch {
    return none;
  }
  const recursive = [];
  let foreign = 0;
  for (const name of names) {
    if (!SNAPSHOT_ENTRY_NAMES.some((re) => re.test(name))) {
      foreign += 1;
      continue;
    }
    const path = join2(real, name);
    try {
      if (lstatSync(path).isSymbolicLink())
        continue;
    } catch {
      continue;
    }
    recursive.push(path);
  }
  return { only: foreign === 0 && closableDir(real, h) ? [real] : [], recursive };
}
function storeRoots(storeDir, snapshotsDir, home) {
  const store = realRoot(storeDir);
  if (snapshotsDir === undefined || snapshotsDir === null)
    return { recursive: [store] };
  const snaps = snapshotsDirRoots(snapshotsDir, storeDir, home);
  return { only: snaps.only, recursive: [store, ...snaps.recursive] };
}
function rootsNeedTightening(roots, files = []) {
  return [...roots.only ?? [], ...roots.recursive, ...files].some((p) => isOpen(p));
}
function storeNeedsTightening(storeDir, snapshotsDir) {
  const roots = storeRoots(storeDir, snapshotsDir);
  return rootsNeedTightening(roots, [join2(roots.recursive[0] ?? storeDir, DATABASE_FILE)]);
}
function tightenRoots(roots, chmod = chmodSync) {
  let tightened = 0;
  const skipped = [];
  const fix = (path, mode) => {
    if ((mode & OPEN_BITS) === 0)
      return;
    if ((mode & SPECIAL_BITS) !== 0)
      return;
    if (chmodQuiet(path, mode & 4095 & ~OPEN_BITS, chmod))
      tightened += 1;
    else
      skipped.push(path);
  };
  const walk = (path, recurse) => {
    let st;
    try {
      st = lstatSync(path);
    } catch {
      return;
    }
    if (st.isSymbolicLink())
      return;
    if (st.isDirectory()) {
      fix(path, st.mode);
      if (!recurse)
        return;
      let names = [];
      try {
        names = readdirSync2(path);
      } catch {
        return;
      }
      for (const name of names)
        walk(join2(path, name), true);
      return;
    }
    if (st.isFile())
      fix(path, st.mode);
  };
  for (const p of roots.only ?? [])
    walk(p, false);
  for (const p of roots.recursive)
    walk(p, true);
  return { tightened, skipped };
}
function tightenStore(storeDir, snapshotsDir, chmod = chmodSync) {
  return tightenRoots(storeRoots(storeDir, snapshotsDir), chmod);
}

// src/core/store/db.ts
var require_ = createRequire(new URL("../core/store/db.ts", import.meta.url).href);
function runtimeIsBun() {
  return typeof globalThis.Bun !== "undefined";
}
function readImmutable(path, look) {
  const uri = `file:${encodeURI(path).replace(/\?/g, "%3F").replace(/#/g, "%23")}?mode=ro&immutable=1`;
  let raw;
  if (runtimeIsBun()) {
    const { Database, constants } = require_("bun:sqlite");
    raw = new Database(uri, (constants["SQLITE_OPEN_READONLY"] ?? 1) | (constants["SQLITE_OPEN_URI"] ?? 64));
  } else {
    const { DatabaseSync } = nodeSqlite();
    raw = new DatabaseSync(uri, { readOnly: true });
  }
  const made = [];
  try {
    return look((sql) => {
      const st = raw.prepare(sql);
      made.push(st);
      return st.all();
    });
  } finally {
    for (const st of made)
      st.finalize?.();
    raw.close();
  }
}
function dropTriggersAndViews(path) {
  const { raw } = openRaw(path);
  const made = [];
  try {
    const st = raw.prepare("SELECT type, name FROM sqlite_master WHERE type IN ('trigger', 'view')");
    made.push(st);
    const rows = st.all();
    for (const r of rows)
      raw.exec(`DROP ${r.type === "view" ? "VIEW" : "TRIGGER"} IF EXISTS "${r.name.replace(/"/g, '""')}"`);
  } finally {
    for (const st of made)
      st.finalize?.();
    raw.close();
  }
}
function openRaw(path) {
  if (runtimeIsBun()) {
    try {
      const { Database } = require_("bun:sqlite");
      return { raw: new Database(path, { create: true }), driver: "bun:sqlite" };
    } catch (cause) {
      throw new StoreError("SQLITE_UNAVAILABLE", {
        driver: "bun:sqlite",
        reason: String(cause.message ?? cause)
      });
    }
  }
  try {
    const { DatabaseSync } = nodeSqlite();
    return { raw: new DatabaseSync(path), driver: "node:sqlite" };
  } catch (cause) {
    throw new StoreError("SQLITE_UNAVAILABLE", {
      driver: "node:sqlite",
      nodeVersionFloor: "22.15",
      running: process.versions.node,
      reason: String(cause.message ?? cause)
    });
  }
}
function nodeSqlite() {
  const builtin = process.getBuiltinModule;
  const mod = typeof builtin === "function" ? builtin.call(process, "node:sqlite") : require_("node:sqlite");
  const sqlite = mod ?? (typeof builtin === "function" ? require_("node:sqlite") : null);
  if (sqlite === null || sqlite === undefined || typeof sqlite.DatabaseSync !== "function") {
    throw new Error(`Node ${process.versions.node} did not load node:sqlite`);
  }
  return { DatabaseSync: sqlite.DatabaseSync };
}
function norm(params) {
  return params.map((p) => {
    if (p === undefined)
      return null;
    if (typeof p === "boolean")
      return p ? 1 : 0;
    return p;
  });
}
var BUSY_TIMEOUT_MS = 5000;
function convertToWal(db) {
  const current = db.get("PRAGMA journal_mode")?.journal_mode;
  if (current !== undefined && current.toLowerCase() === "wal")
    return;
  try {
    db.get("PRAGMA journal_mode = WAL");
  } catch (err) {
    if (!isLocked(err))
      throw err;
  }
}
function isLocked(err) {
  const code = err?.code;
  if (typeof code === "string" && (code.startsWith("SQLITE_BUSY") || code.startsWith("SQLITE_LOCKED"))) {
    return true;
  }
  const message = String(err?.message ?? err);
  return message.includes("database is locked") || message.includes("database table is locked");
}
function isUnreadableDatabase(err) {
  const e = err;
  const code = e?.code;
  if (typeof code === "string" && (code.startsWith("SQLITE_NOTADB") || code.startsWith("SQLITE_CORRUPT") || code === "SQLITE_IOERR_SHORT_READ")) {
    return true;
  }
  const n = typeof e?.errcode === "number" ? e.errcode : -1;
  if ((n & 255) === 26 || (n & 255) === 11 || n === 522)
    return true;
  const message = String(err?.message ?? err);
  return message.includes("file is not a database") || message.includes("database disk image is malformed");
}
function journalModeOf(path) {
  if (!existsSync3(path))
    return "absent";
  const db = openDb(path);
  try {
    return db.get("PRAGMA journal_mode")?.journal_mode ?? "unknown";
  } finally {
    db.close();
  }
}
function foldWal(db) {
  try {
    db.exec("PRAGMA busy_timeout = 0");
    const row = db.get("PRAGMA wal_checkpoint(TRUNCATE)");
    if (row === undefined)
      return { busy: true, log: -1, checkpointed: -1, error: "no row" };
    const at = Object.values(row);
    const busy = row["busy"] ?? at[0];
    const log = row["log"] ?? at[1];
    const checkpointed = row["checkpointed"] ?? at[2];
    return { busy: busy !== 0, log: Number(log ?? -1), checkpointed: Number(checkpointed ?? -1) };
  } catch (err) {
    const code = err?.code;
    return {
      busy: isLocked(err),
      log: -1,
      checkpointed: -1,
      error: typeof code === "string" ? code : String(err?.message ?? err)
    };
  } finally {
    try {
      db.exec(`PRAGMA busy_timeout = ${BUSY_TIMEOUT_MS}`);
    } catch {}
  }
}
function wroteOn(db) {
  try {
    return (db.get("SELECT total_changes() AS n")?.n ?? 0) > 0;
  } catch {
    return false;
  }
}
function openDb(path, opts = {}) {
  const minted = path !== ":memory:" && path !== "" && !path.startsWith("file:") && !existsSync3(path);
  const { raw, driver } = openRaw(path);
  if (minted && existsSync3(path))
    chmodQuiet(path, PRIVATE_FILE_MODE);
  let depth = 0;
  let savepointSeq = 0;
  const TABLE_CHANGE = /\b(?:ALTER|DROP)\s+TABLE\b/i;
  const STATEMENT_CACHE_MAX = 512;
  const statements = new Map;
  let closed = false;
  const finalizeAll = () => {
    for (const st of statements.values()) {
      try {
        st.finalize?.();
      } catch {}
    }
    statements.clear();
  };
  const open = () => {
    if (closed)
      throw new StoreError("DB_CLOSED", { path });
  };
  const exec = (sql) => {
    open();
    try {
      raw.exec(sql);
    } finally {
      if (TABLE_CHANGE.test(sql))
        finalizeAll();
    }
  };
  const statementFor = (sql) => {
    open();
    let st = statements.get(sql);
    if (st === undefined) {
      st = raw.prepare(sql);
      if (statements.size >= STATEMENT_CACHE_MAX)
        finalizeAll();
      statements.set(sql, st);
    }
    return st;
  };
  const prepare = (sql) => {
    statementFor(sql);
    return {
      run: (...p) => {
        try {
          statementFor(sql).run(...norm(p));
        } finally {
          if (TABLE_CHANGE.test(sql))
            finalizeAll();
        }
      },
      get: (...p) => statementFor(sql).get(...norm(p)) ?? undefined,
      all: (...p) => statementFor(sql).all(...norm(p)) ?? []
    };
  };
  const db = {
    path,
    driver,
    exec,
    prepare,
    run: (sql, ...p) => prepare(sql).run(...p),
    get: (sql, ...p) => prepare(sql).get(...p),
    all: (sql, ...p) => prepare(sql).all(...p),
    transaction(fn) {
      const outer = depth === 0;
      const name = `cp_sp_${++savepointSeq}`;
      exec(outer ? "BEGIN IMMEDIATE" : `SAVEPOINT ${name}`);
      depth += 1;
      try {
        const result = fn();
        exec(outer ? "COMMIT" : `RELEASE ${name}`);
        return result;
      } catch (err) {
        try {
          if (outer)
            exec("ROLLBACK");
          else {
            exec(`ROLLBACK TO ${name}`);
            exec(`RELEASE ${name}`);
          }
        } catch {}
        throw err;
      } finally {
        depth -= 1;
      }
    },
    close: () => {
      if (closed)
        return;
      closed = true;
      finalizeAll();
      raw.close();
    }
  };
  exec(`PRAGMA busy_timeout = ${String(opts.busyTimeoutMs ?? BUSY_TIMEOUT_MS)}`);
  exec("PRAGMA foreign_keys = ON");
  exec("PRAGMA secure_delete = FAST");
  if (opts.wal === true)
    convertToWal(db);
  if (opts.walPages !== undefined)
    exec(`PRAGMA wal_autocheckpoint = ${String(Math.trunc(opts.walPages))}`);
  exec("PRAGMA synchronous = FULL");
  return db;
}

// src/core/store/pre-migration.ts
import { existsSync as existsSync4, lstatSync as lstatSync2, readdirSync as readdirSync3, realpathSync as realpathSync2, renameSync, statSync as statSync2 } from "fs";
import { basename as basename2, dirname as dirname3, join as join3, resolve as resolve3 } from "path";
var PRE_MIGRATION_TAG = "pre-migration";
var PRE_MIGRATION_NAME_RE = /^\d{4}-\d{2}-\d{2}T\d{2}-\d{2}-\d{2}-\d{3}Z-pre-migration-v[0-9A-Za-z]+-to-v[0-9A-Za-z]+$/;
function preMigrationVersions(name) {
  if (!PRE_MIGRATION_NAME_RE.test(name))
    return null;
  const m = /-pre-migration-v([0-9A-Za-z]+)-to-v([0-9A-Za-z]+)$/.exec(name);
  return m === null ? null : { from: m[1] ?? "", to: m[2] ?? "" };
}
function stampForName(stamp) {
  const clean = stamp.replace(/[^0-9A-Za-z]/g, "");
  return clean.length > 0 ? clean : "unknown";
}
function preMigrationName(at, from, to) {
  const instant = new Date(at).toISOString().replace(/[:.]/g, "-");
  return `${instant}-${PRE_MIGRATION_TAG}-v${stampForName(from)}-to-v${stampForName(String(to))}`;
}
function vacuumInto(source, destination) {
  if (!existsSync4(source))
    return { ok: false, error: "no canonical database at source" };
  if (existsSync4(destination)) {
    return { ok: false, error: `destination already exists: ${destination}` };
  }
  let db;
  try {
    db = openDb(source);
    db.exec(`VACUUM INTO '${destination.replace(/'/g, "''")}'`);
    chmodQuiet(destination, PRIVATE_FILE_MODE);
    return { ok: true };
  } catch (err) {
    return { ok: false, error: String(err.message ?? err) };
  } finally {
    db?.close();
  }
}
function realpathDeep(path) {
  const resolved = resolve3(path);
  let head = resolved;
  const tail = [];
  for (;; ) {
    try {
      lstatSync2(head);
      const real = realpathSync2(head);
      return tail.length === 0 ? real : join3(real, ...tail);
    } catch {
      const parent = dirname3(head);
      if (parent === head)
        return resolved;
      tail.unshift(basename2(head));
      head = parent;
    }
  }
}
function preMigrationDir(dbPath, configured) {
  if (configured !== undefined && configured.trim().length > 0)
    return resolve3(configured);
  return defaultSnapshotsDir(dirname3(dbPath));
}
function assertPreMigrationTarget(dbPath, dir) {
  if (dir === null) {
    throw new Error("there is no snapshots directory for a store outside the usual <base>/store layout; name one (the snapshotsDir option, or snapshots.dir in the host configuration)");
  }
  const storeDir = realpathDeep(dirname3(dbPath));
  assertSafeDataDir(dir);
  const real = realpathDeep(dir);
  assertSafeDataDir(real);
  for (const root of forbiddenRoots()) {
    if (isWithin(realpathDeep(root), real))
      throw new Error(`refusing a snapshots directory inside ${root}`);
  }
  if (isWithin(storeDir, real))
    throw new Error(`the snapshots directory is inside the store: ${real}`);
  if (isWithin(real, storeDir))
    throw new Error(`the snapshots directory contains the store: ${real}`);
  return real;
}
function snapshotBeforeMigration(input) {
  const dir = assertPreMigrationTarget(input.dbPath, input.dir);
  const now = Date.now();
  const earlier = input.reuse === false ? null : reusableCopy(dir, input.dbPath, input.from, input.to, now);
  if (earlier !== null)
    return { name: earlier, reused: true };
  const name = preMigrationName(now, input.from, input.to);
  const instant = new Date(now).toISOString().replace(/[:.]/g, "-");
  const partial = join3(dir, `.partial-${instant}-${String(process.pid)}`);
  mkdirPrivate(partial);
  const copy = vacuumInto(input.dbPath, join3(partial, DATABASE_FILE));
  if (!copy.ok)
    throw new Error(copy.error);
  const bad = checkCopy(join3(partial, DATABASE_FILE), input.from);
  if (bad !== null)
    throw new Error(bad);
  renameSync(partial, join3(dir, name));
  return { name, reused: false };
}
function reusableCopy(dir, dbPath, from, to, now) {
  let names;
  try {
    names = readdirSync3(dir);
  } catch {
    return null;
  }
  const want = { from: stampForName(from), to: stampForName(String(to)) };
  const today = utcDate(now);
  const wal = `${dbPath}-wal`;
  const lastWrite = Math.max(mtimeOf(dbPath), sizeOf(wal) > 0 ? mtimeOf(wal) : 0);
  const candidates = names.filter((n) => {
    const v = preMigrationVersions(n);
    return v !== null && v.from === want.from && v.to === want.to;
  }).sort().reverse();
  for (const name of candidates) {
    try {
      if (statSync2(join3(dir, name, DATABASE_FILE)).size === 0)
        continue;
    } catch {
      continue;
    }
    if (name.slice(0, 10) === today)
      return name;
    const taken = instantOf(name);
    if (taken !== null && lastWrite < taken)
      return name;
  }
  return null;
}
function mtimeOf(path) {
  try {
    return statSync2(path).mtimeMs;
  } catch {
    return 0;
  }
}
function sizeOf(path) {
  try {
    return statSync2(path).size;
  } catch {
    return 0;
  }
}
function instantOf(name) {
  const m = /^(\d{4}-\d{2}-\d{2})T(\d{2})-(\d{2})-(\d{2})-(\d{3})Z/.exec(name);
  if (m === null)
    return null;
  const at = Date.parse(`${m[1]}T${m[2]}:${m[3]}:${m[4]}.${m[5]}Z`);
  return Number.isFinite(at) ? at : null;
}
function checkCopy(path, from) {
  let db;
  try {
    db = openDb(path);
    const row = db.get("PRAGMA quick_check");
    const verdict = row === undefined ? null : Object.values(row)[0];
    if (verdict !== "ok")
      return `the copy did not verify: ${verdict ?? "no answer"}`;
    const stamp = db.get("SELECT value FROM meta WHERE key = 'schemaVersion'")?.value;
    return stamp === from ? null : `the copy carries schema ${stamp ?? "none"}, expected ${from}`;
  } catch (err) {
    return `the copy would not open: ${String(err.message ?? err)}`;
  } finally {
    try {
      db?.close();
    } catch {}
  }
}

// src/core/store/operational.ts
var SCHEMA_VERSION = 15;
var SHIPPED_STORE_FORMAT = 15;
var OBSERVER_READ_FLOOR = 11;
var DEFAULT_RETENTION_DAYS = 90;
var SHORT_RETENTION_DAYS = 30;
var SHORT_RETENTION_NAMES = ["recall.decision", "recall.credit", "recall.rated"];
var EVENTS_ROLLED_EVENT = "events.rolled";
var CARD_TOMBSTONE_PREFIX = "removal.card.";
function rowTombstoned(row) {
  return row.body === "" && row.content_hash === "";
}
var DDL = [
  `CREATE TABLE IF NOT EXISTS meta (
     key   TEXT PRIMARY KEY,
     value TEXT NOT NULL
   )`,
  `CREATE TABLE IF NOT EXISTS memories (
     id                TEXT PRIMARY KEY,
     type              TEXT NOT NULL,
     kind              TEXT NOT NULL,
     band              TEXT NOT NULL,
     band_day          INTEGER NOT NULL,
     novelty           REAL,
     relevance         REAL NOT NULL,
     emotional         REAL NOT NULL,
     predictive        REAL NOT NULL,
     claimed           REAL,
     birth_day         INTEGER NOT NULL,
     uses              REAL NOT NULL DEFAULT 0,
     last_used_day     INTEGER NOT NULL,
     reinforced_days   INTEGER NOT NULL DEFAULT 0,
     consolidated      INTEGER NOT NULL DEFAULT 0,
     promoted_identity INTEGER NOT NULL DEFAULT 0,
     protected         INTEGER NOT NULL DEFAULT 0,
     pressure          REAL NOT NULL DEFAULT 0,
     last_challenged_day INTEGER,
     archived          INTEGER NOT NULL DEFAULT 0,
     archived_reason   TEXT,
     superseded_by     TEXT REFERENCES memories(id),
     revision          INTEGER NOT NULL DEFAULT 0,
     content_hash      TEXT NOT NULL,
     learned_on        TEXT NOT NULL,
     happened_on       TEXT,
     source            TEXT,
     origin_session    TEXT,
     origin_scope      TEXT,
     origin_ref        TEXT,
     -- v6: the memory itself. prose_path is gone; there is no file.
     title             TEXT,
     body              TEXT NOT NULL,
     -- The payload's meta, VERBATIM JSON. One column, not columns: 28 distinct
     -- keys are in use across src/ and tools/, the set is open, and contract \xA73's
     -- "unrecognized fields survive parse -> serialize untouched" (G6, v1's named
     -- incident) is satisfied for free by storing the text as given.
     meta              TEXT NOT NULL DEFAULT '{}',
     created_at        INTEGER,
     updated_at        INTEGER,
     model             TEXT,
     event_date        TEXT,
     legacy            INTEGER NOT NULL DEFAULT 0,
     returns           REAL NOT NULL DEFAULT 0,
     return_days       INTEGER NOT NULL DEFAULT 0,
     first_return_day  INTEGER,
     last_return_day   INTEGER,
     last_dream_day    INTEGER,
     about             TEXT,
     about_by          TEXT,
     fade              REAL NOT NULL DEFAULT 1,
     occurred_on       TEXT,
     said_by           TEXT,
     status            TEXT,
     next_change_day   INTEGER,
     dream_shown_day   INTEGER,
     subject_kind      TEXT,
     birth_route       TEXT,
     confidence        REAL,
     birth_salience    REAL
   )`,
  `CREATE INDEX IF NOT EXISTS memories_band ON memories (band, archived)`,
  `CREATE INDEX IF NOT EXISTS memories_kind ON memories (kind, archived)`,
  `CREATE TABLE IF NOT EXISTS versions (
     memory_id    TEXT NOT NULL REFERENCES memories(id),
     seq          INTEGER NOT NULL,
     reason       TEXT NOT NULL,
     version_day  INTEGER NOT NULL,
     archived_at  INTEGER NOT NULL,
     content_hash TEXT NOT NULL,
     successor_id TEXT REFERENCES memories(id),
     -- v6: the archived words themselves, where path used to name a file.
     title        TEXT,
     body         TEXT NOT NULL,
     meta         TEXT NOT NULL DEFAULT '{}',
     -- The two PROVENANCE dates as they stood in this version. Not in the floor
     -- plan; added because the code disagreed with it. revise({learnedOn}) is
     -- a change to canonical content and keeps its prior version like any other
     -- (see index.ts#revise), and with the dates taken from the LIVE row instead a
     -- corrected date would have silently rewritten every version behind it.
     learned_on   TEXT NOT NULL DEFAULT '',
     happened_on  TEXT,
     -- v7: the archived words' own moment (the head's updated_at, else its
     -- created_at, when they were archived \u2014 archived_at is when they STOPPED
     -- being current), the model that wrote them, and their event date.
     created_at   INTEGER,
     model        TEXT,
     event_date   TEXT,
     occurred_on  TEXT,
     said_by      TEXT,
     status       TEXT,
     PRIMARY KEY (memory_id, seq)
   )`,
  `CREATE TABLE IF NOT EXISTS edges (
     src      TEXT NOT NULL REFERENCES memories(id),
     dst      TEXT NOT NULL REFERENCES memories(id),
     weight   REAL NOT NULL,
     last_day INTEGER NOT NULL,
     -- v7 moments: first linked, last re-weighted.
     created_at INTEGER,
     updated_at INTEGER,
     -- v13 (pre-provisioned for Group 4): what laid the link, and how often
     -- it was reinforced since.
     source     TEXT,
     reinforced INTEGER NOT NULL DEFAULT 0,
     PRIMARY KEY (src, dst)
   )`,
  `CREATE TABLE IF NOT EXISTS prospective (
     memory_id      TEXT NOT NULL REFERENCES memories(id),
     window_key     TEXT NOT NULL,
     event_date     TEXT NOT NULL,
     precision      TEXT NOT NULL,
     state          TEXT NOT NULL,
     fires          INTEGER NOT NULL DEFAULT 0,
     last_fired_day INTEGER,
     -- v7 moments: window first recorded, last changed state.
     created_at     INTEGER,
     updated_at     INTEGER,
     PRIMARY KEY (memory_id, window_key)
   )`,
  `CREATE TABLE IF NOT EXISTS feelings (
     id          TEXT PRIMARY KEY,
     memory_id   TEXT NOT NULL REFERENCES memories(id),
     whose       TEXT NOT NULL,
     core        TEXT NOT NULL,
     emotion     TEXT NOT NULL,
     other_word  TEXT,
     strength    REAL NOT NULL,
     beneath_id  TEXT REFERENCES feelings(id),
     carried_by  TEXT NOT NULL DEFAULT '',
     model       TEXT,
     created_at  INTEGER NOT NULL,
     updated_at  INTEGER NOT NULL,
     source      TEXT,
     recorded_later TEXT,
     valence     REAL,
     core_v10    TEXT,
     emotion_v10 TEXT,
     recorded_day INTEGER
   )`,
  `CREATE INDEX IF NOT EXISTS feelings_memory ON feelings (memory_id)`,
  `CREATE TABLE IF NOT EXISTS traits (
     id          TEXT PRIMARY KEY,
     memory_id   TEXT NOT NULL REFERENCES memories(id),
     axis        TEXT NOT NULL,
     toward      TEXT NOT NULL,
     strength    REAL NOT NULL,
     carried_by  TEXT NOT NULL DEFAULT '',
     source      TEXT,
     model       TEXT,
     created_at  INTEGER NOT NULL,
     updated_at  INTEGER NOT NULL
   )`,
  `CREATE INDEX IF NOT EXISTS traits_memory ON traits (memory_id)`,
  `CREATE TABLE IF NOT EXISTS returns (
     memory_id  TEXT NOT NULL REFERENCES memories(id),
     day        INTEGER NOT NULL,
     source     TEXT NOT NULL,
     weight     REAL NOT NULL,
     gap        INTEGER NOT NULL,
     dream_id   TEXT,
     at         INTEGER NOT NULL,
     session    TEXT,
     PRIMARY KEY (memory_id, day, source)
   )`,
  `CREATE INDEX IF NOT EXISTS returns_at ON returns (at)`,
  `CREATE INDEX IF NOT EXISTS returns_dream ON returns (dream_id) WHERE dream_id IS NOT NULL`,
  `CREATE TABLE IF NOT EXISTS wake_display (
     memory_id      TEXT PRIMARY KEY REFERENCES memories(id),
     lane           TEXT NOT NULL,
     first_day      INTEGER NOT NULL,
     shown_day      INTEGER NOT NULL,
     closed_day     INTEGER,
     load           REAL NOT NULL DEFAULT 0,
     ever_day       INTEGER NOT NULL,
     ever_uses      REAL NOT NULL DEFAULT 0,
     ever_last_used INTEGER NOT NULL,
     updated_at     INTEGER NOT NULL
   )`,
  `CREATE TABLE IF NOT EXISTS dreams (
     id          TEXT PRIMARY KEY,
     session     TEXT,
     scope       TEXT,
     day         INTEGER NOT NULL,
     date        TEXT,
     state       TEXT NOT NULL,
     started_at  INTEGER NOT NULL,
     finished_at INTEGER,
     undone_at   INTEGER,
     model       TEXT,
     title       TEXT,
     journal     TEXT,
     shown       TEXT NOT NULL DEFAULT '[]'
   )`,
  `CREATE INDEX IF NOT EXISTS dreams_day ON dreams (day)`,
  `CREATE TABLE IF NOT EXISTS dream_changes (
     dream_id TEXT NOT NULL REFERENCES dreams(id),
     seq      INTEGER NOT NULL,
     action   TEXT NOT NULL,
     ref      TEXT,
     ref2     TEXT,
     detail   TEXT NOT NULL DEFAULT '{}',
     at       INTEGER NOT NULL,
     undone   INTEGER NOT NULL DEFAULT 0,
     PRIMARY KEY (dream_id, seq)
   )`,
  `CREATE TABLE IF NOT EXISTS dream_asks (
     date    TEXT PRIMARY KEY,
     state   TEXT NOT NULL,
     session TEXT,
     day     INTEGER NOT NULL,
     at      INTEGER NOT NULL
   )`,
  `CREATE TABLE IF NOT EXISTS core_events (
     seq       INTEGER PRIMARY KEY AUTOINCREMENT,
     memory_id TEXT NOT NULL,
     action    TEXT NOT NULL,
     day       INTEGER NOT NULL,
     at        INTEGER NOT NULL,
     lane      TEXT,
     reason    TEXT,
     dream_id  TEXT,
     actor     TEXT
   )`,
  `CREATE TABLE IF NOT EXISTS reflections (
     id           TEXT PRIMARY KEY,
     dream_id     TEXT,
     session      TEXT,
     scope        TEXT,
     day          INTEGER NOT NULL,
     date         TEXT,
     state        TEXT NOT NULL,
     started_at   INTEGER NOT NULL,
     finished_at  INTEGER,
     model        TEXT,
     questions    TEXT NOT NULL DEFAULT '[]',
     shown        TEXT NOT NULL DEFAULT '[]',
     entry        TEXT,
     entry_id     TEXT,
     cites        TEXT NOT NULL DEFAULT '[]',
     share        TEXT,
     share_cites  TEXT NOT NULL DEFAULT '[]',
     share_state  TEXT NOT NULL DEFAULT 'none',
     share_at     INTEGER,
     share_session TEXT,
     page_version INTEGER,
     detail       TEXT NOT NULL DEFAULT '{}'
   )`,
  `CREATE INDEX IF NOT EXISTS reflections_day ON reflections (day)`,
  `CREATE TABLE IF NOT EXISTS contradictions (
     id          TEXT PRIMARY KEY,
     a           TEXT NOT NULL,
     b           TEXT NOT NULL,
     state       TEXT NOT NULL,
     how         TEXT,
     holds       TEXT,
     over        TEXT,
     via         TEXT,
     source      TEXT NOT NULL,
     dream_id    TEXT,
     dream_seq   INTEGER,
     flagged_day INTEGER NOT NULL,
     raised_day  INTEGER,
     settled_day INTEGER,
     created_at  INTEGER NOT NULL,
     updated_at  INTEGER NOT NULL
   )`,
  `CREATE INDEX IF NOT EXISTS contradictions_a ON contradictions (a)`,
  `CREATE INDEX IF NOT EXISTS contradictions_b ON contradictions (b)`,
  `CREATE INDEX IF NOT EXISTS contradictions_state ON contradictions (state)`,
  `CREATE TABLE IF NOT EXISTS contradiction_settles (
     seq      INTEGER PRIMARY KEY AUTOINCREMENT,
     pair_id  TEXT NOT NULL,
     action   TEXT NOT NULL,
     how      TEXT,
     holds    TEXT,
     over     TEXT,
     actor    TEXT NOT NULL,
     actor_id TEXT,
     why      TEXT,
     day      INTEGER NOT NULL,
     at       INTEGER NOT NULL,
     undone   INTEGER NOT NULL DEFAULT 0,
     detail   TEXT NOT NULL DEFAULT '{}'
   )`,
  `CREATE INDEX IF NOT EXISTS contradiction_settles_pair ON contradiction_settles (pair_id)`,
  `CREATE INDEX IF NOT EXISTS contradiction_settles_at ON contradiction_settles (at)`,
  `CREATE TABLE IF NOT EXISTS derivations (
     child  TEXT NOT NULL,
     parent TEXT NOT NULL,
     how    TEXT NOT NULL,
     day    INTEGER,
     PRIMARY KEY (child, parent, how)
   )`,
  `CREATE INDEX IF NOT EXISTS derivations_parent ON derivations (parent)`,
  `CREATE TABLE IF NOT EXISTS memory_subjects (
     memory_id  TEXT NOT NULL,
     subject_id TEXT NOT NULL,
     via        TEXT NOT NULL,
     created_at INTEGER NOT NULL,
     PRIMARY KEY (memory_id, subject_id)
   )`,
  `CREATE INDEX IF NOT EXISTS memory_subjects_subject ON memory_subjects (subject_id, memory_id)`,
  `CREATE TABLE IF NOT EXISTS memory_tags (
     memory_id  TEXT NOT NULL,
     tag        TEXT NOT NULL,
     via        TEXT NOT NULL,
     created_at INTEGER NOT NULL,
     PRIMARY KEY (memory_id, tag)
   )`,
  `CREATE INDEX IF NOT EXISTS memory_tags_tag ON memory_tags (tag, memory_id)`,
  `CREATE TABLE IF NOT EXISTS tag_merges (
     alias      TEXT PRIMARY KEY,
     tag        TEXT NOT NULL,
     via        TEXT NOT NULL,
     created_at INTEGER NOT NULL
   )`,
  `CREATE INDEX IF NOT EXISTS tag_merges_tag ON tag_merges (tag)`,
  `CREATE TABLE IF NOT EXISTS belief_support (
     belief_id  TEXT NOT NULL,
     memory_id  TEXT NOT NULL,
     stance     TEXT NOT NULL,
     route      TEXT NOT NULL,
     day        INTEGER NOT NULL,
     weight     REAL NOT NULL,
     created_at INTEGER NOT NULL,
     PRIMARY KEY (belief_id, memory_id)
   )`,
  `CREATE INDEX IF NOT EXISTS belief_support_memory ON belief_support (memory_id)`,
  `CREATE TABLE IF NOT EXISTS folder_projects (
     folder     TEXT PRIMARY KEY,
     project_id TEXT NOT NULL,
     via        TEXT NOT NULL,
     created_at INTEGER NOT NULL
   )`,
  `CREATE INDEX IF NOT EXISTS folder_projects_project ON folder_projects (project_id)`,
  `CREATE TABLE IF NOT EXISTS recall_turns (
     session_id TEXT NOT NULL,
     turn       INTEGER NOT NULL,
     at         INTEGER NOT NULL,
     day        INTEGER NOT NULL,
     candidates INTEGER NOT NULL,
     shown      TEXT NOT NULL DEFAULT '[]',
     PRIMARY KEY (session_id, turn)
   )`,
  `CREATE INDEX IF NOT EXISTS recall_turns_day ON recall_turns (day)`,
  `CREATE TABLE IF NOT EXISTS cue_edges (
     token      TEXT NOT NULL,
     memory_id  TEXT NOT NULL,
     weight     REAL NOT NULL,
     last_day   INTEGER NOT NULL,
     created_at INTEGER NOT NULL,
     updated_at INTEGER NOT NULL,
     source     TEXT NOT NULL,
     PRIMARY KEY (token, memory_id)
   )`,
  `CREATE INDEX IF NOT EXISTS cue_edges_memory ON cue_edges (memory_id)`,
  `CREATE INDEX IF NOT EXISTS core_events_memory ON core_events (memory_id)`,
  `CREATE INDEX IF NOT EXISTS core_events_at ON core_events (at)`,
  `CREATE INDEX IF NOT EXISTS feelings_whose_core ON feelings (whose, core)`,
  `CREATE INDEX IF NOT EXISTS feelings_whose_emotion ON feelings (whose, emotion)`,
  `CREATE TABLE IF NOT EXISTS gate_session (
     session_id TEXT NOT NULL,
     kind       TEXT NOT NULL,
     ref        TEXT NOT NULL,
     turn       INTEGER NOT NULL,
     tier       TEXT,
     trains     INTEGER,
     value      TEXT,
     last_day   INTEGER NOT NULL,
     PRIMARY KEY (session_id, kind, ref)
   )`,
  `CREATE INDEX IF NOT EXISTS gate_session_day ON gate_session (last_day)`,
  `CREATE TABLE IF NOT EXISTS events (
     seq       INTEGER PRIMARY KEY AUTOINCREMENT,
     at        INTEGER NOT NULL,
     day       INTEGER NOT NULL,
     name      TEXT NOT NULL,
     ref       TEXT,
     dedup_key TEXT,
     payload   TEXT
   )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS events_dedup ON events (dedup_key) WHERE dedup_key IS NOT NULL`,
  `CREATE INDEX IF NOT EXISTS events_name ON events (name, ref)`,
  `CREATE INDEX IF NOT EXISTS events_day ON events (day)`,
  `CREATE TABLE IF NOT EXISTS removal_record (
     seq       INTEGER PRIMARY KEY AUTOINCREMENT,
     memory_id TEXT NOT NULL,
     stage     TEXT NOT NULL,
     at        INTEGER NOT NULL,
     actor     TEXT NOT NULL,
     reason    TEXT
   )`,
  `CREATE TABLE IF NOT EXISTS removal_tombstone (
     memory_id         TEXT PRIMARY KEY,
     type              TEXT NOT NULL,
     kind              TEXT NOT NULL,
     band              TEXT NOT NULL,
     protected         INTEGER NOT NULL,
     promoted_identity INTEGER NOT NULL,
     superseded_by     TEXT,
     versions          INTEGER NOT NULL,
     edges             INTEGER NOT NULL,
     prospective       INTEGER NOT NULL,
     gate_rows         INTEGER NOT NULL,
     at                INTEGER NOT NULL
   )`
];
var SUBJECT_KINDS = ["person", "project", "place", "topic", "self"];
var BIRTH_ROUTES = ["reflection", "session", "dream", "correction", "migrated"];
function hasBodyColumn(db) {
  try {
    return db.all("PRAGMA table_info(memories)").some((c) => c.name === "body");
  } catch {
    return false;
  }
}
function isPreRowsDatabase(path) {
  let db;
  try {
    db = openDb(path, { wal: false });
    const found = readSchemaVersion(db);
    if (found === null)
      return false;
    const n = Number.parseInt(found, 10);
    return Number.isFinite(n) && n < SCHEMA_VERSION && !hasBodyColumn(db);
  } catch {
    return false;
  } finally {
    try {
      db?.close();
    } catch {}
  }
}
function peekMeta(path, key) {
  if (!existsSync5(path))
    return null;
  let db;
  try {
    db = openDb(path, { wal: false, busyTimeoutMs: 0 });
    const value = db.get("SELECT value FROM meta WHERE key = ?", key)?.value;
    return typeof value === "string" ? value : null;
  } catch {
    return null;
  } finally {
    try {
      db?.close();
    } catch {}
  }
}
function pendingMigration(path) {
  if (!existsSync5(path))
    return null;
  let db;
  try {
    db = openDb(path, { wal: false });
    const found = readSchemaVersion(db);
    if (found === null || found === String(SCHEMA_VERSION))
      return null;
    const n = Number.parseInt(found, 10);
    if (Number.isFinite(n) && n > SCHEMA_VERSION)
      return null;
    if (!hasBodyColumn(db))
      return null;
    return { found, expected: SCHEMA_VERSION };
  } catch {
    return null;
  } finally {
    try {
      db?.close();
    } catch {}
  }
}
function readSchemaVersion(db) {
  try {
    return db.get("SELECT value FROM meta WHERE key = 'schemaVersion'")?.value ?? null;
  } catch {
    return null;
  }
}
function openOperational(path, opts = {}) {
  const db = openDb(path, { wal: opts.initialize !== false, ...opts.walPages === undefined ? {} : { walPages: opts.walPages } });
  const found = readSchemaVersion(db);
  if (found === String(SCHEMA_VERSION)) {
    if (opts.initialize !== false) {
      try {
        ensureCurrentTables(db);
      } catch (err) {
        db.close();
        throw err;
      }
      try {
        refileStrayV10Cores(db);
      } catch {}
    }
    return db;
  }
  if (found !== null && Number.parseInt(found, 10) > SCHEMA_VERSION) {
    db.close();
    throw new StoreError("SCHEMA_AHEAD", { path, expected: SCHEMA_VERSION, found });
  }
  if (opts.initialize === false) {
    if (found !== null && Number.parseInt(found, 10) >= OBSERVER_READ_FLOOR)
      return db;
    db.close();
    throw new StoreError("STORE_UNINITIALIZED", {
      path,
      expected: SCHEMA_VERSION,
      found: found ?? "none"
    });
  }
  if (found !== null && Number.parseInt(found, 10) < SCHEMA_VERSION && !hasBodyColumn(db)) {
    db.close();
    throw new StoreError("STORE_PRE_ROWS", {
      path,
      found,
      expected: SCHEMA_VERSION,
      reason: "no-body-column",
      readableBy: PRE_ROWS_READABLE_BY
    });
  }
  let note = null;
  try {
    db.transaction(() => {
      const now = readSchemaVersion(db);
      if (now === String(SCHEMA_VERSION))
        return;
      if (now !== null && Number.parseInt(now, 10) > SCHEMA_VERSION) {
        throw new StoreError("SCHEMA_AHEAD", { path, expected: SCHEMA_VERSION, found: now });
      }
      if (now !== null) {
        const unreleased = unreleasedFormatRefusal(path, now);
        if (unreleased !== null)
          throw unreleased;
        note = copyBeforeMigrating(path, now, opts);
      }
      for (const sql of DDL)
        db.exec(sql);
      ensureAddedColumns(db);
      for (const sql of DDL_AFTER_COLUMNS)
        db.exec(sql);
      if (now !== null && Number.parseInt(now, 10) < 7 && opts.localToday !== undefined && opts.localToday !== "") {
        db.run("UPDATE meta SET value = ? WHERE key = 'lastActiveDate' AND value > ?", opts.localToday, opts.localToday);
      }
      if (now !== null && Number.parseInt(now, 10) < 8) {
        db.run("UPDATE memories SET legacy = 1");
        const counts = db.get(`SELECT COUNT(*) AS rows,
                  COALESCE(SUM(consolidated), 0) AS consolidated,
                  COALESCE(SUM(promoted_identity), 0) AS identity
             FROM memories WHERE type = 'memory' AND archived = 0`);
        const credited = creditLegacyReturns(db);
        const lived = db.get("SELECT value FROM meta WHERE key = 'livedDay'")?.value ?? "0";
        db.run("INSERT OR REPLACE INTO meta (key, value) VALUES (?, ?)", V8_UPGRADE_KEY, JSON.stringify({
          from: now,
          day: Number.parseInt(lived, 10) || 0,
          at: Date.now(),
          rows: counts?.rows ?? 0,
          consolidated: counts?.consolidated ?? 0,
          identity: counts?.identity ?? 0,
          legacyReturns: credited.memories
        }));
      }
      if (now !== null && Number.parseInt(now, 10) < 9) {
        const marked = markByOldRule(db);
        const feelings = sourceExistingFeelings(db);
        const lived = db.get("SELECT value FROM meta WHERE key = 'livedDay'")?.value ?? "0";
        db.run("INSERT OR REPLACE INTO meta (key, value) VALUES (?, ?)", V9_UPGRADE_KEY, JSON.stringify({
          from: now,
          day: Number.parseInt(lived, 10) || 0,
          at: Date.now(),
          markedMe: marked.self,
          markedOwner: marked.person,
          candidates: marked.candidates,
          feelingsDream: feelings.dream,
          feelingsSession: feelings.session
        }));
      }
      if (now !== null && Number.parseInt(now, 10) < 10) {
        const carried = carryDreamFlags(db);
        const lived = db.get("SELECT value FROM meta WHERE key = 'livedDay'")?.value ?? "0";
        db.run("INSERT OR REPLACE INTO meta (key, value) VALUES (?, ?)", V10_UPGRADE_KEY, JSON.stringify({
          from: now,
          day: Number.parseInt(lived, 10) || 0,
          at: Date.now(),
          flags: carried.flags,
          pairs: carried.pairs,
          raised: carried.raised,
          standing: carried.standing
        }));
      }
      if (now !== null && Number.parseInt(now, 10) < 11) {
        const refiled = refileFeelingsV11(db);
        const lived = db.get("SELECT value FROM meta WHERE key = 'livedDay'")?.value ?? "0";
        db.run("INSERT OR REPLACE INTO meta (key, value) VALUES (?, ?)", V11_UPGRADE_KEY, JSON.stringify({
          from: now,
          day: Number.parseInt(lived, 10) || 0,
          at: Date.now(),
          feelings: refiled.feelings,
          refiled: refiled.refiled,
          moves: refiled.moves
        }));
      }
      if (now !== null && Number.parseInt(now, 10) < 12) {
        const lived = db.get("SELECT value FROM meta WHERE key = 'livedDay'")?.value ?? "0";
        const memories = db.get("SELECT COUNT(*) AS n FROM memories WHERE type = 'memory' AND archived = 0")?.n ?? 0;
        db.run("INSERT OR REPLACE INTO meta (key, value) VALUES (?, ?)", V12_UPGRADE_KEY, JSON.stringify({ from: now, day: Number.parseInt(lived, 10) || 0, at: Date.now(), memories }));
      }
      if (now !== null && Number.parseInt(now, 10) < 13) {
        const backfilled = backfillRecordedDays(db);
        const lived = db.get("SELECT value FROM meta WHERE key = 'livedDay'")?.value ?? "0";
        db.run("INSERT OR REPLACE INTO meta (key, value) VALUES (?, ?)", V13_UPGRADE_KEY, JSON.stringify({ from: now, day: Number.parseInt(lived, 10) || 0, at: Date.now(), ...backfilled }));
      }
      if (now !== null && Number.parseInt(now, 10) < 14) {
        const lived = db.get("SELECT value FROM meta WHERE key = 'livedDay'")?.value ?? "0";
        const retired = retireConfidentialColumn(db, opts.localToday ?? null);
        const subjects = backfillSubjectKinds(db);
        db.run("INSERT OR REPLACE INTO meta (key, value) VALUES (?, ?)", V14_UPGRADE_KEY, JSON.stringify({ from: now, day: Number.parseInt(lived, 10) || 0, at: Date.now(), ...retired, subjects }));
      }
      const put = db.prepare("INSERT OR IGNORE INTO meta (key, value) VALUES (?, ?)");
      put.run("livedDay", "0");
      put.run("lastActiveDate", "");
      put.run("retentionDays", String(opts.retentionDays ?? DEFAULT_RETENTION_DAYS));
      db.run("INSERT OR REPLACE INTO meta (key, value) VALUES ('schemaVersion', ?)", String(SCHEMA_VERSION));
    });
  } catch (err) {
    db.close();
    throw err;
  }
  if (note !== null)
    opts.onMigrated?.(note);
  return db;
}
function ensureCurrentTables(db) {
  const have = new Set(db.all("SELECT name FROM sqlite_master WHERE type IN ('table', 'trigger')").map((r) => r.name));
  const missing = [...CREATED_TABLES, ...CREATED_TRIGGERS].filter((t) => !have.has(t));
  if (missing.length === 0)
    return;
  db.transaction(() => {
    for (const sql of DDL)
      db.exec(sql);
    for (const sql of DDL_AFTER_COLUMNS)
      db.exec(sql);
  });
}
var CREATED_TABLES = DDL.flatMap((sql) => {
  const m = /CREATE TABLE IF NOT EXISTS (\w+)/.exec(sql);
  return m === null ? [] : [m[1]];
});
var ALLOW_DEV_MIGRATION_ENV = "COUNTERPARTS_ALLOW_DEV_MIGRATION";
var shippedForTest = null;
function withShippedStoreFormat(value, fn) {
  const before = shippedForTest;
  shippedForTest = { value };
  try {
    return fn();
  } finally {
    shippedForTest = before;
  }
}
function shippedFormatMismatch(schema = SCHEMA_VERSION, shipped = SHIPPED_STORE_FORMAT) {
  if (schema === shipped)
    return null;
  return `refused: this build's store format is ${String(schema)} (SCHEMA_VERSION) but SHIPPED_STORE_FORMAT says ${String(shipped)}; ` + "a release ships the format it carries, so set SHIPPED_STORE_FORMAT in src/core/store/operational.ts to SCHEMA_VERSION first.";
}
function unreleasedFormatRefusal(path, found) {
  const shipped = shippedForTest !== null ? shippedForTest.value : SHIPPED_STORE_FORMAT;
  if (typeof shipped !== "number" || !Number.isInteger(shipped) || shipped < 1)
    return null;
  if (SCHEMA_VERSION <= shipped)
    return null;
  if ((process.env[ALLOW_DEV_MIGRATION_ENV] ?? "").trim() === "1")
    return null;
  let here;
  let fallback;
  try {
    here = realpathSync3.native(dirname4(path));
    fallback = realpathSync3.native(defaultDataDir());
  } catch {
    return null;
  }
  if (here !== fallback)
    return null;
  return new StoreError("UNRELEASED_FORMAT_REFUSED", {
    path,
    found,
    expected: SCHEMA_VERSION,
    shipped,
    remedy: `This build carries store format ${String(SCHEMA_VERSION)}, which no release has shipped, so it won't upgrade ` + `your default memory (${here}, on format ${found}); name another store, or set ${ALLOW_DEV_MIGRATION_ENV}=1 ` + "(e.g. when you installed a dev build on purpose)."
  });
}
function copyBeforeMigrating(path, found, opts) {
  const dir = preMigrationDir(path, opts.snapshotsDir);
  try {
    const copy = snapshotBeforeMigration({
      dbPath: path,
      dir,
      from: found,
      to: SCHEMA_VERSION,
      ...opts.freshMigrationCopy === true ? { reuse: false } : {}
    });
    return { from: found, to: SCHEMA_VERSION, snapshot: copy.name, reused: copy.reused, dir };
  } catch (err) {
    const reason = String(err.message ?? err);
    throw new StoreError("MIGRATION_SNAPSHOT_FAILED", {
      path,
      found,
      expected: SCHEMA_VERSION,
      dir,
      reason,
      remedy: `This store is on schema v${found} and this build needs v${SCHEMA_VERSION}, but a copy of it could not ` + `be saved first (${reason}), so nothing was changed and the previous build still opens it; ` + `fix that and open it again.`
    });
  }
}
var READ_INDEX_DDL = [
  `CREATE INDEX IF NOT EXISTS memories_schema ON memories (id) WHERE type = 'schema'`,
  `CREATE INDEX IF NOT EXISTS memories_told ON memories (archived, type) WHERE source = 'told'`
];
var READ_INDEXES = READ_INDEX_DDL.map((sql) => {
  const m = /CREATE INDEX IF NOT EXISTS (\w+)/.exec(sql);
  if (m === null)
    throw new Error(`READ_INDEX_DDL: no index name in ${sql}`);
  return m[1];
});
function readIndexesMissing(db) {
  const have = new Set(db.all("SELECT name FROM sqlite_master WHERE type = 'index' AND tbl_name = 'memories'").map((r) => r.name));
  return READ_INDEXES.filter((n) => !have.has(n));
}
function buildReadIndexes(db) {
  return db.transaction(() => {
    const missing = readIndexesMissing(db);
    for (const sql of READ_INDEX_DDL) {
      if (missing.some((n) => sql.includes(` ${n} `)))
        db.exec(sql);
    }
    return missing;
  });
}
var DDL_AFTER_COLUMNS = [
  `CREATE INDEX IF NOT EXISTS memories_event_date ON memories (event_date) WHERE event_date IS NOT NULL`,
  `CREATE INDEX IF NOT EXISTS memories_next_change ON memories (archived, next_change_day)`,
  `CREATE INDEX IF NOT EXISTS memories_dream_shown ON memories (archived, dream_shown_day, birth_day)`,
  `CREATE INDEX IF NOT EXISTS memories_birth ON memories (archived, birth_day)`,
  `CREATE INDEX IF NOT EXISTS feelings_created ON feelings (created_at)`,
  `CREATE INDEX IF NOT EXISTS edges_last_day ON edges (last_day)`,
  `CREATE INDEX IF NOT EXISTS edges_weight ON edges (weight)`,
  `CREATE INDEX IF NOT EXISTS edges_dst ON edges (dst)`,
  `CREATE TRIGGER IF NOT EXISTS memories_next_change_inputs
     AFTER UPDATE OF kind, novelty, relevance, emotional, predictive, claimed, uses, last_used_day,
                     consolidated, promoted_identity, legacy, returns, last_return_day, last_dream_day,
                     fade, event_date, meta, learned_on, archived, band
     ON memories
     WHEN NEW.next_change_day IS NOT NULL
   BEGIN
     UPDATE memories SET next_change_day = NULL WHERE id = NEW.id;
   END`,
  `CREATE TRIGGER IF NOT EXISTS feelings_next_change_insert AFTER INSERT ON feelings
   BEGIN
     UPDATE memories SET next_change_day = NULL WHERE id = NEW.memory_id AND next_change_day IS NOT NULL;
   END`,
  `CREATE TRIGGER IF NOT EXISTS feelings_next_change_update AFTER UPDATE OF strength, memory_id ON feelings
   BEGIN
     UPDATE memories SET next_change_day = NULL WHERE id IN (NEW.memory_id, OLD.memory_id) AND next_change_day IS NOT NULL;
   END`,
  `CREATE TRIGGER IF NOT EXISTS feelings_next_change_delete AFTER DELETE ON feelings
   BEGIN
     UPDATE memories SET next_change_day = NULL WHERE id = OLD.memory_id AND next_change_day IS NOT NULL;
   END`,
  `CREATE TRIGGER IF NOT EXISTS memories_next_change_era
     AFTER UPDATE OF about, status, said_by, protected, created_at, type
     ON memories
     WHEN NEW.next_change_day IS NOT NULL
   BEGIN
     UPDATE memories SET next_change_day = NULL WHERE id = NEW.id;
   END`,
  `CREATE INDEX IF NOT EXISTS memories_open ON memories (birth_day) WHERE archived = 0 AND meta LIKE '%"unresolved":true%'`,
  `CREATE INDEX IF NOT EXISTS memories_created ON memories (created_at) WHERE created_at IS NOT NULL`,
  `CREATE INDEX IF NOT EXISTS memories_origin_ref ON memories (origin_ref) WHERE origin_ref IS NOT NULL`,
  `CREATE INDEX IF NOT EXISTS memories_subject_kind ON memories (subject_kind) WHERE subject_kind IS NOT NULL`,
  `CREATE INDEX IF NOT EXISTS memories_birth_route ON memories (birth_route) WHERE birth_route IS NOT NULL`,
  ...READ_INDEX_DDL
];
var CREATED_TRIGGERS = DDL_AFTER_COLUMNS.flatMap((sql) => {
  const m = /CREATE TRIGGER IF NOT EXISTS (\w+)/.exec(sql);
  return m === null ? [] : [m[1]];
});
var ADDED_COLUMNS = [
  { table: "memories", column: "created_at", ddl: "ALTER TABLE memories ADD COLUMN created_at INTEGER" },
  { table: "memories", column: "updated_at", ddl: "ALTER TABLE memories ADD COLUMN updated_at INTEGER" },
  { table: "memories", column: "model", ddl: "ALTER TABLE memories ADD COLUMN model TEXT" },
  { table: "memories", column: "event_date", ddl: "ALTER TABLE memories ADD COLUMN event_date TEXT" },
  { table: "versions", column: "created_at", ddl: "ALTER TABLE versions ADD COLUMN created_at INTEGER" },
  { table: "versions", column: "model", ddl: "ALTER TABLE versions ADD COLUMN model TEXT" },
  { table: "versions", column: "event_date", ddl: "ALTER TABLE versions ADD COLUMN event_date TEXT" },
  { table: "edges", column: "created_at", ddl: "ALTER TABLE edges ADD COLUMN created_at INTEGER" },
  { table: "edges", column: "updated_at", ddl: "ALTER TABLE edges ADD COLUMN updated_at INTEGER" },
  { table: "prospective", column: "created_at", ddl: "ALTER TABLE prospective ADD COLUMN created_at INTEGER" },
  { table: "prospective", column: "updated_at", ddl: "ALTER TABLE prospective ADD COLUMN updated_at INTEGER" },
  { table: "memories", column: "legacy", ddl: "ALTER TABLE memories ADD COLUMN legacy INTEGER NOT NULL DEFAULT 0" },
  { table: "memories", column: "returns", ddl: "ALTER TABLE memories ADD COLUMN returns REAL NOT NULL DEFAULT 0" },
  {
    table: "memories",
    column: "return_days",
    ddl: "ALTER TABLE memories ADD COLUMN return_days INTEGER NOT NULL DEFAULT 0"
  },
  { table: "memories", column: "first_return_day", ddl: "ALTER TABLE memories ADD COLUMN first_return_day INTEGER" },
  { table: "memories", column: "last_return_day", ddl: "ALTER TABLE memories ADD COLUMN last_return_day INTEGER" },
  { table: "memories", column: "last_dream_day", ddl: "ALTER TABLE memories ADD COLUMN last_dream_day INTEGER" },
  { table: "memories", column: "about", ddl: "ALTER TABLE memories ADD COLUMN about TEXT" },
  { table: "memories", column: "about_by", ddl: "ALTER TABLE memories ADD COLUMN about_by TEXT" },
  { table: "feelings", column: "source", ddl: "ALTER TABLE feelings ADD COLUMN source TEXT" },
  { table: "feelings", column: "recorded_later", ddl: "ALTER TABLE feelings ADD COLUMN recorded_later TEXT" },
  { table: "memories", column: "fade", ddl: "ALTER TABLE memories ADD COLUMN fade REAL NOT NULL DEFAULT 1" },
  { table: "feelings", column: "valence", ddl: "ALTER TABLE feelings ADD COLUMN valence REAL" },
  { table: "feelings", column: "core_v10", ddl: "ALTER TABLE feelings ADD COLUMN core_v10 TEXT" },
  { table: "feelings", column: "emotion_v10", ddl: "ALTER TABLE feelings ADD COLUMN emotion_v10 TEXT" },
  { table: "memories", column: "occurred_on", ddl: "ALTER TABLE memories ADD COLUMN occurred_on TEXT" },
  { table: "memories", column: "said_by", ddl: "ALTER TABLE memories ADD COLUMN said_by TEXT" },
  { table: "memories", column: "status", ddl: "ALTER TABLE memories ADD COLUMN status TEXT" },
  { table: "versions", column: "occurred_on", ddl: "ALTER TABLE versions ADD COLUMN occurred_on TEXT" },
  { table: "versions", column: "said_by", ddl: "ALTER TABLE versions ADD COLUMN said_by TEXT" },
  { table: "versions", column: "status", ddl: "ALTER TABLE versions ADD COLUMN status TEXT" },
  { table: "memories", column: "next_change_day", ddl: "ALTER TABLE memories ADD COLUMN next_change_day INTEGER" },
  { table: "memories", column: "dream_shown_day", ddl: "ALTER TABLE memories ADD COLUMN dream_shown_day INTEGER" },
  { table: "edges", column: "source", ddl: "ALTER TABLE edges ADD COLUMN source TEXT" },
  { table: "edges", column: "reinforced", ddl: "ALTER TABLE edges ADD COLUMN reinforced INTEGER NOT NULL DEFAULT 0" },
  { table: "feelings", column: "recorded_day", ddl: "ALTER TABLE feelings ADD COLUMN recorded_day INTEGER" },
  { table: "returns", column: "session", ddl: "ALTER TABLE returns ADD COLUMN session TEXT" },
  { table: "memories", column: "subject_kind", ddl: "ALTER TABLE memories ADD COLUMN subject_kind TEXT" },
  { table: "memories", column: "birth_route", ddl: "ALTER TABLE memories ADD COLUMN birth_route TEXT" },
  { table: "memories", column: "confidence", ddl: "ALTER TABLE memories ADD COLUMN confidence REAL" },
  { table: "memories", column: "birth_salience", ddl: "ALTER TABLE memories ADD COLUMN birth_salience REAL" }
];
function retireConfidentialColumn(db, today) {
  const has = db.all("PRAGMA table_info(memories)").some((c) => c.name === "confidential");
  if (!has)
    return { confidentialDropped: false, confidentialCounted: null };
  let counted = null;
  if (db.get("SELECT 1 FROM meta WHERE key = ?", CONFIDENTIAL_RETIRED_KEY) === undefined) {
    const live = "confidential = 1 AND archived = 0 AND superseded_by IS NULL";
    counted = db.get(`SELECT COUNT(*) AS n FROM memories WHERE ${live}`)?.n ?? 0;
    const ids = counted === 0 ? [] : db.all(`SELECT id FROM memories WHERE ${live} ORDER BY id LIMIT ?`, CONFIDENTIAL_RETIRED_IDS).map((r) => r.id);
    db.run("INSERT OR IGNORE INTO meta (key, value) VALUES (?, ?)", CONFIDENTIAL_RETIRED_KEY, JSON.stringify({ count: counted, ids, at: Date.now(), day: today ?? "" }));
  }
  db.run("ALTER TABLE memories DROP COLUMN confidential");
  return { confidentialDropped: true, confidentialCounted: counted };
}
function deterministicSubjectKind(type, kind, meta) {
  if (type !== "schema" || meta === null || meta["role"] !== "entity")
    return null;
  return kind === "self" ? "person" : null;
}
function birthKindSubjectKind(type, kind, meta) {
  if (type !== "schema" || meta === null || meta["role"] !== "entity")
    return null;
  if (kind === "person" || kind === "self")
    return "person";
  if (kind === "place")
    return "place";
  return null;
}
function backfillSubjectKinds(db) {
  const rows = db.all(`SELECT id, type, kind, meta FROM memories
      WHERE type = 'schema' AND kind IN ('person', 'place', 'self') AND subject_kind IS NULL AND body != ''`);
  const write = db.prepare("UPDATE memories SET subject_kind = ? WHERE id = ? AND subject_kind IS NULL");
  const out = {};
  for (const r of rows) {
    let meta;
    try {
      meta = JSON.parse(r.meta);
    } catch {
      meta = null;
    }
    const subject = deterministicSubjectKind(r.type, r.kind, meta);
    if (subject === null)
      continue;
    write.run(subject, r.id);
    out[subject] = (out[subject] ?? 0) + 1;
  }
  return out;
}
function creditLegacyReturns(db) {
  const at = Date.now();
  const candidates = db.all(`SELECT id, birth_day, last_used_day, reinforced_days FROM memories
      WHERE type = 'memory' AND body != '' AND reinforced_days > 0 AND last_used_day > birth_day`);
  const insert = db.prepare(`INSERT OR IGNORE INTO returns (memory_id, day, source, weight, gap, dream_id, at)
     VALUES (?, ?, 'legacy', ?, ?, NULL, ?)`);
  let memories = 0;
  let rows = 0;
  for (const c of candidates) {
    const span = c.last_used_day - c.birth_day;
    const n = Math.min(c.reinforced_days, span);
    let prev = c.birth_day;
    let wrote = 0;
    for (let k = 1;k <= n; k += 1) {
      const day = k === n ? c.last_used_day : c.birth_day + Math.round(k * span / n);
      if (day <= prev)
        continue;
      const gap = day - prev;
      insert.run(c.id, day, spacingWeight(gap), gap, at);
      prev = day;
      wrote += 1;
    }
    if (wrote > 0) {
      memories += 1;
      rows += wrote;
      db.run("UPDATE memories SET returns = (SELECT COALESCE(SUM(weight), 0) FROM returns WHERE memory_id = ?) WHERE id = ?", c.id, c.id);
    }
  }
  return { memories, rows };
}
var V8_UPGRADE_KEY = "physics.v8.upgrade";
var V9_UPGRADE_KEY = "physics.v9.upgrade";
var V10_UPGRADE_KEY = "contradictions.v10.upgrade";
var V11_UPGRADE_KEY = "feelings.v11.upgrade";
var V12_UPGRADE_KEY = "recall.v12.upgrade";
var V13_UPGRADE_KEY = "physics.v13.upgrade";
var V14_UPGRADE_KEY = "beliefs.v14.upgrade";
function backfillRecordedDays(db) {
  const all = db.get("SELECT COUNT(*) AS n FROM feelings WHERE recorded_day IS NULL")?.n ?? 0;
  db.run(`UPDATE feelings SET recorded_day = (SELECT m.birth_day FROM memories m WHERE m.id = feelings.memory_id)
      WHERE recorded_day IS NULL AND (source IS NULL OR source = 'session')`);
  const later = db.all(`SELECT f.id, f.created_at, m.birth_day FROM feelings f LEFT JOIN memories m ON m.id = f.memory_id
      WHERE f.recorded_day IS NULL`);
  let mapped = 0;
  for (const f of later) {
    const birth = f.birth_day ?? 0;
    const hit = db.get("SELECT day FROM events WHERE at <= ? ORDER BY seq DESC LIMIT 1", f.created_at);
    const day = hit !== undefined && Number.isFinite(hit.day) ? Math.max(birth, hit.day) : birth;
    if (day !== birth)
      mapped += 1;
    db.run("UPDATE feelings SET recorded_day = ? WHERE id = ? AND recorded_day IS NULL", day, f.id);
  }
  return { feelings: all, mapped };
}
function refileFeelingsV11(db) {
  if (db.get("SELECT value FROM meta WHERE key = ?", V11_UPGRADE_KEY) !== undefined) {
    return { feelings: 0, refiled: 0, moves: {} };
  }
  const rows = db.all("SELECT id, core, emotion, other_word FROM feelings WHERE core_v10 IS NULL");
  const write = db.prepare("UPDATE feelings SET core = ?, emotion = ?, core_v10 = ?, emotion_v10 = ? WHERE id = ? AND core_v10 IS NULL");
  const moves = {};
  let refiled = 0;
  for (const r of rows) {
    const now = remapV10Feeling(r.core, r.emotion, r.other_word);
    if (now.core === r.core && now.emotion === r.emotion)
      continue;
    write.run(now.core, now.emotion, r.core, r.emotion, r.id);
    refiled += 1;
    const k = `${r.core} \u2192 ${now.core}`;
    moves[k] = (moves[k] ?? 0) + 1;
  }
  return { feelings: rows.length, refiled, moves };
}
var V10_ONLY_CORES = ["fear", "anger", "surprise", "disgust"];
function refileStrayV10Cores(db) {
  const marks = V10_ONLY_CORES.map(() => "?").join(", ");
  const rows = db.all(`SELECT id, core, emotion, other_word FROM feelings WHERE core IN (${marks})`, ...V10_ONLY_CORES);
  if (rows.length === 0)
    return 0;
  return db.transaction(() => {
    let moved = 0;
    for (const r of rows) {
      const now = remapV10Feeling(r.core, r.emotion, r.other_word);
      if (now.core === r.core)
        continue;
      db.run("UPDATE feelings SET core = ?, emotion = ?, core_v10 = COALESCE(core_v10, ?), emotion_v10 = COALESCE(emotion_v10, ?) WHERE id = ? AND core = ?", now.core, now.emotion, r.core, r.emotion, r.id, r.core);
      moved += 1;
    }
    return moved;
  });
}
function restoreFeelingsV10(db) {
  return db.transaction(() => {
    db.run("UPDATE feelings SET core = core_v10, emotion = COALESCE(emotion_v10, emotion), core_v10 = NULL, emotion_v10 = NULL WHERE core_v10 IS NOT NULL");
    return db.get("SELECT changes() AS n")?.n ?? 0;
  });
}
var DEPOSIT_EVENT = "gate.deposit";
var CLEAR_DEPOSIT_HASH = `UPDATE events SET ref = NULL, payload = json_set(payload, '$.contentHash', NULL)
  WHERE name = '${DEPOSIT_EVENT}' AND json_valid(payload) AND (ref IS NOT NULL OR json_extract(payload, '$.contentHash') IS NOT NULL)`;
var changed = (db) => db.get("SELECT changes() AS n")?.n ?? 0;
function clearDepositHashes(db, id) {
  const hashes = new Set(db.all(`SELECT content_hash AS h FROM memories WHERE id = ?
         UNION SELECT content_hash FROM versions WHERE memory_id = ?
         UNION SELECT ref FROM events WHERE name = '${DEPOSIT_EVENT}' AND json_valid(payload) AND json_extract(payload, '$.memoryId') = ?`, id, id, id).flatMap((r) => r.h === null || r.h === "" ? [] : [r.h]));
  db.run(`${CLEAR_DEPOSIT_HASH} AND json_extract(payload, '$.memoryId') = ?`, id);
  let n = changed(db);
  for (const h of hashes) {
    db.run(`${CLEAR_DEPOSIT_HASH} AND ref = ? AND json_extract(payload, '$.memoryId') IS NULL`, h);
    n += changed(db);
  }
  return n;
}
function carriedPairId(dreamId, seq) {
  return `ctr_${createHash("sha256").update(`${dreamId}.${String(seq)}`).digest("hex").slice(0, 12)}`;
}
function carryDreamFlags(db) {
  const flags = db.all(`SELECT c.dream_id, c.seq, c.ref, c.ref2, c.at, d.day FROM dream_changes c JOIN dreams d ON d.id = c.dream_id
      WHERE c.action = 'contradiction' AND c.undone = 0 AND d.state != 'undone'
        AND c.ref IS NOT NULL AND c.ref2 IS NOT NULL AND c.ref != c.ref2
      ORDER BY d.started_at, d.rowid, c.seq`);
  const age = db.prepare("SELECT birth_day, created_at, rowid AS rid, archived, superseded_by, body FROM memories WHERE id = ?");
  const meta = db.prepare("SELECT value FROM meta WHERE key = ?");
  const putMeta = db.prepare("INSERT OR IGNORE INTO meta (key, value) VALUES (?, ?)");
  const insert = db.prepare(`INSERT OR IGNORE INTO contradictions
       (id, a, b, state, how, holds, over, via, source, dream_id, dream_seq, flagged_day, raised_day, settled_day, created_at, updated_at)
     VALUES (?, ?, ?, 'unsettled', NULL, NULL, NULL, NULL, 'dream', ?, ?, ?, ?, NULL, ?, ?)`);
  const groups = new Map;
  for (const f of flags) {
    const key = [f.ref, f.ref2].sort().join("|");
    const g = groups.get(key);
    if (g === undefined)
      groups.set(key, [f]);
    else
      g.push(f);
  }
  let pairs = 0;
  let raised = 0;
  let standing = 0;
  for (const group of groups.values()) {
    const f = group[0];
    const x = age.get(f.ref);
    const y = age.get(f.ref2);
    if (x === undefined || y === undefined)
      continue;
    const [a, b] = olderFirst({ id: f.ref, ...x }, { id: f.ref2, ...y });
    const id = carriedPairId(f.dream_id, f.seq);
    let raisedDay = null;
    let habit;
    for (const g of group) {
      const latch = meta.get(`dream.raised.${g.dream_id}.${String(g.seq)}`)?.value;
      if (latch !== undefined)
        raisedDay = Math.max(raisedDay ?? 0, Number.parseInt(latch, 10) || 0);
      if (habit === undefined)
        habit = meta.get(`mind.seen.${g.dream_id}.${String(g.seq)}`)?.value;
    }
    insert.run(id, a, b, f.dream_id, f.seq, f.day, raisedDay, f.at, f.at);
    pairs += 1;
    if (raisedDay !== null)
      raised += 1;
    if (habit !== undefined)
      putMeta.run(`mind.seen.${id}`, habit);
    const live = (r) => r.archived === 0 && r.superseded_by === null && r.body !== "";
    if (live(x) && live(y))
      standing += 1;
  }
  return { flags: flags.length, pairs, raised, standing };
}
function olderFirst(x, y) {
  if (x.birth_day !== y.birth_day)
    return x.birth_day < y.birth_day ? [x.id, y.id] : [y.id, x.id];
  const xa = x.created_at ?? 0;
  const ya = y.created_at ?? 0;
  if (xa !== ya)
    return xa < ya ? [x.id, y.id] : [y.id, x.id];
  if (x.rid !== undefined && y.rid !== undefined && x.rid !== y.rid)
    return x.rid < y.rid ? [x.id, y.id] : [y.id, x.id];
  return x.id < y.id ? [x.id, y.id] : [y.id, x.id];
}
function markByOldRule(db) {
  const owner = ownerNamesIn(db);
  const rows = "type = 'memory' AND body != '' AND about IS NULL";
  db.run(`UPDATE memories SET about = 'me', about_by = 'upgrade' WHERE ${rows} AND kind = 'self'`);
  const self = db.get("SELECT changes() AS n")?.n ?? 0;
  const markSchema = db.prepare("UPDATE memories SET about = 'me', about_by = 'upgrade' WHERE id = ?");
  for (const r of db.all("SELECT id, meta FROM memories WHERE type = 'schema' AND kind = 'self' AND body != '' AND about IS NULL")) {
    let role;
    try {
      role = JSON.parse(r.meta)["role"];
    } catch {
      role = undefined;
    }
    if (role !== "page")
      markSchema.run(r.id);
  }
  let person = 0;
  if (owner.length > 0) {
    const mark = db.prepare("UPDATE memories SET about = 'owner', about_by = 'upgrade' WHERE id = ?");
    for (const r of db.all(`SELECT id, type, title, body, meta FROM memories
        WHERE type IN ('memory', 'schema') AND body != '' AND about IS NULL AND kind = 'person'`)) {
      let meta = {};
      try {
        meta = JSON.parse(r.meta);
      } catch {
        meta = {};
      }
      const fields = [r.title ?? "", r.body, String(meta["name"] ?? ""), String(meta["entity"] ?? "")];
      if (!fields.some((f) => f.length > 0 && namesAny(f, owner)))
        continue;
      mark.run(r.id);
      if (r.type === "memory")
        person += 1;
    }
  }
  let candidates = 0;
  for (const r of db.all(`SELECT type, meta FROM memories
      WHERE about_by = 'upgrade' AND type IN ('memory', 'schema')
        AND archived = 0 AND superseded_by IS NULL AND promoted_identity = 0`)) {
    if (r.type === "schema") {
      try {
        if (JSON.parse(r.meta)["role"] === "page")
          continue;
      } catch {}
    }
    candidates += 1;
  }
  return { self, person, candidates };
}
function ownerNamesIn(db) {
  const owner = [];
  for (const r of db.all("SELECT meta FROM memories WHERE type = 'schema' AND kind = 'self' AND archived = 0")) {
    try {
      const meta = JSON.parse(r.meta);
      if (meta["role"] !== "entity")
        continue;
      const add = (v) => {
        if (typeof v === "string" && v.trim().length >= 2)
          owner.push(v.trim().toLowerCase());
      };
      add(meta["name"]);
      if (Array.isArray(meta["aliases"]))
        for (const a of meta["aliases"])
          add(a);
    } catch {
      continue;
    }
  }
  return [...new Set(owner)];
}
function namesAny(text, names) {
  const lower = text.toLowerCase();
  for (const n of names) {
    const escaped = n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    if (new RegExp(`(^|[^\\p{L}\\p{N}])${escaped}($|[^\\p{L}\\p{N}])`, "u").test(lower))
      return true;
  }
  return false;
}
function sourceExistingFeelings(db) {
  const dreamed = new Set;
  for (const c of db.all("SELECT detail FROM dream_changes WHERE action = 'feeling-now'")) {
    try {
      const d = JSON.parse(c.detail);
      if (Array.isArray(d.feelings)) {
        for (const id of d.feelings)
          if (typeof id === "string")
            dreamed.add(id);
      }
    } catch {
      continue;
    }
  }
  const mark = db.prepare("UPDATE feelings SET source = 'dream' WHERE id = ? AND source IS NULL");
  let dream = 0;
  for (const id of dreamed) {
    mark.run(id);
    dream += db.get("SELECT changes() AS n")?.n ?? 0;
  }
  db.run("UPDATE feelings SET source = 'session' WHERE source IS NULL");
  const session = db.get("SELECT changes() AS n")?.n ?? 0;
  return { dream, session };
}
function ensureAddedColumns(db) {
  const byTable = new Map;
  for (const spec of ADDED_COLUMNS) {
    let have = byTable.get(spec.table);
    if (have === undefined) {
      have = new Set(db.all(`PRAGMA table_info(${spec.table})`).map((r) => r.name));
      byTable.set(spec.table, have);
    }
    if (!have.has(spec.column))
      db.exec(spec.ddl);
  }
}
function rowToSalience(row) {
  return {
    novelty: row.novelty,
    relevance: row.relevance,
    emotional: row.emotional,
    predictive: row.predictive,
    claimed: row.claimed
  };
}
var RECURRING_META = "recurring";
var EARLIER_OF_META = "earlierOf";
function earlierHandoffOf(row) {
  if (row.type !== "schema" || row.kind !== "place" || row.archived !== 1 || !row.meta.includes(`"${EARLIER_OF_META}"`))
    return null;
  try {
    const of = JSON.parse(row.meta)[EARLIER_OF_META];
    return typeof of === "string" ? of : null;
  } catch {
    return null;
  }
}
var OCCURRENCE_OF_META = "occurrenceOf";
var SELF_PAGE_ROLE_SPELLED = "page";
function datedHold(row, today) {
  if (row.event_date === null || row.event_date === undefined || row.event_date === "")
    return null;
  if (typeof today !== "string" || !isDay(today))
    return null;
  if (isDay(row.event_date) && typeof row.meta === "string" && row.meta.includes(`"${RECURRING_META}"`)) {
    let rule = null;
    try {
      rule = JSON.parse(row.meta)[RECURRING_META];
    } catch {}
    if (isRecurrence(rule)) {
      const anchor = row.event_date;
      const written2 = typeof row.learned_on === "string" ? row.learned_on.slice(0, 10) : "";
      if (daysBetween(today, anchor) > 0 && (!isDay(written2) || daysBetween(written2, anchor) > 0))
        return { state: "pending" };
      const near = occurrenceBetween(anchor, rule, addDays(today, -TUNABLES.HOLD_GRACE_DAYS), addDays(today, TUNABLES.HOLD_LEAD_DAYS));
      return near === null ? null : { state: "pending" };
    }
  }
  const date = parseCalendarDate(row.event_date);
  if (date === null)
    return null;
  const written = typeof row.learned_on === "string" ? row.learned_on.slice(0, 10) : "";
  if (isDay(written) && daysBetween(written, date.last) <= 0)
    return null;
  const closes = addDays(date.last, TUNABLES.HOLD_GRACE_DAYS);
  return daysBetween(closes, today) <= 0 ? { state: "pending" } : null;
}
var CHAPTER_SUMMARY_META = "chapterSummary";
function isChapterSummary(row) {
  if (row.type !== "memory" || typeof row.meta !== "string" || !row.meta.includes(`"${CHAPTER_SUMMARY_META}"`))
    return false;
  return chapterSummaryKind(row.meta) !== null;
}
function chapterSummaryKind(meta) {
  let m = null;
  if (typeof meta === "string") {
    try {
      m = JSON.parse(meta);
    } catch {
      return null;
    }
  } else
    m = meta;
  const v = m?.[CHAPTER_SUMMARY_META];
  return v === "written" || v === "automatic" ? v : null;
}
function reachExempt(row) {
  if (row.type === "episode")
    return true;
  if (row.type === "memory")
    return row.source === "episode" && row.origin_ref !== null && row.origin_ref.length > 0 && !isChapterSummary(row);
  if (row.type !== "schema" || typeof row.meta !== "string" || !row.meta.includes('"role"'))
    return false;
  try {
    const role = JSON.parse(row.meta)?.role;
    return role === "handoff" || role === "entity" || role === SELF_PAGE_ROLE_SPELLED;
  } catch {
    return false;
  }
}
var CLAIMS_ERA_CUTOFF_KEY = "claims.era.cutoff";
var CLAIMS_ERA_RECORDED_KEY = "claims.era.recorded";
var CONFIDENTIAL_RETIRED_KEY = "confidential.retired";
var CONFIDENTIAL_RETIRED_IDS = 50;
var BUILD_UNKNOWN = "unknown";
var BUILD_LOG_PREFIX = "build.";
function readBuildFrom(path) {
  try {
    const said = JSON.parse(readFileSync(path, "utf8"))["version"];
    return typeof said === "string" && said.trim().length > 0 ? said.trim() : BUILD_UNKNOWN;
  } catch {
    return BUILD_UNKNOWN;
  }
}
var runningBuildValue;
function runningBuild() {
  if (runningBuildValue === undefined) {
    let path;
    try {
      path = join4(dirname4(fileURLToPath(new URL("../core/store/operational.ts", import.meta.url).href)), "..", "..", "..", "package.json");
    } catch {
      path = null;
    }
    runningBuildValue = path === null ? BUILD_UNKNOWN : readBuildFrom(path);
  }
  return runningBuildValue;
}
function setRunningBuild(version) {
  runningBuildValue = version === undefined ? undefined : version.trim().length > 0 ? version.trim() : BUILD_UNKNOWN;
}
var settingsInForceValue = [];
function settingsInForce() {
  return settingsInForceValue;
}
function setSettingsInForce(settings) {
  settingsInForceValue = settings.map((s) => ({ module: s.module, key: s.key, value: s.value, was: s.was }));
}
function buildLogKeys(version) {
  return { since: `${BUILD_LOG_PREFIX}${version}.since`, settings: `${BUILD_LOG_PREFIX}${version}.settings` };
}
function parseBuildLog(rows) {
  const lines = new Map;
  rows.forEach((r, order) => {
    if (!r.key.startsWith(BUILD_LOG_PREFIX))
      return;
    const rest = r.key.slice(BUILD_LOG_PREFIX.length);
    const field = rest.endsWith(".since") ? "since" : rest.endsWith(".settings") ? "settings" : null;
    if (field === null)
      return;
    const build2 = rest.slice(0, rest.length - field.length - 1);
    if (build2.length === 0)
      return;
    const line = lines.get(build2) ?? { since: null, settings: null, order };
    if (field === "since") {
      const n = Number(r.value);
      line.since = r.value.trim() !== "" && Number.isFinite(n) ? n : null;
    } else {
      try {
        const parsed = JSON.parse(r.value);
        line.settings = Array.isArray(parsed) ? parsed : null;
      } catch {
        line.settings = null;
      }
    }
    line.order = Math.min(line.order, order);
    lines.set(build2, line);
  });
  return [...lines.entries()].sort(([, a], [, b]) => (a.since ?? -1) - (b.since ?? -1) || a.order - b.order).map(([build2, l]) => ({ build: build2, since: l.since, settings: l.settings }));
}
function withBuild(payload) {
  if (payload === null || typeof payload !== "object" || Array.isArray(payload))
    return payload;
  const rec = payload;
  return rec["build"] === undefined ? { ...rec, build: runningBuild() } : rec;
}
var CLAIMED_DEFAULT_SPELLED = "claimedDefault";
var ERA_WRITTEN_AT_META = "eraWrittenAt";
function metaObjectOf(raw) {
  if (typeof raw !== "string" || raw.length === 0)
    return null;
  try {
    const parsed = JSON.parse(raw);
    return parsed !== null && typeof parsed === "object" ? parsed : null;
  } catch {
    return null;
  }
}
function eraMomentOf(createdAt, meta) {
  if (meta !== null && Object.prototype.hasOwnProperty.call(meta, ERA_WRITTEN_AT_META)) {
    const v = meta[ERA_WRITTEN_AT_META];
    if (v === null)
      return null;
    if (typeof v === "number" && Number.isFinite(v))
      return v;
  }
  return typeof createdAt === "number" ? createdAt : null;
}
function eraCarriedFrom(source, cutoff) {
  const meta = metaObjectOf(source.meta);
  const out = {};
  if (meta !== null && meta[CLAIMED_DEFAULT_SPELLED] === true)
    out[CLAIMED_DEFAULT_SPELLED] = true;
  const at = typeof cutoff === "number" ? cutoff : typeof cutoff === "string" && cutoff !== "" ? Number(cutoff) : Number.NaN;
  if (!Number.isFinite(at))
    return out;
  const moment = eraMomentOf(source.created_at, meta);
  if (moment === null || moment < at)
    out[ERA_WRITTEN_AT_META] = moment;
  return out;
}
function eraClaimOf(row, cutoff, hold) {
  const at = typeof cutoff === "number" ? cutoff : typeof cutoff === "string" && cutoff !== "" ? Number(cutoff) : Number.NaN;
  if (!Number.isFinite(at))
    return null;
  if (row.type !== "memory" || row.claimed === null || row.claimed === undefined)
    return null;
  const meta = metaObjectOf(row.meta);
  const moment = eraMomentOf(row.created_at, meta);
  if (moment !== null && moment >= at)
    return null;
  const about = row.about ?? null;
  const claim = defaultClaimFor({ about, status: row.status ?? null, saidBy: row.said_by ?? null, kind: row.kind }).claim;
  if (meta !== null && meta[CLAIMED_DEFAULT_SPELLED] === true)
    return claim === row.claimed ? null : claim;
  if (eraExemptRow(row, meta, hold))
    return null;
  return claim < row.claimed ? claim : null;
}
function ownerKeptRow(row) {
  if (row.promoted_identity === 1 || row.protected === 1)
    return true;
  const about = row.about ?? null;
  return about === "owner" || about === "us" || (row.said_by ?? null) === "owner";
}
function eraExemptRow(row, meta, hold) {
  if (ownerKeptRow(row))
    return true;
  if (hold !== null && hold.state === "pending")
    return true;
  return row.event_date !== null && row.event_date !== undefined && row.event_date !== "" && meta !== null && isRecurrence(meta[RECURRING_META]);
}
function beliefSupportOf(json) {
  if (typeof json !== "string" || json.length === 0)
    return { support: 0, supportDays: 0 };
  try {
    const v = JSON.parse(json);
    return {
      support: typeof v.sum === "number" && Number.isFinite(v.sum) ? v.sum : 0,
      supportDays: typeof v.days === "number" && Number.isFinite(v.days) ? v.days : 0
    };
  } catch {
    return { support: 0, supportDays: 0 };
  }
}
function rowToPhysics(row, today) {
  const hold = datedHold(row, today ?? row.today_date ?? null);
  const eraClaim = eraClaimOf(row, row.claims_era_cutoff, hold);
  const eraExempt = eraClaim !== null && eraExemptRow(row, metaObjectOf(row.meta), hold);
  return {
    hold,
    ...eraClaim === null ? {} : { eraClaim },
    ...eraExempt ? { eraExempt } : {},
    kind: row.kind,
    salience: rowToSalience(row),
    birthDay: row.birth_day,
    uses: row.uses,
    lastUsedDay: row.last_used_day,
    reinforcedDays: row.reinforced_days,
    feelingPeak: row.feeling_peak ?? null,
    ...row.feeling_peak_lived === undefined ? {} : { feelingPeakLived: row.feeling_peak_lived },
    ...row.feeling_later === 1 ? { feelingLater: true } : {},
    consolidated: row.consolidated === 1,
    fade: typeof row.fade === "number" ? row.fade : 1,
    legacy: row.legacy === 1,
    returns: row.returns ?? 0,
    returnDays: row.return_days ?? 0,
    firstReturnDay: row.first_return_day ?? null,
    lastReturnDay: row.last_return_day ?? null,
    lastDreamDay: row.last_dream_day ?? null,
    promotedIdentity: row.promoted_identity === 1,
    protected: row.protected === 1,
    pressure: row.pressure,
    lastChallengedDay: row.last_challenged_day,
    ...row.birth_route !== null && row.birth_route !== undefined && row.birth_route !== "migrated" ? { belief: true, ...beliefSupportOf(row.belief_support) } : {}
  };
}

export { __require, StoreError, isStoreError, DATA_DIR_ENV, REQUIRE_EXPLICIT_DIR_ENV, DEFAULT_DATA_DIR_NAME, DEFAULT_STORE_SUBDIR, SNAPSHOTS_DIR_NAME, defaultSnapshotsDir, DATABASE_FILE, FORBIDDEN_ROOT_NAMES, forbiddenRoots, isPathSegment, isWithin, assertSafeDataDir, EXPLICIT_DIR_ARMING_VALUES, EXPLICIT_DIR_DISARMING_VALUES, explicitDirSetting, explicitDirRequired, explicitDirMalformedRefusal, describeGuardRefusal, defaultDataDir, dataDir, chosenDir, LAYOUT, isDatabaseSidecar, holdsNoData, classifyTopLevel, assertLayoutClassified, paths, PRE_ROWS_MARKERS, PRE_ROWS_READABLE_BY, preRowsMarkersIn, preRowsLeftoversAreEmpty, describePreRowsRefusal, PRIVATE_DIR_MODE, PRIVATE_FILE_MODE, OPEN_BITS, SPECIAL_BITS, chmodQuiet, mkdirPrivate, isOpen, realRoot, SNAPSHOT_ENTRY_NAMES, closableDir, snapshotsDirRoots, storeRoots, rootsNeedTightening, storeNeedsTightening, tightenRoots, tightenStore, readImmutable, dropTriggersAndViews, BUSY_TIMEOUT_MS, isLocked, isUnreadableDatabase, journalModeOf, foldWal, wroteOn, openDb, isZone, resolveZone, localDate, localClock, localTime, localStamp, localClockZone, localStampAfter, startOfLocalDay, todayIn, utcDate, isoInstant, isDay, yearOf, shortDay, dayOfShort, parseCalendarDate, aheadKey, daySpan, shortRange, plainDate, isCalendarDate, monthDay, stampDay, ageWords, addDays, daysBetween, compareCalendarDates, calendarOverlaps, readableDate, calendarDate, RECURRENCES, NONE_WORD, isRecurrence, readableMonth, occurrenceOf, occurrenceOnOrAfter, occurrenceBetween, readableRecurrence, readLooseDate, abbreviationAt, firstSentence, sentencesOf, datedSentence, daysAheadNamed, CORE_EMOTIONS, V10_CORES, OTHER_EMOTION, FEELINGS_WHEEL, ALIASES, isCoreEmotion, wheelEntry, lookupWord, coresOfFeeling, feelingNumbers, isSelfRelevantFeeling, resolveEmotion, closestKeys, remapV10Feeling, FEELINGS_THESAURUS, TUNABLES, coreDoorMode, kindPhysics, reinforcedDays, cosine, novelty, sal, curveSal, defaultClaimFor, clampSalienceAtSeam, rep, emotionalIntensity, salArm, softenedFeeling, decayCurve, decayAnchor, strength, belowReach, daysUntilBelow, floorDay, NEVER_CHANGES, nextChangeDay, fadeOf, changedFade, unfade, band, coreFeeling, coreDoorSupport, promotionEligibility, consolidationEligibility, promote, PARTIAL_RETURN_SOURCES, partialSourceOf, creditReturn, SUPPORT_ROUTES, supportRouteWeight, supportCredit, supportedPhysics, bandMove, symmetryCheck, USE_TIER_WEIGHT, creditUse, pressureAt, revisionBar, applyChallenge, supersedeRecord, supersededResolvable, successorSeed, dedupVerdict, pruneVerdict, PRE_MIGRATION_TAG, PRE_MIGRATION_NAME_RE, preMigrationVersions, preMigrationName, vacuumInto, realpathDeep, preMigrationDir, assertPreMigrationTarget, SCHEMA_VERSION, SHIPPED_STORE_FORMAT, OBSERVER_READ_FLOOR, DEFAULT_RETENTION_DAYS, SHORT_RETENTION_DAYS, SHORT_RETENTION_NAMES, EVENTS_ROLLED_EVENT, CARD_TOMBSTONE_PREFIX, rowTombstoned, DDL, SUBJECT_KINDS, BIRTH_ROUTES, isPreRowsDatabase, peekMeta, pendingMigration, openOperational, ensureCurrentTables, CREATED_TABLES, ALLOW_DEV_MIGRATION_ENV, withShippedStoreFormat, shippedFormatMismatch, READ_INDEX_DDL, READ_INDEXES, readIndexesMissing, buildReadIndexes, DDL_AFTER_COLUMNS, CREATED_TRIGGERS, ADDED_COLUMNS, retireConfidentialColumn, deterministicSubjectKind, birthKindSubjectKind, backfillSubjectKinds, creditLegacyReturns, V8_UPGRADE_KEY, V9_UPGRADE_KEY, V10_UPGRADE_KEY, V11_UPGRADE_KEY, V12_UPGRADE_KEY, V13_UPGRADE_KEY, V14_UPGRADE_KEY, backfillRecordedDays, refileFeelingsV11, refileStrayV10Cores, restoreFeelingsV10, DEPOSIT_EVENT, clearDepositHashes, carriedPairId, carryDreamFlags, olderFirst, markByOldRule, sourceExistingFeelings, rowToSalience, RECURRING_META, EARLIER_OF_META, earlierHandoffOf, OCCURRENCE_OF_META, SELF_PAGE_ROLE_SPELLED, datedHold, CHAPTER_SUMMARY_META, isChapterSummary, chapterSummaryKind, reachExempt, CLAIMS_ERA_CUTOFF_KEY, CLAIMS_ERA_RECORDED_KEY, CONFIDENTIAL_RETIRED_KEY, CONFIDENTIAL_RETIRED_IDS, BUILD_UNKNOWN, BUILD_LOG_PREFIX, readBuildFrom, runningBuild, setRunningBuild, settingsInForce, setSettingsInForce, buildLogKeys, parseBuildLog, withBuild, CLAIMED_DEFAULT_SPELLED, ERA_WRITTEN_AT_META, eraCarriedFrom, eraClaimOf, rowToPhysics };
