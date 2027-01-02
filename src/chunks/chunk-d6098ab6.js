// @bun
import {
  STATE_MEANING,
  STATE_ORDER,
  firedReport
} from "./chunk-975a8e5f.js";
import"./chunk-5219d2fe.js";
import {
  DREAM_LIMIT,
  Dashboard,
  activityView,
  dreamsView,
  eventDetail,
  flowView,
  freshSource,
  healthView,
  homeView,
  keptReply,
  mechanismPanel,
  mechanismsView,
  memoriesView,
  memoryDetail,
  memoryListView,
  metaView,
  mindView,
  nodeDetail,
  overviewView,
  peopleView,
  pulse,
  searchView,
  subjectView,
  subjectsView,
  tagView,
  toMyVoice
} from "./chunk-22e90a74.js";
import"./chunk-24e47d68.js";
import {
  storeId
} from "./chunk-0d94b435.js";
import {
  zoneBeside,
  zoneOfConfig
} from "./chunk-a28ac745.js";
import"./chunk-e7d45d1d.js";
import"./chunk-7de5b283.js";
import"./chunk-8fc1e08a.js";
import {
  CONFIG_ENV
} from "./chunk-8578025b.js";
import {
  hostsSeen,
  installedVersion
} from "./chunk-ade0ea37.js";
import {
  onboardingView
} from "./chunk-ba607c3a.js";
import {
  packagePath,
  upgradeWords
} from "./chunk-92f1ae95.js";
import"./chunk-d277f789.js";
import"./chunk-ef0f0ec8.js";
import"./chunk-fd26aaee.js";
import {
  ownerNames
} from "./chunk-216c3066.js";
import"./chunk-a586aaec.js";
import"./chunk-c6ee7cae.js";
import"./chunk-752a0cfc.js";
import"./chunk-dd282404.js";
import"./chunk-1dce11a4.js";
import"./chunk-db8e1fe7.js";
import"./chunk-5ec37d9b.js";
import"./chunk-665ad052.js";
import"./chunk-2a101a31.js";
import"./chunk-3400e54b.js";
import"./chunk-4497e4d3.js";
import"./chunk-797d98c2.js";
import"./chunk-2bd8e16b.js";
import"./chunk-f6b7d8de.js";
import {
  REQUIRE_EXPLICIT_DIR_ENV,
  SCHEMA_VERSION,
  __require,
  dataDir,
  isStoreError
} from "./chunk-04a2ee62.js";

// src/adapters/dashboard/web/server.ts
import { existsSync, readFileSync } from "fs";
import { createServer } from "http";

// src/adapters/dashboard/upgrade.ts
function upgradePending(err) {
  if (!isStoreError(err, "STORE_UNINITIALIZED"))
    return false;
  const found = Number.parseInt(String(err.detail["found"] ?? ""), 10);
  return Number.isFinite(found) && found >= 6 && found < SCHEMA_VERSION;
}
function upgradePendingSentence(dir) {
  const { open } = upgradeWords(dir === null ? new Set : hostsSeen(dir));
  return `This memory needs a one-time upgrade. ${open.charAt(0).toUpperCase()}${open.slice(1)} and it will upgrade itself; then reload.`;
}
var UPGRADE_PENDING_SENTENCE = upgradePendingSentence(null);

// src/adapters/dashboard/web/actions.ts
import { isAbsolute } from "path";
var NO_CONFIG_HOME = "/nonexistent/counterparts-dashboard-bare-store";
var ACTIONS = ["ask", "note", "remove", "delete", "about", "backup", "export", "scope", "rebrief", "verify", "doctor"];
var DELETE_KINDS = ["conversation-text", "backups", "activity-log"];
function isActionName(name) {
  return ACTIONS.includes(name);
}
var ACTION_HEADER_NAME = "x-counterparts-token";
var ACTION_META_NAME = "counterparts-action-token";
var MAX_BODY_BYTES = 64 * 1024;
var MAX_OUTPUT_BYTES = 256 * 1024;
var TIMEOUT_MS = {
  ask: 120000,
  note: 120000,
  remove: 120000,
  delete: 10 * 60000,
  about: 30000,
  scope: 30000,
  rebrief: 120000,
  backup: 30 * 60000,
  export: 30 * 60000,
  verify: 30 * 60000,
  doctor: 60000
};
function newActionToken() {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");
}
function tokensMatch(given, expected) {
  if (given.length !== expected.length || expected.length === 0)
    return false;
  let diff = 0;
  for (let i = 0;i < expected.length; i++)
    diff |= given.charCodeAt(i) ^ expected.charCodeAt(i);
  return diff === 0;
}
var LOOPBACK = new Set(["localhost", "127.0.0.1", "[::1]"]);
function checkActionRequest(req, expectedToken, boundPort) {
  if (req.method !== "POST") {
    return { status: 405, error: "an action is a POST; nothing was done" };
  }
  const host = hostPort(req.host);
  if (host === null || !LOOPBACK.has(host.name) || host.port !== boundPort) {
    return { status: 403, error: "forbidden: an action must be addressed to this dashboard on 127.0.0.1" };
  }
  if (req.origin === null || req.origin.length === 0) {
    return { status: 403, error: "forbidden: an action must come from the dashboard's own page (no Origin)" };
  }
  let origin;
  try {
    origin = new URL(req.origin);
  } catch {
    return { status: 403, error: "forbidden: an unreadable Origin" };
  }
  const originHost = hostPort(origin.host);
  if (origin.protocol !== "http:" || originHost === null || originHost.name !== host.name || originHost.port !== host.port) {
    return { status: 403, error: "forbidden: an action must come from the dashboard's own page (cross-origin)" };
  }
  if (req.fetchSite !== null && req.fetchSite !== "same-origin") {
    return { status: 403, error: "forbidden: the browser says this request is not same-origin" };
  }
  if (req.contentType === null || !/^application\/json\s*(;|$)/i.test(req.contentType)) {
    return { status: 415, error: "an action's body is JSON (content-type: application/json)" };
  }
  if (req.token === null || !tokensMatch(req.token, expectedToken)) {
    return { status: 403, error: "forbidden: this request does not carry the page's token. Reload the dashboard." };
  }
  return null;
}
function hostPort(raw) {
  if (raw === null)
    return null;
  const m = /^(\[[^\]]+\]|[^:]+)(?::(\d+))?$/.exec(raw.trim());
  if (m === null)
    return null;
  const port = m[2] === undefined ? 80 : Number(m[2]);
  return { name: (m[1] ?? "").toLowerCase(), port };
}
var ABOUT_CHOICES = ["me", "us", "owner", "work", "world"];
var ID = /^(mem|epi|sch)_[A-Za-z0-9_-]{1,64}$/;
var MAX_TEXT = 20000;
var MAX_LINE = 2000;

class Invalid extends Error {
}
function text(body, key, max, required) {
  const v = body[key];
  if (v === undefined || v === null || v === "") {
    if (required)
      throw new Invalid(`${key} is required`);
    return;
  }
  if (typeof v !== "string")
    throw new Invalid(`${key} must be text`);
  if (v.includes("\x00"))
    throw new Invalid(`${key} may not contain a NUL`);
  if (v.length > max)
    throw new Invalid(`${key} is longer than ${String(max)} characters`);
  if (v.trim().length === 0) {
    if (required)
      throw new Invalid(`${key} is required`);
    return;
  }
  return v;
}
function flag(body, key) {
  const v = body[key];
  if (v === undefined || v === null || v === false)
    return false;
  if (v === true)
    return true;
  throw new Invalid(`${key} is true or false`);
}
function memoryId(body, key, required) {
  const v = text(body, key, 80, required);
  if (v === undefined)
    return;
  const id = v.trim();
  if (!ID.test(id))
    throw new Invalid(`${key} is not a memory id (mem_\u2026)`);
  return id;
}
function absPath(body, key) {
  const v = text(body, key, 4096, true);
  if (/[\x00-\x1f\x7f]/.test(v))
    throw new Invalid(`${key} may not contain control characters`);
  if (!isAbsolute(v))
    throw new Invalid(`${key} must be an absolute path`);
  return v;
}
function words(value, key) {
  if (value.trimStart().startsWith("--")) {
    throw new Invalid(`${key} may not begin with "--" (the console would read it as a flag)`);
  }
  return value;
}
function withConfig(ctx) {
  return ctx.config === undefined ? [] : ["--config", ctx.config];
}
function buildArgv(name, body, ctx) {
  const built = argvFor(name, body, ctx);
  return ctx.config === undefined ? { ...built, ...bareStore(name) } : built;
}
function bareStore(name) {
  const env = { [REQUIRE_EXPLICIT_DIR_ENV]: "1", [CONFIG_ENV]: undefined };
  return name === "doctor" ? { env } : { env, home: NO_CONFIG_HOME };
}
function argvFor(name, body, ctx) {
  const dir = ["--dir", ctx.dir];
  switch (name) {
    case "ask": {
      const question = text(body, "question", MAX_LINE, false);
      const id = memoryId(body, "id", false);
      if (question === undefined === (id === undefined)) {
        throw new Invalid("ask takes a question or an id \u2014 one of them");
      }
      const argv = ["ask", ...dir, ...withConfig(ctx)];
      if (flag(body, "full"))
        argv.push("--full");
      if (flag(body, "json"))
        argv.push("--json");
      if (id !== undefined)
        return { argv: [...argv, "--id", id] };
      const mode = body["mode"];
      if (mode !== undefined && mode !== null && mode !== "facts" && mode !== "meaning") {
        throw new Invalid("mode is facts or meaning");
      }
      if (mode === "meaning")
        argv.push("--mode", "meaning");
      const page = body["page"];
      if (page !== undefined && page !== null) {
        if (typeof page !== "number" || !Number.isInteger(page) || page < 1 || page > 1e4) {
          throw new Invalid("page is a whole number from 1");
        }
        argv.push("--page", String(page));
      }
      const typed = words(question, "question");
      const exact = flag(body, "exact");
      const owner = mode === "meaning" ? null : ctx.ownerName ?? null;
      const voiced = exact ? { text: typed, changed: false } : toMyVoice(typed, owner);
      if (!exact)
        argv.push("--voiced");
      return {
        argv: [...argv, "--", words(voiced.text, "question")],
        searched: { text: voiced.text, changed: voiced.changed, exact }
      };
    }
    case "note": {
      const content = text(body, "text", MAX_TEXT, true);
      const argv = ["note", ...dir, ...withConfig(ctx)];
      const kind = text(body, "kind", 40, false);
      if (kind !== undefined) {
        if (!/^[a-z][a-z_-]*$/.test(kind))
          throw new Invalid("kind is one word");
        argv.push("--kind", kind);
      }
      const title = text(body, "title", 200, false);
      if (title !== undefined)
        argv.push(`--title=${title}`);
      const salience = body["salience"];
      if (salience !== undefined && salience !== null && salience !== "") {
        if (typeof salience !== "number" || !Number.isFinite(salience) || salience < 0 || salience > 1) {
          throw new Invalid("salience is a number from 0 to 1");
        }
        argv.push("--salience", String(salience));
      }
      return { argv: [...argv, "--", words(content, "text")] };
    }
    case "remove": {
      const id = memoryId(body, "id", true);
      const argv = ["remove", ...dir];
      const reason = text(body, "reason", 500, false);
      if (reason !== undefined)
        argv.push(`--reason=${reason}`);
      if (flag(body, "now"))
        argv.push("--now");
      const typed = body["confirm"];
      if (typed === undefined || typed === null)
        return { argv: [...argv, "--", id] };
      if (typeof typed !== "string" || typed.length > 80 || typed.includes("\x00")) {
        throw new Invalid("confirm is the id, typed back");
      }
      return { argv: [...argv, "--confirm", "--", id], answer: typed };
    }
    case "delete": {
      const kind = body["kind"];
      if (typeof kind !== "string" || !DELETE_KINDS.includes(kind)) {
        throw new Invalid(`kind is one of ${DELETE_KINDS.join(", ")}`);
      }
      return { argv: ["delete", ...dir, ...flag(body, "confirm") ? ["--yes"] : [], "--", kind] };
    }
    case "about": {
      const id = memoryId(body, "id", true);
      const mark = body["about"];
      if (typeof mark !== "string" || !ABOUT_CHOICES.includes(mark)) {
        throw new Invalid(`about is one of ${ABOUT_CHOICES.join(", ")}`);
      }
      const argv = ["about", ...dir];
      const why = text(body, "why", 500, false);
      if (why !== undefined)
        argv.push(`--why=${why}`);
      return { argv: [...argv, "--", id, mark] };
    }
    case "backup":
      return { argv: ["backup", ...dir, "--out", absPath(body, "out")] };
    case "export": {
      const argv = ["export", ...dir, "--out", absPath(body, "out")];
      const passphrase = text(body, "passphrase", 1024, false);
      if (passphrase !== undefined)
        argv.push(`--passphrase=${passphrase}`);
      const booleans = [
        ["plaintext", "--plaintext"],
        ["markdown", "--markdown"],
        ["includeConfidential", "--include-confidential"],
        ["withVersions", "--with-versions"],
        ["intoNonEmpty", "--into-non-empty"],
        ["overwrite", "--overwrite"]
      ];
      for (const [key, f] of booleans)
        if (flag(body, key))
          argv.push(f);
      return { argv };
    }
    case "scope": {
      if (ctx.config === undefined) {
        throw new Invalid("scope writes the registry beside a configuration, and this dashboard was opened on a store " + "without one. Open it with `counterparts dashboard` (or serve --config <path>).");
      }
      const argv = ["scope", ...withConfig(ctx)];
      if (flag(body, "list"))
        return { argv: [...argv, "--list"] };
      const path = absPath(body, "path");
      const mode = body["mode"];
      const MODES = {
        on: "--on",
        observer: "--observer",
        off: "--off",
        pause: "--pause",
        resume: "--resume"
      };
      if (mode !== undefined && mode !== null && mode !== "") {
        if (typeof mode !== "string" || !(mode in MODES)) {
          throw new Invalid("mode is one of on, observer, off, pause, resume");
        }
        argv.push(MODES[mode]);
        const note = text(body, "note", 500, false);
        if (note !== undefined)
          argv.push(`--note=${note}`);
      }
      return { argv: [...argv, "--", path] };
    }
    case "rebrief": {
      const argv = ["rebrief", ...dir, ...withConfig(ctx)];
      const budget = body["budget"];
      if (budget !== undefined && budget !== null && budget !== "") {
        if (typeof budget !== "number" || !Number.isInteger(budget) || budget <= 0) {
          throw new Invalid("budget is a whole number of bytes");
        }
        argv.push("--budget", String(budget));
      }
      return { argv };
    }
    case "verify": {
      const argv = ["verify", ...dir];
      const booleans = [
        ["rebuild", "--rebuild"],
        ["dropVectors", "--drop-vectors"],
        ["keepVectors", "--keep-vectors"],
        ["pruneIndex", "--prune-index"],
        ["retrySkipped", "--retry-skipped"]
      ];
      for (const [key, f] of booleans)
        if (flag(body, key))
          argv.push(f);
      return { argv };
    }
    case "doctor":
      return { argv: ["doctor", ...dir, ...withConfig(ctx), "--json"] };
  }
}
function displayCommand(argv) {
  const shown = argv.map((a) => a.startsWith("--passphrase=") ? "--passphrase=\u2026" : a);
  return ["counterparts", ...shown.map((a) => /^[\w@%+=:,./-]+$/.test(a) ? a : JSON.stringify(a))].join(" ");
}
var runner = null;
async function cliRun() {
  if (runner === null) {
    const mod = await import("./chunk-f361edda.js");
    runner = mod.run;
  }
  return runner;
}
var running = null;
async function runAction(name, body, ctx, opts = {}) {
  if (!isActionName(name)) {
    return { status: 404, body: { error: `no such action: ${name}. The dashboard offers ${ACTIONS.join(", ")}.` } };
  }
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return { status: 400, body: { error: "an action's body is a JSON object" } };
  }
  let built;
  try {
    built = buildArgv(name, body, ctx);
  } catch (err2) {
    if (err2 instanceof Invalid)
      return { status: 400, body: { action: name, error: err2.message } };
    throw err2;
  }
  if (running !== null) {
    return {
      status: 409,
      body: { action: name, error: "another action is still running; nothing was done. Try again when it finishes." }
    };
  }
  const out = [];
  const err = [];
  let bytes = 0;
  let truncated = false;
  const keep = (into) => (line) => {
    if (truncated)
      return;
    bytes += line.length + 1;
    if (bytes > MAX_OUTPUT_BYTES) {
      truncated = true;
      return;
    }
    into.push(line);
  };
  let asked = false;
  const io = {
    out: keep(out),
    err: keep(err),
    ...built.answer === undefined ? {} : {
      prompt: async () => {
        if (asked)
          throw new Error("the dashboard answers one confirmation per action");
        asked = true;
        return built.answer;
      }
    }
  };
  const work = (async () => {
    const run = opts.run ?? await cliRun();
    const env = built.env === undefined ? ctx.env : { ...ctx.env ?? process.env, ...built.env };
    return run(built.argv, {
      io,
      ...env === undefined ? {} : { env },
      ...built.home !== undefined ? { home: built.home } : ctx.home === undefined ? {} : { home: ctx.home },
      scope: ctx.dir
    });
  })();
  const slot = work.then(() => {
    return;
  }, () => {
    return;
  });
  running = slot;
  slot.then(() => {
    if (running === slot)
      running = null;
  });
  const command = displayCommand(built.argv);
  const limit = opts.timeoutMs ?? TIMEOUT_MS[name];
  let timer;
  const timedOut = new Promise((done) => {
    timer = setTimeout(() => done("timeout"), limit);
  });
  let exit;
  try {
    exit = await Promise.race([work, timedOut]);
  } catch (e) {
    return {
      status: 500,
      body: { action: name, command, out, err, error: e instanceof Error ? e.message : String(e) }
    };
  } finally {
    if (timer !== undefined)
      clearTimeout(timer);
  }
  if (exit === "timeout") {
    return {
      status: 504,
      body: {
        action: name,
        command,
        out: [...out],
        err: [...err],
        error: `still running after ${String(Math.round(limit / 1000))}s. It cannot be stopped from here, so it is finishing in the background; no other action runs until it has.`
      }
    };
  }
  return {
    status: 200,
    body: {
      action: name,
      command,
      exit,
      ok: exit === 0,
      out,
      err,
      truncated,
      ...built.searched === undefined ? {} : { searched: built.searched }
    }
  };
}

// src/adapters/dashboard/web/respond.ts
import { join } from "path";

// src/adapters/dashboard/web/fired.ts
function firedPanel(src, today) {
  return {
    ...firedReport(src.store, today),
    vocabulary: STATE_ORDER.map((state) => ({ state, meaning: STATE_MEANING[state] })),
    zone: src.store.zone()
  };
}

// src/adapters/dashboard/web/static.ts
import { resolve, sep } from "path";
var STATIC_TOP_FILES = ["app.js"];
var STATIC_DIRS = ["shared", "shell", "pages", "mechanisms"];
var STATIC_TYPES = {
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".woff2": "font/woff2"
};
var SEGMENT = /^[A-Za-z0-9_-][A-Za-z0-9._-]*$/;
function resolveStatic(pathname, root) {
  let decoded;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    return null;
  }
  if (!decoded.startsWith("/"))
    return null;
  const rel = decoded.slice(1);
  if (rel.length === 0 || rel.includes("\x00") || rel.includes("\\"))
    return null;
  const segments = rel.split("/");
  for (const segment of segments) {
    if (!SEGMENT.test(segment) || segment.includes(".."))
      return null;
  }
  if (segments.length === 1) {
    if (!STATIC_TOP_FILES.includes(rel))
      return null;
  } else if (!STATIC_DIRS.includes(segments[0])) {
    return null;
  }
  const last = segments[segments.length - 1];
  const dot = last.lastIndexOf(".");
  if (dot <= 0)
    return null;
  const contentType = STATIC_TYPES[last.slice(dot).toLowerCase()];
  if (contentType === undefined)
    return null;
  const base = resolve(root);
  const file = resolve(base, ...segments);
  if (!file.startsWith(base + sep))
    return null;
  return { file, contentType, text: contentType.includes("charset=") };
}

// src/adapters/dashboard/web/respond.ts
var WEB_ROOT = packagePath("src/adapters/dashboard/web");
var APP_PATH = join(WEB_ROOT, "app.html");
var FAVICON_PATH = join(WEB_ROOT, "favicon.svg");
var BRAIN_LIBRARY = join(WEB_ROOT, "shared", "vendor", "three.module.min.js");
var LOCAL_HOST = {
  name: "local",
  base: "/",
  views: "all",
  canAct: true,
  machine: true,
  brain: true,
  errorDetail: true,
  theme: "glow",
  home: "full"
};
var HOSTED_VIEWS = new Set([
  "/api/meta",
  "/api/activity",
  "/api/overview",
  "/api/memories",
  "/api/memories/list",
  "/api/memory",
  "/api/search",
  "/api/mind"
]);
var NO_STORE = { "cache-control": "no-store" };
function json(body, status = 200) {
  return {
    status,
    headers: { "content-type": "application/json; charset=utf-8", ...NO_STORE },
    body: JSON.stringify(body)
  };
}
var BRAIN_ON = `<meta name="counterparts-brain" content="on">`;
var BRAIN_OFF = `<meta name="counterparts-brain" content="off">`;
var HOST_META = `<meta name="counterparts-host" content="local">`;
function withBrainSwitch(page, served) {
  return served ? page : page.replace(BRAIN_ON, BRAIN_OFF);
}
function rebase(text2, base) {
  if (base === "/")
    return text2;
  const b = base.replace(/\/$/, "");
  return text2.replace(/\b(href|src)="\/(?!\/)/g, `$1="${b}/`).replace(/url\("\/(?!\/)/g, `url("${b}/`);
}
function pageFor(raw, host, brainServed) {
  const named = raw.replace(HOST_META, `<meta name="counterparts-host" content="${host.name}">`).replace('<html lang="en" data-theme="glow">', `<html lang="en" data-theme="${host.theme}">`);
  return rebase(withBrainSwitch(named, brainServed && host.brain), host.base);
}
function staticReply(path, host, files, brainServed) {
  if (path === "/" || path === "/index.html") {
    try {
      return {
        status: 200,
        headers: { "content-type": "text/html; charset=utf-8", ...NO_STORE },
        body: pageFor(files.text(APP_PATH), host, brainServed)
      };
    } catch {
      return json({ error: host.errorDetail ? `the dashboard page is missing from the install (${APP_PATH}). Reinstall, or run from a checkout.` : "the dashboard page is missing" }, 500);
    }
  }
  if (path === "/favicon.svg" || path === "/favicon.ico") {
    try {
      return {
        status: 200,
        headers: { "content-type": "image/svg+xml", "cache-control": "public, max-age=86400" },
        body: files.text(FAVICON_PATH)
      };
    } catch {
      return json({ error: `not found: ${path}` }, 404);
    }
  }
  const found = resolveStatic(path, WEB_ROOT);
  if (found === null)
    return null;
  const headers = { "content-type": found.contentType, ...NO_STORE };
  try {
    if (!found.text)
      return { status: 200, headers, body: "", bytes: files.bytes(found.file) };
    const text2 = files.text(found.file);
    return { status: 200, headers, body: found.file.endsWith(".css") ? rebase(text2, host.base) : text2 };
  } catch {
    return json({ error: `not found: ${path}` }, 404);
  }
}
function intParam(url, name, fallback) {
  const raw = url.searchParams.get(name);
  if (raw === null)
    return fallback;
  const parsed = Number.parseInt(raw, 10);
  return Number.isFinite(parsed) ? parsed : fallback;
}
function servesView(host, path) {
  return host.views === "all" || host.views.has(path);
}
function viewReply(url, src, host) {
  const path = url.pathname;
  if (!path.startsWith("/api/") || !servesView(host, path))
    return null;
  try {
    const { source, version } = freshSource(src);
    if (!KEPT_VIEWS.has(path))
      return view(url, path, source, host);
    const reply = keptReply(src, version, `${host.name} ${path}${url.search}`, () => view(url, path, source, host) ?? NOT_A_VIEW);
    return reply === NOT_A_VIEW ? null : reply;
  } catch (err) {
    if (!host.errorDetail)
      return json({ error: "this view could not be read just now" }, 500);
    if (isStoreError(err))
      return json({ error: `${err.code}: ${JSON.stringify(err.detail)}` }, 500);
    return json({ error: err instanceof Error ? err.message : String(err) }, 500);
  }
}
var KEPT_VIEWS = new Set([
  "/api/pulse",
  "/api/overview",
  "/api/memories",
  "/api/memories/list",
  "/api/mind",
  "/api/subjects",
  "/api/subject",
  "/api/tag",
  "/api/people",
  "/api/dreams",
  "/api/flow",
  "/api/node",
  "/api/health",
  "/api/fired",
  "/api/mechanisms",
  "/api/mechanism",
  "/api/activity"
]);
var NOT_A_VIEW = { status: 404, headers: {}, body: "" };
function cap(host, n, max) {
  return host.machine ? n : Math.max(0, Math.min(n, max));
}
function view(url, path, src, host) {
  if (path === "/api/meta") {
    const meta = metaView(src);
    if (host.machine)
      return json(meta);
    const { dir: _dir, ...rest } = meta;
    return json(rest);
  }
  if (path === "/api/pulse")
    return json(pulse(src));
  if (path === "/api/overview") {
    if (host.home === "warm")
      return json(homeView(src));
    const overview = overviewView(src);
    if (host.machine)
      return json(overview);
    const { feed: _feed, ...rest } = overview;
    return json(rest);
  }
  if (path === "/api/memories")
    return json(memoriesView(src, { limit: intParam(url, "limit", 4000) }));
  if (path === "/api/memories/list") {
    const q = url.searchParams;
    return json(memoryListView(src, {
      state: q.get("state"),
      kind: q.get("kind"),
      band: q.get("band"),
      core: q.get("core") === "1",
      journal: q.get("journal") === "1",
      hold: q.get("hold"),
      feeling: q.get("feeling"),
      whose: q.get("whose"),
      feelingCore: q.get("feelingCore"),
      sort: q.get("sort"),
      offset: intParam(url, "offset", 0),
      limit: cap(host, intParam(url, "limit", 50), 200)
    }));
  }
  if (path === "/api/memory") {
    const id = url.searchParams.get("id") ?? "";
    if (id.length === 0)
      return json({ error: "id is required" }, 400);
    return json(memoryDetail(src, id));
  }
  if (path === "/api/search") {
    return json(searchView(src, url.searchParams.get("q") ?? "", cap(host, intParam(url, "limit", 25), 50)));
  }
  if (path === "/api/mind")
    return json(mindView(src));
  if (path === "/api/people")
    return json(peopleView(src));
  if (path === "/api/subjects")
    return json(subjectsView(src));
  if (path === "/api/subject") {
    const id = url.searchParams.get("id") ?? "";
    if (id.length === 0)
      return json({ error: "id is required" }, 400);
    return json(subjectView(src, id));
  }
  if (path === "/api/tag") {
    const tag = url.searchParams.get("tag") ?? "";
    if (tag.trim().length === 0)
      return json({ error: "tag is required" }, 400);
    return json(tagView(src, tag));
  }
  if (path === "/api/dreams")
    return json(dreamsView(src, intParam(url, "limit", DREAM_LIMIT)));
  if (path === "/api/flow")
    return json(flowView(src, intParam(url, "limit", 24)));
  if (path === "/api/node") {
    const nodeKey = url.searchParams.get("key") ?? "";
    const detail = nodeDetail(src, nodeKey, intParam(url, "limit", 8));
    return detail.found ? json(detail) : json({ error: `no such node: ${nodeKey}` }, 404);
  }
  if (path === "/api/health") {
    const { removals: _removals, ...drawn } = healthView(src);
    return json(drawn);
  }
  if (path === "/api/fired")
    return json(firedPanel(src, src.store.today()));
  if (path === "/api/mechanisms")
    return json(mechanismsView(src));
  if (path === "/api/mechanism") {
    const panel = mechanismPanel(src, url.searchParams.get("id") ?? "");
    return panel.found ? json(panel) : json({ error: `no such mechanism: ${panel.id}` }, 404);
  }
  if (path === "/api/activity") {
    const sinceRaw = url.searchParams.get("sinceSeq");
    const opts = {
      limit: cap(host, intParam(url, "limit", 40), 100)
    };
    const name = url.searchParams.get("name");
    if (name !== null && name.length > 0)
      opts.name = name;
    if (sinceRaw !== null)
      opts.sinceSeq = intParam(url, "sinceSeq", 0);
    const activity = activityView(src, opts);
    if (host.machine)
      return json(activity);
    return json({ ...activity, events: [], vocabulary: [] });
  }
  if (path === "/api/event") {
    const seq = intParam(url, "seq", -1);
    if (seq < 0)
      return json({ error: "seq is required" }, 400);
    const detail = eventDetail(src, seq);
    return detail.found ? json(detail) : json({ error: "no event with that seq in the kept window" }, 404);
  }
  return null;
}

// src/adapters/dashboard/web/server.ts
var DEFAULT_PORT = 4747;
var PORT_ENV = "COUNTERPARTS_DASHBOARD_PORT";
function withBrainSwitch2(page, served = existsSync(BRAIN_LIBRARY)) {
  return withBrainSwitch(page, served);
}
var NO_STORE2 = { "cache-control": "no-store" };
var FILES = {
  text: (file) => readFileSync(file, "utf8"),
  bytes: (file) => readFileSync(file)
};
var ALLOWED_HOSTNAMES = new Set(["localhost", "127.0.0.1", "::1", "[::1]"]);
function isAllowedHost(host) {
  if (typeof host !== "string" || host.length === 0)
    return false;
  const match = /^(\[[^\]]+\]|[^:]+)(:\d+)?$/.exec(host.trim());
  if (match === null)
    return false;
  const hostname = (match[1] ?? "").toLowerCase();
  return ALLOWED_HOSTNAMES.has(hostname);
}
var NO_FRAMES = {
  "x-frame-options": "DENY",
  "content-security-policy": "frame-ancestors 'none'"
};
function localPage(reply, token) {
  if (reply.status !== 200 || reply.headers["content-type"]?.startsWith("text/html") !== true)
    return reply;
  const body = token === undefined || !/^[0-9a-f]+$/.test(token) ? reply.body : reply.body.replace(`<meta name="${ACTION_META_NAME}" content="">`, `<meta name="${ACTION_META_NAME}" content="${token}">`);
  return { ...reply, headers: { ...reply.headers, ...NO_FRAMES }, body };
}
function forbiddenHost() {
  return json({ error: "forbidden: this dashboard answers only to localhost, 127.0.0.1 or [::1]" }, 403);
}
function router(url, host, src, opts = {}) {
  if (!isAllowedHost(host))
    return forbiddenHost();
  const path = url.pathname;
  try {
    if (path === ACTION_PREFIX.slice(0, -1) || path.startsWith(ACTION_PREFIX)) {
      return json({ error: "an action is a POST from the dashboard's own page; nothing was done" }, 405);
    }
    if (path === "/brain")
      return { status: 302, headers: { location: "/#home", ...NO_STORE2 }, body: "" };
    if (path === "/api/onboarding")
      return json({ ...onboardingView(src.store), store: storeId(src.store.dir) });
    if (path === "/api/whoami")
      return json({ store: storeId(src.store.dir), version: installedVersion() });
    const viewed = viewReply(url, src, LOCAL_HOST);
    if (viewed !== null)
      return viewed;
    const asset = staticReply(path, LOCAL_HOST, FILES, existsSync(BRAIN_LIBRARY));
    if (asset !== null)
      return localPage(asset, opts.token);
    return json({ error: `not found: ${path}` }, 404);
  } catch (err) {
    if (isStoreError(err))
      return json({ error: `${err.code}: ${JSON.stringify(err.detail)}` }, 500);
    return json({ error: err instanceof Error ? err.message : String(err) }, 500);
  }
}
var upgradePendingPage = (sentence) => `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>counterparts</title>
<style>
:root{color-scheme:dark}
body{margin:0;min-height:100vh;display:grid;place-items:center;background:#04070c;color:#c5cdd8;
  font:17px/1.6 system-ui,-apple-system,"Segoe UI",sans-serif;padding:16px;box-sizing:border-box}
main{max-width:34rem}
h1{font-size:13px;letter-spacing:.35em;text-transform:uppercase;color:#00e5ff;font-weight:600;margin:0 0 18px}
p{margin:0}
</style></head>
<body><main><h1>Counterparts</h1><p>${sentence}</p></main></body></html>
`;
function upgradePendingReply(path, sentence) {
  if (path.startsWith("/api/")) {
    return json({ error: "upgrade-pending", message: sentence }, 503);
  }
  return { status: 200, headers: { "content-type": "text/html; charset=utf-8", ...NO_STORE2 }, body: upgradePendingPage(sentence) };
}
var ACTION_PREFIX = "/api/action/";
function resolvePort(opts) {
  if (opts.port !== undefined)
    return opts.port;
  const fromEnv = Number.parseInt(process.env[PORT_ENV] ?? "", 10);
  return Number.isInteger(fromEnv) && fromEnv >= 0 && fromEnv < 65536 ? fromEnv : DEFAULT_PORT;
}
function startDashboard(opts = {}) {
  const timeZone = (opts.config === undefined ? undefined : zoneOfConfig(opts.config)) ?? (opts.dir === undefined ? undefined : zoneBeside(opts.dir));
  const openOpts = {
    ...opts.dir === undefined ? {} : { dir: opts.dir },
    ...timeZone === undefined ? {} : { timeZone }
  };
  let dashboard;
  try {
    dashboard = Dashboard.open(openOpts);
  } catch (err) {
    if (!upgradePending(err))
      throw err;
    dashboard = null;
  }
  const pendingAtStart = dashboard === null;
  const current = () => {
    if (dashboard !== null)
      return dashboard;
    try {
      dashboard = Dashboard.open(openOpts);
    } catch (err) {
      if (!upgradePending(err))
        throw err;
    }
    return dashboard;
  };
  const dir = dashboard === null ? opts.dir ?? dataDir() : dashboard.store.dir;
  const token = newActionToken();
  const actionContext = {
    dir,
    ...opts.config === undefined ? {} : { config: opts.config }
  };
  let boundPort = 0;
  const server = createServer((req, res) => {
    const method = req.method ?? "GET";
    const rawPath = (req.url ?? "/").split("?")[0] ?? "/";
    if (method === "POST" && rawPath.startsWith(ACTION_PREFIX)) {
      if (dashboard === null) {
        req.resume();
        send(res, 503, { error: "upgrade-pending", message: upgradePendingSentence(dir) });
        return;
      }
      const name = rawPath.slice(ACTION_PREFIX.length);
      const ctx = name === "ask" ? { ...actionContext, ownerName: ownerNameOf(dashboard.source) } : actionContext;
      handleAction(req, res, name, token, boundPort, ctx);
      return;
    }
    let reply;
    if (method !== "GET" && method !== "HEAD") {
      reply = json({ error: `${method} is not something this dashboard answers; nothing was done` }, 405);
      res.writeHead(reply.status, { ...reply.headers, allow: "GET, HEAD" });
      res.end(reply.body);
      return;
    }
    try {
      const url = new URL(req.url ?? "/", "http://localhost");
      const open = current();
      reply = open === null ? isAllowedHost(req.headers.host ?? null) ? upgradePendingReply(url.pathname, upgradePendingSentence(dir)) : forbiddenHost() : router(url, req.headers.host ?? null, open.source, { token });
    } catch (err) {
      reply = {
        status: 500,
        headers: { "content-type": "application/json; charset=utf-8", ...NO_STORE2 },
        body: JSON.stringify({ error: err instanceof Error ? err.message : String(err) })
      };
    }
    res.writeHead(reply.status, reply.headers);
    res.end(reply.bytes ?? reply.body);
  });
  return new Promise((ok, fail) => {
    server.once("error", fail);
    server.listen(resolvePort(opts), "127.0.0.1", () => {
      server.removeListener("error", fail);
      const address = server.address();
      const port = typeof address === "object" && address !== null ? address.port : resolvePort(opts);
      boundPort = port;
      ok({
        port,
        url: `http://127.0.0.1:${port}`,
        dir,
        token,
        server,
        upgradePending: pendingAtStart,
        stop: () => new Promise((done) => {
          server.close(() => {
            dashboard?.close();
            done();
          });
          server.closeAllConnections?.();
        })
      });
    });
  });
}
function ownerNameOf(source) {
  try {
    return ownerNames(source.store)[0] ?? null;
  } catch {
    return null;
  }
}
function header(req, name) {
  const v = req.headers[name];
  if (Array.isArray(v))
    return v.length === 1 ? v[0] ?? null : null;
  return typeof v === "string" ? v : null;
}
function send(res, status, body) {
  res.writeHead(status, { "content-type": "application/json; charset=utf-8", ...NO_STORE2 });
  res.end(JSON.stringify(body));
}
async function handleAction(req, res, name, token, boundPort, ctx) {
  const refused = checkActionRequest({
    method: req.method ?? "",
    host: header(req, "host"),
    origin: header(req, "origin"),
    contentType: header(req, "content-type"),
    token: header(req, ACTION_HEADER_NAME),
    fetchSite: header(req, "sec-fetch-site")
  }, token, boundPort);
  if (refused !== null) {
    req.resume();
    send(res, refused.status, { error: refused.error });
    return;
  }
  let body;
  try {
    body = JSON.parse(await readBody(req));
  } catch (err) {
    const tooBig = err instanceof Error && err.message === "too-large";
    send(res, tooBig ? 413 : 400, {
      error: tooBig ? `an action's body is at most ${String(MAX_BODY_BYTES)} bytes; nothing was done` : "an action's body is JSON; nothing was done"
    });
    return;
  }
  try {
    const result = await runAction(name, body, ctx);
    send(res, result.status, result.body);
  } catch (err) {
    send(res, 500, { error: err instanceof Error ? err.message : String(err) });
  }
}
function readBody(req) {
  return new Promise((ok, fail) => {
    const chunks = [];
    let size = 0;
    let done = false;
    req.on("data", (chunk) => {
      if (done)
        return;
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        done = true;
        req.resume();
        fail(new Error("too-large"));
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => {
      if (done)
        return;
      done = true;
      ok(Buffer.concat(chunks).toString("utf8"));
    });
    req.on("error", (err) => {
      if (done)
        return;
      done = true;
      fail(err);
    });
  });
}
export {
  withBrainSwitch2 as withBrainSwitch,
  startDashboard,
  router,
  isAllowedHost,
  PORT_ENV,
  DEFAULT_PORT,
  BRAIN_LIBRARY,
  ACTION_PREFIX
};
