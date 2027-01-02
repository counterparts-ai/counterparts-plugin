// @bun
import {
  readChapterLead
} from "./chunk-665ad052.js";
import {
  claimKey,
  cutSentences,
  pageClaims
} from "./chunk-2a101a31.js";
import {
  HANDOFF_META_SCOPE,
  HANDOFF_META_WRITTEN_AT,
  chaptersOf,
  isChapterRow,
  liveHandoffRows,
  normTitle
} from "./chunk-4497e4d3.js";
import {
  contentWords
} from "./chunk-797d98c2.js";
import {
  chapterSummaryKind
} from "./chunk-04a2ee62.js";

// src/core/remember/own-plumbing.ts
var OWN_PLUMBING_META_KEY = "ownPlumbing";
var REFUSED = /\b(?:denied|blocked|refused|declined|rejected|disallowed|(?:isn't|is not|wasn't|was not|aren't|are not|weren't|were not|not)\s+(?:allowed|permitted|approved|granted)|said no|(?:needs|needed|requires|required)\s+(?:approval|permission))\b/i;
var TOOL = "(?:reflect|remember|recall|dream|chapter|session_end|self_page)";
var PHASE = "(?:told|close|reopen|join|settle)";
var Q = "['\"`]?";
var OURS = [
  /\bmcp__counterparts\w*|\bsession_end\b|\bself_page\b/i,
  new RegExp(`\\bcounterparts\\s+(?:${TOOL}|tools?|calls?)\\b`, "i"),
  new RegExp(`['"\`]${TOOL}['"\`]`, "i"),
  new RegExp(`\\b${TOOL}\\s+${Q}(?:tool|call|phase|${PHASE})\\b`, "i"),
  new RegExp(`['"\`]${PHASE}['"\`]\\s+call\\b|\\breflect\\b[^.;\\n]{0,30}?\\b${PHASE}\\s+call\\b`, "i"),
  /\breflect\s+(?:(?:isn't|is not|wasn't|was not|was|got)\s+)?(?:allowed|permitted|approved|granted|denied|blocked|refused)\b/i,
  /\b(?:denied|blocked|refused|declined)\s+for\s+(?:the\s+)?(?:reflect|session_end|self_page)\b/i,
  /\bmark(?:ed|ing)?\s+(?:the|a|that|this|last night's)\s+(?:morning\s+)?(?:share|note|reflection)\b[^.;\n]{0,20}?\b(?:as\s+)?(?:told|delivered|shared|passed on)\b/i
];
var HOST_TOOL = /\b(?:bash|shell|edit|write|read|webfetch|websearch)\s+tool(?:[- ]calls?)?\b/i;
var CUES = [
  { cue: "tool-refused", reads: (s) => REFUSED.test(s) && OURS.some((r) => r.test(s)) },
  { cue: "host-tool-refused", reads: (s) => REFUSED.test(s) && HOST_TOOL.test(s) },
  {
    cue: "slash-command",
    reads: (s) => /\bis a slash command\b/i.test(s) || /\bslash commands?\b/i.test(s) && /\b(?:couldn't|could not|can't|cannot|unable)\b/i.test(s) || /\b(?:couldn't|could not|can't|cannot|unable to)\s+(?:run|use|invoke|start|set up|call)\s+\/[a-z][\w-]*(?![\w/.-])/i.test(s)
  },
  {
    cue: "session-tools",
    reads: (s) => /\bonly (?:had |has |have )?(?:the )?(?:memory|counterparts) tools\b/i.test(s) || /\b(?:had|has|have) no (?:file|shell|bash|edit(?:ing)?) tools?\b/i.test(s) || /\bno (?:bash|shell|file|edit(?:ing)?|web) (?:tools? |access )?(?:in|for) this session\b/i.test(s)
  }
];
function subjectOf(title, content) {
  const t = (title ?? "").trim();
  if (t.length > 0)
    return t;
  return (content.split(`
`).find((l) => l.trim().length > 0) ?? "").trim();
}
function ownPlumbingCue(input) {
  if (input.saidBy === "owner")
    return null;
  const subject = subjectOf(input.title, input.content);
  if (subject.length === 0)
    return null;
  for (const c of CUES)
    if (c.reads(subject))
      return c.cue;
  return null;
}
function ownPlumbingNote(input) {
  const lost = [
    ...input.dropped.includes("eventDate") ? ["no date"] : [],
    ...input.dropped.includes("unresolved") ? ["no open thread"] : [],
    ...input.aboutRefused === null ? [] : [`no "${input.aboutRefused}" mark`]
  ];
  const what = lost.length === 0 ? "no wake line names it" : `it carries ${lost.length === 1 ? lost[0] : `${lost.slice(0, -1).join(", ")} and ${String(lost[lost.length - 1])}`}, and no wake line names it`;
  return `Kept, but its subject is this memory system's own plumbing (a refused tool call, a permission prompt, what this session can't do), so ${what}. ` + `That isn't something that happened between you and the person. If this is a real dated thing for them, save it again with \`updates: ${input.id}\` and a title that names the thing, not the refusal.`;
}

// src/core/self/mentions.ts
import { basename } from "path";

// src/core/self/summaries.ts
var SUMMARY_DUPLICATE_REASON = "summary-duplicate";
var SUMMARY_CHAPTER_META = "chapter";
var AUTO_SUMMARY_CHARS = 600;
function chapterSummaries(store, episodeIds, opts = {}) {
  const out = new Map;
  const ids = [...new Set(episodeIds)];
  if (ids.length === 0)
    return out;
  const candidates = [];
  let denied = new Set;
  try {
    if (opts.archived === true) {
      for (const e of ids)
        candidates.push(...store.list({ type: "memory", source: "episode", originRef: e }));
    } else {
      for (const held of store.copiesOf(ids).values())
        for (const h of held)
          candidates.push(h.id);
    }
    if (opts.withoutDenied === true && candidates.length > 0)
      denied = new Set(store.deniedIds());
  } catch {
    return out;
  }
  let pending = new Map;
  try {
    if (candidates.length > 0)
      pending = pendingKeys(store).summaries;
  } catch {
    pending = new Map;
  }
  for (const id of candidates) {
    if (denied.has(id))
      continue;
    const read = summaryOf(store, id);
    if (read === null)
      continue;
    const keys = pending.get(id);
    const s = keys === undefined ? read : { ...read, body: cutSentences(read.body, (x) => keys.has(claimKey(x))).body };
    if (keys !== undefined && opts.withoutDenied === true && s.body.trim().length === 0)
      continue;
    const byChapter = out.get(s.episodeId) ?? new Map;
    const held = byChapter.get(s.chapter);
    if (held === undefined || ranks(s) > ranks(held) || ranks(s) === ranks(held) && s.createdAt > held.createdAt)
      byChapter.set(s.chapter, s);
    out.set(s.episodeId, byChapter);
  }
  return out;
}
function ranks(s) {
  return (s.kind === "written" ? 2 : 0) + (s.archived ? 0 : 1);
}
function summaryOf(store, id) {
  try {
    const row = store.row(id);
    if (row === undefined || row.type !== "memory" || row.source !== "episode" || row.origin_ref === null)
      return null;
    const meta = JSON.parse(row.meta || "{}");
    const kind = chapterSummaryKind(meta);
    const chapter = meta[SUMMARY_CHAPTER_META];
    if (kind === null || typeof chapter !== "number" || !Number.isInteger(chapter) || chapter < 1)
      return null;
    return { id, episodeId: row.origin_ref, chapter, kind, body: row.body, archived: row.archived === 1, createdAt: row.created_at ?? 0, writtenAt: row.updated_at ?? row.created_at ?? 0 };
  } catch {
    return null;
  }
}
function chaptersCoveredByCopies(store, episodeId) {
  let covered = 0;
  try {
    for (const id of store.list({ type: "memory", source: "episode", originRef: episodeId })) {
      const row = store.row(id);
      if (row === undefined || row.type !== "memory" || row.body.length === 0)
        continue;
      if (chapterSummaryKind(row.meta) !== null)
        continue;
      covered = Math.max(covered, chaptersOf(row.body).length);
    }
  } catch {
    return covered;
  }
  return covered;
}
function automaticSummaryText(chapterText, max = AUTO_SUMMARY_CHARS) {
  const text = readChapterLead(chapterText).rest.trim();
  if (text.length <= max)
    return text;
  const room = text.slice(0, max);
  const sentence = Math.max(room.lastIndexOf(". "), room.lastIndexOf(`.
`), room.lastIndexOf("! "), room.lastIndexOf("? "));
  if (sentence >= max / 2)
    return `${room.slice(0, sentence + 1).trimEnd()} \u2026`;
  const word = room.lastIndexOf(" ");
  return `${(word >= max / 2 ? room.slice(0, word) : room).trimEnd()}\u2026`;
}
function summaryTitle(episodeTitle, chapter) {
  const t = (episodeTitle ?? "").trim();
  if (t.length === 0)
    return;
  return chapter <= 1 ? t : `${t} \u2014 chapter ${String(chapter)}`;
}

// src/core/self/mentions.ts
var MENTION_CUT_REASON = "deleted-mention";
var MENTION_CUT_REVISE_REASON = "cut: what a deleted memory said";
var MENTION_CUT_BODY = "(Cut: it told only of a memory since deleted.)";
var MENTIONS_KEY = "self.mentions";
var MENTIONS_TUNABLES = {
  MIN_WORD_STORE: 100,
  RARE_DF_FLOOR: 3,
  RARE_SHARE: 0.0004,
  KEY_SHARED: 3,
  KEEP_MS: 7 * 24 * 60 * 60 * 1000,
  ITEMS_MAX: 200
};
var NO_MENTIONS = { page: [], summaries: [], handoffs: [], chapters: [], days: [] };
function handoffPlaces(m) {
  const seen = new Map;
  for (const h of m.handoffs)
    if (!seen.has(h.of ?? h.id))
      seen.set(h.of ?? h.id, h);
  return [...seen.values()];
}
function mentionCount(m) {
  return m.page.length + m.summaries.length + handoffPlaces(m).length + m.chapters.length + m.days.length;
}
function surfaceWords(text) {
  const out = [];
  for (const m of text.toLowerCase().replace(/[\u2019\u2018]/g, "'").matchAll(/[\p{L}\p{N}][\p{L}\p{N}'-]*/gu)) {
    const w = m[0].replace(/'s$/, "").replace(/^-+|-+$/g, "");
    if (w.length > 0)
      out.push(w);
  }
  return out;
}
var INDEX_PROBE = ["the", "and"];
var LATIN_WORD = /^[\p{Script=Latin}\p{N}'-]+$/u;
function distinctive(store, text, page) {
  const t = MENTIONS_TUNABLES;
  const byStem = new Map;
  for (const w of surfaceWords(text)) {
    if (!LATIN_WORD.test(w))
      continue;
    const stem = [...contentWords(w)][0];
    if (stem !== undefined && !byStem.has(stem))
      byStem.set(stem, w);
  }
  if (byStem.size < t.KEY_SHARED)
    return new Set;
  let df = new Map;
  let size = 0;
  try {
    size = store.list({ type: "memory", archived: false }).length;
    if (size < t.MIN_WORD_STORE)
      return new Set;
    if (store.docFrequency([...INDEX_PROBE]).size === 0)
      return new Set;
    df = store.docFrequency([...byStem.values()]);
  } catch {
    return new Set;
  }
  const rare = Math.max(t.RARE_DF_FLOOR, Math.ceil(size * t.RARE_SHARE));
  const onPage = page === null ? new Set : contentWords(page);
  const out = new Set;
  for (const [stem, w] of byStem) {
    const held = (df.get(w) ?? 0) - 1 - (onPage.has(stem) ? 1 : 0);
    if (held <= rare)
      out.add(stem);
  }
  return out.size < t.KEY_SHARED ? new Set : out;
}
function mentionMatcher(store, id, doc, page = null) {
  const keys = doc === null ? new Set : distinctive(store, `${doc.title ?? ""}
${doc.body}`, page);
  const title = isChapterRow(store.row(id)) ? null : quotableTitle(doc);
  return (sentence) => {
    if (sentence.includes(id))
      return true;
    if (title !== null && quotesTitle(sentence, title))
      return true;
    if (keys.size === 0)
      return false;
    let key = 0;
    for (const w of contentWords(sentence))
      if (keys.has(w))
        key += 1;
    return key >= MENTIONS_TUNABLES.KEY_SHARED;
  };
}
var TITLE_PHRASE_WORDS = 3;
var TITLE_PHRASE_CHARS = 15;
function quotableTitle(doc) {
  const t = normTitle(doc?.title ?? "");
  if (t.length < TITLE_PHRASE_CHARS || t.split(" ").length < TITLE_PHRASE_WORDS)
    return null;
  return t;
}
function quotesTitle(sentence, title) {
  return ` ${normTitle(sentence)} `.includes(` ${title} `);
}
function keysIn(body, hit) {
  const out = [];
  for (const s of pageClaims(body))
    if (hit(s))
      out.push(claimKey(s));
  return [...new Set(out)];
}
function findMentions(store, id, doc, page, days = []) {
  try {
    const hit = mentionMatcher(store, id, doc, page?.body ?? null);
    const denied = new Set(store.deniedIds());
    const pageKeys = new Set;
    if (page !== null) {
      for (const k of keysIn(page.body, hit))
        pageKeys.add(k);
      if (page.short !== null)
        for (const k of keysIn(page.short.body, hit))
          pageKeys.add(k);
      for (const c of page.trace?.claims ?? [])
        if (c.cites.includes(id))
          pageKeys.add(claimKey(c.text));
    }
    const summaries = [];
    for (const sid of store.list({ type: "memory", source: "episode", archived: false })) {
      if (sid === id || denied.has(sid))
        continue;
      const s = summaryOf(store, sid);
      if (s === null)
        continue;
      const keys = keysIn(s.body, hit);
      if (keys.length === 0)
        continue;
      const row = store.row(sid);
      summaries.push({ id: sid, episodeId: s.episodeId, chapter: s.chapter, date: row?.learned_on ?? "", keys });
    }
    const handoffs = [];
    for (const h of liveHandoffRows(store)) {
      if (h.id === id || denied.has(h.id))
        continue;
      let body = "";
      try {
        body = store.readProse(h.id).body;
      } catch {
        continue;
      }
      const keys = keysIn(body, hit);
      if (keys.length > 0)
        handoffs.push({ id: h.id, scope: h.scope, keys });
    }
    for (const h of store.earlierHandoffs()) {
      if (h.id === id || denied.has(h.id))
        continue;
      try {
        const prose = store.readProse(h.id);
        const keys = keysIn(prose.body, hit);
        const scope = prose.meta[HANDOFF_META_SCOPE];
        if (keys.length > 0)
          handoffs.push({ id: h.id, scope: typeof scope === "string" ? scope : "", keys, of: h.of });
      } catch {
        continue;
      }
    }
    const chapters = [];
    for (const eid of store.list({ type: "episode", archived: false })) {
      if (denied.has(eid))
        continue;
      const row = store.row(eid);
      if (row === undefined || row.superseded_by !== null || row.body.length === 0)
        continue;
      const keys = keysIn(row.body, hit);
      if (keys.length === 0)
        continue;
      chapters.push({ id: eid, date: row.learned_on ?? "", keys });
    }
    const told = [];
    for (const d of days) {
      const keys = keysIn(d.text, hit);
      if (keys.length > 0)
        told.push({ about: d.about, keys });
    }
    let young = false;
    try {
      young = doc !== null && store.list({ type: "memory", archived: false }).length < MENTIONS_TUNABLES.MIN_WORD_STORE;
    } catch {
      young = false;
    }
    return { page: [...pageKeys], summaries, handoffs, chapters, days: told, ...young ? { citationsOnly: true } : {} };
  } catch {
    return NO_MENTIONS;
  }
}
var keyList = (v) => Array.isArray(v) ? v.filter((x) => typeof x === "string") : [];
var keyMap = (v) => {
  const out = {};
  if (typeof v !== "object" || v === null || Array.isArray(v))
    return out;
  for (const [k, x] of Object.entries(v)) {
    const ks = keyList(x);
    if (ks.length > 0)
      out[k] = ks;
  }
  return out;
};
var stamp = (v) => typeof v === "number" && Number.isFinite(v) ? v : null;
function readMentionItems(store) {
  try {
    const raw = store.getMeta(MENTIONS_KEY);
    if (raw === undefined || raw.trim().length === 0)
      return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed))
      return [];
    const out = [];
    for (const x of parsed) {
      if (typeof x !== "object" || x === null)
        continue;
      const r = x;
      if (typeof r["id"] !== "string")
        continue;
      out.push({ id: r["id"], at: stamp(r["at"]) ?? 0, page: keyList(r["page"]), summaries: keyMap(r["summaries"]), handoffs: keyMap(r["handoffs"]), chapters: keyMap(r["chapters"]), days: keyList(r["days"]), cutAt: stamp(r["cutAt"]), settledAt: stamp(r["settledAt"]) });
    }
    return out;
  } catch {
    return [];
  }
}
function writeItems(store, items, now) {
  let kept = items.filter((i) => i.settledAt === null || now - i.settledAt < MENTIONS_TUNABLES.KEEP_MS);
  while (kept.length > MENTIONS_TUNABLES.ITEMS_MAX) {
    const settled = kept.findIndex((i) => i.settledAt !== null);
    if (settled < 0)
      break;
    kept = [...kept.slice(0, settled), ...kept.slice(settled + 1)];
  }
  store.setMeta(MENTIONS_KEY, JSON.stringify(kept));
}
var union = (a, b) => [...new Set([...a, ...b])];
function merged(prev, id, m, now) {
  const summaries = {};
  for (const [k, v] of Object.entries(prev?.summaries ?? {}))
    summaries[k] = [...v];
  for (const s of m.summaries)
    summaries[s.id] = union(summaries[s.id] ?? [], s.keys);
  const handoffs = {};
  for (const [k, v] of Object.entries(prev?.handoffs ?? {}))
    handoffs[k] = [...v];
  for (const h of m.handoffs)
    handoffs[h.id] = union(handoffs[h.id] ?? [], h.keys);
  const chapters = {};
  for (const [k, v] of Object.entries(prev?.chapters ?? {}))
    chapters[k] = [...v];
  for (const c of m.chapters)
    chapters[c.id] = union(chapters[c.id] ?? [], c.keys);
  return {
    id,
    at: prev?.at ?? now,
    page: union(prev?.page ?? [], m.page),
    summaries,
    handoffs,
    chapters,
    days: union(prev?.days ?? [], m.days.flatMap((d) => d.keys)),
    cutAt: prev?.cutAt ?? null,
    settledAt: null
  };
}
var DAY_KEYS_KEY = "self.mentions.days";
var DAY_KEYS_MAX = 2000;
function readDayOwners(store) {
  const out = new Map;
  try {
    const raw = JSON.parse(store.getMeta(DAY_KEYS_KEY) ?? "{}");
    if (typeof raw !== "object" || raw === null || Array.isArray(raw))
      return out;
    for (const [k, v] of Object.entries(raw)) {
      const ids = keyList(v);
      if (ids.length > 0)
        out.set(k, ids);
    }
  } catch {}
  return out;
}
function hiddenDayKeys(store) {
  const owners = readDayOwners(store);
  if (owners.size === 0)
    return new Set;
  let denied;
  try {
    denied = new Set(store.deniedIds());
  } catch {
    return new Set(owners.keys());
  }
  return new Set([...owners].filter(([, ids]) => ids.some((i) => denied.has(i))).map(([k]) => k));
}
function writeDayOwners(store, owners) {
  let entries = [...owners].filter(([, ids]) => ids.length > 0);
  if (entries.length > DAY_KEYS_MAX) {
    const denied = new Set(store.deniedIds());
    const holds = (ids) => ids.some((i) => denied.has(i));
    let over = entries.length - DAY_KEYS_MAX;
    entries = entries.filter(([, ids]) => over > 0 && !holds(ids) ? (over -= 1, false) : true);
  }
  store.setMeta(DAY_KEYS_KEY, JSON.stringify(Object.fromEntries(entries)));
}
function recordMentions(store, id, m, now) {
  const items = readMentionItems(store);
  const at = items.findIndex((i) => i.id === id);
  const prev = at >= 0 ? items[at] : undefined;
  if (prev === undefined && mentionCount(m) === 0)
    return null;
  const item = merged(prev, id, m, now);
  if (at >= 0)
    items.splice(at, 1);
  items.push(item);
  writeItems(store, items, now);
  if (item.days.length > 0) {
    const owners = readDayOwners(store);
    for (const k of item.days)
      owners.set(k, [...new Set([...owners.get(k) ?? [], id])]);
    writeDayOwners(store, owners);
  }
  return item;
}
function recheckEarlierHandoffs(store, now) {
  try {
    const denied = new Set(store.deniedIds());
    const due = (i) => denied.has(i.id) && (i.settledAt === null || now - i.settledAt < MENTIONS_TUNABLES.KEEP_MS);
    const items = readMentionItems(store);
    if (!items.some(due))
      return;
    const texts = [];
    const byKey = new Map;
    const cited = [];
    for (const e of store.earlierHandoffs()) {
      if (denied.has(e.id))
        continue;
      let doc;
      try {
        doc = store.readProse(e.id);
      } catch {
        continue;
      }
      const { body, meta } = doc;
      const at = meta[HANDOFF_META_WRITTEN_AT];
      const n = texts.push({ ...e, writtenAt: typeof at === "number" ? at : store.row(e.id)?.created_at ?? now }) - 1;
      for (const sentence of pageClaims(body)) {
        const key = claimKey(sentence);
        const has = byKey.get(key);
        if (has === undefined)
          byKey.set(key, [n]);
        else
          has.push(n);
        if (sentence.includes("_"))
          cited.push({ text: n, key, sentence });
      }
    }
    if (texts.length === 0)
      return;
    let found = false;
    const next = items.map((i) => {
      if (!due(i))
        return i;
      const erasedAt = store.removalRecord(i.id).find((r) => r.stage === "dark")?.at;
      const until = Math.min(erasedAt ?? Infinity, i.settledAt ?? Infinity);
      const at = {};
      const add = (n, key) => {
        const t = texts[n];
        if (t !== undefined && t.writtenAt < until)
          at[t.id] = union(at[t.id] ?? [], [key]);
      };
      for (const key of new Set([...i.page, ...i.days, ...[i.summaries, i.handoffs, i.chapters].flatMap((m) => Object.values(m).flat())]))
        for (const n of byKey.get(key) ?? [])
          add(n, key);
      for (const c of cited)
        if (c.sentence.includes(i.id))
          add(c.text, c.key);
      if (Object.keys(at).length === 0)
        return i;
      found = true;
      if (i.settledAt !== null)
        return { ...i, page: [], summaries: {}, chapters: {}, handoffs: at, settledAt: null };
      const handoffs = { ...i.handoffs };
      for (const [id, keys] of Object.entries(at))
        handoffs[id] = union(handoffs[id] ?? [], keys);
      return { ...i, handoffs };
    });
    if (found)
      writeItems(store, next, now);
  } catch {}
}
function carryHandoffMentions(store, from, to, now) {
  const waiting = new Set(pendingMentions(store).filter((i) => i.handoffs[from] !== undefined).map((i) => i.id));
  if (waiting.size === 0)
    return;
  writeItems(store, readMentionItems(store).map((i) => waiting.has(i.id) ? { ...i, handoffs: { ...i.handoffs, [to]: i.handoffs[from] ?? [] } } : i), now);
}
function markMentions(store, ids, now, settled) {
  const want = new Set(ids);
  const items = readMentionItems(store).map((i) => want.has(i.id) ? { ...i, cutAt: now, settledAt: settled.has(i.id) ? now : i.settledAt } : i);
  writeItems(store, items, now);
}
function dropMentions(store, id, now) {
  const items = readMentionItems(store);
  const at = items.findIndex((i) => i.id === id);
  const gone = at < 0 ? undefined : items.splice(at, 1)[0];
  if (gone !== undefined)
    writeItems(store, items, now);
  const owners = readDayOwners(store);
  if ([...owners.values()].some((ids) => ids.includes(id))) {
    for (const [k, ids] of owners)
      owners.set(k, ids.filter((x) => x !== id));
    writeDayOwners(store, owners);
  }
  return gone ?? null;
}
function pendingMentions(store) {
  const items = readMentionItems(store).filter((i) => i.settledAt === null);
  if (items.length === 0)
    return [];
  let denied;
  try {
    denied = new Set(store.deniedIds());
  } catch {
    return [];
  }
  return items.filter((i) => denied.has(i.id));
}
function pendingKeys(store) {
  const page = new Set;
  const summaries = new Map;
  const handoffs = new Map;
  const chapters = new Map;
  for (const i of pendingMentions(store)) {
    for (const k of i.page)
      page.add(k);
    for (const [id, ks] of Object.entries(i.summaries))
      summaries.set(id, new Set([...summaries.get(id) ?? [], ...ks]));
    for (const [id, ks] of Object.entries(i.handoffs))
      handoffs.set(id, new Set([...handoffs.get(id) ?? [], ...ks]));
    for (const [id, ks] of Object.entries(i.chapters))
      chapters.set(id, new Set([...chapters.get(id) ?? [], ...ks]));
  }
  return { page, summaries, handoffs, chapters };
}
function holdsKey(body, keys) {
  if (keys.size === 0)
    return false;
  return pageClaims(body).some((s) => keys.has(claimKey(s)));
}
function shownBody(store, rowId, body, pending) {
  try {
    const p = pending ?? pendingKeys(store);
    const keys = p.summaries.get(rowId) ?? p.handoffs.get(rowId) ?? p.chapters.get(rowId);
    return keys === undefined ? body : cutSentences(body, (s) => keys.has(claimKey(s))).body;
  } catch {
    return body;
  }
}
function namedHere(scope, here) {
  if (here === undefined)
    return true;
  const h = here.trim().replace(/\/+$/, "");
  const s = scope.trim().replace(/\/+$/, "");
  return h.length > 0 && (s === h || s.startsWith(`${h}/`));
}
function mentionPlaces(m, opts = {}) {
  const places = handoffPlaces(m);
  const named = places.filter((h) => namedHere(h.scope, opts.here));
  return {
    page: m.page.length,
    summaries: m.summaries.map((s) => ({ chapter: `${s.episodeId}#${String(s.chapter)}`, date: s.date })),
    handoffs: named.map((h) => ({ folder: h.scope.length === 0 ? "" : basename(h.scope) })),
    handoffsElsewhere: places.length - named.length,
    chapters: m.chapters.map((c) => ({ chapter: c.id, date: c.date })),
    days: m.days.map((d) => d.about)
  };
}
var count = (n, one, many) => `${n === 1 ? "one" : String(n)} ${n === 1 ? one : many}`;
function mentionPlacesWords(m, opts = {}) {
  return mentionCount(m) === 0 ? null : placesWords(m, opts.here);
}
function placesWords(m, here) {
  const parts = [];
  if (m.page.length > 0)
    parts.push(`my page (${count(m.page.length, "sentence", "sentences")})`);
  if (m.summaries.length > 0) {
    const shown = m.summaries.slice(0, 3).map((s) => `${s.episodeId}#${String(s.chapter)}${s.date === "" ? "" : `, ${s.date}`}`);
    const more = m.summaries.length - shown.length;
    parts.push(`${count(m.summaries.length, "chapter summary", "chapter summaries")} (${shown.join("; ")}${more > 0 ? `; +${String(more)} more` : ""})`);
  }
  if (m.handoffs.length > 0) {
    const places = handoffPlaces(m);
    const named = places.filter((h) => namedHere(h.scope, here));
    const folders = [...new Set(named.map((h) => h.scope.length === 0 ? "" : basename(h.scope)).filter((f) => f.length > 0))];
    const elsewhere = places.length - named.length;
    const where = [...folders.length === 0 ? [] : [`in ${folders.slice(0, 3).join(", ")}`], ...elsewhere === 0 ? [] : [`${String(elsewhere)} in another folder`]];
    parts.push(`${count(places.length, "handoff", "handoffs")}${where.length === 0 ? "" : ` (${where.join("; ")})`}`);
  }
  if (m.chapters.length > 0) {
    const shown = m.chapters.slice(0, 3).map((c) => `${c.id}${c.date === "" ? "" : `, ${c.date}`}`);
    const more = m.chapters.length - shown.length;
    parts.push(`${m.chapters.length === 1 ? "one journal chapter" : `${String(m.chapters.length)} journal chapters`} (${shown.join("; ")}${more > 0 ? `; +${String(more)} more` : ""})`);
  }
  if (m.days.length > 0) {
    const dates = m.days.map((d) => d.about).slice(0, 3);
    parts.push(m.days.length === 1 ? `the day's-end summary of ${dates[0]}` : `${String(m.days.length)} day's-end summaries (${dates.join(", ")}${m.days.length > 3 ? ", \u2026" : ""})`);
  }
  if (parts.length <= 1)
    return parts.join("");
  return `${parts.slice(0, -1).join(", ")} and ${parts[parts.length - 1]}`;
}
var CUT_VERSIONS_NOTE = "earlier versions of my page, journal, summaries and handoffs keep the old wording until they age out";
var CITATIONS_ONLY_NOTE = "I only looked for places that cite it or quote its title; text that mentions it in other words isn't found yet.";
function mentionWords(m, opts) {
  const said = mentionWordsFound(m, opts);
  if (m.citationsOnly !== true)
    return said;
  return said === null ? CITATIONS_ONLY_NOTE : `${said} ${CITATIONS_ONLY_NOTE}`;
}
function mentionWordsFound(m, opts) {
  if (mentionCount(m) === 0)
    return null;
  const where = placesWords(m, opts.here);
  const when = opts.nightRuns === false ? "when a night next runs (none is set to run now)" : "tonight (up to a day)";
  const days = m.days.length > 0 ? " A day's-end summary isn't rewritten: its sentences stay left out wherever it's read." : "";
  const waits = opts.pageWaits === true ? " My page's sentences wait until last night's page is kept, and stay out of my wake until then." : "";
  return opts.cut ? `It was also mentioned in ${where}: those sentences are cut now (${CUT_VERSIONS_NOTE}), and the next night's writing smooths what's left.${waits}${days}` : `It's also mentioned in ${where}. Those sentences are left out of my wake from now on, and are rewritten without it ${when}; until then the stored text still holds them.${days} ${opts.ask ?? 'Say "remove it now"'} to cut them at once.`;
}
function undoMentionWords(item) {
  if (item === null)
    return null;
  return item.cutAt !== null || item.settledAt !== null ? `What was already cut from my page, journal, summaries or handoffs because of it isn't put back (${CUT_VERSIONS_NOTE}).` : "Tonight's rewrite of the text that mentions it is off.";
}

export { OWN_PLUMBING_META_KEY, ownPlumbingCue, ownPlumbingNote, MENTION_CUT_REASON, MENTION_CUT_REVISE_REASON, MENTION_CUT_BODY, NO_MENTIONS, mentionCount, findMentions, readMentionItems, hiddenDayKeys, recordMentions, recheckEarlierHandoffs, carryHandoffMentions, markMentions, dropMentions, pendingMentions, pendingKeys, holdsKey, shownBody, mentionPlaces, mentionPlacesWords, mentionWords, undoMentionWords, SUMMARY_DUPLICATE_REASON, SUMMARY_CHAPTER_META, chapterSummaries, summaryOf, chaptersCoveredByCopies, automaticSummaryText, summaryTitle };
