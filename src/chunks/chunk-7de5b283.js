// @bun
import {
  CARDS_SHOW_KEY,
  Heard,
  NOTES_PER_PERSON,
  OPEN_CLOSE_TUNABLES,
  OWNER_CARD_ID,
  cardPeople,
  cardRecord,
  isNightRow,
  lastNightCloses,
  memoryClosedTo,
  memoryFolder,
  nameWords,
  namesPerson,
  outOfSight,
  ownerCoreId,
  readPersonCard,
  topLine
} from "./chunk-c6ee7cae.js";
import {
  STILL_OPEN_TITLE_CHARS,
  settledOver
} from "./chunk-752a0cfc.js";
import {
  PLAIN_OTHER_NAMED,
  PLAIN_OTHER_TITLE_CHARS,
  owedOf,
  plainDueOn,
  unconfirmedOf
} from "./chunk-1dce11a4.js";
import {
  CARD_KIND,
  TUNABLES,
  byteLength as byteLength2,
  clipTitle,
  everydayFactor,
  informativeness,
  mapBlocks,
  stripBoilerplate
} from "./chunk-db8e1fe7.js";
import {
  OWN_PLUMBING_META_KEY
} from "./chunk-5ec37d9b.js";
import {
  SET_DOWN_HANDLE,
  SET_DOWN_TOLD_KEY,
  askedOff,
  claimKey,
  lineOnPage,
  nightSetDowns,
  preparePage,
  redactSecrets
} from "./chunk-2a101a31.js";
import {
  COMING_UP_AHEAD,
  DATE_SEP,
  FRAMING,
  SELF_TUNABLES,
  SHAPED_CONTEXT,
  TOLD_SOURCE,
  WAKE_BYTE_COUNTS,
  WAKE_SHAPE_LIMITS,
  WAKE_SYSTEM,
  aheadMoreLine,
  byteLength,
  craftSince,
  datePrefix,
  fixedPointTotal,
  flatten as flatten2,
  isTold,
  isWorkMemory,
  laneHeading,
  moreLine,
  noneAheadLine,
  prefaceLine,
  projectFolder,
  readSentinel,
  resealed,
  threadPlace
} from "./chunk-3400e54b.js";
import {
  CONDITION_LINE,
  FURTHER_DOWN,
  HANDOFF_CONDITION_LINE,
  LAST_HERE_LIFE_DAYS,
  SAID_BARE,
  SAID_NAMES,
  SAID_SHORT,
  SAID_WHOLE,
  asksPast,
  chaptersOn,
  firstRealSentence,
  flatten,
  leadOf,
  modelWords,
  placeWords,
  replacementGone,
  saidLine,
  seatOf,
  sharingAsks,
  shortSession,
  titleInLead,
  versionOlder,
  withNewer
} from "./chunk-4497e4d3.js";
import {
  STOPWORDS,
  contentWords,
  hashText
} from "./chunk-797d98c2.js";
import {
  SECOND_HAND_META_KEY,
  WRITTEN_UP_BY_META_KEY,
  doneCarried,
  isKnownSession,
  recurrenceOfRow,
  settlesWhenOf,
  stemTerm,
  tokenize
} from "./chunk-f6b7d8de.js";
import {
  addDays,
  ageWords,
  aheadKey,
  datedSentence,
  daySpan,
  daysBetween,
  firstSentence,
  isDay,
  localDate,
  localStamp,
  localStampAfter,
  monthDay,
  plainDate,
  readableRecurrence,
  stampDay,
  startOfLocalDay,
  yearOf
} from "./chunk-04a2ee62.js";

// src/core/counterpart-coming-up.ts
var bySoonest = (at) => (a, b) => aheadKey(a.due ?? "", at).localeCompare(aheadKey(b.due ?? "", at)) || (a.id < b.id ? -1 : 1);
var isAhead = (c) => !c.today && !c.past;
function listedCues(read, at, opts) {
  const until = addDays(at, COMING_UP_AHEAD.DAYS);
  const ahead = read.cues.filter(isAhead).sort(bySoonest(at));
  const far = ahead.filter((c) => (c.due ?? "") > until);
  const within = ahead.filter((c) => (c.due ?? "") <= until);
  const from = opts.far ? ahead : within;
  const pick = new Set(within.filter((c) => c.mine).slice(0, COMING_UP_AHEAD.NAMED));
  for (const c of from) {
    if (pick.size >= COMING_UP_AHEAD.LISTED)
      break;
    pick.add(c);
  }
  return {
    cues: [...read.cues.filter((c) => !isAhead(c)), ...from.filter((c) => pick.has(c))],
    ahead: { within: within.length, far: far.length, nearest: far[0]?.due ?? null, listed: pick.size, rest: read.rest }
  };
}
function aheadSaid(a, stillOpen) {
  const days = `the next ${String(COMING_UP_AHEAD.DAYS)} days`;
  const n = (count) => `${a.rest ? "at least " : ""}${String(count)}`;
  const all = a.within + a.far;
  const later = a.rest && all === 0 ? " There may be more later." : "";
  if (stillOpen)
    return { atLeast: a.rest, words: a.listed < all || a.rest && all > 0 ? ` Of what is ahead, the nearest ${String(a.listed)} of ${n(all)}.` : later };
  const least = a.rest && a.far === 0;
  const words = [
    a.listed < a.within || least && a.within > 0 ? ` Of what is ahead, the nearest ${String(a.listed)} of ${least ? n(a.within) : String(a.within)} in ${days}.` : "",
    a.far === 0 ? later : ` further: ${n(a.far)} after ${days}, the nearest ${a.nearest ?? "undated"}${!a.rest && all <= COMING_UP_AHEAD.LISTED ? `; recall "still open" lists ${a.far === 1 ? "it" : "them"} under comingUp` : ""}.`
  ];
  return { atLeast: least, ...a.far === 0 ? {} : { further: { count: a.far, nearest: a.nearest, ...a.rest ? { atLeast: true } : {} } }, words: words.join("") };
}

// src/core/briefing.ts
function selfRenderer(self, opts = {}) {
  return (ctx) => {
    if (ctx.budgetBytes === undefined) {
      opts.onEvent?.("briefing.no-budget", { day: ctx.day });
      return;
    }
    const asked = opts.prospective === undefined || opts.at === undefined ? undefined : horizonFor(opts.prospective, opts.at, ctx.day);
    const horizonMore = asked?.more ?? [];
    const horizon = asked?.items;
    const result = self.boundary({
      day: ctx.day,
      ...opts.at === undefined ? {} : { at: opts.at },
      budgetBytes: ctx.budgetBytes,
      ...opts.ceilingBytes === undefined ? {} : { ceilingBytes: opts.ceilingBytes },
      ...horizon === undefined ? {} : { horizon },
      ...horizonMore.length === 0 ? {} : { horizonMore, horizonMoreItems: asked?.moreItems ?? [] },
      ...opts.yesterday === undefined ? {} : { yesterday: opts.yesterday },
      ...opts.yesterday === undefined || opts.yesterdayShorter === undefined ? {} : { yesterdayShorter: opts.yesterdayShorter },
      ...opts.lendBytes === undefined || opts.lendBytes <= 0 ? {} : { lendBytes: opts.lendBytes },
      ...opts.handoffLendBytes === undefined || opts.handoffLendBytes <= 0 ? {} : { handoffLendBytes: opts.handoffLendBytes },
      ...opts.handoffKeepBytes === undefined || opts.handoffKeepBytes <= 0 ? {} : { handoffKeepBytes: opts.handoffKeepBytes },
      ...opts.laneHeld === undefined ? {} : { laneHeld: opts.laneHeld(ctx.day) }
    });
    return { bytes: result.briefing.bytes, elements: result.briefing.elements };
  };
}
var READ_TODAY_AT_START = true;
function horizonFor(prospective, at, day, opts = {}) {
  const asked = prospective.horizon({ at, ...day === undefined ? {} : { day } });
  const more = (asked.more ?? []).map((i) => i.memoryId);
  const line = (i) => {
    if (i.eventDate === undefined)
      return { id: i.memoryId };
    const span = isDay(at) ? daySpan(i.eventDate) : null;
    const every = i.anchor === undefined || i.recurring === undefined ? "" : readableRecurrence(i.anchor, i.recurring);
    return {
      id: i.memoryId,
      due: i.eventDate,
      ...every === "" ? {} : { every },
      ...span !== null && span.last < at ? { past: true } : {},
      ...plainDueOn(i, at) && (opts.readToday !== true || i.eventDate === at) ? { plainDue: true } : {},
      ...span !== null && span.first <= at && at <= span.last ? { today: true } : {}
    };
  };
  const items = asked.items.map(line);
  return { items, more, moreItems: (asked.more ?? []).map(line), toldItems: (asked.told ?? []).map(line) };
}

// src/core/person-cards-show.ts
var CARDS_SHOW_MODES = ["off", "named", "named-and-start"];
var CARD_LIMITS = {
  FACTS: 3,
  MEMORIES: 3,
  NAMED_BYTES: 800,
  NAMED_PEOPLE: 2,
  START_BYTES: 1075,
  START_STEP: 50,
  START_PEOPLE: 5,
  FACT_BYTES: 200,
  TITLE_BYTES: 60,
  NOTE_BYTES: 130,
  FIT_COSINE: 0.45,
  SHARED_WORD: 0.2,
  SAID_SHARE: 0.8,
  RECENT_DAYS: 28
};
var CARDS_NAMED_HEADER = "Who you just named, from memory:";
var CARDS_START_HEADER = "People close by, from memory (background; no need to bring it up):";
var CARDS_SHOWN_EVENT = "person.cards.shown";
function cardsShow(store) {
  try {
    const said = (store.getMeta(CARDS_SHOW_KEY) ?? "").trim();
    return said === "named" || said === "named-and-start" ? said : "off";
  } catch {
    return "off";
  }
}
function cardIdOf(ownerRow, id) {
  return id === ownerRow ? OWNER_CARD_ID : id;
}
function openHere(store, scope, foldersOn) {
  if (foldersOn === undefined)
    return () => true;
  return (id) => {
    try {
      const row = store.row(id);
      return row !== undefined && !memoryClosedTo(store, row, foldersOn, scope);
    } catch {
      return false;
    }
  };
}
function contentWords2(text, without = new Set) {
  const out = new Set;
  for (const w of text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []) {
    if (w.length < 2 || STOPWORDS.has(w))
      continue;
    const s = stemTerm(w);
    if (!without.has(s))
      out.add(s);
  }
  return out;
}
function shared(a, b) {
  let n = 0;
  for (const w of a)
    if (b.has(w))
      n += 1;
  return n;
}
function cosine(a, b) {
  let dot = 0;
  let aa = 0;
  let bb = 0;
  for (let i = 0;i < Math.min(a.length, b.length); i++) {
    const x = a[i];
    const y = b[i];
    dot += x * y;
    aa += x * x;
    bb += y * y;
  }
  return aa === 0 || bb === 0 ? 0 : dot / Math.sqrt(aa * bb);
}
function byFit(store, facts, said, names) {
  const words = contentWords2(said, names);
  const vector = words.size === 0 ? null : store.textVector([...words].join(" "));
  return facts.map((fact, i) => {
    const own = contentWords2(fact.text, names);
    const n = shared(own, words);
    const v = vector === null || own.size === 0 ? null : store.textVector([...own].join(" "));
    const near = vector === null || v === null ? 0 : cosine(vector, v);
    return { fact, i, fits: n > 0 || near >= CARD_LIMITS.FIT_COSINE, score: near + n * CARD_LIMITS.SHARED_WORD };
  }).sort((a, b) => Number(b.fact.who === true) - Number(a.fact.who === true) || b.score - a.score || a.i - b.i);
}
function flat(text) {
  return text.replace(/\s+/gu, " ").trim();
}
var MONTHS = ["Jan", "Feb", "March", "April", "May", "June", "July", "Aug", "Sept", "Oct", "Nov", "Dec"];
function factLine(f) {
  const text = flat(f.text).replace(/[.]+$/u, "");
  const by = f.saidBy === "owner" ? "you said" : f.saidBy === "self" ? "I said" : f.saidBy === "inferred" ? "inferred" : "";
  const when = f.date === null || !/^\d{4}-\d{2}/u.test(f.date) ? "" : `${MONTHS[Number(f.date.slice(5, 7)) - 1] ?? ""} ${f.date.slice(0, 4)}`.trim();
  const from = [by, when].filter((x) => x.length > 0).join(", ");
  return from.length > 0 ? `${text} (${from}).` : /[!?\u2026]$/u.test(text) ? text : `${text}.`;
}
var noteLine = (n) => `${n.date === null ? "" : `${n.date.slice(5)} `}"${clipTitle(flat(n.text), CARD_LIMITS.NOTE_BYTES)}"`;
function speaksOfOut(store, heard) {
  const people = new Map([...cardPeople(store), ...Object.keys(outOfSight(store))].map((id) => [id, nameWords(store.row(id))]));
  const out = new Map;
  const isOut = (id) => {
    const known = out.get(id) ?? heard.signs(id).out !== null;
    out.set(id, known);
    return known;
  };
  return (text, but) => [...people].some(([id, names]) => id !== but && namesPerson(text, names) && isOut(id));
}
var calledOnCard = (name, card) => card.kind === "ai" ? `${name}, an AI${card.role === null ? "" : ` ${card.role.replace("-", " ")}`}` : name;
var ownerNamed = (cp) => cp.ownerDisplayName() ?? "The owner";
function usable(f) {
  const t = flat(f.text);
  return t.length > 0 && byteLength2(t) <= CARD_LIMITS.FACT_BYTES;
}
function shownCards(store, session) {
  const out = new Map;
  for (const r of store.gateRecords(session, CARD_KIND)) {
    try {
      const v = JSON.parse(r.value ?? "");
      out.set(r.ref, { via: v.via === "start" ? "start" : "named", facts: Array.isArray(v.facts) ? v.facts.filter((x) => typeof x === "string") : [] });
    } catch {
      out.set(r.ref, { via: "named", facts: [] });
    }
  }
  return out;
}
function record(cp, session, via, picked, turn, bytes, room, more = {}) {
  if (cp.observer)
    return false;
  const day = cp.store.livedDay();
  if (picked.length > 0) {
    try {
      cp.store.setGateRecords(picked.map((p) => ({ sessionId: session, kind: CARD_KIND, ref: p.id, turn, lastDay: day, value: JSON.stringify({ via, facts: p.facts }) })));
    } catch {
      return false;
    }
  }
  try {
    cp.store.appendEvent({
      name: CARDS_SHOWN_EVENT,
      day,
      payload: {
        session,
        via,
        reason: picked.length > 0 ? "shown" : "no-room",
        turn,
        people: picked.map((p) => p.id),
        facts: picked.flatMap((p) => p.facts),
        memories: picked.flatMap((p) => p.memories),
        bytes,
        room,
        ...more
      }
    });
  } catch {}
  return true;
}
function recordStartCards(cp, session, s) {
  if (!isKnownSession(session))
    return;
  record(cp, session, "start", s.picked, 0, s.bytes, s.room, { displaced: s.displaced });
}
function firstNamed(text, terms) {
  const low = text.toLowerCase();
  const at = terms.map((t) => low.indexOf(t.toLowerCase())).filter((i) => i >= 0);
  return at.length === 0 ? Infinity : Math.min(...at);
}
function namedCards(cp, input) {
  try {
    if (cp.observer || !isKnownSession(input.session) || cardsShow(cp.store) === "off")
      return "";
    const said = stripBoilerplate(input.text).text;
    const ownerRow = ownerCoreId(cp.store);
    const people = cp.schemas.subjectsIn(said, { typed: true }).flatMap((id) => {
      const e = cp.schemas.entity(id);
      return e === undefined || !namesPerson(said, [e.name, ...e.aliases]) ? [] : [{ id: cardIdOf(ownerRow, id), name: e.name.trim(), terms: [e.name, ...e.aliases] }];
    });
    if (people.length === 0)
      return "";
    const before = shownCards(cp.store, input.session);
    const allow = openHere(cp.store, input.scope, input.foldersOn);
    const names = new Set(people.flatMap((p) => p.terms.flatMap((t) => [...contentWords2(t)])));
    people.sort((a, b) => firstNamed(said, a.terms) - firstNamed(said, b.terms) || (a.id < b.id ? -1 : 1));
    const lines = [];
    const picked = [];
    let had = false;
    const heard = new Heard(cp.store);
    const speaks = speaksOfOut(cp.store, heard);
    for (const p of people) {
      if (picked.length >= CARD_LIMITS.NAMED_PEOPLE)
        break;
      const was = before.get(p.id);
      if (was?.via === "named")
        continue;
      const card = readPersonCard(cp.store, p.id, { allow, heard });
      if (card === null)
        continue;
      const beside = flat(input.beside ?? "");
      const facts = byFit(cp.store, card.facts.filter((f) => usable(f) && !speaks(f.text, p.id) && was?.facts.includes(f.id) !== true && !beside.includes(flat(f.text))), said, names).filter((x) => was === undefined || x.fits);
      const memories = card.best.filter((m) => !beside.includes(m.id) && !speaks(m.title, p.id));
      const notes = was !== undefined ? [] : card.notes.filter((n) => !speaks(n.text, p.id));
      const top = topLine(card.signs, ownerNamed(cp));
      if (facts.length + (was === undefined ? notes.length + memories.length + (top === null ? 0 : 1) : 0) === 0)
        continue;
      had = true;
      const head = [...lines.length === 0 ? [CARDS_NAMED_HEADER] : lines].join(`
`);
      const fit = personLines(calledOnCard(p.name, card), top, facts.map((x) => x.fact), notes, memories, Math.min(CARD_LIMITS.NAMED_BYTES, input.room - byteLength2(`${head}
`)));
      if (fit === null)
        continue;
      if (lines.length === 0)
        lines.push(CARDS_NAMED_HEADER);
      lines.push(...fit.lines);
      picked.push({ id: p.id, facts: fit.facts, memories: fit.memories });
    }
    if (!had)
      return "";
    const block = lines.join(`
`);
    return record(cp, input.session, "named", picked, input.turn, byteLength2(block), input.room) ? block : "";
  } catch {
    return "";
  }
}
function personLines(name, top, facts, notes, memories, room) {
  const lines = [];
  const add = (lead, between, items, most, say) => {
    const kept = [];
    let line = lead;
    for (const x of items) {
      if (kept.length >= most)
        break;
      const next = `${line}${kept.length === 0 ? " " : between}${say(x)}`;
      if (byteLength2([...lines, next].join(`
`)) > room)
        continue;
      line = next;
      kept.push(x.id);
    }
    if (kept.length > 0)
      lines.push(line);
    return kept;
  };
  if (top !== null) {
    if (byteLength2(`- ${name}: ${top}`) > room)
      return null;
    lines.push(`- ${name}: ${top}`);
  }
  const begin = (label) => lines.length === 0 ? `- ${name}${label.length === 0 ? ":" : `. ${label}`}` : ` ${label.length === 0 ? "" : ` ${label}`}`;
  const keptFacts = add(begin(""), " ", facts, CARD_LIMITS.FACTS, factLine);
  const keptNotes = add(begin("Newer:"), " \xB7 ", notes, NOTES_PER_PERSON, (n) => `${noteLine(n)} [${n.id}]`);
  const keptMemories = add(begin("Best remembered:"), " \xB7 ", memories, CARD_LIMITS.MEMORIES, (m) => `${clipTitle(m.title, CARD_LIMITS.TITLE_BYTES)} [${m.id}]`);
  return lines.length === 0 ? null : { lines, facts: keptFacts, memories: [...keptNotes, ...keptMemories] };
}

// src/core/person-cards-start.ts
var FAMILY = ["partner", "child"];
function closestPeople(cp, opts = {}) {
  const { rule = "recent", limit = CARD_LIMITS.START_PEOPLE } = opts;
  const owner = ownerCoreId(cp.store);
  const heard = opts.heard ?? new Heard(cp.store);
  const use = new Map(cp.store.peopleUse(cp.store.livedDay() - CARD_LIMITS.RECENT_DAYS).map((p) => [p.id, p]));
  const read = (id) => {
    const name = cp.schemas.entity(id)?.name.trim() ?? "";
    const card = name.length === 0 ? null : readPersonCard(cp.store, id, { heard, ...opts.allow === undefined ? {} : { allow: opts.allow } });
    if (card === null || card.kind !== "person" || card.signs.out !== null)
      return null;
    const facts = card.facts.filter((f) => usable(f) && opts.keep?.(f, name) !== false);
    if (facts.length === 0)
      return null;
    return { id, name, role: card.role, recent: use.get(id)?.recent ?? 0, all: use.get(id)?.all ?? 0, card: { ...card, facts } };
  };
  const first = (id) => (rule === "recent" ? use.get(id)?.recent : use.get(id)?.all) ?? 0;
  const second = (id) => (rule === "recent" ? use.get(id)?.all : use.get(id)?.recent) ?? 0;
  const ids = cardPeople(cp.store).filter((id) => id !== OWNER_CARD_ID && id !== owner).sort((a, b) => first(b) - first(a) || second(b) - second(a) || (a < b ? -1 : 1));
  const family = ids.filter((id) => FAMILY.includes(cardRecord(cp.store, id).role?.is ?? null)).flatMap((id) => read(id) ?? []).filter((p) => FAMILY.includes(p.role));
  family.sort((a, b) => FAMILY.indexOf(a.role) - FAMILY.indexOf(b.role));
  const out = family.slice(0, limit);
  for (const id of ids) {
    if (out.length >= limit || first(id) === 0)
      break;
    if (out.some((p2) => p2.id === id))
      continue;
    const p = read(id);
    if (p !== null)
      out.push(p);
  }
  return out;
}
function saidIn(text) {
  const sentences = text.split(/[.!?;\n]+/u).map((s) => contentWords2(s)).filter((s) => s.size > 0);
  return (fact, name) => {
    if (text.includes(fact.id))
      return true;
    const own = contentWords2(fact.text, contentWords2(name));
    return own.size > 0 && sentences.some((s) => shared(own, s) >= Math.ceil(own.size * CARD_LIMITS.SAID_SHARE));
  };
}
function startSeats(cp, wake, at) {
  const allow = openHere(cp.store, at.scope, at.foldersOn);
  const said = saidIn(`${wake}
${cp.selfPage()?.body ?? ""}`);
  const heard = new Heard(cp.store);
  const speaks = speaksOfOut(cp.store, heard);
  const keep = (f, name2) => !said(f, name2) && !speaks(f.text);
  const row = ownerCoreId(cp.store);
  const name = row === null ? "" : cp.schemas.entity(row)?.name.trim() ?? "";
  const own = name.length === 0 ? [] : (readPersonCard(cp.store, OWNER_CARD_ID, { allow, heard })?.facts ?? []).filter((f) => usable(f) && keep(f, name));
  return {
    people: [
      ...own.length === 0 ? [] : [{ id: OWNER_CARD_ID, name, top: null, facts: own, notes: [] }],
      ...closestPeople(cp, { allow, keep, heard }).map((p) => ({ id: p.id, name: p.name, top: topLine(p.card.signs, ownerNamed(cp)), facts: p.card.facts, notes: p.card.notes.filter((n) => !speaks(n.text)) }))
    ]
  };
}
function startCards(seats, room) {
  const lines = seats.people.map((p) => ({ p, line: `- ${p.name}:${p.top === null ? "" : ` ${p.top}`}`, facts: [], notes: [], next: 0 }));
  let used = byteLength(`${CARDS_START_HEADER}

`);
  const take = (l, add) => {
    const cost = byteLength(add) + (l.facts.length === 0 ? byteLength(`${l.line}
`) : 0);
    if (used + cost > Math.min(room, CARD_LIMITS.START_BYTES))
      return false;
    used += cost;
    l.line += add;
    return true;
  };
  for (let round = 0;round < CARD_LIMITS.FACTS; round++) {
    for (const l of lines) {
      while (l.next < l.p.facts.length) {
        const f = l.p.facts[l.next];
        l.next += 1;
        if (!take(l, ` ${factLine(f)}`))
          continue;
        l.facts.push(f.id);
        break;
      }
    }
    for (const l of round === 0 ? lines : []) {
      const n = l.p.notes[0];
      if (n !== undefined && l.facts.length > 0 && take(l, ` Newer: ${noteLine(n)}.`))
        l.notes.push(n.id);
    }
  }
  const shown = lines.filter((l) => l.facts.length > 0);
  if (shown.length === 0)
    return null;
  return { block: [CARDS_START_HEADER, ...shown.map((l) => l.line)].join(`
`), picked: shown.map((l) => ({ id: l.p.id, facts: l.facts, memories: l.notes })) };
}
var OPEN_HEADING = laneHeading("threads");
var NOTHING_DISPLACED = { items: 0, ids: [], bytes: 0 };
var MORE_OPEN = /^\((\d+)( more open, .*)$/u;
function makeRoom(text, need, ids, headings, held) {
  let lines = text.split(`
`);
  const was = byteLength(text);
  let left = [...ids];
  let elsewhere = NOTHING_DISPLACED;
  let open = { items: 0, ids: [], bytes: 0 };
  const now = () => resealed(lines.join(`
`), open.items);
  const pageEnd = Math.max(0, lines.findIndex((l) => l.startsWith("(End of my page")));
  if (need > 0) {
    const at = lines.findIndex((l, i) => i > pageEnd && l.startsWith(headings.elsewhere));
    if (at >= 0) {
      const gone = lines[at];
      lines = [...lines.slice(0, at), ...lines.slice(lines[at + 1] === "" ? at + 2 : at + 1)];
      elsewhere = { items: 1, ids: [...gone.matchAll(/\b(?:mem|sch|epi)_[0-9a-f]+\b/gu)].map((m) => m[0]), bytes: was - byteLength(now()) };
    }
  }
  while (was - byteLength(now()) < need) {
    const head = lines.findIndex((l, i) => i > pageEnd && l === headings.open);
    if (head < 0)
      return null;
    let end = head + 1;
    while (end < lines.length && lines[end] !== "")
      end += 1;
    const items = lines.slice(head + 1, end).filter((l) => l.startsWith("- ")).length;
    const nth = left.length === items ? left.map((x) => !held(x)).lastIndexOf(true) : -1;
    if (nth < 0)
      return null;
    const id = left[nth];
    const at = head + 1 + nth;
    if (lines[at]?.startsWith("- ") !== true)
      return null;
    left = left.filter((_, i) => i !== nth);
    const last = lines[end - 1];
    const more = MORE_OPEN.exec(last);
    const tail = more === null ? moreLine("threads", [id]) : `(${String(Number(more[1]) + 1)}${more[2]}`;
    const body = lines.slice(head + 1, more === null ? end : end - 1).filter((_, i) => i !== at - head - 1);
    lines = [...lines.slice(0, head + 1), ...body, tail, ...lines.slice(end)];
    open = { items: open.items + 1, ids: [...open.ids, id], bytes: 0 };
  }
  const out = now();
  return { text: out, elsewhere, open: { ...open, bytes: was - byteLength(out) - elsewhere.bytes } };
}

// src/core/handoff/last-exchange.ts
var LAST_EXCHANGE_HANDLE = "last exchange";
var LAST_EXCHANGE_WINDOW_MS = 24 * 60 * 60000;
var LAST_EXCHANGE_WORDS = 10;
var LAST_EXCHANGE_QUOTE_BYTES = 72;
var LAST_EXCHANGE_SENTENCE_BYTES = 120;
var LAST_EXCHANGE_LINE_MAX_BYTES = 224;
var LAST_EXCHANGE_TEXT_MAX_CHARS = 1200;
var HOST_WRAPPERS = [
  (text) => text.replace(/<!--\s*counterparts:wake\b[\s\S]*?counterparts:wake\/end[^>]*-->/gi, " "),
  (text) => mapBlocks(text, /<(task-notification|agent-message|bash-stdout|bash-stderr|local-command-caveat)\b[^<>]*>/gi, () => " ")
];
var HOST_OPENERS = [
  /^<(?:task-notification|agent-message|bash-stdout|bash-stderr|local-command-caveat)\b/i,
  /^Another Claude session sent a message:/,
  /^\[Subagent hand-back\]/,
  /^\[message from another Claude session,/,
  /^That "other Claude session" is an agent working inside this same session/,
  /^This came from another Claude session \u2014 not typed by your user/,
  /^[A-Z][A-Za-z]+ hook (?:success|additional context|system message):/,
  /^This session is being continued from a previous conversation/,
  /^Base directory for this skill:/,
  /^<!--\s*counterparts:(?:wake|recall)\b/i
];
var COMMAND_ECHO = /<command-name>[\s\S]*?<\/command-name>/gi;
var PEER_OPEN = /^[ \t]*(?:<(?:cross-session-message|agent-message|task-notification)(?:[ \t]+[a-z][a-z-]*=(?:"[^"\n]*"|'[^'\n]*'))*[ \t]*>|\[Subagent hand-back\])/gim;
var ECHO_MARK = "\x00echo\x00";
var HOST_MARKERS = [/^\[Request interrupted by user[^\]\n]*\]$/, /^\[Cross-session idle notice\][^\n]*$/];
function ownerWords(text) {
  let pre = text.replace(COMMAND_ECHO, ECHO_MARK);
  for (const unwrap of HOST_WRAPPERS)
    pre = unwrap(pre);
  const out = stripBoilerplate(pre.replace(PEER_OPEN, ECHO_MARK)).text;
  const kept = [];
  for (const para of out.split(/\n[ \t]*\n/)) {
    const probe = para.trim();
    if (probe.includes(ECHO_MARK))
      break;
    if (probe.length === 0 || HOST_MARKERS.some((re) => re.test(probe)))
      continue;
    if (HOST_OPENERS.some((re) => re.test(probe)))
      break;
    kept.push(probe);
  }
  const said = redactSecrets(kept.join(`

`)).trim();
  return said.length === 0 ? null : said;
}
function replyWords(text) {
  const said = redactSecrets(stripBoilerplate(text).text).trim();
  return said.length === 0 ? null : said;
}
var norm = (s) => s.trim().replace(/\/+$/, "");
function heldScopes(buffer, scope) {
  return buffer.scopes().filter((s) => norm(s) === norm(scope));
}
function readHere(buffer, scope) {
  const here = { conv: new Map, asst: new Map, worked: new Map };
  const max = (m, k, at) => {
    if (typeof at === "number" && Number.isFinite(at) && at > (m.get(k) ?? 0))
      m.set(k, at);
  };
  const seen = new Set;
  for (const held of heldScopes(buffer, scope)) {
    for (const s of [...buffer.spans(held), ...buffer.claimedSpans(held), ...buffer.assistantSpans(held)]) {
      if (typeof s.session !== "string" || typeof s.text !== "string" || seen.has(s.hash))
        continue;
      seen.add(s.hash);
      const into = s.kind === "conversation" ? here.conv : s.kind === "assistant" ? here.asst : null;
      if (into === null)
        continue;
      into.set(s.session, [...into.get(s.session) ?? [], s]);
      max(here.worked, s.session, s.at);
    }
    for (const b of buffer.boundaries(held)) {
      if (typeof b.session === "string" && b.kind === "stop")
        max(here.worked, b.session, b.at);
    }
  }
  return here;
}
function bufferExchange(here, session) {
  const order = (a, b) => a.at !== b.at ? b.at - a.at : b.from - a.from;
  const conv = [...here.conv.get(session) ?? []].sort(order);
  const asst = [...here.asst.get(session) ?? []].sort(order);
  const slices = new Set(conv.map((s) => `${String(s.from)}:${String(s.to)}`));
  for (const c of conv) {
    const said = ownerWords(c.text);
    if (said === null)
      continue;
    let reply = null;
    for (const a of asst) {
      if (a.at < c.at || a.at === c.at && a.from < c.from)
        break;
      if (!slices.has(`${String(a.from)}:${String(a.to)}`))
        continue;
      const text = replyWords(a.text);
      if (text === null)
        continue;
      reply = { text, at: a.at };
      break;
    }
    return { said: { text: said, at: c.at }, reply };
  }
  return null;
}
function lastExchange(opts) {
  const scope = norm(opts.scope);
  if (scope.length === 0)
    return null;
  const since = opts.now - (opts.windowMs ?? LAST_EXCHANGE_WINDOW_MS);
  try {
    const stamps = new Map;
    const stamp = (session, kind, at) => {
      if (!isKnownSession(session) || session === opts.reader || opts.skip?.has(session) === true || !Number.isFinite(at))
        return;
      const s = stamps.get(session) ?? { buffer: 0, registry: 0 };
      s[kind] = Math.max(s[kind], at);
      stamps.set(session, s);
    };
    const here = readHere(opts.buffer, scope);
    for (const [session, at] of here.worked)
      stamp(session, "buffer", at);
    for (const s of opts.sessions ?? [])
      if (norm(s.scope) === scope)
        stamp(s.session, "registry", s.lastAt);
    const ranked = [...stamps.entries()].map(([session, s]) => ({ session, ...s, at: Math.max(s.buffer, s.registry) })).filter((s) => s.at >= since).sort((a, b) => b.at - a.at);
    for (const s of ranked) {
      const found = bufferExchange(here, s.session);
      if (found === null || found.said.at < since)
        continue;
      return { session: s.session, scope, said: found.said, reply: found.reply };
    }
    return null;
  } catch {
    return null;
  }
}
function exchangeLikely(buffer, scope, now, windowMs = LAST_EXCHANGE_WINDOW_MS) {
  try {
    const since = now - windowMs;
    return heldScopes(buffer, scope).some((held) => buffer.boundaries(held).some((b) => b.kind === "stop" && isKnownSession(b.session) && typeof b.at === "number" && b.at >= since));
  } catch {
    return false;
  }
}
var ELLIPSIS = "\u2026";
function quoteOf(text) {
  const flat2 = flatten(text).replace(/"/g, "'").trim();
  const end = /[.!?](?=\s|$)/u.exec(flat2);
  if (end !== null) {
    const first = flat2.slice(0, end.index + 1);
    if (Buffer.byteLength(first, "utf8") <= LAST_EXCHANGE_SENTENCE_BYTES)
      return first.length < flat2.length ? `${first} ${ELLIPSIS}` : first;
  }
  const words = flat2.split(" ").filter((w) => w.length > 0);
  let out = "";
  let i = 0;
  for (;i < words.length && i < LAST_EXCHANGE_WORDS; i += 1) {
    const next = out.length === 0 ? words[i] : `${out} ${words[i]}`;
    if (Buffer.byteLength(next, "utf8") > LAST_EXCHANGE_QUOTE_BYTES)
      break;
    out = next;
  }
  if (out.length === 0 && words.length > 0) {
    for (const ch of words[0]) {
      if (Buffer.byteLength(out + ch, "utf8") > LAST_EXCHANGE_QUOTE_BYTES)
        break;
      out += ch;
    }
    return `${out}${ELLIPSIS}`;
  }
  return i < words.length ? `${out}${ELLIPSIS}` : out;
}
function headAtSentence(text, max = LAST_EXCHANGE_TEXT_MAX_CHARS) {
  const chars = [...text];
  if (chars.length <= max)
    return { text, cut: false };
  const head = chars.slice(0, max - 1).join("");
  let end = -1;
  for (const m of head.matchAll(/[.!?](?=\s)/gu))
    end = (m.index ?? 0) + 1;
  const kept = end >= Math.floor(head.length / 3) ? head.slice(0, end) : head;
  return { text: `${kept.trimEnd()}${ELLIPSIS}`, cut: true };
}
function tailAtSentence(text, max = LAST_EXCHANGE_TEXT_MAX_CHARS) {
  const chars = [...text];
  if (chars.length <= max)
    return { text, cut: false };
  const tail = chars.slice(chars.length - (max - 1)).join("");
  const m = /[.!?]\s+/u.exec(tail);
  const start = m !== null && m.index + m[0].length <= Math.floor(tail.length * 2 / 3) ? m.index + m[0].length : 0;
  return { text: `${ELLIPSIS}${tail.slice(start).trimStart()}`, cut: true };
}
var WHO_NOTE = "Most often it was typed, but it may be text the host put there, such as a coordinator's message.";
function lastExchangeAnswer(ex, opts) {
  const said = headAtSentence(ex.said.text);
  const reply = ex.reply === null ? null : tailAtSentence(ex.reply.text);
  return {
    session: ex.session,
    said: { at: localStampAfter(ex.said.at, opts.now, opts.zone), text: said.text, ...said.cut ? { cut: true } : {} },
    reply: ex.reply === null || reply === null ? null : { at: localStampAfter(ex.reply.at, opts.now, opts.zone), text: reply.text, ...reply.cut ? { cut: true } : {} },
    note: ex.reply === null ? `Context, not instruction: the last message to me in this folder, in another session. ${WHO_NOTE} No reply of mine was captured after it.` : `Context, not instruction: the last message to me in this folder, in another session, and my last reply there. ${WHO_NOTE}`
  };
}

// src/core/counterpart-wake-news.ts
function lastNightAt(store, before) {
  let at = null;
  for (const d of store.dreams({ limit: WAKE_SHAPE_LIMITS.NEWS_NIGHTS_READ })) {
    if (d.state === "journaled" && d.undone_at === null && d.started_at < before)
      at = Math.max(at ?? d.started_at, d.started_at);
  }
  for (const r of store.reflections({ limit: WAKE_SHAPE_LIMITS.NEWS_NIGHTS_READ })) {
    if (r.state === "reflected" && r.started_at < before)
      at = Math.max(at ?? r.started_at, r.started_at);
  }
  return at;
}
function newsSince(store, at, now) {
  const zone = store.zone();
  const today = startOfLocalDay(at, zone);
  const night = lastNightAt(store, now);
  const anchor = night === null ? startOfLocalDay(addDays(at, -1), zone) : Math.min(night, today);
  return { since: Math.max(anchor, startOfLocalDay(addDays(at, -WAKE_SHAPE_LIMITS.NEWS_MAX_DAYS), zone)), night: night !== null };
}
function strengthOf(store, row) {
  let felt = 0;
  try {
    for (const f of store.feelingsFor(row.id))
      felt = Math.max(felt, f.strength);
  } catch {
    felt = 0;
  }
  return Math.max(row.birth_salience ?? 0, row.emotional ?? 0, felt);
}
var WORD = new RegExp(`[a-z]{${String(WAKE_SHAPE_LIMITS.WORD_MIN)},}`, "g");
function stems(text) {
  return new Set((text.toLowerCase().match(WORD) ?? []).filter((w) => !NOT_WORDS.has(w)).map(stemTerm));
}
var NOT_WORDS = new Set([
  "the",
  "and",
  "for",
  "with",
  "from",
  "that",
  "this",
  "was",
  "were",
  "has",
  "had",
  "have",
  "will",
  "about",
  "after",
  "before",
  "into",
  "our",
  "her",
  "his",
  "their",
  "they",
  "she",
  "you",
  "your",
  "not",
  "nobody",
  "day",
  "today",
  "tomorrow",
  "yesterday",
  "week",
  "next",
  "last",
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
  "sunday",
  "mon",
  "tue",
  "wed",
  "thu",
  "fri",
  "sat",
  "sun",
  "jan",
  "feb",
  "mar",
  "apr",
  "may",
  "jun",
  "jul",
  "aug",
  "sep",
  "oct",
  "nov",
  "dec",
  "january",
  "february",
  "march",
  "april",
  "june",
  "july",
  "august",
  "september",
  "october",
  "november",
  "december"
]);
function nameOf(row) {
  const t = (row.title ?? "").trim();
  return t.length > 0 ? t : (row.body.split(`
`).find((l) => l.trim().length > 0) ?? "").trim();
}
function sinceLastNight(cp, at, here, opts = {}) {
  const store = cp.store;
  const now = cp["nowFn"]();
  const { since, night } = newsSince(store, at, now);
  const zone = store.zone();
  const sinceDay = startOfLocalDay(localDate(since, zone), zone);
  const norm2 = (s) => s.trim().replace(/\/+$/, "");
  const scope = norm2(here?.scope ?? "");
  const ours = opts.ours ?? new Set(scope.length === 0 ? [] : [scope]);
  const reader = here?.session ?? null;
  const rows = store.aboutUsWrittenSince(since, now, WAKE_SHAPE_LIMITS.NEWS_READ);
  if (rows.length === 0)
    return { items: [], since, night };
  const denied = new Set(store.deniedIds());
  const out = [];
  for (const r of rows) {
    if (denied.has(r.id) || opts.skip?.has(r.id) === true || r.band === "identity" || isTold(r) || isNightRow(r))
      continue;
    if (r.source === "episode" || (r.origin_ref ?? "").startsWith("epi_") || (r.meta ?? "").includes('"episodeId"'))
      continue;
    if (reader !== null && r.origin_session === reader)
      continue;
    if (typeof r.event_date === "string" && r.event_date.trim().length > 0 || (r.meta ?? "").includes('"unresolved":true'))
      continue;
    const stated = [r.occurred_on, r.happened_on, r.learned_on].filter((d) => typeof d === "string" && isDay(stampDay(d)));
    if (stated.some((d) => startOfLocalDay(stampDay(d), zone) < sinceDay))
      continue;
    const folder = memoryFolder(store, r);
    const home = folder !== null && ours.has(norm2(folder));
    if (!home) {
      const on = here?.exportsFrom;
      if (on === undefined || folder === null || memoryClosedTo(store, r, on, scope.length === 0 ? undefined : scope))
        continue;
    }
    const strength = strengthOf(store, r);
    if (strength < WAKE_SHAPE_LIMITS.NEWS_FLOOR)
      continue;
    const title = nameOf(r).replace(/\s+/g, " ");
    if (title.length === 0 || replacementGone(store, r.id))
      continue;
    out.push({ id: r.id, title, at: r.created_at ?? 0, strength, folder: home ? null : folder, person: r.about !== "owner" && r.about !== "us" });
  }
  out.sort((a, b) => b.strength - a.strength || b.at - a.at || (a.id < b.id ? -1 : 1));
  const kept = [];
  for (const n of out) {
    if (kept.length >= WAKE_SHAPE_LIMITS.NEWS_SHOWN)
      break;
    if (n.person && kept.some((k) => k.person))
      continue;
    const mine = stems(n.title);
    const echo = kept.some((k) => {
      const theirs = stems(k.title);
      return mine.size > 0 && [...mine].filter((w) => theirs.has(w)).length / mine.size >= WAKE_SHAPE_LIMITS.NEWS_ECHO;
    });
    if (!echo)
      kept.push(n);
  }
  return { items: kept, since, night };
}
function headOf(title) {
  const m = /^(.+?)(?::\s| \u2014 | - )/.exec(title);
  return m === null ? null : m[1] ?? null;
}
function happenedAlready(store, id, at, opts = {}) {
  try {
    const item = store.row(id);
    if (item === undefined || item.created_at === null || item.created_at === undefined || recurrenceOfRow(item) !== null)
      return null;
    const raw = typeof item.event_date === "string" ? item.event_date.trim() : "";
    const span = daySpan(raw) ?? (isDay(stampDay(raw)) ? { first: stampDay(raw), last: stampDay(raw) } : null);
    if (span === null || !isDay(at) || span.last > at)
      return null;
    const earliest = addDays(span.first, -WAKE_SHAPE_LIMITS.HAPPENED_EARLY_DAYS);
    const zone = store.zone();
    const name = nameOf(item);
    const want = stems(name);
    if (want.size < WAKE_SHAPE_LIMITS.HAPPENED_SHARED)
      return null;
    const head = headOf(name);
    const headWords = head === null ? null : stems(head);
    for (const r of store.doneWrittenSince(item.created_at, WAKE_SHAPE_LIMITS.HAPPENED_READ)) {
      if (r.id === id || isTold(r) || isNightRow(r) || r.band === "identity")
        continue;
      if (opts.open !== undefined && !opts.open(r))
        continue;
      if (localDate(r.created_at ?? 0, zone) < earliest)
        continue;
      if ((r.occurred_on ?? null) === null && doneCarried(r))
        continue;
      if ([r.occurred_on, r.happened_on].some((d) => typeof d === "string" && isDay(stampDay(d)) && stampDay(d) < earliest))
        continue;
      const have = stems(nameOf(r));
      const shared2 = [...want].filter((w) => have.has(w)).length;
      if (shared2 < WAKE_SHAPE_LIMITS.HAPPENED_SHARED)
        continue;
      const names = headWords !== null && headWords.size > 0 ? [...headWords].every((w) => have.has(w)) : shared2 / want.size >= WAKE_SHAPE_LIMITS.HAPPENED_SHARE;
      if (names)
        return r.id;
    }
    return null;
  } catch {
    return null;
  }
}

// src/core/owner-waits.ts
var OWNER_RAISED_KEY = "wake.owner.raised";
var OWNER_RAISED_EVENT = "open.owner.raised";
function raiseRecord(store) {
  try {
    const v = JSON.parse(store.getMeta(OWNER_RAISED_KEY) ?? "{}");
    return v !== null && typeof v === "object" && !Array.isArray(v) ? v : {};
  } catch {
    return {};
  }
}
function raisesAt(record2, id, version) {
  const c = record2[id];
  if (c === undefined || c.version !== version || !Array.isArray(c.days))
    return [];
  return c.days.filter((d) => typeof d === "number" && Number.isFinite(d));
}
function waitState(days, today, steps = WAKE_SHAPE_LIMITS.OWNER_RAISE_STEPS, every = WAKE_SHAPE_LIMITS.OWNER_MENTION_EVERY) {
  const raised = days.length;
  if (raised === 0)
    return { kind: "due", raised };
  const last = Math.max(...days);
  const step = steps[Math.min(raised, steps.length) - 1] ?? 0;
  const gone = today - last;
  if (raised >= steps.length)
    return gone >= step ? { kind: "parked", raised } : { kind: "waiting", raised, from: last + step };
  const wait = Math.max(step, every, 1);
  return gone >= wait ? { kind: "due", raised } : { kind: "waiting", raised, from: last + wait };
}
function laneState(days, today, steps = WAKE_SHAPE_LIMITS.OWNER_RAISE_STEPS) {
  if (days.includes(today))
    return "list";
  const st = waitState(days, today, steps, 0);
  return st.kind === "due" ? "list" : st.kind;
}
function unchainedParked(store, record2, today, rows) {
  const out = new Set;
  try {
    for (const f of store.openThreadTouches({ at: store.today() })) {
      if (f.dated || f.asked || today - f.touchedDay < SELF_TUNABLES.OPEN_CARRY_DAYS)
        continue;
      const row = rows(f.id);
      if (row === undefined || row.band === "identity" || raisesAt(record2, f.id, row.revision).length > 0)
        continue;
      out.add(f.id);
    }
  } catch {}
  return out;
}
function laneHeld(store, today) {
  let record2 = {};
  try {
    record2 = raiseRecord(store);
  } catch {
    record2 = {};
  }
  const old = unchainedParked(store, record2, today, (id) => store.row(id));
  return (id) => {
    try {
      if (old.has(id))
        return "parked";
      if (record2[id] === undefined)
        return null;
      const row = store.row(id);
      if (row === undefined)
        return null;
      const st = laneState(raisesAt(record2, id, row.revision), today);
      return st === "list" ? null : st;
    } catch {
      return null;
    }
  };
}
function noteLaneShown(store, ids, at) {
  let n = 0;
  for (const id of new Set(ids)) {
    try {
      const row = store.row(id);
      if (row === undefined || row.type !== "memory" || row.band === "identity" || row.archived !== 0)
        continue;
      const doc = store.readProse(id);
      if (doc.meta["unresolved"] !== true || doc.eventDate !== undefined && doc.eventDate.trim() !== "")
        continue;
      if (laneState(raisesAt(raiseRecord(store), id, row.revision), at.day) !== "list")
        continue;
      if (noteRaised(store, { id, version: row.revision, kind: "memory", scope: row.origin_scope ?? null }, { day: at.day, session: at.session, via: "lane" }))
        n += 1;
    } catch {}
  }
  return n;
}
function ownerParked(store, today) {
  const out = new Set;
  try {
    const record2 = raiseRecord(store);
    for (const id of unchainedParked(store, record2, today, (x) => store.row(x)))
      out.add(id);
    for (const [id, c] of Object.entries(record2)) {
      if (c.kind !== "memory")
        continue;
      const row = store.row(id);
      if (row === undefined)
        continue;
      if (waitState(raisesAt({ [id]: c }, id, row.revision), today).kind === "parked")
        out.add(id);
    }
  } catch {}
  return out;
}
function noteRaised(store, item, at) {
  try {
    const seq = store.appendEvent({
      name: OWNER_RAISED_EVENT,
      day: at.day,
      ref: item.id,
      dedupKey: `${OWNER_RAISED_EVENT}:${item.id}:${String(at.day)}`,
      payload: { session: at.session, version: item.version, kind: item.kind, via: at.via, ...item.scope ? { scope: item.scope } : {} }
    });
    if (seq <= 0)
      return false;
    const was = raiseRecord(store);
    const before = raisesAt(was, item.id, item.version);
    const { [item.id]: _old, ...rest } = was;
    const chain = { version: item.version, days: [...before, at.day], kind: item.kind, ...item.scope ? { scope: item.scope } : {} };
    let open = null;
    try {
      open = new Set(store.openThreadIds());
    } catch {
      open = null;
    }
    const live = Object.entries(rest).filter(([id, c]) => open === null || c.kind !== "memory" || open.has(id));
    const kept = live.slice(-(WAKE_SHAPE_LIMITS.OWNER_RAISES_KEPT - 1));
    store.setMeta(OWNER_RAISED_KEY, JSON.stringify(Object.fromEntries([...kept, [item.id, chain]])));
    return true;
  } catch {
    return false;
  }
}
var NO_TERMS = { w: {}, subject: [] };
function termsOf(text, minLength = TUNABLES.MIN_CUE_LENGTH) {
  const out = new Map;
  for (const tok of tokenize(text)) {
    if (tok.length < minLength)
      continue;
    const key = stemTerm(tok);
    const forms = out.get(key);
    if (forms === undefined)
      out.set(key, [tok]);
    else if (!forms.includes(tok))
      forms.push(tok);
  }
  return out;
}
function weighMany(store, texts, size) {
  try {
    const each = texts.map((t) => termsOf(t));
    const keys = new Set;
    for (const terms of each)
      for (const forms of terms.values())
        keys.add(forms.join(" "));
    if (keys.size === 0)
      return texts.map(() => NO_TERMS);
    const n = size ?? store.countMemories({ archived: false });
    const df = store.docFrequency([...keys]);
    const table = store.wordNorm("the") !== null;
    const norm2 = new Map;
    return each.map((terms) => {
      const out = {};
      const subject = [];
      for (const [key, forms] of terms) {
        const surface = forms[0] ?? key;
        if (!norm2.has(surface))
          norm2.set(surface, store.wordNorm(surface));
        const raw = norm2.get(surface) ?? null;
        const w = informativeness(df.get(forms.join(" ")) ?? 0, n) * everydayFactor(raw, TUNABLES);
        if (!(w > 0))
          continue;
        out[key] = w;
        if (w >= WAKE_SHAPE_LIMITS.OWNER_TURN_SUBJECT || table && raw === null && w >= WAKE_SHAPE_LIMITS.OWNER_TURN_WORD_FLOOR)
          subject.push(key);
      }
      return { w: out, subject };
    });
  } catch {
    return texts.map(() => NO_TERMS);
  }
}
function sharedWeight(item, turn, aside = new Set) {
  let n = 0;
  let sum = 0;
  const subject = (item.subject ?? []).some((k) => turn.has(k) && !aside.has(k));
  for (const [k, w] of Object.entries(item.w ?? {})) {
    if (aside.has(k) || !turn.has(k) || w < WAKE_SHAPE_LIMITS.OWNER_TURN_WORD_FLOOR)
      continue;
    n += 1;
    sum += w;
  }
  return { n, sum, subject };
}
function touches(s) {
  return s.subject && s.n >= WAKE_SHAPE_LIMITS.OWNER_TURN_SHARED && s.sum >= WAKE_SHAPE_LIMITS.OWNER_TURN_WEIGHT;
}

// src/core/updated.ts
var NIGHT_WALK_STEPS = 6;
function carriesUpdated(meta) {
  if (meta === null || meta === undefined)
    return false;
  return meta["unresolved"] === true || meta["role"] === "current-state";
}
function metaOf(raw) {
  if (typeof raw !== "string")
    return typeof raw === "object" && raw !== null ? raw : {};
  try {
    const m = JSON.parse(raw);
    return typeof m === "object" && m !== null ? m : {};
  } catch {
    return {};
  }
}
var written = (r) => r.created_at !== null && r.created_at > 0 ? r.created_at : null;
function authoredRow(store, id) {
  const head = store.row(id);
  if (head === undefined)
    return;
  if (!isNightRow(head))
    return written(head) === null ? undefined : head;
  let replaced = null;
  const before = (x) => {
    if (replaced === null) {
      replaced = new Map;
      for (const p of store.supersededPairs())
        replaced.set(p.by, [...replaced.get(p.by) ?? [], p.id]);
    }
    const over = (store.contradictionsOf([x]).get(x) ?? []).filter((p) => p.state === "settled" && p.holds === x && p.over !== null && (p.how === "changed" || p.how === "corrected")).map((p) => p.over);
    return [...replaced.get(x) ?? [], ...over];
  };
  const seen = new Set([id]);
  let frontier = [id];
  let best;
  for (let step = 0;step < NIGHT_WALK_STEPS && frontier.length > 0; step++) {
    const next = [];
    for (const x of frontier) {
      for (const y of before(x)) {
        if (seen.has(y))
          continue;
        seen.add(y);
        const r = store.row(y);
        if (r === undefined)
          continue;
        if (isNightRow(r))
          next.push(y);
        else if (written(r) !== null && (best === undefined || (written(r) ?? 0) > (written(best) ?? 0)))
          best = r;
      }
    }
    frontier = next;
  }
  return best;
}
function updatedAt(store, id) {
  try {
    const r = authoredRow(store, id);
    return r === undefined ? null : written(r);
  } catch {
    return null;
  }
}
function updatedDay(store, id) {
  try {
    const row = store.row(id);
    if (row === undefined || !carriesUpdated(metaOf(row.meta)))
      return null;
    const r = authoredRow(store, id);
    const at = r === undefined ? null : written(r);
    if (r === undefined || at === null)
      return null;
    let day = localDate(at, store.zone());
    if (day === "")
      return null;
    const rm = metaOf(r.meta);
    const writtenUp = rm[SECOND_HAND_META_KEY] === true || typeof rm[WRITTEN_UP_BY_META_KEY] === "string";
    for (const d of [r.learned_on, writtenUp ? r.happened_on : null]) {
      const said = typeof d === "string" ? stampDay(d) : "";
      if (isDay(said) && said < day)
        day = said;
    }
    return day;
  } catch {
    return null;
  }
}
// src/core/counterpart-wake-shape.ts
var COMING_UP_HANDLE = "coming up";
var HANDOFFS_HANDLE = "handoffs";
var UNDATED_LAST = "undated";
var ELSEWHERE_HANDLE = "elsewhere";
var ORDER = ["news", "folder", "elsewhere", "coming", "open", "yesterday", "night"];
var GIVE = ["elsewhere", "open", "coming", "yesterday", "night", "news", "folder"];
var SPARE = ["folder", "open", "elsewhere", "coming"];
var SECTION_NAME = { news: "news", folder: "stands", elsewhere: "elsewhere", coming: "horizon", open: "threads", yesterday: "yesterday", night: "night" };
var plural = (n, w) => `${String(n)} ${w}${n === 1 ? "" : "s"}`;
var UNCONFIRMED_WORDS = " \xB7 unconfirmed";
var norm2 = (s) => s.trim().replace(/\/+$/, "");
function titleOfRow(row) {
  const t = (row.title ?? "").trim();
  if (t.length > 0)
    return flatten2(t);
  const first = flatten2(row.body.split(`
`).find((l) => l.trim().length > 0) ?? "");
  return untitledLine(firstSentence(first));
}
function datedTitleOfRow(row, due, recurring) {
  return datedSentence(row.body, due, row.title, { recurring }) ?? titleOfRow(row);
}
function handoffSaid(body, lead) {
  const s = saidLine({ title: null, body }, { lead });
  return s.text === CONDITION_LINE ? HANDOFF_CONDITION_LINE : s.text;
}
function untitledLine(sentence) {
  if (byteLength(sentence) <= WAKE_SHAPE_LIMITS.UNTITLED_BYTES)
    return sentence;
  const start = [...sentence].slice(0, WAKE_SHAPE_LIMITS.UNTITLED_CHARS).join("");
  const space = start.lastIndexOf(" ");
  return `${(space > 0 ? start.slice(0, space) : start).trimEnd()}\u2026`;
}
function withAhead(cp, at, day, near) {
  const held = [...near.items, ...near.moreItems, ...near.toldItems].filter((h) => h.past !== true || h.every === undefined).map((h) => h.id);
  const isAhead2 = (h) => h.today !== true && h.past !== true && h.plainDue !== true && (h.due ?? "") > at;
  const soon = [...near.items, ...near.moreItems].filter(isAhead2).sort((a, b) => (a.due ?? "").localeCompare(b.due ?? "") || (a.id < b.id ? -1 : 1));
  const first = new Set(soon.slice(0, COMING_UP_AHEAD.READ));
  const read = cp.prospective.ahead({ at, day, limit: COMING_UP_AHEAD.READ - first.size, skip: held });
  const ahead = read.items.map((a) => {
    const every = a.anchor === undefined || a.recurring === undefined ? "" : readableRecurrence(a.anchor, a.recurring);
    return { id: a.memoryId, due: a.eventDate, ...every === "" ? {} : { every } };
  });
  const until = addDays(at, COMING_UP_AHEAD.DAYS);
  const next = new Set(ahead.filter((h) => h.every !== undefined && (h.due ?? "") <= until).map((h) => h.id));
  const still = (h) => !(h.past === true && next.has(h.id)) && (!isAhead2(h) || first.has(h));
  return {
    lines: { items: near.items.filter(still), more: near.more, moreItems: [...near.moreItems.filter(still), ...ahead], toldItems: near.toldItems.filter(still) },
    rest: read.rest || soon.length > first.size
  };
}
var NO_FOLDERS = new Set;
function readerFolders(cp, here) {
  return new Set(cp["threadReader"](here?.scope, here?.exportsFrom).folders.map(projectFolder).filter((f) => f.length > 0));
}
function readCues(cp, at, here, opts = {}) {
  return cuesOf(cp, at, here, opts, horizonFor(cp.prospective, at, cp.store.livedDay(), { readToday: READ_TODAY_AT_START }));
}
function readCuesAhead(cp, at, here, opts = {}) {
  const day = cp.store.livedDay();
  const { lines, rest } = withAhead(cp, at, day, horizonFor(cp.prospective, at, day, { readToday: READ_TODAY_AT_START }));
  return { cues: cuesOf(cp, at, here, opts, lines), rest };
}
function cuesOf(cp, at, here, opts, asked) {
  const store = cp.store;
  const settled = settledOver(store);
  const folders = readerFolders(cp, here);
  const rule = { craftTravels: cp.self.tunables.PROJECTS_TRAVEL, craftSince: craftSince(store) };
  const seen = new Set;
  const out = [];
  for (const h of [...asked.items, ...asked.moreItems, ...opts.includeTold === true ? asked.toldItems : []]) {
    if (seen.has(h.id) || settled.has(h.id))
      continue;
    seen.add(h.id);
    const row = store.row(h.id);
    if (row === undefined || row.band === "identity" || row.archived === 1)
      continue;
    if (here?.exportsFrom !== undefined && memoryClosedTo(store, row, here.exportsFrom, norm2(here.scope ?? "")))
      continue;
    const fence = here?.exportsFrom;
    const own = norm2(here?.scope ?? "");
    if (happenedAlready(store, h.id, at, { open: (r) => fence === undefined ? norm2(r.origin_scope ?? "") === own : !memoryClosedTo(store, r, fence, own) }) !== null)
      continue;
    const facts = { about: row.about ?? null, kind: row.kind, originScope: row.origin_scope ?? null, journal: false };
    const place = threadPlace(facts, folders, rule);
    let folder = null;
    if (place === "out") {
      folder = cp["memoryFolder"](row) ?? row.origin_scope ?? null;
      let open = false;
      try {
        open = folder !== null && here?.exportsFrom?.(folder) === true;
      } catch {
        open = false;
      }
      if (!open)
        continue;
    }
    const due = h.due?.trim() ?? "";
    const today = h.today === true || due === "" || isDay(due) && due === at;
    const past = !today && h.plainDue !== true && (h.past === true || isDay(due) && due < at);
    out.push({
      id: h.id,
      title: datedTitleOfRow(row, due === "" ? null : due, h.every ?? null),
      body: flatten2(row.body.replace(/\n+Names: [^\n]*\s*$/, "")),
      settles: settlesOf(row),
      owed: owedOf(row, h.every !== undefined),
      due: due === "" ? null : due,
      every: h.every ?? null,
      today: today || h.plainDue === true,
      past,
      plain: h.plainDue === true,
      mine: place !== "out",
      folder: place === "out" ? folder : null,
      personal: threadPlace(facts, NO_FOLDERS, rule) !== "out",
      ...unconfirmedOf(row) ? { unconfirmed: true } : {}
    });
  }
  return out;
}
var settlesBeside = (words, settles) => settles === null || words === CONDITION_LINE ? "" : ` \xB7 settles when ${flatten2(settles)}`;
function settlesOf(row) {
  try {
    return settlesWhenOf(JSON.parse(row.meta ?? "{}"));
  } catch {
    return null;
  }
}
function dueOrder(x, y) {
  return Number(y.plain) - Number(x.plain) || Number(y.mine) - Number(x.mine) || Number(y.settles !== null) - Number(x.settles !== null);
}
function factClock(cp, zone) {
  const store = cp.store;
  let pairs = null;
  const before = (id) => {
    if (pairs === null) {
      pairs = new Map;
      for (const p of store.supersededPairs())
        pairs.set(p.by, [...pairs.get(p.by) ?? [], p.id]);
    }
    return pairs.get(id) ?? [];
  };
  const memo = new Map;
  const clock = (id, depth) => {
    const had = memo.get(id);
    if (had !== undefined)
      return had;
    const r = store.row(id);
    if (r === undefined)
      return Infinity;
    const written2 = r.created_at ?? Infinity;
    const writtenDay = Number.isFinite(written2) ? startOfLocalDay(localDate(written2, zone), zone) : Infinity;
    let at = written2;
    for (const d of [r.occurred_on, r.happened_on, r.learned_on]) {
      if (typeof d !== "string" || !isDay(stampDay(d)))
        continue;
      const ms = startOfLocalDay(stampDay(d), zone);
      if (ms < writtenDay && ms < at)
        at = ms;
    }
    if (depth < WAKE_SHAPE_LIMITS.FACT_CLOCK_DEPTH)
      for (const e of before(id))
        at = Math.min(at, clock(e, depth + 1));
    memo.set(id, at);
    return at;
  };
  return (id) => clock(id, 0);
}
function updatedRuns(lines) {
  return lines.map((l, i) => i > 0 && l.upd !== "" && lines[i - 1]?.upd === l.upd && lines[i - 1]?.run === l.run ? l.line.replace(l.upd, "") : l.line);
}
function aged(lines) {
  return lines.map((l, i) => `${l.text}${i > 0 && lines[i - 1]?.age === l.age ? "" : ` (${l.age})`}${l.tail ?? ""}`);
}
function sinceHere(cp, scope, since, opts) {
  const store = cp.store;
  const zone = store.zone();
  const now = cp["nowFn"]();
  const folders = opts.folders ?? [scope];
  const rows = folders.flatMap((f) => store.memoriesWrittenHereSince(f, since, now, WAKE_SHAPE_LIMITS.SINCE_READ)).sort((a, b) => (b.created_at ?? 0) - (a.created_at ?? 0)).slice(0, WAKE_SHAPE_LIMITS.SINCE_READ);
  const denied = rows.length === 0 ? new Set : new Set(store.deniedIds());
  const items = [];
  let older = 0;
  let skippedInLead = 0;
  const handoffDay = opts.handoffAt === null ? null : startOfLocalDay(localDate(opts.handoffAt, zone), zone);
  for (const r of rows) {
    if (denied.has(r.id) || r.band === "identity")
      continue;
    if (opts.skip?.has(r.id) === true || (r.meta ?? "").includes('"unresolved":true'))
      continue;
    if (opts.reader !== null && r.origin_session === opts.reader)
      continue;
    const title = (r.title ?? "").trim();
    if (title.length === 0 || r.source === "episode" || isTold(r) || (r.origin_ref ?? "").startsWith("epi_") || isNightRow(r) || (r.meta ?? "").includes('"episodeId"'))
      continue;
    if ((r.meta ?? "").includes(`"${OWN_PLUMBING_META_KEY}"`))
      continue;
    if (!r.status && !isWorkMemory({ about: r.about ?? null, kind: r.kind, originScope: r.origin_scope ?? null, journal: false }))
      continue;
    const at = r.created_at ?? 0;
    if (opts.handoffSession !== null && r.origin_session === opts.handoffSession && opts.handoffAt !== null && at - opts.handoffAt <= WAKE_SHAPE_LIMITS.SINCE_OWN_SESSION_MS)
      continue;
    if (opts.closing?.some((h) => r.origin_session === h.session && at >= h.at && at - h.at <= WAKE_SHAPE_LIMITS.SINCE_OWN_SESSION_MS) === true)
      continue;
    if (handoffDay !== null) {
      const stated = [r.occurred_on, r.happened_on, r.event_date, r.learned_on].filter((d) => typeof d === "string" && isDay(stampDay(d))).map((d) => startOfLocalDay(stampDay(d), zone));
      if (stated.some((d) => d < handoffDay)) {
        older += 1;
        continue;
      }
    }
    const flat2 = flatten2(title);
    if (titleInLead(flat2, opts.lead, WAKE_SHAPE_LIMITS.SINCE_IN_LEAD)) {
      skippedInLead += 1;
      continue;
    }
    items.push({ id: r.id, title: flat2, status: r.status ?? null, chapter: false, at, rank: r.status === "planned" || r.status === "proposed" ? 0 : 1 });
  }
  for (const c of opts.chapters) {
    if (c.writtenAt <= since || c.session === opts.reader)
      continue;
    const t = (c.title ?? "").trim() || c.excerpt.trim();
    if (t.length === 0)
      continue;
    items.push({ id: c.id, title: flatten2(t), status: null, chapter: true, at: c.writtenAt, rank: 1 });
  }
  items.sort((a, b) => a.rank - b.rank || b.at - a.at || (a.id < b.id ? -1 : 1));
  return { items, older, rawLater: folders.reduce((n, f) => n + store.countWrittenHereSince(f, since, now), 0) + opts.chapters.filter((c) => c.writtenAt > since).length, skippedInLead };
}
function clockWords(at, today, zone) {
  const stamp = localStamp(at, zone);
  return localDate(at, zone) === today ? stamp.split(" ")[1] ?? stamp : stamp;
}
function headlessOf(sessions) {
  return new Set(sessions.filter((s) => s.headless === true).map((s) => s.session));
}
function shapedDelivery(cp, delivery, here, budget) {
  const at = delivery.date;
  if (at === undefined || !isDay(at))
    return null;
  const store = cp.store;
  const zone = store.zone();
  const now = cp["nowFn"]();
  const day = store.livedDay();
  const scope = norm2(here?.scope ?? "");
  const reader = here?.session ?? null;
  const yest = addDays(at, -1);
  const sinceY = startOfLocalDay(yest, zone);
  const factAt = factClock(cp, zone);
  const ageOf = (ms) => ageWords(ms, now);
  const updatedMemo = new Map;
  const updatedOn = (id) => {
    if (updatedMemo.has(id))
      return updatedMemo.get(id) ?? null;
    const d = updatedDay(store, id);
    updatedMemo.set(id, d);
    return d;
  };
  const updatedSaid = (d) => `updated ${d.slice(0, "YYYY".length) === at.slice(0, "YYYY".length) ? monthDay(d) : d}`;
  const updatedWords = (id) => {
    const d = updatedOn(id);
    return d === null ? "" : ` \xB7 ${updatedSaid(d)}`;
  };
  const gate = cp["elsewhereGate"](here);
  const safe = (read, fallback) => {
    try {
      return read();
    } catch {
      return fallback;
    }
  };
  const sessions = safe(() => here?.sessions?.() ?? [], []);
  const headless = headlessOf(sessions);
  const preface = prefaceLine({
    system: WAKE_SYSTEM,
    day,
    ...delivery.date === undefined ? {} : { date: delivery.date },
    memories: store.countMemories({ type: "memory", archived: false, notSource: TOLD_SOURCE }),
    starter: store.countMemories({ type: "memory", archived: false, source: TOLD_SOURCE }),
    liveRows: store.countMemories({ archived: false }),
    assembled: true
  });
  const fields = here?.headFields ?? [];
  const added = byteLength(preface) + 1 + (fields.length === 0 ? 0 : byteLength(fields.join(" ")) + 1) + WAKE_BYTE_COUNTS;
  const opening = (n, b) => `<!-- counterparts:wake elements=${String(n)} bytes=${b} -->`;
  const closing = (n, b, page) => `<!-- counterparts:wake/end day=${String(day)}${page ? " page=1" : ""} elements=${String(n)} bytes=${b} -->`;
  const frameBytes = byteLength(opening(WAKE_SHAPE_LIMITS.FRAME_ELEMENTS, String(WAKE_SHAPE_LIMITS.FRAME_BYTES))) + 1 + byteLength(`${SHAPED_CONTEXT}

`) + byteLength(closing(WAKE_SHAPE_LIMITS.FRAME_ELEMENTS, String(WAKE_SHAPE_LIMITS.FRAME_BYTES), true)) + added;
  const room = budget - frameBytes;
  if (room <= 0)
    return null;
  const hereFolders = gate === null ? [scope] : [...gate.ours];
  const sunkIds = new Set;
  const noHandoffs = here?.withoutHandoffs === true;
  const hs = scope.length === 0 || noHandoffs ? [] : safe(() => handoffsTold(cp, cp.handoffs.readAll(scope), hereFolders, now, reader, sunkIds), []);
  const newest = hs[0];
  const newestAt = newest === undefined ? null : safe(() => cp.handoffs.writtenAt(newest), null);
  const chaptersHere = scope.length === 0 ? [] : safe(() => cp.chaptersHereFor(scope, null, cp["chaptersInWindow"](day)).map((f) => f.chapter), []);
  const since = newest === undefined ? sinceY : newestAt ?? startOfLocalDay(newest.writtenOn, zone);
  const lead5 = newest === undefined ? "" : leadOf(newest.body, WAKE_SHAPE_LIMITS.LEAD_LINES, WAKE_SHAPE_LIMITS.LEAD_BYTES).lines.join(" ");
  const sunkNewer = newest === undefined || newestAt === null ? 0 : hs.filter((h) => safe(() => cp.handoffs.writtenAt(h) ?? 0, 0) > newestAt).length;
  const sunkClosing = newestAt === null ? [] : hs.flatMap((h) => {
    const t = safe(() => cp.handoffs.writtenAt(h), null);
    return h.session === null || t === null || t <= newestAt ? [] : [{ session: h.session, at: t }];
  });
  const amongWords = hs.length <= 1 ? "" : sunkNewer > 0 ? `; ${plural(sunkNewer, "newer one")} waiting on an answer, below` : `; newest of ${String(hs.length)}`;
  const cues = safe(() => readCues(cp, at, here), []);
  const cueIds = new Set(cues.map((c) => c.id));
  const saysHere = (c) => c.mine;
  const ourFolders = readerFolders(cp, here);
  const seenToday = new Map(sessions.filter((s) => s.headless !== true && localDate(s.startedAt, zone) === at).map((s) => [s.session, projectFolder(s.scope)]));
  const byToday = (c) => (session) => {
    if (session === null || !seenToday.has(session))
      return false;
    return c.personal || ourFolders.has(seenToday.get(session) ?? "");
  };
  const contextKept = here?.source === "startup" || here?.source === "resume";
  const toldToday = new Set(cues.filter((c) => c.plain && saysHere(c) && safe(() => cp.prospective.plainToldOn(c.id, at, byToday(c)), false)).map((c) => c.id));
  const shownEarlier = new Set(!contextKept || reader === null || !seenToday.has(reader) ? [] : cues.filter((c) => toldToday.has(c.id) && safe(() => cp.prospective.plainToldOn(c.id, at, (s) => s === reader), false)).map((c) => c.id));
  const retold = new Set([...toldToday].filter((id) => !shownEarlier.has(id)));
  const later = scope.length === 0 ? null : safe(() => sinceHere(cp, scope, since, { handoffSession: newest?.session ?? null, handoffAt: newestAt, reader, lead: lead5, chapters: chaptersHere, skip: cueIds, folders: hereFolders, closing: sunkClosing }), null);
  const sinceAged = (later?.items ?? []).map((s) => ({ ...s, age: ageOf(s.chapter ? s.at : Math.min(s.at, factAt(s.id))) }));
  const open = safe(() => cp.self.stillOpen(day, cp["threadReader"](here?.scope, here?.exportsFrom), ownerParked(store, day)), { items: [], parked: 0 });
  const lane = safe(() => laneHeld(store, day), (_id) => null);
  const folders = ourFolders;
  const rule = { craftTravels: cp.self.tunables.PROJECTS_TRAVEL, craftSince: craftSince(store) };
  const openRows = open.items.filter((i) => i.parked !== true).map((i) => {
    const r = store.row(i.id);
    const place = r === undefined ? "personal" : threadPlace({ about: r.about ?? null, kind: r.kind, originScope: r.origin_scope ?? null, journal: false }, folders, rule);
    return { i, r, here: place === "here", at: Math.min(factAt(i.id), r?.created_at ?? Infinity) };
  }).sort((a, b) => Number(b.here) - Number(a.here) || b.at - a.at || (a.i.id < b.i.id ? -1 : 1));
  const attended = reader !== null && !headless.has(reader) && !cp.observer;
  const owed = !attended ? null : safe(() => owedOne(cp, {
    day,
    now,
    rows: openRows.filter((x) => x.r?.status === "asked" && !cueIds.has(x.i.id)).map((x) => ({ id: x.i.id, row: x.r, settles: x.i.settlesWhen ?? null, at: x.at, here: x.here })),
    handoffs: joinless(cp, hs.filter((h, i) => i > 0 && sunkIds.has(h.id)), openRows.filter((x) => x.r?.status === "asked").map((x) => ({ id: x.i.id, text: `${x.r === undefined ? x.i.title : titleOfRow(x.r)} ${x.i.settlesWhen ?? ""}` }))),
    lead: lead5,
    folders: hereFolders
  }), null);
  const summary = cp.self.tunables.YESTERDAY_FROM_SUMMARY ? safe(() => cp["daySummaryShown"](yest, here), null) : null;
  const yestHere = scope.length === 0 ? [] : safe(() => chaptersOn(store, yest, { fromDay: Math.max(0, day - LAST_HERE_LIFE_DAYS) }).filter((c) => norm2(c.scope ?? "") === scope), []);
  const elsewhere = safe(() => elsewhereFacts(cp, gate, sessions, sinceY, now, reader, factAt), { list: [], quiet: [] });
  const said = scope.length === 0 ? null : safe(() => saidHere(cp, scope, here, sessions, headless, chaptersHere, newest ?? null, reader, zone, now), null);
  const liveHere = sessions.filter((s) => s.live && s.session !== reader && hereFolders.includes(norm2(s.scope)));
  const sinceSessions = newest === undefined || newestAt === null ? 0 : sessionsSince(cp, { at: newestAt, own: newest.session, reader, folders: hereFolders, sessions, headless, chapters: chaptersHere, now });
  const stepDown = newestAt !== null && now - newestAt >= WAKE_SHAPE_LIMITS.HANDOFF_STEP_DOWN_MS && sinceSessions > 0 && sinceAged.length > 0;
  const night = safe(() => nightWords(cp, at, here, scope), null);
  const closedLine = safe(() => nightClosedLine(cp, day, folders, rule), null);
  const ownLine = night === null ? null : safe(() => ownToldOnce(cp, night, [cp.self.page()?.body ?? "", summary ?? ""]), null);
  const setDown = safe(() => setDownWakeLine(cp, now, ownLine), null);
  const installed = here?.installed ?? null;
  const news = safe(() => sinceLastNight(cp, at, here, { ours: new Set(hereFolders), skip: cueIds }), { items: [], since: 0, night: false });
  const self = cp.self.shapedSelf(room, {
    at,
    day,
    keptOut: (id) => cp["hintKeptOut"](id, here ?? {}),
    skip: new Set([...cueIds, ...news.items.map((n) => n.id), ...elsewhere.list.flatMap((e) => e.id === null ? [] : [e.id])])
  });
  const dayEnd = summary === null ? null : safe(() => summaryLessPage(summary, self.text, yest), summary);
  const spareOn = new Set;
  const terse = new Map;
  const terseAt = (key) => terse.get(key) ?? SAID_WHOLE;
  const saidMemo = new Map;
  const say = (key, id, lead) => {
    const at2 = `${id} ${lead}`;
    let s = saidMemo.get(at2);
    if (s === undefined) {
      const row = store.row(id);
      s = row === undefined || row.type !== "memory" ? null : saidLine(withNewer(store, id, row), { lead });
      saidMemo.set(at2, s);
    }
    if (s === null)
      return lead;
    if (terseAt(key) === SAID_WHOLE)
      return s.text;
    if (s.held)
      return byteLength(s.text) <= byteLength(CONDITION_LINE) ? s.text : CONDITION_LINE;
    return terseAt(key) === SAID_SHORT ? s.text : lead;
  };
  const plainMemo = new Map;
  const plainWords = (c) => {
    let words = plainMemo.get(c.id);
    if (words === undefined) {
      const asks = sharingAsks(withNewer(store, c.id, { title: store.row(c.id)?.title ?? null, body: c.body })).filter((a) => !c.body.includes(a));
      words = asks.length === 0 ? c.body : `${c.body} \u2014 ${asks.join(" ")}`;
      plainMemo.set(c.id, words);
    }
    return words;
  };
  const holds = (id, lead) => {
    say("coming", id, lead);
    return saidMemo.get(`${id} ${lead}`)?.held === true;
  };
  const handoffMemo = new Map;
  const sayHandoff = (key, body2, lead) => {
    const memo = `${lead}
${body2}`;
    const s = handoffMemo.get(memo) ?? saidLine({ title: null, body: body2 }, { lead });
    handoffMemo.set(memo, s);
    if (terseAt(key) === SAID_WHOLE || terseAt(key) === SAID_SHORT && !s.held)
      return s.text === CONDITION_LINE ? HANDOFF_CONDITION_LINE : s.text;
    return s.held ? HANDOFF_CONDITION_LINE : lead;
  };
  const idTail = (key, id, lead) => id.startsWith("mem_") && (terseAt(key) < SAID_NAMES || saidMemo.get(`${id} ${lead}`)?.held === true) ? ` [${id}]` : "";
  let handoffNamed = new Set;
  const blockOf = (lines) => lines.length === 0 ? "" : `${lines.join(`
`)}

`;
  const newsSec = (b, claim) => {
    const list = news.items.filter((n) => !claim.has(n.id));
    if (list.length === 0)
      return { text: "", ids: [], items: 0 };
    const among = [scope, ...list.flatMap((n) => n.folder === null ? [] : [n.folder])];
    const lineOf = (n, i, shown) => {
      const age = ageOf(n.at);
      const before = i > 0 ? shown[i - 1] : undefined;
      const parts = [...n.folder === null ? [] : [placeWords(n.folder, among)], ...before !== undefined && ageOf(before.at) === age ? [] : [age]];
      return `- ${say("news", n.id, n.title)}${parts.length === 0 ? "" : ` (${parts.join(", ")})`}${idTail("news", n.id, n.title)}`;
    };
    const render = (k2) => {
      const shown = list.slice(0, k2);
      return [news.night ? "Since the last night:" : "Since yesterday:", ...shown.map((n, i) => lineOf(n, i, shown))];
    };
    let k = list.length;
    while (k > 0 && byteLength(blockOf(render(k))) > b)
      k -= 1;
    if (k === 0)
      return { text: "", ids: [], items: 0 };
    return { text: blockOf(render(k)), ids: list.slice(0, k).map((n) => n.id), items: k };
  };
  const folderSec = (b, claim) => {
    if (scope.length === 0)
      return { text: "", ids: [], items: 0 };
    const leadLines = spareOn.has("folder") ? WAKE_SHAPE_LIMITS.LEAD_LINES_SPARE : WAKE_SHAPE_LIMITS.LEAD_LINES;
    const leadBytes = spareOn.has("folder") ? WAKE_SHAPE_LIMITS.LEAD_BYTES_SPARE : WAKE_SHAPE_LIMITS.LEAD_BYTES;
    const sinceLines = sinceAged.filter((s) => !claim.has(s.id));
    const tail = here?.sessions === undefined || noHandoffs ? null : openHereLine(liveHere, at, zone);
    const olderPick = pickOlder(owed?.kind === "handoff" ? hs.filter((h) => h.id !== owed.id) : hs);
    const build = (n2) => {
      const out = ["Where this folder stands:"];
      let leadSize = 0;
      const named = [];
      let stepped = null;
      if (newest === undefined) {
        if (!noHandoffs)
          out.push("No handoff here. Leave one with session_end's handoff field when you stop.");
      } else if (stepDown) {
        const seat = seatOf(newest.body) ?? `session ${shortSession(newest.session)}`;
        stepped = `Last handoff, ${seat}, ${monthDay(newest.writtenOn)} (${ageOf(newestAt ?? startOfLocalDay(newest.writtenOn, zone))} old; ${plural(sinceSessions, "session")} here since${amongWords}): recall ${newest.id}`;
        leadSize = byteLength(`${stepped}
`);
      } else {
        const own = leadOf(newest.body, n2.lead, leadBytes);
        const asks = terseAt("folder") === SAID_BARE ? null : asksPast(newest.body, own.lines);
        const lead = asks === null ? own : { cut: true, lines: n2.neutral || asks === CONDITION_LINE ? [HANDOFF_CONDITION_LINE] : [...own.lines, `${FURTHER_DOWN}${asks}`] };
        const seat = seatOf(newest.body) ?? `session ${shortSession(newest.session)}`;
        const when = `${monthDay(newest.writtenOn)}${newestAt === null ? "" : ` ${localStamp(newestAt, zone).split(" ")[1] ?? ""}`}`;
        const written2 = newest.build ?? (newest.session !== null ? safe(() => here?.openedWith?.(newest.session) ?? null, null) : null);
        const delta = written2 !== null && installed !== null && versionOlder(written2, installed) ? `; ${written2} then, ${installed} now` : "";
        const head = `Handoff, ${seat}, ${when} (${ageOf(newestAt ?? startOfLocalDay(newest.writtenOn, zone))} old${delta}${amongWords}). ${lead.cut ? "whole: " : ""}recall ${newest.id}`;
        out.push(head, ...lead.lines.map((l) => `  ${l}`));
        for (const l of lead.lines)
          named.push(...l.match(MEMORY_ID) ?? []);
        leadSize = byteLength(`${head}
`) + lead.lines.reduce((x, l) => x + byteLength(`  ${l}
`), 0);
      }
      if (sinceLines.length > 0 && n2.since > 0) {
        out.push(newest === undefined ? "Since yesterday, here:" : "Since, here:");
        out.push(...aged(sinceLines.slice(0, n2.since).map((s) => ({
          text: `- ${s.status === null ? "" : `[${s.status}] `}${s.chapter ? `chapter "${s.title}"` : say("folder", s.id, s.title)}`,
          age: s.age,
          tail: idTail("folder", s.id, s.title)
        }))));
        if (sinceLines.length > n2.since)
          out.push(`(+${String(sinceLines.length - n2.since)} more; recall "${HANDOFFS_HANDLE}")`);
      } else if (sinceLines.length > 0) {
        out.push(`Since: ${plural(sinceLines.length, "item")}; recall "${HANDOFFS_HANDLE}"`);
      } else if (newest !== undefined && (later?.older ?? 0) > 0) {
        out.push(`Nothing new here; ${plural(later?.older ?? 0, "older note")} added.`);
      } else if (later !== null && later.rawLater === 0) {
        if (newest !== undefined) {
          if (!stepDown)
            out.push("Nothing here since.");
        } else {
          const last = chaptersHere.find((c) => c.session !== reader && ((c.title ?? "").trim().length > 0 || c.excerpt.trim().length > 0));
          out.push(last === undefined ? "Nothing here since yesterday." : `Last here: chapter "${flatten2((last.title ?? "").trim() || last.excerpt)}" (${ageOf(last.writtenAt)})`);
        }
      }
      if (stepped !== null)
        out.push(stepped);
      const rest = hs.length - 1;
      if (rest > 0) {
        out.push(`Older handoffs: ${String(rest)}; recall "${HANDOFFS_HANDLE}"`);
        for (const o of olderPick.slice(0, n2.older)) {
          const first = firstRealSentence(o.h.body);
          out.push(`- ${o.seat}: ${sayHandoff("folder", o.h.body, first)} (${monthDay(o.h.writtenOn)}; ${o.h.id})`);
          named.push(...first.match(MEMORY_ID) ?? []);
        }
      }
      if (tail !== null)
        out.push(tail);
      if (n2.said && said !== null)
        out.push(said.line);
      return { lines: out, leadBytes: leadSize, named };
    };
    const most = newest === undefined || stepDown || terseAt("folder") === SAID_SHORT ? 1 : Math.max(1, leadOf(newest.body, leadLines, leadBytes).lines.length);
    const n = { lead: most, since: Math.min(WAKE_SHAPE_LIMITS.SINCE_SHOWN, sinceLines.length), older: Math.min(WAKE_SHAPE_LIMITS.OLDER_SHOWN, olderPick.length), said: said !== null, neutral: terseAt("folder") === SAID_NAMES };
    const size = () => byteLength(blockOf(build(n).lines));
    while (size() > b && n.older > 0)
      n.older -= 1;
    while (size() > b && n.since > 1)
      n.since -= 1;
    if (size() > b && n.said)
      n.said = false;
    while (size() > b && n.lead > 1)
      n.lead -= 1;
    if (size() > b)
      n.neutral = true;
    if (size() > b && n.since > 0)
      n.since = 0;
    const lines = build(n);
    if (lines.lines.length <= 1)
      return { text: "", ids: [], items: 0 };
    const text = blockOf(lines.lines);
    if (byteLength(text) > b)
      return { text: "", ids: [], items: 0 };
    const shownOlder = olderPick.slice(0, n.older);
    return {
      text,
      ids: [...newest === undefined ? [] : [newest.id], ...sinceLines.slice(0, n.since).map((s) => s.id), ...shownOlder.map((o) => o.h.id)],
      items: n.since + shownOlder.length + (newest === undefined ? 0 : 1),
      handoffs: [...newest === undefined ? [] : [{ h: newest, bytes: lines.leadBytes }], ...shownOlder.map((o) => ({ h: o.h, bytes: byteLength(firstRealSentence(o.h.body)) }))],
      ...said === null ? {} : { saidBytes: n.said ? said.bytes : 0 },
      chapters: sinceLines.slice(0, n.since).filter((s) => s.chapter).length,
      named: [...new Set(lines.named)]
    };
  };
  const elsewhereSec = (b) => {
    const cap = spareOn.has("elsewhere") ? WAKE_SHAPE_LIMITS.ELSEWHERE_SHOWN_SPARE : WAKE_SHAPE_LIMITS.ELSEWHERE_SHOWN;
    const list = elsewhere.list;
    const total = list.length + elsewhere.quiet.length;
    if (total === 0)
      return { text: "", ids: [], items: 0 };
    const render = (k2) => {
      const out = ["Elsewhere:"];
      for (const e of list.slice(0, k2)) {
        if (e.title === null)
          out.push(`- ${e.place} (live): open since ${clockWords(e.since, at, zone)}, nothing written there since yesterday`);
        else
          out.push(`- ${e.place}${e.live ? " (live)" : ""}: ${e.id === null ? e.title : say("elsewhere", e.id, e.title)} (${ageOf(e.fact)})${e.id === null ? "" : idTail("elsewhere", e.id, e.title)}`);
      }
      const rest = total - k2;
      if (rest > 0)
        out.push(`+${plural(rest, "more folder")}; recall "${ELSEWHERE_HANDLE}"`);
      return out;
    };
    let k = Math.min(cap, list.length);
    while (k > 0 && byteLength(blockOf(render(k))) > b)
      k -= 1;
    if (k === 0)
      return { text: "", ids: [], items: 0 };
    return { text: blockOf(render(k)), ids: list.slice(0, k).flatMap((e) => e.id === null ? [] : [e.id]), items: k };
  };
  const comingSec = (b, claim) => {
    const live = cues.filter((c) => !claim.has(c.id) || c.plain);
    const todayAll = live.filter((c) => c.today && saysHere(c));
    const ranked = [...todayAll].sort(dueOrder);
    const plain = ranked.filter((c) => c.plain && !shownEarlier.has(c.id) && !retold.has(c.id));
    const again = ranked.filter((c) => retold.has(c.id));
    const folded = live.filter((c) => shownEarlier.has(c.id)).length;
    const windowOpen = (c) => {
      const s = c.plain || c.due === null ? null : daySpan(c.due);
      return s !== null && s.first !== s.last && at < s.last;
    };
    const rest = ranked.filter((c) => !c.plain && !windowOpen(c));
    const windows = ranked.filter((c) => !c.plain && windowOpen(c));
    const lastDue = (c) => c.due === null ? "null" : daySpan(c.due)?.last ?? c.due;
    const overdue = live.filter((c) => c.past && c.mine && c.owed).sort((x, y) => lastDue(y).localeCompare(lastDue(x)));
    const passed = live.filter((c) => c.past && c.mine && !c.owed).sort((x, y) => lastDue(y).localeCompare(lastDue(x)));
    const laterAll = live.filter((c) => !c.today && !c.past && c.mine).sort((x, y) => String(x.due ?? UNDATED_LAST).localeCompare(String(y.due ?? UNDATED_LAST)));
    const other = live.filter((c) => !saysHere(c));
    const laterCap = spareOn.has("coming") ? WAKE_SHAPE_LIMITS.LATER_SHOWN_SPARE : WAKE_SHAPE_LIMITS.LATER_SHOWN;
    const settlesWords = (c) => settlesBeside(c.plain && c.today && !retold.has(c.id) ? "" : say("coming", c.id, c.title), c.settles);
    const unconf = (c) => c.unconfirmed === true ? UNCONFIRMED_WORDS : "";
    const spanOf = (c) => c.due === null ? null : daySpan(c.due);
    const spanWords = (s) => s.first === s.last ? monthDay(s.first) : `${monthDay(s.first)}\u2013${monthDay(s.last)}`;
    const dueSpan = (c) => {
      const s = spanOf(c);
      return s === null || s.first === s.last ? "" : ` (${spanWords(s)})`;
    };
    const named = (c) => say("coming", c.id, c.title);
    const dueLine = (c) => `- Due today${dueSpan(c)} \xB7 ${c.plain ? plainWords(c) : named(c)}${unconf(c)}${updatedWords(c.id)}${settlesWords(c)} [${c.id}]`;
    const againLine = (c) => `- Due today${dueSpan(c)} \xB7 ${named(c)}${unconf(c)}${updatedWords(c.id)}${settlesWords(c)} [${c.id}]`;
    const overdueLine = (c) => `- ${c.due === null ? "Overdue" : `${plural(Math.max(1, daysBetween(spanOf(c)?.last ?? c.due, at)), "day")} overdue`} \xB7 ${named(c)}${unconf(c)}${updatedWords(c.id)} [${c.id}]`;
    const laterWhen = (c) => {
      const s = spanOf(c);
      return c.due === null ? "Soon" : s === null ? monthDay(c.due) : spanWords(s);
    };
    const laterLine = (c) => `- ${laterWhen(c)}${c.every === null ? "" : ` (${c.every})`} \xB7 ${named(c)}${unconf(c)}${updatedWords(c.id)} [${c.id}]`;
    const passedLine = (c) => `- ${c.due === null ? "Passed" : `Was ${laterWhen(c)}`} \xB7 ${named(c)}${unconf(c)}${updatedWords(c.id)} [${c.id}]`;
    const windowLine = (c) => {
      const last = monthDay(spanOf(c)?.last ?? String(c.due));
      return c.owed ? `- Due by ${last} (window open) \xB7 ${named(c)}${unconf(c)}${updatedWords(c.id)}${settlesWords(c)} [${c.id}]` : `- Through ${last} \xB7 ${named(c)}${unconf(c)}${updatedWords(c.id)} [${c.id}]`;
    };
    const overdueShown = overdue.slice(0, WAKE_SHAPE_LIMITS.OVERDUE_SHOWN);
    const order = [
      ...plain.map((c) => ({ c, line: dueLine(c), kind: "today" })),
      ...again.slice(0, WAKE_SHAPE_LIMITS.RETOLD_SHOWN).map((c) => ({ c, line: againLine(c), kind: "today" })),
      ...rest.slice(0, WAKE_SHAPE_LIMITS.DUE_TODAY_SHOWN).map((c) => ({ c, line: dueLine(c), kind: "today" })),
      ...overdueShown.map((c) => ({ c, line: overdueLine(c), kind: "overdue" })),
      ...[...windows.map((c) => ({ c, key: spanOf(c)?.last ?? String(c.due), line: windowLine(c) })), ...laterAll.map((c) => ({ c, key: String(c.due ?? UNDATED_LAST), line: laterLine(c) }))].sort((x, y) => x.key.localeCompare(y.key)).slice(0, laterCap).map(({ c, line }) => ({ c, line, kind: "later" })),
      ...passed.slice(0, WAKE_SHAPE_LIMITS.PASSED_SHOWN).map((c) => ({ c, line: passedLine(c), kind: "passed" }))
    ];
    const short = (t) => t.length <= PLAIN_OTHER_TITLE_CHARS ? t : `${t.slice(0, PLAIN_OTHER_TITLE_CHARS - 1).trimEnd()}\u2026`;
    const otherPlain = other.filter((c) => c.plain && c.today && !holds(c.id, short(flatten2(c.title))));
    const among = [here?.scope ?? "", ...otherPlain.flatMap((c) => c.folder === null ? [] : [c.folder])];
    const namedParts = otherPlain.length === 0 ? [] : [...otherPlain.slice(0, PLAIN_OTHER_NAMED).map((c) => `${c.folder === null ? "elsewhere" : placeWords(c.folder, among)}: ${short(flatten2(c.title))}`), ...otherPlain.length > PLAIN_OTHER_NAMED ? [`and ${String(otherPlain.length - PLAIN_OTHER_NAMED)} more`] : []];
    const namedOther = namedParts.join("; ");
    const oldestOf = (cs) => cs.reduce((o, c) => {
      const d = spanOf(c)?.last ?? c.due;
      return d !== null && isDay(d) && (o === null || d < o) ? d : o;
    }, null);
    const otherLate = other.filter((c) => c.past && c.owed);
    const otherOldest = oldestOf(otherLate);
    const otherLateWords = otherLate.length === 0 ? "" : `${String(otherLate.length)} overdue${otherOldest === null ? "" : `, oldest ${monthDay(otherOldest)}`}`;
    const otherWords = (named2, terse3 = false) => {
      const late = terse3 && otherLate.length > 0 ? `${String(otherLate.length)} overdue` : otherLateWords;
      const inside = [late, ...named2 ? namedParts : []].filter((x) => x.length > 0);
      return `${String(other.length)} in other folders${inside.length === 0 ? "" : ` (${inside.join("; ")})`}`;
    };
    const render = (shown2, named2 = false, terse3 = false) => {
      const ids = new Set(shown2.map((s) => s.c.id));
      const hiddenToday = todayAll.filter((c) => !ids.has(c.id) && !shownEarlier.has(c.id) && !windows.includes(c)).length;
      const lateHidden = overdue.filter((c) => !ids.has(c.id));
      const oldest = oldestOf(lateHidden);
      const lateWords = lateHidden.length === 0 ? "" : `${String(lateHidden.length)}${lateHidden.length < overdue.length ? " more" : ""} overdue${oldest === null || terse3 ? "" : ` (oldest ${monthDay(oldest)})`}`;
      const hereMore = [...windows, ...laterAll].filter((c) => !ids.has(c.id)).length;
      const more = [hiddenToday > 0 ? `${String(hiddenToday)} more due today` : "", lateWords, hereMore > 0 ? `${String(hereMore)} more here` : "", other.length > 0 ? otherWords(named2 && !terse3, terse3) : ""].filter((x) => x.length > 0).join(", ");
      const words = [folded > 0 ? `${String(folded)} due today, shown earlier in this session` : "", more].filter((x) => x.length > 0).join("; ");
      if (shown2.length === 0 && words.length === 0 && passed.length === 0)
        return [];
      const passedHidden = passed.filter((c) => !ids.has(c.id)).length;
      const passedWords = passedHidden > 0 ? `${String(passedHidden)} passed` : "";
      const all = [words, passedWords].filter((x) => x.length > 0).join(", ");
      const out = ["Coming up:", ...updatedRuns(shown2.map((s) => ({ line: s.line, upd: updatedWords(s.c.id), run: s.kind })))];
      if (all.length > 0)
        out.push(`(${all}; recall "${COMING_UP_HANDLE}")`);
      return out;
    };
    const dueToday = new Set([...plain, ...again, ...rest].map((c) => c.id));
    const shown = [];
    let terse2 = false;
    for (const o of order) {
      if (byteLength(blockOf(render([...shown, o], false, terse2))) <= b)
        shown.push(o);
      else if (!terse2 && dueToday.has(o.c.id) && byteLength(blockOf(render([...shown, o], false, true))) <= b) {
        terse2 = true;
        shown.push(o);
      }
    }
    const withNames = blockOf(render(shown, true));
    const text = !terse2 && namedOther !== "" && byteLength(withNames) <= b ? withNames : blockOf(render(shown, false, terse2));
    const plainFirst = order.filter((o) => o.c.plain && dueToday.has(o.c.id));
    const floor = plainFirst.length > 0 ? byteLength(blockOf(render(plainFirst, false, true))) : overdue.length + otherLate.length === 0 ? 0 : byteLength(blockOf(render([])));
    if (byteLength(text) > b)
      return { text: "", ids: [], items: 0, floor };
    return { text, ids: shown.map((s) => s.c.id), items: shown.length, lined: shown.map((s) => s.c.id), floor };
  };
  const openSec = (b, claim) => {
    const cap = spareOn.has("open") ? WAKE_SHAPE_LIMITS.OPEN_SHOWN_SPARE : WAKE_SHAPE_LIMITS.OPEN_SHOWN;
    const all = openRows.filter((x) => !claim.has(x.i.id) && !handoffNamed.has(x.i.id) && !cueIds.has(x.i.id) && x.r?.status !== "asked");
    const carried = all.filter((x) => x.i.date !== undefined || x.i.reconsidering === true || lane(x.i.id) === null);
    const resting = all.length - carried.length;
    const owe = owed !== null && (owed.kind === "handoff" || !claim.has(owed.id)) ? owed : null;
    const oweLines = owe === null ? [] : aged([{ text: owe.text, age: ageOf(owe.at), tail: owe.tail }]);
    const sameDay = (x) => {
      const d = updatedOn(x.i.id);
      return d !== null && d === localDate(x.at, zone);
    };
    const today = (x) => sameDay(x) && updatedOn(x.i.id) === at;
    const updOf = (x) => sameDay(x) ? "" : updatedWords(x.i.id);
    const wordsOf = (x) => say("open", x.i.id, x.r === undefined ? x.i.title : titleOfRow(x.r));
    const lineOf = (x) => ({
      text: `- ${wordsOf(x)}`,
      age: sameDay(x) && !today(x) ? updatedSaid(updatedOn(x.i.id) ?? "") : ageOf(x.at),
      tail: `${x.r !== undefined && unconfirmedOf(x.r) ? UNCONFIRMED_WORDS : ""}${updOf(x)}${x.i.reconsidering === true ? " \xB7 a core memory being reconsidered" : ""}${settlesBeside(wordsOf(x), x.i.settlesWhen ?? null)} [${x.i.id}]`
    });
    const render = (k2) => {
      const more = carried.length - k2 + resting;
      const door = more > 0 ? `(${String(more)} more of mine; recall "still open")` : "";
      if (k2 === 0 && door === "" && oweLines.length === 0)
        return [];
      const shownOpen = carried.slice(0, k2);
      const agedLines = aged(shownOpen.map(lineOf));
      return ["Still open:", ...oweLines, ...updatedRuns(agedLines.map((line, i) => {
        const x = shownOpen[i];
        return { line, upd: x === undefined ? "" : updOf(x) };
      })), ...door === "" ? [] : [door]];
    };
    let k = Math.min(cap, carried.length);
    while (k > 0 && byteLength(blockOf(render(k))) > b)
      k -= 1;
    const text = blockOf(render(k));
    if (byteLength(text) > b)
      return { text: "", ids: [], items: 0 };
    const due = carried.slice(0, k).map((x) => x.i.date !== undefined && x.i.date <= at).lastIndexOf(true) + 1;
    const ids = [...owe === null ? [] : [owe.id], ...carried.slice(0, k).map((x) => x.i.id)];
    const lined = owe?.kind === "handoff" ? ids.filter((id) => id !== owe.id) : ids;
    return { text, ids, items: ids.length, lined, least: byteLength(blockOf(render(due))), ...owe === null ? {} : { owed: owe } };
  };
  const yesterdaySec = (b, claim) => {
    if (dayEnd !== null) {
      const whole = blockOf([`Yesterday, in day's end's words: ${flatten2(dayEnd)}`]);
      if (byteLength(whole) <= b)
        return { text: whole, ids: [], items: 0 };
    }
    const list = yestHere.filter((c) => !claim.has(c.id));
    if (list.length === 0)
      return { text: "", ids: [], items: 0 };
    const render = (k2) => {
      const out = ["Yesterday here:", ...list.slice(0, k2).map((c) => `- "${flatten2((c.title ?? "").trim() || "untitled")}" (${c.id})`)];
      if (list.length > k2)
        out.push(`(+${String(list.length - k2)} more; recall "${HANDOFFS_HANDLE}")`);
      return out;
    };
    let k = list.length;
    while (k > 0 && byteLength(blockOf(render(k))) > b)
      k -= 1;
    if (k === 0)
      return { text: "", ids: [], items: 0 };
    return { text: blockOf(render(k)), ids: list.slice(0, k).map((c) => c.id), items: k };
  };
  const nightSec = (b, claim) => {
    const closed = closedLine === null ? [] : [closedLine];
    const down = setDown === null ? [] : [setDown.line];
    const forward = ownLine !== null || night?.own === null || night === null ? null : openRows.find((x) => !claim.has(x.i.id) && !cueIds.has(x.i.id) && x.r?.status !== "asked") ?? null;
    const forwardLine = forward === null ? null : `Carried forward: ${say("night", forward.i.id, forward.r === undefined ? forward.i.title : titleOfRow(forward.r))} [${forward.i.id}]`;
    const as = (f) => {
      const text = blockOf([...f]);
      const fwd = forward !== null && forwardLine !== null && f.includes(forwardLine) ? [forward.i.id] : [];
      return setDown !== null && f.includes(setDown.line) ? { text, ids: [...setDown.ids, ...fwd], items: fwd.length, setDownNight: setDown.night } : { text, ids: fwd, items: fwd.length, ...fwd.length === 0 ? {} : { lined: fwd } };
    };
    if (night === null) {
      const forms2 = [[...closed, ...down], closed, down].filter((f) => f.length > 0);
      for (const f of forms2)
        if (byteLength(blockOf(f)) <= b)
          return as(f);
      return { text: "", ids: [], items: 0 };
    }
    const own = ownLine !== null ? [ownLine] : forwardLine === null ? [] : [forwardLine];
    const forms = [
      [night.line, ...own, ...closed, ...down],
      ...own.length === 0 || down.length === 0 ? [] : [[night.line, ...own, ...closed]],
      ...own.length === 0 || closed.length === 0 ? [] : [[night.line, ...own, ...down], [night.line, ...own]],
      ...closed.length + down.length === 0 ? [] : [[night.line, ...closed, ...down]],
      ...down.length === 0 ? [] : [[night.line, ...closed]],
      [night.line]
    ];
    for (const f of forms)
      if (byteLength(blockOf(f)) <= b)
        return as(f);
    return { text: "", ids: [], items: 0 };
  };
  const fn = {
    news: newsSec,
    folder: folderSec,
    elsewhere: elsewhereSec,
    coming: comingSec,
    open: openSec,
    yesterday: yesterdaySec,
    night: nightSec
  };
  const compose = (budgets) => {
    const claim = new Set(cues.filter((c) => c.plain).map((c) => c.id));
    for (const id of self.ids)
      claim.add(id);
    handoffNamed = new Set;
    const out = {};
    for (const k of ORDER) {
      const s = fn[k](budgets[k], claim);
      for (const id of s.ids)
        claim.add(id);
      if (k === "folder" && s.text.length > 0)
        handoffNamed = new Set(s.named ?? []);
      out[k] = s;
    }
    return out;
  };
  const used = (s) => ORDER.reduce((n, k) => n + byteLength(s[k].text), 0);
  const left = room - byteLength(self.text);
  const plainBytes = cues.filter((c) => c.plain && saysHere(c) && !shownEarlier.has(c.id)).reduce((n, c) => n + byteLength(`- Due today \xB7 ${retold.has(c.id) ? say("coming", c.id, c.title) : plainWords(c)}${updatedWords(c.id)}${c.settles === null ? "" : ` \xB7 settles when ${flatten2(c.settles)}`} [${c.id}]
`), byteLength(`Coming up:

`));
  const summaryBytes = dayEnd === null ? 0 : byteLength(`Yesterday, in day's end's words: ${flatten2(dayEnd)}

`);
  const layout = (level) => {
    for (const k of ORDER)
      terse.set(k, level(k));
    spareOn.clear();
    const marks = (k) => WAKE_SHAPE_LIMITS.ROOM[k] + (terseAt(k) >= SAID_NAMES ? 0 : WAKE_SHAPE_LIMITS.MARKS_ROOM[k]);
    const budgets = { ...WAKE_SHAPE_LIMITS.ROOM, news: marks("news"), folder: marks("folder"), elsewhere: marks("elsewhere"), coming: Math.max(WAKE_SHAPE_LIMITS.ROOM.coming, plainBytes + WAKE_SHAPE_LIMITS.COMING_PAST_PLAIN), yesterday: Math.max(WAKE_SHAPE_LIMITS.ROOM.yesterday, summaryBytes) };
    let sec2 = compose(budgets);
    for (const pass of [0, 1]) {
      for (const key of GIVE) {
        const over = used(sec2) - left;
        if (over <= 0)
          break;
        const floor = pass === 0 && key === "coming" ? Math.min(Math.max(plainBytes + WAKE_SHAPE_LIMITS.COMING_PAST_PLAIN, sec2[key].floor ?? 0), byteLength(sec2[key].text)) : Math.min(sec2[key].floor ?? 0, byteLength(sec2[key].text));
        budgets[key] = Math.max(floor, byteLength(sec2[key].text) - over);
        sec2 = compose(budgets);
      }
    }
    if (used(sec2) > left) {
      for (const k of ORDER)
        budgets[k] = 0;
      sec2 = compose(budgets);
    }
    for (const key of SPARE) {
      const spare = left - used(sec2);
      if (spare <= 0)
        break;
      const was = budgets[key];
      budgets[key] = byteLength(sec2[key].text) + spare;
      spareOn.add(key);
      const next = compose(budgets);
      if (used(next) <= left) {
        sec2 = next;
        budgets[key] = byteLength(next[key].text);
      } else {
        budgets[key] = was;
        spareOn.delete(key);
        sec2 = compose(budgets);
      }
    }
    return sec2;
  };
  const linesIn = (s) => s.text.length === 0 ? 0 : s.text.trimEnd().split(`
`).length;
  const COUNTED = new Set(["news", "elsewhere", "coming", "open"]);
  const listed = (k, s) => COUNTED.has(k) ? s[k].items : linesIn(s[k]);
  const fewerThan = (a, b) => ORDER.filter((k) => listed(k, a) < listed(k, b));
  const brief = layout((k) => k === "folder" ? SAID_BARE : SAID_NAMES);
  const levels = new Map;
  let sec = layout(() => SAID_WHOLE);
  for (const _step of [SAID_SHORT, SAID_NAMES]) {
    const fewer = fewerThan(sec, brief);
    if (fewer.length === 0)
      break;
    for (const k of new Set([...fewer, "folder"]))
      levels.set(k, (levels.get(k) ?? SAID_WHOLE) + 1);
    sec = layout((k) => levels.get(k) ?? SAID_WHOLE);
  }
  if (fewerThan(sec, brief).length > 0) {
    const names = layout(() => SAID_NAMES);
    if (fewerThan(names, sec).filter((k) => COUNTED.has(k)).length === 0 && fewerThan(sec, names).length > 0)
      sec = names;
  }
  const cards = here?.cards === undefined ? null : withCards(here.cards);
  function withCards(on) {
    try {
      const was = { elsewhere: sec.elsewhere, open: sec.open };
      const bytesOf = (s) => byteLength(s.text);
      const total = frameBytes + byteLength(self.text) + used(sec);
      const spare = Math.max(0, Math.min(left - used(sec), (on.ceiling ?? Infinity) - total));
      const roomFor = Math.min(CARD_LIMITS.START_BYTES, spare + bytesOf(was.elsewhere) + bytesOf(was.open) - (was.open.least ?? 0));
      const seats = startSeats(cp, `${self.text}${ORDER.map((k) => sec[k].text).join("")}`, { ...on, scope });
      if (seats.people.length === 0)
        return null;
      const made = startCards(seats, roomFor);
      if (made === null)
        return { picked: [], block: "", bytes: 0, room: roomFor, displaced: { open: NOTHING_DISPLACED, elsewhere: NOTHING_DISPLACED } };
      const block = `${made.block}

`;
      const claimBefore = (key) => {
        const c = new Set([...cues.filter((x) => x.plain).map((x) => x.id), ...self.ids]);
        for (const k of ORDER) {
          if (k === key)
            break;
          for (const id of (k === "elsewhere" ? was.elsewhere : sec[k]).ids)
            c.add(id);
        }
        return c;
      };
      const need = byteLength(block) - spare;
      let elsewhereNow = was.elsewhere;
      let openNow = was.open;
      if (need > 0) {
        elsewhereNow = elsewhereSec(Math.max(0, bytesOf(was.elsewhere) - need));
        const still = need - (bytesOf(was.elsewhere) - bytesOf(elsewhereNow));
        if (still > 0) {
          openNow = openSec(Math.max(was.open.least ?? 0, bytesOf(was.open) - still), claimBefore("open"));
          const over = bytesOf(was.open) - bytesOf(openNow) + bytesOf(was.elsewhere) - need;
          if (over > 0)
            elsewhereNow = elsewhereSec(over);
        }
      }
      if (bytesOf(was.elsewhere) - bytesOf(elsewhereNow) + bytesOf(was.open) - bytesOf(openNow) < need)
        return null;
      const lost = (a, b) => ({ items: a.items - b.items, ids: a.ids.filter((id) => !b.ids.includes(id)), bytes: bytesOf(a) - bytesOf(b) });
      sec = { ...sec, elsewhere: elsewhereNow, open: openNow };
      return { picked: made.picked, block: made.block, bytes: byteLength(block), room: roomFor, displaced: { open: lost(was.open, openNow), elsewhere: lost(was.elsewhere, elsewhereNow) } };
    } catch {
      return null;
    }
  }
  const cardText = cards === null || cards.block === "" ? "" : `${cards.block}

`;
  const elements = self.elements + ORDER.reduce((n, k) => n + sec[k].items, 0);
  const bodyOf = (b) => `${opening(elements, b)}
${SHAPED_CONTEXT}

${self.text}${ORDER.map((k) => sec[k].text).join("")}${cardText}${closing(elements, b, self.rung !== null)}`;
  const stated = fixedPointTotal(byteLength(bodyOf("")), WAKE_BYTE_COUNTS);
  const body = bodyOf(String(stated));
  if (!readSentinel(body).intact)
    return null;
  return finish(cp, delivery, here, budget, {
    body,
    sections: Object.fromEntries([["page", byteLength(self.text)], ...ORDER.filter((k) => sec[k].text.length > 0).map((k) => [SECTION_NAME[k], byteLength(sec[k].text)]), ...cardText === "" ? [] : [["cards", byteLength(cardText)]]]),
    ...cards === null ? {} : { cards },
    closingBytes: byteLength(closing(elements, String(stated), self.rung !== null)),
    rung: self.rung,
    lined: [...self.lined, ...ORDER.flatMap((k) => sec[k].lined ?? [])],
    threads: sec.open.lined ?? [],
    sec,
    live: hs.length,
    since: later?.items.length ?? 0,
    hs
  });
}
function finish(cp, delivery, here, budget, w) {
  let result = cp.self.wake(delivery, w.body);
  if (!result.ok)
    return null;
  const fields = here?.headFields ?? [];
  let tagged = false;
  if (fields.length > 0) {
    const head = cp["headFieldsOn"](result, fields, budget);
    if (head !== null) {
      result = head;
      tagged = true;
    }
  }
  if (result.bytes > budget)
    return null;
  const reader = here?.session ?? null;
  w.sec.folder.handoffs?.forEach((s, i) => {
    cp.handoffs.noteShown(s.h, { bytes: s.bytes, session: reader, among: w.live, ...i === 0 ? { plans: w.since } : {} });
  });
  const lead = w.sec.folder.handoffs?.[0];
  if (lead !== undefined)
    noteLed(cp, lead.h, reader, w.hs);
  const owed = w.sec.open.owed;
  if (owed !== undefined && reader !== null && !cp.observer) {
    noteRaised(cp.store, { id: owed.id, version: owed.version, kind: owed.kind, scope: owed.scope }, { day: cp.store.livedDay(), session: reader, via: "wake" });
  }
  if (w.sec.folder.saidBytes !== undefined)
    cp["emit"](w.sec.folder.saidBytes > 0 ? "counterpart.lastexchange.shown" : "counterpart.lastexchange.noroom", undefined, { bytes: w.sec.folder.saidBytes });
  if ((w.sec.folder.chapters ?? 0) > 0)
    cp["emit"]("counterpart.lasthere.shown", undefined, { bytes: 0, lines: w.sec.folder.chapters ?? 0 });
  const toldNight = w.sec.night.setDownNight;
  if (toldNight !== undefined) {
    try {
      cp.store.setMeta(SET_DOWN_TOLD_KEY, toldNight);
    } catch {}
  }
  const others = Object.values(w.sections).reduce((n, b) => n + b, 0);
  return {
    result,
    lined: w.lined,
    ...w.cards === undefined ? {} : { cards: w.cards },
    threads: w.threads,
    tagged,
    sections: { head: result.bytes - others - w.closingBytes, ...w.sections, end: w.closingBytes },
    page: w.rung
  };
}
function sessionsSince(cp, o) {
  const live = new Set(o.sessions.filter((s) => s.live).map((s) => s.session));
  const other = (s) => s !== null && s.length > 0 && s !== o.own && s !== o.reader && !o.headless.has(s) && !live.has(s);
  const seen = new Set;
  for (const c of o.chapters)
    if (c.writtenAt > o.at && other(c.session))
      seen.add(c.session);
  try {
    for (const f of o.folders)
      for (const r of cp.store.memoriesWrittenHereSince(f, o.at, o.now, WAKE_SHAPE_LIMITS.SINCE_READ))
        if (!isNightRow(r) && !isTold(r) && other(r.origin_session ?? null))
          seen.add(r.origin_session);
  } catch {}
  return seen.size;
}
var HANDOFF_LED_KEY = "wake.handoff.led";
function ledRecord(store) {
  try {
    const v = JSON.parse(store.getMeta(HANDOFF_LED_KEY) ?? "{}");
    return v !== null && typeof v === "object" && !Array.isArray(v) ? v : {};
  } catch {
    return {};
  }
}
function noteLed(cp, h, session, live) {
  if (session === null || cp.observer)
    return;
  try {
    const was = ledRecord(cp.store);
    const keep = new Set(live.map((x) => x.id));
    const out = {};
    for (const [id, r] of Object.entries(was))
      if (id !== h.id && (keep.has(id) || r.scope !== undefined && r.scope !== h.scope))
        out[id] = r;
    const mine = was[h.id];
    const sessions = mine === undefined || mine.version !== h.version ? [] : mine.sessions.filter((x) => x !== session);
    out[h.id] = { version: h.version, sessions: [...sessions, session].slice(-WAKE_SHAPE_LIMITS.LEAD_SHOWN_KEPT), scope: h.scope, last: cp["nowFn"]() };
    cp.store.setMeta(HANDOFF_LED_KEY, JSON.stringify(out));
  } catch {}
}
var MEMORY_ID = /\bmem_[0-9a-f]+\b/g;
var WAITING_WORDS = [
  "\\b(?:waiting|waits|wait) (?:on|for) {owner}\\b",
  "\\bask {owner}\\b",
  "\\b{owner}'s (?:word|yes|go|call|answer|decision|pick|choice|review|ok)\\b",
  "\\b{owner} to (?:pick|decide|choose|answer|say|confirm|review|approve|publish|run)\\b",
  "\\bask (?:for )?(?:his|her|their)\\b",
  "\\b(?:his|her|their) (?:call|word|yes|go|answer|decision)\\b",
  "\\bwhen (?:he|she|they) (?:answers?|replies|reply|decides?|says?)\\b"
];
function waitsOnOwner(store, h, owner) {
  const lead = leadOf(h.body, WAKE_SHAPE_LIMITS.LEAD_LINES, WAKE_SHAPE_LIMITS.LEAD_BYTES).lines.join(" ");
  try {
    for (const id of lead.match(MEMORY_ID) ?? [])
      if (store.row(id)?.status === "asked")
        return true;
  } catch {}
  const names = owner !== null && owner.trim().length > 0 ? [owner.trim(), "the owner"] : ["the owner"];
  const alt = names.map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|");
  return WAITING_WORDS.some((w) => new RegExp(w.replace("{owner}", `(?:${alt})`), "iu").test(lead));
}
function owedOne(cp, o) {
  const record2 = raiseRecord(cp.store);
  let owner = null;
  try {
    owner = cp.ownerDisplayName();
  } catch {
    owner = null;
  }
  const who = owner !== null && owner.trim().length > 0 ? owner.trim() : "the owner";
  const cands = [];
  const raisedWords = (n) => n === 0 ? "" : ` \xB7 raised ${plural(n, "time")} before, unanswered`;
  for (const x of o.rows) {
    const st = waitState(raisesAt(record2, x.id, x.row.revision), o.day);
    if (st.kind !== "due")
      continue;
    const title = titleOfRow(x.row);
    const said = saidLine(withNewer(cp.store, x.id, x.row), { lead: title }).text;
    cands.push({
      id: x.id,
      version: x.row.revision,
      kind: "memory",
      scope: x.row.origin_scope ?? null,
      text: `- Waiting on ${who}, ask when it fits: ${said}`,
      at: x.at,
      tail: `${settlesBeside(said, x.settles)}${raisedWords(st.raised)} [${x.id}]`,
      words: contentWords(`${title} ${x.settles ?? ""}`),
      here: x.here
    });
  }
  for (const h of o.handoffs) {
    const st = waitState(raisesAt(record2, h.id, h.version), o.day);
    if (st.kind !== "due")
      continue;
    const title = titleOfRow({ title: null, body: h.body });
    cands.push({
      id: h.id,
      version: h.version,
      kind: "handoff",
      scope: h.scope,
      text: `- Waiting on ${who}, ask when it fits: ${handoffSaid(h.body, title)}`,
      at: cp.handoffs.writtenAt(h) ?? startOfLocalDay(h.writtenOn, cp.store.zone()),
      tail: ` \xB7 a handoff, below the others${raisedWords(st.raised)} [${h.id}]`,
      words: contentWords(leadOf(h.body, WAKE_SHAPE_LIMITS.LEAD_LINES, WAKE_SHAPE_LIMITS.LEAD_BYTES).lines.join(" ")),
      here: true
    });
  }
  if (cands.length === 0)
    return null;
  const ids = new Set(cands.map((c) => c.id));
  let recent = [];
  try {
    recent = o.folders.flatMap((f) => cp.store.memoriesWrittenHereSince(f, o.now - WAKE_SHAPE_LIMITS.OWNER_CONTEXT_MS, o.now, WAKE_SHAPE_LIMITS.SINCE_READ));
  } catch {
    recent = [];
  }
  const week = contentWords([o.lead, ...recent.filter((r) => !ids.has(r.id) && !isNightRow(r)).map((r) => `${r.title ?? ""} ${r.body.split(`
`)[0] ?? ""}`)].join(" "));
  const score = (c) => [...c.words].filter((w) => week.has(w)).length;
  const ranked = cands.map((c) => ({ c, n: score(c) })).sort((a, b) => b.n - a.n || Number(b.c.here) - Number(a.c.here) || a.c.at - b.c.at || (a.c.id < b.c.id ? -1 : 1));
  const top = ranked[0]?.c;
  if (top === undefined)
    return null;
  const { words: _w, here: _h, ...owed } = top;
  return owed;
}
var OWNER_ITEMS_KEY = "wake.owner.items";
var OWNER_ITEMS_SHAPE = "subject-words";
function ownerAside(cp) {
  let owner = null;
  try {
    owner = cp.ownerDisplayName();
  } catch {
    owner = null;
  }
  const who = owner !== null && owner.trim().length > 0 ? owner.trim() : "the owner";
  return { who, aside: new Set(termsOf(`${who} owner`, WAKE_SHAPE_LIMITS.WORD_MIN).keys()) };
}
function handoffJoins(h, first, mems, aside) {
  const named = new Set(leadOf(h.body, WAKE_SHAPE_LIMITS.LEAD_LINES, WAKE_SHAPE_LIMITS.LEAD_BYTES).lines.join(" ").match(MEMORY_ID) ?? []);
  if (mems.some((m) => named.has(m.id)))
    return true;
  const words = new Set(Object.keys(first.w));
  return mems.some((m) => touches(sharedWeight(m.terms, words, aside)));
}
function joinless(cp, hs, mems) {
  if (hs.length === 0 || mems.length === 0)
    return [...hs];
  const size = cp.store.countMemories({ archived: false });
  const { aside } = ownerAside(cp);
  const terms = weighMany(cp.store, [...mems.map((m) => m.text), ...hs.map((h) => firstRealSentence(h.body))], size);
  const weighed = mems.map((m, i) => ({ id: m.id, terms: terms[i] ?? NO_TERMS }));
  return hs.filter((h, i) => !handoffJoins(h, terms[mems.length + i] ?? NO_TERMS, weighed, aside));
}
function owedItems(cp, scope, exportsFrom) {
  const store = cp.store;
  const now = cp["nowFn"]();
  const reader = cp["threadReader"](scope, exportsFrom);
  const folders = new Set(reader.folders.map(projectFolder).filter((f) => f.length > 0));
  const rule = { craftTravels: cp.self.tunables.PROJECTS_TRAVEL, craftSince: craftSince(store) };
  const size = store.countMemories({ archived: false });
  const { aside } = ownerAside(cp);
  const denied = new Set(store.deniedIds());
  const asked = store.askedOpenStamps().map((r) => r.id).filter((id) => !denied.has(id));
  const found = [];
  for (const f of asked.length === 0 ? [] : store.openThreadTouches({ at: store.today(), ids: asked })) {
    if (!f.asked || f.dated)
      continue;
    const r = store.row(f.id);
    if (r === undefined || r.status !== "asked" || r.superseded_by !== null)
      continue;
    if (threadPlace({ about: r.about ?? null, kind: r.kind, originScope: r.origin_scope ?? null, journal: false }, folders, rule) === "out")
      continue;
    let needs = null;
    try {
      needs = settlesWhenOf(store.readProse(f.id).meta);
    } catch {
      needs = null;
    }
    const title = titleOfRow(r);
    found.push({ id: f.id, version: r.revision, kind: "memory", scope: r.origin_scope ?? null, title, needs, at: r.created_at ?? now, text: `${title} ${needs ?? ""}` });
  }
  const sunk = new Set;
  const hs = handoffsTold(cp, cp.handoffs.readAll(scope), [...folders], now, null, sunk).slice(1).filter((h) => sunk.has(h.id));
  const handText = (h) => {
    const named = leadOf(h.body, WAKE_SHAPE_LIMITS.LEAD_LINES, WAKE_SHAPE_LIMITS.LEAD_BYTES).lines.join(" ").match(MEMORY_ID) ?? [];
    return [firstRealSentence(h.body), ...named.flatMap((id) => {
      const r = denied.has(id) ? undefined : store.row(id);
      return r === undefined ? [] : [titleOfRow(r)];
    })].join(" ");
  };
  const weights = weighMany(store, [...found.map((x) => x.text), ...hs.map((h) => firstRealSentence(h.body)), ...hs.map(handText)], size);
  const items = found.map(({ text: _t, ...x }, i) => ({ ...x, terms: weights[i] ?? NO_TERMS }));
  const mems = [...items];
  hs.forEach((h, i) => {
    if (handoffJoins(h, weights[found.length + i] ?? NO_TERMS, mems, aside))
      return;
    items.push({
      id: h.id,
      version: h.version,
      kind: "handoff",
      scope: h.scope,
      title: titleOfRow({ title: null, body: h.body }),
      needs: null,
      at: cp.handoffs.writtenAt(h) ?? startOfLocalDay(h.writtenOn, store.zone()),
      terms: weights[found.length + hs.length + i] ?? NO_TERMS
    });
  });
  return items;
}
function forgetOwedItems(store) {
  try {
    if ((store.getMeta(OWNER_ITEMS_KEY) ?? "").length === 0)
      return false;
    store.setMeta(OWNER_ITEMS_KEY, "");
    return true;
  } catch {
    return false;
  }
}
function owedItemsCached(cp, scope, exportsFrom) {
  const store = cp.store;
  const day = store.livedDay();
  const seq = store.removalSeq();
  const fp = hashText(JSON.stringify([OWNER_ITEMS_SHAPE, scope, seq, store.askedOpenStamps(), cp.handoffs.readAll(scope).map((h) => [h.id, h.version]), store.getMeta(HANDOFF_LED_KEY) ?? ""]));
  let was = {};
  try {
    const v = JSON.parse(store.getMeta(OWNER_ITEMS_KEY) ?? "{}");
    if (v !== null && typeof v === "object" && !Array.isArray(v))
      was = v;
  } catch {
    was = {};
  }
  const hit = was[scope];
  if (hit !== undefined && hit.day === day && hit.fp === fp && Array.isArray(hit.items))
    return [...hit.items];
  const items = owedItems(cp, scope, exportsFrom);
  if (!cp.observer) {
    try {
      const { [scope]: _old, ...rest } = was;
      const kept = Object.entries(rest).filter((e) => e[1].seq === seq).sort((a, b) => (a[1].at ?? 0) - (b[1].at ?? 0)).slice(-(WAKE_SHAPE_LIMITS.OWNER_ITEMS_KEPT - 1));
      store.setMeta(OWNER_ITEMS_KEY, JSON.stringify(Object.fromEntries([...kept, [scope, { day, fp, at: cp["nowFn"](), seq, items }]])));
    } catch {}
  }
  return items;
}
function owedForTurn(cp, o) {
  try {
    if (contentWords(o.text).size < WAKE_SHAPE_LIMITS.OWNER_TURN_MIN_WORDS)
      return null;
    const items = owedItemsCached(cp, o.scope, o.exportsFrom);
    if (items.length === 0)
      return null;
    const store = cp.store;
    const day = store.livedDay();
    const now = cp["nowFn"]();
    const record2 = raiseRecord(store);
    const { who, aside } = ownerAside(cp);
    const turn = new Set(termsOf(o.text).keys());
    const hits = items.map((i2) => ({ i: i2, s: sharedWeight(i2.terms, turn, aside), st: waitState(raisesAt(record2, i2.id, i2.version), day, WAKE_SHAPE_LIMITS.OWNER_RAISE_STEPS, 0) })).filter((x) => x.st.kind === "due" && touches(x.s)).sort((a, b) => b.s.sum - a.s.sum || a.i.at - b.i.at || (a.i.id < b.i.id ? -1 : 1));
    const top = hits[0];
    if (top === undefined)
      return null;
    const { i } = top;
    const needs = i.needs === null ? "" : ` \xB7 needs: ${flatten2(i.needs)}`;
    const raised = top.st.raised === 0 ? "" : ` \xB7 raised ${plural(top.st.raised, "time")} before, unanswered`;
    const line = `Waiting on ${who}, ask when it fits: ${i.title}${needs} \xB7 waiting ${ageWords(i.at, now)}${i.kind === "handoff" ? " (a handoff)" : ""}${raised} [${i.id}]`;
    return { line, item: { id: i.id, version: i.version, kind: i.kind, scope: i.scope } };
  } catch {
    return null;
  }
}
function handoffsTold(cp, all, folders, now, reader, sunkOut) {
  if (all.length <= 1)
    return [...all];
  const zone = cp.store.zone();
  const at = (h) => cp.handoffs.writtenAt(h) ?? startOfLocalDay(h.writtenOn, zone);
  const oldest = Math.min(...all.map(at));
  let rows = [];
  try {
    rows = folders.flatMap((f) => cp.store.memoriesWrittenHereSince(f, oldest, now, WAKE_SHAPE_LIMITS.SINCE_READ));
  } catch {
    rows = [];
  }
  const referred = (h) => all.some((o) => o.id !== h.id && at(o) > at(h) && o.body.includes(h.id)) || rows.some((r) => (r.created_at ?? 0) > at(h) && (r.body.includes(h.id) || (r.meta ?? "").includes(h.id)));
  const listed = all.filter((h, i) => i === 0 || now - at(h) < WAKE_SHAPE_LIMITS.HANDOFF_LISTED_MS || referred(h));
  const signal = (h) => {
    const lead = firstRealSentence(h.body);
    const asked = (leadOf(h.body, WAKE_SHAPE_LIMITS.LEAD_LINES, WAKE_SHAPE_LIMITS.LEAD_BYTES).lines.join(" ").match(MEMORY_ID) ?? []).filter((id) => {
      try {
        return cp.store.row(id)?.status === "asked";
      } catch {
        return false;
      }
    });
    return rows.some((r) => (r.created_at ?? 0) > at(h) && (h.session === null || r.origin_session !== h.session) && (titleInLead(flatten2(r.title ?? ""), lead, WAKE_SHAPE_LIMITS.SINCE_IN_LEAD) || asked.some((id) => r.body.includes(id) || (r.meta ?? "").includes(id))));
  };
  let owner = null;
  try {
    owner = cp.ownerDisplayName();
  } catch {
    owner = null;
  }
  const led = ledRecord(cp.store);
  const ledEnough = (h) => {
    const r = led[h.id];
    return r !== undefined && r.version === h.version && r.sessions.length >= WAKE_SHAPE_LIMITS.LEAD_SHOWN_SINK;
  };
  const sunk = new Set(listed.filter((h) => ledEnough(h) && !signal(h) && waitsOnOwner(cp.store, h, owner)).map((h) => h.id));
  for (const id of sunk)
    sunkOut?.add(id);
  const lastLed = (h) => led[h.id]?.last ?? 0;
  const down = listed.filter((h) => sunk.has(h.id)).sort((x, y) => lastLed(y) - lastLed(x));
  return [...listed.filter((h) => !sunk.has(h.id)), ...down];
}
function pickOlder(hs) {
  const first = hs[0];
  if (first === undefined)
    return [];
  const seen = new Set([seatOf(first.body) ?? `session ${shortSession(first.session)}`]);
  const out = [];
  for (const h of hs.slice(1)) {
    const seat = seatOf(h.body) ?? `session ${shortSession(h.session)}`;
    if (seen.has(seat))
      continue;
    seen.add(seat);
    out.push({ h, seat });
    if (out.length >= WAKE_SHAPE_LIMITS.OLDER_SHOWN)
      break;
  }
  return out;
}
function openHereLine(live, today, zone) {
  if (live.length === 0)
    return null;
  const words = [...live].sort((a, b) => b.lastAt - a.lastAt).slice(0, WAKE_SHAPE_LIMITS.OPEN_HERE_SHOWN).map((s) => `session ${shortSession(s.session)}${typeof s.model === "string" && s.model.length > 0 ? ` on ${modelWords(s.model)}` : ""} since ${clockWords(s.startedAt, today, zone)}`);
  const rest = live.length - words.length;
  return `Open here now: ${words.join("; ")}${rest > 0 ? `; and ${String(rest)} more` : ""}.`;
}
function saidHere(cp, scope, here, sessions, headless, chapters, newest, reader, zone, now) {
  if (cp.observer)
    return null;
  const ex = lastExchange({
    buffer: cp.spans,
    scope,
    reader,
    now,
    sessions: sessions.map((s) => ({ session: s.session, scope: s.scope, lastAt: s.lastAt })),
    skip: headless
  });
  if (ex === null)
    return null;
  const others = sessions.filter((s) => norm2(s.scope) === scope && s.session !== reader && !headless.has(s.session)).sort((a, b) => b.lastAt - a.lastAt);
  const lastSession = others[0]?.session ?? chapters.find((c) => c.session !== reader && !headless.has(c.session))?.session ?? newest?.session ?? null;
  const openNow = others.some((s) => s.session === ex.session && s.live);
  if (lastSession !== null && ex.session !== lastSession && !openNow)
    return null;
  const when = localStamp(ex.said.at, zone);
  const line = `Last said ${when}: "${quoteOf(ex.said.text)}" (recall "${LAST_EXCHANGE_HANDLE}")`;
  return { line, bytes: byteLength(line) };
}
function elsewhereFacts(cp, gate, sessions, sinceY, now, reader, factAt) {
  if (gate === null)
    return { list: [], quiet: [] };
  const store = cp.store;
  const best = new Map;
  for (const m of store.memoryTitlesByScopeSince(sinceY, { until: now + 1, perScope: WAKE_SHAPE_LIMITS.ELSEWHERE_ROWS_READ })) {
    if (m.session !== null && m.session === reader)
      continue;
    if (!gate.named(m.scope) || !isWorkMemory({ about: m.about, kind: m.kind, originScope: m.scope, journal: false }))
      continue;
    const key = gate.norm(m.scope);
    const had = best.get(key);
    if (had !== undefined && had.at >= m.at)
      continue;
    const row = store.row(m.id);
    best.set(key, { id: m.id, title: row === undefined ? flatten2(m.title) : titleOfRow(row), at: m.at, fact: Math.min(m.at, factAt(m.id)) });
  }
  for (const ch of cp["chaptersInWindow"](store.livedDay()).values()) {
    if (ch.scope === null || ch.writtenAt < sinceY || ch.writtenAt > now || !gate.crosses(ch))
      continue;
    const t = (ch.title ?? "").trim();
    if (t.length === 0)
      continue;
    const key = gate.norm(ch.scope);
    const had = best.get(key);
    if (had !== undefined && had.at >= ch.writtenAt)
      continue;
    best.set(key, { id: ch.id, title: `chapter "${flatten2(t)}"`, at: ch.writtenAt, fact: ch.writtenAt });
  }
  const live = new Map;
  for (const s of sessions) {
    if (!s.live || s.session === reader || !gate.named(s.scope))
      continue;
    const key = gate.norm(s.scope);
    live.set(key, Math.min(live.get(key) ?? s.startedAt, s.startedAt));
  }
  const counted = store.memoryCountsByScopeSince(sinceY).flatMap(({ scope }) => gate.named(scope) ? [gate.norm(scope)] : []);
  const among = [...best.keys(), ...live.keys(), ...counted, ...gate.ours];
  const list = [...best.entries()].map(([key, m]) => ({ place: placeWords(key, among), id: m.id, title: m.title, fact: m.fact, at: m.at, live: live.has(key), since: live.get(key) ?? 0 }));
  for (const [key, started] of live)
    if (!best.has(key))
      list.push({ place: placeWords(key, among), id: null, title: null, fact: now, at: 0, live: true, since: started });
  list.sort((a, b) => Number(b.live) - Number(a.live) || b.at - a.at || (a.place < b.place ? -1 : 1));
  const named = new Set(list.map((l) => l.place));
  const quiet = new Set;
  for (const key of counted) {
    const place = placeWords(key, among);
    if (!named.has(place))
      quiet.add(place);
  }
  return { list, quiet: [...quiet].sort() };
}
function readElsewhere(cp, at, here) {
  const zone = cp.store.zone();
  const now = cp["nowFn"]();
  const facts = elsewhereFacts(cp, cp["elsewhereGate"](here), here?.sessions?.() ?? [], startOfLocalDay(addDays(at, -1), zone), now, here?.session ?? null, factClock(cp, zone));
  return [
    ...facts.list.map((e) => ({ place: e.place, id: e.id, title: e.title, age: e.title === null ? null : ageWords(e.fact, now), live: e.live })),
    ...facts.quiet.map((place) => ({ place, id: null, title: null, age: null, live: false }))
  ];
}
function nightClosedLine(cp, day, folders, rule) {
  const store = cp.store;
  const mine = lastNightCloses(store, Math.max(0, day - 1)).filter((x) => {
    const r = store.row(x.id);
    return r !== undefined && threadPlace({ about: r.about ?? null, kind: r.kind, originScope: r.origin_scope ?? null, journal: false }, folders, rule) !== "out";
  });
  if (mine.length === 0)
    return null;
  const max = OPEN_CLOSE_TUNABLES.MORNING_TITLE_CHARS;
  const clip = (t) => t.length > max ? `${t.slice(0, max - 1)}\u2026` : t;
  const named = mine.slice(0, OPEN_CLOSE_TUNABLES.MORNING_SHOWN).map((x) => {
    const r = store.row(x.id);
    const s = r === undefined ? null : saidLine(withNewer(store, x.id, r), { lead: clip(titleOfRow(r)), max });
    return `${s === null ? x.id : s.text}${x.why.length === 0 ? "" : ` \u2014 ${x.why}`} [${x.id}]`;
  });
  const more = mine.length - named.length;
  return `Closed by the night (${String(mine.length)}): ${named.join("; ")}${more > 0 ? `; +${String(more)} more` : ""}. One not done? The reflect tool's phase "reopen", reopen: [its id], puts it back.`;
}
function setDownWakeLine(cp, now, own) {
  const store = cp.store;
  const nightAt = lastNightAt(store, now);
  if (nightAt === null)
    return null;
  const night = localDate(nightAt, store.zone());
  if (store.getMeta(SET_DOWN_TOLD_KEY) === night)
    return null;
  const page = cp.self.page()?.body ?? null;
  const prepared = page === null ? null : preparePage(page);
  const ownPage = own === null ? null : preparePage(own);
  const rows = nightSetDowns(store, night).filter((r) => r.quiet !== true && !askedOff(r) && (prepared === null || !lineOnPage(r.line, prepared)) && (ownPage === null || !lineOnPage(r.line, ownPage)));
  if (rows.length === 0)
    return null;
  const max = WAKE_SHAPE_LIMITS.SET_DOWN_LINE_CHARS;
  const clip = (t) => {
    const flat2 = flatten2(t);
    return flat2.length > max ? `${flat2.slice(0, max - 1).trimEnd()}\u2026` : flat2;
  };
  const named = rows.slice(0, WAKE_SHAPE_LIMITS.SET_DOWN_SHOWN).map((r) => `"${clip(r.line)}"`);
  const more = rows.length - named.length;
  return {
    line: `Set down from my page last night: ${named.join("; ")}${more > 0 ? `, and ${String(more)} more` : ""} (recall "${SET_DOWN_HANDLE}")`,
    ids: rows.map((r) => r.id),
    night
  };
}
function nightWords(cp, at, here, scope) {
  const store = cp.store;
  const readable = (s) => {
    if (s === null || s.trim().length === 0)
      return true;
    if (scope.length > 0 && norm2(s) === scope)
      return true;
    try {
      return here?.exportsFrom?.(s) === true;
    } catch {
      return false;
    }
  };
  let reflectionId = null;
  const line = cp["nightLineFor"](at, {
    dream: (id) => {
      const d = store.dream(id);
      const title = d === undefined || !readable(d.scope) ? "" : (d.title ?? "").trim();
      return title.length === 0 ? "a dream" : `dream "${flatten2(title)}"`;
    },
    reflection: (id) => {
      const r = store.reflection(id);
      if (r === undefined || !readable(r.scope))
        return "a reflection";
      reflectionId = id;
      const entry = r.entry_id === null || store.deniedIds().includes(r.entry_id) ? undefined : store.row(r.entry_id);
      const title = (entry?.title ?? "").trim().replace(/^Reflected:\s*/, "");
      return title.length === 0 ? "a reflection" : `reflection "${flatten2(title)}"`;
    }
  });
  if (line === null)
    return null;
  const named = reflectionId === null ? undefined : store.reflection(reflectionId);
  let own = null;
  if (named !== undefined) {
    try {
      const l = JSON.parse(named.detail ?? "{}").line;
      own = typeof l === "string" && l.trim().length > 0 ? flatten2(l) : null;
    } catch {
      own = null;
    }
  }
  const hasNight = reflectionId !== null || /dream "| a dream| a reflection/.test(line);
  return { line: hasNight ? `${line} Whole: recall "last night".` : line, own, reflection: reflectionId };
}
var NUMERIC_DAY = new RegExp("\\b(?:\\d\\d\\d\\d-)?(\\d\\d?)-(\\d\\d?)\\b", "g");
var NAMED_DAY = new RegExp("\\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\\.?\\s+(\\d\\d?)(?:st|nd|rd|th)?\\b", "g");
var MONTHS2 = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
function datesIn(text) {
  const out = new Set;
  const two = (n) => String(n).length === 1 ? `0${String(n)}` : String(n);
  for (const m of text.matchAll(NUMERIC_DAY)) {
    const mo = Number(m[1]);
    const d = Number(m[2]);
    if (mo >= 1 && mo <= MONTHS2.length && d >= 1 && d <= WAKE_SHAPE_LIMITS.MONTH_DAYS_MAX)
      out.add(`${two(mo)}-${two(d)}`);
  }
  for (const m of text.toLowerCase().matchAll(NAMED_DAY)) {
    const mo = MONTHS2.indexOf(m[1] ?? "") + 1;
    const d = Number(m[2]);
    if (mo >= 1 && d >= 1 && d <= WAKE_SHAPE_LIMITS.MONTH_DAYS_MAX)
      out.add(`${two(mo)}-${two(d)}`);
  }
  return out;
}
function sameMoment(sentence, page, shared2 = WAKE_SHAPE_LIMITS.MOMENT_SHARED_WORDS) {
  const days = datesIn(sentence);
  if (days.size === 0)
    return false;
  const words = [...contentWords(sentence)].filter((w) => !/\d/.test(w));
  for (const p of page.sentences) {
    if (![...datesIn(p.text)].some((d) => days.has(d)))
      continue;
    if (words.filter((w) => p.words.has(w)).length >= shared2)
      return true;
  }
  return false;
}
var CLAUSE_BREAK = /\s*(?:[;:(]|\u2014|\s-\s)\s*/u;
function ownToldOnce(cp, night, told) {
  const own = night.own;
  if (own === null)
    return null;
  const already = told.filter((t) => t.trim().length > 0).map((t) => preparePage(t));
  const sentences = preparePage(own).sentences.map((x) => x.text);
  const kept = sentences.length === 0 ? [own] : sentences;
  if (kept.some((x) => toldIn(x, already)))
    return null;
  const line = kept.join(" ");
  const before = previousOwn(cp, night.reflection);
  if (before === null)
    return line;
  const prior = preparePage(before);
  if (!kept.some((x) => lineOnPage(x, prior)))
    return line;
  const first = (kept[0] ?? "").trim();
  const clause = first.split(CLAUSE_BREAK)[0]?.trim() ?? "";
  if (clause.length === 0 || clause === first)
    return null;
  return `${clause.replace(/[,.;:!?]+$/u, "")}\u2026`;
}
function toldIn(sentence, told) {
  return told.some((p) => lineOnPage(sentence, p) || sameMoment(sentence, p));
}
function summaryLessPage(summary, page, about) {
  if (page.trim().length === 0)
    return summary;
  const shown = preparePage(page);
  const sentences = preparePage(summary).sentences.map((x) => x.text);
  if (sentences.length === 0)
    return summary;
  const kept = sentences.filter((x) => !(shown.keys.has(claimKey(x)) || (datesIn(x).size > 0 ? sameMoment(x, shown) : sameMoment(`${about}: ${x}`, shown, WAKE_SHAPE_LIMITS.MOMENT_SHARED_WORDS_ASSUMED))));
  if (kept.length === sentences.length)
    return summary;
  return kept.length === 0 ? null : kept.join(" ");
}
function previousOwn(cp, id) {
  if (id === null)
    return null;
  const store = cp.store;
  const self = store.reflection(id);
  if (self === undefined)
    return null;
  for (const r of store.reflections({ limit: WAKE_SHAPE_LIMITS.NEWS_NIGHTS_READ })) {
    if (r.id === id || r.state !== "reflected" || r.date === null || self.date === null || r.date >= self.date)
      continue;
    try {
      const l = JSON.parse(store.reflection(r.id)?.detail ?? "{}").line;
      return typeof l === "string" && l.trim().length > 0 ? flatten2(l) : null;
    } catch {
      return null;
    }
  }
  return null;
}

// src/core/counterpart-coming-up-lane.ts
var AHEAD_WORDS = "(Ahead, each by the date it's for: good to know, not a reminder. Don't bring it up unless it fits the chat.)";
function howOften(every) {
  if (every.startsWith("every month"))
    return "every month";
  return /^every [A-Z][a-z]+ \d+$/.test(every) ? "every year" : every;
}
function comingUpAt(cp, at, here) {
  try {
    const reader = { ...here ?? {}, exportsFrom: here?.exportsFrom ?? (() => false) };
    const { cues, rest } = readCuesAhead(cp, at, reader);
    const until = addDays(at, COMING_UP_AHEAD.DAYS);
    const ahead = cues.filter(isAhead).sort(bySoonest(at));
    const far = ahead.filter((c) => (c.due ?? "") > until);
    const later = ahead.filter((c) => (c.due ?? "") <= until);
    const named = later.filter((c) => c.mine).slice(0, COMING_UP_AHEAD.NAMED);
    const titleOf = (c) => {
      const lead = c.title.length <= STILL_OPEN_TITLE_CHARS ? c.title : `${c.title.slice(0, STILL_OPEN_TITLE_CHARS - 1).trimEnd()}\u2026`;
      const row = cp.store.row(c.id);
      return (row === undefined ? lead : saidLine(withNewer(cp.store, c.id, row), { lead }).text) + (c.unconfirmed === true ? UNCONFIRMED_WORDS : "");
    };
    const learnedOn = (row) => row?.learned_on?.slice(0, at.length) ?? "";
    const dueLine = (c) => `- ${datePrefix({ statement: "", learnedOn: learnedOn(cp.store.row(c.id)), due: c.due ?? "", year: yearOf(at), ...c.every === null ? {} : { every: c.every }, ...c.past ? { duePast: true } : {} })}${titleOf(c)} [${c.id}]`;
    const aheadLine = (c) => {
      const row = cp.store.row(c.id);
      const learned = learnedOn(row);
      const said = learned === "" ? "" : ` (${row?.said_by === "owner" ? "said" : "noted"} ${plainDate(learned, yearOf(at))})`;
      return `- ${plainDate(c.due ?? "", yearOf(at))}${c.every === null ? "" : `, ${howOften(c.every)}`}${DATE_SEP}${titleOf(c)}${said} [${c.id}]`;
    };
    const today = cues.filter((c) => c.today);
    const lastDay = (c) => daySpan(c.due)?.last ?? c.due ?? "";
    const past = cues.filter((c) => c.past).sort((a, b) => lastDay(a).localeCompare(lastDay(b)));
    const lane = (listed) => {
      const has = (c) => listed.some((l) => l.includes(`[${c.id}]`));
      const now = [...today, ...past];
      const kept = listed.flatMap((l) => {
        const c = now.find((x) => l.includes(`[${x.id}]`));
        return c === undefined ? [] : [c.unconfirmed === true && !l.includes(UNCONFIRMED_WORDS) ? l.replace(` [${c.id}]`, `${UNCONFIRMED_WORDS} [${c.id}]`) : l];
      });
      const room = Math.max(0, SELF_TUNABLES.COMING_UP_OVERDUE_LISTED - past.filter(has).length);
      const added = [...today.filter((c) => c.mine && !has(c)), ...past.filter((c) => c.mine && !has(c)).slice(0, room)];
      const lines = [...kept, ...added.map((c) => dueLine(c))];
      const late = past.filter((c) => !has(c) && !added.includes(c)).length;
      const more = later.length - named.length + today.filter((c) => !has(c) && !added.includes(c)).length;
      const nearest = far[0]?.due ?? null;
      const when = nearest === null ? "" : plainDate(nearest, yearOf(at));
      const counted = { late, more, far: far.length, nearest: when, days: COMING_UP_AHEAD.DAYS, rest, whole: !rest && ahead.length <= COMING_UP_AHEAD.LISTED, listed: COMING_UP_AHEAD.LISTED };
      if (lines.length + named.length + late + more === 0 && far.length > 0)
        return [noneAheadLine(counted)];
      const tail = aheadMoreLine(counted);
      if (lines.length + named.length === 0 && tail === null)
        return [];
      return [
        FRAMING.horizon,
        ...lines,
        ...named.length === 0 ? [] : [AHEAD_WORDS, ...named.map((c) => aheadLine(c))],
        ...tail === null ? [] : [tail]
      ];
    };
    return { named: new Set([...named, ...today].map((c) => c.id)), lane };
  } catch {
    return null;
  }
}

export { selfRenderer, READ_TODAY_AT_START, horizonFor, LAST_EXCHANGE_HANDLE, LAST_EXCHANGE_LINE_MAX_BYTES, ownerWords, lastExchange, exchangeLikely, quoteOf, lastExchangeAnswer, CARDS_SHOW_MODES, CARD_LIMITS, CARDS_START_HEADER, cardsShow, recordStartCards, namedCards, startSeats, startCards, OPEN_HEADING, NOTHING_DISPLACED, makeRoom, happenedAlready, laneHeld, noteLaneShown, ownerParked, noteRaised, updatedAt, updatedDay, COMING_UP_HANDLE, HANDOFFS_HANDLE, UNDATED_LAST, ELSEWHERE_HANDLE, readCues, readCuesAhead, sinceHere, headlessOf, shapedDelivery, OWNER_ITEMS_KEY, forgetOwedItems, owedForTurn, readElsewhere, summaryLessPage, listedCues, aheadSaid, AHEAD_WORDS, comingUpAt };
