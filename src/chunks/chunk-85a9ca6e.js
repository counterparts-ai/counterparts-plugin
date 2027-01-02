// @bun
import {
  DEFAULT_HOST,
  currentRuntime,
  wordingFor
} from "./chunk-92f1ae95.js";

// src/adapters/update-words.ts
var PLUGIN_UPDATE_STEP = "in Claude Code, /plugin \u2192 Marketplaces \u2192 counterparts \u2192 Update marketplace";
var PLUGIN_UPDATE = `${PLUGIN_UPDATE_STEP} (or uninstall it and install it again)`;
var PLUGIN_UPDATE_COMMUNITY = "in Claude Code, /plugin \u2192 Marketplaces \u2192 claude-community \u2192 Update marketplace";
var PLUGIN_UPDATE_SYNCED = "restart Claude Code (it syncs the directory's copy at each start)";
function npmTableCommand(runtime = currentRuntime()) {
  return runtime === "node" ? "npm install -g counterparts@latest" : "bun add -g counterparts";
}
function npmUpdateCommand(runtime = currentRuntime()) {
  return runtime === "node" ? "npm install -g counterparts@latest" : "bun add -g counterparts@latest";
}
function byRoute(route, npm, plugin = PLUGIN_UPDATE) {
  const r = route ?? "either";
  if (r === "npm")
    return npm;
  if (r === "plugin")
    return plugin;
  return `npm: ${npm} \xB7 plugin: ${plugin}`;
}
var RELOAD_STEP = "run /reload-plugins (if it warns about the cache, /reload-plugins --force), or start a new session";
var RELOAD_STEP_CODE_TAB = "start a new session (in Claude Desktop's Code tab, /reload-plugins doesn't restart Counterparts' memory tools)";
function reloadStep(codeTab) {
  return codeTab ? RELOAD_STEP_CODE_TAB : RELOAD_STEP;
}
function windowStep(route, codeTab) {
  const reconnect = lowerFirst(wordingFor(DEFAULT_HOST).reconnectFirst);
  if (route === "npm")
    return reconnect;
  if (route === "plugin")
    return reloadStep(codeTab);
  return `for the plugin, ${reloadStep(codeTab)}; for an npm install, ${reconnect}`;
}
function coreNewer(a, b) {
  const parse = (v) => {
    const m = v === null ? null : /^(\d+)\.(\d+)\.(\d+)/.exec(v.trim());
    return m === null ? null : [Number(m[1]), Number(m[2]), Number(m[3])];
  };
  const x = parse(a);
  const y = parse(b);
  if (x === null || y === null)
    return false;
  for (let i = 0;i < 3; i++)
    if (x[i] !== y[i])
      return (x[i] ?? 0) > (y[i] ?? 0);
  return false;
}
function newerStoreStep(route, input) {
  if (route === "plugin") {
    const writer = input.writer ?? null;
    return coreNewer(input.recorded, input.loaded) && !coreNewer(writer, input.recorded) ? "reload" : "update";
  }
  return input.who === "server" ? "reconnect" : "update";
}
function lowerFirst(s) {
  return `${s.charAt(0).toLowerCase()}${s.slice(1)}`;
}
function upperFirst(s) {
  return `${s.charAt(0).toUpperCase()}${s.slice(1)}`;
}
function remedyFor(route, input) {
  const reload = reloadStep(input.codeTab === true);
  const step = newerStoreStep(route, input);
  if (step === "reload")
    return reload;
  const reconnect = lowerFirst(wordingFor(input.host ?? DEFAULT_HOST).reconnectFirst);
  if (step === "reconnect")
    return reconnect;
  return route === "plugin" ? `update Counterparts: ${PLUGIN_UPDATE}; then ${reload}` : `update Counterparts: in a terminal, run ${npmUpdateCommand(input.runtime)}; then ${reconnect}`;
}
function newerStoreRemedy(input) {
  if (input.route === "either")
    return `for the plugin, ${remedyFor("plugin", input)}; for an npm install, ${remedyFor("npm", input)}`;
  return remedyFor(input.route, input);
}
function newerStoreWords(input) {
  const upgraded = "A newer version of Counterparts";
  if (input.route === "either") {
    return `${upgraded} upgraded this memory, and this window runs an older one. ${upperFirst(newerStoreRemedy(input))}.`;
  }
  const step = newerStoreStep(input.route, input);
  if (step === "update") {
    const writer = input.writer !== undefined && input.writer !== null && input.writer.length > 0 ? ` (${input.writer})` : "";
    const loaded = input.loaded === null ? "an older one" : input.loaded;
    return `${upgraded}${writer} upgraded this memory; this one is ${loaded}. To use it here, ${remedyFor(input.route, input)}.`;
  }
  return `${upgraded} upgraded this memory, and this window still runs the old one. ${upperFirst(remedyFor(input.route, input))}.`;
}

export { PLUGIN_UPDATE, PLUGIN_UPDATE_COMMUNITY, PLUGIN_UPDATE_SYNCED, npmTableCommand, npmUpdateCommand, byRoute, RELOAD_STEP, reloadStep, windowStep, coreNewer, upperFirst, newerStoreRemedy, newerStoreWords };
