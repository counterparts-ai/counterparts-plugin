// @bun
import {
  TRANSCRIPTS_NOTICE_KEY,
  TRANSCRIPTS_OFF_COMMAND,
  TRANSCRIPTS_OFF_KEY,
  ftsAvailable,
  hostTranscripts,
  transcriptIndexCounts,
  transcriptIndexPath
} from "./chunk-1413eeb3.js";
import {
  LOG_DAYS,
  logReading,
  parseHeldField
} from "./chunk-b39c8301.js";
import {
  overdueHolds
} from "./chunk-317e8952.js";
import {
  denyFindings,
  desktopFindings,
  hostFindings,
  runtimeFindings
} from "./chunk-c8dc38f4.js";
import {
  CATCH_UP_RUN_PREFIX,
  catchUpOf,
  catchUpWords,
  coreSupportFindings,
  dreamingFindings,
  nightRunFindings,
  pageWriterFindings,
  selfPageFindings,
  selfPageTraceFindings
} from "./chunk-380983a1.js";
import {
  STATE_MEANING,
  daysBetween,
  firedReport
} from "./chunk-975a8e5f.js";
import {
  PLUGIN_TABLE_UPDATE,
  STATIC_WEIGHTS_ENV,
  STATIC_WEIGHTS_PACKAGE,
  tableOnDisk
} from "./chunk-9b4d69b5.js";
import {
  configuredMirror,
  configuredSnapshots,
  installBaseRoots
} from "./chunk-86544422.js";
import {
  NONESSENTIAL_TRAFFIC_ENV,
  UPDATE_CHECK_ENV,
  askedOff,
  installedForRoute,
  knownLatestFor,
  pluginMarket,
  readUpdateState,
  updateSteps,
  updateSwitch,
  versionBelow
} from "./chunk-ebc4b707.js";
import {
  recordedForThisCopy,
  versionCore
} from "./chunk-55392637.js";
import {
  withHostUmask
} from "./chunk-7a44e632.js";
import {
  PLUGIN_UPDATE,
  RELOAD_STEP,
  byRoute,
  coreNewer,
  newerStoreWords,
  npmTableCommand,
  npmUpdateCommand
} from "./chunk-85a9ca6e.js";
import {
  foldersOn,
  readScopes,
  scopesPath
} from "./chunk-dd0f420a.js";
import {
  DEFAULT_KEEP,
  TUNABLES as TUNABLES5,
  futureNamesIn,
  keepOf,
  readSnapshotsDir,
  resolveEmbedder,
  resolveSnapshotsDir,
  retentionClocks,
  withEmbedderDefault
} from "./chunk-a28ac745.js";
import {
  Counterpart
} from "./chunk-e7d45d1d.js";
import {
  ADAPTER_ASK_EVENT,
  BOUNDARY_EVENT,
  EMBED_BACKFILL_EVENT,
  ENVELOPE_GAVE_WAY_EVENT,
  ENVELOPE_OVERCAP_EVENT,
  GATE_DEPOSIT_EVENT,
  HOOK_CLAIM_LOST_EVENT,
  INJECTION_OVERBUDGET_EVENT,
  MCP_OVERSIZE_EVENT,
  MCP_PART_EVENT,
  MCP_SPILLED_EVENT,
  NOTICE_DROPPED_EVENT,
  RECALL_CREDIT_EVENT,
  RECALL_RATED_EVENT,
  RUNNER_FAILED_EVENT,
  SELF_BRIEFING_EVENT,
  SLEEP_CYCLE_EVENT,
  SLEEP_CYCLE_HELD_EVENT,
  SNAPSHOT_FAILED_EVENT,
  SNAPSHOT_TAKEN_EVENT,
  SPAWN_FAILED_EVENT,
  SPAWN_REFUSED_EVENT,
  SPAWN_STARTED_EVENT,
  SWEEP_GATE_EVENT,
  WAKE_DELIVERED_EVENT,
  WAKE_INJECTED_EVENT
} from "./chunk-8fc1e08a.js";
import {
  finding,
  newestRows,
  num,
  off,
  payloadOf,
  str,
  tilde,
  undetermined
} from "./chunk-602bae14.js";
import {
  CONFIG_ENV
} from "./chunk-8578025b.js";
import {
  SESSIONS_DIR,
  folderSetAside,
  hostOf,
  hostSessionEvidence,
  installedVersion,
  isSessionId,
  lapsingWords,
  listSessions,
  manifestVersionOnDisk,
  notPointableWhy,
  progressKey,
  readWriteUpPointer,
  readWriteUpProgress,
  sameScope,
  sessionsDir,
  writeUpEntries,
  writeUpPlan
} from "./chunk-ade0ea37.js";
import {
  dreamingSetting,
  nightRunOf
} from "./chunk-ba607c3a.js";
import {
  DESKTOP_HOST,
  LOCAL_APP_HOST,
  TRANSPILED
} from "./chunk-92f1ae95.js";
import {
  KINDS_REPAIR_KEY,
  TWINS_MERGED_KEY
} from "./chunk-d277f789.js";
import {
  awakeFeelingCounts,
  coreWaiting
} from "./chunk-ef0f0ec8.js";
import {
  CYCLE_LEASE_KEY,
  LOG_SWEEP_EVENT,
  acceptsReflectedFeeling,
  laterFeelingWasAwake,
  laterFeelingWasReflections,
  leaseStale,
  readLease,
  selfRelevantFeeling
} from "./chunk-216c3066.js";
import {
  JOURNAL_COPY_FAILED_EVENT,
  JOURNAL_COPY_WRITTEN_EVENT,
  WAKE_BUILD_KEY
} from "./chunk-752a0cfc.js";
import {
  TUNABLES as TUNABLES3,
  edgeWeightAt,
  heldCorrections,
  isDead,
  pairKey
} from "./chunk-dd282404.js";
import {
  COVERAGE_TUNABLES,
  NEVER_VOUCHED,
  PLAIN_CROSS_AFTER_LIVED_DAYS,
  SpanBuffer,
  carriesDreamMark,
  lapsesSince,
  lastRetentionRun,
  ledger,
  promptKey,
  promptMarksSinceIn
} from "./chunk-1dce11a4.js";
import {
  STEP_NAMES,
  TUNABLES as TUNABLES4,
  habituatedIds,
  habituationExempted
} from "./chunk-db8e1fe7.js";
import {
  SELF_TUNABLES,
  STILL_OPEN_HANDLE,
  TOOL_RESULT_CEILING,
  TUNABLES as TUNABLES2,
  WORK_OVERFLOW_EVENT,
  openCarry,
  starterNotes
} from "./chunk-3400e54b.js";
import {
  HANDOFF_REFUSED_EVENT,
  LAST_HERE_NOROOM_EVENT
} from "./chunk-4497e4d3.js";
import {
  INDEX_REBUILT_AT_OPEN_EVENT,
  STORE_CREATED_KEY,
  copiesLeftBehind,
  readRollbackHold,
  rollbackHeld
} from "./chunk-797d98c2.js";
import {
  CACHE_VACUUM_DRIFT_ROWS,
  heldExits
} from "./chunk-f6b7d8de.js";
import {
  BUSY_TIMEOUT_MS,
  CONFIDENTIAL_RETIRED_KEY,
  DATABASE_FILE,
  EVENTS_ROLLED_EVENT,
  EXPLICIT_DIR_ARMING_VALUES,
  EXPLICIT_DIR_DISARMING_VALUES,
  OPEN_BITS,
  SHORT_RETENTION_NAMES,
  SPECIAL_BITS,
  TUNABLES,
  V14_UPGRADE_KEY,
  addDays,
  assertPreMigrationTarget,
  assertSafeDataDir,
  chapterSummaryKind,
  isDay,
  isLocked,
  isSelfRelevantFeeling,
  isStoreError,
  isUnreadableDatabase,
  journalModeOf,
  localDate,
  localStamp,
  openDb,
  paths,
  peekMeta,
  pendingMigration,
  preMigrationDir,
  realRoot,
  resolveZone,
  rowTombstoned,
  runningBuild,
  startOfLocalDay,
  storeRoots
} from "./chunk-04a2ee62.js";

// src/adapters/claude-code/transcript.ts
import {
  closeSync,
  constants as FS,
  existsSync,
  fstatSync,
  openSync,
  readFileSync,
  readSync,
  statSync
} from "fs";
var INJECTED = /<(system-reminder|command-name|command-message|local-command-stdout|cross-session-[a-z-]+)\b/i;
var HOST_FRAMES = [
  /^<(?:task-notification|agent-message|bash-stdout|bash-stderr|local-command-caveat)\b/i,
  /^Another Claude session sent a message:/,
  /^\[Subagent hand-back\]/,
  /^\[Request interrupted by user/,
  /^[A-Z][A-Za-z]+ hook (?:success|additional context|system message):/
];
var PLUMBING_FRAMES = [
  /^\[Request interrupted by user for tool use\]\s*$/,
  /^<system-reminder>\s*[A-Z][A-Za-z]+ hook (?:success|additional context|system message):(?:(?!<\/system-reminder>)[\s\S])*<\/system-reminder>\s*$/
];
var STOP_HOOK_FEEDBACK = /^Stop hook feedback:/;
var CROSS_SESSION_MESSAGE = /<cross-session-message\b([^>]*)>([\s\S]*?)<\/cross-session-message>/gi;
var CROSS_SESSION_NOTICE = /^\[Cross-session idle notice\]/;
function attr(attrs, name) {
  const found = new RegExp(`\\b${name}\\s*=\\s*("([^"]*)"|'([^']*)')`, "i").exec(attrs);
  const value = found?.[2] ?? found?.[3];
  return value !== undefined && value.trim().length > 0 ? value.trim() : undefined;
}
function attributePeers(text) {
  CROSS_SESSION_MESSAGE.lastIndex = 0;
  if (!CROSS_SESSION_MESSAGE.test(text)) {
    return { text, peers: 0, ownerText: text.trim().length > 0 };
  }
  let peers = 0;
  let cursor = 0;
  const outside = [];
  const parts = [];
  CROSS_SESSION_MESSAGE.lastIndex = 0;
  let match;
  while ((match = CROSS_SESSION_MESSAGE.exec(text)) !== null) {
    peers += 1;
    const before = text.slice(cursor, match.index);
    outside.push(before);
    parts.push(before);
    const attrs = match[1] ?? "";
    const who = attr(attrs, "from-name") ?? attr(attrs, "from-session") ?? "unnamed";
    parts.push(`[message from another Claude session, ${who}]: ${(match[2] ?? "").trim()}`);
    cursor = match.index + match[0].length;
  }
  const tail = text.slice(cursor);
  outside.push(tail);
  parts.push(tail);
  return { text: parts.join("").trim(), peers, ownerText: outside.join("").trim().length > 0 };
}
var FOREIGN_MARKERS = [
  /^Stop hook feedback:\s*(?:[-*]\s*)?\[bansai\]/,
  /^\[bansai\] /,
  /<bansai-memory>/,
  /^The following is your standing self-model \(bansai\)/,
  /^bansai: your persistent memory is initializing/
];
function classifyBlock(text) {
  const probe = text.trimStart();
  for (const marker of FOREIGN_MARKERS) {
    if (marker.test(probe))
      return "foreign";
  }
  if (STOP_HOOK_FEEDBACK.test(probe))
    return "ritual";
  if (CROSS_SESSION_NOTICE.test(probe))
    return "injected";
  return INJECTED.test(text) ? "injected" : "conversation";
}
function hostFramed(text) {
  const probe = text.trimStart();
  return plumbingFramed(text) || HOST_FRAMES.some((frame) => frame.test(probe));
}
function plumbingFramed(text) {
  const probe = text.trimStart();
  return PLUMBING_FRAMES.some((frame) => frame.test(probe));
}
function startedByHost(text) {
  if (hostFramed(text))
    return true;
  const attributed = attributePeers(text);
  return attributed.peers > 0 && !attributed.ownerText;
}
function hostRecord(entry) {
  if (entry["isCompactSummary"] === true)
    return true;
  if (entry["isMeta"] !== true)
    return false;
  const origin = entry["origin"];
  const kind = origin !== null && typeof origin === "object" && !Array.isArray(origin) ? origin["kind"] : undefined;
  return kind !== "peer";
}
function entryAuthor(entry, role) {
  if (role === "assistant") {
    const message = entry["message"];
    if (entry["isApiErrorMessage"] === true || message?.["model"] === "<synthetic>")
      return "host";
    return "unknown";
  }
  if (entry["isMeta"] === true || entry["isCompactSummary"] === true)
    return "host";
  const origin = entry["origin"];
  if (origin !== null && typeof origin === "object" && !Array.isArray(origin)) {
    const kind = origin["kind"];
    if (typeof kind === "string")
      return kind === "human" ? "human" : "host";
  }
  return "unknown";
}
var STOP_ASK_OPENER = "Counterparts, before this session closes:";
var HOOK_FRAME = "[A-Z][A-Za-z]+ hook [A-Za-z ]+:\\s*(?:-\\s*)?(?:\\[[^\\n]*?\\]:\\s*)?";
var REMINDER_FRAME = "<system-reminder>\\s*";
var NOTICE_OPENER = "Counterparts, since you last wrote:";
var escapeOpener = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
var OPENER = `(?:${escapeOpener(STOP_ASK_OPENER)}|${escapeOpener(NOTICE_OPENER)})`;
var OWN_ASK = new RegExp(`^(?:${REMINDER_FRAME})?(?:${HOOK_FRAME})?${OPENER}`);
var OWN_ASK_FRAMED = new RegExp(`^(?:${REMINDER_FRAME}(?:${HOOK_FRAME})?|${HOOK_FRAME})${OPENER}`);
var TOOL_CALL_ARG_MAX = 4000;
function toolCallArg(name, input) {
  if (input === null || typeof input !== "object")
    return;
  const i = input;
  const field = name === "Bash" ? "command" : name === "Read" ? "file_path" : name === "Agent" || name === "Task" ? "subagent_type" : undefined;
  if (field === undefined)
    return;
  const v = i[field];
  return typeof v === "string" ? v.slice(0, TOOL_CALL_ARG_MAX) : undefined;
}
function promptStartKey(entry, author, pieces) {
  if (entry["isSidechain"] === true)
    return null;
  const hostStart = hostStartKey(entry);
  if (hostStart !== null)
    return hostStart;
  if (hostRecord(entry))
    return null;
  const raw = pieces.map((p) => p.text).join(`
`);
  const opening = raw.trimStart();
  const echo = /^<command-(?:message|name)>/.test(opening) ? /<command-name>\s*([^<]*?)\s*<\/command-name>/.exec(raw) : null;
  if (author === "human") {
    if (echo !== null)
      return promptKey(slashKey(echo[1] ?? "", raw));
    return promptKey(typedText(pieces));
  }
  if (author !== "unknown")
    return null;
  if (/^<bash-input>/.test(opening))
    return NEVER_VOUCHED;
  const sent = typeof entry["promptSource"] === "string" || typeof entry["turnOrigin"] === "string";
  if (!sent)
    return null;
  if (echo !== null)
    return promptKey(slashKey(echo[1] ?? "", raw));
  const words = pieces.filter((p) => p.source !== "tool" && p.source !== "image" && p.source !== "file").map((p) => p.text);
  if (words.length === 0)
    return null;
  return promptKey(words.join(`
`));
}
function hostStartKey(entry) {
  if (entry["promptSource"] !== "system")
    return null;
  const origin = entry["turnOrigin"];
  if (typeof origin !== "string" || origin === "human")
    return null;
  if (entry["turnCompanion"] === true || "sourceToolUseID" in entry)
    return null;
  const kind = isEntry(entry["origin"]) ? entry["origin"]["kind"] : undefined;
  if (typeof kind !== "string" && !("wakeupSource" in entry) && !("scheduledTaskId" in entry))
    return null;
  const text = entryText(entry);
  if (text.length === 0)
    return NEVER_VOUCHED;
  return promptKey(peerElement(text) ?? text);
}
function peerElement(text) {
  const body = text.replace(/^\s*Another Claude session sent a message:\s*\n/, "");
  const open = /^\s*<([A-Za-z][\w-]*-message)[\s>]/.exec(body);
  if (open === null)
    return null;
  const close = `</${open[1] ?? ""}>`;
  const end = body.lastIndexOf(close);
  if (end < 0)
    return null;
  return body.slice(0, end + close.length).trim();
}
function entryText(entry) {
  const message = entry["message"];
  const content = message?.["content"] ?? entry["content"];
  if (typeof content === "string")
    return content;
  if (!Array.isArray(content))
    return "";
  return content.filter((b) => isEntry(b) && b["type"] === "text" && typeof b["text"] === "string").map((b) => b["text"]).join(`
`);
}
function sentAtOf(entry, stamped) {
  const sent = entry["sentAtMs"];
  if (typeof sent === "number" && Number.isFinite(sent))
    return sent;
  if (entry["promptSource"] !== "typed")
    return;
  return Number.isFinite(stamped) ? stamped : undefined;
}
function slashKey(name, raw) {
  const args = /<command-args>([\s\S]*?)<\/command-args>/.exec(raw)?.[1] ?? "";
  const n = name.startsWith("/") ? name : `/${name}`;
  return `${n} ${args}`;
}
var RECALL_TOOL_NAME = /(^|__)recall$/;
function expansionIdsOf(input) {
  if (input === null || typeof input !== "object")
    return [];
  const i = input;
  const out = [];
  if (typeof i["handle"] === "string")
    out.push(i["handle"]);
  if (Array.isArray(i["ids"])) {
    for (const id of i["ids"])
      if (typeof id === "string")
        out.push(id);
  }
  return out;
}
function readTranscript(path) {
  if (path === undefined || path.trim().length === 0) {
    return { turns: [], ok: false, reason: "absent", corrupt: 0, expansions: [], toolCalls: [] };
  }
  if (!existsSync(path))
    return { turns: [], ok: false, reason: "absent", corrupt: 0, expansions: [], toolCalls: [] };
  let raw;
  try {
    raw = readFileSync(path, "utf8");
  } catch {
    return { turns: [], ok: false, reason: "unreadable", corrupt: 0, expansions: [], toolCalls: [] };
  }
  return parseTranscript(raw);
}
function isEntry(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}
var KNOWN_HELD_TYPES = ["api-request-blob"];
function heldTypeOf(entry) {
  const type = entry["type"];
  return typeof type === "string" ? type.slice(0, 80).replace(/[,=]/g, "_") : "(not a string)";
}
function isTurnEntry(entry) {
  const type = entry["type"];
  return type === undefined || type === "user" || type === "assistant";
}
function parseTranscript(raw) {
  const turns = [];
  const expansions = [];
  const toolCalls = [];
  let corrupt = 0;
  let ordinal = -1;
  let pending = [];
  let model;
  let compactedAt;
  let carried;
  let carriedLine = -1;
  const promptLines = [];
  const held = Object.create(null);
  const lines = raw.split(`
`);
  for (let lineNo = 0;lineNo < lines.length; lineNo++) {
    const line = lines[lineNo];
    if (line.trim().length === 0)
      continue;
    let entry;
    try {
      entry = JSON.parse(line);
    } catch {
      corrupt += 1;
      continue;
    }
    if (!isEntry(entry)) {
      corrupt += 1;
      continue;
    }
    if (entry["type"] === "system" && entry["subtype"] === "compact_boundary" && entry["isSidechain"] !== true) {
      const when = typeof entry["timestamp"] === "string" ? Date.parse(entry["timestamp"]) : Number.NaN;
      if (Number.isFinite(when) && (compactedAt === undefined || when > compactedAt))
        compactedAt = when;
      continue;
    }
    if (entry["type"] === "attachment") {
      const queued = queuedPromptOf(entry);
      if (queued === undefined)
        continue;
      ordinal += 1;
      const pieces2 = blocksOf(queued, "user", "human");
      const said = typedText(pieces2);
      if (said.length > 0)
        pending.push(said);
      const sentAt = typeof entry["timestamp"] === "string" ? Date.parse(entry["timestamp"]) : Number.NaN;
      let absorbed = {
        key: promptKey(said),
        ...Number.isFinite(sentAt) ? { sentAt } : {},
        ...typeof entry["cwd"] === "string" ? { cwd: entry["cwd"] } : {}
      };
      for (const piece of pieces2) {
        if (piece.text.trim().length === 0)
          continue;
        if (absorbed !== undefined) {
          promptLines.push({ turn: turns.length, line: lineNo });
          turns.push({ role: "user", text: piece.text, source: piece.source, entry: ordinal, absorbed });
          absorbed = undefined;
          continue;
        }
        turns.push({ role: "user", text: piece.text, source: piece.source, entry: ordinal });
      }
      continue;
    }
    const message = entry["message"];
    const role = message?.["role"] ?? entry["role"];
    if (role !== "user" && role !== "assistant")
      continue;
    const isHeld = !isTurnEntry(entry);
    if (isHeld) {
      const kind = heldTypeOf(entry);
      held[kind] = (held[kind] ?? 0) + 1;
    }
    const content = message?.["content"] ?? entry["content"];
    const author = entryAuthor(entry, role);
    if (!isHeld && role === "assistant" && author !== "host" && entry["isSidechain"] !== true) {
      const said = message?.["model"];
      if (typeof said === "string" && said.length > 0)
        model = said;
    }
    const all = blocksOf(content, role, author);
    const pieces = role === "user" && hostRecord(entry) ? all.filter((p) => p.source !== "injected" && p.source !== "plumbing") : all;
    if (role === "user" && author === "human" && pending.length > 0) {
      const twin = entry["promptSource"] === "queued" ? pending.indexOf(typedText(pieces)) : -1;
      if (twin !== -1) {
        pending.splice(twin, 1);
        continue;
      }
      pending = [];
    }
    ordinal += 1;
    if (isHeld) {
      for (const piece of pieces) {
        if (piece.text.trim().length === 0)
          continue;
        turns.push({ role, text: "", source: "plumbing", entry: ordinal });
      }
      continue;
    }
    let start = carried;
    let startLine = carriedLine;
    carried = undefined;
    if (role === "user") {
      const key = promptStartKey(entry, author, pieces);
      if (key !== null) {
        const when = typeof entry["timestamp"] === "string" ? Date.parse(entry["timestamp"]) : Number.NaN;
        const sent = sentAtOf(entry, when);
        start = {
          key,
          ...Number.isFinite(when) ? { at: when } : {},
          ...sent === undefined ? {} : { sentAt: sent }
        };
        startLine = lineNo;
      }
    }
    for (const piece of pieces) {
      if (piece.expansion !== undefined && role === "assistant" && piece.expansion.length > 0) {
        expansions.push({ atTurn: turns.length, ids: piece.expansion });
      }
      if (piece.call !== undefined && role === "assistant" && author !== "host" && entry["isSidechain"] !== true) {
        toolCalls.push({ ...piece.call, atTurn: turns.length });
      }
      if (piece.text.trim().length === 0)
        continue;
      if (start !== undefined) {
        promptLines.push({ turn: turns.length, line: startLine });
        turns.push({ role, text: piece.text, source: piece.source, entry: ordinal, prompt: start });
        start = undefined;
        continue;
      }
      turns.push({ role, text: piece.text, source: piece.source, entry: ordinal });
    }
    carried = start;
    carriedLine = start === undefined ? -1 : startLine;
  }
  return {
    turns,
    ok: true,
    reason: "read",
    corrupt,
    expansions,
    toolCalls,
    ...model === undefined ? {} : { model },
    ...compactedAt === undefined ? {} : { compactedAt },
    ...Object.keys(held).length === 0 ? {} : { held },
    promptLines
  };
}
function queuedPromptOf(entry) {
  const att = entry["attachment"];
  if (!isEntry(att) || att["type"] !== "queued_command" || att["commandMode"] !== "prompt")
    return;
  if (att["isMeta"] === true || entry["isMeta"] === true)
    return;
  const origin = att["origin"];
  if (!isEntry(origin) || origin["kind"] !== "human")
    return;
  const prompt = att["prompt"];
  return typeof prompt === "string" || Array.isArray(prompt) ? prompt : undefined;
}
function typedText(pieces) {
  return pieces.filter((p) => p.source === "conversation").map((p) => p.text).join(" ").replace(/\s+/g, " ").trim();
}
function pieceOf(text, role, author) {
  const source = classifyBlock(text);
  if (source === "foreign" || source === "ritual")
    return { text, source };
  if (carriesDreamMark(text))
    return { text, source: "dream" };
  if (role !== "user")
    return { text, source: author === "host" ? "injected" : source };
  if (author === "host") {
    if (OWN_ASK.test(text.trimStart()))
      return { text, source: "ritual" };
    if (plumbingFramed(text))
      return { text, source: "plumbing" };
    const attributed2 = attributePeers(text);
    return { text: attributed2.peers > 0 ? attributed2.text : text, source: "injected" };
  }
  if (author === "human") {
    const attributed2 = attributePeers(text);
    const peerOnly = attributed2.peers > 0 && !attributed2.ownerText;
    return { text: attributed2.text, source: peerOnly ? "injected" : "conversation" };
  }
  if (OWN_ASK_FRAMED.test(text.trimStart()))
    return { text, source: "ritual" };
  if (plumbingFramed(text))
    return { text, source: "plumbing" };
  if (source === "conversation" && hostFramed(text))
    return { text, source: "injected" };
  const attributed = attributePeers(text);
  if (attributed.peers === 0)
    return { text, source };
  return { text: attributed.text, source: attributed.ownerText ? "conversation" : "injected" };
}
function blocksOf(content, role, author) {
  if (typeof content === "string") {
    return [pieceOf(content, role, author)];
  }
  if (!Array.isArray(content))
    return [];
  const out = [];
  for (const block of content) {
    if (block === null || typeof block !== "object")
      continue;
    const b = block;
    const type = b["type"];
    if (type === "text" && typeof b["text"] === "string") {
      out.push(pieceOf(b["text"], role, author));
      continue;
    }
    if (type === "tool_use") {
      const name = b["name"];
      const expansion = typeof name === "string" && RECALL_TOOL_NAME.test(name) ? expansionIdsOf(b["input"]) : undefined;
      const id = b["id"];
      const arg = typeof name === "string" ? toolCallArg(name, b["input"]) : undefined;
      const call = typeof name === "string" && typeof id === "string" && id.length > 0 ? { id, name, ...arg === undefined ? {} : { arg } } : undefined;
      out.push({
        text: "",
        source: "tool",
        ...expansion === undefined ? {} : { expansion },
        ...call === undefined ? {} : { call }
      });
    } else if (type === "tool_result") {
      out.push({ text: "", source: "tool" });
    } else if (type === "image") {
      out.push({ text: "", source: "image" });
    } else if (type === "document") {
      out.push({ text: "", source: "file" });
    }
  }
  return out;
}
var WAKE_HEAD_MAX_BYTES = 256 * 1024;
var WAKE_HEAD_MAX_LINES = 40;
var COUNTERPARTS_HOOK_COMMAND = /(adapters[/\\]claude-code[/\\]bin[/\\]hook\.js|claude-code[/\\]bin[/\\]hook\.ts)(?=$|["'\s])|counterparts-hook/;
var WAKE_HEAD_PREFIX = "<!-- counterparts:wake ";
var WAKE_TAIL_PREFIX = "<!-- counterparts:wake/end ";
var WAKE_HEAD_SENTINEL = /^<!-- counterparts:wake [^>\n]*elements=(\d+) bytes=(\d+) -->/;
var WAKE_TAIL_SENTINEL = /^<!-- counterparts:wake\/end [^>\n]*elements=(\d+) bytes=(\d+) -->/;
var SENTINEL_MAX_BYTES = 400;
var ABSENT = {
  present: false,
  elements: null,
  bytes: null,
  matchesExpected: false
};
function sight(prefix, re, text, expected) {
  let first = null;
  let from = text.indexOf(prefix);
  while (from !== -1) {
    const end = Math.min(text.length, from + SENTINEL_MAX_BYTES);
    const m = re.exec(text.slice(from, end));
    if (m !== null) {
      const matchesExpected = expected !== null && m[0] === expected;
      const seen = {
        present: true,
        elements: Number(m[1]),
        bytes: Number(m[2]),
        matchesExpected
      };
      if (matchesExpected)
        return seen;
      if (first === null)
        first = seen;
    }
    from = text.indexOf(prefix, from + 1);
  }
  return first ?? ABSENT;
}
var NO_ARRIVAL = {
  reason: "not-read",
  found: false,
  head: ABSENT,
  tail: ABSENT,
  headPrinted: ABSENT,
  tailPrinted: ABSENT,
  contentRecorded: false,
  contentBytes: 0,
  stdoutBytes: 0,
  linesRead: 0,
  bytesRead: 0,
  corrupt: 0
};
function readHead(path, maxBytes) {
  let fd;
  try {
    if (!statSync(path).isFile())
      return null;
    fd = openSync(path, FS.O_RDONLY | FS.O_NONBLOCK);
    if (!fstatSync(fd).isFile())
      return null;
    const buf = Buffer.allocUnsafe(maxBytes);
    const read = readSync(fd, buf, 0, maxBytes, 0);
    return { text: buf.toString("utf8", 0, read), bytes: read };
  } catch {
    return null;
  } finally {
    if (fd !== undefined) {
      try {
        closeSync(fd);
      } catch {}
    }
  }
}
function readWakeArrival(path, opts = {}) {
  if (path === undefined || path.trim().length === 0)
    return { ...NO_ARRIVAL, reason: "absent" };
  if (!existsSync(path))
    return { ...NO_ARRIVAL, reason: "absent" };
  const maxBytes = opts.maxBytes ?? WAKE_HEAD_MAX_BYTES;
  const maxLines = opts.maxLines ?? WAKE_HEAD_MAX_LINES;
  const command = opts.command ?? COUNTERPARTS_HOOK_COMMAND;
  const head = readHead(path, maxBytes);
  if (head === null)
    return { ...NO_ARRIVAL, reason: "unreadable" };
  const lines = head.text.split(`
`);
  if (head.bytes >= maxBytes && lines.length > 1)
    lines.pop();
  let corrupt = 0;
  let linesRead = 0;
  for (const line of lines) {
    if (linesRead >= maxLines)
      break;
    if (line.trim().length === 0)
      continue;
    linesRead += 1;
    let entry;
    try {
      entry = JSON.parse(line);
    } catch {
      corrupt += 1;
      continue;
    }
    if (!isEntry(entry)) {
      corrupt += 1;
      continue;
    }
    if (entry["type"] !== "attachment")
      continue;
    const att = entry["attachment"];
    if (att === null || typeof att !== "object" || Array.isArray(att))
      continue;
    const a = att;
    if (a["type"] !== "hook_success" || a["hookEvent"] !== "SessionStart")
      continue;
    if (typeof a["command"] !== "string" || !command.test(a["command"]))
      continue;
    const contentRecorded = typeof a["content"] === "string";
    const content = contentRecorded ? a["content"] : "";
    const stdout = typeof a["stdout"] === "string" ? a["stdout"] : "";
    const expect = opts.expect ?? null;
    return {
      reason: "read",
      found: true,
      head: sight(WAKE_HEAD_PREFIX, WAKE_HEAD_SENTINEL, content, null),
      tail: sight(WAKE_TAIL_PREFIX, WAKE_TAIL_SENTINEL, content, expect),
      headPrinted: sight(WAKE_HEAD_PREFIX, WAKE_HEAD_SENTINEL, stdout, null),
      tailPrinted: sight(WAKE_TAIL_PREFIX, WAKE_TAIL_SENTINEL, stdout, expect),
      contentRecorded,
      contentBytes: Buffer.byteLength(content, "utf8"),
      stdoutBytes: Buffer.byteLength(stdout, "utf8"),
      linesRead,
      bytesRead: head.bytes,
      corrupt
    };
  }
  return { ...NO_ARRIVAL, reason: "read", linesRead, bytesRead: head.bytes, corrupt };
}
var COUNTERPARTS_TOOL = /^mcp__counterparts__/;
var SPILL_MAX_BYTES = 64 * 1024 * 1024;
var PERSISTED = /^<persisted-output>[ \t]*\r?\n(?:Output too large \(([^)\n]{1,40})\)\. Full output saved to: |Output exceeded the [^\n]{1,40} persist limit; only the first )/;
var UNSAVED = /^<truncated-output>[ \t]*\r?\nOutput too large \(([^)\n]{1,40})\)\. It could not be saved, so only the first /;
var TOKENS = /^Error: result \((\d[\d.,'\u00A0\u202F ]{0,19} characters)[^)\n]{0,80}\) exceeds maximum allowed tokens\. (?:Output has been saved to |Failed to save output to file: )/;
var TOKEN_CUT = /\n[ \t]*\[OUTPUT TRUNCATED - exceeded \d{1,9} token limit\][ \t]*\r?\n\s*The tool output was truncated\.[^\n]{0,400}$/;
var TOKEN_CUT_TAIL = 800;
function spillOf(content) {
  const texts = typeof content === "string" ? [content] : Array.isArray(content) ? content.flatMap((b) => isEntry(b) && b["type"] === "text" && typeof b["text"] === "string" ? [b["text"]] : []) : [];
  const first = texts[0];
  const last = texts[texts.length - 1];
  if (first === undefined || last === undefined)
    return null;
  const head = first.trimStart();
  let m = PERSISTED.exec(head);
  if (m !== null)
    return { shape: "persisted", said: m[1] ?? null };
  m = UNSAVED.exec(head);
  if (m !== null)
    return { shape: "unsaved", said: m[1] ?? null };
  m = TOKENS.exec(head);
  if (m !== null)
    return { shape: "tokens", said: m[1] ?? null };
  if (TOKEN_CUT.test(last.slice(-TOKEN_CUT_TAIL)))
    return { shape: "token-cut", said: null };
  return null;
}
function parseToolSpills(raw, opts = {}) {
  const ours = opts.tool ?? COUNTERPARTS_TOOL;
  const calls = new Map;
  const answered = new Set;
  const cutIds = new Set;
  const spills = [];
  let corrupt = 0;
  const judge = (id, content, budget) => {
    const call = calls.get(id);
    if (call === undefined)
      return;
    answered.add(id);
    if (cutIds.has(id))
      return;
    const cut = spillOf(content);
    if (cut === null)
      return;
    cutIds.add(id);
    spills.push({ tool: call.tool, phase: call.phase, shape: budget ? "turn-budget" : cut.shape, said: cut.said, part: call.part, dream: call.dream });
  };
  for (const line of raw.split(`
`)) {
    if (line.trim().length === 0)
      continue;
    let entry;
    try {
      entry = JSON.parse(line);
    } catch {
      corrupt += 1;
      continue;
    }
    if (!isEntry(entry)) {
      corrupt += 1;
      continue;
    }
    if (entry["type"] === "content-replacement") {
      const swaps = entry["replacements"];
      for (const r of Array.isArray(swaps) ? swaps : []) {
        if (isEntry(r) && r["kind"] === "tool-result" && typeof r["toolUseId"] === "string")
          judge(r["toolUseId"], r["replacement"], true);
      }
      continue;
    }
    const message = entry["message"];
    const content = isEntry(message) ? message["content"] : undefined;
    if (!Array.isArray(content))
      continue;
    for (const block of content) {
      if (!isEntry(block))
        continue;
      const id = block["id"];
      const name = block["name"];
      if (block["type"] === "tool_use" && typeof id === "string" && typeof name === "string" && ours.test(name)) {
        const input = block["input"];
        const arg = (k) => isEntry(input) ? input[k] : undefined;
        const part = arg("part");
        const dream = arg("dream");
        calls.set(id, {
          tool: name,
          phase: typeof arg("phase") === "string" ? arg("phase") : null,
          part: typeof part === "number" && Number.isInteger(part) ? part : typeof part === "string" && /^\d+$/.test(part) ? Number(part) : null,
          dream: typeof dream === "string" ? dream : null
        });
        continue;
      }
      const answers = block["tool_use_id"];
      if (block["type"] !== "tool_result" || typeof answers !== "string")
        continue;
      judge(answers, block["content"], false);
    }
  }
  const whole = [];
  for (const id of answered) {
    if (cutIds.has(id))
      continue;
    const call = calls.get(id);
    if (call !== undefined)
      whole.push({ tool: call.tool, phase: call.phase, part: call.part, dream: call.dream });
  }
  return { results: answered.size, spills, whole, corrupt };
}
function childUsage(output) {
  const n = (x) => typeof x === "number" && Number.isFinite(x) && x >= 0 ? x : 0;
  for (const line of (output ?? "").split(`
`).reverse()) {
    if (!line.includes('"result"'))
      continue;
    try {
      const o = JSON.parse(line);
      if (o === null || typeof o !== "object" || o.type !== "result")
        continue;
      if (o.usage === null || typeof o.usage !== "object" || Array.isArray(o.usage))
        continue;
      const u = o.usage;
      const counts = ["input_tokens", "output_tokens", "cache_read_input_tokens", "cache_creation_input_tokens"];
      if (!counts.some((k) => typeof u[k] === "number" && Number.isFinite(u[k]) && u[k] >= 0))
        continue;
      return {
        input: n(u["input_tokens"]),
        output: n(u["output_tokens"]),
        cacheRead: n(u["cache_read_input_tokens"]),
        cacheCreate: n(u["cache_creation_input_tokens"]),
        costUsd: n(o.total_cost_usd)
      };
    } catch {
      continue;
    }
  }
  return null;
}

// src/adapters/claude-code/claim.ts
import { createHash, randomBytes } from "crypto";
import { closeSync as closeSync2, mkdirSync, openSync as openSync2, readdirSync, renameSync, rmSync, rmdirSync, statSync as statSync2 } from "fs";
import { dirname, join } from "path";
var CLAIMS_DIR = "claims";
var CLAIMS_FILE = "hook-claims.sqlite";
var CLAIMS_ROW = "adapter.hook.claims";
var CLAIM_WINDOW_MS = 15000;
var CLAIM_KEEP = 64;
var CLAIM_WAIT_MS = 500;
function claimsPath(dataDir) {
  return join(sessionsDir(dataDir), CLAIMS_DIR, CLAIMS_FILE);
}
var CLAIMS_DDL = "CREATE TABLE IF NOT EXISTS claims (key TEXT PRIMARY KEY, value TEXT NOT NULL)";
function updateClaims(dataDir, fn, onWait) {
  const path = claimsPath(dataDir);
  const met = fileIdentity(path);
  let oneMore = true;
  const once = () => {
    try {
      transactClaims(path, fn);
    } catch (err) {
      if (isLocked(err))
        onWait?.("busy");
      throw err;
    }
  };
  const transact = () => {
    try {
      once();
    } catch (err) {
      if (!oneMore || !sidecarGone(err))
        throw err;
      oneMore = false;
      once();
    }
  };
  try {
    transact();
    return { setAside: null };
  } catch (err) {
    let setAside = null;
    if (fileIdentity(path) === met) {
      if (isUnreadableDatabase(err))
        setAside = setClaimsAside(path, met, onWait);
      else if (isLocked(err))
        throw err;
      else if (!awaitSetAside(path, met, onWait) && fileIdentity(path) === met)
        throw err;
    }
    transact();
    return { setAside };
  }
}
function sidecarGone(err) {
  const e = err;
  return e?.code === "SQLITE_IOERR_DELETE_NOENT" || e?.errcode === 5898;
}
var CLAIMS_SET_ASIDE_PREFIX = "hook-claims.unreadable-";
var CLAIMS_SET_ASIDE_SUFFIX = ".sqlite";
var SET_ASIDE_LOCK = "hook-claims.setting-aside";
var SET_ASIDE_STALE_MS = 5000;
function fileIdentity(path) {
  try {
    const st = statSync2(path, { bigint: true });
    return `${String(st.dev)}:${String(st.ino)}`;
  } catch {
    return null;
  }
}
function setClaimsAside(path, met, onWait, now = Date.now()) {
  const dir = dirname(path);
  const lock = join(dir, SET_ASIDE_LOCK);
  let mine = takeSetAsideLock(lock, path, met, onWait);
  if (mine === null) {
    if (awaitSetAside(path, met, onWait))
      return null;
    mine = takeSetAsideLock(lock, path, met, onWait);
    if (mine === null) {
      awaitSetAside(path, met, onWait);
      return null;
    }
  }
  try {
    if (met === null || fileIdentity(path) !== met)
      return null;
    const name = `${CLAIMS_SET_ASIDE_PREFIX}${String(now)}${CLAIMS_SET_ASIDE_SUFFIX}`;
    const aside = join(dir, name);
    for (const sidecar of ["-wal", "-shm"]) {
      try {
        renameSync(`${path}${sidecar}`, `${aside}${sidecar}`);
      } catch {}
    }
    renameSync(path, aside);
    for (const other of readdirSync(dir)) {
      if (other.startsWith(CLAIMS_SET_ASIDE_PREFIX) && !other.startsWith(name))
        rmSync(join(dir, other), { force: true });
    }
    return aside;
  } finally {
    releaseSetAsideLock(lock, mine);
  }
}
function awaitSetAside(path, met, onWait) {
  const lock = lockAge(join(dirname(path), SET_ASIDE_LOCK));
  if (lock === null || lock.age > SET_ASIDE_STALE_MS)
    return false;
  onWait?.("set-aside");
  const until = Date.now() + CLAIM_WAIT_MS;
  while (fileIdentity(path) === met && Date.now() < until)
    sleepSync(5);
  return true;
}
function lockAge(lock) {
  try {
    const st = statSync2(lock, { bigint: true });
    return { id: `${String(st.dev)}:${String(st.ino)}`, age: Math.abs(Date.now() - Number(st.mtimeMs)) };
  } catch {
    return null;
  }
}
function takeSetAsideLock(lock, path, met, onWait) {
  try {
    mkdirSync(lock);
    return { id: fileIdentity(lock) };
  } catch (err) {
    if (err?.code !== "EEXIST")
      throw err;
  }
  const judged = lockAge(lock);
  if (judged === null || judged.age <= SET_ASIDE_STALE_MS)
    return null;
  const moved = `${lock}.stale-${String(process.pid)}`;
  try {
    renameSync(lock, moved);
  } catch {
    return null;
  }
  try {
    const taken = fileIdentity(moved);
    if (taken !== judged.id) {
      renameSync(moved, lock);
      awaitSetAside(path, met, onWait);
      if (fileIdentity(path) !== met && fileIdentity(lock) === taken)
        rmdirSync(lock);
      return null;
    }
    rmdirSync(moved);
    mkdirSync(lock);
    return { id: fileIdentity(lock) };
  } catch {
    try {
      rmdirSync(moved);
    } catch {}
    return null;
  }
}
function releaseSetAsideLock(lock, held) {
  try {
    if (held.id === null || fileIdentity(lock) === held.id)
      rmdirSync(lock);
  } catch {}
}
function sleepSync(ms) {
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
}
function claimsSetAside(dataDir) {
  let names;
  try {
    names = readdirSync(dirname(claimsPath(dataDir)));
  } catch {
    return null;
  }
  let newest = null;
  for (const name of names) {
    if (!name.startsWith(CLAIMS_SET_ASIDE_PREFIX) || !name.endsWith(CLAIMS_SET_ASIDE_SUFFIX))
      continue;
    const at = Number(name.slice(CLAIMS_SET_ASIDE_PREFIX.length, -CLAIMS_SET_ASIDE_SUFFIX.length));
    if (!Number.isFinite(at))
      continue;
    if (newest === null || at > newest.at)
      newest = { name, at };
  }
  return newest;
}
function transactClaims(path, fn) {
  mkdirSync(dirname(path), { recursive: true, mode: 448 });
  try {
    closeSync2(openSync2(path, "wx", 384));
  } catch {}
  const db = openDb(path, { wal: true });
  try {
    db.exec(`PRAGMA busy_timeout = ${String(CLAIM_WAIT_MS)}`);
    db.exec("PRAGMA synchronous = NORMAL");
    db.exec("PRAGMA wal_autocheckpoint = 100");
    db.exec(CLAIMS_DDL);
    let committing = false;
    try {
      db.transaction(() => {
        const row = db.get("SELECT value FROM claims WHERE key = ?", CLAIMS_ROW);
        const next = fn(row?.value);
        if (next !== undefined)
          db.run("INSERT OR REPLACE INTO claims (key, value) VALUES (?, ?)", CLAIMS_ROW, next);
        committing = true;
      });
    } catch (err) {
      if (!committing || !sidecarGone(err))
        throw err;
    }
  } finally {
    db.close();
  }
}
function text(payload, field) {
  const v = payload[field];
  return typeof v === "string" ? v : "";
}
function digest(value) {
  return value.length === 0 ? "" : createHash("sha256").update(value).digest("hex").slice(0, 32);
}
function deliveryClaimKey(name, payload) {
  const session = text(payload, "session_id");
  if (session.length === 0)
    return null;
  const parts = [
    session,
    name,
    text(payload, "prompt_id"),
    text(payload, "agent_id"),
    text(payload, "source"),
    payload["stop_hook_active"] === true ? "re-fired" : "",
    digest(text(payload, "prompt")),
    digest(text(payload, "last_assistant_message")),
    text(payload, "reason"),
    text(payload, "trigger"),
    digest(text(payload, "custom_instructions"))
  ];
  return digest(JSON.stringify(parts));
}
function firesOnce(name, payload) {
  if (name === "session-start")
    return ["startup", "clear", "fork"].includes(text(payload, "source"));
  if (name === "user-prompt-submit")
    return text(payload, "prompt_id").length > 0;
  return false;
}
function readClaims(raw) {
  if (raw === undefined)
    return {};
  try {
    const parsed = JSON.parse(raw);
    if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed))
      return {};
    const out = {};
    for (const [k, v] of Object.entries(parsed)) {
      if (!Array.isArray(v) || typeof v[0] !== "number" || !Number.isFinite(v[0]))
        continue;
      const at = v[0];
      const started = typeof v[2] === "number" && Number.isFinite(v[2]) ? v[2] : at;
      const ended = typeof v[3] === "number" && Number.isFinite(v[3]) ? v[3] : undefined;
      const token = typeof v[4] === "string" && v[4].length > 0 ? v[4] : undefined;
      out[k] = {
        at,
        side: typeof v[1] === "string" ? v[1] : "",
        started,
        ...ended === undefined ? {} : { ended },
        ...token === undefined ? {} : { token }
      };
    }
    return out;
  } catch {
    return {};
  }
}
function writeClaims(claims) {
  return JSON.stringify(Object.fromEntries(Object.entries(claims).map(([k, h]) => [
    k,
    h.token !== undefined ? [h.at, h.side, h.started, h.ended ?? null, h.token] : h.ended === undefined ? [h.at, h.side, h.started] : [h.at, h.side, h.started, h.ended]
  ])));
}
function claimStep(current, attempt) {
  const { key, now, started } = attempt;
  const fresh = (h) => Math.abs(now - Math.max(h.at, h.ended ?? h.at)) < CLAIM_WINDOW_MS;
  const claims = readClaims(current);
  const held = claims[key];
  if (held !== undefined && held.token === attempt.token)
    return { next: undefined, heldBy: null };
  if (held !== undefined && fresh(held) && (attempt.once || held.ended === undefined || started < held.ended)) {
    return { next: undefined, heldBy: held.side };
  }
  const kept = Object.entries(claims).filter(([k, h]) => k !== key && fresh(h)).sort((a, b) => b[1].at - a[1].at).slice(0, CLAIM_KEEP - 1);
  return { next: writeClaims(Object.fromEntries([[key, { at: now, side: attempt.side, started, token: attempt.token }], ...kept])), heldBy: null };
}
function codeOf(err) {
  const e = err;
  if (typeof e?.errcode === "number")
    return `SQLITE_${String(e.errcode)}`;
  if (typeof e?.code === "string" && /^[A-Za-z0-9_]{1,40}$/.test(e.code))
    return e.code;
  return typeof e?.name === "string" && /^[A-Za-z0-9_]{1,40}$/.test(e.name) ? e.name : "unknown";
}
function claimDelivery(doors, input) {
  if (input.key === null)
    return { outcome: "unclaimed", detail: "no session id" };
  if (input.observer)
    return { outcome: "unclaimed", detail: "observer" };
  const key = input.key;
  const now = input.now ?? Date.now();
  const started = input.started ?? performance.timeOrigin;
  const attempt = { key, side: input.side, now, started, once: input.once === true, token: randomBytes(6).toString("hex") };
  const seen = { heldBy: null };
  let setAside = null;
  try {
    ({ setAside } = updateClaims(doors.store.dir, (current) => {
      const step = claimStep(current, attempt);
      seen.heldBy = step.heldBy;
      return step.next;
    }, input.onWait));
  } catch (err) {
    const detail = err instanceof Error ? err.message : String(err);
    const code = codeOf(err);
    return isLocked(err) ? { outcome: "unclaimed", detail, code, busy: true } : { outcome: "unclaimed", detail, code };
  }
  const rebuilt = setAside === null ? {} : { setAside };
  const winner = seen.heldBy;
  if (winner === null)
    return { outcome: "won", at: now, token: attempt.token, ...rebuilt };
  try {
    doors.noteAdapterEvent(HOOK_CLAIM_LOST_EVENT, {
      hook: input.hook,
      session: input.sessionId,
      lost: input.side,
      won: winner.length === 0 ? null : winner
    });
  } catch {}
  return { outcome: "lost", heldBy: winner, ...rebuilt };
}
function finishClaim(doors, key, at, now = Date.now(), token) {
  let stamped = false;
  try {
    updateClaims(doors.store.dir, (current) => {
      stamped = false;
      const claims = readClaims(current);
      const held = claims[key];
      if (held === undefined || held.at !== at)
        return;
      if (token !== undefined && held.token !== undefined && held.token !== token)
        return;
      claims[key] = { ...held, ended: now };
      stamped = true;
      return writeClaims(claims);
    });
  } catch {
    return false;
  }
  return stamped;
}

// src/adapters/claude-code/doctor-checkout.ts
import { spawnSync } from "child_process";
import { existsSync as existsSync2 } from "fs";
import { dirname as dirname2, join as join2 } from "path";
import { fileURLToPath } from "url";
function runningRoot(from = dirname2(fileURLToPath(new URL("../adapters/claude-code/doctor-checkout.ts", import.meta.url).href))) {
  let dir = from;
  for (let i = 0;i < 8; i += 1) {
    if (existsSync2(join2(dir, "package.json")))
      return dir;
    const up = dirname2(dir);
    if (up === dir)
      return null;
    dir = up;
  }
  return null;
}
var CHECKOUT_TIMEOUT_MS = 2000;
var CHECKOUT_BUDGET_MS = 1000;
function gitIn(root, remainingMs, env) {
  return (args) => {
    const res = withHostUmask(() => spawnSync("git", ["-C", root, ...args], {
      timeout: remainingMs(),
      encoding: "utf8",
      windowsHide: true,
      env
    }));
    if (res.error !== undefined && res.error !== null) {
      const code = res.error.code ?? "";
      return { ok: false, out: "", failed: code === "ETIMEDOUT" ? "timeout" : "missing" };
    }
    if (res.signal !== null && res.signal !== undefined)
      return { ok: false, out: "", failed: "timeout" };
    if (res.status !== 0)
      return { ok: false, out: String(res.stdout ?? ""), failed: "status" };
    return { ok: true, out: String(res.stdout ?? ""), failed: null };
  };
}
var ORIGIN_MASTER = "refs/remotes/origin/master";
function readCheckout(opts = {}) {
  const root = opts.root === undefined ? runningRoot() : opts.root;
  const none = {
    branch: null,
    head: null,
    dirty: 0,
    behindBy: null,
    originMaster: null,
    atMaster: false,
    timedOut: false
  };
  if (root === null)
    return { reason: "not-a-repo", root: "", ...none };
  const now = opts.now ?? (() => Date.now());
  const ceiling = opts.timeoutMs ?? CHECKOUT_TIMEOUT_MS;
  const deadline = now() + (opts.budgetMs ?? CHECKOUT_BUDGET_MS);
  let timedOut = false;
  const run = opts.git ?? gitIn(root, () => Math.max(1, Math.min(ceiling, deadline - now())), opts.env ?? process.env);
  const git = (args) => {
    if (timedOut || now() >= deadline) {
      timedOut = true;
      return { ok: false, out: "", failed: "timeout" };
    }
    const res = run(args);
    if (res.failed === "timeout")
      timedOut = true;
    return res;
  };
  const gitDir = git(["rev-parse", "--git-dir"]);
  if (!gitDir.ok) {
    return {
      reason: gitDir.failed === "status" ? "not-a-repo" : "unreadable",
      root,
      ...none,
      timedOut
    };
  }
  const ref = git(["symbolic-ref", "-q", "--short", "HEAD"]);
  const branch = ref.ok && ref.out.trim().length > 0 ? ref.out.trim() : null;
  const headRead = git(["rev-parse", "--short", "HEAD"]);
  const head = headRead.ok && headRead.out.trim().length > 0 ? headRead.out.trim() : null;
  const statusRead = git(["status", "--porcelain", "--untracked-files=no"]);
  const dirty = statusRead.ok ? statusRead.out.split(`
`).filter((l) => l.trim().length > 0).length : 0;
  const originRead = git(["rev-parse", "--short", ORIGIN_MASTER]);
  const originMaster = originRead.ok && originRead.out.trim().length > 0 ? originRead.out.trim() : null;
  if (originMaster === null || head === null) {
    return { reason: "unreadable", root, branch, head, dirty, behindBy: null, originMaster, atMaster: false, timedOut };
  }
  const atMaster = head === originMaster;
  const ancestor = atMaster || git(["merge-base", "--is-ancestor", "HEAD", ORIGIN_MASTER]).ok;
  const countRead = ancestor && !atMaster ? git(["rev-list", "--count", `HEAD..${ORIGIN_MASTER}`]) : null;
  const behindBy = countRead !== null && countRead.ok ? Number.parseInt(countRead.out.trim(), 10) || 0 : null;
  if (timedOut) {
    return { reason: "unreadable", root, branch, head, dirty, behindBy, originMaster, atMaster, timedOut };
  }
  const reason = dirty > 0 ? "dirty" : atMaster ? "master" : ancestor ? "behind" : branch === null ? "detached" : "branch";
  return { reason, root, branch, head, dirty, behindBy, originMaster, atMaster, timedOut };
}
function checkoutIsGraded(reading) {
  return reading.reason !== "not-a-repo" && reading.reason !== "unreadable";
}
function checkoutFindings(reading) {
  const data = {
    reason: reading.reason,
    root: reading.root,
    branch: reading.branch,
    head: reading.head,
    dirty: reading.dirty,
    behindBy: reading.behindBy,
    originMaster: reading.originMaster,
    atMaster: reading.atMaster,
    timedOut: reading.timedOut
  };
  if (reading.reason === "not-a-repo") {
    return [finding("checkout", "green", "Checkout", "not a git checkout \u2014 an installed package, nothing to grade", "", data)];
  }
  if (reading.reason === "unreadable") {
    return [
      finding("checkout", "green", "Checkout", reading.timedOut ? `${reading.root} \u2014 git did not answer within ${CHECKOUT_BUDGET_MS} ms, so the checkout was not graded` : reading.head === null ? `${reading.root} \u2014 git did not answer, so the checkout was not graded` : `${reading.root} \u2014 no ${ORIGIN_MASTER} as last fetched, so there is nothing to grade against`, "", data)
    ];
  }
  const where = `${reading.branch ?? "detached"}@${reading.head ?? "?"}`;
  if (reading.reason === "master") {
    return [
      finding("checkout", "green", "Checkout", `${reading.root} at origin/master (${where}), clean`, "", data)
    ];
  }
  if (reading.reason === "behind") {
    return [
      finding("checkout", "amber", "Checkout", `${where} is behind origin/master by ${String(reading.behindBy ?? 0)} commit${reading.behindBy === 1 ? "" : "s"} as last fetched \u2014 master moved and this checkout did not`, `Move the checkout: git -C ${reading.root} pull --ff-only (the hooks run what is in that tree, not what is on the remote).`, data)
    ];
  }
  const what = reading.reason === "dirty" ? `the live hooks are running a modified checkout: ${where}, ${reading.dirty} tracked file${reading.dirty === 1 ? "" : "s"} modified` : `the live hooks are running an unmerged checkout: ${where}, which is not an ancestor of origin/master`;
  return [
    finding("checkout", "red", "Checkout", what, `Return ${reading.root} to origin/master (git -C ${reading.root} checkout master) \u2014 what is in that tree is live on the owner's memory.`, data)
  ];
}

// src/adapters/claude-code/standdown.ts
import { lstatSync, mkdirSync as mkdirSync2, readFileSync as readFileSync2, renameSync as renameSync2, writeFileSync } from "fs";
import { homedir } from "os";
import { join as join3 } from "path";
var STANDDOWN_TAIL = "Run: counterparts doctor";
var STANDDOWN_REASON_MAX_CHARS = 200;
var CONFIG_REFUSED = "CONFIG_REFUSED";
var CONFIG_UNREADABLE = "CONFIG_UNREADABLE";
var HOOK_FAILED = "HOOK_FAILED";
function isDeliberate(err) {
  return isStoreError(err, "IMPLICIT_DEFAULT_DIR_REFUSED") || isStoreError(err, "EXPLICIT_DIR_GUARD_MALFORMED") || isStoreError(err, "STORE_UNINITIALIZED");
}
var PLAIN_WORDS = {
  MEMORY_BODY_MISSING: "a memory's row is in the store and its words are not",
  MEMORY_META_MALFORMED: "a memory's metadata is not something this build can read",
  PROSE_PAYLOAD_MISMATCH: "a row and the memory it was read for disagree about which memory it is",
  PROSE_BODY_INVALID: "a memory has a body this build cannot write",
  ID_DANGLING: "a row points at a memory that is not in the store",
  ID_CYCLE: "a revision chain in the store points back at itself",
  ID_CHAIN_TOO_DEEP: "a revision chain in the store is longer than this build follows",
  SCHEMA_AHEAD: "this store was written by a newer build than the one running",
  STORE_PRE_ROWS: "this store keeps its memories in files, which this build does not read \u2014 it was written before the floor changed; the build that reads it is the tag floor/v5-last",
  MIGRATION_SNAPSHOT_FAILED: "upgrade not run \u2014 the copy taken first failed; the store is unchanged",
  STORE_ROLLED_BACK: "this store was rolled back to an older version; install that version, or run counterparts rollback --upgrade-again to upgrade it again",
  UNRELEASED_FORMAT_REFUSED: "this build carries a store format no release has shipped, so it won't upgrade your default memory; name another store, or set COUNTERPARTS_ALLOW_DEV_MIGRATION=1",
  SQLITE_UNAVAILABLE: "this runtime has no SQLite binding",
  DATA_DIR_FORBIDDEN: "the configured data dir is one this build refuses to open",
  STORE_UNINITIALIZED: "there is no store here yet, or it is a schema behind"
};
var OPEN_FAILED_WORDS = "the store would not open";
function preRowsReason(err) {
  if (!isStoreError(err, "STORE_PRE_ROWS"))
    return null;
  if (typeof err.detail["remedy"] !== "string")
    return null;
  return "this directory holds this build's store AND an older build's leftovers, so it will not " + "open either by guess \u2014 run counterparts doctor for the names and what to move";
}
function sqliteReason(err) {
  if (!isStoreError(err, "SQLITE_UNAVAILABLE") || err.detail["driver"] !== "node:sqlite")
    return null;
  const running = typeof err.detail["running"] === "string" ? err.detail["running"] : "this version";
  return `Node ${running} can't load node:sqlite; use Node 22.15 or later, or Bun`;
}
function migrationReason(err) {
  if (!isStoreError(err, "MIGRATION_SNAPSHOT_FAILED"))
    return null;
  const why = err.detail["reason"];
  const base = PLAIN_WORDS.MIGRATION_SNAPSHOT_FAILED ?? OPEN_FAILED_WORDS;
  return typeof why === "string" && why.length > 0 ? `${why} (${base})` : base;
}
function rollbackReason(err) {
  if (!isStoreError(err, "STORE_ROLLED_BACK") || err.detail["halfway"] !== true)
    return null;
  return "a rollback of this store stopped halfway; run counterparts rollback --undo, and don't install the older version first";
}
function describeFault(err) {
  try {
    return readFault(err);
  } catch {
    return { code: HOOK_FAILED, reason: OPEN_FAILED_WORDS, kind: "persistent" };
  }
}
function readFault(err) {
  const kind = isLocked(err) ? "transient" : "persistent";
  if (isStoreError(err)) {
    return {
      code: err.code,
      reason: preRowsReason(err) ?? migrationReason(err) ?? rollbackReason(err) ?? sqliteReason(err) ?? PLAIN_WORDS[err.code] ?? OPEN_FAILED_WORDS,
      kind
    };
  }
  const message = err instanceof Error ? err.message : String(err);
  return {
    code: HOOK_FAILED,
    reason: message.trim().length === 0 ? OPEN_FAILED_WORDS : message,
    kind
  };
}
function classifyStandDown(err) {
  return isDeliberate(err) ? null : describeFault(err);
}
function faultPath(err) {
  if (!isStoreError(err))
    return null;
  const path = err.detail["path"];
  return typeof path === "string" && path.length > 0 ? path : null;
}
function faultId(err) {
  if (!isStoreError(err))
    return null;
  const id = err.detail["id"];
  return typeof id === "string" && id.length > 0 ? id : null;
}
function oneLine(text2) {
  return text2.replace(/\s+/g, " ").trim();
}
function tildeHome(text2, home = homedir()) {
  return home.length > 1 ? text2.split(home).join("~") : text2;
}
function standDownMessage(fault) {
  if (fault.say !== undefined)
    return fault.say.person;
  const reason = tildeHome(oneLine(fault.reason));
  const said = reason.length <= STANDDOWN_REASON_MAX_CHARS ? reason : `${reason.slice(0, STANDDOWN_REASON_MAX_CHARS - 1)}\u2026`;
  return `Counterparts memory is OFF for this session: ${said} (${fault.code}). ${STANDDOWN_TAIL}`;
}
function newerStoreSay(fault, words) {
  const lower = `${words.charAt(0).toLowerCase()}${words.slice(1)}`;
  return {
    ...fault,
    say: {
      person: `Counterparts memory is OFF in this window: ${lower}`,
      model: `Counterparts memory is off in this window: ${lower} Until then no memories are loaded and nothing said ` + "here is remembered. Don't act as if you remember earlier sessions; tell the person this step."
    }
  };
}
function aheadWriter(dbPath, loaded) {
  if (dbPath === null || dbPath.length === 0)
    return null;
  try {
    const wrote = versionCore(peekMeta(dbPath, WAKE_BUILD_KEY));
    return coreNewer(wrote, loaded) ? wrote : null;
  } catch {
    return null;
  }
}
var BUSY_TURN_MESSAGE = "Counterparts skipped this turn: the memory database was busy (database is locked). " + "If this keeps happening, run: counterparts doctor";
var BUSY_SESSION_START_MESSAGE = "Counterparts could not load memory at session start: the memory database was busy. " + "This session has no wake; recall will work once the database is free. " + "If this keeps happening, run: counterparts doctor";
var TRANSIENT_ESCALATE_AFTER = 5;
function busyWedgedMessage(count) {
  return `Counterparts has skipped ${String(count)} turns this session: the memory database stays ` + "busy (database is locked). Memory is effectively off until that clears. " + "Run: counterparts doctor";
}
var STANDDOWN_MARKER_SUFFIX = ".standdown.json";
function standDownMarkerPath(dataDir, sessionId) {
  if (!isSessionId(sessionId))
    return null;
  return join3(dataDir, SESSIONS_DIR, `${sessionId}${STANDDOWN_MARKER_SUFFIX}`);
}
function readMark(dataDir, sessionId) {
  if (dataDir === undefined || dataDir.length === 0)
    return null;
  const path = standDownMarkerPath(dataDir, sessionId);
  if (path === null)
    return null;
  let raw;
  try {
    assertSafeDataDir(dataDir);
    raw = JSON.parse(readFileSync2(path, "utf8"));
  } catch {
    return null;
  }
  if (raw === null || typeof raw !== "object" || Array.isArray(raw))
    return null;
  const rec = raw;
  const t = rec["transient"];
  const trans = t !== null && typeof t === "object" ? t : {};
  return {
    sessionId: typeof rec["sessionId"] === "string" ? rec["sessionId"] : sessionId,
    at: typeof rec["at"] === "string" ? rec["at"] : "",
    event: typeof rec["event"] === "string" ? rec["event"] : "",
    code: typeof rec["code"] === "string" ? rec["code"] : "",
    told: rec["told"] === undefined ? true : rec["told"] === true,
    transient: {
      count: typeof trans["count"] === "number" && Number.isFinite(trans["count"]) ? Math.max(0, Math.floor(trans["count"])) : 0,
      at: typeof trans["at"] === "string" ? trans["at"] : "",
      told: trans["told"] === true,
      escalated: trans["escalated"] === true
    }
  };
}
function writeMark(dataDir, sessionId, mark) {
  if (dataDir === undefined || dataDir.length === 0)
    return false;
  const path = standDownMarkerPath(dataDir, sessionId);
  if (path === null)
    return false;
  const tmp = `${path}.${String(process.pid)}.tmp`;
  try {
    assertSafeDataDir(dataDir);
    const there = lstatSync(path, { throwIfNoEntry: false });
    if (there !== undefined && !there.isFile())
      return false;
    mkdirSync2(join3(dataDir, SESSIONS_DIR), { recursive: true });
    writeFileSync(tmp, `${JSON.stringify(mark)}
`, { encoding: "utf8", mode: 384 });
    renameSync2(tmp, path);
    return true;
  } catch {
    return false;
  }
}
function decideSay(fault, hook, sessionId, prior, at = Date.now()) {
  const now = new Date(at).toISOString();
  const was = prior?.transient ?? { count: 0, at: "", told: false, escalated: false };
  const base = {
    sessionId,
    at: now,
    event: hook,
    code: fault.code,
    told: prior?.told === true,
    transient: was
  };
  if (fault.kind === "persistent") {
    const say2 = hook === "session-start" || !base.told;
    return {
      message: say2 ? standDownMessage(fault) : null,
      model: say2 ? fault.say?.model ?? null : null,
      mark: { ...base, told: base.told || say2 }
    };
  }
  const count = was.count + 1;
  if (count >= TRANSIENT_ESCALATE_AFTER && !was.escalated) {
    return {
      message: busyWedgedMessage(count),
      model: null,
      mark: { ...base, transient: { count, at: now, told: true, escalated: true } }
    };
  }
  const say = !was.told && (hook === "session-start" || count >= 2);
  return {
    message: say ? hook === "session-start" ? BUSY_SESSION_START_MESSAGE : BUSY_TURN_MESSAGE : null,
    model: null,
    mark: { ...base, transient: { count, at: now, told: was.told || say, escalated: was.escalated } }
  };
}

// src/adapters/claude-code/doctor-open.ts
import { mkdirSync as mkdirSync3, rmSync as rmSync2 } from "fs";
import { join as join4 } from "path";
function probePreMigration(storeDir, snapshotsDir) {
  const dbPath = paths.operational(storeDir);
  const pending = pendingMigration(dbPath);
  if (pending === null)
    return null;
  const dir = preMigrationDir(dbPath, snapshotsDir);
  try {
    const real = assertPreMigrationTarget(dbPath, dir);
    const instant = new Date().toISOString().replace(/[:.]/g, "-");
    const probe = join4(real, `.partial-${instant}-${String(process.pid)}`);
    const first = mkdirSync3(probe, { recursive: true });
    rmSync2(first ?? probe, { recursive: true, force: true });
    return { ...pending, dir, problem: null };
  } catch (err) {
    return { ...pending, dir, problem: err instanceof Error ? err.message : String(err) };
  }
}
function readCounterpartOpen(dir, open = (d) => Counterpart.open({ dir: d, observer: true }), snapshotsDir) {
  let opened = null;
  const migration = probePreMigration(dir, snapshotsDir);
  const behind = migration === null ? {} : { migration };
  try {
    opened = open(dir);
    return {
      ...behind,
      dir,
      ok: true,
      code: null,
      reason: "",
      migratable: false,
      busy: false,
      path: null,
      id: null
    };
  } catch (err) {
    const fault = describeFault(err);
    return {
      ...behind,
      dir,
      ok: false,
      code: fault.code,
      reason: fault.reason,
      migratable: isStoreError(err, "STORE_UNINITIALIZED"),
      busy: fault.kind === "transient",
      path: faultPath(err),
      id: faultId(err)
    };
  } finally {
    try {
      opened?.close();
    } catch {}
  }
}
function openFindings(reading, opts = {}) {
  if (reading.code === "STORE_ROLLED_BACK")
    return [];
  const data = {
    dir: reading.dir,
    ok: reading.ok,
    code: reading.code,
    busy: reading.busy,
    path: reading.path
  };
  const m = reading.migration;
  if (m !== undefined) {
    const upgrade = { ...data, found: m.found, expected: m.expected, snapshotsDir: m.dir, problem: m.problem };
    return [
      m.problem !== null ? finding("store-open", "red", "Store open", `${reading.dir} is on schema v${m.found} and this build needs v${m.expected}; the copy taken before the upgrade cannot be made (${m.problem}), so every hook stands down with MIGRATION_SNAPSHOT_FAILED`, `Make ${m.dir ?? "a snapshots directory"} writable${m.dir === null ? " and name it in snapshots.dir" : " (or point snapshots.dir at one outside the store)"}; the store is unchanged, and the previous build still opens it.`, upgrade) : finding("store-open", "amber", "Store open", `${reading.dir} is on schema v${m.found}; the next session copies it to ${m.dir ?? "?"} and upgrades it to v${m.expected}`, "Nothing to do: start a session, then run counterparts doctor again.", upgrade)
    ];
  }
  if (reading.ok) {
    return [
      finding("store-open", "green", "Store open", `${reading.dir} opens as a session opens it`, "", data)
    ];
  }
  const said = `${reading.dir}: will not open \u2014 ${reading.code ?? "?"}: ${reading.reason}`;
  if (reading.busy) {
    return [
      finding("store-open", "amber", "Store open", `${reading.dir}: the database was busy right now, so the open was not graded`, "Run: counterparts doctor again. If it stays busy, something is holding the store \u2014 read the Journal line.", data)
    ];
  }
  if (reading.migratable) {
    return [
      finding("store-open", "amber", "Store open", `${said} \u2014 read as an instrument, which may not write at open`, "The next hook to run as owner initializes or migrates it; run: counterparts install if none does.", data)
    ];
  }
  return [
    finding("store-open", "red", "Store open", said, reading.code === "SCHEMA_AHEAD" && opts.aheadFix !== undefined ? `Every session's hooks running this copy stand down here. ${opts.aheadFix}` : reading.path !== null ? `Every session's hooks stand down here. Restore ${reading.path} \u2014 a row in this store points at it, and the read path chases it at every open.` : reading.id !== null ? `Every session's hooks stand down here: no wake, no recall, no capture. The row the read path ` + `met is ${reading.id} \u2014 its words are gone and its content hash still names them, which no write ` + `path in this build produces. THERE MAY BE MORE THAN ONE: this names the row that threw, and ` + `counterparts verify --dir <store> lists every such row. Two ways out, both the owner's call: ` + `restore a snapshot over the store (see the Snapshot line), or remove those rows \u2014 ` + `counterparts remove <id> --confirm --dir <store> \u2014 which tombstones each one and lets sessions ` + `start again, permanently and without its words.` : "Every session's hooks stand down here: no wake, no recall, no capture. The code names what the read path met.", data)
  ];
}
function journalFindings(store) {
  const mode = journalModeOf(paths.operational(store.dir));
  const data = { mode };
  if (mode === "wal") {
    return [
      finding("journal", "green", "Journal mode", `wal (busy timeout ${BUSY_TIMEOUT_MS} ms)`, "", data)
    ];
  }
  return [
    finding("journal", "amber", "Journal mode", `${mode}, not wal \u2014 several processes hold this store open at once, and only in wal does a reader never wait for the writer`, "Open one session, or run any command that writes: the next writer open converts it. If it keeps reading this, something on an older build is opening the store and setting it back.", data)
  ];
}
function journalCopyFindings(store) {
  const day = store.livedDay();
  const failed = newestRows(store, JOURNAL_COPY_FAILED_EVENT, 1, day);
  if (failed.unknown || failed.rows.length === 0)
    return [];
  const newestFailed = failed.rows[failed.rows.length - 1];
  const written = newestRows(store, JOURNAL_COPY_WRITTEN_EVENT, 1, day);
  const newestWritten = written.rows[written.rows.length - 1];
  if (newestWritten !== undefined && newestWritten.seq > newestFailed.seq)
    return [];
  const payload = payloadOf(newestFailed);
  const reason = typeof payload["reason"] === "string" ? payload["reason"] : "no reason recorded";
  const on = typeof payload["date"] === "string" ? payload["date"] : "(date unrecorded)";
  const episode = newestFailed.ref ?? "(unrecorded)";
  return [
    finding("journal-copy", "amber", "Journal copy", `the readable copy of the journal could not be written on ${on} (${episode}: ${reason}), and nothing has written one since. The chapters themselves are rows in the database and are unharmed.`, "Check that the store directory is writable; the next chapter or the next session boundary writes it again, and deleting journal/ loses nothing.", { episode, reason, on })
  ];
}
var SUMMARY_WINDOW_DAYS = 7;
function chapterSummaryFindings(store) {
  const since = store.now() - SUMMARY_WINDOW_DAYS * 86400000;
  let written = 0;
  let automatic = 0;
  try {
    for (const id of store.list({ type: "memory", source: "episode" })) {
      const row = store.row(id);
      if (row === undefined || (row.created_at ?? 0) < since)
        continue;
      const kind = chapterSummaryKind(row.meta);
      if (kind === "written")
        written += 1;
      else if (kind === "automatic")
        automatic += 1;
    }
  } catch {
    return [];
  }
  if (written + automatic === 0)
    return [];
  return [
    finding("chapter-summaries", "green", "Chapter summaries", `${String(written)} written by the session, ${String(automatic)} automatic (its opening lines, because the session gave none), over the last ${String(SUMMARY_WINDOW_DAYS)} days`, "", { written, automatic, days: SUMMARY_WINDOW_DAYS })
  ];
}
function openItemsFindings(store) {
  const days = SELF_TUNABLES.OPEN_CARRY_DAYS;
  const carry = openCarry(store, store.livedDay(), days, SELF_TUNABLES.OPEN_CARRY_GLIMPSE_TOUCH);
  const carried = carry.carried.length;
  const parked = carry.notCarried.size;
  const open = carried + parked;
  if (open === 0)
    return [];
  return [
    finding("open-items", "green", "Open items", `${String(open)} open: ${String(carried)} carried in Still open, ${String(parked)} parked (untouched ${String(days)}+ lived days; not closed, and recall "${STILL_OPEN_HANDLE}" lists them)`, "", { open, carried, parked, days })
  ];
}

// src/adapters/claude-code/doctor-report.ts
var RANK = { red: 0, amber: 1, green: 3 };
function tierOf(f) {
  return f.severity === "amber" && f.optional === true ? 2 : RANK[f.severity];
}
function worstFirst(findings) {
  return [...findings].map((f, i) => ({ f, i })).sort((a, b) => tierOf(a.f) - tierOf(b.f) || a.i - b.i).map((x) => x.f);
}
function gradeWord(f) {
  return f.severity === "amber" && f.optional === true ? "OFF" : f.severity.toUpperCase();
}
function tally(findings) {
  const out = { red: 0, amber: 0, off: 0, green: 0 };
  for (const f of findings)
    out[gradeWord(f).toLowerCase()] += 1;
  return out;
}
function summaryLine(t) {
  return `${String(t.red)} red, ${String(t.amber)} amber` + (t.off === 0 ? "" : `, ${String(t.off)} off`) + `, ${String(t.green)} green.`;
}
var SEVERITY_COLUMN = 7;
var TITLE_COLUMN = 20;
function reportLines(findings, today) {
  const ordered = worstFirst(findings);
  const lines = [`counterparts doctor \u2014 ${today}`, ""];
  for (const f of ordered)
    lines.push(...findingLines(f));
  lines.push("");
  lines.push(summaryLine(tally(ordered)));
  return lines;
}
function findingLines(f) {
  const title = f.title.length >= TITLE_COLUMN ? `${f.title} ` : f.title.padEnd(TITLE_COLUMN);
  const head = `${gradeWord(f).padEnd(SEVERITY_COLUMN)}${title}`;
  if (f.optional === true)
    return [`${head}${f.detail}${f.fix.length === 0 ? "" : `  ${f.fix}`}`];
  const out = [`${head}${f.detail}`];
  if (f.fix.length > 0)
    out.push(`${" ".repeat(SEVERITY_COLUMN + TITLE_COLUMN)}fix: ${f.fix}`);
  return out;
}
function reportJson(findings, today) {
  const ordered = worstFirst(findings);
  const t = tally(ordered);
  return {
    date: today,
    red: t.red,
    amber: t.amber,
    off: t.off,
    green: t.green,
    findings: ordered.map((f) => ({
      key: f.key,
      severity: f.severity,
      ...f.optional === true ? { optional: true } : {},
      title: f.title,
      detail: f.detail,
      fix: f.fix,
      data: f.data
    }))
  };
}
function anyRed(findings) {
  return findings.some((f) => f.severity === "red");
}
var NOTICE_TAIL = "run: counterparts doctor";
var NOTICE_MAX_CHARS = 400;
function noticeMessage(findings) {
  const reds = worstFirst(findings).filter((f) => f.severity === "red");
  const first = reds[0];
  if (first === undefined)
    return null;
  const more = reds.length === 1 ? "" : ` (+${reds.length - 1} more: ${reds.slice(1).map((f) => f.title).join(", ")})`;
  const fix = first.fix.length === 0 ? "" : ` ${first.fix}`;
  const head = `counterparts: ${first.title} \u2014 ${first.detail}.${fix}${more}`;
  const room = NOTICE_MAX_CHARS - NOTICE_TAIL.length - 1;
  const line = head.length <= room ? head : `${head.slice(0, Math.max(0, room - 1))}\u2026`;
  return `${line}
${NOTICE_TAIL}`;
}

// src/adapters/claude-code/doctor.ts
import { existsSync as existsSync5, statSync as statSync3 } from "fs";
import { homedir as homedir2 } from "os";
import { join as join6 } from "path";

// src/adapters/claude-code/doctor-upgrades.ts
var V8_UPGRADE_META = "physics.v8.upgrade";
var V8_CENSUS_META = "physics.v8.census";
function metaJson(store, key) {
  const raw = store.getMeta(key);
  if (raw === undefined)
    return null;
  try {
    const v = JSON.parse(raw);
    return v !== null && typeof v === "object" && !Array.isArray(v) ? v : {};
  } catch {
    return {};
  }
}
function metaNum(v) {
  return typeof v === "number" && Number.isFinite(v) ? v : 0;
}
function upgradeV8Findings(store) {
  const upgrade = metaJson(store, V8_UPGRADE_META);
  if (upgrade === null)
    return [];
  const census = metaJson(store, V8_CENSUS_META);
  const from = typeof upgrade["from"] === "string" ? upgrade["from"] : String(upgrade["from"] ?? "?");
  const rows = metaNum(upgrade["rows"]);
  const kept = metaNum(upgrade["consolidated"]);
  const data = {
    from,
    rows,
    consolidated: kept,
    identity: metaNum(upgrade["identity"]),
    censused: census !== null
  };
  if (census === null) {
    return [
      finding("upgrade-v8", "amber", "Upgrade", `upgraded from schema v${from} to v8 (${String(rows)} memories kept their old consolidation path); the old-versus-new check has not run yet`, "Nothing to do: the next sleep measures it. counterparts doctor then says whether anything moved.", data)
    ];
  }
  const checked = metaNum(census["checked"]);
  const down = metaNum(census["bandDown"]);
  const weaker = metaNum(census["weaker"]);
  const sooner = metaNum(census["pruneSooner"]);
  const up = metaNum(census["bandUp"]);
  const measured = {
    ...data,
    checked,
    bandDown: down,
    bandUp: up,
    weaker,
    pruneSooner: sooner,
    pruneLater: metaNum(census["pruneLater"]),
    legacyConsolidated: metaNum(census["consolidated"]),
    v7WouldPromote: metaNum(census["v7WouldPromote"])
  };
  if (down + weaker + sooner > 0) {
    return [
      finding("upgrade-v8", "red", "Upgrade", `the v8 upgrade moved memories down: of ${String(checked)} checked, ${String(down)} changed band down, ${String(weaker)} got weaker, ${String(sooner)} would be let go sooner`, "Keep this store as it is and report it: the upgrade promised no memory would move down. The copy taken before it is in the snapshots directory.", measured)
    ];
  }
  const road = metaNum(census["v7WouldPromote"]);
  const credited = metaNum(upgrade["legacyReturns"]);
  const roadLine = road > 0 ? `; ${String(road)} ${road === 1 ? "was" : "were"} on the old road to the core and ${road === 1 ? "takes" : "take"} the durability route now (only memories about me or about us become core)` : "";
  const creditLine = credited > 0 ? `; ${String(credited)} had their reinforcement days counted as returns` : "";
  return [
    finding("upgrade-v8", "green", "Upgrade", `Upgrade to v8: ${String(checked)} memories checked by the old arithmetic and the new; none changed band, none weaker, none prunes sooner; ${String(metaNum(census["consolidated"]))} kept their old consolidation${up > 0 ? `; ${String(up)} moved up a band` : ""}${creditLine}${roadLine}`, "", measured)
  ];
}
var V9_UPGRADE_META = "physics.v9.upgrade";
function upgradeV9Findings(store) {
  const upgrade = metaJson(store, V9_UPGRADE_META);
  if (upgrade === null)
    return [];
  const me = metaNum(upgrade["markedMe"]);
  const owner = metaNum(upgrade["markedOwner"]);
  const candidates = metaNum(upgrade["candidates"]);
  let since = 0;
  let work = 0;
  let floor = false;
  try {
    const marks = store.coreEvents({ action: "about", limit: MARK_ROWS });
    floor = marks.length >= MARK_ROWS;
    for (const e of marks) {
      since += 1;
      if ((e.reason ?? "").startsWith("work"))
        work += 1;
    }
  } catch {
    since = 0;
  }
  return [
    finding("upgrade-v9", "green", "Upgrade", `Upgrade to v9: what a memory is about is now marked by meaning; the old rule was carried so nothing changed overnight \u2014 ${String(me)} self ${me === 1 ? "memory" : "memories"} marked about me, ${String(owner)} about the owner (${String(candidates)} core ${candidates === 1 ? "candidate" : "candidates"}); ${floor ? "at least " : ""}${String(since)} ${since === 1 ? "mark" : "marks"} set since (by the writer, a reflection, you or a session)${work > 0 ? `, ${floor ? "at least " : ""}${String(work)} of them "work" (out of the candidates)` : ""}${floor ? ` (only the newest ${String(MARK_ROWS)} were read)` : ""}`, "", { markedMe: me, markedOwner: owner, candidates, marksSince: since, work, marksFloor: floor })
  ];
}
var V10_UPGRADE_META = "contradictions.v10.upgrade";
function upgradeV10Findings(store) {
  const upgrade = metaJson(store, V10_UPGRADE_META);
  if (upgrade === null)
    return [];
  const flags = metaNum(upgrade["flags"]);
  const pairs = metaNum(upgrade["pairs"]);
  const raised = metaNum(upgrade["raised"]);
  const standing = metaNum(upgrade["standing"]);
  return [
    finding("upgrade-v10", "green", "Upgrade", `Upgrade to v10: a contradiction is a pair now, settled changed, corrected or open, with its record \u2014 ${String(flags)} dream ${flags === 1 ? "flag" : "flags"} carried as ${String(pairs)} unsettled ${pairs === 1 ? "pair" : "pairs"} (${String(raised)} already raised awake, ${String(standing)} with both memories still standing)`, "", { flags, pairs, raised, standing })
  ];
}
var V11_UPGRADE_META = "feelings.v11.upgrade";
function upgradeV11Findings(store) {
  const upgrade = metaJson(store, V11_UPGRADE_META);
  if (upgrade === null)
    return [];
  const feelings = metaNum(upgrade["feelings"]);
  const refiled = metaNum(upgrade["refiled"]);
  const raw = upgrade["moves"];
  const moves = {};
  if (raw !== null && typeof raw === "object" && !Array.isArray(raw)) {
    for (const [k, v] of Object.entries(raw))
      moves[k] = metaNum(v);
  }
  const listed = Object.entries(moves).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).map(([k, n]) => `${k} ${String(n)}`).join(", ");
  return [
    finding("upgrade-v11", "green", "Upgrade", `Upgrade to v11: feelings use seven cores now (happy, warm, calm, curious, sad, uneasy, angry) \u2014 ${String(refiled)} of ${String(feelings)} recorded ${feelings === 1 ? "feeling" : "feelings"} re-filed${listed.length > 0 ? ` (${listed})` : ""}, each keeping its old core beside it`, "", { feelings, refiled, moves: listed })
  ];
}
function upgradeV14Findings(store) {
  const upgrade = metaJson(store, V14_UPGRADE_KEY);
  if (upgrade === null)
    return [];
  const dropped = upgrade["confidentialDropped"] === true;
  const counted = typeof upgrade["confidentialCounted"] === "number" ? upgrade["confidentialCounted"] : null;
  const raw = upgrade["subjects"];
  const subjects = {};
  if (raw !== null && typeof raw === "object" && !Array.isArray(raw)) {
    for (const [k, v] of Object.entries(raw))
      subjects[k] = metaNum(v);
  }
  const people = subjects["person"] ?? 0;
  const places = subjects["place"] ?? 0;
  const repair = metaJson(store, KINDS_REPAIR_KEY);
  const back = { person: 0, place: 0 };
  if (repair !== null && Array.isArray(repair["ids"])) {
    for (const r of repair["ids"]) {
      const was = r?.was;
      if (was === "person" || was === "place")
        back[was] += 1;
    }
  }
  const repaired = back.person + back.place;
  const tookBack = repair === null ? "" : repaired === 0 ? "" : `; on ${typeof repair["date"] === "string" ? repair["date"] : "a later night"} the night took back ${String(repaired)} ${repaired === 1 ? "kind" : "kinds"} a card's birth kind had given (${String(back.person)} ${back.person === 1 ? "person" : "people"}, ${String(back.place)} ${back.place === 1 ? "place" : "places"}) to sort ${repaired === 1 ? "it" : "them"} itself`;
  const given = `${String(people)} ${people === 1 ? "card" : "cards"} marked a person, ${String(places)} a place${tookBack}; the rest wait for the night`;
  const twins = metaJson(store, TWINS_MERGED_KEY);
  const merged = twins === null ? 0 : metaNum(twins["archived"]);
  const linkedBack = twins === null ? 0 : metaNum(twins["linked"]);
  const linkedOn = twins === null ? 0 : metaNum(twins["linkedMemories"]);
  const twinWords = twins === null || merged === 0 ? "" : ` On ${typeof twins["date"] === "string" ? twins["date"] : "a night since"} the night merged ${String(merged)} twin ${merged === 1 ? "card" : "cards"} (one name, two cards) into the older card of each pair, and those older cards gained ${String(linkedBack)} ${linkedBack === 1 ? "link" : "links"} on ${String(linkedOn)} ${linkedOn === 1 ? "memory" : "memories"} written while the twins lived; counterparts dream --undo-twins puts them back.`;
  const column = dropped ? `the retired confidential column dropped${counted === null ? "" : ` (${String(counted)} marked ${counted === 1 ? "memory" : "memories"} counted first)`}` : "no confidential column to drop";
  return [
    finding("upgrade-v14", "green", "Upgrade", `Upgrade to v14: room for tags, beliefs and their support, projects and what recall showed (empty until they are used) \u2014 ${column}; ${given}.${twinWords}`, "", { confidentialDropped: dropped, confidentialCounted: counted ?? -1, people, places, kindsTakenBack: repaired, twinsMerged: merged, twinLinks: linkedBack, twinLinkedMemories: linkedOn })
  ];
}
function confidentialRetiredFindings(store) {
  const record = metaJson(store, CONFIDENTIAL_RETIRED_KEY);
  if (record === null)
    return [];
  const count = metaNum(record["count"]);
  if (count <= 0)
    return [];
  const ids = Array.isArray(record["ids"]) ? record["ids"].filter((x) => typeof x === "string") : [];
  let denied;
  try {
    denied = new Set(store.deniedIds());
  } catch {
    denied = new Set;
  }
  const still = ids.filter((id) => {
    if (denied.has(id))
      return false;
    try {
      const row = store.row(id);
      return row !== undefined && !rowTombstoned(row);
    } catch {
      return true;
    }
  });
  const unlisted = Math.max(0, count - ids.length);
  const remaining = still.length + unlisted;
  if (remaining <= 0)
    return [];
  const day = typeof record["day"] === "string" && record["day"].length > 0 ? record["day"] : null;
  const one = remaining === 1;
  return [
    finding("confidential-retired", "amber", "Confidential", `${String(remaining)} ${one ? "memory" : "memories"} marked confidential through the store API ${one ? "is" : "are"} still here (${String(count)} when counted); ${day === null ? "since this version" : `since ${day}`} nothing is withheld, so ${one ? "it surfaces" : "they surface"} like any other memory${unlisted > 0 ? `; only the first ${String(ids.length)} were recorded by id, so the other ${String(unlisted)} are counted as still here` : ""}`, `${still.length === 1 && unlisted === 0 ? "It is" : "They are"} listed in counterparts doctor --json. Remove any you don't want: counterparts remove <id>.`, { count, remaining, ids: still.join(", "), unlisted, day })
  ];
}
var MARK_ROWS = 1e4;

// src/adapters/claude-code/doctor-modes.ts
import { existsSync as existsSync3, lstatSync as lstatSync2 } from "fs";
import { join as join5 } from "path";
function modeOf(path) {
  try {
    const st = lstatSync2(path);
    return st.isSymbolicLink() ? null : st.mode & 4095;
  } catch {
    return null;
  }
}
function privatePaths(storeDir, configPath, home) {
  const store = realRoot(storeDir);
  const roots = (configPath === undefined ? null : installBaseRoots(configPath, storeDir, home)) ?? storeRoots(storeDir, configPath === undefined ? null : configuredSnapshots(configPath) ?? null, home);
  const out = [];
  const seen = new Set;
  const add = (path) => {
    if (seen.has(path))
      return;
    seen.add(path);
    out.push({ path, dir: isDir(path) });
  };
  add(store);
  out.push({ path: join5(store, DATABASE_FILE), dir: false });
  for (const p of [...roots.only ?? [], ...roots.recursive])
    add(p);
  return out;
}
function isDir(path) {
  try {
    return lstatSync2(path).isDirectory();
  } catch {
    return false;
  }
}
function modesFindings(storeDir, platform = process.platform, configPath, home) {
  if (platform === "win32")
    return [];
  const paths2 = privatePaths(storeDir, configPath, home).filter((p) => existsSync3(p.path));
  if (paths2.length === 0)
    return [];
  const open = paths2.map((p) => ({ ...p, mode: modeOf(p.path) })).filter((p) => p.mode !== null && (p.mode & OPEN_BITS) !== 0);
  const data = { open: open.map((p) => `${p.path}:${p.mode.toString(8)}`).join(",") };
  const mirror = configPath === undefined ? undefined : configuredMirror(configPath);
  const mirrorNote = mirror === undefined ? "" : `; the snapshot mirror at ${mirror} is not checked here`;
  if (open.length === 0) {
    return [finding("modes", "green", "Privacy", `the store is readable by you alone (directories 700, database 600)${mirrorNote}`, "", data)];
  }
  const special = open.filter((p) => (p.mode & SPECIAL_BITS) !== 0);
  const plain = open.filter((p) => (p.mode & SPECIAL_BITS) === 0);
  const dirs = plain.filter((p) => p.dir).map((p) => `"${p.path}"`);
  const files = plain.filter((p) => !p.dir).map((p) => `"${p.path}"`);
  const fix = [
    ...dirs.length === 0 ? [] : [`chmod 700 ${dirs.join(" ")}`],
    ...files.length === 0 ? [] : [`chmod 600 ${files.join(" ")}*`]
  ].join(" && ");
  const byHand = special.map((p) => `"${p.path}"`).join(" ");
  const hint = [
    ...plain.length === 0 ? [] : [`Run: ${fix} \u2014 the next Claude Code session (or counterparts connect) does the same, the whole store included.`],
    ...special.length === 0 ? [] : [
      `Run by hand: chmod go-rwx ${byHand} \u2014 ${special.length === 1 ? "it carries" : "they carry"} a setuid, setgid or sticky bit, ` + "which a session never changes, so no session will close " + `${special.length === 1 ? "it" : "them"}.`
    ],
    "A filesystem that does not keep modes (exFAT, some network drives) reads this way and cannot be tightened."
  ].join(" ");
  return [
    finding("modes", "amber", "Privacy", `readable by other accounts on this machine: ${open.map((p) => `${p.path} (${p.mode.toString(8)})`).join(", ")}${mirrorNote}`, hint, data)
  ];
}

// src/adapters/claude-code/doctor-recall-steps.ts
var RECALL_STEPS_WINDOW_DAYS = 7;
var RECALL_STEPS_ROWS = 5000;
var RECALL_STEPS_SHOWN = 8;
function p50(xs) {
  if (xs.length === 0)
    return Number.NaN;
  const sorted = [...xs].sort((a, b) => a - b);
  return sorted[Math.ceil(sorted.length / 2) - 1];
}
function ms(x) {
  return x >= 10 ? String(Math.round(x)) : x.toFixed(1);
}
function recallStepFindings(store) {
  const byStep = new Map;
  const builds = [];
  let turns = 0;
  let unread = false;
  try {
    const since = Math.max(0, store.livedDay() - RECALL_STEPS_WINDOW_DAYS);
    const rows = store.eventLog({ name: "recall.decision", sinceDay: since, order: "desc", limit: RECALL_STEPS_ROWS });
    unread = rows.length >= RECALL_STEPS_ROWS;
    for (const row of rows) {
      const p = payloadOf(row);
      const steps = p["steps"];
      if (steps === null || typeof steps !== "object")
        continue;
      turns += 1;
      const elapsed = num(p, "elapsedMs");
      if (elapsed !== null)
        builds.push(elapsed);
      for (const [name, v] of Object.entries(steps)) {
        if (typeof v !== "number" || !Number.isFinite(v))
          continue;
        const list = byStep.get(name);
        if (list === undefined)
          byStep.set(name, [v]);
        else
          list.push(v);
      }
    }
  } catch {
    return [];
  }
  const window = `last ${String(RECALL_STEPS_WINDOW_DAYS)} lived days`;
  if (turns === 0) {
    return [finding("recall-steps", "green", "Recall steps", `${window}: no timed recall turns yet`, "", { turns: 0 })];
  }
  const known = new Set(STEP_NAMES);
  const names = [...STEP_NAMES.filter((n) => byStep.has(n)), ...[...byStep.keys()].filter((n) => !known.has(n)).sort()];
  const medians = names.map((name) => ({ name, p50: p50(byStep.get(name) ?? []) }));
  const largest = [...medians].sort((a, b) => b.p50 - a.p50 || names.indexOf(a.name) - names.indexOf(b.name)).slice(0, RECALL_STEPS_SHOWN);
  const build = p50(builds);
  const data = { turns, unread };
  if (builds.length > 0)
    data["elapsedMsP50"] = build;
  for (const m of medians)
    data[`p50.${m.name}`] = m.p50;
  return [
    finding("recall-steps", "green", "Recall steps", `${window}, ${String(turns)} timed ${turns === 1 ? "turn" : "turns"}` + (builds.length > 0 ? `, whole build p50 ${ms(build)} ms` : "") + ` \u2014 p50 ms by step, largest first: ${largest.map((m) => `${m.name} ${ms(m.p50)}`).join(", ")}` + " (embed and the other steps before the build, and record after it, are outside the build's time)" + (unread ? `. Only the newest ${String(RECALL_STEPS_ROWS)} turns were read` : ""), "", data)
  ];
}

// src/adapters/claude-code/doctor-transcripts.ts
import { existsSync as existsSync4 } from "fs";
var WHY = {
  "plugin-build": "not read: this is the plugin's copy, which never reads them",
  observer: "not read: this configuration is an observer",
  "env-off": "not read: COUNTERPARTS_TRANSCRIPTS is off where this runs",
  "config-off": 'not read: "transcripts": {"claudeCode": false} in the configuration',
  "asked-off": "not read: turned off (`counterparts transcripts --on` turns it back on)"
};
function transcriptsFindings(input, store) {
  const sw = hostTranscripts({
    config: input.config,
    env: input.env ?? process.env,
    ...input.install === undefined ? {} : { route: input.install },
    asked: store.getMeta(TRANSCRIPTS_OFF_KEY)
  });
  const told = store.getMeta(TRANSCRIPTS_NOTICE_KEY) ?? "";
  const since = promptMarksSinceIn(input.dir);
  const from = since === null ? "search covers sessions from this version on (from the first prompt typed in a folder that is on)" : since <= 0 ? "search covers sessions from this version on (the day it began could not be read)" : `search covers sessions from this version on (from ${localDate(since, store.zone())})`;
  const host = sw.on ? told.length === 0 ? "Claude Code transcripts on, not read yet (the notice is shown at the next prompt typed in Claude Code)" : `Claude Code transcripts read here, for folders this memory holds, since ${localDate(Date.parse(told), store.zone())}; ${from}` : `Claude Code transcripts ${WHY[sw.why] ?? "not read"}`;
  const where = input.config.transcripts?.everywhere === true ? "every folder that is on" : "each session's own folder";
  const path = transcriptIndexPath(input.dir);
  const counts = transcriptIndexCounts(path);
  const fix = sw.on ? `To stop reading Claude Code's transcripts: ${TRANSCRIPTS_OFF_COMMAND}` : "";
  if (!ftsAvailable()) {
    return [
      finding("transcripts", "amber", "Transcripts", `${host}; search unavailable (this runtime's SQLite has no FTS5)`, 'Nothing to do: recall answers "search unavailable"; memory itself is unaffected', { on: sw.on, why: sw.why, told: told.length > 0, available: false })
    ];
  }
  if (counts === null) {
    return [
      finding("transcripts", "green", "Transcripts", `${host}; ${existsSync4(path) ? "the search index could not be read now" : "no search index yet (made after a session's turn)"}; a search sees ${where}`, fix, { on: sw.on, why: sw.why, told: told.length > 0, available: true, sessions: 0, ...since === null || since <= 0 ? {} : { from: localDate(since, store.zone()) } })
    ];
  }
  return [
    finding("transcripts", "green", "Transcripts", `${host}; search index ${String(counts.sessions)} sessions, ${String(counts.turns)} turns, ${(counts.bytes / (1024 * 1024)).toFixed(1)} MB, local only; a search sees ${where}`, fix, { on: sw.on, why: sw.why, told: told.length > 0, available: true, sessions: counts.sessions, turns: counts.turns, bytes: counts.bytes, ...since === null || since <= 0 ? {} : { from: localDate(since, store.zone()) } })
  ];
}

// src/adapters/claude-code/doctor-write-ups.ts
var WRITE_UP_LAPSE_WINDOW_DAYS = 7;
function overdueWords(n) {
  return `${String(n)} overdue (a catch-up has run since, or ${String(OVERDUE_DAYS_OF_USE)} days of use)`;
}
var OVERDUE_DAYS_OF_USE = 2;
function overdue(e, zone, lastCatchUpAt) {
  if (e.stretch === null)
    return false;
  const day = localDate(e.stretch.lastAt, zone);
  if (lastCatchUpAt !== null && localDate(lastCatchUpAt, zone) > day)
    return true;
  return e.daysOfUseSince >= OVERDUE_DAYS_OF_USE;
}
function lastCatchUpAt(store) {
  try {
    return catchUpOf(store)?.at ?? null;
  } catch {
    return null;
  }
}
function owedFolders(configPath) {
  const file = scopesPath(configPath);
  return readScopes(file).error === null ? foldersOn(file) : undefined;
}
function readOwed(store, folders) {
  try {
    const now = store.now();
    const spans = new SpanBuffer({ dir: store.dir, observer: true, now: () => now });
    const plan = writeUpPlan({ store, spans });
    const zone = store.zone();
    const host = hostSessionEvidence(store);
    const entries = ledger(spans, { now, zone, host: (s) => ({ endedAt: host(s).endedAt }) });
    const all = entries.filter((e) => e.owed);
    const why = new Map(all.map((e) => [e.session, notPointableWhy(e, store.dir, folders)]));
    const owed = all.filter((e) => why.get(e.session) === null);
    const night = lastCatchUpAt(store);
    const stale = owed.filter((e) => overdue(e, zone, night)).length;
    const headless = all.filter((e) => why.get(e.session) === "headless").length;
    const noRecord = all.filter((e) => why.get(e.session) === "no-record").length;
    return {
      spans,
      plan,
      entries,
      now,
      waiting: owed.length,
      stale,
      unpointed: headless + noRecord,
      unpointedHeadless: headless,
      unpointedNoRecord: noRecord,
      lastCatchUpAt: night,
      ...folders === undefined ? {} : { folders }
    };
  } catch {
    return "failed";
  }
}
function nightHeldFindings(configPath) {
  const file = scopesPath(configPath);
  const read = readScopes(file);
  if (read.error === null)
    return [];
  return [finding("night-held", "red", "The night", `held: ${tilde(file)} will not read (${read.error}), so there is no page, dream or reflection until it does`, `Fix or remove ${tilde(file)}.`, { path: file })];
}
function crashWriteUpFindings(input, store, owedReading) {
  const title = "Catch-up";
  const yesterday = isDay(input.today) ? addDays(input.today, -1) : input.today;
  let waiting = null;
  let stale = 0;
  let unpointed = 0;
  let unpointedHeadless = 0;
  let unpointedNoRecord = 0;
  let yesterdayWords = "";
  let yesterdayData = null;
  const shares = [];
  try {
    const reading = owedReading();
    if (reading === null || reading === "failed")
      throw new Error("owed reading unavailable");
    const { spans, plan, entries } = reading;
    waiting = reading.waiting;
    stale = reading.stale;
    unpointed = reading.unpointed;
    unpointedHeadless = reading.unpointedHeadless;
    unpointedNoRecord = reading.unpointedNoRecord;
    const day = entries.map((e) => e.perDate[yesterday]).filter((c) => c !== undefined);
    yesterdayData = {
      sessions: day.length,
      pieces: day.reduce((n, c) => n + c.pieces, 0),
      written: day.reduce((n, c) => n + c.written, 0)
    };
    yesterdayWords = day.length === 0 ? `yesterday (${yesterday}): nothing captured` : `yesterday (${yesterday}): ${String(day.length)} session${day.length === 1 ? "" : "s"}, ` + `${String(yesterdayData.written)} of ${String(yesterdayData.pieces)} pieces written up`;
    const zoneY = store.zone();
    const chats = listSessions(store.dir).filter((r) => localDate(r.startedAt, zoneY) === yesterday || localDate(r.lastBoundaryAt, zoneY) === yesterday);
    const desk = chats.filter((r) => hostOf(r) === DESKTOP_HOST).length;
    const apps = chats.filter((r) => hostOf(r) === LOCAL_APP_HOST).length;
    if (desk > 0)
      yesterdayWords += `, and ${String(desk)} Claude Desktop chat${desk === 1 ? "" : "s"} (unmeasured: no transcript)`;
    if (apps > 0)
      yesterdayWords += `, and ${String(apps)} chat${apps === 1 ? "" : "s"} in other apps (unmeasured: no transcript)`;
    const progress = readWriteUpProgress(store);
    for (const [key, p] of Object.entries(progress)) {
      if (p.waiting !== true)
        continue;
      const bar = key.indexOf("|");
      const session = key.slice(0, bar);
      const here = key.slice(bar + 1);
      const h = plan.find((x) => x.session === session);
      if (h === undefined || !h.owes)
        continue;
      if (reading.folders !== undefined && folderSetAside(h, store.dir, reading.folders))
        continue;
      const elsewhere = h.scopes.filter((scope) => !sameScope(scope, here) && progress[progressKey(session, scope)]?.waiting !== true && writeUpEntries(spans, { session, scopes: [scope] }).length > 0);
      if (elsewhere.length === 0)
        continue;
      const e = entries.find((x) => x.session === session);
      shares.push({ session, here, elsewhere, stale: e !== undefined && overdue(e, store.zone(), reading.lastCatchUpAt) });
    }
    shares.sort((a, b) => Number(b.stale) - Number(a.stale));
  } catch {
    waiting = null;
  }
  const lapses = lapsesSince(store, store.now() - WRITE_UP_LAPSE_WINDOW_DAYS * 86400000).length;
  const owedWords = waiting === null ? "could not read what is written up" : waiting === 0 ? "nothing owed" : `${String(waiting)} session${waiting === 1 ? "" : "s"} to catch up` + (stale === 0 ? "" : `, ${overdueWords(stale)}`);
  let night = null;
  try {
    const cu = catchUpOf(store);
    night = cu !== null && store.now() - cu.at < 2 * 86400000 ? cu : null;
  } catch {
    night = null;
  }
  const nightWords = night === null ? "" : `${night.run.startsWith(CATCH_UP_RUN_PREFIX) ? "counterparts catch-up" : "the nightly run"} (${localDate(night.at, store.zone())}): ${catchUpWords(night)}`;
  let auto = false;
  try {
    auto = dreamingSetting(store) === "auto";
  } catch {
    auto = false;
  }
  const detail = [
    yesterdayWords,
    nightWords,
    owedWords,
    lapsingWords(unpointedHeadless, unpointedNoRecord),
    lapses === 0 ? "" : `${String(lapses)} lost unwritten this week`
  ].filter((w) => w.length > 0).join("; ");
  const pointer = readWriteUpPointer(store);
  const scopesFile = (waiting ?? 0) > 0 && input.configReason !== "not-read" ? scopesPath(input.configPath) : null;
  const scopes = scopesFile === null ? null : readScopes(scopesFile);
  const data = {
    mode: "next-session",
    waiting,
    stale,
    unpointed,
    unpointedHeadless,
    unpointedNoRecord,
    lapsedWeek: lapses,
    yesterday,
    yesterdaySessions: yesterdayData?.sessions ?? null,
    yesterdayPieces: yesterdayData?.pieces ?? null,
    yesterdayWritten: yesterdayData?.written ?? null,
    pointer: pointer?.outcome ?? null,
    pointerDate: pointer?.date ?? null,
    nightWrittenUp: night?.written ?? null,
    nightLeftOwed: night?.left ?? null,
    nightUnread: night?.unread ?? null
  };
  if (scopes !== null && scopes.error !== null) {
    return [
      finding("crash-write-up", "amber", title, `${detail} \u2014 no write-ups are being taken: ${tilde(scopesFile ?? "")} will not read (${scopes.error})`, `Fix or remove ${tilde(scopesFile ?? "")}; the night and counterparts catch-up take nothing until then, and text that ages out meanwhile is lost.`, data)
    ];
  }
  if (!auto && pointer !== null && pointer.outcome === "deferred" && (waiting ?? 0) > 0) {
    const short = Math.max(0, pointer.need - pointer.room);
    const beside = pointer.beside ?? "";
    const cap = pointer.limit !== undefined && pointer.limit !== TUNABLES5.HOST_OUTPUT_CHARS ? `the ${pointer.limit.toLocaleString("en-US")}-character envelope that carries today's reminders` : "the host's 10,000-character cap";
    const why = pointer.reason === "host-cap" ? `the pointer did not fit on ${pointer.date}: it needs ${String(pointer.need)} bytes and the wake${beside.length === 0 ? "" : ` and ${beside}`} left ${String(Math.max(0, pointer.room))} under ${cap} (${String(short)} short)` : `the pointer could not be recorded on ${pointer.date} (${pointer.reason ?? "unknown"})`;
    const hostCapFix = beside.length === 0 ? `The wake is too full: lower "injectionBudgetBytes" in ${tilde(input.configPath)} by ${String(short)} or more.` : `It was ${beside} beside the wake that took the room that morning, not the wake alone; the pointer is offered again at the next session start with room. If it keeps deferring, lower "injectionBudgetBytes" in ${tilde(input.configPath)} by ${String(short)} or more.`;
    return [
      finding("crash-write-up", "amber", title, `${detail} \u2014 ${why}`, pointer.reason === "host-cap" ? hostCapFix : "The session registry under the store could not be written; read the Store line.", data)
    ];
  }
  const share = shares.find((x) => x.stale);
  if (share !== undefined) {
    const where = share.elsewhere.map((x) => tilde(x)).join(", ");
    return [
      finding("crash-write-up", "amber", title, `${detail} \u2014 session ${share.session} is finished in ${tilde(share.here)} and waiting on words it left in ${where}` + (shares.length > 1 ? ` (${String(shares.length)} such sessions)` : ""), auto ? `The next nightly run writes up the rest in ${where}; counterparts catch-up does it now.` : `Run counterparts catch-up, or open a session in ${where}: its start points at the rest. A directory set off never will.`, { ...data, sharesWaiting: shares.length })
    ];
  }
  if (stale > 0) {
    return [
      finding("crash-write-up", "amber", title, detail, (auto ? "The nightly run had its chance at these, or has not run in two days of use, and they are still owed; counterparts catch-up does it now. " : "Run counterparts catch-up to write them up now, or open a session in the project each one is in: its start points at the oldest. ") + `counterparts coverage says which. A stretch nobody writes up lapses after ${String(COVERAGE_TUNABLES.LAPSE_DAYS_OF_USE)} days of use \u2014 nothing is deleted, it stops being owed.`, data)
    ];
  }
  return [finding("crash-write-up", "green", title, detail, "", data)];
}

// src/adapters/claude-code/doctor-growth.ts
var GROWTH_WINDOW_DAYS = 7;
var GROWTH_ROWS = 5000;
function growthWindow(store) {
  const day = store.livedDay();
  const since = Math.max(0, day - GROWTH_WINDOW_DAYS + 1);
  return { day, since, sinceAt: store.livedDayStartAt(since) };
}
function pace(cameIn, left) {
  if (cameIn > left)
    return `growing faster than it leaves (+${String(cameIn - left)})`;
  if (left > cameIn)
    return `leaving faster than it grows (\u2212${String(left - cameIn)})`;
  return "steady";
}
function n(x) {
  return x.toLocaleString("en-US");
}
function windowWords() {
  return `last ${String(GROWTH_WINDOW_DAYS)} lived days`;
}
function growthFindings(store) {
  let w;
  try {
    w = growthWindow(store);
  } catch {
    return [];
  }
  const out = [];
  for (const read of [memoriesLine, eventsLine, cuesLine, queueLine]) {
    try {
      const f = read(store, w);
      if (f !== null)
        out.push(f);
    } catch {}
  }
  return out;
}
function rowsIn(store, name, w) {
  return store.eventLog({ name, sinceDay: w.since, order: "desc", limit: GROWTH_ROWS });
}
function memoriesLine(store, w) {
  const c = store.reachCensus();
  const flow = w.sinceAt === null ? { born: 0, archived: 0 } : store.memoryFlow(w.since, w.sinceAt);
  let pruned = 0;
  let merged = 0;
  let faded = 0;
  let lastPrune = null;
  for (const row of rowsIn(store, SLEEP_CYCLE_EVENT, w)) {
    const p = payloadOf(row);
    pruned += num(p, "pruned") ?? 0;
    merged += num(p, "merged") ?? 0;
    faded += num(p, "faded") ?? 0;
    if (lastPrune !== null || !Array.isArray(p["phases"]))
      continue;
    for (const ph of p["phases"]) {
      if (ph === null || typeof ph !== "object")
        continue;
      const e = ph;
      if (e["phase"] !== "prune" || typeof e["budgetExhausted"] !== "boolean")
        continue;
      lastPrune = { exhausted: e["budgetExhausted"], left: num(e, "skippedForBudget") ?? 0 };
    }
  }
  const budget = TUNABLES2.BUDGETS.prune;
  const lap = lastPrune === null ? null : Math.max(1, Math.ceil((budget + lastPrune.left) / budget));
  const pruneSaid = lastPrune === null ? "the prune has not run in the window" : lastPrune.exhausted ? `the prune's last pass used its whole budget (${n(budget)} rows) and left ${n(lastPrune.left)} unexamined: one lap of the store takes ~${String(lap)} nights` : `the prune's last pass reached every row (budget ${n(budget)})`;
  const x = c.exempt;
  const detail = `${n(c.live)} live: ${n(c.inReach)} in reach, ${n(c.belowReach)} below reach, of them ${n(c.underFloor)} under the prune floor (they wait ${String(TUNABLES.D_FLOOR_DAYS)} lived days there, then the prune may take them)` + (c.unranked > 0 ? `; ${n(c.unranked)} not ranked yet` : "") + `. ${windowWords()}: ${n(flow.born)} born, ${n(flow.archived)} left (night: ${n(pruned)} pruned, ${n(merged)} merged, ${n(faded)} cards faded), ${pace(flow.born, flow.archived)}; ${pruneSaid}` + `. Not the prune's: journal ${n(x.journal)} (no exit, by contract), chapter copies ${n(x.chapterCopies)} (replaced when a chapter is re-minted), handoffs ${n(x.handoffs)} (cleared or expired), cards ${n(x.cards)} (fade, not before their calendar floor)` + (x.selfPage > 0 ? `, self page ${n(x.selfPage)}` : "");
  return finding("growth-memories", "green", "Growth: memories", detail, "", {
    live: c.live,
    inReach: c.inReach,
    belowReach: c.belowReach,
    underFloor: c.underFloor,
    unranked: c.unranked,
    born: flow.born,
    left: flow.archived,
    pruned,
    merged,
    faded,
    pruneBudgetExhausted: lastPrune?.exhausted ?? null,
    pruneUnexamined: lastPrune?.left ?? null,
    pruneLapNights: lap,
    journal: x.journal,
    chapterCopies: x.chapterCopies,
    handoffs: x.handoffs,
    cards: x.cards,
    selfPage: x.selfPage,
    floor: TUNABLES.PHI_PRUNE
  });
}
function eventsLine(store, w) {
  const census = store.eventLogCensus();
  const sizes = store.eventLogBytes();
  const all = store.eventCounts();
  const recent = store.eventCounts({ sinceDay: w.since });
  const cameIn = recent.filter((c) => c.name !== EVENTS_ROLLED_EVENT).reduce((s, c) => s + c.count, 0);
  let left = 0;
  let remaining = null;
  let rolled = 0;
  for (const row of rowsIn(store, LOG_SWEEP_EVENT, w)) {
    const p = payloadOf(row);
    left += num(p, "count") ?? 0;
    rolled += num(p, "rolled") ?? 0;
    remaining ??= num(p, "remaining");
  }
  const top = [...all].sort((a, b) => b.count - a.count).slice(0, 5);
  const short = new Set(SHORT_RETENTION_NAMES);
  const shortRows = all.filter((c) => short.has(c.name)).reduce((s, c) => s + c.count, 0);
  const mb = (sizes.bytes / 1048576).toFixed(1);
  const detail = `${n(census.rows)} rows, ${sizes.exact ? "" : "~"}${mb} MB (${n(census.latched)} latched records, kept at any age); ` + `per-turn rows (${SHORT_RETENTION_NAMES.join(", ")}: ${n(shortRows)}) keep ${String(census.shortRetentionDays)} lived days and are rolled into one row a day first, the rest ${String(census.retentionDays)}` + (census.oldestDay === null ? "" : `; oldest lived day ${String(census.oldestDay)}`) + `. ${windowWords()}: ${n(cameIn)} written, ${n(left)} swept` + (rolled > 0 ? `, ${n(rolled)} days rolled up` : "") + `, ${pace(cameIn, left)}` + (census.eligible > 0 ? `; ${n(census.eligible)} past the window wait for the next pass` : "") + (top.length === 0 ? "" : `. Largest: ${top.map((c) => `${c.name} ${n(c.count)}`).join(", ")}`);
  const data = {
    rows: census.rows,
    bytes: sizes.bytes,
    bytesExact: sizes.exact,
    latched: census.latched,
    retentionDays: census.retentionDays,
    shortRetentionDays: census.shortRetentionDays,
    shortRows,
    written: cameIn,
    swept: left,
    rolledDays: rolled,
    eligible: census.eligible,
    lastRemaining: remaining
  };
  for (const c of all)
    if (short.has(c.name) || c.name === EVENTS_ROLLED_EVENT)
      data[`count:${c.name}`] = c.count;
  return finding("growth-events", "green", "Growth: event log", detail, "", data);
}
function cuesLine(store, w) {
  const counts = store.growthCounts(w.sinceAt ?? Number.MAX_SAFE_INTEGER).cues;
  if (counts === null)
    return null;
  let swept = 0;
  for (const row of rowsIn(store, "associate.flush", w))
    swept += num(payloadOf(row), "cueSwept") ?? 0;
  const t = TUNABLES3;
  const life = Math.round(t.S_CUE * Math.log(t.CUE_W_CAP / t.CUE_FLOOR));
  const detail = `${n(counts.rows)} word-to-memory pairs. ${windowWords()}: ${n(counts.recent)} new, ${n(swept)} swept, ${pace(counts.recent, swept)}` + `; an unused pair fades over ${String(t.S_CUE)} lived days and goes under the floor in at most ~${String(life)}, or when its memory leaves`;
  return finding("growth-cues", "green", "Growth: cue pairs", detail, "", {
    rows: counts.rows,
    recent: counts.recent,
    swept,
    fadeDays: t.S_CUE,
    longestLifeDays: life
  });
}
function queueLine(store, w) {
  const rows = rowsIn(store, "dream.begun", w).filter((r) => payloadOf(r)["resumed"] !== true);
  if (rows.length === 0)
    return null;
  const newest = payloadOf(rows[0]);
  const oldest = payloadOf(rows[rows.length - 1]);
  const queue = num(newest, "queue") ?? 0;
  let shown = 0;
  let agedOut = 0;
  for (const r of rows) {
    const p = payloadOf(r);
    shown += num(p, "shown") ?? 0;
    agedOut += num(p, "agedOut") ?? 0;
  }
  const leftAfterFirst = shown - (num(newest, "shown") ?? 0) + agedOut - (num(oldest, "agedOut") ?? 0);
  const cameIn = Math.max(0, queue - (num(oldest, "queue") ?? queue) + leftAfterFirst);
  const detail = `${n(queue)} memories wait to be dreamed (${n(num(newest, "waiting") ?? 0)} not shown last night). ${windowWords()}, ${String(rows.length)} ${rows.length === 1 ? "night" : "nights"}: ${n(shown)} shown to a dream, ${n(agedOut)} fell below reach undreamed` + (rows.length > 1 ? `, ${pace(cameIn, leftAfterFirst)}` : "");
  return finding("growth-queue", "green", "Growth: dream queue", detail, "", {
    queue,
    waiting: num(newest, "waiting"),
    nights: rows.length,
    shown,
    agedOut,
    cameIn: rows.length > 1 ? cameIn : null
  });
}

// src/adapters/claude-code/doctor-feedback.ts
var FEEDBACK_WINDOW_DAYS = 7;
var FEEDBACK_ROWS = 5000;
function pointerLinkWeight() {
  return TUNABLES4.LINK_POINTER_MIN_FRACTION * TUNABLES3.MAX_OUT_WEIGHT / TUNABLES3.HOP_DECAY;
}
function feedbackLoopFindings(store) {
  const day = store.livedDay();
  const since = Math.max(0, day - FEEDBACK_WINDOW_DAYS);
  const credited = { shown: 0, ontopic: 0, useful: 0, referenced: 0 };
  let notCredited = 0;
  let coUsePairs = 0;
  let together = 0;
  let calls = 0;
  let shownHabituated = 0;
  let atPointer = 0;
  let habituatedNow = 0;
  let exemptedNow = 0;
  let floor = false;
  try {
    const rows = store.eventLog({ name: RECALL_RATED_EVENT, sinceDay: since, order: "desc", limit: FEEDBACK_ROWS });
    floor = rows.length >= FEEDBACK_ROWS;
    for (const row of rows) {
      const p = payloadOf(row);
      const c = p["credited"];
      if (c === null || typeof c !== "object")
        continue;
      calls += 1;
      const cr = c;
      for (const k of ["shown", "ontopic", "useful", "referenced"])
        credited[k] += num(cr, k) ?? 0;
      const nc = p["notCredited"];
      if (nc !== null && typeof nc === "object") {
        for (const v of Object.values(nc))
          if (typeof v === "number")
            notCredited += v;
      }
      const co = p["coUse"];
      if (co !== null && typeof co === "object")
        coUsePairs += num(co, "pairs") ?? 0;
      together += num(p, "together") ?? 0;
    }
    for (const row of store.eventLog({ name: "recall.decision", sinceDay: since, order: "desc", limit: FEEDBACK_ROWS })) {
      const p = payloadOf(row);
      for (const lane of ["surfaced", "footnotes"]) {
        const list = p[lane];
        if (Array.isArray(list)) {
          for (const e of list)
            if (e !== null && typeof e === "object" && e.habituated === true)
              shownHabituated += 1;
        }
      }
    }
    const w = pointerLinkWeight();
    for (const e of store.allEdges()) {
      if (edgeWeightAt({ src: e.src, dst: e.dst, weight: e.weight, lastDay: e.last_day }, day, TUNABLES3) >= w)
        atPointer += 1;
    }
    habituatedNow = habituatedIds(store, day, TUNABLES4).size;
    exemptedNow = habituationExempted(store, day, TUNABLES4);
  } catch {
    return [];
  }
  const total = credited.shown + credited.ontopic + credited.useful + credited.referenced;
  const detail = calls === 0 ? `last ${String(FEEDBACK_WINDOW_DAYS)} lived days \u2014 no rating has counted yet (the experiment began 2026-10-19)` : `last ${String(FEEDBACK_WINDOW_DAYS)} lived days, ${String(calls)} rating ${calls === 1 ? "call" : "calls"} \u2014 ${String(total)} uses credited (${String(credited.shown)} glimpses, ${String(credited.ontopic)} rated 1, ${String(credited.useful)} rated 2, ${String(credited.referenced)} rated 3), ${String(notCredited)} not credited; ${String(coUsePairs)} co-use ${coUsePairs === 1 ? "pair" : "pairs"} and ${String(together)} shown-together ${together === 1 ? "pair" : "pairs"} sent to be linked`;
  return [
    finding("feedback-loop", "green", "Feedback loop", `${detail}. ${String(atPointer)} ${atPointer === 1 ? "link" : "links"} at or above the quiet-pointer weight (${pointerLinkWeight().toFixed(2)}). ${String(habituatedNow)} ${habituatedNow === 1 ? "memory" : "memories"} habituated now (${String(exemptedNow)} owner ${exemptedNow === 1 ? "ruling" : "rulings"} exempt); ${String(shownHabituated)} habituated ${shownHabituated === 1 ? "showing" : "showings"} got through anyway` + (floor ? ". More rows than were read: the counts are a floor" : ""), "", {
      calls,
      credited: total,
      glimpses: credited.shown,
      rated1: credited.ontopic,
      rated2: credited.useful,
      rated3: credited.referenced,
      notCredited,
      coUsePairs,
      together,
      atPointer,
      habituatedNow,
      exemptedNow,
      shownHabituated,
      floor
    })
  ];
}

// src/adapters/claude-code/doctor.ts
var SESSION_NOTICE_BUDGET_MS = 150;
function byInstall(input, npm, plugin = PLUGIN_UPDATE) {
  return byRoute(input.install, npm, plugin);
}
function aheadFix(input) {
  const route = input.install ?? "either";
  const loaded = installedVersion();
  let recorded = null;
  let writer = null;
  if (route !== "npm") {
    try {
      recorded = (input.pluginRecorded ?? (() => recordedForThisCopy({ home: homedir2(), env: process.env, cwd: process.cwd() })))();
    } catch {
      recorded = null;
    }
    writer = aheadWriter(input.open?.path ?? join6(input.dir, DATABASE_FILE), loaded);
  }
  return newerStoreWords({ route, who: "hook", loaded, recorded, writer });
}
function behindFinding(dir, m) {
  if (rollbackHeld(dir) !== null) {
    return finding("store", "amber", MEMORY_TITLE, `${tilde(dir)} is on schema v${m.found}, rolled back; this version leaves it alone (see Rollback)`, "", { dir, exists: true, found: m.found, expected: m.expected, rolledBack: true });
  }
  return finding("store", "amber", MEMORY_TITLE, `${tilde(dir)} is on schema v${m.found}; this build reads it once a session has upgraded it (see Store open)`, "", { dir, exists: true, found: m.found, expected: m.expected });
}
var readingZone = resolveZone(undefined);
function rowDate(row) {
  if (row === undefined)
    return null;
  const p = payloadOf(row);
  return typeof p["date"] === "string" && p["date"].length > 0 ? p["date"] : localDate(row.at, readingZone);
}
function budgetTruncatedPhases(p) {
  const phases = p["phases"];
  if (!Array.isArray(phases))
    return [];
  const out = [];
  for (const entry of phases) {
    if (entry === null || typeof entry !== "object")
      continue;
    const e = entry;
    if (e["budgetExhausted"] !== true)
      continue;
    const name = str(e, "phase") ?? "a phase";
    const left = num(e, "skippedForBudget");
    out.push(left === null ? `${name} ran out of budget` : `${name} ran out of budget (${String(left)} rows not reached this run)`);
  }
  return out;
}
function unreadableClause(keys) {
  if (keys === undefined || keys.length === 0)
    return "";
  const known = keys.map((k) => k === "embedder.kind" ? 'embedder.kind \u2014 it must be "static"' : k === "embedder.enabled" ? "embedder.enabled \u2014 it must be true or false" : k === "embedder" ? "embedder \u2014 it must be an object" : k);
  return ` (${known.join("; ")})`;
}
function ceilingClause(config) {
  const bytes = config.injectionBudgetBytes;
  if (bytes === undefined)
    return "; no wake ceiling, so no wake is composed";
  return config.injectionBudgetDefaulted === true ? `; wake ceiling ${String(bytes)} bytes, Claude Code's default (the file sets no injectionBudgetBytes)` : `; wake ceiling ${String(bytes)} bytes`;
}
function configFindings(input) {
  const out = [];
  const reason = input.configReason;
  if (reason === "not-read") {
    out.push(finding("config", "amber", "Config", `not read \u2014 you named a store with --dir and no configuration, so nothing here grades ${input.configPath}: no embedder setting, no snapshot policy, no stance`, `To grade those too: counterparts doctor --config <absolute path> (or set ${CONFIG_ENV}).`, { path: input.configPath, reason }));
    const held = input.store === null ? null : memoryCount(input.store);
    const behind = input.store === null ? input.open?.migration : undefined;
    out.push(behind !== undefined ? behindFinding(input.dir, behind) : input.store === null && rollbackHalfway(input.dir) ? halfwayMemoryFinding(input.dir) : input.store === null ? finding("store", "red", MEMORY_TITLE, `no store at ${tilde(input.dir)}`, "Check the path you gave --dir.", {
      dir: input.dir,
      exists: false
    }) : finding("store", "green", MEMORY_TITLE, memoryDetail(input, held), "", {
      dir: input.dir,
      exists: true,
      memories: held === null ? null : held.lived,
      starterNotes: held === null ? null : held.told
    }));
    return out;
  }
  if (reason === "absent" || reason === "unreadable") {
    out.push(finding("config", "red", "Config", `${input.configPath} \u2014 ${reason === "absent" ? "no such file" : `unreadable${unreadableClause(input.configUnreadableKeys)}, so every entry point stands down to observer`}`, reason === "absent" ? "Run: counterparts install (or point --config at the file you meant)." : "Fix the JSON, or restore it from claude-code.json.bak beside it.", {
      path: input.configPath,
      reason,
      ...reason === "unreadable" && (input.configUnreadableKeys ?? []).length > 0 ? { keys: (input.configUnreadableKeys ?? []).join(",") } : {}
    }));
  } else {
    out.push(finding("config", "green", "Config", `${input.configPath} \u2014 read; dataDir ${input.config.dataDir ?? "(unset: the default store)"}${ceilingClause(input.config)}`, "", {
      path: input.configPath,
      reason: reason ?? "read-by-caller",
      dataDir: input.config.dataDir ?? null,
      ceiling: input.config.injectionBudgetBytes ?? null,
      ceilingDefaulted: input.config.injectionBudgetDefaulted === true
    }));
    const retired = input.config.retired ?? [];
    if (retired.length > 0) {
      out.push(finding("retired", "green", "Old settings", `${retired.join("; ")} \u2014 ignored; you may remove ${retired.length === 1 ? "it" : "them"} from ${tilde(input.configPath)}`, "", { count: retired.length }));
    }
  }
  const named = input.config.dataDir;
  if (input.store === null && input.open?.migration !== undefined) {
    out.push(behindFinding(input.dir, input.open.migration));
  } else if (input.store === null && rollbackHalfway(input.dir)) {
    out.push(halfwayMemoryFinding(input.dir));
  } else if (input.store === null) {
    out.push(finding("store", "red", MEMORY_TITLE, `no store at ${tilde(input.dir)}`, "Run: counterparts install, or name the store with --dir.", {
      dir: input.dir,
      exists: false
    }));
  } else if (named !== undefined && named !== input.dir) {
    out.push(finding("store", "amber", MEMORY_TITLE, `read ${tilde(input.dir)}, but ${tilde(input.configPath)} names ${tilde(named)} \u2014 the hooks read the second one`, "Drop --dir (and COUNTERPARTS_DATA_DIR) to read the store the hooks use.", { dir: input.dir, named, exists: true }));
  } else {
    const held = memoryCount(input.store);
    out.push(finding("store", "green", MEMORY_TITLE, memoryDetail(input, held), "", {
      dir: input.dir,
      exists: true,
      memories: held === null ? null : held.lived,
      starterNotes: held === null ? null : held.told
    }));
  }
  if (input.config.observer === true) {
    out.push(finding("stance", "amber", "Mode", "observer \u2014 reads memory, writes nothing", 'Remove "observer" from the config to remember again.', {
      observer: true
    }));
  } else {
    out.push(finding("stance", "green", "Mode", "remembering", "", { observer: false }));
  }
  return out;
}
var MEMORY_TITLE = "Memory";
function memoryCount(store) {
  try {
    const told = store.liveToldCount();
    return { lived: store.countMemories({ type: "memory", archived: false }) - told, told };
  } catch {
    return null;
  }
}
function memoryDetail(input, n2) {
  const held = n2 === null ? "" : ` \u2014 ${String(n2.lived)} ${n2.lived === 1 ? "memory" : "memories"}${n2.told === 0 ? "" : ` \xB7 ${starterNotes(n2.told)}`}`;
  const opens = input.open?.ok === true ? ", opens fine" : "";
  return `${tilde(input.dir)}${held}${opens}`;
}
function embedderFindings(input, history, source) {
  const enabled = input.config.embedder?.enabled === true;
  const data = { enabled, everEmbedded: history.embedded, source };
  const turnOn = `Turn on: ${EMBEDDER_ON_COMMAND}`;
  if (enabled) {
    const withdrawn = withdrawnFinding(input);
    if (withdrawn !== null)
      return [withdrawn];
    return [staticFinding(input, data)];
  }
  if (history.embedded) {
    return [
      finding("embedder", "amber", RECALL_TITLE, "off \u2014 and this store HAS embedded before, so something that was running has stopped. " + "Recall still matches on words; what is gone is finding a memory that says the same thing in different words", turnOn, data)
    ];
  }
  return [
    off("embedder", RECALL_TITLE, "switched off in the configuration. Recall works on words; the local table lets it match meaning too, and nothing leaves this machine.", turnOn, data)
  ];
}
var RECALL_TITLE = "Recall by meaning";
var EMBEDDER_ON_COMMAND = "counterparts install --force --embedder";
function weightsFrom(source) {
  if (source === "package")
    return `the ${STATIC_WEIGHTS_PACKAGE} package`;
  if (source === "env")
    return STATIC_WEIGHTS_ENV;
  if (source === "option")
    return "a directory named by the caller";
  return source;
}
function withdrawnFinding(input) {
  let v;
  try {
    v = input.store?.embedderVerdict;
  } catch {
    return null;
  }
  if (v === undefined)
    return null;
  if (v.kind === "held") {
    const from = v.recorded ?? "an older build that did not tag them (0.2.0 or earlier)";
    return finding("embedder", "amber", RECALL_TITLE, `held \u2014 the store holds ${v.rows} vectors from ${from}, and the configuration asks for ${v.configured ?? "another model"}; ` + "nothing is embedded or matched by meaning until they are dropped. Recall still matches on words", `To match by meaning again, ${heldExits(v.recorded).replace("<store>", tilde(input.dir))}.`, { held: true, recorded: v.recorded, configured: v.configured, rows: v.rows });
  }
  if (v.kind === "cache-ahead") {
    return finding("embedder", "amber", RECALL_TITLE, `off in this process \u2014 the store's cache was written by a newer Counterparts (cache v${v.found}; this build reads v${v.expected}). Recall still matches on words, but may miss words the newer build indexed in another form`, `Either install the newer build again (${byInstall(input, npmUpdateCommand())}), or, to stay on this one, delete ${tilde(input.dir)}/cache/cache.sqlite* (the search cache alone; no memory is kept there) and run \`counterparts verify --rebuild --keep-vectors --dir ${tilde(input.dir)}\` to rebuild its word index \u2014 then in Claude Code ${byInstall(input, "run /mcp \u2192 Reconnect", RELOAD_STEP)} so the server opens it.`, { cacheAhead: true, found: v.found, expected: v.expected });
  }
  return null;
}
function staticFinding(input, data) {
  const install = `Install the table: ${byInstall(input, npmTableCommand(), PLUGIN_TABLE_UPDATE)} \u2014 or set ${STATIC_WEIGHTS_ENV} in the environment Claude Code starts hooks with`;
  const row = newestBackfill(input);
  if (row !== null && str(row, "reason") === "embedder-unavailable") {
    const code = str(row, "codes") ?? "NO_WEIGHTS";
    return finding("embedder", "amber", RECALL_TITLE, `on (a local table), but the worker could not load its weights (${code}) \u2014 nothing is embedded; recall still matches on words`, code === "HASH_MISMATCH" ? `The table on disk is not the one its package declares. Reinstall it: ${byInstall(input, npmTableCommand())}` : install, { ...data, kind: "static", code });
  }
  if (row !== null && str(row, "kind") === "static" && str(row, "weights") !== null) {
    return finding("embedder", "green", RECALL_TITLE, `on \u2014 a local table (${str(row, "model") ?? "static"}, weights from ${weightsFrom(String(str(row, "weights")))}); nothing leaves this machine`, "", { ...data, kind: "static", weights: str(row, "weights") });
  }
  const { found, complete } = tableOnDisk();
  if (found === null || !complete) {
    return finding("embedder", "amber", RECALL_TITLE, found === null ? "on (a local table), but its weights were not found \u2014 nothing will be embedded; recall still matches on words" : `on (a local table), but its weights were not found in ${tilde(found.dir)} (named by ${weightsFrom(found.source)}) \u2014 nothing will be embedded; recall still matches on words`, install, { ...data, kind: "static", weights: null });
  }
  return finding("embedder", "green", RECALL_TITLE, `on \u2014 a local table (weights from ${weightsFrom(found.source)}); nothing leaves this machine (the hooks confirm it when a session ends)`, "", { ...data, kind: "static", weights: found.source });
}
function newestBackfill(input) {
  const store = input.store;
  if (store === null)
    return null;
  try {
    const read = newestRows(store, EMBED_BACKFILL_EVENT, 1, store.livedDay());
    const row = read.rows[0];
    return row === undefined ? null : payloadOf(row);
  } catch {
    return null;
  }
}
function keyHistory(store) {
  if (store === null)
    return { embedded: false };
  try {
    return {
      embedded: store.eventLog({ name: EMBED_BACKFILL_EVENT, limit: KEY_HISTORY_ROWS }).some((r) => (num(payloadOf(r), "embedded") ?? 0) > 0)
    };
  } catch {
    return { embedded: false };
  }
}
function livedABoundary(store) {
  try {
    return store.eventLog({ name: EMBED_BACKFILL_EVENT, limit: 1 }).length > 0 || store.eventLog({ name: SWEEP_GATE_EVENT, limit: 1 }).length > 0;
  } catch {
    return true;
  }
}
var KEY_HISTORY_ROWS = 200;
function retentionFindings(input, store) {
  const TITLE = "Raw transcripts";
  const clocks = retentionClocks(input.config);
  const days = clocks.afterWriteUpDays;
  const policy = `deleted ${String(days)} day${days === 1 ? "" : "s"} after a session is written up and ended, never kept more than ${String(clocks.maxDays)} \xB7 never in backups`;
  const run = lastRetentionRun(store);
  const base = { retentionDays: days, maxDays: clocks.maxDays };
  const ignored = input.config.retention?.ignored ?? [];
  if (ignored.length > 0) {
    return [
      finding("retention", "amber", TITLE, `${policy} \xB7 the configuration's retention block was partly ignored: ${ignored.join("; ")}`, `Fix "retention" in ${tilde(input.configPath)}: whole days, at least 1.`, { ...base, ran: run !== null, ignored: ignored.length })
    ];
  }
  if (run === null) {
    return [finding("retention", "green", TITLE, `${policy} \xB7 not run yet`, "", { ...base, ran: false })];
  }
  const data = {
    ...base,
    ran: true,
    date: run.date,
    reason: run.reason,
    deleted: run.deleted,
    keptOwed: run.keptOwed,
    keptYoung: run.keptYoung,
    keptLive: run.keptLive,
    failed: run.failed,
    unboundLines: run.unboundLines
  };
  const unfinished = run.reason === "STARTED" || run.reason === "LATCH_HELD";
  if (unfinished && run.date < input.today) {
    return [
      finding("retention", "amber", TITLE, `${policy} \xB7 the pass on ${run.date} started and did not finish, and none has run since`, "Nothing is deleted without a finished pass. It runs again when a session ends; to watch it: counterparts doctor --all", data)
    ];
  }
  if (unfinished) {
    return [finding("retention", "green", TITLE, `${policy} \xB7 a pass started today`, "", data)];
  }
  const unbound = run.unboundLines > 0 ? ` \xB7 ${String(run.unboundLines)} old note${run.unboundLines === 1 ? "" : "s"} with no session let go` : "";
  const counts = `${String(run.deleted)} pruned ${run.date}${unbound} \xB7 ${String(run.keptOwed)} kept until written up \xB7 ${String(run.keptLive)} still open`;
  if (run.failed > 0) {
    return [
      finding("retention", "amber", TITLE, `${policy} \xB7 ${counts} \xB7 ${String(run.failed)} could not be deleted`, `The next pass tries again. Check the folder is writable: ls -ld ${tilde(input.dir)}/spans`, data)
    ];
  }
  return [finding("retention", "green", TITLE, `${policy} \xB7 ${counts}`, "", data)];
}
function zoneNote(input) {
  const unknown = input.config.timeZoneUnknown;
  return unknown === undefined ? `(${readingZone})` : `(${readingZone}; timeZone "${unknown}" in the config is not a zone this machine knows, so it was ignored)`;
}
function clockFindings(input, store) {
  const livedDay = store.livedDay();
  const raw = store.getMeta("lastActiveDate");
  const lastActive = raw === undefined || raw.length === 0 ? null : raw;
  const read = newestRows(store, BOUNDARY_EVENT, 1, livedDay);
  const boundary = rowDate(read.rows[0]);
  const data = { livedDay, lastActiveDate: lastActive, newestBoundary: boundary, today: input.today };
  if (read.unknown) {
    const facts2 = `day ${livedDay} of use, lastActiveDate ${lastActive ?? "(unset)"}, today ${input.today} ${zoneNote(input)} \u2014 ` + undetermined(BOUNDARY_EVENT);
    return [finding("clock", "green", "Clock", facts2, "", data)];
  }
  const facts = `day ${livedDay} of use, lastActiveDate ${lastActive ?? "(unset)"}, ` + `last session end ${boundary ?? "(none)"}, today ${input.today} ${zoneNote(input)}`;
  if (boundary !== null && (lastActive === null || lastActive < boundary)) {
    return [
      finding("clock", "amber", "Clock", `${facts} \u2014 sessions are reaching boundaries and the clock is not advancing: the worker is not running`, "Read the Spawn line below; a refused spawn is the usual cause.", data)
    ];
  }
  return [finding("clock", "green", "Clock", facts, "", data)];
}
function boundaryAge(store, today) {
  const rows = store.eventLog({ name: BOUNDARY_EVENT, limit: 4000 });
  if (rows.length === 0)
    return "never";
  if (rows.length >= 4000)
    return "earlier";
  return rows.some((r) => {
    const d = rowDate(r);
    return d !== null && d < today;
  }) ? "earlier" : "today";
}
function stuckLease(store, livedDay, cycle) {
  const held = newestRows(store, SLEEP_CYCLE_HELD_EVENT, 1, livedDay).rows[0];
  if (held === undefined || held.seq < cycle.seq)
    return null;
  const lease = readLease(store.getMeta(CYCLE_LEASE_KEY));
  if (lease === null)
    return null;
  return leaseStale(lease, store.now());
}
function rowFindings(input, store) {
  const livedDay = store.livedDay();
  const out = [];
  const age = boundaryAge(store, input.today);
  const absent = (key, title, what, fix) => age === "earlier" ? finding(key, "amber", title, what, fix, { rows: 0 }) : finding(key, "green", title, age === "today" ? `${what} \u2014 the first night run starts today and writes this when it finishes` : `${what} \u2014 and no session has ended here yet`, "", { rows: 0 });
  const unread = (key, title, name) => finding(key, "green", title, undetermined(name), "", { unknown: true });
  const sweepRead = newestRows(store, SWEEP_GATE_EVENT, 1, livedDay);
  const sweep = sweepRead.rows[0];
  if (sweepRead.unknown) {
    out.push(unread("sweep", "Sweep", SWEEP_GATE_EVENT));
  } else if (sweep === undefined) {
    out.push(absent("sweep", "Sweep", "no sweep.gate row \u2014 no worker has reached the crash sweep here", "Read the Spawn line below."));
  } else {
    const p = payloadOf(sweep);
    const reason = str(p, "reason") ?? "(none)";
    const detail = `newest sweep.gate ${rowDate(sweep) ?? "?"}: reason ${reason}, ran ${num(p, "ran") ?? 0} of ${num(p, "scopes") ?? 0} scopes`;
    const nextSession = reason === "not-opted-in" || reason === "no-credential";
    out.push(reason === "ran" ? finding("sweep", "green", "Sweep", detail, "", { reason, ran: num(p, "ran"), date: rowDate(sweep) }) : nextSession ? finding("sweep", "green", "Sweep", `${detail} \u2014 a session that ended unwritten is caught up later (counterparts catch-up)`, "", { reason, ran: num(p, "ran"), date: rowDate(sweep) }) : finding("sweep", "amber", "Sweep", detail, "The sweep stood down; the reason names why.", {
      reason,
      ran: num(p, "ran"),
      date: rowDate(sweep)
    }));
  }
  const cycleRead = newestRows(store, SLEEP_CYCLE_EVENT, 1, livedDay);
  const cycle = cycleRead.rows[0];
  if (cycleRead.unknown) {
    out.push(unread("sleep", "Sleep", SLEEP_CYCLE_EVENT));
  } else if (cycle === undefined) {
    out.push(absent("sleep", "Sleep", "no sleep.cycle row \u2014 no cycle has run here since the rows existed", "Read the Spawn line below."));
  } else {
    const p = payloadOf(cycle);
    const reason = str(p, "reason") ?? "(none)";
    const failed = num(p, "failed") ?? 0;
    const truncated = budgetTruncatedPhases(p);
    const detail = `newest sleep.cycle ${rowDate(cycle) ?? "?"}: reason ${reason}, ${failed} failed phase${failed === 1 ? "" : "s"}` + (str(p, "failedPhase") === null ? "" : `, died in ${String(str(p, "failedPhase"))}`) + (truncated.length === 0 ? "" : `; ${truncated.join(", ")}`);
    const data = { reason, failed, date: rowDate(cycle), budgetTruncated: truncated.length };
    const stuck = reason === "ran" && failed === 0 ? stuckLease(store, livedDay, cycle) : null;
    out.push(reason !== "ran" ? finding("sleep", "red", "Sleep", detail, "The nightly cycle is not completing \u2014 decay, prune, dedup and consolidate are not running.", data) : failed > 0 ? finding("sleep", "amber", "Sleep", detail, "A phase failed; the row names it.", data) : stuck !== null ? finding("sleep", "amber", "Sleep", `${detail}; since then a cycle stood aside for a lease that no longer holds (${stuck})`, "The next cycle takes a stale lease over by itself; if this stays, the store's sleep.lease row is what is stuck.", { ...data, lease: stuck }) : finding("sleep", "green", "Sleep", detail, "", data));
  }
  const backfillRead = newestRows(store, EMBED_BACKFILL_EVENT, 2, livedDay);
  const backfills = backfillRead.rows;
  const newest = backfills[backfills.length - 1];
  if (backfillRead.unknown) {
    out.push(unread("backfill", "Backfill", EMBED_BACKFILL_EVENT));
  } else if (newest === undefined) {
    out.push(absent("backfill", "Backfill", "no adapter.embed.backfill row \u2014 nothing has been embedded here", "Read the Recall by meaning line."));
  } else {
    const p = payloadOf(newest);
    const embedded = num(p, "embedded") ?? 0;
    const failed = num(p, "failed") ?? 0;
    const detail = `newest backfill ${rowDate(newest) ?? "?"}: embedded ${embedded}, failed ${failed}, ` + `remaining ${num(p, "remaining") ?? 0}, skipped ${num(p, "skipped") ?? 0}` + (str(p, "codes") === null || str(p, "codes") === "" ? "" : `, codes ${String(str(p, "codes"))}`);
    const prior = backfills.length > 1 ? payloadOf(backfills[0]) : null;
    const stalledTwice = embedded === 0 && failed > 0 && prior !== null && (num(prior, "embedded") ?? 0) === 0 && (num(prior, "failed") ?? 0) > 0;
    const data = { embedded, failed, remaining: num(p, "remaining"), skipped: num(p, "skipped"), codes: str(p, "codes"), date: rowDate(newest) };
    const why = str(p, "reason");
    const idle = why === "vectors-withdrawn" || why === "embedder-unavailable";
    out.push(idle ? finding("backfill", "amber", "Backfill", `${detail} \u2014 ${why === "vectors-withdrawn" ? "the store has withdrawn the vector channel" : "the embedder could not be built"}, so nothing was tried`, "Read the Recall by meaning line.", { ...data, reason: why }) : stalledTwice ? finding("backfill", "red", "Backfill", `${detail} \u2014 and the run before it embedded nothing too`, "The backfill is head-of-line blocked; the codes name the fault (see I33).", data) : failed > 0 ? finding("backfill", "amber", "Backfill", detail, "Some chunks failed; the codes name why.", data) : finding("backfill", "green", "Backfill", detail, "", data));
  }
  const creditRead = newestRows(store, RECALL_CREDIT_EVENT, CREDIT_ROWS_BACK, livedDay);
  const credit = [...creditRead.rows].reverse().find((r) => payloadOf(r)["source"] !== DREW_ON_SOURCE) ?? creditRead.rows[creditRead.rows.length - 1];
  if (creditRead.unknown) {
    out.push(unread("credit", "Credit", RECALL_CREDIT_EVENT));
  } else if (credit !== undefined) {
    const p = payloadOf(credit);
    const reason = str(p, "reason") ?? "(none)";
    const drewOn = drewOnWeek(store, livedDay);
    const detail = `newest recall.credit ${rowDate(credit) ?? "?"}: reason ${reason}, credited ${num(p, "credited") ?? 0} of ${num(p, "considered") ?? 0} considered` + (drewOn.calls === 0 ? "" : `; drewOn ${drewOn.credited} credited of ${drewOn.named} named in ${drewOn.calls} call${drewOn.calls === 1 ? "" : "s"} over ${DREW_ON_DAYS} days`);
    const data = {
      reason,
      credited: num(p, "credited"),
      considered: num(p, "considered"),
      date: rowDate(credit),
      drewOnCalls: drewOn.calls,
      drewOnNamed: drewOn.named,
      drewOnCredited: drewOn.credited
    };
    out.push(reason === "failed" ? finding("credit", "amber", "Credit", detail, "The credit seam threw; the row names the reason.", data) : finding("credit", "green", "Credit", detail, "", data));
  }
  return out;
}
var DREW_ON_SOURCE = "drewOn";
var CREDIT_ROWS_BACK = 20;
var DREW_ON_DAYS = 7;
function drewOnWeek(store, livedDay) {
  let calls = 0;
  let named = 0;
  let credited = 0;
  try {
    for (const row of store.eventLog({ name: RECALL_CREDIT_EVENT, sinceDay: Math.max(0, livedDay - (DREW_ON_DAYS - 1)), order: "desc", limit: 5000 })) {
      const p = payloadOf(row);
      if (p["source"] !== DREW_ON_SOURCE)
        continue;
      calls += 1;
      named += num(p, "considered") ?? 0;
      credited += num(p, "credited") ?? 0;
    }
  } catch {}
  return { calls, named, credited };
}
var AUTHORSHIP_DAYS = 7;
var SESSION_ASK_CAP = "session-ask-cap";
var DAY_CHAPTER_CAP = "day-chapter-cap";
var AUTHORSHIP_LIMIT = 20000;
var STORE_STARTED_META = "store.started";
function storeFirstDay(store) {
  let first = null;
  for (const key of [STORE_CREATED_KEY, STORE_STARTED_META]) {
    const said = store.getMeta(key);
    if (said === undefined || !/^\d{4}-\d{2}-\d{2}$/.test(said))
      continue;
    if (first === null || said < first)
      first = said;
  }
  if (first !== null)
    return first;
  const readings = [oldestEventDay(store), databaseBirthDay(store.dir)].filter((d) => d !== null);
  return readings.length === 0 ? null : readings.reduce((a, b) => b < a ? b : a);
}
function oldestEventDay(store) {
  try {
    const at = store.eventLogCensus().oldestAt;
    return typeof at === "number" && Number.isFinite(at) && at > 0 ? localDate(at, readingZone) : null;
  } catch {
    return null;
  }
}
function databaseBirthDay(dir) {
  try {
    const stat = statSync3(paths.operational(dir));
    const born = stat.birthtimeMs;
    return Number.isFinite(born) && born > 0 && born < stat.ctimeMs ? localDate(born, readingZone) : null;
  } catch {
    return null;
  }
}
function windowShown(windowStart, today, firstDay) {
  if (firstDay === null)
    return windowStart;
  return firstDay > windowStart && firstDay <= today ? firstDay : windowStart;
}
function windowPhrase(shown, today) {
  return shown === today ? `since ${today}` : `${shown}\u2192${today}`;
}
function daysBefore(today, back) {
  return isDay(today) ? addDays(today, -back) : today;
}
function rowsInWindow(store, name, livedDay, from) {
  const all = store.eventLog({
    name,
    sinceDay: Math.max(0, livedDay - AUTHORSHIP_DAYS),
    order: "desc",
    limit: AUTHORSHIP_LIMIT
  });
  return {
    rows: all.filter((r) => {
      const date = rowDate(r);
      return date !== null && date >= from;
    }),
    truncated: all.length >= AUTHORSHIP_LIMIT
  };
}
function authorshipFindings(input, store, owedReading) {
  const livedDay = store.livedDay();
  const from = daysBefore(input.today, AUTHORSHIP_DAYS - 1);
  const asks = rowsInWindow(store, ADAPTER_ASK_EVENT, livedDay, from);
  const deposits = rowsInWindow(store, GATE_DEPOSIT_EVENT, livedDay, from);
  let asked = 0;
  let capped = 0;
  let cappedBySession = 0;
  let cappedByDay = 0;
  let paced = 0;
  let unlabelled = 0;
  for (const row of asks.rows) {
    const payload = payloadOf(row);
    switch (str(payload, "outcome")) {
      case "asked":
        asked += 1;
        break;
      case "capped": {
        capped += 1;
        const reason = str(payload, "reason");
        if (reason === SESSION_ASK_CAP)
          cappedBySession += 1;
        else if (reason === DAY_CHAPTER_CAP)
          cappedByDay += 1;
        break;
      }
      case "paced":
        paced += 1;
        break;
      default:
        unlabelled += 1;
    }
  }
  const authored = store.countMemories({
    type: "memory",
    archived: false,
    source: "authored",
    learnedOnFrom: from
  });
  const fallback = store.countMemories({
    type: "memory",
    archived: false,
    source: "fallback",
    learnedOnFrom: from
  });
  const shown = windowShown(from, input.today, storeFirstDay(store));
  const span = shown === from ? "of that week" : "in that time";
  const plural = (n2, one, many) => `${String(n2)} ${n2 === 1 ? one : many}`;
  const owed = owedReading();
  const read = owed !== null && owed !== "failed" ? owed : null;
  const owedPhrase = owed === null ? "" : owed === "failed" ? "; sessions awaiting catch-up: unknown (could not be read)" : owed.waiting === 0 ? "" : `; ${plural(owed.waiting, "session", "sessions")} awaiting catch-up` + (owed.stale === 0 ? "" : `, ${overdueWords(owed.stale)}`);
  const detail = `${windowPhrase(shown, input.today)}: invited to write ${plural(asked, "time", "times")}, ` + `${plural(paced, "Stop", "Stops")} paced out, ${String(capped)} over the day's allowance` + `${unlabelled === 0 ? "" : ` (${String(unlabelled)} older rows name no outcome)`}; ` + `${plural(deposits.rows.length, "deposit", "deposits")}; ` + `${String(authored)} live ${authored === 1 ? "memory" : "memories"} ${span} ${authored === 1 ? "is" : "are"} its own, ` + `${String(fallback)} the fallback sweep's` + owedPhrase + `${asks.truncated || deposits.truncated ? " (counts are a floor: the event read hit its limit)" : ""}`;
  const data = {
    from,
    shownFrom: shown,
    to: input.today,
    asked,
    capped,
    cappedBySession,
    cappedByDay,
    paced,
    unlabelled,
    deposits: deposits.rows.length,
    authored,
    fallback,
    owedWaiting: read?.waiting ?? null,
    owedStale: read?.stale ?? null,
    truncated: asks.truncated || deposits.truncated,
    livedDay
  };
  return [finding("authorship", "green", "Authorship", detail, "", data)];
}
function firedFindings(input, store) {
  if (input.budgetMs !== undefined) {
    return [
      finding("fired", "green", "Fired", "the roll-call of mechanisms is not read at session start: it walks the whole event log, " + "and a hook is not the place to pay for that", "", { read: false })
    ];
  }
  const folderOn = input.configReason === "not-read" ? undefined : owedFolders(input.configPath);
  const report = firedReport(store, input.today, folderOn === undefined ? {} : { folderOn });
  const c = report.counts;
  const blocked = c.blocked === 0 ? "" : `, ${String(c.blocked)} ${c.blocked === 1 ? "was" : "were"} stopped by something that said so`;
  const shown = windowShown(report.from, report.today, storeFirstDay(store));
  const roll = `${windowPhrase(shown, report.today)}: ${String(c.firing)} of ${String(report.rows.length)} mechanisms fired ` + `${shown === report.from ? "this week" : "in that time"}${blocked}, ` + `${String(c.quiet)} ${c.quiet === 1 ? "has" : "have"} gone quiet, ` + `${String(c.never)} ${c.never === 1 ? "has" : "have"} never fired, ` + `${String(c.waiting)} ${c.waiting === 1 ? "is" : "are"} waiting for an occasion (an owner's action, a failure, a reminder falling due), ` + `${String(c.done)} one-time ${c.done === 1 ? "job is" : "jobs are"} done, ` + `${String(c.new)} ${c.new === 1 ? "is" : "are"} too new to grade, ` + `${String(c.blind)} ${c.blind === 1 ? "records" : "record"} nothing durable at all` + `${c.disabled + c.retired === 0 ? "" : ` (${String(c.disabled)} stood down, ${String(c.retired)} retired)`}` + `${report.notRead.length === 0 ? "" : `; ${String(report.notRead.length)} whose evidence is a table were not read on this pass`}` + `${report.truncated ? "; counts are a floor \u2014 the event read hit its limit" : ""}`;
  const data = {
    from: report.from,
    to: report.today,
    firing: c.firing,
    blocked: c.blocked,
    quiet: c.quiet,
    never: c.never,
    new: c.new,
    waiting: c.waiting,
    done: c.done,
    blind: c.blind,
    disabled: c.disabled,
    retired: c.retired,
    notRead: report.notRead.join(","),
    truncated: report.truncated,
    wentQuiet: report.wentQuiet.join("; "),
    wentBlocked: report.wentBlocked.join("; "),
    missedOccasion: report.missedOccasion.join("; "),
    heldBack: report.heldBack,
    young: report.young,
    livedDay: report.livedDay
  };
  const held = report.heldBack === 0 || report.missedOccasion.length > 0 ? "" : ` ${report.heldBack === 1 ? "1 plain reminder is" : `${String(report.heldBack)} plain reminders are`} held back, ${report.heldBack === 1 ? "its folder" : "their folders"} not on: said if turned on within a week of the day, and not after.`;
  const homeless = (report.homelessPlain ?? 0) === 0 ? "" : ` ${report.homelessPlain === 1 ? "1 plain reminder was" : `${String(report.homelessPlain)} plain reminders were`} due while ${report.homelessPlain === 1 ? "its folder" : "their folders"} had no session: said there, or in the next session elsewhere ${String(PLAIN_CROSS_AFTER_LIVED_DAYS)} lived days after.`;
  if (report.young) {
    return [
      finding("fired", "green", "Fired", `Too new to judge yet: nothing has run because you've only just started` + (c.blocked === 0 ? "" : `, though ${String(c.blocked)} was already stopped by something`), c.blocked === 0 ? "" : "Run: counterparts mechanisms --all \u2014 the blocked rows say by what.", data)
    ];
  }
  if (report.wentQuiet.length === 0 && report.wentBlocked.length === 0 && report.missedOccasion.length === 0) {
    return [
      finding("fired", "green", "Fired", `${roll}. Nothing that fired last week has fallen silent this week.${held}${homeless}`, "", data)
    ];
  }
  const changed = [
    report.wentBlocked.length === 0 ? "" : `Fired last week and STOPPED this week: ${report.wentBlocked.join("; ")}`,
    report.missedOccasion.length === 0 ? "" : `Its occasion came this week and it did not fire: ${report.missedOccasion.join("; ")}`,
    report.wentQuiet.length === 0 ? "" : `Fired last week and not once this week: ${report.wentQuiet.join("; ")}`
  ].filter((s) => s.length > 0);
  return [
    finding("fired", "amber", "Fired", `${roll}. ${changed.join(". ")}${held === "" ? "" : `.${held}`}${homeless === "" ? "" : `.${homeless}`}`, report.wentBlocked.length > 0 ? `Run: counterparts mechanisms --all \u2014 ${STATE_MEANING.blocked}, and the reason on the row names what to fix.` : report.missedOccasion.length > 0 ? "Run: counterparts mechanisms --all \u2014 the row says what was due and not said; its occasion came, so this silence is the mechanism failing, not resting." : `Run: counterparts mechanisms --all \u2014 ${STATE_MEANING.quiet}, which is a wiring fault more often than a verdict.`, data)
  ];
}
function spawnFindings(input, store) {
  const livedDay = store.livedDay();
  const entries = Object.entries(input.refusals).filter(([, n2]) => n2 > 0);
  entries.sort((a, b) => b[1] - a[1]);
  const worst = entries[0];
  const clause = (name) => {
    const read = newestRows(store, name, 1, livedDay);
    if (read.unknown)
      return undetermined(name);
    const row = read.rows[0];
    return row === undefined ? null : `newest ${name} ${rowDate(row) ?? "?"} (${str(payloadOf(row), "reason") ?? "?"})`;
  };
  const rowClause = [clause(SPAWN_REFUSED_EVENT), clause(SPAWN_FAILED_EVENT), clause(RUNNER_FAILED_EVENT)].filter((s) => s !== null).join("; ");
  const counts = entries.map(([reason, n2]) => `${reason} \xD7${n2}`).join(", ");
  const starts = input.starts !== undefined && input.starts.date === input.today && input.starts.count > 0 ? input.starts.count : null;
  const startClause = starts === null ? "" : `; started ${String(starts)} ${starts === 1 ? "time" : "times"} today`;
  const data = {
    counters: counts,
    escalateAfter: TUNABLES5.ESCALATE_AFTER,
    worstReason: worst?.[0] ?? null,
    worstCount: worst?.[1] ?? 0
  };
  if (worst !== undefined && worst[1] >= TUNABLES5.ESCALATE_AFTER) {
    return [
      finding("spawn", "red", "Spawn", `the background worker has been refused ${worst[1]} times in a row (${worst[0]})${rowClause === "" ? "" : ` \u2014 ${rowClause}`}`, "Read the newest adapter.spawn.refused row; its reason names the door.", data)
    ];
  }
  if (entries.length > 0) {
    return [
      finding("spawn", "amber", "Spawn", `spawn refusals standing: ${counts}${rowClause === "" ? "" : ` \u2014 ${rowClause}`}`, "A spawn that starts clears every counter.", data)
    ];
  }
  let failures = [];
  try {
    failures = store.eventLog({ name: RUNNER_FAILED_EVENT, sinceDay: Math.max(0, livedDay - 2), order: "desc", limit: RUNNER_FAILED_ROWS }).reverse();
  } catch {
    failures = [];
  }
  const failed = failures[failures.length - 1];
  const failedOn = rowDate(failed);
  const started = newestRows(store, SPAWN_STARTED_EVENT, 1, livedDay).rows[0];
  const yesterday = addDays(input.today, -1);
  const stepOn = (step, date) => failures.some((r) => str(payloadOf(r), "step") === step && rowDate(r) === date);
  const repeated = failed !== undefined && stepOn(str(payloadOf(failed), "step"), input.today) && stepOn(str(payloadOf(failed), "step"), yesterday);
  const sinceStart = failed !== undefined && (failedOn === input.today || failedOn === yesterday) && (started === undefined || failed.seq > started.seq);
  if (failed !== undefined && failedOn !== null && (repeated || sinceStart)) {
    const fp = payloadOf(failed);
    return [
      finding("spawn", "amber", "Spawn", `the background worker started${startClause === "" ? "" : ` (${startClause.slice(2)})`} but failed at its ${str(fp, "step") ?? "?"} step on ${failedOn} (${str(fp, "code") ?? "?"})${rowClause === "" ? "" : ` \u2014 ${rowClause}`}`, "Nothing to do by hand: the next boundary runs the worker again. If it repeats, the process log (the Log line) has the error.", { ...data, startsToday: starts, failedStep: str(fp, "step"), failedOn })
    ];
  }
  return [
    finding("spawn", "green", "Spawn", `no spawn refusals standing${startClause}${rowClause === "" ? "" : ` (${rowClause})`}`, "", { ...data, startsToday: starts })
  ];
}
function rollbackFindings(dir) {
  const hold = readRollbackHold(dir);
  if (hold === null)
    return [];
  const release = `counterparts rollback --dir ${dir} --upgrade-again`;
  if (rollbackHalfway(dir)) {
    return [
      finding("rollback", "red", "Rollback", `a rollback stopped before its copy went in: there is no database in ${tilde(dir)}` + (hold === "unreadable" ? "" : `; the newer store is whole in ${tilde(hold.aside)}`), `Run: counterparts rollback --dir ${dir} --undo (it puts the newer store back as it was), then roll back again if you still mean to. Don't install the older version first: it would start a blank store here.`, { dir, holds: true, halfway: true })
    ];
  }
  if (hold === "unreadable") {
    return [
      finding("rollback", "amber", "Rollback", `${tilde(dir)} carries a rollback hold that cannot be read; this version leaves the store alone while it is behind`, `Run: counterparts rollback --dir ${dir} --undo, or ${release}`, { dir, holds: true })
    ];
  }
  const day = localDate(hold.at);
  const holds = rollbackHeld(dir) !== null;
  return [
    holds ? finding("rollback", "amber", "Rollback", `rolled back from v${hold.from} to v${hold.to} on ${day} (from ${hold.snapshot}); this version neither upgrades nor reads it, so sessions on it stand down. The newer store is in ${tilde(hold.aside)}`, `Install the version you went back to, then: counterparts connect && counterparts doctor. Or, to stay on this one: ${release} (upgrades it again; what was written since the rollback is kept) or counterparts rollback --dir ${dir} --undo (the newer store comes back).`, { dir, holds: true, from: hold.from, to: hold.to, snapshot: hold.snapshot, aside: hold.aside }) : finding("rollback", "amber", "Rollback", `a rollback hold from ${day} is here, but the store is on this version's schema, so it holds nothing`, `Run: ${release} to remove it.`, { dir, holds: false, from: hold.from, to: hold.to })
  ];
}
function rollbackHalfway(dir) {
  return readRollbackHold(dir) !== null && !existsSync5(join6(dir, DATABASE_FILE));
}
function halfwayMemoryFinding(dir) {
  return finding("store", "red", MEMORY_TITLE, `no database at ${tilde(dir)}: a rollback stopped halfway (see Rollback)`, "", {
    dir,
    exists: false,
    rolledBack: true
  });
}
function wordIndexFindings(store) {
  if (store.wordIndexEmpty()) {
    return [
      finding("word-index", "amber", "Word index", "empty, though the store has memories: recall by question finds nothing until it is rebuilt", "The next session rebuilds it as it opens the store; or run: counterparts verify --rebuild", { empty: true })
    ];
  }
  const day = store.livedDay();
  const newest = newestRows(store, INDEX_REBUILT_AT_OPEN_EVENT, 1, day).rows.at(-1);
  if (newest === undefined || day - newest.day > 7)
    return [];
  const indexed = payloadOf(newest)["indexed"];
  const n2 = typeof indexed === "number" ? indexed : 0;
  return [
    finding("word-index", "green", "Word index", `was empty when the store was opened on ${localDate(newest.at, store.zone())}, and that open rebuilt it (${String(n2)} ${n2 === 1 ? "row" : "rows"})`, "", { empty: false, rebuiltDay: newest.day, indexed: n2 })
  ];
}
var CACHE_VACUUM_STALE_DAYS = 14;
var CACHE_VACUUM_FAILED_DAYS = 3;
function cacheLayoutFindings(store) {
  const state = store.cacheVacuumState();
  if (state === null)
    return [];
  if (state.error === "TOO_LARGE")
    return [];
  const failures = state.failures ?? 0;
  if (failures >= CACHE_VACUUM_FAILED_DAYS) {
    const why = {
      LOW_DISK: "too little free disk beside it or in the temporary directory"
    };
    const code = state.error ?? "UNKNOWN";
    return [
      finding("cache-layout", "amber", "Cache layout", `not compacted on the last ${String(failures)} days it was tried (${why[code] ?? code}); last compacted ${state.day ?? "never"}`, code === "LOW_DISK" ? "Free some disk space; the worker tries again once a day" : "The worker tries again once a day; prompts after a pause stay slower until one lands", { day: state.day, drift: state.drift, failures, error: code })
    ];
  }
  if (state.day === null || state.drift <= CACHE_VACUUM_DRIFT_ROWS)
    return [];
  const days = Math.round((Date.parse(`${store.today()}T00:00:00Z`) - Date.parse(`${state.day}T00:00:00Z`)) / 86400000);
  if (!(days > CACHE_VACUUM_STALE_DAYS))
    return [];
  return [
    finding("cache-layout", "amber", "Cache layout", `last compacted ${state.day}, and ${String(state.drift)} rows written since: prompts after a pause read a scattered file`, "The background worker compacts it once a day after a session ends; if this stays, look at the worker's runner.vacuum rows (busy, low-disk)", { day: state.day, drift: state.drift })
  ];
}
var HELD_WINDOW_DAYS = 7;
function heldFindings(store) {
  const rows = store.eventLog({ name: BOUNDARY_EVENT, sinceDay: Math.max(0, store.livedDay() - HELD_WINDOW_DAYS), limit: 4000 });
  const unknown = {};
  for (const row of rows) {
    for (const [type, n2] of Object.entries(parseHeldField(payloadOf(row)["held"]))) {
      if (KNOWN_HELD_TYPES.includes(type))
        continue;
      unknown[type] = Math.max(unknown[type] ?? 0, n2);
    }
  }
  const types = Object.keys(unknown).sort();
  if (types.length === 0)
    return [];
  const named = types.map((t) => `${t} (${String(unknown[t])} ${unknown[t] === 1 ? "line" : "lines"})`).join(", ");
  return [
    finding("transcript-held", "amber", "Transcript lines", `this week the host's transcript held lines of a type this reader does not take turns from, and they were read as nothing: ${named}`, "If what the person typed is in them, capture is missing it: tell the maintainers the type name (no text).", { types: types.join(",") })
  ];
}
function vectorFindings(input, store) {
  if (input.config.embedder?.enabled !== true)
    return [];
  const unembedded = store.unembeddedCount();
  const skipped = store.skippedVectorIds().length;
  const detail = `${unembedded} live memories with no vector, ${skipped} skipped after repeated embed failures`;
  const data = { unembedded, skipped };
  const verdict = store.embedderVerdict.kind;
  const newest = newestBackfill(input);
  if (newest !== null && str(newest, "reason") === "embedder-unavailable") {
    const code = str(newest, "codes") ?? "NO_WEIGHTS";
    return [
      finding("vectors", "amber", "Vectors", `${detail} \u2014 the embedder could not be built (${code}), so this will not fall until it can`, "Read the Recall by meaning line.", { ...data, unavailable: code })
    ];
  }
  if (verdict === "held" || verdict === "cache-ahead") {
    return [
      finding("vectors", "amber", "Vectors", `${detail} \u2014 the vector channel is withdrawn (${verdict}), so this will not fall until that is resolved`, "Read the Recall by meaning line.", { ...data, withdrawn: verdict })
    ];
  }
  if (skipped > 0) {
    return [finding("vectors", "amber", "Vectors", detail, "counterparts verify --dir <store> --retry-skipped puts the skipped ids back in the rotation.", data)];
  }
  if (unembedded > 0 && !livedABoundary(store)) {
    const toldIds = new Set(store.toldIds());
    const toldWaiting = toldIds.size === 0 ? 0 : store.missingVectors(unembedded).filter((id) => toldIds.has(id)).length;
    const lived = unembedded - toldWaiting;
    const livedSaid = lived === 1 ? "1 memory" : `${lived} memories`;
    const memories = toldWaiting === 0 ? livedSaid : lived === 0 ? starterNotes(toldWaiting) : `${livedSaid} \xB7 ${starterNotes(toldWaiting)}`;
    return [finding("vectors", "green", "Vectors", `${memories} not searchable by meaning yet \u2014 this builds after your first session`, "", data)];
  }
  if (unembedded > 0) {
    return [finding("vectors", "amber", "Vectors", detail, "The backfill embeds up to 1,000 per boundary; this number must fall run over run.", data)];
  }
  return [finding("vectors", "green", "Vectors", detail, "", data)];
}
function logFindings(input) {
  const r = logReading(input.dir, input.today);
  const failures = `${String(r.failuresToday)} failure${r.failuresToday === 1 ? "" : "s"} today`;
  const detail = r.days === 0 ? `${tilde(r.dir)} \xB7 nothing written yet` : `${tilde(r.dir)} \xB7 holds ${String(r.days)} day${r.days === 1 ? "" : "s"} (kept ${String(LOG_DAYS)}) \xB7 ${failures}`;
  return [
    finding("log", "green", "Log", detail, r.failuresToday > 0 ? "Read them: counterparts log" : "", {
      dir: r.dir,
      days: r.days,
      failuresToday: r.failuresToday,
      linesToday: r.linesToday
    })
  ];
}
var V12_UPGRADE_META = "recall.v12.upgrade";
function overdueDeletionFindings(store, now = store.now()) {
  let late;
  try {
    late = overdueHolds(store, now);
  } catch {
    return [];
  }
  if (late.length === 0)
    return [];
  const behind = late.filter((h) => h.blanked === true).length;
  const beside = late.filter((h) => h.beside === true).length;
  const held = late.length - behind - beside;
  const one = held === 1;
  const tried = late.filter((h) => h.claims > 0 && h.blanked !== true && h.beside !== true).length;
  const byHand = late.filter((h) => h.unfinished !== true);
  const log = `\`counterparts log\` shows why an erase failed (cli.removal.sweep, ${behind > 0 ? "cli.removal.left, " : ""}holds.threw).`;
  const say = [
    held === 0 ? null : `${String(held)} ${one ? "deletion" : "deletions"} overdue: ${one ? "a memory" : "memories"} deleted in chat ${one ? "is" : "are"} still not erased${tried > 0 ? ` (${String(tried)} tried and failed; tried again later)` : ", more than 48 hours after the erase was due (no session has run it since)"}. ${one ? "It stays" : "They stay"} hidden, and can no longer be undone from chat once tried.`,
    behind === 0 ? null : `${String(behind)} ${behind === 1 ? "deletion" : "deletions"} not finished: the ${behind === 1 ? "memory is" : "memories are"} erased, but some of the words may still be in the search index, in a chapter's file under journal/ or in unused parts of the store's files.`,
    beside === 0 ? null : `${String(beside)} ${beside === 1 ? "deletion" : "deletions"} almost finished: the ${beside === 1 ? "memory is" : "memories are"} erased, but something has kept the store open for more than a day, so some of the words may still be in its -wal file. Closing every program that uses this memory empties it.`
  ].filter((x) => x !== null);
  return [
    finding("deletions-overdue", "amber", "Deletions", say.join(" "), byHand.length === 0 ? `The background worker finishes ${late.length === 1 ? "it" : "them"} by itself. ${log}` : `Erase ${byHand.length === 1 ? "it" : "them"} now: ${byHand.map((h) => `counterparts remove ${h.id} --confirm`).join(" \xB7 ")}. ${log}`, { overdue: late.length, tried, ...behind === 0 ? {} : { behind }, ...beside === 0 ? {} : { beside } })
  ];
}
function copiesLeftFindings(store) {
  let left;
  try {
    left = copiesLeftBehind(store);
  } catch {
    return [];
  }
  if (left.length === 0)
    return [];
  const exact = left.filter((c) => c.exact).map((c) => c.id);
  const maybe = left.filter((c) => !c.exact).map((c) => c.id);
  const say = [
    exact.length === 0 ? null : `${String(exact.length)} exact ${exact.length === 1 ? "copy" : "copies"} of ${exact.length === 1 ? "an erased memory is" : "erased memories are"} still here: ${exact.join(", ")}`,
    maybe.length === 0 ? null : `${String(maybe.length)} ${maybe.length === 1 ? "memory" : "memories"} once joined to an erased one may be a copy of it: ${maybe.join(", ")}`
  ].filter((x) => x !== null);
  return [
    finding("copies-left", exact.length > 0 ? "amber" : "green", "Copies left", say.join("; "), `Look at one with \`counterparts remove <id>\`, which shows what would go and changes nothing; add --confirm to erase it.`, { exact: exact.length, maybe: maybe.length })
  ];
}
function writeFieldFindings(store) {
  let share = null;
  let links = null;
  const upgrade = metaJson(store, V12_UPGRADE_META);
  const since = upgrade === null ? null : metaNum(upgrade["at"]) || null;
  try {
    share = store.writeFieldShare(since);
    links = store.subjectLinkCount();
  } catch {
    return [];
  }
  if (share === null)
    return [];
  const pct = (n2) => share === null || share.written === 0 ? "0%" : `${String(Math.round(100 * n2 / share.written))}%`;
  const when = since === null ? "" : ` since the v12 upgrade (${localDate(since, readingZone)})`;
  const linked = links === null ? "" : `; subject links: ${String(links.links)} on ${String(links.memories)} ${links.memories === 1 ? "memory" : "memories"}`;
  const detail = share.written === 0 ? `no memory written${when} by remember, session_end or a dream gist yet${linked}` : `of ${String(share.written)} ${share.written === 1 ? "memory" : "memories"} written${when} by remember, session_end or a dream gist \u2014 when it happened ${pct(share.occurredOn)}, who said it ${pct(share.saidBy)}, what kind ${pct(share.status)}, all three ${pct(share.all)}${linked}`;
  return [
    finding("write-fields", "green", "Write fields", detail, "", {
      written: share.written,
      occurredOn: share.occurredOn,
      saidBy: share.saidBy,
      status: share.status,
      all: share.all,
      since: since ?? 0,
      links: links?.links ?? 0,
      linkedMemories: links?.memories ?? 0
    })
  ];
}
function buildLogFindings(store, running = runningBuild()) {
  let log;
  try {
    log = store.buildLog();
  } catch {
    return [];
  }
  const newest = log.slice(-3).reverse();
  const head = newest[0];
  if (head === undefined)
    return [];
  const words = newest.map((l) => {
    const set = l.settings === null || l.settings.length === 0 ? "" : ` (${l.settings.map((s) => `${s.module}.${s.key}=${String(s.value)}`).join(", ")})`;
    return `${l.build} since lived day ${l.since === null ? "?" : String(l.since)}${set}`;
  });
  const earlier = log.length - newest.length;
  const lead = running === head.build ? `running ${running}` : `running ${running}, newest logged ${head.build}`;
  return [
    finding("build-log", "green", "Builds", `${lead}: ${words.join("; ")}${earlier > 0 ? `; ${String(earlier)} earlier` : ""}`, "", {
      builds: log.length,
      running,
      newest: head.build,
      since: head.since
    })
  ];
}
function claimsEraFindings(store) {
  let era;
  try {
    era = store.claimsEra();
  } catch {
    return [];
  }
  if (era.cutoff === null && era.recorded === null)
    return [];
  const n2 = (k) => `${String(k)} ${k === 1 ? "memory" : "memories"}`;
  const split = era.affected === 0 ? "" : ` (${String(era.down)} lower than stored, ${String(era.up)} higher)`;
  const detail = era.cutoff === null ? "off: every claim reads as stored (counterparts claims-era --on reads the old ones at today's default again)" : `on since ${localDate(era.cutoff, readingZone)}: ${n2(era.affected)} written before it read at today's default for what ${era.affected === 1 ? "it is" : "they are"} about${split}; nothing rewritten (counterparts claims-era --off reads them as stored again; any let go meanwhile stay archived)`;
  return [
    finding("claims-era", "green", "Old claims", detail, "", {
      on: era.cutoff !== null,
      cutoff: era.cutoff,
      affected: era.affected,
      down: era.down,
      up: era.up
    })
  ];
}
function recognitionLaneFindings(store) {
  let count = 0;
  try {
    const door = acceptsReflectedFeeling(store);
    const seen = new Set;
    for (const f of store.feelingsLive()) {
      if (seen.has(f.memory_id) || !isSelfRelevantFeeling(f.emotion, f.other_word))
        continue;
      seen.add(f.memory_id);
      const row = store.row(f.memory_id);
      if (row === undefined || row.promoted_identity === 1)
        continue;
      if (selfRelevantFeeling(store, row, door))
        count += 1;
    }
  } catch {
    return [];
  }
  if (count === 0)
    return [];
  return [
    finding("recognition-lane", "green", "Recognition", `${String(count)} unmarked ${count === 1 ? "memory is" : "memories are"} on the core's fast lane because I recognised myself in ${count === 1 ? "it" : "them"} (a mark would decide instead)`, "", { candidates: count })
  ];
}
var CONTRADICTION_WINDOW_DAYS = 7;
function heldLine(held, settledAfter) {
  if (held <= 0)
    return "";
  const one = held === 1;
  const left = held - settledAfter;
  const head = `; ${String(held)} ${one ? "correction" : "corrections"} held because ${one ? "it" : "they"} didn't look related to the memory ${one ? "it" : "they"} named`;
  if (left <= 0)
    return `${head}, ${one ? "settled" : "all settled"} by hand since`;
  const since = settledAfter > 0 ? `, ${String(settledAfter)} settled by hand since` : "";
  const them = left === 1 ? "it" : "them";
  const was = left > 1 ? "any were" : one ? "it was" : held === 2 ? "the other was" : "the one left was";
  return `${head}${since}; if ${was} meant, settle ${them} with counterparts settle, which lists ${them}`;
}
function contradictionFindings(store) {
  let pairs;
  let trail;
  let today;
  try {
    pairs = store.contradictions({ limit: 1e5 });
    trail = store.contradictionSettles({ limit: 1e5 });
    today = store.livedDay();
  } catch {
    return [];
  }
  const since = today - CONTRADICTION_WINDOW_DAYS + 1;
  const flagged = pairs.filter((p) => (p.source === "dream" || p.source === "pressure") && p.flagged_day >= since).length;
  const settles = trail.filter((s) => s.action === "settle" && s.day >= since);
  const kept = settles.filter((s) => s.undone === 0);
  const by = (list, key) => {
    const out = {};
    for (const x of list) {
      const k = String(x[key] ?? "?");
      out[k] = (out[k] ?? 0) + 1;
    }
    return out;
  };
  const how = by(kept, "how");
  const who = by(kept, "actor");
  const undone = trail.filter((s) => s.action === "undo" && s.day >= since).length;
  const live = (id) => {
    const r = store.row(id);
    return r !== undefined && r.archived === 0 && r.superseded_by === null && r.body !== "";
  };
  const open = pairs.filter((p) => p.state === "settled" && p.how === "open" && p.via === null).length;
  const unsettled = pairs.filter((p) => p.state === "unsettled" && p.source !== "slot" && live(p.a) && live(p.b)).length;
  const proposed = pairs.filter((p) => p.state === "unsettled" && p.source === "slot" && live(p.a) && live(p.b)).length;
  const kinds = ["changed", "corrected", "open"].map((k) => `${String(how[k] ?? 0)} ${k}`).join(", ");
  const whoWords = Object.entries(who).sort((a, b) => b[1] - a[1]).map(([k, n2]) => `${k === "owner" ? "you" : k} ${String(n2)}`).join(", ");
  let heldWords = "";
  let heldData = { held: 0, heldSettledAfter: 0, heldByMeaning: 0, heldByWords: 0 };
  try {
    const h = heldCorrections(store, { sinceDay: since });
    heldData = { held: h.held, heldSettledAfter: h.settledAfter, heldByMeaning: h.byMeaning, heldByWords: h.byWords };
    heldWords = heldLine(h.held, h.settledAfter);
  } catch {}
  return [
    finding("contradictions", "green", "Contradictions", `last ${String(CONTRADICTION_WINDOW_DAYS)} lived days: ${String(flagged)} flagged, ${String(kept.length)} settled (${kinds})${kept.length > 0 ? ` by ${whoWords}` : ""}${undone > 0 ? `, ${String(undone)} undone` : ""}; standing: ${String(open)} open, ${String(unsettled)} unsettled${unsettled > 0 ? " (counterparts settle lists them)" : ""}${proposed > 0 ? `, ${String(proposed)} proposed as a newer state (the dream confirms)` : ""}${heldWords}`, "", {
      ...heldData,
      flagged,
      settled: kept.length,
      changed: how["changed"] ?? 0,
      corrected: how["corrected"] ?? 0,
      open: how["open"] ?? 0,
      undone,
      bySession: who["session"] ?? 0,
      byDream: who["dream"] ?? 0,
      byReflection: who["reflection"] ?? 0,
      byPageWriter: who["page-writer"] ?? 0,
      byOwner: who["owner"] ?? 0,
      standingOpen: open,
      standingUnsettled: unsettled,
      standingProposed: proposed
    })
  ];
}
var PROMOTED_ROWS = 5000;
function reflectionFindings(input, store) {
  let last;
  let returns;
  let alone = 0;
  let relabeled = 0;
  let movedIn = 0;
  let later = 0;
  let laterAwake = 0;
  let laterBoth = 0;
  let promotionsUnread = false;
  let marksUnread = false;
  let awake = { total: 0, fast: 0, owner: 0 };
  try {
    awake = awakeFeelingCounts(store);
    last = store.reflections({ limit: 5 }).find((r) => r.state === "reflected");
    returns = store.returnCounts({ sinceAt: startOfLocalDay(addDays(input.today, -6), readingZone) });
    const promotions = store.eventLog({ name: "band.promoted", order: "desc", limit: PROMOTED_ROWS });
    promotionsUnread = promotions.length >= PROMOTED_ROWS;
    for (const row of promotions) {
      try {
        const p = JSON.parse(row.payload ?? "{}");
        if (p.reflectionOnly === true)
          alone += 1;
        const byReflection = laterFeelingWasReflections(p);
        const byAwake = laterFeelingWasAwake(p);
        if (byReflection && byAwake)
          laterBoth += 1;
        else if (byReflection)
          later += 1;
        else if (byAwake)
          laterAwake += 1;
      } catch {
        continue;
      }
    }
    const marks = store.coreEvents({ action: "about", limit: MARK_ROWS });
    marksUnread = marks.length >= MARK_ROWS;
    for (const e of marks) {
      if (e.actor !== "reflection")
        continue;
      const m = /^(\w+) \(was (\w+)\)/.exec(e.reason ?? "");
      if (m === null || m[1] === m[2])
        continue;
      relabeled += 1;
      const core = (x) => x === "me" || x === "us" || x === "owner";
      if (core(m[1]) && !core(m[2]))
        movedIn += 1;
    }
  } catch {
    return [];
  }
  const share = {
    none: "no share",
    offered: "its morning share not told yet",
    carried: "its morning share carried to a later session",
    told: "its morning share told"
  };
  let viaCarry = false;
  try {
    viaCarry = last?.share_state === "told" && JSON.parse(last.detail ?? "{}")["toldVia"] === "carry";
  } catch {
    viaCarry = false;
  }
  const carriedOn = last === undefined || last.share_state !== "carried" && !viaCarry ? null : typeof last.share_at === "number" ? localDate(last.share_at, readingZone) : last.date ?? null;
  const carriedDays = carriedOn !== null && isDay(carriedOn) && isDay(input.today) ? Math.max(0, daysBetween(carriedOn, input.today)) : null;
  if (carriedDays !== null && carriedDays > 0) {
    share["carried"] = `its morning share carried to a later session ${String(carriedDays)} ${carriedDays === 1 ? "day" : "days"} ago and never told`;
  }
  if (viaCarry) {
    const ago = carriedDays === null ? "" : carriedDays === 0 ? " today" : ` ${String(carriedDays)} ${carriedDays === 1 ? "day" : "days"} ago`;
    share["told"] = `its morning share handed to a later session${ago} (marked told on delivery)`;
  }
  const what = last === undefined ? "has not reflected yet" : `last reflected ${last.date ?? `lived day ${String(last.day)}`} (${last.dream_id === null ? "on its own" : "after a dream"}): ${last.entry_id === null ? "nothing much" : "an entry"}${last.page_version === null ? "" : ", the self page rewritten"}, ${share[last.share_state] ?? last.share_state}`;
  const byHow = `returns this week \u2014 awake ${String(returns.awake)}, reflection ${String(returns.reflection)}, dream ${String(returns.dream)}`;
  let coreWaited = 0;
  try {
    coreWaited = coreWaiting(store, store.livedDay()).length;
  } catch {
    coreWaited = 0;
  }
  const aloneLine = (coreWaited > 0 ? `; ${String(coreWaited)} core ${coreWaited === 1 ? "memory has" : "memories have"} waited ${String(TUNABLES2.CORE_WAITING_DAYS)}+ lived days for a keep or retire (counterparts core --list shows them)` : "") + (promotionsUnread ? `; how many became core on reflection alone is unknown: more than ${String(PROMOTED_ROWS)} promotions in the log, and only the newest ${String(PROMOTED_ROWS)} were read` : "") + (!promotionsUnread && alone > 0 ? `; ${String(alone)} ${alone === 1 ? "memory" : "memories"} became core on reflection alone` : "") + (!promotionsUnread && later > 0 ? `; ${String(later)} ${later === 1 ? "memory" : "memories"} became core on a feeling a reflection recorded later` : "") + (!promotionsUnread && laterAwake > 0 ? `; ${String(laterAwake)} ${laterAwake === 1 ? "memory" : "memories"} became core on a feeling recorded looking back in a session` : "") + (!promotionsUnread && laterBoth > 0 ? `; ${String(laterBoth)} ${laterBoth === 1 ? "memory" : "memories"} became core on a feeling recorded later, both a reflection's and a session's` : "") + (relabeled > 0 ? `; ${marksUnread ? "at least " : ""}${String(relabeled)} ${relabeled === 1 ? "mark" : "marks"} changed by a reflection, ${String(movedIn)} of them into me, us or the owner${marksUnread ? ` (only the newest ${String(MARK_ROWS)} mark changes were read)` : ""}` : "") + (awake.total > 0 ? `; in all, ${String(awake.total)} ${awake.total === 1 ? "feeling" : "feelings"} recorded looking back in a session, ${String(awake.fast)} at the core's fast-lane strength, ${String(awake.owner)} the owner's` : "");
  return [
    finding("reflection", "green", "Reflection", `${what}; ${byHow}${aloneLine}`, "", {
      last: last?.date ?? null,
      reflection: last?.id ?? null,
      page: last?.page_version !== null && last?.page_version !== undefined,
      share: last?.share_state ?? null,
      carriedDays,
      returnsAwake: returns.awake,
      returnsReflection: returns.reflection,
      returnsDream: returns.dream,
      promotedOnReflectionAlone: promotionsUnread ? null : alone,
      promotedOnFeelingRecordedLater: promotionsUnread ? null : later,
      promotedOnAwakeFeeling: promotionsUnread ? null : laterAwake,
      promotedOnBothLaterFeelings: promotionsUnread ? null : laterBoth,
      relabeledByReflection: relabeled,
      relabeledIntoCore: movedIn,
      relabeledFloor: marksUnread,
      awakeFeelings: awake.total,
      awakeFeelingsFast: awake.fast,
      awakeFeelingsOwner: awake.owner,
      coreWaited
    })
  ];
}
var RUNNER_FAILED_ROWS = 20;
var LOOKUP_WINDOW_DAYS = 14;
function lookupFindings(store) {
  const since = Math.max(0, store.livedDay() - LOOKUP_WINDOW_DAYS);
  const offered = { dream: 0, reflection: 0, wake: 0 };
  const runs = { dream: 0, reflection: 0, wake: 0 };
  const looked = { dream: 0, reflection: 0, wake: 0 };
  let unread = false;
  try {
    const begun = store.eventLog({ name: "dream.begun", sinceDay: since, order: "desc", limit: LOOKUP_ROWS });
    const recalls = store.eventLog({ name: "mcp.recall", sinceDay: since, order: "desc", limit: LOOKUP_ROWS });
    const woke = store.eventLog({ name: WAKE_INJECTED_EVENT, sinceDay: since, order: "desc", limit: LOOKUP_ROWS });
    unread = begun.length >= LOOKUP_ROWS || recalls.length >= LOOKUP_ROWS || woke.length >= LOOKUP_ROWS;
    for (const row of woke) {
      const p = payloadOf(row);
      const n2 = num(p, "lined");
      if (n2 === null || p["resumed"] === true)
        continue;
      runs.wake += 1;
      offered.wake += n2;
    }
    for (const row of begun) {
      const n2 = num(payloadOf(row), "offered");
      if (n2 === null)
        continue;
      runs.dream += 1;
      offered.dream += n2;
    }
    for (const r of store.reflections({ limit: 60 })) {
      if (r.day < since)
        continue;
      try {
        const fit = JSON.parse(r.detail).fit;
        if (typeof fit?.offered !== "number")
          continue;
        runs.reflection += 1;
        offered.reflection += fit.offered;
      } catch {
        continue;
      }
    }
    for (const row of recalls) {
      const from = payloadOf(row)["fromIndex"];
      if (from === null || typeof from !== "object")
        continue;
      for (const m of ["dream", "reflection", "wake"]) {
        const v = from[m];
        if (typeof v === "number")
          looked[m] += v;
      }
    }
  } catch {
    return [];
  }
  const say = (m, runWord) => runs[m] === 0 ? `${m}: no ${runWord} measured yet` : `${m}: ${String(looked[m])} looked up of ${String(offered[m])} offered in part, over ${String(runs[m])} ${runWord}${runs[m] === 1 ? "" : "s"}`;
  const none = runs.dream + runs.reflection + runs.wake > 0 && offered.dream + offered.reflection + offered.wake > 0 && looked.dream + looked.reflection + looked.wake === 0;
  return [
    finding("lookups", "green", "Lookups", `last ${String(LOOKUP_WINDOW_DAYS)} lived days \u2014 ${say("dream", "night")}; ${say("reflection", "reflection")}; ${say("wake", "session start")}` + (none ? ". None looked up yet: if that holds, the lines may be too thin or the lookup unclear" : "") + (unread ? ". More rows than were read: the counts are a floor" : ""), "", {
      dreamOffered: offered.dream,
      dreamLooked: looked.dream,
      dreamNights: runs.dream,
      reflectionOffered: offered.reflection,
      reflectionLooked: looked.reflection,
      reflections: runs.reflection,
      wakeOffered: offered.wake,
      wakeLooked: looked.wake,
      wakes: runs.wake,
      floor: unread
    })
  ];
}
var LOOKUP_ROWS = 2000;
var WAKE_WINDOW_DAYS = 7;
var CLAIM_WINDOW_DAYS = 7;
var CLAIM_ROWS = 500;
function claimFindings(store, plugin = null) {
  return [...setAsideFindings(store), ...twiceFindings(store, plugin)];
}
function setAsideFindings(store) {
  const aside = claimsSetAside(store.dir);
  if (aside === null)
    return [];
  if (store.now() - aside.at > CLAIM_WINDOW_DAYS * 86400000)
    return [];
  return [
    finding("claim", "amber", "Hook claims", `the claims file could not be read as a database on ${localStamp(aside.at, store.zone())}; a hook set it aside as sessions/${CLAIMS_DIR}/${aside.name} and made a new one, and every event was still delivered`, `Nothing to do if it does not happen again. The copy can be deleted; if it comes back, check the disk the store is on.`, { setAside: aside.name, setAsideAt: aside.at })
  ];
}
function twiceFindings(store, plugin) {
  let rows;
  try {
    rows = store.eventLog({
      name: HOOK_CLAIM_LOST_EVENT,
      sinceDay: Math.max(0, store.livedDay() - (CLAIM_WINDOW_DAYS - 1)),
      order: "desc",
      limit: CLAIM_ROWS
    });
  } catch {
    return [];
  }
  const newest = rows[0];
  if (newest === undefined)
    return [];
  const sides = new Set;
  const hooks = new Set;
  for (const row of rows) {
    const p = payloadOf(row);
    for (const side of [str(p, "lost"), str(p, "won")])
      if (side !== null)
        sides.add(side);
    const hook = str(p, "hook");
    if (hook !== null)
      hooks.add(hook);
  }
  const who = sides.has("plugin") && sides.has("settings") ? "the Claude Code plugin's hooks and the hooks in your settings" : sides.has("plugin") ? "the Claude Code plugin's hooks, twice" : "two sets of hooks in your settings";
  const count = rows.length >= CLAIM_ROWS ? `${String(CLAIM_ROWS)}+` : String(rows.length);
  const fix = sides.has("plugin") ? `Keep one: to keep only the plugin, run \`counterparts disconnect\` and restart Claude Code; to keep only the npm install, run \`claude plugin uninstall ${plugin?.id ?? "counterparts@<marketplace>"}\`. Same memory either way.` : "Keep one: remove the extra Counterparts hook lines from ~/.claude/settings.json or the project's .claude/settings.json or .claude/settings.local.json (or run `counterparts disconnect` and then `counterparts connect`), then restart Claude Code.";
  return [
    finding("claim", "amber", "Installed twice", `two Counterparts wirings are live (${who}): ${count} hook ${rows.length === 1 ? "run" : "runs"} in the last ${String(CLAIM_WINDOW_DAYS)} days found the event already taken and stood down by claim (the claim is a backstop: it counts the twins it stopped, not one that came too late for it); newest ${localStamp(newest.at, store.zone())} (${[...hooks].sort().join(", ")})`, fix, { stoodDown: rows.length, sides: [...sides].sort().join(","), hooks: [...hooks].sort().join(","), newestAt: newest.at })
  ];
}
function wakeArrivalFindings(store) {
  const since = Math.max(0, store.livedDay() - WAKE_WINDOW_DAYS);
  let wakes;
  let room;
  try {
    wakes = store.eventLog({ name: WAKE_DELIVERED_EVENT, sinceDay: since, order: "desc", limit: RESULTS_ROWS });
    room = wakeRoom(store, since);
  } catch {
    return [];
  }
  const counts = {};
  let unread = 0;
  let noFile = 0;
  let unreadable = 0;
  for (const row of wakes) {
    const p = payloadOf(row);
    const o = str(p, "outcome") ?? "unknown";
    const transcript = str(p, "transcript");
    if (o === "not-found" && transcript === "absent") {
      if (str(p, "checkedAt") === "stop")
        noFile += 1;
      else
        unread += 1;
    } else if (o === "not-found" && transcript === "unreadable") {
      unreadable += 1;
    } else {
      counts[o] = (counts[o] ?? 0) + 1;
    }
  }
  const expected = wakes.length - (counts["no-wake-expected"] ?? 0) - unread;
  if (expected <= 0 && unread === 0 && !room.any)
    return [];
  const whole = counts["delivered"] ?? 0;
  const cut = counts["truncated"] ?? 0;
  const mismatched = counts["mismatch"] ?? 0;
  const unverified = counts["printed-unverified"] ?? 0;
  const missing = counts["not-found"] ?? 0;
  const window = `last ${String(WAKE_WINDOW_DAYS)} lived days`;
  const floor = wakes.length >= RESULTS_ROWS || room.floor;
  const rest = (mismatched > 0 ? `; ${String(mismatched)} carried another wake's mark (a session resumed after its record was let go)` : "") + (unverified > 0 ? `; ${String(unverified)} printed but not verifiable on this host build` : "") + (missing > 0 ? `; ${String(missing)} not found in the transcript` : "") + (noFile > 0 ? `; ${String(noFile)} had no transcript even at the end of the first turn` : "") + (unreadable > 0 ? `; ${String(unreadable)} ${unreadable === 1 ? "transcript" : "transcripts"} could not be read` : "") + (unread > 0 ? `; ${String(unread)} not checked (no transcript to read)` : "") + room.clauses + (floor ? ". More rows than were read: the counts are a floor" : "");
  const data = {
    wakes: expected,
    delivered: whole,
    cut,
    mismatch: mismatched,
    unverified,
    notFound: missing,
    noTranscriptAtStop: noFile,
    unreadable,
    notChecked: unread,
    overBudget: room.overBudget,
    overCap: room.overCap,
    noticeDropped: room.noticeDropped,
    gaveWay: Object.values(room.gaveWay).reduce((n2, k) => n2 + k, 0),
    handoffNoRoom: room.handoffNoRoom,
    lastHereNoRoom: room.lastHereNoRoom,
    workNoRoom: room.workNoRoom,
    datedUnlisted: room.datedUnlisted,
    steppedDown: room.steppedDown,
    untold: room.untold,
    floor
  };
  const head = expected <= 0 ? `${window} \u2014 no wake checked on arrival (an opt-in check: COUNTERPARTS_WAKE_CHECK=1 in Claude Code's environment)` : `${window} \u2014 ${String(whole)} of ${String(expected)} ${expected === 1 ? "wake" : "wakes"} arrived whole`;
  if (room.red !== null) {
    return [finding("wake", "red", "Wake", `${head}${rest}`, room.red, data)];
  }
  if (cut === 0 && room.amber !== null) {
    return [
      finding("wake", "amber", "Wake", `${head}${rest}`, room.amber, data)
    ];
  }
  if (cut > 0) {
    const newest = wakes.find((r) => str(payloadOf(r), "outcome") === "truncated");
    return [
      finding("wake", "amber", "Wake", `${window} \u2014 ${String(cut)} of ${String(expected)} ${expected === 1 ? "wake" : "wakes"} reached the session cut short (newest ${rowDate(newest) ?? "?"}); ${String(whole)} arrived whole${rest}`, "A wake cut short loses its end, and the write-up and handoff pointers ride there. Nothing to do by hand; if it repeats, the wake is over what the host takes in one \u2014 worth reporting with this line.", data)
    ];
  }
  return [finding("wake", "green", "Wake", `${head}${rest}`, "", data)];
}
function wakeRoom(store, since) {
  let floor = false;
  const read = (name) => {
    const rows = store.eventLog({ name, sinceDay: since, order: "desc", limit: RESULTS_ROWS });
    if (rows.length >= RESULTS_ROWS)
      floor = true;
    return rows;
  };
  const overBudget = read(INJECTION_OVERBUDGET_EVENT).length;
  const overCap = read(ENVELOPE_OVERCAP_EVENT).length;
  const noticeDropped = read(NOTICE_DROPPED_EVENT).length;
  const gaveWay = {};
  for (const row of read(ENVELOPE_GAVE_WAY_EVENT)) {
    const part = str(payloadOf(row), "part") ?? "?";
    gaveWay[part] = (gaveWay[part] ?? 0) + 1;
  }
  const handoffNoRoom = read(HANDOFF_REFUSED_EVENT).filter((r) => str(payloadOf(r), "reason") === "no-room").length;
  const lastHereNoRoom = read(LAST_HERE_NOROOM_EVENT).length;
  const workNoRoom = read(WORK_OVERFLOW_EVENT).filter((r) => str(payloadOf(r), "cause") === "room").length;
  const briefings = read(SELF_BRIEFING_EVENT);
  const datedRows = briefings.filter((r) => datedUnlisted(payloadOf(r)) > 0);
  const datedUnlistedRenders = datedRows.length;
  const datedNewest = rowDate(datedRows[0]);
  const steppedDown = briefings.filter((r) => (num(payloadOf(r), "counted") ?? 0) + (num(payloadOf(r), "quiet") ?? 0) > 0).length;
  const untoldRows = briefings.filter((r) => (num(payloadOf(r), "untold") ?? 0) > 0);
  const untold = untoldRows.length;
  const untoldNewest = rowDate(untoldRows[0]);
  const parts = Object.entries(gaveWay).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).map(([part, n2]) => `${part} ${String(n2)}`);
  const times = (n2) => `${String(n2)} ${n2 === 1 ? "time" : "times"}`;
  const clauses = (overBudget > 0 ? `; a session start sent a little more than the reported ceiling (the lines above the wake) ${times(overBudget)}` : "") + (overCap > 0 ? `; a hook's output passed the host's cap and was shown only as a preview ${times(overCap)}` : "") + (noticeDropped > 0 ? `; a notice for you was left off to keep the wake under the cap ${times(noticeDropped)}` : "") + (parts.length > 0 ? `; waited for room: ${parts.join(", ")}` : "") + (handoffNoRoom + lastHereNoRoom > 0 ? `; no room for ${[
    handoffNoRoom > 0 ? `the handoff pointer ${times(handoffNoRoom)}` : "",
    lastHereNoRoom > 0 ? `the "Last here" line ${times(lastHereNoRoom)}` : ""
  ].filter((s) => s.length > 0).join(" and ")}` : "") + (workNoRoom > 0 ? `; "Work here" lines that did not fit, in ${String(workNoRoom)} ${workNoRoom === 1 ? "directory-day" : "directory-days"}` : "") + (datedUnlistedRenders > 0 ? `; a dated item under "Coming up:" was counted, not listed, for want of room in ${String(datedUnlistedRenders)} ${datedUnlistedRenders === 1 ? "render" : "renders"} of the wake${datedNewest === null ? "" : ` (newest ${datedNewest})`}` : "") + (untold > 0 ? `; something the wake chose went unsaid \u2014 in no line, not even a count \u2014 in ${String(untold)} ${untold === 1 ? "render" : "renders"}${untoldNewest === null ? "" : ` (newest ${untoldNewest})`}` : "");
  const remedies = [
    ...datedUnlistedRenders > 0 ? [
      'A dated item takes its room from "Work here", the Yesterday line\'s titles, "Last here" and the handoffs before it goes unlisted. A self page past its own room keeps what it borrowed from "Work here" ahead of an ordinary dated item, and steps down to its short version only for a plain reminder due that day. So an unlisted one means a page over its room or a full wake: bring the page under its room or give it a short version (`counterparts self-page`), or raise `injectionBudgetBytes`. The item is still a memory, and recall finds it.'
    ] : [],
    ...overCap > 0 ? ["Claude Code shows a hook's output past 10,000 characters only as a preview, so that output did not reach the session whole. Nothing to do by hand; if it repeats, worth reporting with this line."] : []
  ];
  const amber = remedies.length === 0 ? null : remedies.join(" ");
  const red = untold === 0 ? null : "Every lane the wake chose is meant to show whole, shortened, or as a count with its ids, so an id in no line is a bug in Counterparts, or a ceiling too small for the wake's own furniture. Worth reporting with this line; recall still finds the memories.";
  const any = clauses.length > 0;
  return { overBudget, overCap, noticeDropped, gaveWay, handoffNoRoom, lastHereNoRoom, workNoRoom, datedUnlisted: datedUnlistedRenders, steppedDown, untold, red, clauses, amber, any, floor };
}
function datedUnlisted(p) {
  const lanes = p["trimmedLanes"];
  if (typeof lanes === "object" && lanes !== null) {
    const n2 = lanes["horizon"];
    return typeof n2 === "number" ? n2 : 0;
  }
  const trimmed = p["trimmed"];
  if (!Array.isArray(trimmed))
    return 0;
  return trimmed.filter((e) => typeof e === "object" && e !== null && e["lane"] === "horizon").length;
}
var RESULTS_WINDOW_DAYS = 14;
var RESULTS_ROWS = 2000;
function resultFindings(store) {
  const since = Math.max(0, store.livedDay() - RESULTS_WINDOW_DAYS);
  let oversize;
  let spilled;
  const runs = new Map;
  let largest = 0;
  let floor = false;
  const open = new Set;
  try {
    oversize = store.eventLog({ name: MCP_OVERSIZE_EVENT, sinceDay: since, order: "desc", limit: RESULTS_ROWS });
    spilled = store.eventLog({ name: MCP_SPILLED_EVENT, sinceDay: since, order: "desc", limit: RESULTS_ROWS });
    const parts = store.eventLog({ name: MCP_PART_EVENT, sinceDay: since, order: "asc", limit: RESULTS_ROWS });
    floor = oversize.length >= RESULTS_ROWS || parts.length >= RESULTS_ROWS || spilled.length >= RESULTS_ROWS;
    for (const row of parts) {
      const p = payloadOf(row);
      const ref = str(p, "ref");
      const part = num(p, "part");
      const of = num(p, "of");
      if (ref === null || part === null || of === null)
        continue;
      largest = Math.max(largest, num(p, "chars") ?? 0);
      if (part === 1)
        runs.set(ref, { mechanism: str(p, "mechanism") ?? "dream", of, fetched: new Set([1]), date: rowDate(row) });
      else
        runs.get(ref)?.fetched.add(part);
    }
    for (const d of store.dreams({ limit: RESULTS_ROWS }))
      if (d.state === "begun")
        open.add(d.id);
    for (const r of store.reflections({ limit: RESULTS_ROWS }))
      if (r.state !== "reflected")
        open.add(r.id);
  } catch {
    return [];
  }
  if (oversize.length === 0 && runs.size === 0 && spilled.length === 0)
    return [];
  const ceiling = TOOL_RESULT_CEILING.CHARS;
  const inParts = [...runs.entries()].filter(([, r]) => r.of > 1);
  const unread = inParts.filter(([ref]) => !open.has(ref)).map(([ref, r]) => {
    const missing = [];
    for (let k = 2;k <= r.of; k += 1)
      if (!r.fetched.has(k))
        missing.push(k);
    return { ref, ...r, missing };
  }).filter((r) => r.missing.length > 0);
  const window = `last ${String(RESULTS_WINDOW_DAYS)} lived days`;
  const newest = oversize[0];
  const np = payloadOf(newest);
  const overSaid = newest === undefined ? "" : `${String(oversize.length)} ${oversize.length === 1 ? "result" : "results"} came to more than the ${String(ceiling)} characters one answer carries \u2014 the newest, ${str(np, "tool") ?? "a tool"}${str(np, "phase") === null ? "" : ` ${str(np, "phase")}`} on ${rowDate(newest) ?? "an unknown day"}, at ${String(num(np, "chars") ?? 0)}, ${np["cut"] === true ? `cut to ${String(num(np, "cutTo") ?? 0)} with a note saying so` : "shipped whole (nothing in it to cut)"}`;
  const unreadSaid = unread.length === 0 ? "" : unread.map((r) => `${r.mechanism === "reflection" ? "reflection" : "dream"} ${r.ref}${r.date === null ? "" : ` (${r.date})`} was handed in ${String(r.of)} parts and finished without part${r.missing.length === 1 ? "" : "s"} ${r.missing.join(", ")}`).join("; ");
  const newestSpill = spilled[0];
  const sp = payloadOf(newestSpill);
  const spillTool = (str(sp, "tool") ?? "a tool").replace(/^mcp__counterparts__/, "");
  const spillRuns = new Set(spilled.map((r) => str(payloadOf(r), "run") ?? "")).size;
  const spillSaid = newestSpill === undefined ? "" : `${String(spilled.length)} ${spilled.length === 1 ? "result" : "results"} of the nightly run${spillRuns > 1 ? ` (${String(spillRuns)} runs)` : ""} reached the model only as Claude Code's short preview \u2014 the newest, ${spillTool}${str(sp, "phase") === null ? "" : ` ${str(sp, "phase")}`} on ${rowDate(newestSpill) ?? "an unknown day"}${str(sp, "said") === null ? "" : `, at ${str(sp, "said")}`}`;
  let checked = "";
  let lastTranscript = null;
  try {
    const last = nightRunOf(store);
    lastTranscript = last?.transcript ?? null;
    if (last !== null && last.transcript !== undefined && !(last.transcript === "read" && (last.spills ?? 0) > 0)) {
      checked = last.transcript === "read" ? `; the ${last.date} run's output showed none of our results cut by Claude Code` : `; the ${last.date} run's output ${last.transcript === "absent" ? "was not kept" : "could not be read"}, so Claude Code's cut was not checked`;
    }
  } catch {}
  const spillShape = str(sp, "shape");
  const spillFix = spillShape === "turn-budget" ? "Nothing to do by hand: the run fetched several results in one turn, and together they passed Claude Code's budget for one turn, so it cut the largest to a preview. Worth reporting with this line." : spillShape === "tokens" || spillShape === "token-cut" ? `Nothing to do by hand: Claude Code's token limit on one tool result came out lower than the ${String(TOOL_RESULT_CEILING.HOST_TOKENS)} tokens the nightly run sets it to, so the night read through a keyhole. Worth reporting with this line.` : `Nothing to do by hand: Claude Code's limit on one tool result is lower than the ${String(ceiling)} characters Counterparts keeps them under, so the night read through a keyhole. Worth reporting with this line \u2014 the ceiling has to come down to meet it.`;
  const data = {
    ceiling,
    oversize: oversize.length,
    newestOversizeTool: str(np, "tool"),
    newestOversizeChars: num(np, "chars"),
    runsInParts: inParts.length,
    runsUnread: unread.length,
    largestPart: largest,
    spilled: spilled.length,
    newestSpillTool: str(sp, "tool"),
    lastTranscript,
    floor
  };
  if (spillSaid.length > 0 || overSaid.length > 0 || unreadSaid.length > 0) {
    return [
      finding("results", "amber", "Tool results", `${window} \u2014 ${[spillSaid, overSaid, unreadSaid].filter((x) => x.length > 0).join("; ")}${checked}${floor ? ". More rows than were read: the counts are a floor" : ""}`, spillSaid.length > 0 ? spillFix : overSaid.length > 0 ? "Nothing to do by hand: the model was told the answer was cut. It means a cap upstream lets a result grow past the ceiling \u2014 worth reporting with this line." : "Nothing to do by hand: the next night reads its own bundle. If it repeats, the run is skipping parts \u2014 worth reporting with this line.", data)
    ];
  }
  return [
    finding("results", "green", "Tool results", `${window} \u2014 every result under ${String(ceiling)} characters; ${inParts.length === 0 ? "no bundle came in parts" : `${String(inParts.length)} ${inParts.length === 1 ? "bundle" : "bundles"} came in parts, every part read`}; the largest part handed was ${String(largest)} characters${checked}${floor ? ". More rows than were read: the counts are a floor" : ""}`, "", data)
  ];
}
var ASSOCIATION_WINDOW_DAYS = 7;
function associationFindings(store) {
  const day = store.livedDay();
  const since = Math.max(0, day - ASSOCIATION_WINDOW_DAYS);
  let turns = 0;
  let deep = 0;
  let nodeLimit = 0;
  let landed = 0;
  let computed = 0;
  let dropped = 0;
  let allTurns = 0;
  let unread = false;
  let pointersShown = 0;
  let pointersExpanded = 0;
  let contiguityPairs = 0;
  let contiguityLanded = 0;
  let contiguityEvictedOther = 0;
  let contiguityScaled = 0;
  let contiguityExcluded = 0;
  let contiguityLost = 0;
  let contiguityFailed = 0;
  let edgesSwept = 0;
  let edgesRecent = 0;
  const census = { total: 0, conducting: 0, gist: 0, dream: 0, hebbian: 0 };
  try {
    const rows = store.eventLog({ name: "recall.decision", sinceDay: since, order: "desc", limit: ASSOCIATION_ROWS });
    unread = rows.length >= ASSOCIATION_ROWS;
    allTurns = rows.length;
    for (const row of rows) {
      const p = payloadOf(row);
      const d = num(p, "dropped");
      if (d !== null)
        dropped += d;
      const s = p["spread"];
      if (s === null || typeof s !== "object")
        continue;
      const sp = s;
      turns += 1;
      if (typeof sp["depth"] === "number" && sp["depth"] >= 2)
        deep += 1;
      if (sp["stop"] === "node-limit")
        nodeLimit += 1;
      if (typeof sp["landed"] === "number")
        landed += sp["landed"];
      if (typeof sp["computed"] === "number")
        computed += sp["computed"];
      if (typeof sp["pointersShown"] === "number")
        pointersShown += sp["pointersShown"];
    }
    for (const row of store.eventLog({ name: "recall.credit", sinceDay: since, order: "desc", limit: ASSOCIATION_ROWS })) {
      const n2 = num(payloadOf(row), "pointersExpanded");
      if (n2 !== null)
        pointersExpanded += n2;
    }
    for (const row of store.eventLog({ name: "associate.flush", sinceDay: since, order: "desc", limit: ASSOCIATION_ROWS })) {
      edgesSwept += num(payloadOf(row), "swept") ?? 0;
      const c = payloadOf(row)["contiguity"];
      if (c === null || typeof c !== "object")
        continue;
      const cr = c;
      contiguityPairs += num(cr, "buffered") ?? 0;
      contiguityLanded += num(cr, "landed") ?? 0;
      contiguityEvictedOther += num(cr, "evictedOther") ?? 0;
      contiguityScaled += num(cr, "renormalizedNodes") ?? 0;
      contiguityExcluded += num(cr, "excluded") ?? 0;
      contiguityLost += num(cr, "lostEarlier") ?? 0;
      if (cr["reason"] === "failed")
        contiguityFailed += 1;
    }
    const dreamed = new Set;
    const dreamPairs = new Set;
    for (const dream of store.dreams({ limit: 1e4 })) {
      for (const c of store.dreamChanges(dream.id)) {
        if (c.undone !== 0 || c.ref === null)
          continue;
        if (c.action === "gist")
          dreamed.add(c.ref);
        if (c.action === "link" && c.ref2 !== null)
          dreamPairs.add(pairKey(c.ref, c.ref2));
      }
    }
    const sinceAt = store.livedDayStartAt(since);
    if (sinceAt !== null)
      edgesRecent = store.edgeGrowth(sinceAt).recent;
    for (const e of store.allEdges()) {
      census.total += 1;
      if (!isDead({ src: e.src, dst: e.dst, weight: e.weight, lastDay: e.last_day }, day, TUNABLES3))
        census.conducting += 1;
      if (dreamed.has(e.src) || dreamed.has(e.dst))
        census.gist += 1;
      else if (dreamPairs.has(pairKey(e.src, e.dst)))
        census.dream += 1;
      else
        census.hebbian += 1;
    }
  } catch {
    return [];
  }
  const pct = (n2) => turns === 0 ? "0%" : `${String(Math.round(100 * n2 / turns))}%`;
  const spreadSaid = turns === 0 ? `last ${String(ASSOCIATION_WINDOW_DAYS)} lived days \u2014 no spreading measured yet` : `last ${String(ASSOCIATION_WINDOW_DAYS)} lived days \u2014 spread got past its seeds (depth 2) on ${pct(deep)} of ${String(turns)} turns it ran; stopped at the node limit on ${pct(nodeLimit)}; ${String(landed)} of ${String(computed)} contributions landed on a candidate the cut kept; ${String(pointersShown)} quiet ${pointersShown === 1 ? "pointer" : "pointers"} shown (memories only links reached), ${String(pointersExpanded)} later expanded`;
  return [
    finding("association", "green", "Association", `${spreadSaid}. Edges: ${String(census.total)} rows, ${String(census.conducting)} conducting \u2014 ${String(census.hebbian)} learned from use or contiguity, ${String(census.dream)} dream links, ${String(census.gist)} gist ties (derived: a row touching a dream's gist is a gist tie, a pair a dream linked is a dream link, the rest were learned from use or from memories made next to each other); this window ${String(edgesRecent)} new, ${String(edgesSwept)} swept (an unused edge fades over ${String(TUNABLES3.S_EDGE)} lived days; a memory holds at most ${String(TUNABLES3.MAX_EDGES_PER_NODE)})` + `. Temporal contiguity buffered ${String(contiguityPairs)} ${contiguityPairs === 1 ? "pair" : "pairs"} of neighbouring memories at the boundaries, ${String(contiguityLanded)} landed as links; it pushed out ${String(contiguityEvictedOther)} other ${contiguityEvictedOther === 1 ? "link" : "links"} and scaled back ${String(contiguityScaled)} ${contiguityScaled === 1 ? "memory's" : "memories'"} links at full memories; ${String(contiguityExcluded)} ${contiguityExcluded === 1 ? "memory" : "memories"} the nightly run wrote left out` + (contiguityFailed > 0 ? `; the pass failed at ${String(contiguityFailed)} ${contiguityFailed === 1 ? "boundary" : "boundaries"}` : "") + (contiguityLost > 0 ? `; ${String(contiguityLost)} planned ${contiguityLost === 1 ? "pair was" : "pairs were"} lost before a flush recorded them` : "") + (dropped > 0 ? `. The candidate cut left out ${String(dropped)} scored memories, summed over all ${String(allTurns)} recall turns in the window` : "") + (unread ? ". More turns than were read: the counts are a floor" : ""), "", {
      turns,
      deep,
      nodeLimit,
      landed,
      computed,
      dropped,
      allTurns,
      pointersShown,
      pointersExpanded,
      contiguityPairs,
      contiguityLanded,
      contiguityEvictedOther,
      contiguityScaled,
      contiguityExcluded,
      contiguityLost,
      contiguityFailed,
      edges: census.total,
      conducting: census.conducting,
      hebbian: census.hebbian,
      dreamLinks: census.dream,
      gistTies: census.gist,
      edgesRecent,
      edgesSwept,
      floor: unread
    })
  ];
}
var ASSOCIATION_ROWS = 5000;
var RESTORE_STEPS = "To restore: stop every session, copy a snapshot directory to the store's path, " + "then counterparts verify --dir <store> --rebuild (with the embed key exported, or " + "the vectors are dropped and refilled over the following days). Everything comes back " + "with the copy \u2014 the memories, their versions and the journal are all in the database; " + "the search index and the vectors are rebuilt. A copy holding operational.sqlite or " + "prose/ is from BEFORE the floor changed and this build cannot open it: it is kept and " + "counted, never rotated, and the build tagged floor/v5-last reads it.";
var SNAPSHOT_STALE_DAYS = 2;
function snapshotFindings(input, store) {
  const livedDay = store.livedDay();
  const resolved = resolveSnapshotsDir(input.dir, input.config.snapshots?.dir);
  const keep = keepOf(input.config.snapshots?.keep);
  const ignored = input.config.snapshots?.ignored ?? [];
  const misread = ignored.length === 0 ? "" : ` \u2014 ${ignored.join("; ")}`;
  const data = {
    keep,
    where: resolved.reason,
    ignored: ignored.length === 0 ? null : ignored.join("; ")
  };
  if (resolved.dir === null) {
    return [
      finding("snapshot", "amber", "Snapshots", `no daily snapshot is being taken: this store is not inside a base directory, so there is no default place to keep copies${misread}`, 'Add "snapshots": { "dir": "<an absolute path outside the store>" } to the configuration.', data)
    ];
  }
  const disk = readSnapshotsDir(resolved.dir);
  const onDisk = disk.names.length;
  const newest = disk.names[onDisk - 1] ?? null;
  const oldest = disk.names[0] ?? null;
  const future = futureNamesIn(disk.names, Date.parse(`${input.today}T00:00:00Z`)).length;
  const strange = disk.unrecognised.length === 0 ? "" : `; ${String(disk.unrecognised.length)} director${disk.unrecognised.length === 1 ? "y is" : "ies are"} named like snapshots but do not look like copies of a store, so they are not counted and will never be rotated: ${disk.unrecognised.slice(0, 3).join(", ")}${disk.unrecognised.length > 3 ? ` and ${String(disk.unrecognised.length - 3)} more` : ""}`;
  const older = disk.preRows.length === 0 ? "" : `; ${String(disk.preRows.length)} older-format cop${disk.preRows.length === 1 ? "y" : "ies"} this build cannot open \u2014 kept, never rotated, read by the build tagged floor/v5-last: ${disk.preRows.slice(0, 3).join(", ")}${disk.preRows.length > 3 ? ` and ${String(disk.preRows.length - 3)} more` : ""}`;
  const lastUpgrade = disk.preMigration[disk.preMigration.length - 1] ?? null;
  const upgrade = lastUpgrade === null ? "" : `; before the last schema upgrade: ${lastUpgrade}`;
  const held = {
    ...data,
    onDisk,
    newest,
    oldest,
    readable: disk.readable,
    future,
    unrecognised: disk.unrecognised.length,
    preRows: disk.preRows.length,
    preMigration: lastUpgrade
  };
  const read = newestRows(store, SNAPSHOT_TAKEN_EVENT, 1, livedDay);
  const row = read.unknown ? undefined : read.rows[0];
  const rowDated = rowDate(row);
  if (onDisk === 0 && (rowDated !== null || read.unknown)) {
    return [
      finding("snapshot", "amber", "Snapshots", `${disk.readable ? "the snapshots directory is empty" : "the snapshots directory is missing or unreadable"} \u2014 but a snapshot.taken row says one was made${rowDated === null ? "" : ` on ${rowDated}`}. There is nothing to restore from.${strange}${upgrade}`, RESTORE_STEPS, { ...held, rows: 1 })
    ];
  }
  if (onDisk === 0) {
    const age = boundaryAge(store, input.today);
    const lived = age === "earlier";
    const failed = newestRows(store, SNAPSHOT_FAILED_EVENT, 1, livedDay);
    const failedRow = failed.rows[0];
    const why = failedRow === undefined ? "" : ` \u2014 newest ${SNAPSHOT_FAILED_EVENT} ${rowDate(failedRow) ?? "?"} (${str(payloadOf(failedRow), "step") ?? "?"}: ${str(payloadOf(failedRow), "reason") ?? "?"})`;
    return [
      lived ? finding("snapshot", "amber", "Snapshots", `no snapshot has ever been taken here${why}${strange}${upgrade}${misread}`, "The worker takes one after the sleep cycle; the next boundary should leave a snapshot.taken row.", { ...held, rows: 0 }) : finding("snapshot", "green", "Snapshots", `no snapshot yet \u2014 ${age === "today" ? "the first night run starts today and takes one when it finishes" : "and no boundary has been reached here yet"}${strange}${upgrade}${misread}`, "", { ...held, rows: 0 })
    ];
  }
  const newestDate = (newest ?? "").slice(0, 10);
  const detail = `last ${newestDate}, ${onDisk} kept` + (keep === DEFAULT_KEEP ? "" : ` (keeping ${keep})`) + (future === 0 ? "" : `; ${future} dated in the future, holding a slot each`) + (rowDated !== null && rowDated > newestDate ? `; the newest snapshot.taken row says ${rowDated}, which is not on disk` : "") + strange + older + upgrade + misread;
  const stale = newestDate === "" || newestDate <= daysBefore(input.today, SNAPSHOT_STALE_DAYS);
  const disagrees = rowDated !== null && rowDated > newestDate;
  return [
    stale || disagrees || future > 0 || disk.unrecognised.length > 0 || ignored.length > 0 ? finding("snapshot", "amber", "Snapshots", stale ? `${detail} \u2014 ${SNAPSHOT_STALE_DAYS} days ago or more` : detail, stale ? "The copy is taken by the worker after a boundary; read the Spawn line below." : RESTORE_STEPS, held) : finding("snapshot", "green", "Snapshots", detail, "", held)
  ];
}
function doctorFindings(input) {
  readingZone = resolveZone(input.config.timeZone);
  const now = input.now ?? (() => Date.now());
  const deadline = input.budgetMs === undefined ? null : now() + input.budgetMs;
  const unread = input.configReason === "not-read";
  const history = unread ? { embedded: false } : keyHistory(input.store);
  const embedderSource = unread ? "explicit" : resolveEmbedder(input.config).source;
  if (!unread)
    input = { ...input, config: withEmbedderDefault(input.config) };
  const out = [
    ...configFindings(input),
    ...unread ? [] : embedderFindings(input, history, embedderSource),
    ...input.checkout === undefined ? [] : checkoutFindings(input.checkout),
    ...input.open === undefined ? [] : openFindings(input.open, input.open.code === "SCHEMA_AHEAD" ? { aheadFix: aheadFix(input) } : {}),
    ...rollbackFindings(input.dir),
    ...modesFindings(input.dir, process.platform, input.configPath),
    ...input.configReason === "not-read" ? [] : nightHeldFindings(input.configPath),
    ...input.host === undefined ? [] : hostFindings(input.host),
    ...input.host === undefined ? [] : runtimeFindings(input.host),
    ...input.host === undefined ? [] : denyFindings(input.host),
    ...input.desktop === undefined ? [] : desktopFindings(input.desktop, input.store, input.dir)
  ];
  const store = input.store;
  if (store === null)
    return worstFirst(out);
  const owedAllowed = !unread && input.budgetMs === undefined;
  let owedCache = null;
  const owedReading = () => {
    if (!owedAllowed)
      return null;
    owedCache ??= { value: readOwed(store, input.configReason === "not-read" ? undefined : owedFolders(input.configPath)) };
    return owedCache.value;
  };
  const groups = [
    ["spawn", () => spawnFindings(input, store)],
    ["clock", () => clockFindings(input, store)],
    ["rows", () => rowFindings(input, store)],
    ["authorship", () => authorshipFindings(input, store, owedReading)],
    ["journal", () => journalFindings(store)],
    ["word-index", () => wordIndexFindings(store)],
    ["cache-layout", () => cacheLayoutFindings(store)],
    ["vectors", () => vectorFindings(input, store)],
    ...unread ? [] : [["snapshot", () => snapshotFindings(input, store)]],
    ["self-page", () => selfPageFindings(store)],
    ["self-page-trace", () => selfPageTraceFindings(store)],
    ...input.budgetMs !== undefined ? [] : [["core-support", () => coreSupportFindings(store)]],
    ["page-writer", () => pageWriterFindings(store, input.config)],
    ...unread || input.budgetMs !== undefined ? [] : [["crash-write-up", () => crashWriteUpFindings(input, store, owedReading)]],
    ["journal-copy", () => journalCopyFindings(store)],
    ["transcript-held", () => heldFindings(store)],
    ["chapter-summaries", () => chapterSummaryFindings(store)],
    ...input.budgetMs !== undefined ? [] : [["open-items", () => openItemsFindings(store)]],
    ...input.budgetMs !== undefined ? [] : [["log", () => logFindings(input)]],
    ["deletions-overdue", () => overdueDeletionFindings(store)],
    ["copies-left", () => copiesLeftFindings(store)],
    ["retention", () => retentionFindings(input, store)],
    ["upgrade-v8", () => upgradeV8Findings(store)],
    ["dreaming", () => dreamingFindings(input, store)],
    ["night-run", () => nightRunFindings(input, store)],
    ...input.budgetMs !== undefined ? [] : [["updates", () => updateFindings(input, store)]],
    ...unread || input.budgetMs !== undefined ? [] : [["transcripts", () => transcriptsFindings(input, store)]],
    ["upgrade-v9", () => upgradeV9Findings(store)],
    ["reflection", () => reflectionFindings(input, store)],
    ["upgrade-v10", () => upgradeV10Findings(store)],
    ["upgrade-v11", () => upgradeV11Findings(store)],
    ["upgrade-v14", () => upgradeV14Findings(store)],
    ["confidential-retired", () => confidentialRetiredFindings(store)],
    ["write-fields", () => writeFieldFindings(store)],
    ["claims-era", () => claimsEraFindings(store)],
    ["build-log", () => buildLogFindings(store)],
    ["recognition-lane", () => recognitionLaneFindings(store)],
    ["contradictions", () => contradictionFindings(store)],
    ["lookups", () => lookupFindings(store)],
    ["results", () => resultFindings(store)],
    ["wake", () => wakeArrivalFindings(store)],
    ["claim", () => claimFindings(store, input.host?.plugin ?? null)],
    ["association", () => associationFindings(store)],
    ...input.budgetMs !== undefined ? [] : [["recall-steps", () => recallStepFindings(store)]],
    ["feedback-loop", () => feedbackLoopFindings(store)],
    ...input.budgetMs !== undefined ? [] : [["growth", () => growthFindings(store)]],
    ["fired", () => firedFindings(input, store)]
  ];
  const skipped = [];
  for (const [name, read] of groups) {
    if (deadline !== null && now() > deadline) {
      skipped.push(name);
      continue;
    }
    out.push(...read());
  }
  if (skipped.length > 0) {
    out.push(finding("budget", "amber", "Budget", `the session-start reading stopped after ${String(input.budgetMs)} ms and did not read: ${skipped.join(", ")}`, "Run: counterparts doctor \u2014 the console reads without a budget.", { skipped: skipped.join(","), budgetMs: input.budgetMs ?? 0 }));
  }
  return worstFirst(out);
}
var UPDATES_TITLE = "Updates";
var UPDATES_ABOUT = "Once a day Counterparts asks registry.npmjs.org for the newest version number; it sends nothing about you or your memory.";
function updateFindings(input, store) {
  try {
    if (TRANSPILED) {
      return [
        finding("updates", "green", UPDATES_TITLE, "This copy makes no update check and sends nothing anywhere; 30 days after its release, the wake says once that a newer one may be out.", "", { switch: "none", transpiled: true })
      ];
    }
    const state = readUpdateState(input.configPath);
    const here = updateSwitch({ config: input.config, asked: askedOff(store), env: {} });
    const recorded = state?.switch === "env" || state?.switch === "nonessential" ? state.switch : "none";
    const sw = here !== "none" ? here : recorded;
    const path = tilde(input.configPath);
    if (sw !== "none") {
      const why = {
        config: [
          `The update check is off ("updateCheck": false in ${path}): nothing is asked of npm, and no session mentions updates.`,
          `To turn it back on, remove "updateCheck": false from ${path}.`
        ],
        asked: [
          "The update check is off: you asked your Claude to stop. Nothing is asked of npm, and no session mentions updates.",
          "To turn it back on, tell your Claude to check for updates again."
        ],
        env: [
          `The update check is off (${UPDATE_CHECK_ENV}=off where Counterparts runs): nothing is asked of npm, and no session mentions updates.`,
          `To turn it back on, unset ${UPDATE_CHECK_ENV}.`
        ],
        nonessential: [
          `The update check is off (Claude Code's ${NONESSENTIAL_TRAFFIC_ENV} is set). 30 days after this copy's release, the wake says once that a newer one may be out.`,
          `To turn it back on, unset ${NONESSENTIAL_TRAFFIC_ENV}.`
        ]
      };
      const [detail, fix] = why[sw];
      return [off("updates", UPDATES_TITLE, detail, fix, { switch: sw })];
    }
    if (state?.autoUpdate === true) {
      return [finding("updates", "green", UPDATES_TITLE, "Claude Code keeps this plugin updated (auto-update is on). No check needed.", "", { switch: "none", autoUpdate: true })];
    }
    const route = input.install ?? "either";
    const installed = installedForRoute(route, installedVersion(), () => (input.pluginRecorded ?? (() => recordedForThisCopy({ home: homedir2(), env: process.env, cwd: process.cwd() })))());
    const latest = state?.latest ?? null;
    if (route !== "plugin") {
      const serving = input.builds !== undefined ? input.builds.serving : installedVersion();
      const onDisk = input.builds !== undefined ? input.builds.onDisk : manifestVersionOnDisk();
      if (serving !== null && onDisk !== null && serving !== onDisk) {
        const newer = latest !== null && versionBelow(onDisk, latest) ? ` ${latest} is out.` : "";
        return [
          finding("updates", "amber", UPDATES_TITLE, `This is Counterparts ${serving}, still running since before ${onDisk} was installed; ${onDisk} is the installed one.${newer}`, `To use ${onDisk}, restart what is running this (the dashboard: stop it, then run \`counterparts dashboard\` again).`, { switch: "none", latest, installed: onDisk, serving, checked: state?.checkedDate ?? null })
        ];
      }
    }
    const npmBuild = route === "plugin" ? input.npmBuild ?? null : null;
    if (npmBuild !== null && installed !== null && npmBuild !== installed) {
      const newer = latest !== null && versionBelow(npmBuild, latest) ? ` ${latest} is out.` : "";
      return [
        finding("updates", "amber", UPDATES_TITLE, `This reading is the Claude Code plugin's own copy, Counterparts ${installed}; your npm install, Counterparts ${npmBuild}, is the live one, and the plugin stands down beside it.${newer}`, "The npm install's own `counterparts dashboard` and `counterparts doctor` (or /counterparts:dashboard and /counterparts:doctor, which hand off to it) show the live build. " + `To bring the plugin's copy level: ${updateSteps({ route: "plugin", market: pluginMarket({ home: homedir2(), env: process.env }) })}.`, { switch: "none", latest, installed, npmBuild, checked: state?.checkedDate ?? null })
      ];
    }
    const known = knownLatestFor(route, state, input.today);
    if (known !== null && installed !== null && versionBelow(installed, known.latest)) {
      const steps = updateSteps({ route, market: route === "npm" ? null : pluginMarket({ home: homedir2(), env: process.env }) });
      return [
        finding("updates", "amber", UPDATES_TITLE, `${known.latest} is out (this is ${installed}).`, `To update: ${steps}.`, {
          switch: "none",
          latest: known.latest,
          installed,
          checked: state?.checkedDate ?? null
        })
      ];
    }
    if (state !== null && (state.failures ?? 0) >= 3) {
      return [
        finding("updates", "amber", UPDATES_TITLE, `No successful update check since ${state.failingSince ?? "?"} (${state.failCode ?? "unreachable"}). Nothing else is affected.`, "Counterparts can't reach registry.npmjs.org from here (a proxy or firewall?); nothing needs doing unless you want update notices.", { switch: "none", failCode: state.failCode ?? null, failingSince: state.failingSince ?? null, failures: state.failures ?? 0 })
      ];
    }
    if (state?.checkedDate === undefined) {
      return [finding("updates", "green", UPDATES_TITLE, `Not checked yet. ${UPDATES_ABOUT}`, "", { switch: "none" })];
    }
    return [
      finding("updates", "green", UPDATES_TITLE, `Checked ${state.checkedDate}: ${latest === null ? "nothing newer" : `${latest} is the newest`}. ${UPDATES_ABOUT}`, "", {
        switch: "none",
        latest,
        checked: state.checkedDate
      })
    ];
  } catch {
    return [];
  }
}

// src/adapters/stance-env.ts
var OBSERVER_ENV = "COUNTERPARTS_OBSERVER";
function readEnvSwitch(env, name) {
  const raw = (env[name] ?? "").trim();
  if (raw.length === 0)
    return { state: "absent" };
  const word = raw.toLowerCase();
  if (EXPLICIT_DIR_ARMING_VALUES.includes(word))
    return { state: "on" };
  if (EXPLICIT_DIR_DISARMING_VALUES.includes(word))
    return { state: "off" };
  return { state: "malformed", value: raw };
}
function observerFromEnv(env, flag = false, name = OBSERVER_ENV) {
  const reading = readEnvSwitch(env, name);
  if (flag)
    return { on: true, malformed: reading.state === "malformed" ? reading.value : null };
  switch (reading.state) {
    case "on":
      return { on: true, malformed: null };
    case "malformed":
      return { on: true, malformed: reading.value };
    default:
      return { on: false, malformed: null };
  }
}
function unreadableStanceLine(name, value, resolvedTo) {
  return `[counterparts] ${name} is set to '${value}', which is not a value this reads \u2014 ` + `${resolvedTo}. It takes ${EXPLICIT_DIR_ARMING_VALUES.join(", ")} for yes and ` + `${EXPLICIT_DIR_DISARMING_VALUES.join(", ")} for no (case and surrounding whitespace ignored).`;
}

export { attributePeers, classifyBlock, startedByHost, entryAuthor, STOP_ASK_OPENER, NOTICE_OPENER, readTranscript, KNOWN_HELD_TYPES, parseTranscript, queuedPromptOf, NO_ARRIVAL, readWakeArrival, parseToolSpills, childUsage, deliveryClaimKey, firesOnce, claimDelivery, finishClaim, readCheckout, checkoutIsGraded, CONFIG_REFUSED, CONFIG_UNREADABLE, classifyStandDown, newerStoreSay, aheadWriter, readMark, writeMark, decideSay, readCounterpartOpen, owedFolders, readOwed, worstFirst, gradeWord, tally, summaryLine, reportLines, reportJson, anyRed, noticeMessage, SESSION_NOTICE_BUDGET_MS, storeFirstDay, CONTRADICTION_WINDOW_DAYS, doctorFindings, OBSERVER_ENV, observerFromEnv, unreadableStanceLine };
