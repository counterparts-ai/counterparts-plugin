// @bun
import {
  identityCacheFor,
  openEmbedder
} from "./chunk-a81d720f.js";
import {
  ClaudeCodeAdapter,
  NOTICE_HUMAN_LINE,
  STOP_HUMAN_LINE,
  withoutDream,
  withoutDreamNote,
  withoutPlain
} from "./chunk-5132198e.js";
import {
  NOTICE_OPENER
} from "./chunk-411b4fc9.js";
import {
  plainLine
} from "./chunk-b39c8301.js";
import {
  TUNABLES
} from "./chunk-a28ac745.js";
import {
  Counterpart
} from "./chunk-e7d45d1d.js";
import {
  EMBED_BACKFILL_EVENT,
  SEMANTIC_LAG_EVENT
} from "./chunk-8fc1e08a.js";
import {
  stripBoilerplate
} from "./chunk-db8e1fe7.js";
import {
  EMBED_FAILED_PREFIX,
  indexTextOf
} from "./chunk-797d98c2.js";

// src/adapters/claude-code/envelope.ts
var HOST_SESSION_START = "SessionStart";
var HOST_USER_PROMPT_SUBMIT = "UserPromptSubmit";
function envelopeJson(hookEventName, systemMessage, additionalContext) {
  return JSON.stringify({
    systemMessage,
    hookSpecificOutput: { hookEventName, additionalContext }
  });
}
function fieldsFit(context, message) {
  return context.length <= TUNABLES.HOST_OUTPUT_CHARS && message.length <= TUNABLES.HOST_OUTPUT_CHARS;
}
var HOST_STOP = "Stop";
function deliverTurn(name, result, payload, notices, doors, input) {
  let r = result;
  let ordered = notices;
  let deferred = null;
  const due = result.plain ?? [];
  if (due.length > 0) {
    let fits = 0;
    for (let k = due.length;k > 0; k--) {
      const probe = hostDelivery(name, r, payload, [due.slice(0, k).map(plainLine).join(`
`)]);
      if (probe.dropped === null) {
        fits = k;
        break;
      }
      if (k === due.length)
        deferred = probe.dropped;
    }
    let claimed = [];
    if (fits > 0) {
      try {
        claimed = doors.claimPlain?.(input, due.slice(0, fits)) ?? [];
      } catch {
        claimed = [];
      }
    }
    const beat = (x) => `${x.memoryId} ${x.windowKey} ${x.beat}`;
    const kept = new Set(claimed.map(beat));
    const shownPlain = due.filter((d) => kept.has(beat(d)));
    if (fits < due.length)
      gaveWay(doors, input, "plain", due.length - fits);
    r = withoutPlain(r, due.filter((d) => !kept.has(beat(d))));
    if (shownPlain.length > 0)
      ordered = [shownPlain.map(plainLine).join(`
`), ...notices ?? []];
  }
  const told = r.dream;
  if (told !== undefined) {
    const probe = hostDelivery(name, r, payload, [...ordered ?? [], told.notice]);
    let showDream = false;
    if (probe.dropped === null) {
      if (told.held !== undefined) {
        try {
          showDream = doors.claimHeld?.(input, told.held) ?? false;
        } catch {
          showDream = false;
        }
      } else if (told.offer === null)
        showDream = true;
      else {
        try {
          showDream = doors.claimDream?.(input, told.offer) ?? false;
        } catch {
          showDream = false;
        }
      }
    } else {
      if (deferred === null)
        deferred = probe.dropped;
      gaveWay(doors, input, "dream", 1);
    }
    if (showDream)
      ordered = [...ordered ?? [], told.notice];
    else if (told.offer !== null || told.held !== undefined)
      r = withoutDream(r);
  }
  const note = r.dreamNote;
  if (note !== undefined) {
    const probe = hostDelivery(name, r, payload, [...ordered ?? [], note.notice]);
    let shownNote = false;
    if (probe.dropped === null) {
      try {
        shownNote = doors.claimDreamNote?.(input) ?? false;
      } catch {
        shownNote = false;
      }
    } else if (deferred === null) {
      deferred = probe.dropped;
    }
    if (shownNote)
      ordered = [...ordered ?? [], note.notice];
    else
      r = withoutDreamNote(r);
  }
  const shown = hostDelivery(name, r, payload, ordered);
  const base = shown.dropped === null && deferred !== null ? { ...shown, dropped: deferred } : shown;
  if (name !== "user-prompt-submit")
    return base;
  let out = base;
  try {
    const update = doors.updateNotice(input);
    if (update !== null) {
      const carried = hostDelivery(name, r, payload, [...ordered ?? [], update]);
      if (carried.dropped !== null) {
        gaveWay(doors, input, "update-notice", 1);
        return { ...base, dropped: base.dropped ?? carried.dropped };
      }
      if (doors.markUpdateNotice(input)) {
        out = carried;
        ordered = [...ordered ?? [], update];
      }
    }
  } catch {
    return base;
  }
  try {
    const notice = doors.transcriptsNotice?.(input) ?? null;
    if (notice === null)
      return out;
    const carried = hostDelivery(name, r, payload, [...ordered ?? [], notice]);
    if (carried.dropped !== null) {
      gaveWay(doors, input, "transcripts-notice", 1);
      return out;
    }
    return doors.markTranscriptsNotice?.(input) === true ? carried : out;
  } catch {
    return out;
  }
}
function gaveWay(doors, input, part, count) {
  try {
    doors.noteGaveWay?.(input, part, count);
  } catch {}
}
function plainOut(out, dropped) {
  const chars = out.length;
  return chars > TUNABLES.HOST_OUTPUT_CHARS ? { stdout: out, stderr: "", exitCode: 0, dropped, overCap: { chars, limitChars: TUNABLES.HOST_OUTPUT_CHARS } } : { stdout: out, stderr: "", exitCode: 0, dropped };
}
function hostDelivery(name, result, payload, notice = null) {
  const ask = result.ask !== null && result.ask.length > 0 ? result.ask : null;
  if (name !== "stop") {
    const out = [result.injection ?? "", ask ?? ""].filter((s) => s.length > 0).join(`

`);
    const notices = (typeof notice === "string" || notice === null ? [notice] : notice).filter((n) => n !== null && n.length > 0);
    if (name === "session-start" && notices.length > 0) {
      const envelopeOf = (message) => envelopeJson(HOST_SESSION_START, message, out);
      const kept = [];
      const left = [];
      for (const n of notices) {
        if (fieldsFit(out, [...kept, n].join(`
`)))
          kept.push(n);
        else
          left.push(n);
      }
      const dropped = left.length === 0 ? null : {
        noticeChars: left.join(`
`).length,
        envelopeChars: envelopeOf(notices.join(`
`)).length,
        limitChars: TUNABLES.HOST_OUTPUT_CHARS
      };
      if (kept.length === 0)
        return plainOut(out, dropped);
      return { stdout: envelopeOf(kept.join(`
`)), stderr: "", exitCode: 0, dropped };
    }
    if (name === "user-prompt-submit" && notices.length > 0) {
      const message = notices.join(`
`);
      const envelope = JSON.stringify({
        systemMessage: message,
        ...out.length === 0 ? {} : { hookSpecificOutput: { hookEventName: HOST_USER_PROMPT_SUBMIT, additionalContext: out } }
      });
      if (!fieldsFit(out, message)) {
        return plainOut(out, { noticeChars: message.length, envelopeChars: envelope.length, limitChars: TUNABLES.HOST_OUTPUT_CHARS });
      }
      return { stdout: envelope, stderr: "", exitCode: 0, dropped: null };
    }
    return plainOut(out, null);
  }
  if (payload["stop_hook_active"] === true || ask === null) {
    return { stdout: "", stderr: "", exitCode: 0, dropped: null };
  }
  return {
    stdout: JSON.stringify({
      systemMessage: ask.startsWith(NOTICE_OPENER) ? NOTICE_HUMAN_LINE : STOP_HUMAN_LINE,
      hookSpecificOutput: { hookEventName: HOST_STOP, additionalContext: ask }
    }),
    stderr: "",
    exitCode: 0,
    dropped: null
  };
}

// src/adapters/claude-code/vectors.ts
var LAG_PROMPT_BYTES = 2000;
var LAG_REPLY_BYTES = 800;
var BACKFILL_LIMIT = 64;
var STATIC_BACKFILL_LIMIT = 1000;
function isStatic(embedder) {
  return embedder?.kind === "static";
}
function vectorsWithdrawn(counterpart) {
  const kind = counterpart.store.embedderVerdict.kind;
  return kind === "held" || kind === "cache-ahead" ? kind : null;
}
async function laggedSemantic(input) {
  const { counterpart, sessionId, scope } = input;
  const emit = input.onEvent ?? (() => {});
  const note = (reason, vector2, bytes, detail = {}) => {
    const out = counterpart.noteSessionSemantic({
      sessionId,
      reason,
      vector: vector2,
      model: input.embedder?.model ?? null
    });
    emit("vectors.lag", { reason: out.reason, hits: out.hits, stored: out.stored, bytes, ...detail });
    if (!counterpart.observer) {
      counterpart.noteAdapterEvent(SEMANTIC_LAG_EVENT, {
        session: sessionId,
        reason: out.reason,
        hits: out.hits,
        stored: out.stored,
        turn: out.turn,
        bytes,
        ...detail
      });
    }
    return { reason: out.reason, stored: out.stored, hits: out.hits, bytes };
  };
  if (input.embedder === null)
    return note("embedder-off", null, 0);
  if (input.embedder.unavailable !== undefined) {
    return note("embed-failed", null, 0, { unavailable: input.embedder.unavailable });
  }
  const withdrawn = vectorsWithdrawn(counterpart);
  if (withdrawn !== null)
    return note("embed-failed", null, 0, { withdrawn });
  const text = lagText(counterpart, sessionId, scope);
  if (text.length === 0)
    return note("no-text", null, 0);
  let vector = null;
  try {
    vector = await input.embedder.vector(text);
  } catch {
    vector = null;
  }
  return note(vector === null ? "embed-failed" : "ok", vector, text.length);
}
function lagText(counterpart, sessionId, scope) {
  const mine = (kind) => {
    const spans = counterpart.spans.spans(scope);
    for (let i = spans.length - 1;i >= 0; i -= 1) {
      const s = spans[i];
      if (s !== undefined && s.session === sessionId && s.kind === kind)
        return s.text;
    }
    return null;
  };
  const prompt = clip(strip(mine("conversation")), LAG_PROMPT_BYTES);
  const replies = counterpart.spans.assistantSpans(scope).filter((s) => s.session === sessionId);
  const reply = clip(strip(replies.at(-1)?.text ?? null), LAG_REPLY_BYTES);
  return [prompt, reply].filter((s) => s.length > 0).join(`

`);
}
function strip(text) {
  if (text === null)
    return "";
  return stripBoilerplate(text).text.trim();
}
function clip(text, bytes) {
  return text.length <= bytes ? text : text.slice(0, bytes);
}
async function backfillVectors(input) {
  const { counterpart } = input;
  const emit = input.onEvent ?? (() => {});
  const limit = input.limit ?? (isStatic(input.embedder) ? STATIC_BACKFILL_LIMIT : BACKFILL_LIMIT);
  const store = counterpart.store;
  const done = (reason, embedded2, failed2, attempted, codes2 = "") => {
    const remaining = store.unembeddedCount();
    let skipped = 0;
    try {
      skipped = store.skippedVectorIds().length;
    } catch {}
    const report = {
      embedded: embedded2,
      failed: failed2,
      remaining,
      attempted,
      reason,
      codes: codes2,
      skipped,
      kind: input.embedder?.kind ?? null,
      weights: input.embedder?.weights ?? null,
      model: input.embedder === null || input.embedder.unavailable !== undefined ? null : input.embedder.model
    };
    emit("vectors.backfill", { ...report });
    if (!counterpart.observer) {
      counterpart.noteAdapterEvent(EMBED_BACKFILL_EVENT, { ...report });
    }
    return report;
  };
  if (counterpart.observer)
    return done("observer", 0, 0, 0);
  if (input.embedder === null)
    return done("embedder-off", 0, 0, 0);
  if (input.embedder.unavailable !== undefined) {
    return done("embedder-unavailable", 0, 0, 0, input.embedder.unavailable);
  }
  const withdrawn = vectorsWithdrawn(counterpart);
  if (withdrawn !== null)
    return done("vectors-withdrawn", 0, 0, 0, withdrawn);
  const ids = store.missingVectors(limit);
  if (ids.length === 0)
    return done("nothing-missing", 0, 0, 0);
  const texts = [];
  const wanted = [];
  for (const id of ids) {
    let doc;
    try {
      doc = store.readProse(id);
    } catch {
      continue;
    }
    texts.push(indexTextOf(doc.title, doc.body));
    wanted.push(id);
  }
  if (wanted.length === 0)
    return done("nothing-missing", 0, 0, 0);
  try {
    await input.embedder.warm(texts);
  } catch {}
  const codes = codesOf(input.embedder);
  const itemBlamed = itemAttributable(input.embedder) || isStatic(input.embedder);
  let counters;
  try {
    counters = store.metaWithPrefix(EMBED_FAILED_PREFIX);
  } catch {
    counters = new Map;
  }
  let embedded = 0;
  let failed = 0;
  const moves = [];
  const refusals = new Set;
  for (const id of wanted) {
    let landed = false;
    let refused;
    try {
      const got = store.embedOne(id);
      landed = got.vector;
      refused = got.refused;
    } catch {
      landed = false;
    }
    if (landed)
      embedded += 1;
    else
      failed += 1;
    if (refused !== undefined)
      refusals.add(`refused:${refused}`);
    const key = `${EMBED_FAILED_PREFIX}${id}`;
    const now = Number(counters.get(key) ?? "0");
    if (landed) {
      if (now !== 0)
        moves.push([key, "0"]);
    } else if (itemBlamed && refused === undefined) {
      moves.push([key, String(now + 1)]);
    }
  }
  writeCounters(counterpart, store, moves, emit);
  const named = [codes, ...refusals].filter((c) => c.length > 0).join(",");
  return done("ran", embedded, failed, wanted.length, named);
}
function itemAttributable(embedder) {
  try {
    return embedder.stats().lastFailures.some((f) => f.item === true);
  } catch {
    return false;
  }
}
function codesOf(embedder) {
  try {
    const seen = new Set;
    for (const f of embedder.stats().lastFailures) {
      seen.add(f.status === undefined ? f.code : `${f.code}:${String(f.status)}`);
    }
    return [...seen].join(",");
  } catch {
    return "";
  }
}
function writeCounters(counterpart, store, moves, emit) {
  if (counterpart.observer || moves.length === 0)
    return;
  try {
    store.setMetaMany(moves);
  } catch (err) {
    emit("vectors.backfill.count.failed", { code: err instanceof Error ? err.name : "UNKNOWN" });
  }
}
// src/adapters/claude-code/index.ts
function openAdapter(config, opts = {}) {
  const { embedder: injected, onCounterpartEvent, ...adapterOpts } = opts;
  const identityCache = identityCacheFor(config);
  const embedder = injected !== undefined ? injected : openEmbedder(config, identityCache === undefined ? {} : { identityCache });
  const counterpart = Counterpart.open({
    ...embedder === null ? {} : { embed: embedder.embed, vectors: embedder },
    ...config.dataDir === undefined ? {} : { dir: config.dataDir },
    ...config.snapshots?.dir === undefined ? {} : { snapshotsDir: config.snapshots.dir },
    ...config.injectionBudgetBytes === undefined ? {} : { budgetBytes: config.injectionBudgetBytes },
    ...config.observer === undefined ? {} : { observer: config.observer },
    ...config.timeZone === undefined ? {} : { timeZone: config.timeZone },
    ...config.pageWriter?.mode === undefined ? {} : { pageWriterMode: config.pageWriter.mode },
    ...config.sameLinks === undefined ? {} : { sameLinks: config.sameLinks },
    ...config.personCards === "off" ? { personCards: "off" } : {},
    ...config.identity === undefined ? {} : { identity: { name: config.identity.name, aliases: [...config.identity.aliases ?? []] } },
    toldSurface: "local",
    ...onCounterpartEvent === undefined ? {} : { onEvent: onCounterpartEvent }
  });
  return new ClaudeCodeAdapter({ counterpart, config, ...adapterOpts });
}

export { HOST_SESSION_START, HOST_USER_PROMPT_SUBMIT, HOST_STOP, deliverTurn, hostDelivery, laggedSemantic, backfillVectors, openAdapter };
