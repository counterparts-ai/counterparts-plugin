// @bun
import {
  BAND_TRANSITION_FIELDS,
  cadenceFor,
  readMarker
} from "./chunk-216c3066.js";
import {
  readPageTooLargeDetail
} from "./chunk-752a0cfc.js";
import {
  NOISY_IF_CHRONIC_SWEEP_REASONS,
  NOISY_NOW_SWEEP_REASONS
} from "./chunk-1dce11a4.js";
import {
  readChapterLead
} from "./chunk-665ad052.js";
import {
  MARKER_UNSET
} from "./chunk-3400e54b.js";
import {
  REMOVAL_HOLD_MS
} from "./chunk-797d98c2.js";
import {
  recurrenceOfRow
} from "./chunk-f6b7d8de.js";
import {
  StoreError,
  earlierHandoffOf,
  localClock,
  readableRecurrence,
  wheelEntry
} from "./chunk-04a2ee62.js";

// src/adapters/dashboard/ansi.ts
var CSI = `${String.fromCharCode(27)}[`;
var RESET = `${CSI}0m`;
var ANSI_PATTERN = new RegExp(`${String.fromCharCode(27)}\\[[0-9;]*m`, "g");
function wrap(code, s) {
  return s.length === 0 ? s : `${CSI}${code}m${s}${RESET}`;
}
var IDENTITY = (s) => s;
var PLAIN = {
  enabled: false,
  bold: IDENTITY,
  dim: IDENTITY,
  underline: IDENTITY,
  warn: IDENTITY,
  ok: IDENTITY
};
var COLOUR = {
  enabled: true,
  bold: (s) => wrap("1", s),
  dim: (s) => wrap("2", s),
  underline: (s) => wrap("4", s),
  warn: (s) => wrap("33", s),
  ok: (s) => wrap("32", s)
};
function style(enabled) {
  return enabled ? COLOUR : PLAIN;
}
function visibleWidth(s) {
  return stripAnsi(s).length;
}
function stripAnsi(s) {
  return s.replace(ANSI_PATTERN, "");
}

// src/adapters/dashboard/layout.ts
var NONE = "(none yet)";
var NEVER = "(never run)";
var DEFAULT_WIDTH = 88;
function heading(text, style2) {
  const rule = "\u2500".repeat(Math.max(visibleWidth(text), 1));
  return `${style2.bold(text)}
${style2.dim(rule)}`;
}
function subheading(text, style2) {
  return style2.bold(text);
}
function indent(text, by = 2) {
  const pad = " ".repeat(by);
  return text.split(`
`).map((line) => line.length === 0 ? line : pad + line).join(`
`);
}
function pad(text, width) {
  const gap = width - visibleWidth(text);
  return gap <= 0 ? text : text + " ".repeat(gap);
}
function padStart(text, width) {
  const gap = width - visibleWidth(text);
  return gap <= 0 ? text : " ".repeat(gap) + text;
}
function truncate(text, width) {
  const flat = text.replace(/\s+/g, " ").trim();
  if (flat.length <= width)
    return flat;
  return width <= 1 ? flat.slice(0, width) : `${flat.slice(0, width - 1)}\u2026`;
}
function table(rows, opts = {}) {
  if (rows.length === 0)
    return "";
  const gap = " ".repeat(opts.gap ?? 2);
  const right = new Set(opts.right ?? []);
  const columns = Math.max(...rows.map((r) => r.length));
  const widths = [];
  for (let c = 0;c < columns; c++) {
    widths.push(Math.max(...rows.map((r) => visibleWidth(r[c] ?? ""))));
  }
  return rows.map((row) => row.map((cell, c) => {
    const w = widths[c] ?? 0;
    if (c === row.length - 1)
      return cell;
    return right.has(c) ? padStart(cell, w) : pad(cell, w);
  }).join(gap).replace(/\s+$/, "")).join(`
`);
}
function meter(fraction, width = 10) {
  const clamped = fraction < 0 ? 0 : fraction > 1 ? 1 : fraction;
  const filled = Math.round(clamped * width);
  return "\u2588".repeat(filled) + "\u2591".repeat(width - filled);
}
function num(x, places = 2) {
  return Number.isFinite(x) ? x.toFixed(places) : "\u2014";
}
function columns(left, right, opts = {}) {
  const gap = opts.gap ?? 4;
  const total = opts.width ?? DEFAULT_WIDTH;
  const leftLines = left.split(`
`);
  const rightLines = right.split(`
`);
  const leftWidth = Math.max(...leftLines.map(visibleWidth), 0);
  const rightWidth = Math.max(...rightLines.map(visibleWidth), 0);
  if (leftWidth + gap + rightWidth > total) {
    return `${left}

${right}`;
  }
  const rows = Math.max(leftLines.length, rightLines.length);
  const out = [];
  for (let i = 0;i < rows; i++) {
    const l = leftLines[i] ?? "";
    const r = rightLines[i] ?? "";
    out.push(`${pad(l, leftWidth)}${" ".repeat(gap)}${r}`.replace(/\s+$/, ""));
  }
  return out.join(`
`);
}
function stack(...blocks) {
  return blocks.filter((b) => b !== null && b.length > 0).join(`

`);
}
function plural(n, one, many = `${one}s`) {
  return `${n} ${n === 1 ? one : many}`;
}

// src/adapters/dashboard/web/flow.ts
var NO_EVENT_OF_ITS_OWN = {
  spans: "Turn capture is silent by design \u2014 a captured turn writes no durable event, only a row in the buffer. What it did shows as the buffer's own depth, not as a line in the log.",
  physics: "Physics writes no event of its own, ever. It is arithmetic; the phase that ACTS on a verdict is what records it \u2014 so a promotion reads as sleep's line, not as physics'.",
  self: "Identity and episodes are written through the store like anything else. The one name that ever reached the log from here is historical."
};
var UNLOGGED_PATH = {};
var FLOW_NODES = [
  {
    key: "session",
    label: "SESSION",
    sub: "you and the assistant",
    what: "The live conversation in the host. Three things cross this line: the wake bundle arrives at the start, recall arrives quietly during, and the turns leave for the buffer as they happen.",
    analog: "The present moment \u2014 working memory, holding what is being said right now.",
    breaks: "A session ends absolutely. Human working memory has no boundary event; here the boundary is the most important moment in the day, because it is when the author writes.",
    x: 0.02,
    y: 0.42,
    w: 0.13,
    h: 0.15,
    accent: "teal"
  },
  {
    key: "spans",
    label: "SPANS BUFFER",
    sub: "turns, held briefly",
    what: "Every turn is captured to a buffer as it happens. Nothing here is memory yet \u2014 it is raw material with a cursor, and its only real customer is the crash fallback.",
    analog: "The few seconds of echoic hold before anything is encoded.",
    breaks: "The brain's buffer decays in seconds and cannot be replayed. This one persists on disk until a boundary claims it, which is the whole reason a crashed session can still be recovered.",
    x: 0.02,
    y: 0.68,
    w: 0.13,
    h: 0.13,
    accent: "teal"
  },
  {
    key: "remember",
    label: "REMEMBER",
    sub: "the authored door",
    what: "The front door: what the assistant itself writes at a boundary (session_end), in the moment (remember), and as the day's own chapter. The author decides what was learned; nothing here is scraped.",
    analog: "Hippocampal encoding \u2014 binding a lived experience into a durable trace while its context is still present.",
    breaks: "In humans encoding is involuntary. Here it is authored, and an author can decline to write where a hippocampus cannot. The mitigation is that the ask is ambient and its coverage is measured, not assumed.",
    x: 0.2,
    y: 0.4,
    w: 0.15,
    h: 0.17,
    accent: "cyan"
  },
  {
    key: "sweep",
    label: "CRASH SWEEP",
    sub: "the fallback, normally silent",
    what: "For the day the author never got to write. It reads the buffer of a session that crashed, chunks it, and puts each chunk through the gate battery. Its ordinary answer is 'nothing crashed'.",
    analog: "Nothing in the brain corresponds to this. It is an engineering backstop.",
    breaks: "The whole node is a named deviation: memory that recovers from a process crash is not a property biology has or needs.",
    x: 0.2,
    y: 0.76,
    w: 0.15,
    h: 0.13,
    accent: "amber"
  },
  {
    key: "encode",
    label: "ENCODE",
    sub: "secrets \xB7 precision \xB7 salience \xB7 novelty",
    what: "The bouncer. Strips secrets, refuses what is too thin to keep, scores how much this matters (relevance, feeling, predictive value) and how new it is against what is already believed. Both paths leave a durable record of what the gates did: `gate.chunk` for a swept chunk, `gate.deposit` for something the author wrote.",
    analog: "Attention selecting what is worth encoding, plus amygdala tagging that marks emotional material for preferential consolidation.",
    breaks: "The secrets gate has no biological analog \u2014 the brain has no interlock that refuses to encode a credential. It is a deliberate, non-ablatable addition.",
    x: 0.4,
    y: 0.4,
    w: 0.15,
    h: 0.17,
    accent: "amber"
  },
  {
    key: "store",
    label: "STORE",
    sub: "three boxes",
    what: "Prose markdown you can open in any editor (canonical), one small SQLite of operational state (canonical), and a cache of search indexes that can always be thrown away and rebuilt.",
    analog: "None, deliberately. This is the engineering floor the brain does not have.",
    breaks: "Exactness where the brain is reconstructive. Human memory has no separable substrate; conflating the two is how the first version ended up with canonical state spread across half a dozen sidecars.",
    x: 0.6,
    y: 0.38,
    w: 0.16,
    h: 0.21,
    accent: "cyan"
  },
  {
    key: "physics",
    label: "PHYSICS",
    sub: "one page of arithmetic",
    what: "How strong a memory is today, how fast it fades, how much a real use reinforces it, how much accumulated pressure it takes to revise a belief. No opinions, no model calls.",
    analog: "Synaptic plasticity and the forgetting curve: potentiation from use, downscaling from disuse, consolidation moving a trace from episodic to semantic.",
    breaks: "Three named deviations: identity-band memories do not decay (flashbulb memories do fade in humans); traces never blend, so there is no substrate confabulation; and only a retrieval the assistant actually USED resets the curve, where in humans every retrieval reconsolidates.",
    x: 0.6,
    y: 0.68,
    w: 0.16,
    h: 0.13,
    accent: "purple"
  },
  {
    key: "recall",
    label: "RECALL",
    sub: "cues \u2192 activation \u2192 gate",
    what: "Turns what you just said into cues, activates what they reach, and judges each candidate against this turn's own background. Most of what surfaces arrives as a footnote; rarely, one memory speaks up.",
    analog: "Cue-driven spreading activation with a relevance gate, and behavioural-relevance tagging afterwards.",
    breaks: "Surfacing is judged relative to this turn's own background distribution, not against an absolute threshold \u2014 where a design wants 'if x > threshold', suspect a flattened gradient. And only a retrieval the reply actually used reconsolidates.",
    x: 0.4,
    y: 0.12,
    w: 0.15,
    h: 0.17,
    accent: "purple"
  },
  {
    key: "associate",
    label: "ASSOCIATE",
    sub: "what fires together, wires",
    what: "Memories that come up together get an edge between them, and activation spreads along those edges at the next recall.",
    analog: "Hebbian plasticity \u2014 cells that fire together wire together \u2014 plus spreading activation through the resulting network.",
    breaks: "Credit is retrospective and graded: full only when the reply actually used the memory, weak when it surfaced unused, zero for the merely footnoted \u2014 where in humans every retrieval trains. Homeostasis is structural (an edge cap, a bounded outgoing weight) rather than metabolic.",
    x: 0.82,
    y: 0.66,
    w: 0.15,
    h: 0.13,
    accent: "teal"
  },
  {
    key: "schemas",
    label: "SCHEMAS",
    sub: "entities \xB7 beliefs \xB7 pressure",
    what: "What is believed about people and things. Entities are born by mention; each carries beliefs and current facts. A belief is revised only when accumulated pressure crosses its bar, and the challenge log survives.",
    analog: "Schema formation and semantic memory: repeated episodes abstract into a structure that new experience is compared against, which is what makes prediction error possible.",
    breaks: "Beliefs never blend into each other. Generalization is only ever an explicit, provenance-carrying revision \u2014 biology's interference and source confusion are the bugs, not the architecture.",
    x: 0.82,
    y: 0.38,
    w: 0.15,
    h: 0.17,
    accent: "purple"
  },
  {
    key: "prospective",
    label: "PROSPECTIVE",
    sub: "intentions, held",
    what: "Future commitments that resurface on their own when their moment arrives, rather than sitting in a list you have to check.",
    analog: "Time-based prospective memory \u2014 the intention that comes back by itself when the moment comes.",
    breaks: "Human prospective memory fails toward forgetting; this fails toward tact. A system that surfaces every stored commitment at first retrievability is a task queue wearing memory's clothes. Hold debts, lose deadlines.",
    x: 0.82,
    y: 0.86,
    w: 0.15,
    h: 0.11,
    accent: "amber"
  },
  {
    key: "sleep",
    label: "SLEEP",
    sub: "decay \xB7 prune \xB7 consolidate \xB7 dedup",
    what: "Housekeeping at the boundary: fade what was not used, delete at the floor, promote what has proven itself over separate days, merge duplicates, then re-render the briefing. Pure arithmetic, no model calls.",
    analog: "Systems consolidation during sleep: replay, schema integration, synaptic downscaling, and the pruning of what was never used.",
    breaks: "It runs as boundary-time micro-sleeps rather than one nightly block, because a session end is when the material is freshest and the host is idle. And it PRUNES at the floor: human forgetting is loss of access, not deletion \u2014 this deletes, loudly, on physics' verdict alone.",
    x: 0.6,
    y: 0.1,
    w: 0.16,
    h: 0.17,
    accent: "cyan"
  },
  {
    key: "wake",
    label: "WAKE",
    sub: "the briefing, waiting",
    what: "The bundle the next session opens with: who this has been, in its own words, in lanes with a byte budget the host reports. Rendered without a model.",
    analog: "Re-inhabiting yourself on waking \u2014 the self-schema you resume rather than look up.",
    breaks: "A human wakes into their self continuously. Here the briefing is composed at one moment and handed over at another, so its arrival can be verified \u2014 and is, by a sentinel.",
    x: 0.2,
    y: 0.1,
    w: 0.15,
    h: 0.17,
    accent: "cyan"
  },
  {
    key: "self",
    label: "SELF",
    sub: "identity \xB7 episodes",
    what: "The autobiography: identity elements that strength earned or you made permanent, and the episode journal written in chapters, in the first person, at the boundary.",
    analog: "Autobiographical memory and the narrative self \u2014 episodic replay feeding a stable self-schema.",
    breaks: "Humans never author their episodes; here it is a ritual, which is the authorship thesis. Identity-band memories do not decay here. And transcript-derived self-reinforcement is deliberately not copied \u2014 it is the rumination pathway, a documented bug of human cognition rather than architecture.",
    x: 0.82,
    y: 0.1,
    w: 0.15,
    h: 0.17,
    accent: "purple"
  }
];
var FLOW_EDGES = [
  { from: "session", to: "spans", label: "every turn" },
  { from: "session", to: "remember", label: "what was learned" },
  { from: "spans", to: "sweep", dotted: true, label: "only if it crashed" },
  { from: "sweep", to: "encode", dotted: true },
  { from: "remember", to: "encode" },
  { from: "encode", to: "store", label: "what got in" },
  { from: "store", to: "physics" },
  { from: "store", to: "schemas" },
  { from: "store", to: "associate" },
  { from: "store", to: "prospective" },
  { from: "store", to: "self" },
  { from: "store", to: "recall", label: "candidates" },
  { from: "associate", to: "recall", bow: 0.3, label: "spreads" },
  { from: "recall", to: "session", label: "footnotes \xB7 one loud" },
  { from: "store", to: "sleep", label: "at every boundary" },
  { from: "sleep", to: "store", bow: -0.18 },
  { from: "self", to: "wake", bow: -0.35, label: "composes" },
  { from: "sleep", to: "wake", label: "re-renders" },
  { from: "wake", to: "session", label: "at session start" }
];
var EVENT_NODE = {
  "band.promoted": "sleep",
  "band.transition": "sleep",
  "memory.pruned": "sleep",
  "memory.merged": "sleep",
  "memory.unmerged": "store",
  "gate.chunk": "encode",
  "gate.deposit": "encode",
  "sweep.gate": "sweep",
  "sweep.wake": "sweep",
  "sleep.cycle": "sleep",
  "sleep.cycle.held": "sleep",
  "sleep.log.swept": "sleep",
  "events.rolled": "sleep",
  "self.briefing": "wake",
  "self.page.revised": "wake",
  "self.page.refused": "wake",
  "self.page.writer.ran": "wake",
  "handoff.written": "wake",
  "handoff.shown": "wake",
  "handoff.refused": "wake",
  "handoff.cleared": "wake",
  "handoff.lasthere.noroom": "wake",
  "handoff.daysummary.held": "wake",
  "self.work.overflow": "wake",
  "self.project.line": "wake",
  "person.cards.shown": "wake",
  "adapter.envelope.overcap": "wake",
  "adapter.notice.dropped": "wake",
  "adapter.envelope.gave-way": "wake",
  "adapter.injection.overbudget": "wake",
  "recall.credit": "recall",
  "recall.rated": "recall",
  "associate.flush": "associate",
  "recall.decision": "recall",
  "adapter.recall": "recall",
  "adapter.semantic.lag": "recall",
  "adapter.wake.injected": "wake",
  "adapter.wake.delivered": "wake",
  "adapter.boundary": "session",
  "adapter.primacy.deliver": "session",
  "adapter.primacy.standdown": "session",
  "adapter.ask": "remember",
  "adapter.authorship.ask": "remember",
  "adapter.episode.ask": "self",
  "adapter.embed.backfill": "store",
  "adapter.spawn.refused": "sweep",
  "adapter.hook.claim.lost": "session",
  "adapter.spawn.failed": "sweep",
  "adapter.runner.failed": "sweep",
  "remember.capture.failed": "spans",
  "adapter.writeup.failed": "remember",
  "adapter.spawn.started": "sweep",
  "mcp.recall": "recall",
  "mcp.part": "sleep",
  "mcp.result.oversize": "sleep",
  "mcp.result.spilled": "sleep",
  "mcp.write": "remember",
  "prospective.fire": "prospective",
  "prospective.fire.refused": "prospective",
  "prospective.plain": "prospective",
  "prospective.plain.crossed": "prospective",
  "adapter.checkout": "session",
  "snapshot.taken": "store",
  "snapshot.failed": "store",
  "snapshot.rotated": "store",
  "journal.copy.written": "store",
  "journal.copy.failed": "store",
  "store.export": "store",
  "remember.prune": "spans",
  "coverage.owed": "spans",
  "coverage.written": "spans",
  "coverage.lapsed": "spans",
  "store.embedder.reconciled": "store",
  "revision.pressure": "schemas",
  "dream.begun": "sleep",
  "dream.changed": "sleep",
  "dream.journaled": "sleep",
  "dream.undone": "sleep",
  "dream.ask": "session",
  "band.demoted": "store",
  "physics.upgrade.census": "sleep",
  "contradiction.flagged": "schemas",
  "contradiction.settled": "schemas",
  "contradiction.undone": "schemas",
  "contradiction.held": "schemas",
  "contradiction.proposed": "schemas"
};
function nodeOf(name) {
  return EVENT_NODE[name] ?? null;
}
function findNode(key) {
  return FLOW_NODES.find((n) => n.key === key);
}
function eventsOfNode(key) {
  return Object.entries(EVENT_NODE).filter(([, node]) => node === key).map(([name]) => name);
}

// src/adapters/dashboard/web/lanes.ts
var n = (p, k) => typeof p[k] === "number" && Number.isFinite(p[k]) ? p[k] : 0;
function isSleepCheck(p) {
  if (p["reason"] !== "ran" || n(p, "failed") > 0)
    return false;
  const phases = p["phases"];
  if (!Array.isArray(phases) || phases.length === 0)
    return false;
  let clock = false;
  for (const raw of phases) {
    if (raw === null || typeof raw !== "object")
      return false;
    const ph = raw;
    if (ph["phase"] === "clock") {
      if (ph["status"] !== "ran-nothing-found")
        return false;
      clock = true;
    } else if (ph["status"] !== "did-not-run") {
      return false;
    }
  }
  return clock;
}
var LANES = {
  "gate.deposit": "home",
  "gate.chunk": "home",
  "band.promoted": "home",
  "band.transition": "home",
  "memory.pruned": "home",
  "memory.merged": "home",
  "memory.unmerged": "home",
  "revision.pressure": "home",
  "contradiction.settled": "home",
  "contradiction.flagged": "flow",
  "contradiction.undone": "flow",
  "contradiction.held": "flow",
  "contradiction.proposed": "flow",
  "recall.credit": (p) => n(p, "credited") > 0 || p["reason"] === "failed" || p["reason"] === "budget-exceeded" ? "home" : "flow",
  "journal.copy.written": "home",
  "journal.copy.failed": "home",
  "handoff.written": "home",
  "handoff.cleared": "home",
  "sleep.cycle": (p) => isSleepCheck(p) ? "flow" : "home",
  "sleep.cycle.held": "flow",
  "sleep.log.swept": "flow",
  "events.rolled": "flow",
  "prospective.fire": "home",
  "prospective.plain": "home",
  "prospective.plain.crossed": "home",
  "dream.journaled": "home",
  "dream.changed": "home",
  "dream.undone": "home",
  "band.demoted": "home",
  "dream.begun": "flow",
  "dream.ask": "flow",
  "physics.upgrade.census": "flow",
  "adapter.ask": "flow",
  "adapter.authorship.ask": "flow",
  "adapter.boundary": "flow",
  "adapter.checkout": "flow",
  "adapter.embed.backfill": "flow",
  "adapter.episode.ask": "flow",
  "adapter.primacy.deliver": "flow",
  "adapter.primacy.standdown": "flow",
  "adapter.recall": "flow",
  "adapter.runner.failed": "flow",
  "adapter.writeup.failed": "flow",
  "remember.capture.failed": "flow",
  "adapter.semantic.lag": "flow",
  "adapter.spawn.failed": "flow",
  "adapter.spawn.refused": "flow",
  "adapter.hook.claim.lost": "flow",
  "adapter.spawn.started": "flow",
  "adapter.wake.delivered": "flow",
  "adapter.wake.injected": "flow",
  "associate.flush": "flow",
  "handoff.refused": "flow",
  "handoff.lasthere.noroom": "flow",
  "handoff.daysummary.held": "flow",
  "self.work.overflow": "flow",
  "self.project.line": "flow",
  "person.cards.shown": "flow",
  "adapter.envelope.overcap": "flow",
  "adapter.notice.dropped": "flow",
  "adapter.envelope.gave-way": "flow",
  "adapter.injection.overbudget": "flow",
  "handoff.shown": "flow",
  "mcp.recall": "flow",
  "mcp.part": "flow",
  "mcp.result.oversize": "flow",
  "mcp.result.spilled": "flow",
  "mcp.write": "flow",
  "prospective.fire.refused": "flow",
  "recall.decision": "flow",
  "recall.rated": "flow",
  "remember.prune": "flow",
  "coverage.owed": "flow",
  "coverage.written": "flow",
  "coverage.lapsed": "flow",
  "self.briefing": "flow",
  "self.page.refused": "flow",
  "self.page.revised": "flow",
  "self.page.writer.ran": "flow",
  "snapshot.failed": "flow",
  "snapshot.rotated": "flow",
  "snapshot.taken": "flow",
  "store.embedder.reconciled": "flow",
  "store.export": "flow",
  "sweep.gate": "flow",
  "sweep.wake": "flow"
};
function laneOf(name, p) {
  const rule = LANES[name];
  if (rule === undefined)
    return "flow";
  return typeof rule === "function" ? rule(p) : rule;
}
function iconOf(name, p) {
  switch (name) {
    case "gate.deposit":
    case "gate.chunk":
      return "remembered";
    case "band.promoted":
    case "recall.credit":
      return "stronger";
    case "band.transition":
      return p["direction"] === "up" ? "stronger" : "faded";
    case "memory.pruned":
      return "faded";
    case "memory.merged":
    case "memory.unmerged":
    case "revision.pressure":
    case "contradiction.settled":
      return "replaced";
    case "journal.copy.written":
    case "journal.copy.failed":
      return "chapter";
    case "handoff.written":
    case "handoff.cleared":
      return "handoff";
    case "sleep.cycle":
      return isSleepCheck(p) ? null : "sleep";
    case "dream.journaled":
    case "dream.changed":
    case "dream.undone":
      return "sleep";
    case "band.demoted":
      return "faded";
    case "prospective.fire":
    case "prospective.plain":
    case "prospective.plain.crossed":
      return "reminder";
    default:
      return null;
  }
}

// src/adapters/mechanism-evidence.ts
var FOLD_SAYS = [
  "fold in a dream, memories gathered into what they add up to",
  "folds in a dream, memories gathered into what they add up to"
];
var RECENT_IDS = 3;
var WINDOW_CEILING = 50000;
var LOOKBACK = 500;
function censusesOf(m) {
  if (m.census === undefined)
    return [];
  return "key" in m.census ? [m.census] : m.census;
}
var num2 = (v) => typeof v === "number" && Number.isFinite(v) ? v : 0;
var MECHANISM_EVIDENCE = [
  {
    id: "salience",
    family: "encoding",
    build: "built",
    proofs: [
      { key: "deposit", event: "gate.deposit", sum: "accepted", says: ["memory scored as it was written", "memories scored as they were written"] },
      { key: "chunk", event: "gate.chunk", sum: "accepted", says: ["memory scored from a crash write-up", "memories scored from a crash write-up"] }
    ]
  },
  {
    id: "emotional",
    family: "encoding",
    build: "partly",
    proofs: [
      { key: "felt", event: "gate.deposit", sum: "accepted", reads: carriesFeeling, says: ["memory saved with a feeling", "memories saved with a feeling"] },
      {
        key: "feltRecalled",
        event: "recall.decision",
        where: (p) => num2(p["surfacedCount"]) + num2(p["footnoteCount"]) > 0,
        reads: carriesFeeling,
        says: ["turn brought a memory carrying a feeling to mind", "turns brought memories carrying a feeling to mind"]
      },
      { key: "moodMatched", event: "recall.decision", sum: "moodMatched", says: ["memory a matching mood brought closer", "memories a matching mood brought closer"] }
    ],
    census: {
      key: "weighted",
      count: (store, sinceDay) => store.emotionCensus({ sinceDay }).weighted,
      says: ["new memory held higher and fading slower for the feeling it carries", "new memories held higher and fading slower for the feeling they carry"]
    }
  },
  {
    id: "decay",
    family: "storage",
    build: "built",
    proofs: [
      { key: "faded", event: "band.transition", where: (p) => p["site"] === "decay" && p["direction"] !== "up", says: ["memory faded a band", "memories faded a band"] },
      { key: "pruned", event: "memory.pruned", says: ["memory exited (archived at the floor)", "memories exited (archived at the floor)"] },
      { key: "cards", event: "sleep.cycle", sum: "faded", says: ["unused card faded", "unused cards faded"] }
    ],
    census: {
      key: "belowReach",
      count: (store) => store.belowReachCount(),
      says: ["memory below reach now", "memories below reach now"]
    }
  },
  {
    id: "interference",
    family: "storage",
    build: "partly",
    proofs: [
      { key: "dreamMerged", event: "dream.changed", sum: "merge", stands: dreamStands, says: ["near-copy merged in a dream", "near-copies merged in a dream"] },
      { key: "folded", event: "dream.changed", sum: "fold", stands: dreamStands, says: FOLD_SAYS },
      { key: "flagged", event: "contradiction.flagged", says: ["pair that disagrees flagged", "pairs that disagree flagged"] },
      { key: "proposed", event: "contradiction.proposed", says: ["memory read as the newer state of an older one", "memories read as the newer state of older ones"] },
      { key: "faded", event: "contradiction.settled", where: (p) => detectedDoor(p), stands: settleStands, says: ["earlier memory faded under a newer one", "earlier memories faded under newer ones"] }
    ]
  },
  {
    id: "retrieval",
    family: "retrieval",
    build: "built",
    proofs: [
      {
        key: "turns",
        event: "recall.decision",
        where: (p) => num2(p["surfacedCount"]) + num2(p["footnoteCount"]) > 0,
        says: ["turn brought memories to mind", "turns brought memories to mind"]
      },
      { key: "lookups", event: "mcp.recall", says: ["deliberate look-up", "deliberate look-ups"] },
      { key: "credited", event: "recall.credit", sum: "credited", says: ["memory strengthened by being used", "memories strengthened by being used"] }
    ]
  },
  {
    id: "association",
    family: "retrieval",
    build: "partly",
    vital: "reached",
    vitalAfter: { livedDays: 14, others: 20 },
    proofs: [
      { key: "links", event: "associate.flush", sum: "deposited", says: ["link laid", "links laid"] },
      { key: "replayed", event: "dream.begun", sum: "replayLinks", says: ["faint link a dream's replay laid", "faint links a dream's replay laid"] },
      { key: "reached", event: "recall.decision", sum: "linksReached", says: ["memory a link brought to mind", "memories links brought to mind"] }
    ]
  },
  {
    id: "prospective",
    family: "retrieval",
    build: "built",
    proofs: [
      { key: "plain", event: "prospective.plain", says: ["reminder said plainly", "reminders said plainly"] },
      { key: "quiet", event: "prospective.fire", says: ["reminder came back as a quiet footnote", "reminders came back as quiet footnotes"] }
    ],
    held: {
      count: (store) => store.datedMemories("0001-01-01", "9999-12-31").length,
      says: ["dated memory held", "dated memories held"],
      none: "Nothing dated yet: a note or a memory given a date comes back around that day."
    },
    today: true
  },
  {
    id: "consolidation",
    family: "transformation",
    build: "built",
    proofs: [
      { key: "promoted", event: "band.promoted", says: ["memory became core", "memories became core"] },
      { key: "merged", event: "memory.merged", says: ["exact copy merged into the one already held", "exact copies merged into the ones already held"] },
      { key: "dreamMerged", event: "dream.changed", sum: "merge", stands: dreamStands, says: ["near-copy merged in a dream", "near-copies merged in a dream"] },
      { key: "folded", event: "dream.changed", sum: "fold", stands: dreamStands, says: FOLD_SAYS },
      { key: "rose", event: "band.transition", where: (p) => rose(p), says: ["memory rose a band", "memories rose a band"] }
    ],
    census: {
      key: "returns",
      count: (store, sinceDay) => {
        const r = store.returnCounts({ sinceDay });
        return r.awake + r.dream + r.reflection;
      },
      says: ["return that will make a memory fade more slowly", "returns that will make memories fade more slowly"]
    },
    schedule: "consolidate"
  },
  {
    id: "dreaming",
    family: "transformation",
    build: "built",
    proofs: [
      { key: "dreams", event: "dream.journaled", stands: dreamStands, says: ["dream", "dreams"] },
      {
        key: "changes",
        event: "dream.changed",
        sum: "applied",
        less: ["nominate-core"],
        stands: dreamStands,
        says: ["change a dream made", "changes dreams made"]
      },
      { key: "suggestions", event: "dream.changed", sum: "nominate-core", stands: dreamStands, says: ["core suggestion", "core suggestions"] }
    ],
    census: {
      key: "reflections",
      count: (store, sinceDay) => store.reflections({ limit: 500 }).filter((r) => r.state === "reflected" && r.day >= sinceDay).length,
      says: ["reflection after a dream", "reflections after dreams"]
    }
  },
  {
    id: "reconsolidation",
    family: "transformation",
    build: "built",
    proofs: [
      { key: "pressure", event: "revision.pressure", says: ["correction weighed against an old memory", "corrections weighed against old memories"] },
      { key: "settled", event: "contradiction.settled", where: (p) => !detectedDoor(p) && !dreamSettle(p), stands: settleStands, says: ["contradiction settled", "contradictions settled"] }
    ]
  },
  {
    id: "episodic-semantic",
    family: "transformation",
    build: "partly",
    proofs: [{ key: "gist", event: "dream.changed", sum: "gist", stands: dreamStands, says: ["pattern dreamed into a memory of its own", "patterns dreamed into memories of their own"] }]
  },
  {
    id: "schema",
    family: "transformation",
    build: "built",
    proofs: [],
    census: [
      {
        key: "born",
        count: (store, sinceDay) => beliefRows(store).filter((r) => r.route !== "dream" && r.route !== "migrated" && r.bornDay >= sinceDay).length,
        says: ["belief formed", "beliefs formed"]
      },
      {
        key: "adopted",
        count: (store, sinceDay) => beliefRows(store).filter((r) => r.route === "dream" && r.bornDay >= sinceDay).length,
        says: ["belief adopted from a dream", "beliefs adopted from a dream"]
      },
      {
        key: "support",
        count: (store, sinceDay) => filings(store, "support", sinceDay),
        says: ["memory filed as support for a belief", "memories filed as support for beliefs"]
      },
      {
        key: "contrary",
        count: (store, sinceDay) => filings(store, "contrary", sinceDay),
        says: ["memory filed against a belief", "memories filed against beliefs"]
      }
    ],
    held: {
      count: (store) => beliefRows(store).length,
      says: ["belief held", "beliefs held"],
      none: "No beliefs yet: the night's reflection forms one when lived memories back it."
    }
  }
];
var FELT_EVENTS = new Set(MECHANISM_EVIDENCE.flatMap((m) => m.proofs.filter((p) => p.reads !== undefined).map((p) => p.event)));
function payloadOf(row) {
  if (row.payload === null)
    return {};
  try {
    const v = JSON.parse(row.payload);
    return v !== null && typeof v === "object" && !Array.isArray(v) ? v : {};
  } catch {
    return {};
  }
}
function firingKey(row) {
  return row.name.startsWith("dream.") && row.ref !== null ? `dream:${row.ref}` : `seq:${row.seq}`;
}
function counted(proof, row, store) {
  const p = payloadOf(row);
  const n2 = amount(proof, p);
  if (n2 <= 0)
    return n2;
  if (proof.reads !== undefined) {
    try {
      if (!proof.reads(store, p))
        return 0;
    } catch {
      return 0;
    }
  }
  if (proof.stands === undefined)
    return n2;
  try {
    return proof.stands(store, row) ? n2 : 0;
  } catch {
    return n2;
  }
}
function memoryIdsOf(p) {
  const out = [];
  if (typeof p["memoryId"] === "string")
    out.push(p["memoryId"]);
  for (const key of ["surfaced", "footnotes"]) {
    const list = p[key];
    if (!Array.isArray(list))
      continue;
    for (const item of list) {
      const id = item !== null && typeof item === "object" ? item.id : item;
      if (typeof id === "string" && !out.includes(id))
        out.push(id);
    }
  }
  return out;
}
var FELT_SCOPES = new WeakMap;
function feltScope(store, fn) {
  if (FELT_SCOPES.has(store))
    return fn();
  FELT_SCOPES.set(store, new Map);
  try {
    return fn();
  } finally {
    FELT_SCOPES.delete(store);
  }
}
function primeFelt(store, rows) {
  const known = FELT_SCOPES.get(store);
  if (known === undefined)
    return;
  const ids = new Set;
  for (const row of rows) {
    if (!FELT_EVENTS.has(row.name))
      continue;
    for (const id of memoryIdsOf(payloadOf(row)))
      if (!known.has(id))
        ids.add(id);
  }
  try {
    readFelt(store, known, [...ids]);
  } catch {}
}
function readFelt(store, into, ids) {
  if (ids.length === 0)
    return;
  const on = store.feelingsOn(ids);
  for (const id of ids)
    into.set(id, on.get(id) ?? []);
}
function feltOn(store, p) {
  const ids = memoryIdsOf(p);
  if (ids.length === 0)
    return [];
  const known = FELT_SCOPES.get(store) ?? new Map;
  readFelt(store, known, ids.filter((id) => !known.has(id)));
  return ids.flatMap((id) => {
    const feelings = known.get(id) ?? [];
    return feelings.length > 0 ? [{ id, feelings }] : [];
  });
}
function carriesFeeling(store, p) {
  return feltOn(store, p).length > 0;
}
function beliefRows(store) {
  if (!store.hasColumn("memories", "birth_route"))
    return [];
  const out = [];
  for (const id of store.list({ type: "schema", archived: false })) {
    const row = store.row(id);
    if (row === undefined || row.birth_route === null || row.birth_route === undefined)
      continue;
    out.push({ id, route: row.birth_route, bornDay: row.birth_day });
  }
  return out;
}
function filings(store, stance, sinceDay) {
  let n2 = 0;
  for (const b of beliefRows(store))
    for (const r of store.supportOf(b.id))
      if (r.stance === stance && r.day >= sinceDay)
        n2 += 1;
  return n2;
}
function detectedDoor(p) {
  return p["source"] === "slot" || p["source"] === "retell";
}
function dreamSettle(p) {
  return p["source"] === "dream-merge" || p["source"] === "fold";
}
function rose(p) {
  return p["direction"] === "up" && p["to"] !== "identity" && p["cause"] !== "promoted" && p["cause"] !== "recurve";
}
function settleStands(store, row) {
  return row.ref === null || store.contradiction(row.ref)?.state === "settled";
}
function dreamStands(store, row) {
  return row.ref === null || store.dream(row.ref)?.state !== "undone";
}
function amount(proof, p) {
  if (proof.where !== undefined && !proof.where(p))
    return 0;
  if (proof.sum === undefined)
    return 1;
  let v = num2(p[proof.sum]);
  for (const f of proof.less ?? [])
    v -= num2(p[f]);
  return v > 0 ? v : 0;
}
function scheduleOf(store, phase, today) {
  const cadence = cadenceFor(phase);
  let lastRanDay = null;
  try {
    const m = readMarker(store, phase);
    if (m.health === "ok" && m.day !== MARKER_UNSET)
      lastRanDay = m.day;
  } catch {
    lastRanDay = null;
  }
  if (lastRanDay === null)
    return { phase, cadence, lastRanDay, nextInDays: 0, onTime: false };
  const nextInDays = Math.max(0, lastRanDay + cadence - today);
  return { phase, cadence, lastRanDay, nextInDays, onTime: today - lastRanDay <= cadence };
}
function mechanismEvidence(store, window) {
  return feltScope(store, () => judge(store, window));
}
function judge(store, window) {
  const contains = window.contains ?? ((row) => row.day >= window.sinceDay);
  const isToday = window.isToday ?? ((row) => row.day === window.today);
  let truncated = false;
  const windowRows = new Map;
  const rowsFor = (name) => {
    let rows = windowRows.get(name);
    if (rows === undefined) {
      const read = store.eventLog({ name, sinceDay: window.sinceDay, limit: WINDOW_CEILING, order: "desc" });
      if (read.length >= WINDOW_CEILING)
        truncated = true;
      rows = read.filter(contains);
      primeFelt(store, rows);
      windowRows.set(name, rows);
    }
    return rows;
  };
  const verdicts = MECHANISM_EVIDENCE.map((m) => {
    const empty = { id: m.id, family: m.family, build: m.build };
    if (m.build === "not") {
      return { ...empty, fired: false, parts: [], events: [], today: null, firedToday: null, held: null, lastFiredDay: null, schedule: null };
    }
    const parts = [];
    const backing = [];
    let today = 0;
    const firedToday = new Set;
    for (const proof of m.proofs) {
      let total = 0;
      for (const row of rowsFor(proof.event)) {
        const n2 = counted(proof, row, store);
        if (n2 > 0) {
          total += n2;
          backing.push(row);
          if (row.day === window.today)
            today += n2;
          if (isToday(row))
            firedToday.add(firingKey(row));
        }
      }
      parts.push({ key: proof.key, count: total, says: proof.says });
    }
    for (const c of censusesOf(m)) {
      let count = 0;
      try {
        count = c.count(store, window.censusSinceDay ?? window.sinceDay);
      } catch {}
      parts.push({ key: c.key, count, says: c.says });
    }
    let held = null;
    if (m.held !== undefined) {
      try {
        held = m.held.count(store);
      } catch {
        held = null;
      }
    }
    const anyPart = parts.some((p) => p.count > 0);
    const vitalCount = m.vital === undefined ? null : parts.find((p) => p.key === m.vital)?.count ?? 0;
    const without = anyPart && vitalCount === 0 ? m.vital : undefined;
    const others = parts.reduce((t, p) => t + (p.key === m.vital ? 0 : p.count), 0);
    const mature = m.vitalAfter === undefined || window.today >= m.vitalAfter.livedDays && others >= m.vitalAfter.others;
    const starved = without !== undefined && mature ? without : undefined;
    const young = without !== undefined && !mature ? without : undefined;
    const fired = anyPart && without === undefined;
    const events = backing.sort((a, b) => b.seq - a.seq).slice(0, RECENT_IDS).map((r) => r.seq);
    let lastFiredDay = null;
    if (!fired) {
      for (const proof of m.proofs) {
        const rows = store.eventLog({ name: proof.event, order: "desc", limit: LOOKBACK });
        if (proof.reads !== undefined)
          primeFelt(store, rows);
        for (const row of rows) {
          if (counted(proof, row, store) > 0) {
            if (lastFiredDay === null || row.day > lastFiredDay)
              lastFiredDay = row.day;
            break;
          }
        }
      }
    }
    return {
      ...empty,
      fired,
      parts,
      events,
      today: m.today === true ? today : null,
      firedToday: firedToday.size,
      held,
      lastFiredDay,
      schedule: m.schedule === undefined ? null : scheduleOf(store, m.schedule, window.today),
      ...starved === undefined ? {} : { starved },
      ...young === undefined ? {} : { young }
    };
  });
  return { verdicts, truncated };
}

// src/adapters/dashboard/resolve.ts
var ABSENCE = {
  unknown: "[no longer at this address]",
  removed: "[removed by you]",
  held: "[deleted in chat \u2014 being erased]",
  dangling: "[a forwarding address with nothing at the end]",
  broken: "[a forwarding loop]",
  unreadable: "[here, but unreadable]",
  none: "[nothing named]"
};
var TEXT_WIDTH = 64;
var FLOAT_PLACES = 3;
function gistOf(doc, width = TEXT_WIDTH) {
  if (typeof doc.title === "string" && doc.title.trim().length > 0) {
    return truncate(doc.title, width);
  }
  const firstProse = doc.body.split(`
`).map((l) => l.trim()).find((l) => l.length > 0 && !l.startsWith("#"));
  return truncate(firstProse ?? doc.body, width);
}
function errCode(err) {
  return err instanceof StoreError ? err.code : "UNREADABLE";
}
function requireHere(store, id) {
  if (store.row(id) === undefined)
    throw new StoreError("ID_UNKNOWN", { id });
  return id;
}
function resolveRef(store, id, widthOrOpts = TEXT_WIDTH) {
  const opts = typeof widthOrOpts === "number" ? { width: widthOrOpts } : widthOrOpts;
  const width = opts.width ?? TEXT_WIDTH;
  const follow = opts.follow !== false;
  if (typeof id !== "string" || id.trim().length === 0) {
    return { id: "", headId: null, state: "none", present: false, text: null, label: ABSENCE.none };
  }
  let headId;
  try {
    headId = follow ? store.resolve(id) : requireHere(store, id);
  } catch (err) {
    const code = errCode(err);
    const state2 = code === "ID_UNKNOWN" ? "unknown" : code === "ID_DANGLING" ? "dangling" : code === "ID_CYCLE" || code === "ID_CHAIN_TOO_DEEP" ? "broken" : "unreadable";
    return {
      id,
      headId: null,
      state: state2,
      present: false,
      text: null,
      label: `${ABSENCE[state2]} ${id}`
    };
  }
  let doc;
  try {
    doc = store.readProse(headId);
  } catch (err) {
    const removed = errCode(err) === "REMOVED";
    const held = removed ? heldLabel(store, headId) : null;
    const state2 = held !== null ? "held" : removed ? "removed" : "unreadable";
    return {
      id,
      headId,
      state: state2,
      present: false,
      text: null,
      label: `${held ?? ABSENCE[state2]} ${id}`
    };
  }
  const row = store.row(headId);
  const text = gistOf(doc, width);
  const forwarded = headId !== id;
  const state = forwarded ? "superseded" : row?.archived === 1 ? "archived" : "live";
  const label = forwarded ? `"${text}" [${headId}, was ${id}]` : state === "archived" ? `"${text}" [${id}, archived: ${row?.archived_reason ?? "no reason recorded"}]` : `"${text}" [${id}]`;
  return { id, headId, state, present: true, text, label };
}
function heldLabel(store, id) {
  try {
    const row = store.row(id);
    const of = row === undefined ? null : earlierHandoffOf(row);
    const hold = store.holdState(id) ?? (of === null ? null : store.holdState(of));
    if (hold === null)
      return null;
    if (hold.claims > 0)
      return ABSENCE.held;
    const when = localClock(hold.at + REMOVAL_HOLD_MS, store.zone());
    return when === "" ? ABSENCE.held : `[deleted in chat \u2014 erased after ${when}]`;
  } catch {
    return null;
  }
}
var ID_SHAPE = /^(?:mem|epi|sch)_[0-9a-z]+$/;
function looksLikeId(value) {
  return typeof value === "string" && ID_SHAPE.test(value);
}
function resolvePayload(store, payload, width = 40) {
  return Object.entries(payload).map(([key, value]) => {
    if (looksLikeId(value))
      return { key, value: resolveRef(store, value, width).label };
    if (value === null)
      return { key, value: "null" };
    if (typeof value === "number") {
      return { key, value: Number.isInteger(value) ? String(value) : value.toFixed(FLOAT_PLACES) };
    }
    if (typeof value === "object")
      return { key, value: JSON.stringify(value) };
    return { key, value: String(value) };
  });
}

// src/adapters/dashboard/web/reveal.ts
function revealed(ref) {
  const present = ref.present && ref.headId !== null;
  return {
    id: ref.id,
    headId: ref.headId,
    state: ref.state,
    present,
    text: present ? ref.text : null,
    label: ref.label
  };
}
function reveal(store, id, width = 64) {
  return revealed(resolveRef(store, id, width));
}
function revealHere(store, id, width = 64) {
  return revealed(resolveRef(store, id, { width, follow: false }));
}
function shortOf(store, id, width = 56) {
  const r = reveal(store, id, width);
  return r.text ?? r.label;
}
function revealPayload(store, payload, width = 40) {
  return resolvePayload(store, payload, width);
}
function gistOfDoc(doc, width = 64) {
  return { text: gistOf(doc, width) };
}

// src/adapters/dashboard/web/views/memory-words.ts
function repeatsOf(row) {
  const rule = recurrenceOfRow(row);
  if (rule === null || row.event_date === null)
    return null;
  const words = readableRecurrence(row.event_date, rule);
  return words === "" ? null : words;
}
function isChapterMemory(row) {
  if (row.type !== "memory")
    return false;
  if (row.source === "episode")
    return true;
  if (!row.meta.includes("episodeId"))
    return false;
  try {
    return typeof JSON.parse(row.meta)["episodeId"] === "string";
  } catch {
    return false;
  }
}
var LEAD_DATE = /^(\d{4})-(\d{2})-(\d{2})(?:[ \t]*[:,\u2014\u2013-][ \t]*|[ \t]+)(?=\S)/;
function liftDate(text) {
  const m = LEAD_DATE.exec(text);
  if (m === null)
    return { date: null, rest: text };
  const [, y, mo, d] = m;
  const month = Number(mo);
  const day = Number(d);
  if (month < 1 || month > 12 || day < 1 || day > 31)
    return { date: null, rest: text };
  const rest = text.slice(m[0].length);
  return { date: `${y}-${mo}-${d}`, rest: rest.charAt(0).toUpperCase() + rest.slice(1) };
}
var MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
function chapterDate(written) {
  if (written === null)
    return null;
  const m = /^[A-Za-z]{3} (\d{1,2}) ([A-Za-z]{3}) (\d{4})$/.exec(written.trim());
  if (m === null)
    return null;
  const month = MONTHS.indexOf((m[2] ?? "").toLowerCase());
  if (month < 0)
    return null;
  return `${m[3]}-${String(month + 1).padStart(2, "0")}-${String(Number(m[1])).padStart(2, "0")}`;
}
var DAY = /^\d{4}-\d{2}-\d{2}$/;
function shownOf(body, opts) {
  const recorded = DAY.test(opts.learnedOn) ? opts.learnedOn : null;
  const fallback = { date: recorded, dateFrom: recorded === null ? null : "recorded" };
  if (opts.absent)
    return { text: opts.absentLabel ?? "", ...fallback };
  let words = body;
  let fromChapter = null;
  if (opts.chapter) {
    const lead = readChapterLead(body);
    words = lead.rest;
    fromChapter = chapterDate(lead.date);
  }
  let flat = words.split(`
`).map((l) => l.trim()).filter((l) => l.length > 0 && !l.startsWith("#")).join(" ").replace(/\s+/g, " ").trim();
  if (opts.chapter) {
    const bare = stripChapterLead(flat);
    flat = bare.rest;
    fromChapter ??= bare.date;
    if (fromChapter === null && typeof opts.chapterDay === "string" && DAY.test(opts.chapterDay))
      fromChapter = opts.chapterDay;
  }
  const lifted = liftDate(flat);
  const width = opts.width ?? 320;
  const text = lifted.rest.length > width ? `${lifted.rest.slice(0, width - 1).trimEnd()}\u2026` : lifted.rest;
  if (lifted.date !== null)
    return { text, date: lifted.date, dateFrom: "text" };
  if (fromChapter !== null)
    return { text, date: fromChapter, dateFrom: "chapter" };
  return { text, ...fallback };
}
var BARE_LEAD = /^(?:chapter[ \t]+\d+[ \t]*[\u2014\u2013-][ \t]*)?(?:([A-Za-z]{3} \d{1,2} [A-Za-z]{3} \d{4})[ \t]*\u00B7[ \t]*)?(?:[A-Za-z0-9][A-Za-z0-9._:[\]-]*[ \t]*\u00B7[ \t]*)?lived day[ \t]+\d+[ \t]*/i;
function stripChapterLead(text) {
  const m = BARE_LEAD.exec(text);
  if (m === null)
    return { rest: text, date: null };
  return { rest: text.slice(m[0].length).trimStart(), date: chapterDate(m[1] ?? null) };
}
function firstSentence(text, width = 240) {
  const m = /^(.{12,}?[.!?])(?=\s|$)/.exec(text);
  if (m !== null && m[1] !== undefined && m[1].length <= width)
    return m[1];
  return text.length > width ? `${text.slice(0, width - 1).trimEnd()}\u2026` : text;
}
function feelingsShown(store, id) {
  let rows;
  try {
    rows = store.feelingsFor(id);
  } catch {
    return [];
  }
  return rows.map(shownFeeling);
}
function shownFeeling(f) {
  return {
    core: f.core,
    word: f.emotion === "other" ? f.other_word ?? "other" : wheelEntry(f.emotion)?.word ?? f.emotion,
    whose: f.whose,
    strength: f.strength
  };
}

// src/adapters/dashboard/web/shared/dates.js
var MONTHS2 = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
var WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
function ordinal(n2) {
  const tens = n2 % 100;
  const end = tens >= 11 && tens <= 13 ? "th" : ["th", "st", "nd", "rd"][n2 % 10] || "th";
  return n2 + end;
}
function dateWords(iso, opts = {}) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ""));
  if (!m)
    return null;
  const y = Number(m[1]), mo = Number(m[2]), d = Number(m[3]);
  if (mo < 1 || mo > 12 || d < 1 || d > 31)
    return null;
  const year = opts.year === undefined ? y !== new Date().getFullYear() : opts.year;
  return (opts.weekday ? WEEKDAYS[new Date(Date.UTC(y, mo - 1, d)).getUTCDay()] + ", " : "") + MONTHS2[mo - 1] + " " + ordinal(d) + (year ? ", " + y : "");
}
function dateOr(value, opts) {
  return dateWords(value, opts) || String(value || "");
}

// src/adapters/dashboard/web/narrate.ts
var NOMINATION_CAVEAT = "nothing acts on these yet";
var calm = (text) => ({ text, tone: "calm" });
var notable = (text) => ({ text, tone: "notable" });
var amber = (text) => ({ text, tone: "amber" });
function refusalsOf(t) {
  const v = t.p["refusals"];
  if (v === null || typeof v !== "object" || Array.isArray(v))
    return null;
  const out = {};
  for (const [k, x] of Object.entries(v)) {
    if (typeof x === "number" && Number.isFinite(x))
      out[k] = x;
  }
  return out;
}
var UNNAMEABLE_VERDICTS = [];
function topBlocked(t) {
  const v = t.p["blockedBy"];
  if (v === null || typeof v !== "object" || Array.isArray(v))
    return { total: 0, named: [] };
  const pairs = Object.entries(v).filter((e) => typeof e[1] === "number" && e[1] > 0);
  const total = pairs.reduce((sum, [, n2]) => sum + n2, 0);
  const named = pairs.filter(([reason]) => !UNNAMEABLE_VERDICTS.includes(reason)).sort((a, b) => b[1] === a[1] ? a[0] < b[0] ? -1 : 1 : b[1] - a[1]);
  return { total, named };
}
function n2(t, key) {
  const v = t.p[key];
  return typeof v === "number" && Number.isFinite(v) ? v : null;
}
function supportDays(t, fallback) {
  const sup = t.p["support"];
  const v = typeof sup === "object" && sup !== null ? sup["days"] : undefined;
  return typeof v === "number" && Number.isFinite(v) ? v : fallback;
}
function s(t, key) {
  const v = t.p[key];
  return typeof v === "string" && v.length > 0 ? v : null;
}
function subject(t, id) {
  const target = id ?? t.row.ref;
  const r = reveal(t.store, target, 84);
  if (r.text !== null)
    return `\u201C${r.text}\u201D`;
  return r.label;
}
function subjectHere(t) {
  const r = revealHere(t.store, t.row.ref, 84);
  return r.text === null ? r.label : `\u201C${r.text}\u201D`;
}
function idsIn(t, key) {
  const v = t.p[key];
  if (!Array.isArray(v))
    return [];
  const out = [];
  for (const item of v) {
    if (typeof item === "string")
      out.push(item);
    else if (item !== null && typeof item === "object" && typeof item.id === "string") {
      out.push(item.id);
    }
  }
  return out;
}
function phaseNames(t, status) {
  const v = t.p["phases"];
  if (!Array.isArray(v))
    return "unnamed";
  const names = [];
  for (const item of v) {
    if (item === null || typeof item !== "object")
      continue;
    const p = item;
    if (p.status === status && typeof p.phase === "string")
      names.push(p.phase);
  }
  return names.length === 0 ? "unnamed" : names.join(", ");
}
function nameSome(t, ids, cap = 2) {
  const named = ids.slice(0, cap).map((id) => `\u201C${shortOf(t.store, id, 62)}\u201D`);
  const rest = ids.length - named.length;
  const head = named.length === 2 ? `${named[0]} and ${named[1]}` : named[0] ?? "";
  if (rest <= 0)
    return head;
  return `${head} and ${rest} more`;
}
var NARRATORS = {
  "band.promoted": (t) => {
    const lane = s(t, "lane");
    const days = n2(t, "returnDays") ?? n2(t, "reinforcedDays") ?? 0;
    return notable(lane === "fast" ? `${subject(t)} became core \u2014 it was strongly felt, and it came back after a gap.` : lane === "slow" ? `${subject(t)} became core \u2014 it kept coming back, on ${days} separate days over weeks.` : lane === "support" ? `${subject(t)} became core \u2014 it kept coming back, from separate moments, on ${supportDays(t, days)} lived ${supportDays(t, days) === 1 ? "day" : "days"}.` : `${subject(t)} crossed into identity \u2014 it had been in real use on ${days} separate days.`);
  },
  "band.demoted": (t) => notable(`You sent ${subject(t)} back out of the core, to fade like any other memory from today.`),
  "physics.upgrade.census": (t) => {
    const down = n2(t, "bandDown") ?? 0;
    const sooner = n2(t, "pruneSooner") ?? 0;
    const checked = n2(t, "checked") ?? 0;
    const line = `After the v8 upgrade I measured ${checked} memories by the old arithmetic and the new: ${down} moved down a band, ${sooner} would be let go sooner.`;
    return down + sooner === 0 ? calm(line) : amber(line);
  },
  "dream.begun": (t) => {
    const waiting = n2(t, "waiting") ?? 0;
    const agedOut = n2(t, "agedOut") ?? 0;
    const carried = n2(t, "carried") ?? 0;
    const atLeast = (k) => t.p[k] === true ? "at least " : "";
    const tail = [
      waiting > 0 ? `${atLeast("readCapped")}${waiting} more ${waiting === 1 ? "waits" : "wait"} for the next night` : "",
      agedOut > 0 ? `${atLeast("agedOutAtLeast")}${agedOut} left the queue undreamed and will fade as usual` : "",
      carried > 0 ? `${carried} ${carried === 1 ? "is a part" : "are parts"} of a fold the last night could not make, carried` : ""
    ].filter((x) => x !== "");
    return calm(`I began to dream, over ${n2(t, "fresh") ?? 0} new memories and ${n2(t, "shown") ?? 0} in all.${tail.length > 0 ? ` ${tail.join("; ").replace(/^a/, "A")}.` : ""}`);
  },
  "dream.changed": (t) => {
    const kinds = ["merge", "fold", "link", "replayed", "gist", "contradiction", "feeling-now"].map((k) => [k, n2(t, k) ?? 0]).filter(([, v]) => v > 0).map(([k, v]) => `${v} ${k}`);
    const nominated = n2(t, "nominate-core") ?? 0;
    const changed = Math.max(0, (n2(t, "applied") ?? 0) - nominated);
    const suggested = nominated === 0 ? "" : ` It suggested ${nominated} ${nominated === 1 ? "memory" : "memories"} for the core \u2014 ${NOMINATION_CAVEAT}.`;
    return calm(`In a dream I changed ${changed} ${changed === 1 ? "thing" : "things"}${kinds.length > 0 ? ` (${kinds.join(", ")})` : ""}${(n2(t, "refused") ?? 0) > 0 ? `; ${n2(t, "refused") ?? 0} were refused` : ""}.${suggested}`);
  },
  "dream.journaled": () => notable("I woke from a dream and wrote it in the dream journal."),
  "dream.undone": (t) => notable(`You undid a dream \u2014 ${n2(t, "reversed") ?? 0} of its changes were put back.`),
  "dream.ask": (t) => {
    switch (s(t, "state")) {
      case "declined":
        return calm("You said not today to a dream.");
      case "launched":
        return calm("I started the nightly run in the background: day's end, a dream, a reflection.");
      case "relaunched":
        return calm("My last run was cut off, so I started it again.");
      case "setting":
        return notable(`Dreaming was set to ${s(t, "setting") ?? "a new setting"}${s(t, "before") === null ? "" : ` (it was ${s(t, "before") ?? ""})`}.`);
      default:
        return calm("I asked whether I could dream.");
    }
  },
  "band.transition": (t) => {
    const [, FROM_FIELD, TO_FIELD, DIRECTION_FIELD] = BAND_TRANSITION_FIELDS;
    const dir = s(t, DIRECTION_FIELD);
    const wasBand = s(t, FROM_FIELD) ?? "somewhere";
    const nowBand = s(t, TO_FIELD) ?? "somewhere";
    return dir === "down" ? calm(`${subject(t)} settled back from ${wasBand} to ${nowBand}. This is what forgetting looks like when it is working.`) : notable(`${subject(t)} moved up from ${wasBand} to ${nowBand} \u2014 it has been proving itself.`);
  },
  "memory.pruned": (t) => calm(`I let go of ${subject(t)} at the floor \u2014 born on day ${n2(t, "birthDay") ?? 0}, used ${n2(t, "uses") ?? 0} times, down to ${num(n2(t, "strength") ?? 0)}.`),
  "memory.merged": (t) => calm(`${subject(t, s(t, "candidateId"))} was the same thing I already held; I merged it into ${subject(t, s(t, "originalId"))}.`),
  "memory.unmerged": (t) => {
    const original = s(t, "originalId");
    return notable(original === null ? `You put ${subject(t, s(t, "candidateId"))} back: a merge had archived it, and it should never have been a duplicate.` : `You put ${subject(t, s(t, "candidateId"))} back \u2014 a merge had folded it into ${subject(t, original)}, and it should never have been a duplicate. The use that merge credited stands.`);
  },
  "gate.chunk": (t) => {
    const proposals = n2(t, "proposals") ?? 0;
    const accepted = n2(t, "accepted") ?? 0;
    const fully = t.p["fullyGated"] === true;
    if (fully) {
      return amber(`The gate refused a whole chunk: ${proposals} proposals in, nothing kept. Worth knowing why.`);
    }
    return calm(`A swept chunk met the gate battery \u2014 ${proposals} proposals looked at, ${accepted} kept.`);
  },
  "gate.deposit": (t) => {
    const accepted = n2(t, "accepted") === 1;
    const gates = Array.isArray(t.p["gates"]) ? t.p["gates"] : [];
    const acted = gates.filter((g) => g.status !== "clear" && g.status !== "not-invoked").map((g) => String(g.gate));
    if (!accepted) {
      const refusers = gates.filter((g) => g.status === "rejected").map((g) => String(g.gate));
      const blocked = Array.isArray(t.p["blockedBy"]) ? t.p["blockedBy"] : [];
      const why = blocked.length > 0 ? blocked.map(String).join(", ") : "no reason recorded";
      const by = refusers.length > 0 ? `${refusers.join(", ")} gate` : "battery";
      return amber(`I tried to write something down and the ${by} refused it \u2014 ${why}.`);
    }
    if (t.p["memoryId"] === null) {
      return amber("The gate passed something I meant to keep, and the write did not land.");
    }
    if (acted.length === 0) {
      return calm("I wrote something down and every gate was clear.");
    }
    return calm(`I wrote something down; the ${acted.join(", ")} gate acted on it first, and it was kept.`);
  },
  "adapter.spawn.refused": (t) => {
    const reason = String(t.p["reason"] ?? "unnamed");
    const count = n2(t, "count") ?? 1;
    return amber(`My background worker did not start: ${reason}${count > 1 ? `, ${String(count)} times running` : ""}. The sleep cycle, the flush and the crash fallback all ride on it.`);
  },
  "adapter.spawn.failed": (t) => amber(`My background worker could not be started at all \u2014 the system said ${String(t.p["code"] ?? "nothing")}.`),
  "adapter.runner.failed": (t) => amber(`My background worker opened the store and then failed at ${String(t.p["step"] ?? "an unnamed step")} (${String(t.p["code"] ?? "no code")}).`),
  "adapter.hook.claim.lost": (t) => amber(`Two Counterparts installs ran the same ${String(t.p["hook"] ?? "hook")} at once; the ${String(t.p["lost"] ?? "second")} one found it already taken and said nothing, so nothing reached the session twice. Keeping one install stops the doubling.`),
  "adapter.writeup.failed": (t) => amber(`A session started and I could not hand it the pointer to an earlier session's write-up (${String(t.p["code"] ?? "no code")}). The next session start tries again.`),
  "remember.capture.failed": (t) => amber(`I could not keep a turn's words for its write-up \u2014 ${String(t.p["site"] ?? "the capture")} failed (${String(t.p["code"] ?? "no code")}). The next boundary reads the same turns again.`),
  "adapter.checkout": (t) => {
    const reason = s(t, "reason") ?? "unnamed";
    const where = `${s(t, "branch") ?? "a detached HEAD"}@${s(t, "head") ?? "?"}`;
    const dirty = n2(t, "dirty") ?? 0;
    if (reason === "master")
      return calm(`I started at origin/master (${where}), with a clean tree.`);
    if (reason === "behind") {
      return amber(`I started ${String(n2(t, "behindBy") ?? 0)} commits behind origin/master (${where}) \u2014 the merge had landed and this checkout had not moved.`);
    }
    return amber(`I started on ${where}${dirty > 0 ? `, ${String(dirty)} tracked file${dirty === 1 ? "" : "s"} modified` : ""} \u2014 not origin/master. Whatever is checked out there is what ran.`);
  },
  "recall.credit": (t) => {
    const credited = n2(t, "credited") ?? 0;
    const expanded = n2(t, "expanded") ?? 0;
    const quoted = n2(t, "quoted") ?? 0;
    const reason = s(t, "reason");
    if (reason === "failed") {
      return amber(`A session ended and I could not decide which memories its replies had used (${s(t, "code") ?? "no code"}); nothing was credited.`);
    }
    if (reason === "budget-exceeded") {
      return amber(`A session ended and I ran out of time deciding what its replies had used: ${credited} credited, ${n2(t, "skippedForBudget") ?? 0} never compared.`);
    }
    if (credited > 0) {
      return notable(`A session ended and ${credited} ${credited === 1 ? "memory" : "memories"} it actually used got stronger (${expanded} expanded, ${quoted} quoted).`);
    }
    return calm("A session ended; its replies used nothing I had brought to mind, so nothing got stronger.");
  },
  "recall.rated": (t) => {
    const rated = n2(t, "ratingsTotal") ?? 0;
    return calm(`A session scored ${String(rated)} ${rated === 1 ? "memory" : "memories"} it was shown, 0 to 3; recorded only, nothing changed.`);
  },
  "associate.flush": (t) => {
    const rows = n2(t, "rows") ?? 0;
    const pairs = n2(t, "pairs") ?? 0;
    const evicted = n2(t, "evicted") ?? 0;
    const waited = n2(t, "oldestMs") ?? 0;
    const reason = s(t, "reason");
    if (reason === "failed" || reason === "threw") {
      const lost = n2(t, "dropped") ?? 0;
      return amber(`I could not write down what the sessions wired together (${s(t, "error") ?? "no code"}); ${lost} ${lost === 1 ? "link is" : "links are"} still waiting on disk for the next boundary, and the memories themselves are untouched.`);
    }
    if (reason === "observer")
      return calm("I watched a boundary wire nothing: an instrument leaves the graph as it found it.");
    if (rows > 0) {
      const tail = evicted > 0 ? `, and ${evicted} weaker ${evicted === 1 ? "link" : "links"} made way for them` : "";
      const late = waited > 60000 ? ` The oldest of it had been waiting ${Math.round(waited / 60000)} minutes.` : "";
      return notable(`${pairs} ${pairs === 1 ? "pair" : "pairs"} of memories that were used together got more connected${tail}.${late}`);
    }
    const dropped = n2(t, "pendingDropped") ?? 0;
    if (dropped > 0) {
      return amber(`${dropped} ${dropped === 1 ? "link was" : "links were"} noticed while nothing was writing them down, and the file holding them was full.`);
    }
    return calm("A boundary carried in what the sessions had wired and nothing new came of it.");
  },
  "sweep.gate": (t) => {
    const scopes = n2(t, "scopes") ?? 0;
    const ran = n2(t, "ran") ?? 0;
    const skipped = n2(t, "skippedNotCrashed") ?? 0;
    const quarantined = n2(t, "quarantined") ?? 0;
    const swept = n2(t, "swept") ?? 0;
    const refusals = refusalsOf(t);
    const sum = (rs) => refusals === null ? 0 : rs.reduce((acc, r) => acc + (refusals[r] ?? 0), 0);
    const noisy = sum(NOISY_NOW_SWEEP_REASONS);
    const chronic = sum(NOISY_IF_CHRONIC_SWEEP_REASONS);
    const chronicNote = chronic === 0 ? "" : ` ${chronic} scope${chronic === 1 ? "" : "s"} held a buffer too small to claim` + " \u2014 fine once, a buffer that never drains if it is every day.";
    if (t.p["reason"] === "no-credential" || t.p["reason"] === "not-opted-in") {
      return calm("I ran the day \u2014 the clock, the flush, the cycle. A session that ended before it was written up is left for the next session in its project to write up.");
    }
    if (quarantined > 0) {
      return amber(`The crash fallback quarantined ${quarantined} spans it could not safely read. That is the one outcome here worth looking at.`);
    }
    if (noisy > 0) {
      const named = NOISY_NOW_SWEEP_REASONS.filter((r) => (refusals?.[r] ?? 0) > 0).map((r) => `${r} ${refusals?.[r] ?? 0}`).join(", ");
      return amber(`The crash fallback refused ${noisy} of ${scopes} scopes for a reason that is never a normal day: ${named}. A claim the filesystem refused is not a quiet day, and a buffer that stood down under a root that did not is wiring.${chronicNote}`);
    }
    if (ran === 0) {
      return calm(`The crash fallback ran and found nothing to do: ${scopes} scopes looked at, ${skipped} of them with nothing crashed. This line is here to prove the silence is real.${chronicNote}`);
    }
    return notable(`The crash fallback picked up after a session that ended badly \u2014 ${swept} spans swept from ${ran} of ${scopes} scopes.${chronicNote}`);
  },
  "sweep.wake": (t) => {
    const reason = String(t.p["reason"] ?? "");
    const bytes = n2(t, "bytes") ?? 0;
    const elements = n2(t, "elements") ?? 0;
    const omitted = n2(t, "omitted") ?? 0;
    const held = omitted === 0 ? "" : ` ${omitted} permanent ${omitted === 1 ? "line" : "lines"} stayed behind, as ${omitted === 1 ? "it" : "they"} always will.`;
    if (t.p["included"] !== true) {
      if (reason === "not-reached") {
        return calm("Nothing had crashed, so no transcript was read and I composed no wake at all \u2014 a quiet sweep costs nothing to be ready. This line is here to prove the sweep looked." + held);
      }
      if (reason === "no-budget") {
        return calm("The crash fallback read a transcript without me: this host never said how much context it can carry, so there was no wake to compose against." + held);
      }
      if (reason === "no-room") {
        return calm("The crash fallback read a transcript without me: the byte cap was too small for even the shape of a wake." + held);
      }
      if (reason === "failed") {
        return amber(`The crash fallback read a transcript without me: composing my wake failed (${String(t.p["code"] ?? "no code")}). It read cold, which is what it always did before.`);
      }
      return calm("The crash fallback read a transcript without me: there was nothing of me to bring yet." + held);
    }
    const trimmed = n2(t, "trimmed") ?? 0;
    const chunks = n2(t, "chunks") ?? 0;
    const cut = trimmed === 0 ? "" : ` The cap set aside ${trimmed} element${trimmed === 1 ? "" : "s"} that would not fit.`;
    return notable(`The crash fallback read a transcript as ME: ${elements} element${elements === 1 ? "" : "s"} of my wake, ${num(bytes, 0)} bytes, went in front of ${chunks} chunk${chunks === 1 ? "" : "s"}.${cut}${held}`);
  },
  "sleep.cycle": (t) => {
    const failed = n2(t, "failed") ?? 0;
    const reason = String(t.p["reason"] ?? "ran");
    if (reason === "threw") {
      return amber(`My nightly cycle died partway through (${String(t.p["code"] ?? "no code")}). What it had already finished stands; the rest is retried at the next boundary.`);
    }
    if (reason === "clock-failed") {
      return amber("My nightly cycle could not advance its own clock, so it ran on the day the store already believed in. Everything else went ahead on that day.");
    }
    if (failed > 0) {
      return amber(`My nightly cycle ran, but ${failed} phase${failed === 1 ? "" : "s"} failed \u2014 ${phaseNames(t, "failed")}. Those markers did not advance, so the work is retried tomorrow.`);
    }
    if (isSleepCheck(t.p))
      return calm("I checked whether it was time to sleep: nothing was due.");
    const promoted = n2(t, "promoted") ?? 0;
    const pruned = n2(t, "pruned") ?? 0;
    const merged = n2(t, "merged") ?? 0;
    if (promoted + pruned + merged === 0) {
      return calm("I slept: nothing to promote, let go or merge.");
    }
    return notable(`I slept: ${promoted} promoted, ${pruned} let go, ${merged} merged.`);
  },
  "sleep.log.swept": (t) => {
    const count = n2(t, "count") ?? 0;
    const rolled = n2(t, "rolled") ?? 0;
    return calm(`I let ${num(count, 0)} old event row${count === 1 ? "" : "s"} go` + (rolled > 0 ? `, after counting ${rolled} day${rolled === 1 ? "" : "s"} of per-turn rows` : "") + ".");
  },
  "events.rolled": (t) => {
    const counts = t.p["counts"];
    const total = counts !== null && typeof counts === "object" ? Object.values(counts).reduce((s2, v) => s2 + (typeof v === "number" ? v : 0), 0) : 0;
    return calm(`I counted a day's per-turn rows (${num(total, 0)}) before letting them go.`);
  },
  "sleep.cycle.held": (t) => {
    if (String(t.p["reason"] ?? "") === "lease-lost") {
      return calm("My sleep stalled partway and another took over; that one finishes the night.");
    }
    return calm("Another sleep was already running, so I left it to that one.");
  },
  "self.briefing": (t) => {
    const bytes = n2(t, "bytes") ?? 0;
    const budget = n2(t, "budget") ?? 0;
    const trimmed = n2(t, "trimmedTotal") ?? 0;
    const where = budget > 0 ? ` of the ${num(budget, 0)} bytes the host said it could carry` : "";
    if (trimmed === 0) {
      return calm(`I rewrote my wake: ${num(bytes, 0)} bytes${where}, with nothing trimmed.`);
    }
    return calm(`I rewrote my wake: ${num(bytes, 0)} bytes${where}, after setting aside ${trimmed} element${trimmed === 1 ? "" : "s"} that would not fit.`);
  },
  "self.page.revised": (t) => {
    const by = s(t, "by") ?? "someone";
    const bytes = n2(t, "bytes") ?? 0;
    const why = s(t, "reason");
    const who = by === "owner" ? "you wrote my page" : by === "writer" ? "the nightly writer revised my page" : by === "reflection" ? "I rewrote my page on reflection" : "I amended my page";
    const because = why === null || why.length === 0 ? "" : `, ${why}`;
    return calm(`${who}: ${num(bytes, 0)} bytes${because}.`);
  },
  "self.page.refused": (t) => {
    const why = s(t, "reason") ?? "refused";
    const by = s(t, "by") ?? "someone";
    return calm(`A write to my page was turned away (${why}), from ${by}. The page is unchanged.`);
  },
  "self.page.writer.ran": (t) => {
    const about = dateOr(s(t, "about")) || "a day";
    const mode = s(t, "mode") ?? "session";
    const outcome = s(t, "outcome") ?? "ran";
    const considered = n2(t, "considered") ?? 0;
    const read = considered === 0 ? "" : ` after reading ${considered} memor${considered === 1 ? "y" : "ies"} from it`;
    switch (outcome) {
      case "asked":
        return calm(`In the nightly run, I was handed ${about} to revise my page from${read}.`);
      case "started":
        return calm(`A windowless session of me was started to revise my page from ${about}.`);
      case "revised":
        return calm(`My page was revised from ${about}${read}: ${num(n2(t, "bytesBefore") ?? 0, 0)} bytes became ${num(n2(t, "bytesAfter") ?? 0, 0)}.`);
      case "nothing-to-say":
        return calm(`I read ${about}${read} and left my page as it stands \u2014 nothing about who I am moved that day.`);
      case "refused":
        return calm(`A revision of my page from ${about} was turned away (${s(t, "detail") ?? "refused"}). The page is unchanged.`);
      case "failed":
        if (readPageTooLargeDetail(s(t, "detail") ?? "") !== null) {
          return calm(`The nightly writer's page from ${about} was too long and was not sent again shorter (${s(t, "detail") ?? ""}). The page is unchanged.`);
        }
        return calm(`The nightly writer could not run for ${about} (${s(t, "detail") ?? "failed"}). The page is unchanged.`);
      default:
        return calm(`The nightly writer stood down for ${about} (${s(t, "detail") ?? "skipped"}), in ${mode} mode.`);
    }
  },
  "handoff.written": (t) => {
    const bytes = n2(t, "bytes") ?? 0;
    const created = t.p["created"] === true;
    const days = n2(t, "lifeDays") ?? 0;
    return calm(`I left a handoff for the next session in this project: ${num(bytes, 0)} bytes, ` + `${created ? "a new one from this session" : "replacing this session's earlier one"}, showing for ${num(days, 0)} ${days === 1 ? "day" : "days"} of use.`);
  },
  "handoff.shown": (t) => {
    const age = n2(t, "ageDays");
    const bytes = n2(t, "bytes") ?? 0;
    const when = age === null ? "" : age === 0 ? ", written today" : `, written ${num(age, 0)} ${age === 1 ? "day" : "days"} of use ago`;
    const among = n2(t, "among");
    const beside = among === null || among <= 1 ? "" : ` \u2014 one of ${num(among, 0)} left here by different sessions`;
    return calm(`I woke here and was handed the pointer to a handoff in this project${when}${beside} (${num(bytes, 0)} bytes of the wake).`);
  },
  "handoff.cleared": (t) => {
    const bytes = n2(t, "bytes") ?? 0;
    const whose = t.p["byId"] === true ? "a handoff in this project by its id" : "my handoff for this project";
    return calm(`I finished the work and retired ${whose} (${num(bytes, 0)} bytes). Any others left here still stand.`);
  },
  "handoff.refused": (t) => {
    const why = s(t, "reason") ?? "refused";
    if (why === "no-room") {
      const budget = n2(t, "budget") ?? 0;
      return calm(`There was no room in this wake for the handoff pointer (the bundle would have been ${num(n2(t, "bytes") ?? 0, 0)} bytes against a ceiling of ${num(budget, 0)}), so it was left off whole.`);
    }
    return calm(`A handoff was turned away (${why}). Nothing was left for the next session here.`);
  },
  "handoff.daysummary.held": (t) => {
    const about = typeof t.p["about"] === "string" ? t.p["about"] : "a day";
    const what = t.p["what"] === "chapter" || t.p["what"] === "memory" || t.p["what"] === "cite" ? `a ${String(t.p["what"])}` : "the store";
    const whys = {
      "folder-closed": "from a folder set off, paused or to observe",
      "no-folder": "with no folder recorded",
      "no-setting": "from another folder, with no scope setting to ask",
      "night-origins": "made at night from memories whose folders can't be told",
      denied: "removed by the owner",
      gone: "that no longer reads",
      unreadable: "that would not answer",
      "set-down-request": "taken off the self page because somebody asked",
      "set-down": "taken off the self page, which the summary repeats"
    };
    const why = whys[String(t.p["why"])] ?? "for a reason this build can't name";
    return calm(`The day summary of ${about} was held back, so the wake listed the chapters instead: ${what} ${why}.`);
  },
  "handoff.lasthere.noroom": (t) => {
    const budget = n2(t, "budget") ?? 0;
    const beside = t.p["besideHandoff"] === true ? " A handoff here was carried instead." : "";
    return calm(`There was no room in this wake for the "Last here" line (the bundle was ${num(n2(t, "bytes") ?? 0, 0)} bytes against a ceiling of ${num(budget, 0)}), so it was left off.${beside}`);
  },
  "self.work.overflow": (t) => {
    const found = n2(t, "found") ?? 0;
    const shown = n2(t, "shown") ?? 0;
    if (t.p["cause"] === "room") {
      return calm(shown === 0 ? `There was no room in this wake for the "Work here" lines (${num(found, 0)} of them), so they were left off.` : `This wake had room for ${num(shown, 0)} of ${num(found, 0)} "Work here" lines.`);
    }
    return calm(`This project has more work than one wake shows: ${num(shown, 0)} of ${num(found, 0)} "Work here" lines shown, and the rest take turns.`);
  },
  "self.project.line": (t) => {
    const lines = n2(t, "lines") ?? 0;
    const why = s(t, "reason") ?? "shown";
    if (why === "shown")
      return calm(`This wake carried the project line: ${num(lines, 0)} ${lines === 1 ? "belief" : "beliefs"} about this folder's project.`);
    const held = n2(t, "held") ?? 0;
    if (why === "below-floor") {
      if (held === 0)
        return calm("This folder's project holds no beliefs yet, so the wake had no project line to give.");
      return calm(`This folder's project holds ${num(held, 0)} ${held === 1 ? "belief" : "beliefs"}, none strong enough yet for the wake's project line.`);
    }
    const budget = n2(t, "budget") ?? 0;
    if (why === "no-room")
      return calm(`There was no room in this wake for the project line, so it was left off${budget > 0 ? ` (the wake was ${num(n2(t, "was") ?? 0, 0)} bytes, its ceiling ${num(budget, 0)})` : ""}.`);
    return calm("The wake's project line had nowhere to go in this wake, so it was left off.");
  },
  "person.cards.shown": (t) => {
    const when = s(t, "via") === "start" ? "A session started" : "Someone was named";
    if (s(t, "reason") === "no-room")
      return calm(`${when} and there was a person card to show, but no room for it.`);
    return calm(`${when}, and what I keep about ${s(t, "via") === "start" ? "the people close by" : "them"} was shown (${num(n2(t, "bytes") ?? 0, 0)} bytes).`);
  },
  "adapter.envelope.overcap": (t) => amber(`A hook's output came to ${num(n2(t, "chars") ?? 0, 0)} characters, past the host's cap of ${num(n2(t, "limitChars") ?? 0, 0)}, so the host showed only a preview of it.`),
  "adapter.notice.dropped": (t) => calm(`A notice for you (${num(n2(t, "noticeChars") ?? 0, 0)} characters) was left off a session start so the wake stayed under the host's cap.`),
  "adapter.envelope.gave-way": (t) => {
    const part = typeof t.p["part"] === "string" ? t.p["part"] : "a part";
    const hook = typeof t.p["hook"] === "string" ? t.p["hook"] : "a delivery";
    return calm(`At ${hook}, the ${part} waited for want of room.`);
  },
  "adapter.injection.overbudget": (t) => amber(`A session start sent ${num(n2(t, "bytes") ?? 0, 0)} bytes, more than the ${num(n2(t, "budget") ?? 0, 0)} the host reported it takes.`),
  "recall.decision": (t) => {
    const surfaced = idsIn(t, "surfaced");
    const footnotes = idsIn(t, "footnotes");
    const turn = n2(t, "turn") ?? 0;
    const slot = t.p["beliefs"];
    const held = slot !== null && typeof slot === "object" && Array.isArray(slot.shown) ? slot.shown.length : 0;
    const heldTail = held === 0 ? "" : `, and I held up ${held === 1 ? "one belief" : `${String(held)} beliefs`} about what you named`;
    if (surfaced.length === 0 && footnotes.length === 0 && held > 0) {
      return calm(`On turn ${turn} no memory rose above the turn's own background, but you named something I hold beliefs about, so I showed ${held === 1 ? "one" : String(held)}.`);
    }
    if (surfaced.length === 0 && footnotes.length === 0) {
      return calm(`On turn ${turn} nothing rose above the turn's own background, so I said nothing. Most turns end here, and that is the design.`);
    }
    if (surfaced.length === 0) {
      return calm(`On turn ${turn} I kept ${nameSome(t, footnotes)} as a footnote \u2014 near enough to mention, not near enough to say out loud${heldTail}.`);
    }
    const tail = `${footnotes.length === 0 ? "" : `, with ${footnotes.length} more held back as footnotes`}${heldTail}`;
    return notable(`On turn ${turn} ${nameSome(t, surfaced)} came to mind${tail}.`);
  },
  "adapter.recall": (t) => {
    const reason = s(t, "reason");
    if (reason === "latency-abort") {
      return amber(`Recall took too long for one turn and I abandoned it rather than make you wait.`);
    }
    const count = n2(t, "surfaced") ?? n2(t, "count") ?? 0;
    const bytes = n2(t, "bytes") ?? 0;
    const late = n2(t, "lateMs") ?? 0;
    if (late > 0) {
      const past = `A turn's recall ran ${String(Math.round(late))} ms past its limit`;
      return calm(bytes > 0 ? `${past}, and what it found was shown anyway.` : `${past}, and came to nothing to show.`);
    }
    const beliefs = n2(t, "beliefs") ?? 0;
    if (count === 0 && beliefs > 0 && bytes > 0) {
      return calm(`A turn's recall was composed for the host: ${beliefs === 1 ? "one belief" : `${String(beliefs)} beliefs`} about what was named, ${bytes} bytes.`);
    }
    return calm(count === 0 ? `A turn's recall was composed and came to nothing \u2014 no bytes handed over.` : `A turn's recall was composed for the host: ${count} memories, ${bytes} bytes.`);
  },
  "adapter.semantic.lag": (t) => {
    const reason = s(t, "reason");
    const hits = n2(t, "hits");
    if (reason === null || reason === "ok") {
      return calm(`I left next turn's semantic cue ready \u2014 ${hits ?? 0} neighbours precomputed.`);
    }
    if (reason === "embedder-off")
      return calm("No semantic cue for next turn: the embedder is off, by choice.");
    if (reason === "no-text")
      return calm("No semantic cue for next turn: the turn had no words to look up.");
    if (reason === "no-credentials")
      return calm("No semantic cue for next turn: this embedder needs a key, and none is set.");
    return amber(`I could not leave next turn's semantic cue: ${reason}.`);
  },
  "adapter.wake.injected": (t) => t.p["resumed"] === true ? calm(`A session was resumed, and its briefing from earlier today was still in front of it: I said so in one line.`) : notable(`I handed the host who I have been \u2014 ${n2(t, "bytes") ?? 0} bytes of briefing, at the start of a session.`),
  "adapter.wake.delivered": (t) => {
    const seen = t.p["seen"] === true || t.p["sentinelSeen"] === true || t.p["ok"] === true;
    if (seen)
      return calm(`I checked the session's transcript and my briefing had arrived intact.`);
    const outcome = s(t, "outcome");
    if (outcome === "no-wake-expected") {
      return calm(`This session was owed no briefing, so there was nothing to check for.`);
    }
    if (outcome === "printed-unverified") {
      return calm(`My briefing was printed intact; this host does not record what it delivered, so I could not check further.`);
    }
    if (outcome === "truncated") {
      return amber(`My briefing arrived cut short \u2014 the closing marker was missing from what the session was given.`);
    }
    if (outcome === "mismatch") {
      return amber(`A briefing arrived, but not the one I composed for this session \u2014 most likely a resumed session showing an earlier run's.`);
    }
    const transcript = s(t, "transcript");
    if (transcript === "absent" && s(t, "checkedAt") !== "stop") {
      return calm(`I could not check whether my briefing arrived: the session had not written its transcript yet when I looked. That is not a sign it went missing.`);
    }
    if (transcript === "absent") {
      return amber(`By the end of the first turn this session still had no transcript, so I could not check that my briefing arrived.`);
    }
    if (transcript === "unreadable") {
      return amber(`The session's transcript was there and I could not read it, so I could not check that my briefing arrived.`);
    }
    return amber(`I read the session's transcript and could not find my briefing in it. A wake nobody read is a day I started as a stranger.`);
  },
  "adapter.boundary": (t) => calm(`A session reached its boundary \u2014 ${n2(t, "spans") ?? n2(t, "captured") ?? 0} turns captured, the cursor moved forward.`),
  "adapter.primacy.deliver": (t) => calm(`A hook delivered while the parallel run was on: ${s(t, "kind") ?? "a delivery"} went out.`),
  "adapter.primacy.standdown": (t) => calm(`I stood down and let the other system speak \u2014 ${s(t, "reason") ?? "the parallel run's rule"}. Withholding on purpose is not a failure.`),
  "adapter.ask": (t) => {
    const outcome = s(t, "outcome");
    if (outcome === "capped") {
      return calm(`Ask limit reached for today, so I did not ask again this time.`);
    }
    if (outcome === "paced") {
      return calm(`There was not enough new substance to be worth asking for, so I let the session end quietly.`);
    }
    return notable(`I asked for what this session taught me \u2014 chapter ${n2(t, "chapter") ?? 0}.`);
  },
  "adapter.authorship.ask": (t) => calm(`HISTORICAL \u2014 from the fortnight the Stop carried two asks on two pacers: the authorship half fired here (${s(t, "outcome") ?? "no outcome recorded"}).`),
  "adapter.episode.ask": (t) => calm(`HISTORICAL \u2014 the episode half of the old two-ask Stop: the journal's own ask fired here (${s(t, "outcome") ?? "no outcome recorded"}).`),
  "adapter.embed.backfill": (t) => {
    const failed = n2(t, "failed") ?? 0;
    const embedded = n2(t, "embedded") ?? 0;
    const remaining = n2(t, "remaining") ?? 0;
    if (failed > 0) {
      return amber(`The worker gave vectors to ${embedded} memories and failed on ${failed}. A memory with no vector is invisible to the semantic channel.`);
    }
    return calm(remaining === 0 ? `The worker finished the backfill: ${embedded} memories got a vector, none left without one.` : `The worker gave ${embedded} memories a vector; ${remaining} are still waiting for one.`);
  },
  "mcp.part": (t) => {
    const which = t.p["mechanism"] === "reflection" ? "reflection" : "dream";
    const of = n2(t, "of") ?? 1;
    return calm(of <= 1 ? `The ${which}'s bundle was handed over in one part.` : `Part ${String(n2(t, "part") ?? "?")} of ${String(of)} of the ${which}'s bundle was handed over.`);
  },
  "mcp.result.oversize": (t) => {
    const tool = typeof t.p["tool"] === "string" ? t.p["tool"] : "a tool";
    const phase = typeof t.p["phase"] === "string" ? ` (${t.p["phase"]})` : "";
    const said = `An answer from ${tool}${phase} came to ${String(n2(t, "chars") ?? "?")} characters, more than one answer can carry`;
    return amber(t.p["cut"] === true ? `${said}; it was cut to ${String(n2(t, "cutTo") ?? "?")}, with a note saying so.` : `${said}; it went out whole, as nothing in it was one long text to cut.`);
  },
  "mcp.write": (t) => {
    const tool = typeof t.p["tool"] === "string" ? t.p["tool"] : "a write";
    const bag = (k) => {
      const v = t.p[k];
      return v !== null && typeof v === "object" ? Object.values(v).reduce((s2, x) => s2 + (typeof x === "number" ? x : 0), 0) : 0;
    };
    const refused = bag("refused");
    const dropped = bag("dropped");
    const parts = [
      refused > 0 ? `${String(refused)} entr${refused === 1 ? "y" : "ies"} not kept` : "",
      dropped > 0 ? `${String(dropped)} field${dropped === 1 ? "" : "s"} left out, the memory kept` : ""
    ].filter((x) => x.length > 0);
    const said = `${tool}: ${parts.length === 0 ? "values read as something else" : parts.join("; ")}.`;
    return refused > 0 ? amber(said) : calm(said);
  },
  "mcp.result.spilled": (t) => {
    const tool = typeof t.p["tool"] === "string" ? t.p["tool"].replace(/^mcp__counterparts__/, "") : "a tool";
    const phase = typeof t.p["phase"] === "string" ? ` (${t.p["phase"]})` : "";
    const size = typeof t.p["said"] === "string" ? `, at ${t.p["said"]},` : "";
    return amber(`Claude Code showed the nightly run's answer from ${tool}${phase}${size} only as a short preview \u2014 the run read part of it.`);
  },
  "mcp.recall": (t) => {
    const { total, named } = topBlocked(t);
    const worst = named[0];
    const stopped = total === 0 ? "" : worst === undefined ? ` ${String(total)} more ${total === 1 ? "was" : "were"} kept out by a gate.` : ` ${String(total)} more ${total === 1 ? "was" : "were"} kept out (most often ${worst[0]}).`;
    if (s(t, "path") === "handle") {
      const opened = n2(t, "expanded") ?? 0;
      const nights = n2(t, "nights") ?? 0;
      if (opened === 0 && nights > 0) {
        return calm(`${nights === 1 ? "A dream or a reflection was" : `${String(nights)} dreams or reflections were`} read back by id.${stopped}`);
      }
      return calm(opened === 0 ? `Something was asked for by name and I had nothing at that address.${stopped}` : `${String(opened)} memor${opened === 1 ? "y was" : "ies were"} opened in full, by name.${stopped}`);
    }
    const surfaced = n2(t, "surfaced") ?? 0;
    const dim = n2(t, "dim") ?? 0;
    const considered = n2(t, "considered") ?? 0;
    if (surfaced + dim === 0) {
      return calm(`I went looking on purpose and nothing came back, out of ${String(considered)} considered.${stopped}`);
    }
    return calm(`I went looking on purpose and ${String(surfaced)} came clearly to mind` + (dim === 0 ? "" : `, with ${String(dim)} reached only by the effort`) + `, out of ${String(considered)} considered.${stopped}`);
  },
  "prospective.fire": (t) => {
    const fires = n2(t, "fires") ?? 0;
    const cap = n2(t, "cap") ?? 0;
    return notable(`The time came for ${subject(t)} and I let it come to mind` + (cap === 0 ? "." : ` \u2014 ${String(Math.max(0, cap - fires))} more mention${cap - fires === 1 ? "" : "s"} allowed before I leave it alone.`));
  },
  "prospective.fire.refused": (t) => calm(`I held back a reminder about ${subject(t)} (${s(t, "reason") ?? "no reason recorded"}). Holding debts and losing deadlines is the whole of the tact rule; this is it working.`),
  "prospective.plain": (t) => {
    const beat = s(t, "beat");
    const when = t.p["late"] === true ? "after its day had passed, as soon as a session came" : beat === "last-day" ? "on its last day" : beat === "opens" ? "as its dates opened" : "on the day";
    return notable(`I told you plainly about ${subject(t)} ${when}, as it was asked to be.`);
  },
  "prospective.plain.crossed": (t) => notable(`I told you about ${subject(t)} from its own folder, which had no session while it was due, so it wouldn't go unsaid.`),
  "adapter.spawn.started": () => calm("The background worker started when a session reached a boundary today."),
  "snapshot.taken": (t) => {
    const kept = n2(t, "kept") ?? 0;
    const oldest = s(t, "oldest");
    return calm(`A whole copy of me was set aside \u2014 ${String(n2(t, "files") ?? 0)} files. ${String(kept)} copies are kept` + (oldest === null ? "." : `, the oldest from ${dateOr(oldest.slice(0, 10))}.`));
  },
  "snapshot.failed": (t) => amber(`No copy of me could be made today (${s(t, "step") ?? "unknown step"}: ${s(t, "reason") ?? "no reason recorded"}). Nothing was lost, and nothing old was deleted either \u2014 the copies already kept are untouched. Run counterparts doctor; its Snapshot line says what is actually on disk and how to restore from it.`),
  "snapshot.rotated": (t) => {
    const deleted = n2(t, "deleted") ?? 0;
    const oldest = s(t, "oldest");
    return calm(`${String(deleted)} old cop${deleted === 1 ? "y" : "ies"} of me ${deleted === 1 ? "was" : "were"} let go; ` + `${String(n2(t, "kept") ?? 0)} remain` + (oldest === null ? "." : `, back to ${dateOr(oldest.slice(0, 10))}.`));
  },
  "journal.copy.written": (t) => {
    const file = s(t, "file");
    const chapters = n2(t, "chapters");
    return calm("My journal was written out as a file you can open in any editor" + (file === null ? "." : ` \u2014 ${file}.`) + (chapters === null ? "" : ` Chapter ${String(chapters)}.`));
  },
  "journal.copy.failed": (t) => amber(`The readable copy of my journal could not be written (${s(t, "reason") ?? "no reason recorded"}). ` + "The chapter itself is safe \u2014 it is a row in the database, and that is the copy everything reads. " + "Run counterparts doctor; its Journal copy line says what is standing."),
  "remember.prune": (t) => {
    const reason = s(t, "reason") ?? "";
    const date = dateOr(s(t, "date")) || "that day";
    if (reason === "STARTED") {
      return calm(`A pass over the raw transcripts started for ${date}; its result is the next line for that date.`);
    }
    if (reason === "LATCH_HELD") {
      return amber(`A pass over the raw transcripts for ${date} was already holding its latch and never wrote a result \u2014 it may have died. Nothing is deleted without a finished pass. Run counterparts doctor; its Raw transcripts line says what is standing.`);
    }
    const deleted = n2(t, "deleted") ?? 0;
    const owed = n2(t, "keptOwed") ?? 0;
    const failed = n2(t, "failed") ?? 0;
    const unbound = n2(t, "unboundLines") ?? 0;
    const notes = `the raw copy of ${String(unbound)} old note${unbound === 1 ? "" : "s"} with no session`;
    const text = (deleted === 0 && unbound > 0 ? `${notes.charAt(0).toUpperCase()}${notes.slice(1)} ${unbound === 1 ? "was" : "were"} let go` : `The raw transcript of ${String(deleted)} session${deleted === 1 ? "" : "s"} older than a week was let go` + (unbound === 0 ? "" : `, and ${notes}`)) + (owed === 0 ? "." : `; ${String(owed)} ${owed === 1 ? "is" : "are"} kept until written up.`) + (failed === 0 ? "" : ` ${String(failed)} could not be deleted and will be tried again.`);
    return failed === 0 ? calm(text) : amber(text);
  },
  "store.embedder.reconciled": (t) => {
    const kind = s(t, "kind") ?? "";
    if (kind === "reset") {
      return calm(`My stored vectors were made by another model, so ${String(n2(t, "dropped") ?? 0)} were let go and ` + `filled again with ${s(t, "to") ?? "the new one"}.`);
    }
    if (kind === "held") {
      return amber(`${String(n2(t, "rows") ?? 0)} vectors a paid model made (${s(t, "recorded") ?? "an older build"}) are being held rather than thrown away, ` + `so nothing is matched by meaning until somebody chooses. Run counterparts doctor; its Recall by meaning line names the ways out.`);
    }
    if (kind === "tagged") {
      return calm(`${String(n2(t, "adopted") ?? 0)} older vectors were adopted under ${s(t, "tag") ?? "this model"}.`);
    }
    if (kind === "match")
      return calm(`The hold on my vectors was released; they are ${s(t, "tag") ?? "this model"}'s again.`);
    if (kind === "deferred") {
      return calm(`Which model my vectors belong to was not decided at this open (${s(t, "reason") ?? "no reason recorded"}); the next open decides it.`);
    }
    if (kind === "dropped") {
      return calm(`A rebuild of my search index let ${String(n2(t, "dropped") ?? 0)} vectors go; the backfill fills them again.`);
    }
    return calm("Which model my stored vectors belong to was checked and recorded.");
  },
  "store.export": (t) => {
    const omitted = n2(t, "omittedConfidential") ?? 0;
    return notable(`You took a copy of me out of here \u2014 ${s(t, "kind") ?? "an export"}, ` + `${String(n2(t, "rows") ?? 0)} memories, ` + (t.p["encrypted"] === true ? "encrypted." : "NOT encrypted.") + (omitted === 0 ? "" : ` ${String(omitted)} confidential ${omitted === 1 ? "one was" : "ones were"} left out.`));
  },
  "contradiction.flagged": (t) => calm(`A dream flagged two memories that disagree (${s(t, "pair") ?? "a pair"}); nobody has said which holds yet.`),
  "contradiction.settled": (t) => {
    const how = s(t, "how") ?? "settled";
    const by = s(t, "actor") ?? "someone";
    const who = by === "owner" ? "You" : by === "session" ? "A session" : `The ${by}`;
    return how === "open" ? calm(`${who} kept two memories that disagree open, each shown with the other (${s(t, "pair") ?? "a pair"}).`) : notable(`${who} settled a contradiction as ${how}: ${s(t, "holds") ?? "one"} holds over ${s(t, "over") ?? "the other"}.`);
  },
  "contradiction.undone": (t) => calm(`A settle was undone (${s(t, "pair") ?? "a pair"}); the pair is unsettled again.`),
  "contradiction.proposed": (t) => calm(`A new memory (${s(t, "holds") ?? "one"}) read as the newer state of ${s(t, "over") ?? "an older one"}, which was marked possibly out of date until it is confirmed.`),
  "contradiction.held": (t) => calm(`A new memory said it ${s(t, "how") === "corrected" ? "corrected" : "changed"} ${s(t, "over") ?? "another"}, which looked unrelated to it` + `${s(t, "by") === "meaning" ? " in meaning" : " in its words"}, so that one was left as it was and the two were not linked.`),
  "coverage.owed": (t) => calm(`Session ${s(t, "session") ?? "?"} left ${String(n2(t, "pieces") ?? 0)} pieces over ${String(n2(t, "minutes") ?? 0)} minutes ` + "not yet written up; the next session in that project is asked to write them up."),
  "coverage.written": (t) => {
    const by = s(t, "by");
    const who = by === "nothing-new" ? 'with a "nothing new"' : by === "chapter" ? "by a chapter" : by === "next-session" ? "by the next session" : "by the session itself";
    const pieces = n2(t, "pieces") ?? 0;
    return calm(`${String(pieces)} piece${pieces === 1 ? "" : "s"} of session ${s(t, "session") ?? "?"} ${pieces === 1 ? "was" : "were"} written up ${who}.`);
  },
  "coverage.lapsed": (t) => amber(`Session ${s(t, "session") ?? "?"} left ${String(n2(t, "pieces") ?? 0)} pieces nobody wrote up while they were owed; ` + "they are let go now \u2014 lost to memory \u2014 and their text goes on the ordinary week. Nothing was deleted by this."),
  "revision.pressure": (t) => {
    const force = n2(t, "force") ?? 0;
    const after = n2(t, "pressureAfter") ?? 0;
    const bar = n2(t, "bar") ?? 0;
    const challenger = subject(t, s(t, "challengerId"));
    const target = subjectHere(t);
    const crossed = after >= bar && bar > 0;
    return crossed ? notable(`${challenger} broke the bar against ${target} \u2014 pressure ${num(after)} against ${num(bar)}. I changed my mind.`) : calm(`${challenger} argued with ${target} \u2014 force ${num(force)}, pressure now ${num(after)} of the ${num(bar)} it would take. I am holding for now.`);
  }
};
var NARRATED_NAMES = Object.keys(NARRATORS);
var REF_KIND = {
  "adapter.ask": "none",
  "adapter.authorship.ask": "none",
  "adapter.boundary": "none",
  "adapter.embed.backfill": "none",
  "adapter.episode.ask": "none",
  "adapter.primacy.deliver": "none",
  "adapter.primacy.standdown": "none",
  "adapter.recall": "none",
  "adapter.runner.failed": "none",
  "adapter.writeup.failed": "none",
  "adapter.hook.claim.lost": "none",
  "remember.capture.failed": "none",
  "adapter.semantic.lag": "none",
  "adapter.spawn.failed": "none",
  "adapter.spawn.refused": "none",
  "adapter.spawn.started": "none",
  "mcp.recall": "none",
  "mcp.part": "none",
  "mcp.result.oversize": "none",
  "mcp.result.spilled": "none",
  "mcp.write": "none",
  "adapter.envelope.overcap": "none",
  "adapter.notice.dropped": "none",
  "adapter.envelope.gave-way": "none",
  "adapter.injection.overbudget": "none",
  "self.work.overflow": "none",
  "self.project.line": "none",
  "person.cards.shown": "none",
  "prospective.fire": "memory",
  "prospective.fire.refused": "memory",
  "prospective.plain": "memory",
  "prospective.plain.crossed": "memory",
  "adapter.checkout": "none",
  "adapter.wake.delivered": "none",
  "adapter.wake.injected": "none",
  "band.promoted": "memory",
  "band.transition": "memory",
  "gate.chunk": "chunk",
  "gate.deposit": "proposal",
  "memory.merged": "memory",
  "memory.unmerged": "memory",
  "memory.pruned": "memory",
  "recall.decision": "session",
  "revision.pressure": "memory",
  "sweep.gate": "none",
  "snapshot.taken": "none",
  "snapshot.failed": "none",
  "snapshot.rotated": "none",
  "journal.copy.written": "memory",
  "journal.copy.failed": "memory",
  "store.export": "none",
  "remember.prune": "none",
  "store.embedder.reconciled": "none",
  "sweep.wake": "none",
  "sleep.cycle": "none",
  "sleep.cycle.held": "none",
  "sleep.log.swept": "none",
  "events.rolled": "none",
  "self.briefing": "none",
  "self.page.revised": "memory",
  "self.page.refused": "none",
  "self.page.writer.ran": "none",
  "handoff.written": "handoff",
  "handoff.shown": "handoff",
  "handoff.cleared": "handoff",
  "handoff.refused": "none",
  "handoff.lasthere.noroom": "memory",
  "handoff.daysummary.held": "none",
  "recall.credit": "none",
  "recall.rated": "session",
  "associate.flush": "none",
  "dream.begun": "none",
  "dream.changed": "none",
  "dream.journaled": "none",
  "dream.undone": "none",
  "dream.ask": "none",
  "band.demoted": "memory",
  "physics.upgrade.census": "none",
  "contradiction.flagged": "none",
  "contradiction.settled": "none",
  "contradiction.undone": "none",
  "contradiction.held": "memory",
  "contradiction.proposed": "none",
  "coverage.owed": "none",
  "coverage.written": "none",
  "coverage.lapsed": "none"
};
function subjectOf(store, row) {
  if (row.ref === null)
    return null;
  switch (REF_KIND[row.name]) {
    case "session":
      return `session ${row.ref}`;
    case "chunk":
      return `swept chunk ${row.ref}`;
    case "proposal":
      return `authored draft ${row.ref}`;
    case "handoff":
      return `handoff ${row.ref}`;
    case "none":
      return row.ref;
    default: {
      const r = reveal(store, row.ref, 60);
      if (row.name === "handoff.lasthere.noroom" && r.state === "unknown")
        return `session ${row.ref}`;
      return r.label;
    }
  }
}
function parse(payload) {
  if (payload === null)
    return {};
  try {
    const v = JSON.parse(payload);
    return v !== null && typeof v === "object" && !Array.isArray(v) ? v : {};
  } catch {
    return {};
  }
}
function feltDetail(store, p) {
  return feltAsDetail(feltRows(store, p));
}
function feltAsDetail(felt) {
  return felt.length === 0 ? null : { key: "felt", value: JSON.stringify(felt) };
}
function feltRows(store, p) {
  return feltOn(store, p).map(({ id, feelings }) => ({
    id,
    words: feelings.map(shownFeeling).sort((a, b) => b.strength - a.strength).map((f) => f.word).filter((w, i, all) => all.indexOf(w) === i).slice(0, 2)
  }));
}
function listed(items) {
  return items.length <= 1 ? items[0] ?? "" : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1] ?? ""}`;
}
var PANEL_NARRATORS = {
  emotional: {
    "gate.deposit": (t, felt) => {
      const first = felt[0];
      if (first === undefined)
        return null;
      return calm(`I wrote down ${subject(t, first.id)}, carrying ${listed(first.words)}.`);
    },
    "recall.decision": (t, felt) => {
      const turn = n2(t, "turn") ?? 0;
      if (felt.length > 0) {
        return calm(`On turn ${turn} ${listed(felt.map((f) => subject(t, f.id)))} came to mind carrying a feeling.`);
      }
      const lifted = n2(t, "moodMatched") ?? 0;
      if (lifted <= 0)
        return null;
      const came = (n2(t, "surfacedCount") ?? 0) + (n2(t, "footnoteCount") ?? 0);
      return calm(`On turn ${turn} a matching mood brought ${lifted} ${lifted === 1 ? "memory" : "memories"} closer` + (came > 0 ? ` (${came} came to mind).` : "."));
    }
  }
};
function narrateForPanel(panel, store, row) {
  const line = narrate(store, row);
  const teller = PANEL_NARRATORS[panel]?.[row.name];
  if (teller === undefined)
    return line;
  try {
    const p = parse(row.payload);
    const rows = FELT_EVENTS.has(row.name) ? feltRows(store, p) : [];
    const own = teller({ store, row, p }, rows);
    if (own === null)
      return line;
    const felt = feltAsDetail(rows);
    return { ...line, text: own.text, tone: own.tone, detail: felt === null ? line.detail : [...line.detail, felt] };
  } catch {
    return line;
  }
}
function narrate(store, row) {
  const p = parse(row.payload);
  const told = { store, row, p };
  const teller = NARRATORS[row.name];
  let line;
  try {
    line = teller === undefined ? calm(`${row.name} \u2014 I have no sentence for this yet.`) : teller(told);
  } catch {
    line = calm(`${row.name} \u2014 recorded, but I could not read it back.`);
  }
  return {
    seq: row.seq,
    at: row.at,
    day: row.day,
    name: row.name,
    text: line.text,
    tone: line.tone,
    node: nodeOf(row.name),
    lane: laneOf(row.name, p),
    icon: iconOf(row.name, p),
    subject: subjectOf(store, row),
    detail: revealPayload(store, p, 40)
  };
}

export { PLAIN, style, NONE, NEVER, DEFAULT_WIDTH, heading, subheading, indent, truncate, table, meter, num, columns, stack, plural, gistOf, resolveRef, resolvePayload, reveal, revealHere, gistOfDoc, NO_EVENT_OF_ITS_OWN, UNLOGGED_PATH, FLOW_NODES, FLOW_EDGES, findNode, eventsOfNode, isSleepCheck, laneOf, MECHANISM_EVIDENCE, FELT_EVENTS, payloadOf, counted, feltScope, primeFelt, mechanismEvidence, repeatsOf, isChapterMemory, liftDate, chapterDate, shownOf, stripChapterLead, firstSentence, feelingsShown, dateWords, dateOr, NOMINATION_CAVEAT, NARRATORS, NARRATED_NAMES, REF_KIND, feltDetail, narrateForPanel, narrate };
