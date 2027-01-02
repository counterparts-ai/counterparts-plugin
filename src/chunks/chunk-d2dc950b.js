// @bun
import {
  Dashboard,
  dreamsView,
  mechanismActivity,
  mechanismsView,
  memoriesHeld,
  memoryWords
} from "./chunk-22e90a74.js";
import {
  FELT_EVENTS,
  feltDetail,
  feltScope,
  narrate,
  payloadOf,
  primeFelt
} from "./chunk-24e47d68.js";
import {
  SIDEBAR_FILE_NAME,
  sidebarPointerPath
} from "./chunk-5ff42320.js";
import {
  storeId
} from "./chunk-0d94b435.js";
import {
  PLUGIN_ROOT_ENV,
  pluginInstall
} from "./chunk-55392637.js";
import {
  installedVersion
} from "./chunk-ade0ea37.js";

// src/adapters/sidebar-status.ts
import { chmodSync, existsSync, mkdirSync, readFileSync, renameSync, rmSync, utimesSync, writeFileSync } from "fs";
import { dirname, join } from "path";
var SIDEBAR_STATUS_VERSION = 1;
var RECENT_ROWS = 100;
var NAMED_ROWS = {
  "recall.decision": 40,
  "gate.deposit": 40,
  "contradiction.settled": 20,
  "dream.journaled": 5
};
var DREAMS = 3;
var MEMORY_CAP = 60;
var TEXT_CAP = 800;
var REFRESH_MS = 30 * 60000;
var DASHBOARD_PORT_ENV = "COUNTERPARTS_DASHBOARD_PORT";
var DASHBOARD_PORT = 4747;
function dashboardUrl(env = process.env) {
  const fromEnv = Number.parseInt(env[DASHBOARD_PORT_ENV] ?? "", 10);
  const port = Number.isInteger(fromEnv) && fromEnv >= 0 && fromEnv < 65536 ? fromEnv : DASHBOARD_PORT;
  return port === 0 ? null : `http://127.0.0.1:${String(port)}`;
}
function sidebarStatusPath(configPath) {
  return join(dirname(configPath), SIDEBAR_FILE_NAME);
}
var PLUGIN_PRESENCE_NAME = "sidebar-plugin-here";
var PLUGIN_PRESENCE_EVERY_MS = 10 * 60000;
var PLUGIN_PRESENCE_FRESH_MS = 30 * 60000;
var PLUGIN_PRESENCE_ALIVE_MS = 24 * 60 * 60000;
function pluginPresencePath(configPath) {
  return join(dirname(configPath), PLUGIN_PRESENCE_NAME);
}
function notePluginPresence(configPath, now = Date.now()) {
  try {
    if (configPath.length === 0 || !existsSync(dirname(configPath)))
      return false;
    writeFileSync(pluginPresencePath(configPath), JSON.stringify({ writtenAt: now, pid: process.pid }), { encoding: "utf8", mode: 384 });
    return true;
  } catch {
    return false;
  }
}
function keepPluginPresence(configPath) {
  notePluginPresence(configPath);
  const t = setInterval(() => notePluginPresence(configPath), PLUGIN_PRESENCE_EVERY_MS);
  t.unref?.();
  return () => clearInterval(t);
}
function pluginPresent(configPath, now = Date.now()) {
  try {
    const v = JSON.parse(readFileSync(pluginPresencePath(configPath), "utf8"));
    if (typeof v.writtenAt !== "number" || v.writtenAt - now >= PLUGIN_PRESENCE_FRESH_MS)
      return false;
    const age = now - v.writtenAt;
    if (age < PLUGIN_PRESENCE_FRESH_MS)
      return true;
    return age < PLUGIN_PRESENCE_ALIVE_MS && typeof v.pid === "number" && Number.isInteger(v.pid) && v.pid > 0 && alive(v.pid);
  } catch {
    return false;
  }
}
function alive(pid) {
  try {
    process.kill(pid, 0);
    return true;
  } catch (err) {
    return err.code === "EPERM";
  }
}
function sidebarInstalled(env, home, configPath, now = Date.now()) {
  if ((env[PLUGIN_ROOT_ENV] ?? "").trim().length > 0)
    return true;
  if (configPath !== undefined && configPath.length > 0 && pluginPresent(configPath, now))
    return true;
  try {
    return pluginInstall({ home, env, cwd: null })?.enabled === true;
  } catch {
    return false;
  }
}
function removeSidebarStatus(configPath) {
  try {
    const file = sidebarStatusPath(configPath);
    if (!existsSync(file))
      return false;
    rmSync(file, { force: true });
    return true;
  } catch {
    return false;
  }
}
var DETAIL_KEYS = new Set([
  "accepted",
  "actor",
  "actorId",
  "applied",
  "cause",
  "challengerId",
  "credited",
  "deposited",
  "direction",
  "faded",
  "felt",
  "fold",
  "footnoteCount",
  "footnotes",
  "gist",
  "holds",
  "how",
  "id",
  "ids",
  "linksReached",
  "memoryId",
  "merge",
  "moodMatched",
  "nominate-core",
  "over",
  "replayLinks",
  "session",
  "site",
  "source",
  "surfaced",
  "surfacedCount",
  "targetId",
  "to",
  "turn"
]);
function slim(r) {
  const out = { seq: r.seq };
  for (const k of ["at", "day", "name", "text", "subject", "repeats"])
    if (r[k] !== undefined)
      out[k] = r[k];
  if (Array.isArray(r["detail"])) {
    out["detail"] = r["detail"].filter((d) => typeof d.key === "string" && DETAIL_KEYS.has(d.key));
  }
  return out;
}
var MEMORY_ID = /\bmem_[A-Za-z0-9]+\b/g;
function buildSidebarStatus(src, now, build = installedVersion(), dashboard = dashboardUrl()) {
  return feltScope(src.store, () => statusOf(src, now, build, dashboard));
}
function statusOf(src, now, build, dashboard) {
  const store = src.store;
  const newest = (filter) => {
    const rows = store.eventLog({ ...filter, order: "desc" });
    primeFelt(store, rows);
    return rows.map((row) => {
      const line = narrate(store, row);
      if (!FELT_EVENTS.has(row.name))
        return line;
      const felt = feltDetail(store, payloadOf(row));
      return felt === null ? line : { ...line, detail: [...line.detail, felt] };
    });
  };
  const recent = newest({ limit: RECENT_ROWS });
  const p = { day: store.livedDay(), memories: memoriesHeld(src), lastSeq: recent[0]?.seq ?? 0 };
  let today = null;
  const panels = {};
  try {
    const m = mechanismsView(src);
    const counts = {};
    for (const v of m.mechanisms) {
      if (typeof v.firedToday === "number")
        counts[v.id] = v.firedToday;
      const activity = mechanismActivity(src, v.id);
      if (activity.length > 0)
        panels[v.id] = activity.map(slim);
    }
    today = { date: m.today, counts };
  } catch {
    today = null;
  }
  const bySeq = new Map;
  const keep = (rows) => {
    for (const r of rows)
      if (typeof r.seq === "number" && !bySeq.has(r.seq))
        bySeq.set(r.seq, slim(r));
  };
  keep(recent);
  for (const [name, limit] of Object.entries(NAMED_ROWS))
    keep(newest({ name, limit }));
  const events = [...bySeq.values()].sort((a, b) => b.seq - a.seq);
  const dreams = dreamsView(src, DREAMS).dreams;
  const ids = [];
  const seen = new Set;
  const collect = (v) => {
    for (const m of JSON.stringify(v).matchAll(MEMORY_ID)) {
      if (ids.length >= MEMORY_CAP)
        return;
      if (!seen.has(m[0])) {
        seen.add(m[0]);
        ids.push(m[0]);
      }
    }
  };
  for (const e of events)
    collect(e);
  for (const rows of Object.values(panels))
    collect(rows);
  collect(dreams);
  const memories = {};
  for (const id of ids) {
    try {
      const d = memoryWords(src, id);
      if (d === null) {
        memories[id] = null;
        continue;
      }
      const text = d.text;
      memories[id] = {
        title: d.title,
        text: text.length > TEXT_CAP ? `${text.slice(0, TEXT_CAP).trimEnd()}\u2026` : text,
        cut: text.length > TEXT_CAP,
        kind: d.journal ? null : d.kind,
        learnedOn: d.learnedOn,
        journal: d.journal
      };
    } catch {
      memories[id] = null;
    }
  }
  return {
    version: SIDEBAR_STATUS_VERSION,
    storeId: storeId(src.store.dir),
    writtenAt: now,
    build,
    dashboard,
    pulse: { day: p.day, memories: p.memories, lastSeq: p.lastSeq },
    today,
    dreams,
    events,
    panels,
    memories
  };
}
function readSidebarStamp(file) {
  try {
    const v = JSON.parse(readFileSync(file, "utf8"));
    if (v.version !== SIDEBAR_STATUS_VERSION || typeof v.pulse?.lastSeq !== "number" || typeof v.writtenAt !== "number")
      return null;
    return { lastSeq: v.pulse.lastSeq, writtenAt: v.writtenAt, storeId: typeof v.storeId === "string" ? v.storeId : null };
  } catch {
    return null;
  }
}
function writeSidebarStatus(opts) {
  const clock = opts.now ?? Date.now;
  const started = clock();
  const out = (written, reason, bytes = 0, lastSeq = null) => ({
    written,
    reason,
    bytes,
    ms: clock() - started,
    lastSeq
  });
  if (opts.configPath.length === 0 || opts.dataDir.length === 0)
    return out(false, "no-config");
  const file = sidebarStatusPath(opts.configPath);
  if (!existsSync(dirname(file)))
    return out(false, "no-config");
  const ours = storeId(opts.dataDir);
  if (opts.ifMoved !== undefined) {
    const stamp = readSidebarStamp(file);
    if (stamp !== null && stamp.storeId === ours && stamp.lastSeq === opts.ifMoved.lastSeq && started - stamp.writtenAt < opts.ifMoved.maxAgeMs) {
      return out(false, "same", 0, stamp.lastSeq);
    }
  }
  let dash = null;
  const tmp = `${file}.${String(process.pid)}.tmp`;
  try {
    dash = Dashboard.open({ dir: opts.dataDir, ...opts.timeZone === undefined ? {} : { timeZone: opts.timeZone } });
    const status = buildSidebarStatus(dash.source, clock());
    const text = JSON.stringify(status);
    writeFileSync(tmp, text, { encoding: "utf8", mode: 384 });
    try {
      chmodSync(tmp, 384);
    } catch {}
    opts.beforeRename?.();
    const there = readSidebarStamp(file);
    if (there !== null && there.storeId !== null && there.storeId === status.storeId && there.lastSeq > status.pulse.lastSeq) {
      const logNow = dash.source.store.eventLog({ order: "desc", limit: 1 })[0]?.seq ?? 0;
      if (there.lastSeq <= logNow) {
        rmSync(tmp, { force: true });
        return out(false, "newer", 0, there.lastSeq);
      }
    }
    renameSync(tmp, file);
    notePointer(opts.dataDir, file);
    return out(true, "written", Buffer.byteLength(text, "utf8"), status.pulse.lastSeq);
  } catch (err) {
    try {
      rmSync(tmp, { force: true });
    } catch {}
    const code = err !== null && typeof err === "object" && typeof err.code === "string" ? err.code : err instanceof Error ? err.name : "UNKNOWN";
    return out(false, code);
  } finally {
    try {
      dash?.close();
    } catch {}
  }
}
function notePointer(dataDir, file) {
  try {
    const at = sidebarPointerPath(dataDir);
    if (existsSync(at) && readFileSync(at, "utf8") === file) {
      const now = new Date;
      utimesSync(at, now, now);
      return;
    }
    mkdirSync(dirname(at), { recursive: true });
    writeFileSync(at, file, { encoding: "utf8", mode: 384 });
  } catch {}
}

class SidebarStatusWriter {
  timer = null;
  interval = null;
  lastSeq = -1;
  lastLookAt = Date.now();
  stopped = false;
  opts;
  constructor(opts) {
    this.opts = opts;
  }
  schedule(delayMs) {
    if (this.stopped || this.timer !== null)
      return;
    this.timer = setTimeout(() => {
      this.timer = null;
      this.writeNow();
    }, delayMs);
    this.timer.unref?.();
  }
  watch(everyMs) {
    if (this.stopped || this.interval !== null)
      return;
    this.interval = setInterval(() => {
      let seq = null;
      try {
        seq = this.opts.newestSeq();
      } catch {
        seq = null;
      }
      if (seq !== null && seq !== this.lastSeq || Date.now() - this.lastLookAt > REFRESH_MS)
        this.schedule(0);
    }, everyMs);
    this.interval.unref?.();
  }
  stop() {
    this.stopped = true;
    if (this.timer !== null)
      clearTimeout(this.timer);
    if (this.interval !== null)
      clearInterval(this.interval);
    this.timer = null;
    this.interval = null;
  }
  writeNow() {
    let seq = null;
    try {
      seq = this.opts.newestSeq();
    } catch {
      seq = null;
    }
    let wanted = true;
    try {
      wanted = this.opts.wanted?.() ?? true;
    } catch {
      wanted = true;
    }
    if (!wanted) {
      const removed = removeSidebarStatus(this.opts.configPath);
      this.lastLookAt = Date.now();
      if (seq !== null)
        this.lastSeq = seq;
      try {
        if (removed)
          this.opts.onWrite?.({ written: false, reason: "removed", bytes: 0, ms: 0, lastSeq: null });
      } catch {}
      return;
    }
    const w = writeSidebarStatus({
      configPath: this.opts.configPath,
      dataDir: this.opts.dataDir,
      ...this.opts.timeZone === undefined ? {} : { timeZone: this.opts.timeZone },
      ...seq === null ? {} : { ifMoved: { lastSeq: seq, maxAgeMs: 10 * 60000 } }
    });
    this.lastLookAt = Date.now();
    if (seq !== null)
      this.lastSeq = seq;
    else if (w.lastSeq !== null)
      this.lastSeq = w.lastSeq;
    try {
      this.opts.onWrite?.(w);
    } catch {}
  }
}

export { sidebarStatusPath, keepPluginPresence, sidebarInstalled, removeSidebarStatus, writeSidebarStatus, SidebarStatusWriter };
