// @bun
import {
  claudeCodeHost
} from "./chunk-fa27954a.js";
import {
  refreshTranscripts
} from "./chunk-c02dbfde.js";
import {
  backfillVectors,
  laggedSemantic
} from "./chunk-6153fbfc.js";
import {
  sweepHeldRemovals
} from "./chunk-fba01078.js";
import {
  identityCacheFor,
  openEmbedder
} from "./chunk-a81d720f.js";
import {
  claudeCodeProjectsDir
} from "./chunk-1413eeb3.js";
import {
  openLog
} from "./chunk-b39c8301.js";
import {
  DATA_DIR_ENV,
  SCOPE_ENV,
  SESSION_ENV,
  STORE_CLOCK_OFFSET_ENV,
  STORE_WAL_PAGES_ENV,
  WATCHDOG_ENV
} from "./chunk-0c6a4bdd.js";
import {
  removeSidebarStatus,
  sidebarInstalled,
  writeSidebarStatus
} from "./chunk-d2dc950b.js";
import {
  askedOff,
  claudeAutoUpdate,
  pluginMarket,
  runUpdateCheck
} from "./chunk-ebc4b707.js";
import {
  installRoute
} from "./chunk-55392637.js";
import {
  usePrivateUmask
} from "./chunk-7a44e632.js";
import {
  scopesPath
} from "./chunk-dd0f420a.js";
import {
  loadConfig,
  retentionClocks,
  runSnapshot,
  withBudgetDefault,
  withEmbedderDefault
} from "./chunk-a28ac745.js";
import {
  Counterpart
} from "./chunk-e7d45d1d.js";
import {
  RUNNER_FAILED_EVENT
} from "./chunk-8fc1e08a.js";
import {
  configLine,
  defaultConfigPath,
  implicitConfigRefusal,
  namedConfigRefusal,
  namedUnreadableRefusal,
  resolveConfigPath
} from "./chunk-8578025b.js";
import {
  hostSessionEvidence,
  installedVersion,
  rewindWriteUps,
  writeUpSources
} from "./chunk-ade0ea37.js";
import {
  BINARY,
  TRANSPILED
} from "./chunk-92f1ae95.js";
import {
  PAGE_HELD_SETTLE_MS
} from "./chunk-752a0cfc.js";
import {
  RETENTION_EVENT,
  planRetention,
  planUnboundLines,
  recordCoverage,
  retentionRow,
  retentionRuns,
  strikeSpans
} from "./chunk-1dce11a4.js";
import {
  clearIdleCarries
} from "./chunk-db8e1fe7.js";
import {
  dataDir,
  describeGuardRefusal
} from "./chunk-04a2ee62.js";

// src/adapters/claude-code/bin/runner.ts
import { readFileSync, statfsSync } from "fs";
import { homedir, tmpdir } from "os";
import { resolve } from "path";
import { fileURLToPath } from "url";

// src/core/remember/retention.ts
import { closeSync, mkdirSync, openSync, readdirSync, rmSync } from "fs";
import { join } from "path";
var RETENTION_LATCH_DIR = "retention";
var LATCHES_KEPT = 31;
var EMPTY_REPORT = {
  scopes: 0,
  deleted: 0,
  keptOwed: 0,
  keptYoung: 0,
  keptLive: 0,
  failed: 0,
  lines: 0,
  bytes: 0,
  unboundLines: 0,
  unboundSessions: []
};
function takeLatch(buffer, date) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date))
    return "failed";
  const dir = join(buffer.root, RETENTION_LATCH_DIR);
  try {
    mkdirSync(dir, { recursive: true });
    closeSync(openSync(join(dir, `${date}.latch`), "wx"));
  } catch (err) {
    return err.code === "EEXIST" ? "held" : "failed";
  }
  try {
    const latches = readdirSync(dir).filter((n) => /^\d{4}-\d{2}-\d{2}\.latch$/.test(n)).sort();
    for (const old of latches.slice(0, Math.max(0, latches.length - LATCHES_KEPT))) {
      rmSync(join(dir, old), { force: true });
    }
  } catch {}
  return "taken";
}
function pruneRetention(buffer, sources, opts) {
  if (buffer.observer) {
    buffer.emit("remember.observer.standdown", undefined, { site: "strike" });
    return { ...EMPTY_REPORT, reason: "OBSERVER" };
  }
  const latch = takeLatch(buffer, opts.date);
  if (latch === "held")
    return { ...EMPTY_REPORT, reason: "ALREADY_RAN" };
  if (latch === "failed")
    return { ...EMPTY_REPORT, reason: "IO_FAILED" };
  opts.onLatched?.();
  const plan = planRetention(buffer, sources);
  const doomed = new Map;
  for (const h of plan) {
    if (h.verdict !== "deleted")
      continue;
    for (const scope of h.scopes) {
      const list = doomed.get(scope) ?? [];
      list.push(h.session);
      doomed.set(scope, list);
    }
  }
  const failedSessions = new Set;
  let lines = 0;
  let observed = false;
  let ioFailed = false;
  for (const [scope, sessions] of doomed) {
    const struck = strikeSpans(buffer, { scope, sessions, by: "retention" });
    if (struck.reason === "OBSERVER" || struck.reason === "IO_FAILED") {
      for (const s of sessions)
        failedSessions.add(s);
      if (struck.reason === "OBSERVER")
        observed = true;
      else
        ioFailed = true;
      continue;
    }
    lines += struck.struck;
  }
  let unboundLines = 0;
  let unboundBytes = 0;
  const unboundSessions = new Set;
  for (const aged of planUnboundLines(buffer, sources)) {
    const struck = strikeSpans(buffer, { scope: aged.scope, hashes: aged.hashes, within: aged.session, by: "retention" });
    if (struck.struck > 0)
      unboundSessions.add(aged.session);
    if (struck.reason === "OBSERVER" || struck.reason === "IO_FAILED") {
      failedSessions.add(aged.session);
      if (struck.reason === "OBSERVER")
        observed = true;
      else
        ioFailed = true;
      continue;
    }
    lines += struck.struck;
    unboundLines += struck.struck;
    unboundBytes += aged.bytes;
  }
  const deletedPlan = plan.filter((h) => h.verdict === "deleted" && !failedSessions.has(h.session));
  const report = {
    reason: observed ? "OBSERVER" : ioFailed ? "IO_FAILED" : deletedPlan.length > 0 || unboundLines > 0 ? "PRUNED" : "NOTHING",
    scopes: new Set(plan.flatMap((h) => h.scopes)).size,
    deleted: deletedPlan.length,
    keptOwed: plan.filter((h) => h.verdict === "kept-owed").length,
    keptYoung: plan.filter((h) => h.verdict === "kept-young").length,
    keptLive: plan.filter((h) => h.verdict === "kept-live").length,
    failed: failedSessions.size,
    lines,
    bytes: deletedPlan.reduce((n, h) => n + h.bytes, 0) + unboundBytes,
    unboundLines,
    unboundSessions: [...unboundSessions]
  };
  buffer.emit("remember.retention", undefined, {
    reason: report.reason,
    scopes: report.scopes,
    deleted: report.deleted,
    keptOwed: report.keptOwed,
    keptYoung: report.keptYoung,
    keptLive: report.keptLive,
    failed: report.failed,
    lines: report.lines,
    unboundLines: report.unboundLines
  });
  return report;
}

// src/adapters/claude-code/bin/runner.ts
var CONFIG_PATH = defaultConfigPath();
function runnerConfigChoice(argv = process.argv.slice(2), env = process.env) {
  return resolveConfigPath(argv, env);
}
var RESTEM_BUDGET_MS = 5000;
var EMPTY_RETENTION = {
  reason: "NOTHING",
  scopes: 0,
  deleted: 0,
  keptOwed: 0,
  keptYoung: 0,
  keptLive: 0,
  failed: 0,
  lines: 0,
  bytes: 0,
  unboundLines: 0,
  unboundSessions: []
};
var retentionHost = hostSessionEvidence;
function retentionJob(input) {
  const { counterpart, date } = input;
  const emit = input.onEvent ?? (() => {});
  const none = { date, report: null, recorded: false, code: null };
  if (counterpart.observer)
    return { ...none, reason: "observer" };
  const store = counterpart.store;
  try {
    if (retentionRuns(store).some((r) => r.date === date))
      return { ...none, reason: "already-ran" };
    const sources = writeUpSources(store, input.clocks ?? {});
    const started = () => {
      try {
        store.appendEvent({
          name: RETENTION_EVENT,
          day: store.livedDay(),
          payload: retentionRow({ ...EMPTY_RETENTION, reason: "STARTED" }, date, sources),
          dedupKey: `${RETENTION_EVENT}:${date}:started`
        });
      } catch (err) {
        emit("retention.record.failed", { code: err instanceof Error ? err.name : "UNKNOWN" });
      }
    };
    const report = pruneRetention(counterpart.spans, sources, { date, onLatched: started });
    if (report.reason === "ALREADY_RAN") {
      if (!retentionRuns(store).some((r) => r.date === date)) {
        try {
          store.appendEvent({
            name: RETENTION_EVENT,
            day: store.livedDay(),
            payload: retentionRow({ ...EMPTY_RETENTION, reason: "LATCH_HELD" }, date, sources),
            dedupKey: `${RETENTION_EVENT}:${date}:held`
          });
        } catch (err) {
          emit("retention.record.failed", { code: err instanceof Error ? err.name : "UNKNOWN" });
        }
      }
      return { ...none, reason: "already-ran" };
    }
    if (report.reason === "IO_FAILED" && report.failed === 0 && report.scopes === 0) {
      return { ...none, reason: "failed", code: "LATCH_FAILED" };
    }
    for (const session of report.unboundSessions)
      rewindWriteUps(store, session);
    let recorded = false;
    try {
      store.appendEvent({
        name: RETENTION_EVENT,
        day: store.livedDay(),
        payload: retentionRow(report, date, sources),
        dedupKey: `${RETENTION_EVENT}:${date}`
      });
      recorded = true;
    } catch (err) {
      emit("retention.record.failed", { code: err instanceof Error ? err.name : "UNKNOWN" });
    }
    emit("runner.retention", {
      reason: report.reason,
      deleted: report.deleted,
      keptOwed: report.keptOwed,
      keptYoung: report.keptYoung,
      keptLive: report.keptLive,
      failed: report.failed,
      lines: report.lines,
      unboundLines: report.unboundLines,
      recorded
    });
    return { reason: "ran", date, report, recorded, code: null };
  } catch (err) {
    const code = err !== null && typeof err === "object" && typeof err.code === "string" ? err.code : err instanceof Error ? err.name : "UNKNOWN";
    emit("retention.failed", { code });
    return { ...none, reason: "failed", code };
  }
}
var STEP_CPU_FROM_MS = 5;
var TRANSCRIPT_WORKER_BUDGET_MS = 3000;
function stepClock() {
  const out = {};
  let wallAt = performance.now();
  let cpuAt = process.cpuUsage();
  let peak = 0;
  return {
    lap(step) {
      const wall = performance.now();
      const cpu = process.cpuUsage();
      const ms = Math.round(wall - wallAt);
      out[step] = ms;
      if (ms >= STEP_CPU_FROM_MS) {
        out[`cpu.${step}`] = Math.round((cpu.user - cpuAt.user + cpu.system - cpuAt.system) / 1000);
      }
      peak = Math.max(peak, process.memoryUsage().rss);
      wallAt = wall;
      cpuAt = cpu;
    },
    row() {
      const cpu = process.cpuUsage();
      return { ...out, cpu: Math.round((cpu.user + cpu.system) / 1000), rssMb: Math.round(peak / 1048576) };
    }
  };
}
async function runOnce(input) {
  const { config } = input;
  const emit = input.onEvent ?? (() => {});
  const steps = stepClock();
  if (config.dataDir === undefined || config.dataDir.trim().length === 0) {
    emit("runner.refused", { reason: "no-data-dir" });
    return { ran: false, reason: "no-data-dir", swept: 0, minted: 0, code: null, lag: null, backfill: null, snapshot: null, retention: null };
  }
  if (config.observer === true) {
    emit("runner.refused", { reason: "observer" });
    return { ran: false, reason: "observer", swept: 0, minted: 0, code: null, lag: null, backfill: null, snapshot: null, retention: null };
  }
  const identityCache = identityCacheFor(config);
  const embedder = input.embedder !== undefined ? input.embedder : openEmbedder(config, { onEvent: emit, ...identityCache === undefined ? {} : { identityCache } });
  steps.lap("embedder");
  const counterpart = Counterpart.open({
    dir: config.dataDir,
    ...config.snapshots?.dir === undefined ? {} : { snapshotsDir: config.snapshots.dir },
    ...embedder === null ? {} : { embed: embedder.embed, vectors: embedder },
    ...config.injectionBudgetBytes === undefined ? {} : { budgetBytes: config.injectionBudgetBytes },
    ...config.timeZone === undefined ? {} : { timeZone: config.timeZone },
    ...config.sameLinks === undefined ? {} : { sameLinks: config.sameLinks },
    ...config.personCards === "off" ? { personCards: "off" } : {},
    ...input.storeNow === undefined ? {} : { now: input.storeNow },
    ...input.walPages === undefined ? {} : { walPages: input.walPages },
    build: input.build === undefined ? installedVersion() : input.build,
    onEvent: (e) => emit(e.name, { ...e.data ?? {} })
  });
  const today = input.date ?? counterpart.store.today();
  const updatesAsked = input.updateCheck === undefined ? false : askedOff(counterpart.store, { failClosed: true });
  steps.lap("open");
  let lag = null;
  let backfill = null;
  try {
    if (input.session !== undefined && input.session.length > 0 && input.scope !== undefined && input.scope.length > 0) {
      lag = await laggedSemantic({
        counterpart,
        sessionId: input.session,
        scope: input.scope,
        embedder,
        onEvent: emit
      });
    }
    steps.lap("lag");
    backfill = await backfillVectors({ counterpart, embedder, onEvent: emit });
  } catch (err) {
    const code = err instanceof Error ? err.name : "UNKNOWN";
    emit("vectors.failed", { code });
    noteFailure(counterpart, emit, code, "vectors", today);
  }
  steps.lap("backfill");
  try {
    const r = counterpart.store.reindexPending();
    if (r.indexed + r.deindexed + r.failed + r.left > 0)
      emit("runner.reindexed", { indexed: r.indexed, deindexed: r.deindexed, failed: r.failed, left: r.left });
  } catch (err) {
    noteFailure(counterpart, emit, err instanceof Error ? err.name : "UNKNOWN", "reindex", today);
  }
  steps.lap("reindex");
  let terms;
  try {
    const r = counterpart.store.restemIndex({ budgetMs: RESTEM_BUDGET_MS });
    if (r.examined > 0) {
      terms = r;
      emit("runner.terms", { ready: r.ready, examined: r.examined, changed: r.changed, ms: r.ms });
    }
  } catch (err) {
    noteFailure(counterpart, emit, err instanceof Error ? err.name : "UNKNOWN", "terms", today);
  }
  steps.lap("terms");
  let postings;
  try {
    const r = counterpart.store.coverPostingsIndex();
    if (r.built) {
      postings = { ms: r.ms };
      emit("runner.postings", { ms: r.ms });
    }
  } catch (err) {
    noteFailure(counterpart, emit, err instanceof Error ? err.name : "UNKNOWN", "postings", today);
  }
  steps.lap("postings");
  let readIndexes;
  try {
    const r = counterpart.store.buildReadIndexes();
    if (r.built.length > 0) {
      readIndexes = { built: r.built, ms: r.ms };
      emit("runner.read-indexes", { built: r.built.join(","), ms: r.ms });
    }
  } catch (err) {
    noteFailure(counterpart, emit, err instanceof Error ? err.name : "UNKNOWN", "read-indexes", today);
  }
  steps.lap("indexes");
  let snapshotReport = null;
  let vacuumReport;
  let transcriptsReport;
  let retentionReport = null;
  let result;
  try {
    const report = await counterpart.sessionEnd({
      date: today,
      at: today,
      sweep: { skipped: "not-opted-in" },
      ...input.session === undefined ? {} : { session: input.session }
    });
    steps.lap("cycle");
    const swept = report.sweeps.reduce((n, s) => n + s.spansSwept, 0);
    const minted = report.sweeps.reduce((n, s) => n + s.proposals, 0);
    emit("runner.done", {
      day: report.cycle.day,
      scopes: report.sweeps.length,
      swept,
      minted,
      edges: report.edges.reason,
      carried: report.carried?.reason ?? "threw",
      carriedRows: report.carried?.rows ?? 0,
      sweep: "next-session"
    });
    try {
      counterpart.self.keepHeldPage({ settledMs: PAGE_HELD_SETTLE_MS });
    } catch {}
    steps.lap("held");
    if (report.cycle.held === undefined) {
      try {
        const wake = counterpart.refreshWake({ at: today });
        if (wake.reason !== "current")
          emit("runner.wake", { reason: wake.reason, triggers: wake.triggers.join(","), bytes: wake.bytes });
      } catch (err) {
        noteFailure(counterpart, emit, err instanceof Error ? err.name : "UNKNOWN", "wake", today);
      }
    } else {
      emit("runner.wake", { reason: "held-elsewhere", triggers: "", bytes: 0 });
    }
    steps.lap("wake");
    result = {
      ran: true,
      reason: "ran",
      swept,
      minted,
      code: null,
      lag,
      backfill,
      snapshot: null,
      retention: null,
      ...terms === undefined ? {} : { terms },
      ...postings === undefined ? {} : { postings },
      ...readIndexes === undefined ? {} : { readIndexes }
    };
  } catch (err) {
    const code = err !== null && typeof err === "object" && typeof err.code === "string" ? err.code : "UNKNOWN";
    emit("runner.failed", { code });
    noteFailure(counterpart, emit, code, "sessionEnd", today);
    result = { ran: false, reason: "failed", swept: 0, minted: 0, code, lag, backfill, snapshot: null, retention: null };
    steps.lap("cycle");
  } finally {
    try {
      const host = hostSessionEvidence(counterpart.store);
      const covered = recordCoverage(counterpart.spans, counterpart.store, {
        now: counterpart.store.now(),
        zone: counterpart.store.zone(),
        host: (s) => ({ endedAt: host(s).endedAt })
      });
      emit("runner.coverage", { ...covered });
    } catch (err) {
      emit("coverage.threw", { code: err instanceof Error ? err.name : "UNKNOWN" });
    }
    steps.lap("coverage");
    try {
      retentionReport = retentionJob({ counterpart, date: today, clocks: retentionClocks(config), onEvent: emit });
      if (retentionReport.reason === "failed") {
        noteFailure(counterpart, emit, retentionReport.code ?? "UNKNOWN", "retention", today);
      }
    } catch (err) {
      emit("retention.threw", { code: err instanceof Error ? err.name : "UNKNOWN" });
    }
    steps.lap("retention");
    try {
      const cleared = clearIdleCarries(counterpart.store, retentionClocks(config).maxMs);
      if (cleared > 0)
        emit("runner.carries", { cleared });
    } catch (err) {
      emit("carries.threw", { code: err instanceof Error ? err.name : "UNKNOWN" });
    }
    steps.lap("carries");
    try {
      const swept = sweepHeldRemovals(counterpart.store, {
        ...input.now === undefined ? {} : { now: input.now() },
        onEvent: emit
      });
      if (swept.due > 0)
        emit("runner.holds", { due: swept.due, erased: swept.erased.length, failed: swept.failed.length });
    } catch (err) {
      emit("holds.threw", { code: err instanceof Error ? err.name : "UNKNOWN" });
    }
    steps.lap("removals");
    if (input.transcripts !== undefined) {
      try {
        const t = input.transcripts;
        const refreshed = refreshTranscripts({
          dataDir: config.dataDir,
          wiring: {
            buffer: counterpart.spans,
            meta: counterpart.store,
            ...t.scopesFile === undefined ? {} : { scopesFile: t.scopesFile },
            ...t.host === undefined ? {} : { host: (captured, aid) => t.host?.(captured, counterpart.store, aid) ?? null }
          },
          budgetMs: t.budgetMs ?? TRANSCRIPT_WORKER_BUDGET_MS,
          now: counterpart.store.now()
        });
        if (refreshed.index === null) {
          transcriptsReport = { unavailable: refreshed.reason };
          emit("runner.transcripts", { unavailable: refreshed.reason });
        } else {
          refreshed.index.close();
          const r = refreshed.report;
          transcriptsReport = { read: r.read, added: r.added, dropped: r.dropped, pending: r.pending, ms: r.ms, busy: r.busy };
          emit("runner.transcripts", { read: r.read, added: r.added, dropped: r.dropped, pending: r.pending, aged: r.aged, ms: r.ms, busy: r.busy });
        }
      } catch (err) {
        emit("transcripts.threw", { code: err instanceof Error ? err.name : "UNKNOWN" });
      }
    }
    steps.lap("transcripts");
    try {
      snapshotReport = runSnapshot({
        counterpart,
        dataDir: config.dataDir,
        ...config.snapshots === undefined ? {} : { config: config.snapshots },
        date: today,
        ...input.signal === undefined ? {} : { signal: input.signal }
      });
      emit("runner.snapshot", {
        reason: snapshotReport.reason,
        name: snapshotReport.name,
        kept: snapshotReport.rotation?.kept ?? 0,
        deleted: snapshotReport.rotation?.deleted.length ?? 0,
        ms: snapshotReport.ms
      });
    } catch (err) {
      emit("snapshot.threw", { code: err instanceof Error ? err.name : "UNKNOWN" });
    }
    steps.lap("snapshot");
    try {
      vacuumReport = counterpart.store.vacuumCache(today, { ...freeBeside(config.dataDir) });
      if (vacuumReport.reason !== "not-due") {
        emit("runner.vacuum", {
          reason: vacuumReport.reason,
          ms: vacuumReport.ms,
          drift: vacuumReport.drift ?? null,
          before: vacuumReport.bytesBefore ?? null,
          after: vacuumReport.bytesAfter ?? null,
          foldBusy: vacuumReport.foldBusy ?? null,
          code: vacuumReport.code ?? null
        });
      }
    } catch (err) {
      emit("vacuum.threw", { code: err instanceof Error ? err.name : "UNKNOWN" });
    }
    steps.lap("vacuum");
    counterpart.close();
    steps.lap("close");
  }
  let sidebar;
  if (input.sidebarConfigPath !== undefined && input.sidebarConfigPath.length > 0) {
    sidebar = writeSidebarStatus({
      configPath: input.sidebarConfigPath,
      dataDir: config.dataDir,
      ...config.timeZone === undefined ? {} : { timeZone: config.timeZone }
    });
    emit("runner.sidebar", { written: sidebar.written, reason: sidebar.reason, bytes: sidebar.bytes, ms: sidebar.ms });
  }
  steps.lap("sidebar");
  let updates;
  if (input.updateCheck !== undefined) {
    updates = await runUpdateCheck({
      configPath: input.updateCheck.configPath,
      config,
      asked: updatesAsked,
      env: input.updateCheck.env,
      date: today,
      fetch: input.updateCheck.fetch,
      ...input.signal === undefined ? {} : { signal: input.signal },
      ...input.updateCheck.autoUpdate === true ? { autoUpdate: true } : {}
    });
    emit("runner.updates", { reason: updates.reason, switch: updates.switch, code: updates.code ?? null, latest: updates.latest ?? null });
  }
  steps.lap("updates");
  emit("runner.steps", { ...input.bootMs === undefined ? {} : { boot: input.bootMs }, ...steps.row() });
  return {
    ...result,
    snapshot: snapshotReport,
    retention: retentionReport,
    ...vacuumReport === undefined ? {} : { vacuum: vacuumReport },
    ...transcriptsReport === undefined ? {} : { transcripts: transcriptsReport },
    ...sidebar === undefined ? {} : { sidebar },
    ...updates === undefined ? {} : { updates }
  };
}
function freeBeside(dir) {
  const freeAt = (path) => {
    try {
      const s = statfsSync(path);
      return Number(s.bavail) * Number(s.bsize);
    } catch {
      return;
    }
  };
  const temp = process.platform === "win32" ? tmpdir() : process.env["SQLITE_TMPDIR"] || process.env["TMPDIR"] || "/var/tmp";
  const free = freeAt(dir);
  const tempFree = freeAt(temp);
  return { ...free === undefined ? {} : { free }, ...tempFree === undefined ? {} : { tempFree } };
}
function noteFailure(counterpart, emit, code, step, date) {
  if (counterpart.observer)
    return;
  try {
    counterpart.noteAdapterEvent(RUNNER_FAILED_EVENT, { code, step, date }, { dedupKey: `${RUNNER_FAILED_EVENT}:${step}:${date}` });
  } catch (err) {
    emit("runner.record.failed", { code: err instanceof Error ? err.name : "UNKNOWN" });
  }
}
function watchdogMs(env = process.env) {
  const raw = env[WATCHDOG_ENV];
  if (raw === undefined)
    return null;
  const parsed = Number(raw);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
}
function pinnedDataDir(env = process.env) {
  const raw = env[DATA_DIR_ENV];
  return raw !== undefined && raw.trim().length > 0 ? raw : null;
}
function pinnedSession(env = process.env) {
  const raw = env[SESSION_ENV];
  return raw !== undefined && raw.trim().length > 0 ? raw : null;
}
function storeClockOf(env = process.env) {
  const raw = env[STORE_CLOCK_OFFSET_ENV];
  if (raw === undefined || raw.trim().length === 0)
    return null;
  const offset = Number(raw);
  if (!Number.isSafeInteger(offset))
    return null;
  return () => Date.now() + offset;
}
function walPagesOf(env = process.env) {
  const pages = Number(env[STORE_WAL_PAGES_ENV] ?? "");
  return Number.isSafeInteger(pages) && pages > 0 ? pages : null;
}
function pinnedScope(env = process.env) {
  const raw = env[SCOPE_ENV];
  return raw !== undefined && raw.trim().length > 0 ? raw : null;
}
function isEntryPoint(argv1, url, binary = BINARY) {
  if (argv1 === undefined || binary !== null)
    return false;
  return resolve(argv1) === fileURLToPath(new URL(url));
}
function runnerConfig(path = CONFIG_PATH, env = process.env) {
  let raw;
  try {
    raw = JSON.parse(readFileSync(path, "utf8"));
  } catch {
    raw = undefined;
  }
  const loaded = loadConfig(raw);
  const pinned = pinnedDataDir(env);
  return {
    config: withBudgetDefault(withEmbedderDefault({
      ...loaded.config,
      dataDir: pinned ?? loaded.config.dataDir ?? dataDir()
    })),
    reason: loaded.reason
  };
}
async function main() {
  const bootMs = Math.round(process.uptime() * 1000);
  const choice = runnerConfigChoice();
  const refusal = namedConfigRefusal(choice) ?? implicitConfigRefusal(choice);
  if (refusal !== null) {
    process.stderr.write(`[counterparts] worker stood down: ${refusal}
`);
    return;
  }
  const { config, reason } = runnerConfig(choice.path);
  const unreadable = namedUnreadableRefusal(choice, reason);
  if (unreadable !== null) {
    process.stderr.write(`[counterparts] worker stood down: ${unreadable}
`);
    return;
  }
  process.stderr.write(`[counterparts] worker config: ${configLine(choice)}
`);
  const timeout = watchdogMs();
  const controller = new AbortController;
  const timer = timeout === null ? null : setTimeout(() => {
    controller.abort();
  }, timeout);
  timer?.unref?.();
  const log = openLog({
    dataDir: config.dataDir,
    proc: "worker",
    session: pinnedSession(),
    ...config.timeZone === undefined ? {} : { timeZone: config.timeZone },
    observer: config.observer === true
  });
  log.start();
  const sidebarWanted = sidebarInstalled(process.env, homedir(), choice.path);
  if (!sidebarWanted && removeSidebarStatus(choice.path))
    log.event({ name: "runner.sidebar", data: { removed: true } });
  const storeClock = storeClockOf();
  const walPages = walPagesOf();
  try {
    const report = await runOnce({
      config,
      bootMs,
      signal: controller.signal,
      ...pinnedSession() === null ? {} : { session: pinnedSession() },
      ...pinnedScope() === null ? {} : { scope: pinnedScope() },
      ...storeClock === null ? {} : { storeNow: storeClock },
      ...walPages === null ? {} : { walPages },
      ...sidebarWanted ? { sidebarConfigPath: choice.path } : {},
      ...TRANSPILED ? {} : { updateCheck: workerUpdateCheck(choice.path) },
      transcripts: {
        scopesFile: scopesPath(choice.path),
        host: (captured, meta, aid) => claudeCodeHost({ config, env: process.env, route: installRoute(process.env), store: meta, projectsDir: claudeCodeProjectsDir(process.env, homedir()) })(captured, aid)
      },
      onEvent: (name, data) => log.event({ name, data })
    });
    log.end(report.reason, { swept: report.swept, minted: report.minted, code: report.code });
  } catch (err) {
    log.threw(err);
    throw err;
  } finally {
    if (timer !== null)
      clearTimeout(timer);
  }
}
function workerUpdateCheck(configPath) {
  const env = process.env;
  const market = installRoute(env) === "plugin" ? pluginMarket({ home: homedir(), env }) : null;
  const autoUpdate = market !== null && market !== "synced" && claudeAutoUpdate({ home: homedir(), env, market });
  return { configPath, fetch: (url, init) => fetch(url, init), env, ...autoUpdate ? { autoUpdate: true } : {} };
}
function start() {
  usePrivateUmask();
  main().then(() => process.exit(0), (err) => {
    const detail = err instanceof Error ? err.message : String(err);
    const remedy = `Set "dataDir" in ${runnerConfigChoice().path}, or set ${DATA_DIR_ENV}.`;
    process.stderr.write(`[counterparts] worker stood down: ${describeGuardRefusal(err, remedy) ?? detail}
`);
    process.exit(0);
  });
}
if (isEntryPoint(process.argv[1], new URL("../adapters/claude-code/bin/runner.ts", import.meta.url).href))
  start();

export { CONFIG_PATH, runnerConfigChoice, retentionHost, retentionJob, TRANSCRIPT_WORKER_BUDGET_MS, stepClock, runOnce, watchdogMs, pinnedDataDir, pinnedSession, storeClockOf, walPagesOf, pinnedScope, isEntryPoint, runnerConfig, start };
