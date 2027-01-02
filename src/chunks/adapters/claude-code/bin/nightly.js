#!/usr/bin/env bun
// @bun
import {
  isEntryPoint,
  pinnedScope,
  pinnedSession,
  runnerConfig,
  runnerConfigChoice
} from "../../../chunk-b7022f0e.js";
import"../../../chunk-fa27954a.js";
import"../../../chunk-c02dbfde.js";
import"../../../chunk-6153fbfc.js";
import"../../../chunk-fba01078.js";
import"../../../chunk-a81d720f.js";
import"../../../chunk-5132198e.js";
import {
  NIGHT_KIND_ENV,
  openNightCounterpart,
  readKind,
  runNight
} from "../../../chunk-07a7a325.js";
import"../../../chunk-ee10cbbf.js";
import"../../../chunk-411b4fc9.js";
import"../../../chunk-1413eeb3.js";
import {
  openLog
} from "../../../chunk-b39c8301.js";
import"../../../chunk-317e8952.js";
import {
  NIGHT_RUN_ENV
} from "../../../chunk-0c6a4bdd.js";
import"../../../chunk-c8dc38f4.js";
import"../../../chunk-380983a1.js";
import"../../../chunk-975a8e5f.js";
import"../../../chunk-5219d2fe.js";
import"../../../chunk-d2dc950b.js";
import"../../../chunk-22e90a74.js";
import"../../../chunk-24e47d68.js";
import"../../../chunk-5ff42320.js";
import"../../../chunk-9b4d69b5.js";
import"../../../chunk-86544422.js";
import"../../../chunk-0d94b435.js";
import"../../../chunk-ebc4b707.js";
import"../../../chunk-55392637.js";
import {
  usePrivateUmask
} from "../../../chunk-7a44e632.js";
import"../../../chunk-85a9ca6e.js";
import"../../../chunk-dd0f420a.js";
import"../../../chunk-a28ac745.js";
import"../../../chunk-e7d45d1d.js";
import"../../../chunk-7de5b283.js";
import"../../../chunk-8fc1e08a.js";
import"../../../chunk-602bae14.js";
import {
  implicitConfigRefusal,
  namedConfigRefusal,
  namedUnreadableRefusal
} from "../../../chunk-8578025b.js";
import"../../../chunk-ade0ea37.js";
import {
  nightChildrenWords
} from "../../../chunk-ba607c3a.js";
import"../../../chunk-92f1ae95.js";
import"../../../chunk-d277f789.js";
import"../../../chunk-ef0f0ec8.js";
import"../../../chunk-fd26aaee.js";
import"../../../chunk-216c3066.js";
import"../../../chunk-a586aaec.js";
import"../../../chunk-c6ee7cae.js";
import"../../../chunk-752a0cfc.js";
import"../../../chunk-dd282404.js";
import"../../../chunk-1dce11a4.js";
import"../../../chunk-db8e1fe7.js";
import"../../../chunk-5ec37d9b.js";
import"../../../chunk-665ad052.js";
import"../../../chunk-2a101a31.js";
import"../../../chunk-3400e54b.js";
import"../../../chunk-4497e4d3.js";
import"../../../chunk-797d98c2.js";
import"../../../chunk-2bd8e16b.js";
import"../../../chunk-f6b7d8de.js";
import"../../../chunk-04a2ee62.js";

// src/adapters/claude-code/bin/nightly.ts
async function main() {
  const choice = runnerConfigChoice();
  const refusal = namedConfigRefusal(choice) ?? implicitConfigRefusal(choice);
  if (refusal !== null) {
    process.stderr.write(`[counterparts] nightly run stood down: ${refusal}
`);
    return;
  }
  const { config, reason } = runnerConfig(choice.path);
  const unreadable = namedUnreadableRefusal(choice, reason);
  if (unreadable !== null) {
    process.stderr.write(`[counterparts] nightly run stood down: ${unreadable}
`);
    return;
  }
  const run = (process.env[NIGHT_RUN_ENV] ?? "").trim();
  const session = pinnedSession();
  const log = openLog({
    dataDir: config.dataDir,
    proc: "nightly",
    session,
    ...config.timeZone === undefined ? {} : { timeZone: config.timeZone },
    observer: config.observer === true
  });
  log.start({ run: run.length > 0 ? run : null, kind: readKind(process.env[NIGHT_KIND_ENV]).kind });
  if (run.length === 0 || session === null || config.observer === true) {
    process.stderr.write(`[counterparts] nightly run stood down: no run, no session, or an observer
`);
    if (run.length > 0 && config.observer !== true)
      standDown(config, run, session ?? "", readKind(process.env[NIGHT_KIND_ENV]).kind);
    log.end("stood-down", { run: run.length > 0 ? run : null });
    return;
  }
  const out = await runNight({
    open: () => openNightCounterpart(config, log.event),
    config,
    run,
    session,
    scope: pinnedScope() ?? "",
    kind: readKind(process.env[NIGHT_KIND_ENV]),
    configPath: choice.path,
    onEvent: log.event
  });
  log.end(out.state, {
    run: out.run,
    why: out.reason,
    detail: out.detail,
    code: out.code,
    parts: (out.parts ?? []).join(","),
    children: nightChildrenWords(out.children ?? [])
  });
}
function standDown(config, run, session, kind) {
  try {
    const c = openNightCounterpart(config);
    try {
      const now = c.store.now();
      c.dreams.recordNightRun({ run, date: c.store.today(), state: "could-not-start", kind, session, startedAt: now, endedAt: now, reason: "refused", detail: session.length === 0 ? "NO_SESSION" : "STOOD_DOWN", code: null, dream: null, reflection: null });
    } finally {
      c.close();
    }
  } catch {}
}
function start() {
  usePrivateUmask();
  main().then(() => process.exit(0), (err) => {
    process.stderr.write(`[counterparts] nightly run stood down: ${err instanceof Error ? err.message : String(err)}
`);
    process.exit(0);
  });
}
if (isEntryPoint(process.argv[1], new URL("../../../../adapters/claude-code/bin/nightly.ts", import.meta.url).href))
  start();
export {
  start
};
