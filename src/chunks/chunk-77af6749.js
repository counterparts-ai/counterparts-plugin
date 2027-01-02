// @bun
import {
  RECALL_EXCERPT_CHARS,
  RECALL_MAX_IDS,
  RECALL_RESULT_CHARS,
  cutExcerpt,
  focusWithRequest,
  hasFaded,
  nightlyMade,
  provenanceParts,
  refocus,
  requestLeftOut,
  shownTitle
} from "./chunk-6d06cb01.js";
import {
  happenedAlready,
  updatedDay
} from "./chunk-7de5b283.js";
import {
  CODEX_HOST,
  CODEX_HOST_NAME
} from "./chunk-92f1ae95.js";
import {
  holdsMayHaveEnded
} from "./chunk-a586aaec.js";
import {
  isNightRow
} from "./chunk-c6ee7cae.js";
import {
  holdsUntilDate,
  owedOf,
  recurringWindowAt,
  sessionsHere,
  withTunables
} from "./chunk-1dce11a4.js";
import {
  everydayFactor,
  informativeness,
  semanticTuning
} from "./chunk-db8e1fe7.js";
import {
  MENTION_CUT_REVISE_REASON,
  pendingKeys,
  shownBody
} from "./chunk-5ec37d9b.js";
import {
  OPEN_END,
  OPEN_START,
  localKey,
  readTimeAsk
} from "./chunk-2a101a31.js";
import {
  isTold
} from "./chunk-3400e54b.js";
import {
  EARLIER_ERASED,
  FORGOTTEN_REASONS,
  REQUEST_CHARS,
  TITLE_CUT_REASON,
  TITLE_RESTORE_REASON,
  chaptersOf,
  earlierMark,
  flattenKeepingBreaks,
  isFoldPair,
  labelHead,
  leftOut,
  mostShown,
  unbroken
} from "./chunk-4497e4d3.js";
import {
  STOPWORDS
} from "./chunk-797d98c2.js";
import {
  PLAN_STATUSES,
  UNBOUND_SESSION,
  dateLeftOnOf,
  holdsUntilOf,
  readerNoteLine,
  statusOf,
  stemTerm,
  tokenize
} from "./chunk-f6b7d8de.js";
import {
  addDays,
  calendarOverlaps,
  daysBetween,
  localDate,
  localTime,
  occurrenceBetween,
  parseCalendarDate,
  readLooseDate,
  readableMonth,
  readableRecurrence
} from "./chunk-04a2ee62.js";

// src/adapters/mcp/facts-part.ts
var FACTS_PART_CHARS = 1200;
var PART_CUT_CHARS = 800;
var LATER_CHARS = 90;
var TITLE_SAYS = 4;
var LATER_SLACK_DAYS = 30;
var CHAIN_STEPS = 8;
var plain = (s) => ` ${s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim()} `;
function partFinder(input) {
  const { store, rows, denied } = input;
  const replaced = new Map;
  const settledAt = new Map;
  const doubted = new Set;
  const disputes = new Map;
  const folds = new Map;
  const inside = new Map;
  for (const p of input.pairs) {
    if (p.state === "unsettled" || p.state === "settled" && p.how === "open")
      for (const x of [p.a, p.b])
        disputes.set(x, [...disputes.get(x) ?? [], p]);
    if (p.state === "unsettled")
      doubted.add(p.a);
    if (p.state !== "settled")
      continue;
    if (p.how === "open") {
      doubted.add(p.a);
      doubted.add(p.b);
    }
    if (p.over === null || p.holds === null)
      continue;
    if (!isFoldPair(p)) {
      if (p.updated_at < (settledAt.get(p.over) ?? 0))
        continue;
      settledAt.set(p.over, p.updated_at);
      replaced.set(p.over, p.holds);
    } else {
      folds.set(p.over, [...folds.get(p.over) ?? [], p]);
      inside.set(p.holds, [...inside.get(p.holds) ?? [], p.over]);
    }
  }
  const chain = (id, summary) => {
    const out = [];
    let at = id;
    for (let i = 0;i < CHAIN_STEPS && at !== summary; i += 1) {
      const next = input.nowOf.get(at);
      const p = folds.get(at)?.find((f) => f.holds === next);
      if (next === undefined || p === undefined)
        return null;
      out.push(p);
      at = next;
    }
    return at === summary ? out : null;
  };
  const nothingSince = (id) => {
    const seen = new Set([id]);
    for (const x of seen) {
      if (replaced.has(x))
        return false;
      if (!rows.has(x)) {
        if (!FORGOTTEN_REASONS.has(store.row(x)?.archived_reason ?? ""))
          return false;
      }
      for (const p of folds.get(x) ?? [])
        seen.add(p.holds);
    }
    return true;
  };
  const sourcesStand = (id) => {
    const from = new Set([id]);
    for (const x of from) {
      const row = denied.has(x) ? undefined : store.row(x);
      if (row === undefined)
        return false;
      if (row.origin_ref !== null && row.origin_ref.startsWith("epi_"))
        from.add(row.origin_ref);
      const meta = JSON.parse(row.meta);
      for (const key of ["mergedFrom", "sources", "cites"]) {
        const v = meta[key];
        if (Array.isArray(v))
          for (const y of v)
            from.add(String(y).split("#")[0]);
      }
    }
    return true;
  };
  const movedOn = (id) => {
    const seen = new Set([id]);
    for (const x of seen) {
      if (replaced.has(x))
        return true;
      for (const p of folds.get(x) ?? [])
        seen.add(p.holds);
    }
    return rewritten(id, folds.get(id)?.[0]);
  };
  const rewritten = (id, fold) => fold !== undefined && store.versions(id).some((v) => v.archived_at > fold.created_at);
  const opens = new Map;
  const open = (id) => {
    const known = opens.get(id) ?? (sourcesStand(id) && (input.mayShow === undefined || input.mayShow(id)));
    opens.set(id, known);
    return known;
  };
  const isLater = (x, than) => {
    if ((x.created_at ?? 0) <= (than.created_at ?? 0))
      return false;
    const at = parseCalendarDate(x.occurred_on);
    const learned = input.learnedOf(than);
    return at === null || learned === null || at.last >= addDays(learned, -LATER_SLACK_DAYS);
  };
  const holder = (id) => {
    let x = id;
    for (let i = 0;i < CHAIN_STEPS; i += 1) {
      const next = replaced.get(x);
      if (next === undefined)
        return x !== id || rewritten(x, folds.get(x)?.[0]) ? x : null;
      x = next;
    }
    return null;
  };
  const isEntry = (row) => row.type !== "memory" || row.source === "episode" || isNightRow(row) || typeof JSON.parse(store.row(row.id)?.meta ?? "{}")["episodeId"] === "string";
  const laterThan = (id, than, summary, matched, at) => {
    const out = new Map;
    const add = (x, score) => out.set(x, Math.max(score, out.get(x) ?? 0));
    const seen = new Set([summary]);
    for (const s of seen)
      for (const x of inside.get(s) ?? [])
        seen.add(x);
    seen.delete(summary);
    for (const x of seen) {
      const row = rows.get(x) ?? (denied.has(x) ? undefined : store.row(x));
      if (row === undefined || !isLater(row, than))
        continue;
      const score = matched.get(x) ?? at.score(x);
      if (score === null || !open(x))
        continue;
      if (disputes.has(x))
        return null;
      if (!movedOn(x)) {
        if (matched.has(x) && passes(x, summary) !== null && input.read(x) !== null)
          add(x, score);
        continue;
      }
      const now = holder(x);
      if (now === summary || now === id)
        continue;
      const held = now === null ? undefined : rows.get(now);
      if (held === undefined || isEntry(held) || (disputes.get(held.id) ?? []).some((p) => p.state !== "unsettled" || p.a !== summary) || !isLater(held, than) || !at.within(held.id) || !open(held.id) || input.read(held.id) === null)
        return null;
      add(held.id, score);
    }
    return out;
  };
  const passes = (id, summary) => {
    if (doubted.has(id))
      return null;
    const steps = chain(id, summary);
    const first = steps?.[0];
    if (steps === null || first === undefined || !nothingSince(id))
      return null;
    return !rewritten(id, first) && open(id) ? steps : null;
  };
  const flatOf = (body) => flattenKeepingBreaks(body.replace(/^[ \t]*#{1,6}[ \t]+/gm, ""));
  const wordsOf = (flat, weights, limit, title) => {
    const e = focusWithRequest(flat, weights, limit, title);
    return {
      words: unbroken(e.text),
      cut: e.text.length === flat.length ? 0 : Math.max(1, flat.length - e.text.length),
      ...e.mid === true ? { mid: true } : {},
      ...e.asked === undefined ? {} : { asked: unbroken(e.asked) }
    };
  };
  const factsOf = (row, named) => ({
    id: row.id,
    saidBy: row.said_by,
    status: row.status,
    learned: input.learnedOf(row),
    occurredOn: row.occurred_on,
    ...input.readerOf(row.id),
    named: named.has(row.id)
  });
  return (summary, matched, named, at) => {
    try {
      const over = input.read(summary);
      const born = (id) => rows.get(id)?.created_at ?? 0;
      const newest = (a, b) => born(b) - born(a) || (a < b ? -1 : 1);
      const best = [...matched].sort(([a, x], [b, y]) => y - x || newest(a, b));
      for (const [id] of best) {
        const row = rows.get(id);
        const steps = passes(id, summary);
        const doc = steps === null ? null : input.read(id);
        if (row === undefined || steps === null || doc === null || over === null)
          continue;
        const flat = flatOf(doc.body);
        if (plain(`${over.title ?? ""}
${over.body}`).includes(plain(flat)))
          return null;
        const title = row.title ?? doc.title;
        const titled = title !== null && title.trim().length > 0 && !named.has(id) && !plain(flat).includes(plain(title));
        const after = laterThan(id, row, summary, matched, at);
        if (after === null)
          return null;
        const later = [...after].sort(([a, x], [b, y]) => y - x || newest(a, b)).map(([x]) => x);
        return {
          ...factsOf(row, named),
          ...titled ? { title: title.replace(/\s+/g, " ").trim() } : {},
          ...wordsOf(flat, input.weights, flat.length <= FACTS_PART_CHARS ? FACTS_PART_CHARS : PART_CUT_CHARS, title),
          ...later[0] === undefined ? {} : { later: { ...laterOf(later[0], named), more: later.length - 1 } }
        };
      }
      return null;
    } catch {
      return null;
    }
  };
  function laterOf(id, named) {
    const row = rows.get(id);
    const doc = input.read(id);
    const title = (row.title ?? doc.title ?? "").replace(/\s+/g, " ").trim();
    const says = new Set(tokenize(title).filter((t) => !STOPWORDS.has(t))).size >= TITLE_SAYS;
    return { ...factsOf(row, named), ...says ? { words: title, cut: 0 } : wordsOf(flatOf(doc.body), new Map, LATER_CHARS, null) };
  }
}
function partTail(p) {
  const asked = p.asked === undefined ? "" : ` ${p.asked}`;
  return p.cut > 0 ? ` ${leftOut(p.cut, p.mid === true, p.id)}${asked}` : p.named ? "" : ` \xB7 ${p.id}`;
}

// src/adapters/mcp/facts.ts
var FACTS_PAGE_SIZE = 10;
var FACTS_MEANING_CAP = 100;
var FACTS_WEAK_FRACTION = 0.2;
var FACTS_PARTS_SHARE = 0.18;
var FACTS_EARLIER_SHOWN = 2;
var FACTS_CORRECTED_SHOWN = 3;
var FACTS_NEAR_DUPLICATE = 0.85;
var FACTS_OLDER_IDS = 10;
var FACTS_ANCHOR_DAYS = 2;
var FACTS_TAIL_SIZE = 20;
var FACTS_TAIL_TITLE_CHARS = 80;
var FACTS_WHOLE_CHARS = 700;
var FACTS_MIDDLE_CHARS = [600, 500];
var FACTS_FILL_CHARS = 300;
var FACTS_ALSO_DUE_SIZE = 10;
var FACTS_ALSO_DUE_TITLE_CHARS = 80;
var FACTS_FROM_BEFORE_SIZE = 3;
var FACTS_EDGE_HALF_DAYS = 30;
var FACTS_EDGE_LEAD = 0.1;
var FACTS_FROM_BEFORE_OPEN_SIZE = 5;
var FACTS_BEFORE_EDGE_WEIGHT = 0.35;
var FACTS_BEFORE_OPEN_BAR = 0.5;
function edgeNearness(days) {
  return 1 / (1 + Math.max(0, days) / FACTS_EDGE_HALF_DAYS);
}
var FACTS_SOFT_RECENT_BONUS = 0.25;
var FACTS_THIN_INSIDE = 1;
var FACTS_THIN_OUTSIDE = 10;
var FACTS_JOURNAL_GLOSS = "[journal] = a chapter: the first-person account memories were made from, not a memory \u2014 outside decay, dedup and the prune, and not a claim about the world the way a memory is.";
var ASKS_NOTHING = new Set([
  "remember",
  "remembered",
  "recall",
  "tell",
  "happened",
  "happen",
  "happens",
  "happening",
  "decide",
  "decided",
  "anything",
  "something",
  "everything",
  "ever",
  "else",
  "did",
  "does",
  "do",
  "talk",
  "talked",
  "discuss",
  "discussed",
  "mention",
  "mentioned",
  "about",
  "whats",
  "who",
  "whom",
  "whose",
  "many",
  "much",
  "often",
  "typical",
  "typically",
  "usually"
]);
var UNTIL_WORDS = /^(?:by|until|till|up |through)/i;
var LAST_TIME_IT = /\bthe\s+last\s+time\b(?!\s+(?:we|you\s+and\s+i|i)\s+(?:spoke|talked|chatted|met|discussed|went\s+over|worked\s+on|had\s+a\s+(?:conversation|chat|talk))\b)/i;
var PAST_ASK = new RegExp("\\b(?:" + [
  "did",
  "didn['\u2019]t",
  "happened",
  "was",
  "wasn['\u2019]t",
  "were",
  "went",
  "done",
  "said",
  "decided",
  "finished",
  "worked",
  "talked",
  "learned",
  "learnt",
  "wrote",
  "made",
  "had",
  "got",
  "spent",
  "ate",
  "met",
  "saw",
  "fixed",
  "changed",
  "discussed",
  "mentioned",
  "told",
  "asked",
  "sent",
  "bought"
].join("|") + ")\\b", "i");
function contentTokens(text) {
  return [...new Set(tokenize(text))].filter((t) => !STOPWORDS.has(t) && !ASKS_NOTHING.has(t) && !/^\d{1,2}$/.test(t));
}
var LIST_WORDS = new Set(["due", "plan", "plans", "planned", "scheduled"]);
var DUE_WORDS = new Set([...LIST_WORDS, "need", "must", "overdue", "finish", "complete", "left", "deadline", "deadlines", "task", "tasks", "todo", "todos", "thing", "things", "needs", "doing", "coming", "list", "remind", "reminder", "reminders", "dos", "show", "please", "supposed", "open"]);
function dueBy(question, today, read) {
  const asked = question.replace(/\b(?:end of day,?|(?:mon|tues|wednes|thurs|fri|satur|sun)day,?(?=\s+(?:the\s+)?(?!at\b)(?:[a-z]+\s+)?\d))\s+/iu, "");
  const m = /\b(by|until|till|up to|up until|through|before)\s+([^,?!]+?)\s*(?:[,?!]|\.?$)/iu.exec(asked);
  if (m === null)
    return null;
  const rest = asked.replace(m[0], " ").replace(/\b(?:get|be)\b(.{0,20}?)\bdone\b|\bha(?:ve|s)\b(.{0,8}?)\bgot\b|['\u2019]ve got\b/iu, "$1 $2");
  if (PAST_ASK.test(rest) || !contentTokens(rest).every((t) => DUE_WORDS.has(t)))
    return null;
  const cue = m[0].replace(/\W+$/u, "");
  const before = /^before$/iu.test(m[1]);
  const bound = read?.said?.from === OPEN_START ? read.said.to : null;
  if (!before && bound !== null && bound < today)
    return null;
  const on = before ? /^(.+)\s+on\s+(.+)$/iu.exec(m[2]) : null;
  const said = on?.[2] ?? m[2];
  const named = said.replace(/^(?:the\s+)?end of (?=next\b|today\b|(?:the|this) year)/iu, "").replace(/^the year$/iu, "this year");
  const day = parseCalendarDate(readLooseDate(named, today, "ahead")?.text);
  const last = day === null ? read?.cue === cue ? bound : null : before && !/\bend of\b/iu.test(said) ? addDays(day.first, -1) : day.last;
  if (last === null || last < today)
    return null;
  return { cue, last, ...on === null ? {} : { event: on[1] } };
}
function cutOf(e) {
  return { body: unbroken(e.text), ...e.focus === undefined ? {} : { focus: e.focus }, ...e.match === undefined ? {} : { match: e.match }, ...e.mid === true ? { mid: true } : {}, ...e.asked === undefined ? {} : { asked: unbroken(e.asked) } };
}
function learnedOf(row, zone) {
  if (row.created_at !== null && row.created_at > 0)
    return localDate(row.created_at, zone);
  return row.learned_on.length > 0 ? row.learned_on : null;
}
function metaOf(row) {
  if (row.meta === null || row.meta.length === 0)
    return {};
  try {
    const m = JSON.parse(row.meta);
    return m !== null && typeof m === "object" ? m : {};
  } catch {
    return {};
  }
}
function neverAResult(row) {
  if (row.type !== "schema")
    return false;
  const role = metaOf(row)["role"];
  return role === "page" || role === "handoff" || role === "entity" || role === "belief";
}
function sessionOf(row) {
  if (row.origin_session !== null && row.origin_session.length > 0)
    return row.origin_session;
  if (row.type === "episode") {
    const s = metaOf(row)["sessionId"];
    return typeof s === "string" ? s : null;
  }
  return null;
}
var FACTS_DUE_WHOLE_DAYS = 183;
function dueDateWords(ymd, today, weekday = true) {
  const c = ymd === null ? null : parseCalendarDate(ymd);
  const far = c !== null && c.precision === "day" && Math.abs(daysBetween(today, c.first)) >= FACTS_DUE_WHOLE_DAYS;
  const at = far ? "0000-01-01" : today;
  return weekday ? shortDateWithWeekday(ymd, at) : shortDate(ymd, at);
}
function dueIn(row, ahead, today, repeats, closed, happened) {
  const date = row.event_date;
  if (date === null || date.length === 0)
    return null;
  const repeat = repeats.get(row.id);
  if (repeat !== undefined) {
    let from = ahead.from;
    for (let i = 0;i < 3; i += 1) {
      const occurrence = occurrenceBetween(repeat.anchor, repeat.rule, from, ahead.to);
      if (occurrence === null)
        return null;
      if (!closed(row.id, occurrence, repeat.anchor, repeat.rule))
        return occurrence;
      from = addDays(occurrence, 1);
    }
    return null;
  }
  const c = parseCalendarDate(date);
  if (c === null || c.first > ahead.to || c.last < ahead.from)
    return null;
  if (statusOf(row.status) === "done" && c.last <= today)
    return null;
  if (c.precision === "day" && c.first === today && happened(row.id))
    return null;
  return date;
}
function inWindow(row, window, clock, zone, chapterDates, due) {
  if (row.type === "episode" && chapterDates !== undefined && clock === null) {
    if (chapterDates(row.id).some((d) => d >= window.from && d <= window.to))
      return "learned";
  }
  if (row.occurred_on !== null) {
    const c = parseCalendarDate(row.occurred_on);
    if (c !== null) {
      if (c.first <= window.to && c.last >= window.from)
        return "event";
      return due !== undefined && due(row) !== null ? "due" : null;
    }
  }
  if (due !== undefined && due(row) !== null)
    return "due";
  const first = row.created_at;
  if (first === null || first <= 0) {
    const d = row.learned_on;
    return d.length > 0 && d >= window.from && d <= window.to ? "learned" : null;
  }
  const last = row.type === "episode" && row.updated_at !== null ? Math.max(first, row.updated_at) : first;
  if (clock !== null) {
    return localKey(last, zone) >= clock.from && localKey(first, zone) <= clock.to ? "learned" : null;
  }
  return localDate(last, zone) >= window.from && localDate(first, zone) <= window.to ? "learned" : null;
}
function beforeWindow(row, window, zone, chapterDates, repeats) {
  if (window.from === OPEN_START)
    return false;
  if (row.event_date !== null && row.event_date.length > 0) {
    if (repeats().has(row.id))
      return false;
    const due = parseCalendarDate(row.event_date);
    if (due === null || due.last >= window.from)
      return false;
  }
  if (row.type === "episode" && chapterDates(row.id).some((d) => d >= window.from))
    return false;
  if (row.occurred_on !== null) {
    const c = parseCalendarDate(row.occurred_on);
    if (c !== null)
      return c.last < window.from;
  }
  const first = row.created_at;
  if (first === null || first <= 0)
    return row.learned_on.length > 0 && row.learned_on < window.from;
  const last = row.type === "episode" && row.updated_at !== null ? Math.max(first, row.updated_at) : first;
  return localDate(last, zone) < window.from;
}
function afterWindow(row, window, zone) {
  if (window.to === OPEN_END)
    return false;
  if (row.occurred_on !== null) {
    const c = parseCalendarDate(row.occurred_on);
    if (c !== null)
      return c.first > window.to;
  }
  const first = row.created_at;
  if (first === null || first <= 0)
    return row.learned_on.length > 0 && row.learned_on > window.to;
  return localDate(first, zone) > window.to;
}
function shortDate(ymd, today) {
  if (ymd === null || ymd.length === 0)
    return "";
  const c = parseCalendarDate(ymd);
  if (c === null)
    return ymd;
  const year = today.slice(0, 4);
  const one = (d) => d.slice(0, 4) === year ? d.slice(5) : d;
  if (c.precision === "day")
    return one(c.first);
  if (c.precision === "range")
    return `${one(c.first)}..${one(c.last)}`;
  return c.text;
}
var WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
function shortDateWithWeekday(ymd, today) {
  if (ymd === null || ymd.length === 0)
    return "";
  const c = parseCalendarDate(ymd);
  if (c === null)
    return ymd;
  const year = today.slice(0, 4);
  const one = (d) => {
    const weekday = WEEKDAYS[(daysBetween("1970-01-04", d) % 7 + 7) % 7];
    return `${weekday} ${d.slice(0, 4) === year ? d.slice(5) : d}`;
  };
  if (c.precision === "day")
    return one(c.first);
  if (c.precision === "range")
    return `${one(c.first)}..${one(c.last)}`;
  return c.text;
}
function plainLine(text, max) {
  const flat = text.replace(/^[ \t]*#{1,6}[ \t]+/gm, "").replace(/\s+/g, " ").trim();
  return flat.length <= max ? flat : `${flat.slice(0, max - 1).trimEnd()}\u2026`;
}
function sameWordsExactly(a, b, ra, rb) {
  const seq = (t) => (t ?? "").toLowerCase().match(/[\p{L}\p{N}]+/gu)?.join(" ") ?? "";
  if (ra === undefined || rb === undefined)
    return false;
  if (ra.said_by !== rb.said_by || ra.status !== rb.status || ra.occurred_on !== rb.occurred_on || ra.event_date !== rb.event_date)
    return false;
  if (ra.kind !== rb.kind || ra.origin_scope !== rb.origin_scope || ra.open !== rb.open)
    return false;
  return seq(a.body).length > 0 && seq(a.body) === seq(b.body) && seq(a.title) === seq(b.title);
}
function sameTogether(page, sameOf) {
  if (sameOf.size === 0)
    return [...page];
  const byId = new Map(page.map((c) => [c.id, c]));
  const placed = new Set;
  const ordered = [];
  for (const c of page) {
    if (placed.has(c.id))
      continue;
    placed.add(c.id);
    ordered.push(c);
    for (const l of sameOf.get(c.id) ?? []) {
      const p = byId.get(l.other);
      if (p === undefined || placed.has(p.id))
        continue;
      placed.add(p.id);
      ordered.push(p);
    }
  }
  return ordered;
}
function withSameLinks(item, links, folded, shown, rowOf) {
  if (links.length === 0)
    return item;
  const lines = [];
  for (const id of folded) {
    const r = rowOf(id);
    if (r === undefined)
      continue;
    const seat = r.origin_session === null ? "another session" : `session ${r.origin_session.slice(0, 8)}`;
    lines.push(`also heard via ${seat}, same words \xB7 ${id}`);
  }
  for (const l of links) {
    if (folded.includes(l.other) || rowOf(l.other) === undefined)
      continue;
    lines.push(shown.has(l.other) ? `same as ${l.other} (both shown)` : `same as ${l.other} (open by id)`);
  }
  return lines.length === 0 ? item : { ...item, standing: [...item.standing, ...lines] };
}
function jaccard(a, b) {
  if (a.size === 0 || b.size === 0)
    return 0;
  let inter = 0;
  for (const t of a)
    if (b.has(t))
      inter += 1;
  return inter / (a.size + b.size - inter);
}
function likeness(doc) {
  const lines = new Set(doc.body.split(`
`).map((l) => tokenize(l).join(" ")).filter((l) => l.length > 0));
  return { words: new Set(tokenize(`${doc.title ?? ""}
${doc.body}`)), lines, block: blockOf(doc.body) !== null };
}
function alike(a, b) {
  return a.block || b.block ? jaccard(a.lines, b.lines) : jaccard(a.words, b.words);
}
function factsRecall(ctx, question, opts = {}) {
  const store = ctx.counterpart.store;
  const zone = store.zone();
  const now = store.now();
  const today = localDate(now, zone);
  const day = store.livedDay();
  const page = opts.page !== undefined && Number.isInteger(opts.page) && opts.page >= 1 ? opts.page : 1;
  const cardFacts = safe(() => store.cardFactIds(), new Set);
  const denied = new Set([...safe(() => store.deniedIds(), []), ...ctx.closed ?? [], ...cardFacts]);
  const rows = new Map;
  for (const r of safe(() => store.recallRows(), [])) {
    if (denied.has(r.id))
      continue;
    rows.set(r.id, r);
  }
  const storeSize = rows.size;
  const blockedBy = {};
  const blocked = (why) => {
    blockedBy[why] = (blockedBy[why] ?? 0) + 1;
  };
  const visible = (id) => {
    const r = rows.get(id);
    if (r === undefined || neverAResult(r))
      return;
    return r;
  };
  const readTime = safe(() => readTimeAsk(question, { now, zone }), null);
  const theVisits = readTime?.cue === "last time" && LAST_TIME_IT.test(question) && contentTokens(readTime.rest).length > 0;
  const stillToCome = readTime !== null && readTime.clock !== null && readTime.bareClock !== true && readTime.clock.to > localKey(now, zone) && !PAST_ASK.test(question);
  let time = theVisits ? null : readTime !== null && stillToCome ? { ...readTime, clock: null } : readTime;
  const list = dueBy(question, today, time);
  if (list !== null)
    time = { cue: list.cue, said: { from: today, to: list.last }, window: { from: today, to: list.last }, stretch: 0, clock: null, anchor: null, rest: "" };
  let rest = time?.rest ?? question;
  let window = time?.window ?? null;
  let anchor;
  let anchorSession = null;
  let anchorStretch = null;
  const words = (text) => {
    const tokens = contentTokens(text);
    const groups = new Map;
    for (const tok of tokens) {
      const key = stemTerm(tok);
      groups.set(key, [...groups.get(key) ?? [], tok]);
    }
    const asked = [...groups.values()].map((forms) => forms.join(" "));
    const df = safe(() => store.docFrequency(asked), new Map);
    const scores = new Map;
    const weights = new Map;
    let idfTotal = 0;
    const tunables = ctx.counterpart.recall.tunables;
    for (const forms of groups.values()) {
      const tok = forms.join(" ");
      const n = df.get(tok) ?? 0;
      const plain2 = Math.max(...forms.map((f) => everydayFactor(safe(() => store.wordNorm?.(f) ?? null, null), tunables)));
      const idf = informativeness(n, storeSize) * plain2;
      if (n <= 0 || idf <= 0)
        continue;
      idfTotal += idf;
      weights.set(stemTerm(forms[0]), idf);
      const hits = safe(() => store.search(tok, n, undefined, { without: cardFacts }), []);
      const top2 = hits[0]?.score ?? 0;
      for (const h of hits) {
        const shade = top2 > 0 ? 0.5 + 0.5 * (h.score / top2) : 1;
        scores.set(h.id, (scores.get(h.id) ?? 0) + idf * shade);
      }
    }
    if (idfTotal > 0)
      for (const [id, s] of scores)
        scores.set(id, s / idfTotal);
    return { scores, idfTotal, tokens, weights };
  };
  if (time?.anchor?.kind === "event") {
    const phrase = time.anchor.phrase;
    const found = words(phrase).scores;
    let best2 = null;
    for (const [id, score] of found) {
      if (visible(id) === undefined)
        continue;
      if (best2 === null || score > best2.score || score === best2.score && id < best2.id)
        best2 = { id, score };
    }
    const row = best2 === null ? undefined : rows.get(best2.id);
    const stated = row === undefined ? null : parseCalendarDate(row.occurred_on ?? "");
    const whole = stated !== null && (stated.precision === "month" || stated.precision === "range" && daysBetween(stated.first, stated.last) <= 31);
    const date = row === undefined ? null : whole && stated !== null ? stated.text : stated?.first ?? learnedOf(row, zone);
    if (date !== null && best2 !== null) {
      const from = whole && stated !== null ? stated.first : date;
      const to = whole && stated !== null ? stated.last : date;
      window = { from: addDays(from, -FACTS_ANCHOR_DAYS), to: addDays(to, FACTS_ANCHOR_DAYS) };
      anchor = { kind: "event", phrase, date, id: best2.id };
    } else {
      anchor = { kind: "event", phrase, date: null };
      rest = question;
    }
  } else if (time?.anchor?.kind === "session") {
    const found = lastSession(ctx, rows, zone);
    if (found !== null) {
      if (time.cue !== "last time" || contentTokens(time.rest).length === 0)
        window = { from: found.from, to: found.to };
      anchorSession = found.session;
      anchorStretch = found.stretch;
      anchor = { kind: "session", phrase: time.cue, date: found.from === found.to ? found.from : `${found.from}..${found.to}`, session: found.session };
    } else {
      anchor = { kind: "session", phrase: time.cue, date: null };
    }
  }
  const w = words(rest);
  const subjectIds = safe(() => ctx.counterpart.schemas?.subjectsIn(rest, { typed: true }) ?? [], []);
  const noTopic = subjectIds.length === 0 && w.tokens.every((t) => LIST_WORDS.has(t));
  if (time !== null && time.anchor === null && time.said?.from === OPEN_START && time.said.to === today && noTopic && /^as (?:of|at)\b/i.test(time.cue) && !PAST_ASK.test(question)) {
    window = { from: today, to: today };
    time = { ...time, said: window, window, stretch: 0 };
  }
  const subjects = [];
  const subjectScore = new Map;
  const unit = Math.max(w.idfTotal, informativeness(1, storeSize), 0.000000001);
  for (const s of subjectIds) {
    const members = safe(() => store.memoriesNaming(s), []);
    const name = safe(() => ctx.counterpart.schemas?.aliasIndex().termsFor(s)?.name ?? null, null) ?? s;
    subjects.push({ id: s, name });
    if (members.length === 0)
      continue;
    const weight = Math.min(1, informativeness(members.length, storeSize) / unit);
    for (const m of members)
      subjectScore.set(m, Math.max(subjectScore.get(m) ?? 0, Math.max(weight, 0.05)));
  }
  let softWindow = null;
  if (time?.soft === true && window !== null && (w.tokens.length > 0 || subjectIds.length > 0)) {
    softWindow = window;
    window = null;
  }
  let repeatsHeld = null;
  const repeats = () => {
    if (repeatsHeld === null) {
      repeatsHeld = new Map;
      for (const r of safe(() => store.recurringMemories(), []))
        repeatsHeld.set(r.id, { anchor: r.eventDate, rule: r.recurring });
    }
    return repeatsHeld;
  };
  const prospectiveTunables = withTunables({});
  const closedOccurrence = (id, occurrence, anchor2, rule) => safe(() => {
    const key = recurringWindowAt(anchor2, rule, occurrence, prospectiveTunables, id)?.key;
    return key !== undefined && store.prospectiveFor(id).some((p) => p.window_key === key && p.state === "suppressed");
  }, false);
  const said = time?.anchor === null && time.soft !== true && time.clock === null ? time.said : null;
  const todayAhead = said !== null && said.to === today && (said.from === today || said.from === OPEN_START && UNTIL_WORDS.test(time?.cue ?? "")) && (list !== null || !PAST_ASK.test(question));
  const reachesAhead = said !== null && said.to !== OPEN_END && (said.to > today || todayAhead);
  const ahead = window !== null && said !== null && reachesAhead ? { from: said.from > today ? said.from : today, to: said.to } : null;
  const planTime = ahead !== null && said !== null && said.from >= today;
  const here = ctx.scope?.trim().replace(/\/+$/, "");
  const happenedOpts = here === undefined || here.length === 0 ? {} : { open: (r) => (r.origin_scope ?? "").trim().replace(/\/+$/, "") === here };
  const happened = (id) => safe(() => happenedAlready(store, id, today, happenedOpts) !== null, false);
  const allPairs = safe(() => store.contradictions({ limit: 1e5 }), []);
  const pairs = allPairs.filter((p) => p.via === null && p.state !== "withdrawn");
  const nowOf = new Map;
  for (const p of pairs) {
    if (p.state === "settled" && p.how === "changed" && p.over !== null && p.holds !== null)
      nowOf.set(p.over, p.holds);
  }
  const cues = list === null ? null : safe(() => ctx.counterpart.comingUp?.({ scope: ctx.scope ?? "", exportsFrom: () => true }) ?? null, null);
  const late = new Map([...cues?.overdue ?? [], ...(cues?.otherFolders ?? []).filter((c) => c.past && c.owed)].map((c) => [c.id, c.due ?? ""]));
  const due = ahead === null ? undefined : (r) => nowOf.has(r.id) ? null : late.get(r.id) ?? dueIn(r, ahead, today, repeats(), closedOccurrence, happened);
  const placed = (r, w2) => {
    if (list === null)
      return inWindow(r, w2, time?.clock ?? null, zone, chapterDates, due);
    if (due?.(r) != null)
      return "due";
    if (r.type !== "memory" || nowOf.has(r.id))
      return null;
    const plan = PLAN_STATUSES.some((s) => s === r.status);
    const learned = learnedOf(r, zone) ?? "";
    if (r.occurred_on !== null) {
      const last = parseCalendarDate(r.occurred_on)?.last ?? "";
      return (plan || r.status === null && (last > learned || last === today)) && calendarOverlaps(r.occurred_on, w2.from, w2.to) ? "event" : null;
    }
    if (w2.to !== today || learned !== today || r.event_date !== null)
      return null;
    return plan || metaOf({ ...r, meta: store.row(r.id)?.meta ?? null })["unresolved"] === true ? "learned" : null;
  };
  const dueLine = (r, by) => {
    if (r.event_date === null || r.event_date.length === 0)
      return null;
    const repeat = repeats().get(r.id);
    const missed = late.get(r.id);
    const overdue = missed === undefined ? {} : { overdue: true };
    if (repeat === undefined)
      return { date: r.event_date, ...overdue };
    const every = readableRecurrence(repeat.anchor, repeat.rule);
    const often = every === "" ? {} : { every };
    const taken = by === "due" && due !== undefined ? due(r) : null;
    const next = occurrenceBetween(repeat.anchor, repeat.rule, today, OPEN_END);
    const open = taken === null ? safe(() => recurringWindowAt(repeat.anchor, repeat.rule, today, prospectiveTunables, r.id), null) : null;
    const owed = missed ?? (open !== null && open.eventDate < today && today <= open.closesOn && !closedOccurrence(r.id, open.eventDate, repeat.anchor, repeat.rule) ? open.eventDate : undefined);
    if (owed !== undefined && owed < today) {
      return { date: owed, ...often, overdue: true, overdueDays: Math.max(1, daysBetween(owed, today)), ...next === null ? {} : { next } };
    }
    return { date: missed ?? taken ?? next ?? r.event_date, ...often, ...overdue };
  };
  const onlyTime = window !== null && (planTime ? noTopic : w.tokens.length === 0 && subjectIds.length === 0);
  const meaningScore = new Map;
  let meaningCapped = false;
  if (ctx.vector !== null && ctx.vector.length > 0 && !onlyTime) {
    const hits = safe(() => store.nearestTo(ctx.vector, FACTS_MEANING_CAP, { without: cardFacts }), []);
    const tuning = semanticTuning(ctx.counterpart.recall.tunables, safe(() => store.rankingIdentity(), null), "inline");
    const floor = tuning.floor;
    for (const h of hits) {
      if (h.score < floor)
        continue;
      meaningScore.set(h.id, floor >= 1 ? h.score : (h.score - floor) / (1 - floor));
    }
    const last = hits[hits.length - 1];
    meaningCapped = hits.length >= FACTS_MEANING_CAP && last !== undefined && last.score >= floor;
  }
  const pool = new Map;
  const add = (id, way, score) => {
    let c = pool.get(id);
    if (c === undefined) {
      c = { id, score: 0, ways: new Set, foldedEarlier: new Map };
      pool.set(id, c);
    }
    c.score += score;
    c.ways.add(way);
  };
  for (const [id, s] of w.scores)
    add(id, "words", s);
  for (const [id, s] of meaningScore)
    add(id, "meaning", s);
  for (const [id, s] of subjectScore)
    add(id, "subject", s);
  const datesHeld = new Map;
  const chapterDates = (id) => {
    const held = datesHeld.get(id);
    if (held !== undefined)
      return held;
    const dates = safe(() => chaptersOf(store.readProse(id).body).map((ch) => ch.date).filter((d) => d !== null), []);
    datesHeld.set(id, dates);
    return dates;
  };
  if (onlyTime && window !== null) {
    for (const [id, r] of rows) {
      if (r.type === "schema")
        continue;
      if (placed(r, window) !== null)
        add(id, "time", 0.1);
    }
  }
  const ofAnchorSession = (r) => {
    if (anchorSession === null || nightlyMade(r) !== null)
      return false;
    const s = sessionOf(r);
    if (s === anchorSession)
      return true;
    return s === UNBOUND_SESSION && anchorStretch !== null && placedIn(r, anchorStretch);
  };
  const considered = pool.size;
  const beyond = new Map;
  for (const [id, c] of [...pool]) {
    const r = rows.get(id);
    if (r === undefined || neverAResult(r)) {
      pool.delete(id);
      continue;
    }
    if (window !== null) {
      const by = placed(r, window);
      if (by === null) {
        beyond.set(id, c);
        pool.delete(id);
        continue;
      }
      c.timeBy = by;
      c.ways.add("time");
    }
    if (ofAnchorSession(r)) {
      c.score += 1;
      c.ways.add("session");
    }
  }
  const foldCopies = (into) => {
    for (const [id, c] of [...into]) {
      const r = rows.get(id);
      if (r.type !== "memory" || r.source !== "episode" || r.origin_ref === null || !r.origin_ref.startsWith("epi_"))
        continue;
      const chapter = r.origin_ref;
      if (visible(chapter) === undefined)
        continue;
      const to = into.get(chapter) ?? { id: chapter, score: 0, ways: new Set, foldedEarlier: new Map, ...c.timeBy === undefined ? {} : { timeBy: c.timeBy } };
      to.score = Math.max(to.score, c.score);
      for (const way of c.ways)
        to.ways.add(way);
      into.set(chapter, to);
      into.delete(id);
    }
  };
  const capFold = window !== null && window.from === OPEN_START && window.to !== OPEN_END ? window : null;
  const foldEarlier = (into, capped) => {
    for (const [id, c] of [...into]) {
      let head = id;
      for (let i = 0;i < 8; i += 1) {
        const next = nowOf.get(head);
        if (next === undefined || visible(next) === undefined)
          break;
        const nextRow = rows.get(next);
        if (capped !== null && nextRow !== undefined && afterWindow(nextRow, capped, zone))
          break;
        head = next;
      }
      if (head === id)
        continue;
      const to = into.get(head) ?? { id: head, score: 0, ways: new Set, foldedEarlier: new Map, ...c.timeBy === undefined ? {} : { timeBy: c.timeBy } };
      to.score = Math.max(to.score, c.score);
      for (const way of c.ways)
        to.ways.add(way);
      to.foldedEarlier.set(id, Math.max(to.foldedEarlier.get(id) ?? 0, c.score));
      into.set(head, to);
      into.delete(id);
    }
  };
  foldCopies(pool);
  foldEarlier(pool, capFold);
  foldCopies(beyond);
  foldEarlier(beyond, null);
  const outsideParts = new Map;
  for (const id of pool.keys()) {
    const out = beyond.get(id);
    if (out !== undefined && out.foldedEarlier.size > 0)
      outsideParts.set(id, out.foldedEarlier);
    beyond.delete(id);
  }
  let weak = 0;
  const told = (id) => isTold(rows.get(id));
  const best = (m, livedOnly = false) => {
    let b = 0;
    for (const c of m.values())
      if (c.score > b && !(livedOnly && told(c.id)))
        b = c.score;
    return b;
  };
  const top = best(pool);
  const topLived = best(pool, true);
  const topAll = Math.max(top, best(beyond));
  const topAllLived = Math.max(topLived, best(beyond, true));
  if (!onlyTime && top > 0) {
    const bars = planTime ? { all: topAll, lived: topAllLived } : { all: top, lived: topLived };
    for (const [id, c] of [...pool]) {
      if (c.score < FACTS_WEAK_FRACTION * (told(id) ? bars.all : bars.lived)) {
        const r = rows.get(id);
        if (!planTime || due === undefined || r === undefined || due(r) === null)
          weak += 1;
        pool.delete(id);
      }
    }
  }
  let outside = 0;
  for (const c of beyond.values()) {
    const bar = told(c.id) ? topAll : topAllLived;
    if (onlyTime || bar <= 0 || c.score >= FACTS_WEAK_FRACTION * bar)
      outside += 1;
  }
  let thin = null;
  if (window !== null && !onlyTime && ahead === null && window.from !== OPEN_START && time?.anchor?.kind !== "session" && (time?.anchor?.kind === "event" || time?.bareClock === true || time?.guessed === true) && (pool.size <= FACTS_THIN_INSIDE && outside >= FACTS_THIN_OUTSIDE || (time?.bareClock === true || time?.guessed === true) && pool.size === 0 && outside > 0)) {
    thin = { inside: pool.size, outside, window, ids: [...pool.keys()] };
    for (const c of pool.values())
      c.score += topAll;
    for (const [id, c] of beyond) {
      const bar = told(id) ? topAll : topAllLived;
      if (bar > 0 && c.score < FACTS_WEAK_FRACTION * bar) {
        weak += 1;
        continue;
      }
      pool.set(id, c);
    }
    beyond.clear();
    window = null;
    outside = 0;
  }
  if (softWindow !== null && top > 0) {
    for (const c of pool.values()) {
      const r = rows.get(c.id);
      if (inWindow(r, softWindow, null, zone, chapterDates) === null)
        continue;
      c.score += FACTS_SOFT_RECENT_BONUS * top;
      c.ways.add("time");
    }
  }
  const dayNear = (r, edge) => {
    if (r === undefined)
      return null;
    const clamp = (d) => d > edge ? edge : d;
    const c = r.occurred_on === null ? null : parseCalendarDate(r.occurred_on);
    if (c !== null)
      return clamp(c.first > edge ? c.first : c.last);
    if (r.type === "episode") {
      const heads = chapterDates(r.id).filter((d) => d <= edge);
      if (heads.length > 0)
        return heads.reduce((a, b) => a > b ? a : b);
    }
    const first = r.created_at;
    if (first === null || first <= 0)
      return r.learned_on.length > 0 ? clamp(r.learned_on) : null;
    const last = r.type === "episode" && r.updated_at !== null ? Math.max(first, r.updated_at) : first;
    return clamp(localDate(last, zone));
  };
  const daysTo = (r, edge) => {
    const d = dayNear(r, edge);
    return d === null ? null : safe(() => daysBetween(d, edge), null);
  };
  const cutoff = window !== null && window.from === OPEN_START && window.to !== OPEN_END && !onlyTime && /^as (?:of|at)\b/i.test(time?.cue ?? "") ? window.to : null;
  if (cutoff !== null && top > 0) {
    for (const c of pool.values()) {
      const d = daysTo(rows.get(c.id), cutoff);
      if (d !== null)
        c.lead = FACTS_EDGE_LEAD * top * edgeNearness(d);
    }
  }
  const main = [...pool.values()];
  const fadedIds = new Set;
  for (const c of main) {
    const r = rows.get(c.id);
    if (r.type !== "memory")
      continue;
    try {
      if (hasFaded(store.physicsOf(c.id), day))
        fadedIds.add(c.id);
    } catch {}
  }
  const moment = (id) => {
    const r = rows.get(id);
    return r === undefined ? 0 : r.type === "episode" ? r.updated_at ?? r.created_at ?? 0 : r.created_at ?? 0;
  };
  const dated = new Map;
  const whenOf = (c) => {
    if (!(onlyTime && ahead !== null))
      return "";
    const held = dated.get(c.id);
    if (held !== undefined)
      return held;
    const r = rows.get(c.id);
    const d = c.timeBy === "due" ? dueLine(r, "due")?.date ?? "" : c.timeBy === "event" ? parseCalendarDate(r.occurred_on ?? "")?.first ?? "" : learnedOf(r, zone) ?? "";
    const at = `${d} ${c.timeBy === "due" || PLAN_STATUSES.some((s) => s === r.status) ? "0" : "1"}`;
    dated.set(c.id, at);
    return at;
  };
  const byDate = (a, b) => {
    const x = whenOf(a);
    const y = whenOf(b);
    return x < y ? -1 : x > y ? 1 : 0;
  };
  const happenedOf = (c) => window !== null && window.from === OPEN_START ? parseCalendarDate(rows.get(c.id)?.occurred_on ?? "")?.first ?? "" : "";
  const lastHappened = (a, b) => {
    const x = happenedOf(a);
    const y = happenedOf(b);
    return x > y ? -1 : x < y ? 1 : 0;
  };
  const order = (a, b) => (told(a.id) ? 1 : 0) - (told(b.id) ? 1 : 0) || byDate(a, b) || b.score + (b.lead ?? 0) - (a.score + (a.lead ?? 0)) || lastHappened(a, b) || moment(b.id) - moment(a.id) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
  main.sort(order);
  const bodies = new Map;
  const pending = safe(() => pendingKeys(store), null);
  const read = (id) => {
    const held = bodies.get(id);
    if (held !== undefined)
      return held;
    try {
      const doc = store.readProse(id);
      const got = { title: doc.title ?? null, body: pending === null ? doc.body : shownBody(store, id, doc.body, pending) };
      bodies.set(id, got);
      return got;
    } catch {
      return null;
    }
  };
  const kept = [];
  const olderOpen = () => {
    const since = addDays(today, -prospectiveTunables.GRACE_DAYS);
    const past = [...rows.values()].flatMap((r) => {
      const last = r.event_date === null || nowOf.has(r.id) || neverAResult(r) || repeats().has(r.id) ? undefined : parseCalendarDate(r.event_date)?.last;
      return last === undefined || last >= since ? [] : [{ id: r.id, last, at: r.created_at ?? 0 }];
    });
    const heard = [];
    return past.sort((a, b) => a.last === b.last ? a.at - b.at : b.last.localeCompare(a.last)).flatMap(({ id, last }) => {
      const row = store.row(id);
      if (row === undefined || row.band === "identity" || !owedOf(row))
        return [];
      const doc = happenedAlready(store, id, today) === null ? read(id) : null;
      const words2 = doc === null ? null : likeness(doc);
      if (words2 === null || heard.some((h) => h.last === last && alike(h.words, words2) >= FACTS_NEAR_DUPLICATE))
        return [];
      heard.push({ last, words: words2 });
      return [id];
    });
  };
  const older = list === null || page !== 1 ? [] : safe(olderOpen, []);
  const keptLikeness = [];
  const sameOf = safe(() => store.sameLinksOf(main.map((c) => c.id)), new Map);
  const keptIds = new Set;
  const foldFacts = (id) => {
    const r = rows.get(id);
    if (r === undefined)
      return;
    let open = false;
    try {
      open = JSON.parse(store.row(id)?.meta ?? "{}")["unresolved"] === true;
    } catch {
      open = false;
    }
    return { ...r, open };
  };
  const foldedUnder = new Map;
  let duplicates = 0;
  let unreadable = 0;
  const need = page * FACTS_PAGE_SIZE + FACTS_TAIL_SIZE;
  let walked = 0;
  for (const c of main) {
    if (kept.length >= need)
      break;
    walked += 1;
    const doc = read(c.id);
    if (doc === null) {
      unreadable += 1;
      continue;
    }
    const toks = likeness(doc);
    const partner = (sameOf.get(c.id) ?? []).find((l) => keptIds.has(l.other));
    if (partner !== undefined) {
      const other = read(partner.other);
      if (other !== null && sameWordsExactly(other, doc, foldFacts(partner.other), foldFacts(c.id))) {
        const k = partner.other;
        const at = (id) => rows.get(id)?.created_at ?? 0;
        const i = kept.findIndex((x) => x.id === k);
        if (i >= 0 && at(c.id) < at(k)) {
          kept[i] = c;
          keptIds.delete(k);
          keptIds.add(c.id);
          foldedUnder.set(c.id, [k, ...foldedUnder.get(k) ?? []]);
          foldedUnder.delete(k);
        } else {
          foldedUnder.set(k, [...foldedUnder.get(k) ?? [], c.id]);
        }
        continue;
      }
      kept.push(c);
      keptLikeness.push(toks);
      keptIds.add(c.id);
      continue;
    }
    if (keptLikeness.some((k) => alike(k, toks) >= FACTS_NEAR_DUPLICATE)) {
      duplicates += 1;
      continue;
    }
    kept.push(c);
    keptLikeness.push(toks);
    keptIds.add(c.id);
  }
  const matched = kept.length + (main.length - walked);
  if (unreadable > 0)
    blocked("unreadable");
  if (duplicates > 0)
    blockedBy["near-duplicate"] = duplicates;
  if (weak > 0)
    blockedBy["weak"] = weak;
  if (outside > 0)
    blockedBy["outside-window"] = outside;
  const shown = sameTogether(kept.slice((page - 1) * FACTS_PAGE_SIZE, page * FACTS_PAGE_SIZE), sameOf);
  const pages = Math.max(1, Math.ceil(matched / FACTS_PAGE_SIZE));
  const fadedMatched = [...kept, ...main.slice(walked)].filter((c) => fadedIds.has(c.id)).length;
  const canName = (id) => !denied.has(id);
  const shownIds = new Set(shown.map((c) => c.id));
  let finder = null;
  const wordsIn = (id) => {
    const doc = read(id);
    const said2 = new Set(contentTokens(`${doc?.title ?? ""} ${doc?.body ?? ""}`).map(stemTerm));
    let sum = 0;
    for (const [term, weight] of w.weights)
      if (said2.has(term))
        sum += weight;
    return w.idfTotal > 0 ? sum / w.idfTotal : 0;
  };
  const withPart = (item, c, ok) => {
    if (onlyTime || !ctx.counterpart.recall.tunables.FACTS_FOLD_PART)
      return item;
    const inside = pool.has(c.id) && thin === null;
    const matched2 = new Map;
    for (const [id, score] of [...thin === null ? [] : outsideParts.get(c.id) ?? [], ...c.foldedEarlier]) {
      const r = rows.get(id);
      const bar = inside ? topLived : topAllLived;
      if (r !== undefined && score >= FACTS_WEAK_FRACTION * bar && ok?.(r) !== false)
        matched2.set(id, score);
    }
    if (matched2.size === 0)
      return item;
    finder ??= partFinder({ store, pairs: allPairs, nowOf, rows, denied, read, learnedOf: (r) => learnedOf(r, zone), readerOf: (id) => readerOf(store.row(id)), weights: w.weights, ...ctx.mayShow === undefined ? {} : { mayShow: ctx.mayShow } });
    const within = (id) => {
      const r = rows.get(id) ?? (denied.has(id) ? undefined : store.row(id));
      return r !== undefined && (ok === undefined ? window === null || placed(r, window) !== null : ok(r));
    };
    const part = finder(c.id, matched2, new Set(item.earlier.flatMap((e) => e.id === undefined ? [] : [e.id])), {
      score: (id) => {
        const live = rows.get(id);
        if (!within(id))
          return null;
        const score = (live === undefined ? wordsIn(id) : w.scores.get(id) ?? 0) + (meaningScore.get(id) ?? 0) + (subjectScore.get(id) ?? 0);
        return score > 0 && score >= FACTS_WEAK_FRACTION * (inside ? topLived : topAllLived) ? score : null;
      },
      within
    });
    return part === null ? item : { ...item, part };
  };
  const memories = shown.map((c) => withSameLinks(withPart(factItem(ctx, c, rows.get(c.id), read(c.id), pairs, w.tokens, w.weights, today, zone, window, canName, fadedIds.has(c.id), dueLine(rows.get(c.id), c.timeBy)), c), sameOf.get(c.id) ?? [], foldedUnder.get(c.id) ?? [], shownIds, (id) => canName(id) && rows.has(id) ? rows.get(id) : undefined));
  const before = [];
  let beforeOf = 0;
  let after = false;
  let toldAhead = false;
  let early = null;
  if (window !== null && page === 1 && !onlyTime && ahead === null && pool.size === 0 && outside > 0 && time !== null && time.anchor === null && time.soft !== true && time.clock === null && window.from !== OPEN_START) {
    let first = null;
    const consider = (d) => {
      if (d === null || d === undefined || d.length === 0)
        return;
      const c = parseCalendarDate(d);
      if (c === null || c.precision !== "day" && c.precision !== "range")
        return;
      if (first === null || c.first < first)
        first = c.first;
    };
    for (const r of rows.values()) {
      if (neverAResult(r))
        continue;
      consider(r.occurred_on);
      consider(learnedOf(r, zone));
      if (r.type === "episode")
        for (const d of chapterDates(r.id))
          consider(d);
    }
    const firstDay = first;
    if (firstDay !== null && window.to < firstDay)
      early = firstDay;
  }
  if (early !== null) {
    const picks = [];
    for (const c of [...beyond.values()].sort(order)) {
      const weakBar = told(c.id) ? topAll : topAllLived;
      if (weakBar > 0 && c.score < FACTS_WEAK_FRACTION * weakBar)
        continue;
      beforeOf += 1;
      if (picks.length >= FACTS_FROM_BEFORE_SIZE)
        continue;
      const doc = read(c.id);
      if (doc === null)
        continue;
      const toks = likeness(doc);
      if (keptLikeness.some((k) => alike(k, toks) >= FACTS_NEAR_DUPLICATE))
        continue;
      keptLikeness.push(toks);
      picks.push(c);
    }
    for (const c of picks) {
      const r = rows.get(c.id);
      const faded = r.type === "memory" && safe(() => hasFaded(store.physicsOf(c.id), day), false);
      before.push(withPart(factItem(ctx, c, r, read(c.id), pairs, w.tokens, w.weights, today, zone, null, canName, faded, dueLine(r, undefined)), c));
    }
  }
  if (early === null && window !== null && ahead === null && !onlyTime && page === 1 && outside > 0) {
    const firstK = kept.slice(0, FACTS_FROM_BEFORE_SIZE);
    const rankBar = firstK.length < FACTS_FROM_BEFORE_SIZE ? 0 : Math.min(...firstK.map((c) => c.score));
    const openEnded = time !== null && time.anchor === null && window.from !== OPEN_START && (window.to === OPEN_END || /^since\b/i.test(time.cue));
    const edge = addDays(window.from, -1);
    const blend = new Map;
    const blended = (c) => {
      let b = blend.get(c.id);
      if (b === undefined) {
        const d = daysTo(rows.get(c.id), edge);
        b = c.score + (d === null ? 0 : FACTS_BEFORE_EDGE_WEIGHT * topAll * edgeNearness(d));
        blend.set(c.id, b);
      }
      return b;
    };
    const byBlend = (a, b) => (told(a.id) ? 1 : 0) - (told(b.id) ? 1 : 0) || blended(b) - blended(a) || order(a, b);
    const picks = [];
    const eligible = (c) => {
      const weakBar = told(c.id) ? topAll : topAllLived;
      if (weakBar > 0 && c.score < FACTS_WEAK_FRACTION * weakBar)
        return false;
      return beforeWindow(rows.get(c.id), window, zone, chapterDates, repeats);
    };
    const byScore = [...beyond.values()].filter(eligible).sort(order);
    beforeOf = byScore.length;
    const take = (list2, upTo, over) => {
      for (const c of list2) {
        if (picks.length >= upTo)
          return;
        if (c.score <= over || picks.includes(c))
          continue;
        const doc = read(c.id);
        if (doc === null)
          continue;
        const toks = likeness(doc);
        if (keptLikeness.some((k) => alike(k, toks) >= FACTS_NEAR_DUPLICATE))
          continue;
        keptLikeness.push(toks);
        picks.push(c);
      }
    };
    take(byScore, FACTS_FROM_BEFORE_SIZE, rankBar);
    const tw1 = new Set(picks);
    if (openEnded) {
      take([...byScore].sort(byBlend), FACTS_FROM_BEFORE_OPEN_SIZE, FACTS_BEFORE_OPEN_BAR * rankBar);
      picks.sort(byBlend);
    }
    if (byScore.length === 0 && matched === 0 && time !== null && time.anchor === null && time.soft !== true && time.clock === null && window.from !== OPEN_START && window.to !== OPEN_END && !/^since\b/i.test(time.cue)) {
      const later = [...beyond.values()].filter((c) => {
        const weakBar = told(c.id) ? topAll : topAllLived;
        if (weakBar > 0 && c.score < FACTS_WEAK_FRACTION * weakBar)
          return false;
        return afterWindow(rows.get(c.id), window, zone);
      }).sort(order);
      if (later.length > 0) {
        beforeOf = later.length;
        after = true;
        take(later, FACTS_FROM_BEFORE_SIZE, 0);
        for (const c of picks)
          tw1.add(c);
      }
    }
    for (const c of picks) {
      const r = rows.get(c.id);
      const faded = r.type === "memory" && safe(() => hasFaded(store.physicsOf(c.id), day), false);
      const fenced = window;
      const item = withPart(factItem(ctx, c, r, read(c.id), pairs, w.tokens, w.weights, today, zone, null, canName, faded, dueLine(r, undefined)), c, (x) => after ? afterWindow(x, fenced, zone) : beforeWindow(x, fenced, zone, chapterDates, repeats));
      before.push(tw1.has(c) ? item : { ...item, edge: true });
    }
  }
  if (early === null && before.length === 0 && window !== null && ahead !== null && (planTime || matched === 0 || !PAST_ASK.test(question)) && !onlyTime && page === 1 && outside > 0 && w.tokens.length > 0 && time !== null && time.anchor === null && time.soft !== true && time.clock === null) {
    const fenced = window;
    const earlier = [...beyond.values()].filter((c) => {
      const weakBar = told(c.id) ? topAll : topAllLived;
      if (weakBar > 0 && c.score < FACTS_WEAK_FRACTION * weakBar)
        return false;
      return beforeWindow(rows.get(c.id), fenced, zone, chapterDates, repeats);
    }).sort(order);
    const picks = [];
    for (const c of earlier) {
      if (picks.length >= (planTime ? FACTS_FROM_BEFORE_OPEN_SIZE : FACTS_FROM_BEFORE_SIZE))
        break;
      const doc = read(c.id);
      if (doc === null)
        continue;
      const toks = likeness(doc);
      if (keptLikeness.some((k) => alike(k, toks) >= FACTS_NEAR_DUPLICATE))
        continue;
      keptLikeness.push(toks);
      picks.push(c);
    }
    if (picks.length > 0) {
      beforeOf = earlier.length;
      toldAhead = true;
      for (const c of picks) {
        const r = rows.get(c.id);
        const faded = r.type === "memory" && safe(() => hasFaded(store.physicsOf(c.id), day), false);
        before.push(withPart(factItem(ctx, c, r, read(c.id), pairs, w.tokens, w.weights, today, zone, null, canName, faded, dueLine(r, undefined)), c, (x) => beforeWindow(x, fenced, zone, chapterDates, repeats)));
      }
    }
  }
  const undated = onlyTime && ahead !== null && page === 1 && w.tokens.some((t) => t !== "due");
  if (undated) {
    const plans = [...rows.values()].filter((r) => r.type === "memory" && r.occurred_on === null && r.event_date === null && !pool.has(r.id) && !nowOf.has(r.id) && !isTold(r)).filter((r) => r.status === "planned" || r.status === null && w.scores.has(r.id)).filter((r) => metaOf({ ...r, meta: store.row(r.id)?.meta ?? null })["unresolved"] !== false).sort((a, b) => (b.created_at ?? 0) - (a.created_at ?? 0));
    beforeOf = plans.length;
    toldAhead = plans.length > 0;
    for (const r of plans) {
      const doc = before.length < FACTS_FROM_BEFORE_OPEN_SIZE ? read(r.id) : null;
      if (doc === null || keptLikeness.some((k) => alike(k, likeness(doc)) >= FACTS_NEAR_DUPLICATE))
        continue;
      keptLikeness.push(likeness(doc));
      const c = { id: r.id, score: 0, ways: new Set(w.scores.has(r.id) ? ["words"] : []), foldedEarlier: new Map };
      before.push(factItem(ctx, c, r, doc, pairs, w.tokens, w.weights, today, zone, null, canName, safe(() => hasFaded(store.physicsOf(r.id), day), false), null));
    }
  }
  const tail = kept.slice(page * FACTS_PAGE_SIZE, page * FACTS_PAGE_SIZE + FACTS_TAIL_SIZE).map((c) => {
    const r = rows.get(c.id);
    const doc = read(c.id);
    const title = shownTitle(r.title ?? doc.title);
    const journal = r.type === "episode";
    const event = journal ? null : r.occurred_on ?? null;
    const over = pairs.some((p) => p.state === "settled" && p.how === "changed" && p.over === c.id && p.holds !== null);
    const after2 = over ? labelHead(store, c.id) : null;
    const head = after2?.id ?? null;
    const dueOn = c.timeBy === "due" ? dueLine(r, c.timeBy)?.date ?? null : null;
    return {
      id: c.id,
      line: plainLine(title !== null && title.trim().length > 0 ? title : doc.body, FACTS_TAIL_TITLE_CHARS),
      date: dueOn ?? (event !== null && event.length > 0 ? event : learnedOf(r, zone)),
      ...dueOn === null ? {} : { due: true, ...late.has(c.id) ? { overdue: true } : {} },
      journal,
      faded: fadedIds.has(c.id),
      ...head === null ? {} : { now: after2?.erased === true ? "erased" : canName(head) ? head : "a later version", ...after2?.erased === true ? { nowErased: true } : after2?.faded === true ? { nowFaded: true } : after2?.folded === true ? { folded: true } : {} }
    };
  });
  let alsoDue;
  if (ahead !== null && due !== undefined && !onlyTime && page === 1) {
    const listed = new Set;
    for (const c of main) {
      listed.add(c.id);
      for (const e of c.foldedEarlier.keys())
        listed.add(e);
    }
    const ids = new Set(safe(() => store.datedMemories(ahead.from, ahead.to).map((d) => d.id), []));
    for (const id of repeats().keys())
      ids.add(id);
    const found = [];
    for (const id of ids) {
      if (listed.has(id))
        continue;
      const r = rows.get(id);
      if (r === undefined || r.type !== "memory" || neverAResult(r))
        continue;
      const on = due(r);
      if (on === null)
        continue;
      const shape = dueLine(r, "due");
      const title = r.title !== null && r.title.trim().length > 0 ? shownTitle(r.title) ?? r.title : read(id)?.body ?? "";
      found.push({ id, line: plainLine(title, FACTS_ALSO_DUE_TITLE_CHARS), due: on, ...shape?.every === undefined ? {} : { every: shape.every } });
    }
    const first = (d) => parseCalendarDate(d)?.first ?? d;
    const isDayDate = (d) => parseCalendarDate(d)?.precision === "day" ? 0 : 1;
    found.sort((a, b) => isDayDate(a.due) - isDayDate(b.due) || first(a.due).localeCompare(first(b.due)) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
    if (found.length > 0)
      alsoDue = { items: found.slice(0, FACTS_ALSO_DUE_SIZE), more: Math.max(0, found.length - FACTS_ALSO_DUE_SIZE) };
  }
  return {
    mode: "facts",
    reason: matched === 0 ? "nothing-came" : "answered",
    semantic: ctx.vector !== null && ctx.vector.length > 0 ? "in-line" : ctx.semantic,
    matched,
    page,
    pages,
    memories,
    ...before.length === 0 ? {} : { fromBefore: { items: before, of: beforeOf, ...early === null ? {} : { early }, ...after ? { after: true } : {}, ...toldAhead ? { ahead: true } : {}, ...undated ? { undated: true } : {} } },
    tail,
    ...alsoDue === undefined ? {} : { alsoDue },
    faded: fadedMatched,
    weak,
    duplicates,
    meaningCapped,
    time: time === null ? null : {
      cue: time.cue,
      said: anchor !== undefined ? thin?.window ?? window : time.said,
      window,
      stretch: anchor?.kind === "event" && anchor.date !== null ? FACTS_ANCHOR_DAYS : time.stretch,
      ...anchor === undefined ? {} : { anchor },
      outside,
      ...list === null ? {} : { dueBy: true, ...list.event === undefined ? {} : { beforeEvent: list.event } },
      ...older.length === 0 ? {} : { olderOpen: { of: older.length, ids: older.slice(0, FACTS_OLDER_IDS) } },
      ...softWindow === null ? {} : { soft: true },
      ...thin === null ? {} : { thin: { inside: thin.inside, outside: thin.outside, ids: thin.ids, ...time.clock === null ? {} : { clock: time.clock } } }
    },
    subjects,
    considered,
    storeSize,
    blockedBy,
    today
  };
}
function factItem(ctx, c, row, doc, pairs, tokens, weights, today, zone, window, canName, faded, due) {
  const store = ctx.counterpart.store;
  const journal = row.type === "episode";
  let text = doc.body;
  let chapter;
  if (journal) {
    const all2 = chaptersOf(doc.body);
    if (all2.length > 1) {
      const dated2 = window === null ? [] : all2.map((ch, i) => ({ ch, i })).filter(({ ch }) => ch.date !== null && ch.date >= window.from && ch.date <= window.to);
      const among = dated2.length > 0 ? dated2 : all2.map((ch, i) => ({ ch, i }));
      let best = among[0]?.i ?? 0;
      let bestHits = -1;
      for (const { ch, i } of among) {
        const toks = new Set(tokenize(ch.text));
        const hits = tokens.filter((t) => toks.has(t)).length;
        if (hits > bestHits) {
          best = i;
          bestHits = hits;
        }
      }
      text = all2[best]?.text ?? doc.body;
      chapter = { n: best + 1, of: all2.length };
    }
  }
  const flat = flattenKeepingBreaks(text.replace(/^[ \t]*#{1,6}[ \t]+/gm, ""));
  const excerpt = focusWithRequest(flat, weights, journal ? RECALL_EXCERPT_CHARS : FACTS_WHOLE_CHARS, row.title ?? doc.title);
  const body = unbroken(excerpt.text);
  const short = !journal && body.length > RECALL_EXCERPT_CHARS ? focusWithRequest(flat, weights, RECALL_EXCERPT_CHARS, row.title ?? doc.title) : null;
  const middle = journal ? [] : FACTS_MIDDLE_CHARS.filter((n) => flat.length > n).map((n) => [n, cutOf(focusWithRequest(flat, weights, n, row.title ?? doc.title))]);
  const parts = provenanceParts(store, c.id, ctx.sessionId, ctx.counterpart.spans);
  const learned = learnedOf(row, zone);
  const lastWritten = journal && row.updated_at !== null ? localDate(row.updated_at, zone) : null;
  const learnedAt = !journal && row.created_at !== null && row.created_at > 0 ? localTime(row.created_at, zone).slice(0, 5) : "";
  const earlier = [];
  const all = safe(() => store.versions(c.id), []);
  let lastCut = -1;
  all.forEach((v, i) => {
    if (v.reason === MENTION_CUT_REVISE_REASON || v.reason === TITLE_CUT_REASON)
      lastCut = i;
  });
  const versions = all.slice(lastCut + 1).filter((v) => v.reason !== TITLE_RESTORE_REASON);
  const stored = safe(() => store.row(c.id)?.body ?? doc.body, doc.body);
  for (const v of [...versions].reverse()) {
    if (v.body.length === 0 || v.body === doc.body || v.body === stored || v.reason === "episode-chapter" || v.reason === "episode-append")
      continue;
    earlier.push({
      text: plainLine(v.title ?? v.body, 60),
      learned: v.learned_on.length > 0 ? v.learned_on : null,
      changed: v.archived_at > 0 ? localDate(v.archived_at, zone) : null
    });
  }
  const happenedThen = (o) => (o.occurred_on ?? null) === null || o.occurred_on === row.occurred_on ? {} : { happened: { on: o.occurred_on, word: happenedWord(o.status ?? null) } };
  let corrected = 0;
  const wrong = [];
  const asked = new Set(tokens);
  const standing = [];
  let now;
  let changedOver = false;
  for (const p of pairs) {
    if (p.a !== c.id && p.b !== c.id)
      continue;
    const other = p.a === c.id ? p.b : p.a;
    if (p.state === "settled" && p.how === "changed" && p.holds === c.id && p.over !== null) {
      const o = store.row(p.over);
      if (o === undefined || !canName(p.over))
        continue;
      earlier.push({
        text: plainLine(o.title ?? o.body, 60),
        learned: o.learned_on.length > 0 ? o.learned_on : null,
        ...isFoldPair(p) ? {} : happenedThen(o),
        changed: localDate(p.updated_at, zone),
        id: p.over,
        ...isFoldPair(p) ? { folded: true } : {}
      });
    } else if (p.state === "settled" && p.how === "changed" && p.over === c.id && p.holds !== null) {
      changedOver = true;
    } else if (p.state === "settled" && p.how === "corrected" && p.holds === c.id) {
      corrected += 1;
      const over = p.over;
      const o = over === null ? undefined : safe(() => store.row(over), undefined);
      if (over === null || o === undefined || o.body.length === 0 || !canName(over))
        continue;
      const held = new Set(tokenize(`${o.title ?? ""}
${o.body}`));
      wrong.push({
        text: plainLine(o.title ?? o.body, 60),
        learned: o.learned_on.length > 0 ? o.learned_on : null,
        corrected: localDate(p.updated_at, zone),
        id: over,
        reached: [...asked].filter((t) => held.has(t)).length
      });
    } else if (p.state === "settled" && p.how === "open") {
      if (canName(other))
        standing.push(`disagrees with ${other}`);
    } else if (p.state === "unsettled" && p.a === c.id) {
      const b = store.row(p.b);
      if (b !== undefined && b.archived === 0 && b.superseded_by === null && canName(p.b))
        standing.push(`unsettled \u2014 may be out of date, see ${p.b}`);
    }
  }
  const dated = row.occurred_on !== null ? null : safe(() => dateLeftOnOf(store.row(c.id) ?? { meta: null }), null);
  if (dated !== null && canName(dated) && !earlier.some((e) => e.id === dated)) {
    const o = safe(() => store.row(dated), undefined);
    if (o !== undefined && o.body.length > 0 && o.occurred_on !== null) {
      earlier.push({ text: plainLine(o.title ?? o.body, 60), learned: o.learned_on.length > 0 ? o.learned_on : null, ...happenedThen(o), changed: null, id: dated });
    }
  }
  let folded = false;
  let nowFaded = false;
  let nowErased = false;
  if (changedOver) {
    const after = labelHead(store, c.id);
    if (after !== null) {
      nowErased = after.erased === true;
      now = nowErased ? "erased" : canName(after.id) ? after.id : "a later version";
      nowFaded = after.faded;
      folded = after.folded;
    }
  }
  const matchedAt = (e) => e.id === undefined ? undefined : c.foldedEarlier.get(e.id);
  earlier.sort((a, b) => {
    const sa = matchedAt(a);
    const sb = matchedAt(b);
    if (sa !== undefined || sb !== undefined) {
      if (sa === undefined)
        return 1;
      if (sb === undefined)
        return -1;
      if (sa !== sb)
        return sb - sa;
    }
    return (b.changed ?? "").localeCompare(a.changed ?? "");
  });
  const datedAt = dated === null ? -1 : earlier.findIndex((e) => e.id === dated);
  if (datedAt >= FACTS_EARLIER_SHOWN)
    earlier.splice(FACTS_EARLIER_SHOWN - 1, 0, ...earlier.splice(datedAt, 1));
  wrong.sort((a, b) => b.reached - a.reached || (b.corrected ?? "").localeCompare(a.corrected ?? "") || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  const correctedShown = wrong.slice(0, FACTS_CORRECTED_SHOWN).map(({ text: text2, learned: learned2, corrected: on, id }) => ({ text: text2, learned: learned2, corrected: on, id }));
  const title = shownTitle(row.title ?? doc.title);
  const block = blockOf(text);
  return {
    id: c.id,
    faded,
    title,
    line: title !== null && title.trim().length > 0 ? plainLine(title, 100) : plainLine(text, 80),
    kind: row.kind,
    journal,
    ...chapter === undefined ? {} : { chapter },
    body,
    ...excerpt.focus === undefined ? {} : { focus: excerpt.focus },
    ...excerpt.mid === true ? { mid: true } : {},
    ...excerpt.match === undefined || excerpt.text.length === flat.length ? {} : { match: excerpt.match },
    ...excerpt.asked === undefined ? {} : { asked: unbroken(excerpt.asked) },
    ...flat.length > excerpt.text.length && flat.length <= mostShown(FACTS_WHOLE_CHARS) + FACTS_FILL_CHARS + REQUEST_CHARS ? { full: unbroken(flat) } : {},
    ...short === null ? {} : { short: cutOf(short) },
    ...middle.length === 0 ? {} : { middle: Object.fromEntries(middle) },
    wordChars: flat.length,
    bodyChars: doc.body.length,
    whole: body.length === flat.length && chapter === undefined,
    ...block === null ? {} : { block },
    saidBy: row.said_by,
    ...journal ? {} : readerOf(store.row(row.id)),
    status: row.status,
    occurredOn: row.occurred_on,
    ...due === null || journal ? {} : { due: due.date, ...due.every === undefined ? {} : { every: due.every }, ...due.overdue === true ? { overdue: true } : {}, ...due.overdueDays === undefined ? {} : { overdueDays: due.overdueDays }, ...due.next === undefined ? {} : { next: due.next } },
    learned,
    ...lastWritten !== null && lastWritten !== learned ? { lastWritten } : {},
    ...(() => {
      const d = journal || now !== undefined ? null : safe(() => updatedDay(store, row.id), null);
      return d === null ? {} : { updated: d };
    })(),
    ...learnedAt.length === 5 ? { learnedAt } : {},
    where: parts?.where ?? null,
    who: parts?.who ?? null,
    current: now === undefined,
    ...now === undefined ? {} : { now, ...nowErased ? { nowErased: true } : {}, ...nowFaded ? { nowFaded: true } : {}, ...folded ? { folded: true } : {} },
    earlier: earlier.slice(0, FACTS_EARLIER_SHOWN),
    earlierMore: earlier.slice(FACTS_EARLIER_SHOWN).filter((e) => e.folded !== true).length,
    ...earlier.slice(FACTS_EARLIER_SHOWN).some((e) => e.folded === true) ? { partsMore: earlier.slice(FACTS_EARLIER_SHOWN).filter((e) => e.folded === true).length } : {},
    corrected,
    ...correctedShown.length === 0 ? {} : { correctedShown },
    standing: standing.slice(0, 2),
    ...(() => {
      const h = journal ? null : safe(() => holdsUntilOf(JSON.parse(store.row(row.id)?.meta ?? "{}")), null);
      if (h === null)
        return {};
      const ended = safe(() => holdsMayHaveEnded(store).get(row.id) ?? null, null);
      const on = learned === null ? null : safe(() => holdsUntilDate(h, learned, zone), null);
      const shown = on === null || h.replace(/^(?:until|till|through|by)\s+/iu, "").trim() === on ? {} : { holdsUntilOn: on };
      return { holdsUntil: h, ...shown, ...ended === null ? {} : { holdsEnded: ended } };
    })(),
    ways: ["words", "meaning", "subject", "session", "time"].filter((x) => c.ways.has(x)),
    ...c.timeBy === undefined ? {} : { timeBy: c.timeBy },
    score: Math.round(c.score * 1000) / 1000
  };
}
var normScope = (s) => s.trim().replace(/\/+$/, "");
function placedIn(r, s) {
  const at = r.created_at;
  if (at === null || r.origin_scope === null || normScope(r.origin_scope) !== normScope(s.scope))
    return false;
  if (at < s.firstAt || at > s.lastAt)
    return false;
  return !s.others.some((o) => at >= o.firstAt && at <= o.lastAt);
}
function lastSession(ctx, rows, zone) {
  const scope = ctx.scope?.trim() ?? "";
  if (scope.length > 0) {
    const spans = ctx.counterpart.spans;
    const here = spans === undefined ? [] : safe(() => sessionsHere(spans, scope), []);
    const stretchOf = (session2, firstAt, lastAt) => ({
      scope,
      firstAt,
      lastAt,
      others: here.filter((h) => h.session !== session2)
    });
    try {
      const named = ctx.counterpart.chaptersHereFor?.(scope, ctx.sessionId)[0];
      if (named !== undefined) {
        const session2 = named.chapter.session;
        const own = here.find((h) => h.session === session2);
        return {
          session: session2,
          from: localDate(named.firstAt, zone),
          to: localDate(named.lastAt, zone),
          stretch: stretchOf(session2, own?.firstAt ?? named.firstAt, own?.lastAt ?? named.lastAt)
        };
      }
    } catch {}
    const s = here.filter((h) => h.session !== ctx.sessionId).sort((a, b) => b.lastAt - a.lastAt)[0];
    if (s !== undefined) {
      return { session: s.session, from: localDate(s.firstAt, zone), to: localDate(s.lastAt, zone), stretch: stretchOf(s.session, s.firstAt, s.lastAt) };
    }
  }
  let best = null;
  for (const r of rows.values()) {
    if (r.type !== "episode")
      continue;
    const s = sessionOf(r);
    if (s === null || s === ctx.sessionId)
      continue;
    if (best === null || (r.updated_at ?? 0) > (best.updated_at ?? 0))
      best = r;
  }
  if (best === null)
    return null;
  const session = sessionOf(best);
  const first = best.created_at ?? best.updated_at ?? 0;
  const last = best.updated_at ?? first;
  if (first <= 0)
    return null;
  return { session, from: localDate(first, zone), to: localDate(last, zone), stretch: null };
}
function safe(fn, fallback) {
  try {
    return fn();
  } catch {
    return fallback;
  }
}
var SAID = { owner: "you said", self: "I said", inferred: "inferred" };
function channelWords(semantic) {
  if (semantic === "in-line")
    return null;
  if (semantic === "embedder-off")
    return "by words only \u2014 recall by meaning is off";
  if (semantic === "embed-failed")
    return "by words only \u2014 the question could not be embedded";
  return null;
}
function partlyInWindow(occurredOn, window) {
  if (occurredOn === null || window === null)
    return "";
  const c = parseCalendarDate(occurredOn);
  if (c === null || c.precision === "day")
    return "";
  const overlaps = c.first <= window.to && c.last >= window.from;
  const contained = c.first >= window.from && c.last <= window.to;
  return overlaps && !contained ? " \xB7 may be inside the time asked" : "";
}
function readerOf(row) {
  const line = readerNoteLine(row, (h) => h === CODEX_HOST ? CODEX_HOST_NAME : h);
  return line === null ? {} : { reader: line };
}
function sameWords(a, b) {
  const norm = (t) => {
    const s = t.replace(/\s+/g, " ").trim().replace(/\.$/, "").replace(/^the /i, "");
    return s.charAt(0).toLowerCase() + s.slice(1);
  };
  return norm(a) === norm(b);
}
function overdueWords(m, today) {
  if (m.overdueDays === undefined)
    return ", overdue";
  return `, ${String(m.overdueDays)} day${m.overdueDays === 1 ? "" : "s"} overdue${m.next === undefined ? "" : `, next ${dueDateWords(m.next, today)}`}`;
}
function itemLines(m, i, today, excerptChars, fill, time, window) {
  const out = [];
  const mark = m.journal ? "[journal] " : "";
  const ch = m.chapter === undefined ? "" : ` (chapter ${String(m.chapter.n)} of ${String(m.chapter.of)})`;
  out.push(`${i === "-" ? "-" : `${String(i)}.`} ${mark}${m.line} \xB7 ${m.id}${ch}${m.ways.length === 0 ? "" : ` \xB7 ${m.ways.join(", ")}`}${m.faded ? " \xB7 faded: weak, below reach" : ""}`);
  if (m.journal) {
    out.push(`   my journal \xB7 written ${shortDate(m.learned, today)}${m.lastWritten === undefined || m.lastWritten === null ? "" : `..${shortDate(m.lastWritten, today)}`}${m.where === null ? "" : ` in ${m.where}`}${m.who === null ? "" : ` \xB7 ${m.who}`}`);
  } else {
    const happened = m.occurredOn === null ? null : `${happenedWord(m.status)} ${shortDateWithWeekday(m.occurredOn, today)}${partlyInWindow(m.occurredOn, window)}`;
    const dueSaid = m.due === undefined || m.occurredOn !== null && m.due === m.occurredOn && m.overdue !== true ? null : `due ${dueDateWords(m.due, today)}${m.every === undefined ? "" : `, ${m.every}`}${m.overdue === true ? overdueWords(m, today) : m.timeBy === "due" ? " (in the window by this date)" : ""}`;
    const occurred = [happened, dueSaid].filter((s) => s !== null).join(" \xB7 ") || "no event date";
    out.push(`   ${saidWords(m.saidBy, m.status)} \xB7 ${occurred}`);
    if (m.reader !== undefined)
      out.push(`   ${m.reader}`);
    const where = m.where === null ? "" : ` in ${m.where}`;
    const who = m.who === null ? "" : ` \xB7 ${m.who}`;
    const updated = m.updated === undefined || m.updated === m.learned ? "" : ` \xB7 updated ${shortDate(m.updated, today)}`;
    const standing = m.current ? "CURRENT" : m.nowErased === true ? "earlier \u2014 its replacement was erased" : m.nowFaded === true ? `earlier \u2014 its replacement ${m.now ?? "?"} has faded` : m.folded === true ? `folded into ${m.now ?? "?"}` : `earlier \u2014 now ${m.now ?? "?"}`;
    const extra = `${m.standing.length === 0 ? "" : ` \xB7 ${m.standing.join(" \xB7 ")}`}${m.holdsUntil === undefined ? "" : ` \xB7 ${holdsWords(m.holdsUntil)}${m.holdsUntilOn === undefined ? "" : ` (${shortDate(m.holdsUntilOn, today)})`}${m.holdsEnded === undefined ? "" : ` (the night read that it may have happened, ${shortDate(m.holdsEnded, today)})`}`}`;
    const by = m.timeBy === "learned" && m.occurredOn === null ? " (in the window by this date)" : "";
    const at = time === undefined ? "" : ` ${time}`;
    out.push(`   learned ${m.learned === null ? "date unknown" : `${shortDate(m.learned, today)}${at}`}${by}${where}${who}${updated} \xB7 ${standing}${extra}`);
  }
  for (const e of m.earlier) {
    const dates = [...e.happened === undefined ? [] : [`${e.happened.word} ${shortDateWithWeekday(e.happened.on, today)}`], ...e.learned === null ? [] : [`learned ${shortDate(e.learned, today)}`]];
    const learned = dates.length === 0 ? "" : ` (${dates.join(", ")})`;
    const changed = e.changed === null ? "" : `, ${e.folded === true ? "folded in" : "changed"} ${shortDate(e.changed, today)}`;
    out.push(`   ${e.folded === true ? "part" : "earlier"}: "${e.text}"${learned}${changed}${e.id === undefined ? "" : ` \xB7 ${e.id}`}`);
  }
  if (m.earlierMore > 0)
    out.push(`   +${String(m.earlierMore)} more earlier`);
  if ((m.partsMore ?? 0) > 0)
    out.push(`   +${String(m.partsMore)} more ${m.partsMore === 1 ? "part" : "parts"}`);
  const named = m.correctedShown ?? [];
  for (const e of named) {
    const learned = e.learned === null ? "" : ` (learned ${shortDate(e.learned, today)})`;
    const on = e.corrected === null ? "" : `, corrected ${shortDate(e.corrected, today)}`;
    out.push(`   corrected (was wrong): "${e.text}"${learned}${on} \xB7 ${e.id}`);
  }
  const unnamed = m.corrected - named.length;
  if (unnamed > 0) {
    out.push(named.length === 0 ? `   ${String(unnamed)} corrected version${unnamed === 1 ? "" : "s"} hidden` : `   +${String(unnamed)} more corrected (was wrong)`);
  }
  if (!m.journal && m.whole && m.block === undefined && sameWords(m.line, m.body))
    return out;
  out.push(wordsLine(m, excerptChars, fill));
  return out;
}
function wordsLine(m, excerptChars, fill) {
  const { words, cut, mid, asked } = shownAt(m, excerptChars, fill);
  const block = m.block !== undefined && words !== m.full && (!m.whole || words !== m.body) ? ` (${m.block}; read whole by id)` : "";
  const left = cut > 0 && excerptChars > 0 ? ` ${leftOut(cut, mid)}` : "";
  const on = block.length > 0 && cut > 0 && !words.endsWith("\u2026") ? "\u2026" : "";
  return `   ${words}${on}${block}${left}${asked === undefined ? "" : ` ${asked}`}`;
}
function shownAt(m, excerptChars, fill) {
  const from = (excerptChars <= RECALL_EXCERPT_CHARS ? m.short : m.middle?.[excerptChars]) ?? m;
  const at = excerptChars >= RECALL_EXCERPT_CHARS ? { text: from.body, ...from.mid === true ? { mid: true } : {} } : refocus(from.body, from.focus, excerptChars, from.mid === true, from.match);
  if (at.text.length === m.wordChars && at.mid !== true)
    return { words: at.text, cut: 0, mid: false };
  const marks = (from.focus === undefined ? 0 : 3) + (at.text.endsWith("\u2026") ? 1 : 0);
  const asked = excerptChars < 20 ? null : (excerptChars < RECALL_EXCERPT_CHARS ? requestLeftOut(at.text, from.body, (at.focus ?? at.match)?.start) : null) ?? (from.asked === undefined || at.text.includes(from.asked) ? null : from.asked);
  const cut = Math.max(1, m.wordChars - at.text.length + marks - (asked === null ? 0 : asked.length));
  if (fill && excerptChars > 0 && m.full !== undefined && cut < FACTS_FILL_CHARS)
    return { words: m.full, cut: 0, mid: false };
  return { words: at.text, cut, mid: at.mid === true, ...asked === null ? {} : { asked } };
}
var NONE_WHOLE = new Set;
function wholeInRoom(items, excerptChars, fill, room) {
  const out = new Set;
  if (excerptChars === 0 || excerptChars === FACTS_WHOLE_CHARS && fill)
    return out;
  let left = room;
  for (const m of items) {
    if (m.edge === true || shownAt(m, FACTS_WHOLE_CHARS, true).cut > 0 || shownAt(m, excerptChars, fill).cut === 0)
      continue;
    const more = wordsLine(m, FACTS_WHOLE_CHARS, true).length - wordsLine(m, excerptChars, fill).length;
    if (more > left)
      continue;
    left -= more;
    out.add(m);
  }
  return out;
}
var LIST_ITEM = /^[ \t]*(?:[-*+\u2022]|\d{1,4}[.)])[ \t]+\S/;
var TABLE_ROW = /^[ \t]*\|.*\|[ \t]*$/;
var TABLE_RULE = /^[ \t]*\|[ \t:|-]+\|[ \t]*$/;
var LIST_MIN_ITEMS = 5;
var TABLE_MIN_ROWS = 3;
function blockOf(text) {
  let items = 0;
  let rows = 0;
  for (const line of text.split(`
`)) {
    if (TABLE_ROW.test(line)) {
      if (!TABLE_RULE.test(line))
        rows += 1;
    } else if (LIST_ITEM.test(line))
      items += 1;
  }
  const data = Math.max(0, rows - 1);
  if (data >= TABLE_MIN_ROWS && data >= items)
    return `a table, ${String(data)} rows`;
  if (items >= LIST_MIN_ITEMS)
    return `a list, ${String(items)} items`;
  return null;
}
function sameDayTimes(memories) {
  const groups = new Map;
  for (const m of memories) {
    if (m.journal || m.learnedAt === undefined || m.learned === null)
      continue;
    let day = m.learned;
    if (m.occurredOn !== null) {
      const c = parseCalendarDate(m.occurredOn);
      if (c === null || c.precision !== "day")
        continue;
      day = c.first;
    }
    const key = `${day}|${m.learned}`;
    const g = groups.get(key);
    if (g === undefined)
      groups.set(key, [m]);
    else
      g.push(m);
  }
  const out = new Map;
  for (const g of groups.values()) {
    if (g.length < 2 || new Set(g.map((m) => m.learnedAt)).size < 2)
      continue;
    for (const m of g)
      if (m.learnedAt !== undefined)
        out.set(m.id, m.learnedAt);
  }
  return out;
}
function renderFacts(r) {
  return renderFactsShown(r).text;
}
function renderFactsShown(r) {
  const steps = [
    [FACTS_WHOLE_CHARS, true, true, true, true],
    [FACTS_WHOLE_CHARS, true, true, true, false],
    ...FACTS_MIDDLE_CHARS.map((n) => [n, true, true, true, false]),
    [RECALL_EXCERPT_CHARS, true, true, true, false],
    [RECALL_EXCERPT_CHARS, true, false, true, false],
    [RECALL_EXCERPT_CHARS, true, false, false, false],
    [RECALL_EXCERPT_CHARS, false, false, false, false],
    [150, false, false, false, false],
    [60, false, false, false, false],
    [0, false, false, false, false]
  ];
  const items = r.fromBefore?.items ?? [];
  const edges = items.some((m) => m.edge === true);
  for (const [excerpt, withTail, withAlso, withBefore, withEdge] of steps) {
    if (!withEdge && !edges && excerpt === FACTS_WHOLE_CHARS)
      continue;
    const filled = renderAt(r, r.today, excerpt, true, withTail, withAlso, withBefore, withEdge);
    const fill = filled.length <= RECALL_RESULT_CHARS;
    const text = fill ? filled : renderAt(r, r.today, excerpt, false, withTail, withAlso, withBefore, withEdge);
    if (text.length <= RECALL_RESULT_CHARS || excerpt === 0) {
      const shown = withBefore ? items.filter((m) => withEdge || m.edge !== true) : [];
      const page = text.length <= RECALL_RESULT_CHARS ? text : cutExcerpt(text, RECALL_RESULT_CHARS);
      let whole = wholeInRoom([...r.memories, ...shown], excerpt, fill, RECALL_RESULT_CHARS - page.length);
      let plain2 = whole.size === 0 ? page : renderAt(r, r.today, excerpt, fill, withTail, withAlso, withBefore, withEdge, whole);
      if (plain2.length > RECALL_RESULT_CHARS)
        [whole, plain2] = [NONE_WHOLE, page];
      const parts = excerpt === 0 ? new Map : partLines([...r.memories, ...shown], r.today, page.length);
      return {
        text: parts.size === 0 ? plain2 : renderAt(r, r.today, excerpt, fill, withTail, withAlso, withBefore, withEdge, whole, parts),
        plain: plain2,
        fromBeforeShown: shown.length > 0,
        fromBeforeIds: shown.map((m) => m.id)
      };
    }
  }
  return { text: "", plain: "", fromBeforeShown: false, fromBeforeIds: [] };
}
function partLines(items, today, page) {
  const out = new Map;
  const most = Math.floor(page * FACTS_PARTS_SHARE);
  let used = 0;
  for (const m of items) {
    const p = m.part;
    if (p === undefined)
      continue;
    const said = (x) => {
      const all = partSaid(x, today);
      return all === "" ? "" : ` (${all})`;
    };
    const later = p.later === undefined ? "" : `; later: "${p.later.words}"${partTail(p.later)}${said(p.later)}${p.later.more === 0 ? "" : `; +${p.later.more} newer`}`;
    const line = `   earlier part of this${said(p)}: ${p.title === undefined ? "" : `${p.title}: `}"${p.words}"${partTail(p)}${later}`;
    if (used > 0 && used + line.length + 1 > most)
      continue;
    used += line.length + 1;
    out.set(m.id, line);
  }
  return out;
}
function partSaid(p, today) {
  return [
    ...p.saidBy === null ? [] : [SAID[p.saidBy] ?? p.saidBy],
    ...p.status === null ? [] : [p.status],
    ...p.occurredOn === null || p.occurredOn.length === 0 ? [] : [`${happenedWord(p.status)} ${shortDateWithWeekday(p.occurredOn, today)}`],
    ...p.learned === null ? [] : [`learned ${shortDate(p.learned, today)}`],
    ...p.reader === undefined ? [] : [p.reader]
  ].join(" \xB7 ");
}
function saidWords(saidBy, status) {
  return `${saidBy === null ? "speaker unknown" : SAID[saidBy] ?? saidBy} \xB7 ${status ?? "status unknown"}`;
}
function happenedWord(status) {
  return status === "planned" || status === "proposed" || status === "asked" ? "for" : "happened";
}
function tailLines(r, today) {
  if (r.tail.length === 0)
    return [];
  const first = (r.page - 1) * FACTS_PAGE_SIZE + r.memories.length;
  const out = [`next ${String(r.tail.length)}, titles only (open any by id):`];
  r.tail.forEach((t, i) => {
    const date = t.date === null ? "" : ` \xB7 ${t.due === true ? `due ${dueDateWords(t.date, today, false)}` : shortDate(t.date, today)}${t.overdue === true ? ", overdue" : ""}`;
    const earlier = t.now === undefined ? "" : t.nowErased === true ? `${EARLIER_ERASED}: ` : `${earlierMark(t.now, t.folded === true, t.nowFaded === true)}: `;
    out.push(`${String(first + i + 1)}. ${t.journal ? "[journal] " : ""}${earlier}${t.line} \xB7 ${t.id}${date}${t.faded ? " \xB7 faded" : ""}`);
  });
  return out;
}
function alsoDueLines(r, today) {
  const a = r.alsoDue;
  if (a === undefined || a.items.length === 0)
    return [];
  const total = a.items.length + a.more;
  const out = [`also due in this window (${String(total)}), not matches (open any by id):`];
  for (const i of a.items) {
    const month = readableMonth(i.due, today);
    const when = month === null ? dueDateWords(i.due, today) : `in ${month}`;
    out.push(`- ${i.line} \xB7 due ${when}${i.every === undefined ? "" : `, ${i.every}`} \xB7 ${i.id}`);
  }
  if (a.more > 0)
    out.push(`+${String(a.more)} more`);
  return out;
}
function beforeLines(r, today, excerpt, fill, withEdge = true, whole = NONE_WHOLE, parts) {
  const b = (r.fromBefore?.items ?? []).filter((m) => withEdge || m.edge !== true);
  if (b.length === 0)
    return [];
  const of = Math.max(b.length, r.fromBefore?.of ?? 0);
  const early = r.fromBefore?.early;
  const out = [
    early !== undefined ? `nothing is dated that early (the first dated is ${shortDate(early, today)}); the best ${String(b.length)} of ${String(of)} outside the window:` : r.fromBefore?.after === true ? `nothing from the time asked; from after it instead (the best ${String(b.length)} of ${String(of)}; not in the time asked):` : r.fromBefore?.undated === true ? `planned, with no date given (the newest ${String(b.length)} of ${String(of)}):` : r.fromBefore?.ahead === true ? `told before it, not dated in the time asked (the best ${String(b.length)} of ${String(of)}):` : `outside the window, from before it (the best ${String(b.length)} of ${String(of)}; not in the time asked):`
  ];
  for (const m of b) {
    out.push(...itemLines(m, "-", today, whole.has(m) ? FACTS_WHOLE_CHARS : m.edge === true ? Math.min(excerpt, RECALL_EXCERPT_CHARS) : excerpt, fill || whole.has(m), undefined, null));
    const part = parts?.get(m.id);
    if (part !== undefined)
      out.push(part);
  }
  return out;
}
function renderAt(r, today, excerpt, fill, withTail = true, withAlso = true, withBefore = true, withEdge = true, whole = NONE_WHOLE, parts) {
  const lines = [];
  const first = (r.page - 1) * FACTS_PAGE_SIZE;
  const shown = r.memories.length;
  const after = Math.max(0, r.matched - first - shown);
  const head = [`${String(r.matched)} match`];
  if (r.page > 1)
    head.push(`page ${String(r.page)}`);
  if (shown > 0)
    head.push(r.page > 1 ? `showing ${String(first + 1)}\u2013${String(first + shown)}` : `showing ${String(shown)}`);
  if (r.page < r.pages)
    head.push(`${after > 0 ? `${String(after)} more` : "more"} \u2192 page ${String(r.page + 1)}`);
  if (r.faded > 0)
    head.push(r.faded === r.matched ? r.matched === 1 ? "faded" : "all faded" : `${String(r.faded)} of them faded`);
  lines.push(head.join(" \xB7 "));
  if (r.time !== null) {
    const t = r.time;
    const span = (w) => w === null ? "" : w.from === OPEN_START ? `through ${shortDate(w.to, today)}` : w.to === OPEN_END ? `${shortDate(w.from, today)} onward` : w.from === w.to ? shortDate(w.from, today) : `${shortDate(w.from, today)}..${shortDate(w.to, today)}`;
    const out = t.outside > 0 ? ` \xB7 ${String(t.outside)} more match outside it${t.outside > FACTS_FROM_BEFORE_OPEN_SIZE ? "; ask again without the time to see them" : ""}` : "";
    if (t.thin !== undefined) {
      const clockSpan = t.thin.clock === undefined ? "" : `, ${t.thin.clock.from.slice(11)}\u2013${t.thin.clock.to.slice(11)}`;
      const where = t.anchor !== undefined && t.anchor.kind === "event" && t.anchor.date !== null ? `${t.anchor.phrase} \u2192 ${shortDate(t.anchor.date, today)}${t.anchor.id === undefined ? "" : ` (${t.anchor.id})`}, window ${span(t.said)}` : `${t.cue} \u2192 ${span(t.said)}${clockSpan}`;
      const inside = t.thin.inside === 0 ? "nothing matched inside it" : `only ${String(t.thin.inside)} match${t.thin.inside === 1 ? "" : "es"} inside it`;
      lines.push(`time: ${where} \u2014 ${inside} and ${String(t.thin.outside)} outside, so nothing was filtered by date${t.thin.inside > 0 ? "; inside it first" : ""}`);
    } else if (t.anchor !== undefined && t.anchor.date === null) {
      lines.push(t.anchor.kind === "event" ? `time: ${t.cue} \u2014 no memory names "${t.anchor.phrase}", so nothing was filtered by time` : `time: ${t.cue} \u2014 no earlier session found, so nothing was filtered by time`);
    } else if (t.anchor !== undefined) {
      const what = t.anchor.kind === "event" ? `${t.anchor.phrase} \u2192 ${shortDate(t.anchor.date, today)}${t.anchor.id === undefined ? "" : ` (${t.anchor.id})`}` : `${t.cue} \u2192 ${shortDate(t.anchor.date, today)}${t.anchor.session === undefined ? "" : ` (session ${t.anchor.session.slice(0, 8)}, its rows first)`}${t.window === null ? ", nothing filtered by date" : ""}`;
      const stretch = t.anchor.kind === "event" ? `, window ${span(t.window)}` : "";
      lines.push(`time: ${what}${stretch}${out}`);
    } else if (t.soft === true) {
      lines.push(`time: ${t.cue} \u2192 ${span(t.said)} first, nothing filtered by date`);
    } else {
      const stretch = t.stretch > 0 ? `, stretched ${String(t.stretch)} day${t.stretch === 1 ? "" : "s"} each side` : "";
      lines.push(`time: ${t.cue} \u2192 ${span(t.said)}${stretch}${out}`);
    }
    if (t.olderOpen !== undefined) {
      const { of, ids } = t.olderOpen;
      lines.push(`older: ${String(of)} reminder${of === 1 ? "" : "s"} more than a week late ${of === 1 ? "is" : "are"} still open; to read ${of === 1 ? "it" : of > ids.length ? `the newest ${String(ids.length)}` : "them"}, recall with ids: ${ids.join(", ")}`);
    }
  }
  if (r.subjects.length > 0)
    lines.push(`about: ${r.subjects.map((s) => s.name).join(", ")}`);
  const channel = channelWords(r.semantic);
  if (channel !== null)
    lines.push(channel);
  const notAll = [];
  if (r.meaningCapped)
    notAll.push(`meaning search hit its cap (${String(FACTS_MEANING_CAP)})`);
  if (r.weak > 0)
    notAll.push(`${String(r.weak)} weak match${r.weak === 1 ? "" : "es"} not shown`);
  if (notAll.length > 0)
    lines.push(`may not be everything: ${notAll.join(" \xB7 ")}`);
  if (r.duplicates > 0) {
    lines.push(`${String(r.duplicates)} near-duplicate${r.duplicates === 1 ? "" : "s"} of a result shown left out`);
  }
  const event = r.time?.beforeEvent;
  const aboutEvent = event === undefined ? [] : ["", `This lists what is due before ${shortDateWithWeekday(addDays(r.time?.said?.to ?? today, 1), today)}. For "${event}" itself, ask about it by name.`];
  const also = withAlso ? alsoDueLines(r, today) : [];
  const earlier = withBefore ? beforeLines(r, today, excerpt, fill, withEdge, whole, parts) : [];
  if (r.matched === 0 && earlier.length === 0) {
    lines.push("");
    lines.push(also.length > 0 ? "Nothing in the time asked matched the words, but something is due then." : r.time?.dueBy === true ? "Nothing with a date is due or planned by then, and nothing from the last week is overdue." : "Nothing matched. Try the words the memory itself would use, a person or project it names, or a wider time.");
    if (also.length > 0)
      lines.push("", ...also);
    return [...lines, ...aboutEvent].join(`
`);
  }
  if (r.matched === 0)
    lines.push("", "Nothing matched inside the time asked.");
  const shownBefore = earlier.length > 0 ? (r.fromBefore?.items ?? []).filter((m) => withEdge || m.edge !== true) : [];
  const times = sameDayTimes(r.memories);
  const asked = r.time?.soft === true || r.time?.thin !== undefined ? null : r.time?.said ?? r.time?.window ?? null;
  const thin = r.time?.thin;
  const insideIds = new Set(thin?.ids ?? []);
  let marked = false;
  r.memories.forEach((m, i) => {
    if (thin !== undefined && !marked && !insideIds.has(m.id)) {
      marked = true;
      lines.push("", `${insideIds.size === 0 ? "nothing" : "nothing more"} inside the time asked; outside it, ranked by match:`);
    }
    lines.push("");
    lines.push(...itemLines(m, first + i + 1, today, whole.has(m) ? FACTS_WHOLE_CHARS : excerpt, fill || whole.has(m), times.get(m.id), asked));
    const part = parts?.get(m.id);
    if (part !== undefined)
      lines.push(part);
  });
  if (earlier.length > 0)
    lines.push("", ...earlier);
  const tail = withTail ? tailLines(r, today) : [];
  if (tail.length > 0) {
    lines.push("");
    lines.push(...tail);
  }
  if (also.length > 0)
    lines.push("", ...also);
  lines.push("");
  const foot = [];
  const cut = (m) => m.chapter !== undefined || !whole.has(m) && shownAt(m, excerpt, fill).cut > 0;
  const cutBefore = (m) => m.chapter !== undefined || !whole.has(m) && shownAt(m, m.edge === true ? Math.min(excerpt, RECALL_EXCERPT_CHARS) : excerpt, fill).cut > 0;
  if (r.memories.some(cut) || tail.length > 0 || shownBefore.some(cutBefore))
    foot.push(`read any whole with ids: [...] (up to ${String(RECALL_MAX_IDS)})`);
  if (r.page < r.pages)
    foot.push(`page: ${String(r.page + 1)} for the next`);
  if (foot.length > 0)
    lines.push(`${foot.join(" \xB7 ")}.`);
  if (r.memories.some((m) => m.journal) || tail.length > 0 && r.tail.some((t) => t.journal) || shownBefore.some((m) => m.journal))
    lines.push(FACTS_JOURNAL_GLOSS);
  return [lines.join(`
`).trimEnd(), ...aboutEvent].join(`
`);
}
function holdsWords(phrase) {
  return /^(?:until|till|through|by)\b/iu.test(phrase.trim()) ? `holds ${phrase.trim()}` : `holds until ${phrase.trim()}`;
}

export { FACTS_PAGE_SIZE, FACTS_MEANING_CAP, FACTS_TAIL_SIZE, factsRecall, renderFacts, renderFactsShown };
