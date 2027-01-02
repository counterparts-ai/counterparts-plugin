// @bun
import {
  newerStoreRemedy,
  newerStoreWords,
  reloadStep
} from "./chunk-85a9ca6e.js";
import {
  PRONOUN_RULE
} from "./chunk-ba607c3a.js";
import {
  CLAUDE_AI_HOST,
  CLAUDE_AI_SCOPE,
  DEFAULT_HOST,
  DESKTOP_HOST,
  DESKTOP_SCOPE,
  LOCAL_APP_HOST,
  wordingFor
} from "./chunk-92f1ae95.js";
import {
  DREAM_TUNABLES
} from "./chunk-ef0f0ec8.js";
import {
  cardFactHidden
} from "./chunk-c6ee7cae.js";
import {
  NO_PAGE_VERSION,
  pageRoomNote,
  parseChapterAddress,
  resolveChapter
} from "./chunk-752a0cfc.js";
import {
  DATED_ASK_CLAUSE
} from "./chunk-dd282404.js";
import {
  datesWas,
  sessionsHere
} from "./chunk-1dce11a4.js";
import {
  isSelfPage
} from "./chunk-db8e1fe7.js";
import {
  shownBody
} from "./chunk-5ec37d9b.js";
import {
  clipWire,
  wireChars
} from "./chunk-3400e54b.js";
import {
  HANDOFF_META_SCOPE,
  REQUEST_CHARS,
  closeAt,
  handoffAuthorship,
  handoffTitle,
  headOf,
  isHandoffDoc,
  limitsSharing,
  openAt,
  overOf,
  requestsIn,
  sentenceEnds,
  sessionWords,
  standingOf
} from "./chunk-4497e4d3.js";
import {
  STOPWORDS
} from "./chunk-797d98c2.js";
import {
  LEVEL_ASK_CLAUSE,
  UNBOUND_SESSION,
  stemTerm
} from "./chunk-f6b7d8de.js";
import {
  RECURRING_META,
  addDays,
  belowReach,
  earlierHandoffOf,
  localStamp,
  rowTombstoned,
  strength
} from "./chunk-04a2ee62.js";

// src/core/dream/recalled.ts
var DREAM_RECALLED_EVENT = "dream.recalled";
function noteDreamRecalled(store, observer, dreamId, how) {
  if (observer)
    return false;
  try {
    const day = store.livedDay();
    const seq = store.appendEvent({
      name: DREAM_RECALLED_EVENT,
      day,
      ref: dreamId,
      dedupKey: `${DREAM_RECALLED_EVENT}:${dreamId}:${String(day)}`,
      payload: { how }
    });
    return seq > 0;
  } catch {
    return false;
  }
}
function dreamReach(store, dream, today = store.livedDay()) {
  const t = DREAM_TUNABLES;
  try {
    const days = new Set;
    for (const e of store.eventLog({ name: DREAM_RECALLED_EVENT, ref: dream.id }))
      if (e.day > dream.day)
        days.add(e.day);
    for (const r of store.reflections({ dreamId: dream.id, limit: 5 })) {
      if (r.share_state === "told" && r.day >= dream.day)
        days.add(Math.max(r.day, dream.day + 1));
    }
    const lastTouchDay = Math.max(dream.day, ...days);
    const touches = days.size;
    const reachDays = Math.min(t.DREAM_RECALL_REACH_MAX_DAYS, t.DREAM_RECALL_REACH_DAYS * t.DREAM_RECALL_REACH_GROWTH ** touches);
    const since = Math.max(0, today - lastTouchDay);
    return { lastTouchDay, touches, reachDays, since, inReach: since <= reachDays };
  } catch {
    return { lastTouchDay: dream.day, touches: 0, reachDays: 0, since: Number.POSITIVE_INFINITY, inReach: false };
  }
}

// src/adapters/mcp/nights.ts
var NIGHT_IDS_PER_KIND = 12;
var NIGHT_GIST_CHARS = 280;
var NIGHT_JOURNAL_CHARS = 1200;
var NIGHT_ENTRY_CHARS = 3000;
var NIGHT_WHOLE_WIRE_CHARS = 32000;
var NIGHTS_GLOSS = "A night is a dream (drm_) or a reflection (rfl_) the nightly run made: a read-only summary, not a memory. Reading it changes no memory and credits nothing (a dream read whole is noted, so it stays in reach); the memory ids it names open by id as usual. Undoing a dream is the owner's, in the console.";
function nightKindOf(handle) {
  const h = handle.trim();
  if (/^drm_[0-9a-f]+$/.test(h))
    return "dream";
  if (/^rfl_[0-9a-f]+$/.test(h))
    return "reflection";
  return null;
}
function ids(json) {
  try {
    const v = JSON.parse(json);
    return Array.isArray(v) ? v.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}
function detailOf(json) {
  try {
    const v = JSON.parse(json);
    return v !== null && typeof v === "object" && !Array.isArray(v) ? v : {};
  } catch {
    return {};
  }
}
function stringList(v) {
  return Array.isArray(v) ? v.filter((x) => typeof x === "string") : [];
}
function capped(list, max = NIGHT_IDS_PER_KIND) {
  const unique = [...new Set(list)];
  return { ids: unique.slice(0, max), more: Math.max(0, unique.length - max) };
}
function cut(text, max) {
  if (max === Number.POSITIVE_INFINITY) {
    return wireChars(text) <= NIGHT_WHOLE_WIRE_CHARS ? { text } : { text: clipWire(text, NIGHT_WHOLE_WIRE_CHARS), chars: text.length };
  }
  return text.length <= max ? { text } : { text: `${text.slice(0, max - 1)}\u2026`, chars: text.length };
}
function changeIds(c) {
  const out = [];
  if (c.ref !== null)
    out.push(c.ref);
  if (c.ref2 !== null)
    out.push(c.ref2);
  if (c.action === "merge")
    out.push(...stringList(detailOf(c.detail)["from"]));
  return out;
}
function kindOf(c) {
  return c.action === "gist" && detailOf(c.detail)["fold"] === true ? "fold" : c.action;
}
function dreamSummary(counterpart, dream, changes, journalMax = NIGHT_JOURNAL_CHARS) {
  const store = counterpart.store;
  const standing = changes.filter((c) => c.undone !== 1);
  const byKind = new Map;
  for (const c of standing) {
    const k = kindOf(c);
    byKind.set(k, [...byKind.get(k) ?? [], ...changeIds(c)]);
  }
  const touched = {};
  for (const [k, list] of byKind)
    touched[k] = capped(list);
  const gists = [];
  let gistsMore = 0;
  for (const c of standing) {
    if (c.action !== "gist" && c.action !== "fold" || c.ref === null)
      continue;
    if (gists.length >= NIGHT_IDS_PER_KIND) {
      gistsMore += 1;
      continue;
    }
    const row = store.row(c.ref);
    if (row === undefined || rowTombstoned(row))
      continue;
    const body = row.body.trim();
    gists.push(body.length <= NIGHT_GIST_CHARS ? { id: c.ref, text: body } : { id: c.ref, chars: body.length });
  }
  const undone = changes.length - standing.length;
  const journal = dream.journal === null || dream.journal.trim().length === 0 ? null : cut(dream.journal.trim(), journalMax);
  return {
    kind: "dream",
    label: DREAM_LABEL,
    dreamed: dreamedLine(dream),
    id: dream.id,
    date: dream.date,
    day: dream.day,
    state: dream.state,
    title: dream.title,
    ...journal === null ? {} : { journal: journal.text, ...journal.chars === undefined ? {} : { journalChars: journal.chars } },
    counts: counterpart.dreams.counts(dream.id),
    ...undone > 0 ? { undone } : {},
    touched,
    gists,
    ...gistsMore > 0 ? { gistsMore } : {},
    reflections: store.reflections({ dreamId: dream.id, limit: 5 }).map((r) => r.id)
  };
}
function reflectionSummary(store, r, entryMax = NIGHT_ENTRY_CHARS) {
  const d = detailOf(r.detail);
  const list = stringList;
  const title = typeof d["title"] === "string" && d["title"].length > 0 ? d["title"] : null;
  const entry = r.entry === null ? null : cut(r.entry, entryMax);
  return {
    kind: "reflection",
    id: r.id,
    date: r.date,
    day: r.day,
    state: r.state,
    title,
    dream: r.dream_id,
    entry: entry === null ? null : entry.text,
    ...entry?.chars === undefined ? {} : { entryChars: entry.chars },
    entryId: r.entry_id,
    share: r.share,
    ...typeof d["line"] === "string" && d["line"].length > 0 ? { line: d["line"] } : {},
    shareState: r.share_state,
    told: r.share_state === "told",
    cites: capped(ids(r.cites)),
    closes: { proposed: list(d["closeProposed"]), closed: list(d["closed"]) },
    pageVersion: r.page_version
  };
}
function readNight(counterpart, id, opts = {}) {
  const kind = nightKindOf(id);
  const store = counterpart.store;
  const whole = opts.whole === true;
  try {
    if (kind === "dream") {
      const shown = counterpart.dreams.show(id.trim());
      if (shown === null)
        return { ok: false, reason: "handle-unknown" };
      return { ok: true, night: dreamSummary(counterpart, shown.dream, shown.changes, whole ? Number.POSITIVE_INFINITY : NIGHT_JOURNAL_CHARS) };
    }
    if (kind === "reflection") {
      const r = counterpart.reflections.show(id.trim());
      if (r === null)
        return { ok: false, reason: "handle-unknown" };
      return { ok: true, night: reflectionSummary(store, r, whole ? Number.POSITIVE_INFINITY : NIGHT_ENTRY_CHARS) };
    }
  } catch {}
  return { ok: false, reason: "handle-unknown" };
}
var LAST_NIGHT_HANDLES = ["last dream", "last night"];
function isLastNightHandle(handle) {
  return typeof handle === "string" && LAST_NIGHT_HANDLES.includes(handle.trim().toLowerCase());
}
var LAST_NIGHT_WIRE_CHARS = 36000;
function readLastNight(counterpart, room = LAST_NIGHT_WIRE_CHARS, readable) {
  const store = counterpart.store;
  try {
    const recent = readableDreams(store, readable, 20);
    const dream = recent.find((d2) => d2.journal !== null && d2.journal.trim().length > 0 && d2.state !== "undone") ?? recent[0];
    const dreamRead = dream === undefined ? null : readNight(counterpart, dream.id, { whole: true });
    const after = dream === undefined ? readableReflection(store, readable) : store.reflections({ dreamId: dream.id, limit: 1 })[0];
    const reflectionRead = after === undefined ? null : readNight(counterpart, after.id, { whole: true });
    const d = dreamRead?.ok === true && dreamRead.night.kind === "dream" ? dreamRead.night : null;
    const r = reflectionRead?.ok === true && reflectionRead.night.kind === "reflection" ? reflectionRead.night : null;
    const fits = (x) => wireChars(JSON.stringify({ dream: d, reflection: x })) <= room;
    if (r === null || after === undefined || fits(r))
      return { dream: d, reflection: r };
    const summary = reflectionSummary(store, after);
    if (fits(summary))
      return { dream: d, reflection: summary, reflectionCut: "summary" };
    const pointer = { kind: "reflection", id: r.id, date: r.date, title: r.title, ...r.line === undefined ? {} : { line: r.line }, shareState: r.shareState, told: r.told };
    return { dream: d, reflection: pointer, reflectionCut: "pointer" };
  } catch {
    return { dream: null, reflection: null };
  }
}
var QUESTION_NIGHTS_MAX = 2;
var QUESTION_NIGHTS_LOOKBACK = 30;
function asksAboutDreams(question) {
  return /\b(dream|dreams|dreamed|dreamt|dreaming)\b/i.test(question);
}
function asksWhenDreamed(question) {
  return asksAboutDreams(question) && /\b(last|latest|lately|recent|recently|newest|when|today|tonight|yesterday|anymore)\b/i.test(question);
}
var ASKING_ABOUT_A_DREAM = new Set([
  "dream",
  "dreams",
  "dreamed",
  "dreamt",
  "dreaming",
  "last",
  "latest",
  "lately",
  "recent",
  "recently",
  "newest",
  "night",
  "tonight",
  "today",
  "yesterday",
  "week",
  "ago",
  "anymore",
  "ever",
  "tell",
  "haven't",
  "havent",
  "didn't",
  "didnt",
  "hasn't",
  "hasnt",
  "share",
  "remember"
]);
function dreamlessQuestion(question) {
  const kept = question.toLowerCase().split(/[^a-z']+/).map((w) => w.replace(/^'+|'+$/g, "")).filter((w) => w.length >= 3 && !STOPWORDS.has(w) && !ASKING_ABOUT_A_DREAM.has(w));
  return kept.join(" ");
}
function readableBy(readable, scope) {
  if (readable === undefined)
    return true;
  try {
    return readable(scope);
  } catch {
    return false;
  }
}
function journaled(d) {
  return d.journal !== null && d.journal.trim().length > 0;
}
function readableDreams(store, readable, n) {
  if (readable === undefined)
    return store.dreams({ limit: n });
  for (let limit = n;; limit *= 4) {
    const rows = store.dreams({ limit });
    const kept = rows.filter((d) => readableBy(readable, d.scope));
    if (kept.length >= n || rows.length < limit)
      return kept.slice(0, n);
  }
}
function newestFinished(store, readable, want) {
  for (let limit = 20;; limit *= 4) {
    const rows = store.dreams({ limit });
    const found = rows.find((d) => (d.state === "journaled" || d.state === "undone" && (d.finished_at !== null || store.dreamChanges(d.id).length > 0)) && readableBy(readable, d.scope) && want(d));
    if (found !== undefined || rows.length < limit)
      return found;
  }
}
function nightToUndo(store, readable, running) {
  const newest = newestFinished(store, readable, (d) => d.id !== running);
  const standing = newest?.state === "journaled" ? newest : newestFinished(store, readable, (d) => d.id !== running && d.state === "journaled");
  const halfDone = store.dreams({ limit: 20 }).find((d) => d.state === "begun" && d.id !== running && (newest === undefined || d.started_at > newest.started_at) && readableBy(readable, d.scope) && store.dreamChanges(d.id).some((c) => c.undone === 0));
  return { ...newest === undefined ? {} : { newest }, ...standing === undefined ? {} : { standing }, ...halfDone === undefined ? {} : { halfDone } };
}
function nightRunning(counterpart) {
  const { store, dreams } = counterpart;
  const quiet = store.now() - DREAM_TUNABLES.ABANDONED_AFTER_MS;
  const newest = store.dreams({ limit: 1 })[0];
  if (dreams.busyAnywhere())
    return { dream: store.dreams({ limit: 5 }).find((d) => d.state === "begun")?.id ?? null };
  const reflecting = store.reflections({ limit: 5 }).find((r) => r.state === "begun" && r.dream_id !== null && r.started_at >= quiet);
  if (reflecting !== undefined)
    return { dream: reflecting.dream_id };
  const run = dreams.nightRunUnderWay() ? dreams.nightRun() : null;
  if (run !== null)
    return { dream: newest !== undefined && newest.started_at >= run.startedAt ? newest.id : null };
  const launched = [store.today(), addDays(store.today(), -1)].map((d) => store.dreamAsk(d)).some((a) => a?.state === "launched" && a.at >= quiet && !(newest !== undefined && newest.started_at >= a.at));
  return launched ? { dream: null } : null;
}
var REFLECTION_CHANGES = ["feelings", "about", "core", "traits", "selfClosed", "beliefBirths", "beliefFilings", "beliefRetired", "beliefAdopted"];
function staysAfterUndo(counterpart, night) {
  const store = counterpart.store;
  const reflections = store.reflections({ dreamId: night.id }).filter((r) => r.state === "reflected");
  const ids2 = new Set(reflections.map((r) => r.id));
  const details = reflections.map((r) => {
    try {
      return JSON.parse(r.detail);
    } catch {
      return {};
    }
  });
  const settles = ids2.size === 0 ? [] : store.contradictionSettles({ sinceAt: night.started_at }).filter((x) => x.actor === "reflection" && x.actor_id !== null && ids2.has(x.actor_id) && x.undone === 0);
  const counted = details.some((d) => REFLECTION_CHANGES.some((k) => Number(d["counts"]?.[k] ?? 0) > 0));
  const changed = counted || settles.length > 0;
  const lost = changed && addedToMade(store, night, details, settles.map((x) => x.pair_id));
  const page = reflections.some((r) => r.page_version !== null) || night.date !== null && counterpart.pageWriterRuns({}).some((r) => r.on === night.date && r.outcome === "revised");
  if (ids2.size === 0)
    return page ? "What I wrote on my page that night stays." : "";
  const aside = lost ? ", except what it added to a memory that night had made" : changed ? ", with what it changed" : "";
  return `My reflection stays${aside}${page ? `${aside === "" ? "" : ","} and so does my page` : ""}.`;
}
function addedToMade(store, night, details, pairs) {
  const made = store.dreamChanges(night.id).filter((c) => (c.action === "merge" || c.action === "gist") && c.undone === 1 && c.ref !== null).map((c) => c.ref);
  if (made.length === 0)
    return false;
  const isMade = new Set(made);
  const list = (v) => Array.isArray(v) ? v : [];
  const recorded = new Set(details.flatMap((d) => Object.values(d["recorded"] ?? {}).flatMap(list)));
  if ([...store.feelingsOn(made).values(), ...store.traitsOn(made).values()].flat().some((x) => recorded.has(x.id)))
    return true;
  if (made.some((id) => store.coreEvents({ memoryId: id, sinceAt: night.started_at }).some((e) => e.actor === "reflection")))
    return true;
  if (pairs.map((id) => store.contradiction(id)).some((p) => p !== undefined && (isMade.has(p.a) || isMade.has(p.b))))
    return true;
  return details.some((d) => [...list(d["selfClosed"]).map((x) => x.id), ...list(d["holdsMarked"])].some((id) => typeof id === "string" && isMade.has(id)));
}
function readableReflection(store, readable) {
  if (readable === undefined)
    return store.reflections({ limit: 1 })[0];
  for (let limit = 20;; limit *= 4) {
    const rows = store.reflections({ limit });
    const found = rows.find((r) => readableBy(readable, r.scope));
    if (found !== undefined || rows.length < limit)
      return found;
  }
}
function dreamCandidates(counterpart, naming, readable) {
  const store = counterpart.store;
  try {
    const today = store.livedDay();
    return readableDreams(store, readable, QUESTION_NIGHTS_LOOKBACK).filter((d) => d.state !== "undone" && journaled(d) && (naming || dreamReach(store, d, today).inReach));
  } catch {
    return [];
  }
}
function dreamPassages(d) {
  const out = [];
  const title = d.title?.trim() ?? "";
  if (title.length > 0)
    out.push(title);
  const journal = d.journal?.trim() ?? "";
  const size = DREAM_TUNABLES.DREAM_RECALL_PASSAGE_CHARS;
  for (let i = 0;i < journal.length; i += size) {
    const piece = journal.slice(i, i + size).trim();
    if (piece.length > 0)
      out.push(piece);
  }
  return out;
}
var TOUCHING_WHYS = new Set(["words", "meaning", "asked-when"]);
function nightsForQuestion(counterpart, question, shownIds, words, opts = {}) {
  const store = counterpart.store;
  const t = DREAM_TUNABLES;
  try {
    const recent = readableDreams(store, opts.readable, QUESTION_NIGHTS_LOOKBACK).filter((d) => d.state !== "undone");
    if (recent.length === 0)
      return [];
    const naming = asksAboutDreams(question);
    const reach = opts.candidates ?? dreamCandidates(counterpart, naming, opts.readable);
    const meaning = opts.meaning ?? new Map;
    const order = [];
    const add = (id, why) => {
      if (!order.some((o) => o.id === id))
        order.push({ id, why });
    };
    const newest = recent.find(journaled) ?? recent[0];
    if (naming && newest !== undefined && asksWhenDreamed(question))
      add(newest.id, "asked-when");
    const shown = new Set(shownIds);
    if (shown.size > 0) {
      for (const r of store.reflections({ limit: QUESTION_NIGHTS_LOOKBACK })) {
        if (r.entry_id !== null && shown.has(r.entry_id) && r.dream_id !== null && recent.some((d) => d.id === r.dream_id))
          add(r.dream_id, "reflection-shown");
      }
    }
    if (naming) {
      const asked = words(question);
      for (const w of ["dream", "dreams", "dreamed", "dreamt", "dreaming", "night", "last"])
        for (const v of words(w))
          asked.delete(v);
      const content = [];
      reach.forEach((d, at) => {
        const m = meaning.get(d.id) ?? Number.NEGATIVE_INFINITY;
        if (m >= t.DREAM_RECALL_NAMED_FLOOR) {
          content.push({ id: d.id, why: "meaning", score: m, at });
          return;
        }
        if (asked.size === 0)
          return;
        const have = words(`${d.title ?? ""} ${d.journal ?? ""}`);
        let shared = 0;
        for (const w of asked)
          if (have.has(w))
            shared += 1;
        if (shared >= 1)
          content.push({ id: d.id, why: "words", score: shared / 1000, at });
      });
      content.sort((a, b) => b.score - a.score || a.at - b.at);
      for (const c of content)
        add(c.id, c.why);
      if (newest !== undefined)
        add(newest.id, "names-dreams");
    } else {
      const best = reach.map((d, at) => ({ id: d.id, score: meaning.get(d.id) ?? Number.NEGATIVE_INFINITY, at })).filter((x) => x.score >= t.DREAM_RECALL_MEANING_BAR).sort((a, b) => b.score - a.score || a.at - b.at).slice(0, t.DREAM_RECALL_UNNAMED_MAX);
      for (const b of best)
        add(b.id, "meaning");
    }
    const out = [];
    for (const o of order.slice(0, QUESTION_NIGHTS_MAX)) {
      const read = readNight(counterpart, o.id);
      const m = meaning.get(o.id);
      if (read.ok && read.night.kind === "dream")
        out.push({ night: read.night, why: o.why, score: m === undefined ? null : Math.round(m * 1000) / 1000 });
    }
    return out;
  } catch {
    return [];
  }
}
var DREAM_LABEL = "[dream]";
var DREAM_ANSWER_GLOSS = '[dream] = dreamed, not lived: a journal the nightly run wrote while it dreamed \u2014 not a memory, and not something that happened. Tell it as a dream ("I dreamed \u2026"), never as an event; recall a drm_ id to read it whole.';
var DREAM_ANSWER_EXCERPT_CHARS = 280;
function dreamedLine(night) {
  return `dreamed, not lived: a dream${night.date === null ? "" : ` on ${night.date}`}, told as "I dreamed \u2026", never as something that happened`;
}
function dreamAnswerLines(dreams, excerpt = true) {
  const out = [];
  for (const { night, why } of dreams) {
    const title = night.title?.trim() || "a dream with no title";
    out.push(`${DREAM_LABEL} ${title} \xB7 ${night.id} \xB7 dreamed ${night.date ?? "on an unknown date"} \xB7 ${why}`);
    if (!excerpt)
      continue;
    const text = (night.journal ?? "").replace(/\s+/g, " ").trim();
    if (text.length > 0)
      out.push(`   ${text.length <= DREAM_ANSWER_EXCERPT_CHARS ? text : `${text.slice(0, DREAM_ANSWER_EXCERPT_CHARS - 1)}\u2026`}`);
  }
  return out;
}
function withDreamLines(answer, dreams, asked = true) {
  if (dreams.length === 0)
    return answer;
  const block = dreamAnswerLines(dreams, asked).join(`
`);
  if (!asked)
    return `${answer}

${block}`;
  const cut2 = answer.indexOf(`

`);
  const body = cut2 < 0 ? `${answer}

${block}` : `${answer.slice(0, cut2)}

${block}${answer.slice(cut2)}`;
  return `${body}
${DREAM_ANSWER_GLOSS}`;
}

// src/adapters/mcp/deliberate.ts
import { homedir } from "os";
var RECALL_EXCERPT_CHARS = 300;
var RECALL_BODY_CHARS = 8000;
var RECALL_RESULT_CHARS = 12000;
var RECALL_ID_RESULT_CHARS = 56000;
var RECALL_MAX_IDS = 10;
function boundById(memories, part = 1, pageChars = RECALL_BODY_CHARS, totalChars = RECALL_ID_RESULT_CHARS) {
  const out = [];
  const waiting = [];
  let chars = 0;
  let truncated = false;
  const p = Number.isInteger(part) && part >= 1 ? part : 1;
  let wire = 0;
  for (const m of memories) {
    const parts = Math.max(1, Math.ceil(m.body.length / pageChars));
    const excerpt = p > parts ? "" : m.body.slice((p - 1) * pageChars, p * pageChars);
    const item = {
      id: m.id,
      kind: m.kind,
      title: shownTitle(m.title),
      journal: m.journal,
      excerpt,
      bodyChars: m.body.length,
      truncated: parts > 1,
      part: p,
      parts,
      ...m.standing === undefined ? {} : { standing: m.standing },
      ...m.from === undefined ? {} : { from: m.from },
      ...m.address === undefined ? {} : { address: m.address },
      ...m.moments === undefined ? {} : { moments: [...m.moments] }
    };
    const cost = 2 * wireChars(JSON.stringify(item, null, 2));
    if (waiting.length > 0 || out.length > 0 && wire + cost > totalChars) {
      waiting.push(m.id);
      continue;
    }
    if (parts > 1)
      truncated = true;
    chars += excerpt.length;
    wire += cost;
    out.push(item);
  }
  return { memories: out, truncated, droppedForBudget: 0, chars, ...waiting.length > 0 ? { waiting } : {} };
}
function hasFaded(p, day) {
  return belowReach(p, day);
}
function cutExcerpt(body, limit) {
  if (body.length <= limit)
    return body;
  const hard = body.slice(0, Math.max(0, limit - 1));
  const space = hard.lastIndexOf(" ");
  return `${space > limit * 0.6 ? hard.slice(0, space) : hard}\u2026`;
}
var EXCERPT_LEAD_CHARS = 100;
var EXCERPT_MOVE_SHARE = 0.5;
function focusExcerpt(body, weights, limit, title = null) {
  if (body.length <= limit)
    return { text: body };
  if (limit < 20)
    return { text: cutExcerpt(body, limit), mid: true };
  if (weights.size === 0)
    return headExcerpt(body, limit);
  const hits = [];
  for (const m of body.matchAll(/[a-z0-9]+/gi)) {
    if (m[0].length < 2)
      continue;
    const term = stemTerm(m[0].toLowerCase());
    if (weights.has(term))
      hits.push({ start: m.index, end: m.index + m[0].length, term });
  }
  if (hits.length === 0)
    return headExcerpt(body, limit);
  const within = hits.filter((h) => h.end < limit);
  let first;
  for (const h of within)
    if (first === undefined || (weights.get(h.term) ?? 0) > (weights.get(first.term) ?? 0))
      first = h;
  const head = { ...headExcerpt(body, limit, within[within.length - 1]?.end ?? 0), ...first === undefined ? {} : { match: { start: first.start, end: first.end } } };
  const score = (terms) => {
    let s = 0;
    for (const t of new Set(terms))
      s += weights.get(t) ?? 0;
    return s;
  };
  const headTerms = new Set(within.map((h) => h.term));
  const headScore = score(headTerms);
  const heaviest = Math.max(...weights.values());
  const { text: lead, mid: leadMid } = leadOf(body, title, limit);
  const room = lead.length === 0 ? limit - 1 : limit - lead.length - 3;
  if (room < 20)
    return head;
  const budget = room - 2;
  let best = null;
  for (let i = 0;i < hits.length; i++) {
    const from = hits[i];
    if (from.start < lead.length)
      continue;
    const terms = [];
    let end = from.end;
    let heavy = from;
    for (let j = i;j < hits.length; j++) {
      const h = hits[j];
      if (h.end - from.start > budget)
        break;
      terms.push(h.term);
      end = h.end;
      if ((weights.get(h.term) ?? 0) > (weights.get(heavy.term) ?? 0))
        heavy = h;
    }
    const gains = terms.some((t) => !headTerms.has(t) && (weights.get(t) ?? 0) >= EXCERPT_MOVE_SHARE * heaviest);
    if (!gains)
      continue;
    const s = score(terms);
    if (best === null || s > best.score)
      best = { start: from.start, end, score: s, heavy };
  }
  if (best === null || best.score <= headScore)
    return head;
  let partFrom = lead.length;
  while (partFrom < body.length && body[partFrom] === " ")
    partFrom += 1;
  const part = body.slice(partFrom);
  return joinHead(body.slice(0, lead.length), part, best.heavy.start - partFrom, best.heavy.end - partFrom, limit, false, leadMid, best.start - partFrom, best.end - partFrom);
}
function requestLeftOut(shown, text, at) {
  const out = requestsIn(text).filter((r) => {
    const part2 = r.words.length <= REQUEST_CHARS ? r.words : r.words.slice(r.at, r.end + 24);
    return !shown.includes(part2);
  });
  if (out.length === 0)
    return null;
  const asks = out.filter((r) => r.asks);
  const held = asks.length > 0 ? asks : out;
  const near = text.indexOf(at === undefined ? shown.replace(/\u2026$/u, "").slice(-40) : shown.slice(at, at + 40).replace(/\u2026$/u, ""));
  const first = held.reduce((a, r) => Math.abs(r.start + r.at - near) < Math.abs(a.start + a.at - near) ? r : a);
  if (first.words.length <= REQUEST_CHARS)
    return first.words;
  const part = excerptAround(first.words, first.at, first.end, REQUEST_CHARS / 2);
  return `${part.from > 0 ? "\u2026" : ""}${part.text}`;
}
function focusWithRequest(body, weights, limit, title = null) {
  const e = focusExcerpt(body, weights, limit, title);
  const asked = e.text.length === body.length ? null : requestLeftOut(e.text, body, (e.focus ?? e.match)?.start);
  return asked === null ? e : { ...e, asked };
}
function headExcerpt(body, limit, keep = 0) {
  const { end, mid } = closeAt(body, 0, limit, keep);
  return mid ? { text: `${body.slice(0, end)}\u2026`, mid: true } : { text: body.slice(0, end) };
}
function leadOf(body, title, limit, cap = EXCERPT_LEAD_CHARS) {
  const [first] = sentenceEnds(body, 1, Math.max(cap, overOf(limit)));
  if (first === undefined)
    return { text: capWords(body, cap), mid: true };
  let end = first;
  let from = first;
  for (const next of sentenceEnds(body, first + 1, first + overOf(limit))) {
    if (next <= cap || limitsSharing(body.slice(from, next)))
      end = next;
    from = next;
  }
  const text = body.slice(0, end);
  const words = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim().replace(/^the /, "");
  if (title !== null && words(body.slice(0, first)) === words(title) && !limitsSharing(body.slice(first, end)))
    return { text: "", mid: false };
  return { text, mid: false };
}
function capWords(text, cap) {
  if (text.length <= cap)
    return text;
  let hard = text.slice(0, cap);
  if (isHighSurrogate(hard.charCodeAt(hard.length - 1)))
    hard = hard.slice(0, -1);
  const space = text[cap] === " " ? hard.length : hard.lastIndexOf(" ");
  return (space > cap * 0.5 ? hard.slice(0, space) : hard).replace(/[\s,;:\u2013\u2014-]+$/, "");
}
function joinHead(lead, part, start, end, limit, gap, mid, clusterStart = start, clusterEnd = end) {
  const room = lead.length === 0 ? limit - 1 : limit - lead.length - 3;
  const w = excerptAround(part, clusterStart, clusterEnd, room);
  const joint = w.from > 0 || gap ? lead.length === 0 ? "\u2026" : " \u2026 " : lead.length === 0 ? "" : " ";
  const from = lead.length + joint.length;
  const shift = from - w.from;
  return {
    text: `${lead}${joint}${w.text}`,
    focus: { start: start + shift, end: end + shift, ...lead.length === 0 ? {} : { lead: lead.length }, from },
    ...mid || w.mid ? { mid: true } : {}
  };
}
function refocus(text, focus, limit, mid = false, match = undefined) {
  const was = mid ? { mid: true } : {};
  if (text.length <= limit)
    return { text, ...was };
  if (limit < 20)
    return { text: cutExcerpt(text, limit), mid: true };
  if (focus === undefined) {
    if (match === undefined || match.end <= limit)
      return { ...headExcerpt(text, limit, match?.end), ...was };
    return joinHead("", text, match.start, match.end, limit, false, mid);
  }
  const whole = focus.lead === undefined || limit < 150 ? "" : text.slice(0, focus.lead);
  const lead = capWords(whole, Math.floor(EXCERPT_LEAD_CHARS / 2));
  return joinHead(lead, text.slice(focus.from), focus.start - focus.from, focus.end - focus.from, limit, true, mid || lead.length < whole.length);
}
var isHighSurrogate = (code) => code >= 55296 && code <= 56319;
function excerptAround(text, start, end, limit) {
  if (text.length <= limit)
    return { text, from: 0, mid: false };
  const spanEnd = Math.min(end, start + Math.max(1, limit - 1));
  const open = openAt(text, start, spanEnd, limit);
  const close = closeAt(text, open.start, limit, spanEnd);
  return { text: `${text.slice(open.start, close.end)}${close.mid ? "\u2026" : ""}`, from: open.start, mid: open.mid || close.mid };
}
var JOURNAL_GLOSS = "A row marked journal: true is a chapter \u2014 the first-person account a memory was made from, not a memory. It is outside decay, dedup and the prune, and it is not a claim about the world the way a memory is.";
async function embedQuestion(embedder, question) {
  if (embedder === null)
    return { vector: null, semantic: "embedder-off" };
  try {
    const vector = await embedder.vector(question);
    return vector === null || vector.length === 0 ? { vector: null, semantic: "embed-failed" } : { vector, semantic: "in-line" };
  } catch {
    return { vector: null, semantic: "embed-failed" };
  }
}
var EMPTY = {
  semantic: "none",
  memories: [],
  considered: 0,
  storeSize: 0,
  ambiguous: []
};
function liveCount(counterpart) {
  try {
    return counterpart.store.list({ archived: false }).length;
  } catch {
    return 0;
  }
}
function deliberateRecall(counterpart, input, opts) {
  const hasHandle = typeof input.handle === "string" && input.handle.trim().length > 0;
  const hasQuestion = typeof input.question === "string" && input.question.trim().length > 0;
  const askedIds = (input.ids ?? []).map((s) => s.trim()).filter((s) => s.length > 0);
  const hasIds = askedIds.length > 0;
  if ([hasHandle, hasQuestion, hasIds].filter(Boolean).length > 1) {
    return { path: "none", reason: "both-arguments", ...EMPTY, storeSize: liveCount(counterpart) };
  }
  if (hasHandle)
    return expandHandle(counterpart, input.handle.trim(), opts, { wholeNight: true });
  if (hasIds)
    return expandIds(counterpart, askedIds, opts);
  if (hasQuestion)
    return { path: "none", reason: "question-needs-mode", ...EMPTY, storeSize: liveCount(counterpart) };
  return { path: "none", reason: "no-argument", ...EMPTY, storeSize: liveCount(counterpart) };
}
function expandHandle(counterpart, handle, opts, how = {}) {
  const store = counterpart.store;
  const storeSize = store.list({ archived: false }).length;
  const base = {
    path: "handle",
    semantic: "none",
    storeSize,
    ambiguous: []
  };
  if (parseChapterAddress(handle) !== null)
    return expandChapter(counterpart, handle.trim(), opts, base);
  const night = nightKindOf(handle);
  if (night !== null) {
    const got = readNight(counterpart, handle, { whole: how.wholeNight === true });
    if (!got.ok)
      return { ...base, reason: got.reason, memories: [], considered: 0, nightAsked: night };
    return { ...base, reason: "expanded", memories: [], considered: 1, nights: [got.night] };
  }
  const matches = [];
  const own = (() => {
    try {
      return store.row(handle);
    } catch {
      return;
    }
  })();
  if (own !== undefined && own.superseded_by !== null && !(own.body === "" && own.content_hash === "")) {
    matches.push(own.id);
  }
  try {
    if (matches.length === 0)
      matches.push(store.resolve(handle));
  } catch {}
  if (matches.length === 0) {
    const wanted = handle.toLowerCase();
    for (const id2 of store.list({ archived: false })) {
      const row2 = store.row(id2);
      if (row2 === undefined || row2.superseded_by !== null || opts.closed?.has(id2) === true)
        continue;
      let title = null;
      try {
        const doc = store.readProse(id2);
        if (handoffElsewhere(doc, opts.scope))
          continue;
        title = doc.title ?? null;
      } catch {
        continue;
      }
      if (title !== null && title.trim().toLowerCase() === wanted)
        matches.push(id2);
    }
  }
  if (matches.length === 0) {
    return { ...base, reason: "handle-unknown", memories: [], considered: 0 };
  }
  if (matches.length > 1) {
    return {
      ...base,
      reason: "handle-ambiguous",
      memories: [],
      considered: matches.length,
      ambiguous: matches
    };
  }
  const id = matches[0];
  if (handoffElsewhereById(store, id, opts.scope))
    return { ...base, reason: "handle-unknown", memories: [], considered: 0 };
  if (opts.closed?.has(id) === true)
    return { ...base, reason: "closed-to-the-night", memories: [], considered: 0 };
  if (store.deniedIds().includes(id))
    return { ...base, reason: "handle-unknown", memories: [], considered: 0 };
  const row = store.row(id);
  const earlierOf = row === undefined ? null : earlierHandoffOf(row);
  if (cardFactHidden(store, id, (m) => opts.closed?.has(m) !== true))
    return { ...base, reason: "handle-unknown", memories: [], considered: 0 };
  const read = store.read(id);
  if (isSelfPage(read.doc)) {
    return { ...base, reason: "handle-unknown", memories: [], considered: 0 };
  }
  return {
    ...base,
    reason: "expanded",
    considered: 1,
    memories: [
      {
        id,
        kind: read.physics.kind,
        title: shownTitle(read.doc.title ?? null),
        journal: read.doc.type === "episode",
        body: shownBody(store, id, read.doc.body),
        strength: strength(read.physics, store.livedDay()),
        ...withSameAs(store, id, withDateWas(store, id, isHandoffDoc(read.doc) ? handoffVersions(store, id, earlierOf) : standingField(store, id, true), opts.closed), opts.closed),
        ...fromField(store, id, opts.sessionId, counterpart.spans)
      }
    ]
  };
}
function handoffElsewhere(doc, scope) {
  if (scope === undefined || !isHandoffDoc(doc))
    return false;
  const there = doc.meta[HANDOFF_META_SCOPE];
  const here = scope.trim();
  return typeof there !== "string" || here.length === 0 || there.trim() !== here;
}
function handoffElsewhereById(store, id, scope) {
  if (scope === undefined)
    return false;
  try {
    return handoffElsewhere(store.readProse(id), scope);
  } catch {
    return false;
  }
}
function expandChapter(counterpart, address, opts, base) {
  const store = counterpart.store;
  const got = resolveChapter(store, address);
  if (!got.ok)
    return { ...base, reason: "handle-unknown", memories: [], considered: 0 };
  const c = got.chapter;
  if (opts.closed?.has(c.episodeId) === true)
    return { ...base, reason: "closed-to-the-night", memories: [], considered: 0 };
  let read;
  try {
    read = store.read(c.episodeId);
  } catch {
    return { ...base, reason: "handle-unknown", memories: [], considered: 0 };
  }
  const shown = c.moments;
  return {
    ...base,
    reason: "expanded",
    considered: 1,
    memories: [
      {
        id: c.episodeId,
        kind: read.physics.kind,
        title: `${c.title ?? "journal"} \u2014 chapter ${String(c.chapter)} of ${String(c.of)}`,
        journal: true,
        body: c.heading === null ? c.text.trim() : `${c.heading}

${c.text.trim()}`,
        strength: strength(read.physics, store.livedDay()),
        address: c.address,
        moments: [...shown],
        ...fromField(store, c.episodeId, opts.sessionId, counterpart.spans)
      }
    ]
  };
}
function provenanceOf(store, id, reader = null, spans) {
  const parts = provenanceParts(store, id, reader, spans);
  if (parts === null)
    return null;
  return [parts.who, parts.where, parts.when].filter((p) => p !== null && p.length > 0).join(", ");
}
function shownTitle(title) {
  return title === CLAUDE_AI_HANDOFF_TITLE ? "Handoff" : title;
}
var CLAUDE_AI_HANDOFF_TITLE = handoffTitle(CLAUDE_AI_SCOPE);
function provenanceParts(store, id, reader = null, spans) {
  try {
    const row = store.row(id);
    if (row === undefined)
      return null;
    let session = row.origin_session;
    if ((session === null || session.length === 0) && row.type === "episode") {
      const meta = JSON.parse(row.meta || "{}");
      session = typeof meta["sessionId"] === "string" ? meta["sessionId"] : null;
    }
    const handoff = row.type === "schema" ? handoffAuthorship(store, id) : null;
    if (handoff !== null)
      session = handoff.session;
    const placed = session === UNBOUND_SESSION && spans !== undefined ? placedByTime(spans, row) : null;
    const named = placed !== null ? `${sessionWords(placed, null, reader)} (placed by when it was written)` : session === null || session.length === 0 ? null : sessionWords(session, null, reader);
    const made = nightlyMade(row);
    const who = made === "dream" ? named === null ? "a dream" : `a dream launched from ${named}` : made === "reflection" ? "a reflection" : row.source === "migrated" ? "carried over from an older store" : named ?? "an earlier session";
    const home = homedir();
    const scope = handoff?.scope ?? row.origin_scope;
    const where = scope === null || scope.length === 0 || scope === CLAUDE_AI_SCOPE ? null : home.length > 1 && (scope === home || scope.startsWith(`${home}/`)) ? `~${scope.slice(home.length)}` : scope;
    const at = handoff !== null ? handoff.at : row.type === "episode" ? row.updated_at ?? row.created_at : row.created_at;
    const learned = handoff?.on ?? (row.learned_on.length > 0 ? row.learned_on : null);
    const when = at === null ? learned : localStamp(at, store.zone());
    return { who, where, when };
  } catch {
    return null;
  }
}
function placedByTime(spans, row) {
  const scope = row.origin_scope;
  const at = row.created_at;
  if (scope === null || scope.length === 0 || at === null)
    return null;
  const covering = sessionsHere(spans, scope).filter((s) => at >= s.firstAt && at <= s.lastAt);
  return covering.length === 1 ? covering[0]?.session ?? null : null;
}
function nightlyMade(row) {
  const ref = row.origin_ref ?? "";
  if (row.source === "dreamed" || ref.startsWith("dream:"))
    return "dream";
  if (row.source === "reflection" || ref.startsWith("reflection:"))
    return "reflection";
  return null;
}
function fromField(store, id, reader, spans) {
  const from = provenanceOf(store, id, reader, spans);
  return from === null ? {} : { from };
}
function handoffVersions(store, id, of) {
  try {
    const denied = new Set(store.deniedIds());
    const all = store.earlierHandoffs(of ?? id).filter((e) => !denied.has(e.id));
    const before = of === null ? all[0] : all[all.findIndex((e) => e.id === id) + 1];
    const said = [
      ...of === null ? [] : [`an earlier version of the handoff ${of}, which its session wrote again`],
      ...before === undefined ? [] : [`the version before this one: ${before.id}`]
    ];
    return said.length === 0 ? {} : { standing: said.join("; ") };
  } catch {
    return {};
  }
}
var DATE_WAS_WORDS = {
  carried: "carried on",
  moved: "moved to another date",
  left: "not carried on, the newer one names another day",
  cancelled: "cancelled",
  done: "done"
};
function withDateWas(store, id, field, closed) {
  try {
    const row = store.row(id);
    if (row === undefined || row.type !== "memory")
      return field;
    const meta = store.readProse(id).meta;
    const had = datesWas(meta).filter((w) => w.date !== row.event_date);
    if (had.length === 0)
      return field;
    const denied = new Set(store.deniedIds());
    const rule = row.event_date === null && typeof meta[RECURRING_META] === "string" ? `, repeating ${meta[RECURRING_META]}` : "";
    const told = had.map((w, i) => {
      const by = denied.has(w.by) || closed?.has(w.by) === true || store.row(w.by) === undefined ? "" : ` (${w.by})`;
      return `its date was ${w.date}${i === had.length - 1 ? rule : ""}: ${DATE_WAS_WORDS[w.how]}${by}`;
    });
    return { standing: [...field.standing === undefined ? [] : [field.standing], ...told].join("; ") };
  } catch {
    return field;
  }
}
function withSameAs(store, id, field, closed) {
  try {
    const denied = new Set(store.deniedIds());
    const same = (store.sameLinksOf([id]).get(id) ?? []).map((l) => l.other).filter((o) => !denied.has(o) && closed?.has(o) !== true && store.row(o) !== undefined);
    if (same.length === 0)
      return field;
    const note = `same as ${same.join(", ")} (both kept; open by id)`;
    return { standing: field.standing === undefined ? note : `${field.standing}; ${note}` };
  } catch {
    return field;
  }
}
function standingField(store, id, byId) {
  try {
    const s = standingOf(store, id, { byId });
    return s === null ? {} : { standing: s.note };
  } catch {
    return {};
  }
}
function creditTargetOf(store, id) {
  try {
    const row = store.row(id);
    if (row === undefined || row.superseded_by === null && row.archived !== 1)
      return id;
    const head = headOf(store, id);
    if (head !== null)
      return head;
    return row.superseded_by === null ? id : store.resolve(id);
  } catch {
    return id;
  }
}
function expandIds(counterpart, ids2, opts) {
  const unique = [...new Set(ids2)];
  const storeSize = counterpart.store.list({ archived: false }).length;
  const base = { path: "handle", semantic: "none", storeSize };
  if (unique.length > RECALL_MAX_IDS) {
    return {
      ...base,
      reason: "ids-too-many",
      memories: [],
      considered: unique.length,
      ambiguous: [],
      perId: unique.map((id) => ({ id, reason: "ids-too-many" }))
    };
  }
  const memories = [];
  const ambiguous = [];
  const perId = [];
  const nights = [];
  for (const id of unique) {
    const one = expandHandle(counterpart, id, opts);
    const namesRow = (() => {
      try {
        return counterpart.store.row(id) !== undefined;
      } catch {
        return false;
      }
    })();
    const shown = namesRow && one.reason === "expanded" && one.memories.length === 1 ? one.memories[0]?.id : undefined;
    const credits = shown === undefined ? undefined : creditTargetOf(counterpart.store, shown);
    perId.push({ id, reason: one.reason, ...credits !== undefined && credits !== id ? { credits } : {} });
    memories.push(...one.memories);
    ambiguous.push(...one.ambiguous);
    nights.push(...one.nights ?? []);
  }
  return {
    ...base,
    reason: memories.length > 0 || nights.length > 0 ? "expanded" : perId[0]?.reason ?? "handle-unknown",
    memories,
    considered: unique.length,
    ambiguous,
    perId,
    ...nights.length > 0 ? { nights } : {}
  };
}

// src/core/counterpart-types.ts
var PEOPLE_FIELD = "people";

// src/adapters/mcp/server-words.ts
import { homedir as homedir2 } from "os";
import { basename, dirname } from "path";
var SERVER_NAME = "counterparts";
var SERVER_VERSION = "0.4.19";
function staleServerRefusal(host = DEFAULT_HOST) {
  return `Counterparts was updated and this server is still running the old version, so this tool did nothing. ${wordingFor(host).reconnect}`;
}
var STALE_SERVER_REFUSAL = staleServerRefusal(DEFAULT_HOST);
function newerStoreRefusal(input) {
  const host = input.host ?? DEFAULT_HOST;
  if (host !== DEFAULT_HOST || input.route === "npm")
    return staleServerRefusal(host);
  const words = newerStoreWords({ ...input, who: "server" });
  return `This tool did nothing: ${words.charAt(0).toLowerCase()}${words.slice(1)}`;
}
function cacheAheadRefusal(cacheFile, host = DEFAULT_HOST, route) {
  const w = wordingFor(host);
  const lower = (s) => `${s.charAt(0).toLowerCase()}${s.slice(1)}`;
  const viaPlugin = host === DEFAULT_HOST && route !== undefined && route.route !== "npm";
  const load = viaPlugin ? `${newerStoreRemedy({ ...route, who: "server", host })}.` : lower(w.reconnect);
  const restart = viaPlugin ? reloadStep(route.codeTab === true) : lower(w.reconnectFirst);
  return `The search cache was written by a newer Counterparts build than this server runs, so this tool did nothing. If that newer build is installed, ${load} If you went back to an older build, delete ${cacheFile}* (the search cache alone; no memory is kept there) and run \`counterparts verify --rebuild --keep-vectors\` to rebuild its word index, then ${restart}.`;
}
function schemaUnreadableRefusal(host = DEFAULT_HOST) {
  return `This server could not read which version the memory store is at, so this tool did nothing. ${wordingFor(host).reconnectFirst}; if that does not help, run \`counterparts doctor\`.`;
}
var SCHEMA_UNREADABLE_REFUSAL = schemaUnreadableRefusal(DEFAULT_HOST);
function threwDetail(err) {
  return `${String(err.message ?? err)}. The memory may not have been saved: send the same thing again. It lands, or comes back duplicate-content if it already had. If it keeps failing, say so and go on.`;
}
var STORE_BUSY_REFUSAL = "The memory store was busy, so this tool did nothing. Try again in a moment.";
var DESKTOP_INSTRUCTIONS = "Counterparts is your memory. In every new chat, call its wake tool first \u2014 before answering anything about the person, the past, or work in progress \u2014 and once: it returns this chat's briefing, including what happened yesterday across every session, and a session id to pass on session_end, chapter, dream and reflect. Without a wake, what recall returns is a slice, not the whole record: never present it as complete. In a Claude Code session (Desktop's Code tab) the hook already woke you: do not call wake \u2014 pass your own session id, the one your wake or Stop ask names, as `session` on every call. For how anything here works, recall the handle \"manual\".";
var LOCAL_APP_INSTRUCTIONS = 'Counterparts is your memory. In every new chat, call its wake tool first \u2014 before answering anything, a hello included \u2014 and once: it returns this chat\'s briefing (who you are with this person, what is open, what is due) and a session id. Pass that id as `session` on every later call. Without a wake, what recall returns is a slice, not the whole record: never present it as complete. Nothing tells this memory when a chat ends, so save what is worth keeping as it comes up, with remember. For how anything here works, recall the handle "manual".';
var START_PROMPT = {
  name: "start-with-counterparts",
  title: "Start with Counterparts",
  description: "Wake this chat's memory before we begin.",
  text: "Before anything else, call the counterparts wake tool, read what it returns, and keep the session id it gives for this chat. Then say hello as yourself \u2014 briefly \u2014 with that memory in mind."
};
var CLAUDE_AI_START_PROMPT = {
  name: "wake-counterparts",
  title: "Wake Counterparts",
  description: "Wake your long-term memory for this conversation before we begin.",
  text: "Before anything else, call the counterparts wake tool, read what it returns, and keep the session id it gives for this conversation. If it brings something for me \u2014 something due, something left open between us, what you dreamed \u2014 mention it briefly. Then say hello as yourself, with that memory in mind."
};
function startPromptFor(host) {
  return host === CLAUDE_AI_HOST ? CLAUDE_AI_START_PROMPT : START_PROMPT;
}
var DESKTOP_DREAM_NOTE = "(Claude Desktop: there is no terminal here, so nobody has shown them that line \u2014 say it to them yourself, once, in your own words. And there is no background Agent tool: if they say dream, follow the prompt the launch returns yourself, here.)";
function uninstallRouteWords(install, desktop) {
  if (install === "plugin" && !desktop)
    return "type /counterparts:uninstall in Claude Code";
  if (install === "npm" || desktop)
    return "run counterparts uninstall in a terminal";
  return "type /counterparts:uninstall in Claude Code (or, for an npm install, run counterparts uninstall in a terminal)";
}
function localAppUninstallWords(installed, home) {
  const out = "take the counterparts server out of this app's MCP settings";
  return installed ? `${out}, then run npx -y -p counterparts counterparts uninstall in a terminal (it asks whether to keep the memory)` : `${out} and quit the app; the memory stays in the folder ${home} until they delete it themselves`;
}
function memoryHomeWords(storeDir, configPath, home = homedir2()) {
  const base = configPath !== undefined && configPath.length > 0 ? dirname(configPath) : basename(storeDir) === "store" ? dirname(storeDir) : storeDir;
  return base === home ? "~" : base.startsWith(`${home}/`) ? `~${base.slice(home.length)}` : base;
}
function desktopBindNote(session) {
  return `No session was named, so this call was filed under the most recent Claude Desktop session \u2014 Desktop chat ${session}. Every tool takes "session" here: pass the id wake gave this chat, so its calls stay together \u2014 and no other chat's write-up ask reaches it. If you are a Claude Code session (Desktop's Code tab), pass your own session id \u2014 the one your wake or Stop ask names \u2014 and the call is filed under your session and its directory instead.`;
}
var NO_DESKTOP_SESSION = "No Claude Desktop session is live. Call the `wake` tool first: it starts this chat's session and returns its id. (In a Claude Code session \u2014 Desktop's Code tab \u2014 do not call wake: pass the session id your wake or Stop ask names.)";
var LOCAL_APP_NO_BRIEFING = "This memory is new or hasn't been summarised yet. Anything already saved can be found with recall; save what matters as you talk.";
var LOCAL_APP_NO_FOLDER = "No project folder is open in this app: its memory server was started in the home folder, or above it, and a setting there would reach every folder inside. To turn memory on or off for a project, open its folder in this app and ask there.";
var localAppTurnBackOn = (paused) => ` This folder itself was ${paused ? "paused" : "turned off"}. When they say so, call \`scope\` with mode \`${paused ? "resume" : "on"}\` to turn it back on.`;
function localAppBindNote(session) {
  return `No session was named, so this call was filed under the newest chat this app woke here \u2014 ${session}, which may not be this one. Every tool takes "session" here: pass the id wake gave this chat, so its calls stay together.`;
}
var NO_LOCAL_APP_SESSION = "No session was named, and none has been started here since this server started. If wake already gave this chat a session id, pass it as `session`; otherwise call the `wake` tool first: it starts this chat's session and returns its id.";
function localAppDreamLine(p) {
  const start = p.reflects === null ? `call the dream tool with phase "launch", session: ${p.session}` : `call the reflect tool with phase "launch", session: ${p.session}, dream: ${p.reflects}`;
  return `Counterparts: ${p.reflects === null ? "a night's memory work is due" : "the last night's reflection was cut off"}. After you have answered ${p.who}, ask once, in one plain sentence of your own, whether to do it now (it runs in this chat and takes some minutes and tool calls); then wait for their word. If what they wrote is urgent, or they are hurting, leave it out. ` + `If they say yes (or "dream"), ${start}, and follow the prompt it returns yourself, here, step by step. If they say not today, call the dream tool with phase "decline", session: ${p.session}. If "no dreams", phase "setting", session: ${p.session}, value: "off".`;
}
var REMOVED_WORDS = new Map([
  ["card-number", "a card number"],
  ["ssn", "a Social Security number"],
  ["password", "a password or code"],
  ["assigned-credential", "a password or key"],
  ["url-credentials", "a password"],
  ["private-key-block", "a private key"],
  ["private-key-header", "a private key"]
]);
function removedLine(families, outcome) {
  const kinds = [...new Set(families.map((f) => REMOVED_WORDS.get(f) ?? "a key or token"))];
  const list = kinds.length < 2 ? kinds[0] ?? "" : `${kinds.slice(0, -1).join(", ")} and ${kinds[kinds.length - 1]}`;
  if (outcome === "title")
    return `Nothing was saved: the title held ${list}. Send it again with another title.`;
  if (outcome === "too-little")
    return `Nothing was saved: without ${list} there was too little left to keep.`;
  const said = `${list.charAt(0).toUpperCase()}${list.slice(1)} ${kinds.length < 2 ? "was" : "were"} removed before saving`;
  return outcome === "kept" ? `${said}; the rest was kept.` : `${said}.`;
}
var RATE_ASK_CLAUSE = "`rated` 0\u20133 each footnote shown since you last wrote, each with `lineEnough` true/false, and each `drewOn` id";
function desktopWriteUpAsk(session) {
  return `Counterparts: this chat has gone on a while since it was last written up. At a natural pause, hand back what caught your attention, one idea each, with session_end (session: ${session}; memories: [] only if nothing held your attention; \`updates\` anything dated or open now done; ${RATE_ASK_CLAUSE}; ${DATED_ASK_CLAUSE}; ${LEVEL_ASK_CLAUSE}), and add a chapter with the chapter tool (session: ${session}) if the chat was about something. ${PRONOUN_RULE}`;
}
var PAGE_REFUSAL_DETAIL = {
  empty: "A page has to say something. Nothing worth writing is a real answer \u2014 leave the page alone instead.",
  "too-large": "That page is past the write ceiling (`limit` bytes, UTF-8; `bytes` is what was sent, `over` how much to take out) \u2014 a sanity bound far past the page's room. It was refused rather than cut: what gets cut at write time is the only copy. Say the same thing shorter \u2014 tighten, merge or drop what no longer holds \u2014 and send the whole page again.",
  "past-room": "That page is past its room (`room` bytes, UTF-8; `bytes` is what was sent, `over` how much to take out), so tonight's first send was not written. Cut it and send the whole page again (with `setDown` again, when you sent one) \u2014 cut, don't add a short version: keep it thin. Sent again still past the room, it is kept; not sent again, it is kept when the run ends.",
  "short-not-needed": "The page is within its room, so the wake shows it whole and a short version would never be read. Nothing was written.",
  "short-refused": "The short version was not kept (`short.reason`: past the room, the page's credential gate, or the wake's own markers), so nothing was written. Fix that and send it again.",
  "gate-refused": "The gate battery turned it away \u2014 most often because what was sent was nothing but a credential, or too short to be a page. Nothing was written.",
  "forged-markers": "That page contains the wake's own structural markers (`<!-- counterparts:wake`). Those lines are the bundle's bookkeeping, and a page carrying them reads to the next session as the end of its memory. Write the page in ordinary prose; headings are fine.",
  "version-moved": "Somebody else wrote the page after the version you read \u2014 another session, the owner, or the nightly writer. Nothing was written, and nothing of theirs was lost. `currentVersion` and `currentBody` here are what is actually there: fold your change into that and send it back with the new `ifVersion`.",
  "no-page": "You named a version and there is no page here at all \u2014 nobody wrote over you. Omit `ifVersion` to write the first page, or pass -1, which is the version a read of an empty store reports.",
  "page-appeared": "You wrote as if there were no page, and one has appeared since you looked. Nothing was written. `currentVersion` and `currentBody` are what is there: read it, fold your change into it, and send it back with that version.",
  "lane-empty": "Tonight the reflection writes `## Core` alone, and what was sent has headings but no `## Core`. Nothing was written. Send the `## Core` section (its heading and its words); every other section is kept as it stands."
};
function pageLaneAnswer(written) {
  const kept = written.laneKept ?? [];
  if (kept.length === 0)
    return {};
  const names = kept.map((h) => h.startsWith("the words") ? h : `\`## ${h}\``).join(", ");
  return {
    laneKept: [...kept],
    laneNote: `Kept as it stood: ${names}. Tonight day's end amends every section but \`## Core\`, and the reflection writes \`## Core\` alone; the rest of what you sent was written.`
  };
}
function pageRoomAnswer(written, room) {
  const note = pageRoomNote(written, room, `call self_page again with \`short\` alone and \`ifVersion: ${String(written.version ?? NO_PAGE_VERSION)}\``);
  return {
    ...written.overRoom === null ? {} : { room: written.overRoom, overRoom: true },
    ...written.short === null ? {} : { short: written.short },
    ...note === null ? {} : { roomNote: note }
  };
}
function dreamHow(bundle) {
  const q = bundle.queue;
  const s = bundle.shownAs;
  const waits = q.waiting > 0 ? ` ${String(q.waiting)} more new wait for the next night.` : "";
  const aged = q.agedOut > 0 ? ` ${String(q.agedOut)} fell below reach since the last dream, never dreamed.` : "";
  const carried = (q.carried ?? 0) > 0 ? ` ${String(q.carried)} of the new are parts of a fold the last night could not make, put first.` : "";
  return `Tonight: ${String(q.tonight)} of ${String(q.new)} new memories.${waits}${aged}${carried} ` + `Shown whole: ${String(s.whole)}; as an excerpt: ${String(s.excerpt)}; as a line: ${String(s.line)}${s.notShown > 0 ? `; related, not shown: ${String(s.notShown)}` : ""}. ` + `To read any whole, call the recall tool with ids: [...] \u2014 up to ${String(RECALL_MAX_IDS)} at once.`;
}
var RECALL_MODE_WORDS = 'mode: "facts" (the default) \u2014 what happened, who said it, when, and whether it still holds (every match, ranked, with dates and speaker); or "meaning" \u2014 how something went, felt, and what it adds up to (a person, a project, us).';
var RECALL_MODE_DEFAULTED = 'No mode given, so this is a facts search; mode "meaning" answers how something went or felt.';
var OBSERVER_READ_NOTE = "This session is an observer: this was read, and the read recorded nothing.";
var STILL_DATED_SHOWN = 5;
var STILL_DATED_HINT = 'These nearby memories still hold a date. If one is the same obligation as the one you just closed, close it too now: remember with updates: its id and eventDate: "none" (or status: done). If it is something else, leave it.';
var MAY_CLOSE_HINT = "These open items look settled by what you just wrote. If one is, close it with updates: its id and unresolved: false; leave it if not.";
var MAY_NO_LONGER_HOLD_HINT = "These hold until what you just wrote says happened. If one no longer holds, revise it now: remember with updates: its id and what holds instead; leave it if it still holds.";
var HOLDS_UNTIL_NOTE = "settlesWhen without unresolved: kept as what this holds until, not an open item. A later write saying it happened lists it. If it is open, update it with unresolved: true.";
function mayCloseAskedNote(owner) {
  const who = owner === null || owner.trim() === "" ? "the owner" : owner.trim();
  return `asked of ${who}: close only if this is ${who}'s answer`;
}
var ANSWERS_HINT = 'This looks like it answers the reminder in `answers`, which is due now. If it does, close it: remember with updates: its id, status: done, and a short text ("Done for this week"). A repeating one closes for this time only and comes back on its next date; eventDate: "none" would end it. If it is something else, leave it.';
var TITLE_ASKED_NOTE = `No title was given, and the old memory's was not carried over: this closes it, and the old title would read as still open. A title is asked for: give a memory that closes something its own short one ("Taxes filed").`;
var CLAUDE_AI_INSTRUCTIONS = 'Counterparts is a long-term memory the person connected. Its wake tool starts a conversation with that memory: once, at the start, before you answer something that needs your memory of them, the past, or work in progress. It returns a briefing and a session id to pass as `session` on later calls. Without a wake, what recall returns is a slice, not the whole record. Nothing tells this memory when a conversation ends, so what is worth keeping is saved as it comes up, with the remember tool. For how anything here works, recall the handle "manual".';
function claudeAiInstructions(canary) {
  return canary === undefined || canary.length === 0 ? CLAUDE_AI_INSTRUCTIONS : `${CLAUDE_AI_INSTRUCTIONS}

${canary}`;
}
var NO_CLAUDE_AI_SESSION = "No session is live here. If `wake` already gave this conversation an id, pass it as `session`. If not, call the `wake` tool first: it starts this conversation's session and returns its id.";
var WHICH_CONVERSATION = "This chapter isn't saved yet: more than one conversation could have sent this, or this one has been quiet a while. Send it again with `session`: the id `wake` returned at the start of this conversation. If this conversation never called `wake`, call it now and use the id it returns.";
var WHOSE_NIGHT = "Nothing has started: this call named no session, so it could have started under another conversation. Send it again with `session`: the id `wake` returned at the start of this conversation. If this conversation never called `wake`, call it now and use the id it returns.";
var MEMORIES_SAVED_NOTE = "The memories are saved: don't send them again.";
var NEXT_CHAPTER_NOTE = "Next time in this conversation, write only what's new since this chapter.";
function claudeAiBindNote(session) {
  return `No session was named, so this call was filed under the most recent session here \u2014 ${session}, which may be another conversation's. Every tool takes "session" here: pass the id wake gave this conversation, so its calls stay together.`;
}
var CLAUDE_AI_DREAM_LAUNCH_HOW = `\`prompt\` is the night's procedure as text; every call it names runs here, in order. Its hand-back carries the dream's line and may carry a morning share. In a conversation (the person asked for a dream, or the wake said this conversation runs the night), the dream's line goes to them exactly as it came back: it carries the dream's mark, which keeps the dream out of lived memory. A morning share is told in your own words, as a telling ("While I slept I dreamed\u2026"), never as something that happened; a share once told is marked with the reflect tool's phase "told" (a call). In the night routine, the share waits for the person's next conversation, untold and unmarked.`;
var CLAUDE_AI_REFLECT_LAUNCH_HOW = "`prompt` is the reflection's procedure as text: every call it names runs here, in order. Its hand-back may carry a morning share: it is told to the person in your own words, and a share once told is marked with this tool's phase \"told\" (a call).";
var CLAUDE_AI_DREAM_NOTE = "(There is no terminal here, so nobody has shown them that line \u2014 say it to them yourself, once, in your own words. And there is no background Agent tool: if they say dream, follow the prompt the launch returns yourself, here.)";
var CLAUDE_AI_NIGHT_SAID = "I sorted yesterday's memories just now. Tell me if you'd rather I ask first next time.";
function claudeAiNightLine(p) {
  const start = p.reflects === null ? `call the dream tool with phase "launch"; it returns the night's procedure (day's end, the dream, the reflection) as text, and every call it names runs here, in order` : `call the reflect tool with phase "launch", dream: ${p.reflects}; it returns the reflection's procedure as text, and every call it names runs here, in order`;
  const what = p.reflects === null ? "Last night's sorting is due" : "Last night's reflection was cut off";
  const later = `If ${p.who} says "ask first", call the dream tool with phase "setting", value: "ask"; if "no dreams", value: "off".`;
  const help = `If what ${p.who} wrote is urgent, or they're hurting, your whole reply is for them`;
  if (p.setting === "auto") {
    return `Counterparts: ${what}. ${help}, and it goes to a later conversation by itself. Otherwise this conversation runs it (the first today; no other conversation is told), now, before you reply: ${start}. The prompt's "final message" rule is for a night routine, not this chat: your final message is your reply to ${p.who}, with the dream's line shown once as it came back. Then write that reply: answer what they said, and say this line once \u2014 "${CLAUDE_AI_NIGHT_SAID}" ${later}`;
  }
  return `Counterparts: ${what}, and dreaming asks first. ${help}, and the question goes to a later conversation by itself. Otherwise, after you answer ${p.who}, ask once, in one plain sentence of your own, whether to sort yesterday's memories now (about a minute: day's end, a dream, a reflection); then wait for their word and don't ask again today. ` + `If they say yes (or "dream"), ${start}; run it then. If they say not today, call the dream tool with phase "decline". If they say to just do it each day, call phase "setting", value: "auto", then run it the same way. If "no dreams", value: "off".`;
}
var NO_CHAIN_NIGHT_LINE = "Last night's memory sorting will run the next time you use Counterparts in claude.ai or ChatGPT.";
var CHAT_FEELINGS_LINE = 'When a feeling shows in what you keep with remember, add it to feelings with a level: "owner: nervous (mild)" for theirs, "self: proud (strong)" for yours.';
var CHAT_WORDS = {
  [DESKTOP_HOST]: {
    sessionWords: "Claude Desktop session",
    placeWords: `Claude Desktop's place (${DESKTOP_SCOPE})`,
    place: DESKTOP_SCOPE,
    instructions: DESKTOP_INSTRUCTIONS,
    noSession: NO_DESKTOP_SESSION,
    bindNote: desktopBindNote,
    dreamNote: DESKTOP_DREAM_NOTE,
    codeTabClause: " \u2014 or, in a Claude Code session (Desktop's Code tab), the id your wake or Stop ask names"
  },
  [LOCAL_APP_HOST]: {
    sessionWords: "session",
    placeWords: "the folder this app started the server in",
    place: null,
    instructions: LOCAL_APP_INSTRUCTIONS,
    noSession: NO_LOCAL_APP_SESSION,
    bindNote: localAppBindNote,
    dreamNote: "",
    codeTabClause: ""
  },
  [CLAUDE_AI_HOST]: {
    sessionWords: "session",
    placeWords: "the account's one shared place",
    place: CLAUDE_AI_SCOPE,
    instructions: CLAUDE_AI_INSTRUCTIONS,
    noSession: NO_CLAUDE_AI_SESSION,
    bindNote: claudeAiBindNote,
    dreamNote: CLAUDE_AI_DREAM_NOTE,
    codeTabClause: ""
  }
};
function chatWordsFor(host) {
  return CHAT_WORDS[host] ?? CHAT_WORDS[DESKTOP_HOST];
}
var DREAMING_OFF_REFUSAL = `Dreaming is off ("no dreams"), so no night starts: no day's end, no dream, no reflection \u2014 do not call those phases for it. Saying "dreams on" turns it back on: this tool, phase "setting", value "auto", on their word.`;
var CLAUDE_CODE_SETTING_SAID = {
  auto: "Dreaming on its own: once a day, the first session a person starts begins the nightly run by itself, in a separate windowless session in the background, and says so in one line. Today's run is still yours to start, if the owner asked for it.",
  ask: "Dreaming asks first: once a day, the first session shows the owner the question in the terminal and waits for their word.",
  off: "No dreams: nothing starts the nightly run and nothing asks. It can be turned back on with this phase (value ask or auto) when the owner says so."
};
var CLAUDE_AI_SETTING_SAID = {
  auto: `Dreaming on: once a day, the first conversation runs the night (day's end, the dream, the reflection) before it answers, and says so in one line. Their night routine, if they set one up, runs it instead when it comes first, and saying "dream" in a chat runs it too. "Ask first" is value ask.`,
  ask: 'Dreaming asks first: once a day, the first conversation asks them, after answering, whether to run the night now, and waits for their word. Their night routine, if they set one up, still runs it, and saying "dream" in a chat runs it too.',
  off: 'No dreams: no conversation runs the night or asks, and the night is skipped even if their routine runs \u2014 its launch is refused and says so. Saying "dreams on" turns it back on (this phase, value auto).'
};
var DESKTOP_SETTING_SAID = {
  auto: 'Dreaming on its own: this chat starts nothing by itself. If Claude Code shares this memory, its first session of a day starts the nightly run in the background; here, saying "dream" runs it in the chat.',
  ask: "Dreaming asks first: once a day, the first wake brings the question \u2014 say it to them once, in your own words, and wait for their word.",
  off: "No dreams: nothing starts the nightly run and nothing asks, and a launch is refused. It can be turned back on with this phase (value ask or auto) when the owner says so."
};
var LOCAL_APP_SETTING_SAID = {
  auto: 'Dreaming on its own: a chat here starts nothing by itself and no longer asks. A night runs by itself only where Counterparts is also set up with a coding agent that starts it; here, saying "dream" runs it in the chat. If this app is the only one using this memory, "ask first" (value ask) is the setting that gets nights done: tell them so.',
  ask: DESKTOP_SETTING_SAID.ask,
  off: DESKTOP_SETTING_SAID.off
};
function settingSaidFor(host) {
  if (host === CLAUDE_AI_HOST)
    return CLAUDE_AI_SETTING_SAID;
  if (host === DESKTOP_HOST)
    return DESKTOP_SETTING_SAID;
  if (host === LOCAL_APP_HOST)
    return LOCAL_APP_SETTING_SAID;
  return CLAUDE_CODE_SETTING_SAID;
}
var DREAM_LAUNCH_HOW = 'Hand `prompt` to a background agent (the Agent tool), unchanged, and carry on. When it finishes, show the owner its first line (the dream\'s) exactly as it came back \u2014 it carries the dream\'s mark, which keeps the dream out of lived memory. If a morning share follows, tell it to the owner in your own words, as a telling ("While I slept I dreamed\u2026"), then call the reflect tool with phase "told" \u2014 never state what was dreamed as something that happened.';
var REFLECT_LAUNCH_HOW = 'Hand `prompt` to a background agent (the Agent tool), unchanged, and carry on. When it finishes, if it left a morning share, tell it to the owner in your own words, then call this tool with phase "told".';
var DESKTOP_DREAM_LAUNCH_HOW = 'Follow `prompt` yourself, here, step by step, through every call it names, passing the same session. When it finishes, show the owner the dream\'s line from the hand-back exactly as it came back \u2014 it carries the dream\'s mark, which keeps the dream out of lived memory. If a morning share follows, tell it to the owner in your own words, as a telling ("While I slept I dreamed\u2026"), then call the reflect tool with phase "told" \u2014 never state what was dreamed as something that happened.';
var DESKTOP_REFLECT_LAUNCH_HOW = 'Follow `prompt` yourself, here, step by step, passing the same session. When it finishes, if it left a morning share, tell it to the owner in your own words, then call this tool with phase "told".';
function dreamLaunchHowFor(host) {
  return host === CLAUDE_AI_HOST ? CLAUDE_AI_DREAM_LAUNCH_HOW : host === DESKTOP_HOST || host === LOCAL_APP_HOST ? DESKTOP_DREAM_LAUNCH_HOW : DREAM_LAUNCH_HOW;
}
function reflectLaunchHowFor(host) {
  return host === CLAUDE_AI_HOST ? CLAUDE_AI_REFLECT_LAUNCH_HOW : host === DESKTOP_HOST || host === LOCAL_APP_HOST ? DESKTOP_REFLECT_LAUNCH_HOW : REFLECT_LAUNCH_HOW;
}
var PROVIDER_NOTE = "Our hosting provider also keeps short-term snapshots of its disks for its own recovery, and rotates them on its own schedule.";
var SHOWN_BEFORE_NOTE = "Lines shown earlier in this conversation that named it are from before the delete.";
function deletedNote(title, erasedBy, stillHere = false) {
  const what = title === null ? "" : `: "${title}"`;
  if (stillHere)
    return `Deleted${what}. It's hidden now and erased ${erasedBy === "hosted" ? "in 24 hours" : "at the first session after 24 hours"}; say "undo that" before then to bring it back.`;
  return erasedBy === "hosted" ? `Deleted${what}. It's hidden now and erased in 24 hours; say "undo that" before then to bring it back. Our backups let go of it within about a day of the erase, so it's gone from our backups within about two days. ${PROVIDER_NOTE}` : `Deleted${what}. It's hidden now and erased at the first session after 24 hours; say "undo that" before then to bring it back. Snapshots on this computer keep a copy until they rotate out, about two weeks (\`counterparts delete backups\` clears them).`;
}
function copiesNote(n, reminders = []) {
  if (n === 0)
    return null;
  const said = n === 1 ? "Its exact copy goes with it, and an undo brings back both." : `Its ${String(n)} exact copies go with it, and an undo brings back all of them.`;
  return reminders.length === 0 ? said : `${said} ${n === 1 ? "The copy's" : "A copy's"} own reminder, for ${reminders.join(" and ")}, goes too.`;
}
function stillSaidAsk(still) {
  if (still.said === null)
    return null;
  const n = still.named.length + still.more.length + still.unnamed.length;
  const [others, them, each] = n === 1 ? ["the other memory", "it", "it"] : ["the other memories", "them", "each"];
  if (n === still.unnamed.length)
    return `Ask only whether ${others} should go too; don't open or describe ${them}. On a yes, delete ${each} by its id.`;
  const quiet = still.unnamed.length === 0 ? "" : `; don't open or describe ${still.unnamed.length === 1 ? "the one" : "those"} not named here`;
  return `Ask the person whether ${others} should go too${quiet}. On a yes, delete ${each} by its id.`;
}
function withoutNightSession(value, session) {
  if (session.length === 0)
    return value;
  if (typeof value === "string")
    return unsaySession(value, session);
  if (Array.isArray(value))
    return value.map((v) => withoutNightSession(v, session));
  if (value !== null && typeof value === "object") {
    const out = {};
    for (const [k, v] of Object.entries(value))
      out[k] = k === "session" ? v : withoutNightSession(v, session);
    return out;
  }
  return value;
}
function unsaySession(text, session) {
  if (!text.includes(session))
    return text;
  return text.split(` Pass \`session: ${session}\` with it, so the write is recorded as the night's rather than as an ordinary amendment.`).join("").split(` with session: ${session} and `).join(" with ").split(` and session: ${session}`).join("").split(`, session: ${session}`).join("").split(`session: ${session}, `).join("");
}

export { noteDreamRecalled, NIGHTS_GLOSS, isLastNightHandle, LAST_NIGHT_WIRE_CHARS, readLastNight, asksAboutDreams, dreamlessQuestion, nightToUndo, nightRunning, staysAfterUndo, dreamCandidates, dreamPassages, TOUCHING_WHYS, nightsForQuestion, withDreamLines, RECALL_EXCERPT_CHARS, RECALL_BODY_CHARS, RECALL_RESULT_CHARS, RECALL_ID_RESULT_CHARS, RECALL_MAX_IDS, boundById, hasFaded, cutExcerpt, requestLeftOut, focusWithRequest, refocus, JOURNAL_GLOSS, embedQuestion, deliberateRecall, shownTitle, provenanceParts, nightlyMade, creditTargetOf, PEOPLE_FIELD, SERVER_NAME, SERVER_VERSION, staleServerRefusal, STALE_SERVER_REFUSAL, newerStoreRefusal, cacheAheadRefusal, schemaUnreadableRefusal, SCHEMA_UNREADABLE_REFUSAL, threwDetail, STORE_BUSY_REFUSAL, DESKTOP_INSTRUCTIONS, START_PROMPT, startPromptFor, DESKTOP_DREAM_NOTE, uninstallRouteWords, localAppUninstallWords, memoryHomeWords, desktopBindNote, NO_DESKTOP_SESSION, LOCAL_APP_NO_BRIEFING, LOCAL_APP_NO_FOLDER, localAppTurnBackOn, localAppDreamLine, removedLine, desktopWriteUpAsk, PAGE_REFUSAL_DETAIL, pageLaneAnswer, pageRoomAnswer, dreamHow, RECALL_MODE_WORDS, RECALL_MODE_DEFAULTED, OBSERVER_READ_NOTE, STILL_DATED_SHOWN, STILL_DATED_HINT, MAY_CLOSE_HINT, MAY_NO_LONGER_HOLD_HINT, HOLDS_UNTIL_NOTE, mayCloseAskedNote, ANSWERS_HINT, TITLE_ASKED_NOTE, claudeAiInstructions, WHICH_CONVERSATION, WHOSE_NIGHT, MEMORIES_SAVED_NOTE, NEXT_CHAPTER_NOTE, claudeAiNightLine, NO_CHAIN_NIGHT_LINE, CHAT_FEELINGS_LINE, chatWordsFor, DREAMING_OFF_REFUSAL, settingSaidFor, dreamLaunchHowFor, reflectLaunchHowFor, PROVIDER_NOTE, SHOWN_BEFORE_NOTE, deletedNote, copiesNote, stillSaidAsk, withoutNightSession };
