// @bun
import {
  EVENTS_ROLLED_EVENT,
  SHORT_RETENTION_DAYS,
  SHORT_RETENTION_NAMES,
  isDay,
  localDate
} from "./chunk-04a2ee62.js";

// src/core/recall/probe.ts
var PROBE_ROW_CEILING = 20000;
function count(p, key) {
  const v = p[key];
  return typeof v === "number" && Number.isFinite(v) ? v : null;
}
function ids(v) {
  if (!Array.isArray(v))
    return [];
  const out = [];
  for (const x of v) {
    if (typeof x === "string")
      out.push(x);
    else if (x !== null && typeof x === "object" && typeof x.id === "string") {
      out.push(x.id);
    }
  }
  return out;
}
function probeOQ4(rows) {
  const acc = new Map;
  let decisions = 0;
  let credits = 0;
  let unparseable = 0;
  let scored = 0;
  const shown = { loud: 0, footnotes: 0, pointers: 0 };
  const unused = { loud: 0, footnotes: 0, pointers: 0 };
  const get = (session, date) => {
    let a = acc.get(session);
    if (a === undefined) {
      a = { session, date, turns: 0, footnotes: new Set, loud: new Set, expanded: new Set, credits: 0 };
      acc.set(session, a);
    }
    if (a.date === null && date !== null)
      a.date = date;
    return a;
  };
  for (const row of rows) {
    if (row.name !== "recall.decision" && row.name !== "recall.credit")
      continue;
    let p;
    try {
      p = JSON.parse(row.payload ?? "");
      if (p === null || typeof p !== "object")
        throw new Error("not an object");
    } catch {
      unparseable += 1;
      continue;
    }
    const session = typeof p["session"] === "string" ? p["session"] : null;
    if (session === null) {
      unparseable += 1;
      continue;
    }
    if (row.name === "recall.credit" && p["source"] === "drewOn")
      continue;
    const date = typeof p["date"] === "string" ? p["date"] : null;
    const a = get(session, date);
    if (row.name === "recall.decision") {
      decisions += 1;
      a.turns += 1;
      for (const id of ids(p["footnotes"]))
        a.footnotes.add(id);
      for (const id of ids(p["surfaced"]))
        a.loud.add(id);
    } else {
      credits += 1;
      a.credits += 1;
      for (const id of ids(p["expandedIds"]))
        a.expanded.add(id);
      const lanes = [
        ["loud", "shownLoud", "unusedLoud"],
        ["footnotes", "shownFootnotes", "unusedFootnotes"],
        ["pointers", "shownPointers", "unusedPointers"]
      ];
      const got = lanes.map(([, s, u]) => [count(p, s), count(p, u)]);
      if (got.every(([s, u]) => s !== null && u !== null)) {
        scored += 1;
        lanes.forEach(([lane], i) => {
          shown[lane] += got[i]?.[0] ?? 0;
          unused[lane] += got[i]?.[1] ?? 0;
        });
      }
    }
  }
  const sessions = [];
  for (const a of acc.values()) {
    let hit = 0;
    for (const id of a.footnotes)
      if (a.expanded.has(id))
        hit += 1;
    sessions.push({
      session: a.session,
      date: a.date,
      turns: a.turns,
      footnotesDelivered: a.footnotes.size,
      loudDelivered: a.loud.size,
      expanded: a.expanded.size,
      footnotesExpanded: hit,
      credits: a.credits
    });
  }
  sessions.sort((x, y) => (x.date ?? "").localeCompare(y.date ?? "") || x.session.localeCompare(y.session));
  const byDay = new Map;
  for (const s of sessions) {
    const key = s.date ?? "undated";
    const d = byDay.get(key) ?? { sessions: 0, turns: 0, fd: 0, fe: 0, ex: 0, cr: 0 };
    d.sessions += 1;
    d.turns += s.turns;
    d.fd += s.footnotesDelivered;
    d.fe += s.footnotesExpanded;
    d.ex += s.expanded;
    d.cr += s.credits;
    byDay.set(key, d);
  }
  const days = [...byDay.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([date, d]) => ({
    date,
    sessions: d.sessions,
    turns: d.turns,
    footnotesDelivered: d.fd,
    footnotesExpanded: d.fe,
    expanded: d.ex,
    credits: d.cr,
    ratio: d.fd === 0 || d.cr === 0 ? null : d.fe / d.fd
  }));
  const measured = days.filter((d) => d.credits > 0);
  const fd = measured.reduce((n, d) => n + d.footnotesDelivered, 0);
  const fe = measured.reduce((n, d) => n + d.footnotesExpanded, 0);
  const unmeasuredDays = days.filter((d) => d.credits === 0);
  return {
    sessions,
    days,
    decisions,
    credits,
    unparseable,
    totals: { footnotesDelivered: fd, footnotesExpanded: fe, ratio: fd === 0 ? null : fe / fd },
    unmeasured: {
      days: unmeasuredDays.length,
      footnotesDelivered: unmeasuredDays.reduce((n, d) => n + d.footnotesDelivered, 0)
    },
    hits: { boundaries: scored, shown, unused }
  };
}
function renderProbe(report) {
  const lines = [];
  lines.push("OQ4 probe \u2014 footnotes delivered vs. later expanded, by calendar date");
  lines.push(`rows: ${report.decisions} recall.decision, ${report.credits} recall.credit, ${report.unparseable} unparseable`);
  lines.push("");
  lines.push("date        sessions  turns  footnotes  expanded-footnotes  expanded-total  credits  ratio");
  for (const d of report.days) {
    lines.push(`${d.date.padEnd(11)} ${String(d.sessions).padStart(8)}  ${String(d.turns).padStart(5)}  ${String(d.footnotesDelivered).padStart(9)}  ${String(d.footnotesExpanded).padStart(18)}  ${String(d.expanded).padStart(14)}  ${String(d.credits).padStart(7)}  ${d.ratio === null ? "   -" : d.ratio.toFixed(3)}`);
  }
  lines.push("");
  const t = report.totals;
  lines.push(`measured: ${t.footnotesDelivered} footnotes delivered, ${t.footnotesExpanded} expanded in the same session${t.ratio === null ? "" : ` (${(t.ratio * 100).toFixed(1)}%)`}`);
  if (report.unmeasured.days > 0) {
    lines.push(`unmeasured: ${report.unmeasured.days} day(s) with no recall.credit row, ${report.unmeasured.footnotesDelivered} footnotes delivered \u2014 "-" is unknown, not zero`);
  }
  lines.push("");
  const h = report.hits;
  if (h.boundaries === 0) {
    lines.push("hit rate: - (no recall.credit row scores what recall showed yet)");
  } else {
    const lane = (name, s, u) => `${name} ${s - u} of ${s} used${s === 0 ? "" : ` (${((s - u) / s * 100).toFixed(1)}%)`}`;
    lines.push(`hit rate, over ${h.boundaries} boundar${h.boundaries === 1 ? "y" : "ies"} that scored what recall showed: ${[
      lane("loud", h.shown.loud, h.unused.loud),
      lane("footnotes", h.shown.footnotes, h.unused.footnotes),
      lane("pointers", h.shown.pointers, h.unused.pointers)
    ].join(", ")}`);
  }
  return lines;
}
var RATING_LANES = ["loud", "footnotes", "pointers", "asked", "opened", "beliefs"];
function lineEnoughOf(l) {
  const sum = (x) => Array.isArray(x) ? x.reduce((n, v) => n + (typeof v === "number" && Number.isFinite(v) ? v : 0), 0) : 0;
  const e = l.lineEnough;
  const yes = sum(e?.yes);
  const no = sum(e?.no);
  return { yes, no, unknown: Math.max(0, l.rated - yes - no) };
}
function parsePayload(row) {
  try {
    const p = JSON.parse(row.payload ?? "");
    return p !== null && typeof p === "object" && !Array.isArray(p) ? p : null;
  } catch {
    return null;
  }
}
function into(m, k, make) {
  let v = m.get(k);
  if (v === undefined) {
    v = make();
    m.set(k, v);
  }
  return v;
}
function laneSum(v) {
  if (v === null || typeof v !== "object")
    return 0;
  let t = 0;
  for (const x of Object.values(v))
    if (typeof x === "number" && Number.isFinite(x))
      t += x;
  return t;
}
function probeRatings(rows, opts = {}) {
  const shownIn = new Map;
  const askedIn = new Map;
  const openedIn = new Map;
  const dateOf = new Map;
  const scoreIn = new Map;
  const missedIn = new Map;
  const judgedIn = new Map;
  const truncated = new Set;
  let ratedRows = 0;
  let unparseable = 0;
  let drewOnUnrated = 0;
  let firstRated = opts.ratingsBegan ?? null;
  let before = 0;
  const boundaries = { shown: 0, rated: 0 };
  for (const row of rows) {
    if (row.name !== "recall.rated" && row.name !== "recall.decision" && row.name !== "recall.credit" && row.name !== "mcp.recall")
      continue;
    const p = parsePayload(row);
    if (p === null) {
      unparseable += 1;
      continue;
    }
    const session = typeof p["session"] === "string" ? p["session"] : null;
    if (session === null)
      continue;
    const date = typeof p["date"] === "string" ? p["date"] : null;
    if (date !== null && !dateOf.has(session))
      dateOf.set(session, date);
    if (row.name === "recall.decision") {
      const lanes = into(shownIn, session, () => new Map);
      const turn = count(p, "turn");
      for (const id of ids(p["surfaced"]))
        lanes.set(id, { lane: "loud", turn });
      const foot = p["footnotes"];
      if (Array.isArray(foot)) {
        for (const f of foot) {
          if (typeof f === "string")
            lanes.set(f, { lane: "footnotes", turn });
          else if (f !== null && typeof f === "object" && typeof f.id === "string") {
            const e = f;
            lanes.set(e.id, { lane: e.via === "link" ? "pointers" : "footnotes", turn });
          }
        }
      }
    } else if (row.name === "mcp.recall") {
      const to = p["path"] === "question" ? askedIn : p["path"] === "handle" ? openedIn : null;
      if (to === null)
        continue;
      const set = into(to, session, () => new Set);
      for (const id of ids(p["ids"]))
        set.add(id);
    } else if (row.name === "recall.credit") {
      if (p["source"] === "drewOn" || !Array.isArray(p["shownNotUsed"]))
        continue;
      const listed = ids(p["shownNotUsed"]);
      const total = count(p, "shownNotUsedTotal");
      if (total !== null && total > listed.length)
        truncated.add(session);
      const through = count(p, "judgedThrough");
      if (through !== null)
        judgedIn.set(session, Math.max(judgedIn.get(session) ?? 0, through));
      const missed = into(missedIn, session, () => new Set);
      for (const id of listed)
        missed.add(id);
    } else {
      ratedRows += 1;
      if (date !== null && (firstRated === null || date < firstRated))
        firstRated = date;
      const scores = into(scoreIn, session, () => new Map);
      const list = p["ratings"];
      if (Array.isArray(list)) {
        for (const r of list) {
          if (r === null || typeof r !== "object")
            continue;
          const e = r;
          if (typeof e.id !== "string" || typeof e.score !== "number" || !Number.isInteger(e.score) || e.score < 0 || e.score > 3)
            continue;
          const lane = RATING_LANES.includes(e.lane) ? e.lane : "opened";
          scores.set(e.id, { score: e.score, lane, drewOn: e.drewOn === true, ...typeof e.lineEnough === "boolean" ? { lineEnough: e.lineEnough } : {} });
        }
      }
      const unratedDrew = p["drewOnUnrated"];
      if (Array.isArray(unratedDrew))
        drewOnUnrated += unratedDrew.length;
      const cov = p["coverage"];
      if (cov !== null && typeof cov === "object") {
        boundaries.shown += laneSum(cov["shown"]);
        boundaries.rated += laneSum(cov["rated"]);
      }
    }
  }
  const zeroLanes = () => Object.fromEntries(RATING_LANES.map((l) => [l, { shown: 0, rated: 0, scores: [0, 0, 0, 0], drewOn: { rated: 0, high: 0 }, lineEnough: { yes: [0, 0, 0, 0], no: [0, 0, 0, 0] } }]));
  const byDay = new Map;
  const totals = zeroLanes();
  const usage = { used: [0, 0, 0, 0], ignored: [0, 0, 0, 0], agree: 0, of: 0 };
  const sessions = new Set([...shownIn.keys(), ...askedIn.keys(), ...openedIn.keys(), ...scoreIn.keys()]);
  for (const session of sessions) {
    const sessionDate = dateOf.get(session);
    if (!scoreIn.has(session) && (firstRated === null || sessionDate === undefined || sessionDate < firstRated)) {
      before += 1;
      continue;
    }
    const units = new Map(shownIn.get(session) ?? []);
    for (const id of askedIn.get(session) ?? [])
      if (!units.has(id))
        units.set(id, { lane: "asked", turn: null });
    for (const id of openedIn.get(session) ?? [])
      if (!units.has(id))
        units.set(id, { lane: "opened", turn: null });
    const scores = scoreIn.get(session) ?? new Map;
    for (const [id, s] of scores)
      if (!units.has(id))
        units.set(id, { lane: s.lane, turn: null });
    const day = into(byDay, dateOf.get(session) ?? "undated", () => ({ sessions: 0, lanes: zeroLanes() }));
    day.sessions += 1;
    const missed = truncated.has(session) ? undefined : missedIn.get(session);
    const through = judgedIn.get(session) ?? 0;
    for (const [id, u] of units) {
      const s = scores.get(id);
      for (const lanes of [day.lanes, totals]) {
        const l = lanes[u.lane];
        l.shown += 1;
        if (s === undefined)
          continue;
        l.rated += 1;
        l.scores[s.score] = (l.scores[s.score] ?? 0) + 1;
        if (s.drewOn) {
          l.drewOn.rated += 1;
          if (s.score >= 2)
            l.drewOn.high += 1;
        }
        if (s.lineEnough !== undefined) {
          const side = s.lineEnough ? l.lineEnough.yes : l.lineEnough.no;
          side[s.score] = (side[s.score] ?? 0) + 1;
        }
      }
      if (s === undefined || missed === undefined || u.turn === null || u.turn > through)
        continue;
      if (u.lane !== "loud" && u.lane !== "footnotes" && u.lane !== "pointers")
        continue;
      const ignored = missed.has(id);
      const into4 = ignored ? usage.ignored : usage.used;
      into4[s.score] = (into4[s.score] ?? 0) + 1;
      usage.of += 1;
      if (ignored && s.score <= 1 || !ignored && s.score >= 2)
        usage.agree += 1;
    }
  }
  const freeze = (lanes) => Object.fromEntries(RATING_LANES.map((l) => {
    const m = lanes[l];
    const coverage = l === "loud" || m.shown === 0 ? null : m.rated / m.shown;
    const stats = { shown: m.shown, rated: m.rated, coverage, scores: m.scores, drewOn: m.drewOn, lineEnough: m.lineEnough };
    return [l, stats];
  }));
  const days = [...byDay.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([date, d]) => ({ date, sessions: d.sessions, lanes: freeze(d.lanes) }));
  return { rows: ratedRows, unparseable, days, totals: freeze(totals), drewOnUnrated, usage, boundaries, before };
}
function renderRatings(report) {
  const lines = [];
  lines.push("Ratings \u2014 what sessions scored of what they were shown, 0\u20133 (counted as use since 2026-10-19), by calendar date and lane");
  if (report.rows === 0) {
    lines.push("ratings: - (no recall.rated row yet)");
    return lines;
  }
  const pct = (v) => v === null ? "     -" : `${(v * 100).toFixed(1).padStart(5)}%`;
  const enough = (l) => {
    const e = lineEnoughOf(l);
    return `${e.yes}/${e.no}/${e.unknown}`;
  };
  const line = (date, lane, l) => `${date.padEnd(11)} ${lane.padEnd(9)} ${String(l.shown).padStart(5)}  ${String(l.rated).padStart(5)}  ${pct(l.coverage)}  ${l.scores.map((n) => String(n).padStart(4)).join("")}  ${String(l.drewOn.rated).padStart(6)}  ${enough(l).padStart(11)}`;
  lines.push(`rows: ${report.rows} recall.rated${report.unparseable > 0 ? `, ${report.unparseable} unparseable` : ""}${report.before > 0 ? `; ${report.before} session(s) from before ratings began left out` : ""}`);
  lines.push("");
  lines.push("date        lane      shown  rated  covered    0   1   2   3  drewOn  line y/n/?");
  for (const d of report.days) {
    for (const lane of RATING_LANES) {
      const l = d.lanes[lane];
      if (l.shown > 0)
        lines.push(line(d.date, lane, l));
    }
  }
  lines.push("");
  for (const lane of RATING_LANES) {
    const l = report.totals[lane];
    if (l.shown > 0)
      lines.push(line("total", lane, l));
  }
  lines.push("");
  const drew = RATING_LANES.reduce((a, l) => ({ rated: a.rated + report.totals[l].drewOn.rated, high: a.high + report.totals[l].drewOn.high }), { rated: 0, high: 0 });
  lines.push(`drewOn: ${drew.rated} rated, ${drew.high} of them 2\u20133${drew.rated === 0 ? "" : ` (${(drew.high / drew.rated * 100).toFixed(1)}%)`}; ${report.drewOnUnrated} named and not rated`);
  const u = report.usage;
  lines.push(u.of === 0 ? "used vs rated: - (no rated showing a credit row judged)" : `used vs rated, over ${u.of} judged showings: used scored [${u.used.join(", ")}], ignored scored [${u.ignored.join(", ")}]; agree ${u.agree} (${(u.agree / u.of * 100).toFixed(1)}%: used and 2\u20133, or ignored and 0\u20131)`);
  for (const lane of RATING_LANES) {
    const l = report.totals[lane];
    const e = lineEnoughOf(l);
    if (e.yes + e.no === 0)
      continue;
    const le = l.lineEnough;
    lines.push(`line alone enough, ${lane}: yes ${e.yes} (by score 0/1/2/3 ${(le?.yes ?? []).join("/")}), no ${e.no} (${(le?.no ?? []).join("/")}), unknown ${e.unknown}`);
  }
  const b = report.boundaries;
  lines.push(`at the asks: ${b.rated} of ${b.shown} ambient showings since each session's last rating were rated${b.shown === 0 ? "" : ` (${(b.rated / b.shown * 100).toFixed(1)}%)`}`);
  return lines;
}
function mergeProbe(reports) {
  const byDay = new Map;
  let decisions = 0;
  let credits = 0;
  let unparseable = 0;
  let boundaries = 0;
  const shown = { loud: 0, footnotes: 0, pointers: 0 };
  const unused = { loud: 0, footnotes: 0, pointers: 0 };
  const sessions = [];
  for (const r of reports) {
    decisions += r.decisions;
    credits += r.credits;
    unparseable += r.unparseable;
    sessions.push(...r.sessions ?? []);
    boundaries += r.hits.boundaries;
    for (const lane of ["loud", "footnotes", "pointers"]) {
      shown[lane] += r.hits.shown[lane];
      unused[lane] += r.hits.unused[lane];
    }
    for (const d of r.days) {
      const m = byDay.get(d.date) ?? { sessions: 0, turns: 0, fd: 0, fe: 0, ex: 0, cr: 0 };
      m.sessions += d.sessions;
      m.turns += d.turns;
      m.fd += d.footnotesDelivered;
      m.fe += d.footnotesExpanded;
      m.ex += d.expanded;
      m.cr += d.credits;
      byDay.set(d.date, m);
    }
  }
  const days = [...byDay.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([date, d]) => ({
    date,
    sessions: d.sessions,
    turns: d.turns,
    footnotesDelivered: d.fd,
    footnotesExpanded: d.fe,
    expanded: d.ex,
    credits: d.cr,
    ratio: d.fd === 0 || d.cr === 0 ? null : d.fe / d.fd
  }));
  const measured = days.filter((d) => d.credits > 0);
  const fd = measured.reduce((n, d) => n + d.footnotesDelivered, 0);
  const fe = measured.reduce((n, d) => n + d.footnotesExpanded, 0);
  const unmeasuredDays = days.filter((d) => d.credits === 0);
  return {
    sessions,
    days,
    decisions,
    credits,
    unparseable,
    totals: { footnotesDelivered: fd, footnotesExpanded: fe, ratio: fd === 0 ? null : fe / fd },
    unmeasured: { days: unmeasuredDays.length, footnotesDelivered: unmeasuredDays.reduce((n, d) => n + d.footnotesDelivered, 0) },
    hits: { boundaries, shown, unused }
  };
}
function mergeRatings(reports) {
  const zeroLanes = () => Object.fromEntries(RATING_LANES.map((l) => [l, { shown: 0, rated: 0, scores: [0, 0, 0, 0], drewOn: { rated: 0, high: 0 }, lineEnough: { yes: [0, 0, 0, 0], no: [0, 0, 0, 0] } }]));
  const add = (into2, from) => {
    for (const l of RATING_LANES) {
      const f = from?.[l];
      if (f === undefined)
        continue;
      const m = into2[l];
      m.shown += f.shown;
      m.rated += f.rated;
      for (let i = 0;i < 4; i++)
        m.scores[i] = (m.scores[i] ?? 0) + (f.scores[i] ?? 0);
      m.drewOn.rated += f.drewOn.rated;
      m.drewOn.high += f.drewOn.high;
      const le = f.lineEnough;
      for (const k of ["yes", "no"]) {
        const from2 = le?.[k];
        if (!Array.isArray(from2))
          continue;
        for (let i = 0;i < 4; i++) {
          const v = from2[i];
          if (typeof v === "number" && Number.isFinite(v))
            m.lineEnough[k][i] = (m.lineEnough[k][i] ?? 0) + v;
        }
      }
    }
  };
  const freeze = (lanes) => Object.fromEntries(RATING_LANES.map((l) => {
    const m = lanes[l];
    const coverage = l === "loud" || m.shown === 0 ? null : m.rated / m.shown;
    const stats = { shown: m.shown, rated: m.rated, coverage, scores: m.scores, drewOn: m.drewOn, lineEnough: m.lineEnough };
    return [l, stats];
  }));
  const byDay = new Map;
  const totals = zeroLanes();
  const usage = { used: [0, 0, 0, 0], ignored: [0, 0, 0, 0], agree: 0, of: 0 };
  const boundaries = { shown: 0, rated: 0 };
  let rows = 0;
  let unparseable = 0;
  let drewOnUnrated = 0;
  let before = 0;
  for (const r of reports) {
    rows += r.rows;
    unparseable += r.unparseable;
    drewOnUnrated += r.drewOnUnrated;
    before += r.before;
    boundaries.shown += r.boundaries.shown;
    boundaries.rated += r.boundaries.rated;
    usage.agree += r.usage.agree;
    usage.of += r.usage.of;
    for (let i = 0;i < 4; i++) {
      usage.used[i] = (usage.used[i] ?? 0) + (r.usage.used[i] ?? 0);
      usage.ignored[i] = (usage.ignored[i] ?? 0) + (r.usage.ignored[i] ?? 0);
    }
    add(totals, r.totals);
    for (const d of r.days) {
      const m = into(byDay, d.date, () => ({ sessions: 0, lanes: zeroLanes() }));
      m.sessions += d.sessions;
      add(m.lanes, d.lanes);
    }
  }
  const days = [...byDay.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([date, d]) => ({ date, sessions: d.sessions, lanes: freeze(d.lanes) }));
  return { rows, unparseable, days, totals: freeze(totals), drewOnUnrated, usage, boundaries, before };
}
function probeByArm(rows, change) {
  const armOf = new Map;
  const decided = new Set;
  const someUnarmed = new Set;
  for (const row of rows) {
    if (row.name !== "recall.decision")
      continue;
    const p = parsePayload(row);
    const session = p !== null && typeof p["session"] === "string" ? p["session"] : null;
    if (p === null || session === null)
      continue;
    decided.add(session);
    const arms2 = p["arms"];
    const a = arms2 !== null && typeof arms2 === "object" && !Array.isArray(arms2) ? arms2[change] : undefined;
    if (typeof a !== "string") {
      someUnarmed.add(session);
      continue;
    }
    const had = armOf.get(session);
    armOf.set(session, had === undefined || had === a ? a : null);
  }
  const mixed = [...armOf.values()].filter((a) => a === null).length;
  const unarmed = [...decided].filter((s) => !armOf.has(s)).length;
  const names = [...new Set([...armOf.values()].filter((a) => a !== null))].sort((x, y) => x === "old" ? -1 : y === "old" ? 1 : x === "new" ? -1 : y === "new" ? 1 : x.localeCompare(y));
  const sessionOf = (row) => {
    const p = parsePayload(row);
    return p !== null && typeof p["session"] === "string" ? p["session"] : null;
  };
  const arms = names.map((name) => {
    const ours = new Set([...armOf].filter(([, a]) => a === name).map(([s]) => s));
    const mine = rows.filter((r) => {
      const s = sessionOf(r);
      return s !== null && ours.has(s);
    });
    const oq4 = probeOQ4(mine);
    const rated = probeRatings(mine).totals.footnotes.scores;
    return {
      arm: name,
      sessions: ours.size,
      footnotesDelivered: oq4.sessions.reduce((n, x) => n + x.footnotesDelivered, 0),
      footnotesExpanded: oq4.totals.footnotesExpanded,
      ratio: oq4.totals.ratio,
      hit: { shown: oq4.hits.shown.footnotes, used: oq4.hits.shown.footnotes - oq4.hits.unused.footnotes },
      ratings: [rated[0], rated[1], rated[2], rated[3]]
    };
  });
  const partial = [...armOf].filter(([s, a]) => a !== null && someUnarmed.has(s)).length;
  return { change, arms, unarmed, mixed, partial };
}
function renderByArm(report) {
  if (report.arms.length === 0)
    return [];
  const pct = (n, of) => of === 0 ? "     -" : `${(n / of * 100).toFixed(1)}%`.padStart(6);
  const lines = [];
  lines.push(`by arm \u2014 ${report.change} (session arms; held rows only)`);
  lines.push("arm   sessions  footnotes  expanded  expanded%  hit(used/shown)  ratings 0/1/2/3   (expanded% over measured days, as above)");
  for (const a of report.arms) {
    lines.push(`${a.arm.padEnd(5)} ${String(a.sessions).padStart(8)}  ${String(a.footnotesDelivered).padStart(9)}  ${String(a.footnotesExpanded).padStart(8)}  ${a.ratio === null ? "        -" : `${(a.ratio * 100).toFixed(1)}%`.padStart(9)}  ${`${String(a.hit.used)}/${String(a.hit.shown)} ${pct(a.hit.used, a.hit.shown)}`.padStart(15)}  ${a.ratings.join("/")}`);
  }
  if (report.unarmed > 0)
    lines.push(`${String(report.unarmed)} session(s) carry no arm for ${report.change} (before it began, or a store not opted in): left out`);
  if (report.partial > 0)
    lines.push(`${String(report.partial)} session(s) have turns on both sides of the opt-in or the end date: counted on their arm whole`);
  if (report.mixed > 0)
    lines.push(`${String(report.mixed)} session(s) named both arms: left out`);
  return lines;
}
function probeLt3p(rows, change = "lt3p-prefs") {
  const sessionArm = new Map;
  const acc = new Map;
  const ids2 = (v) => Array.isArray(v) ? v.flatMap((x) => typeof x === "string" ? [x] : x !== null && typeof x === "object" && typeof x.id === "string" ? [x.id] : []) : [];
  for (const row of rows) {
    if (row.name !== "recall.decision")
      continue;
    const p = parsePayload(row);
    if (p === null || typeof p["session"] !== "string")
      continue;
    const arms = p["arms"];
    const arm = arms !== null && typeof arms === "object" && !Array.isArray(arms) ? arms[change] : undefined;
    if (typeof arm !== "string")
      continue;
    const session = p["session"];
    sessionArm.set(session, arm);
    let a = acc.get(arm);
    if (a === undefined) {
      a = { sessions: new Set, turns: 0, footnotes: 0, full: 0, bytes: 0, trimmed: 0, picks: new Map, degraded: 0, capped: 0 };
      acc.set(arm, a);
    }
    a.sessions.add(session);
    a.turns += 1;
    a.footnotes += ids2(p["footnotes"]).length;
    const lp = p["lt3p"];
    a.full += lp !== null && typeof lp === "object" && !Array.isArray(lp) ? ids2(lp["full"]).length : 0;
    a.bytes += typeof p["bytes"] === "number" ? p["bytes"] : 0;
    const trimmed = Array.isArray(p["trimmed"]) ? p["trimmed"] : [];
    a.trimmed += trimmed.filter((x) => x !== null && typeof x === "object" && x.lane === "footnote").length;
    const l = p["lt3p"];
    if (l !== null && typeof l === "object" && !Array.isArray(l)) {
      const o = l;
      const full = new Set(ids2(o["full"]));
      for (const id of ids2(o["picks"])) {
        const key = `${session}\x00${id}`;
        a.picks.set(key, (a.picks.get(key) ?? false) || full.has(id));
      }
      a.degraded += ids2(o["degraded"]).length;
      a.capped += ids2(o["capped"]).length;
    }
  }
  const score = new Map;
  const opened = new Set;
  const quoted = new Set;
  for (const row of rows) {
    if (row.name !== "recall.rated" && row.name !== "recall.credit")
      continue;
    const p = parsePayload(row);
    if (p === null || typeof p["session"] !== "string" || !sessionArm.has(p["session"]))
      continue;
    const session = p["session"];
    if (row.name === "recall.rated") {
      for (const r of Array.isArray(p["ratings"]) ? p["ratings"] : []) {
        if (r === null || typeof r !== "object")
          continue;
        const { id, score: s } = r;
        if (typeof id === "string" && typeof s === "number" && Number.isInteger(s) && s >= 0 && s <= 3)
          score.set(`${session}\x00${id}`, s);
      }
    } else {
      for (const id of ids2(p["expandedIds"]))
        opened.add(`${session}\x00${id}`);
      const credited = ids2(p["ids"]);
      const how = Array.isArray(p["how"]) ? p["how"] : [];
      credited.forEach((id, i) => {
        if (how[i] === "quoted")
          quoted.add(`${session}\x00${id}`);
      });
    }
  }
  const order = (x, y) => x === "old" ? -1 : y === "old" ? 1 : x === "new" ? -1 : y === "new" ? 1 : x.localeCompare(y);
  return {
    arms: [...acc.keys()].sort(order).map((arm) => {
      const a = acc.get(arm);
      const pr = [0, 0, 0, 0];
      let unrated = 0;
      let pickUsed = 0;
      let pickOpened = 0;
      let pickQuoted = 0;
      for (const key of a.picks.keys()) {
        const s = score.get(key);
        if (s === undefined)
          unrated += 1;
        else
          pr[s] += 1;
        if (opened.has(key))
          pickOpened += 1;
        if (quoted.has(key))
          pickQuoted += 1;
        if (opened.has(key) || quoted.has(key))
          pickUsed += 1;
      }
      return {
        arm,
        sessions: a.sessions.size,
        turns: a.turns,
        footnotes: a.footnotes,
        full: a.full,
        bytes: a.bytes,
        footnotesTrimmed: a.trimmed,
        picks: a.picks.size,
        picksFull: [...a.picks.values()].filter(Boolean).length,
        degraded: a.degraded,
        capped: a.capped,
        pickRatings: pr,
        pickUnrated: unrated,
        pickUsed,
        pickOpened,
        pickQuoted
      };
    })
  };
}
function renderLt3p(report) {
  if (report.arms.length === 0)
    return [];
  const per = (n, d, k = 2) => d === 0 ? "-" : (n / d).toFixed(k);
  const lines = ["LT3-P preferences by arm (old = titles as today, new = in full; held rows only)"];
  lines.push("arm   sessions  turns  footnotes/turn  full/turn  bytes/turn  trimmed  picks  in full  degraded  capped  pick rated 0/1/2/3 (unrated)  opened  quoted");
  for (const a of report.arms) {
    lines.push(`${a.arm.padEnd(5)} ${String(a.sessions).padStart(8)}  ${String(a.turns).padStart(5)}  ${per(a.footnotes, a.turns).padStart(14)}  ${per(a.full, a.turns).padStart(9)}  ${per(a.bytes, a.turns, 0).padStart(10)}  ${String(a.footnotesTrimmed).padStart(7)}  ${String(a.picks).padStart(5)}  ${String(a.picksFull).padStart(7)}  ${String(a.degraded).padStart(8)}  ${String(a.capped).padStart(6)}  ${`${a.pickRatings.join("/")} (${String(a.pickUnrated)})`.padEnd(28)}  ${String(a.pickOpened).padStart(6)}  ${String(a.pickQuoted).padStart(6)}`);
  }
  return lines;
}
function lt3pConsoleLine(report) {
  if (report.arms.length === 0)
    return null;
  const side = (a) => {
    const shown = a.arm === "new" ? `${String(a.picksFull)} in full` : `${String(a.picks)} picked, shown as titles`;
    const bytes = a.turns === 0 ? "-" : (a.bytes / a.turns).toFixed(0);
    return `${a.arm} ${String(a.sessions)} sessions, ${bytes} bytes/turn, ${shown}, rated 0/1/2/3 ${a.pickRatings.join("/")} (${String(a.pickUnrated)} unrated), ${String(a.pickOpened)} opened, ${String(a.pickQuoted)} quoted (only "opened" compares across arms), ${String(a.degraded)} degraded for bytes`;
  };
  return `LT3-P preferences (experiment, session arms), last 7 days: ${report.arms.map(side).join("; ")}`;
}
function probeSince(rows, since, opts = {}) {
  const read = (row) => {
    const p = parsePayload(row);
    const said = p?.["date"];
    return {
      session: typeof p?.["session"] === "string" ? p["session"] : null,
      date: isDay(said) ? said : row.at === undefined ? null : localDate(row.at, opts.zone),
      turn: p !== null && row.name === "recall.decision" ? count(p, "turn") : null
    };
  };
  const earlier = new Set;
  const later = new Set;
  const firstTurn = new Map;
  for (const row of [...rows, ...opts.evidence ?? []]) {
    const { session, date, turn } = read(row);
    if (session === null)
      continue;
    if (date !== null)
      (date < since ? earlier : later).add(session);
    if (turn !== null)
      firstTurn.set(session, Math.min(turn, firstTurn.get(session) ?? turn));
  }
  for (const day of opts.rolled ?? []) {
    const first = day.spans["recall.decision"]?.firstDate ?? null;
    if (first !== null && first >= since)
      continue;
    for (const session of day.sessions)
      earlier.add(session);
  }
  const verdict = new Map;
  const kept = [];
  for (const row of rows) {
    const { session, date } = read(row);
    if (session === null) {
      if (date !== null && date >= since)
        kept.push(row);
      continue;
    }
    let v = verdict.get(session);
    if (v === undefined) {
      if (earlier.has(session))
        v = later.has(session) ? "ranOn" : "before";
      else
        v = !later.has(session) || (firstTurn.get(session) ?? 1) > 1 ? "startNotHeld" : "counted";
      verdict.set(session, v);
    }
    if (v === "counted")
      kept.push(row);
  }
  const n = { counted: 0, before: 0, ranOn: 0, startNotHeld: 0 };
  for (const v of verdict.values())
    n[v] += 1;
  return { rows: kept, sessions: n, rowsLeftOut: rows.length - kept.length };
}
function renderSince(since, report, rolled) {
  const s = report.sessions;
  const lines = [
    `since ${since}: every table below counts only sessions whose first turn is on or after that day`,
    `${String(s.counted)} session(s) counted; left out: ${String(s.before)} dated before it, ${String(s.ranOn)} that began before it and ran on, ${String(s.startNotHeld)} whose first turn is no longer held (${String(report.rowsLeftOut)} row(s) in all)`
  ];
  if (rolled.days > 0) {
    lines.push(`rolled-up days are not covered (a daily summary cannot be split by session): ${String(rolled.days)} left out, ${String(rolled.inRange)} of them with rows dated on or after ${since}`);
  }
  return lines;
}

// src/core/event-rollup.ts
var ROLLED_POSITIVE = {
  "recall.decision": ["moodMatched"]
};
function parse(payload) {
  if (payload === null)
    return {};
  try {
    const p = JSON.parse(payload);
    return p !== null && typeof p === "object" && !Array.isArray(p) ? p : {};
  } catch {
    return {};
  }
}
function widen(m, key, at, date) {
  const s = m.get(key);
  if (s === undefined) {
    m.set(key, { n: 1, firstAt: at, lastAt: at, firstDate: date, lastDate: date });
    return;
  }
  s.n += 1;
  if (at < s.firstAt)
    s.firstAt = at;
  if (at > s.lastAt)
    s.lastAt = at;
  if (date !== null && (s.firstDate === null || date < s.firstDate))
    s.firstDate = date;
  if (date !== null && (s.lastDate === null || date > s.lastDate))
    s.lastDate = date;
}
function summarizeDay(day, rows, lookups = [], denied = new Set) {
  const spans = new Map;
  const positive = new Map;
  const used = new Map;
  const sessions = new Set;
  for (const r of rows) {
    if (r.name === "recall.decision" && typeof r.ref === "string" && r.ref.length > 0)
      sessions.add(r.ref);
    const p = parse(r.payload);
    const date = typeof p["date"] === "string" && p["date"].length === 10 ? p["date"] : null;
    widen(spans, r.name, r.at, date);
    for (const field of ROLLED_POSITIVE[r.name] ?? []) {
      const v = p[field];
      if (typeof v === "number" && v > 0)
        widen(positive, `${r.name}#${field}`, r.at, date);
    }
    if (r.name === "recall.credit" && Array.isArray(p["ids"])) {
      const d = typeof p["day"] === "number" ? p["day"] : r.day;
      for (const id of p["ids"]) {
        if (typeof id !== "string" || denied.has(id))
          continue;
        const days = used.get(id) ?? new Set;
        days.add(d);
        used.set(id, days);
      }
    }
  }
  const probeRows = rows.map((r) => ({ name: r.name, day: r.day, payload: r.payload }));
  const hasProbe = rows.some((r) => r.name === "recall.decision" || r.name === "recall.credit");
  const hasRatings = rows.some((r) => r.name === "recall.rated");
  let probe = null;
  if (hasProbe) {
    const { sessions: _sessions, ...rest } = probeOQ4(probeRows);
    probe = rest;
  }
  const ratings = hasRatings ? probeRatings([...probeRows, ...lookups.map((r) => ({ name: r.name, day: r.day, payload: r.payload }))]) : null;
  return {
    day,
    counts: Object.fromEntries([...spans].map(([k, s]) => [k, s.n])),
    spans: Object.fromEntries(spans),
    positive: Object.fromEntries(positive),
    used: Object.fromEntries([...used].map(([id, d]) => [id, [...d].sort((a, b) => a - b)])),
    sessions: [...sessions].sort(),
    probe,
    ratings
  };
}
function rolledOf(payload, rowDay) {
  const p = parse(payload);
  const counts = p["counts"];
  if (counts === null || typeof counts !== "object")
    return null;
  const obj = (v) => v !== null && typeof v === "object" && !Array.isArray(v) ? v : {};
  return {
    day: typeof p["day"] === "number" ? p["day"] : rowDay,
    counts,
    spans: obj(p["spans"]),
    positive: obj(p["positive"]),
    used: obj(p["used"]),
    sessions: Array.isArray(p["sessions"]) ? p["sessions"].filter((x) => typeof x === "string") : [],
    probe: p["probe"] ?? null,
    ratings: p["ratings"] ?? null
  };
}

// src/core/store/reads-history.ts
function coreEvents(store, filter = {}) {
  const where = [];
  const args = [];
  if (filter.memoryId !== undefined) {
    where.push("memory_id = ?");
    args.push(filter.memoryId);
  }
  if (filter.action !== undefined) {
    where.push("action = ?");
    args.push(filter.action);
  }
  if (filter.sinceAt !== undefined) {
    where.push("at >= ?");
    args.push(filter.sinceAt);
  }
  const sql = `SELECT * FROM core_events${where.length > 0 ? ` WHERE ${where.join(" AND ")}` : ""} ORDER BY seq DESC LIMIT ?`;
  args.push(filter.limit ?? 1000);
  return store["ops"].all(sql, ...args);
}
function reflections(store, filter = {}) {
  return filter.dreamId === undefined ? store["ops"].all("SELECT * FROM reflections ORDER BY started_at DESC, rowid DESC LIMIT ?", filter.limit ?? 100) : store["ops"].all("SELECT * FROM reflections WHERE dream_id = ? ORDER BY started_at DESC, rowid DESC LIMIT ?", filter.dreamId, filter.limit ?? 100);
}
function coreReconsidering(store) {
  return store["ops"].all(`SELECT e.memory_id AS id, e.day AS day, e.reason AS reason, e.at AS at
         FROM core_events e JOIN memories m ON m.id = e.memory_id
        WHERE e.action = 'reconsidering' AND m.promoted_identity = 1 AND m.archived = 0
          AND e.seq = (SELECT MAX(seq) FROM core_events x WHERE x.memory_id = e.memory_id
                         AND x.action IN ('promoted', 'demoted', 'reconsidering', 'reaffirmed'))
        ORDER BY e.seq`);
}
function contradictionsOf(store, ids2) {
  const out = new Map;
  if (ids2.length === 0 || !store["hasTable"]("contradictions"))
    return out;
  const stmt = store["ops"].prepare(`SELECT * FROM contradictions WHERE state != 'withdrawn' AND (a = ? OR b = ?)
        ORDER BY created_at DESC, rowid DESC`);
  for (const id of new Set(ids2)) {
    const rows = stmt.all(id, id);
    if (rows.length > 0)
      out.set(id, rows);
  }
  return out;
}
function contradictions(store, filter = {}) {
  if (!store["hasTable"]("contradictions"))
    return [];
  const where = [];
  const args = [];
  if (filter.state !== undefined) {
    where.push("state = ?");
    args.push(filter.state);
  }
  if (filter.sinceAt !== undefined) {
    where.push("updated_at >= ?");
    args.push(filter.sinceAt);
  }
  args.push(filter.limit ?? 1000);
  return store["ops"].all(`SELECT * FROM contradictions${where.length > 0 ? ` WHERE ${where.join(" AND ")}` : ""}
        ORDER BY created_at DESC, rowid DESC LIMIT ?`, ...args);
}
function contradictionSettles(store, filter = {}) {
  if (!store["hasTable"]("contradiction_settles"))
    return [];
  const where = [];
  const args = [];
  if (filter.pairId !== undefined) {
    where.push("pair_id = ?");
    args.push(filter.pairId);
  }
  if (filter.sinceAt !== undefined) {
    where.push("at >= ?");
    args.push(filter.sinceAt);
  }
  args.push(filter.limit ?? 1000);
  return store["ops"].all(`SELECT * FROM contradiction_settles${where.length > 0 ? ` WHERE ${where.join(" AND ")}` : ""} ORDER BY seq LIMIT ?`, ...args);
}
function foldsCiting(store, id) {
  const rows = store["ops"].all(`SELECT id, meta FROM memories
        WHERE archived = 0 AND superseded_by IS NULL AND source = 'dreamed'
          AND meta LIKE '%"fold"%' AND meta LIKE ?
        ORDER BY COALESCE(created_at, 0), id`, `%"${id}"%`);
  const out = [];
  for (const r of rows) {
    try {
      const m = JSON.parse(r.meta ?? "{}");
      if (m["fold"] === true && Array.isArray(m["sources"]) && m["sources"].includes(id))
        out.push(r.id);
    } catch {}
  }
  return out;
}
function cardFactsCiting(store, id, all = false) {
  const from = new Set([id]);
  for (const x of from)
    for (const r of store["ops"].all("SELECT id FROM memories WHERE superseded_by = ? AND archived_reason IN ('merged', 'dream-merge')", x))
      from.add(r.id);
  return [...new Set([...from].flatMap((x) => cardFactsOf(store, x, all)))].sort();
}
function cardFactsOf(store, id, all) {
  return store["ops"].all(`SELECT id, meta FROM memories
          WHERE (archived = 0 OR ?) AND source = 'dreamed' AND body <> '' AND meta LIKE '%"card"%' AND meta LIKE ?
          ORDER BY id`, all ? 1 : 0, `%"${id}"%`).filter((r) => {
    try {
      const m = JSON.parse(r.meta ?? "{}");
      return typeof m["card"] === "object" && Array.isArray(m["sources"]) && m["sources"].includes(id);
    } catch {
      return false;
    }
  }).map((r) => r.id);
}
function contradictionBetween(store, x, y) {
  if (!store["hasTable"]("contradictions"))
    return;
  return store["ops"].get(`SELECT * FROM contradictions
        WHERE state != 'withdrawn' AND ((a = ? AND b = ?) OR (a = ? AND b = ?))
        ORDER BY created_at DESC, rowid DESC LIMIT 1`, x, y, y, x);
}
function dreams(store, filter = {}) {
  return filter.sinceAt === undefined ? store["ops"].all("SELECT * FROM dreams ORDER BY started_at DESC, id DESC LIMIT ?", filter.limit ?? 100) : store["ops"].all("SELECT * FROM dreams WHERE started_at >= ? ORDER BY started_at DESC, id DESC LIMIT ?", filter.sinceAt, filter.limit ?? 100);
}
function dreamsShown(store, filter = {}) {
  const cols = "SELECT id, day, date, state, started_at, shown FROM dreams";
  const order = "ORDER BY started_at ASC, id ASC";
  return filter.sinceDay === undefined ? store["ops"].all(`${cols} ${order}`) : store["ops"].all(`${cols} WHERE day >= ? ${order}`, filter.sinceDay);
}
function eventLog(store, filter = {}) {
  const where = [];
  const args = [];
  if (filter.name !== undefined) {
    where.push("name = ?");
    args.push(filter.name);
  }
  if (filter.ref !== undefined) {
    where.push("ref = ?");
    args.push(filter.ref);
  }
  if (filter.sinceDay !== undefined) {
    where.push("day >= ?");
    args.push(filter.sinceDay);
  }
  const sql = "SELECT * FROM events" + (where.length === 0 ? "" : ` WHERE ${where.join(" AND ")}`) + ` ORDER BY seq ${filter.order === "desc" ? "DESC" : "ASC"} LIMIT ?`;
  return store["ops"].all(sql, ...args, filter.limit ?? 500);
}
function eventCounts(store, filter = {}) {
  const where = [];
  const args = [];
  if (filter.sinceDay !== undefined) {
    where.push("day >= ?");
    args.push(filter.sinceDay);
  }
  if (filter.sinceAt !== undefined) {
    where.push("at >= ?");
    args.push(filter.sinceAt);
  }
  const rows = store["ops"].all("SELECT name, COUNT(*) AS n, MAX(at) AS newest_at, MAX(day) AS newest_day, MAX(seq) AS newest_seq" + " FROM events" + (where.length === 0 ? "" : ` WHERE ${where.join(" AND ")}`) + " GROUP BY name ORDER BY name", ...args);
  return rows.map((r) => ({
    name: r.name,
    count: r.n,
    newestAt: r.newest_at,
    newestDay: r.newest_day,
    newestSeq: r.newest_seq
  }));
}
function eventWindow(store) {
  const day = store.livedDay();
  const cutoffDay = day - store.retentionDays;
  const shortRetentionDays = Math.min(SHORT_RETENTION_DAYS, store.retentionDays);
  const shortCutoffDay = day - shortRetentionDays;
  if (SHORT_RETENTION_NAMES.length === 0) {
    return { sql: "dedup_key IS NULL AND day < ?", args: [cutoffDay], cutoffDay, shortCutoffDay, shortRetentionDays };
  }
  const marks = SHORT_RETENTION_NAMES.map(() => "?").join(", ");
  return {
    sql: `dedup_key IS NULL AND ((name IN (${marks}) AND day < ?) OR (name NOT IN (${marks}) AND day < ?))`,
    args: [...SHORT_RETENTION_NAMES, shortCutoffDay, ...SHORT_RETENTION_NAMES, cutoffDay],
    cutoffDay,
    shortCutoffDay,
    shortRetentionDays
  };
}
function rolledDays(store) {
  const out = [];
  for (const r of store["ops"].all("SELECT seq, at, day, payload FROM events WHERE name = ? ORDER BY day, seq", EVENTS_ROLLED_EVENT)) {
    const rolled = rolledOf(r.payload, r.day);
    if (rolled !== null)
      out.push({ ...rolled, seq: r.seq, at: r.at });
  }
  return { rows: out, days: new Set(out.map((r) => r.day)) };
}
function eventCountsAllTime(store) {
  const live = eventCounts(store);
  const rolled = rolledDays(store);
  if (rolled.rows.length === 0)
    return live;
  const byName = new Map(live.map((c) => [c.name, { ...c }]));
  const days = [...rolled.days];
  const dayMarks = days.map(() => "?").join(", ");
  const nameMarks = SHORT_RETENTION_NAMES.map(() => "?").join(", ");
  if (SHORT_RETENTION_NAMES.length > 0) {
    for (const r of store["ops"].all(`SELECT name, COUNT(*) AS n FROM events WHERE dedup_key IS NULL AND name IN (${nameMarks}) AND day IN (${dayMarks}) GROUP BY name`, ...SHORT_RETENTION_NAMES, ...days)) {
      const c = byName.get(r.name);
      if (c !== undefined)
        c.count -= r.n;
    }
  }
  const fromRolled = new Set([...byName.values()].filter((c) => c.count <= 0).map((c) => c.name));
  for (const day of rolled.rows) {
    for (const [name, n] of Object.entries(day.counts)) {
      if (typeof n !== "number")
        continue;
      const lastAt = day.spans[name]?.lastAt ?? day.at;
      const c = byName.get(name);
      if (c === undefined) {
        byName.set(name, { name, count: n, newestAt: lastAt, newestDay: day.day, newestSeq: day.seq });
        fromRolled.add(name);
        continue;
      }
      if (fromRolled.has(name)) {
        c.newestAt = lastAt;
        c.newestDay = day.day;
        c.newestSeq = day.seq;
      }
      c.count += n;
    }
  }
  return [...byName.values()].filter((c) => c.count > 0).sort((a, b) => a.name < b.name ? -1 : a.name > b.name ? 1 : 0);
}
function eventLogCensus(store) {
  const window = eventWindow(store);
  const cutoffDay = window.cutoffDay;
  const totals = store["ops"].get(`SELECT COUNT(*) AS total,
              COUNT(dedup_key) AS latched,
              MIN(day) AS oldest_day,
              MIN(at) AS oldest_at,
              MAX(day) AS newest_day
         FROM events`);
  const latchedPast = store["ops"].get("SELECT COUNT(dedup_key) AS latched FROM events WHERE day < ?", cutoffDay);
  const eligible = store["ops"].get(`SELECT COUNT(*) AS n FROM events WHERE ${window.sql}`, ...window.args);
  const past = { eligible: eligible?.n ?? 0, latched: latchedPast?.latched ?? 0 };
  return {
    rows: totals?.total ?? 0,
    latched: totals?.latched ?? 0,
    oldestDay: totals?.oldest_day ?? null,
    oldestAt: totals?.oldest_at ?? null,
    newestDay: totals?.newest_day ?? null,
    cutoffDay,
    retentionDays: store.retentionDays,
    eligible: past.eligible,
    latchedPastCutoff: past.latched,
    shortCutoffDay: window.shortCutoffDay,
    shortRetentionDays: window.shortRetentionDays
  };
}
function livedDayStartAt(store, day) {
  return store["ops"].get("SELECT MIN(at) AS at FROM events WHERE day >= ?", day)?.at ?? null;
}
function tableGrowth(store, table, sinceAt) {
  const r = store["ops"].get(`SELECT COUNT(*) AS rows, SUM(CASE WHEN COALESCE(created_at, 0) >= ? THEN 1 ELSE 0 END) AS recent FROM ${table}`, sinceAt);
  return { rows: r?.rows ?? 0, recent: r?.recent ?? 0 };
}
function growthCounts(store, sinceAt) {
  const hasCues = store["ops"].get("SELECT COUNT(*) AS n FROM sqlite_master WHERE type = 'table' AND name = 'cue_edges'")?.n === 1;
  return { edges: tableGrowth(store, "edges", sinceAt), cues: hasCues ? tableGrowth(store, "cue_edges", sinceAt) : null };
}
function edgeGrowth(store, sinceAt) {
  return tableGrowth(store, "edges", sinceAt);
}
function eventLogBytes(store) {
  const ops = store["ops"];
  try {
    const b = ops.get("SELECT SUM(pgsize) AS b FROM dbstat WHERE name IN ('events', 'events_dedup', 'events_name', 'events_day')");
    return { bytes: b?.b ?? 0, exact: true };
  } catch {
    const b = ops.get("SELECT SUM(LENGTH(name) + COALESCE(LENGTH(ref), 0) + COALESCE(LENGTH(dedup_key), 0) + COALESCE(LENGTH(payload), 0) + 40) AS b FROM events");
    return { bytes: b?.b ?? 0, exact: false };
  }
}
function gateRecords(store, sessionId, kind) {
  return kind === undefined ? store["ops"].all("SELECT * FROM gate_session WHERE session_id = ? ORDER BY kind, ref", sessionId) : store["ops"].all("SELECT * FROM gate_session WHERE session_id = ? AND kind = ? ORDER BY ref", sessionId, kind);
}
function rankingAll(store) {
  const out = new Map;
  for (const row of store["cache"].all("SELECT * FROM ranking")) {
    out.set(row.memory_id, {
      id: row.memory_id,
      strength: row.strength,
      band: row.band,
      day: row.day
    });
  }
  return out;
}

export { PROBE_ROW_CEILING, probeOQ4, renderProbe, probeRatings, renderRatings, mergeProbe, mergeRatings, probeByArm, renderByArm, probeLt3p, renderLt3p, lt3pConsoleLine, probeSince, renderSince, summarizeDay, coreEvents, reflections, coreReconsidering, contradictionsOf, contradictions, contradictionSettles, foldsCiting, cardFactsCiting, contradictionBetween, dreams, dreamsShown, eventLog, eventCounts, eventWindow, rolledDays, eventCountsAllTime, eventLogCensus, livedDayStartAt, growthCounts, edgeGrowth, eventLogBytes, gateRecords, rankingAll };
