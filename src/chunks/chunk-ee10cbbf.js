// @bun
import {
  windowStep
} from "./chunk-85a9ca6e.js";
import {
  pidAlive,
  readServerRecords,
  serverBelieved
} from "./chunk-ade0ea37.js";
import {
  DESKTOP_HOST,
  DESKTOP_SCOPE,
  isPseudoScope,
  wordingFor
} from "./chunk-92f1ae95.js";
import {
  CACHE_SCHEMA_VERSION
} from "./chunk-f6b7d8de.js";
import {
  SCHEMA_VERSION
} from "./chunk-04a2ee62.js";

// src/adapters/claude-code/stale-windows.ts
var STALE_WINDOWS_TOLD_KEY = "adapter.update.staleWindows.told";
var STALE_WINDOWS_LEAD = "Counterparts \u2014 tell your person now:";
function staleWindows(input) {
  const none = { windows: 0, desktop: false, route: input.fallback.route ?? "either", codeTab: input.fallback.codeTab };
  try {
    const alive = input.alive ?? pidAlive;
    const older = readServerRecords(input.dataDir).filter((r) => r.pid !== input.selfPid && (r.build.storeSchema < SCHEMA_VERSION || r.build.cacheSchema < CACHE_SCHEMA_VERSION) && serverBelieved(r.pid, r.refreshedAt, input.now, alive));
    const windows = new Map;
    for (const r of older) {
      if (isPseudoScope(r.scope) || r.hostPid === input.selfHostPid)
        continue;
      const seen = windows.get(r.hostPid);
      const route = r.route ?? input.fallback.route ?? "either";
      const codeTab = r.route === undefined ? input.fallback.codeTab : r.codeTab === true;
      windows.set(r.hostPid, seen === undefined ? { route, codeTab } : { route: seen.route === route ? route : "either", codeTab: seen.codeTab && codeTab });
    }
    const each = [...windows.values()];
    const routes = new Set(each.map((w) => w.route));
    return {
      windows: each.length,
      desktop: older.some((r) => r.scope === DESKTOP_SCOPE),
      route: routes.size === 1 ? each[0]?.route ?? "either" : "either",
      codeTab: each.length > 0 && each.every((w) => w.codeTab)
    };
  } catch {
    return none;
  }
}
function staleWindowsWords(found) {
  if (found.windows === 0 && !found.desktop)
    return null;
  const parts = [];
  const step = windowStep(found.route, found.codeTab);
  if (found.windows === 1) {
    parts.push(`1 Claude Code window opened before that can't use it until it's reloaded: there, ${step}.`);
  } else if (found.windows > 1) {
    parts.push(`${String(found.windows)} Claude Code windows opened before that can't use it until they're reloaded: in each, ${step}.`);
  }
  if (found.desktop) {
    const quit = wordingFor(DESKTOP_HOST).reconnectFirst;
    parts.push(`Claude Desktop, open since before that, can't use it until you ${quit.charAt(0).toLowerCase()}${quit.slice(1)}.`);
  }
  return `${STALE_WINDOWS_LEAD} "My memory was just upgraded to a newer version. ${parts.join(" ")}"`;
}
function staleWindowsLine(input) {
  try {
    const tag = `${String(SCHEMA_VERSION)}.${String(CACHE_SCHEMA_VERSION)}`;
    if (input.store.getMeta(STALE_WINDOWS_TOLD_KEY) === tag)
      return null;
    const found = staleWindows({
      dataDir: input.store.dir,
      now: input.now,
      fallback: input.fallback,
      ...input.alive === undefined ? {} : { alive: input.alive },
      ...input.selfPid === undefined ? {} : { selfPid: input.selfPid },
      ...input.selfHostPid === undefined ? {} : { selfHostPid: input.selfHostPid }
    });
    const line = staleWindowsWords(found);
    if (line === null)
      return null;
    const claimed = input.store.updateMeta(STALE_WINDOWS_TOLD_KEY, (current) => current === tag ? undefined : tag);
    return claimed === tag ? { line, found } : null;
  } catch {
    return null;
  }
}

export { staleWindowsLine };
