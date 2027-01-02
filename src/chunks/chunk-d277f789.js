// @bun
import {
  TUNABLES as TUNABLES2
} from "./chunk-fd26aaee.js";
import {
  ownerNames
} from "./chunk-216c3066.js";
import {
  BEST_PER_PERSON,
  CardChecks,
  HEALTH_SAID_BY_OWNER,
  HELD_KEY,
  Heard,
  NOT_SURNAMES,
  OWNER_CARD_ID,
  PERSON_CARD_PREFIX,
  RELATIONS,
  cardPeople,
  cardRecord,
  cardTitle,
  cardsWriting,
  clearlyAbout,
  confidenceRow,
  factWeight,
  heardFrom,
  heldIds,
  isNightRow,
  isOut,
  leaveLasts,
  maybePerson,
  nameWords,
  namesPerson,
  outOfSight,
  ownFact,
  ownerCoreId,
  relationStands,
  saveRecord,
  saysEnded,
  saysTogetherAgain,
  saysWho,
  saysWhose,
  sensitive,
  setOut,
  strengthOf,
  unfair,
  weightOf,
  wordsOf,
  writtenOrder
} from "./chunk-c6ee7cae.js";
import {
  Associate
} from "./chunk-dd282404.js";
import {
  similarity
} from "./chunk-1dce11a4.js";
import {
  NUMBER_FAMILIES,
  containsSecret,
  endsInTitle,
  floorMeasure,
  foldTitleStop,
  fromItsTitle,
  isBareTitle,
  nameRegex,
  normalizeForFloor,
  nounBefore,
  occursAsName,
  occursAsWholeWord,
  redactSecrets,
  redactTitle,
  saysOnlyTitled,
  saysTitledName,
  scanSecrets,
  soundsConfided,
  stripRedactions,
  takenOut,
  titleLead,
  unpossessed,
  withoutValues,
  wordTokens
} from "./chunk-2a101a31.js";
import {
  isTold,
  wireChars
} from "./chunk-3400e54b.js";
import {
  headOf
} from "./chunk-4497e4d3.js";
import {
  hashText,
  parseMeta
} from "./chunk-797d98c2.js";
import {
  cardFactOf,
  isCardFact,
  isReaderHostRow,
  normalizeTag,
  saidByOf,
  stemTerm
} from "./chunk-f6b7d8de.js";
import {
  SUPPORT_ROUTES,
  StoreError,
  TUNABLES,
  applyChallenge,
  band,
  birthKindSubjectKind,
  clampSalienceAtSeam,
  cosine,
  deterministicSubjectKind,
  fadeOf,
  novelty,
  pruneVerdict,
  revisionBar,
  rowTombstoned,
  strength,
  successorSeed,
  supersedeRecord,
  supportRouteWeight
} from "./chunk-04a2ee62.js";

// src/core/encode/types.ts
var SELF_SUBJECT = "self";
class EncodeError extends Error {
  code;
  detail;
  constructor(code, detail = {}) {
    super(`${code} ${JSON.stringify(detail)}`);
    this.name = "EncodeError";
    this.code = code;
    this.detail = detail;
  }
}
// src/core/encode/tunables.ts
var TUNABLES3 = {
  FLOOR_MIN_CHARS: 20,
  FLOOR_MIN_WORDS: 3,
  STUB_TOKENS: [
    "placeholder",
    "todo",
    "tbd",
    "n/a",
    "na",
    "none",
    "nothing",
    "null",
    "undefined",
    "test",
    "example",
    "sample",
    "lorem ipsum",
    "xxx",
    "no content",
    "no memory",
    "nothing to record",
    "nothing of note"
  ],
  ALIAS_MIN_CHARS: 3,
  HEDGE_YEAR: (year) => `around ${year}`,
  HEDGE_EARLY: (month) => `early ${month}`,
  HEDGE_MID: (month) => `mid-${month}`,
  HEDGE_LATE: (month) => `late ${month}`,
  SEMANTIC_FLOOR: 0.6,
  SEMANTIC_CAP: 2,
  IDENTITY_CORE_BUDGET: 6144,
  EMOTION_CLASSIFIER_ENABLED: false,
  EMOTION_CLASSIFIER_PRECISION_BAR: 0.8
};
// src/core/encode/precision.ts
var MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December"
];
var MONTH_ALT = MONTHS.flatMap((m) => [m, m.slice(0, 3)]).join("|");
var SCAN = new RegExp([
  `(?<dq>"[^"\\n]{1,300}")`,
  `(?<cq>\u201C[^\u201D\\n]{1,300}\u201D)`,
  `(?<sq>(?<![\\p{L}\\p{N}])'[^'\\n]{1,300}'(?![\\p{L}\\p{N}]))`,
  `(?<iso>\\b\\d{4}-\\d{2}-\\d{2}\\b)`,
  `(?<md>\\b(?:${MONTH_ALT})\\.?\\s+\\d{1,2}(?:st|nd|rd|th)?(?:,\\s*\\d{4})?(?![\\p{L}\\p{N}]))`,
  `(?<my>\\b(?:${MONTH_ALT})\\.?\\s+(?:19|20)\\d{2}\\b)`,
  `(?<yr>\\b(?:19|20)\\d{2}\\b)`
].join("|"), "gu");
function monthName(index) {
  return MONTHS[index] ?? "";
}
function bandFor(day) {
  if (day <= 10)
    return TUNABLES3.HEDGE_EARLY;
  if (day <= 20)
    return TUNABLES3.HEDGE_MID;
  return TUNABLES3.HEDGE_LATE;
}
function hedgeIso(iso) {
  const parts = iso.split("-");
  const year = parts[0] ?? "";
  const month = Number(parts[1] ?? "0");
  const day = Number(parts[2] ?? "0");
  const name = monthName(month - 1);
  if (name === "" || !Number.isFinite(day))
    return TUNABLES3.HEDGE_YEAR(year);
  return `${bandFor(day)(name)} ${year}`;
}
function hedgeMonthDay(text) {
  const m = /^([A-Za-z]+)\.?\s+(\d{1,2})/.exec(text);
  const rawMonth = m?.[1] ?? "";
  const day = Number(m?.[2] ?? "0");
  const full = MONTHS.find((x) => x.toLowerCase().startsWith(rawMonth.toLowerCase()));
  if (full === undefined)
    return text;
  const year = /,\s*(\d{4})/.exec(text)?.[1];
  const hedged = bandFor(day)(full);
  return year === undefined ? hedged : `${hedged} ${year}`;
}
function hedgePrecision(content, source) {
  const counts = new Map;
  const bump = (kind) => counts.set(kind, (counts.get(kind) ?? 0) + 1);
  const re = new RegExp(SCAN.source, SCAN.flags);
  let out = "";
  let last = 0;
  let m;
  while ((m = re.exec(content)) !== null) {
    const whole = m[0];
    const g = m.groups ?? {};
    out += content.slice(last, m.index);
    last = m.index + whole.length;
    const quoted = g["dq"] ?? g["cq"] ?? g["sq"];
    if (quoted !== undefined) {
      const inner = quoted.slice(1, -1);
      if (source.includes(inner)) {
        out += quoted;
      } else {
        bump("quote");
        out += inner;
      }
      continue;
    }
    if (source.includes(whole)) {
      out += whole;
      continue;
    }
    if (g["iso"] !== undefined) {
      bump("date");
      out += hedgeIso(whole);
    } else if (g["md"] !== undefined) {
      bump("date");
      out += hedgeMonthDay(whole);
    } else if (g["my"] !== undefined) {
      out += whole;
    } else if (g["yr"] !== undefined) {
      bump("year");
      out += TUNABLES3.HEDGE_YEAR(whole);
    } else {
      out += whole;
    }
  }
  out += content.slice(last);
  const hedges = [...counts.entries()].map(([kind, count]) => ({ kind, count }));
  return {
    text: redactSecrets(out),
    hedges,
    fired: hedges.length > 0
  };
}
// src/core/encode/aliases.ts
function gateAliases(aliases, source) {
  const declared = aliases?.length ?? 0;
  const kept = [];
  const dropped = [];
  const secretFindings = [];
  (aliases ?? []).forEach((raw, index) => {
    const alias = raw.trim();
    if (alias.length === 0) {
      dropped.push({ index, reason: "alias-empty" });
      return;
    }
    if (alias.length < TUNABLES3.ALIAS_MIN_CHARS) {
      dropped.push({ index, reason: "alias-too-short" });
      return;
    }
    if (!occursAsWholeWord(source, alias)) {
      dropped.push({ index, reason: "alias-not-verbatim-in-source" });
      return;
    }
    const scan = scanSecrets(alias, "alias");
    if (scan.fired) {
      secretFindings.push(...scan.findings);
      dropped.push({ index, reason: "alias-is-secret" });
      return;
    }
    kept.push(alias);
  });
  return { kept, dropped, secretFindings, declared };
}
// src/core/encode/emotion.ts
function gateEmotion(feeling, span, selfAuthored) {
  const none = (verdict, exemption2 = false) => ({
    feeling: null,
    verdict,
    exemption: exemption2,
    quoteStripped: false,
    secretFindings: []
  });
  if (feeling === null || feeling === undefined)
    return none("no-feeling-declared");
  const type = feeling.type.trim();
  const subject = feeling.subject.trim();
  const quote = feeling.quote.trim();
  if (type.length === 0)
    return none("feeling-untyped");
  if (subject.length === 0)
    return none("feeling-unattributed");
  const claimsExemption = selfAuthored === true;
  const subjectIsAuthor = subject.toLowerCase() === SELF_SUBJECT;
  if (claimsExemption && !subjectIsAuthor) {
    return none("exemption-not-available");
  }
  const exemption = claimsExemption && subjectIsAuthor;
  if (!exemption) {
    if (quote.length === 0)
      return none("quote-missing");
    if (!span.includes(quote))
      return none("quote-not-in-span");
  }
  const scan = scanSecrets(`${type} ${subject}`, "feeling");
  return {
    feeling: { type: redactSecrets(type), subject: redactSecrets(subject) },
    verdict: exemption ? "accepted-by-exemption" : "accepted",
    exemption,
    quoteStripped: quote.length > 0,
    secretFindings: scan.findings
  };
}
function emotionClassifierRecord(enabled) {
  const on = enabled ?? TUNABLES3.EMOTION_CLASSIFIER_ENABLED;
  return {
    channel: "emotion-classifier",
    state: on ? "skipped" : "off",
    reason: on ? "enabled-but-no-classifier-shipped" : `ships-disabled-until-it-re-earns-${TUNABLES3.EMOTION_CLASSIFIER_PRECISION_BAR}-fired-cue-precision`
  };
}
// src/core/encode/floor.ts
var STUBS = new Set(TUNABLES3.STUB_TOKENS.map((s) => normalizeForFloor(s)));
function contentFloor(content) {
  const real = stripRedactions(content).trim();
  const normalized = normalizeForFloor(real);
  const { chars, words } = floorMeasure(normalized);
  const blockedBy = [];
  if (chars === 0)
    blockedBy.push("content-empty");
  else {
    if (STUBS.has(normalized))
      blockedBy.push("content-stub");
    if (chars < TUNABLES3.FLOOR_MIN_CHARS)
      blockedBy.push("content-too-short");
    if (words < TUNABLES3.FLOOR_MIN_WORDS)
      blockedBy.push("content-too-few-words");
  }
  return {
    ok: blockedBy.length === 0,
    reason: blockedBy[0] ?? "above-floor",
    blockedBy,
    chars,
    words,
    minChars: TUNABLES3.FLOOR_MIN_CHARS,
    minWords: TUNABLES3.FLOOR_MIN_WORDS
  };
}
// src/core/encode/salience.ts
function computeNovelty(chunkVector, contextVectors) {
  const context = (contextVectors ?? []).filter((v) => v.length > 0);
  if (chunkVector === null || chunkVector === undefined || chunkVector.length === 0) {
    return { novelty: null, reason: "no-chunk-vector", blind: true, contextCount: context.length };
  }
  if (context.length === 0) {
    return { novelty: null, reason: "blind-no-context", blind: true, contextCount: 0 };
  }
  const usable = context.filter((v) => v.length === chunkVector.length);
  if (usable.length === 0) {
    return {
      novelty: null,
      reason: "vector-dimension-mismatch",
      blind: true,
      contextCount: context.length
    };
  }
  const value = novelty(chunkVector, usable);
  return {
    novelty: value,
    reason: value === null ? "blind-no-context" : "computed",
    blind: value === null,
    contextCount: usable.length
  };
}
function tagSalience(dimensions, claimedSalience, noveltyResult) {
  const dims = {
    novelty: noveltyResult.novelty,
    relevance: dimensions?.relevance ?? 0,
    emotional: dimensions?.emotional ?? 0,
    predictive: dimensions?.predictive ?? 0
  };
  const clamped = clampSalienceAtSeam(dims, claimedSalience ?? null);
  return { ...clamped, novelty: noveltyResult };
}
// src/core/encode/preselect.ts
function sliceStatementOf(s) {
  return typeof s === "string" ? s : s.statement;
}
function sliceAddressOf(s) {
  return typeof s === "string" ? null : s.id;
}
function channelRecord(state, reason) {
  return { channel: "semantic-preselection", state, reason };
}
function preselectSchemas(input) {
  const cap = input.semanticCap ?? TUNABLES3.SEMANTIC_CAP;
  const floor = input.semanticFloor ?? TUNABLES3.SEMANTIC_FLOOR;
  const schemas = input.schemas;
  const lexicalIds = [];
  for (const s of schemas) {
    const terms = [s.name, ...s.aliases ?? []];
    if (terms.some((t) => occursAsWholeWord(input.span, t)))
      lexicalIds.push(s.id);
  }
  const scores = new Map;
  const semanticSelected = new Set;
  let semantic;
  if (cap <= 0) {
    semantic = channelRecord("off", "cap-zero-deliberately-off");
  } else if (input.chunkVector === null || input.chunkVector === undefined || input.chunkVector.length === 0) {
    semantic = channelRecord("skipped", "no-chunk-vector");
  } else {
    const v = input.chunkVector;
    const ranked = [];
    let mismatched = 0;
    for (const s of schemas) {
      const sv = s.vector;
      if (sv === null || sv === undefined || sv.length === 0)
        continue;
      if (sv.length !== v.length) {
        mismatched += 1;
        continue;
      }
      ranked.push({ id: s.id, score: cosine(v, sv) });
    }
    if (ranked.length === 0) {
      semantic = channelRecord("skipped", mismatched > 0 ? "vector-dimension-mismatch" : "no-schema-vectors");
    } else {
      ranked.sort((a, b) => b.score - a.score || a.id.localeCompare(b.id));
      for (const r of ranked)
        scores.set(r.id, r.score);
      for (const r of ranked.filter((x) => x.score >= floor).slice(0, cap)) {
        semanticSelected.add(r.id);
      }
      semantic = channelRecord("ran", mismatched > 0 ? "ran-with-dropped-vectors" : "ran");
    }
  }
  const semanticIds = [...semanticSelected];
  const shownIds = [...new Set([...lexicalIds, ...semanticIds])];
  const overlapIds = shownIds.filter((id) => lexicalIds.includes(id) && semanticIds.includes(id));
  const semanticOnlyIds = semanticIds.filter((id) => !lexicalIds.includes(id));
  const shown = shownIds.map((id) => {
    const channels = [];
    if (lexicalIds.includes(id))
      channels.push("lexical");
    if (semanticIds.includes(id))
      channels.push("semantic");
    return { id, channels, score: scores.get(id) ?? null };
  });
  const blind = shown.length === 0;
  const events = [
    {
      event: "preselect.shown",
      ref: input.chunkRef,
      data: {
        lexical: lexicalIds.length,
        semantic: semanticIds.length,
        overlap: overlapIds.length,
        shown: shown.length,
        candidates: schemas.length,
        semanticState: semantic.state,
        semanticReason: semantic.reason
      }
    }
  ];
  if (blind) {
    events.push({
      event: "preselect.blind",
      ref: input.chunkRef,
      data: { candidates: schemas.length, semanticState: semantic.state }
    });
  }
  return {
    chunkRef: input.chunkRef,
    shown,
    lexicalIds,
    semanticIds,
    overlapIds,
    semanticOnlyIds,
    blind,
    semantic,
    candidates: schemas.length,
    floor,
    cap,
    events
  };
}
function renderSchemaContext(pre, schemas, budget = TUNABLES3.IDENTITY_CORE_BUDGET) {
  const byId = new Map(schemas.map((s) => [s.id, s]));
  const lines = [];
  for (const sel of pre.shown) {
    const s = byId.get(sel.id);
    if (s === undefined)
      continue;
    const framing = sel.channels.includes("lexical") ? "named in this span" : "named in \u2014 or closely related to \u2014 this span";
    lines.push(`## ${s.name} (${framing})`);
    for (const b of s.beliefs ?? []) {
      const addr = sliceAddressOf(b);
      lines.push(addr === null ? `- belief: ${sliceStatementOf(b)}` : `- belief [${addr}]: ${sliceStatementOf(b)}`);
    }
    for (const c of s.currentState ?? []) {
      const addr = sliceAddressOf(c);
      lines.push(addr === null ? `- now: ${sliceStatementOf(c)}` : `- now [${addr}]: ${sliceStatementOf(c)}`);
    }
    const core = s.identityCore ?? "";
    if (core.length > 0) {
      if (core.length <= budget)
        lines.push(core);
      else {
        lines.push(core.slice(0, budget));
        lines.push(`[\u2026 ${core.length - budget} further characters elided]`);
      }
    }
  }
  if (lines.length === 0)
    lines.push("(no schemas matched this span)");
  return redactSecrets(lines.join(`
`));
}
// src/core/encode/battery.ts
function assertNoBypassOption(opts) {
  for (const key of Object.keys(opts)) {
    if (/secret|redact|credential/i.test(key)) {
      throw new EncodeError("SECRETS_GATE_NOT_ABLATABLE", { key });
    }
  }
}
function gateProposal(input, opts = {}) {
  assertNoBypassOption(opts);
  const p = input.proposal;
  const blockedBy = [];
  const events = [];
  const secretFindings = [];
  let secretInName = false;
  for (const handle of p.handles ?? []) {
    const scan = scanSecrets(handle, "handle");
    if (scan.fired) {
      if (handle !== p.title || !scan.findings.every((f) => NUMBER_FAMILIES.has(f.family)))
        secretInName = true;
      secretFindings.push(...scan.findings);
    }
  }
  if (secretInName)
    blockedBy.push("secret-in-name");
  const bodyScan = scanSecrets(p.content, "body");
  secretFindings.push(...bodyScan.findings);
  if (bodyScan.emptyAfterRedaction)
    blockedBy.push("empty-after-redaction");
  const hedged = hedgePrecision(bodyScan.redacted, input.span);
  const aliasResult = gateAliases(p.aliases, input.span);
  secretFindings.push(...aliasResult.secretFindings);
  const emotionResult = gateEmotion(p.feeling, input.span, p.selfAuthoredFeeling);
  secretFindings.push(...emotionResult.secretFindings);
  const floor = contentFloor(hedged.text);
  blockedBy.push(...floor.blockedBy);
  const contentHash = hashText(hedged.text);
  const secretsRecord = {
    gate: "secrets",
    ablatable: false,
    findings: secretFindings,
    contentHash,
    status: secretInName ? "rejected" : bodyScan.emptyAfterRedaction ? "rejected" : secretFindings.length > 0 ? "fired" : "clear",
    reason: secretInName ? "secret-in-name" : bodyScan.emptyAfterRedaction ? "empty-after-redaction" : secretFindings.length > 0 ? "redacted" : "no-credential-shapes-found"
  };
  const precisionRecord = {
    gate: "precision",
    ablatable: false,
    hedges: hedged.hedges,
    status: hedged.fired ? "fired" : "clear",
    reason: hedged.fired ? "hedged-unsourced-specifics" : "nothing-unsourced-to-soften"
  };
  const aliasRecord = {
    gate: "aliases",
    ablatable: false,
    declared: aliasResult.declared,
    kept: aliasResult.kept.length,
    dropped: aliasResult.dropped,
    status: aliasResult.declared === 0 ? "not-invoked" : aliasResult.dropped.length > 0 ? "refused-by-design" : "clear",
    reason: aliasResult.declared === 0 ? "no-aliases-declared" : aliasResult.dropped.length > 0 ? aliasResult.dropped[0]?.reason ?? "alias-dropped" : "all-aliases-verbatim-and-clean"
  };
  const emotionRecord = {
    gate: "emotion",
    ablatable: false,
    exemption: emotionResult.exemption,
    type: emotionResult.feeling?.type ?? null,
    quoteStripped: emotionResult.quoteStripped,
    status: emotionResult.verdict === "no-feeling-declared" ? "not-invoked" : emotionResult.feeling === null ? "refused-by-design" : emotionResult.quoteStripped || emotionResult.exemption ? "fired" : "clear",
    reason: emotionResult.verdict
  };
  const floorRecord = {
    gate: "floor",
    ablatable: false,
    chars: floor.chars,
    words: floor.words,
    minChars: floor.minChars,
    minWords: floor.minWords,
    status: floor.ok ? "clear" : "rejected",
    reason: floor.reason
  };
  const records = [
    secretsRecord,
    precisionRecord,
    aliasRecord,
    emotionRecord,
    floorRecord
  ];
  const channels = [emotionClassifierRecord(opts.emotionClassifier)];
  for (const r of records) {
    if (r.status === "clear" || r.status === "not-invoked")
      continue;
    events.push({
      event: `gate.${r.gate}`,
      ref: p.ref,
      data: { status: r.status, reason: r.reason, kind: p.kind, contentHash }
    });
  }
  if (blockedBy.length > 0) {
    const first = blockedBy[0] ?? "content-empty";
    events.push({
      event: "encode.refused",
      ref: p.ref,
      data: { reason: first, blockedBy: blockedBy.join(","), kind: p.kind }
    });
    return {
      gated: {
        ref: p.ref,
        accepted: false,
        kind: p.kind,
        reason: first,
        blockedBy,
        records
      },
      events,
      channels
    };
  }
  const tag = tagSalience(p.dimensions, p.claimedSalience, input.novelty);
  if (tag.event !== null) {
    events.push({
      event: tag.event.event,
      ref: p.ref,
      data: {
        computed: tag.event.computed,
        claimed: tag.event.claimed,
        applied: tag.event.applied
      }
    });
  }
  if (tag.blind) {
    events.push({
      event: "encode.blind",
      ref: p.ref,
      data: { reason: input.novelty.reason, contextCount: input.novelty.contextCount }
    });
  }
  const accepted = {
    ref: p.ref,
    accepted: true,
    kind: p.kind,
    content: hedged.text,
    contentHash,
    aliases: aliasResult.kept,
    feeling: emotionResult.feeling,
    salience: tag.salience,
    updates: p.updates ?? null,
    unresolved: p.unresolved ?? false,
    records
  };
  const title = p.title === undefined ? "" : redactTitle(p.title, p.content);
  if (title !== "")
    accepted.title = title;
  if (p.scope !== undefined)
    accepted.scope = p.scope;
  events.push({
    event: "encode.accepted",
    ref: p.ref,
    data: { kind: p.kind, contentHash, blind: tag.blind, aliases: aliasResult.kept.length }
  });
  return { gated: accepted, events, channels };
}
// src/core/encode/chunk.ts
function encodeChunk(input, opts = {}) {
  const schemas = input.schemas ?? [];
  const events = [];
  const preselectInput = {
    chunkRef: input.chunkRef,
    span: input.span,
    schemas
  };
  if (input.chunkVector !== undefined)
    preselectInput.chunkVector = input.chunkVector;
  if (opts.semanticCap !== undefined)
    preselectInput.semanticCap = opts.semanticCap;
  if (opts.semanticFloor !== undefined)
    preselectInput.semanticFloor = opts.semanticFloor;
  const preselection = preselectSchemas(preselectInput);
  events.push(...preselection.events);
  const shownIds = new Set(preselection.shown.map((s) => s.id));
  const contextVectors = schemas.filter((s) => shownIds.has(s.id)).map((s) => s.vector).filter((v) => v !== null && v !== undefined && v.length > 0);
  const novelty2 = computeNovelty(input.chunkVector, contextVectors);
  const gated = [];
  const channels = [preselection.semantic];
  for (const proposal of input.proposals) {
    const outcome = gateProposal({ proposal, span: input.span, novelty: novelty2 }, opts);
    gated.push(outcome.gated);
    events.push(...outcome.events);
    for (const c of outcome.channels) {
      if (!channels.some((existing) => existing.channel === c.channel))
        channels.push(c);
    }
  }
  const accepted = gated.filter((g) => g.accepted);
  const refused = gated.filter((g) => !g.accepted);
  const fullyGated = input.proposals.length > 0 && accepted.length === 0;
  const observer = input.observer === true;
  let effects = [];
  if (fullyGated) {
    events.push({
      event: "encode.fullyGated",
      ref: input.chunkRef,
      data: {
        proposals: input.proposals.length,
        refused: refused.length
      }
    });
  } else if (observer) {
    events.push({
      event: "encode.observer.standdown",
      ref: input.chunkRef,
      data: { accepted: accepted.length, suppressedEffects: true }
    });
  } else {
    effects = buildEffects(accepted, preselection, schemas);
  }
  events.push({
    event: "encode.chunk",
    ref: input.chunkRef,
    data: {
      day: input.day,
      proposals: input.proposals.length,
      accepted: accepted.length,
      refused: refused.length,
      fullyGated,
      blind: preselection.blind,
      noveltyReason: novelty2.reason,
      effects: effects.length,
      observer
    }
  });
  return {
    chunkRef: input.chunkRef,
    day: input.day,
    accepted,
    refused,
    fullyGated,
    effects,
    preselection,
    novelty: novelty2,
    channels,
    events,
    observer
  };
}
function buildEffects(accepted, preselection, schemas) {
  const effects = [];
  const byId = new Map(schemas.map((s) => [s.id, s]));
  for (const a of accepted) {
    effects.push({
      effect: "memory.create",
      ref: a.ref,
      kind: a.kind,
      contentHash: a.contentHash
    });
    for (const sel of preselection.shown) {
      const s = byId.get(sel.id);
      if (s === undefined)
        continue;
      const terms = [s.name, ...s.aliases ?? []];
      if (terms.some((t) => occursAsWholeWord(a.content, t))) {
        effects.push({ effect: "entity.mention", schemaId: sel.id, ref: a.ref });
      }
    }
    if (a.updates !== null) {
      effects.push({ effect: "revision.challenge", targetId: a.updates, ref: a.ref });
    }
  }
  return effects;
}
// src/core/dream/cards.ts
var CARDS_TUNABLES = {
  PEOPLE: 5,
  FULL_PEOPLE: 3,
  FULL_MIN: 8,
  FULL_OPEN: 40,
  SKIM_CHARS: 150000,
  SKIM_SLICES: 24,
  SKIM_TITLE_CHARS: 80,
  SKIM_LINE_CHARS: 260,
  OPEN_CHARS: 110000,
  REREAD_MIN: 15,
  REREAD_SHARE: 0.25,
  REREAD_REST: 7,
  ASK_BUSY_MS: 20 * 60000,
  FACTS_PER_NIGHT: 12,
  FACTS_EACH: 3,
  FACTS_PER_PERSON: 24,
  FACTS_LISTED: 6,
  FACT_CHARS: 220,
  RELATION_FIRST: 2,
  PAGE_CHARS: 400,
  ROOM_CHARS: 26000,
  WIRE_CHARS: 36000,
  MEMORY_CHARS: 4000,
  AGAIN: 4,
  AGAIN_SHARE: 0.4,
  TELLS: 4,
  TELL_CHARS: 600,
  LOOK: 300,
  MIN_MEMORIES: 2,
  ASK_AGAIN: 20,
  OWNER_REST_MS: 36 * 3600000,
  RECENT_DAYS: 7
};
var CARDS_ASK_KEY = "cards.ask";
var CARDS_NIGHT_PREFIX = "cards.night.";
var OLD_KEYS = ["cards.read", "people.cards.start", "person.asked"];
var OLD_HOLD_PREFIX = "person.hold.";
var CARD_FACT_REASON = "card-fact-replaced";
var CARD_UNDONE_REASON = "cards-night-undone";
var flat = (s) => s.replace(/\s+/gu, " ").trim();
var felt = (r) => typeof r.feeling_peak === "number" ? r.feeling_peak : 0;
var metaOf = (row) => {
  try {
    return JSON.parse(row.meta) ?? {};
  } catch {
    return {};
  }
};

class Night {
  store;
  heard;
  checks;
  mine;
  light = new Map;
  closed;
  constructor(ctx) {
    this.store = ctx.store;
    this.heard = new Heard(ctx.store, { all: true });
    this.checks = this.heard.checks;
    this.closed = ctx.closed?.() ?? new Set;
    const mine = new Set;
    for (const m of ctx.store.memoryTextsForCards()) {
      if (m.archived !== 0)
        continue;
      if (m.about === "owner")
        mine.add(m.id);
      if (confidenceRow(m) && m.source !== "episode")
        this.light.set(m.id, { at: m.created_at ?? 0, day: m.birth_day, chars: m.body.length });
    }
    this.mine = mine;
  }
  original(row) {
    if (row === undefined || row.type !== "memory" || row.archived === 1 || row.body === "")
      return false;
    if (isNightRow(row) || row.source === "episode" || isTold(row) || isReaderHostRow(row) || isCardFact(row))
      return false;
    if (this.closed.has(row.id) || this.checks.gone(row.id) || this.checks.overtaken(row.id))
      return false;
    if (this.store.onCardIds().has(row.id))
      return false;
    return !this.checks.confided(row.id);
  }
  tells(over) {
    if (over === null || over.sure)
      return [];
    return Object.keys(over.at).filter((id) => !this.closed.has(id) && this.checks.sourcesBlocked([id], over.at) === null).map((id) => this.store.row(id)).sort((a, b) => (b.created_at ?? 0) - (a.created_at ?? 0)).slice(0, CARDS_TUNABLES.TELLS);
  }
}
function everyone(ctx, night) {
  const { store } = ctx;
  const owner = new Set(ownerNames(store));
  const core = ownerCoreId(store);
  const mine = night.mine;
  const me = new Set([...(ctx.page() ?? "").matchAll(/\b(?:I'm|I\u2019m|I am|[Mm]y name is|[Cc]alls? me|[Cc]alled me)\s+(\p{Lu}[\p{L}-]+)(?!['\u2019]s)/gu)].map((m) => m[1].toLowerCase()));
  const others = [];
  for (const id of store.list({ type: "schema", archived: false })) {
    const row = store.row(id);
    if (row === undefined || id === core || row.body === "" || row.subject_kind === "self")
      continue;
    if (row.kind !== "person" && row.kind !== "entity" || !maybePerson(row))
      continue;
    const meta = metaOf(row);
    if (meta["role"] !== "entity" || typeof meta["name"] !== "string" || meta["name"].trim().length === 0)
      continue;
    const memories = store.memoriesNaming(id);
    if (owner.has(meta["name"].trim().toLowerCase())) {
      continue;
    }
    if (me.has(meta["name"].trim().toLowerCase()))
      continue;
    const aliases = Array.isArray(meta["aliases"]) ? meta["aliases"].filter((x) => typeof x === "string") : [];
    others.push({ id, name: meta["name"].trim(), aliases, names: nameWords(row), memories });
  }
  const name = ctx.ownerName?.() ?? "the owner";
  return [{ id: OWNER_CARD_ID, name, aliases: [], names: new Set([...owner].flatMap((n) => n.split(/\s+/u))), memories: [...mine] }, ...others];
}
function sweepCards(store) {
  forgetErased(store);
  const at = store.now();
  const heard = new Heard(store, { all: true });
  const { checks } = heard;
  let off = 0;
  for (const person of cardPeople(store)) {
    const r = cardRecord(store, person);
    const { mark, over } = heard.now(person);
    if (mark !== undefined && JSON.stringify(mark) !== JSON.stringify(outOfSight(store)[person]))
      setOut(store, person, mark);
    const again = new Set;
    const heirs = [];
    const swapped = new Map;
    let saidWho = r.saidWho;
    const whose = person === OWNER_CARD_ID ? undefined : store.row(person);
    const shut = person !== OWNER_CARD_ID && (r.who === "no" || whose === undefined || whose.archived === 1 || checks.gone(person));
    const open = !shut && cardClosed(store, checks, person) === null;
    const facts = r.facts.filter((id) => !(shut && (r.said ?? []).includes(id))).flatMap((id) => {
      const why = checks.factBlocked(id);
      if (why === null)
        return [id];
      const row = store.row(id);
      for (const s of cardFactOf(row)?.sources ?? [])
        again.add(s);
      if (row !== undefined && row.archived === 0 && !checks.gone(id) && isCardFact(row))
        store.archive(id, CARD_FACT_REASON);
      const heir = open && (why === "corrected" || why === "archived") ? heirOf(store, checks, person, id, [...r.facts, ...heirs]) : null;
      if (heir !== null && "id" in heir && !heir.there) {
        heirs.push(heir.id);
        swapped.set(id, heir.id);
        if (saysWho(r, row))
          saidWho = heir.id;
        return [heir.id];
      }
      off += 1;
      return [];
    });
    const role = r.role !== null && relationStands(checks, r.role.at) ? r.role : null;
    if (role === null && r.role !== null)
      for (const s of Object.keys(r.role.at))
        again.add(s);
    saveRecord(store, person, { ...r, over, facts, role, best: r.best.filter((b) => checks.bestBlocked(b.id) === null), said: [...r.said ?? [], ...heirs], ...r.ordered === undefined ? {} : { ordered: r.ordered.map((x) => swapped.get(x) ?? x) }, ...saidWho === undefined ? {} : { saidWho }, read: [...new Set([...r.read, ...heirs])].filter((id) => !again.has(id) && store.row(id) !== undefined), checkedAt: at, ...r.askedAt === undefined && r.who !== null && r.checkedAt > 0 ? { askedAt: r.checkedAt } : {} });
  }
  return off;
}
function forgetErased(store) {
  for (const key of [...OLD_KEYS, ...store.metaWithPrefix(OLD_HOLD_PREFIX).keys()])
    if (store.getMeta(key) !== undefined)
      store.updateMeta(key, () => null);
  const known = new Map;
  const erased = (x) => {
    if (typeof x === "object" && x !== null)
      return erased(x.id);
    if (typeof x !== "string")
      return false;
    if (!known.has(x)) {
      const row = store.row(x);
      known.set(x, row !== undefined && row.body === "" && row.content_hash === "");
    }
    return known.get(x) === true;
  };
  const clean = (v) => Array.isArray(v) ? v.filter((x) => !erased(x)).map(clean) : v !== null && typeof v === "object" ? Object.fromEntries(Object.entries(v).filter(([k, x]) => !erased(k) && !(typeof x === "string" && erased(x))).map(([k, x]) => [k, clean(x)])) : v;
  for (const [key, was] of [PERSON_CARD_PREFIX, CARDS_NIGHT_PREFIX, CARDS_ASK_KEY].flatMap((p) => [...store.metaWithPrefix(p)])) {
    const cleaned = (said) => {
      try {
        return JSON.stringify(clean(JSON.parse(said)));
      } catch {
        return null;
      }
    };
    if (cleaned(was) !== was)
      store.updateMeta(key, (said) => said === undefined ? undefined : cleaned(said));
  }
}
function cardsBundle(ctx, night = new Night(ctx)) {
  const T = CARDS_TUNABLES;
  const { store } = ctx;
  if (cardsWriting(store) !== "on")
    return { on: false, people: [] };
  const day = store.livedDay();
  const power = (r) => strengthOf(store, r.id, day);
  const waiting = [];
  const all = everyone(ctx, night);
  const owners = all.find((p) => p.id === OWNER_CARD_ID)?.names ?? new Set;
  for (const who of all) {
    const r = cardRecord(store, who.id);
    const read = new Set(r.read);
    const unread = who.memories.filter((id) => !read.has(id) && (night.light.get(id)?.chars ?? Infinity) <= T.MEMORY_CHARS);
    if (outOfSight(store)[who.id]?.by === "command" && isOut(store, who.id))
      continue;
    const guess = r.who !== "no" && r.over?.sure === false && r.over.asked === undefined && night.tells(r.over).length > 0;
    if (!guess && unread.length === 0)
      continue;
    const asked = r.askedAt ?? 0;
    if (r.who === "no" && r.facts.length + r.best.length === 0 && unread.filter((id) => (night.light.get(id)?.at ?? 0) > asked).length < T.ASK_AGAIN)
      continue;
    if (who.id === OWNER_CARD_ID && store.now() - asked < T.OWNER_REST_MS)
      continue;
    const recent = unread.filter((id) => day - (night.light.get(id)?.day ?? 0) < T.RECENT_DAYS).length;
    waiting.push({ who, unread, guess, first: !guess && who.id !== OWNER_CARD_ID && r.who === null && r.askedAt === undefined, rank: who.id === OWNER_CARD_ID ? Infinity : (guess ? 1000 : 0) + recent * 3 + Math.min(unread.length, 30), asked, thin: r.who !== "no" && r.facts.length < T.FACTS_EACH });
  }
  waiting.sort((a, b) => b.rank - a.rank || (a.who.id < b.who.id ? -1 : 1));
  const turns = waiting.filter((p) => p.guess || p.who.id === OWNER_CARD_ID);
  const first = waiting.filter((p) => p.first);
  const again = waiting.filter((p) => !p.first && !turns.includes(p)).sort((a, b) => a.asked - b.asked || Number(b.thin) - Number(a.thin));
  const newer = (a, b) => (night.light.get(b)?.at ?? 0) - (night.light.get(a)?.at ?? 0) || (a < b ? -1 : 1);
  const tonight = [];
  const full = () => tonight.filter((p) => p.who.id !== OWNER_CARD_ID).length >= T.PEOPLE;
  const take = ({ who, unread, guess }) => {
    if (full())
      return false;
    const usable = (ids) => {
      const out = [];
      for (const id of ids) {
        if (out.length >= T.LOOK)
          break;
        const row = store.row(id);
        if (night.original(row) && (who.id === OWNER_CARD_ID || clearlyAbout(wordsOf(row), who.name, who.aliases)))
          out.push(row);
      }
      return out;
    };
    const fresh = usable([...unread].sort(newer));
    const mine = new Set(who.memories);
    const seen = usable(cardRecord(store, who.id).read.filter((id) => mine.has(id) && night.light.has(id)));
    if (!guess && (fresh.length === 0 || fresh.length + seen.length < T.MIN_MEMORIES))
      return false;
    const r = cardRecord(store, who.id);
    const known = who.id === OWNER_CARD_ID || r.who === "ai" || r.role !== null && r.facts.some((x) => saysWho(r, store.row(x)));
    const is = known ? [] : relationFirst(who.memories.filter((id) => (night.light.get(id)?.chars ?? Infinity) <= T.MEMORY_CHARS).sort(newer).map((id) => store.row(id)).filter((x) => night.original(x) && clearlyAbout(wordsOf(x), who.name, who.aliases)), who.names, owners);
    const there = new Set([...fresh, ...seen].map((x) => x.id));
    seen.push(...is.filter((x) => !there.has(x.id)));
    tonight.push({ who, unread: fresh, seen, is });
    return true;
  };
  for (const p of turns)
    take(p);
  const next = (from, n) => {
    for (let got = 0;got < n && from.length > 0 && !full(); )
      if (take(from.shift()))
        got += 1;
  };
  while (first.length + again.length > 0 && !full()) {
    next(first, 2);
    next(again, 1);
  }
  const size = (rows) => rows.reduce((n, r) => n + wordsOf(r).length + 60, 0);
  const shares = new Map;
  let room = T.ROOM_CHARS;
  for (const [i, p] of [...tonight].sort((a, b) => size(a.unread) + size(a.seen) - size(b.unread) - size(b.seen)).entries()) {
    const share = Math.min(Math.floor(room / (tonight.length - i)), size(p.unread) + size(p.seen));
    shares.set(p.who.id, share);
    room -= share;
  }
  const people = tonight.map((p) => {
    let share = shares.get(p.who.id) ?? 0;
    const powers = new Map([...p.unread, ...p.seen].map((row) => [row.id, power(row)]));
    const by = (a, b) => (powers.get(b.id) ?? 0) - (powers.get(a.id) ?? 0);
    const strong = [...p.unread].sort((a, b) => Number(b.said_by === "owner") - Number(a.said_by === "owner") || by(a, b) || (a.id < b.id ? -1 : 1));
    const shown = new Set;
    const show = (row, least = 0) => {
      const cost = row === undefined ? Infinity : size([row]);
      if (row === undefined || shown.has(row.id) || cost > share - least)
        return false;
      shown.add(row.id);
      share -= cost;
      return true;
    };
    const moment = (r) => r.body.length <= T.MEMORY_CHARS && r.about !== "work" && r.status !== "planned" && r.status !== "proposed" && r.status !== "asked";
    const seen = p.seen.filter(moment);
    const lists = [
      [...seen].sort(by),
      seen.filter((r) => felt(r) > 0).sort((a, b) => felt(b) - felt(a)),
      seen.filter((r) => store.physicsOf(r.id).uses > 0).sort((a, b) => store.physicsOf(b.id).uses - store.physicsOf(a.id).uses),
      seen.filter((r) => day - r.birth_day < T.RECENT_DAYS).sort((a, b) => (b.created_at ?? 0) - (a.created_at ?? 0))
    ];
    const kept = Math.min(share * (1 - T.AGAIN_SHARE), size(p.unread));
    for (const row of p.is)
      show(row);
    for (const b of cardRecord(store, p.who.id).best)
      show(seen.find((r) => r.id === b.id), kept);
    for (let k = 0, n = 0;k < seen.length && n < T.AGAIN; k += 1)
      for (const l of lists)
        if (n < T.AGAIN && show(l[k], kept))
          n += 1;
    for (let k = 0;k < p.unread.length; k += 1)
      for (const row of [p.unread[k], strong[k]])
        show(row);
    const best = [...p.seen, ...p.unread].filter((r) => shown.has(r.id) && moment(r)).map((r) => r.id);
    return { id: p.who.id, name: p.who.name, aliases: p.who.aliases, shown: [...shown], best };
  });
  return { on: true, people };
}
function cardsDue(ctx) {
  if (cardsWriting(ctx.store) !== "on")
    return false;
  sweepCards(ctx.store);
  return cardsBundle(ctx).people.length > 0;
}
function askCards(ctx, run) {
  const { store } = ctx;
  if (cardsWriting(store) !== "on")
    return { on: false, people: 0, read: "Person cards are switched off. Nothing to do." };
  if (answered(nightOf(store, run)))
    return { on: true, people: 0, read: "Tonight's cards are already written." };
  const night = new Night(ctx);
  const at = store.now();
  let bundle = cardsBundle(ctx, night);
  let read = renderCards(ctx, bundle, night);
  let listed = CARDS_TUNABLES.FACTS_PER_PERSON;
  while (wireChars(read) > CARDS_TUNABLES.WIRE_CHARS && listed > CARDS_TUNABLES.FACTS_LISTED) {
    listed = Math.max(CARDS_TUNABLES.FACTS_LISTED, Math.floor(listed / 2));
    read = renderCards(ctx, bundle, night, listed);
  }
  while (wireChars(read) > CARDS_TUNABLES.WIRE_CHARS) {
    const most = bundle.people.reduce((a, b) => b.shown.length > a.shown.length ? b : a);
    if (most.shown.length === 0)
      break;
    bundle = { ...bundle, people: bundle.people.map((p) => p === most ? { ...p, shown: p.shown.slice(0, -1), best: p.best.filter((id) => id !== p.shown.at(-1)) } : p) };
    read = renderCards(ctx, bundle, night, listed);
  }
  store.setMeta(CARDS_ASK_KEY, JSON.stringify({ run, at, ...listed < CARDS_TUNABLES.FACTS_PER_PERSON ? { listed } : {}, people: Object.fromEntries(bundle.people.map((p) => [p.id, { shown: p.shown, best: p.best }])) }));
  return { on: true, people: bundle.people.length, read };
}
function saidWords(v, owner) {
  return v === "owner" ? `${owner} said` : v === "self" ? "I said" : v === "inferred" ? "a guess" : "not marked who said it";
}
function renderCards(ctx, b, night, listed = Infinity) {
  if (b.people.length === 0)
    return "Nobody has anything new to read tonight.";
  const { store } = ctx;
  const owner = ctx.ownerName?.() ?? "the owner";
  const lines = [];
  const me = flat(ctx.page() ?? "").slice(0, CARDS_TUNABLES.PAGE_CHARS).trim();
  if (me.length > 0)
    lines.push(`You, as your own page begins: ${me}`, "");
  for (const p of b.people) {
    const r = cardRecord(store, p.id);
    lines.push(...headLines(night, p, r, owner));
    const on = byWeight(store, night.checks, r.facts.map((id) => store.row(id)).filter((x) => x !== undefined), r);
    if (r.who !== "no" && !on.some((row) => saysWho(r, row)))
      lines.push("No fact on the card says who they are yet.");
    const full = on.filter((row) => row.archived === 0).length >= CARDS_TUNABLES.FACTS_PER_PERSON;
    const more = on.length - listed;
    const says = more > 0 ? ` (and ${String(more)} lighter not listed; name none of these in \`replaces\`: a heavier new fact takes the lightest one's place by itself, and \`noLonger\` takes off one that is out of date)` : full ? " (it is full, and keeps what says most about them: a heavier new fact takes the place of the lightest, the last here, by itself)" : "";
    if (on.length > 0)
      lines.push(`Facts on the card, the weightiest first${says}:`, ...on.slice(0, listed).map((row) => `- ${row.id} | ${row.learned_on ?? "no date"} | ${saidWords(saidByOf(row.said_by), owner)} | ${flat(row.body)}${saysWho(r, row) ? " (who they are)" : ""}`));
    const best = r.best.map((x) => store.row(x.id)).filter((x) => x !== undefined);
    if (best.length > 0)
      lines.push("Best memories on the card:", ...best.map((row) => `- ${row.id} | ${cardTitle(row)}`));
    lines.push("Memories, whole (* may be a best memory):");
    for (const id of p.shown) {
      const row = store.row(id);
      if (row !== undefined)
        lines.push(`${p.best.includes(id) ? "*" : "-"} ${id} | ${row.learned_on ?? "no date"} | ${saidWords(saidByOf(row.said_by), owner)}${row.title === null ? "" : ` | ${flat(row.title)}`} | ${flat(row.body)}`);
    }
    lines.push("");
  }
  return lines.join(`
`).trimEnd();
}
function headLines(night, p, r, owner) {
  const lines = [`## ${flat(p.name)} (id: ${p.id})${p.id === OWNER_CARD_ID ? ", the owner" : p.aliases.length > 0 ? `, also ${p.aliases.map(flat).join(", ")}` : ""}`];
  if (p.id !== OWNER_CARD_ID)
    lines.push(`So far: ${r.who === null ? "not judged yet" : r.who === "no" ? "judged to need no card" : `${r.who}${r.role === null ? "" : `, ${owner}'s ${r.role.is}`}`}.`);
  const { over } = night.heard.now(p.id);
  if (over?.sure === true && over.how !== "no")
    lines.push(over.how === "died" ? "They have died." : `It has ended between them and ${owner}.`);
  const tells = night.tells(over);
  if (tells.length > 0) {
    lines.push(`MAY HAVE ${over?.how === "died" ? "DIED" : "ENDED"}: is it so? Answer in \`ended\`. It was told in:`);
    for (const row of tells)
      lines.push(`- ${row.id} | ${row.learned_on ?? "no date"} | ${flat(wordsOf(row)).slice(0, CARDS_TUNABLES.TELL_CHARS)}`);
  }
  return lines;
}
var CARDS_TRIED_KEY = "cards.full.tried";
function triedAt(store) {
  try {
    const v = JSON.parse(store.getMeta(CARDS_TRIED_KEY) ?? "{}");
    return v !== null && typeof v === "object" && !Array.isArray(v) ? v : {};
  } catch {
    return {};
  }
}
function setTried(store, person, at) {
  store.updateMeta(CARDS_TRIED_KEY, (now) => {
    const { [person]: _was, ...rest } = triedAt({ getMeta: () => now });
    return JSON.stringify(at === null ? rest : { ...rest, [person]: at });
  });
}
var CLOSEST = [["partner"], ["child"], ["parent"], ["sibling"], ["grandparent", "grandchild", "relative"], ["friend"]];
var closeness = (is) => {
  const at = is === undefined ? -1 : CLOSEST.findIndex((g) => g.includes(is));
  return at < 0 ? CLOSEST.length : at;
};
function linkedRows(night, who) {
  return who.memories.filter((id) => night.light.has(id)).map((id) => night.store.row(id)).filter((row) => night.original(row) && (who.id === OWNER_CARD_ID || clearlyAbout(wordsOf(row), who.name, who.aliases))).sort((a, b) => (a.created_at ?? 0) - (b.created_at ?? 0) || (a.id < b.id ? -1 : 1));
}
function cardsFullDue(ctx, night = new Night(ctx)) {
  const T = CARDS_TUNABLES;
  const { store } = ctx;
  if (cardsWriting(store) !== "on")
    return [];
  const failed = triedAt(store);
  const owners = new Set(ownerNames(store).flatMap((n) => n.split(/\s+/u)));
  const waiting = [];
  for (const who of everyone(ctx, night)) {
    const r = cardRecord(store, who.id);
    if (r.who === "no" || who.id !== OWNER_CARD_ID && night.checks.gone(who.id) || outOfSight(store)[who.id]?.by === "command" && isOut(store, who.id))
      continue;
    const linked = who.memories.filter((id) => night.light.has(id));
    if (linked.length < T.FULL_MIN)
      continue;
    const since = r.readAt;
    if (since !== undefined) {
      const fresh = linked.filter((id) => (night.light.get(id)?.at ?? 0) > since).length;
      if (fresh < T.REREAD_MIN || fresh < Math.ceil(T.REREAD_SHARE * (r.readOf ?? linked.length)) || store.now() - since < (T.REREAD_REST - 0.5) * 86400000)
        continue;
    }
    const close = who.id === OWNER_CARD_ID ? -1 : r.role !== null || since !== undefined ? closeness(r.role?.is) : closeness(relationSaid(linked.map((id) => store.row(id)).filter((x) => x !== undefined && x.body !== "" && night.original(x)), who.names, owners));
    waiting.push({ who, n: linked.length, readAt: since ?? null, close, failed: failed[who.id] ?? 0 });
  }
  waiting.sort((a, b) => a.failed - b.failed || Number(a.readAt !== null) - Number(b.readAt !== null) || (a.readAt !== null && b.readAt !== null ? a.readAt - b.readAt : a.close - b.close || b.n - a.n) || (a.who.id < b.who.id ? -1 : 1));
  const out = [];
  for (const p of waiting) {
    if (out.length >= T.FULL_PEOPLE)
      break;
    if (linkedRows(night, p.who).length >= T.FULL_MIN)
      out.push({ id: p.who.id, name: p.who.name });
  }
  return out;
}
var cut = (text, chars) => text.length > chars ? `${text.slice(0, chars - 1).trimEnd()}\u2026` : text;
function cardsAskBusy(store) {
  const ask = askOf(store);
  if (ask === null || store.now() - ask.at >= CARDS_TUNABLES.ASK_BUSY_MS)
    return false;
  const night = nightOf(store, ask.run);
  return ask.full === undefined ? !answered(night) : night?.full?.includes(ask.full.person) !== true;
}
function cardsAskDrop(store, run) {
  store.updateMeta(CARDS_ASK_KEY, (now) => {
    try {
      return now !== undefined && JSON.parse(now).run === run ? null : now;
    } catch {
      return now;
    }
  });
}
function cardHidden(store, person) {
  return outOfSight(store)[person]?.by === "command" && isOut(store, person);
}
function cardPersonNamed(ctx, name) {
  const want = flat(name).toLowerCase();
  const mine = new Set(["owner", "me", ...ownerNames(ctx.store).map((n) => n.toLowerCase())]);
  return everyone(ctx, new Night(ctx)).filter((k) => k.id === name.trim() || (k.id === OWNER_CARD_ID ? mine.has(want) : k.name.toLowerCase() === want || k.aliases.some((x) => flat(x).toLowerCase() === want))).map((k) => ({ id: k.id, name: k.name }));
}
function cardsNightOf(store, run, person) {
  const night = nightOf(store, run);
  const [b, a] = [night?.before[person], night?.after[person]];
  if (night === null || b === undefined || a === undefined)
    return null;
  return { on: a.facts.filter((x) => !b.facts.includes(x)), off: b.facts.filter((x) => !a.facts.includes(x)), kept: a.facts.filter((x) => b.facts.includes(x)).length, stayed: (night.stayed ?? []).filter((x) => a.facts.includes(x)).length, crowded: (night.crowded ?? []).filter((x) => b.facts.includes(x)).length, full: (night.full ?? []).includes(person), refused: night.refused, why: night.why ?? "" };
}
function namedBy(who) {
  const forms = who.id === OWNER_CARD_ID ? [...who.names] : [who.name, ...who.aliases].map((n) => n.trim()).filter((n) => n.length > 0).flatMap((n) => [n, n.split(/\s+/u)[0]]);
  return [...new Set(forms)].map((n) => new RegExp(`(?<![\\p{L}\\p{N}])${n.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&").replace(/\s+/gu, "\\s+")}(?![\\p{L}\\p{N}])`, /^\p{Lu}/u.test(n) ? "u" : "iu"));
}
var ABBREVIATED = /(?:(?<![\p{L}])(?:Dr|Mr|Mrs|Ms|e\.g|i\.e)|[ap]\.m)\.$/u;
function sentences(body) {
  const out = [];
  for (const para of body.split(/\n+/u)) {
    let held = "";
    for (const piece of para.split(/(?<=[.!?])\s+|(?<=[\u3002\uFF01\uFF1F])/u)) {
      held = held.length === 0 ? piece : `${held} ${piece}`;
      if (ABBREVIATED.test(held))
        continue;
      out.push(held);
      held = "";
    }
    if (held.length > 0)
      out.push(held);
  }
  return out.map(flat).filter((x) => x.length > 0);
}
function skimLine(row, who, owner) {
  const T = CARDS_TUNABLES;
  const named = namedBy(who);
  const said = sentences(row.body);
  const at = Math.max(0, said.findIndex((x) => named.some((n) => n.test(x))));
  const first = said[at] ?? "";
  const next = said[at + 1];
  const sentence = next !== undefined && first.length + 1 + next.length <= T.SKIM_LINE_CHARS ? `${first} ${next}` : first;
  return `${row.learned_on ?? "no date"} | ${saidWords(saidByOf(row.said_by), owner)} | ${cut(flat(row.title ?? ""), T.SKIM_TITLE_CHARS)} | ${cut(sentence, T.SKIM_LINE_CHARS)}`;
}
function skimOf(ctx, night, who, seen = null) {
  const { store } = ctx;
  const T = CARDS_TUNABLES;
  const owner = ctx.ownerName?.() ?? "the owner";
  const all = linkedRows(night, who);
  const cost = new Map(all.map((row) => [row.id, wireChars(skimLine(row, who, owner)) + 8]));
  if ([...cost.values()].reduce((a, b) => a + b, 0) <= T.SKIM_CHARS)
    return { rows: all, left: 0 };
  const day = store.livedDay();
  const power = new Map(all.map((row) => [row.id, strengthOf(store, row.id, day)]));
  const [from, to] = [all[0]?.created_at ?? 0, all.at(-1)?.created_at ?? 0];
  const slices = Array.from({ length: T.SKIM_SLICES }, () => []);
  all.forEach((row, i) => slices[Math.min(T.SKIM_SLICES - 1, Math.floor((to > from ? ((row.created_at ?? from) - from) / (to - from) : i / all.length) * T.SKIM_SLICES))].push(row));
  const lists = slices.map((rows) => rows.sort((a, b) => Number(seen?.has(a.id) ?? false) - Number(seen?.has(b.id) ?? false) || Number(b.said_by === "owner") - Number(a.said_by === "owner") || (power.get(b.id) ?? 0) - (power.get(a.id) ?? 0)));
  const taken = new Set;
  let room = T.SKIM_CHARS;
  const gcd = (a, b) => b === 0 ? a : gcd(b, a % b);
  let step = Math.max(1, Math.round(lists.length * 0.618));
  while (gcd(step, lists.length) !== 1)
    step -= 1;
  const turns = lists.map((_, i) => lists[i * step % lists.length]);
  for (let k = 0;k < all.length; k += 1) {
    for (const list of turns) {
      const row = list[k];
      const c = row === undefined ? Infinity : cost.get(row.id) ?? Infinity;
      if (row === undefined || taken.has(row.id) || c > room)
        continue;
      taken.add(row.id);
      room -= c;
    }
  }
  return { rows: all.filter((row) => taken.has(row.id)), left: all.length - taken.size };
}
function inParts(head, lines, foot) {
  const room = CARDS_TUNABLES.WIRE_CHARS - 1000;
  const size = (l) => wireChars(l) + 1;
  const pages = [[...head]];
  let used = head.reduce((n, l) => n + size(l), 0);
  let filled = 0;
  for (const line of lines) {
    if (used + size(line) > room && filled > 0) {
      pages.push([]);
      used = 0;
      filled = 0;
    }
    pages.at(-1).push(line);
    used += size(line);
    filled += 1;
  }
  return pages.map((p, i) => [...p, "", foot(i + 1, pages.length)].join(`
`));
}
function askCardFull(ctx, run, person, opts = {}) {
  const T = CARDS_TUNABLES;
  const { store } = ctx;
  const none = (read, on2 = true) => ({ on: on2, stage: "none", read, part: 1, parts: 1, memories: 0, left: 0 });
  if (cardsWriting(store) !== "on")
    return none("Person cards are switched off. Nothing to do.", false);
  if (nightOf(store, run)?.full?.includes(person) === true)
    return none("This card is already written in this run.");
  const night = new Night(ctx);
  const who = everyone(ctx, night).find((k) => k.id === person);
  if (who === undefined || person !== OWNER_CARD_ID && night.checks.gone(person))
    return none("Nobody a card could be for has that id here.");
  if (outOfSight(store)[person]?.by === "command" && isOut(store, person))
    return none("Their card is hidden: nothing is read for it.");
  const owner = ctx.ownerName?.() ?? "the owner";
  const r = cardRecord(store, person);
  const was = askOf(store);
  const mine = was !== null && was.run === run && was.full?.person === person ? was : null;
  const want = typeof opts.part === "number" && Number.isInteger(opts.part) && opts.part >= 1 ? opts.part : 1;
  const served = (stage, pages2, memories, left) => {
    const part = Math.min(want, pages2.length);
    return { on: true, stage, read: pages2[part - 1], part, parts: pages2.length, memories, left };
  };
  const me = flat(ctx.page() ?? "").slice(0, T.PAGE_CHARS).trim();
  const head = [...me.length > 0 ? [`You, as your own page begins: ${me}`, ""] : [], ...headLines(night, who, r, owner)];
  const more = (part, parts) => `Part ${String(part)} of ${String(parts)}. Call again with \`card\` and \`part\`: ${String(part + 1)} for the next, and read every part before you answer.`;
  const skimPages = (ids, left) => {
    const lines = ids.map((id, i) => {
      const row = store.row(id);
      return row === undefined ? `${String(i + 1)} | gone` : `${String(i + 1)} | ${skimLine(row, who, owner)}`;
    });
    const says = `${left === 0 ? "Every memory" : "Memories"} that may tell of them, oldest first: ${String(ids.length)}${left === 0 ? "" : ` (${String(left)} more were left out for room; what is shown is spread evenly over the whole time)`}. Each line: its number | the date | who said it | its title | a sentence from it: the one that names them, when one does, and the next where it fits.`;
    return inParts([...head, says], lines, (part, parts) => part < parts ? more(part, parts) : `${parts === 1 ? "" : `Part ${String(part)} of ${String(parts)}, the last. `}Now choose which to read whole, at most ${String(T.FULL_OPEN)}: answer with \`card\` and \`open\`, their numbers.`);
  };
  if (opts.open === undefined && (mine === null || opts.part === undefined)) {
    const skim = skimOf(ctx, night, who, r.readAt === undefined ? null : new Set(r.read));
    if (skim.rows.length === 0)
      return none("Nothing of theirs to read.");
    const ids = skim.rows.map((x) => x.id);
    const at = store.now();
    store.setMeta(CARDS_ASK_KEY, JSON.stringify({ run, at, people: { [person]: { shown: [], best: [] } }, full: { person, skim: ids, left: skim.left } }));
    setTried(store, person, at);
    return served("skim", skimPages(ids, skim.left), ids.length, skim.left);
  }
  if (mine === null || mine.full === undefined)
    return none("Skim first: call with `card` alone.");
  if (opts.open === undefined && mine.full.open !== true)
    return served("skim", skimPages(mine.full.skim, mine.full.left), mine.full.skim.length, mine.full.left);
  const skimmed = mine.full.skim;
  const chosen = opts.open === undefined ? mine.people[person]?.shown ?? [] : [...new Set((Array.isArray(opts.open) ? opts.open : [opts.open]).map((x) => typeof x === "number" || typeof x === "string" && /^\d+$/u.test(x.trim()) ? skimmed[Number(x) - 1] : typeof x === "string" && skimmed.includes(x.trim()) ? x.trim() : undefined).filter((x) => x !== undefined))];
  const line = (row, star) => `${star ? "*" : "-"} ${row.id} | ${row.learned_on ?? "no date"} | ${saidWords(saidByOf(row.said_by), owner)}${row.title === null ? "" : ` | ${flat(row.title)}`} | ${flat(row.body)}`;
  const moment = (x) => x.about !== "work" && x.status !== "planned" && x.status !== "proposed" && x.status !== "asked";
  const shown = [];
  let room = T.OPEN_CHARS;
  let over = 0;
  for (const id of chosen) {
    const row = store.row(id);
    if (!night.original(row))
      continue;
    const cost = wireChars(line(row, true)) + 1;
    if (shown.length >= T.FULL_OPEN || cost > room || cost > T.WIRE_CHARS - 6000) {
      over += 1;
      continue;
    }
    shown.push(row);
    room -= cost;
  }
  if (opts.open !== undefined) {
    if (shown.length === 0)
      return none(`None of those is a memory the skim listed: answer with \`open\`, the numbers at the start of its lines (1 to ${String(skimmed.length)}).`);
    store.setMeta(CARDS_ASK_KEY, JSON.stringify({ ...mine, people: { [person]: { shown: shown.map((x) => x.id), best: shown.filter(moment).map((x) => x.id) } }, full: { ...mine.full, open: true } }));
  }
  const on = r.facts.map((id) => store.row(id)).filter((x) => x !== undefined && night.checks.factBlocked(x.id) === null);
  const written = writtenOrder(r);
  const facts = written === null ? byWeight(store, night.checks, on, r) : [...on].sort((a, b) => written(a.id, b.id, saysWho(r, a), saysWho(r, b)));
  const best = r.best.map((x) => store.row(x.id)).filter((x) => x !== undefined);
  const card = [
    ...facts.length === 0 ? ["The card has no facts yet."] : [`The card as it stands, in the order it is shown (to keep a fact, name its id in \`keep\`; one you neither keep nor replace comes off. One ${owner} said stays after yours while there is room, heaviest first: to be sure it stays, keep it):`, ...facts.map((row) => `fact ${row.id} | ${row.learned_on ?? "no date"} | ${saidWords(saidByOf(row.said_by), owner)} | ${flat(row.body)}${saysWho(r, row) ? " (who they are)" : ""}`)],
    ...best.length === 0 ? [] : ["Best memories on the card:", ...best.map((row) => `- ${row.id} | ${cardTitle(row)}`)],
    `The memories you chose, whole (* may be a best memory): ${String(shown.length)}${over === 0 ? "" : ` (${String(over)} more did not fit, or were too long to show whole)`}.`
  ];
  const pages = inParts([...head, ...card], shown.map((row) => line(row, moment(row))), (part, parts) => part < parts ? more(part, parts) : `${parts === 1 ? "" : `Part ${String(part)} of ${String(parts)}, the last. `}Now write the whole card: answer with \`card\`, \`people\` (one entry, for ${person}) and \`confided\`.`);
  return served("write", pages, shown.length, 0);
}
var RELATION_WORDS = {
  partner: /\b(?:wife|husband|partner|spouse|girlfriend|boyfriend|fianc[e\u00E9]e?|married to|marry)\b/iu,
  "former-partner": /\b(?:ex|ex-?(?:wife|husband|partner|girlfriend|boyfriend)|former (?:wife|husband|partner)|divorced)\b/iu,
  child: /\b(?:(?:step)?(?:son|daughter)s?|kids?|child(?:ren)?|(?:my|his|her|our|their) (?:boys?|girls?|youngest|oldest|eldest|baby))\b/iu,
  parent: /\b(?:(?:step)?(?:mother|father)|mom|mum|dad|mama|papa|parents?|mommy|mummy|daddy)\b/iu,
  sibling: /\b(?:(?:step|half-?)?(?:brother|sister)s?|siblings?|twin)\b/iu,
  grandparent: /\bgrand(?:mother|father|ma|pa|parents?)\b|\b(?:granny|gran|nana)\b/iu,
  grandchild: /\bgrand(?:son|daughter|child|children|kids?)\b/iu,
  relative: /\b(?:aunt|uncle|auntie|cousins?|niece|nephew|[a-z]+-in-law|relatives?|godmother|godfather|goddaughter|godson)\b/iu,
  friend: /\b(?:friends?|buddy|pal|mates?)\b/iu,
  colleague: /\b(?:colleagues?|co-?workers?|boss|manager|teammates?|works? (?:with|for)|co-?founder|business partner|employees?)\b/iu,
  neighbour: /\b(?:neighbou?rs?|next door|across the (?:street|road|hall))\b/iu,
  client: /\b(?:clients?|customers?|tenants?|guests?)\b/iu,
  professional: /\b(?:doctor|dentist|lawyer|attorney|therapist|accountant|bookkeeper|nurse|vet|teacher|coach|tutor|plumber|electrician|contractor|mechanic|landlord|agent|surgeon|physio(?:therapist)?|barber|hairdresser|babysitter|nanny)\b/iu
};
var SAYS_RELATION = new RegExp(Object.values(RELATION_WORDS).map((w) => w.source).join("|"), "iu");
function relationSaid(rows, names, owners) {
  let best;
  for (const row of rows) {
    const text = wordsOf(row);
    if (row.said_by === "inferred" || !SAYS_RELATION.test(text))
      continue;
    const is = RELATIONS.find((x) => RELATION_WORDS[x].test(text) && statesRelation(text, x, names, owners, row.said_by === "owner"));
    if (is !== undefined && (best === undefined || closeness(is) < closeness(best)))
      best = is;
  }
  return best;
}
function relationFirst(rows, names, owners) {
  const said = rows.flatMap((row) => {
    const text = wordsOf(row);
    if (row.said_by === "inferred" || !SAYS_RELATION.test(text))
      return [];
    const at = RELATIONS.findIndex((is) => RELATION_WORDS[is].test(text) && statesRelation(text, is, names, owners, row.said_by === "owner"));
    return at < 0 ? [] : [{ row, at: at * 2 + (row.said_by === "owner" ? 0 : 1) }];
  });
  return said.sort((a, b) => a.at - b.at).slice(0, CARDS_TUNABLES.RELATION_FIRST).map((x) => x.row);
}
var wordSource = (names) => [...names].map((n) => n.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&")).join("|");
function statesRelation(text, is, names, owners, theirs = true) {
  if (!Object.hasOwn(RELATION_WORDS, is) || names.size === 0)
    return false;
  const said = RELATION_WORDS[is];
  const whole = (words) => `(?<![\\p{L}\\p{N}])(?:${words})(?![\\p{L}\\p{N}])`;
  const owner = owners.size === 0 ? "(?!)" : whole(wordSource(owners));
  const me = theirs ? `(?:${owner}|\\b(?:me|us)\\b)` : owner;
  const i = theirs ? `(?:${owner}|\\b(?:I|we)\\b)` : owner;
  const claims = [
    `(?:${theirs ? "\\b(?:my|our)|" : ""}${owner}['\u2019]s)\\s+(?:[\\p{L}'\u2019-]+\\s+){0,2}?(?:${said.source})`,
    ...theirs ? [`(?:\\b(?:is|was|became|as)|,)\\s+(?:an?|the)\\s+(?:[\\p{L}'\u2019-]+\\s+){0,2}?(?:${said.source})(?!['\u2019]s| (?:of|to) (?!(?:me|us|mine|ours)\\b))`] : [],
    `${i}(?:['\u2019](?:m|re|s|ve)| am| are| is| was| were| have| has)?(?: \\p{L}+)? (?:married to|divorced from|friends with|work(?:s|ed|ing)? with)\\b`,
    `\\b(?:married to|divorced from|friends with|work(?:s|ed|ing)? with) ${me}`,
    ...theirs ? ["\\bnext door\\b(?! to (?!me\\b|us\\b))", "\\bacross the (?:street|road|hall)\\b(?! from (?!me\\b|us\\b))"] : []
  ].map((c) => new RegExp(c, "giu"));
  const named = new RegExp(whole(wordSource(names)), "iu");
  const theirOwn = (s, m) => {
    const rest = s.slice((m.index ?? 0) + m[0].length);
    if (/^['\u2019]|^[- ]in[- ]law\b/iu.test(rest))
      return false;
    const next = /^,? (\p{Lu}[\p{L}-]*)/u.exec(rest)?.[1];
    if (next !== undefined && !names.has(next.toLowerCase()) && !NOT_SURNAMES.has(next))
      return false;
    const between = m[0].split(/\s+/u).slice(1, -1).join(" ");
    if (/['\u2019]s\b/u.test(between))
      return false;
    return !(is === "partner" && /\b(?:business|dance|dancing|tennis|squash|chess|sparring|training|gym|running|climbing|writing|research|lab|law|study|crime|bridge|golf|ex|former|work|project|senior|managing|sales)[- ]?/iu.test(m[0]));
  };
  if (is === "former-partner" && theirs && saysEnded(text, names))
    return true;
  if (is === "partner" && theirs && saysTogetherAgain(text, names))
    return true;
  return text.split(/(?<=[.!?])\s+|\n+/u).some((s) => named.test(s) && said.test(s) && claims.some((c) => [...s.matchAll(c)].some((m) => theirOwn(s, m))));
}
function whyRefused(refused) {
  const n = new Map;
  for (const r of refused) {
    const why = r.replace(/ \([^)]*\)/gu, "").replace(/^[^:]*: /u, "").replace(/^(?:a fact from|best|noLonger)[^:]*: /u, "");
    n.set(why, (n.get(why) ?? 0) + 1);
  }
  return [...n].sort((a, b) => b[1] - a[1]).map(([why, k]) => `${String(k)} \xD7 ${why}`).join("; ");
}
var objects = (v) => Array.isArray(v) ? v.filter((x) => x !== null && typeof x === "object" && !Array.isArray(x)) : [];
var strings = (v) => Array.isArray(v) ? [...new Set(v.filter((x) => typeof x === "string").map((x) => x.trim()))] : typeof v === "string" && v.trim().length > 0 ? [v.trim()] : [];
var FIRST_PERSON = /\b(?:my|myself|me|our|ours|ourselves|we|us)\b|(?:^|[.!?]\s+)(?:My|Mine|Our|Ours|We)\b|\b(?:of|is|was|are|were|than|like|to|with) mine\b|\bI['\u2019](?:m|ve|d|ll)\b|(?:^|[.!?,;:]\s+|\b(?:and|but|or|that|when|if|because|where|what|who|as|than|since|while)\s+)I\s+\p{Ll}/u;
var QUOTED = /"[^"]*"|\u201C[^\u201D]*\u201D|(?<!\p{L})['\u2018].*?['\u2019](?!\p{L})/gu;
var SURE = ["inferred", null, "self", "owner"];
var sureness = (v) => SURE.indexOf(v);
var weakest = (rows) => rows.map((r) => saidByOf(r.said_by)).reduce((a, b) => sureness(b) < sureness(a) ? b : a, "owner");
function factWordsRefused(raw, saidBy) {
  if (raw.length === 0 || raw.length > CARDS_TUNABLES.FACT_CHARS)
    return `a card fact is one line of at most ${String(CARDS_TUNABLES.FACT_CHARS)} characters`;
  if (FIRST_PERSON.test(raw.replace(QUOTED, " ")))
    return 'say whose: third person, with a name or "her", never "my" or "I"';
  if (soundsConfided(raw))
    return "told in confidence";
  return unfair(raw, saidBy);
}
function ownFactRefused(store, checks, row, person) {
  if (row === undefined || row.archived === 1 || !ownFact(row) || checks.gone(row.id) || checks.overtaken(row.id))
    return "not a memory that stands";
  if (isReaderHostRow(row))
    return "written from a host that only reads: a card is not written from there";
  if (row.status === "planned" || row.status === "proposed" || row.status === "asked")
    return "a plan or a question is not a standing fact";
  const raw = flat(row.body);
  const why = factWordsRefused(raw, saidByOf(row.said_by));
  if (why !== null)
    return why;
  if (checks.confided(row.id))
    return "told in confidence";
  if (person !== OWNER_CARD_ID && sensitive(raw) && heardFrom(wordsOf(row), nameWords(store.row(person)), new Set(ownerNames(store).flatMap((n) => n.split(/\s+/u)))) !== null)
    return "something this private, told by someone else, has no place on their card";
  return null;
}
function cardClosed(store, checks, person) {
  if (cardsWriting(store) !== "on")
    return "person cards are switched off";
  if (person === OWNER_CARD_ID)
    return null;
  const whose = store.row(person);
  if (whose === undefined || whose.type !== "schema" || whose.archived === 1 || checks.gone(person))
    return "their record was removed";
  const r = cardRecord(store, person);
  if (r.who === "no")
    return "a night judged that they have no card";
  const out = outOfSight(store)[person];
  if (out?.by === "command" && isOut(store, person, out))
    return "their card is hidden";
  if (r.who === null && whose.subject_kind !== "person")
    return whose.subject_kind === "project" || whose.subject_kind === "place" ? `that name is a ${whose.subject_kind} here, not a person` : "that name is not known as a person's here";
  return null;
}
function cardName(store, person) {
  if (person === OWNER_CARD_ID)
    return "the owner";
  const row = store.row(person);
  const name = row === undefined ? undefined : metaOf(row)["name"];
  return typeof name === "string" && name.trim().length > 0 ? name.trim() : row?.title ?? null;
}
function heirOf(store, checks, person, id, on) {
  const head = headOf(store, id);
  if (head === null)
    return null;
  if (on.includes(head))
    return { id: head, there: true };
  const why = ownFactRefused(store, checks, store.row(head), person);
  if (why !== null)
    return { why };
  const was = saidByOf(store.row(id)?.said_by ?? null);
  if (saidByOf(store.row(head)?.said_by ?? null) === "inferred" && (was === "owner" || was === "self"))
    return { why: "a guess doesn't take the place of what was said" };
  return { id: head, there: false };
}
function placeTaken(store, old, retold = false) {
  for (const [key, raw] of store.metaWithPrefix(PERSON_CARD_PREFIX)) {
    if (!raw.includes(`"${old}"`))
      continue;
    const person = key.slice(PERSON_CARD_PREFIX.length);
    const r = cardRecord(store, person);
    const checks = new CardChecks(store);
    const why = r.facts.includes(old) ? checks.factBlocked(old) : null;
    if (!r.facts.includes(old) || why !== "corrected" && why !== "archived" && !(retold && why === null))
      continue;
    const name = cardName(store, person);
    const closed = cardClosed(store, checks, person);
    if (closed !== null)
      return why === null ? null : { on: false, person, name, why: closed, off: old };
    const heir = heirOf(store, checks, person, old, r.facts);
    if (heir === null || "why" in heir)
      return why === null || heir === null ? null : { on: false, person, name, why: heir.why, off: old };
    const row = store.row(old);
    if (row !== undefined && row.archived === 0 && isCardFact(row))
      store.archive(old, CARD_FACT_REASON);
    const who = saysWho(r, row) && !r.facts.some((x) => x !== old && saysWho(r, store.row(x)));
    if (heir.there)
      saveRecord(store, person, { ...r, facts: r.facts.filter((x) => x !== old) });
    else
      saveRecord(store, person, { ...r, facts: r.facts.map((x) => x === old ? heir.id : x), ...r.ordered === undefined ? {} : { ordered: r.ordered.map((x) => x === old ? heir.id : x) }, said: [...r.said ?? [], heir.id], ...who ? { saidWho: heir.id } : {}, read: [...new Set([...r.read, heir.id])] });
    return { on: true, person, name, replaced: old, heir: heir.id };
  }
  return null;
}
function sayOnCard(store, memoryId, person) {
  const T = CARDS_TUNABLES;
  const checks = new CardChecks(store);
  const name = cardName(store, person);
  const off = (why2) => ({ on: false, person, name, why: why2 });
  const closed = cardClosed(store, checks, person);
  if (closed !== null)
    return off(closed);
  const r = cardRecord(store, person);
  if (r.facts.includes(memoryId))
    return { on: true, person, name };
  const row = store.row(memoryId);
  const why = ownFactRefused(store, checks, row, person);
  if (row === undefined || why !== null)
    return off(why ?? "not a memory that stands");
  const day = store.livedDay();
  const raw = flat(row.body).toLowerCase();
  const live = r.facts.map((x) => store.row(x)).filter((x) => x !== undefined && x.archived === 0 && checks.factBlocked(x.id) === null);
  if (live.some((x) => flat(x.body).toLowerCase() === raw))
    return off("already on the card");
  let facts = r.facts;
  let displaced;
  if (live.length >= T.FACTS_PER_PERSON) {
    const light = byWeight(store, checks, live.filter((x) => !saysWho(r, x)), r).at(-1);
    if (light === undefined || !(strengthOf(store, memoryId, day) > weightOf(store, checks, light.id, day)))
      return off(`the card is full (${String(T.FACTS_PER_PERSON)}), and this weighs no more than its lightest fact`);
    if (sureness(saidByOf(row.said_by)) < sureness(saidByOf(light.said_by)))
      return off(`the card is full (${String(T.FACTS_PER_PERSON)}), and its lightest fact is surer than this`);
    if (isCardFact(light))
      store.archive(light.id, CARD_FACT_REASON);
    facts = facts.filter((x) => x !== light.id);
    displaced = light.id;
  }
  saveRecord(store, person, { ...r, who: r.who ?? "person", facts: [...facts, memoryId], said: [...r.said ?? [], memoryId], read: [...new Set([...r.read, memoryId])] });
  return { on: true, person, name, ...r.who === null ? { started: true } : {}, ...displaced === undefined ? {} : { displaced } };
}
function applyCards(ctx, answer, opts) {
  const T = CARDS_TUNABLES;
  const { store } = ctx;
  const nothing = (why, on = true) => ({ on, people: 0, facts: 0, best: 0, refused: [why], wrote: [], off: [], stayed: [], crowded: [] });
  if (cardsWriting(store) !== "on")
    return nothing("person cards are switched off", false);
  const full = opts.card;
  const had = nightOf(store, opts.run);
  if (full === undefined && answered(had))
    return nothing("tonight's cards are already written: one answer a night");
  if (full !== undefined && had?.full?.includes(full) === true)
    return nothing("this card is already written in this run: one answer a read");
  const ask = askOf(store);
  if (full === undefined && (ask === null || ask.run !== opts.run || ask.full !== undefined))
    return nothing('nothing was asked in this run: read the ask first (phase "cards" with no answer)');
  if (full !== undefined && (ask === null || ask.run !== opts.run || ask.full?.person !== full || ask.full.open !== true))
    return nothing("nothing was opened for this person in this run: skim first (`card` alone), then say which memories to open (`open`)");
  if (ask === null)
    return nothing("nothing was asked");
  if (full !== undefined && !objects(answer.people).some((x) => typeof x["id"] === "string" && x["id"].trim() === full))
    return nothing("answer with one entry in `people`, for this person. Nothing was written yet.");
  const skim = ask.full?.skim ?? [];
  const refused = [];
  const off = [];
  const stayed = [];
  const crowded = [];
  let wholeRead = false;
  const showable = new Set(Object.values(ask.people).flatMap((p) => p.shown));
  const told = strings(answer.confided).filter((id) => showable.has(id));
  if (told.length > 0)
    store.setMeta(HELD_KEY, JSON.stringify([...new Set([...heldIds(store), ...told])]));
  const night = new Night(ctx);
  const day = store.livedDay();
  const known = new Map(everyone(ctx, night).map((k) => [k.id, k]));
  const before = new Map(Object.keys(ask.people).map((id) => [id, cardRecord(store, id)]));
  const owners = known.get(OWNER_CARD_ID)?.names ?? new Set;
  const links = [];
  let facts = 0;
  let bestSet = 0;
  let people = 0;
  const added = [];
  const replaced = {};
  const done = new Set;
  const out = [];
  const atOf = (rows) => Object.fromEntries(rows.map((x) => [x.id, x.content_hash]));
  for (const item of objects(answer.people)) {
    const id = typeof item["id"] === "string" ? item["id"].trim() : "";
    const shown = Object.hasOwn(ask.people, id) ? ask.people[id] : undefined;
    const who = known.get(id);
    if (shown === undefined || who === undefined || done.has(id)) {
      refused.push(`${id.length === 0 ? "(no id)" : id}: not a person this ask showed`);
      continue;
    }
    done.add(id);
    people += 1;
    const isOwner = id === OWNER_CARD_ID;
    const again = new Set;
    let r = cardRecord(store, id);
    const { mark, over: heard } = night.heard.now(id);
    if (mark !== undefined && mark.by !== "command")
      setOut(store, id, mark);
    r = { ...r, over: heard, read: [...new Set([...r.read, ...full === undefined ? shown.shown : []])], checkedAt: ask.at, askedAt: ask.at, who: isOwner ? "person" : item["kind"] === "person" || item["kind"] === "ai" ? item["kind"] : full !== undefined && (item["kind"] === undefined || item["kind"] === null || item["kind"] === "") ? r.who ?? "person" : "no" };
    if (r.who === "no" && (r.said ?? []).length > 0)
      r = { ...r, facts: r.facts.filter((x) => !(r.said ?? []).includes(x)), said: [] };
    const usable = (mid) => {
      const row = store.row(mid);
      return shown.shown.includes(mid) && night.original(row) ? row : null;
    };
    const offered = (x) => shown.shown.includes(x) || showable.has(x) && (who.memories.includes(x) || namesPerson(wordsOf(store.row(x) ?? { title: null, body: "" }), who.names));
    if (r.who !== "no") {
      const says = { died: "died", over: "ended", no: "no" };
      const how = typeof item["ended"] === "string" && Object.hasOwn(says, item["ended"]) ? says[item["ended"]] : null;
      if (isOwner) {} else if (how === null) {
        if (item["ended"] !== undefined && item["ended"] !== "")
          refused.push(`${id}: ended is died, over or no`);
        if (r.over?.sure === false && night.tells(r.over).length > 0)
          r = { ...r, over: { ...r.over, asked: ask.at } };
      } else {
        const from = strings(item["endedFrom"]).map((x) => shown.shown.includes(x) ? store.row(x) : undefined).filter((x) => x !== undefined && x.body !== "");
        const at = { ...how !== "no" && r.over?.how === "no" ? {} : r.over?.at, ...atOf(from) };
        if (how !== "no" && Object.keys(at).length === 0)
          refused.push(`${id}: ended: name the memory that tells it, in endedFrom`);
        else
          r = { ...r, over: { how, sure: true, at } };
      }
      if (r.over?.sure === true && r.over.how === "ended" && r.role?.is === "partner")
        r = { ...r, role: { is: "former-partner", at: r.over.at } };
      const stale = new Set;
      const untrue = new Set;
      for (const x of strings(item["noLonger"])) {
        if (full !== undefined && x !== "relation") {
          untrue.add(x);
          continue;
        }
        const on = [...r.facts.filter((f) => f === x || cardFactOf(store.row(f))?.sources.includes(x) === true), ...r.best.map((b) => b.id).filter((b) => b === x)];
        if (x === "relation")
          r = { ...r, role: null };
        else if (on.length === 0)
          refused.push(`${id}: noLonger ${x}: nothing on this card is that, or comes from it`);
        for (const f of on)
          stale.add(f);
      }
      for (const x of r.facts)
        if (stale.has(x) && store.row(x)?.archived === 0 && isCardFact(store.row(x)))
          store.archive(x, CARD_FACT_REASON);
      r = { ...r, facts: r.facts.filter((x) => !stale.has(x)), best: r.best.filter((b) => !stale.has(b.id)) };
      const asks = strings(item["leaveOut"]).filter((x) => showable.has(x)).map((x) => store.row(x)).find((x) => x !== undefined && x.body !== "");
      const now2 = outOfSight(store)[id];
      if (!isOwner && asks !== undefined && !isOut(store, id, now2) && !(now2?.by === "shown" && (asks.created_at ?? 0) <= now2.at)) {
        const at = asks.created_at ?? store.now();
        const lasts = leaveLasts(wordsOf(asks), { names: who.names, role: r.role?.is ?? null, owners });
        setOut(store, id, { by: "night", at, from: asks.id, run: opts.run, ...now2 === undefined ? {} : { was: { ...now2, was: undefined } }, ...lasts === null ? {} : { until: at + lasts } });
        out.push(id);
      }
      if (!isOwner && item["relation"] === "none")
        r = { ...r, role: null };
      else if (!isOwner && typeof item["relation"] === "string" && item["relation"].length > 0) {
        const is = item["relation"];
        const from = strings(item["relationFrom"]).map(usable);
        const rows = from.filter((x) => x !== null);
        const says2 = rows.filter((x) => x.said_by !== "inferred" && statesRelation(wordsOf(x), is, who.names, owners, x.said_by === "owner"));
        const before2 = r.role === null ? null : weakest(Object.keys(r.role.at).map((x) => store.row(x)).filter((x) => x !== undefined));
        if (!RELATIONS.includes(is))
          refused.push(`${id}: relation is one of ${RELATIONS.join(", ")}`);
        else if (r.role?.is === is && says2.length === 0)
          r = { ...r };
        else if (rows.length !== from.length || says2.length === 0)
          refused.push(`${id}: relation left empty, no memory shown says it`);
        else if (r.role !== null && r.role.is !== is && sureness(weakest(says2)) < sureness(before2))
          refused.push(`${id}: relation kept, the one on the card is better founded`);
        else {
          const before_ = r.role?.is === is ? Object.entries(r.role.at).filter(([x]) => relationStands(night.checks, { [x]: r.role?.at[x] })) : [];
          r = { ...r, role: { is, at: Object.fromEntries([...before_, ...says2.map((x) => [x.id, x.content_hash])]) } };
        }
      }
      let mine = 0;
      const wasFacts = r.facts;
      let sequence = [];
      let pending = [];
      if (full !== undefined) {
        pending = r.facts.filter((x) => night.checks.factBlocked(x) === null);
        r = { ...r, facts: [] };
      }
      const keep = (x) => {
        pending = pending.filter((p) => p !== x);
        if (!r.facts.includes(x))
          r = { ...r, facts: [...r.facts, x] };
        if (!sequence.includes(x))
          sequence.push(x);
      };
      for (const f of objects(item["facts"])) {
        let aim = typeof f["replaces"] === "string" ? f["replaces"] : undefined;
        const no = (why) => {
          refused.push(`${id}: a fact from ${strings(f["from"]).join(", ") || "nothing"}: ${why}`);
          if (full !== undefined && aim !== undefined && pending.includes(aim))
            keep(aim);
        };
        if (full !== undefined && sequence.length >= T.FACTS_PER_PERSON) {
          refused.push(`${id}: ${String(T.FACTS_PER_PERSON)} facts is the most on a card`);
          if (typeof f["keep"] !== "string" && aim !== undefined && pending.includes(aim))
            keep(aim);
          continue;
        }
        if (full !== undefined && typeof f["keep"] === "string") {
          const k = f["keep"].trim();
          if (pending.includes(k))
            keep(k);
          else if (!sequence.includes(k))
            refused.push(`${id}: keep ${k}: not a fact on this card`);
          continue;
        }
        if (full === undefined && (facts >= T.FACTS_PER_NIGHT || mine >= T.FACTS_EACH)) {
          for (const x of strings(f["from"]))
            again.add(x);
          no(facts >= T.FACTS_PER_NIGHT ? `${String(T.FACTS_PER_NIGHT)} facts a night is the most` : `${String(T.FACTS_EACH)} facts a night is the most for one person`);
          continue;
        }
        const raw = typeof f["text"] === "string" ? flat(f["text"]) : "";
        if (raw.length === 0 || raw.length > T.FACT_CHARS) {
          no(`text is one line of at most ${String(T.FACT_CHARS)} characters`);
          continue;
        }
        const same = pending.find((x) => flat(store.row(x)?.body ?? "").toLowerCase() === raw.toLowerCase());
        if (same !== undefined) {
          keep(same);
          continue;
        }
        const from = strings(f["from"]);
        const rows = from.map((x) => offered(x) ? store.row(x) : undefined).filter((x) => night.original(x));
        if (rows.length === 0 || from.some((x) => night.checks.confided(x))) {
          no("cite only memories shown whole tonight, still standing and not told in confidence");
          continue;
        }
        const sources = rows.map((x) => x.id);
        if (FIRST_PERSON.test(raw.replace(QUOTED, " "))) {
          for (const x of from)
            again.add(x);
          no('say whose: third person, with a name or "her", never "my" or "I"');
          continue;
        }
        if (soundsConfided(raw)) {
          no("told in confidence");
          continue;
        }
        const wrong = unfair(raw, weakest(rows));
        if (wrong !== null) {
          no(wrong);
          continue;
        }
        const by = rows.map((x) => heardFrom(wordsOf(x), who.names, owners));
        if (by.every((x) => x !== null) && !isOwner) {
          if (sensitive(raw)) {
            no("something this private, told by someone else, has no place on their card");
            continue;
          }
          if (!saysWhose(raw)) {
            no(`say whose claim it is (${by[0]})`);
            for (const x of from)
              again.add(x);
            continue;
          }
        }
        const saidBy = weakest(rows);
        const date = rows.map((x) => x.learned_on ?? "").reduce((a, b) => b > a ? b : a, "");
        const live = r.facts.map((x) => store.row(x)).filter((x) => x !== undefined && x.archived === 0);
        const waiting = pending.map((x) => store.row(x)).filter((x) => x !== undefined && x.archived === 0);
        let over = typeof f["replaces"] === "string" && f["replaces"].length > 0 ? [...live, ...waiting].find((x) => x.id === f["replaces"]) : undefined;
        if (typeof f["replaces"] === "string" && f["replaces"].length > 0 && over === undefined && !stale.has(f["replaces"])) {
          no("replaces is not a fact on this card");
          continue;
        }
        const lightOf = () => byWeight(store, night.checks, live.filter((x) => !saysWho(r, x)), r).at(-1);
        if (over !== undefined && ask.listed !== undefined && live.length >= T.FACTS_PER_PERSON && live.length > ask.listed && !saysWho(r, over) && weightOf(store, night.checks, over.id, day) > weightOf(store, night.checks, lightOf()?.id ?? over.id, day)) {
          for (const x of from)
            again.add(x);
          no("this card's lighter facts were not listed: name none in replaces and the lightest gives way; to update a fact, name the old one in noLonger");
          continue;
        }
        if (over !== undefined && sureness(saidBy) < sureness(saidByOf(over.said_by))) {
          no("a less sure memory doesn't replace what they said");
          if (full !== undefined)
            keep(over.id);
          continue;
        }
        if (over !== undefined && date < (over.learned_on ?? "")) {
          no("the fact on the card is newer");
          if (full !== undefined)
            keep(over.id);
          continue;
        }
        if (live.some((x) => x !== over && flat(x.body).toLowerCase() === raw.toLowerCase())) {
          no("already on the card");
          continue;
        }
        if (over === undefined && f["who"] === true) {
          const was2 = [...live, ...waiting].find((x) => saysWho(r, x));
          if (was2 !== undefined && sureness(saidBy) < sureness(saidByOf(was2.said_by))) {
            no("the card already says who they are, and more surely");
            if (full !== undefined)
              keep(was2.id);
            continue;
          }
          over = was2;
        }
        aim = over?.id ?? aim;
        if (over === undefined && live.length >= T.FACTS_PER_PERSON) {
          const light = lightOf();
          const mine2 = factWeight(0, rows.map((x) => strengthOf(store, x.id, day)));
          if (light === undefined || !(mine2 > weightOf(store, night.checks, light.id, day)) || sureness(saidBy) < sureness(saidByOf(light.said_by))) {
            no(`the card is full (${String(T.FACTS_PER_PERSON)}): say which fact it replaces`);
            continue;
          }
          over = light;
          aim = light.id;
        }
        const gated = ctx.gate(raw, opts.session);
        if (!gated.ok) {
          no(gated.reason);
          continue;
        }
        const cap = TUNABLES.DREAMED_CLAIM_CEILING;
        const scopes = new Set(rows.map((x) => x.origin_scope ?? ""));
        const scope = scopes.size === 1 ? [...scopes][0] : "";
        const fid = store.put({
          type: "memory",
          kind: "person",
          body: gated.text,
          salience: { novelty: null, relevance: cap, emotional: 0, predictive: cap, claimed: cap },
          physics: { birthDay: day, lastUsedDay: day },
          source: "dreamed",
          meta: { dreamed: true, sources, card: { person: id, run: opts.run, ...f["who"] === true ? { who: true } : {}, at: Object.fromEntries(rows.map((x) => [x.id, x.content_hash])) } },
          origin: { session: opts.session, ref: `dream:cards:${opts.run}`, ...scope.length > 0 ? { scope } : {} },
          ...date.length > 0 ? { learnedOn: date } : {},
          ...saidBy === null ? {} : { saidBy },
          ...isOwner ? { about: "owner" } : {}
        });
        if (!isOwner)
          store.linkSubjects([{ memoryId: fid, subjectId: id }], "write");
        for (const s of sources)
          links.push({ a: fid, b: s });
        if (over !== undefined && isCardFact(over))
          store.archive(over.id, CARD_FACT_REASON);
        if (over !== undefined)
          replaced[fid] = over.id;
        pending = pending.filter((x) => x !== over?.id);
        r = { ...r, facts: [...r.facts.filter((x) => x !== over?.id), fid], ...r.ordered === undefined || over === undefined ? {} : { ordered: r.ordered.map((x) => x === over?.id ? fid : x) } };
        if (full !== undefined)
          sequence = over !== undefined && sequence.includes(over.id) ? sequence.map((x) => x === over?.id ? fid : x) : [...sequence, fid];
        added.push(fid);
        facts += 1;
        mine += 1;
      }
      if (full !== undefined && sequence.length === 0) {
        r = { ...r, facts: wasFacts };
        refused.push(`${id}: no fact taken or kept: the card's facts stay as they were, and it is read again another night`);
      } else if (full !== undefined) {
        const theirs = pending.filter((x) => {
          const row = store.row(x);
          return row !== undefined && row.archived === 0 && row.said_by === "owner" && !untrue.has(x) && !(cardFactOf(row)?.sources ?? []).some((s) => untrue.has(s));
        });
        const room = Math.max(0, T.FACTS_PER_PERSON - sequence.length);
        const staying = new Set(byWeight(store, night.checks, theirs.map((x) => store.row(x))).slice(0, room).map((x) => x.id));
        for (const x of pending) {
          const row = store.row(x);
          if (staying.has(x)) {
            stayed.push(x);
            sequence.push(x);
            continue;
          }
          if (theirs.includes(x))
            crowded.push(x);
          if (row !== undefined && row.archived === 0 && isCardFact(row))
            store.archive(x, CARD_FACT_REASON);
          off.push(x);
        }
        r = { ...r, facts: sequence, ordered: sequence, readAt: ask.at, readOf: skim.length, read: [...new Set([...r.read, ...skim])] };
        wholeRead = true;
      }
      const wanted = strings(item["best"]).filter((b) => {
        const why = !offered(b) && !r.best.some((x) => x.id === b) ? "not a memory offered for this person" : night.checks.confided(b) || night.checks.bestBlocked(b) !== null ? "corrected, gone or told in confidence" : null;
        if (why !== null)
          refused.push(`${id}: best ${b}: ${why}`);
        return why === null;
      });
      const best = full === undefined ? [...r.best] : wanted.length === 0 ? [...r.best] : [];
      let swapped = false;
      if (full !== undefined) {
        for (const b of wanted.slice(0, BEST_PER_PERSON)) {
          const there = r.best.find((x) => x.id === b);
          if (there === undefined)
            bestSet += 1;
          best.push(there ?? { id: b, since: store.now() });
        }
      }
      for (const b of full === undefined ? wanted : []) {
        if (best.some((x) => x.id === b))
          continue;
        if (best.length >= BEST_PER_PERSON) {
          const out2 = best.map((x) => x.id).filter((x) => !wanted.includes(x)).pop();
          if (swapped || out2 === undefined) {
            refused.push(`${id}: best ${b}: ${out2 === undefined ? `${String(BEST_PER_PERSON)} is the most` : "one change a night"}`);
            continue;
          }
          best.splice(best.findIndex((x) => x.id === out2), 1);
          swapped = true;
        }
        best.push({ id: b, since: store.now() });
        bestSet += 1;
      }
      r = { ...r, best: best.sort((a, b) => order(wanted, a.id) - order(wanted, b.id)) };
    }
    saveRecord(store, id, { ...r, read: r.read.filter((x) => !again.has(x)) });
  }
  for (const [id, p] of Object.entries(ask.people)) {
    if (done.has(id) || full !== undefined)
      continue;
    const r = cardRecord(store, id);
    const { over } = r;
    saveRecord(store, id, { ...r, over: over?.sure === false && night.tells(over).length > 0 ? { ...over, asked: ask.at } : over, askedAt: ask.at, read: [...new Set([...r.read, ...p.shown])] });
  }
  if (links.length > 0) {
    try {
      new Associate({ store }).propose(links, undefined, day);
    } catch {}
  }
  const was = {};
  const now = {};
  for (const [id, b] of before) {
    const r = cardRecord(store, id);
    const read = r.read.filter((x) => !b.read.includes(x));
    if (read.length === 0 && JSON.stringify(cardThen(b)) === JSON.stringify(cardThen(r)))
      continue;
    was[id] = cardThen(b);
    now[id] = { ...cardThen(r), read };
  }
  const since = nightStarted(store, opts.run);
  const dream = since === null ? null : store.dreams({ sinceAt: since, limit: 5 }).find((d) => d.session === opts.session && d.state !== "undone")?.id ?? null;
  if (wholeRead)
    setTried(store, full, null);
  store.setMeta(`${CARDS_NIGHT_PREFIX}${opts.run}`, JSON.stringify({
    before: { ...was, ...had?.before },
    after: Object.fromEntries(Object.entries({ ...had?.after, ...now }).map(([k, v]) => [k, { ...v, read: [...new Set([...had?.after[k]?.read ?? [], ...now[k]?.read ?? []])] }])),
    replaced: { ...had?.replaced, ...replaced },
    dream: had?.dream ?? dream,
    at: store.now(),
    date: store.today(),
    people: (had?.people ?? 0) + people,
    facts: [...had?.facts ?? [], ...added],
    best: (had?.best ?? 0) + bestSet,
    out: [...had?.out ?? [], ...out],
    confided: [...new Set([...had?.confided ?? [], ...told])],
    refused: (had?.refused ?? 0) + refused.length,
    why: [had?.why ?? "", whyRefused(refused)].filter((x) => x.length > 0).join("; "),
    kept: {},
    dropped: {},
    ...stayed.length + (had?.stayed ?? []).length === 0 ? {} : { stayed: [...new Set([...had?.stayed ?? [], ...stayed])] },
    ...crowded.length + (had?.crowded ?? []).length === 0 ? {} : { crowded: [...new Set([...had?.crowded ?? [], ...crowded])] },
    ...had?.full === undefined && full === undefined ? {} : { full: [...had?.full ?? [], ...wholeRead ? [full] : []], asked: had?.asked === true || full === undefined }
  }));
  return { on: true, people, facts, best: bestSet, refused, wrote: added, off, stayed, crowded };
}
function nightStarted(store, run) {
  try {
    const v = JSON.parse(store.getMeta("dream.night") ?? "null");
    return v !== null && v.run === run && typeof v.startedAt === "number" ? v.startedAt : null;
  } catch {
    return null;
  }
}
function nightOf(store, run) {
  try {
    const v = JSON.parse(store.getMeta(`${CARDS_NIGHT_PREFIX}${run}`) ?? "null");
    return v !== null && typeof v === "object" && typeof v.after === "object" ? v : null;
  } catch {
    return null;
  }
}
var answered = (n) => n !== null && (n.full === undefined || n.asked === true);
function askOf(store) {
  try {
    return JSON.parse(store.getMeta(CARDS_ASK_KEY) ?? "null");
  } catch {
    return null;
  }
}
var cardThen = (r) => ({ who: r.who, role: r.role, over: r.over, facts: r.facts, best: r.best, doubt: [], why: {}, checkedAt: r.checkedAt, ...r.askedAt === undefined ? {} : { askedAt: r.askedAt }, ...r.saidWho === undefined ? {} : { saidWho: r.saidWho }, ...r.readAt === undefined ? {} : { readAt: r.readAt, ordered: r.ordered ?? [], ...r.readOf === undefined ? {} : { readOf: r.readOf } } });
function cardsNightLines(store, dream) {
  const found = cardNights(store).filter((n2) => dream === undefined || n2.night.dream === dream).at(-1);
  if (found === undefined)
    return [];
  const { run, night } = found;
  const n = (k, one, many = `${one}s`) => `${String(k)} ${k === 1 ? one : many}`;
  return [
    `Person cards, ${night.date}: ${n(night.people, "person", "people")} answered about, ${n(night.facts.length, "fact")} written, ${n(night.best, "best memory", "best memories")} chosen, ${String(night.refused)} refused${(night.full ?? []).length === 0 ? "" : `, ${n((night.full ?? []).length, "card")} read in full`}${night.undone === undefined ? "" : `; taken back ${night.undone}`}`,
    ...night.why === undefined || night.why === "" ? [] : [`  Refused: ${night.why}`],
    ...(night.confided ?? []).length === 0 ? [] : [`  Read as told in confidence: ${(night.confided ?? []).join(", ")}`],
    ...(night.out ?? []).length === 0 ? [] : [`  Not to be brought up, as asked: ${(night.out ?? []).join(", ")} (counterparts person-cards-show unhide <id> takes that back)`],
    ...night.undone === undefined ? [`  Take it back: counterparts dream --undo-cards ${run}`] : []
  ];
}
function forgetCards(store) {
  forgetErased(store);
  for (const key of [...[PERSON_CARD_PREFIX, CARDS_NIGHT_PREFIX].flatMap((p) => [...store.metaWithPrefix(p).keys()]), CARDS_ASK_KEY, CARDS_TRIED_KEY])
    store.updateMeta(key, () => null);
}
function cardsUndoneLine(u) {
  const n = (k, one) => `${String(k)} ${one}${k === 1 ? "" : "s"}`;
  return `The person cards of ${u.date} went back to what they were: ${n(u.people, "card")}, ${n(u.off, "fact")} taken off and ${n(u.back, "fact")} back on.${u.left === 0 ? "" : ` ${u.left === 1 ? "1 fact or best memory was left as it is" : `${String(u.left)} facts or best memories were left as they are`}: changed or deleted since.`}`;
}
function cardNights(store) {
  return [...store.metaWithPrefix(CARDS_NIGHT_PREFIX)].flatMap(([key, value]) => {
    try {
      const night = JSON.parse(value);
      return typeof night.after === "object" ? [{ run: key.slice(CARDS_NIGHT_PREFIX.length), night }] : [];
    } catch {
      return [];
    }
  }).sort((a, b) => a.night.at - b.night.at);
}
function undoCardsNight(store, which = {}) {
  let out = null;
  const nights = cardNights(store);
  const found = nights.filter((n) => n.night.undone === undefined && (which.run === undefined || n.run === which.run) && (which.dream === undefined || n.night.dream === which.dream)).at(-1);
  if (found === undefined)
    return null;
  store.updateMeta(`${CARDS_NIGHT_PREFIX}${found.run}`, () => {
    out = putBack(store, found, new Set([found.run, ...nights.filter((n) => n.night.undone !== undefined).map((n) => n.run)]));
    return JSON.stringify({ ...found.night, undone: store.today() });
  });
  return out;
}
function putBack(store, { run, night }, undone) {
  const checks = new CardChecks(store);
  const same = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
  let off = 0;
  let back = 0;
  let left = 0;
  for (const [person, b] of Object.entries(night.before)) {
    const a = night.after[person];
    if (a === undefined)
      continue;
    const r = cardRecord(store, person);
    const bestOf = (t) => t.best.map((x) => x.id);
    const wrote = a.facts.filter((id) => !b.facts.includes(id) && night.facts.includes(id));
    const moved = new Set(wrote.filter((id) => !r.facts.includes(id)));
    left += moved.size;
    const facts = r.facts.filter((id) => !wrote.includes(id));
    for (const id of wrote) {
      if (moved.has(id))
        continue;
      if (checks.gone(id)) {
        left += 1;
        continue;
      }
      const row = store.row(id);
      if (row !== undefined && row.archived === 0 && isCardFact(row))
        store.archive(id, CARD_UNDONE_REASON);
      for (const s of cardFactOf(row)?.sources ?? []) {
        store.restoreEdge(id, s, null);
        store.restoreEdge(s, id, null);
      }
      off += 1;
    }
    const taken = new Set([...moved].map((id) => night.replaced[id]));
    const again = [];
    const mine = [];
    for (const id of b.facts.filter((x) => !a.facts.includes(x) && !facts.includes(x))) {
      const card = cardFactOf(store.row(id));
      const stands = card !== null && !undone.has(card.run) && !taken.has(id) && !checks.gone(id) && checks.sourcesBlocked(card.sources, card.at) === null;
      if (card === null && !taken.has(id) && checks.factBlocked(id) === null) {
        again.push(id);
        mine.push(id);
      } else if (stands && store.restoreSuperseded(id, CARD_FACT_REASON))
        again.push(id);
      else
        left += 1;
    }
    back += again.length;
    const added = bestOf(a).filter((id) => !bestOf(b).includes(id));
    const gone = b.best.filter((x) => !bestOf(a).includes(x.id) && !r.best.some((y) => y.id === x.id));
    const had = gone.filter((x) => checks.bestBlocked(x.id) === null);
    left += gone.length - had.length;
    const best = [...r.best.filter((x) => !added.includes(x.id)), ...had].sort((x, y) => order(bestOf(b), x.id) - order(bestOf(b), y.id)).slice(0, BEST_PER_PERSON);
    const read = new Set(a.read ?? []);
    const { askedAt: _asked, readAt: _at, readOf: _of, ordered: _order, ...rest } = r;
    const whole = r.readAt === a.readAt ? b : r;
    const put = {
      ...rest,
      ...whole.readAt === undefined ? {} : { readAt: whole.readAt, ordered: whole.ordered ?? [], ...whole.readOf === undefined ? {} : { readOf: whole.readOf } },
      who: r.who === a.who ? b.who : r.who,
      role: same(r.role, a.role) ? b.role : r.role,
      over: same(r.over, a.over) ? b.over ?? null : r.over,
      facts: [...facts, ...again].sort((x, y) => order(b.facts, x) - order(b.facts, y)),
      said: [...r.said ?? [], ...mine].sort((x, y) => order(b.facts, x) - order(b.facts, y)),
      ...b.saidWho !== undefined && mine.includes(b.saidWho) ? { saidWho: b.saidWho } : {},
      best,
      read: r.read.filter((id) => !read.has(id)),
      checkedAt: Math.min(r.checkedAt, b.checkedAt),
      ...b.askedAt === undefined ? {} : { askedAt: b.askedAt }
    };
    if (put.who === null && put.over === null && put.facts.length + put.best.length + put.read.length === 0)
      store.updateMeta(`${PERSON_CARD_PREFIX}${person}`, () => null);
    else
      saveRecord(store, person, put);
  }
  for (const [id, m] of Object.entries(outOfSight(store)))
    if (m.by === "night" && m.run === run)
      setOut(store, id, m.was ?? null);
  for (const person of night.full ?? [])
    setTried(store, person, null);
  return { run, date: night.date, people: Object.keys(night.before).length, off, back, left };
}
function byWeight(store, checks, rows, r = {}) {
  const day = store.livedDay();
  const w = new Map(rows.map((x) => [x.id, weightOf(store, checks, x.id, day)]));
  return [...rows].sort((a, b) => Number(saysWho(r, b)) - Number(saysWho(r, a)) || (w.get(b.id) ?? 0) - (w.get(a.id) ?? 0) || (a.learned_on === b.learned_on ? 0 : (a.learned_on ?? "") < (b.learned_on ?? "") ? 1 : -1));
}
var order = (list, id) => list.includes(id) ? list.indexOf(id) : list.length;
function rules(who) {
  return {
    kind: `     - \`kind\`: "person" or "ai" for a real person or AI that ${who} or you actually know or deal with. An AI that someone really talks or writes with counts as much as a person does: "ai", never "no". "no" for anyone else: a character made up for a test or a story, an author, a historical or famous person, yourself. If you aren't sure, "no". For a "no", leave the rest out.`,
    kind2: `       Your own life counts as much as ${who}'s: if your memories treat someone as family, a friend or anyone else in your life, they are real to this card. Judge "invented" by how the memories themselves speak of someone: as part of a life being lived, or as part of a story, a game or a test that is being talked about.`,
    relation: `     - \`relation\` (not for ${who}): who they are to ${who}, only if a memory says so, with that memory's id in \`relationFrom\`. One of: ${RELATIONS.join(", ")}. Never guess it: leave it out if nobody said it. Someone else's son is not ${who}'s child, nor is "my daughter's teacher". "none" takes a relation off that isn't so any more.`,
    ended: `     - \`ended\`: "died" if they have died, "over" if it has ended between them and ${who} (a break-up, a divorce, no contact any more), with the memories that tell it in \`endedFrom\`: said of this person themself, not only in a memory that names them too. Under MAY HAVE it is asked: "no" if what is quoted there plainly tells of no such thing, or is about somebody else (someone else's loss, a stranger in a letter or a diary, a question of what would happen if); and "no" too where the card already says so and it has turned out not to be so, or they are together again. If you aren't sure, leave it out. A row, or something said in anger, is not an ending. After a break-up or a divorce give \`relation\` "former-partner" too.`,
    ended2: "       After a death write only what someone who misses them would be glad to read, in the past tense, and nothing of how they died.",
    leaveOut: `     - \`leaveOut\`: the id of the memory in which ${who} asks not to be reminded of this person or not to talk about them, if there is one.`,
    first: `       THE FIRST FACT SAYS WHO THEY ARE to ${who} or to you, and is marked "who": true: "Tamsin's daughter, nine", "A friend from the choir, who lends you novels". Of an AI the card says that already: say whose friend, and how you know each other. If they're family or a partner, say that first. Say what sets them apart from others in the same group. Where the card has none, write it before any other.`,
    then: "       Then what you would want to know before talking with them: what they love, what they are good at, who matters to them, what they care about, what is happening in their life now, and what would do harm not to know, such as an allergy. Ask of each: does it tell me who this person is? If not, leave it out.",
    notEvent: `       Not a single event that is over; not a pending arrangement ("switched off until May", "hasn't been asked yet"), which is soon out of date; not work trivia (a task done, a tool, a version, who fixed what); nor something said in anger.`,
    own: `       ${who}'s own card is the same: who they are, not how they like your work done. Leave out one-off requests, and preferences about tools, formats or answers.`,
    fair: "       FAIR TO THEM, as if they might read it: no judgement of their character, " + (HEALTH_SAID_BY_OWNER ? `an illness only if ${who} said it, ` : "no illness, diagnosis or addiction, ") + "no former name, and nothing private that somebody else told. A claim that isn't their own or " + `${who}'s says whose it is ("Tamsin says ..."). Leave out what you wouldn't say with them in the room.`,
    text: `       \`text\`: one short sentence, up to ${String(CARDS_TUNABLES.FACT_CHARS)} characters, in the third person ("Her sister lives in Bergen", never "my sister"), keeping their own words where you can. Speaking of yourself, use your own name, or "you" if you have none, never "the assistant". If they do it often: "usually".`,
    outranks: "       What someone said outranks what you worked out, and their newest word wins. Leave out a guess that disagrees with them.",
    confided: "   - `confided`: the ids of any memory here that was told in confidence, or with a condition on who may hear it, however it was put. Nothing on a card comes from one of those.",
    names: "   People can share a first name. Use a memory only if it is clearly about this person; if you can't tell, leave it out."
  };
}
function cardsPrompt(input) {
  const who = input.ownerName ?? "the owner";
  const R = rules(who);
  return [
    `You are the counterpart of ${who}, at night, keeping a small card on each person you both know: what someone close would just know about them.`,
    "",
    `1. Call the dream tool with phase "cards" and session: ${input.session}. It shows a few people, with memories of them you may not have read before.`,
    `2. Call the dream tool once more with phase "cards", session: ${input.session}, and your answer:`,
    '   - `people`: one entry for each person: {"id", "kind", "relation", "relationFrom", "facts", "best", "noLonger", "ended", "endedFrom", "leaveOut"}.',
    R.kind,
    R.kind2,
    R.relation,
    R.ended,
    R.ended2,
    "     - `noLonger`: the ids of facts or best memories that were wrong, aren't so any more, or are nothing you'd want to know before talking with them, and \"relation\" if the relation isn't. A memory's id takes off every fact that came from it. The right fact may be written tonight.",
    R.leaveOut,
    `     - \`facts\`: [{"text", "from", "replaces", "who"}]. At most ${String(CARDS_TUNABLES.FACTS_PER_NIGHT)} tonight for everyone together, and fewer, better ones are the aim. A few people with one good fact beat one person with many: at most ${String(CARDS_TUNABLES.FACTS_EACH)} for one person tonight, ${String(CARDS_TUNABLES.FACTS_PER_PERSON)} on a card.`,
    R.first,
    R.then,
    R.notEvent,
    R.own,
    R.fair,
    R.text,
    "       What the card already says is not written again in other words: a fact listed on the card stays unless you replace it.",
    "       `from`: the ids of the memories it comes from, from the whole ones only. `replaces`: the id of a fact on the card that this one updates; never one it merely outweighs. A full card keeps what says most about the person: name none, and its lightest fact gives way to a heavier one.",
    R.outranks,
    `     - \`best\`: up to ${String(BEST_PER_PERSON)} ids of memories marked *, best first, chosen from what they say in full: the ones that would come to mind first about them. Moments and turning points, not the newest and not tasks. Keep what is there unless another is clearly better.`,
    R.confided,
    R.names,
    "   An empty list is a good answer.",
    "3. Then end with one line saying how many cards you wrote on."
  ].join(`
`);
}
function cardFullPrompt(input) {
  const who = input.ownerName ?? "the owner";
  const R = rules(who);
  const T = CARDS_TUNABLES;
  const call = `the dream tool with phase "cards", session: ${input.session}, card: "${input.id}"`;
  return [
    `You are the counterpart of ${who}, at night, writing the whole card of one person you both know: ${input.name}${input.id === OWNER_CARD_ID ? `, ${who}'s own card` : ""}. A card is what someone close would just know about them, what matters most first.`,
    "",
    `1. Call ${call}. It lists the memories that may tell of them, oldest first, a line each: a number, the date, who said it, the title, and a sentence from it: the one that names them, when one does. It says so when some were left out for room. A long list comes in parts: call again with \`part\` until you have read them all.`,
    "   Read the sentences, not the titles: what matters most about a person is often said in passing, in a memory titled for something else.",
    `2. Choose which to read whole, at most ${String(T.FULL_OPEN)}: the ones that tell who they are to ${who} and to you, who their family is, what they love and care about, what is happening in their life now, and what it would do harm not to know. From the early ones as well as the late. Not the work notes that only mention them.`,
    `   Call ${call} and \`open\`: their numbers. It shows them whole, with the card as it stands, again in parts if long.`,
    `3. Call ${call}, and your answer:`,
    '   - `people`: ONE entry, for this person: {"id", "kind", "relation", "relationFrom", "facts", "best", "noLonger", "ended", "endedFrom", "leaveOut"}.',
    R.kind,
    R.kind2,
    R.relation,
    R.ended,
    R.ended2,
    R.leaveOut,
    `     - \`facts\`: THE WHOLE CARD, IN ORDER OF WHAT MATTERS MOST about them: it is shown in your order. Up to ${String(T.FACTS_PER_PERSON)}, and fewer, better ones are the aim. Each entry is {"keep": "<the id of a fact on the card>"}, which keeps that fact as it is, at that place; or {"text", "from", "who"}, a new one, with "replaces": "<id>" when it updates a fact on the card. A fact on the card that you neither keep nor replace comes off, unless ${who} said it: that one stays, after yours, while the card has room (${String(CARDS_TUNABLES.FACTS_PER_PERSON)} facts in all, the heaviest first), until you name its id in \`noLonger\` because it is no longer true. To be sure a fact of ${who}'s stays, keep it.`,
    R.first,
    R.then,
    R.notEvent,
    R.own,
    R.fair,
    R.text,
    "       What the card already says is not written again in other words: keep that fact by its id.",
    "       `from`: the ids of the memories it comes from, from the ones you opened only.",
    R.outranks,
    `     - \`best\`: up to ${String(BEST_PER_PERSON)} ids of memories marked *, best first: the ones that would come to mind first about them. Moments and turning points, not the newest and not tasks.`,
    R.confided,
    R.names,
    "4. Then end with one line saying how many facts the card has now."
  ].join(`
`);
}

// src/core/store/walk-seam.ts
function readProseWalking(store, id, row) {
  const r = row ?? store.row(id);
  if (r === undefined)
    throw new StoreError("ID_UNKNOWN", { id });
  if (r.id !== id)
    throw new StoreError("PROSE_PAYLOAD_MISMATCH", { expected: id, found: r.id });
  if (r.body.length === 0) {
    throw new StoreError("MEMORY_BODY_MISSING", { id, tombstoned: rowTombstoned(r) });
  }
  const doc = {
    id: r.id,
    type: r.type,
    learnedOn: r.learned_on,
    bornDay: r.birth_day,
    meta: parseMeta(r.meta, r.id),
    body: r.body
  };
  if (r.title !== null)
    doc.title = r.title;
  if (r.happened_on !== null)
    doc.happenedOn = r.happened_on;
  return doc;
}
var SCHEMA_WALK_COLUMNS = [
  "id",
  "type",
  "archived",
  "archived_reason",
  "content_hash",
  "learned_on",
  "birth_day",
  "happened_on",
  "title",
  "meta",
  "body"
];
var SCHEMA_ROWS_SQL = `SELECT ${SCHEMA_WALK_COLUMNS.join(", ")}
  FROM memories WHERE type = 'schema' ORDER BY id`;
function schemaRowsWalking(store) {
  return store["ops"].all(SCHEMA_ROWS_SQL);
}

// src/core/schemas/aliases.ts
function wordsIn(text) {
  return new Set(wordTokens(text.replace(/\u017f/gu, "s")).flatMap((t) => [t, unpossessed(t)]));
}
function firstWordKey(term) {
  if (!/^[\x00-\x7f]*$/.test(term))
    return null;
  return wordTokens(term)[0] ?? null;
}
function mayOccur(words, term) {
  const key = firstWordKey(term);
  return key === null || words.has(key);
}
function handleKey(term) {
  return foldTitleStop(term.trim()).toLowerCase();
}

class AliasIndex {
  byKey = new Map;
  byId = new Map;
  register(id, name, aliases = []) {
    this.unregister(id);
    const terms = { name, aliases: [...aliases] };
    this.byId.set(id, terms);
    for (const term of [name, ...terms.aliases]) {
      const key = handleKey(term);
      if (key.length === 0)
        continue;
      const set = this.byKey.get(key) ?? new Set;
      set.add(id);
      this.byKey.set(key, set);
    }
  }
  unregister(id) {
    const prior = this.byId.get(id);
    if (prior === undefined)
      return;
    for (const term of [prior.name, ...prior.aliases]) {
      const key = handleKey(term);
      const set = this.byKey.get(key);
      if (set === undefined)
        continue;
      set.delete(id);
      if (set.size === 0)
        this.byKey.delete(key);
    }
    this.byId.delete(id);
  }
  has(id) {
    return this.byId.has(id);
  }
  termsFor(id) {
    const r = this.byId.get(id);
    return r === undefined ? undefined : { name: r.name, aliases: [...r.aliases] };
  }
  lookup(term) {
    return [...this.byKey.get(handleKey(term)) ?? []].sort();
  }
  ambiguous() {
    return [...this.byKey.entries()].filter(([, ids]) => ids.size > 1).map(([key]) => key).sort();
  }
  map() {
    const out = new Map;
    for (const [key, ids] of this.byKey)
      out.set(key, [...ids].sort());
    return out;
  }
  matchesIn(text) {
    const hits = [];
    const words = wordsIn(text);
    for (const [id, reg] of this.byId) {
      if (mayOccur(words, reg.name) && occursAsName(text, reg.name))
        hits.push({ id, term: reg.name, source: "name" });
      for (const alias of reg.aliases) {
        if (mayOccur(words, alias) && occursAsName(text, alias))
          hits.push({ id, term: alias, source: "alias" });
      }
    }
    return hits.sort((a, b) => a.id.localeCompare(b.id) || a.term.localeCompare(b.term));
  }
  size() {
    return this.byId.size;
  }
  entries() {
    return [...this.byId.entries()].map(([id, r]) => ({ id, name: r.name, aliases: [...r.aliases] }));
  }
  scanner() {
    const byFirst = new Map;
    const always = [];
    let order2 = 0;
    for (const [id, reg] of this.byId) {
      const terms = [[reg.name, "name"], ...reg.aliases.map((a) => [a, "alias"])];
      for (const [term, source] of terms) {
        if (term.trim().length === 0)
          continue;
        const entry = { id, term, source, re: nameRegex(term), order: order2++ };
        const first = firstWordKey(term);
        if (first === null)
          always.push(entry);
        else {
          const list = byFirst.get(first) ?? [];
          list.push(entry);
          byFirst.set(first, list);
        }
      }
    }
    return (text) => {
      const tried = new Set(always);
      for (const token of wordsIn(text))
        for (const e of byFirst.get(token) ?? [])
          tried.add(e);
      const hits = [];
      for (const e of [...tried].sort((a, b) => a.order - b.order)) {
        if (e.re.test(text))
          hits.push({ id: e.id, term: e.term, source: e.source });
      }
      return hits.sort((a, b) => a.id.localeCompare(b.id) || a.term.localeCompare(b.term));
    };
  }
}
function nameTokens(name) {
  return handleKey(name).replace(/[^\p{L}\p{N}'\u2019-]+/gu, " ").trim().split(/\s+/).filter((t) => t.length > 0);
}
function collision(a, b) {
  const ka = handleKey(a);
  const kb = handleKey(b);
  if (ka.length === 0 || kb.length === 0)
    return "none";
  if (ka === kb)
    return "exact";
  if (isBareTitle(a) || isBareTitle(b))
    return "none";
  const ta = nameTokens(a);
  const tb = nameTokens(b);
  if (ta.length === 0 || tb.length === 0)
    return "none";
  const sa = new Set(ta);
  const sb = new Set(tb);
  const aInB = ta.every((t) => sb.has(t));
  const bInA = tb.every((t) => sa.has(t));
  return aInB || bInA ? "near" : "none";
}

// src/core/schemas/names.ts
var MAX_WORDS = 3;
var WEEKDAYS = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];
var TIME_WORDS = new Set([
  ...WEEKDAYS,
  ...WEEKDAYS.map((d) => `${d}s`),
  "mon",
  "tue",
  "tues",
  "wed",
  "thu",
  "thur",
  "thurs",
  "fri",
  "sat",
  "sun",
  "january",
  "february",
  "march",
  "april",
  "may",
  "june",
  "july",
  "august",
  "september",
  "october",
  "november",
  "december",
  "jan",
  "feb",
  "mar",
  "apr",
  "jun",
  "jul",
  "aug",
  "sep",
  "sept",
  "oct",
  "nov",
  "dec"
]);
var TOKEN = /[\p{L}\p{N}_'\u2019-]+/gu;
var CAPITALIZED = /^\p{Lu}\p{Ll}/u;
var HAS_DIGIT_OR_UNDERSCORE = /[\p{N}_]/u;
var OPENERS = new Set([" ", "\t", "\r", '"', "'", "\u201C", "\u2018", "(", "[", "{", "*", "_", "`", ">"]);
var BOUNDARY = new Set([".", "!", "?", ":", ";", "\u2022", "#", "|", "-"]);
var CODE_BEFORE = /[`/.@~_\\]/u;
var CODE_AFTER = /^(?:[/@`]|\.\p{L})/u;
function startsSentence(text, at) {
  for (let i = at - 1;i >= 0; i -= 1) {
    const ch = text[i];
    if (ch === `
`)
      return true;
    if (!OPENERS.has(ch))
      return BOUNDARY.has(ch);
  }
  return true;
}
function inCode(text, at, n) {
  return CODE_BEFORE.test(text[at - 1] ?? "") || CODE_AFTER.test(text.slice(at + n, at + n + 2));
}
var BEFORE = 30;
function runsOf(text) {
  const runs = [];
  let words = [];
  let initial = false;
  let lastEnd = -1;
  let lead = 0;
  let start = 0;
  let surname = -1;
  const flush = (cut2 = false) => {
    if (words.length > 0)
      runs.push({ words, initial, lead, cut: cut2, before: text.slice(Math.max(0, start - BEFORE), start) });
    words = [];
    lead = 0;
  };
  for (const m of text.matchAll(TOKEN)) {
    const token = m[0];
    const at = m.index;
    if (at < surname)
      continue;
    const capitalized = CAPITALIZED.test(token) && !HAS_DIGIT_OR_UNDERSCORE.test(token);
    const prev = words[words.length - 1];
    const adjacent = prev !== undefined && at === lastEnd + 1 && text[lastEnd] === " " && unpossessed(prev) === prev;
    const street = token === "Dr" && text[at + token.length] === "." && adjacent && !(initial && words.length === 1);
    const ahead = capitalized && isBareTitle(token) ? titleLead(text.slice(at, at + 80), text.slice(Math.max(0, at - BEFORE), at)) : null;
    const opens = street ? null : ahead;
    if (street && ahead !== null) {
      const front = ahead.match(/\p{L}+\.?/gu) ?? [];
      const last = text.slice(at + ahead.length, at + 160).match(TOKEN)?.[0] ?? "";
      runs.push({ words: [...front, last], initial: false, lead: front.length, cut: true, before: "" });
    }
    if (!capitalized) {
      flush();
    } else if (opens !== null) {
      flush(adjacent);
      initial = !adjacent && startsSentence(text, at);
      start = at;
      words = opens.match(/\p{L}+\.?/gu) ?? [];
      lead = words.length;
      surname = at + opens.length;
      continue;
    } else if (adjacent || at === surname) {
      words.push(token);
    } else {
      flush();
      words = [token];
      start = at;
      initial = startsSentence(text, at);
    }
    lastEnd = at + token.length;
  }
  flush();
  return runs;
}
function nameOf(words) {
  const last = unpossessed(words[words.length - 1]);
  return [...words.slice(0, -1), last].join(" ");
}
function writesOtherCase(text, name) {
  for (const m of text.matchAll(nameRegex(name, "giu"))) {
    if (foldTitleStop(unpossessed(m[0])) === foldTitleStop(name) || inCode(text, m.index, m[0].length))
      continue;
    return true;
  }
  return false;
}
function tallyNames(texts, opts) {
  const proposed = new Map;
  const capMemories = new Map;
  const byWord = new Map;
  const proseForms = new Map;
  const joined = [];
  texts.forEach((t, index) => {
    const text = t.title === null || t.title.length === 0 ? t.body : `${t.title}
${t.body}`;
    joined.push(text);
    const words = new Set;
    for (const m of text.matchAll(TOKEN)) {
      const word = unpossessed(m[0]);
      const key = word.toLowerCase();
      words.add(key);
      if (inCode(text, m.index, m[0].length))
        continue;
      let forms = proseForms.get(key);
      if (forms === undefined)
        proseForms.set(key, forms = new Map);
      const seen = forms.get(index);
      if (seen === undefined)
        forms.set(index, new Set([word]));
      else
        seen.add(word);
    }
    for (const w of words) {
      const list = byWord.get(w);
      if (list === undefined)
        byWord.set(w, [index]);
      else
        list.push(index);
    }
    const runs = new Set;
    for (const part of [t.title ?? "", t.body]) {
      for (const run of runsOf(part)) {
        if (run.words.length > MAX_WORDS + run.lead)
          continue;
        const whole = nameOf(run.words);
        const bare = isBareTitle(whole);
        if (bare && (nounBefore(run.before) || !nameRegex(whole).test(part)))
          continue;
        for (let i = 0;i < run.words.length; i += 1) {
          for (let j = i + 1;j <= run.words.length; j += 1) {
            const name = nameOf(run.words.slice(i, j));
            if (endsInTitle(name) && !(j === i + 1 && (bare || run.initial && i === 1 && j === run.words.length)))
              continue;
            runs.add(foldTitleStop(name));
            const key = foldTitleStop(name).toLowerCase();
            if (i === 0 && j === run.words.length && !run.initial && !run.cut && !proposed.has(key)) {
              proposed.set(key, name);
            }
          }
        }
      }
    }
    for (const name of runs) {
      const set = capMemories.get(name) ?? new Set;
      set.add(index);
      capMemories.set(name, set);
    }
  });
  const counted = [];
  let lowerCase = 0;
  for (const name of proposed.values()) {
    if (name.split(" ").some((w) => TIME_WORDS.has(w.toLowerCase())))
      continue;
    const caps = capMemories.get(foldTitleStop(name));
    if (caps === undefined || caps.size < opts.minMemories)
      continue;
    if (new Set([...caps].map((i) => texts[i].day)).size < opts.minDays)
      continue;
    if (opts.skip?.(name) === true)
      continue;
    const anyCase = nameRegex(name, "iu");
    const lower = foldTitleStop(name).toLowerCase();
    const bare = isBareTitle(name);
    const oneWord = !lower.includes(" ");
    const holding = (lower.match(TOKEN) ?? []).map((w) => byWord.get(unpossessed(w)) ?? byWord.get(w)).filter((list) => list !== undefined).reduce((a, b) => a === undefined || b.length < a.length ? b : a, undefined);
    if (bare) {
      const all = [...holding ?? []];
      if (2 * all.filter((i) => saysOnlyTitled(joined[i], name)).length > all.length)
        continue;
    }
    const memories = [];
    const days = new Set;
    const kinds = {};
    const titledKinds = {};
    let otherCase = 0;
    for (const i of holding ?? []) {
      const text = joined[i];
      if ((!oneWord || bare) && !anyCase.test(text))
        continue;
      const t = texts[i];
      memories.push(t.id);
      days.add(t.day);
      kinds[t.kind] = (kinds[t.kind] ?? 0) + 1;
      if (t.title !== null && anyCase.test(t.title))
        titledKinds[t.kind] = (titledKinds[t.kind] ?? 0) + 1;
      const written = oneWord ? [...proseForms.get(lower)?.get(i) ?? []].some((w) => w !== name) : writesOtherCase(text, name);
      if (written)
        otherCase += 1;
    }
    if (memories.length < opts.minMemories || days.size < opts.minDays)
      continue;
    if (otherCase >= opts.lowerCaseShare * memories.length) {
      lowerCase += 1;
      continue;
    }
    counted.push({ name, memories: memories.sort(), days: days.size, kinds, titledKinds });
  }
  const names = counted.filter((short) => isBareTitle(short.name) || !counted.some((long) => long !== short && 2 * long.memories.length >= short.memories.length && long.name.split(" ").length > short.name.split(" ").length && ` ${foldTitleStop(long.name).toLowerCase()} `.includes(` ${foldTitleStop(short.name).toLowerCase()} `)));
  names.sort((a, b) => b.memories.length - a.memories.length || b.days - a.days || (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
  return { names, proposed: proposed.size, lowerCase };
}
function longestWord(term) {
  return term.trim().toLowerCase().split(/\s+/u).reduce((a, b) => b.length > a.length ? b : a).replace(/\.$/u, "");
}
function readsAsWord(texts, name, share) {
  const anyCase = nameRegex(name, "iu");
  const letters = longestWord(name);
  let holding = 0;
  let otherCase = 0;
  for (const t of texts) {
    const text = t.title === null || t.title.length === 0 ? t.body : `${t.title}
${t.body}`;
    if (!text.toLowerCase().includes(letters) || !anyCase.test(text))
      continue;
    holding += 1;
    if (writesOtherCase(text, name))
      otherCase += 1;
  }
  return holding > 0 && otherCase >= share * holding;
}

// src/core/schemas/tags.ts
var SUBJECT_KIND_BY_PREFIX = "schemas.subjectKind.";
var KINDS_REPAIR_KEY = "schemas.kinds.repaired";
function repairBirthKindSubjects(store, apply) {
  if (store.getMeta(KINDS_REPAIR_KEY) !== undefined)
    return 0;
  const fixed = [];
  for (const kind of ["person", "place"]) {
    for (const id of store.subjectsOfKind(kind, { archived: true })) {
      if (store.getMeta(`${SUBJECT_KIND_BY_PREFIX}${id}`) !== undefined)
        continue;
      const row = store.row(id);
      if (row === undefined || row.subject_kind !== kind)
        continue;
      let meta;
      try {
        meta = JSON.parse(row.meta);
      } catch {
        meta = null;
      }
      if (birthKindSubjectKind(row.type, row.kind, meta) !== kind)
        continue;
      if (deterministicSubjectKind(row.type, row.kind, meta) === kind)
        continue;
      fixed.push({ id, was: kind });
    }
  }
  if (!apply)
    return fixed.length;
  store.setMeta(KINDS_REPAIR_KEY, JSON.stringify({ at: store.now(), date: store.today(), ids: fixed }));
  for (const f of fixed)
    store.setSubjectKind(f.id, null);
  return fixed.length;
}
function stemKey(tag) {
  return normalizeTag(tag).split(" ").map((w) => stemTerm(w)).join(" ");
}
var MONTHS2 = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];
var WEEKDAYS2 = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];
var STOP = new Set([
  ...MONTHS2,
  ...MONTHS2.map((m) => m.slice(0, 3)),
  "sept",
  ...WEEKDAYS2,
  ...WEEKDAYS2.map((d) => d.slice(0, 3)),
  "tues",
  "thur",
  "thurs",
  "today",
  "tonight",
  "yesterday",
  "tomorrow",
  "morning",
  "afternoon",
  "evening",
  "night",
  "day",
  "week",
  "weekend",
  "month",
  "year",
  "memory",
  "memories",
  "note",
  "notes",
  "misc",
  "general",
  "other",
  "stuff",
  "thing",
  "things"
]);
function isStopTag(tag) {
  const t = normalizeTag(tag);
  if (t.length === 0 || /\d/.test(t))
    return true;
  return STOP.has(t) || t.split(" ").every((w) => STOP.has(w));
}
function mergeMap(store) {
  return new Map(store.tagMerges().map((m) => [m.alias, m.tag]));
}
function resolveTag(merges, tag) {
  let t = normalizeTag(tag);
  const seen = new Set([t]);
  for (;; ) {
    const next = merges.get(t);
    if (next === undefined || seen.has(next))
      return t;
    seen.add(next);
    t = next;
  }
}
function tallyTags(store) {
  const merges = mergeMap(store);
  const by = new Map;
  for (const u of store.tagUses()) {
    const tag = resolveTag(merges, u.tag);
    const e = by.get(tag) ?? { words: new Set([tag]), memories: new Map };
    e.words.add(u.tag);
    e.memories.set(u.memoryId, { day: u.day, session: u.session, used: u.used, felt: u.felt });
    by.set(tag, e);
  }
  const out = [];
  for (const [tag, e] of by) {
    const ms = [...e.memories.values()];
    const used = ms.filter((m) => m.used).length;
    const felt2 = ms.filter((m) => m.felt).length;
    out.push({
      tag,
      words: [...e.words].sort(),
      memories: [...e.memories.keys()].sort(),
      days: new Set(ms.map((m) => m.day)).size,
      sessions: new Set(ms.map((m) => m.session).filter((s) => s !== null)).size,
      used,
      felt: felt2,
      weight: ms.length + used * TUNABLES2.TOPIC_USED_WEIGHT + felt2 * TUNABLES2.TOPIC_FELT_WEIGHT
    });
  }
  return out.sort((a, b) => b.weight - a.weight || b.memories.length - a.memories.length || a.tag.localeCompare(b.tag));
}
function clearsTopicBar(t) {
  return t.weight >= TUNABLES2.TOPIC_MIN_MEMORIES && t.days >= TUNABLES2.TOPIC_MIN_DAYS && t.sessions >= TUNABLES2.TOPIC_MIN_SESSIONS;
}
var NOT_SAME_PREFIX = "schemas.tags.notSame.";
function notSameKey(a, b) {
  const [x, y] = [normalizeTag(a), normalizeTag(b)].sort();
  return `${NOT_SAME_PREFIX}${x}|${y}`;
}
function editDistance(a, b, cap) {
  if (Math.abs(a.length - b.length) > cap)
    return cap + 1;
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1;i <= a.length; i++) {
    const cur = [i];
    let best = i;
    for (let j = 1;j <= b.length; j++) {
      const v = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      cur.push(v);
      if (v < best)
        best = v;
    }
    if (best > cap)
      return cap + 1;
    prev = cur;
  }
  return prev[b.length];
}
function lookAlikePairs(store, limit, closed) {
  if (limit <= 0)
    return [];
  const notSame = store.metaWithPrefix(NOT_SAME_PREFIX);
  const tallies = tallyTags(store).map((t) => closed === undefined || closed.size === 0 ? t : { ...t, memories: t.memories.filter((id) => !closed.has(id)) }).filter((t) => t.memories.length > 0);
  const counts = new Map(tallies.map((t) => [t.tag, t.memories.length]));
  const tags = tallies.map((t) => t.tag);
  const pairs = [];
  for (let i = 0;i < tags.length; i++) {
    const a = tags[i];
    const aWords = a.split(" ");
    for (let j = i + 1;j < tags.length; j++) {
      const b = tags[j];
      const ac = counts.get(a) ?? 0;
      const bc = counts.get(b) ?? 0;
      if (ac < 2 && bc < 2)
        continue;
      if (notSame.has(notSameKey(a, b)))
        continue;
      const bWords = b.split(" ");
      const [short, long] = aWords.length <= bWords.length ? [aWords, bWords] : [bWords, aWords];
      const contained = short.length < long.length && short.every((w) => long.includes(w));
      const shorter = Math.min(a.length, b.length);
      const close = !contained && shorter >= 5 && editDistance(a, b, 2) <= (shorter >= 8 ? 2 : 1);
      if (contained || close)
        pairs.push({ a, b, aCount: ac, bCount: bc });
    }
  }
  return pairs.sort((x, y) => y.aCount + y.bCount - (x.aCount + x.bCount) || x.a.localeCompare(y.a)).slice(0, limit);
}
function nightTagWork(store, input) {
  if (!TUNABLES2.TAGS_NIGHT)
    return { on: false, cardOffered: 0, cardTagged: 0, skippedForLimit: 0, stemMerged: 0, mergesPruned: 0, kindsRepaired: 0 };
  const kindsRepaired = repairBirthKindSubjects(store, input.apply);
  const merges = mergeMap(store);
  const uses = store.tagUses();
  const have = new Map;
  for (const u of uses) {
    const s = have.get(u.memoryId) ?? new Set;
    s.add(u.tag);
    s.add(resolveTag(merges, u.tag));
    have.set(u.memoryId, s);
  }
  const wanted = store.cardLinks().filter((l) => {
    const tag = normalizeTag(l.name);
    if (tag.length === 0)
      return false;
    const on = have.get(l.memoryId);
    return on === undefined || !on.has(tag) && !on.has(resolveTag(merges, tag));
  });
  const budget = Math.max(0, Math.floor(input.budget));
  let cardTagged = 0;
  for (const l of wanted.slice(0, budget)) {
    if (input.apply)
      cardTagged += store.tagMemory(l.memoryId, [l.name], "card");
    else
      cardTagged += 1;
  }
  let stemMerged = 0;
  const counts = new Map;
  for (const u of input.apply && cardTagged > 0 ? store.tagUses() : uses)
    counts.set(u.tag, (counts.get(u.tag) ?? 0) + 1);
  const groups = new Map;
  for (const tag of counts.keys())
    groups.set(stemKey(tag), [...groups.get(stemKey(tag)) ?? [], tag]);
  for (const words of groups.values()) {
    if (words.length < 2)
      continue;
    const ranked = [...words].sort((a, b) => (counts.get(b) ?? 0) - (counts.get(a) ?? 0) || a.length - b.length || a.localeCompare(b));
    const head = ranked[0];
    for (const alias of ranked.slice(1)) {
      if (merges.has(alias) || resolveTag(merges, head) === alias)
        continue;
      if (input.apply && store.recordTagMerge(alias, head, "stem"))
        merges.set(alias, head);
      stemMerged += 1;
    }
  }
  let mergesPruned = 0;
  for (const m of store.tagMerges()) {
    if (store.tagInUse(m.alias) || store.tagInUse(m.tag))
      continue;
    if (!input.apply || store.undoTagMerge(m.alias))
      mergesPruned += 1;
  }
  return {
    on: true,
    cardOffered: wanted.length,
    cardTagged,
    skippedForLimit: Math.max(0, wanted.length - budget),
    stemMerged,
    mergesPruned,
    kindsRepaired
  };
}
function clusterWords(merges) {
  const out = new Map;
  for (const alias of merges.keys()) {
    const head = resolveTag(merges, alias);
    const words = out.get(head) ?? new Set([head]);
    words.add(alias);
    out.set(head, words);
  }
  return out;
}
function tagPartners(store, ids, opts) {
  const out = new Map;
  if (ids.length === 0)
    return out;
  let merges;
  try {
    merges = mergeMap(store);
  } catch {
    return out;
  }
  const clusters = clusterWords(merges);
  const members = new Map;
  const membersOf = (head) => {
    if (members.has(head))
      return members.get(head) ?? null;
    const ids2 = new Set;
    for (const w of clusters.get(head) ?? [head]) {
      for (const id of store.memoriesTagged(w, { limit: opts.maxTagMemories + 1 }))
        ids2.add(id);
      if (ids2.size > opts.maxTagMemories)
        break;
    }
    const kept = ids2.size > opts.maxTagMemories ? null : [...ids2];
    members.set(head, kept);
    return kept;
  };
  for (const id of new Set(ids)) {
    try {
      const own = new Set(store.tagsOf(id).map((t) => resolveTag(merges, t.tag)).filter((t) => !isStopTag(t)));
      if (own.size === 0)
        continue;
      const got = new Map;
      const give = (head, w) => {
        for (const m of membersOf(head) ?? [])
          if (m !== id && w > (got.get(m) ?? 0))
            got.set(m, w);
      };
      const usable = [...own].filter((t) => membersOf(t) !== null);
      for (const t of usable)
        give(t, 1);
      if (opts.neighbours > 0 && usable.length > 0) {
        const words = usable.flatMap((t) => [...clusters.get(t) ?? [t]]);
        const near = [];
        for (const n of store.tagNeighbours(words, { limit: opts.neighbours * 4 + words.length })) {
          const head = resolveTag(merges, n.tag);
          if (own.has(head) || near.includes(head) || isStopTag(head) || n.together < 2)
            continue;
          near.push(head);
          if (near.length >= opts.neighbours)
            break;
        }
        for (const t of near)
          give(t, 0.5);
      }
      if (got.size > 0)
        out.set(id, [...got].map(([m, w]) => ({ id: m, weight: w })));
    } catch {}
  }
  return out;
}
function stemmedWords(text) {
  return text.toLowerCase().split(/[^a-z0-9]+/).filter((t) => t.length >= 2).map((t) => stemTerm(t));
}
function topicsNamedIn(text, topics) {
  if (topics.size === 0 || text.trim().length === 0)
    return [];
  const words = stemmedWords(text);
  if (words.length === 0)
    return [];
  const out = new Set;
  for (const [word, card] of topics) {
    if (out.has(card) || isStopTag(word))
      continue;
    const want = stemmedWords(word);
    if (want.length === 0)
      continue;
    for (let i = 0;i + want.length <= words.length; i++) {
      if (want.every((w, j) => words[i + j] === w)) {
        out.add(card);
        break;
      }
    }
  }
  return [...out].sort();
}

// src/core/schemas/types.ts
var BIRTH_KINDS = ["person", "entity", "skill", "place"];
function isBirthKind(kind) {
  return BIRTH_KINDS.includes(kind);
}

// src/core/schemas/index.ts
function supportWeightText(w) {
  return String(Math.round(w * 100) / 100);
}
var EVENT_RING = 500;
var NAME_SOURCE_MEMORIES = 20;
var REMOVED_COVER = 0.8;
var RELINKED_PREFIX = "schema.relinked.";
var TWINS_MERGED_KEY = "schemas.twins.merged";
var TWIN_PREFIX = "schemas.twin.";
function kindForName(n) {
  const person = n.titledKinds["person"] ?? 0;
  const place = n.titledKinds["place"] ?? 0;
  const entity = n.titledKinds["entity"] ?? 0;
  if (person > 0 && person >= place && person > entity)
    return "person";
  if (place > 0 && place > entity)
    return "place";
  return "entity";
}
var ZERO_DIMS = { relevance: 0, emotional: 0, predictive: 0 };
var NOT_LIVED_SOURCES = new Set(["dreamed", "reflection", "told"]);

class Schemas {
  store;
  index = new AliasIndex;
  faded = new AliasIndex;
  exact = new Set;
  namedOnly = new Set;
  meta = new Map;
  byEntity = new Map;
  birthsPerChunk = new Map;
  increments = [];
  ring = [];
  skips = { removed: 0, unaccounted: [] };
  walked = new Set;
  onEvent;
  retarget;
  constructor(opts) {
    this.store = opts.store;
    this.onEvent = opts.onEvent;
    this.retarget = opts.retarget;
    this.load();
  }
  static open(opts) {
    return new Schemas(opts);
  }
  load() {
    const mark = this.store.changeMark();
    const denied = new Set(this.store.deniedIds());
    for (const row of schemaRowsWalking(this.store)) {
      const id = row.id;
      this.walked.add(id);
      if (denied.has(id)) {
        this.skips.removed += 1;
        continue;
      }
      if (rowTombstoned(row)) {
        this.skips.unaccounted.push(id);
        continue;
      }
      this.take(id, row);
    }
    this.caughtUpAt = mark;
  }
  learn(id) {
    if (this.notElements.has(id))
      return false;
    const row = this.store.row(id);
    if (row === undefined)
      return false;
    if (row.type !== "schema") {
      this.notElements.add(id);
      return false;
    }
    if (rowTombstoned(row) || this.store.deniedIds().includes(id))
      return false;
    let rec;
    try {
      rec = toMetaRecord(readProseWalking(this.store, id, row).meta);
    } catch {
      return false;
    }
    if (rec === null) {
      this.notElements.add(id);
      return false;
    }
    this.remember(id, rec);
    return true;
  }
  catchUp() {
    const mark = this.store.changeMark();
    if (mark !== null && mark === this.caughtUpAt)
      return;
    for (const id of this.store.bornSchemaIds()) {
      if (this.meta.has(id) || this.notElements.has(id) || this.notBeliefs.has(id))
        continue;
      const row = this.store.row(id);
      if (row === undefined || row.birth_route === null || row.birth_route === undefined)
        this.notBeliefs.add(id);
      else
        this.learn(id);
    }
    this.caughtUpAt = mark;
  }
  caughtUpAt = null;
  notElements = new Set;
  notBeliefs = new Set;
  take(id, row) {
    const doc = readProseWalking(this.store, id, row);
    const rec = toMetaRecord(doc.meta);
    if (rec === null)
      return;
    this.remember(id, rec);
    if (rec.role === "entity" && row.archived === 0) {
      this.index.register(id, rec.name ?? "", rec.aliases ?? []);
    } else if (rec.role === "entity" && row.archived_reason === TUNABLES2.FADE_REASON) {
      this.faded.register(id, rec.name ?? "", rec.aliases ?? []);
    }
  }
  adopt() {
    const added = [];
    let denied;
    const unwalked = this.store.list({ type: "schema" }).filter((id) => !this.walked.has(id) && !this.meta.has(id));
    for (const id of unwalked) {
      this.walked.add(id);
      const row = this.store.row(id);
      if (row === undefined || rowTombstoned(row))
        continue;
      if ((denied ??= new Set(this.store.deniedIds())).has(id))
        continue;
      this.take(id, row);
      if (this.index.has(id))
        added.push(id);
    }
    for (const { id, rec } of this.unseenCards()) {
      this.remember(id, rec);
      this.faded.unregister(id);
      this.index.register(id, rec.name ?? "", rec.aliases ?? []);
      added.push(id);
    }
    return added;
  }
  unseenCards() {
    const out = [];
    let denied;
    for (const id of this.store.list({ type: "schema", archived: false })) {
      if (this.index.has(id))
        continue;
      const known = this.meta.get(id);
      if (known !== undefined && known.role !== "entity")
        continue;
      if (known === undefined && this.walked.has(id))
        continue;
      const row = this.store.row(id);
      if (row === undefined || row.archived !== 0 || rowTombstoned(row))
        continue;
      if ((denied ??= new Set(this.store.deniedIds())).has(id))
        continue;
      const rec = known ?? toMetaRecord(readProseWalking(this.store, id, row).meta);
      if (rec === null || rec.role !== "entity")
        continue;
      out.push({ id, rec });
    }
    return out;
  }
  relinkUnlinked(day) {
    const linked = new Set(this.store.subjectsLinkedVia("birth"));
    let relinked = 0;
    for (const [id, rec] of this.meta) {
      if (rec.role !== "entity" || linked.has(id) || !this.index.has(id))
        continue;
      if ((rec.name ?? "").length === 0)
        continue;
      const row = this.store.row(id);
      if (row === undefined || row.archived !== 0 || row.kind === "self")
        continue;
      if (this.store.getMeta(`${RELINKED_PREFIX}${id}`) !== undefined)
        continue;
      const links = this.linkNamingMemories(id);
      if (links !== null)
        this.store.setMeta(`${RELINKED_PREFIX}${id}`, String(day));
      this.emit("schema.subjects.relinked", id, { day, links: links ?? 0, failed: links === null });
      relinked += 1;
    }
    return relinked;
  }
  heldUnseen(name, aliases) {
    const unseen = new AliasIndex;
    const terms = [];
    for (const { id, rec } of this.unseenCards()) {
      unseen.register(id, rec.name ?? "", rec.aliases ?? []);
      terms.push(rec.name ?? "", ...rec.aliases ?? []);
    }
    return unseen.lookup(name).length > 0 || terms.some((t) => collision(name, t) === "near") || aliases.some((alias) => unseen.lookup(alias).length > 0);
  }
  remember(id, rec) {
    this.meta.set(id, rec);
    if (rec.exact === true)
      this.exact.add(id);
    else
      this.exact.delete(id);
    if (rec.namedOnly === true)
      this.namedOnly.add(id);
    else
      this.namedOnly.delete(id);
    if (rec.entityId !== undefined) {
      const set = this.byEntity.get(rec.entityId) ?? new Set;
      set.add(id);
      this.byEntity.set(rec.entityId, set);
    }
  }
  emit(event, ref, data) {
    const e = { at: Date.now(), event };
    if (ref !== undefined)
      e.ref = ref;
    if (data !== undefined)
      e.data = data;
    this.ring.push(e);
    if (this.ring.length > EVENT_RING)
      this.ring.shift();
    this.onEvent?.(e);
  }
  events(name) {
    return this.ring.filter((e) => name === undefined || e.event === name).map((e) => ({ ...e }));
  }
  mention(input) {
    const name = input.name.trim();
    const nameHash = hashText(handleKey(name));
    this.emit("schema.mention", input.chunkRef, {
      nameHash,
      kind: input.kind,
      day: input.day,
      aliasesDeclared: input.aliases?.length ?? 0
    });
    const refuse = (reason) => this.refuseBirth(input, nameHash, reason);
    if (input.kind === "self")
      return refuse("second-self-refused");
    if (!isBirthKind(input.kind))
      return refuse("kind-not-allowed");
    if (name.length < TUNABLES2.NAME_MIN_CHARS)
      return refuse("name-empty");
    if (containsSecret(name))
      return refuse("name-is-secret");
    if (!occursAsWholeWord(input.source, name))
      return refuse("name-not-in-source");
    return this.settle(name, input.kind, input, nameHash, true);
  }
  settle(name, kind, input, nameHash, capped) {
    const exact = this.liveHolders(name);
    if (exact.length > 1)
      return this.refuseBirth(input, nameHash, "ambiguous-existing-name", exact);
    const hit = exact[0];
    if (hit !== undefined) {
      const row = this.store.row(hit);
      if (row?.kind === "self")
        return this.refuseBirth(input, nameHash, "second-self-refused", [hit]);
      if (row !== undefined && row.kind !== kind) {
        return this.refuseBirth(input, nameHash, "collision-exact-different-kind", [hit]);
      }
      return this.reMention(hit, input, nameHash);
    }
    const near = this.nearCollisions(name);
    if (near.length > 0)
      return this.refuseBirth(input, nameHash, "collision-near", near);
    const used = this.birthsPerChunk.get(input.chunkRef) ?? 0;
    if (capped && used >= TUNABLES2.MAX_BIRTHS_PER_CHUNK) {
      return this.refuseBirth(input, nameHash, "birth-cap-per-chunk");
    }
    return this.birth(name, kind, input, nameHash);
  }
  refuseBirth(input, nameHash, reason, collidedWith = []) {
    this.emit("schema.birth.refused", input.chunkRef, {
      nameHash,
      kind: input.kind,
      reason,
      collided: collidedWith.length
    });
    return {
      ok: false,
      reason,
      id: null,
      born: false,
      collidedWith,
      droppedAliases: [],
      keptAliases: [],
      reinforced: false
    };
  }
  liveHolders(term) {
    return this.index.lookup(term).filter((id) => this.meta.get(id)?.role === "entity" && !this.fadedElsewhere(id));
  }
  creditNamedIn(input) {
    const report = { credited: [], refused: [], revived: [], ambiguous: 0 };
    if (input.text.trim().length === 0)
      return report;
    const except = new Set(input.except ?? []);
    const terms = new Map;
    for (const hit of this.asWritten(input.text, this.index.matchesIn(input.text))) {
      this.liveHolders(hit.term);
      terms.set(handleKey(hit.term), hit.term);
    }
    for (const hit of this.asWritten(input.text, this.faded.matchesIn(input.text)))
      terms.set(handleKey(hit.term), hit.term);
    const named = new Set;
    const fading = new Set;
    let denied;
    const removedIds = () => denied ??= new Set(this.store.deniedIds());
    for (const [key, term] of terms) {
      if (key.length < TUNABLES2.NAME_MIN_CHARS)
        continue;
      const live = this.liveHolders(term);
      const faded = this.fadedHolders(term, removedIds);
      if (live.length + faded.length > 1) {
        report.ambiguous += 1;
        continue;
      }
      if (live[0] !== undefined)
        named.add(live[0]);
      if (faded[0] !== undefined)
        fading.add(faded[0]);
    }
    for (const id of [...named].sort()) {
      if (except.has(id) || this.store.row(id)?.kind === "self")
        continue;
      const credit = this.store.reinforce(id, input.day, TUNABLES2.MENTION_TIER);
      (credit.credited ? report.credited : report.refused).push(id);
      this.emit("schema.mention.named", id, {
        day: input.day,
        ref: input.ref,
        credited: credit.credited,
        creditReason: credit.reason
      });
    }
    for (const priorId of [...fading].sort()) {
      const out = this.revive(priorId, input);
      if (out === null)
        continue;
      if (out.born)
        report.revived.push(out.id);
      else if (out.reason === "existing")
        (out.reinforced ? report.credited : report.refused).push(out.id);
    }
    return report;
  }
  fadedHolders(term, removedIds) {
    const ids = this.faded.lookup(term);
    if (ids.length === 0)
      return [];
    const denied = removedIds();
    const byName = new Map;
    for (const id of ids) {
      const rec = this.meta.get(id);
      const row = this.store.row(id);
      if (rec === undefined || row === undefined || row.archived !== 1 || this.removed(id, row, denied)) {
        this.faded.unregister(id);
        continue;
      }
      const key = handleKey(rec.name ?? "");
      if (this.liveHolders(rec.name ?? "").some((l) => handleKey(this.meta.get(l)?.name ?? "") === key))
        continue;
      const prev = byName.get(key);
      if (prev === undefined || row.birth_day > prev.birth || row.birth_day === prev.birth && id > prev.id) {
        byName.set(key, { id, birth: row.birth_day });
      }
    }
    return [...byName.values()].map((v) => v.id).sort();
  }
  revive(priorId, input) {
    const rec = this.meta.get(priorId);
    const kind = this.store.row(priorId)?.kind;
    if (rec === undefined || kind === undefined || !isBirthKind(kind))
      return null;
    const name = rec.name ?? "";
    const aliases = rec.aliases ?? [];
    const out = this.settle(name, kind, { name, kind, source: [name, ...aliases].join(`
`), chunkRef: input.ref, aliases, day: input.day, ...howLinked(rec) }, hashText(handleKey(name)), false);
    this.emit("schema.mention.revived", out.id ?? priorId, {
      day: input.day,
      ref: input.ref,
      priorId,
      reason: out.reason
    });
    return out;
  }
  fadedNamed(name, except) {
    const key = handleKey(name);
    for (const [id, rec] of this.meta) {
      if (id === except || rec.role !== "entity")
        continue;
      if (handleKey(rec.name ?? "") !== key)
        continue;
      const row = this.store.row(id);
      if (row?.archived === 1 && row.archived_reason === TUNABLES2.FADE_REASON)
        return id;
    }
    return;
  }
  fadedElsewhere(id) {
    const row = this.store.row(id);
    if (row?.archived !== 1)
      return false;
    this.index.unregister(id);
    const rec = this.meta.get(id);
    if (rec !== undefined && row.archived_reason === TUNABLES2.FADE_REASON) {
      this.faded.register(id, rec.name ?? "", rec.aliases ?? []);
    }
    return true;
  }
  nearCollisions(name) {
    const out = [];
    for (const [id, rec] of this.meta) {
      if (rec.role !== "entity")
        continue;
      if (!this.index.has(id))
        continue;
      const terms = [rec.name ?? "", ...rec.aliases ?? []];
      if (terms.some((t) => collision(name, t) === "near") && !this.fadedElsewhere(id))
        out.push(id);
    }
    return out.sort();
  }
  reMention(id, input, nameHash) {
    const credit = this.store.reinforce(id, input.day, TUNABLES2.MENTION_TIER);
    this.emit("schema.mention.existing", id, {
      nameHash,
      day: input.day,
      credited: credit.credited,
      creditReason: credit.reason
    });
    return {
      ok: true,
      reason: "existing",
      id,
      born: false,
      collidedWith: [],
      droppedAliases: [],
      keptAliases: this.index.termsFor(id)?.aliases ?? [],
      reinforced: credit.credited
    };
  }
  birth(name, kind, input, nameHash) {
    const gated = gateAliases(input.aliases, input.source);
    const dropped = gated.dropped.map((d) => ({ index: d.index, reason: d.reason }));
    const kept = [];
    keptIndices(input.aliases, gated.dropped).forEach((declaredIndex, i) => {
      const alias = gated.kept[i];
      if (alias === undefined)
        return;
      if (this.index.lookup(alias).length > 0) {
        dropped.push({ index: declaredIndex, reason: "alias-resolves-elsewhere" });
        return;
      }
      kept.push(alias);
    });
    for (const d of dropped) {
      this.emit("schema.alias.dropped", input.chunkRef, { index: d.index, reason: d.reason });
    }
    const seam = clampSalienceAtSeam({ novelty: null, ...ZERO_DIMS }, null);
    const id = this.store.putUnless({
      type: "schema",
      kind,
      title: name,
      body: stubBody(name, kept, input.day),
      meta: { role: "entity", name, aliases: kept, ...howLinked(input) },
      salience: seam.salience,
      physics: { birthDay: input.day, lastUsedDay: input.day }
    }, () => this.heldUnseen(name, kept));
    if (id === null) {
      this.adopt();
      this.emit("schema.birth.raced", input.chunkRef, { nameHash, kind, day: input.day });
      return this.settle(name, kind, input, nameHash, false);
    }
    this.remember(id, { role: "entity", name, aliases: kept, ...howLinked(input) });
    this.index.register(id, name, kept);
    this.birthsPerChunk.set(input.chunkRef, (this.birthsPerChunk.get(input.chunkRef) ?? 0) + 1);
    const lookedBack = this.linkNamingMemories(id, input.liveOnly === true);
    if (input.liveOnly === true && lookedBack !== null)
      this.store.setMeta(`${RELINKED_PREFIX}${id}`, String(input.day));
    const priorlyFaded = this.fadedNamed(name, id);
    if (priorlyFaded !== undefined) {
      this.emit("schema.birth.after-fade", id, { nameHash, priorId: priorlyFaded, day: input.day });
    }
    this.emit("schema.birth", id, {
      nameHash,
      kind,
      day: input.day,
      aliases: kept.length,
      aliasesDropped: dropped.length,
      chunkRef: input.chunkRef
    });
    return {
      ok: true,
      reason: "born",
      id,
      born: true,
      collidedWith: [],
      droppedAliases: dropped,
      keptAliases: kept,
      reinforced: false
    };
  }
  addAliases(id, aliases, source, day) {
    const rec = this.meta.get(id);
    if (rec === undefined || rec.role !== "entity") {
      this.emit("schema.alias.refused", id, { reason: "entity-unknown" });
      return { ok: false, reason: "entity-unknown", kept: [], dropped: [] };
    }
    const gated = gateAliases(aliases, source);
    const dropped = gated.dropped.map((d) => ({ index: d.index, reason: d.reason }));
    const existing = rec.aliases ?? [];
    const kept = [...existing];
    keptIndices(aliases, gated.dropped).forEach((declaredIndex, i) => {
      const alias = gated.kept[i];
      if (alias === undefined)
        return;
      if (this.index.lookup(alias).filter((o) => o !== id).length > 0) {
        dropped.push({ index: declaredIndex, reason: "alias-resolves-elsewhere" });
        return;
      }
      if (!kept.some((k) => handleKey(k) === handleKey(alias)))
        kept.push(alias);
    });
    const next = { role: "entity", name: rec.name ?? "", aliases: kept, ...howLinked(rec) };
    this.store.revise(id, { meta: { role: "entity", name: next.name, aliases: kept, ...howLinked(rec) }, reason: "alias-op" });
    this.meta.set(id, next);
    this.index.register(id, next.name ?? "", kept);
    for (const d of dropped) {
      this.emit("schema.alias.dropped", id, { index: d.index, reason: d.reason });
    }
    this.emit("schema.alias.registered", id, { kept: kept.length, dropped: dropped.length, day });
    return { ok: true, reason: "registered", kept, dropped };
  }
  ensureSelfSubject() {
    const id = this.store.ensureSelfSubject();
    const row = this.store.row(id);
    if (row !== undefined) {
      const rec = toMetaRecord(readProseWalking(this.store, id, row).meta);
      if (rec !== null) {
        this.remember(id, rec);
        this.faded.unregister(id);
        this.index.register(id, rec.name ?? "", rec.aliases ?? []);
      }
    }
    return id;
  }
  addBelief(input) {
    const entity = this.requireEntity(input.entityId);
    if (entity.problem !== null) {
      this.emit("schema.belief.refused", input.entityId, { reason: entity.problem });
      return { ok: false, reason: entity.problem, id: null };
    }
    const statement = input.statement.trim();
    if (statement.length === 0) {
      this.emit("schema.belief.refused", input.entityId, { reason: "statement-empty" });
      return { ok: false, reason: "statement-empty", id: null };
    }
    const migrated = input.birthRoute === "migrated";
    if (migrated !== (input.channel === "migrated")) {
      this.emit("schema.belief.refused", input.entityId, { reason: "route-channel-mismatch" });
      return { ok: false, reason: "route-channel-mismatch", id: null };
    }
    const ceiling = TUNABLES.BELIEF_BIRTH_CEILING;
    const dims = input.dimensions;
    const put = this.mintElement({
      role: "belief",
      entityId: input.entityId,
      kind: entity.row.kind,
      body: statement,
      day: input.day,
      ...migrated ? { dimensions: dims, claimedSalience: input.claimedSalience ?? null } : {
        dimensions: dims === undefined ? undefined : { relevance: Math.min(ceiling, dims.relevance), emotional: 0, predictive: Math.min(ceiling, dims.predictive) },
        claimedSalience: input.claimedSalience ?? (dims === undefined ? ceiling : null),
        ceiling
      },
      ...input.channel === undefined ? {} : { channel: input.channel },
      protectedFlag: input.protected === true,
      meta: { groundedIn: [...input.groundedIn ?? []], ...input.fromCandidate === undefined ? {} : { fromCandidate: input.fromCandidate } },
      birthRoute: input.birthRoute,
      ...input.about === undefined ? {} : { about: input.about }
    });
    this.emit("schema.belief.added", put, {
      entityId: input.entityId,
      kind: entity.row.kind,
      day: input.day,
      protected: input.protected === true,
      route: input.birthRoute
    });
    return { ok: true, reason: "added", id: put };
  }
  fileSupport(input) {
    const refuse = (reason, beliefId2) => {
      this.emit("schema.support.refused", beliefId2 ?? input.beliefId, { reason, memoryId: input.memoryId, day: input.day });
      return { ok: false, reason, beliefId: beliefId2, route: null, weight: 0 };
    };
    let beliefId;
    try {
      beliefId = this.store.resolve(input.beliefId);
    } catch {
      return refuse("belief-unknown", null);
    }
    if (!this.meta.has(beliefId))
      this.learn(beliefId);
    const rec = this.meta.get(beliefId);
    const belief = this.store.row(beliefId);
    if (rec === undefined || rec.role !== "belief" || belief === undefined)
      return refuse("belief-unknown", beliefId);
    if (belief.archived === 1)
      return refuse("belief-archived", beliefId);
    if (input.memoryId === beliefId || input.memoryId === input.beliefId)
      return refuse("memory-is-the-belief", beliefId);
    if (input.stance !== "support" && input.stance !== "contrary")
      return refuse("stance-unknown", beliefId);
    const memory = this.store.row(input.memoryId);
    if (memory === undefined || this.removed(input.memoryId, memory))
      return refuse("memory-unknown", beliefId);
    const asked = input.route ?? "found";
    if (!SUPPORT_ROUTES.includes(asked))
      return refuse("route-unknown", beliefId);
    let route = asked;
    let note;
    if (route === "link") {
      if (!this.meta.has(input.memoryId))
        this.learn(input.memoryId);
      const other = this.meta.get(input.memoryId);
      if (other === undefined || other.role !== "belief" || memory.archived === 1 || memory.superseded_by !== null) {
        return refuse("link-not-a-belief", beliefId);
      }
      if (strength(this.store.physicsOf(input.memoryId), input.day) < TUNABLES.SUPPORT_LINK_FLOOR) {
        return refuse("link-too-weak", beliefId);
      }
    } else {
      if (memory.type !== "memory" && memory.type !== "episode" || NOT_LIVED_SOURCES.has(memory.source ?? "")) {
        return refuse("not-lived", beliefId);
      }
      if (isReaderHostRow(memory))
        return refuse("reader-self-note", beliefId);
      const read = memory.said_by === "owner" ? "testimony" : memory.said_by === "self" ? "choice" : null;
      if (read !== null && read !== route) {
        if (route !== "found")
          note = `filed as ${read}: the memory was said by ${memory.said_by === "owner" ? "the owner" : "me"}`;
        route = read;
      } else if (read === null && (route === "testimony" || route === "choice")) {
        note = `filed as found: ${route} is read off the memory's said_by, and it has none`;
        route = "found";
      }
      if (route === "use" && this.aboutMe(belief, rec))
        return refuse("use-not-about-me", beliefId);
    }
    const filed = this.store.fileSupport({
      beliefId,
      memoryId: input.memoryId,
      stance: input.stance,
      route,
      day: input.day,
      weight: supportRouteWeight(route)
    });
    if (!filed) {
      this.emit("schema.support.counted-before", beliefId, { memoryId: input.memoryId, day: input.day });
      return { ok: false, reason: "already-counted", beliefId, route: null, weight: 0 };
    }
    const weight = this.store.supportOf(beliefId).find((r) => r.memoryId === input.memoryId)?.weight ?? 0;
    this.emit("schema.support.filed", beliefId, { memoryId: input.memoryId, stance: input.stance, route, weight, day: input.day, ...input.via === undefined ? {} : { via: input.via } });
    const out = { ok: true, reason: "filed", beliefId, route, weight, ...note === undefined ? {} : { note } };
    if (input.stance === "contrary") {
      return { ...out, revision: this.challengeBelief({ updates: beliefId, challengerId: input.memoryId, day: input.day, weight }) };
    }
    return out;
  }
  aboutMeBelief(id) {
    if (!this.meta.has(id))
      this.learn(id);
    const rec = this.meta.get(id);
    const row = this.store.row(id);
    if (rec === undefined || rec.role !== "belief" || row === undefined)
      return false;
    return this.aboutMe(row, rec);
  }
  beliefsNamedIn(text, day) {
    if (text.trim().length === 0)
      return [];
    const subjects = new Set(this.subjectsIn(text));
    let topics = [];
    try {
      topics = topicsNamedIn(text, this.store.topicCards());
    } catch {
      topics = [];
    }
    for (const id of topics)
      subjects.add(id);
    const self = this.store.selfSubject();
    if (self !== null)
      subjects.delete(self);
    const out = [];
    if (subjects.size === 0)
      return out;
    try {
      this.catchUp();
    } catch {
      return out;
    }
    for (const id of [...subjects].sort()) {
      try {
        const row = this.store.row(id);
        if (row === undefined || row.archived === 1 || this.removed(id, row))
          continue;
        const standing = this.standingOf(this.beliefsKnown(id), day);
        if (standing.length === 0)
          continue;
        const name = this.subjectName(id, row);
        for (const b of standing)
          out.push({ id: b.id, subject: name, statement: b.statement, strength: b.strength, support: b.support, contested: b.contested });
      } catch {}
    }
    return out;
  }
  subjectName(id, row) {
    const rec = this.meta.get(id);
    if (rec?.name !== undefined && rec.name.trim().length > 0)
      return rec.name.trim();
    try {
      const meta = this.store.readProse(id).meta;
      if (typeof meta["topic"] === "string" && meta["topic"].trim().length > 0)
        return meta["topic"].trim();
    } catch {}
    return (row.title ?? "").trim();
  }
  tagPartnersOf(ids, opts) {
    return tagPartners(this.store, ids, opts);
  }
  aboutMe(belief, rec) {
    if (belief.about === "me" || belief.about === "us")
      return true;
    const subject = rec.entityId === undefined ? undefined : this.store.row(rec.entityId);
    return subject !== undefined && (subject.subject_kind === "self" || subject.kind === "self");
  }
  addCurrentState(input) {
    const entity = this.requireEntity(input.entityId);
    if (entity.problem !== null) {
      this.emit("schema.placement.refused", input.entityId, { reason: entity.problem });
      return { ok: false, reason: entity.problem, id: null, belongsOn: null };
    }
    if (entity.row.kind === "self") {
      const reason = "status-on-identity-refused";
      this.emit("schema.placement.refused", input.entityId, {
        reason,
        day: input.day,
        statementHash: hashText(input.statement)
      });
      return { ok: false, reason, id: null, belongsOn: [...BIRTH_KINDS] };
    }
    const statement = input.statement.trim();
    if (statement.length === 0) {
      this.emit("schema.placement.refused", input.entityId, { reason: "statement-empty" });
      return { ok: false, reason: "statement-empty", id: null, belongsOn: null };
    }
    const statedOn = input.statedOn ?? this.store.today();
    const id = this.mintElement({
      role: "current-state",
      entityId: input.entityId,
      kind: entity.row.kind,
      body: statement,
      day: input.day,
      dimensions: input.dimensions,
      claimedSalience: input.claimedSalience ?? null,
      ...input.channel === undefined ? {} : { channel: input.channel },
      protectedFlag: false,
      happenedOn: statedOn,
      meta: { statedOn, statedOnDay: input.day }
    });
    this.emit("schema.state.placed", id, {
      entityId: input.entityId,
      kind: entity.row.kind,
      day: input.day,
      statedOn
    });
    return { ok: true, reason: "placed", id, belongsOn: null };
  }
  requireEntity(id) {
    if (!this.meta.has(id))
      this.learn(id);
    const rec = this.meta.get(id);
    const row = this.store.row(id);
    if (rec === undefined || rec.role !== "entity" || row === undefined) {
      return { problem: "entity-unknown", row: row ?? {} };
    }
    if (row.archived === 1)
      return { problem: "entity-archived", row };
    return { problem: null, row };
  }
  mintElement(spec) {
    const channel = spec.channel ?? "authored";
    let salience;
    if (spec.salience !== undefined) {
      salience = spec.salience;
    } else {
      const seam = clampSalienceAtSeam({ novelty: null, ...spec.dimensions ?? ZERO_DIMS }, spec.claimedSalience, Math.min(channel === "fallback" ? TUNABLES.SWEEP_CLAIM_CEILING : 1, spec.ceiling ?? 1));
      if (seam.event !== null) {
        this.emit("salience.lifted", spec.entityId, {
          computed: seam.event.computed,
          claimed: seam.event.claimed,
          applied: seam.event.applied,
          ceiling: seam.event.ceiling,
          capped: seam.event.capped
        });
      }
      salience = seam.salience;
    }
    const meta = {
      role: spec.role,
      entityId: spec.entityId,
      ...spec.meta ?? {}
    };
    const put = {
      type: "schema",
      kind: spec.kind,
      body: redactSecrets(spec.body),
      meta,
      salience,
      physics: {
        birthDay: spec.day,
        lastUsedDay: spec.day,
        protected: spec.protectedFlag,
        ...spec.seed ?? {}
      },
      ...spec.channel === undefined ? {} : { source: spec.channel },
      ...spec.birthRoute === undefined ? {} : { birthRoute: spec.birthRoute },
      ...spec.about === undefined ? {} : { about: spec.about, aboutBy: "writer" }
    };
    if (spec.happenedOn !== undefined)
      put.happenedOn = spec.happenedOn;
    const id = this.store.put(put);
    const rec = { role: spec.role, entityId: spec.entityId };
    if (spec.meta?.["statedOn"] !== undefined)
      rec.statedOn = spec.meta["statedOn"];
    if (spec.meta?.["statedOnDay"] !== undefined) {
      rec.statedOnDay = spec.meta["statedOnDay"];
    }
    this.remember(id, rec);
    return id;
  }
  challengeBelief(input) {
    const refuse = (reason, targetId2) => {
      this.emit("schema.revision.refused", targetId2 ?? input.updates, {
        reason,
        challengerId: input.challengerId,
        day: input.day
      });
      return {
        verdict: "hold",
        reason,
        credited: false,
        targetId: targetId2,
        retargeted: false,
        successorId: null,
        force: 0,
        pressureBefore: 0,
        pressureAfter: 0,
        bar: 0,
        increment: null
      };
    };
    if (input.updates.trim().length === 0)
      return refuse("no-declared-target", null);
    let targetId;
    try {
      targetId = this.store.resolve(input.updates);
    } catch {
      return refuse("target-unresolvable", null);
    }
    const retargeted = targetId !== input.updates;
    if (retargeted) {
      this.emit("schema.revision.retargeted", targetId, {
        declared: input.updates,
        day: input.day
      });
    }
    if (!this.meta.has(targetId))
      this.learn(targetId);
    const rec = this.meta.get(targetId);
    if (rec === undefined || rec.role !== "belief")
      return refuse("target-not-a-belief", targetId);
    const row = this.store.row(targetId);
    if (row === undefined)
      return refuse("target-unresolvable", targetId);
    if (row.archived === 1)
      return refuse("target-archived", targetId);
    const target = this.store.physicsOf(targetId);
    if (target.protected)
      return refuse("protected-refuses-revision", targetId);
    const challengerRow = this.store.row(input.challengerId);
    if (challengerRow === undefined)
      return refuse("challenger-unknown", targetId);
    const challenger = this.store.physicsOf(input.challengerId);
    const creditedToday = target.belief === true && target.lastChallengedDay === input.day ? this.creditedOn(targetId, input.day) : undefined;
    const outcome = applyChallenge(targetId, target, { id: input.challengerId, declaredUpdates: targetId, physics: challenger, ...input.weight === undefined ? {} : { weight: input.weight } }, input.day, undefined, creditedToday === undefined ? {} : { creditedToday });
    let increment = null;
    if (outcome.credited) {
      this.store.updatePhysics(targetId, outcome.next);
      const log = outcome.log;
      if (log !== null) {
        increment = {
          event: "revision.pressure",
          targetId,
          day: log.day,
          challengerId: log.challengerId,
          force: log.force,
          pressureAfter: log.pressureAfter,
          bar: log.bar
        };
        this.increments.push(increment);
        this.store.appendEvent({
          name: "revision.pressure",
          day: log.day,
          ref: targetId,
          dedupKey: `revision.pressure:${targetId}:${log.day}:${log.challengerId}`,
          payload: {
            targetId,
            day: log.day,
            challengerId: log.challengerId,
            force: log.force,
            pressureAfter: log.pressureAfter,
            bar: log.bar
          }
        });
        this.emit("revision.pressure", targetId, {
          day: log.day,
          challengerId: log.challengerId,
          force: log.force,
          pressureAfter: log.pressureAfter,
          bar: log.bar
        });
      }
    }
    let successorId = null;
    if (outcome.verdict === "revise" && target.belief === true) {
      this.contest(targetId, input, outcome.pressureAfter, outcome.bar);
      return {
        verdict: "hold",
        reason: "contested",
        credited: outcome.credited,
        targetId,
        retargeted,
        successorId: null,
        force: outcome.force,
        pressureBefore: outcome.pressureBefore,
        pressureAfter: outcome.pressureAfter,
        bar: outcome.bar,
        increment,
        contested: true
      };
    }
    if (outcome.verdict === "revise") {
      successorId = this.supersedeBelief(targetId, rec, row, input, challenger);
    }
    return {
      verdict: outcome.verdict,
      reason: outcome.reason,
      credited: outcome.credited,
      targetId,
      retargeted,
      successorId,
      force: outcome.force,
      pressureBefore: outcome.pressureBefore,
      pressureAfter: outcome.pressureAfter,
      bar: outcome.bar,
      increment
    };
  }
  contest(id, input, pressure, bar) {
    let already = false;
    try {
      already = this.store.readProse(id).meta["contested"] !== undefined;
    } catch {
      already = false;
    }
    if (already) {
      this.emit("schema.belief.contested.again", id, { day: input.day, challengerId: input.challengerId, pressure, bar });
      return;
    }
    const p = this.store.physicsOf(id);
    const factor = TUNABLES.BELIEF_CONTESTED_FADE;
    this.store.updatePhysics(id, { fade: fadeOf(p) * factor, pressure: 0, lastChallengedDay: input.day });
    const contested = { day: input.day, by: input.challengerId, pressure, bar, fade: factor };
    this.store.revise(id, { meta: { contested }, reason: "belief-contested" });
    this.store.appendEvent({
      name: "belief.contested",
      day: input.day,
      ref: id,
      dedupKey: `belief.contested:${id}:${String(input.day)}`,
      payload: { beliefId: id, ...contested }
    });
    this.emit("schema.belief.contested", id, { day: input.day, challengerId: input.challengerId, pressure, bar });
  }
  creditedOn(id, day) {
    let total = 0;
    for (const e of this.store.eventLog({ name: "revision.pressure", ref: id })) {
      if (e.day !== day || e.payload === null)
        continue;
      try {
        const f = JSON.parse(e.payload).force;
        if (typeof f === "number" && Number.isFinite(f))
          total += f;
      } catch {}
    }
    return total;
  }
  supersedeBelief(targetId, rec, row, input, challenger) {
    const entityId = rec.entityId ?? "";
    const successorId = this.supersedeElement({
      targetId,
      row,
      role: "belief",
      entityId,
      input,
      challenger,
      reason: TUNABLES2.REVISED_REASON,
      indexRec: { role: "belief", entityId }
    });
    this.emit("schema.belief.revised", successorId, {
      predecessorId: targetId,
      entityId,
      day: input.day
    });
    return successorId;
  }
  replaceCurrentState(input) {
    const refuse = (reason, targetId2) => {
      this.emit("schema.state.replace.refused", targetId2 ?? undefined, {
        reason,
        challengerId: input.challengerId,
        day: input.day
      });
      return { ok: false, reason, targetId: targetId2, retargeted: false, successorId: null };
    };
    if (input.updates.trim().length === 0)
      return refuse("no-declared-target", null);
    let targetId;
    try {
      targetId = this.store.resolve(input.updates);
    } catch {
      return refuse("target-unresolvable", null);
    }
    const retargeted = targetId !== input.updates;
    if (retargeted) {
      this.emit("schema.revision.retargeted", targetId, {
        declared: input.updates,
        day: input.day
      });
    }
    const rec = this.meta.get(targetId);
    if (rec === undefined || rec.role !== "current-state") {
      return refuse("target-not-current-state", targetId);
    }
    const row = this.store.row(targetId);
    if (row === undefined)
      return refuse("target-unresolvable", targetId);
    if (row.archived === 1)
      return refuse("target-archived", targetId);
    if (this.store.physicsOf(targetId).protected) {
      return refuse("protected-refuses-revision", targetId);
    }
    if (this.store.row(input.challengerId) === undefined) {
      return refuse("challenger-unknown", targetId);
    }
    const challenger = this.store.physicsOf(input.challengerId);
    const entityId = rec.entityId ?? "";
    const statedOn = this.store.today();
    const successorId = this.supersedeElement({
      targetId,
      row,
      role: "current-state",
      entityId,
      input,
      challenger,
      reason: TUNABLES2.REPLACED_REASON,
      meta: { statedOn, statedOnDay: input.day },
      happenedOn: statedOn,
      indexRec: { role: "current-state", entityId, statedOn, statedOnDay: input.day }
    });
    this.emit("schema.state.replaced", successorId, {
      predecessorId: targetId,
      entityId,
      day: input.day,
      statedOn
    });
    return { ok: true, reason: "replaced", targetId, retargeted, successorId };
  }
  supersedeElement(spec) {
    const { targetId, input } = spec;
    const statement = (input.statement ?? this.store.readProse(input.challengerId).body).trim();
    const seed = successorSeed(this.store.physicsOf(targetId));
    const put = {
      type: "schema",
      kind: spec.row.kind,
      body: statement,
      meta: {
        role: spec.role,
        entityId: spec.entityId,
        revisedFrom: targetId,
        groundedIn: [input.challengerId],
        ...spec.meta ?? {}
      },
      salience: spec.challenger.salience,
      ...spec.role === "belief" ? { birthRoute: "migrated" } : {},
      physics: { birthDay: input.day, lastUsedDay: input.day, ...seed },
      source: "accommodation",
      origin: { ref: input.challengerId }
    };
    if (spec.happenedOn !== undefined)
      put.happenedOn = spec.happenedOn;
    const successorId = this.store.supersede(targetId, put, spec.reason);
    this.remember(successorId, spec.indexRec);
    if (this.retarget !== undefined) {
      try {
        this.retarget(targetId, successorId, input.day);
        this.emit("schema.edges.retargeted", targetId, { successorId, day: input.day });
      } catch (err) {
        this.emit("schema.edges.retarget.failed", targetId, {
          successorId,
          day: input.day,
          error: err instanceof Error ? err.name : "UNKNOWN"
        });
      }
    }
    const record = supersedeRecord(targetId, successorId, input.day);
    this.emit("memory.superseded", targetId, {
      successorId,
      day: record.day,
      resolvableUntilDay: record.resolvableUntilDay
    });
    return successorId;
  }
  fadeVerdict(id, day, date = this.store.today()) {
    const row = this.store.row(id);
    const rec = this.meta.get(id);
    if (row === undefined || rec === undefined || rec.role !== "entity") {
      return {
        fade: false,
        reason: "not-an-entity",
        blockedBy: ["not-an-entity"],
        strength: 0,
        band: "episodic",
        dwellDays: 0,
        attached: 0,
        livedFloorDays: 0,
        calendarDays: 0,
        calendarSource: "lived-days",
        calendarFloorDays: 0
      };
    }
    const p = this.store.physicsOf(id);
    const floors = fadeFloors(row.kind);
    const calendar = this.calendarDaysSinceUse(id, row, p, day, date);
    if (row.archived === 1) {
      return {
        fade: false,
        reason: "already-archived",
        blockedBy: ["already-archived"],
        strength: strength(p, day),
        band: band(p, day),
        dwellDays: day - p.lastUsedDay,
        attached: this.liveElementIds(id).length,
        livedFloorDays: floors.lived,
        calendarDays: calendar.days,
        calendarSource: calendar.source,
        calendarFloorDays: floors.calendar
      };
    }
    const v = pruneVerdict(p, day, { inLiveRevisionChain: false });
    const attached = this.liveElementIds(id).length;
    const blockedBy = v.blockedBy.filter((r) => r !== "prunable");
    if (attached > 0)
      blockedBy.push("has-live-attached-elements");
    if (row.kind === "self")
      blockedBy.push("identity-core");
    if (v.dwellDays >= TUNABLES.D_FLOOR_DAYS && v.dwellDays < floors.lived) {
      blockedBy.push("kind-dwell-too-short");
    }
    if (calendar.days < floors.calendar)
      blockedBy.push("calendar-floor-not-passed");
    return {
      fade: blockedBy.length === 0,
      reason: blockedBy[0] ?? "faded",
      blockedBy,
      strength: v.strength,
      band: v.band,
      dwellDays: v.dwellDays,
      attached,
      livedFloorDays: floors.lived,
      calendarDays: calendar.days,
      calendarSource: calendar.source,
      calendarFloorDays: floors.calendar
    };
  }
  calendarDaysSinceUse(id, row, p, day, date) {
    let best = {
      days: Math.max(0, day - p.lastUsedDay),
      source: "lived-days"
    };
    const consider = (from, source) => {
      const d = calendarDaysBetween(from, date);
      if (d !== null && d > best.days)
        best = { days: d, source };
    };
    if (p.lastUsedDay === row.birth_day)
      consider(row.learned_on, "birth-date");
    const anchor = this.fadeAnchor(id);
    if (anchor !== null && anchor.day >= p.lastUsedDay)
      consider(anchor.date, "anchor");
    return best;
  }
  fadeAnchor(id) {
    const raw = this.store.getMeta(`${TUNABLES2.FADE_ANCHOR_PREFIX}${id}`);
    if (raw === undefined)
      return null;
    try {
      const v = JSON.parse(raw);
      if (typeof v.day !== "number" || typeof v.date !== "string")
        return null;
      return { day: v.day, date: v.date };
    } catch {
      return null;
    }
  }
  fadeSweep(day, opts = {}) {
    const date = opts.date ?? this.store.today();
    const dryRun = opts.dryRun === true;
    const limit = opts.limit ?? Number.POSITIVE_INFINITY;
    const faded = [];
    const blocked = {};
    const anchors = [];
    let examined = 0;
    let skippedForLimit = 0;
    for (const [id, rec] of this.meta) {
      if (rec.role !== "entity")
        continue;
      const row = this.store.row(id);
      if (row === undefined || row.archived === 1)
        continue;
      if (examined >= limit) {
        skippedForLimit += 1;
        continue;
      }
      examined += 1;
      const v = this.fadeVerdict(id, day, date);
      if (!v.fade) {
        for (const r of v.blockedBy)
          blocked[r] = (blocked[r] ?? 0) + 1;
        const anchor = this.fadeAnchor(id);
        if (anchor === null || anchor.day < row.last_used_day) {
          anchors.push([`${TUNABLES2.FADE_ANCHOR_PREFIX}${id}`, JSON.stringify({ day, date })]);
        }
        continue;
      }
      faded.push(id);
      if (dryRun)
        continue;
      this.store.archive(id, TUNABLES2.FADE_REASON);
      this.index.unregister(id);
      this.faded.register(id, rec.name ?? "", rec.aliases ?? []);
      this.emit("schema.faded", id, {
        day,
        kind: row.kind,
        strength: v.strength,
        dwellDays: v.dwellDays,
        calendarDays: v.calendarDays,
        birthDay: row.birth_day
      });
    }
    if (!dryRun && anchors.length > 0)
      this.store.setMetaMany(anchors);
    const anchored = dryRun ? 0 : anchors.length;
    this.emit("schema.fade.sweep", undefined, {
      day,
      examined,
      faded: faded.length,
      anchored,
      dryRun
    });
    return { day, date, dryRun, examined, faded, blocked, anchored, skippedForLimit };
  }
  mergeTwinCards(day, opts = {}) {
    const dryRun = opts.dryRun === true;
    if (!TUNABLES2.TWINS_MERGE)
      return { ran: false, dryRun, groups: 0, merged: [], skipped: {}, linked: 0 };
    const prior = this.twinPlan();
    if (prior !== null)
      return this.finishTwins(prior, day, dryRun, { groups: 0, skipped: {} });
    this.adopt();
    this.catchUp();
    const groups = new Map;
    for (const [id, rec] of this.meta) {
      if (rec.role !== "entity")
        continue;
      const key = (rec.name ?? "").trim().replace(/\s+/g, " ").toLowerCase();
      if (key.length === 0)
        continue;
      const row = this.store.row(id);
      if (row === undefined || row.archived === 1 || row.body === "" || rowTombstoned(row))
        continue;
      groups.set(key, [...groups.get(key) ?? [], { id, row, rec }]);
    }
    const merged = [];
    const skipped = {};
    const skip = (why) => {
      skipped[why] = (skipped[why] ?? 0) + 1;
    };
    let found = 0;
    for (const cards of groups.values()) {
      if (cards.length < 2)
        continue;
      found += 1;
      if (cards.length > 2) {
        skip("not-a-pair");
        continue;
      }
      const [keep, gone] = [...cards].sort((a, b) => (a.row.created_at ?? 0) - (b.row.created_at ?? 0) || (a.id < b.id ? -1 : 1));
      const blocked = this.twinBlocker(keep.id, gone.id);
      if (blocked !== null)
        skip(blocked);
      else
        merged.push({ keep: keep.id, gone: gone.id, name: keep.rec.name ?? "" });
    }
    if (dryRun)
      return this.finishTwins(merged, day, true, { groups: found, skipped });
    const plan = JSON.stringify({ at: this.store.now(), date: this.store.today(), day, merged: merged.map((m) => ({ keep: m.keep, gone: m.gone, name: m.name })), skipped });
    this.store.updateMeta(TWINS_MERGED_KEY, (cur) => cur === undefined ? plan : undefined);
    return this.finishTwins(this.twinPlan() ?? merged, day, false, { groups: found, skipped });
  }
  retireTitleCards(day, opts = {}) {
    const dryRun = opts.dryRun === true;
    const retired = [];
    const kept = {};
    this.adopt();
    let read;
    const texts = () => {
      if (read === undefined) {
        const denied = new Set(this.store.deniedIds());
        read = this.store.liveMemoryTexts().filter((m) => !denied.has(m.id)).map((m) => {
          const text = `${m.title ?? ""}
${m.body}`;
          return { text, lower: text.toLowerCase(), day: m.day };
        });
      }
      return read;
    };
    for (const [id, rec] of [...this.meta]) {
      const name = rec.name ?? "";
      if (rec.role !== "entity" || !endsInTitle(name) && fromItsTitle(name) === null)
        continue;
      const row = this.store.row(id);
      if (row === undefined || row.archived === 1 || this.removed(id, row))
        continue;
      this.catchUp();
      const why = row.protected === 1 || row.kind === "self" ? "protected" : !this.strayTitle(id, name, texts) ? "nickname" : (rec.aliases ?? []).some((a) => !endsInTitle(a)) ? "has-aliases" : this.liveElementIds(id).length > 0 ? "has-beliefs" : this.store.foldersOfProject(id).length > 0 ? "has-folders" : null;
      if (why !== null) {
        kept[why] = (kept[why] ?? 0) + 1;
        continue;
      }
      if (!dryRun) {
        try {
          this.store.archive(id, TUNABLES2.TITLE_REASON);
        } catch {
          continue;
        }
        this.index.unregister(id);
        this.emit("schema.title.retired", id, { day });
      }
      retired.push(id);
    }
    return { dryRun, retired, kept };
  }
  strayTitle(cardId, name, texts) {
    const person = fromItsTitle(name);
    if (person !== null) {
      const whole = nameRegex(name, "giu");
      const surname = person.split(/\s+/u).at(-1).toLowerCase();
      const days = new Set;
      let alone = 0;
      for (const m of texts()) {
        if (!m.lower.includes(surname) || !occursAsName(m.text.replace(whole, " "), person))
          continue;
        alone += 1;
        days.add(m.day);
        if (alone >= TUNABLES2.BIRTH_TALLY.MIN_MEMORIES && days.size >= TUNABLES2.BIRTH_TALLY.MIN_DAYS)
          return true;
      }
      return false;
    }
    let said = 0;
    let titled = 0;
    for (const m of this.store.memoriesNaming(cardId)) {
      const row = this.store.row(m);
      if (row === undefined)
        continue;
      said += 1;
      if (saysOnlyTitled(`${row.title ?? ""}
${row.body}`, name))
        titled += 1;
    }
    return 2 * titled > said;
  }
  titleTag(tag, memories) {
    if (!endsInTitle(tag, true))
      return false;
    const title = tag.trim().replace(/\p{L}+(?=\.?$)/u, (w) => `${w.charAt(0).toUpperCase()}${w.slice(1).toLowerCase()}`);
    const titled = memories.filter((id) => {
      const row = this.store.row(id);
      return row !== undefined && saysTitledName(`${row.title ?? ""}
${row.body}`, title);
    });
    return 2 * titled.length > memories.length;
  }
  twinPlan() {
    const raw = this.store.getMeta(TWINS_MERGED_KEY);
    if (raw === undefined)
      return null;
    try {
      const rec = JSON.parse(raw);
      const list = Array.isArray(rec.merged) ? rec.merged : [];
      return list.flatMap((m) => typeof m["keep"] === "string" && typeof m["gone"] === "string" && m["dropped"] === undefined ? [{ keep: m["keep"], gone: m["gone"], name: typeof m["name"] === "string" ? m["name"] : "" }] : []);
    } catch {
      return [];
    }
  }
  twinBlocker(keepId, goneId) {
    const keep = this.store.row(keepId);
    const gone = this.store.row(goneId);
    if (keep === undefined || keep.archived === 1 || keep.body === "" || rowTombstoned(keep))
      return "keeper-gone";
    if (gone === undefined || rowTombstoned(gone))
      return "twin-gone";
    const same = (a, b) => {
      const x = [...new Set(a)].sort();
      const y = [...new Set(b)].sort();
      return x.length === y.length && x.every((v, i) => v === y[i]);
    };
    if (keep.protected === 1 || gone.protected === 1 || keep.kind === "self" || gone.kind === "self")
      return "protected";
    if (keep.kind !== gone.kind || (keep.subject_kind ?? null) !== (gone.subject_kind ?? null))
      return "kinds-differ";
    if (!same(this.meta.get(keepId)?.aliases ?? [], this.meta.get(goneId)?.aliases ?? []))
      return "aliases-differ";
    if (this.liveElementIds(keepId).length > 0 || this.liveElementIds(goneId).length > 0)
      return "has-beliefs";
    if (this.store.foldersOfProject(keepId).length > 0 || this.store.foldersOfProject(goneId).length > 0)
      return "has-folders";
    if (!same(this.store.memoriesNaming(keepId, { archived: true }), this.store.memoriesNaming(goneId, { archived: true })))
      return "links-differ";
    return null;
  }
  finishTwins(plan, day, dryRun, found) {
    const undone = (gone) => {
      try {
        return typeof JSON.parse(this.store.getMeta(`${TWIN_PREFIX}${gone}`) ?? "{}")["undone"] === "string";
      } catch {
        return false;
      }
    };
    const merged = (m) => this.store.row(m.gone)?.archived_reason === TUNABLES2.TWIN_REASON && !undone(m.gone);
    let todo = plan.filter((m) => this.store.row(m.gone)?.archived === 0 && !undone(m.gone));
    const unrecorded = plan.filter((m) => this.store.row(m.gone)?.archived_reason === TUNABLES2.TWIN_REASON && this.store.getMeta(`${TWIN_PREFIX}${m.gone}`) === undefined);
    const lookedBack = (() => {
      try {
        const rec = JSON.parse(this.store.getMeta(TWINS_MERGED_KEY) ?? "{}");
        return rec["linked"] !== undefined && rec["lookBackOwed"] !== true;
      } catch {
        return true;
      }
    })();
    const owed = !lookedBack && this.store.getMeta(TWINS_MERGED_KEY) !== undefined ? plan.filter(merged) : [];
    if (todo.length === 0 && unrecorded.length === 0 && owed.length === 0 && found.groups === 0)
      return { ran: false, dryRun, groups: 0, merged: [], skipped: {}, linked: 0 };
    const dropped = new Map;
    if (todo.length > 0) {
      this.adopt();
      this.catchUp();
      for (const m of todo) {
        const why = this.twinBlocker(m.keep, m.gone);
        if (why !== null)
          dropped.set(m.gone, why);
      }
      todo = todo.filter((m) => !dropped.has(m.gone));
    }
    const skipped = { ...found.skipped };
    for (const why of dropped.values())
      skipped[why] = (skipped[why] ?? 0) + 1;
    if (dryRun)
      return { ran: true, dryRun, groups: found.groups, merged: todo, skipped, linked: 0 };
    const at = this.store.now();
    const record = (m) => this.store.setMeta(`${TWIN_PREFIX}${m.gone}`, JSON.stringify({ keep: m.keep, day, at }));
    for (const m of unrecorded)
      record(m);
    const done = [];
    for (const m of todo) {
      try {
        this.store.archive(m.gone, TUNABLES2.TWIN_REASON);
        record(m);
        this.index.unregister(m.gone);
        this.emit("schema.twin.merged", m.gone, { keep: m.keep, day });
        done.push(m);
      } catch {}
    }
    const keepers = [...new Set([...done, ...unrecorded, ...owed].map((m) => m.keep))];
    const look = this.linkNamingMemoriesOf(keepers);
    try {
      const archivedNow = plan.filter(merged).length;
      this.store.updateMeta(TWINS_MERGED_KEY, (cur) => {
        if (cur === undefined)
          return;
        const rec = JSON.parse(cur);
        const num = (k) => typeof rec[k] === "number" ? rec[k] : 0;
        const was = rec["skipped"] ?? {};
        for (const why of dropped.values())
          was[why] = (was[why] ?? 0) + 1;
        const list = Array.isArray(rec["merged"]) ? rec["merged"] : [];
        return JSON.stringify({
          ...rec,
          merged: list.map((m) => typeof m["gone"] === "string" && dropped.has(m["gone"]) ? { ...m, dropped: dropped.get(m["gone"]) } : m),
          skipped: was,
          archived: archivedNow,
          linked: num("linked") + (look?.links ?? 0),
          linkedMemories: num("linkedMemories") + (look?.memories ?? 0),
          lookBackOwed: look === null
        });
      });
    } catch {}
    this.emit("schema.twins.sweep", undefined, { day, groups: found.groups, merged: done.length, linked: look?.links ?? 0, lookBackOwed: look === null, dropped: dropped.size });
    return { ran: true, dryRun, groups: found.groups, merged: done, skipped, linked: look?.links ?? 0 };
  }
  birthsFromNames(day, opts = {}) {
    const dryRun = opts.dryRun === true;
    const limit = opts.limit ?? Number.POSITIVE_INFINITY;
    this.adopt();
    if (!dryRun)
      this.relinkUnlinked(day);
    const texts = this.talliedTexts();
    const tally = tallyNames(texts, {
      minMemories: TUNABLES2.BIRTH_TALLY.MIN_MEMORIES,
      minDays: TUNABLES2.BIRTH_TALLY.MIN_DAYS,
      lowerCaseShare: TUNABLES2.BIRTH_TALLY.LOWER_CASE_SHARE,
      skip: (name) => this.index.lookup(name).length > 0 || this.faded.lookup(name).length > 0
    });
    const byId = new Map(texts.map((m) => [m.id, m]));
    const born = [];
    const refused = {};
    const removed = this.store.cardTombstoneLinks().map((ids) => ids.filter((id) => byId.has(id))).filter((ids) => ids.length > 0);
    const names = tally.names.filter((n) => {
      if (removed.length === 0)
        return true;
      const mine = new Set(n.memories);
      const taken = removed.some((ids) => ids.filter((id) => mine.has(id)).length >= REMOVED_COVER * ids.length);
      if (taken)
        refused["removed-by-owner"] = (refused["removed-by-owner"] ?? 0) + 1;
      return !taken;
    });
    let skippedForLimit = 0;
    let attempts = 0;
    names.forEach((n, i) => {
      if (attempts >= limit) {
        skippedForLimit += 1;
        return;
      }
      if (dryRun) {
        attempts += 1;
        return;
      }
      const source = n.memories.slice(0, NAME_SOURCE_MEMORIES).map((id) => {
        const m = byId.get(id);
        return m === undefined ? "" : `${m.title ?? ""}
${m.body}`;
      }).join(`
`);
      const out = this.mention({ name: n.name, kind: kindForName(n), source, chunkRef: `names:${day}:${i}`, day });
      if (out.born && out.id !== null) {
        attempts += 1;
        born.push(out.id);
      } else {
        refused[out.reason] = (refused[out.reason] ?? 0) + 1;
        if (out.reason === "existing")
          attempts += 1;
      }
    });
    this.emit("schema.births.sweep", undefined, {
      day,
      memories: texts.length,
      offered: names.length,
      born: born.length,
      refused: Object.values(refused).reduce((a, b) => a + b, 0),
      skippedForLimit,
      lowerCase: tally.lowerCase,
      dryRun
    });
    return { day, dryRun, memories: texts.length, offered: names.length, born, refused, skippedForLimit, lowerCase: tally.lowerCase, attempts };
  }
  namePerson(input) {
    const name = unpossessed(input.name.trim().replace(/^(?:@|u\/)/iu, ""));
    const nameHash = hashText(handleKey(name));
    const chunkRef = `people:${input.memoryId}`;
    const out = (ok, reason, id2, extra = {}) => {
      this.emit("schema.person.named", id2 ?? undefined, { nameHash, ok, reason, day: input.day, ref: input.memoryId });
      return { name, ok, reason, id: id2, born: false, refiled: false, exact: false, namedOnly: false, joined: null, near: null, ...extra };
    };
    if (name.length < TUNABLES2.NAME_MIN_CHARS)
      return out(false, "name-empty", null);
    if (name.length > TUNABLES2.NAMED_PERSON_MAX_CHARS || /[\n\r]/u.test(name))
      return out(false, "not-a-name", null);
    if (NOT_ANYBODY.has(handleKey(name)))
      return out(false, "not-a-name", null);
    if (containsSecret(name))
      return out(false, "name-is-secret", null);
    this.adopt();
    const held = this.liveHolders(name);
    if (held.length > 1)
      return out(false, "ambiguous-existing-name", null);
    let id = held[0] ?? null;
    let joined = null;
    if (id === null) {
      const twins = this.handleTwins(name);
      const near = twins.length === 1 ? [] : this.nearCollisions(name);
      if (twins.length > 1 || near.length > 0) {
        const hit = twins.length > 1 ? twins[0] : near[0];
        const row = this.store.row(hit);
        const own = row?.kind === "self" || row?.subject_kind === "self";
        return out(false, own ? "near-the-owners-name" : "collision-near", hit, { near: own ? null : this.meta.get(hit)?.name ?? null });
      }
      if (twins[0] !== undefined) {
        id = twins[0];
        joined = this.meta.get(id)?.name ?? null;
      }
    }
    let born = false;
    let refiled = false;
    let exact = false;
    let namedOnly = false;
    if (id !== null) {
      const row = this.store.row(id);
      if (row === undefined || row.kind === "self" || row.subject_kind === "self")
        return out(false, "second-self-refused", id);
      if (row.kind !== "person" && row.kind !== "entity" || row.subject_kind === "project" || row.subject_kind === "place")
        return out(false, "held-as-another-kind", id);
      this.store.reinforce(id, input.day, TUNABLES2.MENTION_TIER);
      refiled = joined === null && row.subject_kind !== "person";
      exact = this.exact.has(id);
      namedOnly = this.namedOnly.has(id);
    } else {
      const texts = this.namedTexts();
      exact = /\p{Lu}/u.test(name) && readsAsWord(texts, name, TUNABLES2.BIRTH_TALLY.LOWER_CASE_SHARE);
      const re = nameRegex(name, exact ? "u" : "iu");
      const letters = longestWord(name);
      const saying = texts.filter((t) => {
        const text = t.title === null || t.title.length === 0 ? t.body : `${t.title}
${t.body}`;
        return text.toLowerCase().includes(letters) && re.test(text);
      });
      namedOnly = saying.length > Math.max(TUNABLES2.NAMED_LOOK_BACK_FLOOR, TUNABLES2.NAMED_LOOK_BACK_SHARE * texts.length);
      const birth = this.settle(name, "person", { name, kind: "person", source: name, chunkRef, day: input.day, liveOnly: true, ...namedOnly ? { namedOnly: true } : exact ? { exact: true } : {} }, nameHash, false);
      if (!birth.ok || birth.id === null)
        return out(false, birth.reason, birth.collidedWith[0] ?? null);
      id = birth.id;
      born = birth.born;
      refiled = !born && this.store.row(id)?.subject_kind !== "person";
      exact = this.exact.has(id);
      namedOnly = this.namedOnly.has(id);
    }
    if (born || refiled) {
      const was = this.store.row(id)?.subject_kind ?? null;
      this.store.setSubjectKind(id, "person");
      this.store.setMeta(`${SUBJECT_KIND_BY_PREFIX}${id}`, JSON.stringify({ by: "self", at: this.store.today(), kind: "person", was }));
    }
    if (this.store.row(input.memoryId) !== undefined)
      this.store.linkSubjects([{ memoryId: input.memoryId, subjectId: id }], "named");
    return out(true, born ? "born" : "existing", id, { born, refiled: refiled && !born, exact, namedOnly, joined });
  }
  handleTwins(name) {
    const form = handleForm(name);
    if (form.length < TUNABLES2.NAME_MIN_CHARS)
      return [];
    const out = [];
    for (const [id, rec] of this.meta) {
      if (rec.role !== "entity" || !this.index.has(id) || this.fadedElsewhere(id))
        continue;
      if ([rec.name ?? "", ...rec.aliases ?? []].some((t) => t.length > 0 && handleForm(t) === form && handleKey(t) !== handleKey(name)))
        out.push(id);
    }
    return out.sort();
  }
  namedTexts() {
    const detached = new Set(this.store.cardTombstoneLinks().flat());
    const texts = this.talliedTexts();
    return detached.size === 0 ? texts : texts.filter((m) => !detached.has(m.id));
  }
  talliedTexts() {
    const denied = new Set(this.store.deniedIds());
    return this.store.liveMemoryTexts().filter((m) => !denied.has(m.id));
  }
  birthsFromTags(day, opts = {}) {
    const dryRun = opts.dryRun === true;
    const limit = opts.limit ?? Number.POSITIVE_INFINITY;
    if (!TUNABLES2.TAGS_NIGHT)
      return { day, dryRun, on: false, offered: 0, born: [], refused: {}, skippedForLimit: 0, attempts: 0 };
    const topics = this.store.topicCards();
    const refused = {};
    const refuse = (reason) => {
      refused[reason] = (refused[reason] ?? 0) + 1;
      return false;
    };
    const offered = tallyTags(this.store).filter((t) => {
      if (!clearsTopicBar(t))
        return false;
      if (t.words.some((w) => topics.has(w)))
        return false;
      if (isStopTag(t.tag))
        return refuse("stays-a-tag");
      if (t.words.some((w) => this.titleTag(w, t.memories) || this.index.lookup(w).length > 0 || this.faded.lookup(w).length > 0))
        return refuse("a-name-already");
      return true;
    });
    const born = [];
    let skippedForLimit = 0;
    let attempts = 0;
    for (const t of offered) {
      if (attempts >= limit) {
        skippedForLimit += 1;
        continue;
      }
      attempts += 1;
      if (dryRun)
        continue;
      const aliases = t.words.filter((w) => w !== t.tag);
      const seam = clampSalienceAtSeam({ novelty: null, ...ZERO_DIMS }, null);
      const id = this.store.putUnless({
        type: "schema",
        kind: "entity",
        title: t.tag,
        body: `${t.tag}: a topic \u2014 the memories tagged with it.`,
        meta: { role: "entity", name: "", aliases: [], topic: t.tag, topicAliases: aliases },
        subjectKind: "topic",
        salience: seam.salience,
        physics: { birthDay: day, lastUsedDay: day }
      }, () => {
        const now = this.store.topicCards();
        return t.words.some((w) => now.has(w));
      });
      if (id === null) {
        refuse("a-topic-already");
        continue;
      }
      this.remember(id, { role: "entity", name: "", aliases: [] });
      this.index.register(id, "", []);
      born.push(id);
      this.emit("schema.topic.birth", id, { day, memories: t.memories.length, days: t.days, sessions: t.sessions, weight: t.weight });
    }
    this.emit("schema.topics.sweep", undefined, { day, offered: offered.length, born: born.length, skippedForLimit, dryRun });
    return { day, dryRun, on: true, offered: offered.length, born, refused, skippedForLimit, attempts };
  }
  removed(id, row, denied) {
    if (rowTombstoned(row))
      return true;
    return denied === undefined ? this.store.deniedIds().includes(id) : denied.has(id);
  }
  loadSkips() {
    return { removed: this.skips.removed, unaccounted: [...this.skips.unaccounted] };
  }
  entity(id) {
    const rec = this.meta.get(id);
    const row = this.store.row(id);
    if (rec === undefined || rec.role !== "entity" || row === undefined)
      return;
    if (this.removed(id, row))
      return;
    return entityViewOf(id, rec, row);
  }
  entities(opts = {}) {
    const out = [];
    const denied = new Set(this.store.deniedIds());
    for (const [id, rec] of this.meta) {
      if (rec.role !== "entity")
        continue;
      const row = this.store.row(id);
      if (row === undefined || this.removed(id, row, denied))
        continue;
      const view = entityViewOf(id, rec, row);
      if (view.archived && opts.includeArchived !== true)
        continue;
      out.push(view);
    }
    return out.sort((a, b) => a.id.localeCompare(b.id));
  }
  element(id) {
    if (!this.meta.has(id))
      this.learn(id);
    const rec = this.meta.get(id);
    const row = this.store.row(id);
    if (rec === undefined || row === undefined)
      return;
    if (rec.role === "entity")
      return;
    if (rowTombstoned(row))
      return;
    let salience;
    try {
      salience = this.store.physicsOf(id).salience;
    } catch (err) {
      if (!isAbsence(err))
        throw err;
      return;
    }
    const view = {
      id,
      entityId: rec.entityId ?? "",
      role: rec.role,
      statement: readProseWalking(this.store, id, row).body,
      kind: row.kind,
      archived: row.archived === 1,
      supersededBy: row.superseded_by,
      protected: row.protected === 1,
      salience
    };
    if (rec.statedOn !== undefined)
      view.statedOn = rec.statedOn;
    if (rec.statedOnDay !== undefined)
      view.statedOnDay = rec.statedOnDay;
    return view;
  }
  liveElementIds(entityId, role) {
    const out = [];
    for (const id of this.byEntity.get(entityId) ?? []) {
      const rec = this.meta.get(id);
      if (rec === undefined)
        continue;
      if (role !== undefined && rec.role !== role)
        continue;
      const row = this.store.row(id);
      if (row === undefined || row.archived === 1)
        continue;
      out.push(id);
    }
    return out.sort();
  }
  beliefs(entityId) {
    this.catchUp();
    return this.beliefsKnown(entityId);
  }
  beliefsKnown(entityId) {
    return this.liveElementIds(entityId, "belief").map((id) => this.element(id)).filter((e) => e !== undefined);
  }
  beliefStanding(entityId, day) {
    return this.standingOf(this.beliefs(entityId), day);
  }
  standingOf(beliefs, day) {
    return beliefs.map((b) => {
      const rows = this.store.supportOf(b.id);
      const row = this.store.row(b.id);
      let contested = false;
      try {
        contested = this.store.readProse(b.id).meta["contested"] !== undefined;
      } catch {
        contested = false;
      }
      return {
        id: b.id,
        statement: b.statement,
        about: row?.about === "me" ? "me" : row?.about === "us" ? "us" : null,
        strength: strength(this.store.physicsOf(b.id), day),
        support: rows.filter((r) => r.stance === "support").length,
        against: rows.filter((r) => r.stance === "contrary").length,
        contested
      };
    }).sort((a, b) => b.strength - a.strength || (a.id < b.id ? -1 : 1));
  }
  nearestBelief(entityId, statement, except) {
    let best = null;
    for (const b of this.beliefs(entityId)) {
      if (b.id === except)
        continue;
      const s = similarity(statement, b.statement);
      if (s >= TUNABLES2.BELIEF_NEAR_DUPLICATE && (best === null || s > best.similarity))
        best = { id: b.id, statement: b.statement, similarity: s };
    }
    return best;
  }
  currentState(entityId) {
    return this.liveElementIds(entityId, "current-state").map((id) => this.element(id)).filter((e) => e !== undefined);
  }
  slices(opts = {}) {
    this.catchUp();
    return this.entities().map((e) => {
      let elided = 0;
      const keep = (v) => {
        if (opts.excludeProtected === true && v.protected) {
          elided += 1;
          return false;
        }
        return true;
      };
      const beliefs = this.beliefsKnown(e.id).filter(keep).map((b) => ({ id: b.id, statement: b.statement }));
      const currentState = this.currentState(e.id).filter(keep).map((c) => ({ id: c.id, statement: c.statement }));
      return { id: e.id, name: e.name, aliases: [...e.aliases], beliefs, currentState, elided };
    });
  }
  subjectsIn(text, opts = {}) {
    if (text.trim().length === 0)
      return [];
    return this.subjectsFromHits(this.asWritten(text, this.index.matchesIn(text), opts.typed === true));
  }
  asWritten(text, hits, typed = false) {
    return hits.filter((h) => !this.namedOnly.has(h.id) && (typed || !this.exact.has(h.id) || nameRegex(h.term, "u").test(text)));
  }
  subjectsFromHits(hits) {
    const out = new Set;
    const seen = new Map;
    for (const hit of hits) {
      const key = handleKey(hit.term);
      if (key.length < TUNABLES2.NAME_MIN_CHARS)
        continue;
      let holder = seen.get(key);
      if (holder === undefined) {
        const live = this.liveHolders(hit.term);
        holder = live.length === 1 ? live[0] : null;
        seen.set(key, holder);
      }
      if (holder !== null)
        out.add(holder);
    }
    return [...out].sort();
  }
  linkNamingMemoriesOf(cardIds) {
    const cards = [];
    for (const cardId of cardIds) {
      const terms = this.index.termsFor(cardId);
      if (terms === undefined || this.namedOnly.has(cardId))
        continue;
      const kept = [terms.name, ...terms.aliases].filter((t) => handleKey(t).length >= TUNABLES2.NAME_MIN_CHARS).filter((t) => {
        const live = this.liveHolders(t);
        return live.length === 1 && live[0] === cardId;
      }).map((t) => ({ re: nameRegex(t, this.exact.has(cardId) ? "u" : "iu"), lower: t.trim().toLowerCase().split(/\s+/u).reduce((a, b) => b.length > a.length ? b : a).replace(/\.$/u, "") }));
      if (kept.length > 0)
        cards.push({ id: cardId, terms: kept });
    }
    if (cards.length === 0)
      return { links: 0, memories: 0 };
    const links = new Map;
    try {
      const detached = new Set(this.store.cardTombstoneLinks().flat());
      for (const m of this.store.memoryTexts()) {
        if (detached.has(m.id))
          continue;
        const text = m.title === null || m.title.length === 0 ? m.body : `${m.title}
${m.body}`;
        const lower = text.toLowerCase();
        for (const c of cards) {
          if (c.terms.some((t) => lower.includes(t.lower) && t.re.test(text)) && !this.store.subjectsOf(m.id).includes(c.id)) {
            links.set(c.id, [...links.get(c.id) ?? [], { memoryId: m.id, subjectId: c.id }]);
          }
        }
      }
    } catch (err) {
      this.emit("schema.subjects.failed", undefined, { via: "birth", reason: String(err.code ?? "UNKNOWN") });
      return null;
    }
    let total = 0;
    const onLive = new Set;
    for (const [cardId, list] of links) {
      try {
        const added = this.store.linkSubjects(list, "birth");
        if (added > 0)
          this.emit("schema.subjects.linked", cardId, { via: "birth", links: added });
        total += added;
        for (const l of list)
          if (this.store.row(l.memoryId)?.archived === 0)
            onLive.add(l.memoryId);
      } catch (err) {
        this.emit("schema.subjects.failed", cardId, { via: "birth", reason: String(err.code ?? "UNKNOWN") });
      }
    }
    return { links: total, memories: onLive.size };
  }
  linkNamingMemories(cardId, liveOnly = false) {
    try {
      const terms = this.index.termsFor(cardId);
      if (terms === undefined || this.namedOnly.has(cardId))
        return 0;
      const res = [terms.name, ...terms.aliases].filter((t) => handleKey(t).length >= TUNABLES2.NAME_MIN_CHARS).filter((t) => {
        const live = this.liveHolders(t);
        return live.length === 1 && live[0] === cardId;
      }).map((t) => ({ re: nameRegex(t, this.exact.has(cardId) ? "u" : "iu"), lower: longestWord(t) }));
      if (res.length === 0)
        return 0;
      const links = [];
      const detached = new Set(this.store.cardTombstoneLinks().flat());
      for (const m of liveOnly ? this.talliedTexts() : this.store.memoryTexts()) {
        if (detached.has(m.id))
          continue;
        const text = m.title === null || m.title.length === 0 ? m.body : `${m.title}
${m.body}`;
        const lower = text.toLowerCase();
        if (res.some((t) => lower.includes(t.lower) && t.re.test(text)))
          links.push({ memoryId: m.id, subjectId: cardId });
      }
      const added = links.length === 0 ? 0 : this.store.linkSubjects(links, "birth");
      if (added > 0)
        this.emit("schema.subjects.linked", cardId, { via: "birth", links: added });
      return added;
    } catch (err) {
      this.emit("schema.subjects.failed", cardId, { via: "birth", reason: String(err.code ?? "UNKNOWN") });
      return null;
    }
  }
  subjectLinksForAll() {
    const scan = this.index.scanner();
    const links = [];
    let memories = 0;
    for (const m of this.store.memoryTexts()) {
      const text = m.title === null || m.title.length === 0 ? m.body : `${m.title}
${m.body}`;
      const subjects = this.subjectsFromHits(this.asWritten(text, scan(text))).filter((s) => s !== m.id);
      if (subjects.length === 0)
        continue;
      memories += 1;
      for (const s of subjects)
        links.push({ memoryId: m.id, subjectId: s });
    }
    return { links, memories, cards: this.index.size() };
  }
  aliasIndex() {
    return this.index;
  }
  aliasMap() {
    return this.index.map();
  }
  bandOf(id, day) {
    return band(this.store.physicsOf(id), day);
  }
  story(beliefId) {
    const chain = [];
    let cursor = beliefId;
    const lineage = [];
    while (cursor !== undefined && !chain.includes(cursor)) {
      chain.push(cursor);
      for (const v of this.store.versions(cursor)) {
        lineage.push({
          id: cursor,
          seq: v.seq,
          reason: v.reason,
          day: v.version_day,
          successorId: v.successor_id
        });
      }
      const row = this.store.row(cursor);
      const crossed = row?.superseded_by === null ? this.crossedTo(cursor) : undefined;
      if (crossed !== undefined) {
        const pair = this.store.contradictionBetween(crossed, cursor);
        lineage.push({ id: cursor, seq: 0, reason: TUNABLES2.REVISED_REASON, day: pair?.settled_day ?? 0, successorId: crossed });
      }
      cursor = row?.superseded_by ?? crossed;
    }
    const headId = chain[chain.length - 1] ?? beliefId;
    const head = this.store.row(headId);
    const p = head === undefined ? undefined : this.store.physicsOf(headId);
    return {
      beliefId,
      headId,
      lineage,
      pressure: p?.pressure ?? 0,
      lastChallengedDay: p?.lastChallengedDay ?? null,
      bar: p === undefined ? 0 : revisionBar(p, p.lastChallengedDay ?? p.birthDay),
      strength: p === undefined ? 0 : strength(p, p.lastChallengedDay ?? p.birthDay),
      increments: this.storyIncrements(chain)
    };
  }
  crossedTo(id) {
    try {
      const p = (this.store.contradictionsOf([id]).get(id) ?? []).find((c) => c.state === "settled" && c.via === null && c.source === "pressure" && c.over === id && c.holds !== null);
      return p?.holds ?? undefined;
    } catch {
      return;
    }
  }
  storyIncrements(chain) {
    const key = (i) => `${i.targetId}:${i.day}:${i.challengerId}`;
    const out = [];
    const seen = new Set;
    const rows = chain.flatMap((id) => this.store.eventLog({ name: "revision.pressure", ref: id, order: "desc", limit: 1000 })).sort((a, b) => a.seq - b.seq);
    for (const row of rows) {
      if (row.ref === null || !chain.includes(row.ref) || row.payload === null)
        continue;
      try {
        const p = JSON.parse(row.payload);
        const inc = { event: "revision.pressure", ...p };
        out.push(inc);
        seen.add(key(inc));
      } catch {}
    }
    for (const i of this.increments) {
      if (chain.includes(i.targetId) && !seen.has(key(i)))
        out.push(i);
    }
    return out;
  }
  lifecycle() {
    const counts = new Map;
    for (const [id, rec] of this.meta) {
      if (rec.role !== "entity")
        continue;
      const row = this.store.row(id);
      if (row === undefined)
        continue;
      const c = counts.get(row.kind) ?? { created: 0, exited: 0 };
      c.created += 1;
      if (row.archived === 1 && row.archived_reason === TUNABLES2.FADE_REASON)
        c.exited += 1;
      counts.set(row.kind, c);
    }
    return [...counts.entries()].map(([kind, c]) => ({
      kind,
      created: c.created,
      exited: c.exited,
      noExitsYet: c.created > 0 && c.exited === 0
    })).sort((a, b) => a.kind.localeCompare(b.kind));
  }
}
function entityViewOf(id, rec, row) {
  return {
    id,
    name: rec.name ?? "",
    kind: row.kind,
    aliases: [...rec.aliases ?? []],
    archived: row.archived === 1,
    archivedReason: row.archived_reason,
    birthDay: row.birth_day
  };
}
function isAbsence(err) {
  const code = err?.code;
  return code === "REMOVED" || code === "ID_UNKNOWN";
}
function stubBody(name, aliases, day) {
  const lines = [`# ${name}`, "", `Born by mention on lived day ${day}. Asserts nothing yet.`];
  if (aliases.length > 0)
    lines.push("", `Also called: ${aliases.join(", ")}`);
  return `${lines.join(`
`)}
`;
}
function keptIndices(declared, dropped) {
  const gone = new Set(dropped.map((d) => d.index));
  const out = [];
  (declared ?? []).forEach((_, i) => {
    if (!gone.has(i))
      out.push(i);
  });
  return out;
}
function handleForm(term) {
  const t = term.trim().replace(/^(?:@|u\/)/iu, "");
  return handleKey(/\s/u.test(t) || !t.includes(".") ? t : t.split(".")[0]);
}
function howLinked(rec) {
  return { ...rec.exact === true ? { exact: true } : {}, ...rec.namedOnly === true ? { namedOnly: true } : {} };
}
var NOT_ANYBODY = new Set([
  "i",
  "me",
  "my",
  "mine",
  "myself",
  "you",
  "your",
  "yours",
  "yourself",
  "we",
  "us",
  "our",
  "ours",
  "he",
  "him",
  "his",
  "she",
  "her",
  "hers",
  "they",
  "them",
  "their",
  "theirs",
  "it",
  "its",
  "someone",
  "somebody",
  "anyone",
  "anybody",
  "everyone",
  "everybody",
  "nobody",
  "no one",
  "none",
  "user",
  "the user",
  "owner",
  "the owner",
  "assistant",
  "the assistant",
  "human",
  "the human",
  "ai",
  "the ai",
  "an ai",
  "model",
  "the model",
  "counterpart",
  "person",
  "people",
  "self",
  "both",
  "all",
  "other",
  "others",
  "unknown",
  "n/a",
  "na",
  "null"
]);
function toMetaRecord(meta) {
  const role = meta["role"];
  if (role !== "entity" && role !== "belief" && role !== "current-state")
    return null;
  const rec = { role };
  if (typeof meta["name"] === "string")
    rec.name = meta["name"];
  if (Array.isArray(meta["aliases"])) {
    rec.aliases = meta["aliases"].filter((a) => typeof a === "string");
  }
  if (meta["exact"] === true)
    rec.exact = true;
  if (meta["namedOnly"] === true)
    rec.namedOnly = true;
  if (typeof meta["entityId"] === "string")
    rec.entityId = meta["entityId"];
  if (typeof meta["statedOn"] === "string")
    rec.statedOn = meta["statedOn"];
  if (typeof meta["statedOnDay"] === "number")
    rec.statedOnDay = meta["statedOnDay"];
  return rec;
}
function fadeFloors(kind) {
  const factor = TUNABLES2.FADE.LIVED_DWELL_FACTOR_BY_KIND[kind] ?? 1;
  return {
    lived: Math.ceil(TUNABLES.D_FLOOR_DAYS * factor),
    calendar: TUNABLES2.FADE.CALENDAR_FLOOR_DAYS_BY_KIND[kind] ?? TUNABLES2.FADE.CALENDAR_FLOOR_DAYS
  };
}
function calendarDaysBetween(from, to) {
  const a = Date.parse(`${from.slice(0, 10)}T00:00:00Z`);
  const b = Date.parse(`${to.slice(0, 10)}T00:00:00Z`);
  if (!Number.isFinite(a) || !Number.isFinite(b))
    return null;
  return Math.round((b - a) / 86400000);
}

// src/core/tag-screen.ts
var TAG_MAX_CHARS = 48;
var TAGS_PER_MEMORY = 8;
function screenTags(items, beside = "") {
  const kept = [];
  const dropped = [];
  const values = beside === "" ? [] : takenOut(beside);
  for (const item of items) {
    if (typeof item !== "string") {
      dropped.push("a tag that was not text");
      continue;
    }
    if (containsSecret(item) || withoutValues(item, values) !== item) {
      dropped.push("a tag that looked like a secret");
      continue;
    }
    const t = normalizeTag(item);
    if (t.length === 0)
      continue;
    if (t.length > TAG_MAX_CHARS)
      dropped.push(`"${t.slice(0, 24)}\u2026" (longer than ${String(TAG_MAX_CHARS)} characters; a tag is a few words)`);
    else if (!kept.includes(t))
      kept.push(t);
  }
  if (kept.length > TAGS_PER_MEMORY) {
    dropped.push(`${kept.slice(TAGS_PER_MEMORY).map((t) => `"${t}"`).join(", ")} (past ${String(TAGS_PER_MEMORY)} tags)`);
    kept.length = TAGS_PER_MEMORY;
  }
  return { kept, dropped };
}

export { TUNABLES3 as TUNABLES, computeNovelty, preselectSchemas, renderSchemaContext, gateProposal, encodeChunk, CARDS_TUNABLES, CARD_FACT_REASON, CARD_UNDONE_REASON, sweepCards, forgetErased, cardsDue, askCards, cardsFullDue, cardsAskBusy, cardsAskDrop, cardHidden, cardPersonNamed, cardsNightOf, askCardFull, placeTaken, sayOnCard, applyCards, cardsNightLines, forgetCards, cardsUndoneLine, undoCardsNight, cardsPrompt, cardFullPrompt, readProseWalking, SUBJECT_KIND_BY_PREFIX, KINDS_REPAIR_KEY, mergeMap, resolveTag, tallyTags, notSameKey, lookAlikePairs, nightTagWork, supportWeightText, TWINS_MERGED_KEY, Schemas, TAG_MAX_CHARS, TAGS_PER_MEMORY, screenTags };
