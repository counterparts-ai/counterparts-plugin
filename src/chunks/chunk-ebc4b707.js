// @bun
import {
  PLUGIN_ROOT_ENV,
  oldestPluginRecorded,
  recordedForThisCopy,
  sidebarPluginRecorded
} from "./chunk-55392637.js";
import {
  PLUGIN_UPDATE_COMMUNITY,
  PLUGIN_UPDATE_SYNCED,
  npmUpdateCommand
} from "./chunk-85a9ca6e.js";
import {
  installedVersion
} from "./chunk-ade0ea37.js";
import {
  lastOffer,
  offerDue
} from "./chunk-ba607c3a.js";
import {
  TRANSPILED
} from "./chunk-92f1ae95.js";
import {
  shortDay,
  yearOf
} from "./chunk-04a2ee62.js";

// src/adapters/update-check.ts
import { closeSync, mkdirSync, openSync, readFileSync, readdirSync, renameSync, rmSync, statSync, writeFileSync, chmodSync } from "fs";
import { dirname, join, relative, resolve, isAbsolute } from "path";
var RELEASE_DATE = "2027-01-02";
var UPDATE_CHECK_ENV = "COUNTERPARTS_UPDATE_CHECK";
var NONESSENTIAL_TRAFFIC_ENV = "CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC";
var HIDES_AUTO_UPDATE_ENV = [NONESSENTIAL_TRAFFIC_ENV, "DISABLE_UPDATES", "DISABLE_AUTOUPDATER"];
var FORCE_AUTO_UPDATE_ENV = "FORCE_AUTOUPDATE_PLUGINS";
var LATEST_URL = "https://registry.npmjs.org/counterparts/latest";
var UPDATE_CHECK_TIMEOUT_MS = 3000;
var LATEST_BODY_CAP = 16 * 1024;
var UPDATES_FILE = "updates.json";
var UPDATES_DIR = "updates";
var STATE_CAP = 16 * 1024;
var UPDATE_OFF_KEY = "adapter.update.check";
var UPDATE_TOLD_KEY = "adapter.update.told";
var DEFAULT_TELL_BEHIND = 3;
var RETELL_DAYS = 14;
var URGENT_DAYS = 3;
var PLUGIN_FLOOR = "0.4.10";
var AGE_DAYS = 30;
var FAILING_DAYS = 14;
var UPDATE_LEAD = "Counterparts \u2014 tell your person when it fits, once this session:";
var UPDATE_URGENT_LEAD = "Counterparts \u2014 tell your person now:";
var UPDATE_ROOM_MARGIN = 600;
var STOP_HINT = 'If they say stop: scope updates "off".';
var OFF_WORDS = new Set(["off", "0", "false", "no", "disable", "disabled"]);
function envSet(value) {
  if (value === undefined)
    return false;
  const v = value.trim().toLowerCase();
  return v.length > 0 && v !== "0" && v !== "false";
}
function askedOff(store, opts = {}) {
  try {
    return store?.getMeta(UPDATE_OFF_KEY) === "off";
  } catch {
    return opts.failClosed === true;
  }
}
function updateSwitch(input) {
  if (input.config.updateCheck === false)
    return "config";
  if (input.asked)
    return "asked";
  const own = input.env[UPDATE_CHECK_ENV];
  if (own !== undefined && OFF_WORDS.has(own.trim().toLowerCase()))
    return "env";
  if (envSet(input.env[NONESSENTIAL_TRAFFIC_ENV]))
    return "nonessential";
  return "none";
}
function personSaidNo(sw) {
  return sw === "config" || sw === "asked" || sw === "env";
}
var PLAIN = /^\d{1,4}\.\d{1,4}\.\d{1,6}$/;
var PRERELEASE = /^\d{1,4}\.\d{1,4}\.\d{1,6}-[0-9A-Za-z.-]{1,40}$/;
function parts(v) {
  const m = /^(\d+)\.(\d+)\.(\d+)/.exec(v.trim());
  return m === null ? null : [Number(m[1]), Number(m[2]), Number(m[3])];
}
function versionBelow(a, b) {
  if (a === null || b === null)
    return false;
  const x = parts(a);
  const y = parts(b);
  if (x === null || y === null)
    return false;
  for (let i = 0;i < 3; i++)
    if (x[i] !== y[i])
      return x[i] < y[i];
  return false;
}
function releasesBehind(installed, latest) {
  const x = parts(installed);
  const y = parts(latest);
  if (x === null || y === null || !versionBelow(installed, latest))
    return 0;
  if (x[0] !== y[0] || x[1] !== y[1])
    return 1000;
  return y[2] - x[2];
}
function readLatest(body) {
  if (body === null || typeof body !== "object" || Array.isArray(body))
    return { ok: false, code: "bad-json" };
  const rec = body;
  const version = rec["version"];
  if (typeof version !== "string")
    return { ok: false, code: "bad-version" };
  let latest;
  if (PLAIN.test(version))
    latest = version;
  else if (PRERELEASE.test(version))
    latest = null;
  else
    return { ok: false, code: "bad-version" };
  const block = rec["counterparts"]?.["updates"];
  const flags = block === undefined ? {} : block;
  if (flags === null || typeof flags !== "object" || Array.isArray(flags))
    return { ok: false, code: "bad-flags" };
  const f = flags;
  const floor = (key) => {
    const v = f[key];
    if (v === undefined || v === null)
      return null;
    return typeof v === "string" && PLAIN.test(v) ? v : false;
  };
  const tellBelow = floor("tellBelow");
  const urgentBelow = floor("urgentBelow");
  if (tellBelow === false || urgentBelow === false)
    return { ok: false, code: "bad-flags" };
  const n = f["tellBehind"];
  if (n !== undefined && (typeof n !== "number" || !Number.isInteger(n)))
    return { ok: false, code: "bad-flags" };
  const p = f["plugin"];
  if (p !== undefined && typeof p !== "boolean")
    return { ok: false, code: "bad-flags" };
  return {
    ok: true,
    latest,
    tellBelow,
    urgentBelow,
    tellBehind: n === undefined ? DEFAULT_TELL_BEHIND : Math.min(50, Math.max(1, n)),
    plugin: p !== false
  };
}
async function fetchLatest(input) {
  const limit = new AbortController;
  const timer = setTimeout(() => limit.abort(), input.timeoutMs ?? UPDATE_CHECK_TIMEOUT_MS);
  const signal = input.signal === undefined ? limit.signal : AbortSignal.any([limit.signal, input.signal]);
  try {
    const res = await input.fetch(LATEST_URL, {
      method: "GET",
      redirect: "error",
      signal,
      headers: { "user-agent": "counterparts" }
    });
    if (!res.ok)
      return { ok: false, code: `http-${String(res.status)}` };
    if (res.body === null)
      return { ok: false, code: "no-body" };
    const reader = res.body.getReader();
    const chunks = [];
    let bytes = 0;
    for (;; ) {
      const { done, value } = await reader.read();
      if (done)
        break;
      bytes += value.byteLength;
      if (bytes > LATEST_BODY_CAP) {
        await reader.cancel().catch(() => {
          return;
        });
        return { ok: false, code: "too-large" };
      }
      chunks.push(value);
    }
    const all = new Uint8Array(bytes);
    let at = 0;
    for (const c of chunks) {
      all.set(c, at);
      at += c.byteLength;
    }
    let parsed;
    try {
      parsed = JSON.parse(new TextDecoder().decode(all));
    } catch {
      return { ok: false, code: "bad-json" };
    }
    return readLatest(parsed);
  } catch (err) {
    if (signal.aborted)
      return { ok: false, code: "timeout" };
    return { ok: false, code: err instanceof Error && err.name.length > 0 ? err.name.slice(0, 40) : "unreachable" };
  } finally {
    clearTimeout(timer);
  }
}
function updatesPath(configPath) {
  return join(dirname(configPath), UPDATES_FILE);
}
var SWITCHES = ["config", "asked", "env", "nonessential", "none"];
var DATE = /^\d{4}-\d{2}-\d{2}$/;
var ISO = /^\d{4}-\d{2}-\d{2}T[0-9:.]+Z$/;
var CODE = /^[A-Za-z0-9_.-]{1,40}$/;
function readUpdateState(configPath) {
  try {
    const file = updatesPath(configPath);
    if (statSync(file).size > STATE_CAP)
      return null;
    const raw = JSON.parse(readFileSync(file, "utf8"));
    if (raw === null || typeof raw !== "object" || Array.isArray(raw))
      return null;
    const r = raw;
    if (typeof r["switch"] !== "string" || !SWITCHES.includes(r["switch"]))
      return null;
    if (typeof r["at"] !== "string" || !ISO.test(r["at"]))
      return null;
    const out = { switch: r["switch"], at: r["at"] };
    if (r["autoUpdate"] === true)
      out.autoUpdate = true;
    if (typeof r["checkedDate"] === "string" && DATE.test(r["checkedDate"]))
      out.checkedDate = r["checkedDate"];
    if (typeof r["okAt"] === "string" && ISO.test(r["okAt"]))
      out.okAt = r["okAt"];
    if (typeof r["failedAt"] === "string" && ISO.test(r["failedAt"]))
      out.failedAt = r["failedAt"];
    if (typeof r["failCode"] === "string" && CODE.test(r["failCode"]))
      out.failCode = r["failCode"];
    if (typeof r["failingSince"] === "string" && DATE.test(r["failingSince"]))
      out.failingSince = r["failingSince"];
    if (typeof r["failures"] === "number" && Number.isInteger(r["failures"]) && r["failures"] > 0 && r["failures"] < 1e5)
      out.failures = r["failures"];
    if (r["latest"] === null || typeof r["latest"] === "string" && PLAIN.test(r["latest"]))
      out.latest = r["latest"];
    if (typeof r["latestSeen"] === "string" && DATE.test(r["latestSeen"]))
      out.latestSeen = r["latestSeen"];
    if (r["flags"] !== undefined) {
      const f = readLatest({ version: "0.0.0", counterparts: { updates: r["flags"] } });
      if (f.ok)
        out.flags = { tellBelow: f.tellBelow, urgentBelow: f.urgentBelow, tellBehind: f.tellBehind, plugin: f.plugin };
    }
    return out;
  } catch {
    return null;
  }
}
function writeUpdateState(configPath, state) {
  const file = updatesPath(configPath);
  const tmp = `${file}.${String(process.pid)}.tmp`;
  try {
    writeFileSync(tmp, `${JSON.stringify(state)}
`, { encoding: "utf8", mode: 384 });
    try {
      chmodSync(tmp, 384);
    } catch {}
    renameSync(tmp, file);
    return true;
  } catch {
    rmSync(tmp, { force: true });
    return false;
  }
}
function pluginMarket(input) {
  const root = (input.env[PLUGIN_ROOT_ENV] ?? "").trim();
  if (root.length === 0)
    return null;
  const moved = (input.env["CLAUDE_CONFIG_DIR"] ?? "").trim();
  const cache = (input.env["CLAUDE_CODE_PLUGIN_CACHE_DIR"] ?? "").trim();
  const plugins = resolve(cache.length > 0 ? cache : join(moved.length > 0 ? moved : join(input.home, ".claude"), "plugins"));
  const rel = relative(plugins, resolve(root));
  if (rel.length === 0 || rel.startsWith("..") || isAbsolute(rel))
    return null;
  const seg = rel.split(/[\\/]/);
  if (seg[0] === "synced")
    return "synced";
  if (seg[0] === "cache" && (seg[1] ?? "").length > 0)
    return seg[1] ?? null;
  return null;
}
function readJson(path) {
  try {
    if (statSync(path).size > 256 * 1024)
      return null;
    const v = JSON.parse(readFileSync(path, "utf8"));
    return v !== null && typeof v === "object" && !Array.isArray(v) ? v : null;
  } catch {
    return null;
  }
}
function claudeAutoUpdate(input) {
  try {
    const moved = (input.env["CLAUDE_CONFIG_DIR"] ?? "").trim();
    const configDir = moved.length > 0 ? moved : join(input.home, ".claude");
    const extra = readJson(join(configDir, "settings.json"))?.["extraKnownMarketplaces"];
    const fromSettings = extra?.[input.market]?.["autoUpdate"];
    if (typeof fromSettings === "boolean")
      return fromSettings;
    const cache = (input.env["CLAUDE_CODE_PLUGIN_CACHE_DIR"] ?? "").trim();
    const known = readJson(join(cache.length > 0 ? cache : join(configDir, "plugins"), "known_marketplaces.json"));
    const fromKnown = known?.[input.market]?.["autoUpdate"];
    return fromKnown === true;
  } catch {
    return false;
  }
}
function autoUpdateHidden(env) {
  if (envSet(env[FORCE_AUTO_UPDATE_ENV]))
    return false;
  return HIDES_AUTO_UPDATE_ENV.some((k) => envSet(env[k]));
}
async function runUpdateCheck(input) {
  const sw = updateSwitch({ config: input.config, asked: input.asked, env: input.env });
  if (input.config.observer === true)
    return { ran: false, reason: "observer", switch: sw };
  const now = input.now ?? Date.now();
  const at = new Date(now).toISOString();
  try {
    const prev = readUpdateState(input.configPath);
    if (sw !== "none") {
      if (prev?.switch !== sw)
        writeUpdateState(input.configPath, { ...prev ?? {}, switch: sw, at });
      return { ran: false, reason: "off", switch: sw };
    }
    if (input.autoUpdate === true) {
      if (prev?.autoUpdate !== true || prev.switch !== "none")
        writeUpdateState(input.configPath, { ...prev ?? {}, switch: "none", at, autoUpdate: true });
      return { ran: false, reason: "auto-update", switch: sw };
    }
    if (input.signal?.aborted === true)
      return { ran: false, reason: "aborted", switch: sw };
    const dir = join(dirname(input.configPath), UPDATES_DIR);
    mkdirSync(dir, { recursive: true, mode: 448 });
    for (const name of readdirSync(dir)) {
      const m = /^try-(\d{4}-\d{2}-\d{2})(?:-\d+)?$/.exec(name);
      if (m !== null && m[1] !== input.date)
        rmSync(join(dir, name), { force: true });
    }
    try {
      closeSync(openSync(join(dir, `try-${input.date}`), "wx", 384));
    } catch {
      if (prev !== null && (prev.switch !== "none" || prev.autoUpdate === true)) {
        const { autoUpdate: _drop, ...rest } = prev;
        writeUpdateState(input.configPath, { ...rest, switch: "none", at });
      }
      return { ran: false, reason: "checked-today", switch: sw };
    }
    const read = await fetchLatest({ fetch: input.fetch, ...input.signal === undefined ? {} : { signal: input.signal } });
    const latestPrev = readUpdateState(input.configPath) ?? prev;
    if (!read.ok) {
      const { autoUpdate: _drop, ...rest } = latestPrev ?? { switch: "none", at };
      writeUpdateState(input.configPath, {
        ...rest,
        switch: "none",
        at,
        failedAt: at,
        failCode: read.code,
        failures: (latestPrev?.failures ?? 0) + 1,
        failingSince: latestPrev?.failingSince ?? input.date
      });
      return { ran: true, reason: "failed", switch: sw, code: read.code };
    }
    const seen = latestPrev?.latest === read.latest && latestPrev?.latestSeen !== undefined ? latestPrev.latestSeen : input.date;
    writeUpdateState(input.configPath, {
      switch: "none",
      at,
      checkedDate: input.date,
      okAt: at,
      latest: read.latest,
      latestSeen: seen,
      flags: { tellBelow: read.tellBelow, urgentBelow: read.urgentBelow, tellBehind: read.tellBehind, plugin: read.plugin }
    });
    return { ran: true, reason: "ok", switch: sw, latest: read.latest };
  } catch {
    return { ran: false, reason: "failed", switch: sw, code: "state" };
  }
}
function readTold(raw) {
  if (raw === undefined)
    return {};
  try {
    const v = JSON.parse(raw);
    return v !== null && typeof v === "object" && !Array.isArray(v) ? v : {};
  } catch {
    return {};
  }
}
function daysBetween(a, b) {
  return Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / 86400000);
}
var PLUGIN_STEP_SHORT = "/plugin \u2192 Marketplaces \u2192 counterparts \u2192 Update marketplace";
function updateSteps(input) {
  const npm = `run ${npmUpdateCommand(input.runtime)}, then restart Claude Code`;
  const reload = input.codeTab === true ? "then start a new session" : "then /reload-plugins in each open window";
  const plugin = input.market === "synced" ? PLUGIN_UPDATE_SYNCED : `${input.market === "claude-community" ? PLUGIN_UPDATE_COMMUNITY.replace(/^in Claude Code, /, "") : PLUGIN_STEP_SHORT}, ${reload}`;
  if (input.route === "npm")
    return input.sidebar === true ? `${npm}; and ${PLUGIN_STEP_SHORT}` : npm;
  if (input.route === "plugin")
    return plugin;
  return `npm: ${npm} \xB7 plugin: ${plugin}`;
}
function shortStep(route, market, runtime) {
  const npm = npmUpdateCommand(runtime);
  const plugin = market === "synced" ? "restart Claude Code" : `/plugin \u2192 Marketplaces \u2192 ${market === "claude-community" ? "claude-community" : "counterparts"} \u2192 Update marketplace`;
  if (route === "npm")
    return npm;
  if (route === "plugin")
    return plugin;
  return `${npm}, or ${plugin}`;
}
function marketOf(input) {
  return input.route === "npm" ? null : pluginMarket({ home: input.home, env: input.env });
}
function switchHere(input) {
  return updateSwitch({ config: input.config, asked: askedOff(input.store), env: input.env });
}
function knownLatestFor(route, state, today) {
  if (state === null || state.latest === undefined || state.latest === null || state.flags === undefined)
    return null;
  if (route !== "npm") {
    if (state.flags.plugin === false)
      return null;
    if (state.latestSeen === undefined || state.latestSeen >= today)
      return null;
  }
  return { latest: state.latest, flags: state.flags };
}
function quiet(input) {
  return input.config.observer === true || input.meetingDay === true || input.installed === null;
}
var fitsOf = (input) => (line) => input.fits === undefined || input.fits(line);
function urgentUpdateLine(input) {
  try {
    if (quiet(input) || switchHere(input) !== "none" || input.configPath === undefined)
      return null;
    const known = knownLatestFor(input.route, readUpdateState(input.configPath), input.today);
    const installed = input.installed;
    const floor = known?.flags.urgentBelow ?? null;
    if (known === null || floor === null || !versionBelow(installed, floor))
      return null;
    const line = `${UPDATE_URGENT_LEAD} "Please update Counterparts soon (${installed} \u2192 ${known.latest}, a fix): ${shortStep(input.route, marketOf(input), input.runtime)}."`;
    if (!fitsOf(input)(line))
      return null;
    const claimed = input.store.updateMeta(UPDATE_TOLD_KEY, (current) => {
      const told = readTold(current);
      const dates = told.urgent?.floor === floor ? told.urgent.dates : [];
      if (dates.length >= URGENT_DAYS || dates.includes(input.today))
        return;
      return JSON.stringify({ ...told, urgent: { floor, dates: [...dates, input.today] } });
    });
    return typeof claimed === "string" ? line : null;
  } catch {
    return null;
  }
}
function pluginBehind(plugin, installed) {
  if (plugin === null || plugin === undefined || installed === null)
    return false;
  return versionBelow(plugin.version, PLUGIN_FLOOR) && !versionBelow(installed, PLUGIN_FLOOR);
}
function pluginMenuStep(id) {
  const market = id.slice(id.indexOf("@") + 1);
  return `/plugin \u2192 Marketplaces \u2192 ${/^[A-Za-z0-9._-]{1,64}$/.test(market) ? market : "counterparts"} \u2192 Update marketplace, then restart Claude Code`;
}
function pluginUpdateLine(input) {
  try {
    if (input.route !== "npm" || input.transpiled || quiet(input) || switchHere(input) !== "none")
      return null;
    const plugin = input.plugin ?? null;
    if (plugin === null || !pluginBehind(plugin, input.installed))
      return null;
    const line = `${UPDATE_URGENT_LEAD} "Please update the Counterparts plugin too (${plugin.version} \u2192 ${input.installed}, a fix): ${pluginMenuStep(plugin.id)}."`;
    if (!fitsOf(input)(line))
      return null;
    const claimed = input.store.updateMeta(UPDATE_TOLD_KEY, (current) => {
      const told = readTold(current);
      const dates = told.plugin?.floor === PLUGIN_FLOOR ? told.plugin.dates : [];
      if (dates.length >= URGENT_DAYS || dates.includes(input.today))
        return;
      return JSON.stringify({ ...told, plugin: { floor: PLUGIN_FLOOR, dates: [...dates, input.today] } });
    });
    return typeof claimed === "string" ? line : null;
  } catch {
    return null;
  }
}
function updateNoticeLine(input) {
  try {
    if (quiet(input) || input.urgentSaid === true)
      return null;
    const sw = switchHere(input);
    if (personSaidNo(sw))
      return null;
    const fits = fitsOf(input);
    const installed = input.installed;
    const market = marketOf(input);
    const steps = updateSteps({ ...input, market });
    const state = input.configPath === undefined || input.transpiled ? null : readUpdateState(input.configPath);
    const autoOn = state?.autoUpdate === true || !input.transpiled && market !== null && market !== "synced" && claudeAutoUpdate({ home: input.home, env: input.env, market });
    const offerable = input.route === "plugin" && market !== null && market !== "synced" && !autoOn && !autoUpdateHidden(input.env);
    const offerStep = `/plugin \u2192 Marketplaces \u2192 ${String(market)} \u2192 Enable auto-update`;
    const known = sw === "none" ? knownLatestFor(input.route, state, input.today) : null;
    if (known !== null) {
      const gap = releasesBehind(installed, known.latest);
      let said = null;
      const claimed = input.store.updateMeta(UPDATE_TOLD_KEY, (current) => {
        const told = readTold(current);
        const tellFloor = known.flags.tellBelow;
        const urgentFloor = known.flags.urgentBelow;
        const offering = offerable && told.offered === undefined;
        const next = { ...told, ...offering ? { offered: input.today } : {} };
        if (urgentFloor !== null && versionBelow(installed, urgentFloor) && told.urgent?.floor === urgentFloor && told.urgent.dates.includes(input.today)) {
          return;
        }
        const urgentSpent = urgentFloor !== null && versionBelow(installed, urgentFloor) && told.urgent?.floor === urgentFloor && told.urgent.dates.length >= URGENT_DAYS && !told.urgent.dates.includes(input.today);
        if (tellFloor !== null && versionBelow(installed, tellFloor) && told.tell !== tellFloor) {
          next.tell = tellFloor;
        } else if (urgentSpent && told.urgentAfter !== known.latest) {
          next.urgentAfter = known.latest;
        } else if (gap >= known.flags.tellBehind) {
          const b = told.behind;
          const fresh = b === undefined || b.installed !== installed;
          const due = fresh || gap >= b.gap + known.flags.tellBehind || daysBetween(b.date, input.today) >= RETELL_DAYS;
          if (!due)
            return;
          next.behind = { latest: known.latest, installed, gap, date: input.today };
        } else {
          return;
        }
        const line = `${UPDATE_LEAD} "Counterparts ${known.latest} is out (I'm on ${installed}). To update: ${steps}.${offering ? ` Or turn on auto-update: ${offerStep}.` : ""}" ${STOP_HINT}`;
        if (!fits(line))
          return;
        said = line;
        return JSON.stringify(next);
      });
      if (typeof claimed === "string" && said !== null)
        return said;
    }
    if (offerable) {
      const line = `${UPDATE_LEAD} "Claude Code can keep me current: ${offerStep}." ${STOP_HINT}`;
      if (fits(line)) {
        const claimed = input.store.updateMeta(UPDATE_TOLD_KEY, (current) => {
          const told = readTold(current);
          return told.offered === undefined ? JSON.stringify({ ...told, offered: input.today }) : undefined;
        });
        if (typeof claimed === "string")
          return line;
      }
    }
    const failing = state?.failingSince !== undefined && daysBetween(state.failingSince, input.today) >= FAILING_DAYS;
    const noCheck = input.transpiled || sw === "nonessential" || failing;
    if (noCheck && DATE.test(input.released) && daysBetween(input.released, input.today) > AGE_DAYS) {
      const when = shortDay(input.released, yearOf(input.today));
      const line = `${UPDATE_LEAD} "This Counterparts is from ${when}; a newer one may be out. If you'd like it: ${steps}." ${STOP_HINT}`;
      if (fits(line)) {
        const claimed = input.store.updateMeta(UPDATE_TOLD_KEY, (current) => {
          const told = readTold(current);
          return told.age === input.released ? undefined : JSON.stringify({ ...told, age: input.released });
        });
        if (typeof claimed === "string")
          return line;
      }
    }
    return null;
  } catch {
    return null;
  }
}
function installedForRoute(route, running, recorded) {
  if (route !== "plugin")
    return running;
  let rec = null;
  try {
    rec = recorded();
  } catch {
    rec = null;
  }
  if (rec === null)
    return running;
  return running === null || versionBelow(running, rec) ? rec : running;
}
function meetingDay(store, today, session) {
  try {
    if (lastOffer(store)?.on === today)
      return true;
    return offerDue(store, { on: today, session }).due;
  } catch {
    return false;
  }
}
function updateLineInputHere(input) {
  const env = input.env ?? process.env;
  const cwd = input.cwd ?? null;
  const installed = installedForRoute(input.route, installedVersion(), () => TRANSPILED ? null : recordedForThisCopy({ home: input.home, env, cwd }));
  let sidebar = false;
  let plugin = null;
  if (input.route === "npm" && !TRANSPILED) {
    plugin = oldestPluginRecorded({ home: input.home, env, cwd });
    try {
      sidebar = sidebarPluginRecorded({ home: input.home, env, cwd });
    } catch {
      sidebar = false;
    }
  }
  return {
    store: input.store,
    configPath: input.configPath,
    config: input.config,
    env,
    home: input.home,
    route: input.route,
    installed,
    released: RELEASE_DATE,
    today: input.today,
    transpiled: TRANSPILED,
    sidebar,
    plugin,
    codeTab: input.codeTab === true,
    meetingDay: meetingDay(input.store, input.today, input.session ?? "")
  };
}

export { UPDATE_CHECK_ENV, NONESSENTIAL_TRAFFIC_ENV, UPDATE_OFF_KEY, PLUGIN_FLOOR, UPDATE_ROOM_MARGIN, askedOff, updateSwitch, versionBelow, readUpdateState, pluginMarket, claudeAutoUpdate, runUpdateCheck, updateSteps, knownLatestFor, urgentUpdateLine, pluginBehind, pluginMenuStep, pluginUpdateLine, updateNoticeLine, installedForRoute, updateLineInputHere };
