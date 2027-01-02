// @bun
import {
  INTERFERENCE_TUNABLES,
  headline,
  prKeys,
  sameSubject,
  subjectKeys
} from "./chunk-dd282404.js";
import {
  TUNABLES,
  holdsUntilDate
} from "./chunk-1dce11a4.js";
import {
  carriesOpen,
  projectFolder
} from "./chunk-3400e54b.js";
import {
  notCurrent
} from "./chunk-4497e4d3.js";
import {
  SETTLES_WHEN_META_KEY,
  holdsUntilOf
} from "./chunk-f6b7d8de.js";

// src/core/close-hint.ts
var CLOSE_HINT_TUNABLES = {
  ON: true,
  SHOWN: 3,
  CLOSE_WINDOW_DAYS: 7
};
var CLOSE_HINT_SHOWN_EVENT = "open.close-hint.shown";
var CLOSE_HINT_CLOSED_EVENT = "open.close-hint.closed";
var PERSONAL = new Set(["owner", "us", "me"]);
var PLANS = new Set(["planned", "proposed", "asked"]);
var CHECK_ITEM = /CHECK-AFTER|\bcheck due\b|\bcheck ~|\bexperiment check\b|\bre-read\b/i;
var TITLE_CHARS = 90;
function short(s) {
  const flat = s.replace(/\s+/g, " ").trim();
  return flat.length <= TITLE_CHARS ? flat : `${flat.slice(0, TITLE_CHARS - 1).trimEnd()}\u2026`;
}
function reaches(named, done) {
  let best = null;
  for (const [series, patch] of named.versions) {
    const theirs = done.versions.get(series);
    if (theirs === undefined || theirs < patch)
      continue;
    if (best === null || theirs - patch < best.gap)
      best = { key: `${series}.${patch}\u2192${series}.${theirs}`, gap: theirs - patch };
  }
  return best;
}
function triggerMet(phrase, done, prs, ownProject) {
  const v = triggerVersion(phrase, done);
  return v !== null && v.gap === 0 ? v : triggerPr(phrase, prs, ownProject) ?? v;
}
function triggerVersion(phrase, done) {
  return done.versions.size > 0 ? reaches(subjectKeys(phrase, "any"), done) : null;
}
function triggerPr(phrase, prs, ownProject) {
  if (prs.size === 0 || !ownProject)
    return null;
  for (const n of prKeys(phrase, "any"))
    if (prs.has(n))
      return { key: `#${String(n)}`, gap: 0 };
  return null;
}
function namesDone(title, text) {
  if (typeof text !== "string")
    return false;
  const head = headline({ title: typeof title === "string" ? title : null, body: text });
  return subjectKeys(head, "done").versions.size > 0 || prKeys(head, "done").size > 0;
}
function mayCloseSubject(title, text) {
  return CLOSE_HINT_TUNABLES.ON && namesDone(title, text);
}
function mayEndHolds(title, text) {
  return TUNABLES.HOLDS_UNTIL && namesDone(title, text);
}
function closeHints(store, entry, opts) {
  if (!CLOSE_HINT_TUNABLES.ON || CLOSE_HINT_TUNABLES.SHOWN <= 0)
    return [];
  if (entry.about !== null && PERSONAL.has(entry.about))
    return [];
  if (entry.status !== null && PLANS.has(entry.status))
    return [];
  try {
    const head = headline({ title: entry.title, body: entry.body });
    const done = subjectKeys(head, "done");
    const prs = prKeys(head, "done");
    if (done.versions.size === 0 && prs.size === 0)
      return [];
    const exclude = new Set([entry.id, ...opts.exclude ?? []]);
    const found = [];
    for (const r of store.openItemHeads(INTERFERENCE_TUNABLES.HEADLINE_CHARS + 1)) {
      if (exclude.has(r.id))
        continue;
      let meta;
      try {
        meta = JSON.parse(r.meta);
      } catch {
        continue;
      }
      if (meta["unresolved"] !== true)
        continue;
      const raw = meta[SETTLES_WHEN_META_KEY];
      const settles = typeof raw === "string" && raw.trim() !== "" ? raw.trim() : null;
      const itemHead = headline({ title: r.title, body: r.body });
      if (CHECK_ITEM.test(itemHead) || settles !== null && CHECK_ITEM.test(settles))
        continue;
      const ownProject = r.scope !== null && opts.projectFolders?.has(projectFolder(r.scope)) === true;
      let match = null;
      const take = (m2) => {
        if (match === null || m2.gap < match.gap)
          match = m2;
      };
      if (done.versions.size > 0) {
        const v = sameSubject(subjectKeys(itemHead, "step"), done);
        if (v !== null)
          take({ rule: "version", key: v.key, gap: v.gap });
      }
      const sv = settles === null ? null : triggerVersion(settles, done);
      if (sv !== null)
        take({ rule: "settles-when", key: sv.key, gap: sv.gap });
      if (prs.size > 0 && ownProject) {
        for (const n of prKeys(itemHead, "any"))
          if (prs.has(n))
            take({ rule: "pr", key: `#${String(n)}`, gap: 0 });
      }
      const sp = settles === null ? null : triggerPr(settles, prs, ownProject);
      if (sp !== null)
        take({ rule: "settles-when", key: sp.key, gap: sp.gap });
      if (match === null)
        continue;
      if (opts.closed?.(r) === true)
        continue;
      const m = match;
      const folder = r.scope === null ? "" : projectFolder(r.scope);
      found.push({
        hint: {
          id: r.id,
          title: short(itemHead),
          ...folder === "" ? {} : { folder },
          ...settles === null ? {} : { settlesWhen: settles },
          ...r.status === "asked" ? { asked: true } : {},
          rule: m.rule,
          key: m.key
        },
        gap: m.gap,
        createdAt: r.createdAt
      });
    }
    if (found.length === 0)
      return [];
    found.sort((a, b) => a.gap - b.gap || b.createdAt - a.createdAt || (a.hint.id < b.hint.id ? 1 : -1));
    const out = [];
    for (const f of found) {
      if (out.length >= CLOSE_HINT_TUNABLES.SHOWN)
        break;
      if (f.hint.asked !== true && f.hint.settlesWhen === undefined) {
        const t = store.openThreadTouches({ glimpses: opts.glimpses, at: store.today(), ids: [f.hint.id] })[0];
        if (t !== undefined && !carriesOpen(t, opts.day, opts.carryDays))
          continue;
      }
      if (notCurrent(store, f.hint.id))
        continue;
      out.push(f.hint);
    }
    return out;
  } catch {
    return [];
  }
}
var HOLDS_HINT_SHOWN_EVENT = "holds.hint.shown";
var HOLDS_HINT_REVISED_EVENT = "holds.hint.revised";
function holdsHints(store, entry, opts) {
  if (!TUNABLES.HOLDS_UNTIL || CLOSE_HINT_TUNABLES.SHOWN <= 0)
    return [];
  if (entry.about !== null && PERSONAL.has(entry.about))
    return [];
  if (entry.status !== null && PLANS.has(entry.status))
    return [];
  try {
    const head = headline({ title: entry.title, body: entry.body });
    const done = subjectKeys(head, "done");
    const prs = prKeys(head, "done");
    if (done.versions.size === 0 && prs.size === 0)
      return [];
    const exclude = new Set([entry.id, ...opts.exclude ?? []]);
    const found = [];
    for (const r of store.holdsUntilHeads(INTERFERENCE_TUNABLES.HEADLINE_CHARS + 1)) {
      if (exclude.has(r.id))
        continue;
      let meta;
      try {
        meta = JSON.parse(r.meta);
      } catch {
        continue;
      }
      const holds = holdsUntilOf(meta);
      if (holds === null || meta["unresolved"] === true)
        continue;
      const ownProject = r.scope !== null && opts.projectFolders?.has(projectFolder(r.scope)) === true;
      const met = triggerMet(holds, done, prs, ownProject);
      if (met === null || opts.closed?.(r) === true)
        continue;
      const folder = r.scope === null ? "" : projectFolder(r.scope);
      found.push({
        hint: { id: r.id, title: short(headline({ title: r.title, body: r.body })), ...folder === "" ? {} : { folder }, holdsUntil: holds, key: met.key },
        gap: met.gap,
        createdAt: r.createdAt
      });
    }
    found.sort((a, b) => a.gap - b.gap || b.createdAt - a.createdAt || (a.hint.id < b.hint.id ? 1 : -1));
    const out = [];
    for (const f of found) {
      if (out.length >= CLOSE_HINT_TUNABLES.SHOWN)
        break;
      if (notCurrent(store, f.hint.id))
        continue;
      out.push(f.hint);
    }
    return out;
  } catch {
    return [];
  }
}
var HOLDS_ENDED_META = "holds.mayHaveEnded";
var HOLDS_ENDED_MAX = 200;
function holdsMayHaveEnded(store) {
  try {
    const raw = store.getMeta(HOLDS_ENDED_META);
    if (raw === undefined)
      return new Map;
    const parsed = JSON.parse(raw);
    if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed))
      return new Map;
    return new Map(Object.entries(parsed).filter((e) => typeof e[1] === "string"));
  } catch {
    return new Map;
  }
}
function markHoldsMayHaveEnded(store, ids, date) {
  if (ids.length === 0)
    return false;
  try {
    const all = holdsMayHaveEnded(store);
    for (const id of ids)
      all.set(id, date);
    const kept = [...all.entries()].sort((a, b) => a[1] < b[1] ? 1 : a[1] > b[1] ? -1 : 0).slice(0, HOLDS_ENDED_MAX);
    store.setMeta(HOLDS_ENDED_META, JSON.stringify(Object.fromEntries(kept)));
    return true;
  } catch {
    return false;
  }
}
function holdsForTheNight(phrase, today) {
  return subjectKeys(phrase, "any").versions.size === 0 && prKeys(phrase, "any").size === 0 && holdsUntilDate(phrase, today) === null;
}
function noteCloseHintsShown(store, entryId, hints, ms, name = CLOSE_HINT_SHOWN_EVENT) {
  if (hints.length === 0)
    return false;
  try {
    return store.appendEvent({
      name,
      day: store.livedDay(),
      ref: entryId,
      payload: { ids: hints.map((h) => h.id), ...name === CLOSE_HINT_SHOWN_EVENT ? { rules: hints.map((h) => ("rule" in h) ? h.rule : "holds-until") } : { keys: hints.map((h) => h.key) }, ms: Math.round(ms * 100) / 100 }
    }) > 0;
  } catch {
    return false;
  }
}
function noteCloseHintTaken(store, target, successor, kind = "close") {
  if (kind === "close" ? !CLOSE_HINT_TUNABLES.ON : !TUNABLES.HOLDS_UNTIL)
    return false;
  try {
    const day = store.livedDay();
    const shownName = kind === "close" ? CLOSE_HINT_SHOWN_EVENT : HOLDS_HINT_SHOWN_EVENT;
    const rows = store.eventLog({ name: shownName, sinceDay: day - CLOSE_HINT_TUNABLES.CLOSE_WINDOW_DAYS, order: "desc", limit: 1000 });
    for (const row of rows) {
      let ids = null;
      try {
        ids = JSON.parse(row.payload ?? "{}")["ids"];
      } catch {
        continue;
      }
      if (!Array.isArray(ids) || !ids.includes(target))
        continue;
      return store.appendEvent({
        name: kind === "close" ? CLOSE_HINT_CLOSED_EVENT : HOLDS_HINT_REVISED_EVENT,
        day,
        ref: target,
        payload: { entry: row.ref, successor, shownDay: row.day, daysAfter: day - row.day }
      }) > 0;
    }
    return false;
  } catch {
    return false;
  }
}

export { CLOSE_HINT_TUNABLES, CLOSE_HINT_SHOWN_EVENT, CLOSE_HINT_CLOSED_EVENT, triggerMet, mayCloseSubject, mayEndHolds, closeHints, HOLDS_HINT_SHOWN_EVENT, HOLDS_HINT_REVISED_EVENT, holdsHints, HOLDS_ENDED_META, HOLDS_ENDED_MAX, holdsMayHaveEnded, markHoldsMayHaveEnded, holdsForTheNight, noteCloseHintsShown, noteCloseHintTaken };
