// @bun
import {
  WAKE_INJECTED_EVENT
} from "./chunk-8fc1e08a.js";
import {
  addDays,
  localDate
} from "./chunk-04a2ee62.js";

// src/adapters/presence.ts
var PRESENCE_ROWS = 5000;
function readPresence(store, from, to) {
  const lived = new Set;
  const folders = new Map;
  const sessionFolder = new Map;
  const unattended = new Set;
  try {
    const span = Math.max(1, Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86400000) + 2);
    const rows = store.eventLog({ name: WAKE_INJECTED_EVENT, sinceDay: Math.max(0, store.livedDay() - span), limit: PRESENCE_ROWS });
    const zone = store.zone();
    const seen = [];
    for (const row of rows) {
      let p = {};
      try {
        p = JSON.parse(row.payload ?? "{}");
      } catch {
        continue;
      }
      const date = typeof p["date"] === "string" && p["date"].length === 10 ? p["date"] : localDate(row.at, zone);
      const session = typeof p["session"] === "string" && p["session"].length > 0 ? p["session"] : null;
      const folder = typeof p["folder"] === "string" ? p["folder"] : "";
      if (session !== null && p["interactive"] === false)
        unattended.add(session);
      if (session !== null && folder.length > 0)
        sessionFolder.set(session, folder);
      if (p["interactive"] === false || date < from || date > to)
        continue;
      seen.push({ date, session, folder });
    }
    for (const r of seen) {
      if (r.session !== null && unattended.has(r.session))
        continue;
      lived.add(r.date);
      let set = folders.get(r.date);
      if (set === undefined)
        folders.set(r.date, set = new Set);
      set.add(r.folder);
    }
  } catch {}
  return { lived, folders, sessionFolder, unattended };
}
function crossingWindow(at, lookbackDays) {
  return { from: addDays(at, -(lookbackDays + 1)), to: at };
}

export { readPresence, crossingWindow };
