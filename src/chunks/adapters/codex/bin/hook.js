#!/usr/bin/env bun
// @bun
import {
  eventDirectory,
  hookConfigChoice,
  hookScopeVerdict,
  hostConfig,
  sessionScope
} from "../../../chunk-be7f1b4b.js";
import"../../../chunk-6153fbfc.js";
import {
  openEmbedder
} from "../../../chunk-a81d720f.js";
import {
  readCodexTranscript
} from "../../../chunk-55d6ceaf.js";
import"../../../chunk-5132198e.js";
import"../../../chunk-07a7a325.js";
import"../../../chunk-ee10cbbf.js";
import {
  OBSERVER_ENV,
  observerFromEnv,
  unreadableStanceLine
} from "../../../chunk-411b4fc9.js";
import"../../../chunk-1413eeb3.js";
import {
  Lifecycle,
  codeOf,
  openLog,
  pauseNoteLine
} from "../../../chunk-b39c8301.js";
import"../../../chunk-317e8952.js";
import {
  WORKER_RUNNER_PATH
} from "../../../chunk-0c6a4bdd.js";
import"../../../chunk-c8dc38f4.js";
import"../../../chunk-380983a1.js";
import"../../../chunk-975a8e5f.js";
import"../../../chunk-5219d2fe.js";
import {
  attendedOfOriginator,
  codexFrame,
  codexStandDown,
  codexStopAsk
} from "../../../chunk-5bda8ab5.js";
import"../../../chunk-9b4d69b5.js";
import"../../../chunk-86544422.js";
import"../../../chunk-0d94b435.js";
import"../../../chunk-ebc4b707.js";
import"../../../chunk-55392637.js";
import {
  usePrivateUmask
} from "../../../chunk-7a44e632.js";
import"../../../chunk-85a9ca6e.js";
import {
  lookupScope,
  mostRestrictiveVerdict,
  stanceOfMode
} from "../../../chunk-dd0f420a.js";
import"../../../chunk-a28ac745.js";
import {
  Counterpart
} from "../../../chunk-e7d45d1d.js";
import"../../../chunk-7de5b283.js";
import {
  INJECTION_OVERBUDGET_EVENT,
  WAKE_INJECTED_EVENT
} from "../../../chunk-8fc1e08a.js";
import"../../../chunk-602bae14.js";
import {
  implicitConfigRefusal,
  namedConfigRefusal,
  namedUnreadableRefusal
} from "../../../chunk-8578025b.js";
import {
  readSession
} from "../../../chunk-ade0ea37.js";
import"../../../chunk-ba607c3a.js";
import {
  BINARY,
  CODEX_HOST,
  scriptArgs
} from "../../../chunk-92f1ae95.js";
import"../../../chunk-d277f789.js";
import"../../../chunk-ef0f0ec8.js";
import"../../../chunk-fd26aaee.js";
import"../../../chunk-216c3066.js";
import"../../../chunk-a586aaec.js";
import"../../../chunk-c6ee7cae.js";
import"../../../chunk-752a0cfc.js";
import"../../../chunk-dd282404.js";
import"../../../chunk-1dce11a4.js";
import {
  TUNABLES
} from "../../../chunk-db8e1fe7.js";
import"../../../chunk-5ec37d9b.js";
import"../../../chunk-665ad052.js";
import"../../../chunk-2a101a31.js";
import {
  isDirectoryScope,
  projectFolder
} from "../../../chunk-3400e54b.js";
import"../../../chunk-4497e4d3.js";
import"../../../chunk-797d98c2.js";
import"../../../chunk-2bd8e16b.js";
import"../../../chunk-f6b7d8de.js";
import {
  resolveZone,
  todayIn
} from "../../../chunk-04a2ee62.js";

// src/adapters/codex/bin/hook.ts
import { resolve } from "path";
import { fileURLToPath } from "url";

// src/adapters/codex/adapter.ts
var CODEX_EVENT_NAMES = {
  SessionStart: "session-start",
  UserPromptSubmit: "user-prompt-submit",
  Stop: "stop",
  SessionEnd: "session-end"
};
var BOUNDARY = { stop: "stop", "session-end": "session-end" };

class CodexAdapter extends Lifecycle {
  inFlight = new Set;
  constructor(opts) {
    super({ ...opts, host: CODEX_HOST });
  }
  sessionStart(input) {
    return this.guard("session-start", input, (out) => {
      this.noteSession("start", input);
      const budget = this.config.injectionBudgetBytes;
      if (budget === undefined || this.config.injectionBudgetDefaulted === true) {
        this.emit("adapter.budget.unreported", budget === undefined ? {} : { defaulted: budget });
      }
      const woke = this.composeWake(input, budget);
      const lead = `${codexFrame(input.model)}
${this.nowLine()}
`;
      const sent = woke.bytes + Buffer.byteLength(lead, "utf8");
      if (budget !== undefined && sent > budget) {
        this.noteDeliveryWarning(INJECTION_OVERBUDGET_EVENT, { hook: "session-start", bytes: sent, budget }, input);
      }
      this.record(WAKE_INJECTED_EVENT, input, {
        ok: woke.ok,
        reason: woke.reason,
        bytes: woke.bytes,
        budget: budget ?? null,
        sentinel: woke.sentinel !== null,
        preface: woke.preface !== null,
        interactive: input.attended !== false,
        folder: isDirectoryScope(input.scope) ? projectFolder(input.scope) : null,
        resumed: false,
        host: CODEX_HOST
      });
      return {
        ...out,
        ok: woke.ok,
        reason: woke.reason,
        injection: `${lead}${woke.text}`,
        bytes: woke.bytes,
        sentinel: woke.sentinel
      };
    });
  }
  userPromptSubmit(input) {
    return this.guard("user-prompt-submit", input, (out) => {
      this.notePrompt(input);
      if (input.sessionId.length > 0 && readSession(this.counterpart.store.dir, input.sessionId) !== null) {
        this.noteSession("boundary", input);
      }
      const text = input.prompt ?? "";
      if (text.trim().length === 0)
        return { ...out, ok: true, reason: "empty-prompt", injection: this.nowLine() };
      const result = this.recallTurn(input, text, { startedBy: input.attended === false ? "unattended" : "person" });
      const decision = result.decision;
      const cards = this.personCardsNamed(input, text, result, (this.config.injectionBudgetBytes ?? TUNABLES.BUDGET_BYTES) - Buffer.byteLength(result.injection, "utf8") - 1, input.attended === false ? "unattended" : "person");
      const under = cards.length === 0 ? "" : `
${cards}`;
      return {
        ...out,
        ok: true,
        reason: decision.reason,
        injection: result.injection.length === 0 ? `${this.nowLine()}${under}` : `${this.nowLine()}
${result.injection}${under}`,
        bytes: decision.bytes,
        sentinel: decision.sentinel
      };
    });
  }
  stop(input) {
    return this.guard("stop", input, (out) => {
      const claimed = this.claim("stop", input, out);
      this.noteSession("boundary", input);
      const ask = this.askAtStop(input);
      return { ...claimed, ask, spawn: this.spawnWorker(input) };
    });
  }
  sessionEnd(input) {
    return this.guard("session-end", input, (out) => {
      const claimed = this.claim("session-end", input, out);
      this.noteSession("end", input);
      this.noteTail(input);
      return { ...claimed, spawn: this.spawnWorker(input) };
    });
  }
  hook(name, input) {
    switch (name) {
      case "session-start":
        return this.sessionStart(input);
      case "user-prompt-submit":
        return this.userPromptSubmit(input);
      case "stop":
        return this.stop(input);
      case "session-end":
        return this.sessionEnd(input);
    }
  }
  claim(hook, input, out) {
    const captured = this.captureBoundary(hook, BOUNDARY[hook], input);
    return { ...out, ok: true, reason: captured.reason, spansAppended: captured.spansAppended };
  }
  askAtStop(input) {
    if (input.reFired === true)
      return null;
    const chapter = this.paceAsk(input);
    if (chapter === null)
      return null;
    const ask = codexStopAsk(input.sessionId, chapter, input.model);
    const paused = this.takePauseNote(input.sessionId);
    return paused === null ? ask : `${ask}
${pauseNoteLine(paused, this.counterpart.store.zone())}`;
  }
  guard(hook, input, body) {
    const base = {
      hook,
      ok: false,
      reason: "unknown",
      injection: "",
      bytes: 0,
      sentinel: null,
      ask: null,
      spansAppended: 0,
      spawn: null,
      observer: this.observer
    };
    const key = `${hook}:${input.sessionId}`;
    if (this.inFlight.has(key)) {
      this.emit("adapter.reentrant", { hook, session: input.sessionId });
      return { ...base, ok: true, reason: "reentrant" };
    }
    this.inFlight.add(key);
    try {
      if (stanceOfMode(this.scope.mode) === "off") {
        this.emit("adapter.scope.off", { hook, matched: this.scope.matched });
        return { ...base, ok: true, reason: "scope-off" };
      }
      if (this.observer && hook !== "session-start" && hook !== "user-prompt-submit") {
        this.emit("adapter.observer.standdown", { hook });
        return { ...base, ok: true, reason: "observer" };
      }
      return body(base);
    } catch (err) {
      this.emit("adapter.hook.failed", { hook, code: codeOf(err) });
      return { ...base, ok: false, reason: "failed" };
    } finally {
      this.inFlight.delete(key);
    }
  }
}

// src/adapters/codex/envelope.ts
var EVENT_NAMES = {
  "session-start": "SessionStart",
  "user-prompt-submit": "UserPromptSubmit"
};
function codexDelivery(name, result, payload) {
  if (name === "session-start" || name === "user-prompt-submit") {
    if (result.injection.length === 0)
      return "";
    return JSON.stringify({ hookSpecificOutput: { hookEventName: EVENT_NAMES[name], additionalContext: result.injection } });
  }
  if (name === "stop") {
    if (payload["stop_hook_active"] === true || result.ask === null || result.ask.length === 0)
      return "";
    return JSON.stringify({ decision: "block", reason: result.ask });
  }
  return "";
}
// src/adapters/codex/index.ts
function openCodexAdapter(config, opts = {}) {
  const { embedder, onCounterpartEvent, ...rest } = opts;
  const counterpart = Counterpart.open({
    ...embedder === undefined || embedder === null ? {} : { embed: embedder.embed, vectors: embedder.vectors },
    ...config.dataDir === undefined ? {} : { dir: config.dataDir },
    ...config.snapshots?.dir === undefined ? {} : { snapshotsDir: config.snapshots.dir },
    ...config.injectionBudgetBytes === undefined ? {} : { budgetBytes: config.injectionBudgetBytes },
    ...config.observer === undefined ? {} : { observer: config.observer },
    ...config.timeZone === undefined ? {} : { timeZone: config.timeZone },
    ...config.pageWriter?.mode === undefined ? {} : { pageWriterMode: config.pageWriter.mode },
    ...config.identity === undefined ? {} : { identity: { name: config.identity.name, aliases: [...config.identity.aliases ?? []] } },
    toldSurface: "local",
    ...onCounterpartEvent === undefined ? {} : { onEvent: onCounterpartEvent }
  });
  return new CodexAdapter({ counterpart, config, ...rest });
}

// src/adapters/codex/bin/hook.ts
async function readStdin() {
  const chunks = [];
  for await (const chunk of process.stdin)
    chunks.push(Buffer.from(chunk));
  return Buffer.concat(chunks).toString("utf8");
}
function toCodexHookInput(payload, transcript, opts) {
  const transcriptPath = typeof payload["transcript_path"] === "string" && payload["transcript_path"].length > 0 ? payload["transcript_path"] : undefined;
  const model = typeof payload["model"] === "string" && payload["model"].length > 0 ? payload["model"] : transcript.model;
  const attended = attendedOfOriginator(transcript.originator);
  return {
    sessionId: typeof payload["session_id"] === "string" ? payload["session_id"] : "",
    scope: opts.scope,
    turns: transcript.turns,
    expansions: transcript.expansions,
    ...transcriptPath !== undefined && !transcript.ok ? { turnsUnread: true } : {},
    ...transcriptPath === undefined ? {} : { transcriptPath },
    ...model === undefined ? {} : { model },
    ...transcript.compactedAt === undefined ? {} : { compactedAt: transcript.compactedAt },
    ...payload["stop_hook_active"] === true ? { reFired: true } : {},
    ...typeof payload["prompt"] === "string" ? { prompt: payload["prompt"] } : {},
    ...typeof payload["source"] === "string" && payload["source"].length > 0 ? { source: payload["source"] } : {},
    ...attended === undefined ? {} : { attended },
    at: todayIn(resolveZone(opts.timeZone))
  };
}
async function runCodexHook(payload, env = process.env, argv = process.argv.slice(2), out = {
  stdout: (s) => process.stdout.write(s),
  stderr: (s) => process.stderr.write(s)
}, spawner) {
  const name = CODEX_EVENT_NAMES[String(payload["hook_event_name"] ?? "")];
  if (name === undefined)
    return { outcome: "not-ours" };
  const sessionId = typeof payload["session_id"] === "string" ? payload["session_id"] : "";
  const transcriptPath = typeof payload["transcript_path"] === "string" ? payload["transcript_path"] : undefined;
  const choice = hookConfigChoice(argv, env);
  const refusal = namedConfigRefusal(choice) ?? implicitConfigRefusal(choice);
  if (refusal !== null) {
    out.stderr(`[counterparts] codex hook stood down: ${refusal}
`);
    return { outcome: "config-refused" };
  }
  const transcript = readCodexTranscript(transcriptPath);
  const down = codexStandDown(env, transcript.originator);
  if (down !== null) {
    const why = down.by === "env" ? `env ${down.marker}` : `originator ${down.originator}`;
    out.stderr(`[counterparts] codex hook stood down: this Codex was started from inside Claude Code (${why}), which already records it
`);
    try {
      const { config: config2 } = hostConfig(choice.path);
      openLog({ dataDir: config2.dataDir, proc: `codex-hook:${name}`, session: sessionId, observer: config2.observer === true }).end("inside-claude-code", down.by === "env" ? { by: "env", marker: down.marker } : { by: "originator" });
    } catch {}
    return { outcome: "inside-claude-code" };
  }
  const eventDir = eventDirectory(payload, env);
  const { verdict: eventVerdict, read } = hookScopeVerdict(choice.path, eventDir);
  if (stanceOfMode(eventVerdict.mode) === "off")
    return { outcome: "scope-off" };
  const { config: loaded, reason } = hostConfig(choice.path);
  const unreadable = namedUnreadableRefusal(choice, reason);
  if (unreadable !== null) {
    out.stderr(`[counterparts] codex hook stood down: ${unreadable}
`);
    return { outcome: "config-unreadable" };
  }
  const scope = sessionScope(loaded.dataDir, payload, env);
  const verdict = mostRestrictiveVerdict(lookupScope(read.registry, scope), eventVerdict);
  if (stanceOfMode(verdict.mode) === "off")
    return { outcome: "scope-off" };
  const fromEnv = observerFromEnv(env);
  if (fromEnv.malformed !== null)
    out.stderr(`${unreadableStanceLine(OBSERVER_ENV, fromEnv.malformed, "standing down to observer stance")}
`);
  const config = verdict.mode === "observer" || fromEnv.on ? { ...loaded, observer: true } : loaded;
  let log = null;
  const toLog = (e) => log?.event(e);
  const live = openEmbedder(config);
  const adapter = openCodexAdapter(config, {
    command: process.execPath,
    args: scriptArgs(WORKER_RUNNER_PATH),
    configPath: choice.path,
    ...spawner === undefined ? {} : { spawner },
    scope: verdict,
    ...read.error === null ? {} : { scopeUnreadable: read.error },
    ...read.refused.length === 0 ? {} : { scopeRefused: read.refused.map((r) => r.key) },
    embedder: live === null ? null : { embed: live.embed, vectors: live },
    onEvent: toLog,
    onCounterpartEvent: toLog
  });
  try {
    adapter.counterpart.spans.beginPromptMarks();
  } catch {}
  const opened = openLog({
    dataDir: adapter.counterpart.store.dir,
    proc: `codex-hook:${name}`,
    session: sessionId,
    ...config.timeZone === undefined ? {} : { timeZone: config.timeZone },
    observer: config.observer === true
  });
  log = opened;
  if (name !== "user-prompt-submit")
    opened.start();
  let outcome = "ok";
  try {
    const input = toCodexHookInput(payload, transcript, { scope, ...loaded.timeZone === undefined ? {} : { timeZone: loaded.timeZone } });
    const result = adapter.hook(name, input);
    outcome = result.reason;
    const stdout = codexDelivery(name, result, payload);
    if (stdout.length > 0)
      out.stdout(stdout);
  } finally {
    adapter.counterpart.close();
  }
  opened.end(outcome, {});
  return { outcome };
}
async function main() {
  let payload = {};
  try {
    const text = await readStdin();
    if (text.trim().length > 0)
      payload = JSON.parse(text);
  } catch {}
  await runCodexHook(payload);
}
function isEntryPoint(argv1, url, binary = BINARY) {
  if (argv1 === undefined || binary !== null)
    return false;
  return resolve(argv1) === fileURLToPath(new URL(url));
}
function start() {
  usePrivateUmask();
  main().then(() => process.exit(0), (err) => {
    process.stderr.write(`[counterparts] codex hook stood down: ${err instanceof Error ? err.message : String(err)}
`);
    process.exit(0);
  });
}
if (isEntryPoint(process.argv[1], new URL("../../../../adapters/codex/bin/hook.ts", import.meta.url).href))
  start();
export {
  toCodexHookInput,
  start,
  runCodexHook,
  isEntryPoint
};
