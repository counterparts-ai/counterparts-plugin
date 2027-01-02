// @bun
// src/adapters/runtime.ts
import { existsSync, readFileSync, realpathSync } from "fs";
import { basename, join } from "path";
import { fileURLToPath } from "url";
var BUN_NO_ENV_FILE = "--no-env-file";
function binaryOf(moduleUrl, self) {
  const path = moduleUrl.startsWith("file:") ? decodeURIComponent(new URL(moduleUrl).pathname) : moduleUrl;
  if (!/[\\/]\$bunfs[\\/]|(^|[\\/])~BUN[\\/]/.test(path))
    return null;
  const root = path.replace(/[\\/][^\\/]*$/, "").replace(/^\/([A-Za-z]:[\\/])/, "$1");
  return { root, self };
}
var BINARY = binaryOf(new URL("../adapters/runtime.ts", import.meta.url).href, process.execPath);
function moduleExtOf(moduleUrl, binary = BINARY) {
  return binary === null && /\.js$/.test(moduleUrl) ? ".js" : ".ts";
}
var MODULE_EXT = moduleExtOf(new URL("../adapters/runtime.ts", import.meta.url).href);
var TRANSPILED = MODULE_EXT === ".js";
function readsHostUserConfig(transpiled = TRANSPILED) {
  return !transpiled;
}
function entryScript(url, ext = MODULE_EXT) {
  const path = fileURLToPath(url);
  return ext === ".js" ? path.replace(/\.ts$/, ".js") : path;
}
function packagePath(rel, binary = BINARY) {
  if (binary === null)
    return fileURLToPath(new URL(`../../${rel}`, new URL("../adapters/runtime.ts", import.meta.url).href));
  const sep = binary.root.includes("\\") ? "\\" : "/";
  return rel.includes("/") ? [binary.root, ...rel.split("/")].join(sep) : [binary.root, ".", rel].join(sep);
}
var builtVersion = null;
function builtVersionOf() {
  return builtVersion;
}
function bundledModelDir(binary = BINARY) {
  return binary === null ? undefined : packagePath("node_modules/counterparts-model-potion", binary);
}
var BINARY_MODES = ["hook", "mcp", "cli", "dashboard", "runner", "nightly"];
var BINARY_MODE_OF = {
  "hook.ts": "hook",
  "serve.ts": "mcp",
  "counterparts.ts": "cli",
  "dashboard.ts": "dashboard",
  "runner.ts": "runner",
  "nightly.ts": "nightly"
};
function isBinaryName(exe) {
  const name = exe.split(/[\\/]/).pop() ?? "";
  return /^counterparts([-.][\w.-]*)?$/i.test(name) && !/^counterparts-(hook|mcp|dashboard)(\.exe)?$/i.test(name);
}
function binaryModeOf(script) {
  return BINARY_MODE_OF[basename(script).replace(/\.js$/, ".ts")];
}
function isBinaryMode(word) {
  return BINARY_MODES.includes(word ?? "");
}
var EMPTY_BUNFIG = fileURLToPath(new URL("./empty-bunfig.toml", new URL("../adapters/runtime.ts", import.meta.url).href));
var BUN_CONFIG_PREFIX = "--config=";
var NODE_HOOKS = fileURLToPath(new URL("./node-hooks.mjs", new URL("../adapters/runtime.ts", import.meta.url).href));
var CLI_SCRIPT = entryScript(new URL("./cli/bin/counterparts.ts", new URL("../adapters/runtime.ts", import.meta.url).href));
function pluginConsoleWords(root) {
  const launcher = join(root, "src", "adapters", "plugin-run.sh");
  const entry = join(root, "src", "adapters", "cli", "bin", "counterparts.js");
  if (!existsSync(launcher) && existsSync(entry))
    return [entry];
  return ["sh", launcher, "cli"];
}
function currentRuntime() {
  return process.versions.bun === undefined ? "node" : "bun";
}
function runtimeLabel(binary = BINARY) {
  const bun = process.versions.bun;
  if (binary !== null)
    return `the single binary (bun ${bun ?? "?"})`;
  return bun === undefined ? `node ${process.versions.node}` : `bun ${bun}`;
}
function runtimeOf(exe) {
  return /^node(js)?(\d[\d.]*)?(\.exe)?$/i.test(exe.split(/[\\/]/).pop() ?? "") ? "node" : "bun";
}
function scriptArgs(script, exe = process.execPath, binary = BINARY, platform = process.platform) {
  const mode = binary !== null && exe === binary.self ? binaryModeOf(script) : undefined;
  if (mode !== undefined)
    return [mode];
  return runtimeOf(exe) === "node" ? ["--import", platform === "win32" ? windowsFileUrl(NODE_HOOKS) : NODE_HOOKS, script] : [BUN_NO_ENV_FILE, `${BUN_CONFIG_PREFIX}${EMPTY_BUNFIG}`, "run", script];
}
function windowsFileUrl(path) {
  const slashed = path.replace(/\\/g, "/");
  const rooted = slashed.startsWith("/") ? slashed : `/${slashed}`;
  return `file://${encodeURI(rooted).replace(/#/g, "%23").replace(/\?/g, "%3F")}`;
}
function hostPath(path, platform = process.platform) {
  return platform === "win32" ? path.replace(/\\/g, "/") : path;
}
function whichOnPath(name, env = process.env, platform = process.platform, exists = existsSync) {
  const win = platform === "win32";
  const key = (wanted) => env[wanted] ?? (win ? Object.entries(env).find(([k]) => k.toUpperCase() === wanted)?.[1] : undefined);
  const dirs = (key("PATH") ?? "").split(win ? ";" : ":").filter((d) => d.length > 0);
  const exts = win ? /\.[A-Za-z0-9]+$/.test(name) ? [""] : (key("PATHEXT") ?? ".COM;.EXE;.BAT;.CMD").split(";").filter((e) => e.length > 0).map((e) => e.toLowerCase()) : [""];
  for (const d of dirs) {
    for (const ext of exts) {
      const candidate = `${d.replace(/[\\/]+$/, "")}${win ? "\\" : "/"}${name}${ext}`;
      if (exists(candidate))
        return candidate;
    }
  }
  return null;
}
function windowsLaunch(name, args, env = process.env, exists = existsSync, read = (p) => readFileSync(p, "utf8")) {
  const found = whichOnPath(name, env, "win32", exists);
  if (found === null)
    return null;
  if (!/\.(cmd|bat)$/i.test(found))
    return { file: found, args: [...args] };
  let text;
  try {
    text = read(found);
  } catch {
    return null;
  }
  const target = [...text.matchAll(/"%(?:dp0%|~dp0)\\([^"]+)"/g)].pop()?.[1];
  if (target === undefined)
    return null;
  const dir = found.replace(/[\\/][^\\/]*$/, "");
  const file = `${dir}\\${target}`;
  if (!exists(file))
    return null;
  if (/\.exe$/i.test(file))
    return { file, args: [...args] };
  if (!/\.(c|m)?js$/i.test(file))
    return null;
  const node = whichOnPath("node", env, "win32", exists);
  return node === null ? null : { file: node, args: [file, ...args] };
}
function realOrSelf(path) {
  try {
    return realpathSync.native(path);
  } catch {
    return path;
  }
}
function hostExe(exe, platform = process.platform, env = process.env, exists = existsSync, real = realOrSelf) {
  if (platform !== "win32")
    return exe;
  const name = (exe.split(/[\\/]/).pop() ?? "").replace(/\.exe$/i, "");
  const same = (a, b) => hostPath(real(a), "win32").toLowerCase() === hostPath(real(b), "win32").toLowerCase();
  if (/^[A-Za-z0-9_-]+$/.test(name)) {
    const found = whichOnPath(name, env, platform, exists);
    if (found !== null && same(found, exe))
      return name;
  }
  return hostPath(exe, platform);
}
function gitBashOnWindows(env = process.env, exists = existsSync) {
  const named = (env["CLAUDE_CODE_GIT_BASH_PATH"] ?? "").trim();
  if (named.length > 0 && exists(named))
    return true;
  if (exists("C:\\Program Files\\Git\\bin\\bash.exe") || exists("C:\\Program Files (x86)\\Git\\bin\\bash.exe"))
    return true;
  const git = whichOnPath("git", env, "win32", exists);
  return git !== null && exists(`${git.replace(/[\\/][^\\/]+[\\/][^\\/]+$/, "")}\\bin\\bash.exe`);
}
function windowsHookWord(command, env = process.env, exists = existsSync) {
  if (/^[A-Za-z0-9_-]+$/.test(command))
    return { word: command, form: "name" };
  if (/^[A-Za-z0-9_.:/+-]+$/.test(command))
    return { word: command, form: "plain" };
  const quoted = `"${command}"`;
  return gitBashOnWindows(env, exists) ? { word: quoted, form: "bash" } : { word: `& ${quoted}`, form: "powershell" };
}
function windowsHookFit(form, exe) {
  if (form === "name" || form === "plain")
    return null;
  const shell = form === "bash" ? "Git Bash" : "PowerShell";
  return `the hooks name Node by its path (${exe}), because \`node\` on PATH is another file (a version manager's shim, or another Node); that line runs in ${shell} only, the shell Claude Code uses on this machine now. If Git for Windows is installed or removed later, run counterparts connect again. To make it run in both, put this Node first on PATH and connect again.`;
}
function hostInvocation(script, exe = process.execPath, platform = process.platform, env = process.env, exists = existsSync) {
  const args = scriptArgs(script, exe, BINARY, platform).map((a) => hostPath(a, platform));
  return { command: hostExe(exe, platform, env, exists), args };
}
function parseScriptInvocation(tokens) {
  const exe = tokens[0] ?? "";
  if (exe.length === 0)
    return null;
  if (isBinaryName(exe) && isBinaryMode(tokens[1])) {
    return { exe, runtime: "binary", script: exe, mode: tokens[1], rest: tokens.slice(2), projectEnv: "ignored" };
  }
  let at = 1;
  let noEnvFile = false;
  let ownConfig = false;
  const flags = () => {
    for (;; ) {
      const t = tokens[at] ?? "";
      if (t === BUN_NO_ENV_FILE)
        noEnvFile = true;
      else if (t.startsWith(BUN_CONFIG_PREFIX) && t.length > BUN_CONFIG_PREFIX.length)
        ownConfig = true;
      else
        return;
      at += 1;
    }
  };
  flags();
  const flagged = at > 1;
  if (tokens[at] === "run") {
    at += 1;
    flags();
    const script = tokens[at] ?? "";
    if (script.length === 0)
      return null;
    const runtime = runtimeOf(exe);
    return {
      exe,
      runtime,
      script,
      rest: tokens.slice(at + 1),
      projectEnv: runtime === "node" || noEnvFile && ownConfig ? "ignored" : "read"
    };
  }
  if (flagged)
    return null;
  if (tokens[1] === "--import" && /(^|[/\\])node-hooks\.mjs$/.test(tokens[2] ?? "") && (tokens[3] ?? "").length > 0) {
    return { exe, runtime: "node", script: tokens[3], rest: tokens.slice(4), projectEnv: "ignored" };
  }
  return null;
}
function runtimePresent(exe, env = process.env, platform = process.platform) {
  if (exe.includes("/") || exe.includes("\\"))
    return existsSync(exe);
  return whichOnPath(exe, env, platform) !== null;
}
function shellTokens(command) {
  const out = [];
  let current = "";
  let quoted = false;
  let started = false;
  for (let i = 0;i < command.length; i += 1) {
    const ch = command[i] ?? "";
    if (ch === "\\" && quoted && i + 1 < command.length && '"\\$`'.includes(command[i + 1] ?? "")) {
      current += command[i + 1] ?? "";
      i += 1;
      continue;
    }
    if (ch === '"') {
      quoted = !quoted;
      started = true;
      continue;
    }
    if (!quoted && /\s/.test(ch)) {
      if (started || current.length > 0)
        out.push(current);
      current = "";
      started = false;
      continue;
    }
    current += ch;
    started = true;
  }
  if (started || current.length > 0)
    out.push(current);
  if (out[0] === "&" && out.length > 1)
    out.shift();
  return out;
}

// src/adapters/hosts.ts
var DEFAULT_HOST = "claude-code";
function isHostName(value) {
  return typeof value === "string" && /^[a-z0-9][a-z0-9._-]{0,47}$/.test(value);
}
var DESKTOP_HOST = "claude-desktop";
var CLAUDE_AI_HOST = "claude-ai";
var CODEX_HOST = "codex";
var CODEX_HOST_NAME = "Codex";
var READER_HOSTS = new Set([CODEX_HOST]);
function isReaderHost(host) {
  return typeof host === "string" && READER_HOSTS.has(host);
}
var CLAUDE_AI_SCOPE = "claude-ai:";
var LOCAL_APP_HOST = "local-app";
var CHAT_HOST_SCOPES = {
  ["claude-desktop"]: "claude-desktop:",
  [CLAUDE_AI_HOST]: CLAUDE_AI_SCOPE
};
function isChatHost(host) {
  return host === LOCAL_APP_HOST || Object.prototype.hasOwnProperty.call(CHAT_HOST_SCOPES, host);
}
function chatScopeOf(host) {
  return CHAT_HOST_SCOPES[host] ?? null;
}
var DESKTOP_ALWAYS_ALLOW = "In Claude Desktop, set the counterparts tools to Always allow, or a chat cannot wake on its own: Desktop asks before each tool, and until it may, the model does not call a tool nobody asked for.";
var DESKTOP_SCOPE = "claude-desktop:";
var CODE_TAB_ENTRYPOINT = "claude-desktop";
function isPseudoScope(scope) {
  return /^[a-z][a-z0-9._-]+:[^/\\]*$/.test(scope);
}
var CLAUDE_CODE_ENV_MARKERS = ["CLAUDE_PROJECT_DIR", "CLAUDECODE", "CLAUDE_CODE_ENTRYPOINT"];
function claudeCodeEnvMarker(env) {
  for (const name of CLAUDE_CODE_ENV_MARKERS) {
    const value = env[name];
    if (typeof value === "string" && value.length > 0)
      return name;
  }
  return null;
}
var HOOKED_CLIENT = /^(claude-code|cursor|codex)/i;
function hostOfClient(clientName) {
  if (typeof clientName !== "string" || clientName.trim().length === 0)
    return null;
  if (clientName === "claude-ai" || clientName.startsWith("local-agent-mode-"))
    return DESKTOP_HOST;
  return HOOKED_CLIENT.test(clientName) ? null : LOCAL_APP_HOST;
}
function neverClaudeCode(clientName) {
  return typeof clientName === "string" && (clientName.startsWith("Visual Studio Code") || clientName === "vscode-agent-host");
}
var NO_NIGHT_CHAIN_CLIENTS = new Set(["Gemini"]);
var CHATGPT_HOST = "chatgpt";
var GEMINI_HOST = "gemini";
var REMOTE_CLIENT_HOSTS = { "openai-mcp": CHATGPT_HOST, Gemini: GEMINI_HOST };
function remoteHostOf(clientName) {
  return typeof clientName === "string" && Object.hasOwn(REMOTE_CLIENT_HOSTS, clientName) ? REMOTE_CLIENT_HOSTS[clientName] : null;
}
function remoteAiOf(signIn, clientName) {
  return typeof signIn === "string" && signIn.length > 0 ? signIn : remoteHostOf(clientName);
}
var NO_NIGHT_CHAIN_SEEN_KEY = "adapter.hosts.noNightChainSeen";
function runsNoNightChain(clientName) {
  return typeof clientName === "string" && NO_NIGHT_CHAIN_CLIENTS.has(clientName);
}
var TEXT_READING_CLIENTS = new Set;
function readsText(clientName) {
  return typeof clientName === "string" && TEXT_READING_CLIENTS.has(clientName);
}
function isDesktopScratchWorkspace(dir) {
  return /\/Library\/Application Support\/Claude\/scratch-workspaces(\/|$)/.test(dir);
}
var HOST_WORDING = {
  [DEFAULT_HOST]: {
    reconnect: "Run /mcp and Reconnect to load it.",
    reconnectFirst: "Run /mcp and Reconnect",
    scopeOff: "This directory is no longer recorded or read. The hooks will produce nothing here and every other tool will refuse until it is turned back on \u2014 including in a new session, which is the point.",
    scopeOn: "Recorded. This takes effect for the tools immediately, and for the hooks at their next boundary in this session. Nothing said before now is recorded \u2014 the conversation that happened while this directory was off or paused is passed over, not collected \u2014 and remembering starts from here.",
    offRefusal: (at) => at.inherited === null ? `Counterparts is off for this directory (${at.here}). Nothing is recorded or read here \u2014 call \`scope\` with mode \`on\`, or run \`${at.hereCommand("--on")}\`.` : `Counterparts is off for ${at.inherited}, which includes this directory (${at.here}). Nothing is recorded or read here \u2014 call \`scope\` with mode \`on\`, or run \`${at.hereCommand("--on")}\`, to turn it on here alone; \`${at.entryCommand("--on")}\` turns all of ${at.inherited} back on.`,
    pausedRefusal: (at) => at.inherited === null ? `Counterparts is paused for this directory (${at.here}). Nothing is recorded or read here until it is resumed \u2014 call \`scope\` with mode \`resume\`, or run \`${at.entryCommand("--resume")}\`.` : `Counterparts is paused for ${at.inherited}, which includes this directory (${at.here}). Nothing is recorded or read here until it is resumed \u2014 run \`${at.entryCommand("--resume")}\`. The \`scope\` tool sets only this directory: mode \`resume\` refuses here, and mode \`on\` turns this directory on alone while ${at.inherited} stays paused.`,
    scopeReadSet: "This is what the host's scope registry says about this directory.",
    scopeReadUnset: "Nothing is set for this directory or any parent, so it is on by default. Ask the user before setting it.",
    scopeShowsRegistry: true
  },
  [DESKTOP_HOST]: {
    reconnect: "Quit and reopen Claude Desktop to load it.",
    reconnectFirst: "Quit and reopen Claude Desktop",
    scopeOff: "Claude Desktop's chats are no longer recorded or read. Every other tool will refuse until it is turned back on \u2014 including in a new chat, which is the point.",
    scopeOn: "Recorded. This takes effect immediately, for every tool in every Claude Desktop chat. Nothing is collected from before now: Desktop chat keeps no transcript here, so only what is written through the tools is remembered.",
    offRefusal: (at) => `Counterparts is off for Claude Desktop's chats. Nothing is recorded or read here \u2014 call \`scope\` with mode \`on\`, or run \`${at.hereCommand("--on")}\`.`,
    pausedRefusal: (at) => `Counterparts is paused for Claude Desktop's chats. Nothing is recorded or read here until it is resumed \u2014 call \`scope\` with mode \`resume\`, or run \`${at.entryCommand("--resume")}\`.`,
    scopeReadSet: "This is what the host's scope registry says about this directory.",
    scopeReadUnset: "Nothing is set for this directory or any parent, so it is on by default. Ask the user before setting it.",
    scopeShowsRegistry: true
  },
  [CLAUDE_AI_HOST]: {
    reconnect: "Restart the Counterparts server behind this connector to load it.",
    reconnectFirst: "Restart the Counterparts server behind this connector",
    scopeOff: "claude.ai's chats are no longer recorded or read. Every other tool will refuse until it is turned back on \u2014 including in a new chat, which is the point.",
    scopeOn: "Recorded. This takes effect immediately, for every tool in every claude.ai chat. Nothing is collected from before now: claude.ai keeps no transcript here, so only what is written through the tools is remembered.",
    offRefusal: () => "Counterparts' memory is off for claude.ai. Nothing is recorded or read until it is turned back on \u2014 call `scope` with mode `on` when the person says.",
    pausedRefusal: () => "Counterparts' memory is paused for claude.ai. Nothing is recorded or read until it is resumed \u2014 call `scope` with mode `resume` when the person says.",
    scopeReadSet: "One account is one memory: they can pause it or turn it off, and back on. This is what it is set to now.",
    scopeReadUnset: "One account is one memory: they can pause it or turn it off, and back on. Nothing is set, so it is on.",
    scopeShowsRegistry: false
  },
  [LOCAL_APP_HOST]: {
    reconnect: "Restart the counterparts MCP server in this app, or quit and reopen the app, to load it.",
    reconnectFirst: "Restart the counterparts MCP server in this app, or quit and reopen the app",
    scopeOff: "This folder is no longer recorded or read. Every other tool will refuse here until it is turned back on \u2014 including in a new chat, which is the point.",
    scopeOn: "Recorded. This takes effect immediately, for this folder. Nothing is collected from before now: no transcript is kept here, so only what is written through the tools is remembered.",
    offRefusal: (at) => `Counterparts is off for ${at.inherited === null ? `this folder (${at.here})` : `this folder (${at.here}), because it is off for ${at.inherited}`}. Nothing is recorded or read here. When they say so, call \`scope\` with mode \`on\` to turn it on for this folder${at.inherited === null ? "" : " alone"}.`,
    pausedRefusal: (at) => at.inherited === null ? `Counterparts is paused for this folder (${at.here}). Nothing is recorded or read here until it is resumed. When they say so, call \`scope\` with mode \`resume\`.` : `Counterparts is paused for this folder (${at.here}), because it is paused for ${at.inherited}. Nothing is recorded or read here. When they say so, call \`scope\` with mode \`on\` to turn it on for this folder alone.`,
    scopeReadSet: "This is what is set for this folder (`setBy` names the folder that set it).",
    scopeReadUnset: "Nothing is set for this folder or any parent, so it is on by default. Ask the user before setting it.",
    scopeShowsRegistry: true
  },
  [CODEX_HOST]: {
    reconnect: "Start a new Codex session to load it.",
    reconnectFirst: "Start a new Codex session",
    scopeOff: "This directory is no longer recorded or read. The Codex hooks will produce nothing here and every other tool will refuse until it is turned back on \u2014 including in a new session, which is the point.",
    scopeOn: "Recorded. This takes effect for the tools immediately, and for the Codex hooks at their next boundary in this session. Nothing said before now is recorded \u2014 the conversation that happened while this directory was off or paused is passed over, not collected \u2014 and remembering starts from here.",
    offRefusal: (at) => at.inherited === null ? `Counterparts is off for this directory (${at.here}). Nothing is recorded or read here \u2014 call \`scope\` with mode \`on\`, or run \`${at.hereCommand("--on")}\`.` : `Counterparts is off for ${at.inherited}, which includes this directory (${at.here}). Nothing is recorded or read here \u2014 call \`scope\` with mode \`on\`, or run \`${at.hereCommand("--on")}\`, to turn it on here alone; \`${at.entryCommand("--on")}\` turns all of ${at.inherited} back on.`,
    pausedRefusal: (at) => `Counterparts is paused for ${at.inherited ?? `this directory (${at.here})`}. Nothing is recorded or read here until it is resumed \u2014 run \`${at.entryCommand("--resume")}\`.`,
    scopeReadSet: "This is what the host's scope registry says about this directory.",
    scopeReadUnset: "Nothing is set for this directory or any parent, so it is on by default. Ask the user before setting it.",
    scopeShowsRegistry: true
  }
};
function wordingFor(host = DEFAULT_HOST) {
  return HOST_WORDING[host] ?? HOST_WORDING[DEFAULT_HOST];
}
function upgradeWords(hosts) {
  const code = hosts.has(DEFAULT_HOST);
  const desk = hosts.has(DESKTOP_HOST);
  if (hosts.has(LOCAL_APP_HOST) && !code && !desk) {
    return { who: "the memory server your app starts", open: "restart the counterparts MCP server in the app you use it from" };
  }
  if (desk && !code) {
    return { who: "Claude Desktop's memory server", open: "open Claude Desktop, or start a new chat in it if it is already open" };
  }
  if (code && !desk)
    return { who: "the next Claude Code session", open: "start a Claude Code session" };
  return {
    who: "the next session, in Claude Code or Claude Desktop,",
    open: "start a Claude Code session or open Claude Desktop"
  };
}

export { BUN_NO_ENV_FILE, BINARY, MODULE_EXT, TRANSPILED, readsHostUserConfig, entryScript, packagePath, builtVersionOf, bundledModelDir, isBinaryName, BUN_CONFIG_PREFIX, NODE_HOOKS, CLI_SCRIPT, pluginConsoleWords, currentRuntime, runtimeLabel, runtimeOf, scriptArgs, hostPath, whichOnPath, windowsLaunch, hostExe, windowsHookWord, windowsHookFit, hostInvocation, parseScriptInvocation, runtimePresent, shellTokens, DEFAULT_HOST, isHostName, DESKTOP_HOST, CLAUDE_AI_HOST, CODEX_HOST, CODEX_HOST_NAME, isReaderHost, CLAUDE_AI_SCOPE, LOCAL_APP_HOST, isChatHost, chatScopeOf, DESKTOP_ALWAYS_ALLOW, DESKTOP_SCOPE, CODE_TAB_ENTRYPOINT, isPseudoScope, CLAUDE_CODE_ENV_MARKERS, claudeCodeEnvMarker, hostOfClient, neverClaudeCode, CHATGPT_HOST, remoteAiOf, NO_NIGHT_CHAIN_SEEN_KEY, runsNoNightChain, readsText, isDesktopScratchWorkspace, wordingFor, upgradeWords };
