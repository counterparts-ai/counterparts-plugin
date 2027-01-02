// @bun
import {
  SNAPSHOT_FAILED_EVENT,
  SNAPSHOT_ROTATED_EVENT,
  SNAPSHOT_TAKEN_EVENT
} from "./chunk-8fc1e08a.js";
import {
  PAGE_WRITER_MODES
} from "./chunk-752a0cfc.js";
import {
  TUNABLES
} from "./chunk-1dce11a4.js";
import {
  PAGE_HOST_BUDGET_BYTES
} from "./chunk-3400e54b.js";
import {
  dateOf
} from "./chunk-797d98c2.js";
import {
  DATABASE_FILE,
  DEFAULT_STORE_SUBDIR,
  LAYOUT,
  PRE_MIGRATION_NAME_RE,
  PRE_ROWS_MARKERS,
  assertSafeDataDir,
  defaultSnapshotsDir,
  forbiddenRoots,
  isWithin,
  isZone,
  mkdirPrivate,
  openDb,
  paths,
  realpathDeep,
  vacuumInto
} from "./chunk-04a2ee62.js";

// src/adapters/cli/snapshot.ts
import {
  copyFileSync,
  existsSync,
  lstatSync,
  readdirSync,
  realpathSync,
  statSync
} from "fs";
import { basename, dirname, join, resolve } from "path";
function realOf(path, what) {
  const full = resolve(path);
  const tail = [];
  let at = full;
  for (;; ) {
    let entry;
    try {
      entry = lstatSync(at);
    } catch {
      const up = dirname(at);
      if (up === at)
        return full;
      tail.unshift(basename(at));
      at = up;
      continue;
    }
    if (entry.isSymbolicLink() && !existsSync(at)) {
      throw new Error(`refusing a ${what} that is a dangling symlink: ${at} points at something that does not exist`);
    }
    try {
      return join(realpathSync(at), ...tail);
    } catch {
      return full;
    }
  }
}
function assertSafeTarget(dataDir, target) {
  assertSafeDataDir(target);
  const resolvedTarget = realOf(target, "destination");
  const resolvedSource = realOf(dataDir, "store");
  assertSafeDataDir(resolvedTarget);
  for (const root of forbiddenRoots()) {
    if (isWithin(realOf(root, "store"), resolvedTarget)) {
      throw new Error(`refusing a destination inside ${root}: ${resolvedTarget}`);
    }
  }
  if (isWithin(resolvedSource, resolvedTarget)) {
    throw new Error(`refusing to write a copy inside the store it is copying: ${resolvedTarget}`);
  }
  if (isWithin(resolvedTarget, resolvedSource)) {
    throw new Error(`refusing a destination that contains the store: ${resolvedTarget}`);
  }
  return resolve(target);
}
function copyTree(from, to) {
  if (!existsSync(from))
    return 0;
  const stat = statSync(from);
  if (!stat.isDirectory()) {
    mkdirPrivate(join(to, ".."));
    copyFileSync(from, to);
    return 1;
  }
  mkdirPrivate(to);
  let files = 0;
  for (const name of readdirSync(from)) {
    files += copyTree(join(from, name), join(to, name));
  }
  return files;
}
function snapshot(store, target) {
  const copied = [];
  const excluded = [];
  const errors = [];
  let resolvedTarget;
  try {
    resolvedTarget = assertSafeTarget(store.dir, target);
    store.assertLayout();
    mkdirPrivate(resolvedTarget);
  } catch (err) {
    return {
      ok: false,
      target,
      copied: [],
      excluded: [],
      errors: [String(err.message ?? err)]
    };
  }
  const backupSet = new Set(store.backupSet());
  for (const entry of LAYOUT) {
    if (!backupSet.has(entry.name)) {
      excluded.push({ name: entry.name, why: entry.why });
      continue;
    }
    const from = join(store.dir, entry.name);
    const to = join(resolvedTarget, entry.name);
    if (entry.name === DATABASE_FILE) {
      const result = vacuumInto(paths.operational(store.dir), to);
      copied.push({
        name: entry.name,
        method: "vacuum-into",
        ok: result.ok,
        files: result.ok ? 1 : 0,
        why: result.ok ? "Copied through SQLite's own consistent-snapshot path, never as a file copy (scar \xA72.11)." : result.error
      });
      if (!result.ok)
        errors.push(`${entry.name}: ${result.error}`);
      continue;
    }
    try {
      const files = copyTree(from, to);
      copied.push({
        name: entry.name,
        method: "file-tree",
        ok: true,
        files,
        why: entry.why
      });
    } catch (err) {
      const message = String(err.message ?? err);
      copied.push({ name: entry.name, method: "file-tree", ok: false, files: 0, why: message });
      errors.push(`${entry.name}: ${message}`);
    }
  }
  return { ok: errors.length === 0, target: resolvedTarget, copied, excluded, errors };
}
function snapshotName(at) {
  return new Date(at).toISOString().replace(/[:.]/g, "-");
}

// src/adapters/snapshots.ts
import { cpSync, readdirSync as readdirSync2, renameSync, rmSync, rmdirSync, statSync as statSync2, unlinkSync, writeFileSync } from "fs";
import { homedir } from "os";
import { basename as basename2, join as join2, parse, resolve as resolve2 } from "path";
var DATABASE_NAME = basename2(paths.operational("."));
var DEFAULT_KEEP = 14;
var PARTIAL_PREFIX = ".partial-";
var PARTIAL_NAME_RE = /^\.partial-\d{4}-\d{2}-\d{2}T\d{2}-\d{2}-\d{2}-\d{3}Z-\d+$/;
var PARTIAL_STALE_MS = 30 * 60000;
var MAX_ATTEMPTS_PER_DAY = 3;
var SNAPSHOT_NAME_RE = /^\d{4}-\d{2}-\d{2}T\d{2}-\d{2}-\d{2}-\d{3}Z$/;
var PRE_MIGRATION_KEEP_DAYS = 14;
var EMPTY_ROTATION = {
  deleted: [],
  kept: 0,
  oldest: null,
  cleaned: 0,
  future: 0,
  unrecognised: [],
  preRows: [],
  preMigration: [],
  errors: []
};
function resolveSnapshotsDir(dataDir, configured) {
  if (configured !== undefined && configured.trim().length > 0) {
    return { dir: resolve2(configured), reason: "configured" };
  }
  const dir = defaultSnapshotsDir(dataDir);
  return dir === null ? { dir: null, reason: "no-default-dir" } : { dir, reason: "beside-the-store" };
}
function assertRotatableDir(storeDir, dir, refuse = assertSafeDataDir) {
  refuse(dir);
  const real = refuse(realpathDeep(dir));
  const store = realpathDeep(storeDir);
  if (real === parse(real).root) {
    throw new Error(`refusing a filesystem root as a snapshots directory: ${real}`);
  }
  if (real === realpathDeep(homedir())) {
    throw new Error(`refusing the home directory as a snapshots directory: ${real}`);
  }
  if (isWithin(store, real)) {
    throw new Error(`refusing to keep snapshots inside the store they copy: ${real}`);
  }
  if (isWithin(real, store)) {
    throw new Error(`refusing a snapshots directory that contains the store: ${real}`);
  }
  return real;
}
function runSnapshot(input) {
  const started = Date.now();
  const errors = [];
  const now = input.now ?? started;
  const asked = input.date;
  const date = asked !== undefined && /^\d{4}-\d{2}-\d{2}$/.test(asked) ? asked : dateOf(now);
  if (asked !== undefined && asked !== date) {
    errors.push(`"${asked}" is not a calendar date; this run is filed under ${date}`);
  }
  const counterpart = input.counterpart;
  const store = counterpart.store;
  if (counterpart.observer) {
    return done("observer", null, null, 0, null, null, errors, started);
  }
  const resolved = resolveSnapshotsDir(input.dataDir, input.config?.dir);
  if (resolved.dir === null) {
    return done("no-default-dir", null, null, 0, null, null, errors, started);
  }
  let dir;
  try {
    dir = assertRotatableDir(store.dir, resolved.dir);
  } catch (err) {
    const why = messageOf(err);
    errors.push(why);
    note(counterpart, SNAPSHOT_FAILED_EVENT, { date, step: "resolve", reason: why }, `${SNAPSHOT_FAILED_EVENT}:resolve:${date}`);
    return done("refused", resolved.dir, null, 0, null, null, errors, started);
  }
  const cleaned = cleanPartials(dir, now, errors);
  if (input.config?.daily === false) {
    const rotation2 = retireCopies(dir, cleaned, errors, now);
    if (rotation2.deleted.length > 0) {
      note(counterpart, SNAPSHOT_ROTATED_EVENT, { date, keep: 0, deleted: rotation2.deleted.length, names: [...rotation2.deleted], kept: rotation2.kept, oldest: rotation2.oldest }, undefined);
    }
    return done("off", dir, null, 0, rotation2, null, errors, started);
  }
  if (todaysSnapshot(dir, date) !== null) {
    return done("already-today", dir, null, 0, withCleaned(cleaned), null, errors, started);
  }
  const attempts = failedAttemptsToday(store, date);
  if (attempts.saturated) {
    note(counterpart, SNAPSHOT_FAILED_EVENT, { date, step: "attempts", reason: "attempt-window-unreadable" }, `${SNAPSHOT_FAILED_EVENT}:attempts:${date}`);
    errors.push("the failure window was too full to read; treating the day's attempts as spent");
    return done("attempts-exhausted", dir, null, 0, withCleaned(cleaned), null, errors, started);
  }
  if (attempts.count >= MAX_ATTEMPTS_PER_DAY) {
    return done("attempts-exhausted", dir, null, 0, withCleaned(cleaned), null, errors, started);
  }
  if (input.signal?.aborted === true) {
    note(counterpart, SNAPSHOT_FAILED_EVENT, { date, step: "aborted", reason: "aborted" }, undefined);
    errors.push("aborted before the copy started");
    return done("aborted", dir, null, 0, withCleaned(cleaned), null, errors, started);
  }
  const claim = claimDay(dir, date, now);
  if (claim === "held" || claim !== null && todaysSnapshot(dir, date) !== null) {
    if (claim !== "held")
      releaseClaim(claim, errors);
    return done("already-today", dir, null, 0, withCleaned(cleaned), null, errors, started);
  }
  const name = `${date}T${snapshotName(now).slice(11)}`;
  let copy;
  try {
    copy = copyInto(store, dir, name, errors);
  } finally {
    releaseClaim(claim, errors);
  }
  if (!copy.ok) {
    note(counterpart, SNAPSHOT_FAILED_EVENT, { date, step: copy.step, reason: copy.why }, undefined);
    return done("failed", dir, null, 0, withCleaned(cleaned), null, errors, started);
  }
  const rotation = rotate(dir, input.config?.keep, name, cleaned, errors, now);
  const mirror = mirrorTo(store, dir, name, input.config?.mirror, input.config?.keep, now, errors);
  note(counterpart, SNAPSHOT_TAKEN_EVENT, {
    date,
    name,
    files: copy.files,
    ms: Date.now() - started,
    kept: rotation.kept,
    oldest: rotation.oldest,
    deleted: rotation.deleted.length,
    mirror: mirror === null ? "off" : mirror.ok ? "ok" : "failed",
    mirrorWhy: mirror === null || mirror.ok ? null : mirror.why,
    unrecognised: rotation.unrecognised.length,
    unrecognisedNames: rotation.unrecognised.length === 0 ? null : fewOf(rotation.unrecognised)
  }, undefined);
  if (mirror !== null && !mirror.ok) {
    note(counterpart, SNAPSHOT_FAILED_EVENT, { date, step: mirror.step ?? "mirror", reason: mirror.why }, `${SNAPSHOT_FAILED_EVENT}:mirror:${date}`);
  }
  if (rotation.deleted.length > 0) {
    note(counterpart, SNAPSHOT_ROTATED_EVENT, {
      date,
      keep: keepOf(input.config?.keep),
      deleted: rotation.deleted.length,
      names: [...rotation.deleted],
      future: rotation.future,
      unrecognised: rotation.unrecognised.length,
      unrecognisedNames: rotation.unrecognised.length === 0 ? null : fewOf(rotation.unrecognised),
      kept: rotation.kept,
      oldest: rotation.oldest
    }, undefined);
  }
  return done("taken", dir, name, copy.files, rotation, mirror, errors, started);
}
function done(reason, dir, name, files, rotation, mirror, errors, started) {
  return { reason, dir, name, files, ms: Date.now() - started, rotation, mirror, errors: [...errors] };
}
function withCleaned(cleaned) {
  return { ...EMPTY_ROTATION, cleaned };
}
function copyInto(store, dir, name, errors) {
  const partial = join2(dir, `${PARTIAL_PREFIX}${name}-${String(process.pid)}`);
  const report = snapshot(store, partial);
  if (!report.ok) {
    const why = report.errors.join("; ") || "the copy reported no detail";
    errors.push(why);
    try {
      rmSync(partial, { recursive: true, force: true });
    } catch (err) {
      errors.push(`could not remove the failed partial copy: ${messageOf(err)}`);
    }
    return { ok: false, step: "copy", why };
  }
  const files = report.copied.reduce((n, entry) => n + entry.files, 0);
  const bad = verifyCopy(partial, files);
  if (bad !== null) {
    errors.push(bad);
    try {
      rmSync(partial, { recursive: true, force: true });
    } catch {}
    return { ok: false, step: "verify", why: bad };
  }
  try {
    renameSync(partial, join2(dir, name));
  } catch (err) {
    const why = messageOf(err);
    errors.push(why);
    try {
      rmSync(partial, { recursive: true, force: true });
    } catch {}
    return { ok: false, step: "rename", why };
  }
  return { ok: true, files };
}
function verifyCopy(partial, files) {
  if (files === 0)
    return "the copy landed no files at all";
  const db = join2(partial, DATABASE_NAME);
  let size;
  try {
    size = statSync2(db).size;
  } catch {
    return `the copy holds no ${DATABASE_NAME}`;
  }
  if (size === 0)
    return `the copy's ${DATABASE_NAME} is empty`;
  let handle;
  try {
    handle = openDb(db);
    const row = handle.get("PRAGMA quick_check");
    const verdict = row === undefined ? null : Object.values(row)[0];
    return verdict === "ok" ? null : `the copy's database did not verify: ${verdict ?? "no answer"}`;
  } catch (err) {
    return `the copy's database would not open: ${messageOf(err)}`;
  } finally {
    try {
      handle?.close();
    } catch {}
  }
}
function mirrorTo(store, dir, name, configured, keep, now, errors) {
  if (configured === undefined || configured.trim().length === 0)
    return null;
  let verifyFailed = false;
  try {
    const target = assertRotatableDir(store.dir, configured);
    if (target === dir) {
      throw new Error(`the mirror is the snapshots directory itself: ${target}`);
    }
    if (isWithin(dir, target)) {
      throw new Error(`the mirror is inside the snapshots directory, so it is not a second place: ${target}`);
    }
    if (isWithin(target, dir)) {
      throw new Error(`the mirror contains the snapshots directory, so it is not a second place: ${target}`);
    }
    assertSafeTarget(store.dir, join2(target, name));
    const partial = join2(target, `${PARTIAL_PREFIX}${name}-${String(process.pid)}`);
    cleanPartials(target, now, errors);
    try {
      cpSync(join2(dir, name), partial, { recursive: true });
      const bad = verifyCopy(partial, countFiles(partial));
      if (bad !== null) {
        verifyFailed = true;
        throw new Error(`the mirrored copy did not verify: ${bad}`);
      }
      renameSync(partial, join2(target, name));
    } catch (err) {
      try {
        rmSync(partial, { recursive: true, force: true });
      } catch {}
      throw err;
    }
    const rotation = rotate(target, keep, name, 0, errors, now);
    return { ok: true, why: "mirrored", step: null, rotation };
  } catch (err) {
    const why = messageOf(err);
    errors.push(`mirror: ${why}`);
    return { ok: false, why, step: verifyFailed ? "mirror-verify" : "mirror", rotation: null };
  }
}
function keepOf(keep) {
  return keep !== undefined && Number.isInteger(keep) && keep > 0 ? keep : DEFAULT_KEEP;
}
function rotate(dir, keep, justTaken, cleaned, errors, now = Date.now()) {
  const limit = keepOf(keep);
  const read = readSnapshotsDir(dir);
  const names = read.names;
  const deleted = [];
  const rotationErrors = [];
  const doomed = names.slice(0, Math.max(0, names.length - limit));
  for (const name of doomed) {
    if (name === justTaken)
      continue;
    try {
      rmSync(join2(dir, name), { recursive: true, force: true });
      deleted.push(name);
    } catch (err) {
      const why = `could not remove ${name}: ${messageOf(err)}`;
      rotationErrors.push(why);
      errors.push(why);
    }
  }
  const remaining = names.filter((n) => !deleted.includes(n));
  const preMigration = [];
  for (const name of expiredPreMigration(read.preMigration, remaining, limit, now)) {
    try {
      rmSync(join2(dir, name), { recursive: true, force: true });
      deleted.push(name);
    } catch (err) {
      const why = `could not remove ${name}: ${messageOf(err)}`;
      rotationErrors.push(why);
      errors.push(why);
    }
  }
  for (const name of read.preMigration)
    if (!deleted.includes(name))
      preMigration.push(name);
  return {
    deleted,
    kept: remaining.length,
    oldest: remaining[0] ?? null,
    cleaned,
    future: futureNamesIn(remaining, now).length,
    unrecognised: read.unrecognised,
    preRows: read.preRows,
    preMigration,
    errors: rotationErrors
  };
}
function retireCopies(dir, cleaned, errors, now) {
  const read = readSnapshotsDir(dir);
  const deleted = [];
  const rotationErrors = [];
  for (const name of expiredPreMigration([...read.names, ...read.preMigration], [], 0, now)) {
    try {
      rmSync(join2(dir, name), { recursive: true, force: true });
      deleted.push(name);
    } catch (err) {
      const why = `could not remove ${name}: ${messageOf(err)}`;
      rotationErrors.push(why);
      errors.push(why);
    }
  }
  const remaining = read.names.filter((n) => !deleted.includes(n));
  return {
    deleted,
    kept: remaining.length,
    oldest: remaining[0] ?? null,
    cleaned,
    future: futureNamesIn(remaining, now).length,
    unrecognised: read.unrecognised,
    preRows: read.preRows,
    preMigration: read.preMigration.filter((n) => !deleted.includes(n)),
    errors: rotationErrors
  };
}
function deleteAllCopies(storeDir, dir) {
  const real = assertRotatableDir(storeDir, dir);
  const read = readSnapshotsDir(real);
  const deleted = [];
  const errors = [];
  let entries = 0;
  for (const name of [...read.names, ...read.preMigration]) {
    const removed = removeCopy(join2(real, name), errors);
    entries += removed.entries;
    if (removed.ok)
      deleted.push(name);
  }
  return { deleted, entries, left: [...read.preRows, ...read.unrecognised], errors };
}
function removeCopy(path, errors) {
  let entries = 0;
  let ok = true;
  let listing;
  try {
    listing = readdirSync2(path, { withFileTypes: true });
  } catch (err) {
    errors.push(`could not read ${basename2(path)}: ${messageOf(err)}`);
    return { ok: false, entries };
  }
  for (const entry of listing) {
    const child = join2(path, entry.name);
    if (entry.isDirectory()) {
      const inner = removeCopy(child, errors);
      entries += inner.entries;
      if (!inner.ok)
        ok = false;
      continue;
    }
    try {
      unlinkSync(child);
      entries += 1;
    } catch (err) {
      ok = false;
      errors.push(`could not remove ${entry.name}: ${messageOf(err)}`);
    }
  }
  if (!ok)
    return { ok, entries };
  try {
    rmdirSync(path);
    entries += 1;
  } catch (err) {
    errors.push(`could not remove ${basename2(path)}: ${messageOf(err)}`);
    return { ok: false, entries };
  }
  return { ok: true, entries };
}
function expiredPreMigration(preMigration, daily, keep, now) {
  const cutoff = dateOf(now - PRE_MIGRATION_KEEP_DAYS * 86400000);
  return preMigration.filter((name) => {
    if (name.slice(0, 10) >= cutoff)
      return false;
    const instant = name.slice(0, 24);
    return daily.filter((d) => d > instant).length >= keep;
  });
}
function snapshotNamesIn(dir) {
  return readSnapshotsDir(dir).names;
}
function readSnapshotsDir(dir) {
  let entries;
  try {
    entries = readdirSync2(dir, { withFileTypes: true });
  } catch {
    return { names: [], readable: false, unrecognised: [], preRows: [], preMigration: [] };
  }
  const names = [];
  const unrecognised = [];
  const preRows = [];
  const preMigration = [];
  for (const entry of entries) {
    if (!entry.isDirectory())
      continue;
    if (PRE_MIGRATION_NAME_RE.test(entry.name)) {
      if (copyKind(join2(dir, entry.name)) === "ours")
        preMigration.push(entry.name);
      else
        unrecognised.push(entry.name);
      continue;
    }
    if (!SNAPSHOT_NAME_RE.test(entry.name))
      continue;
    const kind = copyKind(join2(dir, entry.name));
    if (kind === "pre-rows") {
      preRows.push(entry.name);
      continue;
    }
    if (kind === "not-a-copy") {
      unrecognised.push(entry.name);
      continue;
    }
    names.push(entry.name);
  }
  return {
    names: names.sort(),
    readable: true,
    unrecognised: unrecognised.sort(),
    preRows: preRows.sort(),
    preMigration: preMigration.sort()
  };
}
function countFiles(dir) {
  let n = 0;
  try {
    for (const entry of readdirSync2(dir, { withFileTypes: true })) {
      n += entry.isDirectory() ? countFiles(join2(dir, entry.name)) : 1;
    }
  } catch {}
  return n;
}
function fewOf(names, limit = 3) {
  if (names.length <= limit)
    return names.join(", ");
  return `${names.slice(0, limit).join(", ")} and ${String(names.length - limit)} more`;
}
function copyKind(path) {
  let entries;
  try {
    entries = readdirSync2(path);
  } catch {
    return "not-a-copy";
  }
  if (entries.some((e) => PRE_ROWS_MARKERS.includes(e)))
    return "pre-rows";
  for (const entry of entries) {
    if (LAYOUT.some((e) => e.match === "prefix" ? entry.startsWith(e.name) : entry === e.name)) {
      return "ours";
    }
  }
  return "not-a-copy";
}
function futureNamesIn(names, now) {
  const cutoff = dateOf(now + 86400000);
  return names.filter((n) => n.slice(0, 10) > cutoff);
}
function todaysSnapshot(dir, date) {
  for (const name of snapshotNamesIn(dir)) {
    if (name.startsWith(`${date}T`))
      return name;
  }
  return null;
}
var CLAIM_PREFIX = ".taking-";
var CLAIM_NAME_RE = /^\.taking-\d{4}-\d{2}-\d{2}$/;
function claimDay(dir, date, now) {
  const path = join2(dir, `${CLAIM_PREFIX}${date}`);
  try {
    mkdirPrivate(dir);
  } catch {
    return null;
  }
  for (let attempt = 0;attempt < 2; attempt++) {
    try {
      writeFileSync(path, `${String(process.pid)}
`, { flag: "wx" });
      return path;
    } catch (err) {
      if (codeOf(err) !== "EEXIST")
        return null;
    }
    try {
      if (Math.abs(now - statSync2(path).mtimeMs) < PARTIAL_STALE_MS)
        return "held";
      unlinkSync(path);
    } catch (err) {
      if (codeOf(err) !== "ENOENT")
        return "held";
    }
  }
  return "held";
}
function releaseClaim(claim, errors) {
  if (claim === null || claim === "held")
    return;
  try {
    unlinkSync(claim);
  } catch (err) {
    if (codeOf(err) !== "ENOENT")
      errors.push(`could not let go of today's claim: ${messageOf(err)}`);
  }
}
function codeOf(err) {
  return err !== null && typeof err === "object" && typeof err.code === "string" ? err.code : null;
}
function cleanPartials(dir, now, errors) {
  let entries;
  try {
    entries = readdirSync2(dir, { withFileTypes: true });
  } catch {
    return 0;
  }
  let cleaned = 0;
  for (const entry of entries) {
    if (entry.isFile() && CLAIM_NAME_RE.test(entry.name)) {
      const path2 = join2(dir, entry.name);
      try {
        if (Math.abs(now - statSync2(path2).mtimeMs) >= PARTIAL_STALE_MS)
          unlinkSync(path2);
      } catch {}
      continue;
    }
    if (!entry.isDirectory())
      continue;
    if (!PARTIAL_NAME_RE.test(entry.name))
      continue;
    const path = join2(dir, entry.name);
    try {
      if (Math.abs(now - statSync2(path).mtimeMs) < PARTIAL_STALE_MS)
        continue;
      if (copyKind(path) === "pre-rows")
        continue;
      rmSync(path, { recursive: true, force: true });
      cleaned += 1;
    } catch (err) {
      errors.push(`could not remove an abandoned copy ${entry.name}: ${messageOf(err)}`);
    }
  }
  return cleaned;
}
var FAILED_READ_LIMIT = 1000;
function failedAttemptsToday(store, date) {
  try {
    const livedDay = store.livedDay();
    const rows = store.eventLog({
      name: SNAPSHOT_FAILED_EVENT,
      sinceDay: Math.max(0, livedDay - 2),
      limit: FAILED_READ_LIMIT
    });
    if (rows.length >= FAILED_READ_LIMIT)
      return { count: MAX_ATTEMPTS_PER_DAY, saturated: true };
    let n = 0;
    for (const row of rows) {
      if (row.payload === null)
        continue;
      try {
        const p = JSON.parse(row.payload);
        if (p === null || typeof p !== "object")
          continue;
        const rec = p;
        if (rec["date"] === date && (rec["step"] === "copy" || rec["step"] === "rename" || rec["step"] === "verify")) {
          n += 1;
        }
      } catch {}
    }
    return { count: n, saturated: false };
  } catch {
    return { count: 0, saturated: false };
  }
}
function note(counterpart, name, data, dedupKey) {
  try {
    counterpart.noteAdapterEvent(name, data, dedupKey === undefined ? {} : { dedupKey });
  } catch {}
}
function messageOf(err) {
  return err instanceof Error ? err.message : String(err);
}

// src/adapters/config.ts
import { existsSync as existsSync2, lstatSync as lstatSync2, readFileSync, readdirSync as readdirSync3 } from "fs";
import { basename as basename3, dirname as dirname3, isAbsolute, join as join3, resolve as resolve3 } from "path";
var TUNABLES2 = {
  WATCHDOG_MS: 5 * 60000,
  NIGHT_RUN_MS: 20 * 60000,
  NIGHT_QUICK_EXIT_MS: 60000,
  NIGHT_MAX_TURNS: 60,
  NIGHT_TAGS_MODEL: "haiku",
  NIGHT_TAGS_MAX_TURNS: 8,
  NIGHT_TAGS_MS: 5 * 60000,
  NIGHT_CARDS_MAX_TURNS: 8,
  NIGHT_CARDS_MS: 10 * 60000,
  NIGHT_CARD_READ_MAX_TURNS: 20,
  NIGHT_CARD_READ_MS: 15 * 60000,
  NIGHT_WRITER_MAX_TURNS: 12,
  NIGHT_WRITER_MS: 10 * 60000,
  NIGHT_WRITE_UP_BYTES: 192 * 1024,
  NIGHT_WRITE_UP_BATCH_PARTS: 16,
  NIGHT_WRITE_UP_PARTS: 100,
  CATCH_UP_COMMAND_PARTS: 400,
  NIGHT_WRITE_UP_MS: 10 * 60000,
  NIGHT_WRITE_UP_TOTAL_MS: 60 * 60000,
  NIGHT_AWAKE_TICK_MS: 1000,
  NIGHT_ASLEEP_GAP_MS: 30000,
  NIGHT_WRITE_UP_MAX_TURNS: 48,
  CREDIT_BUDGET_MS: 150,
  ESCALATE_AFTER: 3,
  WRITE_UP_ASKS_PER_DAY: 2,
  STOP_OPEN_MAX: 5,
  NOTICING_ON: true,
  NOTICING_ROW_DAYS: 30,
  PLAIN_WHAT_MAX_CHARS: 120,
  SINCE_LINE_EVERY_MS: 60 * 60 * 1000,
  HOST_OUTPUT_CHARS: 1e4,
  HOST_PREVIEW_CHARS: 2000,
  TOOL_RESULT_CHARS: 24000,
  DESKTOP_ASK_CALLS: 3,
  DESKTOP_ASK_AFTER_MS: 20 * 60000,
  CODEX_CONTEXT_LIMIT_TOKENS: 8000,
  CODEX_HOOK_TIMEOUT_S: 30,
  CODEX_SESSION_END_TIMEOUT_S: 3,
  CODEX_RECENT_DAYS: 14
};
var EMBEDDER_KINDS = ["static"];
function loadConfig(raw) {
  if (raw === undefined || raw === null) {
    return { config: {}, ok: true, reason: "absent" };
  }
  if (typeof raw !== "object" || Array.isArray(raw)) {
    return { config: { observer: true }, ok: false, reason: "unreadable" };
  }
  const rec = raw;
  const out = {};
  let unreadable = false;
  const badKeys = [];
  const retired = [];
  const num = (key) => {
    const value = rec[key];
    if (value === undefined)
      return;
    if (typeof value !== "number" || !Number.isFinite(value) || value <= 0) {
      unreadable = true;
      return;
    }
    return value;
  };
  if (typeof rec["dataDir"] === "string") {
    if (rec["dataDir"].trim().length > 0)
      out.dataDir = rec["dataDir"];
  } else if (rec["dataDir"] !== undefined)
    unreadable = true;
  if (rec["credentialsFile"] !== undefined) {
    const named = typeof rec["credentialsFile"] === "string" ? ` (${rec["credentialsFile"]})` : "";
    retired.push(`"credentialsFile" is no longer used \u2014 Counterparts reads no API keys; the file it names${named} can be deleted`);
  }
  if (rec["models"] !== undefined) {
    retired.push(`"models" is no longer used \u2014 there is no model seat to configure; it was ignored`);
  }
  if (rec["crashWriteUp"] !== undefined && rec["crashWriteUp"] !== "next-session") {
    retired.push(`"crashWriteUp" is no longer used \u2014 a session that ended before it was written up is always written up by the next session in its project`);
  }
  if (rec["stopAskShape"] !== undefined) {
    retired.push(`"stopAskShape" is no longer used \u2014 the end-of-session ask has one shape now, shown as hook feedback`);
  }
  const injection = num("injectionBudgetBytes");
  if (injection !== undefined)
    out.injectionBudgetBytes = injection;
  const exec = num("executionCeilingMs");
  if (exec !== undefined)
    out.executionCeilingMs = exec;
  const socket = num("socketLifetimeMs");
  if (socket !== undefined)
    out.socketLifetimeMs = socket;
  const watchdog = num("watchdogMs");
  if (watchdog !== undefined)
    out.watchdogMs = watchdog;
  if (rec["owner"] !== undefined) {
    retired.push(`"owner" is no longer used \u2014 every session is answered the same way now; it was ignored`);
  }
  if (rec["observer"] !== undefined) {
    if (typeof rec["observer"] !== "boolean")
      unreadable = true;
    else
      out.observer = rec["observer"];
  }
  if (rec["timeZone"] !== undefined) {
    if (isZone(rec["timeZone"]))
      out.timeZone = rec["timeZone"];
    else
      out.timeZoneUnknown = String(rec["timeZone"]).slice(0, 64);
  }
  const embedder = rec["embedder"];
  if (embedder !== undefined) {
    const e = typeof embedder === "object" && embedder !== null && !Array.isArray(embedder) ? embedder : {};
    const voyage = e["kind"] === "voyage";
    if (voyage) {
      retired.push(`"embedder.kind" "voyage" is no longer available \u2014 recall by meaning uses the local table, where nothing leaves this machine`);
    }
    const kind = voyage ? "static" : e["kind"];
    const kindOk = kind === undefined || typeof kind === "string" && EMBEDDER_KINDS.includes(kind);
    if (typeof embedder !== "object" || embedder === null || Array.isArray(embedder)) {
      unreadable = true;
      badKeys.push("embedder");
    } else if (typeof e["enabled"] !== "boolean") {
      unreadable = true;
      badKeys.push("embedder.enabled");
    } else if (e["enabled"] === false) {
      out.embedder = { enabled: false, ...kind !== undefined && kindOk ? { kind } : {} };
    } else if (!kindOk) {
      unreadable = true;
      badKeys.push("embedder.kind");
    } else {
      out.embedder = { enabled: e["enabled"], ...kind === undefined ? {} : { kind } };
    }
  }
  const pageWriter = rec["pageWriter"];
  if (pageWriter !== undefined) {
    out.pageWriter = readPageWriter(pageWriter);
    const w = pageWriter;
    if (typeof w === "object" && w !== null && !Array.isArray(w)) {
      if (w["command"] !== undefined) {
        retired.push(`"pageWriter.command" is no longer used \u2014 day's end runs inside the nightly run`);
      }
      if (w["mode"] === "host") {
        retired.push(`"pageWriter.mode" "host" is no longer used \u2014 day's end runs inside the nightly run (mode session)`);
      }
      if (w["timeoutMs"] !== undefined) {
        retired.push(`"pageWriter.timeoutMs" is no longer used \u2014 the nightly run's watchdog is "dreaming.timeoutMs"`);
      }
    }
  }
  const dreaming = rec["dreaming"];
  if (dreaming !== undefined) {
    out.dreaming = readDreaming(dreaming);
  }
  const snapshots = rec["snapshots"];
  if (snapshots !== undefined) {
    out.snapshots = readSnapshots(snapshots);
  }
  const retention = rec["retention"];
  if (retention !== undefined) {
    out.retention = readRetention(retention);
  }
  const debug = rec["debug"];
  if (typeof debug === "object" && debug !== null && !Array.isArray(debug)) {
    out.debug = debug["nightTranscripts"] === true ? { nightTranscripts: true } : {};
  }
  const noticing = rec["noticing"];
  if (noticing !== undefined)
    out.noticing = readNoticing(noticing);
  const updateCheck = rec["updateCheck"];
  if (updateCheck === false || updateCheck === 0 || typeof updateCheck === "string" && ["off", "false", "0", "no", "disable", "disabled"].includes(updateCheck.trim().toLowerCase())) {
    out.updateCheck = false;
  }
  const shares = rec["shares"];
  if (shares === "off" || shares === "on")
    out.shares = shares;
  const sameLinks = rec["sameLinks"];
  if (sameLinks === "off" || sameLinks === "on")
    out.sameLinks = sameLinks;
  if (rec["personCards"] === "off")
    out.personCards = "off";
  const sharesPerWeek = rec["sharesPerWeek"];
  if (typeof sharesPerWeek === "number" && Number.isFinite(sharesPerWeek) && sharesPerWeek >= 0)
    out.sharesPerWeek = Math.floor(sharesPerWeek);
  if (rec["sessionArms"] === true)
    out.sessionArms = true;
  if (rec["lookBack"] === true)
    out.lookBack = true;
  if (readWriterTier(rec["writer"]) === "small")
    out.writer = { tier: "small" };
  const transcripts = rec["transcripts"];
  if (transcripts !== null && typeof transcripts === "object" && !Array.isArray(transcripts)) {
    const t = transcripts;
    const read = {};
    if (typeof t["claudeCode"] === "boolean")
      read.claudeCode = t["claudeCode"];
    if (typeof t["everywhere"] === "boolean")
      read.everywhere = t["everywhere"];
    out.transcripts = read;
  }
  const identity = rec["identity"];
  if (identity !== undefined) {
    const i = identity;
    if (typeof i?.["name"] === "string" && i["name"].trim().length > 0) {
      const aliases = i["aliases"];
      out.identity = {
        name: i["name"],
        ...Array.isArray(aliases) ? { aliases: aliases.filter((a) => typeof a === "string") } : {}
      };
    } else {
      unreadable = true;
    }
  }
  if (unreadable) {
    return {
      config: { observer: true },
      ok: false,
      reason: "unreadable",
      ...badKeys.length === 0 ? {} : { unreadableKeys: badKeys }
    };
  }
  if (retired.length > 0)
    out.retired = tidy(retired, RETIRED_LINE_CHARS);
  return { config: out, ok: true, reason: "loaded" };
}
var NIGHT_DEBUG_DIR = "debug";
var NIGHT_TRANSCRIPT_NAME = /^(writer|dream|reflection|tags)-nrn_[A-Za-z0-9_-]+\.jsonl$/;
function nightDebugDir(dataDir, configPath) {
  if (dataDir === undefined || dataDir.trim().length === 0 || !isAbsolute(dataDir))
    return null;
  if (configPath === undefined || configPath.trim().length === 0 || !isAbsolute(configPath))
    return null;
  const store = resolve3(dataDir);
  if (basename3(store) !== DEFAULT_STORE_SUBDIR || dirname3(store) !== dirname3(resolve3(configPath)))
    return null;
  return join3(dirname3(store), NIGHT_DEBUG_DIR);
}
function onlyNightTranscripts(path) {
  try {
    if (!lstatSync2(path).isDirectory())
      return false;
    for (const day of readdirSync3(path, { withFileTypes: true })) {
      if (!day.isDirectory() || !/^\d{4}-\d{2}-\d{2}$/.test(day.name))
        return false;
      for (const f of readdirSync3(join3(path, day.name), { withFileTypes: true })) {
        if (!f.isFile() || !NIGHT_TRANSCRIPT_NAME.test(f.name))
          return false;
      }
    }
    return true;
  } catch {
    return false;
  }
}
var PAGE_WRITER_FALLBACK_MODE = "session";
function readPageWriter(raw) {
  const raws = [];
  const out = {
    mode: PAGE_WRITER_FALLBACK_MODE
  };
  const done2 = () => raws.length === 0 ? out : { ...out, ignored: tidy(raws) };
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) {
    raws.push(`"pageWriter" was not an object; using mode ${PAGE_WRITER_FALLBACK_MODE}`);
    return done2();
  }
  const w = raw;
  const mode = w["mode"];
  if (typeof mode === "string" && PAGE_WRITER_MODES.includes(mode)) {
    out.mode = mode;
  } else if (mode !== undefined && mode !== "host") {
    raws.push(`"pageWriter.mode" was ${JSON.stringify(mode)}, which is not ${PAGE_WRITER_MODES.join(", ")}; using ${PAGE_WRITER_FALLBACK_MODE}`);
  }
  for (const key of Object.keys(w)) {
    if (key !== "mode" && key !== "command" && key !== "timeoutMs") {
      raws.push(`"pageWriter.${key}" is not a setting this reads; it was ignored`);
    }
  }
  return done2();
}
function readDreaming(raw) {
  const raws = [];
  const out = {};
  const done2 = () => raws.length === 0 ? out : { ...out, ignored: tidy(raws) };
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) {
    raws.push(`"dreaming" was not an object; it was ignored`);
    return done2();
  }
  const d = raw;
  const model = d["model"];
  if (typeof model === "string" && /^[A-Za-z0-9][A-Za-z0-9._:[\]/-]*$/.test(model.trim())) {
    out.model = model.trim();
  } else if (model !== undefined) {
    raws.push(`"dreaming.model" was ${JSON.stringify(model)}, which is not a model name; the default model is used`);
  }
  const timeoutMs = d["timeoutMs"];
  if (typeof timeoutMs === "number" && Number.isFinite(timeoutMs) && timeoutMs > 0) {
    out.timeoutMs = timeoutMs;
  } else if (timeoutMs !== undefined) {
    raws.push(`"dreaming.timeoutMs" was ${JSON.stringify(timeoutMs)}; using the default watchdog`);
  }
  const maxTurns = d["maxTurns"];
  if (typeof maxTurns === "number" && Number.isInteger(maxTurns) && maxTurns > 0) {
    out.maxTurns = maxTurns;
  } else if (maxTurns !== undefined) {
    raws.push(`"dreaming.maxTurns" was ${JSON.stringify(maxTurns)}; using the default`);
  }
  for (const key of Object.keys(d)) {
    if (key !== "model" && key !== "timeoutMs" && key !== "maxTurns")
      raws.push(`"dreaming.${key}" is not a setting this reads; it was ignored`);
  }
  return done2();
}
function readNoticing(raw) {
  const raws = [];
  const out = {};
  const done2 = () => raws.length === 0 ? out : { ...out, ignored: tidy(raws) };
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) {
    raws.push(`"noticing" was not an object; it was ignored`);
    return done2();
  }
  const n = raw;
  const enabled = n["enabled"];
  if (typeof enabled === "boolean")
    out.enabled = enabled;
  else if (enabled !== undefined)
    raws.push(`"noticing.enabled" was ${JSON.stringify(enabled)}; using the default`);
  for (const key of ["bashPatterns", "bashOutgoing"]) {
    const list = n[key];
    if (list === undefined)
      continue;
    if (!Array.isArray(list)) {
      raws.push(`"noticing.${key}" was not a list; it was ignored`);
      continue;
    }
    const kept = [];
    for (const p of list) {
      let ok = typeof p === "string" && p.length > 0;
      if (ok) {
        try {
          new RegExp(p);
        } catch {
          ok = false;
        }
      }
      if (ok)
        kept.push(p);
      else
        raws.push(`a "noticing.${key}" entry was ${JSON.stringify(p)}, which is not a pattern; it was ignored`);
    }
    out[key] = kept;
  }
  for (const key of Object.keys(n)) {
    if (key !== "enabled" && key !== "bashPatterns" && key !== "bashOutgoing")
      raws.push(`"noticing.${key}" is not a setting this reads; it was ignored`);
  }
  return done2();
}
function readRetention(raw) {
  const raws = [];
  const out = {};
  const done2 = () => raws.length === 0 ? out : { ...out, ignored: tidy(raws) };
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) {
    raws.push(`"retention" was not an object; the defaults are used`);
    return done2();
  }
  const r = raw;
  const defaults = retentionDefaults();
  for (const key of ["afterWriteUpDays", "maxDays"]) {
    const value = r[key];
    if (value === undefined)
      continue;
    if (typeof value === "number" && Number.isInteger(value) && value > 0)
      out[key] = value;
    else
      raws.push(`"retention.${key}" was ${JSON.stringify(value)}; using ${String(defaults[key])}`);
  }
  for (const key of Object.keys(r)) {
    if (key !== "afterWriteUpDays" && key !== "maxDays")
      raws.push(`"retention.${key}" is not a setting this reads; it was ignored`);
  }
  return done2();
}
var DAY_MS = 86400000;
function retentionDefaults() {
  return {
    afterWriteUpDays: Math.round(TUNABLES.RETENTION_MS / DAY_MS),
    maxDays: Math.round(TUNABLES.RETENTION_MAX_MS / DAY_MS)
  };
}
function retentionClocks(config) {
  const d = retentionDefaults();
  const afterWriteUpDays = config.retention?.afterWriteUpDays ?? d.afterWriteUpDays;
  const maxDays = config.retention?.maxDays ?? d.maxDays;
  return { afterWriteUpDays, maxDays, retentionMs: afterWriteUpDays * DAY_MS, maxMs: maxDays * DAY_MS };
}
var IGNORED_LINE_CHARS = 120;
var IGNORED_LINES = 8;
var RETIRED_LINE_CHARS = 240;
function tidy(lines, lineChars = IGNORED_LINE_CHARS) {
  const clean = lines.map((line) => {
    const stripped = line.replace(/[\u0000-\u001f\u007f]/g, "");
    return stripped.length > lineChars ? `${stripped.slice(0, lineChars - 1)}\u2026` : stripped;
  });
  if (clean.length <= IGNORED_LINES)
    return clean;
  return [
    ...clean.slice(0, IGNORED_LINES),
    `and ${String(clean.length - IGNORED_LINES)} more`
  ];
}
function readSnapshots(raw) {
  const raws = [];
  const ignored = (line) => {
    raws.push(line);
  };
  const out = {};
  const done2 = () => raws.length === 0 ? out : { ...out, ignored: tidy(raws) };
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) {
    ignored('"snapshots" was not an object; the whole block was ignored');
    return done2();
  }
  const sn = raw;
  const known = new Set(["dir", "keep", "mirror", "daily"]);
  for (const key of Object.keys(sn)) {
    if (!known.has(key))
      ignored(`"snapshots.${key}" is not a setting this reads`);
  }
  for (const key of ["dir", "mirror"]) {
    const value = sn[key];
    if (value === undefined)
      continue;
    if (typeof value !== "string") {
      ignored(`"snapshots.${key}" was not a path; using the default location`);
      continue;
    }
    if (value.trim().length === 0) {
      ignored(`"snapshots.${key}" was blank; using the default location`);
      continue;
    }
    if (!isAbsolute(value)) {
      ignored(`"snapshots.${key}" must be an absolute path; using the default location`);
      continue;
    }
    out[key] = value;
  }
  const keep = sn["keep"];
  if (keep !== undefined) {
    if (typeof keep !== "number" || !Number.isInteger(keep) || keep <= 0) {
      ignored(`"snapshots.keep" was ${JSON.stringify(keep)}; using ${String(DEFAULT_KEEP)}`);
    } else {
      out.keep = keep;
    }
  }
  const daily = sn["daily"];
  if (daily !== undefined) {
    if (typeof daily !== "boolean")
      ignored(`"snapshots.daily" was ${JSON.stringify(daily)}; taking the daily copy`);
    else
      out.daily = daily;
  }
  return done2();
}
function pageWriterMode(config) {
  if (config.observer === true)
    return "off";
  return config.pageWriter?.mode ?? "session";
}
function shareOptions(config) {
  return {
    ...config.shares === undefined ? {} : { shares: config.shares },
    ...config.sharesPerWeek === undefined ? {} : { sharesPerWeek: config.sharesPerWeek }
  };
}
function sameLinksOption(config) {
  return config.sameLinks === undefined ? {} : { sameLinks: config.sameLinks };
}
function personCardsOption(config) {
  return config.personCards === "off" ? { personCards: "off" } : {};
}
function lookBackOption(config) {
  return config.lookBack === true ? { lookBack: true } : {};
}
function readWriterTier(block) {
  if (block === null || typeof block !== "object" || Array.isArray(block))
    return "standard";
  const tier = block["tier"];
  return typeof tier === "string" && tier.trim().toLowerCase() === "small" ? "small" : "standard";
}
function writerTierOption(config) {
  return config.writer?.tier === "small" ? { writerTier: "small" } : {};
}
function capabilities(config) {
  return [
    {
      name: "injectionBudgetBytes",
      reported: config.injectionBudgetBytes !== undefined && config.injectionBudgetDefaulted !== true,
      value: config.injectionBudgetBytes ?? null,
      why: "The host's injection cliff. v1 hardcoded 90% of one host's, as though it were physiology."
    },
    {
      name: "executionCeilingMs",
      reported: config.executionCeilingMs !== undefined,
      value: config.executionCeilingMs ?? null,
      why: "How long a foreground hook may run before the host gives up on it."
    },
    {
      name: "socketLifetimeMs",
      reported: config.socketLifetimeMs !== undefined,
      value: config.socketLifetimeMs ?? null,
      why: "Why long calls stream (scar E3, rescoped to the adapter that owns the host)."
    }
  ];
}
var DEFAULT_EMBEDDER = {
  enabled: true,
  kind: "static"
};
function resolveEmbedder(config) {
  if (config.embedder !== undefined)
    return { block: config.embedder, source: "explicit" };
  if (config.observer === true)
    return { block: undefined, source: "absent-observer" };
  return { block: { ...DEFAULT_EMBEDDER }, source: "default-static" };
}
function withEmbedderDefault(config) {
  const { block, source } = resolveEmbedder(config);
  return source === "explicit" || block === undefined ? config : { ...config, embedder: block };
}
var CLAUDE_CODE_BUDGET_BYTES = PAGE_HOST_BUDGET_BYTES;
function withBudgetDefault(config) {
  if (config.injectionBudgetBytes !== undefined)
    return config;
  return { ...config, injectionBudgetBytes: CLAUDE_CODE_BUDGET_BYTES, injectionBudgetDefaulted: true };
}
function zoneOfConfig(path) {
  if (!existsSync2(path))
    return;
  try {
    return loadConfig(JSON.parse(readFileSync(path, "utf8"))).config.timeZone;
  } catch {
    return;
  }
}
function zoneBeside(dir) {
  return zoneOfConfig(join3(dir, "..", "claude-code.json"));
}

export { assertSafeTarget, snapshot, snapshotName, DEFAULT_KEEP, resolveSnapshotsDir, runSnapshot, keepOf, deleteAllCopies, readSnapshotsDir, futureNamesIn, TUNABLES2 as TUNABLES, EMBEDDER_KINDS, loadConfig, NIGHT_DEBUG_DIR, NIGHT_TRANSCRIPT_NAME, nightDebugDir, onlyNightTranscripts, retentionClocks, pageWriterMode, shareOptions, sameLinksOption, personCardsOption, lookBackOption, readWriterTier, writerTierOption, capabilities, resolveEmbedder, withEmbedderDefault, CLAUDE_CODE_BUDGET_BYTES, withBudgetDefault, zoneOfConfig, zoneBeside };
