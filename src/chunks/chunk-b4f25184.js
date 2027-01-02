// @bun
import {
  STORE_ID_RE
} from "./chunk-0d94b435.js";
import"./chunk-ade0ea37.js";
import"./chunk-92f1ae95.js";
import"./chunk-752a0cfc.js";
import"./chunk-1dce11a4.js";
import"./chunk-5ec37d9b.js";
import"./chunk-665ad052.js";
import"./chunk-2a101a31.js";
import"./chunk-3400e54b.js";
import"./chunk-4497e4d3.js";
import"./chunk-797d98c2.js";
import"./chunk-2bd8e16b.js";
import"./chunk-f6b7d8de.js";
import"./chunk-04a2ee62.js";

// src/adapters/dashboard/web/probe.ts
var PROBE_TIMEOUT_MS = 1500;
async function dashboardStoreAt(port) {
  return (await dashboardAt(port))?.store ?? null;
}
async function dashboardAt(port) {
  if (!Number.isInteger(port) || port <= 0 || port > 65535)
    return null;
  try {
    const r = await globalThis.fetch(`http://127.0.0.1:${String(port)}/api/whoami`, {
      signal: AbortSignal.timeout(PROBE_TIMEOUT_MS)
    });
    if (!r.ok)
      return null;
    const body = await r.json();
    const store = body?.store;
    if (typeof store !== "string" || !STORE_ID_RE.test(store))
      return null;
    const version = body?.version;
    return { store, version: typeof version === "string" && version.length > 0 ? version : null };
  } catch {
    return null;
  }
}
export {
  dashboardStoreAt,
  dashboardAt
};
