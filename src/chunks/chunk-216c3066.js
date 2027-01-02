// @bun
import {
  redactSecrets
} from "./chunk-2a101a31.js";
import {
  ACCOMMODATION_SOURCE,
  CURSOR_PREFIX,
  MARKER_PREFIX,
  MARKER_UNSET,
  MERGE_ARCHIVE_REASON,
  MERGE_RECORD_PREFIX,
  PROMOTION_RECORD_PREFIX,
  PRUNE_ARCHIVE_REASON,
  PRUNE_RECORD_PREFIX,
  TUNABLES as TUNABLES2,
  shouldSpawn
} from "./chunk-3400e54b.js";
import {
  hashText
} from "./chunk-797d98c2.js";
import {
  IDENTITY_ABOUT_MARKS,
  IDENTITY_KINDS,
  LATER_FEELING_SOURCES,
  PLAN_STATUSES,
  defaultStrength,
  isCardFact,
  isReaderHostRow,
  recurrenceOfRow
} from "./chunk-f6b7d8de.js";
import {
  CLAIMS_ERA_CUTOFF_KEY,
  NEVER_CHANGES,
  SELF_PAGE_ROLE_SPELLED,
  TUNABLES,
  band,
  bandMove,
  consolidationEligibility,
  coreDoorMode,
  coreDoorSupport,
  coreFeeling,
  daysUntilBelow,
  decayAnchor,
  dedupVerdict,
  isChapterSummary,
  isSelfRelevantFeeling,
  kindPhysics,
  nextChangeDay,
  openDb,
  pressureAt,
  promote,
  promotionEligibility,
  pruneVerdict,
  reachExempt,
  reinforcedDays,
  rep,
  rowToPhysics,
  sal,
  strength,
  supersededResolvable,
  symmetryCheck,
  todayIn
} from "./chunk-04a2ee62.js";

// src/core/sleep/types.ts
var PHASES = [
  "clock",
  "decay",
  "consolidate",
  "prune",
  "fade",
  "births",
  "tags",
  "interfere",
  "close",
  "dedup",
  "links",
  "versions",
  "briefing",
  "log"
];

class CycleKilled extends Error {
  phase;
  stage;
  index;
  constructor(step) {
    super(`CYCLE_KILLED ${step.phase}/${step.stage}`);
    this.name = "CycleKilled";
    this.phase = step.phase;
    this.stage = step.stage;
    this.index = step.index;
  }
}
var CYCLE_PARTIAL = Symbol.for("counterparts.sleep.cyclePartial");
function attachCyclePartial(err, partial) {
  if (err === null || typeof err !== "object" && typeof err !== "function")
    return;
  try {
    Object.defineProperty(err, CYCLE_PARTIAL, {
      value: partial,
      enumerable: false,
      configurable: true
    });
  } catch {}
}
function cyclePartial(err) {
  if (err === null || typeof err !== "object" && typeof err !== "function")
    return null;
  const v = err[CYCLE_PARTIAL];
  return v === undefined ? null : v;
}
var BAND_TRANSITION_EVENT = "band.transition";
var BAND_TRANSITION_FIELDS = ["kind", "from", "to", "direction", "site", "cause"];
function bandTransitionKey(t) {
  return `${BAND_TRANSITION_EVENT}:${t.id}:${t.day}:${t.from}:${t.to}`;
}
function recordBandTransition(ctx, t) {
  ctx.event("sleep.band.moved", t.id, {
    kind: t.kind,
    from: t.from,
    to: t.to,
    direction: t.direction,
    site: t.site,
    cause: t.cause,
    day: t.day
  });
  if (!ctx.apply)
    return;
  ctx.store.appendEvent?.({
    name: BAND_TRANSITION_EVENT,
    day: t.day,
    ref: t.id,
    dedupKey: bandTransitionKey(t),
    payload: { kind: t.kind, from: t.from, to: t.to, direction: t.direction, site: t.site, cause: t.cause }
  });
}
function emptyOutcome() {
  return { examined: 0, changed: 0, skipped: {}, budgetExhausted: false, skippedForBudget: 0 };
}
function isJournal(row) {
  return row.type === "episode";
}
function isSchemaRow(row) {
  return row.type === "schema";
}
function isJournalCopy(row) {
  return row.type === "memory" && row.source === "episode" && row.origin_ref !== null && row.origin_ref.length > 0 && !isChapterSummary(row);
}
var HANDOFF_SHAPE = { role: "handoff", kind: "place", writtenDay: "writtenDay", lifeDays: 14 };
function isHandoffRow(row) {
  if (row.type !== "schema" || row.kind !== HANDOFF_SHAPE.kind || !row.meta.includes(HANDOFF_SHAPE.role))
    return false;
  try {
    const meta = JSON.parse(row.meta);
    return meta !== null && typeof meta === "object" && meta.role === HANDOFF_SHAPE.role;
  } catch {
    return false;
  }
}
function isLiveHandoffRow(row, day) {
  if (!isHandoffRow(row))
    return false;
  try {
    const written = JSON.parse(row.meta)[HANDOFF_SHAPE.writtenDay];
    return typeof written === "number" && Number.isFinite(written) && HANDOFF_SHAPE.lifeDays - (day - written) > 0;
  } catch {
    return false;
  }
}
function isSelfPageRow(row) {
  if (row.type !== "schema" || row.kind !== "self" || !row.meta.includes(SELF_PAGE_ROLE_SPELLED))
    return false;
  try {
    const meta = JSON.parse(row.meta);
    return meta !== null && typeof meta === "object" && meta.role === SELF_PAGE_ROLE_SPELLED;
  } catch {
    return false;
  }
}
function isEntityCard(row) {
  if (row.type !== "schema")
    return false;
  try {
    const meta = JSON.parse(row.meta);
    return meta !== null && typeof meta === "object" && meta.role === "entity";
  } catch {
    return false;
  }
}
function isBeliefRow(row) {
  if (row.type !== "schema" || !row.meta.includes('"belief"'))
    return false;
  try {
    const meta = JSON.parse(row.meta);
    return meta !== null && typeof meta === "object" && meta.role === "belief";
  } catch {
    return false;
  }
}
function countSkip(out, reason, n = 1) {
  out.skipped[reason] = (out.skipped[reason] ?? 0) + n;
}

// src/core/sleep/markers.ts
function markerKey(phase) {
  return `${MARKER_PREFIX}${phase}`;
}
function readMarker(store, phase) {
  const raw = store.getMeta(markerKey(phase));
  if (raw === undefined)
    return { day: MARKER_UNSET, health: "unset" };
  const n = Number(raw);
  if (!Number.isFinite(n) || !Number.isInteger(n) || n < MARKER_UNSET) {
    return { day: MARKER_UNSET, health: "torn", raw };
  }
  return { day: n, health: "ok" };
}
function markerDue(marker, day, cadence = 1) {
  if (marker === MARKER_UNSET)
    return "due";
  if (day <= marker)
    return "already-done-today";
  return day - marker >= cadence ? "due" : "not-due-this-cadence";
}
function advanceMarker(store, phase, day) {
  const current = readMarker(store, phase);
  if (current.health === "ok" && day <= current.day)
    return current.day;
  store.setMeta(markerKey(phase), String(day));
  return day;
}
function cursorKey(phase) {
  return `${CURSOR_PREFIX}${phase}`;
}
function readCursor(store, phase) {
  const raw = store.getMeta(cursorKey(phase));
  return raw === undefined || raw.length === 0 ? null : raw;
}
function writeCursor(store, phase, id) {
  store.setMeta(cursorKey(phase), id);
}
function resumeIndex(ids, cursor) {
  if (cursor === null || ids.length === 0)
    return 0;
  let lo = 0;
  let hi = ids.length;
  while (lo < hi) {
    const mid = lo + hi >>> 1;
    if (ids[mid] <= cursor)
      lo = mid + 1;
    else
      hi = mid;
  }
  return lo === ids.length ? 0 : lo;
}
function cadenceFor(phase, override) {
  const custom = override?.[phase];
  return custom !== undefined && custom > 0 ? custom : TUNABLES2.CADENCE[phase];
}
function budgetFor(phase, override) {
  const custom = override?.[phase];
  return custom !== undefined && custom >= 0 ? custom : TUNABLES2.BUDGETS[phase];
}

// src/core/sleep/consolidate.ts
var CONSOLIDATE_PHASE = "consolidate";
var CONSOLIDATION_SKIPS = [
  "archived",
  "removed",
  "journal",
  "not-legacy",
  "already-consolidated",
  "born-today",
  "below-semantic-floor"
];
function promotionRecordKey(id) {
  return `${PROMOTION_RECORD_PREFIX}${id}`;
}
var PROMOTION_SHADOW_EVENT = "promotion.shadow";
var PROMOTION_SHADOW_SLEEP_EVENT = "promotion.shadow.sleep";
var SHADOW_MARK_PREFIX = "sleep.shadow.";
function readShadowMark(store, id) {
  const raw = store.getMeta(`${SHADOW_MARK_PREFIX}${id}`);
  if (raw === undefined)
    return {};
  try {
    const v = JSON.parse(raw);
    return typeof v === "object" && v !== null ? v : {};
  } catch {
    return {};
  }
}
function runShadow(ctx, asked, lanes) {
  const { store, day } = ctx;
  const line = TUNABLES.CORE_SUPPORT_LINE;
  const byId = new Map(asked.map((a) => [a.id, a]));
  const yes = asked.filter((a) => a.eligible).sort((a, b) => b.strength - a.strength || (a.id < b.id ? -1 : 1));
  const would = yes.slice(0, TUNABLES2.CORE_MAX_PER_SLEEP);
  const promotedTonight = new Map(lanes.map((r) => [r.id, r]));
  const wouldIds = new Set(would.map((a) => a.id));
  const supportOf = (sup) => ({
    level: sup?.level ?? 0,
    line,
    days: sup?.days ?? 0,
    sum: sup?.support ?? 0,
    filings: (sup?.filings ?? []).map((f) => ({ memoryId: f.memoryId, route: f.route, day: f.day, session: f.session, weight: f.weight }))
  });
  const mark = (id, next) => {
    if (ctx.apply)
      store.setMeta(`${SHADOW_MARK_PREFIX}${id}`, JSON.stringify(next));
  };
  const row = (id, kind, extra) => {
    if (!ctx.apply)
      return;
    store.appendEvent?.({
      name: PROMOTION_SHADOW_EVENT,
      day,
      ref: id,
      dedupKey: `${PROMOTION_SHADOW_EVENT}.${kind}.${id}`,
      payload: { memory: id, kind, day, ...supportOf(byId.get(id)?.support), ...extra }
    });
  };
  let overlap = 0;
  let wouldPromote = 0;
  let wouldHold = 0;
  let caughtUp = 0;
  for (const a of would) {
    const was = readShadowMark(store, a.id);
    if (a.held) {
      caughtUp += 1;
      mark(a.id, { ...was, caughtUp: day });
      continue;
    }
    if (promotedTonight.has(a.id))
      overlap += 1;
    else {
      wouldPromote += 1;
      row(a.id, "wouldPromote", {});
    }
    mark(a.id, { ...was, admitted: day });
  }
  for (const r of lanes) {
    if (wouldIds.has(r.id))
      continue;
    const was = readShadowMark(store, r.id);
    if (was.admitted !== undefined)
      continue;
    wouldHold += 1;
    row(r.id, "wouldHold", { lane: r.lane, reflectionOnly: r.reflectionOnly });
    mark(r.id, { ...was, held: day });
  }
  const counts = { lanes: lanes.length, support: would.length, overlap, wouldPromote, wouldHold, caughtUp, considered: asked.length };
  if (ctx.apply && (asked.length > 0 || lanes.length > 0))
    store.appendEvent?.({ name: PROMOTION_SHADOW_SLEEP_EVENT, day, payload: { day, ...counts, line } });
  return counts;
}
function isThePage(store, id) {
  try {
    return store.read(id).doc.meta["role"] === "page";
  } catch {
    return false;
  }
}
function ownerNames(store) {
  const out = [];
  for (const id of store.list({ type: "schema", kind: "self", archived: false })) {
    try {
      const meta = store.read(id).doc.meta;
      if (meta["role"] !== "entity")
        continue;
      const add = (v) => {
        if (typeof v === "string" && v.trim().length >= 2)
          out.push(v.trim().toLowerCase());
      };
      add(meta["name"]);
      const aliases = meta["aliases"];
      if (Array.isArray(aliases))
        for (const a of aliases)
          add(a);
    } catch {
      continue;
    }
  }
  return [...new Set(out)];
}
function names(text, owner) {
  const lower = text.toLowerCase();
  for (const n of owner) {
    const escaped = n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    if (new RegExp(`(^|[^\\p{L}\\p{N}])${escaped}($|[^\\p{L}\\p{N}])`, "u").test(lower))
      return true;
  }
  return false;
}
function aboutMe(store, row, owner) {
  return identityBlock(store, row) === null;
}
function identityBlock(store, row, opts = {}) {
  const mark = aboutMark(store, row);
  const unmarkedOk = opts.unmarkedPasses === true && (mark === null || mark === undefined);
  if (!unmarkedOk && (typeof mark !== "string" || !IDENTITY_ABOUT_MARKS.includes(mark)))
    return "not-about-me-or-us";
  if (!IDENTITY_KINDS.includes(row.kind))
    return "not-a-core-kind";
  if (isPlan(store, row))
    return "a-plan";
  return null;
}
function isPlan(store, row) {
  let status = row.status;
  if (status === undefined) {
    try {
      status = store.row?.(row.id)?.status ?? null;
    } catch {
      status = null;
    }
  }
  return typeof status === "string" && PLAN_STATUSES.includes(status);
}
function aboutMark(store, row) {
  if (row.about !== undefined)
    return row.about;
  try {
    return store.read(row.id).about ?? null;
  } catch {
    return;
  }
}
function selfRelevantFeeling(store, row, acceptsReflected) {
  if (!IDENTITY_KINDS.includes(row.kind) || store.feelingsFor === undefined)
    return false;
  if (aboutMark(store, row) !== null || isPlan(store, row))
    return false;
  try {
    const rows = store.feelingsFor(row.id);
    if (acceptsReflected && !latestFeelings(rows).some((f) => feelingIsStrong(f)))
      return false;
    return rows.some((f) => f.whose === "self" && feelingIsStrong(f) && (f.source === null || f.source === "session" || LATER_FEELING_SOURCES.includes(f.source) && acceptsReflected) && isSelfRelevantFeeling(f.emotion, f.other_word));
  } catch {
    return false;
  }
}
var RECORDED_LATER = ["dream", ...LATER_FEELING_SOURCES];
function latestFeelings(rows) {
  const later = rows.filter((f) => RECORDED_LATER.includes(f.source));
  if (later.length === 0)
    return rows;
  const newest = Math.max(...later.map((f) => f.created_at ?? 0));
  return later.filter((f) => (f.created_at ?? 0) === newest);
}
function feelingIsStrong(f) {
  if (!(f.strength >= 0))
    return false;
  if (f.strength >= TUNABLES.CORE_FAST_FEELING)
    return true;
  const ownDefault = defaultStrength(f.core, f.emotion, f.other_word ?? null);
  return f.strength >= TUNABLES.CORE_FAST_RELATIVE_FLOOR && f.strength - ownDefault >= TUNABLES.CORE_FAST_ABOVE_DEFAULT - 0.000000001;
}
function stronglyFelt(store, id, acceptsReflected) {
  if (store.feelingsFor === undefined)
    return false;
  try {
    const rows = store.feelingsFor(id);
    if (acceptsReflected)
      return latestFeelings(rows).some((f) => feelingIsStrong(f));
    return rows.some((f) => !LATER_FEELING_SOURCES.includes(f.source) && feelingIsStrong(f));
  } catch {
    return false;
  }
}
function laterFeelingCarriers(store, id) {
  if (store.feelingsFor === undefined)
    return;
  try {
    const rows = store.feelingsFor(id);
    const out = [];
    for (const src of LATER_FEELING_SOURCES) {
      if (src !== "reflection" && src !== "awake")
        continue;
      if (rows.some((f) => f.source === src && feelingIsStrong(f)))
        out.push(src);
    }
    return out.length === 0 ? undefined : out;
  } catch {
    return;
  }
}
function laterFeelingWasReflections(rec) {
  if (rec.feelingRecordedLater !== true)
    return false;
  const by = rec.feelingRecordedLaterBy;
  return !Array.isArray(by) || by.includes("reflection");
}
function laterFeelingWasAwake(rec) {
  const by = rec.feelingRecordedLaterBy;
  return rec.feelingRecordedLater === true && Array.isArray(by) && by.includes("awake");
}
function namesOwner(store, row, owner) {
  if (row.kind !== "person" || owner.length === 0)
    return false;
  try {
    const doc = store.read(row.id).doc;
    const meta = doc.meta;
    const fields = [doc.title ?? "", doc.body, String(meta["name"] ?? ""), String(meta["entity"] ?? "")];
    return fields.some((f) => f.length > 0 && names(f, owner));
  } catch {
    return false;
  }
}
var REFLECTED_FEELING_KEY = "core.fast.acceptsReflectedFeeling";
function acceptsReflectedFeeling(store) {
  const v = store.getMeta(REFLECTED_FEELING_KEY);
  if (v === "1" || v === "true" || v === "on")
    return true;
  if (v === "0" || v === "false" || v === "off")
    return false;
  return TUNABLES.CORE_FAST_ACCEPTS_REFLECTED_FEELING;
}
var SLOT_WALK_MAX = 12;
function slotOf(store, id) {
  const out = [id];
  if (store.contradictionsOf === undefined)
    return out;
  const seen = new Set(out);
  for (let i = 0;i < out.length && out.length < SLOT_WALK_MAX; i++) {
    let pairs = [];
    try {
      pairs = store.contradictionsOf([out[i]]).get(out[i]) ?? [];
    } catch {
      pairs = [];
    }
    for (const p of pairs) {
      const sameThing = p.state === "settled" && p.how === "changed";
      if (!sameThing)
        continue;
      for (const other of [p.a, p.b]) {
        if (seen.has(other) || out.length >= SLOT_WALK_MAX)
          continue;
        seen.add(other);
        const r = store.row(other);
        if (r === undefined || r.archived === 1)
          continue;
        out.push(other);
      }
    }
  }
  return out;
}
var RECURRENCE_SOURCES = {
  awake: { weight: 1, anchors: true },
  reflection: { weight: 1, anchors: true },
  engaged: { weight: TUNABLES.ENGAGED_RECURRENCE_WEIGHT, anchors: true },
  shown: { weight: TUNABLES.SHOWN_RECURRENCE_WEIGHT, anchors: false },
  ontopic: { weight: TUNABLES.ONTOPIC_RECURRENCE_WEIGHT, anchors: false }
};
function isFoldRow(row) {
  if (row.source !== "dreamed" || typeof row.meta !== "string" || !row.meta.includes('"fold"'))
    return false;
  try {
    return JSON.parse(row.meta)["fold"] === true;
  } catch {
    return false;
  }
}
var NOT_REENCODING = new Set(["dreamed", "reflection"]);
function coreRecurrence(store, id, day) {
  const walk = slotEvidence(store, id);
  const evidence = [];
  let anchored = false;
  for (const e of walk.items) {
    if (e.source === REENCODED) {
      evidence.push({ day: e.day, weight: 1, session: e.session });
      continue;
    }
    const kind = RECURRENCE_SOURCES[e.source];
    if (kind === undefined)
      continue;
    if (e.member === id && kind.anchors)
      anchored = true;
    evidence.push({ day: e.day, weight: kind.weight, session: e.session });
  }
  const earlier = walk.earlier;
  const from = day - TUNABLES.CORE_SLOW_WINDOW_DAYS;
  const byDay = new Map;
  const sessions = new Set;
  const namedDays = new Set;
  let lastEver = null;
  for (const e of evidence) {
    if (e.day > day)
      continue;
    lastEver = lastEver === null ? e.day : Math.max(lastEver, e.day);
    if (e.day <= from)
      continue;
    byDay.set(e.day, Math.max(byDay.get(e.day) ?? 0, e.weight));
    if (e.session !== null) {
      sessions.add(e.session);
      namedDays.add(e.day);
    }
  }
  let unnamed = 0;
  for (const d of byDay.keys())
    if (!namedDays.has(d))
      unnamed += 1;
  const days = [...byDay.keys()];
  let total = 0;
  let full = 0;
  for (const w of byDay.values()) {
    total += w;
    if (w >= 1)
      full += 1;
  }
  return {
    days: Math.round(total * 1000) / 1000,
    fullDays: full,
    sessions: sessions.size + unnamed,
    first: days.length === 0 ? null : Math.min(...days),
    last: days.length === 0 ? null : Math.max(...days),
    anchored,
    lastEver,
    ...earlier ? { earlier: true } : {}
  };
}
var REENCODED = "(reencoded)";
function slotEvidence(store, id) {
  const members = slotOf(store, id);
  const rows = members.map((m) => ({ id: m, row: store.row(m) }));
  let earlier = false;
  try {
    earlier = (store.contradictionsOf?.([id]).get(id) ?? []).some((p) => p.state === "settled" && p.how === "changed" && p.over === id);
  } catch {
    earlier = false;
  }
  let firstBorn = null;
  for (const { id: m, row } of rows) {
    if (row === undefined)
      continue;
    const r = rows.find((x) => x.id === firstBorn)?.row;
    if (firstBorn === null || r === undefined || row.birth_day < r.birth_day || row.birth_day === r.birth_day && (row.created_at ?? 0) < (r.created_at ?? 0))
      firstBorn = m;
  }
  let foldAt = null;
  for (const { row } of rows) {
    if (row === undefined || !isFoldRow(row))
      continue;
    const at = row.created_at ?? 0;
    if (foldAt === null || at < foldAt.at)
      foldAt = { at, day: row.birth_day };
  }
  const beforeFold = (row) => foldAt !== null && !isFoldRow(row) && (row.created_at ?? 0) < foldAt.at;
  const items = [];
  for (const { id: m, row } of rows) {
    if (row === undefined)
      continue;
    const folded = beforeFold(row);
    let returns = [];
    try {
      returns = store.returnsOf?.(m) ?? [];
    } catch {
      returns = [];
    }
    for (const r of returns) {
      if (typeof r.day !== "number")
        continue;
      if (folded && foldAt !== null && (typeof r.at === "number" ? r.at < foldAt.at : r.day <= foldAt.day))
        continue;
      items.push({ member: m, day: r.day, source: r.source, session: r.session ?? null, at: typeof r.at === "number" ? r.at : null });
    }
    if (m !== firstBorn && !folded && !NOT_REENCODING.has(row.source ?? "")) {
      items.push({ member: m, day: row.birth_day, source: REENCODED, session: row.origin_session ?? null, at: row.created_at ?? null });
    }
  }
  const first = rows.find((x) => x.id === firstBorn)?.row;
  return { items, earlier, bornDay: first === undefined ? null : first.birth_day };
}
var CORE_SUPPORT_ROUTE = {
  awake: "return",
  engaged: "return",
  reflection: "found",
  [REENCODED]: "reencoded"
};
function coreSupportFor(store, id, day, feeling) {
  const walk = slotEvidence(store, id);
  const picked = walk.items.filter((e) => e.day <= day && CORE_SUPPORT_ROUTE[e.source] !== undefined).sort((a, b) => a.day - b.day || (a.at ?? 0) - (b.at ?? 0) || (a.member < b.member ? -1 : a.member > b.member ? 1 : 0));
  const filings = picked.map((e) => ({
    memoryId: e.member,
    stance: "support",
    route: CORE_SUPPORT_ROUTE[e.source],
    day: e.day,
    bornDay: e.day,
    session: e.session,
    scope: null,
    feeling
  }));
  return coreDoorSupport(filings, { earlier: walk.earlier, bornDay: walk.bornDay });
}
function coreContextFor(store, row, day, opts = {}) {
  const reflected = opts.acceptsReflectedFeeling ?? acceptsReflectedFeeling(store);
  const about = aboutMe(store, row);
  const recognized = !about && selfRelevantFeeling(store, row, reflected);
  const candidate = about || recognized;
  const felt = candidate && stronglyFelt(store, row.id, reflected);
  const recurrence = candidate ? coreRecurrence(store, row.id, day) : undefined;
  const support = candidate && coreDoorMode() === "on" ? coreSupportOf(store, row.id, day, reflected) : undefined;
  return {
    aboutMe: about,
    ...recurrence === undefined ? {} : { recurrence },
    ...support === undefined ? {} : { support },
    ...recognized ? { selfRelevantFeeling: true } : {},
    ...felt ? { stronglyFelt: true } : {},
    demoted: candidate ? store.coreDemoted?.(row.id) ?? false : false,
    acceptsReflectedFeeling: reflected,
    ...reflected || !candidate ? {} : { organicReturnDay: lastOrganicReturnDay(store, row.id) },
    day
  };
}
function coreSupportOf(store, id, day, acceptsReflected) {
  const row = store.row(id);
  const feeling = row === undefined ? 0 : coreFeeling(rowToPhysics(row), acceptsReflected);
  return coreSupportFor(store, id, day, feeling);
}
function runConsolidate(ctx) {
  const out = emptyOutcome();
  for (const skip of CONSOLIDATION_SKIPS)
    out.skipped[skip] = 0;
  const promotionBlocked = {};
  const consolidated = [];
  const promoted = [];
  const reconsidering = [];
  const reaffirmed = [];
  const block = (reason) => {
    promotionBlocked[reason] = (promotionBlocked[reason] ?? 0) + 1;
    countSkip(out, `promotion:${reason}`);
  };
  const { store, day } = ctx;
  const denied = new Set(store.deniedIds());
  const ids = store.list();
  const reflected = acceptsReflectedFeeling(store);
  const start = resumeIndex(ids, readCursor(store, CONSOLIDATE_PHASE));
  let visited = 0;
  let stoppedAt = null;
  const eligible = [];
  const shadow = coreDoorMode() === "shadow";
  const asked = [];
  const askSupport = (id, p, laneCtx, held) => {
    if (!laneCtx.aboutMe && laneCtx.selfRelevantFeeling !== true)
      return;
    const unpromoted = held ? { ...p, promotedIdentity: false } : p;
    const support = coreSupportOf(store, id, day, reflected);
    const v = promotionEligibility(unpromoted, { ...laneCtx, support }, true);
    asked.push({ id, support, eligible: v.eligible && v.lane === "support", strength: strength(unpromoted, day), held });
  };
  while (visited < ids.length) {
    if (out.examined >= ctx.budget) {
      out.budgetExhausted = true;
      out.skippedForBudget = ids.length - visited;
      break;
    }
    const id = ids[(start + visited) % ids.length];
    const index = visited + 1;
    visited += 1;
    stoppedAt = id;
    const row = store.row(id);
    if (row === undefined)
      continue;
    if (denied.has(id)) {
      countSkip(out, "removed");
      continue;
    }
    if (row.archived === 1) {
      countSkip(out, "archived");
      continue;
    }
    if (isJournal(row)) {
      countSkip(out, "journal");
      continue;
    }
    out.examined += 1;
    let p = rowToPhysics(row);
    const eligibility = consolidationEligibility(p, day);
    if (!eligibility.eligible) {
      countSkip(out, eligibility.reason);
    } else {
      if (ctx.apply)
        store.updatePhysics(id, { consolidated: true });
      p = { ...p, consolidated: true };
      consolidated.push(id);
      out.changed += 1;
      ctx.event("sleep.consolidated", id, { kind: p.kind, day });
      ctx.step("item", { index, id });
    }
    if (row.type === "schema" && row.kind === "self" && isThePage(store, id)) {
      block("self-page");
      continue;
    }
    if (isBeliefRow(row)) {
      block("a-belief");
      continue;
    }
    if (row.source === "told") {
      block("told");
      continue;
    }
    if (isReaderHostRow(row)) {
      block("reader-self-note");
      continue;
    }
    if (p.promotedIdentity) {
      block("already-identity");
      if (shadow) {
        const mk = readShadowMark(store, id);
        if (mk.held !== undefined && mk.caughtUp === undefined)
          askSupport(id, p, coreContextFor(store, row, day, { acceptsReflectedFeeling: reflected }), true);
      }
      const w = weighCore(store, row, day);
      if (w !== null) {
        if (ctx.apply)
          store.appendCoreEvent?.({ memoryId: id, action: w.action, day, reason: w.reason, actor: "sleep" });
        if (w.action === "reconsidering")
          reconsidering.push({ id, reason: w.reason });
        else
          reaffirmed.push(id);
        ctx.event(w.action === "reconsidering" ? "sleep.core.reconsidering" : "sleep.core.reaffirmed", id, { reason: w.reason, day });
      }
      continue;
    }
    const laneCtx = coreContextFor(store, row, day, { acceptsReflectedFeeling: reflected });
    const outcome = promote(p, day, laneCtx);
    if (shadow) {
      const mk = readShadowMark(store, id);
      if (mk.admitted === undefined)
        askSupport(id, p, laneCtx, false);
    }
    if (!outcome.promoted || outcome.crossing === null) {
      for (const reason of outcome.verdict.blockedBy)
        block(reason);
      continue;
    }
    eligible.push({ id, index, crossing: outcome.crossing, strength: strength(p, day), physics: p });
  }
  eligible.sort((a, b) => b.strength - a.strength || (a.id < b.id ? -1 : 1));
  const cap = TUNABLES2.CORE_MAX_PER_SLEEP;
  for (const [i, e] of eligible.entries()) {
    if (i >= cap) {
      block("cap");
      continue;
    }
    const sources = returnSourcesOf(store, e.id);
    const door = coreDoorMode() === "on";
    const closed = reflected ? promotionEligibility(e.physics, {
      aboutMe: true,
      day,
      acceptsReflectedFeeling: false,
      stronglyFelt: stronglyFelt(store, e.id, false),
      ...door ? { support: coreSupportOf(store, e.id, day, false) } : {}
    }) : null;
    const later = closed !== null && (door ? closed.support?.met !== true : !closed.fast.met && !closed.slow.met);
    const by = later ? laterFeelingCarriers(store, e.id) : undefined;
    const record = {
      id: e.id,
      ...e.crossing,
      returnSources: sources,
      reflectionOnly: sources.reflection > 0 && sources.awake === 0,
      feelingRecordedLater: later,
      ...by === undefined ? {} : { feelingRecordedLaterBy: by }
    };
    if (ctx.apply) {
      store.setMeta(promotionRecordKey(e.id), JSON.stringify(record));
      store.appendEvent?.({
        name: record.event,
        day,
        ref: e.id,
        dedupKey: promotionRecordKey(e.id),
        payload: { ...record }
      });
      store.appendCoreEvent?.({ memoryId: e.id, action: "promoted", day, lane: record.lane, actor: "sleep" });
      store.updatePhysics(e.id, { promotedIdentity: true });
      store.setBand(e.id, "identity", day);
    }
    promoted.push(record);
    out.changed += 1;
    ctx.event("sleep.promoted", e.id, {
      kind: record.kind,
      lane: record.lane,
      intensity: record.intensity,
      returnDays: record.returnDays,
      day
    });
    ctx.step("item", { index: e.index, id: e.id });
  }
  if (ctx.apply && stoppedAt !== null)
    writeCursor(store, CONSOLIDATE_PHASE, stoppedAt);
  if (shadow)
    runShadow(ctx, asked, promoted);
  return { ...out, consolidated, promoted, reconsidering, reaffirmed, promotionBlocked };
}
function lastOrganicReturnDay(store, id) {
  let last = null;
  try {
    for (const r of store.returnsOf?.(id) ?? []) {
      if (r.source === "awake" && typeof r.day === "number" && (last === null || r.day > last))
        last = r.day;
    }
  } catch {}
  return last;
}
function returnSourcesOf(store, id) {
  let awake = 0;
  let reflection = 0;
  try {
    for (const r of store.returnsOf?.(id) ?? []) {
      if (r.source === "awake")
        awake += 1;
      else if (r.source === "reflection")
        reflection += 1;
    }
  } catch {}
  return { awake, reflection };
}

// src/core/sleep/core-standing.ts
function reconsiderWords(reason) {
  switch (reason) {
    case "not-about-me-or-us":
      return "it is not marked about me or about us";
    case "not-a-core-kind":
      return "it is a fact, a skill or a place, not who I am";
    case "a-plan":
      return "it is a plan (planned, proposed or asked), not who I am";
    case "no-recurrence":
      return `it has not come back in ${String(TUNABLES2.CORE_QUIET_DAYS)} lived days`;
    default:
      return "it was flagged for a decision";
  }
}
function keptByDecision(store, id, standing) {
  if (store.coreEvents === undefined)
    return standing?.action === "reaffirmed" && standing.actor !== "sleep";
  try {
    for (const e of store.coreEvents({ memoryId: id, limit: 200 })) {
      if (e.action === "promoted" || e.action === "demoted")
        return false;
      if (e.action === "reaffirmed" && e.actor !== "sleep")
        return true;
    }
  } catch {
    return false;
  }
  return false;
}
function weighCore(store, row, day) {
  const standing = store.coreStanding?.(row.id);
  const flagged = standing?.action === "reconsidering";
  const block = identityBlock(store, row, { unmarkedPasses: true });
  const rec = coreRecurrence(store, row.id, day);
  if (flagged) {
    const reason = standing.reason;
    if (reason === "no-recurrence")
      return rec.lastEver !== null && rec.lastEver > standing.day ? { action: "reaffirmed", reason: "cause-gone" } : null;
    return block === null ? { action: "reaffirmed", reason: "cause-gone" } : null;
  }
  const kept = keptByDecision(store, row.id, standing);
  if (block !== null && !kept)
    return { action: "reconsidering", reason: block };
  const since = Math.max(rec.lastEver ?? -Infinity, standing !== undefined && standing.action !== "demoted" ? standing.day : -Infinity, row.band_day, row.birth_day);
  if (day - since >= TUNABLES2.CORE_QUIET_DAYS)
    return { action: "reconsidering", reason: "no-recurrence" };
  return null;
}
function retiredByReflection(store, id) {
  try {
    for (const e of store.coreEvents({ memoryId: id, limit: 200 })) {
      if (e.action === "promoted")
        return false;
      if (e.action === "demoted")
        return e.actor === "reflection";
    }
  } catch {
    return false;
  }
  return false;
}
function keepCore(store, input) {
  if (store.observer)
    return { ok: false, reason: "observer" };
  const why = redactSecrets(input.why).trim();
  if (why.length === 0)
    return { ok: false, reason: "reason-required" };
  const row = store.row(input.id);
  if (row === undefined)
    return { ok: false, reason: "unknown-id" };
  const day = input.day ?? store.livedDay();
  if (row.promoted_identity !== 1) {
    const restorable = input.actor === "owner" ? store.coreDemoted(input.id) : input.actor === "self" && retiredByReflection(store, input.id);
    if (!restorable || row.archived !== 0)
      return { ok: false, reason: "not-core" };
    store.appendCoreEvent({ memoryId: input.id, action: "promoted", day, lane: "restored", reason: `restored: ${why}`, actor: input.actor });
    store.updatePhysics(input.id, { promotedIdentity: true });
    store.setBand(input.id, band(store.physicsOf(input.id), day), day);
    store.appendCoreEvent({ memoryId: input.id, action: "reaffirmed", day, reason: why, actor: input.actor });
    store.appendEvent({ name: "band.core.restored", day, ref: input.id, payload: { day, actor: input.actor } });
    return { ok: true, reason: "restored" };
  }
  store.appendCoreEvent({ memoryId: input.id, action: "reaffirmed", day, reason: why, actor: input.actor, dreamId: input.dreamId ?? null });
  store.appendEvent({ name: "band.core.kept", day, ref: input.id, payload: { day, actor: input.actor } });
  return { ok: true, reason: "kept" };
}
function retireCore(store, input) {
  if (store.observer)
    return { ok: false, reason: "observer" };
  const reason = redactSecrets(input.reason).trim();
  if (reason.length === 0)
    return { ok: false, reason: "reason-required" };
  const row = store.row(input.id);
  if (row === undefined)
    return { ok: false, reason: "unknown-id" };
  const day = input.day ?? store.livedDay();
  if (row.promoted_identity !== 1) {
    if (input.actor === "reflection" || !retiredByReflection(store, input.id))
      return { ok: false, reason: "not-core" };
    store.appendCoreEvent({ memoryId: input.id, action: "demoted", day, reason, actor: input.actor, dreamId: input.dreamId ?? null });
    store.appendEvent({ name: "band.core.confirmed", day, ref: input.id, payload: { day, actor: input.actor } });
    return { ok: true, reason: "confirmed" };
  }
  store.appendCoreEvent({ memoryId: input.id, action: "demoted", day, reason, actor: input.actor, dreamId: input.dreamId ?? null });
  store.updatePhysics(input.id, { promotedIdentity: false, lastUsedDay: Math.max(row.last_used_day, day) });
  const after = store.physicsOf(input.id);
  store.setBand(input.id, band(after, day), day);
  store.appendEvent({ name: "band.demoted", day, ref: input.id, payload: { kind: row.kind, day, actor: input.actor } });
  return { ok: true, reason: "demoted" };
}

// src/core/sleep/briefing.ts
function runBriefing(ctx, render, budgetBytes) {
  const out = emptyOutcome();
  if (render === undefined) {
    out.skipped["no-render-fn"] = 1;
    return { ...out, rendered: false, bytes: 0, elements: 0 };
  }
  out.examined = 1;
  if (!ctx.apply) {
    out.skipped["observer-report"] = 1;
    return { ...out, rendered: false, bytes: 0, elements: 0 };
  }
  const result = render({
    store: ctx.store,
    day: ctx.day,
    observer: false,
    ...budgetBytes === undefined ? {} : { budgetBytes }
  }) ?? {};
  out.changed = 1;
  const bytes = result.bytes ?? 0;
  const elements = result.elements ?? 0;
  ctx.event("sleep.briefing.rendered", undefined, { bytes, elements, day: ctx.day });
  return { ...out, rendered: true, bytes, elements };
}

// src/core/sleep/upgrade.ts
var V8_UPGRADE_KEY = "physics.v8.upgrade";
var V8_CENSUS_KEY = "physics.v8.census";
var V8_CENSUS_EVENT = "physics.upgrade.census";
function projectedPruneDay(m) {
  if (m.promotedIdentity || m.protected)
    return null;
  const anchor = decayAnchor(m);
  const t = daysUntilBelow(m, TUNABLES.PHI_PRUNE);
  if (t === null)
    return null;
  return anchor + t + TUNABLES.D_FLOOR_DAYS;
}
function v7WouldPromote(m, day) {
  if (m.legacy !== true || m.promotedIdentity)
    return false;
  const k = kindPhysics(m.kind);
  const marked = m.consolidated || consolidationEligibility(m, day).eligible;
  const b = Math.max(k.wSal * sal(m.salience), k.wRep * rep(m)) + (marked ? TUNABLES.CONS_BONUS : 0);
  return b >= V7_THETA_ID && reinforcedDays(m) >= V7_PROMOTION_DAYS;
}
var V7_THETA_ID = 0.85;
var V7_PROMOTION_DAYS = 3;
function preV8(m) {
  return { ...m, returns: 0 };
}
function censusDue(store) {
  return store.getMeta(V8_UPGRADE_KEY) !== undefined && store.getMeta(V8_CENSUS_KEY) === undefined;
}
function upgradeCensus(ctx) {
  const { store, day } = ctx;
  const denied = new Set(store.deniedIds());
  let checked = 0;
  let bandDown = 0;
  let bandUp = 0;
  let pruneSooner = 0;
  let pruneLater = 0;
  let legacy = 0;
  let consolidated = 0;
  let weaker = 0;
  let closedRoad = 0;
  const rank = { episodic: 0, semantic: 1, identity: 2 };
  for (const id of store.list({ archived: false })) {
    if (denied.has(id))
      continue;
    const row = store.row(id);
    if (row === undefined || row.archived === 1 || isJournal(row))
      continue;
    const now = rowToPhysics(row);
    const old = preV8(now);
    checked += 1;
    if (now.legacy === true)
      legacy += 1;
    if (now.consolidated)
      consolidated += 1;
    if (row.type !== "schema" || row.kind !== "self") {
      if (v7WouldPromote(now, day))
        closedRoad += 1;
    }
    const move = rank[band(now, day)] - rank[band(old, day)];
    if (move < 0)
      bandDown += 1;
    else if (move > 0)
      bandUp += 1;
    if (strength(now, day) < strength(old, day) - 0.000000000001)
      weaker += 1;
    const pNow = projectedPruneDay(now);
    const pOld = projectedPruneDay(old);
    if (pNow !== null && pOld !== null) {
      if (pNow < pOld)
        pruneSooner += 1;
      else if (pNow > pOld)
        pruneLater += 1;
    }
  }
  const census = {
    day,
    checked,
    bandDown,
    bandUp,
    weaker,
    pruneSooner,
    pruneLater,
    legacy,
    consolidated,
    v7WouldPromote: closedRoad
  };
  if (ctx.apply) {
    store.setMeta(V8_CENSUS_KEY, JSON.stringify(census));
    store.appendEvent?.({
      name: V8_CENSUS_EVENT,
      day,
      dedupKey: V8_CENSUS_EVENT,
      payload: { ...census }
    });
  }
  ctx.event("sleep.upgrade.census", undefined, { ...census });
  return census;
}

// src/core/sleep/decay.ts
var DECAY_PHASE = "decay";
var CURVE_META_KEY = "decay.curve";
var CURVE_SINCE_KEY = "decay.curve.since";
function curveSinceDay(store, day) {
  const stored = store.getMeta(CURVE_META_KEY);
  if (stored === undefined || stored === "")
    return null;
  if (stored !== curveSignature(store.getMeta(CLAIMS_ERA_CUTOFF_KEY) ?? null))
    return day;
  const raw = store.getMeta(CURVE_SINCE_KEY);
  const since = raw === undefined || raw.trim() === "" ? Number.NaN : Number(raw);
  return Number.isFinite(since) ? since : null;
}
function curveSignature(eraCutoff = null) {
  return JSON.stringify({
    era: eraCutoff,
    eraReads: 3,
    defaults: [
      TUNABLES.DEFAULT_CLAIM_WORK_EVENT,
      TUNABLES.AUTHORED_DEFAULT_CLAIM,
      TUNABLES.DEFAULT_CLAIM_WORLD,
      TUNABLES.DEFAULT_CLAIM_PERSONAL
    ],
    shape: TUNABLES.DECAY_SHAPE,
    psi: TUNABLES.POWER_LAW_PSI,
    s0: TUNABLES.S0,
    g: TUNABLES.STABILITY_GAIN,
    q: TUNABLES.EMO_Q,
    lift: TUNABLES.EMO_LIFT,
    beta: TUNABLES.BETA,
    ret: TUNABLES.RETURN_GAIN,
    rep: TUNABLES.REP_PER_USE,
    repCap: TUNABLES.REP_CAP,
    repScale: TUNABLES.REP_SCALE_USES,
    cons: TUNABLES.CONS_BONUS,
    sem: TUNABLES.THETA_SEM,
    reach: TUNABLES.REACH,
    floor: TUNABLES.PHI_PRUNE,
    dwell: TUNABLES.D_FLOOR_DAYS,
    dwellFrom: "floor",
    grace: TUNABLES.HOLD_GRACE_DAYS,
    lead: TUNABLES.HOLD_LEAD_DAYS,
    afterHold: "own-curve",
    felt: TUNABLES.FELT_HEIGHT_CAP,
    kinds: Object.fromEntries(Object.entries(TUNABLES.KINDS).map(([k, v]) => [k, [v.wSal, v.wRep, v.kappa]]))
  });
}
function bandMoveCause(direction, to, nextChangeDay2, hold, recurved) {
  if (recurved && to !== "identity")
    return "recurve";
  if (direction === "down")
    return "curve";
  if (to === "identity")
    return "promoted";
  if (nextChangeDay2 === null || nextChangeDay2 === undefined)
    return "input";
  return hold !== null ? "held" : "unexplained";
}
var DECAY_SKIPS = [
  "archived",
  "removed",
  "journal",
  "journal-copy",
  "handoff",
  "entity-card",
  "self-page",
  "identity-band",
  "reinforced-today",
  "at-floor",
  "under-audit",
  "unchanged"
];
function runDecay(ctx, cache) {
  const out = emptyOutcome();
  for (const skip of DECAY_SKIPS)
    out.skipped[skip] = 0;
  if (ctx.apply && censusDue(ctx.store)) {
    try {
      upgradeCensus(ctx);
    } catch (err) {
      ctx.event("sleep.upgrade.census.failed", undefined, { error: err instanceof Error ? err.name : "UNKNOWN" });
    }
  }
  const { store, day } = ctx;
  const denied = new Set(store.deniedIds());
  const prior = cache === null ? new Map : cache.readAll();
  const written = [];
  const transitions = [];
  let bandsReconciled = 0;
  const signature = curveSignature(store.getMeta(CLAIMS_ERA_CUTOFF_KEY) ?? null);
  const sameCurve = store.getMeta(CURVE_META_KEY) === signature;
  const turnDown = typeof store.turnDownDue === "function" && typeof store.setNextChangeDays === "function" && (sameCurve || ctx.apply);
  if (turnDown && !sameCurve && ctx.apply) {
    store.clearNextChangeDays?.();
    store.setMeta(CURVE_SINCE_KEY, String(day));
    store.setMeta(CURVE_META_KEY, signature);
  }
  const recurved = turnDown && !sameCurve && ctx.apply;
  if (turnDown && sameCurve && ctx.apply && cache !== null && prior.size === 0)
    store.clearNextChangeDays?.();
  const ids = turnDown && store.turnDownDue !== undefined ? store.turnDownDue(day) : store.list({ archived: false });
  countSkip(out, "archived", store.list({ archived: true }).length);
  const nextChanges = [];
  const dropped = [];
  const start = resumeIndex(ids, readCursor(store, DECAY_PHASE));
  const order = start === 0 ? ids : [...ids.slice(start), ...ids.slice(0, start)];
  let stoppedAt = null;
  let index = 0;
  for (const id of order) {
    if (out.examined >= ctx.budget) {
      out.budgetExhausted = true;
      out.skippedForBudget = ids.length - index;
      break;
    }
    index += 1;
    stoppedAt = id;
    const row = store.row(id);
    if (row === undefined)
      continue;
    if (denied.has(id)) {
      countSkip(out, "removed");
      nextChanges.push({ id, day: NEVER_CHANGES });
      continue;
    }
    if (row.archived === 1) {
      countSkip(out, "archived");
      continue;
    }
    if (isJournal(row)) {
      countSkip(out, "journal");
      nextChanges.push({ id, day: NEVER_CHANGES });
      continue;
    }
    if (reachExempt(row)) {
      countSkip(out, isJournalCopy(row) ? "journal-copy" : isHandoffRow(row) ? "handoff" : isEntityCard(row) ? "entity-card" : isSelfPageRow(row) ? "self-page" : "journal");
      nextChanges.push({ id, day: NEVER_CHANGES });
      if (prior.has(id))
        dropped.push(id);
      continue;
    }
    out.examined += 1;
    const p = rowToPhysics(row);
    const s = strength(p, day);
    const b = band(p, day);
    nextChanges.push({ id, day: nextChangeDay(p, day) });
    if (p.promotedIdentity)
      countSkip(out, "identity-band");
    if (p.lastUsedDay === day)
      countSkip(out, "reinforced-today");
    if (s < TUNABLES.PHI_PRUNE)
      countSkip(out, "at-floor");
    const wrong = row.band !== b;
    if (wrong) {
      bandsReconciled += 1;
      if (ctx.apply)
        store.setBand(id, b, day);
    }
    const was = prior.get(id);
    const moved = was === undefined || was.band !== b || Math.abs(was.strength - s) >= TUNABLES2.DECAY_QUANTUM || was.strength < TUNABLES.REACH !== s < TUNABLES.REACH;
    if (!moved) {
      if (wrong)
        out.changed += 1;
      else
        countSkip(out, "unchanged");
      continue;
    }
    if (was !== undefined && was.band !== b) {
      const direction = bandMove(was.band, b);
      if (direction !== "none") {
        const cause = bandMoveCause(direction, b, row.next_change_day, p.hold ?? null, recurved);
        const transition = {
          id,
          kind: row.kind,
          from: was.band,
          to: b,
          direction,
          site: "decay",
          day,
          cause
        };
        transitions.push(transition);
        recordBandTransition(ctx, transition);
      }
    }
    written.push({ id, strength: s, band: b, day });
    out.changed += 1;
    ctx.step("item", { index, id });
  }
  if (ctx.apply && cache !== null && dropped.length > 0)
    cache.drop?.(dropped);
  if (ctx.apply && turnDown) {
    store.setNextChangeDays?.(nextChanges);
  }
  if (ctx.apply && cache !== null && (written.length > 0 || bandsReconciled > 0)) {
    if (written.length > 0)
      cache.write(written);
    ctx.event("sleep.decay.materialized", undefined, {
      rows: written.length,
      examined: out.examined,
      bandsReconciled,
      day
    });
  }
  if (ctx.apply && stoppedAt !== null)
    writeCursor(store, DECAY_PHASE, stoppedAt);
  return { ...out, reconciled: bandsReconciled, written, transitions, bandsReconciled };
}

// src/core/sleep/dedup.ts
function mergeRecordKey(id) {
  return `${MERGE_RECORD_PREFIX}${id}`;
}
function contentHashCandidates(input) {
  const groups = new Map;
  for (const id of input.liveIds) {
    const row = input.store.row(id);
    if (row === undefined)
      continue;
    let bodyHash;
    try {
      bodyHash = hashText(input.store.read(id).doc.body);
    } catch {
      continue;
    }
    const list = groups.get(bodyHash) ?? [];
    list.push({ id, birthDay: row.birth_day });
    groups.set(bodyHash, list);
  }
  const pairs = [];
  for (const members of groups.values()) {
    if (members.length < 2)
      continue;
    members.sort((a, b) => a.birthDay - b.birthDay || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
    const original = members[0];
    if (original === undefined)
      continue;
    for (const dup of members.slice(1)) {
      pairs.push({ candidateId: dup.id, originalId: original.id, sameContentHash: true });
    }
  }
  return pairs;
}
function declaredUpdates(store, id) {
  try {
    const value = store.read(id).doc.meta["updates"];
    return typeof value === "string" && value.length > 0 ? value : null;
  } catch {
    return null;
  }
}
function revisionSuccessorOf(store, id) {
  const row = store.row(id);
  if (row === undefined || row.source !== ACCOMMODATION_SOURCE)
    return null;
  return row.origin_ref;
}
function revisionSuccessorPair(store, a, b) {
  return revisionSuccessorOf(store, a) === b || revisionSuccessorOf(store, b) === a;
}
function runDedup(ctx, source) {
  const out = emptyOutcome();
  out.skipped["already-archived"] = 0;
  out.skipped["self-pair"] = 0;
  out.skipped["journal"] = 0;
  out.skipped["schema"] = 0;
  const leftAlone = {};
  const merged = [];
  let degradedToLexical = false;
  const { store, day } = ctx;
  const denied = new Set(store.deniedIds());
  const onCards = store.onCardIds?.() ?? new Set;
  const live = new Set;
  for (const id of store.list({ archived: false })) {
    const row = store.row(id);
    if (row === undefined || row.archived === 1 || denied.has(id))
      continue;
    if (isJournal(row)) {
      countSkip(out, "journal");
      continue;
    }
    if (isSchemaRow(row)) {
      countSkip(out, "schema");
      continue;
    }
    if (isCardFact(row) || onCards.has(id))
      continue;
    live.add(id);
  }
  const liveIds = [...live];
  const input = { store, day, liveIds };
  const pairs = contentHashCandidates(input);
  if (source !== undefined) {
    try {
      pairs.push(...source(input));
    } catch (err) {
      degradedToLexical = true;
      ctx.event("sleep.dedup.degraded", undefined, { error: errorName(err) });
    }
  }
  let index = 0;
  for (const pair of pairs) {
    if (out.examined >= ctx.budget) {
      out.budgetExhausted = true;
      out.skippedForBudget = pairs.length - index;
      break;
    }
    index += 1;
    if (pair.candidateId === pair.originalId) {
      countSkip(out, "self-pair");
      continue;
    }
    if (!live.has(pair.candidateId) || !live.has(pair.originalId)) {
      const kind = excludedKind(store, pair.candidateId) ?? excludedKind(store, pair.originalId);
      countSkip(out, kind ?? "already-archived");
      continue;
    }
    if (isReaderHostRow(store.row(pair.candidateId)) !== isReaderHostRow(store.row(pair.originalId))) {
      countSkip(out, "reader-boundary");
      continue;
    }
    out.examined += 1;
    const verdict = dedupVerdict({
      originalId: pair.originalId,
      declaredUpdates: declaredUpdates(store, pair.candidateId),
      revisionSuccessorPair: revisionSuccessorPair(store, pair.candidateId, pair.originalId) || pair.sameContentHash === true && revisionSuccessorOf(store, pair.candidateId) !== null,
      ...pair.sameContentHash !== undefined ? { sameContentHash: pair.sameContentHash } : {},
      ...pair.cosine !== undefined ? { cosine: pair.cosine } : {}
    });
    if (verdict.verdict !== "merge" || verdict.effect === null) {
      leftAlone[verdict.reason] = (leftAlone[verdict.reason] ?? 0) + 1;
      countSkip(out, `left-alone:${verdict.reason}`);
      continue;
    }
    let credit = "not-applied";
    if (ctx.apply) {
      const originalRow = store.row(pair.originalId);
      if (originalRow === undefined) {
        countSkip(out, "already-archived");
        continue;
      }
      const p = rowToPhysics(originalRow);
      store.updatePhysics(pair.originalId, { uses: p.uses + verdict.effect.usesDelta });
      credit = "uses-only";
    }
    const record = {
      event: "memory.merged",
      day,
      candidateId: pair.candidateId,
      originalId: pair.originalId,
      reason: verdict.reason,
      usesDelta: verdict.effect.usesDelta,
      credit
    };
    if (ctx.apply) {
      store.setMeta(mergeRecordKey(pair.candidateId), JSON.stringify(record));
      store.appendEvent?.({
        name: record.event,
        day,
        ref: pair.candidateId,
        dedupKey: mergeRecordKey(pair.candidateId),
        payload: { ...record }
      });
      store.archive(pair.candidateId, MERGE_ARCHIVE_REASON);
    }
    live.delete(pair.candidateId);
    merged.push(record);
    out.changed += 1;
    ctx.event("sleep.merged", pair.candidateId, {
      original: pair.originalId,
      reason: verdict.reason,
      usesDelta: verdict.effect.usesDelta,
      day
    });
    ctx.step("item", { index, id: pair.candidateId });
  }
  return { ...out, merged, leftAlone, degradedToLexical };
}
function excludedKind(store, id) {
  const row = store.row(id);
  if (row === undefined)
    return null;
  if (isSchemaRow(row))
    return "schema";
  if (isJournal(row))
    return "journal";
  return null;
}
function errorName(err) {
  if (err !== null && typeof err === "object" && "code" in err) {
    return String(err.code);
  }
  return err instanceof Error ? err.name : "UNKNOWN";
}

// src/core/sleep/fade.ts
function runFade(ctx, fade, date) {
  const out = emptyOutcome();
  if (fade === undefined) {
    out.skipped["no-fade-fn"] = 1;
    return { ...out, faded: [], anchored: 0 };
  }
  const r = fade({ day: ctx.day, date, apply: ctx.apply, budget: ctx.budget });
  out.examined = r.examined;
  out.changed = r.faded.length;
  out.budgetExhausted = r.skippedForLimit > 0;
  out.skippedForBudget = r.skippedForLimit;
  for (const [reason, n] of Object.entries(r.blocked))
    countSkip(out, `blocked:${reason}`, n);
  for (const id of r.faded) {
    ctx.event("sleep.faded", id, { day: ctx.day, applied: ctx.apply });
  }
  ctx.event("sleep.fade.sweep", undefined, {
    day: ctx.day,
    examined: r.examined,
    faded: r.faded.length,
    anchored: r.anchored
  });
  return { ...out, faded: r.faded, anchored: r.anchored };
}

// src/core/sleep/births.ts
function runBirths(ctx, births) {
  const out = emptyOutcome();
  if (births === undefined) {
    out.skipped["no-births-fn"] = 1;
    return { ...out, born: [] };
  }
  const r = births({ day: ctx.day, apply: ctx.apply, budget: ctx.budget });
  out.examined = r.offered;
  out.changed = ctx.apply ? r.born.length : r.attempts ?? Math.min(r.offered, ctx.budget);
  out.budgetExhausted = r.skippedForLimit > 0;
  out.skippedForBudget = r.skippedForLimit;
  for (const [reason, n] of Object.entries(r.refused))
    countSkip(out, `refused:${reason}`, n);
  for (const id of r.born) {
    ctx.event("sleep.born", id, { day: ctx.day });
  }
  ctx.event("sleep.births.sweep", undefined, {
    day: ctx.day,
    memories: r.memories,
    offered: r.offered,
    born: r.born.length,
    skippedForLimit: r.skippedForLimit
  });
  return { ...out, born: r.born };
}

// src/core/sleep/tags.ts
function runTags(ctx, tags) {
  const out = emptyOutcome();
  if (tags === undefined) {
    out.skipped["no-tags-fn"] = 1;
    return out;
  }
  const r = tags({ day: ctx.day, apply: ctx.apply, budget: ctx.budget });
  if (!r.on) {
    countSkip(out, "switched-off", 1);
    return out;
  }
  out.examined = r.cardOffered;
  out.changed = r.cardTagged + r.stemMerged + r.mergesPruned + (r.kindsRepaired ?? 0);
  out.budgetExhausted = r.skippedForLimit > 0;
  out.skippedForBudget = r.skippedForLimit;
  ctx.event("sleep.tags.sweep", undefined, {
    day: ctx.day,
    cardOffered: r.cardOffered,
    cardTagged: r.cardTagged,
    stemMerged: r.stemMerged,
    mergesPruned: r.mergesPruned,
    kindsRepaired: r.kindsRepaired ?? 0,
    skippedForLimit: r.skippedForLimit
  });
  return out;
}

// src/core/sleep/interfere.ts
function runInterfere(ctx, interfere) {
  const out = emptyOutcome();
  if (interfere === undefined) {
    out.skipped["no-interfere-fn"] = 1;
    return { ...out, interfered: [] };
  }
  const r = interfere({ day: ctx.day, apply: ctx.apply, budget: ctx.budget });
  if (!r.on) {
    countSkip(out, "switched-off", 1);
    return { ...out, interfered: [] };
  }
  for (const [reason, n] of Object.entries(r.skipped))
    countSkip(out, reason, n);
  out.examined = r.examined;
  out.changed = r.faded.length;
  out.budgetExhausted = r.skippedForLimit > 0;
  out.skippedForBudget = r.skippedForLimit;
  ctx.event("sleep.interfere.sweep", undefined, {
    day: ctx.day,
    examined: r.examined,
    faded: r.faded.length,
    skippedForLimit: r.skippedForLimit
  });
  return { ...out, interfered: r.faded.map((f) => ({ over: f.over, holds: f.holds, rule: f.rule })) };
}

// src/core/sleep/links.ts
function runLinks(ctx, links) {
  const out = emptyOutcome();
  if (links === undefined) {
    out.skipped["no-links-fn"] = 1;
    return { ...out, linked: [] };
  }
  const r = links({ day: ctx.day, apply: ctx.apply, budget: ctx.budget });
  if (!r.on) {
    countSkip(out, "switched-off", 1);
    return { ...out, linked: [] };
  }
  for (const [reason, n] of Object.entries(r.skipped))
    countSkip(out, reason, n);
  out.examined = r.examined;
  out.changed = r.linked.length;
  out.budgetExhausted = r.skippedForLimit > 0;
  out.skippedForBudget = r.skippedForLimit;
  ctx.event("sleep.links.sweep", undefined, {
    day: ctx.day,
    examined: r.examined,
    linked: r.linked.length,
    skippedForLimit: r.skippedForLimit
  });
  return { ...out, linked: r.linked.map((l) => ({ later: l.later, earlier: l.earlier, why: l.why })) };
}

// src/core/sleep/close.ts
function runClose(ctx, close) {
  const out = emptyOutcome();
  if (close === undefined) {
    out.skipped["no-close-fn"] = 1;
    return { ...out, closed: [], mayBeDone: 0 };
  }
  const r = close({ day: ctx.day, apply: ctx.apply, budget: ctx.budget });
  if (!r.on) {
    countSkip(out, "switched-off", 1);
    return { ...out, closed: [], mayBeDone: 0 };
  }
  for (const [reason, n] of Object.entries(r.skipped))
    countSkip(out, reason, n);
  out.examined = r.examined;
  out.changed = r.closed.length;
  out.budgetExhausted = r.skippedForLimit > 0;
  out.skippedForBudget = r.skippedForLimit;
  ctx.event("sleep.close.sweep", undefined, {
    day: ctx.day,
    examined: r.examined,
    closed: r.closed.length,
    mayBeDone: r.mayBeDone.length,
    skippedForLimit: r.skippedForLimit
  });
  return { ...out, closed: r.closed.map((c) => ({ id: c.id, shows: c.shows, rule: c.rule })), mayBeDone: r.mayBeDone.length };
}

// src/core/sleep/log.ts
var LOG_SWEEP_EVENT = "sleep.log.swept";
function runLogSweep(ctx) {
  const { store } = ctx;
  if (store.pruneEvents === undefined || store.eventLogCensus === undefined) {
    throw Object.assign(new Error("log sweep on a port with no durable event log"), {
      code: "NO_DURABLE_EVENT_LOG"
    });
  }
  const out = emptyOutcome();
  const census = store.eventLogCensus();
  const keptLatched = census.latchedPastCutoff;
  if (keptLatched > 0)
    countSkip(out, "latched", keptLatched);
  if (!ctx.apply) {
    const would = Math.min(census.eligible, ctx.budget);
    out.examined = census.eligible + keptLatched;
    out.changed = would;
    out.skippedForBudget = census.eligible - would;
    out.budgetExhausted = out.skippedForBudget > 0;
    return {
      ...out,
      eligible: census.eligible,
      deleted: 0,
      remaining: census.eligible - would,
      keptLatched,
      cutoffDay: census.cutoffDay,
      retentionDays: census.retentionDays
    };
  }
  const report = store.pruneEvents({ limit: ctx.budget });
  let recallTurns = 0;
  try {
    recallTurns = store.pruneRecallTurns?.() ?? 0;
  } catch {}
  out.examined = report.eligible + keptLatched;
  out.changed = report.pruned;
  out.skippedForBudget = report.remaining;
  out.budgetExhausted = report.remaining > 0;
  const swept = {
    day: ctx.day,
    count: report.pruned,
    eligible: report.eligible,
    remaining: report.remaining,
    keptLatched,
    budget: ctx.budget,
    cutoffDay: report.cutoffDay,
    retentionDays: report.retentionDays,
    shortCutoffDay: report.shortCutoffDay,
    shortRetentionDays: report.shortRetentionDays,
    rolled: report.rolled,
    recallTurns
  };
  ctx.event(LOG_SWEEP_EVENT, undefined, swept);
  if (report.pruned > 0 || report.rolled > 0 || recallTurns > 0) {
    try {
      store.appendEvent?.({ name: LOG_SWEEP_EVENT, day: ctx.day, payload: swept });
    } catch {}
  }
  return {
    ...out,
    eligible: report.eligible,
    deleted: report.pruned,
    remaining: report.remaining,
    keptLatched,
    cutoffDay: report.cutoffDay,
    retentionDays: report.retentionDays
  };
}

// src/core/sleep/lease.ts
var CYCLE_LEASE_KEY = "sleep.lease";
function readLease(raw) {
  if (raw === undefined)
    return null;
  try {
    const v = JSON.parse(raw);
    if (typeof v.owner !== "string" || typeof v.at !== "number" || typeof v.until !== "number")
      return null;
    if (!Number.isFinite(v.at) || !Number.isFinite(v.until))
      return null;
    return { owner: v.owner, pid: typeof v.pid === "number" ? v.pid : null, at: v.at, until: v.until };
  } catch {
    return null;
  }
}
function pidAlive(pid) {
  try {
    process.kill(pid, 0);
    return true;
  } catch (err) {
    return err.code !== "ESRCH";
  }
}
function leaseStale(held, now, opts = {}) {
  const leaseMs = opts.leaseMs ?? TUNABLES2.CYCLE_LEASE_MS;
  if (held.until <= now)
    return "expired";
  if (held.at > now)
    return "taken-in-the-future";
  if (held.until - now > leaseMs)
    return "until-too-far";
  if (held.pid !== null && !(opts.alive ?? pidAlive)(held.pid))
    return "holder-dead";
  return null;
}
function takeLease(store, opts) {
  const leaseMs = opts.leaseMs ?? TUNABLES2.CYCLE_LEASE_MS;
  const box = {};
  store.updateMeta(CYCLE_LEASE_KEY, (current) => {
    const held = readLease(current);
    const other = held !== null && held.owner !== opts.owner ? held : null;
    const why = other === null ? null : leaseStale(other, opts.now, { leaseMs, ...opts.alive === undefined ? {} : { alive: opts.alive } });
    if (other !== null && why === null) {
      box.out = { taken: false, holder: other };
      return;
    }
    const lease = { owner: opts.owner, pid: opts.pid ?? null, at: opts.now, until: opts.now + leaseMs };
    box.out = { taken: true, lease, reclaimed: other, why, torn: current !== undefined && held === null };
    return JSON.stringify(lease);
  });
  if (box.out === undefined)
    throw new Error("takeLease: updateMeta did not call back");
  return box.out;
}
function holdsLease(store, owner) {
  return readLease(store.getMeta(CYCLE_LEASE_KEY))?.owner === owner;
}
function releaseLease(store, owner) {
  const box = { released: false };
  store.updateMeta(CYCLE_LEASE_KEY, (current) => {
    if (readLease(current)?.owner !== owner)
      return;
    box.released = true;
    return null;
  });
  return box.released;
}

class CycleLeaseLost extends CycleKilled {
  holder;
  constructor(phase, holder, stage = "start") {
    super({ phase, stage });
    this.name = "CycleLeaseLost";
    this.message = `CYCLE_LEASE_LOST ${phase}/${stage}`;
    this.holder = holder;
  }
}

// src/core/sleep/prune.ts
var PRUNE_PHASE = "prune";
function pruneRecordKey(id) {
  return `${PRUNE_RECORD_PREFIX}${id}`;
}
function inLiveRevisionChain(store, id, row, physics, day) {
  if (row.superseded_by !== null)
    return true;
  if (pressureAt(physics, day) > 0)
    return true;
  return store.versions(id).some((v) => v.successor_id !== null && supersededResolvable(v.version_day, day));
}
function runPrune(ctx) {
  const out = emptyOutcome();
  out.skipped["archived"] = 0;
  out.skipped["removed"] = 0;
  out.skipped["journal"] = 0;
  out.skipped["entity-card"] = 0;
  out.skipped["journal-copy"] = 0;
  out.skipped["handoff-live"] = 0;
  out.skipped["self-page"] = 0;
  const blocked = {};
  const pruned = [];
  const recordFailures = [];
  const { store, day } = ctx;
  const denied = new Set(store.deniedIds());
  const curveSince = curveSinceDay(store, day);
  const ids = store.list();
  const start = resumeIndex(ids, readCursor(store, PRUNE_PHASE));
  const order = start === 0 ? ids : [...ids.slice(start), ...ids.slice(0, start)];
  let stoppedAt = null;
  let index = 0;
  for (const id of order) {
    if (out.examined >= ctx.budget) {
      out.budgetExhausted = true;
      out.skippedForBudget = ids.length - index;
      break;
    }
    index += 1;
    stoppedAt = id;
    const row = store.row(id);
    if (row === undefined)
      continue;
    if (denied.has(id)) {
      countSkip(out, "removed");
      continue;
    }
    if (row.archived === 1) {
      countSkip(out, "archived");
      continue;
    }
    if (isJournal(row)) {
      countSkip(out, "journal");
      continue;
    }
    if (isJournalCopy(row)) {
      countSkip(out, "journal-copy");
      continue;
    }
    if (isLiveHandoffRow(row, day)) {
      countSkip(out, "handoff-live");
      continue;
    }
    if (isSelfPageRow(row)) {
      countSkip(out, "self-page");
      continue;
    }
    if (isEntityCard(row)) {
      countSkip(out, "entity-card");
      continue;
    }
    out.examined += 1;
    const p = rowToPhysics(row);
    const verdict = pruneVerdict(p, day, {
      inLiveRevisionChain: inLiveRevisionChain(store, id, row, p, day),
      recurring: recurrenceOfRow(row) !== null,
      curveSince
    });
    if (!verdict.prune || verdict.record === null) {
      for (const reason of verdict.blockedBy) {
        blocked[reason] = (blocked[reason] ?? 0) + 1;
        countSkip(out, `blocked:${reason}`);
      }
      continue;
    }
    if (ctx.apply) {
      try {
        store.setMeta(pruneRecordKey(id), JSON.stringify(verdict.record));
        store.appendEvent?.({
          name: verdict.record.event,
          day,
          ref: id,
          dedupKey: pruneRecordKey(id),
          payload: { ...verdict.record }
        });
      } catch (err) {
        const code = errorCode(err);
        recordFailures.push({ id, error: code });
        countSkip(out, "record-append-failed");
        ctx.event("sleep.prune.record-failed", id, { error: code });
        continue;
      }
      store.archive(id, PRUNE_ARCHIVE_REASON);
    }
    pruned.push({ id, record: verdict.record });
    out.changed += 1;
    ctx.event("sleep.pruned", id, {
      kind: verdict.record.kind,
      band: verdict.record.band,
      strength: verdict.record.strength,
      uses: verdict.record.uses,
      dwellDays: verdict.dwellDays,
      belowFloorDays: verdict.belowFloorDays,
      day
    });
    ctx.step("item", { index, id });
  }
  if (ctx.apply && stoppedAt !== null)
    writeCursor(store, PRUNE_PHASE, stoppedAt);
  return { ...out, pruned, blocked, recordFailures };
}
function errorCode(err) {
  if (err !== null && typeof err === "object" && "code" in err) {
    return String(err.code);
  }
  return err instanceof Error ? err.name : "UNKNOWN";
}

// src/core/sleep/strength-cache.ts
import { mkdirSync } from "fs";
import { dirname, join } from "path";
var STRENGTH_CACHE_FILE = "strength.sqlite";
function strengthCachePath(dir) {
  return join(dir, "cache", STRENGTH_CACHE_FILE);
}
var DDL = `CREATE TABLE IF NOT EXISTS ranking (
   memory_id TEXT PRIMARY KEY,
   strength  REAL NOT NULL,
   band      TEXT NOT NULL,
   day       INTEGER NOT NULL
 )`;
function sqliteStrengthCache(dir) {
  const path = strengthCachePath(dir);
  let db = null;
  const open = () => {
    if (db === null) {
      mkdirSync(dirname(path), { recursive: true });
      db = openDb(path);
      db.exec(DDL);
    }
    return db;
  };
  return {
    readAll() {
      const rows = open().all("SELECT * FROM ranking");
      const out = new Map;
      for (const r of rows) {
        out.set(r.memory_id, {
          id: r.memory_id,
          strength: r.strength,
          band: r.band,
          day: r.day
        });
      }
      return out;
    },
    write(rows) {
      if (rows.length === 0)
        return;
      const d = open();
      d.transaction(() => {
        const st = d.prepare("INSERT OR REPLACE INTO ranking (memory_id, strength, band, day) VALUES (?, ?, ?, ?)");
        for (const r of rows)
          st.run(r.id, r.strength, r.band, r.day);
      });
    },
    close() {
      if (db !== null) {
        db.close();
        db = null;
      }
    }
  };
}
function supportsRanking(store) {
  return typeof store.setRanking === "function" && typeof store.rankingAll === "function";
}
function storeRankingCache(store) {
  return {
    readAll: () => store.rankingAll?.() ?? new Map,
    write(rows) {
      if (rows.length === 0)
        return;
      store.setRanking?.(rows);
    },
    drop(ids) {
      if (ids.length === 0)
        return;
      store.dropRanking?.(ids);
    },
    close: () => {}
  };
}

// src/core/sleep/cycle.ts
var EVENT_RING = 500;
function todayDate() {
  return todayIn();
}
function runCycle(opts) {
  const { store } = opts;
  const observer = store.observer;
  const apply = !observer;
  const date = opts.date ?? todayDate();
  const events = [];
  const emit = (name, ref, data) => {
    const event = {
      at: Date.now(),
      name,
      ...ref !== undefined ? { ref } : {},
      ...data !== undefined ? { data } : {}
    };
    events.push(event);
    if (events.length > EVENT_RING)
      events.shift();
    opts.onEvent?.(event);
  };
  const step = (phase, stage, detail) => {
    opts.onStep?.({ phase, stage, ...detail });
  };
  const reports = [];
  const order = [];
  const promoted = [];
  const pruned = [];
  const merged = [];
  const faded = [];
  const interfered = [];
  const linkedPairs = [];
  const closedItems = [];
  const bandTransitions = [];
  let leaseOwner = null;
  const standAside = (holder, lostAt) => {
    const day = store.livedDay();
    return {
      day,
      date,
      observer,
      order: [...order],
      phases: [...reports],
      promoted: [...promoted],
      pruned: [...pruned],
      merged: [...merged],
      faded: [...faded],
      interfered: [...interfered],
      closed: [...closedItems],
      linked: [...linkedPairs],
      bandTransitions: [...bandTransitions],
      symmetry: [],
      census: census(store, day, pruned, merged, faded),
      events,
      held: {
        owner: holder?.owner ?? null,
        pid: holder?.pid ?? null,
        since: holder?.at ?? null,
        until: holder?.until ?? null,
        ...lostAt === undefined ? {} : { lostAt }
      }
    };
  };
  if (!observer) {
    const leaseStore = store.updateMeta === undefined ? null : store;
    if (leaseStore === null) {
      emit("sleep.lease.unavailable", undefined, { date });
    } else {
      const owner = globalThis.crypto.randomUUID();
      const now = store.now?.() ?? Date.now();
      const took = takeLease(leaseStore, { owner, now, pid: process.pid });
      if (!took.taken) {
        emit("sleep.cycle.held", undefined, {
          date,
          holderPid: took.holder.pid,
          heldMs: Math.max(0, now - took.holder.at),
          untilMs: Math.max(0, took.holder.until - now)
        });
        return standAside(took.holder);
      }
      leaseOwner = owner;
      if (took.reclaimed !== null || took.torn) {
        emit("sleep.lease.reclaimed", undefined, {
          date,
          torn: took.torn,
          why: took.why,
          priorPid: took.reclaimed?.pid ?? null,
          overdueMs: took.reclaimed === null ? null : Math.max(0, now - took.reclaimed.until)
        });
      }
    }
  }
  const fence = (phase) => {
    if (leaseOwner === null || holdsLease(store, leaseOwner))
      return;
    throw new CycleLeaseLost(phase, readLease(store.getMeta(CYCLE_LEASE_KEY)));
  };
  const injectedCache = opts.strengthCache;
  let cache = null;
  try {
    cache = observer ? null : injectedCache ?? (supportsRanking(store) ? storeRankingCache(store) : sqliteStrengthCache(store.dir));
    emit("sleep.cycle.start", undefined, { date, observer, spawn: shouldSpawn(store).reason });
    const day = runClock();
    const ctxFor = (phase, budget) => ({
      store,
      day,
      apply,
      budget,
      step: (stage, detail) => step(phase, stage, detail),
      event: emit
    });
    const runPhase = (phase, body, collect, precheck) => {
      fence(phase);
      const before = readMarker(store, phase);
      if (before.health === "torn") {
        emit("sleep.marker.torn", undefined, { phase, raw: before.raw ?? "" });
      }
      const budget = budgetFor(phase, opts.budgets);
      const skeleton = { phase, budget, markerBefore: before.day, markerAfter: before.day };
      const idle = (reason) => ({
        ...skeleton,
        status: "did-not-run",
        reason,
        examined: 0,
        changed: 0,
        skipped: {},
        budgetExhausted: false,
        skippedForBudget: 0
      });
      order.push(phase);
      step(phase, "start");
      const blocked = precheck?.() ?? null;
      if (blocked !== null) {
        reports.push(idle(blocked));
        return;
      }
      if (!observer) {
        const due = markerDue(before.day, day, cadenceFor(phase, opts.cadence));
        if (due !== "due") {
          reports.push(idle(due));
          return;
        }
      }
      let result;
      try {
        result = body(ctxFor(phase, budget));
      } catch (err) {
        if (err instanceof CycleKilled)
          throw err;
        const code = errorCode2(err);
        emit("sleep.phase.failed", undefined, { phase, error: code });
        reports.push({
          ...skeleton,
          status: "failed",
          reason: "failed",
          examined: 0,
          changed: 0,
          skipped: {},
          budgetExhausted: false,
          skippedForBudget: 0,
          error: code
        });
        return;
      }
      collect?.(result);
      const shape = {
        examined: result.examined,
        changed: result.changed,
        skipped: result.skipped,
        budgetExhausted: result.budgetExhausted,
        skippedForBudget: result.skippedForBudget,
        ...result.reconciled === undefined ? {} : { reconciled: result.reconciled },
        ...result.versionsPruned === undefined ? {} : { versionsPruned: result.versionsPruned },
        ...result.gate === undefined ? {} : { gate: result.gate }
      };
      if (observer) {
        reports.push({ ...skeleton, status: "did-not-run", reason: "observer-report", ...shape });
        emit("sleep.observer.report", undefined, { phase, would: result.changed });
        return;
      }
      step(phase, "work-done");
      const after = advanceMarker(store, phase, day);
      step(phase, "marked");
      reports.push({
        ...skeleton,
        markerAfter: after,
        status: result.changed > 0 ? "ran" : "ran-nothing-found",
        reason: result.changed > 0 ? "completed" : "nothing-to-do",
        ...shape
      });
    };
    runPhase("decay", (ctx) => runDecay(ctx, cache), (r) => {
      bandTransitions.push(...r.transitions);
    });
    runPhase("consolidate", (ctx) => runConsolidate(ctx), (r) => {
      promoted.push(...r.promoted);
    });
    runPhase("prune", (ctx) => runPrune(ctx), (r) => {
      pruned.push(...r.pruned);
    });
    runPhase("fade", (ctx) => runFade(ctx, opts.fade, date), (r) => {
      faded.push(...r.faded);
    }, () => opts.fade === undefined ? "no-fade-fn" : null);
    runPhase("births", (ctx) => runBirths(ctx, opts.births), () => {}, () => opts.births === undefined ? "no-births-fn" : null);
    runPhase("tags", (ctx) => runTags(ctx, opts.tags), () => {}, () => opts.tags === undefined ? "no-tags-fn" : null);
    runPhase("interfere", (ctx) => runInterfere(ctx, opts.interfere), (r) => {
      interfered.push(...r.interfered);
    }, () => opts.interfere === undefined ? "no-interfere-fn" : null);
    runPhase("close", (ctx) => runClose(ctx, opts.close), (r) => {
      closedItems.push(...r.closed);
    }, () => opts.close === undefined ? "no-close-fn" : null);
    runPhase("dedup", (ctx) => runDedup(ctx, opts.candidates), (r) => {
      merged.push(...r.merged);
    });
    runPhase("links", (ctx) => runLinks(ctx, opts.links), (r) => {
      linkedPairs.push(...r.linked);
    }, () => opts.links === undefined ? "no-links-fn" : null);
    runPhase("versions", (ctx) => {
      const out = emptyOutcome();
      if (!ctx.apply) {
        out.skipped["observer-report"] = 1;
        return out;
      }
      const report2 = store.pruneSupersededVersions();
      out.examined = report2.pruned;
      out.changed = report2.pruned;
      out.versionsPruned = report2.pruned;
      emit("sleep.versions.pruned", undefined, {
        count: report2.pruned,
        kept: report2.kept ?? 0,
        cutoffDay: report2.cutoffDay,
        retentionDays: report2.retentionDays
      });
      if (store.pruneGateSessions !== undefined) {
        try {
          const gate = store.pruneGateSessions();
          out.gate = { pruned: gate.pruned, cutoffDay: gate.cutoffDay };
          emit("sleep.gate.pruned", undefined, {
            count: gate.pruned,
            cutoffDay: gate.cutoffDay,
            retentionDays: gate.retentionDays
          });
        } catch (err) {
          if (err instanceof CycleKilled)
            throw err;
          const code = errorCode2(err);
          out.gate = { error: code };
          emit("sleep.gate.failed", undefined, { error: code });
        }
      }
      return out;
    });
    runPhase("briefing", (ctx) => runBriefing(ctx, opts.render, opts.budgetBytes), undefined, () => opts.render === undefined ? "no-render-fn" : null);
    runPhase("log", (ctx) => runLogSweep(ctx), undefined, () => store.pruneEvents === undefined || store.eventLogCensus === undefined ? "no-durable-event-log" : null);
    if (leaseOwner !== null) {
      const owner = leaseOwner;
      leaseOwner = null;
      let ours;
      try {
        ours = releaseLease(store, owner);
      } catch (err) {
        emit("sleep.lease.release.failed", undefined, { date, error: errorCode2(err) });
        ours = holdsLease(store, owner);
      }
      if (!ours)
        throw new CycleLeaseLost(order.at(-1) ?? "log", readLease(store.getMeta(CYCLE_LEASE_KEY)), "marked");
    }
    const symmetry = symmetryVerdicts(store, day, emit);
    const report = {
      day,
      date,
      observer,
      order,
      phases: reports,
      promoted,
      pruned,
      merged,
      faded,
      interfered,
      closed: closedItems,
      linked: linkedPairs,
      bandTransitions,
      symmetry,
      census: census(store, day, pruned, merged, faded),
      events
    };
    emit("sleep.cycle.done", undefined, {
      day,
      phases: reports.length,
      promoted: promoted.length,
      pruned: pruned.length,
      merged: merged.length,
      faded: faded.length,
      interfered: interfered.length,
      closed: closedItems.length,
      linked: linkedPairs.length,
      bandUp: bandTransitions.filter((t) => t.direction === "up").length,
      bandDown: bandTransitions.filter((t) => t.direction === "down").length,
      failed: reports.filter((p) => p.status === "failed").length
    });
    return report;
  } catch (err) {
    if (err instanceof CycleLeaseLost) {
      emit("sleep.lease.lost", undefined, { date, phase: err.phase, stage: err.stage, holderPid: err.holder?.pid ?? null });
      return standAside(err.holder, err.phase);
    }
    attachCyclePartial(err, {
      phases: [...reports],
      order: [...order],
      ...err instanceof CycleKilled ? { phase: err.phase, stage: err.stage } : {}
    });
    throw err;
  } finally {
    if (injectedCache === undefined)
      cache?.close();
    if (leaseOwner !== null) {
      try {
        releaseLease(store, leaseOwner);
      } catch (err) {
        emit("sleep.lease.release.failed", undefined, { date, error: errorCode2(err) });
      }
    }
  }
  function runClock() {
    const phase = "clock";
    fence(phase);
    const before = readMarker(store, phase);
    const budget = budgetFor(phase, opts.budgets);
    const skeleton = { phase, budget, markerBefore: before.day, markerAfter: before.day };
    order.push(phase);
    step(phase, "start");
    if (observer) {
      reports.push({
        ...skeleton,
        status: "did-not-run",
        reason: "observer-report",
        examined: 0,
        changed: 0,
        skipped: { "observer-report": 1 },
        budgetExhausted: false,
        skippedForBudget: 0
      });
      return store.livedDay();
    }
    const wasDay = store.livedDay();
    let day;
    try {
      day = store.advanceClock(date);
    } catch (err) {
      if (err instanceof CycleKilled)
        throw err;
      const code = errorCode2(err);
      emit("sleep.clock.failed", undefined, { date, error: code });
      reports.push({
        ...skeleton,
        status: "failed",
        reason: "failed",
        examined: 0,
        changed: 0,
        skipped: {},
        budgetExhausted: false,
        skippedForBudget: 0,
        error: code
      });
      return wasDay;
    }
    step(phase, "work-done");
    const after = advanceMarker(store, phase, day);
    step(phase, "marked");
    const advanced = day > wasDay;
    reports.push({
      ...skeleton,
      markerAfter: after,
      status: advanced ? "ran" : "ran-nothing-found",
      reason: advanced ? "completed" : "nothing-to-do",
      examined: 1,
      changed: advanced ? 1 : 0,
      skipped: advanced ? {} : { "same-lived-day": 1 },
      budgetExhausted: false,
      skippedForBudget: 0
    });
    return day;
  }
}
var TRANSITION_LOG_LIMIT = 1e6;
function symmetryVerdicts(store, day, emit) {
  const kinds = Object.keys(TUNABLES.KINDS);
  if (store.eventLog === undefined) {
    emit("sleep.symmetry.unavailable", undefined, { day, reason: "no-durable-event-log" });
    return [];
  }
  const up = new Map;
  const down = new Map;
  const unexplained = new Map;
  let unreadable = 0;
  for (const row of store.eventLog({
    name: BAND_TRANSITION_EVENT,
    limit: TRANSITION_LOG_LIMIT
  })) {
    let payload;
    try {
      payload = JSON.parse(row.payload ?? "");
    } catch {
      unreadable += 1;
      continue;
    }
    const kind = typeof payload["kind"] === "string" ? payload["kind"] : null;
    const direction = payload["direction"];
    if (kind === null) {
      unreadable += 1;
      continue;
    }
    if (payload["cause"] === "recurve")
      continue;
    if (direction === "up") {
      up.set(kind, (up.get(kind) ?? 0) + 1);
      if (payload["cause"] === "unexplained")
        unexplained.set(kind, (unexplained.get(kind) ?? 0) + 1);
    } else if (direction === "down")
      down.set(kind, (down.get(kind) ?? 0) + 1);
    else
      unreadable += 1;
  }
  if (unreadable > 0) {
    emit("sleep.symmetry.unreadable", undefined, { day, rows: unreadable });
  }
  const out = [];
  for (const kind of kinds) {
    const verdict = symmetryCheck(kind, {
      up: up.get(kind) ?? 0,
      down: down.get(kind) ?? 0,
      unexplained: unexplained.get(kind) ?? 0
    });
    out.push(verdict);
    emit("sleep.symmetry", undefined, {
      day,
      kind: verdict.kind,
      reason: verdict.reason,
      ok: verdict.ok,
      up: verdict.up,
      down: verdict.down,
      ratio: Number.isFinite(verdict.ratio) ? verdict.ratio : null,
      expectedMax: verdict.expectedMax,
      unexplained: verdict.unexplained
    });
    if (!verdict.ok) {
      emit("sleep.symmetry.tripped", undefined, {
        day,
        kind: verdict.kind,
        reason: verdict.reason,
        says: verdict.unexplained > 0 ? `up-ratchet suspected: ${String(verdict.unexplained)} band climb(s) with no use, return, feeling or promotion behind them` : "up-ratchet suspected: up-moves far outnumber down-moves",
        up: verdict.up,
        down: verdict.down,
        unexplained: verdict.unexplained,
        expectedMax: verdict.expectedMax
      });
    }
  }
  return out;
}
function census(store, day, pruned, merged, faded = []) {
  const kinds = Object.keys(TUNABLES.KINDS);
  const created = new Map;
  const exited = new Map;
  const born = store.bornOn?.(day);
  if (born !== undefined) {
    for (const b of born)
      created.set(b.kind, (created.get(b.kind) ?? 0) + b.n);
  } else {
    for (const id of store.list({ bornFromDay: day })) {
      const row = store.row(id);
      if (row === undefined || row.birth_day !== day)
        continue;
      if (isJournal(row))
        continue;
      created.set(row.kind, (created.get(row.kind) ?? 0) + 1);
    }
  }
  for (const p of pruned)
    exited.set(p.record.kind, (exited.get(p.record.kind) ?? 0) + 1);
  for (const m of merged) {
    const row = store.row(m.candidateId);
    if (row === undefined)
      continue;
    exited.set(row.kind, (exited.get(row.kind) ?? 0) + 1);
  }
  for (const id of faded) {
    const row = store.row(id);
    if (row === undefined)
      continue;
    exited.set(row.kind, (exited.get(row.kind) ?? 0) + 1);
  }
  const out = {};
  for (const kind of kinds) {
    out[kind] = { created: created.get(kind) ?? 0, exited: exited.get(kind) ?? 0 };
  }
  return out;
}
function errorCode2(err) {
  if (err !== null && typeof err === "object" && "code" in err) {
    return String(err.code);
  }
  return err instanceof Error ? err.name : "UNKNOWN";
}
export { PHASES, cyclePartial, BAND_TRANSITION_FIELDS, isJournal, isSelfPageRow, isEntityCard, reconsiderWords, keepCore, retireCore, readMarker, markerDue, cadenceFor, promotionRecordKey, ownerNames, aboutMe, selfRelevantFeeling, laterFeelingWasReflections, laterFeelingWasAwake, namesOwner, REFLECTED_FEELING_KEY, acceptsReflectedFeeling, coreContextFor, curveSinceDay, LOG_SWEEP_EVENT, CYCLE_LEASE_KEY, readLease, leaseStale, runCycle };
