// @bun
import {
  HOST_SESSION_START,
  HOST_STOP,
  HOST_USER_PROMPT_SUBMIT,
  deliverTurn,
  hostDelivery,
  openAdapter
} from "./chunk-6153fbfc.js";
import {
  HOOKS
} from "./chunk-5132198e.js";
import {
  CONFIG_REFUSED,
  CONFIG_UNREADABLE,
  OBSERVER_ENV,
  aheadWriter,
  claimDelivery,
  classifyStandDown,
  decideSay,
  deliveryClaimKey,
  finishClaim,
  firesOnce,
  newerStoreSay,
  observerFromEnv,
  readMark,
  readTranscript,
  unreadableStanceLine,
  writeMark
} from "./chunk-411b4fc9.js";
import {
  claudeCodeProjectsDir
} from "./chunk-1413eeb3.js";
import {
  openLog
} from "./chunk-b39c8301.js";
import {
  NIGHT_RUN_ENV
} from "./chunk-0c6a4bdd.js";
import {
  noteNpmLive,
  npmWiringForGate,
  tightenInstallBase
} from "./chunk-86544422.js";
import {
  PLUGIN_ROOT_ENV,
  ensureFirstRun,
  firstRunLine,
  firstRunNoticePath,
  hookGate,
  installRoute,
  markTwiceSaid,
  pluginOrigin,
  recordedForThisCopy,
  runningAsPlugin,
  takeFirstRunNotice,
  twiceNoticePath
} from "./chunk-55392637.js";
import {
  usePrivateUmask
} from "./chunk-7a44e632.js";
import {
  newerStoreWords
} from "./chunk-85a9ca6e.js";
import {
  canonicalScopePath,
  describeScopeTrouble,
  lookupScope,
  mostRestrictiveVerdict,
  readScopes,
  scopeCommand,
  scopeCommandContext,
  scopesPath,
  shortPath,
  stanceOfMode
} from "./chunk-dd0f420a.js";
import {
  loadConfig,
  withBudgetDefault,
  withEmbedderDefault
} from "./chunk-a28ac745.js";
import {
  defaultConfigPath,
  implicitConfigRefusal,
  namedConfigRefusal,
  namedUnreadableRefusal,
  resolveConfigPath
} from "./chunk-8578025b.js";
import {
  canonicalScope,
  installedVersion,
  isEntrypoint,
  readSession
} from "./chunk-ade0ea37.js";
import {
  BINARY,
  CODE_TAB_ENTRYPOINT,
  entryScript,
  scriptArgs
} from "./chunk-92f1ae95.js";
import {
  DATABASE_FILE,
  DATA_DIR_ENV,
  dataDir,
  describeGuardRefusal,
  isStoreError,
  resolveZone,
  todayIn
} from "./chunk-04a2ee62.js";

// src/adapters/claude-code/bin/hook.ts
import { readFileSync } from "fs";
import { homedir } from "os";
import { join, resolve } from "path";
import { fileURLToPath } from "url";
var HOST_HOOKS = {
  [HOST_SESSION_START]: "session-start",
  [HOST_USER_PROMPT_SUBMIT]: "user-prompt-submit",
  [HOST_STOP]: "stop",
  SessionEnd: "session-end",
  PreCompact: "pre-compact"
};
var CONFIG_PATH = defaultConfigPath();
var RUNNER_PATH = entryScript(new URL("./runner.ts", new URL("../adapters/claude-code/bin/hook.ts", import.meta.url).href));
var NIGHTLY_PATH = entryScript(new URL("./nightly.ts", new URL("../adapters/claude-code/bin/hook.ts", import.meta.url).href));
async function readStdin() {
  const chunks = [];
  for await (const chunk of process.stdin)
    chunks.push(Buffer.from(chunk));
  return Buffer.concat(chunks).toString("utf8");
}
function hostConfig(path = CONFIG_PATH) {
  let raw;
  try {
    raw = JSON.parse(readFileSync(path, "utf8"));
  } catch {
    raw = undefined;
  }
  const load = loadConfig(raw);
  const loaded = load.config;
  return {
    config: withBudgetDefault(withEmbedderDefault({ ...loaded, dataDir: loaded.dataDir ?? dataDir() })),
    reason: load.reason
  };
}
function hookConfigChoice(argv = process.argv.slice(2), env = process.env) {
  return resolveConfigPath(argv, env);
}
function eventDirectory(payload, env = process.env) {
  if (typeof payload["cwd"] === "string" && payload["cwd"].length > 0) {
    return resolve(payload["cwd"]);
  }
  const projectDir = env["CLAUDE_PROJECT_DIR"];
  if (typeof projectDir === "string" && projectDir.length > 0)
    return resolve(projectDir);
  return process.cwd();
}
var FRESH_SESSION_SOURCES = ["startup", "resume", "clear", "fork"];
function sessionScope(dataDir2, payload, env = process.env) {
  const sessionId = typeof payload["session_id"] === "string" ? payload["session_id"] : "";
  if (dataDir2 !== undefined && dataDir2.length > 0 && sessionId.length > 0 && !opensASession(payload)) {
    const recorded = readSession(dataDir2, sessionId)?.scope;
    if (recorded !== undefined && recorded.length > 0)
      return canonicalScope(recorded);
  }
  return startDirectory(payload, env);
}
function opensASession(payload) {
  if (payload["hook_event_name"] !== HOST_SESSION_START)
    return false;
  const source = payload["source"];
  return typeof source === "string" && FRESH_SESSION_SOURCES.includes(source);
}
function startDirectory(payload, env = process.env) {
  const projectDir = env["CLAUDE_PROJECT_DIR"];
  if (typeof projectDir === "string" && projectDir.length > 0)
    return canonicalScope(projectDir);
  if (typeof payload["cwd"] === "string" && payload["cwd"].length > 0) {
    return canonicalScope(payload["cwd"]);
  }
  return canonicalScope(process.cwd());
}
function hookScopeVerdict(configPath, ...scopes) {
  const read = readScopes(scopesPath(configPath));
  return { verdict: verdictOver(read, scopes), read };
}
function verdictOver(read, scopes) {
  let verdict = { mode: "unset", matched: null, entry: null };
  let first = true;
  for (const dir of scopes) {
    const one = lookupScope(read.registry, dir);
    verdict = first ? one : mostRestrictiveVerdict(verdict, one);
    first = false;
  }
  return verdict;
}
function pausedNotice(verdict, here, opts) {
  if (verdict.mode !== "paused" || verdict.matched === null)
    return null;
  const entry = canonicalScopePath(verdict.matched);
  const own = opts.whose === "folder" && entry === canonicalScopePath(here);
  const named = shortPath(entry, opts.home);
  const where = own ? `in ${named}` : opts.whose === "folder" ? `for ${named}, which includes this folder` : `for ${named}, which covers this session`;
  const command = scopeCommand(entry, "--resume", {
    home: opts.home,
    pluginRoot: opts.pluginRoot,
    configPath: opts.configPath ?? null
  });
  return {
    person: `Counterparts memory is paused ${where}; \`${command}\` turns it back on.`,
    model: `Counterparts memory is paused ${where}: no memories are loaded and nothing said here is remembered ` + `until the person resumes it (\`${command}\`). Don't act as if you remember earlier sessions.`
  };
}
function hookScopeContext(configPath, env = process.env) {
  return scopeCommandContext({
    configPath,
    pluginRoot: runningAsPlugin(env) ? env[PLUGIN_ROOT_ENV] ?? null : null,
    home: homedir()
  });
}
function sayPaused(name, verdict, here, whose, payload, said, configPath) {
  if (name !== "session-start")
    return;
  if ((process.env[NIGHT_RUN_ENV] ?? "").trim().length > 0)
    return;
  const notice = pausedNotice(verdict, here, { whose, ...hookScopeContext(configPath) });
  if (notice === null)
    return;
  const delivery = hostDelivery(name, { injection: notice.model, ask: null }, payload, [notice.person]);
  process.stdout.write(delivery.stdout);
  said.wroteStdout = true;
}
function toHookInput(payload, opts = {}) {
  const scope = opts.scope ?? sessionScope(opts.dataDir, payload, opts.env ?? process.env);
  const transcriptPath = typeof payload["transcript_path"] === "string" && payload["transcript_path"].length > 0 ? payload["transcript_path"] : undefined;
  const transcript = readTranscript(transcriptPath);
  return {
    sessionId: typeof payload["session_id"] === "string" ? payload["session_id"] : "",
    scope,
    turns: transcript.turns,
    expansions: transcript.expansions,
    toolCalls: transcript.toolCalls,
    ...transcriptPath !== undefined && !transcript.ok ? { turnsUnread: true } : {},
    ...transcriptPath === undefined ? {} : { transcriptPath },
    ...transcript.model === undefined ? {} : { model: transcript.model },
    ...transcript.compactedAt === undefined ? {} : { compactedAt: transcript.compactedAt },
    ...transcript.held === undefined ? {} : { held: transcript.held },
    ...payload["stop_hook_active"] === true ? { reFired: true } : {},
    ...typeof payload["prompt"] === "string" ? { prompt: payload["prompt"] } : {},
    ...typeof payload["source"] === "string" && payload["source"].length > 0 ? { source: payload["source"] } : {},
    ...((opts.env ?? process.env)[NIGHT_RUN_ENV] ?? "").trim().length > 0 ? { nightRun: true } : {},
    ...isEntrypoint((opts.env ?? process.env)["CLAUDE_CODE_ENTRYPOINT"]) ? { entrypoint: (opts.env ?? process.env)["CLAUDE_CODE_ENTRYPOINT"] } : {},
    ...attendedOf((opts.env ?? process.env)["CLAUDE_CODE_SESSION_ATTENDED"]),
    at: todayIn(resolveZone(opts.timeZone))
  };
}
var SAYS_SO_HOOKS = ["session-start", "user-prompt-submit"];
function saysSo(hook) {
  return SAYS_SO_HOOKS.includes(hook);
}
function reachesTheOwner(said) {
  if (said.didWork)
    return false;
  if (said.wroteStdout)
    return false;
  return saysSo(said.hook);
}
function standDown(said, what) {
  process.stderr.write(`[counterparts] hook stood down: ${what.line}
`);
  const fault = what.fault;
  if (fault === null)
    return;
  if (!reachesTheOwner(said))
    return;
  const dataDir2 = what.marker ? said.dataDir : undefined;
  const decision = decideSay(fault, said.hook, said.sessionId, readMark(dataDir2, said.sessionId));
  writeMark(dataDir2, said.sessionId, decision.mark);
  if (decision.message === null)
    return;
  process.stdout.write(decision.model === null ? JSON.stringify({ systemMessage: decision.message }) : hostDelivery(said.hook, { injection: decision.model, ask: null }, {}, [decision.message]).stdout);
  said.wroteStdout = true;
}
function withNewerStoreWords(fault, payload, err, storeDir) {
  if (fault === null || fault.code !== "SCHEMA_AHEAD")
    return fault;
  try {
    const route = installRoute(process.env);
    const cwd = process.env["CLAUDE_PROJECT_DIR"] ?? eventDirectory(payload);
    const loaded = installedVersion();
    const named = isStoreError(err) ? err.detail["path"] : undefined;
    const dbPath = typeof named === "string" ? named : storeDir === undefined ? null : join(storeDir, DATABASE_FILE);
    const words = newerStoreWords({
      route,
      who: "hook",
      loaded,
      recorded: route === "npm" ? null : recordedForThisCopy({ home: homedir(), env: process.env, cwd }),
      writer: route === "npm" ? null : aheadWriter(dbPath, loaded),
      codeTab: (process.env["CLAUDE_CODE_ENTRYPOINT"] ?? "") === CODE_TAB_ENTRYPOINT
    });
    return newerStoreSay(fault, words);
  } catch {
    return fault;
  }
}
function refusalReason(sentence) {
  const opener = "refused: ";
  return sentence.startsWith(opener) ? sentence.slice(opener.length) : sentence;
}
function fromClaudeCode(payload) {
  return !(Object.hasOwn(payload, "conversation_id") && Object.hasOwn(payload, "workspace_roots"));
}
async function main() {
  let payload = {};
  try {
    const text = await readStdin();
    if (text.trim().length > 0)
      payload = JSON.parse(text);
  } catch {}
  if (!fromClaudeCode(payload))
    return;
  const name = HOST_HOOKS[String(payload["hook_event_name"] ?? "")];
  if (name === undefined || !HOOKS.includes(name))
    return;
  const choice = hookConfigChoice();
  const said = {
    hook: name,
    sessionId: typeof payload["session_id"] === "string" ? payload["session_id"] : "",
    dataDir: undefined,
    wroteStdout: false,
    didWork: false
  };
  const pluginLines = [];
  if (runningAsPlugin(process.env)) {
    const home = homedir();
    const projectDir = process.env["CLAUDE_PROJECT_DIR"] ?? eventDirectory(payload);
    const gate = hookGate(npmWiringForGate({ home, env: process.env, cwd: projectDir, configPath: choice.path, read: { mcp: false } }), home, name === "session-start" ? pluginOrigin({ home, env: process.env, cwd: projectDir }) : undefined);
    if (gate.standDown) {
      process.stderr.write(`[counterparts] plugin hook stood down: the npm install's hooks are live in this host
`);
      if (name === "session-start") {
        takeFirstRunNotice(firstRunNoticePath(choice.path));
        if (gate.line !== null && markTwiceSaid(twiceNoticePath(choice.path, process.env))) {
          process.stdout.write(JSON.stringify({ systemMessage: gate.line }));
        }
      }
      return;
    }
    if (gate.line !== null)
      pluginLines.push(gate.line);
    try {
      const first = ensureFirstRun({ choice, env: process.env, home });
      if (first.detail !== undefined)
        process.stderr.write(`[counterparts] plugin first run ${first.state}: ${first.detail}
`);
      if (first.line !== null)
        pluginLines.push(first.line);
      if (name === "session-start" && first.line === null && (first.state === "created" || first.state === "joined" || first.state === "existed") && takeFirstRunNotice(firstRunNoticePath(choice.path))) {
        pluginLines.push(firstRunLine(choice.path, home));
      }
    } catch (err) {
      process.stderr.write(`[counterparts] plugin first run threw: ${err instanceof Error ? err.message : String(err)}
`);
    }
  }
  try {
    await runHook(name, payload, choice, said, pluginLines);
  } catch (err) {
    process.exitCode = 0;
    said.log?.threw(err);
    const detail = err instanceof Error ? err.message : String(err);
    const remedy = `Set "dataDir" in ${choice.path}, or set ${DATA_DIR_ENV}.`;
    standDown(said, {
      line: describeGuardRefusal(err, remedy) ?? detail,
      fault: withNewerStoreWords(classifyStandDown(err), payload, err, said.dataDir),
      marker: true
    });
  }
}
async function runHook(name, payload, choice, said, pluginLines = []) {
  const named = namedConfigRefusal(choice);
  const refusal = named ?? implicitConfigRefusal(choice);
  if (refusal !== null) {
    standDown(said, {
      line: refusal,
      fault: named === null ? null : { code: CONFIG_REFUSED, reason: refusalReason(named), kind: "persistent" },
      marker: false
    });
    return;
  }
  const eventDir = eventDirectory(payload);
  const { verdict: eventVerdict, read } = hookScopeVerdict(choice.path, eventDir);
  if (stanceOfMode(eventVerdict.mode) === "off") {
    const sessionOff = name === "session-start" && eventVerdict.mode === "paused" && lookupScope(read.registry, startDirectory(payload)).mode === "off";
    if (!sessionOff)
      sayPaused(name, eventVerdict, eventDir, "folder", payload, said, choice.path);
    return;
  }
  const trouble = name === "session-start" ? describeScopeTrouble(read, scopesPath(choice.path)) : null;
  if (trouble !== null)
    process.stderr.write(`${trouble}
`);
  const { config: loaded, reason } = hostConfig(choice.path);
  const unreadable = namedUnreadableRefusal(choice, reason);
  if (unreadable !== null) {
    standDown(said, {
      line: unreadable,
      fault: { code: CONFIG_UNREADABLE, reason: refusalReason(unreadable), kind: "persistent" },
      marker: false
    });
    return;
  }
  said.dataDir = loaded.dataDir;
  if (name === "session-start" && loaded.dataDir !== undefined)
    tightenInstallBase(choice.path, loaded.dataDir);
  const scope = sessionScope(loaded.dataDir, payload);
  const verdict = mostRestrictiveVerdict(lookupScope(read.registry, scope), eventVerdict);
  if (stanceOfMode(verdict.mode) === "off") {
    sayPaused(name, verdict, scope, "session", payload, said, choice.path);
    return;
  }
  if (!runningAsPlugin(process.env)) {
    const force = name === "session-start";
    if (noteNpmLive({ configPath: choice.path, home: homedir(), env: process.env, build: installedVersion(), force }) === "failed") {
      process.stderr.write(`[counterparts] could not write the npm-live marker beside the configuration
`);
    }
  }
  const fromEnv = observerFromEnv(process.env);
  if (fromEnv.malformed !== null)
    process.stderr.write(`${unreadableStanceLine(OBSERVER_ENV, fromEnv.malformed, "standing down to observer stance")}
`);
  const config = verdict.mode === "observer" || fromEnv.on ? { ...loaded, observer: true } : loaded;
  let log = null;
  const toLog = (e) => log?.event(e);
  const adapter = openAdapter(config, {
    command: process.execPath,
    args: scriptArgs(RUNNER_PATH),
    nightArgs: scriptArgs(NIGHTLY_PATH),
    configPath: choice.path,
    scopeCommand: hookScopeContext(choice.path),
    install: installRoute(process.env),
    projectsDir: claudeCodeProjectsDir(process.env, homedir()),
    scope: verdict,
    ...read.error === null ? {} : { scopeUnreadable: read.error },
    ...read.refused.length === 0 ? {} : { scopeRefused: read.refused.map((r) => r.key) },
    onEvent: toLog,
    onCounterpartEvent: toLog
  });
  try {
    adapter.counterpart.spans.beginPromptMarks();
  } catch {}
  const opened = openLog({
    dataDir: adapter.counterpart.store.dir,
    proc: `hook:${name}`,
    session: said.sessionId,
    ...config.timeZone === undefined ? {} : { timeZone: config.timeZone },
    observer: config.observer === true
  });
  log = opened;
  said.log = opened;
  if (name !== "user-prompt-submit")
    opened.start();
  const claimKey = deliveryClaimKey(name, payload);
  const claim = claimDelivery(adapter.counterpart, {
    hook: name,
    key: claimKey,
    sessionId: said.sessionId,
    side: runningAsPlugin(process.env) ? "plugin" : "settings",
    observer: config.observer === true,
    once: firesOnce(name, payload)
  });
  if (claim.setAside !== undefined) {
    process.stderr.write(`[counterparts] ${name}: the claims file could not be read; set aside as ${claim.setAside} and made again
`);
  }
  if (claim.outcome === "lost") {
    process.stderr.write(`[counterparts] ${name} stood down by claim: another Counterparts hook (${claim.heldBy ?? "?"}) already took this event \u2014 two wirings are live in this host
`);
    try {
      adapter.counterpart.close();
    } finally {
      opened.end("claimed-elsewhere", { heldBy: claim.heldBy ?? null });
    }
    return;
  }
  const unclaimed = claim.outcome === "unclaimed" && claim.detail !== undefined && claim.detail !== "no session id" && claim.detail !== "observer" ? claim.detail : null;
  if (unclaimed !== null && claim.busy !== true) {
    process.stderr.write(`[counterparts] ${name} delivered unclaimed: ${unclaimed}
`);
  }
  let outcome = "ok";
  try {
    const input = toHookInput(payload, {
      scope,
      ...loaded.timeZone === undefined ? {} : { timeZone: loaded.timeZone }
    });
    const result = adapter.hook(name, input);
    outcome = result.reason;
    said.didWork = true;
    const delivery = deliverTurn(name, result, payload, name === "session-start" ? [adapter.notice(input), ...pluginLines, trouble] : null, adapter, input);
    if (delivery.stdout.length > 0) {
      process.stdout.write(delivery.stdout);
      said.wroteStdout = true;
    }
    if (delivery.stderr.length > 0)
      process.stderr.write(delivery.stderr);
    process.exitCode = delivery.exitCode;
    stampWhenOpened(payload, () => adapter.stampOpened(input));
    if (delivery.dropped !== null)
      adapter.noteNoticeDropped(delivery.dropped);
    if (delivery.overCap !== undefined) {
      adapter.noteOverCap(delivery.overCap);
      process.stderr.write(`[counterparts] adapter.envelope.overcap: ${JSON.stringify(delivery.overCap)}
`);
    }
    if (name === "user-prompt-submit") {
      for (const e of [...adapter.events("adapter.update.notice"), ...adapter.events("adapter.notice.dropped")]) {
        process.stderr.write(`[counterparts] ${e.name}: ${JSON.stringify(e.data)}
`);
      }
    }
  } finally {
    if (claim.outcome === "won" && claimKey !== null && claim.at !== undefined) {
      finishClaim(adapter.counterpart, claimKey, claim.at, Date.now(), claim.token);
    }
    adapter.counterpart.close();
  }
  opened.end(outcome, {
    ...unclaimed === null ? {} : { unclaimed: claim.code ?? "unknown", busy: claim.busy === true },
    ...claim.setAside === undefined ? {} : { claimsSetAside: true }
  });
}
function attendedOf(raw) {
  const v = (raw ?? "").trim().toLowerCase();
  if (v === "1" || v === "true")
    return { attended: true };
  if (v === "0" || v === "false")
    return { attended: false };
  return {};
}
function stampWhenOpened(payload, stamp) {
  if (!opensASession(payload))
    return;
  try {
    stamp();
  } catch {}
}
function isEntryPoint(argv1, url, binary = BINARY) {
  if (argv1 === undefined || binary !== null)
    return false;
  return resolve(argv1) === fileURLToPath(new URL(url));
}
function start() {
  usePrivateUmask();
  main().then(() => process.exit(process.exitCode === 2 ? 2 : 0), (err) => {
    const detail = err instanceof Error ? err.message : String(err);
    const remedy = `Set "dataDir" in ${hookConfigChoice().path}, or set ${DATA_DIR_ENV}.`;
    process.stderr.write(`[counterparts] hook stood down: ${describeGuardRefusal(err, remedy) ?? detail}
`);
    process.exit(0);
  });
}
if (isEntryPoint(process.argv[1], new URL("../adapters/claude-code/bin/hook.ts", import.meta.url).href))
  start();

export { CONFIG_PATH, RUNNER_PATH, NIGHTLY_PATH, hostConfig, hookConfigChoice, eventDirectory, FRESH_SESSION_SOURCES, sessionScope, startDirectory, hookScopeVerdict, pausedNotice, hookScopeContext, toHookInput, reachesTheOwner, fromClaudeCode, attendedOf, stampWhenOpened, isEntryPoint, start };
