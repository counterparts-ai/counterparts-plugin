// @bun
import {
  EXIT,
  customConfigPath,
  describeDirRefusal,
  exitFor,
  hostConfigFor,
  openCounterpart,
  openStoreAt,
  prefixedRefusal,
  snapshotsDirBeside
} from "./chunk-dde3ff31.js";
import {
  BLANK_INFIX,
  IMPORTED_INFIX,
  OPEN_WINDOW_MS,
  PARKED_INFIX,
  STORE_IMPORTED_KEY,
  configLines,
  confirmationWord,
  copyToFreeBackup,
  guardedMove,
  humanBytes,
  importMarkerPath,
  look,
  nextStepLines,
  park,
  parkedPath,
  performRollback,
  performRollbackUndo,
  planLines,
  planRollback,
  planRollbackUndo,
  planStartFresh,
  planUndo,
  previousVersion,
  readHolders,
  readImportMarker,
  readLiveness,
  realProcessLister,
  realSpawner,
  rollbackLines,
  rollbackPlanLines,
  sessionsNote,
  sight,
  sightSettings,
  tilde,
  undoLines,
  uninstall,
  uninstallJson,
  unparsedSettingsWhy,
  unwire,
  upgradeAgain,
  wire,
  writeSettings
} from "./chunk-9bef5ed9.js";
import {
  BIN,
  CONFIG_FILE,
  DEFAULT_STORE_DIR,
  MCP_SCRIPT,
  MCP_SERVER_NAME,
  ask,
  bringParkedBack,
  budgetRefusal,
  configObject,
  desktopConfigPath,
  hookCommand,
  hostConfigBase,
  hostMcpFile,
  hostSettingsDir,
  installLayout,
  isOurDesktopEntry,
  isPromptAborted,
  layoutRefusal,
  mcpCommand,
  parkedSiblings,
  resolveEmbedderBlock,
  runCommand,
  settingsBlock,
  shellQuote,
  throwawayDefaultRefusal,
  typed,
  ui,
  writeOnce
} from "./chunk-d7d09cb0.js";
import {
  CODEX_AGENTS_TEXT
} from "./chunk-5bda8ab5.js";
import {
  sidebarStatusPath,
  writeSidebarStatus
} from "./chunk-d2dc950b.js";
import {
  PLUGIN_TABLE_UPDATE,
  STATIC_WEIGHTS_ENV,
  tableOnDisk
} from "./chunk-9b4d69b5.js";
import {
  updateSwitch
} from "./chunk-ebc4b707.js";
import {
  installRoute
} from "./chunk-55392637.js";
import {
  byRoute,
  npmTableCommand
} from "./chunk-85a9ca6e.js";
import {
  TUNABLES,
  zoneBeside
} from "./chunk-a28ac745.js";
import {
  CONFIG_ENV,
  CONFIG_FLAG,
  defaultConfigPath
} from "./chunk-8578025b.js";
import {
  installedVersion
} from "./chunk-ade0ea37.js";
import {
  NEW_INSTALL_DREAMING_LINE,
  beginNewInstall
} from "./chunk-ba607c3a.js";
import {
  BINARY,
  CODEX_HOST,
  DESKTOP_ALWAYS_ALLOW,
  MODULE_EXT,
  entryScript,
  hostInvocation,
  hostPath,
  readsHostUserConfig,
  scriptArgs
} from "./chunk-92f1ae95.js";
import {
  PAGE_HOST_BUDGET_BYTES,
  plantTold
} from "./chunk-3400e54b.js";
import {
  dateOf,
  readRollbackHold,
  storeExists
} from "./chunk-797d98c2.js";
import {
  DATABASE_FILE,
  PRE_ROWS_READABLE_BY,
  defaultSnapshotsDir,
  isWithin,
  resolveZone
} from "./chunk-04a2ee62.js";

// src/adapters/cli/desktop.ts
import { existsSync, readFileSync } from "fs";
import { dirname } from "path";
var DATA_DIR_VAR = "COUNTERPARTS_DATA_DIR";
function desktopUnavailable(platform = process.platform, home) {
  if (platform === "darwin")
    return null;
  if (home !== undefined && existsSync(dirname(desktopConfigPath(home))))
    return null;
  return platform === "linux" ? "Claude Desktop is not available on Linux, so there is nothing to connect. Nothing was changed; `counterparts install` connects Claude Code." : `Connecting Claude Desktop is only supported on macOS so far (this is ${platform}). Nothing was changed.`;
}
function desktopEntry(store, exe, configPath) {
  return {
    command: exe,
    args: scriptArgs(MCP_SCRIPT, exe),
    env: {
      [DATA_DIR_VAR]: store,
      ...configPath === undefined || configPath.length === 0 ? {} : { [CONFIG_ENV]: configPath }
    }
  };
}
function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}
function sameEntry(a, b) {
  return JSON.stringify(a) === JSON.stringify(b);
}
function connectDesktop(input) {
  const path = desktopConfigPath(input.home);
  try {
    const sight2 = sightSettings(path, input.home);
    if (sight2.refusal !== null)
      return { outcome: "refused", path, backup: null, detail: sight2.refusal };
    const servers = sight2.value["mcpServers"];
    if (servers !== undefined && !isRecord(servers)) {
      return {
        outcome: "refused",
        path,
        backup: null,
        detail: `refused: "mcpServers" in ${path} is not an object. Nothing was changed; add the entry by hand.`
      };
    }
    const entry = desktopEntry(input.store, input.exe, input.configPath);
    const prior = servers?.[MCP_SERVER_NAME];
    if (prior !== undefined && sameEntry(prior, entry))
      return { outcome: "already", path, backup: null, detail: null };
    const value = { ...sight2.value, mcpServers: { ...servers ?? {}, [MCP_SERVER_NAME]: entry } };
    const wrote = writeSettings(sight2, value, input.now);
    if (wrote.error !== null)
      return { outcome: "failed", path, backup: wrote.backup, detail: wrote.error };
    return prior === undefined ? { outcome: "added", path, backup: wrote.backup, detail: null } : { outcome: "updated", path, backup: wrote.backup, detail: null, previousStore: dataDirOf(prior) };
  } catch (err) {
    return { outcome: "failed", path, backup: null, detail: String(err.message ?? err) };
  }
}
function repairDesktop(input) {
  const path = desktopConfigPath(input.home);
  try {
    const read = readObject(path);
    if (read.state === "absent")
      return { outcome: "none", path, backup: null, detail: null };
    if (read.state === "unreadable") {
      const sight3 = sightSettings(path, input.home);
      if (sight3.refusal === null)
        return { outcome: "none", path, backup: null, detail: null };
      return { outcome: "refused", path, backup: null, detail: unreadableWhy(path, input.home) };
    }
    const servers = read.value["mcpServers"];
    const prior = isRecord(servers) ? servers[MCP_SERVER_NAME] : undefined;
    if (!isOurDesktopEntry(prior))
      return { outcome: "none", path, backup: null, detail: null };
    const want = { ...prior, command: input.exe, args: scriptArgs(MCP_SCRIPT, input.exe) };
    if (JSON.stringify(want) === JSON.stringify(prior))
      return { outcome: "current", path, backup: null, detail: null };
    if (input.desktopRunning !== false) {
      return { outcome: "desktop-running", path, backup: null, detail: null, unknownRunning: input.desktopRunning === null };
    }
    if (input.dryRun)
      return { outcome: "would-repair", path, backup: null, detail: null };
    const sight2 = sightSettings(path, input.home);
    if (sight2.refusal !== null)
      return { outcome: "refused", path, backup: null, detail: sight2.refusal };
    const value = { ...sight2.value, mcpServers: { ...servers, [MCP_SERVER_NAME]: want } };
    const wrote = writeSettings(sight2, value, input.now);
    if (wrote.error !== null)
      return { outcome: "failed", path, backup: wrote.backup, detail: wrote.error };
    return { outcome: "repaired", path, backup: wrote.backup, detail: null };
  } catch (err) {
    return { outcome: "failed", path, backup: null, detail: String(err.message ?? err) };
  }
}
function unreadableWhy(path, home) {
  const where = tilde(path, home);
  const unsure = "connect cannot tell whether it holds a counterparts entry, so nothing in it was changed";
  let raw;
  try {
    raw = readFileSync(path, "utf8");
  } catch (err) {
    return `${where} could not be read (${String(err.message ?? err)}): ${unsure}.`;
  }
  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch (err) {
    const why = unparsedSettingsWhy(raw);
    if (why !== null)
      return `${where} ${why}. Until then ${unsure}.`;
    return `${where} does not parse as JSON (${String(err.message ?? err)}): ${unsure}. If you connected Claude Desktop, fix the file and run \`${BIN.cli} connect\` again.`;
  }
  return `${where} parses, but ${Array.isArray(parsed) ? "as an array" : `as a ${typeof parsed}`} rather than an object: ${unsure}.`;
}
function readObject(path) {
  if (!existsSync(path))
    return { state: "absent", value: {} };
  try {
    const parsed = JSON.parse(readFileSync(path, "utf8"));
    return isRecord(parsed) ? { state: "read", value: parsed } : { state: "unreadable", value: {} };
  } catch {
    return { state: "unreadable", value: {} };
  }
}
function dataDirOf(entry) {
  if (!isRecord(entry))
    return null;
  const env = entry["env"];
  if (!isRecord(env))
    return null;
  const dir = env[DATA_DIR_VAR];
  return typeof dir === "string" && dir.length > 0 ? dir : null;
}
function readDesktop(home, env = {}, readsUserConfig = readsHostUserConfig()) {
  const path = desktopConfigPath(home);
  const read = readObject(path);
  const servers = read.value["mcpServers"];
  const ours = isRecord(servers) ? servers[MCP_SERVER_NAME] : undefined;
  const codeServers = readsUserConfig ? readObject(hostMcpFile(hostConfigBase(home, env))).value["mcpServers"] : undefined;
  const codeOurs = isRecord(codeServers) ? codeServers[MCP_SERVER_NAME] : undefined;
  return {
    path,
    state: read.state === "absent" ? "absent" : read.state === "unreadable" ? "unreadable" : ours === undefined ? "no-entry" : "entry",
    dataDir: dataDirOf(ours),
    codeTab: codeOurs !== undefined,
    codeDataDir: dataDirOf(codeOurs)
  };
}

// src/adapters/cli/codex.ts
import { chmodSync, existsSync as existsSync2, lstatSync, mkdirSync, readFileSync as readFileSync2, realpathSync, renameSync, rmSync, statSync, writeFileSync } from "fs";
import { dirname as dirname2, join } from "path";

// src/adapters/codex/wire.ts
var CODEX_EVENTS = [
  { event: "SessionStart", key: "session_start", context: true },
  { event: "UserPromptSubmit", key: "user_prompt_submit", context: true },
  { event: "Stop", key: "stop", context: false },
  { event: "SessionEnd", key: "session_end", context: false }
];
var CODEX_MCP_NAME = "counterparts";
var CODEX_HOOK_MARK = /(^|[/\\])adapters[/\\]codex[/\\]bin[/\\]hook\.(ts|js|mjs)(?=$|["'\s])/;
function isOurCodexCommand(command) {
  return typeof command === "string" && CODEX_HOOK_MARK.test(command);
}
function isRecord2(v) {
  return v !== null && typeof v === "object" && !Array.isArray(v);
}
function codexHandler(command, context, event = "") {
  return {
    type: "command",
    command,
    timeout: event === "SessionEnd" ? TUNABLES.CODEX_SESSION_END_TIMEOUT_S : TUNABLES.CODEX_HOOK_TIMEOUT_S,
    ...context ? { additionalContextLimit: TUNABLES.CODEX_CONTEXT_LIMIT_TOKENS } : {}
  };
}
function ourPositions(doc) {
  const out = [];
  const hooks = isRecord2(doc) && isRecord2(doc["hooks"]) ? doc["hooks"] : {};
  for (const e of CODEX_EVENTS) {
    const groups = hooks[e.event];
    if (!Array.isArray(groups))
      continue;
    groups.forEach((g, gi) => {
      if (!isRecord2(g) || !Array.isArray(g["hooks"]))
        return;
      g["hooks"].forEach((h, hi) => {
        if (isRecord2(h) && isOurCodexCommand(h["command"]))
          out.push({ event: e.event, key: e.key, group: gi, handler: hi, command: h["command"] });
      });
    });
  }
  return out;
}
function mergeCodexHooks(doc, command, direction) {
  const next = isRecord2(doc) ? structuredClone(doc) : {};
  const hooks = isRecord2(next["hooks"]) ? next["hooks"] : {};
  const events = [];
  const shifted = [];
  let foreignKept = 0;
  let changed = false;
  for (const e of CODEX_EVENTS) {
    const raw = hooks[e.event];
    const groups = Array.isArray(raw) ? [...raw] : [];
    const want = codexHandler(command, e.context, e.event);
    let seen = false;
    let outcome = direction === "wire" ? "added" : "absent";
    let lastOurs = -1;
    const outGroups = [];
    for (const group of groups) {
      if (!isRecord2(group) || !Array.isArray(group["hooks"])) {
        outGroups.push(group);
        continue;
      }
      const kept = [];
      let touched = false;
      for (const h of group["hooks"]) {
        if (!(isRecord2(h) && isOurCodexCommand(h["command"]))) {
          kept.push(h);
          if (isRecord2(h) && typeof h["command"] === "string")
            foreignKept += 1;
          continue;
        }
        touched = true;
        if (direction === "unwire" || seen) {
          if (direction === "unwire")
            outcome = "removed";
          changed = true;
          continue;
        }
        seen = true;
        const same = JSON.stringify(h) === JSON.stringify(want);
        outcome = same ? "already" : "updated";
        if (!same)
          changed = true;
        kept.push(want);
      }
      if (touched)
        lastOurs = outGroups.length;
      if (touched && kept.length === 0)
        continue;
      outGroups.push(touched ? { ...group, hooks: kept } : group);
    }
    if (direction === "unwire" && outcome === "removed" && lastOurs >= 0 && lastOurs < outGroups.length)
      shifted.push(e.event);
    if (direction === "wire" && !seen) {
      outGroups.push({ hooks: [want] });
      changed = true;
    }
    if (outGroups.length > 0)
      hooks[e.event] = outGroups;
    else
      delete hooks[e.event];
    events.push({ event: e.event, outcome });
  }
  if (Object.keys(hooks).length > 0 || isRecord2(next["hooks"]))
    next["hooks"] = hooks;
  return { doc: next, changed, events, foreignKept, shifted };
}
function tomlString(s) {
  return JSON.stringify(s);
}
function codexMcpBlock(command, args, env) {
  const envPairs = Object.entries(env).map(([k, v]) => `${k} = ${tomlString(v)}`);
  return [
    "# Written by `counterparts connect --host codex`; `counterparts disconnect --host codex` removes it.",
    `[mcp_servers.${CODEX_MCP_NAME}]`,
    `command = ${tomlString(command)}`,
    `args = [${args.map(tomlString).join(", ")}]`,
    `env = { ${envPairs.join(", ")} }`
  ].join(`
`);
}
var HEADER = /^\s*\[\[?\s*([^\]]+?)\s*\]\]?\s*(#.*)?$/;
var OUR_TABLE = new RegExp(`^mcp_servers\\s*\\.\\s*(?:"${CODEX_MCP_NAME}"|${CODEX_MCP_NAME})(\\s*\\..*)?$`);
var BLOCK_COMMENT = /^#\s*Written by `counterparts connect --host codex`/;
var SCALAR = /^(""|\d{4}-\d{2}-\d{2}[ T]\S+|[^\s,[\]{}"]+)$/;
var COMMENT_OR_BLANK = /^\s*(#.*)?$/;
function headerOf(line) {
  const m = HEADER.exec(line);
  return m === null ? null : m[1];
}
function scanToml(text) {
  const out = [];
  let open = null;
  for (const line of text.split(`
`)) {
    const startedIn = open !== null;
    let code = "";
    let unterminated = false;
    let i = 0;
    while (i < line.length) {
      if (open !== null) {
        const j = line.indexOf(open, i);
        if (j < 0) {
          i = line.length;
          break;
        }
        open = null;
        i = j + 3;
        continue;
      }
      const c = line[i];
      if (c === "#")
        break;
      if (line.startsWith('"""', i) || line.startsWith("'''", i)) {
        open = line.startsWith('"""', i) ? '"""' : "'''";
        code += '""';
        i += 3;
        continue;
      }
      if (c === '"') {
        i += 1;
        while (i < line.length && line[i] !== '"')
          i += line[i] === "\\" ? 2 : 1;
        if (i >= line.length)
          unterminated = true;
        i += 1;
        code += '""';
        continue;
      }
      if (c === "'") {
        const j = line.indexOf("'", i + 1);
        if (j < 0)
          unterminated = true;
        i = j < 0 ? line.length : j + 1;
        code += '""';
        continue;
      }
      code += c;
      i += 1;
    }
    out.push({ text: line, header: startedIn ? null : headerOf(line), inString: startedIn, code, openAfter: open !== null, unterminated });
  }
  return out;
}
function tomlProblem(text) {
  let depth = 0;
  const lines = scanToml(text);
  for (const [n, l] of lines.entries()) {
    if (l.unterminated)
      return `line ${String(n + 1)} has a string that is never closed`;
    if (l.inString)
      continue;
    const code = l.code.trim();
    const count = (s, re) => (s.match(re) ?? []).length;
    if (depth > 0) {
      depth += count(code, /[[{]/g) - count(code, /[\]}]/g);
      if (depth < 0)
        return `line ${String(n + 1)} closes a bracket nothing opened`;
      continue;
    }
    if (code.length === 0)
      continue;
    if (/^\[\[?[^[\]]+\]\]?$/.test(code))
      continue;
    const kv = /^([A-Za-z0-9_\-"]+(?:\s*\.\s*[A-Za-z0-9_\-"]+)*)\s*=\s*(\S.*)$/.exec(code);
    if (kv === null)
      return `line ${String(n + 1)} is not a table, a key = value, or a comment`;
    const value = kv[2].trim();
    if (!/[[{]/.test(value) && !SCALAR.test(value))
      return `line ${String(n + 1)} has more after its value than one value`;
    depth += count(value, /[[{]/g) - count(value, /[\]}]/g);
    if (depth < 0)
      return `line ${String(n + 1)} closes a bracket nothing opened`;
  }
  if (lines.length > 0 && lines[lines.length - 1].openAfter)
    return "a multi-line string is never closed";
  if (depth > 0)
    return "an array or inline table is never closed";
  return null;
}
function dropTables(text, drop) {
  const out = [];
  let skipping = false;
  let skipped = [];
  let dropped = 0;
  const release = (atEnd) => {
    let k = skipped.length;
    while (k > 0 && COMMENT_OR_BLANK.test(skipped[k - 1]))
      k -= 1;
    const tail = skipped.slice(k);
    out.push(...atEnd ? tail.filter((s) => s.trim().length > 0) : tail);
    skipped = [];
  };
  for (const l of scanToml(text)) {
    if (l.header !== null) {
      if (skipping)
        release(false);
      skipping = drop(l.header);
      if (skipping) {
        dropped += 1;
        if (out.length > 0 && BLOCK_COMMENT.test(out[out.length - 1] ?? ""))
          out.pop();
        continue;
      }
    }
    if (skipping)
      skipped.push(l.text);
    else
      out.push(l.text);
  }
  if (skipping)
    release(true);
  return { text: out.join(`
`), dropped };
}
function foreignShapedMcp(text) {
  let inServers = false;
  for (const l of scanToml(text)) {
    if (l.inString)
      continue;
    if (l.header !== null) {
      inServers = l.header === "mcp_servers";
      continue;
    }
    if (/^\s*mcp_servers\s*\.\s*"?counterparts"?\s*[.=]/.test(l.code))
      return true;
    if (inServers && /^\s*"*counterparts"*\s*[.=]/.test(l.code))
      return true;
  }
  return false;
}
function hasCodexMcp(text) {
  return scanToml(text).some((l) => l.header !== null && OUR_TABLE.test(l.header));
}
function codexMcpEntry(text) {
  let inOurs = false;
  let found = false;
  const out = {};
  for (const l of scanToml(text)) {
    if (l.header !== null) {
      const n = l.header.replace(/\s+/g, "");
      inOurs = n === `mcp_servers.${CODEX_MCP_NAME}` || n === `mcp_servers."${CODEX_MCP_NAME}"`;
      found = found || inOurs;
      continue;
    }
    if (!inOurs || l.inString)
      continue;
    const m = /^\s*([A-Za-z0-9_-]+)\s*=\s*(.*)$/.exec(l.text);
    if (m !== null)
      out[m[1]] = m[2].trim();
  }
  return found ? out : null;
}
function mergeCodexMcp(text, block) {
  const had = hasCodexMcp(text);
  const { text: without } = dropTables(text, (n) => OUR_TABLE.test(n));
  if (block === null)
    return { text: without, changed: had, had };
  const base = without.replace(/\n+$/, "");
  const next = `${base.length === 0 ? "" : `${base}

`}${block}
`;
  return { text: next, changed: next !== text, had };
}
function stateKey(hooksPath, p) {
  return `${hooksPath}:${p.key}:${String(p.group)}:${String(p.handler)}`;
}
function stateKeyOf(header) {
  const m = /^hooks\s*\.\s*state\s*\.\s*"((?:[^"\\]|\\.)*)"$/.exec(header);
  if (m === null)
    return null;
  try {
    return JSON.parse(`"${m[1]}"`);
  } catch {
    return null;
  }
}
function hookStates(text) {
  const out = new Map;
  let current = null;
  for (const l of scanToml(text)) {
    if (l.header !== null) {
      current = stateKeyOf(l.header);
      if (current !== null)
        out.set(current, { trusted: false, enabled: true });
      continue;
    }
    if (current === null || l.inString)
      continue;
    const row = out.get(current);
    if (row === undefined)
      continue;
    if (/^\s*trusted_hash\s*=\s*"sha256:[0-9a-f]+"/.test(l.text))
      out.set(current, { ...row, trusted: true });
    if (/^\s*enabled\s*=\s*false\b/.test(l.text))
      out.set(current, { ...row, enabled: false });
  }
  return out;
}
function dropHookStates(text, keys) {
  return dropTables(text, (n) => {
    const key = stateKeyOf(n);
    return key !== null && keys.has(key);
  });
}
function trustOf(positions, states, hooksPaths) {
  return positions.map((p) => {
    for (const path of hooksPaths) {
      const s = states.get(stateKey(path, p));
      if (s === undefined)
        continue;
      if (!s.enabled)
        return { event: p.event, state: "disabled" };
      if (s.trusted)
        return { event: p.event, state: "trusted" };
    }
    return { event: p.event, state: "unapproved" };
  });
}
function codexMemoriesOn(text) {
  let inFeatures = false;
  for (const l of scanToml(text)) {
    if (l.header !== null) {
      inFeatures = l.header === "features";
      continue;
    }
    if (l.inString)
      continue;
    if (inFeatures && /^\s*memories\s*=\s*true\b/.test(l.code))
      return true;
    if (/^\s*features\s*\.\s*memories\s*=\s*true\b/.test(l.code))
      return true;
  }
  return false;
}
function formatLike(previous, doc) {
  const indent = previous === null ? "  " : /\n([ \t]+)\S/.exec(previous)?.[1] ?? "  ";
  const eol = previous !== null && previous.includes(`\r
`) ? `\r
` : `
`;
  const body = JSON.stringify(doc, null, indent).replace(/\n/g, eol);
  return previous === null || /\r?\n$/.test(previous) ? `${body}${eol}` : body;
}
var CODEX_AGENTS_BEGIN = "<!-- counterparts:begin (written by `counterparts connect --host codex`; `counterparts disconnect --host codex` removes it) -->";
var CODEX_AGENTS_END = "<!-- counterparts:end -->";
var AGENTS_BEGIN_MARK = "<!-- counterparts:begin";
function agentsSpan(text) {
  const from = text.indexOf(AGENTS_BEGIN_MARK);
  const end = text.indexOf(CODEX_AGENTS_END);
  if (from === -1 && end === -1)
    return null;
  if (from === -1 || end < from)
    return "broken";
  if (text.indexOf(AGENTS_BEGIN_MARK, from + 1) !== -1 || text.indexOf(CODEX_AGENTS_END, end + 1) !== -1)
    return "broken";
  return { from, to: end + CODEX_AGENTS_END.length };
}
function hasCodexAgents(text) {
  const span = agentsSpan(text);
  return span !== null && span !== "broken";
}
function mergeCodexAgents(text, block) {
  const span = agentsSpan(text);
  if (span === "broken")
    return { text, changed: false, had: true, broken: true };
  const eol = text.includes(`\r
`) ? `\r
` : `
`;
  const ours = block === null ? null : [CODEX_AGENTS_BEGIN, ...block.split(`
`), CODEX_AGENTS_END].join(eol);
  if (span === null) {
    if (ours === null)
      return { text, changed: false, had: false, broken: false };
    const gap = text.length === 0 ? "" : text.endsWith(`
`) ? eol : eol + eol;
    return { text: text + gap + ours + eol, changed: true, had: false, broken: false };
  }
  let { from, to } = span;
  if (ours !== null) {
    const next = text.slice(0, from) + ours + text.slice(to);
    return { text: next, changed: next !== text, had: true, broken: false };
  }
  if (text.startsWith(eol, to))
    to += eol.length;
  if (text.slice(0, from).endsWith(eol + eol))
    from -= eol.length;
  return { text: text.slice(0, from) + text.slice(to), changed: true, had: true, broken: false };
}

// src/adapters/cli/codex.ts
var CODEX_HOOK_SCRIPT = entryScript(new URL("../codex/bin/hook.ts", new URL("../adapters/cli/codex.ts", import.meta.url).href));
function codexHome(home, env) {
  const named = env["CODEX_HOME"];
  return typeof named === "string" && named.length > 0 ? named : join(home, ".codex");
}
var CODEX_AGENTS_FILES = ["AGENTS.override.md", "AGENTS.md"];
function codexHookCommand(configPath, exe = process.execPath) {
  const base = runCommand(CODEX_HOOK_SCRIPT, exe);
  return configPath === undefined || configPath.length === 0 ? base : `${base} ${CONFIG_FLAG} ${shellQuote(hostPath(configPath))}`;
}
function codexMcpTable(store, configPath, exe = process.execPath) {
  const { command, args } = hostInvocation(MCP_SCRIPT, exe);
  return codexMcpBlock(command, [...args, "--host", CODEX_HOST], {
    COUNTERPARTS_DATA_DIR: store,
    ...configPath === undefined || configPath.length === 0 ? {} : { [CONFIG_ENV]: configPath }
  });
}
function writeWhole(path, text) {
  const target = isLink(path) ? realpathSync(path) : path;
  mkdirSync(dirname2(target), { recursive: true });
  const tmp = `${target}.counterparts-${String(process.pid)}.tmp`;
  try {
    writeFileSync(tmp, text, { mode: 384 });
    if (existsSync2(target))
      chmodSync(tmp, statSync(target).mode & 511);
    renameSync(tmp, target);
  } catch (err) {
    rmSync(tmp, { force: true });
    throw err;
  }
}
function isLink(path) {
  try {
    return lstatSync(path).isSymbolicLink();
  } catch {
    return false;
  }
}
function readExactly(path) {
  let bytes;
  try {
    bytes = readFileSync2(path);
  } catch (err) {
    if (err.code !== "ENOENT")
      throw err;
    if (isLink(path))
      throw new Error("it is a link to a file that isn't there");
    return null;
  }
  try {
    return new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(bytes);
  } catch {
    throw new Error("it is not UTF-8 text");
  }
}
function readText(path) {
  try {
    return readFileSync2(path, "utf8");
  } catch {
    return null;
  }
}
function wireCodex(input, direction) {
  const { io, home, now } = input;
  const codex = codexHome(home, input.env);
  const hooksPath = join(codex, "hooks.json");
  const tomlPath = join(codex, "config.toml");
  const exe = input.exe ?? process.execPath;
  if (direction === "wire" && (input.platform ?? process.platform) === "win32") {
    io.err("refused: Counterparts does not support Codex on Windows yet (its hooks need a Windows command line, a follow-up). Nothing has changed.");
    return "refused";
  }
  const raws = new Map;
  for (const path of [hooksPath, tomlPath, ...CODEX_AGENTS_FILES.map((f) => join(codex, f))]) {
    try {
      raws.set(path, readExactly(path));
    } catch (err) {
      io.err(`refused: ${tilde(path, home)} could not be read (${err instanceof Error ? err.message : String(err)}), so none of Codex's files was changed. Fix that file (or move it aside), then run this again.`);
      io.err("Nothing has changed.");
      return "refused";
    }
  }
  const hooksRaw = raws.get(hooksPath) ?? null;
  let hooksDoc = {};
  if (hooksRaw !== null && hooksRaw.trim().length > 0) {
    try {
      hooksDoc = JSON.parse(hooksRaw);
    } catch {
      io.err(`refused: ${tilde(hooksPath, home)} is not JSON this command can read, so it was left as it is. Fix it (or move it aside) and run this again.`);
      io.err("Nothing has changed.");
      return "refused";
    }
  }
  const tomlRaw = raws.get(tomlPath) ?? "";
  const problem = tomlProblem(tomlRaw);
  if (problem !== null) {
    io.err(`refused: ${tilde(tomlPath, home)} does not read as TOML (${problem}), so none of Codex's files was changed. Fix that line (Codex will not start with it either), then run this again.`);
    io.err("Nothing has changed.");
    return "refused";
  }
  if (foreignShapedMcp(tomlRaw)) {
    io.err(`refused: ${tilde(tomlPath, home)} names a "${CODEX_MCP_NAME}" MCP server in a form this command does not edit (an inline or dotted key). ` + `Remove that entry by hand, or run \`codex mcp remove ${CODEX_MCP_NAME}\`, then run this again.`);
    io.err("Nothing has changed.");
    return "refused";
  }
  const command = codexHookCommand(input.custom ? input.configPath : undefined, exe);
  const before = ourPositions(hooksDoc);
  const hooks = mergeCodexHooks(hooksDoc, command, direction);
  let toml = mergeCodexMcp(tomlRaw, direction === "wire" ? codexMcpTable(input.store, input.custom ? input.configPath : undefined, exe) : null);
  let statesDropped = 0;
  if (direction === "unwire" && before.length > 0) {
    const keys = new Set(before.map((p) => stateKey(hooksPath, p)));
    const dropped = dropHookStates(toml.text, keys);
    statesDropped = dropped.dropped;
    if (dropped.dropped > 0)
      toml = { ...toml, text: dropped.text, changed: true };
  }
  const agentsAll = CODEX_AGENTS_FILES.map((name) => ({ path: join(codex, name), raw: raws.get(join(codex, name)) ?? null }));
  const reads = agentsAll.find((f) => f.raw !== null && f.raw.trim().length > 0)?.path ?? join(codex, "AGENTS.md");
  const agents = agentsAll.filter((f) => direction === "wire" ? f.path === reads : f.raw !== null).map((f) => ({ ...f, ...mergeCodexAgents(f.raw ?? "", direction === "wire" ? CODEX_AGENTS_TEXT : null) }));
  const verb = direction === "wire" ? "connect" : "disconnect";
  if (input.dryRun === true) {
    io.out(`Codex (${verb}, dry run \u2014 nothing written):`);
    for (const e of hooks.events)
      io.out(`  hook ${e.event}: ${e.outcome}`);
    io.out(`  MCP server "${CODEX_MCP_NAME}" in ${tilde(tomlPath, home)}: ${toml.changed ? direction === "wire" ? toml.had ? "updated" : "added" : "removed" : "unchanged"}`);
    for (const a of agents)
      io.out(`  memory lines in ${tilde(a.path, home)}: ${a.broken ? "only part of our note is there, so it would be left alone" : a.changed ? direction === "wire" ? a.had ? "updated" : "added" : "removed" : "unchanged"}`);
    return "ok";
  }
  try {
    if (hooks.changed && !(direction === "unwire" && hooksRaw === null)) {
      if (hooksRaw !== null)
        io.out(`Backed up ${tilde(hooksPath, home)} to ${tilde(copyToFreeBackup(hooksPath, now), home)}.`);
      writeWhole(hooksPath, formatLike(hooksRaw, hooks.doc));
    }
    if (toml.changed) {
      if (existsSync2(tomlPath))
        io.out(`Backed up ${tilde(tomlPath, home)} to ${tilde(copyToFreeBackup(tomlPath, now), home)}.`);
      writeWhole(tomlPath, toml.text);
    }
    for (const a of agents) {
      if (!a.changed)
        continue;
      if (a.raw !== null)
        io.out(`Backed up ${tilde(a.path, home)} to ${tilde(copyToFreeBackup(a.path, now), home)}.`);
      if (direction === "unwire" && a.text.length === 0 && !isLink(a.path))
        rmSync(a.path);
      else
        writeWhole(a.path, a.text);
    }
  } catch (err) {
    io.err(`failed: could not write Codex's files (${err instanceof Error ? err.message : String(err)}). What was backed up is beside each file.`);
    return "failed";
  }
  for (const a of agents) {
    if (a.broken) {
      io.err(`Codex instructions: ${tilde(a.path, home)} holds only part of the Counterparts block, so it was left as it is. Delete the lines from "counterparts:begin" to "counterparts:end" by hand${direction === "wire" ? ", then run this again" : ""}.`);
    }
  }
  const changed = hooks.events.filter((e) => e.outcome !== "already" && e.outcome !== "absent");
  if (direction === "wire") {
    io.out(hooks.changed ? `Codex hooks: ${changed.map((e) => `${e.event} ${e.outcome}`).join(", ")} in ${tilde(hooksPath, home)} (${String(hooks.foreignKept)} other hook${hooks.foreignKept === 1 ? "" : "s"} left as they were).` : `Codex hooks: already in ${tilde(hooksPath, home)}; nothing changed.`);
    io.out(toml.changed ? `Codex MCP server "${CODEX_MCP_NAME}": ${toml.had ? "updated" : "added"} in ${tilde(tomlPath, home)}.` : `Codex MCP server "${CODEX_MCP_NAME}": already in ${tilde(tomlPath, home)}; nothing changed.`);
    for (const a of agents) {
      if (a.broken)
        continue;
      io.out(a.changed ? `Codex instructions: ${a.had ? "updated" : "added"} a short note in ${tilde(a.path, home)} telling Codex to use the memory. The rest of that file is as it was.` : `Codex instructions: already in ${tilde(a.path, home)}; nothing changed.`);
    }
    io.out("");
    io.out("One step is yours: Codex runs a new hook only once you approve it.");
    io.out("  1. Start Codex, type /hooks, and approve the four Counterparts hooks (SessionStart, UserPromptSubmit, Stop, SessionEnd).");
    io.out("  2. Quit Codex and start it again. The next session wakes with the memory.");
    io.out(agents.some((a) => a.broken) ? "Until then the memory tools work and the hooks are skipped. `counterparts doctor` says which hooks are approved." : "Until then Codex looks things up and saves when it judges it should, and the hooks are skipped. `counterparts doctor` says which hooks are approved.");
    io.out("Codex reads this memory as itself, not as your counterpart, and runs no dreams or reflection: those stay in Claude.");
  } else {
    io.out(changed.length > 0 ? `Codex hooks: removed ours from ${tilde(hooksPath, home)}; every other hook was left as it was.` : `Codex hooks: none of ours in ${tilde(hooksPath, home)}; nothing changed.`);
    if (hooks.shifted.length > 0) {
      io.out(`  Another tool's hook came after ours in ${hooks.shifted.join(", ")}: Codex keys approval by position, so it may ask you to approve that tool's hook again in /hooks.`);
    }
    io.out(toml.had ? `Codex MCP server "${CODEX_MCP_NAME}": removed from ${tilde(tomlPath, home)}${statesDropped > 0 ? `, with its ${String(statesDropped)} hook approval row${statesDropped === 1 ? "" : "s"}` : ""}.` : `Codex MCP server "${CODEX_MCP_NAME}": not in ${tilde(tomlPath, home)}; nothing changed.`);
    for (const a of agents)
      if (a.changed)
        io.out(`Codex instructions: removed our note from ${tilde(a.path, home)}; the rest is as it was.`);
    io.out("Your memory is not touched.");
  }
  return "ok";
}
function codexWired(home, env) {
  const codex = codexHome(home, env);
  let doc = {};
  try {
    doc = JSON.parse(readText(join(codex, "hooks.json")) ?? "{}");
  } catch {
    doc = {};
  }
  return ourPositions(doc).length > 0 || hasCodexMcp(readText(join(codex, "config.toml")) ?? "") || CODEX_AGENTS_FILES.some((f) => hasCodexAgents(readText(join(codex, f)) ?? ""));
}

// src/adapters/cli/commands-install.ts
import { existsSync as existsSync3, readFileSync as readFileSync3 } from "fs";
import { homedir } from "os";
import { dirname as dirname3, join as join2, resolve } from "path";
var RECALL_ON_LINE = "Recall by meaning: on. A small model runs on your machine and sends nothing anywhere.";
function updateCheckLine(config) {
  return "Updates: once a day Counterparts asks registry.npmjs.org for the newest version number; it sends " + `nothing about you or your memory. To turn that off, set "updateCheck": false in ${config}.`;
}
function installCommand(parsed, io, env, home, named, opts = {}) {
  const dirFlag = typeof parsed.flags["dir"] === "string" ? parsed.flags["dir"] : undefined;
  const home_ = home ?? homedir();
  const custom = named !== undefined && named.source !== "default" && resolve(named.path) !== defaultConfigPath(home_) ? named.path : undefined;
  const layout = installLayout(dirFlag, env, home_, custom);
  const refusal = layoutRefusal(layout);
  if (refusal !== null) {
    io.err(refusal);
    return EXIT.refused;
  }
  const throwaway = throwawayDefaultRefusal(layout, env, home_);
  if (throwaway !== null) {
    io.err(throwaway);
    return EXIT.refused;
  }
  if (opts.parkedNotice !== false && !existsSync3(layout.base)) {
    const found = parkedSiblings(layout.base, home_);
    if (found.length > 0) {
      io.out(`Memory was set aside beside ${tilde(layout.base, home_)} and is NOT being brought back:`);
      for (const one of found) {
        io.out(`  ${tilde(one.path, home_)}  ${one.refusal === null ? humanBytes(one.bytes) : "(cannot be brought back \u2014 run install at a terminal for the reason)"}`);
      }
      io.out("This makes a SECOND, blank store beside it. To bring that one back instead,");
      io.out(`run \`${BIN.cli} install\` at a terminal: it asks first, and moves nothing on its own.`);
      io.out("");
    }
  }
  let budgetBytes;
  const budgetFlag = parsed.flags["budget"];
  if (typeof budgetFlag === "string" && budgetFlag.length > 0) {
    const why = budgetRefusal(budgetFlag);
    if (why !== null) {
      io.err(why);
      return EXIT.refused;
    }
    budgetBytes = Number(budgetFlag);
  } else if (opts.defaultBudget !== false && !existsSync3(layout.config)) {
    budgetBytes = DEFAULT_BUDGET_BYTES;
  }
  const name = typeof parsed.flags["name"] === "string" ? parsed.flags["name"] : undefined;
  const force = parsed.flags["force"] === true;
  const embedderOn = parsed.flags["embedder"] === true;
  const embedderOff = parsed.flags["no-embedder"] === true;
  if (embedderOn && embedderOff) {
    io.err("refused: --embedder and --no-embedder were both given. Pick one; nothing was written.");
    return EXIT.usage;
  }
  const embedderSaid = embedderOn ? true : embedderOff ? false : opts.defaultEmbedder === true && !existsSync3(layout.config) ? true : undefined;
  const existed = storeExists(layout.store);
  let store;
  try {
    store = openStoreAt({ dir: layout.store });
  } catch (err) {
    io.err(prefixedRefusal(describeDirRefusal(err, layout.store)));
    return EXIT.refused;
  }
  const resolved = store.dir;
  if (!existed) {
    try {
      beginNewInstall(store, { dreaming: opts.newInstall !== "start-fresh" });
      plantTold(store, "local");
    } catch (err) {
      store.close();
      io.err(prefixedRefusal(describeDirRefusal(err, layout.store)));
      return EXIT.failed;
    }
  }
  store.close();
  let seeded = false;
  if (name !== undefined && name.length > 0) {
    const brain = openCounterpart(resolved, false, { name });
    try {
      seeded = true;
    } finally {
      brain.close();
    }
  }
  const embedderBlock = resolveEmbedderBlock({
    enabled: embedderSaid,
    configPath: layout.config
  });
  const carried = force ? carryForward(layout.config, {
    budget: budgetBytes !== undefined,
    name: name !== undefined && name.length > 0,
    embedder: embedderBlock !== undefined
  }) : {};
  const body = configObject({
    layout,
    ...budgetBytes === undefined ? {} : { budgetBytes },
    ...name === undefined ? {} : { name },
    ...embedderBlock === undefined ? {} : { embedder: embedderBlock },
    carried
  });
  const config = writeOnce(layout.config, `${JSON.stringify(body, null, 2)}
`, { force });
  const say = opts.quiet === true ? (_line) => {} : (line) => {
    io.out(line);
  };
  say(existed ? `Store already present at ${resolved}.` : `Created a store at ${resolved}.`);
  if (config.what === "replaced") {
    io.out(`  replaced ${config.path}`);
    const kept = Object.keys(carried);
    if (kept.length > 0) {
      io.out(`    kept from the file it replaced: ${kept.join(", ")}.`);
      io.out("    A flag on this line would have won; none was given for those.");
    }
  } else {
    say(`  ${config.what} ${config.path}`);
  }
  if (seeded && opts.nameAlreadySaid !== true) {
    say(`  identity core seeded for ${name ?? ""} \u2014 the thing this memory is about.`);
  }
  if (!isWithin(layout.base, resolved)) {
    io.out("");
    io.out(`  --dir moved the STORE only. The configuration stays at ${config.path}:`);
    io.out(custom === undefined ? "  that is the path the hooks read when nothing names another one," : `  and the printed lines below name it with ${CONFIG_FLAG} / ${CONFIG_ENV},`);
    io.out(`  and it points at your store with "dataDir": "${resolved}".`);
  }
  if (config.what === "kept") {
    say("  (an existing file is never rewritten \u2014 pass --force to replace it)");
  }
  if (budgetBytes === undefined && opts.defaultBudget === false) {
    say("");
    say(`  NO "injectionBudgetBytes" was written: nobody told us this host's ceiling`);
    say("  and this package invents none (scar \xA72.18). Re-run with --budget <bytes>,");
    say(`  or add the key to ${config.path}.`);
  }
  if (opts.hostSteps !== false)
    printHostSteps(io, resolved, custom, home_);
  return EXIT.ok;
}
function carryForward(configPath, supplied) {
  let raw;
  try {
    raw = JSON.parse(readFileSync3(configPath, "utf8"));
  } catch {
    return {};
  }
  if (raw === null || typeof raw !== "object" || Array.isArray(raw))
    return {};
  const was = raw;
  const out = {};
  for (const [key, value] of Object.entries(was)) {
    if (key === "dataDir" || key === "owner")
      continue;
    if (key === "credentialsFile" || key === "models" || key === "crashWriteUp" || key === "stopAskShape")
      continue;
    if (key === "injectionBudgetBytes" && supplied.budget)
      continue;
    if (key === "identity" && supplied.name)
      continue;
    if (key === "embedder" && supplied.embedder)
      continue;
    out[key] = value;
  }
  return out;
}
function printHostSteps(io, resolved, custom, home_) {
  io.out("");
  io.out("Two steps left, and they are the HOST'S files, so they are printed, not applied.");
  io.out("Nothing below has been written and no host configuration was read.");
  io.out("");
  io.out("  These two are for Claude Code. In another app, such as OpenCode, skip them and");
  io.out(`  add ${BIN.mcp} there as a local MCP server.`);
  io.out("");
  io.out("  1. Merge this into ~/.claude/settings.json (one script on five events, and one");
  io.out("     deniedMcpServers entry that keeps Counterparts Online out of Claude Code):");
  io.out("");
  for (const line of settingsBlock(hookCommand(custom)).split(`
`))
    io.out(`     ${line}`);
  io.out("");
  io.out("     The runtime and the script are ABSOLUTE on purpose. A host's process");
  io.out("     environment is not your login shell's, so");
  io.out(`     '${BIN.hook}' on a PATH that lacks the runtime is a`);
  io.out("     hook that never runs and says nothing.");
  io.out("");
  io.out("  2. Register the MCP server, so remember, recall and session_end exist:");
  io.out("");
  io.out(`     ${mcpCommand(resolved, undefined, custom)}`);
  io.out("");
  if (custom !== undefined) {
    io.out(`  Both lines carry this install's configuration, because it is NOT at`);
    io.out(`  ${defaultConfigPath(home_)} \u2014 the path all four entry points`);
    io.out(`  read when nobody says otherwise. The hook takes it as ${CONFIG_FLAG} <path>; the`);
    io.out(`  server takes it as ${CONFIG_ENV}, because this host launches MCP servers`);
    io.out("  from a static registration with no command line to write into.");
    io.out("");
  }
  io.out(`  Then restart Claude Code, and check it with: ${BIN.cli} doctor${custom === undefined ? "" : ` --config ${custom}`}`);
  io.out("  An MCP server keeps the code it was launched with: after an upgrade, restart");
  io.out("  every open session or the old server keeps serving.");
  io.out("");
  io.out(`  Or have it done for you: ${BIN.cli} connect`);
}
function installDesktop(parsed, io, env, home, named, now) {
  const home_ = home ?? homedir();
  const unavailable = desktopUnavailable(process.platform, home_);
  if (unavailable !== null) {
    io.err(unavailable);
    return EXIT.refused;
  }
  const code = installCommand(parsed, io, env, home_, named, { hostSteps: false, defaultBudget: false });
  if (code !== EXIT.ok)
    return code;
  const custom = customConfigPath(named, home_);
  const dirFlag = typeof parsed.flags["dir"] === "string" ? parsed.flags["dir"] : undefined;
  const layout = installLayout(dirFlag, env, home_, custom);
  const store = hostConfigFor(layout.config).config.dataDir ?? layout.store;
  const result = connectDesktop({
    home: home_,
    store,
    exe: process.execPath,
    ...custom === undefined ? {} : { configPath: custom },
    now: now()
  });
  io.out("");
  switch (result.outcome) {
    case "already":
      io.out(`Claude Desktop: already connected \u2014 ${tilde(result.path, home_)} has this entry, and nothing was changed.`);
      return EXIT.ok;
    case "added":
    case "updated":
      io.out(`Claude Desktop: ${result.outcome === "added" ? "connected" : "entry updated"} in ${tilde(result.path, home_)}.`);
      if (result.previousStore !== undefined && result.previousStore !== null && result.previousStore !== store) {
        io.out(`  It named another store before: ${result.previousStore} \u2014 that memory is still there; Desktop now uses ${store}.`);
      }
      if (result.backup !== null)
        io.out(`  backed up first: ${result.backup}`);
      io.out("  Every other server in that file was left as it was.");
      io.out("If Claude Desktop was open while this ran, quit it and run this again \u2014 it rewrites its own config file while it runs.");
      io.out('Then open Claude Desktop. In a new chat, ask it to call the counterparts wake tool first (or pick the "Start with Counterparts" prompt where Desktop lists it).');
      io.out(DESKTOP_ALWAYS_ALLOW);
      io.out(`Then run \`${BIN.cli} doctor\`: its Claude Desktop line shows the entry, and the last wake once there has been one.`);
      return EXIT.ok;
    case "refused":
      io.err(result.detail ?? "refused");
      return EXIT.refused;
    default:
      io.err(`Claude Desktop's config could not be written: ${result.detail ?? "unknown"}${result.backup === null ? "" : ` (a backup was taken first: ${result.backup})`}.`);
      return EXIT.failed;
  }
}
async function installInteractive(parsed, io, env, opts, named, now) {
  try {
    return await installConversation(parsed, io, env, opts, named, now);
  } catch (err) {
    if (!isPromptAborted(err))
      throw err;
    const home = opts.home ?? homedir();
    const custom = customConfigPath(named, home);
    const dirFlag = typeof parsed.flags["dir"] === "string" ? parsed.flags["dir"] : undefined;
    const layout = installLayout(dirFlag, env, home, custom);
    const u = ui(io, env);
    u.blank();
    u.fail("stopped; nothing else was changed.");
    u.hint(storeExists(layout.store) ? `Your store is at ${layout.store}.` : "No store was created.");
    if (existsSync3(layout.config))
      u.hint(`Its configuration is ${layout.config}.`);
    u.hint(`Run \`${BIN.cli} install\` again whenever you like; it picks up where this left off.`);
    return EXIT.refused;
  }
}
async function installConversation(parsed, io, env, opts, named, now) {
  const home_ = opts.home ?? homedir();
  const u = ui(io, env);
  const custom = customConfigPath(named, home_);
  const dirFlag = typeof parsed.flags["dir"] === "string" ? parsed.flags["dir"] : undefined;
  const layout = installLayout(dirFlag, env, home_, custom);
  u.heading(`${BIN.cli} install`);
  u.blank();
  if (await offerParkedMemory(io, u, layout, home_) === "stopped")
    return EXIT.refused;
  const already = storeExists(layout.store);
  const flags = { ...parsed.flags };
  let name = typeof parsed.flags["name"] === "string" ? parsed.flags["name"] : undefined;
  if (already) {
    const known = hostConfigFor(layout.config).config.identity?.name;
    io.out(known === undefined || known.length === 0 ? "Welcome back." : `Welcome back, ${known}.`);
    if (name !== undefined && name.trim().length > 0 && name.trim() !== known) {
      u.hint(known === undefined || known.length === 0 ? `--name was not used: this memory already exists, and a name is only seeded when one is made.` : `--name was not used: this memory is already called ${known}.`);
    }
  } else if (name !== undefined && name.trim().length > 0) {
    io.out(`Nice to meet you, ${name.trim()}.`);
  } else {
    const answer = (await ask(io, "What should this memory call you?")).trim();
    if (answer.length === 0) {
      name = undefined;
      delete flags["name"];
      u.hint("No name, so no identity core \u2014 the wake will have nothing to be about.");
      u.hint(`Add one later with: ${BIN.cli} init --dir ${layout.store} --name "<your name>"`);
    } else {
      name = answer;
      flags["name"] = answer;
      io.out(`Nice to meet you, ${answer}.`);
    }
  }
  const zoneSet = hostConfigFor(layout.config).config.timeZone;
  u.hint(zoneSet === undefined ? `Times read in ${resolveZone(undefined)}, this computer's zone \u2014 "timeZone" in the config pins another.` : `Times read in ${zoneSet}, as the config's "timeZone" says.`);
  u.blank();
  const suppliedBudget = typeof parsed.flags["budget"] === "string" ? parsed.flags["budget"] : undefined;
  if (suppliedBudget === undefined && !existsSync3(layout.config)) {
    flags["budget"] = String(DEFAULT_BUDGET_BYTES);
  }
  const configExisted = existsSync3(layout.config);
  const code = installCommand({ command: "install", positional: [], flags }, io, env, home_, named, {
    hostSteps: false,
    nameAlreadySaid: true,
    quiet: true,
    parkedNotice: false,
    defaultEmbedder: true
  });
  if (code !== EXIT.ok)
    return code;
  if (configExisted && parsed.flags["force"] !== true && (parsed.flags["embedder"] === true || parsed.flags["no-embedder"] === true)) {
    u.hint(`${parsed.flags["embedder"] === true ? "--embedder" : "--no-embedder"} was not used: this configuration already exists and is kept. ` + `\`${BIN.cli} install --force ${parsed.flags["embedder"] === true ? "--embedder" : "--no-embedder"}\` rewrites it, keeping every other setting.`);
  }
  const config = hostConfigFor(layout.config).config;
  const store = config.dataDir ?? layout.store;
  const spawner = opts.spawner ?? realSpawner(env);
  const lister = opts.processes ?? realProcessLister(env);
  let wired = null;
  if (!claudeCodeHere(home_, env, spawner)) {
    io.out("Claude Code is not on this machine, so there was nothing to connect.");
    u.hint(`When you have it, run \`${BIN.cli} connect\`.`);
  } else {
    io.out("Connecting Claude Code\u2026");
    wired = await wire({
      io,
      env,
      home: home_,
      configPath: layout.config,
      custom,
      store,
      now: now(),
      yes: true,
      dryRun: false,
      exe: process.execPath,
      spawner,
      lister,
      heading: false
    });
    if (wired.hooks === "declined" || wired.outcome !== "ok") {
      u.hint("Your store is made either way; connecting is the only part not done.");
      u.hint(`You can do it later with: ${BIN.cli} connect`);
    }
  }
  const desktop = repairDesktopEntry(io, env, home_, lister, false, now());
  const desktopPending = desktop.outcome === "desktop-running" || desktop.outcome === "failed";
  const desktopUnread = desktop.outcome === "refused";
  u.blank();
  const tableOn = config.embedder?.enabled === true;
  const tableMissing = tableOn && !tableOnDisk({ env }).complete;
  if (tableOn && !tableMissing) {
    io.out(RECALL_ON_LINE);
    u.blank();
  }
  if (!already && updateSwitch({ config, asked: false, env }) === "none") {
    io.out(updateCheckLine(tilde(layout.config, home_)));
    u.blank();
  }
  if (!already) {
    io.out(NEW_INSTALL_DREAMING_LINE);
    u.blank();
  }
  if (tableMissing) {
    u.warn("recall by meaning is on, but its table was not found \u2014 recall will match on words only.");
    u.hint(`Install it: ${byRoute(installRoute(env), npmTableCommand(), PLUGIN_TABLE_UPDATE)} \u2014 or set ${STATIC_WEIGHTS_ENV} to a folder holding it.`);
    u.blank();
  }
  const memoryAt = isWithin(layout.base, store) ? layout.base : store;
  io.out(`Done. Your memory lives at ${tilde(memoryAt, home_)}.`);
  const hooksIn = wired !== null && (wired.hooks === "wired" || wired.hooks === "repaired" || wired.hooks === "already");
  const toolsIn = wired !== null && (wired.mcp === "added" || wired.mcp === "re-added" || wired.mcp === "already");
  const connected = wired !== null && wired.outcome === "ok" && hooksIn && toolsIn;
  if (connected && !tableMissing && !desktopPending && !desktopUnread) {
    io.out(`Restart Claude Code, then run \`${BIN.cli} doctor\` \u2014 it should be all green.`);
  } else if (hooksIn && !toolsIn) {
    io.out("The hooks are in; the memory tools are NOT registered \u2014 the line above does that.");
    io.out(`Then restart Claude Code and run \`${BIN.cli} doctor\`.`);
  } else if (connected && desktopUnread) {
    io.out(`Restart Claude Code, then run \`${BIN.cli} doctor\`. Claude Desktop's config was left as it was, as said above; once it is fixed, \`${BIN.cli} connect\` brings its entry up to date.`);
  } else if (connected && !desktopPending) {
    io.out(`Restart Claude Code, then run \`${BIN.cli} doctor\` \u2014 everything but recall by meaning should be green.`);
  } else if (connected) {
    io.out(`Restart Claude Code, then run \`${BIN.cli} doctor\` \u2014 its Runtime line stays amber until Claude Desktop's entry is rewritten, as said above.`);
  } else {
    io.out(`Run \`${BIN.cli} doctor\` to see where this got to.`);
  }
  return EXIT.ok;
}
function claudeCodeHere(home, env, spawner) {
  if (existsSync3(hostSettingsDir(home, env)))
    return true;
  return !spawner(["--version"]).missing;
}
async function offerParkedMemory(io, u, layout, home) {
  if (existsSync3(layout.base))
    return "none";
  const found = parkedSiblings(layout.base, home);
  if (found.length === 0)
    return "none";
  for (const one of found) {
    if (one.refusal === null)
      continue;
    u.warn(`${tilde(one.path, home)} cannot be brought back.`);
    u.hint(one.refusal);
  }
  const usable = found.filter((one) => one.refusal === null);
  if (usable.length === 0) {
    u.hint("Nothing here can be brought back, so this is a fresh start.");
    u.blank();
    return "blank";
  }
  let chosen;
  if (usable.length === 1) {
    const one = usable[0];
    const answer = await askOnce(io, u, `Found memory set aside on ${one.date} (${humanBytes(one.bytes)}). Bring it back, or start blank? [back/blank]`, (raw) => raw === "back" || raw === "b" || raw === "1" ? "back" : raw === "blank" ? "blank" : null, "Answer back or blank.");
    if (answer === null)
      return stoppedAtParked(io);
    if (answer === "blank")
      return blankBeside(u, usable, home);
    chosen = one.path;
  } else {
    io.out(`Found ${String(usable.length)} memory folders set aside, newest first:`);
    for (const [i, one] of usable.entries()) {
      io.out(`  ${String(i + 1)}. ${tilde(one.path, home)}  set aside ${one.date}  ${humanBytes(one.bytes)}`);
    }
    const tags = usable.map((_, i) => String(i + 1)).join("/");
    const answer = await askOnce(io, u, `Bring one back, or start blank? [${tags}/blank]`, (raw) => {
      if (raw === "blank")
        return "blank";
      const n = Number(raw);
      return Number.isInteger(n) && n >= 1 && n <= usable.length ? String(n) : null;
    }, `Answer ${tags.split("/").join(", ")} or blank.`);
    if (answer === null)
      return stoppedAtParked(io);
    if (answer === "blank")
      return blankBeside(u, usable, home);
    chosen = usable[Number(answer) - 1].path;
  }
  const moved = bringParkedBack(chosen, layout.base, home);
  if (!moved.ok) {
    io.err(moved.reason);
    return "stopped";
  }
  u.ok(`brought back \u2014 ${tilde(chosen, home)} -> ${tilde(layout.base, home)}`);
  u.hint("One rename. Nothing was copied and nothing was opened, so there is no count here.");
  u.blank();
  return "back";
}
async function askOnce(io, u, question, parse, retry) {
  for (let attempt = 0;attempt < 2; attempt += 1) {
    const raw = (await ask(io, question)).trim().toLowerCase();
    const answer = parse(raw);
    if (answer !== null)
      return answer;
    if (attempt === 0)
      u.hint(retry);
  }
  return null;
}
function stoppedAtParked(io) {
  io.err("Nothing was changed, and the memory set aside is exactly where it was.");
  return "stopped";
}
function blankBeside(u, usable, home) {
  for (const one of usable)
    u.hint(`${tilde(one.path, home)} is untouched, exactly as it was.`);
  u.hint(`It stays there until you move it; \`${BIN.cli} install\` will offer it again.`);
  u.blank();
  return "blank";
}
var DEFAULT_BUDGET_BYTES = PAGE_HOST_BUDGET_BYTES;
var KNOWN_HOSTS = ["claude-code"];
var CODEX_BINARY_CONNECT_REFUSAL = "This is Counterparts' single program, the one the Claude Code plugin downloads when a computer has no Bun or Node.js. " + "It can't connect Codex: Codex's hook has to run from an npm install. Install Counterparts with npm " + "(`npm i -g counterparts@latest`) and run `counterparts connect --host codex` from that install. Nothing has changed.";
function asksForCodex(parsed) {
  const hostFlag = parsed.flags["host"];
  const asked = typeof hostFlag === "string" && hostFlag.length > 0 ? hostFlag : parsed.positional[0];
  return asked === CODEX_HOST;
}
async function hostWiringCommand(command, parsed, io, env, opts, named, now) {
  const hostFlag = parsed.flags["host"];
  const askedHost = typeof hostFlag === "string" && hostFlag.length > 0 ? hostFlag : parsed.positional[0];
  const codex = command !== "uninstall" && askedHost === CODEX_HOST;
  if (command !== "uninstall" && askedHost !== undefined && !KNOWN_HOSTS.includes(askedHost) && !codex) {
    io.err(`refused: '${command}' does not know a host called '${askedHost}'. The one it knows is ` + `${KNOWN_HOSTS.join(", ")} \u2014 and \`${BIN.cli} ${command}\` on its own means that one.`);
    io.err("Nothing has changed.");
    return EXIT.refused;
  }
  if (typeof parsed.flags["dir"] === "string") {
    io.err(`refused: '${command}' takes no --dir. What it acts on is decided by your ` + "CONFIGURATION \u2014 that is the file the hooks, the worker and the MCP server read, and a " + `second answer on this command line is how the wrong one gets edited. Name the ` + `configuration instead: ${CONFIG_FLAG} <absolute path>, or ${CONFIG_ENV}.`);
    io.err("Nothing has changed.");
    return EXIT.refused;
  }
  const home_ = opts.home ?? homedir();
  const configPath = named === undefined ? defaultConfigPath(home_) : resolve(named.path);
  const custom = customConfigPath(named, home_);
  const present = existsSync3(configPath);
  const host = hostConfigFor(configPath);
  if (present && host.reason === "unreadable") {
    io.err(`refused: ${configPath} is there and will not be understood. These commands read ` + '"dataDir" out of it to know which store to name, and a file they cannot read is a ' + "question they will not answer by guessing.");
    io.err("Nothing has changed.");
    return EXIT.refused;
  }
  if (!present && command !== "disconnect") {
    io.err(`refused: there is no configuration at ${configPath}, so there is no install here to ` + `${command === "uninstall" ? "remove" : command}. Run '${BIN.cli} install' first, or name ` + `the configuration you mean with ${CONFIG_FLAG} <absolute path>.` + (command === "connect" ? ` (\`${BIN.cli} disconnect\` does work without one: it only ever takes things out.)` : ""));
    return EXIT.refused;
  }
  const store = host.config.dataDir ?? join2(dirname3(configPath), DEFAULT_STORE_DIR);
  if (codex) {
    if (command === "connect" && (opts.binary === undefined ? BINARY : opts.binary) !== null) {
      io.err(CODEX_BINARY_CONNECT_REFUSAL);
      return EXIT.refused;
    }
    const outcome = wireCodex({ io, env, home: home_, configPath, custom: custom !== undefined, store, now: now(), dryRun: parsed.flags["dry-run"] === true }, command === "connect" ? "wire" : "unwire");
    return outcome === "ok" ? EXIT.ok : outcome === "refused" ? EXIT.refused : EXIT.failed;
  }
  const spawner = opts.spawner ?? realSpawner(env);
  const lister = opts.processes ?? realProcessLister(env);
  if (command === "uninstall") {
    const uninstallInput = {
      io,
      env,
      home: home_,
      configPath,
      custom,
      config: host.config,
      now: now(),
      yes: parsed.flags["yes"] === true,
      park: parsed.flags["park"] === true,
      deleteMemories: parsed.flags["delete-memories"] === true,
      keepMemories: parsed.flags["keep-memories"] === true,
      nothingIsOpen: parsed.flags["nothing-is-open"] === true,
      exe: process.execPath,
      spawner,
      lister
    };
    const json = parsed.flags["json"] === true;
    const left = json ? await uninstallJson(uninstallInput) : await uninstall(uninstallInput);
    if (left === "ok" && codexWired(home_, env)) {
      if (json)
        io.err(`Codex still has the Counterparts hooks, MCP entry and AGENTS.md note: run \`${BIN.cli} disconnect --host codex\`.`);
      else
        wireCodex({ io, env, home: home_, configPath, custom: custom !== undefined, store, now: now() }, "unwire");
    }
    return exitFor(left);
  }
  const input = {
    io,
    env,
    home: home_,
    configPath,
    custom,
    store,
    now: now(),
    yes: true,
    dryRun: parsed.flags["dry-run"] === true,
    exe: process.execPath,
    spawner,
    lister
  };
  const result = command === "connect" ? await wire(input) : await unwire(input);
  const desktopFailed = command === "connect" && repairDesktopEntry(io, env, home_, lister, input.dryRun === true, now()).outcome === "failed";
  if (command === "connect" && result.outcome === "ok" && (result.hooks !== "already" || result.mcp !== "already")) {
    sessionsNote(ui(io, env), lister, { dataDir: store, env });
  }
  return desktopFailed && result.outcome === "ok" ? EXIT.failed : exitFor(result.outcome);
}
function repairDesktopEntry(io, env, home_, lister, dryRun, at) {
  const sighting = look(lister);
  const repair = repairDesktop({
    home: home_,
    exe: process.execPath,
    desktopRunning: sighting.looked ? sighting.desktopRunning ?? null : null,
    dryRun,
    now: at
  });
  sayDesktopRepair(ui(io, env), repair, home_);
  return repair;
}
function sayDesktopRepair(u, repair, home_) {
  const where = tilde(repair.path, home_);
  switch (repair.outcome) {
    case "none":
    case "current":
      return false;
    case "repaired":
      u.ok(`Claude Desktop: rewrote its counterparts entry to start the memory server the way Claude Code's now does${repair.backup === null ? "" : ` (backup: ${tilde(repair.backup, home_)})`}. It takes effect when Desktop next opens.`);
      return false;
    case "would-repair":
      u.hint(`Claude Desktop: would rewrite its counterparts entry in ${where} to start the memory server the way Claude Code's does. Nothing was written.`);
      return false;
    case "desktop-running":
      u.warn(repair.unknownRunning === true ? `Claude Desktop's counterparts entry was left as it was: whether Desktop is open could not be checked, and Desktop rewrites ${where} while it runs. Quit Claude Desktop, then run \`${BIN.cli} connect\` again.` : `Claude Desktop is open, so its counterparts entry was left in the old shape: Desktop rewrites ${where} while it runs. Quit Claude Desktop, run \`${BIN.cli} connect\` again, then reopen it.`);
      return false;
    case "refused":
      u.warn(`Claude Desktop: ${repair.detail ?? `${where} could not be read, and was left as it was.`}`);
      return false;
    case "failed":
      u.fail(`Claude Desktop's entry could not be rewritten: ${repair.detail ?? "unknown error"}`);
      return true;
  }
}
function initCommand(dir, io, home = homedir(), name) {
  const existed = storeExists(dir);
  let store;
  try {
    store = openStoreAt({ dir });
  } catch (err) {
    io.err(prefixedRefusal(describeDirRefusal(err, dir)));
    return EXIT.refused;
  }
  const resolved = store.dir;
  store.close();
  let seeded = false;
  if (name !== undefined && name.length > 0) {
    const brain = openCounterpart(resolved, false, { name });
    try {
      seeded = true;
    } finally {
      brain.close();
    }
  }
  io.out(existed ? `Store already present at ${resolved}.` : `Created a store at ${resolved}.`);
  io.out(seeded ? `  identity core seeded for ${name ?? ""} \u2014 the thing this memory is about.` : '  no identity core: pass --name "<your name>" to seed one. Nothing else gives a');
  if (!seeded)
    io.out("  store one, and the wake has nothing to be about without it.");
  io.out("");
  io.out("To install the hooks (not done for you \u2014 these edit your host's settings):");
  io.out("");
  io.out("  1. Point the host at the hook entry script for every session-ending event:");
  io.out("       SessionStart, UserPromptSubmit, Stop, SessionEnd, PreCompact");
  io.out(`       installed:  ${BIN.hook}`);
  io.out("       from a clone: bun run <repo>/src/adapters/claude-code/bin/hook.ts");
  io.out("  2. Register the MCP server so the Stop ask has a way back:");
  io.out(`       installed:  ${BIN.mcp}`);
  io.out("       from a clone: bun run <repo>/src/adapters/mcp/bin/serve.ts");
  io.out("  3. Write the adapter's configuration BESIDE the store, never inside it \u2014 the");
  io.out("     layout check refuses an unclassified file in the data dir (\xA75 G11):");
  io.out(`       ${join2(resolved, "..", "claude-code.json")}`);
  io.out(`       { "dataDir": "<this dir>", "injectionBudgetBytes": <your host's ceiling> }`);
  io.out("");
  io.out("     WHO HONORS THAT FILE, exactly: this console reads it for the injection");
  io.out(`     ceiling ('${BIN.cli} rebrief'). The HOOKS DO NOT \u2014 with no flag they read`);
  io.out(`       ${defaultConfigPath(home)}`);
  io.out("     and nothing else, falling back to COUNTERPARTS_DATA_DIR only when that");
  io.out("     file names no store. A hook that finds no config stands down quietly and");
  io.out("     exits 0 (a Stop with a question exits 2 on purpose, and that is the only");
  io.out("     non-zero a hook produces), so a config anywhere else is an ambient half");
  io.out("     that never fires and never says so \u2014 unless you NAME it: every entry point");
  io.out(`     takes ${CONFIG_FLAG} <absolute path>, else $${CONFIG_ENV}, else that default.`);
  io.out(`     To wire the hooks for you, use '${BIN.cli} install'.`);
  io.out("");
  io.out("The injection ceiling has NO default anywhere in this package: a briefing");
  io.out("refuses to render rather than compose to a number nobody chose (scar \xA72.18).");
  io.out("");
  io.out(`'${BIN.cli} init' makes a STORE and nothing else \u2014 a second store, a scratch`);
  io.out(`one, a store on another disk. '${BIN.cli} install' is the cold start: it owns`);
  io.out("~/.counterparts/, writes step 3 there, and prints");
  io.out("1 and 2 filled in and ready to paste.");
  return EXIT.ok;
}

// src/adapters/cli/commands-start-fresh.ts
import { existsSync as existsSync4, renameSync as renameSync2, rmSync as rmSync2 } from "fs";
import { homedir as homedir2 } from "os";
import { basename, dirname as dirname4, isAbsolute, join as join3, resolve as resolve2 } from "path";
var STORE_STARTED_KEY = "store.started";
var STORE_STARTED_BY_KEY = "store.started.by";
var STORE_PREVIOUS_PARKED_KEY = "store.previous.parked";
async function startFreshCommand(parsed, io, env, home, named, now) {
  if (typeof parsed.flags["dir"] === "string") {
    io.err("refused: 'start-fresh' takes no --dir. The store it parks is the one your CONFIGURATION " + "names, because that is the one your hooks and your MCP server open \u2014 a second answer on " + "this command line is exactly how the wrong store would get moved. Name the configuration " + `instead: ${CONFIG_FLAG} <absolute path>, or ${CONFIG_ENV}.`);
    io.err("Nothing has changed.");
    return EXIT.refused;
  }
  const home_ = home ?? homedir2();
  const configPath = named === undefined ? defaultConfigPath(home_) : resolve2(named.path);
  const custom = named !== undefined && named.source !== "default" && resolve2(named.path) !== defaultConfigPath(home_) ? named.path : undefined;
  const present = existsSync4(configPath);
  const host = hostConfigFor(configPath);
  if (present && host.reason === "unreadable") {
    io.err(`refused: ${configPath} is there and will not be understood. This command has to read ` + '"dataDir" out of it to know which store to park, and a file it cannot read is a question ' + "it will not answer by guessing. Fix the file, then run this again.");
    io.err("Nothing has changed.");
    return EXIT.refused;
  }
  if (present && host.reason === "absent") {
    io.err(`refused: ${configPath} exists but could not be read (a permission, most likely). ` + "This command has to read it to know which store to park.");
    io.err("Nothing has changed.");
    return EXIT.refused;
  }
  if (parsed.flags["undo"] === true) {
    return await startFreshUndo(parsed, io, configPath, present, host.config.dataDir, now, home_);
  }
  const name = typeof parsed.flags["name"] === "string" ? parsed.flags["name"] : undefined;
  if (name !== undefined && (name.trim().length === 0 || /[\n\r\u0000]/.test(name))) {
    io.err("refused: --name is the owner's name, seeded into the new store's identity core. " + "Blank, or carrying a newline or a null, it is not one.");
    io.err("Nothing has changed.");
    return EXIT.refused;
  }
  const dryRun = parsed.flags["dry-run"] === true;
  const at = now();
  const coldStore = installLayout(undefined, {}, home_, custom).store;
  const planInput = {
    configPath,
    configPresent: present,
    dataDir: host.config.dataDir,
    snapshotsConfigured: host.config.snapshots?.dir,
    home: home_
  };
  const plan = planStartFresh({ ...planInput, now: at });
  const landing = plan.storeDir.length > 0 ? plan.storeDir : coldStore;
  io.out("counterparts start-fresh \u2014 park this memory and begin on a blank one.");
  io.out("Nothing is ever deleted, and the parked store is never opened.");
  io.out("");
  for (const line of planLines(plan, landing))
    io.out(line);
  if (plan.refusal !== null) {
    io.out("");
    io.err(plan.refusal);
    io.err("Nothing has changed.");
    return EXIT.refused;
  }
  if (!present) {
    const there = sight(landing);
    if (there.present && there.entries > 0) {
      io.out("");
      io.err(`refused: there is no configuration at ${configPath}, so this would have been an ` + `ordinary first install \u2014 but ${landing} already holds something ` + `(${String(there.entries)} entries). This command will not create a store on top of ` + "one nobody named, and it will not park one the configuration does not point at. " + (custom === undefined ? "Name the configuration that belongs to that store: " : "Check the path you typed \u2014 a configuration one character off names a directory " + "that is not yours to start fresh in: ") + `${CONFIG_FLAG} <absolute path>.`);
      io.err("Nothing has changed.");
      return EXIT.refused;
    }
    if (existsSync4(join3(dirname4(configPath), CONFIG_FILE)) && custom !== undefined) {
      io.out("");
      io.err(`refused: ${configPath} is not there, but ${join3(dirname4(configPath), CONFIG_FILE)} is \u2014 ` + "so the path you named is one character away from a configuration that exists. This " + "command will not treat a typo as a request to install a second memory beside the " + "first one.");
      io.err("Nothing has changed.");
      return EXIT.refused;
    }
  }
  io.out("");
  io.out("The configuration:");
  for (const line of configLines(plan))
    io.out(line);
  const ceiling = host.config.injectionBudgetBytes;
  const ceilingOk = present && ceiling !== undefined && budgetRefusal(String(ceiling)) === null;
  if (present && ceiling !== undefined && !ceilingOk) {
    io.out("");
    io.out(`  Note: "injectionBudgetBytes": ${String(ceiling)} is not a whole number of bytes, so`);
    io.out("  it is not handed to the install. Your configuration is kept exactly as it is \u2014");
    io.out("  and the hooks read it as they always have.");
  }
  const rollback = rollbackLines(plan, existsSync4, { parkTheBlankStore: false });
  if (rollback.length > 0) {
    io.out("");
    io.out("The way back, printed BEFORE anything moves, so it is on your screen even if");
    io.out("this is interrupted. Each line REFUSES rather than moving one directory inside");
    io.out("another, which is what a bare `mv` does.");
    io.out("");
    io.out("  If it stops before it prints 'parked store:', NOTHING HAS MOVED \u2014 your memory");
    io.out(`  is still at ${plan.storeDir}. The only thing left behind is a part-built store`);
    io.out("  called <store>.new-<number>; moving it aside is enough, and nothing reads it.");
    io.out("");
    io.out("  If it stops after that, these put it back:");
    for (const line of rollback)
      io.out(line);
    io.out("  ...and if a blank store has appeared at the store path by then, park it first:");
    io.out(guardedMove(plan.storeDir, parkedPath(plan.storeDir, BLANK_INFIX, plan.date)));
    io.out("");
    io.out(`  (or simply: ${BIN.cli} start-fresh --undo. Nothing here deletes anything.)`);
  }
  if (dryRun) {
    io.out("");
    io.out("Dry run. Nothing has been moved and nothing has been written.");
    return EXIT.ok;
  }
  if (plan.shape === "park") {
    const word = confirmationWord(plan);
    io.out("");
    io.out("CLOSE EVERY CLAUDE CODE SESSION AND EVERY DASHBOARD FIRST.");
    io.out("  A running session's hooks and its MCP server hold this store open by its");
    io.out("  file handle. A rename does not break a handle: they would go on writing");
    io.out("  into the PARKED directory, which is the one thing that could stop it being");
    io.out("  byte-identical to this moment.");
    io.out("");
    io.out("  NOTHING HERE CAN CHECK THAT FOR YOU. A dashboard and an MCP server leave no");
    io.out("  live-session record at all, and a session sitting idle writes nothing \u2014 so");
    io.out("  they are invisible to every test this command can cheaply make. You are the");
    io.out("  only instrument that can answer, which is what this question is.");
    io.out("");
    io.out("  What you CAN check, in another terminal:");
    io.out("    pgrep -fl counterparts");
    io.out(`  Look for lines running one of OURS \u2014 serve${MODULE_EXT} (an MCP server), dashboard${MODULE_EXT},`);
    io.out(`  hook${MODULE_EXT}, runner${MODULE_EXT} (the worker). Every one of those is holding the store open.`);
    io.out("  IGNORE anything that merely has the word in a path: `pgrep -f` matches the");
    io.out("  whole command line, so an editor, a `tail`, a dev server in a directory with");
    io.out("  this name in it will all show up and none of them matters. This command will");
    io.out("  be in the list too.");
    const stop = livenessRefusal(io, plan);
    if (stop !== null)
      return stop;
    if (parsed.flags["yes"] === true && plan.storeEntries > 0 && parsed.flags["nothing-is-open"] !== true) {
      io.err("");
      io.err(`refused: --yes on a store with ${String(plan.storeEntries)} things in it. --yes skips the ` + "typed confirmation, and on a real store that confirmation is the only check that can " + "catch a dashboard or an MCP server holding it open \u2014 neither leaves a record this can " + "read. Type the name when asked, or, if you have genuinely closed everything and mean " + "to run this unattended, say so: --yes --nothing-is-open.");
      io.err("Nothing has changed.");
      return EXIT.refused;
    }
    if (parsed.flags["yes"] !== true) {
      if (io.prompt === undefined) {
        io.err("");
        io.err("refused: this is not an interactive console and nothing was confirmed. Pass --yes if " + "that is what you mean \u2014 and close your sessions first, because nothing here can check " + "that for you.");
        io.err("Nothing has changed.");
        return EXIT.refused;
      }
      const said = await typed(io, word, `Type the parked name to go ahead [${word}] \u2014 Esc or "cancel" to stop: `);
      if (said === "cancelled") {
        io.out("Cancelled. Nothing has changed.");
        return EXIT.ok;
      }
      if (said !== "typed") {
        io.err("refused: the confirmation did not match. Nothing has changed.");
        return EXIT.refused;
      }
    }
  }
  const final = planStartFresh({ ...planInput, now: at });
  if (final.refusal !== null) {
    io.err(`refused after re-reading the directory: ${final.refusal}`);
    io.err("Nothing has changed.");
    return EXIT.refused;
  }
  const drifted = parksDiffer(plan.parks, final.parks);
  if (drifted !== null) {
    io.err("");
    io.err(`refused: the ground moved while this was waiting for you \u2014 ${drifted}. The plan printed ` + "above is not the plan that would run now, and running a plan you did not read is how a " + "rollback block ends up naming the wrong directory. Nothing has changed; run it again.");
    return EXIT.refused;
  }
  if (final.shape === "park") {
    const stop = livenessRefusal(io, final, "after re-reading the directory", false);
    if (stop !== null)
      return stop;
  }
  const parking = final.parks.length > 0;
  const installTarget = parking ? freeTempStore(final.storeDir) : landing;
  io.out("");
  io.out(parking ? "Building the blank store beside your memory first, so that nothing is moved until" : "Creating the blank store. This is 'counterparts install', run for you:");
  if (parking) {
    io.out("there is a store ready to take its place. This is 'counterparts install':");
  }
  io.out("");
  const existedBefore = storeExists(installTarget);
  const installFlags = { dir: installTarget };
  if (name !== undefined && name.length > 0)
    installFlags["name"] = name;
  if (ceilingOk)
    installFlags["budget"] = String(ceiling);
  let code;
  try {
    code = installCommand({ command: "install", positional: [], flags: installFlags }, io, env, home_, named, { hostSteps: false, newInstall: "start-fresh" });
  } catch (err) {
    io.err(`the install failed: ${String(err.message ?? err)}`);
    code = EXIT.failed;
  }
  if (code !== EXIT.ok) {
    io.err("");
    io.err("The install did not complete, so NOTHING WAS MOVED \u2014 your memory is exactly where it " + `was, at ${final.storeDir.length > 0 ? final.storeDir : landing}.` + (parking ? ` A part-built store may be left at ${installTarget}; it is not yours and nothing reads it.` : ""));
    return code;
  }
  let parkedStore = null;
  if (parking) {
    io.out("");
    const outcome = park(final.parks);
    for (const step of outcome.done)
      io.out(`  parked ${step.label}: ${step.from} -> ${step.to}`);
    const store = outcome.done.find((s) => s.label === "store");
    parkedStore = store === undefined ? null : store.to;
    if (outcome.failed !== null) {
      io.err(`failed to park ${outcome.failed.label}: ${outcome.error ?? "no detail"}`);
      io.err(outcome.done.length === 0 ? `Nothing has changed. The blank store built for this run is at ${installTarget}.` : "What is listed above HAS moved; nothing else has, and nothing was deleted.");
      printWayBack(io, final, outcome.done.map((s) => s.label), installTarget);
      return EXIT.failed;
    }
    try {
      renameSync2(installTarget, final.storeDir);
    } catch (err) {
      io.err("");
      io.err(`the blank store could not be moved into place: ${String(err.message ?? err)}`);
      io.err(`Something appeared at ${final.storeDir} between the rename and this step \u2014 a hook or a ` + "worker that was still running is the likely one. NOTHING WAS DELETED and nothing was " + "merged. Exactly three directories exist right now:");
      io.err(`  your memory, parked and untouched:  ${parkedStore ?? "(not parked)"}`);
      io.err(`  whatever appeared at the store path: ${final.storeDir}`);
      io.err(`  the blank store this run built:      ${installTarget}`);
      io.err("Close everything, look at the middle one, and move it aside by hand; then either move " + "the blank store into place or put your memory back with the lines below.");
      printWayBack(io, final, outcome.done.map((st) => st.label), installTarget);
      return EXIT.failed;
    }
  }
  const created = parking ? final.storeDir : installTarget;
  if (existsSync4(sidebarStatusPath(configPath))) {
    writeSidebarStatus({ configPath, dataDir: created, ...host.config.timeZone === undefined ? {} : { timeZone: host.config.timeZone } });
  }
  const previous = parkedStore ?? soleParked(final);
  if (!existedBefore) {
    try {
      const store = openStoreAt({ dir: created });
      try {
        const entries = [
          [STORE_STARTED_KEY, final.date],
          [STORE_STARTED_BY_KEY, "start-fresh"]
        ];
        if (previous !== null)
          entries.push([STORE_PREVIOUS_PARKED_KEY, previous]);
        store.setMetaMany(entries);
      } finally {
        store.close();
      }
    } catch (err) {
      io.err(`  (could not record this store's beginning: ${String(err.message ?? err)} \u2014 the ` + "store itself is fine, and `status` will simply not mention the date.)");
    }
  }
  io.out("");
  io.out("Done. What is left is yours to do:");
  io.out("");
  io.out(`  1. Probably nothing to re-register. Your store is still at`);
  io.out(`       ${created}`);
  io.out("     \u2014 the blank one is at the same path the old one was, and this command");
  io.out("     never touched your configuration. So if the MCP server was registered the");
  io.out(`     way 'install' prints it (-e COUNTERPARTS_DATA_DIR=<that path>), it already`);
  io.out("     names the right store. This cannot read your host's files to check:");
  io.out(`       claude mcp get ${MCP_SERVER_NAME}`);
  io.out("     says what it was actually registered with.");
  io.out("  2. RESTART CLAUDE CODE. Every session that was open holds the old store by a");
  io.out("     file handle, and a handle does not follow a rename. Until they restart,");
  io.out("     they are still writing into the parked directory.");
  if (previous !== null) {
    io.out(`  3. Your previous memory is at:`);
    io.out(`       ${previous}`);
    io.out("     It was never opened, never copied and never deleted.");
    io.out(`     To go back:  ${BIN.cli} start-fresh --undo${custom === undefined ? "" : ` ${CONFIG_FLAG} ${configPath}`}`);
  } else if (final.alreadyParked.length > 1) {
    io.out(`  3. There is more than one parked store beside this one, and nothing here can`);
    io.out("     tell which of them holds your memory, so the record says nothing rather");
    io.out("     than guessing. They are:");
    for (const p of final.alreadyParked)
      io.out(`       ${p}`);
  }
  if (name === undefined || name.length === 0) {
    io.out("");
    io.out("  The new store has NO identity core: nothing else gives a store one, and the");
    io.out("  wake has nothing to be about without it. To seed one (it is an ensure, so");
    io.out("  it only adds the core):");
    io.out(`    ${BIN.cli} init --dir ${created} --name "<your name>"`);
    io.out("  Or pass --name to this command next time.");
  }
  printWayBack(io, final, ["store", "snapshots"], null);
  io.out("");
  io.out(`Then: ${BIN.cli} status --dir ${created}`);
  return EXIT.ok;
}
async function startFreshUndo(parsed, io, configPath, configPresent, dataDir, now, home_) {
  if (!configPresent || dataDir === undefined || dataDir.trim().length === 0) {
    io.err(`refused: ${configPath} ${configPresent ? 'names no "dataDir"' : "is not there"}, so there is ` + "no way to know which store to put one back at.");
    return EXIT.refused;
  }
  const written = dataDir.trim();
  const storeDir = isAbsolute(written) ? resolve2(written) : written;
  const at = now();
  const marker = isAbsolute(storeDir) ? readImportMarker(storeDir) : null;
  let imported = false;
  const readRecord = () => {
    let found = null;
    try {
      const store = openStoreAt({ dir: storeDir, observer: true });
      try {
        found = store.getMeta(STORE_PREVIOUS_PARKED_KEY) ?? null;
        if ((store.getMeta(STORE_IMPORTED_KEY) ?? "").length > 0)
          imported = true;
      } finally {
        store.close();
      }
    } catch {
      found = null;
    }
    return found ?? (marker !== null && marker !== "unreadable" && marker.original !== null && existsSync4(marker.original) ? marker.original : null);
  };
  const recorded = isAbsolute(storeDir) ? readRecord() : null;
  const displacedInfix = imported ? IMPORTED_INFIX : BLANK_INFIX;
  const plan = planUndo({ storeDir: written, parked: recorded, configPath, now: at, home: home_, displacedInfix });
  io.out(`${BIN.cli} start-fresh --undo \u2014 put the parked store back.`);
  io.out("Nothing is deleted, and the parked store is never opened.");
  io.out("");
  for (const line of undoLines(plan))
    io.out(line);
  if (plan.refusal !== null) {
    io.out("");
    for (const line of plan.refusal.split(`
`))
      io.err(line);
    io.err("Nothing has changed.");
    return EXIT.refused;
  }
  const vacated = new Set;
  for (const step of plan.steps) {
    if (existsSync4(step.to) && !vacated.has(step.to)) {
      io.out("");
      io.err(`refused: ${step.to} already exists, so putting ${step.from} back there would either ` + "fail or, with a bare `mv`, nest one directory inside the other. Move it aside by hand " + "and run this again. Nothing has changed.");
      return EXIT.refused;
    }
    vacated.add(step.from);
  }
  const livePlan = {
    ...EMPTY_LIVENESS_PLAN,
    storeDir,
    date: dateOf(at),
    configPath,
    liveness: readLiveness(storeDir, at)
  };
  if (parsed.flags["dry-run"] === true) {
    livenessRefusal(io, livePlan);
    io.out("");
    io.out("Dry run. Nothing has been moved.");
    io.out("  (this read the new store's record, so its `-shm` index may have been");
    io.out("   rewritten, and a log left in its `-wal` folded into its database file.");
    io.out("   No memory in it changed, and the parked store was not opened.)");
    return EXIT.ok;
  }
  {
    const stop = livenessRefusal(io, livePlan);
    if (stop !== null)
      return stop;
  }
  const displaced = sight(storeDir);
  if (parsed.flags["yes"] === true && displaced.entries > 0 && parsed.flags["nothing-is-open"] !== true) {
    io.err("");
    io.err(`refused: --yes on an undo that displaces a store with ${String(displaced.entries)} things ` + "in it. The typed confirmation is the only check that catches a dashboard or an MCP " + "server holding it open. Type the name when asked, or say the other sentence too: " + "--yes --nothing-is-open.");
    io.err("Nothing has changed.");
    return EXIT.refused;
  }
  if (parsed.flags["yes"] !== true) {
    if (io.prompt === undefined) {
      io.err("");
      io.err("refused: this is not an interactive console and nothing was confirmed. Pass --yes.");
      io.err("Nothing has changed.");
      return EXIT.refused;
    }
    io.out("");
    io.out("Close every Claude Code session and every dashboard first \u2014 the same reason as");
    io.out("before: a rename does not break a file handle.");
    const word = basename(plan.parked ?? storeDir);
    const said = await typed(io, word, `Type the parked name to go ahead [${word}] \u2014 Esc or "cancel" to stop: `);
    if (said === "cancelled") {
      io.out("Cancelled. Nothing has changed.");
      return EXIT.ok;
    }
    if (said !== "typed") {
      io.err("refused: the confirmation did not match. Nothing has changed.");
      return EXIT.refused;
    }
  }
  const finalPlan = planUndo({
    storeDir: written,
    parked: isAbsolute(storeDir) ? readRecord() : null,
    configPath,
    now: at,
    home: home_,
    displacedInfix
  });
  if (finalPlan.refusal !== null) {
    io.err(`refused after re-reading the directory: ${finalPlan.refusal}`);
    io.err("Nothing has changed.");
    return EXIT.refused;
  }
  const drift = undoStepsDiffer(plan.steps, finalPlan.steps);
  if (drift !== null) {
    io.err("");
    io.err(`refused: the ground moved while this was waiting for you \u2014 ${drift}. Nothing has ` + "changed; run it again and read the plan that prints.");
    return EXIT.refused;
  }
  io.out("");
  const outcome = park(finalPlan.steps.map((st) => ({ label: st.label, from: st.from, to: st.to })));
  for (const step of outcome.done)
    io.out(`  moved ${step.label}: ${step.from} -> ${step.to}`);
  if (outcome.failed !== null) {
    io.err(`failed to move ${outcome.failed.label}: ${outcome.error ?? "no detail"}`);
    io.err("What is listed above HAS moved; nothing else has, and nothing was deleted.");
    io.out("");
    io.out("Undoing what this run managed, each line refusing rather than nesting:");
    for (const step of [...outcome.done].reverse())
      io.out(guardedMove(step.to, step.from));
    return EXIT.failed;
  }
  io.out("");
  io.out("Done. Your memory is back at:");
  io.out(`  ${storeDir}`);
  if (plan.preRows) {
    io.out("");
    io.out("  IT IS AN OLD-FLOOR STORE, so this build cannot open it. The checkout has to");
    io.out("  go back too, or every session will stand down against it:");
    io.out(`    tools/deploy-checkout.sh --repo <your checkout> --ref ${PRE_ROWS_READABLE_BY}`);
  }
  if (marker !== null)
    rmSync2(importMarkerPath(storeDir), { force: true });
  const displacedTo = outcome.done.find((st) => st.label.startsWith("the store that is there"));
  if (displacedTo !== undefined) {
    io.out("");
    if (imported)
      io.out(`The imported memory is set aside as ${displacedTo.to}.`);
    io.out("The store this displaced is PARKED, not removed. To put THAT one back:");
    io.out(guardedMove(storeDir, `${storeDir}.${PARKED_INFIX}-${dateOf(at)}`));
    io.out(guardedMove(displacedTo.to, storeDir));
    const snapsAside = outcome.done.find((st) => st.label === "the snapshots that are there now");
    const snapsBack = outcome.done.find((st) => st.label === "its snapshots");
    if (snapsAside !== undefined) {
      if (snapsBack !== undefined)
        io.out(guardedMove(snapsBack.to, snapsBack.from));
      io.out(guardedMove(snapsAside.to, snapsAside.from));
    }
    io.out(`  (there is no --undo of an --undo: the displaced store wears a \`${displacedInfix}-\` name,`);
    io.out(`   which nothing reads as a parked store. These ${snapsAside === undefined ? "two" : "lines"} are the way.)`);
  }
  io.out("");
  io.out("Restart Claude Code: the sessions that are open still hold the other store.");
  return EXIT.ok;
}
function undoStepsDiffer(before, after) {
  if (before.length !== after.length) {
    return `there ${after.length === 1 ? "is" : "are"} now ${String(after.length)} move(s), not ${String(before.length)}`;
  }
  for (let i = 0;i < before.length; i += 1) {
    const a = before[i];
    const b = after[i];
    if (a === undefined || b === undefined)
      continue;
    if (a.from !== b.from || a.to !== b.to) {
      return `${a.label} would now move ${b.from} -> ${b.to}, not ${a.from} -> ${a.to}`;
    }
  }
  return null;
}
var EMPTY_LIVENESS_PLAN = {
  shape: "park",
  configPresent: true,
  parks: [],
  alreadyParked: [],
  snapshotsDir: null,
  snapshotsElsewhere: null,
  snapshotsLeft: null,
  strayTempStores: [],
  storeEntries: 0,
  preRowsMarkers: [],
  refusal: null
};
function freeTempStore(storeDir) {
  const base = `${storeDir}.new-${String(process.pid)}`;
  if (!existsSync4(base))
    return base;
  for (let n = 2;n < 1000; n += 1) {
    if (!existsSync4(`${base}-${String(n)}`))
      return `${base}-${String(n)}`;
  }
  throw new Error(`no free temporary name beside ${storeDir}`);
}
function parksDiffer(before, after) {
  if (before.length !== after.length) {
    return `there ${after.length === 1 ? "is" : "are"} now ${String(after.length)} thing(s) to move, not ${String(before.length)}`;
  }
  for (let i = 0;i < before.length; i += 1) {
    const a = before[i];
    const b = after[i];
    if (a === undefined || b === undefined)
      continue;
    if (a.from !== b.from)
      return `${a.label} would now be moved from ${b.from}, not ${a.from}`;
    if (a.to !== b.to)
      return `${a.label} would now be parked at ${b.to}, not ${a.to}`;
  }
  return null;
}
function soleParked(plan) {
  return plan.alreadyParked.length === 1 ? plan.alreadyParked[0] ?? null : null;
}
function printWayBack(io, plan, done, tempStore) {
  const moved = plan.parks.filter((p) => done.includes(p.label));
  if (moved.length === 0 && tempStore === null)
    return;
  io.out("");
  io.out("The way back, as it actually stands now \u2014 each line refuses rather than moving");
  io.out("one directory inside another:");
  const storeBack = moved.some((m) => m.label === "store");
  if (storeBack && sight(plan.storeDir).present) {
    io.out(guardedMove(plan.storeDir, parkedPath(plan.storeDir, BLANK_INFIX, plan.date)));
  }
  for (const step of [...moved].reverse())
    io.out(guardedMove(step.to, step.from));
  if (tempStore !== null && existsSync4(tempStore)) {
    io.out(`  # the part-built store from this run, yours to remove: ${tempStore}`);
  }
  io.out(`  (or: ${BIN.cli} start-fresh --undo)`);
}
function livenessRefusal(io, plan, when = "", showRecent = true) {
  const minutes = String(Math.round(OPEN_WINDOW_MS / 60000));
  if (plan.liveness.signs.length === 0) {
    if (showRecent && plan.liveness.recent.length > 0) {
      io.out("");
      io.out(`  Something WROTE to this store in the last ${minutes} minutes:`);
      for (const sign of plan.liveness.recent) {
        io.out(`    ${sign.what} \u2014 ${String(Math.round(sign.agoMs / 1000))}s ago`);
      }
      io.out("  That is not proof anything has it open \u2014 these files outlive a clean close \u2014");
      io.out("  and it is not proof they do not. It is one more reason to be sure.");
    }
    if (showRecent && plan.liveness.unreadable) {
      io.out("");
      io.out("  (the live-session registry would not list, so nothing here can say whether a");
      io.out("   session is attached. Close everything before you answer.)");
    }
    return null;
  }
  io.out("");
  io.err(`refused${when === "" ? "" : ` ${when}`}: a Claude Code session's hooks ran against this ` + `store in the last ${minutes} minutes and the host never ended it, so it is very likely ` + "still open:");
  for (const sign of plan.liveness.signs) {
    io.err(`  ${sign.what} \u2014 ${sign.where} (${String(Math.round(sign.agoMs / 1000))}s ago)`);
  }
  io.err("A rename does not break an open file handle: that session's hooks and its MCP server " + "would go on writing into the PARKED directory, and it would stop being the " + "byte-identical copy this command promises. Close every Claude Code session and the " + `dashboard, wait ${minutes} minutes, and run this again.`);
  io.err("Nothing has changed.");
  return EXIT.refused;
}
async function rollbackCommand(parsed, io, env, opts, named, now) {
  const home_ = opts.home ?? homedir2();
  const dirFlag = typeof parsed.flags["dir"] === "string" ? parsed.flags["dir"] : undefined;
  let storeDir;
  let configPath;
  let snapshotsConfigured;
  if (dirFlag !== undefined) {
    storeDir = dirFlag;
    configPath = join3(dirname4(resolve2(dirFlag)), CONFIG_FILE);
    snapshotsConfigured = snapshotsDirBeside(resolve2(dirFlag));
  } else {
    configPath = named === undefined ? defaultConfigPath(home_) : resolve2(named.path);
    const host = existsSync4(configPath) ? hostConfigFor(configPath) : null;
    const dataDir = host?.reason === "loaded" ? host.config.dataDir : undefined;
    if (dataDir === undefined || dataDir.trim().length === 0) {
      io.err(`refused: ${host === null ? `there is no configuration at ${configPath}` : `${configPath} names no store this can read`}, ` + "so there is no telling which store to roll back. Name it: --dir <absolute path to the store>.");
      return EXIT.refused;
    }
    storeDir = dataDir.trim();
    snapshotsConfigured = host?.config.snapshots?.dir;
  }
  const absolute = isAbsolute(storeDir) ? resolve2(storeDir) : storeDir;
  const snapshotsDir = snapshotsConfigured !== undefined && snapshotsConfigured.trim().length > 0 ? resolve2(snapshotsConfigured) : isAbsolute(storeDir) ? defaultSnapshotsDir(absolute) : null;
  const lister = opts.processes ?? realProcessLister(env);
  const dryRun = parsed.flags["dry-run"] === true;
  const undo = parsed.flags["undo"] === true;
  const allow = parsed.flags["upgrade-again"] === true;
  const to = typeof parsed.flags["to"] === "string" ? parsed.flags["to"] : undefined;
  if ([undo, allow, to !== undefined].filter(Boolean).length > 1) {
    io.err("refused: --undo, --upgrade-again and --to are three different things; pass one of them.");
    return EXIT.usage;
  }
  const holdersRefusal = (at2, sayMaybe = true) => {
    const holders = readHolders({ storeDir: absolute, configPath, now: at2, lister });
    const refusing = holders.filter((h) => h.refuse);
    const maybe = holders.filter((h) => !h.refuse);
    if (sayMaybe && maybe.length > 0) {
      io.out("");
      io.out("  Running, and maybe on this store (its command line does not say which):");
      for (const h of maybe)
        io.out(`    ${h.what} \u2014 ${h.detail}`);
      io.out("  If one of them is on this store, stop it before you go on.");
    }
    if (refusing.length === 0)
      return null;
    io.out("");
    io.err("refused: this store is open in:");
    for (const h of refusing)
      io.err(`  ${h.what} \u2014 ${h.detail}`);
    io.err("Close every Claude Code session on it, quit Claude Desktop, stop the dashboard " + "(and wait for a background run to finish), then run this again. Nothing has changed.");
    io.err(`A session that crashed or whose terminal was closed counts for ${String(Math.round(OPEN_WINDOW_MS / 60000))} minutes after its last hook, ` + "and a memory server only while its process runs, so a record left behind stops counting by itself.");
    return EXIT.refused;
  };
  const tz = zoneBeside(absolute);
  if (allow) {
    io.out(`${BIN.cli} rollback --upgrade-again \u2014 let this version upgrade the store again.`);
    io.out(`Store: ${absolute}`);
    const hold = isAbsolute(storeDir) ? readRollbackHold(absolute) : null;
    if (hold === null) {
      io.err(`refused: ${absolute} carries no rollback hold, so there is nothing to allow.`);
      return EXIT.refused;
    }
    if (!existsSync4(join3(absolute, DATABASE_FILE))) {
      io.err(`refused: there is no database in ${absolute}: the rollback stopped before its copy went in, so there is ` + `nothing to upgrade, and an upgrade here would start a blank store. Run: ${BIN.cli} rollback --undo --dir ${absolute}`);
      io.err("Nothing has changed.");
      return EXIT.refused;
    }
    const stop2 = holdersRefusal(now());
    if (stop2 !== null)
      return stop2;
    if (dryRun) {
      io.out("Dry run: this would remove the hold and, if the store is behind this version, upgrade it");
      io.out(`now, after a new copy to ${snapshotsDir ?? "the snapshots folder"}. Nothing has changed.`);
      return EXIT.ok;
    }
    const { migration } = upgradeAgain({
      storeDir: absolute,
      ...snapshotsDir === null ? {} : { snapshotsDir },
      ...tz === undefined ? {} : { timeZone: tz }
    });
    io.out(migration === null ? "The hold is removed. The store was already on this version's schema, so nothing was upgraded." : `Upgraded v${migration.from} -> v${String(migration.to)}, after a new copy: ${join3(migration.dir, migration.snapshot)}. The hold is removed.`);
    return EXIT.ok;
  }
  if (undo) {
    io.out(`${BIN.cli} rollback --undo \u2014 put the set-aside store back.`);
    const plan2 = planRollbackUndo({ storeDir, configPath, home: home_ });
    io.out(`Store: ${plan2.storeDir}`);
    if (plan2.hold !== null)
      io.out(`Set aside: ${plan2.hold.aside}`);
    if (plan2.refusal !== null) {
      io.err(plan2.refusal);
      io.err("Nothing has changed.");
      return EXIT.refused;
    }
    const stop2 = holdersRefusal(now());
    if (stop2 !== null)
      return stop2;
    if (dryRun) {
      io.out("Dry run: the restored store has not been written since, so it would be replaced by the");
      io.out("set-aside one, the cache with it, and the hold removed. Nothing has changed.");
      return EXIT.ok;
    }
    const outcome2 = performRollbackUndo(plan2);
    for (const line of outcome2.done)
      io.out(`  ${line}`);
    if (!outcome2.ok) {
      io.err(`undo stopped: ${outcome2.error ?? "?"}. What moved is listed above; the hold is still there.`);
      return EXIT.failed;
    }
    io.out("The newer store is back and the hold is removed. This version opens it as before.");
    return EXIT.ok;
  }
  const at = now();
  const input = { storeDir, snapshotsDir, configPath, home: home_, now: at, ...to === undefined ? {} : { to } };
  const plan = planRollback(input);
  io.out(`${BIN.cli} rollback \u2014 put this store back the way it was before its last upgrade.`);
  io.out("");
  for (const line of rollbackPlanLines(plan))
    io.out(line);
  if (plan.refusal !== null || plan.copy === null) {
    io.out("");
    io.err(plan.refusal ?? "refused: nothing to roll back to.");
    io.err("Nothing has changed.");
    return EXIT.refused;
  }
  const stop = holdersRefusal(at);
  if (stop !== null)
    return stop;
  const previous = previousVersion(plan.storeDir, plan.copy.from);
  if (dryRun) {
    io.out("");
    for (const line of nextStepLines(plan, previous, BIN.cli))
      io.out(line);
    io.out("");
    io.out("Dry run. Nothing has changed.");
    return EXIT.ok;
  }
  const word = `rollback-to-v${plan.copy.from}`;
  if (io.prompt !== undefined) {
    if (parsed.flags["yes"] === true) {
      io.err("");
      io.err(`refused: --yes at a terminal. Type the word when asked instead; --yes is for a script or a pipe.`);
      io.err("Nothing has changed.");
      return EXIT.refused;
    }
    io.out("");
    io.out("Close every Claude Code session, Claude Desktop and the dashboard first: a session sitting");
    io.out("idle writes nothing, so nothing here can see it.");
    const said = await typed(io, word, `Type ${word} to go ahead \u2014 Esc or "cancel" to stop: `);
    if (said === "cancelled") {
      io.out("Cancelled. Nothing has changed.");
      return EXIT.ok;
    }
    if (said !== "typed") {
      io.err("refused: the confirmation did not match. Nothing has changed.");
      return EXIT.refused;
    }
  } else if (parsed.flags["yes"] !== true) {
    io.err("");
    io.err(`refused: this is not an interactive console and nothing was confirmed. Pass --yes if that is what you mean.`);
    io.err("Nothing has changed.");
    return EXIT.refused;
  }
  const final = planRollback(input);
  if (final.refusal !== null || final.copy?.name !== plan.copy.name || final.aside !== plan.aside) {
    io.err(`refused after re-reading the store: ${final.refusal ?? "the copy or the store changed while this waited"}`);
    io.err("Nothing has changed.");
    return EXIT.refused;
  }
  const again = holdersRefusal(now(), false);
  if (again !== null)
    return again;
  const outcome = performRollback(final, at, installedVersion());
  io.out("");
  for (const line of outcome.done)
    io.out(`  ${line}`);
  if (!outcome.ok) {
    io.err(outcome.done.length === 0 ? `rollback stopped before anything moved: ${outcome.error ?? "?"}. Nothing has changed.` : `rollback stopped: ${outcome.error ?? "?"}. What moved is listed above, into ${final.aside}; ` + "the hold is in place, so this version will not open the store. " + `To put the newer store back: ${BIN.cli} rollback --undo --dir ${final.storeDir}`);
    return EXIT.failed;
  }
  io.out("");
  io.out(`Rolled back to schema v${final.copy?.from ?? "?"}. The newer store is in ${final.aside}.`);
  io.out("");
  for (const line of nextStepLines(final, previous, BIN.cli))
    io.out(line);
  return EXIT.ok;
}

export { readDesktop, CODEX_EVENTS, ourPositions, codexMcpEntry, hookStates, trustOf, codexMemoriesOn, hasCodexAgents, codexHome, installCommand, installDesktop, installInteractive, KNOWN_HOSTS, CODEX_BINARY_CONNECT_REFUSAL, asksForCodex, hostWiringCommand, initCommand, STORE_STARTED_KEY, STORE_STARTED_BY_KEY, STORE_PREVIOUS_PARKED_KEY, startFreshCommand, rollbackCommand };
