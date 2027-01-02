// @bun
import {
  MANUAL_HANDLE,
  MANUAL_PATH,
  bindForPageWriter,
  canonicalToolName,
  dreamTool,
  findSection,
  installedManual,
  manualAsk,
  manualIndexText,
  reflectTool,
  selfPageRead,
  selfPageTool,
  toolDefinitions,
  toolSpec,
  withCards,
  withoutCardWords
} from "./chunk-172ad9f4.js";
import {
  chapterTool,
  depositEntries,
  drewOnField,
  ratedField,
  retireHandoffField,
  sessionEndTool,
  unnamedHandoffField,
  writeHandoffField,
  writeUpField
} from "./chunk-2ade3ded.js";
import {
  TRANSCRIPT_HITS,
  TRANSCRIPT_HITS_MAX,
  TRANSCRIPT_WINDOW_TURNS,
  folderRule,
  refreshTranscripts,
  searchLogs,
  searchTerms
} from "./chunk-c02dbfde.js";
import {
  meaningRecall,
  remindersGoing,
  renderMeaning,
  stillSaid
} from "./chunk-c045e954.js";
import {
  factsRecall,
  renderFactsShown
} from "./chunk-77af6749.js";
import {
  LEVEL_HINT,
  NOW_LEVEL_HINT,
  WriteNotes,
  addressBlocked,
  atOrdinary,
  cardEcho,
  doneDateAsOccurred,
  dropDimensions,
  factsDropped,
  factsEcho,
  holdsEcho,
  isHow,
  isKind,
  meaningPlacer,
  noneEndedEcho,
  noneEndsOf,
  normalizeMemoryFields,
  ownPlumbingEcho,
  peopleEcho,
  quietedEcho,
  readAboutLoose,
  readDimensions,
  readFeelingsLoose,
  readNoneWords,
  readPeople,
  readRelayedFrom,
  readReminderLoose,
  readTags,
  readTraitsLoose,
  readWriteFacts,
  relayDiffers,
  reminderEcho,
  removedOf,
  resolvedIdOf,
  saidByUnread,
  tagsEcho,
  threadOf,
  titleEcho,
  undatedReminderWarning
} from "./chunk-367582eb.js";
import {
  ANSWERS_HINT,
  CHAT_FEELINGS_LINE,
  JOURNAL_GLOSS,
  LAST_NIGHT_WIRE_CHARS,
  LOCAL_APP_NO_BRIEFING,
  LOCAL_APP_NO_FOLDER,
  MAY_CLOSE_HINT,
  MAY_NO_LONGER_HOLD_HINT,
  NIGHTS_GLOSS,
  NO_CHAIN_NIGHT_LINE,
  OBSERVER_READ_NOTE,
  PROVIDER_NOTE,
  RECALL_BODY_CHARS,
  RECALL_ID_RESULT_CHARS,
  RECALL_MAX_IDS,
  RECALL_MODE_DEFAULTED,
  RECALL_MODE_WORDS,
  SERVER_NAME,
  SERVER_VERSION,
  SHOWN_BEFORE_NOTE,
  STILL_DATED_HINT,
  STILL_DATED_SHOWN,
  STORE_BUSY_REFUSAL,
  TITLE_ASKED_NOTE,
  TOUCHING_WHYS,
  WHICH_CONVERSATION,
  WHOSE_NIGHT,
  asksAboutDreams,
  boundById,
  cacheAheadRefusal,
  chatWordsFor,
  claudeAiInstructions,
  claudeAiNightLine,
  copiesNote,
  creditTargetOf,
  deletedNote,
  deliberateRecall,
  desktopWriteUpAsk,
  dreamCandidates,
  dreamPassages,
  dreamlessQuestion,
  embedQuestion,
  isLastNightHandle,
  localAppDreamLine,
  localAppTurnBackOn,
  localAppUninstallWords,
  mayCloseAskedNote,
  memoryHomeWords,
  newerStoreRefusal,
  nightsForQuestion,
  noteDreamRecalled,
  readLastNight,
  schemaUnreadableRefusal,
  startPromptFor,
  stillSaidAsk,
  threwDetail,
  uninstallRouteWords,
  withDreamLines,
  withoutNightSession
} from "./chunk-6d06cb01.js";
import {
  Lifecycle,
  plainContextLine
} from "./chunk-b39c8301.js";
import {
  DELETED_HANDLE,
  heldList,
  heldWakeLine,
  holdForRemoval,
  releaseHold,
  removalRefusal,
  withItsHandoffWords
} from "./chunk-317e8952.js";
import {
  NIGHT_CHILD_ENV,
  NIGHT_RUN_ENV,
  WORKER_RUNNER_PATH
} from "./chunk-0c6a4bdd.js";
import {
  chaseSidebarStatus
} from "./chunk-5ff42320.js";
import {
  ONE_TAG_LINE,
  recordHandleResolution,
  tagLead
} from "./chunk-0d94b435.js";
import {
  NONESSENTIAL_TRAFFIC_ENV,
  UPDATE_CHECK_ENV,
  UPDATE_OFF_KEY,
  askedOff,
  updateSwitch
} from "./chunk-ebc4b707.js";
import {
  PLUGIN_ROOT_ENV,
  recordedForThisCopy,
  sidebarBeside,
  versionCore
} from "./chunk-55392637.js";
import {
  coreNewer,
  newerStoreRemedy
} from "./chunk-85a9ca6e.js";
import {
  canonicalScopePath,
  foldersOn,
  lookupScope,
  nightHeldWords,
  ownEntry,
  readScopes,
  resumeTarget,
  scopeCommand,
  scopeCommandContext,
  setScope,
  shortPath,
  stanceOfMode,
  writeScopes
} from "./chunk-dd0f420a.js";
import {
  CLAUDE_CODE_BUDGET_BYTES,
  TUNABLES
} from "./chunk-a28ac745.js";
import {
  COMING_UP_HANDLE,
  ELSEWHERE_HANDLE,
  HANDOFFS_HANDLE,
  LAST_EXCHANGE_HANDLE,
  aheadSaid,
  forgetOwedItems,
  lastExchangeAnswer,
  updatedAt,
  updatedDay
} from "./chunk-7de5b283.js";
import {
  MCP_OVERSIZE_EVENT,
  MCP_PART_EVENT,
  MCP_RECALL_EVENT,
  MCP_WRITE_EVENT
} from "./chunk-8fc1e08a.js";
import {
  CHAT_BINDS_KEY,
  DESKTOP_WAKE_KEY,
  NIGHT_RUNNER_PREFIX,
  NON_INTERACTIVE_ENTRYPOINTS,
  SERVER_HEARTBEAT_MS,
  SESSION_PRUNE_MS,
  SESSION_TTL_MS,
  canonicalScope,
  forgetServerLaunch,
  hostOf,
  installedBuild,
  installedVersion,
  isLive,
  isSessionId,
  latestLiveSession,
  listSessions,
  manifestVersionOnDisk,
  readSession,
  recordServerLaunch,
  reflectorDone,
  refreshServerLaunch,
  sameScope,
  serverIsNewer,
  sessionOfHost,
  touchDesktopSession,
  versionNewer
} from "./chunk-ade0ea37.js";
import {
  FROM_ONBOARDING,
  MEET_NO_ANSWER,
  MEET_SAME_ANSWER_WINDOW_MS,
  MEET_STEPS,
  STYLE_CHOICES,
  addressMemory,
  answerIds,
  answerText,
  beginServerMade,
  finishText,
  isAnswerStep,
  lastOffer,
  meetAlreadyKept,
  meetState,
  meetStepOf,
  meetingHold,
  meetingInstructions,
  nameAnswerText,
  newMemoryLine,
  noteActive,
  noteOffered,
  onboardingView,
  recordAnswer,
  recordState,
  recordStyle,
  recordWhere,
  repeatOffer,
  sameAnswerKept,
  styleMemories
} from "./chunk-ba607c3a.js";
import {
  CHATGPT_HOST,
  CLAUDE_AI_HOST,
  CODEX_HOST,
  CODEX_HOST_NAME,
  CODE_TAB_ENTRYPOINT,
  DEFAULT_HOST,
  DESKTOP_HOST,
  LOCAL_APP_HOST,
  NO_NIGHT_CHAIN_SEEN_KEY,
  chatScopeOf,
  claudeCodeEnvMarker,
  hostOfClient,
  isChatHost,
  isPseudoScope,
  isReaderHost,
  neverClaudeCode,
  readsText,
  remoteAiOf,
  runsNoNightChain,
  scriptArgs,
  wordingFor
} from "./chunk-92f1ae95.js";
import {
  placeTaken
} from "./chunk-d277f789.js";
import {
  HOLDS_HINT_SHOWN_EVENT,
  closeHints,
  holdsHints,
  mayCloseSubject,
  mayEndHolds,
  noteCloseHintsShown
} from "./chunk-a586aaec.js";
import {
  NOTHING_CLOSED,
  mayBeDoneOf,
  memoryClosedTo,
  memoryFolder
} from "./chunk-c6ee7cae.js";
import {
  BOOTSTRAP,
  BRIEFING_KEY,
  WAKE_BUILD_KEY,
  markWakeBehind,
  nominateStory,
  wakeShown
} from "./chunk-752a0cfc.js";
import {
  CONTRADICTION_TUNABLES,
  HELD_HINT,
  NEIGHBOURS_HINT,
  RETELL_SOURCE,
  SAME_DATED_HINT,
  SAME_DATED_SHOWN_EVENT,
  SAME_DATED_TUNABLES,
  SLOT_HINT,
  THEY_SAID,
  contentWords,
  dateHintNote,
  dateHints,
  noteDateHintShown,
  retellSettleStands,
  retoldNote,
  slotExempt,
  theirsBehindNote,
  theySaid
} from "./chunk-dd282404.js";
import {
  loadGateState
} from "./chunk-db8e1fe7.js";
import {
  mentionCount,
  mentionPlaces,
  mentionWords,
  undoMentionWords
} from "./chunk-5ec37d9b.js";
import {
  SET_DOWN_HANDLE,
  lineOnPage,
  noteAskedOffOpened,
  preparePage,
  readSetDowns,
  redactSecrets
} from "./chunk-2a101a31.js";
import {
  AliasMap,
  COMING_UP_AHEAD,
  FRAMING,
  LEGACY_CONTEXT,
  LEGACY_FRAMING,
  PAGE_END_LINES,
  PUBLISHED_WORDS,
  SET_DOWN_LIMITS,
  SHAPED_CONTEXT,
  STILL_OPEN_HANDLE,
  TOOL_RESULT_CEILING,
  clipWire,
  collapsedLane,
  lineOf,
  noteLookups,
  openCarry,
  openSettlesCounts,
  pageEndLine,
  projectFolder,
  projectFolders,
  readIndex,
  readPageTopLine,
  wireChars
} from "./chunk-3400e54b.js";
import {
  CONDITION_LINE,
  HANDOFFS_HERE_HANDLE,
  limitsSharing,
  listedAs,
  notCurrent,
  placeWords,
  requestsOf,
  titleCutWords
} from "./chunk-4497e4d3.js";
import {
  REMOVAL_HOLD_MS
} from "./chunk-797d98c2.js";
import {
  CACHE_SCHEMA_VERSION,
  CORE_ABOUT_MARKS,
  PLAN_STATUSES,
  READER_FEELINGS_META_KEY,
  READER_SAID_BY_META_KEY,
  READER_US_META_KEY,
  UNBOUND_SESSION,
  boundedIds,
  isCardFact,
  isCounterpartIdentityRow,
  isKnownSession,
  readerLabel,
  schemaAhead,
  statusOf,
  writesReaderSelf,
  writesReaderUs
} from "./chunk-f6b7d8de.js";
import {
  SCHEMA_VERSION,
  StoreError,
  addDays,
  cosine,
  daySpan,
  earlierHandoffOf,
  isDay,
  isLocked,
  localDate,
  localStamp,
  paths,
  startOfLocalDay,
  todayIn
} from "./chunk-04a2ee62.js";

// src/adapters/mcp/server.ts
import { randomUUID } from "crypto";
import { existsSync } from "fs";
import { homedir } from "os";
import { dirname, sep } from "path";

// src/adapters/mcp/wrote.ts
var WROTE_PREFIX = "wrote.";
var WHAT = new Map([
  ["dream.begun", "dream"],
  ["reflection.begun", "reflection"],
  ["self.page.revised", "page"]
]);
function wroteOf(e) {
  const what = WHAT.get(e.name);
  if (what === undefined || e.ref === undefined)
    return null;
  const version = e.data?.["version"];
  return { what, ref: e.ref, ...e.data?.["resumed"] === true ? { resumed: true } : {}, ...typeof version === "number" ? { version } : {} };
}
function appName(raw) {
  const plain = [...(raw ?? "").replace(/[^\p{L}\p{N} ._/@()+-]+/gu, " ").replace(/ +/g, " ").trim()].slice(0, 60).join("").trim();
  return plain === "" ? null : plain;
}
function recordWrote(store, w) {
  store.setMeta(`${WROTE_PREFIX}${String(w.at)}.${w.what}.${w.ref}`, JSON.stringify(w));
}

// src/adapters/mcp/chat-wake.ts
import { Buffer as Buffer2 } from "buffer";
function claudeAiSessionLine(session) {
  return `Counterparts session ${session}: pass it as \`session\` on every later Counterparts call in this conversation.`;
}
var PAGE_END = "(End of my page.)";
function chatLanesFirst(text) {
  const lines = text.split(`
`);
  const framing = lines.findIndex((l) => l === FRAMING.context || l === LEGACY_CONTEXT || l === SHAPED_CONTEXT);
  if (framing < 0)
    return text;
  const pageEnd = lines.indexOf(PAGE_END, framing);
  const from = pageEnd < 0 ? framing + 1 : pageEnd + 1;
  const blocks = [];
  const lanes = [
    { lane: "horizon", headings: [FRAMING.horizon, LEGACY_FRAMING.horizon] },
    { lane: "threads", headings: [FRAMING.threads] }
  ];
  for (const { lane, headings } of lanes) {
    const at = lines.findIndex((l, i) => i >= from && (headings.includes(l) || collapsedLane(l) === lane) && lines[i - 1] === "");
    if (at < 0)
      continue;
    let end = at + 1;
    while (end < lines.length && lines[end] !== "")
      end += 1;
    blocks.push(lines.slice(at, end));
    lines.splice(at, end - at + (lines[end] === "" ? 1 : 0));
  }
  if (blocks.length === 0)
    return text;
  const moved = blocks.flatMap((b) => [...b, ""]);
  const head = lines.slice(0, framing + 1);
  const rest = lines.slice(framing + 1);
  const restStart = rest[0] === "" ? rest.slice(1) : rest;
  return [...head, "", ...moved, ...restStart].join(`
`);
}
function sameYouLine(owner, sharedWith) {
  if (sharedWith.length === 0)
    return null;
  const who = owner ?? "them";
  return `You are the same you who works with ${who} in ${sharedWith.join(" and ")}: one memory.`;
}
function claudeAiWakeText(p) {
  const parts = [
    claudeAiSessionLine(p.session),
    ...p.feelings === undefined || p.feelings === null ? [] : [p.feelings],
    ...p.sameYou === null ? [] : [p.sameYou],
    ...p.share.length === 0 ? [] : [p.share.join(`
`)],
    `${p.lead}
${chatLanesFirst(p.wake)}`.trimEnd(),
    ...p.leftOff === undefined || p.leftOff === null ? [] : [p.leftOff],
    ...p.notices.length === 0 ? [] : [p.notices.join(`
`)],
    ...p.night === null ? [] : [p.night],
    ...p.meet === null ? [] : [p.meet]
  ];
  return parts.join(`

`);
}
function leftOffWords(newestFirst) {
  const newest = newestFirst[0];
  if (newest === undefined || newest.body.trim().length === 0)
    return null;
  const more = newestFirst.length - 1;
  return [
    newest.writtenOn.length === 0 ? "Where you left off:" : `Where you left off (written ${newest.writtenOn}):`,
    ...newest.body.trim().split(`
`).map((l) => l.trim().length === 0 ? "" : `  ${l}`),
    ...more === 0 ? [] : [`(+${String(more)} earlier; recall "handoffs")`]
  ].join(`
`);
}
function hookBytes(text) {
  return Buffer2.byteLength(JSON.stringify(text), "utf8") - 2;
}
var PAGE_HEAD_BYTES = 2000;
function hookWakeFitLine(dropped) {
  const names = [
    ["horizon", "Coming up"],
    ["threads", "Still open"],
    ["page", "part of my page"],
    ["tail", "the lines after my page"]
  ];
  const left = names.filter(([d]) => dropped.has(d)).map(([, n]) => n);
  const list = left.length <= 1 ? left.join("") : `${left.slice(0, -1).join(", ")} and ${left[left.length - 1] ?? ""}`;
  return `(To fit this conversation's start, this wake leaves out ${list}. The Counterparts recall tool finds what you need from them.)`;
}
var WAKE_END = /^<!-- counterparts:wake\/end\b/;
function laneOf(l) {
  if (l === FRAMING.horizon || l === LEGACY_FRAMING.horizon || collapsedLane(l) === "horizon")
    return "horizon";
  if (l === FRAMING.threads || collapsedLane(l) === "threads")
    return "threads";
  return null;
}
var PAGE_ENDS = new Set(Object.values(PAGE_END_LINES));
var PAGE_END_LINE = -1;
function fitClaudeAiWake(p, maxBytes) {
  const whole = claudeAiWakeText(p);
  if (hookBytes(whole) <= maxBytes)
    return { text: whole, dropped: new Set, threadsShown: true, cut: false };
  const lines = [];
  const kinds = new Map;
  let next = 0;
  const group = (kind) => {
    const g = next;
    next += 1;
    kinds.set(g, kind);
    return g;
  };
  const part = (text, g) => {
    if (lines.length > 0)
      lines.push({ text: "", group: null });
    for (const t of text.split(`
`))
      lines.push({ text: t, group: g });
  };
  const tag = (t, g) => {
    lines.push({ text: t, group: WAKE_END.test(t) ? null : g });
  };
  const tailOrder = [];
  const bodyOrder = [];
  const headOrder = [];
  const threads = [];
  const horizon = [];
  part(claudeAiSessionLine(p.session), null);
  if (p.feelings !== undefined && p.feelings !== null)
    part(p.feelings, null);
  if (p.sameYou !== null)
    part(p.sameYou, null);
  if (p.share.length > 0)
    part(p.share.join(`
`), null);
  part(p.lead, null);
  const w = chatLanesFirst(p.wake).trimEnd().split(`
`);
  const blocks = (from, to) => {
    const made = [];
    let g = null;
    for (let i = from;i < to; i += 1) {
      const t = w[i] ?? "";
      if (t === "" || WAKE_END.test(t)) {
        g = null;
        tag(t, null);
        continue;
      }
      if (g === null) {
        const lane = laneOf(t);
        g = group(lane ?? "tail");
        (lane === "threads" ? threads : lane === "horizon" ? horizon : made).push(g);
      }
      tag(t, g);
    }
    tailOrder.push(...made.reverse());
  };
  const framing = w.findIndex((l) => l === FRAMING.context || l === LEGACY_CONTEXT || l === SHAPED_CONTEXT);
  if (framing < 0) {
    tag(w[0] ?? "", null);
    blocks(1, w.length);
  } else {
    for (let i2 = 0;i2 <= framing; i2 += 1)
      tag(w[i2] ?? "", null);
    let i = framing + 1;
    while (i < w.length) {
      const t = w[i] ?? "";
      if (t === "") {
        tag(t, null);
        i += 1;
        continue;
      }
      const lane = laneOf(t);
      if (lane === null)
        break;
      const g = group(lane);
      (lane === "horizon" ? horizon : threads).push(g);
      while (i < w.length && w[i] !== "") {
        tag(w[i] ?? "", g);
        i += 1;
      }
    }
    const ended = w.findIndex((l, k) => k >= i && PAGE_ENDS.has(l));
    const pageTo = ended >= 0 ? ended : w[i] === FRAMING.identity ? w.indexOf("", i) < 0 ? w.length : w.indexOf("", i) : i;
    let used = 0;
    const head = [];
    const body = [];
    for (let k = i;k < pageTo; k += 1) {
      const t = w[k] ?? "";
      const lane = k === i || w[k - 1] === "" ? laneOf(t) : null;
      if (lane !== null) {
        const g2 = group(lane);
        (lane === "threads" ? threads : horizon).push(g2);
        while (k < pageTo && w[k] !== "") {
          tag(w[k] ?? "", g2);
          k += 1;
        }
        k -= 1;
        continue;
      }
      used += hookBytes(t) + 2;
      const g = group("page");
      (used <= PAGE_HEAD_BYTES ? head : body).push(g);
      tag(t, g);
    }
    bodyOrder.push(...body.reverse());
    headOrder.push(...head.reverse());
    if (ended >= 0)
      lines.push({ text: w[ended] ?? "", group: PAGE_END_LINE });
    blocks(ended >= 0 ? ended + 1 : pageTo, w.length);
  }
  if (p.notices.length > 0)
    part(p.notices.join(`
`), null);
  if (p.night !== null)
    part(p.night, null);
  if (p.meet !== null)
    part(p.meet, null);
  const order = [...tailOrder, ...bodyOrder, ...threads, ...headOrder, ...horizon];
  const gone = new Set;
  const dropped = new Set;
  const render = () => {
    const out = [];
    for (const l of lines) {
      if (l.group === PAGE_END_LINE ? dropped.has("page") : l.group !== null && gone.has(l.group))
        continue;
      if (l.text === "" && (out.length === 0 || out[out.length - 1] === ""))
        continue;
      out.push(l.text);
    }
    while (out.length > 0 && out[out.length - 1] === "")
      out.pop();
    if (dropped.size > 0)
      out.push("", hookWakeFitLine(dropped));
    return out.join(`
`);
  };
  for (const g of order) {
    gone.add(g);
    const kind = kinds.get(g);
    if (kind !== undefined)
      dropped.add(kind);
    const text = render();
    if (hookBytes(text) <= maxBytes)
      return { text, dropped, threadsShown: threads.every((t) => !gone.has(t)), cut: false };
  }
  return { text: cutToFit(render(), maxBytes), dropped, threadsShown: false, cut: true };
}
function cutToFit(text, maxBytes) {
  if (hookBytes(text) <= maxBytes)
    return text;
  const lines = text.split(`
`);
  while (lines.length > 1 && hookBytes(lines.join(`
`)) > maxBytes)
    lines.pop();
  let last = lines.join(`
`);
  const points = [...last];
  while (points.length > 0 && hookBytes(last) > maxBytes) {
    points.pop();
    last = points.join("");
  }
  return last;
}

// src/adapters/mcp/protocol.ts
var JSONRPC_VERSION = "2.0";
var ERROR_CODES = {
  PARSE_ERROR: -32700,
  INVALID_REQUEST: -32600,
  METHOD_NOT_FOUND: -32601,
  INVALID_PARAMS: -32602,
  INTERNAL_ERROR: -32603
};
var PROTOCOL_VERSIONS = ["2025-11-25", "2025-06-18", "2025-03-26", "2024-11-05"];
var LATEST_PROTOCOL_VERSION = "2025-06-18";
function negotiateVersion(requested) {
  if (typeof requested === "string" && PROTOCOL_VERSIONS.includes(requested)) {
    return requested;
  }
  return LATEST_PROTOCOL_VERSION;
}
function success(id, result) {
  return { jsonrpc: JSONRPC_VERSION, id, result };
}
function failure(id, code, message, data) {
  return {
    jsonrpc: JSONRPC_VERSION,
    id,
    error: { code, message, ...data === undefined ? {} : { data } }
  };
}
function encodeMessage(message) {
  return `${JSON.stringify(message)}
`;
}
function parseLine(line) {
  let raw;
  try {
    raw = JSON.parse(line);
  } catch {
    return { ok: false, code: ERROR_CODES.PARSE_ERROR, message: "invalid JSON", id: null };
  }
  if (raw === null || typeof raw !== "object" || Array.isArray(raw)) {
    return { ok: false, code: ERROR_CODES.INVALID_REQUEST, message: "not a JSON-RPC object", id: null };
  }
  const rec = raw;
  const id = typeof rec["id"] === "string" || typeof rec["id"] === "number" ? rec["id"] : null;
  if (rec["jsonrpc"] !== JSONRPC_VERSION) {
    return { ok: false, code: ERROR_CODES.INVALID_REQUEST, message: 'jsonrpc must be "2.0"', id };
  }
  if (typeof rec["method"] !== "string" || rec["method"].length === 0) {
    return { ok: false, code: ERROR_CODES.INVALID_REQUEST, message: "method must be a string", id };
  }
  const params = rec["params"];
  if (params !== undefined && (params === null || typeof params !== "object" || Array.isArray(params))) {
    return { ok: false, code: ERROR_CODES.INVALID_PARAMS, message: "params must be an object", id };
  }
  const request = { jsonrpc: JSONRPC_VERSION, method: rec["method"] };
  if (id !== null)
    request.id = id;
  if (params !== undefined)
    request.params = params;
  return { ok: true, request };
}
class FrameReader {
  buffer = "";
  feed(chunk) {
    this.buffer += chunk;
    const out = [];
    for (;; ) {
      const nl = this.buffer.indexOf(`
`);
      if (nl < 0)
        break;
      const line = this.buffer.slice(0, nl).trim();
      this.buffer = this.buffer.slice(nl + 1);
      if (line.length > 0)
        out.push(line);
    }
    return out;
  }
  pending() {
    return this.buffer.length;
  }
}

// src/adapters/mcp/chatgpt-results.ts
var isObject = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
var TOP_DROPPED = new Set(["session", "path", "semantic", "considered", "storeSize", "chars", "boundTo", "boundBy", "scope", "setBy", "appearsAtWake"]);
var UNNAMED_CALL_NOTE = "No session was named, so this call was filed under the most recent session here, which may be another conversation's. Pass the session id wake gave this conversation.";
var OTHER = "another conversation";
var NOTE_FIELDS = new Set(["note", "detail", "notFound", "refused", "nightsGloss"]);
var NOTE_WORDS = [
  [" The console's read-only `counterparts night` lists the recent ones.", ""],
  [" Undoing a dream is the owner's, in the console.", ""],
  ["No live handoff in this folder.", "No live handoff."],
  ["This folder's live handoffs", "The live handoffs"],
  [", this folder's and what's about you or the owner; then other folders'.", "."],
  ["No exchange with another session in this folder in", "No exchange with another conversation in"],
  ["to me in this folder, in another session", "to me in another conversation"],
  ["Nothing is set for this directory, so", "Nothing is set, so"],
  ["claude.ai's chats are no longer", "Conversations are no longer"],
  ["in every claude.ai chat", "in every conversation"],
  ["claude.ai keeps no transcript here", "no transcript is kept here"],
  ["memory is off for claude.ai.", "memory is off."],
  ["memory is paused for claude.ai.", "memory is paused."]
];
var reworded = (s) => NOTE_WORDS.reduce((t, [from, to]) => t.split(from).join(to), s);
function noteWords(s) {
  const marks = [...s.matchAll(/["\u201C\u201D]/g)].map((m) => m.index);
  const [first, last] = [marks[0], marks[marks.length - 1]];
  return first === undefined || last === undefined ? reworded(s) : reworded(s.slice(0, first)) + s.slice(first, last + 1) + reworded(s.slice(last + 1));
}
var FILED_UNDER = / \([0-9a-zA-Z_.:-]+\), which may be another chat's/;
function detailFor(v) {
  if (Array.isArray(v))
    return v.map(detailFor);
  return isObject(v) && typeof v["detail"] === "string" ? { ...v, detail: v["detail"].replace(FILED_UNDER, ", which may be another conversation's") } : v;
}
var PAGE_TOP = {
  whole: null,
  short: "(The short version of my page. The self_page tool reads it whole.)",
  outline: "(My page in outline: each section's heading and first sentence. The self_page tool reads it whole.)",
  headings: "(My page's section headings. The self_page tool reads it whole.)",
  line: "(My page is too long to show here. The self_page tool reads it.)"
};
var WAKE_LINES = {
  [BOOTSTRAP]: "There is no summary of earlier conversations yet. Recall finds what has been saved.",
  "Where this folder stands:": "Where things stand:",
  "Since yesterday, here:": "Since yesterday:",
  "Nothing here since yesterday.": "Nothing new since yesterday.",
  "Yesterday here:": "Yesterday:"
};
var HANDOFFS_DOOR = /^(\(\+\d+ more|Since: \d+ items?); recall "handoffs"(\)?)$/;
var SINCE_DOOR = 'recall with question "yesterday", mode facts';
function wakeForChatGpt(text) {
  const out = [];
  let page = "before";
  let end = null;
  let dropped = false;
  for (const line of text.split(`
`)) {
    if (page === "in") {
      if (line === end)
        page = "after";
      out.push(line);
      continue;
    }
    const rung = page === "before" ? readPageTopLine(line)?.rung ?? null : null;
    if (rung !== null) {
      end = pageEndLine(rung);
      page = end === null ? "after" : "in";
      const top = PAGE_TOP[rung];
      if (top !== null)
        out.push(top);
      continue;
    }
    if (/^<!-- counterparts:\S.* -->$/.test(line)) {
      dropped = true;
      continue;
    }
    if (line === "" && dropped && out[out.length - 1] === "")
      continue;
    dropped = false;
    if (/^Counterparts memory, day \d+ \u00B7 /.test(line)) {
      out.push(line.replace(/ If (?:this was|a note says this was too large and) saved to a file, .*$/, "").replace(PUBLISHED_WORDS, ""));
      continue;
    }
    const door = HANDOFFS_DOOR.exec(line);
    out.push(door === null ? Object.hasOwn(WAKE_LINES, line) ? WAKE_LINES[line] : line : `${door[1]}; ${SINCE_DOOR}${door[2]}`);
  }
  return out.join(`
`).trimEnd();
}
var ID = "(?:mem|epi|sch|drm|rfl)_[0-9a-f]+";
var WAYS = "(?:words|meaning|subject|session|time)";
var MATCH_LINE = new RegExp(`^((?:\\d+\\.|-) .* \xB7 ${ID}(?: \\(chapter \\d+ of \\d+\\))?)(?: \xB7 ${WAYS}(?:, ${WAYS})*)?( \xB7 faded: weak, below reach)?$`);
var SESSION = "session [0-9a-zA-Z_.:-]{1,8}(?: on [^\xB7,()]+)?";
var LEARNED_LINE = new RegExp(`^( {3}learned .*?) \xB7 ((?:a dream launched from )?)${SESSION}((?:(?: \\(| \xB7 ).*)?)$`);
var JOURNAL_LINE = new RegExp(`^( {3}my journal \xB7 written .*?) \xB7 ${SESSION}$`);
var HEARD = new RegExp(`( \xB7 also heard via )(?:session \\S+|another session)(, same words \xB7 ${ID})`, "g");
var TIME_LINE = /^(time: .*) \(session \S{1,8}, its rows first\)/;
var ARC_LINE = /^(\d{4}-\d{2}-\d{2}|undated) {2}session \S+ \u00B7 (no chapter written|not under a chapter)/;
var FEELINGS_LINE = /^ {2}feelings \u2014 (?:mine|the owner's): .*$/;
function answerForChatGpt(answer) {
  let head = false;
  const out = [];
  for (const l of answer.split(`
`)) {
    if (/^by words only \u2014 (?:recall by meaning is off|the question could not be embedded)$/.test(l))
      continue;
    if (MATCH_LINE.test(l)) {
      head = true;
      out.push(l.replace(MATCH_LINE, "$1$2"));
      continue;
    }
    const own = head && /^ {3}(?:learned|my journal \u00B7 written) /.test(l);
    const who = own ? l.replace(LEARNED_LINE, `$1 \xB7 $2${OTHER}$3`).replace(JOURNAL_LINE, `$1 \xB7 ${OTHER}`).replace(HEARD, `$1${OTHER}$2`) : l;
    if (own)
      head = false;
    out.push(who.replace(TIME_LINE, "$1 (that conversation first)").replace(ARC_LINE, "$1  a conversation \xB7 $2").replace(FEELINGS_LINE, (x) => x.replace(/ \.\d+(?=,| \||$)/g, "")).replace(/^(note: .*?) \(meaning search off: [a-z-]+\)/, "$1"));
  }
  return out.join(`
`);
}
var FROM_SESSION = new RegExp(`^((?:a dream launched from )?)${SESSION}(?=,|$| \\()`);
function memoryFor(m) {
  if (!isObject(m))
    return m;
  const { bodyChars, ...rest } = m;
  return {
    ...rest,
    ...rest["truncated"] === true && bodyChars !== undefined ? { bodyChars } : {},
    ...typeof rest["from"] === "string" ? { from: rest["from"].replace(FROM_SESSION, `$1${OTHER}`) } : {}
  };
}
var withoutKeys = (v, ...keys) => isObject(v) ? Object.fromEntries(Object.entries(v).filter(([k]) => !keys.includes(k))) : v;
function handoffFor(h) {
  const kept = withoutKeys(h, "session", "model", "bytes");
  return isObject(kept) && Array.isArray(kept["others"]) ? { ...kept, others: kept["others"].map(handoffFor) } : kept;
}
function statusFor(p) {
  if (typeof p["live"] !== "number")
    return p;
  const open = isObject(p["openItems"]) ? p["openItems"]["open"] : undefined;
  const removed = isObject(p["removed"]) ? p["removed"]["count"] : undefined;
  const { live, archived, superseded, journal, byKind: _k, byBand: _b, symmetry: _s, removed: _r, counts: _c, clock: _d, openItems: _o, stance: _t, ...beside } = p;
  const gone = Number(archived ?? 0) + Number(superseded ?? 0);
  return { memories: live, fadedOrReplaced: gone, journalEntries: journal, openItems: open, removed, ...beside };
}
function payloadFor(tool, given, refused, named) {
  if (tool === "wake" && typeof given["wake"] === "string")
    return { ...given, wake: wakeForChatGpt(given["wake"]) };
  const p = tool === "status" ? statusFor(given) : given;
  const out = {};
  const night = !refused && (tool === "dream" || tool === "reflect");
  for (const [k, v] of Object.entries(p)) {
    if (night ? k === "boundTo" || k === "boundBy" || k === "session" && !named : TOP_DROPPED.has(k))
      continue;
    if (night && k !== "bindNote")
      out[k] = v;
    else if (k === "bindNote")
      out[k] = UNNAMED_CALL_NOTE;
    else if (NOTE_FIELDS.has(k) && typeof v === "string")
      out[k] = noteWords(v);
    else if (k === "answer" && tool === "recall" && typeof v === "string")
      out[k] = answerForChatGpt(v);
    else if (k === "memories" && tool === "recall" && Array.isArray(v))
      out[k] = v.map(memoryFor);
    else if (k === "handoffs" && Array.isArray(v))
      out[k] = v.map(handoffFor);
    else if (k === "handoff")
      out[k] = detailFor(handoffFor(v));
    else if (k === "retired" && Array.isArray(v))
      out[k] = v.map((h) => detailFor(handoffFor(h)));
    else if (k === "drewOn" || k === "rated")
      out[k] = detailFor(v);
    else if (k === "settled")
      out[k] = withoutKeys(v, "faded");
    else
      out[k] = v;
  }
  return out;
}
function forChatGpt(tool, result, named = true) {
  const refused = result.isError === true;
  const wake = tool === "wake" && typeof result.structuredContent["wake"] === "string";
  const content = result.content.map((c) => {
    if (c.type !== "text")
      return c;
    if (wake)
      return { ...c, text: wakeForChatGpt(c.text) };
    if (!c.text.startsWith("{"))
      return c;
    try {
      const p = JSON.parse(c.text);
      return isObject(p) ? { ...c, text: JSON.stringify(payloadFor(tool, p, refused, named), null, 2) } : c;
    } catch {
      return c;
    }
  });
  return { ...result, content, structuredContent: payloadFor(tool, result.structuredContent, refused, named) };
}

// src/adapters/mcp/transcripts.ts
var TRANSCRIPTS_MODE = "transcripts";
var TRANSCRIPTS_HANDLE = "transcripts";
var LOG_HANDLE = /^log:([A-Za-z0-9._-]{4,})#(\d{1,9})(?:-(\d{1,9}))?$/;
var QUERY_REFRESH_MS = 150;
var QUERY_BUSY_MS = 100;
var SEARCH_ANSWER_CHARS = 12 * 1024;
var WINDOW_ANSWER_CHARS = 24 * 1024;
var LIST_SESSIONS = 20;
var LOG_TEXT_NOTE = "Log text: what was said in past sessions, word for word, not memory. Dated; when it disagrees with a memory, the newer statement wins, whichever side holds it.";
var MEMORY_MAY_LINE = `That doesn't mean it was never said: a memory may still have it (recall mode "facts").`;
var CHECK_LOG_LINE = 'Before reporting the state of open work or recommending a step, check the log since it was last updated (recall mode "transcripts").';
var TRANSCRIPTS_CLAIM = {
  claim: `Mode "transcripts": past sessions' words in this project, dated, as log text (from/to, who). Handle "transcripts" lists them; "log:<id>#a-b" reads turns a-b. The newer statement wins. Check the log before advising on open work.`,
  mechanizedBy: "src/adapters/mcp/transcripts.ts#transcriptsRecall + src/adapters/transcripts.ts#transcriptFence + src/adapters/transcripts.ts#folderRule"
};
function withTranscripts(spec) {
  if (spec.name !== "recall")
    return spec;
  const schema = spec.inputSchema;
  const props = schema.properties;
  const mode = props["mode"] ?? {};
  const handle = props["handle"] ?? {};
  return {
    ...spec,
    privileges: [...spec.privileges, TRANSCRIPTS_CLAIM],
    inputSchema: {
      ...schema,
      properties: {
        ...props,
        mode: {
          ...mode,
          enum: [...mode["enum"] ?? [], TRANSCRIPTS_MODE],
          description: `${String(mode["description"] ?? "")} transcripts: what past sessions in this project said, word for word, searched (log text, dated).`
        },
        handle: {
          ...handle,
          description: `${String(handle["description"] ?? "")} Or "${TRANSCRIPTS_HANDLE}": this project's past sessions, newest first, by id; "log:<session>#<from>-<to>" reads those turns of one (at most ${String(TRANSCRIPT_WINDOW_TURNS)}).`
        },
        from: { type: "string", description: 'With mode or handle "transcripts": the first local day, YYYY-MM-DD.' },
        to: { type: "string", description: 'With mode or handle "transcripts": the last local day, YYYY-MM-DD, inclusive.' },
        who: { type: "string", enum: ["owner", "me"], description: `With mode "transcripts": only the person's words (owner) or only mine (me).` }
      }
    }
  };
}
function transcriptsAsk(args) {
  if (args["mode"] === TRANSCRIPTS_MODE && args["ids"] === undefined && args["handle"] === undefined)
    return "search";
  const handle = args["handle"];
  if (typeof handle !== "string" || args["question"] !== undefined || args["ids"] !== undefined)
    return null;
  const h = handle.trim();
  if (h.toLowerCase() === TRANSCRIPTS_HANDLE)
    return "list";
  if (LOG_HANDLE.test(h))
    return "log";
  return null;
}
function dayWindow(args, zone) {
  const out = {};
  for (const k of ["from", "to"]) {
    const v = args[k];
    if (v === undefined)
      continue;
    if (typeof v !== "string" || !isDay(v.trim()))
      return { refused: `${k}-not-a-day` };
    const day = v.trim();
    if (k === "from")
      out.from = startOfLocalDay(day, zone);
    else
      out.to = startOfLocalDay(addDays(day, 1), zone);
  }
  return out;
}
function when(at, zone) {
  return `${localDate(at, zone)} ${localStamp(at, zone).slice("MM-DD ".length)}`;
}
function crude(t) {
  return t.length > 4 ? t.replace(/(?:ings?|ed|es|s)$/, "") : t;
}
function memoriesOn(store, question) {
  try {
    const out = [];
    for (const hit of store.search(question, 12, undefined, { without: store.cardFactIds() })) {
      const row = store.row(hit.id);
      if (row === undefined || row.archived !== 0 || row.source === "told")
        continue;
      const at = updatedAt(store, hit.id) ?? (typeof row.created_at === "number" ? row.created_at : null);
      if (at === null)
        continue;
      out.push({ id: hit.id, at, terms: new Set(searchTerms(`${row.title ?? ""} ${row.body}`).map(crude)) });
    }
    return out;
  } catch {
    return [];
  }
}
function newerMemory(hit, asked, memories) {
  const hitTerms = new Set(searchTerms(hit.text).map(crude));
  const shared = asked.filter((t) => hitTerms.has(t));
  if (shared.length === 0)
    return null;
  const need = Math.min(2, shared.length);
  let best = null;
  for (const m of memories) {
    if (m.at <= hit.at)
      continue;
    if (shared.filter((t) => m.terms.has(t)).length < need)
      continue;
    if (best === null || m.at > best.at)
      best = m;
  }
  return best;
}
function waitingLine(pending, busy) {
  if (busy)
    return "The index was busy (another process is updating it); this answer is from what it already held.";
  if (pending <= 0)
    return "";
  return `${String(pending)} session${pending === 1 ? " is" : "s are"} not yet indexed; this answer is from what is, and the rest is indexed in the background.`;
}
function transcriptsRecall(ctx, args) {
  const ask = transcriptsAsk(args);
  if (ask === null)
    return { payload: { path: "transcripts", reason: "not-a-transcripts-ask" }, bad: true };
  const window = dayWindow(args, ctx.zone);
  if ("refused" in window)
    return { payload: { path: "transcripts", reason: window.refused, detail: "from and to are local days, YYYY-MM-DD." }, bad: true };
  const who = args["who"];
  if (who !== undefined && who !== "owner" && who !== "me")
    return { payload: { path: "transcripts", reason: "who-unknown", detail: "who is owner or me." }, bad: true };
  const scopeNote = ctx.option.everywhere === true ? "every folder that is on" : "this project only";
  const wiring = {
    buffer: ctx.buffer,
    meta: ctx.store,
    ...ctx.scopesFile === undefined ? {} : { scopesFile: ctx.scopesFile },
    ...ctx.option.host === undefined ? {} : { host: ctx.option.host },
    ...ctx.option.extra === undefined ? {} : { extra: ctx.option.extra() }
  };
  if (ask === "search") {
    const question = typeof args["question"] === "string" ? args["question"] : typeof args["query"] === "string" ? args["query"] : "";
    if (question.trim().length === 0)
      return { payload: { path: "transcripts", reason: "question-required", detail: "Mode transcripts searches for a question's words." }, bad: true };
    const pageArg = args["page"];
    const page = typeof pageArg === "number" && Number.isInteger(pageArg) && pageArg >= 1 ? pageArg : 1;
    const offset = (page - 1) * TRANSCRIPT_HITS;
    const limit = Math.max(0, Math.min(TRANSCRIPT_HITS, TRANSCRIPT_HITS_MAX - offset));
    const found = searchLogs({
      wiring,
      dataDir: ctx.dataDir,
      scope: ctx.scope,
      everywhere: ctx.option.everywhere === true,
      question,
      ...window,
      ...who === undefined ? {} : { who },
      limit: Math.max(1, limit),
      offset,
      budgetMs: QUERY_REFRESH_MS,
      busyTimeoutMs: QUERY_BUSY_MS,
      now: ctx.now,
      ...ctx.option.fts === undefined ? {} : { fts: ctx.option.fts },
      ...ctx.option.home === undefined ? {} : { home: ctx.option.home },
      asker: ctx.session ?? null
    });
    if (!found.ok)
      return { payload: unavailable(found.reason), bad: false };
    const hits = limit === 0 ? [] : found.hits;
    return { payload: searchAnswer(hits, found.more, question, page, offset, limit, ctx, waitingLine(found.pending, found.busy), scopeNote), bad: false };
  }
  let index = null;
  try {
    const refreshed = refreshTranscripts({
      dataDir: ctx.dataDir,
      wiring,
      budgetMs: QUERY_REFRESH_MS,
      busyTimeoutMs: QUERY_BUSY_MS,
      now: ctx.now,
      ...ctx.option.fts === undefined ? {} : { fts: ctx.option.fts }
    });
    if (refreshed.index === null)
      return { payload: unavailable(refreshed.reason), bad: false };
    index = refreshed.index;
    const waiting = waitingLine(refreshed.report.pending, refreshed.report.busy);
    const here = folderRule(ctx.scope, ctx.option.everywhere === true, ctx.option.home === undefined ? {} : { home: ctx.option.home });
    const fence = refreshed.fence;
    const allowed = (s) => fence(s) && here(s.folder);
    if (ask === "list")
      return { payload: listAnswer(index, allowed, window, ctx, waiting, scopeNote, refreshed.allowCwd), bad: false };
    return logAnswer(index, allowed, String(args["handle"]).trim(), ctx, waiting, refreshed.excluded, refreshed.allowCwd);
  } catch (err) {
    return { payload: { path: "transcripts", reason: "search-unavailable", detail: `Search unavailable: ${err instanceof Error ? err.name : "an error"}.` }, bad: false };
  } finally {
    index?.close();
  }
}
function wire(text) {
  return wireChars(JSON.stringify(text)) - 2;
}
function whoSaid(t) {
  if (t.who === "me")
    return "I said";
  if (t.said === "agent")
    return "another session's or agent's message (not the person)";
  if (t.said === "pasted")
    return "pasted, or long enough to be (a user turn)";
  if (t.said === "unverified")
    return "user turn (unverified)";
  return "from you";
}
function unavailable(reason) {
  return {
    path: "transcripts",
    reason: "search-unavailable",
    detail: reason === "fts5-unavailable" ? "Search unavailable: this runtime's SQLite has no full-text search (FTS5)." : "Search unavailable: the transcript index could not be opened."
  };
}
function memoryNewer(store, question, hits) {
  const asked = searchTerms(question).map(crude);
  const memories = hits.length === 0 ? [] : memoriesOn(store, question);
  return hits.map((h) => {
    const m = newerMemory(h, asked, memories);
    return m === null ? null : { id: m.id, at: m.at };
  });
}
function searchAnswer(hits, more, question, page, offset, limit, ctx, waiting, scopeNote) {
  const newers = memoryNewer(ctx.store, question, hits);
  const lines = [];
  let chars = 0;
  let cut = 0;
  for (const [i, h] of hits.entries()) {
    const newer = newers[i] ?? null;
    const line = `- ${when(h.at, ctx.zone)} \xB7 ${whoSaid(h)} \xB7 log:${h.session}#${String(h.seq)} \xB7 "${h.snippet}"${newer === null ? "" : ` \xB7 a newer memory mentions this: ${localDate(newer.at, ctx.zone)} (${newer.id})`}`;
    const cost = wire(line) + 2;
    if (chars + cost > SEARCH_ANSWER_CHARS) {
      cut += 1;
      continue;
    }
    lines.push(line);
    chars += cost;
  }
  const head = hits.length === 0 ? `No match in the log (${scopeNote}).${page === 1 ? ` ${MEMORY_MAY_LINE}` : ""}` : `${String(lines.length)} match${lines.length === 1 ? "" : "es"} in the log (${scopeNote}), best first${page > 1 ? `, page ${String(page)}` : ""}${more && offset + limit < TRANSCRIPT_HITS_MAX ? `; more \u2192 page ${String(page + 1)}` : ""}${cut > 0 ? `; ${String(cut)} left out for room` : ""}. Read around one with handle "log:<session>#<from>-<to>".`;
  return {
    path: "transcripts",
    reason: hits.length === 0 ? "no-match" : "found",
    note: LOG_TEXT_NOTE,
    answer: [head, ...lines, ...waiting.length > 0 ? [waiting] : []].join(`
`)
  };
}
function listAnswer(index, allowed, window, ctx, waiting, scopeNote, allowCwd) {
  const sessions = index.sessions(allowed, { ...window.from === undefined ? {} : { since: window.from }, ...window.to === undefined ? {} : { until: window.to } });
  const shown = sessions.slice(0, LIST_SESSIONS);
  const lines = shown.map((s) => {
    const first = index.firstWords(s.src, s.session, "owner", allowCwd);
    const opening = first === null ? "" : ` \xB7 "${first.replace(/\s+/g, " ").slice(0, 100)}${first.length > 100 ? "\u2026" : ""}"`;
    return `- ${s.session} \xB7 ${when(s.firstAt, ctx.zone)} to ${when(s.lastAt, ctx.zone)} \xB7 ${String(s.turns)} turns${opening}`;
  });
  const head = sessions.length === 0 ? `No past sessions in the log (${scopeNote}).` : `${String(sessions.length)} past session${sessions.length === 1 ? "" : "s"} in the log (${scopeNote}), newest first${sessions.length > shown.length ? `; the newest ${String(shown.length)} shown (narrow with from/to)` : ""}. Read one with handle "log:<session>#<from>-<to>" (turn numbers from 0).`;
  return { path: "transcripts", reason: "listed", note: LOG_TEXT_NOTE, answer: [head, ...lines, ...waiting.length > 0 ? [waiting] : []].join(`
`) };
}
function logAnswer(index, allowed, handle, ctx, waiting, excluded, allowCwd) {
  const m = LOG_HANDLE.exec(handle);
  if (m === null)
    return { payload: { path: "transcripts", reason: "log-handle-unreadable" }, bad: true };
  const from = Number(m[2]);
  const to = m[3] === undefined ? from + TRANSCRIPT_WINDOW_TURNS - 1 : Number(m[3]);
  if (to < from)
    return { payload: { path: "transcripts", reason: "log-range-backwards", detail: "log:<session>#<from>-<to> with from \u2264 to." }, bad: true };
  const found = index.findSession(m[1] ?? "", allowed);
  if (found.found === null) {
    return {
      payload: {
        path: "transcripts",
        reason: found.reason === "ambiguous" ? "log-session-ambiguous" : "log-session-unknown",
        detail: found.reason === "ambiguous" ? "More than one session starts that way; give more of its id." : "No session by that id in this project's log."
      },
      bad: true
    };
  }
  const s = found.found;
  const turns = index.window(s.src, s.session, from, Math.min(to, from + 1e4), TRANSCRIPT_WINDOW_TURNS, excluded, allowCwd);
  const parts = [];
  let chars = 0;
  let last = from - 1;
  for (const t of turns) {
    const block = `--- #${String(t.seq)} ${when(t.at, ctx.zone)} ${whoSaid(t)}
${t.text}`;
    const cost = wire(block) + 2;
    if (chars + cost > WINDOW_ANSWER_CHARS) {
      if (parts.length === 0) {
        parts.push(`${clipWire(block, WINDOW_ANSWER_CHARS / 2)}
\u2026[cut for room]`);
        last = t.seq;
      }
      break;
    }
    parts.push(block);
    chars += cost;
    last = t.seq;
  }
  const rest = turns.length > 0 && last < to ? ` More from turn ${String(last + 1)}: handle "log:${s.session}#${String(last + 1)}-${String(to)}".` : "";
  const head = turns.length === 0 ? `Session ${s.session} has no turns ${String(from)}-${String(to)} in the log.` : `Session ${s.session}, turns ${String(turns[0].seq)}-${String(last)} (numbers have gaps where tool output and host text were left out).${rest}`;
  return { payload: { path: "transcripts", reason: "window", note: LOG_TEXT_NOTE, answer: [head, ...parts, ...waiting.length > 0 ? [waiting] : []].join(`
`) }, bad: false };
}

// src/adapters/mcp/writer-tier.ts
var SMALL_WRITER_CHECKLIST = [
  "Writer's checklist:",
  `- What they say about themselves (a number, a date, a "never" or "not") is its own memory, even inside a request: "help me plan the route, I don't drive" also keeps "Doesn't drive".`,
  '- One fact per memory. Its title is one line naming the fact ("Rides the bus to work"), not the ask ("Asked about bus times").',
  '- A value that changed: the new one with the old, "now 3 times a week (earlier 2)", and `updates` with the old memory\'s id.',
  '- Beside "yesterday" or "two days ago", the day it means, from the day it was said: "yesterday (2025-11-04)"; no such word, no date. occurredOn is when it happened, not when you were told.',
  '- A preference reads "prefers \u2026".',
  "- A routine thanks or goodbye is not its own memory: how it felt is a line in the chapter. A moment that moved either of you still is."
].join(`
`);
var SMALL_HOW_NOTE = ' A new number, date, place or choice for the same thing is changed: say the old value in the text, "(earlier X)".';
var SMALL_CHAPTER_TITLE_NOTE = " One short line, never the story: the story goes in text.";
var SMALL_CHAPTER_TEXT_NOTE = ' Beside "yesterday" or "two days ago", the day it means, from the day it was said; no such word, no date. How it felt is a line here, not a memory per thanks or goodbye.';
var SMALL_HINT_NOTE = " Check before you skip: if the new memory gives a different number, date, place or choice for the same thing as one here, it is the newer state: settle it, how: changed; two different things, do nothing.";
function writerTierServes(host) {
  return host === DEFAULT_HOST || host === CODEX_HOST;
}
function smallWords(tier, host) {
  return tier === "small" && writerTierServes(host);
}
function noted(prop, note) {
  if (prop === undefined || typeof prop["description"] !== "string")
    return prop;
  return { ...prop, description: `${prop["description"]}${note}` };
}
function withProps(schema, change) {
  const props = schema["properties"];
  return props === undefined ? schema : { ...schema, properties: change(props) };
}
function smallWriterSpec(spec) {
  switch (spec.name) {
    case "remember":
      return {
        ...spec,
        writerNote: SMALL_WRITER_CHECKLIST,
        inputSchema: withProps(spec.inputSchema, (p) => ({ ...p, how: noted(p["how"], SMALL_HOW_NOTE) }))
      };
    case "session_end":
      return {
        ...spec,
        writerNote: SMALL_WRITER_CHECKLIST,
        inputSchema: withProps(spec.inputSchema, (p) => {
          const memories = p["memories"];
          const items = memories?.["items"];
          if (memories === undefined || items === undefined)
            return p;
          const entry = withProps(items, (q) => ({ ...q, how: noted(q["how"], SMALL_HOW_NOTE) }));
          return { ...p, memories: { ...memories, items: entry } };
        })
      };
    case "chapter":
      return {
        ...spec,
        inputSchema: withProps(spec.inputSchema, (p) => ({
          ...p,
          title: noted(p["title"], SMALL_CHAPTER_TITLE_NOTE),
          text: noted(p["text"], SMALL_CHAPTER_TEXT_NOTE)
        }))
      };
    default:
      return spec;
  }
}
function withWriterTier(tier, host) {
  return smallWords(tier, host) ? smallWriterSpec : (spec) => spec;
}
function smallHint(hint, tier, host) {
  return smallWords(tier, host) ? `${hint}${SMALL_HINT_NOTE}` : hint;
}

// src/adapters/mcp/server-options.ts
var EVENT_RING = 200;
function hostScope(declared, env = process.env) {
  if (declared !== undefined && declared.length > 0) {
    return { scope: canonicalScope(declared), source: "flag" };
  }
  const projectDir = env["CLAUDE_PROJECT_DIR"];
  if (typeof projectDir === "string" && projectDir.length > 0) {
    return { scope: canonicalScope(projectDir), source: "project" };
  }
  try {
    const cwd = process.cwd();
    if (cwd.length > 0)
      return { scope: canonicalScope(cwd), source: "cwd" };
  } catch {}
  return null;
}
function resolveScope(declared, storeDir, env = process.env) {
  return hostScope(declared, env) ?? { scope: storeDir, source: "store" };
}
var SEEN_SESSIONS = 32;
var GIVEN_BY_DELETE_KEY = "removal.given";

// src/adapters/mcp/server.ts
var QUESTION_NIGHT_WHY = {
  "reflection-shown": "the answer shows the reflection that followed this dream",
  words: "this dream's title or journal shares words with the question",
  meaning: "this dream was about what the question asks (by meaning)",
  "asked-when": "the question asks when it last dreamed; this is the newest",
  "names-dreams": "the question asks about dreams; this is the newest"
};
var NIGHT_CLAIM_DREAM_PHASES = new Set(["launch", "begin", "part", "propose", "journal", "writer", "decline", "setting"]);
var NIGHT_CLAIM_REFLECT_PHASES = new Set(["launch", "begin", "part", "finish", "settle", "told", "close", "reopen", "join"]);
var namesSession = (args) => typeof args?.["session"] === "string" && args["session"].length > 0;
var RECALL_ID_KEYS = new Set(["ids", "handle"]);
var STILL_OPEN_PAGE = 20;
var UPDATED_NOTE = "updated: the day it was last written, not a check that it still holds.";
var SETTING_UNREADABLE = "The memory setting could not be read, so nothing was changed. The person can't repair it from here: tell them to write to the people who run this server.";
var UNCONFIRMED_NOTE = " unconfirmed: the owner hasn't confirmed it.";
var conditionNote = (items) => items.some((i) => i.condition !== undefined) ? " condition: what the memory says of who may be told." : "";
var STILL_OPEN_QUESTIONS = new Set([
  "still open",
  "whats still open",
  "what is still open",
  "what remains open",
  "whats open",
  "what is open",
  "open threads",
  "my open threads",
  "the open threads",
  "what are the open threads",
  "what are my open threads",
  "list open threads",
  "list the open threads",
  "which threads are open",
  "which threads are still open",
  "what threads are still open",
  "what is still unresolved",
  "whats still unresolved"
]);
var CODEX_INSTRUCTIONS = `Counterparts: the shared memory of this person's counterpart, the AI they work with in Claude. You read it from Codex as yourself, not as the counterpart: in these tools "me" means the counterpart, so write memories in your own voice; about: me keeps a note about you, about: us one about you and the person. The self page, dream, reflect and meet are the counterpart's and refuse here. Codex's hooks bring the wake and recall; when asked at the end, call session_end and chapter with the session id given.`;
function asksStillOpen(question) {
  const folded = question.toLowerCase().replace(/[\u2019']/g, "").replace(/[^a-z ]+/g, " ").replace(/\s+/g, " ").trim();
  return STILL_OPEN_QUESTIONS.has(folded);
}
var JUST_DELETED_MS = 15 * 60000;

class McpServer {
  counterpart;
  launchedSession;
  placeScope;
  scopeSource;
  storeObserver;
  launchObserver;
  callObserver = null;
  host;
  woken = new Set;
  clientName = null;
  clientVersion = null;
  callClient = undefined;
  wrote = [];
  onceField = null;
  callUnknownConnection = false;
  callHost = undefined;
  canary;
  embedderGiven;
  registryDir;
  scopesFile;
  transcripts;
  writerTier;
  scopeCommandCtx;
  install;
  sessionTtlMs;
  keepsWakeFresh;
  resultCeilingChars;
  onEvent;
  afterCall;
  nowFn;
  ring = [];
  seenBySession = new Map;
  initialized = false;
  lazySession = null;
  identity = null;
  heartbeat = null;
  launchOff = false;
  writeTripped = null;
  partHanded = null;
  callSession = null;
  callBoundBy = null;
  callRefusal = null;
  callAs = null;
  lifecycleOpts;
  lifecycleInst = null;
  wakeNotice;
  removalOpts;
  nights;
  manifestVersion;
  pluginVersion;
  env;
  constructor(opts) {
    this.counterpart = opts.counterpart;
    this.launchedSession = opts.session !== undefined && opts.session.length > 0 ? opts.session : null;
    const scope = resolveScope(opts.scope, opts.counterpart.store.dir);
    this.placeScope = scope.scope;
    this.scopeSource = scope.source;
    this.registryDir = opts.registryDir ?? opts.counterpart.store.dir;
    this.scopesFile = opts.scopesFile !== undefined && opts.scopesFile.length > 0 ? opts.scopesFile : null;
    this.scopeCommandCtx = opts.scopeCommand;
    this.install = opts.install ?? "either";
    this.sessionTtlMs = opts.sessionTtlMs ?? SESSION_TTL_MS;
    this.keepsWakeFresh = opts.keepsWakeFresh === true;
    this.resultCeilingChars = opts.resultCeilingChars ?? TOOL_RESULT_CEILING.CHARS;
    this.host = opts.host ?? DEFAULT_HOST;
    this.transcripts = opts.transcripts ?? null;
    this.writerTier = opts.writerTier === "small" ? "small" : "standard";
    this.lifecycleOpts = opts.lifecycle ?? {};
    this.wakeNotice = opts.wakeNotice;
    this.removalOpts = opts.removal ?? {};
    this.nights = opts.nights ?? "first-chat";
    this.manifestVersion = opts.manifestVersion ?? manifestVersionOnDisk;
    this.env = opts.env ?? process.env;
    this.pluginVersion = opts.pluginVersion ?? (() => recordedForThisCopy({ home: homedir(), env: { ...this.env }, cwd: this.env["CLAUDE_PROJECT_DIR"] ?? null }));
    const chatPlace = chatScopeOf(this.host);
    if (chatPlace !== null && opts.scope === undefined) {
      this.scope = chatPlace;
      this.scopeSource = "host";
    }
    this.canary = opts.canary;
    this.storeObserver = opts.counterpart.observer;
    this.launchObserver = opts.launchObserver === true;
    this.embedderGiven = opts.embedder ?? null;
    this.onEvent = opts.onEvent;
    this.afterCall = opts.afterCall;
    this.nowFn = opts.now ?? (() => Date.now());
    this.emit("mcp.scope", undefined, {
      scope: this.scope,
      source: this.scopeSource,
      boundSession: this.launchedSession !== null
    });
    this.counterpart.store.guardWrites((site) => this.writeGuard(site));
  }
  get scope() {
    return this.callAs?.scope ?? this.placeScope;
  }
  set scope(value) {
    this.placeScope = value;
  }
  get session() {
    return this.launchedSession ?? (this.desktop ? this.callAs?.session ?? this.callSession : this.lazySession);
  }
  get placeHost() {
    return this.callAs !== null ? DEFAULT_HOST : this.host;
  }
  isWriteUpRunner(claimed) {
    const ids = [this.session, typeof claimed === "string" ? claimed : null].filter((x) => x !== null && x.length > 0);
    for (const id of ids) {
      if (id.startsWith(NIGHT_RUNNER_PREFIX))
        return true;
      try {
        if ((readSession(this.registryDir, id)?.mayWriteUp?.length ?? 0) > 0)
          return true;
      } catch {}
    }
    return false;
  }
  get observer() {
    if (this.storeObserver)
      return true;
    if (this.desktop)
      return this.callObserver ?? stanceOfMode(this.scopeVerdict().mode) === "observer";
    return this.launchObserver;
  }
  get embedder() {
    return this.observer ? null : this.embedderGiven;
  }
  get desktop() {
    return isChatHost(this.host);
  }
  chatInstructions() {
    return this.host === CLAUDE_AI_HOST ? claudeAiInstructions(this.canary) : chatWordsFor(this.host).instructions;
  }
  becomeChatHost(host, client) {
    const wasChat = this.desktop;
    this.host = host;
    const place = chatScopeOf(host);
    if (place !== null && this.scopeSource !== "flag" && this.placeScope !== place) {
      this.placeScope = place;
      this.scopeSource = "host";
      const identity = this.identity;
      if (identity !== null) {
        forgetServerLaunch(this.registryDir, identity.pid);
        this.identity = { ...identity, scope: place };
        this.beat(true);
      }
    }
    if (!wasChat)
      this.emit("mcp.host", undefined, { host: this.host, client, scope: this.scope });
  }
  events(name) {
    return this.ring.filter((e) => name === undefined || e.name === name).map((e) => ({ ...e }));
  }
  async handle(request, context = {}) {
    this.callClient = context.client;
    this.callUnknownConnection = context.unknownConnection === true;
    this.callHost = typeof context.host === "string" && context.host.length > 0 ? context.host : undefined;
    try {
      return await this.handleRequest(request);
    } finally {
      this.callClient = undefined;
      this.callUnknownConnection = false;
      this.callHost = undefined;
    }
  }
  wokenHost() {
    if (this.host !== CLAUDE_AI_HOST)
      return this.host;
    return remoteAiOf(this.callHost, this.callUnknownConnection ? null : this.callClient) ?? this.host;
  }
  async handleRequest(request) {
    const id = request.id;
    const params = request.params ?? {};
    switch (request.method) {
      case "initialize": {
        if (id === undefined)
          return null;
        this.initialized = true;
        const version = negotiateVersion(params["protocolVersion"]);
        const clientInfo = params["clientInfo"];
        const clientName = clientInfo !== null && typeof clientInfo === "object" && !Array.isArray(clientInfo) ? clientInfo["name"] : undefined;
        this.clientName = typeof clientName === "string" ? clientName.slice(0, 128) : null;
        const clientVersion = clientInfo !== null && typeof clientInfo === "object" && !Array.isArray(clientInfo) ? clientInfo["version"] : undefined;
        this.clientVersion = typeof clientVersion === "string" ? clientVersion.slice(0, 64) : null;
        if (runsNoNightChain(this.clientName) && !this.observer) {
          try {
            if (this.counterpart.store.getMeta(NO_NIGHT_CHAIN_SEEN_KEY) === undefined)
              this.counterpart.store.setMeta(NO_NIGHT_CHAIN_SEEN_KEY, String(this.nowFn()));
          } catch {}
        }
        const launchedChat = this.desktop && this.host !== DESKTOP_HOST;
        const says = hostOfClient(clientName);
        if (!launchedChat && (says === DESKTOP_HOST || says === LOCAL_APP_HOST && this.host === DEFAULT_HOST)) {
          const marker = neverClaudeCode(clientName) ? null : claudeCodeEnvMarker(this.env);
          if (marker === null)
            this.becomeChatHost(says, this.clientName ?? "");
          else
            this.emit("mcp.host.kept", undefined, { client: this.clientName, host: this.host, marker });
        }
        this.emit("mcp.initialize", undefined, {
          protocolVersion: version,
          observer: this.observer,
          boundSession: this.session !== null,
          ...this.desktop ? { host: this.host } : {}
        });
        return success(id, {
          protocolVersion: version,
          capabilities: this.desktop ? { tools: { listChanged: false }, prompts: { listChanged: false } } : { tools: { listChanged: false } },
          serverInfo: { name: SERVER_NAME, version: SERVER_VERSION },
          ...this.desktop ? { instructions: this.chatInstructions() } : {},
          ...this.host === CODEX_HOST ? { instructions: CODEX_INSTRUCTIONS } : {}
        });
      }
      case "notifications/initialized":
      case "initialized":
        this.initialized = true;
        return null;
      case "ping":
        return id === undefined ? null : success(id, {});
      case "tools/list": {
        if (id === undefined)
          return null;
        const tier = withWriterTier(this.writerTier, this.host);
        const served = ["cards", "card"].includes((this.env[NIGHT_CHILD_ENV] ?? "").trim()) ? (spec) => tier(withCards(spec)) : tier;
        const listed = this.counterpart.store.noCardsHere ? (spec) => withoutCardWords(served(spec)) : served;
        const tools = toolDefinitions(this.host, this.transcriptsOffered() ? (spec) => listed(withTranscripts(spec)) : listed);
        this.emit("mcp.tools.list", undefined, { tools: tools.length });
        return success(id, { tools });
      }
      case "prompts/list": {
        if (id === undefined)
          return null;
        if (!this.desktop)
          return failure(id, ERROR_CODES.METHOD_NOT_FOUND, `unknown method: ${request.method}`);
        const prompt = startPromptFor(this.host);
        return success(id, {
          prompts: [{ name: prompt.name, title: prompt.title, description: prompt.description, arguments: [] }]
        });
      }
      case "prompts/get": {
        if (id === undefined)
          return null;
        if (!this.desktop)
          return failure(id, ERROR_CODES.METHOD_NOT_FOUND, `unknown method: ${request.method}`);
        const prompt = startPromptFor(this.host);
        if (params["name"] !== prompt.name) {
          return failure(id, ERROR_CODES.INVALID_PARAMS, `unknown prompt: ${String(params["name"])}`);
        }
        this.emit("mcp.prompt", undefined, { name: prompt.name });
        return success(id, {
          description: prompt.description,
          messages: [{ role: "user", content: { type: "text", text: prompt.text } }]
        });
      }
      case "tools/call": {
        if (id === undefined)
          return null;
        return this.callFromParams(id, params);
      }
      default:
        if (id === undefined)
          return null;
        return failure(id, ERROR_CODES.METHOD_NOT_FOUND, `unknown method: ${request.method}`);
    }
  }
  async callFromParams(id, params) {
    const name = params["name"];
    if (typeof name !== "string") {
      return failure(id, ERROR_CODES.INVALID_PARAMS, "tools/call requires a string name");
    }
    if (toolSpec(name, this.host) === undefined) {
      return failure(id, ERROR_CODES.METHOD_NOT_FOUND, `unknown tool: ${name}. tools/list names the tools this server offers.`);
    }
    const args = params["arguments"];
    if (args !== undefined && (args === null || typeof args !== "object" || Array.isArray(args))) {
      return failure(id, ERROR_CODES.INVALID_PARAMS, "arguments must be an object");
    }
    const answered = await this.call(name, args ?? {});
    const result = this.wokenHost() === CHATGPT_HOST ? forChatGpt(canonicalToolName(name), answered, namesSession(args)) : answered;
    try {
      this.afterCall?.(canonicalToolName(name));
    } catch {}
    return success(id, result);
  }
  async call(asked, args) {
    const name = canonicalToolName(asked);
    if (name !== asked)
      this.emit("mcp.tool.alias", undefined, { asked, served: name });
    const stale = this.schemaGate(name);
    if (stale !== null)
      return stale;
    this.writeTripped = null;
    this.partHanded = null;
    this.onceField = null;
    this.callAs = this.host === DESKTOP_HOST && name !== "wake" ? this.claudeCodeSessionNamed(args) : null;
    const place = this.desktop ? stanceOfMode(this.scopeVerdict().mode) : null;
    this.callObserver = place === null ? null : place === "observer";
    if (this.callAs !== null)
      this.emit("mcp.session.served", this.callAs.session, { tool: name, host: DEFAULT_HOST });
    const desktopCall = this.desktop && this.callAs === null && name !== "wake" && !this.observer && place !== "off";
    if (desktopCall)
      this.bindDesktopCall(args, name);
    let result = null;
    try {
      try {
        result = await this.dispatch(name, args);
      } catch (err) {
        if (this.writeTripped === null)
          throw err;
      }
      const tripped = this.writeTripped;
      this.writeTripped = null;
      if (tripped !== null)
        return this.refusalFor(name, tripped, "write");
      const bound = desktopCall ? this.afterDesktopCall(name, result) : result;
      const served = this.withoutNightSessionWords(name, bound);
      const out = this.withinCeiling(name, args, this.withUpdateNotice(name, served));
      this.writePart(out);
      return this.sendOnce(out);
    } finally {
      this.recordWrites();
      this.onceField = null;
      this.callSession = null;
      this.callBoundBy = null;
      this.callRefusal = null;
      this.callObserver = null;
      this.callAs = null;
    }
  }
  sawEvent(e) {
    const w = wroteOf(e);
    if (w !== null)
      this.wrote.push(w);
  }
  recordWrites() {
    const wrote = this.wrote.splice(0);
    if (wrote.length === 0)
      return;
    try {
      const client = this.callClient === undefined ? this.clientName : this.callUnknownConnection ? null : this.callClient;
      const host = this.callAs !== null ? this.placeHost : this.wokenHost();
      for (const w of wrote)
        recordWrote(this.counterpart.store, { at: this.nowFn(), ...w, app: appName(client), host, session: this.session ?? this.hostSession() });
    } catch {}
  }
  claudeCodeSessionNamed(args) {
    const claimed = args["session"];
    if (typeof claimed !== "string" || !isSessionId(claimed))
      return null;
    if (claimed.startsWith(NIGHT_RUNNER_PREFIX))
      return null;
    const record = readSession(this.registryDir, claimed);
    if (record === null || hostOf(record) !== DEFAULT_HOST)
      return null;
    if ((record.mayWriteUp?.length ?? 0) > 0)
      return null;
    if (record.entrypoint !== CODE_TAB_ENTRYPOINT)
      return null;
    if (!isLive(record, this.nowFn(), this.sessionTtlMs))
      return null;
    if (record.scope.length === 0)
      return null;
    return { session: claimed, scope: record.scope };
  }
  bindDesktopCall(args, tool) {
    const now = this.nowFn();
    const claimed = args["session"];
    if (typeof claimed === "string" && namesSession(args)) {
      const record = isSessionId(claimed) ? readSession(this.registryDir, claimed) : null;
      if (this.host !== DESKTOP_HOST && (record === null || hostOf(record) !== this.host)) {
        this.callRefusal = {
          reason: "session-unknown",
          detail: `No ${chatWordsFor(this.host).sessionWords} by that id is recorded. (One quiet for more than a week is let go.) Use the id \`wake\` returned for this conversation, exactly, or call \`wake\` to start one.`
        };
        return;
      }
      if (record !== null && hostOf(record) === DEFAULT_HOST && record.entrypoint !== CODE_TAB_ENTRYPOINT) {
        this.callRefusal = {
          reason: "session-not-code-tab",
          detail: "That is a Claude Code session outside Desktop's Code tab. It has its own counterparts server; this one is Claude Desktop's, and serves a Claude Code session only from the Code tab."
        };
        return;
      }
      if (record !== null && hostOf(record) === DEFAULT_HOST) {
        this.callRefusal = {
          reason: "session-not-live",
          detail: "That Claude Code session has ended or has been silent too long to still be writing its own day. Its memories belong to the sweep now."
        };
        return;
      }
      if (record === null || hostOf(record) !== this.host) {
        this.callRefusal = {
          reason: "session-unknown",
          detail: "No session by that id is recorded \u2014 not a Claude Desktop chat's, and not a Claude Code session's. In a Desktop chat, use the id `wake` returned for this chat, exactly, or call `wake` to start one; in a Claude Code session, use the id your wake or Stop ask names."
        };
        return;
      }
      if (!(this.host === CLAUDE_AI_HOST ? this.mayComeBack(record, now) : isLive(record, now, this.sessionTtlMs))) {
        this.callRefusal = {
          reason: "session-not-live",
          detail: this.host !== CLAUDE_AI_HOST ? "That session has been quiet too long to still be this chat's. Call `wake` for a fresh session id, and use that one." : record.endedAt !== null ? "That session has ended. Call `wake` for a fresh session id, and use that one." : "That conversation has been quiet for more than a week, so its session has been let go. Call `wake` for a fresh session id, and use that one from here."
        };
        return;
      }
      if (this.host === LOCAL_APP_HOST && !sameScope(record.scope, this.scope)) {
        this.callRefusal = {
          reason: "scope-mismatch",
          detail: "That session was started in a different folder. Call `wake` here for a session id of this folder's, and use that one."
        };
        return;
      }
      this.callSession = claimed;
      this.callBoundBy = "named";
      return;
    }
    const night = tool === undefined ? null : this.nightClaimSession(tool, args, now);
    if (night !== null) {
      this.callSession = night;
      this.callBoundBy = "night-claim";
      return;
    }
    const latest = latestLiveSession(this.registryDir, this.host, now, this.sessionTtlMs, this.host === LOCAL_APP_HOST ? this.woken : undefined);
    if (this.host === CLAUDE_AI_HOST && tool === "chapter" && this.couldBeAnother(latest, now)) {
      this.callRefusal = { reason: "session-ambiguous", detail: WHICH_CONVERSATION };
      return;
    }
    if (latest === null) {
      this.callRefusal = {
        reason: "session-required",
        detail: chatWordsFor(this.host).noSession
      };
      return;
    }
    if ((tool === "dream" || tool === "reflect") && (args["phase"] === "launch" || args["phase"] === "begin") && this.wokenHost() === CHATGPT_HOST) {
      this.callRefusal = { reason: "session-ambiguous", detail: WHOSE_NIGHT };
      return;
    }
    this.callSession = latest.sessionId;
    this.callBoundBy = "most-recent";
  }
  mayComeBack(record, now) {
    return isLive(record, now, Math.max(this.sessionTtlMs, SESSION_PRUNE_MS));
  }
  couldBeAnother(latest, now) {
    return listSessions(this.registryDir).some((r) => hostOf(r) === this.host && r.sessionId !== latest?.sessionId && this.mayComeBack(r, now));
  }
  countChatBind(tool) {
    const reason = this.callRefusal?.reason ?? (this.callBoundBy === "most-recent" ? "most-recent" : null);
    if (this.host !== CLAUDE_AI_HOST || reason === null || tool === "status" || tool === "recall")
      return;
    this.telemetry(() => {
      const store = this.counterpart.store;
      const held = JSON.parse(store.getMeta(CHAT_BINDS_KEY) ?? "{}");
      const key = `${tool} ${reason}`;
      const n = held[key];
      store.setMeta(CHAT_BINDS_KEY, JSON.stringify({ since: store.today(), ...held, [key]: (typeof n === "number" ? n : 0) + 1 }));
    });
  }
  withoutNightSessionWords(name, result) {
    if (this.host !== CLAUDE_AI_HOST || name !== "dream" && name !== "reflect" && name !== "self_page")
      return result;
    const session = this.session;
    if (session === null)
      return result;
    if (this.callBoundBy !== "night-claim") {
      try {
        const row = this.counterpart.store.dreamAsk(this.counterpart.store.today());
        if (row === undefined || row.state === "declined" || row.session !== session)
          return result;
      } catch {
        return result;
      }
    }
    const payload = withoutNightSession(result.structuredContent, session);
    if (JSON.stringify(payload) === JSON.stringify(result.structuredContent))
      return result;
    return this.result(payload, result.isError === true);
  }
  nightClaimSession(tool, args, now) {
    if (this.host !== CLAUDE_AI_HOST)
      return null;
    const phase = args["phase"];
    const night = tool === "dream" && typeof phase === "string" && NIGHT_CLAIM_DREAM_PHASES.has(phase) || tool === "reflect" && typeof phase === "string" && NIGHT_CLAIM_REFLECT_PHASES.has(phase) || tool === "self_page" && typeof args["summary"] === "string";
    if (!night)
      return null;
    try {
      const store = this.counterpart.store;
      const row = store.dreamAsk(store.today());
      if (row === undefined || row.state === "declined")
        return null;
      const claimed = row.session ?? null;
      if (claimed === null || !isSessionId(claimed))
        return null;
      const record = readSession(this.registryDir, claimed);
      if (record === null || hostOf(record) !== this.host || !isLive(record, now, this.sessionTtlMs))
        return null;
      if (tool === "self_page" && this.counterpart.nightClaimFor(claimed) === null)
        return null;
      return claimed;
    } catch {
      return null;
    }
  }
  afterDesktopCall(name, result) {
    this.countChatBind(name);
    const session = this.callSession;
    if (session === null)
      return this.withUnboundReason(result);
    const writing = name === "session_end" || name === "chapter";
    const held = name === "meet" || meetingHold(this.counterpart.store, session, this.nowFn()) === "running";
    let ask = false;
    try {
      const touched = touchDesktopSession(this.registryDir, session, {
        now: this.nowFn(),
        wroteUp: writing && result.isError !== true,
        mayAsk: !writing && !held,
        named: this.callBoundBy === "named",
        askCalls: TUNABLES.DESKTOP_ASK_CALLS,
        askAfterMs: TUNABLES.DESKTOP_ASK_AFTER_MS
      });
      ask = touched?.ask === true;
      this.emit("mcp.desktop.call", session, {
        tool: name,
        boundBy: this.callBoundBy,
        refreshed: touched !== null && this.callBoundBy === "named",
        calls: touched?.desk.calls ?? null,
        ask
      });
    } catch {}
    const extra = {};
    if (this.callBoundBy === "most-recent") {
      extra["boundTo"] = session;
      extra["boundBy"] = "most-recent";
      extra["bindNote"] = chatWordsFor(this.host).bindNote(session);
    }
    if (ask)
      extra["writeUpAsk"] = desktopWriteUpAsk(session);
    if (Object.keys(extra).length === 0)
      return result;
    return this.result({ ...result.structuredContent, ...extra }, result.isError === true);
  }
  withUnboundReason(result) {
    const why = this.callRefusal;
    if (why === null || result.structuredContent["reason"] === why.reason)
      return result;
    return this.result({
      ...result.structuredContent,
      sessionRefused: why.reason,
      sessionNote: `${why.detail} So this call ran with no session, under ${chatWordsFor(this.host).placeWords}.`
    }, result.isError === true);
  }
  lifecycle() {
    if (this.lifecycleInst !== null)
      return this.lifecycleInst;
    const o = this.lifecycleOpts;
    const config = { ...o.config ?? {}, dataDir: o.config?.dataDir ?? this.counterpart.store.dir };
    this.lifecycleInst = new Lifecycle({
      counterpart: this.counterpart,
      config,
      host: this.host,
      command: o.command ?? process.execPath,
      args: o.args ?? scriptArgs(WORKER_RUNNER_PATH, o.command ?? process.execPath),
      ...o.spawner === undefined ? {} : { spawner: o.spawner },
      ...o.configPath === undefined ? {} : { configPath: o.configPath },
      scope: this.scopeVerdict(),
      now: this.nowFn,
      onEvent: (e) => this.emit(e.name, undefined, e.data)
    });
    return this.lifecycleInst;
  }
  async dispatch(name, args) {
    if (name !== "scope") {
      const verdict = this.scopeVerdict();
      if (stanceOfMode(verdict.mode) === "off")
        return this.refuseScopeOff(name, verdict);
    }
    const readerRefusal = this.readerHostRefusal(name, args);
    if (readerRefusal !== null)
      return readerRefusal;
    if (this.isWriteUpRunner(args["session"]) && !(name === "session_end" && typeof args["writeUp"] === "string" && args["writeUp"].length > 0) && name !== "recall" && name !== "status") {
      return this.refuse(name, "write-up-runner", {
        detail: "This session was started to write up other sessions, and does only that: call session_end with writeUp. It writes no memories, chapters or handoffs of its own."
      });
    }
    switch (name) {
      case "remember":
        return this.rememberTool(args);
      case "recall":
        return this.withHeldNotice(this.observerRead(this.noteOpened(await this.recallTool(args))));
      case "status":
        return this.statusTool();
      case "session_end":
        return this.sessionEndTool(args);
      case "chapter":
        return this.chapterTool(args);
      case "scope":
        return this.scopeTool(args);
      case "self_page":
        return this.selfPageTool(args);
      case "dream":
        return this.dreamTool(args);
      case "wake":
        return this.desktop ? this.wakeTool(args) : this.refuse(name, "unknown-tool", { tool: name });
      case "reflect":
        return this.reflectTool(args);
      case "meet":
        return await this.meetTool(args);
      case "delete_memory":
        return this.host === CLAUDE_AI_HOST ? this.deleteMemoryTool(args) : this.refuse(name, "unknown-tool", { tool: name });
      default:
        return this.refuse(name, "unknown-tool", { tool: name });
    }
  }
  schemaGate(tool) {
    const verdict = this.schemaVerdict();
    return verdict.kind === "ok" ? null : this.refusalFor(tool, verdict, "entry");
  }
  schemaVerdict() {
    let found;
    try {
      found = this.counterpart.store.schemaVersions();
    } catch (err) {
      return { kind: isLocked(err) ? "busy" : "unreadable" };
    }
    const storeAhead = schemaAhead(found.store, SCHEMA_VERSION);
    const cacheAhead = schemaAhead(found.cache, CACHE_SCHEMA_VERSION);
    if (!storeAhead && !cacheAhead)
      return { kind: "ok" };
    return { kind: "ahead", store: found.store, cache: found.cache, storeAhead, cacheAhead };
  }
  writeGuard(site) {
    const verdict = this.schemaVerdict();
    if (verdict.kind === "ok")
      return;
    this.writeTripped = verdict;
    throw new StoreError("SCHEMA_AHEAD", { site, refusedBy: "mcp-write-guard", verdict: verdict.kind });
  }
  refusalFor(tool, verdict, at) {
    if (verdict.kind === "busy") {
      this.emit("mcp.schema.busy", undefined, { tool, at });
      return this.refuse(tool, "store-busy", { detail: STORE_BUSY_REFUSAL });
    }
    if (verdict.kind === "unreadable") {
      this.emit("mcp.schema.unreadable", undefined, { tool, at });
      return this.refuse(tool, "schema-unreadable", { detail: schemaUnreadableRefusal(this.host) });
    }
    this.emit("mcp.schema.ahead", undefined, {
      tool,
      at,
      store: verdict.store,
      cache: verdict.cache,
      storeExpected: SCHEMA_VERSION,
      cacheExpected: CACHE_SCHEMA_VERSION
    });
    return this.refuse(tool, "schema-ahead", {
      detail: verdict.storeAhead ? newerStoreRefusal({ ...this.newerStoreRoute(), host: this.host }) : cacheAheadRefusal(paths.cache(this.counterpart.store.dir), this.host, this.newerStoreRoute()),
      store: { expected: SCHEMA_VERSION, found: verdict.store, ahead: verdict.storeAhead },
      cache: { expected: CACHE_SCHEMA_VERSION, found: verdict.cache, ahead: verdict.cacheAhead }
    });
  }
  newerStoreRoute() {
    const loaded = this.identity?.build.version ?? installedVersion();
    let recorded = null;
    let writer = null;
    if (this.host === DEFAULT_HOST && this.install !== "npm") {
      try {
        recorded = this.pluginVersion();
      } catch {
        recorded = null;
      }
      try {
        const wrote = versionCore(this.counterpart.store.getMeta(WAKE_BUILD_KEY));
        writer = coreNewer(wrote, loaded) ? wrote : null;
      } catch {
        writer = null;
      }
    }
    return {
      route: this.install,
      loaded,
      recorded,
      writer,
      codeTab: (this.env["CLAUDE_CODE_ENTRYPOINT"] ?? "") === CODE_TAB_ENTRYPOINT
    };
  }
  recordLaunch(opts = {}) {
    if (this.observer)
      return null;
    this.identity = {
      pid: opts.pid ?? process.pid,
      hostPid: opts.hostPid ?? process.ppid,
      scope: canonicalScope(this.placeScope),
      startedAt: this.nowFn(),
      build: installedBuild(),
      route: this.install,
      ...(this.env["CLAUDE_CODE_ENTRYPOINT"] ?? "") === CODE_TAB_ENTRYPOINT ? { codeTab: true } : {}
    };
    const record = this.beat(true);
    const every = opts.heartbeatMs ?? SERVER_HEARTBEAT_MS;
    if (every > 0 && this.heartbeat === null) {
      const timer = setInterval(() => {
        this.beat(false);
      }, every);
      timer.unref?.();
      this.heartbeat = timer;
    }
    this.emit("mcp.launch.recorded", undefined, {
      recorded: record !== null,
      ...record === null ? { reason: this.launchOff ? "scope-off" : "not-written" } : {},
      version: this.identity.build.version,
      storeSchema: SCHEMA_VERSION,
      cacheSchema: CACHE_SCHEMA_VERSION
    });
    return record;
  }
  beat(first) {
    const identity = this.identity;
    if (identity === null)
      return null;
    try {
      const off = stanceOfMode(this.scopeVerdict(this.placeScope).mode) === "off";
      if (off) {
        if (!this.launchOff || first)
          forgetServerLaunch(this.registryDir, identity.pid);
        if (!this.launchOff && !first)
          this.emit("mcp.launch.scope", undefined, { recorded: false });
        this.launchOff = true;
        return null;
      }
      const wasOff = this.launchOff;
      this.launchOff = false;
      const written = first ? recordServerLaunch(this.registryDir, {
        scope: identity.scope,
        build: identity.build,
        pid: identity.pid,
        hostPid: identity.hostPid,
        at: identity.startedAt,
        ...identity.route === undefined ? {} : { route: identity.route },
        ...identity.codeTab === true ? { codeTab: true } : {}
      }) : refreshServerLaunch(this.registryDir, identity) ? identity : null;
      if (wasOff && !first)
        this.emit("mcp.launch.scope", undefined, { recorded: written !== null });
      return written;
    } catch {
      return null;
    }
  }
  forgetLaunch() {
    if (this.heartbeat !== null) {
      clearInterval(this.heartbeat);
      this.heartbeat = null;
    }
    if (this.identity === null)
      return;
    forgetServerLaunch(this.registryDir, this.identity.pid);
    this.identity = null;
  }
  scopeVerdict(scope = this.scope) {
    if (this.scopesFile === null)
      return { mode: "unset", matched: null, entry: null };
    return lookupScope(readScopes(this.scopesFile).registry, scope);
  }
  noProjectOpen() {
    if (this.host !== LOCAL_APP_HOST || isPseudoScope(this.scope))
      return false;
    const home = canonicalScopePath(homedir());
    const here = canonicalScopePath(this.scope);
    return here === home || dirname(here) === here || home.startsWith(`${here}${sep}`);
  }
  noProjectBackOn() {
    if (this.scopesFile === null)
      return "";
    const { registry } = readScopes(this.scopesFile);
    const own = ownEntry(registry, this.scope)?.mode;
    const above = dirname(canonicalScopePath(this.scope));
    if (own !== "off" && own !== "paused" || above === canonicalScopePath(this.scope))
      return "";
    return ["on", "unset"].includes(lookupScope(registry, above).mode) ? localAppTurnBackOn(own === "paused") : "";
  }
  scopeShut() {
    if (!this.desktop || this.callAs !== null)
      return this.observer;
    return this.storeObserver || this.host === LOCAL_APP_HOST && this.launchObserver;
  }
  folderOn() {
    return this.scopesFile === null ? undefined : foldersOn(this.scopesFile);
  }
  nightHeld(tool, phase) {
    if (this.scopesFile === null)
      return null;
    const read = readScopes(this.scopesFile);
    return read.error === null ? null : this.refuse(tool, "folder-setting-unreadable", { phase, detail: wordingFor(this.placeHost).scopeShowsRegistry ? nightHeldWords(this.scopesFile, read.error) : SETTING_UNREADABLE });
  }
  refuseScopeOff(tool, verdict) {
    this.emit("mcp.scope.off", undefined, { tool, matched: verdict.matched, mode: verdict.mode });
    const words = wordingFor(this.placeHost);
    return this.refuse(tool, "scope-off", {
      scope: this.scope,
      ...verdict.matched === null || this.noProjectOpen() ? {} : { setBy: verdict.matched },
      detail: this.noProjectOpen() ? `Counterparts is ${verdict.mode} here. Nothing is recorded or read. ${LOCAL_APP_NO_FOLDER}${this.noProjectBackOn()}` : (verdict.mode === "paused" ? words.pausedRefusal : words.offRefusal)(this.refusalPlace(verdict))
    });
  }
  refusalPlace(verdict) {
    const ctx = this.scopeCommandCtx ?? scopeCommandContext({ configPath: this.lifecycleOpts.configPath, pluginRoot: null, home: homedir() });
    const here = canonicalScopePath(this.scope);
    const entry = verdict.matched === null ? here : canonicalScopePath(verdict.matched);
    return {
      here: shortPath(here, ctx.home),
      inherited: entry === here ? null : shortPath(entry, ctx.home),
      entryCommand: (flag) => scopeCommand(entry, flag, ctx),
      hereCommand: (flag) => scopeCommand(here, flag, ctx)
    };
  }
  updateCheckSwitch() {
    return updateSwitch({ config: this.lifecycleOpts.config ?? {}, asked: askedOff(this.counterpart.store), env: process.env });
  }
  updatesTool(args) {
    const value = args["updates"];
    if (this.host === CLAUDE_AI_HOST) {
      return this.refuse("scope", "updates-not-here", {
        detail: "Counterparts Online is always current and checks for nothing, so there is no update check to switch here."
      });
    }
    if (args["mode"] !== undefined || args["note"] !== undefined) {
      return this.refuse("scope", "updates-alone", { detail: "Pass `updates` on its own \u2014 not with `mode` or `note`." });
    }
    if (value !== "off" && value !== "on") {
      return this.refuse("scope", "updates-unusable", { detail: "`updates` takes off or on." });
    }
    if (this.scopeShut())
      return this.standDown("scope");
    const store = this.counterpart.store;
    if (value === "off")
      store.setMeta(UPDATE_OFF_KEY, "off");
    else
      store.updateMeta(UPDATE_OFF_KEY, (current) => current === undefined ? undefined : null);
    const sw = this.updateCheckSwitch();
    this.emit("mcp.scope.updates", undefined, { updates: value, switch: sw });
    const still = value === "on" && sw === "config" ? ` It is still off in the configuration: "updateCheck": false in ${this.lifecycleOpts.configPath ?? "claude-code.json"} \u2014 the person can remove that line.` : value === "on" && sw === "env" ? ` It is still off where Counterparts runs: ${UPDATE_CHECK_ENV}=off is set.` : value === "on" && sw === "nonessential" ? ` Claude Code's ${NONESSENTIAL_TRAFFIC_ENV} is set, so it still makes no request.` : "";
    return this.result({
      updates: sw === "none" ? "on" : "off",
      ...sw === "none" || sw === "asked" ? {} : { offBy: sw },
      detail: value === "off" ? "Done: Counterparts no longer asks npm for the newest version, and no session will mention updates. Tell the person it's off, and that they can ask you to turn it back on." : `Done: the daily check for a newer version is back on.${still}`
    }, false);
  }
  scopeTool(args) {
    if (args["updates"] !== undefined)
      return this.updatesTool(args);
    const mode = args["mode"];
    const file = this.scopesFile;
    const verdict = this.scopeVerdict();
    const read = file === null ? null : readScopes(file);
    const words = wordingFor(this.placeHost);
    const registry = file !== null && words.scopeShowsRegistry ? { registry: file } : {};
    if (mode === undefined) {
      this.emit("mcp.scope.read", undefined, { mode: verdict.mode, matched: verdict.matched });
      return this.result({
        scope: this.scope,
        mode: verdict.mode,
        stance: stanceOfMode(verdict.mode),
        ...verdict.matched === null || this.noProjectOpen() ? {} : {
          setBy: verdict.matched,
          ...verdict.entry?.since === undefined ? {} : { since: verdict.entry.since },
          ...verdict.entry?.note === undefined ? {} : { note: verdict.entry.note },
          ...verdict.mode === "paused" ? { resumesTo: resumeTarget(verdict.entry) } : {}
        },
        ...registry,
        ...this.host === CLAUDE_AI_HOST ? {} : { updates: this.updateCheckSwitch() === "none" ? "on" : "off" },
        ...read === null || read.error === null ? {} : { registryError: read.error },
        ...read === null || read.refused.length === 0 ? {} : { registryRefused: read.refused.map((r) => `${r.key} (${r.detail})`) },
        detail: this.noProjectOpen() ? `${LOCAL_APP_NO_FOLDER}${this.noProjectBackOn()}` : verdict.mode === "unset" ? words.scopeReadUnset : words.scopeReadSet
      }, false);
    }
    if (typeof mode !== "string" || !["on", "observer", "off", "pause", "resume"].includes(mode)) {
      return this.refuse("scope", "mode-unusable", {
        detail: "`mode` takes on, observer, off, pause or resume \u2014 or omit it to read the setting."
      });
    }
    if (this.scopeShut())
      return this.standDown("scope");
    if (file === null) {
      return this.refuse("scope", "no-registry", {
        detail: "This server was launched without a scope registry to write, so it can only read. Use `counterparts scope <path> --on|--observer|--off` instead."
      });
    }
    if (this.noProjectOpen()) {
      const back = this.noProjectBackOn();
      if (back === "" || mode !== "on" && mode !== "resume")
        return this.refuse("scope", "no-folder", { detail: `Nothing was changed. ${LOCAL_APP_NO_FOLDER}${back}` });
    }
    if (read !== null && read.error !== null) {
      return this.refuse("scope", "registry-unreadable", {
        ...registry,
        detail: words.scopeShowsRegistry ? `The registry could not be read \u2014 ${read.error}. Nothing was changed; a person has to fix it (\`counterparts scope <path> --off --force\` replaces it).` : SETTING_UNREADABLE
      });
    }
    if (read !== null && read.refused.length > 0) {
      return this.refuse("scope", "registry-partly-unreadable", {
        ...registry,
        refused: read.refused.map((r) => `${r.key} (${r.detail})`),
        detail: !words.scopeShowsRegistry ? SETTING_UNREADABLE : `${String(read.refused.length)} ${read.refused.length === 1 ? "entry" : "entries"} in this registry could not be read, and every write rewrites the whole file \u2014 so writing here would drop ${read.refused.length === 1 ? "it" : "them"}. Nothing was changed. Tell the user; fixing the file, or \`counterparts scope <path> --<mode> --force\`, is a person's call.`
      });
    }
    let target;
    if (mode === "resume") {
      const own = ownEntry(read?.registry ?? null, this.scope);
      if (own === null) {
        return this.refuse("scope", "nothing-to-resume", {
          detail: verdict.entry === null ? "Nothing is set for this directory, so it is already on." : `Nothing is set for this directory itself \u2014 it inherits ${verdict.matched ?? "?"}. Set this one directly instead.`
        });
      }
      target = resumeTarget(own);
    } else {
      target = mode === "pause" ? "paused" : mode;
    }
    const apply = (from) => setScope(from, this.scope, target, {
      at: new Date(this.nowFn()).toISOString(),
      ...typeof args["note"] === "string" ? { note: redactSecrets(args["note"]) } : {}
    });
    const next = apply(read?.registry ?? null);
    try {
      if (read === null)
        writeScopes(file, next);
      else
        writeScopes(file, next, { basedOn: read, reapply: apply });
    } catch (err) {
      return this.refuse("scope", "registry-unwritable", {
        ...registry,
        detail: words.scopeShowsRegistry ? `The registry could not be written (${err instanceof Error ? err.message : String(err)}). Nothing was changed.` : "The setting could not be saved. Nothing was changed; tell the person, and try again later."
      });
    }
    this.emit("mcp.scope.set", undefined, { mode: target, scope: this.scope });
    return this.result({
      set: true,
      scope: this.scope,
      mode: target,
      stance: stanceOfMode(target),
      ...registry,
      detail: target === "off" || target === "paused" ? words.scopeOff : words.scopeOn
    }, false);
  }
  async meetTool(args) {
    if ((this.env[NIGHT_CHILD_ENV] ?? "").trim().length > 0) {
      return this.refuse("meet", "night-run", { detail: "This is the nightly run: there is nobody here to meet." });
    }
    const store = this.counterpart.store;
    const named = typeof args["session"] === "string" ? args["session"].trim() : "";
    const session = (named.length > 0 && this.corroborate(named) ? named : null) ?? this.session ?? this.hostSession() ?? UNBOUND_SESSION;
    const on = this.today();
    const step = meetStepOf(args["step"]);
    if (!this.observer && session !== UNBOUND_SESSION) {
      try {
        noteActive(store, session, this.nowFn());
      } catch {}
    }
    if (step === undefined) {
      let state = meetState(store);
      let repeat = false;
      try {
        repeat = repeatOffer(store, on);
      } catch {}
      if (!this.observer) {
        try {
          state = noteOffered(store, { on, session, state: true });
        } catch {}
      }
      const name = this.counterpart.ownerDisplayName();
      const configPath = this.lifecycleOpts.configPath;
      const home = memoryHomeWords(this.counterpart.store.dir, configPath);
      const script = meetingInstructions({
        name,
        uninstall: this.host === LOCAL_APP_HOST ? localAppUninstallWords(configPath !== undefined && existsSync(configPath), home) : uninstallRouteWords(this.install, this.desktop),
        home,
        dreaming: this.counterpart.dreams.setting(),
        folders: this.meetAsksWhere(),
        plugin: this.install === "plugin" && !this.desktop,
        web: this.host === CLAUDE_AI_HOST,
        ...this.host === LOCAL_APP_HOST ? { otherApp: true } : {},
        ...this.host === DESKTOP_HOST && this.callAs === null ? { desktopChat: true } : {},
        state,
        repeat
      });
      this.emit("mcp.meet.read", undefined, { state });
      return { content: [{ type: "text", text: script }], structuredContent: { ...onboardingView(store), name, script } };
    }
    if (this.observer)
      return this.standDown("meet");
    if (typeof step !== "string" || !(MEET_STEPS.includes(step) || isAnswerStep(step))) {
      return this.refuse("meet", "step-unknown", { detail: `step is one of ${MEET_STEPS.join(", ")} \u2014 or omit it for the script.` });
    }
    const answer = typeof args["answer"] === "string" ? args["answer"].trim() : "";
    if (answer.length === 0 && isAnswerStep(step)) {
      this.emit("mcp.meet.unanswered", undefined, { step });
      return { content: [{ type: "text", text: MEET_NO_ANSWER }], structuredContent: { step, stored: 0, ...onboardingView(store), next: MEET_NO_ANSWER } };
    }
    const before = meetState(store);
    if (before === "not_started" || before === "later" && step !== "later" && step !== "skipped" && step !== "done")
      noteOffered(store, { on, session, state: true });
    const done = (extra) => {
      this.emit("mcp.meet.step", undefined, { step, stored: typeof extra["stored"] === "number" ? extra["stored"] : null });
      return this.result({ recorded: step, ...onboardingView(store), ...extra }, false);
    };
    switch (step) {
      case "later":
      case "skipped":
        recordState(store, step, { on, session });
        return done({});
      case "done": {
        const writeUp = session !== UNBOUND_SESSION;
        recordState(store, "done", { on, session, writeUp });
        this.emit("mcp.meet.step", undefined, { step, stored: null });
        const view = { recorded: step, ...onboardingView(store) };
        const next = finishText({
          name: this.counterpart.ownerDisplayName(),
          dreaming: this.counterpart.dreams.setting(),
          web: this.host === CLAUDE_AI_HOST,
          sidebar: !this.desktop && sidebarBeside({
            home: homedir(),
            env: this.env,
            pluginRoot: this.install === "plugin" ? this.env[PLUGIN_ROOT_ENV] ?? null : null,
            cwd: this.env["CLAUDE_PROJECT_DIR"] ?? null
          }),
          session: writeUp ? session : "<your session id, as the wake names it>"
        });
        return { content: [{ type: "text", text: next }], structuredContent: { ...view, next } };
      }
      case "where":
        return this.meetWhere(answer, done);
      case "style": {
        const choice = STYLE_CHOICES.includes(answer) ? answer : null;
        if (choice === null)
          return this.refuse("meet", "style-unknown", { detail: `answer is one of ${STYLE_CHOICES.join(", ")}.` });
        const traits = Array.isArray(args["traits"]) ? args["traits"].filter((t) => typeof t === "string") : [];
        const like = typeof args["like"] === "string" ? args["like"] : "";
        const bundle = styleMemories(choice, { traits, like, name: this.counterpart.ownerDisplayName() });
        if (!bundle.ok)
          return this.refuse("meet", "style-incomplete", { detail: bundle.detail });
        const ids = await this.meetWrite(bundle.texts);
        recordStyle(store, choice);
        return done({ option: bundle.option, stored: ids.length, ids });
      }
      case "address": {
        const made = addressMemory(answer, this.counterpart.ownerDisplayName());
        if (!made.ok)
          return this.refuse("meet", "answer-required", { detail: made.detail });
        const ids = await this.meetWrite([made.text]);
        return done({ stored: ids.length, ids });
      }
      default: {
        if (step !== "name") {
          const already = this.keptJustNow(answer);
          if (already !== null) {
            recordAnswer(store, step, already);
            this.emit("mcp.meet.step", undefined, { step, stored: 0 });
            const next = meetAlreadyKept(step, already, store.row(already)?.body ?? "");
            return { content: [{ type: "text", text: next }], structuredContent: { recorded: step, ...onboardingView(store), stored: 0, already, next } };
          }
        }
        const text = step === "name" ? nameAnswerText(answer) : answer;
        const ids = await this.meetWrite([answerText(text)]);
        if (ids[0] !== undefined)
          recordAnswer(store, step, ids[0]);
        return done({ stored: ids.length, ...ids[0] === undefined ? {} : { id: ids[0] } });
      }
    }
  }
  keptJustNow(answer) {
    try {
      const store = this.counterpart.store;
      const since = store.now() - MEET_SAME_ANSWER_WINDOW_MS;
      const from = addDays(store.today(), -1);
      const taken = new Set(Object.values(answerIds(store)));
      const recent = [];
      for (const id of store.list({ type: "memory", archived: false, notSource: "told", learnedOnFrom: from })) {
        const row = store.row(id);
        if (taken.has(id) || notCurrent(store, id))
          continue;
        if (row === undefined || row.superseded_by !== null || row.created_at === null || row.created_at < since || isCardFact(row))
          continue;
        if (row.about !== null && row.about !== undefined && row.about !== "owner" || row.body.includes(FROM_ONBOARDING) || store.isHeld(id))
          continue;
        recent.push({ id, body: row.body });
      }
      return sameAnswerKept(answer, recent);
    } catch {
      return null;
    }
  }
  async meetWrite(texts) {
    const ids = [];
    for (const text of texts) {
      const r = await this.rememberTool({ text, about: "owner", saidBy: "owner" });
      const id = r.structuredContent["id"];
      if (r.structuredContent["stored"] === true && typeof id === "string")
        ids.push(id);
    }
    return ids;
  }
  meetAsksWhere() {
    const file = this.scopesFile;
    if (file === null || isPseudoScope(this.scope) || this.noProjectOpen())
      return false;
    try {
      const read = readScopes(file);
      return read.error === null && read.refused.length === 0 && (read.registry === null || Object.keys(read.registry.scopes).length === 0);
    } catch {
      return false;
    }
  }
  meetWhere(answer, done) {
    if (answer !== "every" && answer !== "this")
      return this.refuse("meet", "where-unknown", { detail: 'answer is "every" or "this".' });
    const file = this.scopesFile;
    if (file === null || isPseudoScope(this.scope) || this.noProjectOpen()) {
      return this.refuse("meet", "no-folder", { detail: "There is no folder setting to write here; skip this question." });
    }
    const read = readScopes(file);
    if (read.error !== null || read.refused.length > 0) {
      return this.refuse("meet", "registry-unreadable", { registry: file, detail: "The folder setting could not be read whole, so nothing was changed. Tell the user; `counterparts scope` shows what is wrong." });
    }
    const at = new Date(this.nowFn()).toISOString();
    const apply = (from) => {
      const root = setScope(from, "/", answer === "every" ? "on" : "off", { at, note: "chosen at onboarding" });
      return answer === "every" ? root : setScope(root, this.scope, "on", { at, note: "chosen at onboarding" });
    };
    try {
      writeScopes(file, apply(read.registry), { basedOn: read, reapply: apply });
    } catch (err) {
      return this.refuse("meet", "registry-unwritable", { registry: file, detail: `The folder setting could not be written (${err instanceof Error ? err.message : String(err)}). Nothing was changed.` });
    }
    recordWhere(this.counterpart.store, answer);
    return done({ scope: this.scope, registry: file });
  }
  deleteMemoryTool(args) {
    if (this.observer)
      return this.standDown("delete_memory");
    const out = this.removeOutcome({ id: args["id"], undo: args["undo"], now: args["now"] });
    const detail = out["detail"];
    const said = typeof detail === "string" ? { ...out, detail: detail.replace(/^remove needs/, "delete_memory needs") } : out;
    return this.result({ tool: "delete_memory", ...said }, out["ok"] !== true);
  }
  async rememberTool(args) {
    if (this.observer)
      return this.standDown("remember");
    const notes = new WriteNotes;
    let clean;
    try {
      clean = await normalizeMemoryFields(args, "text", this.normalizeContext(), notes);
    } catch {
      clean = { ...args };
      readNoneWords(clean);
    }
    if (args["feelings"] !== undefined && args["feelings"] !== null && clean["feelings"] === undefined)
      clean["feelings"] = [];
    const done = await this.rememberRouted(clean, notes);
    const out = this.withRemoved(this.withWriteNotes(done, notes), clean, notes);
    this.noteWrite("remember", out, [notes]);
    return out;
  }
  static hasText(args) {
    return typeof args["text"] === "string" && args["text"].trim().length > 0;
  }
  async rememberRouted(args, notes) {
    const removeArg = args["remove"];
    if (removeArg !== undefined && this.host === CLAUDE_AI_HOST) {
      if (!McpServer.hasText(args)) {
        return this.refuse("remember", "remove-moved", { detail: "To delete a memory here, call the delete_memory tool with {id} (or {id, undo: true} to bring one back). Nothing was saved or deleted." });
      }
      notes.drop("remove", "remove-moved", undefined, "Nothing was deleted: to delete a memory here, call the delete_memory tool with {id}. The memory you sent was kept.");
      const rest = { ...args };
      delete rest["remove"];
      return this.rememberRouted(rest, notes);
    }
    if (removeArg !== undefined) {
      if (removeArg === null || typeof removeArg !== "object" || Array.isArray(removeArg)) {
        if (!McpServer.hasText(args)) {
          return this.refuse("remember", "remove-malformed", { detail: "remove is one object: {id} to delete a memory, or {id, undo: true} to bring it back." });
        }
        notes.drop("remove", "remove-malformed", removeArg, "remove is one object: {id}. Nothing was deleted; the memory you sent was kept.");
        const rest2 = { ...args };
        delete rest2["remove"];
        return this.rememberRouted(rest2, notes);
      }
      const rest = { ...args };
      delete rest["remove"];
      const hasRest = Object.entries(rest).some(([k, v]) => k !== "session" && v !== undefined && v !== null);
      const out2 = this.removeOutcome(removeArg);
      if (!hasRest)
        return this.result({ stored: false, reason: "remove-only", remove: out2 }, out2["ok"] !== true);
      const done2 = await this.rememberRouted(rest, notes);
      const body2 = done2.structuredContent;
      if (body2 === undefined)
        return done2;
      return this.result({ ...body2, remove: out2 }, done2.isError === true && out2["ok"] !== true);
    }
    const coreArg = args["core"];
    if (coreArg !== undefined) {
      if (coreArg === null || typeof coreArg !== "object" || Array.isArray(coreArg)) {
        if (!McpServer.hasText(args)) {
          return this.refuse("remember", "core-malformed", { detail: 'core is one object: {id, decision: "keep" | "retire", why}.' });
        }
        notes.drop("core", "core-malformed", coreArg, 'core is one object: {id, decision: "keep" | "retire", why}; nothing was decided, and the memory you sent was kept.');
        const rest2 = { ...args };
        delete rest2["core"];
        return this.rememberRouted(rest2, notes);
      }
      const rest = { ...args };
      delete rest["core"];
      const hasRest = typeof rest["text"] === "string" && rest["text"].trim().length > 0 || rest["settle"] !== undefined || rest["feelingsNow"] !== undefined || rest["remark"] !== undefined;
      const out2 = this.coreDecisionOutcome(coreArg);
      if (!hasRest)
        return this.result({ stored: false, reason: "core-only", core: out2 }, out2["ok"] !== true);
      const done2 = await this.rememberRouted(rest, notes);
      const body2 = done2.structuredContent;
      if (body2 === undefined)
        return done2;
      return this.result({ ...body2, core: out2 }, done2.isError === true && out2["ok"] !== true);
    }
    const remarkArg = args["remark"];
    if (remarkArg === undefined)
      return this.rememberCore(args, notes);
    if (remarkArg === null || typeof remarkArg !== "object" || Array.isArray(remarkArg)) {
      if (!McpServer.hasText(args)) {
        return this.refuse("remember", "remark-malformed", { detail: "remark is one object: {id, about, why}." });
      }
      notes.drop("remark", "remark-malformed", remarkArg, "remark is one object: {id, about, why}; nothing was re-marked, and the memory you sent was kept.");
      const rest = { ...args };
      delete rest["remark"];
      return this.rememberCore(rest, notes);
    }
    const hasText = McpServer.hasText(args);
    if (!hasText && args["settle"] === undefined && args["feelingsNow"] === undefined) {
      const out2 = this.remarkOutcome(remarkArg);
      return this.result({ stored: false, reason: "remark-only", remark: out2 }, out2["ok"] !== true);
    }
    const done = await this.rememberCore(args, notes);
    const body = done.structuredContent;
    if (body === undefined)
      return done;
    const out = this.remarkOutcome(remarkArg);
    return this.result({ ...body, remark: out }, done.isError === true && out["ok"] !== true);
  }
  async rememberCore(args, notes = new WriteNotes) {
    if (this.observer)
      return this.standDown("remember");
    const text = args["text"];
    const hasText = typeof text === "string" && text.trim().length > 0;
    let settleArg = args["settle"];
    if (settleArg !== undefined && (settleArg === null || typeof settleArg !== "object" || Array.isArray(settleArg))) {
      if (!hasText) {
        return this.refuse("remember", "settle-malformed", {
          detail: "settle is an object: {pair} or {holds, over}, with how (changed, corrected or open) and a short why."
        });
      }
      notes.drop("settle", "settle-malformed", settleArg, "settle is an object: {pair} or {holds, over}, with how and a short why; nothing was settled.");
      settleArg = undefined;
    }
    let nowArg = args["feelingsNow"];
    if (nowArg !== undefined && !Array.isArray(nowArg)) {
      if (!hasText) {
        return this.refuse("remember", "feelings-now-malformed", {
          detail: "feelingsNow is a list: one object each, {id, emotion, core?, strength?, carried_by?, whose?}."
        });
      }
      notes.drop("feelingsNow", "feelings-now-malformed", nowArg, 'feelingsNow is a list, one per memory: "<id>: word \u2014 what changed".');
      nowArg = undefined;
    }
    if (!hasText && settleArg === undefined && nowArg !== undefined)
      return this.feelingsNowOnly(nowArg);
    if (!hasText && settleArg !== undefined) {
      const settled = this.settleOnly(settleArg);
      return nowArg === undefined ? settled : this.withFeelingsNow(settled, nowArg);
    }
    if (typeof text !== "string" || text.trim().length === 0) {
      return this.refuse("remember", "text-required", {
        detail: `Send \`text\`: what to remember, in your own words. Without text, send one of \`settle\`, \`feelingsNow\`, \`remark\`${this.host === CLAUDE_AI_HOST ? " or `core`" : ", `core` or `remove`"} alone. To close one that is done: \`updates\` with its id, \`unresolved: false\` or \`eventDate: "none"\`, and a line in \`text\` saying it is done.`
      });
    }
    let salience = args["salience"] === null ? undefined : args["salience"];
    if (salience !== undefined && (typeof salience !== "number" || !Number.isFinite(salience) || salience < 0 || salience > 1)) {
      notes.drop("salience", "not-a-number", salience);
      salience = undefined;
    }
    const dims = readDimensions(args) ?? dropDimensions(args, notes);
    const datedRead = readReminderLoose(args, notes);
    const doneAt = doneDateAsOccurred(args, datedRead, readWriteFacts(args, this.today()), this.today());
    const facts = doneAt.facts;
    const dated = doneAt.dated;
    const session = this.session ?? this.hostSession() ?? UNBOUND_SESSION;
    const captured = this.counterpart.captureJot({ session, scope: this.scope, text });
    const ownSpanHash = captured.spans[0]?.hash ?? captured.heldLine ?? null;
    const draft = { content: text };
    if (isKind(args["kind"]))
      draft["kind"] = args["kind"];
    else if (args["kind"] !== undefined && args["kind"] !== null)
      notes.drop("kind", "kind-unknown", args["kind"]);
    if (typeof args["title"] === "string")
      draft["title"] = args["title"];
    if (typeof args["updates"] === "string")
      draft["updates"] = args["updates"];
    if (isHow(args["how"]) || args["how"] === null)
      draft["how"] = args["how"];
    else if (args["how"] !== undefined)
      notes.drop("how", "how-unknown", args["how"]);
    if (salience !== undefined)
      draft["claimed"] = salience;
    if (Object.keys(dims).length > 0)
      draft["salience"] = dims;
    if (typeof args["unresolved"] === "boolean")
      draft["unresolved"] = args["unresolved"];
    if (args["settlesWhen"] !== undefined)
      draft["settlesWhen"] = args["settlesWhen"];
    Object.assign(draft, dated.fields);
    const model = this.sessionModel(session);
    const feelings = readFeelingsLoose(args["feelings"], notes);
    const about = readAboutLoose(args["about"], notes);
    const traits = readTraitsLoose(args["traits"], notes);
    const tags = readTags(args);
    const people = readPeople(args);
    const reader = this.readerDeposit(about.mark, draft["kind"], model, feelings.inputs, facts.sent);
    const ended = noneEndsOf(args, (id) => this.counterpart.store.row(id), (id) => this.counterpart["reminderHolder"](id));
    const relayedFrom = readRelayedFrom(args, this.counterpart.store, session, notes);
    let deposit;
    try {
      deposit = await this.counterpart.submitJot(draft, {
        session,
        scope: this.scope,
        ...this.nightRun() ? { night: true } : {},
        at: this.today(),
        ownSpanHash,
        facts: reader.facts,
        ...saidByUnread(facts) ? { saidByUnread: true } : {},
        ...reader.readerMeta === undefined ? {} : { readerMeta: reader.readerMeta },
        ...tags.sent === undefined ? {} : { tags: tags.sent },
        ...people === undefined ? {} : { people },
        about: reader.about,
        ...model === undefined ? {} : { model },
        ...reader.host === undefined ? {} : { host: reader.host },
        ...reader.readerSelf === undefined ? {} : { readerSelf: reader.readerSelf },
        ...relayedFrom === null ? {} : { relayedFrom }
      });
    } catch (err) {
      return this.refuse("remember", "threw", { detail: threwDetail(err) });
    }
    relayDiffers(deposit, relayedFrom, notes);
    for (const family of deposit.redacted ?? [])
      notes.removed.add(family);
    const neighbours = this.neighboursOf(deposit, [], CONTRADICTION_TUNABLES.NEIGHBOURS, session);
    this.markSeen([...neighbours.map((n) => n.id), ...deposit.slot === undefined ? [] : [deposit.slot.over]]);
    const feltNow = nowArg === undefined ? null : this.feelingsNowOutcome(nowArg);
    const settle = settleArg === undefined ? null : this.settleOutcome(settleArg);
    const felt = args["feelings"] === undefined && !this.readerHost() ? this.carryFeelings(deposit) : this.recordFeelings(deposit, reader.feelings, model);
    const answered = carriedNote(deposit, felt);
    return this.depositResult("remember", answered, {
      ...felt,
      ...this.readerOwnNote(reader),
      ...this.readerHeldNote(deposit),
      ...this.readerSelfAbout(deposit) ?? this.recordAbout(deposit, reader.about),
      ...args["belief"] !== undefined && this.readerHost() ? this.readerKeeps(deposit, "belief") : this.recordBelief(deposit, args["belief"]),
      ...traits.inputs.length > 0 && this.readerHost() ? this.readerKeeps(deposit, "traits") : this.recordTraits(deposit, traits.inputs, model),
      ...args["story"] === true && this.readerHost() ? this.readerKeeps(deposit, "story") : this.recordStory(deposit, args["story"]),
      ...reminderEcho(deposit, dated, this.today()),
      ...quietedEcho(deposit),
      ...noneEndedEcho(deposit, ended),
      ...titleEcho(deposit, TITLE_ASKED_NOTE),
      ...this.dateHintOf(deposit, dated, args["title"], text, facts.sent.status),
      ...this.sameDatedOf(deposit, dated, [], session),
      ...factsEcho(deposit, facts),
      ...tagsEcho(deposit, tags),
      ...peopleEcho(deposit, people),
      ...cardEcho(deposit, this.counterpart.store.noCardsHere),
      ...this.settledOf(answered, args["how"] !== undefined),
      ...threadOf(deposit),
      ...holdsEcho(this.counterpart.store, deposit),
      ...ownPlumbingEcho(deposit),
      ...neighbours.length === 0 ? {} : { neighbours, neighboursHint: this.settleHint(NEIGHBOURS_HINT) },
      ...this.slotOf(deposit),
      ...this.retoldOf(deposit),
      ...this.stillDatedNear(deposit, dated, facts.sent.status, [], session),
      ...this.mayCloseOf(deposit, { title: args["title"], text, status: facts.sent.status }, neighbours.filter((n) => n.openAsk !== undefined).map((n) => n.id)),
      ...this.answersReminder(deposit, facts.sent, neighbours),
      ...settle === null ? {} : { settle },
      ...feltNow === null ? {} : { feelingsNow: feltNow }
    }, settle === null && feltNow === null ? undefined : !deposit.deposited && settle?.["ok"] !== true && Number(feltNow?.["recorded"] ?? 0) === 0);
  }
  feelingsNowOnly(list) {
    const out = this.feelingsNowOutcome(list);
    return this.result({ stored: false, reason: "feelings-now-only", feelingsNow: out }, out["recorded"] === 0);
  }
  seenKey() {
    if (this.desktop)
      return this.session ?? UNBOUND_SESSION;
    return this.hostSession() ?? this.session ?? UNBOUND_SESSION;
  }
  givenByDelete = new Map;
  givenHere() {
    const key = this.seenKey();
    const had = this.givenByDelete.get(key);
    if (had !== undefined || key === UNBOUND_SESSION)
      return had ?? new Map;
    return new Map(Object.entries(this.givenKept()[key]?.ids ?? {}));
  }
  givenKept() {
    try {
      const store = this.counterpart.store;
      const all = JSON.parse(store.getMeta(GIVEN_BY_DELETE_KEY) ?? "{}");
      return Object.fromEntries(Object.entries(all).filter(([, v]) => store.now() - v.at < REMOVAL_HOLD_MS));
    } catch {
      return {};
    }
  }
  giveByDelete(still) {
    if (still.said !== null)
      this.giveIds([...still.named.map((n) => n.id), ...still.more], still.unnamed);
  }
  giveIds(named, unnamed) {
    if (this.observer)
      return;
    const key = this.seenKey();
    const had = this.givenHere();
    for (const x of named)
      if (!had.has(x))
        had.set(x, false);
    for (const x of unnamed)
      had.set(x, true);
    this.givenByDelete.delete(key);
    this.givenByDelete.set(key, had);
    while (this.givenByDelete.size > SEEN_SESSIONS)
      this.givenByDelete.delete(this.givenByDelete.keys().next().value);
    if (key === UNBOUND_SESSION)
      return;
    try {
      const store = this.counterpart.store;
      store.setMeta(GIVEN_BY_DELETE_KEY, JSON.stringify({ ...this.givenKept(), [key]: { at: store.now(), ids: Object.fromEntries(had) } }));
    } catch {}
  }
  markSeen(ids, key) {
    if (ids.length === 0 || this.observer)
      return;
    key ??= this.seenKey();
    const set = this.seenBySession.get(key) ?? new Set;
    for (const id of ids)
      set.add(id);
    this.seenBySession.delete(key);
    this.seenBySession.set(key, set);
    while (this.seenBySession.size > SEEN_SESSIONS) {
      const oldest = this.seenBySession.keys().next().value;
      if (oldest === undefined)
        break;
      this.seenBySession.delete(oldest);
    }
  }
  withFeelingsNow(settled, list) {
    const out = this.feelingsNowOutcome(list);
    const body = settled.structuredContent;
    if (body === undefined)
      return settled;
    const ok = body["settle"] !== undefined && body["settle"]["ok"] === true;
    return this.result({ ...body, feelingsNow: out }, !ok && out["recorded"] === 0);
  }
  feelingsNowOutcome(list) {
    try {
      const { session, shown: seen } = this.shownToCaller();
      const deniedNow = new Set(this.counterpart.store.deniedIds());
      const shown = new Set([...seen].filter((x) => !deniedNow.has(x)));
      const model = this.sessionModel(session);
      const all = list.map((x) => x !== null && typeof x === "object" && !Array.isArray(x) ? x : {});
      const items = this.readerHost() ? all.filter((f) => f["whose"] === "owner") : all;
      if (items.length < all.length && items.length === 0) {
        return { recorded: 0, reason: "reader-host", detail: `From this host only the owner's feelings are recorded now (whose: "owner"); yours belong on a memory you write.` };
      }
      const done = this.counterpart.reflections.feelAgain({
        session,
        shown,
        feelings: items,
        ...model === undefined ? {} : { model }
      });
      if (!done.ok)
        return { recorded: 0, reason: done.reason };
      const recorded = done.feelings.filter((f) => f.ok && f.reason === "recorded-later").length;
      this.emit("mcp.remember.feelingsNow", undefined, { sent: list.length, recorded });
      const unweighed = recorded > 0 && items.every((f) => typeof f["strength"] !== "number" && f["level"] === undefined);
      return { recorded, results: done.feelings, ...unweighed ? { levelHint: NOW_LEVEL_HINT } : {} };
    } catch (err) {
      return { recorded: 0, reason: "threw", detail: String(err.message ?? err) };
    }
  }
  shownToCaller() {
    const session = this.seenKey();
    const shown = new Set(this.seenBySession.get(session) ?? []);
    if (session !== UNBOUND_SESSION) {
      try {
        for (const [id, rec] of Object.entries(loadGateState(this.counterpart.store, session).state.surfaced)) {
          if (rec.tier === "surfaced")
            shown.add(id);
        }
      } catch {}
    }
    return { session, shown };
  }
  remarkOutcome(arg) {
    const id = typeof arg["id"] === "string" ? arg["id"].trim() : "";
    try {
      if (id.length === 0)
        return { ok: false, reason: "remark-malformed", detail: "remark needs the memory's id: {id, about, why}." };
      const { shown } = this.shownToCaller();
      if (!shown.has(id) || this.denied(id)) {
        return { ok: false, reason: "not-shown-or-gone", detail: `${id} was not shown in this session: recall it by id first, then re-mark it.` };
      }
      if (this.readerHost() && isCounterpartIdentityRow(this.counterpart.store.row(id))) {
        return { ok: false, reason: "reader-host", detail: `${id} is the counterpart's own (about me or us, or core), and you are reading it from ${this.host === CODEX_HOST ? CODEX_HOST_NAME : this.host}; its mark is not yours to change. Nothing was marked.` };
      }
      if (this.readerHost() && (arg["about"] === "me" || arg["about"] === "us")) {
        const mark = arg["about"];
        return { ok: false, reason: "reader-host", detail: `In this memory "${mark}" is ${mark === "me" ? "the counterpart" : "the owner and the counterpart"}, and you are reading it from ${this.host === CODEX_HOST ? CODEX_HOST_NAME : this.host}; a mark about ${mark} is not yours to set. Nothing was marked.` };
      }
      const out = this.counterpart.markAbout({
        id,
        mark: typeof arg["about"] === "string" ? arg["about"] : "",
        by: "self",
        why: typeof arg["why"] === "string" ? arg["why"] : null,
        ...(this.env[NIGHT_CHILD_ENV] ?? "").trim().length > 0 || (this.env[NIGHT_RUN_ENV] ?? "").trim().length > 0 ? { night: true } : {}
      });
      this.emit("mcp.remember.remark", id, { ok: out.ok, reason: out.ok ? out.changed ? "marked" : "unchanged" : out.reason });
      return { ...out };
    } catch (err) {
      return { ok: false, reason: "threw", detail: String(err.message ?? err) };
    }
  }
  removeOutcome(arg) {
    const id = typeof arg["id"] === "string" ? arg["id"].trim() : "";
    const undoArg = arg["undo"];
    try {
      if (id.length === 0)
        return { ok: false, reason: "remove-malformed", detail: "remove needs the memory's id: {id}, or {id, undo: true}." };
      if (undoArg !== undefined && typeof undoArg !== "boolean")
        return { ok: false, reason: "remove-malformed", detail: "undo is true or false." };
      const nowArg = arg["now"];
      if (nowArg !== undefined && typeof nowArg !== "boolean")
        return { ok: false, reason: "remove-malformed", detail: "now is true or false." };
      const undo = undoArg === true;
      const cutNow = nowArg === true && !undo;
      if (this.nightRun()) {
        return { ok: false, reason: "night-run", detail: "A night run does not delete or restore memories: nobody is here to see it. Nothing was changed." };
      }
      const store = this.counterpart.store;
      if (store.row(id) === undefined)
        return { ok: false, reason: "unknown-id", detail: `No memory ${id} in this store.` };
      const { shown } = this.shownToCaller();
      const given = this.givenHere().get(id);
      const known = shown.has(id) || given !== undefined;
      const quiet = !shown.has(id) && given === true;
      if (undo) {
        if (!known) {
          return { ok: false, reason: "not-shown", detail: `${id} was not shown in this conversation: recall the handle "${DELETED_HANDLE}" to see what can still be brought back.` };
        }
        const out2 = releaseHold(store, id);
        this.emit("mcp.remember.remove", id, { ok: out2.ok, reason: out2.reason, undo: true });
        if (!out2.ok) {
          const detail = {
            "not-held": `${id} is not deleted: there is nothing to undo.`,
            "already-removed": `${id} was already erased; nothing can bring it back.`,
            "deleted-with-its-handoff": withItsHandoffWords(store, id),
            "already-erasing": `${id} is being erased now: its 24 hours have passed, and it can't be brought back.`,
            "unknown-id": `No memory ${id} in this store.`
          };
          return { ok: false, reason: out2.reason, detail: detail[out2.reason] ?? out2.reason };
        }
        this.dropHeldNotice(id);
        for (const c of out2.copies)
          this.counterpart.dropMentionsOf(c);
        const said = undoMentionWords(this.counterpart.dropMentionsOf(id));
        const titles = [id, ...out2.copies].reduce((n, x) => n + this.counterpart.restoreTitlesOf(x), 0);
        markWakeBehind(store, "removal");
        const back = titles === 0 ? "" : " Its title is back on what was named after it.";
        return { ok: true, reason: out2.reason, id, ...quiet ? {} : { title: out2.title }, note: `Back: ${quiet ? "it" : `"${out2.title}"`} is a memory again, as it was.${back}${said === null ? "" : ` ${said}`}` };
      }
      if (this.removalOpts.erasedBy === "hosted" && this.nightUnderWay()) {
        return { ok: false, reason: "night-under-way", detail: "A night pass is running in this memory right now, so nothing was deleted. Ask again after the night has finished." };
      }
      const refusal = removalRefusal(store, id);
      if (refusal !== null) {
        this.emit("mcp.remember.remove", id, { ok: false, reason: refusal, undo: false });
        const detail = {
          "is-the-self-page": `${id} is my page about who I am with the person, not one memory; it isn't deleted. Ask me to change what it says (self_page) instead.`,
          "not-memory-bearing": `${id} is not a memory that can be deleted.`,
          "deleted-with-its-handoff": withItsHandoffWords(store, id),
          "already-removed": `${id} was already erased.`,
          "unknown-id": `No memory ${id} in this store.`
        };
        return { ok: false, reason: refusal, detail: detail[refusal] ?? refusal };
      }
      if (!known) {
        this.emit("mcp.remember.remove", id, { ok: false, reason: "not-shown", undo: false });
        return {
          ok: false,
          reason: "not-shown",
          detail: `${id} was not shown in this conversation, so it was not deleted. If the answer to a delete gave this id without a title, don't open or describe it: find that first delete with recall's handle "${DELETED_HANDLE}", call delete_memory again with its id, and this one can then be deleted. Otherwise ask the person which memory they mean, and find it with recall by what they say.`
        };
      }
      const out = holdForRemoval(store, id, { unnamed: quiet });
      this.emit("mcp.remember.remove", id, { ok: out.ok, reason: out.reason, undo: false });
      if (!out.ok)
        return { ok: false, reason: out.reason, detail: out.reason };
      if (out.reason === "held") {
        try {
          const next = Math.min(...store.pendingHolds().map((h) => h.at)) + REMOVAL_HOLD_MS;
          if (Number.isFinite(next))
            this.removalOpts.onHeld?.(next);
        } catch {}
      }
      const words = store.heldProse(id);
      const mentioned = this.counterpart.recordMentionsOf(id, words);
      const copies = out.copies.map((c) => ({ id: c, words: store.heldProse(c) }));
      for (const c of copies)
        this.counterpart.recordMentionsOf(c.id, c.words);
      const titlesCut = { ...this.counterpart.cutTitlesOf(id, words) };
      for (const c of copies) {
        const more = this.counterpart.cutTitlesOf(c.id, c.words);
        titlesCut.chapters += more.chapters;
        titlesCut.summaries += more.summaries;
      }
      const on = this.folderOn();
      const still = stillSaid(store, id, out.copies, { ...on === undefined ? {} : { on }, here: this.scope, quiet });
      this.giveByDelete(still);
      const cut = cutNow ? this.counterpart.cutMentions({ ids: [id, ...out.copies], by: "session", night: false, session: this.session }) : null;
      this.emit("mcp.remember.remove.mentions", id, { places: mentionCount(mentioned), cut: cut === null ? false : cut.items > 0 });
      if (out.reason === "already-held" && cut !== null && cut.items > 0)
        this.republishWake();
      if (out.reason === "held") {
        if (!quiet)
          this.noteHeld(id, out.title);
        this.republishWake();
        forgetOwedItems(store);
        if (this.removalOpts.erasedBy !== "hosted") {
          for (const x of [id, ...out.copies]) {
            const sidebar = chaseSidebarStatus(store.dir, x);
            if (sidebar !== null)
              this.emit("mcp.remember.remove.sidebar", x, { chased: sidebar.chased });
          }
        }
      }
      const zone = store.zone();
      return {
        ok: true,
        reason: out.reason,
        id,
        ...quiet ? {} : { title: out.title, written: localDate(out.createdAt, zone) },
        erasedAfter: new Date(out.erasableAt).toISOString(),
        note: [
          deletedNote(quiet ? null : out.title, this.removalOpts.erasedBy ?? "local", still.said !== null),
          still.said === null ? null : `${still.said} About the deleted one:`,
          copiesNote(out.copies.length, quiet ? [] : remindersGoing(store, id, out.copies)),
          titleCutWords(titlesCut),
          mentionWords(mentioned, { cut: cut !== null && cut.items > 0, here: this.scope, nightRuns: this.counterpart.dreams.setting() !== "off", pageWaits: cut?.pageWaits === true }),
          SHOWN_BEFORE_NOTE,
          still.said !== null && this.removalOpts.erasedBy === "hosted" ? PROVIDER_NOTE : null,
          out.reason === "already-held" && cutNow ? null : stillSaidAsk(still)
        ].filter((x) => x !== null).join(" "),
        ...mentionCount(mentioned) === 0 ? {} : { alsoMentioned: mentionPlaces(mentioned, { here: this.scope }) },
        ...out.copies.length === 0 ? {} : { copies: out.copies },
        ...still.said === null ? {} : { stillHere: { named: still.named, more: still.more, unnamed: still.unnamed } },
        ...cut === null ? {} : { cut: { page: cut.page, summaries: cut.summaries, handoffs: cut.handoffs } },
        ...titlesCut.chapters + titlesCut.summaries === 0 ? {} : { titlesCut }
      };
    } catch (err) {
      return { ok: false, reason: "threw", detail: String(err.message ?? err) };
    }
  }
  republishWake() {
    try {
      const store = this.counterpart.store;
      if (store.getMeta(BRIEFING_KEY) === undefined)
        return;
      this.counterpart.refreshWake({ at: localDate(this.nowFn(), store.zone()), trigger: "removal" });
    } catch (err) {
      this.emit("mcp.remember.remove.wake.failed", undefined, { code: err instanceof Error ? err.name : "UNKNOWN" });
    }
  }
  coreDecisionOutcome(arg) {
    const id = typeof arg["id"] === "string" ? arg["id"].trim() : "";
    const decision = arg["decision"];
    const why = typeof arg["why"] === "string" ? arg["why"] : "";
    try {
      if (id.length === 0)
        return { ok: false, reason: "core-malformed", detail: "core needs the memory's id: {id, decision, why}." };
      if (decision !== "keep" && decision !== "retire")
        return { ok: false, reason: "core-malformed", detail: 'decision is "keep" or "retire".' };
      if (this.readerHost()) {
        return { ok: false, reason: "reader-host", detail: `The core is the counterpart's own, and you are reading it from ${this.host === CODEX_HOST ? CODEX_HOST_NAME : this.host}: a keep or a retire is not yours to make. Nothing was changed.` };
      }
      const row = this.counterpart.store.row(id);
      if (row === undefined)
        return { ok: false, reason: "unknown-id", detail: `No memory ${id} in this store.` };
      if (this.denied(id))
        return { ok: false, reason: "not-shown-or-gone", detail: `${id} was deleted; there is no core decision to make about it.` };
      const out = decision === "keep" ? this.counterpart.keepCore(id, { why, actor: "self" }) : this.counterpart.demoteCore(id, { reason: why, actor: "self" });
      const detail = {
        "reason-required": "Say why: the decision is kept with its reason.",
        "not-core": `${id} is not in the core.`,
        "unknown-id": `No memory ${id} in this store.`,
        observer: "This session is an observer: nothing was changed."
      };
      this.emit("mcp.remember.core", id, { ok: out.ok, reason: out.reason, decision });
      return out.ok ? { ok: true, reason: out.reason, id, note: out.reason === "restored" ? "Back in the core: a reflection had retired it, and this keep undoes that. It is not reconsidered again for what it is." : out.reason === "confirmed" ? "A reflection had already retired it; this retire is now recorded as mine, so a session's keep will not put it back (the owner's still can)." : decision === "keep" ? "Kept in the core; it is no longer being reconsidered for what it is." : "Retired: it fades like any other memory from today, and the core's lanes will not promote it again." } : { ok: false, reason: out.reason, detail: detail[out.reason] ?? out.reason };
    } catch (err) {
      return { ok: false, reason: "threw", detail: String(err.message ?? err) };
    }
  }
  settleOnly(arg) {
    const outcome = this.settleOutcome(arg);
    this.emit("mcp.remember.settle", typeof outcome["pair"] === "string" ? outcome["pair"] : undefined, {
      ok: outcome["ok"] === true,
      reason: typeof outcome["reason"] === "string" ? outcome["reason"] : null
    });
    return this.result({ stored: false, reason: "settle-only", settle: outcome }, outcome["ok"] !== true);
  }
  settleOutcome(arg) {
    const str = (v) => typeof v === "string" && v.trim().length > 0 ? v.trim() : undefined;
    if (arg["undo"] === true)
      return this.settleUndo(arg);
    try {
      const pair = str(arg["pair"]);
      const holds = str(arg["holds"]);
      const over = str(arg["over"]);
      const out = this.counterpart.settleContradiction({
        ...pair === undefined ? {} : { pair },
        ...holds === undefined ? {} : { holds },
        ...over === undefined ? {} : { over },
        how: typeof arg["how"] === "string" ? arg["how"] : "",
        why: typeof arg["why"] === "string" ? arg["why"] : null,
        actor: "session",
        actorId: this.session ?? null,
        ...this.readerHost() ? { readerHost: true } : {}
      });
      return this.settled({ ...out, ...this.cardAfterSettle(out) });
    } catch (err) {
      return { ok: false, reason: "threw", detail: String(err.message ?? err) };
    }
  }
  cardAfterSettle(out) {
    try {
      if (!out.ok || typeof out.over !== "string" || this.observer || this.counterpart.store.noCardsHere)
        return {};
      const took = placeTaken(this.counterpart.store, out.over);
      if (took === null)
        return {};
      const person = took.name === null || took.name === undefined ? {} : { person: took.name };
      if (!took.on)
        return { card: { onCard: false, ...person, off: out.over, note: `The fact it changed came off the card, and nothing took its place: ${took.why}.` } };
      return { card: { onCard: true, ...person, memory: took.heir, replaced: out.over, note: "It took the place on the person's card of the fact it changed." } };
    } catch {
      return {};
    }
  }
  settled(out) {
    if (this.keepsWakeFresh && out["ok"] === true)
      markWakeBehind(this.counterpart.store, "memory");
    return out;
  }
  placeOn() {
    return !["off", "paused", "observer"].includes(this.scopeVerdict().mode);
  }
  startWorker() {
    if (this.observer || !this.placeOn())
      return false;
    return this.lifecycle().spawnWorker().started;
  }
  settleUndo(arg) {
    const str = (v) => typeof v === "string" && v.trim().length > 0 ? v.trim() : undefined;
    try {
      const store = this.counterpart.store;
      const holds = str(arg["holds"]);
      const over = str(arg["over"]);
      const pairId = str(arg["pair"]) ?? (holds !== undefined && over !== undefined ? store.contradictionBetween(holds, over)?.id : undefined);
      if (pairId === undefined)
        return { ok: false, undo: true, reason: "pair-required", detail: "Name the pair to undo: settle {pair: <its ctr_ id>, undo: true}." };
      const pair = store.contradiction(pairId);
      if (pair === undefined)
        return { ok: false, undo: true, reason: "pair-unknown", detail: `There is no contradiction ${pairId}.` };
      if (pair.source === RETELL_SOURCE && pair.state !== "settled") {
        return { ok: false, undo: true, reason: "already-undone", detail: `${pair.id} was already undone: the two stand as separate memories.` };
      }
      if (!retellSettleStands(store, pair.id)) {
        return {
          ok: false,
          undo: true,
          reason: "not-engine-settled",
          detail: `${pair.id} was not settled by the engine as a near-copy, so it was not undone: only those can be undone from a conversation. Undoing any other settle is the owner's.`
        };
      }
      const out = this.counterpart.undoContradiction({
        pair: pair.id,
        actor: "session",
        actorId: this.session ?? null,
        why: typeof arg["why"] === "string" && arg["why"].trim().length > 0 ? arg["why"] : "not a retelling: two different things"
      });
      return this.settled({ ...out, undo: true });
    } catch (err) {
      return { ok: false, undo: true, reason: "threw", detail: String(err.message ?? err) };
    }
  }
  settledOf(deposit, sentHow, noSettle = false) {
    const h = deposit.held;
    if (h !== undefined) {
      return {
        settled: {
          ok: false,
          held: true,
          reason: "looks-unrelated",
          how: h.how,
          holds: deposit.memoryId,
          over: h.over,
          ...h.title === null ? {} : { title: h.title },
          ...h.text === null ? {} : { text: h.text },
          detail: this.settleHint(HELD_HINT)
        }
      };
    }
    const r = deposit.revision;
    if (r === undefined)
      return {};
    const o = r.settle;
    if (o !== undefined) {
      if (!o.ok)
        return { settled: { ok: false, reason: o.reason, detail: o.detail } };
      return {
        settled: {
          ok: true,
          pair: o.pair,
          how: o.how,
          ...o.how === "open" ? { with: r.targetId } : { over: o.over },
          ...o.faded === null ? {} : { faded: { before: o.faded.before, after: o.faded.after } },
          ...o.archived === null ? {} : { archived: o.archived },
          ...o.closed.length === 0 ? {} : { closedFlags: o.closed },
          ...o.note === undefined ? {} : { note: o.note },
          ...noSettle || o.over === null ? {} : this.theirsBehind(deposit, o.how, o.over)
        }
      };
    }
    if (r.reason === "target-removed") {
      return {
        settled: {
          ok: false,
          applied: false,
          path: r.path,
          reason: r.reason,
          detail: "the memory named in updates was removed, so nothing was updated; this one is stored on its own, unlinked."
        }
      };
    }
    if (!sentHow)
      return {};
    const why = r.path === "belief" ? "the memory it updates is a belief, which changes by pressure over days" : r.path === "identity" ? `the memory it updates is a core memory, which changes by pressure over days${r.pressurePair === undefined ? "" : `; meanwhile the pair is recorded unsettled (${r.pressurePair}), so recall shows the older one as possibly out of date`}` : r.path === "current-state" ? "the memory it updates is a current-state fact, which is replaced now" : r.reason === "target-is-an-entity" ? "the memory it updates is an entity card, which only links" : r.reason === "protected-refuses-revision" ? "the memory it updates is protected by the owner" : `the update did not reach an ordinary memory (${r.reason})`;
    return { settled: { ok: false, applied: false, path: r.path, reason: r.reason, detail: `how was not applied: ${why}.` } };
  }
  theirsBehind(deposit, how, over) {
    if (how !== "changed" && how !== "corrected" || deposit.memoryId === null)
      return {};
    const store = this.counterpart.store;
    const holds = deposit.memoryId;
    const [now, was] = [store.row(holds), store.row(over)];
    if (now === undefined || was === undefined || theySaid(was) === null)
      return {};
    const plan = statusOf(was.status);
    if (now.status === "done" && plan !== null && PLAN_STATUSES.includes(plan))
      return {};
    if (theySaid(now) !== null && deposit.facts?.inherited.includes("saidBy") !== true)
      return {};
    const behind = store.contradictionsOf([over]).get(over) ?? [];
    if (behind.some((p) => p.state === "settled" && p.over === over && p.holds !== null && p.holds !== holds && theySaid(store.row(p.holds)) !== null))
      return {};
    const back = how === "changed" && deposit.reminder === undefined && deposit.thread?.closed !== true && (!slotExempt(now) || slotExempt(was));
    return { theirs: theirsBehindNote(back, over, holds) };
  }
  neighboursOf(deposit, siblings = [], room = CONTRADICTION_TUNABLES.NEIGHBOURS, session = null, openAsk = true) {
    if (!deposit.deposited || deposit.memoryId === null)
      return [];
    if (room <= 0 && openAsk === false)
      return [];
    const exclude = [deposit.revision?.targetId, deposit.mint?.updates, deposit.held?.over, deposit.slot?.over, deposit.retold?.over, ...siblings].filter((x) => typeof x === "string");
    const askFolders = openAsk === false ? undefined : this.askFolders(openAsk === "elsewhere");
    const near = this.counterpart.writeNeighbours(deposit.memoryId, { exclude, session, ...openAsk === false ? { openAsk: false } : {}, ...askFolders === undefined ? {} : { askFolders } });
    if (room <= 0)
      return near.slice(0, 1).filter((n) => n.openAsk !== undefined);
    return near.slice(0, room);
  }
  askFolders(elsewhereOnly, scope = this.scope) {
    const store = this.counterpart.store;
    const on = this.folderOn();
    const here = (scope ?? "").trim();
    let projects = null;
    const ours = () => projects ??= new Set(projectFolders(store, here, this.counterpart.self.tunables.PROJECTS_TRAVEL, on).map(projectFolder));
    return {
      ...on === undefined ? {} : { closed: (row) => memoryClosedTo(store, row, on, here === "" ? undefined : here) },
      elsewhere: (row) => {
        if (here === "")
          return null;
        const folder = memoryFolder(store, row);
        if (folder === null || folder.trim() === "")
          return null;
        const f = projectFolder(folder);
        return ours().has(f) ? null : f;
      },
      ...elsewhereOnly ? { elsewhereOnly: true } : {}
    };
  }
  mayShowPart() {
    let folders = null;
    let another = null;
    return (id) => {
      try {
        const row = this.counterpart.store.row(id);
        if (row === undefined)
          return false;
        folders ??= this.askFolders(false);
        if (folders.closed?.(row) === true)
          return false;
        another ??= this.counterpart.anotherProjects(this.scope);
        return !another(id);
      } catch {
        return false;
      }
    };
  }
  answersReminder(deposit, sent, neighbours) {
    if (!deposit.deposited || deposit.memoryId === null || neighbours.length === 0)
      return {};
    if ((deposit.proposal?.updates?.declared ?? null) !== null)
      return {};
    if (sent.status !== "done" && sent.saidBy !== "owner")
      return {};
    const today = this.today();
    const out = [];
    for (const n of neighbours) {
      const open = this.counterpart.prospective.doneOccurrence(n.id, today);
      if (open === null || open.closed || today < open.firstDay)
        continue;
      out.push({ id: n.id, title: n.title, due: open.occurrence, ...open.recurring === null ? {} : { recurring: open.recurring } });
    }
    return out.length === 0 ? {} : { answers: out, answersHint: ANSWERS_HINT };
  }
  stillDatedNear(deposit, dated, sentStatus, siblings, session) {
    if (!deposit.deposited || deposit.memoryId === null || deposit.occurrence !== undefined)
      return {};
    const closed = deposit.reminder !== undefined && deposit.reminder.eventDate === null && deposit.reminder.namedOther === undefined;
    const declared = (deposit.proposal?.updates?.declared ?? null) !== null;
    const meant = declared && (("fields" in dated) && dated.fields.eventDate === null || sentStatus === "done");
    if (!closed && !meant)
      return {};
    const exclude = [
      deposit.memoryId,
      deposit.mint?.updates,
      deposit.revision?.targetId,
      deposit.reminder?.from,
      ...deposit.reminder?.alsoClosed ?? [],
      ...siblings
    ].filter((x) => typeof x === "string");
    const anchors = [deposit.memoryId, deposit.reminder?.from, deposit.mint?.updates].filter((x) => typeof x === "string");
    const out = [];
    const seen = new Set(exclude);
    for (const id of deposit.reminder?.chainSkipped ?? []) {
      seen.add(id);
      const row = this.counterpart.store.row(id);
      if (row === undefined || row.event_date === null)
        continue;
      out.push({ id, title: row.title ?? lineOf({ body: row.body }), eventDate: row.event_date, skipped: true });
    }
    for (const anchor of [...new Set(anchors)]) {
      const near = this.counterpart.writeNeighbours(anchor, { exclude, session, limit: CONTRADICTION_TUNABLES.NEIGHBOURS_PER_CALL });
      for (const n of near) {
        if (seen.has(n.id) || out.filter((x) => x.skipped !== true).length >= STILL_DATED_SHOWN)
          continue;
        seen.add(n.id);
        const row = this.counterpart.store.row(n.id);
        if (row === undefined || row.archived === 1 || row.event_date === null)
          continue;
        out.push({ id: n.id, title: n.title, eventDate: row.event_date });
      }
    }
    if (out.length === 0)
      return {};
    this.markSeen(out.map((n) => n.id));
    return { stillDated: out, stillDatedHint: STILL_DATED_HINT };
  }
  mayCloseOf(deposit, sent, siblings) {
    if (!deposit.deposited || deposit.memoryId === null)
      return {};
    const started = performance.now();
    const closes = mayCloseSubject(sent.title, sent.text);
    const ends = mayEndHolds(sent.title, sent.text);
    if (!closes && !ends)
      return {};
    const sentStatus = sent.status;
    const row = this.counterpart.store.row(deposit.memoryId);
    if (row === undefined)
      return {};
    const exclude = [
      deposit.mint?.updates,
      deposit.revision?.targetId,
      deposit.reminder?.from,
      ...deposit.reminder?.alsoClosed ?? [],
      deposit.thread?.from,
      ...siblings
    ].filter((x) => typeof x === "string");
    const t = this.counterpart.self.tunables;
    const on = this.folderOn();
    const store = this.counterpart.store;
    const here = (this.scope ?? "").trim();
    const projects = new Set(here === "" ? [] : projectFolders(store, here, t.PROJECTS_TRAVEL, on));
    const entry = {
      id: deposit.memoryId,
      title: row.title,
      body: row.body,
      about: row.about ?? null,
      status: typeof sentStatus === "string" ? sentStatus : row.status ?? null
    };
    const opts = {
      day: store.livedDay(),
      carryDays: t.OPEN_CARRY_DAYS,
      glimpses: t.OPEN_CARRY_GLIMPSE_TOUCH,
      exclude,
      projectFolders: projects,
      ...on === undefined ? {} : { closed: (r) => memoryClosedTo(store, r, on, this.scope ?? undefined) }
    };
    const hints = closes ? closeHints(store, entry, opts) : [];
    const holds = ends ? holdsHints(store, entry, opts) : [];
    if (hints.length === 0 && holds.length === 0)
      return {};
    const ms = performance.now() - started;
    const memoryId = deposit.memoryId;
    if (!this.counterpart.observer) {
      this.telemetry(() => void noteCloseHintsShown(store, memoryId, hints, ms));
      this.telemetry(() => void noteCloseHintsShown(store, memoryId, holds, ms, HOLDS_HINT_SHOWN_EVENT));
    }
    this.markSeen([...hints, ...holds].map((h) => h.id));
    const ended = holds.length === 0 ? {} : {
      mayNoLongerHold: holds.map((h) => ({ id: h.id, title: h.title, ...h.folder === undefined ? {} : { folder: h.folder }, holdsUntil: h.holdsUntil })),
      mayNoLongerHoldHint: MAY_NO_LONGER_HOLD_HINT
    };
    if (hints.length === 0)
      return ended;
    const asked = hints.some((h) => h.asked === true) ? mayCloseAskedNote(this.counterpart.ownerDisplayName()) : null;
    const mayClose = hints.map((h) => ({
      id: h.id,
      title: h.title,
      ...h.folder === undefined ? {} : { folder: h.folder },
      ...h.settlesWhen === undefined ? {} : { settlesWhen: h.settlesWhen },
      ...h.asked === true && asked !== null ? { note: asked } : {}
    }));
    return { mayClose, mayCloseHint: MAY_CLOSE_HINT, ...ended };
  }
  sameDatedOf(deposit, dated, siblings, session) {
    try {
      if (!SAME_DATED_TUNABLES.ON || !deposit.deposited || deposit.memoryId === null || "refused" in dated)
        return {};
      if (typeof dated.fields.eventDate !== "string")
        return {};
      if ((deposit.proposal?.updates?.declared ?? null) !== null || deposit.reminder?.from !== undefined)
        return {};
      const mine = daySpan(dated.fields.eventDate);
      if (mine === null)
        return {};
      const store = this.counterpart.store;
      const today = this.today();
      const near = SAME_DATED_TUNABLES.NEAR_DAYS;
      const exclude = [deposit.memoryId, ...siblings];
      const out = [];
      for (const n of this.counterpart.writeNeighbours(deposit.memoryId, { exclude, session, limit: CONTRADICTION_TUNABLES.NEIGHBOURS_PER_CALL })) {
        if (out.length >= SAME_DATED_TUNABLES.SHOWN)
          break;
        const row = store.row(n.id);
        if (row === undefined || row.archived === 1 || row.event_date === null)
          continue;
        const theirs = daySpan(row.event_date);
        if (theirs === null || theirs.last < today)
          continue;
        if (mine.first > addDays(theirs.last, near) || theirs.first > addDays(mine.last, near))
          continue;
        out.push({ id: n.id, title: n.title ?? lineOf({ body: row.body }), eventDate: row.event_date });
      }
      if (out.length === 0)
        return {};
      const id = deposit.memoryId;
      if (!this.counterpart.observer) {
        this.telemetry(() => void store.appendEvent({ name: SAME_DATED_SHOWN_EVENT, day: store.livedDay(), ref: id, payload: { ids: out.map((o) => o.id) } }));
      }
      this.markSeen(out.map((o) => o.id));
      return { sameDated: out, sameDatedHint: SAME_DATED_HINT };
    } catch {
      return {};
    }
  }
  dateHintOf(deposit, dated, title, text, sentStatus) {
    const older = undatedReminderWarning(deposit, dated, title, text);
    if ("refused" in dated || !deposit.deposited || deposit.memoryId === null)
      return older;
    if ("eventDate" in dated.fields || deposit.reminder !== undefined && deposit.reminder.namedOther === undefined)
      return older;
    const status = typeof sentStatus === "string" ? sentStatus : deposit.facts?.status ?? null;
    const declined = deposit.reminder?.namedOther?.days;
    const days = declined !== undefined ? declined.map((day) => ({ day, words: day })) : dateHints({ title, text, status }, this.today());
    if (days.length === 0)
      return older;
    const id = deposit.memoryId;
    if (!this.counterpart.observer)
      this.telemetry(() => void noteDateHintShown(this.counterpart.store, id, days));
    return { dateHint: dateHintNote(id, days, deposit.reminder?.namedOther?.remind === "plain"), dateHintDays: days.map((d) => d.day) };
  }
  retoldOf(deposit) {
    const r = deposit.retold;
    if (r === undefined)
      return {};
    return {
      retold: { pair: r.pair, over: r.over, ...r.title === null ? {} : { title: r.title }, cosine: r.cosine },
      retoldNote: retoldNote(r.pair, r.over, r.title)
    };
  }
  settleHint(text) {
    return smallHint(text, this.writerTier, this.host);
  }
  slotOf(deposit) {
    const s = deposit.slot;
    if (s === undefined)
      return {};
    const row = this.counterpart.store.row(s.over);
    const title = row === undefined ? null : row.title ?? lineOf({ body: row.body });
    return { slot: { pair: s.pair, over: s.over, ...title === null ? {} : { title }, ...theySaid(row) === null ? {} : { saidBy: THEY_SAID }, rule: s.rule }, slotHint: this.settleHint(SLOT_HINT) };
  }
  nightAliases() {
    const session = this.session;
    if (session === null)
      return null;
    const store = this.counterpart.store;
    const mine = (m) => {
      const index = readIndex(store, m);
      if (index === null || index.aliases === undefined)
        return null;
      const row = m === "dream" ? store.dream(index.ref) : store.reflection(index.ref);
      return row !== undefined && row.session === session ? index : null;
    };
    const dream = mine("dream");
    const reflection = mine("reflection");
    const pick = reflection !== null && (dream === null || reflection.at >= dream.at) ? reflection : dream;
    return pick === null || pick.aliases === undefined ? null : new AliasMap(pick.aliases);
  }
  nightClosed() {
    if (!this.nightReading())
      return NOTHING_CLOSED;
    const fenced = this.counterpart.fenceNight(this.folderOn());
    const told = this.counterpart.store.toldIds();
    return told.length === 0 ? fenced : new Set([...fenced, ...told]);
  }
  askedOffUnknown = false;
  noteOpened(out) {
    if (this.observer)
      return out;
    try {
      const key = this.seenKey();
      const night = this.nightReading() || (this.env[NIGHT_CHILD_ENV] ?? "").trim().length > 0;
      noteAskedOffOpened(this.counterpart.store, JSON.stringify(out.structuredContent), { session: key === UNBOUND_SESSION ? "" : key, night, at: this.nowFn() });
    } catch {
      this.askedOffUnknown = true;
    }
    return out;
  }
  observerRead(out) {
    if (!this.observer)
      return out;
    const body = out.structuredContent;
    if (body["stoodDown"] === true)
      return out;
    this.emit("mcp.observer.read", undefined, {
      tool: "recall",
      path: typeof body["path"] === "string" ? body["path"] : null,
      reason: typeof body["reason"] === "string" ? body["reason"] : null
    });
    return this.result({ ...body, observerRead: OBSERVER_READ_NOTE }, out.isError === true);
  }
  nightReading() {
    if (this.nightRun())
      return true;
    const session = this.session;
    if (session === null)
      return false;
    try {
      return this.counterpart.dreams.busyIn(session) || this.counterpart.reflections.busyIn(session) || this.counterpart.nightClaimFor(session) !== null;
    } catch {
      return false;
    }
  }
  async recallTool(sent) {
    const manualAlone = sent["question"] === undefined && sent["query"] === undefined && sent["ids"] === undefined;
    const manual = manualAlone ? manualAsk(sent["handle"]) : null;
    if (manual !== null && (manual.kind === "index" || this.manualNames(manual.asked)))
      return this.manualTool(manual);
    const asSent = sent["question"] === undefined && sent["query"] !== undefined ? { ...sent, question: sent["query"] } : sent;
    const night = this.nightAliases();
    const args = night === null ? asSent : night.resolveIn(asSent, RECALL_ID_KEYS);
    const handle = args["handle"];
    const logAsk = this.transcriptsWired() ? transcriptsAsk(args) : null;
    if (logAsk !== null)
      return this.observer ? this.standDown("recall") : this.transcriptsTool(args, logAsk);
    if (typeof handle === "string" && handle.trim().toLowerCase() === LAST_EXCHANGE_HANDLE && args["question"] === undefined && args["ids"] === undefined) {
      if (this.observer)
        return this.standDown("recall");
      return this.lastExchangeTool();
    }
    if (typeof handle === "string" && (handle.trim().toLowerCase() === HANDOFFS_HERE_HANDLE || handle.trim().toLowerCase() === HANDOFFS_HANDLE) && args["question"] === undefined && args["ids"] === undefined) {
      return this.handoffsHereTool();
    }
    if (typeof handle === "string" && handle.trim().toLowerCase() === DELETED_HANDLE && args["question"] === undefined && args["ids"] === undefined) {
      return this.deletedTool();
    }
    if (typeof handle === "string" && handle.trim().toLowerCase() === SET_DOWN_HANDLE && args["question"] === undefined && args["ids"] === undefined) {
      return this.setDownTool();
    }
    if (typeof handle === "string" && handle.trim().toLowerCase() === COMING_UP_HANDLE && args["question"] === undefined && args["ids"] === undefined) {
      return this.comingUpTool();
    }
    if (typeof handle === "string" && handle.trim().toLowerCase() === ELSEWHERE_HANDLE && args["question"] === undefined && args["ids"] === undefined) {
      const page2 = args["page"];
      if (page2 !== undefined && (typeof page2 !== "number" || !Number.isInteger(page2) || page2 < 1)) {
        return this.refuse("recall", "page-not-a-positive-integer", {});
      }
      return this.elsewhereTool(typeof page2 === "number" ? page2 : 1);
    }
    const stillOpenAsked = typeof handle === "string" && handle.trim().toLowerCase() === STILL_OPEN_HANDLE && args["question"] === undefined && args["ids"] === undefined || handle === undefined && args["ids"] === undefined && (args["mode"] ?? "facts") === "facts" && typeof args["question"] === "string" && asksStillOpen(args["question"]);
    if (isLastNightHandle(handle) && args["question"] === undefined && args["ids"] === undefined) {
      return this.lastNightTool(String(handle).trim().toLowerCase());
    }
    if (stillOpenAsked) {
      const page2 = args["page"];
      if (page2 !== undefined && (typeof page2 !== "number" || !Number.isInteger(page2) || page2 < 1)) {
        return this.refuse("recall", "page-not-a-positive-integer", {});
      }
      return this.stillOpenTool(typeof page2 === "number" ? page2 : 1, handle === undefined, this.nightClosed(), handle === undefined && args["mode"] === undefined);
    }
    const question = args["question"];
    const ids = args["ids"];
    if (handle !== undefined && typeof handle !== "string") {
      return this.refuse("recall", "handle-not-a-string", {});
    }
    if (question !== undefined && typeof question !== "string") {
      return this.refuse("recall", "question-not-a-string", {});
    }
    if (ids !== undefined && (!Array.isArray(ids) || ids.some((v) => typeof v !== "string"))) {
      return this.refuse("recall", "ids-not-a-string-array", {});
    }
    const part = args["part"];
    if (part !== undefined && (typeof part !== "number" || !Number.isInteger(part) || part < 1)) {
      return this.refuse("recall", "part-not-a-positive-integer", {});
    }
    const page = args["page"];
    if (page !== undefined && (typeof page !== "number" || !Number.isInteger(page) || page < 1)) {
      return this.refuse("recall", "page-not-a-positive-integer", {});
    }
    const mode = args["mode"];
    if (mode !== undefined && mode !== "facts" && mode !== "meaning") {
      return this.refuse("recall", "mode-unknown", { modes: RECALL_MODE_WORDS });
    }
    const askedIds = (ids ?? []).map((s) => s.trim()).filter((s) => s.length > 0);
    const asked = typeof question === "string" && question.trim().length > 0;
    const addressed = typeof handle === "string" && handle.trim().length > 0 || askedIds.length > 0;
    if (asked && !addressed) {
      return this.askQuestion(question, mode ?? "facts", typeof page === "number" ? page : 1, mode === undefined);
    }
    const key = this.seenKey();
    const startedAt = this.nowFn();
    const result = deliberateRecall(this.counterpart, {
      ...typeof handle === "string" ? { handle } : {},
      ...typeof question === "string" ? { question } : {},
      ...askedIds.length > 0 ? { ids: askedIds } : {}
    }, { sessionId: this.session ?? key, closed: this.nightClosed(), scope: this.scope ?? "" });
    const elapsedMs = Math.max(0, this.nowFn() - startedAt);
    if (manual !== null && result.reason === "handle-unknown")
      return this.manualTool(manual);
    const handleResolved = this.noteHandleResolution(handle, result);
    const resolved = this.noteIdResolutions(result) > 0 || handleResolved;
    const payload = {
      ...this.recallPayload(result, typeof part === "number" ? part : 1),
      ...mode !== undefined && addressed ? { modeIgnored: "ids and handle are exact addresses; mode applies to a question only." } : {}
    };
    const delivered = result.path === "handle" ? payload["memories"] ?? [] : [];
    const fromIndex = delivered.length > 0 ? this.lookupsFromIndex(delivered.map((m) => ({ id: m.id, whole: (m.part ?? 1) >= (m.parts ?? 1) }))) : {};
    this.emit("mcp.recall", undefined, {
      path: result.path,
      reason: result.reason,
      handleResolved: resolved,
      semantic: result.semantic,
      returned: result.memories.length,
      considered: result.considered,
      storeSize: result.storeSize,
      chars: payload["chars"],
      truncated: payload["truncated"] === true,
      droppedForBudget: 0,
      elapsedMs
    });
    const deliveredIds = (payload["memories"] ?? []).map((m) => m.id).filter((x) => typeof x === "string");
    this.noteRecall({
      path: result.path,
      reason: result.reason,
      semantic: result.semantic,
      considered: result.considered,
      storeSize: result.storeSize,
      expanded: result.path === "handle" ? result.memories.length : 0,
      blockedBy: addressBlocked(result),
      ...Array.isArray(payload["nights"]) && payload["nights"].length > 0 ? { nights: payload["nights"].length } : {},
      elapsedMs
    }, askedIds.length, question, resolved, payload, deliveredIds, key, fromIndex);
    this.markSeen(deliveredIds, key);
    const bad = result.reason === "no-argument" || result.reason === "both-arguments" || result.reason === "handle-unknown" || result.reason === "closed-to-the-night" || result.reason === "ids-too-many";
    return this.result(payload, bad);
  }
  transcriptsOffered() {
    return this.transcriptsWired() && !this.observer;
  }
  transcriptsWired() {
    return this.transcripts !== null && (this.host === DEFAULT_HOST || this.host === LOCAL_APP_HOST);
  }
  transcriptsTool(args, ask) {
    if (this.nightReading()) {
      this.emit("mcp.recall.transcripts", undefined, { ask, reason: "night" });
      return this.result({ path: "transcripts", reason: "closed-to-the-night", detail: "A night run reads memories, not the log." }, true);
    }
    const out = transcriptsRecall({
      option: this.transcripts,
      dataDir: this.counterpart.store.dir,
      buffer: this.counterpart.spans,
      store: this.counterpart.store,
      ...this.scopesFile === null ? {} : { scopesFile: this.scopesFile },
      scope: this.scope ?? null,
      zone: this.counterpart.store.zone(),
      now: this.nowFn(),
      session: this.session ?? this.hostSession()
    }, args);
    this.emit("mcp.recall.transcripts", undefined, { ask, reason: String(out.payload["reason"] ?? "") });
    return this.result(out.payload, out.bad);
  }
  lastExchangeTool() {
    const reader = this.session ?? this.hostSession();
    const ex = this.counterpart.lastExchange({
      scope: this.scope,
      session: reader,
      sessions: () => listSessions(this.registryDir).map((r) => ({
        session: r.sessionId,
        scope: r.scope,
        startedAt: r.startedAt,
        lastAt: Math.max(r.lastBoundaryAt, r.endedAt ?? 0),
        live: isLive(r, this.nowFn(), this.sessionTtlMs),
        endedAt: r.endedAt,
        headless: r.entrypoint !== undefined && NON_INTERACTIVE_ENTRYPOINTS.has(r.entrypoint)
      }))
    });
    this.emit("mcp.recall.lastexchange", undefined, { found: ex !== null });
    if (ex === null) {
      return this.result({
        path: "handle",
        reason: "no-exchange",
        handle: LAST_EXCHANGE_HANDLE,
        detail: "No exchange with another session in this folder in about the last day was captured."
      }, false);
    }
    return this.result({
      path: "handle",
      reason: "last-exchange",
      handle: LAST_EXCHANGE_HANDLE,
      ...lastExchangeAnswer(ex, { zone: this.counterpart.store.zone(), now: this.nowFn() })
    }, false);
  }
  lastNightTool(handle) {
    const readable = this.dreamReadable();
    const night = readLastNight(this.counterpart, Math.min(LAST_NIGHT_WIRE_CHARS, this.resultCeilingChars - 4000), readable);
    const found = night.dream !== null || night.reflection !== null;
    if (night.dream !== null)
      this.noteDreamTouched(night.dream.id, "read");
    this.emit("mcp.recall.lastnight", undefined, { dream: night.dream !== null, reflection: night.reflection !== null, cut: night.reflectionCut ?? null });
    const rid = night.reflection?.id ?? "";
    const cutNote = night.reflectionCut === "summary" ? ` The two together were more than one answer carries, so the reflection comes as a summary (its entry cut; entryChars is the whole length): recall with handle ${rid} reads it whole.` : night.reflectionCut === "pointer" ? ` The two together were more than one answer carries, so the reflection is named by id only: recall with handle ${rid} reads it whole.` : "";
    return this.result({
      path: "handle",
      reason: found ? "last-night" : "no-night",
      handle,
      ...night.dream === null ? {} : { dream: { ...night.dream } },
      ...night.reflection === null ? {} : { reflection: { ...night.reflection } },
      ...found ? { nightsGloss: NIGHTS_GLOSS } : {},
      note: found ? `The newest dream, whole, and the reflection after it. Reading it marks nothing: a share it shows as not yet told is still untold, and a later prompt hands it over to tell (marked told as it is handed over).${cutNote}` : "No dream or reflection yet: nights have not run on this memory."
    }, false);
  }
  parkedCount() {
    const t = this.counterpart.self.tunables;
    const store = this.counterpart.store;
    return openCarry(store, store.livedDay(), t.OPEN_CARRY_DAYS, t.OPEN_CARRY_GLIMPSE_TOUCH).notCarried.size;
  }
  manualNames(asked) {
    const manual = installedManual();
    return manual === null || findSection(manual, asked) !== null;
  }
  manualTool(ask) {
    const manual = installedManual();
    if (manual === null) {
      this.emit("mcp.recall.manual", undefined, { found: false });
      return this.refuse("recall", "manual-missing", { path: MANUAL_PATH });
    }
    const room = this.resultCeilingChars - 1000;
    if (ask.kind === "index") {
      this.emit("mcp.recall.manual", undefined, { section: 0 });
      return this.result({ path: "handle", reason: "manual", handle: MANUAL_HANDLE, sections: manual.sections.length, text: clipWire(manualIndexText(manual), room) }, false);
    }
    const section = findSection(manual, ask.asked);
    if (section === null) {
      this.emit("mcp.recall.manual", undefined, { section: -1 });
      return this.refuse("recall", "manual-section-unknown", { asked: ask.asked, sections: manual.sections.map((s) => s.handle) });
    }
    this.emit("mcp.recall.manual", undefined, { section: section.n });
    return this.result({ path: "handle", reason: "manual", handle: section.handle, section: section.n, of: manual.sections.length, text: clipWire(section.text, room) }, false);
  }
  comingUpTool() {
    const on = this.folderOn();
    const closed = this.nightClosed();
    const list = this.counterpart.comingUp({ scope: this.scope, ...on === undefined ? {} : { exportsFrom: on } }, closed);
    const among = [this.scope, ...[...list.today, ...list.overdue, ...list.passed, ...list.later, ...list.otherFolders].flatMap((c) => c.folder === null ? [] : [c.folder])];
    const shown = (cs) => cs.filter((c) => !closed.has(c.id)).map((c) => ({ c, named: this.listed(c.id, c.title) })).map(({ c, named }) => ({
      id: c.id,
      ...named,
      ...c.plain ? { ...named.title === CONDITION_LINE && !limitsSharing(c.body) ? {} : { text: c.body }, plain: true } : {},
      ...c.due === null ? {} : { due: c.due },
      ...c.every === null ? {} : { every: c.every },
      ...c.settles === null || named.title === CONDITION_LINE ? {} : { settlesWhen: c.settles },
      ...list.ahead !== undefined && c.unconfirmed === true ? { unconfirmed: true } : {},
      ...c.folder === null ? {} : { folder: placeWords(c.folder, among) },
      ...this.updatedField(c.id)
    }));
    const today = shown(list.today);
    const overdue = shown(list.overdue);
    const passed = shown(list.passed);
    const later = shown(list.later);
    const otherFolders = shown(list.otherFolders);
    const total = today.length + overdue.length + passed.length + later.length + otherFolders.length;
    this.emit("mcp.recall.comingup", undefined, { total });
    const ahead = list.ahead;
    const said = ahead === undefined ? null : aheadSaid(ahead, false);
    return this.result({
      path: "handle",
      reason: "coming-up",
      handle: COMING_UP_HANDLE,
      total: ahead === undefined ? total : total + ahead.within - ahead.listed,
      ...said?.atLeast === true ? { atLeast: true } : {},
      today,
      overdue,
      passed,
      later,
      otherFolders,
      ...said?.further === undefined ? {} : { further: said.further },
      note: total === 0 ? said === null || said.words === "" ? "Nothing dated is coming up here." : `Nothing dated in the next ${String(COMING_UP_AHEAD.DAYS)} days.${said.words}` : `What's due: today, then overdue (what's owed, newest first), then passed (dated facts whose day went by, nobody owing them; newest first), then later (soonest first), this folder's and what's about you or the owner; then other folders'. Recall an id to read it whole. ${UPDATED_NOTE}${said?.words ?? ""}${[...today, ...overdue, ...passed, ...later, ...otherFolders].some((c) => c["unconfirmed"] === true) ? UNCONFIRMED_NOTE : ""}${conditionNote([...today, ...overdue, ...passed, ...later, ...otherFolders])}`
    }, false);
  }
  elsewhereTool(page) {
    const closed = this.nightClosed();
    const scope = this.scope ?? "";
    const session = this.session ?? this.hostSession() ?? "";
    const all = this.lifecycle().elsewhereListed({ sessionId: session, scope }, this.folderOn()).filter((e) => e.id === null || !closed.has(e.id));
    const pages = Math.max(1, Math.ceil(all.length / STILL_OPEN_PAGE));
    const at = Math.min(page, pages);
    const shown = all.slice((at - 1) * STILL_OPEN_PAGE, at * STILL_OPEN_PAGE).map((e) => ({ ...e, ...e.title === null || e.id === null ? {} : this.listed(e.id, e.title) }));
    this.emit("mcp.recall.elsewhere", undefined, { total: all.length, page: at, shown: shown.length });
    return this.result({
      path: "handle",
      reason: "elsewhere",
      handle: ELSEWHERE_HANDLE,
      total: all.length,
      page: at,
      pages,
      folders: shown.map((e) => ({
        folder: e.place,
        ...e.title === null ? {} : { title: e.title },
        ...e.condition === undefined ? {} : { condition: e.condition },
        ...e.id === null ? {} : { id: e.id },
        ...e.age === null ? {} : { age: e.age },
        ...e.live ? { live: true } : {}
      })),
      note: all.length === 0 ? "No other folder has work to name since yesterday." : `Other folders' work since yesterday, as the wake's Elsewhere reads it: folders with a session open first, then newest; each one's newest title. A folder with no title was worked in, with nothing to say by title. Recall an id to read it whole.${conditionNote(shown)}`
    }, false);
  }
  leftOff() {
    try {
      return leftOffWords(this.counterpart.readHandoffs(this.scope ?? ""));
    } catch {
      return null;
    }
  }
  handoffsHereTool() {
    const listed = this.counterpart.handoffsHere(this.scope ?? "");
    const after = this.counterpart.sinceNewestHere(this.scope ?? "", this.folderOn());
    const since = after.since.map((s) => ({ id: s.id, ...s.chapter ? { title: s.title } : this.listed(s.id, s.title), ...s.status === null ? {} : { status: s.status }, ...s.chapter ? { chapter: true } : {} }));
    this.emit("mcp.recall.handoffshere", undefined, { total: listed.length });
    return this.result({
      path: "handle",
      reason: "handoffs-here",
      handle: HANDOFFS_HERE_HANDLE,
      total: listed.length,
      ...after.since.length === 0 ? {} : { sinceNewest: since },
      ...after.yesterday.length === 0 ? {} : { yesterdayChapters: after.yesterday },
      handoffs: listed.map((h) => ({
        id: h.id,
        writtenOn: h.writtenOn,
        ...h.session === null ? {} : { session: h.session.slice(0, 8) },
        ...h.model === null ? {} : { model: h.model },
        excerpt: h.excerpt,
        ...h.condition === undefined ? {} : { condition: h.condition },
        daysLeft: h.daysLeft
      })),
      note: listed.length === 0 ? "No live handoff in this folder." : `This folder's live handoffs, newest first. Recall an id to read one whole; retire one whose work is done with session_end's retireHandoff: [id]. daysLeft is the lived days until it stops showing.${conditionNote([...since, ...listed])}`
    }, false);
  }
  updatedField(id) {
    const d = updatedDay(this.counterpart.store, id);
    return d === null ? {} : { updated: d };
  }
  listed(id, title) {
    return listedAs(requestsOf(this.counterpart.store, id), title);
  }
  stillOpenTool(page, routed, closed = NOTHING_CLOSED, modeDefaulted = false) {
    const on = this.folderOn();
    const open = this.counterpart.stillOpen({ scope: this.scope, ...on === undefined ? {} : { exportsFrom: on } }, closed);
    const items = closed.size === 0 ? open.items : open.items.filter((i) => !closed.has(i.id));
    const parked = closed.size === 0 ? open.parked : items.filter((i) => i.parked === true).length;
    const comingUp = closed.size === 0 ? open.comingUp : open.comingUp.filter((i) => !closed.has(i.id));
    const pages = Math.max(1, Math.ceil(items.length / STILL_OPEN_PAGE));
    const at = Math.min(page, pages);
    const shown = items.slice((at - 1) * STILL_OPEN_PAGE, at * STILL_OPEN_PAGE);
    const named = shown.map((i) => this.listed(i.id, i.title));
    const namedNext = at === 1 ? comingUp.map((c) => this.listed(c.id, c.title)) : [];
    this.emit("mcp.recall.stillopen", undefined, { total: items.length, page: at, shown: shown.length, parked, routed });
    const touched = (n) => n === 0 ? "this lived day" : n === 1 ? "1 lived day ago" : `${String(n)} lived days ago`;
    const maybe = mayBeDoneOf(this.counterpart.store);
    const maybeShown = shown.filter((i) => maybe.has(i.id)).length;
    const carried = items.length - parked;
    const parkedNote = parked === 0 ? "" : ` ${carried === 0 ? parked === 1 ? "It is" : "All are" : parked === 1 ? "The last one is" : `The last ${String(parked)} are`} parked (parked: true): open, untouched for ${String(this.counterpart.self.tunables.OPEN_CARRY_DAYS)}+ lived days, so left out of the wake's Still open \u2014 not closed. A touch (opened by id and used, quoted, drawn on, revised) brings one back.`;
    return this.result({
      path: "handle",
      reason: "still-open",
      handle: STILL_OPEN_HANDLE,
      ...this.transcriptsOffered() ? { check: CHECK_LOG_LINE } : {},
      ...routed ? { routed: "a facts question asking what is still open is answered by this handle" } : {},
      ...modeDefaulted ? { modeDefaulted: RECALL_MODE_DEFAULTED } : {},
      total: items.length,
      page: at,
      pages,
      ...parked === 0 ? {} : { parked },
      items: shown.map((i, k) => ({
        id: i.id,
        ...named[k],
        touched: touched(i.livedDaysSinceTouched),
        ...this.updatedField(i.id),
        ...i.reconsidering === true ? { reconsidering: "a core memory being reconsidered: keep or retire it" } : {},
        ...i.date === undefined ? {} : { date: i.date },
        ...i.settlesWhen === undefined || named[k]?.title === CONDITION_LINE ? {} : { settlesWhen: i.settlesWhen },
        ...i.parked === true ? { parked: true } : {},
        ...(() => {
          const m = maybe.get(i.id);
          return m === undefined ? {} : { mayBeDone: m.shows === undefined ? m.why : `${m.why} (${m.shows})` };
        })()
      })),
      ...comingUp.length === 0 || at !== 1 ? {} : {
        comingUp: comingUp.map((c, k) => ({
          id: c.id,
          ...namedNext[k],
          ...c.due === undefined ? {} : { due: c.due },
          ...c.every === undefined ? {} : { every: c.every },
          ...c.overdue === true ? { overdue: true } : {},
          ...c.passed === true ? { passed: true } : {},
          ...c.unconfirmed === true ? { unconfirmed: true } : {},
          ...this.updatedField(c.id)
        }))
      },
      note: (items.length === 0 ? "Nothing is still open." : `${carried === 0 ? `Nothing open is carried in the wake's "Still open" now.` : `What "Still open" carries, in the wake's order: what is live first, newest touched first.`}${at < pages ? ` More on page ${String(at + 1)} (page: ${String(at + 1)}).` : ""} Recall an id to read it whole. A lived day is a day the memory was in use. ${UPDATED_NOTE}`) + parkedNote + (maybeShown === 0 ? "" : ` ${maybeShown === 1 ? "One is" : `${String(maybeShown)} are`} marked mayBeDone: the night thought it may be done but wasn't sure enough to close it, and the memory in brackets is why. If it is done, close it (a write that updates it with unresolved: false); nobody is asked. A question to the owner (status asked) closes only on the owner's answer, never on this mark.`) + (comingUp.length === 0 || at !== 1 ? "" : ` comingUp: what the wake's "Coming up" lists or counts, the overdue first (overdue: true, what someone owes; the longest past its date first), then what passed (passed: true, a dated fact nobody owes), then by date.${open.ahead === undefined ? "" : aheadSaid(open.ahead, true).words}${comingUp.some((c) => c.unconfirmed === true) ? UNCONFIRMED_NOTE : ""}`) + conditionNote([...named, ...namedNext])
    }, false);
  }
  async askQuestion(question, mode, page, modeDefaulted) {
    const embedded = await embedQuestion(this.embedder, question);
    const moved = this.schemaGate("recall");
    if (moved !== null)
      return moved;
    const key = this.seenKey();
    const ctx = {
      counterpart: this.counterpart,
      sessionId: this.session ?? key,
      ...this.scope === undefined ? {} : { scope: this.scope },
      vector: embedded.vector,
      semantic: embedded.semantic,
      asker: "self",
      closed: this.nightClosed()
    };
    let answer;
    let withParts = null;
    let ids;
    let body;
    let row;
    const startedAt = this.nowFn();
    if (mode === "facts") {
      const r = factsRecall({ ...ctx, mayShow: this.mayShowPart() }, question, { page });
      const rendered = renderFactsShown(r);
      answer = rendered.plain;
      if (rendered.text !== rendered.plain)
        withParts = rendered.text;
      ids = [...r.memories.map((m) => m.id), ...rendered.fromBeforeIds];
      body = {
        matched: r.matched,
        page: r.page,
        pages: r.pages,
        ...r.faded > 0 ? { faded: r.faded } : {}
      };
      row = {
        path: "question",
        reason: r.reason,
        semantic: r.semantic,
        considered: r.considered,
        storeSize: r.storeSize,
        expanded: 0,
        blockedBy: r.blockedBy,
        mode,
        matched: r.matched,
        shown: r.memories.length,
        faded: r.faded,
        page: r.page,
        ...r.time === null ? {} : { time: r.time.soft === true ? "soft" : r.time.thin !== undefined ? "thin" : r.fromBefore?.early !== undefined ? "early" : r.fromBefore?.after === true ? "after" : r.fromBefore?.ahead === true ? "told-before" : r.time.anchor?.kind ?? "window" },
        ...r.tail.length === 0 ? {} : { tail: r.tail.map((t) => t.id) }
      };
    } else {
      const r = meaningRecall(ctx, question, { page });
      answer = renderMeaning(r);
      ids = r.shown;
      body = { page: r.page, pages: r.pages, counts: { ...r.counts } };
      row = {
        path: "question",
        reason: r.reason,
        semantic: r.semantic,
        considered: r.counts.moments + r.counts.faded,
        storeSize: 0,
        expanded: 0,
        blockedBy: {},
        mode,
        matched: r.counts.moments,
        shown: ids.length,
        faded: r.counts.faded,
        page: r.page,
        counts: { ...r.counts }
      };
    }
    row = { ...row, elapsedMs: Math.max(0, this.nowFn() - startedAt) };
    const payload = {
      path: "question",
      mode,
      ...modeDefaulted ? { modeDefaulted: RECALL_MODE_DEFAULTED } : {},
      reason: row.reason,
      semantic: row.semantic,
      ...body,
      chars: answer.length,
      answer,
      ids: [...ids]
    };
    const naming = asksAboutDreams(question);
    const readable = this.dreamReadable();
    const candidates = page === 1 && !this.dreamingNow(ctx.sessionId) ? dreamCandidates(this.counterpart, naming, readable) : null;
    const dreams = candidates === null ? [] : nightsForQuestion(this.counterpart, question, ids, (t) => contentWords(t), {
      meaning: await this.dreamMeaning(question, embedded.vector, candidates),
      candidates,
      ...readable === undefined ? {} : { readable }
    });
    const dreamGloss = `${NIGHTS_GLOSS} recall with handle "last dream" reads the newest whole, and a dream's id alone reads that one whole.`;
    const withDreams = (words = answer) => {
      const shown = dreams.map((d) => ({ night: d.night, why: QUESTION_NIGHT_WHY[d.why] }));
      const text = withDreamLines(words, shown, naming);
      return {
        ...payload,
        chars: text.length,
        answer: text,
        nights: shown.map((d) => ({ ...d.night, why: d.why })),
        nightsGloss: dreamGloss
      };
    };
    while (dreams.length > 0) {
      if (wireChars(JSON.stringify(withDreams())) <= this.resultCeilingChars)
        break;
      dreams.pop();
    }
    let shipped = dreams.length > 0 ? withDreams() : payload;
    if (withParts !== null) {
      const more = dreams.length > 0 ? withDreams(withParts) : { ...payload, chars: withParts.length, answer: withParts };
      if (wireChars(JSON.stringify(more)) <= this.resultCeilingChars)
        shipped = more;
    }
    const shippedChars = typeof shipped["chars"] === "number" ? shipped["chars"] : answer.length;
    this.emit("mcp.recall", undefined, {
      path: "question",
      mode,
      reason: row.reason,
      semantic: row.semantic,
      returned: ids.length,
      considered: row.considered,
      chars: shippedChars,
      truncated: false,
      droppedForBudget: 0,
      elapsedMs: row.elapsedMs ?? 0
    });
    const dreamRow = dreams.length === 0 ? row : { ...row, dreams: dreams.map((d) => ({ id: d.night.id, why: d.why, score: d.score })) };
    this.noteRecall(dreamRow, 0, question, false, shipped, ids, key);
    this.markSeen(ids, key);
    this.noteAsked(ids, key, question);
    if (dreams.length === 0)
      return this.resultOnce(shipped, "answer");
    this.emit("mcp.recall.nights", undefined, { dreams: dreams.length, why: dreams.map((d) => d.why).join(",") });
    if (naming) {
      for (const d of dreams)
        if (TOUCHING_WHYS.has(d.why))
          this.noteDreamTouched(d.night.id, "asked");
    }
    return this.resultOnce(shipped, "answer");
  }
  dreamingNow(session) {
    try {
      return this.counterpart.store.dreams({ limit: 5 }).some((d) => d.state === "begun" && d.session === session);
    } catch {
      return false;
    }
  }
  dreamReadable() {
    const on = this.folderOn();
    if (on === undefined)
      return;
    let here;
    try {
      here = canonicalScopePath(this.scope);
    } catch {
      here = this.scope;
    }
    return (scope) => {
      if (scope === null || scope.trim().length === 0)
        return true;
      let there;
      try {
        there = canonicalScopePath(scope);
      } catch {
        there = scope;
      }
      return there === here || on(scope);
    };
  }
  dreamVectors = new Map;
  async dreamMeaning(question, questionVector, candidates) {
    const out = new Map;
    const embedder = this.embedder;
    if (embedder === null)
      return out;
    try {
      if (candidates.length === 0)
        return out;
      let q = questionVector;
      if (asksAboutDreams(question)) {
        const left = dreamlessQuestion(question);
        q = left.length === 0 ? null : await embedder.vector(left);
      }
      if (q === null || q.length === 0)
        return out;
      for (const d of candidates) {
        const key = `${d.id}:${String(d.journal?.length ?? 0)}:${d.title ?? ""}`;
        let vecs = this.dreamVectors.get(key);
        if (vecs === undefined) {
          const made = [];
          for (const text of dreamPassages(d)) {
            const v = await embedder.vector(text);
            if (v !== null && v.length === q.length)
              made.push(v);
          }
          vecs = made;
          if (made.length > 0)
            this.dreamVectors.set(key, vecs);
        }
        let best = Number.NEGATIVE_INFINITY;
        for (const v of vecs)
          best = Math.max(best, cosine(q, v));
        if (Number.isFinite(best))
          out.set(d.id, best);
      }
    } catch {
      return out;
    }
    return out;
  }
  noteDreamTouched(id, how) {
    this.telemetry(() => {
      noteDreamRecalled(this.counterpart.store, this.observer, id, how);
    });
  }
  noteAsked(ids, key, question) {
    if (ids.length === 0 || this.observer)
      return;
    const session = key ?? this.seenKey();
    if (session === UNBOUND_SESSION)
      return;
    this.telemetry(() => {
      this.counterpart.noteAsked(session, ids, question === undefined ? {} : { question });
    });
  }
  noteRecall(row, askedIds, question, handleResolved, payload, delivered, session, fromIndex = {}) {
    if (this.observer)
      return;
    const byAddress = row.path === "handle";
    const shown = row.shown ?? 0;
    const listed = row.tail === undefined ? null : boundedIds(row.tail);
    this.telemetry(() => {
      this.counterpart.noteAdapterEvent(MCP_RECALL_EVENT, {
        ...session === UNBOUND_SESSION ? {} : { session },
        path: row.path,
        reason: row.reason,
        ...row.mode === undefined ? {} : { mode: row.mode },
        queryChars: typeof question === "string" ? question.trim().length : 0,
        askedIds,
        handleResolved,
        semantic: row.semantic,
        surfaced: byAddress ? 0 : shown,
        expanded: byAddress ? row.expanded : 0,
        ...row.nights === undefined ? {} : { nights: row.nights },
        ...row.dreams === undefined ? {} : { dreams: row.dreams },
        ...row.matched === undefined ? {} : { matched: row.matched },
        ...row.faded === undefined ? {} : { faded: row.faded },
        ...row.page === undefined ? {} : { page: row.page },
        ...row.time === undefined ? {} : { time: row.time },
        ...row.counts === undefined ? {} : { counts: row.counts },
        ...row.elapsedMs === undefined ? {} : { elapsedMs: row.elapsedMs },
        considered: row.considered,
        storeSize: row.storeSize,
        chars: payload["chars"] ?? 0,
        truncated: payload["truncated"] === true,
        droppedForBudget: 0,
        blockedBy: row.blockedBy,
        ...Object.keys(fromIndex).length > 0 ? { fromIndex } : {},
        ...boundedIds(delivered),
        ...listed === null || listed.idCount === 0 ? {} : { tail: listed.idCount, tailIds: listed.ids }
      });
    });
  }
  noteHandleResolution(handle, result) {
    if (this.observer)
      return false;
    if (typeof handle !== "string" || handle.trim().length === 0)
      return false;
    if (result.path !== "handle")
      return false;
    const reached = resolvedIdOf(result);
    if (reached === undefined)
      return false;
    const id = reached === null ? null : creditTargetOf(this.counterpart.store, reached);
    const written = recordHandleResolution(this.registryDir, {
      handle,
      id,
      scope: this.scope,
      at: this.nowFn()
    });
    return written && id !== null;
  }
  noteIdResolutions(result) {
    if (this.observer || result.path !== "handle" || result.perId === undefined)
      return 0;
    let n = 0;
    for (const p of result.perId) {
      if (p.credits === undefined)
        continue;
      if (recordHandleResolution(this.registryDir, { handle: p.id, id: p.credits, scope: this.scope, at: this.nowFn() }))
        n += 1;
    }
    return n;
  }
  lookupsFromIndex(delivered) {
    let counted = {};
    if (this.observer)
      return counted;
    this.telemetry(() => {
      counted = noteLookups(this.counterpart.store, delivered);
    });
    return counted;
  }
  recallPayload(result, part = 1) {
    const bounded = boundById(result.memories, part);
    const lastPart = Math.max(1, ...bounded.memories.map((m) => m.parts ?? 1));
    let wire2 = bounded.memories.reduce((n, m) => n + 2 * wireChars(JSON.stringify(m, null, 2)), 0);
    const nights = [];
    const nightsWaiting = [];
    for (const n of result.nights ?? []) {
      const cost = 2 * wireChars(JSON.stringify(n, null, 2));
      const shipped = bounded.memories.length + nights.length > 0;
      if (nightsWaiting.length > 0 || shipped && wire2 + cost > RECALL_ID_RESULT_CHARS) {
        nightsWaiting.push(n.id);
        continue;
      }
      wire2 += cost;
      nights.push(n);
    }
    for (const n of nights)
      if (n.kind === "dream")
        this.noteDreamTouched(n.id, "read");
    const waiting = [...bounded.waiting ?? [], ...nightsWaiting];
    return {
      path: result.path,
      reason: result.reason,
      semantic: result.semantic,
      considered: result.considered,
      storeSize: result.storeSize,
      returned: bounded.memories.length,
      chars: bounded.chars,
      truncated: bounded.truncated,
      ...bounded.truncated ? {
        budget: `By id, a body comes in parts of ${RECALL_BODY_CHARS} characters ("part" of "parts" on each; bodyChars is the whole length).${part < lastPart ? ` Ask again with the same ids and part: ${String(part + 1)} for the next.` : " That was the last part."}`
      } : {},
      ...waiting.length > 0 ? {
        waiting,
        more: `No room for ${String(waiting.length)} of the ids in one result: ask again with ids: [${waiting.join(", ")}].`
      } : {},
      ...result.ambiguous.length > 0 ? { ambiguous: [...result.ambiguous] } : {},
      ...result.perId === undefined ? {} : { perId: result.perId.map((p) => ({ id: p.id, reason: p.reason })) },
      ...result.reason === "ids-too-many" ? { refused: `At most ${RECALL_MAX_IDS} ids per call. Effort is not enumeration.` } : {},
      ...result.reason === "handle-unknown" && result.nightAsked !== undefined ? { notFound: `No ${result.nightAsked} by that id in this memory. The console's read-only \`counterparts night\` lists the recent ones.` } : {},
      ...nights.length > 0 ? { nights: nights.map((n) => ({ ...n })), nightsGloss: NIGHTS_GLOSS } : {},
      ...result.reason === "closed-to-the-night" ? { refused: "That was written in a folder that doesn't export, so the night doesn't read it." } : {},
      ...result.reason === "both-arguments" ? { refused: "One kind of ask per call: a question (with a mode), ids, or a handle." } : {},
      ...result.reason === "no-argument" ? { refused: `Send a question (${RECALL_MODE_WORDS}), or ids, or a handle.` } : {},
      memories: bounded.memories.map((m) => ({ ...m })),
      ...bounded.memories.some((m) => m.journal) ? { journal: JOURNAL_GLOSS } : {}
    };
  }
  wakeTool(args = {}) {
    return this.composeChatWake(args, false).result;
  }
  hookWake(opts = {}) {
    const none = () => false;
    const nothing = { share: false, pointer: false };
    const shut = this.hookPlaceShut();
    if (shut !== null)
      return { result: shut, commit: none, later: nothing };
    const stale = this.schemaGate("wake");
    if (stale !== null)
      return { result: stale, commit: none, later: nothing };
    if (!this.desktop)
      return { result: this.refuse("wake", "unknown-tool", { tool: "wake" }), commit: none, later: nothing };
    const { result, commits, later } = this.composeChatWake({}, true, opts.fitBytes);
    let done = false;
    const commit = () => {
      if (done || this.hookPlaceShut() !== null)
        return false;
      done = true;
      for (const c of commits) {
        try {
          c();
        } catch {}
      }
      this.emit("mcp.wake.committed", undefined, { marks: commits.length });
      return true;
    };
    return { result: this.withinCeiling("wake", {}, result), commit, later };
  }
  hookPlaceShut() {
    const verdict = this.scopeVerdict();
    if (stanceOfMode(verdict.mode) === "off")
      return this.refuseScopeOff("wake", verdict);
    const read = this.scopesFile === null ? null : readScopes(this.scopesFile);
    if (read === null || read.error === null && read.refused.length === 0)
      return null;
    return this.refuse("wake", "folder-setting-unreadable", { detail: "Counterparts' memory setting couldn't be read, so no memories were loaded here." });
  }
  residentWake(opts = {}) {
    const stale = this.schemaGate("wake");
    if (stale !== null)
      return stale;
    if (!this.desktop)
      return this.refuse("wake", "unknown-tool", { tool: "wake" });
    return this.withinCeiling("wake", {}, this.composeChatWake(opts.night === true ? { night: true } : {}, false, undefined, true).result);
  }
  residentSessionEnd(sessionId) {
    if (this.observer || !/^[0-9a-f-]{36}$/.test(sessionId))
      return;
    try {
      this.lifecycle().noteSession("end", { sessionId, scope: this.scope, at: localDate(this.nowFn(), this.counterpart.store.zone()) });
    } catch {}
  }
  composeChatWake(args, defer, fitBytes, code = false) {
    const commits = [];
    if (this.observer)
      return { result: this.standDown("wake"), commits, later: { share: false, pointer: false } };
    const night = args["night"] === true;
    const lc = this.lifecycle();
    const store = this.counterpart.store;
    const now = this.nowFn();
    if (!night) {
      try {
        beginServerMade(store);
      } catch {}
    }
    const said = (this.env["CLAUDE_CODE_SESSION_ATTENDED"] ?? "").trim().toLowerCase();
    const nobody = ["0", "false"].includes(said);
    const input = {
      sessionId: randomUUID(),
      scope: this.scope,
      at: localDate(now, store.zone()),
      ...night ? { nightRun: true } : {},
      ...nobody ? { attended: false } : {}
    };
    lc.noteSession("start", input);
    this.woken.add(input.sessionId);
    const chatGpt = !code && !defer && this.wokenHost() === CHATGPT_HOST;
    const composeInput = { ...input, ...this.nights === "host" && !code || chatGpt ? { withoutHandoffs: true } : {}, ...defer ? { deferStillOpen: true } : {} };
    if (this.host === CLAUDE_AI_HOST && this.lifecycleOpts.config?.injectionBudgetBytes === undefined && input.at !== undefined) {
      const caught = this.counterpart.catchUpWake(input.at, this.keepsWakeFresh);
      if (caught !== null)
        this.emit(caught.triggers.includes("day") ? "mcp.wake.day-caught-up" : "mcp.wake.caught-up", undefined, { reason: caught.reason, bytes: caught.bytes });
    }
    const ownFolder = this.host === LOCAL_APP_HOST;
    const set = this.lifecycleOpts.config?.injectionBudgetBytes;
    const budget = ownFolder ? wakeShown(store)?.ceiling ?? set ?? CLAUDE_CODE_BUDGET_BYTES : set;
    let woke = lc.composeWake(composeInput, budget, () => [lc.onboardingMarker(input)]);
    if (ownFolder && woke.reason !== "absent" && woke.shape?.assembled !== true)
      woke = { ...woke, text: LOCAL_APP_NO_BRIEFING, tagged: false };
    const fresh = newMemoryLine(store);
    const plainer = fresh !== null ? "" : ownFolder ? LOCAL_APP_NO_BRIEFING : BOOTSTRAP;
    const wokeText = woke.reason === "absent" ? woke.text.replace(BOOTSTRAP, () => plainer) : woke.text;
    const stillOpenShown = () => lc.noteStillOpenShownFor(input, woke);
    const cardsShown = () => lc.noteStartCardsFor(input, woke);
    if (defer)
      commits.push(stillOpenShown, cardsShown);
    const attended = ["1", "true"].includes((this.env["CLAUDE_CODE_SESSION_ATTENDED"] ?? "").trim().toLowerCase());
    const plain = lc.plainFor(input, { cross: attended && !night });
    const told = defer ? plain.due : lc.claimPlain(input, plain.due);
    if (defer && plain.due.length > 0)
      commits.push(() => void lc.claimPlain(input, plain.due));
    const spawn = lc.spawnWorker(input);
    const claudeAi = this.host === CLAUDE_AI_HOST;
    const dream = claudeAi || night || defer || code ? null : this.wakeDreamLine(input);
    const noChain = !defer && runsNoNightChain(this.callClient === undefined ? this.clientName : this.callClient);
    const unknown = !noChain && !defer && this.callUnknownConnection && this.noNightChainSeen();
    const firstChat = claudeAi && !night && !code && this.nights === "first-chat";
    if (unknown && firstChat)
      this.quietUnknownNight(input);
    const nightLine = firstChat && !unknown ? this.claudeAiNight(input, defer ? commits : null, noChain) : null;
    const share = night || defer || code ? null : this.wakeShareLine(input);
    const notices = [this.wakeUpdateLine(), this.wakeDoctorLine(night), night ? null : this.wakeHeldLine()].filter((l) => l !== null);
    const head = `Counterparts session for this chat: ${input.sessionId}. Pass session: ${input.sessionId} on session_end, chapter, dream and reflect in this chat.`;
    const tags = tagLead(woke.tags ?? [lc.onboardingMarker(input)], woke.text, woke.tagged === true);
    const lead = [lc.nowLine(), ...fresh === null ? [] : [fresh], ...ONE_TAG_LINE ? [] : [tags.trimEnd()], ...told.map((r) => plainContextLine(r))].join(`
`);
    const meet = lc.onboardingLine(input);
    if (meet !== null) {
      if (defer)
        commits.push(() => meet.commit());
      else
        meet.commit();
    }
    const parts = {
      session: input.sessionId,
      feelings: night || defer ? null : CHAT_FEELINGS_LINE,
      share: share === null ? [] : [share],
      lead,
      wake: `${ONE_TAG_LINE ? tags : ""}${woke.text}`,
      sameYou: sameYouLine(this.counterpart.ownerDisplayName(), []),
      leftOff: chatGpt && !night && this.nights !== "host" ? this.leftOff() : null,
      notices,
      night: nightLine,
      meet: meet === null ? null : meet.text
    };
    let fitted = null;
    if (defer && fitBytes !== undefined && claudeAi) {
      fitted = fitClaudeAiWake(parts, fitBytes);
      const cards = woke.cards?.block ?? "";
      if (cards !== "" && (fitted.cut || fitted.dropped.size > 0)) {
        fitted = fitClaudeAiWake({ ...parts, wake: parts.wake.replace(`${cards}

`, () => "") }, fitBytes);
        commits.splice(commits.indexOf(cardsShown), 1);
      }
      if (fitted.cut)
        commits.length = 0;
      else if (!fitted.threadsShown && commits.includes(stillOpenShown))
        commits.splice(commits.indexOf(stillOpenShown), 1);
    }
    const composed = code ? [`${[lc.nowLine(), ...ONE_TAG_LINE ? [] : [tags.trimEnd()], ...notices, ...told.map((r) => plainContextLine(r))].join(`
`)}
${ONE_TAG_LINE ? tags : ""}${woke.text}`.trimEnd(), ...meet === null ? [] : [meet.text]].join(`

`) : claudeAi ? fitted?.text ?? claudeAiWakeText(parts) : [
      head,
      ...share === null ? [] : [share],
      `${lead}
${ONE_TAG_LINE ? tags : ""}${wokeText}`.trimEnd(),
      ...notices.length === 0 ? [] : [notices.join(`
`)],
      ...dream === null ? [] : [`${dream}
${chatWordsFor(this.host).dreamNote}`.trimEnd()],
      ...meet === null ? [] : [meet.text]
    ].join(`

`);
    const cutHere = defer && fitBytes !== undefined && !claudeAi && hookBytes(composed) > fitBytes;
    if (cutHere)
      commits.length = 0;
    const body = cutHere && fitBytes !== undefined ? cutToFit(composed, fitBytes) : composed;
    const pointer = defer || code || chatGpt || this.host === LOCAL_APP_HOST ? "" : lc.deliverWriteUpAsk(input, Buffer.byteLength(body, "utf8"), {
      limit: TUNABLES.TOOL_RESULT_CHARS,
      label: "wake"
    });
    const text = pointer.length === 0 ? body : `${body}

${pointer}`;
    const later = defer && !night ? { share: this.wakeSharePending(input), pointer: lc.writeUpPointerMayBeDue(input) } : { share: false, pointer: false };
    try {
      if (this.host === DESKTOP_HOST)
        store.setMeta(DESKTOP_WAKE_KEY, String(now));
    } catch {}
    this.emit("mcp.wake", input.sessionId, {
      ok: woke.ok,
      reason: woke.reason,
      bytes: Buffer.byteLength(text, "utf8"),
      plain: told.length,
      spawned: spawn.started,
      dream: dream !== null || nightLine !== null && !noChain,
      share: share !== null,
      night,
      notices: notices.length,
      pointer: pointer.length > 0,
      ...defer ? { deferred: commits.length, later: (later.share ? 1 : 0) + (later.pointer ? 2 : 0) } : {},
      ...defer && fitBytes !== undefined ? { trimmed: fitted?.dropped.size ?? 0, cut: fitted?.cut === true || cutHere } : {}
    });
    const payload = {
      session: input.sessionId,
      ...this.host === CLAUDE_AI_HOST ? {} : { scope: this.scope },
      host: this.wokenHost(),
      wake: text
    };
    return { result: { content: [{ type: "text", text }], structuredContent: payload }, commits, later };
  }
  wakeSharePending(input) {
    if (this.observer)
      return false;
    try {
      if (this.shareIsClaudes())
        return false;
      const pending = this.counterpart.reflections.pendingShare({ session: input.sessionId });
      if (pending === null)
        return false;
      const record = pending.session === null ? null : readSession(this.registryDir, pending.session);
      return reflectorDone(record, this.nowFn(), this.sessionTtlMs);
    } catch {
      return false;
    }
  }
  shareIsClaudes() {
    return this.host === LOCAL_APP_HOST && this.claudeWasHereLately();
  }
  wakeShareLine(input) {
    if (this.observer)
      return null;
    try {
      if (this.shareIsClaudes()) {
        this.emit("mcp.wake.share", input.sessionId, { carried: false, reason: "claudes" });
        return null;
      }
      const reflections = this.counterpart.reflections;
      const pending = reflections.pendingShare({ session: input.sessionId });
      if (pending === null)
        return null;
      const record = pending.session === null ? null : readSession(this.registryDir, pending.session);
      if (!reflectorDone(record, this.nowFn(), this.sessionTtlMs)) {
        this.emit("mcp.wake.share", input.sessionId, { reflection: pending.id, carried: false, reason: "reflector-live" });
        return null;
      }
      const line = reflections.carryLine({ session: input.sessionId, reflection: pending.id });
      this.emit("mcp.wake.share", input.sessionId, { reflection: pending.id, carried: line !== null });
      return line;
    } catch {
      return null;
    }
  }
  noNightChainSeen() {
    try {
      return this.counterpart.store.getMeta(NO_NIGHT_CHAIN_SEEN_KEY) !== undefined;
    } catch {
      return false;
    }
  }
  quietUnknownNight(input) {
    if (this.observer || input.at === undefined)
      return;
    try {
      const offer = this.counterpart.dreams.offer({ at: input.at, session: input.sessionId });
      if (offer !== null && offer.setting !== "off")
        this.emit("mcp.wake.dream", input.sessionId, { told: false, reason: "unknown-connection" });
    } catch {}
  }
  claudeAiNight(input, deferTo = null, noChain = false) {
    if (this.observer || input.at === undefined)
      return null;
    try {
      const store = this.counterpart.store;
      if (meetState(store) === "not_started" && lastOffer(store) === null)
        return null;
      const dreams = this.counterpart.dreams;
      const offer = dreams.offer({ at: input.at, session: input.sessionId });
      if (offer === null || offer.setting === "off")
        return null;
      if (noChain) {
        this.emit("mcp.wake.dream", input.sessionId, { told: false, reason: "client-no-chain", setting: offer.headless ? "auto" : "ask" });
        return NO_CHAIN_NIGHT_LINE;
      }
      if (deferTo !== null)
        deferTo.push(() => void dreams.claimOffer(offer));
      else if (!dreams.claimOffer(offer)) {
        this.emit("mcp.wake.dream", input.sessionId, { told: false, reason: "claimed-elsewhere" });
        return null;
      }
      const setting = offer.headless ? "auto" : "ask";
      this.emit("mcp.wake.dream", input.sessionId, { told: true, state: offer.state, setting, firstChat: true, reflects: offer.reflects !== null });
      return claudeAiNightLine({ setting, reflects: offer.reflects, who: this.counterpart.ownerDisplayName() ?? "the person" });
    } catch {
      return null;
    }
  }
  wakeDreamLine(input) {
    if (this.observer || input.at === undefined)
      return null;
    try {
      const dreams = this.counterpart.dreams;
      if (this.host === LOCAL_APP_HOST && (dreams.setting() === "auto" || this.claudeWasHereLately())) {
        this.emit("mcp.wake.dream", undefined, { left: "claude" });
        return null;
      }
      const offer = dreams.offer({ at: input.at, session: input.sessionId });
      if (offer === null)
        return null;
      if (offer.headless) {
        this.emit("mcp.wake.dream", undefined, { left: "headless" });
        return null;
      }
      if (!dreams.claimOffer(offer))
        return null;
      this.emit("mcp.wake.dream", undefined, { told: true, state: offer.state });
      if (this.host === LOCAL_APP_HOST)
        return localAppDreamLine({ session: input.sessionId, reflects: offer.reflects, who: this.counterpart.ownerDisplayName() ?? "the person" });
      return offer.context;
    } catch {
      return null;
    }
  }
  claudeWasHereLately() {
    const since = this.nowFn() - SESSION_PRUNE_MS;
    return listSessions(this.registryDir).some((r) => [DEFAULT_HOST, DESKTOP_HOST].includes(hostOf(r)) && Math.max(r.lastBoundaryAt, r.endedAt ?? 0) >= since && !r.sessionId.startsWith(NIGHT_RUNNER_PREFIX) && !NON_INTERACTIVE_ENTRYPOINTS.has(r.entrypoint ?? ""));
  }
  wakeUpdateLine() {
    return this.updateReading()?.line ?? null;
  }
  updateReading() {
    try {
      const loaded = this.identity?.build.version ?? installedVersion();
      if (loaded === null)
        return null;
      const onDisk = this.manifestVersion();
      if (onDisk !== null && loaded !== onDisk) {
        const stamp = (version) => ({ ...installedBuild(), version });
        const older = serverIsNewer(stamp(loaded), stamp(onDisk));
        return { line: `Counterparts was ${older ? "changed to an older version" : "updated"}. ${wordingFor(this.host).reconnect}`, reconnect: true };
      }
      let wrote = null;
      try {
        wrote = this.counterpart.store.getMeta(WAKE_BUILD_KEY) ?? null;
      } catch {
        return null;
      }
      if (!versionNewer(wrote, loaded))
        return null;
      if (this.host === DEFAULT_HOST && this.install !== "npm") {
        const route = this.newerStoreRoute();
        const step = newerStoreRemedy({ ...route, who: "server", host: this.host });
        return {
          line: `A newer version of Counterparts (${String(wrote)}) has written this memory; this window still runs ${loaded}. To use it here, ${step}.`,
          reconnect: true
        };
      }
      return {
        line: `A newer Counterparts (${String(wrote)}), installed somewhere else, has written this memory store; this server is ${loaded}.`,
        reconnect: false
      };
    } catch {
      return null;
    }
  }
  withUpdateNotice(name, result) {
    if (name === "wake")
      return result;
    const reading = this.updateReading();
    if (reading === null)
      return result;
    this.emit("mcp.update.noticed", undefined, { tool: name, reconnect: reading.reconnect });
    const said = reading.reconnect ? `${reading.line} Until then this server runs the version it started with, and it ignores anything newer, such as a field added to a tool since.` : `${reading.line} It ignores anything newer, such as a field added to a tool since; updating this install is what brings it level.`;
    return this.result({ ...result.structuredContent, updated: said }, result.isError === true);
  }
  denied(id) {
    try {
      return this.counterpart.store.deniedIds().includes(id);
    } catch {
      return false;
    }
  }
  nightUnderWay() {
    try {
      return this.counterpart.dreams.busyAnywhere() || this.counterpart.reflections.busyAnywhere();
    } catch {
      return false;
    }
  }
  heldNotices = new Map;
  noteHeld(id, title) {
    const key = this.seenKey();
    const list = (this.heldNotices.get(key) ?? []).filter((n) => n.id !== id);
    list.push({ id, title });
    this.heldNotices.set(key, list);
  }
  dropHeldNotice(id) {
    for (const [key, list] of this.heldNotices) {
      const kept = list.filter((n) => n.id !== id);
      if (kept.length === 0)
        this.heldNotices.delete(key);
      else
        this.heldNotices.set(key, kept);
    }
  }
  withHeldNotice(res) {
    try {
      const key = this.seenKey();
      const list = this.heldNotices.get(key);
      if (list === undefined || list.length === 0)
        return res;
      const body = res.structuredContent;
      if (body === undefined)
        return res;
      this.heldNotices.delete(key);
      const store = this.counterpart.store;
      const lines = list.filter((n) => store.isHeld(n.id)).map((n) => `held for removal: "${n.title}" \xB7 undo within 24h: ${this.host === CLAUDE_AI_HOST ? "delete_memory with" : "remember with remove:"} {id: "${n.id}", undo: true}`);
      if (lines.length === 0)
        return res;
      const content = res.content ?? [];
      return { ...res, content: [...content, { type: "text", text: lines.join(`
`) }], structuredContent: { ...body, heldForRemoval: lines } };
    } catch {
      return res;
    }
  }
  wakeHeldLine() {
    try {
      return heldWakeLine(heldList(this.counterpart.store).length);
    } catch {
      return null;
    }
  }
  deletedSince(at) {
    const store = this.counterpart.store;
    const holds = store.pendingHolds().filter((h) => h.at >= at);
    if (holds.length === 0)
      return false;
    const { shown } = this.shownToCaller();
    if (!this.desktop)
      for (const id of this.seenBySession.get(UNBOUND_SESSION) ?? [])
        shown.add(id);
    const recent = store.now() - JUST_DELETED_MS;
    return holds.some((h) => shown.has(h.id) || h.at >= recent);
  }
  deletedTool() {
    const store = this.counterpart.store;
    const zone = store.zone();
    const items = heldList(store);
    const unnamed = items.filter((i) => i.title === null).map((i) => i.id);
    this.markSeen(items.filter((i) => i.title !== null).map((i) => i.id));
    if (unnamed.length > 0)
      this.giveIds([], unnamed);
    this.emit("mcp.recall.deleted", undefined, { total: items.length });
    return this.result({
      path: "handle",
      reason: "deleted",
      handle: DELETED_HANDLE,
      total: items.length,
      items: items.map((i) => ({ id: i.id, ...i.title === null ? {} : { title: i.title }, deleted: localDate(i.heldAt, zone), erasedAfter: new Date(i.erasableAt).toISOString() })),
      note: items.length === 0 ? "Nothing deleted in chat is waiting to be erased." : `Each is hidden, and erased once its time passes. ${this.host === CLAUDE_AI_HOST ? "delete_memory with" : "remember with remove:"} {id, undo: true} brings one back before then.${unnamed.length === 0 ? "" : " One with no title here wasn't named when it was deleted: give its dates, and don't open or describe it."}`
    }, false);
  }
  setDownTool() {
    const store = this.counterpart.store;
    const rows = readSetDowns(store, SET_DOWN_LIMITS.LISTED);
    const page = this.counterpart.self.page()?.body ?? null;
    const prepared = page === null ? null : preparePage(page);
    this.markSeen(rows.map((r) => r.id));
    this.emit("mcp.recall.set_down", undefined, { total: rows.length });
    return this.result({
      path: "handle",
      reason: "set-down",
      handle: SET_DOWN_HANDLE,
      total: rows.length,
      items: rows.map((r) => ({
        id: r.id,
        line: r.line,
        why: r.why,
        date: r.date,
        named: r.named,
        ...r.section.length === 0 ? {} : { section: r.section },
        leftVersion: r.from,
        ...r.lines === undefined ? {} : { lines: r.lines },
        ...r.quiet === true ? { quiet: true } : {},
        ...prepared !== null && lineOnPage(r.line, prepared) ? { onPageAgain: true } : {}
      })),
      note: rows.length === 0 ? "The page has set nothing down yet." : "Lines the nightly page writers took out of the page, newest first: each kept as a memory, word for word. named: false means the writer did not account for it and the engine's diff caught it; quiet means it may only have been reworded (or it holds the lines past one write's cap, in lines), so the wake didn't quote it. One that holds again can go back on the page."
    }, false);
  }
  wakeDoctorLine(night) {
    try {
      return this.wakeNotice?.({ night }) ?? null;
    } catch {
      return null;
    }
  }
  statusTool() {
    if (this.observer)
      return this.standDown("status");
    const census = this.census();
    this.emit("mcp.status", undefined, {
      live: census["live"],
      removed: census["removed"]["count"]
    });
    return this.result(census, false);
  }
  census() {
    const store = this.counterpart.store;
    const kinds = ["self", "person", "entity", "skill", "place", "fact"];
    const bands = ["episodic", "semantic", "identity"];
    const denied = new Set(store.deniedIds());
    const created = {};
    const exited = {};
    const replaced = {};
    const byBand = {};
    let live = 0;
    let archived = 0;
    let superseded = 0;
    let journal = 0;
    for (const kind of kinds) {
      const ids = store.list({ kind });
      let born = 0;
      let gone = 0;
      let swapped = 0;
      for (const id of ids) {
        const row = store.row(id);
        if (row === undefined)
          continue;
        if (row.type === "episode") {
          if (row.archived === 0 && !denied.has(id))
            journal += 1;
          continue;
        }
        if (earlierHandoffOf(row) !== null)
          continue;
        born += 1;
        if (denied.has(id)) {
          gone += 1;
          continue;
        }
        if (row.archived === 1) {
          archived += 1;
          if (this.counterpart.leftAs(row.archived_reason, row.superseded_by !== null) === "replaced")
            swapped += 1;
          else
            gone += 1;
          continue;
        }
        if (row.superseded_by !== null) {
          swapped += 1;
          superseded += 1;
          continue;
        }
        live += 1;
        byBand[row.band] = (byBand[row.band] ?? 0) + 1;
      }
      created[kind] = born;
      exited[kind] = gone;
      replaced[kind] = swapped;
    }
    for (const band of bands)
      byBand[band] = byBand[band] ?? 0;
    const dates = new Set;
    const removedKinds = {};
    const removedIds = new Set;
    for (const row of store.removalRecord()) {
      if (row.stage !== "complete")
        continue;
      const removed = store.row(row.memory_id);
      const of = removed === undefined ? null : earlierHandoffOf(removed);
      if (of !== null && denied.has(of))
        continue;
      removedIds.add(row.memory_id);
      dates.add(localDate(row.at, store.zone()));
      const kind = removed?.kind ?? "unknown";
      removedKinds[kind] = (removedKinds[kind] ?? 0) + 1;
    }
    return {
      live,
      archived,
      superseded,
      journal,
      byKind: created,
      byBand,
      symmetry: { created, exited, replaced },
      removed: {
        count: removedIds.size,
        kinds: removedKinds,
        dates: [...dates].sort(),
        note: "Counts, kinds and dates only. No ids, no bodies, no hashes."
      },
      counts: "Every number above is MEMORIES. `journal` is the first-person episodes those memories were made from: it is the source, not a memory, and it neither decays nor is pruned. In `symmetry`, `exited` is only what left for good (let go, or removed); `replaced` is what a newer reading carries (a revision, a merge, a journal copy rebuilt when its chapter grew) \u2014 nothing there was forgotten.",
      clock: {
        livedDay: store.livedDay(),
        lastActiveDate: store.getMeta("lastActiveDate") ?? null
      },
      openItems: {
        ...openSettlesCounts(store),
        parked: this.parkedCount(),
        note: `Open items (unresolved), carried or not: how many name what would settle them (settlesWhen), how many have only a date (eventDate), and how many have neither. parked: untouched for ${String(this.counterpart.self.tunables.OPEN_CARRY_DAYS)}+ lived days with no date still to come and no settlesWhen, so left out of the wake's Still open \u2014 not closed; recall "still open" lists them last.`
      },
      stance: { observer: this.observer }
    };
  }
  sessionEndTool(args) {
    return sessionEndTool(this, args);
  }
  depositEntries(raw, session, cover, scope, writeUp, check) {
    return depositEntries(this, raw, session, cover, scope, writeUp, check);
  }
  writeUpField(args, extra) {
    return writeUpField(this, args, extra);
  }
  drewOnField(raw, via) {
    return drewOnField(this, raw, via);
  }
  ratedField(raw, drewOn) {
    return ratedField(this, raw, drewOn);
  }
  writeHandoffField(raw) {
    return writeHandoffField(this, raw);
  }
  unnamedHandoffField(raw) {
    return unnamedHandoffField(this, raw);
  }
  retireHandoffField(raw, justWritten = null) {
    return retireHandoffField(this, raw, justWritten);
  }
  chapterTool(args) {
    return chapterTool(this, args);
  }
  dreamTool(args) {
    return dreamTool(this, args);
  }
  reflectTool(args) {
    return reflectTool(this, args);
  }
  selfPageTool(args) {
    return selfPageTool(this, args);
  }
  selfPageRead() {
    return selfPageRead(this);
  }
  bindForPageWriter(claimed) {
    return bindForPageWriter(this, claimed);
  }
  today() {
    return todayIn(this.counterpart.store.zone(), this.nowFn());
  }
  sessionModel(session = this.session) {
    if (session === null || !isKnownSession(session))
      return;
    try {
      return readSession(this.registryDir, session)?.model;
    } catch {
      return;
    }
  }
  hostSession() {
    if (this.desktop || this.identity === null || claudeCodeEnvMarker(this.env) === null)
      return null;
    const found = sessionOfHost(this.registryDir, {
      hostPid: this.identity.hostPid,
      scope: this.scope,
      now: this.nowFn(),
      launchedAt: this.identity.startedAt,
      ttlMs: this.sessionTtlMs
    });
    this.emit("mcp.session.host", found ?? undefined, { matched: found !== null });
    return found;
  }
  corroborate(claimed) {
    const record = readSession(this.registryDir, claimed);
    if (record === null)
      return false;
    if (!isLive(record, this.nowFn(), this.sessionTtlMs) || !this.mayBeMine(record))
      return false;
    return sameScope(record.scope, this.scope);
  }
  mayBeMine(record) {
    return hostOf(record) === LOCAL_APP_HOST === (this.host === LOCAL_APP_HOST);
  }
  pageWriterMark(claimedSession) {
    try {
      const night = claimedSession === null ? null : this.counterpart.nightClaimFor(claimedSession);
      if (night !== null)
        return { about: night.about, mode: night.mode };
      const about = this.pageWriterClaim(claimedSession);
      if (about === null)
        return null;
      const open = this.counterpart.pageWriterRuns({ about }).find((r) => r.outcome === "asked" || r.outcome === "started");
      if (open === undefined || !this.counterpart.pageWriterClaimOpen(about))
        return null;
      return { about, mode: open.mode };
    } catch {
      return null;
    }
  }
  pageWriterClaim(claimedSession) {
    const id = claimedSession ?? this.session;
    if (id === null)
      return null;
    const about = readSession(this.registryDir, id)?.pageWriterFor;
    return about === undefined || about.length === 0 ? null : about;
  }
  requireBoundSession(claimed, tool) {
    const bound = this.session;
    if (bound !== null) {
      if (claimed !== undefined && claimed !== bound) {
        this.emit("mcp.session.mismatch", undefined, {
          bound: true,
          source: this.launchedSession !== null ? "launch" : "registry"
        });
        return this.refuse(tool, "session-mismatch", {
          detail: "This server is already bound to a different session, for the life of the process. A dump belongs to the session that lived it."
        });
      }
      return null;
    }
    if (this.desktop) {
      const why = this.callRefusal ?? { reason: "session-required", detail: chatWordsFor(this.host).noSession };
      this.emit("mcp.session.unbound", undefined, { reason: why.reason, host: this.host });
      return this.refuse(tool, why.reason, { detail: why.detail });
    }
    if (typeof claimed !== "string" || claimed.length === 0) {
      this.emit("mcp.session.unbound", undefined, { reason: "no-claim" });
      return this.refuse(tool, "session-required", {
        detail: "This server was launched without a session. Pass `session` \u2014 the session id the end-of-session ask named \u2014 and it will bind to it."
      });
    }
    const record = readSession(this.registryDir, claimed);
    if (record === null || !this.mayBeMine(record)) {
      this.emit("mcp.session.unbound", undefined, { reason: "unknown" });
      return this.refuse(tool, "session-unknown", {
        detail: "No live session by that id has been recorded by this host's hooks. Use the id the end-of-session ask named, exactly."
      });
    }
    if (!isLive(record, this.nowFn(), this.sessionTtlMs)) {
      this.emit("mcp.session.unbound", undefined, {
        reason: record.endedAt === null ? "stale" : "ended"
      });
      return this.refuse(tool, "session-not-live", {
        detail: "That session has ended or has been silent too long to still be writing its own day. Its memories belong to the sweep now."
      });
    }
    if (!sameScope(record.scope, this.scope)) {
      this.emit("mcp.session.unbound", undefined, { reason: "scope-mismatch" });
      return this.refuse(tool, "scope-mismatch", {
        detail: "That session is running in a different project than this server. A dump belongs to the project that lived it."
      });
    }
    this.lazySession = claimed;
    this.emit("mcp.session.bound", claimed, { source: "registry", scope: this.scope });
    return null;
  }
  carryFeelings(deposit) {
    if (!deposit.deposited || deposit.memoryId === null)
      return {};
    const r = deposit.revision;
    const settle = r?.settle;
    const how = settle !== undefined && settle.ok ? settle.how : r !== undefined && r.verdict === "replace" && r.successorId === deposit.memoryId ? "replace" : null;
    const from = settle !== undefined && settle.ok ? settle.over : how === "replace" ? r?.targetId ?? null : null;
    if (how === null || how === "open" || from === null || from === deposit.memoryId)
      return {};
    const store = this.counterpart.store;
    try {
      const rows = store.feelingsFor(from);
      if (rows.length === 0 || store.feelingsFor(deposit.memoryId).length > 0)
        return {};
      if (how === "corrected") {
        const said = rows.map((f) => `${f.whose}: ${f.other_word ?? f.emotion} ${String(Math.round(f.strength * 100) / 100)}`);
        return {
          feelings: {
            stored: 0,
            notCarried: { from, how, feelings: said },
            detail: `This corrects ${from}, so its feelings did not come with it: ${said.join("; ")}. Send feelings with the ones that still hold.`
          }
        };
      }
      const index = new Map(rows.map((f, i) => [f.id, i]));
      const inputs = rows.map((f) => {
        const under = f.beneath_id === null ? undefined : index.get(f.beneath_id);
        return {
          whose: f.whose,
          core: f.core,
          emotion: f.emotion,
          ...f.other_word === null ? {} : { otherWord: f.other_word },
          strength: f.strength,
          ...f.valence === null || f.valence === undefined ? {} : { valence: f.valence },
          ...f.carried_by.length === 0 ? {} : { carriedBy: f.carried_by },
          ...under === undefined ? {} : { beneath: under }
        };
      });
      const added = store.addFeelings(deposit.memoryId, inputs, {
        provenance: rows.map((f) => ({ source: f.source, recordedLater: f.recorded_later, createdAt: f.created_at, recordedDay: f.recorded_day ?? null })),
        ...rows.every((f) => f.model === rows[0].model) && typeof rows[0].model === "string" ? { model: rows[0].model } : {}
      });
      const n = added.ids.length;
      return {
        feelings: {
          stored: n,
          carried: { from, count: n },
          detail: `No feelings were sent, so the ${String(n)} feeling${n === 1 ? "" : "s"} of the memory it updates came with it. Send feelings to set this memory's own instead.`
        }
      };
    } catch (err) {
      return { feelings: { stored: 0, reason: "carry-failed", detail: `The memory was stored; the feelings of the memory it updates did not come with it (${err instanceof Error ? err.message : String(err)}).` } };
    }
  }
  recordFeelings(deposit, inputs, model, hint = true) {
    if (inputs.length === 0)
      return {};
    if (!deposit.deposited || deposit.memoryId === null) {
      return {
        feelings: {
          stored: 0,
          reason: "memory-not-stored",
          detail: `The memory was not stored (${deposit.reason}), so its ${String(inputs.length)} feeling${inputs.length === 1 ? " was" : "s were"} not stored either.`
        }
      };
    }
    try {
      const added = this.counterpart.addFeelings(deposit.memoryId, inputs, model === undefined ? {} : { model });
      const kept = added.notices.filter((n) => n.readAs === undefined);
      const read = added.notices.filter((n) => n.readAs !== undefined);
      return {
        feelings: {
          stored: added.ids.length,
          ...kept.length === 0 ? {} : {
            other: kept.map((n) => ({
              index: n.index,
              word: n.word,
              core: n.core,
              closest: n.closest,
              note: n.closest.length === 0 ? `"${n.word}" is not on the feelings wheel, so it was kept as your own word.` : `"${n.word}" is not on the feelings wheel, so it was kept as your own word. If you meant ${n.closest.join(" or ")}, say it that way next time.`
            }))
          },
          ...read.length === 0 ? {} : {
            readAs: read.map((n) => ({
              index: n.index,
              word: n.word,
              as: n.readAs,
              note: `"${n.word}" was stored as ${String(n.readAs)}.`
            }))
          },
          ...added.repairs.length === 0 ? {} : { repaired: added.repairs.map((r) => ({ index: r.index, field: r.field, now: r.now, note: r.note })) },
          ...added.ids.length > 0 && inputs.every(atOrdinary) ? { atDefault: true, ...hint ? { levelHint: LEVEL_HINT } : {} } : {}
        }
      };
    } catch (err) {
      return { feelings: { stored: 0, reason: "threw", detail: String(err.message ?? err) } };
    }
  }
  recordStory(deposit, story) {
    if (story !== true)
      return {};
    if (deposit.memoryId === null)
      return { story: { nominated: false, reason: "memory-not-stored" } };
    nominateStory(this.counterpart.store, deposit.memoryId);
    return { story: { nominated: true, note: "Nominated as a story for your page: the night's writer sees it first and still decides." } };
  }
  recordAbout(deposit, mark) {
    if (mark === null) {
      const carried = deposit.aboutCarried;
      return carried === undefined ? {} : { about: { stored: true, mark: carried.mark, carriedFrom: carried.from } };
    }
    if (!deposit.deposited || deposit.memoryId === null) {
      return { about: { stored: false, reason: "memory-not-stored" } };
    }
    if (deposit.ownPlumbing?.aboutRefused === mark) {
      return { about: { stored: false, reason: "own-plumbing" } };
    }
    try {
      const row = this.counterpart.store.row(deposit.memoryId);
      const skill = row?.kind === "skill" && CORE_ABOUT_MARKS.includes(mark);
      this.counterpart.store.setAbout(deposit.memoryId, mark, { by: "writer" });
      return {
        about: {
          stored: true,
          mark,
          ...skill ? { note: "A skill memory is the craft \u2014 how I work \u2014 and never becomes core, whatever its mark." } : {}
        }
      };
    } catch (err) {
      return { about: { stored: false, reason: "threw", detail: String(err.message ?? err) } };
    }
  }
  nightRun() {
    return (this.env[NIGHT_CHILD_ENV] ?? "").trim().length > 0 || (this.env[NIGHT_RUN_ENV] ?? "").trim().length > 0;
  }
  readerHost() {
    return isReaderHost(this.host);
  }
  readerHostRefusal(name, args) {
    if (!this.readerHost())
      return null;
    const host = this.host === CODEX_HOST ? CODEX_HOST_NAME : this.host;
    if (name === "self_page" && (args["body"] !== undefined || args["short"] !== undefined || args["summary"] !== undefined)) {
      return this.refuse(name, "reader-host", {
        detail: `The self page is the counterpart's own, and this is ${host}: you read this memory without being the counterpart, so its page is shown for history and is not yours to write. Nothing was written. Read it with no body; write what you learned as a memory with remember.`
      });
    }
    if (name === "dream" || name === "reflect" || name === "meet") {
      return this.refuse(name, "reader-host", {
        detail: `${name} is the counterpart's own and runs in Claude, not in ${host}. Nothing was done.`
      });
    }
    return null;
  }
  readerDeposit(about, kind, model, feelings = [], facts = {}) {
    if (!this.readerHost())
      return { about, feelings, facts };
    const own = feelings.filter((f) => f.whose === "self");
    const said = facts.saidBy === "self";
    const label = { host: this.host, model: model ?? null };
    const self = writesReaderSelf(about, typeof kind === "string" ? kind : null);
    const us = !self && writesReaderUs(about);
    const readerMeta = {
      ...own.length === 0 ? {} : { [READER_FEELINGS_META_KEY]: { ...label, feelings: own.map((f) => ({ ...f })) } },
      ...said ? { [READER_SAID_BY_META_KEY]: { ...label, saidBy: "self" } } : {},
      ...us ? { [READER_US_META_KEY]: { ...label } } : {}
    };
    const rest = {
      feelings: feelings.filter((f) => f.whose !== "self"),
      facts: said ? { ...facts, saidBy: null } : facts,
      ...Object.keys(readerMeta).length === 0 ? {} : { readerMeta }
    };
    if (self)
      return { host: this.host, readerSelf: label, about: null, ...rest };
    if (us)
      return { host: this.host, about: null, ...rest };
    return { host: this.host, about, ...rest };
  }
  readerOwnNote(reader) {
    const meta = reader.readerMeta;
    if (meta === undefined)
      return {};
    const host = this.host === CODEX_HOST ? CODEX_HOST_NAME : this.host;
    return {
      readerOwn: {
        note: `Your own ${meta[READER_FEELINGS_META_KEY] !== undefined ? "feelings (whose: self)" : ""}${meta[READER_FEELINGS_META_KEY] !== undefined && meta[READER_SAID_BY_META_KEY] !== undefined ? " and " : ""}${meta[READER_SAID_BY_META_KEY] !== undefined ? "saidBy: self" : ""} were kept on the memory, labelled as yours in ${host}: in this memory "self" is the counterpart.`
      }
    };
  }
  readerHeldNote(deposit) {
    const h = deposit.readerHeld;
    if (h === undefined)
      return {};
    const host = this.host === CODEX_HOST ? CODEX_HOST_NAME : this.host;
    const what = h.about === "me" ? "about me" : h.about === "us" ? "about us" : h.why === "belief" ? "a belief" : "core to who I am";
    return {
      updatesNotTaken: {
        over: h.over,
        reason: "counterpart-identity",
        note: `Not a revision of ${h.over}: it is the counterpart's own (${what}), and a memory written from ${host} never changes, settles or fades it. Yours was kept as a new memory of its own, linked to nothing.`
      }
    };
  }
  readerSelfAbout(deposit) {
    const us = deposit.readerSelf === undefined ? deposit.readerUs : undefined;
    if (us !== undefined) {
      const label2 = readerLabel(us, us.host === CODEX_HOST ? CODEX_HOST_NAME : us.host);
      return {
        about: {
          stored: false,
          reason: "reader-us-note",
          note: `Kept as your own note about you and the owner (${label2}), recallable and labelled so \u2014 not about us: in this memory "us" is the owner and the counterpart.`
        }
      };
    }
    const self = deposit.readerSelf;
    if (self === undefined)
      return null;
    const label = readerLabel(self, self.host === CODEX_HOST ? CODEX_HOST_NAME : self.host);
    return {
      about: {
        stored: false,
        reason: "reader-self-note",
        note: `Kept as your own note about yourself (${label}), recallable and labelled so \u2014 not about me: in this memory "me" is the counterpart, and its self is not yours to write.`
      }
    };
  }
  readerKeeps(deposit, part) {
    const host = this.host === CODEX_HOST ? CODEX_HOST_NAME : this.host;
    return { [part]: { stored: false, reason: "reader-host", note: `Not kept: ${part === "belief" ? "a belief about me or us" : part === "story" ? "a story for the self page" : "a trait"} is the counterpart's own, and this memory was written from ${host}. The memory itself was kept.` } };
  }
  recordBelief(deposit, arg) {
    if (arg === undefined)
      return {};
    if (arg === null || typeof arg !== "object" || Array.isArray(arg) || typeof arg["statement"] !== "string") {
      return { belief: { stored: false, reason: "belief-malformed", note: 'belief is one object: {statement, about?: "me" | "us"}.' } };
    }
    if (!deposit.deposited || deposit.memoryId === null)
      return { belief: { stored: false, reason: "memory-not-stored" } };
    const a = arg;
    const out = this.counterpart.sessionBelief({
      memoryId: deposit.memoryId,
      statement: a["statement"],
      ...a["about"] === "us" || a["about"] === "me" ? { about: a["about"] } : {}
    });
    return {
      belief: {
        stored: out.ok && out.reason === "born",
        reason: out.reason,
        ...out.id === null ? {} : { id: out.id },
        ...out.note === undefined ? {} : { note: out.note },
        ...out.support === undefined ? {} : { support: out.support }
      }
    };
  }
  recordTraits(deposit, inputs, model) {
    if (inputs.length === 0)
      return {};
    if (!deposit.deposited || deposit.memoryId === null) {
      return {
        traits: {
          stored: 0,
          reason: "memory-not-stored",
          detail: `The memory was not stored (${deposit.reason}), so its ${String(inputs.length)} trait ${inputs.length === 1 ? "nudge was" : "nudges were"} not stored either.`
        }
      };
    }
    try {
      const added = this.counterpart.addTraits(deposit.memoryId, inputs, model === undefined ? {} : { model });
      return {
        traits: {
          stored: added.ids.length,
          ...added.repairs.length === 0 ? {} : { repaired: added.repairs.map((r) => ({ index: r.index, note: r.note })) }
        }
      };
    } catch (err) {
      return { traits: { stored: 0, reason: "threw", detail: String(err.message ?? err) } };
    }
  }
  depositResult(tool, deposit, extra = {}, isError) {
    this.emit(`mcp.${tool}`, deposit.memoryId ?? undefined, {
      stored: deposit.deposited,
      reason: deposit.reason,
      gate: deposit.gate,
      covers: deposit.covers.length
    });
    const lifted = deposit.mint?.lifted ?? false;
    return this.result({
      stored: deposit.deposited,
      reason: deposit.reason,
      ...deposit.memoryId === null ? {} : { id: deposit.memoryId },
      ...deposit.gate === null ? {} : { gate: deposit.gate },
      ...lifted ? { salienceLifted: true } : {},
      ...extra
    }, isError ?? !deposit.deposited);
  }
  standDown(tool) {
    this.emit("mcp.observer.standdown", undefined, { tool });
    return this.result({
      stoodDown: true,
      tool,
      stance: "observer",
      reason: "This session is an observer: it reads the store as an instrument and changes nothing in it. The tool did not run."
    }, true);
  }
  normalizeContext() {
    const embedder = this.embedder;
    return {
      today: this.today(),
      zone: this.counterpart.store.zone(),
      placeByMeaning: embedder === null ? null : meaningPlacer(embedder),
      isOpen: (id) => this.counterpart.openThreadOf(id) !== null
    };
  }
  withWriteNotes(result, notes) {
    const body = result.structuredContent;
    const facts = body["facts"];
    const factDrops = facts !== null && typeof facts === "object" && Array.isArray(facts["dropped"]) ? factsDropped({ dropped: facts.dropped }) : [];
    const extra = notes.payload(factDrops);
    if (Object.keys(extra).length === 0)
      return result;
    return this.result({ ...body, ...extra }, result.isError === true);
  }
  withRemoved(result, args, notes) {
    const body = result.structuredContent;
    const said = removedOf(args, body["stored"] === true, body["gate"], notes.removed);
    return said.removed === undefined ? result : this.result({ ...body, ...said }, result.isError === true);
  }
  noteWrite(tool, result, notes, outcomes) {
    const body = result.structuredContent;
    const refused = {};
    const count = (bag, key) => {
      bag[key] = (bag[key] ?? 0) + 1;
    };
    const entries = outcomes ?? [body];
    let stored = 0;
    for (const o of entries) {
      if (o["stored"] === true)
        stored += 1;
      else if (o["stoodDown"] !== true && typeof o["reason"] === "string" && !o["reason"].endsWith("-only"))
        count(refused, typeof o["malformed"] === "string" ? `${o["reason"]}:${o["malformed"]}` : o["reason"]);
    }
    const dropped = {};
    for (const o of entries) {
      const list = o["dropped"];
      if (!Array.isArray(list))
        continue;
      for (const d of list) {
        if (typeof d.field === "string" && typeof d.reason === "string")
          count(dropped, `${d.field.replace(/\[\d+\]/gu, "[]")}:${d.reason}`);
      }
    }
    let readAs = 0;
    const unplaced = [];
    for (const n of notes) {
      readAs += n.readAs.length;
      for (const w of n.unplaced)
        if (unplaced.length < 20)
          unplaced.push(w);
    }
    if (Object.keys(refused).length === 0 && Object.keys(dropped).length === 0)
      return;
    this.telemetry(() => {
      this.counterpart.noteAdapterEvent(MCP_WRITE_EVENT, {
        tool,
        entries: entries.length,
        stored,
        refused,
        dropped,
        readAs,
        unplaced
      });
    });
  }
  refuse(tool, reason, extra) {
    this.emit("mcp.refused", undefined, { tool, reason });
    return this.result({ stored: false, tool, reason, ...extra }, true);
  }
  withinCeiling(name, args, result) {
    const ceiling = this.resultCeilingChars;
    const sc = result.structuredContent;
    const measured = wireChars(JSON.stringify(sc));
    if (measured <= ceiling)
      return result;
    let field = null;
    for (const [k, v] of Object.entries(sc)) {
      if (typeof v === "string" && (field === null || v.length > sc[field].length))
        field = k;
    }
    const phase = typeof args["phase"] === "string" ? args["phase"] : null;
    const noteFor = (f) => `This answer came to ${String(measured)} characters, more than the ${String(ceiling)} one tool answer carries whole, ` + `so the server cut \`${f}\` to fit: what is shown is its beginning, and the rest did not reach you. ` + `Work with what is here and say so; nothing was refused.`;
    const rest = field === null ? measured : wireChars(JSON.stringify({ ...sc, [field]: "", cut: noteFor(field) }));
    if (rest > ceiling)
      field = null;
    let out = result;
    let cutTo = measured;
    if (field !== null) {
      const value = sc[field];
      const note = noteFor(field);
      const target = Math.max(0, ceiling - rest);
      const escaped = (s) => wireChars(JSON.stringify(s)) - 2;
      let lo = 0;
      let hi = target;
      let kept = clipWire(value, 0);
      while (lo <= hi) {
        const mid = Math.floor((lo + hi) / 2);
        const tried = clipWire(value, mid);
        if (escaped(tried) <= target) {
          kept = tried;
          lo = mid + 1;
        } else
          hi = mid - 1;
      }
      if (escaped(kept) > target)
        kept = "";
      const payload = { ...sc, [field]: kept, cut: note };
      const asText = result.content.length === 1 && result.content[0]?.text === value;
      out = {
        content: [{ type: "text", text: asText ? `${kept}

${note}` : JSON.stringify(payload, null, 2) }],
        structuredContent: payload,
        ...result.isError === true ? { isError: true } : {}
      };
      cutTo = wireChars(JSON.stringify(payload));
    }
    this.emit("mcp.result.oversize", undefined, { tool: name, phase, chars: measured, cutTo });
    if (this.observer)
      return out;
    this.telemetry(() => {
      this.counterpart.noteAdapterEvent(MCP_OVERSIZE_EVENT, {
        tool: name,
        phase,
        chars: measured,
        ceiling,
        field,
        cut: field !== null,
        cutTo
      });
    });
    return out;
  }
  telemetry(write) {
    const before = this.writeTripped;
    try {
      write();
    } catch {} finally {
      this.writeTripped = before;
    }
  }
  notePart(mechanism, ref, part, of) {
    this.partHanded = { mechanism, ref, part, of };
  }
  writePart(result) {
    const p = this.partHanded;
    this.partHanded = null;
    if (p === null)
      return;
    const cut = typeof result.structuredContent["cut"] === "string";
    this.telemetry(() => {
      this.counterpart.noteAdapterEvent(MCP_PART_EVENT, { ...p, chars: wireChars(JSON.stringify(result.structuredContent)), cut });
    });
  }
  result(payload, isError) {
    return {
      content: [{ type: "text", text: JSON.stringify(payload, null, 2) }],
      structuredContent: payload,
      ...isError ? { isError: true } : {}
    };
  }
  resultOnce(payload, field) {
    const client = this.callClient;
    if (this.placeHost === CLAUDE_AI_HOST && typeof client === "string" && !this.callUnknownConnection && readsText(client))
      this.onceField = field;
    return this.result(payload, false);
  }
  sendOnce(out) {
    const field = this.onceField;
    this.onceField = null;
    if (field === null || !(field in out.structuredContent))
      return out;
    const value = out.structuredContent[field];
    const carried = out.content.some((c) => {
      if (c.type !== "text")
        return false;
      try {
        const p = JSON.parse(c.text);
        return p !== null && typeof p === "object" && p[field] === value;
      } catch {
        return false;
      }
    });
    if (!carried)
      return out;
    const { [field]: _sent, ...rest } = out.structuredContent;
    return { ...out, structuredContent: { ...rest, inText: field } };
  }
  emit(name, ref, data) {
    const event = { at: this.nowFn(), name };
    if (ref !== undefined)
      event.ref = ref;
    if (data !== undefined)
      event.data = data;
    this.ring.push(event);
    if (this.ring.length > EVENT_RING)
      this.ring.shift();
    this.onEvent?.(event);
  }
  ready() {
    return this.initialized;
  }
}
function carriedNote(deposit, felt) {
  const said = felt["feelings"];
  const from = said?.carried?.from ?? said?.notCarried?.from;
  const settle = deposit.revision?.settle;
  if (from === undefined || settle === undefined || !settle.ok || settle.note === undefined || deposit.memoryId === null)
    return deposit;
  const over = String(from);
  const at = settle.note.indexOf(`${over} still carries a feeling`);
  if (at < 0)
    return deposit;
  const tail = "the first is kept.";
  const end = settle.note.indexOf(tail, at);
  if (end < 0)
    return deposit;
  const instead = said?.carried !== undefined ? `${over}'s feelings came with ${deposit.memoryId}, counted once there; if it sits differently now, send ${deposit.memoryId} its own feelings.` : "";
  const note = `${settle.note.slice(0, at)}${instead}${settle.note.slice(end + tail.length)}`.replace(/\s{2,}/g, " ").trim();
  return { ...deposit, revision: { ...deposit.revision, settle: note.length === 0 ? (({ note: _n, ...rest }) => rest)(settle) : { ...settle, note } } };
}

export { ERROR_CODES, negotiateVersion, success, failure, encodeMessage, parseLine, FrameReader, hostScope, resolveScope, SEEN_SESSIONS, STILL_OPEN_PAGE, CODEX_INSTRUCTIONS, asksStillOpen, McpServer };
