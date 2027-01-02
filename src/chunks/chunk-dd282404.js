// @bun
import {
  CUE_MODE_META,
  DATE_FROM_META,
  DATE_MOVED_TO_META,
  QUIETED_SAID_BY_META,
  TUNABLES as TUNABLES2,
  cueModeOf,
  dateBackPatch,
  dateWasPatch,
  recurrenceOf,
  similarity
} from "./chunk-1dce11a4.js";
import {
  isBeliefRow,
  isHandoff
} from "./chunk-db8e1fe7.js";
import {
  OWN_PLUMBING_META_KEY,
  shownBody
} from "./chunk-5ec37d9b.js";
import {
  meaningBlind
} from "./chunk-2a101a31.js";
import {
  lineOf
} from "./chunk-3400e54b.js";
import {
  SAME_SAID_SOURCES,
  earlierMarkOf,
  headOf,
  headShown,
  notCurrent
} from "./chunk-4497e4d3.js";
import {
  DATE_LEFT_ON_META_KEY,
  DONE_CARRIED_META_KEY,
  FOLD_SOURCE,
  HOLDS_UNTIL_META_KEY,
  HOST_META_KEY,
  READER_FEELINGS_META_KEY,
  READER_SAID_BY_META_KEY,
  READER_SELF_META_KEY,
  READER_US_META_KEY,
  RELAYED_BY_META_KEY,
  RELAYED_FROM_META_KEY,
  SECOND_HAND_META_KEY,
  SETTLES_WHEN_META_KEY,
  SETTLE_HOWS,
  WRITTEN_UP_BY_META_KEY,
  isCardFact,
  isCounterpartIdentityRow,
  isReaderHostRow,
  readerNoteLine,
  saidByOf,
  statusOf,
  stemTerm
} from "./chunk-f6b7d8de.js";
import {
  OCCURRENCE_OF_META,
  RECURRING_META,
  TUNABLES,
  band,
  changedFade,
  clampSalienceAtSeam,
  cosine,
  daysAheadNamed,
  decayCurve,
  defaultClaimFor,
  emotionalIntensity,
  fadeOf,
  isDay,
  isRecurrence,
  isStoreError,
  localDate,
  parseCalendarDate,
  rowToPhysics,
  rowTombstoned,
  sal,
  strength,
  unfade
} from "./chunk-04a2ee62.js";

// src/core/date-hint.ts
var DATE_HINT_TUNABLES = {
  ON: true,
  SHOWN: 2
};
var DATE_HINT_SHOWN_EVENT = "write.date-hint.shown";
function dateHints(entry, today) {
  if (!DATE_HINT_TUNABLES.ON || entry.status === "done")
    return [];
  try {
    const parts = [entry.title, entry.text].filter((p) => typeof p === "string" && p.trim().length > 0);
    const seen = new Set;
    const out = [];
    for (const d of parts.flatMap((p) => daysAheadNamed(p, today)).sort((a, b) => a.day < b.day ? -1 : 1)) {
      if (seen.has(d.day))
        continue;
      seen.add(d.day);
      out.push(d);
    }
    return out.slice(0, DATE_HINT_TUNABLES.SHOWN);
  } catch {
    return [];
  }
}
function namedOtherDays(next, prior, today) {
  if (!DATE_HINT_TUNABLES.ON)
    return [];
  try {
    const range = parseCalendarDate(prior.date);
    if (range === null)
      return [];
    const days = (parts) => parts.filter((p) => typeof p === "string").flatMap((p) => daysAheadNamed(p, today));
    const old = new Set(days([prior.title, prior.text]).map((d) => d.day));
    const words = [next.title, next.text].filter((p) => typeof p === "string").join(`
`);
    const named = days([next.title, next.text]);
    const inside = (d) => d.day >= range.first && d.day <= range.last;
    const others = named.filter((d) => !inside(d));
    const restated = named.filter(inside).some((d) => !others.some((o) => movedFromTo(words, d.words, o.words)));
    if (restated)
      return [];
    const out = new Map;
    for (const d of others) {
      if (!old.has(d.day) && !out.has(d.day))
        out.set(d.day, d);
    }
    return [...out.values()].sort((a, b) => a.day < b.day ? -1 : 1).slice(0, DATE_HINT_TUNABLES.SHOWN);
  } catch {
    return [];
  }
}
function movedFromTo(text, was, now) {
  const esc = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`\\bfrom\\s+(?:the\\s+)?${esc(was)}\\s*,?\\s*(?:to|until|till|through|\u2192|->)\\s+(?:the\\s+)?${esc(now)}`, "i").test(text);
}
function noteDateHintShown(store, entryId, days) {
  if (days.length === 0)
    return false;
  try {
    return store.appendEvent({ name: DATE_HINT_SHOWN_EVENT, day: store.livedDay(), ref: entryId, payload: { days: days.map((d) => d.day) } }) > 0;
  } catch {
    return false;
  }
}
var DATED_ASK_CLAUSE = "a dated thing they must do: its own dated entry, if after today and not done (3 at most)";
var DATED_RULE = `Something they must do by a date, or were told they must, is its own entry with this: only if after today and not done this session, 3 at most; if it needs preparing, the day the prep should start, the real due day kept in the words ("due 03-08; prep from 02-22"). Remind plain for a check or follow-up you set yourself, and for what they asked; quiet for an obligation of theirs that only you stated, until they confirm. A bare "ok" or "yes" to something read out, or to someone else's ask, is not their words.`;
var DATED_WRITE_UP_RULE = `Something they must do by a date, or were told they must, due after the day it was said and not done in it: its own entry with eventDate, not a line inside another, 3 at most per part; if it needs preparing, date it the day the prep should start, the real due day kept in the words. Who said it is less sure second-hand: remind plain when the owner's own words say it (saidBy owner) or for a check that session set itself; an obligation of theirs that only the assistant or someone else stated, or in doubt, quiet; a bare "ok" or "yes" to what was read out or asked by someone else is not their words.`;
function dateHintNote(id, days, plain = false) {
  const named = days.map((d) => d.words === d.day ? d.day : `${d.day} ("${d.words}")`).join(" and ");
  const how = plain ? "with remind: plain, as the reminder it replaces was" : "the day the prep should start, if it needs preparing; remind quiet if it is theirs and they did not say it";
  return `This names ${named} but has no eventDate, so it will not come back then. If it is something to do or that happens then, revise it: updates: ${id} and eventDate (${how}). If not, leave it.`;
}
var SAME_DATED_TUNABLES = {
  ON: true,
  SHOWN: 3,
  NEAR_DAYS: 3
};
var SAME_DATED_SHOWN_EVENT = "write.same-dated.shown";
var SAME_DATED_HINT = `These memories near this one already hold a date close to its date. If one is the same obligation, keep one reminder: put what is new into that one with updates: its id (with this eventDate if this date is the right one), then end this one's date (updates: this id, eventDate: "none"). If it is something else, leave both.`;

// src/core/mint.ts
var NOT_CARRIED_REMIND_META = "notCarriedRemind";
var UPDATES_META_KEY = "updates";
var CLAIMED_DEFAULT_META_KEY = "claimedDefault";
var UNRESOLVED_META_KEY = "unresolved";
var THREAD_CLOSED_BY_META_KEY = "threadClosedBy";
var THREAD_REOPENED_BY_META_KEY = "threadReopenedBy";
var THREAD_MOVED_TO_META_KEY = "threadMovedTo";
function directionOf(method) {
  return method === "content" || method === "content+hint" ? "confirm" : "soften";
}
function mintProposal(store, proposal, opts = {}) {
  const channel = opts.channel ?? "authored";
  const dims = {
    novelty: proposal.salience.novelty ?? null,
    relevance: proposal.salience.relevance ?? 0,
    emotional: proposal.salience.emotional ?? 0,
    predictive: proposal.salience.predictive ?? 0
  };
  const ceiling = channel === "fallback" ? TUNABLES.SWEEP_CLAIM_CEILING : 1;
  const byAbout = channel === "authored" ? defaultClaimFor({
    about: opts.about ?? null,
    status: proposal.facts?.status ?? null,
    saidBy: proposal.facts?.saidBy ?? null,
    kind: proposal.kind
  }) : null;
  const defaultClaim = byAbout === null ? null : byAbout.claim;
  const clamp = clampSalienceAtSeam(dims, proposal.salience.claimed ?? null, ceiling, defaultClaim);
  const resolved = proposal.updates?.resolved ?? null;
  const meta = {};
  if (resolved !== null) {
    meta[UPDATES_META_KEY] = resolved;
    meta["updatesMethod"] = proposal.updates?.method ?? "declared";
  }
  if (proposal.unresolved)
    meta[UNRESOLVED_META_KEY] = true;
  if (proposal.unresolved && typeof proposal.settlesWhen === "string" && proposal.settlesWhen.length > 0) {
    meta[SETTLES_WHEN_META_KEY] = proposal.settlesWhen;
  }
  if (!proposal.unresolved && TUNABLES2.HOLDS_UNTIL && typeof proposal.settlesWhen === "string" && proposal.settlesWhen.length > 0) {
    meta[HOLDS_UNTIL_META_KEY] = proposal.settlesWhen;
  }
  if (proposal.aliases.length > 0)
    meta["aliases"] = [...proposal.aliases];
  if (proposal.feeling !== null)
    meta["feeling"] = proposal.feeling.feeling;
  if (clamp.rawClaim !== null)
    meta["claimedRaw"] = clamp.rawClaim;
  if (clamp.defaulted)
    meta[CLAIMED_DEFAULT_META_KEY] = true;
  if (proposal.eventDate !== null && proposal.remind !== null)
    meta[CUE_MODE_META] = proposal.remind;
  if (proposal.eventDate !== null && proposal.remindQuieted === true)
    meta[QUIETED_SAID_BY_META] = true;
  if (proposal.eventDate !== null && isDay(proposal.eventDate) && isRecurrence(proposal.recurring)) {
    meta[RECURRING_META] = proposal.recurring;
  }
  if (proposal.reminderFrom !== undefined)
    meta[DATE_FROM_META] = proposal.reminderFrom;
  if (proposal.dateLeft !== undefined) {
    if (proposal.dateLeft.on !== undefined)
      meta[DATE_LEFT_ON_META_KEY] = proposal.dateLeft.on;
    if (proposal.dateLeft.doneCarried)
      meta[DONE_CARRIED_META_KEY] = true;
  }
  if (proposal.eventDate === null && proposal.notCarriedRemind !== undefined)
    meta[NOT_CARRIED_REMIND_META] = proposal.notCarriedRemind;
  if (proposal.occurrenceOf !== undefined)
    meta[OCCURRENCE_OF_META] = { reminder: proposal.occurrenceOf.reminder, occurrence: proposal.occurrenceOf.occurrence };
  if (opts.ownPlumbing !== undefined)
    meta[OWN_PLUMBING_META_KEY] = opts.ownPlumbing;
  if (opts.host !== undefined)
    meta[HOST_META_KEY] = opts.host;
  if (opts.readerSelf !== undefined)
    meta[READER_SELF_META_KEY] = { host: opts.readerSelf.host, model: opts.readerSelf.model };
  for (const [k, v] of Object.entries(opts.readerMeta ?? {})) {
    if (k === READER_FEELINGS_META_KEY || k === READER_SAID_BY_META_KEY || k === READER_US_META_KEY)
      meta[k] = v;
  }
  if (opts.relayed !== undefined) {
    meta[RELAYED_FROM_META_KEY] = opts.relayed.from;
    meta[RELAYED_BY_META_KEY] = opts.relayed.by;
  }
  const writeUp = opts.writeUp;
  if (writeUp !== undefined) {
    meta[SECOND_HAND_META_KEY] = true;
    meta[WRITTEN_UP_BY_META_KEY] = proposal.session;
  }
  const learnedOn = Number.isFinite(proposal.at) && proposal.at > 0 ? localDate(proposal.at, store.zone()) : store.today();
  const id = store.put({
    type: "memory",
    kind: proposal.kind,
    body: proposal.content,
    learnedOn,
    ...writeUp?.happenedOn === undefined || writeUp.happenedOn === null ? {} : { happenedOn: writeUp.happenedOn },
    ...proposal.title === null ? {} : { title: proposal.title },
    ...proposal.eventDate === null ? {} : { eventDate: proposal.eventDate },
    ...proposal.facts?.occurredOn === undefined ? {} : { occurredOn: proposal.facts.occurredOn },
    ...proposal.facts?.saidBy === undefined ? {} : { saidBy: proposal.facts.saidBy },
    ...proposal.facts?.status === undefined ? {} : { status: proposal.facts.status },
    ...proposal.tags === undefined || proposal.tags.length === 0 ? {} : { tags: proposal.tags, tagsVia: proposal.tagsVia ?? "write" },
    ...opts.inheritedAbout === undefined ? {} : { about: opts.inheritedAbout.about, ...opts.inheritedAbout.aboutBy === null ? {} : { aboutBy: opts.inheritedAbout.aboutBy } },
    meta,
    band: opts.band ?? "episodic",
    ...opts.model === undefined ? {} : { model: opts.model },
    salience: clamp.salience,
    physics: { birthDay: proposal.day, lastUsedDay: proposal.day },
    source: channel,
    origin: {
      session: writeUp?.session ?? proposal.session,
      scope: proposal.scope,
      ref: proposal.id,
      ...proposal.ownSpanHash === null ? {} : { spanHash: proposal.ownSpanHash }
    }
  });
  if (clamp.event !== null) {
    opts.onEvent?.("salience.lifted", {
      id,
      computed: clamp.event.computed,
      claimed: clamp.event.claimed,
      applied: clamp.event.applied,
      ceiling: clamp.event.ceiling,
      capped: clamp.event.capped
    });
  }
  if (clamp.defaultEvent !== null) {
    opts.onEvent?.("salience.defaulted", {
      id,
      channel,
      class: byAbout?.class ?? null,
      computed: clamp.defaultEvent.computed,
      floor: clamp.defaultEvent.floor,
      applied: clamp.defaultEvent.applied
    });
  }
  let claim = null;
  const direction = opts.claimDirection ?? directionOf(proposal.updates?.method);
  if (resolved !== null && opts.self !== undefined) {
    const outcome = opts.self.noteSelfConfirmation({
      elementId: resolved,
      source: channel,
      direction,
      day: proposal.day,
      session: writeUp?.session ?? proposal.session
    });
    claim = {
      elementId: resolved,
      frozen: outcome.frozen,
      reason: outcome.reason,
      reinforced: outcome.reinforced
    };
    opts.onEvent?.("mint.claim", {
      id,
      element: resolved,
      channel,
      direction,
      frozen: outcome.frozen,
      reason: outcome.reason,
      reinforced: outcome.reinforced
    });
  }
  opts.onEvent?.("mint.proposal", {
    id,
    proposal: proposal.id,
    kind: proposal.kind,
    updates: resolved,
    updatesReason: proposal.updates?.reason ?? "NO_DECLARATION",
    lifted: clamp.lifted,
    defaulted: clamp.defaulted,
    blind: clamp.blind
  });
  return {
    id,
    claim,
    salience: clamp.salience,
    lifted: clamp.lifted,
    defaulted: clamp.defaulted,
    blind: clamp.blind,
    updates: resolved
  };
}

// src/core/reconsolidation.ts
import { randomBytes as randomBytes2 } from "crypto";

// src/core/associate/edges.ts
function pairKey(a, b) {
  return a < b ? `${a}|${b}` : `${b}|${a}`;
}
function edgeWeightAt(e, day, t) {
  const elapsed = day - e.lastDay;
  if (elapsed <= 0)
    return e.weight;
  return e.weight * decayCurve(elapsed, t.S_EDGE, t.EDGE_DECAY_SHAPE);
}
function conducts(weight, t) {
  return weight > t.EDGE_FLOOR;
}
function isDead(e, day, t) {
  return !conducts(edgeWeightAt(e, day, t), t);
}
function strengthen(current, delta, t) {
  const next = current + Math.max(0, delta);
  return next > t.EDGE_CAP ? t.EDGE_CAP : next;
}
function homeostasis(src, weights, t) {
  const next = new Map(weights);
  const evictions = [];
  const live = [...next.entries()].filter(([, w]) => conducts(w, t)).sort((x, y) => y[1] - x[1] || (x[0] < y[0] ? -1 : 1));
  for (const [dst, w] of live.slice(t.MAX_EDGES_PER_NODE)) {
    next.set(dst, 0);
    evictions.push({ src, dst, priorWeight: w, reason: "count-cap" });
  }
  const kept = live.slice(0, t.MAX_EDGES_PER_NODE);
  const total = kept.reduce((sum, [, w]) => sum + w, 0);
  let renormalized = false;
  if (total > t.MAX_OUT_WEIGHT && total > 0) {
    const factor = t.MAX_OUT_WEIGHT / total;
    for (const [dst, w] of kept)
      next.set(dst, w * factor);
    renormalized = true;
  }
  return { next, evictions, renormalized };
}
function planFlush(deltas, day, edgesFrom, t) {
  return plan(deltas, day, edgesFrom, t, (current, delta) => strengthen(current, delta, t));
}
function planProposal(pairs, weight, day, edgesFrom, t) {
  const w = Math.min(t.EDGE_CAP, Math.max(0, weight));
  const nodes = new Map;
  const load = (id) => {
    const have = nodes.get(id);
    if (have !== undefined)
      return have;
    const m = new Map;
    for (const e of edgesFrom(id))
      if (e.dst !== id)
        m.set(e.dst, edgeWeightAt(e, day, t));
    nodes.set(id, m);
    return m;
  };
  const room = (node, dst) => {
    const current = node.get(dst) ?? 0;
    const next = Math.max(current, w);
    if (next === current)
      return true;
    let live = 0;
    let sum = 0;
    for (const v of node.values()) {
      if (!conducts(v, t))
        continue;
      live += 1;
      sum += v;
    }
    const isNew = !conducts(current, t) && conducts(next, t);
    if (isNew && live + 1 > t.MAX_EDGES_PER_NODE)
      return false;
    const after = sum - (conducts(current, t) ? current : 0) + (conducts(next, t) ? next : 0);
    return after <= t.MAX_OUT_WEIGHT + 0.000000000001;
  };
  const rows = new Map;
  const outcomes = [];
  for (const p of pairs) {
    if (p.a === p.b)
      continue;
    const fwd = load(p.a);
    const back = load(p.b);
    if (!room(fwd, p.b) || !room(back, p.a)) {
      outcomes.push({ a: p.a, b: p.b, outcome: "no-room" });
      continue;
    }
    for (const [src, node, dst] of [
      [p.a, fwd, p.b],
      [p.b, back, p.a]
    ]) {
      const current = node.get(dst) ?? 0;
      const next = Math.max(current, w);
      if (next === current)
        continue;
      node.set(dst, next);
      rows.set(`${src}\x00${dst}`, { src, dst, weight: next, lastDay: day });
    }
    outcomes.push({ a: p.a, b: p.b, outcome: "landed" });
  }
  return { rows: [...rows.values()], outcomes };
}
function plan(deltas, day, edgesFrom, t, combine) {
  const nodes = new Map;
  const stored = new Map;
  const load = (id) => {
    const have = nodes.get(id);
    if (have !== undefined)
      return have;
    const decayed = new Map;
    const raw = new Map;
    for (const e of edgesFrom(id)) {
      decayed.set(e.dst, edgeWeightAt(e, day, t));
      raw.set(e.dst, e);
    }
    nodes.set(id, decayed);
    stored.set(id, raw);
    return decayed;
  };
  for (const d of deltas) {
    if (d.a === d.b)
      continue;
    const forward = load(d.a);
    const back = load(d.b);
    forward.set(d.b, combine(forward.get(d.b) ?? 0, d.delta));
    back.set(d.a, combine(back.get(d.a) ?? 0, d.back ?? d.delta));
  }
  const rows = [];
  const evictions = [];
  const renormalized = [];
  for (const [src, weights] of [...nodes].sort((x, y) => x[0] < y[0] ? -1 : 1)) {
    const settled = homeostasis(src, weights, t);
    evictions.push(...settled.evictions);
    if (settled.renormalized)
      renormalized.push(src);
    const raw = stored.get(src) ?? new Map;
    for (const [dst, weight] of [...settled.next].sort((x, y) => x[0] < y[0] ? -1 : 1)) {
      const before = raw.get(dst);
      if (before !== undefined && before.weight === weight && before.lastDay === day)
        continue;
      rows.push({ src, dst, weight, lastDay: day });
    }
  }
  return { rows, evictions, renormalized, nodesTouched: nodes.size };
}
function cueWeightAt(e, day, t) {
  const elapsed = day - e.lastDay;
  if (elapsed <= 0)
    return e.weight;
  return e.weight * decayCurve(elapsed, t.S_CUE, t.EDGE_DECAY_SHAPE);
}
function cueStrengthen(current, delta, t) {
  if (delta >= 0) {
    const cap = t.CUE_W_CAP > 0 ? t.CUE_W_CAP : 1;
    return current + delta * Math.max(0, 1 - current / cap);
  }
  return Math.max(0, current + delta);
}
function planCueFlush(deltas, day, pairsOf, t) {
  const touched = [...new Set(deltas.map((d) => d.token))].sort();
  if (touched.length === 0)
    return { rows: [], scaled: [], tokens: 0 };
  const byToken = new Map;
  const stored = new Map;
  for (const tok of touched)
    byToken.set(tok, new Map);
  for (const e of pairsOf(touched)) {
    const m = byToken.get(e.token);
    if (m === undefined)
      continue;
    m.set(e.id, cueWeightAt(e, day, t));
    stored.set(`${e.token}\x00${e.id}`, e);
  }
  for (const d of deltas) {
    if (!Number.isFinite(d.delta) || d.delta === 0)
      continue;
    const m = byToken.get(d.token);
    const current = m.get(d.id);
    if (current === undefined && d.delta < 0)
      continue;
    m.set(d.id, cueStrengthen(current ?? 0, d.delta, t));
  }
  const rows = [];
  const scaled = [];
  for (const tok of touched) {
    const m = byToken.get(tok);
    const total = [...m.values()].reduce((s, w) => s + w, 0);
    const factor = t.CUE_MAX_OUT > 0 && total > t.CUE_MAX_OUT ? t.CUE_MAX_OUT / total : 1;
    if (factor < 1)
      scaled.push(tok);
    for (const [id, w0] of [...m].sort((x, y) => x[0] < y[0] ? -1 : 1)) {
      const w = w0 * factor;
      const weight = w > t.CUE_FLOOR ? w : 0;
      const before = stored.get(`${tok}\x00${id}`);
      if (before === undefined && weight === 0)
        continue;
      if (before !== undefined && before.weight === weight && before.lastDay === day)
        continue;
      rows.push({ token: tok, id, weight, lastDay: day });
    }
  }
  return { rows, scaled, tokens: touched.length };
}

// src/core/associate/buffer.ts
class DeltaBuffer {
  pairs = new Map;
  add(a, b, delta, back = delta) {
    if (delta <= 0 && back <= 0 || a === b)
      return;
    const key = pairKey(a, b);
    const [lo, hi, ab, ba] = a < b ? [a, b, delta, back] : [b, a, back, delta];
    const have = this.pairs.get(key);
    const nextAb = (have?.delta ?? 0) + ab;
    const nextBa = (have === undefined ? 0 : have.back ?? have.delta) + ba;
    this.pairs.set(key, nextAb === nextBa ? { a: lo, b: hi, delta: nextAb } : { a: lo, b: hi, delta: nextAb, back: nextBa });
  }
  get size() {
    return this.pairs.size;
  }
  pending() {
    return [...this.pairs.values()].map((p) => ({ ...p }));
  }
  drain() {
    const taken = this.pairs;
    this.pairs = new Map;
    return [...taken.values()];
  }
}

class CueBuffer {
  cues = [];
  add(token, id, delta) {
    if (!Number.isFinite(delta) || delta === 0 || token.length === 0 || id.length === 0)
      return;
    this.cues.push({ token, id, delta });
  }
  get size() {
    return this.cues.length;
  }
  pending() {
    return this.cues.map((c) => ({ ...c }));
  }
  drain() {
    const taken = this.cues;
    this.cues = [];
    return taken;
  }
}

// src/core/associate/spread.ts
function spread(input, t) {
  const acc = new Map;
  const seedIds = new Set(input.seeds.map((s) => s.id));
  const queue = new Map;
  const expandedAt = new Set;
  let blocked = 0;
  let expanded = 0;
  let reached = 0;
  let pastHops = false;
  for (const s of input.seeds) {
    if (!input.conducts(s.id)) {
      blocked += 1;
      continue;
    }
    if (!(s.activation > 0))
      continue;
    const have = queue.get(s.id);
    queue.set(s.id, { carried: (have?.carried ?? 0) + s.activation, level: 1 });
  }
  let strongest = 0;
  for (const q of queue.values())
    strongest = Math.max(strongest, q.carried);
  const threshold = strongest * t.SPREAD_MIN_FRACTION;
  let stop = "exhausted";
  for (;; ) {
    const next = head(queue);
    if (next === null) {
      stop = pastHops ? "hop-limit" : "exhausted";
      break;
    }
    if (next.carried < threshold) {
      stop = "threshold";
      break;
    }
    if (expanded >= t.MAX_SPREAD_NODES) {
      stop = "node-limit";
      break;
    }
    queue.delete(next.id);
    expandedAt.add(next.id);
    expanded += 1;
    if (next.level > reached)
      reached = next.level;
    const live = [];
    for (const e of input.edgesFrom(next.id)) {
      if (e.dst === next.id)
        continue;
      const w = edgeWeightAt(e, input.day, t);
      if (!conducts(w, t))
        continue;
      if (!input.conducts(e.dst)) {
        blocked += 1;
        continue;
      }
      live.push({ dst: e.dst, weight: w });
    }
    if (live.length === 0)
      continue;
    const sum = live.reduce((total, e) => total + e.weight, 0);
    const fan = t.FAN_NORMALIZATION ? Math.max(t.MAX_OUT_WEIGHT, sum) : 1;
    if (!(fan > 0))
      continue;
    for (const e of live) {
      if (seedIds.has(e.dst))
        continue;
      const gain = next.carried * t.HOP_DECAY * (e.weight / fan);
      if (gain <= 0)
        continue;
      const have = acc.get(e.dst);
      if (have === undefined) {
        acc.set(e.dst, { activation: gain, depth: next.level, paths: 1, from: new Map([[next.id, gain]]) });
      } else {
        have.activation += gain;
        have.paths += 1;
        have.from.set(next.id, (have.from.get(next.id) ?? 0) + gain);
        if (next.level < have.depth)
          have.depth = next.level;
      }
      if (expandedAt.has(e.dst))
        continue;
      if (next.level >= t.HOPS) {
        pastHops = true;
        continue;
      }
      const waiting2 = queue.get(e.dst);
      if (waiting2 === undefined)
        queue.set(e.dst, { carried: gain, level: next.level + 1 });
      else {
        waiting2.carried += gain;
        if (next.level + 1 < waiting2.level)
          waiting2.level = next.level + 1;
      }
    }
  }
  let waiting = 0;
  if (stop === "node-limit") {
    for (const q of queue.values())
      if (q.carried >= threshold)
        waiting += 1;
  }
  const contributions = [...acc].map(([id, v]) => ({ id, activation: v.activation, depth: v.depth, paths: v.paths, from: Object.fromEntries(v.from) })).sort((a, b) => b.activation - a.activation || (a.id < b.id ? -1 : 1));
  return { contributions, expanded, blocked, stop, depth: reached, waiting };
}
function head(queue) {
  let best = null;
  for (const [id, q] of queue) {
    if (best === null || q.carried > best.carried || q.carried === best.carried && id < best.id) {
      best = { id, carried: q.carried, level: q.level };
    }
  }
  return best;
}

// src/core/associate/tunables.ts
var TUNABLES3 = {
  HEBB_RATE: 0.1,
  EDGE_WEAK_CREDIT: 0,
  EDGE_CAP: 1,
  EDGE_FLOOR: 0.02,
  MAX_EDGES_PER_NODE: 32,
  MAX_OUT_WEIGHT: 4,
  S_EDGE: 30,
  EDGE_DECAY_SHAPE: "exponential",
  HOPS: 2,
  HOP_DECAY: 0.5,
  FAN_NORMALIZATION: true,
  MAX_SPREAD_NODES: 64,
  SPREAD_MIN_FRACTION: 0.02,
  CONTIGUITY_RATE: 0.06,
  CONTIGUITY_WINDOW: 1,
  CONTIGUITY_BACKWARD: 0.5,
  CONTIGUITY_LAG_DECAY: 0.5,
  CONTIGUITY_BATCH_MS: 60000,
  WRITE_LINK_WEIGHT: 0.05,
  WRITE_LINK_TURNS: 1,
  WRITE_LINK_ASKED_MS: 0,
  WRITE_LINK_MAX: 0,
  CO_USE_DEPOSIT: 0.25,
  CO_USE_MAX_MEMBERS: 8,
  SHOWN_TOGETHER_DEPOSIT: 0.05,
  CUE_W_CAP: 1,
  CUE_MAX_OUT: 1.5,
  S_CUE: 60,
  CUE_FLOOR: 0.02,
  CUE_STOP_LIST: [
    "tmp",
    "uds",
    "sock",
    "cross",
    "etc",
    "usr",
    "var",
    /^(?=[0-9a-f]*\d)(?=[0-9a-f]*[a-f])[0-9a-f]{7,}$/,
    "sounds",
    "good",
    "ahead",
    "let",
    "okay",
    "yes",
    "yeah",
    "yep",
    "sure",
    "fine",
    "cool",
    "great",
    "thanks",
    "fyi"
  ]
};
function withTunables(overrides = {}) {
  return { ...TUNABLES3, ...overrides };
}
function tierFactor(tier, t) {
  switch (tier) {
    case "referenced":
      return 1;
    case "surfaced":
      return t.EDGE_WEAK_CREDIT;
    case "footnoted":
    default:
      return 0;
  }
}
function pairCredit(a, b, t) {
  return t.HEBB_RATE * tierFactor(a, t) * tierFactor(b, t);
}

// src/core/associate/at-write.ts
function planAtWrite(memories, t) {
  const fresh = new Set(memories.map((m) => m.id));
  const seen = new Set;
  const pairs = [];
  let linked = 0;
  for (const m of memories) {
    let n = 0;
    for (const other of m.inMind) {
      if (n >= t.WRITE_LINK_MAX)
        break;
      if (other === m.id || fresh.has(other))
        continue;
      const key = m.id < other ? `${m.id}|${other}` : `${other}|${m.id}`;
      if (seen.has(key))
        continue;
      seen.add(key);
      pairs.push({ a: m.id, b: other });
      n += 1;
    }
    if (n > 0)
      linked += 1;
  }
  return { pairs, memories: linked };
}
// src/core/associate/contiguity.ts
function planContiguity(rows, t) {
  const deltas = [];
  let timed = 0;
  let batch = 0;
  let underFloor = 0;
  const flat = (1 + t.CONTIGUITY_BACKWARD) / 2;
  for (let i = 0;i < rows.length; i++) {
    const earlier = rows[i];
    for (let lag = 1;lag <= t.CONTIGUITY_WINDOW; lag++) {
      const later = rows[i + lag];
      if (later === undefined)
        break;
      if (!earlier.fresh && !later.fresh)
        continue;
      if (earlier.id === later.id)
        continue;
      const base = t.CONTIGUITY_RATE * Math.pow(t.CONTIGUITY_LAG_DECAY, lag - 1);
      const real = later.at - earlier.at > t.CONTIGUITY_BATCH_MS;
      const forward = real ? base : base * flat;
      const back = real ? base * t.CONTIGUITY_BACKWARD : base * flat;
      if (!(forward > 0) && !(back > 0))
        continue;
      if (real)
        timed += 1;
      else
        batch += 1;
      if (forward <= t.EDGE_FLOOR)
        underFloor += 1;
      if (back <= t.EDGE_FLOOR)
        underFloor += 1;
      deltas.push(forward === back ? { a: earlier.id, b: later.id, delta: forward } : { a: earlier.id, b: later.id, delta: forward, back });
    }
  }
  return { deltas, pairs: deltas.length, timed, batch, underFloor };
}
// src/core/associate/pending.ts
import {
  appendFileSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  renameSync,
  rmSync,
  statSync,
  utimesSync
} from "fs";
import { randomBytes } from "crypto";
import { join } from "path";
var SESSIONS_DIR = "sessions";
var ASSOCIATION_DIR = "association";
var PENDING_FILE = "pending.jsonl";
var CLAIMS_DIR = "claims";
var PENDING_PAIRS_PER_LINE = 16;
var PENDING_MAX_BYTES = 1024 * 1024;
var PENDING_MARKER_SLACK_BYTES = 16 * 1024;
var PENDING_STALE_CLAIM_MS = 10 * 60000;
function associationDir(dataDir) {
  return join(dataDir, SESSIONS_DIR, ASSOCIATION_DIR);
}
function pendingPath(dataDir) {
  return join(associationDir(dataDir), PENDING_FILE);
}
function claimsDir(dataDir) {
  return join(associationDir(dataDir), CLAIMS_DIR);
}
function codeOf(err) {
  if (err !== null && typeof err === "object") {
    const code = err.code;
    if (typeof code === "string")
      return code;
    const name = err.name;
    if (typeof name === "string")
      return name;
  }
  return "UNKNOWN";
}
function sizeOf(path) {
  try {
    return statSync(path).size;
  } catch {
    return 0;
  }
}
function appendPendingDeltas(dataDir, deltas, opts) {
  if (deltas.length === 0)
    return { ok: true, lines: 0, pairs: 0, droppedPairs: 0, code: null };
  const path = pendingPath(dataDir);
  try {
    mkdirSync(associationDir(dataDir), { recursive: true });
    const size = sizeOf(path);
    if (size >= PENDING_MAX_BYTES) {
      if (size >= PENDING_MAX_BYTES + PENDING_MARKER_SLACK_BYTES) {
        return { ok: false, lines: 0, pairs: 0, droppedPairs: deltas.length, code: "PENDING_FULL" };
      }
      const marker = JSON.stringify({ at: opts.at, day: opts.day, dropped: deltas.length });
      appendFileSync(path, `${marker}
`, { encoding: "utf8", mode: 384 });
      return { ok: true, lines: 1, pairs: 0, droppedPairs: deltas.length, code: "PENDING_FULL" };
    }
    let lines = 0;
    for (let i = 0;i < deltas.length; i += PENDING_PAIRS_PER_LINE) {
      const chunk = deltas.slice(i, i + PENDING_PAIRS_PER_LINE);
      const line = JSON.stringify({
        at: opts.at,
        day: opts.day,
        p: chunk.map((d) => d.back === undefined ? [d.a, d.b, d.delta] : [d.a, d.b, d.delta, d.back])
      });
      appendFileSync(path, `${line}
`, { encoding: "utf8", mode: 384 });
      lines += 1;
    }
    return { ok: true, lines, pairs: deltas.length, droppedPairs: 0, code: null };
  } catch (err) {
    return { ok: false, lines: 0, pairs: 0, droppedPairs: deltas.length, code: codeOf(err) };
  }
}
function appendPendingCues(dataDir, deltas, opts) {
  const usable = deltas.filter((d) => Number.isFinite(d.delta) && d.delta !== 0 && d.token.length > 0 && d.id.length > 0);
  if (usable.length === 0)
    return { ok: true, lines: 0, pairs: 0, droppedPairs: 0, code: null };
  const path = pendingPath(dataDir);
  try {
    mkdirSync(associationDir(dataDir), { recursive: true });
    const size = sizeOf(path);
    if (size >= PENDING_MAX_BYTES) {
      if (size >= PENDING_MAX_BYTES + PENDING_MARKER_SLACK_BYTES) {
        return { ok: false, lines: 0, pairs: 0, droppedPairs: usable.length, code: "PENDING_FULL" };
      }
      const marker = JSON.stringify({ at: opts.at, day: opts.day, dropped: usable.length });
      appendFileSync(path, `${marker}
`, { encoding: "utf8", mode: 384 });
      return { ok: true, lines: 1, pairs: 0, droppedPairs: usable.length, code: "PENDING_FULL" };
    }
    let lines = 0;
    for (let i = 0;i < usable.length; i += PENDING_PAIRS_PER_LINE) {
      const chunk = usable.slice(i, i + PENDING_PAIRS_PER_LINE);
      const line = JSON.stringify({ at: opts.at, day: opts.day, c: chunk.map((d) => [d.token, d.id, d.delta]) });
      appendFileSync(path, `${line}
`, { encoding: "utf8", mode: 384 });
      lines += 1;
    }
    return { ok: true, lines, pairs: usable.length, droppedPairs: 0, code: null };
  } catch (err) {
    return { ok: false, lines: 0, pairs: 0, droppedPairs: usable.length, code: codeOf(err) };
  }
}
function parseLine(raw) {
  let entry;
  try {
    entry = JSON.parse(raw);
  } catch {
    return null;
  }
  if (entry === null || typeof entry !== "object" || Array.isArray(entry))
    return null;
  const rec = entry;
  const at = typeof rec["at"] === "number" ? rec["at"] : null;
  const day = typeof rec["day"] === "number" && Number.isFinite(rec["day"]) && rec["day"] >= 0 ? Math.floor(rec["day"]) : null;
  if (at === null || day === null)
    return null;
  const dropped = typeof rec["dropped"] === "number" ? rec["dropped"] : 0;
  const pairs = [];
  const p = rec["p"];
  if (Array.isArray(p)) {
    for (const item of p) {
      if (!Array.isArray(item) || item.length < 3)
        continue;
      const [a, b, delta, back] = item;
      if (typeof a !== "string" || typeof b !== "string" || typeof delta !== "number")
        continue;
      if (a.length === 0 || b.length === 0 || !Number.isFinite(delta) || delta <= 0)
        continue;
      if (typeof back === "number" && Number.isFinite(back) && back >= 0 && back !== delta)
        pairs.push({ a, b, delta, back });
      else
        pairs.push({ a, b, delta });
    }
  }
  const cues = [];
  const c = rec["c"];
  if (Array.isArray(c)) {
    for (const item of c) {
      if (!Array.isArray(item) || item.length < 3)
        continue;
      const [token, id, delta] = item;
      if (typeof token !== "string" || typeof id !== "string" || typeof delta !== "number")
        continue;
      if (token.length === 0 || id.length === 0 || !Number.isFinite(delta) || delta === 0)
        continue;
      cues.push({ token, id, delta });
    }
  }
  return { at, day, pairs, cues, dropped };
}
function readClaim(path) {
  let text = "";
  try {
    text = readFileSync(path, "utf8");
  } catch {
    return { path, passes: 0, deltas: [], cues: [], day: null, oldestAt: null, droppedPairs: 0, corrupt: 0 };
  }
  const deltas = [];
  const cues = [];
  let passes = 0;
  let corrupt = 0;
  let droppedPairs = 0;
  let day = null;
  let oldestAt = null;
  for (const raw of text.split(`
`)) {
    if (raw.trim().length === 0)
      continue;
    const line = parseLine(raw);
    if (line === null) {
      corrupt += 1;
      continue;
    }
    passes += 1;
    droppedPairs += line.dropped;
    for (const d of line.pairs)
      deltas.push(d);
    for (const d of line.cues)
      cues.push(d);
    day = day === null ? line.day : Math.max(day, line.day);
    oldestAt = oldestAt === null ? line.at : Math.min(oldestAt, line.at);
  }
  return { path, passes, deltas, cues, day, oldestAt, droppedPairs, corrupt };
}
function touch(path, now) {
  try {
    utimesSync(path, now / 1000, now / 1000);
  } catch {}
}
function claimPending(dataDir, opts = {}) {
  const now = opts.now ?? Date.now();
  const staleMs = opts.staleMs ?? PENDING_STALE_CLAIM_MS;
  const id = `apc_${randomBytes(6).toString("hex")}`;
  const dir = claimsDir(dataDir);
  const claims = [];
  try {
    mkdirSync(dir, { recursive: true });
  } catch {
    return claims;
  }
  try {
    renameSync(pendingPath(dataDir), join(dir, `${id}.jsonl`));
    touch(join(dir, `${id}.jsonl`), now);
    claims.push(readClaim(join(dir, `${id}.jsonl`)));
  } catch {}
  let orphans = [];
  try {
    orphans = readdirSync(dir);
  } catch {
    return claims;
  }
  let taken = 0;
  for (const name of orphans) {
    if (!name.endsWith(".jsonl") || name.startsWith(`${id}.`) || name === `${id}.jsonl`)
      continue;
    const from = join(dir, name);
    try {
      if (now - statSync(from).mtimeMs < staleMs)
        continue;
      taken += 1;
      const to = join(dir, `${id}.carried${taken}.jsonl`);
      renameSync(from, to);
      touch(to, now);
      claims.push(readClaim(to));
    } catch {}
  }
  return claims.sort((x, y) => (x.oldestAt ?? 0) - (y.oldestAt ?? 0));
}
function releasePending(claim) {
  try {
    rmSync(claim.path, { force: true });
    return { released: true, stuck: false, code: null };
  } catch (err) {
    const code = codeOf(err);
    try {
      renameSync(claim.path, `${claim.path}.applied`);
      return { released: true, stuck: false, code };
    } catch {
      return { released: false, stuck: true, code };
    }
  }
}

// src/core/associate/index.ts
function cueStopPredicate(list) {
  if (list.length === 0)
    return null;
  const words = new Set;
  const patterns = [];
  for (const e of list) {
    if (typeof e === "string") {
      const w = e.toLowerCase();
      words.add(w);
      words.add(stemTerm(w));
    } else
      patterns.push(e);
  }
  return (word) => words.has(word) || patterns.some((p) => p.test(word));
}
var TERMINAL_ARCHIVE_REASONS = ["episode-regrown", "dream-merge", "corrected"];
var TERMINAL_ARCHIVE_LATCHES = {
  "episode-regrown": "associate.regrown.relink",
  corrected: "associate.corrected.relink"
};
function sweepableReasons(getMeta) {
  return TERMINAL_ARCHIVE_REASONS.filter((r) => {
    const latch = TERMINAL_ARCHIVE_LATCHES[r];
    if (latch === undefined)
      return true;
    try {
      return getMeta !== undefined && getMeta(latch) !== undefined;
    } catch {
      return false;
    }
  });
}
var TERMINAL_ARCHIVE_GRACE_MS = 10 * 60000;
function codeOf2(err) {
  if (err !== null && typeof err === "object") {
    const code = err.code;
    if (typeof code === "string")
      return code;
    const name = err.name;
    if (typeof name === "string")
      return name;
  }
  return "UNKNOWN";
}
var EVENT_RING = 200;
function fadeHorizon(t) {
  for (let h = 1;h < 1e5; h++) {
    if (!conducts(edgeWeightAt({ src: "", dst: "", weight: t.EDGE_CAP, lastDay: 0 }, h, t), t))
      return h;
  }
  return 1e5;
}
function cueFadeHorizon(t) {
  for (let h = 1;h < 1e5; h++) {
    if (!(cueWeightAt({ weight: t.CUE_W_CAP, lastDay: 0 }, h, t) > t.CUE_FLOOR))
      return h;
  }
  return 1e5;
}

class Associate {
  tunables;
  store;
  buffer = new DeltaBuffer;
  cueBuffer = new CueBuffer;
  onEvent;
  ring = [];
  flushing = false;
  cueStop;
  constructor(opts) {
    this.store = opts.store;
    this.tunables = withTunables(opts.tunables);
    this.onEvent = opts.onEvent;
    this.cueStop = cueStopPredicate(this.tunables.CUE_STOP_LIST);
  }
  get observer() {
    return this.store.observer;
  }
  get pending() {
    return this.buffer.size;
  }
  coactivate(members) {
    if (this.observer) {
      this.emit("associate.observer.skip", undefined, { site: "coactivate", members: members.length });
      return { reason: "observer", pairs: 0, members: [], buffered: this.buffer.size };
    }
    const verdicts = [];
    const eligible = [];
    const seen = new Set;
    const denied = new Set(this.store.deniedIds());
    for (const m of members) {
      if (seen.has(m.id))
        continue;
      seen.add(m.id);
      const reason = this.memberReason(m, denied);
      verdicts.push({ id: m.id, reason });
      if (reason === "eligible")
        eligible.push(m);
    }
    if (eligible.length < 2) {
      return {
        reason: "too-few-members",
        pairs: 0,
        members: verdicts,
        buffered: this.buffer.size
      };
    }
    let pairs = 0;
    for (let i = 0;i < eligible.length; i++) {
      for (let j = i + 1;j < eligible.length; j++) {
        const a = eligible[i];
        const b = eligible[j];
        const delta = pairCredit(a.tier, b.tier, this.tunables);
        if (delta <= 0)
          continue;
        this.buffer.add(a.id, b.id, delta);
        pairs += 1;
      }
    }
    this.emit("associate.coactivate", undefined, {
      members: members.length,
      eligible: eligible.length,
      pairs,
      buffered: this.buffer.size
    });
    return { reason: "buffered", pairs, members: verdicts, buffered: this.buffer.size };
  }
  drain() {
    return this.buffer.drain();
  }
  absorb(deltas) {
    if (this.observer) {
      this.emit("associate.observer.skip", undefined, { site: "absorb", deltas: deltas.length });
      return 0;
    }
    let added = 0;
    for (const d of deltas) {
      if (d.delta <= 0 && (d.back ?? d.delta) <= 0 || d.a === d.b)
        continue;
      this.buffer.add(d.a, d.b, d.delta, d.back ?? d.delta);
      added += 1;
    }
    return added;
  }
  contiguity(deltas) {
    if (this.observer) {
      this.emit("associate.observer.skip", undefined, { site: "contiguity", pairs: deltas.length });
      return { reason: "observer", pairs: 0, blocked: 0, frozen: 0, accepted: [] };
    }
    const conductor = this.conductor();
    const accepted = [];
    let blocked = 0;
    let frozen = 0;
    for (const d of deltas) {
      if (d.a === d.b)
        continue;
      if (!conductor(d.a) || !conductor(d.b)) {
        blocked += 1;
        continue;
      }
      if (this.store.row(d.a)?.protected === 1 || this.store.row(d.b)?.protected === 1) {
        frozen += 1;
        continue;
      }
      this.buffer.add(d.a, d.b, d.delta, d.back ?? d.delta);
      accepted.push(d);
    }
    const pairs = accepted.length;
    this.emit("associate.contiguity", undefined, { pairs, blocked, frozen, buffered: this.buffer.size });
    return { reason: pairs > 0 ? "buffered" : "nothing-to-link", pairs, blocked, frozen, accepted };
  }
  deposit(deltas, site) {
    if (this.observer) {
      this.emit("associate.observer.skip", undefined, { site, pairs: deltas.length });
      return { pairs: 0, blocked: 0, frozen: 0 };
    }
    const conductor = this.conductor();
    let pairs = 0;
    let blocked = 0;
    let frozen = 0;
    for (const d of deltas) {
      if (d.a === d.b || !(d.delta > 0))
        continue;
      if (!conductor(d.a) || !conductor(d.b)) {
        blocked += 1;
        continue;
      }
      if (this.store.row(d.a)?.protected === 1 || this.store.row(d.b)?.protected === 1) {
        frozen += 1;
        continue;
      }
      this.buffer.add(d.a, d.b, d.delta, d.back ?? d.delta);
      pairs += 1;
    }
    this.emit("associate.deposit", undefined, { site, pairs, blocked, frozen, buffered: this.buffer.size });
    return { pairs, blocked, frozen };
  }
  pendingDeltas() {
    return this.buffer.pending();
  }
  flush(day) {
    const d = day ?? this.store.livedDay();
    const empty = {
      reason: "nothing-buffered",
      day: d,
      pairs: 0,
      rows: 0,
      evictions: [],
      renormalized: 0,
      nodesTouched: 0,
      blocked: 0,
      dropped: 0,
      swept: 0
    };
    if (this.observer) {
      this.emit("associate.observer.skip", undefined, { site: "flush", buffered: this.buffer.size });
      return { ...empty, reason: "observer" };
    }
    if (this.flushing) {
      this.emit("associate.flush.busy", undefined, { buffered: this.buffer.size });
      return { ...empty, reason: "busy", pairs: this.buffer.size };
    }
    this.flushing = true;
    try {
      const deltas = this.buffer.drain();
      if (deltas.length === 0)
        return empty;
      return this.publish(deltas, d);
    } finally {
      this.flushing = false;
    }
  }
  publish(deltas, day) {
    const conductor = this.conductor();
    const trains = (id) => conductor(id) && this.store.row(id)?.protected !== 1;
    const live = [];
    let blocked = 0;
    for (const p of deltas) {
      if (trains(p.a) && trains(p.b))
        live.push(p);
      else
        blocked += 1;
    }
    const plan2 = planFlush(live, day, (id) => this.edgeStates(id), this.tunables);
    const rows = plan2.rows.map((r) => ({
      src: r.src,
      dst: r.dst,
      weight: r.weight,
      day: r.lastDay
    }));
    if (rows.length > 0) {
      try {
        this.store.linkMany(rows);
      } catch (err) {
        this.emit("associate.flush.failed", undefined, {
          day,
          pairs: deltas.length,
          rows: rows.length,
          dropped: live.length,
          error: codeOf2(err)
        });
        return {
          reason: "failed",
          day,
          pairs: deltas.length,
          rows: 0,
          evictions: [],
          renormalized: 0,
          nodesTouched: plan2.nodesTouched,
          blocked,
          dropped: live.length,
          swept: 0,
          error: err instanceof Error ? err.message : String(err),
          code: codeOf2(err)
        };
      }
    }
    for (const ev of plan2.evictions) {
      this.emit("associate.edge.evicted", ev.src, {
        dst: ev.dst,
        priorWeight: ev.priorWeight,
        reason: ev.reason
      });
    }
    const { swept, archived: sweptArchived } = this.sweep(day);
    this.emit("associate.flush.done", undefined, {
      day,
      pairs: deltas.length,
      rows: rows.length,
      blocked,
      evicted: plan2.evictions.length,
      renormalized: plan2.renormalized.length,
      swept
    });
    return {
      reason: "flushed",
      day,
      pairs: deltas.length,
      rows: rows.length,
      evictions: plan2.evictions,
      renormalized: plan2.renormalized.length,
      renormalizedNodes: plan2.renormalized,
      linkedIds: [...new Set(live.flatMap((p) => [p.a, p.b]))],
      nodesTouched: plan2.nodesTouched,
      blocked,
      dropped: 0,
      swept,
      ...sweptArchived > 0 ? { sweptArchived } : {}
    };
  }
  sweep(day) {
    let dead = 0;
    let archived = 0;
    if (this.store.sweepEdges !== undefined) {
      try {
        dead = this.store.sweepEdges({ floor: this.tunables.EDGE_FLOOR, staleOnOrBefore: day - fadeHorizon(this.tunables) }, (e) => isDead({ src: e.src, dst: e.dst, weight: e.weight, lastDay: e.last_day }, day, this.tunables));
      } catch (err) {
        this.emit("associate.sweep.failed", undefined, { day, error: codeOf2(err) });
      }
    }
    if (this.store.sweepArchivedEdges !== undefined) {
      try {
        const getMeta = this.store.getMeta === undefined ? undefined : (key) => this.store.getMeta?.(key);
        archived = this.store.sweepArchivedEdges(sweepableReasons(getMeta), TERMINAL_ARCHIVE_GRACE_MS);
      } catch (err) {
        this.emit("associate.sweep.failed", undefined, { day, error: codeOf2(err), archived: true });
      }
    }
    return { swept: dead + archived, archived };
  }
  propose(pairs, weight, day) {
    const d = day ?? this.store.livedDay();
    const empty = {
      reason: "nothing-to-link",
      day: d,
      pairs: 0,
      landed: [],
      rows: 0,
      noRoom: 0,
      blocked: 0,
      frozen: 0
    };
    if (this.observer) {
      this.emit("associate.observer.skip", undefined, { site: "propose", pairs: pairs.length });
      return { ...empty, reason: "observer" };
    }
    const conductor = this.conductor();
    const live = [];
    const seen = new Set;
    let blocked = 0;
    let frozen = 0;
    for (const p of pairs) {
      if (p.a === p.b)
        continue;
      const key = p.a < p.b ? `${p.a}|${p.b}` : `${p.b}|${p.a}`;
      if (seen.has(key))
        continue;
      seen.add(key);
      if (!conductor(p.a) || !conductor(p.b)) {
        blocked += 1;
        continue;
      }
      if (this.store.row(p.a)?.protected === 1 || this.store.row(p.b)?.protected === 1) {
        frozen += 1;
        continue;
      }
      live.push(p);
    }
    if (live.length === 0)
      return { ...empty, blocked, frozen };
    const w = weight ?? this.tunables.HEBB_RATE;
    const plan2 = planProposal(live, w, d, (id) => this.edgeStates(id), this.tunables);
    const landed = plan2.outcomes.filter((o) => o.outcome === "landed").map((o) => ({ a: o.a, b: o.b }));
    const noRoom = plan2.outcomes.length - landed.length;
    const rows = plan2.rows.map((r) => ({ src: r.src, dst: r.dst, weight: r.weight, day: r.lastDay }));
    if (rows.length > 0) {
      try {
        this.store.linkMany(rows);
      } catch (err) {
        this.emit("associate.propose.failed", undefined, { day: d, pairs: live.length, error: codeOf2(err) });
        return { ...empty, reason: "failed", blocked, frozen, code: codeOf2(err) };
      }
    }
    this.emit("associate.propose", undefined, {
      day: d,
      pairs: live.length,
      weight: w,
      landed: landed.length,
      noRoom,
      rows: rows.length,
      blocked,
      frozen
    });
    return {
      reason: landed.length > 0 ? "linked" : "no-room",
      day: d,
      pairs: landed.length,
      landed,
      rows: rows.length,
      noRoom,
      blocked,
      frozen
    };
  }
  get pendingCues() {
    return this.cueBuffer.size;
  }
  depositCues(deltas) {
    if (this.observer) {
      this.emit("associate.observer.skip", undefined, { site: "cues", deltas: deltas.length });
      return { deltas: 0, blocked: 0 };
    }
    if (!TUNABLES.CUE_LEARNING)
      return { deltas: 0, blocked: 0 };
    const conductor = this.conductor();
    let taken = 0;
    let blocked = 0;
    for (const d of deltas) {
      if (!Number.isFinite(d.delta) || d.delta === 0 || d.token.length === 0)
        continue;
      if (!conductor(d.id) || this.store.row(d.id)?.protected === 1) {
        blocked += 1;
        continue;
      }
      this.cueBuffer.add(d.token, d.id, d.delta);
      taken += 1;
    }
    return { deltas: taken, blocked };
  }
  drainCues() {
    return this.cueBuffer.drain();
  }
  absorbCues(deltas) {
    if (this.observer) {
      this.emit("associate.observer.skip", undefined, { site: "absorbCues", deltas: deltas.length });
      return 0;
    }
    let added = 0;
    for (const d of deltas) {
      if (!Number.isFinite(d.delta) || d.delta === 0)
        continue;
      this.cueBuffer.add(d.token, d.id, d.delta);
      added += 1;
    }
    return added;
  }
  flushCues(day) {
    const d = day ?? this.store.livedDay();
    const empty = { reason: "nothing-buffered", day: d, deltas: 0, blocked: 0, rows: 0, tokens: 0, scaled: 0, swept: 0 };
    if (this.observer) {
      this.emit("associate.observer.skip", undefined, { site: "flushCues", buffered: this.cueBuffer.size });
      return { ...empty, reason: "observer" };
    }
    if (this.flushing)
      return { ...empty, reason: "busy", deltas: this.cueBuffer.size };
    const read = this.store.cueEdgesFor;
    const write = this.store.writeCueEdges;
    if (read === undefined || write === undefined) {
      const gone = this.cueBuffer.drain().length;
      return gone === 0 ? empty : { ...empty, reason: "failed", deltas: gone, code: "NO_CUE_TABLE" };
    }
    this.flushing = true;
    try {
      const deltas = this.cueBuffer.drain();
      if (deltas.length === 0)
        return empty;
      const conductor = this.conductor();
      const stop = this.cueStop;
      const kept = stop === null ? deltas : deltas.filter((x) => !stop(x.token));
      const stopped = deltas.length - kept.length;
      const counted = stop === null ? {} : { stopped };
      const live = kept.filter((x) => conductor(x.id) && this.store.row(x.id)?.protected !== 1);
      const blocked = kept.length - live.length;
      const plan2 = planCueFlush(live, d, (tokens) => read.call(this.store, tokens).map((r) => ({ token: r.token, id: r.memory_id, weight: r.weight, lastDay: r.last_day })), this.tunables);
      try {
        if (plan2.rows.length > 0) {
          write.call(this.store, plan2.rows.map((r) => ({ token: r.token, memoryId: r.id, weight: r.weight, lastDay: r.lastDay, source: "use" })));
        }
      } catch (err) {
        this.emit("associate.cues.failed", undefined, { day: d, deltas: deltas.length, rows: plan2.rows.length, error: codeOf2(err) });
        return { ...empty, reason: "failed", deltas: deltas.length, blocked, ...counted, code: codeOf2(err) };
      }
      let swept = 0;
      if (this.store.sweepCueEdges !== undefined) {
        try {
          swept = this.store.sweepCueEdges({ staleOnOrBefore: d - cueFadeHorizon(this.tunables) }, (r) => !(cueWeightAt({ weight: r.weight, lastDay: r.last_day }, d, this.tunables) > this.tunables.CUE_FLOOR));
        } catch (err) {
          this.emit("associate.sweep.failed", undefined, { day: d, error: codeOf2(err), cues: true });
        }
      }
      this.emit("associate.cues.done", undefined, {
        day: d,
        deltas: deltas.length,
        blocked,
        rows: plan2.rows.length,
        tokens: plan2.tokens,
        scaled: plan2.scaled.length,
        swept,
        ...counted
      });
      return { reason: "flushed", day: d, deltas: deltas.length, blocked, rows: plan2.rows.length, tokens: plan2.tokens, scaled: plan2.scaled.length, swept, ...counted };
    } finally {
      this.flushing = false;
    }
  }
  learnedCues(terms, day) {
    const out = new Map;
    const stop = this.cueStop;
    const tokens = stop === null ? terms : terms.filter((t) => !stop(t));
    if (this.observer || !TUNABLES.CUE_LEARNING || tokens.length === 0 || this.store.cueEdgesFor === undefined)
      return out;
    let rows = [];
    let d;
    try {
      d = day ?? this.store.livedDay();
      rows = this.store.cueEdgesFor(tokens);
    } catch {
      return out;
    }
    if (rows.length === 0)
      return out;
    const conductor = this.conductor();
    for (const r of rows) {
      const weight = cueWeightAt({ weight: r.weight, lastDay: r.last_day }, d, this.tunables);
      if (!(weight > this.tunables.CUE_FLOOR) || !conductor(r.memory_id))
        continue;
      const list = out.get(r.token) ?? [];
      list.push({ id: r.memory_id, weight });
      out.set(r.token, list);
    }
    return out;
  }
  spreadFrom(seeds, day) {
    const d = day ?? this.store.livedDay();
    return spread({
      seeds,
      day: d,
      edgesFrom: (id) => this.edgeStates(id),
      conducts: this.conductor()
    }, this.tunables);
  }
  partnersOf(ids, day) {
    const d = day ?? this.store.livedDay();
    const out = new Map;
    for (const id of new Set(ids)) {
      const row = this.store.row(id);
      if (row === undefined || row.archived !== 0 || row.superseded_by !== null)
        continue;
      const partners = [];
      for (const e of this.edgeStates(id)) {
        const w = edgeWeightAt(e, d, this.tunables);
        if (conducts(w, this.tunables))
          partners.push({ id: e.dst, weight: w });
      }
      if (partners.length > 0)
        out.set(id, partners);
    }
    return out;
  }
  weightAt(src, dst, day) {
    const d = day ?? this.store.livedDay();
    const row = this.edgeStates(src).find((e) => e.dst === dst);
    return row === undefined ? 0 : edgeWeightAt(row, d, this.tunables);
  }
  linked(a, b, day) {
    const d = day ?? this.store.livedDay();
    const live = this.conductor();
    if (!live(a) || !live(b))
      return false;
    return conducts(this.weightAt(a, b, d), this.tunables);
  }
  retargetOnSupersede(oldId, newId, day) {
    const d = day ?? this.store.livedDay();
    const empty = {
      reason: "nothing-buffered",
      day: d,
      pairs: 0,
      rows: 0,
      evictions: [],
      renormalized: 0,
      nodesTouched: 0,
      blocked: 0,
      dropped: 0,
      swept: 0
    };
    if (this.observer) {
      this.emit("associate.observer.skip", undefined, { site: "retarget" });
      return { ...empty, reason: "observer" };
    }
    const conductor = this.conductor();
    const inherited = new Map;
    for (const e of this.edgeStates(oldId)) {
      if (e.dst === newId)
        continue;
      const w = edgeWeightAt(e, d, this.tunables);
      if (!conducts(w, this.tunables) || !conductor(e.dst))
        continue;
      inherited.set(e.dst, Math.max(inherited.get(e.dst) ?? 0, w));
    }
    if (inherited.size === 0)
      return empty;
    const cap = this.tunables.EDGE_CAP;
    const forward = new Map(this.edgeStates(newId).map((e) => [e.dst, edgeWeightAt(e, d, this.tunables)]));
    const rows = [];
    for (const [dst, w] of [...inherited].sort((x, y) => x[0] < y[0] ? -1 : 1)) {
      const back = this.edgeStates(dst).find((e) => e.dst === newId);
      const backWeight = back === undefined ? 0 : edgeWeightAt(back, d, this.tunables);
      rows.push({ src: newId, dst, weight: Math.min(cap, Math.max(forward.get(dst) ?? 0, w)), day: d });
      rows.push({ src: dst, dst: newId, weight: Math.min(cap, Math.max(backWeight, w)), day: d });
    }
    try {
      this.store.linkMany(rows);
    } catch (err) {
      this.emit("associate.retarget.failed", oldId, {
        successor: newId,
        rows: rows.length,
        error: err instanceof Error ? err.name : "UNKNOWN"
      });
      return {
        ...empty,
        reason: "failed",
        rows: 0,
        dropped: inherited.size,
        swept: 0,
        error: err instanceof Error ? err.message : String(err)
      };
    }
    this.emit("associate.retarget", oldId, { successor: newId, edges: inherited.size, day: d });
    return { ...empty, reason: "flushed", pairs: inherited.size, rows: rows.length, nodesTouched: inherited.size + 1 };
  }
  events(name) {
    return this.ring.filter((e) => name === undefined || e.name === name).map((e) => ({ ...e }));
  }
  memberReason(m, denied) {
    if (tierFactor(m.tier, this.tunables) <= 0)
      return "ignorable-tier";
    if (denied.has(m.id))
      return "removed";
    const row = this.store.row(m.id);
    if (row === undefined)
      return "unknown-id";
    if (row.superseded_by !== null)
      return "superseded";
    if (row.archived === 1)
      return "archived";
    if (row.protected === 1)
      return "frozen-protected";
    return "eligible";
  }
  conductor() {
    const denied = new Set(this.store.deniedIds());
    const memo = new Map;
    return (id) => {
      const have = memo.get(id);
      if (have !== undefined)
        return have;
      const row = denied.has(id) ? undefined : this.store.row(id);
      const ok = row !== undefined && row.archived === 0 && row.superseded_by === null && !isCardFact(row);
      memo.set(id, ok);
      return ok;
    };
  }
  edgeStates(id) {
    return this.store.edgesFrom(id).map((r) => ({ src: r.src, dst: r.dst, weight: r.weight, lastDay: r.last_day }));
  }
  emit(name, ref, data) {
    const event = { at: Date.now(), name };
    if (ref !== undefined)
      event.ref = ref;
    if (data !== undefined)
      event.data = data;
    this.ring.push(event);
    if (this.ring.length > EVENT_RING)
      this.ring.shift();
    this.onEvent?.(event);
  }
}
// src/core/reconsolidation.ts
var CONTRADICTION_TUNABLES = {
  WHY_CHARS: 300,
  NEIGHBOURS: 3,
  NEIGHBOUR_CANDIDATES: 8,
  NEIGHBOUR_LEXICAL: 0.4,
  NEIGHBOUR_COSINE: 0.7,
  EXCERPT_CHARS: 160,
  NEIGHBOURS_PER_CALL: 12,
  UPDATE_COSINE: 0.3,
  GUARD_BAR_QUANTILE: 0.6,
  GUARD_BAR_PAIRS: 2000,
  GUARD_BAR_SAMPLE: 400,
  GUARD_BAR_MIN_VECTORS: 50,
  HELD_TEXT_CHARS: 600,
  HELD_READ_ROWS: 5000,
  SAMENESS_MIN_WORDS: 8,
  SAMENESS_SHARED_SHARE: 0.1,
  SAMENESS_COSINE_MARGIN: 0.1,
  SLOT_COSINE: 0.85,
  SLOT_LINEAGE_COSINE: 0.8,
  SLOT_TITLE_COSINE: 0.85,
  SLOT_WINDOW_DAYS: 7,
  SLOT_CANDIDATES: 12,
  SLOT_FADE: 1,
  SLOT_PER_NIGHT: 4,
  SLOT_EXPIRY_DAYS: 14,
  RETELL_COSINE: 0.895,
  RETELL_WORDS: 0.55,
  RETELL_WORD_MATCH: 0.79
};
var GUARD_BAR_META = "reconsolidation.guardBar";
var SLOT_SOURCE = "slot";
var RETELL_SOURCE = "retell";
var CORRECTED_REASON = "corrected";
var FULFILLED_SOURCE = "fulfilled";
var DREAM_MERGE_SOURCE = "dream-merge";
var FOLD_SOURCE_CORRECTED = "fold-source-corrected";
var PRESSURE_UNDONE_REASON = "pressure-undone";
var CONTRADICTION_FLAGGED_EVENT = "contradiction.flagged";
var CONTRADICTION_SETTLED_EVENT = "contradiction.settled";
var CONTRADICTION_UNDONE_EVENT = "contradiction.undone";
var CONTRADICTION_HELD_EVENT = "contradiction.held";
var CONTRADICTION_PROPOSED_EVENT = "contradiction.proposed";
var NEIGHBOURS_HINT = "These existing memories are close to what you just wrote. Is the new one the newer state of the same thing as one of them (a status moved on, a decision made, the latest release or result)? Then settle it now: remember with only settle {holds: the new id, over: the old id, how: changed, why}; text beside it is stored as a separate memory. If it corrects one, how: corrected; if they disagree and you can't tell which holds, how: open. Otherwise do nothing.";
var THEY_SAID = "they said";
function theySaid(row) {
  return saidByOf(row?.said_by ?? null) === "owner" ? THEY_SAID : null;
}
function theirsBehindNote(back, over, holds) {
  const lead = `${over} is marked as something they said`;
  return back ? `${lead}. If this is your guess and nothing they said or that happened changed it, put it back: remember with only settle {holds: "${over}", over: "${holds}", how: "changed", why}.` : `${lead}; check with them if they didn't change it.`;
}
var OPEN_ASK_NOTE = 'This looks like the answer to an open ask. If this answers it, close it: remember with only settle {holds: the new id, over: this id, how: changed, why: "answered"}. If not, leave it.';
var OPEN_ASK_DATED_NOTE = "This looks like the answer to an open ask that holds a reminder date. If this answers it, close it: remember with updates: this id, status: done, and a short text saying what the answer was. A repeating one closes for this time only and comes back on its next date. If not, leave it.";
var SLOT_HINT = "This reads as the newer state of the same thing as the memory in `slot`, so that one was marked as possibly out of date, provisionally; tonight's dream confirms or undoes it. If it is, settle it now: remember with only settle {holds, over, how: changed, why}; text beside it is stored as a separate memory. If they are two different things, do nothing.";
function retoldNote(pair, over, title) {
  return `This was a near-copy of ${over}${title === null ? "" : ` (${title})`}, so it was settled for you: the new one holds and that one is shown as earlier. Nothing to do. If they are two different things, remember with settle {pair: "${pair}", undo: true}.`;
}
var HELD_HINT = "The memory you named in updates looks unrelated to what you just wrote (few words in common, not close in meaning), so it was left as it was: not changed, not corrected, not closed, not linked. Its title and text are here. If the new memory does change, correct or answer it, settle it now: remember with only settle {holds, over, how, why}; text beside it is stored as a separate memory. To close an open item anyway, settle with how: changed (open keeps both, so the item stays open). If not, do nothing.";
function refuse(reason, detail) {
  return { ok: false, reason, detail };
}
function round(n) {
  return Math.round(n * 1000) / 1000;
}
function newPairId() {
  return `ctr_${randomBytes2(6).toString("hex")}`;
}
function feelingInvite(over, felt) {
  return `${over} still carries a feeling (${String(round(felt))}, its latest). If it sits differently now that this holds, record how it feels now \u2014 a feeling-now on ${over} (remember's feelingsNow, a dream's feeling-now, a reflection's feelings); its weight follows the latest, and the first is kept.`;
}
function cleanWhy(why) {
  const t = (why ?? "").replace(/\s+/g, " ").trim();
  return t.length === 0 ? null : t.slice(0, CONTRADICTION_TUNABLES.WHY_CHARS);
}
function readHow(v) {
  return typeof v === "string" && SETTLE_HOWS.includes(v) ? v : null;
}
function pairStanding(store, pair) {
  const live = (id) => {
    const r = store.row(id);
    return r !== undefined && r.archived === 0 && r.superseded_by === null && !rowTombstoned(r);
  };
  return live(pair.a) && live(pair.b);
}
function handoffRow(store, row) {
  if (row.type !== "schema")
    return false;
  try {
    return isHandoff(store.readProse(row.id));
  } catch {
    return false;
  }
}
function doorRefusal(store, id, opts = {}) {
  const row = store.row(id);
  if (row === undefined || handoffRow(store, row))
    return refuse("unknown-memory", `There is no memory ${id}.`);
  if (rowTombstoned(row))
    return refuse("removed", `${id} was removed by the owner.`);
  if (row.type !== "memory" && !(opts.beliefMay === true && isBeliefRow(row))) {
    return refuse("not-a-memory", `${id} is not a memory (a ${row.type} row): a belief or an entity changes through a new memory that updates it, and a journal chapter is not a claim.`);
  }
  if (row.superseded_by !== null) {
    return refuse("moved-on", `${id} was replaced by ${row.superseded_by}; settle with that one.`);
  }
  if (row.archived === 1)
    return refuse("archived", `${id} is archived (${row.archived_reason ?? "archived"}), so it is out of recall already.`);
  return null;
}
function beliefOverRefusal(store, over, actor) {
  const row = store.row(over);
  if (row === undefined || !isBeliefRow(row))
    return null;
  if (actor === "owner" || actor === "session")
    return null;
  if (actor === "reflection") {
    let contested = false;
    try {
      contested = store.readProse(over).meta["contested"] !== undefined;
    } catch {
      contested = false;
    }
    if (contested)
      return null;
  }
  return refuse("belief-takes-pressure", `${over} is a belief: ${actor === "reflection" ? "a reflection lets one go only once life has contested it" : "only the owner or an awake session corrects one at once"}. File the memory that goes against it as contrary support instead; that presses it through its bar.`);
}
function readerIdentityRefusal(store, holds, over, how, fromReader) {
  const h = store.row(holds);
  const o = store.row(over);
  if (fromReader && (isCounterpartIdentityRow(h) || isCounterpartIdentityRow(o))) {
    const id = isCounterpartIdentityRow(o) ? over : holds;
    return refuse("reader-over-identity", `${id} is the counterpart's own (about me or us, core, or a belief), and this settle comes from another host: nothing was settled. To say what changed, write your own memory with updates: ${id}; it is kept as yours beside it.`);
  }
  if (how !== "open" && isReaderHostRow(h) && isCounterpartIdentityRow(o)) {
    return refuse("reader-over-identity", `${holds} was written from another host and ${over} is the counterpart's own (about me or us, core, or a belief): one never stands over the other. Nothing was settled. To say what changed, write your own memory with updates: ${over}; it is kept beside it.`);
  }
  return null;
}
function memoryRefusal(store, id, moves) {
  const door = doorRefusal(store, id, { beliefMay: moves });
  if (door !== null)
    return door;
  const row = store.row(id);
  if (moves && row.protected === 1)
    return refuse("protected", `${id} is protected by the owner: it can be marked open, never changed or corrected.`);
  if (moves && (row.band === "identity" || row.promoted_identity === 1)) {
    return refuse("core-takes-pressure", `${id} is a core memory: it changes only slowly, through a new memory that updates it (pressure over days). It can be marked open now.`);
  }
  return null;
}
function settle(store, input, opts = {}) {
  if (store.observer)
    return refuse("observer", "This session is an observer: it reads the store and writes nothing. Nothing was settled.");
  const asked = readHow(input.how);
  if (asked === null)
    return refuse("how-unknown", `how is one of ${SETTLE_HOWS.join(", ")}.`);
  let how = asked;
  const day = input.day ?? store.livedDay();
  let pair;
  let holds = input.holds?.trim() || undefined;
  let over = input.over?.trim() || undefined;
  if (input.pair !== undefined && input.pair.trim().length > 0) {
    pair = store.contradiction(input.pair.trim());
    if (pair === undefined)
      return refuse("pair-unknown", `There is no contradiction ${input.pair}.`);
    if (pair.state === "withdrawn")
      return refuse("pair-withdrawn", `${pair.id} was withdrawn: the dream that flagged it was undone.`);
    const members = [pair.a, pair.b];
    if (holds !== undefined && !members.includes(holds))
      return refuse("not-in-pair", `${holds} is not one of ${pair.id}'s two memories (${pair.a}, ${pair.b}).`);
    if (over !== undefined && !members.includes(over))
      return refuse("not-in-pair", `${over} is not one of ${pair.id}'s two memories (${pair.a}, ${pair.b}).`);
    if (holds === undefined && over !== undefined)
      holds = over === pair.a ? pair.b : pair.a;
    if (holds === undefined) {
      if (how !== "open")
        return refuse("holds-required", `Say which memory holds now: holds is ${pair.a} or ${pair.b}.`);
      holds = pair.b;
    }
    over = holds === pair.a ? pair.b : pair.a;
  } else {
    if (holds === undefined || over === undefined) {
      return refuse("holds-required", "Name the pair (pair: its id), or both memories: holds (the one that holds now) and over (the one it changes, corrects or disagrees with).");
    }
    if (holds === over)
      return refuse("same-memory", `holds and over are both ${holds}.`);
    pair = store.contradictionBetween(holds, over);
  }
  if (input.actor !== "owner") {
    const blocked = readerIdentityRefusal(store, holds, over, how, input.readerHost === true);
    if (blocked !== null)
      return blocked;
  }
  const reversalNotes = [];
  if (pair !== undefined && pair.state === "settled" && input.actor !== "owner" && isReversal(store, pair, holds, over, how, "owner") && settledByOwner(store, pair.id)) {
    return refuse("already-settled", `${pair.id} is already settled: the owner settled ${over} over ${holds}, so it stands as theirs. Tell them: they can settle ${holds} over ${over} themselves (counterparts settle --holds ${holds} --against ${over} --how changed --why "...") or undo it (counterparts settle --undo ${pair.id}).`);
  }
  if (pair !== undefined && pair.state === "settled" && isReversal(store, pair, holds, over, how, input.actor)) {
    const bad2 = memoryRefusal(store, over, true) ?? memoryRefusal(store, holds, false);
    if (bad2 !== null)
      return bad2;
    const was = pair.id;
    const u = undo(store, { pair: pair.id, actor: input.actor, actorId: input.actorId ?? null, why: `reversed: ${holds} holds again over ${over}`, day }, opts.retarget === undefined ? {} : { retarget: opts.retarget });
    if (!u.ok)
      return refuse("already-settled", `${pair.id} is already settled (${over} over ${holds}) and could not be reversed: ${u.detail}`);
    reversalNotes.push(`${over} had held over ${holds} (${was}); that settle was undone and the two reordered.`);
    pair = store.contradictionBetween(holds, over);
  }
  if (pair !== undefined && pair.state === "settled") {
    const again = input.actor === "owner" ? `Undo it first \u2014 counterparts settle --undo ${pair.via ?? pair.id} \u2014 then settle again.` : retellSettleStands(store, pair.id) ? `The engine settled it as a near-copy. If they are two different things, remember with settle {pair: "${pair.id}", undo: true}.` : `If it is settled wrongly, tell the owner: undoing a settle is theirs (counterparts settle --undo ${pair.via ?? pair.id}).`;
    const stands = pair.holds !== null && pair.over !== null ? `: ${pair.holds} holds over ${pair.over}` : "";
    return refuse("already-settled", `${pair.id} is already settled (${pair.how ?? "settled"}${pair.via === null ? "" : `, through ${pair.via}`})${stands}. ${again}`);
  }
  const guardNotes = [];
  if (how !== "open" && input.actor !== "owner") {
    const o = store.row(over);
    const h = store.row(holds);
    if (o !== undefined && h !== undefined && slotExempt(o) && !slotExempt(h)) {
      how = "open";
      guardNotes.push(`${over} is a reading or a world memory and ${holds} is not, so it was not faded: the two were kept side by side (open). If one claim in it was wrong, write that claim, corrected, as a memory of its own.`);
    }
  }
  const bad = memoryRefusal(store, over, how !== "open") ?? memoryRefusal(store, holds, false) ?? (how === "open" ? null : beliefOverRefusal(store, over, input.actor));
  if (bad !== null)
    return bad;
  return supersede(store, {
    holds,
    over,
    how,
    source: opts.source ?? "settle",
    actor: input.actor,
    actorId: input.actorId ?? null,
    why: input.why ?? null,
    day,
    ...pair === undefined ? {} : { pair },
    ...how !== asked ? { asked } : {},
    ...opts.closeFlags === undefined ? {} : { closeFlags: opts.closeFlags },
    ...opts.howSent === undefined ? {} : { howSent: opts.howSent },
    notes: [...reversalNotes, ...guardNotes]
  }, opts.retarget === undefined ? {} : { retarget: opts.retarget });
}
function settledByOwner(store, pairId) {
  try {
    const last = store.contradictionSettles({ pairId }).filter((x) => x.action === "settle" && x.undone === 0).pop();
    return last?.actor === "owner";
  } catch {
    return false;
  }
}
function isReversal(store, pair, holds, over, how, actor) {
  if (actor !== "owner" && actor !== "session")
    return false;
  if (how === "open" || pair.via !== null || pair.how !== "changed" || pair.source === "pressure")
    return false;
  if (pair.holds !== over || pair.over !== holds)
    return false;
  if (actor === "owner")
    return true;
  const o = store.row(over);
  const h = store.row(holds);
  return !(o !== undefined && h !== undefined && slotExempt(o) && !slotExempt(h));
}
var REMINDER_SPENT_BY_META = "reminderSpentBy";
function reminderSpend(store, from, by) {
  const date = store.row(from)?.event_date ?? null;
  return date === null ? null : { from, fromMeta: { [REMINDER_SPENT_BY_META]: by, ...dateWasPatch(store, from, "done", by) }, to: null, eventDate: date, toMeta: {} };
}
function reminderCarry(store, from, to) {
  const date = store.row(from)?.event_date ?? null;
  if (date === null)
    return null;
  let mode = "quiet";
  let rule = null;
  try {
    const prose = store.readProse(from);
    mode = cueModeOf(prose);
    rule = recurrenceOf(prose);
  } catch {}
  return {
    from,
    fromMeta: { [DATE_MOVED_TO_META]: to, ...dateWasPatch(store, from, "carried", to) },
    to,
    eventDate: date,
    toMeta: { [CUE_MODE_META]: mode, [DATE_FROM_META]: from, ...rule === null ? {} : { [RECURRING_META]: rule } }
  };
}
function namedOtherOf(store, from, to, today) {
  const date = store.row(from)?.event_date ?? null;
  if (date === null)
    return null;
  try {
    const old = store.readProse(from);
    if (recurrenceOf(old) !== null)
      return null;
    const next = store.readProse(to);
    const days = namedOtherDays({ title: next.title, text: next.body }, { date, title: old.title, text: old.body }, today).map((d) => d.day);
    if (days.length === 0)
      return null;
    const mode = cueModeOf(old);
    return { move: { from, fromMeta: { [DATE_MOVED_TO_META]: to, ...dateWasPatch(store, from, "left", to) }, to: null, eventDate: date, toMeta: {}, holderMeta: { id: to, meta: { [NOT_CARRIED_REMIND_META]: mode } } }, days, plain: mode === "plain" };
  } catch {
    return null;
  }
}
function supersede(store, input, opts = {}) {
  if (store.observer)
    return refuse("observer", "This session is an observer: it reads the store and writes nothing. Nothing was settled.");
  const { holds, over, how } = input;
  if (holds === over)
    return refuse("same-memory", `holds and over are both ${holds}.`);
  if (input.actor !== "owner") {
    const blocked = readerIdentityRefusal(store, holds, over, how, false);
    if (blocked !== null)
      return blocked;
  }
  const bad = doorRefusal(store, over, { beliefMay: true }) ?? doorRefusal(store, holds) ?? (how === "open" ? null : beliefOverRefusal(store, over, input.actor));
  if (bad !== null)
    return bad;
  const day = input.day ?? store.livedDay();
  const pair = input.pair;
  const notes = [...input.notes ?? []];
  const detail = {};
  if (input.asked !== undefined && input.asked !== how)
    detail["asked"] = input.asked;
  if (input.howSent !== undefined)
    detail["howSent"] = input.howSent;
  if (input.reason !== undefined)
    detail["reason"] = input.reason;
  let reminder = null;
  if (how !== "open" && store.physicsOf(over).hold?.state === "pending") {
    const h = store.row(holds);
    if (statusOf(h.status ?? null) === "done") {
      reminder = reminderSpend(store, over, holds);
      if (reminder !== null) {
        detail["reminder"] = { from: over, to: null, eventDate: reminder.eventDate };
        notes.push(`${over}'s reminder (${reminder.eventDate}) was spent: ${holds} says it is done.`);
      }
    } else if (h.event_date !== null) {
      if (input.actor !== "owner") {
        return refuse("pending-date", `${over} holds a date still to come (${store.row(over)?.event_date ?? "a reminder"}) and ${holds} has a date of its own, so the reminder cannot move to it: settled over, it would go quiet. Settle open, or write the newer memory with updates: ${over}.`);
      }
    } else {
      const named = namedOtherOf(store, over, holds, store.today());
      if (named !== null && input.actor !== "session" && input.actor !== "owner") {
        return refuse("named-other-day", `${over} holds a date still to come (${named.move.eventDate}) and ${holds} names ${named.days.join(" and ")} instead, so the reminder cannot move to it, and settled over it would be dropped. Settle open, or write the newer memory with updates: ${over} and its eventDate.`);
      }
      if (named !== null) {
        reminder = named.move;
        detail["reminder"] = { from: over, to: null, eventDate: named.move.eventDate, namedOther: named.days };
        notes.push(`${over}'s reminder (${named.move.eventDate}) did not move to ${holds}: ${holds} names ${named.days.join(" and ")} instead, so it was left undated. If that is the new day, write it with updates: ${holds} and eventDate${named.plain ? " with remind: plain (the old one was a plain reminder)" : ""}.`);
      } else {
        reminder = reminderCarry(store, over, holds);
        if (reminder !== null) {
          detail["reminder"] = { from: over, to: holds, eventDate: reminder.eventDate };
          notes.push(`${over}'s reminder (${reminder.eventDate}) moved to ${holds}.`);
        }
      }
    }
  }
  const closes = input.closeFlags === true || input.closeFlags !== false && how !== "open" ? (store.contradictionsOf([over]).get(over) ?? []).filter((c) => c.state === "unsettled" && c.id !== pair?.id).filter((c) => !(c.source === SLOT_SOURCE && provisionalOf(store, c)?.holds === over)).map((c) => c.id) : [];
  const answered = [...pair === undefined ? [] : [pair], ...closes.map((c) => store.contradiction(c)).filter((c) => c !== undefined)];
  const lifts = answered.map((c) => provisionalOf(store, c)?.fade ?? null).filter((f) => f !== null);
  const lifted = new Map;
  for (const l of lifts)
    lifted.set(l.id, unfade(lifted.get(l.id) ?? fadeOf(store.physicsOf(l.id)), l.factor));
  if (lifts.length > 0)
    detail["lifts"] = lifts;
  const overRow = store.row(over);
  let leaveCore = null;
  let decored = null;
  if (how !== "open" && (overRow.promoted_identity === 1 || overRow.band === "identity")) {
    const lastUsedDay = Math.max(overRow.last_used_day, day);
    decored = { ...store.physicsOf(over), promotedIdentity: false, lastUsedDay };
    leaveCore = { id: over, band: band(decored, day), lastUsedDay };
    detail["core"] = { band: overRow.band, bandDay: overRow.band_day ?? null, lastUsedDay: overRow.last_used_day, promoted: overRow.promoted_identity === 1 };
    notes.push(`${over} left the core: it fades now like any memory, earlier under ${holds}.`);
  }
  let fade = null;
  let faded = null;
  if (how === "changed") {
    const physics = decored ?? store.physicsOf(over);
    const base = lifted.has(over) ? { ...physics, fade: lifted.get(over) } : physics;
    const cut = changedFade(base, day, input.factor);
    if (cut === null) {
      notes.push(`${over} has nothing to cut; it keeps its place as the earlier one.`);
    } else {
      fade = { id: over, fade: cut.fade };
      faded = { id: over, before: round(strength(physics, day)), after: round(cut.after) };
      detail["fade"] = { id: over, factor: cut.factor, before: faded.before, after: faded.after };
    }
  }
  const liftPatches = [...lifted].filter(([id]) => fade === null || id !== fade.id).map(([id, f]) => ({ id, fade: f }));
  if (how !== "open" && input.source !== DREAM_MERGE_SOURCE && input.source !== REMINDER_MOVED_SOURCE && input.source !== FOLD_SOURCE) {
    const overRow2 = store.row(over);
    const felt = overRow2 === undefined ? null : emotionalIntensity(rowToPhysics(overRow2));
    if (typeof felt === "number" && felt > 0)
      notes.push(feelingInvite(over, felt));
  }
  const archive = how === "corrected" ? { id: over, reason: CORRECTED_REASON } : null;
  const leaves = archive !== null;
  if (leaves) {
    detail["archived"] = over;
    detail["archivedReason"] = CORRECTED_REASON;
    detail["links"] = true;
  }
  const holdsCol = how === "open" ? null : holds;
  const overCol = how === "open" ? null : over;
  let pairId;
  try {
    const out = store.settleContradiction({
      ...pair === undefined ? { newId: newPairId(), x: holds, y: over, source: input.source } : { pairId: pair.id },
      how,
      holds: holdsCol,
      over: overCol,
      actor: input.actor,
      actorId: input.actorId ?? null,
      why: cleanWhy(input.why),
      day,
      fade,
      archive,
      leaveCore,
      reminder,
      closes,
      lifts: liftPatches,
      detail
    });
    pairId = out.pairId;
  } catch (err) {
    return refuse("failed", `Nothing was settled: ${isStoreError(err) ? err.code : String(err.message ?? err)}.`);
  }
  if (leaves)
    carryLinks(store, over, holds, day, opts.retarget);
  store.appendEvent({
    name: CONTRADICTION_SETTLED_EVENT,
    day,
    ref: pairId,
    payload: {
      pair: pairId,
      how,
      holds: holdsCol,
      over: overCol,
      actor: input.actor,
      actorId: input.actorId ?? null,
      source: pair?.source ?? input.source,
      ...input.howSent === undefined ? {} : { howSent: input.howSent },
      ...input.reason === undefined ? {} : { reason: input.reason },
      faded: faded !== null,
      archived: archive !== null,
      leftCore: leaveCore !== null,
      reminder: reminder !== null,
      closed: closes.length,
      day
    }
  });
  if (how === "corrected" && input.source !== FOLD_SOURCE) {
    const flagged = flagFoldsOf(store, over, holds, day);
    if (flagged.length > 0)
      notes.push(`${flagged.join(", ")} ${flagged.length === 1 ? "was" : "were"} folded from ${over}: flagged beside ${holds}, to read again.`);
  }
  if ((how === "changed" || how === "corrected") && !SAME_SAID_SOURCES.has(input.source ?? ""))
    dropCardFactsOf(store, over);
  return {
    ok: true,
    pair: pairId,
    how,
    holds: holdsCol,
    over: overCol,
    faded,
    archived: archive?.id ?? null,
    closed: closes,
    ...notes.length > 0 ? { note: notes.join(" ") } : {}
  };
}
function dropCardFactsOf(store, source) {
  try {
    for (const fact of store.cardFactsCiting(source))
      store.archive(fact, "card-fact-replaced");
  } catch {}
}
function flagFoldsOf(store, source, corrector, day) {
  const out = [];
  try {
    for (const fold of store.foldsCiting(source)) {
      if (fold === corrector)
        continue;
      const f = flag(store, { x: fold, y: corrector, source: FOLD_SOURCE_CORRECTED, day });
      if (f.ok && f.created)
        out.push(fold);
    }
  } catch {}
  return out;
}
function withdrawFoldFlags(store, source, corrector) {
  try {
    for (const fold of store.foldsCiting(source)) {
      const p = store.contradictionBetween(fold, corrector);
      if (p !== undefined && p.state === "unsettled" && p.source === FOLD_SOURCE_CORRECTED)
        store.withdrawContradiction(p.id);
    }
  } catch {}
}
function carryLinks(store, from, to, day, retarget) {
  try {
    if (retarget !== undefined)
      retarget(from, to, day);
    else
      new Associate({ store }).retargetOnSupersede(from, to, day);
  } catch {}
}
function settleOnWrite(store, input) {
  return settle(store, { holds: input.newId, over: input.targetId, how: input.how, actor: "session", actorId: input.actorId, day: input.day }, { closeFlags: true, source: "write", ...input.howSent === undefined ? {} : { howSent: input.howSent }, ...input.retarget === undefined ? {} : { retarget: input.retarget } });
}
var REMINDER_MOVED_SOURCE = "reminder-moved";
var REMINDERS_MOVED_META = "reconsolidation.remindersMoved";
function settleMovedReminder(store, input, opts = {}) {
  if (store.observer || input.remnant === input.holder)
    return null;
  const r = store.row(input.remnant);
  if (r === undefined || r.event_date !== null || r.archived === 1 || r.superseded_by !== null)
    return null;
  try {
    if (store.readProse(input.remnant).meta[UNRESOLVED_META_KEY] === true)
      return null;
  } catch {
    return null;
  }
  if (store.contradictionBetween(input.holder, input.remnant) !== undefined)
    return null;
  const out = settle(store, { holds: input.holder, over: input.remnant, how: "changed", why: "its reminder moved to the newer memory", actor: input.actor, actorId: input.actorId ?? null, ...input.day === undefined ? {} : { day: input.day } }, { source: REMINDER_MOVED_SOURCE, ...opts.retarget === undefined ? {} : { retarget: opts.retarget } });
  return out.ok ? out : null;
}
function settleMovedReminders(store, opts = {}) {
  if (store.observer)
    return 0;
  try {
    if (opts.force !== true && store.getMeta(REMINDERS_MOVED_META) !== undefined)
      return 0;
    const day = store.livedDay();
    let written = 0;
    let passed = 0;
    for (const id of store.idsWithMetaKey(DATE_MOVED_TO_META)) {
      let to;
      try {
        to = store.readProse(id).meta[DATE_MOVED_TO_META];
      } catch {
        continue;
      }
      if (typeof to !== "string" || notCurrent(store, id)) {
        passed += 1;
        continue;
      }
      let holder;
      try {
        holder = store.resolve(to);
      } catch {
        passed += 1;
        continue;
      }
      const h = store.row(holder);
      if (h === undefined || h.archived === 1 || h.superseded_by !== null || rowTombstoned(h)) {
        passed += 1;
        continue;
      }
      if (settleMovedReminder(store, { remnant: id, holder, actor: "detector", day }, opts) !== null)
        written += 1;
      else
        passed += 1;
    }
    store.setMeta(REMINDERS_MOVED_META, JSON.stringify({ day, written, passed }));
    return written;
  } catch {
    return 0;
  }
}
function flag(store, input) {
  if (store.observer)
    return { ok: false, reason: "observer", detail: "This session is an observer: nothing was flagged." };
  const day = input.day ?? store.livedDay();
  try {
    const out = store.flagContradiction({
      id: newPairId(),
      x: input.x,
      y: input.y,
      source: input.source,
      day,
      dreamId: input.dreamId ?? null,
      dreamSeq: input.dreamSeq ?? null
    });
    if (out.created) {
      store.appendEvent({
        name: CONTRADICTION_FLAGGED_EVENT,
        day,
        ref: out.id,
        payload: { pair: out.id, source: input.source, dream: input.dreamId ?? null, day }
      });
    }
    return { ok: true, pair: out.id, created: out.created, state: out.state };
  } catch (err) {
    return { ok: false, reason: "failed", detail: isStoreError(err) ? err.code : String(err.message ?? err) };
  }
}
function undo(store, input, opts = {}) {
  if (store.observer)
    return { ok: false, reason: "observer", detail: "This session is an observer: nothing was undone." };
  const day = input.day ?? store.livedDay();
  const pair = store.contradiction(input.pair.trim());
  if (pair === undefined)
    return { ok: false, reason: "pair-unknown", detail: `There is no contradiction ${input.pair}.` };
  if (pair.via !== null) {
    return { ok: false, reason: "closed-through", detail: `${pair.id} was closed through ${pair.via}; undo that one.` };
  }
  if (pair.state === "unsettled" && pair.source === SLOT_SOURCE && provisionalOf(store, pair) !== null) {
    const w = withdrawSlot(store, { pair: pair.id, actor: input.actor, actorId: input.actorId ?? null, why: input.why ?? null, day });
    if (!w.ok)
      return { ok: false, reason: w.reason, detail: w.detail };
    return { ok: true, pair: pair.id, how: null, state: "withdrawn", restored: w.restored, unarchived: null, reopened: [] };
  }
  if (pair.state !== "settled")
    return { ok: false, reason: "not-settled", detail: `${pair.id} is ${pair.state}; there is no settle to undo.` };
  const last = store.contradictionSettles({ pairId: pair.id }).filter((s) => s.action === "settle" && s.undone === 0).pop();
  if (last === undefined)
    return { ok: false, reason: "no-settle", detail: `${pair.id} has no settle on its trail to undo.` };
  const d = settleDetail(last.detail);
  const notes = [];
  const next = new Map;
  const current = (id) => {
    if (next.has(id))
      return next.get(id);
    const r = store.row(id);
    return r === undefined ? null : typeof r.fade === "number" ? r.fade : 1;
  };
  if (d.fade !== null) {
    const f = current(d.fade.id);
    if (f !== null)
      next.set(d.fade.id, unfade(f, d.fade.factor));
  }
  for (const l of d.lifts) {
    const f = current(l.id);
    if (f !== null)
      next.set(l.id, Math.min(1, f * l.factor));
  }
  const restore = d.fade !== null && next.has(d.fade.id) ? { id: d.fade.id, fade: next.get(d.fade.id) } : null;
  const reapply = [...next].filter(([id]) => d.fade === null || id !== d.fade.id).map(([id, fade]) => ({ id, fade }));
  const reopen = d.closes.filter((c) => store.contradiction(c)?.via === pair.id);
  const crossing = pair.source === "pressure" && last.holds !== null && last.over !== null && mintedByCrossing(store, last.holds, last.over);
  const holder = last.holds === null ? undefined : store.row(last.holds);
  const erased = holder !== undefined && rowTombstoned(holder);
  const back = !crossing && !erased && wasFlagged(pair) ? "unsettled" : "withdrawn";
  let reminderBack = null;
  if (d.reminder !== null) {
    const r = d.reminder;
    const to = r.to === null ? null : store.row(r.to);
    const from = store.row(r.from);
    if (r.to === null && from !== undefined && from.event_date === null) {
      reminderBack = { to: null, toMeta: {}, from: r.from, eventDate: r.eventDate, fromMeta: { [REMINDER_SPENT_BY_META]: null, [DATE_MOVED_TO_META]: null, ...dateBackPatch(store, r.from, r.eventDate) } };
    } else if (r.to !== null && to !== undefined && to !== null && from !== undefined && to.event_date === r.eventDate && from.event_date === null) {
      reminderBack = { to: r.to, toMeta: { [DATE_FROM_META]: null, [CUE_MODE_META]: null, [RECURRING_META]: null }, from: r.from, eventDate: r.eventDate, fromMeta: { [DATE_MOVED_TO_META]: null, ...dateBackPatch(store, r.from, r.eventDate) } };
    } else {
      notes.push(`${r.to ?? r.from}'s date has moved on since, so the reminder stayed where it is.`);
    }
  }
  let unarchived = false;
  try {
    const out = store.undoContradictionSettle({
      pairId: pair.id,
      settleSeq: last.seq,
      actor: input.actor,
      actorId: input.actorId ?? null,
      why: cleanWhy(input.why),
      day,
      state: back,
      restore,
      reapply,
      unarchive: d.archived === null ? null : { id: d.archived, reason: d.archivedReason },
      rejoinCore: d.core === null || last.over === null ? null : { id: last.over, band: d.core.band, bandDay: d.core.bandDay, lastUsedDay: d.core.lastUsedDay, promoted: d.core.promoted },
      reopen,
      reminderBack,
      detail: { restored: restore?.id ?? null, archived: d.archived, reopened: reopen, state: back, ...reminderBack === null ? {} : { reminder: true } }
    });
    unarchived = out.unarchived;
  } catch (err) {
    return { ok: false, reason: "failed", detail: `Nothing was undone: ${isStoreError(err) ? err.code : String(err.message ?? err)}.` };
  }
  if (unarchived && d.links && last.holds !== null && d.archived !== null)
    carryLinks(store, last.holds, d.archived, day, opts.retarget);
  if (crossing && last.holds !== null) {
    try {
      if (store.row(last.holds)?.archived === 0)
        store.archive(last.holds, PRESSURE_UNDONE_REASON);
    } catch {
      notes.push(`${last.holds} could not be put away; it stands beside ${String(last.over)}.`);
    }
  }
  for (const id of back === "unsettled" ? [pair.id, ...reopen] : reopen)
    resetHabituation(store, id, day);
  if (d.archived !== null && !unarchived)
    notes.push(`${d.archived} has moved on since it was archived, so it was not brought back.`);
  if (pair.how === "corrected" && last.over !== null && last.holds !== null)
    withdrawFoldFlags(store, last.over, last.holds);
  store.appendEvent({
    name: CONTRADICTION_UNDONE_EVENT,
    day,
    ref: pair.id,
    payload: { pair: pair.id, how: pair.how, actor: input.actor, restored: restore !== null, unarchived, reopened: reopen.length, state: back, day }
  });
  return {
    ok: true,
    pair: pair.id,
    how: pair.how,
    state: back,
    restored: restore?.id ?? null,
    unarchived: unarchived ? d.archived : null,
    reopened: reopen,
    ...notes.length > 0 ? { note: notes.join(" ") } : {}
  };
}
function wasFlagged(pair) {
  return pair.source === "dream" || pair.source === "pressure" || pair.source === SLOT_SOURCE || pair.dream_id !== null;
}
function settleDetail(raw) {
  let d = {};
  try {
    d = JSON.parse(raw);
  } catch {
    d = {};
  }
  const f = d["fade"];
  return {
    fade: f !== undefined && typeof f.id === "string" && typeof f.factor === "number" ? { id: f.id, factor: f.factor } : null,
    archived: typeof d["archived"] === "string" ? d["archived"] : null,
    archivedReason: typeof d["archivedReason"] === "string" ? d["archivedReason"] : CORRECTED_REASON,
    links: d["links"] === true,
    reminder: reminderOf(d["reminder"]),
    core: coreOf(d["core"]),
    closes: Array.isArray(d["closes"]) ? d["closes"].filter((x) => typeof x === "string") : [],
    lifts: Array.isArray(d["lifts"]) ? d["lifts"].flatMap(fadeFactorOf) : []
  };
}
function coreOf(x) {
  if (x === null || typeof x !== "object")
    return null;
  const c = x;
  if (c.band !== "identity" && c.band !== "semantic" && c.band !== "episodic")
    return null;
  if (typeof c.lastUsedDay !== "number")
    return null;
  return { band: c.band, bandDay: typeof c.bandDay === "number" ? c.bandDay : null, lastUsedDay: c.lastUsedDay, promoted: c.promoted === true };
}
function mintedByCrossing(store, holds, over) {
  try {
    const r = store.row(holds);
    return r !== undefined && r.source === "accommodation" && store.readProse(holds).meta["revisedFrom"] === over;
  } catch {
    return false;
  }
}
function reminderOf(x) {
  if (x === null || typeof x !== "object")
    return null;
  const r = x;
  return typeof r.from === "string" && (typeof r.to === "string" || r.to === null) && typeof r.eventDate === "string" ? { from: r.from, to: r.to, eventDate: r.eventDate } : null;
}
function fadeFactorOf(x) {
  if (x === null || typeof x !== "object")
    return [];
  const f = x;
  return typeof f.id === "string" && typeof f.factor === "number" && f.factor > 0 && f.factor < 1 ? [{ id: f.id, factor: f.factor }] : [];
}
function provisionalOf(store, pair) {
  if (pair.source !== SLOT_SOURCE)
    return null;
  const row = store.contradictionSettles({ pairId: pair.id }).filter((s) => s.action === "propose" && s.undone === 0).pop();
  if (row === undefined || row.holds === null || row.over === null)
    return null;
  let d = {};
  try {
    d = JSON.parse(row.detail);
  } catch {
    d = {};
  }
  return { seq: row.seq, holds: row.holds, over: row.over, fade: fadeFactorOf(d["fade"])[0] ?? null };
}
function slotExempt(row) {
  return row.about === "world" || /^\s*reading\b/i.test(row.title ?? row.body);
}
function detectSlot(store, input) {
  const T = CONTRADICTION_TUNABLES;
  try {
    const row = store.row(input.id);
    if (row === undefined || row.type !== "memory" || row.archived === 1 || row.superseded_by !== null || rowTombstoned(row))
      return null;
    if (row.source !== "authored" || slotExempt(row) || row.created_at === null)
      return null;
    if (meaningBlind(row.body))
      return null;
    const vec = store.vectorOf(input.id);
    if (vec === null)
      return null;
    const skip = new Set([input.id, ...input.exclude ?? []]);
    const session = input.session ?? null;
    const own = session === null ? [] : store.memoriesOfSession(session).map((m) => m.id);
    const near = store.neighbourReader()(input.id, T.SLOT_CANDIDATES) ?? [];
    const found = [];
    const seen = new Set;
    let ownTitle;
    for (const id of [...own, ...near]) {
      if (seen.has(id) || skip.has(id))
        continue;
      seen.add(id);
      const c = store.row(id);
      if (c === undefined || c.type !== "memory" || c.archived === 1 || c.superseded_by !== null || rowTombstoned(c))
        continue;
      if (c.source !== "authored" || c.kind !== row.kind || (c.about ?? null) !== (row.about ?? null) || slotExempt(c))
        continue;
      if (c.event_date !== null)
        continue;
      if (c.created_at === null || c.created_at >= row.created_at || row.birth_day - c.birth_day > T.SLOT_WINDOW_DAYS)
        continue;
      if (c.protected === 1 || c.band === "identity" || c.promoted_identity === 1)
        continue;
      try {
        if (isHandoff(store.readProse(id)))
          continue;
      } catch {
        continue;
      }
      const other = store.vectorOf(id);
      if (other === null || other.length !== vec.length)
        continue;
      const cos = cosine(vec, other);
      if (cos < T.SLOT_LINEAGE_COSINE)
        continue;
      const lineage = c.status === "planned" && row.status === "done";
      let rule = cos >= T.SLOT_COSINE ? "cosine" : lineage ? "lineage" : null;
      if (rule === null && row.title !== null && c.title !== null) {
        ownTitle ??= store.textVector(row.title);
        const theirs = store.textVector(c.title);
        if (ownTitle !== null && theirs !== null && theirs.length === ownTitle.length && cosine(ownTitle, theirs) >= T.SLOT_TITLE_COSINE)
          rule = "title";
      }
      if (rule === null)
        continue;
      if (notCurrent(store, id) || store.contradictionEverBetween(input.id, id))
        continue;
      if ((store.contradictionsOf([id]).get(id) ?? []).some((p) => p.state === "unsettled" && p.source === SLOT_SOURCE && p.a === id))
        continue;
      found.push({ over: id, cosine: round(cos), rule, sameSession: c.origin_session !== null && c.origin_session === session });
    }
    found.sort((a, b) => Number(b.sameSession) - Number(a.sameSession) || b.cosine - a.cosine || (a.over < b.over ? -1 : 1));
    return found[0] ?? null;
  } catch {
    return null;
  }
}
function detectRetelling(store, input) {
  const T = CONTRADICTION_TUNABLES;
  try {
    const row = store.row(input.id);
    if (row === undefined || row.type !== "memory" || row.archived === 1 || row.superseded_by !== null || rowTombstoned(row))
      return null;
    if (row.source !== "authored" || slotExempt(row) || row.created_at === null || row.event_date !== null)
      return null;
    if (openItem(store, input.id))
      return null;
    const vec = store.vectorOf(input.id);
    if (vec === null)
      return null;
    const about = row.about ?? input.about ?? null;
    if (about === "world")
      return null;
    const skip = new Set([input.id, ...input.exclude ?? []]);
    const session = input.session ?? null;
    const own = session === null ? [] : store.memoriesOfSession(session).map((m) => m.id);
    const near = store.neighbourReader()(input.id, T.SLOT_CANDIDATES) ?? [];
    let denied = null;
    const wordVector = wordVectors(store);
    const found = [];
    const seen = new Set;
    for (const id of [...own, ...near]) {
      if (seen.has(id) || skip.has(id))
        continue;
      seen.add(id);
      const c = store.row(id);
      if (c === undefined || c.type !== "memory" || c.archived === 1 || c.superseded_by !== null || rowTombstoned(c))
        continue;
      if (c.source !== "authored" || c.kind !== row.kind || (c.about ?? null) !== about || slotExempt(c))
        continue;
      if ((c.origin_scope ?? null) !== (row.origin_scope ?? null))
        continue;
      if (c.event_date !== null || c.created_at === null || c.created_at >= row.created_at)
        continue;
      if (c.protected === 1 || c.band === "identity" || c.promoted_identity === 1)
        continue;
      const other = store.vectorOf(id);
      if (other === null || other.length !== vec.length)
        continue;
      const cos = cosine(vec, other);
      if (cos < T.RETELL_COSINE)
        continue;
      const words = similarity(row.body, c.body);
      if (words < T.RETELL_WORDS)
        continue;
      if (!sameTelling(row.body, c.body, wordVector))
        continue;
      try {
        if (isHandoff(store.readProse(id)))
          continue;
      } catch {
        continue;
      }
      if (openItem(store, id))
        continue;
      denied ??= new Set(store.deniedIds());
      if (denied.has(id))
        continue;
      if (notCurrent(store, id) || store.contradictionEverBetween(input.id, id))
        continue;
      if ((store.contradictionsOf([id]).get(id) ?? []).some((p) => p.state === "unsettled" && p.source === SLOT_SOURCE && p.a === id))
        continue;
      found.push({ over: id, cosine: round(cos), words: round(words), sameSession: c.origin_session !== null && c.origin_session === session });
    }
    found.sort((a, b) => b.cosine - a.cosine || Number(b.sameSession) - Number(a.sameSession) || (a.over < b.over ? -1 : 1));
    const best = found[0];
    return best === undefined ? null : { over: best.over, cosine: best.cosine, words: best.words };
  } catch {
    return null;
  }
}
function openItem(store, id) {
  try {
    return store.readProse(id).meta[UNRESOLVED_META_KEY] === true;
  } catch {
    return false;
  }
}
function wordVectors(store) {
  const tabled = store.wordNorm("the") !== null;
  const cache = new Map;
  return (word) => {
    if (!tabled)
      return null;
    if (!cache.has(word))
      cache.set(word, store.wordNorm(word) === null ? null : store.textVector(word));
    return cache.get(word) ?? null;
  };
}
var RETELL_STOP = new Set("a an the and of to that which".split(" "));
var SAME_VECTOR = 0.99999;
var NEGATION = /^(?:not|no|never|none|nobody|nothing|nowhere|neither|nor|without|cannot|.+n't)$/;
var CLASSES = (() => {
  const m = new Map;
  const add = (cls, words) => {
    for (const w of words.split(" "))
      m.set(w, cls);
  };
  add("person", "i me my mine myself we us our ours ourselves you your yours yourself he him his himself she her hers herself it its itself they them their theirs themselves one i'm i've i'd i'll we're we've we'd we'll you're you've you'd you'll he'd he'll she'd she'll they're they've they'd they'll this these those here there");
  add("place", "in out on off over under up down above below before after into onto from with for at by about around through across along between behind beyond inside outside near far toward towards until since during against past within upon via");
  add("amount", "some all any every each most few many much more less least both either several");
  add("modal", "must might may can could should would will shall ought");
  add("tense", "is are was were be been being am do does did has have had having");
  add("kin", "husband wife husbands wives boyfriend girlfriend boyfriends girlfriends partner uncle aunt uncles aunts grandma grandpa grandmother grandfather grandmothers grandfathers granny mom dad mum mother father mothers fathers mommy daddy brother sister brothers sisters niece nephew nieces nephews son daughter sons daughters man woman men women boy girl boys girls gentleman lady male female hijo hija hijos hijas hermano hermana hermanos hermanas");
  add("when", "monday tuesday wednesday thursday friday saturday sunday january february march april june july august september october november december yesterday today tomorrow tonight morning afternoon evening night weekend");
  add("approximately", "about around approximately roughly nearly almost circa practically virtually");
  add("count", "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty thirty forty fifty sixty seventy eighty ninety hundred thousand million billion once twice thrice first second third fourth fifth sixth seventh eighth ninth tenth last next");
  return m;
})();
var APPROXIMATE = new Set("about around approximately roughly nearly almost circa".split(" "));
var STRICT_CLASSES = new Set(["modal", "amount", "approximately"]);
var IRREGULAR = new Map(("broke:break broken:break ran:run went:go gone:go came:come took:take taken:take gave:give given:give made:make saw:see seen:see " + "wrote:write written:write ate:eat eaten:eat drove:drive driven:drive bought:buy brought:bring thought:think told:tell said:say " + "felt:feel left:leave met:meet paid:pay sold:sell sent:send spent:spend built:build lost:lose won:win began:begin begun:begin " + "got:get gotten:get fell:fall fallen:fall flew:fly flown:fly kept:keep found:find held:hold knew:know known:know grew:grow " + "grown:grow swam:swim sang:sing taught:teach caught:catch fought:fight slept:sleep stood:stand wore:wear worn:wear chose:choose " + "chosen:choose spoke:speak spoken:speak forgot:forget forgotten:forget rode:ride ridden:ride threw:throw thrown:throw woke:wake " + "hurt:hurt cut:cut put:put read:read heard:hear understood:understand").split(" ").map((p) => p.split(":")));
function rootOf(w) {
  return stemTerm(IRREGULAR.get(w) ?? w);
}
var NON_ASCII_LETTER = /(?![\u0000-\u007f])\p{L}/u;
function wordsOf(text) {
  return text.replace(/[\u2018\u2019]/g, "'").toLowerCase().split(/[^a-z0-9']+/).map((w) => w.replace(/^'+|'+$/g, "").replace(/'s$/, "")).filter((w) => w.length > 0);
}
function tellingWords(text) {
  const ws = wordsOf(text);
  const counted = (w) => w !== undefined && (/\d/.test(w) || CLASSES.get(w) === "count" || CLASSES.get(w) === "when");
  return ws.filter((w, i) => !(APPROXIMATE.has(w) && counted(ws[i + 1])));
}
function sameTelling(a, b, wordVector = () => null) {
  if (NON_ASCII_LETTER.test(a) || NON_ASCII_LETTER.test(b))
    return false;
  const wa = tellingWords(a);
  const wb = tellingWords(b);
  const negations = (ws) => ws.filter((w) => NEGATION.test(w)).length;
  if (negations(wa) !== negations(wb))
    return false;
  const classOf = (w) => /\d/.test(w) ? "count" : CLASSES.get(w);
  const sa = new Set(wa);
  const sb = new Set(wb);
  const unshared = (mine, theirs, cls) => [...mine].some((w) => classOf(w) === cls && !theirs.has(w));
  for (const cls of new Set([...wa, ...wb].map(classOf).filter((c) => c !== undefined))) {
    const here = unshared(sa, sb, cls);
    const there = unshared(sb, sa, cls);
    if (STRICT_CLASSES.has(cls) ? here || there : here && there)
      return false;
  }
  const content = (ws) => [...ws].filter((w) => !RETELL_STOP.has(w) && !NEGATION.test(w) && classOf(w) === undefined);
  const ca = content(sa);
  const cb = content(sb);
  const rootsA = new Set(ca.map(rootOf));
  const rootsB = new Set(cb.map(rootOf));
  const matched = (w, others) => {
    const v = wordVector(w);
    if (v === null)
      return false;
    return others.some((o) => {
      const u = wordVector(o);
      if (u === null || u.length !== v.length)
        return false;
      const c = cosine(v, u);
      return c >= CONTRADICTION_TUNABLES.RETELL_WORD_MATCH && c < SAME_VECTOR;
    });
  };
  for (const w of ca)
    if (!sb.has(w) && !rootsB.has(rootOf(w)) && !matched(w, cb))
      return false;
  for (const w of cb)
    if (!sa.has(w) && !rootsA.has(rootOf(w)) && !matched(w, ca))
      return false;
  return true;
}
function particularsDiffer(a, b) {
  const classOf = (w) => /\d/.test(w) ? "count" : CLASSES.get(w);
  const la = tellingWords(a);
  const lb = tellingWords(b);
  const negations = (ws) => ws.filter((w) => NEGATION.test(w)).length;
  if (negations(la) !== negations(lb))
    return true;
  const wa = new Set(la);
  const wb = new Set(lb);
  for (const cls of ["when", "count"]) {
    if ([...wa].some((w) => classOf(w) === cls && !wb.has(w)))
      return true;
    if ([...wb].some((w) => classOf(w) === cls && !wa.has(w)))
      return true;
  }
  return false;
}
function retellSettleStands(store, pairId) {
  try {
    const pair = store.contradiction(pairId);
    if (pair === undefined || pair.source !== RETELL_SOURCE || pair.state !== "settled" || pair.via !== null)
      return false;
    const last = store.contradictionSettles({ pairId }).filter((x) => x.action === "settle" && x.undone === 0).pop();
    return last?.actor === "detector";
  } catch {
    return false;
  }
}
function proposeSlot(store, input) {
  if (store.observer)
    return { ok: false, reason: "observer", detail: "This session is an observer: nothing was proposed." };
  const day = input.day ?? store.livedDay();
  const over = input.candidate.over;
  const bad = memoryRefusal(store, over, true) ?? memoryRefusal(store, input.holds, false);
  if (bad !== null && !bad.ok)
    return { ok: false, reason: bad.reason, detail: bad.detail };
  const physics = store.physicsOf(over);
  const cut = changedFade(physics, day, CONTRADICTION_TUNABLES.SLOT_FADE);
  const faded = cut === null ? null : { before: round(cut.before), after: round(cut.after) };
  const bandDrop = cut !== null && band(physics, day) === "semantic" && band({ ...physics, fade: cut.fade }, day) === "episodic";
  try {
    const out = store.proposeContradiction({
      id: newPairId(),
      holds: input.holds,
      over,
      source: SLOT_SOURCE,
      day,
      actor: "detector",
      actorId: input.actorId ?? null,
      fade: cut === null ? null : { id: over, fade: cut.fade },
      detail: {
        ...cut === null ? {} : { fade: { id: over, factor: cut.factor, ...faded } },
        rule: input.candidate.rule,
        cosine: input.candidate.cosine,
        sameSession: input.candidate.sameSession,
        ...input.carriedFrom === undefined ? {} : { carriedFrom: input.carriedFrom }
      }
    });
    if (!out.created)
      return { ok: false, reason: "already-a-pair", detail: `${input.holds} and ${over} are already a pair (${out.id}).` };
    if (input.carriedFrom === undefined) {
      store.appendEvent({
        name: CONTRADICTION_PROPOSED_EVENT,
        day,
        ref: out.id,
        payload: { pair: out.id, holds: input.holds, over, rule: input.candidate.rule, cosine: input.candidate.cosine, sameSession: input.candidate.sameSession, faded: faded !== null, bandDrop, day }
      });
    }
    return { ok: true, pair: out.id, holds: input.holds, over, rule: input.candidate.rule, cosine: input.candidate.cosine, faded };
  } catch (err) {
    return { ok: false, reason: "failed", detail: `Nothing was proposed: ${isStoreError(err) ? err.code : String(err.message ?? err)}.` };
  }
}
function withdrawSlot(store, input) {
  if (store.observer)
    return { ok: false, reason: "observer", detail: "This session is an observer: nothing was withdrawn." };
  const day = input.day ?? store.livedDay();
  const pair = store.contradiction(input.pair.trim());
  if (pair === undefined)
    return { ok: false, reason: "pair-unknown", detail: `There is no contradiction ${input.pair}.` };
  const p = pair.state === "unsettled" ? provisionalOf(store, pair) : null;
  if (p === null)
    return { ok: false, reason: "not-a-proposal", detail: `${pair.id} is not a slot proposal still waiting (${pair.source}, ${pair.state}).` };
  let restore = null;
  if (p.fade !== null) {
    const r = store.row(p.fade.id);
    if (r !== undefined)
      restore = { id: p.fade.id, fade: unfade(typeof r.fade === "number" ? r.fade : 1, p.fade.factor) };
  }
  try {
    const out = store.withdrawProposal({ pairId: pair.id, proposeSeq: p.seq, actor: input.actor, actorId: input.actorId ?? null, why: cleanWhy(input.why), day, restore, detail: { restored: restore?.id ?? null } });
    store.appendEvent({
      name: CONTRADICTION_UNDONE_EVENT,
      day,
      ref: pair.id,
      payload: { pair: pair.id, how: null, actor: input.actor, restored: restore !== null, unarchived: false, reopened: 0, state: "withdrawn", proposal: true, day }
    });
    return { ok: true, pair: pair.id, restored: restore?.id ?? null, seq: out.seq };
  } catch (err) {
    return { ok: false, reason: "failed", detail: `Nothing was withdrawn: ${isStoreError(err) ? err.code : String(err.message ?? err)}.` };
  }
}
function reinstateSlot(store, input) {
  if (store.observer)
    return false;
  const pair = store.contradiction(input.pair);
  if (pair === undefined || pair.state !== "withdrawn" || pair.source !== SLOT_SOURCE)
    return false;
  const trail = store.contradictionSettles({ pairId: pair.id });
  const w = trail.find((s) => s.seq === input.withdrawSeq && s.action === "withdraw" && s.undone === 0);
  const prop = trail.filter((s) => s.action === "propose" && s.undone === 1).pop();
  if (w === undefined || prop === undefined)
    return false;
  let fade = null;
  try {
    const f = fadeFactorOf(JSON.parse(prop.detail)["fade"])[0];
    const r = f === undefined ? undefined : store.row(f.id);
    if (f !== undefined && r !== undefined)
      fade = { id: f.id, fade: (typeof r.fade === "number" ? r.fade : 1) * f.factor };
  } catch {
    fade = null;
  }
  store.reinstateProposal({ pairId: pair.id, proposeSeq: prop.seq, withdrawSeq: w.seq, fade });
  return true;
}
function releaseOrphanSlots(store, day = store.livedDay()) {
  if (store.observer)
    return 0;
  let n = 0;
  try {
    for (const c of store.contradictions({ state: "unsettled", limit: 1e5 })) {
      if (c.source !== SLOT_SOURCE || pairStanding(store, c))
        continue;
      const p = provisionalOf(store, c);
      if (p === null)
        continue;
      const successor = replacedBy(store, p.holds);
      const carry = successor !== null && liveMemory(store, p.over) && !store.contradictionEverBetween(successor, p.over);
      const w = withdrawSlot(store, { pair: c.id, actor: "detector", why: carry ? `its newer memory was replaced by ${String(successor)}` : "one of the two is gone", day });
      if (!w.ok)
        continue;
      n += 1;
      if (carry && successor !== null) {
        let rule = "cosine";
        let cos = 0;
        try {
          const d = JSON.parse(store.contradictionSettles({ pairId: c.id }).find((x) => x.seq === p.seq)?.detail ?? "{}");
          if (d["rule"] === "lineage" || d["rule"] === "title" || d["rule"] === "cosine")
            rule = d["rule"];
          if (typeof d["cosine"] === "number")
            cos = d["cosine"];
        } catch {}
        proposeSlot(store, { holds: successor, candidate: { over: p.over, cosine: cos, rule, sameSession: false }, actorId: null, day, carriedFrom: c.id });
      }
    }
  } catch {}
  return n;
}
function liveMemory(store, id) {
  const r = store.row(id);
  return r !== undefined && r.type === "memory" && r.archived === 0 && r.superseded_by === null && !rowTombstoned(r);
}
function replacedBy(store, id) {
  const r = store.row(id);
  if (r === undefined || r.superseded_by === null)
    return null;
  try {
    const end = store.resolve(id);
    return end !== id && liveMemory(store, end) ? end : null;
  } catch {
    return null;
  }
}
var DREAMING_SETTING_KEY = "dream.setting";
var SLOT_EXPIRY_META = "reconsolidation.slotExpiry";
function expireUnanswerableSlots(store, day = store.livedDay()) {
  if (store.observer)
    return 0;
  try {
    if ((store.getMeta(DREAMING_SETTING_KEY) ?? "").trim() !== "off")
      return 0;
    const last = Number(store.getMeta(SLOT_EXPIRY_META) ?? "-1");
    if (last === day)
      return 0;
    let n = 0;
    for (const c of store.contradictions({ state: "unsettled", limit: 1e5 })) {
      if (c.source !== SLOT_SOURCE || day - c.flagged_day < CONTRADICTION_TUNABLES.SLOT_EXPIRY_DAYS || provisionalOf(store, c) === null)
        continue;
      if (withdrawSlot(store, { pair: c.id, actor: "detector", why: "dreaming is off, so nothing answered it", day }).ok)
        n += 1;
    }
    store.setMeta(SLOT_EXPIRY_META, String(day));
    return n;
  } catch {
    return 0;
  }
}
function slotsToConfirm(store, limit = CONTRADICTION_TUNABLES.SLOT_PER_NIGHT) {
  const waiting = [];
  try {
    for (const c of [...store.contradictions({ state: "unsettled", limit: 1e5 })].reverse()) {
      if (c.source !== SLOT_SOURCE || !pairStanding(store, c))
        continue;
      const p = provisionalOf(store, c);
      if (p !== null)
        waiting.push({ pair: c.id, holds: p.holds, over: p.over });
    }
  } catch {
    return { pairs: [], more: 0 };
  }
  return { pairs: waiting.slice(0, Math.max(0, limit)), more: Math.max(0, waiting.length - Math.max(0, limit)) };
}
function resetHabituation(store, pairId, day) {
  try {
    if (store.getMeta(`${MIND_SEEN_KEY_PREFIX}${pairId}`) !== undefined) {
      store.setMeta(`${MIND_SEEN_KEY_PREFIX}${pairId}`, JSON.stringify({ times: 0, day }));
    }
  } catch {}
}
var MIND_SEEN_KEY_PREFIX = "mind.seen.";
var ASK_LINE = /(?:^|[.!?;:][ \t]+)[ \t]*(?:[-*\u2022][ \t]*)?(ask\b[^.!?\n]*[.!?]?)/im;
var STANDING_ASK = /\b(?:before|whenever|always)\b|\bfirst[.!?]?$/i;
var OPEN_STATUSES = new Set(["asked", "planned"]);
function openAskOf(row, meta) {
  if (row.protected === 1 || row.band === "identity" || row.promoted_identity === 1 || row.source === "dreamed")
    return null;
  if (statusOf(row.status) === "done" || meta[UNRESOLVED_META_KEY] === false)
    return null;
  if (meta[THREAD_CLOSED_BY_META_KEY] != null || meta[REMINDER_SPENT_BY_META] != null || meta[DATE_MOVED_TO_META] != null)
    return null;
  const line = ASK_LINE.exec(row.body)?.[1]?.trim() ?? null;
  if (line !== null && !STANDING_ASK.test(line))
    return { line };
  if (meta[UNRESOLVED_META_KEY] === true)
    return { line: null };
  const status = statusOf(row.status);
  return status !== null && OPEN_STATUSES.has(status) ? { line: null } : null;
}
function writeAnswers(row) {
  return statusOf(row.status) === "done";
}
function writeNeighbours(store, input) {
  const T = CONTRADICTION_TUNABLES;
  const row = store.row(input.id);
  if (row === undefined || rowTombstoned(row))
    return [];
  const own = new Set;
  if (input.session !== undefined && input.session !== null) {
    try {
      for (const m of store.memoriesOfSession(input.session))
        if (row.birth_day - m.bornDay <= T.SLOT_WINDOW_DAYS)
          own.add(m.id);
    } catch {}
  }
  const text = `${row.title ?? ""}
${row.body}`;
  const skip = new Set([input.id, ...input.exclude ?? []]);
  const answering = input.openAsk !== false && writeAnswers(row);
  const vec = (() => {
    try {
      return store.vectorOf(input.id);
    } catch {
      return null;
    }
  })();
  const cosByHit = new Map;
  const candidates = [...own];
  if (vec !== null) {
    try {
      for (const h of store.nearestTo(vec, T.NEIGHBOUR_CANDIDATES + skip.size)) {
        cosByHit.set(h.id, h.score);
        candidates.push(h.id);
      }
    } catch {}
  }
  try {
    for (const h of store.search(text, T.NEIGHBOUR_CANDIDATES + skip.size))
      candidates.push(h.id);
  } catch {}
  const scored = [];
  const seen = new Set;
  for (const id of candidates) {
    if (seen.has(id) || skip.has(id))
      continue;
    seen.add(id);
    const c = store.row(id);
    if (c === undefined || c.type !== "memory" || c.archived === 1 || c.superseded_by !== null || rowTombstoned(c))
      continue;
    if (isCardFact(c))
      continue;
    let meta;
    try {
      const prose = store.readProse(id);
      if (isHandoff(prose))
        continue;
      meta = prose.meta;
    } catch {
      continue;
    }
    const asks = answering ? openAskOf(c, meta) : null;
    const lex = Math.max(similarity(text, `${c.title ?? ""}
${c.body}`), asks?.line == null ? 0 : similarity(text, asks.line));
    let cos = cosByHit.get(id) ?? null;
    if (cos === null && vec !== null) {
      const other = store.vectorOf(id);
      if (other !== null && other.length === vec.length)
        cos = cosine(vec, other);
    }
    if (lex < T.NEIGHBOUR_LEXICAL && (cos === null || cos < T.NEIGHBOUR_COSINE))
      continue;
    const onSubject = asks !== null && (asks.line === null || similarity(text, asks.line) >= T.NEIGHBOUR_LEXICAL);
    const ask = onSubject && !notCurrent(store, id) && askFrom(c, input.askFolders);
    scored.push({ id, score: Math.max(lex, cos ?? 0), row: c, ask, ...ask ? { folder: askFolderOf(c, input.askFolders) } : {} });
  }
  scored.sort((a, b) => Number(own.has(b.id)) - Number(own.has(a.id)) || b.score - a.score || (a.id < b.id ? -1 : 1));
  const askAt = scored.findIndex((x) => x.ask);
  if (askAt > 0)
    scored.unshift(...scored.splice(askAt, 1));
  const limit = input.limit ?? T.NEIGHBOURS;
  const out = [];
  for (const s of scored) {
    if (out.length >= limit)
      break;
    const head2 = headOf(store, s.id);
    if (head2 !== null) {
      if (skip.has(head2) || out.some((n) => n.id === head2))
        continue;
      const h = store.row(head2);
      if (h === undefined)
        continue;
    }
    const mark = earlierMarkOf(store, s.id);
    out.push({
      id: s.id,
      ...mark === null ? {} : { standing: mark },
      title: s.row.title === null || s.row.title.trim().length === 0 ? lineOf({ body: s.row.body }) || null : s.row.title,
      excerpt: headShown(shownBody(store, s.id, s.row.body), T.EXCERPT_CHARS),
      ...readerLabelOf(s.row),
      ...theySaid(s.row) === null ? {} : { saidBy: THEY_SAID },
      ...s.ask && s === scored[0] ? { openAsk: s.row.event_date === null ? OPEN_ASK_NOTE : OPEN_ASK_DATED_NOTE } : {},
      ...s.ask && s === scored[0] && typeof s.folder === "string" ? { folder: s.folder } : {}
    });
  }
  return out;
}
function askFrom(row, rules) {
  if (rules === undefined)
    return true;
  try {
    if (rules.closed?.(row) === true)
      return false;
    return rules.elsewhereOnly !== true || (rules.elsewhere?.(row) ?? null) !== null;
  } catch {
    return false;
  }
}
function askFolderOf(row, rules) {
  try {
    return rules?.elsewhere?.(row) ?? null;
  } catch {
    return null;
  }
}
function readerLabelOf(row) {
  const line = readerNoteLine(row);
  return line === null ? {} : { reader: line };
}
var GUARD_STOP = new Set(("the and for with that this from have has had was were are been being its it's his her hers their theirs they them " + "she he him you your yours our ours who what when where which while about into onto over under after before again " + "also just very more most some any all each every other another than then there here not but can could would should " + "will did does doing done one two three new old now still only same such per via upon user user's users assistant " + "said says say mentioned mentions told tell asked asks noted shared memory memories conversation today yesterday " + "week weeks month months year years day days time times date dated " + "change changed changes changing update updated updates updating correct corrected correction latest current " + "january february march april may june july august september october november december " + "monday tuesday wednesday thursday friday saturday sunday").split(" "));
function contentWords(text, ignore = new Set) {
  const out = new Set;
  for (const w of text.toLowerCase().split(/[^a-z']+/)) {
    const t = w.replace(/^'+|'+$/g, "").replace(/'s$/, "");
    if (t.length < 3 || GUARD_STOP.has(t) || ignore.has(t))
      continue;
    out.add(t.replace(/(ing|ed|es|s)$/, "").slice(0, 5));
  }
  return out;
}
function updateRelatedness(input) {
  const ignore = new Set((input.ignoreNames ?? []).flatMap((n) => n.toLowerCase().split(/[^a-z']+/)).filter((w) => w.length >= 3));
  const a = contentWords(input.over, ignore);
  const b = contentWords(input.text, ignore);
  const shared = [...a].filter((w) => b.has(w));
  const x = input.overVec ?? null;
  const y = input.textVec ?? null;
  if (x !== null && y !== null && x.length > 0 && x.length === y.length) {
    const cos = cosine(x, y);
    return { related: cos >= Math.max(CONTRADICTION_TUNABLES.UPDATE_COSINE, input.bar ?? 0), by: "meaning", cosine: round(cos), shared };
  }
  return { related: a.size === 0 || shared.length > 0, by: "words", cosine: null, shared };
}
function closeSameness(input) {
  const T = CONTRADICTION_TUNABLES;
  const ignore = new Set((input.ignoreNames ?? []).flatMap((n) => n.toLowerCase().split(/[^a-z']+/)).filter((w) => w.length >= 3));
  const a = contentWords(input.over, ignore);
  const b = contentWords(input.text, ignore);
  const shared = [...a].filter((w) => b.has(w));
  const x = input.overVec ?? null;
  const y = input.textVec ?? null;
  const cos = x !== null && y !== null && x.length > 0 && x.length === y.length ? cosine(x, y) : null;
  const tagSet = new Set((input.overTags ?? []).map((t) => t.toLowerCase()));
  const sharesTag = (input.textTags ?? []).some((t) => tagSet.has(t.toLowerCase()));
  const tooShort = a.size < T.SAMENESS_MIN_WORDS || b.size < T.SAMENESS_MIN_WORDS;
  const close = cos !== null && cos >= Math.max(T.UPDATE_COSINE, input.bar ?? 0) + T.SAMENESS_COSINE_MARGIN;
  const overlaps = shared.length >= T.SAMENESS_SHARED_SHARE * Math.min(a.size, b.size);
  const related = tooShort || overlaps || sharesTag || close;
  return { related, by: cos === null ? "words" : "meaning", cosine: cos === null ? null : round(cos), shared };
}
function guardBar(store) {
  const T = CONTRADICTION_TUNABLES;
  try {
    const day = store.livedDay();
    const raw = store.getMeta(GUARD_BAR_META);
    if (raw !== undefined) {
      const v = JSON.parse(raw);
      if (v.day === day && typeof v.bar === "number" && Number.isFinite(v.bar))
        return Math.max(T.UPDATE_COSINE, v.bar);
    }
    const m = measureGuardBar(store, day);
    if (!store.observer) {
      try {
        store.setMeta(GUARD_BAR_META, JSON.stringify({ day, bar: m.bar, quantile: m.quantile, pairs: m.pairs, vectors: m.vectors }));
      } catch {}
    }
    return m.bar;
  } catch {
    return T.UPDATE_COSINE;
  }
}
function measureGuardBar(store, day) {
  const T = CONTRADICTION_TUNABLES;
  let seed = day * 2654435761 >>> 0 || 1;
  const rand = () => {
    seed ^= seed << 13;
    seed >>>= 0;
    seed ^= seed >>> 17;
    seed ^= seed << 5;
    seed >>>= 0;
    return seed / 4294967296;
  };
  const ids = store.list({ type: "memory", archived: false });
  for (let i = ids.length - 1;i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [ids[i], ids[j]] = [ids[j], ids[i]];
  }
  const vecs = [];
  for (const id of ids) {
    if (vecs.length >= T.GUARD_BAR_SAMPLE)
      break;
    const v = store.vectorOf(id);
    if (v !== null && (vecs.length === 0 || v.length === vecs[0].length))
      vecs.push(v);
  }
  if (vecs.length < T.GUARD_BAR_MIN_VECTORS)
    return { bar: T.UPDATE_COSINE, quantile: null, pairs: 0, vectors: vecs.length };
  const cos = [];
  for (let k = 0;k < T.GUARD_BAR_PAIRS; k++) {
    const a = Math.floor(rand() * vecs.length);
    let b = Math.floor(rand() * (vecs.length - 1));
    if (b >= a)
      b += 1;
    cos.push(cosine(vecs[a], vecs[b]));
  }
  cos.sort((x, y) => x - y);
  const q = cos[Math.min(cos.length - 1, Math.floor(T.GUARD_BAR_QUANTILE * cos.length))];
  return { bar: Math.max(T.UPDATE_COSINE, round(q)), quantile: round(q), pairs: cos.length, vectors: vecs.length };
}
function heldView(store, row) {
  const title = row.title === null || row.title.trim().length === 0 ? lineOf({ body: row.body }) || null : row.title;
  return { title, text: headShown(shownBody(store, row.id, row.body), CONTRADICTION_TUNABLES.HELD_TEXT_CHARS) };
}
function heldCorrections(store, opts = {}) {
  const holds = heldPairs(store, opts);
  return {
    held: holds.length,
    settledAfter: holds.filter((h) => h.settledAfter).length,
    byMeaning: holds.filter((h) => h.by === "meaning").length,
    byWords: holds.filter((h) => h.by === "words").length
  };
}
function heldPairs(store, opts = {}) {
  const limit = CONTRADICTION_TUNABLES.HELD_READ_ROWS;
  const read = (raw) => {
    try {
      return JSON.parse(raw ?? "{}");
    } catch {
      return {};
    }
  };
  const holds = store.eventLog({ name: CONTRADICTION_HELD_EVENT, ...opts.sinceDay === undefined ? {} : { sinceDay: opts.sinceDay }, order: "desc", limit }).map((e) => ({ seq: e.seq, day: e.day, p: read(e.payload) }));
  const from = holds.reduce((d, h) => Math.min(d, h.day), Number.POSITIVE_INFINITY);
  const settles = holds.length === 0 ? [] : store.eventLog({ name: CONTRADICTION_SETTLED_EVENT, sinceDay: from, order: "desc", limit }).map((e) => ({ seq: e.seq, p: read(e.payload) }));
  const str = (v) => typeof v === "string" ? v : "";
  return holds.map((h) => ({
    seq: h.seq,
    day: h.day,
    holds: str(h.p["holds"]),
    over: str(h.p["over"]),
    how: str(h.p["how"]),
    by: str(h.p["by"]),
    settledAfter: settles.some((s) => s.seq > h.seq && s.p["holds"] === h.p["holds"] && s.p["over"] === h.p["over"])
  }));
}

// src/core/interference.ts
var INTERFERENCE_SOURCE = "interference";
var INTERFERENCE_REASON = "superseded-by-newer";
var INTERFERENCE_TUNABLES = {
  ON: true,
  SETTLE: true,
  SAL_MAX: 0.4,
  HEADLINE_CHARS: 120
};
var FILLER = String.raw`(?:is|was|has|have|been|now|fully|finally|all|just|also|then|got|being|and|officially)`;
var FINAL = String.raw`released|published|shipped|deployed|installed|landed`;
var DONE = String.raw`${FINAL}|merged|tagged`;
var STEP = String.raw`${DONE}|ready|queued|pushed|approved|reviewed|built|packed|cut|after-publish`;
var LATER = String.raw`(?!\s+(?:tomorrow|tonight|next|later|soon|on\s+(?:mon|tues|wednes|thurs|fri|satur|sun)day|after\s+(?:the|this)))`;
var PLANNED = String.raw`(?<!\b(?:will|to|shall|would|should|could|can|must|gonna|going\s+to|plan\s+to|about\s+to|then)\s+)`;
var NOT_PLANNED_AFTER = String.raw`(?<!\b(?:to|will|shall|would|should|could|can|must)\s+)`;
var after = (verbs) => new RegExp(String.raw`^(?:-[\w]+)?\s*[:,]?(?:\s+${FILLER}){0,2}\s+${NOT_PLANNED_AFTER}(?:${verbs})(?![\w.@/-])${LATER}`, "i");
var before = (verbs, ready) => new RegExp(String.raw`(?<![\w.@/-])${PLANNED}(?:${verbs}${ready ? "|ready to (?:publish|release|merge|ship|cut)" : ""})(?:\s+(?:counterparts|version|v))?\s*@?\s*$`, "i");
var READY_HEAD = /ready to (?:publish|release|merge|ship|cut)(?:\s+(?:counterparts|version|v))?\s*@?\s*$/i;
var LATER_AFTER_TOKEN = new RegExp(String.raw`^(?:-[\w]+)?${LATER}`, "i");
var AFTER = { step: after(STEP), done: after(DONE), final: after(FINAL) };
var BEFORE = { step: before(STEP, true), done: before(DONE, false), final: before(FINAL, false) };
var DETERMINER = /(?:^|[^\w])(?:the|a|an|this|that|its|during|of|in|for|on|from|since|until|before|with)\s+(?:counterparts@)?$/i;
var VERSION = /(?<![\w.])v?(\d{1,3})\.(\d{1,3})\.(\d{1,4})(?![\w]|\.\d)/g;
function subjectKeys(text, as = "step") {
  const reads = (set, start, end) => {
    const head2 = text.slice(0, start);
    if (BEFORE[set].test(head2))
      return READY_HEAD.test(head2) || LATER_AFTER_TOKEN.test(text.slice(end));
    return AFTER[set].test(text.slice(end)) && !DETERMINER.test(head2);
  };
  const versions = new Map;
  const final = new Map;
  for (const m of text.matchAll(VERSION)) {
    const start = m.index;
    const end = start + m[0].length;
    if (as !== "any" && !reads(as, start, end))
      continue;
    const series = `${Number(m[1])}.${Number(m[2])}`;
    const patch = Number(m[3]);
    const isFinal = as !== "any" && reads("final", start, end);
    const had = versions.get(series);
    if (had === undefined || patch > had) {
      versions.set(series, patch);
      final.set(series, isFinal);
    } else if (patch === had && isFinal)
      final.set(series, true);
  }
  return { versions, final };
}
var PR = /(?<![\w&#])#(\d{1,6})(?!\d)/g;
var PR_AFTER = new RegExp(String.raw`^(?:'s)?\s*[:,]?(?:\s+${FILLER}){0,2}\s+${NOT_PLANNED_AFTER}(?:${DONE}|closed)(?![\w.@/-])${LATER}`, "i");
var PR_BEFORE = new RegExp(String.raw`(?<![\w.@/-])${PLANNED}(?:${DONE}|closed)(?:\s+(?:pr|pull request))?\s*$`, "i");
function prKeys(text, as = "done") {
  const out = new Set;
  for (const m of text.matchAll(PR)) {
    const start = m.index;
    const end = start + m[0].length;
    if (as === "done") {
      const head2 = text.slice(0, start);
      const ok = PR_BEFORE.test(head2) || PR_AFTER.test(text.slice(end)) && !DETERMINER.test(head2);
      if (!ok)
        continue;
    }
    out.add(Number(m[1]));
  }
  return out;
}
function sameSubject(older, newer) {
  let best = null;
  for (const [series, patch] of older.versions) {
    const theirs = newer.versions.get(series);
    if (theirs === undefined || theirs < patch)
      continue;
    if (theirs === patch && (older.final.get(series) === true || newer.final.get(series) !== true))
      continue;
    if (best === null || theirs - patch < best.gap)
      best = { rule: "version", key: `${series}.${patch}\u2192${series}.${theirs}`, gap: theirs - patch };
  }
  return best;
}
function headline(r) {
  const t = r.title?.trim() ?? "";
  if (t.length > 0)
    return t;
  const max = INTERFERENCE_TUNABLES.HEADLINE_CHARS;
  if (r.body.length <= max)
    return r.body;
  const cut = r.body.slice(0, max + 1);
  const at = cut.search(/\s\S*$/);
  return at > 0 ? cut.slice(0, at) : "";
}
function rowGuard(r) {
  if (r.kind !== "fact")
    return "not-a-fact";
  if (r.status !== null && r.status !== "done")
    return "not-done";
  let meta = {};
  try {
    meta = JSON.parse(r.meta);
  } catch {
    meta = {};
  }
  if (meta["unresolved"] === true || typeof meta[SETTLES_WHEN_META_KEY] === "string" && meta[SETTLES_WHEN_META_KEY] !== "")
    return "open-item";
  if (r.eventDate !== null)
    return "dated";
  if (r.protected || r.promoted || r.band !== "episodic")
    return "held";
  if (r.belief)
    return "belief";
  if (r.saidBy === "owner")
    return "owner-said";
  if (r.emotional > 0)
    return "felt";
  if (sal({ novelty: r.novelty, relevance: r.relevance, emotional: r.emotional, predictive: r.predictive, claimed: r.claimed }) > INTERFERENCE_TUNABLES.SAL_MAX)
    return "salient";
  if (r.uses >= TUNABLES.W_USEFUL)
    return "used";
  if (r.fade < 1)
    return "already-faded";
  return null;
}
var INTERFERENCE_EVENT = "memory.interfered";
function plainFade(store, f, day) {
  try {
    const physics = store.physicsOf(f.over);
    const cut = changedFade(physics, day);
    if (cut === null)
      return false;
    store.updatePhysics(f.over, { fade: cut.fade });
    store.appendEvent({
      name: INTERFERENCE_EVENT,
      day,
      ref: f.over,
      payload: {
        over: f.over,
        holds: f.holds,
        reason: INTERFERENCE_REASON,
        rule: f.rule,
        key: f.key,
        factor: cut.factor,
        fadeBefore: fadeOf(physics),
        fadeAfter: cut.fade,
        strengthBefore: Math.round(cut.before * 1e4) / 1e4,
        strengthAfter: Math.round(cut.after * 1e4) / 1e4,
        day
      }
    });
    return true;
  } catch {
    return false;
  }
}
function interferenceSweep(store, input) {
  const skipped = {};
  const skip = (why) => {
    skipped[why] = (skipped[why] ?? 0) + 1;
  };
  if (!INTERFERENCE_TUNABLES.ON)
    return { on: false, examined: 0, faded: [], skipped, skippedForLimit: 0 };
  const rows = store.workEventRows();
  const keysOf = new Map;
  const doneOf = new Map;
  const index = new Map;
  const slot = (scope, k) => `${scope}\x00${k}`;
  for (const r of rows) {
    const h = headline(r);
    keysOf.set(r.id, subjectKeys(h, "step"));
    if (r.status !== null && r.status !== "done")
      continue;
    const done = subjectKeys(h, "done");
    doneOf.set(r.id, done);
    const at = [...done.versions.keys()].map((s) => `v:${s}`);
    for (const k of at) {
      const list = index.get(slot(r.scope, k)) ?? [];
      list.push(r);
      index.set(slot(r.scope, k), list);
    }
  }
  const once = new Set(store.contradictionOlders(INTERFERENCE_SOURCE));
  const faded = [];
  let examined = 0;
  let skippedForLimit = 0;
  for (const r of rows) {
    const guard = rowGuard(r);
    if (guard !== null) {
      skip(guard);
      continue;
    }
    const keys = keysOf.get(r.id);
    if (keys.versions.size === 0) {
      const raw = subjectKeys(headline(r), "any");
      skip(raw.versions.size === 0 ? "no-subject" : "not-an-event");
      continue;
    }
    examined += 1;
    let best = null;
    const seen = new Set;
    for (const k of [...keys.versions.keys()].map((s) => `v:${s}`)) {
      for (const n of index.get(slot(r.scope, k)) ?? []) {
        if (seen.has(n.id) || n.id === r.id || n.birthDay <= r.birthDay)
          continue;
        seen.add(n.id);
        const same = sameSubject(keys, doneOf.get(n.id));
        if (same === null)
          continue;
        const nearer = best === null || same.gap < best.gap || same.gap === best.gap && (n.createdAt > best.row.createdAt || n.createdAt === best.row.createdAt && n.id > best.row.id);
        if (nearer)
          best = { row: n, ...same };
      }
    }
    if (best === null) {
      skip("no-newer");
      continue;
    }
    const standing = store.contradictionsOf([r.id]).get(r.id) ?? [];
    if (once.has(r.id) || standing.some((p) => p.over === r.id || p.state === "unsettled")) {
      skip("already-paired");
      continue;
    }
    const peak = store.row(r.id)?.feeling_peak ?? null;
    if (typeof peak === "number" && peak > 0) {
      skip("felt");
      continue;
    }
    if (faded.length >= input.budget) {
      skippedForLimit += 1;
      continue;
    }
    const fade = { over: r.id, holds: best.row.id, rule: best.rule, key: best.key };
    if (!input.apply) {
      faded.push(fade);
      continue;
    }
    if (INTERFERENCE_TUNABLES.SETTLE) {
      const out = supersede(store, {
        holds: best.row.id,
        over: r.id,
        how: "changed",
        source: INTERFERENCE_SOURCE,
        actor: "detector",
        why: `${INTERFERENCE_REASON}: ${best.row.id} (${best.key})`,
        reason: INTERFERENCE_REASON,
        day: input.day,
        closeFlags: false
      });
      if (!out.ok) {
        skip("refused");
        continue;
      }
    } else if (!plainFade(store, fade, input.day)) {
      skip("refused");
      continue;
    }
    once.add(r.id);
    faded.push(fade);
  }
  return { on: true, examined, faded, skipped, skippedForLimit };
}

export { pairKey, edgeWeightAt, isDead, TUNABLES3 as TUNABLES, planAtWrite, planContiguity, appendPendingDeltas, appendPendingCues, claimPending, releasePending, TERMINAL_ARCHIVE_LATCHES, Associate, dateHints, namedOtherDays, noteDateHintShown, DATED_ASK_CLAUSE, DATED_RULE, DATED_WRITE_UP_RULE, dateHintNote, SAME_DATED_TUNABLES, SAME_DATED_SHOWN_EVENT, SAME_DATED_HINT, NOT_CARRIED_REMIND_META, CLAIMED_DEFAULT_META_KEY, UNRESOLVED_META_KEY, THREAD_CLOSED_BY_META_KEY, THREAD_REOPENED_BY_META_KEY, THREAD_MOVED_TO_META_KEY, directionOf, mintProposal, CONTRADICTION_TUNABLES, SLOT_SOURCE, RETELL_SOURCE, CORRECTED_REASON, FULFILLED_SOURCE, PRESSURE_UNDONE_REASON, CONTRADICTION_HELD_EVENT, NEIGHBOURS_HINT, THEY_SAID, theySaid, theirsBehindNote, SLOT_HINT, retoldNote, HELD_HINT, pairStanding, handoffRow, settle, REMINDER_SPENT_BY_META, supersede, settleOnWrite, settleMovedReminder, settleMovedReminders, flag, undo, provisionalOf, slotExempt, detectSlot, detectRetelling, sameTelling, particularsDiffer, retellSettleStands, proposeSlot, withdrawSlot, reinstateSlot, releaseOrphanSlots, expireUnanswerableSlots, slotsToConfirm, writeNeighbours, contentWords, updateRelatedness, closeSameness, guardBar, heldView, heldCorrections, heldPairs, INTERFERENCE_SOURCE, INTERFERENCE_TUNABLES, subjectKeys, prKeys, sameSubject, headline, interferenceSweep };
