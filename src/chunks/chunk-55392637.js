// @bun
import {
  withHostUmask
} from "./chunk-7a44e632.js";
import {
  CONFIG_FLAG,
  implicitConfigRefusal
} from "./chunk-8578025b.js";
import {
  NEW_INSTALL_DREAMING_LINE_PLUGIN
} from "./chunk-ba607c3a.js";
import {
  BINARY,
  BUN_CONFIG_PREFIX,
  BUN_NO_ENV_FILE,
  CLI_SCRIPT,
  isBinaryName,
  parseScriptInvocation,
  readsHostUserConfig,
  runtimeOf,
  runtimePresent,
  scriptArgs,
  shellTokens
} from "./chunk-92f1ae95.js";

// src/adapters/host-wiring.ts
import { existsSync, readFileSync } from "fs";
import { isAbsolute, join, resolve } from "path";
var NPM_MCP_NAME = "counterparts";
var SHELL_OPERATOR = /&&|\|\||;|\||>|<|`|\$\(/;
function isOurHookCommand(command) {
  if (SHELL_OPERATOR.test(command))
    return false;
  const tokens = shellTokens(command);
  if (tokens.length === 0)
    return false;
  const tail = (from) => {
    const rest = tokens.slice(from);
    if (rest.length === 0)
      return true;
    return rest.length === 2 && rest[0] === CONFIG_FLAG && (rest[1] ?? "").length > 0;
  };
  const first = tokens[0] ?? "";
  if (/(^|[/\\])counterparts-hook$/.test(first))
    return tail(1);
  const run = parseScriptInvocation(tokens);
  if (run !== null && (run.mode === "hook" || run.mode === undefined && /((^|[/\\])adapters[/\\]claude-code[/\\]bin[/\\]hook\.js|claude-code[/\\]bin[/\\]hook\.ts)$/.test(run.script))) {
    return tail(tokens.length - run.rest.length);
  }
  return false;
}
var HOOK_ENTRY = /(^|[/\\])adapters[/\\]claude-code[/\\]bin[/\\]hook\.(ts|mjs|js)$/;
function readOurHook(command) {
  if (SHELL_OPERATOR.test(command))
    return null;
  const tokens = shellTokens(command);
  const exe = tokens[0] ?? "";
  if (exe.length === 0)
    return null;
  if (/(^|[/\\])counterparts-hook$/.test(exe))
    return { shape: "shim", exe, script: exe, projectEnv: "ignored" };
  let at = 1;
  const isFlag = (t) => t !== undefined && t.length > 1 && t.startsWith("-");
  if (isBinaryName(exe)) {
    while (isFlag(tokens[at]))
      at += 1;
    return tokens[at] === "hook" ? { shape: "binary", exe, script: exe, projectEnv: "ignored" } : null;
  }
  let ran = false;
  let noEnvFile = false;
  let ownConfig = false;
  for (;at < tokens.length; at += 1) {
    const t = tokens[at] ?? "";
    if (isFlag(t)) {
      if (t === BUN_NO_ENV_FILE)
        noEnvFile = true;
      if (t.startsWith(BUN_CONFIG_PREFIX) && t.length > BUN_CONFIG_PREFIX.length)
        ownConfig = true;
      if (t === "--import")
        at += 1;
      continue;
    }
    if (t === "run" && !ran) {
      ran = true;
      continue;
    }
    if (!HOOK_ENTRY.test(t))
      return null;
    const projectEnv = runtimeOf(exe) === "node" || noEnvFile && ownConfig ? "ignored" : "read";
    return { shape: "script", exe, script: t, projectEnv };
  }
  return null;
}
function claudeUserFiles(home, env) {
  const moved = (env["CLAUDE_CONFIG_DIR"] ?? "").trim();
  return moved.length > 0 ? { settings: join(moved, "settings.json"), globalConfig: join(moved, ".claude.json") } : { settings: join(home, ".claude", "settings.json"), globalConfig: join(home, ".claude.json") };
}
function isRecord(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
function readObject(path) {
  if (!existsSync(path))
    return null;
  try {
    const value = JSON.parse(readFileSync(path, "utf8"));
    return isRecord(value) ? value : null;
  } catch {
    return null;
  }
}
function expandHome(path, env) {
  const home = (env["HOME"] ?? env["USERPROFILE"] ?? "").trim();
  if (home.length === 0)
    return path;
  const m = /^(~|\$HOME|\$\{HOME\})(?=[/\\])/.exec(path);
  return m === null ? path : `${home}${path.slice(m[0].length)}`;
}
function hookCommandLive(command, env) {
  const ours = readOurHook(command);
  if (ours === null)
    return false;
  const exe = expandHome(ours.exe, env);
  if (ours.shape !== "script")
    return runtimePresent(exe, env);
  return runtimePresent(exe, env) && existsSync(expandHome(ours.script, env));
}
function hooksIn(file, settings, env) {
  if (settings === null)
    return [];
  const hooks = settings["hooks"];
  if (!isRecord(hooks))
    return [];
  const out = [];
  for (const [event, groups] of Object.entries(hooks)) {
    if (!Array.isArray(groups))
      continue;
    for (const group of groups) {
      if (!isRecord(group) || !Array.isArray(group["hooks"]))
        continue;
      for (const entry of group["hooks"]) {
        if (!isRecord(entry))
          continue;
        const command = entry["command"];
        if (typeof command !== "string" || readOurHook(command) === null)
          continue;
        out.push({ file, event, command, live: hookCommandLive(command, env) });
      }
    }
  }
  return out;
}
function mcpEntry(file, scope, servers, env) {
  if (!isRecord(servers))
    return [];
  const entry = servers[NPM_MCP_NAME];
  if (!isRecord(entry))
    return [];
  const command = typeof entry["command"] === "string" ? entry["command"] : "";
  const args = Array.isArray(entry["args"]) ? entry["args"].filter((a) => typeof a === "string") : [];
  const run = parseScriptInvocation([command, ...args]);
  const live = command.length > 0 && runtimePresent(command, env) && (run === null ? true : existsSync(isAbsolute(run.script) ? run.script : resolve(run.script)));
  return [{ file, scope, command: [command, ...args].join(" "), live, exe: command, script: run?.script ?? null }];
}
function pluginStandsDown(installPath) {
  if (installPath === null || installPath.length === 0)
    return null;
  if (existsSync(join(installPath, "src", "adapters", "plugin-run.sh")))
    return true;
  if (existsSync(join(installPath, "src", "adapters", "runtime.js")))
    return false;
  return null;
}
function pluginInstall(input) {
  const moved = (input.env["CLAUDE_CONFIG_DIR"] ?? "").trim();
  const configDir = moved.length > 0 ? moved : join(input.home, ".claude");
  const cacheRoot = (input.env["CLAUDE_CODE_PLUGIN_CACHE_DIR"] ?? "").trim();
  const pluginsRoot = cacheRoot.length > 0 ? cacheRoot : join(configDir, "plugins");
  const installed = readObject(join(pluginsRoot, "installed_plugins.json"));
  const plugins = installed === null ? null : installed["plugins"];
  if (!isRecord(plugins))
    return null;
  const id = Object.keys(plugins).find((k) => k.startsWith(`${NPM_MCP_NAME}@`));
  if (id === undefined)
    return null;
  const records = plugins[id];
  const first = Array.isArray(records) ? records.find(isRecord) : isRecord(records) ? records : undefined;
  const enabled = pluginEnabled(id, input);
  const installPath = first !== undefined && typeof first["installPath"] === "string" ? first["installPath"] : null;
  return {
    id,
    installPath,
    version: first !== undefined && typeof first["version"] === "string" ? first["version"] : null,
    scope: first !== undefined && typeof first["scope"] === "string" ? first["scope"] : null,
    projectPath: first !== undefined && typeof first["projectPath"] === "string" ? first["projectPath"] : null,
    enabled,
    standsDown: pluginStandsDown(installPath),
    readsMarker: installPath !== null && installPath.length > 0 && existsSync(join(installPath, "src", "adapters", "npm-live.js"))
  };
}
function pluginEnabled(id, input) {
  const files = [claudeUserFiles(input.home, input.env).settings];
  if (input.cwd !== undefined && input.cwd !== null && input.cwd.length > 0) {
    files.push(join(resolve(input.cwd), ".claude", "settings.json"), join(resolve(input.cwd), ".claude", "settings.local.json"));
  }
  let enabled = true;
  for (const file of files) {
    const settings = readObject(file);
    const on = settings === null ? undefined : settings["enabledPlugins"];
    if (isRecord(on) && typeof on[id] === "boolean")
      enabled = on[id];
  }
  return enabled;
}
function pluginVersionRecorded(input) {
  let best = null;
  for (const r of pluginRecords(input))
    if (best === null || versionAtLeast(r.version, best))
      best = r.version;
  return best;
}
function oldestPluginRecorded(input) {
  let least = null;
  for (const r of pluginRecords(input))
    if (least === null || !versionAtLeast(r.version, least.version))
      least = r;
  return least;
}
function pluginRecords(input) {
  const out = [];
  try {
    const moved = (input.env["CLAUDE_CONFIG_DIR"] ?? "").trim();
    const configDir = moved.length > 0 ? moved : join(input.home, ".claude");
    const cacheRoot = (input.env["CLAUDE_CODE_PLUGIN_CACHE_DIR"] ?? "").trim();
    const pluginsRoot = cacheRoot.length > 0 ? cacheRoot : join(configDir, "plugins");
    const plugins = readObject(join(pluginsRoot, "installed_plugins.json"))?.["plugins"];
    if (!isRecord(plugins))
      return out;
    const here = input.cwd === null || input.cwd.length === 0 ? null : resolve(input.cwd);
    for (const id of Object.keys(plugins)) {
      if (!id.startsWith(`${NPM_MCP_NAME}@`))
        continue;
      if (input.id !== undefined && id !== input.id)
        continue;
      const raw = plugins[id];
      const records = Array.isArray(raw) ? raw : [raw];
      for (const r of records) {
        if (!isRecord(r))
          continue;
        const project = typeof r["projectPath"] === "string" && r["projectPath"].length > 0 ? resolve(r["projectPath"]) : null;
        if (project !== null && here !== null && here !== project && !here.startsWith(`${project}/`))
          continue;
        const v = versionCore(r["version"]) ?? versionCore(r["resolvedVersion"]);
        if (v !== null)
          out.push({ id, version: v });
      }
    }
  } catch {}
  return out;
}
function versionCore(v) {
  if (typeof v !== "string")
    return null;
  const m = /^(\d{1,6})\.(\d{1,6})\.(\d{1,6})(?:[-+][0-9A-Za-z.-]*)?$/.exec(v.trim());
  return m === null ? null : `${Number(m[1])}.${Number(m[2])}.${Number(m[3])}`;
}
function versionAtLeast(a, b) {
  const parse = (v) => {
    const m = /^(\d+)\.(\d+)\.(\d+)/.exec(v.trim());
    return m === null ? null : [Number(m[1]), Number(m[2]), Number(m[3])];
  };
  const x = parse(a);
  const y = parse(b);
  if (x === null || y === null)
    return false;
  for (let i = 0;i < 3; i++)
    if (x[i] !== y[i])
      return x[i] > y[i];
  return true;
}
function sidebarPluginRecorded(input) {
  const moved = (input.env["CLAUDE_CONFIG_DIR"] ?? "").trim();
  const configDir = moved.length > 0 ? moved : join(input.home, ".claude");
  const cacheRoot = (input.env["CLAUDE_CODE_PLUGIN_CACHE_DIR"] ?? "").trim();
  const pluginsRoot = cacheRoot.length > 0 ? cacheRoot : join(configDir, "plugins");
  const plugins = readObject(join(pluginsRoot, "installed_plugins.json"))?.["plugins"];
  if (!isRecord(plugins))
    return false;
  const id = Object.keys(plugins).find((k) => k.startsWith("counterparts-sidebar@"));
  if (id === undefined || !pluginEnabled(id, input))
    return false;
  const first = (v) => Array.isArray(v) ? v.find(isRecord) : isRecord(v) ? v : undefined;
  const record = first(plugins[id]);
  const installPath = record !== undefined && typeof record["installPath"] === "string" ? record["installPath"] : "";
  const manifest = installPath.length > 0 ? readObject(join(installPath, ".claude-plugin", "plugin.json")) : null;
  if (manifest === null)
    return true;
  const deps = Array.isArray(manifest["dependencies"]) ? manifest["dependencies"] : [];
  for (const d of deps) {
    const name = typeof d === "string" ? d : isRecord(d) && typeof d["name"] === "string" ? d["name"] : null;
    if (name !== NPM_MCP_NAME)
      continue;
    const coreId = Object.keys(plugins).find((k) => k.startsWith(`${NPM_MCP_NAME}@`));
    if (coreId === undefined || !pluginEnabled(coreId, input))
      return false;
    const range = isRecord(d) && typeof d["version"] === "string" ? d["version"].trim() : "";
    const floor = /^>=\s*(\d+\.\d+\.\d+)$/.exec(range)?.[1];
    if (floor === undefined)
      continue;
    const coreRecord = first(plugins[coreId]);
    const coreVersion = coreRecord !== undefined && typeof coreRecord["version"] === "string" ? coreRecord["version"] : "";
    if (!versionAtLeast(coreVersion, floor))
      return false;
  }
  return true;
}
function sidebarBeside(input) {
  try {
    if (sidebarPluginRecorded({ home: input.home, env: input.env, cwd: input.cwd ?? null }))
      return true;
    const recorded = input.pluginRoot === null ? pluginInstall({ home: input.home, env: input.env, cwd: input.cwd ?? null }) : null;
    const root = (input.pluginRoot ?? (recorded?.enabled === true ? recorded.installPath : null) ?? "").trim();
    if (root.length === 0)
      return false;
    const modules = readObject(join(root, "hooks", "hooks.json"))?.["modules"];
    return Array.isArray(modules) && modules.length > 0;
  } catch {
    return false;
  }
}
function npmWiring(input) {
  if (!(input.readsUserConfig ?? readsHostUserConfig()))
    return { hooks: [], mcp: [] };
  const { settings, globalConfig } = claudeUserFiles(input.home, input.env);
  const cwd = input.cwd === null || input.cwd.length === 0 ? null : resolve(input.cwd);
  const hooks = [];
  if (input.read?.hooks !== false) {
    hooks.push(...hooksIn(settings, readObject(settings), input.env));
    if (cwd !== null) {
      for (const name of ["settings.json", "settings.local.json"]) {
        const file = join(cwd, ".claude", name);
        hooks.push(...hooksIn(file, readObject(file), input.env));
      }
    }
  }
  const mcp = [];
  if (input.read?.mcp === false)
    return { hooks, mcp };
  const global = readObject(globalConfig);
  if (global !== null) {
    mcp.push(...mcpEntry(globalConfig, "user", global["mcpServers"], input.env));
    const projects = global["projects"];
    if (cwd !== null && isRecord(projects) && isRecord(projects[cwd])) {
      mcp.push(...mcpEntry(globalConfig, "local", projects[cwd]["mcpServers"], input.env));
    }
  }
  return { hooks, mcp };
}

// src/adapters/plugin.ts
import { spawnSync } from "child_process";
import { createHash } from "crypto";
import { existsSync as existsSync2, lstatSync, mkdirSync, readFileSync as readFileSync2, readdirSync, realpathSync, rmdirSync, statSync, unlinkSync, writeFileSync } from "fs";
import { tmpdir } from "os";
import { basename, dirname, isAbsolute as isAbsolute2, join as join2, relative, resolve as resolve2 } from "path";
import { fileURLToPath } from "url";
var PLUGIN_ROOT_ENV = "CLAUDE_PLUGIN_ROOT";
var PLUGIN_DATA_ENV = "CLAUDE_PLUGIN_DATA";
var PACKAGE_ROOT = fileURLToPath(new URL("../../", new URL("../adapters/plugin.ts", import.meta.url).href));
function realOrResolved(path) {
  try {
    return realpathSync(path);
  } catch {
    return resolve2(path);
  }
}
function runningAsPlugin(env, packageRoot = PACKAGE_ROOT, binary = BINARY) {
  const named = (env[PLUGIN_ROOT_ENV] ?? "").trim();
  if (named.length === 0)
    return false;
  if (binary !== null) {
    const data = (env[PLUGIN_DATA_ENV] ?? "").trim();
    if (data.length === 0)
      return false;
    const rel = relative(realOrResolved(data), realOrResolved(binary.self));
    return rel.length > 0 && !rel.startsWith("..") && !isAbsolute2(rel);
  }
  return realOrResolved(named) === realOrResolved(packageRoot);
}
function installRoute(env, packageRoot = PACKAGE_ROOT, binary = BINARY) {
  if (runningAsPlugin(env, packageRoot, binary))
    return "plugin";
  return (env[PLUGIN_ROOT_ENV] ?? "").trim().length > 0 ? "either" : "npm";
}
function tildeOf(path, home) {
  const h = resolve2(home);
  const p = resolve2(path);
  return p === h ? "~" : p.startsWith(`${h}/`) ? `~${p.slice(h.length)}` : p;
}
var DEFAULT_PLUGIN_ID = "counterparts@counterparts";
function pluginOrigin(input) {
  const named = (input.env[PLUGIN_ROOT_ENV] ?? "").trim();
  const root = realOrResolved(input.root ?? (named.length > 0 ? named : PACKAGE_ROOT)).replace(/\/+$/, "");
  const moved = (input.env["CLAUDE_CONFIG_DIR"] ?? "").trim();
  const configDir = moved.length > 0 ? moved : join2(input.home, ".claude");
  const cacheRoot = (input.env["CLAUDE_CODE_PLUGIN_CACHE_DIR"] ?? "").trim();
  const pluginsRoot = realOrResolved(cacheRoot.length > 0 ? cacheRoot : join2(configDir, "plugins")).replace(/\/+$/, "");
  const sidebar = () => sidebarPluginRecorded({ home: input.home, env: input.env, cwd: input.cwd ?? null }) ? { sidebar: true } : {};
  if (root === pluginsRoot || root.startsWith(`${pluginsRoot}/`)) {
    const parts = root.slice(pluginsRoot.length + 1).split("/");
    const id = parts[0] === "cache" && (parts[1] ?? "").length > 0 && (parts[2] ?? "").length > 0 ? `${parts[2] ?? ""}@${parts[1] ?? ""}` : null;
    return id === null ? { installed: true, root, ...sidebar() } : { installed: true, root, id, ...sidebar() };
  }
  const record = pluginInstall({ home: input.home, env: input.env, cwd: input.cwd ?? null });
  const recorded = record?.installPath ?? null;
  if (record !== null && recorded !== null && realOrResolved(recorded).replace(/\/+$/, "") === root)
    return { installed: true, root, id: record.id, ...sidebar() };
  return { installed: false, root };
}
function recordedForThisCopy(input) {
  try {
    const origin = pluginOrigin(input);
    if (!origin.installed || origin.id === undefined)
      return null;
    return pluginVersionRecorded({ ...input, id: origin.id });
  } catch {
    return null;
  }
}
var INSTALLED = { installed: true, root: "" };
function keepOne(origin, start = "upper") {
  const lead = start === "upper" ? "Keeping one install is simpler" : "keeping one install is simpler";
  if (origin.sidebar === true) {
    return `${start === "upper" ? "Nothing" : "nothing"} needs to change: this plugin stays installed, standing down, because the counterparts-sidebar plugin needs it ` + `(\`/plugin uninstall ${origin.id ?? DEFAULT_PLUGIN_ID}\` would turn the sidebar off too). To keep only the plugin instead, ` + "run `counterparts disconnect` in a terminal and restart Claude Code.";
  }
  return `${lead}, and nothing is lost either way: to keep only the plugin, run \`counterparts disconnect\` in a terminal ` + `and restart Claude Code; to keep only the npm install, run \`/plugin uninstall ${origin.id ?? DEFAULT_PLUGIN_ID}\`.`;
}
function hookGate(wiring, home, origin = INSTALLED) {
  const live = wiring.hooks.find((h) => h.live);
  if (live !== undefined) {
    return {
      standDown: true,
      line: origin.installed ? `Counterparts is installed twice: the npm install (its hooks in ${tildeOf(live.file, home)}) and this plugin. ` + "Both use the same memory, and the plugin is standing down so nothing is captured twice. " + keepOne(origin) : `Counterparts: this plugin is running from a folder (${tildeOf(origin.root, home)}), beside the npm install's hooks in ` + `${tildeOf(live.file, home)}. Its own hooks and server stand down and the npm install keeps your memory, ` + "as expected. Nothing to do."
    };
  }
  const dead = wiring.hooks[0];
  if (dead !== undefined) {
    return {
      standDown: false,
      line: `Counterparts: ${tildeOf(dead.file, home)} still names an old Counterparts hook that no longer runs. ` + "The plugin is keeping your memory; remove those entries to quiet them."
    };
  }
  return { standDown: false, line: null };
}
function mcpGate(wiring, home, origin = INSTALLED) {
  const live = wiring.mcp.find((m) => m.live);
  if (live === undefined)
    return { standDown: false, instructions: null };
  const head = `This plugin's Counterparts server is standing down: the npm install already registers a ` + `"counterparts" memory server (${live.scope} scope, ${tildeOf(live.file, home)}), and two servers ` + "over one memory would offer every tool twice. Use that server's tools. ";
  return {
    standDown: true,
    instructions: origin.installed ? head + "Both use the same memory. For the person, if it comes up: " + `${keepOne(origin, "lower")} Which one to keep is theirs to decide, and the commands are theirs to run.` : head + `This plugin is running from a folder (${tildeOf(origin.root, home)}), not an install, which is expected ` + "beside the npm install. Nothing needs to change; do not suggest disconnecting or uninstalling anything."
  };
}
var STOOD_DOWN_COMMANDS = ["doctor", "dashboard"];
function isStoodDownCommand(word) {
  return STOOD_DOWN_COMMANDS.includes(word ?? "");
}
function pluginDoctorLine(wiring, home, origin = INSTALLED, command = "doctor") {
  const hook = wiring.hooks.find((h) => h.live);
  const mcp = wiring.mcp.find((m) => m.live);
  if (hook === undefined && mcp === undefined)
    return null;
  const where = hook !== undefined ? `its hooks in ${tildeOf(hook.file, home)}` : `its "counterparts" server (${mcp?.scope ?? "user"} scope, ${tildeOf(mcp?.file ?? "", home)})`;
  const copy = origin.installed ? "This plugin" : `This plugin (running from ${tildeOf(origin.root, home)})`;
  const version = npmInstallVersion(wiring);
  const what = command === "doctor" ? "What follows is the wired npm install's own doctor (`counterparts doctor`), the one that knows your memory." : `What follows is the wired npm install's own dashboard (\`counterparts dashboard\`${version === null ? "" : `, ${version}`}), not this plugin's copy.`;
  return `${copy} is standing down: the npm install is the live one here (${where}). ${what}`;
}
function liveInvocations(wiring) {
  const entries = [...wiring.hooks.filter((h) => h.live), ...wiring.mcp.filter((m) => m.live)];
  const out = [];
  for (const entry of entries) {
    const tokens = shellTokens(entry.command);
    const call = parseScriptInvocation(tokens);
    if (call !== null)
      out.push({ tokens, call });
  }
  return out;
}
function npmConsoleCommand(wiring, args) {
  const named = args.some((a) => a === "--config" || a.startsWith("--config=") || a === "--dir" || a.startsWith("--dir="));
  for (const { tokens, call } of liveInvocations(wiring)) {
    const at = call.rest.indexOf("--config");
    const config = !named && at >= 0 && call.rest[at + 1] !== undefined ? ["--config", call.rest[at + 1]] : [];
    if (call.runtime === "binary")
      return { exe: call.exe, args: ["cli", ...args, ...config] };
    const cli = join2(dirname(call.script), "..", "..", "cli", "bin", `counterparts${call.script.endsWith(".js") ? ".js" : ".ts"}`);
    if (!existsSync2(cli))
      continue;
    const scriptAt = tokens.indexOf(call.script, 1);
    const prefix = scriptAt > 0 ? tokens.slice(1, scriptAt) : ["run"];
    return { exe: call.exe, args: [...prefix, resolve2(cli), ...args, ...config] };
  }
  return null;
}
function npmInstallVersion(wiring) {
  for (const { call } of liveInvocations(wiring)) {
    if (call.runtime === "binary")
      continue;
    try {
      const raw = readFileSync2(join2(dirname(call.script), "..", "..", "..", "..", "package.json"), "utf8");
      const v = JSON.parse(raw)["version"];
      if (typeof v === "string" && v.length > 0)
        return v;
    } catch {}
  }
  return null;
}
var FIRST_RUN_WAIT_MS = 20000;
var FIRST_RUN_STALE_MS = 120000;
var FIRST_RUN_TIMEOUT_MS = 60000;
function firstRunLockPath(configPath, tmp = tmpdir()) {
  return join2(tmp, `counterparts-first-run-${firstRunKey(configPath)}.lock`);
}
function firstRunKey(configPath) {
  return createHash("sha256").update(resolve2(configPath)).digest("hex").slice(0, 16);
}
function firstRunNoticePath(configPath, tmp = tmpdir()) {
  return join2(tmp, `counterparts-first-run-${firstRunKey(configPath)}.unannounced`);
}
function takeFirstRunNotice(noticePath) {
  try {
    unlinkSync(noticePath);
    return true;
  } catch {
    return false;
  }
}
function twiceNoticePath(configPath, env, tmp = tmpdir()) {
  const data = (env[PLUGIN_DATA_ENV] ?? "").trim();
  return join2(data.length > 0 ? data : tmp, `counterparts-installed-twice-${firstRunKey(configPath)}.said`);
}
function markTwiceSaid(markPath) {
  try {
    mkdirSync(dirname(markPath), { recursive: true });
    writeFileSync(markPath, `${new Date().toISOString()}
`, { encoding: "utf8", mode: 384, flag: "wx" });
    return true;
  } catch (err) {
    return err.code !== "EEXIST";
  }
}
function firstRunLine(configPath, home) {
  const base = dirname(configPath);
  const parked = parkedBeside(base);
  return `Counterparts is set up: a memory that stays on this computer, in ${tildeOf(base, home)}. ` + NEW_INSTALL_DREAMING_LINE_PLUGIN + (parked.length === 0 ? "" : ` A memory set aside earlier is still at ${parked.map((p) => tildeOf(p, home)).join(", ")}, untouched; ` + "the new one does not include it.");
}
function leaveFirstRunNotice(noticePath, configPath) {
  takeFirstRunNotice(noticePath);
  try {
    writeFileSync(noticePath, `${JSON.stringify({ config: resolve2(configPath), at: new Date().toISOString(), pid: process.pid })}
`, {
      encoding: "utf8",
      mode: 384,
      flag: "wx"
    });
    return true;
  } catch {
    return false;
  }
}
function parkedBeside(base) {
  const dir = dirname(resolve2(base));
  const prefix = `${basename(resolve2(base))}.parked-`;
  try {
    return readdirSync(dir).filter((n) => n.startsWith(prefix) && /^\d{4}-\d{2}-\d{2}(-\d+)?$/.test(n.slice(prefix.length))).sort().map((n) => join2(dir, n));
  } catch {
    return [];
  }
}
function sleepSync(ms) {
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
}
function ensureFirstRun(input) {
  const { choice, env } = input;
  if (choice.source !== "default")
    return { state: "skipped", line: null, detail: `configuration named by ${choice.source}` };
  if (existsSync2(choice.path))
    return { state: "existed", line: null };
  const guard = implicitConfigRefusal(choice, env);
  if (guard !== null)
    return { state: "skipped", line: null, detail: guard };
  const now = input.now ?? (() => Date.now());
  const lock = input.lockPath ?? firstRunLockPath(choice.path);
  const notice = input.noticePath ?? firstRunNoticePath(choice.path);
  const waitMs = input.waitMs ?? FIRST_RUN_WAIT_MS;
  const staleMs = input.staleMs ?? FIRST_RUN_STALE_MS;
  const joined = { state: "joined", line: null };
  const take = () => {
    try {
      mkdirSync(lock, 448);
      return true;
    } catch (err) {
      if (err.code !== "EEXIST")
        throw err;
      return false;
    }
  };
  const uid = input.uid !== undefined ? input.uid : typeof process.getuid === "function" ? process.getuid() : null;
  const planted = () => {
    if (uid === null)
      return false;
    try {
      const st = lstatSync(lock);
      return !st.isDirectory() || st.uid !== uid;
    } catch {
      return false;
    }
  };
  let held = take();
  if (!held) {
    const until = now() + waitMs;
    while (!held) {
      if (existsSync2(choice.path))
        return joined;
      if (planted())
        break;
      let age = 0;
      try {
        age = Math.abs(now() - statSync(lock).mtimeMs);
      } catch {
        age = 0;
      }
      if (age > staleMs) {
        try {
          rmdirSync(lock);
        } catch {}
      }
      held = take();
      if (held)
        break;
      if (now() >= until) {
        return { state: "failed", line: null, detail: `timed out after ${String(waitMs)} ms waiting for another first run (${lock})` };
      }
      sleepSync(100);
    }
  }
  try {
    if (existsSync2(choice.path))
      return joined;
    const left = leaveFirstRunNotice(notice, choice.path);
    const runtime = input.runtime ?? process.execPath;
    const script = input.cliScript ?? CLI_SCRIPT;
    const res = withHostUmask(() => spawnSync(runtime, [...scriptArgs(script, runtime), "install", "--no-connect"], {
      env,
      encoding: "utf8",
      timeout: FIRST_RUN_TIMEOUT_MS,
      windowsHide: true,
      stdio: ["ignore", "pipe", "pipe"]
    }));
    if (res.status === 0 && existsSync2(choice.path)) {
      return { state: "created", line: left ? null : firstRunLine(choice.path, input.home) };
    }
    if (left)
      takeFirstRunNotice(notice);
    const why = (String(res.stderr ?? "").trim().split(`
`).pop() ?? "") || (res.error?.message ?? `exit ${String(res.status)}`);
    return {
      state: "failed",
      line: `Counterparts could not set up its memory on first run (${why.slice(0, 200)}). Memory is off for this session.`,
      detail: why
    };
  } finally {
    if (held) {
      try {
        rmdirSync(lock);
      } catch {}
    }
  }
}

export { isOurHookCommand, readOurHook, expandHome, hookCommandLive, pluginInstall, oldestPluginRecorded, versionCore, sidebarPluginRecorded, sidebarBeside, npmWiring, PLUGIN_ROOT_ENV, PLUGIN_DATA_ENV, PACKAGE_ROOT, runningAsPlugin, installRoute, pluginOrigin, recordedForThisCopy, hookGate, mcpGate, isStoodDownCommand, pluginDoctorLine, npmConsoleCommand, npmInstallVersion, firstRunNoticePath, takeFirstRunNotice, twiceNoticePath, markTwiceSaid, firstRunLine, ensureFirstRun };
