// @bun
import {
  BIN,
  DENY_KEY,
  HOOK_COMMAND_MARK,
  HOSTED_DENY_URL,
  HOST_EVENTS,
  LEGACY_CREDENTIALS_FILE,
  MCP_SCRIPT,
  MCP_SERVER_NAME,
  confirm,
  hookCommand,
  hostConfigBase,
  hostMcpFile,
  hostSettingsDir,
  mcpCommand,
  settingsBlock,
  typed,
  ui
} from "./chunk-d7d09cb0.js";
import {
  ASIDE_NAME_RE,
  ASIDE_PREFIX,
  noteNpmLive,
  ownedKind,
  ownedNames,
  removeNpmLive,
  tightenInstallBase
} from "./chunk-86544422.js";
import {
  PACKAGE_ROOT,
  PLUGIN_DATA_ENV,
  PLUGIN_ROOT_ENV,
  expandHome,
  hookCommandLive,
  installRoute,
  isOurHookCommand,
  npmWiring,
  pluginInstall,
  readOurHook
} from "./chunk-55392637.js";
import {
  withHostUmask
} from "./chunk-7a44e632.js";
import {
  shellWord
} from "./chunk-dd0f420a.js";
import {
  resolveSnapshotsDir
} from "./chunk-a28ac745.js";
import {
  CONFIG_ENV
} from "./chunk-8578025b.js";
import {
  SESSIONS_DIR,
  installedBuild,
  installedVersion,
  listSessions,
  readServerRecords,
  sameBuild,
  serverBelieved
} from "./chunk-ade0ea37.js";
import {
  claudeCodeEnvMarker,
  hostExe,
  hostInvocation,
  pluginConsoleWords,
  readsHostUserConfig,
  windowsHookFit,
  windowsHookWord,
  windowsLaunch
} from "./chunk-92f1ae95.js";
import {
  isJournal
} from "./chunk-216c3066.js";
import {
  isTold
} from "./chunk-3400e54b.js";
import {
  ROLLBACK_HOLD_DIR,
  Store,
  dateOf,
  readRollbackHold,
  rollbackHoldPath,
  storeExists,
  writeRollbackHold
} from "./chunk-797d98c2.js";
import {
  DATABASE_FILE,
  DATA_DIR_ENV,
  PRE_MIGRATION_NAME_RE,
  PRE_ROWS_READABLE_BY,
  SCHEMA_VERSION,
  assertSafeDataDir,
  foldWal,
  isWithin,
  localDate,
  openDb,
  paths,
  preMigrationVersions,
  preRowsMarkersIn
} from "./chunk-04a2ee62.js";

// src/adapters/cli/uninstall.ts
import { existsSync as existsSync4, lstatSync as lstatSync3, readFileSync as readFileSync4, readdirSync as readdirSync3, realpathSync as realpathSync3, renameSync as renameSync4, rmSync as rmSync2 } from "fs";
import { basename as basename4, dirname as dirname4, isAbsolute as isAbsolute4, join as join4, parse as parsePath2, resolve as resolve4 } from "path";
import { fileURLToPath } from "url";

// src/adapters/cli/start-fresh.ts
import {
  existsSync,
  lstatSync,
  readFileSync,
  readdirSync,
  realpathSync,
  renameSync,
  statSync
} from "fs";
import { homedir } from "os";
import { basename, dirname, isAbsolute, join, parse as parsePath, resolve } from "path";
var PARKED_INFIX = "parked";
var BLANK_INFIX = "blank";
var IMPORTED_INFIX = "imported";
var STORE_IMPORTED_KEY = "store.imported";
function importMarkerPath(storeDir) {
  return `${resolve(storeDir)}.${IMPORTED_INFIX}-in-progress.json`;
}
function readImportMarker(storeDir) {
  const path = importMarkerPath(storeDir);
  if (!existsSync(path))
    return null;
  try {
    const raw = JSON.parse(readFileSync(path, "utf8"));
    const str = (v) => typeof v === "string" && v.length > 0 ? v : null;
    const staged = str(raw["staged"]);
    if (staged === null)
      return "unreadable";
    return { original: str(raw["original"]), originalSnapshots: str(raw["originalSnapshots"]), staged, at: Number(raw["at"] ?? 0), date: str(raw["date"]) ?? "<date>" };
  } catch {
    return "unreadable";
  }
}
var OPEN_WINDOW_MS = 10 * 60000;
function sight(path) {
  let stat;
  try {
    stat = lstatSync(path);
  } catch {
    return { path, present: false, symlink: false, entries: 0 };
  }
  if (stat.isSymbolicLink())
    return { path, present: true, symlink: true, entries: 0 };
  if (!stat.isDirectory())
    return { path, present: true, symlink: false, entries: 0 };
  let entries = 0;
  try {
    entries = readdirSync(path).length;
  } catch {
    entries = 1;
  }
  return { path, present: true, symlink: false, entries };
}
function parkRefusal(label, path, configPath, home = homedir()) {
  const written = resolve(path);
  const forbidden = forbiddenRefusal(label, written);
  if (forbidden !== null)
    return forbidden;
  const real = realpathDeep(written);
  const forbiddenReal = forbiddenRefusal(label, real);
  if (forbiddenReal !== null)
    return forbiddenReal;
  if (real === parsePath(real).root) {
    return `refused: the ${label} resolves to a filesystem root (${real}). Nothing here will rename that.`;
  }
  if (real === realpathDeep(home)) {
    return `refused: the ${label} resolves to your home directory (${real}). Nothing here will rename that.`;
  }
  if (isWithin(written, configPath)) {
    return `refused: the ${label} at ${written} CONTAINS the configuration ${configPath}. ` + "Parking it would move the file that says where your memory is, and the hooks would " + "read a path that is no longer there. The store belongs one level below the " + "configuration (`install` puts it there); move it before starting fresh.";
  }
  const seen = sight(path);
  if (seen.symlink) {
    let target = "somewhere else";
    try {
      target = realpathDeep(written);
    } catch {}
    return `refused: the ${label} at ${written} is a SYMBOLIC LINK (to ${target}). ` + "Renaming a link moves the link and leaves the real directory exactly where it is \u2014 " + "so the memories would stay live, still open to anything holding them, and no longer " + "reachable from your configuration. Park the real directory by hand, or point " + `"dataDir" at it directly.`;
  }
  return null;
}
function forbiddenRefusal(label, path) {
  try {
    assertSafeDataDir(path);
    return null;
  } catch (err) {
    const root = err !== null && typeof err === "object" && "detail" in err ? String(err.detail["root"] ?? "a live store") : "a live store";
    return `refused by name: the ${label} (${path}) is inside ${root}. ` + "That is a live memory this package never touches \u2014 not to read it, not to move it, " + "not to rename it (CLAUDE.md, the second safety rule).";
  }
}
function pathGuard(label, written, configPath, home = homedir(), source = "the configuration") {
  const raw = written.trim();
  if (raw.length === 0) {
    return `refused: ${source} gives no path for the ${label}, so there is nothing to act on.`;
  }
  if (!isAbsolute(raw)) {
    return `refused: ${source} names "${raw}" as the ${label}, which is not an absolute path. ` + "`install` always writes an absolute one, and for a reason: the hook, the worker and " + "the MCP server are launched by a host from a working directory nobody chose, so a " + "relative path names a different directory in every one of them \u2014 and this would act " + `on whatever happened to sit at that name in ITS working directory (${resolve(raw)}). ` + "A leading `~` is a shell's idea, not a path.";
  }
  return parkRefusal(label, raw, configPath, home);
}
function parkedSiblingRefusal(label, candidate, beside, base) {
  const path = resolve(candidate);
  if (dirname(path) !== resolve(beside)) {
    return `refused: the ${label} recorded in this store is ${path}, which does not sit beside ` + `${resolve(beside)}. A record is a row in a database, not an instruction \u2014 anything it ` + "names that is not a parked directory of this store is not a thing to rename.";
  }
  const escaped = base.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const pattern = new RegExp(`^${escaped}\\.${PARKED_INFIX}-\\d{4}-\\d{2}-\\d{2}(-\\d+)?$`);
  if (!pattern.test(basename(path))) {
    return `refused: the ${label} recorded in this store is ${path}, and '${basename(path)}' is ` + `not a name this package writes \u2014 those are '${base}.${PARKED_INFIX}-<date>' with an ` + "optional '-N'. A record is a row in a database; this will not rename something " + "because a row said to.";
  }
  return null;
}
function realpathDeep(path) {
  const resolved = resolve(path);
  let head = resolved;
  const tail = [];
  for (;; ) {
    try {
      const real = realpathSync(head);
      return tail.length === 0 ? real : join(real, ...tail);
    } catch {
      const parent = dirname(head);
      if (parent === head)
        return resolved;
      tail.unshift(basename(head));
      head = parent;
    }
  }
}
function parkedPath(path, infix, date, taken = existsSync) {
  const base = `${resolve(path)}.${infix}-${date}`;
  if (!taken(base))
    return base;
  for (let n = 2;n < 1000; n += 1) {
    const candidate = `${base}-${String(n)}`;
    if (!taken(candidate))
      return candidate;
  }
  throw new Error(`no free parked name beside ${path} for ${date}`);
}
function readLiveness(storeDir, now, windowMs = OPEN_WINDOW_MS) {
  const signs = [];
  const recent = [];
  let unreadable = false;
  const sessions = join(storeDir, SESSIONS_DIR);
  let names;
  try {
    names = readdirSync(sessions);
  } catch {
    names = [];
    unreadable = existsSync(sessions);
  }
  for (const name of names) {
    if (!name.endsWith(".json"))
      continue;
    let raw;
    try {
      raw = JSON.parse(readFileSync(join(sessions, name), "utf8"));
    } catch {
      continue;
    }
    if (raw === null || typeof raw !== "object" || Array.isArray(raw))
      continue;
    const rec = raw;
    if (rec["endedAt"] !== null && rec["endedAt"] !== undefined)
      continue;
    const last = rec["lastBoundaryAt"];
    if (typeof last !== "number")
      continue;
    const agoMs = now - last;
    if (agoMs > windowMs || agoMs < -windowMs)
      continue;
    const id = typeof rec["sessionId"] === "string" ? rec["sessionId"] : name.replace(/\.json$/, "");
    const scope = typeof rec["scope"] === "string" ? rec["scope"] : "an unrecorded directory";
    signs.push({ what: `session ${id}`, where: scope, agoMs });
  }
  for (const path of sidecarCandidates(storeDir)) {
    try {
      const agoMs = now - statSync(path).mtimeMs;
      if (agoMs > windowMs || agoMs < -windowMs)
        continue;
      recent.push({ what: basename(path), where: dirname(path), agoMs });
    } catch {
      continue;
    }
  }
  return { signs, recent, unreadable };
}
function sidecarCandidates(storeDir) {
  const out = [];
  for (const dir of [storeDir, join(storeDir, "cache")]) {
    try {
      for (const entry of readdirSync(dir, { withFileTypes: true })) {
        if (entry.isFile() && entry.name.endsWith("-shm"))
          out.push(join(dir, entry.name));
      }
    } catch {
      continue;
    }
  }
  return out;
}
function planStartFresh(input) {
  const date = dateOf(input.now);
  const home = input.home ?? homedir();
  const configPath = resolve(input.configPath);
  const empty = {
    shape: "nothing-to-park",
    configPath,
    configPresent: input.configPresent,
    date,
    parks: [],
    alreadyParked: [],
    snapshotsDir: null,
    snapshotsElsewhere: null,
    snapshotsLeft: null,
    strayTempStores: [],
    storeEntries: 0,
    preRowsMarkers: [],
    liveness: { signs: [], recent: [], unreadable: false }
  };
  if (input.configPresent && (input.dataDir === undefined || input.dataDir.trim().length === 0)) {
    return {
      ...empty,
      storeDir: "",
      refusal: `refused: ${configPath} names no "dataDir", so there is no way to know which store your ` + "hooks open \u2014 with that key absent they fall back to $COUNTERPARTS_DATA_DIR, which is a " + 'fact about a shell rather than about this file. Add "dataDir": "<absolute path>" to the ' + "configuration first (that is what `counterparts install` writes), then run this again."
    };
  }
  const written = input.dataDir === undefined ? "" : input.dataDir.trim();
  const storeDir = written.length > 0 && isAbsolute(written) ? resolve(written) : "";
  if (!input.configPresent) {
    return { ...empty, storeDir, refusal: null };
  }
  const refusal = pathGuard("store", written, configPath, home, `${configPath}'s "dataDir"`);
  if (refusal !== null) {
    return { ...empty, storeDir, shape: "park", refusal };
  }
  const store = sight(storeDir);
  const beside = join(dirname(storeDir), "snapshots");
  const configured = input.snapshotsConfigured;
  const snapshotsElsewhere = configured !== undefined && configured.trim().length > 0 && resolve(configured) !== beside ? resolve(configured) : null;
  const snapshotsDir = snapshotsElsewhere === null && basename(storeDir) === "store" ? beside : null;
  const taken = input.taken ?? existsSync;
  if (!store.present || store.entries === 0) {
    const parked = siblingsParked(storeDir, taken);
    return {
      ...empty,
      storeDir,
      snapshotsDir,
      snapshotsElsewhere,
      shape: parked.length > 0 && !store.present ? "resume" : "nothing-to-park",
      alreadyParked: parked,
      storeEntries: store.entries,
      refusal: null
    };
  }
  const snapshotsSeen = snapshotsDir === null ? null : sight(snapshotsDir);
  let snapshotsLeft = null;
  let parkSnapshots = false;
  if (snapshotsDir !== null && snapshotsSeen !== null && snapshotsSeen.present) {
    const why = parkRefusal("snapshots directory", snapshotsDir, configPath, home);
    if (why !== null) {
      snapshotsLeft = why;
    } else {
      const cross = sameFilesystemRefusal(snapshotsDir);
      if (cross !== null)
        snapshotsLeft = cross;
      else
        parkSnapshots = true;
    }
  }
  const crossDevice = sameFilesystemRefusal(storeDir);
  if (crossDevice !== null) {
    return {
      ...empty,
      storeDir,
      snapshotsDir,
      snapshotsElsewhere,
      snapshotsLeft,
      shape: "park",
      refusal: crossDevice
    };
  }
  const suffix = pairedSuffix([storeDir, ...parkSnapshots && snapshotsDir !== null ? [snapshotsDir] : []], date, taken);
  const parks = [];
  if (parkSnapshots && snapshotsDir !== null) {
    parks.push({ label: "snapshots", from: snapshotsDir, to: `${snapshotsDir}${suffix}` });
  }
  parks.push({ label: "store", from: storeDir, to: `${storeDir}${suffix}` });
  return {
    shape: "park",
    configPath,
    configPresent: input.configPresent,
    storeDir,
    date,
    parks,
    alreadyParked: [],
    snapshotsDir,
    snapshotsElsewhere,
    snapshotsLeft,
    strayTempStores: strayTempStoresBeside(storeDir),
    storeEntries: store.entries,
    preRowsMarkers: preRowsMarkersIn(storeDir),
    liveness: readLiveness(storeDir, input.now),
    refusal: null
  };
}
function sameFilesystemRefusal(storeDir) {
  let here;
  let parent;
  try {
    here = statSync(storeDir).dev;
    parent = statSync(dirname(storeDir)).dev;
  } catch (err) {
    return `refused: could not read ${storeDir} or its parent (${String(err.message ?? err)}).`;
  }
  if (here === parent)
    return null;
  return `refused: ${storeDir} is on a different filesystem from ${dirname(storeDir)}, so moving it ` + "beside itself would be a COPY followed by a DELETE rather than one atomic rename \u2014 and this " + "command does not delete, ever. Move the store by hand with a tool you trust, verify the copy, " + `and point "dataDir" at whatever you want the new store to be.`;
}
function pairedSuffix(paths2, date, taken = existsSync) {
  const free = (suffix) => paths2.every((p) => !taken(`${resolve(p)}${suffix}`));
  const base = `.${PARKED_INFIX}-${date}`;
  if (free(base))
    return base;
  for (let n = 2;n < 1000; n += 1) {
    if (free(`${base}-${String(n)}`))
      return `${base}-${String(n)}`;
  }
  throw new Error(`no free parked suffix for ${date}`);
}
function strayTempStoresBeside(storeDir) {
  const out = [];
  try {
    const prefix = `${basename(storeDir)}.new-`;
    for (const entry of readdirSync(dirname(storeDir))) {
      if (entry.startsWith(prefix))
        out.push(join(dirname(storeDir), entry));
    }
  } catch {
    return out;
  }
  return out.sort();
}
function siblingsParked(storeDir, taken) {
  const out = [];
  try {
    const prefix = `${basename(storeDir)}.${PARKED_INFIX}-`;
    for (const entry of readdirSync(dirname(storeDir))) {
      if (entry.startsWith(prefix))
        out.push(join(dirname(storeDir), entry));
    }
  } catch {
    return out;
  }
  return out.filter((p) => taken(p)).sort();
}
var REAL_OPS = {
  rename: (from, to) => {
    renameSync(from, to);
  }
};
function park(steps, ops = REAL_OPS) {
  const done = [];
  for (const step of steps) {
    try {
      ops.rename(step.from, step.to);
      done.push(step);
    } catch (err) {
      const code = err !== null && typeof err === "object" && typeof err.code === "string" ? `${err.code}: ` : "";
      return { done, failed: step, error: `${code}${String(err.message ?? err)}` };
    }
  }
  return { done, failed: null, error: null };
}
function planLines(plan, landing) {
  const out = [];
  out.push(`Configuration: ${plan.configPath}${plan.configPresent ? "" : " (not there yet)"}`);
  out.push(`Store:         ${plan.storeDir.length > 0 ? plan.storeDir : landing ?? "(unknown)"}`);
  out.push("");
  if (plan.shape === "nothing-to-park") {
    out.push(plan.configPresent ? "Nothing to park: the store your configuration names is not there, or is empty." : "There is no configuration at that path, so there is nothing to park and nothing");
    if (!plan.configPresent) {
      out.push("this command can call your memory. It will do an ordinary first install at the");
      out.push("store path above \u2014 and refuse if anything at all is already there.");
    } else {
      out.push("So this is an ordinary first install, and it says so rather than pretending");
      out.push("it moved something.");
    }
    return out;
  }
  if (plan.shape === "resume") {
    out.push("A previous run was interrupted: the store directory is gone and these are");
    out.push("parked beside it \u2014");
    for (const p of plan.alreadyParked)
      out.push(`  ${p}`);
    out.push("");
    out.push("Nothing will be moved. This run only creates the blank store at the path");
    out.push("your configuration names, which is what that run had left to do.");
    return out;
  }
  out.push("It will rename, in this order \u2014 one atomic rename each, nothing copied,");
  out.push("nothing deleted, and the old store is never opened:");
  for (const step of plan.parks) {
    out.push(`  ${step.from}`);
    out.push(`    -> ${step.to}`);
  }
  out.push("");
  out.push("Then it will create a blank store at:");
  out.push(`  ${plan.storeDir}`);
  if (plan.strayTempStores.length > 0) {
    out.push("");
    out.push("  Beside your store are part-built stores from interrupted runs:");
    for (const stray of plan.strayTempStores)
      out.push(`    ${stray}`);
    out.push("  Nothing reads them, nothing here will use one, and nothing here will remove");
    out.push("  one. Move them aside whenever you like.");
  }
  if (plan.preRowsMarkers.length > 0) {
    out.push("");
    out.push("  This store is on the OLD FLOOR \u2014 it keeps its memories in files");
    out.push(`  (${plan.preRowsMarkers.join(", ")}).`);
    out.push("  This build cannot open it and refuses to try, by name, which is exactly why");
    out.push("  moving it is the right thing to do with it: a rename does not care what floor");
    out.push(`  a directory is on. The build that still reads it is tagged ${PRE_ROWS_READABLE_BY}.`);
  }
  if (plan.snapshotsElsewhere !== null) {
    out.push("");
    out.push(`  Snapshots are configured at ${plan.snapshotsElsewhere}, which is a directory`);
    out.push("  you pointed at rather than one this layout owns, so it is LEFT ALONE \u2014 and so");
    out.push("  is any `mirror`. The new store's rotation will share that folder with what is");
    out.push("  already in it: copies of an OLD-FLOOR store are recognised there and never");
    out.push("  deleted or counted, but copies this floor wrote do count toward `keep`, so the");
    out.push("  new store's oldest could rotate out sooner than you expect.");
  } else if (plan.snapshotsLeft !== null) {
    out.push("");
    out.push(`  The snapshots folder at ${plan.snapshotsDir ?? ""} is LEFT WHERE IT IS.`);
    out.push(`    ${plan.snapshotsLeft}`);
    out.push("  That is a reason not to MOVE it, not a reason to stop: your memory still");
    out.push("  moves, and the copies stay exactly where they are. The new store's rotation");
    out.push("  will share that folder with what is already in it.");
  } else if (plan.snapshotsDir === null) {
    out.push("");
    out.push("  No snapshots directory belongs to this layout (the store is not named");
    out.push("  'store' under a base directory), so there is none to park.");
  }
  return out;
}
function configLines(plan) {
  if (!plan.configPresent) {
    return [
      `  ${plan.configPath}: will be CREATED by the install below.`
    ];
  }
  return [
    `  ${plan.configPath}: unchanged \u2014 "dataDir" already names ${plan.storeDir},`,
    "    and the blank store is created at that same path. Nothing in the file is",
    "    rewritten, so your credentials file, your ceiling and every other value",
    "    stay exactly as they are, byte for byte."
  ];
}
function rollbackLines(plan, taken = existsSync, opts = {}) {
  if (plan.parks.length === 0)
    return [];
  const out = [];
  if (opts.parkTheBlankStore !== false) {
    out.push(guardedMove(plan.storeDir, parkedPath(plan.storeDir, BLANK_INFIX, plan.date, taken)));
  }
  for (const step of [...plan.parks].reverse())
    out.push(guardedMove(step.to, step.from));
  return out;
}
function guardedMove(from, to) {
  return `  if [ -e ${shell(to)} ]; then echo "REFUSING: ${inner(to)} already exists \u2014 ` + `mv would put the source INSIDE it" >&2; false; else mv ${shell(from)} ${shell(to)}; fi`;
}
function inner(path) {
  return path.replace(/(["\\$`])/g, "\\$1");
}
function shell(path) {
  return `"${path.replace(/(["\\$`])/g, "\\$1")}"`;
}
function planUndo(input) {
  const taken = input.taken ?? existsSync;
  const home = input.home ?? homedir();
  const configPath = resolve(input.configPath);
  const storeDir = isAbsolute(input.storeDir.trim()) ? resolve(input.storeDir.trim()) : input.storeDir.trim();
  const date = dateOf(input.now);
  const candidates = isAbsolute(storeDir) ? siblingsParked(storeDir, taken) : [];
  const empty = {
    storeDir,
    parked: null,
    candidates,
    steps: [],
    snapshotsLeft: null,
    preRows: false
  };
  const storeRefusal = pathGuard("store", input.storeDir, configPath, home, `${configPath}'s "dataDir"`);
  if (storeRefusal !== null)
    return { ...empty, refusal: storeRefusal };
  let parked = input.parked === null ? null : resolve(input.parked);
  if (parked === null) {
    if (candidates.length === 0) {
      return {
        ...empty,
        refusal: `refused: nothing beside ${storeDir} is a parked store, and the store that is there ` + "carries no record of one. There is nothing to undo."
      };
    }
    if (candidates.length > 1) {
      return {
        ...empty,
        refusal: `refused: ${String(candidates.length)} parked stores sit beside ${storeDir} and the ` + "store that is there does not say which one it replaced, so this will not guess \u2014 " + `guessing is how an empty shell gets named as somebody's memory. They are:
` + candidates.map((c) => `    ${c}`).join(`
`) + `
  Move the one you want back by hand; the printed lines from the run that made ` + "it are the exact way, and each is guarded."
      };
    }
    parked = candidates[0] ?? null;
  }
  if (parked === null || !taken(parked)) {
    return { ...empty, refusal: `refused: ${String(parked)} is not there.` };
  }
  const parkedRefusal = pathGuard("parked store", parked, configPath, home, "the record in this store") ?? parkedSiblingRefusal("parked store", parked, dirname(storeDir), basename(storeDir));
  if (parkedRefusal !== null)
    return { ...empty, refusal: parkedRefusal };
  const steps = [];
  const store = sight(storeDir);
  const infix = input.displacedInfix ?? BLANK_INFIX;
  const displacedTo = store.present ? parkedPath(storeDir, infix, date, taken) : null;
  if (displacedTo !== null) {
    steps.push({
      label: "the store that is there now",
      from: storeDir,
      to: displacedTo
    });
  }
  steps.push({ label: "your parked memory", from: parked, to: storeDir });
  const suffix = basename(parked).slice(basename(storeDir).length);
  const snapshots = join(dirname(storeDir), "snapshots");
  const parkedSnapshots = `${snapshots}${suffix}`;
  let snapshotsLeft = null;
  const snapshotsRefusal = pathGuard("parked snapshots", parkedSnapshots, configPath, home, "this store's layout") ?? parkedSiblingRefusal("parked snapshots", parkedSnapshots, dirname(storeDir), "snapshots");
  const displaceSnapshots = displacedTo !== null && infix === IMPORTED_INFIX && taken(snapshots);
  if (displaceSnapshots) {
    const own = `${snapshots}${basename(displacedTo).slice(basename(storeDir).length)}`;
    steps.push({ label: "the snapshots that are there now", from: snapshots, to: taken(own) ? parkedPath(snapshots, infix, date, taken) : own });
  }
  if (taken(parkedSnapshots) && snapshotsRefusal !== null) {
    snapshotsLeft = parkedSnapshots;
  } else if (taken(parkedSnapshots)) {
    if (displaceSnapshots) {
      steps.push({ label: "its snapshots", from: parkedSnapshots, to: snapshots });
    } else if (taken(snapshots)) {
      snapshotsLeft = parkedSnapshots;
    } else {
      steps.push({ label: "its snapshots", from: parkedSnapshots, to: snapshots });
    }
  }
  return {
    storeDir,
    parked,
    candidates,
    steps,
    snapshotsLeft,
    preRows: preRowsMarkersIn(parked).length > 0,
    refusal: null
  };
}
function undoLines(plan) {
  const out = [`Store:  ${plan.storeDir}`, `Parked: ${plan.parked ?? "(none found)"}`, ""];
  if (plan.steps.length === 0)
    return out;
  out.push("It will rename, in this order \u2014 one atomic rename each, nothing copied,");
  out.push("nothing deleted, and nothing opened:");
  for (const step of plan.steps) {
    out.push(`  ${step.label}`);
    out.push(`    ${step.from}`);
    out.push(`      -> ${step.to}`);
  }
  if (plan.snapshotsLeft !== undefined && plan.snapshotsLeft !== null) {
    out.push("");
    out.push(`  ${plan.snapshotsLeft} is LEFT WHERE IT IS: a snapshots`);
    out.push("  folder is already back at the live name, and moving one onto the other is");
    out.push("  the merge this refuses everywhere else. Your copies are in both.");
  }
  if (plan.preRows) {
    out.push("");
    out.push("  THE STORE COMING BACK IS ON THE OLD FLOOR. This build cannot open it, so");
    out.push("  putting it back is only half the undo: the checkout has to go back too \u2014");
    out.push(`    tools/deploy-checkout.sh --repo <your checkout> --ref ${PRE_ROWS_READABLE_BY}`);
    out.push("  and then restart Claude Code. Until that happens every session will stand");
    out.push("  down against this store, loudly and harmlessly.");
  }
  return out;
}
function confirmationWord(plan) {
  const store = plan.parks.find((p) => p.label === "store");
  return store === undefined ? "" : basename(store.to);
}

// src/adapters/cli/rollback.ts
import { createHash } from "crypto";
import {
  constants as fsConstants,
  copyFileSync as copyFileSync2,
  existsSync as existsSync3,
  mkdirSync as mkdirSync2,
  readFileSync as readFileSync3,
  readdirSync as readdirSync2,
  renameSync as renameSync3,
  rmdirSync,
  statSync as statSync3,
  unlinkSync
} from "fs";
import { basename as basename3, dirname as dirname3, isAbsolute as isAbsolute3, join as join3, resolve as resolve3 } from "path";

// src/adapters/cli/wire.ts
import {
  chmodSync,
  constants,
  copyFileSync,
  existsSync as existsSync2,
  lstatSync as lstatSync2,
  mkdirSync,
  readFileSync as readFileSync2,
  readlinkSync,
  realpathSync as realpathSync2,
  renameSync as renameSync2,
  rmSync,
  statSync as statSync2,
  writeFileSync
} from "fs";
import { spawnSync } from "child_process";
import { basename as basename2, dirname as dirname2, isAbsolute as isAbsolute2, join as join2, resolve as resolve2 } from "path";
function userSettingsPath(home, env) {
  return join2(hostSettingsDir(home, env), "settings.json");
}
var BACKUP_INFIX = "counterparts-backup";
function backupPath(path, now) {
  const stamp = new Date(now).toISOString().replace(/\.\d+Z$/, "Z").replace(/:/g, "-");
  return `${path}.${BACKUP_INFIX}-${stamp}`;
}
function copyToFreeBackup(target, now) {
  const base = backupPath(target, now);
  for (let n = 1;n < 1000; n += 1) {
    const candidate = n === 1 ? base : `${base}-${String(n)}`;
    try {
      copyFileSync(target, candidate, constants.COPYFILE_EXCL);
      return candidate;
    } catch (err) {
      if (err.code !== "EEXIST")
        throw err;
    }
  }
  throw new Error(`no free backup name beside ${target}`);
}
function tilde(path, home) {
  const h = resolve2(home);
  return path === h ? "~" : isWithin(h, path) ? `~${path.slice(h.length)}` : path;
}
var DEFAULT_SETTINGS_FORMAT = { indent: "  ", eol: `
`, finalNewline: true };
function majorityEol(raw) {
  const crlf = (raw.match(/\r\n/g) ?? []).length;
  const lf = (raw.match(/(?<!\r)\n/g) ?? []).length;
  const cr = (raw.match(/\r(?!\n)/g) ?? []).length;
  if (crlf > lf && crlf >= cr)
    return `\r
`;
  if (cr > lf && cr > crlf)
    return "\r";
  return `
`;
}
function sniffSettingsFormat(raw) {
  const eol = majorityEol(raw);
  if (!/[\r\n]/.test(raw.trimEnd()))
    return { ...DEFAULT_SETTINGS_FORMAT, eol };
  const finalNewline = /[\r\n][ \t]*$/.test(raw);
  const unit = /[\r\n]([ \t]+)\S/.exec(raw)?.[1];
  if (unit === undefined || unit.length > 10 || unit.includes("\t") && unit.includes(" ")) {
    return { indent: DEFAULT_SETTINGS_FORMAT.indent, eol, finalNewline };
  }
  return { indent: unit, eol, finalNewline };
}
function jsonNoise(raw) {
  let bare = "";
  let comments = false;
  let singleQuotes = false;
  let i = 0;
  while (i < raw.length) {
    const ch = raw[i] ?? "";
    const next = raw[i + 1] ?? "";
    if (ch === '"' || ch === "'") {
      if (ch === "'")
        singleQuotes = true;
      i += 1;
      while (i < raw.length && raw[i] !== ch && raw[i] !== `
`) {
        i += raw[i] === "\\" ? 2 : 1;
      }
      i += 1;
      bare += '""';
      continue;
    }
    if (ch === "/" && next === "/") {
      comments = true;
      while (i < raw.length && raw[i] !== `
`)
        i += 1;
      continue;
    }
    if (ch === "/" && next === "*") {
      comments = true;
      const close = raw.indexOf("*/", i + 2);
      i = close === -1 ? raw.length : close + 2;
      continue;
    }
    bare += ch;
    i += 1;
  }
  return { comments, singleQuotes, bare };
}
function unparsedSettingsWhy(raw) {
  if (raw.charCodeAt(0) === 65279) {
    return "starts with a byte-order mark \u2014 an invisible character some editors put at the top of " + 'a file. This command reads and writes plain JSON only. Save the file as "UTF-8" rather ' + 'than "UTF-8 with BOM" and run this again';
  }
  const noise = jsonNoise(raw);
  if (noise.comments && noise.singleQuotes) {
    return "holds comments (// or /* */) and single-quoted strings ('\u2026'). This command reads and " + "writes plain JSON only, which allows neither, and writing this file back would drop " + "every comment in it. Move the comments out, put double quotes where the single ones " + "are, and run this again";
  }
  if (noise.singleQuotes) {
    return "uses single quotes ('\u2026') around names or values, and plain JSON needs double quotes " + '("\u2026"). Change them and run this again';
  }
  if (noise.comments) {
    return "holds comments (// or /* */). This command reads and writes plain JSON only, and " + "writing this file back would drop every comment in it. Move the comments out of the " + "file and run this again";
  }
  if (/[^\s{[,]\s*,\s*[}\]]/.test(noise.bare)) {
    return "has a comma just before a closing } or ], which plain JSON does not allow. Remove it " + "and run this again";
  }
  return null;
}
function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}
function sightSettings(named, home) {
  const absent = {
    named,
    target: named,
    symlink: false,
    exists: false,
    mode: null,
    value: {},
    format: DEFAULT_SETTINGS_FORMAT,
    refusal: null
  };
  const realHome = realpathDeep(home);
  const parent = dirname2(named);
  if (existsSync2(parent)) {
    const realParent = realpathDeep(parent);
    if (!isWithin(realHome, realParent)) {
      return {
        ...absent,
        refusal: `refused: ${parent} resolves to ${realParent}, which is outside your home directory ` + `(${realHome}). This command will not write a settings file into a directory nobody ` + "named. Edit it by hand there, or point that link back inside your home."
      };
    }
  }
  let stat;
  try {
    stat = lstatSync2(named);
  } catch {
    return absent;
  }
  let target = named;
  let symlink = false;
  if (stat.isSymbolicLink()) {
    symlink = true;
    const written = readlinkSync(named);
    const pointsAt = isAbsolute2(written) ? resolve2(written) : resolve2(dirname2(named), written);
    target = realpathDeep(pointsAt);
    if (!isWithin(realHome, target) || target === realHome) {
      return {
        ...absent,
        target,
        symlink: true,
        exists: existsSync2(target),
        refusal: `refused: ${named} is a symbolic link to ${target}, which is outside your home ` + `directory (${realHome}). Writing through it would edit a file somewhere nobody ` + "named, and replacing the link with a regular file would quietly detach whatever " + "manages it. Edit the target by hand, or point the link somewhere inside your home."
      };
    }
    if (!existsSync2(target)) {
      return {
        ...absent,
        target,
        symlink: true,
        refusal: `refused: ${named} is a symbolic link to ${target}, and nothing is there. That is a ` + "dotfiles arrangement part-way through being set up, not a place to create a file: " + "writing it would replace the link, and whatever manages it would never see this. " + "Put the target in place first, or merge the block below by hand."
      };
    }
  }
  let real;
  try {
    real = statSync2(target);
  } catch {
    return { ...absent, target, symlink, exists: false };
  }
  if (!real.isFile()) {
    return {
      ...absent,
      target,
      symlink,
      exists: true,
      refusal: `refused: ${target} is not a regular file. This command edits the host's settings ` + "file; it will not guess at what else that name might be."
    };
  }
  const mode = real.mode & 511;
  let raw;
  try {
    raw = readFileSync2(target, "utf8");
  } catch (err) {
    return {
      ...absent,
      target,
      symlink,
      exists: true,
      mode,
      refusal: `refused: ${target} exists and could not be read (${String(err.message ?? err)}). ` + "Nothing was changed."
    };
  }
  if (raw.trim().length === 0) {
    return { ...absent, target, symlink, exists: true, mode };
  }
  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch (err) {
    const why = unparsedSettingsWhy(raw);
    return {
      ...absent,
      target,
      symlink,
      exists: true,
      mode,
      refusal: why !== null ? `refused: ${target} ${why} \u2014 or make the change by hand. Nothing in it was touched.` : `refused: ${target} does not parse as JSON (${String(err.message ?? err)}). ` + "This command will not rewrite a file it cannot read \u2014 the one there may hold every " + "other tool's configuration, and a fresh one written over it would lose all of it. " + "Fix the file, or merge the block below by hand."
    };
  }
  const format = sniffSettingsFormat(raw);
  if (!isRecord(parsed)) {
    return {
      ...absent,
      target,
      symlink,
      exists: true,
      mode,
      refusal: `refused: ${target} parses, but its top level is ${Array.isArray(parsed) ? "an array" : `a ${typeof parsed}`} ` + "rather than an object. A settings file this command does not recognise is one it " + "does not edit."
    };
  }
  const hooks = parsed["hooks"];
  if (hooks !== undefined && !isRecord(hooks)) {
    return {
      ...absent,
      target,
      symlink,
      exists: true,
      mode,
      value: parsed,
      refusal: `refused: the "hooks" key in ${target} is ${Array.isArray(hooks) ? "an array" : `a ${typeof hooks}`}, ` + "not an object of event names. Merging into a shape this command does not understand " + "is how a working configuration stops working."
    };
  }
  if (isRecord(hooks)) {
    for (const event of HOST_EVENTS) {
      const entries = hooks[event];
      if (entries !== undefined && !Array.isArray(entries)) {
        return {
          ...absent,
          target,
          symlink,
          exists: true,
          mode,
          value: parsed,
          refusal: `refused: "hooks"."${event}" in ${target} is not an array. The host reads that key ` + "as a list of hook groups, and this command will not overwrite a value whose " + "meaning it cannot tell."
        };
      }
    }
  }
  return { named, target, symlink, exists: true, mode, value: parsed, format, refusal: null };
}
function isOurs(entry) {
  if (!isRecord(entry))
    return false;
  const command = entry["command"];
  return typeof command === "string" && isOurHookCommand(command);
}
function isWrapped(entry) {
  if (!isRecord(entry))
    return false;
  const command = entry["command"];
  return typeof command === "string" && HOOK_COMMAND_MARK.test(command) && !isOurHookCommand(command);
}
function mergeHooks(settings, command, direction, spare) {
  const next = structuredClone(settings);
  const existing = next["hooks"];
  const hooks = isRecord(existing) ? existing : {};
  const events = [];
  const wrapped = [];
  let foreignKept = 0;
  let spared = 0;
  let changed = false;
  for (const event of HOST_EVENTS) {
    const raw = hooks[event];
    const groups = Array.isArray(raw) ? raw : [];
    const outGroups = [];
    let seen = 0;
    let was;
    let duplicates = 0;
    let touchedGroup = false;
    for (const group of groups) {
      if (!isRecord(group) || !Array.isArray(group["hooks"])) {
        outGroups.push(group);
        continue;
      }
      const inner2 = group["hooks"];
      const kept = [];
      let innerTouched = false;
      for (const entry of inner2) {
        if (!isOurs(entry)) {
          kept.push(entry);
          if (isRecord(entry) && typeof entry["command"] === "string")
            foreignKept += 1;
          if (isWrapped(entry)) {
            wrapped.push({ event, command: String(entry["command"]) });
          }
          continue;
        }
        if (direction === "unwire" && spare !== undefined && spare(String(entry["command"]))) {
          kept.push(entry);
          spared += 1;
          continue;
        }
        seen += 1;
        if (direction === "unwire") {
          if (was === undefined)
            was = String(entry["command"]);
          innerTouched = true;
          continue;
        }
        if (seen === 1) {
          was = String(entry["command"]);
          if (was === command) {
            kept.push(entry);
          } else {
            kept.push({ ...entry, command });
            innerTouched = true;
          }
          continue;
        }
        duplicates += 1;
        innerTouched = true;
      }
      if (inner2.length > 0 && kept.length === 0) {
        touchedGroup = true;
        continue;
      }
      outGroups.push(innerTouched ? { ...group, hooks: kept } : group);
      if (innerTouched)
        touchedGroup = true;
    }
    if (direction === "wire") {
      if (seen === 0) {
        outGroups.push({ hooks: [{ type: "command", command }] });
        events.push({ event, change: "added", duplicatesRemoved: 0 });
        changed = true;
      } else if (was === command && duplicates === 0) {
        events.push({ event, change: "kept", duplicatesRemoved: 0 });
      } else {
        events.push({
          event,
          change: was === command ? "kept" : "replaced",
          ...was === undefined ? {} : { was },
          duplicatesRemoved: duplicates
        });
        changed = true;
      }
      hooks[event] = outGroups;
      continue;
    }
    if (seen === 0)
      continue;
    events.push({
      event,
      change: "removed",
      ...was === undefined ? {} : { was },
      duplicatesRemoved: Math.max(0, seen - 1)
    });
    changed = true;
    if (outGroups.length === 0)
      delete hooks[event];
    else
      hooks[event] = outGroups;
  }
  if (Object.keys(hooks).length === 0) {
    if ("hooks" in next)
      delete next["hooks"];
  } else {
    next["hooks"] = hooks;
  }
  return { value: next, events, changed, foreignKept, wrapped, spared };
}
function isOurDeny(entry) {
  return isRecord(entry) && entry["serverUrl"] === HOSTED_DENY_URL && Object.keys(entry).length === 1;
}
function deniesOurs(entry) {
  return isRecord(entry) && entry["serverUrl"] === HOSTED_DENY_URL;
}
function mergeDeny(settings, direction) {
  const raw = settings[DENY_KEY];
  if (raw !== undefined && !Array.isArray(raw)) {
    return { value: settings, change: direction === "wire" ? "kept" : "none", changed: false, foreignKept: 0 };
  }
  const list = Array.isArray(raw) ? raw : [];
  const foreignKept = list.filter((e) => !isOurDeny(e)).length;
  const ours = list.filter(isOurDeny).length;
  if (direction === "wire") {
    if (ours === 0 && list.some(deniesOurs)) {
      return { value: settings, change: "kept", changed: false, foreignKept };
    }
    if (ours === 1)
      return { value: settings, change: "kept", changed: false, foreignKept };
    const next2 = structuredClone(settings);
    if (ours > 1) {
      let seen = false;
      next2[DENY_KEY] = list.filter((e) => {
        if (!isOurDeny(e))
          return true;
        if (seen)
          return false;
        seen = true;
        return true;
      });
      return { value: next2, change: "kept", changed: true, foreignKept };
    }
    next2[DENY_KEY] = [...structuredClone(list), { serverUrl: HOSTED_DENY_URL }];
    return { value: next2, change: "added", changed: true, foreignKept };
  }
  if (ours === 0)
    return { value: settings, change: "none", changed: false, foreignKept };
  const next = structuredClone(settings);
  const kept = next[DENY_KEY].filter((e) => !isOurDeny(e));
  if (kept.length === 0)
    delete next[DENY_KEY];
  else
    next[DENY_KEY] = kept;
  return { value: next, change: "removed", changed: true, foreignKept };
}
function denyRefusal(sight2) {
  const denied = sight2.value[DENY_KEY];
  if (denied === undefined || Array.isArray(denied))
    return null;
  const what = denied === null ? "null" : isRecord(denied) ? "an object" : `a ${typeof denied}`;
  return `refused: the "${DENY_KEY}" key in ${sight2.target} is ${what}, not a list. The host reads it ` + "as a list of servers to keep out, and this command will not overwrite a value whose meaning it cannot tell.";
}
function planSettings(settings, command, direction, spare, keepDeny = false) {
  const hooks = mergeHooks(settings, command, direction, spare);
  const deny = keepDeny ? { value: hooks.value, change: "none", changed: false, foreignKept: 0 } : mergeDeny(hooks.value, direction);
  return { hooks, deny, value: deny.value, changed: hooks.changed || deny.changed };
}
function settingsBytes(value, format = DEFAULT_SETTINGS_FORMAT) {
  const text = JSON.stringify(value, null, format.indent);
  const lines = format.eol === `
` ? text : text.replace(/\n/g, format.eol);
  return format.finalNewline ? `${lines}${format.eol}` : lines;
}
function writeSettings(sight2, value, now) {
  const target = sight2.target;
  const dir = dirname2(target);
  let backup = null;
  let temp = null;
  try {
    withHostUmask(() => mkdirSync(dir, { recursive: true }));
    if (sight2.exists) {
      backup = copyToFreeBackup(target, now);
      if (sight2.mode !== null)
        chmodSync(backup, sight2.mode);
    }
    temp = join2(dir, `.counterparts-wire-${String(process.pid)}-${String(now)}.tmp`);
    const mode = sight2.mode ?? 420;
    writeFileSync(temp, settingsBytes(value, sight2.format), { mode });
    chmodSync(temp, mode);
    renameSync2(temp, target);
    return { backup, error: null };
  } catch (err) {
    if (temp !== null) {
      try {
        rmSync(temp, { force: true });
      } catch {}
    }
    return { backup, error: String(err.message ?? err) };
  }
}
var CLAUDE_BIN = "claude";
var CLAUDE_TIMEOUT_MS = 30000;
function realSpawner(env) {
  return (args) => {
    const how = process.platform === "win32" ? windowsLaunch(CLAUDE_BIN, args, env) : { file: CLAUDE_BIN, args: [...args] };
    if (how === null)
      return { missing: true, code: null, out: "", err: "" };
    const res = withHostUmask(() => spawnSync(how.file, how.args, {
      encoding: "utf8",
      timeout: CLAUDE_TIMEOUT_MS,
      windowsHide: true,
      env
    }));
    if (res.error !== undefined && res.error !== null) {
      const code = res.error.code ?? "";
      return {
        missing: code === "ENOENT",
        code: null,
        out: String(res.stdout ?? ""),
        err: code === "ENOENT" ? "" : String(res.error.message)
      };
    }
    return {
      missing: false,
      code: res.status,
      out: String(res.stdout ?? ""),
      err: String(res.stderr ?? "")
    };
  };
}
function mcpAddArgs(store, custom, exe, serve = MCP_SCRIPT) {
  const { command, args } = hostInvocation(serve, exe);
  return [
    "mcp",
    "add",
    MCP_SERVER_NAME,
    "-s",
    "user",
    "-e",
    `${DATA_DIR_ENV}=${store}`,
    ...custom === undefined || custom.length === 0 ? [] : ["-e", `${CONFIG_ENV}=${custom}`],
    "--",
    command,
    ...args
  ];
}
function mcpRemoveArgs() {
  return ["mcp", "remove", MCP_SERVER_NAME, "-s", "user"];
}
function readMcp(home, env, store, custom, exe, serve = MCP_SCRIPT, readsUserConfig = readsHostUserConfig()) {
  const file = hostMcpFile(hostConfigBase(home, env));
  if (!readsUserConfig)
    return { file, present: false, matches: false, unreadable: false, notRead: true };
  if (!existsSync2(file))
    return { file, present: false, matches: false, unreadable: false };
  let raw;
  try {
    raw = JSON.parse(readFileSync2(file, "utf8"));
  } catch {
    return { file, present: false, matches: false, unreadable: true };
  }
  if (!isRecord(raw))
    return { file, present: false, matches: false, unreadable: true };
  const servers = raw["mcpServers"];
  if (!isRecord(servers))
    return { file, present: false, matches: false, unreadable: false };
  const entry = servers[MCP_SERVER_NAME];
  if (!isRecord(entry))
    return { file, present: false, matches: false, unreadable: false };
  const args = entry["args"];
  const serverEnv = entry["env"];
  const { command: wantCommand, args: want } = hostInvocation(serve, exe);
  const matches = entry["command"] === wantCommand && Array.isArray(args) && args.length === want.length && want.every((a, i) => args[i] === a) && isRecord(serverEnv) && serverEnv[DATA_DIR_ENV] === store && (custom === undefined || custom.length === 0 ? serverEnv[CONFIG_ENV] === undefined : serverEnv[CONFIG_ENV] === custom);
  return { file, present: true, matches, unreadable: false };
}
var DESKTOP_APP_PROCESS = /(^|\/)Claude\.app\/Contents\/MacOS\/Claude(\s|$)/;
var PROCESS_MARKS = [
  { re: /(adapters[/\\]mcp[/\\]bin[/\\]serve\.js|mcp[/\\]bin[/\\]serve\.(ts|mjs))(?=$|["'\s])/, what: "an MCP server" },
  { re: /(^|[\s"'/\\])counterparts-mcp(\s|$|")/, what: "an MCP server" },
  { re: /(adapters[/\\]claude-code[/\\]bin[/\\]runner\.js|claude-code[/\\]bin[/\\]runner\.ts)(?=$|["'\s])/, what: "the worker" },
  { re: /(adapters[/\\]dashboard[/\\]bin[/\\]dashboard\.js|dashboard[/\\]bin[/\\]dashboard\.(ts|mjs))(?=$|["'\s])/, what: "a dashboard" },
  { re: /(^|[\s"'/\\])counterparts-dashboard(\s|$|")/, what: "a dashboard" },
  { re: /(^|[/\\])counterparts(\.exe)?"?\s+mcp(\s|$)/, what: "an MCP server" },
  { re: /(^|[/\\])counterparts(\.exe)?"?\s+runner(\s|$)/, what: "the worker" },
  { re: /(^|[/\\])counterparts(\.exe)?"?\s+dashboard(\s|$)/, what: "a dashboard" }
];
function processMark(command) {
  for (const mark of PROCESS_MARKS) {
    if (mark.re.test(command))
      return mark.what;
  }
  return null;
}
function realProcessLister(env) {
  return () => {
    try {
      const res = spawnSync("ps", ["-axwwo", "pid=,ppid=,command="], {
        encoding: "utf8",
        timeout: 4000,
        windowsHide: true,
        env
      });
      if (res.error !== undefined && res.error !== null)
        return NO_LOOK;
      if (res.status !== 0)
        return NO_LOOK;
      const out = [];
      const parents = new Map;
      let desktopRunning = false;
      for (const line of String(res.stdout ?? "").split(`
`)) {
        const m = /^\s*(\d+)\s+(\d+)\s+(.*)$/.exec(line);
        if (m === null)
          continue;
        const pid = Number(m[1]);
        const ppid = Number(m[2]);
        const command = m[3] ?? "";
        parents.set(pid, ppid);
        if (DESKTOP_APP_PROCESS.test(command))
          desktopRunning = true;
        if (pid === process.pid)
          continue;
        const what = processMark(command);
        if (what === null)
          continue;
        out.push({ pid, what, command, ppid });
      }
      return { looked: true, processes: out, parents, desktopRunning };
    } catch {
      return NO_LOOK;
    }
  };
}
var NO_LOOK = { looked: false, processes: [] };
function look(lister) {
  try {
    return lister();
  } catch {
    return NO_LOOK;
  }
}
function preview(u, sight2, home, hooksChange, mcpWord) {
  u.hint(`${String(HOST_EVENTS.length)} hooks -> ${tilde(sight2.target, home)} ${hooksChange}`);
  u.hint(`1 MCP server -> ${mcpWord}`);
}
function hooksClause(changed, exists) {
  if (!changed)
    return "(already there \u2014 nothing to change)";
  return exists ? "(backup first)" : "(new file)";
}
async function wire(input) {
  const { io, env, home, now } = input;
  const u = ui(io, env);
  const named = userSettingsPath(home, env);
  const sight2 = sightSettings(named, home);
  const command = hookCommand(input.custom, input.exe);
  if (input.heading !== false) {
    u.heading("Connecting Claude Code\u2026");
  }
  const refusal = sight2.refusal ?? denyRefusal(sight2);
  if (refusal !== null) {
    io.err(refusal);
    io.err("");
    io.err("Nothing was changed. The block to merge by hand, its two keys at the top level:");
    for (const line of settingsBlock(command).split(`
`))
      io.err(`  ${line}`);
    return { outcome: "refused", hooks: "refused", mcp: "skipped", backup: null, mcpConfirmed: false };
  }
  if (process.platform === "win32") {
    const exe = hostExe(input.exe);
    const fit = windowsHookFit(windowsHookWord(exe, env).form, exe);
    if (fit !== null)
      u.warn(fit);
  }
  const plan = planSettings(sight2.value, command, "wire");
  const merged = plan.hooks;
  const mcp = readMcp(home, env, input.store, input.custom, input.exe);
  const registered = mcp.unreadable ? askClaudeForRegistration(input) : mcp.matches;
  const mcpNeeded = !registered;
  if (!plan.changed && !mcpNeeded) {
    u.ok(`already connected \u2014 all ${String(HOST_EVENTS.length)} hooks and the memory tools are in place.`);
    u.hint(`hooks: ${tilde(sight2.target, home)}`);
    u.hint(`tools: ${tilde(mcp.file, home)} (registered as "${MCP_SERVER_NAME}")`);
    u.hint("Nothing was changed and no backup was taken.");
    if (!input.dryRun)
      noteWired(input);
    return { outcome: "ok", hooks: "already", mcp: "already", backup: null, mcpConfirmed: false, deny: "kept" };
  }
  const replacing = merged.events.filter((e) => e.change === "replaced");
  const willAsk = !input.yes && io.prompt !== undefined;
  if (input.dryRun) {
    u.hint("dry run \u2014 nothing below has been written.");
  }
  if (input.dryRun || willAsk) {
    preview(u, sight2, home, hooksClause(plan.changed, sight2.exists), mcp.present ? mcp.matches ? "already registered" : "re-registered via `claude mcp add`" : "via `claude mcp add`");
    if (plan.deny.change === "added")
      u.hint(`1 entry -> ${DENY_KEY} in the same file (keeps Counterparts Online out of Claude Code)`);
  }
  for (const e of replacing) {
    u.hint(`${e.event}: replacing a Counterparts hook that names ${e.was ?? "another path"}`);
  }
  for (const e of merged.events) {
    if (e.duplicatesRemoved > 0) {
      u.hint(`${e.event}: dropping ${String(e.duplicatesRemoved)} duplicate entr${e.duplicatesRemoved === 1 ? "y" : "ies"} of ours`);
    }
  }
  if (merged.foreignKept > 0) {
    u.hint(merged.foreignKept === 1 ? "1 hook belonging to something else stays exactly where it is." : `${String(merged.foreignKept)} hooks belonging to something else stay exactly where they are.`);
  }
  wrappedNote(u, merged.wrapped, "left exactly as it is");
  if (input.dryRun) {
    u.hint("Dry run: nothing was written and nothing was registered.");
    return { outcome: "ok", hooks: "declined", mcp: "skipped", backup: null, mcpConfirmed: false };
  }
  if (!input.yes) {
    if (io.prompt === undefined) {
      io.err("refused: this is not an interactive console, so nothing was asked and nothing was " + `connected. Run \`${BIN.cli} connect\`, which does not ask, or \`${BIN.cli} install\` ` + "at a terminal, where it asks first.");
      return { outcome: "refused", hooks: "declined", mcp: "skipped", backup: null, mcpConfirmed: false };
    }
    const go = await confirm(io, "Connect Claude Code now?", { default: true });
    if (!go) {
      u.hint("Not connected. Nothing was changed.");
      u.hint(`You can do it later with: ${BIN.cli} connect`);
      return { outcome: "ok", hooks: "declined", mcp: "skipped", backup: null, mcpConfirmed: false };
    }
  }
  let backup = null;
  let hooksWord = "already";
  let landedIn = sight2.target;
  let deny = "kept";
  if (plan.changed) {
    const fresh = sightSettings(named, home);
    const freshRefusal = fresh.refusal ?? denyRefusal(fresh);
    if (freshRefusal !== null) {
      io.err(`refused after re-reading the file: ${freshRefusal}`);
      return { outcome: "refused", hooks: "refused", mcp: "skipped", backup: null, mcpConfirmed: false };
    }
    const again = planSettings(fresh.value, command, "wire");
    landedIn = fresh.target;
    deny = again.deny.change;
    if (!again.changed) {
      u.hint("The hooks were already in place when the file was read again, so nothing was written.");
      deny = "kept";
    } else {
      const wrote = writeSettings(fresh, again.value, now);
      backup = wrote.backup;
      if (wrote.error !== null) {
        io.err(`failed to write ${fresh.target}: ${wrote.error}`);
        io.err(wrote.backup === null ? "Nothing was changed." : `Nothing was changed; the backup taken first is at ${wrote.backup}.`);
        return { outcome: "failed", hooks: "refused", mcp: "skipped", backup, mcpConfirmed: false };
      }
      hooksWord = !again.hooks.changed ? "already" : again.hooks.events.some((e) => e.change === "replaced") ? "repaired" : "wired";
    }
  }
  const mcpWord = registerMcp(input, u, mcp);
  const where = tilde(landedIn, home);
  const verb = hooksWord === "repaired" ? "repaired in" : hooksWord === "wired" ? "added to" : "already in";
  const kept = backup === null ? "" : " (backup kept)";
  const tools = mcpWord === "printed" ? null : mcpWord === "already" ? "memory tools already registered" : "memory tools registered";
  const hooksSaid = `${String(HOST_EVENTS.length)} hooks ${verb} ${where}${kept}`;
  u.ok(tools === null ? hooksSaid : `connected \u2014 ${hooksSaid}, ${tools}`);
  if (deny === "added")
    u.hint(DENY_ADDED_LINE);
  noteWired(input);
  return { outcome: "ok", hooks: hooksWord, mcp: mcpWord, backup, mcpConfirmed: false, deny };
}
var DENY_ADDED_LINE = `Counterparts Online's connector is kept out of Claude Code (${DENY_KEY} in the same file), so a claude.ai connection never becomes a second memory here.`;
function noteWired(input) {
  tightenInstallBase(input.configPath, input.store, { home: input.home });
  if ((input.env[PLUGIN_ROOT_ENV] ?? "").trim().length > 0)
    return;
  noteNpmLive({
    configPath: input.configPath,
    home: input.home,
    env: input.env,
    build: installedVersion(),
    force: true,
    now: input.now,
    ...input.readsUserConfig === undefined ? {} : { readsUserConfig: input.readsUserConfig }
  });
}
function askClaudeForRegistration(input) {
  const res = input.spawner(["mcp", "get", MCP_SERVER_NAME]);
  return !res.missing && res.code === 0;
}
function registerMcp(input, u, mcp) {
  const line = mcpCommand(input.store, undefined, input.custom);
  if (mcp.matches)
    return "already";
  const add = () => input.spawner(mcpAddArgs(input.store, input.custom, input.exe));
  let res = add();
  if (res.missing) {
    u.warn("`claude` is not on this PATH, so the MCP server was not registered.");
    u.hint("The hooks are in. Run this one line yourself, then restart Claude Code:");
    u.command(line);
    return "printed";
  }
  let word = "added";
  const taken = /already exist|already configured|already added/i.test(`${res.out}
${res.err}`);
  if (res.code !== 0 && (mcp.present || taken)) {
    u.hint(`a server named "${MCP_SERVER_NAME}" was already registered; replacing it.`);
    input.spawner(mcpRemoveArgs());
    res = add();
    word = "re-added";
  } else if (res.code === 0 && mcp.present) {
    word = "re-added";
  }
  if (res.code !== 0) {
    u.warn(`\`claude mcp add\` exited ${String(res.code ?? -1)}; the server may not be registered.`);
    const detail = `${res.err}${res.out}`.trim();
    if (detail.length > 0)
      for (const l of detail.split(`
`).slice(0, 4))
        u.hint(l);
    u.hint("Run this yourself, then restart Claude Code:");
    u.command(line);
    return "printed";
  }
  return word;
}
function wrappedNote(u, wrapped, verb) {
  if (wrapped.length === 0)
    return;
  u.warn(`${String(wrapped.length)} hook${wrapped.length === 1 ? "" : "s"} run ours inside a longer ` + `command, so ${wrapped.length === 1 ? "it is" : "they are"} ${verb}:`);
  for (const w of wrapped)
    u.hint(`  ${w.event}: ${w.command}`);
  u.hint("Edit those by hand if you want them changed.");
}
function sessionsNote(u, lister, opts) {
  u.hint("Hooks start with your next turn in any open Claude Code session.");
  u.hint("The memory tools appear after you restart Claude Code.");
  const sight2 = look(lister);
  const running = sight2.processes.filter((p) => p.what === "an MCP server");
  if (running.length === 0)
    return;
  const installed = opts.installed ?? installedBuild();
  const census = serverCensus(running, {
    dataDir: opts.dataDir,
    installed,
    ...sight2.parents === undefined ? {} : { parents: sight2.parents },
    ...opts.selfPid === undefined ? {} : { selfPid: opts.selfPid },
    ...opts.now === undefined ? {} : { now: opts.now }
  });
  const here = "the session you ran this from";
  if (census.other > 0) {
    const n = census.other;
    u.hint(`(${String(n)} open session${n === 1 ? "" : "s"} still run${n === 1 ? "s" : ""} memory server ${census.otherVersions.join(" or ")}, ` + `not this install's ${installed.version ?? "build"}${census.mine === "other" ? ` \u2014 ${here} ${n === 1 ? "is that one" : "is one of them"}` : ""}: ` + `restart ${n === 1 ? "it, or run /mcp and Reconnect in it" : "them, or run /mcp and Reconnect in each"}.)`);
  }
  if (census.current > 0) {
    const n = census.current;
    u.hint(`(${String(n)} open session${n === 1 ? "" : "s"} already run${n === 1 ? "s" : ""} this version` + `${census.mine === "current" ? `, ${here} included` : ""}.)`);
  }
  if (census.unplaced > 0) {
    const n = census.unplaced;
    const more = census.other + census.current > 0 ? " more" : "";
    u.hint(`(${String(n)}${more} memory server${n === 1 ? " is" : "s are"} running that this store holds no current record of \u2014 ` + "another store's, one in a directory where memory is off, or a build from before servers recorded themselves \u2014 " + `so which version ${n === 1 ? "it runs" : "they run"} is not known here${census.mine === "unplaced" ? `; ${here} is ${n === 1 ? "that one" : "one of them"}` : ""}.)`);
  }
  if (!census.knowsMine && claudeCodeEnvMarker(opts.env ?? {}) !== null) {
    u.hint("(This was run from inside a Claude Code session, so that session's own server is counted above; which one it is could not be told from here.)");
  }
}
function serverCensus(running, input) {
  const listed = new Set(running.map((p) => p.pid));
  const now = input.now ?? Date.now();
  const records = new Map;
  for (const r of readServerRecords(input.dataDir)) {
    if (serverBelieved(r.pid, r.refreshedAt, now, (pid) => listed.has(pid)))
      records.set(r.pid, r);
  }
  const ancestors = new Set;
  if (input.parents !== undefined) {
    let at = input.parents.get(input.selfPid ?? process.pid);
    while (at !== undefined && at > 1 && !ancestors.has(at)) {
      ancestors.add(at);
      at = input.parents.get(at);
    }
  }
  let other = 0;
  let current = 0;
  let unplaced = 0;
  const otherVersions = [];
  let mine = null;
  for (const p of running) {
    const r = records.get(p.pid);
    const bucket = r === undefined ? "unplaced" : sameBuild(r.build, input.installed) ? "current" : "other";
    if (bucket === "unplaced")
      unplaced += 1;
    else if (bucket === "current")
      current += 1;
    else {
      other += 1;
      const v = r === undefined || r.build.version === null ? "of an unknown version" : r.build.version === input.installed.version ? `${r.build.version} (another build of it)` : r.build.version;
      if (!otherVersions.includes(v))
        otherVersions.push(v);
    }
    const ppid = p.ppid ?? input.parents?.get(p.pid);
    if (mine === null && (ppid !== undefined && ancestors.has(ppid) || r !== undefined && ancestors.has(r.hostPid)))
      mine = bucket;
  }
  return { other, otherVersions, current, unplaced, mine, knowsMine: input.parents !== undefined };
}
function realOrResolved(path) {
  try {
    return realpathSync2(path);
  } catch {
    return resolve2(path);
  }
}
function pluginDirs(env, home) {
  const moved = (env["CLAUDE_CONFIG_DIR"] ?? "").trim();
  const cache = (env["CLAUDE_CODE_PLUGIN_CACHE_DIR"] ?? "").trim();
  const dirs = [
    env[PLUGIN_ROOT_ENV] ?? "",
    PACKAGE_ROOT,
    env[PLUGIN_DATA_ENV] ?? "",
    cache.length > 0 ? cache : join2(moved.length > 0 ? moved : join2(home, ".claude"), "plugins")
  ];
  return dirs.map((d) => d.trim()).filter((d) => d.length > 0).map((d) => realOrResolved(d).replace(/\/+$/, ""));
}
function inPlugin(path, env, dirs) {
  if (path === null || path === undefined)
    return false;
  const p = expandHome(path, env);
  if (!isAbsolute2(p))
    return false;
  const real = realOrResolved(p);
  return dirs.some((d) => real === d || real.startsWith(`${d}/`));
}
function hookStillRuns(command, env, dirs) {
  const ours = readOurHook(command);
  if (ours === null)
    return true;
  if (inPlugin(ours.exe, env, dirs) || inPlugin(ours.script, env, dirs))
    return false;
  if (ours.shape === "script" && !isAbsolute2(expandHome(ours.script, env)))
    return true;
  return hookCommandLive(command, env);
}
function npmCliOnPath(env, dirs) {
  const path = (env["PATH"] ?? "").split(process.platform === "win32" ? ";" : ":").filter((d) => d.length > 0);
  return path.some((d) => isFileAt(join2(d, BIN.cli)) && !inPlugin(join2(d, BIN.cli), env, dirs));
}
function isFileAt(p) {
  try {
    return statSync2(p).isFile();
  } catch {
    return false;
  }
}
function leftWhy(input, mcp, liveHooks, dirs) {
  if (mcp.notRead === true)
    return liveHooks || npmCliOnPath(input.env, dirs) ? "npm" : null;
  if (mcp.unreadable)
    return "unread";
  if (!mcp.present)
    return "absent";
  const user = npmWiring({
    home: input.home,
    env: input.env,
    cwd: null,
    read: { hooks: false },
    readsUserConfig: input.readsUserConfig
  }).mcp.find((m) => m.scope === "user");
  if (user !== undefined && (inPlugin(user.exe, input.env, dirs) || inPlugin(user.script, input.env, dirs)))
    return null;
  return user === undefined || user.live ? "live" : null;
}
function leftMcpNote(u, mcp, why, home) {
  if (why === "absent")
    return;
  const where = `"${MCP_SERVER_NAME}" memory server in ${tilde(mcp.file, home)}`;
  if (why === "unread") {
    u.hint(`Any ${where} was left as it is: the file could not be read to tell whether it still runs. ` + `If it is an npm install's and that install is gone: claude mcp remove ${MCP_SERVER_NAME} -s user`);
    return;
  }
  u.hint(why === "live" ? `The ${where} was left as it is: what it runs is still there, so it is the npm install's, and \`${BIN.cli} uninstall\` removes it.` : `Any ${where} was left as it is: an npm install of Counterparts is still here, so it is that install's, and \`${BIN.cli} uninstall\` removes it.`);
}
function sparedNote(u, spared) {
  if (spared === 0)
    return;
  const one = spared === 1;
  u.hint(`${one ? "1 Counterparts hook was" : `${String(spared)} Counterparts hooks were`} left as ` + `${one ? "it is: what it runs" : "they are: what they run"} is still there, so ` + `${one ? "it is" : "they are"} the npm install's, and \`${BIN.cli} uninstall\` removes ${one ? "it" : "them"}.`);
}
async function unwire(input) {
  const { io, env, home, now } = input;
  const u = ui(io, env);
  const named = userSettingsPath(home, env);
  const sight2 = sightSettings(named, home);
  if (input.heading !== false)
    u.heading("Disconnecting Claude Code");
  if (sight2.refusal !== null) {
    io.err(sight2.refusal);
    io.err("Nothing was changed. Remove the Counterparts hook entries by hand.");
    return { outcome: "refused", hooks: "refused", mcp: "skipped", backup: null, mcpConfirmed: false };
  }
  if (input.onlyDead !== true && input.dryRun !== true)
    removeNpmLive(input.configPath, env);
  const dirs = input.onlyDead === true ? pluginDirs(env, home) : [];
  const spare = input.onlyDead === true ? (command) => hookStillRuns(command, env, dirs) : undefined;
  const hooksPlan = mergeHooks(sight2.value, "", "unwire", spare);
  const mcp = readMcp(home, env, input.store, input.custom, input.exe, MCP_SCRIPT, input.readsUserConfig);
  const why = input.onlyDead === true ? leftWhy(input, mcp, hooksPlan.spared > 0, dirs) : null;
  const leave = why !== null;
  const keepDeny = input.onlyDead === true && (hooksPlan.spared > 0 || why !== null && why !== "absent");
  const plan = planSettings(sight2.value, "", "unwire", spare, keepDeny);
  const merged = plan.hooks;
  if (!plan.changed && (leave || !mcp.present && !mcp.unreadable && mcp.notRead !== true)) {
    u.ok(`nothing to disconnect: no Counterparts hooks${merged.spared > 0 ? " whose program is gone" : ""}` + `${leave ? "" : " and no memory server"} were found.`);
    wrappedNote(u, merged.wrapped, "left exactly as it is");
    u.hint(`looked in: ${sight2.target}`);
    if (why !== null) {
      sparedNote(u, merged.spared);
      leftMcpNote(u, mcp, why, home);
      return { outcome: "ok", hooks: "none", mcp: "skipped", backup: null, mcpConfirmed: false, mcpLeft: why };
    }
    u.hint(`and in:    ${mcp.file}`);
    return { outcome: "ok", hooks: "none", mcp: "absent", backup: null, mcpConfirmed: true };
  }
  wrappedNote(u, merged.wrapped, "left exactly as it is");
  if (input.dryRun) {
    u.hint("dry run \u2014 nothing below has been written.");
    for (const e of merged.events)
      u.hint(`${e.event}: would remove ${e.was ?? "our hook"}`);
    if (merged.spared > 0)
      u.hint(`${String(merged.spared)} Counterparts hook(s) that still run would stay.`);
    if (plan.deny.change === "removed")
      u.hint(`${DENY_KEY}: would remove Counterparts Online's entry`);
    if (!leave)
      u.hint(`would run: claude mcp remove ${MCP_SERVER_NAME} -s user`);
    if (merged.foreignKept > 0) {
      u.hint(merged.foreignKept === 1 ? "1 hook belonging to something else would stay." : `${String(merged.foreignKept)} hooks belonging to something else would stay.`);
    }
    return { outcome: "ok", hooks: "none", mcp: "skipped", backup: null, mcpConfirmed: false };
  }
  if (!input.yes) {
    if (io.prompt === undefined) {
      io.err("refused: this is not an interactive console and nothing was confirmed. Pass --yes if " + "that is what you mean.");
      return { outcome: "refused", hooks: "none", mcp: "skipped", backup: null, mcpConfirmed: false };
    }
    preview(u, sight2, home, plan.changed ? "(backup first)" : "(none of ours are there)", leave ? "left as it is" : "removed via `claude mcp remove`");
    const go = await confirm(io, leave ? "Remove the Counterparts hooks?" : "Remove the Counterparts hooks and the MCP server?", {
      default: true
    });
    if (!go) {
      u.hint("Nothing was changed.");
      return { outcome: "ok", hooks: "declined", mcp: "skipped", backup: null, mcpConfirmed: false };
    }
  }
  let backup = null;
  let hooksWord = "none";
  let deny = keepDeny ? "kept" : "none";
  if (plan.changed) {
    const fresh = sightSettings(named, home);
    if (fresh.refusal !== null) {
      io.err(`refused after re-reading the file: ${fresh.refusal}`);
      return { outcome: "refused", hooks: "refused", mcp: "skipped", backup: null, mcpConfirmed: false };
    }
    const replan = planSettings(fresh.value, "", "unwire", spare, keepDeny);
    const again = replan.hooks;
    if (!replan.changed) {
      u.ok(`no Counterparts hooks were left in ${tilde(fresh.target, home)} when it was read again.`);
    }
    const wrote = replan.changed ? writeSettings(fresh, replan.value, now) : { backup: null, error: null };
    backup = wrote.backup;
    if (wrote.error !== null) {
      io.err(`failed to write ${fresh.target}: ${wrote.error}`);
      io.err(backup === null ? "Nothing was changed." : `The backup taken first is at ${backup}.`);
      return { outcome: "failed", hooks: "refused", mcp: "skipped", backup, mcpConfirmed: false };
    }
    const backupSaid = backup === null ? "" : ` (backup: ${basename2(backup)})`;
    if (again.changed) {
      hooksWord = "removed";
      u.ok(`${String(again.events.length)} hook${again.events.length === 1 ? "" : "s"} removed from ` + `${tilde(fresh.target, home)}${backupSaid}`);
    }
    if (replan.deny.changed) {
      deny = replan.deny.change;
      u.hint(`Counterparts Online's entry, { "serverUrl": "${HOSTED_DENY_URL}" }, was taken out of ${DENY_KEY}` + `${again.changed ? "" : ` in ${tilde(fresh.target, home)}${backupSaid}`}.`);
    }
    if (again.foreignKept > 0) {
      u.hint(again.foreignKept === 1 ? "1 hook belonging to something else was left exactly as it was." : `${String(again.foreignKept)} hooks belonging to something else were left exactly as they were.`);
    }
    sparedNote(u, again.spared);
  } else {
    u.ok(`no Counterparts hooks${merged.spared > 0 ? " whose program is gone" : ""} were in ${tilde(sight2.target, home)}.`);
    sparedNote(u, merged.spared);
  }
  if (why !== null) {
    leftMcpNote(u, mcp, why, home);
    u.hint("An open Claude Code session keeps working until you close it.");
    return { outcome: "ok", hooks: hooksWord, mcp: "skipped", backup, mcpConfirmed: false, mcpLeft: why, deny };
  }
  let mcpWord = "absent";
  let mcpConfirmed = false;
  const res = input.spawner(mcpRemoveArgs());
  const notThere = /not found|no .*server|does not exist|not configured/i.test(`${res.out}
${res.err}`);
  const stillThere = () => {
    const fresh = readMcp(home, env, input.store, input.custom, input.exe, MCP_SCRIPT, input.readsUserConfig);
    return fresh.present || fresh.unreadable || fresh.notRead === true;
  };
  if (res.missing && mcp.notRead === true) {
    mcpConfirmed = false;
    u.warn("`claude` is not on this PATH and this version does not read Claude Code's own configuration, so whether a memory server is still registered (an npm install's, if there is one) could not be checked.");
    u.hint("Remove one if it is there:");
    u.command(`claude mcp remove ${MCP_SERVER_NAME} -s user`);
    u.hint("Then run this again where `claude` is on PATH to have it checked.");
    mcpWord = "printed";
  } else if (res.missing) {
    mcpConfirmed = !stillThere();
    if (mcpConfirmed) {
      u.hint(`no MCP registration named "${MCP_SERVER_NAME}" was there to remove.`);
      mcpWord = "absent";
    } else {
      u.warn("`claude` is not on this PATH, so the MCP server was not deregistered.");
      u.hint("Run it yourself:");
      u.command(`claude mcp remove ${MCP_SERVER_NAME} -s user`);
      mcpWord = "printed";
    }
  } else if (res.code === 0) {
    u.ok("memory server removed");
    mcpWord = "removed";
    mcpConfirmed = true;
  } else if (notThere || !mcp.present && mcp.notRead !== true) {
    mcpConfirmed = mcp.notRead === true || !stillThere();
    u.hint(`no MCP registration named "${MCP_SERVER_NAME}" was there to remove.`);
    mcpWord = "absent";
  } else {
    mcpConfirmed = !stillThere();
    u.warn(`\`claude mcp remove\` exited ${String(res.code ?? -1)}.`);
    if (!mcpConfirmed) {
      u.hint("Run it yourself:");
      u.command(`claude mcp remove ${MCP_SERVER_NAME} -s user`);
    }
    mcpWord = mcpConfirmed ? "absent" : "printed";
  }
  u.hint("An open Claude Code session keeps working until you close it.");
  return { outcome: "ok", hooks: hooksWord, mcp: mcpWord, backup, mcpConfirmed, deny };
}

// src/adapters/cli/rollback.ts
function clearRollbackHold(storeDir) {
  try {
    unlinkSync(rollbackHoldPath(storeDir));
  } catch (err) {
    if (err.code !== "ENOENT")
      throw err;
  }
  removeIfEmpty(join3(storeDir, ROLLBACK_HOLD_DIR));
}
var TMP_INFIX = ".rollback-";
var DB_SUFFIXES = ["", "-wal", "-shm", "-journal"];
var CACHE_FILE = basename3(paths.cache("."));
function instant(at) {
  return new Date(at).toISOString().replace(/[:.]/g, "-");
}
function sha256File(path) {
  return createHash("sha256").update(readFileSync3(path)).digest("hex");
}
function readStamp(dbPath) {
  if (!existsSync3(dbPath))
    return null;
  let db;
  try {
    db = openDb(dbPath, { wal: false });
    return db.get("SELECT value FROM meta WHERE key = 'schemaVersion'")?.value ?? null;
  } catch {
    return null;
  } finally {
    try {
      db?.close();
    } catch {}
  }
}
function preMigrationCopies(snapshotsDir) {
  if (snapshotsDir === null)
    return [];
  let names;
  try {
    names = readdirSync2(snapshotsDir);
  } catch {
    return [];
  }
  const out = [];
  for (const name of names.sort().reverse()) {
    const v = preMigrationVersions(name);
    if (v === null)
      continue;
    const db = join3(snapshotsDir, name, DATABASE_FILE);
    if (!existsSync3(db))
      continue;
    out.push({ name, db, from: v.from, to: v.to });
  }
  return out;
}
function countWrittenSince(currentDb, snapshotDb) {
  let db;
  try {
    db = openDb(currentDb, { wal: false });
    db.exec(`ATTACH DATABASE '${snapshotDb.replace(/'/g, "''")}' AS snap`);
    try {
      const rows = db.all("SELECT type, COUNT(*) AS n FROM memories WHERE id NOT IN (SELECT id FROM snap.memories) GROUP BY type");
      let memories = 0;
      let other = 0;
      for (const r of rows) {
        if (r.type === "memory")
          memories += r.n;
        else
          other += r.n;
      }
      return { memories, other };
    } finally {
      db.exec("DETACH DATABASE snap");
    }
  } catch {
    return null;
  } finally {
    try {
      db?.close();
    } catch {}
  }
}
function previousVersion(storeDir, schema) {
  let best = null;
  try {
    for (const rec of listSessions(storeDir)) {
      const build = rec.opened?.build;
      if (build === undefined || build.version === null)
        continue;
      if (String(build.storeSchema) !== schema)
        continue;
      if (best === null || rec.startedAt > best.at)
        best = { at: rec.startedAt, version: build.version };
    }
  } catch {
    return null;
  }
  return best?.version ?? null;
}
function readHolders(input) {
  const out = [];
  for (const sign of readLiveness(input.storeDir, input.now).signs) {
    out.push({
      what: `an open chat (${sign.what})`,
      detail: `${sign.where}, last active ${String(Math.round(sign.agoMs / 1000))}s ago`,
      refuse: true
    });
  }
  for (const rec of readServerRecords(input.storeDir)) {
    if (rec.pid === process.pid)
      continue;
    if (!serverBelieved(rec.pid, rec.refreshedAt, input.now))
      continue;
    out.push({
      what: "a memory server",
      detail: `pid ${String(rec.pid)}, ${rec.build.version ?? "an unknown build"}, for ${rec.scope}`,
      refuse: true
    });
  }
  if (input.lister !== undefined) {
    for (const p of look(input.lister).processes) {
      if (p.what !== "a dashboard" && p.what !== "the worker")
        continue;
      const names = p.command.includes(input.storeDir) || input.configPath !== null && p.command.includes(input.configPath);
      out.push({ what: p.what, detail: `pid ${String(p.pid)}: ${p.command}`, refuse: names });
    }
  }
  return out;
}
function planRollback(input) {
  const storeDir = isAbsolute3(input.storeDir) ? resolve3(input.storeDir) : input.storeDir;
  let snapshotsDir = input.snapshotsDir === null ? null : resolve3(input.snapshotsDir);
  let wanted = input.to;
  if (wanted !== undefined && isAbsolute3(wanted)) {
    snapshotsDir = dirname3(resolve3(wanted));
    wanted = basename3(resolve3(wanted));
  }
  const empty = {
    storeDir,
    snapshotsDir,
    current: null,
    copy: null,
    copies: [],
    aside: "",
    lost: null
  };
  const refuse = (refusal, more = {}) => ({ ...empty, ...more, refusal });
  const guard = pathGuard("store", input.storeDir, input.configPath, input.home, "--dir");
  if (guard !== null)
    return refuse(guard);
  if (snapshotsDir !== null) {
    try {
      assertSafeDataDir(snapshotsDir);
      assertSafeDataDir(realpathDeep(snapshotsDir));
    } catch {
      return refuse(`refused by name: ${snapshotsDir} is inside a live store this package never touches (CLAUDE.md).`);
    }
  }
  const dbPath = join3(storeDir, DATABASE_FILE);
  const hold = readRollbackHold(storeDir);
  if (hold !== null) {
    const when = hold === "unreadable" ? "" : ` on ${localDate(hold.at)}`;
    return refuse(!existsSync3(dbPath) ? `refused: a rollback of this store${when} stopped before the copy went in, so there is no database here; ` + `the newer store is whole in the folder it was set aside to. Use --undo to put it back.` : `refused: this store was already rolled back${when}, and its hold is still there. ` + `Use --undo to put the newer store back, or --upgrade-again to let this version upgrade it again.`);
  }
  if (!existsSync3(dbPath))
    return refuse(`refused: there is no store database at ${dbPath}, so there is nothing to roll back.`);
  const current = readStamp(dbPath);
  if (current !== String(SCHEMA_VERSION)) {
    const n = current === null ? Number.NaN : Number.parseInt(current, 10);
    return refuse(Number.isFinite(n) && n > SCHEMA_VERSION ? `refused: this store is on schema v${String(current)}, newer than this version (v${String(SCHEMA_VERSION)}). Roll it back with the version that upgraded it.` : `refused: this store is on schema v${String(current ?? "?")} and this version is v${String(SCHEMA_VERSION)}, so this version has not upgraded it and there is nothing for it to roll back.`, { current });
  }
  const cross = sameFilesystemRefusal(storeDir);
  if (cross !== null)
    return refuse(cross, { current });
  const copies = preMigrationCopies(snapshotsDir);
  let copy;
  if (wanted !== undefined) {
    if (!PRE_MIGRATION_NAME_RE.test(wanted)) {
      return refuse(`refused: --to takes the name of a pre-migration copy (like 2026-10-11T07-25-00-000Z-pre-migration-v12-to-v13), or an absolute path to one; "${wanted}" is neither.`, { current, copies });
    }
    copy = copies.find((c) => c.name === wanted) ?? null;
    if (copy === null) {
      return refuse(`refused: there is no copy named ${wanted} with a database in ${snapshotsDir ?? "(no snapshots directory)"}.`, {
        current,
        copies
      });
    }
    if (!(Number.parseInt(copy.from, 10) < Number.parseInt(current, 10))) {
      return refuse(`refused: ${copy.name} is a copy of schema v${copy.from}, which is not older than the store's v${current}.`, {
        current,
        copies
      });
    }
  } else {
    copy = copies.find((c) => c.to === current) ?? null;
    if (copy === null) {
      return refuse(`refused: no copy taken before the upgrade to v${current} is in ${snapshotsDir ?? "(no snapshots directory)"}` + (copies.length === 0 ? ". Pre-migration copies are kept 14 days." : `. These are there; name one with --to: ${copies.map((c) => c.name).join(", ")}`), { current, copies });
    }
  }
  const stamp = readStamp(copy.db);
  if (stamp !== copy.from) {
    return refuse(`refused: ${copy.name}'s database says schema v${stamp ?? "?"}, but its name says v${copy.from}. It is not the copy it claims to be.`, { current, copies, copy });
  }
  const aside = join3(dirname3(storeDir), `${ASIDE_PREFIX}${current}-${instant(input.now)}`);
  if (existsSync3(aside))
    return refuse(`refused: ${aside} already exists. Run this again in a moment.`, { current, copies, copy });
  return {
    storeDir,
    snapshotsDir,
    current,
    copy,
    copies,
    aside,
    lost: countWrittenSince(dbPath, copy.db),
    refusal: null
  };
}
function rollbackPlanLines(plan) {
  if (plan.copy === null)
    return [`Store: ${plan.storeDir}`];
  const out = [
    `Store:     ${plan.storeDir} (schema v${plan.current ?? "?"})`,
    `Copy:      ${plan.copy.name}`,
    `           in ${plan.snapshotsDir ?? "?"} (schema v${plan.copy.from})`,
    "",
    "It will:",
    `  1. set the store's database, its -wal and -shm, and the cache aside, by rename, in`,
    `     ${plan.aside}`,
    `  2. copy the copy's database in their place (the copy itself is not changed)`,
    `  3. leave a hold, so this version neither upgrades nor reads the store again until you`,
    `     say so (rollback --upgrade-again), or put the newer store back (rollback --undo)`,
    ""
  ];
  if (plan.lost === null) {
    out.push("What is lost: everything written since the upgrade (it could not be counted).");
  } else {
    const { memories, other } = plan.lost;
    out.push(`What is lost: ${String(memories)} memor${memories === 1 ? "y" : "ies"}` + (other > 0 ? ` and ${String(other)} other entr${other === 1 ? "y" : "ies"} (chapters, beliefs)` : "") + " written since the upgrade, and any change made since to the memories that were already there.");
  }
  out.push("Nothing is deleted: the newer store stays in the folder above.");
  return out;
}
function performRollback(plan, now, build) {
  if (plan.copy === null || plan.current === null || plan.snapshotsDir === null) {
    return { ok: false, done: [], error: "there is no plan to carry out" };
  }
  const storeDir = plan.storeDir;
  const dbPath = join3(storeDir, DATABASE_FILE);
  const tmp = join3(storeDir, `${DATABASE_FILE}${TMP_INFIX}${String(process.pid)}`);
  const done = [];
  let moved = false;
  try {
    copyFileSync2(plan.copy.db, tmp, fsConstants.COPYFILE_EXCL);
    const hold = {
      version: 1,
      at: now,
      from: plan.current,
      to: plan.copy.from,
      snapshot: plan.copy.name,
      snapshotsDir: plan.snapshotsDir,
      aside: plan.aside,
      restoredSha256: sha256File(tmp),
      build
    };
    writeRollbackHold(storeDir, hold);
    foldBeforeMoving(dbPath);
    mkdirSync2(join3(plan.aside, "cache"), { recursive: true });
    for (const suffix of DB_SUFFIXES) {
      const from = `${dbPath}${suffix}`;
      if (!existsSync3(from))
        continue;
      renameSync3(from, join3(plan.aside, `${DATABASE_FILE}${suffix}`));
      moved = true;
      done.push(`moved ${from} -> ${plan.aside}`);
    }
    const cacheDir = paths.cacheDir(storeDir);
    for (const name of listOrEmpty(cacheDir)) {
      if (!name.startsWith(CACHE_FILE))
        continue;
      renameSync3(join3(cacheDir, name), join3(plan.aside, "cache", name));
      done.push(`moved ${join3(cacheDir, name)} -> ${join3(plan.aside, "cache")}`);
    }
    renameSync3(tmp, dbPath);
    done.push(`put ${plan.copy.name}'s database at ${dbPath}`);
    return { ok: true, done, error: null };
  } catch (err) {
    const error = String(err.message ?? err);
    if (!moved) {
      try {
        unlinkSync(tmp);
      } catch {}
      clearRollbackHold(storeDir);
      removeIfEmpty(join3(plan.aside, "cache"));
      removeIfEmpty(plan.aside);
      return { ok: false, done: [], error };
    }
    return { ok: false, done, error };
  }
}
function foldBeforeMoving(dbPath) {
  let db;
  let why = null;
  try {
    db = openDb(dbPath);
    const fold = foldWal(db);
    if (fold.error !== undefined)
      why = fold.error;
    else if (fold.busy)
      why = "busy";
  } catch (err) {
    why = String(err.message ?? err);
  } finally {
    try {
      db?.close();
    } catch {}
  }
  if (why === null && nonEmpty(`${dbPath}-wal`))
    why = "the -wal is not empty after it";
  if (why !== null) {
    throw new Error(`the database's write-ahead log could not be folded into it first (${why}), so something still holds ` + "the store open. Close every session, Claude Desktop and the dashboard (and wait for a background run " + "to finish), then run this again");
  }
}
function listOrEmpty(dir) {
  try {
    return readdirSync2(dir);
  } catch {
    return [];
  }
}
function removeIfEmpty(dir) {
  try {
    rmdirSync(dir);
  } catch {}
}
function nextStepLines(plan, previous, cli) {
  const version = previous ?? "<the version you had before>";
  return [
    "Next, in this order:",
    `  1. ${cli} disconnect          (while this version is still installed)`,
    `  2. install the version you had before${previous === null ? "" : ` (${previous}, the last one this store ran on v${plan.copy?.from ?? "?"})`}:`,
    `       bun add -g counterparts@${version}     (or: npm i -g counterparts@${version})`,
    `  3. ${cli} connect && ${cli} doctor`,
    "  4. if you use Claude Desktop: quit it, then run counterparts install --host claude-desktop",
    "  With the Claude Code plugin instead: skip step 1, install the older version with bun or",
    "  npm as in step 2, then run counterparts install. The plugin stands down once that wiring",
    "  is live (it stays on this version, which leaves the store alone); uninstall it to tidy up.",
    "",
    "Until step 2, this version leaves the store alone: sessions on it stand down and say why.",
    "The search index went aside with the newer store; the first session on the older version",
    "rebuilds it, and until then `ask` from the console finds nothing.",
    `Changed your mind? ${cli} rollback --undo --dir ${plan.storeDir} puts the newer store back,`,
    "as long as nothing has written to the restored one."
  ];
}
function planRollbackUndo(input) {
  const storeDir = resolve3(input.storeDir);
  const refuse = (refusal, hold2 = null) => ({ storeDir, hold: hold2, refusal });
  const guard = pathGuard("store", input.storeDir, input.configPath, input.home, "--dir");
  if (guard !== null)
    return refuse(guard);
  const hold = readRollbackHold(storeDir);
  if (hold === null)
    return refuse(`refused: ${storeDir} carries no rollback hold, so there is no rollback to undo.`);
  if (hold === "unreadable") {
    return refuse(`refused: the rollback hold in ${storeDir} cannot be read, so this will not guess where the newer store went. ` + `Look for a ${ASIDE_PREFIX}\u2026 folder beside the store and move its files back by hand.`);
  }
  const aside = resolve3(hold.aside);
  if (dirname3(aside) !== dirname3(storeDir) || !ASIDE_NAME_RE.test(basename3(aside))) {
    return refuse(`refused: the hold names ${aside} as the set-aside store, which is not a folder this command writes ` + `(a ${ASIDE_PREFIX}<version>-<time> folder beside the store). A hold is a file, not an instruction.`, hold);
  }
  const asideGuard = pathGuard("set-aside store", aside, input.configPath, input.home, "the rollback hold");
  if (asideGuard !== null)
    return refuse(asideGuard, hold);
  if (!existsSync3(join3(aside, DATABASE_FILE)))
    return refuse(`refused: ${aside} holds no store database to put back.`, hold);
  const dbPath = join3(storeDir, DATABASE_FILE);
  if (!existsSync3(dbPath))
    return { storeDir, hold, refusal: null };
  const written = hold.restoredSha256 === null || sha256File(dbPath) !== hold.restoredSha256 || nonEmpty(`${dbPath}-wal`) || existsSync3(`${dbPath}-journal`);
  if (written) {
    return refuse(`refused: the restored store has been written to since the rollback (the older version opened it, most likely), ` + `and putting the newer one back would lose that. The newer store is still in ${aside}; ` + `if you mean to lose what the restored store holds, move it aside and move those files back by hand.`, hold);
  }
  return { storeDir, hold, refusal: null };
}
function nonEmpty(path) {
  try {
    return statSync3(path).size > 0;
  } catch {
    return false;
  }
}
function performRollbackUndo(plan) {
  if (plan.hold === null)
    return { ok: false, done: [], error: "there is no plan to carry out" };
  const hold = plan.hold;
  const storeDir = plan.storeDir;
  const aside = resolve3(hold.aside);
  const dbPath = join3(storeDir, DATABASE_FILE);
  const done = [];
  try {
    const snapshotDb = join3(hold.snapshotsDir, hold.snapshot, DATABASE_FILE);
    const duplicate = existsSync3(snapshotDb) && sha256File(snapshotDb) === hold.restoredSha256;
    const halfway = !existsSync3(dbPath);
    if (!halfway) {
      for (const suffix of DB_SUFFIXES) {
        const path = `${dbPath}${suffix}`;
        if (!existsSync3(path))
          continue;
        if (duplicate) {
          unlinkSync(path);
          done.push(`removed ${path} (the same bytes are in ${snapshotDb})`);
        } else {
          renameSync3(path, join3(aside, `restored-${DATABASE_FILE}${suffix}`));
          done.push(`moved ${path} -> ${join3(aside, `restored-${DATABASE_FILE}${suffix}`)}`);
        }
      }
    }
    for (const name of listOrEmpty(storeDir)) {
      if (!name.startsWith(`${DATABASE_FILE}${TMP_INFIX}`))
        continue;
      const path = join3(storeDir, name);
      if (duplicate && sha256File(path) === hold.restoredSha256) {
        unlinkSync(path);
        done.push(`removed ${path} (the same bytes are in ${snapshotDb})`);
      } else {
        renameSync3(path, join3(aside, name));
        done.push(`moved ${path} -> ${aside}`);
      }
    }
    const coming = DB_SUFFIXES.filter((s) => existsSync3(join3(aside, `${DATABASE_FILE}${s}`)));
    const clash = coming.find((s) => existsSync3(`${dbPath}${s}`));
    if (clash !== undefined) {
      throw new Error(`${dbPath}${clash} is there, and so is ${join3(aside, `${DATABASE_FILE}${clash}`)}; ` + "this will not put one over the other. Move one of them by hand");
    }
    for (const suffix of coming) {
      const from = join3(aside, `${DATABASE_FILE}${suffix}`);
      renameSync3(from, `${dbPath}${suffix}`);
      done.push(`moved ${from} -> ${storeDir}`);
    }
    const cacheDir = paths.cacheDir(storeDir);
    const asideCache = join3(aside, "cache");
    const comingBack = listOrEmpty(asideCache).filter((n) => n.startsWith(CACHE_FILE));
    if (comingBack.length > 0) {
      for (const name of halfway ? [] : listOrEmpty(cacheDir)) {
        if (name.startsWith(CACHE_FILE))
          unlinkSync(join3(cacheDir, name));
      }
      mkdirSync2(cacheDir, { recursive: true });
      for (const name of comingBack)
        renameSync3(join3(asideCache, name), join3(cacheDir, name));
      done.push(`moved the cache back into ${cacheDir}`);
    }
    clearRollbackHold(storeDir);
    removeIfEmpty(asideCache);
    removeIfEmpty(aside);
    return { ok: true, done, error: null };
  } catch (err) {
    return { ok: false, done, error: String(err.message ?? err) };
  }
}
function upgradeAgain(input) {
  if (!existsSync3(join3(input.storeDir, DATABASE_FILE))) {
    throw new Error(`there is no database at ${join3(input.storeDir, DATABASE_FILE)}: the rollback stopped before its copy went in, ` + "so there is nothing to upgrade. Run counterparts rollback --undo to put the newer store back");
  }
  const store = Store.open({
    dir: input.storeDir,
    releaseRollbackHold: true,
    ...input.snapshotsDir === undefined ? {} : { snapshotsDir: input.snapshotsDir },
    ...input.timeZone === undefined ? {} : { timeZone: input.timeZone }
  });
  let migration;
  try {
    migration = store.migration;
  } finally {
    store.close();
  }
  const hold = readRollbackHold(input.storeDir);
  if (hold !== null && hold !== "unreadable")
    tidyAfterKill(input.storeDir, hold);
  clearRollbackHold(input.storeDir);
  return { migration };
}
function tidyAfterKill(storeDir, hold) {
  const snapshotDb = join3(hold.snapshotsDir, hold.snapshot, DATABASE_FILE);
  const duplicate = hold.restoredSha256 !== null && existsSync3(snapshotDb) && sha256File(snapshotDb) === hold.restoredSha256;
  for (const name of listOrEmpty(storeDir)) {
    if (!duplicate || !name.startsWith(`${DATABASE_FILE}${TMP_INFIX}`))
      continue;
    const path = join3(storeDir, name);
    if (sha256File(path) === hold.restoredSha256)
      unlinkSync(path);
  }
  const aside = resolve3(hold.aside);
  if (dirname3(aside) === dirname3(resolve3(storeDir)) && ASIDE_NAME_RE.test(basename3(aside))) {
    removeIfEmpty(join3(aside, "cache"));
    removeIfEmpty(aside);
  }
}

// src/adapters/cli/uninstall.ts
var DELETE_PHRASE = "DELETE MEMORIES";
var DELETE_QUESTION = "Also delete all memories and related data? This can't be undone.";
var PHRASE_PROMPT = `Type ${DELETE_PHRASE} to go ahead \u2014 Esc or "cancel" to stop: `;
var REMOVE_PACKAGE_BUN = `bun remove -g ${BIN.cli}`;
var REMOVE_PACKAGE_NPM = `npm uninstall -g ${BIN.cli}`;
function packageManagerOf(path) {
  const p = path.replace(/\\/g, "/");
  if (/\/(\.pnpm|_npx|yarn|\.volta)\//i.test(p))
    return "unknown";
  if (/\/install\/global\/node_modules\/counterparts\//.test(p))
    return "bun";
  if (/\/lib\/node_modules\/counterparts\//.test(p))
    return "npm";
  if (/\/npm\/node_modules\/counterparts\//i.test(p))
    return "npm";
  return "unknown";
}
var PACKAGE_MANAGER = packageManagerOf(fileURLToPath(new URL("../adapters/cli/uninstall.ts", import.meta.url).href));
function removePackage(pm = PACKAGE_MANAGER) {
  if (pm === "bun")
    return REMOVE_PACKAGE_BUN;
  if (pm === "npm")
    return REMOVE_PACKAGE_NPM;
  return `${REMOVE_PACKAGE_NPM}, or ${REMOVE_PACKAGE_BUN} if bun installed it`;
}
var REMOVE_PACKAGE = removePackage();
var REMOVE_PLUGIN = "in Claude Code, /plugin \u2192 Installed \u2192 counterparts \u2192 Uninstall";
function consoleName(env, home) {
  if (installRoute(env) !== "plugin")
    return BIN.cli;
  return pluginConsoleWords((env[PLUGIN_ROOT_ENV] ?? "").trim()).map((w) => shellWord(w, home)).join(" ");
}
function removeProgram(env) {
  const route = installRoute(env);
  if (route === "npm")
    return REMOVE_PACKAGE;
  if (route === "plugin")
    return REMOVE_PLUGIN;
  return `${REMOVE_PACKAGE} (package) \xB7 ${REMOVE_PLUGIN} (plugin)`;
}
var PLUGIN_ID_FALLBACK = "counterparts@counterparts";
function pluginUninstallCommand(plugin, home) {
  const command = `claude plugin uninstall ${plugin?.id ?? PLUGIN_ID_FALLBACK}`;
  const scope = plugin?.scope ?? null;
  if (scope !== "project" && scope !== "local")
    return command;
  const where = plugin?.projectPath ?? null;
  return where === null ? `${command} --scope ${scope} (in the project it was installed for)` : `cd ${shellWord(where, home)} && ${command} --scope ${scope}`;
}
function removePluginAtTerminal(env, home) {
  return pluginUninstallCommand(pluginInstall({ home, env, cwd: null }), home);
}
var PLUGIN_BEFORE_REOPEN = "Run it here, before you open Claude Code again: while the plugin is on, its first start sets " + "Counterparts up again, with a new, empty memory folder.";
function removeProgramAfterGone(input) {
  const route = installRoute(input.env);
  if (route === "npm") {
    input.io.out(`To remove the program too: ${REMOVE_PACKAGE}`);
    const also = pluginInstall({ home: input.home, env: input.env, cwd: null });
    if (also === null || !also.enabled)
      return;
    input.io.out(`Claude Code also has the plugin: ${pluginUninstallCommand(also, input.home)}`);
    input.io.out(PLUGIN_BEFORE_REOPEN);
    return;
  }
  const plugin = removePluginAtTerminal(input.env, input.home);
  input.io.out(`To remove the program too: ${route === "plugin" ? plugin : `${REMOVE_PACKAGE} (package) \xB7 ${plugin} (plugin)`}`);
  input.io.out(PLUGIN_BEFORE_REOPEN);
}
function isSettingsBackup(name, file) {
  const escaped = file.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`^${escaped}\\.${BACKUP_INFIX}-\\d{4}-\\d{2}-\\d{2}T\\d{2}-\\d{2}-\\d{2}Z(-\\d+)?$`).test(name);
}
function settingsBackups(home, env) {
  const named = userSettingsPath(home, env);
  const spots = new Map([[named, dirname4(named)]]);
  try {
    const real = realpathSync3(named);
    spots.set(real, dirname4(real));
  } catch {}
  const found = [];
  const seen = new Set;
  for (const [file, dir] of spots) {
    let names;
    try {
      names = readdirSync3(dir);
    } catch {
      continue;
    }
    for (const name of names) {
      if (!isSettingsBackup(name, basename4(file)))
        continue;
      const path = join4(dir, name);
      if (seen.has(path))
        continue;
      seen.add(path);
      try {
        if (lstatSync3(path).isFile())
          found.push(path);
      } catch {}
    }
  }
  return found;
}
function removeSettingsBackups(home, env) {
  const removed = [];
  const failed = [];
  for (const path of settingsBackups(home, env)) {
    try {
      rmSync2(path);
      removed.push(path);
    } catch {
      failed.push(path);
    }
  }
  return { removed, failed };
}
function settingsLeftEmpty(home, env) {
  try {
    const value = JSON.parse(readFileSync4(userSettingsPath(home, env), "utf8"));
    return value !== null && typeof value === "object" && !Array.isArray(value) && Object.keys(value).length === 0;
  } catch {
    return false;
  }
}
function tidyHost(input, u, rewrote, took) {
  const { home, env } = input;
  const settings = userSettingsPath(home, env);
  if (!rewrote) {
    const kept = settingsBackups(home, env);
    if (kept.length > 0) {
      u.hint(`${kept.length === 1 ? "A backup" : `${String(kept.length)} backups`} of ${basename4(settings)} that ` + `Counterparts made ${kept.length === 1 ? "stays" : "stay"} in ${tilde(dirname4(kept[0]), home)}: ` + `no hooks of ours were in the file, so ${kept.length === 1 ? "it" : "they"} may be the only copy of an earlier one.`);
    }
    return;
  }
  const { removed, failed } = removeSettingsBackups(home, env);
  if (removed.length > 0) {
    u.ok(`removed ${removed.length === 1 ? "the backup" : `${String(removed.length)} backups`} of ` + `${basename4(settings)} that Counterparts made in ${tilde(dirname4(removed[0]), home)}` + (took && removed.length > 1 ? ", the one just taken included" : ""));
  }
  for (const path of failed)
    u.hint(`could not remove ${tilde(path, home)}; it is a backup Counterparts made, safe to delete.`);
  if (settingsLeftEmpty(home, env)) {
    u.hint(`${tilde(settings, home)} is left as {}: nothing else was in it. Delete it if you like.`);
  }
}
var CHECKING_CLAUDE_CODE = "Checking Claude Code\u2026";
function forbiddenBaseRefusal(base) {
  const written = resolve4(base);
  for (const spelling of [written, realpathDeep(written)]) {
    try {
      assertSafeDataDir(spelling);
    } catch (err) {
      const root = err !== null && typeof err === "object" && "detail" in err ? String(err.detail["root"] ?? "a live store") : "a live store";
      return `refused by name: ${spelling} is inside ${root}. That is a live memory this package ` + "never touches \u2014 not to read it, not to move it, not to rename it (CLAUDE.md, the " + "second safety rule).";
    }
  }
  return null;
}
function dirSize(path) {
  let stat;
  try {
    stat = lstatSync3(path);
  } catch {
    return 0;
  }
  if (!stat.isDirectory())
    return stat.size;
  let total = 0;
  let entries;
  try {
    entries = readdirSync3(path);
  } catch {
    return total;
  }
  for (const name of entries)
    total += dirSize(join4(path, name));
  return total;
}
function walBytes(path) {
  let stat;
  try {
    stat = lstatSync3(path);
  } catch {
    return 0;
  }
  if (!stat.isDirectory())
    return 0;
  let entries;
  try {
    entries = readdirSync3(path);
  } catch {
    return 0;
  }
  let total = 0;
  for (const name of entries) {
    const full = join4(path, name);
    if (name.endsWith(".sqlite-wal") && entries.includes(name.slice(0, -"-wal".length))) {
      try {
        const log = lstatSync3(full);
        if (log.isFile())
          total += log.size;
      } catch {}
    } else {
      total += walBytes(full);
    }
  }
  return total;
}
var LOG_WORTH_SAYING = 1024 * 1024;
function logClause(logBytes, storeBytes) {
  if (logBytes < LOG_WORTH_SAYING || logBytes * 10 < storeBytes)
    return null;
  return [
    `${humanBytes(logBytes)} of that is a database log that shrinks on its own;`,
    "nothing is lost when it does."
  ];
}
function humanBytes(bytes) {
  if (bytes < 1024)
    return `${String(bytes)} B`;
  const units = ["KB", "MB", "GB", "TB"];
  let n = bytes / 1024;
  let i = 0;
  while (n >= 1024 && i < units.length - 1) {
    n /= 1024;
    i += 1;
  }
  return `${n < 10 ? n.toFixed(1) : String(Math.round(n))} ${units[i] ?? "KB"}`;
}
function grouped(n) {
  return n.toLocaleString("en-US");
}
function starterPart(told, of, lead) {
  if (told <= 0)
    return "";
  const words = of === 1 ? "a starter note" : told === 1 ? "1 of them a starter note" : `${grouped(told)} of them starter notes`;
  return lead === ", " ? `, ${words}` : ` (${words})`;
}
function memories(n) {
  return n === 1 ? "1 memory" : `${grouped(n)} memories`;
}
function censusOf(base, storeDir) {
  const store = storeDir === null ? join4(base, "store") : resolve4(storeDir);
  if (!storeExists(store)) {
    return {
      kind: "size",
      bytes: dirSize(base),
      why: "there is no store this build recognises at the path the configuration names"
    };
  }
  try {
    const opened = Store.open({ dir: store, observer: true });
    try {
      const denied = new Set(opened.deniedIds());
      let live = 0;
      let told = 0;
      let journal = 0;
      let schemas = 0;
      for (const id of opened.list()) {
        const row = opened.row(id);
        if (row === undefined || denied.has(id))
          continue;
        if (row.archived === 1)
          continue;
        if (row.superseded_by !== null)
          continue;
        if (isJournal(row)) {
          journal += 1;
          continue;
        }
        if (row.type === "schema") {
          schemas += 1;
          continue;
        }
        live += 1;
        if (isTold(row))
          told += 1;
      }
      return { kind: "memories", memories: live, journal, schemas, told };
    } finally {
      opened.close();
    }
  } catch (err) {
    return {
      kind: "size",
      bytes: dirSize(base),
      why: `the store would not open on this build (${String(err.message ?? err).split(`
`)[0] ?? "no detail"})`
    };
  }
}
function censusWords(census) {
  if (census.kind === "size")
    return "the count could not be taken";
  const journal = census.journal === 0 ? "" : `, ${grouped(census.journal)} journal entr${census.journal === 1 ? "y" : "ies"}`;
  if (census.memories > 0)
    return `${memories(census.memories)}${starterPart(census.told, census.memories, ", ")}${journal}`;
  const rest = census.schemas === 0 ? "" : `, ${grouped(census.schemas)} belief${census.schemas === 1 ? "" : "s"} or entit${census.schemas === 1 ? "y" : "ies"}`;
  return `no memories in it yet${rest}${journal}`;
}
function planUninstall(input) {
  const configPath = resolve4(input.configPath);
  const configDir = resolve4(dirname4(configPath));
  const written = input.config.dataDir;
  const storeDir = written === undefined || written.trim().length === 0 ? null : isAbsolute4(written.trim()) ? resolve4(written.trim()) : null;
  const empty = {
    configDir,
    configPath,
    storeDir,
    storeInside: storeDir !== null && isWithin(configDir, storeDir),
    storeActed: false,
    entries: [],
    foreign: [],
    wholeDirectory: false,
    targets: [],
    census: null,
    bytes: 0,
    logBytes: 0,
    refusal: null
  };
  const dirRefusal = configDirRefusal(configDir, configPath, input.home, input.verb, input.env);
  if (dirRefusal !== null)
    return { ...empty, refusal: dirRefusal };
  if (written !== undefined && written.trim().length > 0 && storeDir === null) {
    return {
      ...empty,
      refusal: `refused: ${configPath} names "${written.trim()}" as its store, which is not an absolute ` + "path \u2014 it means a different directory in every process that reads it. This will not " + `${input.verb} whatever happens to sit at that name.`
    };
  }
  if (storeDir !== null && existsSync4(storeDir)) {
    const storeWhy = storeRefusal(storeDir, input.home, input.verb);
    if (storeWhy !== null)
      return { ...empty, refusal: storeWhy };
  }
  const owned = ownedNames(configPath, input.config, storeDir);
  const ours = [];
  const foreign = [];
  let names;
  try {
    names = readdirSync3(configDir).sort();
  } catch (err) {
    return {
      ...empty,
      refusal: `refused: ${configDir} could not be listed (${String(err.message ?? err)}).`
    };
  }
  for (const name of names) {
    const kind = ownedKind(name, owned, configDir);
    if (kind === null) {
      foreign.push(name);
      continue;
    }
    if (kind === "store")
      continue;
    const path = join4(configDir, name);
    ours.push({
      path,
      kind,
      what: WHAT[kind],
      bytes: dirSize(path),
      directory: isDirectory(path)
    });
  }
  const entries = [];
  const storeActed = storeDir !== null && existsSync4(storeDir);
  if (storeActed && storeDir !== null) {
    entries.push({
      path: storeDir,
      kind: "store",
      what: WHAT.store,
      bytes: dirSize(storeDir),
      directory: true
    });
  }
  entries.push(...ours);
  const wholeDirectory = foreign.length === 0;
  const storeOutside = storeActed && storeDir !== null && !isWithin(configDir, storeDir);
  const targets = wholeDirectory ? [...storeOutside && storeDir !== null ? [storeDir] : [], configDir] : entries.map((e) => e.path);
  return {
    ...empty,
    storeActed,
    entries,
    foreign,
    wholeDirectory,
    targets,
    bytes: entries.reduce((n, e) => n + e.bytes, 0),
    logBytes: storeActed && storeDir !== null ? walBytes(storeDir) : 0,
    refusal: null
  };
}
function counted(plan) {
  return { ...plan, census: censusOf(plan.configDir, plan.storeDir) };
}
var WHAT = {
  config: "the configuration",
  scopes: "which directories memory is on for",
  snapshots: "the snapshots",
  store: "your memory",
  aside: "memories too: a whole store `rollback` set aside",
  sidecar: "a file this package left"
};
var SHORT_WHAT = {
  config: "configuration",
  scopes: "scopes",
  snapshots: "snapshots",
  store: "your memory",
  aside: "memory stores rollback set aside",
  sidecar: "files it left behind"
};
function isDirectory(path) {
  try {
    return lstatSync3(path).isDirectory();
  } catch {
    return false;
  }
}
function configDirRefusal(configDir, configPath, home, verb, env = {}) {
  const raw = configDir.trim();
  if (raw.length === 0) {
    return `refused: nothing named a directory to ${verb}.`;
  }
  if (!isAbsolute4(raw)) {
    return `refused: "${raw}" is not an absolute path, so it names a different directory in every ` + `process that reads it. This will not ${verb} whatever happens to sit at that name in ` + `its own working directory (${resolve4(raw)}).`;
  }
  const written = resolve4(raw);
  const forbidden = forbiddenBaseRefusal(written);
  if (forbidden !== null)
    return forbidden;
  const real = realpathDeep(written);
  const realHome = realpathDeep(home);
  if (real === parsePath2(real).root) {
    return `refused: ${written} resolves to a filesystem root (${real}). Nothing here will ${verb} that.`;
  }
  if (real === realHome) {
    return `refused: ${written} resolves to your home directory (${real}). Nothing here will ${verb} that.`;
  }
  if (isWithin(real, realHome)) {
    return `refused: ${written} resolves to ${real}, which CONTAINS your home directory. ` + `Nothing here will ${verb} that.`;
  }
  if (!isWithin(realHome, real)) {
    return `refused: ${written} resolves to ${real}, which is outside your home directory ` + `(${realHome}). This command acts on what an install of yours wrote; a path anywhere ` + "else is one somebody else is responsible for.";
  }
  if (real === realpathDeep(join4(home, ".claude")) || real === realpathDeep(resolve4(hostSettingsDir(home, env)))) {
    return `refused: ${written} is Claude Code's own configuration directory. Whatever this ` + "install put there, the settings, the project transcripts and the todos beside it are " + `the host's, and this command will not ${verb} them. Move the configuration somewhere ` + "of its own and run this again.";
  }
  if (existsSync4(join4(written, ".git"))) {
    return `refused: ${written} holds a .git, so it is a repository somebody is working in. ` + `This command will not ${verb} a directory whose contents are under version control ` + "alongside a configuration that happens to sit in it.";
  }
  let stat;
  try {
    stat = lstatSync3(written);
  } catch {
    return `refused: ${written} is not there, so there is nothing to ${verb}.`;
  }
  if (stat.isSymbolicLink()) {
    return `refused: ${written} is a SYMBOLIC LINK (to ${real}). Renaming a link moves the link and ` + "leaves the real directory exactly where it is \u2014 and removing one removes the link while " + "the memories stay live and unreachable. Act on the real directory by hand.";
  }
  if (!stat.isDirectory()) {
    return `refused: ${written} is not a directory.`;
  }
  if (!existsSync4(configPath)) {
    return `refused: ${configPath} is not there, so this is not a Counterparts install to ${verb}.`;
  }
  return null;
}
function storeRefusal(storeDir, home, verb) {
  const written = resolve4(storeDir);
  const forbidden = forbiddenBaseRefusal(written);
  if (forbidden !== null)
    return forbidden;
  const real = realpathDeep(written);
  const realHome = realpathDeep(home);
  if (real === parsePath2(real).root || real === realHome || isWithin(real, realHome)) {
    return `refused: the store resolves to ${real}. Nothing here will ${verb} that.`;
  }
  if (!isWithin(realHome, real)) {
    return `refused: the store is at ${real}, outside your home directory (${realHome}). This ` + `command will not ${verb} it there. Move it by hand, or point "dataDir" somewhere of ` + "your own first.";
  }
  let stat;
  try {
    stat = lstatSync3(written);
  } catch {
    return null;
  }
  if (stat.isSymbolicLink()) {
    return `refused: the store at ${written} is a SYMBOLIC LINK (to ${real}). Renaming one moves the ` + "link and leaves the memories exactly where they are; removing one leaves them live and " + "unreachable. Act on the real directory by hand.";
  }
  if (!stat.isDirectory()) {
    return `refused: the store at ${written} is not a directory.`;
  }
  if (!storeExists(written)) {
    return `refused: ${written} does not look like a Counterparts store \u2014 nothing this build ` + `recognises as one is in it. This will not ${verb} a directory on the strength of a ` + `"dataDir" alone.`;
  }
  return null;
}
function planLines2(plan, verb, home, suffix = null, deleteLead = "This will delete, for good:") {
  const out = [];
  const short = (path) => tilde(path, home);
  if (verb === "park") {
    out.push("This will set aside (renamed, nothing copied, nothing deleted):");
    for (const from of plan.targets) {
      out.push(suffix === null ? `  ${short(from)}` : `  ${short(from)}  \u2192  ${short(`${from}${suffix}`)}`);
    }
    if (plan.targets.length === 0)
      out.push("  (nothing \u2014 there is none of ours left here)");
    else {
      out.push(`     ${contentsSentence(plan)}`);
      for (const line of logClause(plan.logBytes, storeBytesOf(plan)) ?? [])
        out.push(`     ${line}`);
    }
  } else {
    out.push(deleteLead);
    const pathWidth = plan.entries.reduce((n, e) => Math.max(n, short(e.path).length), 0);
    const sizeWidth = plan.entries.reduce((n, e) => Math.max(n, humanBytes(e.bytes).length), 0);
    for (const e of plan.entries) {
      const what = e.kind === "store" && plan.census !== null ? `${e.what} \u2014 ${censusWords(plan.census)}` : e.what;
      out.push(`  ${short(e.path).padEnd(pathWidth)}  ${humanBytes(e.bytes).padEnd(sizeWidth)}   ${what}`);
      const log = e.kind === "store" ? logClause(plan.logBytes, e.bytes) : null;
      for (const line of log ?? [])
        out.push(`${" ".repeat(2 + pathWidth + 2 + sizeWidth + 3)}${line}`);
    }
    if (plan.entries.length === 0)
      out.push("  (nothing \u2014 there is none of ours left here)");
    const asides = plan.entries.filter((e) => e.kind === "aside").length;
    if (asides > 0) {
      const stores = `${String(asides)} whole memory store${asides === 1 ? "" : "s"} \`rollback\` set aside`;
      out.push(plan.storeActed ? `  That is ${String(asides + 1)} memory stores: yours, and ${stores}.` : `  That includes ${stores}.`);
    }
    if (plan.wholeDirectory) {
      out.push(`  and the ${short(plan.configDir)} folder itself.`);
    }
  }
  if (!plan.wholeDirectory && plan.foreign.length > 0) {
    out.push("");
    out.push(`  ${short(plan.configDir)} itself STAYS. It also holds ` + (plan.foreign.length === 1 ? "1 thing that is not ours:" : `${String(plan.foreign.length)} things that are not ours:`));
    for (const name of plan.foreign.slice(0, 12))
      out.push(`    ${name}`);
    if (plan.foreign.length > 12)
      out.push(`    \u2026 and ${String(plan.foreign.length - 12)} more`);
    out.push("  None of those is touched.");
    if (plan.foreign.includes(LEGACY_CREDENTIALS_FILE)) {
      out.push(`  (${LEGACY_CREDENTIALS_FILE} is from an older install that used API keys. Counterparts no longer reads it; delete it yourself if you like.)`);
    }
  }
  if (plan.storeDir !== null && !plan.storeInside) {
    out.push("");
    out.push(`  Your memory is NOT inside that directory \u2014 it is at ${short(plan.storeDir)},`);
    out.push(`  and it is ${verb === "park" ? "moved" : "deleted"} there, on its own line above.`);
  }
  if (plan.storeDir !== null && !plan.storeActed) {
    out.push("");
    out.push(`  There is no store at ${short(plan.storeDir)}, so no memory is ${verb === "park" ? "moved" : "deleted"}.`);
  }
  return out;
}
function storeBytesOf(plan) {
  return plan.entries.find((e) => e.kind === "store")?.bytes ?? 0;
}
function contentsSentence(plan) {
  const seen = new Set;
  const words = [];
  for (const e of plan.entries) {
    const word = SHORT_WHAT[e.kind];
    if (seen.has(word))
      continue;
    seen.add(word);
    words.push(word);
  }
  const what = words.length === 0 ? "this install's own files" : words.join(", ");
  return `${what} \u2014 ${humanBytes(plan.bytes)}`;
}
function notTouched(plan, config, home, env) {
  const out = [
    {
      path: hostSettingsDir(home, env),
      why: "Claude Code's own files: its settings, history and transcripts (the settings backups Counterparts made go only if its hooks are taken out of the file)"
    }
  ];
  if (plan.storeDir !== null) {
    const snaps = resolveSnapshotsDir(plan.storeDir, config.snapshots?.dir).dir;
    if (snaps !== null && existsSync4(snaps) && !plan.targets.some((t) => isWithin(t, snaps))) {
      out.push({ path: snaps, why: "the snapshots folder your configuration names \u2014 yours to delete" });
    }
  }
  return out;
}
function notTouchedLines(items, home) {
  if (items.length === 0)
    return [];
  const width = items.reduce((n, i) => Math.max(n, tilde(i.path, home).length), 0);
  return ["", "  Not touched:", ...items.map((i) => `    ${tilde(i.path, home).padEnd(width)}  ${i.why}`)];
}
function openRefusal(input, storeDir, holders) {
  const sighting = look(input.lister);
  if (!sighting.looked && !input.nothingIsOpen) {
    return [
      "refused: this could not check whether anything of ours is still running \u2014 there is no " + "usable `ps` here, or it would not answer. A rename does not break an open file handle " + "and a delete does not tell a running process it has gone, so this will not proceed on " + "a look that did not happen. Close every Claude Code session, dashboard and worker, and " + "say so: --nothing-is-open."
    ];
  }
  if (sighting.processes.length > 0) {
    return [
      `refused: ${String(sighting.processes.length)} Counterparts process${sighting.processes.length === 1 ? " is" : "es are"} still running:`,
      ...sighting.processes.map((p) => `  ${p.what}, pid ${String(p.pid)}`),
      "A rename does not break an open file handle and a delete does not tell a running " + "process it has gone. Close Claude Code sessions and try again."
    ];
  }
  if (holders && storeDir !== null && existsSync4(storeDir)) {
    const refusing = liveHolders(storeDir, input).filter((h) => h.refuse);
    if (refusing.length > 0) {
      return [
        "refused: this store is open in:",
        ...refusing.map((h) => `  ${h.what} \u2014 ${h.detail}`),
        "Close every chat on it (Claude Code, OpenCode or another app), quit Claude Desktop and stop the dashboard, then " + `try again. A session that crashed or whose terminal was closed counts for ${String(Math.round(OPEN_WINDOW_MS / 60000))} ` + "minutes after it was last active."
      ];
    }
  }
  return null;
}
function liveHolders(storeDir, input) {
  return readHolders({ storeDir, configPath: input.configPath, now: input.now });
}
async function uninstall(input) {
  const { io, env, home } = input;
  const u = ui(io, env);
  const configDir = resolve4(join4(input.configPath, ".."));
  const moving = input.park || input.deleteMemories;
  const viaPlugin = installRoute(env) === "plugin" && !moving;
  const verb = input.park ? "park" : "delete";
  u.heading(`${BIN.cli} uninstall${input.park ? " --park" : input.deleteMemories ? " --delete-memories" : input.keepMemories === true ? " --keep-memories" : ""}`);
  if (input.custom !== undefined)
    u.hint(`configuration: ${tilde(input.configPath, home)}`);
  u.blank();
  const forbidden = forbiddenBaseRefusal(configDir);
  if (forbidden !== null) {
    io.err(forbidden);
    io.err("Nothing has changed and nothing was read.");
    return "refused";
  }
  if (input.park && input.deleteMemories) {
    io.err("refused: --park moves your memory aside and --delete-memories destroys it. They are two " + "answers to one question, and this will not guess which one you meant.");
    return "refused";
  }
  if (input.keepMemories === true && moving) {
    io.err(`refused: --keep-memories keeps your memory where it is and --${input.park ? "park" : "delete-memories"} ` + `${input.park ? "moves it aside" : "destroys it"}. They are two answers to one question, and this will ` + "not guess which one you meant.");
    return "refused";
  }
  let plan = null;
  if (moving) {
    plan = planUninstall({ configPath: input.configPath, config: input.config, home, verb, env });
    if (plan.refusal !== null) {
      io.err(plan.refusal);
      io.err("Nothing has changed.");
      return "refused";
    }
    if (input.park) {
      for (const entry of plan.targets) {
        const cross = sameFilesystemRefusal(entry);
        if (cross !== null) {
          io.err(cross);
          io.err("Nothing has changed.");
          return "refused";
        }
      }
    }
    const open = openRefusal(input, plan.storeDir, input.deleteMemories);
    if (open !== null) {
      for (const line of open)
        io.err(line);
      io.err("Nothing has changed.");
      return "refused";
    }
    const preflight = mcpPreflight(input, home);
    if (preflight !== null) {
      io.err(preflight);
      io.err("Nothing has changed.");
      return "refused";
    }
    plan = remeasured(plan);
    if (input.deleteMemories)
      plan = counted(plan);
    for (const line of planLines2(plan, input.park ? "park" : "delete", home, previewSuffix(input, plan))) {
      io.out(line);
    }
    if (input.deleteMemories) {
      for (const line of notTouchedLines(notTouched(plan, input.config, home, env), home))
        io.out(line);
    }
    u.blank();
  }
  if (input.deleteMemories && plan !== null) {
    if (io.prompt === undefined) {
      io.err("refused: --delete-memories needs a person. It has no --yes and never will: the typed " + "phrase is the whole guard, and a script that could supply it would be a script that " + "deletes somebody's memory by having the right string in it.");
      return "refused";
    }
    const stopped = await phraseGate(input, u, plan);
    if (stopped !== null)
      return stopped;
    const openAgain = openRefusal(input, plan.storeDir, true);
    if (openAgain !== null) {
      for (const line of openAgain)
        io.err(line);
      io.err("Nothing has changed.");
      return "refused";
    }
  } else if (!input.yes) {
    if (io.prompt === undefined) {
      io.err("refused: this is not an interactive console and nothing was confirmed. Pass --yes if " + "that is what you mean.");
      return "refused";
    }
    const go = await confirm(io, input.park || offers(input) ? "Claude Code will be disconnected. Go ahead?" : "Claude Code will be disconnected \u2014 your memory stays exactly where it is. Go ahead?", { default: true, hint: "(Esc or n to stop)" });
    if (!go) {
      io.out(input.park ? "Cancelled. Nothing was moved." : "Cancelled. Nothing was changed.");
      return "ok";
    }
  }
  const wireInput = {
    io,
    env,
    home,
    configPath: input.configPath,
    custom: input.custom,
    store: input.config.dataDir ?? join4(configDir, "store"),
    now: input.now,
    yes: true,
    dryRun: false,
    exe: input.exe,
    spawner: input.spawner,
    lister: input.lister,
    heading: true,
    ...input.readsUserConfig === undefined ? {} : { readsUserConfig: input.readsUserConfig },
    onlyDead: viaPlugin
  };
  u.blank();
  const removed = await unwire(wireInput);
  if (removed.outcome !== "ok") {
    io.err("");
    io.err(moving ? "The wiring could not be removed, so NOTHING WAS MOVED OR DELETED \u2014 hooks pointing at " + "a directory that is not there fail at every session start, silently. Fix the above " + "and run this again." : "The wiring could not be removed. Your memory is untouched.");
    return removed.outcome;
  }
  if (moving && !removed.mcpConfirmed) {
    io.err("");
    io.err("refused: the MCP registration is still there and this could not remove it, so NOTHING " + "WAS MOVED OR DELETED. A server pointed at a store that is gone fails at every session " + "start with nothing on screen \u2014 which is the same reason the hooks are not left behind " + "either. Run the line above, then run this again.");
    io.err(`The hooks are out; \`${BIN.cli} connect\` puts them back if you want them.`);
    return "refused";
  }
  if (input.record !== undefined)
    input.record.unwired = true;
  if (!viaPlugin)
    tidyHost(input, u, removed.hooks === "removed", removed.backup !== null);
  u.blank();
  if (plan !== null && input.park)
    return parkPlan(input, u, plan);
  if (plan !== null && input.deleteMemories)
    return deletePlan(input, u, plan);
  u.heading("Your memory");
  const kept = censusOf(configDir, input.config.dataDir ?? null);
  const where = tilde(input.config.dataDir ?? join4(configDir, "store"), home);
  u.ok(kept.kind === "memories" ? `${memories(kept.memories)}${starterPart(kept.told, kept.memories, " (")} ${kept.memories === 1 ? "is" : "are"} still at ${where}.` : `everything is still at ${tilde(configDir, home)} (${humanBytes(kept.bytes)}).`);
  if (offers(input))
    return offerDelete(input, u, removed, viaPlugin ? wireInput : null);
  keptHints(input, u);
  return "ok";
}
function offers(input) {
  return !input.park && !input.deleteMemories && !input.yes && input.keepMemories !== true && input.io.prompt !== undefined;
}
function keptHints(input, u) {
  const cli = consoleName(input.env, input.home);
  u.hint("Nothing here deleted anything. To move it aside under a dated name:");
  u.hint(`  ${cli} uninstall --park`);
  u.hint("To destroy it (it prints the whole plan first, then asks you to type a phrase):");
  u.hint(`  ${cli} uninstall --delete-memories`);
  u.blank();
  input.io.out(`To remove the program too: ${removeProgram(input.env)}`);
}
async function phraseGate(input, u, plan) {
  const { io } = input;
  const census = plan.census ?? censusOf(plan.configDir, plan.storeDir);
  u.warning("nothing can bring these back afterwards.", `(${consoleName(input.env, input.home)} uninstall --park sets them aside instead of deleting.)`);
  if (census.kind === "size") {
    u.hint(`The count could not be taken: ${census.why}.`);
  }
  u.blank();
  const said = await typed(io, DELETE_PHRASE, PHRASE_PROMPT);
  if (said === "cancelled") {
    io.out("Cancelled. Nothing was deleted.");
    return "ok";
  }
  if (said !== "typed") {
    io.err(`That was not ${DELETE_PHRASE}. Nothing was deleted.`);
    return "refused";
  }
  return null;
}
async function offerDelete(input, u, removed, deferred) {
  const { io, home, env } = input;
  const withheld = (why) => {
    u.blank();
    io.out("Deleting your memory is not offered right now:");
    for (const line of why)
      io.out(`  ${line.replace(/^refused: /, "")}`);
    u.blank();
    keptHints(input, u);
    return "ok";
  };
  const left = deferred !== null && removed.mcp === "skipped";
  if (!left && !removed.mcpConfirmed) {
    return withheld([
      "the memory server is still registered (above), and a server pointed at a store that is " + "gone fails at every session start. Remove it, then run uninstall again."
    ]);
  }
  if (left && removed.mcpLeft !== "absent" && input.spawner(["--version"]).missing) {
    return withheld([
      "`claude` is not on this PATH, so the memory server registered in Claude Code (the npm " + "install's) could not be removed first, and a server pointed at a store that is gone " + "fails at every session start. Run uninstall again where `claude` is on PATH."
    ]);
  }
  const planInput = { configPath: input.configPath, config: input.config, home, verb: "delete", env };
  let plan = planUninstall(planInput);
  if (plan.refusal !== null)
    return withheld([plan.refusal]);
  if (plan.targets.length === 0) {
    keptHints(input, u);
    return "ok";
  }
  const open = openRefusal(input, plan.storeDir, true);
  if (open !== null)
    return withheld(open);
  plan = counted(remeasured(plan));
  u.blank();
  for (const line of planLines2(plan, "delete", home, null, "If you say yes, this deletes, for good:"))
    io.out(line);
  for (const line of notTouchedLines(notTouched(plan, input.config, home, env), home))
    io.out(line);
  u.blank();
  const yes = await confirm(io, DELETE_QUESTION, { default: false, hint: "(Enter keeps them)" });
  if (!yes) {
    io.out("Kept. Nothing was deleted.");
    u.blank();
    io.out(`To remove the program too: ${removeProgram(env)}`);
    return "ok";
  }
  u.blank();
  const stopped = await phraseGate(input, u, plan);
  if (stopped !== null)
    return stopped;
  const again = planUninstall(planInput);
  const openAgain = openRefusal(input, again.storeDir, true);
  const moved = again.refusal !== null || again.targets.length !== plan.targets.length || again.targets.some((t, i) => t !== plan.targets[i]);
  if (openAgain !== null || moved) {
    for (const line of openAgain ?? [again.refusal ?? "refused: what this would delete changed while you were reading it."]) {
      io.err(line);
    }
    io.err("Nothing was deleted. Run uninstall again to see the plan as it stands now.");
    return "refused";
  }
  if (deferred !== null) {
    u.blank();
    const rest = await unwire({ ...deferred, onlyDead: false, heading: false });
    if (rest.outcome !== "ok" || !rest.mcpConfirmed) {
      io.err("");
      io.err(rest.outcome !== "ok" ? "The wiring could not be removed, so NOTHING WAS DELETED. Fix the above and run this again." : "refused: the MCP registration is still there and this could not remove it, so NOTHING " + "WAS DELETED. A server pointed at a store that is gone fails at every session start " + "with nothing on screen. Run the line above, then run this again.");
      if (rest.outcome === "ok" && rest.hooks === "removed") {
        io.err(`The npm install's hooks are out too; its \`${BIN.cli} connect\` puts them back.`);
      }
      return rest.outcome !== "ok" ? rest.outcome : "refused";
    }
    tidyHost(input, u, rest.hooks === "removed" || removed.hooks === "removed", rest.backup !== null || removed.backup !== null);
  }
  u.blank();
  return deletePlan(input, u, { ...again, census: plan.census });
}
function remeasured(plan) {
  const entries = plan.entries.map((e) => ({ ...e, bytes: dirSize(e.path) }));
  return {
    ...plan,
    entries,
    bytes: entries.reduce((n, e) => n + e.bytes, 0),
    logBytes: plan.storeActed && plan.storeDir !== null ? walBytes(plan.storeDir) : 0
  };
}
function previewSuffix(input, plan) {
  if (!input.park || plan.targets.length === 0)
    return null;
  try {
    return pairedSuffix([...plan.targets], dateOf(input.now));
  } catch {
    return null;
  }
}
function mcpPreflight(input, home) {
  const mcp = readMcp(home, input.env, input.config.dataDir ?? "", input.custom, input.exe);
  if (!mcp.present && !mcp.unreadable)
    return null;
  if (input.io.tty?.stdout === true) {
    input.io.out(CHECKING_CLAUDE_CODE);
    input.io.out("");
  }
  const probe = input.spawner(["mcp", "list"]);
  if (!probe.missing && probe.code === 0)
    return null;
  const why = probe.missing ? "`claude` is not on this PATH" : probe.code === null ? "`claude` did not answer" : `\`claude mcp list\` exited ${String(probe.code)}`;
  return `refused: ${mcp.file} ${mcp.unreadable ? "could not be read, so a registration may still be there" : `still registers "${MCP_SERVER_NAME}"`}, and ${why}, ` + "so it cannot be deregistered \u2014 this will not move or delete a store while something may " + "still be registered to open it. Fix that, or run " + `\`claude mcp remove ${MCP_SERVER_NAME} -s user\` yourself first, then run this again.`;
}
function parkPlan(input, u, plan) {
  const { io, home } = input;
  const date = dateOf(input.now);
  const all = [...plan.targets];
  if (all.length === 0) {
    u.heading("Nothing to park");
    u.hint("None of this install's own files is still here.");
    return "ok";
  }
  let suffix;
  try {
    suffix = pairedSuffix(all, date);
  } catch (err) {
    io.err(`refused: ${String(err.message ?? err)}`);
    io.err("Nothing has changed.");
    return "refused";
  }
  const done = [];
  for (const from of all) {
    const to = `${from}${suffix}`;
    try {
      renameSync4(from, to);
      done.push({ from, to });
    } catch (err) {
      io.err(`failed to park ${from}: ${String(err.message ?? err)}`);
      io.err(done.length === 0 ? "Nothing was moved. The wiring has been removed; `counterparts connect` puts it back." : "What is listed below HAS moved; nothing else has, and nothing was deleted.");
      for (const d of done)
        io.err(`  ${d.from} -> ${d.to}`);
      return "failed";
    }
  }
  u.heading("Set aside");
  for (const d of done)
    u.ok(`${tilde(d.from, home)}  \u2192  ${tilde(d.to, home)}`);
  if (!plan.storeActed) {
    u.hint("No memory was moved: there was no store at the path the configuration named.");
  }
  if (plan.foreign.length > 0) {
    u.hint(`${tilde(plan.configDir, home)} itself was left where it is, with everything in it that is not ours.`);
  }
  u.blank();
  io.out(`To bring it back later: ${consoleName(input.env, home)} install \u2014 it finds this folder and asks.`);
  removeProgramAfterGone(input);
  return "ok";
}
function deletePlan(input, u, plan) {
  const { io, home } = input;
  const gone = [];
  for (const path of plan.targets) {
    try {
      rmSync2(path, { recursive: true, force: true });
      gone.push(path);
    } catch (err) {
      io.err(`failed to delete ${path}: ${String(err.message ?? err)}`);
      io.err("What is listed below is gone; nothing else was touched.");
      for (const g of gone)
        io.err(`  ${g}`);
      return "failed";
    }
  }
  u.heading("Deleted");
  for (const path of gone)
    u.ok(tilde(path, home));
  if (plan.storeActed) {
    u.hint(plan.census !== null && plan.census.kind === "memories" ? `${memories(plan.census.memories)}${starterPart(plan.census.told, plan.census.memories, " (")} ${plan.census.memories === 1 ? "is" : "are"} gone with it.` : "Your memory went with it.");
  } else {
    u.hint("No memory was deleted: there was no store at the path the configuration named.");
  }
  if (plan.foreign.length > 0) {
    u.hint(`${tilde(plan.configDir, home)} itself is still there, with everything in it that is not ours.`);
  }
  u.hint("Nothing in this package can bring the rest back.");
  u.blank();
  removeProgramAfterGone(input);
  return "ok";
}
var UNINSTALL_JSON_VERSION = 1;
async function uninstallJson(input) {
  const { io, home, env } = input;
  const withConfig = ["--config", resolve4(input.configPath)];
  const emit = (body) => {
    io.out(JSON.stringify({
      command: "uninstall",
      version: UNINSTALL_JSON_VERSION,
      configPath: resolve4(input.configPath),
      ...body
    }));
  };
  if (input.park) {
    emit({ mode: "park", outcome: "refused", why: "--json does not park. Run `uninstall --park` at a terminal." });
    return "refused";
  }
  if (input.deleteMemories) {
    emit({
      mode: "delete",
      outcome: "refused",
      why: "--json does not delete: the phrase has to be typed by the person, at a terminal. Close " + "Claude Code, then run `uninstall` there (terminalArgs in the plan) and answer its question.",
      unwired: false
    });
    return "refused";
  }
  if (input.keepMemories === true) {
    const lines = [];
    const errors = [];
    const quiet = { out: (line) => lines.push(line), err: (line) => errors.push(line) };
    const record = { unwired: false };
    const outcome = await uninstall({ ...input, io: quiet, yes: true, record });
    emit({ mode: "keep", outcome, unwired: record.unwired, lines, errors });
    return outcome;
  }
  const forbidden = forbiddenBaseRefusal(resolve4(dirname4(input.configPath)));
  if (forbidden !== null) {
    emit({ mode: "plan", outcome: "refused", deletable: false, why: forbidden });
    return "refused";
  }
  let plan = planUninstall({ configPath: input.configPath, config: input.config, home, verb: "delete", env });
  const sighting = look(input.lister);
  const holders = plan.storeDir !== null && existsSync4(plan.storeDir) ? readHolders({ storeDir: plan.storeDir, configPath: input.configPath, now: input.now }) : [];
  const open = plan.refusal === null ? openRefusal(input, plan.storeDir, true) : null;
  if (plan.refusal === null)
    plan = counted(plan);
  const why = plan.refusal ?? (open !== null ? open.join(`
`) : plan.targets.length === 0 ? "there is none of ours left here to delete." : null);
  const census = plan.census;
  const kept = notTouched(plan, input.config, home, env);
  emit({
    mode: "plan",
    outcome: "ok",
    deletable: why === null,
    why,
    question: DELETE_QUESTION,
    terminalArgs: ["uninstall", ...withConfig],
    keepArgs: ["uninstall", "--keep-memories", "--json", ...withConfig],
    configDir: plan.configDir,
    storeDir: plan.storeDir,
    memories: census !== null && census.kind === "memories" ? census.memories : null,
    countWhy: census !== null && census.kind === "size" ? census.why : null,
    bytes: plan.bytes,
    deletes: plan.entries.map((e) => ({
      path: e.path,
      kind: e.kind,
      what: e.what,
      bytes: e.bytes,
      directory: e.directory
    })),
    targets: plan.targets,
    wholeDirectory: plan.wholeDirectory,
    foreign: plan.foreign,
    notTouched: kept,
    running: sighting.looked ? sighting.processes.map((p) => ({ pid: p.pid, what: p.what })) : null,
    holders: holders.map((h) => ({ what: h.what, detail: h.detail, refuse: h.refuse })),
    lines: plan.refusal === null ? [
      ...planLines2(plan, "delete", home, null, "If you say yes, this deletes, for good:"),
      ...notTouchedLines(kept, home)
    ] : []
  });
  return "ok";
}

export { PARKED_INFIX, BLANK_INFIX, IMPORTED_INFIX, STORE_IMPORTED_KEY, importMarkerPath, readImportMarker, OPEN_WINDOW_MS, sight, parkRefusal, parkedPath, readLiveness, planStartFresh, sameFilesystemRefusal, pairedSuffix, REAL_OPS, park, planLines, configLines, rollbackLines, guardedMove, planUndo, undoLines, confirmationWord, copyToFreeBackup, tilde, unparsedSettingsWhy, sightSettings, writeSettings, realSpawner, realProcessLister, look, wire, sessionsNote, unwire, previousVersion, readHolders, planRollback, rollbackPlanLines, performRollback, nextStepLines, planRollbackUndo, performRollbackUndo, upgradeAgain, DELETE_PHRASE, DELETE_QUESTION, PHRASE_PROMPT, REMOVE_PACKAGE_BUN, REMOVE_PACKAGE_NPM, packageManagerOf, PACKAGE_MANAGER, removePackage, REMOVE_PACKAGE, REMOVE_PLUGIN, consoleName, removeProgram, PLUGIN_ID_FALLBACK, pluginUninstallCommand, removePluginAtTerminal, PLUGIN_BEFORE_REOPEN, isSettingsBackup, settingsBackups, removeSettingsBackups, settingsLeftEmpty, CHECKING_CLAUDE_CODE, forbiddenBaseRefusal, dirSize, walBytes, LOG_WORTH_SAYING, logClause, humanBytes, grouped, starterPart, memories, censusOf, censusWords, planUninstall, counted, configDirRefusal, storeRefusal, planLines2 as planLines1, notTouched, notTouchedLines, openRefusal, uninstall, remeasured, UNINSTALL_JSON_VERSION, uninstallJson };
