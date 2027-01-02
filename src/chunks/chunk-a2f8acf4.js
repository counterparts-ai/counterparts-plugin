// @bun
import {
  readCodexTranscript
} from "./chunk-55d6ceaf.js";
import {
  noticingConsoleLine,
  noticingTotals
} from "./chunk-5132198e.js";
import {
  anyRed,
  doctorFindings,
  gradeWord,
  readCheckout,
  readCounterpartOpen,
  reportJson,
  reportLines,
  storeFirstDay,
  summaryLine,
  tally,
  worstFirst
} from "./chunk-411b4fc9.js";
import {
  LOG_DAYS,
  SPAWN_REFUSAL_PREFIX,
  SPAWN_START_COUNT_KEY,
  SPAWN_START_DATE_KEY,
  logDates,
  readLog
} from "./chunk-b39c8301.js";
import {
  catchUpOf
} from "./chunk-380983a1.js";
import {
  FIRED_DAYS,
  STATE_MEANING,
  STATE_ORDER,
  daysBefore,
  firedReport,
  rowDate
} from "./chunk-975a8e5f.js";
import {
  CODEX_EVENTS,
  STORE_PREVIOUS_PARKED_KEY,
  STORE_STARTED_KEY,
  codexHome,
  codexMcpEntry,
  codexMemoriesOn,
  hasCodexAgents,
  hookStates,
  ourPositions,
  readDesktop,
  trustOf
} from "./chunk-77fe8dd5.js";
import {
  EXIT,
  customConfigPath,
  describeDirRefusal,
  hostConfigFor,
  openRefusalLine,
  openStoreAt,
  resolveDir
} from "./chunk-dde3ff31.js";
import {
  BIN,
  fold,
  mcpCommand,
  readHost,
  ui
} from "./chunk-d7d09cb0.js";
import {
  mechanismEvidence,
  payloadOf
} from "./chunk-24e47d68.js";
import {
  npmMarkerReading,
  npmWiringForGate
} from "./chunk-86544422.js";
import {
  installRoute,
  npmInstallVersion
} from "./chunk-55392637.js";
import {
  readSnapshotsDir,
  resolveSnapshotsDir,
  withBudgetDefault,
  zoneBeside
} from "./chunk-a28ac745.js";
import {
  ARMS
} from "./chunk-e7d45d1d.js";
import {
  BOUNDARY_EVENT,
  MCP_RECALL_EVENT,
  RECALL_CREDIT_EVENT,
  RECALL_DECISION_EVENT,
  RECALL_RATED_EVENT
} from "./chunk-8fc1e08a.js";
import {
  defaultConfigPath
} from "./chunk-8578025b.js";
import {
  hostOf,
  hostSessionEvidence,
  listSessions,
  notPointableWhy
} from "./chunk-ade0ea37.js";
import {
  dreamingSetting
} from "./chunk-ba607c3a.js";
import {
  DESKTOP_HOST,
  LOCAL_APP_HOST,
  runtimeLabel,
  whichOnPath
} from "./chunk-92f1ae95.js";
import {
  negationDiffers
} from "./chunk-ef0f0ec8.js";
import {
  TUNABLES
} from "./chunk-fd26aaee.js";
import {
  isJournal
} from "./chunk-216c3066.js";
import {
  COVERAGE_TUNABLES,
  SpanBuffer,
  lapsesSince,
  ledger
} from "./chunk-1dce11a4.js";
import {
  derivedFrom,
  isTold,
  starterNotes
} from "./chunk-3400e54b.js";
import {
  Store,
  storeExists
} from "./chunk-797d98c2.js";
import {
  PROBE_ROW_CEILING,
  lt3pConsoleLine,
  mergeProbe,
  mergeRatings,
  probeByArm,
  probeLt3p,
  probeOQ4,
  probeRatings,
  probeSince,
  renderByArm,
  renderLt3p,
  renderProbe,
  renderRatings,
  renderSince
} from "./chunk-2bd8e16b.js";
import {
  tokenize
} from "./chunk-f6b7d8de.js";
import {
  LAYOUT,
  REQUIRE_EXPLICIT_DIR_ENV,
  StoreError,
  __require,
  addDays,
  band,
  earlierHandoffOf,
  explicitDirSetting,
  isDay,
  isStoreError,
  journalModeOf,
  localDate,
  localStamp,
  localTime,
  paths,
  readableDate,
  resolveZone,
  startOfLocalDay,
  todayIn
} from "./chunk-04a2ee62.js";

// src/adapters/cli/commands-readings.ts
import { existsSync, statSync } from "fs";
import { homedir as homedir2 } from "os";
import { delimiter, join as join2 } from "path";

// src/adapters/cli/mechanisms.ts
var LIGHT = {
  working: "\u25CF",
  idle: "\u25D0",
  notBuilt: "\u25CB"
};
function part(v, ...keys) {
  let n = 0;
  for (const p of v.parts)
    if (keys.includes(p.key))
      n += p.count;
  return n;
}
function plural(n, one, many = `${one}s`) {
  return `${String(n)} ${n === 1 ? one : many}`;
}
function calendarWindow(store, today) {
  let livedDay = 0;
  try {
    livedDay = store.livedDay();
  } catch {
    livedDay = 0;
  }
  const from = daysBefore(today, FIRED_DAYS - 1);
  const zone = store.zone();
  return {
    sinceDay: Math.max(0, livedDay - FIRED_DAYS),
    censusSinceDay: Math.max(0, livedDay - (FIRED_DAYS - 1)),
    today: livedDay,
    contains: (row) => {
      const date = rowDate(row, payloadOf(row), zone);
      return date >= from && date <= today;
    }
  };
}
function consoleVerdicts(store, today) {
  return mechanismEvidence(store, calendarWindow(store, today)).verdicts;
}
var MEMORY_MECHANISMS = [
  {
    name: "Salience",
    group: "Encoding",
    id: "salience",
    evidence: ["deposit", "chunk-gate"],
    read: (v) => {
      const n = part(v, "deposit", "chunk");
      return v.fired ? { light: LIGHT.working, says: `${plural(n, "memory", "memories")} written and scored` } : { light: LIGHT.idle, says: "built, not firing yet: no memories written this week" };
    }
  },
  {
    name: "Emotion",
    group: "Encoding",
    id: "emotional",
    evidence: ["feelings", "emotion-weight", "mood-match"],
    read: (v, rows) => {
      const weighted = rows("emotion-weight")?.total ?? 0;
      const withFeelings = rows("feelings")?.total ?? 0;
      const felt = part(v, "felt");
      const feltRecalled = part(v, "feltRecalled");
      const newWeighted = part(v, "weighted");
      const matched = part(v, "moodMatched");
      const held = `${plural(weighted, "memory", "memories")} held higher and fading slower (${String(withFeelings)} with recorded feelings)`;
      if (v.fired) {
        const parts = [];
        if (felt > 0)
          parts.push(`${plural(felt, "memory", "memories")} saved with a feeling`);
        else if (newWeighted > 0)
          parts.push(`${plural(newWeighted, "new memory", "new memories")} carrying feeling`);
        if (feltRecalled > 0)
          parts.push(`${plural(feltRecalled, "turn", "turns")} brought one carrying a feeling to mind`);
        if (matched > 0)
          parts.push(`${plural(matched, "memory", "memories")} a matching mood brought closer`);
        return { light: LIGHT.working, says: `${parts.join("; ")}; ${held}` };
      }
      return {
        light: LIGHT.idle,
        says: weighted > 0 ? `built, not firing yet this week: ${held}` : "built, not firing yet: no memory carries a feeling"
      };
    }
  },
  {
    name: "Forgetting",
    group: "Storage",
    id: "decay",
    evidence: ["decay", "prune", "fade", "sleep-cycle"],
    read: (v) => {
      if (!v.fired)
        return { light: LIGHT.idle, says: "built, not firing yet: nothing faded this week" };
      const letGo = part(v, "pruned");
      const dropped = part(v, "faded");
      const cards = part(v, "cards");
      const below = part(v, "belowReach");
      const parts = [];
      if (below > 0)
        parts.push(`${plural(below, "memory", "memories")} below reach now`);
      if (letGo > 0)
        parts.push(`${plural(letGo, "memory", "memories")} exited (archived at the floor)`);
      if (dropped > 0)
        parts.push(`${plural(dropped, "memory", "memories")} faded a band`);
      if (cards > 0)
        parts.push("unused names faded");
      if (letGo === 0)
        parts.push("nothing at the floor yet");
      return { light: LIGHT.working, says: parts.join("; ") };
    }
  },
  {
    name: "Interference",
    group: "Storage",
    id: "interference",
    evidence: ["dream-changes", "contradictions"],
    read: (v) => {
      const merged = part(v, "dreamMerged");
      const folded = part(v, "folded");
      const flagged = part(v, "flagged");
      const proposed = part(v, "proposed");
      const faded = part(v, "faded");
      const said = [
        ...merged > 0 ? [`${plural(merged, "near-copy", "near-copies")} merged in a dream`] : [],
        ...folded > 0 ? [`${plural(folded, "fold")} in a dream`] : [],
        ...flagged > 0 ? [`${plural(flagged, "pair")} that disagree flagged`] : [],
        ...proposed > 0 ? [`${plural(proposed, "memory", "memories")} read as the newer state of an older one`] : [],
        ...faded > 0 ? [`${plural(faded, "earlier memory", "earlier memories")} faded under a newer one`] : []
      ];
      return v.fired && said.length > 0 ? { light: LIGHT.working, says: `partly built: ${said.join("; ")}` } : { light: LIGHT.idle, says: "partly built, not firing this week: similar memories meet in a dream and when a new one reads as the newer state of an older one; they do not compete at recall yet" };
    }
  },
  {
    name: "Retrieval",
    group: "Retrieval",
    id: "retrieval",
    evidence: ["recall-decision", "credit"],
    read: (v) => {
      if (!v.fired)
        return { light: LIGHT.idle, says: "built, not firing yet: nothing came to mind this week" };
      const turns = part(v, "turns");
      const lookups = part(v, "lookups");
      const credited = part(v, "credited");
      const parts = [];
      if (turns > 0)
        parts.push(`${plural(turns, "turn")} brought memories to mind`);
      if (lookups > 0)
        parts.push(plural(lookups, "deliberate look-up"));
      parts.push(credited > 0 ? `${plural(credited, "memory", "memories")} used and strengthened` : "nothing used yet, so nothing strengthened");
      return { light: LIGHT.working, says: parts.join("; ") };
    }
  },
  {
    name: "Association",
    group: "Retrieval",
    id: "association",
    evidence: ["association-saved", "association"],
    read: (v, rows) => {
      const saved = part(v, "links", "replayed");
      const reached = part(v, "reached");
      const held = rows("association")?.total ?? 0;
      if (v.fired) {
        return {
          light: LIGHT.working,
          says: `${plural(reached, "memory", "memories")} links brought to mind this week; ${plural(saved, "link")} laid; ${plural(held, "link")} held`
        };
      }
      if (v.starved !== undefined) {
        return { light: LIGHT.idle, says: `${plural(saved, "link")} laid this week, but none brought a memory to mind (${plural(held, "link")} held)` };
      }
      if (v.young !== undefined) {
        return { light: LIGHT.working, says: `${plural(saved, "link")} laid this week; too early for one to bring a memory to mind (${plural(held, "link")} held)` };
      }
      return {
        light: LIGHT.idle,
        says: held > 0 ? `built, not firing yet: no new links this week (${plural(held, "link")} held)` : "built, not firing yet: no links formed"
      };
    }
  },
  {
    name: "Prospective",
    group: "Retrieval",
    id: "prospective",
    evidence: ["prospective-dated", "prospective-fired", "prospective-plain"],
    read: (v, rows) => {
      const dated = v.held ?? rows("prospective-dated")?.total ?? 0;
      const quiet = part(v, "quiet");
      const plain = part(v, "plain");
      const held = `${plural(dated, "dated memory", "dated memories")} held`;
      const missed = rows("prospective-plain")?.occasionMissed ?? 0;
      const unsaid = missed > 0 ? `; ${plural(missed, "plain reminder")} due where a session could say it, and not said` : "";
      if (v.fired) {
        const parts = [];
        if (plain > 0)
          parts.push(`${String(plain)} said plainly`);
        if (quiet > 0)
          parts.push(`${String(quiet)} as quiet footnotes`);
        return {
          light: LIGHT.working,
          says: `${plural(quiet + plain, "reminder")} came back (${parts.join(", ")}); ${held}${unsaid}`
        };
      }
      if (missed > 0)
        return { light: LIGHT.idle, says: `built, but not firing: ${held}${unsaid}` };
      return dated > 0 ? { light: LIGHT.idle, says: `built, nothing due this week: ${held}` } : { light: LIGHT.idle, says: "built, nothing dated yet: a note with a date comes back around that day" };
    }
  },
  {
    name: "Consolidation",
    group: "Transformation",
    id: "consolidation",
    evidence: ["sleep-cycle", "promotion", "dedup", "returns", "dream-replays", "core-demote", "upgrade-census"],
    read: (v) => {
      if (v.fired) {
        const parts = [];
        const returns = part(v, "returns");
        const promoted = part(v, "promoted");
        const merged = part(v, "merged") + part(v, "dreamMerged");
        const folded = part(v, "folded");
        const rose = part(v, "rose");
        if (returns > 0)
          parts.push(`${plural(returns, "return")} made memories fade more slowly`);
        if (promoted > 0)
          parts.push(`${plural(promoted, "memory", "memories")} became core`);
        if (merged > 0)
          parts.push(`${plural(merged, "near-copy", "near-copies")} merged`);
        if (folded > 0)
          parts.push(`${plural(folded, "fold")} in a dream`);
        if (rose > 0)
          parts.push(`${plural(rose, "memory", "memories")} settled a band higher`);
        return { light: LIGHT.working, says: parts.join("; ") };
      }
      const s = v.schedule;
      if (s !== null && s.onTime && s.lastRanDay !== null) {
        const next = s.nextInDays <= 0 ? "at the next session's end" : `in ${plural(s.nextInDays, "day of use", "days of use")}`;
        return { light: LIGHT.idle, says: `built, ran on schedule with nothing to change; next run ${next}` };
      }
      return { light: LIGHT.idle, says: "built, not firing yet: nothing consolidated this week" };
    }
  },
  {
    name: "Dreaming",
    group: "Transformation",
    id: "dreaming",
    evidence: ["dream", "dream-changes", "dream-ask"],
    read: (v) => {
      const dreams = part(v, "dreams");
      const changes = part(v, "changes");
      const suggestions = part(v, "suggestions");
      const made = [...changes > 0 ? [plural(changes, "change")] : [], ...suggestions > 0 ? [plural(suggestions, "core suggestion")] : []];
      const reflections = part(v, "reflections");
      if (v.fired) {
        return {
          light: LIGHT.working,
          says: `${plural(dreams, "dream")} this week${made.length > 0 ? ` (${made.join(", ")})` : ""}${reflections > 0 ? `; ${plural(reflections, "reflection")} afterwards` : ""}`
        };
      }
      return {
        light: LIGHT.idle,
        says: v.lastFiredDay === null ? "built, not firing yet: no dream yet (a session asks, once a day, and you say yes or not today)" : `built, not firing this week: the last dream was on day ${String(v.lastFiredDay)} of use`
      };
    }
  },
  {
    name: "Reconsolidation",
    group: "Transformation",
    id: "reconsolidation",
    evidence: ["revision", "accommodation", "contradictions"],
    read: (v) => {
      const pressed = part(v, "pressure");
      const settled = part(v, "settled");
      const said = [
        ...pressed > 0 ? [`${plural(pressed, "correction")} weighed against old memories`] : [],
        ...settled > 0 ? [`${plural(settled, "contradiction")} settled`] : []
      ];
      return v.fired && said.length > 0 ? { light: LIGHT.working, says: said.join("; ") } : { light: LIGHT.idle, says: "built, not firing yet: nothing corrected or settled this week" };
    }
  },
  {
    name: "Schemas",
    group: "Transformation",
    id: "schema",
    evidence: ["entity-birth", "belief-birth", "belief-support"],
    read: (v) => {
      const born = part(v, "born");
      const adopted = part(v, "adopted");
      const support = part(v, "support");
      const contrary = part(v, "contrary");
      const held = v.held === null ? "" : `; ${plural(v.held, "belief")} held`;
      if (v.fired) {
        const parts = [];
        if (born > 0)
          parts.push(`${plural(born, "belief")} formed`);
        if (adopted > 0)
          parts.push(`${plural(adopted, "belief")} adopted from a dream`);
        parts.push(`${plural(support, "memory", "memories")} filed as support (${String(contrary)} against)`);
        return { light: LIGHT.working, says: `${parts.join(", ")}${held}` };
      }
      return {
        light: LIGHT.idle,
        says: (v.held ?? 0) > 0 ? `built, not firing this week: no belief formed and no memory filed for or against one${held}` : "built, not firing yet: no beliefs yet (the night's reflection forms one when lived memories back it)"
      };
    }
  },
  {
    name: "Gist",
    group: "Transformation",
    id: "episodic-semantic",
    evidence: ["gist"],
    read: (v) => v.fired ? { light: LIGHT.working, says: `${plural(part(v, "gist"), "pattern")} dreamed into a memory of its own` } : { light: LIGHT.idle, says: "partly built, not firing this week: only a dream writes a gist so far" }
  }
];
function readMechanism(m, verdicts, rows) {
  const v = verdicts.find((x) => x.id === m.id);
  if (v === undefined)
    return { light: LIGHT.notBuilt, says: "not built yet" };
  return m.read(v, rows);
}
var TROUBLE = {
  "worker-trouble": "the background worker failed or was refused",
  "snapshot-trouble": "a copy of the store could not be made"
};
function mechanismIds() {
  return new Set(MEMORY_MECHANISMS.flatMap((m) => m.evidence));
}
function plumbingLine(report) {
  const mine = mechanismIds();
  const plumbing = report.rows.filter((r) => !mine.has(r.id));
  const running = plumbing.filter((r) => r.state === "firing" && TROUBLE[r.id] === undefined).length;
  const failing = [];
  for (const r of plumbing) {
    const words = TROUBLE[r.id];
    if (words !== undefined && r.firedInWindow > 0)
      failing.push(words);
  }
  const head = `Plumbing: ${plural(running, "part")} running`;
  return failing.length === 0 ? `${head}, none failing.` : `${head}; failing this week: ${failing.join("; ")}.`;
}
function mechanismsLines(report, verdicts, settled, noticing, experiments = []) {
  const byId = new Map(report.rows.map((r) => [r.id, r]));
  const rows = (id) => byId.get(id);
  const width = Math.max(...MEMORY_MECHANISMS.map((m) => m.name.length)) + 2;
  const lines = [`Memory mechanisms \u2014 last 7 days (${report.from} to ${report.today}, UTC)`, ""];
  if (report.young) {
    lines.push("This memory is new, so most of these have had nothing to do yet.", "");
  }
  for (const m of MEMORY_MECHANISMS) {
    const { light, says } = readMechanism(m, verdicts, rows);
    lines.push(`${light} ${m.name.padEnd(width)}${says}`);
  }
  lines.push("", `${LIGHT.working} working this week  ${LIGHT.idle} built, not firing  ${LIGHT.notBuilt} not built yet`, plumbingLine(report), ...settled === undefined ? [] : settledLines(settled), ...noticing === undefined ? [] : [noticing], ...experiments, "Every detail: counterparts mechanisms --all");
  return lines;
}
var PRE_STAMP = "pre-stamp";
var SETTLED_EXAMPLES = 5;
function jsonObject(text) {
  if (text === null || text === undefined)
    return {};
  try {
    const v = JSON.parse(text);
    return v !== null && typeof v === "object" && !Array.isArray(v) ? v : {};
  } catch {
    return {};
  }
}
function idList(v) {
  if (!Array.isArray(v))
    return [];
  const out = [];
  for (const x of v) {
    if (typeof x === "string" && x.length > 0)
      out.push(x);
    else if (x !== null && typeof x === "object" && typeof x["id"] === "string")
      out.push(x["id"]);
  }
  return out;
}
function tokenCounts(text) {
  const m = new Map;
  for (const t of tokenize(text))
    m.set(t, (m.get(t) ?? 0) + 1);
  return m;
}
function countsCosine(a, b) {
  let dot = 0;
  let na = 0;
  let nb = 0;
  for (const [t, n] of a) {
    na += n * n;
    dot += n * (b.get(t) ?? 0);
  }
  for (const n of b.values())
    nb += n * n;
  return na === 0 || nb === 0 ? 0 : dot / Math.sqrt(na * nb);
}
function pushTo(m, k, v) {
  const xs = m.get(k);
  if (xs === undefined)
    m.set(k, [v]);
  else
    xs.push(v);
}
function settledReading(store, today, window = FIRED_DAYS) {
  const all = window === "all";
  const from = all ? null : daysBefore(today, window - 1);
  const zone = store.zone();
  const startAt = from === null ? Number.NEGATIVE_INFINITY : startOfLocalDay(from, zone);
  const endAt = all ? Number.POSITIVE_INFINITY : startOfLocalDay(addDays(today, 1), zone);
  let livedNow = 0;
  try {
    livedNow = store.livedDay();
  } catch {
    livedNow = 0;
  }
  const sinceDay = all ? 0 : Math.max(0, livedNow - (window + 1));
  const inWindow = (at) => typeof at === "number" && at >= startAt && at < endAt;
  const standing = new Map;
  for (const s of store.contradictionSettles({ limit: Number.MAX_SAFE_INTEGER })) {
    if (s.action === "settle" && s.undone === 0)
      standing.set(s.pair_id, s.at);
  }
  const settledRows = store.contradictions({ state: "settled", limit: Number.MAX_SAFE_INTEGER }).filter((c) => (c.how === "changed" || c.how === "corrected") && c.holds !== null && c.over !== null && c.settled_day !== null && standing.has(c.id));
  const heldOver = new Map;
  for (const c of settledRows)
    pushTo(heldOver, `${c.holds ?? ""}>${c.over ?? ""}`, standing.get(c.id) ?? 0);
  const pairs = [];
  let flippedBack = 0;
  for (const c of settledRows) {
    const at = standing.get(c.id) ?? 0;
    if (!all && at >= startAt)
      continue;
    const flips = (heldOver.get(`${c.over ?? ""}>${c.holds ?? ""}`) ?? []).filter((t) => t > at);
    const endsAt = flips.length === 0 ? Number.POSITIVE_INFINITY : Math.min(...flips);
    if (endsAt < startAt) {
      flippedBack += 1;
      continue;
    }
    pairs.push({ id: c.id, how: c.how, holds: c.holds ?? "", over: c.over ?? "", settledDay: c.settled_day ?? 0, endsAt });
  }
  const byLoser = new Map;
  const byMember = new Map;
  for (const p of pairs) {
    pushTo(byLoser, p.over, p);
    pushTo(byMember, p.holds, p);
    pushTo(byMember, p.over, p);
  }
  let log = [];
  try {
    log = store.buildLog().flatMap((l) => l.since === null ? [] : [{ build: l.build, since: l.since }]);
  } catch {
    log = [];
  }
  const buildOnDay = (day) => {
    let b = PRE_STAMP;
    for (const l of log)
      if (l.since <= day)
        b = l.build;
    return b;
  };
  const buildOf = (said) => typeof said === "string" && said.length > 0 ? said : PRE_STAMP;
  const hits = { repeat: new Map, reraise: new Map, winner: new Map, shown: new Map };
  const exposure = new Map;
  const via = {
    drewOn: new Set,
    quoted: new Set,
    rated: new Set,
    cited: new Set,
    loser: new Set,
    restated: new Set,
    opened: new Set
  };
  const hit = (kind, p, at, build, by, how, alone = false) => {
    if (at >= p.endsAt)
      return;
    pushTo(hits[kind], p.id, { build, by, alone });
    if (how !== undefined)
      via[how].add(p.id);
  };
  const loserHit = (kind, id, day, at, build, by, how, withIds) => {
    for (const p of byLoser.get(id) ?? [])
      if (day > p.settledDay)
        hit(kind, p, at, build, by, how, withIds !== undefined && !withIds.has(p.holds));
  };
  const events = (name) => {
    try {
      return store.eventLog({ name, sinceDay, limit: Number.MAX_SAFE_INTEGER }).filter((e) => inWindow(e.at));
    } catch {
      return [];
    }
  };
  if (pairs.length > 0) {
    for (const e of events("recall.credit")) {
      const p = jsonObject(e.payload);
      const build = buildOf(p["build"]);
      const by = `ev:${String(e.seq)}`;
      const how = Array.isArray(p["how"]) ? p["how"] : [];
      const drewOnRow = p["source"] === "drewOn";
      const ids = idList(p["ids"]);
      const refused = drewOnRow ? idList(p["refusedIds"]) : [];
      const named = new Set([...ids, ...refused]);
      ids.forEach((id, i) => {
        const h = drewOnRow ? "drewOn" : how[i];
        if (h === "drewOn")
          loserHit("repeat", id, e.day, e.at, build, by, "drewOn", named);
        else if (h === "quoted")
          loserHit("repeat", id, e.day, e.at, build, by, "quoted", named);
        else
          loserHit("shown", id, e.day, e.at, build, by, "opened");
      });
      for (const id of refused)
        loserHit("repeat", id, e.day, e.at, build, by, "drewOn", named);
    }
    for (const e of events("recall.rated")) {
      const p = jsonObject(e.payload);
      const build = buildOf(p["build"]);
      const ratings = (Array.isArray(p["ratings"]) ? p["ratings"] : []).filter((r) => r !== null && typeof r === "object" && typeof r["id"] === "string");
      const named = new Set(ratings.map((o) => o["id"]));
      for (const o of ratings) {
        const id = o["id"];
        if (o["score"] === 3 || o["drewOn"] === true)
          loserHit("repeat", id, e.day, e.at, build, `ev:${String(e.seq)}`, "rated", named);
        else
          loserHit("shown", id, e.day, e.at, build, `ev:${String(e.seq)}`);
      }
    }
    for (const e of events("recall.decision")) {
      const p = jsonObject(e.payload);
      const build = buildOf(p["build"]);
      const x = exposure.get(build) ?? { turns: 0, days: new Set };
      x.turns += 1;
      x.days.add(e.day);
      exposure.set(build, x);
      const lt3p = p["lt3p"];
      const full = lt3p !== null && typeof lt3p === "object" && !Array.isArray(lt3p) ? idList(lt3p["full"]) : [];
      for (const id of [...idList(p["surfaced"]), ...full, ...idList(p["footnotes"])])
        loserHit("shown", id, e.day, e.at, build, `ev:${String(e.seq)}`);
    }
    for (const n of store.contradictions({ limit: Number.MAX_SAFE_INTEGER })) {
      if (n.state === "withdrawn" || !inWindow(n.created_at))
        continue;
      const seen = new Set;
      for (const m of [n.a, n.b]) {
        for (const p of byMember.get(m) ?? []) {
          if (p.id === n.id || seen.has(p.id) || n.flagged_day <= p.settledDay)
            continue;
          const loser = n.a === p.over || n.b === p.over;
          if (!loser && n.over === p.holds)
            continue;
          seen.add(p.id);
          if (loser)
            hit("reraise", p, n.created_at, buildOnDay(n.flagged_day), n.id, "loser");
          else
            hit("winner", p, n.created_at, buildOnDay(n.flagged_day), n.id);
        }
      }
    }
    const text = new Map;
    const textOf = (id) => {
      if (!text.has(id)) {
        const row = store.row(id);
        text.set(id, row === undefined || row.body.length === 0 ? null : { body: row.body, counts: tokenCounts(row.body) });
      }
      return text.get(id) ?? null;
    };
    const losers = [];
    for (const id of byLoser.keys()) {
      const t = textOf(id);
      if (t !== null)
        losers.push({ id, ...t });
    }
    let born = [];
    try {
      born = store.list({ bornFromDay: sinceDay });
    } catch {
      born = [];
    }
    for (const id of born) {
      const row = store.row(id);
      if (row === undefined || !inWindow(row.created_at) || row.type === "episode" || row.source === "episode")
        continue;
      const at = row.created_at ?? 0;
      const build = buildOf(jsonObject(row.meta)["build"]);
      const made = derivedFrom(row);
      const madeFrom = new Set(made.map((d) => d.id));
      if (row.source === "authored") {
        for (const d of made)
          if (d.how === "cites" || d.how === "grounded-in")
            loserHit("repeat", d.id, row.birth_day, at, build, id, "cited", madeFrom);
      }
      if (row.body.length === 0)
        continue;
      const counts = tokenCounts(row.body);
      for (const l of losers) {
        if (l.id === id || madeFrom.has(l.id))
          continue;
        const toLoser = countsCosine(counts, l.counts);
        if (toLoser < TUNABLES.BELIEF_SAME_CLAIM || negationDiffers(row.body, l.body))
          continue;
        for (const p of byLoser.get(l.id) ?? []) {
          if (row.birth_day <= p.settledDay || p.holds === id || madeFrom.has(p.holds))
            continue;
          const winner = textOf(p.holds);
          if (winner !== null && countsCosine(counts, winner.counts) >= toLoser)
            continue;
          hit("reraise", p, at, build, id, "restated");
        }
      }
    }
  }
  const kindOf = new Map(pairs.map((p) => [p.id, p.how]));
  const repeated = new Set(hits.repeat.keys());
  const shownOnly = new Set([...hits.shown.keys()].filter((id) => !repeated.has(id)));
  const aloneChanged = new Set([...hits.repeat].filter(([id, xs]) => kindOf.get(id) === "changed" && xs.some((x) => x.alone)).map(([id]) => id));
  const countOf = (ids, how) => [...ids].filter((id) => kindOf.get(id) === how).length;
  const kinds = (sets, withPairs) => {
    const one = (how) => ({
      ...withPairs ? { pairs: pairs.filter((p) => p.how === how).length } : {},
      repeats: countOf(sets.repeats, how),
      reraised: countOf(sets.reraised, how),
      viaWinner: countOf(sets.winner, how),
      shownOnly: countOf(sets.shown, how),
      ...withPairs && how === "changed" ? { alone: aloneChanged.size } : {}
    });
    return { changed: one("changed"), corrected: one("corrected") };
  };
  const order = [PRE_STAMP, ...log.map((l) => l.build)];
  const buckets = new Map;
  const bucket = (b) => {
    let s = buckets.get(b);
    if (s === undefined) {
      s = { repeats: new Set, reraised: new Set, winner: new Set, shown: new Set };
      buckets.set(b, s);
    }
    return s;
  };
  for (const b of exposure.keys())
    bucket(b);
  for (const [pair, xs] of hits.repeat)
    for (const x of xs)
      bucket(x.build).repeats.add(pair);
  for (const [pair, xs] of hits.reraise)
    for (const x of xs)
      bucket(x.build).reraised.add(pair);
  for (const [pair, xs] of hits.winner)
    for (const x of xs)
      bucket(x.build).winner.add(pair);
  for (const [pair, xs] of hits.shown)
    for (const x of xs)
      bucket(x.build).shown.add(pair);
  const rank = (b) => order.includes(b) ? order.indexOf(b) : order.length;
  const byBuild = [...buckets.entries()].sort((a, b) => rank(a[0]) - rank(b[0]) || a[0].localeCompare(b[0])).map(([build, s]) => {
    const shown = [...s.shown].filter((id) => !s.repeats.has(id));
    return {
      build,
      repeats: s.repeats.size,
      reraised: s.reraised.size,
      viaWinner: s.winner.size,
      shownOnly: shown.length,
      byHow: kinds({ repeats: s.repeats, reraised: s.reraised, winner: s.winner, shown }, false),
      turns: exposure.get(build)?.turns ?? 0,
      days: exposure.get(build)?.days.size ?? 0
    };
  });
  const loserOf = new Map(pairs.map((p) => [p.id, p.over]));
  const examples = (kind, keep) => [...hits[kind].entries()].filter(([id]) => keep(id)).slice(0, SETTLED_EXAMPLES).map(([pair, xs]) => ({ pair, over: loserOf.get(pair) ?? "", by: xs[0]?.by ?? "" }));
  return {
    from,
    to: today,
    pairs: pairs.length,
    repeats: repeated.size,
    reraised: hits.reraise.size,
    viaWinner: hits.winner.size,
    shownOnly: shownOnly.size,
    byHow: kinds({ repeats: repeated, reraised: hits.reraise.keys(), winner: hits.winner.keys(), shown: shownOnly }, true),
    repeatVia: { drewOn: via.drewOn.size, quoted: via.quoted.size, rated: via.rated.size, cited: via.cited.size },
    reraisedVia: { loser: via.loser.size, restated: via.restated.size, winner: hits.winner.size },
    opened: [...via.opened].filter((id) => shownOnly.has(id)).length,
    flippedBack,
    byBuild,
    examples: {
      repeats: examples("repeat", () => true),
      reraised: examples("reraise", () => true),
      viaWinner: examples("winner", () => true),
      shownOnly: examples("shown", (id) => shownOnly.has(id))
    }
  };
}
function settledLines(r) {
  if (r.pairs === 0) {
    return [`Settled things drawn on again: nothing was settled before ${r.from === null ? "the record ended" : "this week"}, so nothing to read yet.`];
  }
  const span = r.from === null ? "in the record" : "this week";
  const ch = r.byHow.changed;
  const co = r.byHow.corrected;
  const lines = [
    `Settled things drawn on again: ${String(r.repeats)} of ${plural(r.pairs, "pair")} ${span} (changed ${String(ch.repeats)} of ${String(ch.pairs ?? 0)}, corrected ${String(co.repeats)} of ${String(co.pairs ?? 0)} \u2014 a corrected one is archived, so only a drewOn, a cite or a restatement can reach it); came up again ${String(r.reraised)}; shown only ${String(r.shownOnly)}`
  ];
  if (r.viaWinner > 0 || (ch.alone ?? 0) > 0) {
    lines.push(`  beside it: the winner in a newer pair ${String(r.viaWinner)}; changed ones drawn on without their winner in the same row ${String(ch.alone ?? 0)}`);
  }
  if (r.byBuild.length > 0) {
    const k = (c) => `${String(c.repeats)}/${String(c.reraised)}/${String(c.shownOnly)}`;
    lines.push(`  by build (drawn on / came up again / shown only): ${r.byBuild.map((b) => `${b.build} changed ${k(b.byHow.changed)}, corrected ${k(b.byHow.corrected)} (${plural(b.turns, "turn")} on ${plural(b.days, "lived day")})`).join("; ")}`);
  }
  return lines;
}

// src/adapters/cli/coverage.ts
import { homedir } from "os";
var COVERAGE_LAPSE_WINDOW_DAYS = 7;
function lengthWords(minutes) {
  if (minutes < 60)
    return `${String(minutes)} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m === 0 ? `${String(h)} h` : `${String(h)} h ${String(m)} min`;
}
function place(scopes) {
  const home = homedir();
  const shown = scopes.map((s) => s === home || s.startsWith(`${home}/`) ? `~${s.slice(home.length)}` : s);
  return shown.join(", ");
}
var plural2 = (n, one, many) => `${String(n)} ${n === 1 ? one : many}`;
function standing(e, zone, auto, whyNot) {
  const s = e.stretch;
  if (s === null)
    return "all written up";
  const what = `not yet written up: ${plural2(s.pieces, "piece", "pieces")} over ${lengthWords(s.minutes)}, since ${localStamp(s.firstAt, zone)}`;
  if (e.lapsed) {
    return `${what} \u2014 let go after ${plural2(e.daysOfUseSince, "day", "days")} of use unwritten: lost to memory, no longer owed, nothing deleted`;
  }
  if (e.owed && whyNot === "folder-off")
    return `${what} \u2014 its folder is off, observer or paused: not written up while it stays so, and let go with ordinary retention`;
  if (e.owed && whyNot !== null)
    return `${what} \u2014 left to lapse (short, and headless or with no session record): nothing asks for its write-up`;
  if (e.owed) {
    const why = e.state === "ended" ? "it ended" : "it has been quiet since the date changed";
    const who = auto ? "the nightly run catches it up" : `the next session in its project is asked to write it up${e.small ? ", one line is enough" : ""}`;
    return `${what} \u2014 owed (${why}); ${who}, or counterparts catch-up now`;
  }
  if (e.state === "active")
    return `${what} \u2014 still at work`;
  return `${what} \u2014 under the floor (${String(COVERAGE_TUNABLES.OWED_PIECES)} pieces over ` + `${String(COVERAGE_TUNABLES.OWED_SPAN_MS / 60000)} min): owes nothing`;
}
function ledgerNow(store) {
  const now = store.now();
  const spans = new SpanBuffer({ dir: store.dir, observer: true, now: () => now });
  const host = hostSessionEvidence(store);
  return ledger(spans, { now, zone: store.zone(), host: (s) => ({ endedAt: host(s).endedAt }) });
}
function coverageLines(input) {
  const { store, date } = input;
  const zone = store.zone();
  const now = store.now();
  const entries = ledgerNow(store);
  const whys = new Map;
  const whyNot = (e) => {
    let w = whys.get(e.session);
    if (w === undefined) {
      w = notPointableWhy(e, store.dir, input.folders);
      whys.set(e.session, w);
    }
    return w;
  };
  const on = entries.filter((e) => e.perDate[date] !== undefined);
  const said = readableDate(date) || date;
  let auto = false;
  try {
    auto = dreamingSetting(store) === "auto";
  } catch {
    auto = false;
  }
  const out = [];
  if (on.length === 0) {
    out.push(`${said}${date === input.today ? " (today)" : ""}: nothing captured.`);
  } else {
    const pieces = on.reduce((n, e) => n + (e.perDate[date]?.pieces ?? 0), 0);
    const written = on.reduce((n, e) => n + (e.perDate[date]?.written ?? 0), 0);
    out.push(`${said}${date === input.today ? " (today)" : ""}: ${plural2(on.length, "session", "sessions")} captured something; ` + `${String(written)} of ${plural2(pieces, "piece", "pieces")} that day ${written === 1 ? "is" : "are"} written up.`);
    for (const e of on) {
      const cell = e.perDate[date] ?? { pieces: 0, written: 0 };
      out.push(`  ${e.session}  ${place(e.scopes)}`, `    that day: ${String(cell.written)} of ${plural2(cell.pieces, "piece", "pieces")} written up; now ${standing(e, zone, auto, whyNot(e))}`);
    }
  }
  const thatDay = listSessions(store.dir).filter((r) => localDate(r.startedAt, zone) === date || localDate(r.lastBoundaryAt, zone) === date);
  const desktop = thatDay.filter((r) => hostOf(r) === DESKTOP_HOST);
  const apps = thatDay.filter((r) => hostOf(r) === LOCAL_APP_HOST);
  if (desktop.length > 0) {
    out.push(`Claude Desktop: ${plural2(desktop.length, "session", "sessions")} that day \u2014 unmeasured: Desktop chat keeps no transcript, so what ${desktop.length === 1 ? "it" : "they"} did not write up cannot be counted (not lost; what was written through the tools is kept).`);
  }
  if (apps.length > 0) {
    out.push(`Other apps (such as VS Code): ${plural2(apps.length, "session", "sessions")} that day \u2014 unmeasured: no transcript of them is kept, so what ${apps.length === 1 ? "it" : "they"} did not write up cannot be counted (not lost; what was written through the tools is kept).`);
  }
  const owed = entries.filter((e) => e.owed && whyNot(e) === null);
  const lapsing = entries.filter((e) => e.owed && (whyNot(e) === "headless" || whyNot(e) === "no-record"));
  const setAside = entries.filter((e) => e.owed && whyNot(e) === "folder-off");
  out.push("", owed.length === 0 ? "Owed now: nothing." : `Owed now: ${plural2(owed.length, "session", "sessions")} \u2014 ${owed.map((e) => `${e.session} (${plural2(e.stretch?.pieces ?? 0, "piece", "pieces")})`).join(", ")}.`);
  if (lapsing.length > 0) {
    out.push(`Left to lapse (short, and headless or with no session record): ${plural2(lapsing.length, "session", "sessions")} \u2014 ${lapsing.map((e) => `${e.session} (${plural2(e.stretch?.pieces ?? 0, "piece", "pieces")})`).join(", ")}.`);
  }
  if (setAside.length > 0) {
    out.push(`Not asked for (folder off, observer or paused): ${plural2(setAside.length, "session", "sessions")} \u2014 ${setAside.map((e) => e.session).join(", ")}.`);
  }
  const cu = catchUpOf(store);
  const cuDate = cu === null ? "" : localDate(cu.at, zone);
  if (cu !== null && cu.unread > 0 && (date === input.today || cuDate === date) && now - cu.at < COVERAGE_LAPSE_WINDOW_DAYS * 86400000) {
    out.push(`The last catch-up (${readableDate(cuDate) || cuDate}) left ${plural2(cu.unread, "part", "parts")} unread; they stay owed.`);
  }
  const lapses = lapsesSince(store, now - COVERAGE_LAPSE_WINDOW_DAYS * 86400000).length;
  out.push(`Lapsed in the last ${String(COVERAGE_LAPSE_WINDOW_DAYS)} days: ${String(lapses)}.`);
  return out;
}

// src/adapters/cli/report.ts
function laidOut(u) {
  return u.wraps || u.color;
}
function painter(p, grade) {
  return grade === "RED" ? p.red : grade === "AMBER" ? p.yellow : grade === "OFF" ? p.dim : p.green;
}
var HEADLINE = [
  "store",
  "host",
  "desktop",
  "embedder",
  "crash-write-up",
  "snapshot",
  "self-page"
];
var BACKGROUND_KEY = "background";
var GREEN_ORDER = [
  "store",
  "host",
  "desktop",
  "embedder",
  "crash-write-up",
  BACKGROUND_KEY,
  "snapshot",
  "self-page"
];
function foldable(internals) {
  return internals.length > 0 && internals.every((f) => f.severity === "green");
}
function backgroundLine(internals) {
  const spawn = internals.find((f) => f.key === "spawn");
  const started = spawn === undefined ? null : spawn.data["startsToday"];
  const ran = typeof started === "number" && started > 0;
  return {
    key: BACKGROUND_KEY,
    severity: "green",
    title: "Background",
    detail: ran ? "the nightly worker ran today; nothing failed" : "nothing has failed; the nightly worker has not run today",
    fix: "",
    data: { folded: internals.length, startsToday: ran ? started : null }
  };
}
function greenOrder(a, b) {
  const rank = (f) => {
    const i = GREEN_ORDER.indexOf(f.key);
    return i === -1 ? GREEN_ORDER.length : i;
  };
  return rank(a) - rank(b);
}
function printDoctorReport(io, env, findings, today, layout = {}) {
  const u = ui(io, env);
  if (!laidOut(u)) {
    for (const line of reportLines(findings, today))
      io.out(line);
    return;
  }
  const ordered = worstFirst(findings);
  const internals = ordered.filter((f) => !HEADLINE.includes(f.key));
  const folded = layout.all !== true && foldable(internals);
  const rows = folded ? [...ordered.filter((f) => HEADLINE.includes(f.key)), backgroundLine(internals)] : ordered;
  io.out(u.paint.bold(`counterparts doctor \u2014 ${today}`));
  u.blank();
  let printed = 0;
  let worst = "GREEN";
  for (const grade of ["RED", "AMBER", "OFF", "GREEN"]) {
    const group = rows.filter((f) => gradeWord(f) === grade);
    if (group.length === 0)
      continue;
    if (printed > 0)
      u.blank();
    if (printed === 0)
      worst = grade;
    printed += 1;
    const lines = grade === "GREEN" && folded ? [...group].sort(greenOrder) : group;
    for (const f of lines) {
      if (f.optional === true)
        u.statusLine(grade, f.title, `${f.detail}  ${f.fix}`.trimEnd());
      else
        u.statusLine(grade, f.title, f.detail, f.fix);
    }
  }
  u.blank();
  const summary = summaryLine(tally(rows));
  const everyLine = folded ? "   Every line: counterparts doctor --all" : "";
  io.out(painter(u.paint, worst)(summary) + u.paint.dim(everyLine));
}
function labelWidth(rows) {
  return rows.reduce((w, r) => Math.max(w, r.label.length), 0);
}
function printStatusReport(io, env, view) {
  const u = ui(io, env);
  if (!laidOut(u)) {
    for (const line of view.plain)
      io.out(line);
    return;
  }
  const emit = (prefix, text, hanging) => u.wraps ? fold(prefix, text, u.width, hanging) : [`${prefix}${text}`];
  const aside = (text) => {
    for (const line of emit("  ", text, 2))
      io.out(u.paint.dim(line));
  };
  io.out(`${u.paint.dim("Store:")} ${u.paint.cyan(view.dir)}`);
  for (const block of view.blocks) {
    if (block.rows.length === 0)
      continue;
    u.blank();
    u.heading(block.title);
    const width = labelWidth(block.rows) + 3;
    for (const row of block.rows) {
      const prefix = `  ${row.label.padEnd(width)}`;
      if (row.verbatim === true)
        io.out(`${prefix}${row.value}`);
      else
        for (const line of emit(prefix, row.value, 2 + width))
          io.out(line);
    }
    for (const note of block.notes ?? [])
      aside(note);
  }
  if (view.notes.length > 0) {
    u.blank();
    for (const note of view.notes)
      aside(note);
  }
  for (const section of view.tail) {
    u.blank();
    u.heading(section.title);
    for (const line of section.lines)
      io.out(line);
  }
}

// src/adapters/codex/doctor.ts
import { readFileSync, readdirSync, realpathSync } from "fs";
import { join } from "path";
function read(path) {
  try {
    return readFileSync(path, "utf8");
  } catch {
    return null;
  }
}
function newestRollout(codexHome2) {
  const desc = (dir) => {
    try {
      return readdirSync(dir).sort().reverse();
    } catch {
      return [];
    }
  };
  const root = join(codexHome2, "sessions");
  for (const y of desc(root)) {
    for (const m of desc(join(root, y))) {
      for (const d of desc(join(root, y, m))) {
        const file = desc(join(root, y, m, d)).find((f) => /^rollout-.*\.jsonl$/.test(f));
        if (file !== undefined)
          return join(root, y, m, d, file);
      }
    }
  }
  return null;
}
function codexFindings(input) {
  const hooksPath = join(input.codexHome, "hooks.json");
  const tomlPath = join(input.codexHome, "config.toml");
  let hooksDoc = {};
  const hooksRaw = read(hooksPath);
  try {
    hooksDoc = hooksRaw === null ? {} : JSON.parse(hooksRaw);
  } catch {
    hooksDoc = {};
  }
  const toml = read(tomlPath) ?? "";
  const positions = ourPositions(hooksDoc);
  const mcp = codexMcpEntry(toml);
  if (positions.length === 0 && mcp === null)
    return [];
  const connect = `${input.cli} connect --host codex`;
  const out = [];
  out.push(input.codexOnPath === false ? { key: "codex.cli", severity: "amber", title: "Codex", detail: "Counterparts is wired into Codex's files, but there is no `codex` on PATH.", fix: "Install Codex (npm i -g @openai/codex), or disconnect it: counterparts disconnect --host codex", data: { onPath: false } } : {
    key: "codex.cli",
    severity: "green",
    title: "Codex",
    detail: `codex ${input.codexOnPath === null ? "(PATH not searched)" : "on PATH"}; home ${input.codexHome}. Its login is not checked here \u2014 \`codex login status\` can say logged in over an expired token; a 401 in a session means \`codex login\`.`,
    fix: "",
    data: { onPath: input.codexOnPath }
  });
  const missing = CODEX_EVENTS.filter((e) => !positions.some((p) => p.event === e.event)).map((e) => e.event);
  let realHooks = hooksPath;
  try {
    realHooks = realpathSync(hooksPath);
  } catch {}
  const trust = trustOf(positions, hookStates(toml), [...new Set([hooksPath, realHooks])]);
  const unapproved = trust.filter((t) => t.state === "unapproved").map((t) => t.event);
  const disabled = trust.filter((t) => t.state === "disabled").map((t) => t.event);
  if (missing.length > 0) {
    out.push({ key: "codex.hooks", severity: "amber", title: "Codex hooks", detail: `Missing from ${hooksPath}: ${missing.join(", ")}.`, fix: connect, data: { missing: missing.length } });
  } else if (unapproved.length > 0 || disabled.length > 0) {
    out.push({
      key: "codex.hooks",
      severity: "amber",
      title: "Codex hooks",
      detail: `${unapproved.length > 0 ? `Not approved yet: ${unapproved.join(", ")}` : ""}${unapproved.length > 0 && disabled.length > 0 ? "; " : ""}${disabled.length > 0 ? `switched off in Codex: ${disabled.join(", ")}` : ""}. Codex skips a hook until it is approved, so sessions there don't open with the memory or get written up yet; Codex can still look things up and save.`,
      fix: "Start Codex, type /hooks, approve the Counterparts hooks, then restart Codex",
      data: { unapproved: unapproved.length, disabled: disabled.length }
    });
  } else {
    out.push({
      key: "codex.hooks",
      severity: "green",
      title: "Codex hooks",
      detail: "All four approved in Codex (SessionStart, UserPromptSubmit, Stop, SessionEnd). Codex asks again if an update changes their command.",
      fix: "",
      data: { approved: positions.length }
    });
  }
  if (mcp === null) {
    out.push({ key: "codex.mcp", severity: "amber", title: "Codex MCP", detail: `No [mcp_servers.counterparts] in ${tomlPath}: the hooks run, the memory tools don't.`, fix: connect, data: { present: false } });
  } else {
    const args = mcp["args"] ?? "";
    const host = /"--host"\s*,\s*"codex"/.test(args);
    out.push(host ? { key: "codex.mcp", severity: "green", title: "Codex MCP", detail: `counterparts in ${tomlPath}, serving Codex.`, fix: "", data: { present: true } } : { key: "codex.mcp", severity: "amber", title: "Codex MCP", detail: `counterparts in ${tomlPath} is not launched with --host codex, so it serves as if Codex's model were the counterpart.`, fix: connect, data: { present: true, host: false } });
  }
  const override = read(join(input.codexHome, "AGENTS.override.md"));
  const agentsPath = join(input.codexHome, override !== null && override.trim().length > 0 ? "AGENTS.override.md" : "AGENTS.md");
  out.push(hasCodexAgents(read(agentsPath) ?? "") ? { key: "codex.agents", severity: "green", title: "Codex instructions", detail: `${agentsPath} tells Codex to use the memory.`, fix: "", data: { present: true } } : { key: "codex.agents", severity: "amber", title: "Codex instructions", detail: `${agentsPath} doesn't tell Codex to use the memory, and without that it rarely saves anything on its own.`, fix: connect, data: { present: false } });
  if (codexMemoriesOn(toml)) {
    out.push({
      key: "codex.memories",
      severity: "amber",
      title: "Codex memories",
      detail: "Codex's own memories feature is on: two memories of the same conversations would disagree.",
      fix: `Turn it off: set memories = false under [features] in ${tomlPath}`,
      data: { on: true }
    });
  }
  const newest = newestRollout(input.codexHome);
  if (newest !== null) {
    const t = readCodexTranscript(newest);
    out.push(t.ok ? { key: "codex.transcript", severity: "green", title: "Codex transcript", detail: `The newest session's transcript reads: ${String(t.turns.length)} turns${t.corrupt > 0 ? `, ${String(t.corrupt)} unreadable lines` : ""}.`, fix: "", data: { turns: t.turns.length, corrupt: t.corrupt } } : { key: "codex.transcript", severity: "amber", title: "Codex transcript", detail: `The newest session's transcript would not read (${newest}): capture at Stop reads it.`, fix: "Check its permissions; if Codex has moved transcripts elsewhere, this build cannot capture them", data: { ok: false } });
  }
  return out;
}

// src/adapters/cli/commands-readings.ts
function probeCommand(dir, io, namedDir, since) {
  if (since !== undefined && (typeof since !== "string" || !isDay(since))) {
    io.err("refused: --since takes a day, YYYY-MM-DD.");
    return EXIT.usage;
  }
  if (!storeExists(dir)) {
    io.err(`No store at ${dir}. Run 'counterparts init${namedDir ? ` --dir ${dir}` : ""}' to create one.`);
    return EXIT.usage;
  }
  let store;
  try {
    store = openStoreAt({ dir, observer: true });
  } catch (err) {
    io.err(openRefusalLine(err, dir));
    return EXIT.failed;
  }
  try {
    const rolled = store.rolledDays();
    const held = (r) => !rolled.days.has(r.day);
    const read2 = (name) => store.eventLog({ name, order: "desc", limit: PROBE_ROW_CEILING }).reverse();
    const decisions = read2(RECALL_DECISION_EVENT);
    const credits = read2(RECALL_CREDIT_EVENT);
    const ratings = read2(RECALL_RATED_EVENT);
    const lookups = read2(MCP_RECALL_EVENT);
    const probeRow = (r) => ({ name: r.name, day: r.day, payload: r.payload, at: r.at });
    let rows = [...decisions, ...credits].filter(held).map(probeRow);
    let rated = [...rows, ...[...ratings, ...lookups].filter(held).map(probeRow)];
    let ratingsBegan;
    if (typeof since === "string") {
      ratingsBegan = probeRatings(ratings.filter(held).map(probeRow)).days[0]?.date;
      const range = probeSince(rated, since, {
        zone: store.zone(),
        evidence: [...decisions, ...credits, ...ratings, ...lookups].map(probeRow),
        rolled: rolled.rows
      });
      const inRange = rolled.rows.filter((d) => Object.values(d.spans).some((s) => (s.lastDate ?? "") >= since)).length;
      for (const line of renderSince(since, range, { days: rolled.rows.length, inRange }))
        io.out(line);
      io.out("");
      rated = range.rows.map((r) => ({ ...r, at: r.at }));
      rows = rated.filter((r) => r.name === RECALL_DECISION_EVENT || r.name === RECALL_CREDIT_EVENT);
    }
    const summaries = since === undefined ? rolled.rows : [];
    const rolledProbes = summaries.flatMap((d) => d.probe === null ? [] : [{ ...d.probe, sessions: [] }]);
    for (const line of renderProbe(mergeProbe([probeOQ4(rows), ...rolledProbes])))
      io.out(line);
    io.out("");
    const rolledRatings = summaries.flatMap((d) => d.ratings === null ? [] : [d.ratings]);
    const heldRatings = probeRatings(rated, ratingsBegan === undefined ? {} : { ratingsBegan });
    for (const line of renderRatings(mergeRatings([heldRatings, ...rolledRatings])))
      io.out(line);
    for (const a of ARMS) {
      const lines = renderByArm(probeByArm(rated, a.name));
      if (lines.length === 0)
        continue;
      io.out("");
      for (const line of lines)
        io.out(line);
    }
    const lt3p = renderLt3p(probeLt3p(rated));
    if (lt3p.length > 0) {
      io.out("");
      for (const line of lt3p)
        io.out(line);
    }
    for (const [name, got] of [
      [RECALL_DECISION_EVENT, decisions.length],
      [RECALL_CREDIT_EVENT, credits.length],
      [RECALL_RATED_EVENT, ratings.filter(held).length],
      [MCP_RECALL_EVENT, lookups.filter(held).length]
    ]) {
      if (got >= PROBE_ROW_CEILING) {
        io.err(`warning: ${name} hit the ${PROBE_ROW_CEILING}-row ceiling; the oldest rows are missing from this table`);
      }
    }
    return EXIT.ok;
  } finally {
    store.close();
  }
}
function firedCommand(dir, io, namedDir, now, all = false, json = false) {
  if (!storeExists(dir)) {
    io.err(`No store at ${dir}. Run 'counterparts init${namedDir ? ` --dir ${dir}` : ""}' to create one.`);
    return EXIT.usage;
  }
  let store;
  try {
    store = openStoreAt({ dir, observer: true });
  } catch (err) {
    io.err(openRefusalLine(err, dir));
    return EXIT.failed;
  }
  try {
    const today = localDate(now(), store.zone());
    const report = firedReport(store, today);
    let settled;
    try {
      settled = settledReading(store, today);
    } catch {
      settled = undefined;
    }
    let noticing;
    try {
      noticing = noticingTotals(store, startOfLocalDay(daysBefore(today, FIRED_DAYS - 1), store.zone()));
    } catch {
      noticing = undefined;
    }
    let lt3p;
    try {
      const since = startOfLocalDay(daysBefore(today, FIRED_DAYS - 1), store.zone());
      const fromDay = Math.max(0, store.livedDay() - FIRED_DAYS - 1);
      const rows = [RECALL_DECISION_EVENT, RECALL_RATED_EVENT, RECALL_CREDIT_EVENT].flatMap((name) => store.eventLog({ name, sinceDay: fromDay, order: "desc", limit: PROBE_ROW_CEILING }).filter((r) => r.at >= since));
      const probeRows = rows.map((r) => ({ name: r.name, day: r.day, payload: r.payload }));
      lt3p = probeLt3p(probeRows);
    } catch {
      lt3p = undefined;
    }
    const experiments = [lt3p === undefined ? null : lt3pConsoleLine(lt3p)].filter((l) => l !== null);
    if (json) {
      const verdicts = consoleVerdicts(store, today);
      const byId = new Map(report.rows.map((r) => [r.id, r]));
      io.out(JSON.stringify({
        from: report.from,
        today: report.today,
        mechanisms: MEMORY_MECHANISMS.map((m) => ({ name: m.name, group: m.group, ...readMechanism(m, verdicts, (id) => byId.get(id)) })),
        plumbing: plumbingLine(report),
        settled: settled ?? null,
        noticing: noticing ?? null,
        ...lt3p === undefined || lt3p.arms.length === 0 ? {} : { lt3p }
      }));
      return EXIT.ok;
    }
    for (const line of all ? firedLines(report, true) : mechanismsLines(report, consoleVerdicts(store, today), settled, noticing === undefined ? undefined : noticingConsoleLine(noticing), experiments))
      io.out(line);
    return EXIT.ok;
  } finally {
    store.close();
  }
}
var LOG_NARRATED = [
  "adapter.boundary",
  "adapter.ask",
  "adapter.wake.injected",
  "adapter.writeup.failed",
  "remember.capture.failed"
];
async function logCommand(dir, io, dateFlag, now) {
  if (dateFlag !== undefined && (typeof dateFlag !== "string" || !isDay(dateFlag))) {
    io.err("refused: --date takes a day, YYYY-MM-DD.");
    return EXIT.usage;
  }
  if (!storeExists(dir)) {
    io.err(`No store at ${dir}.`);
    return EXIT.usage;
  }
  let store = null;
  try {
    store = openStoreAt({ dir, observer: true });
  } catch {
    store = null;
  }
  try {
    const zone = store?.zone() ?? resolveZone(zoneBeside(dir));
    const date = typeof dateFlag === "string" ? dateFlag : localDate(now(), zone);
    const read2 = readLog(dir, date);
    if (!read2.exists) {
      const held = logDates(dir);
      io.out(`Nothing logged on ${date}.` + (held.length === 0 ? " The log is empty \u2014 it fills as sessions run." : ` The log keeps ${String(LOG_DAYS)} days; it holds ${held.join(", ")}.`));
      return EXIT.ok;
    }
    const narrator = store === null ? null : await import("./chunk-4c1e6964.js");
    for (const entry of read2.entries) {
      let said = null;
      if (narrator !== null && store !== null && LOG_NARRATED.includes(entry.name)) {
        said = narrator.narrate(store, {
          seq: 0,
          at: Date.parse(entry.at),
          day: 0,
          name: entry.name,
          ref: entry.ref,
          dedup_key: null,
          payload: JSON.stringify(entry.data)
        }).text;
      }
      io.out(logEntryLine(entry, zone, said));
    }
    if (read2.unreadable > 0)
      io.out(`(${String(read2.unreadable)} line${read2.unreadable === 1 ? "" : "s"} in the file could not be read)`);
    return EXIT.ok;
  } finally {
    store?.close();
  }
}
function logEntryLine(entry, zone, said = null) {
  const at = Date.parse(entry.at);
  const time = Number.isFinite(at) ? localTime(at, zone) : entry.at;
  const session = entry.session === null ? "-" : entry.session.slice(0, 8);
  const data = Object.entries(entry.data).map(([k, v]) => `${k}=${v === null ? "null" : String(v)}`).join(" ");
  const ref = entry.ref === null ? "" : ` [${entry.ref}]`;
  return `${time}  ${entry.proc.padEnd(24)}  ${session.padEnd(8)}  ${entry.name}${ref}  ${said ?? data}`.trimEnd();
}
function coverageCommand(dir, io, parsed, now, namedDir, folders) {
  if (!storeExists(dir)) {
    io.err(`No store at ${dir}. Run 'counterparts init${namedDir ? ` --dir ${dir}` : ""}' to create one.`);
    return EXIT.usage;
  }
  const asked = parsed.flags["date"];
  if (asked !== undefined && (typeof asked !== "string" || !isDay(asked))) {
    io.err("refused: --date takes a day as YYYY-MM-DD.");
    return EXIT.usage;
  }
  let store;
  try {
    store = openStoreAt({ dir, observer: true });
  } catch (err) {
    io.err(openRefusalLine(err, dir));
    return EXIT.failed;
  }
  try {
    const today = localDate(now(), store.zone());
    for (const line of coverageLines({ store, date: typeof asked === "string" ? asked : today, today, ...folders === undefined ? {} : { folders } }))
      io.out(line);
    return EXIT.ok;
  } finally {
    store.close();
  }
}
var YOUNG_STATES = ["firing", "blocked", "quiet"];
function firedLines(report, all = false) {
  const lines = [
    `what has fired \u2014 ${report.from}\u2192${report.today}, against ${report.previousFrom}\u2192${report.previousTo}`,
    ""
  ];
  const young = report.young && !all;
  if (young) {
    const age = report.calendarDays === null ? "nothing has been recorded here yet" : report.calendarDays === 0 ? "everything it holds was recorded today" : `${String(report.calendarDays)} calendar day${report.calendarDays === 1 ? "" : "s"} of records`;
    lines.push(`This store is on lived day ${String(report.livedDay)} \u2014 ${age}. Most mechanisms have had nothing to do yet, so below is only what HAS fired and anything that was stopped. The full roll-call of ${String(report.rows.length)} comes back on its own once the store is ` + "old enough for silence to mean something \u2014 or run `counterparts mechanisms --all` now.", "");
  }
  if (report.wentBlocked.length > 0) {
    lines.push(`Fired last week and STOPPED this week: ${report.wentBlocked.join("; ")}`, "");
  }
  if (report.missedOccasion.length > 0) {
    lines.push(`Its occasion came this week and it did not fire: ${report.missedOccasion.join("; ")}`, "");
  }
  if (report.wentQuiet.length > 0) {
    lines.push(`Fired last week and not once this week: ${report.wentQuiet.join("; ")}`, "");
  }
  for (const state of STATE_ORDER) {
    if (young && !YOUNG_STATES.includes(state))
      continue;
    const rows = report.rows.filter((r) => r.state === state);
    if (rows.length === 0)
      continue;
    lines.push(`${state.toUpperCase()} (${String(rows.length)}) \u2014 ${STATE_MEANING[state]}`);
    for (const row of rows) {
      const when = row.lastFired === null ? "never" : row.lastFired;
      const refused = row.refusedInWindow === 0 ? "" : `  refused ${String(row.refusedInWindow)}${row.topRefusal === null ? "" : ` (${row.topRefusal})`}`;
      lines.push(`  ${row.label}`, `    last ${when}  \xB7  7d ${String(row.firedInWindow)}  \xB7  total ${String(row.total)}${refused}  \xB7  ${row.evidence}`);
      if (row.note !== null)
        lines.push(`    ${row.note}`);
    }
    lines.push("");
  }
  const bounds = [
    `${String(report.rows.length)} mechanisms read; ` + STATE_ORDER.map((s) => `${String(report.counts[s])} ${s}`).join(", ")
  ];
  if (report.notRead.length > 0) {
    bounds.push(`Not read on this pass: ${report.notRead.join(", ")}.`);
  }
  if (report.truncated) {
    bounds.push("The event read hit its ceiling, so every total above is a floor, not a count.");
  }
  if (report.probesTruncated) {
    bounds.push("The id scan hit its ceiling, so every table count above is a floor.");
  }
  bounds.push("Events are bounded-retention telemetry: rows past the window are swept unless a replay latch holds them, so these are what I still have rather than everything that ever happened.");
  lines.push(...bounds);
  return lines;
}
function newestBoundary(store, livedDay) {
  try {
    const [last] = store.eventLog({
      name: BOUNDARY_EVENT,
      sinceDay: Math.max(0, livedDay - 30),
      order: "desc",
      limit: 1
    });
    if (last === undefined)
      return null;
    const payload = JSON.parse(last.payload ?? "{}");
    const date = payload["date"];
    return typeof date === "string" && date.length === 10 ? date : localDate(last.at, store.zone());
  } catch {
    return null;
  }
}
function pageLine(store) {
  try {
    const ids = store.list({ type: "schema", kind: "self", archived: false });
    for (const id of ids) {
      const read2 = store.read(id);
      if (read2.doc.meta["role"] !== "page")
        continue;
      const revised = read2.doc.meta["revisedOn"];
      return typeof revised === "string" && revised.length > 0 ? `yes, last revised ${revised}` : "yes";
    }
    return "none yet";
  } catch {
    return "?";
  }
}
function snapshotAge(dir) {
  try {
    const resolved = resolveSnapshotsDir(dir, undefined);
    if (resolved.dir === null)
      return "nowhere to keep one";
    const disk = readSnapshotsDir(resolved.dir);
    const newest = disk.names[disk.names.length - 1];
    return newest === undefined ? "none yet" : `${newest.slice(0, 10)} (${disk.names.length} kept)`;
  } catch {
    return "?";
  }
}
var STATUS_JSON_SCHEMA = 1;
function statusCommand(dir, io, namedDir, today, layout = false, env = {}, json = false) {
  const jsonError = (error, message) => {
    io.out(JSON.stringify({ schema: STATUS_JSON_SCHEMA, error, message }));
  };
  if (!storeExists(dir)) {
    if (json) {
      jsonError("no-store", "No store at the directory named.");
      return EXIT.usage;
    }
    io.err(`No store at ${dir}. Run 'counterparts init${namedDir ? ` --dir ${dir}` : ""}' to create one.`);
    return EXIT.usage;
  }
  let store;
  try {
    store = openStoreAt({ dir, observer: true });
  } catch (err) {
    if (json) {
      jsonError("open-refused", "The store would not open; run counterparts status without --json to see why.");
      return EXIT.failed;
    }
    io.err(openRefusalLine(err, dir));
    return EXIT.failed;
  }
  try {
    const kinds = ["self", "person", "entity", "skill", "place", "fact"];
    const bands = ["episodic", "semantic", "identity"];
    const denied = new Set(store.deniedIds());
    const byKind = {};
    const byBand = {};
    const permanent = [];
    let memories = 0;
    let told = 0;
    let addedToday = 0;
    let schemas = 0;
    let journal = 0;
    let archived = 0;
    let superseded = 0;
    const day = store.livedDay();
    for (const id of store.list()) {
      const row = store.row(id);
      if (row === undefined || denied.has(id))
        continue;
      if (row.archived === 1) {
        if (earlierHandoffOf(row) !== null)
          continue;
        archived += 1;
        continue;
      }
      if (row.superseded_by !== null) {
        superseded += 1;
        continue;
      }
      if (isJournal(row)) {
        journal += 1;
        continue;
      }
      if (row.type === "schema")
        schemas += 1;
      else if (isTold(row)) {
        told += 1;
        continue;
      } else
        memories += 1;
      if (row.learned_on === today)
        addedToday += 1;
      byKind[row.kind] = (byKind[row.kind] ?? 0) + 1;
      let liveBand = row.band;
      try {
        liveBand = band(store.physicsOf(id), day);
      } catch {}
      byBand[liveBand] = (byBand[liveBand] ?? 0) + 1;
      if (row.protected === 1 || row.promoted_identity === 1) {
        let title = "(untitled)";
        try {
          title = store.readProse(id).title ?? "(untitled)";
        } catch {
          title = "(prose unreadable)";
        }
        permanent.push({
          id,
          title,
          why: row.protected === 1 ? "protected" : "promoted to identity"
        });
      }
    }
    if (json) {
      const faulted2 = store.faultedIds().length;
      const reading = {
        schema: STATUS_JSON_SCHEMA,
        today,
        firstDay: storeFirstDay(store),
        day,
        live: memories,
        starter: told,
        beliefsAndEntities: schemas,
        journal,
        archived,
        superseded,
        addedToday,
        byKind: Object.fromEntries(kinds.map((k) => [k, byKind[k] ?? 0])),
        byBand: Object.fromEntries(bands.map((b) => [b, byBand[b] ?? 0])),
        dreams: store.dreamCount(),
        reflections: store.reflectionCount(),
        ...faulted2 === 0 ? {} : { faulted: faulted2 },
        asOf: new Date(store.now()).toISOString()
      };
      io.out(JSON.stringify(reading));
      return faulted2 === 0 ? EXIT.ok : EXIT.failed;
    }
    const plain = [];
    const say = (line) => {
      plain.push(line);
    };
    const lastActive = store.getMeta("lastActiveDate") || "never";
    const lastBoundary = newestBoundary(store, day) ?? "never";
    const removals = store.removalRecord().filter((r) => r.stage === "complete");
    const pageSaid = pageLine(store);
    const snapshotSaid = snapshotAge(store.dir);
    const journalMode = journalModeOf(paths.operational(store.dir));
    say(`Store: ${store.dir}`);
    say("");
    say(`Memories: ${memories}` + (told === 0 ? "" : ` \xB7 ${starterNotes(told)}`) + `   Beliefs and entities: ${schemas}   Journal: ${journal} ${journal === 1 ? "episode" : "episodes"}   Archived: ${archived}   Superseded: ${superseded}`);
    const byKindSaid = kinds.map((k) => `${k} ${byKind[k] ?? 0}`).join("  ");
    const byBandSaid = bands.map((b) => `${b} ${byBand[b] ?? 0}`).join("  ");
    say(`  by kind: ${byKindSaid}   (memories + beliefs and entities)`);
    say(`  by band: ${byBandSaid}   (computed from physics today, not the stored column)`);
    say("");
    say(`Today (${today}): ${String(addedToday)} new` + `   \xB7   Lived day ${day}` + `   \xB7   Last active ${lastActive}` + `   \xB7   Last boundary ${lastBoundary}`);
    say(`Self page: ${pageSaid}` + `   \xB7   Newest snapshot: ${snapshotSaid}` + `   \xB7   Journal mode: ${journalMode}` + `   \xB7   Removed: ${removals.length}` + `   \xB7   Permanent: ${permanent.length}`);
    const began = store.getMeta(STORE_STARTED_KEY);
    const previous = store.getMeta(STORE_PREVIOUS_PARKED_KEY);
    const beganSaid = began === undefined || began.length === 0 ? null : `${began}${previous === undefined || previous.length === 0 ? "  (a fresh start; nothing was parked)" : `   \xB7   the previous store is parked at ${previous}, untouched`}`;
    if (beganSaid !== null)
      say(`Began: ${beganSaid}`);
    const asides = [
      "Memories is the number the wake preface states; the journal does not decay.",
      "counterparts doctor grades all of this; counterparts mechanisms says which mechanisms are working."
    ];
    say("");
    for (const aside of asides)
      say(`  ${aside}`);
    const tail = [];
    if (removals.length > 0) {
      const rows = removals.map((row) => `  ${localDate(row.at, store.zone())}  ${row.memory_id}  by ${row.actor}`);
      tail.push({ title: "Removed:", lines: rows });
      say("");
      say("Removed:");
      for (const line of rows)
        say(line);
    }
    if (permanent.length > 0) {
      const rows = permanent.map((entry) => `  ${entry.id}  ${entry.title}  \u2014 ${entry.why}`);
      tail.push({ title: "Permanent (enumerable on demand, \xA714.1 G9):", lines: rows });
      say("");
      say("Permanent (enumerable on demand, \xA714.1 G9):");
      for (const line of rows)
        say(line);
    }
    if (layout) {
      const rows = LAYOUT.map((entry) => {
        const present = existsSync(join2(store.dir, entry.name)) ? " " : "-";
        return `  ${present} ${entry.backup ? "backed up" : "excluded "}  ${entry.name}  \u2014 ${entry.why}`;
      });
      tail.push({ title: "Layout:", lines: rows });
      say("");
      say("Layout:");
      for (const line of rows)
        say(line);
    }
    const blocks = [
      {
        title: "Memory",
        rows: [
          { label: "Memories", value: told === 0 ? String(memories) : `${memories} \xB7 ${starterNotes(told)}` },
          { label: "Beliefs and entities", value: String(schemas) },
          { label: "Journal", value: `${journal} ${journal === 1 ? "episode" : "episodes"}` },
          { label: "Archived", value: String(archived) },
          { label: "Superseded", value: String(superseded) },
          { label: "by kind", value: byKindSaid, verbatim: true },
          { label: "by band", value: byBandSaid, verbatim: true }
        ],
        notes: [
          "by kind counts memories and beliefs and entities together.",
          "by band is computed from physics today, not from the stored column."
        ]
      },
      {
        title: `Today \u2014 ${today}`,
        rows: [
          { label: "New today", value: String(addedToday) },
          { label: "Lived day", value: String(day) },
          { label: "Last active", value: lastActive },
          { label: "Last boundary", value: lastBoundary }
        ]
      },
      {
        title: "This store",
        rows: [
          { label: "Self page", value: pageSaid },
          { label: "Newest snapshot", value: snapshotSaid },
          { label: "Journal mode", value: journalMode },
          { label: "Removed", value: String(removals.length) },
          { label: "Permanent", value: String(permanent.length) },
          ...beganSaid === null ? [] : [{ label: "Began", value: beganSaid }]
        ]
      }
    ];
    const view = { plain, dir: store.dir, blocks, notes: asides, tail };
    printStatusReport(io, env, view);
    const faulted = store.faultedIds();
    if (faulted.length > 0) {
      io.out("");
      io.err(`Rows whose words are missing: ${String(faulted.length)} \u2014 ${faulted.slice(0, 5).join(", ")}` + (faulted.length > 5 ? ` and ${String(faulted.length - 5)} more` : "") + ". Every session stands down on a store that holds one. Run: counterparts doctor.");
      return EXIT.failed;
    }
    return EXIT.ok;
  } finally {
    store.close();
  }
}
var DOCTOR_RED_EXIT = 1;
function claudeOnPath(env) {
  return onPath("claude", env);
}
function onPath(name, env) {
  const path = env["PATH"] ?? env["Path"];
  if (path === undefined || path.trim().length === 0)
    return null;
  if (process.platform === "win32")
    return whichOnPath(name, env) !== null;
  for (const dir of path.split(delimiter)) {
    if (dir.length === 0)
      continue;
    try {
      const st = statSync(join2(dir, name));
      if (st.isFile() && (st.mode & 73) !== 0)
        return true;
    } catch {}
  }
  return false;
}
function spawnStartCounter(store) {
  if (store === null)
    return { date: null, count: 0 };
  try {
    return {
      date: store.getMeta(SPAWN_START_DATE_KEY) ?? null,
      count: Number(store.getMeta(SPAWN_START_COUNT_KEY) ?? "0")
    };
  } catch {
    return { date: null, count: 0 };
  }
}
function spawnRefusalCounters(store) {
  if (store === null)
    return {};
  const out = {};
  for (const [key, value] of store.metaWithPrefix(SPAWN_REFUSAL_PREFIX)) {
    const n = Number(value);
    if (n > 0)
      out[key.slice(SPAWN_REFUSAL_PREFIX.length)] = n;
  }
  return out;
}
function doctorCommand(parsed, io, env, named, checkout, home) {
  const configPath = named?.path ?? defaultConfigPath();
  const unread = typeof parsed.flags["dir"] === "string" && (named === undefined || named.source === "default") && explicitDirSetting(env).armed;
  const { config, reason, unreadableKeys } = unread ? { config: {}, reason: "not-read", unreadableKeys: undefined } : hostConfigFor(configPath);
  const namedConfig = named !== undefined && named.source !== "default";
  const guard = explicitDirSetting(env);
  let dir;
  try {
    if (typeof parsed.flags["dir"] === "string") {
      dir = parsed.flags["dir"];
    } else if (config.dataDir !== undefined && !namedConfig && guard.armed) {
      throw new StoreError("IMPLICIT_DEFAULT_DIR_REFUSED", {
        guard: `${REQUIRE_EXPLICIT_DIR_ENV}=${guard.value}`,
        dir: config.dataDir
      });
    } else {
      dir = config.dataDir ?? resolveDir(env);
    }
  } catch (err) {
    io.err(describeDirRefusal(err));
    return EXIT.refused;
  }
  const today = todayIn(resolveZone(config.timeZone));
  let store = null;
  try {
    const open = storeExists(dir) ? readCounterpartOpen(dir, undefined, config.snapshots?.dir) : undefined;
    if (storeExists(dir)) {
      try {
        store = Store.open({ dir, observer: true, ...config.timeZone === undefined ? {} : { timeZone: config.timeZone } });
      } catch (err) {
        if (isStoreError(err, "STORE_ROLLED_BACK")) {
          store = null;
        } else if (open?.migration === undefined || !isStoreError(err, "STORE_UNINITIALIZED"))
          throw err;
      }
    }
    const claudeFindings = doctorFindings({
      configPath,
      configReason: reason,
      ...unreadableKeys === undefined ? {} : { configUnreadableKeys: unreadableKeys },
      config: reason === "loaded" ? withBudgetDefault(config) : config,
      dir,
      store,
      today,
      refusals: spawnRefusalCounters(store),
      starts: spawnStartCounter(store),
      checkout: checkout ?? readCheckout(),
      host: {
        ...readHost(home ?? homedir2(), process.cwd(), env),
        claudeOnPath: claudeOnPath(env),
        mcpAddLine: mcpCommand(dir, undefined, customConfigPath(named, home ?? homedir2())),
        consoleRuntime: runtimeLabel(),
        npmMarker: npmMarkerReading(configPath, env)
      },
      desktop: readDesktop(home ?? homedir2(), env),
      install: installRoute(env),
      ...installRoute(env) === "plugin" ? { npmBuild: npmInstallVersion(npmWiringForGate({ home: home ?? homedir2(), env, cwd: env["CLAUDE_PROJECT_DIR"] ?? process.cwd(), configPath })) } : {},
      ...open === undefined ? {} : { open }
    });
    const findings = [
      ...claudeFindings,
      ...codexFindings({ codexHome: codexHome(home ?? homedir2(), env), codexOnPath: onPath("codex", env), cli: BIN.cli })
    ];
    if (parsed.flags["json"] === true) {
      io.out(JSON.stringify(reportJson(findings, today), null, 2));
    } else {
      printDoctorReport(io, env, findings, today, { all: parsed.flags["all"] === true });
    }
    return anyRed(findings) ? DOCTOR_RED_EXIT : EXIT.ok;
  } finally {
    store?.close();
  }
}

export { printDoctorReport, printStatusReport, probeCommand, firedCommand, logCommand, logEntryLine, coverageCommand, firedLines, STATUS_JSON_SCHEMA, statusCommand, DOCTOR_RED_EXIT, doctorCommand };
