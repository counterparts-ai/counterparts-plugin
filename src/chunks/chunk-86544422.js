// @bun
import {
  hookCommandLive,
  npmWiring
} from "./chunk-55392637.js";
import {
  SCOPES_FILE_NAME
} from "./chunk-dd0f420a.js";
import {
  NIGHT_DEBUG_DIR,
  loadConfig,
  onlyNightTranscripts
} from "./chunk-a28ac745.js";
import {
  readsHostUserConfig,
  runtimePresent
} from "./chunk-92f1ae95.js";
import {
  DATABASE_FILE,
  DEFAULT_STORE_SUBDIR,
  closableDir,
  defaultSnapshotsDir,
  realRoot,
  rootsNeedTightening,
  storeRoots,
  tightenRoots
} from "./chunk-04a2ee62.js";

// src/adapters/npm-live.ts
import { createHash } from "crypto";
import { chmodSync, existsSync, readFileSync, renameSync, rmSync, writeFileSync } from "fs";
import { dirname, join, resolve } from "path";
var NPM_LIVE_FILE_NAME = "npm-live.json";
var NPM_LIVE_NAME = /^npm-live(\.[0-9a-f]{8})?\.json(\.\d+\.tmp)?$/;
var NPM_LIVE_VERSION = 1;
var NPM_LIVE_REFRESH_MS = 24 * 60 * 60000;
var NPM_LIVE_MAX_AGE_MS = 7 * 24 * 60 * 60000;
var NPM_LIVE_HOOKS_MAX_AGE_MS = 2 * 24 * 60 * 60000;
function npmLivePath(configPath, env = {}) {
  const moved = claudeConfigDirOf(env);
  const name = moved === null ? NPM_LIVE_FILE_NAME : `npm-live.${createHash("sha256").update(moved).digest("hex").slice(0, 8)}.json`;
  return join(dirname(configPath), name);
}
function claudeConfigDirOf(env) {
  const moved = (env["CLAUDE_CONFIG_DIR"] ?? "").trim();
  return moved.length > 0 ? resolve(moved) : null;
}
function isRecord(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
function str(r, k) {
  const v = r[k];
  return typeof v === "string" && v.length > 0 ? v : null;
}
function readNpmLive(configPath, env = {}) {
  let value;
  try {
    value = JSON.parse(readFileSync(npmLivePath(configPath, env), "utf8"));
  } catch {
    return null;
  }
  if (!isRecord(value) || value["version"] !== NPM_LIVE_VERSION)
    return null;
  const at = value["writtenAt"];
  if (typeof at !== "number" || !Number.isFinite(at))
    return null;
  const h = value["hooks"];
  const s = value["server"];
  const hooks = isRecord(h) && str(h, "file") !== null && str(h, "command") !== null ? { file: str(h, "file"), command: str(h, "command") } : null;
  const server = isRecord(s) && str(s, "file") !== null && str(s, "exe") !== null ? {
    file: str(s, "file"),
    scope: "user",
    exe: str(s, "exe"),
    script: str(s, "script"),
    command: str(s, "command") ?? str(s, "exe")
  } : null;
  return {
    version: NPM_LIVE_VERSION,
    build: str(value, "build"),
    claudeConfigDir: str(value, "claudeConfigDir"),
    writtenAt: at,
    hooks,
    server
  };
}
function npmWiringFromMarker(input) {
  const none = { hooks: [], mcp: [] };
  const marker = readNpmLive(input.configPath, input.env);
  if (marker === null)
    return none;
  if (marker.claudeConfigDir !== claudeConfigDirOf(input.env))
    return none;
  const age = Math.abs((input.now ?? Date.now()) - marker.writtenAt);
  if (age > NPM_LIVE_MAX_AGE_MS)
    return none;
  const hooks = [];
  if (input.read?.hooks !== false && marker.hooks !== null && age <= NPM_LIVE_HOOKS_MAX_AGE_MS) {
    hooks.push({ file: marker.hooks.file, event: "*", command: marker.hooks.command, live: hookCommandLive(marker.hooks.command, input.env) });
  }
  const mcp = [];
  if (input.read?.mcp !== false && marker.server !== null) {
    const s = marker.server;
    const live = runtimePresent(s.exe, input.env) && (s.script === null || existsSync(s.script));
    mcp.push({ file: s.file, scope: "user", command: s.command, live, exe: s.exe, script: s.script });
  }
  return { hooks, mcp };
}
function npmMarkerReading(configPath, env, now) {
  const w = npmWiringFromMarker({ configPath, env, ...now === undefined ? {} : { now } });
  if (w.hooks.length === 0 && w.mcp.length === 0)
    return null;
  return { hooks: w.hooks.some((h) => h.live), server: w.mcp.some((m) => m.live) };
}
function npmWiringForGate(input) {
  if (input.readsUserConfig ?? readsHostUserConfig()) {
    return npmWiring({ home: input.home, env: input.env, cwd: input.cwd, ...input.read === undefined ? {} : { read: input.read } });
  }
  return npmWiringFromMarker({
    configPath: input.configPath,
    env: input.env,
    ...input.read === undefined ? {} : { read: input.read },
    ...input.now === undefined ? {} : { now: input.now }
  });
}
function noteNpmLive(input) {
  try {
    if (!(input.readsUserConfig ?? readsHostUserConfig()))
      return "skipped";
    if (input.configPath.length === 0 || !existsSync(input.configPath))
      return "skipped";
    const now = input.now ?? Date.now();
    const there = input.force === true ? null : readNpmLive(input.configPath, input.env);
    const configDir = claudeConfigDirOf(input.env);
    if (there !== null && there.build === input.build && there.claudeConfigDir === configDir && Math.abs(now - there.writtenAt) < NPM_LIVE_REFRESH_MS) {
      return "fresh";
    }
    const wiring = npmWiring({ home: input.home, env: input.env, cwd: null });
    const hook = wiring.hooks.find((h) => h.live);
    const mcp = wiring.mcp.find((m) => m.live && m.scope === "user");
    const marker = {
      version: NPM_LIVE_VERSION,
      build: input.build,
      claudeConfigDir: configDir,
      writtenAt: now,
      hooks: hook === undefined ? null : { file: hook.file, command: hook.command },
      server: mcp === undefined || mcp.exe === undefined ? null : { file: mcp.file, scope: "user", exe: mcp.exe, script: mcp.script ?? null, command: mcp.command }
    };
    const file = npmLivePath(input.configPath, input.env);
    const tmp = `${file}.${String(process.pid)}.tmp`;
    try {
      writeFileSync(tmp, `${JSON.stringify(marker)}
`, { encoding: "utf8", mode: 384 });
      try {
        chmodSync(tmp, 384);
      } catch {}
      renameSync(tmp, file);
      return "written";
    } catch {
      rmSync(tmp, { force: true });
      return "failed";
    }
  } catch {
    return "failed";
  }
}
function removeNpmLive(configPath, env = {}) {
  try {
    const file = npmLivePath(configPath, env);
    if (!existsSync(file))
      return false;
    rmSync(file, { force: true });
    return true;
  } catch {
    return false;
  }
}

// src/adapters/owned-names.ts
import { basename, dirname as dirname2, join as join2, resolve as resolve2 } from "path";
var SIDEBAR_NAMES = ["sidebar.json", "sidebar-plugin-here"];
var ASIDE_PREFIX = "rollback-aside-v";
var ASIDE_NAME_RE = /^rollback-aside-v[0-9A-Za-z]+-\d{4}-\d{2}-\d{2}T\d{2}-\d{2}-\d{2}-\d{3}Z$/;
function ownedNames(configPath, config, storeDir) {
  const dir = resolve2(dirname2(configPath));
  const configured = config.snapshots?.dir;
  const ownDefault = storeDir === null ? null : defaultSnapshotsDir(storeDir);
  const snaps = configured === undefined || configured.trim().length === 0 || ownDefault !== null && resolve2(configured) === ownDefault ? ownDefault : null;
  return {
    config: basename(resolve2(configPath)),
    scopes: SCOPES_FILE_NAME,
    snapshots: snaps !== null && resolve2(dirname2(snaps)) === dir ? basename(snaps) : null,
    store: storeDir !== null && resolve2(dirname2(storeDir)) === dir ? basename(storeDir) : null
  };
}
function ownedKind(name, owned, configDir) {
  if (name === owned.config)
    return "config";
  if (name === owned.scopes)
    return "scopes";
  if (owned.snapshots !== null && name === owned.snapshots)
    return "snapshots";
  if (owned.store !== null && name === owned.store)
    return "store";
  if (SIDEBAR_NAMES.includes(name) || /^sidebar\.json\.\d+\.tmp$/.test(name))
    return "sidecar";
  if (NPM_LIVE_NAME.test(name))
    return "sidecar";
  if (owned.store !== null && ASIDE_NAME_RE.test(name))
    return "aside";
  if (name === NIGHT_DEBUG_DIR) {
    return owned.store === DEFAULT_STORE_SUBDIR && configDir !== undefined && onlyNightTranscripts(join2(configDir, name)) ? "sidecar" : null;
  }
  const bases = [owned.config, owned.scopes, owned.snapshots, owned.store];
  for (const base of bases) {
    if (base === null || !name.startsWith(`${base}.`))
      continue;
    const suffix = name.slice(base.length + 1);
    if (/^\d+\.tmp$/.test(suffix) || suffix === "tmp" || /^counterparts-backup-/.test(suffix) || /^(parked|blank|new|imported)-/.test(suffix)) {
      return "sidecar";
    }
  }
  return null;
}

// src/adapters/private-base.ts
import { existsSync as existsSync2, lstatSync, readFileSync as readFileSync2, readdirSync } from "fs";
import { homedir } from "os";
import { basename as basename2, dirname as dirname3, join as join3, resolve as resolve3 } from "path";
var LEGACY_CREDENTIALS = "credentials.env";
function configuredSnapshots(configPath) {
  try {
    return loadConfig(JSON.parse(readFileSync2(configPath, "utf8"))).config.snapshots?.dir;
  } catch {
    return;
  }
}
function configuredMirror(configPath) {
  try {
    const m = loadConfig(JSON.parse(readFileSync2(configPath, "utf8"))).config.snapshots?.mirror;
    return m === undefined || m.trim().length === 0 ? undefined : m;
  } catch {
    return;
  }
}
function installBasePaths(configPath, storeDir, home = homedir()) {
  if (!existsSync2(configPath))
    return null;
  const base = realRoot(dirname3(resolve3(configPath)));
  const store = join3(base, DEFAULT_STORE_SUBDIR);
  if (realRoot(store) !== realRoot(storeDir))
    return null;
  const configured = configuredSnapshots(configPath);
  const ownDefault = defaultSnapshotsDir(store);
  const snapshotsDir = configured === undefined || ownDefault !== null && realRoot(configured) === realRoot(ownDefault) ? null : realRoot(configured);
  const owned = ownedNames(join3(base, basename2(configPath)), snapshotsDir === null ? {} : { snapshots: { dir: snapshotsDir } }, store);
  let names = [];
  try {
    names = readdirSync(base);
  } catch {
    return null;
  }
  const files = [];
  const trees = [];
  let foreign = 0;
  for (const name of names) {
    const kind = ownedKind(name, owned, base);
    if (kind === null && name !== LEGACY_CREDENTIALS) {
      foreign += 1;
      continue;
    }
    const path = join3(base, name);
    try {
      const st = lstatSync(path);
      if (st.isSymbolicLink())
        continue;
      (st.isDirectory() ? trees : files).push(path);
    } catch {
      continue;
    }
  }
  return { base, baseIsOurs: foreign === 0 && closableDir(base, home), files, trees, snapshotsDir };
}
function installBaseRoots(configPath, storeDir, home = homedir()) {
  const p = installBasePaths(configPath, storeDir, home);
  if (p === null)
    return null;
  const store = join3(p.base, DEFAULT_STORE_SUBDIR);
  const core = storeRoots(store, p.snapshotsDir, home);
  const only = [...p.baseIsOurs ? [p.base] : [], ...p.files, ...core.only ?? []];
  const recursive = [...core.recursive, ...p.trees.filter((t) => t !== store)];
  return { only: [...new Set(only)], recursive: [...new Set(recursive)] };
}
function tightenInstallBase(configPath, storeDir, opts = {}) {
  try {
    if ((opts.platform ?? process.platform) === "win32")
      return null;
    const roots = installBaseRoots(configPath, storeDir, opts.home);
    if (roots === null || !rootsNeedTightening(roots, [join3(realRoot(storeDir), DATABASE_FILE)]))
      return null;
    return tightenRoots(roots, opts.chmod);
  } catch {
    return null;
  }
}

export { npmMarkerReading, npmWiringForGate, noteNpmLive, removeNpmLive, ASIDE_PREFIX, ASIDE_NAME_RE, ownedNames, ownedKind, configuredSnapshots, configuredMirror, installBaseRoots, tightenInstallBase };
