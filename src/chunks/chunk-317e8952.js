// @bun
import {
  isSelfPageRow as isSelfPageRow2
} from "./chunk-216c3066.js";
import {
  isSelfPageRow
} from "./chunk-2a101a31.js";
import {
  REMOVAL_HOLD_MS,
  exactCopiesOf,
  heldSaying
} from "./chunk-797d98c2.js";
import {
  cardFactOf
} from "./chunk-f6b7d8de.js";
import {
  earlierHandoffOf,
  rowTombstoned
} from "./chunk-04a2ee62.js";

// src/core/removal-hold.ts
var MEMORY_BEARING = new Set(["memory", "episode", "schema"]);
var HOLD_WHY = "asked in chat";
var WITH = `${HOLD_WHY}, with `;
var UNNAMED = `${HOLD_WHY}, title not given`;
var heldReason = (store, id) => store.removalRecord(id).filter((r) => r.stage === "held").at(-1)?.reason ?? "";
function heldUnnamed(store, id) {
  const why = heldReason(store, id);
  return (why.startsWith(WITH) ? heldReason(store, why.slice(WITH.length)) : why) === UNNAMED;
}
function heldWith(store, id) {
  if (store.holdState(id) === null)
    return null;
  const why = heldReason(store, id);
  if (!why.startsWith(WITH))
    return null;
  const main = why.slice(WITH.length);
  return store.holdState(main) === null ? null : main;
}
function heldCopies(store, id) {
  return heldSaying(store, `${WITH}${id}`).filter((x) => x !== id && heldWith(store, x) === id);
}
function ownHolds(store) {
  return store.holds().filter((h) => heldWith(store, h.id) === null);
}
function nextHoldAt(store) {
  const at = [...ownHolds(store).map(holdNextAt), ...unfinishedErases(store).map((u) => u.nextAt), ...chasedUnsaid(store).map((u) => u.nextAt)];
  return at.length === 0 ? null : Math.min(...at);
}
function removalRefusal(store, targetId, opts = {}) {
  const row = store.row(targetId);
  if (row === undefined)
    return "unknown-id";
  if (!MEMORY_BEARING.has(row.type))
    return "not-memory-bearing";
  if (heldWithHandoff(store, targetId) !== null)
    return "deleted-with-its-handoff";
  if (opts.finish !== true && store.deniedIds().includes(targetId) && store.holdState(targetId) === null)
    return "already-removed";
  if (isSelfPageRow(store, targetId))
    return "is-the-self-page";
  return null;
}
function heldWithHandoff(store, id) {
  const row = store.row(id);
  const of = row === undefined || rowTombstoned(row) ? null : earlierHandoffOf(row);
  return of !== null && store.holdState(id) === null && store.holdState(of) !== null ? of : null;
}
function withItsHandoffWords(store, id) {
  const of = heldWithHandoff(store, id);
  return `${id} is an earlier version of the handoff ${of ?? "it belongs to"}, and is deleted together with it. Undoing that handoff's delete brings both back.`;
}
function heldTitle(doc) {
  const t = (doc.title ?? "").trim();
  if (t.length > 0)
    return t.replace(/\s+/g, " ");
  const first = (doc.body.split(`
`).find((l) => l.trim().length > 0) ?? "").trim().replace(/\s+/g, " ");
  const chars = [...first];
  return chars.length <= 80 ? first : `${chars.slice(0, 79).join("").trimEnd()}\u2026`;
}
function holdForRemoval(store, id, opts = {}) {
  const already = store.holdState(id);
  const refusal = already === null ? removalRefusal(store, id) : null;
  if (refusal !== null)
    return { ok: false, reason: refusal, id };
  if (already === null) {
    store.removalStep(() => {
      const copies = exactCopiesOf(store, id).filter((c) => store.holdState(c) === null);
      store.appendRemovalRecord({ memoryId: id, stage: "held", actor: opts.actor ?? "self", reason: opts.unnamed === true ? UNNAMED : HOLD_WHY });
      for (const c of copies)
        store.appendRemovalRecord({ memoryId: c, stage: "held", actor: opts.actor ?? "self", reason: `${WITH}${id}` });
      for (const fact of new Set([id, ...copies].flatMap((x) => store.cardFactsCiting(x, true)))) {
        if (store.holdState(fact) === null)
          store.appendRemovalRecord({ memoryId: fact, stage: "held", actor: opts.actor ?? "self", reason: HOLD_WHY });
      }
    });
  }
  const hold = store.holdState(id);
  const doc = store.heldProse(id);
  const row = store.row(id);
  const heldAt = hold?.at ?? store.now();
  return {
    ok: true,
    reason: already === null ? "held" : "already-held",
    id,
    title: doc === null ? id : heldTitle(doc),
    createdAt: row?.created_at ?? heldAt,
    heldAt,
    erasableAt: heldAt + REMOVAL_HOLD_MS,
    copies: heldCopies(store, id)
  };
}
function releaseHold(store, id, opts = {}) {
  if (store.row(id) === undefined && store.removalRecord(id).length === 0)
    return { ok: false, reason: "unknown-id", id };
  if (heldWithHandoff(store, id) !== null)
    return { ok: false, reason: "deleted-with-its-handoff", id };
  return store.removalStep(() => releaseTogether(store, id, opts));
}
function releaseTogether(store, id, opts) {
  const doc = store.heldProse(id);
  const copies = heldCopies(store, id);
  const seq = store.appendRemovalRecord({ memoryId: id, stage: "released", actor: opts.actor ?? "self", reason: HOLD_WHY }, { unless: () => !store.isHeld(id) });
  if (seq === 0) {
    if (store.holdState(id) !== null)
      return { ok: false, reason: "already-erasing", id };
    return { ok: false, reason: store.deniedIds().includes(id) ? "already-removed" : "not-held", id };
  }
  for (const c of copies)
    store.appendRemovalRecord({ memoryId: c, stage: "released", actor: opts.actor ?? "self", reason: HOLD_WHY }, { unless: () => !store.isHeld(c) });
  for (const fact of new Set([id, ...copies].flatMap((x) => store.cardFactsCiting(x, true)))) {
    const sources = cardFactOf(store.row(fact))?.sources ?? [];
    const denied = new Set(store.deniedIds());
    if (sources.some((s) => denied.has(s) || denied.has(store.row(s)?.superseded_by ?? "")))
      continue;
    store.appendRemovalRecord({ memoryId: fact, stage: "released", actor: opts.actor ?? "self", reason: HOLD_WHY }, { unless: () => !store.isHeld(fact) });
  }
  return { ok: true, reason: "released", id, copies, title: doc === null ? id : heldTitle(doc) };
}
var CLAIM_LEASE_MS = 60 * 60 * 1000;
function claimRetryAfter(claims) {
  return Math.min(CLAIM_LEASE_MS * 2 ** Math.max(0, claims - 1), REMOVAL_HOLD_MS);
}
function holdNextAt(h) {
  return h.claims === 0 || h.claimedAt === null ? h.at + REMOVAL_HOLD_MS : h.claimedAt + claimRetryAfter(h.claims);
}
function claimHold(store, id, now, opts = {}) {
  const claimable = () => {
    const h = store.holdState(id);
    if (h === null)
      return false;
    if (opts.console === true)
      return h.claims === 0 || h.claimedAt === null || now - h.claimedAt >= CLAIM_LEASE_MS;
    return holdNextAt(h) <= now;
  };
  return store.appendRemovalRecord({ memoryId: id, stage: "erasing", actor: opts.actor ?? "self", reason: HOLD_WHY }, { unless: () => !claimable(), at: now }) > 0;
}
function unfinishedErases(store) {
  const rows = store["ops"].all(`SELECT d.memory_id AS id, d.actor AS actor, d.reason AS reason, d.at AS at,
            (SELECT MAX(r.at) FROM removal_record r WHERE r.memory_id = d.memory_id) AS last,
            (SELECT COUNT(*) FROM removal_record r WHERE r.memory_id = d.memory_id AND r.stage = 'erasing' AND r.seq > d.seq) AS tries
       FROM removal_record d JOIN memories m ON m.id = d.memory_id
      WHERE d.stage = 'dark' AND (m.body <> '' OR m.content_hash <> '')
        AND d.seq = (SELECT MIN(x.seq) FROM removal_record x WHERE x.memory_id = d.memory_id AND x.stage = 'dark')
      ORDER BY d.seq`);
  return rows.flatMap((r) => {
    const row = store.row(r.id);
    if (row === undefined || isSelfPageRow2(row))
      return [];
    return [{ id: r.id, actor: r.actor === "self" ? "self" : "owner", reason: r.reason ?? "", tries: r.tries, at: r.at, last: r.last, nextAt: r.last + claimRetryAfter(r.tries + 1) }];
  });
}
var BESIDE = "done but for the write-ahead file: ";
function noteBeside(store, id, actor, rounds, opts) {
  store.appendRemovalRecord({ memoryId: id, stage: "chased", actor, reason: `${BESIDE}${Object.entries(rounds).map(([file, round]) => `${file} ${round}`).join(", ")}` }, opts);
}
function besideWaiting(store) {
  return chasedRows(store).flatMap(({ beside, ...u }) => beside === null ? [] : [{ ...u, rounds: Object.fromEntries(beside.slice(BESIDE.length).split(", ").map((x) => x.split(" "))) }]);
}
function chasedUnsaid(store) {
  return chasedRows(store).flatMap(({ beside, ...u }) => beside === null ? [{ ...u, nextAt: u.last + claimRetryAfter(u.tries + 1) }] : []);
}
function chasedRows(store) {
  return store["ops"].all(`WITH s AS (SELECT memory_id AS id, MAX(at) AS last,
                         MIN(CASE WHEN stage = 'dark' THEN seq END) AS dark,
                         MAX(CASE WHEN stage = 'chased' AND substr(COALESCE(reason, ''), 1, ${String(BESIDE.length)}) <> '${BESIDE}' THEN seq END) AS chased,
                         MAX(seq) AS newest,
                         MAX(CASE WHEN stage = 'complete' THEN seq END) AS said
                    FROM removal_record GROUP BY memory_id)
       SELECT s.id AS id, c.actor AS actor, d.reason AS reason, c.reason AS missed, s.last AS last,
              CASE WHEN n.stage = 'chased' AND n.seq > c.seq THEN n.reason END AS beside,
              CASE WHEN n.stage = 'chased' THEN n.at ELSE c.at END AS at,
              (SELECT COUNT(*) FROM removal_record r WHERE r.memory_id = s.id AND r.stage = 'erasing' AND r.seq > s.chased) AS tries
         FROM s JOIN memories m ON m.id = s.id JOIN removal_record c ON c.seq = s.chased JOIN removal_record d ON d.seq = s.dark
              JOIN removal_record n ON n.seq = s.newest
        WHERE m.body = '' AND m.content_hash = '' AND s.chased > COALESCE(s.said, 0)
        ORDER BY c.seq`).map((r) => ({ id: r.id, actor: r.actor === "self" ? "self" : "owner", reason: r.reason ?? "", missed: r.missed, beside: r.beside, tries: r.tries, at: r.at, last: r.last }));
}
function claimUnfinished(store, id, now) {
  return store.appendRemovalRecord({ memoryId: id, stage: "erasing", actor: "self", reason: "an erase cut short, taken up again" }, { unless: () => ![...unfinishedErases(store), ...chasedUnsaid(store)].some((u) => u.id === id && u.nextAt <= now), at: now }) > 0;
}
function heldList(store) {
  const denied = new Set(store.deniedIds());
  return store.pendingHolds().flatMap((h) => {
    if (heldWith(store, h.id) !== null)
      return [];
    const at = { heldAt: h.at, erasableAt: h.at + REMOVAL_HOLD_MS };
    const fact = cardFactOf(store.row(h.id));
    if (fact !== null)
      return fact.sources.some((s) => denied.has(s) || denied.has(store.row(s)?.superseded_by ?? "")) ? [] : [{ id: h.id, title: "a fact on a person's card", ...at }];
    if (heldUnnamed(store, h.id))
      return [{ id: h.id, title: null, ...at }];
    const doc = store.heldProse(h.id);
    return [{ id: h.id, title: doc === null ? h.id : heldTitle(doc), ...at }];
  });
}
function dueHolds(store, now) {
  return ownHolds(store).filter((h) => holdNextAt(h) <= now).map((h) => ({ id: h.id, at: h.at, claims: h.claims }));
}
var REMOVAL_OVERDUE_MS = 48 * 60 * 60 * 1000;
var BESIDE_OVERDUE_MS = 24 * 60 * 60 * 1000;
function overdueHolds(store, now) {
  const due = (u) => u.tries > 0 || now - u.last >= CLAIM_LEASE_MS;
  const cut = unfinishedErases(store).filter(due);
  const behind = chasedUnsaid(store).filter(due);
  const beside = besideWaiting(store).filter((w) => now - w.at > BESIDE_OVERDUE_MS);
  const late = ownHolds(store).filter((h) => h.at + REMOVAL_HOLD_MS + REMOVAL_OVERDUE_MS <= now || h.claims > 0 && h.claimedAt !== null && now - h.claimedAt >= CLAIM_LEASE_MS).map((h) => ({ id: h.id, at: h.at, claims: h.claims }));
  return [...late, ...cut.map((u) => ({ id: u.id, at: u.at, claims: u.tries + 1, unfinished: true })), ...behind.map((u) => ({ id: u.id, at: u.at, claims: u.tries + 1, unfinished: true, blanked: true })), ...beside.map((w) => ({ id: w.id, at: w.at, claims: w.tries, unfinished: true, beside: true }))];
}
var DELETED_HANDLE = "deleted";
function heldWakeLine(n) {
  if (n <= 0)
    return null;
  return `${n === 1 ? "1 memory" : `${String(n)} memories`} deleted in chat ${n === 1 ? "is" : "are"} waiting to be erased: recall "${DELETED_HANDLE}" to see or undo.`;
}

export { nextHoldAt, removalRefusal, withItsHandoffWords, heldTitle, holdForRemoval, releaseHold, CLAIM_LEASE_MS, claimHold, unfinishedErases, noteBeside, besideWaiting, chasedUnsaid, claimUnfinished, heldList, dueHolds, BESIDE_OVERDUE_MS, overdueHolds, DELETED_HANDLE, heldWakeLine };
