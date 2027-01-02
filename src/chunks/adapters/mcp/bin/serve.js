#!/usr/bin/env bun
// @bun
import {
  ERROR_CODES,
  FrameReader,
  McpServer,
  encodeMessage,
  failure,
  hostScope,
  negotiateVersion,
  parseLine,
  success
} from "../../../chunk-054c950b.js";
import"../../../chunk-172ad9f4.js";
import"../../../chunk-2ade3ded.js";
import {
  claudeCodeHost
} from "../../../chunk-fa27954a.js";
import"../../../chunk-c02dbfde.js";
import"../../../chunk-c045e954.js";
import"../../../chunk-77af6749.js";
import"../../../chunk-367582eb.js";
import {
  SERVER_NAME,
  SERVER_VERSION
} from "../../../chunk-6d06cb01.js";
import {
  openEmbedder
} from "../../../chunk-a81d720f.js";
import {
  staleWindowsLine
} from "../../../chunk-ee10cbbf.js";
import {
  OBSERVER_ENV,
  SESSION_NOTICE_BUDGET_MS,
  doctorFindings,
  noticeMessage,
  observerFromEnv,
  unreadableStanceLine
} from "../../../chunk-411b4fc9.js";
import {
  claudeCodeProjectsDir
} from "../../../chunk-1413eeb3.js";
import {
  SPAWN_REFUSAL_PREFIX,
  SPAWN_START_COUNT_KEY,
  SPAWN_START_DATE_KEY,
  openLog
} from "../../../chunk-b39c8301.js";
import"../../../chunk-317e8952.js";
import {
  WORKER_RUNNER_PATH
} from "../../../chunk-0c6a4bdd.js";
import"../../../chunk-c8dc38f4.js";
import"../../../chunk-380983a1.js";
import"../../../chunk-975a8e5f.js";
import"../../../chunk-5219d2fe.js";
import {
  SidebarStatusWriter,
  keepPluginPresence,
  removeSidebarStatus,
  sidebarInstalled
} from "../../../chunk-d2dc950b.js";
import"../../../chunk-22e90a74.js";
import"../../../chunk-24e47d68.js";
import"../../../chunk-5ff42320.js";
import {
  wakeMeaningLine
} from "../../../chunk-9b4d69b5.js";
import {
  noteNpmLive,
  npmWiringForGate
} from "../../../chunk-86544422.js";
import"../../../chunk-0d94b435.js";
import {
  updateLineInputHere,
  updateNoticeLine,
  urgentUpdateLine
} from "../../../chunk-ebc4b707.js";
import {
  PLUGIN_ROOT_ENV,
  ensureFirstRun,
  installRoute,
  mcpGate,
  pluginOrigin,
  runningAsPlugin
} from "../../../chunk-55392637.js";
import {
  usePrivateUmask
} from "../../../chunk-7a44e632.js";
import"../../../chunk-85a9ca6e.js";
import {
  describeScopeTrouble,
  effectiveStance,
  lookupScope,
  readScopes,
  scopeCommandContext,
  scopesPath,
  stanceOfMode
} from "../../../chunk-dd0f420a.js";
import {
  loadConfig,
  lookBackOption,
  personCardsOption,
  readWriterTier,
  sameLinksOption,
  shareOptions,
  withEmbedderDefault,
  writerTierOption
} from "../../../chunk-a28ac745.js";
import {
  Counterpart
} from "../../../chunk-e7d45d1d.js";
import"../../../chunk-7de5b283.js";
import"../../../chunk-8fc1e08a.js";
import"../../../chunk-602bae14.js";
import {
  configLine,
  defaultConfigPath,
  implicitConfigRefusal,
  namedConfigRefusal,
  namedUnreadableRefusal,
  resolveConfigPath
} from "../../../chunk-8578025b.js";
import {
  installedVersion,
  manifestVersionOnDisk
} from "../../../chunk-ade0ea37.js";
import {
  markServerMade
} from "../../../chunk-ba607c3a.js";
import {
  BINARY,
  CODEX_HOST,
  claudeCodeEnvMarker,
  scriptArgs
} from "../../../chunk-92f1ae95.js";
import"../../../chunk-d277f789.js";
import"../../../chunk-ef0f0ec8.js";
import"../../../chunk-fd26aaee.js";
import"../../../chunk-216c3066.js";
import"../../../chunk-a586aaec.js";
import"../../../chunk-c6ee7cae.js";
import"../../../chunk-752a0cfc.js";
import"../../../chunk-dd282404.js";
import"../../../chunk-1dce11a4.js";
import"../../../chunk-db8e1fe7.js";
import"../../../chunk-5ec37d9b.js";
import"../../../chunk-665ad052.js";
import"../../../chunk-2a101a31.js";
import"../../../chunk-3400e54b.js";
import"../../../chunk-4497e4d3.js";
import"../../../chunk-797d98c2.js";
import"../../../chunk-2bd8e16b.js";
import"../../../chunk-f6b7d8de.js";
import {
  DATA_DIR_ENV,
  chosenDir,
  describeGuardRefusal,
  localDate
} from "../../../chunk-04a2ee62.js";

// src/adapters/mcp/bin/serve.ts
import { readFileSync } from "fs";
import { homedir } from "os";
import { resolve } from "path";
import { fileURLToPath } from "url";
import { parseArgs } from "util";
// src/adapters/mcp/stdio.ts
async function serveStdio(server, input, opts) {
  const reader = new FrameReader;
  const decoder = new TextDecoder;
  for await (const chunk of input) {
    const text = typeof chunk === "string" ? chunk : decoder.decode(chunk, { stream: true });
    for (const line of reader.feed(text)) {
      const parsed = parseLine(line);
      if (!parsed.ok) {
        opts.write(encodeMessage(failure(parsed.id, parsed.code, parsed.message)));
        continue;
      }
      let response;
      try {
        response = await server.handle(parsed.request);
      } catch (err) {
        const id = parsed.request.id;
        if (id === undefined)
          continue;
        opts.write(encodeMessage(failure(id, ERROR_CODES.INTERNAL_ERROR, String(err.message ?? err))));
        continue;
      }
      if (response !== null)
        opts.write(encodeMessage(response));
    }
  }
  if (reader.pending() > 0)
    opts.onTruncated?.(reader.pending());
}
// src/adapters/mcp/index.ts
function embedOf(embedder) {
  const candidate = embedder?.embed;
  return typeof candidate === "function" ? candidate : undefined;
}
function openServer(opts = {}) {
  const dir = chosenDir(opts);
  const embed = opts.embed ?? embedOf(opts.embedder);
  let server;
  const counterpart = Counterpart.open({
    ...embed === undefined ? {} : { embed },
    dir,
    ...opts.snapshotsDir === undefined ? {} : { snapshotsDir: opts.snapshotsDir },
    ...opts.timeZone === undefined ? {} : { timeZone: opts.timeZone },
    ...opts.pageWriterMode === undefined ? {} : { pageWriterMode: opts.pageWriterMode },
    ...opts.shares === undefined ? {} : { shares: opts.shares },
    ...opts.sharesPerWeek === undefined ? {} : { sharesPerWeek: opts.sharesPerWeek },
    ...opts.sameLinks === undefined ? {} : { sameLinks: opts.sameLinks },
    ...opts.personCards === "off" ? { personCards: "off" } : {},
    ...opts.walPages === undefined ? {} : { walPages: opts.walPages },
    ...opts.comingUpAhead === true ? { comingUpAhead: true } : {},
    ...opts.lookBack === true ? { lookBack: true } : {},
    ...opts.toldSurface === undefined ? {} : { toldSurface: opts.toldSurface },
    ...opts.observer === undefined ? {} : { observer: opts.observer },
    onEvent: (e) => {
      server?.sawEvent(e);
      opts.onCounterpartEvent?.(e);
    },
    ...opts.storeNow === undefined ? {} : { now: opts.storeNow }
  });
  server = new McpServer({
    counterpart,
    ...opts.session === undefined ? {} : { session: opts.session },
    ...opts.scope === undefined ? {} : { scope: opts.scope },
    ...opts.embedder === undefined ? {} : { embedder: opts.embedder },
    ...opts.registryDir === undefined ? {} : { registryDir: opts.registryDir },
    ...opts.scopesFile === undefined ? {} : { scopesFile: opts.scopesFile },
    ...opts.scopeCommand === undefined ? {} : { scopeCommand: opts.scopeCommand },
    ...opts.install === undefined ? {} : { install: opts.install },
    ...opts.sessionTtlMs === undefined ? {} : { sessionTtlMs: opts.sessionTtlMs },
    ...opts.keepsWakeFresh === undefined ? {} : { keepsWakeFresh: opts.keepsWakeFresh },
    ...opts.resultCeilingChars === undefined ? {} : { resultCeilingChars: opts.resultCeilingChars },
    ...opts.host === undefined ? {} : { host: opts.host },
    ...opts.canary === undefined ? {} : { canary: opts.canary },
    ...opts.lifecycle === undefined ? {} : { lifecycle: opts.lifecycle },
    ...opts.wakeNotice === undefined ? {} : { wakeNotice: opts.wakeNotice },
    ...opts.removal === undefined ? {} : { removal: opts.removal },
    ...opts.nights === undefined ? {} : { nights: opts.nights },
    ...opts.manifestVersion === undefined ? {} : { manifestVersion: opts.manifestVersion },
    ...opts.pluginVersion === undefined ? {} : { pluginVersion: opts.pluginVersion },
    ...opts.env === undefined ? {} : { env: opts.env },
    ...opts.launchObserver === undefined ? {} : { launchObserver: opts.launchObserver },
    ...opts.transcripts === undefined ? {} : { transcripts: opts.transcripts },
    ...opts.writerTier === undefined ? {} : { writerTier: opts.writerTier },
    ...opts.onEvent === undefined ? {} : { onEvent: opts.onEvent },
    ...opts.afterCall === undefined ? {} : { afterCall: opts.afterCall },
    ...opts.now === undefined ? {} : { now: opts.now }
  });
  return server;
}

// src/adapters/mcp/stood-down.ts
function stoodDownServer(instructions) {
  return {
    handle(request) {
      const id = request.id;
      if (id === undefined)
        return Promise.resolve(null);
      const params = request.params ?? {};
      switch (request.method) {
        case "initialize":
          return Promise.resolve(success(id, {
            protocolVersion: negotiateVersion(params["protocolVersion"]),
            capabilities: { tools: { listChanged: false } },
            serverInfo: { name: SERVER_NAME, version: SERVER_VERSION },
            instructions
          }));
        case "tools/list":
          return Promise.resolve(success(id, { tools: [] }));
        case "ping":
          return Promise.resolve(success(id, {}));
        default:
          return Promise.resolve(failure(id, ERROR_CODES.METHOD_NOT_FOUND, `${request.method}: this server is standing down. ${instructions}`));
      }
    }
  };
}

// src/adapters/mcp/bin/serve.ts
var CONFIG_PATH = defaultConfigPath();
var ENV = {
  session: "COUNTERPARTS_SESSION",
  scope: "COUNTERPARTS_SCOPE",
  dir: "COUNTERPARTS_DATA_DIR",
  observer: OBSERVER_ENV
};
function launchOptions(argv, env) {
  const { values } = parseArgs({
    args: [...argv],
    options: {
      session: { type: "string" },
      scope: { type: "string" },
      dir: { type: "string" },
      owner: { type: "boolean" },
      observer: { type: "boolean" },
      config: { type: "string" },
      host: { type: "string" },
      "writer-tier": { type: "string" }
    },
    strict: false
  });
  const observer = observerFromEnv(env, values["observer"] === true, ENV.observer);
  const unreadable = [];
  if (observer.malformed !== null) {
    unreadable.push(unreadableStanceLine(ENV.observer, observer.malformed, "standing down to observer stance"));
  }
  const session = values["session"] ?? env[ENV.session];
  const scope = values["scope"] ?? env[ENV.scope];
  const dir = values["dir"] ?? env[ENV.dir];
  return {
    ...session === undefined || session.length === 0 ? {} : { session },
    ...scope === undefined || scope.length === 0 ? {} : { scope },
    ...dir === undefined || typeof dir === "string" && dir.trim().length === 0 ? {} : { dir },
    ...values["host"] === CODEX_HOST ? { host: CODEX_HOST } : {},
    ...typeof values["writer-tier"] === "string" ? { writerTier: readWriterTier({ tier: values["writer-tier"] }) } : {},
    observer: observer.on,
    unreadable
  };
}
function questionEmbedder(path = CONFIG_PATH) {
  let raw;
  try {
    raw = JSON.parse(readFileSync(path, "utf8"));
  } catch {
    raw = undefined;
  }
  const load = loadConfig(raw);
  const config = withEmbedderDefault(load.config);
  return {
    reason: load.reason,
    ...config.snapshots?.dir === undefined ? {} : { snapshotsDir: config.snapshots.dir },
    ...config.timeZone === undefined ? {} : { timeZone: config.timeZone },
    ...config.pageWriter?.mode === undefined ? {} : { pageWriterMode: config.pageWriter.mode },
    embedder: openEmbedder(config),
    config
  };
}
function desktopDoctorNotice(input) {
  try {
    const refusals = {};
    for (const [key, value] of input.store.metaWithPrefix(SPAWN_REFUSAL_PREFIX)) {
      const n = Number(value);
      if (n > 0)
        refusals[key.slice(SPAWN_REFUSAL_PREFIX.length)] = n;
    }
    const startsDate = input.store.getMeta(SPAWN_START_DATE_KEY) ?? null;
    const findings = doctorFindings({
      configPath: input.configPath,
      configReason: null,
      config: input.config,
      dir: input.config.dataDir ?? input.store.dir,
      store: input.store,
      today: input.today,
      refusals,
      starts: { date: startsDate, count: Number(input.store.getMeta(SPAWN_START_COUNT_KEY) ?? "0") },
      budgetMs: SESSION_NOTICE_BUDGET_MS,
      install: installRoute(process.env)
    });
    return noticeMessage(findings);
  } catch {
    return null;
  }
}
function desktopWakeNotice(input) {
  let meaning = null;
  let stale = null;
  let urgent = null;
  let update = null;
  try {
    const env = input.env ?? process.env;
    meaning = input.night === true ? null : wakeMeaningLine({ config: input.config, store: input.store, install: installRoute(env), env, today: input.today });
    stale = input.night === true ? null : staleWindowsLine({ store: input.store, fallback: { route: "either", codeTab: false }, now: Date.now(), selfPid: input.selfPid ?? process.pid })?.line ?? null;
    const onDisk = (input.onDisk ?? manifestVersionOnDisk)();
    if (input.night !== true && onDisk === installedVersion()) {
      const lineInput = updateLineInputHere({
        store: input.store,
        configPath: input.configPath,
        config: input.config,
        route: installRoute(env),
        today: input.today,
        env,
        home: input.home ?? homedir()
      });
      urgent = urgentUpdateLine(lineInput);
      if ([stale, urgent, meaning].filter((l) => l !== null).length < 3)
        update = updateNoticeLine({ ...lineInput, urgentSaid: urgent !== null });
    }
  } catch {
    meaning = null;
  }
  const lines = [desktopDoctorNotice(input), stale, urgent, meaning, update].filter((l) => l !== null);
  return lines.length === 0 ? null : lines.join(`
`);
}
function serverConfigChoice(argv = process.argv.slice(2), env = process.env) {
  return resolveConfigPath(argv, env);
}
var SIDEBAR_START_MS = 3000;
var SIDEBAR_AFTER_CALL_MS = 1500;
var SIDEBAR_WATCH_MS = 15000;
async function main() {
  const { unreadable: stanceNotices, ...opts } = launchOptions(process.argv.slice(2), process.env);
  for (const line of stanceNotices)
    process.stderr.write(`${line}
`);
  const choice = serverConfigChoice();
  if (runningAsPlugin(process.env)) {
    const home = homedir();
    const projectDir = process.env["CLAUDE_PROJECT_DIR"] ?? process.cwd();
    const wiring = npmWiringForGate({ home, env: process.env, cwd: projectDir, configPath: choice.path, read: { hooks: false } });
    const gate = mcpGate(wiring, home, wiring.mcp.some((m) => m.live) ? pluginOrigin({ home, env: process.env, cwd: projectDir }) : undefined);
    if (gate.standDown) {
      process.stderr.write(`[counterparts] plugin server stood down: the npm install's server is registered in this host
`);
      const stopPresence = (namedConfigRefusal(choice) ?? implicitConfigRefusal(choice)) === null ? keepPluginPresence(choice.path) : null;
      await serveStdio(stoodDownServer(gate.instructions ?? ""), process.stdin, {
        write: (chunk) => {
          process.stdout.write(chunk);
        }
      });
      stopPresence?.();
      return;
    }
    try {
      const first = ensureFirstRun({ choice, env: process.env, home });
      if (first.detail !== undefined)
        process.stderr.write(`[counterparts] plugin first run ${first.state}: ${first.detail}
`);
    } catch (err) {
      process.stderr.write(`[counterparts] plugin first run threw: ${err instanceof Error ? err.message : String(err)}
`);
    }
  }
  const refusal = namedConfigRefusal(choice) ?? implicitConfigRefusal(choice);
  if (refusal !== null) {
    process.stderr.write(`${refusal}
`);
    process.exitCode = 1;
    return;
  }
  const { embedder, reason, snapshotsDir, timeZone, pageWriterMode, config } = questionEmbedder(choice.path);
  const unreadable = namedUnreadableRefusal(choice, reason);
  if (unreadable !== null) {
    process.stderr.write(`${unreadable}
`);
    process.exitCode = 1;
    return;
  }
  if (!runningAsPlugin(process.env)) {
    noteNpmLive({ configPath: choice.path, home: homedir(), env: process.env, build: installedVersion(), force: true });
  }
  process.stderr.write(`[counterparts] config: ${configLine(choice)}
`);
  const scopesFile = scopesPath(choice.path);
  const scopeRead = readScopes(scopesFile);
  const serverScope = hostScope(opts.scope)?.scope ?? process.cwd();
  const scopeVerdict = lookupScope(scopeRead.registry, serverScope);
  const trouble = describeScopeTrouble(scopeRead, scopesFile);
  if (trouble !== null)
    process.stderr.write(`${trouble}
`);
  const stance = effectiveStance(opts.observer, scopeVerdict.mode);
  if (stance !== "on" || scopeVerdict.mode !== "unset") {
    process.stderr.write(`[counterparts] scope: ${serverScope} is ${scopeVerdict.mode}` + `${scopeVerdict.matched === null ? "" : ` (set by ${scopeVerdict.matched})`}` + ` \u2014 this server runs ${stance}.
`);
  }
  let log = null;
  const toLog = (e) => log?.event(e);
  const registryObserver = stanceOfMode(scopeVerdict.mode) === "observer";
  const startedByClaudeCode = claudeCodeEnvMarker(process.env) !== null;
  const launch = opts;
  let sidebar = null;
  const server = openServer({
    ...launch,
    toldSurface: "local",
    onEvent: toLog,
    afterCall: () => sidebar?.schedule(SIDEBAR_AFTER_CALL_MS),
    onCounterpartEvent: toLog,
    observer: opts.observer || registryObserver && startedByClaudeCode,
    ...registryObserver && !startedByClaudeCode && !opts.observer ? { launchObserver: true } : {},
    scopesFile,
    scopeCommand: scopeCommandContext({
      configPath: choice.path,
      pluginRoot: runningAsPlugin(process.env) ? process.env[PLUGIN_ROOT_ENV] ?? null : null,
      home: homedir()
    }),
    install: installRoute(process.env),
    ...launch.host === CODEX_HOST ? {} : {
      transcripts: {
        host: claudeCodeHost({
          config,
          env: process.env,
          route: installRoute(process.env),
          store: { getMeta: (key) => server.counterpart.store.getMeta(key) },
          projectsDir: claudeCodeProjectsDir(process.env, homedir())
        }),
        everywhere: config.transcripts?.everywhere === true
      }
    },
    embedder,
    ...snapshotsDir === undefined ? {} : { snapshotsDir },
    ...timeZone === undefined ? {} : { timeZone },
    ...pageWriterMode === undefined ? {} : { pageWriterMode },
    ...shareOptions(config),
    ...sameLinksOption(config),
    ...personCardsOption(config),
    ...lookBackOption(config),
    ...launch.writerTier === undefined ? writerTierOption(config) : { writerTier: launch.writerTier },
    lifecycle: {
      config,
      configPath: choice.path,
      command: process.execPath,
      args: scriptArgs(WORKER_RUNNER_PATH)
    },
    wakeNotice: ({ night }) => {
      const store = server.counterpart.store;
      return desktopWakeNotice({
        store,
        config,
        configPath: choice.path,
        today: localDate(Date.now(), store.zone()),
        night
      });
    }
  });
  if (server.counterpart.store.created) {
    try {
      markServerMade(server.counterpart.store);
    } catch {}
  }
  server.recordLaunch();
  const opened = openLog({
    dataDir: server.counterpart.store.dir,
    proc: "mcp",
    session: () => server.session,
    ...timeZone === undefined ? {} : { timeZone },
    observer: server.observer || stance === "off"
  });
  log = opened;
  opened.start({ boundSession: server.launchedSession !== null });
  const sidebarWanted = () => sidebarInstalled(process.env, homedir(), choice.path);
  const sidebarArmed = !server.observer && stance !== "off";
  if (!sidebarArmed && !sidebarWanted())
    removeSidebarStatus(choice.path);
  if (sidebarArmed) {
    const store = server.counterpart.store;
    sidebar = new SidebarStatusWriter({
      configPath: choice.path,
      dataDir: store.dir,
      ...timeZone === undefined ? {} : { timeZone },
      wanted: sidebarWanted,
      newestSeq: () => store.eventLog({ order: "desc", limit: 1 })[0]?.seq ?? null,
      onWrite: (w) => toLog({ name: "mcp.sidebar", data: { written: w.written, reason: w.reason, bytes: w.bytes, ms: w.ms } })
    });
    sidebar.schedule(SIDEBAR_START_MS);
    sidebar.watch(SIDEBAR_WATCH_MS);
  }
  try {
    await serveStdio(server, process.stdin, {
      write: (chunk) => {
        process.stdout.write(chunk);
      }
    });
    opened.end("stdin-closed");
  } catch (err) {
    opened.threw(err);
    throw err;
  } finally {
    sidebar?.stop();
    server.forgetLaunch();
    server.counterpart.close();
  }
}
function isEntryPoint(argv1, url, binary = BINARY) {
  if (argv1 === undefined || binary !== null)
    return false;
  return resolve(argv1) === fileURLToPath(new URL(url));
}
function start() {
  usePrivateUmask();
  main().then(() => process.exit(process.exitCode === 1 ? 1 : 0), (err) => {
    const detail = err instanceof Error ? err.message : String(err);
    const remedy = `Name the store: --dir <path>, or ${DATA_DIR_ENV}.`;
    process.stderr.write(`${describeGuardRefusal(err, remedy) ?? `[counterparts] server did not start: ${detail}`}
`);
    process.exit(1);
  });
}
if (isEntryPoint(process.argv[1], new URL("../../../../adapters/mcp/bin/serve.ts", import.meta.url).href))
  start();
export {
  start,
  serverConfigChoice,
  questionEmbedder,
  launchOptions,
  isEntryPoint,
  desktopWakeNotice,
  desktopDoctorNotice,
  SIDEBAR_WATCH_MS,
  SIDEBAR_START_MS,
  SIDEBAR_AFTER_CALL_MS,
  ENV,
  CONFIG_PATH
};
