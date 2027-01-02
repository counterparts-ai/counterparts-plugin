// @bun
import {
  withHostUmask
} from "./chunk-7a44e632.js";
import {
  TUNABLES as TUNABLES2
} from "./chunk-a28ac745.js";
import {
  CONFIG_ENV
} from "./chunk-8578025b.js";
import {
  entryScript
} from "./chunk-92f1ae95.js";
import {
  TUNABLES,
  validateWatchdog
} from "./chunk-1dce11a4.js";

// src/adapters/spawn.ts
import { spawn } from "child_process";
var WORKER_RUNNER_PATH = entryScript(new URL("./claude-code/bin/runner.ts", new URL("../adapters/spawn.ts", import.meta.url).href));
var DATA_DIR_ENV = "COUNTERPARTS_DATA_DIR";
var WATCHDOG_ENV = "COUNTERPARTS_WATCHDOG_MS";
var SESSION_ENV = "COUNTERPARTS_SESSION";
var NIGHT_RUN_ENV = "COUNTERPARTS_NIGHT_RUN";
var SCOPE_ENV = "COUNTERPARTS_SCOPE";
var STORE_CLOCK_OFFSET_ENV = "COUNTERPARTS_STORE_CLOCK_OFFSET_MS";
var STORE_WAL_PAGES_ENV = "COUNTERPARTS_STORE_WAL_PAGES";
var NIGHT_CHILD_ENV = "COUNTERPARTS_NIGHT_CHILD";
function planSpawn(input) {
  const { config } = input;
  const base = input.baseEnv ?? process.env;
  const timeoutMs = config.watchdogMs ?? TUNABLES2.WATCHDOG_MS;
  const priorFailures = input.priorFailures ?? 0;
  const escalate = priorFailures + 1 >= TUNABLES2.ESCALATE_AFTER;
  const env = {};
  for (const [key, value] of Object.entries(base)) {
    if (value !== undefined)
      env[key] = value;
  }
  delete env[STORE_CLOCK_OFFSET_ENV];
  delete env[STORE_WAL_PAGES_ENV];
  const refuse = (reason) => ({
    ok: false,
    reason,
    command: input.command,
    args: [...input.args],
    env,
    timeoutMs,
    escalate
  });
  if (config.observer === true) {
    return { ...refuse("OBSERVER"), escalate: false };
  }
  if (config.dataDir === undefined || config.dataDir.trim().length === 0) {
    return refuse("NO_DATA_DIR");
  }
  const watchdog = validateWatchdog(timeoutMs, TUNABLES.STALE_CLAIM_MS);
  if (!watchdog.ok) {
    return refuse(watchdog.reason === "TIMEOUT_NOT_FINITE" ? "WATCHDOG_NOT_FINITE" : "WATCHDOG_EXCEEDS_STALENESS");
  }
  env[DATA_DIR_ENV] = config.dataDir;
  env[WATCHDOG_ENV] = String(timeoutMs);
  if (input.session !== undefined && input.session.length > 0)
    env[SESSION_ENV] = input.session;
  if (input.scope !== undefined && input.scope.length > 0)
    env[SCOPE_ENV] = input.scope;
  if (input.configPath !== undefined && input.configPath.length > 0) {
    env[CONFIG_ENV] = input.configPath;
  }
  return {
    ok: true,
    reason: "ready",
    command: input.command,
    args: [...input.args],
    env,
    timeoutMs,
    escalate: false
  };
}
function spawnDetached(plan, opts = {}) {
  const emit = opts.onEvent ?? (() => {});
  if (!plan.ok) {
    emit(plan.escalate ? "spawn.escalated" : "spawn.refused", {
      reason: plan.reason,
      timeoutMs: plan.timeoutMs,
      escalate: plan.escalate
    });
    return { started: false, reason: plan.reason, pid: null, escalate: plan.escalate, code: null };
  }
  const run = opts.spawner ?? ((p) => withHostUmask(() => spawn(p.command, [...p.args], {
    detached: true,
    windowsHide: true,
    stdio: "ignore",
    env: { ...p.env },
    timeout: p.timeoutMs
  })));
  try {
    const child = run(plan);
    child.unref?.();
    emit("spawn.started", { pid: child.pid ?? null, timeoutMs: plan.timeoutMs });
    return { started: true, reason: "ready", pid: child.pid ?? null, escalate: false, code: null };
  } catch (err) {
    const code = err !== null && typeof err === "object" && typeof err.code === "string" ? err.code : "UNKNOWN";
    emit("spawn.failed", { code, timeoutMs: plan.timeoutMs });
    return { started: false, reason: "SPAWN_FAILED", pid: null, escalate: true, code };
  }
}

export { WORKER_RUNNER_PATH, DATA_DIR_ENV, WATCHDOG_ENV, SESSION_ENV, NIGHT_RUN_ENV, SCOPE_ENV, STORE_CLOCK_OFFSET_ENV, STORE_WAL_PAGES_ENV, NIGHT_CHILD_ENV, planSpawn, spawnDetached };
