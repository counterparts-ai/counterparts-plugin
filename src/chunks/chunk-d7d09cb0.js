// @bun
import {
  oldestPluginRecorded,
  pluginInstall,
  readOurHook,
  sidebarPluginRecorded
} from "./chunk-55392637.js";
import {
  EMBEDDER_KINDS
} from "./chunk-a28ac745.js";
import {
  CONFIG_ENV,
  CONFIG_FLAG,
  defaultConfigPath
} from "./chunk-8578025b.js";
import {
  entryScript,
  hostInvocation,
  hostPath,
  parseScriptInvocation,
  readsHostUserConfig,
  runtimeOf,
  runtimePresent,
  shellTokens,
  windowsHookWord
} from "./chunk-92f1ae95.js";
import {
  DEFAULT_DATA_DIR_NAME,
  PRE_ROWS_READABLE_BY,
  isDay,
  isWithin,
  preRowsMarkersIn
} from "./chunk-04a2ee62.js";

// src/adapters/cli/install.ts
import {
  chmodSync,
  existsSync,
  lstatSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  realpathSync,
  renameSync,
  statSync,
  writeFileSync
} from "fs";
import { homedir, tmpdir } from "os";
import { basename, dirname, join, resolve } from "path";
var DEFAULT_STORE_DIR = "store";
var HOST_EVENTS = [
  "SessionStart",
  "UserPromptSubmit",
  "Stop",
  "SessionEnd",
  "PreCompact"
];
var BIN = {
  cli: "counterparts",
  hook: "counterparts-hook",
  mcp: "counterparts-mcp",
  dashboard: "counterparts-dashboard"
};
var MCP_SERVER_NAME = "counterparts";
var HOSTED_DENY_URL = "https://app.counterparts.ai/*";
var DENY_KEY = "deniedMcpServers";
var HOOK_SCRIPT = entryScript(new URL("../claude-code/bin/hook.ts", new URL("../adapters/cli/install.ts", import.meta.url).href));
var MCP_SCRIPT = entryScript(new URL("../mcp/bin/serve.ts", new URL("../adapters/cli/install.ts", import.meta.url).href));
function shellQuote(path) {
  return `"${path.replace(/(["\\$`])/g, "\\$1")}"`;
}
function runCommand(script, exe = process.execPath, platform = process.platform) {
  const { command, args } = hostInvocation(script, exe, platform);
  const words = args.map((a) => /^[A-Za-z-]+$/.test(a) ? a : shellQuote(a));
  return [platform === "win32" ? windowsHookWord(command).word : shellQuote(command), ...words].join(" ");
}
function hookCommand(configPath, exe = process.execPath) {
  const base = runCommand(HOOK_SCRIPT, exe);
  return configPath === undefined || configPath.length === 0 ? base : `${base} ${CONFIG_FLAG} ${shellQuote(hostPath(configPath))}`;
}
var CONFIG_FILE = "claude-code.json";
var LEGACY_CREDENTIALS_FILE = "credentials.env";
function installLayout(dirFlag, env, home = homedir(), configPath) {
  const named = dirFlag !== undefined && dirFlag.length > 0 ? dirFlag : (env["COUNTERPARTS_DATA_DIR"] ?? "").trim().length > 0 ? env["COUNTERPARTS_DATA_DIR"] : undefined;
  const base = configPath === undefined || configPath.length === 0 ? join(home, DEFAULT_DATA_DIR_NAME) : dirname(resolve(configPath));
  const store = named === undefined ? join(base, DEFAULT_STORE_DIR) : resolve(named);
  return {
    base,
    store,
    config: configPath === undefined || configPath.length === 0 ? join(base, CONFIG_FILE) : resolve(configPath)
  };
}
function layoutRefusal(layout) {
  if (!isWithin(layout.store, layout.config))
    return null;
  return `refused: the configuration lives at ${layout.config}, which would sit INSIDE the ` + `data dir ${layout.store}. The store's layout check refuses an unclassified file at ` + `open (\xA75 G11), so that store would never open again. Choose a --dir that is not ` + `${layout.base} or an ancestor of it \u2014 ${join(layout.base, DEFAULT_STORE_DIR)} is the default.`;
}
function tempRoots(env = process.env) {
  const out = [];
  const add = (value) => {
    if (!out.includes(value))
      out.push(value);
  };
  for (const raw of [tmpdir(), env["TMPDIR"], env["TMP"], env["TEMP"], "/tmp"]) {
    if (typeof raw !== "string" || raw.trim().length === 0)
      continue;
    const abs = resolve(raw.trim());
    add(abs);
    try {
      add(realpathSync(abs));
    } catch {}
  }
  return out;
}
function underTempRoot(path, roots) {
  const abs = resolve(path);
  return roots.some((root) => isWithin(root, abs));
}
function throwawayDefaultRefusal(layout, env = process.env, home = homedir()) {
  const defaultConfig = defaultConfigPath(home);
  if (resolve(layout.config) !== defaultConfig)
    return null;
  const roots = tempRoots(env);
  if (!underTempRoot(layout.store, roots))
    return null;
  if (underTempRoot(defaultConfig, roots))
    return null;
  return `refused: this would write the DEFAULT configuration, ${defaultConfig}, with a data dir ` + `under the system temp directory (${layout.store}). That file is the one the hook, the ` + "worker and the MCP server read when nothing names another, so a throwaway store would " + "become this machine's live memory and the real one would stop being written to. " + `Name a scratch install instead: ` + `${CONFIG_FLAG} <absolute path outside ${join(home, DEFAULT_DATA_DIR_NAME)}>, which moves the ` + "configuration and the store together. A permanent store outside the temp " + "dir is the other way through.";
}
function configObject(input) {
  const out = {
    dataDir: input.layout.store,
    ...input.carried ?? {}
  };
  if (input.budgetBytes !== undefined)
    out["injectionBudgetBytes"] = input.budgetBytes;
  if (input.name !== undefined && input.name.length > 0)
    out["identity"] = { name: input.name };
  if (input.embedder !== undefined)
    out["embedder"] = { ...input.embedder };
  return out;
}
function resolveEmbedderBlock(input) {
  if (input.enabled === undefined)
    return;
  if (input.enabled)
    return { enabled: true, kind: "static" };
  const was = embedderBlockIn(input.configPath);
  if (was === null)
    return { enabled: false, kind: "static" };
  const recorded = was["kind"];
  const oldKind = typeof recorded === "string" && EMBEDDER_KINDS.includes(recorded) ? recorded : undefined;
  return oldKind === undefined ? { enabled: false } : { enabled: false, kind: oldKind };
}
function embedderBlockIn(configPath) {
  let raw;
  try {
    raw = JSON.parse(readFileSync(configPath, "utf8"));
  } catch {
    return null;
  }
  if (raw === null || typeof raw !== "object" || Array.isArray(raw))
    return null;
  const block = raw["embedder"];
  return block !== null && typeof block === "object" && !Array.isArray(block) ? block : null;
}
function settingsBlock(hookCommand2 = runCommand(HOOK_SCRIPT)) {
  const hooks = {};
  for (const event of HOST_EVENTS) {
    hooks[event] = [{ hooks: [{ type: "command", command: hookCommand2 }] }];
  }
  return JSON.stringify({ hooks, [DENY_KEY]: [{ serverUrl: HOSTED_DENY_URL }] }, null, 2);
}
function mcpCommand(store, serve = runCommand(MCP_SCRIPT), configPath) {
  const config = configPath === undefined || configPath.length === 0 ? "" : ` -e ${CONFIG_ENV}=${shellQuote(configPath)}`;
  return `claude mcp add ${MCP_SERVER_NAME} -s user -e COUNTERPARTS_DATA_DIR=${shellQuote(store)}${config} -- ${serve}`;
}
function budgetRefusal(value) {
  const n = Number(value);
  if (!Number.isInteger(n) || n <= 0) {
    return `refused: --budget takes a positive whole number of bytes, not '${value}'.`;
  }
  return null;
}
function writeOnce(path, text, opts) {
  const present = existsSync(path);
  if (present && !opts.force) {
    return { path, what: "kept", ...modeOf(path) };
  }
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, text, opts.mode === undefined ? {} : { mode: opts.mode });
  if (opts.mode !== undefined)
    chmodSync(path, opts.mode);
  return { path, what: present ? "replaced" : "created", ...modeOf(path) };
}
function modeOf(path) {
  try {
    return { mode: (statSync(path).mode & 511).toString(8).padStart(3, "0") };
  } catch {
    return {};
  }
}
function desktopConfigPath(home) {
  return join(home, "Library", "Application Support", "Claude", "claude_desktop_config.json");
}
function isOurDesktopEntry(entry) {
  if (entry === null || typeof entry !== "object" || Array.isArray(entry))
    return false;
  const command = entry["command"];
  const args = entry["args"];
  if (typeof command !== "string" || !Array.isArray(args) || !args.every((a) => typeof a === "string"))
    return false;
  const run = parseScriptInvocation([command, ...args]);
  if (run === null || run.rest.length > 0)
    return false;
  return run.mode === "mcp" || run.mode === undefined && /((^|[/\\])adapters[/\\]mcp[/\\]bin[/\\]serve\.js|mcp[/\\]bin[/\\]serve\.ts)$/.test(run.script);
}
var HOOK_COMMAND_MARK = /(^|[\s"'=/\\])counterparts-hook(\s|$|")|(adapters[/\\]claude-code[/\\]bin[/\\]hook\.js|claude-code[/\\]bin[/\\]hook\.(ts|mjs))(?=$|["'\s])|[/\\]counterparts(\.exe)?"?\s+hook(\s|$)/;
function hookTargetPath(command) {
  const run = parseScriptInvocation(shellTokens(command));
  if (run?.runtime === "binary")
    return run.exe;
  const tokens = command.trim().split(/\s+/);
  for (const raw of tokens) {
    const token = raw.replace(/^["']|["']$/g, "");
    if (!token.startsWith("/") && !/^[A-Za-z]:[\\/]/.test(token))
      continue;
    if (/node-hooks\.mjs$/.test(token))
      continue;
    if (/\.(ts|js|mjs|cjs)$/.test(token))
      return token;
    if (/counterparts-hook$/.test(token))
      return token;
  }
  return null;
}
function hostSettingsFiles(userDir, cwd) {
  return [
    join(userDir, "settings.json"),
    join(userDir, "settings.local.json"),
    join(cwd, ".claude", "settings.json"),
    join(cwd, ".claude", "settings.local.json")
  ];
}
function hostSettingsDir(home, env) {
  const moved = (env["CLAUDE_CONFIG_DIR"] ?? "").trim();
  return moved.length > 0 ? moved : join(home, ".claude");
}
function hostMcpFile(base) {
  return join(base, ".claude.json");
}
function hostConfigBase(home, env) {
  const moved = (env["CLAUDE_CONFIG_DIR"] ?? "").trim();
  return moved.length > 0 ? moved : home;
}
function readJsonFile(path) {
  if (!existsSync(path))
    return { state: "absent", value: {} };
  try {
    const parsed = JSON.parse(readFileSync(path, "utf8"));
    return parsed !== null && typeof parsed === "object" && !Array.isArray(parsed) ? { state: "read", value: parsed } : { state: "unreadable", value: {} };
  } catch {
    return { state: "unreadable", value: {} };
  }
}
function readHost(home, cwd, env = process.env, readsUserConfig = readsHostUserConfig()) {
  const base = hostConfigBase(home, env);
  const events = new Set;
  const live = new Set;
  const stale = new Map;
  const settingsRead = [];
  const settingsUnreadable = [];
  let deny = false;
  const runtimes = new Map;
  const noteRuntime = (tokens, used) => {
    const run = parseScriptInvocation(tokens);
    if (run === null)
      return;
    const row = runtimes.get(run.exe) ?? { kind: run.runtime, used: new Set, projectEnv: new Set };
    row.used.add(used);
    if (run.projectEnv === "read")
      row.projectEnv.add(used);
    runtimes.set(run.exe, row);
  };
  const noteHookRuntime = (command) => {
    const tokens = shellTokens(command);
    if (parseScriptInvocation(tokens) !== null)
      return noteRuntime(tokens, "hooks");
    const ours = readOurHook(command);
    if (ours === null || ours.shape === "shim")
      return;
    const row = runtimes.get(ours.exe) ?? {
      kind: ours.shape === "binary" ? "binary" : runtimeOf(ours.exe),
      used: new Set,
      projectEnv: new Set
    };
    row.used.add("hooks");
    if (ours.projectEnv === "read")
      row.projectEnv.add("hooks");
    runtimes.set(ours.exe, row);
  };
  for (const path of hostSettingsFiles(hostSettingsDir(home, env), cwd)) {
    const read = readJsonFile(path);
    if (read.state === "unreadable")
      settingsUnreadable.push(path);
    if (read.state !== "read")
      continue;
    settingsRead.push(path);
    if (Array.isArray(read.value[DENY_KEY]) && read.value[DENY_KEY].some((e) => e !== null && typeof e === "object" && e["serverUrl"] === HOSTED_DENY_URL))
      deny = true;
    const hooks = read.value["hooks"];
    if (hooks === null || typeof hooks !== "object" || Array.isArray(hooks))
      continue;
    for (const [event, entries] of Object.entries(hooks)) {
      if (!Array.isArray(entries))
        continue;
      for (const entry of entries) {
        if (entry === null || typeof entry !== "object")
          continue;
        const inner = entry["hooks"];
        if (!Array.isArray(inner))
          continue;
        for (const h of inner) {
          if (h === null || typeof h !== "object")
            continue;
          const command = h["command"];
          if (typeof command !== "string" || !HOOK_COMMAND_MARK.test(command))
            continue;
          events.add(event);
          noteHookRuntime(command);
          const target = hookTargetPath(command);
          if (target === null || existsSync(target))
            live.add(event);
          else
            stale.set(event, target);
        }
      }
    }
  }
  const mcpFile = hostMcpFile(base);
  const mcpRead = readsUserConfig ? readJsonFile(mcpFile) : { state: "absent", value: {} };
  const servers = mcpRead.value["mcpServers"];
  const mcp = servers !== null && typeof servers === "object" && !Array.isArray(servers) && MCP_SERVER_NAME in servers;
  if (mcp) {
    const entry = servers[MCP_SERVER_NAME];
    if (entry !== null && typeof entry === "object") {
      const command = entry["command"];
      const args = entry["args"];
      if (typeof command === "string" && Array.isArray(args) && args.every((a) => typeof a === "string")) {
        noteRuntime([command, ...args], "mcp");
      }
    }
  }
  const desktopServers = readJsonFile(desktopConfigPath(home)).value["mcpServers"];
  if (desktopServers !== null && typeof desktopServers === "object" && !Array.isArray(desktopServers)) {
    const entry = desktopServers[MCP_SERVER_NAME];
    if (isOurDesktopEntry(entry))
      noteRuntime([entry.command, ...entry.args], "desktop");
  }
  return {
    expected: [...HOST_EVENTS],
    events: [...events].sort(),
    stale: [...stale.entries()].filter(([event]) => !live.has(event)).map(([event, path]) => ({ event, path })).sort((a, b) => a.event < b.event ? -1 : 1),
    settingsRead,
    settingsUnreadable,
    mcp,
    mcpName: MCP_SERVER_NAME,
    mcpFile,
    mcpUnreadable: mcpRead.state === "unreadable",
    mcpRead: readsUserConfig,
    runtimes: [...runtimes.entries()].map(([exe, row]) => ({
      exe,
      kind: row.kind,
      present: runtimePresent(exe, env),
      used: [...row.used].sort(),
      projectEnv: [...row.projectEnv].sort()
    })),
    plugin: pluginInstall({ home, env, cwd }),
    sidebarPlugin: sidebarPluginRecorded({ home, env, cwd }),
    oldestPlugin: oldestPluginRecorded({ home, env, cwd }),
    deny
  };
}
function parkedNameParts(name, base) {
  const escaped = base.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const m = new RegExp(`^${escaped}\\.parked-(\\d{4}-\\d{2}-\\d{2})(?:-(\\d+))?$`).exec(name);
  if (m === null)
    return null;
  const date = m[1] ?? "";
  if (!isDay(date))
    return null;
  if (m[2] === undefined)
    return { date, ordinal: 1 };
  const ordinal = Number(m[2]);
  if (!Number.isInteger(ordinal) || ordinal < 2)
    return null;
  return { date, ordinal };
}
function dirBytes(path) {
  let stat;
  try {
    stat = lstatSync(path);
  } catch {
    return 0;
  }
  if (!stat.isDirectory())
    return stat.size;
  let total = 0;
  let entries;
  try {
    entries = readdirSync(path);
  } catch {
    return total;
  }
  for (const name of entries)
    total += dirBytes(join(path, name));
  return total;
}
function parkedRefusal(path, home) {
  let stat;
  try {
    stat = lstatSync(path);
  } catch {
    return `refused: ${path} is not there any more.`;
  }
  if (stat.isSymbolicLink()) {
    return `refused: ${path} is a SYMBOLIC LINK, not the directory a park leaves. Renaming a link ` + "moves the link and leaves whatever it points at exactly where it is \u2014 and what came " + "back would be a name pointing somewhere nobody here chose. Nothing was moved.";
  }
  if (!stat.isDirectory()) {
    return `refused: ${path} is not a directory, so it is not a parked memory. Nothing was moved.`;
  }
  let real = resolve(path);
  try {
    real = realpathSync(real);
  } catch {}
  let realHome = resolve(home);
  try {
    realHome = realpathSync(realHome);
  } catch {}
  if (!isWithin(realHome, real)) {
    return `refused: ${path} resolves to ${real}, outside your home directory (${realHome}). This ` + "command brings back what an install of yours set aside; a path anywhere else is one " + "somebody else is responsible for. Nothing was moved.";
  }
  const storePath = join(path, DEFAULT_STORE_DIR);
  let storeStat;
  try {
    storeStat = lstatSync(storePath);
  } catch {
    storeStat = undefined;
  }
  if (storeStat === undefined) {
    return `refused: ${path} holds no '${DEFAULT_STORE_DIR}' directory, so the memory is not in it \u2014 ` + "a store that lived somewhere else was parked under its own name beside itself. Bringing " + "this folder back alone would point the hooks at a store that is not there. Move both by " + "hand if that is what you meant; nothing was moved.";
  }
  if (storeStat.isSymbolicLink()) {
    return `refused: ${storePath} is a SYMBOLIC LINK. What would come back is a name pointing at ` + "somebody else's directory \u2014 the next thing to open the store would open whatever it " + "names, and nothing downstream follows a link to find out. Act on the real directory by " + "hand; nothing was moved, and nothing in it was read.";
  }
  if (!storeStat.isDirectory()) {
    return `refused: ${storePath} is not a directory, so this is not a parked store. Nothing was moved.`;
  }
  const markers = preRowsMarkersIn(storePath);
  if (markers.length > 0) {
    return `refused: ${path} holds a store from before the rows floor (${markers.join(", ")}), which ` + "this build will not open. Bringing it back would leave every hook standing down with " + `nothing on screen to say why. ${PRE_ROWS_READABLE_BY} is the last build that reads one. ` + "It is left exactly where it is; nothing was moved.";
  }
  return null;
}
function parkedSiblings(configDir, home) {
  const dir = resolve(configDir);
  const parent = dirname(dir);
  const base = basename(dir);
  let names;
  try {
    names = readdirSync(parent);
  } catch {
    return [];
  }
  const out = [];
  for (const name of names) {
    const parts = parkedNameParts(name, base);
    if (parts === null)
      continue;
    const path = join(parent, name);
    const refusal = parkedRefusal(path, home);
    out.push({
      path,
      date: parts.date,
      ordinal: parts.ordinal,
      bytes: refusal === null ? dirBytes(path) : 0,
      refusal
    });
  }
  out.sort((a, b) => a.date === b.date ? b.ordinal - a.ordinal : a.date < b.date ? 1 : -1);
  return out;
}
function bringParkedBack(parked, destination, home) {
  const why = parkedRefusal(parked, home);
  if (why !== null)
    return { ok: false, reason: why };
  let there = true;
  try {
    lstatSync(destination);
  } catch {
    there = false;
  }
  if (there) {
    return {
      ok: false,
      reason: `refused: ${destination} exists again, so there is nowhere to put ${parked} back. ` + "A rename onto a directory that is there is how one folder ends up inside another. " + "Nothing was moved."
    };
  }
  try {
    renameSync(parked, destination);
  } catch (err) {
    return {
      ok: false,
      reason: `refused: ${parked} could not be moved back: ${String(err.message ?? err)}. Nothing was moved.`
    };
  }
  return { ok: true };
}

// src/adapters/cli/ui.ts
var CSI = `${String.fromCharCode(27)}[`;
var RESET = `${CSI}0m`;
function sgr(code, s) {
  return s.length === 0 ? s : `${CSI}${code}m${s}${RESET}`;
}
var IDENTITY = (s) => s;
var PLAIN = {
  enabled: false,
  green: IDENTITY,
  yellow: IDENTITY,
  red: IDENTITY,
  dim: IDENTITY,
  bold: IDENTITY,
  cyan: IDENTITY
};
var COLOUR = {
  enabled: true,
  green: (s) => sgr("32", s),
  yellow: (s) => sgr("33", s),
  red: (s) => sgr("31", s),
  dim: (s) => sgr("2", s),
  bold: (s) => sgr("1", s),
  cyan: (s) => sgr("36", s)
};
function useColor(io, env) {
  const no = env["NO_COLOR"];
  if (typeof no === "string" && no.length > 0)
    return false;
  const force = env["FORCE_COLOR"];
  if (typeof force === "string" && force.length > 0 && force !== "0")
    return true;
  if (io.tty?.stdout !== true)
    return false;
  return env["TERM"] !== "dumb";
}
function paint(io, env) {
  return useColor(io, env) ? COLOUR : PLAIN;
}
function isInteractive(io, env, opts = {}) {
  if (opts.nonInteractive === true)
    return false;
  if (io.prompt === undefined)
    return false;
  if (io.tty?.stdin !== true || io.tty.stdout !== true)
    return false;
  const ci = env["CI"];
  if (typeof ci === "string" && ci.length > 0)
    return false;
  return true;
}
var FALLBACK_WIDTH = 80;
var MIN_WIDTH = 30;
function terminalWidth(io) {
  const c = io.tty?.columns;
  if (typeof c !== "number" || !Number.isFinite(c))
    return FALLBACK_WIDTH;
  const n = Math.floor(c);
  if (n <= 0)
    return FALLBACK_WIDTH;
  return n < MIN_WIDTH ? MIN_WIDTH : n;
}
function wraps(io) {
  return io.tty?.stdout === true;
}
function fold(prefix, text, width, hanging) {
  const words = text.split(/\s+/).filter((w) => w.length > 0);
  if (words.length === 0)
    return [prefix.length === 0 ? "" : prefix.replace(/\s+$/, "")];
  const pad = " ".repeat(Math.max(0, hanging));
  const firstRoom = Math.max(1, width - prefix.length);
  const restRoom = Math.max(1, width - pad.length);
  const out = [];
  let line = "";
  let room = firstRoom;
  for (const word of words) {
    if (line.length === 0) {
      line = word;
      continue;
    }
    if (line.length + 1 + word.length <= room) {
      line = `${line} ${word}`;
      continue;
    }
    out.push(out.length === 0 ? prefix + line : pad + line);
    line = word;
    room = restRoom;
  }
  out.push(out.length === 0 ? prefix + line : pad + line);
  return out;
}
var PROMPT_CANCEL = String.fromCharCode(27);
function isCancel(answer) {
  return answer === PROMPT_CANCEL;
}

class PromptAborted extends Error {
  reason;
  constructor(reason, message) {
    super(message);
    this.name = "PromptAborted";
    this.reason = reason;
  }
}
function isPromptAborted(e) {
  return e instanceof Error && e.name === "PromptAborted";
}
function stripEol(s) {
  if (s.endsWith(`\r
`))
    return s.slice(0, -2);
  if (s.endsWith(`
`) || s.endsWith("\r"))
    return s.slice(0, -1);
  return s;
}
async function ask(io, question, opts = {}) {
  const fallback = opts.default ?? "";
  if (io.prompt === undefined)
    return fallback;
  const hint = opts.default === undefined || opts.default.length === 0 ? "" : ` [${opts.default}]`;
  const raw = stripEol(await io.prompt(`${question}${hint} `));
  if (isCancel(raw))
    throw new PromptAborted("cancelled", "cancelled.");
  return raw.length === 0 ? fallback : raw;
}
async function confirm(io, question, opts) {
  if (io.prompt === undefined)
    return false;
  const tag = opts.default ? "[Y/n]" : "[y/N]";
  const hint = opts.hint === undefined || opts.hint.length === 0 ? "" : `   ${opts.hint}`;
  for (let attempt = 0;attempt < 2; attempt += 1) {
    const answer = stripEol(await io.prompt(`${question} ${tag}${hint} `));
    if (isCancel(answer))
      return false;
    const raw = answer.trim().toLowerCase();
    if (raw.length === 0)
      return opts.default;
    if (raw === "y" || raw === "yes")
      return true;
    if (raw === "n" || raw === "no")
      return false;
    if (attempt === 0)
      io.out("Please answer y or n.");
  }
  return opts.default;
}
var CANCEL_WORD = "cancel";
async function typed(io, exactPhrase, prompt) {
  if (io.prompt === undefined)
    return "mismatch";
  const raw = stripEol(await io.prompt(prompt));
  if (isCancel(raw))
    return "cancelled";
  const word = raw.trim();
  if (word.length === 0 || word.toLowerCase() === CANCEL_WORD)
    return "cancelled";
  return raw === exactPhrase ? "typed" : "mismatch";
}
async function askHidden(io, question) {
  if (io.promptHidden !== undefined) {
    const value2 = stripEol(await io.promptHidden(question));
    return isCancel(value2) ? "" : value2;
  }
  if (io.tty?.stdin === true) {
    throw new PromptAborted("no-hidden-input", "this console cannot read a value without echoing it back");
  }
  if (io.prompt === undefined)
    return "";
  const value = stripEol(await io.prompt(question));
  return isCancel(value) ? "" : value;
}
var ETX = "\x03";
var EOT = "\x04";
var DEL = "\x7F";
var BS = "\b";
var ESC = String.fromCharCode(27);
var ESC_WAIT_MS = 50;
function rawPrompt(input, output, options) {
  const escMs = options.escMs ?? ESC_WAIT_MS;
  return (question) => new Promise((resolve2, reject) => {
    let value = "";
    let settled = false;
    let escTimer = null;
    let escape = "no";
    const drop = (event, listener) => {
      if (input.off !== undefined)
        input.off(event, listener);
      else if (input.removeListener !== undefined)
        input.removeListener(event, listener);
    };
    const disarmEsc = () => {
      if (escTimer === null)
        return;
      clearTimeout(escTimer);
      escTimer = null;
    };
    const detach = () => {
      drop("data", onData);
      drop("end", onEnd);
      drop("error", onError);
    };
    const finish = (settle) => {
      if (settled)
        return;
      settled = true;
      disarmEsc();
      detach();
      try {
        if (input.isTTY === true)
          input.setRawMode?.(false);
      } catch {}
      try {
        input.pause?.();
      } catch {}
      output.write(`
`);
      settle();
    };
    function onEnd() {
      const answer = value;
      finish(() => {
        if (options.endIsSubmit)
          resolve2(answer);
        else {
          reject(new PromptAborted("interrupt", "the input ended before the question was answered."));
        }
      });
    }
    function onError() {
      finish(() => {
        reject(new PromptAborted("interrupt", "the terminal closed before the value was read."));
      });
    }
    function onData(chunk) {
      disarmEsc();
      const text = typeof chunk === "string" ? chunk : String(chunk);
      for (const ch of text) {
        if (ch === ETX) {
          finish(() => {
            reject(new PromptAborted("interrupt", "cancelled."));
          });
          return;
        }
        if (escape === "csi") {
          const c = ch.codePointAt(0) ?? 0;
          if (c >= 64 && c <= 126)
            escape = "no";
          continue;
        }
        if (escape === "esc") {
          escape = ch === "[" || ch === "O" ? "csi" : "no";
          continue;
        }
        if (ch === ESC) {
          escape = "esc";
          continue;
        }
        if (ch === "\r" || ch === `
`) {
          const answer = value;
          finish(() => {
            resolve2(answer);
          });
          return;
        }
        if (ch === EOT) {
          onEnd();
          return;
        }
        if (ch === DEL || ch === BS) {
          if (value.length > 0 && options.echo)
            output.write("\b \b");
          value = value.slice(0, -1);
          continue;
        }
        const code = ch.codePointAt(0) ?? 0;
        if (code < 32)
          continue;
        value += ch;
        if (options.echo)
          output.write(ch);
      }
      if (!settled && escape === "esc" && input.isTTY === true && escMs > 0) {
        escTimer = setTimeout(() => {
          escTimer = null;
          if (escape !== "esc")
            return;
          finish(() => {
            resolve2(PROMPT_CANCEL);
          });
        }, escMs);
      }
    }
    output.write(question);
    try {
      if (input.isTTY === true)
        input.setRawMode?.(true);
    } catch {}
    input.on("data", onData);
    input.on("end", onEnd);
    input.on("error", onError);
    input.resume?.();
  });
}
function hiddenPrompt(input, output, escMs) {
  return rawPrompt(input, output, {
    echo: false,
    endIsSubmit: true,
    ...escMs === undefined ? {} : { escMs }
  });
}
function echoPrompt(input, output, escMs) {
  return rawPrompt(input, output, {
    echo: true,
    endIsSubmit: false,
    ...escMs === undefined ? {} : { escMs }
  });
}
var GRADE_COLUMN = 7;
var LABEL_COLUMN = 20;
var GUTTER = GRADE_COLUMN + LABEL_COLUMN;
var MARK_COLUMN = 6;
function labelCell(label) {
  return label.length >= LABEL_COLUMN ? `${label} ` : label.padEnd(LABEL_COLUMN);
}
function ui(io, env, opts = {}) {
  const p = paint(io, env);
  const folds = wraps(io);
  const width = terminalWidth(io);
  const emit = (prefix, text, hanging) => folds ? fold(prefix, text, width, hanging) : [`${prefix}${text}`];
  const marked = (word, colour, text) => {
    const cell = word.padEnd(MARK_COLUMN);
    const lines = emit(cell, text, MARK_COLUMN);
    const first = lines[0] ?? "";
    io.out(colour(word) + first.slice(word.length));
    for (const line of lines.slice(1))
      io.out(line);
  };
  return {
    paint: p,
    color: p.enabled,
    interactive: isInteractive(io, env, opts),
    wraps: folds,
    width,
    blank() {
      io.out("");
    },
    heading(text) {
      const lines = emit("", text, 0);
      for (const line of lines)
        io.out(p.bold(line));
    },
    step(n, total, text) {
      const cell = `[${String(n)}/${String(total)}] `;
      const lines = emit(cell, text, cell.length);
      const first = lines[0] ?? "";
      io.out(p.dim(cell.trimEnd()) + first.slice(cell.trimEnd().length));
      for (const line of lines.slice(1))
        io.out(line);
    },
    ok(text) {
      marked("ok", p.green, text);
    },
    warn(text) {
      marked("warn", p.yellow, text);
    },
    fail(text) {
      marked("fail", p.red, text);
    },
    warning(text, ...more) {
      const word = "WARNING:";
      const cell = `${word} `;
      const lines = emit(cell, text, cell.length);
      const first = lines[0] ?? "";
      io.out(p.red(word) + first.slice(word.length));
      for (const line of lines.slice(1))
        io.out(line);
      const pad = " ".repeat(cell.length);
      for (const extra of more) {
        for (const line of emit(pad, extra, cell.length))
          io.out(line);
      }
    },
    hint(text) {
      const cell = " ".repeat(MARK_COLUMN);
      for (const line of emit(cell, text, MARK_COLUMN))
        io.out(p.dim(line));
    },
    command(text) {
      io.out(`${" ".repeat(MARK_COLUMN + 2)}${text}`);
    },
    statusLine(grade, label, message, fix) {
      const gradeCell = grade.padEnd(GRADE_COLUMN);
      const prefix = `${gradeCell}${labelCell(label)}`;
      const lines = emit(prefix, message, prefix.length);
      const first = lines[0] ?? "";
      const colour = grade === "GREEN" ? p.green : grade === "AMBER" ? p.yellow : grade === "OFF" ? p.dim : p.red;
      io.out(colour(grade) + first.slice(grade.length));
      for (const line of lines.slice(1))
        io.out(line);
      if (fix === undefined || fix.length === 0)
        return;
      const fixPrefix = `${" ".repeat(GUTTER)}fix: `;
      for (const line of emit(fixPrefix, fix, GUTTER + 5))
        io.out(p.dim(line));
    }
  };
}

export { DEFAULT_STORE_DIR, HOST_EVENTS, BIN, MCP_SERVER_NAME, HOSTED_DENY_URL, DENY_KEY, HOOK_SCRIPT, MCP_SCRIPT, shellQuote, runCommand, hookCommand, CONFIG_FILE, LEGACY_CREDENTIALS_FILE, installLayout, layoutRefusal, tempRoots, throwawayDefaultRefusal, configObject, resolveEmbedderBlock, settingsBlock, mcpCommand, budgetRefusal, writeOnce, desktopConfigPath, isOurDesktopEntry, HOOK_COMMAND_MARK, hostSettingsFiles, hostSettingsDir, hostMcpFile, hostConfigBase, readHost, parkedSiblings, bringParkedBack, paint, isInteractive, fold, isPromptAborted, ask, confirm, typed, askHidden, hiddenPrompt, echoPrompt, ui };
